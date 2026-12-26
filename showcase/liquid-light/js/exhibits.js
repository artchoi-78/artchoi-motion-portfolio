/* ============================================================
   LIQUID LIGHT — 4 Live Generative Motion Exhibits + Interactive Vector Lab
   100% Zero-Dependency Canvas2D Motion Artworks (60fps)
   ============================================================ */

(function (global) {
  'use strict';

  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function setupCanvas(canvas) {
    var ctx = canvas.getContext('2d');
    var state = { w: 0, h: 0, visible: true, px: 0.5, py: 0.5 };
    function resize() {
      var dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      var rect = canvas.getBoundingClientRect();
      state.w = Math.max(1, rect.width);
      state.h = Math.max(1, rect.height);
      canvas.width = Math.floor(state.w * dpr);
      canvas.height = Math.floor(state.h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();
    window.addEventListener('resize', resize, { passive: true });
    canvas.addEventListener(
      'pointermove',
      function (e) {
        var r = canvas.getBoundingClientRect();
        state.px = (e.clientX - r.left) / Math.max(r.width, 1);
        state.py = (e.clientY - r.top) / Math.max(r.height, 1);
      },
      { passive: true }
    );
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(
        function (entries) {
          state.visible = entries[0].isIntersecting;
        },
        { threshold: 0.01 }
      ).observe(canvas);
    }
    return { ctx: ctx, state: state };
  }

  /* Exhibit 01: Harmonic Kinetic Pendulum Wave */
  function initPendulumExhibit(canvas) {
    if (!canvas) return;
    var s = setupCanvas(canvas);
    function draw(now) {
      requestAnimationFrame(draw);
      if (!s.state.visible) return;
      var ctx = s.ctx, w = s.state.w, h = s.state.h;
      var t = reduced ? 2.4 : now * 0.0012;
      ctx.fillStyle = '#111012';
      ctx.fillRect(0, 0, w, h);

      var n = 22;
      var padX = w * 0.12;
      var span = w - padX * 2;
      var cy = h * 0.5;
      var amp = h * 0.34;

      /* Connecting harmonic curve */
      ctx.beginPath();
      for (var i = 0; i < n; i++) {
        var u = i / (n - 1);
        var x = padX + u * span;
        var freq = 1.0 + u * 0.95;
        var y = cy + Math.sin(t * freq * 1.9 + s.state.px * 3.0) * amp;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = 'rgba(215, 150, 84, 0.38)';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      /* Vertical suspension threads & luminous orbs */
      for (var j = 0; j < n; j++) {
        var v = j / (n - 1);
        var px = padX + v * span;
        var fr = 1.0 + v * 0.95;
        var py = cy + Math.sin(t * fr * 1.9 + s.state.px * 3.0) * amp;
        var depth = 0.5 + 0.5 * Math.cos(t * fr * 1.9 + s.state.px * 3.0);

        ctx.beginPath();
        ctx.moveTo(px, 0);
        ctx.lineTo(px, py);
        ctx.strokeStyle = 'rgba(244, 239, 230, ' + (0.06 + depth * 0.14).toFixed(3) + ')';
        ctx.lineWidth = 1;
        ctx.stroke();

        var r = 4 + depth * 7.5;
        ctx.beginPath();
        ctx.arc(px, py, r, 0, Math.PI * 2);
        ctx.fillStyle = j % 3 === 0 ? '#D79654' : '#F4EFE6';
        ctx.fill();
      }
    }
    requestAnimationFrame(draw);
  }

  /* Exhibit 02: Topographic Optical Contours */
  function initTopographyExhibit(canvas) {
    if (!canvas) return;
    var s = setupCanvas(canvas);
    function draw(now) {
      requestAnimationFrame(draw);
      if (!s.state.visible) return;
      var ctx = s.ctx, w = s.state.w, h = s.state.h;
      var t = reduced ? 1.5 : now * 0.00075;
      ctx.fillStyle = '#0F1614';
      ctx.fillRect(0, 0, w, h);

      var rings = 18;
      var cx = w * (0.48 + (s.state.px - 0.5) * 0.18);
      var cy = h * (0.50 + (s.state.py - 0.5) * 0.18);
      var maxR = Math.min(w, h) * 0.62;

      for (var rIdx = 1; rIdx <= rings; rIdx++) {
        var baseR = (rIdx / rings) * maxR;
        ctx.beginPath();
        var steps = 84;
        for (var k = 0; k <= steps; k++) {
          var a = (k / steps) * Math.PI * 2;
          var wave =
            Math.sin(a * 3 + t * 1.4 + rIdx * 0.25) * 16 +
            Math.cos(a * 5 - t * 1.1 + rIdx * 0.18) * 9;
          var rad = baseR + wave * (rIdx / rings);
          var x = cx + Math.cos(a) * rad * 1.32;
          var y = cy + Math.sin(a) * rad * 0.88;
          if (k === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.closePath();
        var accent = rIdx % 4 === 0;
        ctx.strokeStyle = accent
          ? 'rgba(135, 206, 186, 0.72)'
          : 'rgba(235, 242, 238, ' + (0.12 + (rIdx / rings) * 0.25).toFixed(3) + ')';
        ctx.lineWidth = accent ? 1.5 : 1;
        ctx.stroke();
      }
    }
    requestAnimationFrame(draw);
  }

  /* Exhibit 03: Kinetic Silk Ribbon Mesh */
  function initSilkExhibit(canvas) {
    if (!canvas) return;
    var s = setupCanvas(canvas);
    function draw(now) {
      requestAnimationFrame(draw);
      if (!s.state.visible) return;
      var ctx = s.ctx, w = s.state.w, h = s.state.h;
      var t = reduced ? 1.0 : now * 0.001;
      ctx.fillStyle = '#12100F';
      ctx.fillRect(0, 0, w, h);

      var lines = 26;
      for (var i = 0; i < lines; i++) {
        var p = i / (lines - 1);
        ctx.beginPath();
        for (var x = 0; x <= w; x += 14) {
          var nx = x / w;
          var y =
            h * 0.5 +
            Math.sin(nx * 4.5 + t * 1.2 + p * 2.8) * (h * 0.22) +
            Math.cos(nx * 8.2 - t * 0.9 + p * 4.0) * (h * 0.08) +
            (p - 0.5) * h * 0.42 * (0.6 + s.state.py * 0.6);
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        var alpha = 0.14 + Math.sin(p * Math.PI) * 0.62;
        ctx.strokeStyle = i % 5 === 0
          ? 'rgba(224, 152, 86, ' + alpha.toFixed(3) + ')'
          : 'rgba(245, 240, 232, ' + (alpha * 0.65).toFixed(3) + ')';
        ctx.lineWidth = i % 5 === 0 ? 1.6 : 0.9;
        ctx.stroke();
      }
    }
    requestAnimationFrame(draw);
  }

  /* Exhibit 04: 3D Architectural Rib Pavilion */
  function initArchExhibit(canvas) {
    if (!canvas) return;
    var s = setupCanvas(canvas);
    function draw(now) {
      requestAnimationFrame(draw);
      if (!s.state.visible) return;
      var ctx = s.ctx, w = s.state.w, h = s.state.h;
      var t = reduced ? 0.8 : now * 0.0008;
      ctx.fillStyle = '#0D0F13';
      ctx.fillRect(0, 0, w, h);

      var ribs = 16;
      var cx = w * 0.5 + (s.state.px - 0.5) * 60;
      var cy = h * 0.56 + (s.state.py - 0.5) * 35;

      for (var i = 0; i < ribs; i++) {
        var z = ((i + (t * 2.2) % 1) / ribs);
        var scale = Math.pow(z, 1.55);
        var rw = w * 0.92 * scale;
        var rh = h * 0.96 * scale;
        var rot = (s.state.px - 0.5) * 0.35 * (1 - z) + Math.sin(t + i * 0.3) * 0.04;

        ctx.save();
        ctx.translate(cx, cy - scale * 22);
        ctx.rotate(rot);
        ctx.beginPath();
        ctx.arc(0, 0, Math.max(4, rw * 0.42), Math.PI, 0, false);
        ctx.lineTo(rw * 0.42, rh * 0.36);
        ctx.lineTo(-rw * 0.42, rh * 0.36);
        ctx.closePath();

        var alpha = Math.sin(z * Math.PI) * 0.82;
        ctx.strokeStyle = i % 3 === 0
          ? 'rgba(215, 150, 84, ' + alpha.toFixed(3) + ')'
          : 'rgba(220, 232, 244, ' + (alpha * 0.7).toFixed(3) + ')';
        ctx.lineWidth = 0.8 + scale * 1.4;
        ctx.stroke();
        ctx.restore();
      }
    }
    requestAnimationFrame(draw);
  }

  /* Section 04: Interactive Vector Flow-Field Motion Lab */
  function initMotionLab(canvas) {
    if (!canvas) return null;
    var s = setupCanvas(canvas);
    var mode = 'flow';
    var mx = -999, my = -999;

    canvas.addEventListener(
      'pointermove',
      function (e) {
        var r = canvas.getBoundingClientRect();
        mx = e.clientX - r.left;
        my = e.clientY - r.top;
      },
      { passive: true }
    );
    canvas.addEventListener('pointerleave', function () {
      mx = -999;
      my = -999;
    });

    function draw(now) {
      requestAnimationFrame(draw);
      if (!s.state.visible) return;
      var ctx = s.ctx, w = s.state.w, h = s.state.h;
      var t = reduced ? 1.2 : now * 0.0014;

      ctx.fillStyle = '#0D0C0E';
      ctx.fillRect(0, 0, w, h);

      var spacing = w < 640 ? 28 : 30;
      var cols = Math.floor(w / spacing);
      var rows = Math.floor(h / spacing);
      var offX = (w - (cols - 1) * spacing) * 0.5;
      var offY = (h - (rows - 1) * spacing) * 0.5;

      for (var r = 0; r < rows; r++) {
        for (var c = 0; c < cols; c++) {
          var x = offX + c * spacing;
          var y = offY + r * spacing;

          var angle = 0;
          if (mode === 'flow') {
            angle = Math.sin(x * 0.009 + t) * 1.6 + Math.cos(y * 0.011 - t * 0.8) * 1.4;
          } else if (mode === 'vortex') {
            var vx = x - w * 0.5;
            var vy = y - h * 0.5;
            angle = Math.atan2(vy, vx) + Math.PI * 0.5 + Math.sin(Math.hypot(vx, vy) * 0.02 - t * 2.0) * 0.5;
          } else if (mode === 'wave') {
            angle = Math.sin(c * 0.35 - t * 2.4 + r * 0.12) * 1.3;
          } else {
            angle = Math.atan2(y - h * 0.5, x - w * 0.5) + Math.sin(t + (c + r) * 0.1) * 0.25;
          }

          /* Pointer magnetic deflection */
          var influence = 0;
          if (mx > -500) {
            var dx = mx - x;
            var dy = my - y;
            var dist = Math.hypot(dx, dy);
            if (dist < 180) {
              influence = 1 - dist / 180;
              var targetA = Math.atan2(dy, dx) + (mode === 'vortex' ? Math.PI * 0.5 : 0);
              angle = angle * (1 - influence) + targetA * influence;
            }
          }

          var len = 9 + influence * 14;
          var ex = x + Math.cos(angle) * len;
          var ey = y + Math.sin(angle) * len;

          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(ex, ey);
          ctx.strokeStyle = influence > 0.12
            ? 'rgba(232, 174, 102, ' + (0.45 + influence * 0.55).toFixed(2) + ')'
            : 'rgba(244, 239, 230, 0.28)';
          ctx.lineWidth = 1 + influence * 1.4;
          ctx.stroke();
        }
      }
    }
    requestAnimationFrame(draw);

    return {
      setMode: function (m) {
        mode = m;
      }
    };
  }

  global.LIQUID_EXHIBITS = {
    initPendulumExhibit: initPendulumExhibit,
    initTopographyExhibit: initTopographyExhibit,
    initSilkExhibit: initSilkExhibit,
    initArchExhibit: initArchExhibit,
    initMotionLab: initMotionLab
  };
})(window);
