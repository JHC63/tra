/**
 * 南靖站場站拓撲與幾何資料 — 100% 原始 AutoCAD PDF 向量精準座標版
 *
 * 座標來源：直接由 南靖站 (107年7月更新版) AutoCAD PDF 內部向量線段抽取（精度 0.1 pt）
 * 原始頁框：595 × 842（原圖原生即為 上N下S、左西右東）
 *   - 上 N 下 S：screenX = x,        screenY = y     （左:西 車站／右:東 東主正線）
 *   - 上 S 下 N：screenX = 595 - x,  screenY = 842 - y （純 180° 旋轉）
 *
 * 全站規模：
 *   - 轉轍器總數：12 座（北端：11A/B, 13, 15, 17；中／南端：24, 22, 20, 18, 14A/B, 12）
 *   - 重要平交道：溪洲平交道 (K305+462)
 *   - 停用支線：24號西側停用側線（虛線標示）
 */

(function (global) {
  const XY = (global.XY = global.XY || {});

  const CAD_W = 595;
  const CAD_H = 842;

  const STATION_META = {
    name: '南靖站',
    northDirLabel: '往北（水上方向）',
    southDirLabel: '往南（後壁方向）',
    sideHintNS: '左:西(車站) 右:東',
    sideHintSN: '左:東 右:西(車站)',
  };

  function toScreen(x, y, orientation = 'NS') {
    if (orientation === 'SN') {
      return { x: CAD_W - x, y: CAD_H - y };
    }
    return { x, y };
  }

  const NODES = {
    // ========================
    // 北端進出線 (往水上)
    // ========================
    N_WEST_MAIN: {
      id: 'N_WEST_MAIN',
      type: 'track',
      label: '往水上(西正線)',
      shortLabel: '西正線',
      pdfX: 269.4,
      pdfY: 103.0,
      labelPdfX: 248.0,
      labelPdfY: 115.0,
      pullout: true,
      zones: ['north'],
    },
    N_EAST_MAIN: {
      id: 'N_EAST_MAIN',
      type: 'track',
      label: '往水上(東正線)',
      shortLabel: '東正線',
      pdfX: 374.3,
      pdfY: 100.8,
      labelPdfX: 394.0,
      labelPdfY: 115.0,
      pullout: true,
      zones: ['north'],
    },

    // ========================
    // 站場中段股道與側線（由西至東）
    // ========================
    T_1: {
      id: 'T_1',
      type: 'track',
      label: '(1)股 (560m)',
      shortLabel: '(1)',
      length: '560m',
      pdfX: 185.0,
      pdfY: 410.0,
      zones: ['yard', 'north', 'south'],
    },
    T_UNUSED_24: {
      id: 'T_UNUSED_24',
      type: 'track',
      label: '停用支線 (24號西側)',
      shortLabel: '停用線',
      pdfX: 127.2,
      pdfY: 504.2,
      labelPdfX: 112.0,
      labelPdfY: 500.0,
      bufferStop: true,
      unused: true,
      zones: ['yard', 'south'],
    },
    T_1_SPUR: {
      id: 'T_1_SPUR',
      type: 'track',
      label: '西側支線 (22號)',
      shortLabel: '側線',
      pdfX: 127.2,
      pdfY: 524.5,
      labelPdfX: 112.0,
      labelPdfY: 530.0,
      bufferStop: true,
      pullout: true,
      zones: ['yard', 'south'],
    },
    T_2: {
      id: 'T_2',
      type: 'track',
      label: '(2)股 (434m)',
      shortLabel: '(2)',
      length: '434m',
      pdfX: 220.3,
      pdfY: 445.0,
      zones: ['yard', 'north', 'south'],
    },
    T_3_MAIN: {
      id: 'T_3_MAIN',
      type: 'track',
      label: '(3)西主正線 (586m)',
      shortLabel: '(3)西主',
      length: '586m',
      pdfX: 255.4,
      pdfY: 445.0,
      zones: ['yard', 'north', 'south'],
    },
    T_4_LOOP: {
      id: 'T_4_LOOP',
      type: 'track',
      label: '(4)副正線 (580m)',
      shortLabel: '(4)副正',
      length: '580m',
      pdfX: 323.2,
      pdfY: 445.0,
      zones: ['yard', 'north', 'south'],
    },
    T_5_MAIN: {
      id: 'T_5_MAIN',
      type: 'track',
      label: '(5)東主正線 (587m)',
      shortLabel: '(5)東主',
      length: '587m',
      pdfX: 356.1,
      pdfY: 445.0,
      zones: ['yard', 'north', 'south'],
    },

    // ========================
    // 南端進出線 (往後壁)
    // ========================
    S_WEST_MAIN: {
      id: 'S_WEST_MAIN',
      type: 'track',
      label: '往後壁(西正線)',
      shortLabel: '西正線',
      pdfX: 270.2,
      pdfY: 803.0,
      labelPdfX: 248.0,
      labelPdfY: 790.0,
      pullout: true,
      zones: ['south'],
    },
    S_EAST_MAIN: {
      id: 'S_EAST_MAIN',
      type: 'track',
      label: '往後壁(東正線)',
      shortLabel: '東正線',
      pdfX: 356.5,
      pdfY: 803.0,
      labelPdfX: 378.0,
      labelPdfY: 790.0,
      pullout: true,
      zones: ['south'],
    },

    // ========================
    // 北端轉轍器 (5 座：11A/B, 13, 15, 17)
    // ========================
    SW_11A: {
      id: 'SW_11A',
      type: 'turnout',
      label: '11A',
      pdfX: 374.6,
      pdfY: 194.9,
      cx: 388.0,
      cy: 191.5,
      facing: 'N_EAST_MAIN',
      normal: 'T_5_MAIN',
      reverse: 'SW_11B',
      pair: '11B',
      zones: ['north'],
    },
    SW_13: {
      id: 'SW_13',
      type: 'turnout',
      label: '13',
      pdfX: 269.8,
      pdfY: 212.8,
      cx: 255.0,
      cy: 210.0,
      facing: 'N_WEST_MAIN',
      normal: 'SW_15',
      reverse: 'SW_11B',
      zones: ['north'],
    },
    SW_15: {
      id: 'SW_15',
      type: 'turnout',
      label: '15',
      pdfX: 269.5,
      pdfY: 234.1,
      cx: 253.0,
      cy: 238.0,
      facing: 'SW_13',
      normal: 'T_3_MAIN',
      reverse: 'SW_17',
      zones: ['north'],
    },
    SW_11B: {
      id: 'SW_11B',
      type: 'turnout',
      label: '11B',
      pdfX: 310.6,
      pdfY: 253.4,
      cx: 327.6,
      cy: 252.9,
      facing: 'T_4_LOOP',
      normal: 'SW_13',
      reverse: 'SW_11A',
      pair: '11A',
      zones: ['north'],
    },
    SW_17: {
      id: 'SW_17',
      type: 'turnout',
      label: '17',
      pdfX: 219.9,
      pdfY: 315.3,
      cx: 234.0,
      cy: 318.0,
      facing: 'SW_15',
      normal: 'T_2',
      reverse: 'T_1',
      zones: ['north'],
    },

    // ========================
    // 中／南端轉轍器 (7 座：24, 22, 20, 18, 14B, 14A, 12)
    // ========================
    SW_24: {
      id: 'SW_24',
      type: 'turnout',
      label: '24',
      pdfX: 185.2,
      pdfY: 472.3,
      cx: 199.0,
      cy: 468.0,
      facing: 'T_1',
      normal: 'SW_22',
      reverse: 'T_UNUSED_24',
      zones: ['yard', 'south'],
    },
    SW_22: {
      id: 'SW_22',
      type: 'turnout',
      label: '22',
      pdfX: 185.2,
      pdfY: 491.9,
      cx: 199.0,
      cy: 494.0,
      facing: 'SW_24',
      normal: 'SW_20',
      reverse: 'T_1_SPUR',
      zones: ['yard', 'south'],
    },
    SW_20: {
      id: 'SW_20',
      type: 'turnout',
      label: '20',
      pdfX: 220.9,
      pdfY: 572.6,
      cx: 207.5,
      cy: 580.0,
      facing: 'SW_18',
      normal: 'SW_22',
      reverse: 'T_2',
      zones: ['south'],
    },
    SW_18: {
      id: 'SW_18',
      type: 'turnout',
      label: '18',
      pdfX: 269.8,
      pdfY: 602.4,
      cx: 284.0,
      cy: 598.0,
      facing: 'SW_12',
      normal: 'T_3_MAIN',
      reverse: 'SW_20',
      zones: ['south'],
    },
    SW_14B: {
      id: 'SW_14B',
      type: 'turnout',
      label: '14B',
      pdfX: 313.5,
      pdfY: 689.1,
      cx: 329.0,
      cy: 685.0,
      facing: 'T_4_LOOP',
      normal: 'SW_12',
      reverse: 'SW_14A',
      pair: '14A',
      zones: ['south'],
    },
    SW_14A: {
      id: 'SW_14A',
      type: 'turnout',
      label: '14A',
      pdfX: 356.3,
      pdfY: 729.4,
      cx: 368.4,
      cy: 733.0,
      facing: 'S_EAST_MAIN',
      normal: 'T_5_MAIN',
      reverse: 'SW_14B',
      pair: '14B',
      zones: ['south'],
    },
    SW_12: {
      id: 'SW_12',
      type: 'turnout',
      label: '12',
      pdfX: 270.2,
      pdfY: 732.2,
      cx: 256.0,
      cy: 736.0,
      facing: 'S_WEST_MAIN',
      normal: 'SW_18',
      reverse: 'SW_14B',
      zones: ['south'],
    },
  };

  const EDGES = [
    // ---- (5)東主正線 ----
    { from: 'N_EAST_MAIN', to: 'SW_11A', trackName: '往水上(東正線)', mainLine: true },
    {
      from: 'SW_11A',
      to: 'T_5_MAIN',
      waypoints: [
        [374.7, 254.2],
        [356.1, 287.4],
      ],
      trackName: '(5)東主正線',
      crossing: '溪洲平交道(K305+462)',
      mainLine: true,
    },
    { from: 'T_5_MAIN', to: 'SW_14A', trackName: '(5)東主正線', mainLine: true },
    { from: 'SW_14A', to: 'S_EAST_MAIN', trackName: '往後壁(東正線)', mainLine: true },

    // ---- (3)西主正線 ----
    { from: 'N_WEST_MAIN', to: 'SW_13', trackName: '往水上(西正線)', mainLine: true },
    { from: 'SW_13', to: 'SW_15', trackName: '(3)西主正線北段', mainLine: true },
    {
      from: 'SW_15',
      to: 'T_3_MAIN',
      waypoints: [
        [269.8, 289.3],
        [255.4, 330.9],
      ],
      trackName: '(3)西主正線',
      crossing: '溪洲平交道(K305+462)',
      mainLine: true,
    },
    {
      from: 'T_3_MAIN',
      to: 'SW_18',
      waypoints: [
        [255.3, 552.5],
        [269.8, 579.5],
      ],
      trackName: '(3)西主正線',
      mainLine: true,
    },
    { from: 'SW_18', to: 'SW_12', trackName: '(3)西主正線南段', mainLine: true },
    { from: 'SW_12', to: 'S_WEST_MAIN', trackName: '往後壁(西正線)', mainLine: true },

    // ---- (4)副正線與渡線 ----
    { from: 'SW_11A', to: 'SW_11B', trackName: '11A-11B 北正線渡線' },
    { from: 'SW_13', to: 'SW_11B', trackName: '13-11B 北連絡線' },
    {
      from: 'SW_11B',
      to: 'T_4_LOOP',
      waypoints: [[323.1, 265.3]],
      trackName: '(4)副正線 (580m)',
      crossing: '溪洲平交道(K305+462)',
    },
    {
      from: 'T_4_LOOP',
      to: 'SW_14B',
      waypoints: [
        [323.0, 550.9],
        [313.3, 580.7],
      ],
      trackName: '(4)副正線 (580m)',
    },
    { from: 'SW_14B', to: 'SW_14A', trackName: '14A-14B 南正線渡線' },
    { from: 'SW_14B', to: 'SW_12', trackName: '14B-12 南連絡線' },

    // ---- (2)股與 (1)股 ----
    {
      from: 'SW_15',
      to: 'SW_17',
      waypoints: [[220.0, 259.0]],
      trackName: '(2)股北段 (98m)',
      crossing: '溪洲平交道(K305+462)',
    },
    { from: 'SW_17', to: 'T_2', trackName: '(2)股 (434m)' },
    { from: 'T_2', to: 'SW_20', trackName: '(2)股 (434m)' },
    { from: 'SW_20', to: 'SW_18', trackName: '20-18 南連絡線' },
    {
      from: 'SW_17',
      to: 'T_1',
      waypoints: [[185.2, 335.0]],
      trackName: '(1)股 (560m)',
    },
    { from: 'T_1', to: 'SW_24', trackName: '(1)股 (560m)' },
    { from: 'SW_24', to: 'T_UNUSED_24', trackName: '停用支線 (已不使用)', unused: true },
    { from: 'SW_24', to: 'SW_22', trackName: '(1)股中段' },
    { from: 'SW_22', to: 'T_1_SPUR', trackName: '西側支線' },
    {
      from: 'SW_22',
      to: 'SW_20',
      waypoints: [[185.2, 551.0]],
      trackName: '(1)股南段',
    },
  ];

  const LANDMARKS = {
    platforms: [
      {
        id: 'PF_1',
        label: '第一月台',
        pdfX1: 274.0,
        pdfY1: 379.8,
        pdfX2: 307.1,
        pdfY2: 518.5,
        zones: ['yard', 'north', 'south'],
      },
      {
        id: 'PF_2',
        label: '第二月台',
        pdfX1: 371.6,
        pdfY1: 362.6,
        pdfX2: 399.1,
        pdfY2: 542.8,
        zones: ['yard', 'north', 'south'],
      },
    ],
    crossings: [
      {
        id: 'XING_XIZHOU',
        label: '溪洲平交道 (K305+462)',
        pdfX1: 166.7,
        pdfY1: 277.2,
        pdfX2: 405.7,
        pdfY2: 277.2,
        labelPdfX: 112.0,
        labelPdfY: 277.2,
        zones: ['north'],
      },
    ],
    buildings: [
      {
        id: 'BLD_STATION',
        label: '南靖車站',
        pdfX: 136.8,
        pdfY: 437.1,
        w: 37,
        h: 58,
        primary: true,
        zones: ['yard', 'north', 'south'],
      },
      {
        id: 'BLD_MAINT',
        label: '道班房',
        pdfX: 141.8,
        pdfY: 322.1,
        w: 37,
        h: 58,
        zones: ['yard', 'north'],
      },
    ],
    directions: [
      {
        id: 'DIR_N',
        label: '↑ 往水上 (北 N)',
        flippedLabel: '↓ 往水上 (北 N)',
        pdfX: 322.0,
        pdfY: 78.0,
        zones: ['north'],
      },
      {
        id: 'DIR_S',
        label: '↓ 往後壁 (南 S)',
        flippedLabel: '↑ 往後壁 (南 S)',
        pdfX: 313.0,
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
    const padX = Math.max(26, w * 0.10);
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

(function (r) { var XY = (r.XY = r.XY || {}); XY.ACTIVE_STATION_ID = "nanjing"; })(typeof window !== 'undefined' ? window : globalThis);
