/* ═══════════════════════════════════════════════════════════════
   MASKAR Core — State, Navigation, Utilities, Toast, Modals, i18n
   ═══════════════════════════════════════════════════════════════ */

// ── Global State ──
const APP = {
  products: [], orders: [], customers: [], expenses: [],
  materials: [], formulas: [], settings: {},
  currentPage: 'dashboard', lang: 'en',
  pageSize: 12, currentPages: {}
};

// ── i18n ──
const LABELS = {
  nav: {
    dashboard:  { en: 'Dashboard',   ar: 'لوحة التحكم', tr: 'Panel' },
    products:   { en: 'Products',    ar: 'المنتجات',    tr: 'Ürünler' },
    inventory:  { en: 'Inventory',   ar: 'المخزون',     tr: 'Envanter' },
    orders:     { en: 'Orders',      ar: 'الطلبات',     tr: 'Siparişler' },
    customers:  { en: 'Customers',   ar: 'العملاء',     tr: 'Müşteriler' },
    accounting: { en: 'Accounting',  ar: 'المحاسبة',    tr: 'Muhasebe' },
    calculator: { en: 'Calculator',  ar: 'الحاسبة',     tr: 'Hesap' },
    settings:   { en: 'Settings',    ar: 'الإعدادات',   tr: 'Ayarlar' },
  },
  common: {
    save:     { en: 'Save',    ar: 'حفظ',    tr: 'Kaydet' },
    cancel:   { en: 'Cancel',  ar: 'إلغاء',  tr: 'İptal' },
    delete:   { en: 'Delete',  ar: 'حذف',    tr: 'Sil' },
    edit:     { en: 'Edit',    ar: 'تعديل',  tr: 'Düzenle' },
    add:      { en: 'Add',     ar: 'إضافة',  tr: 'Ekle' },
    search:   { en: 'Search...', ar: 'بحث...', tr: 'Ara...' },
    noData:   { en: 'No data found', ar: 'لا توجد بيانات', tr: 'Veri bulunamadı' },
    confirm:  { en: 'Are you sure?', ar: 'هل أنت متأكد؟', tr: 'Emin misiniz?' },
    name:     { en: 'Name',    ar: 'الاسم',   tr: 'Ad' },
    price:    { en: 'Price',   ar: 'السعر',   tr: 'Fiyat' },
    stock:    { en: 'Stock',   ar: 'المخزون', tr: 'Stok' },
    status:   { en: 'Status',  ar: 'الحالة',  tr: 'Durum' },
    actions:  { en: 'Actions', ar: 'إجراءات', tr: 'İşlemler' },
    total:    { en: 'Total',   ar: 'المجموع', tr: 'Toplam' },
    date:     { en: 'Date',    ar: 'التاريخ', tr: 'Tarih' },
    qty:      { en: 'Qty',     ar: 'الكمية',  tr: 'Adet' },
    customer: { en: 'Customer', ar: 'العميل', tr: 'Müşteri' },
    phone:    { en: 'Phone',   ar: 'الهاتف',  tr: 'Telefon' },
    address:  { en: 'Address', ar: 'العنوان', tr: 'Adres' },
    city:     { en: 'City',    ar: 'المدينة', tr: 'Şehir' },
    country:  { en: 'Country', ar: 'البلد',   tr: 'Ülke' },
    email:    { en: 'Email',   ar: 'البريد',  tr: 'E-posta' },
    category: { en: 'Category', ar: 'الفئة', tr: 'Kategori' },
    amount:   { en: 'Amount',  ar: 'المبلغ',  tr: 'Tutar' },
    notes:    { en: 'Notes',   ar: 'ملاحظات', tr: 'Notlar' },
    currency: { en: 'Currency', ar: 'العملة', tr: 'Para Birimi' },
  },
  dashboard: {
    revenue:  { en: 'Net Revenue',     ar: 'صافي الإيرادات', tr: 'Net Gelir' },
    pending:  { en: 'Pending Orders',  ar: 'طلبات معلقة',   tr: 'Bekleyen Siparişler' },
    lowStock: { en: 'Low Stock',       ar: 'مخزون منخفض',   tr: 'Düşük Stok' },
    custCount:{ en: 'Customers',       ar: 'العملاء',       tr: 'Müşteriler' },
    topSellers:{ en:'Top Sellers',     ar: 'الأكثر مبيعاً', tr: 'En Çok Satanlar' },
    recentOrders:{en:'Recent Orders',  ar: 'أحدث الطلبات',  tr: 'Son Siparişler' },
    pnl:      { en: 'Profit & Loss',   ar: 'الأرباح والخسائر', tr: 'Kar & Zarar' },
  },
  order: {
    newOrder: { en: 'New Order', ar: 'طلب جديد', tr: 'Yeni Sipariş' },
    orderNo:  { en: 'Order #',  ar: 'رقم الطلب', tr: 'Sipariş No' },
    subtotal: { en: 'Subtotal', ar: 'المجموع الفرعي', tr: 'Ara Toplam' },
    shipping: { en: 'Shipping', ar: 'الشحن',     tr: 'Kargo' },
    discount: { en: 'Discount', ar: 'الخصم',     tr: 'İndirim' },
    grandTotal:{en: 'Grand Total',ar:'الإجمالي', tr: 'Genel Toplam' },
    payment:  { en: 'Payment',  ar: 'الدفع',     tr: 'Ödeme' },
    printInv: { en: 'Print Invoice', ar: 'طباعة الفاتورة', tr: 'Fatura Yazdır' },
    cash:     { en: 'Cash',     ar: 'نقدي',      tr: 'Nakit' },
    card:     { en: 'Credit Card', ar: 'بطاقة', tr: 'Kredi Kartı' },
    credit_card: { en: 'Credit Card', ar: 'بطاقة', tr: 'Kredi Kartı' },
    transfer: { en: 'Transfer', ar: 'تحويل',    tr: 'Havale' },
    pending:  { en: 'Pending',  ar: 'معلق',      tr: 'Beklemede' },
    processing:{en:'Processing',ar: 'قيد التنفيذ',tr:'Hazırlanıyor' },
    shipped:  { en: 'Shipped',  ar: 'تم الشحن', tr: 'Kargoda' },
    delivered:{ en: 'Delivered', ar: 'تم التسليم',tr:'Teslim Edildi' },
    cancelled:{ en: 'Cancelled', ar: 'ملغي',    tr: 'İptal' },
  },
  settings: {
    usdRate:  { en: 'USD Exchange Rate', ar: 'سعر صرف الدولار', tr: 'Dolar Kuru' },
    defCurr:  { en: 'Default Bill Currency', ar: 'عملة الفاتورة', tr: 'Fatura Para Birimi' },
    shipFee:  { en: 'Default Shipping Fee', ar: 'رسوم الشحن', tr: 'Kargo Ücreti' },
    shopName: { en: 'Shop Name',  ar: 'اسم المتجر', tr: 'Mağaza Adı' },
    shopPhone:{ en: 'Shop Phone', ar: 'هاتف المتجر', tr: 'Mağaza Telefon' },
    shopAddr: { en: 'Shop Address',ar:'عنوان المتجر',tr: 'Mağaza Adres' },
    backup:   { en: 'Backup & Restore', ar: 'النسخ الاحتياطي', tr: 'Yedekleme' },
    export:   { en: 'Export Backup', ar: 'تصدير النسخة', tr: 'Yedeği Dışa Aktar' },
    import:   { en: 'Import Backup', ar: 'استيراد النسخة', tr: 'Yedeği İçe Aktar' },
    language: { en: 'Language',  ar: 'اللغة',     tr: 'Dil' },
    lowThresh:{ en: 'Low Stock Threshold', ar: 'حد المخزون المنخفض', tr: 'Düşük Stok Eşiği' },
  },
  calc: {
    materials:{ en: 'Materials Library', ar: 'مكتبة المواد', tr: 'Malzeme Kütüphanesi' },
    formula:  { en: 'Formula Editor', ar: 'محرر التركيبة', tr: 'Formül Düzenleyici' },
    matrix:   { en: 'Cost Matrix',  ar: 'مصفوفة التكلفة', tr: 'Maliyet Matrisi' },
    unitCost: { en: 'Unit Cost ($)', ar: 'تكلفة الوحدة ($)', tr: 'Birim Maliyet ($)' },
    supplier: { en: 'Supplier',   ar: 'المورد',    tr: 'Tedarikçi' },
    unitType: { en: 'Unit',       ar: 'الوحدة',    tr: 'Birim' },
  }
};

