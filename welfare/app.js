/**
 * 臺鐵特約商店查詢 - RailKit 整合版
 * 整合總部（公司／工會／職福會）＋地方分會（如嘉義分會）特約
 */

const CATEGORY_META = {
  全部: { icon: '', color: '#0f2a4a', label: '全部' },
  食: { icon: '🍽️', color: '#ea580c', label: '食' },
  衣: { icon: '🛍️', color: '#db2777', label: '衣' },
  住: { icon: '🏨', color: '#2563eb', label: '住' },
  行: { icon: '🚆', color: '#0d9488', label: '行' },
  育樂: { icon: '🎡', color: '#7c3aed', label: '育樂' },
  其他: { icon: '🏥', color: '#0284c7', label: '其他／醫療' },
};

const GRACE_DAYS = 45;
const TAIWAN_CENTER = [23.6978, 120.9605];
const TAIWAN_ZOOM = 7;

const state = {
  meta: null,
  vendors: [],
  mapAvailable: typeof window.L !== 'undefined',
  mapOpen: false,
  selectedId: null,
  userPos: null,
  filters: {
    query: '',
    category: '全部',
    city: '',
    showExpired: false,
  },
};

let map = null;
let markerCluster = null;
let userMarker = null;
const vendorMarkersMap = new Map();

const el = {
  searchInput: document.getElementById('searchInput'),
  clearSearchBtn: document.getElementById('clearSearchBtn'),
  citySelect: document.getElementById('citySelect'),
  categoryTabs: document.getElementById('categoryTabs'),
  showExpiredToggle: document.getElementById('showExpiredToggle'),
  shownCount: document.getElementById('shownCount'),
  expiredCount: document.getElementById('expiredCount'),
  vendorList: document.getElementById('vendorList'),
  workspace: document.getElementById('workspace'),
  toggleMapBtn: document.getElementById('toggleMapBtn'),
  closeMapBtn: document.getElementById('closeMapBtn'),
  nearbyBtn: document.getElementById('nearbyBtn'),
  resetMapBtn: document.getElementById('resetMapBtn'),
  visiblePinCount: document.getElementById('visiblePinCount'),
  copyTaxBtn: document.getElementById('copyTaxBtn'),
  syncTimeText: document.getElementById('syncTimeText'),
  driveRootLink: document.getElementById('driveRootLink'),
  detailModal: document.getElementById('detailModal'),
  detailCat: document.getElementById('detailCat'),
  detailBranch: document.getElementById('detailBranch'),
  detailStatus: document.getElementById('detailStatus'),
  detailBody: document.getElementById('detailBody'),
  previewModal: document.getElementById('previewModal'),
  previewTitle: document.getElementById('previewTitle'),
  previewExternalLink: document.getElementById('previewExternalLink'),
  previewIframe: document.getElementById('previewIframe'),
  toast: document.getElementById('toast'),
};

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function showToast(msg) {
  el.toast.textContent = msg;
  el.toast.classList.remove('hidden');
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => el.toast.classList.add('hidden'), 2200);
}

function formatDate(iso) {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso.slice(0, 10);
  return `${d.getFullYear()}/${String(d.getMonth() + 1).padStart(2, '0')}/${String(d.getDate()).padStart(2, '0')}`;
}

