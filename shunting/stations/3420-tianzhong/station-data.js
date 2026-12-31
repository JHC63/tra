/**
 * 田中站場站拓撲與幾何資料 — 100% 原始 AutoCAD PDF 向量精準座標版
 *
 * 座標來源：直接由 田中站 (107年7月更新版) AutoCAD PDF 內部向量線段抽取（精度 0.1 pt）
 * 原始頁框：595 × 842（原圖原生即為 上N下S、左西右東）
 *   - 上 N 下 S：screenX = x,        screenY = y     （左:西 車站與貨場／右:東 東主正線）
 *   - 上 S 下 N：screenX = 595 - x,  screenY = 842 - y （純 180° 旋轉）
 *
 * 全站規模：
 *   - 轉轍器總數：25 座（北端：13A/B, 11, 15A/B, 19, 21, 17A/B；中段：22A/B；
 *                       南端：20, 18A/B, 26, 28, 30, 16A/B, 38, 14A/B, 36, 40, 12）
 *   - 重要平交道：復興路平交道 (K241+420)
 *   - 停用支線：40號南延線 84m（虛線標示）
 */

(function (global) {
  const XY = (global.XY = global.XY || {});

  const CAD_W = 595;
  const CAD_H = 842;

  const STATION_META = {
    name: '田中站',
    northDirLabel: '往北（社頭方向）',
    southDirLabel: '往南（二水方向）',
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
    // 北端進出線 (往社頭)
    // ========================
    N_WEST_MAIN: {
      id: 'N_WEST_MAIN',
      type: 'track',
      label: '往社頭(西正線)',
      shortLabel: '西正線',
      pdfX: 297.5,
      pdfY: 112.3,
      labelPdfX: 277.0,
      labelPdfY: 124.0,
      pullout: true,
      zones: ['north'],
    },
    N_EAST_MAIN: {
      id: 'N_EAST_MAIN',
      type: 'track',
      label: '往社頭(東正線)',
      shortLabel: '東正線',
      pdfX: 375.4,
      pdfY: 111.4,
      labelPdfX: 396.0,
      labelPdfY: 124.0,
      pullout: true,
      zones: ['north'],
    },

    // ========================
    // 側線與止衝擋
    // ========================
    T_2A: {
      id: 'T_2A',
      type: 'track',
      label: '2A 側線 (20m)',
      shortLabel: '2A',
      length: '20m',
      pdfX: 221.3,
      pdfY: 241.2,
      bufferStop: true,
      pullout: true,
      zones: ['north'],
    },
    T_2B_NW: {
      id: 'T_2B_NW',
      type: 'track',
      label: '2B 砸道車維修車庫',
      shortLabel: '2B車庫',
      pdfX: 211.9,
      pdfY: 325.6,
      labelPdfX: 196.0,
      labelPdfY: 332.0,
      bufferStop: true,
      zones: ['north'],
    },
    T_2B_SW: {
      id: 'T_2B_SW',
      type: 'track',
      label: '2B 倉庫側線 (38m)',
      shortLabel: '2B倉庫',
      length: '38m',
      pdfX: 192.5,
      pdfY: 557.6,
      bufferStop: true,
      pullout: true,
      zones: ['south'],
    },
    T_3B: {
      id: 'T_3B',
      type: 'track',
      label: '3乙 汽車月台 (79m)',
      shortLabel: '3乙/A汽',
      length: '79m',
      pdfX: 193.1,
      pdfY: 720.1,
      labelPdfX: 193.1,
      labelPdfY: 698.0,
      bufferStop: true,
      pullout: true,
      zones: ['south'],
    },
    T_UNUSED_40: {
      id: 'T_UNUSED_40',
      type: 'track',
      label: '停用側線 (84m)',
      shortLabel: '停用 84m',
      pdfX: 222.3,
      pdfY: 757.0,
      labelPdfX: 222.3,
      labelPdfY: 770.0,
      bufferStop: true,
      unused: true,
      zones: ['south'],
    },

    // ========================
    // 站場中段股道（由西至東）
    // ========================
    T_1: {
      id: 'T_1',
      type: 'track',
      label: '(1)股 (193m)',
      shortLabel: '(1)',
      length: '193m',
      pdfX: 221.7,
      pdfY: 420.0,
      zones: ['yard', 'north', 'south'],
    },
    T_2: {
      id: 'T_2',
      type: 'track',
      label: '(2)股 (240m)',
      shortLabel: '(2)',
      length: '240m',
      pdfX: 251.7,
      pdfY: 420.0,
      zones: ['yard', 'north', 'south'],
    },
    T_3_MAIN: {
      id: 'T_3_MAIN',
      type: 'track',
      label: '(3)西主正線 (716m)',
      shortLabel: '(3)西主',
      length: '716m',
      pdfX: 297.8,
      pdfY: 435.0,
      labelPdfX: 297.8,
      labelPdfY: 394.0,
      zones: ['yard', 'north', 'south'],
    },
    T_4_LOOP: {
      id: 'T_4_LOOP',
      type: 'track',
      label: '(4)東副正線 (528m)',
      shortLabel: '(4)東副',
      length: '528m',
      pdfX: 346.2,
      pdfY: 435.0,
      labelPdfX: 346.2,
      labelPdfY: 468.0,
      zones: ['yard', 'north', 'south'],
    },
    T_5_MAIN: {
      id: 'T_5_MAIN',
      type: 'track',
      label: '(5)東主正線 (696m)',
      shortLabel: '(5)東主',
      length: '696m',
      pdfX: 375.8,
      pdfY: 435.0,
      labelPdfX: 375.8,
      labelPdfY: 394.0,
      zones: ['yard', 'north', 'south'],
    },

    // ========================
    // 南端進出線 (往二水)
    // ========================
    S_WEST_MAIN: {
      id: 'S_WEST_MAIN',
      type: 'track',
      label: '往二水(西正線)',
      shortLabel: '西正線',
      pdfX: 298.2,
      pdfY: 755.4,
      labelPdfX: 277.0,
      labelPdfY: 744.0,
      pullout: true,
      zones: ['south'],
    },
    S_EAST_MAIN: {
      id: 'S_EAST_MAIN',
      type: 'track',
      label: '往二水(東正線)',
      shortLabel: '東正線',
      pdfX: 376.2,
      pdfY: 750.0,
      labelPdfX: 396.0,
      labelPdfY: 744.0,
      pullout: true,
      zones: ['south'],
    },

    // ========================
    // 北端轉轍器 (9 座)
    // ========================
    SW_13A: {
      id: 'SW_13A',
      type: 'turnout',
      label: '13A',
      pdfX: 375.6,
      pdfY: 238.6,
      cx: 388.0,
      cy: 235.1,
      facing: 'N_EAST_MAIN',
      normal: 'T_5_MAIN',
      reverse: 'SW_13B',
      pair: '13B',
      zones: ['north'],
    },
    SW_11: {
      id: 'SW_11',
      type: 'turnout',
      label: '11',
      pdfX: 297.7,
      pdfY: 244.8,
      cx: 285.5,
      cy: 252.2,
      facing: 'N_WEST_MAIN',
      normal: 'SW_15A',
      reverse: 'SW_13B',
      zones: ['north'],
    },
    SW_19: {
      id: 'SW_19',
      type: 'turnout',
      label: '19',
      pdfX: 221.8,
      pdfY: 269.9,
      cx: 209.5,
      cy: 265.9,
      facing: 'T_2A',
      normal: 'SW_21',
      reverse: 'SW_15B',
      zones: ['north'],
    },
    SW_13B: {
      id: 'SW_13B',
      type: 'turnout',
      label: '13B',
      pdfX: 346.0,
      pdfY: 272.2,
      cx: 358.5,
      cy: 276.0,
      facing: 'T_4_LOOP',
      normal: 'SW_13A',
      reverse: 'SW_11',
      pair: '13A',
      zones: ['north'],
    },
    SW_21: {
      id: 'SW_21',
      type: 'turnout',
      label: '21',
      pdfX: 221.3,
      pdfY: 286.3,
      cx: 233.5,
      cy: 286.0,
      facing: 'SW_19',
      normal: 'SW_17B',
      reverse: 'T_2B_NW',
      zones: ['north'],
    },
    SW_15A: {
      id: 'SW_15A',
      type: 'turnout',
      label: '15A',
      pdfX: 297.7,
      pdfY: 286.3,
      cx: 310.5,
      cy: 284.0,
      facing: 'SW_11',
      normal: 'T_3_MAIN',
      reverse: 'SW_15B',
      pair: '15B',
      zones: ['north'],
    },
    SW_15B: {
      id: 'SW_15B',
      type: 'turnout',
      label: '15B',
      pdfX: 251.9,
      pdfY: 308.2,
      cx: 239.5,
      cy: 311.8,
      facing: 'SW_17A',
      normal: 'SW_19',
      reverse: 'SW_15A',
      pair: '15A',
      zones: ['north'],
    },
    SW_17A: {
      id: 'SW_17A',
      type: 'turnout',
      label: '17A',
      pdfX: 251.4,
      pdfY: 334.8,
      cx: 263.5,
      cy: 331.1,
      facing: 'SW_15B',
      normal: 'T_2',
      reverse: 'SW_17B',
      pair: '17B',
      zones: ['north'],
    },
    SW_17B: {
      id: 'SW_17B',
      type: 'turnout',
      label: '17B',
      pdfX: 222.1,
      pdfY: 356.8,
      cx: 209.5,
      cy: 360.0,
      facing: 'T_1',
      normal: 'SW_21',
      reverse: 'SW_17A',
      pair: '17A',
      zones: ['north'],
    },

    // ========================
    // 中段渡線轉轍器 (2 座)
    // ========================
    SW_22B: {
      id: 'SW_22B',
      type: 'turnout',
      label: '22B',
      pdfX: 221.8,
      pdfY: 470.2,
      cx: 209.5,
      cy: 475.0,
      facing: 'T_1',
      normal: 'SW_26',
      reverse: 'SW_22A',
      pair: '22A',
      zones: ['yard', 'south'],
    },
    SW_22A: {
      id: 'SW_22A',
      type: 'turnout',
      label: '22A',
      pdfX: 251.9,
      pdfY: 483.1,
      cx: 264.0,
      cy: 486.0,
      facing: 'SW_20',
      normal: 'T_2',
      reverse: 'SW_22B',
      pair: '22B',
      zones: ['yard', 'south'],
    },

    // ========================
    // 南端轉轍器 (14 座)
    // ========================
    SW_20: {
      id: 'SW_20',
      type: 'turnout',
      label: '20',
      pdfX: 251.5,
      pdfY: 542.8,
      cx: 264.0,
      cy: 550.0,
      facing: 'SW_22A',
      normal: 'SW_18B',
      reverse: 'SW_26',
      zones: ['south'],
    },
    SW_18B: {
      id: 'SW_18B',
      type: 'turnout',
      label: '18B',
      pdfX: 251.5,
      pdfY: 574.3,
      cx: 239.0,
      cy: 570.5,
      facing: 'SW_20',
      normal: 'SW_28',
      reverse: 'SW_18A',
      pair: '18A',
      zones: ['south'],
    },
    SW_26: {
      id: 'SW_26',
      type: 'turnout',
      label: '26',
      pdfX: 221.5,
      pdfY: 574.3,
      cx: 225.0,
      cy: 589.5,
      facing: 'SW_30',
      normal: 'SW_20',
      reverse: 'SW_22B',
      zones: ['south'],
    },
    SW_30: {
      id: 'SW_30',
      type: 'turnout',
      label: '30',
      pdfX: 192.8,
      pdfY: 588.8,
      cx: 205.5,
      cy: 598.5,
      facing: 'SW_36',
      normal: 'T_2B_SW',
      reverse: 'SW_26',
      zones: ['south'],
    },
    SW_18A: {
      id: 'SW_18A',
      type: 'turnout',
      label: '18A',
      pdfX: 297.8,
      pdfY: 594.7,
      cx: 285.5,
      cy: 591.5,
      facing: 'SW_16B',
      normal: 'T_3_MAIN',
      reverse: 'SW_18B',
      pair: '18B',
      zones: ['south'],
    },
    SW_28: {
      id: 'SW_28',
      type: 'turnout',
      label: '28',
      pdfX: 251.5,
      pdfY: 600.4,
      cx: 264.0,
      cy: 597.5,
      facing: 'SW_18B',
      normal: 'SW_40',
      reverse: 'SW_38',
      zones: ['south'],
    },
    SW_16B: {
      id: 'SW_16B',
      type: 'turnout',
      label: '16B',
      pdfX: 297.6,
      pdfY: 606.6,
      cx: 310.5,
      cy: 609.0,
      facing: 'SW_18A',
      normal: 'SW_12',
      reverse: 'SW_16A',
      pair: '16A',
      zones: ['south'],
    },
    SW_16A: {
      id: 'SW_16A',
      type: 'turnout',
      label: '16A',
      pdfX: 346.3,
      pdfY: 634.8,
      cx: 333.5,
      cy: 631.5,
      facing: 'SW_14B',
      normal: 'T_4_LOOP',
      reverse: 'SW_16B',
      pair: '16B',
      zones: ['south'],
    },
    SW_38: {
      id: 'SW_38',
      type: 'turnout',
      label: '38',
      pdfX: 221.8,
      pdfY: 643.6,
      cx: 234.0,
      cy: 639.7,
      facing: 'SW_28',
      normal: 'SW_40',
      reverse: 'SW_36',
      zones: ['south'],
    },
    SW_14B: {
      id: 'SW_14B',
      type: 'turnout',
      label: '14B',
      pdfX: 345.8,
      pdfY: 649.1,
      cx: 358.5,
      cy: 647.5,
      facing: 'SW_16A',
      normal: 'SW_14A',
      reverse: 'SW_12',
      pair: '14A',
      zones: ['south'],
    },
    SW_36: {
      id: 'SW_36',
      type: 'turnout',
      label: '36',
      pdfX: 192.5,
      pdfY: 658.1,
      cx: 180.5,
      cy: 664.0,
      facing: 'T_3B',
      normal: 'SW_30',
      reverse: 'SW_38',
      zones: ['south'],
    },
    SW_12: {
      id: 'SW_12',
      type: 'turnout',
      label: '12',
      pdfX: 298.0,
      pdfY: 685.4,
      cx: 285.5,
      cy: 688.0,
      facing: 'S_WEST_MAIN',
      normal: 'SW_16B',
      reverse: 'SW_14B',
      zones: ['south'],
    },
    SW_40: {
      id: 'SW_40',
      type: 'turnout',
      label: '40',
      pdfX: 222.1,
      pdfY: 685.4,
      cx: 209.5,
      cy: 688.4,
      facing: 'T_UNUSED_40',
      normal: 'SW_38',
      reverse: 'SW_28',
      zones: ['south'],
    },
    SW_14A: {
      id: 'SW_14A',
      type: 'turnout',
      label: '14A',
      pdfX: 376.0,
      pdfY: 690.2,
      cx: 388.0,
      cy: 693.8,
      facing: 'S_EAST_MAIN',
      normal: 'T_5_MAIN',
      reverse: 'SW_14B',
      pair: '14B',
      zones: ['south'],
    },
  };

  const EDGES = [
    // ---- (5)東主正線 ----
    {
      from: 'N_EAST_MAIN',
      to: 'SW_13A',
      trackName: '往社頭(東正線)',
      crossing: '復興路平交道(K241+420)',
      mainLine: true,
    },
    { from: 'SW_13A', to: 'T_5_MAIN', trackName: '(5)東主正線', mainLine: true },
    { from: 'T_5_MAIN', to: 'SW_14A', trackName: '(5)東主正線', mainLine: true },
    { from: 'SW_14A', to: 'S_EAST_MAIN', trackName: '往二水(東正線)', mainLine: true },

    // ---- (4)東副正線 ----
    {
      from: 'SW_13A',
      to: 'SW_13B',
      waypoints: [[346.4, 256.8]],
      trackName: '13A-13B 東副北渡線',
    },
    { from: 'SW_13B', to: 'T_4_LOOP', trackName: '(4)東副正線 (528m)' },
    { from: 'T_4_LOOP', to: 'SW_16A', trackName: '(4)東副正線 (528m)' },
    { from: 'SW_16A', to: 'SW_14B', trackName: '(4)東副正線南段' },
    {
      from: 'SW_14B',
      to: 'SW_14A',
      waypoints: [[346.2, 669.2]],
      trackName: '14A-14B 東副南渡線',
    },

    // ---- (3)西主正線 ----
    {
      from: 'N_WEST_MAIN',
      to: 'SW_11',
      trackName: '往社頭(西正線)',
      crossing: '復興路平交道(K241+420)',
      mainLine: true,
    },
    { from: 'SW_11', to: 'SW_15A', trackName: '(3)西主正線北段', mainLine: true },
    { from: 'SW_15A', to: 'T_3_MAIN', trackName: '(3)西主正線', mainLine: true },
    { from: 'T_3_MAIN', to: 'SW_18A', trackName: '(3)西主正線', mainLine: true },
    { from: 'SW_18A', to: 'SW_16B', trackName: '(3)西主正線南段', mainLine: true },
    { from: 'SW_16B', to: 'SW_12', trackName: '(3)西主正線南段', mainLine: true },
    { from: 'SW_12', to: 'S_WEST_MAIN', trackName: '往二水(西正線)', mainLine: true },

    // ---- 正線間連絡線 ----
    { from: 'SW_11', to: 'SW_13B', trackName: '11-13B 正線渡線' },
    { from: 'SW_16B', to: 'SW_16A', trackName: '16A-16B 正線渡線' },
    { from: 'SW_12', to: 'SW_14B', trackName: '12-14B 正線渡線' },

    // ---- (2)股與 (1)股及西側貨場 ----
    { from: 'SW_15A', to: 'SW_15B', trackName: '15A-15B 連絡線' },
    { from: 'T_2A', to: 'SW_19', trackName: '2A 側線 (20m)' },
    {
      from: 'SW_19',
      to: 'SW_15B',
      waypoints: [[252.2, 282.4]],
      trackName: '(2)股北段 (68m)',
    },
    { from: 'SW_19', to: 'SW_21', trackName: '(1)股北段' },
    {
      from: 'SW_21',
      to: 'T_2B_NW',
      waypoints: [[211.9, 301.4]],
      trackName: '2B 砸道車維修車庫',
    },
    { from: 'SW_21', to: 'SW_17B', trackName: '(1)股北段 (157m)' },
    { from: 'SW_15B', to: 'SW_17A', trackName: '(2)股北段 (32m)' },
    { from: 'SW_17A', to: 'SW_17B', trackName: '17A-17B 渡線' },
    { from: 'SW_17A', to: 'T_2', trackName: '(2)股 (240m)' },
    { from: 'T_2', to: 'SW_22A', trackName: '(2)股 (240m)' },
    { from: 'SW_17B', to: 'T_1', trackName: '(1)股 (193m)' },
    { from: 'T_1', to: 'SW_22B', trackName: '(1)股 (193m)' },
    { from: 'SW_22A', to: 'SW_22B', trackName: '22A-22B 渡線' },

    // ---- 南西側貨場群 ----
    { from: 'SW_22A', to: 'SW_20', trackName: '(2)股南段' },
    { from: 'SW_22B', to: 'SW_26', trackName: '(1)股南段 (59m)' },
    { from: 'SW_20', to: 'SW_18B', trackName: '(2)股南段' },
    { from: 'SW_20', to: 'SW_26', trackName: '20-26 連絡線' },
    { from: 'SW_18A', to: 'SW_18B', trackName: '18A-18B 連絡線' },
    { from: 'SW_18B', to: 'SW_28', trackName: '(2)股南段' },
    { from: 'SW_26', to: 'SW_30', trackName: '26-30 連絡線' },
    { from: 'T_2B_SW', to: 'SW_30', trackName: '2B 倉庫側線 (38m)' },
    { from: 'SW_30', to: 'SW_36', trackName: '西側線 (110m)' },
    {
      from: 'SW_28',
      to: 'SW_38',
      waypoints: [[222.0, 615.0]],
      trackName: '南西中線 (120m)',
    },
    {
      from: 'SW_28',
      to: 'SW_40',
      waypoints: [[251.5, 669.7]],
      trackName: '(2)股南延線 (190m)',
    },
    { from: 'SW_38', to: 'SW_40', trackName: '38-40 連絡線 (44m)' },
    { from: 'SW_38', to: 'SW_36', trackName: '38-36 連絡線' },
    { from: 'SW_36', to: 'T_3B', trackName: '3乙 汽車月台 (79m)' },
    { from: 'SW_40', to: 'T_UNUSED_40', trackName: '停用側線 (84m)', unused: true },
  ];

  const LANDMARKS = {
    platforms: [
      {
        id: 'PF_1',
        label: '第一月台',
        pdfX1: 308.1,
        pdfY1: 378.0,
        pdfX2: 331.6,
        pdfY2: 492.7,
        zones: ['yard', 'north', 'south'],
      },
      {
        id: 'PF_2',
        label: '第二月台',
        pdfX1: 387.1,
        pdfY1: 377.0,
        pdfX2: 411.7,
        pdfY2: 491.9,
        zones: ['yard', 'north', 'south'],
      },
      {
        id: 'PF_AUTO',
        label: '汽車月台',
        pdfX1: 186.6,
        pdfY1: 731.0,
        pdfX2: 197.2,
        pdfY2: 750.4,
        zones: ['south'],
      },
    ],
    crossings: [
      {
        id: 'XING_FUXING',
        label: '復興路平交道 (K241+420)',
        pdfX1: 257.0,
        pdfY1: 147.8,
        pdfX2: 411.0,
        pdfY2: 147.8,
        labelPdfX: 468.0,
        labelPdfY: 147.8,
        zones: ['north'],
      },
    ],
    buildings: [
      {
        id: 'BLD_STATION',
        label: '田中車站',
        pdfX: 196.3,
        pdfY: 425.0,
        w: 27,
        h: 37,
        primary: true,
        zones: ['yard', 'north', 'south'],
      },
      {
        id: 'BLD_WAREHOUSE',
        label: '農糧署倉庫',
        pdfX: 163.2,
        pdfY: 684.0,
        w: 14,
        h: 144,
        zones: ['south'],
      },
    ],
    directions: [
      {
        id: 'DIR_N',
        label: '↑ 往社頭 (北 N)',
        flippedLabel: '↓ 往社頭 (北 N)',
        pdfX: 336.5,
        pdfY: 88.0,
        zones: ['north'],
      },
      {
        id: 'DIR_S',
        label: '↓ 往二水 (南 S)',
        flippedLabel: '↑ 往二水 (南 S)',
        pdfX: 337.2,
        pdfY: 782.0,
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
    const padX = Math.max(24, w * 0.10);
    const padY = Math.max(42, h * 0.07);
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

(function (r) { var XY = (r.XY = r.XY || {}); XY.ACTIVE_STATION_ID = "tianzhong"; })(typeof window !== 'undefined' ? window : globalThis);
