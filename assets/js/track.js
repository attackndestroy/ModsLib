/* ============================================================
   ModsLib — Lightweight visitor tracker (placeholder)
   No external dependency, no blocking. Optionally set:
     <script>window.ML_TRACK_ENDPOINT = 'https://…';</script>
   before this file to send beacons to your own collector.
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

  var ENDPOINT = window.ML_TRACK_ENDPOINT || '';

  function send(payload) {
    if (!ENDPOINT) {
      if (window.console && console.debug) {
        console.debug('[ModsLib.track]', payload);
      }
      return;
    }
    try {
      var body = JSON.stringify(payload);
      if (navigator.sendBeacon) {
        navigator.sendBeacon(
          ENDPOINT,
          new Blob([body], { type: 'application/json' })
        );
      } else {
        fetch(ENDPOINT, {
          method: 'POST',
          body: body,
          headers: { 'Content-Type': 'application/json' },
          keepalive: true
        }).catch(function () {});
      }
    } catch (e) {
      /* silently ignore */
    }
  }

  function track(event, meta) {
    send({
      event: event,
      path: window.location.pathname,
      referrer: document.referrer || '',
      lang: 'ar',
      dir: 'rtl',
      ts: Date.now(),
      meta: meta || null
    });
  }

  window.ML.track = track;

  /* Track page view once per page load */
  track('pageview');
})();