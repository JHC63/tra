/**
 * 美術館站場站拓撲與幾何資料 — 100% 原始 AutoCAD PDF 向量精準座標版
 *
 * 座標來源：直接由 美術館站 (107年10月更新版) AutoCAD PDF 內部向量線段抽取（精度 0.1 pt）
 * 原始頁框：595.22 × 842（經 Rotate 90 → 上N下S、左西右東標準座標系）
 *   - 上 N 下 S：screenX = x,           screenY = y     （左:西 西正線／右:東 東正線）
 *   - 上 S 下 N：screenX = 595.22 - x,  screenY = 842 - y （純 180° 旋轉）
 *
 * 全站規模：
 *   - 轉轍器總數：12 座（北端：11A/B, 13A/B, 15, 17；南端：12A/B, 14A/B, 16, 18）
 *   - 地下車站雙島式月台，四股正線（西二/西一 324m、東一/東二 320m），南北雙渡線
 */

(function (global) {
  const XY = (global.XY = global.XY || {});

  const CAD_W = 595.22;
  const CAD_H = 842;

  const STATION_META = {
    name: '美術館站',
    northDirLabel: '往北（台南方向）',
    southDirLabel: '往南（高雄方向）',
    sideHintNS: '左:西 右:東',
    sideHintSN: '左:東 右:西',
  };

  function toScreen(x, y, orientation = 'NS') {
    if (orientation === 'SN') {
      return { x: CAD_W - x, y: CAD_H - y };
    }
    return { x, y };
  }

  const NODES = {
    // ========================
    // 北端進出線 (往台南)
    // ========================
    N_WEST_MAIN: {
      id: 'N_WEST_MAIN',
      type: 'track',
      label: '往台南(西正線)',
      shortLabel: '西正線',
      pdfX: 244.6,
      pdfY: 60.0,
      labelPdfX: 224.0,
      labelPdfY: 72.0,
      pullout: true,
      zones: ['north'],
    },
    N_EAST_MAIN: {
      id: 'N_EAST_MAIN',
      type: 'track',
      label: '往台南(東正線)',
      shortLabel: '東正線',
      pdfX: 276.2,
      pdfY: 60.0,
      labelPdfX: 296.0,
      labelPdfY: 72.0,
      pullout: true,
      zones: ['north'],
    },

    // ========================
    // 站場中段股道（由西至東）
    // ========================
    T_W2_MAIN: {
      id: 'T_W2_MAIN',
      type: 'track',
      label: '西第二主正線 (324m)',
      shortLabel: '西二主',
      length: '324m',
      pdfX: 210.4,
      pdfY: 403.0,
      labelPdfX: 192.0,
      labelPdfY: 403.0,
      zones: ['yard', 'north', 'south'],
    },
    T_W1_MAIN: {
      id: 'T_W1_MAIN',
      type: 'track',
      label: '西第一主正線 (324m)',
      shortLabel: '西一主',
      length: '324m',
      pdfX: 244.6,
      pdfY: 403.0,
      labelPdfX: 244.6,
      labelPdfY: 380.0,
      zones: ['yard', 'north', 'south'],
    },
    T_E1_MAIN: {
      id: 'T_E1_MAIN',
      type: 'track',
      label: '東第一主正線 (320m)',
      shortLabel: '東一主',
      length: '320m',
      pdfX: 276.2,
      pdfY: 403.0,
      labelPdfX: 276.2,
      labelPdfY: 426.0,
      zones: ['yard', 'north', 'south'],
    },
    T_E2_MAIN: {
      id: 'T_E2_MAIN',
      type: 'track',
      label: '東第二主正線 (320m)',
      shortLabel: '東二主',
      length: '320m',
      pdfX: 310.3,
      pdfY: 403.0,
      labelPdfX: 329.0,
      labelPdfY: 403.0,
      zones: ['yard', 'north', 'south'],
    },

    // ========================
    // 南端進出線 (往高雄)
    // ========================
    S_WEST_MAIN: {
      id: 'S_WEST_MAIN',
      type: 'track',
      label: '往高雄(西正線)',
      shortLabel: '西正線',
      pdfX: 244.6,
      pdfY: 756.4,
      labelPdfX: 224.0,
      labelPdfY: 744.0,
      pullout: true,
      zones: ['south'],
    },
    S_EAST_MAIN: {
      id: 'S_EAST_MAIN',
      type: 'track',
      label: '往高雄(東正線)',
      shortLabel: '東正線',
      pdfX: 276.2,
      pdfY: 756.4,
      labelPdfX: 296.0,
      labelPdfY: 744.0,
      pullout: true,
      zones: ['south'],
    },

    // ========================
    // 北端轉轍器 (6 座：11A/B, 13A/B, 15, 17)
    // ========================
    SW_11A: {
      id: 'SW_11A',
      type: 'turnout',
      label: '11A',
      pdfX: 244.6,
      pdfY: 138.7,
      cx: 231.0,
      cy: 136.3,
      facing: 'N_WEST_MAIN',
      normal: 'SW_13B',
      reverse: 'SW_11B',
      pair: '11B',
      zones: ['north'],
    },
    SW_11B: {
      id: 'SW_11B',
      type: 'turnout',
      label: '11B',
      pdfX: 276.2,
      pdfY: 164.9,
      cx: 289.5,
      cy: 167.5,
      facing: 'SW_13A',
      normal: 'N_EAST_MAIN',
      reverse: 'SW_11A',
      pair: '11A',
      zones: ['north'],
    },
    SW_13A: {
      id: 'SW_13A',
      type: 'turnout',
      label: '13A',
      pdfX: 276.2,
      pdfY: 191.2,
      cx: 289.5,
      cy: 188.8,
      facing: 'SW_11B',
      normal: 'SW_15',
      reverse: 'SW_13B',
      pair: '13B',
      zones: ['north'],
    },
    SW_13B: {
      id: 'SW_13B',
      type: 'turnout',
      label: '13B',
      pdfX: 244.6,
      pdfY: 217.5,
      cx: 257.5,
      cy: 220.0,
      facing: 'SW_17',
      normal: 'SW_11A',
      reverse: 'SW_13A',
      pair: '13A',
      zones: ['north'],
    },
    SW_17: {
      id: 'SW_17',
      type: 'turnout',
      label: '17',
      pdfX: 244.6,
      pdfY: 235.9,
      cx: 231.0,
      cy: 233.5,
      facing: 'SW_13B',
      normal: 'T_W1_MAIN',
      reverse: 'T_W2_MAIN',
      zones: ['north'],
    },
    SW_15: {
      id: 'SW_15',
      type: 'turnout',
      label: '15',
      pdfX: 276.2,
      pdfY: 235.9,
      cx: 289.5,
      cy: 233.5,
      facing: 'SW_13A',
      normal: 'T_E1_MAIN',
      reverse: 'T_E2_MAIN',
      zones: ['north'],
    },

    // ========================
    // 南端轉轍器 (6 座：12A/B, 14A/B, 16, 18)
    // ========================
    SW_18: {
      id: 'SW_18',
      type: 'turnout',
      label: '18',
      pdfX: 244.6,
      pdfY: 556.6,
      cx: 231.0,
      cy: 559.1,
      facing: 'SW_14A',
      normal: 'T_W1_MAIN',
      reverse: 'T_W2_MAIN',
      zones: ['south'],
    },
    SW_16: {
      id: 'SW_16',
      type: 'turnout',
      label: '16',
      pdfX: 276.2,
      pdfY: 556.6,
      cx: 289.5,
      cy: 559.1,
      facing: 'SW_14B',
      normal: 'T_E1_MAIN',
      reverse: 'T_E2_MAIN',
      zones: ['south'],
    },
    SW_14B: {
      id: 'SW_14B',
      type: 'turnout',
      label: '14B',
      pdfX: 276.2,
      pdfY: 580.3,
      cx: 289.5,
      cy: 577.9,
      facing: 'SW_16',
      normal: 'SW_12A',
      reverse: 'SW_14A',
      pair: '14A',
      zones: ['south'],
    },
    SW_14A: {
      id: 'SW_14A',
      type: 'turnout',
      label: '14A',
      pdfX: 244.6,
      pdfY: 606.5,
      cx: 231.0,
      cy: 609.1,
      facing: 'SW_12B',
      normal: 'SW_18',
      reverse: 'SW_14B',
      pair: '14B',
      zones: ['south'],
    },
    SW_12B: {
      id: 'SW_12B',
      type: 'turnout',
      label: '12B',
      pdfX: 244.6,
      pdfY: 659.1,
      cx: 231.0,
      cy: 656.7,
      facing: 'SW_14A',
      normal: 'S_WEST_MAIN',
      reverse: 'SW_12A',
      pair: '12A',
      zones: ['south'],
    },
    SW_12A: {
      id: 'SW_12A',
      type: 'turnout',
      label: '12A',
      pdfX: 276.2,
      pdfY: 685.4,
      cx: 289.5,
      cy: 688.0,
      facing: 'S_EAST_MAIN',
      normal: 'SW_14B',
      reverse: 'SW_12B',
      pair: '12B',
      zones: ['south'],
    },
  };

  const EDGES = [
    // ---- 西第一主正線 ----
    { from: 'N_WEST_MAIN', to: 'SW_11A', trackName: '往台南(西正線)', mainLine: true },
    { from: 'SW_11A', to: 'SW_13B', trackName: '西正線北渡線段', mainLine: true },
    { from: 'SW_13B', to: 'SW_17', trackName: '西第一主正線北段', mainLine: true },
    { from: 'SW_17', to: 'T_W1_MAIN', trackName: '西第一主正線', mainLine: true },
    { from: 'T_W1_MAIN', to: 'SW_18', trackName: '西第一主正線', mainLine: true },
    { from: 'SW_18', to: 'SW_14A', trackName: '西第一主正線南段', mainLine: true },
    { from: 'SW_14A', to: 'SW_12B', trackName: '西正線南渡線段', mainLine: true },
    { from: 'SW_12B', to: 'S_WEST_MAIN', trackName: '往高雄(西正線)', mainLine: true },

    // ---- 西第二主正線 ----
    {
      from: 'SW_17',
      to: 'T_W2_MAIN',
      waypoints: [[210.4, 264.2]],
      trackName: '西第二主正線',
      mainLine: true,
    },
    {
      from: 'T_W2_MAIN',
      to: 'SW_18',
      waypoints: [[210.4, 528.2]],
      trackName: '西第二主正線',
      mainLine: true,
    },

    // ---- 東第一主正線 ----
    { from: 'N_EAST_MAIN', to: 'SW_11B', trackName: '往台南(東正線)', mainLine: true },
    { from: 'SW_11B', to: 'SW_13A', trackName: '東正線北渡線段', mainLine: true },
    { from: 'SW_13A', to: 'SW_15', trackName: '東第一主正線北段', mainLine: true },
    { from: 'SW_15', to: 'T_E1_MAIN', trackName: '東第一主正線', mainLine: true },
    { from: 'T_E1_MAIN', to: 'SW_16', trackName: '東第一主正線', mainLine: true },
    { from: 'SW_16', to: 'SW_14B', trackName: '東第一主正線南段', mainLine: true },
    { from: 'SW_14B', to: 'SW_12A', trackName: '東正線南渡線段', mainLine: true },
    { from: 'SW_12A', to: 'S_EAST_MAIN', trackName: '往高雄(東正線)', mainLine: true },

    // ---- 東第二主正線 ----
    {
      from: 'SW_15',
      to: 'T_E2_MAIN',
      waypoints: [[310.3, 264.2]],
      trackName: '東第二主正線',
      mainLine: true,
    },
    {
      from: 'T_E2_MAIN',
      to: 'SW_16',
      waypoints: [[310.3, 528.2]],
      trackName: '東第二主正線',
      mainLine: true,
    },

    // ---- 南北正線四組渡線 ----
    { from: 'SW_11A', to: 'SW_11B', trackName: '11A-11B 北正線渡線' },
    { from: 'SW_13A', to: 'SW_13B', trackName: '13A-13B 北正線渡線' },
    { from: 'SW_14A', to: 'SW_14B', trackName: '14A-14B 南正線渡線' },
    { from: 'SW_12A', to: 'SW_12B', trackName: '12A-12B 南正線渡線' },
  ];

  const LANDMARKS = {
    platforms: [
      {
        id: 'PF_2',
        label: '第2月台',
        pdfX1: 217.0,
        pdfY1: 319.1,
        pdfX2: 238.0,
        pdfY2: 487.4,
        zones: ['yard', 'north', 'south'],
      },
      {
        id: 'PF_1',
        label: '第1月台',
        pdfX1: 282.7,
        pdfY1: 319.1,
        pdfX2: 303.8,
        pdfY2: 487.4,
        zones: ['yard', 'north', 'south'],
      },
    ],
    crossings: [],
    buildings: [],
    directions: [
      {
        id: 'DIR_N',
        label: '↑ 往台南 (北 N)',
        flippedLabel: '↓ 往台南 (北 N)',
        pdfX: 260.4,
        pdfY: 36.0,
        zones: ['north'],
      },
      {
        id: 'DIR_S',
        label: '↓ 往高雄 (南 S)',
        flippedLabel: '↑ 往高雄 (南 S)',
        pdfX: 260.4,
        pdfY: 786.0,
        zones: ['south'],
      },
    ],
  };

  function isNodeInZone(node, zoneId) {
    if (zoneId === 'all') return true;
    return Array.isArray(node.zones) && node.zones.includes(zoneId);
  }

  function isEdgeInZone(edge, zoneId) {
    if (zoneId === 'all') return true;
    const n1 = NODES[edge.from];
    const n2 = NODES[edge.to];
    return isNodeInZone(n1, zoneId) && isNodeInZone(n2, zoneId);
  }

  function getZoneViewBox(zoneId, orientation = 'NS') {
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    const include = (px, py) => {
      const p = toScreen(px, py, orientation);
      if (p.x < minX) minX = p.x;
      if (p.x > maxX) maxX = p.x;
      if (p.y < minY) minY = p.y;
      if (p.y > maxY) maxY = p.y;
    };

    Object.values(NODES).forEach((n) => {
      if (isNodeInZone(n, zoneId)) {
        include(n.pdfX, n.pdfY);
        if (n.cx != null) include(n.cx, n.cy);
      }
    });
    LANDMARKS.directions.forEach((d) => {
      if (zoneId === 'all' || d.zones.includes(zoneId)) include(d.pdfX, d.pdfY);
    });

    const w = Math.max(120, maxX - minX);
    const h = Math.max(140, maxY - minY);
    const padX = Math.max(36, w * 0.16);
    const padY = Math.max(44, h * 0.07);
    return {
      x: minX - padX,
      y: minY - padY,
      w: w + padX * 2,
      h: h + padY * 2,
    };
  }

  XY.CAD_W = CAD_W;
  XY.CAD_H = CAD_H;
  XY.STATION_META = STATION_META;
  XY.toScreen = toScreen;
  XY.NODES = NODES;
  XY.EDGES = EDGES;
  XY.LANDMARKS = LANDMARKS;
  XY.isNodeInZone = isNodeInZone;
  XY.isEdgeInZone = isEdgeInZone;
  XY.getZoneViewBox = getZoneViewBox;
})(typeof window !== 'undefined' ? window : globalThis);

(function (r) { var XY = (r.XY = r.XY || {}); XY.ACTIVE_STATION_ID = "meishuguan"; })(typeof window !== 'undefined' ? window : globalThis);
