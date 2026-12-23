/* ============================================================
   ARTCHOI-AI v2.0 — Bold Cinema Motion Choreography Engine
   - 35mm Film Leader Countdown (3 -> 2 -> 1) + Click Skip
   - Scroll-Splitting Kinetic Hero Headline & 3D Depth Drift
   - Scroll-Scrubbed Word-by-Word Statement Illumination
   - Scroll-Drawn Tungsten Timeline Beam
   - Velocity-Reactive Dual-Track Marquee & Guaranteed Reveals
   - Floating Cursor-Tracked 3D Hover Preview + Cinema Reticle
   ============================================================ */

(function (global) {
  'use strict';

  var docEl = document.documentElement;

  function isReducedMotion() {
    return (
      docEl.dataset.motion === 'reduced' ||
      (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)
    );
  }

  /* 1. 35mm Film Leader Countdown Preloader (3 -> 2 -> 1) */
  function initPreloader() {
    var slate = document.getElementById('cinemaSlate');
    var numEl = document.getElementById('leaderNum');
    if (!slate) return;

    var closed = false;
    function openShutters() {
      if (closed) return;
      closed = true;
      slate.classList.add('is-opening');
      window.setTimeout(function () {
        slate.classList.add('is-done');
      }, 920);
    }

    /* Skip blocking intro on reduced motion or direct deep-link hash */
    if (isReducedMotion() || (window.location.hash && window.location.hash !== '#top')) {
      slate.classList.add('is-done');
      return;
    }

    slate.addEventListener('click', openShutters);

    var seq = ['3', '2', '1'];
    var idx = 0;
    if (numEl) numEl.textContent = seq[0];

    var timer = window.setInterval(function () {
      idx += 1;
      if (idx < seq.length) {
        if (numEl) numEl.textContent = seq[idx];
      } else {
        window.clearInterval(timer);
        openShutters();
      }
    }, 280);
  }

  /* 2. Live 24fps Cinema Timecode & Cursor Telemetry */
  function initTelemetry() {
    var tcEl = document.getElementById('hudTimecode');
    var xyEl = document.getElementById('hudCoords');
    var startMs = performance.now();

    function pad2(n) {
      return n < 10 ? '0' + n : '' + n;
    }

    function tickTC(now) {
      if (tcEl && !isReducedMotion()) {
        var totalFrames = Math.floor((now - startMs) * 0.024);
        var ff = totalFrames % 24;
        var s = Math.floor(totalFrames / 24);
        var ss = s % 60;
        var mm = Math.floor(s / 60) % 60;
        var hh = Math.floor(s / 3600) % 24;
        tcEl.textContent = pad2(hh) + ':' + pad2(mm) + ':' + pad2(ss) + ':' + pad2(ff);
      }
      requestAnimationFrame(tickTC);
    }
    requestAnimationFrame(tickTC);

    if (xyEl) {
      window.addEventListener(
        'pointermove',
        function (e) {
          var x = Math.round(e.clientX - window.innerWidth * 0.5);
          var y = Math.round(e.clientY - window.innerHeight * 0.5);
          var sx = (x >= 0 ? '+' : '-') + String(Math.abs(x)).padStart(4, '0');
          var sy = (y >= 0 ? '+' : '-') + String(Math.abs(y)).padStart(4, '0');
          xyEl.textContent = 'X ' + sx + ' · Y ' + sy;
        },
        { passive: true }
      );
    }
  }

  /* 3. Scroll Choreography: Split Hero, Scrubbed Statement, Beam Timeline, HUD & Parallax */
  function initScrollChoreography() {
    var progressBar = document.getElementById('reelProgressBar');
    var headerSceneNum = document.getElementById('headerSceneNum');
    var headerSceneTitle = document.getElementById('headerSceneTitle');
    var heroLine1 = document.getElementById('heroSplit1');
    var heroLine2 = document.getElementById('heroSplit2');
    var heroPortrait = document.getElementById('heroPortrait');

    var statementEl = document.getElementById('scrubStatement');
    var scrubWords = statementEl
      ? Array.prototype.slice.call(statementEl.querySelectorAll('.scrub-word'))
      : [];

    var timelineEl = document.getElementById('aboutTimeline');
    var timelineBeam = document.getElementById('timelineBeam');

    var sections = Array.prototype.slice.call(document.querySelectorAll('[data-scene]'));
    var navLinks = Array.prototype.slice.call(document.querySelectorAll('.nav-link'));
    var railDots = Array.prototype.slice.call(document.querySelectorAll('.film-rail__dot'));
    var ghostNums = Array.prototype.slice.call(document.querySelectorAll('.sec-ghost-num'));

    var currentScene = '';
    function setActiveScene(sec) {
      var id = sec.id;
      var code = sec.getAttribute('data-scene');
      var name = sec.getAttribute('data-scene-name');
      if (code === currentScene) return;
      currentScene = code;

      if (headerSceneNum) headerSceneNum.textContent = 'SC ' + code + '/07';
      if (headerSceneTitle) headerSceneTitle.textContent = name;

      navLinks.forEach(function (a) {
        var href = a.getAttribute('href');
        a.classList.toggle('is-active', href === '#' + id || (id === 'hero' && href === '#top'));
      });
      railDots.forEach(function (dot) {
        dot.classList.toggle('is-active', dot.getAttribute('data-target') === id);
      });
    }

    if ('IntersectionObserver' in window && sections.length) {
      var sceneObs = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) setActiveScene(entry.target);
          });
        },
        { rootMargin: '-34% 0px -46% 0px', threshold: 0.01 }
      );
      sections.forEach(function (s) {
        sceneObs.observe(s);
      });
    }

    var smoothProgress = 0;
    var lastY = window.scrollY || 0;
    var scrollVelocity = 0;

    function tickScroll() {
      requestAnimationFrame(tickScroll);
      var y = window.scrollY || 0;
      var vh = window.innerHeight || 800;
      var maxScroll = Math.max(1, document.documentElement.scrollHeight - vh);
      var targetProgress = Math.max(0, Math.min(1, y / maxScroll));

      var delta = y - lastY;
      lastY = y;
      scrollVelocity += (delta - scrollVelocity) * 0.14;
      global.__ARTCHOI_SCROLL_VEL = scrollVelocity;

      smoothProgress += (targetProgress - smoothProgress) * 0.18;
      if (progressBar) {
        progressBar.style.transform = 'scaleX(' + smoothProgress.toFixed(4) + ')';
      }

      if (isReducedMotion()) return;

      /* Kinetic Split Hero on Scroll */
      var heroP = Math.max(0, Math.min(1.2, y / vh));
      if (heroLine1) {
        heroLine1.style.transform = 'translate3d(' + (-heroP * 76).toFixed(1) + 'px,0,0)';
      }
      if (heroLine2) {
        heroLine2.style.transform = 'translate3d(' + (heroP * 76).toFixed(1) + 'px,0,0)';
      }
      if (heroPortrait && heroP < 1.2) {
        heroPortrait.style.transform = 'translate3d(0,' + (heroP * 48).toFixed(1) + 'px,0)';
      }

      /* Scroll-Scrubbed Word Illumination */
      if (statementEl && scrubWords.length) {
        var sRect = statementEl.getBoundingClientRect();
        var sProg = Math.max(0, Math.min(1, (vh * 0.85 - sRect.top) / (vh * 0.58 + sRect.height * 0.4)));
        var litCount = Math.floor(sProg * (scrubWords.length + 1));
        for (var i = 0; i < scrubWords.length; i++) {
          scrubWords[i].classList.toggle('is-lit', i < litCount);
        }
      }

      /* Animated Tungsten Timeline Beam */
      if (timelineEl && timelineBeam) {
        var tRect = timelineEl.getBoundingClientRect();
        var tProg = Math.max(0, Math.min(1, (vh * 0.82 - tRect.top) / Math.max(tRect.height, 120)));
        timelineBeam.style.transform = 'scaleY(' + tProg.toFixed(3) + ')';
      }

      /* Outlined Section Numeral Parallax */
      ghostNums.forEach(function (num) {
        var rect = num.getBoundingClientRect();
        if (rect.bottom > -120 && rect.top < vh + 120) {
          var norm = (rect.top - vh * 0.5) / vh;
          num.style.transform = 'translate3d(0,' + (norm * -54).toFixed(1) + 'px,0)';
        }
      });
    }
    requestAnimationFrame(tickScroll);
  }

  /* 4. Velocity-Reactive Cinema Ribbon Marquee */
  function initVelocityMarquee() {
    var track = document.getElementById('ribbonTrack');
    if (!track) return;

    var pos = 0;
    var paused = false;
    track.parentElement.addEventListener('pointerenter', function () { paused = true; });
    track.parentElement.addEventListener('pointerleave', function () { paused = false; });

    function step() {
      requestAnimationFrame(step);
      if (isReducedMotion()) return;
      var halfWidth = track.scrollWidth * 0.5;
      if (halfWidth <= 0) return;
      var vel = global.__ARTCHOI_SCROLL_VEL || 0;
      var boost = Math.max(-9, Math.min(9, vel * 0.18));
      pos -= (paused ? 0.2 : 0.95) + boost;
      if (pos <= -halfWidth) pos += halfWidth;
      if (pos > 0) pos -= halfWidth;
      var skew = Math.max(-10, Math.min(10, vel * -0.15));
      track.style.transform = 'translate3d(' + pos.toFixed(2) + 'px,0,0) skewX(' + skew.toFixed(2) + 'deg)';
    }
    requestAnimationFrame(step);
  }

  /* 5. Guaranteed Shutter Reveals & KPI Counter Roll-Up */
  function initRevealsAndCounters() {
    var items = Array.prototype.slice.call(document.querySelectorAll('.reveal, .shutter-reveal'));
    var counters = Array.prototype.slice.call(document.querySelectorAll('[data-count-to]'));

    if (!('IntersectionObserver' in window) || isReducedMotion()) {
      items.forEach(function (el) { el.classList.add('is-in'); });
      return;
    }

    var obs = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-in');
            obs.unobserve(entry.target);
          }
        });
      },
      { rootMargin: '80px 0px -2% 0px', threshold: 0.01 }
    );
    items.forEach(function (el) { obs.observe(el); });

    var pending = false;
    function sweep() {
      pending = false;
      var cutoff = (window.innerHeight || 800) * 0.98;
      items.forEach(function (el) {
        if (el.classList.contains('is-in')) return;
        if (el.getBoundingClientRect().top <= cutoff) {
          el.classList.add('is-in');
          obs.unobserve(el);
        }
      });
    }
    function scheduleSweep() {
      if (pending) return;
      pending = true;
      requestAnimationFrame(sweep);
    }

    scheduleSweep();
    window.setTimeout(sweep, 200);
    window.addEventListener('scroll', scheduleSweep, { passive: true });
    window.addEventListener('hashchange', function () {
      window.setTimeout(sweep, 60);
      window.setTimeout(sweep, 340);
    });
    document.addEventListener('click', function (e) {
      if (e.target.closest('a[href^="#"]')) {
        window.setTimeout(sweep, 90);
        window.setTimeout(sweep, 400);
      }
    });

    var countObs = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          countObs.unobserve(entry.target);
          animateCounter(entry.target);
        });
      },
      { threshold: 0.2 }
    );
    counters.forEach(function (el) { countObs.observe(el); });
  }

  function animateCounter(el) {
    var target = parseFloat(el.getAttribute('data-count-to'));
    var decimals = parseInt(el.getAttribute('data-decimals') || '0', 10);
    var pad = parseInt(el.getAttribute('data-pad') || '0', 10);
    if (isNaN(target) || isReducedMotion()) return;
    var from = el.hasAttribute('data-count-from') ? parseFloat(el.getAttribute('data-count-from')) : 0;
    var dur = 1150;
    var t0 = performance.now();

    function tick(now) {
      var p = Math.min(1, (now - t0) / dur);
      var eased = 1 - Math.pow(1 - p, 4);
      var val = from + (target - from) * eased;
      var text = decimals > 0 ? val.toFixed(decimals) : String(Math.round(val));
      if (pad > 0 && decimals === 0) text = text.padStart(pad, '0');
      el.textContent = text;
      if (p < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  /* 6. 3D Perspective Tilt + Tungsten Specular Glare */
  function bindTiltCards(container) {
    if (!container) return;
    if (window.matchMedia && window.matchMedia('(pointer: coarse)').matches) return;

    container.addEventListener('pointermove', function (e) {
      if (isReducedMotion()) return;
      var card = e.target.closest('.tilt-card');
      if (!card) return;
      var rect = card.getBoundingClientRect();
      var x = (e.clientX - rect.left) / Math.max(rect.width, 1);
      var y = (e.clientY - rect.top) / Math.max(rect.height, 1);
      var rx = (0.5 - y) * 10.5;
      var ry = (x - 0.5) * 12.5;
      card.style.setProperty('--rx', rx.toFixed(2) + 'deg');
      card.style.setProperty('--ry', ry.toFixed(2) + 'deg');
      card.style.setProperty('--gx', (x * 100).toFixed(1) + '%');
      card.style.setProperty('--gy', (y * 100).toFixed(1) + '%');
    });

    container.addEventListener(
      'pointerout',
      function (e) {
        var card = e.target.closest('.tilt-card');
        if (!card || (e.relatedTarget && card.contains(e.relatedTarget))) return;
        card.style.setProperty('--rx', '0deg');
        card.style.setProperty('--ry', '0deg');
      },
      true
    );
  }

  /* 7. Floating Cursor-Tracked 3D Hover Preview (Director's List Mode) */
  function createHoverPreviewController() {
    var box = document.getElementById('hoverPreview');
    var img = document.getElementById('hoverPreviewImg');
    var cap = document.getElementById('hoverPreviewCap');
    if (!box || !img) return { show: function () {}, hide: function () {} };

    var cx = -400, cy = -400, tx = -400, ty = -400, vx = 0, active = false;

    window.addEventListener(
      'pointermove',
      function (e) {
        if (!active || isReducedMotion()) return;
        tx = Math.min(window.innerWidth - 360, e.clientX + 26);
        ty = Math.max(80, Math.min(window.innerHeight - 230, e.clientY - 105));
      },
      { passive: true }
    );

    function loop() {
      requestAnimationFrame(loop);
      if (!active || isReducedMotion()) return;
      var dx = tx - cx;
      vx += (dx * 0.08 - vx) * 0.2;
      cx += dx * 0.16;
      cy += (ty - cy) * 0.16;
      var rot = Math.max(-9, Math.min(9, vx * 0.45));
      box.style.transform =
        'translate3d(' + cx.toFixed(1) + 'px,' + cy.toFixed(1) + 'px,0) rotate(' + rot.toFixed(2) + 'deg)';
    }
    requestAnimationFrame(loop);

    return {
      show: function (src, label) {
        if (isReducedMotion()) return;
        img.src = src;
        if (cap) cap.textContent = label;
        active = true;
        box.classList.add('is-visible');
      },
      hide: function () {
        active = false;
        box.classList.remove('is-visible');
      }
    };
  }

  /* 8. Precision Viewfinder Reticle & Magnetic CTA Buttons */
  function initReticleAndMagnetics() {
    if (window.matchMedia && window.matchMedia('(pointer: coarse)').matches) return;

    var reticle = document.getElementById('cinemaReticle');
    var labelEl = document.getElementById('reticleLabel');
    if (reticle) {
      var rx = -100, ry = -100, tx = -100, ty = -100;
      window.addEventListener(
        'pointermove',
        function (e) {
          if (isReducedMotion()) {
            reticle.classList.remove('is-active');
            return;
          }
          tx = e.clientX;
          ty = e.clientY;
          reticle.classList.add('is-active');
          var target = e.target.closest('[data-reticle]');
          if (target && labelEl) {
            labelEl.textContent = target.getAttribute('data-reticle');
            reticle.classList.add('is-labeled');
          } else {
            reticle.classList.remove('is-labeled');
          }
        },
        { passive: true }
      );
      document.addEventListener('pointerleave', function () {
        reticle.classList.remove('is-active');
      });
      function move() {
        requestAnimationFrame(move);
        if (isReducedMotion()) return;
        rx += (tx - rx) * 0.22;
        ry += (ty - ry) * 0.22;
        reticle.style.transform = 'translate3d(' + rx.toFixed(1) + 'px,' + ry.toFixed(1) + 'px,0)';
      }
      requestAnimationFrame(move);
    }

    Array.prototype.slice.call(document.querySelectorAll('.magnetic')).forEach(function (btn) {
      btn.addEventListener('pointermove', function (e) {
        if (isReducedMotion()) return;
        var rect = btn.getBoundingClientRect();
        var dx = (e.clientX - (rect.left + rect.width * 0.5)) * 0.22;
        var dy = (e.clientY - (rect.top + rect.height * 0.5)) * 0.26;
        btn.style.transform = 'translate3d(' + dx.toFixed(1) + 'px,' + dy.toFixed(1) + 'px,0)';
      });
      btn.addEventListener('pointerleave', function () {
        btn.style.transform = '';
      });
    });
  }

  global.ARTCHOI_MOTION = {
    initPreloader: initPreloader,
    initTelemetry: initTelemetry,
    initScrollChoreography: initScrollChoreography,
    initVelocityMarquee: initVelocityMarquee,
    initRevealsAndCounters: initRevealsAndCounters,
    bindTiltCards: bindTiltCards,
    createHoverPreviewController: createHoverPreviewController,
    initReticleAndMagnetics: initReticleAndMagnetics,
    isReducedMotion: isReducedMotion
  };
})(window);
