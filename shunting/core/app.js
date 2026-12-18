(function () {
  const XY = window.XY;
  const SVG_NS = 'http://www.w3.org/2000/svg';

  const state = {
    stationId: 'yongkang',
    orientation: 'NS', // 'NS' = 上N下S, 'SN' = 上S下N
    theme: 'ep',       // 'ep' | 'day'
    zone: 'all',
    showOverlay: false,
    showLengths: false,
    menuOpen: false,
    popoverOpen: false,
    startPt: null,
    endPt: null,
    pendingSecondEndPt: null,
    route: null,
    checkedTurnouts: new Set(),
    sheetExpanded: false,
    viewBox: { x: 40, y: 30, w: 500, h: 680 },
  };

  const svg = document.getElementById('stationSvg');
  const layers = {
    cadOverlay: document.getElementById('layerCadOverlay'),
    landmarks: document.getElementById('layerLandmarks'),
    tracks: document.getElementById('layerTracks'),
    crossings: document.getElementById('layerCrossings'),
    route: document.getElementById('layerRoute'),
    lengths: document.getElementById('layerLengths'),
    labels: document.getElementById('layerLabels'),
    turnouts: document.getElementById('layerTurnouts'),
    pins: document.getElementById('layerPins'),
  };

  const elBtnStationQuick = document.getElementById('btnStationQuick');
  const elStationBadgeText = document.getElementById('stationBadgeText');
  const elStationPopover = document.getElementById('stationPopover');
  const elStationGrid = document.getElementById('stationGrid');
  const elZoneGrid = document.getElementById('zoneGrid');
  const elOrientationBadge = document.getElementById('orientationBadge');
  const elActiveZoneChip = document.getElementById('activeZoneChip');
  const elSideHint = document.getElementById('sideHint');
  const elBtnClear = document.getElementById('btnClear');
  const elBtnMenu = document.getElementById('btnMenu');
  const elBtnCloseMenu = document.getElementById('btnCloseMenu');
  const elSettingsDrawer = document.getElementById('settingsDrawer');
  const elDrawerBackdrop = document.getElementById('drawerBackdrop');
  const elBtnOverlay = document.getElementById('btnOverlay');
  const elBtnLengths = document.getElementById('btnLengths');
  const elBtnTheme = document.getElementById('btnTheme');
  const elIdleHintPill = document.getElementById('idleHintPill');
  const elRouteDrawer = document.getElementById('routeDrawer');
  const elSheetToggle = document.getElementById('sheetToggle');
  const elSheetTitle = document.getElementById('sheetTitle');
  const elSheetToggleBadge = document.getElementById('sheetToggleBadge');
  const elSheetSubRow = document.getElementById('sheetSubRow');
  const elSheetBody = document.getElementById('sheetBody');

  function createEl(tag, attrs = {}, textContent = null) {
    const el = document.createElementNS(SVG_NS, tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (v !== undefined && v !== null) el.setAttribute(k, String(v));
    }
    if (textContent !== null) el.textContent = textContent;
    return el;
  }

  function pdfPtsToPathD(pdfPts) {
    return pdfPts
      .map(([px, py], i) => {
        const p = XY.toScreen(px, py, state.orientation);
        return `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`;
      })
      .join(' ');
  }

  function polylineMidScreen(pdfPts) {
    const pts = pdfPts.map(([px, py]) => XY.toScreen(px, py, state.orientation));
    let total = 0;
    const segs = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const len = Math.hypot(pts[i + 1].x - pts[i].x, pts[i + 1].y - pts[i].y);
      segs.push({ len, p1: pts[i], p2: pts[i + 1] });
      total += len;
    }
    let half = total / 2;
    for (const s of segs) {
      if (half <= s.len || s.len === 0) {
        const t = s.len === 0 ? 0.5 : half / s.len;
        return { x: s.p1.x + (s.p2.x - s.p1.x) * t, y: s.p1.y + (s.p2.y - s.p1.y) * t };
      }
      half -= s.len;
    }
    return pts[0];
  }

  function clientToSvg(clientX, clientY) {
    const ctm = svg.getScreenCTM();
    if (ctm) {
      const pt = svg.createSVGPoint();
      pt.x = clientX;
      pt.y = clientY;
      const res = pt.matrixTransform(ctm.inverse());
      return { x: res.x, y: res.y };
    }
    const rect = svg.getBoundingClientRect();
    const rx = (clientX - rect.left) / (rect.width || 1);
    const ry = (clientY - rect.top) / (rect.height || 1);
    return {
      x: state.viewBox.x + rx * state.viewBox.w,
      y: state.viewBox.y + ry * state.viewBox.h,
    };
  }

  function getSvgUnitsPerPixel() {
    const ctm = svg.getScreenCTM();
    if (ctm && ctm.a > 0) return 1 / ctm.a;
    const rect = svg.getBoundingClientRect();
    return Math.max(state.viewBox.w / (rect.width || 1), state.viewBox.h / (rect.height || 1));
  }

  function fitBoxToCanvas(box) {
    const rect = svg.getBoundingClientRect();
    if (!rect.width || !rect.height) return { ...box };
    const canvasAspect = rect.width / rect.height;
    const boxAspect = box.w / box.h;
    if (canvasAspect > boxAspect) {
      const newW = box.h * canvasAspect;
      return { x: box.x - (newW - box.w) / 2, y: box.y, w: newW, h: box.h };
    }
    const newH = box.w / canvasAspect;
    return { x: box.x, y: box.y - (newH - box.h) / 2, w: box.w, h: newH };
  }

  // ========================
  // 車站切換與動態分區清單
  // ========================
  function setPopoverOpen(open) {
    state.popoverOpen = open;
    elStationPopover.hidden = !open;
    elBtnStationQuick.setAttribute('aria-expanded', String(open));
  }

  function setMenuOpen(open) {
    state.menuOpen = open;
    if (open) setPopoverOpen(false);
    elSettingsDrawer.classList.toggle('open', open);
    elSettingsDrawer.setAttribute('aria-hidden', String(!open));
    elBtnMenu.setAttribute('aria-expanded', String(open));
    elDrawerBackdrop.hidden = !open;
  }

  function getStationRegistry() {
    if (Array.isArray(window.SHUNTING_STATIONS) && window.SHUNTING_STATIONS.length) {
      return window.SHUNTING_STATIONS;
    }
    const id = XY.ACTIVE_STATION_ID || 'station';
    const swCount = Object.values(XY.NODES || {}).filter((n) => n.type === 'turnout').length;
    return [
      {
        id,
        code: '',
        folder: id,
        name: XY.STATION_META?.name || id,
        turnouts: swCount,
      },
    ];
  }

  function renderStationSelectors() {
    const stations = getStationRegistry();
    elStationPopover.innerHTML =
      stations
        .map((st) => {
          const active = st.id === state.stationId;
          const codePrefix = st.code ? `<span style="opacity:0.65;font-size:11px;margin-right:4px;">${st.code}</span>` : '';
          const swLabel = st.turnouts ? `${st.turnouts}岔` : '';
          return `
            <button class="popover-item ${active ? 'active' : ''}" data-station="${st.id}" data-folder="${st.folder}" role="option" aria-selected="${active}" type="button">
              <span>${codePrefix}${st.name}</span>
              <small>${swLabel} ${active ? '✓' : ''}</small>
            </button>
          `;
        })
        .join('') +
      `
        <div class="popover-divider" role="separator"></div>
        <a class="popover-nav-link" href="../../index.html"><span>📋 所有車站總覽</span><span>→</span></a>
        <a class="popover-nav-link" href="../../../index.html"><span>🏠 返回 RailKit</span><span>→</span></a>
      `;

    elStationGrid.innerHTML = stations
      .map((st) => {
        const active = st.id === state.stationId;
        return `<button class="zone-tab ${active ? 'active' : ''}" data-station="${st.id}" data-folder="${st.folder}" role="tab" aria-selected="${active}" type="button">${st.name}</button>`;
      })
      .join('');

    elStationPopover.querySelectorAll('[data-station]').forEach((btn) => {
      btn.addEventListener('click', () => {
        navigateToStation(btn.dataset.station, btn.dataset.folder);
        setPopoverOpen(false);
      });
    });

    elStationGrid.querySelectorAll('[data-station]').forEach((btn) => {
      btn.addEventListener('click', () => {
        navigateToStation(btn.dataset.station, btn.dataset.folder);
        setMenuOpen(false);
      });
    });
  }

  function renderZoneButtons() {
    const zones = XY.ZONES || [{ id: 'all', label: '全站' }];
    elZoneGrid.innerHTML = zones
      .map((z) => {
        const active = z.id === state.zone;
        return `<button class="zone-tab ${active ? 'active' : ''}" data-zone="${z.id}" role="tab" aria-selected="${active}" type="button">${z.label}</button>`;
      })
      .join('');

    elZoneGrid.querySelectorAll('.zone-tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        setZone(btn.dataset.zone);
        setMenuOpen(false);
      });
    });
  }

  function navigateToStation(stationId, folder) {
    if (!stationId || stationId === state.stationId) return;
    try {
      localStorage.setItem('tra_shunting_station', stationId);
    } catch {}
    if (folder) {
      window.location.href = `../${folder}/index.html`;
    }
  }

  function initCurrentStation() {
    const stationId = XY.ACTIVE_STATION_ID || 'yongkang';
    state.stationId = stationId;
    if (typeof XY.rebuildGraph === 'function') XY.rebuildGraph();
    try {
      localStorage.setItem('tra_shunting_station', stationId);
    } catch {}

    const name = XY.STATION_META?.name || stationId;
    elStationBadgeText.textContent = name;
    document.title = `${name} 調車安全 EP 盤 | RailKit`;
    svg.setAttribute('aria-label', `${name}調車場站互動地圖`);

    clearRoute(false);
    renderStationSelectors();
    renderZoneButtons();
    setZone('all');
  }

  // ========================
  // ViewBox & 分區隔離聚焦
  // ========================
  function applyViewBox() {
    const { x, y, w, h } = state.viewBox;
    svg.setAttribute('viewBox', `${x.toFixed(1)} ${y.toFixed(1)} ${w.toFixed(1)} ${h.toFixed(1)}`);
  }

  function setZone(zoneId) {
    state.zone = zoneId;
    elZoneGrid.querySelectorAll('.zone-tab').forEach((btn) => {
      const active = btn.dataset.zone === zoneId;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-selected', String(active));
    });

    const zObj = (XY.ZONES || []).find((z) => z.id === zoneId);
    if (zoneId === 'all' || !zObj) {
      elActiveZoneChip.hidden = true;
      elActiveZoneChip.textContent = '';
    } else {
      elActiveZoneChip.hidden = false;
      elActiveZoneChip.textContent = zObj.label;
    }

    if (state.startPt && !XY.isEdgeInZone(XY.EDGES[state.startPt.edgeIndex], zoneId)) {
      clearRoute(false);
    } else if (state.endPt && !XY.isEdgeInZone(XY.EDGES[state.endPt.edgeIndex], zoneId)) {
      state.endPt = null;
      state.route = null;
      state.checkedTurnouts.clear();
    }

    const vb = XY.getZoneViewBox(zoneId, state.orientation);
    state.viewBox = fitBoxToCanvas(vb);
    applyViewBox();
    renderMap();
    renderBottomDock();
  }

  function centerOnNode(nodeId, targetWidth = 150) {
    const n = XY.NODES[nodeId];
    if (!n) return;
    const pt = XY.toScreen(n.pdfX, n.pdfY, state.orientation);
    const rect = svg.getBoundingClientRect();
    const aspect = rect.height > 0 ? rect.width / rect.height : 0.65;
    const w = targetWidth;
    const h = w / aspect;
    state.viewBox = { x: pt.x - w / 2, y: pt.y - h / 2, w, h };
    applyViewBox();
  }

  function zoomBy(factor, clientX = null, clientY = null) {
    const anchor =
      clientX !== null && clientY !== null
        ? clientToSvg(clientX, clientY)
        : {
            x: state.viewBox.x + state.viewBox.w / 2,
            y: state.viewBox.y + state.viewBox.h / 2,
          };

    const newW = Math.min(1400, Math.max(70, state.viewBox.w * factor));
    const scale = newW / state.viewBox.w;
    const newH = state.viewBox.h * scale;

    state.viewBox.x = anchor.x - (anchor.x - state.viewBox.x) * scale;
    state.viewBox.y = anchor.y - (anchor.y - state.viewBox.y) * scale;
    state.viewBox.w = newW;
    state.viewBox.h = newH;
    applyViewBox();
  }

  // ========================
  // 繪製極簡降噪地圖
  // ========================
  function renderMap() {
    Object.values(layers).forEach((g) => (g.innerHTML = ''));

    const isNS = state.orientation === 'NS';
    const zone = state.zone;
    const meta = XY.STATION_META || {};
    elOrientationBadge.textContent = isNS ? '上N下S' : '上S下N';
    elSideHint.textContent = isNS
      ? meta.sideHintNS || '左:西 右:東'
      : meta.sideHintSN || '左:東 右:西';
    elBtnClear.disabled = !state.startPt && !state.endPt;

    // 0. 原始 PDF 向量底圖疊合校對層
    if (state.showOverlay && XY.CAD_OVERLAY_D) {
      const attrs = { d: XY.CAD_OVERLAY_D, class: 'cad-overlay-path' };
      if (!isNS) {
        attrs.transform = `rotate(180 ${(XY.CAD_W / 2).toFixed(1)} ${(XY.CAD_H / 2).toFixed(1)})`;
      }
      layers.cadOverlay.appendChild(createEl('path', attrs));
    }

    // 1. 地標
    for (const plat of XY.LANDMARKS.platforms) {
      if (zone !== 'all' && !plat.zones.includes(zone)) continue;
      const p1 = XY.toScreen(plat.pdfX1, plat.pdfY1, state.orientation);
      const p2 = XY.toScreen(plat.pdfX2, plat.pdfY2, state.orientation);
      const x = Math.min(p1.x, p2.x);
      const y = Math.min(p1.y, p2.y);
      const w = Math.abs(p2.x - p1.x);
      const h = Math.abs(p2.y - p1.y);
      layers.landmarks.appendChild(createEl('rect', { x, y, width: w, height: h, class: 'platform-rect' }));
      layers.landmarks.appendChild(
        createEl('text', { x: x + w / 2, y: y + h / 2, class: 'landmark-text' }, plat.label)
      );
    }

    for (const bld of XY.LANDMARKS.buildings) {
      if (zone !== 'all' && !bld.zones.includes(zone)) continue;
      const c = XY.toScreen(bld.pdfX, bld.pdfY, state.orientation);
      layers.landmarks.appendChild(
        createEl('rect', {
          x: c.x - bld.w / 2,
          y: c.y - bld.h / 2,
          width: bld.w,
          height: bld.h,
          class: bld.primary ? 'building-rect primary' : 'building-rect',
        })
      );
      layers.landmarks.appendChild(
        createEl(
          'text',
          { x: c.x, y: c.y, class: bld.primary ? 'landmark-text primary' : 'landmark-text' },
          bld.label
        )
      );
    }

    for (const dir of XY.LANDMARKS.directions) {
      if (zone !== 'all' && !dir.zones.includes(zone)) continue;
      const c = XY.toScreen(dir.pdfX, dir.pdfY, state.orientation);
      layers.landmarks.appendChild(
        createEl('text', { x: c.x, y: c.y, class: 'direction-text' }, isNS ? dir.label : dir.flippedLabel)
      );
    }

    // 2. 軌道線段
    XY.EDGES.forEach((edge, idx) => {
      if (!XY.isEdgeInZone(edge, zone)) return;
      const rawPdf = XY.getEdgeRawPdfPoints(edge, true);
      const d = pdfPtsToPathD(rawPdf);

      layers.tracks.appendChild(
        createEl('path', {
          d,
          class: edge.mainLine ? 'track-line main-line' : 'track-line',
        })
      );
      layers.tracks.appendChild(createEl('path', { d, class: 'track-hit', 'data-edge': idx }));

      if (state.showLengths && edge.length) {
        const mid = polylineMidScreen(rawPdf);
        layers.lengths.appendChild(
          createEl('text', { x: mid.x, y: mid.y - 6, class: 'length-label' }, edge.length)
        );
      }
    });

    // 3. 平交道
    const activeCrossings = new Set(state.route?.crossings || []);
    for (const xing of XY.LANDMARKS.crossings) {
      if (zone !== 'all' && !xing.zones.includes(zone)) continue;
      const p1 = XY.toScreen(xing.pdfX1, xing.pdfY1, state.orientation);
      const p2 = XY.toScreen(xing.pdfX2, xing.pdfY2, state.orientation);
      const isHit = [...activeCrossings].some((c) => c.includes(xing.label.slice(0, 4)));

      layers.crossings.appendChild(
        createEl('line', {
          x1: p1.x,
          y1: p1.y,
          x2: p2.x,
          y2: p2.y,
          class: isHit ? 'crossing-band crossing-active' : 'crossing-band',
        })
      );
      const lp = XY.toScreen(xing.labelPdfX, xing.labelPdfY, state.orientation);
      layers.crossings.appendChild(
        createEl('text', { x: lp.x, y: lp.y, class: 'crossing-text' }, isHit ? `⚠ ${xing.label}` : xing.label)
      );
    }

    // 4. 進路發光線 + 開通尖軌亮線
    const routeTurnoutMap = state.route?.turnoutMap || {};
    if (state.route) {
      for (const seg of state.route.segments) {
        if (!XY.isEdgeInZone(seg.edge, zone)) continue;
        const d = pdfPtsToPathD(seg.pdfPts);
        layers.route.appendChild(createEl('path', { d, class: 'route-glow-line' }));
        layers.route.appendChild(createEl('path', { d, class: 'route-flow-line' }));
      }

      for (const t of state.route.turnouts) {
        const swNode = XY.NODES[t.id];
        if (!XY.isNodeInZone(swNode, zone)) continue;
        const edge = XY.getEdge(t.id, t.usedLegId);
        if (!edge) continue;
        const pS = XY.toScreen(swNode.pdfX, swNode.pdfY, state.orientation);
        let nextPdf;
        if (edge.waypoints && edge.waypoints.length > 0) {
          nextPdf = edge.from === t.id ? edge.waypoints[0] : edge.waypoints[edge.waypoints.length - 1];
        } else {
          const nextN = XY.NODES[t.usedLegId];
          nextPdf = [nextN.pdfX, nextN.pdfY];
        }
        const pN = XY.toScreen(nextPdf[0], nextPdf[1], state.orientation);
        const dx = pN.x - pS.x;
        const dy = pN.y - pS.y;
        const dist = Math.hypot(dx, dy) || 1;
        const len = Math.min(16, dist * 0.65);
        layers.route.appendChild(
          createEl('line', {
            x1: pS.x,
            y1: pS.y,
            x2: pS.x + (dx / dist) * len,
            y2: pS.y + (dy / dist) * len,
            class: `blade-highlight blade-${t.openDir}`,
          })
        );
      }
    }

    // 5. 極簡無框股道文字與止衝擋
    for (const node of Object.values(XY.NODES)) {
      if (node.type !== 'track' || !XY.isNodeInZone(node, zone)) continue;
      const pt = XY.toScreen(node.pdfX, node.pdfY, state.orientation);

      if (node.bufferStop) {
        layers.labels.appendChild(
          createEl('line', {
            x1: pt.x - 4.5,
            y1: pt.y,
            x2: pt.x + 4.5,
            y2: pt.y,
            class: 'buffer-stop-mark',
          })
        );
      }

      if (node.hideLabel) continue;

      let ty = pt.y;
      if (node.bufferStop) {
        const isNorthEnd = node.pdfY < 420;
        const dirY = (isNorthEnd && isNS) || (!isNorthEnd && !isNS) ? -8 : 8;
        ty = pt.y + dirY;
      }

      layers.labels.appendChild(
        createEl(
          'text',
          { x: pt.x, y: ty, class: node.bufferStop ? 'track-label end-label' : 'track-label' },
          node.shortLabel
        )
      );
    }

    // 6. 轉轍器圓點
    for (const node of Object.values(XY.NODES)) {
      if (node.type !== 'turnout' || !XY.isNodeInZone(node, zone)) continue;
      const jPt = XY.toScreen(node.pdfX, node.pdfY, state.orientation);
      const cPt = XY.toScreen(
        node.cx != null ? node.cx : node.pdfX,
        node.cy != null ? node.cy : node.pdfY,
        state.orientation
      );
      const info = routeTurnoutMap[node.id];

      const g = createEl('g', {
        class: `turnout-group ${info ? `dir-${info.openDir}` : ''}`,
        'data-id': node.id,
      });

      g.appendChild(
        createEl('line', { x1: jPt.x, y1: jPt.y, x2: cPt.x, y2: cPt.y, class: 'turnout-stem' })
      );
      g.appendChild(
        createEl('circle', { cx: jPt.x, cy: jPt.y, r: info ? 2.4 : 1.7, class: 'turnout-junction-dot' })
      );

      if (info && info.isTrailing) {
        g.appendChild(createEl('circle', { cx: cPt.x, cy: cPt.y, r: 8.8, class: 'trailing-ring-static' }));
        g.appendChild(createEl('circle', { cx: cPt.x, cy: cPt.y, r: 8.8, class: 'trailing-ring-pulse' }));
      }

      const r = info ? 6.8 : 5.4;
      g.appendChild(createEl('circle', { cx: cPt.x, cy: cPt.y, r, class: 'turnout-circle' }));
      g.appendChild(createEl('text', { x: cPt.x, y: cPt.y + 0.3, class: 'turnout-label' }, node.label));

      layers.turnouts.appendChild(g);
    }

    // 7. 起終圖釘
    const drawPin = (ptObj, label, cls) => {
      if (!ptObj) return;
      if (!XY.isEdgeInZone(XY.EDGES[ptObj.edgeIndex], zone)) return;
      const p = XY.toScreen(ptObj.pdfX, ptObj.pdfY, state.orientation);
      const g = createEl('g', { class: `rail-pin ${cls}` });
      g.appendChild(createEl('circle', { cx: p.x, cy: p.y, r: 8, class: 'rail-pin-circle' }));
      g.appendChild(createEl('text', { x: p.x, y: p.y + 0.3, class: 'rail-pin-text' }, label));
      layers.pins.appendChild(g);
    };
    drawPin(state.startPt, '起', 'pin-start');
    drawPin(state.endPt, '終', 'pin-end');
  }

  // ========================
  // 點擊排路 + 電腦滑鼠懸停貼軌
  // ========================
  let hoverGroup = null;

  function clearHoverPreview() {
    if (hoverGroup && hoverGroup.parentNode) {
      hoverGroup.parentNode.removeChild(hoverGroup);
    }
    hoverGroup = null;
  }

  function updateHoverPreview(clientX, clientY) {
    clearHoverPreview();
    if (state.menuOpen || state.popoverOpen) return;
    const svgPt = clientToSvg(clientX, clientY);
    const unitsPerPx = getSvgUnitsPerPixel();
    const snapRadius = Math.max(6, unitsPerPx * 20);
    const snapped = XY.snapToTrack(svgPt.x, svgPt.y, state.orientation, state.zone, snapRadius);
    if (!snapped) return;

    const p = XY.toScreen(snapped.pdfX, snapped.pdfY, state.orientation);
    const g = createEl('g', { class: 'hover-snap-group' });
    g.appendChild(createEl('circle', { cx: p.x, cy: p.y, r: 7.5, class: 'hover-snap-ring' }));
    g.appendChild(createEl('circle', { cx: p.x, cy: p.y, r: 3.2, class: 'hover-snap-dot' }));
    g.appendChild(createEl('text', { x: p.x, y: p.y - 10, class: 'hover-snap-label' }, snapped.trackName));
    layers.pins.appendChild(g);
    hoverGroup = g;
  }

  function handleMapTap(clientX, clientY) {
    clearHoverPreview();
    if (state.popoverOpen) {
      setPopoverOpen(false);
      return;
    }

    const svgPt = clientToSvg(clientX, clientY);
    const unitsPerPx = getSvgUnitsPerPixel();
    const snapRadius = Math.max(8, unitsPerPx * 26);

    const snapped = XY.snapToTrack(svgPt.x, svgPt.y, state.orientation, state.zone, snapRadius);
    if (!snapped) {
      if (state.sheetExpanded) {
        state.sheetExpanded = false;
        renderBottomDock();
      }
      return;
    }

    if (!state.startPt || (state.startPt && state.endPt)) {
      state.startPt = snapped;
      state.endPt = null;
      state.pendingSecondEndPt = null;
      state.route = null;
      state.checkedTurnouts.clear();
      state.sheetExpanded = false;
    } else {
      state.endPt = snapped;
      recomputeRoute();
    }

    renderMap();
    renderBottomDock();
  }

  function recomputeRoute(preserveExpanded = false) {
    state.checkedTurnouts.clear();
    if (!state.startPt || !state.endPt) {
      state.route = null;
      return;
    }
    state.route = XY.findRouteBetweenPoints(state.startPt, state.endPt, state.orientation);
    if (!preserveExpanded) {
      state.sheetExpanded = !state.route;
    }
  }

  function clearRoute(rerender = true) {
    state.startPt = null;
    state.endPt = null;
    state.pendingSecondEndPt = null;
    state.route = null;
    state.checkedTurnouts.clear();
    state.sheetExpanded = false;
    if (rerender) {
      renderMap();
      renderBottomDock();
    }
  }

  // ========================
  // 方案 C：情境浮動膠囊 ＋ 按需展開核對抽屜
  // ========================
  function renderBottomDock() {
    elBtnClear.disabled = !state.startPt && !state.endPt;

    if (!state.startPt) {
      elIdleHintPill.hidden = false;
      elIdleHintPill.classList.remove('hint-active');
      elIdleHintPill.textContent = '點選軌道任意位置設起點';
      elRouteDrawer.hidden = true;
      return;
    }

    if (state.startPt && !state.endPt) {
      elIdleHintPill.hidden = false;
      elIdleHintPill.classList.add('hint-active');
      elIdleHintPill.textContent = `起點：${state.startPt.trackName} → 請點終點`;
      elRouteDrawer.hidden = true;
      return;
    }

    elIdleHintPill.hidden = true;
    elRouteDrawer.hidden = false;
    elRouteDrawer.classList.remove('drawer-danger', 'drawer-warn', 'drawer-safe', 'drawer-collapsed');
    if (!state.sheetExpanded) elRouteDrawer.classList.add('drawer-collapsed');
    elSheetToggle.setAttribute('aria-expanded', String(state.sheetExpanded));

    if (!state.route) {
      const pullouts = XY.suggestReversalPullouts(state.startPt, state.endPt, state.orientation, state.zone);
      elRouteDrawer.classList.add('drawer-warn');
      elSheetTitle.textContent = '需折返調車・無法單段直達';
      elSheetSubRow.textContent = `${state.startPt.trackName} → ${state.endPt.trackName}`;
      elSheetToggleBadge.textContent = state.sheetExpanded ? '收合 ▼' : '選牽出線 ▲';

      const pulloutHtml =
        pullouts.length > 0
          ? `<div class="pullout-grid">
              ${pullouts
                .map(
                  (p, i) => `
                <button class="pullout-btn" data-pullout-idx="${i}" type="button">
                  <strong>先至 ${p.label}</strong>
                  <span>分兩段共 ${p.totalSwitches} 道岔</span>
                </button>`
                )
                .join('')}
            </div>`
          : `<div class="alert-line alert-warning">目前分區無單次折返點，請點右上 ☰ 切回「全站」。</div>`;

      elSheetBody.innerHTML = `<div class="alert-stack">${pulloutHtml}</div>`;

      elSheetBody.querySelectorAll('.pullout-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          const chosen = pullouts[Number(btn.dataset.pulloutIdx)];
          if (!chosen) return;
          state.pendingSecondEndPt = state.endPt;
          state.endPt = chosen.point;
          recomputeRoute(false);
          renderMap();
          renderBottomDock();
        });
      });
      return;
    }

    const r = state.route;
    const totalSw = r.turnouts.length;
    const checkedCount = state.checkedTurnouts.size;
    const allChecked = totalSw > 0 && checkedCount === totalSw;

    const hasSpecial = r.turnouts.some((t) => t.specialWarning);
    const hasCrossing = r.crossings.length > 0;
    const hasDanger = r.trailingCount > 0 || hasSpecial;

    if (allChecked || (!hasDanger && !hasCrossing)) {
      elRouteDrawer.classList.add('drawer-safe');
    } else if (hasDanger) {
      elRouteDrawer.classList.add('drawer-danger');
    } else {
      elRouteDrawer.classList.add('drawer-warn');
    }

    const summaryParts = [];
    if (r.trailingCount > 0) summaryParts.push(`⚠ 背向 ${r.trailingCount} 處`);
    if (hasCrossing) summaryParts.push('平交道');
    if (hasSpecial) summaryParts.push('特殊道岔');
    if (summaryParts.length === 0) {
      summaryParts.push(totalSw === 0 ? '同股道直行' : '✓ 無背向道岔');
    }

    elSheetTitle.textContent = allChecked ? `✅ 已完成 ${totalSw} 處核對` : summaryParts.join('・');
    elSheetSubRow.textContent = `${r.pStart.trackName} → ${r.pEnd.trackName}｜${r.directionText}`;
    if (totalSw === 0) {
      elSheetToggleBadge.textContent = state.sheetExpanded ? '收合 ▼' : '詳情 ▲';
    } else if (state.sheetExpanded) {
      elSheetToggleBadge.textContent = `收合 (${checkedCount}/${totalSw}) ▼`;
    } else {
      elSheetToggleBadge.textContent =
        checkedCount > 0 ? `已核 ${checkedCount}/${totalSw} ▲` : `${totalSw} 處核對 ▲`;
    }

    const nonRedundantRisks = r.risks.filter((rk) => !rk.title.startsWith('背向轉轍器'));
    const alertsHtml =
      nonRedundantRisks.length > 0
        ? `<div class="alert-stack">
            ${nonRedundantRisks
              .map(
                (rk) =>
                  `<div class="alert-line alert-${rk.level}">${rk.level === 'danger' ? '🚨 ' : '⚠️ '}${rk.title}：${rk.detail}</div>`
              )
              .join('')}
          </div>`
        : '';

    const checklistHtml =
      totalSw > 0
        ? `
          ${allChecked ? `<div class="done-banner">✅ 全數 ${totalSw} 處轉轍器開通方向核對完成</div>` : ''}
          <div class="checklist">
            ${r.turnouts
              .map((t) => {
                const checked = state.checkedTurnouts.has(t.id);
                return `
                  <div class="check-item ${t.isTrailing ? 'is-trailing' : ''} ${checked ? 'is-checked' : ''}" data-sw-id="${t.id}">
                    <span class="check-box" aria-hidden="true">${checked ? '✓' : ''}</span>
                    <div class="check-row">
                      <span class="seq-num">#${t.seq}</span>
                      <span class="sw-num">${t.label}號</span>
                      <span class="dir-pill dir-pill-${t.openDir}">${t.openArrow} ${t.openLabel}</span>
                      ${t.isTrailing ? `<span class="trail-pill">⚠背向</span>` : ''}
                      ${t.pair ? `<span class="pair-tag">連動${t.pair}</span>` : ''}
                    </div>
                    <button class="focus-sw-btn" type="button" data-focus-id="${t.id}" title="置中此轉轍器">🎯</button>
                  </div>
                `;
              })
              .join('')}
          </div>
        `
        : `<div class="alert-stack"><div class="alert-line alert-info">同股道直行（未經過轉轍器）</div></div>`;

    const nextLegHtml = state.pendingSecondEndPt
      ? `<button id="btnNextLeg" class="next-leg-btn" type="button">折返完成 → 排第二段（往 ${state.pendingSecondEndPt.trackName}）</button>`
      : '';

    elSheetBody.innerHTML = alertsHtml + checklistHtml + nextLegHtml;

    elSheetBody.querySelectorAll('.check-item').forEach((row) => {
      row.addEventListener('click', (e) => {
        if (e.target.closest('.focus-sw-btn')) return;
        const id = row.dataset.swId;
        if (state.checkedTurnouts.has(id)) state.checkedTurnouts.delete(id);
        else state.checkedTurnouts.add(id);
        renderBottomDock();
      });
    });

    elSheetBody.querySelectorAll('.focus-sw-btn').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        centerOnNode(btn.dataset.focusId, 145);
        state.sheetExpanded = false;
        renderBottomDock();
      });
    });

    const btnNextLeg = document.getElementById('btnNextLeg');
    if (btnNextLeg) {
      btnNextLeg.addEventListener('click', () => {
        state.startPt = state.endPt;
        state.endPt = state.pendingSecondEndPt;
        state.pendingSecondEndPt = null;
        recomputeRoute(false);
        renderMap();
        renderBottomDock();
      });
    }
  }

  // ========================
  // 觸控拖曳 / 雙指縮放 / 精準點擊
  // ========================
  function initPanZoomAndTap() {
    const pointers = new Map();
    let downPos = null;
    let lastSingle = null;
    let lastPinchDist = null;
    let lastPinchMid = null;
    let isDragging = false;
    let hadMultiTouch = false;

    svg.addEventListener('pointerdown', (e) => {
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pointers.size === 1) {
        downPos = { x: e.clientX, y: e.clientY };
        lastSingle = { x: e.clientX, y: e.clientY };
        isDragging = false;
        hadMultiTouch = false;
        lastPinchDist = null;
      } else if (pointers.size === 2) {
        hadMultiTouch = true;
        isDragging = true;
        const [p1, p2] = Array.from(pointers.values());
        lastPinchDist = Math.hypot(p2.x - p1.x, p2.y - p1.y);
        lastPinchMid = { x: (p1.x + p2.x) / 2, y: (p1.y + p2.y) / 2 };
      }
    });

    svg.addEventListener('pointermove', (e) => {
      if (!pointers.has(e.pointerId)) {
        if (e.pointerType === 'mouse') {
          updateHoverPreview(e.clientX, e.clientY);
        }
        return;
      }
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      const unitsPerPx = getSvgUnitsPerPixel();

      if (pointers.size === 1 && lastSingle && !hadMultiTouch) {
        const dx = e.clientX - lastSingle.x;
        const dy = e.clientY - lastSingle.y;
        if (downPos && Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y) > 6) {
          isDragging = true;
          clearHoverPreview();
        }
        if (isDragging) {
          state.viewBox.x -= dx * unitsPerPx;
          state.viewBox.y -= dy * unitsPerPx;
          applyViewBox();
        }
        lastSingle = { x: e.clientX, y: e.clientY };
      } else if (pointers.size === 2) {
        clearHoverPreview();
        const [p1, p2] = Array.from(pointers.values());
        const dist = Math.hypot(p2.x - p1.x, p2.y - p1.y);
        const mid = { x: (p1.x + p2.x) / 2, y: (p1.y + p2.y) / 2 };
        if (lastPinchDist && dist > 10) zoomBy(lastPinchDist / dist, mid.x, mid.y);
        if (lastPinchMid) {
          const curScale = getSvgUnitsPerPixel();
          state.viewBox.x -= (mid.x - lastPinchMid.x) * curScale;
          state.viewBox.y -= (mid.y - lastPinchMid.y) * curScale;
          applyViewBox();
        }
        lastPinchDist = dist;
        lastPinchMid = mid;
      }
    });

    const handleUp = (e, allowTap) => {
      const wasTracked = pointers.has(e.pointerId);
      pointers.delete(e.pointerId);
      if (allowTap && wasTracked && !isDragging && !hadMultiTouch && pointers.size === 0) {
        handleMapTap(e.clientX, e.clientY);
      }
      if (!allowTap && e.pointerType === 'mouse') {
        clearHoverPreview();
      }
      if (pointers.size === 1) {
        const [rem] = Array.from(pointers.values());
        lastSingle = { x: rem.x, y: rem.y };
        lastPinchDist = null;
      } else if (pointers.size === 0) {
        lastSingle = null;
        downPos = null;
        lastPinchDist = null;
      }
    };

    svg.addEventListener('pointerup', (e) => handleUp(e, true));
    svg.addEventListener('pointercancel', (e) => handleUp(e, false));
    svg.addEventListener('pointerleave', (e) => handleUp(e, false));

    svg.addEventListener(
      'wheel',
      (e) => {
        e.preventDefault();
        zoomBy(e.deltaY > 0 ? 1.14 : 0.88, e.clientX, e.clientY);
      },
      { passive: false }
    );
  }

  // ========================
  // 事件綁定與啟動
  // ========================
  function bindEvents() {
    elBtnStationQuick.addEventListener('click', (e) => {
      e.stopPropagation();
      setPopoverOpen(!state.popoverOpen);
    });

    document.addEventListener('click', (e) => {
      if (state.popoverOpen && !e.target.closest('.brand-wrap')) {
        setPopoverOpen(false);
      }
    });

    document.getElementById('btnFlip').addEventListener('click', () => {
      state.orientation = state.orientation === 'NS' ? 'SN' : 'NS';
      if (state.startPt && state.endPt) {
        const prevChecked = new Set(state.checkedTurnouts);
        recomputeRoute(true);
        state.checkedTurnouts = prevChecked;
      }
      const vb = XY.getZoneViewBox(state.zone, state.orientation);
      state.viewBox = fitBoxToCanvas(vb);
      applyViewBox();
      renderMap();
      renderBottomDock();
    });

    elBtnClear.addEventListener('click', () => clearRoute(true));

    elBtnMenu.addEventListener('click', () => setMenuOpen(!state.menuOpen));
    elBtnCloseMenu.addEventListener('click', () => setMenuOpen(false));
    elDrawerBackdrop.addEventListener('click', () => setMenuOpen(false));
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        if (state.menuOpen) setMenuOpen(false);
        if (state.popoverOpen) setPopoverOpen(false);
      }
    });

    elBtnOverlay.addEventListener('click', () => {
      state.showOverlay = !state.showOverlay;
      elBtnOverlay.setAttribute('aria-pressed', String(state.showOverlay));
      renderMap();
    });

    elBtnLengths.addEventListener('click', () => {
      state.showLengths = !state.showLengths;
      elBtnLengths.setAttribute('aria-pressed', String(state.showLengths));
      renderMap();
    });

    elBtnTheme.addEventListener('click', () => {
      state.theme = state.theme === 'ep' ? 'day' : 'ep';
      document.documentElement.setAttribute('data-theme', state.theme);
      elBtnTheme.setAttribute('aria-pressed', String(state.theme === 'day'));
      try {
        localStorage.setItem('tra_shunting_theme', state.theme);
      } catch {}
    });

    document.getElementById('btnZoomReset').addEventListener('click', () => {
      state.viewBox = fitBoxToCanvas(XY.getZoneViewBox(state.zone, state.orientation));
      applyViewBox();
      setMenuOpen(false);
    });

    window.addEventListener('resize', () => {
      state.viewBox = fitBoxToCanvas(XY.getZoneViewBox(state.zone, state.orientation));
      applyViewBox();
    });

    elSheetToggle.addEventListener('click', () => {
      state.sheetExpanded = !state.sheetExpanded;
      renderBottomDock();
    });
  }

  function restoreSavedTheme() {
    try {
      const savedTheme = localStorage.getItem('tra_shunting_theme');
      if (savedTheme === 'day' || savedTheme === 'ep') {
        state.theme = savedTheme;
        document.documentElement.setAttribute('data-theme', savedTheme);
        elBtnTheme.setAttribute('aria-pressed', String(savedTheme === 'day'));
      }
    } catch {}
  }

  restoreSavedTheme();
  bindEvents();
  initPanZoomAndTap();
  initCurrentStation();
})();

