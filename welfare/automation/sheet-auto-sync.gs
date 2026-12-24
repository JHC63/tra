/**
 * 臺鐵特約商店 Google Sheet 自動拉取與異動追蹤腳本（高資安・零寫入私鑰架構）
 *
 * 使用方式：
 * 1. 開啟你的臺鐵特約管理 Google 試算表
 * 2. 點選上方選單「擴充功能 → Apps Script」
 * 3. 將本檔案完整貼入 Code.gs 並儲存
 * 4. 回到試算表重新整理，於上方「🚆 臺鐵特約同步」選單點選：
 *    -「🌱 一鍵初始化空白分頁（人工微調／嘉義分會／異動紀錄）」→ 僅於分頁空白時匯入初始範本，絕不覆蓋已有資料
 *    -「🔄 立即同步『全部特約總表』」→ 更新分頁 1，並自動比對新舊資料將新增／移除／變更寫入「特約異動紀錄」
 *    -「🔍 載入『AI差異對照』分頁」→ 載入影子對照結果供並排審核
 *    -「⏰ 設定每週一 08:30 自動排程」→ 啟用每週自動更新與自動紀錄異動
 *
 * 安全保證：
 * - 每週自動排程僅更新「全部特約總表」並追加紀錄至「特約異動紀錄」，絕不碰觸「人工微調覆寫」與各地方分會分頁
 * - 「一鍵初始化空白分頁」只要偵測到該分頁已有任何資料，即自動跳過絕不覆蓋
 * - 內建防清空保護，來源異常或筆數為 0 時自動中止，不覆蓋現有表格
 */

const BASE_DATA_URL = 'https://jhc63.github.io/tra/welfare/data';
const MASTER_CSV_URL = BASE_DATA_URL + '/all-vendors.csv';
const OVERRIDES_TEMPLATE_CSV_URL = BASE_DATA_URL + '/overrides-template.csv';
const CHIAYI_BRANCH_CSV_URL = BASE_DATA_URL + '/branches/chiayi-union.csv';
const AI_AUDIT_CSV_URL = BASE_DATA_URL + '/ai-audit.csv';

const TARGET_SHEET_NAME = '全部特約總表';
const OVERRIDE_SHEET_NAME = '人工微調覆寫';
const CHIAYI_SHEET_NAME = '嘉義分會';
const CHANGELOG_SHEET_NAME = '特約異動紀錄';
const AUDIT_SHEET_NAME = 'AI差異對照';

const EXPECTED_FIRST_HEADER = '來源';
const MIN_EXPECTED_COLUMNS = 14;
const MAX_CHANGELOG_ROWS = 2000;

const UNIFIED_HEADERS = [
  '來源', '編號', '類別', '商店名稱', '優惠簡介',
  '縣市', '地址', '電話', '效期狀態', '到期日',
  '座標', '原檔網址', '最後更新', '備註',
];
const UNIFIED_COL_WIDTHS = [110, 75, 65, 200, 320, 85, 240, 125, 105, 105, 150, 220, 100, 180];
// 1-based：編號(2)、電話(8)、到期日(10)、座標(11)、最後更新(13) 一律純文字（@）保留開頭 0 與座標格式
const UNIFIED_TEXT_COLS = [2, 8, 10, 11, 13];
const UNIFIED_WRAP_COLS = [5, 7, 14];

/**
 * 開啟試算表時自動加入自訂選單
 */
function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('🚆 臺鐵特約同步')
    .addItem('🔄 立即同步「全部特約總表」', 'syncWelfareMasterSheet')
    .addItem('🌱 一鍵初始化空白分頁（人工微調／嘉義分會／異動紀錄）', 'initializeEditableTabsIfEmpty')
    .addItem('📐 升級既有「人工微調／地方分會」為統一 14 欄', 'migrateExistingTabsToUnified14Cols')
    .addItem('🔍 載入「AI差異對照」分頁', 'syncAiAuditSheet')
    .addSeparator()
    .addItem('⏰ 設定每週一 08:30 自動排程', 'installWeeklyTrigger')
    .addToUi();
}

/**
 * 共用：抓取並解析 UTF-8 CSV
 */
function fetchCsvRows_(url, label) {
  const response = UrlFetchApp.fetch(url, {
    muteHttpExceptions: true,
    followRedirects: true,
  });
  const statusCode = response.getResponseCode();
  if (statusCode !== 200) {
    throw new Error('無法讀取' + label + '（HTTP ' + statusCode + '）');
  }
  const csvText = response.getContentText('UTF-8').replace(/^\uFEFF/, '');
  if (!csvText.trim()) {
    throw new Error(label + '內容為空');
  }
  const rows = Utilities.parseCsv(csvText);
  if (!rows || rows.length < 1 || !rows[0].length) {
    throw new Error(label + '解析結果為空');
  }
  const numCols = rows[0].length;
  return rows.map(function (r) {
    if (r.length === numCols) return r;
    if (r.length > numCols) return r.slice(0, numCols);
    return r.concat(new Array(numCols - r.length).fill(''));
  });
}