function computeStatus(v) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  if (v.isPermanent && !v.expiryDate) {
    return { key: 'permanent', label: v.isAutoRenew ? '永久自動續約' : '永久有效', rank: 1 };
  }

  if (v.expiryDate) {
    const exp = new Date(`${v.expiryDate}T00:00:00`);
    const diff = Math.ceil((exp - today) / 86400000);
    if (diff < -GRACE_DAYS) {
      if (v.isPermanent || v.isAutoRenew) return { key: 'permanent', label: '自動續約有效', rank: 1 };
      return { key: 'expired', label: `已逾期（${v.expiryLabel}）`, rank: 4 };
    }
    if (diff < 0) {
      if (v.isPermanent || v.isAutoRenew) return { key: 'permanent', label: '自動續約有效', rank: 1 };
      return { key: 'grace', label: '剛到期・確認續約中', rank: 3 };
    }
    if (diff <= 30) {
      return { key: 'expiring', label: diff === 0 ? '今日到期' : `剩 ${diff} 天到期`, rank: 2 };
    }
    return { key: 'active', label: `至 ${v.expiryLabel.replace(' 止', '')}`, rank: 1 };
  }

  if (v.updatedAt) {
    const ageDays = (Date.now() - new Date(v.updatedAt).getTime()) / 86400000;
    if (ageDays > 540) return { key: 'grace', label: '檔案較舊・詳見原檔', rank: 3 };
  }
  return { key: 'active', label: '詳見原檔', rank: 1 };
}

function haversineKm(lat1, lng1, lat2, lng2) {
  const R = 6371;
  const rad = (d) => (d * Math.PI) / 180;
  const dLat = rad(lat2 - lat1);
  const dLng = rad(lng2 - lng1);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(rad(lat1)) * Math.cos(rad(lat2)) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

/* ==================== Map ==================== */
function ensureMapInitialized() {
  if (!state.mapAvailable || map) return;
  try {
    map = L.map('map', { center: TAIWAN_CENTER, zoom: TAIWAN_ZOOM });
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap',
      maxZoom: 19,
    }).addTo(map);
    markerCluster = typeof L.markerClusterGroup === 'function'
      ? L.markerClusterGroup({ showCoverageOnHover: false, maxClusterRadius: 44 })
      : L.layerGroup();
    map.addLayer(markerCluster);
  } catch {
    state.mapAvailable = false;
    el.toggleMapBtn.classList.add('hidden');
  }
}

function setMapOpen(open) {
  if (!state.mapAvailable) return;
  state.mapOpen = open;
  el.workspace.classList.toggle('mode-map', open);
  el.workspace.classList.toggle('mode-list', !open);
  el.toggleMapBtn.classList.toggle('active', open);
  el.toggleMapBtn.textContent = open ? '📋 返回清單' : '🗺️ 地圖模式';

  if (open) {
    ensureMapInitialized();
    renderMapMarkers(getFilteredVendors());
    setTimeout(() => map?.invalidateSize(), 100);
  }
}

function createPinIcon(category) {
  const meta = CATEGORY_META[category] || CATEGORY_META['其他'];
  return L.divIcon({
    className: 'tra-pin-wrap',
    html: `<div class="tra-pin" style="background:${meta.color}"><span>${meta.icon || '📍'}</span></div>`,
    iconSize: [28, 28],
    iconAnchor: [14, 28],
    popupAnchor: [0, -26],
  });
}

function buildPopupHtml(v, loc) {
  const navBtn = loc.approx
    ? ''
    : `<a class="btn" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${loc.label} ${loc.address || ''}`)}" target="_blank" rel="noopener noreferrer">🧭 導航</a>`;
  const pdfBtn = v.primaryUrl
    ? `<a class="btn btn-primary" href="${esc(v.primaryUrl)}" target="_blank" rel="noopener noreferrer">📄 查看 PDF</a>`
    : '';

  return `
    <div>
      ${v.branchLabel ? `<span class="branch-pill" style="margin-bottom:4px;">${esc(v.branchLabel)}</span>` : ''}
      <div class="popup-title">${esc(v.name)}</div>
      ${loc.label && loc.label !== v.name ? `<div style="font-size:12px;color:#1d4ed8;margin-bottom:4px;">${esc(loc.label)}</div>` : ''}
      <p class="popup-desc">${esc(v.highlight || v.summary)}</p>
      <div class="popup-addr">📍 ${esc(loc.address || loc.city)}${v.phone ? `<br/>📞 ${esc(v.phone)}` : ''}</div>
      <div class="popup-actions">${pdfBtn}${navBtn}</div>
    </div>
  `;
}

