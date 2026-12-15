/* ==========================================================================
   Intechrest Indonesia — admin.js
   Admin panel controller:
   - demo login / logout (client-side auth — NOT secure, demo only)
   - shell navigation between 7 views + login = 8 modules
   - Services / Portfolio / Microblog CRUD
   - Booking management (status workflow, notes, search & filters, delete, WA)
   - Customer management (auto-collected from bookings)
   - Data & storage (export / import / reseed / clear)
   ========================================================================== */
(function () {
  'use strict';

  /* ------------------------------------------------------------------ */
  /* Helpers                                                             */
  /* ------------------------------------------------------------------ */
  function esc(s) { return window.Components ? Components.escapeHtml(s) : String(s); }
  function ic(name) { return window.Components ? Components.icon(name) : ''; }
  function badge(v) { return window.Components ? Components.statusBadge(v) : v; }
  function fmt(iso) { return window.Components ? Components.fmtDate(iso) : iso; }
  function fmtDT(iso) { return window.Components ? Components.fmtDateTime(iso) : iso; }
  function toast(msg, type) { if (window.Components) Components.toast(msg, type || 'success'); }

  var state = {
    view: 'dashboard',
    bookingSearch: '',
    bookingStatus: 'all',
    bookingCategory: 'all',
    customerSearch: '',
    portfolioSearch: ''
  };

  var VIEW_TITLES = {
    dashboard: 'Dashboard',
    services: 'Services',
    portfolio: 'Portfolio',
    microblog: 'Microblog',
    bookings: 'Bookings',
    customers: 'Customers',
    data: 'Data & Storage'
  };

  var DEFAULT_IMAGES = {
    'website-development': 'assets/images/project-kopi.svg',
    'mobile-development': 'assets/images/project-sehatqu.svg',
    'desktop-development': 'assets/images/project-bumimakmur.svg',
    'ui-ux-design': 'assets/images/project-arka.svg',
    'it-consulting': 'assets/images/project-danara.svg',
    'iot-development': 'assets/images/project-sagara.svg'
  };

  function defaultImage(category) {
    return DEFAULT_IMAGES[category] || 'assets/images/project-kopi.svg';
  }

  function content() { return document.getElementById('admin-content'); }

  /* ================================================================== */
  /* LOGIN                                                               */
  /* ================================================================== */
  function initLogin() {
    var form = document.getElementById('login-form');
    var toggle = document.getElementById('login-toggle-pw');
    var pw = document.getElementById('login-password');

    if (toggle && pw) {
      toggle.addEventListener('click', function () {
        var show = pw.type === 'password';
        pw.type = show ? 'text' : 'password';
        toggle.setAttribute('aria-pressed', String(show));
        toggle.setAttribute('aria-label', show ? 'Hide password' : 'Show password');
        toggle.innerHTML = ic(show ? 'eye-off' : 'eye');
      });
    }

    if (form) {
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        var email = document.getElementById('login-email').value;
        var password = document.getElementById('login-password').value;
        var err = document.getElementById('login-error');

        function fail(inputId, msg) {
          var input = document.getElementById(inputId);
          if (input) input.closest('.field').classList.add('is-invalid');
          var fe = document.querySelector('[data-error-for="' + inputId + '"]');
          if (fe) { fe.textContent = msg; fe.classList.add('is-visible'); }
        }

        ['login-email', 'login-password'].forEach(function (id) {
          var input = document.getElementById(id);
          if (input) input.closest('.field').classList.remove('is-invalid');
          var fe = document.querySelector('[data-error-for="' + id + '"]');
          if (fe) fe.classList.remove('is-visible');
        });
        err.hidden = true;

        var valid = true;
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { fail('login-email', 'Enter a valid email address.'); valid = false; }
        if (!password) { fail('login-password', 'Enter the password.'); valid = false; }
        if (!valid) return;

        if (!Store.session.login(email, password)) {
          err.textContent = 'Wrong email or password — demo credentials are shown below.';
          err.hidden = false;
          return;
        }

        Store.session.set({ authenticated: true, email: email.trim().toLowerCase(), loginAt: new Date().toISOString() });
        showShell();
        switchView('dashboard');
        toast('Signed in as ' + email.trim().toLowerCase() + ' (demo session).', 'success');
      });
    }
  }

  function showShell() {
    var login = document.getElementById('admin-login-view');
    var shell = document.getElementById('admin-shell');
    if (login) login.hidden = true;
    if (shell) shell.hidden = false;
    document.body.classList.remove('no-scroll');
  }

  function showLogin() {
    var login = document.getElementById('admin-login-view');
    var shell = document.getElementById('admin-shell');
    if (shell) shell.hidden = true;
    if (login) login.hidden = false;
    var email = document.getElementById('login-email');
    if (email) email.focus();
  }

  /* ================================================================== */
  /* SHELL / NAVIGATION                                                  */
  /* ================================================================== */
  function initShell() {
    var nav = document.getElementById('admin-nav');
    if (nav) {
      Array.prototype.forEach.call(nav.querySelectorAll('.side-link'), function (btn) {
        btn.addEventListener('click', function () {
          switchView(btn.getAttribute('data-view'));
          closeSidebar();
        });
      });
    }

    /* in-view cross links (e.g. "Manage bookings →") */
    var c = content();
    if (c) {
      c.addEventListener('click', function (e) {
        var go = e.target.closest('[data-goto]');
        if (go) switchView(go.getAttribute('data-goto'));
      });
    }

    var menuBtn = document.getElementById('admin-menu-toggle');
    var sidebar = document.getElementById('admin-sidebar');
    if (menuBtn && sidebar) {
      var scrim = document.createElement('div');
      scrim.className = 'sidebar-scrim';
      document.body.appendChild(scrim);
      scrim.addEventListener('click', closeSidebar);
      menuBtn.addEventListener('click', function () {
        var open = sidebar.classList.toggle('is-open');
        scrim.classList.toggle('is-open', open);
        menuBtn.setAttribute('aria-expanded', String(open));
      });
      document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && sidebar.classList.contains('is-open')) closeSidebar();
      });
    }

    var logoutBtn = document.getElementById('admin-logout');
    if (logoutBtn) {
      logoutBtn.addEventListener('click', async function () {
        var ok = await Components.confirm({
          title: 'Log out of admin?',
          message: 'Your demo session ends. Data stays saved in this browser.',
          confirmLabel: 'Log out',
          danger: false
        });
        if (!ok) return;
        Store.session.logout();
        showLogin();
        toast('Logged out. See you soon.', 'info');
      });
    }
  }

  function closeSidebar() {
    var sidebar = document.getElementById('admin-sidebar');
    var menuBtn = document.getElementById('admin-menu-toggle');
    var scrim = document.querySelector('.sidebar-scrim');
    if (sidebar) sidebar.classList.remove('is-open');
    if (scrim) scrim.classList.remove('is-open');
    if (menuBtn) menuBtn.setAttribute('aria-expanded', 'false');
  }

  function switchView(view) {
    state.view = view;
    var title = document.getElementById('admin-view-title');
    if (title) title.textContent = VIEW_TITLES[view] || 'Intechrest Admin';

    Array.prototype.forEach.call(document.querySelectorAll('#admin-nav .side-link'), function (btn) {
      btn.classList.toggle('is-active', btn.getAttribute('data-view') === view);
    });

    var renderers = {
      dashboard: viewDashboard,
      services: viewServices,
      portfolio: viewPortfolio,
      microblog: viewMicroblog,
      bookings: viewBookings,
      customers: viewCustomers,
      data: viewData
    };
    if (renderers[view]) renderers[view]();
    updateBookingsBadge();
  }

  function updateBookingsBadge() {
    var el = document.getElementById('nav-bookings-badge');
    if (!el) return;
    var n = Store.get('bookings').filter(function (b) {
      return b.status === 'new_request';
    }).length;
    el.hidden = n === 0;
    el.textContent = n;
  }

  /* ================================================================== */
  /* VIEW — DASHBOARD                                                    */
  /* ================================================================== */
  function viewDashboard() {
    if (window.Dashboard) Dashboard.render(content());
  }

  /* ================================================================== */
  /* VIEW — SERVICES CRUD                                                */
  /* ================================================================== */
  function viewServices() {
    var services = Store.get('services').slice().sort(function (a, b) { return (a.order || 0) - (b.order || 0); });

    var rows = services.map(function (s) {
      return '<tr>' +
        '<td><div class="t-primary">' + esc(s.name) + '</div>' +
        '<span class="t-sub">' + (s.subServices || []).length + ' sub-services' +
        (s.featured ? ' · <span class="mini-chip mini-chip--terra">featured</span>' : '') + '</span></td>' +
        '<td class="t-muted">' + esc((s.tagline || '').slice(0, 60)) + ((s.tagline || '').length > 60 ? '…' : '') + '</td>' +
        '<td>' + ic(s.icon || 'globe') + '</td>' +
        '<td class="t-muted">' + esc(s.order) + '</td>' +
        '<td class="t-actions">' +
        '<button class="btn-icon" data-edit="' + esc(s.id) + '" title="Edit service" aria-label="Edit ' + esc(s.name) + '">' + ic('edit') + '</button>' +
        '<button class="btn-icon btn-icon--danger" data-del="' + esc(s.id) + '" title="Delete service" aria-label="Delete ' + esc(s.name) + '">' + ic('trash') + '</button>' +
        '</td></tr>';
    }).join('');

    content().innerHTML =
      '<div class="view-intro"><h3>Service categories</h3>' +
      '<p>These categories power the public Services section, the booking form picker, and booking filters. Changes apply instantly on the public site.</p></div>' +
      '<div class="view-toolbar"><div class="spacer"></div>' +
      '<button class="btn btn--primary btn--sm" id="svc-add">' + ic('plus') + ' Add service</button></div>' +
      '<div class="panel"><div class="table-wrap">' +
      (services.length ? '<table class="admin-table"><thead><tr><th>Service</th><th>Tagline</th><th>Icon</th><th>Order</th><th>Actions</th></tr></thead><tbody>' +
        rows + '</tbody></table>' : Components.emptyState({
        icon: 'layers', title: 'No services yet',
        text: 'Add your first service category to populate the public site.',
        actionHtml: '<button class="btn btn--primary btn--sm" id="svc-add">' + ic('plus') + ' Add service</button>'
      })) +
      '</div></div>';

    content().querySelectorAll('[data-edit]').forEach(function (b) {
      b.addEventListener('click', function () { openServiceModal(Store.find('services', b.getAttribute('data-edit'))); });
    });
    content().querySelectorAll('[data-del]').forEach(function (b) {
      b.addEventListener('click', function () { deleteService(b.getAttribute('data-del')); });
    });
    var addBtn = content().querySelector('#svc-add');
    if (addBtn) addBtn.addEventListener('click', function () { openServiceModal(null); });
  }

  function deleteService(id) {
    var s = Store.find('services', id);
    Components.confirm({
      title: 'Delete this service?',
      message: '“' + (s ? s.name : id) + '” disappears from the public site and booking form. Existing bookings keep their stored category text.',
      confirmLabel: 'Delete service'
    }).then(function (ok) {
      if (!ok) return;
      Store.remove('services', id);
      viewServices();
      toast('Service deleted.', 'success');
    });
  }

  function openServiceModal(existing) {
    var isEdit = !!existing;
    var s = existing || { id: '', name: '', icon: 'globe', tagline: '', description: '', order: 99, featured: false, subServices: [] };
    s.subServices = s.subServices || [];

    var ICON_OPTIONS = ['globe', 'smartphone', 'monitor', 'pen', 'shield', 'chip', 'layers', 'box'];
    var iconOptions = ICON_OPTIONS.map(function (i) {
      return '<option value="' + i + '"' + (s.icon === i ? ' selected' : '') + '>' + i + '</option>';
    }).join('');

    var subRows = s.subServices.map(function (sub, idx) {
      return subServiceRow(sub.name, sub.description, sub.price, idx);
    }).join('') || '';

    var html =
      '<h3 class="modal-title">' + (isEdit ? 'Edit service' : 'New service') + '</h3>' +
      '<p class="modal-sub">Publishes immediately to the public site on save.</p>' +
      '<form id="svc-form">' +
      '<div class="form-row">' +
      '<div class="field"><label for="svc-name">Service name <span class="req">*</span></label>' +
      '<input id="svc-name" value="' + esc(s.name) + '" placeholder="e.g. Website Development">' +
      '<p class="field-error" data-error-for="svc-name"></p></div>' +
      '<div class="field"><label for="svc-icon">Icon</label>' +
      '<select id="svc-icon" class="select-box" style="width:100%">' + iconOptions + '</select></div>' +
      '</div>' +
      '<div class="field"><label for="svc-tagline">Tagline</label>' +
      '<input id="svc-tagline" value="' + esc(s.tagline) + '" placeholder="One-line promise for this service"></div>' +
      '<div class="field"><label for="svc-desc">Description</label>' +
      '<textarea id="svc-desc" rows="3" placeholder="Shown in the service detail modal on the public site">' + esc(s.description) + '</textarea></div>' +
      '<div class="form-row">' +
      '<div class="field"><label for="svc-order">Order</label>' +
      '<input id="svc-order" type="number" min="1" value="' + esc(s.order || 99) + '"></div>' +
      '<div class="field"><label>Visibility</label>' +
      '<label class="check-row" style="margin-top:8px"><input id="svc-featured" type="checkbox"' + (s.featured ? ' checked' : '') + '> Featured (large bento card)</label></div>' +
      '</div>' +
      '<div class="field"><label>Sub-services <small class="hint">— name, one-line description and indicative price</small></label>' +
      '<div class="subservice-rows" id="svc-subs">' + subRows + '</div>' +
      '<button type="button" class="btn btn--outline btn--sm" id="svc-add-sub">' + ic('plus') + ' Add sub-service</button>' +
      '</div>' +
      '<div class="form-actions">' +
      '<button type="button" class="btn btn--ghost" data-modal-cancel>Cancel</button>' +
      '<button type="submit" class="btn btn--primary">' + (isEdit ? 'Save changes' : 'Create service') + '</button>' +
      '</div></form>';

    var ref = Components.openModal(html, { label: (isEdit ? 'Edit' : 'New') + ' service' });
    var form = ref.overlay.querySelector('#svc-form');

    ref.overlay.querySelector('[data-modal-cancel]').addEventListener('click', ref.close);

    var subsHost = ref.overlay.querySelector('#svc-subs');

    /* wire remove buttons on the pre-rendered rows */
    Array.prototype.forEach.call(subsHost.querySelectorAll('.subservice-row'), function (row) {
      row.querySelector('button').addEventListener('click', function () { row.remove(); });
    });

    function addSub(name, desc, price) {
      var row = document.createElement('div');
      row.className = 'subservice-row';
      row.innerHTML =
        '<input type="text" class="sub-name" placeholder="Sub-service name" value="' + esc(name || '') + '">' +
        '<input type="text" class="sub-desc" placeholder="Short description" value="' + esc(desc || '') + '">' +
        '<input type="text" class="sub-price" placeholder="From IDR 5 jt" value="' + esc(price || '') + '">' +
        '<button type="button" class="btn-icon btn-icon--danger" title="Remove row" aria-label="Remove sub-service">' + ic('x') + '</button>';
      row.querySelector('button').addEventListener('click', function () { row.remove(); });
      subsHost.appendChild(row);
    }
    ref.overlay.querySelector('#svc-add-sub').addEventListener('click', function () { addSub('', '', ''); });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var nameEl = ref.overlay.querySelector('#svc-name');
      var name = nameEl.value.trim();
      var nameField = nameEl.closest('.field');
      nameField.classList.remove('is-invalid');

      if (name.length < 3) {
        nameField.classList.add('is-invalid');
        ref.overlay.querySelector('[data-error-for="svc-name"]').textContent = 'Service name (min. 3 characters) is required.';
        return;
      }

      var subServices = Array.prototype.map.call(subsHost.querySelectorAll('.subservice-row'), function (row) {
        return {
          name: row.querySelector('.sub-name').value.trim(),
          description: row.querySelector('.sub-desc').value.trim(),
          price: row.querySelector('.sub-price').value.trim()
        };
      }).filter(function (r) { return r.name; });

      var item = {
        id: isEdit ? s.id : uniqueSlug(name),
        name: name,
        icon: ref.overlay.querySelector('#svc-icon').value,
        tagline: ref.overlay.querySelector('#svc-tagline').value.trim(),
        description: ref.overlay.querySelector('#svc-desc').value.trim(),
        order: parseInt(ref.overlay.querySelector('#svc-order').value, 10) || 99,
        featured: ref.overlay.querySelector('#svc-featured').checked,
        subServices: subServices
      };

      Store.upsert('services', item);
      ref.close();
      viewServices();
      toast(isEdit ? 'Service updated.' : 'Service created — visible on the public site now.', 'success');
    });
  }

  function uniqueSlug(name) {
    var base = Store.slugify(name);
    var slug = base;
    var i = 2;
    while (Store.find('services', slug)) slug = base + '-' + (i++);
    return slug;
  }

  function subServiceRow(name, desc, price) {
    return '<div class="subservice-row">' +
      '<input type="text" class="sub-name" placeholder="Sub-service name" value="' + esc(name || '') + '">' +
      '<input type="text" class="sub-desc" placeholder="Short description" value="' + esc(name ? desc || '' : '') + '">' +
      '<input type="text" class="sub-price" placeholder="From IDR 5 jt" value="' + esc(name ? price || '' : '') + '">' +
      '<button type="button" class="btn-icon btn-icon--danger" title="Remove row" aria-label="Remove sub-service">' + ic('x') + '</button>' +
      '</div>';
  }

  /* ================================================================== */
  /* VIEW — PORTFOLIO CRUD                                               */
  /* ================================================================== */
  function viewPortfolio() {
    var items = Store.get('portfolio').slice().sort(function (a, b) {
      return String(b.year).localeCompare(String(a.year)) || String(a.id).localeCompare(String(b.id));
    }).filter(function (p) {
      var q = state.portfolioSearch.toLowerCase();
      if (!q) return true;
      return (p.title + ' ' + (p.client || '') + ' ' + Store.categoryName(p.category)).toLowerCase().indexOf(q) >= 0;
    });

    var catOptions = Store.get('services').map(function (s) {
      return '<option value="' + esc(s.id) + '">' + esc(s.name) + '</option>';
    }).join('');

    var rows = items.map(function (p) {
      return '<tr>' +
        '<td><img class="t-thumb" src="' + esc(p.image || defaultImage(p.category)) + '" alt=""></td>' +
        '<td><div class="t-primary">' + esc(p.title) + '</div>' +
        '<span class="t-sub">' + esc(Store.categoryName(p.category)) + (p.featured ? ' · <span class="mini-chip mini-chip--terra">featured</span>' : '') + '</span></td>' +
        '<td class="t-muted">' + esc(p.client || '—') + '</td>' +
        '<td class="t-muted">' + esc(p.year || '—') + '</td>' +
        '<td class="t-actions">' +
        '<button class="btn-icon" data-edit="' + esc(p.id) + '" title="Edit project" aria-label="Edit ' + esc(p.title) + '">' + ic('edit') + '</button>' +
        '<button class="btn-icon btn-icon--danger" data-del="' + esc(p.id) + '" title="Delete project" aria-label="Delete ' + esc(p.title) + '">' + ic('trash') + '</button>' +
        '</td></tr>';
    }).join('');

    content().innerHTML =
      '<div class="view-intro"><h3>Portfolio projects</h3>' +
      '<p>Case studies shown in the public Portfolio section. Images fall back to generated SVG cover art when no URL is provided.</p></div>' +
      '<div class="view-toolbar">' +
      '<div class="search-box">' + ic('search') + '<input id="pf-search" type="search" placeholder="Search title, client or category…" value="' + esc(state.portfolioSearch) + '"></div>' +
      '<div class="spacer"></div>' +
      '<button class="btn btn--primary btn--sm" id="pf-add">' + ic('plus') + ' Add project</button></div>' +
      '<div class="panel"><div class="table-wrap">' +
      (items.length ? '<table class="admin-table"><thead><tr><th></th><th>Project</th><th>Client</th><th>Year</th><th>Actions</th></tr></thead><tbody>' + rows + '</tbody></table>' : Components.emptyState({
        icon: 'box', title: 'No projects yet',
        text: 'Add a project case study to fill the public portfolio grid.',
        actionHtml: '<button class="btn btn--primary btn--sm" id="pf-add">' + ic('plus') + ' Add project</button>'
      })) +
      '</div></div>';

    var searchInput = content().querySelector('#pf-search');
    if (searchInput) {
      searchInput.addEventListener('input', Components.debounce(function () {
        state.portfolioSearch = searchInput.value;
        viewPortfolio();
        var el = content().querySelector('#pf-search');
        if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); }
      }, 220));
    }

    content().querySelectorAll('[data-edit]').forEach(function (b) {
      b.addEventListener('click', function () { openPortfolioModal(Store.find('portfolio', b.getAttribute('data-edit'))); });
    });
    content().querySelectorAll('[data-del]').forEach(function (b) {
      b.addEventListener('click', function () { deletePortfolio(b.getAttribute('data-del')); });
    });
    var addBtn = content().querySelector('#pf-add');
    if (addBtn) addBtn.addEventListener('click', function () { openPortfolioModal(null); });
  }

  function deletePortfolio(id) {
    var p = Store.find('portfolio', id);
    Components.confirm({
      title: 'Delete this project?',
      message: '“' + (p ? p.title : id) + '” will be removed from the public portfolio.',
      confirmLabel: 'Delete project'
    }).then(function (ok) {
      if (!ok) return;
      Store.remove('portfolio', id);
      viewPortfolio();
      toast('Project deleted.', 'success');
    });
  }

  function openPortfolioModal(existing) {
    var isEdit = !!existing;
    var p = existing || { id: '', title: '', category: 'website-development', year: new Date().getFullYear(), client: '', summary: '', description: '', stack: [], image: '', featured: false, status: 'published' };

    var catOptions = Store.get('services').map(function (s) {
      return '<option value="' + esc(s.id) + '"' + (p.category === s.id ? ' selected' : '') + '>' + esc(s.name) + '</option>';
    }).join('');

    var html =
      '<h3 class="modal-title">' + (isEdit ? 'Edit project' : 'New project') + '</h3>' +
      '<p class="modal-sub">Featured projects get the large card on the public site.</p>' +
      '<form id="pf-form">' +
      '<div class="field"><label for="pf-title">Title <span class="req">*</span></label>' +
      '<input id="pf-title" value="' + esc(p.title) + '" placeholder="Client — What it is">' +
      '<p class="field-error" data-error-for="pf-title"></p></div>' +
      '<div class="form-row">' +
      '<div class="field"><label for="pf-cat">Category</label>' +
      '<select id="pf-cat" class="select-box" style="width:100%">' + catOptions + '</select></div>' +
      '<div class="field"><label for="pf-year">Year</label>' +
      '<input id="pf-year" type="number" min="2000" max="2100" value="' + esc(p.year) + '"></div>' +
      '</div>' +
      '<div class="form-row">' +
      '<div class="field"><label for="pf-client">Client</label>' +
      '<input id="pf-client" value="' + esc(p.client || '') + '" placeholder="Company or individual"></div>' +
      '<div class="field"><label for="pf-stack">Tech stack <small class="hint">comma separated</small></label>' +
      '<input id="pf-stack" value="' + esc((p.stack || []).join(', ')) + '" placeholder="Vanilla JS, Node.js, PostgreSQL"></div>' +
      '</div>' +
      '<div class="field"><label for="pf-summary">Summary <small class="hint">— one line shown on the card</small></label>' +
      '<input id="pf-summary" value="' + esc(p.summary || '') + '" placeholder="What this project delivered"></div>' +
      '<div class="field"><label for="pf-desc">Case study description</label>' +
      '<textarea id="pf-desc" rows="4" placeholder="The story: problem, approach, measurable result">' + esc(p.description || '') + '</textarea></div>' +
      '<div class="field"><label for="pf-image">Image URL <small class="hint">optional — leave blank for generated SVG cover art</small></label>' +
      '<input id="pf-image" value="' + esc(p.image || '') + '" placeholder="https://… or assets/images/…"></div>' +
      '<div class="form-row">' +
      '<div class="field"><label>Status</label>' +
      '<label class="check-row" style="margin-top:8px"><input id="pf-published" type="checkbox"' + ((p.status || 'published') !== 'draft' ? ' checked' : '') + '> Published</label></div>' +
      '<div class="field"><label>Highlight</label>' +
      '<label class="check-row" style="margin-top:8px"><input id="pf-featured" type="checkbox"' + (p.featured ? ' checked' : '') + '> Featured card</label></div>' +
      '</div>' +
      '<div class="form-actions">' +
      '<button type="button" class="btn btn--ghost" data-modal-cancel>Cancel</button>' +
      '<button type="submit" class="btn btn--primary">' + (isEdit ? 'Save changes' : 'Create project') + '</button>' +
      '</div></form>';

    var ref = Components.openModal(html, { label: (isEdit ? 'Edit' : 'New') + ' project' });
    ref.overlay.querySelector('[data-modal-cancel]').addEventListener('click', ref.close);

    var form = ref.overlay.querySelector('#pf-form');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var titleEl = ref.overlay.querySelector('#pf-title');
      var titleField = titleEl.closest('.field');
      titleField.classList.remove('is-invalid');
      if (titleEl.value.trim().length < 3) {
        titleField.classList.add('is-invalid');
        ref.overlay.querySelector('[data-error-for="pf-title"]').textContent = 'Project title is required.';
        return;
      }

      var stack = ref.overlay.querySelector('#pf-stack').value.split(',').map(function (x) { return x.trim(); }).filter(Boolean);
      var category = ref.overlay.querySelector('#pf-cat').value;
      var image = ref.overlay.querySelector('#pf-image').value.trim() || defaultImage(category);

      var item = {
        id: isEdit ? p.id : Store.generateId('portfolio'),
        title: titleEl.value.trim(),
        category: category,
        year: parseInt(ref.overlay.querySelector('#pf-year').value, 10) || new Date().getFullYear(),
        client: ref.overlay.querySelector('#pf-client').value.trim(),
        summary: ref.overlay.querySelector('#pf-summary').value.trim(),
        description: ref.overlay.querySelector('#pf-desc').value.trim(),
        stack: stack,
        image: image,
        featured: ref.overlay.querySelector('#pf-featured').checked,
        status: ref.overlay.querySelector('#pf-published').checked ? 'published' : 'draft'
      };

      Store.upsert('portfolio', item);
      ref.close();
      viewPortfolio();
      toast(isEdit ? 'Project updated.' : 'Project added to the portfolio.', 'success');
    });
  }

  /* ================================================================== */
  /* VIEW — MICROBLOG CRUD                                               */
  /* ================================================================== */
  function viewMicroblog() {
    var posts = Store.get('microblog').slice().sort(function (a, b) {
      return String(b.date).localeCompare(String(a.date));
    });

    var rows = posts.map(function (m) {
      return '<tr>' +
        '<td><div class="t-primary">' + esc(m.title) + '</div>' +
        '<span class="t-sub">' + esc(m.author || '') + '</span></td>' +
        '<td><span class="mini-chip mini-chip--olive">' + esc(m.tag || 'Note') + '</span></td>' +
        '<td class="t-muted">' + fmt(m.date) + '</td>' +
        '<td class="t-muted">' + esc(m.readMinutes || 3) + ' min</td>' +
        '<td>' + ((m.status || 'published') === 'published'
          ? '<span class="mini-chip mini-chip--dark">live</span>'
          : '<span class="mini-chip">draft</span>') + '</td>' +
        '<td class="t-actions">' +
        '<button class="btn-icon" data-edit="' + esc(m.id) + '" title="Edit post" aria-label="Edit ' + esc(m.title) + '">' + ic('edit') + '</button>' +
        '<button class="btn-icon btn-icon--danger" data-del="' + esc(m.id) + '" title="Delete post" aria-label="Delete ' + esc(m.title) + '">' + ic('trash') + '</button>' +
        '</td></tr>';
    }).join('');

    content().innerHTML =
      '<div class="view-intro"><h3>Microblog posts</h3>' +
      '<p>Short studio notes published on the public Microblog section — newest three appear on the page.</p></div>' +
      '<div class="view-toolbar"><div class="spacer"></div>' +
      '<button class="btn btn--primary btn--sm" id="mb-add">' + ic('plus') + ' Write a note</button></div>' +
      '<div class="panel"><div class="table-wrap">' +
      (posts.length ? '<table class="admin-table"><thead><tr><th>Post</th><th>Tag</th><th>Date</th><th>Read</th><th>Status</th><th>Actions</th></tr></thead><tbody>' + rows + '</tbody></table>' : Components.emptyState({
        icon: 'edit', title: 'No posts yet',
        text: 'Publish your first studio note to fill the public blog grid.',
        actionHtml: '<button class="btn btn--primary btn--sm" id="mb-add">' + ic('plus') + ' Write a note</button>'
      })) +
      '</div></div>';

    content().querySelectorAll('[data-edit]').forEach(function (b) {
      b.addEventListener('click', function () { openMicroblogModal(Store.find('microblog', b.getAttribute('data-edit'))); });
    });
    content().querySelectorAll('[data-del]').forEach(function (b) {
      b.addEventListener('click', function () { deleteMicroblog(b.getAttribute('data-del')); });
    });
    var addBtn = content().querySelector('#mb-add');
    if (addBtn) addBtn.addEventListener('click', function () { openMicroblogModal(null); });
  }

  function deleteMicroblog(id) {
    var m = Store.find('microblog', id);
    Components.confirm({
      title: 'Delete this post?',
      message: '“' + (m ? m.title : id) + '” will be removed from the public microblog.',
      confirmLabel: 'Delete post'
    }).then(function (ok) {
      if (!ok) return;
      Store.remove('microblog', id);
      viewMicroblog();
      toast('Post deleted.', 'success');
    });
  }

  function openMicroblogModal(existing) {
    var isEdit = !!existing;
    var m = existing || {
      id: '', title: '', tag: '', author: 'Intechrest Team',
      date: new Date().toISOString().slice(0, 10), readMinutes: 3,
      excerpt: '', content: '', status: 'published'
    };

    var html =
      '<h3 class="modal-title">' + (isEdit ? 'Edit note' : 'New note') + '</h3>' +
      '<p class="modal-sub">Keep it short and practical — 2-4 paragraphs works best.</p>' +
      '<form id="mb-form">' +
      '<div class="field"><label for="mb-title">Title <span class="req">*</span></label>' +
      '<input id="mb-title" value="' + esc(m.title) + '" placeholder="Why we prototype before we code">' +
      '<p class="field-error" data-error-for="mb-title"></p></div>' +
      '<div class="form-row">' +
      '<div class="field"><label for="mb-tag">Tag</label>' +
      '<input id="mb-tag" value="' + esc(m.tag || '') + '" placeholder="Process / Design / IoT…"></div>' +
      '<div class="field"><label for="mb-date">Date</label>' +
      '<input id="mb-date" type="date" value="' + esc(m.date) + '"></div>' +
      '</div>' +
      '<div class="form-row">' +
      '<div class="field"><label for="mb-author">Author</label>' +
      '<input id="mb-author" value="' + esc(m.author || '') + '" placeholder="Name, role"></div>' +
      '<div class="field"><label for="mb-read">Read time (min)</label>' +
      '<input id="mb-read" type="number" min="1" max="30" value="' + esc(m.readMinutes || 3) + '"></div>' +
      '</div>' +
      '<div class="field"><label for="mb-excerpt">Excerpt <small class="hint">— shown on the card</small></label>' +
      '<input id="mb-excerpt" value="' + esc(m.excerpt || '') + '" placeholder="One or two sentences"></div>' +
      '<div class="field"><label for="mb-content">Content <small class="hint">— blank lines create new paragraphs</small></label>' +
      '<textarea id="mb-content" rows="7">' + esc(m.content || '') + '</textarea></div>' +
      '<div class="field"><label>Status</label>' +
      '<label class="check-row" style="margin-top:8px"><input id="mb-published" type="checkbox"' + ((m.status || 'published') !== 'draft' ? ' checked' : '') + '> Published</label></div>' +
      '<div class="form-actions">' +
      '<button type="button" class="btn btn--ghost" data-modal-cancel>Cancel</button>' +
      '<button type="submit" class="btn btn--primary">' + (isEdit ? 'Save changes' : 'Publish note') + '</button>' +
      '</div></form>';

    var ref = Components.openModal(html, { label: (isEdit ? 'Edit' : 'New') + ' note' });
    ref.overlay.querySelector('[data-modal-cancel]').addEventListener('click', ref.close);

    ref.overlay.querySelector('#mb-form').addEventListener('submit', function (e) {
      e.preventDefault();
      var titleEl = ref.overlay.querySelector('#mb-title');
      var titleField = titleEl.closest('.field');
      titleField.classList.remove('is-invalid');
      if (titleEl.value.trim().length < 4) {
        titleField.classList.add('is-invalid');
        ref.overlay.querySelector('[data-error-for="mb-title"]').textContent = 'A title (min. 4 characters) is required.';
        return;
      }

      var item = {
        id: isEdit ? m.id : Store.generateId('microblog'),
        title: titleEl.value.trim(),
        tag: ref.overlay.querySelector('#mb-tag').value.trim() || 'Note',
        author: ref.overlay.querySelector('#mb-author').value.trim() || 'Intechrest Team',
        date: ref.overlay.querySelector('#mb-date').value || new Date().toISOString().slice(0, 10),
        readMinutes: parseInt(ref.overlay.querySelector('#mb-read').value, 10) || 3,
        excerpt: ref.overlay.querySelector('#mb-excerpt').value.trim(),
        content: ref.overlay.querySelector('#mb-content').value,
        status: ref.overlay.querySelector('#mb-published').checked ? 'published' : 'draft'
      };

      Store.upsert('microblog', item);
      ref.close();
      viewMicroblog();
      toast(isEdit ? 'Note updated.' : 'Note published.', 'success');
    });
  }

  /* ================================================================== */
  /* VIEW — BOOKINGS MANAGEMENT                                          */
  /* ================================================================== */
  function filteredBookings() {
    var q = state.bookingSearch.toLowerCase();
    return Store.get('bookings').filter(function (b) {
      if (state.bookingStatus !== 'all' && b.status !== state.bookingStatus) return false;
      if (state.bookingCategory !== 'all' && (b.categories || []).indexOf(state.bookingCategory) < 0) return false;
      if (q) {
        var hay = (b.id + ' ' + b.fullName + ' ' + b.email + ' ' + b.projectName).toLowerCase();
        if (hay.indexOf(q) < 0) return false;
      }
      return true;
    }).sort(function (a, b) { return String(b.createdAt).localeCompare(String(a.createdAt)); });
  }

  function viewBookings() {
    var bookings = filteredBookings();
    var all = Store.get('bookings');

    var statusOptions = ['<option value="all">All statuses</option>'].concat(Store.BOOKING_STATUSES.map(function (s) {
      return '<option value="' + s.value + '"' + (state.bookingStatus === s.value ? ' selected' : '') + '>' + s.label + '</option>';
    })).join('');

    var catOptions = ['<option value="all">All categories</option>'].concat(Store.get('services').map(function (s) {
      return '<option value="' + esc(s.id) + '"' + (state.bookingCategory === s.id ? ' selected' : '') + '>' + esc(s.name) + '</option>';
    })).join('');

    var rows = bookings.map(function (b) {
      var cats = (b.categories || []).map(function (c) {
        return '<span class="mini-chip mini-chip--olive">' + esc(catShort(c)) + '</span>';
      }).join(' ');

      return '<tr>' +
        '<td class="t-mono">' + esc(b.id) + '</td>' +
        '<td><div class="t-primary">' + esc(b.fullName) + '</div>' +
        '<span class="t-sub">' + esc(b.company || b.email) + '</span></td>' +
        '<td class="t-muted">' + esc(b.projectName) + '</td>' +
        '<td>' + cats + '</td>' +
        '<td class="t-muted">' + esc(b.budget || '—') + '</td>' +
        '<td>' + badge(b.status) + '</td>' +
        '<td class="t-muted">' + fmt(b.createdAt) + '</td>' +
        '<td class="t-actions">' +
        '<button class="btn-icon" data-view="' + esc(b.id) + '" title="Open request" aria-label="Open ' + esc(b.id) + '">' + ic('eye') + '</button>' +
        '<button class="btn-icon btn-icon--danger" data-del="' + esc(b.id) + '" title="Delete request" aria-label="Delete ' + esc(b.id) + '">' + ic('trash') + '</button>' +
        '</td></tr>';
    }).join('');

    content().innerHTML =
      '<div class="view-intro"><h3>Booking requests</h3>' +
      '<p>Every project inquiry submitted through the public form. Update the workflow status, keep internal notes, or reach out on WhatsApp.</p></div>' +
      '<div class="view-toolbar">' +
      '<div class="search-box">' + ic('search') + '<input id="bk-search" type="search" placeholder="Search name, email, project or ID…" value="' + esc(state.bookingSearch) + '"></div>' +
      '<select id="bk-status" class="select-box" aria-label="Filter by status">' + statusOptions + '</select>' +
      '<select id="bk-cat" class="select-box" aria-label="Filter by service category">' + catOptions + '</select>' +
      '<div class="spacer"></div>' +
      '<span class="result-count">' + bookings.length + ' of ' + all.length + ' requests</span>' +
      '</div>' +
      '<div class="panel"><div class="table-wrap">' +
      (bookings.length
        ? '<table class="admin-table"><thead><tr><th>Ref ID</th><th>Customer</th><th>Project</th><th>Categories</th><th>Budget</th><th>Status</th><th>Submitted</th><th>Actions</th></tr></thead><tbody>' + rows + '</tbody></table>'
        : Components.emptyState({
          icon: 'inbox',
          title: 'No requests match',
          text: 'Try clearing the search or filters — new bookings appear here automatically after a visitor submits the public form.'
        })) +
      '</div></div>';

    var searchInput = content().querySelector('#bk-search');
    if (searchInput) {
      searchInput.addEventListener('input', Components.debounce(function () {
        state.bookingSearch = searchInput.value;
        viewBookings();
        var el = content().querySelector('#bk-search');
        if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); }
      }, 220));
    }
    var statusSel = content().querySelector('#bk-status');
    if (statusSel) statusSel.addEventListener('change', function () { state.bookingStatus = statusSel.value; viewBookings(); });
    var catSel = content().querySelector('#bk-cat');
    if (catSel) catSel.addEventListener('change', function () { state.bookingCategory = catSel.value; viewBookings(); });

    content().querySelectorAll('[data-view]').forEach(function (b) {
      b.addEventListener('click', function () { openBookingModal(b.getAttribute('data-view')); });
    });
    content().querySelectorAll('[data-del]').forEach(function (b) {
      b.addEventListener('click', function () { deleteBooking(b.getAttribute('data-del')); });
    });
  }

  function catShort(slug) {
    var name = Store.categoryName(slug);
    return name.length > 22 ? name.slice(0, 20) + '…' : name;
  }

  function deleteBooking(id) {
    Components.confirm({
      title: 'Delete this request?',
      message: 'Booking ' + id + ' and its notes will be removed permanently. Customer records stay untouched.',
      confirmLabel: 'Delete request'
    }).then(function (ok) {
      if (!ok) return;
      Store.deleteBooking(id);
      viewBookings();
      updateBookingsBadge();
      toast('Request ' + id + ' deleted.', 'success');
    });
  }

  function openBookingModal(id) {
    var b = Store.find('bookings', id);
    if (!b) { toast('Request not found.', 'error'); return; }

    var statusOptions = Store.BOOKING_STATUSES.map(function (s) {
      return '<option value="' + s.value + '"' + (b.status === s.value ? ' selected' : '') + '>' + s.label + '</option>';
    }).join('');

    var cats = (b.categories || []).map(function (c) { return Store.categoryName(c); }).join(', ');
    var waText = 'Hello ' + b.fullName + ', this is Intechrest Indonesia regarding your project request ' +
      b.id + ' (“' + b.projectName + '”). ';
    var waBtn = Components.waLink(b.whatsapp, waText);

    var html =
      '<h3 class="modal-title">' + esc(b.projectName) + '</h3>' +
      '<p class="modal-sub">Request <span class="t-mono">' + esc(b.id) + '</span> · submitted ' + fmtDT(b.createdAt) + ' · updated ' + fmtDT(b.updatedAt) + '</p>' +
      '<dl class="detail-grid">' +
      '<div><dt>Customer</dt><dd>' + esc(b.fullName) + '</dd></div>' +
      '<div><dt>Company</dt><dd>' + esc(b.company || '—') + '</dd></div>' +
      '<div><dt>Email</dt><dd><a href="mailto:' + esc(b.email) + '">' + esc(b.email) + '</a></dd></div>' +
      '<div><dt>WhatsApp</dt><dd>' + esc(b.whatsapp || '—') + '</dd></div>' +
      '<div><dt>Service categories</dt><dd>' + esc(cats || '—') + '</dd></div>' +
      '<div><dt>Estimated budget</dt><dd>' + esc(b.budget || '—') + '</dd></div>' +
      '<div><dt>Target completion</dt><dd>' + fmt(b.deadline) + '</dd></div>' +
      '<div><dt>Additional notes</dt><dd>' + esc(b.notes || '—') + '</dd></div>' +
      '</dl>' +
      '<div class="detail-notes"><strong>Project description</strong><br>' + esc(b.description || '—') + '</div>' +
      '<form id="bk-form">' +
      '<div class="field"><label for="bk-status-sel">Workflow status</label>' +
      '<select id="bk-status-sel" class="select-box" style="width:100%">' + statusOptions + '</select></div>' +
      '<div class="field"><label for="bk-notes">Internal notes <small class="hint">— never shown to the customer</small></label>' +
      '<textarea id="bk-notes" rows="3" placeholder="Follow-ups, decisions, blockers…">' + esc(b.internalNotes || '') + '</textarea></div>' +
      '<div class="form-actions" style="justify-content:space-between">' +
      '<button type="button" class="btn btn--danger btn--sm" id="bk-del">' + ic('trash') + ' Delete request</button>' +
      '<span style="display:flex;gap:10px">' +
      '<a class="btn btn--whatsapp btn--sm" href="' + esc(waBtn) + '" target="_blank" rel="noopener">' + ic('whatsapp') + ' WhatsApp customer</a>' +
      '<button type="submit" class="btn btn--primary btn--sm">' + ic('check') + ' Save changes</button>' +
      '</span></div>' +
      '</form>';

    var ref = Components.openModal(html, { label: 'Booking ' + b.id });

    ref.overlay.querySelector('#bk-del').addEventListener('click', function () {
      ref.close();
      deleteBooking(id);
    });

    ref.overlay.querySelector('#bk-form').addEventListener('submit', function (e) {
      e.preventDefault();
      var status = ref.overlay.querySelector('#bk-status-sel').value;
      var notes = ref.overlay.querySelector('#bk-notes').value;
      Store.updateBooking(id, { status: status, internalNotes: notes });
      ref.close();
      viewBookings();
      updateBookingsBadge();
      toast('Request ' + id + ' updated — status: ' + Store.statusMeta(status).label + '.', 'success');
    });
  }

  /* ================================================================== */
  /* VIEW — CUSTOMERS                                                    */
  /* ================================================================== */
  function viewCustomers() {
    var q = state.customerSearch.toLowerCase();
    var customers = Store.get('customers').filter(function (c) {
      if (!q) return true;
      return (c.name + ' ' + (c.company || '') + ' ' + c.email).toLowerCase().indexOf(q) >= 0;
    }).sort(function (a, b) { return String(b.lastActivity || '').localeCompare(String(a.lastActivity || '')); });

    var rows = customers.map(function (c) {
      var waHref = c.whatsapp ? Components.waLink(c.whatsapp, 'Hello ' + c.name + ', this is Intechrest Indonesia following up on your project inquiry.') : '';
      return '<tr>' +
        '<td><div class="t-primary">' + esc(c.name) + '</div><span class="t-sub">' + esc(c.company || 'Individual') + '</span></td>' +
        '<td class="t-muted">' + esc(c.email || '—') + '</td>' +
        '<td class="t-muted">' + esc(c.whatsapp || '—') + '</td>' +
        '<td><span class="mini-chip mini-chip--terra">' + esc(c.requests || 1) + ' request' + ((c.requests || 1) > 1 ? 's' : '') + '</span></td>' +
        '<td class="t-muted">' + fmt(c.lastActivity) + '</td>' +
        '<td class="t-actions">' +
        (c.whatsapp ? '<a class="btn-icon" href="' + esc(waHref) + '" target="_blank" rel="noopener" title="WhatsApp ' + esc(c.name) + '" aria-label="WhatsApp ' + esc(c.name) + '">' + ic('whatsapp') + '</a>' : '') +
        (c.email ? '<a class="btn-icon" href="mailto:' + esc(c.email) + '" title="Email ' + esc(c.name) + '" aria-label="Email ' + esc(c.name) + '">' + ic('mail') + '</a>' : '') +
        '</td></tr>';
    }).join('');

    content().innerHTML =
      '<div class="view-intro"><h3>Customers</h3>' +
      '<p>Collected automatically from booking requests — no manual entry needed. “Sync” rebuilds the list from all bookings in storage.</p></div>' +
      '<div class="view-toolbar">' +
      '<div class="search-box">' + ic('search') + '<input id="cu-search" type="search" placeholder="Search name, company or email…" value="' + esc(state.customerSearch) + '"></div>' +
      '<div class="spacer"></div>' +
      '<button class="btn btn--outline btn--sm" id="cu-sync">' + ic('refresh') + ' Sync from bookings</button>' +
      '</div>' +
      '<div class="panel"><div class="table-wrap">' +
      (customers.length
        ? '<table class="admin-table"><thead><tr><th>Customer</th><th>Email</th><th>WhatsApp</th><th>Requests</th><th>Last activity</th><th>Contact</th></tr></thead><tbody>' + rows + '</tbody></table>'
        : Components.emptyState({
          icon: 'users', title: 'No customers yet',
          text: 'Customers appear here automatically once booking requests come in.'
        })) +
      '</div></div>';

    var searchInput = content().querySelector('#cu-search');
    if (searchInput) {
      searchInput.addEventListener('input', Components.debounce(function () {
        state.customerSearch = searchInput.value;
        viewCustomers();
        var el = content().querySelector('#cu-search');
        if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); }
      }, 220));
    }
    var syncBtn = content().querySelector('#cu-sync');
    if (syncBtn) {
      syncBtn.addEventListener('click', function () {
        Store.rebuildCustomers();
        viewCustomers();
        toast('Customers rebuilt from ' + Store.get('bookings').length + ' bookings.', 'success');
      });
    }
  }

  /* ================================================================== */
  /* VIEW — DATA & STORAGE                                               */
  /* ================================================================== */
  function viewData() {
    var usage = Store.storageUsage();
    var bookings = Store.get('bookings').length;

    content().innerHTML =
      '<div class="view-intro"><h3>Data & storage</h3>' +
      '<p>This demo persists everything in your browser\u2019s localStorage — refresh-proof, but confined to this browser and device.</p></div>' +
      '<div class="panel"><div class="panel-head"><div><h3>Current snapshot</h3><p>Live counts & approximate storage footprint</p></div></div>' +
      '<div class="panel-body">' +
      '<div class="data-usage">' + ic('database') + '<span>Using <strong>' + usage.kb + '</strong> of localStorage across ' +
      Store.get('services').length + ' services · ' + Store.get('portfolio').length + ' projects · ' +
      Store.get('microblog').length + ' posts · ' + bookings + ' bookings · ' + Store.get('customers').length + ' customers</span></div>' +
      '<div class="form-actions" style="justify-content:flex-start;margin-top:14px">' +
      '<button class="btn btn--outline btn--sm" id="data-export">' + ic('download') + ' Export data (JSON)</button>' +
      '<label class="btn btn--outline btn--sm" for="data-import" style="cursor:pointer">' + ic('upload') + ' Import data</label>' +
      '<input type="file" id="data-import" accept="application/json,.json" hidden>' +
      '<button class="btn btn--outline btn--sm" id="data-reseed">' + ic('refresh') + ' Reset demo data</button>' +
      '</div></div></div>' +
      '<div class="danger-zone">' +
      '<h3>Danger zone</h3>' +
      '<p>Clears every Intechrest collection from this browser — services, portfolio, posts, bookings, customers and the session. There is no undo.</p>' +
      '<div class="form-actions"><button class="btn btn--danger btn--sm" id="data-clear">' + ic('trash') + ' Clear all data</button></div>' +
      '</div>' +
      '<div class="panel" style="margin-top:22px"><div class="panel-head"><div><h3>Why localStorage is demo-only</h3><p>Limitations you accept in this demo</p></div></div>' +
      '<div class="panel-body" style="font-size:.84rem;color:var(--ink-60)">' +
      '<ul style="display:grid;gap:8px;margin:0;padding-left:18px;list-style:disc">' +
      '<li>Data is per-browser and per-device — nothing reaches a server or other visitors.</li>' +
      '<li>Clearing browser data / private mode wipes everything with no backup.</li>' +
      '<li>Any user can read or edit the data with dev tools — no privacy, no integrity.</li>' +
      '<li>Approx. 5 MB quota — fine for this demo, not for real workloads.</li>' +
      '</ul></div></div>';

    content().querySelector('#data-export').addEventListener('click', function () {
      var blob = new Blob([JSON.stringify(Store.exportData(), null, 2)], { type: 'application/json' });
      var a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'intechrest-data-' + new Date().toISOString().slice(0, 10) + '.json';
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(function () { URL.revokeObjectURL(a.href); }, 1500);
      toast('Data exported as JSON.', 'success');
    });

    var importInput = content().querySelector('#data-import');
    if (importInput) {
      importInput.addEventListener('change', function () {
        var file = importInput.files && importInput.files[0];
        if (!file) return;
        var reader = new FileReader();
        reader.onload = function () {
          var json;
          try { json = JSON.parse(reader.result); } catch (e) { json = null; }
          if (!json) { toast('Invalid JSON file.', 'error'); return; }
          Components.confirm({
            title: 'Import this data?',
            message: 'Collections found in the file replace what is currently stored in this browser. This cannot be undone.',
            confirmLabel: 'Import & replace',
            danger: true
          }).then(function (ok) {
            if (!ok) return;
            var res = Store.importData(json);
            if (res.ok) {
              toast('Imported: ' + res.applied.join(', ') + '.', 'success');
              viewData();
              updateBookingsBadge();
            } else {
              toast(res.error || 'Import failed.', 'error');
            }
          });
        };
        reader.readAsText(file);
        importInput.value = '';
      });
    }

    content().querySelector('#data-reseed').addEventListener('click', function () {
      Components.confirm({
        title: 'Reset demo data?',
        message: 'Restores the original seeded content and demo bookings, replacing current edits in this browser.',
        confirmLabel: 'Reset data',
        danger: false
      }).then(function (ok) {
        if (!ok) return;
        Store.resetDemoData();
        toast('Demo data restored to seed values.', 'success');
        viewData();
        updateBookingsBadge();
      });
    });

    content().querySelector('#data-clear').addEventListener('click', function () {
      Components.confirm({
        title: 'Clear ALL data?',
        message: 'Deletes every Intechrest collection AND logs you out. The site continues running with empty states.',
        confirmLabel: 'Erase everything',
        danger: true
      }).then(function (ok) {
        if (!ok) return;
        Store.clearAllData();
        Store.init();
        toast('All data cleared. Seeded fresh (empty-ready) state.', 'info');
        showLogin();
      });
    });
  }

  /* ================================================================== */
  /* BOOT                                                                */
  /* ================================================================== */
  function boot() {
    try { Store.init(); } catch (e) { console.error('[admin] Store init failed', e); }

    initLogin();
    initShell();

    if (Store.session.isAuthed()) {
      showShell();
      switchView('dashboard');
    } else {
      showLogin();
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
