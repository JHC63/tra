(function () {
  const XY = window.XY;
  const SVG_NS = 'http://www.w3.org/2000/svg';
  const THEME_KEYS = ['tra_railkit_theme', 'tra_shunting_theme', 'tra_nrseat_theme'];

  const ICON_MOON =
    '<svg class="ui-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>';
  const ICON_SUN =
    '<svg class="ui-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>';
  const ICON_CHECK =
    '<svg class="ui-icon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>';

  const state = {
    stationId: XY.ACTIVE_STATION_ID || 'station',
    orientation: 'NS',
    theme: 'light',
    popoverOpen: false,
    startPt: null,
    endPt: null,
    route: null,
    viewBox: { x: 40, y: 20, w: 400, h: 820 },
  };

  const svg = document.getElementById('stationSvg');
  const elBtnStation = document.getElementById('btnStationQuick');
  const elStationName = document.getElementById('stationBadgeText');
  const elOrientation = document.getElementById('orientationBadge');
  const elPopover = document.getElementById('stationPopover');
  const elBtnFlip = document.getElementById('btnFlip');
  const elBtnClear = document.getElementById('btnClear');
  const elBtnTheme = document.getElementById('btnTheme');
  const elToast = document.getElementById('toast');

  const layers = {
    landmarks: document.getElementById('layerLandmarks'),
    tracks: document.getElementById('layerTracks'),
    crossings: document.getElementById('layerCrossings'),
    route: document.getElementById('layerRoute'),
    labels: document.getElementById('layerLabels'),
    turnouts: document.getElementById('layerTurnouts'),
    pins: document.getElementById('layerPins'),
  };

  function readSavedTheme() {
    try {
      for (const key of THEME_KEYS) {
        const val = localStorage.getItem(key);
        if (val === 'dark' || val === 'light') return val;
      }
    } catch (_) {}
    const attr = document.documentElement.getAttribute('data-theme');
    return attr === 'dark' || attr === 'ep' ? 'dark' : 'light';
  }

  function applyTheme(theme, persist = false) {
    const normalized = theme === 'dark' || theme === 'ep' ? 'dark' : 'light';
    state.theme = normalized;
    document.documentElement.setAttribute('data-theme', normalized);
    if (elBtnTheme) {
      elBtnTheme.innerHTML = normalized === 'dark' ? ICON_SUN : ICON_MOON;
      const label = normalized === 'dark' ? '切換為日間模式' : '切換為夜間模式';
      elBtnTheme.setAttribute('aria-label', label);
      elBtnTheme.setAttribute('title', label);
    }
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', normalized === 'dark' ? '#0c131d' : '#0057b8');
    }
    if (persist) {
      try {
        THEME_KEYS.forEach((key) => localStorage.setItem(key, normalized));
      } catch (_) {}
    }
  }

  function el(tag, attrs = {}, text = null) {
    const node = document.createElementNS(SVG_NS, tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (v !== undefined && v !== null) node.setAttribute(k, String(v));
    }
    if (text !== null) node.textContent = text;
    return node;
  }

  function estimateTextWidth(str, fontSize) {
    let w = 0;
    for (const ch of String(str || '')) {
      w += /[\u4e00-\u9fff（）]/.test(ch) ? fontSize * 1.02 : fontSize * 0.62;
    }
    return w;
  }

  function tokenizeVertical(str) {
    const tokens = [];
    const s = String(str || '').trim();
    let i = 0;
    while (i < s.length) {
      if (s[i] === '(' || s[i] === '（') {
        const close = s.indexOf(s[i] === '(' ? ')' : '）', i + 1);
        if (close !== -1 && close - i <= 5) {
          tokens.push(s.slice(i, close + 1));
          i = close + 1;
          continue;
        }
      }
      if (/[A-Za-z0-9./-]/.test(s[i])) {
        let j = i;
        while (j < s.length && /[A-Za-z0-9./-]/.test(s[j]) && j - i < 4) j++;
        tokens.push(s.slice(i, j));
        i = j;
        continue;
      }
      if (s[i] === ' ') {
        i++;
        continue;
      }
      tokens.push(s[i]);
      i++;
    }
    return tokens;
  }

  function appendVerticalText(parent, x, y, text, cls, baseFontSize, maxH = null, maxW = null) {
    const tokens = tokenizeVertical(text);
    if (!tokens.length) return null;
    let fs = baseFontSize;
    let lh = fs * 1.08;
    if (maxH != null && tokens.length * lh > maxH) {
      const scale = maxH / (tokens.length * lh);
      fs = Math.max(3.6, fs * scale);
      lh = fs * 1.05;
    }
    if (maxW != null) {
      let widest = 0;
      for (const tk of tokens) {
        const tw = estimateTextWidth(tk, fs);
        if (tw > widest) widest = tw;
      }
      if (widest > maxW) {
        fs = Math.max(3.6, fs * (maxW / widest));
        lh = fs * 1.05;
      }
    }
    const tEl = el('text', {
      x: x.toFixed(1),
      y: y.toFixed(1),
      class: cls,
      style: fs !== baseFontSize ? `font-size:${fs.toFixed(2)}px` : null,
    });
    const startY = y - ((tokens.length - 1) * lh) / 2;
    tokens.forEach((tk, idx) => {
      const sp = el('tspan', {
        x: x.toFixed(1),
        y: (startY + idx * lh).toFixed(1),
      }, tk);
      tEl.appendChild(sp);
    });
    parent.appendChild(tEl);
    return { el: tEl, height: tokens.length * lh, fontSize: fs };
  }

  function appendBoxLabel(parent, cx, cy, boxW, boxH, label, cls, baseFontSize) {
    const estW = estimateTextWidth(label, baseFontSize);
    if (estW <= boxW - 1.5) {
      parent.appendChild(el('text', { x: cx, y: cy, class: cls }, label));
      return;
    }
    if (boxH >= boxW * 1.15) {
      appendVerticalText(parent, cx, cy, label, cls, baseFontSize, Math.max(6, boxH - 2.5), Math.max(5, boxW - 1.5));
      return;
    }
    const fs = Math.max(3.8, baseFontSize * ((boxW - 1.5) / estW));
    parent.appendChild(
      el('text', { x: cx, y: cy, class: cls, style: `font-size:${fs.toFixed(2)}px` }, label)
    );
  }

  function isUnusedNode(n) {
    return Boolean(n && (n.unused || (n.label && (n.label.includes('停用') || n.label.includes('已不使用')))));
  }

  function isUnusedEdge(e) {
    return Boolean(
      e.unused ||
        (e.trackName && (e.trackName.includes('停用') || e.trackName.includes('已不使用'))) ||
        isUnusedNode(XY.NODES[e.from]) ||
        isUnusedNode(XY.NODES[e.to])
    );
  }

  function ptsToD(pdfPts) {
    return pdfPts
      .map(([px, py], i) => {
        const p = XY.toScreen(px, py, state.orientation);
        return (i === 0 ? 'M' : 'L') + ' ' + p.x.toFixed(1) + ' ' + p.y.toFixed(1);
      })
      .join(' ');
  }

  function clientToSvg(cx, cy) {
    const ctm = svg.getScreenCTM();
    if (ctm) {
      const pt = svg.createSVGPoint();
      pt.x = cx;
      pt.y = cy;
      const r = pt.matrixTransform(ctm.inverse());
      return { x: r.x, y: r.y };
    }
    const rect = svg.getBoundingClientRect();
    return {
      x: state.viewBox.x + ((cx - rect.left) / (rect.width || 1)) * state.viewBox.w,
      y: state.viewBox.y + ((cy - rect.top) / (rect.height || 1)) * state.viewBox.h,
    };
  }

  function unitsPerPx() {
    const ctm = svg.getScreenCTM();
    if (ctm && ctm.a > 0) return 1 / ctm.a;
    const rect = svg.getBoundingClientRect();
    return Math.max(state.viewBox.w / (rect.width || 1), state.viewBox.h / (rect.height || 1));
  }

  function fitBox(box) {
    const rect = svg.getBoundingClientRect();
    if (!rect.width || !rect.height) return { ...box };
    const ca = rect.width / rect.height;
    const ba = box.w / box.h;
    if (ca > ba) {
      const nw = box.h * ca;
      return { x: box.x - (nw - box.w) / 2, y: box.y, w: nw, h: box.h };
    }
    const nh = box.w / ca;
    return { x: box.x, y: box.y - (nh - box.h) / 2, w: box.w, h: nh };
  }

  function applyViewBox() {
    const { x, y, w, h } = state.viewBox;
    svg.setAttribute('viewBox', x.toFixed(1) + ' ' + y.toFixed(1) + ' ' + w.toFixed(1) + ' ' + h.toFixed(1));
  }

  function resetView() {
    state.viewBox = fitBox(XY.getZoneViewBox('all', state.orientation));
    applyViewBox();
  }

  function zoomBy(factor, cx = null, cy = null) {
    const anchor =
      cx !== null && cy !== null
        ? clientToSvg(cx, cy)
        : { x: state.viewBox.x + state.viewBox.w / 2, y: state.viewBox.y + state.viewBox.h / 2 };
    const nw = Math.min(1400, Math.max(70, state.viewBox.w * factor));
    const scale = nw / state.viewBox.w;
    state.viewBox.x = anchor.x - (anchor.x - state.viewBox.x) * scale;
    state.viewBox.y = anchor.y - (anchor.y - state.viewBox.y) * scale;
    state.viewBox.w = nw;
    state.viewBox.h = state.viewBox.h * scale;
    applyViewBox();
  }

  function setPopoverOpen(open) {
    state.popoverOpen = open;
    if (elPopover) elPopover.hidden = !open;
    if (elBtnStation) elBtnStation.setAttribute('aria-expanded', String(open));
  }

  function renderStationSwitcher() {
    if (!elPopover) return;
    const stations = Array.isArray(window.SHUNTING_STATIONS) ? window.SHUNTING_STATIONS : [];
    elPopover.innerHTML = stations
      .map((st) => {
        const active = st.id === state.stationId;
        const code = st.code ? `<span class="popover-code">${st.code}</span>` : '';
        return `
          <button class="popover-item ${active ? 'active' : ''}" data-station="${st.id}" data-folder="${st.folder}" role="option" aria-selected="${active}" type="button">
            <span class="popover-label">${code}<span>${st.name}</span></span>
            <span class="popover-check">${active ? ICON_CHECK : ''}</span>
          </button>
        `;
      })
      .join('');

    elPopover.querySelectorAll('[data-station]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const sid = btn.dataset.station;
        const folder = btn.dataset.folder;
        setPopoverOpen(false);
        if (!sid || sid === state.stationId) return;
        try { localStorage.setItem('tra_shunting_station', sid); } catch {}
        if (folder) window.location.href = `../${folder}/index.html`;
      });
    });
  }

  function resolveRouteTurnoutPositions(swNodes, tMap) {
    const items = [];
    for (const n of swNodes) {
      const info = tMap[n.id];
      if (!info) continue;
      const j = XY.toScreen(n.pdfX, n.pdfY, state.orientation);
      const c0 = XY.toScreen(n.cx != null ? n.cx : n.pdfX, n.cy != null ? n.cy : n.pdfY, state.orientation);
      items.push({
        id: n.id,
        jx: j.x,
        jy: j.y,
        x0: c0.x,
        y0: c0.y,
        x: c0.x,
        y: c0.y,
        r: info.isTrailing ? 8.3 : 6.7,
      });
    }

    const pins = [];
    if (state.startPt) pins.push(XY.toScreen(state.startPt.pdfX, state.startPt.pdfY, state.orientation));
    if (state.endPt) pins.push(XY.toScreen(state.endPt.pdfX, state.endPt.pdfY, state.orientation));

    const MAX_DISP = 16;
    for (let iter = 0; iter < 24; iter++) {
      // Pairwise separation among routed turnouts
      for (let i = 0; i < items.length; i++) {
        for (let k = i + 1; k < items.length; k++) {
          const a = items[i];
          const b = items[k];
          let dx = b.x - a.x;
          let dy = b.y - a.y;
          let d = Math.hypot(dx, dy);
          const minDist = a.r + b.r + 1.6;
          if (d < minDist) {
            if (d < 0.01) {
              dx = 1;
              dy = 0;
              d = 1;
            }
            const push = (minDist - d) * 0.54;
            const ux = dx / d;
            const uy = dy / d;
            a.x -= ux * push;
            a.y -= uy * push;
            b.x += ux * push;
            b.y += uy * push;
          }
        }
      }

      // Keep clear of start/end pins and gently anchor toward original CAD circle center
      for (const a of items) {
        for (const pin of pins) {
          let dx = a.x - pin.x;
          let dy = a.y - pin.y;
          let d = Math.hypot(dx, dy);
          const minPinDist = a.r + 7.2;
          if (d < minPinDist) {
            if (d < 0.01) {
              dx = a.x0 - a.jx || 1;
              dy = a.y0 - a.jy || 0;
              d = Math.hypot(dx, dy) || 1;
            }
            const push = (minPinDist - d) * 0.65;
            a.x += (dx / d) * push;
            a.y += (dy / d) * push;
          }
        }

        // Light spring back toward original position so non-colliding badges stay exact
        a.x += (a.x0 - a.x) * 0.08;
        a.y += (a.y0 - a.y) * 0.08;

        // Clamp maximum offset from original CAD position
        const ox = a.x - a.x0;
        const oy = a.y - a.y0;
        const od = Math.hypot(ox, oy);
        if (od > MAX_DISP) {
          a.x = a.x0 + (ox / od) * MAX_DISP;
          a.y = a.y0 + (oy / od) * MAX_DISP;
        }
      }
    }

    const posMap = new Map();
    for (const a of items) {
      posMap.set(a.id, { x: a.x, y: a.y });
    }
    return posMap;
  }

  function render() {
    Object.values(layers).forEach((g) => (g.innerHTML = ''));

    const isNS = state.orientation === 'NS';
    const meta = XY.STATION_META || { name: '台鐵場站' };
    if (elStationName) elStationName.textContent = meta.name;
    if (elOrientation) elOrientation.textContent = isNS ? '上N下S' : '上S下N';
    elBtnClear.disabled = !state.startPt && !state.endPt;
    svg.classList.toggle('has-route', Boolean(state.route));

    if (state.startPt && state.endPt && !state.route) {
      elToast.hidden = false;
      elToast.textContent = '需折返・請先改點牽出線';
    } else {
      elToast.hidden = true;
    }

    // 1. 地標
    for (const p of XY.LANDMARKS.platforms) {
      const a = XY.toScreen(p.pdfX1, p.pdfY1, state.orientation);
      const b = XY.toScreen(p.pdfX2, p.pdfY2, state.orientation);
      const x = Math.min(a.x, b.x), y = Math.min(a.y, b.y);
      const w = Math.abs(b.x - a.x), h = Math.abs(b.y - a.y);
      layers.landmarks.appendChild(el('rect', { x, y, width: w, height: h, class: 'platform-rect' }));
      appendBoxLabel(layers.landmarks, x + w / 2, y + h / 2, w, h, p.label, 'landmark-text', 6.0);
    }

    for (const b of XY.LANDMARKS.buildings) {
      const c = XY.toScreen(b.pdfX, b.pdfY, state.orientation);
      layers.landmarks.appendChild(
        el('rect', {
          x: c.x - b.w / 2, y: c.y - b.h / 2, width: b.w, height: b.h,
          class: b.primary ? 'building-rect primary' : 'building-rect',
        })
      );
      appendBoxLabel(
        layers.landmarks,
        c.x,
        c.y,
        b.w,
        b.h,
        b.label,
        b.primary ? 'landmark-text primary' : 'landmark-text',
        b.primary ? 6.8 : 6.0
      );
    }

    for (const d of XY.LANDMARKS.directions) {
      const c = XY.toScreen(d.pdfX, d.pdfY, state.orientation);
      layers.landmarks.appendChild(
        el('text', { x: c.x, y: c.y, class: 'direction-text' }, isNS ? d.label : d.flippedLabel)
      );
    }

    // 2. 軌道（停用支線自動虛線）
    XY.EDGES.forEach((edge, idx) => {
      const d = ptsToD(XY.getEdgeRawPdfPoints(edge, true));
      const unused = isUnusedEdge(edge);
      const cls = unused ? 'track-line unused-line' : edge.mainLine ? 'track-line main-line' : 'track-line';
      layers.tracks.appendChild(el('path', { d, class: cls }));
      layers.tracks.appendChild(el('path', { d, class: 'track-hit', 'data-edge': idx }));
    });

    // 3. 平交道
    const activeCrossings = new Set(state.route?.crossings || []);
    for (const x of XY.LANDMARKS.crossings) {
      const a = XY.toScreen(x.pdfX1, x.pdfY1, state.orientation);
      const b = XY.toScreen(x.pdfX2, x.pdfY2, state.orientation);
      const hit = [...activeCrossings].some((c) => c.includes(x.label.slice(0, 4)));
      layers.crossings.appendChild(
        el('line', { x1: a.x, y1: a.y, x2: b.x, y2: b.y, class: hit ? 'crossing-band active' : 'crossing-band' })
      );
      const lp = XY.toScreen(x.labelPdfX, x.labelPdfY, state.orientation);
      layers.crossings.appendChild(el('text', { x: lp.x, y: lp.y, class: 'crossing-text' }, hit ? '⚠ ' + x.label : x.label));
    }

    // 4. 發光進路 + 開通股亮線
    const tMap = state.route?.turnoutMap || {};
    if (state.route) {
      for (const seg of state.route.segments) {
        const d = ptsToD(seg.pdfPts);
        layers.route.appendChild(el('path', { d, class: 'route-glow' }));
        layers.route.appendChild(el('path', { d, class: 'route-flow' }));
      }
      for (const t of state.route.turnouts) {
        const sw = XY.NODES[t.id];
        const edge = XY.getEdge(t.id, t.usedLegId);
        if (!edge) continue;
        const pS = XY.toScreen(sw.pdfX, sw.pdfY, state.orientation);
        let nextPdf;
        if (edge.waypoints && edge.waypoints.length) {
          nextPdf = edge.from === t.id ? edge.waypoints[0] : edge.waypoints[edge.waypoints.length - 1];
        } else {
          const nn = XY.NODES[t.usedLegId];
          nextPdf = [nn.pdfX, nn.pdfY];
        }
        const pN = XY.toScreen(nextPdf[0], nextPdf[1], state.orientation);
        const dx = pN.x - pS.x, dy = pN.y - pS.y;
        const dist = Math.hypot(dx, dy) || 1;
        const len = Math.min(18, dist * 0.7);
        layers.route.appendChild(
          el('line', {
            x1: pS.x, y1: pS.y,
            x2: pS.x + (dx / dist) * len, y2: pS.y + (dy / dist) * len,
            class: 'blade-hl blade-' + t.openDir,
          })
        );
      }
    }

    // 5. 股道標籤＋內建有效長＋止衝擋
    for (const n of Object.values(XY.NODES)) {
      if (n.type !== 'track') continue;
      const pt = XY.toScreen(n.pdfX, n.pdfY, state.orientation);
      const unused = isUnusedNode(n);

      if (n.bufferStop) {
        layers.labels.appendChild(
          el('line', { x1: pt.x - 4.5, y1: pt.y, x2: pt.x + 4.5, y2: pt.y, class: 'buffer-stop' })
        );
      }
      if (n.hideLabel) continue;

      const hasLen = Boolean(n.length && !n.shortLabel.includes(n.length));
      const labelCls = unused ? 'track-label unused-label' : n.bufferStop ? 'track-label end-label' : 'track-label';
      const lpt = XY.toScreen(
        n.labelPdfX != null ? n.labelPdfX : n.pdfX,
        n.labelPdfY != null ? n.labelPdfY : n.pdfY,
        state.orientation
      );

      if (n.verticalLabel) {
        const vFs = n.labelFontSize || 6.0;
        const vCls = labelCls + ' vertical-label';
        const info = appendVerticalText(layers.labels, lpt.x, lpt.y, n.shortLabel, vCls, vFs);
        if (hasLen && info) {
          layers.labels.appendChild(
            el('text', { x: lpt.x, y: lpt.y + info.height / 2 + 5.0, class: 'track-len' }, n.length)
          );
        }
      } else if (n.bufferStop) {
        const isNorth = n.pdfY < 420;
        const sign = (isNorth && isNS) || (!isNorth && !isNS) ? -1 : 1;
        const text = hasLen ? n.shortLabel + ' ' + n.length : n.shortLabel;
        layers.labels.appendChild(el('text', { x: lpt.x, y: lpt.y + sign * 8.5, class: labelCls }, text));
      } else {
        layers.labels.appendChild(el('text', { x: lpt.x, y: lpt.y, class: labelCls }, n.shortLabel));
        if (hasLen) {
          layers.labels.appendChild(el('text', { x: lpt.x, y: lpt.y + 8.5, class: 'track-len' }, n.length));
        }
      }
    }

    // 6. 轉轍器（進路道岔精簡比例＋自動防重疊微推開，細引線仍指真實交會點）
    const swNodes = Object.values(XY.NODES).filter((n) => n.type === 'turnout');
    swNodes.sort((a, b) => (tMap[a.id] ? 1 : 0) - (tMap[b.id] ? 1 : 0));
    const adjustedPos = state.route ? resolveRouteTurnoutPositions(swNodes, tMap) : new Map();

    for (const n of swNodes) {
      const j = XY.toScreen(n.pdfX, n.pdfY, state.orientation);
      const baseC = XY.toScreen(n.cx != null ? n.cx : n.pdfX, n.cy != null ? n.cy : n.pdfY, state.orientation);
      const c = adjustedPos.get(n.id) || baseC;
      const info = tMap[n.id];

      const g = el('g', { class: info ? 'turnout-group on-route dir-' + info.openDir : 'turnout-group' });
      g.appendChild(el('line', { x1: j.x, y1: j.y, x2: c.x, y2: c.y, class: 'turnout-stem' }));
      g.appendChild(el('circle', { cx: j.x, cy: j.y, r: info ? 2.2 : 1.6, class: 'turnout-dot' }));

      if (info && info.isTrailing) {
        g.appendChild(el('circle', { cx: c.x, cy: c.y, r: 7.5, class: 'trail-ring' }));
        g.appendChild(el('circle', { cx: c.x, cy: c.y, r: 7.5, class: 'trail-pulse' }));
      }

      const lbl = String(n.label || '');
      const lenCls = lbl.length >= 4 ? ' len-4' : lbl.length === 3 ? ' len-3' : '';
      let idEl;

      if (info) {
        g.appendChild(el('circle', { cx: c.x, cy: c.y, r: 6.2, class: 'turnout-circle' }));
        idEl = el('text', { x: c.x, y: c.y - 2.0, class: 'turnout-id' + lenCls }, lbl);
        g.appendChild(idEl);
        g.appendChild(el('text', { x: c.x, y: c.y + 2.3, class: 'turnout-dir' }, info.openArrow));
      } else {
        g.appendChild(el('circle', { cx: c.x, cy: c.y, r: 5.0, class: 'turnout-circle' }));
        idEl = el('text', { x: c.x, y: c.y + 0.2, class: 'turnout-id' + lenCls }, lbl);
        g.appendChild(idEl);
      }

      layers.turnouts.appendChild(g);

      if (idEl && typeof idEl.getComputedTextLength === 'function') {
        const maxW = info ? 8.2 : 8.0;
        const w = idEl.getComputedTextLength();
        if (w > maxW) {
          idEl.setAttribute('textLength', maxW.toFixed(2));
          idEl.setAttribute('lengthAdjust', 'spacingAndGlyphs');
        }
      }
    }

    // 7. 起／終圖釘
    const drawPin = (pt, text, cls) => {
      if (!pt) return;
      const p = XY.toScreen(pt.pdfX, pt.pdfY, state.orientation);
      const g = el('g', { class: cls });
      g.appendChild(el('circle', { cx: p.x, cy: p.y, r: 6.6, class: 'pin-circle' }));
      g.appendChild(el('text', { x: p.x, y: p.y + 0.3, class: 'pin-text' }, text));
      layers.pins.appendChild(g);
    };
    drawPin(state.startPt, '起', 'pin-start');
    drawPin(state.endPt, '終', 'pin-end');
  }

  let hoverEl = null;
  function clearHover() {
    if (hoverEl && hoverEl.parentNode) hoverEl.parentNode.removeChild(hoverEl);
    hoverEl = null;
  }

  function showHover(cx, cy) {
    clearHover();
    if (state.popoverOpen) return;
    const s = clientToSvg(cx, cy);
    const snap = XY.snapToTrack(s.x, s.y, state.orientation, 'all', Math.max(6, unitsPerPx() * 20));
    if (!snap) return;
    const p = XY.toScreen(snap.pdfX, snap.pdfY, state.orientation);
    const g = el('g');
    g.appendChild(el('circle', { cx: p.x, cy: p.y, r: 7, class: 'hover-ring' }));
    g.appendChild(el('circle', { cx: p.x, cy: p.y, r: 3, class: 'hover-dot' }));
    layers.pins.appendChild(g);
    hoverEl = g;
  }

  function onTap(cx, cy) {
    clearHover();
    if (state.popoverOpen) {
      setPopoverOpen(false);
      return;
    }
    const s = clientToSvg(cx, cy);
    const snap = XY.snapToTrack(s.x, s.y, state.orientation, 'all', Math.max(8, unitsPerPx() * 28));
    if (!snap) return;

    if (!state.startPt || (state.startPt && state.endPt)) {
      state.startPt = snap;
      state.endPt = null;
      state.route = null;
    } else {
      state.endPt = snap;
      state.route = XY.findRouteBetweenPoints(state.startPt, state.endPt, state.orientation);
    }
    render();
  }

  const ptrs = new Map();
  let downPos = null, lastSingle = null, lastDist = null, lastMid = null, dragging = false, multi = false;

  svg.addEventListener('pointerdown', (e) => {
    ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (ptrs.size === 1) {
      downPos = lastSingle = { x: e.clientX, y: e.clientY };
      dragging = false; multi = false; lastDist = null;
    } else if (ptrs.size === 2) {
      multi = true; dragging = true;
      const [a, b] = Array.from(ptrs.values());
      lastDist = Math.hypot(b.x - a.x, b.y - a.y);
      lastMid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
    }
  });

  svg.addEventListener('pointermove', (e) => {
    if (!ptrs.has(e.pointerId)) {
      if (e.pointerType === 'mouse') showHover(e.clientX, e.clientY);
      return;
    }
    ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const upp = unitsPerPx();
    if (ptrs.size === 1 && lastSingle && !multi) {
      if (downPos && Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y) > 6) {
        dragging = true;
        clearHover();
      }
      if (dragging) {
        state.viewBox.x -= (e.clientX - lastSingle.x) * upp;
        state.viewBox.y -= (e.clientY - lastSingle.y) * upp;
        applyViewBox();
      }
      lastSingle = { x: e.clientX, y: e.clientY };
    } else if (ptrs.size === 2) {
      clearHover();
      const [a, b] = Array.from(ptrs.values());
      const dist = Math.hypot(b.x - a.x, b.y - a.y);
      const mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
      if (lastDist && dist > 10) zoomBy(lastDist / dist, mid.x, mid.y);
      if (lastMid) {
        const s = unitsPerPx();
        state.viewBox.x -= (mid.x - lastMid.x) * s;
        state.viewBox.y -= (mid.y - lastMid.y) * s;
        applyViewBox();
      }
      lastDist = dist;
      lastMid = mid;
    }
  });

  const onUp = (e, allowTap) => {
    const tracked = ptrs.has(e.pointerId);
    ptrs.delete(e.pointerId);
    if (allowTap && tracked && !dragging && !multi && ptrs.size === 0) onTap(e.clientX, e.clientY);
    if (!allowTap && e.pointerType === 'mouse') clearHover();
    if (ptrs.size === 1) {
      const [r] = Array.from(ptrs.values());
      lastSingle = { x: r.x, y: r.y };
      lastDist = null;
    } else if (ptrs.size === 0) {
      lastSingle = downPos = lastDist = null;
    }
  };

  svg.addEventListener('pointerup', (e) => onUp(e, true));
  svg.addEventListener('pointercancel', (e) => onUp(e, false));
  svg.addEventListener('pointerleave', (e) => onUp(e, false));
  svg.addEventListener('wheel', (e) => {
    e.preventDefault();
    zoomBy(e.deltaY > 0 ? 1.14 : 0.88, e.clientX, e.clientY);
  }, { passive: false });

  if (elBtnStation) {
    elBtnStation.addEventListener('click', (e) => {
      e.stopPropagation();
      setPopoverOpen(!state.popoverOpen);
    });
  }

  document.addEventListener('click', (e) => {
    if (state.popoverOpen && !e.target.closest('.brand-wrap')) {
      setPopoverOpen(false);
    }
  });

  elBtnFlip.addEventListener('click', () => {
    state.orientation = state.orientation === 'NS' ? 'SN' : 'NS';
    if (state.startPt && state.endPt) {
      state.route = XY.findRouteBetweenPoints(state.startPt, state.endPt, state.orientation);
    }
    resetView();
    render();
  });

  elBtnClear.addEventListener('click', () => {
    state.startPt = state.endPt = state.route = null;
    render();
  });

  elBtnTheme.addEventListener('click', () => {
    const next = state.theme === 'dark' ? 'light' : 'dark';
    applyTheme(next, true);
  });

  window.addEventListener('resize', resetView);

  applyTheme(readSavedTheme(), false);
  if (typeof XY.rebuildGraph === 'function') XY.rebuildGraph();
  try { localStorage.setItem('tra_shunting_station', state.stationId); } catch {}
  renderStationSwitcher();
  resetView();
  render();
})();
