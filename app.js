/* ═══════════════════════════════════════════════════════════════════════
   PERSONAL BUDGET TRACKER PWA — app.js
   Vanilla JS · No frameworks · No build tools
   ═══════════════════════════════════════════════════════════════════════ */

/* ═══ CONFIG ════════════════════════════════════════════════════════════ */

/* ─── Storage Keys ────────────────────────────────────────────────────── */
const STORAGE_KEYS = {
  TRANSACTIONS: 'pbt_transactions',
};

/* ─── Categories ──────────────────────────────────────────────────────── */
const CATEGORIES = {
  income:  ['Salary', 'Freelance', 'Investment', 'Business', 'Gift', 'Other'],
  expense: ['Food', 'Transport', 'Housing', 'Health', 'Entertainment',
            'Shopping', 'Education', 'Utilities', 'Other'],
};

/* ─── Category Icons ──────────────────────────────────────────────────── */
const CATEGORY_ICONS = {
  'Salary':        '💼',
  'Freelance':     '💻',
  'Investment':    '📈',
  'Business':      '🏢',
  'Gift':          '🎁',
  'Food':          '🍔',
  'Transport':     '🚗',
  'Housing':       '🏠',
  'Health':        '💊',
  'Entertainment': '🎬',
  'Shopping':      '🛍️',
  'Education':     '📚',
  'Utilities':     '⚡',
  'Other':         '📌',
};

/* ─── Chart Colors ────────────────────────────────────────────────────── */
const CHART_COLORS = {
  'Food':          '#f97316',
  'Transport':     '#3b82f6',
  'Housing':       '#8b5cf6',
  'Health':        '#ec4899',
  'Entertainment': '#f59e0b',
  'Shopping':      '#06b6d4',
  'Education':     '#10b981',
  'Utilities':     '#6366f1',
  'Other':         '#8b949e',
  'Salary':        '#3fb950',
  'Freelance':     '#58a6ff',
  'Investment':    '#d29922',
  'Business':      '#bc8cff',
  'Gift':          '#f85149',
};

const BAR_COLOR_INCOME   = 'rgba(63, 185, 80, 0.75)';
const BAR_COLOR_EXPENSE  = 'rgba(248, 81, 73, 0.75)';
const BAR_BORDER_INCOME  = '#3fb950';
const BAR_BORDER_EXPENSE = '#f85149';

/* ─── Locale / Currency ───────────────────────────────────────────────── */
const CURRENCY = 'USD';

/* ═══ STATE ═════════════════════════════════════════════════════════════ */

const state = {
  transactions: [],
  activeTab:    'dashboard',
  dashFilters:  { dateFrom: '', dateTo: '', category: '' },
  txnFilters:   { search: '', dateFrom: '', dateTo: '', category: '' },
  formType:     'income',
};

/* ═══ DOM REFERENCES ════════════════════════════════════════════════════ */

/* ─── App-level ──────────────────────────────────────────────────────── */
const btnExport   = document.getElementById('btn-export');

/* ─── Tab navigation ─────────────────────────────────────────────────── */
const tabBtns     = document.querySelectorAll('.tab-btn');
const tabSections = document.querySelectorAll('.tab-section');

/* ─── Dashboard ──────────────────────────────────────────────────────── */
const statBalance  = document.getElementById('stat-balance');
const statIncome   = document.getElementById('stat-income');
const statExpenses = document.getElementById('stat-expenses');
const dashDateFrom = document.getElementById('dash-date-from');
const dashDateTo   = document.getElementById('dash-date-to');
const dashCategory = document.getElementById('dash-category');
const btnDashReset = document.getElementById('btn-dash-reset');
const canvasCategory        = document.getElementById('chart-category');
const canvasMonthly         = document.getElementById('chart-monthly');
const chartCategoryEmpty    = document.getElementById('chart-category-empty');
const chartMonthlyEmpty     = document.getElementById('chart-monthly-empty');
const chartCategoryLegend   = document.getElementById('chart-category-legend');