function t(key, sub) {
  const parts = sub ? LABELS[key]?.[sub] : null;
  const obj = parts || LABELS.common?.[key] || LABELS.nav?.[key];
  if (!obj) return key;
  return obj['en'] || key;
}

// ── SVG Icons (compact) ──
const ICONS = {
  dashboard: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>',
  products: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20.59 13.41l-7.17 7.17a2 2 0 01-2.83 0L2 12V2h10l8.59 8.59a2 2 0 010 2.82z"/><line x1="7" y1="7" x2="7.01" y2="7"/></svg>',
  inventory: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 16V8a2 2 0 00-1-1.73l-7-4a2 2 0 00-2 0l-7 4A2 2 0 003 8v8a2 2 0 001 1.73l7 4a2 2 0 002 0l7-4A2 2 0 0021 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/></svg>',
  orders: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 002 1.61h9.72a2 2 0 002-1.61L23 6H6"/></svg>',
  customers: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 00-3-3.87"/><path d="M16 3.13a4 4 0 010 7.75"/></svg>',
  accounting: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6"/></svg>',
  calculator: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="4" y="2" width="16" height="20" rx="2"/><line x1="8" y1="6" x2="16" y2="6"/><line x1="8" y1="10" x2="10" y2="10"/><line x1="14" y1="10" x2="16" y2="10"/><line x1="8" y1="14" x2="10" y2="14"/><line x1="14" y1="14" x2="16" y2="14"/><line x1="8" y1="18" x2="16" y2="18"/></svg>',
  settings: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z"/></svg>',
  edit: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 013 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>',
  trash: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2"/></svg>',
  plus: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>',
  download: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>',
  search: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>',
  printer: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 01-2-2v-5a2 2 0 012-2h16a2 2 0 012 2v5a2 2 0 01-2 2h-2"/><rect x="6" y="14" width="12" height="8"/></svg>',
  copy: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1"/></svg>',
  eye: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>',
};

const NAV_ITEMS = ['dashboard','products','inventory','orders','customers','accounting','calculator','settings'];

