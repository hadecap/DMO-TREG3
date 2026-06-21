/* ========================================
   NEXUS - Digital Marketing Dashboard
   JavaScript
======================================== */

/* ---- DOM Ready ---- */
document.addEventListener('DOMContentLoaded', () => {
  initLoader();
  initClock();
  initSidebar();
  initNavigation();
  initDarkMode();
  initCounters();
  initReportTabs();
  initInputTabs();
  initBrandActivationInput();
  
  // Charts init after page loads
  setTimeout(() => {
    initOverviewCharts();
    initSocialMediaCharts();
    initAdsCharts();
    initAreaCharts();
    initSparklines();
  }, 200);
});

/* ---- Loader ---- */
function initLoader() {
  const loader = document.getElementById('loader');
  setTimeout(() => {
    loader.classList.add('hide');
    setTimeout(() => loader.remove(), 600);
  }, 2200);
}

/* ---- Clock ---- */
function initClock() {
  const el = document.getElementById('headerClock');
  const update = () => {
    const now = new Date();
    el.textContent = now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  };
  update();
  setInterval(update, 1000);
}

/* ---- Sidebar ---- */
function initSidebar() {
  const sidebar = document.getElementById('sidebar');
  const mainWrapper = document.getElementById('mainWrapper');
  const sidebarToggle = document.getElementById('sidebarToggle');
  const mobileSidebarToggle = document.getElementById('mobileSidebarToggle');
  const overlay = document.getElementById('sidebarOverlay');

  // Desktop collapse
  sidebarToggle.addEventListener('click', () => {
    sidebar.classList.toggle('collapsed');
    mainWrapper.classList.toggle('collapsed');
  });

  // Mobile open
  mobileSidebarToggle.addEventListener('click', () => {
    sidebar.classList.add('mobile-open');
    overlay.classList.add('show');
  });

  // Close on overlay
  overlay.addEventListener('click', () => {
    sidebar.classList.remove('mobile-open');
    overlay.classList.remove('show');
  });

  // Collapsible nav groups
  document.querySelectorAll('.nav-parent').forEach(parent => {
    parent.addEventListener('click', (e) => {
      e.preventDefault();
      const group = parent.closest('.nav-group');
      const wasOpen = group.classList.contains('open');
      document.querySelectorAll('.nav-group').forEach(g => g.classList.remove('open'));
      if (!wasOpen) group.classList.add('open');
    });
  });
}

/* ---- Navigation ---- */
const pageTitles = {
  'overview': 'Overview',
  'social-media': 'Social Media',
  'sm-kpi': 'KPI Social Media',
  'ads': 'Ads / Pilar 3',
  'brand-activation': 'Brand Activation Management',
  'ba-kol': 'KOL Performance',
  'ba-event': 'Event Activation',
  'ba-sobiz': 'Sobiz Performance',
  'ba-webinar': 'Webinar Online',
  'ba-media': 'Enterprise Media Engagement',
  'ba-sentiment': 'Brand Sentiment',
  'ba-joinx': 'Data Base Joinx',
  'ba-input-kol': 'Input KOL Performance',
  'ba-input-event': 'Input Event Activation',
  'ba-input-sobiz': 'Input Sobiz Performance',
  'ba-input-webinar': 'Input Webinar Online',
  'ba-input-media': 'Input Media Engagement',
  'ba-input-sentiment': 'Input Brand Sentiment',
  'area-comparison': 'Area Comparison',
  'kpi': 'KPI Monitoring',
  'reports': 'Reports',
  'data-input': 'Data Input',
  'settings': 'Settings',
};

// Pages that map to actual HTML pages
const pageMap = {
  'social-media': 'social-media',
  'sm-kpi': 'kpi',
  'ads': 'ads',
  'brand-activation': 'brand-activation',
  'ba-kol': 'ba-kol',
  'ba-event': 'ba-event',
  'ba-sobiz': 'ba-sobiz',
  'ba-webinar': 'ba-webinar',
  'ba-media': 'ba-media',
  'ba-sentiment': 'ba-sentiment',
  'ba-joinx': 'ba-joinx',
  'ba-input-kol': 'ba-input-kol',
  'ba-input-event': 'ba-input-event',
  'ba-input-sobiz': 'ba-input-sobiz',
  'ba-input-webinar': 'ba-input-webinar',
  'ba-input-media': 'ba-input-media',
  'ba-input-sentiment': 'ba-input-sentiment',
};

function initNavigation() {
  const allNavItems = document.querySelectorAll('[data-page]');
  const pageTitle = document.getElementById('pageTitle');
  
  allNavItems.forEach(item => {
    item.addEventListener('click', (e) => {
      if (item.classList.contains('nav-parent')) return; // handled separately
      e.preventDefault();

      const targetPage = item.getAttribute('data-page');
      const actualPage = pageMap[targetPage] || targetPage;

      // Hide all pages
      document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
      // Show target
      const el = document.getElementById(`page-${actualPage}`);
      if (el) el.classList.add('active');

      // Update title
      pageTitle.textContent = pageTitles[targetPage] || targetPage;

      // Update active nav
      document.querySelectorAll('.nav-item, .nav-child').forEach(n => n.classList.remove('active'));
      item.classList.add('active');

      // Auto-open parent group
      const parent = item.closest('.nav-group');
      if (parent) {
        document.querySelectorAll('.nav-group').forEach(g => g.classList.remove('open'));
        parent.classList.add('open');
      }

      // Animate counters in new page
      animateCounters(el);

      // Mobile: close sidebar
      document.getElementById('sidebar').classList.remove('mobile-open');
      document.getElementById('sidebarOverlay').classList.remove('show');

      // Re-render data-driven page so charts/cards are up to date
      if (window.DMO && typeof window.DMO.renderPage === 'function') {
        window.DMO.renderPage(actualPage);
      }

      // Re-render charts if needed
      window.dispatchEvent(new Event('resize'));
    });
  });
}

/* ---- Dark Mode ---- */
function initDarkMode() {
  const btn = document.getElementById('darkModeToggle');
  const icon = btn.querySelector('i');
  
  const saved = localStorage.getItem('nexus-theme');
  if (saved === 'dark') {
    document.documentElement.setAttribute('data-theme', 'dark');
    icon.className = 'fa-solid fa-sun';
  }

  btn.addEventListener('click', () => {
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    if (isDark) {
      document.documentElement.removeAttribute('data-theme');
      icon.className = 'fa-solid fa-moon';
      localStorage.setItem('nexus-theme', 'light');
    } else {
      document.documentElement.setAttribute('data-theme', 'dark');
      icon.className = 'fa-solid fa-sun';
      localStorage.setItem('nexus-theme', 'dark');
    }
    // Refresh charts with new colors
    setTimeout(() => window.dispatchEvent(new Event('resize')), 100);
  });
}

/* ---- Animated Counters ---- */
function initCounters() {
  const page = document.getElementById('page-overview');
  animateCounters(page);
}

function animateCounters(container) {
  if (!container) return;
  // No animation: show the final value immediately.
  container.querySelectorAll('.stat-value[data-target]').forEach(el => {
    const target = parseInt(el.getAttribute('data-target')) || 0;
    const prefix = el.getAttribute('data-prefix') || '';
    el.textContent = prefix + (prefix ? ' ' : '') + target.toLocaleString('id-ID');
  });
}

/* ---- Chart Helpers ---- */
function getCSS(varName) {
  return getComputedStyle(document.documentElement).getPropertyValue(varName).trim();
}

function isDark() {
  return document.documentElement.getAttribute('data-theme') === 'dark';
}

function gridColor() { return isDark() ? 'rgba(255,255,255,0.07)' : 'rgba(0,0,0,0.05)'; }
function textColor() { return isDark() ? '#64748b' : '#94a3b8'; }

const baseChartOptions = () => ({
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: { display: false },
    tooltip: {
      backgroundColor: isDark() ? '#1e293b' : '#fff',
      titleColor: isDark() ? '#e2e8f0' : '#0f172a',
      bodyColor: isDark() ? '#94a3b8' : '#475569',
      borderColor: isDark() ? '#334155' : '#e2e8f0',
      borderWidth: 1,
      padding: 10,
      cornerRadius: 8,
    }
  },
  scales: {
    x: {
      grid: { color: gridColor(), drawBorder: false },
      ticks: { color: textColor(), font: { family: 'DM Sans', size: 11 } }
    },
    y: {
      grid: { color: gridColor(), drawBorder: false },
      ticks: { color: textColor(), font: { family: 'DM Sans', size: 11 } }
    }
  }
});

const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const months6 = months.slice(0, 6);

let chartsInstances = {};

function safeChart(id, config) {
  const canvas = document.getElementById(id);
  if (!canvas) return null;
  if (chartsInstances[id]) { chartsInstances[id].destroy(); }
  chartsInstances[id] = new Chart(canvas, config);
  return chartsInstances[id];
}

/* ---- Overview Charts ---- */
function initOverviewCharts() {
  // Monthly Trend
  safeChart('trendChart', {
    type: 'line',
    data: {
      labels: months,
      datasets: [
        {
          label: 'Impression (K)',
          data: [481, 512, 534, 548, 601, 622, 658, 701, 724, 788, 821, 842],
          borderColor: '#6366f1', backgroundColor: 'rgba(99,102,241,0.08)',
          tension: 0.4, fill: true, pointRadius: 3, pointBackgroundColor: '#6366f1'
        },
        {
          label: 'Leads',
          data: [28, 31, 42, 58, 71, 84, 92, 88, 94, 102, 108, 112],
          borderColor: '#10b981', backgroundColor: 'rgba(16,185,129,0.08)',
          tension: 0.4, fill: true, pointRadius: 3, pointBackgroundColor: '#10b981'
        },
        {
          label: 'Sales',
          data: [6, 7, 9, 12, 16, 19, 21, 19, 22, 24, 26, 27],
          borderColor: '#f59e0b', backgroundColor: 'rgba(245,158,11,0.08)',
          tension: 0.4, fill: true, pointRadius: 3, pointBackgroundColor: '#f59e0b'
        }
      ]
    },
    options: { ...baseChartOptions(), plugins: { ...baseChartOptions().plugins, legend: { display: true, position: 'top', labels: { color: textColor(), font: { family: 'DM Sans', size: 11 }, usePointStyle: true, pointStyleWidth: 8 } } } }
  });

  // Platform Pie
  safeChart('platformChart', {
    type: 'doughnut',
    data: {
      labels: ['Instagram', 'Facebook', 'TikTok', 'YouTube', 'LinkedIn'],
      datasets: [{
        data: [42, 27, 18, 10, 3],
        backgroundColor: ['#e1306c', '#1877f2', '#010101', '#ff0000', '#0077b5'],
        borderWidth: 0, hoverOffset: 6
      }]
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      cutout: '65%',
      plugins: {
        legend: { position: 'right', labels: { color: textColor(), font: { family: 'DM Sans', size: 11 }, usePointStyle: true } },
        tooltip: baseChartOptions().plugins.tooltip
      }
    }
  });

  // Area Bar
  safeChart('areaChart', {
    type: 'bar',
    data: {
      labels: ['Leads', 'Valid Leads', 'Verified', 'Agree', 'Sales'],
      datasets: [
        { label: 'Area 1', data: [198, 118, 82, 54, 42], backgroundColor: '#6366f1', borderRadius: 6 },
        { label: 'Area 2', data: [163, 96, 66, 44, 34], backgroundColor: '#0ea5e9', borderRadius: 6 }
      ]
    },
    options: { ...baseChartOptions(), plugins: { ...baseChartOptions().plugins, legend: { display: true, position: 'top', labels: { color: textColor(), font: { family: 'DM Sans', size: 11 }, usePointStyle: true } } } }
  });

  // Efficiency
  safeChart('efficiencyChart', {
    type: 'line',
    data: {
      labels: months6,
      datasets: [
        { label: 'CPS (Rb)', data: [621, 598, 642, 608, 631, 622], borderColor: '#f59e0b', tension: 0.4, pointRadius: 3, pointBackgroundColor: '#f59e0b', fill: false },
        { label: 'CPL (Rb)', data: [131, 128, 135, 126, 132, 130], borderColor: '#10b981', tension: 0.4, pointRadius: 3, pointBackgroundColor: '#10b981', fill: false }
      ]
    },
    options: { ...baseChartOptions(), plugins: { ...baseChartOptions().plugins, legend: { display: true, position: 'top', labels: { color: textColor(), font: { family: 'DM Sans', size: 11 }, usePointStyle: true } } } }
  });
}

/* ---- Social Media Charts ---- */
function initSocialMediaCharts() {
  safeChart('followersChart', {
    type: 'line',
    data: {
      labels: months6,
      datasets: [
        { label: 'Instagram', data: [118000, 120400, 122800, 124200, 126100, 128400], borderColor: '#e1306c', tension: 0.4, fill: false, pointRadius: 3 },
        { label: 'Facebook', data: [89200, 90100, 91400, 92600, 93800, 94600], borderColor: '#1877f2', tension: 0.4, fill: false, pointRadius: 3 },
        { label: 'TikTok', data: [28400, 31200, 34800, 37600, 40100, 42300], borderColor: '#ec4899', tension: 0.4, fill: false, pointRadius: 3 },
        { label: 'YouTube', data: [16800, 17200, 17800, 18200, 18800, 19200], borderColor: '#ff0000', tension: 0.4, fill: false, pointRadius: 3 }
      ]
    },
    options: { ...baseChartOptions(), plugins: { ...baseChartOptions().plugins, legend: { display: true, position: 'top', labels: { color: textColor(), font: { family: 'DM Sans', size: 11 }, usePointStyle: true } } } }
  });

  safeChart('engagementChart', {
    type: 'bar',
    data: {
      labels: months6,
      datasets: [
        { label: 'Instagram', data: [35200, 37800, 39400, 40100, 41200, 42300], backgroundColor: '#e1306c', borderRadius: 4 },
        { label: 'Facebook', data: [18200, 18900, 19800, 20400, 21100, 22100], backgroundColor: '#1877f2', borderRadius: 4 },
        { label: 'TikTok', data: [48200, 52400, 58200, 62100, 64800, 67400], backgroundColor: '#ec4899', borderRadius: 4 }
      ]
    },
    options: { ...baseChartOptions(), plugins: { ...baseChartOptions().plugins, legend: { display: true, position: 'top', labels: { color: textColor(), font: { family: 'DM Sans', size: 11 }, usePointStyle: true } } } }
  });
}

