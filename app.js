(function () {
  'use strict';

  const STORAGE_KEY = 'hisabati_uae_pwa_v1';
  const THEME_KEY = 'hisabati_uae_theme';
  const MONTHS_AR = [
    'يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو',
    'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'
  ];
  const CHART_VARS = [
    'var(--chart-1)', 'var(--chart-2)', 'var(--chart-3)',
    'var(--chart-4)', 'var(--chart-5)', 'var(--chart-6)'
  ];

  const DEFAULT_CATEGORIES = [
    { id: 'inc_salary', name: 'راتب شهري', type: 'income', builtin: true },
    { id: 'inc_bonus', name: 'بونص / أوفر تايم', type: 'income', builtin: true },
    { id: 'inc_side', name: 'شغل إضافي / فريلانس', type: 'income', builtin: true },
    { id: 'inc_other', name: 'دخل آخر', type: 'income', builtin: true },
    { id: 'exp_rent', name: 'إيجار وسكن', type: 'expense', builtin: true },
    { id: 'exp_family', name: 'تحويلات لمصر / الأهل', type: 'expense', builtin: true },
    { id: 'exp_groceries', name: 'أكل وبقالة', type: 'expense', builtin: true },
    { id: 'exp_utilities', name: 'كهرباء ومياه (ديوا/سيوا)', type: 'expense', builtin: true },
    { id: 'exp_transport', name: 'مواصلات / بنزين / سالك', type: 'expense', builtin: true },
    { id: 'exp_telecom', name: 'اتصالات وإنترنت', type: 'expense', builtin: true },
    { id: 'exp_dining', name: 'مطاعم وكافيهات', type: 'expense', builtin: true },
    { id: 'exp_shopping', name: 'تسوق وملابس', type: 'expense', builtin: true },
    { id: 'exp_health', name: 'صحة وعلاج', type: 'expense', builtin: true },
    { id: 'exp_entertainment', name: 'ترفيه وفسح', type: 'expense', builtin: true },
    { id: 'exp_debt', name: 'أقساط / بطاقة ائتمان', type: 'expense', builtin: true },
    { id: 'exp_other', name: 'مصاريف أخرى', type: 'expense', builtin: true }
  ];

  function generateDemoTransactions(year) {
    const list = [];
    let counter = 1;
    const push = (m, d, type, categoryId, amount, note, payment, recurring) => {
      list.push({
        id: `demo_${counter++}`,
        type,
        categoryId,
        amount,
        date: `${year}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`,
        note,
        payment,
        recurring: !!recurring
      });
    };

    const dining = [480, 390, 560, 420, 610, 450, 720, 530, 380, 460, 590, 680];
    const groceries = [980, 920, 1180, 1020, 950, 1090, 1140, 1010, 960, 1050, 1120, 1210];
    const utilities = [310, 290, 330, 380, 460, 540, 620, 650, 560, 430, 340, 320];
    const transport = [420, 390, 450, 410, 430, 460, 490, 440, 400, 420, 450, 480];
    const shopping = [280, 0, 550, 220, 340, 890, 410, 260, 310, 190, 640, 750];

    for (let m = 0; m < 12; m++) {
      push(m, 1, 'income', 'inc_salary', 10000, 'الراتب الشهري', 'تحويل بنكي', true);
      if (m === 2 || m === 11) {
        push(m, 15, 'income', 'inc_bonus', m === 11 ? 3000 : 1200, m === 11 ? 'بونص نهاية السنة' : 'أوفر تايم', 'تحويل بنكي', false);
      }
      if (m === 6) push(m, 12, 'income', 'inc_side', 1500, 'مشروع جانبي', 'تحويل بنكي', false);
      push(m, 2, 'expense', 'exp_rent', 2800, 'إيجار السكن الشهري', 'تحويل بنكي', true);
      push(m, 3, 'expense', 'exp_family', 2200, 'تحويل للأهل', 'صرافة', true);
      push(m, 5, 'expense', 'exp_telecom', 250, 'باقة اتصالات وإنترنت', 'بطاقة / Apple Pay', true);
      push(m, 7, 'expense', 'exp_utilities', utilities[m], 'فاتورة الكهرباء والمياه', 'بطاقة / Apple Pay', true);
      push(m, 10, 'expense', 'exp_groceries', groceries[m], 'مقاضي كارفور ولولو', 'بطاقة / Apple Pay', false);
      push(m, 14, 'expense', 'exp_transport', transport[m], 'بنزين وسالك / مترو', 'بطاقة / Apple Pay', false);
      push(m, 18, 'expense', 'exp_dining', dining[m], 'مطاعم وكافيهات', 'بطاقة / Apple Pay', false);
      if (shopping[m] > 0) {
        push(m, 22, 'expense', 'exp_shopping', shopping[m], m === 5 ? 'هدايا للسفر' : 'ملابس ومشتريات شخصية', 'بطاقة / Apple Pay', false);
      }
      if (m === 4 || m === 9) {
        push(m, 25, 'expense', 'exp_health', m === 4 ? 320 : 180, 'صيدلية وكشف طبي', 'كاش', false);
      }
    }
    return list;
  }

  function createDefaultState(withDemo = true) {
    return {
      transactions: withDemo ? generateDemoTransactions(new Date().getFullYear()) : [],
      categories: DEFAULT_CATEGORIES.map(c => ({ ...c })),
      budgets: {
        exp_rent: 3000,
        exp_family: 2500,
        exp_groceries: 1200,
        exp_utilities: 600,
        exp_transport: 500,
        exp_dining: 600,
        exp_shopping: 500
      },
      settings: {
        savingsGoal: 2000,
        defaultSalary: 10000,
        secondaryCurrency: { enabled: false, label: 'ج.م', rate: 13.5 }
      },
      isDemo: withDemo,
      demoDismissed: false
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return createDefaultState(true);
      const parsed = JSON.parse(raw);
      if (!parsed || !Array.isArray(parsed.transactions)) return createDefaultState(true);
      if (!Array.isArray(parsed.categories) || parsed.categories.length === 0) {
        parsed.categories = DEFAULT_CATEGORIES.map(c => ({ ...c }));
      }
      parsed.budgets = parsed.budgets || {};
      parsed.settings = Object.assign(
        { savingsGoal: 2000, defaultSalary: 10000, secondaryCurrency: { enabled: false, label: 'ج.م', rate: 13.5 } },
        parsed.settings || {}
      );
      parsed.settings.secondaryCurrency = Object.assign(
        { enabled: false, label: 'ج.م', rate: 13.5 },
        parsed.settings.secondaryCurrency || {}
      );
      return parsed;
    } catch {
      return createDefaultState(true);
    }
  }

  let state = loadState();
  const today = new Date();
  let activeTab = 'monthly';
  let selectedYear = today.getFullYear();
  let selectedMonth = today.getMonth();
  let modalType = 'expense';
  let confirmCallback = null;
  let toastTimer = null;
  let deferredInstallPrompt = null;
  let filterState = { search: '', type: 'all', category: 'all', period: 'month' };

  function saveState() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch {}
  }

  // Theme management
  function applyTheme(theme) {
    if (theme === 'dark' || theme === 'light') {
      document.documentElement.setAttribute('data-theme', theme);
    } else {
      document.documentElement.removeAttribute('data-theme');
    }
    const isDark = theme === 'dark' || (!theme && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', isDark ? '#0b1412' : '#0F766E');
    const icon = document.getElementById('themeIcon');
    if (icon) {
      icon.innerHTML = isDark
        ? '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>'
        : '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>';
    }
  }

  function initTheme() {
    let saved = null;
    try { saved = localStorage.getItem(THEME_KEY); } catch {}
    applyTheme(saved);
  }

  function toggleTheme() {
    const curAttr = document.documentElement.getAttribute('data-theme');
    const sysDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    const isCurrentlyDark = curAttr === 'dark' || (!curAttr && sysDark);
    const next = isCurrentlyDark ? 'light' : 'dark';
    try { localStorage.setItem(THEME_KEY, next); } catch {}
    applyTheme(next);
  }

  // PWA Installation Detection
  function isStandaloneMode() {
    return window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
  }

  function isIOS() {
    return /iphone|ipad|ipod/i.test(window.navigator.userAgent);
  }

  function updateInstallUI() {
    const btnInstall = document.getElementById('btnInstallApp');
    const btnHeader = document.getElementById('btnInstallHeader');
    const statusText = document.getElementById('installStatusText');
    const iosGuide = document.getElementById('iosInstallGuide');
    const androidGuide = document.getElementById('androidManualGuide');

    if (isStandaloneMode()) {
      statusText.textContent = 'التطبيق مثبت بالفعل على تليفونك ويعمل بدون إنترنت.';
      btnInstall.classList.add('hidden');
      btnHeader.classList.add('hidden');
      iosGuide.classList.add('hidden');
      androidGuide.classList.add('hidden');
      return;
    }

    if (deferredInstallPrompt) {
      statusText.textContent = 'جاهز للتثبيت مباشرة على شاشة تليفونك.';
      btnInstall.classList.remove('hidden');
      btnHeader.classList.remove('hidden');
      iosGuide.classList.add('hidden');
      androidGuide.classList.add('hidden');
    } else if (isIOS()) {
      statusText.textContent = 'يمكنك إضافته لشاشة الآيفون الرئيسية ليعمل كتطبيق مستقل.';
      btnInstall.classList.add('hidden');
      btnHeader.classList.add('hidden');
      iosGuide.classList.remove('hidden');
      androidGuide.classList.add('hidden');
    } else {
      statusText.textContent = 'افتح الرابط على تليفونك لتثبيته كأيقونة تطبيق مستقلة.';
      btnInstall.classList.add('hidden');
      btnHeader.classList.add('hidden');
      iosGuide.classList.add('hidden');
      androidGuide.classList.remove('hidden');
    }
  }

  async function triggerInstall() {
    if (!deferredInstallPrompt) return;
    deferredInstallPrompt.prompt();
    const result = await deferredInstallPrompt.userChoice;
    deferredInstallPrompt = null;
    if (result && result.outcome === 'accepted') {
      showToast('تم تثبيت التطبيق على تليفونك!', 'success');
    }
    updateInstallUI();
  }

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredInstallPrompt = e;
    updateInstallUI();
  });
  window.addEventListener('appinstalled', () => {
    deferredInstallPrompt = null;
    showToast('أهلاً بيك في تطبيق حساباتي!', 'success');
    updateInstallUI();
  });

  // Service Worker Registration
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    });
  }

  // Online / Offline indicator
  function updateNetworkBanner() {
    document.getElementById('offlineBanner').classList.toggle('hidden', navigator.onLine);
  }
  window.addEventListener('online', updateNetworkBanner);
  window.addEventListener('offline', updateNetworkBanner);

  // Formatters & Helpers
  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function formatNum(val, decimals = 0) {
    return Number(val || 0).toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
  }
  function formatAED(val) {
    const rounded = Math.round(Number(val || 0) * 100) / 100;
    const hasDec = Math.abs(rounded % 1) > 0.001;
    return `${formatNum(rounded, hasDec ? 2 : 0)} د.إ`;
  }
  function formatSecondary(val) {
    const sec = state.settings.secondaryCurrency;
    if (!sec.enabled || !sec.rate) return '';
    return `≈ ${formatNum(Math.round(Number(val || 0) * Number(sec.rate)))} ${escapeHtml(sec.label || '')}`;
  }
  function getCategory(id) {
    return state.categories.find(c => c.id === id) || { id, name: 'غير مصنف', type: 'expense' };
  }
  function getCategoryColor(catId) {
    const idx = state.categories.findIndex(c => c.id === catId);
    return CHART_VARS[(idx >= 0 ? idx : 0) % CHART_VARS.length];
  }
  function parseYM(dateStr) {
    if (!dateStr || typeof dateStr !== 'string') return { y: 0, m: 0 };
    const p = dateStr.split('-');
    return { y: parseInt(p[0], 10) || 0, m: (parseInt(p[1], 10) || 1) - 1 };
  }
  function getMonthTransactions(y, m) {
    return state.transactions.filter(tx => {
      const p = parseYM(tx.date);
      return p.y === y && p.m === m;
    }).sort((a, b) => (b.date || '').localeCompare(a.date || ''));
  }
  function getYearTransactions(y) {
    return state.transactions.filter(tx => parseYM(tx.date).y === y)
      .sort((a, b) => (b.date || '').localeCompare(a.date || ''));
  }
  function calcTotals(list) {
    let income = 0, expense = 0;
    for (const tx of list) {
      const amt = Number(tx.amount) || 0;
      if (tx.type === 'income') income += amt;
      else expense += amt;
    }
    const savings = income - expense;
    const rate = income > 0 ? (savings / income) * 100 : 0;
    return { income, expense, savings, rate };
  }

  function showToast(msg, type = 'info') {
    const el = document.getElementById('toast');
    const dot = type === 'success' ? 'var(--success)' : type === 'error' ? 'var(--error)' : 'var(--primary)';
    el.innerHTML = `<span style="width:8px;height:8px;border-radius:999px;background:${dot};flex-shrink:0"></span><span>${escapeHtml(msg)}</span>`;
    el.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.add('hidden'), 3000);
  }

  function openConfirm(title, message, onConfirm, okLabel = 'تأكيد') {
    document.getElementById('confirmTitle').textContent = title;
    document.getElementById('confirmMessage').textContent = message;
    document.getElementById('btnConfirmOk').textContent = okLabel;
    confirmCallback = onConfirm;
    document.getElementById('confirmModal').classList.remove('hidden');
  }
  function closeConfirm() {
    confirmCallback = null;
    document.getElementById('confirmModal').classList.add('hidden');
  }

  const tooltipEl = document.getElementById('chartTooltip');
  function showTooltip(e, html) {
    tooltipEl.innerHTML = html;
    tooltipEl.classList.remove('hidden');
    tooltipEl.style.left = `${e.clientX}px`;
    tooltipEl.style.top = `${e.clientY}px`;
  }
  function hideTooltip() { tooltipEl.classList.add('hidden'); }

  function kpiCard({ label, value, sub, badge, badgeClass, valueClass = '', secondary = '' }) {
    return `
      <div class="kpi">
        <div class="kpi-top">
          <span class="kpi-label truncate">${escapeHtml(label)}</span>
          ${badge ? `<span class="badge tabular ${badgeClass}">${escapeHtml(badge)}</span>` : ''}
        </div>
        <div>
          <div class="kpi-val tabular truncate ${valueClass}">${escapeHtml(value)}</div>
          ${secondary ? `<div class="kpi-sec tabular">${secondary}</div>` : ''}
        </div>
        ${sub ? `<div class="kpi-sub truncate">${escapeHtml(sub)}</div>` : ''}
      </div>
    `;
  }

  function renderTxRow(tx) {
    const cat = getCategory(tx.categoryId);
    const isInc = tx.type === 'income';
    const sec = formatSecondary(tx.amount);
    return `
      <div class="tx-row">
        <div class="tx-left">
          <span class="tx-dot" style="background:${isInc ? 'var(--success)' : getCategoryColor(tx.categoryId)}"></span>
          <div style="min-width:0;flex:1">
            <div class="tx-title">
              <span class="truncate">${escapeHtml(tx.note || cat.name)}</span>
              ${tx.recurring ? '<span class="badge tint-primary">ثابت</span>' : ''}
            </div>
            <div class="tx-meta">
              <span>${escapeHtml(cat.name)}</span>
              <span class="tabular">• ${escapeHtml(tx.date)}</span>
              ${tx.payment ? `<span>• ${escapeHtml(tx.payment)}</span>` : ''}
            </div>
          </div>
        </div>
        <div class="tx-right">
          <div class="tx-amount-col">
            <div class="tx-amount tabular ${isInc ? 'text-success' : ''}">${isInc ? '+' : '-'}${escapeHtml(formatAED(tx.amount))}</div>
            ${sec ? `<div class="kpi-sec tabular">${sec}</div>` : ''}
          </div>
          <div class="tx-actions no-print">
            <button type="button" data-edit="${escapeHtml(tx.id)}" class="btn btn-icon btn-ghost" style="width:32px;height:32px" title="تعديل" aria-label="تعديل">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/></svg>
            </button>
            <button type="button" data-delete="${escapeHtml(tx.id)}" class="btn btn-icon btn-ghost" style="width:32px;height:32px" title="حذف" aria-label="حذف">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
            </button>
          </div>
        </div>
      </div>
    `;
  }

  function emptyHtml(title, desc, showAdd = true) {
    return `
      <div class="empty">
        <h3>${escapeHtml(title)}</h3>
        <p>${escapeHtml(desc)}</p>
        ${showAdd ? '<button type="button" data-open-add="1" class="btn btn-primary btn-sm no-print">+ إضافة أول عملية</button>' : ''}
      </div>
    `;
  }

  function renderChrome() {
    document.getElementById('demoBanner').classList.toggle('hidden', !(state.isDemo && !state.demoDismissed));
    document.querySelectorAll('[data-tab]').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.tab === activeTab);
    });
    document.querySelectorAll('.tab-view').forEach(v => {
      v.classList.toggle('hidden', v.id !== `view-${activeTab}`);
    });
  }

  function renderMonthly() {
    document.getElementById('currentMonthLabel').textContent = `${MONTHS_AR[selectedMonth]} ${selectedYear}`;
    const list = getMonthTransactions(selectedYear, selectedMonth);
    const totals = calcTotals(list);
    const prevDate = new Date(selectedYear, selectedMonth - 1, 1);
    const prevTotals = calcTotals(getMonthTransactions(prevDate.getFullYear(), prevDate.getMonth()));
    const expDiff = prevTotals.expense > 0 ? totals.expense - prevTotals.expense : null;
    const goal = Number(state.settings.savingsGoal) || 0;
    const goalPct = goal > 0 ? Math.min(100, Math.max(0, (totals.savings / goal) * 100)) : 0;

    document.getElementById('monthlyKpis').innerHTML = [
      kpiCard({
        label: 'إجمالي الدخل',
        value: formatAED(totals.income),
        secondary: formatSecondary(totals.income),
        sub: `${list.filter(t => t.type === 'income').length} عملية دخل`,
        valueClass: 'text-success'
      }),
      kpiCard({
        label: 'إجمالي المصروفات',
        value: formatAED(totals.expense),
        secondary: formatSecondary(totals.expense),
        badge: expDiff !== null ? `${expDiff <= 0 ? '↓' : '↑'} ${formatNum(Math.abs(expDiff))}` : '',
        badgeClass: expDiff !== null ? (expDiff <= 0 ? 'tint-success' : 'tint-error') : '',
        sub: expDiff !== null ? `مقارنة بـ ${MONTHS_AR[prevDate.getMonth()]}` : `${list.filter(t => t.type === 'expense').length} عملية صرف`
      }),
      kpiCard({
        label: totals.savings >= 0 ? 'صافي التوفير' : 'عجز الميزانية',
        value: `${totals.savings < 0 ? '-' : ''}${formatAED(Math.abs(totals.savings))}`,
        secondary: formatSecondary(totals.savings),
        badge: totals.income > 0 ? `${Math.round(totals.rate)}%` : '',
        badgeClass: totals.savings >= 0 ? 'tint-success' : 'tint-error',
        sub: totals.savings >= 0 ? 'اللي وفرته الشهر ده' : 'الصرف أعلى من الدخل!',
        valueClass: totals.savings >= 0 ? 'text-success' : 'text-error'
      }),
      kpiCard({
        label: 'المتبقي لهدف التوفير',
        value: goal > 0 ? (totals.savings >= goal ? 'حققت الهدف!' : formatAED(goal - totals.savings)) : 'غير محدد',
        secondary: goal > 0 && totals.savings < goal ? formatSecondary(goal - totals.savings) : '',
        badge: goal > 0 ? `${Math.round(goalPct)}%` : '',
        badgeClass: totals.savings >= goal ? 'tint-success' : 'tint-warning',
        sub: goal > 0 ? `الهدف: ${formatAED(goal)}` : 'حدده من الميزانية'
      })
    ].join('');

    const catMap = {};
    for (const tx of list) {
      if (tx.type !== 'expense') continue;
      catMap[tx.categoryId] = (catMap[tx.categoryId] || 0) + (Number(tx.amount) || 0);
    }
    const sortedCats = Object.entries(catMap)
      .map(([id, amt]) => ({ id, name: getCategory(id).name, amount: amt, budget: Number(state.budgets[id]) || 0 }))
      .sort((a, b) => b.amount - a.amount);

    document.getElementById('monthlyCatCount').textContent = sortedCats.length ? `${sortedCats.length} بنود` : '';
    const donutArea = document.getElementById('monthlyDonutArea');
    if (!sortedCats.length || totals.expense <= 0) {
      donutArea.innerHTML = `<div style="grid-column:1/-1">${emptyHtml('مفيش مصروفات للشهر ده', 'اضغط + لإضافة أول مصروف أو انسخ الثوابت من الشهر اللي فات')}</div>`;
    } else {
      const r = 64, circ = 2 * Math.PI * r;
      let off = 0;
      const slices = sortedCats.map((cat, i) => {
        const frac = cat.amount / totals.expense;
        const dash = frac * circ;
        const color = CHART_VARS[i % CHART_VARS.length];
        const el = `<circle class="donut-slice" cx="80" cy="80" r="${r}" fill="none" stroke="${color}" stroke-width="20" stroke-dasharray="${dash.toFixed(2)} ${circ.toFixed(2)}" stroke-dashoffset="${(-off).toFixed(2)}" data-tip-name="${escapeHtml(cat.name)}" data-tip-amt="${escapeHtml(formatAED(cat.amount))}" data-tip-pct="${(frac * 100).toFixed(1)}" />`;
        off += dash;
        return el;
      }).join('');

      const bars = sortedCats.map((cat, i) => {
        const pct = (cat.amount / totals.expense) * 100;
        const color = CHART_VARS[i % CHART_VARS.length];
        const over = cat.budget > 0 && cat.amount > cat.budget;
        const w = cat.budget > 0 ? Math.min(100, (cat.amount / cat.budget) * 100) : pct;
        return `
          <div style="display:flex;flex-direction:column;gap:4px">
            <div class="row-between" style="font-size:12px;gap:6px">
              <span style="display:flex;align-items:center;gap:6px;min-width:0;font-weight:600">
                <span class="tx-dot" style="background:${color};width:9px;height:9px"></span>
                <span class="truncate">${escapeHtml(cat.name)}</span>
              </span>
              <span class="tabular" style="display:flex;align-items:center;gap:8px;flex-shrink:0">
                <strong class="${over ? 'text-error' : ''}">${escapeHtml(formatAED(cat.amount))}</strong>
                <span class="text-muted" style="min-width:30px;text-align:end">${pct.toFixed(0)}%</span>
              </span>
            </div>
            <div class="progress"><div class="progress-fill" style="width:${w.toFixed(1)}%;background:${over ? 'var(--error)' : color}"></div></div>
            ${cat.budget > 0 ? `<div style="font-size:11px;color:var(--muted)" class="tabular">${over ? 'تجاوزت الميزانية! السقف:' : 'من ميزانية:'} ${escapeHtml(formatAED(cat.budget))}</div>` : ''}
          </div>
        `;
      }).join('');

      donutArea.innerHTML = `
        <div class="donut-wrap">
          <svg viewBox="0 0 160 160">${slices}</svg>
          <div class="donut-center">
            <span style="font-size:11px;color:var(--muted)">إجمالي الصرف</span>
            <span style="font-size:18px;font-weight:800" class="tabular">${escapeHtml(formatNum(Math.round(totals.expense)))}</span>
            <span style="font-size:11px;color:var(--muted)">د.إ</span>
          </div>
        </div>
        <div class="donut-list">${bars}</div>
      `;
    }

    const isCur = selectedYear === today.getFullYear() && selectedMonth === today.getMonth();
    const dim = new Date(selectedYear, selectedMonth + 1, 0).getDate();
    const dailyAvg = totals.expense / (isCur ? Math.max(1, today.getDate()) : dim);
    const overCats = sortedCats.filter(c => c.budget > 0 && c.amount > c.budget);

    document.getElementById('monthlyInsights').innerHTML = `
      <div class="insight-row">
        <span class="text-muted">متوسط الصرف اليومي</span>
        <strong class="tabular">${escapeHtml(formatAED(Math.round(dailyAvg)))}</strong>
      </div>
      <div class="insight-row">
        <span class="text-muted">أعلى بند مصروف</span>
        <strong class="truncate" style="max-width:150px">${sortedCats[0] ? escapeHtml(sortedCats[0].name) : '—'}</strong>
      </div>
      <div class="insight-row" style="border-bottom:none">
        <span class="text-muted">مقارنة بالشهر السابق</span>
        <strong class="tabular ${expDiff === null ? '' : expDiff <= 0 ? 'text-success' : 'text-error'}">
          ${expDiff === null ? 'لا توجد بيانات' : expDiff === 0 ? 'نفس المبلغ' : `${expDiff < 0 ? 'وفرت' : 'زاد'} ${escapeHtml(formatAED(Math.abs(expDiff)))}`}
        </strong>
      </div>
      <div class="insight-box ${overCats.length ? 'tint-error' : 'tint-success'}" style="margin-top:8px">
        ${overCats.length ? `تجاوزت الميزانية في: <strong>${overCats.map(c => escapeHtml(c.name)).join('، ')}</strong>` : (sortedCats.length ? 'ممتاز! جميع البنود ضمن الميزانية.' : 'ابدأ بتسجيل مصروفاتك اليوم.')}
      </div>
    `;

    document.getElementById('monthlyGoalBox').innerHTML = goal > 0 ? `
      <div class="row-between" style="font-size:12px">
        <span class="text-muted">هدف التوفير الشهري</span>
        <strong class="tabular">${Math.round(goalPct)}%</strong>
      </div>
      <div class="progress progress-lg"><div class="progress-fill" style="width:${goalPct.toFixed(1)}%;background:${totals.savings >= goal ? 'var(--success)' : 'var(--primary)'}"></div></div>
      <div style="font-size:12px;color:var(--muted)" class="tabular">${escapeHtml(formatAED(Math.max(0, totals.savings)))} من أصل ${escapeHtml(formatAED(goal))}</div>
    ` : `<div style="font-size:12px;color:var(--muted)">حدد هدف توفير شهري من <button type="button" data-goto="budget" class="text-link">الميزانية</button>.</div>`;

    document.getElementById('monthlyTxSubtitle').textContent = list.length ? `${list.length} عملية في ${MONTHS_AR[selectedMonth]}` : 'لا توجد عمليات';
    document.getElementById('monthlyTxList').innerHTML = list.length
      ? `<div class="tx-list">${list.slice(0, 12).map(renderTxRow).join('')}</div>` +
        (list.length > 12 ? `<div style="padding:10px;text-align:center;border-top:1px solid var(--card-border)"><button type="button" data-goto="transactions" class="text-link">عرض باقي العمليات (${list.length - 12})</button></div>` : '')
      : emptyHtml('لسه مسجلتش عمليات الشهر ده', 'اضغط زرار + لإضافة راتبك أو مصاريفك');
  }

  function renderAnnual() {
    document.getElementById('currentYearLabel').textContent = selectedYear;
    const yearList = getYearTransactions(selectedYear);
    const yt = calcTotals(yearList);
    const months = MONTHS_AR.map((name, idx) => {
      const ml = yearList.filter(tx => parseYM(tx.date).m === idx);
      return { idx, name, count: ml.length, ...calcTotals(ml) };
    });
    const active = months.filter(m => m.count > 0);
    const div = Math.max(1, active.length);

    document.getElementById('annualKpis').innerHTML = [
      kpiCard({ label: `إجمالي دخل ${selectedYear}`, value: formatAED(yt.income), secondary: formatSecondary(yt.income), sub: `متوسط شهري: ${formatAED(Math.round(yt.income / div))}`, valueClass: 'text-success' }),
      kpiCard({ label: `إجمالي مصروفات ${selectedYear}`, value: formatAED(yt.expense), secondary: formatSecondary(yt.expense), sub: `متوسط شهري: ${formatAED(Math.round(yt.expense / div))}` }),
      kpiCard({
        label: yt.savings >= 0 ? `إجمالي توفير ${selectedYear}` : `صافي العجز ${selectedYear}`,
        value: `${yt.savings < 0 ? '-' : ''}${formatAED(Math.abs(yt.savings))}`,
        secondary: formatSecondary(yt.savings),
        badge: yt.income > 0 ? `${Math.round(yt.rate)}%` : '',
        badgeClass: yt.savings >= 0 ? 'tint-success' : 'tint-error',
        sub: `من أصل ${active.length} شهور مسجلة`,
        valueClass: yt.savings >= 0 ? 'text-success' : 'text-error'
      }),
      kpiCard({ label: 'متوسط التوفير الشهري', value: `${yt.savings < 0 ? '-' : ''}${formatAED(Math.abs(Math.round(yt.savings / div)))}`, secondary: formatSecondary(Math.round(yt.savings / div)), sub: yt.savings >= 0 ? 'إيقاع ممتاز للاستمرار' : 'راجع أعلى بنود الصرف' })
    ].join('');

    const catMap = {};
    for (const tx of yearList) {
      if (tx.type !== 'expense') continue;
      catMap[tx.categoryId] = (catMap[tx.categoryId] || 0) + (Number(tx.amount) || 0);
    }
    const cats = Object.entries(catMap).map(([id, amount]) => ({ id, name: getCategory(id).name, amount })).sort((a, b) => b.amount - a.amount);
    const best = active.length ? [...active].sort((a, b) => b.savings - a.savings)[0] : null;
    const worst = active.length ? [...active].sort((a, b) => b.expense - a.expense)[0] : null;

    document.getElementById('annualHighlights').innerHTML = `
      <div class="kpi"><span class="kpi-label">أفضل شهر توفير</span><strong class="text-success" style="font-size:16px">${best ? escapeHtml(best.name) : '—'}</strong><span class="kpi-sub tabular">${best ? `وفرت فيه ${escapeHtml(formatAED(best.savings))}` : 'لا توجد بيانات'}</span></div>
      <div class="kpi"><span class="kpi-label">أعلى شهر مصروفات</span><strong class="text-error" style="font-size:16px">${worst ? escapeHtml(worst.name) : '—'}</strong><span class="kpi-sub tabular">${worst ? `صرفت فيه ${escapeHtml(formatAED(worst.expense))}` : 'لا توجد بيانات'}</span></div>
      <div class="kpi"><span class="kpi-label">أكبر بند سحب فلوس</span><strong style="font-size:16px" class="truncate">${cats[0] ? escapeHtml(cats[0].name) : '—'}</strong><span class="kpi-sub tabular">${cats[0] ? `${escapeHtml(formatAED(cats[0].amount))} (${((cats[0].amount / Math.max(1, yt.expense)) * 100).toFixed(0)}%)` : 'لا توجد بيانات'}</span></div>
    `;

    const maxVal = Math.max(1000, ...months.map(m => Math.max(m.income, m.expense, Math.abs(m.savings))));
    const svgW = 860, svgH = 260, padL = 54, padR = 14, padT = 20, padB = 40;
    const plotW = svgW - padL - padR, plotH = svgH - padT - padB, step = plotW / 12;
    let grid = '', bars = '';
    for (let i = 0; i <= 4; i++) {
      const val = (maxVal / 4) * i;
      const y = padT + plotH - (val / maxVal) * plotH;
      const lbl = val >= 1000 ? `${(val / 1000).toFixed(val % 1000 === 0 ? 0 : 1)}k` : Math.round(val);
      grid += `<line x1="${padL}" y1="${y.toFixed(1)}" x2="${svgW - padR}" y2="${y.toFixed(1)}" stroke="var(--card-border)" stroke-width="1"/>`;
      grid += `<text x="${padL - 8}" y="${(y + 4).toFixed(1)}" text-anchor="end" fill="var(--muted)" font-size="12">${lbl}</text>`;
    }
    months.forEach((m, i) => {
      const cx = padL + i * step + step / 2;
      const bw = 14;
      const h1 = (m.income / maxVal) * plotH;
      const h2 = (m.expense / maxVal) * plotH;
      const h3 = (Math.max(0, m.savings) / maxVal) * plotH;
      const op = m.count ? '0.92' : '0.15';
      bars += `
        <g class="month-bar-group" style="cursor:pointer" data-jump-month="${i}"
           data-tip-month="${escapeHtml(m.name)}"
           data-tip-inc="${escapeHtml(formatAED(m.income))}"
           data-tip-exp="${escapeHtml(formatAED(m.expense))}"
           data-tip-sav="${escapeHtml((m.savings < 0 ? '-' : '') + formatAED(Math.abs(m.savings)))}">
          <rect x="${(cx - step / 2 + 2).toFixed(1)}" y="${padT}" width="${(step - 4).toFixed(1)}" height="${plotH}" fill="transparent"/>
          <rect x="${(cx - bw * 1.5 - 2).toFixed(1)}" y="${(padT + plotH - h1).toFixed(1)}" width="${bw}" height="${Math.max(0, h1).toFixed(1)}" rx="3" fill="var(--success)" opacity="${op}"/>
          <rect x="${(cx - bw * 0.5).toFixed(1)}" y="${(padT + plotH - h2).toFixed(1)}" width="${bw}" height="${Math.max(0, h2).toFixed(1)}" rx="3" fill="var(--error)" opacity="${op}"/>
          <rect x="${(cx + bw * 0.5 + 2).toFixed(1)}" y="${(padT + plotH - h3).toFixed(1)}" width="${bw}" height="${Math.max(0, h3).toFixed(1)}" rx="3" fill="var(--primary)" opacity="${op}"/>
          <text x="${cx.toFixed(1)}" y="${svgH - 12}" text-anchor="middle" fill="var(--muted)" font-size="12">${escapeHtml(m.name)}</text>
        </g>`;
    });
    document.getElementById('annualChart').innerHTML = `<svg viewBox="0 0 ${svgW} ${svgH}" class="annual-chart-svg" dir="ltr">${grid}${bars}</svg>`;

    document.getElementById('annualCategoryBreakdown').innerHTML = cats.length ? cats.map((cat, i) => {
      const pct = yt.expense > 0 ? (cat.amount / yt.expense) * 100 : 0;
      const color = CHART_VARS[i % CHART_VARS.length];
      const sec = formatSecondary(cat.amount);
      return `
        <div style="display:flex;flex-direction:column;gap:5px">
          <div class="row-between" style="font-size:13px">
            <span style="display:flex;align-items:center;gap:8px;font-weight:600"><span class="tx-dot" style="background:${color}"></span>${escapeHtml(cat.name)}</span>
            <span class="tabular" style="display:flex;align-items:center;gap:10px">
              ${sec ? `<span class="text-muted desktop-only" style="font-size:12px">${sec}</span>` : ''}
              <strong>${escapeHtml(formatAED(cat.amount))}</strong>
              <span class="text-muted" style="font-size:12px;min-width:40px;text-align:end">${pct.toFixed(1)}%</span>
            </span>
          </div>
          <div class="progress"><div class="progress-fill" style="width:${pct.toFixed(1)}%;background:${color}"></div></div>
        </div>`;
    }).join('') : emptyHtml(`مفيش مصروفات مسجلة في ${selectedYear}`, 'سجل مصاريفك عشان تشوف ترتيبها السنوي', false);

    document.getElementById('annualTableBody').innerHTML = months.map(m => {
      const ok = m.count > 0;
      const badge = !ok ? '<span class="badge tint-muted">بدون بيانات</span>'
        : m.savings > 0 ? '<span class="badge tint-success">فائض</span>'
        : m.savings === 0 ? '<span class="badge tint-warning">متعادل</span>'
        : '<span class="badge tint-error">عجز</span>';
      return `
        <tr data-jump-month="${m.idx}">
          <td><strong>${escapeHtml(m.name)}</strong></td>
          <td class="tabular text-success">${ok ? escapeHtml(formatAED(m.income)) : '—'}</td>
          <td class="tabular">${ok ? escapeHtml(formatAED(m.expense)) : '—'}</td>
          <td class="tabular ${ok ? (m.savings >= 0 ? 'text-success' : 'text-error') : ''}"><strong>${ok ? `${m.savings < 0 ? '-' : ''}${escapeHtml(formatAED(Math.abs(m.savings)))}` : '—'}</strong></td>
          <td class="tabular text-muted">${ok && m.income > 0 ? `${Math.round(m.rate)}%` : '—'}</td>
          <td>${badge}</td>
        </tr>`;
    }).join('');

    document.getElementById('annualTableFoot').innerHTML = `
      <tr>
        <td>إجمالي ${selectedYear}</td>
        <td class="tabular text-success">${escapeHtml(formatAED(yt.income))}</td>
        <td class="tabular">${escapeHtml(formatAED(yt.expense))}</td>
        <td class="tabular ${yt.savings >= 0 ? 'text-success' : 'text-error'}">${yt.savings < 0 ? '-' : ''}${escapeHtml(formatAED(Math.abs(yt.savings)))}</td>
        <td class="tabular">${yt.income > 0 ? `${Math.round(yt.rate)}%` : '—'}</td>
        <td class="text-muted" style="font-size:12px">${active.length} شهر</td>
      </tr>`;
  }

  function renderTransactions() {
    const sel = document.getElementById('filterCategory');
    const prev = filterState.category;
    sel.innerHTML = '<option value="all">كل الفئات</option>' +
      state.categories.map(c => `<option value="${escapeHtml(c.id)}">${escapeHtml(c.name)} (${c.type === 'income' ? 'دخل' : 'مصروف'})</option>`).join('');
    sel.value = state.categories.some(c => c.id === prev) ? prev : 'all';

    let list = [...state.transactions];
    if (filterState.period === 'month') {
      list = list.filter(tx => { const p = parseYM(tx.date); return p.y === selectedYear && p.m === selectedMonth; });
    } else if (filterState.period === 'year') {
      list = list.filter(tx => parseYM(tx.date).y === selectedYear);
    }
    if (filterState.type !== 'all') list = list.filter(tx => tx.type === filterState.type);
    if (filterState.category !== 'all') list = list.filter(tx => tx.categoryId === filterState.category);
    const q = filterState.search.trim().toLowerCase();
    if (q) {
      list = list.filter(tx =>
        (tx.note || '').toLowerCase().includes(q) ||
        getCategory(tx.categoryId).name.toLowerCase().includes(q) ||
        (tx.payment || '').toLowerCase().includes(q)
      );
    }
    list.sort((a, b) => (b.date || '').localeCompare(a.date || ''));
    const t = calcTotals(list);
    document.getElementById('filterSummary').textContent =
      `${list.length} عملية • دخل: ${formatAED(t.income)} • مصروف: ${formatAED(t.expense)} • صافي: ${t.savings < 0 ? '-' : ''}${formatAED(Math.abs(t.savings))}`;
    document.getElementById('allTxList').innerHTML = list.length
      ? `<div class="tx-list">${list.map(renderTxRow).join('')}</div>`
      : emptyHtml('لا توجد عمليات مطابقة', 'غير الفلاتر أو أضف عملية جديدة');
  }

  function renderBudget() {
    const goal = Number(state.settings.savingsGoal) || 0;
    const sal = Number(state.settings.defaultSalary) || 0;
    document.getElementById('inputSavingsGoal').value = goal;
    document.getElementById('inputDefaultSalary').value = sal;
    document.getElementById('goalHint').textContent = sal > 0 ? `متاح لك صرف حتى ${formatAED(Math.max(0, sal - goal))} شهرياً (نسبة توفير ${Math.round((goal / sal) * 100)}%).` : '';
    document.getElementById('categoryBudgetList').innerHTML = state.categories.filter(c => c.type === 'expense').map(cat => `
      <div class="budget-item">
        <span style="font-weight:600;font-size:13px" class="truncate">${escapeHtml(cat.name)}</span>
        <div style="display:flex;align-items:center;gap:6px;flex-shrink:0">
          <input type="number" min="0" step="50" data-budget-id="${escapeHtml(cat.id)}" value="${Number(state.budgets[cat.id]) || 0}" class="input budget-input tabular" />
          <span class="text-muted" style="font-size:12px">د.إ</span>
        </div>
      </div>`).join('');
    document.getElementById('manageCategoriesList').innerHTML = state.categories.map(cat => `
      <span class="chip">
        <span class="tx-dot" style="width:8px;height:8px;background:${cat.type === 'income' ? 'var(--success)' : 'var(--primary)'}"></span>
        ${escapeHtml(cat.name)}
        ${!cat.builtin ? `<button type="button" class="chip-del" data-del-cat="${escapeHtml(cat.id)}" aria-label="حذف">×</button>` : ''}
      </span>`).join('');
  }

  function renderSettings() {
    updateInstallUI();
    const sec = state.settings.secondaryCurrency;
    document.getElementById('inputSecEnabled').checked = !!sec.enabled;
    document.getElementById('inputSecLabel').value = sec.label || 'ج.م';
    document.getElementById('inputSecRate').value = sec.rate || 13.5;
  }

  function renderAll() {
    renderChrome();
    if (activeTab === 'monthly') renderMonthly();
    else if (activeTab === 'annual') renderAnnual();
    else if (activeTab === 'transactions') renderTransactions();
    else if (activeTab === 'budget') renderBudget();
    else if (activeTab === 'settings') renderSettings();
  }

  function setModalType(type) {
    modalType = type;
    document.querySelectorAll('[data-tx-type]').forEach(btn => {
      btn.className = 'type-btn' + (btn.dataset.txType === type ? (type === 'income' ? ' active-income' : ' active-expense') : '');
    });
    document.getElementById('txCategory').innerHTML = state.categories
      .filter(c => c.type === type)
      .map(c => `<option value="${escapeHtml(c.id)}">${escapeHtml(c.name)}</option>`).join('');
  }

  function openTxModal(tx = null) {
    document.getElementById('txFormError').classList.add('hidden');
    if (tx) {
      document.getElementById('txModalTitle').textContent = 'تعديل العملية';
      document.getElementById('txId').value = tx.id;
      setModalType(tx.type);
      document.getElementById('txAmount').value = tx.amount;
      document.getElementById('txDate').value = tx.date;
      document.getElementById('txCategory').value = tx.categoryId;
      document.getElementById('txNote').value = tx.note || '';
      document.getElementById('txPayment').value = tx.payment || 'بطاقة / Apple Pay';
      document.getElementById('txRecurring').checked = !!tx.recurring;
    } else {
      document.getElementById('txModalTitle').textContent = 'إضافة عملية جديدة';
      document.getElementById('txId').value = '';
      setModalType('expense');
      document.getElementById('txAmount').value = '';
      document.getElementById('txDate').value = (selectedYear === today.getFullYear() && selectedMonth === today.getMonth())
        ? `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`
        : `${selectedYear}-${String(selectedMonth + 1).padStart(2, '0')}-01`;
      document.getElementById('txNote').value = '';
      document.getElementById('txPayment').value = 'بطاقة / Apple Pay';
      document.getElementById('txRecurring').checked = false;
    }
    document.getElementById('txModal').classList.remove('hidden');
    setTimeout(() => document.getElementById('txAmount').focus(), 50);
  }
  function closeTxModal() { document.getElementById('txModal').classList.add('hidden'); }

  function downloadFile(filename, content, mime) {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = filename;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 500);
  }
  function exportCsv(list, filename) {
    const hdr = ['التاريخ', 'النوع', 'الفئة', 'الوصف', 'المبلغ (د.إ)', 'طريقة الدفع', 'ثابت شهرياً'];
    const cell = v => `"${String(v == null ? '' : v).replace(/"/g, '""')}"`;
    const rows = list.slice().sort((a, b) => (a.date || '').localeCompare(b.date || ''))
      .map(tx => [tx.date, tx.type === 'income' ? 'دخل' : 'مصروف', getCategory(tx.categoryId).name, tx.note || '', tx.amount, tx.payment || '', tx.recurring ? 'نعم' : 'لا'].map(cell).join(','));
    downloadFile(filename, '\uFEFF' + [hdr.map(cell).join(','), ...rows].join('\r\n'), 'text/csv;charset=utf-8;');
    showToast('تم تصدير ملف Excel (CSV)', 'success');
  }

  // Wire events
  document.querySelectorAll('[data-tab]').forEach(btn => {
    btn.addEventListener('click', () => { activeTab = btn.dataset.tab; renderAll(); window.scrollTo({ top: 0, behavior: 'smooth' }); });
  });
  document.getElementById('btnThemeToggle').addEventListener('click', toggleTheme);
  document.getElementById('btnInstallApp').addEventListener('click', triggerInstall);
  document.getElementById('btnInstallHeader').addEventListener('click', triggerInstall);
  document.getElementById('btnOpenAdd').addEventListener('click', () => openTxModal(null));
  document.getElementById('fabAdd').addEventListener('click', () => openTxModal(null));
  document.getElementById('btnCloseModal').addEventListener('click', closeTxModal);
  document.getElementById('btnCancelModal').addEventListener('click', closeTxModal);
  document.getElementById('txModal').addEventListener('click', (e) => { if (e.target.id === 'txModal') closeTxModal(); });
  document.querySelectorAll('[data-tx-type]').forEach(btn => btn.addEventListener('click', () => setModalType(btn.dataset.txType)));

  document.getElementById('btnStartFresh').addEventListener('click', () => {
    openConfirm('البدء من الصفر', 'سيتم مسح البيانات التجريبية لتبدأ بتسجيل حساباتك الحقيقية. متأكد؟', () => {
      state.transactions = []; state.isDemo = false; state.demoDismissed = true;
      saveState(); renderAll(); showToast('جاهز — ابدأ بتسجيل مصاريفك!', 'success');
    }, 'ابدأ من الصفر');
  });
  document.getElementById('btnDismissDemo').addEventListener('click', () => { state.demoDismissed = true; saveState(); renderChrome(); });

  document.getElementById('btnPrevMonth').addEventListener('click', () => { selectedMonth--; if (selectedMonth < 0) { selectedMonth = 11; selectedYear--; } renderMonthly(); });
  document.getElementById('btnNextMonth').addEventListener('click', () => { selectedMonth++; if (selectedMonth > 11) { selectedMonth = 0; selectedYear++; } renderMonthly(); });
  document.getElementById('btnJumpCurrentMonth').addEventListener('click', () => { selectedYear = today.getFullYear(); selectedMonth = today.getMonth(); renderMonthly(); });
  document.getElementById('btnPrevYear').addEventListener('click', () => { selectedYear--; renderAnnual(); });
  document.getElementById('btnNextYear').addEventListener('click', () => { selectedYear++; renderAnnual(); });

  document.getElementById('btnCopyRecurring').addEventListener('click', () => {
    const prev = new Date(selectedYear, selectedMonth - 1, 1);
    const srcList = getMonthTransactions(prev.getFullYear(), prev.getMonth()).filter(t => t.recurring);
    if (!srcList.length) { showToast(`مفيش عمليات ثابتة في ${MONTHS_AR[prev.getMonth()]}`, 'info'); return; }
    const curList = getMonthTransactions(selectedYear, selectedMonth);
    const maxDay = new Date(selectedYear, selectedMonth + 1, 0).getDate();
    let added = 0;
    srcList.forEach(src => {
      const dup = curList.some(t => t.recurring && t.type === src.type && t.categoryId === src.categoryId && t.note === src.note && Number(t.amount) === Number(src.amount));
      if (!dup) {
        const d = Math.min(parseInt((src.date || '01-01-01').split('-')[2], 10) || 1, maxDay);
        state.transactions.push({
          id: `tx_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
          type: src.type, categoryId: src.categoryId, amount: src.amount,
          date: `${selectedYear}-${String(selectedMonth + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`,
          note: src.note, payment: src.payment, recurring: true
        });
        added++;
      }
    });
    if (added) { state.isDemo = false; saveState(); renderMonthly(); showToast(`تم نسخ ${added} عملية ثابتة`, 'success'); }
    else showToast('الثوابت منسوخة بالفعل للشهر ده', 'info');
  });

  document.getElementById('txForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const amt = parseFloat(document.getElementById('txAmount').value);
    const date = document.getElementById('txDate').value;
    const categoryId = document.getElementById('txCategory').value;
    const note = document.getElementById('txNote').value.trim();
    const payment = document.getElementById('txPayment').value;
    const recurring = document.getElementById('txRecurring').checked;
    const errEl = document.getElementById('txFormError');
    if (!amt || amt <= 0) { errEl.textContent = 'اكتب مبلغ صحيح أكبر من صفر.'; errEl.classList.remove('hidden'); return; }
    if (!date) { errEl.textContent = 'اختر التاريخ.'; errEl.classList.remove('hidden'); return; }
    const id = document.getElementById('txId').value;
    if (id) {
      const idx = state.transactions.findIndex(t => t.id === id);
      if (idx >= 0) state.transactions[idx] = { id, type: modalType, amount: amt, date, categoryId, note, payment, recurring };
      showToast('تم تحديث العملية', 'success');
    } else {
      state.transactions.push({ id: `tx_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`, type: modalType, amount: amt, date, categoryId, note, payment, recurring });
      const p = parseYM(date); selectedYear = p.y; selectedMonth = p.m;
      showToast('تمت إضافة العملية', 'success');
    }
    state.isDemo = false; saveState(); closeTxModal(); renderAll();
  });

  document.getElementById('btnPrintAnnual').addEventListener('click', () => window.print());
  document.getElementById('btnExportAnnualCsv').addEventListener('click', () => exportCsv(getYearTransactions(selectedYear), `مصروفات_${selectedYear}.csv`));
  document.getElementById('btnExportAllCsv').addEventListener('click', () => exportCsv(state.transactions, 'كل_المصروفات_الإمارات.csv'));
  document.getElementById('btnExportJson').addEventListener('click', () => {
    downloadFile(`نسخة_احتياطية_حساباتي_${today.toISOString().slice(0, 10)}.json`, JSON.stringify(state, null, 2), 'application/json');
    showToast('تم تحميل النسخة الاحتياطية', 'success');
  });
  document.getElementById('inputImportJson').addEventListener('change', (e) => {
    const file = e.target.files[0]; if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const imp = JSON.parse(reader.result);
        if (!imp || !Array.isArray(imp.transactions)) throw new Error('bad');
        openConfirm('استعادة نسخة', `سيتم استبدال البيانات بـ ${imp.transactions.length} عملية من الملف.`, () => {
          state = Object.assign(createDefaultState(false), imp); state.isDemo = false;
          saveState(); renderAll(); showToast('تمت استعادة البيانات بنجاح!', 'success');
        }, 'استعادة');
      } catch { showToast('ملف JSON غير صالح', 'error'); }
    };
    reader.readAsText(file); e.target.value = '';
  });

  document.getElementById('filterSearch').addEventListener('input', (e) => { filterState.search = e.target.value; renderTransactions(); });
  document.getElementById('filterType').addEventListener('change', (e) => { filterState.type = e.target.value; renderTransactions(); });
  document.getElementById('filterCategory').addEventListener('change', (e) => { filterState.category = e.target.value; renderTransactions(); });
  document.getElementById('filterPeriod').addEventListener('change', (e) => { filterState.period = e.target.value; renderTransactions(); });
  document.getElementById('btnResetFilters').addEventListener('click', () => {
    filterState = { search: '', type: 'all', category: 'all', period: 'month' };
    document.getElementById('filterSearch').value = '';
    document.getElementById('filterType').value = 'all';
    document.getElementById('filterCategory').value = 'all';
    document.getElementById('filterPeriod').value = 'month';
    renderTransactions();
  });

  document.getElementById('btnSaveGoals').addEventListener('click', () => {
    state.settings.savingsGoal = Math.max(0, Number(document.getElementById('inputSavingsGoal').value) || 0);
    state.settings.defaultSalary = Math.max(0, Number(document.getElementById('inputDefaultSalary').value) || 0);
    saveState(); renderBudget(); showToast('تم حفظ الأهداف', 'success');
  });
  document.getElementById('btnSaveBudgets').addEventListener('click', () => {
    document.querySelectorAll('[data-budget-id]').forEach(inp => {
      const v = Math.max(0, Number(inp.value) || 0);
      if (v > 0) state.budgets[inp.dataset.budgetId] = v;
      else delete state.budgets[inp.dataset.budgetId];
    });
    saveState(); showToast('تم حفظ الميزانية', 'success');
  });
  document.getElementById('formAddCategory').addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('newCatName').value.trim();
    const type = document.getElementById('newCatType').value;
    if (!name) return;
    state.categories.push({ id: `cat_${Date.now()}`, name, type, builtin: false });
    document.getElementById('newCatName').value = '';
    saveState(); renderBudget(); showToast(`تمت إضافة "${name}"`, 'success');
  });

  document.getElementById('btnSaveCurrency').addEventListener('click', () => {
    state.settings.secondaryCurrency = {
      enabled: document.getElementById('inputSecEnabled').checked,
      label: document.getElementById('inputSecLabel').value.trim() || 'ج.م',
      rate: Math.max(0.01, Number(document.getElementById('inputSecRate').value) || 1)
    };
    saveState(); renderAll(); showToast('تم حفظ إعدادات العملة', 'success');
  });
  document.getElementById('btnLoadDemo').addEventListener('click', () => {
    openConfirm('تحميل بيانات تجريبية', 'سيتم استبدال العمليات الحالية ببيانات تجريبية لسنة 2026.', () => {
      state = createDefaultState(true); selectedYear = today.getFullYear();
      saveState(); renderAll(); showToast('تم تحميل البيانات التجريبية', 'success');
    }, 'تحميل');
  });
  document.getElementById('btnClearAllData').addEventListener('click', () => {
    openConfirm('مسح جميع البيانات', 'هذا الإجراء سيمسح كل العمليات نهائياً (يفضل عمل نسخة JSON أولاً).', () => {
      state.transactions = []; state.isDemo = false;
      saveState(); renderAll(); showToast('تم مسح جميع العمليات', 'success');
    }, 'امسح الكل');
  });

  document.getElementById('btnConfirmCancel').addEventListener('click', closeConfirm);
  document.getElementById('btnConfirmOk').addEventListener('click', () => { const cb = confirmCallback; closeConfirm(); if (cb) cb(); });
  document.getElementById('confirmModal').addEventListener('click', (e) => { if (e.target.id === 'confirmModal') closeConfirm(); });

  document.body.addEventListener('click', (e) => {
    const ed = e.target.closest('[data-edit]');
    if (ed) { const tx = state.transactions.find(t => t.id === ed.dataset.edit); if (tx) openTxModal(tx); return; }
    const del = e.target.closest('[data-delete]');
    if (del) {
      const tx = state.transactions.find(t => t.id === del.dataset.delete);
      if (!tx) return;
      openConfirm('حذف العملية', `حذف "${tx.note || getCategory(tx.categoryId).name}" بقيمة ${formatAED(tx.amount)}؟`, () => {
        state.transactions = state.transactions.filter(t => t.id !== tx.id);
        saveState(); renderAll(); showToast('تم الحذف', 'info');
      }, 'حذف');
      return;
    }
    const gt = e.target.closest('[data-goto]');
    if (gt) { activeTab = gt.dataset.goto; renderAll(); window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
    if (e.target.closest('[data-open-add]')) { openTxModal(null); return; }
    const jm = e.target.closest('[data-jump-month]');
    if (jm) { selectedMonth = parseInt(jm.dataset.jumpMonth, 10); activeTab = 'monthly'; hideTooltip(); renderAll(); window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
    const dc = e.target.closest('[data-del-cat]');
    if (dc) {
      const cid = dc.dataset.delCat;
      if (state.transactions.some(t => t.categoryId === cid)) { showToast('الفئة مستخدمة في عمليات مسجلة', 'error'); return; }
      state.categories = state.categories.filter(c => c.id !== cid);
      delete state.budgets[cid]; saveState(); renderBudget(); showToast('تم حذف الفئة', 'info');
    }
  });

  document.body.addEventListener('mousemove', (e) => {
    const slice = e.target.closest('.donut-slice');
    if (slice) {
      showTooltip(e, `<strong>${escapeHtml(slice.dataset.tipName)}</strong><div class="tabular text-muted">${escapeHtml(slice.dataset.tipAmt)} (${escapeHtml(slice.dataset.tipPct)}%)</div>`);
      return;
    }
    const grp = e.target.closest('.month-bar-group');
    if (grp) {
      showTooltip(e, `<strong>${escapeHtml(grp.dataset.tipMonth)} ${escapeHtml(selectedYear)}</strong><div class="tabular text-success">دخل: ${escapeHtml(grp.dataset.tipInc)}</div><div class="tabular text-error">مصروف: ${escapeHtml(grp.dataset.tipExp)}</div><div class="tabular" style="color:var(--primary);font-weight:700">توفير: ${escapeHtml(grp.dataset.tipSav)}</div>`);
      return;
    }
    hideTooltip();
  });

  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { closeTxModal(); closeConfirm(); } });

  initTheme();
  updateNetworkBanner();
  updateInstallUI();
  renderAll();
})();