function renderMapMarkers(list) {
  if (!map || !markerCluster) return;
  markerCluster.clearLayers();
  vendorMarkersMap.clear();

  let count = 0;
  for (const v of list) {
    if (!v.locations?.length) continue;
    const entries = [];
    for (const loc of v.locations) {
      if (state.filters.city && state.filters.city !== '__ONLINE__' && v.locationType === 'multi' && loc.city !== state.filters.city) {
        continue;
      }
      const marker = L.marker([loc.lat, loc.lng], { icon: createPinIcon(v.category) });
      marker.bindPopup(buildPopupHtml(v, loc), { maxWidth: 280 });
      marker.on('click', () => {
        state.selectedId = v.id;
        highlightSelectedCard(true);
      });
      markerCluster.addLayer(marker);
      entries.push({ marker, loc });
      count++;
    }
    if (entries.length) vendorMarkersMap.set(v.id, entries);
  }
  el.visiblePinCount.textContent = String(count);
}

function focusOnMap(vendorId, branchIndex = 0) {
  if (!state.mapAvailable) return showToast('目前網路環境無法載入地圖');
  if (!state.mapOpen) setMapOpen(true);
  state.selectedId = vendorId;
  highlightSelectedCard(false);

  setTimeout(() => {
    const entries = vendorMarkersMap.get(vendorId);
    if (!entries?.length) return;
    const target = entries[branchIndex] || entries[0];
    map.invalidateSize();
    const zoom = target.loc.approx ? 11 : 15;
    if (typeof markerCluster.zoomToShowLayer === 'function') {
      markerCluster.zoomToShowLayer(target.marker, () => {
        map.setView(target.marker.getLatLng(), zoom, { animate: true });
        target.marker.openPopup();
      });
    } else {
      map.setView(target.marker.getLatLng(), zoom, { animate: true });
      target.marker.openPopup();
    }
  }, 140);
}

function highlightSelectedCard(scroll) {
  document.querySelectorAll('.card.selected').forEach((n) => n.classList.remove('selected'));
  if (!state.selectedId) return;
  const card = el.vendorList.querySelector(`.card[data-id="${CSS.escape(state.selectedId)}"]`);
  if (card) {
    card.classList.add('selected');
    if (scroll) card.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }
}

const CITY_ORDER = [
  '基隆市', '台北市', '新北市', '桃園市', '新竹市', '新竹縣', '苗栗縣',
  '台中市', '彰化縣', '南投縣', '雲林縣', '嘉義市', '嘉義縣',
  '台南市', '高雄市', '屏東縣', '宜蘭縣', '花蓮縣', '台東縣',
  '澎湖縣', '金門縣', '連江縣', '多縣市', '全台', '線上／全台',
];
const CAT_ORDER = { 食: 1, 衣: 2, 住: 3, 行: 4, 育樂: 5, 其他: 6 };

function getRegionRank(v, selectedCity) {
  if (selectedCity && selectedCity !== '__ONLINE__') {
    const exactInCity =
      v.city === selectedCity ||
      (v.locations || []).some((l) => l.city === selectedCity);
    if (exactInCity && (v.locationType === 'exact' || v.locationType === 'multi')) return 0;
    if (exactInCity) return 1;
    if (v.locationType === 'nationwide') return 2;
    return 3;
  }
  if (v.locationType === 'online') return 99;
  if (v.locationType === 'nationwide') return 98;
  const idx = CITY_ORDER.indexOf(v.city);
  return idx === -1 ? 90 : idx;
}

function getExpirySortScore(v) {
  // 數值越小排越前：永久(0) > 有效中(1) > 即將到期(2) > 剛到期緩衝(3) > 已逾期(4)
  const key = v._status.key;
  const tier =
    key === 'permanent' ? 0 :
    key === 'active' ? 1 :
    key === 'expiring' ? 2 :
    key === 'grace' ? 3 : 4;
  return tier;
}

