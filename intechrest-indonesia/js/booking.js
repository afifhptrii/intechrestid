/* ==========================================================================
   Intechrest Indonesia — booking.js
   Core feature: service booking / project inquiry form.
   - 10 fields with inline validation
   - multi-select service categories
   - unique booking reference ID
   - persists to localStorage (demo)
   - confirmation panel with WhatsApp follow-up link
   ========================================================================== */
(function () {
  'use strict';

  var WA_NUMBER = '6281234567890'; /* studio demo WhatsApp line */

  function esc(s) { return Components.escapeHtml(s); }

  /* ------------------------------------------------------------------ */
  /* Build category chips + budget options + date limits                  */
  /* ------------------------------------------------------------------ */
  function buildFields() {
    var host = document.getElementById('bf-category-options');
    if (host && window.Store) {
      var services = Store.get('services').slice()
        .sort(function (a, b) { return (a.order || 0) - (b.order || 0); });
      host.innerHTML = services.map(function (s) {
        var inputId = 'cat-' + s.id;
        return '<span class="chip-option"><input type="checkbox" id="' + inputId + '" name="categories" value="' +
          esc(s.id) + '"><label for="' + inputId + '">' + esc(s.name) + '</label></span>';
      }).join('');
    }

    var budget = document.getElementById('bf-budget');
    if (budget && window.Store) {
      Store.BUDGET_OPTIONS.forEach(function (o) {
        var opt = document.createElement('option');
        opt.value = o;
        opt.textContent = o;
        budget.appendChild(opt);
      });
    }

    var dateInput = document.getElementById('bf-date');
    if (dateInput) {
      var today = new Date();
      var iso = today.getFullYear() + '-' + String(today.getMonth() + 1).padStart(2, '0') + '-' +
        String(today.getDate()).padStart(2, '0');
      dateInput.min = iso;
    }
  }

  /* ------------------------------------------------------------------ */
  /* Validation                                                           */
  /* ------------------------------------------------------------------ */
  function setError(inputId, message) {
    var input = document.getElementById(inputId);
    if (!input) return;
    var field = input.closest('.field') || input.closest('.chip-group') && input.closest('.field');
    var err = document.querySelector('[data-error-for="' + inputId + '"]');
    if (field) field.classList.add('is-invalid');
    if (err) {
      err.textContent = message;
      err.classList.add('is-visible');
    } else if (field) {
      field.querySelector('.field-error').textContent = message;
    }
  }

  function clearError(inputId) {
    var input = document.getElementById(inputId);
    var field = input ? input.closest('.field') : null;
    if (field) field.classList.remove('is-invalid');
    var err = document.querySelector('[data-error-for="' + inputId + '"]');
    if (err) err.classList.remove('is-visible');
  }

  function clearCategoriesError() {
    var err = document.getElementById('bf-categories-error');
    if (err) {
      err.textContent = '';
      err.classList.remove('is-visible');
    }
  }

  function validate(data) {
    var valid = true;
    var firstBad = null;

    function fail(id, msg) {
      setError(id, msg);
      if (!firstBad) firstBad = document.getElementById(id);
      valid = false;
    }

    if (!data.fullName || data.fullName.trim().length < 3) fail('bf-name', 'Please enter your full name (min. 3 characters).');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email || '')) fail('bf-email', 'Please enter a valid email address.');
    if (!data.whatsapp || data.whatsapp.replace(/[^0-9]/g, '').length < 9) {
      fail('bf-wa', 'Enter a valid WhatsApp number, e.g. +62 812-3456-7890.');
    }
    if (!data.categories.length) {
      var err = document.getElementById('bf-categories-error');
      if (err) {
        err.textContent = 'Select at least one service category.';
        err.classList.add('is-visible');
      }
      valid = false;
      firstBad = firstBad || document.getElementById('bf-category-options');
    } else {
      clearCategoriesError();
    }
    if (!data.projectName || data.projectName.trim().length < 3) fail('bf-project', 'Give your project a name (min. 3 characters).');
    if (!data.description || data.description.trim().length < 20) fail('bf-desc', 'Describe the project in at least 20 characters.');
    if (!data.budget) fail('bf-budget', 'Select an estimated budget range.');
    if (!data.deadline) {
      fail('bf-date', 'Select an expected completion date.');
    } else {
      var picked = new Date(data.deadline + 'T23:59:59');
      var today = new Date();
      today.setHours(0, 0, 0, 0);
      if (picked < today) fail('bf-date', 'The completion date cannot be in the past.');
    }

    if (firstBad) firstBad.focus();
    return valid;
  }

  /* ------------------------------------------------------------------ */
  /* Submit + confirmation                                               */
  /* ------------------------------------------------------------------ */
  function collect() {
    var categories = Array.prototype.slice.call(
      document.querySelectorAll('#bf-category-options input:checked')
    ).map(function (i) { return i.value; });

    return {
      fullName: document.getElementById('bf-name').value,
      email: document.getElementById('bf-email').value,
      whatsapp: document.getElementById('bf-wa').value,
      company: document.getElementById('bf-company').value,
      categories: categories,
      projectName: document.getElementById('bf-project').value,
      description: document.getElementById('bf-desc').value,
      budget: document.getElementById('bf-budget').value,
      deadline: document.getElementById('bf-date').value,
      notes: document.getElementById('bf-notes').value
    };
  }

  function showConfirmation(booking) {
    var form = document.getElementById('booking-form');
    var panel = document.getElementById('booking-confirmation');
    if (!form || !panel) return;

    document.getElementById('bc-ref').textContent = booking.id;

    var catNames = booking.categories.map(function (c) { return Store.categoryName(c); }).join(', ');
    var rows = [
      ['Full name', booking.fullName],
      ['Email', booking.email],
      ['WhatsApp', booking.whatsapp],
      ['Company', booking.company || '—'],
      ['Service categories', catNames],
      ['Project', booking.projectName],
      ['Budget', booking.budget],
      ['Target completion', Components.fmtDate(booking.deadline)]
    ];
    document.getElementById('bc-details').innerHTML = rows.map(function (r) {
      return '<div><dt>' + esc(r[0]) + '</dt><dd>' + esc(r[1]) + '</dd></div>';
    }).join('');

    var waText = 'Hello Intechrest Indonesia, I just submitted a project request (' + booking.id +
      ') for "' + booking.projectName + '". Looking forward to discussing it.';
    var waBtn = document.getElementById('bc-wa');
    waBtn.href = Components.waLink(WA_NUMBER, waText);

    form.hidden = true;
    panel.hidden = false;
    panel.focus();
    panel.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  function bind() {
    var form = document.getElementById('booking-form');
    if (!form) return;

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var data = collect();

      if (!validate(data)) {
        Components.toast('Please fix the highlighted fields.', 'warning');
        return;
      }

      try {
        var booking = Store.addBooking(data);
        showConfirmation(booking);
        Components.toast('Request ' + booking.id + ' submitted successfully.', 'success');
      } catch (err) {
        console.error('[booking] failed', err);
        Components.toast('Something went wrong while saving your request. Please try again.', 'error');
      }
    });

    /* live clearing of errors */
    ['bf-name', 'bf-email', 'bf-wa', 'bf-company', 'bf-project', 'bf-desc', 'bf-budget', 'bf-date']
      .forEach(function (id) {
        var el = document.getElementById(id);
        if (!el) return;
        el.addEventListener('input', function () { clearError(id); });
        el.addEventListener('change', function () { clearError(id); });
      });

    var catHost = document.getElementById('bf-category-options');
    if (catHost) {
      catHost.addEventListener('change', clearCategoriesError);
    }

    /* reset should also clear error states */
    form.addEventListener('reset', function () {
      setTimeout(function () {
        Array.prototype.forEach.call(document.querySelectorAll('.field.is-invalid'), function (f) {
          f.classList.remove('is-invalid');
        });
        Array.prototype.forEach.call(document.querySelectorAll('.field-error'), function (e) {
          e.classList.remove('is-visible');
        });
      }, 0);
    });

    var again = document.getElementById('bc-again');
    if (again) {
      again.addEventListener('click', function () {
        var panel = document.getElementById('booking-confirmation');
        var formEl = document.getElementById('booking-form');
        panel.hidden = true;
        formEl.hidden = false;
        formEl.reset();
        formEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
        var nameInput = document.getElementById('bf-name');
        if (nameInput) nameInput.focus();
      });
    }
  }

  window.Booking = {
    init: function () {
      buildFields();
      bind();
    }
  };
})();
