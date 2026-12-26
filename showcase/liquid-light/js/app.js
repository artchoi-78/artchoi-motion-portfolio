/* ============================================================
   LIQUID LIGHT — Interactive Controller (Zero innerHTML, Strict CSP)
   ============================================================ */

(function () {
  'use strict';

  function boot() {
    var docEl = document.documentElement;
    var sculpture = window.LIQUID_SCULPTURE
      ? window.LIQUID_SCULPTURE.createLiquidSculpture(document.getElementById('sculptureCanvas'))
      : null;

    /* 1. Material Switcher (Porcelain / Celadon / Obsidian / Mercury) */
    var matBtns = Array.prototype.slice.call(document.querySelectorAll('[data-mat]'));
    var matReadout = document.getElementById('matReadout');
    var matNames = {
      porcelain: { id: 0, label: 'MATERIAL 01 · PORCELAIN & GOLD' },
      celadon: { id: 1, label: 'MATERIAL 02 · GORYEO CELADON' },
      obsidian: { id: 2, label: 'MATERIAL 03 · OBSIDIAN BRONZE' },
      mercury: { id: 3, label: 'MATERIAL 04 · LIQUID MERCURY' }
    };

    matBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var key = btn.getAttribute('data-mat');
        var cfg = matNames[key] || matNames.porcelain;
        docEl.setAttribute('data-material', key);
        matBtns.forEach(function (b) {
          var active = b === btn;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-pressed', active ? 'true' : 'false');
        });
        if (matReadout) matReadout.textContent = cfg.label;
        if (sculpture) sculpture.setMaterial(cfg.id);
      });
    });

    /* 2. Live Brand Preview Customizer */
    var editorToggle = document.getElementById('toggleBrandEditor');
    var drawer = document.getElementById('brandDrawer');
    var inBrand = document.getElementById('inBrand');
    var inLine1 = document.getElementById('inLine1');
    var inLine2 = document.getElementById('inLine2');
    var resetBrandBtn = document.getElementById('resetBrandBtn');

    var outBrand = document.getElementById('liveBrandName');
    var outLine1 = document.getElementById('liveH1Top');
    var outLine2 = document.getElementById('liveH1Em');

    if (editorToggle && drawer) {
      editorToggle.addEventListener('click', function () {
        var open = !drawer.classList.contains('is-open');
        drawer.classList.toggle('is-open', open);
        editorToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      });
    }

    function syncBrand() {
      if (outBrand && inBrand) outBrand.textContent = inBrand.value.trim() || 'SORA ATELIER';
      if (outLine1 && inLine1) outLine1.textContent = inLine1.value.trim() || 'Light Shaped';
      if (outLine2 && inLine2) outLine2.textContent = inLine2.value.trim() || 'by Motion.';
    }

    [inBrand, inLine1, inLine2].forEach(function (inp) {
      if (inp) inp.addEventListener('input', syncBrand);
    });

    if (resetBrandBtn) {
      resetBrandBtn.addEventListener('click', function () {
        if (inBrand) inBrand.value = 'SORA ATELIER';
        if (inLine1) inLine1.value = 'Light Shaped';
        if (inLine2) inLine2.value = 'by Motion.';
        syncBrand();
      });
    }

    /* 3. Live Generative Exhibits & Motion Vector Lab */
    if (window.LIQUID_EXHIBITS) {
      window.LIQUID_EXHIBITS.initPendulumExhibit(document.getElementById('exhibit01'));
      window.LIQUID_EXHIBITS.initTopographyExhibit(document.getElementById('exhibit02'));
      window.LIQUID_EXHIBITS.initSilkExhibit(document.getElementById('exhibit03'));
      window.LIQUID_EXHIBITS.initArchExhibit(document.getElementById('exhibit04'));

      var labAPI = window.LIQUID_EXHIBITS.initMotionLab(document.getElementById('motionLabCanvas'));
      var labBtns = Array.prototype.slice.call(document.querySelectorAll('[data-lab-mode]'));
      labBtns.forEach(function (btn) {
        btn.addEventListener('click', function () {
          var mode = btn.getAttribute('data-lab-mode');
          labBtns.forEach(function (b) {
            var active = b === btn;
            b.classList.toggle('is-active', active);
            b.setAttribute('aria-pressed', active ? 'true' : 'false');
          });
          if (labAPI) labAPI.setMode(mode);
        });
      });
    }

    /* 4. Sticky Exhibition Index Sync */
    var exCards = Array.prototype.slice.call(document.querySelectorAll('[data-exhibit-card]'));
    var exIndexBtns = Array.prototype.slice.call(document.querySelectorAll('[data-exhibit-jump]'));
    exIndexBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var targetId = btn.getAttribute('data-exhibit-jump');
        var card = document.getElementById(targetId);
        if (card) card.scrollIntoView({ behavior: 'smooth', block: 'center' });
      });
    });

    if ('IntersectionObserver' in window && exCards.length) {
      var exObs = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (!entry.isIntersecting) return;
            var id = entry.target.id;
            exIndexBtns.forEach(function (b) {
              b.classList.toggle('is-active', b.getAttribute('data-exhibit-jump') === id);
            });
          });
        },
        { rootMargin: '-35% 0px -45% 0px', threshold: 0.05 }
      );
      exCards.forEach(function (c) {
        exObs.observe(c);
      });
    }

    /* 5. Expanding Sculptural Panels */
    var panels = Array.prototype.slice.call(document.querySelectorAll('.panel-card'));
    panels.forEach(function (card) {
      function activate() {
        panels.forEach(function (p) {
          var act = p === card;
          p.classList.toggle('is-active', act);
          p.setAttribute('aria-expanded', act ? 'true' : 'false');
        });
      }
      card.addEventListener('click', activate);
      card.addEventListener('pointerenter', activate);
    });

    /* 6. Scroll Progress + Dual-Axis Kinetic Rows + Guaranteed Reveals */
    var fill = document.getElementById('scrollBarFill');
    var rowA = document.getElementById('kineticRowA');
    var rowB = document.getElementById('kineticRowB');
    var reveals = Array.prototype.slice.call(document.querySelectorAll('.reveal'));
    var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function sweepReveals() {
      var cut = (window.innerHeight || 800) * 0.96;
      reveals.forEach(function (el) {
        if (el.classList.contains('is-in')) return;
        if (el.getBoundingClientRect().top <= cut) el.classList.add('is-in');
      });
    }

    var smoothP = 0;
    function tickScroll() {
      requestAnimationFrame(tickScroll);
      var y = window.scrollY || 0;
      var maxS = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      var target = Math.max(0, Math.min(1, y / maxS));
      smoothP += (target - smoothP) * 0.16;
      if (fill) fill.style.transform = 'scaleX(' + smoothP.toFixed(4) + ')';

      if (!reduced) {
        var shift = (smoothP - 0.18) * 320;
        if (rowA) rowA.style.transform = 'translate3d(' + (-shift).toFixed(1) + 'px,0,0)';
        if (rowB) rowB.style.transform = 'translate3d(' + (shift * 0.85 - 120).toFixed(1) + 'px,0,0)';
      }
    }

    sweepReveals();
    window.addEventListener('scroll', sweepReveals, { passive: true });
    requestAnimationFrame(tickScroll);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
