/**
 * 太原站場站拓撲與幾何資料 — 100% 原始 AutoCAD PDF 向量精準座標版
 *
 * 座標來源：直接由 太原站 (107年6月更新版) AutoCAD PDF 內部向量線段抽取（精度 0.1 pt）
 * 原始頁框：595.22 × 842（經 Rotate 90 → 上N下S、左西右東標準座標系）
 *   - 上 N 下 S：screenX = x,           screenY = y     （左:西 西正線／右:東 東正線）
 *   - 上 S 下 N：screenX = 595.22 - x,  screenY = 842 - y （純 180° 旋轉）
 *
 * 全站規模：
 *   - 轉轍器總數：4 座（北端：11, 13；南端：12, 14）
 *   - 主要股道：西第二正線 (315m)、西第一正線 (314m)、東第一正線 (315m)、東第二正線 (314m)
 */

(function (global) {
  const XY = (global.XY = global.XY || {});

  const CAD_W = 595.22;
  const CAD_H = 842;

  const STATION_META = {
    name: '太原站',
    northDirLabel: '往北（松竹方向）',
    southDirLabel: '往南（精武方向）',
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
    // 北端進出線 (往松竹)
    // ========================
    N_WEST_MAIN: {
      id: 'N_WEST_MAIN',
      type: 'track',
      label: '往松竹(西正線)',
      shortLabel: '西正線',
      pdfX: 275.2,
      pdfY: 95.0,
      labelPdfX: 254.0,
      labelPdfY: 108.0,
      pullout: true,
      zones: ['north'],
    },
    N_EAST_MAIN: {
      id: 'N_EAST_MAIN',
      type: 'track',
      label: '往松竹(東正線)',
      shortLabel: '東正線',
      pdfX: 305.5,
      pdfY: 95.0,
      labelPdfX: 326.0,
      labelPdfY: 108.0,
      pullout: true,
      zones: ['north'],
    },

    // ========================
    // 站場中段股道（由西至東）
    // ========================
    T_W2_MAIN: {
      id: 'T_W2_MAIN',
      type: 'track',
      label: '西第二正線 (315m)',
      shortLabel: '西二主',
      length: '315m',
      pdfX: 215.1,
      pdfY: 420.0,
      labelPdfX: 196.0,
      labelPdfY: 420.0,
      zones: ['yard', 'north', 'south'],
    },
    T_W1_MAIN: {
      id: 'T_W1_MAIN',
      type: 'track',
      label: '西第一正線 (314m)',
      shortLabel: '西一主',
      length: '314m',
      pdfX: 275.2,
      pdfY: 420.0,
      labelPdfX: 275.2,
      labelPdfY: 392.0,
      zones: ['yard', 'north', 'south'],
    },
    T_E1_MAIN: {
      id: 'T_E1_MAIN',
      type: 'track',
      label: '東第一正線 (315m)',
      shortLabel: '東一主',
      length: '315m',
      pdfX: 305.5,
      pdfY: 420.0,
      labelPdfX: 305.5,
      labelPdfY: 448.0,
      zones: ['yard', 'north', 'south'],
    },
    T_E2_MAIN: {
      id: 'T_E2_MAIN',
      type: 'track',
      label: '東第二正線 (314m)',
      shortLabel: '東二主',
      length: '314m',
      pdfX: 368.2,
      pdfY: 420.0,
      labelPdfX: 388.0,
      labelPdfY: 420.0,
      zones: ['yard', 'north', 'south'],
    },

    // ========================
    // 南端進出線 (往精武)
    // ========================
    S_WEST_MAIN: {
      id: 'S_WEST_MAIN',
      type: 'track',
      label: '往精武(西正線)',
      shortLabel: '西正線',
      pdfX: 275.2,
      pdfY: 755.0,
      labelPdfX: 254.0,
      labelPdfY: 742.0,
      pullout: true,
      zones: ['south'],
    },
    S_EAST_MAIN: {
      id: 'S_EAST_MAIN',
      type: 'track',
      label: '往精武(東正線)',
      shortLabel: '東正線',
      pdfX: 305.5,
      pdfY: 755.0,
      labelPdfX: 326.0,
      labelPdfY: 742.0,
      pullout: true,
      zones: ['south'],
    },

    // ========================
    // 北端轉轍器 (2 座：11, 13)
    // ========================
    SW_13: {
      id: 'SW_13',
      type: 'turnout',
      label: '13',
      pdfX: 275.2,
      pdfY: 244.9,
      cx: 262.2,
      cy: 223.5,
      facing: 'N_WEST_MAIN',
      normal: 'T_W1_MAIN',
      reverse: 'T_W2_MAIN',
      zones: ['north'],
    },
    SW_11: {
      id: 'SW_11',
      type: 'turnout',
      label: '11',
      pdfX: 305.5,
      pdfY: 243.1,
      cx: 316.8,
      cy: 222.8,
      facing: 'N_EAST_MAIN',
      normal: 'T_E1_MAIN',
      reverse: 'T_E2_MAIN',
      zones: ['north'],
    },

    // ========================
    // 南端轉轍器 (2 座：12, 14)
    // ========================
    SW_14: {
      id: 'SW_14',
      type: 'turnout',
      label: '14',
      pdfX: 275.2,
      pdfY: 602.3,
      cx: 262.5,
      cy: 609.6,
      facing: 'S_WEST_MAIN',
      normal: 'T_W1_MAIN',
      reverse: 'T_W2_MAIN',
      zones: ['south'],
    },
    SW_12: {
      id: 'SW_12',
      type: 'turnout',
      label: '12',
      pdfX: 305.5,
      pdfY: 597.0,
      cx: 316.8,
      cy: 609.1,
      facing: 'S_EAST_MAIN',
      normal: 'T_E1_MAIN',
      reverse: 'T_E2_MAIN',
      zones: ['south'],
    },
  };

  const EDGES = [
    // ---- 西第一正線 ----
    { from: 'N_WEST_MAIN', to: 'SW_13', trackName: '往松竹(西正線)', mainLine: true },
    { from: 'SW_13', to: 'T_W1_MAIN', trackName: '西第一正線', mainLine: true },
    { from: 'T_W1_MAIN', to: 'SW_14', trackName: '西第一正線', mainLine: true },
    { from: 'SW_14', to: 'S_WEST_MAIN', trackName: '往精武(西正線)', mainLine: true },

    // ---- 西第二正線 ----
    {
      from: 'SW_13',
      to: 'T_W2_MAIN',
      waypoints: [[215.1, 309.1]],
      trackName: '西第二正線',
      mainLine: true,
    },
    {
      from: 'T_W2_MAIN',
      to: 'SW_14',
      waypoints: [[215.1, 532.6]],
      trackName: '西第二正線',
      mainLine: true,
    },

    // ---- 東第一正線 ----
    { from: 'N_EAST_MAIN', to: 'SW_11', trackName: '往松竹(東正線)', mainLine: true },
    { from: 'SW_11', to: 'T_E1_MAIN', trackName: '東第一正線', mainLine: true },
    { from: 'T_E1_MAIN', to: 'SW_12', trackName: '東第一正線', mainLine: true },
    { from: 'SW_12', to: 'S_EAST_MAIN', trackName: '往精武(東正線)', mainLine: true },

    // ---- 東第二正線 ----
    {
      from: 'SW_11',
      to: 'T_E2_MAIN',
      waypoints: [[368.2, 306.9]],
      trackName: '東第二正線',
      mainLine: true,
    },
    {
      from: 'T_E2_MAIN',
      to: 'SW_12',
      waypoints: [[368.2, 532.1]],
      trackName: '東第二正線',
      mainLine: true,
    },
  ];

  const LANDMARKS = {
    platforms: [
      {
        id: 'PF_1',
        label: '第一月台',
        pdfX1: 229.5,
        pdfY1: 305.8,
        pdfX2: 259.8,
        pdfY2: 534.2,
        zones: ['yard', 'north', 'south'],
      },
      {
        id: 'PF_2',
        label: '第二月台',
        pdfX1: 323.4,
        pdfY1: 309.1,
        pdfX2: 353.7,
        pdfY2: 537.6,
        zones: ['yard', 'north', 'south'],
      },
    ],
    crossings: [],
    buildings: [],
    directions: [
      {
        id: 'DIR_N',
        label: '↑ 往松竹 (北 N)',
        flippedLabel: '↓ 往松竹 (北 N)',
        pdfX: 290.4,
        pdfY: 64.0,
        zones: ['north'],
      },
      {
        id: 'DIR_S',
        label: '↓ 往精武 (南 S)',
        flippedLabel: '↑ 往精武 (南 S)',
        pdfX: 290.4,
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
    const padX = Math.max(36, w * 0.14);
    const padY = Math.max(48, h * 0.08);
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

(function (r) { var XY = (r.XY = r.XY || {}); XY.ACTIVE_STATION_ID = "taiyuan"; })(typeof window !== 'undefined' ? window : globalThis);
