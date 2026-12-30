/**
 * 林內站場站拓撲與幾何資料 — 100% 原始 AutoCAD PDF 向量精準座標版
 *
 * 座標來源：直接由 林內站 (107年7月更新版) AutoCAD PDF 內部向量線段抽取（精度 0.1 pt）
 * 原始頁框：595 × 842（原圖原生即為 上N下S、左西右東！）
 *   - 上 N 下 S：screenX = x,        screenY = y     （左:西 材料堆置場／右:東 林內車站）
 *   - 上 S 下 N：screenX = 595 - x,  screenY = 842 - y （純 180° 旋轉，與疊圖 0.00mm 誤差完全吻合）
 *
 * 全站規模：
 *   - 轉轍器總數：21 座（北端 11 座：11A/B, 13, 15, 17, 19, 21, 23, 25, 27, 29；
 *                       南端 10 座：12A/B, 14, 16, 18, 20, 22, 24, 26, 28）
 *   - 重要平交道：林內路平交道 (K255+957.00)，橫跨 (5)西主正線、(4)東主正線、(3)東副正線南端連絡線
 *   - 主要側線與支線：石碴支線 2250m、A汽(軍用月台) 178m、2A 184m、2B 29m、2C 72m、(8) 50N版式軌道 231m
 */

(function (global) {
  const XY = (global.XY = global.XY || {});

  const CAD_W = 595;
  const CAD_H = 842;

  const STATION_META = {
    name: '林內站',
    northDirLabel: '往北（二水方向）',
    southDirLabel: '往南（斗六方向）',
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
    // 北端進出線 (往二水)
    // ========================
    N_WEST_MAIN: {
      id: 'N_WEST_MAIN',
      type: 'track',
      label: '往二水(西正線)',
      shortLabel: '西正線',
      pdfX: 273.4,
      pdfY: 108.7,
      labelPdfX: 254.0,
      labelPdfY: 118.0,
      pullout: true,
      zones: ['north'],
    },
    N_EAST_MAIN: {
      id: 'N_EAST_MAIN',
      type: 'track',
      label: '往二水(東正線)',
      shortLabel: '東正線',
      pdfX: 306.1,
      pdfY: 107.9,
      labelPdfX: 325.0,
      labelPdfY: 118.0,
      pullout: true,
      zones: ['north'],
    },
    T_BALLAST: {
      id: 'T_BALLAST',
      type: 'track',
      label: '石碴支線 (2250m)',
      shortLabel: '石碴支線',
      length: '2250m',
      pdfX: 339.5,
      pdfY: 165.7,
      labelPdfX: 342.0,
      labelPdfY: 152.0,
      pullout: true,
      zones: ['north'],
    },
    T_AQ: {
      id: 'T_AQ',
      type: 'track',
      label: 'A汽 軍用月台 (178m)',
      shortLabel: 'A汽',
      length: '178m',
      pdfX: 407.0,
      pdfY: 266.3,
      labelPdfX: 428.0,
      labelPdfY: 280.0,
      bufferStop: true,
      pullout: true,
      zones: ['north'],
    },
    T_2A: {
      id: 'T_2A',
      type: 'track',
      label: '2A 牽出線 (184m)',
      shortLabel: '2A',
      length: '184m',
      pdfX: 237.5,
      pdfY: 45.1,
      bufferStop: true,
      pullout: true,
      zones: ['north'],
    },

    // ========================
    // 站場中段股道（由西至東）
    // ========================
    T_8: {
      id: 'T_8',
      type: 'track',
      label: '(8) 50N版式軌道 (231m)',
      shortLabel: '(8)',
      length: '231m',
      pdfX: 151.4,
      pdfY: 340.0,
      zones: ['yard', 'north', 'south'],
    },
    T_7_N: {
      id: 'T_7_N',
      type: 'track',
      label: '(7)北延段 (129m)',
      shortLabel: '129m',
      pdfX: 185.2,
      pdfY: 318.0,
      zones: ['yard', 'north'],
    },
    T_7: {
      id: 'T_7',
      type: 'track',
      label: '(7)股 (197m)',
      shortLabel: '(7)',
      length: '197m',
      pdfX: 185.7,
      pdfY: 456.0,
      zones: ['yard', 'north', 'south'],
    },
    T_6: {
      id: 'T_6',
      type: 'track',
      label: '(6)股 (251m)',
      shortLabel: '(6)',
      length: '251m',
      pdfX: 218.2,
      pdfY: 456.0,
      zones: ['yard', 'north', 'south'],
    },
    T_5_MAIN: {
      id: 'T_5_MAIN',
      type: 'track',
      label: '(5)西主正線 (867m)',
      shortLabel: '(5)西主',
      length: '867m',
      pdfX: 251.9,
      pdfY: 456.0,
      zones: ['yard', 'north', 'south'],
    },
    T_4_MAIN: {
      id: 'T_4_MAIN',
      type: 'track',
      label: '(4)東主正線 (856m)',
      shortLabel: '(4)東主',
      length: '856m',
      pdfX: 306.7,
      pdfY: 456.0,
      zones: ['yard', 'north', 'south'],
    },
    T_3_LOOP: {
      id: 'T_3_LOOP',
      type: 'track',
      label: '(3)東副正線 (382m)',
      shortLabel: '(3)東副',
      length: '382m',
      pdfX: 338.8,
      pdfY: 456.0,
      zones: ['yard', 'north', 'south'],
    },
    T_2: {
      id: 'T_2',
      type: 'track',
      label: '(2)股 (177m)',
      shortLabel: '(2)',
      length: '177m',
      pdfX: 371.1,
      pdfY: 456.0,
      zones: ['yard', 'north', 'south'],
    },
    T_1: {
      id: 'T_1',
      type: 'track',
      label: '(1)股 (179m)',
      shortLabel: '(1)',
      length: '179m',
      pdfX: 407.5,
      pdfY: 456.0,
      zones: ['yard', 'north', 'south'],
    },
    T_2C: {
      id: 'T_2C',
      type: 'track',
      label: '2C 側線 (72m)',
      shortLabel: '2C',
      length: '72m',
      pdfX: 439.8,
      pdfY: 438.7,
      labelPdfX: 455.0,
      labelPdfY: 472.0,
      bufferStop: true,
      pullout: true,
      zones: ['south', 'yard'],
    },
    T_2B: {
      id: 'T_2B',
      type: 'track',
      label: '2B 側線 (29m)',
      shortLabel: '2B',
      length: '29m',
      pdfX: 151.9,
      pdfY: 525.6,
      bufferStop: true,
      pullout: true,
      zones: ['south', 'yard'],
    },

    // ========================
    // 南端進出線 (往斗六)
    // ========================
    S_WEST_MAIN: {
      id: 'S_WEST_MAIN',
      type: 'track',
      label: '往斗六(西正線)',
      shortLabel: '西正線',
      pdfX: 274.3,
      pdfY: 803.0,
      labelPdfX: 254.0,
      labelPdfY: 792.0,
      pullout: true,
      zones: ['south'],
    },
    S_EAST_MAIN: {
      id: 'S_EAST_MAIN',
      type: 'track',
      label: '往斗六(東正線)',
      shortLabel: '東正線',
      pdfX: 307.1,
      pdfY: 805.7,
      labelPdfX: 326.0,
      labelPdfY: 792.0,
      pullout: true,
      zones: ['south'],
    },

    // ========================
    // 北端轉轍器 (11 座：奇數號)
    // ========================
    SW_29: {
      id: 'SW_29',
      type: 'turnout',
      label: '29',
      pdfX: 184.9,
      pdfY: 227.8,
      cx: 170.0,
      cy: 226.9,
      facing: 'T_2A',
      normal: 'T_7_N',
      reverse: 'T_8',
      zones: ['north'],
    },
    SW_11A: {
      id: 'SW_11A',
      type: 'turnout',
      label: '11A',
      pdfX: 273.6,
      pdfY: 234.6,
      cx: 262.0,
      cy: 230.0,
      facing: 'N_WEST_MAIN',
      normal: 'SW_17',
      reverse: 'SW_11B',
      pair: 'SW_11B',
      zones: ['north'],
    },
    SW_11B: {
      id: 'SW_11B',
      type: 'turnout',
      label: '11B',
      pdfX: 306.5,
      pdfY: 266.5,
      cx: 294.5,
      cy: 270.5,
      facing: 'SW_13',
      normal: 'N_EAST_MAIN',
      reverse: 'SW_11A',
      pair: 'SW_11A',
      zones: ['north'],
    },
    SW_13: {
      id: 'SW_13',
      type: 'turnout',
      label: '13',
      pdfX: 306.5,
      pdfY: 288.8,
      cx: 318.5,
      cy: 285.5,
      facing: 'SW_11B',
      normal: 'T_4_MAIN',
      reverse: 'SW_15',
      zones: ['north'],
    },
    SW_15: {
      id: 'SW_15',
      type: 'turnout',
      label: '15',
      pdfX: 338.8,
      pdfY: 327.6,
      cx: 350.8,
      cy: 323.6,
      facing: 'SW_13',
      normal: 'T_3_LOOP',
      reverse: 'SW_23',
      zones: ['north'],
    },
    SW_23: {
      id: 'SW_23',
      type: 'turnout',
      label: '23',
      pdfX: 371.0,
      pdfY: 351.4,
      cx: 383.0,
      cy: 355.4,
      facing: 'SW_25',
      normal: 'T_BALLAST',
      reverse: 'SW_15',
      zones: ['north'],
    },
    SW_27: {
      id: 'SW_27',
      type: 'turnout',
      label: '27',
      pdfX: 407.3,
      pdfY: 366.0,
      cx: 419.5,
      cy: 362.5,
      facing: 'T_AQ',
      normal: 'T_1',
      reverse: 'SW_25',
      zones: ['north'],
    },
    SW_25: {
      id: 'SW_25',
      type: 'turnout',
      label: '25',
      pdfX: 370.9,
      pdfY: 393.5,
      cx: 383.0,
      cy: 396.5,
      facing: 'T_2',
      normal: 'SW_23',
      reverse: 'SW_27',
      zones: ['north'],
    },
    SW_17: {
      id: 'SW_17',
      type: 'turnout',
      label: '17',
      pdfX: 251.9,
      pdfY: 348.7,
      cx: 263.0,
      cy: 342.7,
      facing: 'SW_11A',
      normal: 'T_5_MAIN',
      reverse: 'SW_19',
      zones: ['north'],
    },
    SW_19: {
      id: 'SW_19',
      type: 'turnout',
      label: '19',
      pdfX: 217.9,
      pdfY: 391.3,
      cx: 230.0,
      cy: 387.3,
      facing: 'SW_17',
      normal: 'T_6',
      reverse: 'SW_21',
      zones: ['north'],
    },
    SW_21: {
      id: 'SW_21',
      type: 'turnout',
      label: '21',
      pdfX: 185.5,
      pdfY: 407.9,
      cx: 173.5,
      cy: 413.0,
      facing: 'T_7',
      normal: 'T_7_N',
      reverse: 'SW_19',
      zones: ['north'],
    },

    // ========================
    // 南端轉轍器 (10 座：偶數號)
    // ========================
    SW_28: {
      id: 'SW_28',
      type: 'turnout',
      label: '28',
      pdfX: 151.6,
      pdfY: 487.7,
      cx: 163.6,
      cy: 480.7,
      facing: 'T_8',
      normal: 'T_2B',
      reverse: 'SW_26',
      zones: ['south'],
    },
    SW_26: {
      id: 'SW_26',
      type: 'turnout',
      label: '26',
      pdfX: 185.8,
      pdfY: 504.8,
      cx: 185.8,
      cy: 521.8,
      facing: 'SW_22',
      normal: 'SW_28',
      reverse: 'T_7',
      zones: ['south'],
    },
    SW_22: {
      id: 'SW_22',
      type: 'turnout',
      label: '22',
      pdfX: 218.4,
      pdfY: 521.2,
      cx: 230.4,
      cy: 525.2,
      facing: 'SW_18',
      normal: 'T_6',
      reverse: 'SW_26',
      zones: ['south'],
    },
    SW_18: {
      id: 'SW_18',
      type: 'turnout',
      label: '18',
      pdfX: 251.9,
      pdfY: 550.6,
      cx: 263.9,
      cy: 554.6,
      facing: 'SW_12A',
      normal: 'T_5_MAIN',
      reverse: 'SW_22',
      zones: ['south'],
    },
    SW_24: {
      id: 'SW_24',
      type: 'turnout',
      label: '24',
      pdfX: 407.6,
      pdfY: 548.2,
      cx: 411.6,
      cy: 561.2,
      facing: 'SW_20',
      normal: 'T_2C',
      reverse: 'T_1',
      zones: ['south'],
    },
    SW_20: {
      id: 'SW_20',
      type: 'turnout',
      label: '20',
      pdfX: 371.1,
      pdfY: 575.9,
      cx: 375.1,
      cy: 587.9,
      facing: 'SW_16',
      normal: 'SW_24',
      reverse: 'T_2',
      zones: ['south'],
    },
    SW_16: {
      id: 'SW_16',
      type: 'turnout',
      label: '16',
      pdfX: 338.8,
      pdfY: 599.9,
      cx: 350.8,
      cy: 604.9,
      facing: 'SW_14',
      normal: 'T_3_LOOP',
      reverse: 'SW_20',
      zones: ['south'],
    },
    SW_14: {
      id: 'SW_14',
      type: 'turnout',
      label: '14',
      pdfX: 306.8,
      pdfY: 658.6,
      cx: 293.8,
      cy: 661.6,
      facing: 'SW_12B',
      normal: 'T_4_MAIN',
      reverse: 'SW_16',
      zones: ['south'],
    },
    SW_12B: {
      id: 'SW_12B',
      type: 'turnout',
      label: '12B',
      pdfX: 306.9,
      pdfY: 697.2,
      cx: 318.9,
      cy: 694.2,
      facing: 'SW_14',
      normal: 'S_EAST_MAIN',
      reverse: 'SW_12A',
      pair: 'SW_12A',
      zones: ['south'],
    },
    SW_12A: {
      id: 'SW_12A',
      type: 'turnout',
      label: '12A',
      pdfX: 274.4,
      pdfY: 730.6,
      cx: 262.4,
      cy: 733.6,
      facing: 'S_WEST_MAIN',
      normal: 'SW_18',
      reverse: 'SW_12B',
      pair: 'SW_12B',
      zones: ['south'],
    },
  };

  const EDGES = [
    // ---- 西主正線 (5) ----
    { from: 'N_WEST_MAIN', to: 'SW_11A', trackName: '往二水(西正線)', mainLine: true },
    {
      from: 'SW_11A',
      to: 'SW_17',
      waypoints: [
        [273.4, 287.2],
        [252.2, 321.2],
      ],
      trackName: '(5)西主正線北段',
      mainLine: true,
    },
    { from: 'SW_17', to: 'T_5_MAIN', trackName: '(5)西主正線', mainLine: true },
    { from: 'T_5_MAIN', to: 'SW_18', trackName: '(5)西主正線', mainLine: true },
    {
      from: 'SW_18',
      to: 'SW_12A',
      waypoints: [
        [251.3, 641.9],
        [274.3, 678.8],
      ],
      trackName: '(5)西主正線南段',
      crossing: '林內路平交道(K255+957)',
      mainLine: true,
    },
    { from: 'SW_12A', to: 'S_WEST_MAIN', trackName: '往斗六(西正線)', mainLine: true },

    // ---- 東主正線 (4) ----
    { from: 'N_EAST_MAIN', to: 'SW_11B', trackName: '往二水(東正線)', mainLine: true },
    { from: 'SW_11B', to: 'SW_13', trackName: '(4)東主正線北段', mainLine: true },
    { from: 'SW_13', to: 'T_4_MAIN', trackName: '(4)東主正線', mainLine: true },
    {
      from: 'T_4_MAIN',
      to: 'SW_14',
      trackName: '(4)東主正線',
      crossing: '林內路平交道(K255+957)',
      mainLine: true,
    },
    { from: 'SW_14', to: 'SW_12B', trackName: '(4)東主正線南段', mainLine: true },
    { from: 'SW_12B', to: 'S_EAST_MAIN', trackName: '往斗六(東正線)', mainLine: true },

    // ---- 南北正線渡線 ----
    { from: 'SW_11A', to: 'SW_11B', trackName: '11A-11B 正線渡線' },
    { from: 'SW_12A', to: 'SW_12B', trackName: '12A-12B 正線渡線' },

    // ---- 東側股道：(3)東副、(2)、(1)、石碴支線、A汽、2C ----
    {
      from: 'SW_13',
      to: 'SW_15',
      waypoints: [[339.0, 312.6]],
      trackName: '13-15 東副正線北連絡線',
    },
    { from: 'SW_15', to: 'T_3_LOOP', trackName: '(3)東副正線' },
    { from: 'T_3_LOOP', to: 'SW_16', trackName: '(3)東副正線' },
    {
      from: 'SW_16',
      to: 'SW_14',
      waypoints: [[338.6, 612.7]],
      trackName: '16-14 東副正線南連絡線 (94m)',
      crossing: '林內路平交道(K255+957)',
    },

    { from: 'SW_15', to: 'SW_23', trackName: '15-23 連絡線' },
    {
      from: 'SW_23',
      to: 'T_BALLAST',
      waypoints: [
        [371.4, 291.2],
        [339.8, 269.5],
      ],
      trackName: '石碴支線 (2250m)',
    },
    { from: 'SW_23', to: 'SW_25', trackName: '(2)股北段 (126m)' },
    { from: 'SW_25', to: 'T_2', trackName: '(2)股 (177m)' },
    { from: 'T_2', to: 'SW_20', trackName: '(2)股 (177m)' },

    { from: 'SW_25', to: 'SW_27', trackName: '25-27 渡線' },
    { from: 'SW_27', to: 'T_AQ', trackName: 'A汽 軍用月台 (178m)' },
    { from: 'SW_27', to: 'T_1', trackName: '(1)股 (179m)' },
    { from: 'T_1', to: 'SW_24', trackName: '(1)股 (179m)' },

    { from: 'SW_16', to: 'SW_20', trackName: '16-20 東側南牽出線' },
    { from: 'SW_20', to: 'SW_24', trackName: '20-24 東側南牽出線' },
    {
      from: 'SW_24',
      to: 'T_2C',
      waypoints: [[439.8, 523.8]],
      trackName: '2C 側線 (72m)',
    },

    // ---- 西側股道：(6)、(7)、(8)、2A、2B ----
    {
      from: 'SW_17',
      to: 'SW_19',
      waypoints: [[218.5, 380.8]],
      trackName: '17-19 西側北連絡線',
    },
    { from: 'SW_19', to: 'T_6', trackName: '(6)股 (251m)' },
    { from: 'T_6', to: 'SW_22', trackName: '(6)股 (251m)' },
    {
      from: 'SW_22',
      to: 'SW_18',
      waypoints: [[217.7, 536.8]],
      trackName: '22-18 西側南連絡線',
    },

    { from: 'SW_19', to: 'SW_21', trackName: '19-21 連絡線' },
    { from: 'SW_21', to: 'T_7_N', trackName: '(7)北延段 (129m)' },
    { from: 'T_7_N', to: 'SW_29', trackName: '(7)北延段 (129m)' },
    { from: 'SW_21', to: 'T_7', trackName: '(7)股 (197m)' },
    { from: 'T_7', to: 'SW_26', trackName: '(7)股 (197m)' },

    {
      from: 'SW_29',
      to: 'T_2A',
      waypoints: [
        [188.6, 221.0],
        [199.2, 199.0],
        [209.3, 177.0],
        [218.3, 155.0],
        [227.6, 133.0],
        [233.9, 111.0],
        [236.3, 89.0],
        [238.1, 67.0],
      ],
      trackName: '2A 牽出線 (184m)',
    },
    {
      from: 'SW_29',
      to: 'T_8',
      waypoints: [[151.8, 289.9]],
      trackName: '(8) 50N版式軌道 (231m)',
    },
    { from: 'T_8', to: 'SW_28', trackName: '(8) 50N版式軌道 (231m)' },
    { from: 'SW_28', to: 'T_2B', trackName: '2B 側線 (29m)' },
    { from: 'SW_28', to: 'SW_26', trackName: '28-26 西側南連絡線' },
    { from: 'SW_26', to: 'SW_22', trackName: '26-22 西側南連絡線' },
  ];

  const LANDMARKS = {
    platforms: [
      {
        id: 'PF_MAIN',
        label: '月台',
        pdfX1: 265.0,
        pdfY1: 391.1,
        pdfX2: 292.8,
        pdfY2: 523.7,
        zones: ['yard', 'north', 'south'],
      },
      {
        id: 'PF_MIL',
        label: '軍用',
        pdfX1: 399.5,
        pdfY1: 249.7,
        pdfX2: 415.0,
        pdfY2: 266.4,
        zones: ['north'],
      },
    ],
    crossings: [
      {
        id: 'XING_LINNEI',
        label: '林內路平交道 (K255+957)',
        pdfX1: 232.0,
        pdfY1: 631.3,
        pdfX2: 364.5,
        pdfY2: 631.3,
        labelPdfX: 408.0,
        labelPdfY: 631.3,
        zones: ['south'],
      },
    ],
    buildings: [
      {
        id: 'BLD_STATION',
        label: '林內車站',
        pdfX: 451.0,
        pdfY: 413.0,
        w: 32,
        h: 28,
        primary: true,
        zones: ['yard', 'north', 'south'],
      },
      {
        id: 'BLD_MAINT',
        label: '道班房',
        pdfX: 454.0,
        pdfY: 343.4,
        w: 24,
        h: 34,
        zones: ['yard', 'north'],
      },
      {
        id: 'BLD_MATERIAL',
        label: '材料堆置場',
        pdfX: 122.0,
        pdfY: 402.0,
        w: 34,
        h: 186,
        zones: ['yard', 'north', 'south'],
      },
    ],
    directions: [
      {
        id: 'DIR_N',
        label: '↑ 往二水 (北 N)',
        flippedLabel: '↓ 往二水 (北 N)',
        pdfX: 290.0,
        pdfY: 82.0,
        zones: ['north'],
      },
      {
        id: 'DIR_S',
        label: '↓ 往斗六 (南 S)',
        flippedLabel: '↑ 往斗六 (南 S)',
        pdfX: 290.0,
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
    const padX = Math.max(22, w * 0.08);
    const padY = Math.max(54, h * 0.09);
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

(function (r) { var XY = (r.XY = r.XY || {}); XY.ACTIVE_STATION_ID = "linnei"; })(typeof window !== 'undefined' ? window : globalThis);
