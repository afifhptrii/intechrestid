/* ==========================================================================
   Intechrest Indonesia — portfolio.js
   Renders the portfolio grid with category filters and detail modals.
   ========================================================================== */
(function () {
  'use strict';

  var currentFilter = 'all';

  function esc(s) { return window.Components ? Components.escapeHtml(s) : String(s); }
  function ic(name) { return window.Components ? Components.icon(name) : ''; }

  function catLabel(slug) {
    return window.Store ? Store.categoryName(slug) : slug;
  }

  function renderFilters(categories) {
    var host = document.getElementById('portfolio-filters');
    if (!host) return;

    var options = [{ value: 'all', label: 'All work' }].concat(
      categories.map(function (c) { return { value: c.id, label: catLabel(c.id) }; })
    );

    host.innerHTML = options.map(function (o, i) {
      return '<button type="button" class="filter-btn' + (i === 0 ? ' is-active' : '') +
        '" data-filter="' + esc(o.value) + '" aria-pressed="' + (i === 0) + '">' + esc(o.label) + '</button>';
    }).join('');

    Array.prototype.forEach.call(host.querySelectorAll('.filter-btn'), function (btn) {
      btn.addEventListener('click', function () {
        currentFilter = btn.getAttribute('data-filter');
        Array.prototype.forEach.call(host.querySelectorAll('.filter-btn'), function (b) {
          var active = b === btn;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-pressed', String(active));
        });
        window.Portfolio.render();
      });
    });
  }

  function renderCard(p) {
    var stack = (p.stack || []).slice(0, 4).map(function (t) { return '<span>' + esc(t) + '</span>'; }).join('');
    return '<article class="project-card" data-project-id="' + esc(p.id) + '" role="button" tabindex="0" ' +
      'aria-label="View case study: ' + esc(p.title) + '">' +
      '<div class="project-media"><img src="' + esc(p.image || 'assets/images/project-kopi.svg') + '" alt="' + esc(p.title) + ' — project cover art" loading="lazy"></div>' +
      '<div class="project-body">' +
      '<div class="project-meta"><span class="project-cat">' + esc(catLabel(p.category)) + '</span><span class="project-year">' + esc(p.year || '') + '</span></div>' +
      '<h3 class="project-title" style="font-family:var(--font-display)">' + esc(p.title) + '</h3>' +
      '<p class="project-summary">' + esc(p.summary || '') + '</p>' +
      '<div class="project-stack">' + stack + '</div>' +
      '<span class="project-link">View case study ' + ic('arrow-up-right') + '</span>' +
      '</div></article>';
  }

  function openDetail(p) {
    var html =
      '<div class="modal-hero"><img src="' + esc(p.image || 'assets/images/project-kopi.svg') + '" alt="' + esc(p.title) + ' cover"></div>' +
      '<p class="modal-eyebrow">' + esc(catLabel(p.category)) + (p.year ? ' · ' + esc(p.year) : '') + '</p>' +
      '<h3 class="modal-title">' + esc(p.title) + '</h3>' +
      '<div class="modal-meta">' +
      '<div><dt>Client</dt><dd>' + esc(p.client || 'Confidential') + '</dd></div>' +
      '<div><dt>Year</dt><dd>' + esc(p.year || '—') + '</dd></div>' +
      '<div><dt>Practice area</dt><dd>' + esc(catLabel(p.category)) + '</dd></div>' +
      '<div><dt>Stack</dt><dd>' + esc((p.stack || []).join(', ') || '—') + '</dd></div>' +
      '</div>' +
      '<p class="modal-text">' + esc(p.description || p.summary || '') + '</p>' +
      '<div class="modal-cta">' +
      '<a href="#booking" class="btn btn--primary" data-modal-close>Start something similar</a>' +
      '</div>';

    var ref = Components.openModal(html, { label: p.title + ' case study' });
    var cta = ref.overlay.querySelector('[data-modal-close]');
    if (cta) cta.addEventListener('click', function () { ref.close(); });
  }

  window.Portfolio = {
    render: function () {
      var grid = document.getElementById('portfolio-grid');
      if (!grid) return;

      var projects = window.Store ? Store.get('portfolio') : [];
      var visible = projects.filter(function (p) {
        return (p.status || 'published') === 'published' && (currentFilter === 'all' || p.category === currentFilter);
      });

      if (!visible.length) {
        grid.innerHTML = Components.emptyState({
          icon: 'box',
          title: 'No projects in this category yet',
          text: 'Try another filter — or check back soon for new case studies.'
        });
        return;
      }

      grid.innerHTML = visible.map(renderCard).join('');

      Array.prototype.forEach.call(grid.querySelectorAll('.project-card'), function (card) {
        var id = card.getAttribute('data-project-id');
        var p = projects.filter(function (x) { return x.id === id; })[0];
        if (!p) return;
        var activate = function () { openDetail(p); };
        card.addEventListener('click', activate);
        card.addEventListener('keydown', function (e) {
          if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); activate(); }
        });
      });
    },

    init: function () {
      var services = window.Store ? Store.get('services') : [];
      renderFilters(services);
      this.render();
    }
  };
})();
