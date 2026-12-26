/* ============================================================
   LIQUID LIGHT — WebGL2 Raymarched 3D Morphing Liquid Sculpture
   Materials:
   0 = PORCELAIN (Warm Alabaster Ceramic + Brushed Champagne Gold)
   1 = CELADON   (Korean Goryeo Jade-Glass Translucency)
   2 = OBSIDIAN  (Volcanic Glass + Molten Bronze Specular)
   3 = MERCURY   (Liquid Chrome + Subtle Optical Prism Rim)
   ============================================================ */

(function (global) {
  'use strict';

  function createLiquidSculpture(canvas) {
    if (!canvas) return null;

    var state = {
      mat: 0,
      px: 0,
      py: 0,
      tx: 0,
      ty: 0,
      pulse: 0,
      time: 0,
      visible: true
    };

    var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    canvas.addEventListener(
      'pointermove',
      function (e) {
        var r = canvas.getBoundingClientRect();
        state.tx = ((e.clientX - r.left) / Math.max(r.width, 1) - 0.5) * 2;
        state.ty = -((e.clientY - r.top) / Math.max(r.height, 1) - 0.5) * 2;
      },
      { passive: true }
    );

    canvas.addEventListener('pointerdown', function () {
      state.pulse = 1.0;
    });

    window.addEventListener(
      'scroll',
      function () {
        var rect = canvas.getBoundingClientRect();
        state.visible = rect.bottom > -80;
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
        'uniform float u_pulse;',
        'uniform int u_mat;',
        '',
        'mat2 rot(float a){ float s=sin(a), c=cos(a); return mat2(c,-s,s,c); }',
        'float smin(float a, float b, float k){',
        '  float h = max(k - abs(a - b), 0.0) / k;',
        '  return min(a, b) - h * h * k * 0.25;',
        '}',
        '',
        '/* Raymarched 3D Morphing Liquid Sculpture (5 orbiting organic metaballs + ripple) */',
        'float map(vec3 p){',
        '  float t = u_time;',
        '  p.xz *= rot(t * 0.24 + u_ptr.x * 0.65);',
        '  p.yz *= rot(sin(t * 0.18) * 0.22 - u_ptr.y * 0.45);',
        '  float ripple = sin(length(p) * 9.0 - t * 6.5) * 0.055 * u_pulse;',
        '  float core = length(p) - (0.92 + sin(t * 0.9) * 0.05 + ripple);',
        '  vec3 p1 = p - vec3(sin(t * 0.85) * 0.72, cos(t * 0.62) * 0.52, sin(t * 0.5) * 0.45);',
        '  vec3 p2 = p - vec3(-cos(t * 0.72) * 0.68, sin(t * 0.9) * 0.48, -cos(t * 0.6) * 0.52);',
        '  vec3 p3 = p - vec3(cos(t * 0.55) * 0.42, -cos(t * 0.78) * 0.70, sin(t * 0.82) * 0.58);',
        '  vec3 p4 = p - vec3(u_ptr.x * 0.75, u_ptr.y * 0.55, 0.35);',
        '  float d = smin(core, length(p1) - 0.56, 0.62);',
        '  d = smin(d, length(p2) - 0.52, 0.58);',
        '  d = smin(d, length(p3) - 0.46, 0.54);',
        '  d = smin(d, length(p4) - 0.38, 0.55);',
        '  /* Subtle sculptural flutes */',
        '  d += sin(p.x * 5.0 + t * 0.8) * sin(p.y * 5.0 - t * 0.6) * 0.028;',
        '  return d;',
        '}',
        '',
        'vec3 calcNormal(vec3 p){',
        '  vec2 e = vec2(0.0025, -0.0025);',
        '  return normalize(',
        '    e.xyy * map(p + e.xyy) +',
        '    e.yyx * map(p + e.yyx) +',
        '    e.yxy * map(p + e.yxy) +',
        '    e.xxx * map(p + e.xxx)',
        '  );',
        '}',
        '',
        '/* Studio environment reflection map */',
        'vec3 envMap(vec3 dir, int mat){',
        '  float y = dir.y * 0.5 + 0.5;',
        '  float band = smoothstep(0.35, 0.62, sin(dir.x * 3.5 + dir.z * 2.5));',
        '  if(mat == 0){',
        '    /* Porcelain sunlit gallery */',
        '    vec3 sky = mix(vec3(0.84, 0.78, 0.70), vec3(0.99, 0.97, 0.94), y);',
        '    return sky + vec3(0.95, 0.68, 0.42) * band * 0.25;',
        '  } else if(mat == 1){',
        '    /* Goryeo Celadon mist */',
        '    vec3 sky = mix(vec3(0.56, 0.70, 0.65), vec3(0.93, 0.97, 0.95), y);',
        '    return sky + vec3(0.78, 0.92, 0.86) * band * 0.28;',
        '  } else if(mat == 2){',
        '    /* Obsidian & molten bronze */',
        '    vec3 sky = mix(vec3(0.04, 0.035, 0.045), vec3(0.24, 0.18, 0.14), y);',
        '    return sky + vec3(0.95, 0.62, 0.30) * pow(band, 2.0) * 0.95;',
        '  } else {',
        '    /* Liquid chrome mercury */',
        '    vec3 sky = mix(vec3(0.06, 0.08, 0.11), vec3(0.88, 0.92, 0.97), pow(y, 1.4));',
        '    return sky + vec3(0.65, 0.78, 0.92) * band * 0.42;',
        '  }',
        '}',
        '',
        'void main(){',
        '  vec2 uv = (gl_FragCoord.xy - 0.5 * u_res) / max(u_res.y, 1.0);',
        '  /* Offset sculpture slightly right-center on wide desktop */',
        '  float aspect = u_res.x / max(u_res.y, 1.0);',
        '  vec2 puv = uv - vec2(aspect > 1.25 ? 0.14 : 0.0, 0.02);',
        '',
        '  /* Background gallery wall gradient */',
        '  vec3 bg;',
        '  if(u_mat == 0) bg = mix(vec3(0.92, 0.89, 0.84), vec3(0.97, 0.955, 0.925), uv.y + 0.5);',
        '  else if(u_mat == 1) bg = mix(vec3(0.85, 0.90, 0.87), vec3(0.94, 0.96, 0.95), uv.y + 0.5);',
        '  else if(u_mat == 2) bg = mix(vec3(0.04, 0.038, 0.046), vec3(0.09, 0.075, 0.068), uv.y + 0.5);',
        '  else bg = mix(vec3(0.05, 0.06, 0.075), vec3(0.11, 0.13, 0.16), uv.y + 0.5);',
        '',
        '  /* Soft architectural floor shadow glow */',
        '  float halo = exp(-length(puv) * 2.1);',
        '  if(u_mat == 0) bg += vec3(0.05, 0.025, 0.0) * halo;',
        '  else if(u_mat == 1) bg += vec3(0.0, 0.05, 0.04) * halo;',
        '  else if(u_mat == 2) bg += vec3(0.22, 0.12, 0.04) * halo;',
        '  else bg += vec3(0.12, 0.16, 0.22) * halo;',
        '',
        '  vec3 ro = vec3(0.0, 0.0, 3.65);',
        '  vec3 rd = normalize(vec3(puv, -1.45));',
        '',
        '  float td = 0.0;',
        '  bool hit = false;',
        '  for(int i = 0; i < 64; i++){',
        '    vec3 p = ro + rd * td;',
        '    float d = map(p);',
        '    if(d < 0.002){ hit = true; break; }',
        '    td += d * 0.85;',
        '    if(td > 7.5) break;',
        '  }',
        '',
        '  vec3 col = bg;',
        '  if(hit){',
        '    vec3 pos = ro + rd * td;',
        '    vec3 n = calcNormal(pos);',
        '    vec3 v = -rd;',
        '    vec3 l1 = normalize(vec3(0.75 + u_ptr.x * 0.5, 0.85 + u_ptr.y * 0.4, 0.9));',
        '    vec3 l2 = normalize(vec3(-0.85, -0.35, 0.6));',
        '    vec3 refl = reflect(rd, n);',
        '    float fres = pow(1.0 - max(dot(n, v), 0.0), 3.4);',
        '    float diff1 = max(dot(n, l1), 0.0);',
        '    float diff2 = max(dot(n, l2), 0.0);',
        '    float spec = pow(max(dot(reflect(-l1, n), v), 0.0), 48.0);',
        '    vec3 env = envMap(refl, u_mat);',
        '',
        '    if(u_mat == 0){',
        '      /* Warm Porcelain Ceramic + Champagne Gold Rim */',
        '      vec3 base = vec3(0.95, 0.91, 0.84);',
        '      col = base * (0.38 + diff1 * 0.58 + diff2 * 0.16);',
        '      col = mix(col, env, 0.34 + fres * 0.48);',
        '      col += vec3(0.95, 0.64, 0.34) * fres * 0.42 + vec3(1.0, 0.96, 0.90) * spec * 0.72;',
        '    } else if(u_mat == 1){',
        '      /* Goryeo Celadon Jade-Glass */',
        '      vec3 base = vec3(0.42, 0.65, 0.58);',
        '      float sss = pow(max(dot(-l1, rd), 0.0), 2.0) * 0.35 + (1.0 - max(dot(n, v), 0.0)) * 0.35;',
        '      col = base * (0.35 + diff1 * 0.52) + vec3(0.62, 0.86, 0.78) * sss;',
        '      col = mix(col, env, 0.32 + fres * 0.55);',
        '      col += vec3(0.92, 1.0, 0.96) * spec * 0.85;',
        '    } else if(u_mat == 2){',
        '      /* Obsidian Volcanic Glass + Molten Bronze Rim */',
        '      vec3 base = vec3(0.05, 0.045, 0.055);',
        '      col = base + env * (0.48 + fres * 0.92);',
        '      col += vec3(0.96, 0.62, 0.28) * (fres * 0.85 + spec * 1.15);',
        '    } else {',
        '      /* Liquid Chrome Mercury with Subtle Optical Prism Rim */',
        '      vec3 envR = envMap(reflect(rd, normalize(n + vec3(0.025, 0.0, 0.0))), u_mat);',
        '      vec3 envB = envMap(reflect(rd, normalize(n - vec3(0.025, 0.0, 0.0))), u_mat);',
        '      col = vec3(envR.r, env.g, envB.b) * (0.68 + fres * 0.55);',
        '      col += vec3(0.95, 0.98, 1.0) * spec * 1.15;',
        '    }',
        '    /* Crisp anti-aliased edge blend */',
        '    float edge = smoothstep(0.0, 0.14, dot(n, v));',
        '    col = mix(bg, col, 0.28 + 0.72 * edge);',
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
      var uPulse = gl.getUniformLocation(prog, 'u_pulse');
      var uMat = gl.getUniformLocation(prog, 'u_mat');

      function resize() {
        var dpr = Math.min(window.devicePixelRatio || 1, 1.4);
        var w = Math.max(1, Math.floor(canvas.clientWidth * dpr));
        var h = Math.max(1, Math.floor(canvas.clientHeight * dpr));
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
        if (!reduced) state.time += dt;
        state.px += (state.tx - state.px) * 0.07;
        state.py += (state.ty - state.py) * 0.07;
        state.pulse *= 0.94;

        gl.uniform2f(uRes, canvas.width, canvas.height);
        gl.uniform1f(uTime, state.time);
        gl.uniform2f(uPtr, state.px, state.py);
        gl.uniform1f(uPulse, state.pulse);
        gl.uniform1i(uMat, state.mat);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      }
      requestAnimationFrame(frame);
    }

    function initCanvas2D() {
      var ctx = canvas.getContext('2d');
      if (!ctx) return;
      function resize() {
        var dpr = Math.min(window.devicePixelRatio || 1, 1.5);
        canvas.width = Math.max(1, Math.floor(canvas.clientWidth * dpr));
        canvas.height = Math.max(1, Math.floor(canvas.clientHeight * dpr));
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
      resize();
      window.addEventListener('resize', resize, { passive: true });

      var palettes = [
        ['#F5F2EB', '#E6D6BE', '#B36A34'],
        ['#EBF0EC', '#95C1B5', '#2E6F62'],
        ['#0B0A0C', '#2E231C', '#D79654'],
        ['#0E1013', '#526072', '#DDE6F0']
      ];

      function draw(now) {
        requestAnimationFrame(draw);
        if (!state.visible) return;
        state.time = now * 0.001;
        state.px += (state.tx - state.px) * 0.07;
        state.py += (state.ty - state.py) * 0.07;

        var w = canvas.clientWidth;
        var h = canvas.clientHeight;
        var pal = palettes[state.mat] || palettes[0];
        ctx.fillStyle = pal[0];
        ctx.fillRect(0, 0, w, h);

        var cx = w * (w > 900 ? 0.58 : 0.5) + state.px * 45;
        var cy = h * 0.48 - state.py * 35;
        for (var i = 0; i < 4; i++) {
          var a = state.time * (0.7 + i * 0.2) + i * 1.6;
          var bx = cx + Math.cos(a) * (70 + i * 18);
          var by = cy + Math.sin(a * 1.2) * (55 + i * 14);
          var r = Math.min(w, h) * (0.22 - i * 0.025);
          var g = ctx.createRadialGradient(bx - r * 0.3, by - r * 0.3, r * 0.08, bx, by, r);
          g.addColorStop(0, pal[2]);
          g.addColorStop(0.55, pal[1]);
          g.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(bx, by, r, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      requestAnimationFrame(draw);
    }

    return {
      setMaterial: function (id) {
        state.mat = Number(id) || 0;
        state.pulse = 0.85;
      }
    };
  }

  global.LIQUID_SCULPTURE = {
    createLiquidSculpture: createLiquidSculpture
  };
})(window);
