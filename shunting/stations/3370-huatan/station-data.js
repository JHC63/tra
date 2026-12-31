/**
 * 花壇站場站拓撲與幾何資料 — 100% 原始 AutoCAD PDF 向量精準座標版
 *
 * 座標來源：直接由 花壇站 (107年7月更新版) AutoCAD PDF 內部向量線段抽取（精度 0.1 pt）
 * 原始頁框：595 × 842（原圖原生即為 上N下S、左西右東）
 *   - 上 N 下 S：screenX = x,        screenY = y     （左:西 西副正線／右:東 車站）
 *   - 上 S 下 N：screenX = 595 - x,  screenY = 842 - y （純 180° 旋轉）
 *
 * 全站規模：
 *   - 轉轍器總數：10 座（北端：11A/B, 13, 17A/B, 21；中/南端：22, 14, 12A/B）
 *   - 重要平交道：花秀路平交道 (K221+899)、明德街平交道 (K222+470)
 *   - 停用支線：21號東側停用側線（虛線標示）
 */

(function (global) {
  const XY = (global.XY = global.XY || {});

  const CAD_W = 595;
  const CAD_H = 842;

  const STATION_META = {
    name: '花壇站',
    northDirLabel: '往北（彰化方向）',
    southDirLabel: '往南（員林方向）',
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
    // 北端進出線 (往彰化)
    // ========================
    N_WEST_MAIN: {
      id: 'N_WEST_MAIN',
      type: 'track',
      label: '往彰化(西正線)',
      shortLabel: '西正線',
      pdfX: 268.0,
      pdfY: 112.0,
      labelPdfX: 248.0,
      labelPdfY: 122.0,
      pullout: true,
      zones: ['north'],
    },
    N_EAST_MAIN: {
      id: 'N_EAST_MAIN',
      type: 'track',
      label: '往彰化(東正線)',
      shortLabel: '東正線',
      pdfX: 303.2,
      pdfY: 112.0,
      labelPdfX: 323.0,
      labelPdfY: 122.0,
      pullout: true,
      zones: ['north'],
    },

    // ========================
    // 站場中段股道與側線
    // ========================
    T_4_LOOP: {
      id: 'T_4_LOOP',
      type: 'track',
      label: '(4)西副正線 (588m)',
      shortLabel: '(4)西副',
      length: '588m',
      pdfX: 230.2,
      pdfY: 463.0,
      labelPdfX: 230.2,
      labelPdfY: 420.0,
      zones: ['yard', 'north', 'south'],
    },
    T_3_MAIN: {
      id: 'T_3_MAIN',
      type: 'track',
      label: '(3)西主正線 (513m)',
      shortLabel: '(3)西主',
      length: '513m',
      pdfX: 268.2,
      pdfY: 463.0,
      labelPdfX: 268.2,
      labelPdfY: 500.0,
      zones: ['yard', 'north', 'south'],
    },
    T_2_MAIN: {
      id: 'T_2_MAIN',
      type: 'track',
      label: '(2)東主正線 (675m)',
      shortLabel: '(2)東主',
      length: '675m',
      pdfX: 317.3,
      pdfY: 463.0,
      labelPdfX: 317.3,
      labelPdfY: 420.0,
      zones: ['yard', 'north', 'south'],
    },
    T_B2: {
      id: 'T_B2',
      type: 'track',
      label: 'B2 側線 (100m)',
      shortLabel: 'B2',
      length: '100m',
      pdfX: 350.6,
      pdfY: 296.2,
      bufferStop: true,
      pullout: true,
      zones: ['north'],
    },
    T_C2: {
      id: 'T_C2',
      type: 'track',
      label: 'C2 側線 (136m)',
      shortLabel: 'C2',
      length: '136m',
      pdfX: 350.6,
      pdfY: 576.8,
      bufferStop: true,
      pullout: true,
      zones: ['south', 'yard'],
    },
    T_A2: {
      id: 'T_A2',
      type: 'track',
      label: 'A2 側線 (136m)',
      shortLabel: 'A2',
      length: '136m',
      pdfX: 389.2,
      pdfY: 616.3,
      bufferStop: true,
      pullout: true,
      zones: ['south', 'yard'],
    },
    T_UNUSED_21: {
      id: 'T_UNUSED_21',
      type: 'track',
      label: '停用側線 (21號東側)',
      shortLabel: '停用線',
      pdfX: 408.2,
      pdfY: 360.5,
      labelPdfX: 422.0,
      labelPdfY: 356.0,
      bufferStop: true,
      unused: true,
      zones: ['north', 'yard'],
    },

    // ========================
    // 南端進出線 (往員林)
    // ========================
    S_WEST_MAIN: {
      id: 'S_WEST_MAIN',
      type: 'track',
      label: '往員林(西正線)',
      shortLabel: '西正線',
      pdfX: 268.3,
      pdfY: 772.9,
      labelPdfX: 248.0,
      labelPdfY: 760.0,
      pullout: true,
      zones: ['south'],
    },
    S_EAST_MAIN: {
      id: 'S_EAST_MAIN',
      type: 'track',
      label: '往員林(東正線)',
      shortLabel: '東正線',
      pdfX: 303.5,
      pdfY: 773.8,
      labelPdfX: 324.0,
      labelPdfY: 760.0,
      pullout: true,
      zones: ['south'],
    },

    // ========================
    // 北端轉轍器 (6 座：11A/B, 13, 17A/B, 21)
    // ========================
    SW_11A: {
      id: 'SW_11A',
      type: 'turnout',
      label: '11A',
      pdfX: 303.2,
      pdfY: 174.1,
      cx: 316.0,
      cy: 172.0,
      facing: 'N_EAST_MAIN',
      normal: 'SW_17A',
      reverse: 'SW_11B',
      pair: '11B',
      zones: ['north'],
    },
    SW_11B: {
      id: 'SW_11B',
      type: 'turnout',
      label: '11B',
      pdfX: 268.1,
      pdfY: 211.2,
      cx: 281.0,
      cy: 214.0,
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
      pdfX: 268.1,
      pdfY: 249.2,
      cx: 281.0,
      cy: 246.0,
      facing: 'SW_11B',
      normal: 'T_3_MAIN',
      reverse: 'T_4_LOOP',
      zones: ['north'],
    },
    SW_17A: {
      id: 'SW_17A',
      type: 'turnout',
      label: '17A',
      pdfX: 303.2,
      pdfY: 329.0,
      cx: 290.8,
      cy: 323.9,
      facing: 'SW_11A',
      normal: 'T_2_MAIN',
      reverse: 'SW_17B',
      pair: '17B',
      zones: ['north'],
    },
    SW_17B: {
      id: 'SW_17B',
      type: 'turnout',
      label: '17B',
      pdfX: 350.6,
      pdfY: 352.7,
      cx: 363.1,
      cy: 358.4,
      facing: 'SW_21',
      normal: 'T_B2',
      reverse: 'SW_17A',
      pair: '17A',
      zones: ['north'],
    },
    SW_21: {
      id: 'SW_21',
      type: 'turnout',
      label: '21',
      pdfX: 350.6,
      pdfY: 387.6,
      cx: 337.3,
      cy: 382.9,
      facing: 'SW_22',
      normal: 'SW_17B',
      reverse: 'T_UNUSED_21',
      zones: ['north', 'yard'],
    },

    // ========================
    // 中／南端轉轍器 (4 座：22, 14, 12B, 12A)
    // ========================
    SW_22: {
      id: 'SW_22',
      type: 'turnout',
      label: '22',
      pdfX: 350.6,
      pdfY: 459.7,
      cx: 337.3,
      cy: 455.8,
      facing: 'SW_21',
      normal: 'T_C2',
      reverse: 'T_A2',
      zones: ['south', 'yard'],
    },
    SW_14: {
      id: 'SW_14',
      type: 'turnout',
      label: '14',
      pdfX: 268.2,
      pdfY: 640.3,
      cx: 281.1,
      cy: 646.6,
      facing: 'SW_12B',
      normal: 'T_3_MAIN',
      reverse: 'T_4_LOOP',
      zones: ['south'],
    },
    SW_12B: {
      id: 'SW_12B',
      type: 'turnout',
      label: '12B',
      pdfX: 268.2,
      pdfY: 678.7,
      cx: 255.8,
      cy: 674.9,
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
      pdfX: 303.2,
      pdfY: 713.0,
      cx: 316.1,
      cy: 717.7,
      facing: 'S_EAST_MAIN',
      normal: 'T_2_MAIN',
      reverse: 'SW_12B',
      pair: '12B',
      zones: ['south'],
    },
  };

  const EDGES = [
    // ---- (2)東主正線 ----
    { from: 'N_EAST_MAIN', to: 'SW_11A', trackName: '往彰化(東正線)', mainLine: true },
    {
      from: 'SW_11A',
      to: 'SW_17A',
      trackName: '(2)東主正線北段',
      crossing: '花秀路平交道(K221+899)',
      mainLine: true,
    },
    {
      from: 'SW_17A',
      to: 'T_2_MAIN',
      waypoints: [
        [303.2, 352.9],
        [317.3, 390.4],
      ],
      trackName: '(2)東主正線',
      mainLine: true,
    },
    {
      from: 'T_2_MAIN',
      to: 'SW_12A',
      waypoints: [
        [317.3, 560.5],
        [303.2, 598.2],
      ],
      trackName: '(2)東主正線',
      crossing: '明德街平交道(K222+470)',
      mainLine: true,
    },
    { from: 'SW_12A', to: 'S_EAST_MAIN', trackName: '往員林(東正線)', mainLine: true },

    // ---- (3)西主正線 ----
    { from: 'N_WEST_MAIN', to: 'SW_11B', trackName: '往彰化(西正線)', mainLine: true },
    { from: 'SW_11B', to: 'SW_13', trackName: '(3)西主正線北段', mainLine: true },
    {
      from: 'SW_13',
      to: 'T_3_MAIN',
      trackName: '(3)西主正線',
      crossing: '花秀路平交道(K221+899)',
      mainLine: true,
    },
    { from: 'T_3_MAIN', to: 'SW_14', trackName: '(3)西主正線', mainLine: true },
    {
      from: 'SW_14',
      to: 'SW_12B',
      trackName: '(3)西主正線南段',
      crossing: '明德街平交道(K222+470)',
      mainLine: true,
    },
    { from: 'SW_12B', to: 'S_WEST_MAIN', trackName: '往員林(西正線)', mainLine: true },

    // ---- 南北正線渡線 ----
    { from: 'SW_11A', to: 'SW_11B', trackName: '11A-11B 北正線渡線' },
    { from: 'SW_12A', to: 'SW_12B', trackName: '12A-12B 南正線渡線' },

    // ---- (4)西副正線 ----
    {
      from: 'SW_13',
      to: 'T_4_LOOP',
      waypoints: [[230.2, 278.3]],
      trackName: '(4)西副正線',
      crossing: '花秀路平交道(K221+899)',
    },
    {
      from: 'T_4_LOOP',
      to: 'SW_14',
      waypoints: [[230.3, 612.7]],
      trackName: '(4)西副正線',
    },

    // ---- 東側貨場／側線群 (B2, C2, A2, 停用線) ----
    { from: 'SW_17A', to: 'SW_17B', trackName: '17A-17B 東側連絡線' },
    { from: 'SW_17B', to: 'T_B2', trackName: 'B2 側線 (100m)' },
    { from: 'SW_17B', to: 'SW_21', trackName: '東側側線中段' },
    { from: 'SW_21', to: 'T_UNUSED_21', trackName: '停用側線 (已不使用)', unused: true },
    { from: 'SW_21', to: 'SW_22', trackName: '東側側線中段' },
    { from: 'SW_22', to: 'T_C2', trackName: 'C2 側線 (136m)' },
    {
      from: 'SW_22',
      to: 'T_A2',
      waypoints: [[389.2, 477.7]],
      trackName: 'A2 側線 (136m)',
    },
  ];

  const LANDMARKS = {
    platforms: [
      {
        id: 'PF_1',
        label: '第一月台',
        pdfX1: 279.1,
        pdfY1: 393.0,
        pdfX2: 306.5,
        pdfY2: 533.5,
        zones: ['yard', 'north', 'south'],
      },
      {
        id: 'PF_2',
        label: '第二月台',
        pdfX1: 193.6,
        pdfY1: 395.4,
        pdfX2: 218.8,
        pdfY2: 535.7,
        zones: ['yard', 'north', 'south'],
      },
    ],
    crossings: [
      {
        id: 'XING_HUAXIU',
        label: '花秀路平交道 (K221+899)',
        pdfX1: 202.9,
        pdfY1: 272.4,
        pdfX2: 336.7,
        pdfY2: 272.4,
        labelPdfX: 400.0,
        labelPdfY: 272.4,
        zones: ['north'],
      },
      {
        id: 'XING_MINGDE',
        label: '明德街平交道 (K222+470)',
        pdfX1: 221.3,
        pdfY1: 661.0,
        pdfX2: 343.3,
        pdfY2: 661.0,
        labelPdfX: 402.0,
        labelPdfY: 661.0,
        zones: ['south'],
      },
    ],
    buildings: [
      {
        id: 'BLD_STATION',
        label: '花壇車站',
        pdfX: 395.2,
        pdfY: 447.4,
        w: 35,
        h: 43,
        primary: true,
        zones: ['yard', 'north', 'south'],
      },
      {
        id: 'BLD_MAINT',
        label: '道班房',
        pdfX: 397.5,
        pdfY: 393.8,
        w: 26,
        h: 36,
        zones: ['yard', 'north'],
      },
    ],
    directions: [
      {
        id: 'DIR_N',
        label: '↑ 往彰化 (北 N)',
        flippedLabel: '↓ 往彰化 (北 N)',
        pdfX: 285.6,
        pdfY: 86.0,
        zones: ['north'],
      },
      {
        id: 'DIR_S',
        label: '↓ 往員林 (南 S)',
        flippedLabel: '↑ 往員林 (南 S)',
        pdfX: 285.9,
        pdfY: 800.0,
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
    const padY = Math.max(46, h * 0.08);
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

(function (r) { var XY = (r.XY = r.XY || {}); XY.ACTIVE_STATION_ID = "huatan"; })(typeof window !== 'undefined' ? window : globalThis);
