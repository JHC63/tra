#!/usr/bin/env node
/**
 * 臺鐵特約商店「全自動增量解析 ＋ 高資安隔離」同步腳本
 *
 * 資料來源：
 * 1. 總部公開 Google Drive（GOOGLE_DRIVE_API_KEY 唯讀，支援 Shortcut 與中文日期；本機驗證可用 --from-local）
 * 2. Google Sheet「人工微調覆寫」分頁（OVERRIDE_SHEET_CSV_URL，優先度最高）
 * 3. 本機既有人工覆寫（welfare/data/vendor_overrides.json）
 * 4. NVIDIA NIM API 增量自動解析（NVIDIA_API_KEY，僅解析尚未快取且無人工覆寫之新檔，支援文字／視覺雙模與多模型備援）
 * 5. 地方分會 Google Sheet（BRANCH_SHEET_CSV_URLS，逗號分隔；未設定時備援讀取 welfare/data/branches/*.csv）
 *
 * 輸出：
 * - welfare/data/vendors.json       （前端靜態資料，排序：地區 > 分類 > 效期）
 * - welfare/data/all-vendors.csv    （UTF-8 BOM，供 Google Sheet Apps Script 主動拉取）
 * - welfare/data/ai_cache.json      （NVIDIA 解析快取與毒藥檔防護）
 * - welfare/data/sync_log.json      （同步心跳紀錄）
 */

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { fileURLToPath } from 'node:url';

const execFileAsync = promisify(execFile);

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const WELFARE_DIR = path.resolve(__dirname, '..');
const DATA_DIR = path.join(WELFARE_DIR, 'data');
const BRANCHES_DIR = path.join(DATA_DIR, 'branches');

const DRIVE_ROOT_ID = process.env.DRIVE_FOLDER_ID || '16w_dDT7gbMbWUOujBpZAFi6XM1PygcIz';
const EXTRA_DRIVE_FOLDER_IDS = (process.env.EXTRA_DRIVE_FOLDER_IDS ?? '15P5gYgu-EVa9QZgzkwwIW9SmWWQ7Wf6o')
  .split(/[\n,]+/)
  .map((s) => s.trim())
  .filter(Boolean);
const MAX_CATALOG_PAGES = Math.max(1, Number(process.env.MAX_CATALOG_PAGES) || 20);
const SITE_BASE_URL = (process.env.SITE_BASE_URL || 'https://jhc63.github.io/tra/welfare').replace(/\/+$/, '');
const OVERRIDES_PATH = path.join(DATA_DIR, 'vendor_overrides.json');
const AI_CACHE_PATH = path.join(DATA_DIR, 'ai_cache.json');
const AI_AUDIT_CACHE_PATH = path.join(DATA_DIR, 'ai_audit_cache.json');
const GEOCODE_CACHE_PATH = path.join(DATA_DIR, 'geocode_cache.json');
const VENDORS_OUT_PATH = path.join(DATA_DIR, 'vendors.json');
const ALL_VENDORS_CSV_PATH = path.join(DATA_DIR, 'all-vendors.csv');
const AI_AUDIT_CSV_PATH = path.join(DATA_DIR, 'ai-audit.csv');
const SYNC_LOG_PATH = path.join(DATA_DIR, 'sync_log.json');

const UNIFIED_CSV_HEADERS = [
  '來源', '編號', '類別', '商店名稱', '優惠簡介',
  '縣市', '地址', '電話', '效期狀態', '到期日',
  '原檔網址', '最後更新', '備註',
];

const NOMINATIM_ENDPOINT = 'https://nominatim.openstreetmap.org/search';
const NOMINATIM_USER_AGENT = 'RailKit-TRA-Welfare-Sync/1.0 (https://github.com/JHC63/tra)';
const MAX_GEOCODE_PER_RUN = Math.max(1, Number(process.env.MAX_GEOCODE_PER_RUN) || 20);
const GEOCODE_INTERVAL_MS = 1150; // 嚴格遵守 OSM Nominatim <= 1 req/sec 免費政策
const TAIWAN_BOUNDS = { minLat: 21.5, maxLat: 26.5, minLng: 118.0, maxLng: 122.5 };

const NVIDIA_ENDPOINT = 'https://integrate.api.nvidia.com/v1/chat/completions';
const MAX_AI_PER_RUN = Math.max(1, Number(process.env.MAX_AI_PER_RUN) || 15);
const MAX_AI_FILE_BYTES = 15 * 1024 * 1024; // 15 MB
const MAX_VISION_IMAGE_BYTES = 4.5 * 1024 * 1024; // ~6 MB base64 safety cap
const AI_CALL_INTERVAL_MS = 2000;
const AI_TEXT_TIMEOUT_MS = 35000;
const AI_VISION_TIMEOUT_MS = 45000;
const MAX_AI_DURATION_MS = 6 * 60 * 1000; // 單次排程 AI 總耗時上限 6 分鐘，絕不卡死
const POPPLER_TIMEOUT_MS = 15000;
const POISON_FAIL_LIMIT = 2;
const CIRCUIT_BREAKER_THRESHOLD = 2;
const GRACE_DAYS = 45;

const DEFAULT_TEXT_MODELS = [
  'qwen/qwen4-35b-a3b',
  'moonshotai/kimi-k3.1-pro',
  'z-ai/glm-5.3-flash',
  'minimaxai/minimax-m3.1-flash',
  'nvidia/nemotron-3.5-lightning-30b-a3b',
];

const DEFAULT_VISION_MODELS = [
  'qwen/qwen4-35b-a3b',
  'nvidia/nemotron-3.5-super-vl-120b-a12b',
  'moonshotai/kimi-k3.1-pro',
  'z-ai/glm-5.3-flash',
];

const LOCAL_SNAPSHOT_MAP = [
  { file: 'ls_01.json', source: '臺鐵公司', category: '其他', folderName: '01-臺鐵公司特約優惠' },
  { file: 'ls_02.json', source: '臺鐵工會', category: '行', folderName: '02-臺鐵工會特約優惠' },
  { file: 'ls_03.json', source: '臺鐵職福會', category: '其他', folderName: '03-臺鐵職福會特約優惠' },
  { file: 'ls_03A.json', source: '臺鐵職福會', category: '食', folderName: 'A-食-特約廠商優惠及合約(餐廳食品類)' },
  { file: 'ls_03B.json', source: '臺鐵職福會', category: '衣', folderName: 'B-衣-特約廠商優惠及合約(服裝.日用品類)' },
  { file: 'ls_03B_sub.json', source: '臺鐵職福會', category: '衣', folderName: 'B006.康是福健走杖詳細介紹', parentCode: 'B006' },
  { file: 'ls_03C.json', source: '臺鐵職福會', category: '住', folderName: 'C-住-特約廠商優惠及合約(旅遊住宿類)' },
  { file: 'ls_03D.json', source: '臺鐵職福會', category: '行', folderName: 'D-行-特約廠商優惠及合約(交通_通訊類)' },
  { file: 'ls_03E.json', source: '臺鐵職福會', category: '育樂', folderName: 'E-育樂-特約廠商優惠及合約(教育娛樂類)' },
  { file: 'ls_03Z.json', source: '臺鐵職福會', category: '其他', folderName: 'Z-其他-特約廠商優惠及合約(其他種類_電商)' },
];

const VALID_CATEGORIES = new Set(['食', '衣', '住', '行', '育樂', '其他']);

const TAIWAN_22_CITIES = [
  '基隆市', '台北市', '新北市', '桃園市', '新竹市', '新竹縣', '苗栗縣',
  '台中市', '彰化縣', '南投縣', '雲林縣', '嘉義市', '嘉義縣',
  '台南市', '高雄市', '屏東縣', '宜蘭縣', '花蓮縣', '台東縣',
  '澎湖縣', '金門縣', '連江縣',
];
const TAIWAN_22_CITY_SET = new Set(TAIWAN_22_CITIES);
const VALID_CITY_VALUES = new Set([...TAIWAN_22_CITIES, '多縣市', '全台', '線上／全台']);

const CITY_ORDER = [...TAIWAN_22_CITIES, '多縣市', '全台', '線上／全台'];
const CAT_ORDER = { 食: 1, 衣: 2, 住: 3, 行: 4, 育樂: 5, 其他: 6 };

const CITY_CENTER_COORDS = {
  基隆市: { lat: 25.1276, lng: 121.7392 },
  台北市: { lat: 25.0478, lng: 121.5170 },
  新北市: { lat: 25.0120, lng: 121.4657 },
  桃園市: { lat: 24.9936, lng: 121.3010 },
  新竹市: { lat: 24.8017, lng: 120.9718 },
  新竹縣: { lat: 24.8268, lng: 121.0129 },
  苗栗縣: { lat: 24.5602, lng: 120.8214 },
  台中市: { lat: 24.1477, lng: 120.6736 },
  彰化縣: { lat: 24.0518, lng: 120.5161 },
  南投縣: { lat: 23.9157, lng: 120.6844 },
  雲林縣: { lat: 23.7092, lng: 120.4313 },
  嘉義市: { lat: 23.4801, lng: 120.4491 },
  嘉義縣: { lat: 23.4589, lng: 120.2929 },
  台南市: { lat: 22.9999, lng: 120.2269 },
  高雄市: { lat: 22.6273, lng: 120.3014 },
  屏東縣: { lat: 22.6762, lng: 120.4929 },
  宜蘭縣: { lat: 24.7570, lng: 121.7530 },
  花蓮縣: { lat: 23.9872, lng: 121.6015 },
  台東縣: { lat: 22.7583, lng: 121.1444 },
  澎湖縣: { lat: 23.5712, lng: 119.5793 },
  金門縣: { lat: 24.4493, lng: 118.3767 },
  連江縣: { lat: 26.1505, lng: 119.9499 },
};

const AUTO_GEO_RULES = [
  { re: /台北|臺北|北車|京站|西門|南港|北投|大安|萬華|信義|中山|敦南|華山/, city: '台北市', ...CITY_CENTER_COORDS['台北市'] },
  { re: /新北|板橋|樹林|鶯歌|淡水|烏來|三重|新莊|中和|永和|新店/, city: '新北市', ...CITY_CENTER_COORDS['新北市'] },
  { re: /基隆|海科館/, city: '基隆市', ...CITY_CENTER_COORDS['基隆市'] },
  { re: /桃園|中壢|龍潭|大園|青埔|林口/, city: '桃園市', ...CITY_CENTER_COORDS['桃園市'] },
  { re: /新竹市|竹科/, city: '新竹市', ...CITY_CENTER_COORDS['新竹市'] },
  { re: /新竹|尖石|內灣|關西|北埔|竹北/, city: '新竹縣', ...CITY_CENTER_COORDS['新竹縣'] },
  { re: /苗栗|頭份|竹南|苑裡|三義|泰安|南庄/, city: '苗栗縣', ...CITY_CENTER_COORDS['苗栗縣'] },
  { re: /台中|臺中|烏日|大肚|大雅|文心|朝馬|逢甲|勤美|豐原|谷關/, city: '台中市', ...CITY_CENTER_COORDS['台中市'] },
  { re: /彰化|員林|大村|鹿港/, city: '彰化縣', ...CITY_CENTER_COORDS['彰化縣'] },
  { re: /南投|日月潭|溪頭|埔里|杉林溪|車埕|清境|魚池|鹿谷/, city: '南投縣', ...CITY_CENTER_COORDS['南投縣'] },
  { re: /雲林|虎尾|斗六|劍湖山/, city: '雲林縣', ...CITY_CENTER_COORDS['雲林縣'] },
  { re: /嘉義縣|朴子|民雄|太保|阿里山/, city: '嘉義縣', ...CITY_CENTER_COORDS['嘉義縣'] },
  { re: /嘉義/, city: '嘉義市', ...CITY_CENTER_COORDS['嘉義市'] },
  { re: /台南|臺南|永康|安定|安平|麻豆|關子嶺/, city: '台南市', ...CITY_CENTER_COORDS['台南市'] },
  { re: /高雄|左營|五福|鹽埕|駁二|草衙|義大|旗津|新興/, city: '高雄市', ...CITY_CENTER_COORDS['高雄市'] },
  { re: /屏東|墾丁|恆春|滿州|東港|小琉球/, city: '屏東縣', ...CITY_CENTER_COORDS['屏東縣'] },
  { re: /宜蘭|礁溪|羅東|蘇澳|頭城|烏石|五結|冬山/, city: '宜蘭縣', ...CITY_CENTER_COORDS['宜蘭縣'] },
  { re: /花蓮|太魯閣|光復|壽豐|瑞穗|玉里/, city: '花蓮縣', ...CITY_CENTER_COORDS['花蓮縣'] },
  { re: /台東|臺東|知本|池上|關山|鹿野/, city: '台東縣', ...CITY_CENTER_COORDS['台東縣'] },
  { re: /澎湖|馬公/, city: '澎湖縣', ...CITY_CENTER_COORDS['澎湖縣'] },
  { re: /金門/, city: '金門縣', ...CITY_CENTER_COORDS['金門縣'] },
  { re: /連江|馬祖/, city: '連江縣', ...CITY_CENTER_COORDS['連江縣'] },
];

const AI_SYSTEM_PROMPT = `你是臺鐵員工特約商店資料整理助理。請閱讀特約合約或優惠 DM，回傳「唯一一個合法 JSON 物件」，禁止輸出任何說明文字或 Markdown 標記。

JSON 欄位規格：
{
  "name": "特約商店正式店名（繁體中文，不含日期或『特約合約』字樣；無法判斷填 null）",
  "category": "分類，僅限六選一：食、衣、住、行、育樂、其他",
  "summary": "給臺鐵員工看的公開優惠重點摘要，繁體中文，嚴格 70 字以內，不含網址與 HTML 標籤",
  "city": "門市所在台灣縣市（如 台北市、台中市、嘉義市；多縣市填 多縣市；全台連鎖填 全台；純線上填 線上／全台；無法判斷填 null）",
  "address": "門市公開營業門牌地址（多據點請以全形直線｜分隔，如 總店：嘉義市民族路56號｜友愛店：嘉義市友愛路17號；無實體地址填 null）",
  "phone": "門市公開營業電話（僅限店家公開電話或客服專線，禁止承辦人個人手機；無則填 null）",
  "expiryDate": "合約或優惠到期日，格式 YYYY-MM-DD（民國年請加 1911 換算西元年；永久或未註明填 null）",
  "isPermanent": false
}

【最高資安與個資防線 — 嚴格遵守】
1. 絕對禁止輸出任何承辦人、聯絡人、負責人、店長或簽約代表之個人姓名。
2. 絕對禁止輸出身分證字號、私人手機號碼（09xx 開頭）、個人 Email、內部員工編號或任何帳號密碼。
3. 僅摘錄公開門市折扣／方案內容、營業門牌地址與公開營業市話。
4. summary 不得包含任何 http://、https:// 網址或 HTML 標籤，且必須簡潔精準、不超過 70 字。`;

const AI_CATALOG_SYSTEM_PROMPT = `你是臺鐵員工特約商店清冊解析助理。請閱讀此頁「多店特約彙整清冊」（可能為表格、卡片或清單），拆解出本頁列出的每一家特約商店，回傳「唯一一個合法 JSON 物件」，禁止輸出任何說明文字或 Markdown 標記。

JSON 欄位規格：
{
  "vendors": [
    {
      "name": "商店名稱（必填，繁體中文）",
      "category": "僅限六選一：食、衣、住、行、育樂、其他",
      "summary": "公開優惠重點摘要，繁體中文，嚴格 70 字以內，不含網址與 HTML 標籤",
      "city": "門市所在台灣縣市（如 嘉義市、台北市；全台連鎖填 全台；純線上填 線上／全台；無法判斷填 null）",
      "address": "門市門牌地址（多分店以｜分隔；無實體門牌填 null）",
      "phone": "門市公開營業電話（無則填 null）",
      "expiryDate": "到期日 YYYY-MM-DD（民國年加 1911；永久或未註明填 null）",
      "isPermanent": false
    }
  ]
}

規則與資安防線：
1. 若本頁僅為封面、目錄、純地圖或無商店明細，請回傳 {"vendors": []}。
2. 絕對禁止輸出承辦人／負責人個人姓名、身分證字號、個人 Email、內部員工編號。
3. summary 嚴格 70 字以內、不含任何 http(s):// 網址或 HTML 標籤。`;

/* ==================== Utilities ==================== */

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function readJsonSafe(filePath, fallback = null) {
  if (!fs.existsSync(filePath)) return fallback;
  const buf = fs.readFileSync(filePath);
  const txt =
    buf.length >= 2 && buf[0] === 0xff && buf[1] === 0xfe
      ? buf.slice(2).toString('utf16le')
      : buf.toString('utf8').replace(/^\uFEFF/, '');
  return JSON.parse(txt);
}

function parseModelList(envValue, fallbackList) {
  const raw = (envValue || '').trim();
  if (!raw) return [...fallbackList];
  const list = raw
    .split(/[\n,]+/)
    .map((s) => s.trim())
    .filter(Boolean);
  return list.length > 0 ? list : [...fallbackList];
}

function normalizeTextForMatch(str) {
  return String(str || '')
    .trim()
    .toLowerCase()
    .replace(/臺/g, '台')
    .replace(/[\s　\-_—–()（）【】[\]]+/g, '');
}