/* ─── Transactions tab ───────────────────────────────────────────────── */
const txnSearch   = document.getElementById('txn-search');
const txnDateFrom = document.getElementById('txn-date-from');
const txnDateTo   = document.getElementById('txn-date-to');
const txnCategory = document.getElementById('txn-category');
const btnTxnReset = document.getElementById('btn-txn-reset');
const txnList     = document.getElementById('txn-list');
const txnEmpty    = document.getElementById('txn-empty');
const txnCount    = document.getElementById('txn-count');

/* ─── Add Transaction form ───────────────────────────────────────────── */
const txnForm       = document.getElementById('txn-form');
const toggleIncome  = document.getElementById('toggle-income');
const toggleExpense = document.getElementById('toggle-expense');
const inputAmount   = document.getElementById('input-amount');
const inputCategory = document.getElementById('input-category');
const inputDate     = document.getElementById('input-date');
const inputNote     = document.getElementById('input-note');
const errorAmount   = document.getElementById('error-amount');
const errorCategory = document.getElementById('error-category');
const errorDate     = document.getElementById('error-date');
const noteChars     = document.getElementById('note-chars');

/* ─── Install banner ─────────────────────────────────────────────────── */
const installBanner = document.getElementById('install-banner');
const btnInstall    = document.getElementById('btn-install');
const btnDismiss    = document.getElementById('btn-dismiss');

/* ═══ HELPERS ═══════════════════════════════════════════════════════════ */

/**
 * Format a number as USD currency string.
 */
function formatCurrency(n) {
  return new Intl.NumberFormat(undefined, {
    style:                 'currency',
    currency:              CURRENCY,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(n);
}

/**
 * Format a 'YYYY-MM-DD' string for display.
 */
function formatDate(dateStr) {
  try {
    const d = new Date(dateStr + 'T00:00');
    return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
  } catch {
    return dateStr;
  }
}

/**
 * Get today's date as 'YYYY-MM-DD' string (local timezone).
 */
function getTodayString() {
  const d = new Date();
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, '0'),
    String(d.getDate()).padStart(2, '0'),
  ].join('-');
}

/**
 * Escape HTML special chars to prevent XSS in innerHTML.
 */
function escHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/* ═══ TRANSACTION MANAGER ═══════════════════════════════════════════════ */

const TransactionManager = {

  load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.TRANSACTIONS);
      state.transactions = raw ? JSON.parse(raw) : [];
    } catch {
      state.transactions = [];
      localStorage.removeItem(STORAGE_KEYS.TRANSACTIONS);
    }
  },

  save() {
    try {
      localStorage.setItem(
        STORAGE_KEYS.TRANSACTIONS,
        JSON.stringify(state.transactions)
      );
    } catch (err) {
      console.warn('[PBT] localStorage save failed:', err);
    }
  },

  generateId() {
    if (typeof crypto !== 'undefined' && crypto.randomUUID) {
      return crypto.randomUUID();
    }
    return `txn_${Date.now()}_${Math.random().toString(36).slice(2)}`;
  },

  add({ type, amount, category, date, note }) {
    const txn = {
      id:        this.generateId(),
      type,
      amount:    parseFloat(amount),
      category,
      date,
      note:      (note || '').trim(),
      createdAt: Date.now(),
    };
    state.transactions.unshift(txn);
    this.save();
    return txn;
  },

  delete(id) {
    state.transactions = state.transactions.filter(t => t.id !== id);
    this.save();
  },

  getFiltered(filters = {}) {
    return state.transactions.filter(t => {
      if (filters.dateFrom && t.date < filters.dateFrom) return false;
      if (filters.dateTo   && t.date > filters.dateTo)   return false;
      if (filters.category && t.category !== filters.category) return false;
      if (filters.search) {
        const q = filters.search.toLowerCase();
        if (!t.note.toLowerCase().includes(q)) return false;
      }
      return true;
    });
  },

  computeSummary(txns) {
    let totalIncome = 0;
    let totalExpense = 0;
    for (const t of txns) {
      if (t.type === 'income')  totalIncome  += t.amount;
      if (t.type === 'expense') totalExpense += t.amount;
    }
    return { totalIncome, totalExpense, balance: totalIncome - totalExpense };
  },

  getCategoryTotals(txns) {
    const totals = {};
    for (const t of txns) {
      if (t.type !== 'expense') continue;
      totals[t.category] = (totals[t.category] || 0) + t.amount;
    }
    return totals;
  },

  getMonthlyTotals() {
    const months = [];
    const now = new Date();
    for (let i = 5; i >= 0; i--) {
      const d      = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const year   = d.getFullYear();
      const month  = String(d.getMonth() + 1).padStart(2, '0');
      const label  = d.toLocaleString(undefined, { month: 'short' });
      const prefix = `${year}-${month}`;
      let income = 0, expense = 0;
      for (const t of state.transactions) {
        if (!t.date.startsWith(prefix)) continue;
        if (t.type === 'income')  income  += t.amount;
        if (t.type === 'expense') expense += t.amount;
      }
      months.push({ label, income, expense });
    }
    return months;
  },
};

