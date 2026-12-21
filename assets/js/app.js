/* ============================================================
   ModsLib — Listing renderer for index.html & 2027/index.html

   Expected DOM hooks:
     Home page:
       #ml-home-grid    → card grid container
       #ml-home-stats   → optional stats row

     Archive page:
       #ml-archive-grid   → card grid container
       #ml-archive-search → optional search input
       #ml-archive-count  → optional result counter

   Data source: data/2027.json  (or ../data/2027.json on nested pages)
   Accepted shapes:
     [ {id,title,description,image,link,size,date}, … ]
     { items: [ … ] }   or   { data: [ … ] }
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
      });
    window.ML._dataPromise = p;
    return p;
  }

  /* ---------- Card ---------- */
  function renderCard(item) {
    var id = String(item.id != null ? item.id : '');
    var title = String(item.title || item.name || ('مود #' + id));
    var image = item.image || item.thumb || item.thumbnail || item.img || '';
    var size = item.size || item.filesize || '';
    var date = item.date || item.added || item.created || '';

    var thumbHtml = image
      ? '<img src="' + escapeHtml(image) + '" alt="' + escapeHtml(title) + '" loading="lazy" />'
      : '<div class="placeholder">' + (id ? '#' + escapeHtml(id) : 'M') + '</div>';

    var metaBits = [];
    if (date) metaBits.push(escapeHtml(date));
    if (size) metaBits.push(escapeHtml(size));

    return '<a class="ml-card" href="' + BASE + '2027/' + encodeURIComponent(id) + '.html">' +
      '<div class="ml-card-thumb">' +
        thumbHtml +
        '<span class="ml-card-id">#' + escapeHtml(id) + '</span>' +
      '</div>' +
      '<div class="ml-card-body">' +
        '<div class="ml-card-title">' + escapeHtml(title) + '</div>' +
        (metaBits.length
          ? '<div class="ml-card-meta">' + metaBits.join(' · ') + '</div>'
          : '') +
      '</div>' +
    '</a>';
  }

  function renderGrid(container, items, emptyMsg) {
    if (!items.length) {
      container.innerHTML =
        '<div class="ml-empty">' +
          '<div class="ml-empty-icon">📦</div>' +
          '<h2>لا يوجد محتوى بعد</h2>' +
          '<p>' + escapeHtml(emptyMsg || 'سيتم إضافة المحتوى قريبًا.') + '</p>' +
        '</div>';
      return;
    }
    container.innerHTML =
      '<div class="ml-grid">' + items.map(renderCard).join('') + '</div>';
  }

  function showSkeletons(container, count) {
    if (!container) return;
    var cells = [];
    for (var i = 0; i < (count || 4); i++) cells.push('<div class="ml-skeleton"></div>');
    container.innerHTML = '<div class="ml-grid">' + cells.join('') + '</div>';
  }

  /* ---------- Home ---------- */
  function initHome() {
    var grid = document.getElementById('ml-home-grid');
    var stats = document.getElementById('ml-home-stats');
    if (!grid && !stats) return;

    showSkeletons(grid, 8);

    loadData().then(function (items) {
      if (grid) {
        var latest = items.slice().sort(function (a, b) {
          return (Number(b.id) || 0) - (Number(a.id) || 0);
        }).slice(0, 8);

        renderGrid(grid, latest, 'لم تتم إضافة أي مودات بعد.');

        if (latest.length) {
          var viewAll = document.createElement('div');
          viewAll.style.textAlign = 'center';
          viewAll.style.marginTop = '22px';
          viewAll.innerHTML =
            '<a class="ml-btn" href="' + BASE + '2027/index.html">عرض جميع المودات</a>';
          grid.parentNode.insertBefore(viewAll, grid.nextSibling);
        }
      }
      if (stats) {
        var total = items.length;
        var withImg = items.filter(function (it) {
          return it.image || it.thumb || it.thumbnail || it.img;
        }).length;
        stats.innerHTML =
          '<div class="ml-stat"><div class="ml-stat-value">' + total + '</div>' +
            '<div class="ml-stat-label">إجمالي المودات</div></div>' +
          '<div class="ml-stat"><div class="ml-stat-value">' + withImg + '</div>' +
            '<div class="ml-stat-label">مع صور</div></div>' +
          '<div class="ml-stat"><div class="ml-stat-value">2027</div>' +
            '<div class="ml-stat-label">السنة</div></div>' +
          '<div class="ml-stat"><div class="ml-stat-value">365</div>' +
            '<div class="ml-stat-label">الحد الأقصى</div></div>';
      }
    }).catch(function (err) {
      console.error('[ModsLib] home init error:', err);
      if (grid) renderGrid(grid, [], 'تعذر تحميل البيانات.');
    });
  }

  /* ---------- Archive ---------- */
  function initArchive() {
    var grid = document.getElementById('ml-archive-grid');
    if (!grid) return;

    var searchInput = document.getElementById('ml-archive-search');
    var countEl = document.getElementById('ml-archive-count');
    var allItems = [];

    function applyFilter() {
      var q = searchInput ? searchInput.value.trim().toLowerCase() : '';
      var filtered = !q ? allItems : allItems.filter(function (it) {
        var id = String(it.id != null ? it.id : '');
        var title = String(it.title || it.name || '').toLowerCase();
        return id.indexOf(q) !== -1 || title.indexOf(q) !== -1;
      });

      renderGrid(
        grid,
        filtered,
        q ? 'لا توجد نتائج مطابقة للبحث.' : 'لم تتم إضافة أي مودات بعد.'
      );
      if (countEl) {
        countEl.textContent = filtered.length + ' مود';
      }
    }

    showSkeletons(grid, 8);

    loadData().then(function (items) {
      allItems = items.slice().sort(function (a, b) {
        return (Number(b.id) || 0) - (Number(a.id) || 0);
      });
      applyFilter();
    }).catch(function (err) {
      console.error('[ModsLib] archive init error:', err);
      renderGrid(grid, [], 'تعذر تحميل البيانات.');
    });

    if (searchInput) {
      searchInput.addEventListener('input', applyFilter);
    }
  }

  /* ---------- Init ---------- */
  function init() {
    initHome();
    initArchive();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();