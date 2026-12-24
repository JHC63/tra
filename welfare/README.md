# 臺鐵特約商店查詢（RailKit 模組）

本模組採用 **全自動增量解析 ＋ Google Sheet 自動同步 ＋ 高資安隔離** 架構，整合：
1. **總部公開 Google Drive**（公司／工會／職福會）：每週一自動掃描，並針對尚未快取且未人工微調的新檔案，透過 **NVIDIA NIM 免費 API** 自動摘錄優惠簡介（文字型 PDF 走文字模型、掃描 PDF 與圖檔 DM 走視覺模型）。
2. **Google Sheet 人工微調與地方分會清冊**：免碰程式碼即可覆寫總部資料或新增地方分會特約（預設內建嘉義分會 31 家特約）。
3. **Google Sheet 總表自動更新**：由試算表內建 Apps Script 每週一主動拉取 GitHub Pages 公開 CSV，**完全不需外流 Google Service Account 寫入私鑰**。

---

## 高資安防線設計

- **前端零金鑰**：網頁只讀取靜態 `welfare/data/vendors.json`，絕不接觸任何 API Key。
- **最小權限排程**：GitHub Actions 僅監聽 `schedule` 與 `workflow_dispatch`（**絕不監聽 `pull_request`**），僅授權 `contents: write`。
- **防清空保護鎖**：Drive 掃描結果為 0 筆或檔案數驟降逾 40% 時自動中止，絕不覆蓋現有資料。
- **URL 網域白名單與防釣魚**：Sheet 內 `原檔網址` 僅放行 `./docs/`、`https://drive.google.com/`、`https://docs.google.com/`，其餘一律拒收。
- **個資清洗與毒藥檔防護**：NVIDIA 解析強制濾除承辦人姓名、身分證字號、私人手機、HTML 與網址，並截斷 ≤ 70 字；單檔 > 15MB 跳過、同一版本連敗 2 次自動標記 `skipped` 不再重打。

---

## 3 步啟用全自動運作

### 步驟 1：設定 GitHub Secrets（與選填模型 Variables）

前往 GitHub Repo **Settings → Secrets and variables → Actions → Repository secrets** 新增 2 組金鑰：

1. **`GOOGLE_DRIVE_API_KEY`**（必填・唯讀）
   - 至 [Google Cloud Console](https://console.cloud.google.com/) 建立專案 → 啟用 **Google Drive API** → 建立 **API 金鑰**（建議於金鑰限制中勾選僅限 `Google Drive API`）。
2. **`NVIDIA_API_KEY`**（選填・免費）
   - 至 [NVIDIA Build (NIM)](https://build.nvidia.com/) 登入並取得免費 API Key（`nvapi-...`）。未設定時系統仍正常同步，僅新檔維持預設導引句。
3. **（選填）模型名稱熱更新**：若未來 NVIDIA 免費模型更名或退役，可於 **Repository variables** 新增 `NVIDIA_TEXT_MODELS`、`NVIDIA_VISION_MODELS`（以逗號分隔多個備援模型 ID），無需修改程式碼即可即時生效。

---

### 步驟 2：建立 Google Sheet 3 分頁並設定 GitHub Variables

在 Google Sheets 建立一份「臺鐵特約商店管理表」，規劃以下 3 類分頁：

| 分頁名稱 | 用途 | 初始匯入範本 |
| :--- | :--- | :--- |
| **`全部特約總表`** | 全自動同步產出（**勿手動編輯**，每週一 08:30 自動覆寫） | 無須匯入（由步驟 3 自動寫入） |
| **`人工微調覆寫`** | 優先度最高，覆寫總部廠商簡介、地址、電話或效期 | 匯入 `welfare/data/overrides-template.csv` |
| **`嘉義分會`**（可再增各分會分頁） | 地方分會自行維護特約清單 | 匯入 `welfare/data/branches/chiayi-union.csv` |

完成分頁建立後：
1. 點選右上角「共用」→ 設為 **「知道連結的任何人 → 檢視者」**。
2. 取得各分頁網址中的試算表 ID 與分頁 `gid`，組合成 CSV 匯出網址：
   `https://docs.google.com/spreadsheets/d/<試算表ID>/export?format=csv&gid=<分頁GID>`
3. 前往 GitHub **Settings → Secrets and variables → Actions → Variables** 新增：
   - **`OVERRIDE_SHEET_CSV_URL`**：貼上「`人工微調覆寫`」分頁的 CSV 網址。
   - **`BRANCH_SHEET_CSV_URLS`**：貼上「`嘉義分會`」等各分會分頁的 CSV 網址（多個分頁請用逗號 `,` 分隔；未設定時自動備援讀取本機 `welfare/data/branches/*.csv`）。

---

### 步驟 3：貼上 `sheet-auto-sync.gs` 設定每週一 08:30 自動同步

1. 在剛剛建立的 Google 試算表上方點選 **「擴充功能 → Apps Script」**。
2. 將本專案 [`welfare/automation/sheet-auto-sync.gs`](./automation/sheet-auto-sync.gs) 的完整程式碼貼入 `Code.gs` 並儲存（Ctrl+S）。
3. 回到 Google 試算表重新整理頁面，上方會出現 **「🚆 臺鐵特約同步」** 選單：
   - 點選 **「立即同步『全部特約總表』」**（首次需同意授權讀取外部網址與編輯本試算表），確認分頁 1 正常寫入並套用效期著色。
   - 點選 **「設定每週一 08:30 自動排程」**，即完成全自動排程設定！

> **每週一自動時間軸（台灣時間）**：
> - **08:00**：GitHub Actions 掃描總部 Drive ＋ NVIDIA 增量解析新檔 ＋ 合併覆寫與分會 Sheet → 產出 `vendors.json` 與 `all-vendors.csv` 推送至 GitHub Pages。
> - **08:30**：Google Sheet Apps Script 主動拉取 `https://jhc63.github.io/tra/welfare/data/all-vendors.csv` 更新分頁 1「全部特約總表」（完全不動其他分頁）。
> - 如需臨時更新，隨時可至 GitHub Actions 點擊 **Run workflow** 立即執行。

---

## 本機驗證指令

```bash
node welfare/scripts/sync-drive.mjs --from-local
```

執行後將重新產出 `welfare/data/vendors.json`、`welfare/data/all-vendors.csv`、`welfare/data/ai_cache.json` 與 `welfare/data/sync_log.json`，可離線驗證排序、格式與 UTF-8 BOM 編碼。
