#!/usr/bin/env node
/**
 * 臺鐵特約商店「零人工維護」雙來源自動同步腳本
 *
 * 來源 1：臺鐵總部公開 Google Drive（GOOGLE_DRIVE_API_KEY 或 --from-local）
 * 來源 2（方案 A）：地方分會 Google Sheet（BRANCH_SHEET_CSV_URLS，以逗號分隔多個分頁 CSV 匯出網址）
 *                   ※ 若尚未設定 Google Sheet 網址，自動讀取 welfare/data/branches/*.csv 作為預設來源
 *
 * 輸出：welfare/data/vendors.json 與 welfare/data/sync_log.json
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const WELFARE_DIR = path.resolve(__dirname, '..');
const DATA_DIR = path.join(WELFARE_DIR, 'data');
const BRANCHES_DIR = path.join(DATA_DIR, 'branches');

const DRIVE_ROOT_ID = process.env.DRIVE_FOLDER_ID || '16w_dDT7gbMbWUOujBpZAFi6XM1PygcIz';
const OVERRIDES_PATH = path.join(DATA_DIR, 'vendor_overrides.json');
const VENDORS_OUT_PATH = path.join(DATA_DIR, 'vendors.json');
const SYNC_LOG_PATH = path.join(DATA_DIR, 'sync_log.json');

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

const AUTO_GEO_RULES = [
  { re: /台北|臺北|北車|京站|西門|南港|北投|大安|萬華|信義|中山|敦南|華山/, city: '台北市', lat: 25.0478, lng: 121.5170 },
  { re: /新北|板橋|樹林|鶯歌|淡水|烏來|三重|新莊|中和|永和|新店/, city: '新北市', lat: 25.0120, lng: 121.4657 },
  { re: /基隆|海科館/, city: '基隆市', lat: 25.1276, lng: 121.7392 },
  { re: /桃園|中壢|龍潭|大園|青埔|林口/, city: '桃園市', lat: 24.9936, lng: 121.3010 },
  { re: /新竹市|竹科/, city: '新竹市', lat: 24.8017, lng: 120.9718 },
  { re: /新竹|尖石|內灣|關西|北埔|竹北/, city: '新竹縣', lat: 24.8268, lng: 121.0129 },
  { re: /苗栗|頭份|竹南|苑裡|三義|泰安|南庄/, city: '苗栗縣', lat: 24.5602, lng: 120.8214 },
  { re: /台中|臺中|烏日|大肚|大雅|文心|朝馬|逢甲|勤美|豐原|谷關/, city: '台中市', lat: 24.1477, lng: 120.6736 },
  { re: /彰化|員林|大村|鹿港/, city: '彰化縣', lat: 24.0518, lng: 120.5161 },
  { re: /南投|日月潭|溪頭|埔里|杉林溪|車埕|清境|魚池|鹿谷/, city: '南投縣', lat: 23.9157, lng: 120.6844 },
  { re: /雲林|虎尾|斗六|劍湖山/, city: '雲林縣', lat: 23.7092, lng: 120.4313 },
  { re: /嘉義縣|朴子|民雄|太保|阿里山/, city: '嘉義縣', lat: 23.4589, lng: 120.2929 },
  { re: /嘉義/, city: '嘉義市', lat: 23.4801, lng: 120.4491 },
  { re: /台南|臺南|永康|安定|安平|麻豆|關子嶺/, city: '台南市', lat: 22.9999, lng: 120.2269 },
  { re: /高雄|左營|五福|鹽埕|駁二|草衙|義大|旗津|新興/, city: '高雄市', lat: 22.6273, lng: 120.3014 },
  { re: /屏東|墾丁|恆春|滿州|東港|小琉球/, city: '屏東縣', lat: 22.6762, lng: 120.4929 },
  { re: /宜蘭|礁溪|羅東|蘇澳|頭城|烏石|五結|冬山/, city: '宜蘭縣', lat: 24.7570, lng: 121.7530 },
  { re: /花蓮|太魯閣|光復|壽豐|瑞穗|玉里/, city: '花蓮縣', lat: 23.9872, lng: 121.6015 },
  { re: /台東|臺東|知本|池上|關山|鹿野/, city: '台東縣', lat: 22.7583, lng: 121.1444 },
  { re: /澎湖|馬公/, city: '澎湖縣', lat: 23.5712, lng: 119.5793 },
  { re: /金門/, city: '金門縣', lat: 24.4493, lng: 118.3767 },
];

function readJsonSafe(filePath, fallback = null) {
  if (!fs.existsSync(filePath)) return fallback;
  const buf = fs.readFileSync(filePath);
  const txt =
    buf.length >= 2 && buf[0] === 0xff && buf[1] === 0xfe
      ? buf.slice(2).toString('utf16le')
      : buf.toString('utf8').replace(/^\uFEFF/, '');
  return JSON.parse(txt);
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

function stripExtensions(filename) {
  let s = filename.trim();
  s = s.replace(/(\.(pdf|jpg|jpeg|png|mp4|doc|docx|xlsx))+$/gi, '');
  s = s.replace(/[-.\s]+$/g, '');
  s = s.replace(/(pdf|jpg|jpeg|png)+[-.\s]*$/gi, '').trim();
  return s;
}

function formatIsoDate(y, mo, d) {
  const maxDay = new Date(y, mo, 0).getDate();
  const safeDay = Math.min(d, maxDay);
  return `${y}-${String(mo).padStart(2, '0')}-${String(safeDay).padStart(2, '0')}`;
}

function parseExpiryFromName(name) {
  const result = {
    isPermanent: /永久|自動續約|持續中|不續約為止|無限定期限/.test(name),
    isAutoRenew: /自動續約|永久續約|續約|不續約為止/.test(name),
    expiryDate: null,
    expiryLabel: null,
  };

  let normalized = name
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
  if (defaultCategory !== '其他' || file.folderName.startsWith('Z-')) return defaultCategory;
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
  if (/好市多/.test(n) && category === '衣') return 'CODE:Z014';

  return `PROMO:${cleanName.slice(0, 20)}`;
}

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
        item = { ...rawItem, id: rawItem.shortcutDetails.targetId, mimeType: rawItem.shortcutDetails.targetMimeType || rawItem.mimeType };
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

/**
 * 方案 A：載入地方分會特約資料（優先抓取 BRANCH_SHEET_CSV_URLS 中的 Google Sheet，未設定則讀取 data/branches/*.csv）
 */