function stripHtmlAndUrls(str) {
  return String(str || '')
    .replace(/<[^>]*>/g, ' ')
    .replace(/https?:\/\/\S+/gi, '')
    .replace(/\bwww\.\S+/gi, '')
    .replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function stripPiiPatterns(str) {
  return String(str || '')
    .replace(/\b[A-Z][12]\d{8}\b/gi, '')
    .replace(/(?:^|[^\d])09\d{2}[-\s]?\d{3}[-\s]?\d{3}(?!\d)/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function truncateChars(str, maxLen) {
  const chars = Array.from(str);
  if (chars.length <= maxLen) return str;
  return `${chars.slice(0, maxLen - 1).join('')}…`;
}

function sanitizeCity(rawCity, { allowSpecial = true } = {}) {
  if (!rawCity) return null;
  const norm = String(rawCity).trim().replace(/臺/g, '台');
  if (TAIWAN_22_CITY_SET.has(norm)) return norm;
  if (allowSpecial) {
    if (norm === '多縣市') return '多縣市';
    if (norm === '全台' || norm === '全國' || norm === '全省') return '全台';
    if (norm === '線上／全台' || norm === '線上/全台' || norm === '線上' || norm === '網購') return '線上／全台';
  }
  return null;
}

function sanitizeCategory(rawCat) {
  const s = String(rawCat || '').trim();
  if (!s) return null;
  if (VALID_CATEGORIES.has(s)) return s;
  if (/餐|食|咖啡|飲|烘焙|甜點/.test(s)) return '食';
  if (/住|旅|宿|飯店|溫泉/.test(s)) return '住';
  if (/育|樂|樂園|展|遊|課程|運動/.test(s)) return '育樂';
  if (/行|車|3C|通訊|電信|航空|交通/.test(s)) return '行';
  if (/衣|鏡|鞋|服|購物|百貨/.test(s)) return '衣';
  if (/其他|醫療|健檢|電商/.test(s)) return '其他';
  return null;
}

function sanitizePhone(rawPhone, { rejectMobile = false, allowSlash = false } = {}) {
  if (!rawPhone) return null;
  const cleaned = String(rawPhone)
    .trim()
    .replace(/^['’]/, '')
    .replace(/^—$/, '')
    .replace(allowSlash ? /[^0-9\-()+#/\s]/g : /[^0-9\-()+#]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  const digits = cleaned.replace(/\D/g, '');
  if (digits.length < 6 || digits.length > 24) return null;
  if (rejectMobile && /^09\d{8}$/.test(digits)) return null;
  return cleaned;
}

function isInTaiwanBounds(lat, lng) {
  return (
    Number.isFinite(lat) &&
    Number.isFinite(lng) &&
    lat >= TAIWAN_BOUNDS.minLat &&
    lat <= TAIWAN_BOUNDS.maxLat &&
    lng >= TAIWAN_BOUNDS.minLng &&
    lng <= TAIWAN_BOUNDS.maxLng
  );
}

/**
 * 解析座標字串（支援單店 "23.47,120.44" 或多分店 "23.48,120.45|23.47,120.44"）
 */
function parseCoordPairs(coordCol) {
  const raw = String(coordCol || '').trim();
  if (!raw) return [];
  return raw
    .split(/[|｜]/)
    .map((cp) => {
      const parts = cp.split(',').map((n) => Number(n.trim()));
      if (parts.length !== 2) return null;
      const [lat, lng] = parts;
      if (!isInTaiwanBounds(lat, lng)) return null;
      return { lat: Number(lat.toFixed(5)), lng: Number(lng.toFixed(5)) };
    })
    .filter(Boolean);
}

/**
 * URL 網域白名單（防釣魚）
 * 僅放行 ./docs/、https://drive.google.com/、https://docs.google.com/
 * （亦自動將從總表複製回來的 SITE_BASE_URL/docs/... 轉回相對路徑 ./docs/...）
 */
function sanitizeAllowedDocUrl(rawUrl, contextLabel = '') {
  const u = String(rawUrl || '').trim();
  if (!u) return '';
  const publicDocsPrefix = `${SITE_BASE_URL}/docs/`;
  if (u.startsWith(publicDocsPrefix)) {
    const rel = `./docs/${u.slice(publicDocsPrefix.length)}`;
    if (!/\.\.|[\s"'<>\\]/.test(rel)) return rel;
  }
  if (u.startsWith('./docs/')) {
    if (/\.\.|[\s"'<>\\]/.test(u)) {
      console.warn(`[Security] 拒收異常相對路徑 (${contextLabel}): ${u}`);
      return '';
    }
    return u;
  }
  try {
    const parsed = new URL(u);
    if (
      parsed.protocol === 'https:' &&
      (parsed.hostname === 'drive.google.com' || parsed.hostname === 'docs.google.com')
    ) {
      return parsed.toString();
    }
  } catch {
    // invalid URL -> fall through to reject
  }
  console.warn(`[Security] 拒收非白名單原檔網址 (${contextLabel}): ${u}`);
  return '';
}

function isAllowedSheetFetchUrl(rawUrl) {
  try {
    const parsed = new URL(String(rawUrl || '').trim());
    return (
      parsed.protocol === 'https:' &&
      (parsed.hostname === 'docs.google.com' || parsed.hostname === 'drive.google.com')
    );
  } catch {
    return false;
  }
}

/**
 * 零依賴 RFC 4180 CSV 解析器（支援引號內逗號與換行）
 */
function parseCsv(text) {
  const clean = text.replace(/^\uFEFF/, '').replace(/\r\n/g, '\n').replace(/\r/g, '\n');
  const rows = [];
  let row = [];
  let field = '';
  let inQuotes = false;

  for (let i = 0; i < clean.length; i++) {
    const ch = clean[i];
    if (inQuotes) {
      if (ch === '"' && clean[i + 1] === '"') {
        field += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        field += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(field.trim());
      field = '';
    } else if (ch === '\n') {
      row.push(field.trim());
      if (row.some((cell) => cell !== '')) rows.push(row);
      row = [];
      field = '';
    } else {
      field += ch;
    }
  }
  if (field.length > 0 || row.length > 0) {
    row.push(field.trim());
    if (row.some((cell) => cell !== '')) rows.push(row);
  }
  if (rows.length < 2) return [];

  const headers = rows[0];
  return rows.slice(1).map((r) => {
    const obj = {};
    headers.forEach((h, idx) => {
      obj[h.trim()] = (r[idx] || '').trim();
    });
    return obj;
  });
}

/**
 * 安全 CSV 輸出單元格編碼（防公式注入 + RFC 4180 引號轉義）
 */
function escapeCsvCell(val) {
  let s = String(val ?? '').replace(/\r\n/g, ' ').replace(/[\r\n]/g, ' ');
  if (/^[=+\-@\t]/.test(s)) {
    s = `'${s}`;
  }
  if (/[",]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

function stripExtensions(filename) {
  let s = filename.trim();
  s = s.replace(/(\.(pdf|jpg|jpeg|png|webp|mp4|doc|docx|xlsx))+$/gi, '');
  s = s.replace(/[-.\s]+$/g, '');
  s = s.replace(/(pdf|jpg|jpeg|png)+[-.\s]*$/gi, '').trim();
  return s;
}

function formatIsoDate(y, mo, d) {
  const maxDay = new Date(y, mo, 0).getDate();
  const safeDay = Math.min(d, maxDay);
  return `${y}-${String(mo).padStart(2, '0')}-${String(safeDay).padStart(2, '0')}`;
}

function formatExpiryLabel(expiryInfo) {
  if (expiryInfo.isPermanent && expiryInfo.expiryDate) {
    const [y, mo, d] = expiryInfo.expiryDate.split('-').map(Number);
    return `${y - 1911}.${String(mo).padStart(2, '0')}.${String(d).padStart(2, '0')} 止（自動續約）`;
  }
  if (expiryInfo.isPermanent) {
    return expiryInfo.isAutoRenew ? '永久自動續約' : '永久有效';
  }
  if (expiryInfo.expiryDate) {
    const [y, mo, d] = expiryInfo.expiryDate.split('-').map(Number);
    return `${y - 1911}.${String(mo).padStart(2, '0')}.${String(d).padStart(2, '0')} 止`;
  }
  return '詳見原檔';
}

function parseExpiryFromName(name) {
  const raw = String(name || '');
  const result = {
    isPermanent: /永久|自動續約|持續中|不續約為止|無限定期限/.test(raw),
    isAutoRenew: /自動續約|永久續約|續約|不續約為止/.test(raw),
    expiryDate: null,
    expiryLabel: null,
  };

  const normalized = raw
    .replace(/114\.112\.31/g, '114.12.31')
    .replace(/115\.12\.301/g, '115.12.30')
    .replace(/116\.12\.301/g, '116.12.30')
    .replace(/1151\.12\.31/g, '115.12.31')
    .replace(/1160203S止/g, '116.02.03止')
    .replace(/1150731止/g, '115.07.31止');

  const dates = [];
  for (const m of normalized.matchAll(/(20[2-3]\d)[./\-年](\d{1,2})[./\-月](\d{1,2})日?/g)) {
    const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
    if (mo >= 1 && mo <= 12 && d >= 1 && d <= 31) dates.push(formatIsoDate(y, mo, d));
  }
  for (const m of normalized.matchAll(/(?:^|[^\d])(20[2-3]\d)年底/g)) {
    dates.push(formatIsoDate(Number(m[1]), 12, 31));
  }
  for (const m of normalized.matchAll(/(?:^|[^\d])(1[0-2]\d)[./\-年](\d{1,2})[./\-月](\d{1,2})日?/g)) {
    const [rocYear, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
    if (rocYear >= 105 && rocYear <= 130 && mo >= 1 && mo <= 12 && d >= 1 && d <= 31) {
      const surrounding = normalized.slice(Math.max(0, m.index - 4), m.index + m[0].length + 6);
      if (/電聯|國產署|號函|起/.test(surrounding) && !/止/.test(surrounding)) continue;
      dates.push(formatIsoDate(rocYear + 1911, mo, d));
    }
  }
  for (const m of normalized.matchAll(/(?:^|[^\d])(1[0-2]\d)年底/g)) {
    const rocYear = Number(m[1]);
    if (rocYear >= 105 && rocYear <= 130) dates.push(formatIsoDate(rocYear + 1911, 12, 31));
  }

  if (dates.length > 0) {
    dates.sort();
    result.expiryDate = dates[dates.length - 1];
    const [y, mo, d] = result.expiryDate.split('-').map(Number);
    result.expiryLabel = `${y - 1911}.${String(mo).padStart(2, '0')}.${String(d).padStart(2, '0')} 止`;
  } else if (result.isPermanent) {
    result.expiryLabel = result.isAutoRenew ? '永久自動續約' : '永久有效';
  }

  return result;
}

/**
 * 與前端 welfare/app.js 保持一致的 5 層效期狀態與排序權重
 */
function computeExpiryStatus(v, now = new Date()) {
  const today = new Date(now);
  today.setHours(0, 0, 0, 0);

  if (v.isPermanent && !v.expiryDate) {
    return { key: 'permanent', tier: 0, csvLabel: v.isAutoRenew ? '永久自動續約' : '永久有效' };
  }

  if (v.expiryDate) {
    const exp = new Date(`${v.expiryDate}T00:00:00`);
    const diff = Math.ceil((exp - today) / 86400000);
    if (diff < -GRACE_DAYS) {
      if (v.isPermanent || v.isAutoRenew) {
        return { key: 'permanent', tier: 0, csvLabel: '永久自動續約' };
      }
      return { key: 'expired', tier: 4, csvLabel: '已逾期' };
    }
    if (diff < 0) {
      if (v.isPermanent || v.isAutoRenew) {
        return { key: 'permanent', tier: 0, csvLabel: '永久自動續約' };
      }
      return { key: 'grace', tier: 3, csvLabel: '剛到期緩衝' };
    }
    if (diff <= 30) {
      return { key: 'expiring', tier: 2, csvLabel: '即將到期' };
    }
    return { key: 'active', tier: 1, csvLabel: '有效中' };
  }

  if (v.updatedAt) {
    const ageDays = (now.getTime() - new Date(v.updatedAt).getTime()) / 86400000;
    if (ageDays > 540) return { key: 'grace', tier: 3, csvLabel: '剛到期緩衝' };
  }
  return { key: 'active', tier: 1, csvLabel: '有效中' };
}

function parseVendorCode(name, fallbackParentCode = null) {
  const m = name.match(/^([A-EZ])(\d{2,3})([A-Z])?(?:-\d+|\/[A-EZ]\d{2,3})?(?=[.\-_【\s\u4e00-\u9fff])/i);
  if (m) return `${m[1].toUpperCase()}${m[2].padStart(3, '0')}${m[3] ? m[3].toUpperCase() : ''}`;
  if (fallbackParentCode && !/大樹/.test(name)) return fallbackParentCode;
  return null;
}

function extractCleanName(rawName) {
  let s = stripExtensions(rawName);
  s = s.replace(/^[A-EZ]\d{2,3}[A-Z]?(?:-\d+|\/[A-EZ]\d{2,3})?[.\-_\s]*/i, '');
  s = s.replace(/^(?:20\d{2}|1\d{2})[./\-年]?\d{1,2}[./\-月]?\d{1,2}[日S]?\.?止?[-_\s]*/i, '');
  s = s.replace(/^\(01\.01起\)/, '');
  s = s.replace(/[（(](?:迄)?(?:1\d{2}|20\d{2})[./\-年]\d{1,3}[./\-月]\d{1,3}日?止?(?:[-、.\s]*可?自動續約)?[)）]/g, '');
  s = s.replace(/[（(](?:永久|自動續約|永久[-.、\s]*可?自動續約1?|永久有效自動續約|永久續約|含特約|EMAIL展延及自動續約|115\.12\.15電聯，合約持續中)[)）]/g, '');
  s = s.replace(/[（(]臺鐵統編07524729[)）]/g, '');
  s = s.replace(/[-_\s]*(?:特約商店契約書|特惠合約|特約書|特約案|特約簽|合約|特約)(?:[-_\s]*永久)?$/g, '');
  s = s.replace(/[-_.\s]+$/g, '').replace(/^[-_.\s]+/g, '');
  s = s.replace(/^阿默蛋糕】/, '阿默蛋糕');
  s = s.replace(/^【(.+?)】/, '$1 ');
  s = s.replace(/股份有限公司|有限公司/g, '').trim();
  return s || stripExtensions(rawName);
}

function inferCategory(file, defaultCategory) {
  const n = file.name;
  if (defaultCategory !== '其他' || (file.folderName || '').startsWith('Z-')) return defaultCategory;
  if (/遠傳|台灣大哥大|中華電信|Uber/i.test(n)) return /餐食|Uber/i.test(n) ? '食' : '行';
  if (/綠世界|教保中心|冬令營|電影|樂園|文創/.test(n)) return '育樂';
  if (/全家|餐|蛋糕|牛排|飯|咖啡|烘焙/.test(n)) return '食';
  if (/飯店|酒店|旅店|渡假|住宿|溫泉/.test(n)) return '住';
  if (/東森|購物|大樹|好市多|宏碁|施巴/.test(n)) return '衣';
  return defaultCategory;
}

function inferGroupKey(file, code, cleanName, category) {
  if (code) {
    if (code === 'C002A' || code === 'C002B') return 'CODE:C002';
    if (code === 'C044') return 'CODE:C042';
    if (code === 'B023' || code === 'B031') return 'CODE:B031';
    if (code === 'C061') return 'CODE:C052';
    return `CODE:${code}`;
  }
  const n = file.name;
  if (/阿默蛋糕/.test(n)) return 'CODE:A013';
  if (/全村的希望/.test(n)) return 'CODE:A032';
  if (/乾唐軒/.test(n)) return 'CODE:B010';
  if (/大樹/.test(n)) return 'CODE:B031';
  if (/宏碁/.test(n)) return 'CODE:B032';
  if (/小墾丁/.test(n)) return 'CODE:C027';
  if (/娜路灣|娜路彎/.test(n)) return 'CODE:C038';
  if (/橙居|沐島/.test(n)) return 'CODE:C060';
  if (/日月潭力麗/.test(n)) return 'CODE:C063';
  if (/桃園機場假日酒店|台北車站智選假日/.test(n)) return 'CODE:C034';
  if (/福容大飯店/.test(n)) return 'CODE:C002';
  if (/華航/.test(n)) return 'CODE:D004';
  if (/虎航/.test(n)) return 'CODE:D008';
  if (/聯合數位文創/.test(n)) return 'CODE:E001';
  if (/綠世界/.test(n)) return 'CODE:E003';
  if (/迪傑比/.test(n)) return 'CODE:E007';
  if (/小人國/.test(n)) return 'CODE:E010';
  if (/肯驛國際/.test(n)) return 'CODE:E019';
  if (/時報文化/.test(n)) return 'CODE:E023';
  if (/智慧探險/.test(n)) return 'CODE:E025';
  if (/東森/.test(n)) return 'CODE:Z003';
  if (/以諾教保中心/.test(n)) return 'PROMO:以諾教保中心';
  if (/遠傳/.test(n)) return 'PROMO:遠傳電信企業優惠';
  if (/台灣大哥大/.test(n)) return 'PROMO:台灣大哥大企業方案';
  if (/中華電信/.test(n)) return 'PROMO:中華電信員眷優惠';
  if (/Uber/i.test(n)) return 'PROMO:Uber_UberOne企業優惠';
  if (/寒舍生活/.test(n)) return 'PROMO:寒舍生活App會員優惠';
  if (/漢來/.test(n)) return 'PROMO:漢來大飯店住宿優惠';
  if (/林業保育署/.test(n)) return 'PROMO:林業保育署商品優惠';
  if (/STEAM|TEAM冬令營/.test(n)) return 'PROMO:STEAM兒童冬令營';
  if (/台南大飯店/.test(n)) return 'PROMO:台南大飯店-2027新春桌宴';
  if (/好市多/.test(n) && category === '衣') return 'CODE:Z014';

  return `PROMO:${cleanName.slice(0, 20)}`;
}

/* ==================== Google Drive API ==================== */

async function fetchDriveFilesViaApi(rootId) {
  const apiKey = process.env.GOOGLE_DRIVE_API_KEY;
  if (!apiKey) throw new Error('請設定 GOOGLE_DRIVE_API_KEY 或加上 --from-local');

  async function listFolder(folderId) {
    const out = [];
    let pageToken = '';
    do {
      const params = new URLSearchParams({
        q: `'${folderId}' in parents and trashed = false`,
        fields: 'nextPageToken,files(id,name,mimeType,modifiedTime,size,shortcutDetails)',
        pageSize: '1000',
        key: apiKey,
        supportsAllDrives: 'true',
        includeItemsFromAllDrives: 'true',
      });
      if (pageToken) params.set('pageToken', pageToken);
      const res = await fetch(`https://www.googleapis.com/drive/v3/files?${params}`);
      if (!res.ok) throw new Error(`Drive API error (${res.status}) on ${folderId}: ${await res.text()}`);
      const data = await res.json();
      out.push(...(data.files || []));
      pageToken = data.nextPageToken || '';
    } while (pageToken);
    return out;
  }

  const collected = [];
  const visited = new Set();

  async function walk(folderId, ctx) {
    if (visited.has(folderId)) return;
    visited.add(folderId);
    const items = await listFolder(folderId);
    for (const rawItem of items) {
      let item = rawItem;
      if (rawItem.mimeType === 'application/vnd.google-apps.shortcut' && rawItem.shortcutDetails?.targetId) {
        item = {
          ...rawItem,
          id: rawItem.shortcutDetails.targetId,
          mimeType: rawItem.shortcutDetails.targetMimeType || rawItem.mimeType,
        };
      }
      if (item.mimeType === 'application/vnd.google-apps.folder') {
        const nextCtx = { ...ctx, folderName: item.name };
        if (item.name.startsWith('01-')) { nextCtx.source = '臺鐵公司'; nextCtx.category = '其他'; }
        else if (item.name.startsWith('02-')) { nextCtx.source = '臺鐵工會'; nextCtx.category = '行'; }
        else if (item.name.startsWith('03-')) { nextCtx.source = '臺鐵職福會'; nextCtx.category = '其他'; }
        else if (item.name.startsWith('A-')) nextCtx.category = '食';
        else if (item.name.startsWith('B-')) nextCtx.category = '衣';
        else if (item.name.startsWith('C-')) nextCtx.category = '住';
        else if (item.name.startsWith('D-')) nextCtx.category = '行';
        else if (item.name.startsWith('E-')) nextCtx.category = '育樂';
        else if (item.name.startsWith('Z-')) nextCtx.category = '其他';
        else {
          const codeMatch = item.name.match(/^([A-EZ]\d{3})/i);
          if (codeMatch) nextCtx.parentCode = codeMatch[1].toUpperCase();
        }
        await walk(item.id, nextCtx);
      } else {
        collected.push({ ...item, ...ctx });
      }
    }
  }

  await walk(rootId, { source: '臺鐵職福會', category: '其他', folderName: 'root', parentCode: null });
  return collected;
}

async function downloadDriveFileBuffer(fileId, apiKey) {
  const url = `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(fileId)}?alt=media&key=${encodeURIComponent(apiKey)}&supportsAllDrives=true`;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 30000);
  try {
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) throw new Error(`Drive download HTTP ${res.status}`);
    const contentLength = Number(res.headers.get('content-length') || '0');
    if (contentLength > MAX_AI_FILE_BYTES) {
      throw new Error(`FILE_TOO_LARGE:${contentLength}`);
    }
    const arrayBuf = await res.arrayBuffer();
    const buf = Buffer.from(arrayBuf);
    if (buf.length > MAX_AI_FILE_BYTES) {
      throw new Error(`FILE_TOO_LARGE:${buf.length}`);
    }
    return buf;
  } finally {
    clearTimeout(timer);
  }
}

/* ==================== NVIDIA NIM API (Incremental AI Parser) ==================== */

async function callNvidiaChatOnce(model, messages, apiKey, timeoutMs = AI_TEXT_TIMEOUT_MS) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(NVIDIA_ENDPOINT, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        model,
        messages,
        temperature: 0.1,
        max_tokens: 2048,
        stream: false,
      }),
      signal: controller.signal,
    });
    if (!res.ok) {
      const errBody = (await res.text().catch(() => '')).slice(0, 240);
      const err = new Error(`NVIDIA ${model} HTTP ${res.status}: ${errBody}`);
      err.status = res.status;
      err.body = errBody;
      throw err;
    }
    const json = await res.json();
    const content = json?.choices?.[0]?.message?.content;
    if (typeof content !== 'string' || !content.trim()) {
      throw new Error(`NVIDIA ${model} returned empty content`);
    }
    return content;
  } finally {
    clearTimeout(timer);
  }
}

async function callNvidiaWithFallback(models, messages, apiKey, { mode = 'text', circuit = null } = {}) {
  if (circuit && circuit[mode]?.tripped) {
    const err = new Error(`CIRCUIT_OPEN:${mode}`);
    err.isTransientOutage = true;
    err.modality = mode;
    throw err;
  }

  const timeoutMs = mode === 'vision' ? AI_VISION_TIMEOUT_MS : AI_TEXT_TIMEOUT_MS;
  let lastErr = null;
  let sawServiceOutage = false;

  for (const model of models) {
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const content = await callNvidiaChatOnce(model, messages, apiKey, timeoutMs);
        if (circuit && circuit[mode]) circuit[mode].consecutiveOutages = 0;
        return { model, content };
      } catch (err) {
        lastErr = err;
        const status = err.status || 0;
        const msg = String(err.message || '');
        const isSafetyScreeningOutage = status === 503 && /safety screening|temporarily unavailable/i.test(msg);
        const isTransient = status === 429 || (status >= 500 && status < 600) || status === 0 || /aborted/i.test(msg);
        if (isTransient) sawServiceOutage = true;

        // 若 NVIDIA 安全審查服務暫時性 503，直接切下一個模型不重複空等
        if (isSafetyScreeningOutage) {
          console.warn(`[NVIDIA fast-fallback] ${model} service 503: ${msg}`);
          break;
        }
        if (isTransient && attempt < 1) {
          const backoffMs = 2000;
          console.warn(`[NVIDIA retry] ${model} attempt ${attempt + 1} failed (${msg}); wait ${backoffMs}ms`);
          await sleep(backoffMs);
          continue;
        }
        console.warn(`[NVIDIA fallback] ${model} failed: ${msg}`);
        break;
      }
    }
  }

  const finalErr = lastErr || new Error('All NVIDIA models failed');
  finalErr.modality = mode;
  if (sawServiceOutage) {
    finalErr.isTransientOutage = true;
    if (circuit && circuit[mode]) {
      circuit[mode].consecutiveOutages += 1;
      if (circuit[mode].consecutiveOutages >= CIRCUIT_BREAKER_THRESHOLD) {
        circuit[mode].tripped = true;
        console.warn(
          `[NVIDIA circuit-breaker] ${mode} 模型連續 ${circuit[mode].consecutiveOutages} 檔遇到服務異常／逾時，本次執行暫停 ${mode} 解析以快速完成同步。`
        );
      }
    }
  }
  throw finalErr;
}

function sanitizeSingleAiVendorObject(parsed, { allowStoreMobile = false } = {}) {
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return null;

  let name = stripPiiPatterns(stripHtmlAndUrls(parsed.name || ''));
  if (name) name = truncateChars(name, 48);
  if (!name || /^(無|無資料|不詳|null|none|-|—)$/i.test(name)) name = null;

  const category = sanitizeCategory(parsed.category);

  let summary = stripPiiPatterns(stripHtmlAndUrls(parsed.summary || ''));
  if (summary) summary = truncateChars(summary, 70);

  const city = sanitizeCity(parsed.city, { allowSpecial: true });

  let address = stripPiiPatterns(stripHtmlAndUrls(parsed.address || ''));
  if (address) address = truncateChars(address, 120);
  if (!address || /^(無|無資料|不詳|詳見原檔|null|none|-|—)$/i.test(address)) address = null;

  const phone = sanitizePhone(parsed.phone, { rejectMobile: !allowStoreMobile, allowSlash: allowStoreMobile });

  let expiryDate = null;
  let isPermanent = Boolean(parsed.isPermanent);
  if (typeof parsed.expiryDate === 'string' && parsed.expiryDate.trim()) {
    const rawDate = parsed.expiryDate.trim();
    if (/^20[2-3]\d-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.test(rawDate)) {
      expiryDate = rawDate;
    } else {
      const exp = parseExpiryFromName(rawDate);
      if (exp.expiryDate) expiryDate = exp.expiryDate;
      if (exp.isPermanent) isPermanent = true;
    }
  }

  return {
    name,
    category,
    summary: summary || null,
    city,
    address,
    phone,
    expiryDate,
    isPermanent,
  };
}

function validateAndSanitizeAiResult(rawContent) {
  const text = String(rawContent || '')
    .replace(/<think>[\s\S]*?<\/think>/gi, '')
    .trim();
  const jsonMatch = text.match(/\{[\s\S]*\}/);
  if (!jsonMatch) throw new Error('AI response does not contain JSON object');

  const parsed = JSON.parse(jsonMatch[0]);
  const item = sanitizeSingleAiVendorObject(parsed, { allowStoreMobile: false });
  if (!item || !item.summary) throw new Error('AI returned empty summary after sanitization');
  return item;
}

function validateAndSanitizeAiCatalogResult(rawContent) {
  const text = String(rawContent || '')
    .replace(/<think>[\s\S]*?<\/think>/gi, '')
    .trim();
  const jsonMatch = text.match(/\{[\s\S]*\}|\[[\s\S]*\]/);
  if (!jsonMatch) throw new Error('AI catalog response does not contain JSON');

  const parsed = JSON.parse(jsonMatch[0]);
  const arr = Array.isArray(parsed) ? parsed : Array.isArray(parsed?.vendors) ? parsed.vendors : null;
  if (!arr) throw new Error('AI catalog response missing vendors array');

  const out = [];
  for (const raw of arr) {
    const item = sanitizeSingleAiVendorObject(raw, { allowStoreMobile: true });
    if (!item || !item.name) continue;
    out.push(item);
  }
  return out;
}

async function getPdfPageCount(pdfPath) {
  try {
    const { stdout } = await execFileAsync('pdfinfo', [pdfPath], {
      timeout: 10000,
      maxBuffer: 512 * 1024,
    });
    const m = String(stdout || '').match(/^Pages:\s+(\d+)/m);
    return m ? Math.max(1, Number(m[1])) : 1;
  } catch {
    return 1;
  }
}

async function extractPdfTextWithPoppler(pdfPath, firstPage = 1, lastPage = 2) {
  const { stdout } = await execFileAsync('pdftotext', ['-f', String(firstPage), '-l', String(lastPage), pdfPath, '-'], {
    timeout: POPPLER_TIMEOUT_MS,
    maxBuffer: 5 * 1024 * 1024,
  });
  return String(stdout || '');
}

async function renderPdfPagesToJpeg(pdfPath, tmpDir, dpi = 130, firstPage = 1, lastPage = 2) {
  const prefix = path.join(tmpDir, `page_${firstPage}_${lastPage}_${dpi}`);
  await execFileAsync(
    'pdftoppm',
    ['-jpeg', '-r', String(dpi), '-f', String(firstPage), '-l', String(lastPage), pdfPath, prefix],
    {
      timeout: POPPLER_TIMEOUT_MS,
      maxBuffer: 2 * 1024 * 1024,
    }
  );
  return fs
    .readdirSync(tmpDir)
    .filter((f) => f.startsWith(`page_${firstPage}_${lastPage}_${dpi}`) && f.endsWith('.jpg'))
    .sort()
    .map((f) => path.join(tmpDir, f));
}

async function detectMultiVendorCatalogPdf(fileName, pdfPath, pageCount) {
  if (/清冊|一覽表|總表|名錄|彙整|目錄|合輯|清單|特約商店地圖/.test(String(fileName || ''))) {
    return true;
  }
  if (pageCount < 2) return false;
  try {
    const sampleText = await extractPdfTextWithPoppler(pdfPath, 1, Math.min(pageCount, 3));
    if (/立契約書人|甲方|乙方|特約商店契約書/.test(sampleText)) return false;
    const phones = new Set(
      (sampleText.match(/(?:0[2-8][-\s)]?\d{3,4}[-\s]?\d{3,4}|09\d{2}[-\s]?\d{3}[-\s]?\d{3})/g) || []).map((p) =>
        p.replace(/\D/g, '')
      )
    );
    return phones.size >= 5;
  } catch {
    return false;
  }
}

async function analyzeCatalogPageWithNvidia(
  pdfPath,
  tmpDir,
  pageNum,
  totalPages,
  doc,
  branchName,
  { nvidiaApiKey, textModels, visionModels, circuit }
) {
  let extractedText = '';
  try {
    extractedText = await extractPdfTextWithPoppler(pdfPath, pageNum, pageNum);
  } catch (err) {
    console.warn(`[pdftotext page ${pageNum} warning] ${doc.rawName}: ${err.message}`);
  }

  const chineseCount = (extractedText.match(/[\u4e00-\u9fff]/g) || []).length;
  if (chineseCount > 80) {
    const snippet = extractedText.replace(/\s+/g, ' ').trim().slice(0, 7000);
    const messages = [
      { role: 'system', content: AI_CATALOG_SYSTEM_PROMPT },
      {
        role: 'user',
        content: `分會來源：${branchName}\n清冊檔名：${doc.rawName}（第 ${pageNum}/${totalPages} 頁）\n\n以下為本頁文字內容：\n${snippet}`,
      },
    ];
    const { model, content } = await callNvidiaWithFallback(textModels, messages, nvidiaApiKey, {
      mode: 'text',
      circuit,
    });
    return { mode: 'text', model, vendors: validateAndSanitizeAiCatalogResult(content) };
  }

  if (circuit?.vision?.tripped) {
    const err = new Error('CIRCUIT_OPEN:vision');
    err.isTransientOutage = true;
    err.modality = 'vision';
    throw err;
  }

  let imagePaths = await renderPdfPagesToJpeg(pdfPath, tmpDir, 130, pageNum, pageNum);
  if (imagePaths.length === 0) throw new Error(`pdftoppm generated 0 images on page ${pageNum}`);
  let imgBuf = fs.readFileSync(imagePaths[0]);
  if (imgBuf.length > MAX_VISION_IMAGE_BYTES) {
    imagePaths = await renderPdfPagesToJpeg(pdfPath, tmpDir, 96, pageNum, pageNum);
    imgBuf = fs.readFileSync(imagePaths[0]);
    if (imgBuf.length > MAX_VISION_IMAGE_BYTES) {
      throw new Error(`VISION_PAYLOAD_TOO_LARGE:${imgBuf.length}`);
    }
  }

  const messages = [
    { role: 'system', content: AI_CATALOG_SYSTEM_PROMPT },
    {
      role: 'user',
      content: [
        {
          type: 'text',
          text: `分會來源：${branchName}\n清冊檔名：${doc.rawName}（第 ${pageNum}/${totalPages} 頁）\n請讀取本頁清冊圖片並列出所有特約商店 JSON。`,
        },
        { type: 'image_url', image_url: { url: `data:image/jpeg;base64,${imgBuf.toString('base64')}` } },
      ],
    },
  ];
  const { model, content } = await callNvidiaWithFallback(visionModels, messages, nvidiaApiKey, {
    mode: 'vision',
    circuit,
  });
  return { mode: 'vision', model, vendors: validateAndSanitizeAiCatalogResult(content) };
}

async function analyzeDocumentWithNvidia(doc, vendorName, { driveApiKey, nvidiaApiKey, textModels, visionModels, circuit }) {
  if (doc.size && doc.size > MAX_AI_FILE_BYTES) {
    throw new Error(`FILE_TOO_LARGE:${doc.size}`);
  }
  if (doc.fileType === 'image' && circuit?.vision?.tripped) {
    const err = new Error('CIRCUIT_OPEN:vision');
    err.isTransientOutage = true;
    err.modality = 'vision';
    throw err;
  }

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'tra-welfare-ai-'));
  try {
    const buf = await downloadDriveFileBuffer(doc.id, driveApiKey);

    if (doc.fileType === 'pdf') {
      const pdfPath = path.join(tmpDir, 'input.pdf');
      fs.writeFileSync(pdfPath, buf);

      let extractedText = '';
      try {
        extractedText = await extractPdfTextWithPoppler(pdfPath);
      } catch (err) {
        console.warn(`[pdftotext warning] ${doc.rawName}: ${err.message}`);
      }

      const chineseCount = (extractedText.match(/[\u4e00-\u9fff]/g) || []).length;
      if (chineseCount > 60) {
        const snippet = extractedText.replace(/\s+/g, ' ').trim().slice(0, 6000);
        const messages = [
          { role: 'system', content: AI_SYSTEM_PROMPT },
          {
            role: 'user',
            content: `特約商店檔名：${doc.rawName}\n推測店名：${vendorName}\n\n以下為特約 PDF 前 2 頁文字內容：\n${snippet}`,
          },
        ];
        const { model, content } = await callNvidiaWithFallback(textModels, messages, nvidiaApiKey, {
          mode: 'text',
          circuit,
        });
        return { mode: 'text', model, data: validateAndSanitizeAiResult(content) };
      }

      if (circuit?.vision?.tripped) {
        const err = new Error('CIRCUIT_OPEN:vision');
        err.isTransientOutage = true;
        err.modality = 'vision';
        throw err;
      }

      // 掃描型 PDF：轉為 JPEG 送視覺模型
      let imagePaths = await renderPdfPagesToJpeg(pdfPath, tmpDir, 130);
      if (imagePaths.length === 0) throw new Error('pdftoppm generated 0 pages');

      let images = imagePaths.map((p) => fs.readFileSync(p));
      let totalBytes = images.reduce((acc, b) => acc + b.length, 0);
      if (totalBytes > MAX_VISION_IMAGE_BYTES) {
        // 降解析度重轉或只保留首頁以符合 payload 上限
        imagePaths = await renderPdfPagesToJpeg(pdfPath, tmpDir, 96);
        images = imagePaths.map((p) => fs.readFileSync(p));
        totalBytes = images.reduce((acc, b) => acc + b.length, 0);
        if (totalBytes > MAX_VISION_IMAGE_BYTES) images = [images[0]];
        if (images[0].length > MAX_VISION_IMAGE_BYTES) {
          throw new Error(`VISION_PAYLOAD_TOO_LARGE:${images[0].length}`);
        }
      }

      const userContent = [
        { type: 'text', text: `特約商店檔名：${doc.rawName}\n推測店名：${vendorName}\n請讀取此特約文件圖片並輸出 JSON。` },
        ...images.map((imgBuf) => ({
          type: 'image_url',
          image_url: { url: `data:image/jpeg;base64,${imgBuf.toString('base64')}` },
        })),
      ];
      const messages = [
        { role: 'system', content: AI_SYSTEM_PROMPT },
        { role: 'user', content: userContent },
      ];
      const { model, content } = await callNvidiaWithFallback(visionModels, messages, nvidiaApiKey, {
        mode: 'vision',
        circuit,
      });
      return { mode: 'vision', model, data: validateAndSanitizeAiResult(content) };
    }

    if (doc.fileType === 'image') {
      if (buf.length > MAX_VISION_IMAGE_BYTES) {
        throw new Error(`VISION_PAYLOAD_TOO_LARGE:${buf.length}`);
      }
      const lower = (doc.rawName || '').toLowerCase();
      const mime =
        doc.mimeType?.startsWith('image/')
          ? doc.mimeType
          : lower.endsWith('.png')
            ? 'image/png'
            : lower.endsWith('.webp')
              ? 'image/webp'
              : 'image/jpeg';
      const messages = [
        { role: 'system', content: AI_SYSTEM_PROMPT },
        {
          role: 'user',
          content: [
            { type: 'text', text: `特約商店 DM 檔名：${doc.rawName}\n推測店名：${vendorName}\n請讀取此優惠圖檔並輸出 JSON。` },
            { type: 'image_url', image_url: { url: `data:${mime};base64,${buf.toString('base64')}` } },
          ],
        },
      ];
      const { model, content } = await callNvidiaWithFallback(visionModels, messages, nvidiaApiKey, {
        mode: 'vision',
        circuit,
      });
      return { mode: 'vision', model, data: validateAndSanitizeAiResult(content) };
    }

    throw new Error(`UNSUPPORTED_FILE_TYPE:${doc.fileType}`);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

/* ==================== OpenStreetMap Nominatim Auto-Geocoding ==================== */

function isConcreteStreetAddress(addr) {
  const withoutParens = String(addr || '')
    .replace(/[（(][^）)]*[）)]/g, '')
    .trim();
  if (!withoutParens) return false;
  if (/僅供縣市位置參考|詳見|全省|全台|全臺|線上|網購|各門市|各分店/.test(withoutParens)) return false;
  return /[路街道巷弄段號]/.test(withoutParens);
}

function buildGeocodeQueries(rawAddress, fallbackCity) {
  let clean = String(rawAddress || '').trim();
  const colonMatch = clean.match(/^([^：:]{1,16})[：:](.+)$/);
  if (colonMatch) clean = colonMatch[2].trim();

  clean = clean
    .replace(/[（(][^）)]*[）)]/g, '')
    .replace(/\d+\s*[樓FfBb]\S*$/g, '')
    .replace(/[Bb]\d+[樓Ff]?\S*$/g, '')
    .replace(/^\d{3,6}/, '')
    .replace(/\s+/g, '')
    .trim();

  // 解析台灣縣市（OSM 台灣資料慣用「臺」字，如臺北市、臺中市、臺南市、臺東縣）
  const normForCity = clean.replace(/臺/g, '台');
  const matchedCity =
    TAIWAN_22_CITIES.find((c) => normForCity.startsWith(c)) ||
    (fallbackCity && TAIWAN_22_CITY_SET.has(fallbackCity) ? fallbackCity : null);
  const osmCity = matchedCity ? matchedCity.replace(/^台/, '臺') : null;

  let rest = clean;
  if (matchedCity) {
    rest = rest.replace(new RegExp(`^${matchedCity.replace(/^台/, '[台臺]')}`), '');
  }
  const withoutDistrict = rest.replace(/^[\u4e00-\u9fff]{1,4}[區鄉鎮市]/, '').trim();
  const streetBody = withoutDistrict
    .replace(/^[\u4e00-\u9fff]{1,4}[里村]/, '')
    .replace(/^\d+鄰/, '')
    .trim();

  const roadNumMatch = streetBody.match(/^([\u4e00-\u9fff0-9一二三四五六七八九十]+?[路街道](?:[一二三四五六七八九十\d]+段)?(?:\d+巷)?(?:\d+弄)?)\s*(\d+(?:之\d+|-\d+)?號)?/);

  // 若為無路名之鄉村地址（如太保市新埤里175之8號），保留村里名稱避免快取鍵衝突
  const keyBody = roadNumMatch ? streetBody : (withoutDistrict || clean);
  const cacheKey = `${matchedCity || ''}${keyBody}`.replace(/臺/g, '台');
  const queries = [];

  if (osmCity && roadNumMatch) {
    const road = roadNumMatch[1];
    const houseNo = roadNumMatch[2] ? roadNumMatch[2].replace(/(?:之\d+|-\d+)號$/, '號') : '';
    if (houseNo) {
      queries.push({ label: `${osmCity} ${road} ${houseNo}`, params: { street: `${road} ${houseNo}`, city: osmCity } });
    }
    queries.push({ label: `${osmCity} ${road}`, params: { street: road, city: osmCity } });
  } else if (osmCity && keyBody) {
    queries.push({ label: `${osmCity} ${keyBody}`, params: { q: `${osmCity} ${keyBody}` } });
  } else if (clean) {
    queries.push({ label: clean, params: { q: clean.replace(/台/g, '臺') } });
  }

  return { cacheKey, queries };
}

async function queryNominatimOnce(querySpec) {
  const params = new URLSearchParams({
    ...querySpec.params,
    format: 'jsonv2',
    limit: '1',
    countrycodes: 'tw',
    'accept-language': 'zh-TW',
  });
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 15000);
  try {
    const res = await fetch(`${NOMINATIM_ENDPOINT}?${params}`, {
      headers: { 'User-Agent': NOMINATIM_USER_AGENT, Accept: 'application/json' },
      signal: controller.signal,
    });
    if (!res.ok) throw new Error(`Nominatim HTTP ${res.status}`);
    const list = await res.json();
    if (!Array.isArray(list) || list.length === 0) return null;
    const hit = list[0];
    const lat = Number(hit.lat);
    const lng = Number(hit.lon);
    if (!isInTaiwanBounds(lat, lng)) return null;
    return {
      lat: Number(lat.toFixed(5)),
      lng: Number(lng.toFixed(5)),
      displayName: String(hit.display_name || '').slice(0, 140),
    };
  } finally {
    clearTimeout(timer);
  }
}

async function resolveAddressCoordinates(address, city, geocodeCache, state) {
  if (!isConcreteStreetAddress(address)) return null;
  const { cacheKey, queries } = buildGeocodeQueries(address, city);
  if (!cacheKey || queries.length === 0) return null;

  const cached = geocodeCache[cacheKey];
  if (cached) {
    if (cached.status === 'ok' && isInTaiwanBounds(cached.lat, cached.lng)) {
      state.cacheHits++;
      return { lat: cached.lat, lng: cached.lng };
    }
    if (cached.status === 'not_found' || (cached.failCount || 0) >= POISON_FAIL_LIMIT) {
      return null;
    }
  }

  if (!state.enabled || state.callsUsed >= MAX_GEOCODE_PER_RUN) {
    return null;
  }

  try {
    for (const q of queries) {
      if (state.callsUsed >= MAX_GEOCODE_PER_RUN) break;
      if (state.lastCallAt > 0) {
        const waitMs = Math.max(0, GEOCODE_INTERVAL_MS - (Date.now() - state.lastCallAt));
        if (waitMs > 0) await sleep(waitMs);
      }
      state.callsUsed++;
      state.lastCallAt = Date.now();
      const hit = await queryNominatimOnce(q);
      if (hit) {
        geocodeCache[cacheKey] = {
          query: q.label,
          status: 'ok',
          lat: hit.lat,
          lng: hit.lng,
          displayName: hit.displayName,
          failCount: 0,
          geocodedAt: new Date().toISOString(),
        };
        state.resolved++;
        console.log(`[Geocode OK] ${cacheKey} -> ${hit.lat},${hit.lng}`);
        return { lat: hit.lat, lng: hit.lng };
      }
    }

    geocodeCache[cacheKey] = {
      query: queries[0].label,
      status: 'not_found',
      failCount: 0,
      geocodedAt: new Date().toISOString(),
    };
    return null;
  } catch (err) {
    const prevFails = cached?.failCount || 0;
    geocodeCache[cacheKey] = {
      query: queries[0].label,
      status: 'error',
      failCount: prevFails + 1,
      lastError: String(err.message || err).slice(0, 200),
      geocodedAt: new Date().toISOString(),
    };
    console.warn(`[Geocode warning] ${cacheKey}: ${err.message}`);
    return null;
  }
}

async function autoGeocodeVendorLocations(allVendors, geocodeCache, geoState) {
  for (const v of allVendors) {
    if (!Array.isArray(v.locations) || v.locations.length === 0) continue;
    let upgradedAny = false;
    for (const loc of v.locations) {
      if (!loc.approx) continue;
      if (!isConcreteStreetAddress(loc.address)) continue;
      const coords = await resolveAddressCoordinates(loc.address, loc.city || v.city, geocodeCache, geoState);
      if (coords) {
        loc.lat = coords.lat;
        loc.lng = coords.lng;
        delete loc.approx;
        upgradedAny = true;
      }
    }
    if (upgradedAny && v.locationType !== 'nationwide') {
      v.locationType = v.locations.length > 1 ? 'multi' : 'exact';
    }
  }
}

/* ==================== Override Sheet & Branch Sheets ==================== */

/**
 * 讀取 Google Sheet「人工微調覆寫」分頁
 * 支援統一 14 欄標準格式（可直接從「全部特約總表」整列複製貼上後微調）
 * 亦完全相容舊版 8 欄表頭（廠商編號或店名、修正類別、修正優惠簡介…）
 */
async function loadSheetOverrides() {
  const url = (process.env.OVERRIDE_SHEET_CSV_URL || '').trim();
  if (!url) return { rows: [], byCode: new Map(), byId: new Map(), byName: new Map() };

  if (!isAllowedSheetFetchUrl(url)) {
    console.warn(`[Security] OVERRIDE_SHEET_CSV_URL 非 Google Sheets/Drive 網域，已略過: ${url}`);
    return { rows: [], byCode: new Map(), byId: new Map(), byName: new Map() };
  }

  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const text = await res.text();
    if (/^\s*<(?:!doctype\s+html|html)/i.test(text)) {
      console.warn('[Override Sheet warning] 讀到 HTML 頁面而非 CSV，請確認 Google 試算表已設為「知道連結的任何人 → 檢視者」且網址為 export?format=csv。');
      return { rows: [], byCode: new Map(), byId: new Map(), byName: new Map() };
    }
    const rows = parseCsv(text);

    const byCode = new Map();
    const byId = new Map();
    const byName = new Map();
    const parsedRows = [];

    for (const r of rows) {
      const codeCol = (r['編號'] || r['廠商編號'] || '').trim();
      const nameCol = stripHtmlAndUrls(r['商店名稱'] || r['特約商店'] || '');
      const legacyTarget = (r['廠商編號或店名'] || r['編號或店名'] || '').trim();

      const primaryKey = codeCol || nameCol || legacyTarget;
      if (!primaryKey || primaryKey.startsWith('範例') || nameCol.startsWith('範例') || codeCol.startsWith('範例')) {
        continue;
      }

      const rawSummary = r['優惠簡介'] || r['修正優惠簡介'] || r['優惠內容'] || '';
      const rawAddress = (r['地址'] || r['修正地址'] || '').replace(/^—$/, '').trim();
      const rawDocUrl = r['原檔網址'] || r['PDF網址'] || '';

      const entry = {
        code: codeCol || null,
        name: nameCol || null,
        target: primaryKey,
        category: sanitizeCategory(r['類別'] || r['修正類別']),
        summary: stripHtmlAndUrls(rawSummary) || null,
        city: sanitizeCity(r['縣市'] || r['修正縣市'], { allowSpecial: true }),
        address: stripHtmlAndUrls(rawAddress) || null,
        phone: sanitizePhone(r['電話'] || r['修正電話'], { rejectMobile: false, allowSlash: true }),
        expiryRaw: (r['到期日'] || r['修正到期日'] || '').trim() || null,
        coords: parseCoordPairs(r['座標'] || ''),
        docUrl: rawDocUrl ? sanitizeAllowedDocUrl(rawDocUrl, `Override/${primaryKey}`) : '',
        note: stripHtmlAndUrls(r['備註'] || '') || null,
      };
      if (entry.summary) entry.summary = truncateChars(entry.summary, 120);

      parsedRows.push(entry);

      if (codeCol) {
        if (/^(CODE|PROMO|BRANCH):/i.test(codeCol)) byId.set(codeCol.toUpperCase(), entry);
        else byCode.set(codeCol.toUpperCase(), entry);
      }
      if (nameCol) {
        byName.set(normalizeTextForMatch(nameCol), entry);
      }
      if (legacyTarget) {
        if (/^(CODE|PROMO|BRANCH):/i.test(legacyTarget)) byId.set(legacyTarget.toUpperCase(), entry);
        else if (/^[A-EZ]\d{2,3}[A-Z]?$/i.test(legacyTarget) || /^[A-Z]{2}\d{2,3}$/i.test(legacyTarget)) {
          byCode.set(legacyTarget.toUpperCase(), entry);
        }
        byName.set(normalizeTextForMatch(legacyTarget), entry);
      }
    }

    console.log(`[Override Sheet] Loaded ${parsedRows.length} override rules.`);
    return { rows: parsedRows, byCode, byId, byName };
  } catch (err) {
    console.warn(`[Override Sheet warning] 無法讀取 OVERRIDE_SHEET_CSV_URL: ${err.message}`);
    return { rows: [], byCode: new Map(), byId: new Map(), byName: new Map() };
  }
}

function findSheetOverride(sheetOverrides, { groupKey, code, baseName, localOverrideName }) {
  if (!sheetOverrides || sheetOverrides.rows.length === 0) return null;
  if (groupKey && sheetOverrides.byId.has(groupKey.toUpperCase())) {
    return sheetOverrides.byId.get(groupKey.toUpperCase());
  }
  if (code && sheetOverrides.byCode.has(code.toUpperCase())) {
    return sheetOverrides.byCode.get(code.toUpperCase());
  }
  const normBase = normalizeTextForMatch(baseName);
  if (normBase && sheetOverrides.byName.has(normBase)) {
    return sheetOverrides.byName.get(normBase);
  }
  const normLocal = normalizeTextForMatch(localOverrideName);
  if (normLocal && sheetOverrides.byName.has(normLocal)) {
    return sheetOverrides.byName.get(normLocal);
  }
  return null;
}

function getFileType(mimeType, name) {
  if (mimeType === 'application/pdf' || /\.pdf$/i.test(name)) return 'pdf';
  if (mimeType?.startsWith('image/') || /\.(jpg|jpeg|png|webp)$/i.test(name)) return 'image';
  if (mimeType?.startsWith('video/') || /\.mp4$/i.test(name)) return 'video';
  return 'other';
}

function buildDefaultSummary(name, category, docs) {
  const catDesc = {
    食: '臺鐵員工餐飲／食品特約，詳細折扣與使用條件請查看 PDF 原檔',
    衣: '臺鐵員工服飾、生活用品或團購特約，詳見特約原檔',
    住: '臺鐵員工及眷屬住宿／旅遊特約，訂房方式與房價請見原檔',
    行: '臺鐵員工交通、航空或電信企業方案，申辦細節請見原檔',
    育樂: '臺鐵員工樂園、展演、運動或課程特約，詳見原檔',
    其他: '臺鐵員工特約福利、醫療健檢或電商優惠，詳見原檔',
  }[category] || '臺鐵特約優惠方案，請點擊查看完整原檔';

  const extras = [];
  if (docs.some((d) => /07524729/.test(d.rawName))) extras.push('適用臺鐵統編 07524729');
  if (docs.some((d) => /折扣碼|優惠[馬碼]/.test(d.rawName))) extras.push('含專屬折扣碼');
  if (docs.some((d) => /訂購單|懶人包|使用指南|流程|購物教學/.test(d.rawName))) extras.push('附訂購／操作指南');

  return extras.length > 0 ? `${catDesc}（${extras.join('、')}）。` : `${catDesc}。`;
}

function inferLocationFromText(name, text) {
  const matches = [];
  const seenCity = new Set();
  for (const rule of AUTO_GEO_RULES) {
    if (rule.re.test(text) && !seenCity.has(rule.city)) {
      seenCity.add(rule.city);
      matches.push({
        label: name,
        city: rule.city,
        address: `${rule.city}（僅供縣市位置參考，確切地址請見特約 PDF）`,
        lat: rule.lat,
        lng: rule.lng,
        approx: true,
      });
    }
  }
  if (matches.length === 1) return { city: matches[0].city, locationType: 'exact', locations: matches };
  if (matches.length > 1) return { city: '多縣市', locationType: 'multi', locations: matches };
  if (/連鎖|全台|全省|集團|旅行社|航空|電信/.test(text)) return { city: '全台', locationType: 'nationwide', locations: [] };
  return { city: '線上／全台', locationType: 'online', locations: [] };
}

function buildLocationsFromCoordsAndAddr({ name, city, address, coords }) {
  const addrParts = String(address || '').split(/[｜|]/).map((s) => s.trim()).filter(Boolean);
  const locations = coords.map((pt, i) => {
    const partAddr = addrParts[i] || address || '';
    const inferredCity =
      city && city !== '全台' && city !== '多縣市'
        ? city
        : (AUTO_GEO_RULES.find((rule) => rule.re.test(partAddr))?.city || city || '台北市');
    const labelMatch = partAddr.match(/^([^：:]+)[：:](.+)$/);
    return {
      label: labelMatch ? `${name.split('（')[0]} ${labelMatch[1]}` : name,
      city: inferredCity,
      address: labelMatch ? labelMatch[2].trim() : partAddr,
      lat: pt.lat,
      lng: pt.lng,
    };
  });
  const locationType = city === '全台' ? 'nationwide' : locations.length > 1 ? 'multi' : 'exact';
  const resolvedCity = city || (locations.length > 1 ? '多縣市' : locations[0]?.city || '線上／全台');
  return { locations, locationType, city: resolvedCity };
}

function applyLocationOverride(current, { city, address, coords, name }) {
  if (Array.isArray(coords) && coords.length > 0) {
    return buildLocationsFromCoordsAndAddr({
      name,
      city: city || current.city,
      address: address || current.locations?.[0]?.address || '',
      coords,
    });
  }

  let { locations, locationType, city: curCity } = current;
  let nextLocations = Array.isArray(locations) ? locations.map((l) => ({ ...l })) : [];
  let nextCity = city || curCity;
  let nextType = locationType;
  const addrParts = String(address || '').split(/[｜|]/).map((s) => s.trim()).filter(Boolean);

  if (city === '全台') {
    nextType = 'nationwide';
    if (!address) nextLocations = [];
  } else if (city === '線上／全台') {
    nextType = 'online';
    nextLocations = [];
  } else if (addrParts.length > 1) {
    nextLocations = addrParts.map((part) => {
      const labelMatch = part.match(/^([^：:]+)[：:](.+)$/);
      const cleanAddr = labelMatch ? labelMatch[2].trim() : part;
      const inferredCity =
        (city && TAIWAN_22_CITY_SET.has(city) ? city : null) ||
        AUTO_GEO_RULES.find((rule) => rule.re.test(cleanAddr))?.city ||
        curCity;
      const center = CITY_CENTER_COORDS[inferredCity] || CITY_CENTER_COORDS['台北市'];
      return {
        label: labelMatch ? `${name.split('（')[0]} ${labelMatch[1]}` : name,
        city: inferredCity,
        address: cleanAddr,
        lat: center.lat,
        lng: center.lng,
        approx: true,
      };
    });
    nextType = 'multi';
    const distinctCities = new Set(nextLocations.map((l) => l.city));
    nextCity = city || (distinctCities.size > 1 ? '多縣市' : [...distinctCities][0]);
  } else if (city && TAIWAN_22_CITY_SET.has(city)) {
    const coordsCenter = CITY_CENTER_COORDS[city];
    if (nextLocations.length === 0 && coordsCenter) {
      nextLocations = [
        {
          label: name,
          city,
          address: address || `${city}（僅供縣市位置參考，確切地址請見特約 PDF）`,
          lat: coordsCenter.lat,
          lng: coordsCenter.lng,
          approx: true,
        },
      ];
      nextType = 'exact';
    } else if (nextLocations.length === 1) {
      const addrChanged = Boolean(address && address !== nextLocations[0].address);
      if (nextLocations[0].city !== city && coordsCenter) {
        nextLocations[0].city = city;
        nextLocations[0].lat = coordsCenter.lat;
        nextLocations[0].lng = coordsCenter.lng;
        nextLocations[0].approx = true;
      }
      if (addrChanged) {
        nextLocations[0].address = address;
        nextLocations[0].approx = true;
      }
      nextType = 'exact';
    } else if (address && nextLocations.length > 1) {
      nextLocations[0].address = address;
    }
  } else if (address) {
    if (nextLocations.length > 0) {
      if (address !== nextLocations[0].address) {
        nextLocations[0].address = address;
        nextLocations[0].approx = true;
      }
    } else {
      const auto = inferLocationFromText(name, address);
      nextLocations = auto.locations.map((l, idx) => (idx === 0 ? { ...l, address, approx: true } : l));
      nextCity = auto.city;
      nextType = auto.locationType;
    }
  }

  return { locations: nextLocations, locationType: nextType, city: nextCity };
}

/**
 * 將標準分會 CSV 列轉換為特約商店陣列（供 Google Sheet、本機備援 CSV 與 Drive 額外資料夾內表格共用）
 */
function parseBranchCsvRows(rows, { defaultBranch = '地方分會', defaultDocUrl = '' } = {}) {
  const out = [];
  rows.forEach((r, idx) => {
    const name = stripHtmlAndUrls(r['商店名稱'] || r['特約商店'] || r['名稱'] || '');
    if (!name || name.startsWith('範例')) return;

    const branchName = stripHtmlAndUrls(r['來源'] || r['分會名稱'] || defaultBranch) || defaultBranch;
    const code = stripHtmlAndUrls(r['編號'] || `BR${String(idx + 1).padStart(2, '0')}`);
    const category = sanitizeCategory(r['類別']) || '其他';

    const summary =
      stripHtmlAndUrls(r['優惠簡介'] || r['優惠內容'] || '') || `${branchName}特約優惠，請出示員工識別證。`;
    const cityCol = sanitizeCity(r['縣市'] || '', { allowSpecial: true }) || (r['縣市'] || '').trim();
    const addrCol = stripHtmlAndUrls((r['地址'] || '').replace(/^—$/, '').trim());
    const phone = sanitizePhone(r['電話'], { rejectMobile: false, allowSlash: true });
    const expiryRaw = r['到期日'] || '永久';
    const exp = parseExpiryFromName(expiryRaw);
    const rawDocUrl = r['原檔網址'] || r['PDF網址'] || defaultDocUrl || '';
    const docUrl = sanitizeAllowedDocUrl(rawDocUrl, `${branchName}/${code}/${name}`);
    const note = stripHtmlAndUrls(r['備註'] || '') || null;

    const coords = parseCoordPairs(r['座標'] || '');
    const addrParts = addrCol.split(/[｜|]/).map((s) => s.trim()).filter(Boolean);
    const concreteAddrParts = addrParts.filter((part) => {
      const stripped = part.replace(/^[^：:]{1,16}[：:]/, '').trim();
      return isConcreteStreetAddress(stripped);
    });

    let locations = [];
    let locationType = 'online';
    let city = cityCol || '線上／全台';

    if (coords.length > 0) {
      const built = buildLocationsFromCoordsAndAddr({ name, city: cityCol, address: addrCol, coords });
      locations = built.locations;
      locationType = built.locationType;
      city = cityCol || built.city;
    } else if (concreteAddrParts.length > 0) {
      locations = concreteAddrParts.map((part) => {
        const labelMatch = part.match(/^([^：:]{1,16})[：:](.+)$/);
        const cleanAddr = labelMatch ? labelMatch[2].trim() : part;
        const inferredCity =
          (cityCol && TAIWAN_22_CITY_SET.has(cityCol) ? cityCol : null) ||
          AUTO_GEO_RULES.find((rule) => rule.re.test(cleanAddr))?.city ||
          '嘉義市';
        const center = CITY_CENTER_COORDS[inferredCity] || CITY_CENTER_COORDS['嘉義市'];
        return {
          label: labelMatch ? `${name.split('（')[0]} ${labelMatch[1]}` : name,
          city: inferredCity,
          address: cleanAddr,
          lat: center.lat,
          lng: center.lng,
          approx: true,
        };
      });
      locationType = cityCol === '全台' ? 'nationwide' : locations.length > 1 ? 'multi' : 'exact';
      city = cityCol || (locations.length > 1 ? '多縣市' : locations[0]?.city || '線上／全台');
    } else if (cityCol === '全台' || /全省|全台/.test(addrCol)) {
      locationType = 'nationwide';
      city = '全台';
    } else if (addrCol || cityCol) {
      const auto = inferLocationFromText(name, `${cityCol} ${addrCol}`);
      locations = auto.locations.map((l, i) => (i === 0 && addrCol ? { ...l, address: addrCol, approx: true } : l));
      locationType = auto.locationType;
      city = cityCol || auto.city;
    }

    const docs = docUrl
      ? [
          {
            id: `BRANCH_${branchName}_${code}`,
            title: `${branchName}特約商店清冊與地圖`,
            rawName: `${branchName}特約商店清冊與地圖.pdf`,
            fileType: 'pdf',
            size: null,
            modifiedTime: new Date().toISOString(),
            expiryDate: exp.expiryDate,
            expiryLabel: exp.expiryLabel,
            viewUrl: docUrl,
            previewUrl: docUrl.includes('drive.google.com/file/d/')
              ? docUrl.replace(/\/view.*$/, '/preview')
              : docUrl,
            isPrimary: true,
          },
        ]
      : [];

    out.push({
      id: `BRANCH:${branchName}:${code}`,
      code,
      name,
      category,
      sources: [branchName],
      branchLabel: branchName,
      summary,
      highlight: null,
      city,
      locationType,
      locations,
      phone,
      isPermanent: exp.isPermanent,
      isAutoRenew: exp.isAutoRenew,
      expiryDate: exp.expiryDate,
      expiryLabel: exp.expiryLabel || '永久自動續約',
      updatedAt: new Date().toISOString(),
      primaryUrl: docUrl || null,
      primaryPreviewUrl: docs[0]?.previewUrl || null,
      note,
      documents: docs,
    });
  });
  return out;
}

/**
 * 載入地方分會特約資料（優先抓取 BRANCH_SHEET_CSV_URLS 中的 Google Sheet，未設定則讀取 data/branches/*.csv）
 */
async function loadBranchVendors() {
  const sheetUrlsEnv = (process.env.BRANCH_SHEET_CSV_URLS || '').trim();
  const csvSources = [];

  if (sheetUrlsEnv) {
    const urls = sheetUrlsEnv.split(/[\n,]+/).map((u) => u.trim()).filter(Boolean);
    for (const url of urls) {
      if (!isAllowedSheetFetchUrl(url)) {
        console.warn(`[Security] 拒收非 Google Sheets/Drive 分會網址: ${url}`);
        continue;
      }
      try {
        const res = await fetch(url);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const text = await res.text();
        if (/^\s*<(?:!doctype\s+html|html)/i.test(text)) {
          console.warn('[Branch Sheet warning] 讀到 HTML 頁面而非 CSV（請確認試算表共用設為「知道連結的任何人 → 檢視者」且網址為 export?format=csv），已略過此來源。');
          continue;
        }
        const rows = parseCsv(text);
        const validRows = rows.filter((r) => Boolean(r['商店名稱'] || r['特約商店'] || r['名稱']));
        if (validRows.length === 0) {
          console.warn(`[Branch Sheet warning] 分會分頁目前為空白或欄位不符（解析出 ${rows.length} 列，有效商店 0 筆），將略過並於必要時備援本機 CSV。`);
          continue;
        }
        csvSources.push({ origin: url, rows: validRows });
        console.log(`[Branch Sheet] Loaded ${validRows.length} branch vendors from remote Google Sheet.`);
      } catch (err) {
        console.warn(`[Branch Sheet warning] 無法讀取遠端分會 Sheet: ${err.message}`);
      }
    }
  }

  // 若未設定 Google Sheet 或所有遠端 Sheet 失敗／空白，自動備援讀取本機 data/branches/*.csv（防清空保護）
  if (csvSources.length === 0 && fs.existsSync(BRANCHES_DIR)) {
    const files = fs.readdirSync(BRANCHES_DIR).filter((f) => f.endsWith('.csv')).sort();
    for (const f of files) {
      const text = fs.readFileSync(path.join(BRANCHES_DIR, f), 'utf8');
      csvSources.push({ origin: f, rows: parseCsv(text) });
    }
    if (csvSources.length > 0) {
      console.log(`[Branch Sheet fallback] 已啟用本機備援清冊（${files.join(', ')}），避免地方分會資料被清空。`);
    }
  }

  const branchVendors = [];
  for (const src of csvSources) {
    branchVendors.push(...parseBranchCsvRows(src.rows));
  }
  return branchVendors;
}

/* ==================== Extra Google Drive Drop-in Folders (地方分會無腦投放資料夾) ==================== */

function isIgnoredDriveFileName(name) {
  const s = String(name || '').trim();
  if (!s) return true;
  if (/^[._]|^~\$/.test(s)) return true;
  return /^(README|說明|投放指南|使用指南)/i.test(s);
}

function normalizeBranchFolderName(folderName) {
  const s = String(folderName || '')
    .trim()
    .replace(/^\d{1,2}[-_.、\s]+/, '')
    .trim();
  if (!s || /^(其他分會|未分類|其他|root)/i.test(s)) return '地方分會';
  return s;
}

function isGenericFileName(cleanName) {
  const s = String(cleanName || '').trim();
  if (!s || s.length <= 2) return true;
  if (/^\d+$/.test(s)) return true;
  return /^(img|dsc|pxl|photo|scan|doc|file|line_album|screenshot|unnamed|未命名|掃描|圖片|附件|特約|優惠|dm)[\s\-_0-9]*$/i.test(s);
}

async function exportGoogleSheetAsCsv(fileId, apiKey) {
  const url = `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(fileId)}/export?mimeType=text%2Fcsv&key=${encodeURIComponent(apiKey)}&supportsAllDrives=true`;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 20000);
  try {
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) throw new Error(`Google Sheet export HTTP ${res.status}`);
    return await res.text();
  } finally {
    clearTimeout(timer);
  }
}