/**
 * 安全顯示 UI 對話框（於排程背景執行時自動改寫入 Logger）
 */
function notifyUser_(msg) {
  Logger.log(msg);
  try {
    SpreadsheetApp.getUi().alert(msg);
  } catch (e) {
    // 非互動環境（如定時觸發器）略過 alert
  }
}

/**
 * 建立廠商唯一比對鍵（避免因重新排序誤判成新增／移除）
 * 統一 14 欄索引：[0]來源,[1]編號,[2]類別,[3]商店名稱,[4]優惠簡介,[5]縣市,[6]地址,[7]電話,[8]效期狀態,[9]到期日,[10]座標,[11]原檔網址,[12]最後更新,[13]備註
 */
function buildVendorRowKey_(row) {
  const source = String(row[0] || '').trim();
  const code = String(row[1] || '').trim().toUpperCase();
  const name = String(row[3] || '').trim();
  const isHq = source.indexOf('臺鐵') === 0 || source.indexOf('台鐵') === 0;
  if (code) {
    return 'CODE|' + (isHq ? 'HQ' : source) + '|' + code;
  }
  return 'NAME|' + name;
}

/**
 * 將表格資料列（不含表頭）轉為 Map（保留重複鍵防撞）
 */
function indexVendorRows_(dataRows) {
  const map = {};
  const counts = {};
  for (let i = 0; i < dataRows.length; i++) {
    const r = dataRows[i];
    if (!r || (!String(r[3] || '').trim() && !String(r[1] || '').trim())) continue;
    const baseKey = buildVendorRowKey_(r);
    counts[baseKey] = (counts[baseKey] || 0) + 1;
    const key = counts[baseKey] === 1 ? baseKey : baseKey + '#' + counts[baseKey];
    map[key] = r.map(function (cell) {
      return String(cell == null ? '' : cell).trim();
    });
  }
  return map;
}

/**
 * 正規化比對值（相容舊試算表被 Google Sheets 自動吃掉開頭 0 的 9 碼手機號碼）
 */
function normalizeCompareVal_(val, colIdx) {
  const s = String(val || '').trim();
  if (colIdx === 7 && /^9\d{8}$/.test(s)) {
    return '0' + s;
  }
  return s;
}

/**
 * 截斷過長文字以利異動摘要閱讀
 */
function shortText_(str, maxLen) {
  const s = String(str || '').trim();
  if (s.length <= maxLen) return s || '（空）';
  return s.slice(0, maxLen - 1) + '…';
}

/**
 * 確保「特約異動紀錄」工作表已建立並套用表頭、凍結首列、條件著色與篩選器
 */
function ensureChangelogSheet_(ss) {
  let sheet = ss.getSheetByName(CHANGELOG_SHEET_NAME);
  const headers = ['異動時間', '異動類型', '來源', '編號', '類別', '商店名稱', '異動摘要', '原檔網址'];

  if (!sheet) {
    sheet = ss.insertSheet(CHANGELOG_SHEET_NAME);
  }

  if (sheet.getLastRow() === 0) {
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
    sheet.setFrozenRows(1);
    sheet
      .getRange(1, 1, 1, headers.length)
      .setBackground('#334155')
      .setFontColor('#ffffff')
      .setFontWeight('bold')
      .setVerticalAlignment('middle')
      .setHorizontalAlignment('center');
    sheet.setRowHeight(1, 30);

    const colWidths = [150, 105, 110, 75, 65, 210, 380, 230];
    for (let c = 0; c < colWidths.length; c++) {
      sheet.setColumnWidth(c + 1, colWidths[c]);
    }
    sheet.getRange(1, 1, 1, headers.length).createFilter();
  }

  // 套用／更新第 2 欄（異動類型）條件著色（套用整欄 B2:B2000，新增列自動生效）
  const typeRange = sheet.getRange('B2:B' + MAX_CHANGELOG_ROWS);
  const rules = [
    SpreadsheetApp.newConditionalFormatRule()
      .whenTextContains('新增')
      .setBackground('#dcfce7')
      .setFontColor('#166534')
      .setRanges([typeRange])
      .build(),
    SpreadsheetApp.newConditionalFormatRule()
      .whenTextContains('移除')
      .setBackground('#fee2e2')
      .setFontColor('#991b1b')
      .setRanges([typeRange])
      .build(),
    SpreadsheetApp.newConditionalFormatRule()
      .whenTextContains('變更')
      .setBackground('#fef3c7')
      .setFontColor('#92400e')
      .setRanges([typeRange])
      .build(),
    SpreadsheetApp.newConditionalFormatRule()
      .whenTextContains('初始建檔')
      .setBackground('#e0f2fe')
      .setFontColor('#075985')
      .setRanges([typeRange])
      .build(),
  ];
  sheet.setConditionalFormatRules(rules);

  return sheet;
}

