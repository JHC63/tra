/**
 * 新竹站場站拓撲與幾何資料 — 100% 原始 AutoCAD PDF 向量精準座標版
 *
 * 座標來源：直接由 新竹站 (107年7月24日版) AutoCAD PDF 內部向量線段抽取（精度 0.1 pt）
 * 原始頁框：595 × 842（原圖原生即為 上N下S、左西右東）
 *   - 上 N 下 S：screenX = x,        screenY = y     （左:西 第一月台／右:東 機廠與調車轉盤）
 *   - 上 S 下 N：screenX = 595 - x,  screenY = 842 - y （純 180° 旋轉）
 *
 * 全站規模：
 *   - 轉轍器總數：70 座（含 188 / 190 / 172 雙開道岔、檢車股、洗車線、機廠 1~6 股與調車轉盤）
 *   - 主要正線：(1)股 西主正線 500m、(2)股 中主正線 525m、(3)股 東主正線 525m、(4)/(5)到開線、(6)股 內灣線
 */

(function (global) {
  const XY = (global.XY = global.XY || {});

  const CAD_W = 595;
  const CAD_H = 842;

  const STATION_META = {
    name: '新竹站',
    northDirLabel: '往北（基隆／北新竹方向）',
    southDirLabel: '往南（高雄／三姓橋方向）',
    sideHintNS: '左:西(第一月台) 右:東(機廠)',
    sideHintSN: '左:東(機廠) 右:西(第一月台)',
  };

  function toScreen(x, y, orientation = 'NS') {
    if (orientation === 'SN') {
      return { x: CAD_W - x, y: CAD_H - y };
    }
    return { x, y };
  }

  const NODES = {
  "T_INSP_1": {
    "id": "T_INSP_1",
    "type": "track",
    "label": "檢車1股",
    "shortLabel": "檢車1股",
    "pdfX": 379.8,
    "pdfY": 223.4,
    "labelPdfX": 379.8,
    "labelPdfY": 300,
    "bufferStop": true,
    "pullout": true,
    "verticalLabel": true,
    "zones": [
      "north"
    ]
  },
  "T_WASH_1": {
    "id": "T_WASH_1",
    "type": "track",
    "label": "洗車線 1",
    "shortLabel": "洗車線1",
    "pdfX": 379.8,
    "pdfY": 630.2,
    "labelPdfX": 379.8,
    "labelPdfY": 565,
    "bufferStop": true,
    "pullout": true,
    "verticalLabel": true,
    "zones": [
      "south"
    ]
  },
  "T_3A_N": {
    "id": "T_3A_N",
    "type": "track",
    "label": "3甲 側線",
    "shortLabel": "3甲",
    "pdfX": 304.1,
    "pdfY": 222.4,
    "bufferStop": true,
    "pullout": true,
    "hideLabel": true,
    "zones": [
      "north"
    ]
  },
  "N_YARD_4": {
    "id": "N_YARD_4",
    "type": "track",
    "label": "北端側線4",
    "shortLabel": "北牽4",
    "pdfX": 284.2,
    "pdfY": 90.6,
    "labelPdfX": 286,
    "labelPdfY": 79,
    "pullout": true,
    "zones": [
      "north"
    ]
  },
  "N_MAIN_E": {
    "id": "N_MAIN_E",
    "type": "track",
    "label": "往基隆(東正線)",
    "shortLabel": "東正線",
    "pdfX": 207.2,
    "pdfY": 90.6,
    "labelPdfX": 207.2,
    "labelPdfY": 79,
    "pullout": true,
    "zones": [
      "north"
    ]
  },
  "T_TAITANG": {
    "id": "T_TAITANG",
    "type": "track",
    "label": "臺糖線 (2)",
    "shortLabel": "臺糖線",
    "pdfX": 131.4,
    "pdfY": 444.6,
    "labelPdfX": 131.4,
    "labelPdfY": 472,
    "bufferStop": true,
    "verticalLabel": true,
    "zones": [
      "yard"
    ]
  },
  "N_MAIN_W": {
    "id": "N_MAIN_W",
    "type": "track",
    "label": "往基隆(西正線)",
    "shortLabel": "西正線",
    "pdfX": 188.5,
    "pdfY": 90.6,
    "labelPdfX": 173,
    "labelPdfY": 84,
    "pullout": true,
    "zones": [
      "north"
    ]
  },
  "N_YARD_2": {
    "id": "N_YARD_2",
    "type": "track",
    "label": "北端側線2",
    "shortLabel": "北牽2",
    "pdfX": 243.4,
    "pdfY": 90.6,
    "labelPdfX": 243.4,
    "labelPdfY": 79,
    "pullout": true,
    "zones": [
      "north"
    ]
  },
  "N_YARD_1": {
    "id": "N_YARD_1",
    "type": "track",
    "label": "北端側線1",
    "shortLabel": "北牽1",
    "pdfX": 227.5,
    "pdfY": 90.6,
    "labelPdfX": 227.5,
    "labelPdfY": 67,
    "pullout": true,
    "zones": [
      "north"
    ]
  },
  "T_164B_N": {
    "id": "T_164B_N",
    "type": "track",
    "label": "164B北側線 (3)",
    "shortLabel": "3",
    "pdfX": 150,
    "pdfY": 565.9,
    "bufferStop": true,
    "pullout": true,
    "hideLabel": true,
    "zones": [
      "south"
    ]
  },
  "T_202_S": {
    "id": "T_202_S",
    "type": "track",
    "label": "202南側線 (1)",
    "shortLabel": "1",
    "pdfX": 150,
    "pdfY": 765.6,
    "bufferStop": true,
    "pullout": true,
    "hideLabel": true,
    "zones": [
      "south"
    ]
  },
  "T_MAINT_S": {
    "id": "T_MAINT_S",
    "type": "track",
    "label": "道班房側線",
    "shortLabel": "道班側線",
    "pdfX": 126.7,
    "pdfY": 648.8,
    "bufferStop": true,
    "zones": [
      "south"
    ]
  },
  "T_RC_S": {
    "id": "T_RC_S",
    "type": "track",
    "label": "東主南延 RC 牽出線",
    "shortLabel": "RC",
    "pdfX": 209.5,
    "pdfY": 803.9,
    "labelPdfX": 224,
    "labelPdfY": 800,
    "bufferStop": true,
    "pullout": true,
    "zones": [
      "south"
    ]
  },
  "S_MAIN_E": {
    "id": "S_MAIN_E",
    "type": "track",
    "label": "往南(中/東正線)",
    "shortLabel": "東正線",
    "pdfX": 188.5,
    "pdfY": 810.1,
    "labelPdfX": 196,
    "labelPdfY": 818,
    "pullout": true,
    "zones": [
      "south"
    ]
  },
  "S_MAIN_W": {
    "id": "S_MAIN_W",
    "type": "track",
    "label": "往南(西正線)",
    "shortLabel": "西正線",
    "pdfX": 168.7,
    "pdfY": 810.1,
    "labelPdfX": 152,
    "labelPdfY": 804,
    "pullout": true,
    "zones": [
      "south"
    ]
  },
  "N_YARD_3": {
    "id": "N_YARD_3",
    "type": "track",
    "label": "北端側線3",
    "shortLabel": "北牽3",
    "pdfX": 263.2,
    "pdfY": 90.6,
    "labelPdfX": 263.2,
    "labelPdfY": 67,
    "pullout": true,
    "zones": [
      "north"
    ]
  },
  "T_TT_1": {
    "id": "T_TT_1",
    "type": "track",
    "label": "調車轉盤1線",
    "shortLabel": "轉盤1",
    "pdfX": 333.1,
    "pdfY": 628.3,
    "bufferStop": true,
    "hideLabel": true,
    "zones": [
      "south"
    ]
  },
  "T_TT_2": {
    "id": "T_TT_2",
    "type": "track",
    "label": "調車轉盤2線",
    "shortLabel": "轉盤2",
    "pdfX": 314.5,
    "pdfY": 625.8,
    "bufferStop": true,
    "hideLabel": true,
    "zones": [
      "south"
    ]
  },
  "T_FUEL": {
    "id": "T_FUEL",
    "type": "track",
    "label": "加油線",
    "shortLabel": "加油線",
    "pdfX": 298.2,
    "pdfY": 620.2,
    "bufferStop": true,
    "zones": [
      "south"
    ]
  },
  "T_SHOP_1": {
    "id": "T_SHOP_1",
    "type": "track",
    "label": "機廠1股",
    "shortLabel": "機廠1股",
    "pdfX": 428.4,
    "pdfY": 631.1,
    "labelPdfX": 428.4,
    "labelPdfY": 582,
    "bufferStop": true,
    "verticalLabel": true,
    "labelFontSize": 5.6,
    "zones": [
      "south"
    ]
  },
  "T_RC3": {
    "id": "T_RC3",
    "type": "track",
    "label": "RC 3 側線",
    "shortLabel": "RC3",
    "pdfX": 418.6,
    "pdfY": 633.1,
    "labelPdfX": 416,
    "labelPdfY": 635,
    "bufferStop": true,
    "zones": [
      "south"
    ]
  },
  "T_WASH_2": {
    "id": "T_WASH_2",
    "type": "track",
    "label": "洗車線 2",
    "shortLabel": "洗車線2",
    "pdfX": 399.2,
    "pdfY": 637.2,
    "labelPdfX": 399.2,
    "labelPdfY": 565,
    "bufferStop": true,
    "pullout": true,
    "verticalLabel": true,
    "zones": [
      "south"
    ]
  },
  "T_SHOP_2": {
    "id": "T_SHOP_2",
    "type": "track",
    "label": "機廠2股",
    "shortLabel": "機廠2股",
    "pdfX": 446.9,
    "pdfY": 632.3,
    "labelPdfX": 446.9,
    "labelPdfY": 575,
    "bufferStop": true,
    "verticalLabel": true,
    "zones": [
      "south"
    ]
  },
  "T_SHOP_3": {
    "id": "T_SHOP_3",
    "type": "track",
    "label": "機廠3股",
    "shortLabel": "機廠3股",
    "pdfX": 465,
    "pdfY": 626.2,
    "labelPdfX": 465,
    "labelPdfY": 594,
    "bufferStop": true,
    "verticalLabel": true,
    "labelFontSize": 5.5,
    "zones": [
      "south"
    ]
  },
  "T_INSP_2": {
    "id": "T_INSP_2",
    "type": "track",
    "label": "檢車2股 (3甲)",
    "shortLabel": "檢車2股",
    "pdfX": 406.3,
    "pdfY": 223.4,
    "labelPdfX": 406.3,
    "labelPdfY": 300,
    "bufferStop": true,
    "pullout": true,
    "verticalLabel": true,
    "zones": [
      "north"
    ]
  },
  "T_ELEC_DEPOT": {
    "id": "T_ELEC_DEPOT",
    "type": "track",
    "label": "電力段車庫",
    "shortLabel": "電力段車庫",
    "pdfX": 431.9,
    "pdfY": 299.3,
    "bufferStop": true,
    "hideLabel": true,
    "zones": [
      "north"
    ]
  },
  "T_SHOP_5": {
    "id": "T_SHOP_5",
    "type": "track",
    "label": "機廠5股",
    "shortLabel": "機廠5股",
    "pdfX": 489.8,
    "pdfY": 617.6,
    "labelPdfX": 489.8,
    "labelPdfY": 572,
    "bufferStop": true,
    "verticalLabel": true,
    "zones": [
      "south"
    ]
  },
  "T_SHOP_6": {
    "id": "T_SHOP_6",
    "type": "track",
    "label": "機廠6股",
    "shortLabel": "機廠6股",
    "pdfX": 514,
    "pdfY": 613.1,
    "labelPdfX": 514,
    "labelPdfY": 572,
    "bufferStop": true,
    "verticalLabel": true,
    "zones": [
      "south"
    ]
  },
  "T_SHOP_4": {
    "id": "T_SHOP_4",
    "type": "track",
    "label": "機廠4股",
    "shortLabel": "機廠4股",
    "pdfX": 475.9,
    "pdfY": 620.3,
    "labelPdfX": 475.9,
    "labelPdfY": 598,
    "bufferStop": true,
    "verticalLabel": true,
    "labelFontSize": 5.5,
    "zones": [
      "south"
    ]
  },
  "T_TT_3": {
    "id": "T_TT_3",
    "type": "track",
    "label": "調車轉盤3線",
    "shortLabel": "轉盤3",
    "pdfX": 292.1,
    "pdfY": 662.6,
    "bufferStop": true,
    "hideLabel": true,
    "zones": [
      "south"
    ]
  },
  "T_6_NEIWAN": {
    "id": "T_6_NEIWAN",
    "type": "track",
    "label": "(6)股 內灣線",
    "shortLabel": "(6)內灣線",
    "verticalLabel": true,
    "pdfX": 314.5,
    "pdfY": 455,
    "zones": [
      "yard",
      "north",
      "south"
    ]
  },
  "T_5_LOOP": {
    "id": "T_5_LOOP",
    "type": "track",
    "label": "(5)股 到開線",
    "shortLabel": "(5)到開線",
    "verticalLabel": true,
    "pdfX": 258.5,
    "pdfY": 455,
    "zones": [
      "yard",
      "north",
      "south"
    ]
  },
  "T_4_LOOP": {
    "id": "T_4_LOOP",
    "type": "track",
    "label": "(4)股 到開線",
    "shortLabel": "(4)到開線",
    "verticalLabel": true,
    "pdfX": 239.9,
    "pdfY": 455,
    "zones": [
      "yard",
      "north",
      "south"
    ]
  },
  "T_3_MAIN": {
    "id": "T_3_MAIN",
    "type": "track",
    "label": "(3)股 東主正線 (525m)",
    "shortLabel": "(3)東主正線",
    "length": "525m",
    "verticalLabel": true,
    "pdfX": 207.2,
    "pdfY": 458,
    "zones": [
      "yard",
      "north",
      "south"
    ]
  },
  "T_2_MAIN": {
    "id": "T_2_MAIN",
    "type": "track",
    "label": "(2)股 中主正線 (525m)",
    "shortLabel": "(2)中主正線",
    "length": "525m",
    "verticalLabel": true,
    "pdfX": 188.5,
    "pdfY": 458,
    "zones": [
      "yard",
      "north",
      "south"
    ]
  },
  "T_1_MAIN": {
    "id": "T_1_MAIN",
    "type": "track",
    "label": "(1)股 西主正線 (500m)",
    "shortLabel": "(1)西主正線",
    "length": "500m",
    "verticalLabel": true,
    "pdfX": 168.7,
    "pdfY": 458,
    "zones": [
      "yard",
      "north",
      "south"
    ]
  },
  "SW_174A": {
    "id": "SW_174A",
    "type": "turnout",
    "label": "174A",
    "pdfX": 314.5,
    "pdfY": 535.4,
    "cx": 305.5,
    "cy": 532.2,
    "facing": "SW_166",
    "normal": "T_6_NEIWAN",
    "reverse": "SW_174B",
    "pair": "174B",
    "zones": [
      "south"
    ]
  },
  "SW_172": {
    "id": "SW_172",
    "type": "turnout",
    "label": "172",
    "pdfX": 239.8,
    "pdfY": 564.5,
    "cx": 248.6,
    "cy": 568,
    "facing": "SW_168B",
    "normal": "T_5_LOOP",
    "reverse": "T_4_LOOP",
    "zones": [
      "south"
    ]
  },
  "SW_168B": {
    "id": "SW_168B",
    "type": "turnout",
    "label": "168B",
    "pdfX": 224.7,
    "pdfY": 580.3,
    "cx": 215.9,
    "cy": 576.6,
    "facing": "SW_172",
    "normal": "SW_168A",
    "reverse": "SW_166",
    "pair": "168A",
    "zones": [
      "south"
    ]
  },
  "SW_168A": {
    "id": "SW_168A",
    "type": "turnout",
    "label": "168A",
    "pdfX": 208.4,
    "pdfY": 597.4,
    "cx": 199.5,
    "cy": 594.1,
    "facing": "SW_162B",
    "normal": "SW_170B",
    "reverse": "SW_168B",
    "pair": "168B",
    "zones": [
      "south"
    ]
  },
  "SW_185": {
    "id": "SW_185",
    "type": "turnout",
    "label": "185",
    "pdfX": 379.8,
    "pdfY": 391.1,
    "cx": 388.3,
    "cy": 386.8,
    "facing": "SW_191",
    "normal": "T_INSP_1",
    "reverse": "SW_177A",
    "zones": [
      "yard"
    ]
  },
  "SW_191": {
    "id": "SW_191",
    "type": "turnout",
    "label": "191",
    "pdfX": 379.8,
    "pdfY": 426.4,
    "cx": 371.1,
    "cy": 422.5,
    "facing": "SW_193",
    "normal": "SW_185",
    "reverse": "SW_187",
    "zones": [
      "yard"
    ]
  },
  "SW_193": {
    "id": "SW_193",
    "type": "turnout",
    "label": "193",
    "pdfX": 379.8,
    "pdfY": 446.5,
    "cx": 388.1,
    "cy": 442,
    "facing": "SW_197A",
    "normal": "SW_191",
    "reverse": "SW_189",
    "zones": [
      "yard"
    ]
  },
  "SW_197A": {
    "id": "SW_197A",
    "type": "turnout",
    "label": "197A",
    "pdfX": 379.8,
    "pdfY": 460,
    "cx": 371.8,
    "cy": 464.1,
    "facing": "SW_193",
    "normal": "SW_178",
    "reverse": "SW_197B",
    "pair": "197B",
    "zones": [
      "yard"
    ]
  },
  "SW_178": {
    "id": "SW_178",
    "type": "turnout",
    "label": "178",
    "pdfX": 379.8,
    "pdfY": 471.4,
    "cx": 371.8,
    "cy": 477.4,
    "facing": "SW_197A",
    "normal": "SW_176B",
    "reverse": "SW_182",
    "zones": [
      "yard"
    ]
  },
  "SW_176B": {
    "id": "SW_176B",
    "type": "turnout",
    "label": "176B",
    "pdfX": 379.8,
    "pdfY": 479,
    "cx": 386.4,
    "cy": 485.2,
    "facing": "SW_178",
    "normal": "T_WASH_1",
    "reverse": "SW_176A",
    "pair": "176A",
    "zones": [
      "yard"
    ]
  },
  "SW_176A": {
    "id": "SW_176A",
    "type": "turnout",
    "label": "176A",
    "pdfX": 333.1,
    "pdfY": 499.8,
    "cx": 325.1,
    "cy": 494.6,
    "facing": "SW_174B",
    "normal": "SW_189",
    "reverse": "SW_176B",
    "pair": "176B",
    "zones": [
      "yard"
    ]
  },
  "SW_189": {
    "id": "SW_189",
    "type": "turnout",
    "label": "189",
    "pdfX": 333.1,
    "pdfY": 416.3,
    "cx": 341.5,
    "cy": 411.8,
    "facing": "SW_183",
    "normal": "SW_193",
    "reverse": "SW_176A",
    "zones": [
      "yard"
    ]
  },
  "SW_174B": {
    "id": "SW_174B",
    "type": "turnout",
    "label": "174B",
    "pdfX": 333.1,
    "pdfY": 512.4,
    "cx": 342.1,
    "cy": 515.6,
    "facing": "SW_176A",
    "normal": "SW_192",
    "reverse": "SW_174A",
    "pair": "174A",
    "zones": [
      "yard"
    ]
  },
  "SW_192": {
    "id": "SW_192",
    "type": "turnout",
    "label": "192",
    "pdfX": 333.1,
    "pdfY": 547.2,
    "cx": 342,
    "cy": 550.6,
    "facing": "SW_174B",
    "normal": "T_TT_1",
    "reverse": "SW_194",
    "zones": [
      "south"
    ]
  },
  "SW_183": {
    "id": "SW_183",
    "type": "turnout",
    "label": "183",
    "pdfX": 314.5,
    "pdfY": 403.8,
    "cx": 306.1,
    "cy": 408.3,
    "facing": "SW_177B",
    "normal": "T_6_NEIWAN",
    "reverse": "SW_189",
    "zones": [
      "yard"
    ]
  },
  "SW_177A": {
    "id": "SW_177A",
    "type": "turnout",
    "label": "177A",
    "pdfX": 314.5,
    "pdfY": 343.4,
    "cx": 306,
    "cy": 347.7,
    "facing": "SW_167B",
    "normal": "SW_177B",
    "reverse": "SW_185",
    "pair": "177B",
    "zones": [
      "north"
    ]
  },
  "SW_177B": {
    "id": "SW_177B",
    "type": "turnout",
    "label": "177B",
    "pdfX": 312.1,
    "pdfY": 390.1,
    "cx": 302.7,
    "cy": 391.7,
    "facing": "SW_183",
    "normal": "SW_173B",
    "reverse": "SW_177A",
    "pair": "177A",
    "zones": [
      "yard"
    ]
  },
  "SW_167B": {
    "id": "SW_167B",
    "type": "turnout",
    "label": "167B",
    "pdfX": 307.1,
    "pdfY": 291.8,
    "cx": 316.1,
    "cy": 288.7,
    "facing": "SW_177A",
    "normal": "T_3A_N",
    "reverse": "SW_167A",
    "pair": "167A",
    "zones": [
      "north"
    ]
  },
  "SW_153A": {
    "id": "SW_153A",
    "type": "turnout",
    "label": "153A",
    "pdfX": 284.2,
    "pdfY": 118.1,
    "cx": 292.8,
    "cy": 122,
    "facing": "N_YARD_4",
    "normal": "SW_167A",
    "reverse": "SW_153B",
    "pair": "153B",
    "zones": [
      "north"
    ]
  },
  "SW_167A": {
    "id": "SW_167A",
    "type": "turnout",
    "label": "167A",
    "pdfX": 284.2,
    "pdfY": 249.7,
    "cx": 275,
    "cy": 252,
    "facing": "SW_153A",
    "normal": "SW_173B",
    "reverse": "SW_167B",
    "pair": "167B",
    "zones": [
      "north"
    ]
  },
  "SW_173B": {
    "id": "SW_173B",
    "type": "turnout",
    "label": "173B",
    "pdfX": 292.7,
    "pdfY": 328.9,
    "cx": 301.4,
    "cy": 325,
    "facing": "SW_177B",
    "normal": "SW_167A",
    "reverse": "SW_173A",
    "pair": "173A",
    "zones": [
      "north"
    ]
  },
  "SW_181B": {
    "id": "SW_181B",
    "type": "turnout",
    "label": "181B",
    "pdfX": 239.9,
    "pdfY": 345.5,
    "cx": 249.1,
    "cy": 343.2,
    "facing": "T_4_LOOP",
    "normal": "SW_165A",
    "reverse": "SW_171B",
    "zones": [
      "north"
    ]
  },
  "SW_151B": {
    "id": "SW_151B",
    "type": "turnout",
    "label": "151B",
    "pdfX": 207.2,
    "pdfY": 126.6,
    "cx": 216.3,
    "cy": 123.9,
    "facing": "SW_155A",
    "normal": "N_MAIN_E",
    "reverse": "SW_151A",
    "pair": "151A",
    "zones": [
      "north"
    ]
  },
  "SW_155A": {
    "id": "SW_155A",
    "type": "turnout",
    "label": "155A",
    "pdfX": 207.2,
    "pdfY": 157.1,
    "cx": 198.1,
    "cy": 159.8,
    "facing": "SW_151B",
    "normal": "SW_169A",
    "reverse": "SW_155B",
    "pair": "155B",
    "zones": [
      "north"
    ]
  },
  "SW_169A": {
    "id": "SW_169A",
    "type": "turnout",
    "label": "169A",
    "pdfX": 207.2,
    "pdfY": 248.4,
    "cx": 216.4,
    "cy": 250.8,
    "facing": "SW_155A",
    "normal": "SW_171A",
    "reverse": "SW_169B",
    "pair": "169B",
    "zones": [
      "north"
    ]
  },
  "SW_171A": {
    "id": "SW_171A",
    "type": "turnout",
    "label": "171A",
    "pdfX": 207.2,
    "pdfY": 289.4,
    "cx": 198.7,
    "cy": 287.8,
    "facing": "SW_169A",
    "normal": "T_3_MAIN",
    "reverse": "SW_171B",
    "pair": "171B",
    "zones": [
      "north"
    ]
  },
  "SW_169B": {
    "id": "SW_169B",
    "type": "turnout",
    "label": "169B",
    "pdfX": 188.5,
    "pdfY": 281.3,
    "cx": 179.3,
    "cy": 278.9,
    "facing": "SW_175A",
    "normal": "SW_163",
    "reverse": "SW_169A",
    "pair": "169A",
    "zones": [
      "north"
    ]
  },
  "SW_175A": {
    "id": "SW_175A",
    "type": "turnout",
    "label": "175A",
    "pdfX": 188.5,
    "pdfY": 294.1,
    "cx": 197.1,
    "cy": 301.3,
    "facing": "SW_169B",
    "normal": "T_2_MAIN",
    "reverse": "SW_175B",
    "pair": "175B",
    "zones": [
      "north"
    ]
  },
  "SW_175B": {
    "id": "SW_175B",
    "type": "turnout",
    "label": "175B",
    "pdfX": 168.7,
    "pdfY": 324.2,
    "cx": 159.6,
    "cy": 321.5,
    "facing": "T_1_MAIN",
    "normal": "SW_163",
    "reverse": "SW_175A",
    "pair": "175A",
    "zones": [
      "north"
    ]
  },
  "SW_159": {
    "id": "SW_159",
    "type": "turnout",
    "label": "159",
    "pdfX": 188.5,
    "pdfY": 192.8,
    "cx": 197.4,
    "cy": 196,
    "facing": "SW_151A",
    "normal": "SW_163",
    "reverse": "T_TAITANG",
    "zones": [
      "north"
    ]
  },
  "SW_151A": {
    "id": "SW_151A",
    "type": "turnout",
    "label": "151A",
    "pdfX": 188.5,
    "pdfY": 98.5,
    "cx": 179.4,
    "cy": 101.2,
    "facing": "N_MAIN_W",
    "normal": "SW_159",
    "reverse": "SW_151B",
    "pair": "151B",
    "zones": [
      "north"
    ]
  },
  "SW_163": {
    "id": "SW_163",
    "type": "turnout",
    "label": "163",
    "pdfX": 184.5,
    "pdfY": 229.2,
    "cx": 175,
    "cy": 228.7,
    "facing": "SW_159",
    "normal": "SW_175B",
    "reverse": "SW_169B",
    "zones": [
      "north"
    ]
  },
  "SW_157B": {
    "id": "SW_157B",
    "type": "turnout",
    "label": "157B",
    "pdfX": 243.4,
    "pdfY": 189,
    "cx": 229,
    "cy": 183.5,
    "facing": "SW_161B",
    "normal": "N_YARD_2",
    "reverse": "SW_157A",
    "pair": "157A",
    "zones": [
      "north"
    ]
  },
  "SW_161B": {
    "id": "SW_161B",
    "type": "turnout",
    "label": "161B",
    "pdfX": 243.4,
    "pdfY": 226.1,
    "cx": 252.6,
    "cy": 223.6,
    "facing": "SW_165A",
    "normal": "SW_157B",
    "reverse": "SW_161A",
    "pair": "161A",
    "zones": [
      "north"
    ]
  },
  "SW_165A": {
    "id": "SW_165A",
    "type": "turnout",
    "label": "165A",
    "pdfX": 243.4,
    "pdfY": 246.7,
    "cx": 234.5,
    "cy": 250.1,
    "facing": "SW_161B",
    "normal": "SW_181B",
    "reverse": "SW_165B",
    "pair": "165B",
    "zones": [
      "north"
    ]
  },
  "SW_155B": {
    "id": "SW_155B",
    "type": "turnout",
    "label": "155B",
    "pdfX": 227.3,
    "pdfY": 188.5,
    "cx": 242,
    "cy": 187.7,
    "facing": "SW_161A",
    "normal": "N_YARD_1",
    "reverse": "SW_155A",
    "pair": "155A",
    "zones": [
      "north"
    ]
  },
  "SW_161A": {
    "id": "SW_161A",
    "type": "turnout",
    "label": "161A",
    "pdfX": 227.2,
    "pdfY": 198.4,
    "cx": 218,
    "cy": 200.8,
    "facing": "SW_155B",
    "normal": "SW_171B",
    "reverse": "SW_161B",
    "pair": "161B",
    "zones": [
      "north"
    ]
  },
  "SW_171B": {
    "id": "SW_171B",
    "type": "turnout",
    "label": "171B",
    "pdfX": 225.2,
    "pdfY": 315.1,
    "cx": 234.3,
    "cy": 312.4,
    "facing": "SW_181B",
    "normal": "SW_161A",
    "reverse": "SW_171A",
    "pair": "171A",
    "zones": [
      "north"
    ]
  },
  "SW_173A": {
    "id": "SW_173A",
    "type": "turnout",
    "label": "173A",
    "pdfX": 270.1,
    "pdfY": 301,
    "cx": 261.4,
    "cy": 304.9,
    "facing": "SW_165B",
    "normal": "T_5_LOOP",
    "reverse": "SW_173B",
    "pair": "173B",
    "zones": [
      "north"
    ]
  },
  "SW_165B": {
    "id": "SW_165B",
    "type": "turnout",
    "label": "165B",
    "pdfX": 265.2,
    "pdfY": 271.3,
    "cx": 273.8,
    "cy": 267.2,
    "facing": "SW_173A",
    "normal": "SW_157A",
    "reverse": "SW_165A",
    "pair": "165A",
    "zones": [
      "north"
    ]
  },
  "SW_164B": {
    "id": "SW_164B",
    "type": "turnout",
    "label": "164B",
    "pdfX": 150,
    "pdfY": 616,
    "cx": 141,
    "cy": 612.9,
    "facing": "SW_202",
    "normal": "T_164B_N",
    "reverse": "SW_164A",
    "pair": "164A",
    "zones": [
      "south"
    ]
  },
  "SW_202": {
    "id": "SW_202",
    "type": "turnout",
    "label": "202",
    "pdfX": 150,
    "pdfY": 739.9,
    "cx": 158.7,
    "cy": 736,
    "facing": "T_202_S",
    "normal": "SW_164B",
    "reverse": "T_MAINT_S",
    "zones": [
      "south"
    ]
  },
  "SW_162B": {
    "id": "SW_162B",
    "type": "turnout",
    "label": "162B",
    "pdfX": 209.4,
    "pdfY": 618.8,
    "cx": 218.5,
    "cy": 621.4,
    "facing": "SW_168A",
    "normal": "SW_160",
    "reverse": "SW_162A",
    "pair": "162A",
    "zones": [
      "south"
    ]
  },
  "SW_166": {
    "id": "SW_166",
    "type": "turnout",
    "label": "166",
    "pdfX": 222.8,
    "pdfY": 644.4,
    "cx": 233.3,
    "cy": 646.3,
    "facing": "SW_160",
    "normal": "SW_174A",
    "reverse": "SW_168B",
    "zones": [
      "south"
    ]
  },
  "SW_160": {
    "id": "SW_160",
    "type": "turnout",
    "label": "160",
    "pdfX": 209.5,
    "pdfY": 659.4,
    "cx": 200.6,
    "cy": 656,
    "facing": "SW_158",
    "normal": "SW_162B",
    "reverse": "SW_166",
    "zones": [
      "south"
    ]
  },
  "SW_158": {
    "id": "SW_158",
    "type": "turnout",
    "label": "158",
    "pdfX": 209.5,
    "pdfY": 684.7,
    "cx": 201.5,
    "cy": 679,
    "facing": "SW_154B",
    "normal": "SW_160",
    "reverse": "SW_198",
    "zones": [
      "south"
    ]
  },
  "SW_154B": {
    "id": "SW_154B",
    "type": "turnout",
    "label": "154B",
    "pdfX": 209.5,
    "pdfY": 699,
    "cx": 218.4,
    "cy": 702.2,
    "facing": "SW_158",
    "normal": "T_RC_S",
    "reverse": "SW_154A",
    "pair": "154A",
    "zones": [
      "south"
    ]
  },
  "SW_154A": {
    "id": "SW_154A",
    "type": "turnout",
    "label": "154A",
    "pdfX": 188.5,
    "pdfY": 724.7,
    "cx": 179.6,
    "cy": 721.5,
    "facing": "SW_152B",
    "normal": "SW_156A",
    "reverse": "SW_154B",
    "pair": "154B",
    "zones": [
      "south"
    ]
  },
  "SW_156A": {
    "id": "SW_156A",
    "type": "turnout",
    "label": "156A",
    "pdfX": 188.5,
    "pdfY": 692,
    "cx": 196.6,
    "cy": 691.4,
    "facing": "SW_154A",
    "normal": "SW_162A",
    "reverse": "SW_156B",
    "pair": "156B",
    "zones": [
      "south"
    ]
  },
  "SW_156B": {
    "id": "SW_156B",
    "type": "turnout",
    "label": "156B",
    "pdfX": 168.7,
    "pdfY": 664.1,
    "cx": 159.6,
    "cy": 667,
    "facing": "SW_164A",
    "normal": "SW_152A",
    "reverse": "SW_156A",
    "pair": "156A",
    "zones": [
      "south"
    ]
  },
  "SW_162A": {
    "id": "SW_162A",
    "type": "turnout",
    "label": "162A",
    "pdfX": 188.5,
    "pdfY": 662.9,
    "cx": 179.2,
    "cy": 661.2,
    "facing": "SW_156A",
    "normal": "SW_170A",
    "reverse": "SW_162B",
    "pair": "162B",
    "zones": [
      "south"
    ]
  },
  "SW_152B": {
    "id": "SW_152B",
    "type": "turnout",
    "label": "152B",
    "pdfX": 188.5,
    "pdfY": 759.7,
    "cx": 197.5,
    "cy": 762.9,
    "facing": "SW_154A",
    "normal": "S_MAIN_E",
    "reverse": "SW_152A",
    "pair": "152A",
    "zones": [
      "south"
    ]
  },
  "SW_170B": {
    "id": "SW_170B",
    "type": "turnout",
    "label": "170B",
    "pdfX": 207.2,
    "pdfY": 534.4,
    "cx": 216.5,
    "cy": 536.3,
    "facing": "T_3_MAIN",
    "normal": "SW_168A",
    "reverse": "SW_170A",
    "pair": "170A",
    "zones": [
      "south"
    ]
  },
  "SW_170A": {
    "id": "SW_170A",
    "type": "turnout",
    "label": "170A",
    "pdfX": 188.5,
    "pdfY": 578.2,
    "cx": 179.2,
    "cy": 576.3,
    "facing": "SW_162A",
    "normal": "T_2_MAIN",
    "reverse": "SW_170B",
    "pair": "170B",
    "zones": [
      "south"
    ]
  },
  "SW_164A": {
    "id": "SW_164A",
    "type": "turnout",
    "label": "164A",
    "pdfX": 168.7,
    "pdfY": 592.1,
    "cx": 177.7,
    "cy": 595.2,
    "facing": "T_1_MAIN",
    "normal": "SW_156B",
    "reverse": "SW_164B",
    "pair": "164B",
    "zones": [
      "south"
    ]
  },
  "SW_152A": {
    "id": "SW_152A",
    "type": "turnout",
    "label": "152A",
    "pdfX": 168.7,
    "pdfY": 784,
    "cx": 159.7,
    "cy": 780.8,
    "facing": "S_MAIN_W",
    "normal": "SW_156B",
    "reverse": "SW_152B",
    "pair": "152B",
    "zones": [
      "south"
    ]
  },
  "SW_153B": {
    "id": "SW_153B",
    "type": "turnout",
    "label": "153B",
    "pdfX": 263.2,
    "pdfY": 136.3,
    "cx": 254.6,
    "cy": 132.4,
    "facing": "SW_157A",
    "normal": "N_YARD_3",
    "reverse": "SW_153A",
    "pair": "153A",
    "zones": [
      "north"
    ]
  },
  "SW_157A": {
    "id": "SW_157A",
    "type": "turnout",
    "label": "157A",
    "pdfX": 263.2,
    "pdfY": 169.7,
    "cx": 272,
    "cy": 173.4,
    "facing": "SW_153B",
    "normal": "SW_165B",
    "reverse": "SW_157B",
    "pair": "157B",
    "zones": [
      "north"
    ]
  },
  "SW_194": {
    "id": "SW_194",
    "type": "turnout",
    "label": "194",
    "pdfX": 314.5,
    "pdfY": 568,
    "cx": 305.6,
    "cy": 564.6,
    "facing": "SW_192",
    "normal": "SW_196",
    "reverse": "T_TT_2",
    "zones": [
      "south"
    ]
  },
  "SW_196": {
    "id": "SW_196",
    "type": "turnout",
    "label": "196",
    "pdfX": 298.2,
    "pdfY": 586.1,
    "cx": 289.3,
    "cy": 582.7,
    "facing": "SW_194",
    "normal": "SW_198",
    "reverse": "T_FUEL",
    "zones": [
      "south"
    ]
  },
  "SW_198": {
    "id": "SW_198",
    "type": "turnout",
    "label": "198",
    "pdfX": 229.3,
    "pdfY": 662.7,
    "cx": 223.8,
    "cy": 655.7,
    "facing": "SW_158",
    "normal": "SW_196",
    "reverse": "T_TT_3",
    "zones": [
      "south"
    ]
  },
  "SW_182": {
    "id": "SW_182",
    "type": "turnout",
    "label": "182",
    "pdfX": 399.2,
    "pdfY": 480.6,
    "cx": 409.9,
    "cy": 474.9,
    "facing": "SW_178",
    "normal": "SW_186",
    "reverse": "T_WASH_2",
    "zones": [
      "yard"
    ]
  },
  "SW_186": {
    "id": "SW_186",
    "type": "turnout",
    "label": "186",
    "pdfX": 418.6,
    "pdfY": 489.8,
    "cx": 426.6,
    "cy": 484.7,
    "facing": "SW_182",
    "normal": "T_SHOP_1",
    "reverse": "T_RC3",
    "zones": [
      "yard"
    ]
  },
  "SW_190": {
    "id": "SW_190",
    "type": "turnout",
    "label": "190",
    "pdfX": 489.9,
    "pdfY": 512.3,
    "cx": 497.9,
    "cy": 507.2,
    "facing": "SW_184",
    "normal": "T_SHOP_6",
    "reverse": "T_SHOP_5",
    "zones": [
      "yard"
    ]
  },
  "SW_184": {
    "id": "SW_184",
    "type": "turnout",
    "label": "184",
    "pdfX": 465,
    "pdfY": 500.5,
    "cx": 473,
    "cy": 495.4,
    "facing": "SW_180",
    "normal": "SW_190",
    "reverse": "SW_188",
    "zones": [
      "yard"
    ]
  },
  "SW_180": {
    "id": "SW_180",
    "type": "turnout",
    "label": "180",
    "pdfX": 446.9,
    "pdfY": 491.9,
    "cx": 454.9,
    "cy": 486.8,
    "facing": "SW_197B",
    "normal": "SW_184",
    "reverse": "T_SHOP_2",
    "zones": [
      "yard"
    ]
  },
  "SW_197B": {
    "id": "SW_197B",
    "type": "turnout",
    "label": "197B",
    "pdfX": 406.3,
    "pdfY": 472.6,
    "cx": 397,
    "cy": 477.3,
    "facing": "SW_180",
    "normal": "SW_197A",
    "reverse": "SW_195",
    "pair": "197A",
    "zones": [
      "yard"
    ]
  },
  "SW_188": {
    "id": "SW_188",
    "type": "turnout",
    "label": "188",
    "pdfX": 465,
    "pdfY": 560.3,
    "cx": 456.1,
    "cy": 563.5,
    "facing": "SW_184",
    "normal": "T_SHOP_3",
    "reverse": "T_SHOP_4",
    "zones": [
      "south"
    ]
  },
  "SW_187": {
    "id": "SW_187",
    "type": "turnout",
    "label": "187",
    "pdfX": 406.3,
    "pdfY": 402.7,
    "cx": 415,
    "cy": 406.6,
    "facing": "T_INSP_2",
    "normal": "SW_195",
    "reverse": "SW_191",
    "zones": [
      "yard"
    ]
  },
  "SW_195": {
    "id": "SW_195",
    "type": "turnout",
    "label": "195",
    "pdfX": 406.3,
    "pdfY": 436,
    "cx": 398.3,
    "cy": 431,
    "facing": "SW_197B",
    "normal": "SW_187",
    "reverse": "T_ELEC_DEPOT",
    "zones": [
      "yard"
    ]
  }
};

  const EDGES = [
  {
    "from": "SW_174A",
    "to": "SW_166",
    "waypoints": [
      [
        314.5,
        541.9
      ]
    ],
    "trackName": "174A-166 股道"
  },
  {
    "from": "SW_183",
    "to": "T_6_NEIWAN",
    "trackName": "(6)股 內灣線"
  },
  {
    "from": "T_6_NEIWAN",
    "to": "SW_174A",
    "waypoints": [
      [
        314.5,
        458.3
      ],
      [
        314.5,
        499.9
      ]
    ],
    "trackName": "(6)股 內灣線"
  },
  {
    "from": "SW_174A",
    "to": "SW_174B",
    "trackName": "174A-174B 股道"
  },
  {
    "from": "SW_173A",
    "to": "T_5_LOOP",
    "waypoints": [
      [
        272.9,
        317.4
      ],
      [
        258.5,
        345.5
      ]
    ],
    "trackName": "(5)股 到開線"
  },
  {
    "from": "T_5_LOOP",
    "to": "SW_172",
    "waypoints": [
      [
        258.5,
        457.9
      ],
      [
        258.5,
        503
      ],
      [
        258.5,
        545
      ]
    ],
    "trackName": "(5)股 到開線"
  },
  {
    "from": "SW_172",
    "to": "SW_168B",
    "trackName": "172-168B 股道"
  },
  {
    "from": "SW_181B",
    "to": "T_4_LOOP",
    "trackName": "(4)股 到開線"
  },
  {
    "from": "T_4_LOOP",
    "to": "SW_172",
    "waypoints": [
      [
        239.9,
        457.9
      ],
      [
        239.9,
        503.3
      ]
    ],
    "trackName": "(4)股 到開線"
  },
  {
    "from": "SW_168B",
    "to": "SW_168A",
    "trackName": "168B-168A 股道"
  },
  {
    "from": "SW_168B",
    "to": "SW_166",
    "trackName": "168B-166 股道"
  },
  {
    "from": "SW_168A",
    "to": "SW_162B",
    "trackName": "168A-162B 股道",
    "mainLine": true
  },
  {
    "from": "SW_168A",
    "to": "SW_170B",
    "waypoints": [
      [
        207.2,
        570.7
      ]
    ],
    "trackName": "168A-170B 股道",
    "mainLine": true
  },
  {
    "from": "T_INSP_1",
    "to": "SW_185",
    "trackName": "T_INSP_1-185 股道"
  },
  {
    "from": "SW_185",
    "to": "SW_191",
    "trackName": "185-191 股道"
  },
  {
    "from": "SW_185",
    "to": "SW_177A",
    "trackName": "185-177A 股道"
  },
  {
    "from": "SW_191",
    "to": "SW_193",
    "trackName": "191-193 股道"
  },
  {
    "from": "SW_191",
    "to": "SW_187",
    "trackName": "191-187 股道"
  },
  {
    "from": "SW_193",
    "to": "SW_197A",
    "trackName": "193-197A 股道"
  },
  {
    "from": "SW_193",
    "to": "SW_189",
    "trackName": "193-189 股道"
  },
  {
    "from": "SW_197A",
    "to": "SW_178",
    "trackName": "197A-178 股道"
  },
  {
    "from": "SW_197A",
    "to": "SW_197B",
    "trackName": "197A-197B 股道"
  },
  {
    "from": "SW_178",
    "to": "SW_176B",
    "trackName": "178-176B 股道"
  },
  {
    "from": "SW_178",
    "to": "SW_182",
    "trackName": "178-182 股道"
  },
  {
    "from": "SW_176B",
    "to": "T_WASH_1",
    "trackName": "176B-T_WASH_1 股道"
  },
  {
    "from": "SW_176B",
    "to": "SW_176A",
    "trackName": "176B-176A 股道"
  },
  {
    "from": "SW_176A",
    "to": "SW_189",
    "trackName": "176A-189 股道"
  },
  {
    "from": "SW_176A",
    "to": "SW_174B",
    "trackName": "176A-174B 股道"
  },
  {
    "from": "SW_189",
    "to": "SW_183",
    "trackName": "189-183 股道"
  },
  {
    "from": "SW_174B",
    "to": "SW_192",
    "trackName": "174B-192 股道"
  },
  {
    "from": "SW_192",
    "to": "T_TT_1",
    "waypoints": [
      [
        333.1,
        553.2
      ]
    ],
    "trackName": "192-T_TT_1 股道"
  },
  {
    "from": "SW_192",
    "to": "SW_194",
    "trackName": "192-194 股道"
  },
  {
    "from": "SW_183",
    "to": "SW_177B",
    "waypoints": [
      [
        314.5,
        395.9
      ]
    ],
    "trackName": "183-177B 股道"
  },
  {
    "from": "SW_177A",
    "to": "SW_177B",
    "trackName": "177A-177B 股道"
  },
  {
    "from": "SW_177A",
    "to": "SW_167B",
    "waypoints": [
      [
        314.5,
        334
      ]
    ],
    "trackName": "177A-167B 股道"
  },
  {
    "from": "SW_177B",
    "to": "SW_173B",
    "waypoints": [
      [
        295.8,
        347.8
      ]
    ],
    "trackName": "177B-173B 股道"
  },
  {
    "from": "SW_167B",
    "to": "T_3A_N",
    "waypoints": [
      [
        304.1,
        274.4
      ]
    ],
    "trackName": "167B-T_3A_N 股道"
  },
  {
    "from": "SW_167B",
    "to": "SW_167A",
    "trackName": "167B-167A 股道"
  },
  {
    "from": "N_YARD_4",
    "to": "SW_153A",
    "trackName": "N_YARD_4-153A 股道"
  },
  {
    "from": "SW_153A",
    "to": "SW_167A",
    "trackName": "153A-167A 股道"
  },
  {
    "from": "SW_153A",
    "to": "SW_153B",
    "trackName": "153A-153B 股道"
  },
  {
    "from": "SW_167A",
    "to": "SW_173B",
    "waypoints": [
      [
        284.2,
        277.9
      ]
    ],
    "trackName": "167A-173B 股道"
  },
  {
    "from": "SW_173B",
    "to": "SW_173A",
    "trackName": "173B-173A 股道"
  },
  {
    "from": "SW_181B",
    "to": "SW_171B",
    "waypoints": [
      [
        225.1,
        317.6
      ]
    ],
    "trackName": "181B-171B 股道"
  },
  {
    "from": "SW_181B",
    "to": "SW_165A",
    "waypoints": [
      [
        243.4,
        273.1
      ]
    ],
    "trackName": "181B-165A 股道"
  },
  {
    "from": "N_MAIN_E",
    "to": "SW_151B",
    "trackName": "N_MAIN_E-151B 股道",
    "mainLine": true
  },
  {
    "from": "SW_151B",
    "to": "SW_155A",
    "trackName": "151B-155A 股道",
    "mainLine": true
  },
  {
    "from": "SW_151B",
    "to": "SW_151A",
    "trackName": "151B-151A 股道"
  },
  {
    "from": "SW_155A",
    "to": "SW_169A",
    "trackName": "155A-169A 股道",
    "mainLine": true
  },
  {
    "from": "SW_155A",
    "to": "SW_155B",
    "trackName": "155A-155B 股道"
  },
  {
    "from": "SW_169A",
    "to": "SW_171A",
    "trackName": "169A-171A 股道",
    "mainLine": true
  },
  {
    "from": "SW_169A",
    "to": "SW_169B",
    "trackName": "169A-169B 股道"
  },
  {
    "from": "SW_171A",
    "to": "T_3_MAIN",
    "waypoints": [
      [
        207.2,
        457.9
      ]
    ],
    "trackName": "(3)股 東主正線 (525m)",
    "mainLine": true
  },
  {
    "from": "T_3_MAIN",
    "to": "SW_170B",
    "waypoints": [
      [
        207.2,
        522
      ]
    ],
    "trackName": "(3)股 東主正線 (525m)",
    "mainLine": true
  },
  {
    "from": "SW_171A",
    "to": "SW_171B",
    "trackName": "171A-171B 股道"
  },
  {
    "from": "SW_169B",
    "to": "SW_163",
    "waypoints": [
      [
        188.5,
        261.5
      ]
    ],
    "trackName": "169B-163 股道",
    "mainLine": true
  },
  {
    "from": "SW_169B",
    "to": "SW_175A",
    "trackName": "169B-175A 股道",
    "mainLine": true
  },
  {
    "from": "SW_175A",
    "to": "T_2_MAIN",
    "waypoints": [
      [
        188.5,
        457.9
      ]
    ],
    "trackName": "(2)股 中主正線 (525m)",
    "mainLine": true
  },
  {
    "from": "T_2_MAIN",
    "to": "SW_170A",
    "waypoints": [
      [
        188.5,
        522
      ]
    ],
    "trackName": "(2)股 中主正線 (525m)",
    "mainLine": true
  },
  {
    "from": "SW_175A",
    "to": "SW_175B",
    "trackName": "175A-175B 股道"
  },
  {
    "from": "SW_175B",
    "to": "SW_163",
    "waypoints": [
      [
        168.7,
        295.3
      ]
    ],
    "trackName": "175B-163 股道"
  },
  {
    "from": "SW_175B",
    "to": "T_1_MAIN",
    "waypoints": [
      [
        168.7,
        457.9
      ]
    ],
    "trackName": "(1)股 西主正線 (500m)",
    "mainLine": true
  },
  {
    "from": "T_1_MAIN",
    "to": "SW_164A",
    "waypoints": [
      [
        168.7,
        522
      ]
    ],
    "trackName": "(1)股 西主正線 (500m)",
    "mainLine": true
  },
  {
    "from": "T_TAITANG",
    "to": "SW_159",
    "waypoints": [
      [
        131.4,
        400.3
      ],
      [
        150,
        374.6
      ],
      [
        150,
        295.3
      ],
      [
        166.3,
        219.5
      ]
    ],
    "trackName": "T_TAITANG-159 股道"
  },
  {
    "from": "SW_159",
    "to": "SW_151A",
    "trackName": "159-151A 股道",
    "mainLine": true
  },
  {
    "from": "SW_159",
    "to": "SW_163",
    "waypoints": [
      [
        188.5,
        212.5
      ]
    ],
    "trackName": "159-163 股道",
    "mainLine": true
  },
  {
    "from": "N_MAIN_W",
    "to": "SW_151A",
    "trackName": "N_MAIN_W-151A 股道",
    "mainLine": true
  },
  {
    "from": "N_YARD_2",
    "to": "SW_157B",
    "trackName": "N_YARD_2-157B 股道"
  },
  {
    "from": "SW_157B",
    "to": "SW_161B",
    "trackName": "157B-161B 股道"
  },
  {
    "from": "SW_157B",
    "to": "SW_157A",
    "trackName": "157B-157A 股道"
  },
  {
    "from": "SW_161B",
    "to": "SW_165A",
    "trackName": "161B-165A 股道"
  },
  {
    "from": "SW_161B",
    "to": "SW_161A",
    "trackName": "161B-161A 股道"
  },
  {
    "from": "SW_165A",
    "to": "SW_165B",
    "trackName": "165A-165B 股道"
  },
  {
    "from": "N_YARD_1",
    "to": "SW_155B",
    "trackName": "N_YARD_1-155B 股道"
  },
  {
    "from": "SW_155B",
    "to": "SW_161A",
    "trackName": "155B-161A 股道"
  },
  {
    "from": "SW_161A",
    "to": "SW_171B",
    "waypoints": [
      [
        227,
        272
      ]
    ],
    "trackName": "161A-171B 股道"
  },
  {
    "from": "SW_173A",
    "to": "SW_165B",
    "trackName": "173A-165B 股道"
  },
  {
    "from": "SW_165B",
    "to": "SW_157A",
    "waypoints": [
      [
        263.2,
        259.2
      ]
    ],
    "trackName": "165B-157A 股道"
  },
  {
    "from": "T_164B_N",
    "to": "SW_164B",
    "trackName": "T_164B_N-164B 股道"
  },
  {
    "from": "SW_164B",
    "to": "SW_202",
    "trackName": "164B-202 股道"
  },
  {
    "from": "SW_164B",
    "to": "SW_164A",
    "trackName": "164B-164A 股道"
  },
  {
    "from": "SW_202",
    "to": "T_202_S",
    "trackName": "202-T_202_S 股道"
  },
  {
    "from": "SW_202",
    "to": "T_MAINT_S",
    "waypoints": [
      [
        126.7,
        718.9
      ],
      [
        126.7,
        679.2
      ]
    ],
    "trackName": "202-T_MAINT_S 股道"
  },
  {
    "from": "SW_162B",
    "to": "SW_162A",
    "waypoints": [
      [
        200.2,
        632.5
      ]
    ],
    "trackName": "162B-162A 股道"
  },
  {
    "from": "SW_162B",
    "to": "SW_160",
    "trackName": "162B-160 股道",
    "mainLine": true
  },
  {
    "from": "SW_166",
    "to": "SW_160",
    "trackName": "166-160 股道"
  },
  {
    "from": "SW_160",
    "to": "SW_158",
    "trackName": "160-158 股道",
    "mainLine": true
  },
  {
    "from": "SW_158",
    "to": "SW_154B",
    "trackName": "158-154B 股道",
    "mainLine": true
  },
  {
    "from": "SW_158",
    "to": "SW_198",
    "trackName": "158-198 股道"
  },
  {
    "from": "SW_154B",
    "to": "T_RC_S",
    "trackName": "154B-T_RC_S 股道"
  },
  {
    "from": "SW_154B",
    "to": "SW_154A",
    "trackName": "154B-154A 股道"
  },
  {
    "from": "SW_154A",
    "to": "SW_156A",
    "trackName": "154A-156A 股道",
    "mainLine": true
  },
  {
    "from": "SW_154A",
    "to": "SW_152B",
    "trackName": "154A-152B 股道",
    "mainLine": true
  },
  {
    "from": "SW_156A",
    "to": "SW_156B",
    "trackName": "156A-156B 股道"
  },
  {
    "from": "SW_156A",
    "to": "SW_162A",
    "trackName": "156A-162A 股道",
    "mainLine": true
  },
  {
    "from": "SW_156B",
    "to": "SW_164A",
    "trackName": "156B-164A 股道",
    "mainLine": true
  },
  {
    "from": "SW_156B",
    "to": "SW_152A",
    "trackName": "156B-152A 股道",
    "mainLine": true
  },
  {
    "from": "SW_162A",
    "to": "SW_170A",
    "waypoints": [
      [
        188.5,
        648.8
      ]
    ],
    "trackName": "162A-170A 股道",
    "mainLine": true
  },
  {
    "from": "SW_152B",
    "to": "S_MAIN_E",
    "trackName": "152B-S_MAIN_E 股道",
    "mainLine": true
  },
  {
    "from": "SW_152B",
    "to": "SW_152A",
    "trackName": "152B-152A 股道"
  },
  {
    "from": "SW_170B",
    "to": "SW_170A",
    "trackName": "170B-170A 股道"
  },
  {
    "from": "SW_152A",
    "to": "S_MAIN_W",
    "trackName": "152A-S_MAIN_W 股道",
    "mainLine": true
  },
  {
    "from": "N_YARD_3",
    "to": "SW_153B",
    "trackName": "N_YARD_3-153B 股道"
  },
  {
    "from": "SW_153B",
    "to": "SW_157A",
    "trackName": "153B-157A 股道"
  },
  {
    "from": "SW_194",
    "to": "T_TT_2",
    "trackName": "194-T_TT_2 股道"
  },
  {
    "from": "SW_194",
    "to": "SW_196",
    "trackName": "194-196 股道"
  },
  {
    "from": "SW_196",
    "to": "T_FUEL",
    "trackName": "196-T_FUEL 股道"
  },
  {
    "from": "SW_196",
    "to": "SW_198",
    "trackName": "196-198 股道"
  },
  {
    "from": "SW_198",
    "to": "T_TT_3",
    "trackName": "198-T_TT_3 股道"
  },
  {
    "from": "SW_182",
    "to": "SW_186",
    "trackName": "182-186 股道"
  },
  {
    "from": "SW_182",
    "to": "T_WASH_2",
    "trackName": "182-T_WASH_2 股道"
  },
  {
    "from": "SW_186",
    "to": "T_SHOP_1",
    "waypoints": [
      [
        428.4,
        506.8
      ]
    ],
    "trackName": "186-T_SHOP_1 股道"
  },
  {
    "from": "SW_186",
    "to": "T_RC3",
    "trackName": "186-T_RC3 股道"
  },
  {
    "from": "SW_190",
    "to": "T_SHOP_6",
    "waypoints": [
      [
        514,
        523.8
      ]
    ],
    "trackName": "190-T_SHOP_6 股道"
  },
  {
    "from": "SW_190",
    "to": "SW_184",
    "trackName": "190-184 股道"
  },
  {
    "from": "SW_190",
    "to": "T_SHOP_5",
    "trackName": "190-T_SHOP_5 股道"
  },
  {
    "from": "SW_184",
    "to": "SW_180",
    "trackName": "184-180 股道"
  },
  {
    "from": "SW_184",
    "to": "SW_188",
    "trackName": "184-188 股道"
  },
  {
    "from": "SW_180",
    "to": "SW_197B",
    "trackName": "180-197B 股道"
  },
  {
    "from": "SW_180",
    "to": "T_SHOP_2",
    "trackName": "180-T_SHOP_2 股道"
  },
  {
    "from": "SW_197B",
    "to": "SW_195",
    "trackName": "197B-195 股道"
  },
  {
    "from": "SW_188",
    "to": "T_SHOP_3",
    "trackName": "188-T_SHOP_3 股道"
  },
  {
    "from": "SW_188",
    "to": "T_SHOP_4",
    "waypoints": [
      [
        475.9,
        573.4
      ]
    ],
    "trackName": "188-T_SHOP_4 股道"
  },
  {
    "from": "T_INSP_2",
    "to": "SW_187",
    "trackName": "T_INSP_2-187 股道"
  },
  {
    "from": "SW_187",
    "to": "SW_195",
    "trackName": "187-195 股道"
  },
  {
    "from": "SW_195",
    "to": "T_ELEC_DEPOT",
    "waypoints": [
      [
        431.9,
        423.6
      ]
    ],
    "trackName": "195-T_ELEC_DEPOT 股道"
  }
];

  const LANDMARKS = {
    platforms: [
      {
        id: 'PF_1',
        label: '第一月台',
        pdfX1: 145.4,
        pdfY1: 394.5,
        pdfX2: 164.0,
        pdfY2: 552.0,
        zones: ['yard', 'north', 'south'],
      },
      {
        id: 'PF_2',
        label: '第二月台',
        pdfX1: 213.0,
        pdfY1: 387.4,
        pdfX2: 232.9,
        pdfY2: 522.9,
        zones: ['yard', 'north', 'south'],
      },
      {
        id: 'PF_3',
        label: '第三月台',
        pdfX1: 269.1,
        pdfY1: 385.8,
        pdfX2: 297.4,
        pdfY2: 524.0,
        zones: ['yard', 'north', 'south'],
      },
    ],
    crossings: [],
    buildings: [
      {
        id: 'BLD_POWER_DEPOT',
        label: '電力段車庫',
        pdfX: 431.8,
        pdfY: 303.8,
        w: 18,
        h: 120,
        zones: ['north', 'yard'],
      },
      {
        id: 'BLD_TURNTABLE',
        label: '調車轉盤',
        pdfX: 319.0,
        pdfY: 646.0,
        w: 50,
        h: 50,
        zones: ['south'],
      },
      {
        id: 'BLD_MAINT',
        label: '道班房',
        pdfX: 125.5,
        pdfY: 763.6,
        w: 16,
        h: 29,
        zones: ['south'],
      },
    ],
    directions: [
      {
        id: 'DIR_N',
        label: '↑ 往基隆方 (北 N)',
        flippedLabel: '↓ 往基隆方 (北 N)',
        pdfX: 235.0,
        pdfY: 56.0,
        zones: ['north'],
      },
      {
        id: 'DIR_S',
        label: '↓ 往高雄方 (南 S)',
        flippedLabel: '↑ 往高雄方 (南 S)',
        pdfX: 188.5,
        pdfY: 830.0,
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
    const padY = Math.max(36, h * 0.05);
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

(function (r) { var XY = (r.XY = r.XY || {}); XY.ACTIVE_STATION_ID = "hsinchu"; })(typeof window !== 'undefined' ? window : globalThis);
