/**
 * 台鐵多車站調車進路演算與開通方向分析引擎（支援動態切換車站與任意兩點排路）
 */

(function (global) {
  const XY = (global.XY = global.XY || {});

  let ADJ = {};
  let EDGE_MAP = new Map();

  function edgeKey(a, b) {
    return a < b ? `${a}__${b}` : `${b}__${a}`;
  }

  function rebuildGraph() {
    ADJ = {};
    EDGE_MAP = new Map();
    const NODES = XY.NODES || {};
    const EDGES = XY.EDGES || [];

    Object.keys(NODES).forEach((id) => {
      ADJ[id] = [];
    });
    EDGES.forEach((edge, idx) => {
      if (!NODES[edge.from] || !NODES[edge.to]) return;
      ADJ[edge.from].push(edge.to);
      ADJ[edge.to].push(edge.from);
      EDGE_MAP.set(edgeKey(edge.from, edge.to), { ...edge, index: idx });
    });
  }

  rebuildGraph();

  function getEdge(a, b) {
    return EDGE_MAP.get(edgeKey(a, b)) || null;
  }

  function getEdgeRawPdfPoints(edge, forward = true) {
    const NODES = XY.NODES;
    const n1 = NODES[edge.from];
    const n2 = NODES[edge.to];
    const wps = edge.waypoints ? edge.waypoints : [];
    const pts = [[n1.pdfX, n1.pdfY], ...wps, [n2.pdfX, n2.pdfY]];
    return forward ? pts : pts.reverse();
  }

  function slicePolyline(pts, tStart, tEnd) {
    const segLens = [];
    let total = 0;
    for (let i = 0; i < pts.length - 1; i++) {
      const len = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]);
      segLens.push(len);
      total += len;
    }
    if (total === 0) return [pts[0], pts[pts.length - 1]];

    const reverse = tStart > tEnd;
    const a = Math.min(tStart, tEnd) * total;
    const b = Math.max(tStart, tEnd) * total;

    const out = [];
    let acc = 0;
    for (let i = 0; i < segLens.length; i++) {
      const sLen = segLens[i];
      const sStart = acc;
      const sEnd = acc + sLen;

      if (sEnd >= a && sStart <= b) {
        const localA = Math.max(0, (a - sStart) / (sLen || 1));
        const localB = Math.min(1, (b - sStart) / (sLen || 1));
        const p1 = pts[i];
        const p2 = pts[i + 1];
        const ptA = [p1[0] + (p2[0] - p1[0]) * localA, p1[1] + (p2[1] - p1[1]) * localA];
        const ptB = [p1[0] + (p2[0] - p1[0]) * localB, p1[1] + (p2[1] - p1[1]) * localB];
        if (out.length === 0) out.push(ptA);
        out.push(ptB);
      }
      acc = sEnd;
    }
    if (out.length < 2) {
      out.push(pts[0], pts[pts.length - 1]);
    }
    return reverse ? out.reverse() : out;
  }

  function pointOnPolyline(pts, t) {
    const sliced = slicePolyline(pts, t, t);
    return sliced[0];
  }

  function snapToTrack(sx, sy, orientation = 'NS', zoneId = 'all', maxDist = 42) {
    let best = null;
    const EDGES = XY.EDGES;

    EDGES.forEach((edge, edgeIndex) => {
      if (!XY.isEdgeInZone(edge, zoneId)) return;
      const rawPdf = getEdgeRawPdfPoints(edge, true);
      const screenPts = rawPdf.map(([px, py]) => XY.toScreen(px, py, orientation));

      let totalLen = 0;
      const segLens = [];
      for (let i = 0; i < screenPts.length - 1; i++) {
        const len = Math.hypot(screenPts[i + 1].x - screenPts[i].x, screenPts[i + 1].y - screenPts[i].y);
        segLens.push(len);
        totalLen += len;
      }
      if (totalLen === 0) return;

      let accLen = 0;
      for (let i = 0; i < screenPts.length - 1; i++) {
        const p1 = screenPts[i];
        const p2 = screenPts[i + 1];
        const dx = p2.x - p1.x;
        const dy = p2.y - p1.y;
        const lenSq = dx * dx + dy * dy;
        let u = lenSq > 0 ? ((sx - p1.x) * dx + (sy - p1.y) * dy) / lenSq : 0;
        u = Math.max(0, Math.min(1, u));

        const projX = p1.x + dx * u;
        const projY = p1.y + dy * u;
        const dist = Math.hypot(sx - projX, sy - projY);

        if (dist <= maxDist && (!best || dist < best.dist)) {
          const t = Math.max(0.02, Math.min(0.98, (accLen + segLens[i] * u) / totalLen));
          const [pdfX, pdfY] = pointOnPolyline(rawPdf, t);
          best = {
            edgeIndex,
            t,
            pdfX,
            pdfY,
            dist,
            trackName: edge.trackName,
            from: edge.from,
            to: edge.to,
          };
        }
        accLen += segLens[i];
      }
    });

    return best;
  }

  function getAllowedNextNodes(prevId, currId) {
    const node = XY.NODES[currId];
    if (!node) return [];
    if (node.type === 'turnout') {
      if (prevId === node.facing) {
        return [node.normal, node.reverse].filter(Boolean);
      }
      if (prevId === node.normal || prevId === node.reverse) {
        return node.facing ? [node.facing] : [];
      }
      return [];
    }
    return (ADJ[currId] || []).filter((nextId) => nextId !== prevId);
  }

  function computeOpenDirection(turnoutNode, usedLegId, orientation) {
    const NODES = XY.NODES;
    if (usedLegId === turnoutNode.normal) {
      const pS = XY.toScreen(turnoutNode.pdfX, turnoutNode.pdfY, orientation);
      const targetNode = NODES[usedLegId];
      const pT = XY.toScreen(targetNode.pdfX, targetNode.pdfY, orientation);
      const dy = pT.y - pS.y;
      return {
        openDir: 'straight',
        openArrow: dy < 0 ? '↑' : '↓',
        openLabel: '直行',
      };
    }

    const pS = XY.toScreen(turnoutNode.pdfX, turnoutNode.pdfY, orientation);
    const edge = getEdge(turnoutNode.id, usedLegId);
    let targetPdf;
    if (edge && edge.waypoints && edge.waypoints.length > 0) {
      targetPdf = edge.from === turnoutNode.id ? edge.waypoints[0] : edge.waypoints[edge.waypoints.length - 1];
    } else {
      const tNode = NODES[usedLegId];
      targetPdf = [tNode.pdfX, tNode.pdfY];
    }
    const pT = XY.toScreen(targetPdf[0], targetPdf[1], orientation);
    const dx = pT.x - pS.x;
    const dy = pT.y - pS.y;

    if (dx < -2) {
      return {
        openDir: 'left',
        openArrow: dy < 0 ? '↖' : '↙',
        openLabel: '往左開',
      };
    }
    if (dx > 2) {
      return {
        openDir: 'right',
        openArrow: dy < 0 ? '↗' : '↘',
        openLabel: '往右開',
      };
    }

    const pF = XY.toScreen(NODES[turnoutNode.facing].pdfX, NODES[turnoutNode.facing].pdfY, orientation);
    const vx = pS.x - pF.x;
    const vy = pS.y - pF.y;
    const cross = vx * dy - vy * dx;
    const isLeft = cross < 0;
    return {
      openDir: isLeft ? 'left' : 'right',
      openArrow: isLeft ? '←' : '→',
      openLabel: isLeft ? '往左開' : '往右開',
    };
  }

  function findRouteBetweenPoints(pStart, pEnd, orientation = 'NS') {
    if (!pStart || !pEnd) return null;
    const NODES = XY.NODES;
    const EDGES = XY.EDGES;

    if (pStart.edgeIndex === pEnd.edgeIndex) {
      const edge = EDGES[pStart.edgeIndex];
      const rawPts = getEdgeRawPdfPoints(edge, true);
      const subPdfPts = slicePolyline(rawPts, pStart.t, pEnd.t);
      const crossings = edge.crossing ? [edge.crossing] : [];
      return buildRouteResult({
        pStart,
        pEnd,
        segments: [{ edge, pdfPts: subPdfPts }],
        nodePath: [],
        crossings,
        endBufferStop: false,
        orientation,
      });
    }

    const startEdge = EDGES[pStart.edgeIndex];
    const pq = [];
    const bestCost = new Map();

    const initMoves = [
      { prev: startEdge.from, curr: startEdge.to },
      { prev: startEdge.to, curr: startEdge.from },
    ];

    for (const m of initMoves) {
      const key = `${m.prev}->${m.curr}`;
      bestCost.set(key, 10);
      pq.push({ cost: 10, prev: m.prev, curr: m.curr, nodes: [m.prev, m.curr] });
    }

    let solutionNodes = null;

    while (pq.length > 0) {
      pq.sort((a, b) => a.cost - b.cost);
      const top = pq.shift();
      const { cost, prev, curr, nodes } = top;

      const edgeTraversed = getEdge(prev, curr);
      if (edgeTraversed && edgeTraversed.index === pEnd.edgeIndex) {
        solutionNodes = nodes;
        break;
      }

      const nextList = getAllowedNextNodes(prev, curr);
      for (const nextId of nextList) {
        if (nodes.slice(1).includes(nextId)) continue;

        let stepCost = 10;
        const currNode = NODES[curr];
        if (currNode && currNode.type === 'turnout') {
          const isReverse =
            (prev === currNode.facing && nextId === currNode.reverse) ||
            (prev === currNode.reverse && nextId === currNode.facing);
          if (isReverse) stepCost += 3;
        }

        const newCost = cost + stepCost;
        const stateKey = `${curr}->${nextId}`;
        if (bestCost.has(stateKey) && bestCost.get(stateKey) <= newCost) continue;
        bestCost.set(stateKey, newCost);
        pq.push({ cost: newCost, prev: curr, curr: nextId, nodes: [...nodes, nextId] });
      }
    }

    if (!solutionNodes) return null;

    const segments = [];
    const crossingsSet = new Set();

    for (let i = 0; i < solutionNodes.length - 1; i++) {
      const a = solutionNodes[i];
      const b = solutionNodes[i + 1];
      const edge = getEdge(a, b);
      if (!edge) continue;

      const forward = a === edge.from;
      const rawPts = getEdgeRawPdfPoints(edge, true);

      let pdfPts;
      if (i === 0) {
        const targetT = forward ? 1 : 0;
        pdfPts = slicePolyline(rawPts, pStart.t, targetT);
      } else if (i === solutionNodes.length - 2) {
        const fromT = forward ? 0 : 1;
        pdfPts = slicePolyline(rawPts, fromT, pEnd.t);
      } else {
        pdfPts = forward ? rawPts : [...rawPts].reverse();
      }

      if (edge.crossing) crossingsSet.add(edge.crossing);
      segments.push({ edge, pdfPts });
    }

    const lastB = solutionNodes[solutionNodes.length - 1];
    const endBufferStop = Boolean(NODES[lastB]?.bufferStop);

    return buildRouteResult({
      pStart,
      pEnd,
      segments,
      nodePath: solutionNodes,
      crossings: Array.from(crossingsSet),
      endBufferStop,
      endBufferNode: endBufferStop ? NODES[lastB] : null,
      orientation,
    });
  }

  function buildRouteResult({
    pStart,
    pEnd,
    segments,
    nodePath,
    crossings,
    endBufferStop,
    endBufferNode,
    orientation,
  }) {
    const NODES = XY.NODES;
    const turnouts = [];
    const turnoutMap = {};

    for (let i = 1; i < nodePath.length - 1; i++) {
      const prevId = nodePath[i - 1];
      const currId = nodePath[i];
      const nextId = nodePath[i + 1];
      const node = NODES[currId];
      if (!node || node.type !== 'turnout') continue;

      const isFacing = prevId === node.facing;
      const approach = isFacing ? 'facing' : 'trailing';
      const usedLegId = isFacing ? nextId : prevId;
      const dirInfo = computeOpenDirection(node, usedLegId, orientation);

      const item = {
        seq: turnouts.length + 1,
        id: currId,
        label: node.label,
        openDir: dirInfo.openDir,
        openArrow: dirInfo.openArrow,
        openLabel: dirInfo.openLabel,
        usedLegId,
        approach,
        isTrailing: approach === 'trailing',
        pair: node.pair || null,
        specialWarning: node.specialWarning || null,
      };
      turnouts.push(item);
      turnoutMap[currId] = item;
    }

    const meta = XY.STATION_META || {};
    const deltaPdfY = pEnd.pdfY - pStart.pdfY;
    let directionText = '橫向移車';
    if (deltaPdfY > 10) directionText = meta.southDirLabel || '往南';
    else if (deltaPdfY < -10) directionText = meta.northDirLabel || '往北';

    const trailingTurnouts = turnouts.filter((t) => t.isTrailing);
    const specialTurnouts = turnouts.filter((t) => t.specialWarning);

    const risks = [];
    if (trailingTurnouts.length > 0) {
      risks.push({
        level: 'danger',
        title: `背向轉轍器 ${trailingTurnouts.length} 處（嚴防擠岔出軌）`,
        detail: trailingTurnouts.map((t) => `${t.label}號(${t.openArrow}${t.openLabel})`).join('、'),
      });
    }
    specialTurnouts.forEach((t) => {
      risks.push({
        level: 'danger',
        title: `${t.label}號 特殊道岔警示`,
        detail: t.specialWarning,
      });
    });
    if (crossings.length > 0) {
      risks.push({
        level: 'warning',
        title: `行經平交道：${crossings.join('、')}`,
        detail: '確認遮斷警報正常與平交道淨空。',
      });
    }
    if (endBufferStop && endBufferNode) {
      risks.push({
        level: 'warning',
        title: `前方為止衝擋（${endBufferNode.label}）`,
        detail: '注意控速與末端距離，嚴防衝撞止衝擋。',
      });
    }

    return {
      pStart,
      pEnd,
      segments,
      nodePath,
      turnouts,
      turnoutMap,
      directionText,
      crossings,
      trailingCount: trailingTurnouts.length,
      risks,
    };
  }

  function suggestReversalPullouts(pStart, pEnd, orientation = 'NS', zoneId = 'all') {
    const NODES = XY.NODES;
    const EDGES = XY.EDGES;
    const suggestions = [];
    const seen = new Set();

    EDGES.forEach((edge, idx) => {
      if (!XY.isEdgeInZone(edge, zoneId)) return;
      const n1 = NODES[edge.from];
      const n2 = NODES[edge.to];
      const pullNode = n1.pullout ? n1 : n2.pullout ? n2 : null;
      if (!pullNode || seen.has(pullNode.id)) return;
      seen.add(pullNode.id);

      const rawPts = getEdgeRawPdfPoints(edge, true);
      const t = pullNode.id === edge.from ? 0.15 : 0.85;
      const [pdfX, pdfY] = pointOnPolyline(rawPts, t);
      const midPt = { edgeIndex: idx, t, pdfX, pdfY, trackName: pullNode.label };

      const leg1 = findRouteBetweenPoints(pStart, midPt, orientation);
      if (!leg1) return;
      const leg2 = findRouteBetweenPoints(midPt, pEnd, orientation);
      if (!leg2) return;

      suggestions.push({
        id: pullNode.id,
        label: pullNode.label,
        point: midPt,
        totalSwitches: leg1.turnouts.length + leg2.turnouts.length,
      });
    });

    suggestions.sort((a, b) => a.totalSwitches - b.totalSwitches);
    return suggestions.slice(0, 4);
  }

  XY.rebuildGraph = rebuildGraph;
  XY.getEdge = getEdge;
  XY.getEdgeRawPdfPoints = getEdgeRawPdfPoints;
  XY.snapToTrack = snapToTrack;
  XY.findRouteBetweenPoints = findRouteBetweenPoints;
  XY.suggestReversalPullouts = suggestReversalPullouts;
})(typeof window !== 'undefined' ? window : globalThis);