/* ---- Ads Charts ---- */
function initAdsCharts() {
  safeChart('spendSalesChart', {
    type: 'bar',
    data: {
      labels: months,
      datasets: [
        { label: 'Spend (Jt)', data: [3.8, 4.1, 4.2, 4.4, 4.6, 4.8, 4.9, 4.7, 4.8, 5.0, 5.1, 5.8], backgroundColor: 'rgba(239,68,68,0.7)', borderRadius: 4, yAxisID: 'y' },
        { label: 'Sales', data: [6, 7, 9, 12, 16, 19, 21, 19, 22, 24, 26, 27], type: 'line', borderColor: '#10b981', backgroundColor: 'rgba(16,185,129,0.08)', tension: 0.4, pointRadius: 4, fill: true, yAxisID: 'y1' }
      ]
    },
    options: {
      ...baseChartOptions(),
      plugins: { ...baseChartOptions().plugins, legend: { display: true, position: 'top', labels: { color: textColor(), font: { family: 'DM Sans', size: 11 }, usePointStyle: true } } },
      scales: {
        x: { grid: { color: gridColor() }, ticks: { color: textColor() } },
        y: { grid: { color: gridColor() }, ticks: { color: textColor() }, title: { display: true, text: 'Spend (Jt)', color: textColor() } },
        y1: { position: 'right', grid: { drawOnChartArea: false }, ticks: { color: textColor() }, title: { display: true, text: 'Sales', color: textColor() } }
      }
    }
  });

  safeChart('leadsSalesChart', {
    type: 'line',
    data: {
      labels: months,
      datasets: [
        { label: 'Leads', data: [28, 31, 42, 58, 71, 84, 92, 88, 94, 102, 108, 112], borderColor: '#6366f1', backgroundColor: 'rgba(99,102,241,0.08)', tension: 0.4, fill: true, pointRadius: 3 },
        { label: 'Valid Leads', data: [18, 20, 27, 38, 46, 54, 61, 58, 62, 68, 72, 76], borderColor: '#0ea5e9', backgroundColor: 'rgba(14,165,233,0.08)', tension: 0.4, fill: true, pointRadius: 3 },
        { label: 'Sales', data: [6, 7, 9, 12, 16, 19, 21, 19, 22, 24, 26, 27], borderColor: '#10b981', backgroundColor: 'rgba(16,185,129,0.08)', tension: 0.4, fill: true, pointRadius: 3 }
      ]
    },
    options: { ...baseChartOptions(), plugins: { ...baseChartOptions().plugins, legend: { display: true, position: 'top', labels: { color: textColor(), font: { family: 'DM Sans', size: 11 }, usePointStyle: true } } } }
  });

  safeChart('conversionChart', {
    type: 'bar',
    data: {
      labels: ['Traffic→Leads', 'Leads→Valid', 'Valid→Verified', 'Verified→Agree', 'Agree→Sales'],
      datasets: [{
        label: 'Conversion Rate (%)',
        data: [0.54, 59.3, 69.2, 66.2, 77.6],
        backgroundColor: ['#6366f1', '#0ea5e9', '#10b981', '#f59e0b', '#ec4899'],
        borderRadius: 8
      }]
    },
    options: { ...baseChartOptions(), indexAxis: 'y' }
  });

  safeChart('cpcChart', {
    type: 'line',
    data: {
      labels: months6,
      datasets: [
        { label: 'CPC (Rp)', data: [742, 698, 731, 702, 724, 708], borderColor: '#6366f1', tension: 0.4, pointRadius: 4, pointBackgroundColor: '#6366f1', fill: false },
        { label: 'CPL (Rb)', data: [135, 131, 138, 128, 134, 130], borderColor: '#10b981', tension: 0.4, pointRadius: 4, pointBackgroundColor: '#10b981', fill: false },
        { label: 'CPS (Rb)', data: [642, 608, 651, 618, 634, 622], borderColor: '#f59e0b', tension: 0.4, pointRadius: 4, pointBackgroundColor: '#f59e0b', fill: false }
      ]
    },
    options: { ...baseChartOptions(), plugins: { ...baseChartOptions().plugins, legend: { display: true, position: 'top', labels: { color: textColor(), font: { family: 'DM Sans', size: 11 }, usePointStyle: true } } } }
  });
}

/* ---- Area Charts ---- */
function initAreaCharts() {
  safeChart('engAreaChart', {
    type: 'bar',
    data: {
      labels: months6,
      datasets: [
        { label: 'Area 1', data: [58200, 62400, 68100, 72400, 75800, 78200], backgroundColor: '#6366f1', borderRadius: 4 },
        { label: 'Area 2', data: [38400, 40200, 42800, 44100, 46200, 47400], backgroundColor: '#0ea5e9', borderRadius: 4 }
      ]
    },
    options: { ...baseChartOptions(), plugins: { ...baseChartOptions().plugins, legend: { display: true, position: 'top', labels: { color: textColor(), font: { family: 'DM Sans', size: 11 }, usePointStyle: true } } } }
  });

  safeChart('leadsAreaChart', {
    type: 'bar',
    data: {
      labels: ['Leads', 'Valid Leads', 'Verified', 'Agree', 'Sales'],
      datasets: [
        { label: 'Area 1', data: [198, 118, 82, 54, 42], backgroundColor: '#6366f1', borderRadius: 6 },
        { label: 'Area 2', data: [163, 96, 66, 44, 34], backgroundColor: '#0ea5e9', borderRadius: 6 }
      ]
    },
    options: { ...baseChartOptions(), plugins: { ...baseChartOptions().plugins, legend: { display: true, position: 'top', labels: { color: textColor(), font: { family: 'DM Sans', size: 11 }, usePointStyle: true } } } }
  });

  safeChart('impAreaChart', {
    type: 'line',
    data: {
      labels: months6,
      datasets: [
        { label: 'Area 1', data: [1621, 1748, 1824, 1902, 2101, 2214], borderColor: '#6366f1', backgroundColor: 'rgba(99,102,241,0.08)', tension: 0.4, fill: true, pointRadius: 3 },
        { label: 'Area 2', data: [1102, 1188, 1241, 1298, 1384, 1420], borderColor: '#0ea5e9', backgroundColor: 'rgba(14,165,233,0.08)', tension: 0.4, fill: true, pointRadius: 3 }
      ]
    },
    options: { ...baseChartOptions(), plugins: { ...baseChartOptions().plugins, legend: { display: true, position: 'top', labels: { color: textColor(), font: { family: 'DM Sans', size: 11 }, usePointStyle: true } } } }
  });

  safeChart('follAreaChart', {
    type: 'line',
    data: {
      labels: months6,
      datasets: [
        { label: 'Area 1', data: [148200, 152400, 156800, 159200, 162400, 165800], borderColor: '#6366f1', tension: 0.4, fill: false, pointRadius: 3 },
        { label: 'Area 2', data: [108200, 110400, 112800, 114200, 116400, 118200], borderColor: '#0ea5e9', tension: 0.4, fill: false, pointRadius: 3 }
      ]
    },
    options: { ...baseChartOptions(), plugins: { ...baseChartOptions().plugins, legend: { display: true, position: 'top', labels: { color: textColor(), font: { family: 'DM Sans', size: 11 }, usePointStyle: true } } } }
  });
}

/* ---- Sparklines ---- */
function initSparklines() {
  const sparks = [
    { id: 'spark1', data: [4.2, 4.8, 5.1, 4.9, 5.4, 5.8, 6.1, 6.3], color: '#6366f1' },
    { id: 'spark2', data: [42, 48, 51, 49, 55, 60, 63, 66], color: '#0ea5e9' },
    { id: 'spark3', data: [28, 31, 42, 38, 51, 61, 72, 84], color: '#10b981' },
    { id: 'spark4', data: [6, 7, 9, 8, 12, 16, 19, 21], color: '#f59e0b' },
    { id: 'spark5', data: [82, 88, 94, 91, 102, 112, 121, 125], color: '#ec4899' },
    { id: 'spark6', data: [241, 248, 256, 262, 271, 278, 282, 284], color: '#8b5cf6' },
    { id: 'spark7', data: [38, 41, 42, 44, 46, 48, 49, 47], color: '#ef4444' },
    { id: 'spark8', data: [642, 608, 651, 618, 634, 622, 618, 621], color: '#14b8a6' },
  ];

  sparks.forEach(s => {
    safeChart(s.id, {
      type: 'line',
      data: {
        labels: s.data.map(() => ''),
        datasets: [{ data: s.data, borderColor: s.color, borderWidth: 2, pointRadius: 0, tension: 0.4, fill: true, backgroundColor: s.color + '15' }]
      },
      options: {
        responsive: true, maintainAspectRatio: false, animation: false,
        plugins: { legend: { display: false }, tooltip: { enabled: false } },
        scales: { x: { display: false }, y: { display: false } }
      }
    });
  });
}

/* ---- Report Tabs ---- */
function initReportTabs() {
  const tabs = document.querySelectorAll('.report-tab');
  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
    });
  });
}

/* ---- Input Tabs ---- */
function initInputTabs() {
  const tabs = document.querySelectorAll('.input-tab');
  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');

      const target = tab.getAttribute('data-input');
      document.querySelectorAll('.input-form-card').forEach(c => c.classList.add('hidden'));
      const el = document.getElementById(`input-${target}`);
      if (el) el.classList.remove('hidden');
    });
  });
}

/* ========================================
   BRAND ACTIVATION INPUT SYSTEM
======================================== */

// Storage keys
const STORAGE_KEYS = {
  kol: 'ba_kol_data',
  event: 'ba_event_data',
  sobiz: 'ba_sobiz_data',
  webinar: 'ba_webinar_data',
  media: 'ba_media_data',
  sentiment: 'ba_sentiment_data',
  joinx: 'ba_joinx_data'
};

function initBrandActivationInput() {
  // Modal controls
  setupModals();
  
  // Form handlers
  setupFormHandlers();
  
  // Load and display data
  loadAndDisplayAllData();
}

// ===== MODAL SETUP =====
function setupModals() {
  const modalOverlay = document.getElementById('modalOverlay');
  const modals = document.querySelectorAll('.modal');
  
  // Open modal buttons
  document.getElementById('btnInputKol')?.addEventListener('click', () => openModal('modalKolInput'));
  document.getElementById('btnInputEvent')?.addEventListener('click', () => openModal('modalEventInput'));
  document.getElementById('btnInputSobiz')?.addEventListener('click', () => openModal('modalSobizInput'));
  document.getElementById('btnInputWebinar')?.addEventListener('click', () => openModal('modalWebinarInput'));
  document.getElementById('btnInputMedia')?.addEventListener('click', () => openModal('modalMediaInput'));
  document.getElementById('btnInputSentiment')?.addEventListener('click', () => openModal('modalSentimentInput'));
  document.getElementById('btnInputJoinx')?.addEventListener('click', () => openModal('modalJoinxInput'));
  
  // Close buttons
  document.querySelectorAll('.modal-close').forEach(btn => {
    btn.addEventListener('click', () => closeAllModals());
  });
  
  document.querySelectorAll('.modal-close-btn').forEach(btn => {
    btn.addEventListener('click', () => closeAllModals());
  });
  
  modalOverlay?.addEventListener('click', closeAllModals);
  
  modals.forEach(modal => {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeAllModals();
    });
  });
}

function openModal(modalId) {
  closeAllModals();
  const modal = document.getElementById(modalId);
  const overlay = document.getElementById('modalOverlay');
  if (modal && overlay) {
    modal.classList.add('active');
    overlay.classList.add('active');
  }
}

function closeAllModals() {
  document.querySelectorAll('.modal').forEach(m => m.classList.remove('active'));
  document.getElementById('modalOverlay')?.classList.remove('active');
  document.querySelectorAll('form').forEach(f => f.reset());
}

// ===== FORM HANDLERS =====
function setupFormHandlers() {
  document.getElementById('formKolInput')?.addEventListener('submit', handleKolSubmit);
  document.getElementById('formEventInput')?.addEventListener('submit', handleEventSubmit);
  document.getElementById('formSobizInput')?.addEventListener('submit', handleSobizSubmit);
  document.getElementById('formWebinarInput')?.addEventListener('submit', handleWebinarSubmit);
  document.getElementById('formMediaInput')?.addEventListener('submit', handleMediaSubmit);
  document.getElementById('formSentimentInput')?.addEventListener('submit', handleSentimentSubmit);
  document.getElementById('formJoinxInput')?.addEventListener('submit', handleJoinxSubmit);
  
  // Delete all buttons
  document.getElementById('kolDeleteAll')?.addEventListener('click', () => deleteAllData('kol'));
  document.getElementById('eventDeleteAll')?.addEventListener('click', () => deleteAllData('event'));
  document.getElementById('sobizDeleteAll')?.addEventListener('click', () => deleteAllData('sobiz'));
  document.getElementById('webinarDeleteAll')?.addEventListener('click', () => deleteAllData('webinar'));
  document.getElementById('mediaDeleteAll')?.addEventListener('click', () => deleteAllData('media'));
  document.getElementById('sentimentDeleteAll')?.addEventListener('click', () => deleteAllData('sentiment'));
  document.getElementById('joinxDeleteAll')?.addEventListener('click', () => deleteAllData('joinx'));
  
  // Search inputs
  document.getElementById('kolSearch')?.addEventListener('keyup', (e) => searchTable('kol', e.target.value));
  document.getElementById('eventSearch')?.addEventListener('keyup', (e) => searchTable('event', e.target.value));
  document.getElementById('sobizSearch')?.addEventListener('keyup', (e) => searchTable('sobiz', e.target.value));
  document.getElementById('webinarSearch')?.addEventListener('keyup', (e) => searchTable('webinar', e.target.value));
  document.getElementById('mediaSearch')?.addEventListener('keyup', (e) => searchTable('media', e.target.value));
  document.getElementById('sentimentSearch')?.addEventListener('keyup', (e) => searchTable('sentiment', e.target.value));
  document.getElementById('joinxSearch')?.addEventListener('keyup', (e) => displayJoinxTable(e.target.value));
}

// ===== KOL HANDLER =====
function handleKolSubmit(e) {
  e.preventDefault();
  const data = {
    id: Date.now(),
    campaignName: document.getElementById('kolCampaignName').value,
    name: document.getElementById('kolName').value,
    platform: document.getElementById('kolPlatform').value,
    impression: parseInt(document.getElementById('kolImpression').value),
    engagement: parseInt(document.getElementById('kolEngagement').value),
    likes: parseInt(document.getElementById('kolLikes').value),
    engRate: ((parseInt(document.getElementById('kolEngagement').value) / parseInt(document.getElementById('kolImpression').value)) * 100).toFixed(2),
    area: document.getElementById('kolArea').value,
    month: document.getElementById('kolMonth').value,
    year: document.getElementById('kolYear').value,
  };
  
  saveData('kol', data);
  closeAllModals();
  loadAndDisplayAllData();
}

// ===== EVENT HANDLER =====
function handleEventSubmit(e) {
  e.preventDefault();
  const approach = parseInt(document.getElementById('eventApproach').value);
  const eventCount = parseInt(document.getElementById('eventCount').value);
  const peserta = parseInt(document.getElementById('eventPeserta').value);
  const lop = parseInt(document.getElementById('eventLOP').value);
  const agree = parseInt(document.getElementById('eventAgree').value);
  const ps = parseInt(document.getElementById('eventPS').value);
  
  const data = {
    id: Date.now(),
    name: document.getElementById('eventName').value,
    approach: approach,
    event: eventCount,
    peserta: peserta,
    lop: lop,
    agree: agree,
    ps: ps,
    approachToEvent: ((eventCount / approach) * 100).toFixed(2),
    eventToPeserta: ((peserta / eventCount) * 100).toFixed(2),
    pesertaToLOP: ((lop / peserta) * 100).toFixed(2),
    lopToAgree: ((agree / lop) * 100).toFixed(2),
    agreeToPS: ((ps / agree) * 100).toFixed(2),
    closeRate: ((ps / approach) * 100).toFixed(2),
    area: document.getElementById('eventArea').value,
    month: document.getElementById('eventMonth').value,
    year: document.getElementById('eventYear').value,
  };
  
  saveData('event', data);
  closeAllModals();
  loadAndDisplayAllData();
}

