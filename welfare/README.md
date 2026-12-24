# 臺鐵特約商店查詢（RailKit 模組）

本模組採用 **全自動增量解析 ＋ 地方分會無腦投放資料夾 ＋ 免費自動門牌定位 ＋ 三表統一 13 欄格式 ＋ 高資安隔離** 架構，整合：
1. **總部公開 Google Drive**（公司／工會／職福會）：每週一自動掃描，並針對尚未快取且未人工微調的新檔案，透過 **NVIDIA NIM 免費 API** 自動摘錄優惠簡介、地址與效期（文字型 PDF 走文字模型、掃描 PDF 與圖檔 DM 走視覺模型）。
2. **地方分會無腦投放 Google Drive 資料夾（`EXTRA_DRIVE_FOLDER_IDS`）**：把各分會的 **單店合約 PDF、DM 圖檔（JPG/PNG）、CSV／Google 試算表、或一本多店彙整清冊 PDF** 直接丟進對應分會子資料夾（如 `05-嘉義分會`、`07-高雄分會`），系統自動依資料夾認分會、單店自動解析、清冊 PDF 自動逐頁拆解成多筆獨立廠商，刪檔即自動下架。
3. **免費自動門牌定位（OpenStreetMap Nominatim ＋ `geocode_cache.json` 永久快取）**：工作表完全不需填經緯度，只要填門牌地址（多據點以 `｜` 分隔），系統每週自動將門牌轉成精準經緯度並永久快取，直接顯示在地圖模式（附一鍵導航）。
4. **Google Sheet 三表統一 13 欄格式**：`全部特約總表`、`人工微調覆寫`、`各地方分會` 欄位 100% 一致，想微調任何總部或地方分會資料，**直接從總表整列複製貼上到「人工微調覆寫」修改即可**；並由內建 Apps Script 主動拉取與追蹤異動，**完全不需外流 Google Service Account 寫入私鑰**。

---

## 三張工作表統一 13 欄標準格式

| # | 欄位名稱 | 分頁 1「全部特約總表」（自動產生） | 分頁 2「人工微調覆寫」（最高優先） | 分頁 3+「各地方分會」（自行維護） |
| :-: | :--- | :--- | :--- | :--- |
| 1 | **`來源`** | 總部單位或分會名稱 | 選填（留空或貼自總表皆可） | 必填（如 `嘉義分會`） |
| 2 | **`編號`** | 廠商編號（如 `A001`、`CY03`） | 比對主鍵（無編號則依店名比對） | 分會自訂編號 |
| 3 | **`類別`** | `食`/`衣`/`住`/`行`/`育樂`/`其他` | 留空沿用原值；填寫則覆寫 | 必填 |
| 4 | **`商店名稱`** | 店名 | 比對主鍵（也可修正顯示店名） | 必填 |
| 5 | **`優惠簡介`** | 優惠重點 | 留空沿用；填寫則覆寫 | 必填 |
| 6 | **`縣市`** | 台灣 22 縣市／`多縣市`／`全台`／`線上／全台` | 留空沿用；填寫則覆寫 | 選填（未填依地址推斷） |
| 7 | **`地址`** | 門市門牌（多據點以 `｜` 分隔） | 填門牌地址即可（系統自動定位） | 填門牌地址即可（多據點以 `｜` 分隔） |
| 8 | **`電話`** | 門市營業電話（純文字保留開頭 0） | 留空沿用；填寫則覆寫 | 選填 |
| 9 | **`效期狀態`** | 系統自動計算＋條件著色 | 留空（系統自動重算） | 留空（系統自動計算） |
| 10 | **`到期日`** | `YYYY-MM-DD` 或 `永久` | 支援 `116.12.31`、`2027-12-31`、`永久` | 支援 `116.12.31`、`永久` |
| 11 | **`原檔網址`** | 可點擊 PDF／DM 公開連結 | 留空沿用（僅白名單網域放行） | 限 `./docs/`、`drive.google.com`、`docs.google.com` |
| 12 | **`最後更新`** | `YYYY-MM-DD` | 留空（系統自動紀錄） | 留空（系統自動紀錄） |
| 13 | **`備註`** | 顯示人工覆寫備註 | 內部審核筆記（不影響前台顯示） | 內部備註 |