// ── HTML Escaping (XSS prevention) ──
function escapeHtml(str) {
  if (str == null) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// ── Utilities ──
function uid() { return Date.now().toString() + Math.floor(Math.random() * 1000).toString().padStart(3, '0'); }

function fmt(val, cur) {
  const n = parseFloat(val) || 0;
  const c = cur || 'USD';
  if (c === 'USD') return '$' + n.toFixed(2);
  return n.toFixed(2) + ' ' + c;
}



function fmtDate(iso) {
  if (!iso) return '-';
  const d = new Date(iso);
  const dd = String(d.getDate()).padStart(2,'0');
  const mm = String(d.getMonth()+1).padStart(2,'0');
  const yy = d.getFullYear();
  const hh = String(d.getHours()).padStart(2,'0');
  const mi = String(d.getMinutes()).padStart(2,'0');
  return `${dd}/${mm}/${yy} ${hh}:${mi}`;
}

function slugify(s) { return (s||'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/(^-|-$)/g,''); }

function formatCategory(cat) {
  if (!cat) return '-';
  if (cat === 'perfume_oil') return 'Perfume Oil';
  return cat.charAt(0).toUpperCase() + cat.slice(1);
}

function formatPaymentMethod(pm) {
  if (!pm) return '-';
  if (pm === 'credit_card') return 'Credit Card';
  return pm.charAt(0).toUpperCase() + pm.slice(1);
}

function getProductName(p, overrideLang) {
  if (!p) return '';
  const l = overrideLang || APP.lang;
  if (l==='ar' && p.nameAr) return p.nameAr;
  if (l==='tr' && p.nameTr) return p.nameTr;
  return p.nameEn || p.nameAr || p.nameTr || '';
}

function convertToLocal(usd) {
  const cur = APP.settings.defaultCurrency || 'USD';
  const currObj = (APP.settings.currencies || []).find(c => c.code === cur);
  const rate = currObj ? currObj.rate : 1;
  return (parseFloat(usd) || 0) * rate;
}

// ── Currency Utilities ──
function convertToUSD(amount, currencyCode, settings) {
  const amt = parseFloat(amount) || 0;
  const eCur = currencyCode || 'USD';
  if (eCur === 'USD') return amt;
  const sets = settings || APP.settings;
  const currObj = (sets.currencies || []).find(c => c.code === eCur);
  const rate = currObj ? currObj.rate : 1;
  return amt / (rate || 1);
}

function calcMonthlyFeePerProduct(expenses, settings) {
  const exps = expenses || APP.expenses || [];
  const sets = settings || APP.settings || {};
  const recurringExpenses = exps.filter(e => e.recurring === true || e.recurring === 'true');
  const totalRecurringUSD = recurringExpenses.reduce((sum, e) => sum + convertToUSD(e.amount, e.currency, sets), 0);
  const estSales = parseInt(sets.estimatedMonthlySales) || 1000;
  return totalRecurringUSD / (estSales || 1);
}

// ── Toast ──
function showToast(msg, type='success') {
  const container = document.getElementById('toastContainer');
  const el = document.createElement('div');
  el.className = `toast toast-${type}`;
  el.textContent = msg;
  container.appendChild(el);
  requestAnimationFrame(() => el.classList.add('show'));
  setTimeout(() => { el.classList.remove('show'); setTimeout(() => el.remove(), 400); }, 5000);
}

// ── Modal ──
function openModal(id) { document.getElementById(id)?.classList.add('active'); }
function closeModal(id) { document.getElementById(id)?.classList.remove('active'); }

function renderModal(id, title, bodyHtml, footerHtml, cls='') {
  return `<div class="modal-overlay ${cls}" id="${id}">
    <div class="modal ${cls.includes('lg')?'modal-lg':cls.includes('sm')?'modal-sm':''}">
      <div class="modal-header">
        <h2>${title}</h2>
        <button class="btn-icon-only" onclick="closeModal('${id}')">&times;</button>
      </div>
      <div class="modal-body">${bodyHtml}</div>
      ${footerHtml?`<div class="modal-footer">${footerHtml}</div>`:''}
    </div>
  </div>`;
}

// ── Confirm ──
let _confirmCb = null;
function confirmAction(msg, cb) {
  _confirmCb = cb;
  document.getElementById('confirmMsg').textContent = msg;
  openModal('confirmModal');
}

// ── Pagination Helper ──
function paginate(arr, page, size) {
  size = size || APP.pageSize;
  const total = Math.ceil(arr.length / size);
  const p = Math.min(Math.max(1, page), total || 1);
  return { items: arr.slice((p-1)*size, p*size), page: p, total, count: arr.length };
}

function renderPagination(pgData, onPageChange) {
  if (pgData.total <= 1) return '';
  let btns = '';
  const s = Math.max(1, pgData.page - 2);
  const e = Math.min(pgData.total, s + 4);
  for (let i = s; i <= e; i++) {
    btns += `<button class="page-btn ${i===pgData.page?'active':''}" data-p="${i}">${i}</button>`;
  }
  return `<div class="pagination">
    <span class="pagination-info">${(pgData.page-1)*APP.pageSize+1}-${Math.min(pgData.page*APP.pageSize,pgData.count)} / ${pgData.count}</span>
    <div class="pagination-btns">
      <button class="page-btn" data-p="${pgData.page-1}" ${pgData.page<=1?'disabled':''}>‹</button>
      ${btns}
      <button class="page-btn" data-p="${pgData.page+1}" ${pgData.page>=pgData.total?'disabled':''}>›</button>
    </div>
  </div>`;
}

// ── Navigation ──
function initNavigation() {
  const nav = document.getElementById('sidebarNav');
  nav.innerHTML = NAV_ITEMS.map(id =>
    `<button class="nav-item ${id===APP.currentPage?'active':''}" data-page="${id}">
      ${ICONS[id]} <span>${t(id,'nav')}</span>
    </button>`
  ).join('');

  nav.querySelectorAll('.nav-item').forEach(btn => {
    btn.addEventListener('click', () => navigateTo(btn.dataset.page));
  });
}

async function navigateTo(page) {
  APP.currentPage = page;
  document.querySelectorAll('.nav-item').forEach(n => n.classList.toggle('active', n.dataset.page===page));
  document.querySelectorAll('.page-section').forEach(s => s.classList.toggle('active', s.id===`page-${page}`));
  // Refresh page data
  if (typeof window[`render_${page}`] === 'function') await window[`render_${page}`]();
  if (typeof window.updateSystemAlerts === 'function') window.updateSystemAlerts();
}

// ── Data Loading ──
async function loadAllData() {
  const [products, orders, customers, expenses, materials, settings, formulas] = await Promise.all([
    window.api.getProducts(),
    window.api.getOrders(),
    window.api.getCustomers(),
    window.api.getExpenses(),
    window.api.getMaterials(),
    window.api.getSettings(),
    window.api.getFormulas ? window.api.getFormulas() : Promise.resolve([])
  ]);

  APP.products = products || [];
  APP.orders = orders || [];
  APP.customers = customers || [];
  APP.expenses = expenses || [];
  APP.materials = materials || [];
  APP.settings = settings || {};
  APP.formulas = formulas || [];
  APP.lang = 'en';

  if (!APP.currentMonthFilter) {
    const now = new Date();
    const yyyy = now.getFullYear();
    const mm = String(now.getMonth() + 1).padStart(2, '0');
    APP.currentMonthFilter = `${yyyy}-${mm}`;
  }

  if (typeof window.updateSystemAlerts === 'function') {
    window.updateSystemAlerts();
  }
}

window.updateSystemAlerts = function() {
  const thresh = parseInt(APP.settings.lowStockThreshold) || 5;
  const lowProd = (APP.products || []).filter(p => (p.stock || 0) <= thresh);
  const lowMat = (APP.materials || []).filter(m => m.trackStock !== false && (m.stock || 0) <= thresh);
  const totalLow = lowProd.length + lowMat.length;

  // Sidebar badge for Inventory (low stock products)
  const invBtn = document.querySelector('.nav-item[data-page="inventory"]');
  if (invBtn) {
    let badge = invBtn.querySelector('.nav-badge');
    if (lowProd.length > 0) {
      if (!badge) {
        badge = document.createElement('span');
        badge.className = 'nav-badge';
        badge.style.cssText = 'background: var(--badge-low-bg); color: var(--badge-low-text); border: 1px solid var(--badge-low-border); border-radius: 10px; padding: 2px 6px; font-size: 0.72rem; margin-left: auto; font-weight: 700;';
        invBtn.appendChild(badge);
      }
      badge.textContent = lowProd.length;
    } else if (badge) {
      badge.remove();
    }
  }

  // Sidebar badge for Calculator (low stock materials)
  const calcBtn = document.querySelector('.nav-item[data-page="calculator"]');
  if (calcBtn) {
    let badge = calcBtn.querySelector('.nav-badge');
    if (lowMat.length > 0) {
      if (!badge) {
        badge = document.createElement('span');
        badge.className = 'nav-badge';
        badge.style.cssText = 'background: var(--badge-pending-bg); color: var(--badge-pending-text); border: 1px solid var(--badge-pending-border); border-radius: 10px; padding: 2px 6px; font-size: 0.72rem; margin-left: auto; font-weight: 700;';
        calcBtn.appendChild(badge);
      }
      badge.textContent = lowMat.length;
    } else if (badge) {
      badge.remove();
    }
  }

  // Header warning
  const btnAlerts = document.getElementById('btnAlerts');
  if (btnAlerts) {
    if (totalLow > 0) {
      btnAlerts.style.display = 'flex';
      btnAlerts.title = `System Warning: ${totalLow} items are low in stock!`;
    } else {
      btnAlerts.style.display = 'none';
    }
  }
};

window.showLowStockAlertsModal = function() {
  const thresh = parseInt(APP.settings.lowStockThreshold) || 5;
  const lowProd = (APP.products || []).filter(p => (p.stock || 0) <= thresh);
  const lowMat = (APP.materials || []).filter(m => m.trackStock !== false && (m.stock || 0) <= thresh);

  const bodyHtml = `
    <div style="font-size: 0.95rem; line-height: 1.5;">
      <p style="margin-bottom: 16px; color: var(--text-muted);">
        The following items have stock levels at or below the threshold of <strong>${thresh}</strong>. Please restock soon.
      </p>
      
      ${lowProd.length > 0 ? `
        <div style="margin-bottom: 20px;">
          <h3 style="color: var(--accent); border-bottom: 1px solid rgba(255,255,255,0.1); padding-bottom: 6px; margin-bottom: 10px;">Products</h3>
          <div style="display: flex; flex-direction: column; gap: 8px; max-height: 180px; overflow-y: auto; padding-right: 4px;">
            ${lowProd.map(p => `
              <div style="display: flex; justify-content: space-between; align-items: center; padding: 8px 12px; background: rgba(255,255,255,0.03); border-radius: 6px; border-left: 3px solid var(--error);">
                <span class="fw-700">${escapeHtml(getProductName(p))}</span>
                <span class="badge badge-cancelled" style="font-weight: 700; font-size: 0.85rem;">${p.stock || 0} left</span>
              </div>
            `).join('')}
          </div>
        </div>
      ` : ''}

      ${lowMat.length > 0 ? `
        <div>
          <h3 style="color: var(--accent); border-bottom: 1px solid rgba(255,255,255,0.1); padding-bottom: 6px; margin-bottom: 10px;">Materials</h3>
          <div style="display: flex; flex-direction: column; gap: 8px; max-height: 180px; overflow-y: auto; padding-right: 4px;">
            ${lowMat.map(m => `
              <div style="display: flex; justify-content: space-between; align-items: center; padding: 8px 12px; background: rgba(255,255,255,0.03); border-radius: 6px; border-left: 3px solid var(--pending);">
                <span class="fw-700">${escapeHtml(m.name)}</span>
                <span class="badge badge-pending" style="font-weight: 700; font-size: 0.85rem;">${m.stock || 0} ${m.unitType||''} left</span>
              </div>
            `).join('')}
          </div>
        </div>
      ` : ''}
    </div>
  `;

  const footerHtml = `<button class="btn btn-gold" onclick="closeModal('lowStockAlertModal')">Acknowledge</button>`;

  const modals = document.getElementById('modalContainer');
  if (modals) {
    const existing = document.getElementById('lowStockAlertModal');
    if (existing) existing.remove();
    modals.insertAdjacentHTML('beforeend', renderModal('lowStockAlertModal', 'Low Stock Warning', bodyHtml, footerHtml));
    openModal('lowStockAlertModal');
  }
};


// ── Auth UI Helpers ──
async function showSetupView() {
  document.getElementById('authOverlay').classList.add('active');
  document.getElementById('setupCard').style.display = 'block';
  document.getElementById('loginCard').style.display = 'none';
}

async function showLoginView() {
  document.getElementById('authOverlay').classList.add('active');
  document.getElementById('setupCard').style.display = 'none';
  document.getElementById('loginCard').style.display = 'block';
}

function hideAuthOverlay() {
  document.getElementById('authOverlay').classList.remove('active');
  document.getElementById('setupCard').style.display = 'none';
  document.getElementById('loginCard').style.display = 'none';
}

async function checkAndHandleAuth() {
  document.getElementById('loginPass').value = '';
  try {
    const status = await window.api.checkSetup();
    if (status.setupRequired) {
      if (status.error) {
        showToast(status.error, 'error');
      }
      await showSetupView();
    } else {
      await showLoginView();
    }
  } catch (err) {
    console.error('Check setup failed:', err);
    showToast('Failed to contact database backend', 'error');
    await showSetupView();
  }
}

async function bootstrapApp() {
  await loadAllData();
  initNavigation();
  buildPages();
  navigateTo('dashboard');
}

// ── Init ──
async function initApp() {
  // Initialize confirm modal early so it can be used on setup/login screens
  const modals = document.getElementById('modalContainer');
  if (modals && !document.getElementById('confirmModal')) {
    modals.innerHTML = renderModal('confirmModal', 'Confirm', `<p id="confirmMsg"></p>`,
      `<button class="btn btn-outline" onclick="closeModal('confirmModal')">${t('cancel')}</button>
       <button class="btn btn-danger" id="confirmYes">${t('delete')}</button>`, 'confirm-dialog sm');

    document.getElementById('confirmYes').addEventListener('click', () => {
      closeModal('confirmModal');
      if (_confirmCb) { _confirmCb(); _confirmCb = null; }
    });
  }

  // Theme Toggle
  const themeToggle = document.getElementById('btnThemeToggle');
  const sunIcon = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>`;
  const moonIcon = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>`;

  function updateThemeIcon(theme) {
    if (themeToggle) {
      themeToggle.innerHTML = theme === 'light' ? moonIcon : sunIcon;
    }
  }

  // Set initial icon on startup
  const initialTheme = document.documentElement.getAttribute('data-theme') || 'dark';
  updateThemeIcon(initialTheme);

  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const currentTheme = document.documentElement.getAttribute('data-theme') || 'dark';
      const newTheme = currentTheme === 'light' ? 'dark' : 'light';
      document.documentElement.setAttribute('data-theme', newTheme);
      localStorage.setItem('theme', newTheme);
      updateThemeIcon(newTheme);
    });
  }

  // Window controls
  document.getElementById('btnMin').addEventListener('click', () => window.api.minimize());
  document.getElementById('btnMax').addEventListener('click', () => window.api.maximize());
  document.getElementById('btnClose').addEventListener('click', () => window.api.close());
  document.getElementById('btnAlerts')?.addEventListener('click', () => {
    window.showLowStockAlertsModal();
  });

  // Setup form submit listener
  document.getElementById('setupForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const uri = document.getElementById('setupUri').value.trim();
    const adminUser = document.getElementById('setupAdminUser').value.trim();
    const adminPass = document.getElementById('setupAdminPass').value;
    
    const btn = document.getElementById('btnConnect');
    const btnText = document.getElementById('btnConnectText');
    btn.disabled = true;
    btnText.textContent = 'Connecting...';
    
    try {
      const result = await window.api.setup({ uri, adminUser, adminPass });
      if (result.success) {
        showToast('Database configured successfully!', 'success');
        
        // Auto-login after setup
        const loginRes = await window.api.login({ username: adminUser, password: adminPass });
        if (loginRes.success) {
          hideAuthOverlay();
          await bootstrapApp();
        } else {
          await checkAndHandleAuth();
        }
      } else {
        showToast(result.error || 'Failed to configure database', 'error');
      }
    } catch (err) {
      showToast('An unexpected setup error occurred', 'error');
    } finally {
      btn.disabled = false;
      btnText.textContent = 'Save & Connect';
    }
  });

  // Login form submit listener
  document.getElementById('loginForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const username = document.getElementById('loginUser').value.trim();
    const password = document.getElementById('loginPass').value;
    
    const btn = document.getElementById('btnLogin');
    const btnText = document.getElementById('btnLoginText');
    btn.disabled = true;
    btnText.textContent = 'Signing In...';
    
    try {
      const result = await window.api.login({ username, password });
      if (result.success) {
        showToast('Login successful', 'success');
        hideAuthOverlay();
        await bootstrapApp();
      } else {
        showToast(result.error || 'Invalid credentials', 'error');
      }
    } catch (err) {
      showToast('An unexpected login error occurred', 'error');
    } finally {
      btn.disabled = false;
      btnText.textContent = 'Sign In';
    }
  });

  // Reset database connection link
  document.getElementById('btnResetConnection').addEventListener('click', () => {
    confirmAction('Are you sure you want to reset the database connection details? This will sign you out and prompt you to input a new MongoDB URI.', async () => {
      await window.api.resetConnection();
      showToast('Database connection reset.', 'info');
      await checkAndHandleAuth();
    });
  });

  // Check connection & login status on startup
  await checkAndHandleAuth();
}