/**
 * 比對新舊總表並將異動寫入「特約異動紀錄」（最新紀錄插在最上方第 2 列）
 */
function recordVendorChanges_(ss, oldDataRows, newDataRows, syncedTime, oldHadCoordsCol) {
  const logSheet = ensureChangelogSheet_(ss);
  const entries = [];
  const stats = { added: 0, removed: 0, updated: 0 };

  // 若舊總表原本為空（首次同步建檔），僅寫一筆基準紀錄，避免洗版 200+ 筆新增
  if (!oldDataRows || oldDataRows.length === 0) {
    entries.push([
      syncedTime,
      '📌 初始建檔',
      '系統',
      '',
      '',
      '全部特約總表',
      '首次建立基準清冊（共 ' + newDataRows.length + ' 家特約），自下次同步起自動追蹤新增／移除／變更',
      '',
    ]);
  } else {
    const oldMap = indexVendorRows_(oldDataRows);
    const newMap = indexVendorRows_(newDataRows);

    // 追蹤的重要欄位（排除「最後更新」避免每日雜訊；首次由 12 欄升 14 欄時暫不比對座標避免洗版）
    const compareFields = [
      { idx: 2, label: '類別', short: true },
      { idx: 3, label: '商店名稱', short: true },
      { idx: 4, label: '優惠簡介', short: false },
      { idx: 5, label: '縣市', short: true },
      { idx: 6, label: '地址', short: false },
      { idx: 7, label: '電話', short: true },
      { idx: 8, label: '效期狀態', short: true },
      { idx: 9, label: '到期日', short: true },
      { idx: 11, label: '原檔網址', short: false },
    ];
    if (oldHadCoordsCol) {
      compareFields.push({ idx: 10, label: '座標', short: true });
    }

    // 1. 檢查新增與變更
    const newKeys = Object.keys(newMap);
    for (let i = 0; i < newKeys.length; i++) {
      const k = newKeys[i];
      const cur = newMap[k];
      const prev = oldMap[k];

      if (!prev) {
        stats.added++;
        const expText = cur[9] ? cur[8] + '／' + cur[9] : cur[8];
        entries.push([
          syncedTime,
          '➕ 新增',
          cur[0],
          cur[1],
          cur[2],
          cur[3],
          '新增特約（' + cur[5] + '；效期：' + expText + '）',
          cur[11],
        ]);
      } else {
        const diffs = [];
        for (let f = 0; f < compareFields.length; f++) {
          const cf = compareFields[f];
          const oldVal = normalizeCompareVal_(prev[cf.idx], cf.idx);
          const newVal = normalizeCompareVal_(cur[cf.idx], cf.idx);
          if (oldVal !== newVal) {
            if (cf.short) {
              diffs.push(cf.label + '：' + shortText_(oldVal, 24) + ' → ' + shortText_(newVal, 24));
            } else {
              diffs.push(cf.label + '已更新（新：' + shortText_(newVal, 40) + '）');
            }
          }
        }
        if (diffs.length > 0) {
          stats.updated++;
          entries.push([
            syncedTime,
            '✏️ 變更',
            cur[0],
            cur[1],
            cur[2],
            cur[3],
            diffs.join('；'),
            cur[11],
          ]);
        }
      }
    }

    // 2. 檢查移除
    const oldKeys = Object.keys(oldMap);
    for (let i = 0; i < oldKeys.length; i++) {
      const k = oldKeys[i];
      if (!newMap[k]) {
        const prev = oldMap[k];
        stats.removed++;
        const expText = prev[9] ? prev[8] + '／' + prev[9] : prev[8];
        entries.push([
          syncedTime,
          '🗑️ 移除',
          prev[0],
          prev[1],
          prev[2],
          prev[3],
          '已自總表移除（原縣市：' + prev[5] + '；原效期：' + expText + '）',
          prev[11],
        ]);
      }
    }
  }

  if (entries.length > 0) {
    // 暫時移除舊篩選器以免插入列範圍錯位
    const existingFilter = logSheet.getFilter();
    if (existingFilter) {
      existingFilter.remove();
    }

    // 將最新異動插在第 2 列（表頭正下方，一開分頁即見最新異動）
    logSheet.insertRowsAfter(1, entries.length);
    const writeRange = logSheet.getRange(2, 1, entries.length, 8);
    writeRange.setValues(entries);
    writeRange.setVerticalAlignment('top').setWrapStrategy(SpreadsheetApp.WrapStrategy.CLIP);
    logSheet.getRange(2, 1, entries.length, 1).setNumberFormat('@');
    logSheet.getRange(2, 2, entries.length, 1).setHorizontalAlignment('center').setFontWeight('bold');
    logSheet.getRange(2, 7, entries.length, 1).setWrapStrategy(SpreadsheetApp.WrapStrategy.WRAP);

    // 控制總列數上限，避免多年累積過大
    const totalRows = logSheet.getLastRow();
    if (totalRows > MAX_CHANGELOG_ROWS) {
      logSheet.deleteRows(MAX_CHANGELOG_ROWS + 1, totalRows - MAX_CHANGELOG_ROWS);
    }

    logSheet.getRange(1, 1, logSheet.getLastRow(), 8).createFilter();
  }

  return stats;
}

