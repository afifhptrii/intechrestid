/* ==========================================================================
   Intechrest Indonesia — services.js
   Renders the bento service grid from localStorage and opens detail modals.
  ========================================================================== */
(function () {
  'use strict';

  function esc(s) { return window.Components ? Components.escapeHtml(s) : String(s); }
  function ic(name) { return window.Components ? Components.icon(name) : ''; }

  function renderCard(svc) {
    var subs = (svc.subServices || []);
    var shown = svc.featured ? subs.slice(0, 5) : subs.slice(0, 3);

    var subHtml = shown.map(function (s) {
      return '<li><span>' + esc(s.name) + '</span>' +
        (s.price ? '<small>' + esc(s.price) + '</small>' : '') + '</li>';
    }).join('');

    if (subs.length > shown.length) {
      subHtml += '<li class="sub-more"><span>+' + (subs.length - shown.length) +
        ' more services inside</span><small></small></li>';
    }

    var chips = '';
    if (svc.featured) {
      chips = '<div class="service-extra">' +
        '<span class="chip chip--dark">Most requested</span>' +
        '<span class="chip chip--olive">' + subs.length + ' services</span>' +
        '</div>';
    }

    return '<article class="service-card' + (svc.featured ? ' service-card--featured' : '') +
      '" data-service-id="' + esc(svc.id) + '" role="button" tabindex="0" aria-label="View details for ' + esc(svc.name) + '">' +
      '<div class="service-icon">' + ic(svc.icon || 'globe') + '</div>' +
      '<div><h3 class="service-name">' + esc(svc.name) + '</h3>' +
      '<p class="service-tagline">' + esc(svc.tagline || '') + '</p></div>' +
      '<ul class="sub-list">' + subHtml + '</ul>' +
      chips +
      '<span class="service-more">View details ' + ic('arrow-right') + '</span>' +
      '</article>';
  }

  function openDetail(svc) {
    var subs = (svc.subServices || []).map(function (s) {
      return '<li><strong>' + esc(s.name) + '</strong><span>' + esc(s.description || '') + '</span>' +
        (s.price ? '<small>' + esc(s.price) + '</small>' : '') + '</li>';
    }).join('');

    var html =
      '<p class="modal-eyebrow">Service · ' + esc(svc.name) + '</p>' +
      '<h3 class="modal-title">' + esc(svc.name) + '</h3>' +
      '<p class="modal-text">' + esc(svc.tagline || '') + '</p>' +
      '<p class="modal-text" style="color:var(--ink-60)">' + esc(svc.description || '') + '</p>' +
      '<div class="modal-meta">' +
      '<div><dt>Services in this area</dt><dd>' + (svc.subServices || []).length + '</dd></div>' +
      '<div><dt>Indicative pricing</dt><dd>Per scope, in quotation</dd></div>' +
      '</div>' +
      '<h4 style="font-family:var(--font-body);font-size:.8rem;text-transform:uppercase;letter-spacing:.08em;color:var(--ink-60);margin-bottom:6px">What we deliver</h4>' +
      '<ul class="modal-list">' + subs + '</ul>' +
      '<div class="modal-cta">' +
      '<a href="#booking" class="btn btn--primary" data-modal-close>Request this service</a>' +
      '</div>';

    var ref = Components.openModal(html, { label: svc.name + ' details' });
    var cta = ref.overlay.querySelector('[data-modal-close]');
    if (cta) cta.addEventListener('click', function () { ref.close(); });
  }

  window.Services = {
    render: function () {
      var grid = document.getElementById('services-grid');
      if (!grid) return;

      var services = (window.Store ? Store.get('services') : []).slice()
        .sort(function (a, b) { return (a.order || 0) - (b.order || 0); });

      if (!services.length) {
        grid.innerHTML = Components.emptyState({
          icon: 'layers',
          title: 'Services coming soon',
          text: 'No services are published yet. Manage them in the admin panel.'
        });
        return;
      }

      grid.innerHTML = services.map(renderCard).join('');

      Array.prototype.forEach.call(grid.querySelectorAll('.service-card'), function (card) {
        var id = card.getAttribute('data-service-id');
        var svc = services.filter(function (s) { return s.id === id; })[0];
        if (!svc) return;

        var activate = function () { openDetail(svc); };
        card.addEventListener('click', activate);
        card.addEventListener('keydown', function (e) {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            activate();
          }
        });
      });
    }
  };
})();