window.recalculateAllProductPrices = async function() {
  try {
    const settings = await window.api.getSettings() || {};
    const expenses = await window.api.getExpenses() || [];
    
    const monthlyFeePerProduct = calcMonthlyFeePerProduct(expenses, settings);
    const profitPct = parseFloat(settings.profitPercentage) || 0;
    
    const products = await window.api.getProducts() || [];
    for (const p of products) {
      const cogs = parseFloat(p.costOfGoodsSold) || 0;
      const additional = parseFloat(p.additional) || 0;
      const calculatedPrice = cogs * (1 + profitPct / 100) + additional + monthlyFeePerProduct;
      
      p.monthlyFee = monthlyFeePerProduct;
      p.price = parseFloat(calculatedPrice.toFixed(2)) || 0;
      
      await window.api.updateProduct(p);
    }
    
    APP.products = await window.api.getProducts() || [];
    APP.settings = settings;
    APP.expenses = expenses;
    return true;
  } catch (err) {
    console.error('Error recalculating product prices:', err);
    return false;
  }
};

window.getHeaderArrow = function(currentSort, ascVal, descVal) {
  if (currentSort === ascVal) return ' <span style="font-size: 0.7rem; color: var(--gold); vertical-align: middle;">▲</span>';
  if (currentSort === descVal) return ' <span style="font-size: 0.7rem; color: var(--gold); vertical-align: middle;">▼</span>';
  return ' <span style="font-size: 0.7rem; opacity: 0.2; vertical-align: middle;">▲</span>';
};