/* ==================== Filtering & Rendering ==================== */
function getFilteredVendors({ ignoreCategory = false } = {}) {
  const { query, category, city, showExpired } = state.filters;
  const q = query.trim().toLowerCase();

  let list = state.vendors.filter((v) => {
    if (!showExpired && v._status.key === 'expired') return false;
    if (!ignoreCategory && category !== '全部' && v.category !== category) return false;
    if (city) {
      if (city === '__ONLINE__') {
        if (v.locationType !== 'online' && v.locationType !== 'nationwide') return false;
      } else {
        const match = v.city === city || v.locations.some((l) => l.city === city) || v.locationType === 'nationwide';
        if (!match) return false;
      }
    }
    if (q && !v._searchBlob.includes(q)) return false;
    return true;
  });

  // 內容頁排序：地區 > 分類 > 效期
  list = [...list].sort((a, b) => {
    if (state.userPos && state.mapOpen) return (a._dist ?? 99999) - (b._dist ?? 99999);

    // 1. 地區（由北到南→東部→多縣市→全台連鎖→線上／全台）
    const ra = getRegionRank(a, city);
    const rb = getRegionRank(b, city);
    if (ra !== rb) return ra - rb;

    // 2. 分類（食 > 衣 > 住 > 行 > 育樂 > 其他）
    const ca = CAT_ORDER[a.category] || 9;
    const cb = CAT_ORDER[b.category] || 9;
    if (ca !== cb) return ca - cb;

    // 3. 效期（永久 > 有效中 > 即將到期 > 剛到期緩衝 > 已逾期；同層級效期越長越前）
    const ea = getExpirySortScore(a);
    const eb = getExpirySortScore(b);
    if (ea !== eb) return ea - eb;
    if (a.expiryDate && b.expiryDate && a.expiryDate !== b.expiryDate) {
      return b.expiryDate.localeCompare(a.expiryDate);
    }
    return (a.name || '').localeCompare(b.name || '', 'zh-Hant');
  });

  return list;
}

function renderCategoryTabs() {
  const base = getFilteredVendors({ ignoreCategory: true });
  const counts = { 全部: base.length };
  for (const v of base) counts[v.category] = (counts[v.category] || 0) + 1;

  el.categoryTabs.innerHTML = Object.entries(CATEGORY_META)
    .map(([key, meta]) => {
      const active = state.filters.category === key ? 'active' : '';
      return `
        <button class="cat-tab ${active}" data-cat="${key}" type="button" role="tab">
          ${meta.icon ? `<span>${meta.icon}</span>` : ''}
          <span>${meta.label}</span>
          <span class="cnt">${counts[key] || 0}</span>
        </button>
      `;
    })
    .join('');
}

