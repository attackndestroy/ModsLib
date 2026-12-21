/* ============================================================
   ModsLib — Header + Drawer injector
   Usage: <script src="assets/js/header.js"></script>
          or  <script src="../assets/js/header.js"></script>
   ============================================================ */
(function () {
  'use strict';

  /* ---------- Base prefix detection ---------- */
  function computeBase() {
    if (typeof window.__MODSLIB_BASE__ === 'string') return window.__MODSLIB_BASE__;

    var s = document.currentScript;
    if (!s) {
      var all = document.getElementsByTagName('script');
      for (var i = all.length - 1; i >= 0; i--) {
        if ((all[i].getAttribute('src') || '').indexOf('assets/js/') !== -1) {
          s = all[i];
          break;
        }
      }
    }
    if (s) {
      var src = s.getAttribute('src') || '';
      var idx = src.lastIndexOf('assets/js/');
      if (idx >= 0) {
        window.__MODSLIB_BASE__ = src.slice(0, idx);
        return window.__MODSLIB_BASE__;
      }
    }
    var p = window.location.pathname;
    window.__MODSLIB_BASE__ = /\/2027\//.test(p) ? '../' : '';
    return window.__MODSLIB_BASE__;
  }

  var BASE = computeBase();
  window.ML = window.ML || {};
  window.ML.base = BASE;

  /* ---------- Logo (1:1 SVG data URI) ---------- */
  var LOGO_SVG =
    "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E" +
    "%3Crect width='64' height='64' rx='14' fill='%23121212'/%3E" +
    "%3Crect x='.5' y='.5' width='63' height='63' rx='13.5' fill='none' stroke='%23ffde00' stroke-opacity='.35'/%3E" +
    "%3Cpath d='M18 46V18h7l7 12 7-12h7v28h-7V30l-7 11-7-11v16z' fill='%23ffde00'/%3E" +
    "%3C/svg%3E";

  /* ---------- Helpers ---------- */
  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }

  function loadData() {
    if (window.ML._dataPromise) return window.ML._dataPromise;
    var p = fetch(BASE + 'data/2027.json', { cache: 'force-cache' })
      .then(function (r) {
        if (!r.ok) throw new Error('HTTP ' + r.status);
        return r.json();
      })
      .then(function (j) {
        if (Array.isArray(j)) return j;
        if (j && Array.isArray(j.items)) return j.items;
        if (j && Array.isArray(j.data)) return j.data;
        return [];
      })
      .catch(function (err) {
        console.warn('[ModsLib] header: failed to load data:', err);
        return [];
      });
    window.ML._dataPromise = p;
    return p;
  }

  function detectPage() {
    var p = window.location.pathname;
    if (/dashboard\.html?$/.test(p)) return 'dashboard';
    if (/\/2027\/\d+\.html?$/.test(p)) return 'item';
    if (/\/2027\/(index\.html?)?$/.test(p)) return '2027';
    return 'home';
  }

  /* ---------- Header ---------- */
  function buildHeader() {
    if (document.querySelector('.ml-header')) return;

    var header = document.createElement('header');
    header.className = 'ml-header';
    header.setAttribute('role', 'banner');

    header.innerHTML =
      '<a class="ml-brand" href="' + BASE + 'index.html" aria-label="ModsLib — الصفحة الرئيسية">' +
        '<img src="' + LOGO_SVG + '" alt="ModsLib" width="32" height="32" />' +
        '<span>Mods<b>Lib</b></span>' +
      '</a>' +
      '<div class="ml-search-wrap" id="mlSearchWrap">' +
        '<input class="ml-search-input" id="mlSearchInput" type="search" ' +
               'placeholder="ابحث عن مود بالاسم أو الرقم..." autocomplete="off" aria-label="بحث" />' +
      '</div>' +
      '<div class="ml-header-spacer"></div>' +
      '<button class="ml-icon-btn" id="mlSearchBtn" type="button" ' +
              'aria-label="بحث" aria-controls="mlSearchWrap" aria-expanded="false">' +
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" ' +
             'stroke-linecap="round" stroke-linejoin="round">' +
          '<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>' +
        '</svg>' +
      '</button>' +
      '<button class="ml-icon-btn" id="mlMenuBtn" type="button" ' +
              'aria-label="القائمة" aria-controls="mlDrawer" aria-expanded="false">' +
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" ' +
             'stroke-linecap="round">' +
          '<path d="M4 6h16M4 12h16M4 18h16"/>' +
        '</svg>' +
      '</button>';

    document.body.prepend(header);

    var wrap = header.querySelector('#mlSearchWrap');
    var input = header.querySelector('#mlSearchInput');
    var searchBtn = header.querySelector('#mlSearchBtn');

    /* Results dropdown */
    var results = document.createElement('div');
    results.className = 'ml-search-results ml-hidden';
    results.setAttribute('role', 'listbox');
    results.setAttribute('aria-label', 'نتائج البحث');
    wrap.appendChild(results);

    /* Search toggle */
    searchBtn.addEventListener('click', function () {
      var open = wrap.classList.toggle('open');
      searchBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      if (open) {
        setTimeout(function () { input.focus(); }, 40);
      } else {
        input.value = '';
        results.classList.add('ml-hidden');
        results.innerHTML = '';
      }
    });

    /* Live filtering (debounced) */
    var debounceTimer = null;
    input.addEventListener('input', function () {
      clearTimeout(debounceTimer);
      debounceTimer = setTimeout(function () {
        var q = input.value.trim().toLowerCase();
        if (!q) {
          results.classList.add('ml-hidden');
          results.innerHTML = '';
          return;
        }
        loadData().then(function (items) {
          var matches = items.filter(function (it) {
            var id = String(it.id != null ? it.id : '');
            var title = String(it.title || it.name || '').toLowerCase();
            return id === q || id.indexOf(q) !== -1 || title.indexOf(q) !== -1;
          }).slice(0, 8);

          if (!matches.length) {
            results.innerHTML = '<div class="r-empty">لا توجد نتائج مطابقة</div>';
          } else {
            results.innerHTML = matches.map(function (it) {
              var id = String(it.id != null ? it.id : '');
              var title = String(it.title || it.name || ('مود #' + id));
              return '<a href="' + BASE + '2027/' + encodeURIComponent(id) + '.html" role="option">' +
                '<span class="r-id">#' + escapeHtml(id) + '</span>' +
                '<span class="r-title">' + escapeHtml(title) + '</span>' +
              '</a>';
            }).join('');
          }
          results.classList.remove('ml-hidden');
        });
      }, 160);
    });

    /* Enter → first result */
    input.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') {
        var first = results.querySelector('a');
        if (first) window.location.href = first.getAttribute('href');
      } else if (e.key === 'Escape') {
        results.classList.add('ml-hidden');
        input.blur();
      }
    });

    /* Click outside → close results */
    document.addEventListener('click', function (e) {
      if (!wrap.contains(e.target) && !searchBtn.contains(e.target)) {
        results.classList.add('ml-hidden');
      }
    });
  }

  /* ---------- Drawer ---------- */
  function buildDrawer() {
    if (document.querySelector('.ml-drawer')) return;

    var page = detectPage();
    var activeKey = (page === 'item') ? '2027' : page;

    var navItems = [
      {
        key: 'home',
        href: BASE + 'index.html',
        label: 'الرئيسية',
        icon: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/>'
      },
      {
        key: '2027',
        href: BASE + '2027/index.html',
        label: 'أرشيف 2027',
        icon: '<rect x="3" y="3" width="7" height="7" rx="1"/>' +
              '<rect x="14" y="3" width="7" height="7" rx="1"/>' +
              '<rect x="3" y="14" width="7" height="7" rx="1"/>' +
              '<rect x="14" y="14" width="7" height="7" rx="1"/>'
      },
      {
        key: 'dashboard',
        href: BASE + 'dashboard.html',
        label: 'لوحة التحكم',
        icon: '<path d="M3 3v18h18"/><path d="m7 14 4-4 4 4 5-5"/>'
      }
    ];

    var linksHtml = navItems.map(function (n) {
      var cls = (n.key === activeKey) ? ' class="active"' : '';
      return '<a href="' + n.href + '"' + cls + '>' +
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" ' +
             'stroke-linecap="round" stroke-linejoin="round">' + n.icon + '</svg>' +
        '<span>' + n.label + '</span>' +
      '</a>';
    }).join('');

    var backdrop = document.createElement('div');
    backdrop.className = 'ml-drawer-backdrop';
    backdrop.id = 'mlDrawerBackdrop';

    var drawer = document.createElement('aside');
    drawer.className = 'ml-drawer';
    drawer.id = 'mlDrawer';
    drawer.setAttribute('role', 'navigation');
    drawer.setAttribute('aria-label', 'القائمة الرئيسية');
    drawer.setAttribute('aria-hidden', 'true');

    drawer.innerHTML =
      '<div class="ml-drawer-head">' +
        '<div class="ml-brand" style="font-size:16px">' +
          '<img src="' + LOGO_SVG + '" alt="" width="28" height="28" />' +
          '<span>Mods<b>Lib</b></span>' +
        '</div>' +
        '<button class="ml-icon-btn" id="mlDrawerClose" type="button" aria-label="إغلاق">' +
          '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" ' +
               'stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>' +
        '</button>' +
      '</div>' +
      '<nav>' + linksHtml + '</nav>';

    document.body.appendChild(backdrop);
    document.body.appendChild(drawer);

    var menuBtn = document.getElementById('mlMenuBtn');
    var closeBtn = drawer.querySelector('#mlDrawerClose');

    function open() {
      drawer.classList.add('open');
      backdrop.classList.add('open');
      drawer.setAttribute('aria-hidden', 'false');
      if (menuBtn) menuBtn.setAttribute('aria-expanded', 'true');
      document.body.style.overflow = 'hidden';
      /* close search if open */
      var sw = document.getElementById('mlSearchWrap');
      if (sw) {
        sw.classList.remove('open');
        var sb = document.getElementById('mlSearchBtn');
        if (sb) sb.setAttribute('aria-expanded', 'false');
      }
    }
    function close() {
      drawer.classList.remove('open');
      backdrop.classList.remove('open');
      drawer.setAttribute('aria-hidden', 'true');
      if (menuBtn) menuBtn.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
    }

    if (menuBtn) menuBtn.addEventListener('click', open);
    if (closeBtn) closeBtn.addEventListener('click', close);
    backdrop.addEventListener('click', close);
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && drawer.classList.contains('open')) close();
    });
  }

  /* ---------- Init ---------- */
  function init() {
    buildHeader();
    buildDrawer();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();