async function fetchExtraDriveFilesViaApi(folderIds, apiKey) {
  if (!apiKey || !folderIds.length) return [];

  async function listFolder(folderId) {
    const out = [];
    let pageToken = '';
    do {
      const params = new URLSearchParams({
        q: `'${folderId}' in parents and trashed = false`,
        fields: 'nextPageToken,files(id,name,mimeType,modifiedTime,size,shortcutDetails)',
        pageSize: '1000',
        key: apiKey,
        supportsAllDrives: 'true',
        includeItemsFromAllDrives: 'true',
      });
      if (pageToken) params.set('pageToken', pageToken);
      const res = await fetch(`https://www.googleapis.com/drive/v3/files?${params}`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      out.push(...(data.files || []));
      pageToken = data.nextPageToken || '';
    } while (pageToken);
    return out;
  }

  const collected = [];
  const visited = new Set();

  async function walk(folderId, depth, ctx) {
    if (visited.has(folderId)) return;
    visited.add(folderId);
    const items = await listFolder(folderId);
    for (const rawItem of items) {
      let item = rawItem;
      if (rawItem.mimeType === 'application/vnd.google-apps.shortcut' && rawItem.shortcutDetails?.targetId) {
        item = {
          ...rawItem,
          id: rawItem.shortcutDetails.targetId,
          mimeType: rawItem.shortcutDetails.targetMimeType || rawItem.mimeType,
        };
      }
      if (item.mimeType === 'application/vnd.google-apps.folder') {
        const nextCtx = { ...ctx };
        if (depth === 0) {
          nextCtx.branchName = normalizeBranchFolderName(item.name);
        } else {
          const hintedCat = sanitizeCategory(item.name.replace(/^[A-EZ][-_.、\s]*/i, ''));
          if (hintedCat) nextCtx.categoryHint = hintedCat;
        }
        await walk(item.id, depth + 1, nextCtx);
      } else {
        if (isIgnoredDriveFileName(item.name)) continue;
        collected.push({ ...item, ...ctx });
      }
    }
  }

  for (const rootId of folderIds) {
    try {
      await walk(rootId, 0, { branchName: '地方分會', categoryHint: null, extraRootId: rootId });
    } catch (err) {
      console.warn(`[Extra Drive warning] 無法讀取額外資料夾 ${rootId}: ${err.message}（不影響總部同步）`);
    }
  }

  console.log(`[Extra Drive] Found ${collected.length} files across ${folderIds.length} extra folder(s).`);
  return collected;
}

function buildLocationsFromAddressString(name, cityHint, addressStr, fallbackText) {
  const addrCol = String(addressStr || '').trim();
  const addrParts = addrCol.split(/[｜|]/).map((s) => s.trim()).filter(Boolean);
  const concreteAddrParts = addrParts.filter((part) => {
    const stripped = part.replace(/^[^：:]{1,16}[：:]/, '').trim();
    return isConcreteStreetAddress(stripped);
  });

  if (concreteAddrParts.length > 0) {
    const locations = concreteAddrParts.map((part) => {
      const labelMatch = part.match(/^([^：:]{1,16})[：:](.+)$/);
      const cleanAddr = labelMatch ? labelMatch[2].trim() : part;
      const inferredCity =
        (cityHint && TAIWAN_22_CITY_SET.has(cityHint) ? cityHint : null) ||
        AUTO_GEO_RULES.find((rule) => rule.re.test(cleanAddr))?.city ||
        AUTO_GEO_RULES.find((rule) => rule.re.test(fallbackText))?.city ||
        '台北市';
      const center = CITY_CENTER_COORDS[inferredCity] || CITY_CENTER_COORDS['台北市'];
      return {
        label: labelMatch ? `${name.split('（')[0]} ${labelMatch[1]}` : name,
        city: inferredCity,
        address: cleanAddr,
        lat: center.lat,
        lng: center.lng,
        approx: true,
      };
    });
    const locationType = cityHint === '全台' ? 'nationwide' : locations.length > 1 ? 'multi' : 'exact';
    const distinctCities = new Set(locations.map((l) => l.city));
    const city = cityHint || (distinctCities.size > 1 ? '多縣市' : [...distinctCities][0]);
    return { locations, locationType, city };
  }

  if (cityHint === '全台') return { locations: [], locationType: 'nationwide', city: '全台' };
  if (cityHint === '線上／全台') return { locations: [], locationType: 'online', city: '線上／全台' };
  if (cityHint && TAIWAN_22_CITY_SET.has(cityHint)) {
    const c = CITY_CENTER_COORDS[cityHint];
    return {
      locations: [
        {
          label: name,
          city: cityHint,
          address: addrCol || `${cityHint}（僅供縣市位置參考，確切地址請見特約原檔）`,
          lat: c.lat,
          lng: c.lng,
          approx: true,
        },
      ],
      locationType: 'exact',
      city: cityHint,
    };
  }
  return inferLocationFromText(name, `${cityHint || ''} ${addrCol} ${fallbackText}`);
}

function applySheetOverrideToBranchVendor(vendor, sheetOverrides) {
  const ov = findSheetOverride(sheetOverrides, {
    groupKey: vendor.id,
    code: vendor.code,
    baseName: vendor.name,
    localOverrideName: null,
  });
  if (!ov) return vendor;

  const updated = { ...vendor };
  if (ov.name) updated.name = ov.name;
  if (ov.category) updated.category = ov.category;
  if (ov.summary) updated.summary = ov.summary;
  if (ov.phone) updated.phone = ov.phone;
  if (ov.docUrl) updated.primaryUrl = ov.docUrl;
  if (ov.note) updated.note = ov.note;
  if (ov.expiryRaw) {
    const exp = parseExpiryFromName(ov.expiryRaw);
    updated.isPermanent = exp.isPermanent;
    updated.isAutoRenew = exp.isAutoRenew;
    updated.expiryDate = exp.expiryDate;
    updated.expiryLabel = formatExpiryLabel(exp);
  }
  if (ov.city || ov.address || ov.coords?.length) {
    const applied = applyLocationOverride(
      { locations: updated.locations, locationType: updated.locationType, city: updated.city },
      { city: ov.city, address: ov.address, coords: ov.coords, name: updated.name }
    );
    updated.locations = applied.locations;
    updated.locationType = applied.locationType;
    updated.city = applied.city;
  }
  return updated;
}

async function loadExtraDriveVendors({
  driveApiKey,
  nvidiaApiKey,
  aiEnabled,
  textModels,
  visionModels,
  aiCache,
  aiCircuit,
  aiBudgetExceeded,
  aiCounters,
}) {
  if (!EXTRA_DRIVE_FOLDER_IDS.length || !driveApiKey) return [];
  const files = await fetchExtraDriveFilesViaApi(EXTRA_DRIVE_FOLDER_IDS, driveApiKey);
  if (files.length === 0) return [];

  const extraVendors = [];

  for (const f of files) {
    const branchName = f.branchName || '地方分會';
    const viewUrl = `https://drive.google.com/file/d/${f.id}/view`;
    const previewUrl = `https://drive.google.com/file/d/${f.id}/preview`;

    // 類型 B：資料夾內直接投放 .csv 或 Google 試算表 → 直接拆成多筆特約
    const isGoogleSheet = f.mimeType === 'application/vnd.google-apps.spreadsheet';
    const isCsvFile = f.mimeType === 'text/csv' || /\.csv$/i.test(f.name || '');
    if (isGoogleSheet || isCsvFile) {
      try {
        const csvText = isGoogleSheet
          ? await exportGoogleSheetAsCsv(f.id, driveApiKey)
          : (await downloadDriveFileBuffer(f.id, driveApiKey)).toString('utf8');
        const rows = parseCsv(csvText);
        const parsed = parseBranchCsvRows(rows, { defaultBranch: branchName, defaultDocUrl: viewUrl });
        extraVendors.push(...parsed);
        console.log(`[Extra Drive Sheet/CSV] ${branchName}/${f.name} -> ${parsed.length} vendors`);
      } catch (err) {
        console.warn(`[Extra Drive Sheet/CSV warning] ${f.name}: ${err.message}`);
      }
      continue;
    }

    const fileType = getFileType(f.mimeType, f.name);
    if (fileType !== 'pdf' && fileType !== 'image') continue;

    const expFromName = parseExpiryFromName(f.name);
    const cleanFileName = extractCleanName(f.name);
    const modTime = f.modifiedTime || null;
    const docObj = {
      id: f.id,
      rawName: f.name,
      title: stripExtensions(f.name),
      mimeType: f.mimeType,
      fileType,
      size: f.size ? Number(f.size) : null,
      modifiedTime: modTime,
      viewUrl,
      previewUrl,
      expiryDate: expFromName.expiryDate,
      expiryLabel: expFromName.expiryLabel,
    };

    let cacheEntry = aiCache[f.id];
    const sameVersion = Boolean(cacheEntry && cacheEntry.modifiedTime === modTime);

    // 判斷是否需呼叫 AI（單店檔案 or 多店清冊 PDF 逐頁拆解）
    const isCachedCatalog = sameVersion && cacheEntry.isCatalog === true;
    const isCachedSingleOk = sameVersion && !cacheEntry.isCatalog && cacheEntry.status === 'ok' && cacheEntry.data;
    const isCachedSkipped =
      sameVersion && (cacheEntry.status === 'skipped' || (cacheEntry.failCount || 0) >= POISON_FAIL_LIMIT);

    if (isCachedSingleOk) {
      aiCounters.cacheHits++;
    } else if (isCachedSkipped) {
      aiCounters.skipped++;
    } else if (aiEnabled && !aiBudgetExceeded() && aiCounters.callsUsed < MAX_AI_PER_RUN) {
      if (docObj.size && docObj.size > MAX_AI_FILE_BYTES) {
        aiCache[f.id] = {
          fileId: f.id,
          fileName: f.name,
          modifiedTime: modTime,
          status: 'skipped',
          failCount: 0,
          lastError: `檔案大小超過 15MB (${docObj.size} bytes)`,
          parsedAt: new Date().toISOString(),
        };
        aiCounters.skipped++;
        cacheEntry = aiCache[f.id];
      } else {
        const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'tra-extra-drive-'));
        try {
          const buf = await downloadDriveFileBuffer(f.id, driveApiKey);
          let treatAsCatalog = isCachedCatalog;
          let pageCount = cacheEntry?.totalPages || 1;
          let pdfPath = null;

          if (fileType === 'pdf') {
            pdfPath = path.join(tmpDir, 'input.pdf');
            fs.writeFileSync(pdfPath, buf);
            pageCount = await getPdfPageCount(pdfPath);
            if (!treatAsCatalog) {
              treatAsCatalog = await detectMultiVendorCatalogPdf(f.name, pdfPath, pageCount);
            }
          }

          if (treatAsCatalog && pdfPath) {
            // 類型 C：多店彙整清冊 PDF → 逐頁增量快取拆解
            const cappedPages = Math.min(pageCount, MAX_CATALOG_PAGES);
            const pagesMap = (sameVersion && cacheEntry.pages) ? { ...cacheEntry.pages } : {};
            for (let p = 1; p <= cappedPages; p++) {
              const pKey = String(p);
              const existingPage = pagesMap[pKey];
              if (existingPage?.status === 'ok') {
                aiCounters.cacheHits++;
                continue;
              }
              if (existingPage?.status === 'skipped' || (existingPage?.failCount || 0) >= POISON_FAIL_LIMIT) {
                continue;
              }
              if (aiCounters.callsUsed >= MAX_AI_PER_RUN || aiBudgetExceeded()) break;
              if (aiCounters.callsUsed > 0) await sleep(AI_CALL_INTERVAL_MS);
              aiCounters.callsUsed++;
              try {
                console.log(`[Extra Catalog AI ${aiCounters.callsUsed}/${MAX_AI_PER_RUN}] ${branchName}/${f.name} p.${p}/${cappedPages}...`);
                const res = await analyzeCatalogPageWithNvidia(pdfPath, tmpDir, p, cappedPages, docObj, branchName, {
                  nvidiaApiKey,
                  textModels,
                  visionModels,
                  circuit: aiCircuit,
                });
                pagesMap[pKey] = {
                  status: 'ok',
                  mode: res.mode,
                  model: res.model,
                  failCount: 0,
                  vendors: res.vendors,
                  parsedAt: new Date().toISOString(),
                };
              } catch (err) {
                if (err.isTransientOutage) {
                  console.warn(`[Extra Catalog transient] ${f.name} p.${p}: ${err.message}`);
                  break;
                }
                const nextFails = (existingPage?.failCount || 0) + 1;
                pagesMap[pKey] = {
                  status: nextFails >= POISON_FAIL_LIMIT ? 'skipped' : 'error',
                  failCount: nextFails,
                  vendors: existingPage?.vendors || [],
                  lastError: String(err.message || err).slice(0, 240),
                  parsedAt: new Date().toISOString(),
                };
                console.warn(`[Extra Catalog degraded] ${f.name} p.${p}: ${err.message}`);
              }
            }
            aiCache[f.id] = {
              fileId: f.id,
              fileName: f.name,
              modifiedTime: modTime,
              isCatalog: true,
              totalPages: cappedPages,
              status: 'ok',
              pages: pagesMap,
              parsedAt: new Date().toISOString(),
            };
            cacheEntry = aiCache[f.id];
          } else {
            // 類型 A：單店 PDF 或圖片 DM
            if (aiCounters.callsUsed > 0) await sleep(AI_CALL_INTERVAL_MS);
            aiCounters.callsUsed++;
            console.log(`[Extra Single AI ${aiCounters.callsUsed}/${MAX_AI_PER_RUN}] ${branchName}/${f.name}...`);
            const res = await analyzeDocumentWithNvidia(docObj, cleanFileName, {
              driveApiKey,
              nvidiaApiKey,
              textModels,
              visionModels,
              circuit: aiCircuit,
            });
            aiCache[f.id] = {
              fileId: f.id,
              fileName: f.name,
              modifiedTime: modTime,
              isCatalog: false,
              status: 'ok',
              failCount: 0,
              mode: res.mode,
              model: res.model,
              parsedAt: new Date().toISOString(),
              data: res.data,
            };
            cacheEntry = aiCache[f.id];
          }
        } catch (err) {
          if (err.isTransientOutage) {
            console.warn(`[Extra Drive AI transient] ${f.name}: ${err.message}`);
          } else {
            const prevFails = sameVersion ? (cacheEntry.failCount || 0) : 0;
            const isPermanentSkip = /^FILE_TOO_LARGE:|^VISION_PAYLOAD_TOO_LARGE:|^UNSUPPORTED_FILE_TYPE:/.test(err.message);
            const nextFails = prevFails + 1;
            const nextStatus = isPermanentSkip || nextFails >= POISON_FAIL_LIMIT ? 'skipped' : 'error';
            aiCache[f.id] = {
              fileId: f.id,
              fileName: f.name,
              modifiedTime: modTime,
              status: nextStatus,
              failCount: nextFails,
              lastError: String(err.message || err).slice(0, 300),
              parsedAt: new Date().toISOString(),
            };
            if (nextStatus === 'skipped') aiCounters.skipped++;
            cacheEntry = aiCache[f.id];
            console.warn(`[Extra Drive AI degraded] ${f.name} (${nextStatus}, fail=${nextFails}): ${err.message}`);
          }
        } finally {
          fs.rmSync(tmpDir, { recursive: true, force: true });
        }
      }
    }

    // 依快取結果組裝特約清單
    if (cacheEntry && cacheEntry.modifiedTime === modTime && cacheEntry.isCatalog && cacheEntry.pages) {
      const seenInCatalog = new Set();
      let idx = 0;
      const pageNums = Object.keys(cacheEntry.pages)
        .map(Number)
        .sort((a, b) => a - b);
      for (const p of pageNums) {
        const list = cacheEntry.pages[String(p)]?.vendors || [];
        for (const item of list) {
          const normKey = normalizeTextForMatch(item.name);
          if (!normKey || seenInCatalog.has(normKey)) continue;
          seenInCatalog.add(normKey);
          idx++;

          const cat = item.category || f.categoryHint || inferCategory({ name: item.name, folderName: '' }, '其他');
          const expInfo = {
            isPermanent: Boolean(item.isPermanent) || (!item.expiryDate && expFromName.isPermanent),
            isAutoRenew: expFromName.isAutoRenew,
            expiryDate: item.expiryDate || expFromName.expiryDate || null,
          };
          const geo = buildLocationsFromAddressString(item.name, item.city, item.address, `${branchName} ${f.name}`);

          extraVendors.push({
            id: `DRIVE_BRANCH:${f.id}:${idx}`,
            code: null,
            name: item.name,
            category: cat,
            sources: [branchName],
            branchLabel: branchName,
            summary: item.summary || `${branchName}特約優惠，詳細方案請見清冊原檔。`,
            highlight: null,
            city: geo.city,
            locationType: geo.locationType,
            locations: geo.locations,
            phone: item.phone || null,
            isPermanent: expInfo.isPermanent,
            isAutoRenew: expInfo.isAutoRenew,
            expiryDate: expInfo.expiryDate,
            expiryLabel: formatExpiryLabel(expInfo),
            updatedAt: modTime || new Date().toISOString(),
            primaryUrl: viewUrl,
            primaryPreviewUrl: previewUrl,
            note: null,
            documents: [
              {
                id: f.id,
                title: `${docObj.title}（第 ${p} 頁）`,
                rawName: f.name,
                fileType: 'pdf',
                size: docObj.size,
                modifiedTime: modTime,
                expiryDate: expInfo.expiryDate,
                expiryLabel: formatExpiryLabel(expInfo),
                viewUrl,
                previewUrl,
                isPrimary: true,
              },
            ],
          });
        }
      }
      continue;
    }

    // 單店檔案（成功解析或安全降級）
    const aiData = cacheEntry && cacheEntry.modifiedTime === modTime && cacheEntry.status === 'ok' ? cacheEntry.data : null;
    const vendorName = (isGenericFileName(cleanFileName) && aiData?.name) ? aiData.name : (aiData?.name || cleanFileName);
    const category =
      aiData?.category ||
      f.categoryHint ||
      inferCategory({ name: `${f.name} ${vendorName}`, folderName: '' }, '其他');
    const expInfo = {
      isPermanent: Boolean(expFromName.isPermanent) || Boolean(aiData?.isPermanent),
      isAutoRenew: expFromName.isAutoRenew,
      expiryDate: expFromName.expiryDate || aiData?.expiryDate || null,
    };
    const geo = buildLocationsFromAddressString(vendorName, aiData?.city, aiData?.address, `${branchName} ${f.name} ${vendorName}`);

    extraVendors.push({
      id: `DRIVE_BRANCH:${f.id}`,
      code: parseVendorCode(f.name) || null,
      name: vendorName,
      category,
      sources: [branchName],
      branchLabel: branchName,
      summary: aiData?.summary || buildDefaultSummary(vendorName, category, [docObj]),
      highlight: null,
      city: geo.city,
      locationType: geo.locationType,
      locations: geo.locations,
      phone: aiData?.phone || null,
      isPermanent: expInfo.isPermanent,
      isAutoRenew: expInfo.isAutoRenew,
      expiryDate: expInfo.expiryDate,
      expiryLabel: formatExpiryLabel(expInfo),
      updatedAt: modTime || new Date().toISOString(),
      primaryUrl: viewUrl,
      primaryPreviewUrl: previewUrl,
      note: null,
      documents: [
        {
          id: f.id,
          title: docObj.title,
          rawName: f.name,
          fileType,
          size: docObj.size,
          modifiedTime: modTime,
          expiryDate: expInfo.expiryDate,
          expiryLabel: formatExpiryLabel(expInfo),
          viewUrl,
          previewUrl,
          isPrimary: true,
        },
      ],
    });
  }

  return extraVendors;
}