// ===== SOBIZ HANDLER =====
function handleSobizSubmit(e) {
  e.preventDefault();
  const reg = parseInt(document.getElementById('sobizReg').value);
  const leads = parseInt(document.getElementById('sobizLeads').value);
  const agree = parseInt(document.getElementById('sobizAgree').value);
  const ps = parseInt(document.getElementById('sobizPS').value);
  
  const data = {
    id: Date.now(),
    registrasi: reg,
    leads: leads,
    leadRate: ((leads / reg) * 100).toFixed(2),
    agree: agree,
    agreeRate: ((agree / leads) * 100).toFixed(2),
    ps: ps,
    closeRate: ((ps / agree) * 100).toFixed(2),
    area: document.getElementById('sobizArea').value,
    month: document.getElementById('sobizMonth').value,
    year: document.getElementById('sobizYear').value,
  };
  
  saveData('sobiz', data);
  closeAllModals();
  loadAndDisplayAllData();
}

// ===== WEBINAR HANDLER =====
function handleWebinarSubmit(e) {
  e.preventDefault();
  const aktivasi = parseInt(document.getElementById('webinarAktivasi').value);
  const peserta = parseInt(document.getElementById('webinarPeserta').value);
  const blasting = parseInt(document.getElementById('webinarBlasting').value);
  const leads = parseInt(document.getElementById('webinarLeads').value);
  const ps = parseInt(document.getElementById('webinarPS').value);
  
  const data = {
    id: Date.now(),
    name: document.getElementById('webinarName').value,
    aktivasi: aktivasi,
    peserta: peserta,
    attendance: ((peserta / aktivasi) * 100).toFixed(2),
    blasting: blasting,
    leads: leads,
    leadConv: ((leads / peserta) * 100).toFixed(2),
    ps: ps,
    salesConv: ((ps / leads) * 100).toFixed(2),
    area: document.getElementById('webinarArea').value,
    month: document.getElementById('webinarMonth').value,
    year: document.getElementById('webinarYear').value,
  };
  
  saveData('webinar', data);
  closeAllModals();
  loadAndDisplayAllData();
}

// ===== MEDIA HANDLER =====
function handleMediaSubmit(e) {
  e.preventDefault();
  const data = {
    id: Date.now(),
    nr: parseInt(document.getElementById('mediaNR').value),
    portal: parseInt(document.getElementById('mediaPortal').value),
    reach: parseInt(document.getElementById('mediaReach').value),
    area: document.getElementById('mediaArea').value,
    month: document.getElementById('mediaMonth').value,
    year: document.getElementById('mediaYear').value,
  };
  
  saveData('media', data);
  closeAllModals();
  loadAndDisplayAllData();
}

// ===== SENTIMENT HANDLER =====
function handleSentimentSubmit(e) {
  e.preventDefault();
  const mention = parseInt(document.getElementById('sentimentMention').value);
  const positive = parseInt(document.getElementById('sentimentPositive').value);
  const negative = parseInt(document.getElementById('sentimentNegative').value);
  const neutral = parseInt(document.getElementById('sentimentNeutral').value);
  
  const data = {
    id: Date.now(),
    mention: mention,
    positive: positive,
    positivePct: ((positive / mention) * 100).toFixed(2),
    negative: negative,
    negativePct: ((negative / mention) * 100).toFixed(2),
    neutral: neutral,
    neutralPct: ((neutral / mention) * 100).toFixed(2),
    area: document.getElementById('sentimentArea').value,
    month: document.getElementById('sentimentMonth').value,
    year: document.getElementById('sentimentYear').value,
  };
  
  saveData('sentiment', data);
  closeAllModals();
  loadAndDisplayAllData();
}

