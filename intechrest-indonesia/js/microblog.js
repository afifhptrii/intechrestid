/* ==========================================================================
   Intechrest Indonesia — microblog.js
   Renders the latest microblog posts and a read-more modal.
   ========================================================================== */
(function () {
  'use strict';

  function esc(s) { return window.Components ? Components.escapeHtml(s) : String(s); }
  function ic(name) { return window.Components ? Components.icon(name) : ''; }
  function fmt(iso) { return window.Components ? Components.fmtDate(iso) : iso; }

  function renderCard(post) {
    return '<article class="blog-card" data-post-id="' + esc(post.id) + '" role="button" tabindex="0" ' +
      'aria-label="Read post: ' + esc(post.title) + '">' +
      '<div class="blog-meta"><span class="blog-tag">' + esc(post.tag || 'Note') + '</span>' +
      '<span>' + fmt(post.date) + '</span><span>· ' + esc(post.readMinutes || 3) + ' min read</span></div>' +
      '<h3 class="blog-title" style="font-family:var(--font-display)">' + esc(post.title) + '</h3>' +
      '<p class="blog-excerpt">' + esc(post.excerpt || '') + '</p>' +
      '<div class="blog-foot"><span>' + esc(post.author || 'Intechrest Team') + '</span>' +
      '<span class="blog-read">Read note ' + ic('arrow-right') + '</span></div>' +
      '</article>';
  }

  function openDetail(post) {
    var paragraphs = String(post.content || post.excerpt || '').split(/\n+/).map(function (p) {
      return '<p class="modal-text">' + esc(p) + '</p>';
    }).join('');

    var html =
      '<p class="modal-eyebrow">' + esc(post.tag || 'Note') + ' · ' + fmt(post.date) + ' · ' +
      esc(post.readMinutes || 3) + ' min read</p>' +
      '<h3 class="modal-title">' + esc(post.title) + '</h3>' +
      '<p style="font-size:.82rem;color:var(--ink-60);margin:-4px 0 16px">By ' + esc(post.author || 'Intechrest Team') + '</p>' +
      paragraphs +
      '<div class="modal-cta"><a href="#booking" class="btn btn--outline" data-modal-close>Start a project instead</a></div>';

    var ref = Components.openModal(html, { label: post.title });
    var cta = ref.overlay.querySelector('[data-modal-close]');
    if (cta) cta.addEventListener('click', function () { ref.close(); });
  }

  window.Microblog = {
    render: function () {
      var grid = document.getElementById('blog-grid');
      if (!grid) return;

      var posts = (window.Store ? Store.get('microblog') : []).filter(function (p) {
        return (p.status || 'published') === 'published';
      }).sort(function (a, b) { return String(b.date).localeCompare(String(a.date)); }).slice(0, 3);

      if (!posts.length) {
        grid.innerHTML = Components.emptyState({
          icon: 'edit',
          title: 'No posts yet',
          text: 'Studio notes are on the way — manage them from the admin panel.'
        });
        return;
      }

      grid.innerHTML = posts.map(renderCard).join('');

      Array.prototype.forEach.call(grid.querySelectorAll('.blog-card'), function (card) {
        var id = card.getAttribute('data-post-id');
        var post = posts.filter(function (p) { return p.id === id; })[0];
        if (!post) return;
        var activate = function () { openDetail(post); };
        card.addEventListener('click', activate);
        card.addEventListener('keydown', function (e) {
          if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); activate(); }
        });
      });
    }
  };
})();