/**
 * 每週一 08:30 自動從 GitHub Pages 拉取最新 all-vendors.csv 更新分頁 1，並自動寫入「特約異動紀錄」
 */
function syncWelfareMasterSheet() {
  const rows = fetchCsvRows_(MASTER_CSV_URL, '特約總表 CSV');
  if (rows.length < 2) {
    throw new Error('CSV 有效資料列少於 1 筆，已觸發防清空保護並中止覆蓋。');
  }
  if (rows[0].length < MIN_EXPECTED_COLUMNS || rows[0][0].trim() !== EXPECTED_FIRST_HEADER) {
    throw new Error('CSV 表頭格式不符（首欄為「' + rows[0][0] + '」，共 ' + rows[0].length + ' 欄），已中止覆蓋。');
  }

  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(TARGET_SHEET_NAME);
  let oldDataRows = [];
  let oldHadCoordsCol = false;

  if (!sheet) {
    sheet = ss.insertSheet(TARGET_SHEET_NAME, 0);
  } else {
    // 在清空覆寫前，先快照既有資料列供異動比對（無縫相容舊版 12 欄與新版 14 欄）
    const lastRow = sheet.getLastRow();
    const lastCol = sheet.getLastColumn();
    if (lastRow >= 2 && lastCol >= 12) {
      const oldHeader = sheet.getRange(1, 1, 1, lastCol).getDisplayValues()[0];
      const rawOld = sheet.getRange(2, 1, lastRow - 1, lastCol).getDisplayValues();
      if (oldHeader[10] === '座標') {
        oldHadCoordsCol = true;
        oldDataRows = rawOld.map(function (r) {
          return r.length >= 14 ? r.slice(0, 14) : r.concat(new Array(14 - r.length).fill(''));
        });
      } else {
        // 舊版 12 欄對齊成 14 欄：[0..9], 座標='', 原檔網址=r[10], 最後更新=r[11], 備註=''
        oldDataRows = rawOld.map(function (r) {
          return [
            r[0] || '', r[1] || '', r[2] || '', r[3] || '', r[4] || '',
            r[5] || '', r[6] || '', r[7] || '', r[8] || '', r[9] || '',
            '', r[10] || '', r[11] || '', '',
          ];
        });
      }
    }
  }

  const existingFilter = sheet.getFilter();
  if (existingFilter) {
    existingFilter.remove();
  }

  const numRows = rows.length;
  const numCols = rows[0].length;

  // 僅清除「全部特約總表」內容與條件格式（完全不碰人工微調與分會分頁）
  sheet.clearContents();
  sheet.clearConditionalFormatRules();

  // 寫入前先將編號、電話、到期日、座標、最後更新設為純文字（@），防止吃掉開頭 0 或破壞座標格式
  for (let t = 0; t < UNIFIED_TEXT_COLS.length; t++) {
    if (UNIFIED_TEXT_COLS[t] <= numCols) {
      sheet.getRange(1, UNIFIED_TEXT_COLS[t], numRows, 1).setNumberFormat('@');
    }
  }

  const fullRange = sheet.getRange(1, 1, numRows, numCols);
  fullRange.setValues(rows);

  sheet.setFrozenRows(1);
  sheet
    .getRange(1, 1, 1, numCols)
    .setBackground('#0f2a4a')
    .setFontColor('#ffffff')
    .setFontWeight('bold')
    .setVerticalAlignment('middle')
    .setHorizontalAlignment('center');
  sheet.setRowHeight(1, 30);

  if (numRows > 1) {
    const bodyRange = sheet.getRange(2, 1, numRows - 1, numCols);
    bodyRange.setVerticalAlignment('top').setWrapStrategy(SpreadsheetApp.WrapStrategy.CLIP);

    for (let w = 0; w < UNIFIED_WRAP_COLS.length; w++) {
      if (UNIFIED_WRAP_COLS[w] <= numCols) {
        sheet.getRange(2, UNIFIED_WRAP_COLS[w], numRows - 1, 1).setWrapStrategy(SpreadsheetApp.WrapStrategy.WRAP);
      }
    }

    const statusRange = sheet.getRange(2, 9, numRows - 1, 1);
    statusRange.setHorizontalAlignment('center');

    const rules = [
      SpreadsheetApp.newConditionalFormatRule()
        .whenTextContains('永久')
        .setBackground('#dbeafe')
        .setFontColor('#1e40af')
        .setRanges([statusRange])
        .build(),
      SpreadsheetApp.newConditionalFormatRule()
        .whenTextEqualTo('有效中')
        .setBackground('#dcfce7')
        .setFontColor('#166534')
        .setRanges([statusRange])
        .build(),
      SpreadsheetApp.newConditionalFormatRule()
        .whenTextContains('即將到期')
        .setBackground('#fef3c7')
        .setFontColor('#92400e')
        .setRanges([statusRange])
        .build(),
      SpreadsheetApp.newConditionalFormatRule()
        .whenTextContains('緩衝')
        .setBackground('#ffedd5')
        .setFontColor('#9a3412')
        .setRanges([statusRange])
        .build(),
      SpreadsheetApp.newConditionalFormatRule()
        .whenTextContains('已逾期')
        .setBackground('#fee2e2')
        .setFontColor('#991b1b')
        .setRanges([statusRange])
        .build(),
    ];
    sheet.setConditionalFormatRules(rules);
  }

  for (let c = 0; c < Math.min(UNIFIED_COL_WIDTHS.length, numCols); c++) {
    sheet.setColumnWidth(c + 1, UNIFIED_COL_WIDTHS[c]);
  }

  fullRange.createFilter();

  const syncedTime = Utilities.formatDate(new Date(), 'Asia/Taipei', 'yyyy-MM-dd HH:mm:ss');

  // 自動比對並寫入「特約異動紀錄」工作表
  const stats = recordVendorChanges_(ss, oldDataRows, rows.slice(1), syncedTime, oldHadCoordsCol);
  const diffText =
    oldDataRows.length === 0
      ? '首次基準建檔'
      : '新增 ' + stats.added + '、移除 ' + stats.removed + '、變更 ' + stats.updated;

  sheet.getRange('A1').setNote(
    '最後自動同步時間：' + syncedTime + '（共 ' + (numRows - 1) + ' 家特約；本次異動：' + diffText + '）'
  );

  Logger.log('Synced ' + (numRows - 1) + ' vendors into "' + TARGET_SHEET_NAME + '" at ' + syncedTime + ' (' + diffText + ')');
}