/* ═══ CHART MANAGER ═════════════════════════════════════════════════════ */

const ChartManager = {

  categoryChart: null,
  monthlyChart:  null,

  applyGlobalDefaults() {
    Chart.defaults.color       = '#8b949e';
    Chart.defaults.borderColor = '#30363d';
    Chart.defaults.font.family = "-apple-system, BlinkMacSystemFont, 'Segoe UI', system-ui, sans-serif";
    Chart.defaults.font.size   = 11;

    Chart.defaults.plugins.legend.display = false;

    Chart.defaults.plugins.tooltip.backgroundColor = '#21262d';
    Chart.defaults.plugins.tooltip.borderColor     = '#30363d';
    Chart.defaults.plugins.tooltip.borderWidth     = 1;
    Chart.defaults.plugins.tooltip.titleColor      = '#e6edf3';
    Chart.defaults.plugins.tooltip.bodyColor       = '#8b949e';
    Chart.defaults.plugins.tooltip.padding         = 10;
    Chart.defaults.plugins.tooltip.cornerRadius    = 8;
  },

  init() {
    if (typeof Chart === 'undefined') {
      console.warn('[PBT] Chart.js not loaded');
      return;
    }
    this.applyGlobalDefaults();
    this._initCategoryChart();
    this._initMonthlyChart();
  },

  _initCategoryChart() {
    const ctx = canvasCategory.getContext('2d');
    this.categoryChart = new Chart(ctx, {
      type: 'doughnut',
      data: {
        labels:   [],
        datasets: [{
          data:             [],
          backgroundColor:  [],
          borderColor:      '#161b22',
          borderWidth:      3,
          hoverBorderWidth: 3,
          hoverOffset:      4,
        }],
      },
      options: {
        responsive:          true,
        maintainAspectRatio: false,
        cutout:              '65%',
        animation:           { duration: 350 },
        plugins: {
          legend:  { display: false },
          tooltip: {
            callbacks: {
              label(ctx) {
                const total = ctx.dataset.data.reduce((a, b) => a + b, 0);
                const pct   = total > 0 ? ((ctx.parsed / total) * 100).toFixed(1) : 0;
                return ` ${formatCurrency(ctx.parsed)} (${pct}%)`;
              },
            },
          },
        },
      },
    });
  },

  _initMonthlyChart() {
    const ctx = canvasMonthly.getContext('2d');
    this.monthlyChart = new Chart(ctx, {
      type: 'bar',
      data: {
        labels:   [],
        datasets: [
          {
            label:           'Income',
            data:            [],
            backgroundColor: BAR_COLOR_INCOME,
            borderColor:     BAR_BORDER_INCOME,
            borderWidth:     1,
            borderRadius:    4,
          },
          {
            label:           'Expenses',
            data:            [],
            backgroundColor: BAR_COLOR_EXPENSE,
            borderColor:     BAR_BORDER_EXPENSE,
            borderWidth:     1,
            borderRadius:    4,
          },
        ],
      },
      options: {
        responsive:          true,
        maintainAspectRatio: false,
        animation:           { duration: 350 },
        plugins: {
          legend: {
            display:  true,
            position: 'bottom',
            labels: {
              boxWidth:     10,
              boxHeight:    10,
              borderRadius: 3,
              padding:      12,
              color:        '#8b949e',
              font:         { size: 11 },
            },
          },
          tooltip: {
            callbacks: {
              label(ctx) {
                return ` ${ctx.dataset.label}: ${formatCurrency(ctx.parsed.y)}`;
              },
            },
          },
        },
        scales: {
          x: {
            grid:   { display: false },
            ticks:  { color: '#8b949e', font: { size: 10 } },
            border: { display: false },
          },
          y: {
            grid: { color: '#21262d', lineWidth: 1 },
            ticks: {
              color: '#8b949e',
              font:  { size: 10 },
              callback: (val) => `$${val >= 1000 ? (val / 1000).toFixed(1) + 'k' : val}`,
            },
            border:      { display: false },
            beginAtZero: true,
          },
        },
      },
    });
  },

  updateCharts(filteredTxns) {
    this._updateCategoryChart(filteredTxns);
    this._updateMonthlyChart();
  },

  _updateCategoryChart(filteredTxns) {
    const totals  = TransactionManager.getCategoryTotals(filteredTxns);
    const entries = Object.entries(totals).sort((a, b) => b[1] - a[1]);
    const hasData = entries.length > 0;

    canvasCategory.style.display = hasData ? 'block' : 'none';
    chartCategoryEmpty.classList.toggle('hidden', hasData);

    if (!hasData) {
      chartCategoryLegend.innerHTML = '';
      return;
    }

    const labels = entries.map(([cat]) => cat);
    const data   = entries.map(([, amt]) => amt);
    const colors = labels.map(cat => CHART_COLORS[cat] || '#8b949e');

    this.categoryChart.data.labels                       = labels;
    this.categoryChart.data.datasets[0].data             = data;
    this.categoryChart.data.datasets[0].backgroundColor  = colors;
    this.categoryChart.update();

    this._renderCategoryLegend(labels, colors);
  },

  _renderCategoryLegend(labels, colors) {
    chartCategoryLegend.innerHTML = '';
    labels.forEach((label, i) => {
      const item = document.createElement('div');
      item.className = 'chart-legend-item';
      item.innerHTML =
        `<span class="chart-legend-dot" style="background:${colors[i]}"></span>` +
        `<span>${escHtml(label)}</span>`;
      chartCategoryLegend.appendChild(item);
    });
  },

  _updateMonthlyChart() {
    const months  = TransactionManager.getMonthlyTotals();
    const hasData = months.some(m => m.income > 0 || m.expense > 0);

    canvasMonthly.style.display = hasData ? 'block' : 'none';
    chartMonthlyEmpty.classList.toggle('hidden', hasData);

    if (!hasData) return;

    this.monthlyChart.data.labels               = months.map(m => m.label);
    this.monthlyChart.data.datasets[0].data     = months.map(m => m.income);
    this.monthlyChart.data.datasets[1].data     = months.map(m => m.expense);
    this.monthlyChart.update();
  },
};