/* ==================== Local Snapshot Hydration ==================== */

function loadLocalRawFiles(prevData) {
  const rawFiles = [];
  for (const cfg of LOCAL_SNAPSHOT_MAP) {
    const p = path.join(DATA_DIR, cfg.file);
    if (!fs.existsSync(p)) continue;
    const arr = readJsonSafe(p, []);
    for (const item of arr) {
      if (item.mimeType === 'application/vnd.google-apps.folder') continue;
      rawFiles.push({
        ...item,
        source: cfg.source,
        category: cfg.category,
        folderName: cfg.folderName,
        parentCode: cfg.parentCode || null,
      });
    }
  }

  if (rawFiles.length > 0) return rawFiles;

  // 若本機無 ls_*.json 快照，自動由現有 vendors.json 還原總部原檔清單，確保 --from-local 可隨時離線驗證
  if (prevData?.vendors?.length) {
    for (const v of prevData.vendors) {
      if (v.branchLabel) continue;
      const source = v.sources?.[0] || '臺鐵職福會';
      const category = v.category || '其他';
      const parentCode = v.id?.startsWith('CODE:') ? v.code || null : null;
      const folderName = v.code?.startsWith('Z') ? 'Z-其他' : 'local-cache';
      for (const d of v.documents || []) {
        const mimeType =
          d.fileType === 'pdf'
            ? 'application/pdf'
            : d.fileType === 'image'
              ? /\.png$/i.test(d.rawName) ? 'image/png' : 'image/jpeg'
              : d.fileType === 'video'
                ? 'video/mp4'
                : 'application/octet-stream';
        rawFiles.push({
          id: d.id,
          name: d.rawName,
          mimeType,
          size: d.size,
          modifiedTime: d.modifiedTime,
          source,
          category,
          folderName,
          parentCode,
        });
      }
    }
    if (rawFiles.length > 0) {
      console.log(`[Local mode] 未找到 ls_*.json，已由現有 vendors.json 還原 ${rawFiles.length} 份總部原檔進行驗證。`);
    }
  }

  return rawFiles;
}

