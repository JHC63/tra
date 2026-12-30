/**
 * 大湖站場站拓撲與幾何資料 — 100% 原始 AutoCAD PDF 向量精準座標版
 *
 * 座標來源：直接由 大湖站 (107年7月更新版) AutoCAD PDF 內部向量線段抽取（精度 0.1 pt）
 * 原始頁框：595.22 × 842（經 Rotate 90 → 上N下S、左西右東標準座標系）
 *   - 上 N 下 S：screenX = x,           screenY = y     （左:西 站房與西副／右:東 6~8股）
 *   - 上 S 下 N：screenX = 595.22 - x,  screenY = 842 - y （純 180° 旋轉）
 *
 * 全站規模：
 *   - 轉轍器總數：25 座（北端：101, 103, 豐1, 豐2, 11A/B, 13A/B, 15, 17A/B, 29, 21A/B, 25, 27；
 *                       南端：26, 24, 16, 22A, 14B, 18, 14A, 12B, 12A）
 *   - 停用支線：豐祐線 (184m)、總聯線／環球線（皆以紅色虛線標示）
 */

(function (global) {
  const XY = (global.XY = global.XY || {});

  const CAD_W = 595.22;
  const CAD_H = 842;

  const STATION_META = {
    name: '大湖站',
    northDirLabel: '往北（基隆／中洲方向）',
    southDirLabel: '往南（高雄／路竹方向）',
    sideHintNS: '左:西(站房) 右:東',
    sideHintSN: '左:東 右:西(站房)',
  };

  function toScreen(x, y, orientation = 'NS') {
    if (orientation === 'SN') {
      return { x: CAD_W - x, y: CAD_H - y };
    }
    return { x, y };
  }

  const NODES = {
    // ========================
    // 北端進出線 (往基隆)
    // ========================
    N_WEST_MAIN: {
      id: 'N_WEST_MAIN',
      type: 'track',
      label: '往基隆(西正線)',
      shortLabel: '西正線',
      pdfX: 321.3,
      pdfY: 60.0,
      labelPdfX: 298.0,
      labelPdfY: 68.0,
      pullout: true,
      zones: ['north'],
    },
    N_EAST_MAIN: {
      id: 'N_EAST_MAIN',
      type: 'track',
      label: '往基隆(東正線)',
      shortLabel: '東正線',
      pdfX: 357.8,
      pdfY: 60.0,
      labelPdfX: 380.0,
      labelPdfY: 68.0,
      pullout: true,
      zones: ['north'],
    },

    // ========================
    // 北端側線與貨物線
    // ========================
    T_SHUNT_N: {
      id: 'T_SHUNT_N',
      type: 'track',
      label: '調車線 (420m)',
      shortLabel: '調車線',
      length: '420m',
      pdfX: 270.1,
      pdfY: 111.5,
      labelPdfX: 254.0,
      labelPdfY: 102.0,
      bufferStop: true,
      pullout: true,
      zones: ['north'],
    },
    T_N_CARGO: {
      id: 'T_N_CARGO',
      type: 'track',
      label: '北貨場 (80m / 10車)',
      shortLabel: '北貨場',
      length: '80m',
      pdfX: 178.0,
      pdfY: 184.2,
      labelPdfX: 162.0,
      labelPdfY: 172.0,
      bufferStop: true,
      zones: ['north'],
    },
    T_FENGYOU: {
      id: 'T_FENGYOU',
      type: 'track',
      label: '豐祐線 (184m 暫停使用)',
      shortLabel: '豐祐線(停用)',
      length: '184m',
      pdfX: 128.7,
      pdfY: 215.5,
      labelPdfX: 110.0,
      labelPdfY: 230.0,
      bufferStop: true,
      unused: true,
      zones: ['north'],
    },
    T_CARGO_1: {
      id: 'T_CARGO_1',
      type: 'track',
      label: '貨物線1股 (143m)',
      shortLabel: '貨物1股',
      length: '143m',
      pdfX: 276.4,
      pdfY: 230.0,
      labelPdfX: 288.0,
      labelPdfY: 218.0,
      bufferStop: true,
      pullout: true,
      zones: ['north'],
    },
    T_CARGO_2: {
      id: 'T_CARGO_2',
      type: 'track',
      label: '貨物線2股 (80m)',
      shortLabel: '貨物2股',
      length: '80m',
      pdfX: 307.1,
      pdfY: 253.5,
      labelPdfX: 325.0,
      labelPdfY: 245.0,
      bufferStop: true,
      pullout: true,
      zones: ['north'],
    },

    // ========================
    // 站場中段股道（由西至東，沿彎道精準定位）
    // ========================
    T_W_LOOP: {
      id: 'T_W_LOOP',
      type: 'track',
      label: '西副 (417m / 52車)',
      shortLabel: '西副',
      length: '417m',
      pdfX: 121.3,
      pdfY: 420.0,
      labelPdfX: 136.0,
      labelPdfY: 505.0,
      zones: ['yard', 'north', 'south'],
    },
    T_W_MAIN: {
      id: 'T_W_MAIN',
      type: 'track',
      label: '西主 (446m / 56車)',
      shortLabel: '西主',
      length: '446m',
      pdfX: 137.7,
      pdfY: 420.0,
      labelPdfX: 152.0,
      labelPdfY: 495.0,
      zones: ['yard', 'north', 'south'],
    },
    T_E_MAIN: {
      id: 'T_E_MAIN',
      type: 'track',
      label: '東主 (479m / 61車)',
      shortLabel: '東主',
      length: '479m',
      pdfX: 168.5,
      pdfY: 420.0,
      labelPdfX: 174.0,
      labelPdfY: 465.0,
      zones: ['yard', 'north', 'south'],
    },
    T_E_LOOP: {
      id: 'T_E_LOOP',
      type: 'track',
      label: '東副 (479m / 61車)',
      shortLabel: '東副',
      length: '479m',
      pdfX: 184.4,
      pdfY: 420.0,
      labelPdfX: 194.0,
      labelPdfY: 455.0,
      zones: ['yard', 'north', 'south'],
    },
    T_6: {
      id: 'T_6',
      type: 'track',
      label: '6股 (275m / 34車)',
      shortLabel: '6股',
      length: '275m',
      pdfX: 200.4,
      pdfY: 420.0,
      labelPdfX: 208.0,
      labelPdfY: 445.0,
      zones: ['yard', 'north', 'south'],
    },
    T_7: {
      id: 'T_7',
      type: 'track',
      label: '7股 (234m / 28車)',
      shortLabel: '7股',
      length: '234m',
      pdfX: 215.3,
      pdfY: 420.0,
      labelPdfX: 223.0,
      labelPdfY: 435.0,
      zones: ['yard', 'north', 'south'],
    },
    T_8: {
      id: 'T_8',
      type: 'track',
      label: '8股 (224m / 27車)',
      shortLabel: '8股',
      length: '224m',
      pdfX: 232.5,
      pdfY: 420.0,
      labelPdfX: 245.0,
      labelPdfY: 425.0,
      zones: ['yard', 'north', 'south'],
    },
    J_24S: {
      id: 'J_24S',
      type: 'track',
      label: '6股南延分歧點',
      shortLabel: '',
      hideLabel: true,
      pdfX: 238.1,
      pdfY: 564.3,
      zones: ['south'],
    },
    T_UNUSED_S: {
      id: 'T_UNUSED_S',
      type: 'track',
      label: '總聯／環球線 (暫停使用)',
      shortLabel: '總聯/環球(停用)',
      pdfX: 268.7,
      pdfY: 619.2,
      labelPdfX: 288.0,
      labelPdfY: 626.0,
      bufferStop: true,
      unused: true,
      zones: ['south'],
    },

    // ========================
    // 南端進出線 (往高雄)
    // ========================
    S_WEST_MAIN: {
      id: 'S_WEST_MAIN',
      type: 'track',
      label: '往高雄(西正線)',
      shortLabel: '西正線',
      pdfX: 234.8,
      pdfY: 790.0,
      labelPdfX: 212.0,
      labelPdfY: 782.0,
      pullout: true,
      zones: ['south'],
    },
    S_EAST_MAIN: {
      id: 'S_EAST_MAIN',
      type: 'track',
      label: '往高雄(東正線)',
      shortLabel: '東正線',
      pdfX: 266.7,
      pdfY: 790.0,
      labelPdfX: 289.0,
      labelPdfY: 782.0,
      pullout: true,
      zones: ['south'],
    },

    // ========================
    // 北端轉轍器 (16 座)
    // ========================
    SW_101: {
      id: 'SW_101',
      type: 'turnout',
      label: '101',
      pdfX: 228.3,
      pdfY: 176.9,
      cx: 222.0,
      cy: 168.0,
      facing: 'T_SHUNT_N',
      normal: 'SW_13B',
      reverse: 'SW_103',
      zones: ['north'],
    },
    SW_103: {
      id: 'SW_103',
      type: 'turnout',
      label: '103',
      pdfX: 203.4,
      pdfY: 184.5,
      cx: 202.0,
      cy: 174.0,
      facing: 'SW_101',
      normal: 'SW_F1',
      reverse: 'T_N_CARGO',
      zones: ['north'],
    },
    SW_F1: {
      id: 'SW_F1',
      type: 'turnout',
      label: '豐1',
      pdfX: 179.7,
      pdfY: 191.8,
      cx: 184.5,
      cy: 201.0,
      facing: 'SW_103',
      normal: 'SW_F2',
      reverse: 'SW_F2',
      // note: handled via mid-track node below!
      zones: ['north'],
    },
    SW_F2: {
      id: 'SW_F2',
      type: 'turnout',
      label: '豐2',
      pdfX: 137.3,
      pdfY: 212.8,
      cx: 133.5,
      cy: 204.0,
      facing: 'T_FENGYOU',
      normal: 'T_FY_SOUTH',
      reverse: 'T_FY_NORTH',
      zones: ['north'],
    },
    T_FY_NORTH: {
      id: 'T_FY_NORTH',
      type: 'track',
      label: '豐祐北股 (161m)',
      shortLabel: '161m',
      pdfX: 158.0,
      pdfY: 198.4,
      hideLabel: true,
      unused: true,
      zones: ['north'],
    },
    T_FY_SOUTH: {
      id: 'T_FY_SOUTH',
      type: 'track',
      label: '豐祐南股',
      shortLabel: '',
      pdfX: 158.0,
      pdfY: 206.4,
      hideLabel: true,
      unused: true,
      zones: ['north'],
    },
    SW_11A: {
      id: 'SW_11A',
      type: 'turnout',
      label: '11A',
      pdfX: 230.6,
      pdfY: 201.7,
      cx: 241.0,
      cy: 197.0,
      facing: 'N_WEST_MAIN',
      normal: 'SW_13A',
      reverse: 'SW_11B',
      pair: '11B',
      zones: ['north'],
    },
    SW_13A: {
      id: 'SW_13A',
      type: 'turnout',
      label: '13A',
      pdfX: 223.0,
      pdfY: 213.5,
      cx: 221.5,
      cy: 203.0,
      facing: 'SW_11A',
      normal: 'T_W_MAIN',
      reverse: 'SW_13B',
      pair: '13B',
      zones: ['north'],
    },
    SW_13B: {
      id: 'SW_13B',
      type: 'turnout',
      label: '13B',
      pdfX: 200.2,
      pdfY: 220.7,
      cx: 204.0,
      cy: 229.0,
      facing: 'T_W_LOOP',
      normal: 'SW_101',
      reverse: 'SW_13A',
      pair: '13A',
      zones: ['north'],
    },
    SW_11B: {
      id: 'SW_11B',
      type: 'turnout',
      label: '11B',
      pdfX: 237.9,
      pdfY: 247.3,
      cx: 228.5,
      cy: 244.0,
      facing: 'SW_15',
      normal: 'N_EAST_MAIN',
      reverse: 'SW_11A',
      pair: '11A',
      zones: ['north'],
    },
    SW_15: {
      id: 'SW_15',
      type: 'turnout',
      label: '15',
      pdfX: 230.7,
      pdfY: 258.7,
      cx: 241.0,
      cy: 262.0,
      facing: 'SW_11B',
      normal: 'T_E_MAIN',
      reverse: 'SW_17A',
      zones: ['north'],
    },
    SW_17A: {
      id: 'SW_17A',
      type: 'turnout',
      label: '17A',
      pdfX: 227.7,
      pdfY: 291.8,
      cx: 218.0,
      cy: 289.0,
      facing: 'SW_15',
      normal: 'SW_21B',
      reverse: 'SW_17B',
      pair: '17B',
      zones: ['north'],
    },
    SW_29: {
      id: 'SW_29',
      type: 'turnout',
      label: '29',
      pdfX: 238.2,
      pdfY: 304.0,
      cx: 249.5,
      cy: 307.0,
      facing: 'SW_17B',
      normal: 'T_CARGO_1',
      reverse: 'T_CARGO_2',
      zones: ['north'],
    },
    SW_17B: {
      id: 'SW_17B',
      type: 'turnout',
      label: '17B',
      pdfX: 231.4,
      pdfY: 314.6,
      cx: 236.5,
      cy: 320.0,
      facing: 'SW_21A',
      normal: 'SW_29',
      reverse: 'SW_17A',
      pair: '17A',
      zones: ['north'],
    },
    SW_21A: {
      id: 'SW_21A',
      type: 'turnout',
      label: '21A',
      pdfX: 223.7,
      pdfY: 326.6,
      cx: 224.0,
      cy: 334.0,
      facing: 'SW_17B',
      normal: 'SW_25',
      reverse: 'SW_21B',
      pair: '21B',
      zones: ['north'],
    },
    SW_21B: {
      id: 'SW_21B',
      type: 'turnout',
      label: '21B',
      pdfX: 200.9,
      pdfY: 333.8,
      cx: 201.0,
      cy: 344.5,
      facing: 'T_E_LOOP',
      normal: 'SW_17A',
      reverse: 'SW_21A',
      pair: '21A',
      zones: ['north'],
    },
    SW_25: {
      id: 'SW_25',
      type: 'turnout',
      label: '25',
      pdfX: 209.1,
      pdfY: 359.1,
      cx: 219.5,
      cy: 357.4,
      facing: 'SW_21A',
      normal: 'T_6',
      reverse: 'SW_27',
      zones: ['north'],
    },
    SW_27: {
      id: 'SW_27',
      type: 'turnout',
      label: '27',
      pdfX: 218.7,
      pdfY: 382.7,
      cx: 229.0,
      cy: 380.8,
      facing: 'SW_25',
      normal: 'T_7',
      reverse: 'T_8',
      zones: ['north'],
    },

    // ========================
    // 南端轉轍器 (9 座)
    // ========================
    SW_26: {
      id: 'SW_26',
      type: 'turnout',
      label: '26',
      pdfX: 242.8,
      pdfY: 522.5,
      cx: 253.0,
      cy: 523.6,
      facing: 'SW_24',
      normal: 'T_7',
      reverse: 'T_8',
      zones: ['south'],
    },
    SW_24: {
      id: 'SW_24',
      type: 'turnout',
      label: '24',
      pdfX: 236.0,
      pdfY: 556.5,
      cx: 246.5,
      cy: 556.5,
      facing: 'J_24S',
      normal: 'T_6',
      reverse: 'SW_26',
      zones: ['south'],
    },
    SW_16: {
      id: 'SW_16',
      type: 'turnout',
      label: '16',
      pdfX: 172.3,
      pdfY: 556.7,
      cx: 162.0,
      cy: 562.0,
      facing: 'SW_14B',
      normal: 'T_W_MAIN',
      reverse: 'T_W_LOOP',
      zones: ['south'],
    },
    SW_22A: {
      id: 'SW_22A',
      type: 'turnout',
      label: '22A',
      pdfX: 228.0,
      pdfY: 586.0,
      cx: 239.0,
      cy: 587.1,
      facing: 'SW_18',
      normal: 'T_E_LOOP',
      reverse: 'J_24S',
      zones: ['south'],
    },
    SW_14B: {
      id: 'SW_14B',
      type: 'turnout',
      label: '14B',
      pdfX: 183.4,
      pdfY: 598.3,
      cx: 193.0,
      cy: 591.5,
      facing: 'SW_16',
      normal: 'SW_12A',
      reverse: 'SW_14A',
      pair: '14A',
      zones: ['south'],
    },
    SW_18: {
      id: 'SW_18',
      type: 'turnout',
      label: '18',
      pdfX: 219.4,
      pdfY: 613.4,
      cx: 231.0,
      cy: 614.5,
      facing: 'SW_14A',
      normal: 'T_E_MAIN',
      reverse: 'SW_22A',
      zones: ['south'],
    },
    SW_14A: {
      id: 'SW_14A',
      type: 'turnout',
      label: '14A',
      pdfX: 222.7,
      pdfY: 625.7,
      cx: 210.5,
      cy: 626.0,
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
      pdfX: 226.3,
      pdfY: 639.4,
      cx: 237.5,
      cy: 641.5,
      facing: 'SW_14A',
      normal: 'S_EAST_MAIN',
      reverse: 'SW_12A',
      pair: '12A',
      zones: ['south'],
    },
    SW_12A: {
      id: 'SW_12A',
      type: 'turnout',
      label: '12A',
      pdfX: 208.0,
      pdfY: 689.9,
      cx: 219.5,
      cy: 693.0,
      facing: 'S_WEST_MAIN',
      normal: 'SW_14B',
      reverse: 'SW_12B',
      pair: '12B',
      zones: ['south'],
    },
  };

  // Fix SW_F1 normal/reverse to distinct loop track nodes
  NODES.SW_F1.normal = 'T_FY_NORTH';
  NODES.SW_F1.reverse = 'T_FY_SOUTH';

  const EDGES = [
    // ---- 西主正線 ----
    { from: 'N_WEST_MAIN', to: 'SW_11A', trackName: '往基隆(西正線)', mainLine: true },
    { from: 'SW_11A', to: 'SW_13A', trackName: '西主正線北段', mainLine: true },
    {
      from: 'SW_13A',
      to: 'T_W_MAIN',
      waypoints: [
        [206.7, 239.0],
        [166.3, 302.1],
        [161.2, 314.3],
        [138.5, 413.2],
      ],
      trackName: '西主 (446m)',
      mainLine: true,
    },
    {
      from: 'T_W_MAIN',
      to: 'SW_16',
      waypoints: [
        [138.9, 431.8],
        [144.0, 451.2],
        [162.9, 521.5],
      ],
      trackName: '西主 (446m)',
      mainLine: true,
    },
    { from: 'SW_16', to: 'SW_14B', trackName: '西主正線南段', mainLine: true },
    { from: 'SW_14B', to: 'SW_12A', trackName: '西主正線南段', mainLine: true },
    { from: 'SW_12A', to: 'S_WEST_MAIN', trackName: '往高雄(西正線)', mainLine: true },

    // ---- 東主正線 ----
    { from: 'N_EAST_MAIN', to: 'SW_11B', trackName: '往基隆(東正線)', mainLine: true },
    { from: 'SW_11B', to: 'SW_15', trackName: '東主正線北段', mainLine: true },
    {
      from: 'SW_15',
      to: 'T_E_MAIN',
      waypoints: [
        [181.3, 341.2],
        [169.0, 411.8],
      ],
      trackName: '東主 (479m)',
      mainLine: true,
    },
    {
      from: 'T_E_MAIN',
      to: 'SW_18',
      waypoints: [
        [169.8, 428.3],
        [179.9, 466.0],
      ],
      trackName: '東主 (479m)',
      mainLine: true,
    },
    { from: 'SW_18', to: 'SW_14A', trackName: '東主正線南段', mainLine: true },
    { from: 'SW_14A', to: 'SW_12B', trackName: '東主正線南段', mainLine: true },
    { from: 'SW_12B', to: 'S_EAST_MAIN', trackName: '往高雄(東正線)', mainLine: true },

    // ---- 正線渡線 ----
    { from: 'SW_11A', to: 'SW_11B', trackName: '11A-11B 北正線渡線' },
    { from: 'SW_14A', to: 'SW_14B', trackName: '14A-14B 南正線渡線' },
    { from: 'SW_12A', to: 'SW_12B', trackName: '12A-12B 南正線渡線' },

    // ---- 西副、調車線、北貨場、豐祐線 ----
    { from: 'T_SHUNT_N', to: 'SW_101', trackName: '調車線 (420m)' },
    { from: 'SW_101', to: 'SW_13B', trackName: '調車線' },
    { from: 'SW_13A', to: 'SW_13B', trackName: '13A-13B 渡線' },
    {
      from: 'SW_13B',
      to: 'T_W_LOOP',
      waypoints: [
        [193.8, 230.7],
        [151.1, 297.3],
        [146.0, 309.4],
        [122.2, 411.7],
      ],
      trackName: '西副 (417m)',
    },
    {
      from: 'T_W_LOOP',
      to: 'SW_16',
      waypoints: [
        [122.4, 429.7],
        [129.2, 455.2],
        [148.0, 525.5],
        [151.8, 539.5],
      ],
      trackName: '西副 (417m)',
    },
    { from: 'SW_101', to: 'SW_103', trackName: '101-103 貨場連絡線' },
    {
      from: 'SW_103',
      to: 'T_N_CARGO',
      waypoints: [[192.2, 179.9]],
      trackName: '北貨場 (80m)',
    },
    { from: 'SW_103', to: 'SW_F1', trackName: '豐祐線 (暫停使用)', unused: true },
    { from: 'SW_F1', to: 'T_FY_NORTH', trackName: '豐祐線北股 (161m 停用)', unused: true },
    {
      from: 'T_FY_NORTH',
      to: 'SW_F2',
      waypoints: [[144.6, 202.5]],
      trackName: '豐祐線北股 (停用)',
      unused: true,
    },
    {
      from: 'SW_F1',
      to: 'T_FY_SOUTH',
      waypoints: [[173.1, 201.8]],
      trackName: '豐祐線南股 (停用)',
      unused: true,
    },
    { from: 'T_FY_SOUTH', to: 'SW_F2', trackName: '豐祐線南股 (停用)', unused: true },
    { from: 'SW_F2', to: 'T_FENGYOU', trackName: '豐祐線 (184m 停用)', unused: true },

    // ---- 東副、6股、7股、8股、貨物線 1/2 股 ----
    {
      from: 'SW_15',
      to: 'SW_17A',
      waypoints: [[231.7, 285.5]],
      trackName: '15-17A 東副北連絡線',
    },
    { from: 'SW_17A', to: 'SW_21B', trackName: '東副北段' },
    { from: 'SW_17A', to: 'SW_17B', trackName: '17A-17B 渡線' },
    {
      from: 'T_CARGO_1',
      to: 'SW_29',
      waypoints: [
        [252.7, 267.2],
        [247.3, 289.7],
      ],
      trackName: '貨物線1股 (143m)',
    },
    {
      from: 'T_CARGO_2',
      to: 'SW_29',
      waypoints: [[283.6, 290.1]],
      trackName: '貨物線2股 (80m)',
    },
    { from: 'SW_29', to: 'SW_17B', trackName: '貨物線連絡線' },
    { from: 'SW_17B', to: 'SW_21A', trackName: '6股北段' },
    { from: 'SW_21A', to: 'SW_21B', trackName: '21A-21B 渡線' },
    {
      from: 'SW_21B',
      to: 'T_E_LOOP',
      waypoints: [
        [196.2, 346.4],
        [184.9, 411.2],
      ],
      trackName: '東副 (479m)',
    },
    {
      from: 'T_E_LOOP',
      to: 'SW_22A',
      waypoints: [
        [185.6, 427.9],
        [188.7, 439.3],
      ],
      trackName: '東副 (479m)',
    },
    {
      from: 'SW_22A',
      to: 'SW_18',
      waypoints: [[229.5, 591.8]],
      trackName: '22A-18 東副南連絡線',
    },
    {
      from: 'SW_21A',
      to: 'SW_25',
      waypoints: [
        [215.5, 339.4],
        [209.9, 354.2],
      ],
      trackName: '6股北段',
    },
    {
      from: 'SW_25',
      to: 'T_6',
      waypoints: [[200.8, 412.4]],
      trackName: '6股 (275m)',
    },
    {
      from: 'T_6',
      to: 'SW_24',
      waypoints: [
        [201.6, 428.3],
        [222.1, 504.7],
      ],
      trackName: '6股 (275m)',
    },
    {
      from: 'SW_25',
      to: 'SW_27',
      waypoints: [[219.9, 375.4]],
      trackName: '7股北連絡線',
    },
    {
      from: 'SW_27',
      to: 'T_7',
      waypoints: [[215.1, 406.2]],
      trackName: '7股 (234m)',
    },
    {
      from: 'T_7',
      to: 'SW_26',
      waypoints: [
        [215.9, 422.1],
        [237.0, 500.8],
      ],
      trackName: '7股 (234m)',
    },
    {
      from: 'SW_27',
      to: 'T_8',
      waypoints: [
        [225.0, 392.2],
        [230.8, 407.4],
      ],
      trackName: '8股 (224m)',
    },
    {
      from: 'T_8',
      to: 'SW_26',
      waypoints: [
        [234.0, 429.9],
        [249.3, 487.3],
        [247.0, 513.5],
      ],
      trackName: '8股 (224m)',
    },
    {
      from: 'SW_26',
      to: 'SW_24',
      waypoints: [[246.1, 534.8]],
      trackName: '26-24 連絡線',
    },
    { from: 'SW_24', to: 'J_24S', trackName: '6股南段' },
    { from: 'J_24S', to: 'SW_22A', trackName: '24-22A 連絡線' },
    {
      from: 'J_24S',
      to: 'T_UNUSED_S',
      waypoints: [[249.1, 605.5]],
      trackName: '總聯／環球線 (暫停使用)',
      unused: true,
    },
  ];

  const LANDMARKS = {
    platforms: [
      {
        id: 'PF_1',
        label: '第1月台',
        pdfX1: 108.5,
        pdfY1: 365.0,
        pdfX2: 120.0,
        pdfY2: 475.0,
        zones: ['yard', 'north', 'south'],
      },
      {
        id: 'PF_2',
        label: '第2月台',
        pdfX1: 150.5,
        pdfY1: 350.0,
        pdfX2: 164.0,
        pdfY2: 455.0,
        zones: ['yard', 'north', 'south'],
      },
    ],
    crossings: [],
    buildings: [
      {
        id: 'BLD_STATION',
        label: '站房',
        pdfX: 101.0,
        pdfY: 480.0,
        w: 20,
        h: 36,
        primary: true,
        zones: ['yard', 'north', 'south'],
      },
    ],
    directions: [
      {
        id: 'DIR_N',
        label: '↑ 往基隆 (北 N)',
        flippedLabel: '↓ 往基隆 (北 N)',
        pdfX: 340.0,
        pdfY: 36.0,
        zones: ['north'],
      },
      {
        id: 'DIR_S',
        label: '↓ 往高雄 (南 S)',
        flippedLabel: '↑ 往高雄 (南 S)',
        pdfX: 251.0,
        pdfY: 816.0,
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
    const padY = Math.max(40, h * 0.06);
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

(function (r) { var XY = (r.XY = r.XY || {}); XY.ACTIVE_STATION_ID = "dahu"; })(typeof window !== 'undefined' ? window : globalThis);
