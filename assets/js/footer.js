/* ============================================================
   ModsLib — Footer injector
   Usage: <script src="assets/js/footer.js"></script>
          or  <script src="../assets/js/footer.js"></script>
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

  function buildFooter() {
    if (document.querySelector('.ml-footer')) return;

    var footer = document.createElement('footer');
    footer.className = 'ml-footer';
    footer.setAttribute('role', 'contentinfo');
    footer.innerHTML =
      '<div class="ml-footer-links">' +
        '<a href="' + BASE + 'index.html">الرئيسية</a>' +
        '<a href="' + BASE + '2027/index.html">أرشيف 2027</a>' +
        '<a href="' + BASE + 'dashboard.html">لوحة التحكم</a>' +
      '</div>' +
      '<div class="ml-footer-copy">' +
        '© ' + new Date().getFullYear() +
        ' <b style="color:var(--text)">ModsLib</b> — جميع الحقوق محفوظة' +
      '</div>' +
      '<div class="ml-footer-note">صُنع بحب للمجتمع العربي</div>';

    document.body.appendChild(footer);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', buildFooter);
  } else {
    buildFooter();
  }
})();