/**
 * 一鍵初始化空白分頁（「人工微調覆寫」、「嘉義分會」、「特約異動紀錄」）
 * 安全保護：只要該分頁已有任何內容（getLastRow() > 0），絕對跳過不覆蓋！
 */
function initializeEditableTabsIfEmpty() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const configs = [
    {
      name: OVERRIDE_SHEET_NAME,
      url: OVERRIDES_TEMPLATE_CSV_URL,
      headerBg: '#1e3a5f',
      colWidths: UNIFIED_COL_WIDTHS,
      wrapCols: UNIFIED_WRAP_COLS,
      textCols: UNIFIED_TEXT_COLS,
    },
    {
      name: CHIAYI_SHEET_NAME,
      url: CHIAYI_BRANCH_CSV_URL,
      headerBg: '#0f766e',
      colWidths: UNIFIED_COL_WIDTHS,
      wrapCols: UNIFIED_WRAP_COLS,
      textCols: UNIFIED_TEXT_COLS,
    },
  ];

  const report = [];

  for (let i = 0; i < configs.length; i++) {
    const cfg = configs[i];
    let sheet = ss.getSheetByName(cfg.name);
    if (sheet && sheet.getLastRow() > 0) {
      report.push('• 「' + cfg.name + '」：已有資料（' + sheet.getLastRow() + ' 列），安全略過不覆蓋。');
      continue;
    }

    const rows = fetchCsvRows_(cfg.url, '「' + cfg.name + '」初始範本');
    if (!sheet) {
      sheet = ss.insertSheet(cfg.name);
    }

    const numRows = rows.length;
    const numCols = rows[0].length;
    for (let t = 0; t < (cfg.textCols || []).length; t++) {
      const tc = cfg.textCols[t];
      if (tc <= numCols) {
        sheet.getRange(1, tc, numRows, 1).setNumberFormat('@');
      }
    }
    const fullRange = sheet.getRange(1, 1, numRows, numCols);
    fullRange.setValues(rows);

    sheet.setFrozenRows(1);
    sheet
      .getRange(1, 1, 1, numCols)
      .setBackground(cfg.headerBg)
      .setFontColor('#ffffff')
      .setFontWeight('bold')
      .setVerticalAlignment('middle')
      .setHorizontalAlignment('center');
    sheet.setRowHeight(1, 30);

    if (numRows > 1) {
      sheet.getRange(2, 1, numRows - 1, numCols).setVerticalAlignment('top');
      for (let w = 0; w < cfg.wrapCols.length; w++) {
        const colIdx = cfg.wrapCols[w];
        if (colIdx <= numCols) {
          sheet.getRange(2, colIdx, numRows - 1, 1).setWrapStrategy(SpreadsheetApp.WrapStrategy.WRAP);
        }
      }
    }

    for (let c = 0; c < Math.min(cfg.colWidths.length, numCols); c++) {
      sheet.setColumnWidth(c + 1, cfg.colWidths[c]);
    }
    fullRange.createFilter();

    report.push('• 「' + cfg.name + '」：已自動初始化完成（共寫入 ' + (numRows - 1) + ' 筆範本／資料）。');
  }

  // 一併確保「特約異動紀錄」工作表已建妥表頭與格式
  const hadChangelog = Boolean(ss.getSheetByName(CHANGELOG_SHEET_NAME) && ss.getSheetByName(CHANGELOG_SHEET_NAME).getLastRow() > 0);
  ensureChangelogSheet_(ss);
  report.push(
    hadChangelog
      ? '• 「' + CHANGELOG_SHEET_NAME + '」：已存在，保留既有歷史異動紀錄。'
      : '• 「' + CHANGELOG_SHEET_NAME + '」：已建立工作表與表頭（每次同步總表將自動追蹤新增／移除／變更）。'
  );

  notifyUser_('空白分頁初始化結果：\n\n' + report.join('\n'));
}

