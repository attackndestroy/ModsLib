/* ============================================================
   ModsLib — Mod detail page controller
   Handles: 2027/1.html … 2027/365.html (also /2027/9 without .html)

   Expected DOM hook (optional — created automatically if missing):
     #ml-mod-root

   Download opens:
     https://download.attdes.online/dl/modslib/download.html?base64=<BASE64_LINK>

   LINK HANDLING (Plan A):
     data/2027.json stores `link` already Base64-encoded.
     If a plain http(s) URL is found instead (legacy / manual edit),
     it is Base64-encoded on the fly. Both cases produce exactly one
     Base64 payload in the ?base64= query parameter.
   ============================================================ */
(function () {
  'use strict';

  var PORTAL_BASE = 'https://download.attdes.online/dl/modslib/download.html?base64=';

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

  function b64Encode(str) {
    var bytes;
    if (typeof TextEncoder !== 'undefined') {
      bytes = new TextEncoder().encode(str);
    } else {
      var utf8 = unescape(encodeURIComponent(str));
      bytes = new Uint8Array(utf8.length);
      for (var i = 0; i < utf8.length; i++) bytes[i] = utf8.charCodeAt(i);
    }
    var bin = '';
    for (var j = 0; j < bytes.length; j++) {
      bin += String.fromCharCode(bytes[j]);
    }
    return btoa(bin);
  }

  function resolveImagePath(image) {
    var val = String(image || '').trim();
    if (!val) return '';
    if (/^(https?:\/\/|data:)/i.test(val)) return val;
    return BASE + val.replace(/^\/+/, '');
  }

  function buildDownloadUrl(link) {
    var raw = String(link || '').trim();
    if (!raw) return '';
    var payload = /^https?:\/\//i.test(raw) ? b64Encode(raw) : raw.replace(/\s+/g, '');
    return PORTAL_BASE + encodeURIComponent(payload);
  }

  function extractId() {
    var path = window.location.pathname;
    /* Matches: /2027/9.html, /2027/9, /2027/9/ */
    var m = path.match(/\/2027\/(\d+)(?:\.html?)?\/?$/);
    if (m) return parseInt(m[1], 10);

    /* Fallback: ?id=9 */
    try {
      var params = new URLSearchParams(window.location.search);
      var qid = params.get('id');
      if (qid && /^\d+$/.test(qid)) return parseInt(qid, 10);
    } catch (e) { /* ignore */ }

    return null;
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

  function ensureRoot() {
    var root = document.getElementById('ml-mod-root');
    if (root) return root;

    root = document.createElement('main');
    root.id = 'ml-mod-root';
    root.className = 'ml-main ml-mod';

    var header = document.querySelector('.ml-header');
    if (header && header.parentNode) {
      header.parentNode.insertBefore(root, header.nextSibling);
    } else {
      document.body.appendChild(root);
    }
    return root;
  }

  function triggerAds() {
    if (window.ML && typeof window.ML.refreshAds === 'function') {
      window.ML.refreshAds();
    }
  }

  /* ---------- Render: found ---------- */
  function render(item, id) {
    var root = ensureRoot();

    var title = String(item.title || item.name || ('مود #' + id));
    var desc = String(item.description || item.desc || '');
    var image = resolveImagePath(item.image || item.thumb || item.thumbnail || item.img || '');
    var link = item.link || item.download || item.url || item.file || '';
    var size = item.size || item.filesize || '';
    var date = item.date || item.added || item.created || '';

    document.title = title + ' — ModsLib';

    var thumbHtml = image
      ? '<img src="' + escapeHtml(image) + '" alt="' + escapeHtml(title) + '" />'
      : '<div class="placeholder">#' + escapeHtml(String(id)) + '</div>';

    var metaBits = [];
    if (date) metaBits.push(escapeHtml(date));
    if (size) metaBits.push(escapeHtml(size));

    var dlUrl = buildDownloadUrl(link);
    var dlBtnHtml = dlUrl
      ? '<a class="ml-btn primary full" ' +
           'href="' + escapeHtml(dlUrl) + '" ' +
           'target="_blank" rel="noopener noreferrer" ' +
           'id="ml-download-btn">' +
          '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" ' +
               'stroke="currentColor" stroke-width="2" stroke-linecap="round" ' +
               'stroke-linejoin="round">' +
            '<path d="M12 3v12"/><path d="m7 10 5 5 5-5"/><path d="M5 21h14"/>' +
          '</svg>' +
          'تحميل المود' +
        '</a>'
      : '<button class="ml-btn full" type="button" disabled>' +
          'رابط التحميل غير متوفر' +
        '</button>';

    root.innerHTML =
      '<article class="ml-mod">' +
        '<div class="ml-mod-header">' +
          '<div class="ml-mod-thumb">' + thumbHtml + '</div>' +
          '<div class="ml-mod-info">' +
            '<span class="ml-mod-id">#' + escapeHtml(String(id)) + '</span>' +
            '<h1>' + escapeHtml(title) + '</h1>' +
            (metaBits.length
              ? '<div class="ml-card-meta">' + metaBits.join(' · ') + '</div>'
              : '') +
          '</div>' +
        '</div>' +
        (desc ? '<p class="ml-mod-desc">' + escapeHtml(desc) + '</p>' : '') +
        dlBtnHtml +
      '</article>' +
      '<div id="ml-ad-slot-1" data-ml-ad="mod-detail" data-ml-ad-size="728×90"></div>';

    triggerAds();
  }

  /* ---------- Render: not found ---------- */
  function renderEmpty(id, reason) {
    var root = ensureRoot();

    root.innerHTML =
      '<div class="ml-empty">' +
        '<div class="ml-empty-icon">🔒</div>' +
        '<h2>هذا المود غير متوفر بعد</h2>' +
        '<p>' +
          escapeHtml(
            reason ||
            ('لم يتم إضافة المود رقم #' + id + ' حتى الآن. يرجى العودة لاحقًا.')
          ) +
        '</p>' +
        '<a class="ml-btn" href="' + BASE + '2027/index.html" ' +
           'style="margin-top:22px">العودة إلى الأرشيف</a>' +
      '</div>';

    document.title = 'غير متوفر — ModsLib';
  }

  /* ---------- Init ---------- */
  function init() {
    var id = extractId();
    if (id === null) return;

    loadData().then(function (items) {
      var item = null;
      for (var i = 0; i < items.length; i++) {
        if (String(items[i].id) === String(id)) { item = items[i]; break; }
      }
      if (item) {
        render(item, id);
      } else {
        renderEmpty(id);
      }
    }).catch(function (err) {
      console.error('[ModsLib] mod-page load error:', err);
      renderEmpty(id, 'تعذر تحميل بيانات المود. حاول مرة أخرى لاحقًا.');
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
