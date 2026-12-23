/* ============================================================
   ARTCHOI-AI — WebGL2 Volumetric Cinema Set Stage
   4 Lighting Modes: KEY LIGHT / SILHOUETTE / BLUEPRINT / ANAMORPHIC
   Includes Volumetric Light Shafts, 35mm Film Grain, Camera Dolly,
   and High-Craft Canvas2D Fallback
   ============================================================ */

(function (global) {
  'use strict';

  function createCinemaStage(canvas, heroEl) {
    if (!canvas || !heroEl) return null;

    var docEl = document.documentElement;
    var state = {
      mode: 0,
      grid: 0.68,
      grain: 0.45,
      light: docEl.dataset.theme === 'dark' ? 0 : 1,
      targetLight: docEl.dataset.theme === 'dark' ? 0 : 1,
      px: 0,
      py: 0,
      tx: 0,
      ty: 0,
      scroll: 0,
      time: 0,
      visible: true,
      reduced: false
    };

    function isReduced() {
      return (
        docEl.dataset.motion === 'reduced' ||
        (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)
      );
    }

    state.reduced = isReduced();

    /* Pointer tracking inside hero */
    window.addEventListener(
      'pointermove',
      function (e) {
        if (!state.visible || state.reduced) return;
        var w = window.innerWidth || 1;
        var h = window.innerHeight || 1;
        state.tx = (e.clientX / w - 0.5) * 2;
        state.ty = -(e.clientY / h - 0.5) * 2;
      },
      { passive: true }
    );

    window.addEventListener(
      'scroll',
      function () {
        var rect = heroEl.getBoundingClientRect();
        var vh = Math.max(window.innerHeight, 1);
        state.scroll = Math.max(0, Math.min(1.2, -rect.top / vh));
        state.visible = rect.bottom > -120 && rect.top < vh + 120;
      },
      { passive: true }
    );

    var gl = null;
    try {
      gl = canvas.getContext('webgl2', {
        antialias: false,
        alpha: false,
        depth: false,
        stencil: false,
        powerPreference: 'high-performance'
      });
    } catch (_) {
      gl = null;
    }

    if (gl && gl.createShader) {
      initWebGL2(gl);
    } else {
      initCanvas2D();
    }

    function initWebGL2(gl) {
      var VS =
        '#version 300 es\n' +
        'layout(location=0) in vec2 a_pos;\n' +
        'void main(){ gl_Position = vec4(a_pos, 0.0, 1.0); }';

      var FS = [
        '#version 300 es',
        'precision highp float;',
        'out vec4 fragColor;',
        'uniform vec2 u_res;',
        'uniform float u_time;',
        'uniform vec2 u_ptr;',
        'uniform float u_scroll;',
        'uniform int u_mode;',
        'uniform float u_grid;',
        'uniform float u_grain;',
        'uniform float u_light;',
        '',
        'float hash21(vec2 p){',
        '  p = fract(p * vec2(123.34, 456.21));',
        '  p += dot(p, p + 45.32);',
        '  return fract(p.x * p.y);',
        '}',
        '',
        'float sdBox2(vec2 p, vec2 b){',
        '  vec2 d = abs(p) - b;',
        '  return length(max(d, 0.0)) + min(max(d.x, d.y), 0.0);',
        '}',
        '',
        '/* Raymarched 35mm soundstage portal & truss frames */',
        'float mapStage(vec3 p){',
        '  float sp = 4.4;',
        '  float cell = floor((p.z - 0.2) / sp);',
        '  float fz = 0.2 + cell * sp;',
        '  float lz = p.z - fz;',
        '  vec3 q = vec3(p.x, p.y, lz);',
        '  float d = length(vec2(abs(sdBox2(q.xy - vec2(0.0, 0.56), vec2(2.05, 1.48))), q.z));',
        '  d = min(d, length(vec2(q.x - 2.48, q.z)));',
        '  d = min(d, length(vec2(q.x + 2.48, q.z)));',
        '  float bx = max(abs(q.x) - 2.05, 0.0);',
        '  d = min(d, length(vec2(bx, length(vec2(q.y - 2.24, q.z)))));',
        '  float lx = max(abs(q.x) - 0.58, 0.0);',
        '  d = min(d, length(vec2(lx, length(vec2(q.y - 2.68, q.z)))));',
        '  /* Distant cinema gate */',
        '  vec2 m = p.xy - vec2(0.0, 0.58);',
        '  float dz = p.z + 16.5;',
        '  d = min(d, length(vec2(abs(sdBox2(m, vec2(1.12, 1.38))), dz)));',
        '  d = min(d, length(vec2(abs(sdBox2(m, vec2(0.72, 0.96))), dz - 0.04)));',
        '  if(fz > 1.4) d = 1e5;',
        '  return d;',
        '}',
        '',
        'void main(){',
        '  vec2 uv = (gl_FragCoord.xy - 0.5 * u_res) / max(u_res.y, 1.0);',
        '  float t = u_time;',
        '  /* Smooth dolly-in camera reacting to cursor & scroll */',
        '  vec3 ro = vec3(',
        '    u_ptr.x * 0.72 + sin(t * 0.14) * 0.18,',
        '    0.44 + u_ptr.y * 0.30 + sin(t * 0.10) * 0.06,',
        '    4.6 - u_scroll * 2.4 - sin(t * 0.09) * 0.28',
        '  );',
        '  vec3 ta = vec3(u_ptr.x * 0.32, 0.54 - u_ptr.y * 0.10, -10.5);',
        '  vec3 f = normalize(ta - ro);',
        '  vec3 r = normalize(cross(f, vec3(0.0, 1.0, 0.0)));',
        '  vec3 u = cross(r, f);',
        '  vec3 rd = normalize(f * 1.52 + r * uv.x + u * uv.y);',
        '',
        '  /* March architectural stage frames */',
        '  float td = 0.25, dmin = 1e9, tmin = 0.25;',
        '  for(int i = 0; i < 48; i++){',
        '    vec3 p = ro + rd * td;',
        '    float d = mapStage(p);',
        '    if(d < dmin){ dmin = d; tmin = td; }',
        '    if(d < 0.001){ dmin = 0.0; tmin = td; break; }',
        '    td += max(d * 0.85, 0.025);',
        '    if(td > 26.0) break;',
        '  }',
        '  float lw = 0.0038 + 0.0015 * tmin;',
        '  float wCore = 1.0 - smoothstep(0.0, lw, dmin);',
        '  float wSoft = 1.0 - smoothstep(0.0, lw * 3.0, dmin);',
        '  float setLine = (wCore * 0.98 + wSoft * 0.34) * exp(-tmin * 0.048) * 1.32;',
        '',
        '  /* Perspective stage floor grid */',
        '  float floorLine = 0.0;',
        '  float yF = -0.96;',
        '  if(rd.y < -1e-4){',
        '    float tf = (yF - ro.y) / rd.y;',
        '    if(tf > 0.0 && tf < 44.0){',
        '      vec3 pf = ro + rd * tf;',
        '      vec2 c = pf.xz;',
        '      vec2 g = abs(fract(c) - 0.5);',
        '      vec2 w = fwidth(c) * 1.15;',
        '      vec2 l = 1.0 - smoothstep(vec2(0.0), w, g);',
        '      float minor = max(l.x, l.y);',
        '      vec2 c4 = pf.xz * 0.25;',
        '      vec2 g4 = abs(fract(c4) - 0.5);',
        '      vec2 w4 = fwidth(c4) * 1.15;',
        '      vec2 l4 = 1.0 - smoothstep(vec2(0.0), w4, g4);',
        '      float major = max(l4.x, l4.y);',
        '      floorLine = (minor * 0.42 + major * 0.92) * exp(-tf * 0.068) * (0.25 + 0.78 * u_grid);',
        '    }',
        '  }',
        '',
        '  /* Far drafting cyclorama wall grid */',
        '  float wallLine = 0.0;',
        '  if(rd.z < -1e-4){',
        '    float tw = (-22.0 - ro.z) / rd.z;',
        '    if(tw > 0.0){',
        '      vec3 pw = ro + rd * tw;',
        '      vec2 c = pw.xy;',
        '      vec2 w = fwidth(c) * 1.2;',
        '      vec2 l = 1.0 - smoothstep(vec2(0.0), w, abs(fract(c) - 0.5));',
        '      float dgr = max(l.x, l.y);',
        '      float edge = smoothstep(11.0, 2.2, length(pw.xy - vec2(0.0, 1.0)));',
        '      wallLine = dgr * exp(-tw * 0.048) * edge * (0.20 + 0.55 * u_grid);',
        '    }',
        '  }',
        '',
        '  /* Volumetric Studio Lighting & Gobo Shafts */',
        '  float vol = 0.0;',
        '  float anamorphic = 0.0;',
        '  if(u_mode != 2){',
        '    vec3 L;',
        '    vec3 Ld;',
        '    float pw;',
        '    float att;',
        '    float vstr;',
        '    if(u_mode == 0){',
        '      L = vec3(-3.8 + sin(t * 0.22) * 1.1, 4.9, 1.6 + cos(t * 0.16) * 0.6);',
        '      Ld = normalize(vec3(0.4, -0.2, -8.5) - L);',
        '      pw = 12.0; att = 0.072; vstr = 0.54;',
        '    } else if(u_mode == 1){',
        '      L = vec3(sin(t * 0.16) * 0.85, 1.68, -16.2);',
        '      Ld = normalize(vec3(0.0, 0.22, 6.0) - L);',
        '      pw = 7.5; att = 0.045; vstr = 0.44;',
        '    } else {',
        '      L = vec3(sin(t * 0.26) * 2.2, 1.15, -14.8);',
        '      Ld = normalize(vec3(0.0, 0.35, 5.0) - L);',
        '      pw = 10.0; att = 0.05; vstr = 0.40;',
        '    }',
        '    float acc = 0.0;',
        '    for(int j = 0; j < 14; j++){',
        '      float tt = (float(j) + 0.5 + (hash21(gl_FragCoord.xy + float(j) * 3.7) - 0.5) * 0.7) * (20.0 / 14.0);',
        '      vec3 p = ro + rd * tt;',
        '      vec3 toL = p - L;',
        '      float distL = length(toL);',
        '      float spot = pow(max(dot(toL / max(distL, 0.001), Ld), 0.0), pw);',
        '      float gobo = 0.72 + 0.28 * sin(p.x * 2.2 + t * 0.35) * cos(p.z * 0.45);',
        '      acc += spot * gobo * exp(-distL * att);',
        '    }',
        '    vol = (acc / 14.0) * vstr;',
        '    if(u_mode == 3){',
        '      float cy = uv.y - (0.04 + u_ptr.y * 0.08);',
        '      float streak = exp(-abs(cy) * 34.0) * exp(-abs(uv.x - u_ptr.x * 0.25) * 1.4);',
        '      float flareCore = exp(-length(uv - vec2(u_ptr.x * 0.25, 0.04 + u_ptr.y * 0.08)) * 5.2);',
        '      anamorphic = streak * 0.42 + flareCore * 0.28;',
        '    }',
        '  }',
        '',
        '  /* Subtle cinema dust motes in volumetric light */',
        '  float mote = 0.0;',
        '  vec2 mUv = uv * 9.0 + vec2(t * 0.06, -t * 0.04);',
        '  vec2 mId = floor(mUv);',
        '  vec2 mF = fract(mUv) - 0.5;',
        '  float rnd = hash21(mId);',
        '  if(rnd > 0.86){',
        '    vec2 offs = vec2(sin(t * 0.6 + rnd * 20.0), cos(t * 0.5 + rnd * 14.0)) * 0.22;',
        '    float dm = length(mF - offs);',
        '    mote = smoothstep(0.06, 0.0, dm) * (0.25 + vol * 1.6) * u_grain;',
        '  }',
        '',
        '  /* Compose achromatic studio palette (Dark <-> Light smooth mix) */',
        '  vec3 bgDark = vec3(0.036, 0.036, 0.043);',
        '  vec3 bgLight = vec3(0.916, 0.910, 0.892);',
        '  vec3 lineDark = vec3(0.92, 0.915, 0.895);',
        '  vec3 lineLight = vec3(0.11, 0.11, 0.125);',
        '',
        '  float lineEnergy = clamp(setLine * 0.46 + floorLine * 0.36 + wallLine * 0.26, 0.0, 1.0);',
        '  if(u_mode == 2){',
        '    lineEnergy = clamp(setLine * 0.78 + floorLine * 0.60 + wallLine * 0.46, 0.0, 1.0);',
        '  }',
        '',
        '  vec3 darkCol = bgDark + lineDark * lineEnergy * 0.55 + vec3(0.96, 0.95, 0.92) * (vol * 0.95 + anamorphic + mote * 0.5);',
        '  vec3 lightCol = bgLight - (bgLight - lineLight) * lineEnergy * 0.46 + vec3(1.0, 0.995, 0.98) * (vol * 0.52 + anamorphic * 0.55) - vec3(0.06) * mote;',
        '',
        '  /* Blueprint framing crosshairs in mode 2 */',
        '  if(u_mode == 2){',
        '    float ch = (1.0 - smoothstep(0.0, 0.0018, abs(uv.x))) * smoothstep(0.14, 0.0, abs(uv.y))',
        '             + (1.0 - smoothstep(0.0, 0.0018, abs(uv.y))) * smoothstep(0.14, 0.0, abs(uv.x));',
        '    darkCol += lineDark * ch * 0.35;',
        '    lightCol -= (bgLight - lineLight) * ch * 0.35;',
        '  }',
        '',
        '  vec3 col = mix(darkCol, lightCol, u_light);',
        '',
        '  /* 35mm film grain */',
        '  float gr = (hash21(gl_FragCoord.xy + fract(t * 24.0) * 191.0) - 0.5) * 0.065 * u_grain;',
        '  col += gr;',
        '',
        '  /* Subtle anamorphic cinema letterbox shadow in mode 3 */',
        '  if(u_mode == 3){',
        '    float bar = smoothstep(0.36, 0.48, abs(uv.y));',
        '    col = mix(col, mix(vec3(0.02), vec3(0.76, 0.75, 0.72), u_light), bar * 0.55);',
        '  }',
        '',
        '  fragColor = vec4(clamp(col, 0.0, 1.0), 1.0);',
        '}'
      ].join('\n');

      function compile(type, src) {
        var sh = gl.createShader(type);
        gl.shaderSource(sh, src);
        gl.compileShader(sh);
        if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
          gl.deleteShader(sh);
          return null;
        }
        return sh;
      }

      var vs = compile(gl.VERTEX_SHADER, VS);
      var fs = compile(gl.FRAGMENT_SHADER, FS);
      if (!vs || !fs) {
        initCanvas2D();
        return;
      }

      var prog = gl.createProgram();
      gl.attachShader(prog, vs);
      gl.attachShader(prog, fs);
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
        initCanvas2D();
        return;
      }

      var buf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0);
      gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      gl.useProgram(prog);

      var uRes = gl.getUniformLocation(prog, 'u_res');
      var uTime = gl.getUniformLocation(prog, 'u_time');
      var uPtr = gl.getUniformLocation(prog, 'u_ptr');
      var uScroll = gl.getUniformLocation(prog, 'u_scroll');
      var uMode = gl.getUniformLocation(prog, 'u_mode');
      var uGrid = gl.getUniformLocation(prog, 'u_grid');
      var uGrain = gl.getUniformLocation(prog, 'u_grain');
      var uLight = gl.getUniformLocation(prog, 'u_light');

      function resize() {
        var dpr = Math.min(window.devicePixelRatio || 1, 1.5);
        var w = Math.max(1, Math.floor(heroEl.clientWidth * dpr));
        var h = Math.max(1, Math.floor(heroEl.clientHeight * dpr));
        if (canvas.width !== w || canvas.height !== h) {
          canvas.width = w;
          canvas.height = h;
          gl.viewport(0, 0, w, h);
        }
      }

      resize();
      window.addEventListener('resize', resize, { passive: true });

      var last = performance.now();
      function frame(now) {
        requestAnimationFrame(frame);
        if (!state.visible) {
          last = now;
          return;
        }
        var dt = Math.min(0.05, (now - last) * 0.001);
        last = now;
        state.reduced = isReduced();
        if (!state.reduced) {
          state.time += dt;
        }
        state.px += (state.tx - state.px) * 0.06;
        state.py += (state.ty - state.py) * 0.06;
        state.light += (state.targetLight - state.light) * 0.1;

        gl.uniform2f(uRes, canvas.width, canvas.height);
        gl.uniform1f(uTime, state.time);
        gl.uniform2f(uPtr, state.px, state.py);
        gl.uniform1f(uScroll, state.scroll);
        gl.uniform1i(uMode, state.mode);
        gl.uniform1f(uGrid, state.grid);
        gl.uniform1f(uGrain, state.grain);
        gl.uniform1f(uLight, state.light);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      }

      requestAnimationFrame(frame);
    }

    function initCanvas2D() {
      var ctx = canvas.getContext('2d');
      if (!ctx) return;

      function resize() {
        var dpr = Math.min(window.devicePixelRatio || 1, 1.5);
        canvas.width = Math.max(1, Math.floor(heroEl.clientWidth * dpr));
        canvas.height = Math.max(1, Math.floor(heroEl.clientHeight * dpr));
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
      resize();
      window.addEventListener('resize', resize, { passive: true });

      var last = performance.now();
      function draw(now) {
        requestAnimationFrame(draw);
        if (!state.visible) {
          last = now;
          return;
        }
        var dt = Math.min(0.05, (now - last) * 0.001);
        last = now;
        state.reduced = isReduced();
        if (!state.reduced) state.time += dt;
        state.px += (state.tx - state.px) * 0.06;
        state.py += (state.ty - state.py) * 0.06;
        state.light += (state.targetLight - state.light) * 0.1;

        var w = heroEl.clientWidth;
        var h = heroEl.clientHeight;
        var isLight = state.light > 0.5;
        ctx.fillStyle = isLight ? '#E9E7E1' : '#08080A';
        ctx.fillRect(0, 0, w, h);

        var vx = w * 0.5 + state.px * 44 + Math.sin(state.time * 0.3) * 14;
        var vy = h * 0.46 - state.py * 24 - state.scroll * 30;

        /* Volumetric beam */
        if (state.mode !== 2) {
          var grad;
          if (state.mode === 0) {
            grad = ctx.createRadialGradient(w * 0.18, h * 0.1, 20, w * 0.5, h * 0.6, w * 0.75);
          } else if (state.mode === 1) {
            grad = ctx.createRadialGradient(vx, vy, 10, vx, vy, w * 0.52);
          } else {
            grad = ctx.createLinearGradient(0, vy - 50, 0, vy + 50);
            grad.addColorStop(0, 'rgba(255,255,255,0)');
            grad.addColorStop(0.5, isLight ? 'rgba(255,255,255,0.45)' : 'rgba(242,241,238,0.22)');
            grad.addColorStop(1, 'rgba(255,255,255,0)');
          }
          if (state.mode !== 3) {
            grad.addColorStop(0, isLight ? 'rgba(255,255,255,0.55)' : 'rgba(242,241,238,0.22)');
            grad.addColorStop(1, 'rgba(255,255,255,0)');
          }
          ctx.fillStyle = grad;
          ctx.fillRect(0, 0, w, h);
        }

        /* Perspective studio corridor frames */
        var strokeAlpha = (state.mode === 2 ? 0.34 : 0.2) * (0.4 + state.grid * 0.8);
        ctx.strokeStyle = isLight
          ? 'rgba(17,17,19,' + strokeAlpha + ')'
          : 'rgba(242,241,238,' + strokeAlpha + ')';
        ctx.lineWidth = 1;

        for (var i = 0; i < 8; i++) {
          var depth = ((i + (state.time * 0.18) % 1) / 8);
          var scale = Math.pow(depth, 1.6);
          var fw = w * 0.92 * scale;
          var fh = h * 0.86 * scale;
          ctx.strokeRect(vx - fw * 0.5, vy - fh * 0.5, fw, fh);
        }

        /* Radial floor perspective rays */
        ctx.beginPath();
        for (var r = -6; r <= 6; r++) {
          ctx.moveTo(vx, vy);
          ctx.lineTo(vx + r * (w * 0.16), h);
        }
        ctx.stroke();
      }
      requestAnimationFrame(draw);
    }

    return {
      setMode: function (modeId) {
        state.mode = Number(modeId) || 0;
      },
      setGrid: function (val) {
        state.grid = Math.max(0, Math.min(1, Number(val)));
      },
      setGrain: function (val) {
        state.grain = Math.max(0, Math.min(1, Number(val)));
      },
      setTheme: function (isDark) {
        state.targetLight = isDark ? 0 : 1;
      }
    };
  }

  global.ARTCHOI_STAGE = {
    createCinemaStage: createCinemaStage
  };
})(window);
