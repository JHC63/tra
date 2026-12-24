/**
 * 臺鐵特約商店 Google Sheet 自動拉取與初始化腳本（高資安・零寫入私鑰架構）
 *
 * 使用方式：
 * 1. 開啟你的臺鐵特約管理 Google 試算表
 * 2. 點選上方選單「擴充功能 → Apps Script」
 * 3. 將本檔案完整貼入 Code.gs 並儲存
 * 4. 回到試算表重新整理，於上方「🚆 臺鐵特約同步」選單點選：
 *    -「🌱 一鍵初始化空白分頁（人工微調／嘉義分會）」→ 僅於分頁空白時匯入初始範本，絕不覆蓋已有資料
 *    -「🔄 立即同步『全部特約總表』」→ 更新分頁 1 全部特約總表
 *    -「🔍 載入『AI差異對照』分頁」→ 載入影子對照結果供並排審核
 *    -「⏰ 設定每週一 08:30 自動排程」→ 啟用每週自動更新分頁 1
 *
 * 安全保證：
 * - 每週自動排程僅更新分頁「全部特約總表」，絕不碰觸「人工微調覆寫」與各地方分會分頁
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
const AUDIT_SHEET_NAME = 'AI差異對照';

const EXPECTED_FIRST_HEADER = '來源';
const MIN_EXPECTED_COLUMNS = 12;

/**
 * 開啟試算表時自動加入自訂選單
 */
function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('🚆 臺鐵特約同步')
    .addItem('🔄 立即同步「全部特約總表」', 'syncWelfareMasterSheet')
    .addItem('🌱 一鍵初始化空白分頁（人工微調／嘉義分會）', 'initializeEditableTabsIfEmpty')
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
 * 每週一 08:30 自動從 GitHub Pages 拉取最新 all-vendors.csv 更新分頁 1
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
  if (!sheet) {
    sheet = ss.insertSheet(TARGET_SHEET_NAME, 0);
  }

  const existingFilter = sheet.getFilter();
  if (existingFilter) {
    existingFilter.remove();
  }

  const numRows = rows.length;
  const numCols = rows[0].length;

  // 僅清除「全部特約總表」內容與條件格式（完全不碰其他分頁）
  sheet.clearContents();
  sheet.clearConditionalFormatRules();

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

    sheet.getRange(2, 5, numRows - 1, 1).setWrapStrategy(SpreadsheetApp.WrapStrategy.WRAP);
    sheet.getRange(2, 7, numRows - 1, 1).setWrapStrategy(SpreadsheetApp.WrapStrategy.WRAP);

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

  const colWidths = [110, 75, 65, 200, 320, 85, 240, 125, 105, 105, 220, 100];
  for (let c = 0; c < Math.min(colWidths.length, numCols); c++) {
    sheet.setColumnWidth(c + 1, colWidths[c]);
  }

  fullRange.createFilter();

  const syncedTime = Utilities.formatDate(new Date(), 'Asia/Taipei', 'yyyy-MM-dd HH:mm:ss');
  sheet.getRange('A1').setNote('最後自動同步時間：' + syncedTime + '（共 ' + (numRows - 1) + ' 家特約）');

  Logger.log('Synced ' + (numRows - 1) + ' vendors into "' + TARGET_SHEET_NAME + '" at ' + syncedTime);
}

/**
 * 一鍵初始化空白分頁（「人工微調覆寫」與「嘉義分會」）
 * 安全保護：只要該分頁已有任何內容（getLastRow() > 0），絕對跳過不覆蓋！
 */
function initializeEditableTabsIfEmpty() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const configs = [
    {
      name: OVERRIDE_SHEET_NAME,
      url: OVERRIDES_TEMPLATE_CSV_URL,
      headerBg: '#1e3a5f',
      colWidths: [190, 85, 320, 85, 240, 130, 110, 220],
      wrapCols: [3, 5, 8],
    },
    {
      name: CHIAYI_SHEET_NAME,
      url: CHIAYI_BRANCH_CSV_URL,
      headerBg: '#0f766e',
      colWidths: [95, 70, 65, 210, 320, 80, 250, 135, 95, 155, 185],
      wrapCols: [5, 7],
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

  notifyUser_('空白分頁初始化結果：\n\n' + report.join('\n'));
}

/**
 * 載入 NVIDIA AI 影子差異對照表至獨立分頁「AI差異對照」
 * （僅更新「AI差異對照」分頁，絕不動「全部特約總表」、「人工微調覆寫」與分會分頁）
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
    // 第 4 欄（目前系統簡介）與第 5 欄（NVIDIA實讀簡介）啟用自動換行方便並排比對
    sheet.getRange(2, 4, numRows - 1, 2).setWrapStrategy(SpreadsheetApp.WrapStrategy.WRAP);

    // 第 12 欄（差異標記）條件著色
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

  // 欄寬：廠商編號,商店名稱,原檔類型,目前系統簡介,NVIDIA實讀簡介,目前到期日,NVIDIA實讀到期日,目前縣市,NVIDIA實讀縣市,目前電話,NVIDIA實讀電話,差異標記,使用模型,原檔網址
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

  notifyUser_('已完成設定！系統將於每週一上午 08:30 自動更新「' + TARGET_SHEET_NAME + '」。');
}
