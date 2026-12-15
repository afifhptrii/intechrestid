/* ==========================================================================
   Intechrest Indonesia — animations.js
   1. Three.js hero scene (WebGL renderer; graceful fallback when the CDN
      is unavailable or WebGL fails). Respects prefers-reduced-motion.
   2. Scroll-reveal + count-up animations (IntersectionObserver).
   ========================================================================== */
(function () {
  'use strict';

  var REDUCED = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ------------------------------------------------------------------ */
  /* Three.js hero visual                                                 */
  /* ------------------------------------------------------------------ */
  function initHero3D() {
    var wrap = document.getElementById('hero-visual');
    var canvas = document.getElementById('hero-canvas');
    if (!wrap || !canvas) return;

    /* Fallback path: no THREE global (CDN blocked / offline) */
    if (typeof window.THREE === 'undefined') {
      wrap.classList.add('is-fallback');
      console.info('[animations] Three.js unavailable — showing static SVG fallback.');
      return;
    }

    var renderer;
    try {
      renderer = new window.THREE.WebGLRenderer({
        canvas: canvas,
        antialias: true,
        alpha: true,
        powerPreference: 'low-power'
      });
    } catch (e) {
      wrap.classList.add('is-fallback');
      console.info('[animations] WebGL renderer failed — static fallback shown.', e);
      return;
    }

    try {
      var DPR = Math.min(window.devicePixelRatio || 1, 2);
      renderer.setPixelRatio(DPR);

      var scene = new window.THREE.Scene();
      var camera = new window.THREE.PerspectiveCamera(38, 0.8, 0.1, 100);
      camera.position.set(0, 0, 8);

      var palette = {
        cream: 0xE9DCC2,
        olive: 0x8B865C,
        terra: 0xD87355,
        ink: 0x0F1B36
      };

      var group = new window.THREE.Group();
      scene.add(group);

      /* outer wireframe icosahedron */
      var outer = new window.THREE.Mesh(
        new window.THREE.IcosahedronGeometry(2.1, 0),
        new window.THREE.MeshBasicMaterial({ color: palette.cream, wireframe: true, transparent: true, opacity: 0.5 })
      );
      group.add(outer);

      /* mid wireframe — olive */
      var mid = new window.THREE.Mesh(
        new window.THREE.IcosahedronGeometry(1.45, 1),
        new window.THREE.MeshBasicMaterial({ color: palette.olive, wireframe: true, transparent: true, opacity: 0.55 })
      );
      group.add(mid);

      /* core — terracotta, semi-transparent solid */
      var core = new window.THREE.Mesh(
        new window.THREE.IcosahedronGeometry(0.72, 1),
        new window.THREE.MeshBasicMaterial({ color: palette.terra, transparent: true, opacity: 0.88 })
      );
      group.add(core);

      /* orbiting ring */
      var ring = new window.THREE.Mesh(
        new window.THREE.TorusGeometry(2.75, 0.02, 8, 90),
        new window.THREE.MeshBasicMaterial({ color: palette.cream, transparent: true, opacity: 0.5 })
      );
      ring.rotation.x = Math.PI / 2.4;
      ring.rotation.y = 0.4;
      group.add(ring);

      /* particle sprinkle field */
      var COUNT = 220;
      var positions = new Float32Array(COUNT * 3);
      for (var i = 0; i < COUNT; i++) {
        var r = 3.1 + Math.random() * 1.6;
        var theta = Math.random() * Math.PI * 2;
        var phi = Math.acos(2 * Math.random() - 1);
        positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
        positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
        positions[i * 3 + 2] = r * Math.cos(phi);
      }
      var pGeo = new window.THREE.BufferGeometry();
      pGeo.setAttribute('position', new window.THREE.BufferAttribute(positions, 3));
      var points = new window.THREE.Points(pGeo, new window.THREE.PointsMaterial({
        color: palette.cream, size: 0.045, transparent: true, opacity: 0.65
      }));
      scene.add(points);

      /* ---------------- sizing ---------------- */
      function resize() {
        var rect = wrap.getBoundingClientRect();
        var w = Math.max(rect.width, 1);
        var h = Math.max(w * (55 / 44), 1); /* keep arch aspect ratio */
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
      }
      resize();
      window.addEventListener('resize', resize);

      /* ---------------- pointer parallax ---------------- */
      var pointer = { x: 0, y: 0 };
      if (!REDUCED) {
        wrap.addEventListener('pointermove', function (e) {
          var rect = wrap.getBoundingClientRect();
          pointer.x = ((e.clientX - rect.left) / rect.width - 0.5) * 0.6;
          pointer.y = ((e.clientY - rect.top) / rect.height - 0.5) * 0.5;
        }, { passive: true });
      }

      /* ---------------- animation loop ---------------- */
      var scrollY = 0;
      window.addEventListener('scroll', function () { scrollY = window.scrollY; }, { passive: true });

      var paused = document.hidden;
      document.addEventListener('visibilitychange', function () {
        paused = document.hidden;
        if (!paused) tick(0);
      });

      function frame(t) {
        outer.rotation.y += 0.0022;
        outer.rotation.x = Math.sin(t * 0.00012) * 0.18;
        mid.rotation.y -= 0.0034;
        mid.rotation.z += 0.0016;
        core.rotation.y += 0.005;
        core.rotation.x -= 0.003;

        /* scroll-responsive rotation + parallax */
        group.rotation.y = scrollY * 0.0012 + pointer.x * 0.35;
        group.rotation.x = -pointer.y * 0.3 + Math.sin(t * 0.0002) * 0.06;
        points.rotation.y += 0.0006;

        ring.rotation.z += 0.0015;

        renderer.render(scene, camera);
      }

      function tick(t) {
        if (paused) return;
        requestAnimationFrame(tick);
        frame(t || 0);
      }

      if (REDUCED) {
        /* render one static frame for accessibility */
        frame(0);
        renderer.render(scene, camera);
        console.info('[animations] prefers-reduced-motion set — static 3D frame rendered.');
      } else {
        requestAnimationFrame(tick);
      }
    } catch (e) {
      wrap.classList.add('is-fallback');
      console.warn('[animations] 3D init error — fallback shown.', e);
    }
  }

  /* ------------------------------------------------------------------ */
  /* Scroll reveal                                                        */
  /* ------------------------------------------------------------------ */
  function initReveals() {
    var items = Array.prototype.slice.call(document.querySelectorAll('.reveal'));
    if (!items.length) return;

    if (REDUCED || !('IntersectionObserver' in window)) {
      items.forEach(function (el) { el.classList.add('is-inview'); });
      return;
    }

    var observer = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        /* stagger siblings that share a parent */
        var siblings = Array.prototype.slice.call(el.parentElement.children).filter(function (c) {
          return c.classList && c.classList.contains('reveal');
        });
        var idx = siblings.indexOf(el);
        el.style.transitionDelay = Math.min(idx, 5) * 70 + 'ms';
        el.classList.add('is-inview');
        obs.unobserve(el);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });

    items.forEach(function (el) { observer.observe(el); });
  }

  /* ------------------------------------------------------------------ */
  /* Count-up stats                                                       */
  /* ------------------------------------------------------------------ */
  function countUp(el) {
    var target = parseInt(el.getAttribute('data-count'), 10) || 0;
    var suffix = el.getAttribute('data-suffix') || '';
    var duration = 1400;
    var start = null;

    function step(ts) {
      if (start === null) start = ts;
      var p = Math.min((ts - start) / duration, 1);
      /* ease-out cubic */
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(target * eased) + (p === 1 ? suffix : '');
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  function initCounters() {
    var counters = Array.prototype.slice.call(document.querySelectorAll('[data-count]'));
    if (!counters.length) return;

    if (REDUCED || !('IntersectionObserver' in window)) {
      counters.forEach(function (el) {
        el.textContent = el.getAttribute('data-count') + (el.getAttribute('data-suffix') || '');
      });
      return;
    }

    var observer = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        countUp(entry.target);
        obs.unobserve(entry.target);
      });
    }, { threshold: 0.6 });

    counters.forEach(function (el) { observer.observe(el); });
  }

  window.Animations = {
    init: function () {
      initReveals();
      initHero3D();
      initCounters();
    }
  };
})();