// ── Clear Input Utility ──
function initClearButtons(container = document) {
  const inputs = container.querySelectorAll('input[type="text"]:not(.has-clear-btn), input:not([type]):not(.has-clear-btn), input[type="email"]:not(.has-clear-btn)');
  inputs.forEach(input => {
    if (input.readOnly || input.disabled || input.style.display === 'none' || input.type === 'hidden') return;
    
    input.classList.add('has-clear-btn');
    
    // Check if the input is currently focused, and record selection range
    const isFocused = (document.activeElement === input);
    const selectionStart = input.selectionStart;
    const selectionEnd = input.selectionEnd;
    
    const wrapper = document.createElement('div');
    wrapper.className = 'clear-input-wrapper';
    wrapper.style.position = 'relative';
    
    // Transfer layout and sizing styles from input to wrapper
    const layoutProps = ['width', 'maxWidth', 'minWidth', 'flex', 'flexGrow', 'flexShrink', 'flexBasis', 'margin', 'marginTop', 'marginBottom', 'marginLeft', 'marginRight'];
    layoutProps.forEach(prop => {
      if (input.style[prop]) {
        wrapper.style[prop] = input.style[prop];
        if (prop === 'width' || prop === 'maxWidth' || prop === 'minWidth') {
          input.style[prop] = '100%';
        }
      }
    });
    
    input.parentNode.insertBefore(wrapper, input);
    wrapper.appendChild(input);
    
    const clearBtn = document.createElement('button');
    clearBtn.type = 'button';
    clearBtn.className = 'clear-input-btn';
    clearBtn.innerHTML = '&times;';
    clearBtn.style.cssText = 'position: absolute; right: 10px; top: 50%; transform: translateY(-50%); background: none; border: none; font-size: 1.25rem; color: var(--text-muted); cursor: pointer; display: none; padding: 2px 6px; z-index: 5;';
    
    wrapper.appendChild(clearBtn);
    
    const toggleBtn = () => {
      clearBtn.style.display = input.value ? 'block' : 'none';
    };
    
    input.addEventListener('input', toggleBtn);
    input.addEventListener('focus', toggleBtn);
    
    clearBtn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      input.value = '';
      toggleBtn();
      input.focus();
      input.dispatchEvent(new Event('input', { bubbles: true }));
      input.dispatchEvent(new Event('change', { bubbles: true }));
    });
    
    toggleBtn();
    
    // Restore focus and cursor selection if it was active before wrapping
    if (isFocused) {
      input.focus();
      if (selectionStart !== null && selectionEnd !== null) {
        input.setSelectionRange(selectionStart, selectionEnd);
      }
    }
  });
}