> 若先前已建立舊版分頁，只需先清空「人工微調覆寫」與「嘉義分會」內容，再點選選單 **「🌱 一鍵初始化空白分頁」** 即可立刻重建為最新統一 13 欄格式。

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
   - 至 [Google Cloud Console](https://console.cloud.google.com/) 建立獨立免費專案（不需綁卡）→ 僅啟用 **Google Drive API** → 建立 **API 金鑰** → 在「API 限制」中勾選**僅限 `Google Drive API`**。
2. **`NVIDIA_API_KEY`**（選填・免費）
   - 至 [NVIDIA Build (NIM)](https://build.nvidia.com/) 登入並取得免費 API Key（`nvapi-...`）。未設定時系統仍正常同步，僅新檔維持預設導引句。
3. **模型名稱熱更新（已內建最新備援清單）**：可在 **Repository variables** 維護 `NVIDIA_TEXT_MODELS`、`NVIDIA_VISION_MODELS`（以逗號分隔多個模型 ID），無需修改程式碼即可即時熱切換。

---

### 步驟 2：建立 Google 試算表並貼上 `sheet-auto-sync.gs`（一鍵建妥 3 分頁！）

1. 在 Google Sheets 建立一份空白試算表「臺鐵特約商店管理表」。
2. 點選上方 **「擴充功能 → Apps Script」**，將 [`welfare/automation/sheet-auto-sync.gs`](./automation/sheet-auto-sync.gs) 完整貼入 `Code.gs` 並儲存（Ctrl+S）。
3. 回到 Google 試算表重新整理頁面，上方會出現 **「🚆 臺鐵特約同步」** 選單，依序點選：
   - **「🌱 一鍵初始化空白分頁（人工微調／嘉義分會／異動紀錄）」**：自動建立「`人工微調覆寫`」範本、「`嘉義分會`」31 家現有資料與「`特約異動紀錄`」工作表（**有資料時絕不覆蓋**）。
   - **「🔄 立即同步『全部特約總表』」**：自動建立並寫入分頁 1「`全部特約總表`」與效期條件著色，同時自動比對新舊資料將 **➕ 新增／🗑️ 移除／✏️ 變更** 紀錄在「`特約異動紀錄`」最上方。
   - **「⏰ 設定每週一 08:30 自動排程」**：完成每週自動拉取與異動紀錄排程（絕不動人工編輯分頁）。

---

### 步驟 3：將分頁 2／3 網址回填至 GitHub Variables（完成雙向循環）

1. 在 Google 試算表右上角點選「共用」→ 設為 **「知道連結的任何人 → 檢視者」**。
2. 取得「`人工微調覆寫`」與「`嘉義分會`」（及未來新增分會）各分頁的試算表 ID 與 `gid`，組成 CSV 網址：
   `https://docs.google.com/spreadsheets/d/<試算表ID>/export?format=csv&gid=<分頁GID>`
3. 前往 GitHub **Settings → Secrets and variables → Actions → Variables** 新增：
   - **`OVERRIDE_SHEET_CSV_URL`**：貼上「`人工微調覆寫`」分頁的 CSV 網址。
   - **`BRANCH_SHEET_CSV_URLS`**：貼上「`嘉義分會`」等各分會分頁的 CSV 網址（多個分頁請用逗號 `,` 分隔；未設定時自動備援讀取本機 `welfare/data/branches/*.csv`）。

> **每週一自動時間軸（台灣時間）**：
> - **08:00**：GitHub Actions 掃描總部 Drive ＋ NVIDIA 增量解析新檔 ＋ 合併覆寫與分會 Sheet → 產出 `vendors.json` 與 `all-vendors.csv` 推送至 GitHub Pages。
> - **08:30**：Google Sheet Apps Script 主動拉取 `https://jhc63.github.io/tra/welfare/data/all-vendors.csv` 更新分頁 1「全部特約總表」（完全不動其他分頁）。

---

## 進階：AI 影子差異對照體檢（不動線上網站）

若想讓 NVIDIA 重新實讀目前系統上既有總部廠商的 PDF／圖片並與現有資料並排比對，**完全不影響線上網站與精準地圖座標**：

1. 前往 GitHub Repo → **Actions** →「每週自動同步臺鐵特約資料」→ **Run workflow**：
   - `mode` 選 **`audit`**
   - `audit_limit` 填入本次最多解析家數（預設 `20`，會將結果快取於 `ai_audit_cache.json`，分批跑不重打）
2. 執行完成後，回到 Google 試算表點選 **「🚆 臺鐵特約同步 → 🔍 載入『AI差異對照』分頁」**。
3. 系統會將 **`⚠️ 到期日不同`** 與 **`💡 AI 摘錄較詳細`** 排在最上方；確認 AI 讀得更準的店家，直接複製內容貼進「`人工微調覆寫`」分頁即可安全升級（保留原精準地圖座標）。

---

## 本機驗證指令

```bash
# 正常同步驗證（離線）
node welfare/scripts/sync-drive.mjs --from-local

# 本機驗證並測試免費 OSM 自動門牌定位
node welfare/scripts/sync-drive.mjs --from-local --geocode

# 影子差異對照驗證（離線）
node welfare/scripts/sync-drive.mjs --audit --from-local
```
