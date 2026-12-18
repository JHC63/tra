
/**
 * 永康站場站拓撲與幾何資料 — 100% 原始 AutoCAD PDF 向量精準座標版
 *
 * 座標來源：直接由 永康.pdf (107年7月更新版) 內部 AutoCAD 向量線段抽取（精度 0.1 pt）
 * 原始頁框：595 × 842（原圖原生即為 上N下S、左西右東！）
 *   - 上 N 下 S：screenX = x,        screenY = y     （左:西 調車場／右:東 永康車站）
 *   - 上 S 下 N：screenX = 595 - x,  screenY = 842 - y （純 180° 旋轉，與疊圖 0.00mm 誤差完全吻合）
 *
 * 全站規模：
 *   - 轉轍器總數：22 座（北端 11 座：11A/B, 13, 15A/B, 17, 19, 21, 23, 25, 27；
 *                       南端 11 座：12A/B, 14, 16, 18, 20A/B, 22, 24, 26, 32）
 *   - 重要平交道：四維路平交道 (K351+801.50)，橫跨 (1)東主正線、(2)西主正線、統一支線(停用)
 *   - 停用支線警示：21號北向往中國石油公司支線(已不使用)、32號南向往統一支線(已不使用)
 */

(function (global) {
  const XY = (global.XY = global.XY || {});

  const CAD_W = 595;
  const CAD_H = 842;

  const STATION_META = {
    name: '永康站',
    northDirLabel: '往北（新市方向）',
    southDirLabel: '往南（台南方向）',
    sideHintNS: '左:西 右:東(車站)',
    sideHintSN: '左:東(車站) 右:西',
  };

  function toScreen(x, y, orientation = 'NS') {
    if (orientation === 'SN') {
      return { x: CAD_W - x, y: CAD_H - y };
    }
    return { x, y };
  }

  /**
   * 節點定義
   * - pdfX, pdfY: 精確 AutoCAD 軌道交會點座標（上N下S原圖座標 0..595 x 0..842）
   * - cx, cy:     轉轍器圓圈標記中心（對應原圖旁側圓圈位置，全站最小中心距 18.6 pt，0 重疊）
   * - zones:      所屬分區（north / south / yard，供上方分區獨立隔離顯示）
   */
  const NODES = {
    // ========================
    // 北端進出線 (往新市)
    // ========================
    N_EAST_MAIN: {
      id: 'N_EAST_MAIN',
      type: 'track',
      label: '往新市(東正線)',
      shortLabel: '東正線(北)',
      pdfX: 311.8,
      pdfY: 45.0,
      pullout: true,
      zones: ['north'],
    },
    N_WEST_MAIN: {
      id: 'N_WEST_MAIN',
      type: 'track',
      label: '往新市(西正線)',
      shortLabel: '西正線(北)',
      pdfX: 283.0,
      pdfY: 43.7,
      pullout: true,
      zones: ['north'],
    },

    // ========================
    // 北端轉轍器群 (11A/B, 13, 15A/B, 17, 19, 21, 23, 25, 27)
    // ========================
    SW_11A: {
      id: 'SW_11A',
      type: 'turnout',
      label: '11A',
      pdfX: 311.9,
      pdfY: 86.6,
      cx: 323.0,
      cy: 82.9,
      facing: 'N_EAST_MAIN',
      normal: 'TRK_1',
      reverse: 'SW_11B',
      pair: '11B',
      zones: ['north'],
    },
    SW_11B: {
      id: 'SW_11B',
      type: 'turnout',
      label: '11B',
      pdfX: 283.3,
      pdfY: 117.2,
      cx: 272.3,
      cy: 120.8,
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
      pdfX: 283.4,
      pdfY: 138.9,
      cx: 294.2,
      cy: 136.1,
      facing: 'SW_11B',
      normal: 'TRK_2',
      reverse: 'SW_15A',
      zones: ['north'],
    },
    SW_15A: {
      id: 'SW_15A',
      type: 'turnout',
      label: '15A',
      pdfX: 243.6,
      pdfY: 182.9,
      cx: 254.9,
      cy: 179.2,
      facing: 'SW_13',
      normal: 'TRK_3',
      reverse: 'SW_15B',
      pair: '15B',
      zones: ['north', 'yard'],
    },
    SW_15B: {
      id: 'SW_15B',
      type: 'turnout',
      label: '15B',
      pdfX: 213.4,
      pdfY: 200.6,
      cx: 203.1,
      cy: 203.3,
      facing: 'SW_17',
      normal: 'TRK_2A',
      reverse: 'SW_15A',
      pair: '15A',
      zones: ['north', 'yard'],
    },
    SW_17: {
      id: 'SW_17',
      type: 'turnout',
      label: '17',
      pdfX: 213.5,
      pdfY: 214.0,
      cx: 224.8,
      cy: 211.0,
      facing: 'SW_15B',
      normal: 'TRK_4',
      reverse: 'SW_19',
      zones: ['north', 'yard'],
    },
    SW_19: {
      id: 'SW_19',
      type: 'turnout',
      label: '19',
      pdfX: 182.0,
      pdfY: 248.4,
      cx: 193.3,
      cy: 245.7,
      facing: 'SW_17',
      normal: 'TRK_5',
      reverse: 'SW_21',
      zones: ['north', 'yard'],
    },
    SW_21: {
      id: 'SW_21',
      type: 'turnout',
      label: '21',
      pdfX: 144.0,
      pdfY: 271.4,
      cx: 133.3,
      cy: 275.2,
      facing: 'SW_23',
      normal: 'TRK_CPC',
      reverse: 'SW_19',
      specialWarning: '21號直向（往北）為中國石油公司支線（已不使用），務必確認往側線開通，嚴禁誤入停用支線！',
      zones: ['north', 'yard'],
    },
    SW_23: {
      id: 'SW_23',
      type: 'turnout',
      label: '23',
      pdfX: 144.1,
      pdfY: 286.2,
      cx: 155.3,
      cy: 283.9,
      facing: 'SW_21',
      normal: 'TRK_6',
      reverse: 'SW_25',
      zones: ['north', 'yard'],
    },
    SW_25: {
      id: 'SW_25',
      type: 'turnout',
      label: '25',
      pdfX: 112.7,
      pdfY: 304.1,
      cx: 112.2,
      cy: 292.0,
      facing: 'SW_23',
      normal: 'SW_27',
      reverse: 'TRK_7',
      zones: ['north', 'yard'],
    },
    SW_27: {
      id: 'SW_27',
      type: 'turnout',
      label: '27',
      pdfX: 82.4,
      pdfY: 321.3,
      cx: 82.1,
      cy: 308.8,
      facing: 'SW_25',
      normal: 'TRK_135M',
      reverse: 'TRK_MIL',
      zones: ['north', 'yard'],
    },

    // ========================
    // 北端側線端點 (2A牽出線、中油停用支線)
    // ========================
    TRK_2A: {
      id: 'TRK_2A',
      type: 'track',
      label: '2A 牽出線',
      shortLabel: '2A',
      pdfX: 213.4,
      pdfY: 156.8,
      bufferStop: true,
      pullout: true,
      length: '45m',
      zones: ['north', 'yard'],
    },
    TRK_CPC: {
      id: 'TRK_CPC',
      type: 'track',
      label: '中油支線(已不使用)',
      shortLabel: '中油(停用)',
      pdfX: 144.0,
      pdfY: 226.0,
      bufferStop: true,
      zones: ['north', 'yard'],
    },

    // ========================
    // 站場中央股道節點 ((1)~(7)、軍用月台 A汽、135m 西側環線)
    // ========================
    TRK_1: {
      id: 'TRK_1',
      type: 'track',
      label: '(1) 東主正線',
      shortLabel: '(1)東主正線',
      pdfX: 324.0,
      pdfY: 365.0,
      length: '788m',
      zones: ['north', 'south'],
    },
    TRK_2: {
      id: 'TRK_2',
      type: 'track',
      label: '(2) 西主正線',
      shortLabel: '(2)西主正線',
      pdfX: 295.2,
      pdfY: 418.0,
      length: '691m',
      zones: ['north', 'south'],
    },
    TRK_3: {
      id: 'TRK_3',
      type: 'track',
      label: '(3) 股道',
      shortLabel: '(3)',
      pdfX: 244.0,
      pdfY: 392.0,
      length: '603m',
      zones: ['north', 'south', 'yard'],
    },
    TRK_4: {
      id: 'TRK_4',
      type: 'track',
      label: '(4) 股道',
      shortLabel: '(4)',
      pdfX: 213.8,
      pdfY: 392.0,
      length: '440m',
      zones: ['north', 'south', 'yard'],
    },
    TRK_5: {
      id: 'TRK_5',
      type: 'track',
      label: '(5) 股道',
      shortLabel: '(5)',
      pdfX: 182.5,
      pdfY: 392.0,
      length: '390m',
      zones: ['north', 'south', 'yard'],
    },
    TRK_6: {
      id: 'TRK_6',
      type: 'track',
      label: '(6) 股道',
      shortLabel: '(6)',
      pdfX: 144.4,
      pdfY: 370.0,
      length: '218m',
      zones: ['north', 'south', 'yard'],
    },
    TRK_7: {
      id: 'TRK_7',
      type: 'track',
      label: '(7) 股道',
      shortLabel: '(7)',
      pdfX: 113.1,
      pdfY: 370.0,
      length: '190m',
      zones: ['north', 'south', 'yard'],
    },
    TRK_MIL: {
      id: 'TRK_MIL',
      type: 'track',
      label: '軍用月台 (A汽)',
      shortLabel: '軍用月台',
      pdfX: 83.2,
      pdfY: 407.9,
      bufferStop: true,
      length: '74m',
      zones: ['north', 'yard'],
    },
    TRK_135M: {
      id: 'TRK_135M',
      type: 'track',
      label: '西側環線 (135m)',
      shortLabel: '135m線',
      pdfX: 51.9,
      pdfY: 378.0,
      length: '135m',
      zones: ['north', 'south', 'yard'],
    },

    // ========================
    // 南端轉轍器群 (26, 24, 22, 20B/A, 18, 32, 16, 14, 12B/A)
    // ========================
    SW_26: {
      id: 'SW_26',
      type: 'turnout',
      label: '26',
      pdfX: 144.7,
      pdfY: 440.0,
      cx: 155.3,
      cy: 443.1,
      facing: 'SW_24',
      normal: 'TRK_6',
      reverse: 'TRK_7',
      zones: ['south', 'yard'],
    },
    SW_24: {
      id: 'SW_24',
      type: 'turnout',
      label: '24',
      pdfX: 144.8,
      pdfY: 472.8,
      cx: 142.1,
      cy: 484.8,
      facing: 'SW_22',
      normal: 'TRK_135M',
      reverse: 'SW_26',
      zones: ['south', 'yard'],
    },
    SW_22: {
      id: 'SW_22',
      type: 'turnout',
      label: '22',
      pdfX: 182.8,
      pdfY: 495.2,
      cx: 193.3,
      cy: 498.6,
      facing: 'SW_20B',
      normal: 'TRK_5',
      reverse: 'SW_24',
      zones: ['south', 'yard'],
    },
    SW_20B: {
      id: 'SW_20B',
      type: 'turnout',
      label: '20B',
      pdfX: 182.6,
      pdfY: 512.3,
      cx: 171.4,
      cy: 509.1,
      facing: 'SW_22',
      normal: 'TRK_78M',
      reverse: 'SW_20A',
      pair: '20A',
      zones: ['south', 'yard'],
    },
    SW_20A: {
      id: 'SW_20A',
      type: 'turnout',
      label: '20A',
      pdfX: 214.1,
      pdfY: 529.9,
      cx: 224.8,
      cy: 532.3,
      facing: 'SW_18',
      normal: 'TRK_4',
      reverse: 'SW_20B',
      pair: '20B',
      zones: ['south', 'yard'],
    },
    TRK_78M: {
      id: 'TRK_78M',
      type: 'track',
      label: '20B-32區間 (78m)',
      shortLabel: '78m',
      pdfX: 182.5,
      pdfY: 543.0,
      pullout: true,
      zones: ['south', 'yard'],
    },
    SW_18: {
      id: 'SW_18',
      type: 'turnout',
      label: '18',
      pdfX: 214.2,
      pdfY: 554.0,
      cx: 224.8,
      cy: 550.9,
      facing: 'SW_20A',
      normal: 'SW_16',
      reverse: 'SW_32',
      zones: ['south', 'yard'],
    },
    SW_32: {
      id: 'SW_32',
      type: 'turnout',
      label: '32',
      pdfX: 182.3,
      pdfY: 573.7,
      cx: 171.4,
      cy: 577.6,
      facing: 'TRK_UNI',
      normal: 'TRK_78M',
      reverse: 'SW_18',
      specialWarning: '32號南向為統一支線（已不使用）且橫跨四維路平交道，嚴禁誤入停用支線！',
      zones: ['south', 'yard'],
    },
    TRK_UNI: {
      id: 'TRK_UNI',
      type: 'track',
      label: '統一支線(已不使用)',
      shortLabel: '統一(停用)',
      pdfX: 182.3,
      pdfY: 717.0,
      bufferStop: true,
      zones: ['south'],
    },
    SW_16: {
      id: 'SW_16',
      type: 'turnout',
      label: '16',
      pdfX: 244.3,
      pdfY: 585.5,
      cx: 232.9,
      cy: 589.9,
      facing: 'SW_14',
      normal: 'TRK_3',
      reverse: 'SW_18',
      zones: ['south', 'yard'],
    },
    SW_14: {
      id: 'SW_14',
      type: 'turnout',
      label: '14',
      pdfX: 285.4,
      pdfY: 631.1,
      cx: 274.1,
      cy: 634.1,
      facing: 'SW_12B',
      normal: 'TRK_2',
      reverse: 'SW_16',
      zones: ['south'],
    },
    SW_12B: {
      id: 'SW_12B',
      type: 'turnout',
      label: '12B',
      pdfX: 283.4,
      pdfY: 731.9,
      cx: 272.2,
      cy: 726.8,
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
      pdfX: 312.3,
      pdfY: 760.3,
      cx: 323.0,
      cy: 763.2,
      facing: 'S_EAST_MAIN',
      normal: 'TRK_1',
      reverse: 'SW_12B',
      pair: '12B',
      zones: ['south'],
    },

    // ========================
    // 南端進出線 (往台南)
    // ========================
    S_EAST_MAIN: {
      id: 'S_EAST_MAIN',
      type: 'track',
      label: '往台南(東正線)',
      shortLabel: '東正線(南)',
      pdfX: 312.6,
      pdfY: 819.4,
      pullout: true,
      zones: ['south'],
    },
    S_WEST_MAIN: {
      id: 'S_WEST_MAIN',
      type: 'track',
      label: '往台南(西正線)',
      shortLabel: '西正線(南)',
      pdfX: 283.8,
      pdfY: 820.8,
      pullout: true,
      zones: ['south'],
    },
  };

  /**
   * 線段定義（所有 waypoints 皆直接取自 永康.pdf 向量折點）
   */
  const EDGES = [
    // ---- (1) 東主正線 & 11A-11B 北渡線 ----
    { from: 'N_EAST_MAIN', to: 'SW_11A', trackName: '(1)東主正線', mainLine: true },
    { from: 'N_WEST_MAIN', to: 'SW_11B', trackName: '(2)西主正線', mainLine: true },
    { from: 'SW_11A', to: 'SW_11B', trackName: '11A-11B渡線' },
    {
      from: 'SW_11A',
      to: 'TRK_1',
      trackName: '(1)東主正線',
      mainLine: true,
      length: '788m',
      waypoints: [[312.2, 243.4], [324.0, 276.4]],
    },
    {
      from: 'TRK_1',
      to: 'SW_12A',
      trackName: '(1)東主正線',
      mainLine: true,
      crossing: '四維路平交道 (K351+801.50)',
      waypoints: [[324.0, 516.5], [312.2, 651.5]],
    },
    { from: 'SW_12A', to: 'S_EAST_MAIN', trackName: '(1)東主正線', mainLine: true },

    // ---- (2) 西主正線 & 12A-12B 南渡線 ----
    { from: 'SW_11B', to: 'SW_13', trackName: '(2)西主正線', mainLine: true },
    {
      from: 'SW_13',
      to: 'TRK_2',
      trackName: '(2)西主正線',
      mainLine: true,
      length: '691m',
      waypoints: [[283.4, 243.2], [295.2, 276.2]],
    },
    {
      from: 'TRK_2',
      to: 'SW_14',
      trackName: '(2)西主正線',
      mainLine: true,
      waypoints: [[295.2, 516.5]],
    },
    {
      from: 'SW_14',
      to: 'SW_12B',
      trackName: '(2)西主正線',
      mainLine: true,
      crossing: '四維路平交道 (K351+801.50)',
      waypoints: [[283.8, 651.1]],
    },
    { from: 'SW_12B', to: 'SW_12A', trackName: '12A-12B渡線' },
    { from: 'SW_12B', to: 'S_WEST_MAIN', trackName: '(2)西主正線', mainLine: true },

    // ---- (3) 股道 (603m) ----
    { from: 'SW_13', to: 'SW_15A', trackName: '13-15A連絡線', waypoints: [[243.6, 169.0]] },
    { from: 'SW_15A', to: 'TRK_3', trackName: '(3)股道', length: '603m' },
    { from: 'TRK_3', to: 'SW_16', trackName: '(3)股道' },
    { from: 'SW_16', to: 'SW_14', trackName: '16-14連絡線', waypoints: [[244.3, 600.0]] },

    // ---- (4) 股道 (440m) & 2A 牽出線 (45m) ----
    { from: 'SW_15A', to: 'SW_15B', trackName: '15A-15B渡線' },
    { from: 'TRK_2A', to: 'SW_15B', trackName: '2A牽出線', length: '45m' },
    { from: 'SW_15B', to: 'SW_17', trackName: '(4)股道' },
    { from: 'SW_17', to: 'TRK_4', trackName: '(4)股道', length: '440m' },
    { from: 'TRK_4', to: 'SW_20A', trackName: '(4)股道' },
    { from: 'SW_20A', to: 'SW_18', trackName: '(4)股道' },
    { from: 'SW_18', to: 'SW_16', trackName: '18-16連絡線', waypoints: [[214.2, 569.5]] },

    // ---- (5) 股道 (390m) & 20A/B 關節式渡線 & 78m & 統一支線(停用) ----
    { from: 'SW_17', to: 'SW_19', trackName: '17-19連絡線', waypoints: [[182.0, 232.0]] },
    { from: 'SW_19', to: 'TRK_5', trackName: '(5)股道', length: '390m' },
    { from: 'TRK_5', to: 'SW_22', trackName: '(5)股道' },
    { from: 'SW_22', to: 'SW_20B', trackName: '(5)股道' },
    { from: 'SW_20B', to: 'SW_20A', trackName: '20A-20B渡線(8WK5)' },
    { from: 'SW_20B', to: 'TRK_78M', trackName: '20B-32區間(78m)', length: '78m' },
    { from: 'TRK_78M', to: 'SW_32', trackName: '20B-32區間(78m)' },
    { from: 'SW_18', to: 'SW_32', trackName: '18-32連絡線' },
    {
      from: 'SW_32',
      to: 'TRK_UNI',
      trackName: '統一支線(已不使用)',
      crossing: '四維路平交道 (K351+801.50)',
    },

    // ---- (6) 股道 (218m) & 中油支線(停用) ----
    { from: 'SW_19', to: 'SW_21', trackName: '19-21連絡線' },
    { from: 'TRK_CPC', to: 'SW_21', trackName: '中油支線(已不使用)' },
    { from: 'SW_21', to: 'SW_23', trackName: '(6)股道' },
    { from: 'SW_23', to: 'TRK_6', trackName: '(6)股道', length: '218m' },
    { from: 'TRK_6', to: 'SW_26', trackName: '(6)股道' },
    { from: 'SW_26', to: 'SW_24', trackName: '(6)股道' },

    // ---- (7) 股道 (190m) & 軍用月台 (74m) & 135m 西側環線 ----
    { from: 'SW_23', to: 'SW_25', trackName: '23-25西梯線' },
    { from: 'SW_25', to: 'TRK_7', trackName: '(7)股道', length: '190m' },
    { from: 'TRK_7', to: 'SW_26', trackName: '(7)股道', waypoints: [[113.4, 423.0]] },
    { from: 'SW_25', to: 'SW_27', trackName: '25-27西梯線' },
    { from: 'SW_27', to: 'TRK_MIL', trackName: '軍用月台(A汽)', length: '74m' },
    { from: 'SW_27', to: 'TRK_135M', trackName: '西側環線(135m)', length: '135m', waypoints: [[51.5, 338.4]] },
    { from: 'TRK_135M', to: 'SW_24', trackName: '西側環線(135m)', waypoints: [[52.3, 418.1]] },
    { from: 'SW_24', to: 'SW_22', trackName: '24-22連絡線' },
  ];

  const LANDMARKS = {
    platforms: [
      {
        id: 'PLAT_1',
        label: '第一月台',
        pdfX1: 336.2,
        pdfY1: 331.0,
        pdfX2: 361.2,
        pdfY2: 451.3,
        zones: ['north', 'south'],
      },
      {
        id: 'PLAT_2',
        label: '第二月台',
        pdfX1: 256.7,
        pdfY1: 331.0,
        pdfX2: 281.8,
        pdfY2: 453.6,
        zones: ['north', 'south', 'yard'],
      },
      {
        id: 'PLAT_MIL',
        label: 'A汽',
        pdfX1: 79.2,
        pdfY1: 406.8,
        pdfX2: 86.9,
        pdfY2: 422.2,
        zones: ['north', 'yard'],
      },
    ],
    crossings: [
      {
        id: 'XING_SIWEI',
        label: '四維路平交道',
        pdfX1: 168.0,
        pdfY1: 641.8,
        pdfX2: 342.0,
        pdfY2: 641.8,
        labelPdfX: 378.0,
        labelPdfY: 641.8,
        zones: ['south'],
      },
    ],
    buildings: [
      {
        id: 'BLD_STATION',
        label: '永康車站',
        pdfX: 380.0,
        pdfY: 460.8,
        w: 28,
        h: 41,
        primary: true,
        zones: ['south'],
      },
      {
        id: 'BLD_MAINT',
        label: '道班房',
        pdfX: 376.5,
        pdfY: 367.5,
        w: 17,
        h: 38,
        zones: ['north', 'south'],
      },
    ],
    directions: [
      {
        id: 'DIR_N',
        label: '↑ 往新市 (北 N)',
        flippedLabel: '↓ 往新市 (北 N)',
        pdfX: 298.0,
        pdfY: 28.0,
        zones: ['north'],
      },
      {
        id: 'DIR_S',
        label: '↓ 往台南 (南 S)',
        flippedLabel: '↑ 往台南 (南 S)',
        pdfX: 298.0,
        pdfY: 834.0,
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
      if (zoneId === 'all' || b.zones.includes(zoneId)) include(b.pdfX + b.w / 2, b.pdfY);
    });

    const w = Math.max(120, maxX - minX);
    const h = Math.max(140, maxY - minY);
    const padX = Math.max(22, w * 0.09);
    const padY = Math.max(46, h * 0.085);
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


(function (root) {
  var XY = (root.XY = root.XY || {});
  XY.ACTIVE_STATION_ID = "yongkang";
  XY.STATION_META = XY.STATION_META || {"name":"永康站","northDirLabel":"往北（新市方向）","southDirLabel":"往南（台南方向）","sideHintNS":"左:西 右:東(車站)","sideHintSN":"左:東(車站) 右:西"};
  XY.ZONES = [{"id":"all","label":"全站"},{"id":"north","label":"北端"},{"id":"south","label":"南端"},{"id":"yard","label":"調車區"}];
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
