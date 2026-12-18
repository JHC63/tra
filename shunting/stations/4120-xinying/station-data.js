
/**
 * 新營站場站拓撲與幾何資料 — 100% 原始 AutoCAD PDF 向量精準座標版
 *
 * 座標來源：直接由 新營.pdf 內部 AutoCAD 向量線段抽取（精度 0.1 pt）
 * 原始頁框：595 × 842（原圖原生即為 上N下S、左西右東！）
 *   - 上 N 下 S：screenX = x,        screenY = y
 *   - 上 S 下 N：screenX = 595 - x,  screenY = 842 - y  (純 180° 旋轉，與疊圖 0.00mm 誤差完全吻合)
 *
 * 檢核點（直接來自 CAD 向量）：
 *   - 59 號：(139.2, 190.6) → 往「左上」為 57 號 (117.4, 183.0)
 *   - 57 號往北（上）走到底：3甲B (117.4, 146.5，35m)，絕非 2D！
 *   - 2D 位於最西側獨立線 (94.4, 146.5)，直下 139m 接 63 號 (94.7, 258.5)
 *   - 65 號位於 2C 線上 (139.7, 208.6)，緊接 59 號南方，銜接 21 → 61 連絡線
 */

(function (global) {
  const XY = (global.XY = global.XY || {});

  const CAD_W = 595;
  const CAD_H = 842;

  function toScreen(x, y, orientation = 'NS') {
    if (orientation === 'SN') {
      return { x: CAD_W - x, y: CAD_H - y };
    }
    return { x, y };
  }

  /**
   * 節點定義
   * - pdfX, pdfY: 精確 AutoCAD 軌道交會點座標（上N下S原圖座標 0..595 x 0..842）
   * - cx, cy:     轉轍器圓圈標記中心（對應原圖旁側圓圈位置，確保全站 0 重疊且不遮擋軌道交會點）
   * - zones:      所屬分區（供四區獨立顯示篩選用）
   */
  const NODES = {
    // ========================
    // 北端進出線 (往後壁 K318)
    // ========================
    N_WEST_MAIN: {
      id: 'N_WEST_MAIN',
      type: 'track',
      label: '往後壁(西正線)',
      shortLabel: '西正線(北)',
      pdfX: 211.0,
      pdfY: 62.0,
      pullout: true,
      zones: ['nw'],
    },
    N_EAST_MAIN: {
      id: 'N_EAST_MAIN',
      type: 'track',
      label: '往後壁(東正線)',
      shortLabel: '東正線(北)',
      pdfX: 233.5,
      pdfY: 62.0,
      pullout: true,
      zones: ['nw', 'ne'],
    },

    // ========================
    // 北端正線轉轍器 (11A/B, 13A/B, 15, 17, 19A, 21)
    // ========================
    SW_11A: {
      id: 'SW_11A',
      type: 'turnout',
      label: '11A',
      pdfX: 211.0,
      pdfY: 102.1,
      cx: 202.6,
      cy: 99.2,
      facing: 'N_WEST_MAIN',
      normal: 'SW_13A',
      reverse: 'SW_11B',
      pair: '11B',
      zones: ['nw'],
    },
    SW_11B: {
      id: 'SW_11B',
      type: 'turnout',
      label: '11B',
      pdfX: 233.5,
      pdfY: 122.2,
      cx: 242.0,
      cy: 124.4,
      facing: 'SW_15',
      normal: 'N_EAST_MAIN',
      reverse: 'SW_11A',
      pair: '11A',
      zones: ['nw', 'ne'],
    },
    SW_13A: {
      id: 'SW_13A',
      type: 'turnout',
      label: '13A',
      pdfX: 210.8,
      pdfY: 146.5,
      cx: 219.5,
      cy: 144.5,
      facing: 'SW_11A',
      normal: 'TRK_4',
      reverse: 'SW_13B',
      pair: '13B',
      zones: ['nw'],
    },
    SW_13B: {
      id: 'SW_13B',
      type: 'turnout',
      label: '13B',
      pdfX: 188.9,
      pdfY: 162.6,
      cx: 179.6,
      cy: 164.6,
      facing: 'SW_21',
      normal: 'TRK_2B',
      reverse: 'SW_13A',
      pair: '13A',
      zones: ['nw'],
    },
    SW_15: {
      id: 'SW_15',
      type: 'turnout',
      label: '15',
      pdfX: 233.5,
      pdfY: 155.0,
      cx: 242.1,
      cy: 151.1,
      facing: 'SW_11B',
      normal: 'SW_17',
      reverse: 'SW_19A',
      zones: ['nw', 'ne'],
    },
    SW_17: {
      id: 'SW_17',
      type: 'turnout',
      label: '17',
      pdfX: 233.5,
      pdfY: 205.3,
      cx: 242.2,
      cy: 201.5,
      facing: 'SW_15',
      normal: 'TRK_5',
      reverse: 'TRK_6',
      zones: ['nw', 'ne'],
    },
    SW_19A: {
      id: 'SW_19A',
      type: 'turnout',
      label: '19A',
      pdfX: 255.2,
      pdfY: 200.0,
      cx: 261.4,
      cy: 192.5,
      facing: 'SW_15',
      normal: 'TRK_7',
      reverse: 'SW_67',
      zones: ['ne'],
    },
    SW_21: {
      id: 'SW_21',
      type: 'turnout',
      label: '21',
      pdfX: 188.0,
      pdfY: 191.5,
      cx: 196.8,
      cy: 188.1,
      facing: 'SW_13B',
      normal: 'TRK_3',
      reverse: 'SW_61',
      zones: ['nw'],
    },

    // ========================
    // 西北側線端點 (嚴格對齊 CAD：2D 在 W1、3甲B 在 W2 接 57、2C 在 W3 接 59、2B 在 W5)
    // ========================
    TRK_2B: {
      id: 'TRK_2B',
      type: 'track',
      label: '2B 牽出線',
      shortLabel: '2B',
      pdfX: 188.9,
      pdfY: 85.0,
      bufferStop: true,
      pullout: true,
      length: '229m',
      zones: ['nw'],
    },
    TRK_2C: {
      id: 'TRK_2C',
      type: 'track',
      label: '2C 牽出線',
      shortLabel: '2C',
      pdfX: 139.2,
      pdfY: 98.0,
      bufferStop: true,
      pullout: true,
      length: '266m',
      zones: ['nw'],
    },
    TRK_3AB: {
      id: 'TRK_3AB',
      type: 'track',
      label: '3甲B (3甲A)',
      shortLabel: '3甲B',
      pdfX: 117.4,
      pdfY: 146.5,
      bufferStop: true,
      pullout: true,
      length: '35m',
      zones: ['nw'],
    },
    TRK_2D: {
      id: 'TRK_2D',
      type: 'track',
      label: '2D 側線',
      shortLabel: '2D',
      pdfX: 94.4,
      pdfY: 146.5,
      bufferStop: true,
      pullout: true,
      length: '139m',
      zones: ['nw'],
    },

    // ========================
    // 西側調車場轉轍器 (精確 CAD 座標與連通)
    // ========================
    SW_57: {
      id: 'SW_57',
      type: 'turnout',
      label: '57',
      pdfX: 117.4,
      pdfY: 183.0,
      cx: 109.0,
      cy: 180.0,
      facing: 'TRK_3AB',
      normal: 'TRK_98M',
      reverse: 'SW_59',
      zones: ['nw'],
    },
    SW_59: {
      id: 'SW_59',
      type: 'turnout',
      label: '59',
      pdfX: 139.2,
      pdfY: 190.6,
      cx: 147.8,
      cy: 194.5,
      facing: 'SW_65',
      normal: 'TRK_2C',
      reverse: 'SW_57',
      zones: ['nw'],
    },
    SW_61: {
      id: 'SW_61',
      type: 'turnout',
      label: '61',
      pdfX: 163.0,
      pdfY: 200.4,
      cx: 170.2,
      cy: 206.9,
      facing: 'SW_21',
      normal: 'SW_65',
      reverse: 'TRK_2N',
      zones: ['nw'],
    },
    SW_65: {
      id: 'SW_65',
      type: 'turnout',
      label: '65',
      pdfX: 139.7,
      pdfY: 208.6,
      cx: 130.7,
      cy: 211.3,
      facing: 'TRK_58M',
      normal: 'SW_59',
      reverse: 'SW_61',
      zones: ['nw'],
    },
    TRK_58M: {
      id: 'TRK_58M',
      type: 'track',
      label: '西1線(58m)',
      shortLabel: '58m',
      pdfX: 139.7,
      pdfY: 250.0,
      length: '58m',
      hideLabel: true,
      zones: ['nw'],
    },
    TRK_98M: {
      id: 'TRK_98M',
      type: 'track',
      label: '西2線(98m)',
      shortLabel: '98m',
      pdfX: 117.5,
      pdfY: 225.0,
      length: '98m',
      hideLabel: true,
      zones: ['nw'],
    },
    SW_63: {
      id: 'SW_63',
      type: 'turnout',
      label: '63',
      pdfX: 94.7,
      pdfY: 258.5,
      cx: 85.8,
      cy: 255.0,
      facing: 'TRK_2D',
      normal: 'TRK_88M',
      reverse: 'SW_69',
      zones: ['nw'],
    },
    SW_69: {
      id: 'SW_69',
      type: 'turnout',
      label: '69',
      pdfX: 117.6,
      pdfY: 266.4,
      cx: 125.9,
      cy: 270.2,
      facing: 'SW_71',
      normal: 'TRK_98M',
      reverse: 'SW_63',
      zones: ['nw'],
    },
    SW_71: {
      id: 'SW_71',
      type: 'turnout',
      label: '71',
      pdfX: 117.7,
      pdfY: 284.3,
      cx: 109.0,
      cy: 280.7,
      facing: 'SW_69',
      normal: 'TRK_41M',
      reverse: 'SW_77',
      zones: ['nw'],
    },
    SW_77: {
      id: 'SW_77',
      type: 'turnout',
      label: '77',
      pdfX: 139.7,
      pdfY: 292.0,
      cx: 147.8,
      cy: 295.0,
      facing: 'TRK_40M',
      normal: 'TRK_58M',
      reverse: 'SW_71',
      zones: ['nw'],
    },
    TRK_40M: {
      id: 'TRK_40M',
      type: 'track',
      label: '西1中段(40m)',
      shortLabel: '40m',
      pdfX: 139.6,
      pdfY: 336.0,
      length: '40m',
      hideLabel: true,
      zones: ['nw', 'sw'],
    },
    TRK_41M: {
      id: 'TRK_41M',
      type: 'track',
      label: '西2中段(41m)',
      shortLabel: '41m',
      pdfX: 117.8,
      pdfY: 328.0,
      length: '41m',
      hideLabel: true,
      zones: ['nw', 'sw'],
    },
    TRK_88M: {
      id: 'TRK_88M',
      type: 'track',
      label: '西3中段(88m)',
      shortLabel: '88m',
      pdfX: 94.4,
      pdfY: 315.0,
      length: '88m',
      hideLabel: true,
      zones: ['nw', 'sw'],
    },
    SW_81: {
      id: 'SW_81',
      type: 'turnout',
      label: '81',
      pdfX: 118.0,
      pdfY: 372.0,
      cx: 117.5,
      cy: 382.5,
      facing: 'SW_85',
      normal: 'TRK_88M',
      reverse: 'TRK_41M',
      zones: ['nw', 'sw'],
    },
    SW_85: {
      id: 'SW_85',
      type: 'turnout',
      label: '85',
      pdfX: 139.6,
      pdfY: 380.6,
      cx: 147.8,
      cy: 383.2,
      facing: 'SW_76B',
      normal: 'TRK_40M',
      reverse: 'SW_81',
      zones: ['nw', 'sw'],
    },
    SW_76B: {
      id: 'SW_76B',
      type: 'turnout',
      label: '76B',
      pdfX: 139.4,
      pdfY: 393.8,
      cx: 131.0,
      cy: 390.0,
      facing: 'SW_85',
      normal: 'TRK_1',
      reverse: 'SW_76A',
      pair: '76A',
      zones: ['sw'],
    },
    SW_76A: {
      id: 'SW_76A',
      type: 'turnout',
      label: '76A',
      pdfX: 163.0,
      pdfY: 401.8,
      cx: 171.8,
      cy: 404.5,
      facing: 'TRK_2S',
      normal: 'TRK_2N',
      reverse: 'SW_76B',
      pair: '76B',
      zones: ['sw'],
    },

    // ========================
    // 中央主股道 (1)~(10)
    // ========================
    TRK_1: {
      id: 'TRK_1',
      type: 'track',
      label: '(1)股',
      shortLabel: '(1)',
      pdfX: 139.6,
      pdfY: 440.0,
      length: '160m',
      zones: ['sw'],
    },
    TRK_2N: {
      id: 'TRK_2N',
      type: 'track',
      label: '(2)股北',
      shortLabel: '(2)',
      pdfX: 163.0,
      pdfY: 310.0,
      length: '207m',
      zones: ['nw', 'sw'],
    },
    TRK_2S: {
      id: 'TRK_2S',
      type: 'track',
      label: '(2)股南',
      shortLabel: '(2)',
      pdfX: 163.1,
      pdfY: 448.0,
      length: '130m',
      zones: ['sw'],
    },
    TRK_3: {
      id: 'TRK_3',
      type: 'track',
      label: '(3)西副正線',
      shortLabel: '(3)西副',
      pdfX: 188.3,
      pdfY: 360.0,
      length: '516m',
      zones: ['nw', 'sw'],
    },
    TRK_4: {
      id: 'TRK_4',
      type: 'track',
      label: '(4)西主正線',
      shortLabel: '(4)西主',
      pdfX: 211.0,
      pdfY: 360.0,
      length: '1510m',
      zones: ['nw', 'sw'],
    },
    TRK_5: {
      id: 'TRK_5',
      type: 'track',
      label: '(5)東主正線',
      shortLabel: '(5)東主',
      pdfX: 249.0,
      pdfY: 360.0,
      length: '1509m',
      zones: ['ne', 'se'],
    },
    TRK_6: {
      id: 'TRK_6',
      type: 'track',
      label: '(6)東副正線',
      shortLabel: '(6)東副',
      pdfX: 272.5,
      pdfY: 360.0,
      length: '617m',
      zones: ['ne', 'se'],
    },
    TRK_7: {
      id: 'TRK_7',
      type: 'track',
      label: '(7)股',
      shortLabel: '(7)',
      pdfX: 315.4,
      pdfY: 365.0,
      length: '591m',
      zones: ['ne', 'se'],
    },
    TRK_8: {
      id: 'TRK_8',
      type: 'track',
      label: '(8)股',
      shortLabel: '(8)',
      pdfX: 338.2,
      pdfY: 365.0,
      length: '441m',
      zones: ['ne', 'se'],
    },
    TRK_9: {
      id: 'TRK_9',
      type: 'track',
      label: '(9)股',
      shortLabel: '(9)',
      pdfX: 362.2,
      pdfY: 365.0,
      length: '406m',
      zones: ['ne', 'se'],
    },
    TRK_10: {
      id: 'TRK_10',
      type: 'track',
      label: '(10)股',
      shortLabel: '(10)',
      pdfX: 395.5,
      pdfY: 365.0,
      zones: ['ne', 'se'],
    },

    // ========================
    // 東北區轉轍器與側線 (精確 CAD：67→2A、73→北軍用月台、75→(8)、79→(9)、87→3乙A/(10)、91→車庫)
    // ========================
    SW_67: {
      id: 'SW_67',
      type: 'turnout',
      label: '67',
      pdfX: 302.5,
      pdfY: 247.4,
      cx: 301.3,
      cy: 256.7,
      facing: 'SW_73',
      normal: 'SW_19A',
      reverse: 'TRK_2A',
      zones: ['ne'],
    },
    TRK_2A: {
      id: 'TRK_2A',
      type: 'track',
      label: '2A 牽出線',
      shortLabel: '2A',
      pdfX: 302.5,
      pdfY: 145.0,
      bufferStop: true,
      pullout: true,
      length: '80m',
      zones: ['ne'],
    },
    SW_73: {
      id: 'SW_73',
      type: 'turnout',
      label: '73',
      pdfX: 326.8,
      pdfY: 258.0,
      cx: 325.1,
      cy: 266.9,
      facing: 'SW_75',
      normal: 'SW_67',
      reverse: 'TRK_MIL_N',
      zones: ['ne'],
    },
    TRK_MIL_N: {
      id: 'TRK_MIL_N',
      type: 'track',
      label: '軍用月台(北)',
      shortLabel: '北軍月',
      pdfX: 326.8,
      pdfY: 145.0,
      bufferStop: true,
      pullout: true,
      length: '183m',
      zones: ['ne'],
    },
    SW_75: {
      id: 'SW_75',
      type: 'turnout',
      label: '75',
      pdfX: 338.0,
      pdfY: 263.3,
      cx: 339.4,
      cy: 254.4,
      facing: 'SW_73',
      normal: 'SW_79',
      reverse: 'TRK_8',
      zones: ['ne'],
    },
    SW_79: {
      id: 'SW_79',
      type: 'turnout',
      label: '79',
      pdfX: 361.9,
      pdfY: 273.7,
      cx: 363.4,
      cy: 264.9,
      facing: 'SW_75',
      normal: 'SW_87',
      reverse: 'TRK_9',
      zones: ['ne'],
    },
    SW_87: {
      id: 'SW_87',
      type: 'turnout',
      label: '87',
      pdfX: 395.5,
      pdfY: 287.8,
      cx: 399.0,
      cy: 299.0,
      facing: 'TRK_10',
      normal: 'TRK_3BA',
      reverse: 'SW_79',
      zones: ['ne'],
    },
    TRK_3BA: {
      id: 'TRK_3BA',
      type: 'track',
      label: '3乙A 側線',
      shortLabel: '3乙A',
      pdfX: 395.5,
      pdfY: 229.8,
      bufferStop: true,
      pullout: true,
      length: '83m',
      zones: ['ne'],
    },
    SW_91: {
      id: 'SW_91',
      type: 'turnout',
      label: '91',
      pdfX: 395.4,
      pdfY: 442.3,
      cx: 403.9,
      cy: 451.3,
      facing: 'SW_90',
      normal: 'TRK_10',
      reverse: 'TRK_SHED',
      zones: ['ne', 'se'],
    },
    TRK_SHED: {
      id: 'TRK_SHED',
      type: 'track',
      label: '車庫/版式軌道',
      shortLabel: '車庫',
      pdfX: 425.0,
      pdfY: 355.4,
      bufferStop: true,
      zones: ['ne'],
    },

    // ========================
    // 西南區南端 (精確 CAD：60→58→台糖支線/36→30B→78→2E/汽A汽B)
    // ========================
    SW_60: {
      id: 'SW_60',
      type: 'turnout',
      label: '60',
      pdfX: 163.3,
      pdfY: 491.4,
      cx: 171.8,
      cy: 493.5,
      facing: 'SW_58',
      normal: 'TRK_2S',
      reverse: 'TRK_1',
      zones: ['sw'],
    },
    SW_58: {
      id: 'SW_58',
      type: 'turnout',
      label: '58',
      pdfX: 163.1,
      pdfY: 515.3,
      cx: 171.8,
      cy: 511.0,
      facing: 'SW_60',
      normal: 'TRK_TSC',
      reverse: 'SW_36',
      zones: ['sw'],
      specialWarning: '台糖支線 1067 及 762 軌共用道岔！嚴密確認軌距導向與開通方向。',
    },
    TRK_TSC: {
      id: 'TRK_TSC',
      type: 'track',
      label: '台糖支線',
      shortLabel: '台糖線',
      pdfX: 163.1,
      pdfY: 635.0,
      zones: ['sw'],
    },
    SW_36: {
      id: 'SW_36',
      type: 'turnout',
      label: '36',
      pdfX: 209.5,
      pdfY: 527.8,
      cx: 215.8,
      cy: 522.4,
      facing: 'SW_30B',
      normal: 'TRK_3',
      reverse: 'SW_58',
      zones: ['sw'],
    },
    SW_30B: {
      id: 'SW_30B',
      type: 'turnout',
      label: '30B',
      pdfX: 216.2,
      pdfY: 534.7,
      cx: 208.5,
      cy: 539.5,
      facing: 'SW_36',
      normal: 'SW_78',
      reverse: 'SW_30A',
      pair: '30A',
      zones: ['sw'],
    },
    SW_78: {
      id: 'SW_78',
      type: 'turnout',
      label: '78',
      pdfX: 242.3,
      pdfY: 558.2,
      cx: 233.5,
      cy: 562.5,
      facing: 'SW_30B',
      normal: 'TRK_2E',
      reverse: 'TRK_MIL_S',
      zones: ['sw', 'se'],
    },
    TRK_2E: {
      id: 'TRK_2E',
      type: 'track',
      label: '2E 牽出線',
      shortLabel: '2E',
      pdfX: 346.9,
      pdfY: 654.0,
      bufferStop: true,
      pullout: true,
      length: '120m',
      zones: ['sw', 'se'],
    },
    TRK_MIL_S: {
      id: 'TRK_MIL_S',
      type: 'track',
      label: '軍用月台(汽A/汽B)',
      shortLabel: '汽A/B',
      pdfX: 294.6,
      pdfY: 640.2,
      bufferStop: true,
      length: '103m',
      zones: ['sw', 'se'],
    },

    // ========================
    // 東南區南端 (精確 CAD：30A, 22B/22A, 26, 18B/18A, 52, 20, 90, 2F, 12B/12A)
    // ========================
    SW_30A: {
      id: 'SW_30A',
      type: 'turnout',
      label: '30A',
      pdfX: 254.8,
      pdfY: 537.0,
      cx: 263.5,
      cy: 534.5,
      facing: 'SW_22B',
      normal: 'TRK_4',
      reverse: 'SW_30B',
      pair: '30B',
      zones: ['sw', 'se'],
    },
    SW_22B: {
      id: 'SW_22B',
      type: 'turnout',
      label: '22B',
      pdfX: 264.1,
      pdfY: 545.9,
      cx: 257.2,
      cy: 552.0,
      facing: 'SW_30A',
      normal: 'SW_12A',
      reverse: 'SW_22A',
      pair: '22A',
      zones: ['sw', 'se'],
    },
    SW_22A: {
      id: 'SW_22A',
      type: 'turnout',
      label: '22A',
      pdfX: 304.2,
      pdfY: 548.6,
      cx: 300.5,
      cy: 557.5,
      facing: 'SW_18A',
      normal: 'TRK_5',
      reverse: 'SW_22B',
      pair: '22B',
      zones: ['se'],
    },
    SW_26: {
      id: 'SW_26',
      type: 'turnout',
      label: '26',
      pdfX: 315.6,
      pdfY: 513.2,
      cx: 323.7,
      cy: 516.1,
      facing: 'SW_18B',
      normal: 'TRK_7',
      reverse: 'TRK_6',
      zones: ['se'],
    },
    SW_18B: {
      id: 'SW_18B',
      type: 'turnout',
      label: '18B',
      pdfX: 315.1,
      pdfY: 526.7,
      cx: 306.9,
      cy: 523.9,
      facing: 'SW_26',
      normal: 'SW_18A',
      reverse: 'SW_20',
      pair: '18A',
      zones: ['se'],
    },
    SW_18A: {
      id: 'SW_18A',
      type: 'turnout',
      label: '18A',
      pdfX: 315.7,
      pdfY: 559.3,
      cx: 311.5,
      cy: 568.5,
      facing: 'SW_12B',
      normal: 'SW_22A',
      reverse: 'SW_18B',
      pair: '18B',
      zones: ['se'],
    },
    SW_52: {
      id: 'SW_52',
      type: 'turnout',
      label: '52',
      pdfX: 362.6,
      pdfY: 522.4,
      cx: 370.7,
      cy: 525.1,
      facing: 'SW_20',
      normal: 'TRK_9',
      reverse: 'TRK_8',
      zones: ['se'],
    },
    SW_20: {
      id: 'SW_20',
      type: 'turnout',
      label: '20',
      pdfX: 362.6,
      pdfY: 572.4,
      cx: 369.7,
      cy: 567.6,
      facing: 'SW_90',
      normal: 'SW_52',
      reverse: 'SW_18B',
      zones: ['se'],
    },
    SW_90: {
      id: 'SW_90',
      type: 'turnout',
      label: '90',
      pdfX: 378.5,
      pdfY: 587.5,
      cx: 388.5,
      cy: 581.5,
      facing: 'TRK_2F',
      normal: 'SW_20',
      reverse: 'SW_91',
      zones: ['se'],
    },
    TRK_2F: {
      id: 'TRK_2F',
      type: 'track',
      label: '2F 牽出線',
      shortLabel: '2F',
      pdfX: 411.1,
      pdfY: 596.6,
      bufferStop: true,
      pullout: true,
      zones: ['se'],
    },
    SW_12B: {
      id: 'SW_12B',
      type: 'turnout',
      label: '12B',
      pdfX: 415.7,
      pdfY: 623.0,
      cx: 415.5,
      cy: 613.7,
      facing: 'SW_18A',
      normal: 'S_EAST_MAIN',
      reverse: 'SW_12A',
      pair: '12A',
      zones: ['se'],
    },
    SW_12A: {
      id: 'SW_12A',
      type: 'turnout',
      label: '12A',
      pdfX: 430.9,
      pdfY: 651.4,
      cx: 430.5,
      cy: 659.9,
      facing: 'S_WEST_MAIN',
      normal: 'SW_22B',
      reverse: 'SW_12B',
      pair: '12B',
      zones: ['se'],
    },
    S_EAST_MAIN: {
      id: 'S_EAST_MAIN',
      type: 'track',
      label: '往林鳳營(東正線)',
      shortLabel: '東正線(南)',
      pdfX: 477.7,
      pdfY: 640.8,
      pullout: true,
      zones: ['se'],
    },
    S_WEST_MAIN: {
      id: 'S_WEST_MAIN',
      type: 'track',
      label: '往林鳳營(西正線)',
      shortLabel: '西正線(南)',
      pdfX: 472.7,
      pdfY: 664.1,
      pullout: true,
      zones: ['se'],
    },
  };

  /**
   * 線段定義（所有 waypoints 皆直接取自 AutoCAD 向量折點！）
   */
  const EDGES = [
    // ---- 北端主正線 & 11A/B, 13A/B, 15, 17, 19A, 21 ----
    { from: 'N_WEST_MAIN', to: 'SW_11A', trackName: '(4)西主正線', mainLine: true },
    { from: 'N_EAST_MAIN', to: 'SW_11B', trackName: '(5)東主正線', mainLine: true },
    { from: 'SW_11A', to: 'SW_11B', trackName: '11A-11B渡線' },
    { from: 'SW_11A', to: 'SW_13A', trackName: '(4)西主正線', mainLine: true, crossing: '東山路平交道' },
    { from: 'SW_11B', to: 'SW_15', trackName: '(5)東主正線', mainLine: true, crossing: '東山路平交道' },
    { from: 'SW_13A', to: 'SW_13B', trackName: '13A-13B渡線' },
    { from: 'TRK_2B', to: 'SW_13B', trackName: '2B牽出線', length: '229m', crossing: '東山路平交道' },
    { from: 'SW_13A', to: 'TRK_4', trackName: '(4)西主正線', mainLine: true },
    { from: 'SW_13B', to: 'SW_21', trackName: '(3)西副正線' },
    { from: 'SW_15', to: 'SW_17', trackName: '(5)東主正線', mainLine: true },
    { from: 'SW_15', to: 'SW_19A', trackName: '15-19A連絡線' },
    { from: 'SW_17', to: 'TRK_5', trackName: '(5)東主正線', mainLine: true, waypoints: [[233.9, 250.0], [249.4, 282.6]] },
    { from: 'SW_17', to: 'TRK_6', trackName: '(6)東副正線', waypoints: [[272.8, 286.1]] },
    { from: 'SW_19A', to: 'TRK_7', trackName: '(7)股道', waypoints: [[315.6, 323.9]] },
    { from: 'SW_19A', to: 'SW_67', trackName: '東調車梯線', waypoints: [[291.5, 225.2]] },
    { from: 'SW_21', to: 'TRK_3', trackName: '(3)西副正線' },
    { from: 'SW_21', to: 'SW_61', trackName: '21-61連絡線' },

    // ---- 東北調車群 (67, 73, 75, 79, 87, 91) ----
    { from: 'TRK_2A', to: 'SW_67', trackName: '2A牽出線', length: '80m' },
    { from: 'SW_67', to: 'SW_73', trackName: '東調車梯線' },
    { from: 'TRK_MIL_N', to: 'SW_73', trackName: '軍用月台(北)', length: '183m' },
    { from: 'SW_73', to: 'SW_75', trackName: '東調車梯線' },
    { from: 'SW_75', to: 'TRK_8', trackName: '(8)股道' },
    { from: 'SW_75', to: 'SW_79', trackName: '東調車梯線' },
    { from: 'SW_79', to: 'TRK_9', trackName: '(9)股道' },
    { from: 'SW_79', to: 'SW_87', trackName: '東調車梯線' },
    { from: 'TRK_3BA', to: 'SW_87', trackName: '3乙A側線', length: '83m' },
    { from: 'SW_87', to: 'TRK_10', trackName: '(10)股道' },
    { from: 'TRK_10', to: 'SW_91', trackName: '(10)股道' },
    { from: 'SW_91', to: 'TRK_SHED', trackName: '車庫/版式軌道', waypoints: [[425.0, 420.4]] },

    // ---- 西側調車群 (精確 CAD：2D→63、3甲B→57→69、2C→59→65→77、61→65 & 61→(2)) ----
    { from: 'TRK_2D', to: 'SW_63', trackName: '2D側線', length: '139m' },
    { from: 'TRK_3AB', to: 'SW_57', trackName: '3甲B側線', length: '35m' },
    { from: 'SW_57', to: 'TRK_98M', trackName: '西2線(98m)', length: '98m' },
    { from: 'SW_59', to: 'SW_57', trackName: '59-57連絡線' },
    { from: 'TRK_2C', to: 'SW_59', trackName: '2C牽出線', length: '266m', crossing: '東山路平交道' },
    { from: 'SW_59', to: 'SW_65', trackName: '59-65區間' },
    { from: 'SW_61', to: 'SW_65', trackName: '61-65連絡線' },
    { from: 'SW_61', to: 'TRK_2N', trackName: '(2)股北段', length: '207m' },
    { from: 'SW_65', to: 'TRK_58M', trackName: '西1線(58m)', length: '58m' },
    { from: 'TRK_58M', to: 'SW_77', trackName: '西1線(58m)' },
    { from: 'TRK_98M', to: 'SW_69', trackName: '西2線(98m)' },
    { from: 'SW_63', to: 'SW_69', trackName: '63-69連絡線' },
    { from: 'SW_63', to: 'TRK_88M', trackName: '西3中段(88m)', length: '88m' },
    { from: 'SW_69', to: 'SW_71', trackName: '69-71區間' },
    { from: 'SW_71', to: 'SW_77', trackName: '71-77連絡線' },
    { from: 'SW_71', to: 'TRK_41M', trackName: '西2中段(41m)', length: '41m' },
    { from: 'SW_77', to: 'TRK_40M', trackName: '西1中段(40m)', length: '40m' },
    { from: 'TRK_40M', to: 'SW_85', trackName: '西1中段(40m)' },
    { from: 'TRK_41M', to: 'SW_81', trackName: '西2中段(41m)' },
    { from: 'TRK_88M', to: 'SW_81', trackName: '西3中段(88m)', waypoints: [[94.1, 362.8]] },
    { from: 'SW_81', to: 'SW_85', trackName: '81-85連絡線' },
    { from: 'SW_85', to: 'SW_76B', trackName: '85-76B區間' },
    { from: 'SW_76B', to: 'SW_76A', trackName: '76A-76B渡線' },
    { from: 'SW_76B', to: 'TRK_1', trackName: '(1)股道', length: '160m' },
    { from: 'TRK_2N', to: 'SW_76A', trackName: '(2)股北段' },
    { from: 'SW_76A', to: 'TRK_2S', trackName: '(2)股南段', length: '130m' },

    // ---- 南端西側 (60, 58, 台糖, 36, 30B, 78, 2E, 南軍用月台) ----
    { from: 'TRK_1', to: 'SW_60', trackName: '(1)股道', waypoints: [[139.8, 483.2]] },
    { from: 'TRK_2S', to: 'SW_60', trackName: '(2)股南段' },
    { from: 'SW_60', to: 'SW_58', trackName: '60-58區間' },
    { from: 'SW_58', to: 'TRK_TSC', trackName: '台糖支線(1067/762共用)' },
    { from: 'SW_58', to: 'SW_36', trackName: '58-36連絡線' },
    { from: 'TRK_3', to: 'SW_36', trackName: '(3)西副正線', length: '516m', waypoints: [[188.6, 508.4]] },
    { from: 'SW_36', to: 'SW_30B', trackName: '(3)西副正線' },
    { from: 'SW_30B', to: 'SW_30A', trackName: '30A-30B渡線' },
    { from: 'SW_30B', to: 'SW_78', trackName: '30B-78區間' },
    { from: 'SW_78', to: 'TRK_2E', trackName: '2E牽出線', length: '120m' },
    { from: 'SW_78', to: 'TRK_MIL_S', trackName: '軍用月台(汽A/汽B)', length: '103m', waypoints: [[242.6, 589.7]] },

    // ---- 南端正線與東側 (30A, 22B/A, 26, 18B/A, 52, 20, 90, 2F, 12B/A) ----
    { from: 'TRK_4', to: 'SW_30A', trackName: '(4)西主正線', mainLine: true, length: '1510m', waypoints: [[211.6, 496.7]] },
    { from: 'SW_30A', to: 'SW_22B', trackName: '(4)西主正線', mainLine: true },
    { from: 'SW_22B', to: 'SW_22A', trackName: '22A-22B渡線' },
    { from: 'SW_22B', to: 'SW_12A', trackName: '(4)西主正線', mainLine: true, crossing: '新營南方平交道 (半封)', waypoints: [[355.6, 628.9]] },
    { from: 'TRK_5', to: 'SW_22A', trackName: '(5)東主正線', mainLine: true, length: '1509m', waypoints: [[249.4, 496.9]] },
    { from: 'SW_22A', to: 'SW_18A', trackName: '(5)東主正線', mainLine: true },
    { from: 'SW_18A', to: 'SW_12B', trackName: '(5)東主正線', mainLine: true, crossing: '新營南方平交道 (半封)', waypoints: [[368.5, 608.6]] },
    { from: 'TRK_6', to: 'SW_26', trackName: '(6)東副正線', length: '617m', waypoints: [[272.8, 472.1]] },
    { from: 'TRK_7', to: 'SW_26', trackName: '(7)股道', length: '591m' },
    { from: 'SW_26', to: 'SW_18B', trackName: '(7)股道' },
    { from: 'SW_18B', to: 'SW_18A', trackName: '18B-18A連絡線' },
    { from: 'SW_18B', to: 'SW_20', trackName: '18B-20連絡線' },
    { from: 'TRK_8', to: 'SW_52', trackName: '(8)股道', length: '441m', waypoints: [[338.6, 499.2]] },
    { from: 'TRK_9', to: 'SW_52', trackName: '(9)股道', length: '406m' },
    { from: 'SW_52', to: 'SW_20', trackName: '52-20區間', length: '44m' },
    { from: 'SW_20', to: 'SW_90', trackName: '20-90區間', length: '41m' },
    { from: 'SW_91', to: 'SW_90', trackName: '(10)股道', waypoints: [[395.4, 516.1]] },
    { from: 'SW_90', to: 'TRK_2F', trackName: '2F牽出線' },
    { from: 'SW_12B', to: 'SW_12A', trackName: '12A-12B渡線' },
    { from: 'SW_12B', to: 'S_EAST_MAIN', trackName: '(5)東主正線', mainLine: true },
    { from: 'SW_12A', to: 'S_WEST_MAIN', trackName: '(4)西主正線', mainLine: true },
  ];

  const LANDMARKS = {
    platforms: [
      { id: 'PLAT_1', label: '第一月台', pdfX1: 220.3, pdfY1: 317.0, pdfX2: 239.5, pdfY2: 432.7, zones: ['nw', 'sw', 'ne', 'se'] },
      { id: 'PLAT_2', label: '第二月台', pdfX1: 283.4, pdfY1: 320.5, pdfX2: 302.3, pdfY2: 418.0, zones: ['ne', 'se'] },
    ],
    crossings: [
      {
        id: 'XING_N',
        label: '東山路平交道',
        pdfX1: 129.7,
        pdfY1: 130.0,
        pdfX2: 247.0,
        pdfY2: 130.0,
        labelPdfX: 98.0,
        labelPdfY: 130.0,
        zones: ['nw'],
      },
      {
        id: 'XING_S',
        label: '新營南方平交道',
        pdfX1: 400.8,
        pdfY1: 585.0,
        pdfX2: 383.5,
        pdfY2: 647.0,
        labelPdfX: 374.0,
        labelPdfY: 660.0,
        zones: ['se'],
      },
    ],
    buildings: [
      { id: 'BLD_STATION', label: '新營車站', pdfX: 81.0, pdfY: 425.0, w: 27, h: 52, primary: true, zones: ['sw'] },
      { id: 'BLD_OFFICE', label: '工務分駐所', pdfX: 420.0, pdfY: 243.0, w: 20, h: 30, zones: ['ne'] },
    ],
    directions: [
      { id: 'DIR_N', label: '↑ 往後壁 (北 N)', flippedLabel: '↓ 往後壁 (北 N)', pdfX: 222.0, pdfY: 44.0, zones: ['nw', 'ne'] },
      { id: 'DIR_S', label: '↓ 往林鳳營 (南 S)', flippedLabel: '↑ 往林鳳營 (南 S)', pdfX: 492.0, pdfY: 656.0, zones: ['se'] },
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
    const padX = Math.max(22, w * 0.1);
    const padY = Math.max(22, h * 0.08);
    return {
      x: minX - padX,
      y: minY - padY,
      w: w + padX * 2,
      h: h + padY * 2,
    };
  }

  XY.CAD_W = CAD_W;
  XY.CAD_H = CAD_H;
  XY.toScreen = toScreen;
  XY.NODES = NODES;
  XY.EDGES = EDGES;
  XY.LANDMARKS = LANDMARKS;
  XY.isNodeInZone = isNodeInZone;
  XY.isEdgeInZone = isEdgeInZone;
  XY.getZoneViewBox = getZoneViewBox;
})(typeof window !== 'undefined' ? window : globalThis);


(function (root) {
  var XY = (root.XY = root.XY || {});
  XY.ACTIVE_STATION_ID = "xinying";
  XY.STATION_META = XY.STATION_META || {"name":"新營站","northDirLabel":"往北（後壁方向）","southDirLabel":"往南（林鳳營方向）","sideHintNS":"左:西(車站) 右:東","sideHintSN":"左:東 右:西(車站)"};
  XY.ZONES = [{"id":"all","label":"全站"},{"id":"nw","label":"西北"},{"id":"ne","label":"東北"},{"id":"sw","label":"西南"},{"id":"se","label":"東南"}];
  // 統一微調上下留白，避免全螢幕浮動頂欄與底部膠囊遮住南北端箭頭
    XY.getZoneViewBox = function (zoneId, orientation) {
      orientation = orientation || 'NS';
      var minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
      function include(px, py) {
        var p = XY.toScreen(px, py, orientation);
        if (p.x < minX) minX = p.x;
        if (p.x > maxX) maxX = p.x;
        if (p.y < minY) minY = p.y;
        if (p.y > maxY) maxY = p.y;
      }
      Object.values(XY.NODES).forEach(function (n) {
        if (XY.isNodeInZone(n, zoneId)) {
          include(n.pdfX, n.pdfY);
          if (n.cx != null) include(n.cx, n.cy);
        }
      });
      XY.LANDMARKS.directions.forEach(function (d) {
        if (zoneId === 'all' || d.zones.includes(zoneId)) include(d.pdfX, d.pdfY);
      });
      XY.LANDMARKS.buildings.forEach(function (b) {
        if (zoneId === 'all' || b.zones.includes(zoneId)) {
          include(b.pdfX - b.w / 2, b.pdfY);
          include(b.pdfX + b.w / 2, b.pdfY);
        }
      });
      var w = Math.max(120, maxX - minX);
      var h = Math.max(140, maxY - minY);
      var padX = Math.max(22, w * 0.09);
      var padY = Math.max(46, h * 0.085);
      return { x: minX - padX, y: minY - padY, w: w + padX * 2, h: h + padY * 2 };
    };
})(typeof window !== 'undefined' ? window : globalThis);
