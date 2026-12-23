/* ============================================================
   ARTCHOI-AI — Cinema Motion Graphics Choreography Engine
   - 35mm Aperture Preloader
   - Live 24fps Viewfinder Timecode & Pointer Telemetry
   - Scroll-Linked SCENE 01..07 HUD & Filmstrip Progress Scrubber
   - Velocity-Reactive Marquee Ribbon
   - Shutter Clip-Path Reveals, KPI Counters & Numeral Parallax
   - 3D Perspective Tilt + Specular Glare + Viewfinder Reticle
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

  /* 1. 35mm Cinema Slate Aperture Preloader */
  function initPreloader() {
    var slate = document.getElementById('cinemaSlate');
    if (!slate) return;

    /* Skip blocking animation if reduced motion or deep-linked hash (e.g. #work) */
    if (isReducedMotion() || (window.location.hash && window.location.hash !== '#top')) {
      slate.classList.add('is-done');
      document.body.classList.add('kinetic-ready');
      return;
    }

    window.setTimeout(function () {
      slate.classList.add('is-opening');
      document.body.classList.add('kinetic-ready');
      window.setTimeout(function () {
        slate.classList.add('is-done');
      }, 860);
    }, 480);
  }

  /* 2. Live 24fps Cinema Timecode & Cursor Telemetry */
  function initTelemetry() {
    var tcEl = document.getElementById('hudTimecode');
    var xyEl = document.getElementById('hudCoords');
    var startMs = performance.now();

    function pad2(n) {
      return n < 10 ? '0' + n : '' + n;
    }

    function updateTimecode(now) {
      if (tcEl && !isReducedMotion()) {
        var elapsed = (now - startMs) * 0.001;
        var totalFrames = Math.floor(elapsed * 24);
        var ff = totalFrames % 24;
        var totalSec = Math.floor(totalFrames / 24);
        var ss = totalSec % 60;
        var mm = Math.floor(totalSec / 60) % 60;
        var hh = Math.floor(totalSec / 3600) % 24;
        tcEl.textContent = pad2(hh) + ':' + pad2(mm) + ':' + pad2(ss) + ':' + pad2(ff);
      }
      requestAnimationFrame(updateTimecode);
    }
    requestAnimationFrame(updateTimecode);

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

  /* 3. Scroll-Linked Progress Bar, Active Scene HUD & Outlined Numeral Parallax */
  function initScrollChoreography() {
    var progressBar = document.getElementById('reelProgressBar');
    var headerSceneNum = document.getElementById('headerSceneNum');
    var headerSceneTitle = document.getElementById('headerSceneTitle');
    var heroSceneLabel = document.getElementById('hudScene');

    var sections = Array.prototype.slice.call(document.querySelectorAll('[data-scene]'));
    var navLinks = Array.prototype.slice.call(document.querySelectorAll('.nav-link'));
    var railDots = Array.prototype.slice.call(document.querySelectorAll('.film-rail__dot'));
    var ghostNums = Array.prototype.slice.call(document.querySelectorAll('.sec-ghost-num'));
    var heroPortrait = document.getElementById('heroPortrait');

    var currentScene = '';

    function setActiveScene(sec) {
      var id = sec.id;
      var code = sec.getAttribute('data-scene');
      var name = sec.getAttribute('data-scene-name');
      if (code === currentScene) return;
      currentScene = code;

      if (headerSceneNum) headerSceneNum.textContent = 'SCENE ' + code + ' / 07';
      if (headerSceneTitle) headerSceneTitle.textContent = name;
      if (heroSceneLabel && code === '00') heroSceneLabel.textContent = 'SCENE 00 / 07';

      navLinks.forEach(function (a) {
        var href = a.getAttribute('href');
        var active = href === '#' + id || (id === 'hero' && href === '#top');
        a.classList.toggle('is-active', active);
      });

      railDots.forEach(function (dot) {
        var target = dot.getAttribute('data-target');
        dot.classList.toggle('is-active', target === id);
      });
    }

    /* Section visibility observer */
    if ('IntersectionObserver' in window && sections.length) {
      var sceneObs = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              setActiveScene(entry.target);
            }
          });
        },
        { rootMargin: '-36% 0px -48% 0px', threshold: 0.01 }
      );
      sections.forEach(function (sec) {
        sceneObs.observe(sec);
      });
    }

    /* Smooth scroll progress + subtle parallax */
    var smoothProgress = 0;
    var lastY = window.scrollY || 0;
    var scrollVelocity = 0;

    function tickScroll() {
      requestAnimationFrame(tickScroll);
      var y = window.scrollY || 0;
      var maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      var targetProgress = Math.max(0, Math.min(1, y / maxScroll));

      var delta = y - lastY;
      lastY = y;
      scrollVelocity += (delta - scrollVelocity) * 0.14;
      global.__ARTCHOI_SCROLL_VEL = scrollVelocity;

      smoothProgress += (targetProgress - smoothProgress) * 0.18;
      if (progressBar) {
        progressBar.style.transform = 'scaleX(' + smoothProgress.toFixed(4) + ')';
      }

      if (!isReducedMotion()) {
        var vh = window.innerHeight || 800;
        ghostNums.forEach(function (num) {
          var rect = num.getBoundingClientRect();
          if (rect.bottom > -120 && rect.top < vh + 120) {
            var norm = (rect.top - vh * 0.5) / vh;
            num.style.transform = 'translate3d(0,' + (norm * -42).toFixed(1) + 'px,0)';
          }
        });

        if (heroPortrait && y < vh * 1.1) {
          heroPortrait.style.transform = 'translate3d(0,' + (y * 0.08).toFixed(1) + 'px,0)';
        }
      }
    }

    requestAnimationFrame(tickScroll);
  }

  /* 4. Velocity-Reactive Cinema Ribbon Marquee */
  function initVelocityMarquee() {
    var track = document.getElementById('ribbonTrack');
    if (!track) return;

    var pos = 0;
    var paused = false;

    track.parentElement.addEventListener('pointerenter', function () {
      paused = true;
    });
    track.parentElement.addEventListener('pointerleave', function () {
      paused = false;
    });

    function step() {
      requestAnimationFrame(step);
      if (isReducedMotion()) return;
      var halfWidth = track.scrollWidth * 0.5;
      if (halfWidth <= 0) return;

      var vel = global.__ARTCHOI_SCROLL_VEL || 0;
      var baseSpeed = paused ? 0.18 : 0.72;
      var boost = Math.max(-6, Math.min(6, vel * 0.14));
      pos -= baseSpeed + boost;

      if (pos <= -halfWidth) pos += halfWidth;
      if (pos > 0) pos -= halfWidth;

      var skew = Math.max(-7, Math.min(7, vel * -0.12));
      track.style.transform = 'translate3d(' + pos.toFixed(2) + 'px,0,0) skewX(' + skew.toFixed(2) + 'deg)';
    }

    requestAnimationFrame(step);
  }

  /* 5. Shutter Clip-Path Reveals & KPI Counter Roll-Up */
  function initRevealsAndCounters() {
    var items = Array.prototype.slice.call(document.querySelectorAll('.reveal, .shutter-reveal'));
    var counters = Array.prototype.slice.call(document.querySelectorAll('[data-count-to]'));

    if (!('IntersectionObserver' in window) || isReducedMotion()) {
      items.forEach(function (el) {
        el.classList.add('is-in');
      });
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

    items.forEach(function (el) {
      obs.observe(el);
    });

    /* Guaranteed fallback: reveal anything in or above viewport on load, scroll, or anchor jump */
    var pendingSweep = false;
    function sweepVisible() {
      pendingSweep = false;
      var cutoff = (window.innerHeight || 800) * 0.98;
      items.forEach(function (el) {
        if (el.classList.contains('is-in')) return;
        var rect = el.getBoundingClientRect();
        if (rect.top <= cutoff) {
          el.classList.add('is-in');
          obs.unobserve(el);
        }
      });
    }

    function scheduleSweep() {
      if (pendingSweep) return;
      pendingSweep = true;
      requestAnimationFrame(sweepVisible);
    }

    scheduleSweep();
    window.setTimeout(sweepVisible, 180);
    window.addEventListener('scroll', scheduleSweep, { passive: true });
    window.addEventListener('hashchange', function () {
      window.setTimeout(sweepVisible, 60);
      window.setTimeout(sweepVisible, 320);
    });
    document.addEventListener('click', function (e) {
      if (e.target.closest('a[href^="#"]')) {
        window.setTimeout(sweepVisible, 80);
        window.setTimeout(sweepVisible, 380);
      }
    });

    /* KPI Counters */
    var countObs = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          var el = entry.target;
          countObs.unobserve(el);
          animateCounter(el);
        });
      },
      { threshold: 0.25 }
    );

    counters.forEach(function (el) {
      countObs.observe(el);
    });
  }

  function animateCounter(el) {
    var target = parseFloat(el.getAttribute('data-count-to'));
    var decimals = parseInt(el.getAttribute('data-decimals') || '0', 10);
    var pad = parseInt(el.getAttribute('data-pad') || '0', 10);
    if (isNaN(target) || isReducedMotion()) return;

    var startVal = el.hasAttribute('data-count-from') ? parseFloat(el.getAttribute('data-count-from')) : 0;
    var dur = 1100;
    var t0 = performance.now();

    function tick(now) {
      var p = Math.min(1, (now - t0) / dur);
      var eased = 1 - Math.pow(1 - p, 4);
      var val = startVal + (target - startVal) * eased;
      var formatted = decimals > 0 ? val.toFixed(decimals) : String(Math.round(val));
      if (pad > 0 && decimals === 0) {
        formatted = formatted.padStart(pad, '0');
      }
      el.textContent = formatted;
      if (p < 1) requestAnimationFrame(tick);
    }

    requestAnimationFrame(tick);
  }

  /* 6. 3D Perspective Tilt + Specular Glare (Event Delegated) */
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
      var rx = (0.5 - y) * 7.5;
      var ry = (x - 0.5) * 9.5;
      card.style.setProperty('--rx', rx.toFixed(2) + 'deg');
      card.style.setProperty('--ry', ry.toFixed(2) + 'deg');
      card.style.setProperty('--gx', (x * 100).toFixed(1) + '%');
      card.style.setProperty('--gy', (y * 100).toFixed(1) + '%');
    });

    container.addEventListener(
      'pointerout',
      function (e) {
        var card = e.target.closest('.tilt-card');
        if (!card) return;
        if (e.relatedTarget && card.contains(e.relatedTarget)) return;
        card.style.setProperty('--rx', '0deg');
        card.style.setProperty('--ry', '0deg');
      },
      true
    );
  }

  /* 7. Precision Cinema Viewfinder Reticle & Magnetic CTA Buttons */
  function initReticleAndMagnetics() {
    if (window.matchMedia && window.matchMedia('(pointer: coarse)').matches) return;

    var reticle = document.getElementById('cinemaReticle');
    var labelEl = document.getElementById('reticleLabel');
    if (reticle) {
      var rx = -100,
        ry = -100,
        tx = -100,
        ty = -100;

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

      function moveReticle() {
        requestAnimationFrame(moveReticle);
        if (isReducedMotion()) return;
        rx += (tx - rx) * 0.22;
        ry += (ty - ry) * 0.22;
        reticle.style.transform = 'translate3d(' + rx.toFixed(1) + 'px,' + ry.toFixed(1) + 'px,0)';
      }
      requestAnimationFrame(moveReticle);
    }

    /* Subtle magnetic pull on primary interactive buttons */
    var magnetics = Array.prototype.slice.call(document.querySelectorAll('.magnetic'));
    magnetics.forEach(function (btn) {
      btn.addEventListener('pointermove', function (e) {
        if (isReducedMotion()) return;
        var rect = btn.getBoundingClientRect();
        var dx = (e.clientX - (rect.left + rect.width * 0.5)) * 0.18;
        var dy = (e.clientY - (rect.top + rect.height * 0.5)) * 0.22;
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
    initReticleAndMagnetics: initReticleAndMagnetics,
    isReducedMotion: isReducedMotion
  };
})(window);