/**
 * 將既有舊版格式之「人工微調覆寫」（8 欄）與地方分會（11 欄）原地安全轉換為統一 14 欄標準格式
 * （完全保留每一筆既有資料，已是統一 14 欄的分頁會自動略過）
 */
function migrateExistingTabsToUnified14Cols() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheets = ss.getSheets();
  const skipNames = {};
  skipNames[TARGET_SHEET_NAME] = true;
  skipNames[CHANGELOG_SHEET_NAME] = true;
  skipNames[AUDIT_SHEET_NAME] = true;

  const report = [];

  for (let i = 0; i < sheets.length; i++) {
    const sheet = sheets[i];
    const name = sheet.getName();
    if (skipNames[name]) continue;

    const lastRow = sheet.getLastRow();
    const lastCol = sheet.getLastColumn();
    if (lastRow < 1 || lastCol < 1) continue;

    const values = sheet.getRange(1, 1, lastRow, lastCol).getDisplayValues();
    const headers = values[0].map(function (h) { return String(h || '').trim(); });

    if (headers.join(',') === UNIFIED_HEADERS.join(',')) {
      report.push('• 「' + name + '」：已是統一 14 欄格式，略過。');
      continue;
    }

    const isLegacyOverride = headers.indexOf('廠商編號或店名') !== -1 || headers.indexOf('修正優惠簡介') !== -1;
    const isLegacyBranch = headers.indexOf('分會名稱') !== -1 || headers.indexOf('優惠內容') !== -1;
    if (!isLegacyOverride && !isLegacyBranch) {
      report.push('• 「' + name + '」：非特約標準分頁，安全略過。');
      continue;
    }

    const colMap = {};
    for (let c = 0; c < headers.length; c++) colMap[headers[c]] = c;
    const getCell = function (row, keys) {
      for (let k = 0; k < keys.length; k++) {
        const idx = colMap[keys[k]];
        if (idx !== undefined && row[idx] != null && String(row[idx]).trim() !== '') {
          return String(row[idx]).trim();
        }
      }
      return '';
    };

    const converted = [UNIFIED_HEADERS];
    for (let r = 1; r < values.length; r++) {
      const row = values[r];
      if (!row.some(function (v) { return String(v || '').trim() !== ''; })) continue;

      let source = getCell(row, ['來源', '分會名稱']);
      let code = getCell(row, ['編號', '廠商編號']);
      let storeName = getCell(row, ['商店名稱', '特約商店', '名稱']);
      const legacyTarget = getCell(row, ['廠商編號或店名', '編號或店名']);
      if (isLegacyOverride && legacyTarget && !code && !storeName) {
        if (/^(CODE|PROMO|BRANCH):/i.test(legacyTarget) || /^[A-EZ]\d{2,3}[A-Z]?$/i.test(legacyTarget) || /^[A-Z]{2}\d{2,3}$/i.test(legacyTarget)) {
          code = legacyTarget;
        } else {
          storeName = legacyTarget;
        }
      }

      let phone = getCell(row, ['電話', '修正電話']);
      if (/^9\d{8}$/.test(phone)) phone = '0' + phone;

      converted.push([
        source,
        code,
        getCell(row, ['類別', '修正類別']),
        storeName,
        getCell(row, ['優惠簡介', '修正優惠簡介', '優惠內容']),
        getCell(row, ['縣市', '修正縣市']),
        getCell(row, ['地址', '修正地址']),
        phone,
        '', // 效期狀態由系統自動計算
        getCell(row, ['到期日', '修正到期日']),
        getCell(row, ['座標']),
        getCell(row, ['原檔網址', 'PDF網址']),
        '', // 最後更新由系統自動計算
        getCell(row, ['備註']),
      ]);
    }

    const existingFilter = sheet.getFilter();
    if (existingFilter) existingFilter.remove();

    sheet.clearContents();
    for (let t = 0; t < UNIFIED_TEXT_COLS.length; t++) {
      sheet.getRange(1, UNIFIED_TEXT_COLS[t], converted.length, 1).setNumberFormat('@');
    }
    const range = sheet.getRange(1, 1, converted.length, UNIFIED_HEADERS.length);
    range.setValues(converted);

    const headerBg = name === OVERRIDE_SHEET_NAME ? '#1e3a5f' : '#0f766e';
    sheet.setFrozenRows(1);
    sheet
      .getRange(1, 1, 1, UNIFIED_HEADERS.length)
      .setBackground(headerBg)
      .setFontColor('#ffffff')
      .setFontWeight('bold')
      .setVerticalAlignment('middle')
      .setHorizontalAlignment('center');
    sheet.setRowHeight(1, 30);

    if (converted.length > 1) {
      sheet.getRange(2, 1, converted.length - 1, UNIFIED_HEADERS.length).setVerticalAlignment('top');
      for (let w = 0; w < UNIFIED_WRAP_COLS.length; w++) {
        sheet.getRange(2, UNIFIED_WRAP_COLS[w], converted.length - 1, 1).setWrapStrategy(SpreadsheetApp.WrapStrategy.WRAP);
      }
    }
    for (let c = 0; c < UNIFIED_COL_WIDTHS.length; c++) {
      sheet.setColumnWidth(c + 1, UNIFIED_COL_WIDTHS[c]);
    }
    range.createFilter();

    report.push('• 「' + name + '」：已原地無損升級為統一 14 欄（保留 ' + (converted.length - 1) + ' 筆資料）。');
  }

  notifyUser_('統一 14 欄升級結果：\n\n' + (report.length ? report.join('\n') : '未發現需升級之分頁。'));
}