function renderList(list) {
  el.shownCount.textContent = String(list.length);
  if (list.length === 0) {
    el.vendorList.innerHTML = `<div class="empty-state">找不到符合條件的特約商店，試試其他關鍵字或切換「全部地區」。</div>`;
    return;
  }

  el.vendorList.innerHTML = list
    .map((v) => {
      const cat = CATEGORY_META[v.category] || CATEGORY_META['其他'];
      const st = v._status;
      const locText =
        v.locationType === 'multi'
          ? `📍 ${v.locations.length} 處據點`
          : v.locationType === 'exact'
          ? `📍 ${v.city}`
          : v.locationType === 'nationwide'
          ? '🌐 全台連鎖'
          : '💻 線上／全台';

      const desc = v.highlight ? `${v.highlight}。${v.summary}` : v.summary;
      const docLabel = v.documents[0]?.fileType === 'image' ? '🖼️ 查看 DM' : '📄 查看 PDF';
      const extraDocs = v.documents.length > 1 ? `<button class="btn" data-act="detail" data-id="${esc(v.id)}" type="button">+${v.documents.length - 1} 份</button>` : '';
      const mapBtn = state.mapAvailable && v.locations.length > 0
        ? `<button class="btn btn-icon" data-act="map" data-id="${esc(v.id)}" type="button" title="在地圖上查看位置">📍</button>`
        : '';
      const primaryBtn = v.primaryUrl
        ? `<a class="btn btn-primary" href="${esc(v.primaryUrl)}" target="_blank" rel="noopener noreferrer" data-act="stop">${docLabel}</a>`
        : `<button class="btn btn-primary" data-act="detail" data-id="${esc(v.id)}" type="button">查看詳情</button>`;

      return `
        <article class="card ${state.selectedId === v.id ? 'selected' : ''} ${st.key === 'expired' ? 'is-expired' : ''}" data-id="${esc(v.id)}">
          <div class="card-head">
            <div class="head-left">
              <span class="pill" style="background:${cat.color}">${cat.icon} ${esc(v.category)}</span>
              ${v.branchLabel ? `<span class="branch-pill">${esc(v.branchLabel)}</span>` : ''}
            </div>
            <span class="status-pill st-${st.key}">${esc(st.label)}</span>
          </div>
          <h2 class="card-name">${esc(v.name)}</h2>
          <p class="card-desc">${esc(desc)}</p>
          <div class="card-foot">
            <span class="card-loc">${esc(locText)}${v._dist != null && state.mapOpen ? ` · ${v._dist.toFixed(1)}km` : ''}</span>
            <div class="card-btns">
              ${mapBtn}
              ${extraDocs}
              ${primaryBtn}
            </div>
          </div>
        </article>
      `;
    })
    .join('');
}

function renderAll() {
  renderCategoryTabs();
  const list = getFilteredVendors();
  renderList(list);
  if (state.mapOpen) renderMapMarkers(list);
}

/* ==================== Modals ==================== */
function openDetail(vendorId) {
  const v = state.vendors.find((x) => x.id === vendorId);
  if (!v) return;
  const cat = CATEGORY_META[v.category] || CATEGORY_META['其他'];

  el.detailCat.textContent = `${cat.icon} ${v.category}`;
  el.detailCat.style.background = cat.color;
  if (v.branchLabel) {
    el.detailBranch.textContent = v.branchLabel;
    el.detailBranch.classList.remove('hidden');
  } else {
    el.detailBranch.classList.add('hidden');
  }
  el.detailStatus.textContent = v._status.label;
  el.detailStatus.className = `status-pill st-${v._status.key}`;

  const docsHtml = v.documents.length
    ? `
      <div>
        <div class="section-label">📄 特約原檔（共 ${v.documents.length} 份）</div>
        <div class="item-list">
          ${v.documents
            .map(
              (d) => `
            <div class="item-row">
              <div>
                <div class="item-title">${esc(d.title)}</div>
                <div class="item-sub">${d.expiryLabel ? `效期：${esc(d.expiryLabel)} · ` : ''}更新於 ${formatDate(d.modifiedTime)}</div>
              </div>
              <div class="item-actions">
                <button class="btn" data-preview="${esc(d.previewUrl)}" data-view="${esc(d.viewUrl)}" data-title="${esc(d.title)}" type="button">預覽</button>
                <a class="btn btn-primary" href="${esc(d.viewUrl)}" target="_blank" rel="noopener noreferrer">開啟原檔</a>
              </div>
            </div>
          `
            )
            .join('')}
        </div>
      </div>
    `
    : '';

  const locHtml = v.locations.length
    ? `
      <div>
        <div class="section-label">📍 據點位置（${v.locations.length}）</div>
        <div class="item-list">
          ${v.locations
            .map(
              (loc, idx) => `
            <div class="item-row">
              <div>
                <div class="item-title">${esc(loc.label)}</div>
                <div class="item-sub">${esc(loc.address || loc.city)}</div>
              </div>
              <div class="item-actions">
                ${state.mapAvailable ? `<button class="btn" data-jump-map="${esc(v.id)}" data-idx="${idx}" type="button">地圖</button>` : ''}
                ${loc.approx ? '' : `<a class="btn" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${loc.label} ${loc.address || ''}`)}" target="_blank" rel="noopener noreferrer">導航</a>`}
              </div>
            </div>
          `
            )
            .join('')}
        </div>
      </div>
    `
    : '';

  el.detailBody.innerHTML = `
    <h2 class="detail-title" id="detailTitle">${esc(v.name)}</h2>
    <p class="detail-desc">${esc(v.highlight ? `${v.highlight}。${v.summary}` : v.summary)}</p>
    <div class="detail-meta-line">
      來源：${esc(v.sources.join('、'))} · 效期：${esc(v.expiryLabel)}${v.phone ? ` · 電話：<a href="tel:${esc(v.phone.split('/')[0].trim())}" style="color:var(--navy);">${esc(v.phone)}</a>` : ''}
    </div>
    ${docsHtml}
    ${locHtml}
  `;

  el.detailBody.querySelectorAll('[data-preview]').forEach((b) => {
    b.addEventListener('click', () => {
      el.previewTitle.textContent = b.getAttribute('data-title');
      el.previewExternalLink.href = b.getAttribute('data-view');
      el.previewIframe.src = b.getAttribute('data-preview');
      el.previewModal.classList.remove('hidden');
    });
  });

  el.detailBody.querySelectorAll('[data-jump-map]').forEach((b) => {
    b.addEventListener('click', () => {
      closeModal('detailModal');
      focusOnMap(b.getAttribute('data-jump-map'), Number(b.getAttribute('data-idx') || 0));
    });
  });

  el.detailModal.classList.remove('hidden');
}

