/* ==========================================================================
   Intechrest Indonesia — main.js
   Public site orchestrator: boots storage, then each module in order.
   Every module is wrapped defensively so one failure never breaks the page.
   ========================================================================== */
(function () {
  'use strict';

  function boot() {
    /* 1 — data layer first (seeds localStorage on first visit) */
    try {
      if (window.Store) Store.init();
    } catch (e) {
      console.error('[main] Store init failed', e);
    }

    /* 2 — shared UI primitives */
    /* 3 — page modules */
    var steps = [
      ['Navigation', function () { window.Navigation.init(); }],
      ['Animations', function () { window.Animations.init(); }],
      ['Services', function () { window.Services.render(); }],
      ['Portfolio', function () { window.Portfolio.init(); }],
      ['Microblog', function () { window.Microblog.render(); }],
      ['Booking', function () { window.Booking.init(); }]
    ];

    steps.forEach(function (step) {
      try {
        step[1]();
      } catch (e) {
        console.error('[main] ' + step[0] + ' failed to init', e);
      }
    });

    /* 4 — footer year */
    var yearEl = document.getElementById('footer-year');
    if (yearEl) yearEl.textContent = String(new Date().getFullYear());
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