/* ═══ RENDER ════════════════════════════════════════════════════════════ */

function renderDashboard() {
  const filtered = TransactionManager.getFiltered(state.dashFilters);
  const summary  = TransactionManager.computeSummary(filtered);

  statBalance.textContent  = formatCurrency(summary.balance);
  statIncome.textContent   = formatCurrency(summary.totalIncome);
  statExpenses.textContent = formatCurrency(summary.totalExpense);

  statBalance.style.color = summary.balance >= 0
    ? 'var(--accent-green)'
    : 'var(--accent-danger)';

  if (ChartManager.categoryChart) {
    ChartManager.updateCharts(filtered);
  }
}

function renderTransactionList() {
  const filtered = TransactionManager.getFiltered(state.txnFilters);

  txnList.innerHTML = '';

  const n = filtered.length;
  txnCount.textContent = `${n} transaction${n !== 1 ? 's' : ''}`;

  if (filtered.length === 0) {
    txnEmpty.classList.remove('hidden');
    return;
  }

  txnEmpty.classList.add('hidden');

  filtered.forEach(txn => {
    const li        = document.createElement('li');
    li.className    = 'txn-item';
    li.setAttribute('role', 'listitem');

    const icon     = CATEGORY_ICONS[txn.category] || CATEGORY_ICONS['Other'];
    const sign     = txn.type === 'income' ? '+' : '−';
    const amtStr   = sign + formatCurrency(txn.amount);
    const amtClass = `txn-amount--${txn.type}`;

    li.innerHTML =
      `<div class="txn-icon" aria-hidden="true">${icon}</div>` +
      `<span class="txn-category">${escHtml(txn.category)}</span>` +
      `<div class="txn-meta">` +
        `<time datetime="${escHtml(txn.date)}">${formatDate(txn.date)}</time>` +
        (txn.note
          ? `<span class="txn-sep" aria-hidden="true">·</span>` +
            `<span class="txn-note">${escHtml(txn.note)}</span>`
          : '') +
      `</div>` +
      `<div class="txn-right">` +
        `<span class="txn-amount ${amtClass}" ` +
              `aria-label="${txn.type} ${formatCurrency(txn.amount)}">${escHtml(amtStr)}</span>` +
        `<button class="btn-delete-txn" ` +
                `data-id="${escHtml(txn.id)}" ` +
                `aria-label="Delete ${escHtml(txn.category)} transaction">✕</button>` +
      `</div>`;

    txnList.appendChild(li);
  });
}