function closeModal(id) {
  const m = document.getElementById(id);
  if (!m) return;
  m.classList.add('hidden');
  if (id === 'previewModal') el.previewIframe.src = 'about:blank';
}

/* ==================== Setup ==================== */
function populateCities() {
  const set = new Set();
  for (const v of state.vendors) {
    if (v.city && !['全台', '線上／全台', '多縣市'].includes(v.city)) set.add(v.city);
    for (const l of v.locations || []) if (l.city) set.add(l.city);
  }
  const order = ['台北市','新北市','基隆市','桃園市','新竹市','新竹縣','苗栗縣','台中市','彰化縣','南投縣','雲林縣','嘉義市','嘉義縣','台南市','高雄市','屏東縣','宜蘭縣','花蓮縣','台東縣'];
  const sorted = [...set].sort((a, b) => (order.indexOf(a) === -1 ? 99 : order.indexOf(a)) - (order.indexOf(b) === -1 ? 99 : order.indexOf(b)));
  el.citySelect.innerHTML = [
    `<option value="">全部地區</option>`,
    ...sorted.map((c) => `<option value="${esc(c)}">${esc(c)}</option>`),
    `<option value="__ONLINE__">🌐 線上／全台通用</option>`,
  ].join('');
}

function bindEvents() {
  let t = null;
  el.searchInput.addEventListener('input', () => {
    el.clearSearchBtn.classList.toggle('hidden', !el.searchInput.value);
    clearTimeout(t);
    t = setTimeout(() => {
      state.filters.query = el.searchInput.value;
      renderAll();
    }, 100);
  });

  el.clearSearchBtn.addEventListener('click', () => {
    el.searchInput.value = '';
    el.clearSearchBtn.classList.add('hidden');
    state.filters.query = '';
    renderAll();
  });

  el.citySelect.addEventListener('change', () => {
    state.filters.city = el.citySelect.value;
    renderAll();
    if (state.mapOpen && map && markerCluster?.getBounds?.().isValid()) {
      map.fitBounds(markerCluster.getBounds().pad(0.12), { maxZoom: 14 });
    }
  });

  el.categoryTabs.addEventListener('click', (e) => {
    const btn = e.target.closest('.cat-tab');
    if (!btn) return;
    state.filters.category = btn.getAttribute('data-cat');
    renderAll();
  });

  el.showExpiredToggle.addEventListener('change', () => {
    state.filters.showExpired = el.showExpiredToggle.checked;
    renderAll();
  });

  el.vendorList.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-act]');
    if (btn) {
      const act = btn.getAttribute('data-act');
      if (act === 'stop') return;
      e.stopPropagation();
      const id = btn.getAttribute('data-id');
      if (act === 'map') focusOnMap(id);
      if (act === 'detail') openDetail(id);
      return;
    }
    const card = e.target.closest('.card');
    if (card) openDetail(card.getAttribute('data-id'));
  });

  el.toggleMapBtn.addEventListener('click', () => setMapOpen(!state.mapOpen));
  el.closeMapBtn.addEventListener('click', () => setMapOpen(false));
  el.resetMapBtn.addEventListener('click', () => map?.setView(TAIWAN_CENTER, TAIWAN_ZOOM, { animate: true }));

  el.nearbyBtn.addEventListener('click', () => {
    if (!navigator.geolocation) return showToast('此瀏覽器不支援定位');
    showToast('取得位置中…');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        state.userPos = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        for (const v of state.vendors) {
          v._dist = v.locations?.length
            ? Math.min(...v.locations.map((l) => haversineKm(state.userPos.lat, state.userPos.lng, l.lat, l.lng)))
            : null;
        }
        if (userMarker) map.removeLayer(userMarker);
        userMarker = L.circleMarker([state.userPos.lat, state.userPos.lng], {
          radius: 8, color: '#fff', weight: 3, fillColor: '#2563eb', fillOpacity: 1,
        }).addTo(map).bindPopup('您目前的位置');
        map.setView([state.userPos.lat, state.userPos.lng], 13, { animate: true });
        renderAll();
        showToast('已定位您附近特約');
      },
      () => showToast('未取得定位權限')
    );
  });

  el.copyTaxBtn.addEventListener('click', async () => {
    const tax = state.meta?.taxId || '07524729';
    try { await navigator.clipboard.writeText(tax); } catch {}
    showToast(`已複製臺鐵統編：${tax}`);
  });

  document.querySelectorAll('[data-close]').forEach((b) =>
    b.addEventListener('click', () => closeModal(b.getAttribute('data-close')))
  );
  [el.detailModal, el.previewModal].forEach((m) =>
    m.addEventListener('click', (e) => { if (e.target === m) closeModal(m.id); })
  );
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { closeModal('previewModal'); closeModal('detailModal'); }
  });
}