/**
 * 載入 NVIDIA AI 影子差異對照表至獨立分頁「AI差異對照」
 * （僅更新「AI差異對照」分頁，絕不動「全部特約總表」、「人工微調覆寫」、「特約異動紀錄」與分會分頁）
 */
function syncAiAuditSheet() {
  let rows;
  try {
    rows = fetchCsvRows_(AI_AUDIT_CSV_URL, 'AI 差異對照表');
  } catch (err) {
    notifyUser_(
      '目前尚無法載入 AI 差異對照表（' + err.message + '）。\n\n' +
      '請先前往 GitHub Repo → Actions →「每週自動同步臺鐵特約資料」→ Run workflow，\n' +
      '將執行模式選為「audit」跑完一次後，再回來點選此按鈕即可檢視對照結果。'
    );
    return;
  }

  if (rows.length < 2) {
    notifyUser_('AI 差異對照表目前無資料列，請先於 GitHub Actions 執行一次 audit 模式。');
    return;
  }

  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(AUDIT_SHEET_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(AUDIT_SHEET_NAME);
  }

  const existingFilter = sheet.getFilter();
  if (existingFilter) {
    existingFilter.remove();
  }

  const numRows = rows.length;
  const numCols = rows[0].length;

  sheet.clearContents();
  sheet.clearConditionalFormatRules();

  // 寫入前先將編號、到期日、電話設為純文字（@），保留手機開頭 0
  const auditTextCols = [1, 6, 7, 10, 11];
  for (let t = 0; t < auditTextCols.length; t++) {
    if (auditTextCols[t] <= numCols) {
      sheet.getRange(1, auditTextCols[t], numRows, 1).setNumberFormat('@');
    }
  }

  const fullRange = sheet.getRange(1, 1, numRows, numCols);
  fullRange.setValues(rows);

  sheet.setFrozenRows(1);
  sheet
    .getRange(1, 1, 1, numCols)
    .setBackground('#4c1d95')
    .setFontColor('#ffffff')
    .setFontWeight('bold')
    .setVerticalAlignment('middle')
    .setHorizontalAlignment('center');
  sheet.setRowHeight(1, 30);

  if (numRows > 1) {
    sheet.getRange(2, 1, numRows - 1, numCols).setVerticalAlignment('top').setWrapStrategy(SpreadsheetApp.WrapStrategy.CLIP);
    sheet.getRange(2, 4, numRows - 1, 2).setWrapStrategy(SpreadsheetApp.WrapStrategy.WRAP);

    const diffRange = sheet.getRange(2, 12, numRows - 1, 1);
    diffRange.setHorizontalAlignment('center');

    const rules = [
      SpreadsheetApp.newConditionalFormatRule()
        .whenTextContains('到期日不同')
        .setBackground('#fee2e2')
        .setFontColor('#991b1b')
        .setRanges([diffRange])
        .build(),
      SpreadsheetApp.newConditionalFormatRule()
        .whenTextContains('AI 摘錄較詳細')
        .setBackground('#fef3c7')
        .setFontColor('#92400e')
        .setRanges([diffRange])
        .build(),
      SpreadsheetApp.newConditionalFormatRule()
        .whenTextContains('內容有差異')
        .setBackground('#dbeafe')
        .setFontColor('#1e40af')
        .setRanges([diffRange])
        .build(),
      SpreadsheetApp.newConditionalFormatRule()
        .whenTextContains('大致相符')
        .setBackground('#dcfce7')
        .setFontColor('#166534')
        .setRanges([diffRange])
        .build(),
      SpreadsheetApp.newConditionalFormatRule()
        .whenTextContains('待下次')
        .setBackground('#f1f5f9')
        .setFontColor('#475569')
        .setRanges([diffRange])
        .build(),
      SpreadsheetApp.newConditionalFormatRule()
        .whenTextContains('略過')
        .setBackground('#f1f5f9')
        .setFontColor('#64748b')
        .setRanges([diffRange])
        .build(),
    ];
    sheet.setConditionalFormatRules(rules);
  }

  const colWidths = [95, 190, 70, 300, 300, 100, 110, 85, 95, 120, 120, 130, 190, 220];
  for (let c = 0; c < Math.min(colWidths.length, numCols); c++) {
    sheet.setColumnWidth(c + 1, colWidths[c]);
  }

  fullRange.createFilter();

  const loadedTime = Utilities.formatDate(new Date(), 'Asia/Taipei', 'yyyy-MM-dd HH:mm:ss');
  sheet.getRange('A1').setNote('最後載入時間：' + loadedTime + '（共 ' + (numRows - 1) + ' 家總部特約）');

  notifyUser_('已載入「' + AUDIT_SHEET_NAME + '」分頁（共 ' + (numRows - 1) + ' 家總部特約）。\n看到更準確的資料，可直接複製貼到「' + OVERRIDE_SHEET_NAME + '」分頁！');
}

/**
 * 一鍵建立「每週一上午 08:30（台灣時間）」自動同步觸發條件
 */
function installWeeklyTrigger() {
  const triggers = ScriptApp.getProjectTriggers();
  for (let i = 0; i < triggers.length; i++) {
    if (triggers[i].getHandlerFunction() === 'syncWelfareMasterSheet') {
      ScriptApp.deleteTrigger(triggers[i]);
    }
  }

  ScriptApp.newTrigger('syncWelfareMasterSheet')
    .timeBased()
    .onWeekDay(ScriptApp.WeekDay.MONDAY)
    .atHour(8)
    .nearMinute(30)
    .inTimezone('Asia/Taipei')
    .create();

  notifyUser_('已完成設定！系統將於每週一上午 08:30 自動更新「' + TARGET_SHEET_NAME + '」並紀錄異動至「' + CHANGELOG_SHEET_NAME + '」。');
}