// Automatically init clear buttons for any dynamically loaded/rendered text inputs
let isObserving = true;
const observer = new MutationObserver(() => {
  if (!isObserving) return;
  isObserving = false;
  initClearButtons();
  isObserving = true;
});
observer.observe(document.body, { childList: true, subtree: true });

// ── Month Picker UI Component ──
window.renderMonthPickerHtml = function() {
  const current = APP.currentMonthFilter;
  let label = "All Time";
  if (current && current !== 'ALL') {
    const [year, month] = current.split('-');
    const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
    label = `${monthNames[parseInt(month) - 1]} ${year}`;
  }
  
  return `
    <div class="month-picker-container select-month-btn-wrapper" style="position: relative; display: inline-block; -webkit-app-region: no-drag;">
      <button class="btn btn-outline btn-sm btnMonthPicker" style="display: flex; align-items: center; gap: 8px; font-weight: 600; padding: 8px 12px; height: 36px;">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
        <span>${label}</span>
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" style="margin-left: 4px;"><polyline points="6 9 12 15 18 9"/></svg>
      </button>
      <div class="month-picker-dropdown monthPickerDropdown" style="display: none; position: absolute; right: 0; top: calc(100% + 6px); background: var(--bg-secondary); border: 1px solid var(--border); border-radius: 12px; box-shadow: 0 10px 25px rgba(0,0,0,0.5); padding: 16px; z-index: 1000; width: 280px; -webkit-user-select: none; user-select: none;">
        <div class="flex-between mb-16" style="align-items: center; display: flex; justify-content: space-between;">
          <button class="btn btn-icon-only mpPrevYear" style="padding: 4px; font-weight: bold;">&lt;</button>
          <span class="fw-700 mpYearLabel" style="font-size: 1.1rem; color: var(--gold);">2026</span>
          <button class="btn btn-icon-only mpNextYear" style="padding: 4px; font-weight: bold;">&gt;</button>
        </div>
        <div class="mp-months-grid" style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; margin-bottom: 16px;">
        </div>
        <div class="flex-between" style="border-top: 1px solid var(--border); padding-top: 12px; gap: 8px; display: flex; justify-content: space-between;">
          <button class="btn btn-outline btn-sm mpBtnAllTime" style="flex: 1; font-size: 0.75rem; padding: 6px 0;">All Time</button>
          <button class="btn btn-gold btn-sm mpBtnThisMonth" style="flex: 1; font-size: 0.75rem; padding: 6px 0;">This Month</button>
        </div>
      </div>
    </div>
  `;
};