async function bootstrap() {
  if (!state.mapAvailable) el.toggleMapBtn.classList.add('hidden');
  bindEvents();

  try {
    const res = await fetch('./data/vendors.json', { cache: 'no-cache' });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const payload = await res.json();
    state.meta = payload.meta;
    state.vendors = (payload.vendors || []).map((v) => ({
      ...v,
      _status: computeStatus(v),
      _dist: null,
      _searchBlob: [
        v.name, v.code, v.category, v.city, v.highlight, v.summary, v.branchLabel, v.phone,
        ...(v.sources || []),
        ...(v.locations || []).map((l) => `${l.label} ${l.city} ${l.address}`),
        ...(v.documents || []).map((d) => d.rawName),
      ].filter(Boolean).join(' ').toLowerCase(),
    }));

    const expiredTotal = state.vendors.filter((v) => v._status.key === 'expired').length;
    el.expiredCount.textContent = String(expiredTotal);
    el.syncTimeText.textContent = formatDate(state.meta?.syncedAt);
    if (state.meta?.driveFolderUrl) el.driveRootLink.href = state.meta.driveFolderUrl;

    populateCities();
    renderAll();
  } catch (err) {
    el.vendorList.innerHTML = `<div class="empty-state">資料載入失敗（${esc(err.message)}）</div>`;
  }
}

bootstrap();
