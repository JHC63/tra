/**
 * RailKit 調車EP盤 — 車站清單註冊表
 * ------------------------------------------------------------
 * 新增車站時只需：
 *   1. 在 shunting/stations/<台鐵站碼>-<小寫拼音>/ 放入 index.html、station-data.js、cad-overlay.js
 *   2. 在下方陣列新增一筆資料（建議依台鐵站碼由北到南排序）
 * 所有車站的切換選單與 shunting/index.html 總覽頁都會自動同步更新。
 */
(function (root) {
  root.SHUNTING_STATIONS = [
    {
      id: 'linnei',
      code: '3450',
      folder: '3450-linnei',
      name: '林內站',
      line: '縱貫線（南段）',
      turnouts: 21,
      northDir: '往北（二水方向）',
      southDir: '往南（斗六方向）',
      zones: ['有效長直顯', '林內路平交道', '石碴支線'],
    },
    {
      id: 'xinying',
      code: '4120',
      folder: '4120-xinying',
      name: '新營站',
      line: '縱貫線（南段）',
      turnouts: 42,
      northDir: '往北（後壁方向）',
      southDir: '往南（林鳳營方向）',
      zones: ['有效長直顯', '雙平交道警示'],
    },
    {
      id: 'yongkang',
      code: '4200',
      folder: '4200-yongkang',
      name: '永康站',
      line: '縱貫線（南段）',
      turnouts: 22,
      northDir: '往北（新市方向）',
      southDir: '往南（台南方向）',
      zones: ['有效長直顯', '四維路平交道', '停用支線虛線'],
    },
  ];
})(typeof window !== 'undefined' ? window : globalThis);