async function loadBranchVendors() {
  const sheetUrlsEnv = (process.env.BRANCH_SHEET_CSV_URLS || '').trim();
  const csvSources = [];

  if (sheetUrlsEnv) {
    const urls = sheetUrlsEnv.split(/[\n,]+/).map((u) => u.trim()).filter(Boolean);
    for (const url of urls) {
      try {
        const res = await fetch(url);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const text = await res.text();
        csvSources.push({ origin: url, rows: parseCsv(text) });
        console.log(`[Branch Sheet] Loaded ${url}`);
      } catch (err) {
        console.warn(`[Branch Sheet warning] 無法讀取 ${url}: ${err.message}`);
      }
    }
  }

  // 若未設定 Google Sheet 或所有遠端 Sheet 失敗，自動備援讀取本機 data/branches/*.csv
  if (csvSources.length === 0 && fs.existsSync(BRANCHES_DIR)) {
    const files = fs.readdirSync(BRANCHES_DIR).filter((f) => f.endsWith('.csv')).sort();
    for (const f of files) {
      const text = fs.readFileSync(path.join(BRANCHES_DIR, f), 'utf8');
      csvSources.push({ origin: f, rows: parseCsv(text) });
    }
  }

  const branchVendors = [];
  const validCats = new Set(['食', '衣', '住', '行', '育樂', '其他']);

  for (const src of csvSources) {
    src.rows.forEach((r, idx) => {
      const name = r['商店名稱'] || r['特約商店'] || r['名稱'];
      if (!name) return;

      const branchName = r['分會名稱'] || '地方分會';
      const code = r['編號'] || `BR${String(idx + 1).padStart(2, '0')}`;
      const rawCat = r['類別'] || '其他';
      const category = validCats.has(rawCat)
        ? rawCat
        : /餐|食|咖啡|飲|烘焙|甜點/.test(rawCat) ? '食'
        : /住|旅|宿/.test(rawCat) ? '住'
        : /育|樂|草莓|遊/.test(rawCat) ? '育樂'
        : /行|車|3C|通訊/.test(rawCat) ? '行'
        : /衣|鏡|鞋|服/.test(rawCat) ? '衣'
        : '其他';

      const summary = r['優惠內容'] || `${branchName}特約優惠，請出示員工識別證。`;
      const cityCol = r['縣市'] || '';
      const addrCol = (r['地址'] || '').replace(/^—$/, '').trim();
      const phone = (r['電話'] || '').replace(/^—$/, '').trim() || null;
      const expiryRaw = r['到期日'] || '永久';
      const exp = parseExpiryFromName(expiryRaw);
      const docUrl = r['原檔網址'] || r['PDF網址'] || '';

      // 解析座標欄位（支援單店 "23.47,120.44" 或多分店 "23.48,120.45|23.47,120.44"）
      const coordCol = (r['座標'] || '').trim();
      const addrParts = addrCol.split(/[｜|]/).map((s) => s.trim()).filter(Boolean);
      const coordParts = coordCol ? coordCol.split('|').map((s) => s.trim()).filter(Boolean) : [];

      let locations = [];
      let locationType = 'online';
      let city = cityCol || '線上／全台';

      if (coordParts.length > 0) {
        locations = coordParts
          .map((cp, i) => {
            const [lat, lng] = cp.split(',').map((n) => Number(n.trim()));
            if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
            const partAddr = addrParts[i] || addrCol;
            const inferredCity =
              cityCol && cityCol !== '全台'
                ? cityCol
                : (AUTO_GEO_RULES.find((rule) => rule.re.test(partAddr))?.city || '嘉義市');
            const labelMatch = partAddr.match(/^([^：:]+)[：:](.+)$/);
            return {
              label: labelMatch ? `${name.split('（')[0]} ${labelMatch[1]}` : name,
              city: inferredCity,
              address: labelMatch ? labelMatch[2].trim() : partAddr,
              lat,
              lng,
            };
          })
          .filter(Boolean);

        locationType = cityCol === '全台' ? 'nationwide' : locations.length > 1 ? 'multi' : 'exact';
      } else if (cityCol === '全台' || /全省|全台/.test(addrCol)) {
        locationType = 'nationwide';
        city = '全台';
      } else if (addrCol || cityCol) {
        const auto = inferLocationFromText(name, `${cityCol} ${addrCol}`);
        locations = auto.locations;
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

      branchVendors.push({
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
        documents: docs,
      });
    });
  }

  return branchVendors;
}

async function main() {
  const useLocal = process.argv.includes('--from-local');
  const overrides = readJsonSafe(OVERRIDES_PATH, {}) || {};
  const prevData = readJsonSafe(VENDORS_OUT_PATH, null);

  let rawFiles = [];
  if (useLocal) {
    for (const cfg of LOCAL_SNAPSHOT_MAP) {
      const p = path.join(DATA_DIR, cfg.file);
      if (!fs.existsSync(p)) continue;
      const arr = readJsonSafe(p, []);
      for (const item of arr) {
        if (item.mimeType === 'application/vnd.google-apps.folder') continue;
        rawFiles.push({ ...item, source: cfg.source, category: cfg.category, folderName: cfg.folderName, parentCode: cfg.parentCode || null });
      }
    }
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

  const vendors = [];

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
    const catList = [...g.categories];
    const primaryCategory =
      override.category ||
      (g.code?.startsWith('A') ? '食' :
       g.code?.startsWith('B') ? '衣' :
       g.code?.startsWith('C') ? '住' :
       g.code?.startsWith('D') ? '行' :
       g.code?.startsWith('E') ? '育樂' :
       g.code?.startsWith('Z') ? '其他' :
       catList.find((c) => c !== '其他') || catList[0] || '其他');

    const baseName = override.name || extractCleanName(primaryDoc.rawName) || groupKey.replace(/^(CODE|PROMO):/, '');

    const expiryInfo = {
      isPermanent: override.isPermanent ?? Boolean(permanentDoc),
      isAutoRenew: override.isAutoRenew ?? sortedDocs.some((d) => d.isAutoRenew),
      expiryDate: override.expiryDate ?? (latestExpiryDoc ? latestExpiryDoc.expiryDate : null),
      expiryLabel: override.expiryLabel ?? null,
    };
    if (!expiryInfo.expiryLabel) {
      if (expiryInfo.isPermanent && expiryInfo.expiryDate) {
        const [y, mo, d] = expiryInfo.expiryDate.split('-').map(Number);
        expiryInfo.expiryLabel = `${y - 1911}.${String(mo).padStart(2, '0')}.${String(d).padStart(2, '0')} 止（自動續約）`;
      } else if (expiryInfo.isPermanent) {
        expiryInfo.expiryLabel = expiryInfo.isAutoRenew ? '永久自動續約' : '永久有效';
      } else if (expiryInfo.expiryDate) {
        const [y, mo, d] = expiryInfo.expiryDate.split('-').map(Number);
        expiryInfo.expiryLabel = `${y - 1911}.${String(mo).padStart(2, '0')}.${String(d).padStart(2, '0')} 止`;
      } else {
        expiryInfo.expiryLabel = '詳見原檔';
      }
    }

    let locations, locationType, city;
    if (Array.isArray(override.locations) || override.locationType) {
      locations = Array.isArray(override.locations) ? override.locations : [];
      locationType = override.locationType || (locations.length > 1 ? 'multi' : locations.length === 1 ? 'exact' : 'online');
      city = override.city || (locations[0]?.city ?? (locationType === 'nationwide' ? '全台' : '線上／全台'));
    } else {
      const autoGeo = inferLocationFromText(baseName, [baseName, ...sortedDocs.map((d) => d.rawName)].join(' '));
      locations = autoGeo.locations;
      locationType = autoGeo.locationType;
      city = autoGeo.city;
    }

    const latestModified = sortedDocs.map((d) => d.modifiedTime).filter(Boolean).sort().pop() || null;
    const summary = override.summary || buildDefaultSummary(baseName, primaryCategory, sortedDocs);

    vendors.push({
      id: groupKey,
      code: g.code || null,
      name: baseName,
      category: primaryCategory,
      sources: [...g.sources],
      branchLabel: null,
      summary,
      highlight: override.highlight || null,
      city,
      locationType,
      locations,
      phone: override.phone || null,
      isPermanent: expiryInfo.isPermanent,
      isAutoRenew: expiryInfo.isAutoRenew,
      expiryDate: expiryInfo.expiryDate,
      expiryLabel: expiryInfo.expiryLabel,
      updatedAt: latestModified,
      primaryUrl: primaryDoc.viewUrl,
      primaryPreviewUrl: primaryDoc.previewUrl,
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
    });
  }

  // 合併地方分會特約（方案 A Google Sheet 或本機 CSV）
  const branchVendors = await loadBranchVendors();
  const allVendors = [...vendors, ...branchVendors];

  const cityOrder = [
    '基隆市', '台北市', '新北市', '桃園市', '新竹市', '新竹縣', '苗栗縣',
    '台中市', '彰化縣', '南投縣', '雲林縣', '嘉義市', '嘉義縣',
    '台南市', '高雄市', '屏東縣', '宜蘭縣', '花蓮縣', '台東縣',
    '澎湖縣', '金門縣', '連江縣', '多縣市', '全台', '線上／全台',
  ];
  const catOrder = { 食: 1, 衣: 2, 住: 3, 行: 4, 育樂: 5, 其他: 6 };
  const regionRank = (v) => {
    if (v.locationType === 'online') return 99;
    if (v.locationType === 'nationwide') return 98;
    const i = cityOrder.indexOf(v.city);
    return i === -1 ? 90 : i;
  };
  allVendors.sort((a, b) => {
    const ra = regionRank(a);
    const rb = regionRank(b);
    if (ra !== rb) return ra - rb;
    const ca = catOrder[a.category] || 9;
    const cb = catOrder[b.category] || 9;
    if (ca !== cb) return ca - cb;
    const pa = a.isPermanent ? 0 : 1;
    const pb = b.isPermanent ? 0 : 1;
    if (pa !== pb) return pa - pb;
    if (a.expiryDate && b.expiryDate && a.expiryDate !== b.expiryDate) {
      return b.expiryDate.localeCompare(a.expiryDate);
    }
    return (a.name || '').localeCompare(b.name || '', 'zh-Hant');
  });

  const syncedAt = new Date().toISOString();
  const payload = {
    meta: {
      title: '臺鐵特約商店查詢',
      driveFolderId: DRIVE_ROOT_ID,
      driveFolderUrl: `https://drive.google.com/drive/folders/${DRIVE_ROOT_ID}`,
      syncedAt,
      totalVendors: allVendors.length,
      driveVendors: vendors.length,
      branchVendors: branchVendors.length,
      driveDocuments: uniqueFiles.length,
      totalPins: allVendors.reduce((acc, v) => acc + v.locations.length, 0),
      taxId: '07524729',
    },
    vendors: allVendors,
  };

  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.writeFileSync(VENDORS_OUT_PATH, JSON.stringify(payload, null, 2), 'utf8');

  const prevLog = readJsonSafe(SYNC_LOG_PATH, []) || [];
  const logEntry = {
    syncedAt,
    mode: useLocal ? 'local-snapshot' : 'google-drive-api',
    totalVendors: allVendors.length,
    driveVendors: vendors.length,
    branchVendors: branchVendors.length,
    driveDocuments: uniqueFiles.length,
  };
  fs.writeFileSync(SYNC_LOG_PATH, JSON.stringify([logEntry, ...prevLog].slice(0, 26), null, 2), 'utf8');

  console.log(
    `Synced ${allVendors.length} vendors (HQ: ${vendors.length} / ${uniqueFiles.length} docs + Branches: ${branchVendors.length}), total ${payload.meta.totalPins} map pins.`
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