/* ==================== CSV Export ==================== */

function toPublicCsvUrl(rawUrl) {
  if (!rawUrl) return '';
  if (rawUrl.startsWith('./')) {
    return `${SITE_BASE_URL}/${rawUrl.slice(2)}`;
  }
  return rawUrl;
}

function buildAllVendorsCsv(allVendors, now) {
  const lines = [UNIFIED_CSV_HEADERS.map(escapeCsvCell).join(',')];

  for (const v of allVendors) {
    const status = computeExpiryStatus(v, now);
    const sourceLabel = v.branchLabel || (v.sources || []).join('／');
    const addresses = (v.locations || [])
      .map((l) => {
        if (!l.address || /僅供縣市位置參考/.test(l.address)) return null;
        // 多據點時保留「分店名：地址」格式，方便複製貼上回覆寫表
        const shortBase = (v.name || '').split('（')[0].trim();
        if (v.locations.length > 1 && l.label && l.label !== v.name && l.label.startsWith(`${shortBase} `)) {
          const branchTag = l.label.slice(shortBase.length + 1).trim();
          if (branchTag && !l.address.includes('：')) return `${branchTag}：${l.address}`;
        }
        return l.address;
      })
      .filter(Boolean);
    const addressText = addresses.length > 0 ? addresses.join('｜') : (v.locations?.[0]?.address || '');

    const expiryCol = v.expiryDate || (v.isPermanent ? '永久' : '');
    const updatedCol = v.updatedAt ? String(v.updatedAt).slice(0, 10) : '';

    const row = [
      sourceLabel,
      v.code || '',
      v.category || '',
      v.name || '',
      v.summary || '',
      v.city || '',
      addressText,
      v.phone || '',
      status.csvLabel,
      expiryCol,
      toPublicCsvUrl(v.primaryUrl || ''),
      updatedCol,
      v.note || '',
    ];
    lines.push(row.map(escapeCsvCell).join(','));
  }

  return `\uFEFF${lines.join('\r\n')}\r\n`;
}

