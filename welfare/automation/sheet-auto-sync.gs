/**
 * 臺鐵特約商店 Google Sheet 自動拉取腳本（高資安・零寫入私鑰架構）
 *
 * 使用方式：
 * 1. 開啟你的臺鐵特約管理 Google 試算表
 * 2. 點選上方選單「擴充功能 → Apps Script」
 * 3. 將本檔案完整貼入 Code.gs 並儲存
 * 4. 回到試算表重新整理，於上方「🚆 臺鐵特約同步」選單點選：
 *    -「立即同步『全部特約總表』」測試拉取
 *    -「設定每週一 08:30 自動排程」啟用每週自動更新
 *
 * 安全保證：
 * - 僅更新分頁「全部特約總表」，絕不碰觸「人工微調覆寫」與各地方分會分頁
 * - 內建防清空保護，來源異常或筆數為 0 時自動中止，不覆蓋現有表格
 */

const CSV_URL = 'https://jhc63.github.io/tra/welfare/data/all-vendors.csv';
const TARGET_SHEET_NAME = '全部特約總表';
const EXPECTED_FIRST_HEADER = '來源';
const MIN_EXPECTED_COLUMNS = 12;

/**
 * 開啟試算表時自動加入自訂選單
 */
function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('🚆 臺鐵特約同步')
    .addItem('立即同步「全部特約總表」', 'syncWelfareMasterSheet')
    .addItem('設定每週一 08:30 自動排程', 'installWeeklyTrigger')
    .addToUi();
}

/**
 * 每週一 08:30 自動從 GitHub Pages 拉取最新 all-vendors.csv 更新分頁 1
 */
function syncWelfareMasterSheet() {
  const response = UrlFetchApp.fetch(CSV_URL, {
    muteHttpExceptions: true,
    followRedirects: true,
  });

  const statusCode = response.getResponseCode();
  if (statusCode !== 200) {
    throw new Error(`無法讀取特約總表 CSV（HTTP ${statusCode}），已中止更新。`);
  }

  // 移除 UTF-8 BOM 後解析 CSV
  const csvText = response.getContentText('UTF-8').replace(/^\uFEFF/, '');
  if (!csvText.trim()) {
    throw new Error('下載的 CSV 內容為空，已中止覆蓋。');
  }

  const rows = Utilities.parseCsv(csvText);
  if (!rows || rows.length < 2) {
    throw new Error('CSV 有效資料列少於 1 筆，已觸發防清空保護並中止覆蓋。');
  }
  if (rows[0].length < MIN_EXPECTED_COLUMNS || rows[0][0].trim() !== EXPECTED_FIRST_HEADER) {
    throw new Error(`CSV 表頭格式不符（首欄為「${rows[0][0]}」，共 ${rows[0].length} 欄），已中止覆蓋。`);
  }

  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(TARGET_SHEET_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(TARGET_SHEET_NAME, 0);
  }

  // 先移除舊篩選器，避免寫入範圍不一致
  const existingFilter = sheet.getFilter();
  if (existingFilter) {
    existingFilter.remove();
  }

  const numRows = rows.length;
  const numCols = rows[0].length;

  // 確保每列欄數一致
  const normalizedRows = rows.map(function (r) {
    if (r.length === numCols) return r;
    if (r.length > numCols) return r.slice(0, numCols);
    return r.concat(new Array(numCols - r.length).fill(''));
  });

  // 僅清除「全部特約總表」內容與條件格式（完全不碰其他分頁）
  sheet.clearContents();
  sheet.clearConditionalFormatRules();

  // 一次批次寫入所有資料
  const fullRange = sheet.getRange(1, 1, numRows, numCols);
  fullRange.setValues(normalizedRows);

  // 凍結首列並美化表頭
  sheet.setFrozenRows(1);
  const headerRange = sheet.getRange(1, 1, 1, numCols);
  headerRange
    .setBackground('#0f2a4a')
    .setFontColor('#ffffff')
    .setFontWeight('bold')
    .setVerticalAlignment('middle')
    .setHorizontalAlignment('center');
  sheet.setRowHeight(1, 30);

  // 設定基本排版與自動換行
  if (numRows > 1) {
    const bodyRange = sheet.getRange(2, 1, numRows - 1, numCols);
    bodyRange.setVerticalAlignment('top').setWrapStrategy(SpreadsheetApp.WrapStrategy.CLIP);

    // 優惠簡介（第 5 欄）與地址（第 7 欄）啟用換行以利閱讀
    sheet.getRange(2, 5, numRows - 1, 1).setWrapStrategy(SpreadsheetApp.WrapStrategy.WRAP);
    sheet.getRange(2, 7, numRows - 1, 1).setWrapStrategy(SpreadsheetApp.WrapStrategy.WRAP);

    // 效期狀態（第 9 欄）套用條件著色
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

  // 建議欄寬：來源、編號、類別、商店名稱、優惠簡介、縣市、地址、電話、效期狀態、到期日、原檔網址、最後更新
  const colWidths = [110, 75, 65, 200, 320, 85, 240, 125, 105, 105, 220, 100];
  for (let c = 0; c < Math.min(colWidths.length, numCols); c++) {
    sheet.setColumnWidth(c + 1, colWidths[c]);
  }

  // 重新套用全表篩選器
  fullRange.createFilter();

  // 於 A1 備註紀錄最後同步時間（不干擾資料列）
  const syncedTime = Utilities.formatDate(new Date(), 'Asia/Taipei', 'yyyy-MM-dd HH:mm:ss');
  sheet.getRange('A1').setNote(`最後自動同步時間：${syncedTime}（共 ${numRows - 1} 家特約）`);

  Logger.log(`Synced ${numRows - 1} vendors into "${TARGET_SHEET_NAME}" at ${syncedTime}`);
}

/**
 * 一鍵建立「每週一上午 08:30（台灣時間）」自動同步觸發條件
 */
function installWeeklyTrigger() {
  // 先清除同函式舊觸發條件，避免重複建立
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

  try {
    SpreadsheetApp.getUi().alert('已完成設定！系統將於每週一上午 08:30 自動更新「全部特約總表」。');
  } catch (e) {
    Logger.log('Weekly Monday 08:30 (Asia/Taipei) trigger installed.');
  }
}