window.initMonthPicker = function(container, onSelectCallback) {
  const btn = container.querySelector('.btnMonthPicker');
  const dropdown = container.querySelector('.monthPickerDropdown');
  if (!btn || !dropdown) return;
  
  const closeDropdown = () => {
    dropdown.style.display = 'none';
  };
  
  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    const isShowing = (dropdown.style.display === 'block');
    dropdown.style.display = isShowing ? 'none' : 'block';
  });
  
  let currentVal = APP.currentMonthFilter;
  let activeYear = new Date().getFullYear();
  if (currentVal && currentVal !== 'ALL') {
    activeYear = parseInt(currentVal.split('-')[0]);
  }
  
  const yearLabel = container.querySelector('.mpYearLabel');
  
  const updateYearDisplay = () => {
    yearLabel.textContent = activeYear;
    renderMonths();
  };
  
  const renderMonths = () => {
    const grid = dropdown.querySelector('.mp-months-grid');
    if (!grid) return;
    const shortNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    
    grid.innerHTML = shortNames.map((name, idx) => {
      const mVal = String(idx + 1).padStart(2, '0');
      const fullVal = `${activeYear}-${mVal}`;
      const isActive = (currentVal === fullVal);
      return `<button class="mp-month-btn ${isActive ? 'active' : ''}" data-val="${fullVal}">${name}</button>`;
    }).join('');
    
    grid.querySelectorAll('.mp-month-btn').forEach(b => {
      b.addEventListener('click', async (e) => {
        e.stopPropagation();
        const val = b.dataset.val;
        APP.currentMonthFilter = val;
        closeDropdown();
        if (onSelectCallback) await onSelectCallback(val);
      });
    });
  };
  
  container.querySelector('.mpPrevYear').addEventListener('click', (e) => {
    e.stopPropagation();
    activeYear--;
    updateYearDisplay();
  });
  
  container.querySelector('.mpNextYear').addEventListener('click', (e) => {
    e.stopPropagation();
    activeYear++;
    updateYearDisplay();
  });
  
  container.querySelector('.mpBtnAllTime').addEventListener('click', async (e) => {
    e.stopPropagation();
    APP.currentMonthFilter = 'ALL';
    closeDropdown();
    if (onSelectCallback) await onSelectCallback('ALL');
  });
  
  container.querySelector('.mpBtnThisMonth').addEventListener('click', async (e) => {
    e.stopPropagation();
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const val = `${y}-${m}`;
    APP.currentMonthFilter = val;
    closeDropdown();
    if (onSelectCallback) await onSelectCallback(val);
  });
  
  document.addEventListener('click', (e) => {
    if (!e.target.closest('.month-picker-container')) {
      closeDropdown();
    }
  });
  
  updateYearDisplay();
};

