# 臺鐵特約商店查詢（RailKit 模組）

本模組自動整合：
1. **總部公開 Google Drive**（公司／工會／職福會）：每週一自動掃描，免解析 PDF、零 AI 成本。
2. **地方分會特約（方案 A：Google Sheet 自動同步）**：已內建嘉義分會 31 家特約（含原檔 PDF）作為預設清冊，接上 Google Sheet 後即可免碰程式碼直接多人維護。

---

## 啟用「每週自動更新」設定步驟

前往 GitHub Repo **Settings → Secrets and variables → Actions**：

### 1. 總部 Google Drive 自動同步（必填 1 組免費唯讀金鑰）
- 至 [Google Cloud Console](https://console.cloud.google.com/) 建立專案 → 啟用 **Google Drive API** → 建立 **API 金鑰**（建議限制僅供 Google Drive API 使用）。
- 在 GitHub **Repository secrets** 新增：
  - Name：`GOOGLE_DRIVE_API_KEY`
  - Value：貼上 API 金鑰

### 2. 地方分會 Google Sheet 自動同步（方案 A，選填・設定後即接管本機 CSV）
1. 在 Google Sheets 建立試算表，直接匯入 `welfare/data/branches/chiayi-union.csv` 作為第一個分頁（未來每增加一個分會，開新分頁沿用相同欄位即可；`座標` 欄位留空也沒關係，系統會自動依縣市標示）。
2. 點選右上角「共用」→ 設為 **「知道連結的任何人 → 檢視者」**（或選「檔案 → 分享 → 發布到網路 → CSV」）。
3. 取得各分頁的 CSV 網址：
   `https://docs.google.com/spreadsheets/d/你的試算表ID/export?format=csv&gid=分頁GID`
4. 在 GitHub **Variables**（或 Secrets）新增：
   - Name：`BRANCH_SHEET_CSV_URLS`
   - Value：貼上 CSV 網址（多個分會分頁請用逗號 `,` 分隔）

完成後，**每週一上午 08:00（台灣時間）** GitHub Actions 會自動同步總部 Drive 與所有地方分會 Google Sheet 並更新網站，亦可隨時在 Actions 分頁點 **Run workflow** 立即同步！
