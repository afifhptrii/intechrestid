/* ==========================================================================
   Intechrest Indonesia — components.js
   Shared UI primitives: icons, toasts, modals, confirm dialogs, badges,
   formatting + small helpers. Used by both the public site and the admin.
   ========================================================================== */
(function () {
  'use strict';

  /* ------------------------------------------------------------------ */
  /* Inline SVG icon set (24x24, stroke-based)                            */
  /* ------------------------------------------------------------------ */
  var ICON_PATHS = {
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a15 15 0 0 1 0 18M12 3a15 15 0 0 0 0 18"/>',
    smartphone: '<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18.5h2"/>',
    monitor: '<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M9 21h6M12 17v4"/>',
    pen: '<path d="M12 19l7-7a2.1 2.1 0 0 0-3-3l-8.5 8.5L5 21l1-6 8.5-8.5"/><path d="M14 6l4 4"/>',
    shield: '<path d="M12 3l7.5 3v5.5c0 4.5-3.2 8-7.5 9.5C7.7 19.5 4.5 16 4.5 11.5V6z"/><path d="M9 11.5l2 2 4-4"/>',
    chip: '<rect x="6" y="6" width="12" height="12" rx="2"/><rect x="10" y="10" width="4" height="4"/><path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4"/>',
    check: '<path d="M4 12.5l5 5L20 6.5"/>',
    'arrow-right': '<path d="M4 12h15"/><path d="M13 6l6 6-6 6"/>',
    'arrow-up-right': '<path d="M7 17L17 7M9 7h8v8"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    x: '<path d="M6 6l12 12M18 6L6 18"/>',
    star: '<path d="M12 3.5l2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8L3.6 9.6l5.8-.8z"/>',
    quote: '<path d="M10 8.5c-3.5 0-6.5 2.7-6.5 7v.5c1.2-1 2.7-1.6 4-1.6 2 0 3.5 1.1 3.5 3.3 0 1.9-1.5 3.3-3.5 3.3"/><path d="M20 8.5c-3.5 0-6.5 2.7-6.5 7v.5c1.2-1 2.7-1.6 4-1.6 2 0 3.5 1.1 3.5 3.3 0 1.9-1.5 3.3-3.5 3.3"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3.5 7l8.5 6 8.5-6"/>',
    phone: '<path d="M5 4h3.5l1.5 4-2.5 1.5a12 12 0 0 0 6 6L15 12.5l4 1.5v3.5a2 2 0 0 1-2 2A15 15 0 0 1 3.5 6 2 2 0 0 1 5 4z"/>',
    'map-pin': '<path d="M12 21s-7-6-7-11a7 7 0 0 1 14 0c0 5-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>',
    send: '<path d="M21 3L10.5 13.5M21 3l-7 18-3.5-7.5L3 10z"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="M16.5 16.5L21 21"/>',
    edit: '<path d="M4 20h4L19.5 8.5a2.1 2.1 0 0 0-3-3L5 17z"/><path d="M13.5 6.5l3 3"/>',
    trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/><path d="M10 11v5M14 11v5"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    eye: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>',
    'eye-off': '<path d="M4 8.5C2.9 9.9 2.5 11 2.5 12c0 0 3.5 6.5 9.5 6.5 1.6 0 3-.4 4.2-1M9.5 5.9A9.5 9.5 0 0 1 12 5.5c6 0 9.5 6.5 9.5 6.5a14 14 0 0 1-2.5 3.2"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/><path d="M3.5 3.5l17 17"/>',
    logout: '<path d="M9 21H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3M16 17l5-5-5-5M21 12H9"/>',
    grid: '<rect x="3.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.5"/>',
    box: '<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z"/><path d="M12 12l8-4.5M12 12L4 7.5M12 12v9"/>',
    users: '<circle cx="9" cy="8.5" r="3.5"/><path d="M2.5 20c.8-3.5 3.4-5.5 6.5-5.5s5.7 2 6.5 5.5"/><path d="M16 5.5a3.5 3.5 0 0 1 0 6.5M17.5 14.7c2.2.6 3.7 2.4 4.3 5"/>',
    database: '<ellipse cx="12" cy="5.5" rx="8" ry="3"/><path d="M4 5.5v13c0 1.7 3.6 3 8 3s8-1.3 8-3v-13M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>',
    whatsapp: '<path d="M12 3.5a8.5 8.5 0 0 0-7.3 12.8L3.5 20.5l4.4-1.1A8.5 8.5 0 1 0 12 3.5z"/><path d="M9 9.5c0 3 2.5 5.5 5.5 5.5l1-1.4-1.9-1-.9.7c-1-.5-1.9-1.4-2.4-2.4l.7-.9-1-1.9z"/>',
    calendar: '<rect x="3.5" y="5" width="17" height="16" rx="2"/><path d="M3.5 10h17M8 2.5v5M16 2.5v5"/>',
    filter: '<path d="M4 5h16l-6 7.5V19l-4 2v-8.5z"/>',
    download: '<path d="M12 4v11M7.5 11.5L12 16l4.5-4.5M4 20h16"/>',
    upload: '<path d="M12 16V5M7.5 9.5L12 5l4.5 4.5M4 20h16"/>',
    refresh: '<path d="M20 8.5A8.5 8.5 0 0 0 5.5 7L4 8.5"/><path d="M4 4v4.5h4.5"/><path d="M4 15.5A8.5 8.5 0 0 0 18.5 17l1.5-1.5"/><path d="M20 20v-4.5h-4.5"/>',
    'chevron-down': '<path d="M6 9.5l6 6 6-6"/>',
    external: '<path d="M14 4h6v6"/><path d="M20 4L10 14"/><path d="M20 14v4a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h4"/>',
    alert: '<path d="M12 3.5L2.5 20h19z"/><path d="M12 9.5v4.5M12 17.2v.3"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.3"/>',
    'check-circle': '<circle cx="12" cy="12" r="9"/><path d="M8 12.5l2.7 2.7L16.5 9"/>',
    layers: '<path d="M12 3l9 5-9 5-9-5z"/><path d="M3 12.5L12 17.5l9-5M3 16.5L12 21.5l9-5"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4.5 20.5c1.3-3.4 4.1-5 7.5-5s6.2 1.6 7.5 5"/>',
    'message-circle': '<path d="M21 11.5a8.5 8.5 0 0 1-12.4 7.5L3.5 20.5l1.6-5A8.5 8.5 0 1 1 21 11.5z"/>',
    briefcase: '<rect x="3" y="7.5" width="18" height="13" rx="2"/><path d="M9 7.5V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2.5M3 12.5h18"/>',
    inbox: '<path d="M3.5 13.5L6 5h12l2.5 8.5v5a2 2 0 0 1-2 2h-14a2 2 0 0 1-2-2z"/><path d="M3.5 13.5H9l1.5 2.5h3L15 13.5h5.5"/>'
  };

  function icon(name, cls) {
    var paths = ICON_PATHS[name] || ICON_PATHS.info;
    return '<svg class="ic ' + (cls || '') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" ' +
      'stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + paths + '</svg>';
  }

  /* ------------------------------------------------------------------ */
  /* Escape user content before injecting into innerHTML                   */
  /* ------------------------------------------------------------------ */
  function escapeHtml(value) {
    return String(value === null || value === undefined ? '' : value)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#039;');
  }

  /* ------------------------------------------------------------------ */
  /* Toasts                                                              */
  /* ------------------------------------------------------------------ */
  var TOAST_ICONS = { success: 'check-circle', error: 'alert', warning: 'alert', info: 'info' };

  function toast(message, type) {
    type = type || 'success';
    var host = document.getElementById('toast-container');
    if (!host) { console.log('[toast:' + type + ']', message); return; }
    var el = document.createElement('div');
    el.className = 'toast toast--' + type;
    el.setAttribute('role', 'status');
    el.innerHTML = icon(TOAST_ICONS[type] || 'info') + '<span>' + escapeHtml(message) + '</span>';
    host.appendChild(el);
    requestAnimationFrame(function () { el.classList.add('toast--in'); });
    setTimeout(function () {
      el.classList.remove('toast--in');
      setTimeout(function () { el.remove(); }, 380);
    }, 3600);
  }

  /* ------------------------------------------------------------------ */
  /* Modals                                                              */
  /* ------------------------------------------------------------------ */
  var _lastFocus = null;

  function openModal(innerHtml, options) {
    options = options || {};
    _lastFocus = document.activeElement;
    var overlay = document.createElement('div');
    overlay.className = 'modal-overlay' + (options.className ? ' ' + options.className : '');
    overlay.innerHTML =
      '<div class="modal-card" role="dialog" aria-modal="true">' +
      (options.label ? ' aria-label="' + escapeHtml(options.label) + '"' : '') +
      '<button class="modal-close" type="button" aria-label="Close dialog">' + icon('x') + '</button>' +
      '<div class="modal-body">' + innerHtml + '</div>' +
      '</div>';
    var root = document.getElementById('modal-root');
    if (!root) { alertModalFallback(); return { overlay: overlay, close: function () {} }; }
    root.appendChild(overlay);
    document.body.classList.add('no-scroll');
    var closeFn = function () {
      overlay.remove();
      document.body.classList.remove('no-scroll');
      if (_lastFocus && _lastFocus.focus) _lastFocus.focus();
    };
    overlay.addEventListener('click', function (e) {
      if (e.target === overlay && options.dismissable !== false) closeFn();
    });
    var btn = overlay.querySelector('.modal-close');
    if (btn) btn.addEventListener('click', closeFn);
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && document.body.contains(overlay)) {
        closeFn();
      }
    });
    return { overlay: overlay, close: closeFn, card: overlay.querySelector('.modal-card') };
  }

  function alertModalFallback() {
    /* extremely defensive fallback — should never happen (modal-root missing) */
  }

  /* ------------------------------------------------------------------ */
  /* Confirm dialog -> Promise<boolean>                                   */
  /* ------------------------------------------------------------------ */
  function confirm(opts) {
    opts = opts || {};
    return new Promise(function (resolve) {
      var html =
        '<div class="confirm-box">' +
        '<div class="confirm-icon ' + (opts.danger === false ? '' : 'confirm-icon--danger') + '">' +
        icon(opts.icon || (opts.danger === false ? 'info' : 'alert')) + '</div>' +
        '<h3 class="confirm-title">' + escapeHtml(opts.title || 'Are you sure?') + '</h3>' +
        '<p class="confirm-text">' + escapeHtml(opts.message || 'This action cannot be undone.') + '</p>' +
        '<div class="confirm-actions">' +
        '<button type="button" class="btn btn--ghost" data-confirm="cancel">' + escapeHtml(opts.cancelLabel || 'Cancel') + '</button>' +
        '<button type="button" class="btn ' + (opts.danger === false ? 'btn--dark' : 'btn--danger') + '" data-confirm="ok">' +
        escapeHtml(opts.confirmLabel || 'Delete') + '</button>' +
        '</div></div>';
      var ref = openModal(html, { label: opts.title || 'Confirmation', className: 'modal--confirm' });
      var okBtn = ref.overlay.querySelector('[data-confirm="ok"]');
      var cancelBtn = ref.overlay.querySelector('[data-confirm="cancel"]');
      var done = false;
      var finish = function (val) {
        if (done) return;
        done = true;
        ref.close();
        resolve(val);
      };
      okBtn.addEventListener('click', function () { finish(true); });
      cancelBtn.addEventListener('click', function () { finish(false); });
      if (okBtn) okBtn.focus();
    });
  }

  /* ------------------------------------------------------------------ */
  /* Status badge                                                         */
  /* ------------------------------------------------------------------ */
  function statusBadge(value) {
    var meta = window.Store ? Store.statusMeta(value) : { label: value, color: '#4E9BD1' };
    var safe = escapeHtml(meta.label);
    return '<span class="status-badge" style="--badge:#' + stripHash(meta.color) + '">' +
      '<span class="status-dot"></span>' + safe + '</span>';
  }

  function stripHash(hex) {
    return String(hex || '4E9BD1').replace('#', '');
  }

  /* ------------------------------------------------------------------ */
  /* Formatting + misc helpers                                            */
  /* ------------------------------------------------------------------ */
  var MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  function pad2(n) { return String(n).padStart(2, '0'); }

  function fmtDate(iso) {
    if (!iso) return '—';
    var d = new Date(iso);
    if (isNaN(d.getTime())) return '—';
    return d.getDate() + ' ' + MONTHS[d.getMonth()] + ' ' + d.getFullYear();
  }

  function fmtDateTime(iso) {
    if (!iso) return '—';
    var d = new Date(iso);
    if (isNaN(d.getTime())) return '—';
    return pad2(d.getHours()) + ':' + pad2(d.getMinutes()) + ', ' + fmtDate(iso);
  }

  function timeAgo(iso) {
    if (!iso) return '—';
    var d = new Date(iso);
    if (isNaN(d.getTime())) return '—';
    var diff = Math.floor((Date.now() - d.getTime()) / 1000);
    if (diff < 60) return 'just now';
    if (diff < 3600) return Math.floor(diff / 60) + ' min ago';
    if (diff < 86400) return Math.floor(diff / 3600) + ' hr ago';
    if (diff < 604800) return Math.floor(diff / 86400) + ' d ago';
    return fmtDate(iso);
  }

  function debounce(fn, wait) {
    var t;
    return function () {
      var args = arguments, ctx = this;
      clearTimeout(t);
      t = setTimeout(function () { fn.apply(ctx, args); }, wait || 250);
    };
  }

  function waLink(number, text) {
    var digits = String(number || '').replace(/[^0-9]/g, '');
    if (digits.startsWith('0')) digits = '62' + digits.slice(1);
    var base = 'https://wa.me/' + digits;
    return text ? base + '?text=' + encodeURIComponent(text) : base;
  }

  function initials(name) {
    var parts = String(name || '?').trim().split(/\s+/);
    var a = (parts[0] || '?').charAt(0).toUpperCase();
    var b = parts.length > 1 ? parts[parts.length - 1].charAt(0).toUpperCase() : '';
    return a + b;
  }

  function emptyState(opts) {
    return '<div class="empty-state">' +
      '<div class="empty-state__icon">' + icon(opts.icon || 'inbox') + '</div>' +
      '<h3>' + escapeHtml(opts.title || 'Nothing here yet') + '</h3>' +
      '<p>' + escapeHtml(opts.text || 'Data will appear here once it is created.') + '</p>' +
      (opts.actionHtml || '') +
      '</div>';
  }

  /* ------------------------------------------------------------------ */
  window.Components = {
    icon: icon,
    icons: ICON_PATHS,
    escapeHtml: escapeHtml,
    toast: toast,
    openModal: openModal,
    confirm: confirm,
    statusBadge: statusBadge,
    fmtDate: fmtDate,
    fmtDateTime: fmtDateTime,
    timeAgo: timeAgo,
    debounce: debounce,
    waLink: waLink,
    initials: initials,
    emptyState: emptyState
  };
})();
