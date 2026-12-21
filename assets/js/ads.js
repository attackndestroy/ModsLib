/* ============================================================
   ModsLib — Ad slot system
   Every ad container is clearly labelled "إعلان" (Ad) in Arabic
   with a dashed border so it never blends with download buttons.

   Usage:
     <div id="my-ad" data-ml-ad="home-top" data-ml-ad-size="728×90"></div>
   or  window.ML.injectAd('containerId', 'slot-name', 'size');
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

  var SLOT_LABEL = 'إعلان';

  function createSlot(name, size) {
    var el = document.createElement('div');
    el.className = 'ml-ad';
    el.setAttribute('data-ad-slot', name || 'default');
    el.setAttribute('aria-label', 'مساحة إعلانية — ' + SLOT_LABEL);
    el.innerHTML =
      '<span class="ml-ad-label">' + SLOT_LABEL + '</span>' +
      '<div class="ml-ad-body">' +
        '<div>' +
          '<div style="font-weight:700;color:var(--text);margin-bottom:4px">مساحة إعلانية</div>' +
          '<div style="font-size:12px">' + (size || 'إعلان') + '</div>' +
        '</div>' +
      '</div>';
    return el;
  }

  function injectAd(target, name, size) {
    var container = typeof target === 'string'
      ? document.getElementById(target)
      : target;
    if (!container) return;
    if (container.querySelector('.ml-ad')) return; /* already injected */
    container.appendChild(createSlot(name || container.id || 'ad', size));
  }

  function refreshAds() {
    var nodes = document.querySelectorAll('[data-ml-ad]');
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      injectAd(el, el.getAttribute('data-ml-ad'), el.getAttribute('data-ml-ad-size'));
    }
  }

  window.ML.injectAd = injectAd;
  window.ML.refreshAds = refreshAds;

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', refreshAds);
  } else {
    refreshAds();
  }
})();