// ── Order Details Viewer ──
window.viewOrderDetails = function(orderId) {
  const o = APP.orders.find(x => x.id === orderId);
  if (!o) return showToast('Order not found', 'error');
  
  const cust = APP.customers.find(c => c.id === o.customerId);
  const orderDate = fmtDate(o.createdAt || o.date);
  
  const itemsHtml = (o.items || []).map(it => {
    let prodName = '';
    let isCustom = false;
    let unitCost = 0;
    
    if (it.productId === 'CUSTOM') {
      prodName = it.customName || 'Custom Item';
      isCustom = true;
      unitCost = it.customCogs || 0;
    } else {
      const p = APP.products.find(x => x.id === it.productId);
      prodName = p ? getProductName(p) : 'Unknown Product';
      unitCost = p ? (p.costOfGoodsSold || 0) + (p.additional || 0) : 0;
    }
    
    const qty = it.quantity || 0;
    const price = it.price || 0;
    const total = it.total || (qty * price);
    
    return `
      <tr>
        <td class="fw-700">
          ${escapeHtml(prodName)}
          ${isCustom ? '<span class="badge badge-low" style="font-size: 0.65rem; padding: 2px 6px; margin-left: 6px;">Custom</span>' : ''}
        </td>
        <td class="text-muted">${fmt(unitCost, 'USD')}</td>
        <td class="text-muted">${fmt(price, 'USD')}</td>
        <td>${qty}</td>
        <td class="text-gold fw-700 text-right">${fmt(total, 'USD')}</td>
      </tr>
    `;
  }).join('');
  
  const modalHtml = renderModal('orderDetailsModal', `Order Details — ${escapeHtml(o.orderNumber || '-')}`, `
    <div style="font-size: 0.95rem; line-height: 1.5;">
      <div class="form-grid mb-16" style="grid-template-columns: repeat(auto-fit, minmax(140px, 1fr)); gap: 16px;">
        <div>
          <div style="color: var(--text-muted); font-size: 0.8rem; text-transform: uppercase;">Order Date</div>
          <div class="fw-700 mt-4">${orderDate}</div>
        </div>
        <div>
          <div style="color: var(--text-muted); font-size: 0.8rem; text-transform: uppercase;">Order Status</div>
          <div class="mt-4"><span class="badge badge-${o.status}">${t(o.status || 'pending', 'order')}</span></div>
        </div>
        <div>
          <div style="color: var(--text-muted); font-size: 0.8rem; text-transform: uppercase;">Payment Status</div>
          <div class="mt-4"><span class="badge badge-${o.paymentStatus || 'unpaid'}">${t(o.paymentStatus || 'unpaid', 'order')}</span></div>
        </div>
        <div>
          <div style="color: var(--text-muted); font-size: 0.8rem; text-transform: uppercase;">Payment Method</div>
          <div class="mt-4"><span class="badge badge-${o.paymentMethod || 'cash'}">${t(o.paymentMethod || 'cash', 'order')}</span></div>
        </div>
      </div>
      
      <hr style="border-color: var(--border); margin: 16px 0;" />
      
      <div class="mb-16">
        <div class="card-title" style="font-size: 1rem; margin-bottom: 8px;">Customer Information</div>
        <div class="form-grid" style="grid-template-columns: 1fr 1fr; gap: 8px;">
          <div><span style="color: var(--text-muted);">Name:</span> <span class="fw-700">${escapeHtml(cust?.name || '-')}</span></div>
          <div><span style="color: var(--text-muted);">Phone:</span> <span class="fw-700">${escapeHtml(cust?.phone || '-')}</span></div>
          <div class="full-width"><span style="color: var(--text-muted);">Address:</span> <span>${escapeHtml(cust?.address || '')} ${escapeHtml(cust?.city || '')} ${escapeHtml(cust?.country || '')}</span></div>
        </div>
      </div>
      
      <hr style="border-color: var(--border); margin: 16px 0;" />
      
      <div class="card mb-16" style="padding: 0; background: none; border: 1px solid var(--border);">
        <div class="table-container" style="max-height: 200px; overflow-y: auto;">
          <table class="data-table">
            <thead>
              <tr>
                <th>Product</th>
                <th>Cost (COGS)</th>
                <th>Price</th>
                <th>Qty</th>
                <th class="text-right">Total</th>
              </tr>
            </thead>
            <tbody>
              ${itemsHtml}
            </tbody>
          </table>
        </div>
      </div>
      
      <div class="totals-block" style="margin-top: 12px; margin-left: auto; max-width: 320px;">
        <div class="total-row"><span>Subtotal:</span><span class="fw-700">${fmt(o.subtotal || 0, 'USD')}</span></div>
        <div class="total-row"><span>Shipping:</span><span class="fw-700">${fmt(o.shipping || 0, 'USD')}</span></div>
        <div class="total-row"><span>Discount:</span><span class="fw-700">-${fmt(o.discount || 0, 'USD')}</span></div>
        <div class="total-row grand"><span>Grand Total:</span><span class="text-gold fw-700">${fmt(o.total || 0, 'USD')}</span></div>
      </div>
      
      ${o.notes ? `
        <hr style="border-color: var(--border); margin: 16px 0;" />
        <div>
          <div style="color: var(--text-muted); font-size: 0.8rem; text-transform: uppercase; margin-bottom: 4px;">Notes</div>
          <div style="background: rgba(255,255,255,0.02); border: 1px solid var(--border); border-radius: 8px; padding: 10px; font-size: 0.9rem;">${escapeHtml(o.notes)}</div>
        </div>
      ` : ''}
    </div>
  `, `
    <button class="btn btn-outline" onclick="closeModal('orderDetailsModal')">Close</button>
    <button class="btn btn-gold" onclick="closeModal('orderDetailsModal'); printOrder('${o.id}')">${ICONS.printer} Print Invoice</button>
  `, 'lg');
  
  const existing = document.getElementById('orderDetailsModal');
  if (existing) {
    existing.closest('.modal-overlay').remove();
  }
  
  document.getElementById('modalContainer').insertAdjacentHTML('beforeend', modalHtml);
  openModal('orderDetailsModal');
};

document.addEventListener('DOMContentLoaded', () => {
  initApp();
  initClearButtons();
});