function isGenericSummaryText(summary) {
  const s = String(summary || '').trim();
  if (!s || s.length < 18) return true;
  return /詳見(特約\s*)?(PDF|原檔)|請查看\s*(PDF|完整)?原檔|點擊查看/.test(s);
}

function classifyAuditDiff(vendor, entry) {
  if (!entry) return { rank: 5, label: '⏳ 待下次分批解析' };
  if (entry.status !== 'ok' || !entry.data) return { rank: 4, label: '⏭️ 略過／解析失敗' };

  const ai = entry.data;
  const curExpiry = vendor.expiryDate || (vendor.isPermanent ? '永久' : '');
  const aiExpiry = ai.expiryDate || (ai.isPermanent ? '永久' : '');

  if (ai.expiryDate && ai.expiryDate !== vendor.expiryDate) {
    return { rank: 0, label: '⚠️ 到期日不同' };
  }
  if (isGenericSummaryText(vendor.summary) && ai.summary && !isGenericSummaryText(ai.summary)) {
    return { rank: 1, label: '💡 AI 摘錄較詳細' };
  }

  const normCur = normalizeTextForMatch(vendor.summary);
  const normAi = normalizeTextForMatch(ai.summary);
  const cityDiff = Boolean(ai.city && vendor.city && ai.city !== vendor.city);
  const phoneDiff = Boolean(ai.phone && vendor.phone && ai.phone.replace(/\D/g, '') !== vendor.phone.replace(/\D/g, ''));
  const expiryFlagDiff = Boolean(aiExpiry && curExpiry && aiExpiry !== curExpiry);

  if (normCur !== normAi || cityDiff || phoneDiff || expiryFlagDiff) {
    return { rank: 2, label: '🔍 內容有差異' };
  }
  return { rank: 3, label: '✅ 大致相符' };
}

