/**
 * 後壁站場站拓撲與幾何資料 — 100% 原始 AutoCAD PDF 向量精準座標版
 *
 * 座標來源：直接由 後壁站 (107年7月更新版) AutoCAD PDF 內部向量線段抽取（精度 0.1 pt）
 * 原始頁框：595 × 842（原圖原生即為 上N下S、左西右東）
 *   - 上 N 下 S：screenX = x,        screenY = y     （左:西 副正線／右:東 車站）
 *   - 上 S 下 N：screenX = 595 - x,  screenY = 842 - y （純 180° 旋轉）
 *
 * 全站規模：
 *   - 轉轍器總數：9 座（北端：11A/B, 13, 15；南端：16, 20, 14, 12A/B）
 *   - 重要平交道：青寮路平交道(半封) (K311+424)、後壁南方平交道 (K312+137)
 *   - 主要股道：(1)東主正線 937m、(2)西主正線 937m、(3)副正線 429m、(4)股 422m、2A 側線 260m
 */

(function (global) {
  const XY = (global.XY = global.XY || {});

  const CAD_W = 595;
  const CAD_H = 842;

  const STATION_META = {
    name: '後壁站',
    northDirLabel: '往北（南靖方向）',
    southDirLabel: '往南（新營方向）',
    sideHintNS: '左:西 右:東(車站)',
    sideHintSN: '左:東(車站) 右:西',
  };

  function toScreen(x, y, orientation = 'NS') {
    if (orientation === 'SN') {
      return { x: CAD_W - x, y: CAD_H - y };
    }
    return { x, y };
  }

  const NODES = {
    // ========================
    // 北端進出線 (往南靖)
    // ========================
    N_WEST_MAIN: {
      id: 'N_WEST_MAIN',
      type: 'track',
      label: '往南靖(西正線)',
      shortLabel: '西正線',
      pdfX: 271.8,
      pdfY: 42.0,
      labelPdfX: 251.0,
      labelPdfY: 54.0,
      pullout: true,
      zones: ['north'],
    },
    N_EAST_MAIN: {
      id: 'N_EAST_MAIN',
      type: 'track',
      label: '往南靖(東正線)',
      shortLabel: '東正線',
      pdfX: 311.3,
      pdfY: 42.0,
      labelPdfX: 332.0,
      labelPdfY: 54.0,
      pullout: true,
      zones: ['north'],
    },

    // ========================
    // 站場中段股道與側線
    // ========================
    T_4: {
      id: 'T_4',
      type: 'track',
      label: '(4)股 (422m)',
      shortLabel: '(4)',
      length: '422m',
      pdfX: 172.2,
      pdfY: 340.0,
      zones: ['yard', 'north', 'south'],
    },
    T_3_LOOP: {
      id: 'T_3_LOOP',
      type: 'track',
      label: '(3)副正線 (429m)',
      shortLabel: '(3)副正',
      length: '429m',
      pdfX: 212.5,
      pdfY: 340.0,
      zones: ['yard', 'north', 'south'],
    },
    T_2_MAIN: {
      id: 'T_2_MAIN',
      type: 'track',
      label: '(2)西主正線 (937m)',
      shortLabel: '(2)西主',
      length: '937m',
      pdfX: 272.1,
      pdfY: 340.0,
      zones: ['yard', 'north', 'south'],
    },
    T_1_MAIN: {
      id: 'T_1_MAIN',
      type: 'track',
      label: '(1)東主正線 (937m)',
      shortLabel: '(1)東主',
      length: '937m',
      pdfX: 312.0,
      pdfY: 340.0,
      zones: ['yard', 'north', 'south'],
    },
    T_2A: {
      id: 'T_2A',
      type: 'track',
      label: '2A 側線 (260m)',
      shortLabel: '2A',
      length: '260m',
      pdfX: 396.2,
      pdfY: 405.4,
      bufferStop: true,
      pullout: true,
      zones: ['south', 'yard'],
    },

    // ========================
    // 南端進出線 (往新營)
    // ========================
    S_WEST_MAIN: {
      id: 'S_WEST_MAIN',
      type: 'track',
      label: '往新營(西正線)',
      shortLabel: '西正線',
      pdfX: 272.4,
      pdfY: 802.0,
      labelPdfX: 251.0,
      labelPdfY: 790.0,
      pullout: true,
      zones: ['south'],
    },
    S_EAST_MAIN: {
      id: 'S_EAST_MAIN',
      type: 'track',
      label: '往新營(東正線)',
      shortLabel: '東正線',
      pdfX: 312.7,
      pdfY: 802.0,
      labelPdfX: 333.0,
      labelPdfY: 790.0,
      pullout: true,
      zones: ['south'],
    },

    // ========================
    // 北端轉轍器 (4 座：11A/B, 13, 15)
    // ========================
    SW_11A: {
      id: 'SW_11A',
      type: 'turnout',
      label: '11A',
      pdfX: 311.4,
      pdfY: 103.0,
      cx: 325.0,
      cy: 98.0,
      facing: 'N_EAST_MAIN',
      normal: 'T_1_MAIN',
      reverse: 'SW_11B',
      pair: '11B',
      zones: ['north'],
    },
    SW_11B: {
      id: 'SW_11B',
      type: 'turnout',
      label: '11B',
      pdfX: 272.3,
      pdfY: 134.5,
      cx: 286.0,
      cy: 138.0,
      facing: 'SW_13',
      normal: 'N_WEST_MAIN',
      reverse: 'SW_11A',
      pair: '11A',
      zones: ['north'],
    },
    SW_13: {
      id: 'SW_13',
      type: 'turnout',
      label: '13',
      pdfX: 272.0,
      pdfY: 165.6,
      cx: 258.5,
      cy: 162.5,
      facing: 'SW_11B',
      normal: 'T_2_MAIN',
      reverse: 'SW_15',
      zones: ['north'],
    },
    SW_15: {
      id: 'SW_15',
      type: 'turnout',
      label: '15',
      pdfX: 246.2,
      pdfY: 195.8,
      cx: 258.5,
      cy: 199.5,
      facing: 'SW_13',
      normal: 'T_3_LOOP',
      reverse: 'T_4',
      zones: ['north'],
    },

    // ========================
    // 南端轉轍器 (5 座：16, 20, 14, 12B, 12A)
    // ========================
    SW_16: {
      id: 'SW_16',
      type: 'turnout',
      label: '16',
      pdfX: 212.4,
      pdfY: 568.4,
      cx: 226.0,
      cy: 564.5,
      facing: 'SW_14',
      normal: 'T_3_LOOP',
      reverse: 'T_4',
      zones: ['south'],
    },
    SW_20: {
      id: 'SW_20',
      type: 'turnout',
      label: '20',
      pdfX: 312.4,
      pdfY: 602.2,
      cx: 325.5,
      cy: 599.5,
      facing: 'SW_12A',
      normal: 'T_1_MAIN',
      reverse: 'T_2A',
      zones: ['south'],
    },
    SW_14: {
      id: 'SW_14',
      type: 'turnout',
      label: '14',
      pdfX: 272.4,
      pdfY: 671.0,
      cx: 258.5,
      cy: 675.0,
      facing: 'SW_12B',
      normal: 'T_2_MAIN',
      reverse: 'SW_16',
      zones: ['south'],
    },
    SW_12B: {
      id: 'SW_12B',
      type: 'turnout',
      label: '12B',
      pdfX: 272.3,
      pdfY: 713.5,
      cx: 258.5,
      cy: 711.0,
      facing: 'SW_14',
      normal: 'S_WEST_MAIN',
      reverse: 'SW_12A',
      pair: '12A',
      zones: ['south'],
    },
    SW_12A: {
      id: 'SW_12A',
      type: 'turnout',
      label: '12A',
      pdfX: 312.1,
      pdfY: 751.2,
      cx: 325.5,
      cy: 755.5,
      facing: 'S_EAST_MAIN',
      normal: 'SW_20',
      reverse: 'SW_12B',
      pair: '12B',
      zones: ['south'],
    },
  };

  const EDGES = [
    // ---- (1)東主正線 ----
    {
      from: 'N_EAST_MAIN',
      to: 'SW_11A',
      trackName: '往南靖(東正線)',
      crossing: '青寮路平交道(K311+424)',
      mainLine: true,
    },
    { from: 'SW_11A', to: 'T_1_MAIN', trackName: '(1)東主正線', mainLine: true },
    { from: 'T_1_MAIN', to: 'SW_20', trackName: '(1)東主正線', mainLine: true },
    {
      from: 'SW_20',
      to: 'SW_12A',
      trackName: '(1)東主正線南段',
      crossing: '後壁南方平交道(K312+137)',
      mainLine: true,
    },
    { from: 'SW_12A', to: 'S_EAST_MAIN', trackName: '往新營(東正線)', mainLine: true },

    // ---- (2)西主正線 ----
    {
      from: 'N_WEST_MAIN',
      to: 'SW_11B',
      trackName: '往南靖(西正線)',
      crossing: '青寮路平交道(K311+424)',
      mainLine: true,
    },
    { from: 'SW_11B', to: 'SW_13', trackName: '(2)西主正線北段', mainLine: true },
    { from: 'SW_13', to: 'T_2_MAIN', trackName: '(2)西主正線', mainLine: true },
    {
      from: 'T_2_MAIN',
      to: 'SW_14',
      trackName: '(2)西主正線',
      crossing: '後壁南方平交道(K312+137)',
      mainLine: true,
    },
    { from: 'SW_14', to: 'SW_12B', trackName: '(2)西主正線南段', mainLine: true },
    { from: 'SW_12B', to: 'S_WEST_MAIN', trackName: '往新營(西正線)', mainLine: true },

    // ---- 南北正線渡線 ----
    { from: 'SW_11A', to: 'SW_11B', trackName: '11A-11B 北正線渡線' },
    { from: 'SW_12A', to: 'SW_12B', trackName: '12A-12B 南正線渡線' },

    // ---- (3)副正線與 (4)股 ----
    { from: 'SW_13', to: 'SW_15', trackName: '13-15 連絡線' },
    {
      from: 'SW_15',
      to: 'T_3_LOOP',
      waypoints: [[212.5, 235.2]],
      trackName: '(3)副正線 (429m)',
    },
    { from: 'T_3_LOOP', to: 'SW_16', trackName: '(3)副正線 (429m)' },
    {
      from: 'SW_16',
      to: 'SW_14',
      waypoints: [[212.2, 596.3]],
      trackName: '16-14 副正線南連絡線 (128m)',
      crossing: '後壁南方平交道(K312+137)',
    },
    {
      from: 'SW_15',
      to: 'T_4',
      waypoints: [[172.5, 239.8]],
      trackName: '(4)股 (422m)',
    },
    {
      from: 'T_4',
      to: 'SW_16',
      waypoints: [[172.2, 547.9]],
      trackName: '(4)股 (422m)',
    },

    // ---- 東側 2A 側線 ----
    {
      from: 'SW_20',
      to: 'T_2A',
      waypoints: [[396.6, 553.9]],
      trackName: '2A 側線 (260m)',
    },
  ];

  const LANDMARKS = {
    platforms: [
      {
        id: 'PF_1',
        label: '第一月台',
        pdfX1: 326.8,
        pdfY1: 253.0,
        pdfX2: 358.2,
        pdfY2: 420.4,
        zones: ['yard', 'north', 'south'],
      },
      {
        id: 'PF_2',
        label: '第二月台',
        pdfX1: 225.3,
        pdfY1: 252.5,
        pdfX2: 256.6,
        pdfY2: 424.8,
        zones: ['yard', 'north', 'south'],
      },
    ],
    crossings: [
      {
        id: 'XING_QINGLIAO',
        label: '青寮路平交道(半封) (K311+424)',
        pdfX1: 205.8,
        pdfY1: 77.7,
        pdfX2: 345.0,
        pdfY2: 77.7,
        labelPdfX: 145.0,
        labelPdfY: 77.7,
        zones: ['north'],
      },
      {
        id: 'XING_HOUBI_S',
        label: '後壁南方平交道 (K312+137)',
        pdfX1: 175.8,
        pdfY1: 620.2,
        pdfX2: 364.8,
        pdfY2: 620.2,
        labelPdfX: 416.0,
        labelPdfY: 620.2,
        zones: ['south'],
      },
    ],
    buildings: [
      {
        id: 'BLD_STATION',
        label: '後壁車站',
        pdfX: 379.2,
        pdfY: 344.0,
        w: 42,
        h: 85,
        primary: true,
        zones: ['yard', 'north', 'south'],
      },
      {
        id: 'BLD_MAINT',
        label: '道班房',
        pdfX: 382.2,
        pdfY: 210.8,
        w: 40,
        h: 45,
        zones: ['yard', 'north'],
      },
    ],
    directions: [
      {
        id: 'DIR_N',
        label: '↑ 往南靖 (北 N)',
        flippedLabel: '↓ 往南靖 (北 N)',
        pdfX: 291.6,
        pdfY: 20.0,
        zones: ['north'],
      },
      {
        id: 'DIR_S',
        label: '↓ 往新營 (南 S)',
        flippedLabel: '↑ 往新營 (南 S)',
        pdfX: 292.6,
        pdfY: 824.0,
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
    LANDMARKS.buildings.forEach((b) => {
      if (zoneId === 'all' || b.zones.includes(zoneId)) {
        include(b.pdfX - b.w / 2, b.pdfY);
        include(b.pdfX + b.w / 2, b.pdfY);
      }
    });

    const w = Math.max(120, maxX - minX);
    const h = Math.max(140, maxY - minY);
    const padX = Math.max(26, w * 0.12);
    const padY = Math.max(44, h * 0.06);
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

(function (r) { var XY = (r.XY = r.XY || {}); XY.ACTIVE_STATION_ID = "houbi"; })(typeof window !== 'undefined' ? window : globalThis);
