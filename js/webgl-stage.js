/* ============================================================
   ARTCHOI-AI v2.0 — Persistent Full-Viewport 3D WebGL2 Cinema Engine
   - Continuous scroll-driven 3D camera flight through soundstage gates
   - 4 Director Lighting Modes: NOIR KEY / ANAMORPHIC / HOLOGRAM / ECLIPSE
   - Real-time Tungsten Volumetric Beams, Anamorphic Flares, 3D Bokeh Dust
   - High-impact 3D-projected Canvas2D fallback
   ============================================================ */

(function (global) {
  'use strict';

  function createCinemaStage(canvas) {
    if (!canvas) return null;

    var docEl = document.documentElement;
    var camZEl = document.getElementById('hudCamZ');
    var headerCamEl = document.getElementById('headerCamZ');

    var state = {
      mode: 0,
      exposure: 0.72,
      speed: 0.65,
      light: docEl.dataset.theme === 'light' ? 1 : 0,
      targetLight: docEl.dataset.theme === 'light' ? 1 : 0,
      px: 0,
      py: 0,
      tx: 0,
      ty: 0,
      scroll: 0,
      targetScroll: 0,
      time: 0,
      reduced: false
    };

    function isReduced() {
      return (
        docEl.dataset.motion === 'reduced' ||
        (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)
      );
    }

    window.addEventListener(
      'pointermove',
      function (e) {
        if (state.reduced) return;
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
        var maxS = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
        state.targetScroll = Math.max(0, Math.min(1, (window.scrollY || 0) / maxS));
      },
      { passive: true }
    );

    function updateCamTelemetry() {
      var zMeters = (4.2 + state.scroll * 44.0 + Math.sin(state.time * 0.4) * 0.3).toFixed(1);
      var txt = 'CAM Z +' + zMeters.padStart(4, '0') + 'M';
      if (camZEl) camZEl.textContent = txt;
      if (headerCamEl) headerCamEl.textContent = 'Z ' + zMeters + 'M';
    }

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
      initCanvas3D();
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
        'uniform float u_exp;',
        'uniform float u_light;',
        '',
        'mat2 rot(float a){ float s=sin(a), c=cos(a); return mat2(c,-s,s,c); }',
        'float hash21(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }',
        'float sdBox2(vec2 p, vec2 b){ vec2 d=abs(p)-b; return length(max(d,0.0))+min(max(d.x,d.y),0.0); }',
        'float sdBox3(vec3 p, vec3 b){ vec3 q=abs(p)-b; return length(max(q,0.0))+min(max(q.x,max(q.y,q.z)),0.0); }',
        '',
        '/* Infinite 3D Cinema Soundstage Portals + Orbiting Monolith Slabs */',
        'float mapStage(vec3 p, float t){',
        '  float sp = 4.2;',
        '  float cell = floor(p.z / sp);',
        '  vec3 q = p;',
        '  q.z = mod(p.z, sp) - sp * 0.5;',
        '  /* Gentle spiral twist along Z as camera flies deeper */',
        '  q.xy *= rot(sin(cell * 0.35 + t * 0.12) * 0.08);',
        '  /* Main illuminated soundstage frame gate */',
        '  float gate = length(vec2(abs(sdBox2(q.xy, vec2(2.35, 1.52))), q.z));',
        '  /* Side rigging rails */',
        '  float rail = min(length(vec2(q.x - 2.95, q.z)), length(vec2(q.x + 2.95, q.z)));',
        '  /* Floating rotating cinema monolith frames on left/right */',
        '  vec3 m = q - vec3(sign(q.x) * 1.95, sin(cell + t * 0.4) * 0.45, 0.0);',
        '  m.xz *= rot(t * 0.35 + cell * 0.7);',
        '  float slab = abs(sdBox3(m, vec3(0.32, 0.72, 0.04))) - 0.008;',
        '  return min(min(gate, rail), slab);',
        '}',
        '',
        'void main(){',
        '  vec2 uv = (gl_FragCoord.xy - 0.5 * u_res) / max(u_res.y, 1.0);',
        '  float t = u_time;',
        '  /* Camera flies continuously forward along -Z driven by scroll + gentle cruise */',
        '  float flightZ = -u_scroll * 32.0 - t * 0.75;',
        '  vec3 ro = vec3(',
        '    u_ptr.x * 0.95 + sin(t * 0.25 + u_scroll * 4.0) * 0.35,',
        '    u_ptr.y * 0.48 + cos(t * 0.20 + u_scroll * 3.0) * 0.16,',
        '    flightZ',
        '  );',
        '  vec3 ta = vec3(u_ptr.x * 0.35, u_ptr.y * 0.20, flightZ - 9.0);',
        '  vec3 f = normalize(ta - ro);',
        '  vec3 r = normalize(cross(f, vec3(0.0, 1.0, 0.0)));',
        '  vec3 u = cross(r, f);',
        '  /* Subtle cinematic Dutch roll reacting to mouse X */',
        '  uv *= rot(u_ptr.x * -0.055);',
        '  vec3 rd = normalize(f * 1.38 + r * uv.x + u * uv.y);',
        '',
        '  /* Raymarch 3D gates & monoliths */',
        '  float td = 0.2, dmin = 1e9, tmin = 0.2, glowAcc = 0.0;',
        '  for(int i = 0; i < 42; i++){',
        '    vec3 p = ro + rd * td;',
        '    float d = mapStage(p, t);',
        '    if(d < dmin){ dmin = d; tmin = td; }',
        '    glowAcc += exp(-d * 14.0) * exp(-td * 0.09) * 0.042;',
        '    if(d < 0.002) break;',
        '    td += max(d * 0.72, 0.04);',
        '    if(td > 26.0) break;',
        '  }',
        '  float lw = 0.006 + 0.0018 * tmin;',
        '  float wire = (1.0 - smoothstep(0.0, lw, dmin)) * exp(-tmin * 0.055);',
        '',
        '  /* Perspective cinema soundstage floor grid */',
        '  float floorGrid = 0.0;',
        '  float floorGlow = 0.0;',
        '  if(rd.y < -0.005){',
        '    float tf = (-1.65 - ro.y) / rd.y;',
        '    if(tf > 0.0 && tf < 36.0){',
        '      vec3 pf = ro + rd * tf;',
        '      vec2 c = pf.xz * 0.75;',
        '      vec2 w = fwidth(c) * 1.25;',
        '      vec2 l = 1.0 - smoothstep(vec2(0.0), w, abs(fract(c) - 0.5));',
        '      floorGrid = max(l.x, l.y) * exp(-tf * 0.085);',
        '      floorGlow = exp(-abs(pf.x - u_ptr.x * 1.6) * 0.9) * exp(-tf * 0.09);',
        '    }',
        '  }',
        '',
        '  /* Volumetric Spotlight & Anamorphic Optical Flares */',
        '  vec2 lightPos = vec2(u_ptr.x * 0.42 + sin(t * 0.3) * 0.16, 0.18 + u_ptr.y * 0.24);',
        '  vec2 dL = uv - lightPos;',
        '  float spot = exp(-length(dL) * 2.2) * (0.65 + 0.35 * sin(t * 0.7));',
        '  /* Diagonal gobo shaft */',
        '  float shaftAngle = dot(normalize(uv - vec2(-0.65, 0.75)), normalize(vec2(0.75, -0.65)));',
        '  float shaft = pow(max(shaftAngle, 0.0), 10.0) * (0.5 + 0.5 * sin(uv.x * 14.0 + t * 0.6));',
        '  /* Anamorphic horizontal streak */',
        '  float streak = exp(-abs(dL.y) * 42.0) * exp(-abs(dL.x) * 1.35);',
        '  float streak2 = exp(-abs(uv.y + lightPos.y * 0.6) * 55.0) * exp(-abs(uv.x) * 1.8) * 0.55;',
        '',
        '  /* 3D Depth Bokeh Dust Particles (3 parallax layers) */',
        '  float bokeh = 0.0;',
        '  for(int k = 0; k < 3; k++){',
        '    float fk = float(k + 1);',
        '    vec2 puv = uv * (4.5 * fk) + vec2(t * 0.08 * fk - u_ptr.x * 0.6 * fk, -u_scroll * 4.0 * fk - t * 0.06 * fk);',
        '    vec2 id = floor(puv);',
        '    vec2 fuv = fract(puv) - 0.5;',
        '    float r0 = hash21(id + fk * 19.3);',
        '    if(r0 > 0.80){',
        '      vec2 off = vec2(sin(t * 0.8 + r0 * 30.0), cos(t * 0.7 + r0 * 21.0)) * 0.26;',
        '      float rad = 0.05 + 0.09 * fract(r0 * 17.0);',
        '      float d = length(fuv - off);',
        '      bokeh += smoothstep(rad, rad * 0.15, d) * (0.55 / fk);',
        '    }',
        '  }',
        '',
        '  /* Mode-specific Cinema Color Grading (NO purple cliché — Tungsten / Silver / Blueprint) */',
        '  vec3 tungsten = vec3(0.92, 0.69, 0.36);',
        '  vec3 ivory = vec3(0.96, 0.94, 0.89);',
        '  vec3 coolSilver = vec3(0.74, 0.84, 0.94);',
        '  vec3 col = vec3(0.028, 0.028, 0.036);',
        '',
        '  if(u_mode == 0){',
        '    /* NOIR KEY: Deep obsidian soundstage + balanced tungsten spotlight & golden bokeh */',
        '    col += ivory * wire * 0.56;',
        '    col += tungsten * (glowAcc * 0.96 + floorGlow * 0.30 + spot * 0.28 + shaft * 0.18);',
        '    col += ivory * floorGrid * 0.20;',
        '    col += mix(ivory, tungsten, 0.65) * bokeh * 0.78;',
        '    col += tungsten * streak * 0.20;',
        '  } else if(u_mode == 1){',
        '    /* ANAMORPHIC: Dramatic widescreen streaks + silver-blue optical flares */',
        '    col += coolSilver * wire * 0.58;',
        '    col += coolSilver * (streak * 0.88 + streak2 * 0.60 + spot * 0.30);',
        '    col += tungsten * (glowAcc * 0.88 + floorGlow * 0.28);',
        '    col += coolSilver * floorGrid * 0.26 + ivory * bokeh * 0.72;',
        '  } else if(u_mode == 2){',
        '    /* HOLOGRAM: High-contrast wireframe stage + travelling laser scanline */',
        '    float scan = exp(-abs(uv.y - sin(t * 0.9) * 0.42) * 32.0);',
        '    col += ivory * wire * 0.88;',
        '    col += tungsten * (floorGrid * 0.56 + glowAcc * 0.95 + scan * 0.34);',
        '    col += ivory * bokeh * 0.46;',
        '  } else {',
        '    /* ECLIPSE: Dramatic central rim halo + billowing volumetric haze */',
        '    float ring = exp(-abs(length(uv - lightPos * 0.35) - 0.26) * 26.0);',
        '    float halo = exp(-length(uv - lightPos * 0.35) * 3.4);',
        '    col += tungsten * (ring * 0.98 + halo * 0.38 + glowAcc * 0.95);',
        '    col += ivory * (wire * 0.42 + bokeh * 0.74 + floorGrid * 0.18);',
        '  }',
        '',
        '  /* Apply Exposure control */',
        '  col *= (0.36 + u_exp * 0.72);',
        '',
        '  /* Light Theme inversion blend (Archival Silver-Gelatin) */',
        '  if(u_light > 0.01){',
        '    float lum = dot(col, vec3(0.299, 0.587, 0.114));',
        '    vec3 paperCol = mix(vec3(0.935, 0.928, 0.905), vec3(0.14, 0.11, 0.08), clamp(lum * 0.88, 0.0, 0.82));',
        '    paperCol += vec3(0.16, 0.10, 0.02) * (spot * 0.35 + streak * 0.25);',
        '    col = mix(col, paperCol, u_light);',
        '  }',
        '',
        '  /* 35mm Analog Film Grain */',
        '  float grain = (hash21(gl_FragCoord.xy + fract(t * 24.0) * 197.0) - 0.5) * 0.045;',
        '  col += grain;',
        '',
        '  /* Subtle 2.39:1 cinema letterbox framing in ANAMORPHIC mode */',
        '  if(u_mode == 1){',
        '    float lb = smoothstep(0.38, 0.47, abs(uv.y));',
        '    col = mix(col, vec3(0.02, 0.02, 0.025), lb * (1.0 - u_light * 0.65));',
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
        initCanvas3D();
        return;
      }

      var prog = gl.createProgram();
      gl.attachShader(prog, vs);
      gl.attachShader(prog, fs);
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
        initCanvas3D();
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
      var uExp = gl.getUniformLocation(prog, 'u_exp');
      var uLight = gl.getUniformLocation(prog, 'u_light');

      function resize() {
        var dpr = Math.min(window.devicePixelRatio || 1, 1.35);
        var w = Math.max(1, Math.floor(window.innerWidth * dpr));
        var h = Math.max(1, Math.floor(window.innerHeight * dpr));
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
        var dt = Math.min(0.05, (now - last) * 0.001);
        last = now;
        state.reduced = isReduced();
        if (!state.reduced) {
          state.time += dt * (0.4 + state.speed * 1.2);
        }
        state.px += (state.tx - state.px) * 0.065;
        state.py += (state.ty - state.py) * 0.065;
        state.scroll += (state.targetScroll - state.scroll) * 0.08;
        state.light += (state.targetLight - state.light) * 0.09;

        updateCamTelemetry();

        gl.uniform2f(uRes, canvas.width, canvas.height);
        gl.uniform1f(uTime, state.time);
        gl.uniform2f(uPtr, state.px, state.py);
        gl.uniform1f(uScroll, state.scroll);
        gl.uniform1i(uMode, state.mode);
        gl.uniform1f(uExp, state.exposure);
        gl.uniform1f(uLight, state.light);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      }
      requestAnimationFrame(frame);
    }

    /* High-Impact 3D-Projected Canvas2D Fallback */
    function initCanvas3D() {
      var ctx = canvas.getContext('2d');
      if (!ctx) return;

      var particles = [];
      for (var i = 0; i < 85; i++) {
        particles.push({
          x: (Math.random() - 0.5) * 14,
          y: (Math.random() - 0.5) * 9,
          z: Math.random() * 24 + 1,
          r: Math.random() * 2.8 + 0.8
        });
      }

      function resize() {
        var dpr = Math.min(window.devicePixelRatio || 1, 1.5);
        canvas.width = Math.max(1, Math.floor(window.innerWidth * dpr));
        canvas.height = Math.max(1, Math.floor(window.innerHeight * dpr));
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
      resize();
      window.addEventListener('resize', resize, { passive: true });

      var last = performance.now();
      function draw(now) {
        requestAnimationFrame(draw);
        var dt = Math.min(0.05, (now - last) * 0.001);
        last = now;
        state.reduced = isReduced();
        if (!state.reduced) state.time += dt * (0.4 + state.speed * 1.2);
        state.px += (state.tx - state.px) * 0.065;
        state.py += (state.ty - state.py) * 0.065;
        state.scroll += (state.targetScroll - state.scroll) * 0.08;
        state.light += (state.targetLight - state.light) * 0.09;
        updateCamTelemetry();

        var w = window.innerWidth;
        var h = window.innerHeight;
        var isLight = state.light > 0.5;
        ctx.fillStyle = isLight ? '#EFEDE7' : '#070709';
        ctx.fillRect(0, 0, w, h);

        var cx = w * 0.5 + state.px * 85;
        var cy = h * 0.48 - state.py * 55;

        /* Volumetric tungsten / anamorphic beam */
        var glow = ctx.createRadialGradient(cx, cy, 12, cx, cy, Math.max(w, h) * 0.65);
        if (state.mode === 1) {
          glow.addColorStop(0, 'rgba(176, 208, 240, 0.28)');
          glow.addColorStop(0.45, 'rgba(221, 168, 91, 0.12)');
        } else {
          glow.addColorStop(0, 'rgba(221, 168, 91, 0.30)');
          glow.addColorStop(0.5, 'rgba(221, 168, 91, 0.07)');
        }
        glow.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = glow;
        ctx.fillRect(0, 0, w, h);

        /* 3D Flying Soundstage Gates */
        var travel = state.scroll * 16 + state.time * 1.3;
        for (var g = 0; g < 11; g++) {
          var z = ((g * 2.2 - (travel % 2.2)) + 24.2) % 24.2 + 0.6;
          var scale = 5.4 / z;
          var gw = w * 0.58 * scale;
          var gh = h * 0.54 * scale;
          var rotAngle = Math.sin(g * 0.5 + state.time * 0.25) * 0.07 + state.px * -0.05;
          var alpha = Math.max(0, Math.min(0.75, (1 - z / 24) * 0.85 * state.exposure));

          ctx.save();
          ctx.translate(cx, cy);
          ctx.rotate(rotAngle);
          ctx.strokeStyle = isLight
            ? 'rgba(18, 18, 21, ' + alpha * 0.45 + ')'
            : g % 2 === 0
              ? 'rgba(221, 168, 91, ' + alpha + ')'
              : 'rgba(244, 240, 232, ' + alpha * 0.55 + ')';
          ctx.lineWidth = Math.max(0.7, scale * 0.9);
          ctx.strokeRect(-gw * 0.5, -gh * 0.5, gw, gh);
          ctx.restore();
        }

        /* Anamorphic flare streak */
        if (state.mode === 1 || state.mode === 0) {
          var sGrad = ctx.createLinearGradient(0, cy, w, cy);
          sGrad.addColorStop(0, 'rgba(221,168,91,0)');
          sGrad.addColorStop(0.5, state.mode === 1 ? 'rgba(190,220,255,0.45)' : 'rgba(221,168,91,0.22)');
          sGrad.addColorStop(1, 'rgba(221,168,91,0)');
          ctx.fillStyle = sGrad;
          ctx.fillRect(0, cy - 2, w, 4);
        }

        /* 3D Bokeh Dust Particles */
        for (var p = 0; p < particles.length; p++) {
          var pt = particles[p];
          var pz = ((pt.z - travel * 0.7) % 24 + 24) % 24 + 0.5;
          var pScale = 4.2 / pz;
          var sx = cx + pt.x * 72 * pScale;
          var sy = cy + pt.y * 72 * pScale;
          var pr = pt.r * pScale * 1.4;
          var pa = Math.max(0, Math.min(0.85, (1 - pz / 24) * 0.85));
          ctx.beginPath();
          ctx.arc(sx, sy, pr, 0, Math.PI * 2);
          ctx.fillStyle = isLight
            ? 'rgba(158, 106, 35, ' + pa * 0.45 + ')'
            : 'rgba(240, 196, 127, ' + pa + ')';
          ctx.fill();
        }
      }
      requestAnimationFrame(draw);
    }

    return {
      setMode: function (modeId) {
        state.mode = Number(modeId) || 0;
      },
      setExposure: function (val) {
        state.exposure = Math.max(0.1, Math.min(1.2, Number(val)));
      },
      setSpeed: function (val) {
        state.speed = Math.max(0, Math.min(1.5, Number(val)));
      },
      setTheme: function (isLight) {
        state.targetLight = isLight ? 1 : 0;
      }
    };
  }

  global.ARTCHOI_STAGE = {
    createCinemaStage: createCinemaStage
  };
})(window);