// ===== DATA BASE JOINX HANDLER =====
function joinxEscape(v) {
  return String(v == null ? '' : v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}
function joinxStatusBadge(status) {
  const map = {
    'Baru': '#6366f1', 'Dalam Proses': '#f59e0b', 'Dalam Peninjauan': '#0ea5e9',
    'Dipublikasikan': '#10b981', 'Ditangguhkan': '#ef4444', 'Dijeda': '#64748b'
  };
  const c = map[status] || '#64748b';
  return `<span class="badge" style="background:${c}1a;color:${c};border:1px solid ${c}40">${joinxEscape(status||'-')}</span>`;
}
function joinxLink(val, label) {
  const v = (val || '').trim();
  if (!v) return '-';
  if (/^https?:\/\//i.test(v)) return `<a href="${joinxEscape(v)}" target="_blank" rel="noopener" style="color:#6366f1"><i class="fa-solid fa-link"></i> ${label}</a>`;
  return joinxEscape(v);
}

function handleJoinxSubmit(e) {
  e.preventDefault();
  const data = {
    id: Date.now(),
    tanggal:    document.getElementById('joinxTanggal').value,
    witel:      document.getElementById('joinxWitel').value,
    join:       document.getElementById('joinxJoin').value,
    sosmed:     document.getElementById('joinxSosmed').value,
    tema:       document.getElementById('joinxTema').value,
    island:     document.getElementById('joinxIsland').value,
    produk:     document.getElementById('joinxProduk').value,
    index:      document.getElementById('joinxIndex').value,
    unit:       document.getElementById('joinxUnit').value,
    raw:        document.getElementById('joinxRaw').value,
    status:     document.getElementById('joinxStatus').value,
    tglPosting: document.getElementById('joinxTglPosting').value,
    peserta:    parseInt(document.getElementById('joinxPeserta').value) || 0,
    evident:    document.getElementById('joinxEvident').value,
  };
  saveData('joinx', data);
  closeAllModals();
  loadAndDisplayAllData();
}

// ===== DATA BASE JOINX TABLE =====
function displayJoinxTable(filter) {
  let data = loadData('joinx');
  const tbody = document.getElementById('joinxTableBody');
  if (!tbody) return;

  const q = (filter || '').toLowerCase();
  const shown = q ? data.filter(d => Object.values(d).join(' ').toLowerCase().includes(q)) : data;

  if (!shown.length) {
    tbody.innerHTML = `<tr><td colspan="15" style="text-align:center;color:#94a3b8;padding:24px">${q ? 'Tidak ada hasil pencarian.' : 'Belum ada data. Klik "Input Kegiatan" untuk menambah.'}</td></tr>`;
  } else {
    tbody.innerHTML = shown.map(d => `
      <tr>
        <td>${joinxEscape(d.tanggal)}</td>
        <td>${joinxEscape(d.witel)}</td>
        <td>${joinxEscape(d.join)}</td>
        <td>${joinxEscape(d.sosmed)}</td>
        <td>${joinxEscape(d.tema)}</td>
        <td>${joinxEscape(d.island)}</td>
        <td>${joinxEscape(d.produk)}</td>
        <td>${d.index ? `<span class="badge">${joinxEscape(d.index)}</span>` : '-'}</td>
        <td>${joinxEscape(d.unit)}</td>
        <td>${joinxLink(d.raw, 'Aset')}</td>
        <td>${joinxStatusBadge(d.status)}</td>
        <td>${joinxEscape(d.tglPosting)}</td>
        <td>${(d.peserta || 0).toLocaleString('id-ID')}</td>
        <td>${joinxLink(d.evident, 'Bukti')}</td>
        <td>
          <div class="action-buttons">
            <button class="btn-edit" onclick="editJoinxData(${d.id})"><i class="fa-solid fa-pen"></i></button>
            <button class="btn-delete" onclick="deleteJoinx(${d.id})"><i class="fa-solid fa-trash"></i></button>
          </div>
        </td>
      </tr>
    `).join('');
  }

  updateJoinxAnalytics(data);
}

function deleteJoinx(id) {
  if (confirm('Hapus data ini?')) {
    deleteDataItem('joinx', id);
    loadAndDisplayAllData();
  }
}

function editJoinxData(id) {
  const d = loadData('joinx').find(x => x.id === id);
  if (!d) return;
  document.getElementById('joinxTanggal').value    = d.tanggal || '';
  document.getElementById('joinxWitel').value      = d.witel || '';
  document.getElementById('joinxJoin').value       = d.join || '';
  document.getElementById('joinxSosmed').value     = d.sosmed || '';
  document.getElementById('joinxTema').value       = d.tema || '';
  document.getElementById('joinxIsland').value     = d.island || '';
  document.getElementById('joinxProduk').value     = d.produk || '';
  document.getElementById('joinxIndex').value      = d.index || '';
  document.getElementById('joinxUnit').value       = d.unit || '';
  document.getElementById('joinxRaw').value        = d.raw || '';
  document.getElementById('joinxStatus').value     = d.status || 'Baru';
  document.getElementById('joinxTglPosting').value = d.tglPosting || '';
  document.getElementById('joinxPeserta').value    = d.peserta || '';
  document.getElementById('joinxEvident').value    = d.evident || '';
  deleteDataItem('joinx', id);
  openModal('modalJoinxInput');
}

function updateJoinxAnalytics(data) {
  const total = data.length;
  const totalPeserta = data.reduce((s, d) => s + (parseInt(d.peserta) || 0), 0);
  const published = data.filter(d => d.status === 'Dipublikasikan').length;
  const proses = data.filter(d => d.status === 'Dalam Proses').length;
  const set = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
  set('joinxTotalCount', total);
  set('joinxTotalPeserta', totalPeserta.toLocaleString('id-ID'));
  set('joinxTotalPublished', published);
  set('joinxTotalProses', proses);
}

// ===== STORAGE FUNCTIONS =====
function saveData(type, data) {
  let allData = JSON.parse(localStorage.getItem(STORAGE_KEYS[type]) || '[]');
  allData.push(data);
  localStorage.setItem(STORAGE_KEYS[type], JSON.stringify(allData));
}

function loadData(type) {
  return JSON.parse(localStorage.getItem(STORAGE_KEYS[type]) || '[]');
}

function deleteDataItem(type, id) {
  let allData = loadData(type);
  allData = allData.filter(d => d.id !== id);
  localStorage.setItem(STORAGE_KEYS[type], JSON.stringify(allData));
}

function deleteAllData(type) {
  if (confirm('Apakah Anda yakin ingin menghapus semua data?')) {
    localStorage.removeItem(STORAGE_KEYS[type]);
    loadAndDisplayAllData();
  }
}

// ===== DISPLAY & UPDATE =====
function loadAndDisplayAllData() {
  displayKolTable();
  displayEventTable();
  displaySobizTable();
  displayWebinarTable();
  displayMediaTable();
  displaySentimentTable();
  displayJoinxTable();
  updateAllAnalytics();
}

// ===== KOL TABLE =====
function displayKolTable() {
  const data = loadData('kol');
  const tbody = document.getElementById('kolTableBody');
  if (!tbody) return;
  
  tbody.innerHTML = data.map(d => `
    <tr>
      <td>${d.campaignName}</td>
      <td>${d.name}</td>
      <td>${d.platform}</td>
      <td>${d.impression.toLocaleString('id-ID')}</td>
      <td>${d.engagement.toLocaleString('id-ID')}</td>
      <td>${d.likes.toLocaleString('id-ID')}</td>
      <td><span class="badge">${d.engRate}%</span></td>
      <td>${d.area}</td>
      <td>${d.month}</td>
      <td>
        <div class="action-buttons">
          <button class="btn-edit" onclick="editKolData(${d.id})"><i class="fa-solid fa-pen"></i></button>
          <button class="btn-delete" onclick="deleteKol(${d.id})"><i class="fa-solid fa-trash"></i></button>
        </div>
      </td>
    </tr>
  `).join('');
  
  updateKolAnalytics(data);
}

function deleteKol(id) {
  if (confirm('Hapus data ini?')) {
    deleteDataItem('kol', id);
    loadAndDisplayAllData();
  }
}

function editKolData(id) {
  const data = loadData('kol').find(d => d.id === id);
  if (data) {
    document.getElementById('kolCampaignName').value = data.campaignName;
    document.getElementById('kolName').value = data.name;
    document.getElementById('kolPlatform').value = data.platform;
    document.getElementById('kolImpression').value = data.impression;
    document.getElementById('kolEngagement').value = data.engagement;
    document.getElementById('kolLikes').value = data.likes;
    document.getElementById('kolArea').value = data.area;
    document.getElementById('kolMonth').value = data.month;
    document.getElementById('kolYear').value = data.year;
    deleteDataItem('kol', id);
    openModal('modalKolInput');
  }
}

function updateKolAnalytics(data) {
  const total = data.length;
  const totalImp = data.reduce((sum, d) => sum + d.impression, 0);
  const totalEng = data.reduce((sum, d) => sum + d.engagement, 0);
  const avgRate = total > 0 ? (totalEng / totalImp * 100).toFixed(2) : 0;
  
  document.getElementById('kolTotalCampaign').textContent = total;
  document.getElementById('kolTotalImpression').textContent = totalImp.toLocaleString('id-ID');
  document.getElementById('kolTotalEngagement').textContent = totalEng.toLocaleString('id-ID');
  document.getElementById('kolAvgEngRate').textContent = avgRate + '%';
}

// ===== EVENT TABLE =====
function displayEventTable() {
  const data = loadData('event');
  const tbody = document.getElementById('eventTableBody');
  if (!tbody) return;
  
  tbody.innerHTML = data.map(d => `
    <tr>
      <td>${d.name}</td>
      <td>${d.approach}</td>
      <td>${d.event}</td>
      <td>${d.peserta}</td>
      <td>${d.lop}</td>
      <td>${d.agree}</td>
      <td>${d.ps}</td>
      <td><span class="badge">${d.closeRate}%</span></td>
      <td>${d.area}</td>
      <td>${d.month}</td>
      <td>
        <div class="action-buttons">
          <button class="btn-edit" onclick="deleteEvent(${d.id})"><i class="fa-solid fa-trash"></i></button>
        </div>
      </td>
    </tr>
  `).join('');
  
  updateEventAnalytics(data);
}

function deleteEvent(id) {
  if (confirm('Hapus data ini?')) {
    deleteDataItem('event', id);
    loadAndDisplayAllData();
  }
}

function updateEventAnalytics(data) {
  const total = data.length;
  const totalPeserta = data.reduce((sum, d) => sum + d.peserta, 0);
  const totalPS = data.reduce((sum, d) => sum + d.ps, 0);
  const avgClose = total > 0 ? (data.reduce((sum, d) => sum + parseFloat(d.closeRate), 0) / total).toFixed(2) : 0;
  
  document.getElementById('eventTotalCount').textContent = total;
  document.getElementById('eventTotalPeserta').textContent = totalPeserta.toLocaleString('id-ID');
  document.getElementById('eventTotalPS').textContent = totalPS.toLocaleString('id-ID');
  document.getElementById('eventAvgCloseRate').textContent = avgClose + '%';
}

// ===== SOBIZ TABLE =====
function displaySobizTable() {
  const data = loadData('sobiz');
  const tbody = document.getElementById('sobizTableBody');
  if (!tbody) return;
  
  tbody.innerHTML = data.map(d => `
    <tr>
      <td>${d.registrasi.toLocaleString('id-ID')}</td>
      <td>${d.leads.toLocaleString('id-ID')}</td>
      <td><span class="badge">${d.leadRate}%</span></td>
      <td>${d.agree.toLocaleString('id-ID')}</td>
      <td><span class="badge">${d.agreeRate}%</span></td>
      <td>${d.ps.toLocaleString('id-ID')}</td>
      <td><span class="badge">${d.closeRate}%</span></td>
      <td>${d.area}</td>
      <td>${d.month}</td>
      <td>
        <div class="action-buttons">
          <button class="btn-delete" onclick="deleteSobiz(${d.id})"><i class="fa-solid fa-trash"></i></button>
        </div>
      </td>
    </tr>
  `).join('');
  
  updateSobizAnalytics(data);
}

function deleteSobiz(id) {
  if (confirm('Hapus data ini?')) {
    deleteDataItem('sobiz', id);
    loadAndDisplayAllData();
  }
}

function updateSobizAnalytics(data) {
  const totalReg = data.reduce((sum, d) => sum + d.registrasi, 0);
  const totalLeads = data.reduce((sum, d) => sum + d.leads, 0);
  const totalPS = data.reduce((sum, d) => sum + d.ps, 0);
  const avgClose = data.length > 0 ? (data.reduce((sum, d) => sum + parseFloat(d.closeRate), 0) / data.length).toFixed(2) : 0;
  
  document.getElementById('sobizTotalReg').textContent = totalReg.toLocaleString('id-ID');
  document.getElementById('sobizTotalLeads').textContent = totalLeads.toLocaleString('id-ID');
  document.getElementById('sobizTotalPS').textContent = totalPS.toLocaleString('id-ID');
  document.getElementById('sobizAvgCloseRate').textContent = avgClose + '%';
}

// ===== WEBINAR TABLE =====
function displayWebinarTable() {
  const data = loadData('webinar');
  const tbody = document.getElementById('webinarTableBody');
  if (!tbody) return;
  
  tbody.innerHTML = data.map(d => `
    <tr>
      <td>${d.name}</td>
      <td>${d.aktivasi}</td>
      <td>${d.peserta}</td>
      <td><span class="badge">${d.attendance}%</span></td>
      <td>${d.blasting}</td>
      <td>${d.leads}</td>
      <td><span class="badge">${d.leadConv}%</span></td>
      <td>${d.ps}</td>
      <td>${d.area}</td>
      <td>${d.month}</td>
      <td>
        <div class="action-buttons">
          <button class="btn-delete" onclick="deleteWebinar(${d.id})"><i class="fa-solid fa-trash"></i></button>
        </div>
      </td>
    </tr>
  `).join('');
  
  updateWebinarAnalytics(data);
}

function deleteWebinar(id) {
  if (confirm('Hapus data ini?')) {
    deleteDataItem('webinar', id);
    loadAndDisplayAllData();
  }
}

function updateWebinarAnalytics(data) {
  const total = data.length;
  const totalPeserta = data.reduce((sum, d) => sum + d.peserta, 0);
  const totalLeads = data.reduce((sum, d) => sum + d.leads, 0);
  const avgSalesConv = total > 0 ? (data.reduce((sum, d) => sum + parseFloat(d.salesConv), 0) / total).toFixed(2) : 0;
  
  document.getElementById('webinarTotalCount').textContent = total;
  document.getElementById('webinarTotalPeserta').textContent = totalPeserta.toLocaleString('id-ID');
  document.getElementById('webinarTotalLeads').textContent = totalLeads.toLocaleString('id-ID');
  document.getElementById('webinarAvgSalesConv').textContent = avgSalesConv + '%';
}

// ===== MEDIA TABLE =====
function displayMediaTable() {
  const data = loadData('media');
  const tbody = document.getElementById('mediaTableBody');
  if (!tbody) return;
  
  tbody.innerHTML = data.map(d => `
    <tr>
      <td>${d.nr}</td>
      <td>${d.portal}</td>
      <td>${d.reach.toLocaleString('id-ID')}</td>
      <td>${d.area}</td>
      <td>${d.month}</td>
      <td>
        <div class="action-buttons">
          <button class="btn-delete" onclick="deleteMedia(${d.id})"><i class="fa-solid fa-trash"></i></button>
        </div>
      </td>
    </tr>
  `).join('');
  
  updateMediaAnalytics(data);
}

function deleteMedia(id) {
  if (confirm('Hapus data ini?')) {
    deleteDataItem('media', id);
    loadAndDisplayAllData();
  }
}

function updateMediaAnalytics(data) {
  const totalNR = data.reduce((sum, d) => sum + d.nr, 0);
  const totalPortal = data.reduce((sum, d) => sum + d.portal, 0);
  const totalReach = data.reduce((sum, d) => sum + d.reach, 0);
  const avgReach = data.length > 0 ? (totalReach / data.length).toFixed(0) : 0;
  
  document.getElementById('mediaTotalNR').textContent = totalNR;
  document.getElementById('mediaTotalPortal').textContent = totalPortal;
  document.getElementById('mediaTotalReach').textContent = totalReach.toLocaleString('id-ID');
  document.getElementById('mediaAvgReach').textContent = avgReach.toLocaleString('id-ID');
}

// ===== SENTIMENT TABLE =====
function displaySentimentTable() {
  const data = loadData('sentiment');
  const tbody = document.getElementById('sentimentTableBody');
  if (!tbody) return;
  
  tbody.innerHTML = data.map(d => `
    <tr>
      <td>${d.mention}</td>
      <td>${d.positive}</td>
      <td><span class="badge up">${d.positivePct}%</span></td>
      <td>${d.neutral}</td>
      <td><span class="badge">${d.neutralPct}%</span></td>
      <td>${d.negative}</td>
      <td><span class="badge down">${d.negativePct}%</span></td>
      <td>${d.area}</td>
      <td>${d.month}</td>
      <td>
        <div class="action-buttons">
          <button class="btn-delete" onclick="deleteSentiment(${d.id})"><i class="fa-solid fa-trash"></i></button>
        </div>
      </td>
    </tr>
  `).join('');
  
  updateSentimentAnalytics(data);
}

function deleteSentiment(id) {
  if (confirm('Hapus data ini?')) {
    deleteDataItem('sentiment', id);
    loadAndDisplayAllData();
  }
}

function updateSentimentAnalytics(data) {
  const totalMention = data.reduce((sum, d) => sum + d.mention, 0);
  const totalPos = data.reduce((sum, d) => sum + d.positive, 0);
  const totalNeg = data.reduce((sum, d) => sum + d.negative, 0);
  const totalNeu = data.reduce((sum, d) => sum + d.neutral, 0);
  
  const posPct = totalMention > 0 ? ((totalPos / totalMention) * 100).toFixed(2) : 0;
  const negPct = totalMention > 0 ? ((totalNeg / totalMention) * 100).toFixed(2) : 0;
  const neuPct = totalMention > 0 ? ((totalNeu / totalMention) * 100).toFixed(2) : 0;
  
  document.getElementById('sentimentTotalMention').textContent = totalMention;
  document.getElementById('sentimentPositivePct').textContent = posPct + '%';
  document.getElementById('sentimentNegativePct').textContent = negPct + '%';
  document.getElementById('sentimentNeutralPct').textContent = neuPct + '%';
}

// ===== SEARCH & FILTER =====
function searchTable(type, searchText) {
  const data = loadData(type).filter(d => {
    const values = Object.values(d).join(' ').toLowerCase();
    return values.includes(searchText.toLowerCase());
  });
  
  switch(type) {
    case 'kol':
      const tbodyKol = document.getElementById('kolTableBody');
      if (tbodyKol) {
        tbodyKol.innerHTML = data.map(d => `
          <tr>
            <td>${d.campaignName}</td>
            <td>${d.name}</td>
            <td>${d.platform}</td>
            <td>${d.impression.toLocaleString('id-ID')}</td>
            <td>${d.engagement.toLocaleString('id-ID')}</td>
            <td>${d.likes.toLocaleString('id-ID')}</td>
            <td><span class="badge">${d.engRate}%</span></td>
            <td>${d.area}</td>
            <td>${d.month}</td>
            <td>
              <div class="action-buttons">
                <button class="btn-delete" onclick="deleteKol(${d.id})"><i class="fa-solid fa-trash"></i></button>
              </div>
            </td>
          </tr>
        `).join('');
      }
      break;
  }
}

function updateAllAnalytics() {
  updateKolAnalytics(loadData('kol'));
  updateEventAnalytics(loadData('event'));
  updateSobizAnalytics(loadData('sobiz'));
  updateWebinarAnalytics(loadData('webinar'));
  updateMediaAnalytics(loadData('media'));
  updateSentimentAnalytics(loadData('sentiment'));
}


/* =====================================================================
   DMO TREG3 — ENHANCEMENTS
   Real Excel data rendering, year switcher, Excel import, manual input,
   settings & helpers. Appended on top of the original NEXUS engine so
   that ALL original features remain intact.
===================================================================== */
(function () {
  'use strict';

  const D = window.DMO_DATA || {};
  const MID = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  const SUMKEY = ['JAN', 'FEB', 'MAR', 'APR', 'MEI', 'JUN', 'JUL', 'AGU', 'SEP', 'OKT', 'NOV', 'DES'];
  const CHANNELS = ['Instagram', 'Facebook', 'TikTok', 'Youtube', 'Twitter', 'Linkedin'];
  const COLORS = {
    Instagram: '#e1306c', Facebook: '#1877f2', TikTok: '#000000',
    Youtube: '#ff0000', Twitter: '#1da1f2', Linkedin: '#0077b5'
  };
  const C = { indigo: '#6366f1', violet: '#8b5cf6', cyan: '#06b6d4', emerald: '#10b981', amber: '#f59e0b', rose: '#f43f5e', blue: '#0ea5e9', pink: '#ec4899', red: '#ef4444', teal: '#14b8a6', slate: '#64748b' };

  /* ---------- formatting helpers ---------- */
  function fmt(n) { if (n == null || isNaN(n)) return '0'; return Math.round(Number(n)).toLocaleString('id-ID'); }
  function rupiah(n) { return 'Rp ' + fmt(n); }
  function pct(part, whole) { if (!whole) return '0%'; return (part / whole * 100).toFixed(1) + '%'; }
  function num(v) { const n = Number(v); return isNaN(n) ? 0 : n; }
  function alpha(hex, a) { return hex + Math.round(a * 255).toString(16).padStart(2, '0'); }

  /* ---------- toast ---------- */
  function toast(msg, type) {
    const wrap = document.getElementById('toastWrap');
    if (!wrap) return;
    const icon = type === 'success' ? 'circle-check' : type === 'error' ? 'circle-exclamation' : 'circle-info';
    const t = document.createElement('div');
    t.className = 'toast ' + (type || 'info');
    t.innerHTML = '<i class="fa-solid fa-' + icon + '"></i><span>' + msg + '</span>';
    wrap.appendChild(t);
    setTimeout(() => { t.classList.add('out'); setTimeout(() => t.remove(), 300); }, 3200);
  }

  /* ---------- data accessors ---------- */
  function adsY(year) { return (D.ads && D.ads[year]) ? D.ads[year] : {}; }
  function adsYTD(year, key) { const a = adsY(year); return a[key] ? num(a[key].ytd) : 0; }
  function adsMon(year, key) { const a = adsY(year); return a[key] ? a[key].m.map(num) : new Array(12).fill(0); }

  // sosmed monthly summary per area -> arrays of 12
  function smArea(area, year) {
    const obj = (D.sosmed && D.sosmed.summary && D.sosmed.summary['area' + area + '_' + year]) || {};
    const foll = [], eng = [], imp = [], post = [];
    SUMKEY.forEach(k => {
      const m = obj[k] || {};
      foll.push(num(m.Followers)); eng.push(num(m.Engagement));
      imp.push(num(m.Impression)); post.push(num(m['Total Post']));
    });
    return { foll, eng, imp, post };
  }
  // combined both areas
  function smCombined(year) {
    const a1 = smArea(1, year), a2 = smArea(2, year);
    const foll = [], eng = [], imp = [], post = [];
    for (let i = 0; i < 12; i++) {
      foll.push(a1.foll[i] + a2.foll[i]);
      eng.push(a1.eng[i] + a2.eng[i]);
      imp.push(a1.imp[i] + a2.imp[i]);
      post.push(a1.post[i] + a2.post[i]);
    }
    // followers = stock metric. Combined total must be the latest known
    // value of EACH area added together (areas may report in different
    // months), not the last non-zero month of the summed series.
    const lastNZ = (arr) => { for (let i = 11; i >= 0; i--) { if (arr[i] > 0) return arr[i]; } return 0; };
    const totalFollowers = lastNZ(a1.foll) + lastNZ(a2.foll);
    return {
      a1, a2, foll, eng, imp, post,
      totalFollowers,
      totalEng: eng.reduce((s, v) => s + v, 0),
      totalImp: imp.reduce((s, v) => s + v, 0),
      totalPost: post.reduce((s, v) => s + v, 0)
    };
  }
  // platform engagement share for a year (sum both areas, all months, from detail)
  function platformEng(year) {
    const out = {}; CHANNELS.forEach(c => out[c] = 0);
    [1, 2].forEach(area => {
      const det = (D.sosmed && D.sosmed.detail && D.sosmed.detail['area' + area + '_' + year]) || {};
      Object.keys(det).forEach(mk => {
        const m = det[mk] || {};
        CHANNELS.forEach(c => { if (m[c] && m[c].Engagement) out[c] += num(m[c].Engagement); });
      });
    });
    return out;
  }

  /* ---------- chart config helpers ---------- */
  function legendTop() {
    return { display: true, position: 'top', labels: { color: textColor(), font: { family: 'DM Sans', size: 11 }, usePointStyle: true, pointStyleWidth: 8 } };
  }
  function lineDS(label, data, color, fill) {
    return { label: label, data: data, borderColor: color, backgroundColor: fill ? alpha(color, 0.10) : color, tension: 0.4, fill: !!fill, pointRadius: 2.5, pointBackgroundColor: color, borderWidth: 2 };
  }
  function lineChart(id, labels, datasets) {
    safeChart(id, { type: 'line', data: { labels, datasets }, options: { ...baseChartOptions(), plugins: { ...baseChartOptions().plugins, legend: legendTop() } } });
  }
  function barChart(id, labels, datasets, horizontal) {
    const o = { ...baseChartOptions(), plugins: { ...baseChartOptions().plugins, legend: datasets.length > 1 ? legendTop() : { display: false } } };
    if (horizontal) o.indexAxis = 'y';
    safeChart(id, { type: 'bar', data: { labels, datasets }, options: o });
  }
  function doughnut(id, labels, data, colors) {
    safeChart(id, {
      type: 'doughnut',
      data: { labels, datasets: [{ data, backgroundColor: colors, borderWidth: 2, borderColor: isDark() ? '#1e293b' : '#fff' }] },
      options: { ...baseChartOptions(), cutout: '62%', scales: {}, plugins: { legend: { display: true, position: 'bottom', labels: { color: textColor(), font: { family: 'DM Sans', size: 11 }, usePointStyle: true, padding: 12 } }, tooltip: baseChartOptions().plugins.tooltip } }
    });
  }

  /* ---------- stat card setter (uses original animateCounters) ---------- */
  function setTarget(id, value, prefix) {
    const el = document.getElementById(id);
    if (!el) return;
    const v = Math.round(num(value));
    el.setAttribute('data-target', v);
    if (prefix) el.setAttribute('data-prefix', prefix);
    // Write the value directly so elements that aren't ".stat-value"
    // (e.g. the Area Comparison <strong> stats) are populated too.
    el.textContent = (prefix ? prefix + ' ' : '') + v.toLocaleString('id-ID');
  }
  function setText(id, text) { const el = document.getElementById(id); if (el) el.textContent = text; }

  /* =================================================================
     OVERVIEW
  ================================================================= */
  function renderOverview(year) {
    const sm = smCombined(year);
    setTarget('ovrImpression', adsYTD(year, 'Impression'));
    setTarget('ovrTraffic', adsYTD(year, 'Traffic'));
    setTarget('ovrLeads', adsYTD(year, 'Leads'));
    setTarget('ovrSales', adsYTD(year, 'PS'));
    setTarget('ovrEngagement', sm.totalEng);
    setTarget('ovrFollowers', sm.totalFollowers);
    setTarget('ovrSpend', adsYTD(year, 'Spent'), 'Rp');
    const ps = adsYTD(year, 'PS');
    setTarget('ovrCPS', ps ? adsYTD(year, 'Spent') / ps : 0, 'Rp');
    animateCounters(document.getElementById('page-overview'));

    setText('ovrImpressionChg', 'YTD ' + year);
    setText('ovrTrendSub', 'Impression (K), Leads & Sales — ' + year);

    // trend chart
    lineChart('trendChart', MID, [
      lineDS('Impression (K)', adsMon(year, 'Impression').map(v => Math.round(v / 1000)), C.indigo, true),
      lineDS('Leads', adsMon(year, 'Leads'), C.emerald, true),
      lineDS('Sales (PS)', adsMon(year, 'PS'), C.amber, true)
    ]);

    // platform engagement doughnut
    const pe = platformEng(year);
    const peVals = CHANNELS.map(c => pe[c]);
    const peTotal = peVals.reduce((s, v) => s + v, 0);
    if (peTotal > 0) {
      doughnut('platformChart', CHANNELS, peVals, CHANNELS.map(c => COLORS[c]));
    } else {
      doughnut('platformChart', ['Belum ada data sosmed'], [1], ['#cbd5e1']);
    }

    // area engagement bar (Area1 vs Area2)
    const a1e = sm.a1.eng.reduce((s, v) => s + v, 0);
    const a2e = sm.a2.eng.reduce((s, v) => s + v, 0);
    barChart('areaChart', ['Area 1 (Jateng DIY)', 'Area 2 (JBN)'], [
      { label: 'Engagement YTD', data: [a1e, a2e], backgroundColor: [C.indigo, C.violet], borderRadius: 8, barThickness: 60 }
    ]);

    // efficiency: monthly CPL line
    lineChart('efficiencyChart', MID, [lineDS('CPL (Rp)', adsMon(year, 'CPL'), C.cyan, true)]);

    // funnel
    buildFunnel('ovrFunnel', year);

    // insight chips
    const cpl = adsYTD(year, 'CPL'), cps2 = ps ? Math.round(adsYTD(year, 'Spent') / ps) : 0;
    const leadRate = pct(adsYTD(year, 'Leads'), adsYTD(year, 'Traffic'));
    const closeRate = pct(ps, adsYTD(year, 'Leads'));
    insight('ovrInsight', [
      ['fa-bullseye', 'Close Rate (Leads→PS)', closeRate],
      ['fa-filter', 'Lead Rate (Traffic→Leads)', leadRate],
      ['fa-coins', 'Cost / Sale (CPS)', rupiah(cps2)],
      ['fa-users', 'Followers Sosmed', fmt(sm.totalFollowers)]
    ]);
  }

  function buildFunnel(elId, year) {
    const el = document.getElementById(elId);
    if (!el) return;
    const steps = [
      ['Impression', adsYTD(year, 'Impression'), C.indigo],
      ['Traffic', adsYTD(year, 'Traffic'), C.blue],
      ['Leads', adsYTD(year, 'Leads'), C.cyan],
      ['Valid Leads', adsYTD(year, 'Valid Leads'), C.emerald],
      ['Agree', adsYTD(year, 'Agree'), C.amber],
      ['PS (Sales)', adsYTD(year, 'PS'), C.rose]
    ];
    const max = Math.max(...steps.map(s => s[1]), 1);
    el.innerHTML = steps.map((s, i) => {
      const w = Math.max(28, Math.round(30 + 70 * (s[1] / max)));
      const conv = i === 0 ? '' : ' · ' + pct(s[1], steps[i - 1][1]);
      return '<div class="funnel-step"><div class="funnel-bar" style="--w:' + w + '%;--color:' + s[2] + '">' +
        '<span class="funnel-label">' + s[0] + conv + '</span>' +
        '<span class="funnel-val">' + fmt(s[1]) + '</span></div></div>';
    }).join('');
  }

  function insight(elId, chips) {
    const el = document.getElementById(elId);
    if (!el) return;
    el.innerHTML = chips.map(c =>
      '<div class="insight-chip"><i class="fa-solid ' + c[0] + '"></i> ' + c[1] + ': <strong>' + c[2] + '</strong></div>'
    ).join('');
  }

  /* =================================================================
     ADS / PILAR 2
  ================================================================= */
  function renderAds(year) {
    setTarget('adsImpression', adsYTD(year, 'Impression'));
    setTarget('adsTraffic', adsYTD(year, 'Traffic'));
    setTarget('adsLeads', adsYTD(year, 'Leads'));
    setTarget('adsValid', adsYTD(year, 'Valid Leads'));
    setTarget('adsVerified', adsYTD(year, 'Verified Leads'));
    setTarget('adsAgree', adsYTD(year, 'Agree'));
    setTarget('adsSales', adsYTD(year, 'PS'));
    setTarget('adsSpend', adsYTD(year, 'Spent'), 'Rp');
    animateCounters(document.getElementById('page-ads'));

    // formula values
    const imp = adsYTD(year, 'Impression'), tr = adsYTD(year, 'Traffic'),
      lead = adsYTD(year, 'Leads'), agree = adsYTD(year, 'Agree'),
      ps = adsYTD(year, 'PS'), spent = adsYTD(year, 'Spent');
    setText('fCPC', rupiah(tr ? spent / tr : 0));
    setText('fCPL', rupiah(lead ? spent / lead : 0));
    setText('fCPS', rupiah(ps ? spent / ps : 0));
    setText('fCTR', pct(tr, imp));
    setText('fLeadRate', pct(lead, tr));
    setText('fCloseRate', pct(ps, lead));
    setText('adsSpendSub', 'Spend vs Sales bulanan — ' + year);
    setText('adsLeadsSub', 'Leads vs Sales bulanan — ' + year);

    lineChart('spendSalesChart', MID, [
      lineDS('Spend (Rp jt)', adsMon(year, 'Spent').map(v => Math.round(v / 1e6)), C.red, true),
      lineDS('Sales (PS)', adsMon(year, 'PS'), C.emerald, false)
    ]);
    lineChart('leadsSalesChart', MID, [
      lineDS('Leads', adsMon(year, 'Leads'), C.cyan, true),
      lineDS('Sales (PS)', adsMon(year, 'PS'), C.amber, true)
    ]);
    // conversion funnel (horizontal bar)
    barChart('conversionChart',
      ['Impression', 'Traffic', 'Leads', 'Valid', 'Agree', 'PS'],
      [{ label: 'Funnel', data: [imp, tr, lead, adsYTD(year, 'Valid Leads'), agree, ps], backgroundColor: [C.indigo, C.blue, C.cyan, C.emerald, C.amber, C.rose], borderRadius: 6 }],
      true);
    lineChart('cpcChart', MID, [
      lineDS('CPC (Rp)', adsMon(year, 'CPC'), C.violet, true),
      lineDS('CPL (Rp ÷100)', adsMon(year, 'CPL').map(v => Math.round(v / 100)), C.amber, false)
    ]);
  }

  /* =================================================================
     SOCIAL MEDIA
  ================================================================= */
  /* ----- per-platform reporting helpers ----- */
  const PLAT_LABEL = { Ringkasan: 'Ringkasan', Instagram: 'Instagram', Facebook: 'Facebook', TikTok: 'TikTok', Youtube: 'YouTube', Twitter: 'Twitter/X', Linkedin: 'LinkedIn' };
  const PLAT_ICON = { Ringkasan: 'fa-solid fa-grip', Instagram: 'fa-brands fa-instagram', Facebook: 'fa-brands fa-facebook', TikTok: 'fa-brands fa-tiktok', Youtube: 'fa-brands fa-youtube', Twitter: 'fa-brands fa-x-twitter', Linkedin: 'fa-brands fa-linkedin' };
  const PLAT_COLOR = { Ringkasan: C.indigo, Instagram: '#e1306c', Facebook: '#1877f2', TikTok: '#111111', Youtube: '#ff0000', Twitter: '#1da1f2', Linkedin: '#0077b5' };
  const SEG_LABEL = { all: 'Semua Area', '1': 'Area 1', '2': 'Area 2' };
  const smState = { plat: 'Ringkasan', seg: 'all' };

  // per-channel monthly arrays from DETAIL data (each area has its own accounts)
  function smChannel(platform, area, year) {
    const det = (D.sosmed && D.sosmed.detail && D.sosmed.detail['area' + area + '_' + year]) || {};
    const foll = [], eng = [], imp = [], post = [];
    SUMKEY.forEach(k => {
      const m = (det[k] && det[k][platform]) || {};
      foll.push(num(m.Followers)); eng.push(num(m.Engagement));
      imp.push(num(m.Impression)); post.push(num(m['Total Post']));
    });
    return { foll, eng, imp, post };
  }
  function smScopeArea(platform, area, year) {
    return platform === 'Ringkasan' ? smArea(area, year) : smChannel(platform, area, year);
  }
  function combineAB(a, b) {
    const foll = [], eng = [], imp = [], post = [];
    for (let i = 0; i < 12; i++) { foll.push(a.foll[i] + b.foll[i]); eng.push(a.eng[i] + b.eng[i]); imp.push(a.imp[i] + b.imp[i]); post.push(a.post[i] + b.post[i]); }
    return { foll, eng, imp, post };
  }
  // seg: 'all' = Area 1 + Area 2, '1' = Area 1, '2' = Area 2
  function smScope(platform, seg, year) {
    const a1 = smScopeArea(platform, 1, year), a2 = smScopeArea(platform, 2, year);
    let s; if (seg === '1') s = a1; else if (seg === '2') s = a2; else s = combineAB(a1, a2);
    return { a1, a2, foll: s.foll, eng: s.eng, imp: s.imp, post: s.post };
  }
  function lastVal(arr) { for (let i = 11; i >= 0; i--) if (arr[i] > 0) return arr[i]; return 0; }
  function sumArr(arr) { return arr.reduce((s, v) => s + v, 0); }
  // per-channel engagement for a segment (for the share doughnut)
  function platformEngSeg(seg, year) {
    const out = {}; CHANNELS.forEach(c => out[c] = 0);
    const areas = seg === '1' ? [1] : seg === '2' ? [2] : [1, 2];
    areas.forEach(area => {
      const det = (D.sosmed && D.sosmed.detail && D.sosmed.detail['area' + area + '_' + year]) || {};
      Object.keys(det).forEach(mk => {
        const m = det[mk] || {};
        CHANNELS.forEach(c => { if (m[c] && m[c].Engagement) out[c] += num(m[c].Engagement); });
      });
    });
    return out;
  }

  /* ----- editable sosmed KPI (per platform|segment) ----- */
  function smKpiKey() { return smState.plat + '|' + smState.seg; }
  function getSmKpiAll() { try { return JSON.parse(localStorage.getItem('dmo_sosmed_kpi') || '{}'); } catch (e) { return {}; } }
  function getSmKpi() { return getSmKpiAll()[smKpiKey()] || {}; }
  function saveSmKpiVals(v) { const all = getSmKpiAll(); all[smKpiKey()] = v; localStorage.setItem('dmo_sosmed_kpi', JSON.stringify(all)); }
  function clearSmKpi() { const all = getSmKpiAll(); delete all[smKpiKey()]; localStorage.setItem('dmo_sosmed_kpi', JSON.stringify(all)); }
  // status: Kurang (<95%), Pas (95-105%), Lebih (>105%)
  function kpiStatus(actual, target) {
    if (!target || target <= 0) return { label: 'Belum di-set', cls: 'none', icon: 'fa-minus' };
    const r = actual / target;
    if (r < 0.95) return { label: 'Kurang', cls: 'kurang', icon: 'fa-arrow-down' };
    if (r <= 1.05) return { label: 'Pas', cls: 'pas', icon: 'fa-check' };
    return { label: 'Lebih', cls: 'lebih', icon: 'fa-arrow-up' };
  }

  function renderSocialMedia(year) {
    const plat = smState.plat, seg = smState.seg;
    const sc = smScope(plat, seg, year);
    const pcolor = PLAT_COLOR[plat] || C.indigo;

    // Followers is a stock metric. For "Semua Area" the correct total is the
    // latest known followers of Area 1 + Area 2 (each area separately), not the
    // last non-zero month of the combined series (which would equal Area 2 alone
    // whenever Area 1 has no value in that final month).
    const followers = (seg === 'all')
      ? lastVal(sc.a1.foll) + lastVal(sc.a2.foll)
      : lastVal(sc.foll);          // stock -> latest month
    const totalEng = sumArr(sc.eng), totalImp = sumArr(sc.imp), totalPost = sumArr(sc.post);
    const er = totalImp ? (totalEng / totalImp * 100) : 0;

    setText('smScopeNote', '');
    const note = document.getElementById('smScopeNote');
    if (note) note.innerHTML = '<i class="' + PLAT_ICON[plat] + '"></i> Reporting <b>' + PLAT_LABEL[plat] + '</b> &middot; ' + SEG_LABEL[seg] + ' &middot; Tahun ' + year +
      (seg === 'all' ? ' <span class="scope-sub">(Area 1 + Area 2)</span>' : '');
    setText('smKpiScope', SEG_LABEL[seg] + ' • ' + PLAT_LABEL[plat]);

    /* stat cards (dynamic for the 4 metrics) */
    const cards = [
      ['Followers', followers, 'fa-solid fa-users', pcolor, 'Posisi terakhir'],
      ['Total Post', totalPost, 'fa-solid fa-paper-plane', C.violet, 'Total YTD ' + year],
      ['Impression', totalImp, 'fa-solid fa-eye', C.cyan, 'Total YTD ' + year],
      ['Engagement', totalEng, 'fa-solid fa-heart', C.rose, 'ER ' + er.toFixed(2) + '%']
    ];
    const sct = document.getElementById('smStatCards');
    if (sct) sct.innerHTML = cards.map(c =>
      '<div class="stat-card sm" style="--accent:' + c[3] + '">' +
      '<div class="stat-card-icon"><i class="' + c[2] + '"></i></div>' +
      '<div class="stat-card-body"><div class="stat-label">' + c[0] + '</div>' +
      '<div class="stat-value small">' + fmt(c[1]) + '</div>' +
      '<div class="stat-change up"><i class="fa-solid fa-circle-info"></i> ' + c[4] + '</div></div></div>'
    ).join('');

    /* editable KPI panel */
    const kpi = getSmKpi();
    const metrics = [
      ['foll', 'Followers', followers, 'fa-users'],
      ['eng', 'Engagement', totalEng, 'fa-heart'],
      ['imp', 'Impression', totalImp, 'fa-eye'],
      ['post', 'Total Post', totalPost, 'fa-paper-plane']
    ];
    const grid = document.getElementById('smKpiGrid');
    if (grid) grid.innerHTML = metrics.map(m => {
      const tgt = num(kpi[m[0]]);
      const st = kpiStatus(m[2], tgt);
      const ach = tgt ? Math.round(m[2] / tgt * 100) : 0;
      return '<div class="sm-kpi-item ' + st.cls + '">' +
        '<div class="sm-kpi-label"><i class="fa-solid ' + m[3] + '"></i> ' + m[1] + '</div>' +
        '<div class="sm-kpi-actual">Hasil: <b>' + fmt(m[2]) + '</b></div>' +
        '<div class="sm-kpi-input-row"><span>Target</span><input type="number" min="0" class="sm-kpi-input" data-kpi="' + m[0] + '" value="' + (tgt || '') + '" placeholder="0"></div>' +
        '<div class="sm-kpi-status ' + st.cls + '"><i class="fa-solid ' + st.icon + '"></i> ' + st.label + (tgt ? ' &middot; ' + ach + '%' : '') + '</div>' +
        '</div>';
    }).join('');

    insight('smInsight', [
      ['fa-users', 'Followers', fmt(followers)],
      ['fa-heart', 'Engagement', fmt(totalEng)],
      ['fa-eye', 'Impression', fmt(totalImp)],
      ['fa-paper-plane', 'Total Post', fmt(totalPost)]
    ]);

    /* charts */
    if (seg === 'all') {
      setText('smChart1Sub', 'Area 1 vs Area 2'); setText('smChart2Sub', 'Area 1 vs Area 2');
      setText('smChart3Sub', 'Area 1 vs Area 2'); setText('smChart4Sub', 'Area 1 vs Area 2');
      lineChart('followersChart', MID, [lineDS('Area 1', sc.a1.foll, C.indigo, false), lineDS('Area 2', sc.a2.foll, C.violet, false)]);
      lineChart('engagementChart', MID, [lineDS('Area 1', sc.a1.eng, C.cyan, true), lineDS('Area 2', sc.a2.eng, C.emerald, true)]);
      lineChart('impSmChart', MID, [lineDS('Area 1', sc.a1.imp, C.amber, true), lineDS('Area 2', sc.a2.imp, C.rose, true)]);
      barChart('postSmChart', MID, [
        { label: 'Area 1', data: sc.a1.post, backgroundColor: C.indigo, borderRadius: 4 },
        { label: 'Area 2', data: sc.a2.post, backgroundColor: C.violet, borderRadius: 4 }
      ]);
    } else {
      const sub = SEG_LABEL[seg];
      setText('smChart1Sub', sub); setText('smChart2Sub', sub); setText('smChart3Sub', sub); setText('smChart4Sub', sub);
      lineChart('followersChart', MID, [lineDS(sub, sc.foll, pcolor, false)]);
      lineChart('engagementChart', MID, [lineDS(sub, sc.eng, C.cyan, true)]);
      lineChart('impSmChart', MID, [lineDS(sub, sc.imp, C.amber, true)]);
      barChart('postSmChart', MID, [{ label: sub, data: sc.post, backgroundColor: pcolor, borderRadius: 4 }]);
    }

    /* platform share doughnut (engagement) for the area segment */
    const peScope = platformEngSeg(seg, year);
    doughnut('platformShareChart', CHANNELS.map(c => PLAT_LABEL[c] || c), CHANNELS.map(c => peScope[c]), CHANNELS.map(c => COLORS[c]));
    setText('smShareTitle', 'Platform Share — Engagement (' + SEG_LABEL[seg] + ')');

    /* monthly table for the scope */
    const tb = document.getElementById('smTableBody');
    if (tb) {
      let rows = '';
      for (let i = 0; i < 12; i++) {
        if (sc.foll[i] === 0 && sc.eng[i] === 0 && sc.imp[i] === 0 && sc.post[i] === 0) continue;
        const erm = sc.imp[i] ? (sc.eng[i] / sc.imp[i] * 100).toFixed(2) : '0.00';
        rows += '<tr><td>' + MID[i] + '</td><td>' + fmt(sc.foll[i]) + '</td><td>' + fmt(sc.post[i]) +
          '</td><td>' + fmt(sc.imp[i]) + '</td><td>' + fmt(sc.eng[i]) + '</td><td><span class="badge">' + erm + '%</span></td></tr>';
      }
      tb.innerHTML = rows || emptyRow(6, 'Belum ada data ' + PLAT_LABEL[plat] + ' (' + SEG_LABEL[seg] + ') untuk ' + year);
    }
    setText('smTableTitle', 'Tabel Bulanan — ' + PLAT_LABEL[plat] + ' · ' + SEG_LABEL[seg]);
  }

  function initSosmedUI() {
    const segTabs = document.querySelectorAll('#smSegTabs .seg-tab');
    segTabs.forEach(b => b.addEventListener('click', () => {
      segTabs.forEach(x => x.classList.remove('active')); b.classList.add('active');
      smState.seg = b.getAttribute('data-seg');
      renderSocialMedia(currentYear('yearSwitchSM'));
    }));
    const pTabs = document.querySelectorAll('#smPlatformTabs .ptab');
    pTabs.forEach(b => b.addEventListener('click', () => {
      pTabs.forEach(x => x.classList.remove('active')); b.classList.add('active');
      smState.plat = b.getAttribute('data-plat');
      renderSocialMedia(currentYear('yearSwitchSM'));
    }));
    const saveBtn = document.getElementById('btnSaveSmKpi');
    if (saveBtn) saveBtn.addEventListener('click', () => {
      const v = {};
      document.querySelectorAll('#smKpiGrid .sm-kpi-input').forEach(inp => { v[inp.getAttribute('data-kpi')] = num(inp.value); });
      saveSmKpiVals(v);
      renderSocialMedia(currentYear('yearSwitchSM'));
      toast('Target KPI tersimpan — ' + SEG_LABEL[smState.seg] + ' · ' + PLAT_LABEL[smState.plat], 'success');
    });
    const resetBtn = document.getElementById('btnResetSmKpi');
    if (resetBtn) resetBtn.addEventListener('click', () => {
      clearSmKpi();
      renderSocialMedia(currentYear('yearSwitchSM'));
      toast('Target KPI direset untuk konteks ini', 'info');
    });
  }

  /* =================================================================
     AREA COMPARISON
  ================================================================= */
  function renderArea(year) {
    const a1 = smArea(1, year), a2 = smArea(2, year);
    const last = (arr) => { for (let i = 11; i >= 0; i--) if (arr[i] > 0) return arr[i]; return 0; };
    const sum = (arr) => arr.reduce((s, v) => s + v, 0);
    setTarget('a1Foll', last(a1.foll)); setTarget('a1Eng', sum(a1.eng)); setTarget('a1Imp', sum(a1.imp)); setTarget('a1Post', sum(a1.post));
    setTarget('a2Foll', last(a2.foll)); setTarget('a2Eng', sum(a2.eng)); setTarget('a2Imp', sum(a2.imp)); setTarget('a2Post', sum(a2.post));
    animateCounters(document.getElementById('page-area-comparison'));

    lineChart('engAreaChart', MID, [lineDS('Area 1', a1.eng, C.indigo, true), lineDS('Area 2', a2.eng, C.violet, true)]);
    lineChart('follAreaChart', MID, [lineDS('Area 1', a1.foll, C.cyan, false), lineDS('Area 2', a2.foll, C.emerald, false)]);
    lineChart('impAreaChart', MID, [lineDS('Area 1', a1.imp, C.amber, true), lineDS('Area 2', a2.imp, C.rose, true)]);
    const pid = document.getElementById('postAreaChart');
    if (pid) barChart('postAreaChart', MID, [
      { label: 'Area 1', data: a1.post, backgroundColor: C.indigo, borderRadius: 4 },
      { label: 'Area 2', data: a2.post, backgroundColor: C.violet, borderRadius: 4 }
    ]);
  }

  /* =================================================================
     KPI MONITORING
  ================================================================= */
  function getTargets() {
    let t = {};
    try { t = JSON.parse(localStorage.getItem('dmo_targets') || '{}'); } catch (e) { }
    return {
      leads: num(t.leads) || 3000,
      sales: num(t.sales) || 250,
      followers: num(t.followers) || 50000,
      engagement: num(t.engagement) || 200000
    };
  }
  // ===== KPI Monitoring — hanya Target yang bisa diubah, Actual otomatis dari data =====
  function kpiOverrides() {
    try { return JSON.parse(localStorage.getItem('dmo_kpi_overrides') || '{}'); } catch (e) { return {}; }
  }
  function setKpiOverrides(o) { localStorage.setItem('dmo_kpi_overrides', JSON.stringify(o)); }
  function kpiSlug(name) { return name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''); }

  function kpiCard(name, area, actual, target, color) {
    const key = kpiSlug(name);
    const ov = kpiOverrides()[key] || {};
    const aVal = num(actual);                                   // Actual selalu otomatis dari data
    const tVal = ov.target != null ? num(ov.target) : num(target);
    const ach = tVal ? Math.min(100, Math.round(aVal / tVal * 100)) : 0;
    const cls = ach >= 100 ? 'good' : ach >= 70 ? 'warn' : 'bad';
    return '<div class="kpi-card" data-kpikey="' + key + '" data-actual="' + aVal + '">' +
      '<div class="kpi-card-header"><span>' + name + '</span><span class="kpi-area">' + area + '</span></div>' +
      '<div class="kpi-edit-grid">' +
        '<label>Target</label><input type="number" class="kpi-inp kpi-target" value="' + tVal + '">' +
        '<label>Actual</label><div class="kpi-actual-val" title="Otomatis dari data">' + fmt(aVal) + '</div>' +
      '</div>' +
      '<div class="progress-bar-wrap"><div class="progress-bar-track">' +
      '<div class="progress-bar-fill ' + cls + '" style="width:' + ach + '%;background:' + color + '"></div></div>' +
      '<span class="progress-pct">' + ach + '%</span></div></div>';
  }

  function wireKpiEditing(cont) {
    // live update progress saat angka diketik (delegasi, dipasang sekali)
    if (!cont._kpiInputWired) {
      cont._kpiInputWired = true;
      cont.addEventListener('input', function (e) {
        if (!e.target.classList || !e.target.classList.contains('kpi-inp')) return;
        const card = e.target.closest('.kpi-card');
        if (!card) return;
        const tv = num(card.querySelector('.kpi-target').value);
        const av = num(card.getAttribute('data-actual'));
        const ach = tv ? Math.min(100, Math.round(av / tv * 100)) : 0;
        const cls = ach >= 100 ? 'good' : ach >= 70 ? 'warn' : 'bad';
        const fill = card.querySelector('.progress-bar-fill');
        const pct = card.querySelector('.progress-pct');
        if (fill) { fill.style.width = ach + '%'; fill.className = 'progress-bar-fill ' + cls; }
        if (pct) pct.textContent = ach + '%';
      });
    }
    // tombol Simpan & Reset (elemen baru tiap render → pasang ulang)
    const saveBtn = cont.querySelector('#btnSaveKpiAll');
    const resetBtn = cont.querySelector('#btnResetKpiAll');
    if (saveBtn) saveBtn.onclick = function () {
      const ov = {};
      cont.querySelectorAll('.kpi-card').forEach(function (card) {
        const key = card.getAttribute('data-kpikey');
        ov[key] = {
          target: num(card.querySelector('.kpi-target').value)
        };
      });
      setKpiOverrides(ov);
      if (typeof toast === 'function') toast('KPI berhasil disimpan!');
    };
    if (resetBtn) resetBtn.onclick = function () {
      if (!confirm('Reset semua KPI ke nilai default/otomatis?')) return;
      localStorage.removeItem('dmo_kpi_overrides');
      renderKPI(currentYear('yearSwitchKpi'));
      if (typeof toast === 'function') toast('KPI direset ke default.');
    };
  }

  function renderKPI(year) {
    const cont = document.getElementById('kpiSections');
    if (!cont) return;
    const t = getTargets();
    const sm = smCombined(year);
    const g = (grp, key) => (D[grp] && D[grp][key] ? D[grp][key].ytd : 0);
    const sections = [
      ['fa-bullhorn', 'Pilar 2 — Iklan / Ads (YTD ' + year + ')', [
        kpiCard('Total Leads', 'Ads', adsYTD(year, 'Leads'), t.leads, C.cyan),
        kpiCard('Total Sales / PS', 'Ads', adsYTD(year, 'PS'), t.sales, C.amber),
        kpiCard('Valid Leads', 'Ads', adsYTD(year, 'Valid Leads'), Math.round(t.leads * 0.25), C.emerald),
        kpiCard('Agree', 'Ads', adsYTD(year, 'Agree'), Math.round(t.sales * 1.6), C.indigo)
      ]],
      ['fa-share-nodes', 'Social Media', [
        kpiCard('Total Followers', 'Semua Platform', sm.totalFollowers, t.followers, C.violet),
        kpiCard('Total Engagement', 'Semua Platform', sm.totalEng, t.engagement, C.pink),
        kpiCard('Total Impression', 'Semua Platform', sm.totalImp, t.engagement * 8, C.blue),
        kpiCard('Total Post', 'Semua Platform', sm.totalPost, 4000, C.teal)
      ]],
      ['fa-bullseye', 'Brand Activation', [
        kpiCard('KOL Campaign', 'YTD', g('kol', 'KOL'), 80, C.indigo),
        kpiCard('Event', 'YTD', g('event', 'Event'), 12, C.emerald),
        kpiCard('Sobiz PS', 'YTD', g('sobiz', 'PS'), 30, C.blue),
        kpiCard('Sentiment Positif', 'YTD', g('sentiment', 'Positif'), 1000, C.amber)
      ]]
    ];
    const toolbar = '<div class="kpi-edit-bar">' +
      '<span class="kpi-edit-hint"><i class="fa-solid fa-pen-to-square"></i> <b>Target</b> bisa diubah langsung &middot; <b>Actual</b> otomatis dari data. Klik <b>Simpan KPI</b> untuk menyimpan target.</span>' +
      '<div class="kpi-edit-actions">' +
      '<button class="btn-export" id="btnSaveKpiAll"><i class="fa-solid fa-floppy-disk"></i> Simpan KPI</button>' +
      '<button class="btn-ghost" id="btnResetKpiAll"><i class="fa-solid fa-rotate-left"></i> Reset</button>' +
      '</div></div>';
    cont.innerHTML = toolbar + sections.map(s =>
      '<div class="kpi-section"><div class="kpi-section-title"><i class="fa-solid ' + s[0] + '"></i> ' + s[1] + '</div>' +
      '<div class="kpi-grid">' + s[2].join('') + '</div></div>'
    ).join('');
    wireKpiEditing(cont);
  }

  /* =================================================================
     REPORTS
  ================================================================= */
  let reportMode = 'monthly';
  function renderReports(year, mode) {
    reportMode = mode || reportMode;
    const head = document.getElementById('reportHead');
    const body = document.getElementById('reportBody');
    const title = document.getElementById('reportTitle');
    if (!head || !body) return;
    const metrics = ['Impression', 'Traffic', 'Leads', 'Valid Leads', 'Agree', 'PS', 'Spent'];

    if (reportMode === 'monthly') {
      if (title) title.textContent = 'Monthly Report — Ads ' + year;
      head.innerHTML = '<tr><th>Metrik</th>' + MID.map(m => '<th>' + m + '</th>').join('') + '<th>YTD</th></tr>';
      body.innerHTML = metrics.map(k => {
        const m = adsMon(year, k), ytd = adsYTD(year, k);
        const f = k === 'Spent' ? (v) => fmt(v) : fmt;
        return '<tr><td><strong>' + k + '</strong></td>' + m.map(v => '<td>' + f(v) + '</td>').join('') + '<td><strong>' + f(ytd) + '</strong></td></tr>';
      }).join('');
    } else if (reportMode === 'quarterly') {
      if (title) title.textContent = 'Quarterly Report — Ads ' + year;
      const q = (m, a, b) => a.slice(b, b + 3).reduce((s, v) => s + v, 0);
      head.innerHTML = '<tr><th>Metrik</th><th>Q1</th><th>Q2</th><th>Q3</th><th>Q4</th><th>YTD</th></tr>';
      body.innerHTML = metrics.map(k => {
        const m = adsMon(year, k);
        const qs = [0, 3, 6, 9].map(i => m.slice(i, i + 3).reduce((s, v) => s + v, 0));
        return '<tr><td><strong>' + k + '</strong></td>' + qs.map(v => '<td>' + fmt(v) + '</td>').join('') + '<td><strong>' + fmt(adsYTD(year, k)) + '</strong></td></tr>';
      }).join('');
    } else {
      if (title) title.textContent = 'YTD Report — Ringkasan ' + year;
      const sm = smCombined(year);
      head.innerHTML = '<tr><th>Kategori</th><th>Metrik</th><th>Nilai YTD</th></tr>';
      const rows = [
        ['Ads', 'Impression', fmt(adsYTD(year, 'Impression'))],
        ['Ads', 'Traffic', fmt(adsYTD(year, 'Traffic'))],
        ['Ads', 'Leads', fmt(adsYTD(year, 'Leads'))],
        ['Ads', 'Sales (PS)', fmt(adsYTD(year, 'PS'))],
        ['Ads', 'Spend', rupiah(adsYTD(year, 'Spent'))],
        ['Sosmed', 'Followers', fmt(sm.totalFollowers)],
        ['Sosmed', 'Engagement', fmt(sm.totalEng)],
        ['Sosmed', 'Impression', fmt(sm.totalImp)],
        ['Brand Act.', 'KOL Campaign', fmt(D.kol && D.kol.KOL ? D.kol.KOL.ytd : 0)],
        ['Brand Act.', 'Event', fmt(D.event && D.event.Event ? D.event.Event.ytd : 0)],
        ['Brand Act.', 'Sobiz PS', fmt(D.sobiz && D.sobiz.PS ? D.sobiz.PS.ytd : 0)],
        ['Brand Act.', 'Sentiment Mention', fmt(D.sentiment && D.sentiment.Mention ? D.sentiment.Mention.ytd : 0)]
      ];
      body.innerHTML = rows.map(r => '<tr><td><span class="badge">' + r[0] + '</span></td><td>' + r[1] + '</td><td><strong>' + r[2] + '</strong></td></tr>').join('');
    }
  }

  /* =================================================================
     BRAND ACTIVATION CHARTS (real YTD-2026 data from Excel)
  ================================================================= */
  function baMon(group, key) {
    const g = D[group]; if (!g || !g[key]) return new Array(12).fill(0);
    return g[key].m.map(num);
  }
  function renderBACharts() {
    lineChart('kolChart', MID, [
      lineDS('Impression', baMon('kol', 'Impression'), C.indigo, true),
      lineDS('Engagement', baMon('kol', 'Engagement'), C.violet, true)
    ]);
    barChart('eventChart', MID, [
      { label: 'Peserta', data: baMon('event', 'Peserta'), backgroundColor: C.emerald, borderRadius: 4 },
      { label: 'PS', data: baMon('event', 'PS'), backgroundColor: C.amber, borderRadius: 4 }
    ]);
    barChart('sobizChart', MID, [
      { label: 'Registrasi', data: baMon('sobiz', 'Registrasi'), backgroundColor: C.blue, borderRadius: 4 },
      { label: 'Leads', data: baMon('sobiz', 'Leads'), backgroundColor: C.cyan, borderRadius: 4 },
      { label: 'PS', data: baMon('sobiz', 'PS'), backgroundColor: C.amber, borderRadius: 4 }
    ]);
    lineChart('webinarChart', MID, [
      lineDS('Peserta', baMon('webinar', 'Peserta'), C.violet, true),
      lineDS('Leads', baMon('webinar', 'Leads'), C.emerald, false)
    ]);
    barChart('mediaChart', MID, [
      { label: 'News Release', data: baMon('media', 'NR'), backgroundColor: C.indigo, borderRadius: 4 },
      { label: 'Portal', data: baMon('media', 'Portal'), backgroundColor: C.cyan, borderRadius: 4 }
    ]);
    lineChart('sentimentChart', MID, [
      lineDS('Positif', baMon('sentiment', 'Positif'), C.emerald, true),
      lineDS('Netral', baMon('sentiment', 'Netral'), C.amber, false),
      lineDS('Negatif', baMon('sentiment', 'Negatif'), C.red, false)
    ]);
    const pos = D.sentiment && D.sentiment.Positif ? D.sentiment.Positif.ytd : 0;
    const neu = D.sentiment && D.sentiment.Netral ? D.sentiment.Netral.ytd : 0;
    const neg = D.sentiment && D.sentiment.Negatif ? D.sentiment.Negatif.ytd : 0;
    doughnut('sentimentPieChart', ['Positif', 'Netral', 'Negatif'], [pos, neu, neg], [C.emerald, C.amber, C.red]);
  }

  /* =================================================================
     BRAND ACTIVATION — seed "Manajemen Data" tables from the Excel data
     so they show the same figures as the cards/charts above them
     (instead of being empty). These rows behave like normal records:
     they can be searched, edited and deleted.
  ================================================================= */
  function baMonthsWithData(group, keys) {
    const arrs = keys.map(k => baMon(group, k));
    const idx = [];
    for (let i = 0; i < 12; i++) {
      if (arrs.some(a => a[i] && a[i] !== 0)) idx.push(i);
    }
    return idx;
  }
  function r2(part, whole) { return whole ? (part / whole * 100).toFixed(2) : '0.00'; }

  function baSeedRecords(type) {
    const recs = [];
    const base = Date.now();
    const AREA = 'Treg 3', YEAR = '2026';
    if (type === 'kol') {
      const imp = baMon('kol', 'Impression'), eng = baMon('kol', 'Engagement'),
        like = baMon('kol', 'Like'), cnt = baMon('kol', 'KOL');
      baMonthsWithData('kol', ['Impression', 'Engagement', 'Like', 'KOL']).forEach((i, n) =>
        recs.push({
          id: base + n, campaignName: 'KOL Activation ' + MID[i] + ' ' + YEAR,
          name: cnt[i] + ' Konten KOL', platform: 'Multi-Platform',
          impression: imp[i], engagement: eng[i], likes: like[i],
          engRate: r2(eng[i], imp[i]), area: AREA, month: MID[i], year: YEAR
        }));
    } else if (type === 'event') {
      const ap = baMon('event', 'approach'), ev = baMon('event', 'Event'),
        pe = baMon('event', 'Peserta'), lo = baMon('event', 'LOP'),
        ag = baMon('event', 'Agree'), ps = baMon('event', 'PS');
      baMonthsWithData('event', ['approach', 'Event', 'Peserta', 'LOP', 'Agree', 'PS']).forEach((i, n) =>
        recs.push({
          id: base + n, name: 'Event Activation ' + MID[i],
          approach: ap[i], event: ev[i], peserta: pe[i], lop: lo[i], agree: ag[i], ps: ps[i],
          approachToEvent: r2(ev[i], ap[i]), eventToPeserta: r2(pe[i], ev[i]),
          pesertaToLOP: r2(lo[i], pe[i]), lopToAgree: r2(ag[i], lo[i]),
          agreeToPS: r2(ps[i], ag[i]), closeRate: r2(ps[i], ap[i]),
          area: AREA, month: MID[i], year: YEAR
        }));
    } else if (type === 'sobiz') {
      const rg = baMon('sobiz', 'Registrasi'), le = baMon('sobiz', 'Leads'),
        ag = baMon('sobiz', 'Agree'), ps = baMon('sobiz', 'PS');
      baMonthsWithData('sobiz', ['Registrasi', 'Leads', 'Agree', 'PS']).forEach((i, n) =>
        recs.push({
          id: base + n, registrasi: rg[i], leads: le[i], leadRate: r2(le[i], rg[i]),
          agree: ag[i], agreeRate: r2(ag[i], le[i]), ps: ps[i], closeRate: r2(ps[i], ag[i]),
          area: AREA, month: MID[i], year: YEAR
        }));
    } else if (type === 'webinar') {
      const ak = baMon('webinar', 'Aktivasi'), pe = baMon('webinar', 'Peserta'),
        bl = baMon('webinar', 'Blasting'), le = baMon('webinar', 'Leads'), ps = baMon('webinar', 'PS');
      baMonthsWithData('webinar', ['Aktivasi', 'Peserta', 'Blasting', 'Leads', 'PS']).forEach((i, n) =>
        recs.push({
          id: base + n, name: 'Webinar Online ' + MID[i],
          aktivasi: ak[i], peserta: pe[i], attendance: r2(pe[i], ak[i]),
          blasting: bl[i], leads: le[i], leadConv: r2(le[i], pe[i]),
          ps: ps[i], salesConv: r2(ps[i], le[i]), area: AREA, month: MID[i], year: YEAR
        }));
    } else if (type === 'media') {
      const nr = baMon('media', 'NR'), po = baMon('media', 'Portal'), to = baMon('media', 'Total');
      baMonthsWithData('media', ['NR', 'Portal', 'Total']).forEach((i, n) =>
        recs.push({
          id: base + n, nr: nr[i], portal: po[i], reach: to[i],
          area: AREA, month: MID[i], year: YEAR
        }));
    } else if (type === 'sentiment') {
      const me = baMon('sentiment', 'Mention'), po = baMon('sentiment', 'Positif'),
        ng = baMon('sentiment', 'Negatif'), nu = baMon('sentiment', 'Netral');
      baMonthsWithData('sentiment', ['Mention', 'Positif', 'Negatif', 'Netral']).forEach((i, n) =>
        recs.push({
          id: base + n, mention: me[i], positive: po[i], positivePct: r2(po[i], me[i]),
          negative: ng[i], negativePct: r2(ng[i], me[i]),
          neutral: nu[i], neutralPct: r2(nu[i], me[i]),
          area: AREA, month: MID[i], year: YEAR
        }));
    }
    return recs;
  }

  // Fill the BA tables from Excel data. Runs once per browser (flag-guarded);
  // pass force=true to rebuild the Excel baseline (used by "Reset All").
  function seedBA(force) {
    const FLAG = 'ba_seeded_v1';
    if (!force && localStorage.getItem(FLAG)) return;
    ['kol', 'event', 'sobiz', 'webinar', 'media', 'sentiment'].forEach(t => {
      const key = (typeof STORAGE_KEYS !== 'undefined' && STORAGE_KEYS[t]) ? STORAGE_KEYS[t] : ('ba_' + t + '_data');
      let existing = [];
      try { existing = JSON.parse(localStorage.getItem(key) || '[]'); } catch (e) { }
      if (force || existing.length === 0) {
        const recs = baSeedRecords(t);
        if (recs.length) localStorage.setItem(key, JSON.stringify(recs));
      }
    });
    localStorage.setItem(FLAG, '1');
  }

  /* =================================================================
     EMPTY ROW helper for tables
  ================================================================= */
  function emptyRow(cols, msg) {
    return '<tr class="empty-row"><td colspan="' + cols + '"><i class="fa-solid fa-inbox"></i>' + (msg || 'Belum ada data. Klik "Input Data" untuk menambah.') + '</td></tr>';
  }
  // Wrap the original loadAndDisplayAllData so empty tables show a friendly row
  if (typeof window.loadAndDisplayAllData === 'function') {
    const origLoad = window.loadAndDisplayAllData;
    window.loadAndDisplayAllData = function () {
      origLoad();
      const map = { kol: 10, event: 12, sobiz: 9, webinar: 11, media: 7, sentiment: 9 };
      Object.keys(map).forEach(k => {
        const tb = document.getElementById(k + 'TableBody');
        if (tb && tb.children.length === 0) tb.innerHTML = emptyRow(map[k]);
      });
    };
  }

  /* =================================================================
     EXCEL UPLOAD (SheetJS) — read in browser
  ================================================================= */
  function initExcelUpload() {
    const zone = document.getElementById('uploadZone');
    const input = document.getElementById('excelFileInput');
    const preview = document.getElementById('excelPreviewArea');
    if (!zone || !input) return;

    zone.addEventListener('click', () => input.click());
    zone.addEventListener('dragover', (e) => { e.preventDefault(); zone.classList.add('dragover'); });
    zone.addEventListener('dragleave', () => zone.classList.remove('dragover'));
    zone.addEventListener('drop', (e) => {
      e.preventDefault(); zone.classList.remove('dragover');
      if (e.dataTransfer.files.length) handleFile(e.dataTransfer.files[0]);
    });
    input.addEventListener('change', (e) => { if (e.target.files.length) handleFile(e.target.files[0]); });

    function handleFile(file) {
      if (typeof XLSX === 'undefined') { toast('Library Excel belum termuat. Cek koneksi internet.', 'error'); return; }
      const reader = new FileReader();
      reader.onload = (ev) => {
        try {
          const wb = XLSX.read(new Uint8Array(ev.target.result), { type: 'array' });
          renderWorkbook(wb, file.name);
          toast('Berhasil membaca ' + file.name + ' (' + wb.SheetNames.length + ' sheet)', 'success');
        } catch (err) {
          toast('Gagal membaca file: ' + err.message, 'error');
        }
      };
      reader.readAsArrayBuffer(file);
    }

    function renderWorkbook(wb, name) {
      if (!preview) return;
      let html = '<div class="excel-preview"><div class="excel-preview-head"><h4><i class="fa-solid fa-table"></i> ' + name + '</h4>' +
        '<span class="data-badge">' + wb.SheetNames.length + ' sheet</span></div>' +
        '<div class="excel-sheet-tabs" id="excelSheetTabs"></div><div class="excel-table-scroll" id="excelTableScroll"></div></div>';
      preview.innerHTML = html;
      const tabs = document.getElementById('excelSheetTabs');
      const scroll = document.getElementById('excelTableScroll');
      wb.SheetNames.forEach((sn, idx) => {
        const b = document.createElement('button');
        b.className = 'excel-sheet-tab' + (idx === 0 ? ' active' : '');
        b.textContent = sn;
        b.addEventListener('click', () => {
          tabs.querySelectorAll('.excel-sheet-tab').forEach(t => t.classList.remove('active'));
          b.classList.add('active');
          showSheet(wb, sn, scroll);
        });
        tabs.appendChild(b);
      });
      showSheet(wb, wb.SheetNames[0], scroll);
    }

    function showSheet(wb, sn, scroll) {
      const ws = wb.Sheets[sn];
      const rows = XLSX.utils.sheet_to_json(ws, { header: 1, defval: '' });
      const maxRows = Math.min(rows.length, 200);
      let cols = 0; rows.forEach(r => cols = Math.max(cols, r.length));
      cols = Math.min(cols, 30);
      let t = '<table><thead><tr><th>#</th>';
      for (let c = 0; c < cols; c++) t += '<th>' + XLSX.utils.encode_col(c) + '</th>';
      t += '</tr></thead><tbody>';
      for (let r = 0; r < maxRows; r++) {
        t += '<tr><td style="font-weight:700;color:var(--text-secondary)">' + (r + 1) + '</td>';
        for (let c = 0; c < cols; c++) {
          let v = rows[r] && rows[r][c] != null ? rows[r][c] : '';
          if (typeof v === 'number') v = v.toLocaleString('id-ID');
          t += '<td>' + String(v) + '</td>';
        }
        t += '</tr>';
      }
      t += '</tbody></table>';
      if (rows.length > maxRows) t += '<div class="section-note" style="margin:10px"><i class="fa-solid fa-circle-info"></i> Menampilkan ' + maxRows + ' baris pertama dari ' + rows.length + ' baris.</div>';
      scroll.innerHTML = t;
    }
  }

  /* =================================================================
     MANUAL INPUT (Sosmed & Ads) -> localStorage
  ================================================================= */
  const MAN_SM = 'dmo_manual_sosmed', MAN_ADS = 'dmo_manual_ads';
  function readLS(k) { try { return JSON.parse(localStorage.getItem(k) || '[]'); } catch (e) { return []; } }
  function writeLS(k, v) { localStorage.setItem(k, JSON.stringify(v)); }

  function initManualInput() {
    const smSave = document.getElementById('btnSaveSosmed');
    const adsSave = document.getElementById('btnSaveAds');
    if (smSave) smSave.addEventListener('click', saveSosmed);
    if (adsSave) adsSave.addEventListener('click', saveAds);
    document.getElementById('smManualDeleteAll')?.addEventListener('click', () => { if (confirm('Hapus semua input sosmed manual?')) { writeLS(MAN_SM, []); renderSmManual(); toast('Data sosmed manual dihapus', 'info'); } });
    document.getElementById('adsManualDeleteAll')?.addEventListener('click', () => { if (confirm('Hapus semua input ads manual?')) { writeLS(MAN_ADS, []); renderAdsManual(); toast('Data ads manual dihapus', 'info'); } });

    // Quick "Reset Data" buttons on the Social Media & Ads dashboard pages
    document.getElementById('btnResetSmData')?.addEventListener('click', () => {
      if (!confirm('Hapus semua data input sosmed manual & target KPI Sosmed?')) return;
      writeLS(MAN_SM, []);
      localStorage.removeItem('dmo_sosmed_kpi');
      renderSmManual(); updateStorageStat();
      renderSocialMedia(currentYear('yearSwitchSM'));
      toast('Data sosmed & target KPI direset', 'info');
    });
    document.getElementById('btnResetAdsData')?.addEventListener('click', () => {
      if (!confirm('Hapus semua data input ads / pilar 2 manual?')) return;
      writeLS(MAN_ADS, []);
      renderAdsManual(); updateStorageStat();
      renderAds(currentYear('yearSwitchAds'));
      toast('Data ads / pilar 2 direset', 'info');
    });

    renderSmManual(); renderAdsManual();
  }
  function val(id) { const e = document.getElementById(id); return e ? e.value : ''; }
  function saveSosmed() {
    const rec = {
      id: Date.now(), year: val('inSmYear'), month: val('inSmMonth'), area: val('inSmArea'), platform: val('inSmPlatform'),
      foll: num(val('inSmFoll')), post: num(val('inSmPost')), imp: num(val('inSmImp')), eng: num(val('inSmEng'))
    };
    const arr = readLS(MAN_SM); arr.push(rec); writeLS(MAN_SM, arr);
    renderSmManual(); toast('Data sosmed tersimpan', 'success');
    ['inSmFoll', 'inSmPost', 'inSmImp', 'inSmEng'].forEach(i => { const e = document.getElementById(i); if (e) e.value = ''; });
  }
  function saveAds() {
    const rec = {
      id: Date.now(), year: val('inAdsYear'), month: val('inAdsMonth'),
      imp: num(val('inAdsImp')), traffic: num(val('inAdsTraffic')), leads: num(val('inAdsLeads')),
      valid: num(val('inAdsValid')), verified: num(val('inAdsVerified')), agree: num(val('inAdsAgree')),
      ps: num(val('inAdsPS')), spend: num(val('inAdsSpend'))
    };
    const arr = readLS(MAN_ADS); arr.push(rec); writeLS(MAN_ADS, arr);
    renderAdsManual(); toast('Data ads tersimpan', 'success');
    ['inAdsImp', 'inAdsTraffic', 'inAdsLeads', 'inAdsValid', 'inAdsVerified', 'inAdsAgree', 'inAdsPS', 'inAdsSpend'].forEach(i => { const e = document.getElementById(i); if (e) e.value = ''; });
  }
  function renderSmManual() {
    const tb = document.getElementById('smManualBody'); if (!tb) return;
    const arr = readLS(MAN_SM);
    tb.innerHTML = arr.length ? arr.map(d =>
      '<tr><td>' + d.month + ' ' + d.year + '</td><td>' + d.area + '</td><td>' + d.platform + '</td><td>' + fmt(d.foll) + '</td><td>' + fmt(d.post) + '</td><td>' + fmt(d.imp) + '</td><td>' + fmt(d.eng) +
      '</td><td><button class="btn-delete" data-del-sm="' + d.id + '"><i class="fa-solid fa-trash"></i></button></td></tr>'
    ).join('') : emptyRow(8, 'Belum ada input sosmed manual.');
    tb.querySelectorAll('[data-del-sm]').forEach(b => b.addEventListener('click', () => {
      writeLS(MAN_SM, readLS(MAN_SM).filter(x => x.id != b.getAttribute('data-del-sm'))); renderSmManual();
    }));
  }
  function renderAdsManual() {
    const tb = document.getElementById('adsManualBody'); if (!tb) return;
    const arr = readLS(MAN_ADS);
    tb.innerHTML = arr.length ? arr.map(d =>
      '<tr><td>' + d.month + ' ' + d.year + '</td><td>' + fmt(d.imp) + '</td><td>' + fmt(d.traffic) + '</td><td>' + fmt(d.leads) + '</td><td>' + fmt(d.agree) + '</td><td>' + fmt(d.ps) + '</td><td>' + rupiah(d.spend) +
      '</td><td><button class="btn-delete" data-del-ads="' + d.id + '"><i class="fa-solid fa-trash"></i></button></td></tr>'
    ).join('') : emptyRow(8, 'Belum ada input ads manual.');
    tb.querySelectorAll('[data-del-ads]').forEach(b => b.addEventListener('click', () => {
      writeLS(MAN_ADS, readLS(MAN_ADS).filter(x => x.id != b.getAttribute('data-del-ads'))); renderAdsManual();
    }));
  }

  /* =================================================================
     SETTINGS
  ================================================================= */
  function initSettings() {
    const t = getTargets();
    if (document.getElementById('tgtLeads')) document.getElementById('tgtLeads').value = t.leads;
    if (document.getElementById('tgtSales')) document.getElementById('tgtSales').value = t.sales;
    if (document.getElementById('tgtFollowers')) document.getElementById('tgtFollowers').value = t.followers;
    if (document.getElementById('tgtEngagement')) document.getElementById('tgtEngagement').value = t.engagement;

    document.getElementById('btnSaveTargets')?.addEventListener('click', () => {
      writeLS('dmo_targets', {
        leads: num(val('tgtLeads')), sales: num(val('tgtSales')),
        followers: num(val('tgtFollowers')), engagement: num(val('tgtEngagement'))
      });
      toast('Target KPI disimpan', 'success');
      renderKPI(currentYear('yearSwitchKpi'));
    });

    document.getElementById('btnResetAll')?.addEventListener('click', () => {
      if (!confirm('Hapus SEMUA data manual (Brand Activation, Sosmed, Ads)? Data Excel bawaan tidak terhapus.')) return;
      ['ba_kol_data', 'ba_event_data', 'ba_sobiz_data', 'ba_webinar_data', 'ba_media_data', 'ba_sentiment_data', MAN_SM, MAN_ADS].forEach(k => localStorage.removeItem(k));
      // Restore the Excel baseline for Brand Activation (per the note above).
      seedBA(true);
      if (typeof window.loadAndDisplayAllData === 'function') window.loadAndDisplayAllData();
      renderSmManual(); renderAdsManual(); updateStorageStat();
      toast('Data manual direset ke data Excel bawaan', 'info');
    });
    updateStorageStat();
  }
  function updateStorageStat() {
    const el = document.getElementById('storageStat'); if (!el) return;
    const keys = ['ba_kol_data', 'ba_event_data', 'ba_sobiz_data', 'ba_webinar_data', 'ba_media_data', 'ba_sentiment_data', MAN_SM, MAN_ADS];
    let total = 0;
    keys.forEach(k => { try { total += (JSON.parse(localStorage.getItem(k) || '[]')).length; } catch (e) { } });
    el.textContent = total + ' record';
  }

  /* =================================================================
     BA OVERVIEW PILL NAV
  ================================================================= */
  function initPillNav() {
    document.querySelectorAll('.ba-pill[data-goto]').forEach(p => {
      p.addEventListener('click', () => {
        const target = p.getAttribute('data-goto');
        const navItem = document.querySelector('[data-page="' + target + '"]');
        if (navItem) navItem.click();
      });
    });
  }

  /* =================================================================
     EXPORT (CSV + Print)
  ================================================================= */
  function exportTableCSV(headEl, bodyEl, filename) {
    if (!bodyEl) return;
    let csv = [];
    if (headEl) headEl.querySelectorAll('tr').forEach(tr => csv.push([...tr.children].map(td => '"' + td.textContent.trim().replace(/"/g, '""') + '"').join(',')));
    bodyEl.querySelectorAll('tr').forEach(tr => csv.push([...tr.children].map(td => '"' + td.textContent.trim().replace(/"/g, '""') + '"').join(',')));
    const blob = new Blob(['\ufeff' + csv.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    a.click();
    toast('Tabel diekspor ke CSV', 'success');
  }
  function initExport() {
    document.querySelectorAll('[data-export]').forEach(btn => {
      btn.addEventListener('click', () => {
        const which = btn.getAttribute('data-export');
        if (which === 'reportTable') {
          exportTableCSV(document.getElementById('reportHead'), document.getElementById('reportBody'), 'DMO_TREG3_Report.csv');
        } else if (which === 'smTable') {
          // build a header row for the SM table manually
          const fakeHead = document.createElement('div');
          fakeHead.innerHTML = '<tr><td>Bulan</td><td>Followers</td><td>Total Post</td><td>Impression</td><td>Engagement</td><td>ER %</td></tr>';
          exportTableCSV(fakeHead, document.getElementById('smTableBody'), 'DMO_TREG3_Sosmed.csv');
        }
      });
    });
  }

  /* =================================================================
     YEAR SWITCH wiring
  ================================================================= */
  function currentYear(selId) {
    const s = document.getElementById(selId);
    return s ? s.value : '2026';
  }
  function wireYear(selId, fn) {
    const s = document.getElementById(selId);
    if (!s) return;
    s.addEventListener('change', () => fn(s.value));
  }

  /* =================================================================
     INIT
  ================================================================= */
  function renderAllForCurrentYears() {
    renderOverview(currentYear('yearSwitch'));
    renderAds(currentYear('yearSwitchAds'));
    renderSocialMedia(currentYear('yearSwitchSM'));
    renderArea(currentYear('yearSwitchArea'));
    renderKPI(currentYear('yearSwitchKpi'));
    renderReports(currentYear('yearSwitchRep'), reportMode);
    renderBACharts();
  }

  // Re-render the data for a specific page when the user navigates to it
  function renderPage(actualPage) {
    switch (actualPage) {
      case 'overview': renderOverview(currentYear('yearSwitch')); break;
      case 'social-media': renderSocialMedia(currentYear('yearSwitchSM')); break;
      case 'ads': renderAds(currentYear('yearSwitchAds')); break;
      case 'area-comparison': renderArea(currentYear('yearSwitchArea')); break;
      case 'kpi': renderKPI(currentYear('yearSwitchKpi')); break;
      case 'reports': renderReports(currentYear('yearSwitchRep'), reportMode); break;
      default: break;
    }
  }

  function init() {
    // page-title tweak for rebrand
    if (typeof pageTitles !== 'undefined') pageTitles['ads'] = 'Ads / Pilar 2';

    // wire year switchers
    wireYear('yearSwitch', renderOverview);
    wireYear('yearSwitchAds', renderAds);
    wireYear('yearSwitchSM', renderSocialMedia);
    wireYear('yearSwitchArea', renderArea);
    wireYear('yearSwitchKpi', renderKPI);
    wireYear('yearSwitchRep', (y) => renderReports(y, reportMode));

    // report tab modes
    document.querySelectorAll('.report-tab').forEach(tab => {
      tab.addEventListener('click', () => renderReports(currentYear('yearSwitchRep'), tab.getAttribute('data-report')));
    });

    initExcelUpload();
    initManualInput();
    initSettings();
    initPillNav();
    initExport();
    initSosmedUI();

    // Seed Brand Activation "Manajemen Data" tables from the Excel dataset
    // (once per browser) so they aren't empty, then refresh those tables.
    seedBA(false);
    if (typeof window.loadAndDisplayAllData === 'function') window.loadAndDisplayAllData();

    // initial render of all real-data views (overwrites dummy charts)
    renderAllForCurrentYears();

    // re-render when dark mode toggles so chart/text colors refresh
    const themeBtn = document.getElementById('darkModeToggle') || document.querySelector('.theme-toggle, [data-theme-toggle]');
    if (themeBtn) themeBtn.addEventListener('click', () => setTimeout(renderAllForCurrentYears, 120));

    updateStorageStat();
  }

  // expose
  window.DMO = { toast, renderAllForCurrentYears, renderPage, fmt, rupiah };

  // run after the original DOMContentLoaded (which fires its charts at ~200ms)
  document.addEventListener('DOMContentLoaded', () => setTimeout(init, 420));
})();
