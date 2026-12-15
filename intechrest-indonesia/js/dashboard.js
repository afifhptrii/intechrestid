/* ==========================================================================
   Intechrest Indonesia — dashboard.js
   Dashboard overview: 6 summary cards, status & category distribution
   charts (pure CSS bars), and a recent requests table.
   ========================================================================== */
(function () {
  'use strict';

  function esc(s) { return window.Components ? Components.escapeHtml(s) : String(s); }
  function ic(name) { return window.Components ? Components.icon(name) : ''; }
  function badge(v) { return window.Components ? Components.statusBadge(v) : v; }
  function fmt(iso) { return window.Components ? Components.fmtDate(iso) : iso; }

  function countBy(list, fn) {
    var map = {};
    list.forEach(function (x) {
      var key = fn(x);
      map[key] = (map[key] || 0) + 1;
    });
    return map;
  }

  function renderStats(el, bookings) {
    var services = Store.get('services').length;
    var portfolio = Store.get('portfolio').length;
    var total = bookings.length;
    var pending = bookings.filter(function (b) {
      return ['new_request', 'under_review', 'discussion', 'quotation_sent'].indexOf(b.status) >= 0;
    }).length;
    var approved = bookings.filter(function (b) { return b.status === 'approved'; }).length;
    var completed = bookings.filter(function (b) { return b.status === 'completed'; }).length;

    var cards = [
      { value: services, label: 'Total services', icon: 'layers', tone: 'olive' },
      { value: portfolio, label: 'Portfolio items', icon: 'box', tone: 'ink' },
      { value: total, label: 'Total requests', icon: 'inbox', tone: 'terra' },
      { value: pending, label: 'Pending requests', icon: 'clock', tone: 'olive' },
      { value: approved, label: 'Approved', icon: 'check-circle', tone: 'terra' },
      { value: completed, label: 'Completed', icon: 'check', tone: 'ink' }
    ];

    el.innerHTML = '<div class="stat-cards">' + cards.map(function (c) {
      return '<div class="stat-card">' +
        '<div class="stat-card__icon stat-card__icon--' + c.tone + '">' + ic(c.icon) + '</div>' +
        '<div class="stat-card__value">' + c.value + '</div>' +
        '<div class="stat-card__label">' + esc(c.label) + '</div>' +
        '</div>';
    }).join('') + '</div>';
  }

  function renderStatusChart(el, bookings) {
    var counts = countBy(bookings, function (b) { return b.status; });
    var max = Math.max.apply(null, Store.BOOKING_STATUSES.map(function (s) { return counts[s.value] || 0; }).concat([1]));

    el.innerHTML = '<div class="chart-legend">' + Store.BOOKING_STATUSES.map(function (s) {
      var n = counts[s.value] || 0;
      var pct = Math.round((n / max) * 100);
      return '<div class="legend-row">' +
        '<span class="legend-label"><i class="legend-swatch" style="background:#' + s.color.replace('#', '') + '"></i>' + esc(s.label) + '</span>' +
        '<span class="legend-bar"><i style="width:' + pct + '%; --bar-color:#' + s.color.replace('#', '') + '"></i></span>' +
        '<span class="legend-val">' + n + '</span>' +
        '</div>';
    }).join('') + '</div>';
  }

  function renderCategoryChart(el, bookings) {
    var services = Store.get('services');
    var counts = {};
    bookings.forEach(function (b) {
      (b.categories || []).forEach(function (c) { counts[c] = (counts[c] || 0) + 1; });
    });
    var max = Math.max.apply(null, services.map(function (s) { return counts[s.id] || 0; }).concat([1]));

    el.innerHTML = '<div class="chart-legend">' + services.map(function (s) {
      var n = counts[s.id] || 0;
      var pct = Math.round((n / max) * 100);
      return '<div class="legend-row">' +
        '<span class="legend-label">' + esc(s.name) + '</span>' +
        '<span class="legend-bar"><i style="width:' + pct + '%"></i></span>' +
        '<span class="legend-val">' + n + '</span>' +
        '</div>';
    }).join('') + '</div>';
  }

  function renderRecent(el, bookings) {
    var recent = bookings.slice()
      .sort(function (a, b) { return String(b.createdAt).localeCompare(String(a.createdAt)); })
      .slice(0, 5);

    if (!recent.length) {
      el.innerHTML = Components.emptyState({
        icon: 'inbox', title: 'No requests yet',
        text: 'Booking requests submitted from the public site appear here.'
      });
      return;
    }

    el.innerHTML = '<div class="table-wrap"><table class="admin-table">' +
      '<thead><tr><th>Reference</th><th>Customer</th><th>Project</th><th>Submitted</th><th>Status</th></tr></thead>' +
      '<tbody>' + recent.map(function (b) {
        return '<tr>' +
          '<td class="t-mono">' + esc(b.id) + '</td>' +
          '<td class="t-primary">' + esc(b.fullName) + '</td>' +
          '<td class="t-muted">' + esc(b.projectName) + '</td>' +
          '<td class="t-muted">' + fmt(b.createdAt) + '</td>' +
          '<td>' + badge(b.status) + '</td>' +
          '</tr>';
      }).join('') + '</tbody></table></div>';
  }

  window.Dashboard = {
    render: function (host) {
      if (!host || !window.Store) return;
      var bookings = Store.get('bookings');

      var html =
        '<div class="view-intro"><h3>Studio overview</h3>' +
        '<p>Live counts from this browser\u2019s localStorage \u2014 seeded with demo data on first visit. ' +
        'Figures update whenever content or bookings change.</p></div>' +
        '<div id="dash-stats"></div>' +
        '<div class="panel"><div class="panel-head"><div><h3>Requests by status</h3><p>Distribution of all booking requests across the 8 workflow states</p></div>' +
        '<a class="dash-recent-link" data-goto="bookings" role="button" tabindex="0">Manage bookings →</a></div>' +
        '<div class="panel-body" id="dash-status-chart"></div></div>' +
        '<div class="grid-2col">' +
        '<div class="panel"><div class="panel-head"><div><h3>Requests by service category</h3><p>Which practice areas clients ask for most</p></div></div>' +
        '<div class="panel-body" id="dash-cat-chart"></div></div>' +
        '<div class="panel"><div class="panel-head"><div><h3>Recent requests</h3><p>Latest 5 submissions & updates</p></div>' +
        '<a class="dash-recent-link" data-goto="bookings" role="button" tabindex="0">View all →</a></div>' +
        '<div class="panel-body" id="dash-recent"></div></div>' +
        '</div>';

      host.innerHTML = html;

      renderStats(document.getElementById('dash-stats'), bookings);
      renderStatusChart(document.getElementById('dash-status-chart'), bookings);
      renderCategoryChart(document.getElementById('dash-cat-chart'), bookings);
      renderRecent(document.getElementById('dash-recent'), bookings);
    }
  };
})();
