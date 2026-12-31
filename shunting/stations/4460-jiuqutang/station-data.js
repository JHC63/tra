/**
 * 九曲堂站場站拓撲與幾何資料 — 100% 原始 AutoCAD PDF 向量精準座標版
 *
 * 座標來源：直接由 九曲堂站 (107年7月更新版) AutoCAD PDF 內部向量線段抽取（精度 0.1 pt）
 * 原始頁框：595.22 × 842（經 Rotate 90 → 上N下S、左西右東標準座標系）
 *   - 上 N 下 S：screenX = x,           screenY = y     （左:西 7~8股／右:東 站房與貨場）
 *   - 上 S 下 N：screenX = 595.22 - x,  screenY = 842 - y （純 180° 旋轉）
 *
 * 全站規模：
 *   - 轉轍器總數：29 座（北端：11A/B, 13, 15, 17, 19, 29, 25, 30(北), 31, 27, 21A/B, 23A/B；
 *                       南端：22, 18A/B, 28, 30, 20, 16, 26, 14A/B, 12A/B, 24, 32）
 *   - 特殊結構：19-31 與 29 北側線之平面菱形交叉（無道岔直接跨越）
 */

(function (global) {
  const XY = (global.XY = global.XY || {});

  const CAD_W = 595.22;
  const CAD_H = 842;

  const STATION_META = {
    name: '九曲堂站',
    northDirLabel: '往北（高雄／後庄方向）',
    southDirLabel: '往南（屏東／六塊厝方向）',
    sideHintNS: '左:西 右:東(站房)',
    sideHintSN: '左:東(站房) 右:西',
  };

  function toScreen(x, y, orientation = 'NS') {
    if (orientation === 'SN') {
      return { x: CAD_W - x, y: CAD_H - y };
    }
    return { x, y };
  }

  const NODES = {
    // ========================
    // 北端進出線 (往高雄)
    // ========================
    N_WEST_MAIN: {
      id: 'N_WEST_MAIN',
      type: 'track',
      label: '往高雄(西正線)',
      shortLabel: '西正線',
      pdfX: 215.8,
      pdfY: 55.0,
      labelPdfX: 196.0,
      labelPdfY: 66.0,
      pullout: true,
      zones: ['north'],
    },
    N_EAST_MAIN: {
      id: 'N_EAST_MAIN',
      type: 'track',
      label: '往高雄(東正線)',
      shortLabel: '東正線',
      pdfX: 237.7,
      pdfY: 55.0,
      labelPdfX: 257.0,
      labelPdfY: 66.0,
      pullout: true,
      zones: ['north'],
    },

    // ========================
    // 北端側線、維修線與貨線
    // ========================
    T_3A_N: {
      id: 'T_3A_N',
      type: 'track',
      label: '3甲 北側線 (90.3m)',
      shortLabel: '3甲',
      length: '90.3m',
      pdfX: 149.7,
      pdfY: 247.7,
      bufferStop: true,
      pullout: true,
      zones: ['north'],
    },
    T_7_N: {
      id: 'T_7_N',
      type: 'track',
      label: '7股北端端末月台 (47m)',
      shortLabel: '端末',
      length: '47m',
      pdfX: 171.7,
      pdfY: 226.6,
      bufferStop: true,
      pullout: true,
      zones: ['north'],
    },
    T_N_SPUR: {
      id: 'T_N_SPUR',
      type: 'track',
      label: '29號北側線',
      shortLabel: '29側線',
      pdfX: 319.9,
      pdfY: 194.8,
      bufferStop: true,
      pullout: true,
      zones: ['north'],
    },
    T_MAINT_1: {
      id: 'T_MAINT_1',
      type: 'track',
      label: '維修1股',
      shortLabel: '維修1股',
      pdfX: 340.4,
      pdfY: 181.4,
      labelPdfX: 332.0,
      labelPdfY: 170.0,
      bufferStop: true,
      zones: ['north'],
    },
    T_MAINT_2: {
      id: 'T_MAINT_2',
      type: 'track',
      label: '維修2股',
      shortLabel: '維修2股',
      pdfX: 362.4,
      pdfY: 181.4,
      labelPdfX: 374.0,
      labelPdfY: 170.0,
      bufferStop: true,
      zones: ['north'],
    },
    T_CARGO_1: {
      id: 'T_CARGO_1',
      type: 'track',
      label: '貨1股',
      shortLabel: '貨1股',
      pdfX: 383.4,
      pdfY: 425.0,
      labelPdfX: 374.0,
      labelPdfY: 425.0,
      bufferStop: true,
      zones: ['yard', 'north'],
    },
    T_CARGO_2: {
      id: 'T_CARGO_2',
      type: 'track',
      label: '貨2股 (107m)',
      shortLabel: '貨2股',
      length: '107m',
      pdfX: 405.4,
      pdfY: 425.0,
      labelPdfX: 414.0,
      labelPdfY: 438.0,
      bufferStop: true,
      zones: ['yard', 'north'],
    },

    // ========================
    // 站場中段股道（由西至東）
    // ========================
    T_8: {
      id: 'T_8',
      type: 'track',
      label: '8股 (208m)',
      shortLabel: '8股',
      length: '208m',
      pdfX: 149.7,
      pdfY: 388.0,
      zones: ['yard', 'north', 'south'],
    },
    T_7: {
      id: 'T_7',
      type: 'track',
      label: '7股 (250m)',
      shortLabel: '7股',
      length: '250m',
      pdfX: 171.7,
      pdfY: 388.0,
      zones: ['yard', 'north', 'south'],
    },
    T_W_LOOP: {
      id: 'T_W_LOOP',
      type: 'track',
      label: '西副 (441m)',
      shortLabel: '西副',
      length: '441m',
      pdfX: 193.8,
      pdfY: 405.0,
      labelPdfX: 193.8,
      labelPdfY: 356.0,
      zones: ['yard', 'north', 'south'],
    },
    T_W_MAIN: {
      id: 'T_W_MAIN',
      type: 'track',
      label: '西主 (457m)',
      shortLabel: '西主',
      length: '457m',
      pdfX: 215.8,
      pdfY: 405.0,
      labelPdfX: 215.8,
      labelPdfY: 458.0,
      zones: ['yard', 'north', 'south'],
    },
    T_E_MAIN: {
      id: 'T_E_MAIN',
      type: 'track',
      label: '東主 (568m)',
      shortLabel: '東主',
      length: '568m',
      pdfX: 237.7,
      pdfY: 405.0,
      labelPdfX: 237.7,
      labelPdfY: 356.0,
      zones: ['yard', 'north', 'south'],
    },
    T_E_LOOP: {
      id: 'T_E_LOOP',
      type: 'track',
      label: '東副 (529m)',
      shortLabel: '東副',
      length: '529m',
      pdfX: 259.7,
      pdfY: 405.0,
      labelPdfX: 259.7,
      labelPdfY: 458.0,
      zones: ['yard', 'north', 'south'],
    },
    T_2: {
      id: 'T_2',
      type: 'track',
      label: '2股 (500m)',
      shortLabel: '2股',
      length: '500m',
      pdfX: 281.7,
      pdfY: 405.0,
      labelPdfX: 281.7,
      labelPdfY: 386.0,
      zones: ['yard', 'north', 'south'],
    },
    T_1: {
      id: 'T_1',
      type: 'track',
      label: '1股 (340m)',
      shortLabel: '1股',
      length: '340m',
      pdfX: 303.7,
      pdfY: 405.0,
      labelPdfX: 303.7,
      labelPdfY: 416.0,
      zones: ['yard', 'north', 'south'],
    },

    // ========================
    // 南端側線、留置線與調車線
    // ========================
    T_7_S: {
      id: 'T_7_S',
      type: 'track',
      label: '7股南端 (59.9m)',
      shortLabel: '7股南',
      length: '59.9m',
      pdfX: 171.7,
      pdfY: 554.4,
      bufferStop: true,
      zones: ['south'],
    },
    T_STABLE: {
      id: 'T_STABLE',
      type: 'track',
      label: '留置線 (74.4m)',
      shortLabel: '留置線',
      length: '74.4m',
      pdfX: 182.1,
      pdfY: 590.0,
      labelPdfX: 165.0,
      labelPdfY: 590.0,
      zones: ['south'],
    },
    T_3A_S: {
      id: 'T_3A_S',
      type: 'track',
      label: '3甲 拖上線南端 (18.5m)',
      shortLabel: '3甲拖上',
      length: '18.5m',
      pdfX: 198.0,
      pdfY: 653.5,
      bufferStop: true,
      pullout: true,
      zones: ['south'],
    },
    T_S_HOLD: {
      id: 'T_S_HOLD',
      type: 'track',
      label: '停留線',
      shortLabel: '停留線',
      pdfX: 218.5,
      pdfY: 743.5,
      labelPdfX: 204.0,
      labelPdfY: 748.0,
      bufferStop: true,
      pullout: true,
      zones: ['south'],
    },
    T_S_SHUNT: {
      id: 'T_S_SHUNT',
      type: 'track',
      label: '南方調車線 (194m)',
      shortLabel: '南方調車線',
      length: '194m',
      pdfX: 229.5,
      pdfY: 749.9,
      labelPdfX: 248.0,
      labelPdfY: 756.0,
      bufferStop: true,
      pullout: true,
      zones: ['south'],
    },

    // ========================
    // 南端進出線 (往屏東)
    // ========================
    S_WEST_MAIN: {
      id: 'S_WEST_MAIN',
      type: 'track',
      label: '往屏東(西正線 2R)',
      shortLabel: '西正線',
      pdfX: 133.3,
      pdfY: 800.0,
      labelPdfX: 112.0,
      labelPdfY: 792.0,
      pullout: true,
      zones: ['south'],
    },
    S_EAST_MAIN: {
      id: 'S_EAST_MAIN',
      type: 'track',
      label: '往屏東(東正線 4R)',
      shortLabel: '東正線',
      pdfX: 158.5,
      pdfY: 800.0,
      labelPdfX: 179.0,
      labelPdfY: 792.0,
      pullout: true,
      zones: ['south'],
    },

    // ========================
    // 北端轉轍器 (15 座)
    // ========================
    SW_11A: {
      id: 'SW_11A',
      type: 'turnout',
      label: '11A',
      pdfX: 237.7,
      pdfY: 117.3,
      cx: 225.5,
      cy: 108.0,
      facing: 'N_EAST_MAIN',
      normal: 'SW_13',
      reverse: 'SW_11B',
      pair: '11B',
      zones: ['north'],
    },
    SW_13: {
      id: 'SW_13',
      type: 'turnout',
      label: '13',
      pdfX: 237.7,
      pdfY: 159.8,
      cx: 250.0,
      cy: 155.0,
      facing: 'SW_11A',
      normal: 'T_E_MAIN',
      reverse: 'SW_15',
      zones: ['north'],
    },
    SW_11B: {
      id: 'SW_11B',
      type: 'turnout',
      label: '11B',
      pdfX: 215.8,
      pdfY: 177.7,
      cx: 227.5,
      cy: 187.0,
      facing: 'SW_17',
      normal: 'N_WEST_MAIN',
      reverse: 'SW_11A',
      pair: '11A',
      zones: ['north'],
    },
    SW_15: {
      id: 'SW_15',
      type: 'turnout',
      label: '15',
      pdfX: 259.7,
      pdfY: 204.8,
      cx: 271.5,
      cy: 201.0,
      facing: 'SW_13',
      normal: 'T_E_LOOP',
      reverse: 'SW_19',
      zones: ['north'],
    },
    SW_17: {
      id: 'SW_17',
      type: 'turnout',
      label: '17',
      pdfX: 215.8,
      pdfY: 212.6,
      cx: 203.5,
      cy: 207.5,
      facing: 'SW_11B',
      normal: 'T_W_MAIN',
      reverse: 'SW_21A',
      zones: ['north'],
    },
    SW_19: {
      id: 'SW_19',
      type: 'turnout',
      label: '19',
      pdfX: 281.7,
      pdfY: 230.9,
      cx: 269.5,
      cy: 233.0,
      facing: 'SW_15',
      normal: 'SW_31',
      reverse: 'SW_29',
      zones: ['north'],
    },
    SW_29: {
      id: 'SW_29',
      type: 'turnout',
      label: '29',
      pdfX: 281.7,
      pdfY: 257.6,
      cx: 294.0,
      cy: 254.0,
      facing: 'SW_25',
      normal: 'SW_19',
      reverse: 'T_N_SPUR',
      zones: ['north'],
    },
    SW_30N: {
      id: 'SW_30N',
      type: 'turnout',
      label: '30',
      pdfX: 340.4,
      pdfY: 260.1,
      cx: 353.0,
      cy: 263.7,
      facing: 'SW_31',
      normal: 'T_MAINT_1',
      reverse: 'T_MAINT_2',
      zones: ['north'],
    },
    SW_25: {
      id: 'SW_25',
      type: 'turnout',
      label: '25',
      pdfX: 281.7,
      pdfY: 271.8,
      cx: 294.0,
      cy: 274.0,
      facing: 'SW_29',
      normal: 'T_2',
      reverse: 'T_1',
      zones: ['north'],
    },
    SW_21A: {
      id: 'SW_21A',
      type: 'turnout',
      label: '21A',
      pdfX: 193.8,
      pdfY: 277.5,
      cx: 181.5,
      cy: 273.9,
      facing: 'SW_17',
      normal: 'T_W_LOOP',
      reverse: 'SW_21B',
      pair: '21B',
      zones: ['north'],
    },
    SW_31: {
      id: 'SW_31',
      type: 'turnout',
      label: '31',
      pdfX: 340.4,
      pdfY: 300.9,
      cx: 328.0,
      cy: 304.5,
      facing: 'SW_27',
      normal: 'SW_19',
      reverse: 'SW_30N',
      zones: ['north'],
    },
    SW_21B: {
      id: 'SW_21B',
      type: 'turnout',
      label: '21B',
      pdfX: 171.8,
      pdfY: 303.6,
      cx: 184.0,
      cy: 307.2,
      facing: 'SW_23A',
      normal: 'T_7_N',
      reverse: 'SW_21A',
      pair: '21A',
      zones: ['north'],
    },
    SW_23A: {
      id: 'SW_23A',
      type: 'turnout',
      label: '23A',
      pdfX: 171.7,
      pdfY: 327.5,
      cx: 159.5,
      cy: 323.9,
      facing: 'SW_21B',
      normal: 'T_7',
      reverse: 'SW_23B',
      pair: '23B',
      zones: ['north'],
    },
    SW_23B: {
      id: 'SW_23B',
      type: 'turnout',
      label: '23B',
      pdfX: 149.8,
      pdfY: 353.7,
      cx: 162.0,
      cy: 357.2,
      facing: 'T_8',
      normal: 'T_3A_N',
      reverse: 'SW_23A',
      pair: '23A',
      zones: ['north'],
    },
    SW_27: {
      id: 'SW_27',
      type: 'turnout',
      label: '27',
      pdfX: 383.4,
      pdfY: 361.4,
      cx: 396.0,
      cy: 357.9,
      facing: 'SW_31',
      normal: 'T_CARGO_1',
      reverse: 'T_CARGO_2',
      zones: ['north', 'yard'],
    },

    // ========================
    // 南端轉轍器 (14 座)
    // ========================
    SW_22: {
      id: 'SW_22',
      type: 'turnout',
      label: '22',
      pdfX: 171.7,
      pdfY: 438.4,
      cx: 159.5,
      cy: 442.0,
      facing: 'SW_18B',
      normal: 'T_7',
      reverse: 'T_8',
      zones: ['south'],
    },
    SW_18B: {
      id: 'SW_18B',
      type: 'turnout',
      label: '18B',
      pdfX: 171.7,
      pdfY: 459.5,
      cx: 184.0,
      cy: 456.0,
      facing: 'SW_22',
      normal: 'SW_28',
      reverse: 'SW_18A',
      pair: '18A',
      zones: ['south'],
    },
    SW_18A: {
      id: 'SW_18A',
      type: 'turnout',
      label: '18A',
      pdfX: 193.8,
      pdfY: 485.8,
      cx: 181.5,
      cy: 487.5,
      facing: 'SW_16',
      normal: 'T_W_LOOP',
      reverse: 'SW_18B',
      pair: '18B',
      zones: ['south'],
    },
    SW_30: {
      id: 'SW_30',
      type: 'turnout',
      label: '30',
      pdfX: 281.7,
      pdfY: 502.6,
      cx: 294.0,
      cy: 506.1,
      facing: 'SW_20',
      normal: 'T_2',
      reverse: 'T_1',
      zones: ['south'],
    },
    SW_28: {
      id: 'SW_28',
      type: 'turnout',
      label: '28',
      pdfX: 171.7,
      pdfY: 505.4,
      cx: 159.5,
      cy: 507.0,
      facing: 'SW_18B',
      normal: 'T_7_S',
      reverse: 'SW_26',
      zones: ['south'],
    },
    SW_20: {
      id: 'SW_20',
      type: 'turnout',
      label: '20',
      pdfX: 259.7,
      pdfY: 536.5,
      cx: 272.5,
      cy: 535.0,
      facing: 'SW_14B',
      normal: 'T_E_LOOP',
      reverse: 'SW_30',
      zones: ['south'],
    },
    SW_16: {
      id: 'SW_16',
      type: 'turnout',
      label: '16',
      pdfX: 215.8,
      pdfY: 537.5,
      cx: 204.0,
      cy: 541.5,
      facing: 'SW_12B',
      normal: 'T_W_MAIN',
      reverse: 'SW_18A',
      zones: ['south'],
    },
    SW_26: {
      id: 'SW_26',
      type: 'turnout',
      label: '26',
      pdfX: 198.0,
      pdfY: 555.8,
      cx: 185.5,
      cy: 552.3,
      facing: 'SW_28',
      normal: 'SW_24',
      reverse: 'T_STABLE',
      zones: ['south'],
    },
    SW_14B: {
      id: 'SW_14B',
      type: 'turnout',
      label: '14B',
      pdfX: 259.7,
      pdfY: 557.8,
      cx: 272.5,
      cy: 558.5,
      facing: 'SW_20',
      normal: 'SW_32',
      reverse: 'SW_14A',
      pair: '14A',
      zones: ['south'],
    },
    SW_12B: {
      id: 'SW_12B',
      type: 'turnout',
      label: '12B',
      pdfX: 215.8,
      pdfY: 566.8,
      cx: 228.0,
      cy: 562.0,
      facing: 'SW_16',
      normal: 'S_WEST_MAIN',
      reverse: 'SW_12A',
      pair: '12A',
      zones: ['south'],
    },
    SW_14A: {
      id: 'SW_14A',
      type: 'turnout',
      label: '14A',
      pdfX: 237.7,
      pdfY: 595.9,
      cx: 250.0,
      cy: 601.0,
      facing: 'SW_12A',
      normal: 'T_E_MAIN',
      reverse: 'SW_14B',
      pair: '14B',
      zones: ['south'],
    },
    SW_24: {
      id: 'SW_24',
      type: 'turnout',
      label: '24',
      pdfX: 198.0,
      pdfY: 624.5,
      cx: 185.5,
      cy: 628.1,
      facing: 'T_3A_S',
      normal: 'SW_26',
      reverse: 'T_STABLE',
      zones: ['south'],
    },
    SW_32: {
      id: 'SW_32',
      type: 'turnout',
      label: '32',
      pdfX: 259.7,
      pdfY: 626.3,
      cx: 272.5,
      cy: 621.7,
      facing: 'SW_14B',
      normal: 'T_S_SHUNT',
      reverse: 'T_S_HOLD',
      zones: ['south'],
    },
    SW_12A: {
      id: 'SW_12A',
      type: 'turnout',
      label: '12A',
      pdfX: 237.7,
      pdfY: 627.2,
      cx: 225.5,
      cy: 637.0,
      facing: 'S_EAST_MAIN',
      normal: 'SW_14A',
      reverse: 'SW_12B',
      pair: '12B',
      zones: ['south'],
    },
  };

  const EDGES = [
    // ---- 西主正線 ----
    { from: 'N_WEST_MAIN', to: 'SW_11B', trackName: '往高雄(西正線)', mainLine: true },
    { from: 'SW_11B', to: 'SW_17', trackName: '西主正線北段', mainLine: true },
    { from: 'SW_17', to: 'T_W_MAIN', trackName: '西主 (457m)', mainLine: true },
    { from: 'T_W_MAIN', to: 'SW_16', trackName: '西主 (457m)', mainLine: true },
    { from: 'SW_16', to: 'SW_12B', trackName: '西主正線南段', mainLine: true },
    {
      from: 'SW_12B',
      to: 'S_WEST_MAIN',
      waypoints: [[215.8, 655.0]],
      trackName: '往屏東(西正線)',
      mainLine: true,
    },

    // ---- 東主正線 ----
    { from: 'N_EAST_MAIN', to: 'SW_11A', trackName: '往高雄(東正線)', mainLine: true },
    { from: 'SW_11A', to: 'SW_13', trackName: '東主正線北段', mainLine: true },
    { from: 'SW_13', to: 'T_E_MAIN', trackName: '東主 (568m)', mainLine: true },
    { from: 'T_E_MAIN', to: 'SW_14A', trackName: '東主 (568m)', mainLine: true },
    { from: 'SW_14A', to: 'SW_12A', trackName: '東主正線南段', mainLine: true },
    {
      from: 'SW_12A',
      to: 'S_EAST_MAIN',
      waypoints: [[237.7, 660.8]],
      trackName: '往屏東(東正線)',
      mainLine: true,
    },

    // ---- 南北正線渡線 ----
    { from: 'SW_11A', to: 'SW_11B', trackName: '11A-11B 北正線渡線' },
    { from: 'SW_12A', to: 'SW_12B', trackName: '12A-12B 南正線渡線' },

    // ---- 東副、2股、1股、維修線、貨1/2股、南方調車線 ----
    {
      from: 'SW_13',
      to: 'SW_15',
      waypoints: [[259.7, 197.9]],
      trackName: '13-15 東副北連絡線',
    },
    { from: 'SW_15', to: 'T_E_LOOP', trackName: '東副 (529m)' },
    { from: 'T_E_LOOP', to: 'SW_20', trackName: '東副 (529m)' },
    { from: 'SW_20', to: 'SW_14B', trackName: '東副南段' },
    { from: 'SW_14B', to: 'SW_14A', trackName: '14A-14B 東正線渡線' },
    { from: 'SW_14B', to: 'SW_32', trackName: '南方調車線北段' },
    {
      from: 'SW_32',
      to: 'T_S_SHUNT',
      waypoints: [[259.7, 696.8]],
      trackName: '南方調車線 (194m)',
    },
    {
      from: 'SW_32',
      to: 'T_S_HOLD',
      waypoints: [
        [248.7, 645.6],
        [248.7, 690.5],
      ],
      trackName: '停留線',
    },

    { from: 'SW_15', to: 'SW_19', trackName: '15-19 連絡線' },
    { from: 'SW_19', to: 'SW_29', trackName: '2股北段' },
    {
      from: 'SW_29',
      to: 'T_N_SPUR',
      waypoints: [[319.9, 214.1]],
      trackName: '29號北側線',
    },
    { from: 'SW_29', to: 'SW_25', trackName: '2股北段' },
    { from: 'SW_25', to: 'T_2', trackName: '2股 (500m)' },
    { from: 'T_2', to: 'SW_30', trackName: '2股 (500m)' },
    {
      from: 'SW_25',
      to: 'T_1',
      waypoints: [[303.7, 298.0]],
      trackName: '1股 (340m)',
    },
    {
      from: 'T_1',
      to: 'SW_30',
      waypoints: [[303.7, 476.4]],
      trackName: '1股 (340m)',
    },
    {
      from: 'SW_30',
      to: 'SW_20',
      waypoints: [[281.7, 509.7]],
      trackName: '30-20 連絡線',
    },

    { from: 'SW_19', to: 'SW_31', trackName: '19-31 貨場連絡線' },
    { from: 'SW_31', to: 'SW_30N', trackName: '維修線連絡線' },
    { from: 'SW_30N', to: 'T_MAINT_1', trackName: '維修1股' },
    {
      from: 'SW_30N',
      to: 'T_MAINT_2',
      waypoints: [[362.4, 233.9]],
      trackName: '維修2股',
    },
    {
      from: 'SW_31',
      to: 'SW_27',
      waypoints: [[383.4, 352.1]],
      trackName: '31-27 貨場線',
    },
    { from: 'SW_27', to: 'T_CARGO_1', trackName: '貨1股' },
    {
      from: 'SW_27',
      to: 'T_CARGO_2',
      waypoints: [[405.4, 387.6]],
      trackName: '貨2股 (107m)',
    },

    // ---- 西副、7股、8股、拖上線、留置線 ----
    {
      from: 'SW_17',
      to: 'SW_21A',
      waypoints: [[193.8, 250.7]],
      trackName: '17-21A 西副北連絡線',
    },
    { from: 'SW_21A', to: 'T_W_LOOP', trackName: '西副 (441m)' },
    { from: 'T_W_LOOP', to: 'SW_18A', trackName: '西副 (441m)' },
    {
      from: 'SW_18A',
      to: 'SW_16',
      waypoints: [[193.8, 499.4]],
      trackName: '18A-16 西副南連絡線',
    },

    { from: 'SW_21A', to: 'SW_21B', trackName: '21A-21B 渡線' },
    { from: 'T_7_N', to: 'SW_21B', trackName: '7股北端端末月台 (47m)' },
    { from: 'SW_21B', to: 'SW_23A', trackName: '7股北段' },
    { from: 'SW_23A', to: 'T_7', trackName: '7股 (250m)' },
    { from: 'T_7', to: 'SW_22', trackName: '7股 (250m)' },
    { from: 'SW_23A', to: 'SW_23B', trackName: '23A-23B 渡線' },
    { from: 'T_3A_N', to: 'SW_23B', trackName: '3甲 北側線 (90.3m)' },
    { from: 'SW_23B', to: 'T_8', trackName: '8股 (208m)' },
    {
      from: 'T_8',
      to: 'SW_22',
      waypoints: [[149.7, 412.1]],
      trackName: '8股 (208m)',
    },
    { from: 'SW_22', to: 'SW_18B', trackName: '7股南段' },
    { from: 'SW_18B', to: 'SW_18A', trackName: '18A-18B 渡線' },
    { from: 'SW_18B', to: 'SW_28', trackName: '7股南段' },
    { from: 'SW_28', to: 'T_7_S', trackName: '7股南端 (59.9m)' },
    {
      from: 'SW_28',
      to: 'SW_26',
      waypoints: [[198.0, 536.8]],
      trackName: '28-26 連絡線 (116m)',
    },
    { from: 'SW_26', to: 'SW_24', trackName: '拖上線 (74.4m)' },
    {
      from: 'SW_26',
      to: 'T_STABLE',
      waypoints: [[182.1, 574.7]],
      trackName: '留置線 (74.4m)',
    },
    {
      from: 'T_STABLE',
      to: 'SW_24',
      waypoints: [[182.1, 605.6]],
      trackName: '留置線 (74.4m)',
    },
    { from: 'SW_24', to: 'T_3A_S', trackName: '3甲 拖上線南端 (18.5m)' },
  ];

  const LANDMARKS = {
    platforms: [
      {
        id: 'PF_1',
        label: '第1月台',
        pdfX1: 242.2,
        pdfY1: 328.8,
        pdfX2: 255.6,
        pdfY2: 493.0,
        zones: ['yard', 'north', 'south'],
      },
      {
        id: 'PF_2',
        label: '第2月台',
        pdfX1: 198.3,
        pdfY1: 328.8,
        pdfX2: 211.8,
        pdfY2: 493.0,
        zones: ['yard', 'north', 'south'],
      },
    ],
    crossings: [],
    buildings: [
      {
        id: 'BLD_STATION',
        label: '站房',
        pdfX: 332.7,
        pdfY: 512.0,
        w: 16,
        h: 68,
        primary: true,
        zones: ['yard', 'south'],
      },
      {
        id: 'BLD_DEPOT',
        label: '維修車庫',
        pdfX: 351.2,
        pdfY: 181.4,
        w: 33,
        h: 30,
        zones: ['north'],
      },
      {
        id: 'BLD_MAINT',
        label: '道班',
        pdfX: 333.2,
        pdfY: 449.4,
        w: 16,
        h: 29,
        zones: ['yard'],
      },
    ],
    directions: [
      {
        id: 'DIR_N',
        label: '↑ 往高雄 (北 N)',
        flippedLabel: '↓ 往高雄 (北 N)',
        pdfX: 226.8,
        pdfY: 32.0,
        zones: ['north'],
      },
      {
        id: 'DIR_S',
        label: '↓ 往屏東 (南 S)',
        flippedLabel: '↑ 往屏東 (南 S)',
        pdfX: 146.0,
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
    const padX = Math.max(24, w * 0.10);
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

(function (r) { var XY = (r.XY = r.XY || {}); XY.ACTIVE_STATION_ID = "jiuqutang"; })(typeof window !== 'undefined' ? window : globalThis);