function buildAiAuditCsv(auditRows) {
  const headers = [
    '廠商編號', '商店名稱', '原檔類型',
    '目前系統簡介', 'NVIDIA實讀簡介',
    '目前到期日', 'NVIDIA實讀到期日',
    '目前縣市', 'NVIDIA實讀縣市',
    '目前電話', 'NVIDIA實讀電話',
    '差異標記', '使用模型', '原檔網址',
  ];

  const lines = [headers.map(escapeCsvCell).join(',')];

  for (const item of auditRows) {
    const { vendor, primaryDoc, entry, diff } = item;
    const ai = entry?.status === 'ok' ? entry.data : null;
    const curExpiry = vendor.expiryDate || (vendor.isPermanent ? '永久' : '');
    const aiExpiry = ai ? (ai.expiryDate || (ai.isPermanent ? '永久' : '')) : '';
    const aiSummary =
      entry?.status === 'ok'
        ? (ai?.summary || '')
        : entry?.lastError
          ? `（${entry.status}：${entry.lastError.slice(0, 80)}）`
          : '';

    const row = [
      vendor.code || vendor.id,
      vendor.name || '',
      primaryDoc.fileType || '',
      vendor.summary || '',
      aiSummary,
      curExpiry,
      aiExpiry,
      vendor.city || '',
      ai?.city || '',
      vendor.phone || '',
      ai?.phone || '',
      diff.label,
      entry?.model || '',
      toPublicCsvUrl(vendor.primaryUrl || ''),
    ];
    lines.push(row.map(escapeCsvCell).join(','));
  }

  return `\uFEFF${lines.join('\r\n')}\r\n`;
}

/* ==================== Main Pipeline ==================== */

