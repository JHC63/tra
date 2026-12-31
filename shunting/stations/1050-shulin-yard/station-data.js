/**
 * 樹林調車場場站拓撲與幾何資料 — 100% 原始 AutoCAD PDF 向量精準座標版
 *
 * 座標來源：直接由 樹林調車場 (107.07.23版) AutoCAD PDF 內部向量線段抽取（精度 0.1 pt）
 * 原始頁框：595 × 842（原圖原生即為 上N下S、左西右東）
 *   - 上 N 下 S：screenX = x,        screenY = y     （左:西 調車場股道群／右:東 東／西正線）
 *   - 上 S 下 N：screenX = 595 - x,  screenY = 842 - y （純 180° 旋轉）
 *
 * 全站規模：
 *   - 轉轍器總數：93 座（含 11A/B 主線連絡、301~356 到開與編組線群、501~513 客車維修群、701~723 機車檢修與轉車盤群）
 *   - 特殊結構：335A/B × 336A/B 剪式渡線（平面菱形交叉）、轉車盤、地下車輪床線(12)、待修車停留線(13)
 */

(function (global) {
  const XY = (global.XY = global.XY || {});

  const CAD_W = 595;
  const CAD_H = 842;

  const STATION_META = {
    name: '樹林調車場',
    northDirLabel: '往北（台北／樹林方向）',
    southDirLabel: '往南（高雄／山佳方向）',
    sideHintNS: '左:西(調車場) 右:東(正線)',
    sideHintSN: '左:東(正線) 右:西(調車場)',
  };

  function toScreen(x, y, orientation = 'NS') {
    if (orientation === 'SN') {
      return { x: CAD_W - x, y: CAD_H - y };
    }
    return { x, y };
  }

  const NODES = {
  "T_FORM_5": {
    "id": "T_FORM_5",
    "type": "track",
    "label": "列車編組線5",
    "shortLabel": "列車編組線",
    "pdfX": 324.2,
    "pdfY": 612.6,
    "labelPdfX": 324.2,
    "labelPdfY": 586,
    "bufferStop": true,
    "verticalLabel": true,
    "labelFontSize": 5.2,
    "zones": [
      "south"
    ]
  },
  "T_FORM_4": {
    "id": "T_FORM_4",
    "type": "track",
    "label": "列車編組線4",
    "shortLabel": "列車編組線",
    "pdfX": 341.8,
    "pdfY": 622.3,
    "labelPdfX": 341.8,
    "labelPdfY": 578,
    "bufferStop": true,
    "verticalLabel": true,
    "labelFontSize": 5.6,
    "zones": [
      "south"
    ]
  },
  "T_LOCO_H3": {
    "id": "T_LOCO_H3",
    "type": "track",
    "label": "機車停留線3",
    "shortLabel": "機車停留線",
    "pdfX": 208.4,
    "pdfY": 538.9,
    "bufferStop": true,
    "hideLabel": true,
    "zones": [
      "south"
    ]
  },
  "T_CARGO_5": {
    "id": "T_CARGO_5",
    "type": "track",
    "label": "貨物側線5",
    "shortLabel": "貨物側線5",
    "pdfX": 68.3,
    "pdfY": 582.2,
    "labelPdfX": 43,
    "labelPdfY": 574,
    "bufferStop": true,
    "zones": [
      "south"
    ]
  },
  "T_LOCO_H4": {
    "id": "T_LOCO_H4",
    "type": "track",
    "label": "機車停留線4",
    "shortLabel": "機車停留線",
    "pdfX": 199.7,
    "pdfY": 539,
    "labelPdfX": 199.7,
    "labelPdfY": 575,
    "bufferStop": true,
    "verticalLabel": true,
    "labelFontSize": 5.4,
    "zones": [
      "south"
    ]
  },
  "T_715_S": {
    "id": "T_715_S",
    "type": "track",
    "label": "檢修南側線",
    "shortLabel": "檢修南側線",
    "pdfX": 199.7,
    "pdfY": 740.9,
    "bufferStop": true,
    "hideLabel": true,
    "zones": [
      "south"
    ]
  },
  "T_PULLOUT_S": {
    "id": "T_PULLOUT_S",
    "type": "track",
    "label": "拖上線",
    "shortLabel": "拖上線",
    "pdfX": 394.2,
    "pdfY": 793.7,
    "labelPdfX": 394.2,
    "labelPdfY": 725,
    "bufferStop": true,
    "pullout": true,
    "verticalLabel": true,
    "labelFontSize": 6.2,
    "zones": [
      "south"
    ]
  },
  "T_N_SPUR": {
    "id": "T_N_SPUR",
    "type": "track",
    "label": "北西牽出線",
    "shortLabel": "307北",
    "pdfX": 247.9,
    "pdfY": 183.7,
    "bufferStop": true,
    "pullout": true,
    "hideLabel": true,
    "zones": [
      "north"
    ]
  },
  "T_356_N": {
    "id": "T_356_N",
    "type": "track",
    "label": "道班工房側線",
    "shortLabel": "道班側線",
    "pdfX": 102.8,
    "pdfY": 241,
    "bufferStop": true,
    "pullout": true,
    "hideLabel": true,
    "zones": [
      "north"
    ]
  },
  "T_CARGO_4": {
    "id": "T_CARGO_4",
    "type": "track",
    "label": "貨物側線4",
    "shortLabel": "貨物側線4",
    "pdfX": 68.3,
    "pdfY": 563.8,
    "labelPdfX": 43,
    "labelPdfY": 555,
    "bufferStop": true,
    "zones": [
      "south"
    ]
  },
  "T_CARGO_3": {
    "id": "T_CARGO_3",
    "type": "track",
    "label": "貨物側線3",
    "shortLabel": "貨物側線3",
    "pdfX": 68.3,
    "pdfY": 544.8,
    "labelPdfX": 43,
    "labelPdfY": 536,
    "bufferStop": true,
    "zones": [
      "south"
    ]
  },
  "T_CARGO_2": {
    "id": "T_CARGO_2",
    "type": "track",
    "label": "貨物側線2",
    "shortLabel": "貨物側線2",
    "pdfX": 68.3,
    "pdfY": 522.4,
    "labelPdfX": 43,
    "labelPdfY": 514,
    "bufferStop": true,
    "zones": [
      "south"
    ]
  },
  "T_CARGO_1": {
    "id": "T_CARGO_1",
    "type": "track",
    "label": "貨物側線1",
    "shortLabel": "貨物側線1",
    "pdfX": 68.3,
    "pdfY": 497.8,
    "labelPdfX": 43,
    "labelPdfY": 489,
    "bufferStop": true,
    "zones": [
      "yard"
    ]
  },
  "T_LOCO_H2": {
    "id": "T_LOCO_H2",
    "type": "track",
    "label": "機車停留線2",
    "shortLabel": "機車停留線",
    "pdfX": 170.6,
    "pdfY": 529.9,
    "bufferStop": true,
    "hideLabel": true,
    "zones": [
      "south"
    ]
  },
  "T_LOCO_H1": {
    "id": "T_LOCO_H1",
    "type": "track",
    "label": "機車停留線1",
    "shortLabel": "機車停留線",
    "pdfX": 187.9,
    "pdfY": 529,
    "bufferStop": true,
    "hideLabel": true,
    "zones": [
      "south"
    ]
  },
  "T_TT_2": {
    "id": "T_TT_2",
    "type": "track",
    "label": "轉車盤側線2",
    "shortLabel": "轉盤2",
    "pdfX": 109.7,
    "pdfY": 651.4,
    "bufferStop": true,
    "hideLabel": true,
    "zones": [
      "south"
    ]
  },
  "T_TT_3": {
    "id": "T_TT_3",
    "type": "track",
    "label": "轉車盤主線",
    "shortLabel": "轉盤3",
    "pdfX": 99.4,
    "pdfY": 689.9,
    "bufferStop": true,
    "hideLabel": true,
    "zones": [
      "south"
    ]
  },
  "T_TT_1": {
    "id": "T_TT_1",
    "type": "track",
    "label": "轉車盤側線1",
    "shortLabel": "轉盤1",
    "pdfX": 91.8,
    "pdfY": 640.9,
    "bufferStop": true,
    "hideLabel": true,
    "zones": [
      "south"
    ]
  },
  "T_LM_1": {
    "id": "T_LM_1",
    "type": "track",
    "label": "機車檢修線1",
    "shortLabel": "機車檢修線",
    "pdfX": 69.4,
    "pdfY": 810.4,
    "labelPdfX": 69.4,
    "labelPdfY": 778,
    "bufferStop": true,
    "verticalLabel": true,
    "labelFontSize": 5.6,
    "zones": [
      "south"
    ]
  },
  "T_LM_4": {
    "id": "T_LM_4",
    "type": "track",
    "label": "機車檢修線4",
    "shortLabel": "機車檢修線",
    "pdfX": 132.2,
    "pdfY": 810.4,
    "labelPdfX": 132.2,
    "labelPdfY": 778,
    "bufferStop": true,
    "verticalLabel": true,
    "labelFontSize": 5.6,
    "zones": [
      "south"
    ]
  },
  "T_LM_3": {
    "id": "T_LM_3",
    "type": "track",
    "label": "機車檢修線3",
    "shortLabel": "機車檢修線",
    "pdfX": 106.7,
    "pdfY": 810.4,
    "labelPdfX": 106.7,
    "labelPdfY": 778,
    "bufferStop": true,
    "verticalLabel": true,
    "labelFontSize": 5.6,
    "zones": [
      "south"
    ]
  },
  "T_LM_2": {
    "id": "T_LM_2",
    "type": "track",
    "label": "機車檢修線2",
    "shortLabel": "機車檢修線",
    "pdfX": 90.4,
    "pdfY": 810.4,
    "labelPdfX": 90.4,
    "labelPdfY": 778,
    "bufferStop": true,
    "verticalLabel": true,
    "labelFontSize": 5.6,
    "zones": [
      "south"
    ]
  },
  "T_LOCO_M0": {
    "id": "T_LOCO_M0",
    "type": "track",
    "label": "機車檢修線",
    "shortLabel": "機車檢修線",
    "pdfX": 182.3,
    "pdfY": 777.4,
    "labelPdfX": 182.3,
    "labelPdfY": 752,
    "bufferStop": true,
    "verticalLabel": true,
    "labelFontSize": 5.6,
    "zones": [
      "south"
    ]
  },
  "T_COACH_2": {
    "id": "T_COACH_2",
    "type": "track",
    "label": "客車檢修線B",
    "shortLabel": "客車檢修線B",
    "pdfX": 217.8,
    "pdfY": 801.8,
    "bufferStop": true,
    "hideLabel": true,
    "zones": [
      "south"
    ]
  },
  "T_COACH_3": {
    "id": "T_COACH_3",
    "type": "track",
    "label": "客車局修線",
    "shortLabel": "客車局修線",
    "pdfX": 228.7,
    "pdfY": 806.3,
    "labelPdfX": 228.7,
    "labelPdfY": 772,
    "bufferStop": true,
    "verticalLabel": true,
    "labelFontSize": 5.5,
    "zones": [
      "south"
    ]
  },
  "T_LM_5": {
    "id": "T_LM_5",
    "type": "track",
    "label": "機車檢修線5",
    "shortLabel": "機車檢修線",
    "pdfX": 154.2,
    "pdfY": 810.4,
    "labelPdfX": 154.2,
    "labelPdfY": 778,
    "bufferStop": true,
    "verticalLabel": true,
    "labelFontSize": 5.6,
    "zones": [
      "south"
    ]
  },
  "T_COACH_4": {
    "id": "T_COACH_4",
    "type": "track",
    "label": "冷氣車維修線",
    "shortLabel": "冷氣車維修線",
    "pdfX": 239.6,
    "pdfY": 805.8,
    "labelPdfX": 239.6,
    "labelPdfY": 772,
    "bufferStop": true,
    "verticalLabel": true,
    "labelFontSize": 5.5,
    "zones": [
      "south"
    ]
  },
  "T_COACH_1": {
    "id": "T_COACH_1",
    "type": "track",
    "label": "客車檢修線A",
    "shortLabel": "客車檢修線A",
    "pdfX": 205.2,
    "pdfY": 802.3,
    "bufferStop": true,
    "hideLabel": true,
    "zones": [
      "south"
    ]
  },
  "T_S_YARD_2": {
    "id": "T_S_YARD_2",
    "type": "track",
    "label": "南場2股 (3甲)",
    "shortLabel": "南場2股",
    "pdfX": 267.4,
    "pdfY": 793,
    "bufferStop": true,
    "hideLabel": true,
    "zones": [
      "south"
    ]
  },
  "T_S_YARD_3": {
    "id": "T_S_YARD_3",
    "type": "track",
    "label": "南場3股 (3甲)",
    "shortLabel": "南場3股",
    "pdfX": 283.3,
    "pdfY": 793.3,
    "bufferStop": true,
    "hideLabel": true,
    "zones": [
      "south"
    ]
  },
  "T_S_YARD_5": {
    "id": "T_S_YARD_5",
    "type": "track",
    "label": "南場5股 (3甲)",
    "shortLabel": "南場5股",
    "pdfX": 323,
    "pdfY": 793.7,
    "bufferStop": true,
    "hideLabel": true,
    "zones": [
      "south"
    ]
  },
  "T_S_YARD_4": {
    "id": "T_S_YARD_4",
    "type": "track",
    "label": "南場4股 (3甲)",
    "shortLabel": "南場4股",
    "pdfX": 300.8,
    "pdfY": 793.3,
    "bufferStop": true,
    "hideLabel": true,
    "zones": [
      "south"
    ]
  },
  "T_S_YARD_1": {
    "id": "T_S_YARD_1",
    "type": "track",
    "label": "南場1股 (3甲)",
    "shortLabel": "南場1股",
    "pdfX": 253.4,
    "pdfY": 793.1,
    "bufferStop": true,
    "hideLabel": true,
    "zones": [
      "south"
    ]
  },
  "T_S_YARD_6": {
    "id": "T_S_YARD_6",
    "type": "track",
    "label": "南場6股 (3甲)",
    "shortLabel": "南場6股",
    "pdfX": 340.1,
    "pdfY": 793.9,
    "bufferStop": true,
    "hideLabel": true,
    "zones": [
      "south"
    ]
  },
  "T_FORM_6": {
    "id": "T_FORM_6",
    "type": "track",
    "label": "列車編組線6",
    "shortLabel": "列車編組線",
    "pdfX": 306.7,
    "pdfY": 609.7,
    "labelPdfX": 306.7,
    "labelPdfY": 591.5,
    "bufferStop": true,
    "verticalLabel": true,
    "labelFontSize": 4.7,
    "zones": [
      "south"
    ]
  },
  "T_S_YARD_7": {
    "id": "T_S_YARD_7",
    "type": "track",
    "label": "南場7股 (3甲)",
    "shortLabel": "南場7股",
    "pdfX": 360.2,
    "pdfY": 793.9,
    "bufferStop": true,
    "hideLabel": true,
    "zones": [
      "south"
    ]
  },
  "T_S_YARD_8": {
    "id": "T_S_YARD_8",
    "type": "track",
    "label": "南場8股 (3甲)",
    "shortLabel": "南場8股",
    "pdfX": 383.3,
    "pdfY": 793.9,
    "bufferStop": true,
    "hideLabel": true,
    "zones": [
      "south"
    ]
  },
  "N_EAST_MAIN": {
    "id": "N_EAST_MAIN",
    "type": "track",
    "label": "往台北方(東正線)",
    "shortLabel": "東正線",
    "pdfX": 441.2,
    "pdfY": 35,
    "labelPdfX": 458,
    "labelPdfY": 42,
    "pullout": true,
    "zones": [
      "north"
    ]
  },
  "S_EAST_MAIN": {
    "id": "S_EAST_MAIN",
    "type": "track",
    "label": "往高雄方(東正線)",
    "shortLabel": "東正線",
    "pdfX": 441.6,
    "pdfY": 732.2,
    "labelPdfX": 458,
    "labelPdfY": 724,
    "pullout": true,
    "zones": [
      "south"
    ]
  },
  "N_WEST_MAIN": {
    "id": "N_WEST_MAIN",
    "type": "track",
    "label": "往台北方(西正線)",
    "shortLabel": "西正線",
    "pdfX": 423.8,
    "pdfY": 35,
    "labelPdfX": 416,
    "labelPdfY": 42,
    "pullout": true,
    "zones": [
      "north"
    ]
  },
  "S_WEST_MAIN": {
    "id": "S_WEST_MAIN",
    "type": "track",
    "label": "往高雄方(西正線)",
    "shortLabel": "西正線",
    "pdfX": 424.2,
    "pdfY": 732.2,
    "labelPdfX": 414,
    "labelPdfY": 724,
    "pullout": true,
    "zones": [
      "south"
    ]
  },
  "N_ARR1_END": {
    "id": "N_ARR1_END",
    "type": "track",
    "label": "到達線(1)北端止衝擋",
    "shortLabel": "1北端",
    "pdfX": 394.2,
    "pdfY": 35,
    "bufferStop": true,
    "pullout": true,
    "hideLabel": true,
    "zones": [
      "north"
    ]
  },
  "N_ARR2_END": {
    "id": "N_ARR2_END",
    "type": "track",
    "label": "到達線(2)北端止衝擋",
    "shortLabel": "2北端",
    "pdfX": 376.7,
    "pdfY": 35,
    "bufferStop": true,
    "pullout": true,
    "hideLabel": true,
    "zones": [
      "north"
    ]
  },
  "T_FORM_3_MID": {
    "id": "T_FORM_3_MID",
    "type": "track",
    "label": "列車編組線3",
    "shortLabel": "列車編組線",
    "pdfX": 359.3,
    "pdfY": 562,
    "verticalLabel": true,
    "labelFontSize": 5.8,
    "zones": [
      "yard",
      "north",
      "south"
    ]
  },
  "T_FORM_2_MID": {
    "id": "T_FORM_2_MID",
    "type": "track",
    "label": "列車編組線2",
    "shortLabel": "列車編組線",
    "pdfX": 376.7,
    "pdfY": 548,
    "verticalLabel": true,
    "labelFontSize": 5.8,
    "zones": [
      "yard",
      "north",
      "south"
    ]
  },
  "T_FORM_1_MID": {
    "id": "T_FORM_1_MID",
    "type": "track",
    "label": "列車編組線1",
    "shortLabel": "列車編組線",
    "pdfX": 394.2,
    "pdfY": 545,
    "verticalLabel": true,
    "labelFontSize": 5.8,
    "zones": [
      "yard",
      "north",
      "south"
    ]
  },
  "T_DEP_8": {
    "id": "T_DEP_8",
    "type": "track",
    "label": "到開線 (8)",
    "shortLabel": "到開線(8)",
    "pdfX": 257.8,
    "pdfY": 342,
    "verticalLabel": true,
    "zones": [
      "yard",
      "north",
      "south"
    ]
  },
  "T_DEP_7": {
    "id": "T_DEP_7",
    "type": "track",
    "label": "到開線 (7)",
    "shortLabel": "到開線(7)",
    "pdfX": 275.3,
    "pdfY": 335,
    "verticalLabel": true,
    "zones": [
      "yard",
      "north",
      "south"
    ]
  },
  "T_LOCO_HOLD_W": {
    "id": "T_LOCO_HOLD_W",
    "type": "track",
    "label": "機車停留線(西)",
    "shortLabel": "",
    "hideLabel": true,
    "pdfX": 215.4,
    "pdfY": 546,
    "zones": [
      "south",
      "yard"
    ]
  },
  "T_LOCO_HOLD_E": {
    "id": "T_LOCO_HOLD_E",
    "type": "track",
    "label": "機車停留線(東)",
    "shortLabel": "機車停留線",
    "verticalLabel": true,
    "labelFontSize": 5.4,
    "pdfX": 222.7,
    "pdfY": 546,
    "zones": [
      "south",
      "yard"
    ]
  },
  "T_DEP_9": {
    "id": "T_DEP_9",
    "type": "track",
    "label": "到開線 (9)",
    "shortLabel": "到開線(9)",
    "pdfX": 240.2,
    "pdfY": 395,
    "verticalLabel": true,
    "zones": [
      "yard",
      "north",
      "south"
    ]
  },
  "T_SAND": {
    "id": "T_SAND",
    "type": "track",
    "label": "機車加砂加油線",
    "shortLabel": "機車加砂加油線",
    "pdfX": 152.8,
    "pdfY": 342,
    "verticalLabel": true,
    "zones": [
      "yard",
      "north",
      "south"
    ]
  },
  "T_CARGO_SHUNT": {
    "id": "T_CARGO_SHUNT",
    "type": "track",
    "label": "貨物到開兼調車線",
    "shortLabel": "貨物到開兼調車線",
    "pdfX": 135.2,
    "pdfY": 322,
    "verticalLabel": true,
    "zones": [
      "yard",
      "north",
      "south"
    ]
  },
  "T_WAIT_13": {
    "id": "T_WAIT_13",
    "type": "track",
    "label": "待修車停留線 (13)",
    "shortLabel": "待修車停留線(13)",
    "pdfX": 170.3,
    "pdfY": 372,
    "verticalLabel": true,
    "zones": [
      "yard",
      "north",
      "south"
    ]
  },
  "T_WHEEL_12": {
    "id": "T_WHEEL_12",
    "type": "track",
    "label": "地下車輪床線 (12)",
    "shortLabel": "地下車輪床線(12)",
    "pdfX": 187.8,
    "pdfY": 378,
    "verticalLabel": true,
    "zones": [
      "yard",
      "north",
      "south"
    ]
  },
  "T_DEP_11": {
    "id": "T_DEP_11",
    "type": "track",
    "label": "到開線 (11)",
    "shortLabel": "到開線(11)",
    "pdfX": 205.3,
    "pdfY": 375,
    "verticalLabel": true,
    "zones": [
      "yard",
      "north",
      "south"
    ]
  },
  "T_DEP_10": {
    "id": "T_DEP_10",
    "type": "track",
    "label": "到開線 (10)",
    "shortLabel": "到開線(10)",
    "pdfX": 222.7,
    "pdfY": 385,
    "verticalLabel": true,
    "zones": [
      "yard",
      "north",
      "south"
    ]
  },
  "T_ARR_2": {
    "id": "T_ARR_2",
    "type": "track",
    "label": "到達線 (2)",
    "shortLabel": "到達線(2)",
    "pdfX": 376.7,
    "pdfY": 268,
    "verticalLabel": true,
    "zones": [
      "yard",
      "north",
      "south"
    ]
  },
  "T_ARR_3": {
    "id": "T_ARR_3",
    "type": "track",
    "label": "到達線 (3)",
    "shortLabel": "到達線(3)",
    "pdfX": 359.3,
    "pdfY": 295,
    "verticalLabel": true,
    "zones": [
      "yard",
      "north",
      "south"
    ]
  },
  "T_DEP_4": {
    "id": "T_DEP_4",
    "type": "track",
    "label": "到開線 (4)",
    "shortLabel": "到開線(4)",
    "pdfX": 341.8,
    "pdfY": 295,
    "verticalLabel": true,
    "zones": [
      "yard",
      "north",
      "south"
    ]
  },
  "T_DEP_5": {
    "id": "T_DEP_5",
    "type": "track",
    "label": "到開線 (5)",
    "shortLabel": "到開線(5)",
    "pdfX": 324.2,
    "pdfY": 298,
    "verticalLabel": true,
    "zones": [
      "yard",
      "north",
      "south"
    ]
  },
  "T_DEP_6": {
    "id": "T_DEP_6",
    "type": "track",
    "label": "到開線 (6)",
    "shortLabel": "到開線(6)",
    "pdfX": 306.7,
    "pdfY": 312,
    "verticalLabel": true,
    "zones": [
      "yard",
      "north",
      "south"
    ]
  },
  "T_ARR_1": {
    "id": "T_ARR_1",
    "type": "track",
    "label": "到達線 (1)",
    "shortLabel": "到達線(1)",
    "pdfX": 394.2,
    "pdfY": 225,
    "verticalLabel": true,
    "zones": [
      "yard",
      "north",
      "south"
    ]
  },
  "T_WEST_MAIN": {
    "id": "T_WEST_MAIN",
    "type": "track",
    "label": "MAIN LINE 西正線",
    "shortLabel": "西正線",
    "pdfX": 424,
    "pdfY": 385,
    "verticalLabel": true,
    "labelFontSize": 6.4,
    "zones": [
      "yard",
      "north",
      "south"
    ]
  },
  "T_EAST_MAIN": {
    "id": "T_EAST_MAIN",
    "type": "track",
    "label": "MAIN LINE 東正線",
    "shortLabel": "東正線",
    "pdfX": 441.4,
    "pdfY": 325,
    "verticalLabel": true,
    "labelFontSize": 6.4,
    "zones": [
      "yard",
      "north",
      "south"
    ]
  },
  "SW_342": {
    "id": "SW_342",
    "type": "turnout",
    "label": "342",
    "pdfX": 359.3,
    "pdfY": 510.4,
    "cx": 350.7,
    "cy": 507.6,
    "facing": "SW_341",
    "normal": "SW_343",
    "reverse": "T_FORM_3_MID",
    "zones": [
      "yard"
    ]
  },
  "SW_341": {
    "id": "SW_341",
    "type": "turnout",
    "label": "341",
    "pdfX": 376.7,
    "pdfY": 486.4,
    "cx": 368.1,
    "cy": 483.6,
    "facing": "SW_340",
    "normal": "SW_342",
    "reverse": "T_FORM_2_MID",
    "zones": [
      "yard"
    ]
  },
  "SW_344": {
    "id": "SW_344",
    "type": "turnout",
    "label": "344",
    "pdfX": 324.2,
    "pdfY": 558.2,
    "cx": 315.6,
    "cy": 555.4,
    "facing": "SW_343",
    "normal": "T_FORM_6",
    "reverse": "T_FORM_5",
    "zones": [
      "south"
    ]
  },
  "SW_343": {
    "id": "SW_343",
    "type": "turnout",
    "label": "343",
    "pdfX": 341.8,
    "pdfY": 534.2,
    "cx": 333.2,
    "cy": 531.4,
    "facing": "SW_342",
    "normal": "SW_344",
    "reverse": "T_FORM_4",
    "zones": [
      "south"
    ]
  },
  "SW_331": {
    "id": "SW_331",
    "type": "turnout",
    "label": "331",
    "pdfX": 275.3,
    "pdfY": 475.4,
    "cx": 267.4,
    "cy": 471.1,
    "facing": "SW_325B",
    "normal": "SW_333",
    "reverse": "SW_337",
    "zones": [
      "yard"
    ]
  },
  "SW_337": {
    "id": "SW_337",
    "type": "turnout",
    "label": "337",
    "pdfX": 275.3,
    "pdfY": 576.6,
    "cx": 283.9,
    "cy": 579.4,
    "facing": "SW_308S",
    "normal": "SW_325A",
    "reverse": "SW_331",
    "zones": [
      "south"
    ]
  },
  "SW_308S": {
    "id": "SW_308S",
    "type": "turnout",
    "label": "308",
    "pdfX": 261.5,
    "pdfY": 595.4,
    "cx": 252.6,
    "cy": 594.4,
    "facing": "SW_503",
    "normal": "SW_336B",
    "reverse": "SW_337",
    "zones": [
      "south"
    ]
  },
  "SW_340": {
    "id": "SW_340",
    "type": "turnout",
    "label": "340",
    "pdfX": 394.2,
    "pdfY": 462.5,
    "cx": 402.8,
    "cy": 465.3,
    "facing": "SW_323A",
    "normal": "T_FORM_1_MID",
    "reverse": "SW_341",
    "zones": [
      "yard"
    ]
  },
  "SW_311": {
    "id": "SW_311",
    "type": "turnout",
    "label": "311",
    "pdfX": 257.8,
    "pdfY": 220.4,
    "cx": 247.8,
    "cy": 218.3,
    "facing": "SW_306B",
    "normal": "SW_313",
    "reverse": "SW_312",
    "zones": [
      "north"
    ]
  },
  "SW_312": {
    "id": "SW_312",
    "type": "turnout",
    "label": "312",
    "pdfX": 257.8,
    "pdfY": 248.2,
    "cx": 249.6,
    "cy": 251.8,
    "facing": "SW_311",
    "normal": "T_DEP_8",
    "reverse": "T_DEP_7",
    "zones": [
      "north"
    ]
  },
  "SW_329": {
    "id": "SW_329",
    "type": "turnout",
    "label": "329",
    "pdfX": 257.8,
    "pdfY": 429,
    "cx": 249.4,
    "cy": 425.9,
    "facing": "SW_333",
    "normal": "T_DEP_8",
    "reverse": "SW_327",
    "zones": [
      "yard"
    ]
  },
  "SW_333": {
    "id": "SW_333",
    "type": "turnout",
    "label": "333",
    "pdfX": 257.8,
    "pdfY": 486.8,
    "cx": 249.9,
    "cy": 482.5,
    "facing": "SW_335A",
    "normal": "SW_329",
    "reverse": "SW_331",
    "zones": [
      "yard"
    ]
  },
  "SW_335A": {
    "id": "SW_335A",
    "type": "turnout",
    "label": "335A",
    "pdfX": 257.8,
    "pdfY": 529.6,
    "cx": 266.4,
    "cy": 532.2,
    "facing": "SW_333",
    "normal": "SW_336B",
    "reverse": "SW_335B",
    "pair": "335B",
    "zones": [
      "south"
    ]
  },
  "SW_336B": {
    "id": "SW_336B",
    "type": "turnout",
    "label": "336B",
    "pdfX": 257.8,
    "pdfY": 555.7,
    "cx": 266.4,
    "cy": 553.1,
    "facing": "SW_308S",
    "normal": "SW_335A",
    "reverse": "SW_336A",
    "pair": "336A",
    "zones": [
      "south"
    ]
  },
  "SW_712": {
    "id": "SW_712",
    "type": "turnout",
    "label": "712",
    "pdfX": 208.4,
    "pdfY": 595.4,
    "cx": 217.2,
    "cy": 597.3,
    "facing": "SW_713",
    "normal": "SW_710",
    "reverse": "T_LOCO_H3",
    "zones": [
      "south"
    ]
  },
  "SW_705": {
    "id": "SW_705",
    "type": "turnout",
    "label": "705",
    "pdfX": 215.4,
    "pdfY": 512,
    "cx": 224.2,
    "cy": 508.1,
    "facing": "SW_703",
    "normal": "T_LOCO_HOLD_E",
    "reverse": "T_LOCO_HOLD_W",
    "zones": [
      "yard"
    ]
  },
  "SW_710": {
    "id": "SW_710",
    "type": "turnout",
    "label": "710",
    "pdfX": 215.4,
    "pdfY": 580.8,
    "cx": 224,
    "cy": 582.6,
    "facing": "SW_712",
    "normal": "T_LOCO_HOLD_E",
    "reverse": "T_LOCO_HOLD_W",
    "zones": [
      "south"
    ]
  },
  "SW_704": {
    "id": "SW_704",
    "type": "turnout",
    "label": "704",
    "pdfX": 152.8,
    "pdfY": 530.4,
    "cx": 161.2,
    "cy": 533.6,
    "facing": "SW_701",
    "normal": "SW_708",
    "reverse": "SW_706",
    "zones": [
      "south"
    ]
  },
  "SW_334": {
    "id": "SW_334",
    "type": "turnout",
    "label": "334",
    "pdfX": 240.2,
    "pdfY": 504.6,
    "cx": 247.8,
    "cy": 499.8,
    "facing": "SW_336A",
    "normal": "T_DEP_9",
    "reverse": "SW_332",
    "zones": [
      "yard"
    ]
  },
  "SW_336A": {
    "id": "SW_336A",
    "type": "turnout",
    "label": "336A",
    "pdfX": 240.2,
    "pdfY": 529.6,
    "cx": 231.6,
    "cy": 532.2,
    "facing": "SW_334",
    "normal": "SW_335B",
    "reverse": "SW_336B",
    "pair": "336B",
    "zones": [
      "south"
    ]
  },
  "SW_335B": {
    "id": "SW_335B",
    "type": "turnout",
    "label": "335B",
    "pdfX": 240.2,
    "pdfY": 555.7,
    "cx": 231.6,
    "cy": 553.1,
    "facing": "SW_501",
    "normal": "SW_336A",
    "reverse": "SW_335A",
    "pair": "335A",
    "zones": [
      "south"
    ]
  },
  "SW_501": {
    "id": "SW_501",
    "type": "turnout",
    "label": "501",
    "pdfX": 240.2,
    "pdfY": 590.9,
    "cx": 231.5,
    "cy": 593,
    "facing": "SW_335B",
    "normal": "SW_502",
    "reverse": "SW_504B",
    "zones": [
      "south"
    ]
  },
  "SW_502": {
    "id": "SW_502",
    "type": "turnout",
    "label": "502",
    "pdfX": 240.2,
    "pdfY": 617.2,
    "cx": 249.1,
    "cy": 618.8,
    "facing": "SW_501",
    "normal": "SW_511",
    "reverse": "SW_715",
    "zones": [
      "south"
    ]
  },
  "SW_511": {
    "id": "SW_511",
    "type": "turnout",
    "label": "511",
    "pdfX": 240.2,
    "pdfY": 682,
    "cx": 249,
    "cy": 684,
    "facing": "SW_502",
    "normal": "SW_512",
    "reverse": "SW_513",
    "zones": [
      "south"
    ]
  },
  "SW_317B": {
    "id": "SW_317B",
    "type": "turnout",
    "label": "317B",
    "pdfX": 152.8,
    "pdfY": 406.6,
    "cx": 161.5,
    "cy": 404.3,
    "facing": "SW_318B",
    "normal": "T_SAND",
    "reverse": "SW_317A",
    "pair": "317A",
    "zones": [
      "yard"
    ]
  },
  "SW_318B": {
    "id": "SW_318B",
    "type": "turnout",
    "label": "318B",
    "pdfX": 152.8,
    "pdfY": 434.2,
    "cx": 144.6,
    "cy": 440.3,
    "facing": "SW_317B",
    "normal": "SW_701",
    "reverse": "SW_318A",
    "pair": "318A",
    "zones": [
      "yard"
    ]
  },
  "SW_701": {
    "id": "SW_701",
    "type": "turnout",
    "label": "701",
    "pdfX": 152.8,
    "pdfY": 481.9,
    "cx": 146.5,
    "cy": 486.9,
    "facing": "SW_318B",
    "normal": "SW_704",
    "reverse": "SW_702",
    "zones": [
      "yard"
    ]
  },
  "SW_708": {
    "id": "SW_708",
    "type": "turnout",
    "label": "708",
    "pdfX": 152.8,
    "pdfY": 607.4,
    "cx": 160.2,
    "cy": 602.3,
    "facing": "SW_709",
    "normal": "SW_704",
    "reverse": "SW_707",
    "zones": [
      "south"
    ]
  },
  "SW_709": {
    "id": "SW_709",
    "type": "turnout",
    "label": "709",
    "pdfX": 152.8,
    "pdfY": 627.8,
    "cx": 161.2,
    "cy": 630.9,
    "facing": "SW_708",
    "normal": "SW_711",
    "reverse": "T_TT_3",
    "zones": [
      "south"
    ]
  },
  "SW_711": {
    "id": "SW_711",
    "type": "turnout",
    "label": "711",
    "pdfX": 152.8,
    "pdfY": 660.8,
    "cx": 145.2,
    "cy": 665.6,
    "facing": "SW_709",
    "normal": "SW_720",
    "reverse": "SW_714B",
    "zones": [
      "south"
    ]
  },
  "SW_713": {
    "id": "SW_713",
    "type": "turnout",
    "label": "713",
    "pdfX": 199.7,
    "pdfY": 614.2,
    "cx": 190.9,
    "cy": 612.3,
    "facing": "SW_714A",
    "normal": "T_LOCO_H4",
    "reverse": "SW_712",
    "zones": [
      "south"
    ]
  },
  "SW_714A": {
    "id": "SW_714A",
    "type": "turnout",
    "label": "714A",
    "pdfX": 199.7,
    "pdfY": 696.8,
    "cx": 207.8,
    "cy": 692.9,
    "facing": "SW_715",
    "normal": "SW_713",
    "reverse": "SW_714B",
    "pair": "714B",
    "zones": [
      "south"
    ]
  },
  "SW_715": {
    "id": "SW_715",
    "type": "turnout",
    "label": "715",
    "pdfX": 199.7,
    "pdfY": 723.2,
    "cx": 190.8,
    "cy": 721.6,
    "facing": "T_715_S",
    "normal": "SW_714A",
    "reverse": "SW_502",
    "zones": [
      "south"
    ]
  },
  "SW_345": {
    "id": "SW_345",
    "type": "turnout",
    "label": "345",
    "pdfX": 394.2,
    "pdfY": 628.2,
    "cx": 402.6,
    "cy": 625.1,
    "facing": "SW_346",
    "normal": "T_FORM_1_MID",
    "reverse": "T_FORM_2_MID",
    "zones": [
      "south"
    ]
  },
  "SW_346": {
    "id": "SW_346",
    "type": "turnout",
    "label": "346",
    "pdfX": 394.2,
    "pdfY": 655.1,
    "cx": 402.6,
    "cy": 652,
    "facing": "T_PULLOUT_S",
    "normal": "SW_345",
    "reverse": "SW_506B",
    "zones": [
      "south"
    ]
  },
  "SW_307B": {
    "id": "SW_307B",
    "type": "turnout",
    "label": "307B",
    "pdfX": 220.8,
    "pdfY": 204.9,
    "cx": 217.5,
    "cy": 196.5,
    "facing": "T_CARGO_SHUNT",
    "normal": "T_N_SPUR",
    "reverse": "SW_307A",
    "pair": "307A",
    "zones": [
      "north"
    ]
  },
  "SW_316": {
    "id": "SW_316",
    "type": "turnout",
    "label": "316",
    "pdfX": 187.8,
    "pdfY": 275.2,
    "cx": 179.7,
    "cy": 271.3,
    "facing": "SW_315",
    "normal": "T_WAIT_13",
    "reverse": "T_WHEEL_12",
    "zones": [
      "north"
    ]
  },
  "SW_315": {
    "id": "SW_315",
    "type": "turnout",
    "label": "315",
    "pdfX": 205.3,
    "pdfY": 261.5,
    "cx": 197.2,
    "cy": 257.6,
    "facing": "SW_313",
    "normal": "SW_316",
    "reverse": "T_DEP_11",
    "zones": [
      "north"
    ]
  },
  "SW_313": {
    "id": "SW_313",
    "type": "turnout",
    "label": "313",
    "pdfX": 222.7,
    "pdfY": 247.8,
    "cx": 214.6,
    "cy": 243.9,
    "facing": "SW_311",
    "normal": "SW_315",
    "reverse": "SW_314",
    "zones": [
      "north"
    ]
  },
  "SW_306B": {
    "id": "SW_306B",
    "type": "turnout",
    "label": "306B",
    "pdfX": 306.5,
    "pdfY": 182.4,
    "cx": 314.1,
    "cy": 187.2,
    "facing": "SW_311",
    "normal": "SW_305",
    "reverse": "SW_306A",
    "pair": "306A",
    "zones": [
      "north"
    ]
  },
  "SW_307A": {
    "id": "SW_307A",
    "type": "turnout",
    "label": "307A",
    "pdfX": 252.2,
    "pdfY": 202.5,
    "cx": 257.3,
    "cy": 209.1,
    "facing": "SW_306A",
    "normal": "T_SAND",
    "reverse": "SW_307B",
    "pair": "307B",
    "zones": [
      "north"
    ]
  },
  "SW_306A": {
    "id": "SW_306A",
    "type": "turnout",
    "label": "306A",
    "pdfX": 312.4,
    "pdfY": 155.6,
    "cx": 304.8,
    "cy": 150.8,
    "facing": "SW_302A",
    "normal": "SW_307A",
    "reverse": "SW_306B",
    "pair": "306B",
    "zones": [
      "north"
    ]
  },
  "SW_356": {
    "id": "SW_356",
    "type": "turnout",
    "label": "356",
    "pdfX": 102.8,
    "pdfY": 461.4,
    "cx": 111.2,
    "cy": 464.7,
    "facing": "T_CARGO_1",
    "normal": "SW_320",
    "reverse": "T_356_N",
    "zones": [
      "yard"
    ]
  },
  "SW_314": {
    "id": "SW_314",
    "type": "turnout",
    "label": "314",
    "pdfX": 222.7,
    "pdfY": 269.5,
    "cx": 214.5,
    "cy": 273.1,
    "facing": "SW_313",
    "normal": "T_DEP_10",
    "reverse": "T_DEP_9",
    "zones": [
      "north"
    ]
  },
  "SW_332": {
    "id": "SW_332",
    "type": "turnout",
    "label": "332",
    "pdfX": 222.7,
    "pdfY": 496.2,
    "cx": 213.9,
    "cy": 500.1,
    "facing": "SW_334",
    "normal": "SW_330",
    "reverse": "T_DEP_10",
    "zones": [
      "yard"
    ]
  },
  "SW_323": {
    "id": "SW_323",
    "type": "turnout",
    "label": "323",
    "pdfX": 135.2,
    "pdfY": 493.2,
    "cx": 143,
    "cy": 499.2,
    "facing": "SW_322",
    "normal": "T_CARGO_5",
    "reverse": "T_CARGO_4",
    "zones": [
      "yard"
    ]
  },
  "SW_322": {
    "id": "SW_322",
    "type": "turnout",
    "label": "322",
    "pdfX": 135.2,
    "pdfY": 474.2,
    "cx": 142.8,
    "cy": 474.6,
    "facing": "SW_321",
    "normal": "SW_323",
    "reverse": "T_CARGO_3",
    "zones": [
      "yard"
    ]
  },
  "SW_321": {
    "id": "SW_321",
    "type": "turnout",
    "label": "321",
    "pdfX": 135.2,
    "pdfY": 451.8,
    "cx": 143.6,
    "cy": 455.1,
    "facing": "SW_320",
    "normal": "SW_322",
    "reverse": "T_CARGO_2",
    "zones": [
      "yard"
    ]
  },
  "SW_320": {
    "id": "SW_320",
    "type": "turnout",
    "label": "320",
    "pdfX": 135.2,
    "pdfY": 427.2,
    "cx": 143.2,
    "cy": 427.1,
    "facing": "SW_317A",
    "normal": "SW_321",
    "reverse": "SW_356",
    "zones": [
      "yard"
    ]
  },
  "SW_330": {
    "id": "SW_330",
    "type": "turnout",
    "label": "330",
    "pdfX": 205.3,
    "pdfY": 487.8,
    "cx": 197.8,
    "cy": 487,
    "facing": "SW_332",
    "normal": "SW_328",
    "reverse": "T_DEP_11",
    "zones": [
      "yard"
    ]
  },
  "SW_328": {
    "id": "SW_328",
    "type": "turnout",
    "label": "328",
    "pdfX": 187.8,
    "pdfY": 479.4,
    "cx": 180.3,
    "cy": 478.6,
    "facing": "SW_330",
    "normal": "SW_318A",
    "reverse": "T_WHEEL_12",
    "zones": [
      "yard"
    ]
  },
  "SW_318A": {
    "id": "SW_318A",
    "type": "turnout",
    "label": "318A",
    "pdfX": 170.3,
    "pdfY": 459.5,
    "cx": 178.9,
    "cy": 456.8,
    "facing": "SW_328",
    "normal": "T_WAIT_13",
    "reverse": "SW_318B",
    "pair": "318B",
    "zones": [
      "yard"
    ]
  },
  "SW_317A": {
    "id": "SW_317A",
    "type": "turnout",
    "label": "317A",
    "pdfX": 135.2,
    "pdfY": 374.9,
    "cx": 126.5,
    "cy": 377.2,
    "facing": "T_CARGO_SHUNT",
    "normal": "SW_320",
    "reverse": "SW_317B",
    "pair": "317B",
    "zones": [
      "yard"
    ]
  },
  "SW_703": {
    "id": "SW_703",
    "type": "turnout",
    "label": "703",
    "pdfX": 187.9,
    "pdfY": 498.9,
    "cx": 195.4,
    "cy": 499.7,
    "facing": "SW_702",
    "normal": "SW_705",
    "reverse": "T_LOCO_H1",
    "zones": [
      "yard"
    ]
  },
  "SW_702": {
    "id": "SW_702",
    "type": "turnout",
    "label": "702",
    "pdfX": 170.6,
    "pdfY": 490.5,
    "cx": 178.1,
    "cy": 491.3,
    "facing": "SW_701",
    "normal": "SW_703",
    "reverse": "T_LOCO_H2",
    "zones": [
      "yard"
    ]
  },
  "SW_304": {
    "id": "SW_304",
    "type": "turnout",
    "label": "304",
    "pdfX": 376.7,
    "pdfY": 160.8,
    "cx": 368.6,
    "cy": 156.9,
    "facing": "SW_303",
    "normal": "SW_305",
    "reverse": "SW_308",
    "zones": [
      "north"
    ]
  },
  "SW_308": {
    "id": "SW_308",
    "type": "turnout",
    "label": "308",
    "pdfX": 376.7,
    "pdfY": 192.2,
    "cx": 385.2,
    "cy": 195.2,
    "facing": "SW_304",
    "normal": "T_ARR_2",
    "reverse": "SW_309",
    "zones": [
      "north"
    ]
  },
  "SW_323B": {
    "id": "SW_323B",
    "type": "turnout",
    "label": "323B",
    "pdfX": 376.7,
    "pdfY": 341.5,
    "cx": 385.5,
    "cy": 343.6,
    "facing": "SW_324",
    "normal": "SW_323A",
    "reverse": "T_ARR_2",
    "pair": "323A",
    "zones": [
      "yard"
    ]
  },
  "SW_309": {
    "id": "SW_309",
    "type": "turnout",
    "label": "309",
    "pdfX": 359.3,
    "pdfY": 213.5,
    "cx": 350.8,
    "cy": 210.5,
    "facing": "SW_308",
    "normal": "T_DEP_4",
    "reverse": "T_ARR_3",
    "zones": [
      "north"
    ]
  },
  "SW_324": {
    "id": "SW_324",
    "type": "turnout",
    "label": "324",
    "pdfX": 359.3,
    "pdfY": 376.4,
    "cx": 350.5,
    "cy": 374.3,
    "facing": "SW_325A",
    "normal": "T_ARR_3",
    "reverse": "SW_323B",
    "zones": [
      "yard"
    ]
  },
  "SW_325A": {
    "id": "SW_325A",
    "type": "turnout",
    "label": "325A",
    "pdfX": 359.3,
    "pdfY": 388.7,
    "cx": 367.5,
    "cy": 392.4,
    "facing": "SW_324",
    "normal": "SW_337",
    "reverse": "SW_325B",
    "pair": "325B",
    "zones": [
      "yard"
    ]
  },
  "SW_310": {
    "id": "SW_310",
    "type": "turnout",
    "label": "310",
    "pdfX": 324.2,
    "pdfY": 223.7,
    "cx": 332.8,
    "cy": 226.5,
    "facing": "SW_305",
    "normal": "T_DEP_5",
    "reverse": "T_DEP_6",
    "zones": [
      "north"
    ]
  },
  "SW_326": {
    "id": "SW_326",
    "type": "turnout",
    "label": "326",
    "pdfX": 324.2,
    "pdfY": 373,
    "cx": 316,
    "cy": 369.3,
    "facing": "SW_325B",
    "normal": "T_DEP_5",
    "reverse": "T_DEP_4",
    "zones": [
      "yard"
    ]
  },
  "SW_325B": {
    "id": "SW_325B",
    "type": "turnout",
    "label": "325B",
    "pdfX": 324.2,
    "pdfY": 419.5,
    "cx": 316,
    "cy": 415.8,
    "facing": "SW_331",
    "normal": "SW_326",
    "reverse": "SW_325A",
    "pair": "325A",
    "zones": [
      "yard"
    ]
  },
  "SW_305": {
    "id": "SW_305",
    "type": "turnout",
    "label": "305",
    "pdfX": 361.3,
    "pdfY": 172.8,
    "cx": 363.4,
    "cy": 181.6,
    "facing": "SW_304",
    "normal": "SW_310",
    "reverse": "SW_306B",
    "zones": [
      "north"
    ]
  },
  "SW_303": {
    "id": "SW_303",
    "type": "turnout",
    "label": "303",
    "pdfX": 394.2,
    "pdfY": 147.1,
    "cx": 402.3,
    "cy": 151,
    "facing": "SW_302B",
    "normal": "T_ARR_1",
    "reverse": "SW_304",
    "zones": [
      "north"
    ]
  },
  "SW_11B": {
    "id": "SW_11B",
    "type": "turnout",
    "label": "11B",
    "pdfX": 394.2,
    "pdfY": 87.7,
    "cx": 386,
    "cy": 84.1,
    "facing": "SW_302B",
    "normal": "SW_301A",
    "reverse": "SW_11A",
    "pair": "11A",
    "zones": [
      "north"
    ]
  },
  "SW_11A": {
    "id": "SW_11A",
    "type": "turnout",
    "label": "11A",
    "pdfX": 424,
    "pdfY": 60.2,
    "cx": 432.3,
    "cy": 63.8,
    "facing": "N_WEST_MAIN",
    "normal": "T_WEST_MAIN",
    "reverse": "SW_11B",
    "pair": "11B",
    "zones": [
      "north"
    ]
  },
  "SW_301B": {
    "id": "SW_301B",
    "type": "turnout",
    "label": "301B",
    "pdfX": 376.7,
    "pdfY": 64.7,
    "cx": 368.5,
    "cy": 61,
    "facing": "SW_302A",
    "normal": "N_ARR2_END",
    "reverse": "SW_301A",
    "pair": "301A",
    "zones": [
      "north"
    ]
  },
  "SW_301A": {
    "id": "SW_301A",
    "type": "turnout",
    "label": "301A",
    "pdfX": 394.2,
    "pdfY": 49.2,
    "cx": 402.4,
    "cy": 52.9,
    "facing": "N_ARR1_END",
    "normal": "SW_11B",
    "reverse": "SW_301B",
    "pair": "301B",
    "zones": [
      "north"
    ]
  },
  "SW_302A": {
    "id": "SW_302A",
    "type": "turnout",
    "label": "302A",
    "pdfX": 376.7,
    "pdfY": 91.2,
    "cx": 368.4,
    "cy": 94.8,
    "facing": "SW_301B",
    "normal": "SW_306A",
    "reverse": "SW_302B",
    "pair": "302B",
    "zones": [
      "north"
    ]
  },
  "SW_302B": {
    "id": "SW_302B",
    "type": "turnout",
    "label": "302B",
    "pdfX": 394.2,
    "pdfY": 107.6,
    "cx": 402.5,
    "cy": 104,
    "facing": "SW_303",
    "normal": "SW_11B",
    "reverse": "SW_302A",
    "pair": "302A",
    "zones": [
      "north"
    ]
  },
  "SW_327": {
    "id": "SW_327",
    "type": "turnout",
    "label": "327",
    "pdfX": 275.3,
    "pdfY": 408.7,
    "cx": 283.7,
    "cy": 411.8,
    "facing": "SW_329",
    "normal": "T_DEP_6",
    "reverse": "T_DEP_7",
    "zones": [
      "yard"
    ]
  },
  "SW_323A": {
    "id": "SW_323A",
    "type": "turnout",
    "label": "323A",
    "pdfX": 394.2,
    "pdfY": 306.5,
    "cx": 403,
    "cy": 308.6,
    "facing": "T_ARR_1",
    "normal": "SW_340",
    "reverse": "SW_323B",
    "pair": "323B",
    "zones": [
      "north"
    ]
  },
  "SW_720": {
    "id": "SW_720",
    "type": "turnout",
    "label": "720",
    "pdfX": 148.1,
    "pdfY": 684,
    "cx": 156.1,
    "cy": 688.1,
    "facing": "SW_711",
    "normal": "SW_721",
    "reverse": "SW_722",
    "zones": [
      "south"
    ]
  },
  "SW_722": {
    "id": "SW_722",
    "type": "turnout",
    "label": "722",
    "pdfX": 113.2,
    "pdfY": 721.3,
    "cx": 105.2,
    "cy": 717.2,
    "facing": "SW_720",
    "normal": "SW_723",
    "reverse": "T_LM_3",
    "zones": [
      "south"
    ]
  },
  "SW_723": {
    "id": "SW_723",
    "type": "turnout",
    "label": "723",
    "pdfX": 102.5,
    "pdfY": 732.7,
    "cx": 107,
    "cy": 740.5,
    "facing": "SW_722",
    "normal": "T_LM_2",
    "reverse": "T_LM_1",
    "zones": [
      "south"
    ]
  },
  "SW_721": {
    "id": "SW_721",
    "type": "turnout",
    "label": "721",
    "pdfX": 138.5,
    "pdfY": 731.4,
    "cx": 129.7,
    "cy": 733,
    "facing": "SW_720",
    "normal": "T_LM_4",
    "reverse": "T_LM_5",
    "zones": [
      "south"
    ]
  },
  "SW_706": {
    "id": "SW_706",
    "type": "turnout",
    "label": "706",
    "pdfX": 113.8,
    "pdfY": 592.1,
    "cx": 106.4,
    "cy": 597.2,
    "facing": "SW_704",
    "normal": "T_TT_1",
    "reverse": "SW_707",
    "zones": [
      "south"
    ]
  },
  "SW_707": {
    "id": "SW_707",
    "type": "turnout",
    "label": "707",
    "pdfX": 134.3,
    "pdfY": 600.2,
    "cx": 141.7,
    "cy": 595.1,
    "facing": "SW_706",
    "normal": "SW_708",
    "reverse": "T_TT_2",
    "zones": [
      "south"
    ]
  },
  "SW_512": {
    "id": "SW_512",
    "type": "turnout",
    "label": "512",
    "pdfX": 232.8,
    "pdfY": 715.7,
    "cx": 223.8,
    "cy": 715.8,
    "facing": "SW_511",
    "normal": "T_COACH_3",
    "reverse": "T_COACH_4",
    "zones": [
      "south"
    ]
  },
  "SW_513": {
    "id": "SW_513",
    "type": "turnout",
    "label": "513",
    "pdfX": 217.8,
    "pdfY": 729.8,
    "cx": 209,
    "cy": 727.8,
    "facing": "SW_511",
    "normal": "T_COACH_1",
    "reverse": "T_COACH_2",
    "zones": [
      "south"
    ]
  },
  "SW_714B": {
    "id": "SW_714B",
    "type": "turnout",
    "label": "714B",
    "pdfX": 182.3,
    "pdfY": 682.7,
    "cx": 174.2,
    "cy": 686.6,
    "facing": "SW_711",
    "normal": "T_LOCO_M0",
    "reverse": "SW_714A",
    "pair": "714A",
    "zones": [
      "south"
    ]
  },
  "SW_506A": {
    "id": "SW_506A",
    "type": "turnout",
    "label": "506A",
    "pdfX": 337.4,
    "pdfY": 644.9,
    "cx": 338.6,
    "cy": 636,
    "facing": "SW_505",
    "normal": "SW_506B",
    "reverse": "SW_508",
    "pair": "506B",
    "zones": [
      "south"
    ]
  },
  "SW_505": {
    "id": "SW_505",
    "type": "turnout",
    "label": "505",
    "pdfX": 310,
    "pdfY": 648.5,
    "cx": 308.2,
    "cy": 657.3,
    "facing": "SW_503",
    "normal": "SW_509",
    "reverse": "SW_506A",
    "zones": [
      "south"
    ]
  },
  "SW_508": {
    "id": "SW_508",
    "type": "turnout",
    "label": "508",
    "pdfX": 355.7,
    "pdfY": 652.8,
    "cx": 362.2,
    "cy": 646.5,
    "facing": "SW_506A",
    "normal": "T_S_YARD_8",
    "reverse": "T_S_YARD_7",
    "zones": [
      "south"
    ]
  },
  "SW_504B": {
    "id": "SW_504B",
    "type": "turnout",
    "label": "504B",
    "pdfX": 267.4,
    "pdfY": 674.8,
    "cx": 258.9,
    "cy": 671.7,
    "facing": "SW_510",
    "normal": "SW_501",
    "reverse": "SW_504A",
    "pair": "504A",
    "zones": [
      "south"
    ]
  },
  "SW_510": {
    "id": "SW_510",
    "type": "turnout",
    "label": "510",
    "pdfX": 267.4,
    "pdfY": 692.5,
    "cx": 275.5,
    "cy": 696.5,
    "facing": "SW_504B",
    "normal": "T_S_YARD_2",
    "reverse": "T_S_YARD_1",
    "zones": [
      "south"
    ]
  },
  "SW_504A": {
    "id": "SW_504A",
    "type": "turnout",
    "label": "504A",
    "pdfX": 283.3,
    "pdfY": 656,
    "cx": 291.8,
    "cy": 659.1,
    "facing": "SW_503",
    "normal": "SW_507",
    "reverse": "SW_504B",
    "pair": "504B",
    "zones": [
      "south"
    ]
  },
  "SW_507": {
    "id": "SW_507",
    "type": "turnout",
    "label": "507",
    "pdfX": 283.3,
    "pdfY": 679.4,
    "cx": 275.2,
    "cy": 683.3,
    "facing": "SW_504A",
    "normal": "T_S_YARD_3",
    "reverse": "T_S_YARD_4",
    "zones": [
      "south"
    ]
  },
  "SW_509": {
    "id": "SW_509",
    "type": "turnout",
    "label": "509",
    "pdfX": 323,
    "pdfY": 656.2,
    "cx": 330.8,
    "cy": 651.7,
    "facing": "SW_505",
    "normal": "T_S_YARD_6",
    "reverse": "T_S_YARD_5",
    "zones": [
      "south"
    ]
  },
  "SW_503": {
    "id": "SW_503",
    "type": "turnout",
    "label": "503",
    "pdfX": 276.2,
    "pdfY": 628.6,
    "cx": 269.5,
    "cy": 634.6,
    "facing": "SW_308S",
    "normal": "SW_504A",
    "reverse": "SW_505",
    "zones": [
      "south"
    ]
  },
  "SW_506B": {
    "id": "SW_506B",
    "type": "turnout",
    "label": "506B",
    "pdfX": 385.3,
    "pdfY": 644.6,
    "cx": 389.8,
    "cy": 636.8,
    "facing": "SW_346",
    "normal": "T_FORM_3_MID",
    "reverse": "SW_506A",
    "pair": "506A",
    "zones": [
      "south"
    ]
  }
};

  const EDGES = [
  {
    "from": "SW_342",
    "to": "T_FORM_3_MID",
    "trackName": "列車編組線3"
  },
  {
    "from": "T_FORM_3_MID",
    "to": "SW_506B",
    "waypoints": [
      [
        359.3,
        614.2
      ]
    ],
    "trackName": "列車編組線3"
  },
  {
    "from": "SW_342",
    "to": "SW_341",
    "trackName": "342-341 股道"
  },
  {
    "from": "SW_342",
    "to": "SW_343",
    "trackName": "342-343 股道"
  },
  {
    "from": "SW_341",
    "to": "T_FORM_2_MID",
    "trackName": "列車編組線2"
  },
  {
    "from": "T_FORM_2_MID",
    "to": "SW_345",
    "waypoints": [
      [
        376.7,
        607.7
      ]
    ],
    "trackName": "列車編組線2"
  },
  {
    "from": "SW_341",
    "to": "SW_340",
    "trackName": "341-340 股道"
  },
  {
    "from": "SW_344",
    "to": "T_FORM_5",
    "trackName": "344-T_FORM_5 股道"
  },
  {
    "from": "SW_344",
    "to": "SW_343",
    "trackName": "344-343 股道"
  },
  {
    "from": "SW_344",
    "to": "T_FORM_6",
    "waypoints": [
      [
        306.7,
        582.2
      ]
    ],
    "trackName": "344-T_FORM_6 股道"
  },
  {
    "from": "SW_343",
    "to": "T_FORM_4",
    "trackName": "343-T_FORM_4 股道"
  },
  {
    "from": "SW_331",
    "to": "SW_337",
    "trackName": "331-337 股道"
  },
  {
    "from": "SW_331",
    "to": "SW_325B",
    "waypoints": [
      [
        324.2,
        443.6
      ]
    ],
    "trackName": "331-325B 股道"
  },
  {
    "from": "SW_331",
    "to": "SW_333",
    "trackName": "331-333 股道"
  },
  {
    "from": "SW_337",
    "to": "SW_325A",
    "waypoints": [
      [
        359.3,
        461.6
      ]
    ],
    "trackName": "337-325A 股道"
  },
  {
    "from": "SW_337",
    "to": "SW_308S",
    "trackName": "337-308S 股道"
  },
  {
    "from": "SW_308S",
    "to": "SW_336B",
    "waypoints": [
      [
        257.8,
        587.2
      ]
    ],
    "trackName": "308S-336B 股道"
  },
  {
    "from": "SW_308S",
    "to": "SW_503",
    "trackName": "308S-503 股道"
  },
  {
    "from": "SW_340",
    "to": "SW_323A",
    "waypoints": [
      [
        394.2,
        384
      ]
    ],
    "trackName": "340-323A 股道"
  },
  {
    "from": "SW_340",
    "to": "T_FORM_1_MID",
    "trackName": "列車編組線1"
  },
  {
    "from": "T_FORM_1_MID",
    "to": "SW_345",
    "trackName": "列車編組線1"
  },
  {
    "from": "SW_311",
    "to": "SW_312",
    "trackName": "311-312 股道"
  },
  {
    "from": "SW_311",
    "to": "SW_313",
    "trackName": "311-313 股道"
  },
  {
    "from": "SW_311",
    "to": "SW_306B",
    "trackName": "311-306B 股道"
  },
  {
    "from": "SW_312",
    "to": "T_DEP_8",
    "trackName": "到開線 (8)"
  },
  {
    "from": "T_DEP_8",
    "to": "SW_329",
    "trackName": "到開線 (8)"
  },
  {
    "from": "SW_312",
    "to": "T_DEP_7",
    "waypoints": [
      [
        275.3,
        264.2
      ]
    ],
    "trackName": "到開線 (7)"
  },
  {
    "from": "T_DEP_7",
    "to": "SW_327",
    "trackName": "到開線 (7)"
  },
  {
    "from": "SW_329",
    "to": "SW_333",
    "trackName": "329-333 股道"
  },
  {
    "from": "SW_329",
    "to": "SW_327",
    "trackName": "329-327 股道"
  },
  {
    "from": "SW_333",
    "to": "SW_335A",
    "trackName": "333-335A 股道"
  },
  {
    "from": "SW_335A",
    "to": "SW_336B",
    "trackName": "335A-336B 股道"
  },
  {
    "from": "SW_335A",
    "to": "SW_335B",
    "trackName": "335A-335B 股道"
  },
  {
    "from": "SW_336B",
    "to": "SW_336A",
    "trackName": "336B-336A 股道"
  },
  {
    "from": "SW_712",
    "to": "T_LOCO_H3",
    "trackName": "712-T_LOCO_H3 股道"
  },
  {
    "from": "SW_712",
    "to": "SW_713",
    "trackName": "712-713 股道"
  },
  {
    "from": "SW_712",
    "to": "SW_710",
    "trackName": "712-710 股道"
  },
  {
    "from": "SW_705",
    "to": "T_LOCO_HOLD_W",
    "trackName": "機車停留線(西)"
  },
  {
    "from": "T_LOCO_HOLD_W",
    "to": "SW_710",
    "trackName": "機車停留線(西)"
  },
  {
    "from": "SW_705",
    "to": "SW_703",
    "waypoints": [
      [
        202.6,
        505.9
      ]
    ],
    "trackName": "705-703 股道"
  },
  {
    "from": "SW_705",
    "to": "T_LOCO_HOLD_E",
    "waypoints": [
      [
        222.7,
        515.6
      ]
    ],
    "trackName": "機車停留線(東)"
  },
  {
    "from": "T_LOCO_HOLD_E",
    "to": "SW_710",
    "waypoints": [
      [
        222.7,
        565
      ],
      [
        218,
        575.3
      ]
    ],
    "trackName": "機車停留線(東)"
  },
  {
    "from": "T_CARGO_5",
    "to": "SW_323",
    "waypoints": [
      [
        135.2,
        511.7
      ]
    ],
    "trackName": "T_CARGO_5-323 股道"
  },
  {
    "from": "SW_704",
    "to": "SW_706",
    "waypoints": [
      [
        113.8,
        574.2
      ]
    ],
    "trackName": "704-706 股道"
  },
  {
    "from": "SW_704",
    "to": "SW_701",
    "trackName": "704-701 股道"
  },
  {
    "from": "SW_704",
    "to": "SW_708",
    "trackName": "704-708 股道"
  },
  {
    "from": "SW_314",
    "to": "T_DEP_9",
    "waypoints": [
      [
        240.2,
        285.7
      ]
    ],
    "trackName": "到開線 (9)"
  },
  {
    "from": "T_DEP_9",
    "to": "SW_334",
    "trackName": "到開線 (9)"
  },
  {
    "from": "SW_334",
    "to": "SW_336A",
    "trackName": "334-336A 股道"
  },
  {
    "from": "SW_334",
    "to": "SW_332",
    "trackName": "334-332 股道"
  },
  {
    "from": "SW_336A",
    "to": "SW_335B",
    "trackName": "336A-335B 股道"
  },
  {
    "from": "SW_335B",
    "to": "SW_501",
    "trackName": "335B-501 股道"
  },
  {
    "from": "SW_501",
    "to": "SW_502",
    "trackName": "501-502 股道"
  },
  {
    "from": "SW_501",
    "to": "SW_504B",
    "waypoints": [
      [
        267.4,
        651.7
      ]
    ],
    "trackName": "501-504B 股道"
  },
  {
    "from": "SW_502",
    "to": "SW_511",
    "trackName": "502-511 股道"
  },
  {
    "from": "SW_502",
    "to": "SW_715",
    "trackName": "502-715 股道"
  },
  {
    "from": "SW_511",
    "to": "SW_513",
    "trackName": "511-513 股道"
  },
  {
    "from": "SW_511",
    "to": "SW_512",
    "trackName": "511-512 股道"
  },
  {
    "from": "SW_307A",
    "to": "T_SAND",
    "waypoints": [
      [
        152.8,
        280.2
      ]
    ],
    "trackName": "機車加砂加油線"
  },
  {
    "from": "T_SAND",
    "to": "SW_317B",
    "trackName": "機車加砂加油線"
  },
  {
    "from": "SW_317B",
    "to": "SW_318B",
    "trackName": "317B-318B 股道"
  },
  {
    "from": "SW_317B",
    "to": "SW_317A",
    "trackName": "317B-317A 股道"
  },
  {
    "from": "SW_318B",
    "to": "SW_701",
    "trackName": "318B-701 股道"
  },
  {
    "from": "SW_318B",
    "to": "SW_318A",
    "trackName": "318B-318A 股道"
  },
  {
    "from": "SW_701",
    "to": "SW_702",
    "trackName": "701-702 股道"
  },
  {
    "from": "SW_708",
    "to": "SW_709",
    "trackName": "708-709 股道"
  },
  {
    "from": "SW_708",
    "to": "SW_707",
    "trackName": "708-707 股道"
  },
  {
    "from": "SW_709",
    "to": "SW_711",
    "trackName": "709-711 股道"
  },
  {
    "from": "SW_709",
    "to": "T_TT_3",
    "trackName": "709-T_TT_3 股道"
  },
  {
    "from": "SW_711",
    "to": "SW_720",
    "trackName": "711-720 股道"
  },
  {
    "from": "SW_711",
    "to": "SW_714B",
    "waypoints": [
      [
        182.3,
        675
      ]
    ],
    "trackName": "711-714B 股道"
  },
  {
    "from": "T_LOCO_H4",
    "to": "SW_713",
    "trackName": "T_LOCO_H4-713 股道"
  },
  {
    "from": "SW_713",
    "to": "SW_714A",
    "trackName": "713-714A 股道"
  },
  {
    "from": "SW_714A",
    "to": "SW_715",
    "trackName": "714A-715 股道"
  },
  {
    "from": "SW_714A",
    "to": "SW_714B",
    "trackName": "714A-714B 股道"
  },
  {
    "from": "SW_715",
    "to": "T_715_S",
    "trackName": "715-T_715_S 股道"
  },
  {
    "from": "SW_345",
    "to": "SW_346",
    "trackName": "345-346 股道"
  },
  {
    "from": "SW_346",
    "to": "T_PULLOUT_S",
    "trackName": "346-T_PULLOUT_S 股道"
  },
  {
    "from": "SW_346",
    "to": "SW_506B",
    "trackName": "346-506B 股道"
  },
  {
    "from": "SW_307B",
    "to": "T_CARGO_SHUNT",
    "waypoints": [
      [
        135.2,
        271.7
      ]
    ],
    "trackName": "貨物到開兼調車線"
  },
  {
    "from": "T_CARGO_SHUNT",
    "to": "SW_317A",
    "trackName": "貨物到開兼調車線"
  },
  {
    "from": "SW_307B",
    "to": "T_N_SPUR",
    "trackName": "307B-T_N_SPUR 股道"
  },
  {
    "from": "SW_307B",
    "to": "SW_307A",
    "trackName": "307B-307A 股道"
  },
  {
    "from": "SW_316",
    "to": "T_WAIT_13",
    "waypoints": [
      [
        170.3,
        288.8
      ]
    ],
    "trackName": "待修車停留線 (13)"
  },
  {
    "from": "T_WAIT_13",
    "to": "SW_318A",
    "trackName": "待修車停留線 (13)"
  },
  {
    "from": "SW_316",
    "to": "SW_315",
    "trackName": "316-315 股道"
  },
  {
    "from": "SW_316",
    "to": "T_WHEEL_12",
    "trackName": "地下車輪床線 (12)"
  },
  {
    "from": "T_WHEEL_12",
    "to": "SW_328",
    "trackName": "地下車輪床線 (12)"
  },
  {
    "from": "SW_315",
    "to": "SW_313",
    "trackName": "315-313 股道"
  },
  {
    "from": "SW_315",
    "to": "T_DEP_11",
    "trackName": "到開線 (11)"
  },
  {
    "from": "T_DEP_11",
    "to": "SW_330",
    "trackName": "到開線 (11)"
  },
  {
    "from": "SW_313",
    "to": "SW_314",
    "trackName": "313-314 股道"
  },
  {
    "from": "SW_306B",
    "to": "SW_305",
    "waypoints": [
      [
        327.4,
        166.1
      ]
    ],
    "trackName": "306B-305 股道"
  },
  {
    "from": "SW_306B",
    "to": "SW_306A",
    "trackName": "306B-306A 股道"
  },
  {
    "from": "SW_307A",
    "to": "SW_306A",
    "trackName": "307A-306A 股道"
  },
  {
    "from": "SW_306A",
    "to": "SW_302A",
    "waypoints": [
      [
        376.7,
        105.4
      ]
    ],
    "trackName": "306A-302A 股道"
  },
  {
    "from": "SW_356",
    "to": "T_356_N",
    "trackName": "356-T_356_N 股道"
  },
  {
    "from": "SW_356",
    "to": "SW_320",
    "trackName": "356-320 股道"
  },
  {
    "from": "SW_356",
    "to": "T_CARGO_1",
    "trackName": "356-T_CARGO_1 股道"
  },
  {
    "from": "SW_314",
    "to": "T_DEP_10",
    "trackName": "到開線 (10)"
  },
  {
    "from": "T_DEP_10",
    "to": "SW_332",
    "trackName": "到開線 (10)"
  },
  {
    "from": "SW_332",
    "to": "SW_330",
    "trackName": "332-330 股道"
  },
  {
    "from": "SW_323",
    "to": "T_CARGO_4",
    "trackName": "323-T_CARGO_4 股道"
  },
  {
    "from": "SW_323",
    "to": "SW_322",
    "trackName": "323-322 股道"
  },
  {
    "from": "SW_322",
    "to": "T_CARGO_3",
    "trackName": "322-T_CARGO_3 股道"
  },
  {
    "from": "SW_322",
    "to": "SW_321",
    "trackName": "322-321 股道"
  },
  {
    "from": "SW_321",
    "to": "T_CARGO_2",
    "trackName": "321-T_CARGO_2 股道"
  },
  {
    "from": "SW_321",
    "to": "SW_320",
    "trackName": "321-320 股道"
  },
  {
    "from": "SW_320",
    "to": "SW_317A",
    "trackName": "320-317A 股道"
  },
  {
    "from": "SW_330",
    "to": "SW_328",
    "trackName": "330-328 股道"
  },
  {
    "from": "SW_328",
    "to": "SW_318A",
    "waypoints": [
      [
        170.3,
        471
      ]
    ],
    "trackName": "328-318A 股道"
  },
  {
    "from": "SW_703",
    "to": "SW_702",
    "trackName": "703-702 股道"
  },
  {
    "from": "SW_703",
    "to": "T_LOCO_H1",
    "trackName": "703-T_LOCO_H1 股道"
  },
  {
    "from": "SW_702",
    "to": "T_LOCO_H2",
    "trackName": "702-T_LOCO_H2 股道"
  },
  {
    "from": "SW_304",
    "to": "SW_308",
    "trackName": "304-308 股道"
  },
  {
    "from": "SW_304",
    "to": "SW_305",
    "trackName": "304-305 股道"
  },
  {
    "from": "SW_304",
    "to": "SW_303",
    "trackName": "304-303 股道"
  },
  {
    "from": "SW_308",
    "to": "T_ARR_2",
    "trackName": "到達線 (2)"
  },
  {
    "from": "T_ARR_2",
    "to": "SW_323B",
    "trackName": "到達線 (2)"
  },
  {
    "from": "SW_308",
    "to": "SW_309",
    "trackName": "308-309 股道"
  },
  {
    "from": "SW_323B",
    "to": "SW_323A",
    "trackName": "323B-323A 股道"
  },
  {
    "from": "SW_323B",
    "to": "SW_324",
    "trackName": "323B-324 股道"
  },
  {
    "from": "SW_309",
    "to": "T_ARR_3",
    "trackName": "到達線 (3)"
  },
  {
    "from": "T_ARR_3",
    "to": "SW_324",
    "trackName": "到達線 (3)"
  },
  {
    "from": "SW_309",
    "to": "T_DEP_4",
    "waypoints": [
      [
        341.8,
        234.8
      ]
    ],
    "trackName": "到開線 (4)"
  },
  {
    "from": "T_DEP_4",
    "to": "SW_326",
    "waypoints": [
      [
        341.8,
        357.5
      ]
    ],
    "trackName": "到開線 (4)"
  },
  {
    "from": "SW_324",
    "to": "SW_325A",
    "trackName": "324-325A 股道"
  },
  {
    "from": "SW_325A",
    "to": "SW_325B",
    "trackName": "325A-325B 股道"
  },
  {
    "from": "SW_310",
    "to": "SW_305",
    "waypoints": [
      [
        324.2,
        201.8
      ]
    ],
    "trackName": "310-305 股道"
  },
  {
    "from": "SW_310",
    "to": "T_DEP_5",
    "trackName": "到開線 (5)"
  },
  {
    "from": "T_DEP_5",
    "to": "SW_326",
    "trackName": "到開線 (5)"
  },
  {
    "from": "SW_310",
    "to": "T_DEP_6",
    "waypoints": [
      [
        306.7,
        247.7
      ]
    ],
    "trackName": "到開線 (6)"
  },
  {
    "from": "T_DEP_6",
    "to": "SW_327",
    "waypoints": [
      [
        306.7,
        372.2
      ]
    ],
    "trackName": "到開線 (6)"
  },
  {
    "from": "SW_326",
    "to": "SW_325B",
    "trackName": "326-325B 股道"
  },
  {
    "from": "SW_303",
    "to": "SW_302B",
    "trackName": "303-302B 股道"
  },
  {
    "from": "SW_303",
    "to": "T_ARR_1",
    "trackName": "到達線 (1)"
  },
  {
    "from": "T_ARR_1",
    "to": "SW_323A",
    "trackName": "到達線 (1)"
  },
  {
    "from": "SW_11B",
    "to": "SW_11A",
    "trackName": "11B-11A 股道"
  },
  {
    "from": "SW_11B",
    "to": "SW_301A",
    "trackName": "11B-301A 股道"
  },
  {
    "from": "SW_11B",
    "to": "SW_302B",
    "trackName": "11B-302B 股道"
  },
  {
    "from": "SW_11A",
    "to": "N_WEST_MAIN",
    "trackName": "11A-N_WEST_MAIN 股道",
    "mainLine": true
  },
  {
    "from": "SW_11A",
    "to": "T_WEST_MAIN",
    "trackName": "MAIN LINE 西正線",
    "mainLine": true
  },
  {
    "from": "T_WEST_MAIN",
    "to": "S_WEST_MAIN",
    "trackName": "MAIN LINE 西正線",
    "mainLine": true
  },
  {
    "from": "SW_301B",
    "to": "SW_301A",
    "trackName": "301B-301A 股道"
  },
  {
    "from": "SW_301B",
    "to": "N_ARR2_END",
    "trackName": "301B-N_ARR2_END 股道"
  },
  {
    "from": "SW_301B",
    "to": "SW_302A",
    "trackName": "301B-302A 股道"
  },
  {
    "from": "SW_301A",
    "to": "N_ARR1_END",
    "trackName": "301A-N_ARR1_END 股道"
  },
  {
    "from": "SW_302A",
    "to": "SW_302B",
    "trackName": "302A-302B 股道"
  },
  {
    "from": "SW_720",
    "to": "SW_722",
    "trackName": "720-722 股道"
  },
  {
    "from": "SW_720",
    "to": "SW_721",
    "trackName": "720-721 股道"
  },
  {
    "from": "SW_722",
    "to": "SW_723",
    "trackName": "722-723 股道"
  },
  {
    "from": "SW_722",
    "to": "T_LM_3",
    "waypoints": [
      [
        106.7,
        753.7
      ]
    ],
    "trackName": "722-T_LM_3 股道"
  },
  {
    "from": "SW_723",
    "to": "T_LM_2",
    "waypoints": [
      [
        90.4,
        745.7
      ]
    ],
    "trackName": "723-T_LM_2 股道"
  },
  {
    "from": "SW_723",
    "to": "T_LM_1",
    "waypoints": [
      [
        69.4,
        740.4
      ]
    ],
    "trackName": "723-T_LM_1 股道"
  },
  {
    "from": "SW_721",
    "to": "T_LM_4",
    "waypoints": [
      [
        132.2,
        762.6
      ]
    ],
    "trackName": "721-T_LM_4 股道"
  },
  {
    "from": "SW_721",
    "to": "T_LM_5",
    "waypoints": [
      [
        154.2,
        756.1
      ]
    ],
    "trackName": "721-T_LM_5 股道"
  },
  {
    "from": "SW_706",
    "to": "SW_707",
    "trackName": "706-707 股道"
  },
  {
    "from": "SW_706",
    "to": "T_TT_1",
    "waypoints": [
      [
        113.8,
        615.1
      ]
    ],
    "trackName": "706-T_TT_1 股道"
  },
  {
    "from": "SW_707",
    "to": "T_TT_2",
    "waypoints": [
      [
        134.3,
        621.2
      ]
    ],
    "trackName": "707-T_TT_2 股道"
  },
  {
    "from": "SW_512",
    "to": "T_COACH_4",
    "waypoints": [
      [
        239.6,
        743.3
      ]
    ],
    "trackName": "512-T_COACH_4 股道"
  },
  {
    "from": "SW_512",
    "to": "T_COACH_3",
    "waypoints": [
      [
        228.7,
        734.4
      ]
    ],
    "trackName": "512-T_COACH_3 股道"
  },
  {
    "from": "SW_513",
    "to": "T_COACH_1",
    "waypoints": [
      [
        205.2,
        756.7
      ]
    ],
    "trackName": "513-T_COACH_1 股道"
  },
  {
    "from": "SW_513",
    "to": "T_COACH_2",
    "trackName": "513-T_COACH_2 股道"
  },
  {
    "from": "SW_714B",
    "to": "T_LOCO_M0",
    "trackName": "714B-T_LOCO_M0 股道"
  },
  {
    "from": "SW_506A",
    "to": "SW_506B",
    "waypoints": [
      [
        357.5,
        642.4
      ],
      [
        368.3,
        640.9
      ],
      [
        377.9,
        643.2
      ]
    ],
    "trackName": "506A-506B 股道"
  },
  {
    "from": "SW_506A",
    "to": "SW_505",
    "trackName": "506A-505 股道"
  },
  {
    "from": "SW_506A",
    "to": "SW_508",
    "trackName": "506A-508 股道"
  },
  {
    "from": "SW_505",
    "to": "SW_503",
    "trackName": "505-503 股道"
  },
  {
    "from": "SW_505",
    "to": "SW_509",
    "trackName": "505-509 股道"
  },
  {
    "from": "SW_508",
    "to": "T_S_YARD_8",
    "waypoints": [
      [
        383.3,
        664.7
      ]
    ],
    "trackName": "508-T_S_YARD_8 股道"
  },
  {
    "from": "SW_508",
    "to": "T_S_YARD_7",
    "waypoints": [
      [
        360.2,
        664.3
      ]
    ],
    "trackName": "508-T_S_YARD_7 股道"
  },
  {
    "from": "SW_504B",
    "to": "SW_510",
    "trackName": "504B-510 股道"
  },
  {
    "from": "SW_504B",
    "to": "SW_504A",
    "trackName": "504B-504A 股道"
  },
  {
    "from": "SW_510",
    "to": "T_S_YARD_2",
    "trackName": "510-T_S_YARD_2 股道"
  },
  {
    "from": "SW_510",
    "to": "T_S_YARD_1",
    "waypoints": [
      [
        253.4,
        703.1
      ]
    ],
    "trackName": "510-T_S_YARD_1 股道"
  },
  {
    "from": "SW_504A",
    "to": "SW_503",
    "waypoints": [
      [
        283.3,
        644.5
      ]
    ],
    "trackName": "504A-503 股道"
  },
  {
    "from": "SW_504A",
    "to": "SW_507",
    "trackName": "504A-507 股道"
  },
  {
    "from": "SW_507",
    "to": "T_S_YARD_3",
    "trackName": "507-T_S_YARD_3 股道"
  },
  {
    "from": "SW_507",
    "to": "T_S_YARD_4",
    "waypoints": [
      [
        300.8,
        693.1
      ]
    ],
    "trackName": "507-T_S_YARD_4 股道"
  },
  {
    "from": "SW_509",
    "to": "T_S_YARD_5",
    "trackName": "509-T_S_YARD_5 股道"
  },
  {
    "from": "SW_509",
    "to": "T_S_YARD_6",
    "waypoints": [
      [
        340.1,
        666.2
      ]
    ],
    "trackName": "509-T_S_YARD_6 股道"
  },
  {
    "from": "N_EAST_MAIN",
    "to": "T_EAST_MAIN",
    "trackName": "MAIN LINE 東正線",
    "mainLine": true
  },
  {
    "from": "T_EAST_MAIN",
    "to": "S_EAST_MAIN",
    "trackName": "MAIN LINE 東正線",
    "mainLine": true
  }
];

  const LANDMARKS = {
    platforms: [],
    crossings: [],
    buildings: [
      {
        id: 'BLD_MAINT_SHOP',
        label: '道班工房',
        pdfX: 84.0,
        pdfY: 299.0,
        w: 23,
        h: 49,
        zones: ['north', 'yard'],
      },
      {
        id: 'BLD_TURNTABLE',
        label: '轉車盤',
        pdfX: 86.0,
        pdfY: 696.0,
        w: 44,
        h: 44,
        zones: ['south'],
      },
    ],
    directions: [
      {
        id: 'DIR_N',
        label: '↑ 往台北方 (北 N)',
        flippedLabel: '↓ 往台北方 (北 N)',
        pdfX: 432.5,
        pdfY: 16.0,
        zones: ['north'],
      },
      {
        id: 'DIR_S',
        label: '↓ 往高雄方 (南 S)',
        flippedLabel: '↑ 往高雄方 (南 S)',
        pdfX: 432.5,
        pdfY: 752.0,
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
    const padX = Math.max(20, w * 0.06);
    const padY = Math.max(32, h * 0.05);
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

(function (r) { var XY = (r.XY = r.XY || {}); XY.ACTIVE_STATION_ID = "shulin-yard"; })(typeof window !== 'undefined' ? window : globalThis);