function populateCategoryDropdowns() {
  const allCats = [...new Set([...CATEGORIES.income, ...CATEGORIES.expense])];

  [dashCategory, txnCategory].forEach(sel => {
    allCats.forEach(cat => {
      const opt = document.createElement('option');
      opt.value       = cat;
      opt.textContent = cat;
      sel.appendChild(opt);
    });
  });
}

function populateFormCategories(type) {
  inputCategory.innerHTML = '';
  CATEGORIES[type].forEach(cat => {
    const opt = document.createElement('option');
    opt.value       = cat;
    opt.textContent = cat;
    inputCategory.appendChild(opt);
  });
}

/* ═══ CSV EXPORT ════════════════════════════════════════════════════════ */

function exportToCSV() {
  if (state.transactions.length === 0) {
    showToast('No transactions to export.');
    return;
  }

  const header = 'Date,Type,Category,Amount,Note';
  const rows = state.transactions.map(t => {
    const note = `"${(t.note || '').replace(/"/g, '""')}"`;
    return [t.date, t.type, t.category, t.amount.toFixed(2), note].join(',');
  });

  const csv  = [header, ...rows].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement('a');
  a.href     = url;
  a.download = `budget-tracker-${getTodayString()}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);

  showToast('Exported to CSV!');
}

/* ═══ FORM HANDLING ═════════════════════════════════════════════════════ */

function setFormType(type) {
  state.formType = type;
  toggleIncome.setAttribute('aria-pressed',  type === 'income'  ? 'true' : 'false');
  toggleExpense.setAttribute('aria-pressed', type === 'expense' ? 'true' : 'false');
  populateFormCategories(type);
  clearFormErrors();
}

function validateForm() {
  let valid = true;
  clearFormErrors();

  const amount = parseFloat(inputAmount.value);
  if (!inputAmount.value || isNaN(amount) || amount <= 0) {
    showFieldError(errorAmount, 'Enter a valid amount greater than 0.');
    valid = false;
  }

  if (!inputCategory.value) {
    showFieldError(errorCategory, 'Please select a category.');
    valid = false;
  }

  if (!inputDate.value) {
    showFieldError(errorDate, 'Please select a date.');
    valid = false;
  }

  return valid;
}

function showFieldError(el, msg) {
  el.textContent = msg;
  el.classList.remove('hidden');
}

function clearFormErrors() {
  [errorAmount, errorCategory, errorDate].forEach(el => {
    el.textContent = '';
    el.classList.add('hidden');
  });
}

function resetForm() {
  txnForm.reset();
  setFormType('income');
  inputDate.value = getTodayString();
  noteChars.textContent = '120 remaining';
  clearFormErrors();
}

function handleFormSubmit(e) {
  e.preventDefault();
  if (!validateForm()) return;

  TransactionManager.add({
    type:     state.formType,
    amount:   parseFloat(inputAmount.value),
    category: inputCategory.value,
    date:     inputDate.value,
    note:     inputNote.value,
  });

  resetForm();
  showToast('Transaction saved!');
  switchTab('dashboard');
  renderDashboard();
}

/* ═══ NAVIGATION ════════════════════════════════════════════════════════ */

function switchTab(tabId) {
  state.activeTab = tabId;

  tabBtns.forEach(btn => {
    const isActive = btn.dataset.tab === tabId;
    btn.setAttribute('aria-selected', isActive ? 'true' : 'false');
    btn.classList.toggle('tab-btn--active', isActive);
  });

  tabSections.forEach(section => {
    section.classList.toggle('hidden', section.id !== `section-${tabId}`);
  });

  if (tabId === 'dashboard')    renderDashboard();
  if (tabId === 'transactions') renderTransactionList();
}

/* ═══ FILTER & SEARCH ═══════════════════════════════════════════════════ */

function applyDashFilters() {
  state.dashFilters.dateFrom = dashDateFrom.value;
  state.dashFilters.dateTo   = dashDateTo.value;
  state.dashFilters.category = dashCategory.value;
  renderDashboard();
}

function resetDashFilters() {
  dashDateFrom.value = '';
  dashDateTo.value   = '';
  dashCategory.value = '';
  state.dashFilters  = { dateFrom: '', dateTo: '', category: '' };
  renderDashboard();
}

function applyTxnFilters() {
  state.txnFilters.search   = txnSearch.value;
  state.txnFilters.dateFrom = txnDateFrom.value;
  state.txnFilters.dateTo   = txnDateTo.value;
  state.txnFilters.category = txnCategory.value;
  renderTransactionList();
}

function resetTxnFilters() {
  txnSearch.value   = '';
  txnDateFrom.value = '';
  txnDateTo.value   = '';
  txnCategory.value = '';
  state.txnFilters  = { search: '', dateFrom: '', dateTo: '', category: '' };
  renderTransactionList();
}

function handleTxnListClick(e) {
  const deleteBtn = e.target.closest('.btn-delete-txn');
  if (!deleteBtn) return;

  const id  = deleteBtn.dataset.id;
  const txn = state.transactions.find(t => t.id === id);
  if (!txn) return;

  if (!window.confirm(
    `Delete this ${txn.type} of ${formatCurrency(txn.amount)} (${txn.category})?`
  )) return;

  TransactionManager.delete(id);
  showToast('Transaction deleted.');
  renderTransactionList();
}

/* ═══ TOAST ═════════════════════════════════════════════════════════════ */

function showToast(msg, duration = 2500) {
  document.querySelector('.toast')?.remove();
  const toast = document.createElement('div');
  toast.className   = 'toast';
  toast.textContent = msg;
  toast.setAttribute('role', 'status');
  toast.setAttribute('aria-live', 'polite');
  document.body.appendChild(toast);
  setTimeout(() => toast.remove(), duration);
}

/* ═══ INSTALL PROMPT ════════════════════════════════════════════════════ */

let deferredInstallPrompt = null;

window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferredInstallPrompt = e;
  installBanner?.classList.remove('hidden');
});

btnInstall?.addEventListener('click', async () => {
  if (!deferredInstallPrompt) return;
  deferredInstallPrompt.prompt();
  const { outcome } = await deferredInstallPrompt.userChoice;
  console.log('[PWA] Install outcome:', outcome);
  deferredInstallPrompt = null;
  installBanner?.classList.add('hidden');
});

btnDismiss?.addEventListener('click', () => {
  installBanner?.classList.add('hidden');
});

window.addEventListener('appinstalled', () => {
  installBanner?.classList.add('hidden');
  deferredInstallPrompt = null;
  showToast('App installed!');
});

/* ═══ EVENT LISTENERS ═══════════════════════════════════════════════════ */

/* ─── Tab navigation ─────────────────────────────────────────────────── */
tabBtns.forEach(btn => {
  btn.addEventListener('click', () => switchTab(btn.dataset.tab));
});

/* ─── Export CSV ─────────────────────────────────────────────────────── */
btnExport.addEventListener('click', exportToCSV);

/* ─── Dashboard filters ──────────────────────────────────────────────── */
dashDateFrom.addEventListener('change', applyDashFilters);
dashDateTo.addEventListener('change',   applyDashFilters);
dashCategory.addEventListener('change', applyDashFilters);
btnDashReset.addEventListener('click',  resetDashFilters);

/* ─── Transaction filters ────────────────────────────────────────────── */
let searchDebounce = null;
txnSearch.addEventListener('input', () => {
  clearTimeout(searchDebounce);
  searchDebounce = setTimeout(applyTxnFilters, 250);
});
txnDateFrom.addEventListener('change', applyTxnFilters);
txnDateTo.addEventListener('change',   applyTxnFilters);
txnCategory.addEventListener('change', applyTxnFilters);
btnTxnReset.addEventListener('click',  resetTxnFilters);

/* ─── Transaction list: delete (delegated) ───────────────────────────── */
txnList.addEventListener('click', handleTxnListClick);

/* ─── Add form: type toggle ──────────────────────────────────────────── */
toggleIncome.addEventListener('click',  () => setFormType('income'));
toggleExpense.addEventListener('click', () => setFormType('expense'));

/* ─── Add form: note character counter ───────────────────────────────── */
inputNote.addEventListener('input', () => {
  const remaining = 120 - inputNote.value.length;
  noteChars.textContent = `${remaining} remaining`;
});

/* ─── Add form: submit ───────────────────────────────────────────────── */
txnForm.addEventListener('submit', handleFormSubmit);

/* ═══ SERVICE WORKER REGISTRATION ══════════════════════════════════════ */

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js')
      .then(reg  => console.log('[SW] Registered, scope:', reg.scope))
      .catch(err => console.error('[SW] Registration failed:', err));
  });
}

/* ═══ INIT ══════════════════════════════════════════════════════════════ */

document.addEventListener('DOMContentLoaded', () => {
  // 1. Load persisted data
  TransactionManager.load();

  // 2. Populate category dropdowns (filters)
  populateCategoryDropdowns();

  // 3. Set form defaults
  inputDate.value = getTodayString();
  populateFormCategories('income');

  // 4. Initialize charts (Chart.js loads with defer before app.js)
  if (typeof Chart !== 'undefined') {
    ChartManager.init();
  } else {
    // Fallback: CDN may be slow — wait for window load
    window.addEventListener('load', () => {
      if (typeof Chart !== 'undefined' && !ChartManager.categoryChart) {
        ChartManager.init();
        renderDashboard();
      }
    });
  }

  // 5. Initial renders
  renderDashboard();
  renderTransactionList();

  // 6. Activate dashboard tab
  switchTab('dashboard');
});