async function main() {
  const useLocal = process.argv.includes('--from-local');
  const forceGeocode = process.argv.includes('--geocode');
  const skipAi = process.argv.includes('--skip-ai') || process.env.SKIP_AI === 'true';
  const isAuditMode = process.argv.includes('--audit');
  const auditLimitArg = process.argv.find((a) => a.startsWith('--audit-limit='));
  const auditLimit = Math.max(1, Number(auditLimitArg?.split('=')[1] || process.env.AUDIT_LIMIT) || 20);

  const overrides = readJsonSafe(OVERRIDES_PATH, {}) || {};
  const aiCache = readJsonSafe(AI_CACHE_PATH, {}) || {};
  const aiAuditCache = readJsonSafe(AI_AUDIT_CACHE_PATH, {}) || {};
  const geocodeCache = readJsonSafe(GEOCODE_CACHE_PATH, {}) || {};
  const prevData = readJsonSafe(VENDORS_OUT_PATH, null);

  let rawFiles = [];
  if (useLocal) {
    rawFiles = loadLocalRawFiles(prevData);
  } else {
    rawFiles = await fetchDriveFilesViaApi(DRIVE_ROOT_ID);
  }

  // 防清空保護鎖
  const prevDriveDocCount = prevData?.meta?.driveDocuments || 0;
  if (rawFiles.length === 0) {
    throw new Error('[保護鎖攔截] 總部 Google Drive 掃描結果為 0 筆，已中止覆蓋。');
  }
  if (!useLocal && prevDriveDocCount >= 20 && rawFiles.length < prevDriveDocCount * 0.6) {
    throw new Error(`[保護鎖攔截] 總部檔案數 (${rawFiles.length}) 較上次 (${prevDriveDocCount}) 驟降逾 40%，已中止覆蓋。`);
  }

  const sheetOverrides = await loadSheetOverrides();

  const seenIds = new Set();
  const uniqueFiles = [];
  for (const f of rawFiles) {
    if (seenIds.has(f.id)) continue;
    seenIds.add(f.id);
    uniqueFiles.push(f);
  }

  const groups = new Map();
  for (const f of uniqueFiles) {
    const code = parseVendorCode(f.name, f.parentCode);
    const category = inferCategory(f, f.category);
    const cleanName = extractCleanName(f.name);
    const groupKey = inferGroupKey(f, code, cleanName, category);

    if (!groups.has(groupKey)) {
      groups.set(groupKey, {
        groupKey,
        code: code || (groupKey.startsWith('CODE:') ? groupKey.slice(5) : null),
        sources: new Set(),
        categories: new Set(),
        files: [],
      });
    }
    const g = groups.get(groupKey);
    if (code && !g.code) g.code = code;
    g.sources.add(f.source);
    g.categories.add(category);
    g.files.push({ ...f, parsedCode: code, cleanName, inferredCategory: category });
  }

  const nvidiaApiKey = (process.env.NVIDIA_API_KEY || '').trim();
  const driveApiKey = (process.env.GOOGLE_DRIVE_API_KEY || '').trim();
  const aiEnabled = !useLocal && !skipAi && Boolean(nvidiaApiKey) && Boolean(driveApiKey);
  const textModels = parseModelList(process.env.NVIDIA_TEXT_MODELS, DEFAULT_TEXT_MODELS);
  const visionModels = parseModelList(process.env.NVIDIA_VISION_MODELS, DEFAULT_VISION_MODELS);
  const aiCircuit = {
    text: { consecutiveOutages: 0, tripped: false },
    vision: { consecutiveOutages: 0, tripped: false },
  };
  const aiStartMs = Date.now();
  const aiBudgetExceeded = () => Date.now() - aiStartMs >= MAX_AI_DURATION_MS;

  let aiCallsUsed = 0;
  let aiCacheHits = 0;
  let aiSkippedCount = 0;

  const vendors = [];
  const hqAuditCandidates = [];

  for (const [groupKey, g] of groups.entries()) {
    const sortedDocs = g.files
      .map((f) => {
        const exp = parseExpiryFromName(f.name);
        const fileType = getFileType(f.mimeType, f.name);
        const isContract = Boolean(f.parsedCode) && fileType === 'pdf' && !/訂購單|懶人包|使用指南|價格表|教學|流程|分布圖/.test(f.name);
        return {
          id: f.id,
          rawName: f.name,
          title: stripExtensions(f.name),
          mimeType: f.mimeType,
          fileType,
          size: f.size ? Number(f.size) : null,
          modifiedTime: f.modifiedTime || null,
          folderName: f.folderName,
          source: f.source,
          viewUrl: `https://drive.google.com/file/d/${f.id}/view`,
          previewUrl: `https://drive.google.com/file/d/${f.id}/preview`,
          isContract,
          expiryDate: exp.expiryDate,
          isPermanent: exp.isPermanent,
          isAutoRenew: exp.isAutoRenew,
          expiryLabel: exp.expiryLabel,
        };
      })
      .sort((a, b) => {
        if (a.isContract !== b.isContract) return a.isContract ? -1 : 1;
        if (a.fileType === 'pdf' && b.fileType !== 'pdf') return -1;
        if (b.fileType === 'pdf' && a.fileType !== 'pdf') return 1;
        return (b.modifiedTime || '').localeCompare(a.modifiedTime || '');
      });

    const permanentDoc = sortedDocs.find((d) => d.isPermanent);
    const datedDocs = sortedDocs.filter((d) => d.expiryDate).sort((a, b) => b.expiryDate.localeCompare(a.expiryDate));
    const latestExpiryDoc = datedDocs[0] || null;

    if (latestExpiryDoc && latestExpiryDoc.isContract) {
      const idx = sortedDocs.indexOf(latestExpiryDoc);
      if (idx > 0) {
        sortedDocs.splice(idx, 1);
        sortedDocs.unshift(latestExpiryDoc);
      }
    }

    const primaryDoc = sortedDocs[0];
    const override = overrides[groupKey] || (g.code ? overrides[`CODE:${g.code}`] : null) || {};
    const baseName = override.name || extractCleanName(primaryDoc.rawName) || groupKey.replace(/^(CODE|PROMO):/, '');
    const sheetOverride = findSheetOverride(sheetOverrides, {
      groupKey,
      code: g.code,
      baseName,
      localOverrideName: override.name,
    });

    const hasManualSummary = Boolean(sheetOverride?.summary || override.summary);

    // NVIDIA NIM 增量解析（僅限尚未有人工微調且未快取的新檔）
    let aiData = null;
    const cacheEntry = aiCache[primaryDoc.id];
    const sameVersion = Boolean(cacheEntry && cacheEntry.modifiedTime === (primaryDoc.modifiedTime || null));

    if (!hasManualSummary && !isAuditMode) {
      if (sameVersion && cacheEntry.status === 'ok' && cacheEntry.data) {
        aiData = cacheEntry.data;
        aiCacheHits++;
      } else if (sameVersion && (cacheEntry.status === 'skipped' || (cacheEntry.failCount || 0) >= POISON_FAIL_LIMIT)) {
        aiSkippedCount++;
      } else if (aiEnabled && (primaryDoc.fileType === 'pdf' || primaryDoc.fileType === 'image')) {
        if (primaryDoc.size && primaryDoc.size > MAX_AI_FILE_BYTES) {
          aiCache[primaryDoc.id] = {
            fileId: primaryDoc.id,
            fileName: primaryDoc.rawName,
            modifiedTime: primaryDoc.modifiedTime || null,
            status: 'skipped',
            failCount: 0,
            lastError: `檔案大小超過 15MB (${primaryDoc.size} bytes)`,
            parsedAt: new Date().toISOString(),
          };
          aiSkippedCount++;
        } else if (aiCallsUsed < MAX_AI_PER_RUN && !aiBudgetExceeded()) {
          if (aiCallsUsed > 0) await sleep(AI_CALL_INTERVAL_MS);
          aiCallsUsed++;
          try {
            console.log(`[NVIDIA AI ${aiCallsUsed}/${MAX_AI_PER_RUN}] Parsing ${primaryDoc.rawName}...`);
            const res = await analyzeDocumentWithNvidia(primaryDoc, baseName, {
              driveApiKey,
              nvidiaApiKey,
              textModels,
              visionModels,
              circuit: aiCircuit,
            });
            aiData = res.data;
            aiCache[primaryDoc.id] = {
              fileId: primaryDoc.id,
              fileName: primaryDoc.rawName,
              modifiedTime: primaryDoc.modifiedTime || null,
              status: 'ok',
              failCount: 0,
              mode: res.mode,
              model: res.model,
              parsedAt: new Date().toISOString(),
              data: res.data,
            };
          } catch (err) {
            if (err.isTransientOutage) {
              // 服務端 503／逾時屬於暫時性異常，不計入毒藥檔 failCount
              console.warn(`[NVIDIA AI transient] ${primaryDoc.rawName}: ${err.message}`);
            } else {
              const prevFails = sameVersion ? (cacheEntry.failCount || 0) : 0;
              const isPermanentSkip = /^FILE_TOO_LARGE:|^VISION_PAYLOAD_TOO_LARGE:|^UNSUPPORTED_FILE_TYPE:/.test(err.message);
              const nextFails = prevFails + 1;
              const nextStatus = isPermanentSkip || nextFails >= POISON_FAIL_LIMIT ? 'skipped' : 'error';
              aiCache[primaryDoc.id] = {
                fileId: primaryDoc.id,
                fileName: primaryDoc.rawName,
                modifiedTime: primaryDoc.modifiedTime || null,
                status: nextStatus,
                failCount: nextFails,
                lastError: String(err.message || err).slice(0, 300),
                parsedAt: new Date().toISOString(),
              };
              if (nextStatus === 'skipped') aiSkippedCount++;
              console.warn(`[NVIDIA AI degraded] ${primaryDoc.rawName} (${nextStatus}, fail=${nextFails}): ${err.message}`);
            }
          }
        }
      }
    }

    const catList = [...g.categories];
    const primaryCategory =
      sheetOverride?.category ||
      override.category ||
      (g.code?.startsWith('A') ? '食' :
       g.code?.startsWith('B') ? '衣' :
       g.code?.startsWith('C') ? '住' :
       g.code?.startsWith('D') ? '行' :
       g.code?.startsWith('E') ? '育樂' :
       g.code?.startsWith('Z') ? '其他' :
       catList.find((c) => c !== '其他') || catList[0] || '其他');

    // 效期優先序：Sheet 人工覆寫 > vendor_overrides.json > 檔名日期 > NVIDIA 解析 > 預設
    const sheetExp = sheetOverride?.expiryRaw ? parseExpiryFromName(sheetOverride.expiryRaw) : null;
    const expiryInfo = {
      isPermanent:
        sheetExp
          ? sheetExp.isPermanent
          : (override.isPermanent ?? (Boolean(permanentDoc) || Boolean(aiData?.isPermanent))),
      isAutoRenew:
        sheetExp
          ? sheetExp.isAutoRenew
          : (override.isAutoRenew ?? sortedDocs.some((d) => d.isAutoRenew)),
      expiryDate:
        sheetExp
          ? sheetExp.expiryDate
          : (override.expiryDate ?? (latestExpiryDoc ? latestExpiryDoc.expiryDate : (aiData?.expiryDate || null))),
      expiryLabel: sheetExp ? null : (override.expiryLabel ?? null),
    };
    if (!expiryInfo.expiryLabel) {
      expiryInfo.expiryLabel = formatExpiryLabel(expiryInfo);
    }

    // 地點優先序：Sheet 人工覆寫（含座標） > vendor_overrides.json > NVIDIA 解析 > 檔名自動推斷
    const finalName = sheetOverride?.name || baseName;
    let locations, locationType, city;
    if (Array.isArray(override.locations) || override.locationType) {
      locations = Array.isArray(override.locations) ? override.locations.map((l) => ({ ...l })) : [];
      locationType = override.locationType || (locations.length > 1 ? 'multi' : locations.length === 1 ? 'exact' : 'online');
      city = override.city || (locations[0]?.city ?? (locationType === 'nationwide' ? '全台' : '線上／全台'));
    } else if (aiData?.city || aiData?.address) {
      const baseAuto = inferLocationFromText(finalName, [finalName, aiData.city || '', aiData.address || ''].join(' '));
      const applied = applyLocationOverride(baseAuto, {
        city: aiData.city,
        address: aiData.address,
        name: finalName,
      });
      locations = applied.locations;
      locationType = applied.locationType;
      city = applied.city;
    } else {
      const autoGeo = inferLocationFromText(finalName, [finalName, ...sortedDocs.map((d) => d.rawName)].join(' '));
      locations = autoGeo.locations;
      locationType = autoGeo.locationType;
      city = autoGeo.city;
    }

    if (sheetOverride?.city || sheetOverride?.address || sheetOverride?.coords?.length) {
      const applied = applyLocationOverride(
        { locations, locationType, city },
        {
          city: sheetOverride.city,
          address: sheetOverride.address,
          coords: sheetOverride.coords,
          name: finalName,
        }
      );
      locations = applied.locations;
      locationType = applied.locationType;
      city = applied.city;
    }

    const latestModified = sortedDocs.map((d) => d.modifiedTime).filter(Boolean).sort().pop() || null;
    const summary =
      sheetOverride?.summary ||
      override.summary ||
      aiData?.summary ||
      buildDefaultSummary(finalName, primaryCategory, sortedDocs);
    const phone = sheetOverride?.phone || override.phone || aiData?.phone || null;

    const vendorObj = {
      id: groupKey,
      code: g.code || null,
      name: finalName,
      category: primaryCategory,
      sources: [...g.sources],
      branchLabel: null,
      summary,
      highlight: override.highlight || null,
      city,
      locationType,
      locations,
      phone,
      isPermanent: expiryInfo.isPermanent,
      isAutoRenew: expiryInfo.isAutoRenew,
      expiryDate: expiryInfo.expiryDate,
      expiryLabel: expiryInfo.expiryLabel,
      updatedAt: latestModified,
      primaryUrl: sheetOverride?.docUrl || primaryDoc.viewUrl,
      primaryPreviewUrl: primaryDoc.previewUrl,
      note: sheetOverride?.note || null,
      documents: sortedDocs.map((d, idx) => ({
        id: d.id,
        title: d.title,
        rawName: d.rawName,
        fileType: d.fileType,
        size: d.size,
        modifiedTime: d.modifiedTime,
        expiryDate: d.expiryDate,
        expiryLabel: d.expiryLabel,
        viewUrl: d.viewUrl,
        previewUrl: d.previewUrl,
        isPrimary: idx === 0,
      })),
    };
    vendors.push(vendorObj);
    hqAuditCandidates.push({ vendor: vendorObj, primaryDoc });
  }

  // ===== 影子對照模式（--audit）：不動 vendors.json / all-vendors.csv，僅產出 ai-audit.csv =====
  if (isAuditMode) {
    // 優先掃描目前簡介偏泛用或無到期日的店家，讓前幾批價值最高
    const prioritized = [...hqAuditCandidates].sort((a, b) => {
      const ga = isGenericSummaryText(a.vendor.summary) ? 0 : 1;
      const gb = isGenericSummaryText(b.vendor.summary) ? 0 : 1;
      if (ga !== gb) return ga - gb;
      const ea = a.vendor.expiryDate || a.vendor.isPermanent ? 1 : 0;
      const eb = b.vendor.expiryDate || b.vendor.isPermanent ? 1 : 0;
      if (ea !== eb) return ea - eb;
      return (a.vendor.code || a.vendor.name || '').localeCompare(b.vendor.code || b.vendor.name || '', 'zh-Hant');
    });

    let auditCallsUsed = 0;
    let auditCacheHits = 0;
    let auditPending = 0;

    for (const item of prioritized) {
      const { vendor, primaryDoc } = item;
      const modTime = primaryDoc.modifiedTime || null;
      const existingAudit = aiAuditCache[primaryDoc.id];
      const existingMain = aiCache[primaryDoc.id];

      if (existingAudit && existingAudit.modifiedTime === modTime) {
        if (existingAudit.status === 'ok') {
          auditCacheHits++;
          continue;
        }
        if (existingAudit.status === 'skipped' || (existingAudit.failCount || 0) >= POISON_FAIL_LIMIT) {
          continue;
        }
      } else if (existingMain && existingMain.modifiedTime === modTime && existingMain.status === 'ok' && existingMain.data) {
        // 直接復用正常同步已解析過的快取，不重打 API
        aiAuditCache[primaryDoc.id] = { ...existingMain };
        auditCacheHits++;
        continue;
      }

      if (primaryDoc.fileType !== 'pdf' && primaryDoc.fileType !== 'image') {
        aiAuditCache[primaryDoc.id] = {
          fileId: primaryDoc.id,
          fileName: primaryDoc.rawName,
          modifiedTime: modTime,
          status: 'skipped',
          failCount: 0,
          lastError: `非 PDF/圖片檔 (${primaryDoc.fileType})`,
          parsedAt: new Date().toISOString(),
        };
        continue;
      }

      if (primaryDoc.size && primaryDoc.size > MAX_AI_FILE_BYTES) {
        aiAuditCache[primaryDoc.id] = {
          fileId: primaryDoc.id,
          fileName: primaryDoc.rawName,
          modifiedTime: modTime,
          status: 'skipped',
          failCount: 0,
          lastError: `檔案大小超過 15MB (${primaryDoc.size} bytes)`,
          parsedAt: new Date().toISOString(),
        };
        continue;
      }

      if (!aiEnabled || auditCallsUsed >= auditLimit || aiBudgetExceeded()) {
        auditPending++;
        continue;
      }

      if (auditCallsUsed > 0) await sleep(AI_CALL_INTERVAL_MS);
      auditCallsUsed++;

      try {
        console.log(`[NVIDIA Audit ${auditCallsUsed}/${auditLimit}] Reading ${primaryDoc.rawName}...`);
        const res = await analyzeDocumentWithNvidia(primaryDoc, vendor.name, {
          driveApiKey,
          nvidiaApiKey,
          textModels,
          visionModels,
          circuit: aiCircuit,
        });
        aiAuditCache[primaryDoc.id] = {
          fileId: primaryDoc.id,
          fileName: primaryDoc.rawName,
          modifiedTime: modTime,
          status: 'ok',
          failCount: 0,
          mode: res.mode,
          model: res.model,
          parsedAt: new Date().toISOString(),
          data: res.data,
        };
      } catch (err) {
        if (err.isTransientOutage) {
          auditPending++;
          console.warn(`[NVIDIA Audit transient] ${primaryDoc.rawName}: ${err.message}`);
        } else {
          const prevFails =
            existingAudit && existingAudit.modifiedTime === modTime ? (existingAudit.failCount || 0) : 0;
          const isPermanentSkip = /^FILE_TOO_LARGE:|^VISION_PAYLOAD_TOO_LARGE:|^UNSUPPORTED_FILE_TYPE:/.test(err.message);
          const nextFails = prevFails + 1;
          const nextStatus = isPermanentSkip || nextFails >= POISON_FAIL_LIMIT ? 'skipped' : 'error';
          aiAuditCache[primaryDoc.id] = {
            fileId: primaryDoc.id,
            fileName: primaryDoc.rawName,
            modifiedTime: modTime,
            status: nextStatus,
            failCount: nextFails,
            lastError: String(err.message || err).slice(0, 300),
            parsedAt: new Date().toISOString(),
          };
          console.warn(`[NVIDIA Audit degraded] ${primaryDoc.rawName} (${nextStatus}, fail=${nextFails}): ${err.message}`);
        }
      }
    }

    const auditRows = hqAuditCandidates
      .map(({ vendor, primaryDoc }) => {
        const modTime = primaryDoc.modifiedTime || null;
        const rawEntry = aiAuditCache[primaryDoc.id];
        const entry = rawEntry && rawEntry.modifiedTime === modTime ? rawEntry : null;
        const diff = classifyAuditDiff(vendor, entry);
        return { vendor, primaryDoc, entry, diff };
      })
      .sort((a, b) => {
        if (a.diff.rank !== b.diff.rank) return a.diff.rank - b.diff.rank;
        return (a.vendor.code || a.vendor.name || '').localeCompare(b.vendor.code || b.vendor.name || '', 'zh-Hant');
      });

    fs.mkdirSync(DATA_DIR, { recursive: true });
    const sortedAuditCache = {};
    for (const k of Object.keys(aiAuditCache).sort()) sortedAuditCache[k] = aiAuditCache[k];
    fs.writeFileSync(AI_AUDIT_CACHE_PATH, JSON.stringify(sortedAuditCache, null, 2), 'utf8');
    fs.writeFileSync(AI_AUDIT_CSV_PATH, buildAiAuditCsv(auditRows), 'utf8');

    const diffSummary = {};
    for (const r of auditRows) diffSummary[r.diff.label] = (diffSummary[r.diff.label] || 0) + 1;
    console.log(
      `[Shadow Audit Done] HQ=${auditRows.length}, calls=${auditCallsUsed}/${auditLimit}, cached=${auditCacheHits}, pending=${auditPending}. Diffs: ${JSON.stringify(diffSummary)}`
    );
    return;
  }

  // 合併地方分會特約（1. Google Sheet／本機備援 CSV  2. 額外雲端硬碟「特約」投放資料夾）
  const sheetBranchVendors = (await loadBranchVendors()).map((v) => applySheetOverrideToBranchVendor(v, sheetOverrides));

  const extraAiCounters = { callsUsed: aiCallsUsed, cacheHits: aiCacheHits, skipped: aiSkippedCount };
  const rawExtraDriveVendors = useLocal
    ? []
    : (
        await loadExtraDriveVendors({
          driveApiKey,
          nvidiaApiKey,
          aiEnabled,
          textModels,
          visionModels,
          aiCache,
          aiCircuit,
          aiBudgetExceeded,
          aiCounters: extraAiCounters,
        })
      ).map((v) => applySheetOverrideToBranchVendor(v, sheetOverrides));

  aiCallsUsed = extraAiCounters.callsUsed;
  aiCacheHits = extraAiCounters.cacheHits;
  aiSkippedCount = extraAiCounters.skipped;

  // 去重合併（若同一分會＋同一店名已存在於 Sheet／基準清冊，避免重複上架）
  const existingBranchKeys = new Set(
    sheetBranchVendors.map((v) => `${normalizeTextForMatch(v.branchLabel)}|${normalizeTextForMatch(v.name)}`)
  );
  const extraDriveVendors = rawExtraDriveVendors.filter((v) => {
    const k = `${normalizeTextForMatch(v.branchLabel)}|${normalizeTextForMatch(v.name)}`;
    if (existingBranchKeys.has(k)) return false;
    existingBranchKeys.add(k);
    return true;
  });

  const branchVendors = [...sheetBranchVendors, ...extraDriveVendors];
  const allVendors = [...vendors, ...branchVendors];

  // OpenStreetMap Nominatim 免費自動門牌定位（geocode_cache.json 永久快取）
  const geoState = {
    enabled: !useLocal || forceGeocode,
    callsUsed: 0,
    resolved: 0,
    cacheHits: 0,
    lastCallAt: 0,
  };
  await autoGeocodeVendorLocations(allVendors, geocodeCache, geoState);

  // 嚴格排序：地區 > 分類 > 效期
  const now = new Date();
  const regionRank = (v) => {
    if (v.locationType === 'online') return 99;
    if (v.locationType === 'nationwide') return 98;
    const i = CITY_ORDER.indexOf(v.city);
    return i === -1 ? 90 : i;
  };
  allVendors.sort((a, b) => {
    const ra = regionRank(a);
    const rb = regionRank(b);
    if (ra !== rb) return ra - rb;

    const ca = CAT_ORDER[a.category] || 9;
    const cb = CAT_ORDER[b.category] || 9;
    if (ca !== cb) return ca - cb;

    const sa = computeExpiryStatus(a, now).tier;
    const sb = computeExpiryStatus(b, now).tier;
    if (sa !== sb) return sa - sb;

    if (a.expiryDate && b.expiryDate && a.expiryDate !== b.expiryDate) {
      return b.expiryDate.localeCompare(a.expiryDate);
    }
    return (a.name || '').localeCompare(b.name || '', 'zh-Hant');
  });

  const syncedAt = now.toISOString();
  const payload = {
    meta: {
      title: '臺鐵特約商店查詢',
      driveFolderId: DRIVE_ROOT_ID,
      extraDriveFolderIds: EXTRA_DRIVE_FOLDER_IDS,
      driveFolderUrl: `https://drive.google.com/drive/folders/${DRIVE_ROOT_ID}`,
      syncedAt,
      totalVendors: allVendors.length,
      driveVendors: vendors.length,
      branchVendors: branchVendors.length,
      extraDriveVendors: extraDriveVendors.length,
      driveDocuments: uniqueFiles.length,
      totalPins: allVendors.reduce((acc, v) => acc + v.locations.length, 0),
      taxId: '07524729',
    },
    vendors: allVendors,
  };

  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.writeFileSync(VENDORS_OUT_PATH, JSON.stringify(payload, null, 2), 'utf8');
  fs.writeFileSync(ALL_VENDORS_CSV_PATH, buildAllVendorsCsv(allVendors, now), 'utf8');

  const sortedCache = {};
  for (const k of Object.keys(aiCache).sort()) sortedCache[k] = aiCache[k];
  fs.writeFileSync(AI_CACHE_PATH, JSON.stringify(sortedCache, null, 2), 'utf8');

  const sortedGeoCache = {};
  for (const k of Object.keys(geocodeCache).sort()) sortedGeoCache[k] = geocodeCache[k];
  fs.writeFileSync(GEOCODE_CACHE_PATH, JSON.stringify(sortedGeoCache, null, 2), 'utf8');

  const prevLog = readJsonSafe(SYNC_LOG_PATH, []) || [];
  const logEntry = {
    syncedAt,
    mode: useLocal ? 'local-snapshot' : 'google-drive-api',
    totalVendors: allVendors.length,
    driveVendors: vendors.length,
    branchVendors: branchVendors.length,
    driveDocuments: uniqueFiles.length,
    overrideSheetRules: sheetOverrides.rows.length,
    aiCallsUsed,
    aiCacheHits,
    aiSkippedCount,
    geocodeCallsUsed: geoState.callsUsed,
    geocodeResolved: geoState.resolved,
    geocodeCacheHits: geoState.cacheHits,
  };
  fs.writeFileSync(SYNC_LOG_PATH, JSON.stringify([logEntry, ...prevLog].slice(0, 26), null, 2), 'utf8');

  console.log(
    `Synced ${allVendors.length} vendors (HQ: ${vendors.length} / ${uniqueFiles.length} docs + Branches: ${branchVendors.length}), total ${payload.meta.totalPins} map pins. AI: calls=${aiCallsUsed}, cached=${aiCacheHits}, skipped=${aiSkippedCount}. Geocode: calls=${geoState.callsUsed}, resolved=${geoState.resolved}, cached=${geoState.cacheHits}.`
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
