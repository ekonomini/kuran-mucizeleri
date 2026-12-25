/* ================= 2.5B ÇOKLU ADIM WEBGL2 DİORAMA, KATMAN AYRIŞTIRMA & CANLI FİZİK MOTORU =================
   - 37 figüratif konuda her adım (1..N) için ayrı hiper-fotogerçekçi plaka:
     * Adım 1: gorseller/konu/<id>.webp  (+ gorseller/depth/<id>.webp)
     * Adım 2..N: gorseller/adim/<id>-<step>.webp  (+ gorseller/depth/adim/<id>-<step>.webp)
   - Çift dokulu (dual-texture) WebGL2 shader ile adım geçişlerinde 3B katman ayrıştırmalı
     (depth-stratified peel/settle) morphing ve altın topoğrafik tarama dalgası.
   - 60fps sürekli canlı bilimsel hareket katmanı (.dio-fx): meteor, yörünge, pulsar demeti,
     iç dalga, manto konveksiyonu, sinir atımı, biyometrik tarama, akustik perde vb.
   - Film şeridi (.dio-strip) ile herhangi bir adıma tek tıkla doğrudan geçiş.
   - Tebbet & Kevser dini hassasiyet gereği fotoğrafsız 6 farklı canlı kutsal geometri sahnesi sunar. */

(function () {
  const SACRED_IDS = new Set(['tebbet', 'kevser']);

  const THEME_MAP = {
    'dag-kazik': 'alpine', 'dag-hareket': 'alpine', 'yukselme': 'alpine', 'geri-donduren': 'alpine', 'yeralti': 'alpine',
    'berzah': 'ocean', 'dalga': 'ocean', 'sudan': 'ocean', 'bulut': 'ocean', 'aci': 'ocean',
    'demir': 'ember', 'tavan': 'ember', 'petrol': 'ember',
    'genisleme': 'cosmic', 'ayrilma': 'cosmic', 'yorunge': 'cosmic', 'direksiz': 'cosmic',
    'zaman': 'cosmic', 'pulsar': 'cosmic', 'gul': 'cosmic', 'uclar': 'cosmic', 'uyku': 'cosmic', 'yuvarlak': 'cosmic',
    'irem': 'desert', 'firavun': 'desert', 'hiyeroglif': 'desert', 'rum': 'desert',
    'korunmusluk': 'desert', 'meydan-okuma': 'desert', 'sayisal': 'desert', 'giris': 'desert',
    'embriyo': 'bio', 'meni': 'bio', 'on-lob': 'bio', 'ciftler': 'bio', 'ruzgar': 'bio',
    'ari': 'bio', 'orumcek': 'bio', 'parmak-izi': 'bio'
  };

  const VARIANT_VIEWS = [
    null,
    { f: [0.30, 0.36], z: 1.24, objPos: '24% 30%', cssFilter: 'contrast(1.08) saturate(0.88) brightness(0.96)' },
    { f: [0.70, 0.38], z: 1.28, objPos: '78% 34%', cssFilter: 'contrast(1.12) sepia(0.18) brightness(0.95)' },
    { f: [0.50, 0.72], z: 1.26, objPos: '50% 80%', cssFilter: 'contrast(1.18) brightness(0.90) saturate(0.94)' },
    { f: [0.32, 0.64], z: 1.30, objPos: '28% 68%', cssFilter: 'contrast(1.14) sepia(0.12) brightness(0.98)' },
    { f: [0.66, 0.52], z: 1.18, objPos: '70% 50%', cssFilter: 'contrast(1.10) saturate(0.82) brightness(1.02)' }
  ];

  function hasBespokePlate(id, stepIdx) {
    if (SACRED_IDS.has(id)) return false;
    if (stepIdx <= 0) return true;
    const set = window.KM_ADIM_SET;
    if (set && typeof set.has === 'function') {
      return set.has(`${id}-${stepIdx + 1}`);
    }
    return false;
  }

  function getStepAssets(id, stepIdx) {
    const kmRoot = window.KM_ROOT || './';
    if (SACRED_IDS.has(id)) return { img: '', depth: '', variant: 0 };
    const baseImg = (typeof KRESIM !== 'undefined' && KRESIM[id]) ? KRESIM[id] : `${kmRoot}gorseller/konu/${id}.webp`;
    const baseDepth = `${kmRoot}gorseller/depth/${id}.webp`;
    if (stepIdx <= 0) {
      return { img: baseImg, depth: baseDepth, variant: 0 };
    }
    if (!hasBespokePlate(id, stepIdx)) {
      return { img: baseImg, depth: baseDepth, variant: ((stepIdx - 1) % 5) + 1 };
    }
    const sno = stepIdx + 1;
    return {
      img: `${kmRoot}gorseller/adim/${id}-${sno}.webp`,
      depth: `${kmRoot}gorseller/depth/adim/${id}-${sno}.webp`,
      variant: 0
    };
  }

  function getStepSpec(id, stepIdx, stepMeta) {
    const isEn = document.documentElement.lang === 'en';
    const data = window.KM_STEPS_DATA && window.KM_STEPS_DATA[id];
    const variant = (!SACRED_IDS.has(id) && stepIdx > 0 && !hasBespokePlate(id, stepIdx))
      ? ((stepIdx - 1) % 5) + 1
      : 0;
    const vv = variant ? VARIANT_VIEWS[variant] : null;
    if (data && data.length) {
      const base = data[Math.min(stepIdx, data.length - 1)];
      const pins = (base.p || []).map(item => ({
        u: item.u, v: item.v, lx: item.lx, ly: item.ly,
        t: isEn ? (item.te || item.t) : item.t,
        s: isEn ? (item.se || item.s) : item.s
      }));
      return {
        f: vv ? vv.f.slice() : (base.f || [0.5, 0.48]),
        z: vv ? Math.max(base.z || 1.05, vv.z) : (base.z || 1.05),
        p: pins,
        variant
      };
    }
    const cleanT = (stepMeta && (stepMeta.t || stepMeta.n) || '').split('·')[0].trim().slice(0, 26);
    const cleanS = (stepMeta && stepMeta.n && stepMeta.t ? stepMeta.n : (stepMeta && stepMeta.k ? stepMeta.k.split('·')[0].trim() : '')).slice(0, 42);
    const angles = [
      { f: [0.49, 0.46], z: 1.04, u: 0.46, v: 0.44, lx: 0.27, ly: 0.26 },
      { f: [0.51, 0.46], z: 1.08, u: 0.56, v: 0.44, lx: 0.73, ly: 0.26 },
      { f: [0.49, 0.52], z: 1.10, u: 0.44, v: 0.54, lx: 0.27, ly: 0.74 },
      { f: [0.51, 0.50], z: 1.08, u: 0.58, v: 0.52, lx: 0.73, ly: 0.74 }
    ];
    const a = angles[stepIdx % angles.length];
    return {
      f: vv ? vv.f.slice() : a.f,
      z: vv ? vv.z : a.z,
      p: cleanT ? [{ u: a.u, v: a.v, lx: a.lx, ly: a.ly, t: cleanT, s: cleanS }] : [],
      variant
    };
  }

  // ---- Çift Dokulu WebGL2 3B Katman Ayrıştırmalı Shader ----
  const VS_SRC = `
    attribute vec2 aPos;
    varying vec2 vUv;
    void main() {
      vUv = aPos * 0.5 + 0.5;
      gl_Position = vec4(aPos, 0.0, 1.0);
    }
  `;

  const FS_SRC = `
    precision mediump float;
    varying vec2 vUv;
    uniform sampler2D uImgA;
    uniform sampler2D uDepthA;
    uniform sampler2D uImgB;
    uniform sampler2D uDepthB;
    uniform vec2 uRes;
    uniform vec2 uImgSizeA;
    uniform vec2 uImgSizeB;
    uniform vec2 uPointer;
    uniform vec2 uFocusA;
    uniform vec2 uFocusB;
    uniform float uZoomA;
    uniform float uZoomB;
    uniform float uMix;
    uniform float uDir;
    uniform float uTime;
    uniform float uStrength;
    uniform float uVariantA;
    uniform float uVariantB;

    vec2 coverUv(vec2 uv, vec2 res, vec2 imgSize, float zoom, vec2 focus) {
      vec2 screen = res / max(res.y, 1.0);
      vec2 tex = imgSize / max(imgSize.y, 1.0);
      float sAsp = screen.x / max(screen.y, 0.001);
      float tAsp = tex.x / max(tex.y, 0.001);
      vec2 scale = sAsp > tAsp ? vec2(1.0, tAsp / sAsp) : vec2(sAsp / tAsp, 1.0);
      vec2 p = (uv - 0.5) * scale / max(zoom, 1.0);
      vec2 fOff = (focus - 0.5) * (1.0 - 1.0 / max(zoom, 1.0)) * 0.85;
      return vec2(0.5 + p.x + fOff.x, 0.5 - p.y + fOff.y);
    }

    vec4 sampleLayered(sampler2D imgT, sampler2D depT, vec2 baseUv, vec2 shift, float peelOffset, float variant) {
      float d0 = texture2D(depT, clamp(baseUv, 0.002, 0.998)).r;
      // 3 katmanlı jeolojik/optik ayrışma (geçiş sırasında ve derinlik-katman varyantlarında)
      float tier = step(0.34, d0) + step(0.67, d0) - 1.0; // -1, 0, +1
      float isVar = step(0.5, variant);
      // Varyant modunda ön/orta/arka katmanları kalıcı olarak hafifçe ayrıştır
      float varAngle = variant * 1.37;
      vec2 varExplode = isVar * vec2(sin(varAngle) * 0.019 * tier, cos(varAngle * 0.7) * 0.022 * tier);
      vec2 peel = vec2(peelOffset * tier * 0.032, peelOffset * (d0 - 0.48) * 0.055) + varExplode;
      vec2 uv = baseUv - shift * (d0 - 0.34) + peel;
      float d1 = texture2D(depT, clamp(uv, 0.002, 0.998)).r;
      uv = baseUv - shift * (mix(d0, d1, 0.65) - 0.34) + peel * 0.85;
      float d2 = texture2D(depT, clamp(uv, 0.002, 0.998)).r;
      uv = clamp(baseUv - shift * (d2 - 0.34) + peel * 0.72, 0.002, 0.998);
      vec3 col = texture2D(imgT, uv).rgb;
      float eps = 0.006;
      float dx = texture2D(depT, clamp(uv + vec2(eps, 0.0), 0.002, 0.998)).r - texture2D(depT, clamp(uv - vec2(eps, 0.0), 0.002, 0.998)).r;
      float dy = texture2D(depT, clamp(uv + vec2(0.0, eps), 0.002, 0.998)).r - texture2D(depT, clamp(uv - vec2(0.0, eps), 0.002, 0.998)).r;
      vec3 norm = normalize(vec3(-dx * 3.8, dy * 3.8, 1.0));
      vec3 lightDir = normalize(vec3(0.42 + uPointer.x * 0.75 + sin(uTime * 0.55) * 0.12, 0.52 - uPointer.y * 0.55, 0.85));
      float spec = pow(max(dot(norm, lightDir), 0.0), 14.0);
      col += vec3(0.95, 0.77, 0.44) * spec * smoothstep(0.18, 0.85, d2) * 0.095;

      // Bespoke plaka beklenirken (V4.1) katman-analiz optik tonlama ve altın topoğrafik izohipsler
      if (isVar > 0.5) {
        float luma = dot(col, vec3(0.299, 0.587, 0.114));
        float e1 = (d2 - 0.34) / 0.018;
        float e2 = (d2 - 0.67) / 0.018;
        float edgeTier = max(exp(-e1 * e1), exp(-e2 * e2));
        float topoFreq = variant > 3.5 ? 11.0 : 8.5;
        float topoLine = smoothstep(0.90, 0.985, abs(sin((d2 + sin(uTime * 0.25) * 0.008) * 3.14159265 * topoFreq)));
        float gradEdge = clamp(length(vec2(dx, dy)) * 5.2, 0.0, 1.0);
        if (variant < 1.5) {
          // 1: Soğuk arduvaz-altın derinlik kesiti
          col = mix(col, vec3(luma * 0.78, luma * 0.92, luma * 1.06), 0.36);
          col += vec3(0.42, 0.78, 0.82) * edgeTier * 0.18 + vec3(0.90, 0.72, 0.38) * topoLine * 0.10;
        } else if (variant < 2.5) {
          // 2: Sıcak kehribar kabartma vurgusu
          col = mix(col * 1.04, vec3(luma * 1.12, luma * 0.94, luma * 0.74), 0.32);
          col += vec3(0.94, 0.74, 0.36) * (edgeTier * 0.22 + gradEdge * 0.16);
        } else if (variant < 3.5) {
          // 3: Yüksek kontrast obsidyen tabaka röntgeni
          col = pow(max(col, vec3(0.001)), vec3(1.18)) * 0.94;
          col = mix(col, vec3(luma * 0.82, luma * 0.86, luma * 0.94), 0.28);
          col += vec3(0.92, 0.74, 0.40) * (topoLine * 0.15 + edgeTier * 0.26);
        } else if (variant < 4.5) {
          // 4: Altın topoğrafik katman ayrımı
          col = mix(col, vec3(luma * 1.04, luma * 0.95, luma * 0.82), 0.24);
          col += vec3(0.95, 0.78, 0.42) * (topoLine * 0.18 + edgeTier * 0.20 + gradEdge * 0.12);
        } else {
          // 5: Genişletilmiş sentez görünümü (sakin arduvaz-kehribar)
          col = mix(col, vec3(luma * 0.88, luma * 0.92, luma * 0.98), 0.30);
          col += vec3(0.88, 0.72, 0.44) * (edgeTier * 0.16 + spec * 0.25);
        }
        // Katmanlar arası zarif derinlik gölge dikişi
        col *= 1.0 - edgeTier * 0.10;
      }
      return vec4(col, d2);
    }

    void main() {
      vec2 drift = vec2(sin(uTime * 0.48) * 0.0055, cos(uTime * 0.35) * 0.0038);
      vec2 shift = (uPointer + drift) * uStrength;

      float m = clamp(uMix, 0.0, 1.0);
      float breathe = sin(uTime * 0.8) * 0.008;
      vec2 uvB = coverUv(vUv, uRes, uImgSizeB, uZoomB * (1.0 + breathe), uFocusB);
      vec4 resB = sampleLayered(uImgB, uDepthB, uvB, shift, (1.0 - m) * -uDir, uVariantB);

      vec3 col = resB.rgb;
      if (m < 0.998) {
        vec2 uvA = coverUv(vUv, uRes, uImgSizeA, uZoomA * (1.0 + breathe), uFocusA);
        vec4 resA = sampleLayered(uImgA, uDepthA, uvA, shift, m * uDir, uVariantA);
        // Doğal optik derinlik ağırlıklı geçiş (yapay sarı tarama parlaması olmadan)
        float blend = m * m * (3.0 - 2.0 * m);
        float depthBias = (1.0 - resB.a) * 0.32 + blend * 0.68;
        float cut = smoothstep(blend - 0.26, blend + 0.26, depthBias);
        col = mix(resA.rgb, resB.rgb, clamp(blend * 0.72 + cut * 0.28, 0.0, 1.0));
        // Çok hafif sinematik pozlama oturuşu
        float dip = 1.0 - sin(m * 3.14159265) * 0.06;
        col *= dip;
      }

      // Sinematik obsidyen kenar vinyeti
      vec2 vig = vUv - 0.5;
      float vf = 1.0 - dot(vig, vig) * 0.68;
      col *= clamp(vf, 0.44, 1.05);
      gl_FragColor = vec4(col, 1.0);
    }
  `;

  function compileShader(gl, type, src) {
    const sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) { gl.deleteShader(sh); return null; }
    return sh;
  }

  function createWebGLRenderer(canvas) {
    const opts = { alpha: false, antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: false };
    let gl = null;
    try { gl = canvas.getContext('webgl2', opts) || canvas.getContext('webgl', opts) || canvas.getContext('experimental-webgl', opts); }
    catch (e) { gl = null; }
    if (!gl) return null;
    const vs = compileShader(gl, gl.VERTEX_SHADER, VS_SRC);
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, FS_SRC);
    if (!vs || !fs) return null;
    const prog = gl.createProgram();
    gl.attachShader(prog, vs); gl.attachShader(prog, fs); gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      gl.deleteProgram(prog); gl.deleteShader(vs); gl.deleteShader(fs); return null;
    }
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const locPos = gl.getAttribLocation(prog, 'aPos');
    gl.enableVertexAttribArray(locPos);
    gl.vertexAttribPointer(locPos, 2, gl.FLOAT, false, 0, 0);

    const U = {};
    ['uImgA','uDepthA','uImgB','uDepthB','uRes','uImgSizeA','uImgSizeB','uPointer','uFocusA','uFocusB','uZoomA','uZoomB','uMix','uDir','uTime','uStrength','uVariantA','uVariantB'].forEach(k => {
      U[k] = gl.getUniformLocation(prog, k);
    });
    gl.uniform1i(U.uImgA, 0);
    gl.uniform1i(U.uDepthA, 1);
    gl.uniform1i(U.uImgB, 2);
    gl.uniform1i(U.uDepthB, 3);

    const allocated = [];
    const makeTex = fillByte => {
      const t = gl.createTexture();
      allocated.push(t);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([fillByte, fillByte, fillByte, 255]));
      return t;
    };
    const defaultImgTex = makeTex(10), defaultDepTex = makeTex(110);

    return {
      gl, prog, U, defaultImgTex, defaultDepTex,
      createStepTex(fillByte) {
        return makeTex(fillByte);
      },
      uploadToTex(tex, source) {
        if (!tex || !source) return;
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
      },
      bindPair(imgA, depA, imgB, depB) {
        gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, imgA || defaultImgTex);
        gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, depA || defaultDepTex);
        gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, imgB || defaultImgTex);
        gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, depB || defaultDepTex);
      },
      destroy() {
        try {
          allocated.forEach(t => gl.deleteTexture(t));
          gl.deleteBuffer(buf); gl.deleteProgram(prog);
          gl.deleteShader(vs); gl.deleteShader(fs);
          const ext = gl.getExtension('WEBGL_lose_context');
          if (ext) ext.loseContext();
        } catch (e) {}
      }
    };
  }

  // ---- 60fps 41-Konu & Adım Duyarlı (stepF) Birebir Fiziksel/Tarihsel Ana Sahne Animasyon Motoru (.dio-fx) ----
  // Sıfır jenerik gruplama: her konunun her adımı plaka kompozisyonunu bozmadan kendi gerçek fiziksel hikayesini canlandırır.
  const cl01 = x => Math.max(0, Math.min(1, x));
  const lerpN = (a, b, u) => a + (b - a) * u;
  const wStep = (stepF, k, span) => cl01(1 - Math.abs(stepF - k) / (span || 0.92));
  const fxRng = seed => {
    let s = seed || 53;
    return () => (s = (s * 16807) % 2147483647) / 2147483647;
  };
  const FX_SEEDS = Array.from({ length: 64 }, (_, i) => {
    const r = fxRng(911 + i * 17);
    return [r(), r(), r(), r() * 6.283];
  });

  function glowDot(ctx, x, y, r, rgb, a) {
    if (a <= 0.01) return;
    const g = ctx.createRadialGradient(x, y, 0.3, x, y, r * 2.8);
    g.addColorStop(0, `rgba(255,248,224,${Math.min(1, a * 1.15).toFixed(3)})`);
    g.addColorStop(0.38, `rgba(${rgb},${(a * 0.72).toFixed(3)})`);
    g.addColorStop(1, `rgba(${rgb},0)`);
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(x, y, r * 2.8, 0, 6.283); ctx.fill();
  }

  function miniGlyph(ctx, kind, x, y, s, col, lw) {
    ctx.save();
    ctx.translate(x, y);
    ctx.strokeStyle = col;
    ctx.lineWidth = lw || 1.3;
    const r = s * 0.42;
    ctx.beginPath();
    switch (kind % 6) {
      case 0: ctx.rect(-r * 0.6, -r * 0.6, r * 1.2, r * 1.2); break; // P (hasır)
      case 1: ctx.arc(0, r * 0.35, r * 0.72, Math.PI, 0, false); ctx.closePath(); break; // T (somun)
      case 2: ctx.ellipse(-r * 0.15, 0, r * 0.48, r * 0.32, -0.2, 0, 6.283); ctx.moveTo(r * 0.25, 0); ctx.lineTo(r * 0.75, r * 0.45); break; // O (kement)
      case 3: ctx.moveTo(-r * 0.8, r * 0.5); ctx.lineTo(r * 0.8, r * 0.5); ctx.lineTo(r * 0.4, 0); ctx.lineTo(-r * 0.3, 0); ctx.lineTo(-r * 0.45, -r * 0.45); break; // L (aslan)
      case 4: ctx.moveTo(0, r * 0.8); ctx.lineTo(0, -r * 0.7); ctx.quadraticCurveTo(r * 0.5, -r * 0.8, r * 0.35, 0); break; // Y (kamış)
      default: ctx.moveTo(-r * 0.15, r * 0.8); ctx.lineTo(-r * 0.15, -r * 0.5); ctx.arc(r * 0.12, -r * 0.5, r * 0.27, Math.PI, 0, false); ctx.lineTo(r * 0.39, 0); break; // S (asa)
    }
    ctx.stroke();
    ctx.restore();
  }

  function drawLiveFx(ctx, W, H, t, id, stepF) {
    ctx.clearRect(0, 0, W, H);
    if (!W || !H) return;
    const gold = '229,182,100';
    const warm = '248,212,118';
    const bone = '244,241,234';
    const cyan = '126,216,226';
    const sky = '152,212,252';
    const ember = '238,142,78';
    const sand = '218,182,126';
    const rose = '222,98,92';
    const cx = W * 0.5, cy = H * 0.5, R = Math.min(W, H) * 0.34;
    const st = Math.round(stepF);

    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    switch (id) {
      case 'ruzgar': {
        // 0: Çiçekte erkek & dişi kutup parıltısı ve eşleşme yayı
        const a0 = wStep(stepF, 0);
        if (a0 > 0.01) {
          [[0.29, 0.46], [0.72, 0.45]].forEach(([ux, uy], k) => {
            const p = 0.5 + 0.5 * Math.sin(t * 2.2 + k * Math.PI);
            glowDot(ctx, W * ux, H * uy, 11 + p * 6, warm, 0.26 * a0);
          });
          ctx.strokeStyle = `rgba(${warm},${(0.28 * a0).toFixed(3)})`; ctx.lineWidth = 1.2; ctx.setLineDash([5, 6]);
          ctx.beginPath(); ctx.moveTo(W * 0.33, H * 0.45); ctx.quadraticCurveTo(cx, H * 0.32, W * 0.68, H * 0.45); ctx.stroke();
          ctx.setLineDash([]);
        }
        // 1: POLEN YOLCULUĞU — sol çiçeğin anterlerinden sağ çiçeğin stigmasına uçan 44 ışıklı altın polen ve rüzgâr akımları!
        const a1 = wStep(stepF, 1);
        if (a1 > 0.01) {
          for (let s = 0; s < 4; s++) {
            const yOff = (s - 1.5) * H * 0.045;
            ctx.strokeStyle = `rgba(${warm},${((0.14 + 0.08 * Math.sin(t * 2 + s)) * a1).toFixed(3)})`;
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            ctx.moveTo(W * 0.27, H * 0.46 + yOff * 0.5);
            ctx.bezierCurveTo(W * 0.42, H * 0.30 + yOff + Math.sin(t * 1.8 + s) * 8, W * 0.58, H * 0.50 + yOff - Math.cos(t * 1.6 + s) * 8, W * 0.74, H * 0.43 + yOff * 0.4);
            ctx.stroke();
          }
          for (let i = 0; i < 44; i++) {
            const [u0, v0, sp, ph] = FX_SEEDS[i];
            const u = (t * (0.24 + sp * 0.22) + u0) % 1;
            const x0 = W * (0.25 + (i % 5) * 0.022), y0 = H * (0.37 + v0 * 0.19);
            const x1 = W * (0.71 + (i % 3) * 0.022), y1 = H * (0.38 + (v0 - 0.5) * 0.10);
            const c1x = W * 0.44, c1y = H * (0.24 + v0 * 0.20) + Math.sin(t * 2.2 + ph) * 10;
            const c2x = W * 0.60, c2y = H * (0.48 - v0 * 0.16) + Math.cos(t * 2.0 + ph) * 8;
            const q = 1 - u;
            const px = q*q*q*x0 + 3*q*q*u*c1x + 3*q*u*u*c2x + u*u*u*x1;
            const py = q*q*q*y0 + 3*q*q*u*c1y + 3*q*u*u*c2y + u*u*u*y1;
            const env = Math.sin(u * Math.PI);
            glowDot(ctx, px, py, 1.8 + (i % 3) * 0.7, warm, (0.35 + 0.60 * env) * a1);
          }
        }
        // 2: Köpüklenen deniz — dalga sırtlarından sıçrayan 38 tuz/köpük damlacığı
        const a2 = wStep(stepF, 2);
        if (a2 > 0.01) {
          for (let i = 0; i < 38; i++) {
            const [u0, v0, sp, ph] = FX_SEEDS[i];
            const p = (t * (0.42 + sp * 0.35) + u0) % 1;
            const bx = W * (0.14 + v0 * 0.72) + Math.sin(p * 5 + ph) * 12;
            const by = H * 0.68 - Math.sin(p * Math.PI * 0.85) * H * (0.16 + sp * 0.16);
            glowDot(ctx, bx, by, 1.6 + sp * 1.1, cyan, (1 - p * 0.75) * 0.72 * a2);
          }
        }
        // 3: Yükselen parçacıklar — yukarı dönerek yükselen toz & tuz aerosolleri
        const a3 = wStep(stepF, 3);
        if (a3 > 0.01) {
          for (let i = 0; i < 36; i++) {
            const [u0, v0, sp, ph] = FX_SEEDS[i];
            const p = (t * (0.26 + sp * 0.20) + u0) % 1;
            const x = W * (0.22 + v0 * 0.56) + Math.sin(p * 9 + ph + t) * 22;
            const y = lerpN(H * 0.84, H * 0.14, p);
            glowDot(ctx, x, y, 1.7 + (i % 2) * 0.8, i % 2 ? warm : sky, Math.sin(p * Math.PI) * 0.75 * a3);
          }
        }
        // 4: Buhar toplanır — çekirdekler etrafında büyüyen su buharı yoğunlaşma haleleri
        const a4 = wStep(stepF, 4);
        if (a4 > 0.01) {
          for (let i = 0; i < 20; i++) {
            const [u0, v0, sp, ph] = FX_SEEDS[i];
            const x = cx + (u0 - 0.5) * W * 0.52 + Math.sin(t * 0.9 + ph) * 10;
            const y = cy + (v0 - 0.5) * H * 0.44 + Math.cos(t * 0.8 + ph) * 8;
            const p = (t * (0.4 + sp * 0.3) + u0) % 1;
            glowDot(ctx, x, y, 2.0, bone, 0.65 * a4);
            ctx.strokeStyle = `rgba(${sky},${((1 - p) * 0.46 * a4).toFixed(3)})`;
            ctx.lineWidth = 1.2;
            ctx.beginPath(); ctx.arc(x, y, 3 + p * 18, 0, 6.283); ctx.stroke();
          }
        }
        // 5: İki yorum — solda altın polen akışı, sağda yoğunlaşan yağmur damlaları
        const a5 = wStep(stepF, 5);
        if (a5 > 0.01) {
          for (let i = 0; i < 22; i++) {
            const [u0, v0, sp] = FX_SEEDS[i];
            const u = (t * (0.32 + sp * 0.2) + u0) % 1;
            const lx = lerpN(W * 0.10, W * 0.45, u), ly = H * (0.44 + (v0 - 0.5) * 0.22) - Math.sin(u * Math.PI) * 28;
            glowDot(ctx, lx, ly, 1.8, warm, Math.sin(u * Math.PI) * 0.72 * a5);
            const rx = W * (0.56 + v0 * 0.34), ry = lerpN(H * 0.26, H * 0.82, u);
            ctx.strokeStyle = `rgba(${sky},${(0.52 * a5).toFixed(3)})`; ctx.lineWidth = 1.3;
            ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 3, ry + 11); ctx.stroke();
          }
        }
        break;
      }

      case 'bulut': {
        // 0: Ağır bulutlar — süzülen yoğun nem şeritleri
        const a0 = wStep(stepF, 0);
        if (a0 > 0.01) {
          for (let i = 0; i < 4; i++) {
            const x = ((t * (18 + i * 5) + i * W * 0.3) % (W + 220)) - 110;
            const y = H * (0.34 + i * 0.10);
            const g = ctx.createLinearGradient(x - 100, y, x + 100, y);
            g.addColorStop(0, `rgba(${sky},0)`); g.addColorStop(0.5, `rgba(${sky},${(0.14 * a0).toFixed(3)})`); g.addColorStop(1, `rgba(${sky},0)`);
            ctx.fillStyle = g; ctx.fillRect(x - 100, y - 8, 200, 16);
          }
        }
        // 1-2: Rüzgâr sürer ve merkeze birleştirir
        const a12 = Math.max(wStep(stepF, 1), wStep(stepF, 2));
        if (a12 > 0.01) {
          for (let i = 0; i < 28; i++) {
            const [u0, v0, sp, ph] = FX_SEEDS[i];
            const p = (t * (0.28 + sp * 0.18) + u0) % 1;
            const side = i % 2 ? 1 : -1;
            const sx = cx + side * W * 0.46, sy = H * (0.26 + v0 * 0.44);
            const x = lerpN(sx, cx + side * 18, p), y = lerpN(sy, cy + (v0 - 0.5) * 34, p) + Math.sin(p * 6 + ph) * 8;
            glowDot(ctx, x, y, 2.2, sky, Math.sin(p * Math.PI) * 0.62 * a12);
          }
        }
        // 3: Yığılma — kule içinde güçlü yukarı konveksiyon çekiş akımı
        const a3 = wStep(stepF, 3);
        if (a3 > 0.01) {
          for (let i = 0; i < 30; i++) {
            const [u0, v0, sp, ph] = FX_SEEDS[i];
            const p = (t * (0.38 + sp * 0.24) + u0) % 1;
            const x = cx + (v0 - 0.5) * W * 0.26 + Math.sin(p * 8 + ph) * 10;
            const y = lerpN(H * 0.82, H * 0.14, p);
            glowDot(ctx, x, y, 2.0, i % 3 ? sky : warm, Math.sin(p * Math.PI) * 0.72 * a3);
          }
        }
        // 4-5: Yağmur çizgileri, dolu taneleri ve 5. adımda çakan şimşek çatalları!
        const a45 = Math.max(wStep(stepF, 4), wStep(stepF, 5));
        if (a45 > 0.01) {
          for (let i = 0; i < 38; i++) {
            const [u0, v0, sp] = FX_SEEDS[i];
            const isHail = i % 3 === 0;
            const p = (t * (isHail ? 0.82 : 0.68) * (0.7 + sp * 0.5) + u0) % 1;
            const x = W * (0.16 + v0 * 0.68) - p * 18;
            const y = lerpN(H * 0.34, H * 0.94, p);
            if (isHail) {
              ctx.fillStyle = `rgba(240,248,255,${(0.82 * a45).toFixed(3)})`;
              ctx.beginPath(); ctx.arc(x, y, 2.3, 0, 6.283); ctx.fill();
            } else {
              ctx.strokeStyle = `rgba(${sky},${(0.55 * a45).toFixed(3)})`; ctx.lineWidth = 1.3;
              ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 3, y + 12); ctx.stroke();
            }
          }
          const a5 = wStep(stepF, 5);
          if (a5 > 0.05) {
            const flash = Math.pow(Math.max(0, Math.sin(t * 4.4) * Math.sin(t * 10.7)), 12) * a5;
            if (flash > 0.04) {
              ctx.fillStyle = `rgba(218,236,255,${(flash * 0.22).toFixed(3)})`;
              ctx.fillRect(0, 0, W, H);
              ctx.strokeStyle = `rgba(255,250,224,${Math.min(1, flash * 1.5).toFixed(3)})`;
              ctx.lineWidth = 2.2;
              ctx.beginPath();
              ctx.moveTo(cx + 12, H * 0.28); ctx.lineTo(cx - 10, H * 0.44);
              ctx.lineTo(cx + 8, H * 0.52); ctx.lineTo(cx - 16, H * 0.78);
              ctx.moveTo(cx - 10, H * 0.44); ctx.lineTo(cx - 34, H * 0.60);
              ctx.stroke();
            }
          }
        }
        break;
      }

      case 'demir': {
        // 0-1: Güneş yüzeyi kor kıvılcımları ve 15M °C çekirdek plazma girdabı
        const a01 = Math.max(wStep(stepF, 0), wStep(stepF, 1));
        if (a01 > 0.01) {
          for (let i = 0; i < 28; i++) {
            const [u0, v0, sp, ph] = FX_SEEDS[i];
            const ang = t * (st === 1 ? 1.4 : 0.7) * (0.6 + sp * 0.6) + ph;
            const rr = R * (st === 1 ? 0.18 + u0 * 0.48 : 0.42 + u0 * 0.55);
            glowDot(ctx, cx + Math.cos(ang) * rr, cy + Math.sin(ang) * rr, 2.0, i % 2 ? ember : warm, 0.65 * a01);
          }
        }
        // 2: 3 milyar °C dev yıldız katman sıkışması
        const a2 = wStep(stepF, 2);
        if (a2 > 0.01) {
          [0.92, 0.68, 0.46, 0.24].forEach((m, k) => {
            const pulse = 1 - ((t * 0.45 + k * 0.2) % 1) * 0.12;
            ctx.strokeStyle = `rgba(${k === 3 ? bone : ember},${((0.26 + k * 0.1) * a2).toFixed(3)})`;
            ctx.lineWidth = 1.4;
            ctx.beginPath(); ctx.arc(cx, cy, R * m * pulse, 0, 6.283); ctx.stroke();
          });
        }
        // 3: SÜPERNOVA PATLAMASI — dışa yayılan şok dalgası ve 44 akkor demir parçacığı!
        const a3 = wStep(stepF, 3);
        if (a3 > 0.01) {
          const sw = (t * 0.48) % 1;
          ctx.strokeStyle = `rgba(255,232,182,${((1 - sw) * 0.65 * a3).toFixed(3)})`;
          ctx.lineWidth = 2.4 * (1 - sw) + 0.6;
          ctx.beginPath(); ctx.arc(cx, cy, R * (0.15 + sw * 1.45), 0, 6.283); ctx.stroke();
          for (let i = 0; i < 42; i++) {
            const [u0, , sp, ang] = FX_SEEDS[i];
            const p = (t * (0.34 + sp * 0.25) + u0) % 1;
            const d0 = R * (0.12 + p * 1.35), d1 = Math.max(4, d0 - 18);
            ctx.strokeStyle = `rgba(${i % 2 ? warm : ember},${((1 - p * 0.8) * 0.72 * a3).toFixed(3)})`;
            ctx.lineWidth = 1.7;
            ctx.beginPath();
            ctx.moveTo(cx + Math.cos(ang) * d1, cy + Math.sin(ang) * d1);
            ctx.lineTo(cx + Math.cos(ang) * d0, cy + Math.sin(ang) * d0);
            ctx.stroke();
          }
        }
        // 4: Uzaya dağılan demir tozu bulutu
        const a4 = wStep(stepF, 4);
        if (a4 > 0.01) {
          for (let i = 0; i < 32; i++) {
            const [u0, v0, sp] = FX_SEEDS[i];
            const x = ((u0 * W + t * (26 + sp * 24)) % (W + 20)) - 10;
            const y = H * (0.16 + v0 * 0.68) + Math.sin(t + i) * 6;
            glowDot(ctx, x, y, 1.8, i % 2 ? gold : bone, 0.58 * a4);
          }
        }
        // 5: Dünya'ya inen akkor demir meteor izleri
        const a5 = wStep(stepF, 5);
        if (a5 > 0.01) {
          for (let m = 0; m < 4; m++) {
            const p = (t * 0.44 + m * 0.25) % 1;
            const mx = lerpN(W * (0.86 - m * 0.12), W * (0.36 - m * 0.06), p);
            const my = lerpN(H * 0.10, H * 0.68, p);
            const g = ctx.createLinearGradient(mx + 44, my - 32, mx, my);
            g.addColorStop(0, `rgba(${ember},0)`);
            g.addColorStop(1, `rgba(255,238,186,${(Math.sin(p * Math.PI) * 0.85 * a5).toFixed(3)})`);
            ctx.strokeStyle = g; ctx.lineWidth = 2.2;
            ctx.beginPath(); ctx.moveTo(mx + 44, my - 32); ctx.lineTo(mx, my); ctx.stroke();
            glowDot(ctx, mx, my, 2.4, warm, Math.sin(p * Math.PI) * 0.8 * a5);
          }
        }
        break;
      }

      case 'hiyeroglif': {
        if (window.KM_TARIH_FX && typeof window.KM_TARIH_FX.hiyeroglif === 'function') {
          window.KM_TARIH_FX.hiyeroglif(ctx, W, H, t, stepF, document.documentElement.lang === 'en');
          break;
        }
        // 0: Duhân 29 — sakin çöl gecesi yıldız parıltısı ve durgun ufuk
        const a0 = wStep(stepF, 0);
        if (a0 > 0.01) {
          for (let i = 0; i < 22; i++) {
            const [u0, v0, , ph] = FX_SEEDS[i];
            const tw = 0.3 + 0.7 * (0.5 + 0.5 * Math.sin(t * 1.8 + ph));
            glowDot(ctx, u0 * W, v0 * H * 0.52, 1.3, bone, 0.45 * tw * a0);
          }
          ctx.strokeStyle = `rgba(${gold},${(0.28 * a0).toFixed(3)})`; ctx.lineWidth = 1.1;
          ctx.beginPath(); ctx.moveTo(W * 0.08, H * 0.68); ctx.lineTo(W * 0.92, H * 0.68); ctx.stroke();
        }
        // 1: Osiris ağıdı papirüsü — sağdan sola canlı yazılan altın hiyeratik kalem izleri ve meşale parıltısı
        const a1 = wStep(stepF, 1);
        if (a1 > 0.01) {
          const sx = W * (0.18 + ((t * 0.16) % 0.64));
          const pg = ctx.createRadialGradient(sx, cy, 8, sx, cy, R * 0.9);
          pg.addColorStop(0, `rgba(${warm},${(0.18 * a1).toFixed(3)})`); pg.addColorStop(1, `rgba(${warm},0)`);
          ctx.fillStyle = pg; ctx.fillRect(0, 0, W, H);
          for (let r = 0; r < 3; r++) {
            const ry = H * (0.36 + r * 0.11);
            const prog = cl01(((t * 0.45) % 2.2) - r * 0.35);
            ctx.strokeStyle = `rgba(${warm},${(0.42 * a1).toFixed(3)})`; ctx.lineWidth = 1.4;
            ctx.beginPath();
            for (let k = 0; k < Math.floor(16 * prog); k++) {
              const px = W * 0.76 - k * (W * 0.032);
              ctx.moveTo(px, ry - 3); ctx.quadraticCurveTo(px - 5, ry + (k % 2 ? 5 : -5), px - 9, ry);
            }
            ctx.stroke();
          }
        }
        // 2: Unutuluş — diyagonal savrulan 52 kum tanesi ve kabartmaları örten kumul dalgası
        const a2 = wStep(stepF, 2);
        if (a2 > 0.01) {
          for (let i = 0; i < 52; i++) {
            const [u0, v0, sp] = FX_SEEDS[i];
            const px = ((u0 * W + t * (64 + sp * 54)) % (W + 24)) - 12;
            const py = H * (0.20 + v0 * 0.72) + Math.sin(t * 2.5 + i) * 4;
            ctx.fillStyle = `rgba(${sand},${((0.28 + sp * 0.42) * a2).toFixed(3)})`;
            ctx.beginPath(); ctx.arc(px, py, 1.0 + sp * 1.1, 0, 6.283); ctx.fill();
          }
          const yRise = H * (0.72 - 0.10 * (0.5 + 0.5 * Math.sin(t * 0.7)));
          const dg = ctx.createLinearGradient(0, yRise - 16, 0, H);
          dg.addColorStop(0, `rgba(${sand},0)`);
          dg.addColorStop(0.5, `rgba(156,120,74,${(0.24 * a2).toFixed(3)})`);
          dg.addColorStop(1, `rgba(18,14,10,${(0.42 * a2).toFixed(3)})`);
          ctx.fillStyle = dg;
          ctx.beginPath(); ctx.moveTo(0, H);
          for (let x = 0; x <= W; x += 20) ctx.lineTo(x, yRise + Math.sin(x * 0.012 + t * 0.9) * 11);
          ctx.lineTo(W, H); ctx.closePath(); ctx.fill();
        }
        // 3: Rosetta 1799 — 3 yazı kuşağını tarayan oblik fener huzmesi ve kuşak vurgusu
        const a3 = wStep(stepF, 3);
        if (a3 > 0.01) {
          const band = Math.floor(t * 0.85) % 3;
          [0.30, 0.50, 0.70].forEach((uy, i) => {
            const hi = i === band;
            ctx.strokeStyle = `rgba(${warm},${((hi ? 0.58 : 0.18) * a3).toFixed(3)})`;
            ctx.lineWidth = hi ? 1.8 : 1;
            const y = H * uy;
            ctx.beginPath();
            ctx.moveTo(W * 0.20, y - 10); ctx.lineTo(W * 0.17, y - 10); ctx.lineTo(W * 0.17, y + 10); ctx.lineTo(W * 0.20, y + 10);
            ctx.moveTo(W * 0.80, y - 10); ctx.lineTo(W * 0.83, y - 10); ctx.lineTo(W * 0.83, y + 10); ctx.lineTo(W * 0.80, y + 10);
            ctx.stroke();
          });
        }
        // 4: Champollion 1822 — altın kraliyet kartuşu ve içinde sırayla çözülen 6 oyma hiyeroglif!
        const a4 = wStep(stepF, 4);
        if (a4 > 0.01) {
          const rx = Math.min(W * 0.26, 136), ry = Math.min(H * 0.12, 42);
          ctx.strokeStyle = `rgba(${warm},${(0.68 * a4).toFixed(3)})`; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, 6.283); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(cx + rx + 7, cy - ry * 0.9); ctx.lineTo(cx + rx + 7, cy + ry * 0.9); ctx.stroke();
          const actG = Math.floor(t * 1.8) % 6;
          for (let g = 0; g < 6; g++) {
            const gx = cx - rx * 0.68 + g * (rx * 1.36 / 5);
            const hi = g === actG;
            miniGlyph(ctx, g, gx, cy, ry * 0.78, `rgba(${hi ? '255,244,204' : warm},${((hi ? 0.95 : 0.48) * a4).toFixed(3)})`, hi ? 1.8 : 1.2);
            if (hi) glowDot(ctx, gx, cy, 4, warm, 0.45 * a4);
          }
        }
        // 5: Hâmân — taş katman şakul & yükseliş kılavuzları
        const a5 = wStep(stepF, 5);
        if (a5 > 0.01) {
          const scanY = H * (0.80 - ((t * 0.22) % 0.62));
          [0.24, 0.76].forEach(ux => {
            ctx.strokeStyle = `rgba(${gold},${(0.30 * a5).toFixed(3)})`; ctx.lineWidth = 1.1; ctx.setLineDash([4, 6]);
            ctx.beginPath(); ctx.moveTo(W * ux, H * 0.18); ctx.lineTo(W * ux, H * 0.82); ctx.stroke();
            ctx.setLineDash([]);
            glowDot(ctx, W * ux, scanY, 2.4, warm, 0.65 * a5);
          });
        }
        break;
      }

      case 'genisleme': {
        // Merkezden dışa genişleyen 26 sarmal gökada düğümü, metrik dalga ve 5. adımda CMB fon ışıması
        const exp = st <= 1 ? 0.12 : 0.42;
        for (let i = 0; i < 26; i++) {
          const [u0, , sp, ang] = FX_SEEDS[i];
          const p = st <= 1 ? u0 : ((t * exp * (0.4 + sp * 0.4) + u0) % 1);
          const d = R * (0.14 + p * 1.25);
          const gx = cx + Math.cos(ang) * d * 1.2, gy = cy + Math.sin(ang) * d * 0.82;
          const col = (st >= 3 && p > 0.55) ? ember : warm;
          if (st >= 2) {
            ctx.strokeStyle = `rgba(${col},${((1 - p) * 0.34).toFixed(3)})`; ctx.lineWidth = 1.1;
            ctx.beginPath();
            ctx.moveTo(cx + Math.cos(ang) * Math.max(8, d - 18) * 1.2, cy + Math.sin(ang) * Math.max(8, d - 18) * 0.82);
            ctx.lineTo(gx, gy); ctx.stroke();
          }
          glowDot(ctx, gx, gy, 2.1, col, (1 - p * 0.55) * 0.72);
        }
        if (wStep(stepF, 5) > 0.05) {
          const a5 = wStep(stepF, 5);
          for (let k = 0; k < 2; k++) {
            const p = (t * 0.28 + k * 0.5) % 1;
            ctx.strokeStyle = `rgba(${ember},${((1 - p) * 0.42 * a5).toFixed(3)})`; ctx.lineWidth = 2;
            ctx.beginPath(); ctx.ellipse(cx, cy, R * (0.5 + p * 0.85), R * (0.36 + p * 0.6), 0, 0, 6.283); ctx.stroke();
          }
        }
        break;
      }

      case 'ayrilma': {
        // 0-1: Ratk sıkı tekillik; 2: Fatk yarılma şoku; 3: fosil ışıma; 4-5: Duhân gaz sarmalı ve yıldız doğumu
        if (stepF < 1.6) {
          for (let i = 0; i < 28; i++) {
            const [u0, , sp, ph] = FX_SEEDS[i];
            const a = t * (1.8 + sp) + ph, rr = R * (0.06 + u0 * 0.24);
            glowDot(ctx, cx + Math.cos(a) * rr, cy + Math.sin(a) * rr, 2.0, warm, 0.72);
          }
        } else if (stepF < 3.5) {
          const p = (t * 0.42) % 1;
          [-1, 1].forEach(sd => glowDot(ctx, cx + sd * p * R * 0.85, cy, 7, warm, (1 - p * 0.6) * 0.55));
          ctx.strokeStyle = `rgba(${warm},${((1 - p) * 0.52).toFixed(3)})`; ctx.lineWidth = 1.8;
          ctx.beginPath(); ctx.arc(cx, cy, R * (0.15 + p * 1.1), 0, 6.283); ctx.stroke();
        } else {
          for (let i = 0; i < 30; i++) {
            const [u0, v0, sp, ph] = FX_SEEDS[i];
            const a = t * 0.55 * (0.5 + sp) + ph;
            const rr = R * (st === 5 ? (1 - ((t * 0.3 + u0) % 1)) * 0.9 + 0.08 : 0.25 + u0 * 0.85);
            glowDot(ctx, cx + Math.cos(a) * rr * 1.2, cy + Math.sin(a) * rr * 0.75, st === 5 && i < 7 ? 3.2 : 1.8, i < 7 ? warm : ember, 0.62);
          }
        }
        break;
      }

      case 'zaman': {
        // İki farklı hızda akan relativistik kronometre yayları & kütleçekim bükülmesi
        [0, 1].forEach(k => {
          const ox = st >= 2 && st <= 4 ? (k ? R * 0.65 : -R * 0.65) : 0;
          const rad = ox ? R * 0.46 : R * (0.56 + k * 0.32);
          const rate = k === 0 ? 1.8 : 0.55;
          const ang = t * rate - Math.PI / 2;
          ctx.strokeStyle = `rgba(${k ? warm : sky},0.36)`; ctx.lineWidth = 1.4;
          ctx.beginPath(); ctx.arc(cx + ox, cy, rad, 0, 6.283); ctx.stroke();
          const px = cx + ox + Math.cos(ang) * rad, py = cy + Math.sin(ang) * rad;
          ctx.strokeStyle = `rgba(${k ? warm : sky},0.72)`; ctx.lineWidth = 1.8;
          ctx.beginPath(); ctx.moveTo(cx + ox, cy); ctx.lineTo(px, py); ctx.stroke();
          glowDot(ctx, px, py, 2.8, k ? warm : sky, 0.85);
        });
        break;
      }

      case 'gul': {
        // Dönen katmanlı kızıl-altın Rosette Bulutsusu taç yaprakları ve yıldız rüzgârı dalgası
        const petals = st >= 3 ? 8 : 5;
        for (let k = 0; k < petals; k++) {
          const a = k * (6.283 / petals) + t * 0.16;
          ctx.strokeStyle = `rgba(${k % 2 ? rose : warm},0.32)`; ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.ellipse(cx + Math.cos(a) * R * 0.36, cy + Math.sin(a) * R * 0.28, R * 0.46, R * 0.22, a, 0, 6.283);
          ctx.stroke();
        }
        const p = (t * 0.35) % 1;
        ctx.strokeStyle = `rgba(${warm},${((1 - p) * 0.42).toFixed(3)})`; ctx.lineWidth = 1.3;
        ctx.beginPath(); ctx.arc(cx, cy, R * (0.12 + p * 0.95), 0, 6.283); ctx.stroke();
        break;
      }

      case 'pulsar': {
        // Hızla dönen çift deniz feneri pulsar demeti + kalp atışı şok halkaları + 1967 radyo osiloskop izi
        const ang = t * (st >= 3 ? 3.2 : 1.6);
        const flash = Math.pow(Math.max(0, Math.cos(ang)), 12);
        for (let s = 0; s < 2; s++) {
          const a = ang + s * Math.PI;
          const g = ctx.createLinearGradient(cx, cy, cx + Math.cos(a) * W * 0.48, cy + Math.sin(a) * W * 0.48);
          g.addColorStop(0, `rgba(255,248,220,${(0.42 + flash * 0.38).toFixed(3)})`);
          g.addColorStop(1, `rgba(${cyan},0)`);
          ctx.strokeStyle = g; ctx.lineWidth = 9 + flash * 6;
          ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(a) * W * 0.48, cy + Math.sin(a) * W * 0.48); ctx.stroke();
        }
        for (let k = 0; k < 3; k++) {
          const p = (t * 0.72 + k * 0.33) % 1;
          ctx.strokeStyle = `rgba(${warm},${((1 - p) * 0.38).toFixed(3)})`; ctx.lineWidth = 1.4;
          ctx.beginPath(); ctx.arc(cx, cy, 14 + p * R * 1.15, 0, 6.283); ctx.stroke();
        }
        if (wStep(stepF, 2) > 0.05) {
          const a2 = wStep(stepF, 2), yBase = H * 0.78;
          ctx.strokeStyle = `rgba(${warm},${(0.75 * a2).toFixed(3)})`; ctx.lineWidth = 1.7;
          ctx.beginPath();
          for (let i = 0; i <= 72; i++) {
            const u = i / 72, ph = ((u * 4 - t * 1.4) % 1 + 1) % 1;
            const spk = Math.exp(-Math.pow(ph - 0.5, 2) / 0.004) * 32;
            const px = W * (0.18 + u * 0.64), py = yBase - spk;
            if (!i) ctx.moveTo(px, py); else cLine(ctx, px, py);
          }
          ctx.stroke();
        }
        break;
      }

      case 'yorunge': {
        if (wStep(stepF, 2) > 0.35) {
          // Solar Apex: Vega yönüne akan 3B sarmal gezegen izleri!
          for (let p = 0; p < 3; p++) {
            const amp = 16 + p * 15;
            ctx.strokeStyle = `rgba(${p === 1 ? sky : warm},0.48)`; ctx.lineWidth = 1.5;
            ctx.beginPath();
            let hx = 0, hy = 0;
            for (let i = 0; i <= 54; i++) {
              const u = i / 54, x = W * (0.14 + u * 0.64);
              const y = H * (0.64 - u * 0.28) + Math.sin(u * 14 - t * (3.2 - p * 0.5) + p * 2) * amp;
              if (!i) ctx.moveTo(x, y); else ctx.lineTo(x, y);
              hx = x; hy = y;
            }
            ctx.stroke();
            glowDot(ctx, hx, hy, 2.8, p === 1 ? sky : warm, 0.88);
          }
        } else {
          for (let k = 0; k < 3; k++) {
            const rx = W * (0.17 + k * 0.10), ry = H * (0.10 + k * 0.065), rot = -0.22 + k * 0.11;
            ctx.strokeStyle = `rgba(${gold},${(0.28 - k * 0.06).toFixed(3)})`; ctx.lineWidth = 1.1;
            ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, rot, 0, 6.283); ctx.stroke();
            const ang = t * (0.95 - k * 0.24) + k * 2.1;
            const px = cx + Math.cos(ang) * rx * Math.cos(rot) - Math.sin(ang) * ry * Math.sin(rot);
            const py = cy + Math.cos(ang) * rx * Math.sin(rot) + Math.sin(ang) * ry * Math.cos(rot);
            glowDot(ctx, px, py, 3.0 - k * 0.4, k === 1 ? sky : warm, 0.88);
          }
        }
        break;
      }

      case 'yuvarlak': {
        // Küre etrafında geceyi gündüze saran sarmal terminatör kuşakları (yükevviru)
        for (let k = -2; k <= 2; k++) {
          const latY = cy + k * R * 0.28, latRx = Math.sqrt(Math.max(0.08, 1 - Math.pow(k * 0.31, 2))) * R;
          const a0 = t * 0.9 + k * 0.35;
          ctx.strokeStyle = `rgba(${k % 2 ? sky : warm},0.36)`; ctx.lineWidth = 1.4;
          ctx.beginPath(); ctx.ellipse(cx, latY, latRx, latRx * 0.22, 0, a0, a0 + Math.PI * 1.15); ctx.stroke();
        }
        const mRx = Math.max(4, Math.abs(Math.sin(t * 0.75)) * R);
        ctx.strokeStyle = `rgba(${warm},0.52)`; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.ellipse(cx, cy, mRx, R * 0.96, 0, -Math.PI / 2, Math.PI / 2); ctx.stroke();
        break;
      }

      case 'uclar': {
        // Basık kutup elipsi + madde kaçışı parçacıkları / kıyı gelgit dalgası
        ctx.strokeStyle = `rgba(${warm},0.38)`; ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.ellipse(cx, cy, R * 1.08, R * 0.88, 0, 0, 6.283); ctx.stroke();
        for (let i = 0; i < 18; i++) {
          const [u0, , sp, ang] = FX_SEEDS[i];
          const p = (t * (0.34 + sp * 0.2) + u0) % 1;
          const rx = R * (1.08 + p * 0.42), ry = R * (0.88 + p * 0.42);
          glowDot(ctx, cx + Math.cos(ang + t * 0.2) * rx, cy + Math.sin(ang + t * 0.2) * ry, 1.8, st >= 4 ? cyan : warm, (1 - p) * 0.7);
        }
        break;
      }

      case 'tavan': {
        // Koruyucu atmosfer yayı + üstten hızla girip kalkanda kıvılcımlarla buharlaşan 5 meteor + manyetosfer sapması
        for (let i = 0; i < 2; i++) {
          ctx.strokeStyle = `rgba(${i ? cyan : gold},0.30)`; ctx.lineWidth = 1.5;
          ctx.beginPath(); ctx.arc(cx, H * 1.16, H * (0.80 + i * 0.08), Math.PI * 1.22, Math.PI * 1.78); ctx.stroke();
        }
        for (let m = 0; m < 5; m++) {
          const p = (t * (0.45 + m * 0.07) + m * 0.21) % 1;
          const sx = W * (0.22 + m * 0.15), sy = H * 0.08;
          const ex = sx - W * 0.14, ey = H * 0.38;
          const mx = lerpN(sx, ex, p), my = lerpN(sy, ey, p);
          if (p < 0.82) {
            const g = ctx.createLinearGradient(mx + 34, my - 26, mx, my);
            g.addColorStop(0, 'rgba(255,215,140,0)');
            g.addColorStop(1, `rgba(255,240,190,${((1 - p * 0.4) * 0.82).toFixed(3)})`);
            ctx.strokeStyle = g; ctx.lineWidth = 2;
            ctx.beginPath(); ctx.moveTo(mx + 34, my - 26); ctx.lineTo(mx, my); ctx.stroke();
          } else {
            const bp = (p - 0.82) / 0.18;
            glowDot(ctx, ex, ey, 4 + bp * 10, ember, (1 - bp) * 0.85);
          }
        }
        break;
      }

      case 'geri-donduren': {
        // Atmosfer kubbesinden geri dönen yağmur / radyo dalgası / kozmik parçacık yayları
        const domeY = H * 0.30;
        ctx.strokeStyle = `rgba(${st >= 4 ? cyan : warm},0.34)`; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.arc(cx, H * 1.05, H * 0.76, Math.PI * 1.24, Math.PI * 1.76); ctx.stroke();
        for (let i = 0; i < 14; i++) {
          const p = (t * 0.48 + i / 14) % 1;
          const x0 = W * (0.16 + (i % 7) * 0.11);
          if (st === 2) {
            const y = p < 0.5 ? lerpN(H * 0.84, domeY + 18, p * 2) : lerpN(domeY + 18, H * 0.86, (p - 0.5) * 2);
            glowDot(ctx, x0 + (p >= 0.5 ? 10 : 0), y, 1.9, p < 0.5 ? bone : sky, 0.72);
          } else {
            const fromTop = st === 3 || st === 5;
            const yStart = fromTop ? H * 0.06 : H * 0.86;
            const px = x0 + p * 44;
            const py = p < 0.5 ? lerpN(yStart, domeY, p * 2) : lerpN(domeY, yStart, (p - 0.5) * 2);
            glowDot(ctx, px, py, 2.2, fromTop ? ember : warm, 0.78);
          }
        }
        break;
      }

      case 'direksiz': {
        const gy = H * 0.86;
        if (st === 3) {
          for (let i = 0; i < 5; i++) {
            const x = W * (0.20 + i * 0.15);
            const g = ctx.createLinearGradient(x, gy, x, H * 0.16);
            g.addColorStop(0, `rgba(${gold},0)`);
            g.addColorStop(0.5, `rgba(${warm},${(0.18 + 0.10 * Math.sin(t * 1.8 + i)).toFixed(3)})`);
            g.addColorStop(1, `rgba(${cyan},0)`);
            ctx.fillStyle = g; ctx.fillRect(x - 10, H * 0.16, 20, gy - H * 0.16);
          }
        } else {
          for (let k = 0; k < 2; k++) {
            const rad = R * (0.52 + k * 0.36);
            ctx.strokeStyle = `rgba(${k ? cyan : gold},0.28)`; ctx.lineWidth = 1.2;
            ctx.beginPath(); ctx.ellipse(cx, cy, rad * 1.2, rad * 0.65, -0.15, 0, 6.283); ctx.stroke();
            const a = t * (0.85 - k * 0.3) + k * 2;
            glowDot(ctx, cx + Math.cos(a) * rad * 1.2, cy + Math.sin(a) * rad * 0.65, 2.8, warm, 0.82);
          }
        }
        break;
      }

      case 'yukselme': {
        // Yükseldikçe seyrekleşen O2 molekülleri ve daralan solunum halkası
        for (let i = 0; i < 42; i++) {
          const [u0, v0, , ph] = FX_SEEDS[i];
          if (u0 < (1 - v0) * 0.72) continue; // üst irtifada belirgin seyrelme
          const x = u0 * W + Math.sin(t * 1.8 + ph) * 5;
          const y = (0.14 + v0 * 0.74) * H + Math.cos(t * 1.6 + ph) * 4;
          glowDot(ctx, x, y, 1.7, sky, 0.62);
        }
        const rate = 1.8 + stepF * 0.55;
        const rPulse = R * (0.52 - stepF * 0.045 + Math.sin(t * rate) * 0.04);
        ctx.strokeStyle = `rgba(${warm},0.44)`; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.arc(cx, cy, Math.max(18, rPulse), 0, 6.283); ctx.stroke();
        break;
      }

      case 'dag-hareket': {
        // Zirve önünde akan bulut tülleri + derinlikte manto konveksiyon kor parçacıkları
        for (let i = 0; i < 4; i++) {
          const x = ((t * (26 + i * 9) + i * W * 0.28) % (W + 240)) - 120;
          const y = H * (0.22 + (i % 3) * 0.08);
          const cg = ctx.createLinearGradient(x - 100, y, x + 100, y);
          cg.addColorStop(0, 'rgba(244,241,234,0)');
          cg.addColorStop(0.5, 'rgba(244,241,234,0.20)');
          cg.addColorStop(1, 'rgba(244,241,234,0)');
          ctx.fillStyle = cg; ctx.fillRect(x - 100, y - 7, 200, 14);
        }
        for (let i = 0; i < 18; i++) {
          const [u0, v0, sp] = FX_SEEDS[i];
          const p = (t * (0.20 + sp * 0.14) + u0) % 1;
          const x = p * W, y = H * (0.74 + v0 * 0.16) + Math.sin(p * 8 + i) * 5;
          glowDot(ctx, x, y, 2.1, ember, Math.sin(p * Math.PI) * 0.72);
        }
        break;
      }

      case 'dag-kazik': {
        // İzostatik kök denge okları ve 5. adımda kökte sönümlenen sismik dalgalar
        const surfY = H * 0.38;
        ctx.strokeStyle = `rgba(${gold},0.30)`; ctx.lineWidth = 1.1; ctx.setLineDash([5, 5]);
        ctx.beginPath(); ctx.moveTo(W * 0.10, surfY); ctx.lineTo(W * 0.90, surfY); ctx.stroke(); ctx.setLineDash([]);
        for (let i = 0; i < 12; i++) {
          const p = (t * 0.38 + i / 12) % 1;
          const side = i % 2 ? 1 : -1;
          if (st === 5) {
            const x = lerpN(cx + side * W * 0.46, cx + side * W * 0.10, p);
            const amp = (1 - p) * 9;
            glowDot(ctx, x, surfY + Math.sin(p * 18) * amp, 2.0, bone, (1 - p) * 0.75);
          } else {
            const y = lerpN(H * 0.88, surfY + 18, p);
            const x = cx + side * (1 - p) * W * 0.14;
            glowDot(ctx, x, y, 2.1, ember, Math.sin(p * Math.PI) * 0.68);
          }
        }
        break;
      }

      case 'ari': {
        // Altıgen petek dalgası + 8 çizen sallanma (waggle) dansı ve uçan işçi arı ışığı!
        if (wStep(stepF, 2) > 0.15) {
          const a2 = wStep(stepF, 2), hr = 18;
          for (let q = -2; q <= 2; q++) for (let r = -2; r <= 2; r++) {
            if (Math.abs(-q - r) > 2) continue;
            const hx = cx + hr * Math.sqrt(3) * (q + r * 0.5), hy = cy + hr * 1.5 * r;
            const pulse = 0.3 + 0.5 * (0.5 + 0.5 * Math.sin(t * 2.4 - (Math.abs(q) + Math.abs(r))));
            ctx.strokeStyle = `rgba(${warm},${(pulse * a2).toFixed(3)})`; ctx.lineWidth = 1.3;
            ctx.beginPath();
            for (let k = 0; k < 6; k++) {
              const a = (Math.PI / 3) * k + Math.PI / 6;
              const px = hx + Math.cos(a) * hr * 0.9, py = hy + Math.sin(a) * hr * 0.9;
              if (!k) ctx.moveTo(px, py); else ctx.lineTo(px, py);
            }
            ctx.closePath(); ctx.stroke();
          }
        }
        const rx = Math.min(W, H) * 0.22, ry = rx * 0.46;
        ctx.strokeStyle = `rgba(${warm},0.34)`; ctx.lineWidth = 1.5;
        ctx.beginPath();
        for (let i = 0; i <= 56; i++) {
          const a = (i / 56) * 6.283;
          const x = cx + Math.sin(a) * rx, y = cy + Math.sin(a * 2) * ry;
          if (!i) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.stroke();
        const ph = t * 1.55;
        const wag = Math.abs(Math.sin(ph)) < 0.42 ? Math.sin(t * 34) * 4 : 0;
        glowDot(ctx, cx + Math.sin(ph) * rx, cy + Math.sin(ph * 2) * ry + wag, 3.8, warm, 0.92);
        break;
      }

      case 'orumcek': {
        // İpek radyal ve spiral teller üzerinde kayan çiy parıltısı ve rüzgârla titreyen ağ
        const vib = st >= 3 ? 6 : 1.5;
        for (let i = 0; i < 10; i++) {
          const a = (i / 10) * 6.283;
          const wob = Math.sin(t * 3.4 + i) * vib;
          ctx.strokeStyle = `rgba(${bone},0.22)`; ctx.lineWidth = 1;
          ctx.beginPath(); ctx.moveTo(cx, cy);
          ctx.quadraticCurveTo(cx + Math.cos(a) * R * 0.52 + wob, cy + Math.sin(a) * R * 0.52 - wob, cx + Math.cos(a) * R * 1.08, cy + Math.sin(a) * R * 1.08);
          ctx.stroke();
          const p = (t * 0.42 + i * 0.1) % 1;
          glowDot(ctx, cx + Math.cos(a) * R * p + wob * 0.5, cy + Math.sin(a) * R * p, 1.8, bone, Math.sin(p * Math.PI) * 0.68);
        }
        break;
      }

      case 'ciftler': {
        // Eşli sarmal parçacık ve polen/kuark çift yörüngeleri (+ altın / - camgöbeği)
        for (let i = 0; i < 8; i++) {
          const a = t * 1.4 + i * (Math.PI / 4);
          const rr = R * (0.28 + (i % 3) * 0.24);
          glowDot(ctx, cx + Math.cos(a) * rr, cy + Math.sin(a) * rr * 0.68, 2.5, warm, 0.78);
          glowDot(ctx, cx - Math.cos(a) * rr, cy - Math.sin(a) * rr * 0.68, 2.5, cyan, 0.78);
        }
        ctx.strokeStyle = `rgba(${gold},0.24)`; ctx.lineWidth = 1.1;
        ctx.beginPath(); ctx.ellipse(cx, cy, R * 0.76, R * 0.52, 0, 0, 6.283); ctx.stroke();
        break;
      }

      case 'meni': {
        // 4 sıvı akımı birleşimi ve 3-4. adımda dalgalanan kuyruklarıyla yukarı yüzen sülâle hücreleri!
        if (stepF >= 2.4 && stepF <= 4.6) {
          glowDot(ctx, cx, H * 0.24, 14, warm, 0.36);
          for (let i = 0; i < 24; i++) {
            const [u0, v0, sp, ph] = FX_SEEDS[i];
            const chosen = i === 0;
            const p = (t * (chosen ? 0.36 : 0.24 * (0.6 + sp * 0.6)) + (chosen ? 0 : u0)) % 1;
            const x = chosen ? cx + Math.sin(p * 5) * 8 : W * (0.20 + v0 * 0.60) + Math.sin(t * 2 + ph) * 8;
            const y = lerpN(H * 0.86, chosen ? H * 0.25 : H * 0.38, p);
            ctx.strokeStyle = chosen ? `rgba(${warm},0.85)` : `rgba(${sky},${((1 - p * 0.7) * 0.48).toFixed(3)})`;
            ctx.lineWidth = chosen ? 1.8 : 1.1;
            ctx.beginPath(); ctx.moveTo(x, y);
            for (let s = 1; s <= 6; s++) ctx.lineTo(x + Math.sin(t * 14 - s * 0.8 + ph) * 3.5, y + s * 2.6);
            ctx.stroke();
            glowDot(ctx, x, y, chosen ? 3.2 : 1.7, chosen ? warm : sky, chosen ? 0.95 : 0.62);
          }
        } else {
          for (let i = 0; i < 22; i++) {
            const [u0, , sp, ang] = FX_SEEDS[i];
            const p = (t * (0.32 + sp * 0.2) + u0) % 1;
            const d = R * (1 - p) * 1.1;
            glowDot(ctx, cx + Math.cos(ang + p * 1.5) * d, cy + Math.sin(ang + p * 1.5) * d, 2.2, i % 2 ? warm : cyan, Math.sin(p * Math.PI) * 0.75);
          }
        }
        break;
      }

      case 'embriyo': {
        // Amniyotik sıvı akımı + embriyonik C-ekseni boyunca ilerleyen kalp/somit/kemikleşme nabız dalgası!
        const br = R * (0.94 + 0.025 * Math.sin(t * 1.8));
        ctx.strokeStyle = `rgba(${cyan},0.26)`; ctx.lineWidth = 1.3;
        ctx.beginPath(); ctx.arc(cx, cy, br, 0, 6.283); ctx.stroke();
        const pulseIdx = (t * 3.2) % 12;
        for (let i = 0; i < 12; i++) {
          const th = lerpN(0.32 * Math.PI, 1.68 * Math.PI, i / 11);
          const px = cx + Math.cos(th) * R * 0.44, py = cy + Math.sin(th) * R * 0.44;
          const dist = Math.abs(pulseIdx - i);
          const glow = Math.max(0, 1 - dist * 0.45);
          glowDot(ctx, px, py, 2.2 + glow * 2.4, st >= 3 ? bone : (st === 4 ? rose : warm), 0.32 + glow * 0.58);
        }
        break;
      }

      case 'parmak-izi': {
        // Kılcal kavisli biyometrik sırt dalgaları ve sırayla yanan 8 minutiae çatal düğümü (sahte lazer yok!)
        for (let i = 1; i <= 9; i++) {
          const pulse = 0.5 + 0.5 * Math.sin(t * 1.8 - i * 0.45);
          ctx.strokeStyle = `rgba(${gold},${(0.14 + 0.24 * pulse).toFixed(3)})`;
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.ellipse(cx, cy, i * R * 0.095, i * R * 0.135, 0, -Math.PI * 0.85, Math.PI * 0.85);
          ctx.stroke();
        }
        const actM = Math.floor(t * 2.4) % 8;
        for (let k = 0; k < 8; k++) {
          const a = -2.1 + k * 0.62, rr = R * (0.34 + (k % 3) * 0.20);
          const mx = cx + Math.cos(a) * rr * 0.75, my = cy + Math.sin(a) * rr;
          const hi = k === actM;
          glowDot(ctx, mx, my, hi ? 3.2 : 1.7, warm, hi ? 0.92 : 0.40);
        }
        break;
      }

      case 'uyku': {
        // Kehf 18:11 kulağa vurulan akustik perde sönümlemesi ve 18:18 sağa-sola dönüş yayı
        if (stepF < 2.6) {
          const gateX = W * 0.54;
          for (let k = 0; k < 2; k++) {
            ctx.beginPath();
            for (let x = W * 0.08; x <= W * 0.86; x += 10) {
              const damp = x > gateX ? Math.exp(-(x - gateX) * 0.024) : 1;
              const y = cy + (k - 0.5) * 22 + Math.sin(x * 0.036 - t * 3.4 + k * 1.5) * 16 * damp;
              if (x === W * 0.08) ctx.moveTo(x, y); else ctx.lineTo(x, y);
            }
            ctx.strokeStyle = `rgba(${k ? cyan : warm},0.42)`; ctx.lineWidth = 1.6; ctx.stroke();
          }
          ctx.strokeStyle = `rgba(${warm},0.55)`; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.arc(gateX + 34, cy, 44, Math.PI * 0.76, Math.PI * 1.24); ctx.stroke();
        } else {
          const ang = Math.sin(t * 1.25) * 0.75 - Math.PI * 0.5;
          ctx.strokeStyle = `rgba(${warm},0.36)`; ctx.lineWidth = 1.6;
          ctx.beginPath(); ctx.arc(cx, cy + 20, R * 0.78, -Math.PI * 0.82, -Math.PI * 0.18); ctx.stroke();
          glowDot(ctx, cx + Math.cos(ang) * R * 0.78, cy + 20 + Math.sin(ang) * R * 0.78, 3.6, warm, 0.90);
        }
        break;
      }

      case 'on-lob': {
        // Prefrontal sinaptik ağ kıvılcımları (0..2) ve 5 sınama ölçütü yayı (3..5)
        const nodes = [[0.36,0.34],[0.48,0.28],[0.62,0.32],[0.42,0.46],[0.56,0.44],[0.68,0.46],[0.50,0.58]];
        const edges = [[0,1],[1,2],[0,3],[1,4],[2,5],[3,4],[4,5],[3,6],[4,6]];
        edges.forEach(([a, b], i) => {
          const [x0, y0] = [nodes[a][0] * W, nodes[a][1] * H], [x1, y1] = [nodes[b][0] * W, nodes[b][1] * H];
          ctx.strokeStyle = `rgba(${gold},0.24)`; ctx.lineWidth = 1.1;
          ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
          const p = (t * 0.75 + i * 0.17) % 1;
          glowDot(ctx, lerpN(x0, x1, p), lerpN(y0, y1, p), 2.1, warm, 0.78);
        });
        break;
      }

      case 'aci': {
        // Dallanan ağrı reseptörlerinde yükselen aksiyon potansiyeli kıvılcımları (tam kalınlık adım 3'te söner!)
        const silent = wStep(stepF, 3) > 0.55;
        for (let i = 0; i < 6; i++) {
          const bx = W * (0.18 + i * 0.128), sway = (i % 2 ? 16 : -16);
          ctx.strokeStyle = silent ? 'rgba(150,140,135,0.22)' : `rgba(${gold},0.30)`;
          ctx.lineWidth = 1.4;
          ctx.beginPath(); ctx.moveTo(bx, H * 0.84); ctx.quadraticCurveTo(bx + sway, H * 0.56, bx, H * 0.28); ctx.stroke();
          if (!silent) {
            const p = (t * (st >= 1 && st <= 2 ? 1.35 : 0.65) + i * 0.18) % 1, q = 1 - p;
            const sx = q * q * bx + 2 * q * p * (bx + sway) + p * p * bx;
            const sy = q * q * (H * 0.28) + 2 * q * p * (H * 0.56) + p * p * (H * 0.84);
            glowDot(ctx, sx, sy, 2.6, st >= 1 && st <= 2 ? ember : warm, 0.88);
          }
        }
        break;
      }

      case 'berzah': {
        // İki ayrı su kütlesinin parçacıkları ortadaki dalgalanan berzah sınırına yaklaşıp karışmadan kendi tarafında akar!
        const bX = y => cx + Math.sin(y * 0.014 - t * 1.3) * 24;
        ctx.strokeStyle = `rgba(${warm},0.52)`; ctx.lineWidth = 2;
        ctx.beginPath();
        for (let y = H * 0.12; y <= H * 0.90; y += 12) {
          const x = bX(y);
          if (y === H * 0.12) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.stroke();
        for (let i = 0; i < 30; i++) {
          const [u0, v0, sp] = FX_SEEDS[i];
          const isLeft = i % 2 === 0;
          const p = (t * (0.28 + sp * 0.2) + u0) % 1;
          const y = H * (0.16 + v0 * 0.72);
          const wall = bX(y);
          const x = isLeft ? lerpN(W * 0.08, wall - 12, Math.sin(p * Math.PI * 0.9)) : lerpN(W * 0.92, wall + 12, Math.sin(p * Math.PI * 0.9));
          glowDot(ctx, x, y + (isLeft ? -p * 12 : p * 12), 2.1, isLeft ? cyan : warm, Math.sin(p * Math.PI) * 0.76);
        }
        break;
      }

      case 'sudan': {
        // Sualtı kostik ışık dalgaları ve hücre içi sitoplazmik su dolaşımı
        for (let i = 0; i < 28; i++) {
          const [u0, v0, sp, ph] = FX_SEEDS[i];
          if (wStep(stepF, 3) > 0.35) {
            const a = t * (0.8 + sp * 0.4) + ph, rr = R * (0.25 + u0 * 0.65);
            glowDot(ctx, cx + Math.cos(a) * rr * 1.15, cy + Math.sin(a) * rr * 0.85, 2.2, cyan, 0.78);
          } else {
            const p = (t * (0.24 + sp * 0.18) + u0) % 1;
            const x = W * (0.14 + v0 * 0.72) + Math.sin(p * 7 + ph) * 12;
            const y = lerpN(H * 0.88, H * 0.14, p);
            glowDot(ctx, x, y, 2.0, cyan, Math.sin(p * Math.PI) * 0.72);
          }
        }
        break;
      }

      case 'dalga': {
        // Yüzey dalgaları + derinde büyük genlikli iç yoğunluk dalgası + 5. adımda biyolüminesans parıltıları!
        const surfY = H * 0.20, intY = H * 0.56;
        if (stepF < 4.4) {
          ctx.strokeStyle = `rgba(${sky},0.34)`; ctx.lineWidth = 1.3;
          ctx.beginPath();
          for (let x = 0; x <= W; x += 14) {
            const y = surfY + Math.sin(x * 0.03 + t * 2.2) * 4;
            if (!x) ctx.moveTo(x, y); else ctx.lineTo(x, y);
          }
          ctx.stroke();
        }
        for (let k = 0; k < 2; k++) {
          ctx.strokeStyle = k === 0 ? `rgba(${cyan},0.48)` : `rgba(${gold},0.24)`;
          ctx.lineWidth = k === 0 ? 2 : 1.2;
          ctx.beginPath();
          for (let x = 0; x <= W; x += 14) {
            const y = intY + k * 18 + Math.sin(x * 0.015 - t * 1.6 + k) * 16;
            if (!x) ctx.moveTo(x, y); else ctx.lineTo(x, y);
          }
          ctx.stroke();
        }
        if (stepF > 3.6) {
          for (let i = 0; i < 10; i++) {
            const [u0, v0, , ph] = FX_SEEDS[i];
            const pulse = Math.pow(0.5 + 0.5 * Math.sin(t * 2.4 + ph), 3);
            glowDot(ctx, W * (0.16 + u0 * 0.68), H * (0.58 + v0 * 0.30), 3.4, cyan, pulse * 0.85);
          }
        }
        break;
      }

      case 'yeralti': {
        // Gökten inen yağmurun toprak katmanlarından süzülüp yeraltı akifer damarında pınara akması!
        for (let i = 0; i < 28; i++) {
          const [u0, v0, sp] = FX_SEEDS[i];
          const p = (t * (0.44 + sp * 0.24) + u0) % 1;
          if (stepF < 1.6) {
            const a = p * 6.283 + i, rr = R * (0.2 + (1 - p) * 0.7);
            glowDot(ctx, cx + Math.cos(a) * rr, cy + Math.sin(a) * rr * 0.6, 2.0, sky, 0.68);
          } else if (p < 0.45) {
            const rx = W * (0.22 + v0 * 0.52), ry = lerpN(H * 0.10, H * 0.44, p / 0.45);
            ctx.strokeStyle = `rgba(${sky},0.55)`; ctx.lineWidth = 1.3;
            ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 2, ry + 10); ctx.stroke();
          } else {
            const q = (p - 0.45) / 0.55;
            const ax = lerpN(W * (0.26 + v0 * 0.30), W * 0.84, q);
            const ay = H * 0.68 + Math.sin(q * 6 + i) * 10 - (q > 0.75 ? (q - 0.75) * H * 0.75 : 0);
            glowDot(ctx, ax, ay, 2.1, cyan, 0.78);
          }
        }
        break;
      }

      case 'petrol': {
        // 0-2: çöken organik madde & sıkışma; 3-5: gözenekli kayadan yukarı göç edip kapak kayası altında biriken petrol damlacıkları!
        if (stepF >= 2.6) {
          ctx.strokeStyle = `rgba(${gold},0.36)`; ctx.lineWidth = 2.2;
          ctx.beginPath(); ctx.moveTo(W * 0.22, H * 0.52); ctx.quadraticCurveTo(cx, H * 0.26, W * 0.78, H * 0.52); ctx.stroke();
          for (let i = 0; i < 26; i++) {
            const [u0, v0, sp, ph] = FX_SEEDS[i];
            const p = (t * (0.28 + sp * 0.18) + u0) % 1;
            const x = W * (0.28 + v0 * 0.44) + Math.sin(p * 8 + ph) * 8;
            const capY = H * 0.38 + Math.pow((x - cx) / (W * 0.28), 2) * H * 0.14;
            const y = lerpN(H * 0.88, capY + 6, p);
            glowDot(ctx, x, y, 2.2, ember, Math.sin(p * Math.PI) * 0.78);
          }
        } else {
          for (let i = 0; i < 26; i++) {
            const [u0, v0, sp, ph] = FX_SEEDS[i];
            const p = (t * (0.22 + sp * 0.15) + u0) % 1;
            const x = W * (0.16 + v0 * 0.68) + Math.sin(t + ph) * 6;
            const y = lerpN(H * 0.16, H * 0.78, p);
            glowDot(ctx, x, y, 2.0, st === 0 ? '138,218,152' : ember, Math.sin(p * Math.PI) * 0.70);
          }
        }
        break;
      }

      case 'firavun': {
        if (window.KM_TARIH_FX && typeof window.KM_TARIH_FX.firavun === 'function') {
          window.KM_TARIH_FX.firavun(ctx, W, H, t, stepF, document.documentElement.lang === 'en');
          break;
        }
        if (stepF < 0.65) {
          // İki yandan merkeze doğru kapanan dalga köpükleri
          for (let i = 0; i < 28; i++) {
            const [u0, v0, sp] = FX_SEEDS[i];
            const p = (t * (0.48 + sp * 0.25) + u0) % 1;
            const sd = i % 2 ? 1 : -1;
            const x = lerpN(cx + sd * W * 0.46, cx + sd * 14, p);
            const y = H * (0.22 + v0 * 0.60) - Math.sin(p * Math.PI) * 18;
            glowDot(ctx, x, y, 2.2, cyan, (1 - p * 0.4) * 0.78);
          }
        } else if (stepF < 1.65) {
          for (let i = 0; i < 3; i++) {
            ctx.strokeStyle = `rgba(${cyan},0.28)`; ctx.lineWidth = 1.3;
            ctx.beginPath();
            for (let x = 0; x <= W; x += 16) {
              const y = H * (0.48 + i * 0.11) + Math.sin(x * 0.014 - t * 1.4 + i) * 6;
              if (!x) ctx.moveTo(x, y); else ctx.lineTo(x, y);
            }
            ctx.stroke();
          }
        } else {
          // Krallar Vadisi mezar şaftı ışık huzmesi / 1907 sargı / 1975 radyografi taraması
          const scanX = W * (0.20 + 0.60 * (0.5 + 0.5 * Math.sin(t * 1.1)));
          const rg = ctx.createLinearGradient(scanX - 46, 0, scanX + 46, 0);
          const col = st === 5 ? cyan : warm;
          rg.addColorStop(0, `rgba(${col},0)`); rg.addColorStop(0.5, `rgba(${col},0.16)`); rg.addColorStop(1, `rgba(${col},0)`);
          ctx.fillStyle = rg; ctx.fillRect(0, H * 0.16, W, H * 0.68);
        }
        break;
      }

      case 'irem': {
        if (window.KM_TARIH_FX && typeof window.KM_TARIH_FX.irem === 'function') {
          window.KM_TARIH_FX.irem(ctx, W, H, t, stepF, document.documentElement.lang === 'en');
          break;
        }
        // Sütun siluetleri arasından savrulan çöl kumu fırtınası ve kumul dalgaları
        for (let i = 0; i < 38; i++) {
          const [u0, v0, sp] = FX_SEEDS[i];
          const px = ((u0 * W + t * (54 + sp * 42)) % (W + 20)) - 10;
          const py = H * (0.20 + v0 * 0.66) + Math.sin(px * 0.02 + t * 2) * 5;
          glowDot(ctx, px, py, 1.5, sand, 0.55);
        }
        if (wStep(stepF, 1) > 0.05 || wStep(stepF, 2) > 0.05) {
          const a = Math.max(wStep(stepF, 1), wStep(stepF, 2)) * 0.30;
          [0.28, 0.43, 0.57, 0.72].forEach(u => {
            ctx.strokeStyle = `rgba(${gold},${a.toFixed(3)})`; ctx.lineWidth = 1.2;
            ctx.beginPath(); ctx.moveTo(W * u, H * 0.22); ctx.lineTo(W * u, H * 0.76); ctx.stroke();
          });
        }
        break;
      }

      case 'korunmusluk': {
        // 0-2: 622–719 C-14 olasılık dalgası; 3: şehirler arası uçan altın jeodezik yaylar; 4: Fatiha->Nas hat akışı
        if (wStep(stepF, 3) > 0.25) {
          const a3 = wStep(stepF, 3);
          const hubs = [[0.20,0.44],[0.38,0.34],[0.54,0.48],[0.72,0.36],[0.80,0.56]];
          for (let i = 0; i < hubs.length - 1; i++) {
            const [x0, y0] = [hubs[i][0] * W, hubs[i][1] * H], [x1, y1] = [hubs[i+1][0] * W, hubs[i+1][1] * H];
            const mx = (x0 + x1) * 0.5, my = Math.min(y0, y1) - 36;
            ctx.strokeStyle = `rgba(${gold},${(0.32 * a3).toFixed(3)})`; ctx.lineWidth = 1.2;
            ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(mx, my, x1, y1); ctx.stroke();
            const p = (t * 0.55 + i * 0.25) % 1, q = 1 - p;
            glowDot(ctx, q*q*x0 + 2*q*p*mx + p*p*x1, q*q*y0 + 2*q*p*my + p*p*y1, 2.5, warm, 0.88 * a3);
          }
        } else if (wStep(stepF, 4) > 0.25) {
          const p = (t * 0.34) % 1;
          const xEnd = lerpN(W * 0.84, W * 0.16, p);
          ctx.strokeStyle = `rgba(${warm},0.55)`; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.moveTo(W * 0.84, cy); ctx.lineTo(xEnd, cy); ctx.stroke();
          glowDot(ctx, xEnd, cy, 3.2, warm, 0.9);
        } else {
          const y = H * 0.80, x0 = W * 0.14, x1 = W * 0.86;
          ctx.strokeStyle = `rgba(${gold},0.34)`; ctx.lineWidth = 1.2;
          ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1, y); ctx.stroke();
          const gx = lerpN(x0 + (x1 - x0) * 0.22, x0 + (x1 - x0) * 0.72, 0.5 + 0.5 * Math.sin(t * 1.1));
          glowDot(ctx, gx, y, 3.5, warm, 0.85);
        }
        break;
      }

      case 'meydan-okuma': {
        // 0: tam rezonans; 1: 10 sure halkası; 2: tek sure feneri; 3-4: dışarıdan yaklaşıp sınırda geri dönen parçacıklar!
        if (wStep(stepF, 1) > 0.3) {
          for (let k = 0; k < 10; k++) {
            const a = (k / 10) * 6.283 + t * 0.45;
            glowDot(ctx, cx + Math.cos(a) * R * 0.76, cy + Math.sin(a) * R * 0.76, 3.0, warm, 0.85);
          }
        } else if (stepF >= 2.6) {
          ctx.strokeStyle = `rgba(${warm},0.48)`; ctx.lineWidth = 1.6; ctx.setLineDash([7, 6]);
          ctx.beginPath(); ctx.arc(cx, cy, R * 0.52, t * 0.3, t * 0.3 + 6.283); ctx.stroke(); ctx.setLineDash([]);
          for (let i = 0; i < 24; i++) {
            const [u0, , sp, ang] = FX_SEEDS[i];
            const p = (t * (0.38 + sp * 0.2) + u0) % 1;
            const bounce = Math.abs(p - 0.5) * 2;
            const rr = R * (0.56 + bounce * 0.72);
            glowDot(ctx, cx + Math.cos(ang) * rr, cy + Math.sin(ang) * rr, 2.0, i % 2 ? warm : sky, (1 - bounce * 0.6) * 0.78);
          }
        } else {
          for (let k = 0; k < 3; k++) {
            const p = (t * 0.45 + k * 0.33) % 1;
            ctx.strokeStyle = `rgba(${warm},${((1 - p) * 0.46).toFixed(3)})`; ctx.lineWidth = 1.5;
            ctx.beginPath(); ctx.arc(cx, cy, R * (0.2 + p * 0.9), 0, 6.283); ctx.stroke();
          }
        }
        break;
      }

      case 'sayisal': {
        if (st === 0) {
          ctx.strokeStyle = `rgba(${gold},0.34)`; ctx.lineWidth = 1.3;
          ctx.beginPath(); ctx.arc(cx, cy, R * 0.9, 0, 6.283); ctx.stroke();
          const a = t * 1.1;
          glowDot(ctx, cx + Math.cos(a) * R * 0.9, cy + Math.sin(a) * R * 0.9, 3.4, warm, 0.92);
        } else if (st === 1) {
          const act = Math.floor(t * 10) % 30;
          for (let r = 0; r < 3; r++) for (let c = 0; c < 10; c++) {
            const n = r * 10 + c, hi = n === act;
            glowDot(ctx, W * (0.27 + c * 0.051), H * (0.40 + r * 0.09), hi ? 3.2 : 1.7, c < 9 ? warm : sky, hi ? 0.95 : 0.42);
          }
        } else if (st >= 4) {
          const tilt = Math.sin(t * 1.2) * 0.08;
          ctx.strokeStyle = `rgba(${warm},0.48)`; ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(cx - R * 0.78, cy + Math.sin(tilt) * R);
          ctx.lineTo(cx + R * 0.78, cy - Math.sin(tilt) * R); ctx.stroke();
          glowDot(ctx, cx - R * 0.78, cy + Math.sin(tilt) * R, 3.0, warm, 0.8);
          glowDot(ctx, cx + R * 0.78, cy - Math.sin(tilt) * R, 3.0, sky, 0.8);
        } else {
          [0.62, 0.92].forEach((m, k) => {
            const a = t * (k ? -0.7 : 0.95);
            ctx.strokeStyle = `rgba(${k ? sky : warm},0.40)`; ctx.lineWidth = 1.5;
            ctx.beginPath(); ctx.arc(cx, cy, R * m, a, a + 4.8); ctx.stroke();
          });
        }
        break;
      }

      case 'rum': {
        if (window.KM_TARIH_FX && typeof window.KM_TARIH_FX.rum === 'function') {
          window.KM_TARIH_FX.rum(ctx, W, H, t, stepF, document.documentElement.lang === 'en');
          break;
        }
        [0.92, 0.68, 0.44].forEach((f, i) => {
          const rot = t * 0.18 * (i % 2 ? -1 : 1);
          ctx.strokeStyle = `rgba(${gold},${0.28 - i * 0.06})`; ctx.lineWidth = 1.2;
          ctx.beginPath(); ctx.arc(cx, cy, R * f, rot, rot + Math.PI * 1.65); ctx.stroke();
        });
        break;
      }

      default: {
        // giris / rum yedek usturlap halkaları
        [0.92, 0.68, 0.44].forEach((f, i) => {
          const rot = t * 0.18 * (i % 2 ? -1 : 1);
          ctx.strokeStyle = `rgba(${gold},${0.28 - i * 0.06})`; ctx.lineWidth = 1.2;
          ctx.beginPath(); ctx.arc(cx, cy, R * f, rot, rot + Math.PI * 1.65); ctx.stroke();
        });
      }
    }
    ctx.restore();
  }

  function cLine(ctx, x, y) { ctx.lineTo(x, y); }

  // ---- Dini Hassasiyet: 6 Adımlı Yumuşak Geçişli (stepMix) Kutsal Geometri Sahneleri ----
  function drawSacredScene(ctx, W, H, t, id, stepF) {
    ctx.clearRect(0, 0, W, H);
    const cx = W * 0.5, cy = H * 0.5, R = Math.min(W, H) * 0.36;
    const bg = ctx.createRadialGradient(cx, cy, R * 0.08, cx, cy, Math.max(W, H) * 0.65);
    bg.addColorStop(0, id === 'kevser' ? 'rgba(206,158,76,0.16)' : 'rgba(182,126,64,0.13)');
    bg.addColorStop(0.58, 'rgba(14,15,20,0.92)');
    bg.addColorStop(1, '#08090D');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);

    // Ortak 8-katlı ince bronz usturlap kafesi (süreklilik)
    ctx.save();
    ctx.strokeStyle = 'rgba(214,175,112,0.12)';
    ctx.lineWidth = 0.9;
    const latticeRot = t * 0.025;
    for (let i = 0; i < 8; i++) {
      ctx.save(); ctx.translate(cx, cy); ctx.rotate(latticeRot + i * Math.PI / 4);
      const s = R * 0.96; ctx.strokeRect(-s * 0.5, -s * 0.5, s, s);
      ctx.restore();
    }
    ctx.restore();

    const drawLayer = (k, fn) => {
      const a = wStep(stepF, k, 0.95);
      if (a <= 0.01) return;
      ctx.save();
      ctx.globalAlpha = a;
      ctx.lineCap = 'round';
      fn(a);
      ctx.restore();
    };

    if (id === 'kevser') {
      drawLayer(0, () => {
        // 3 altın oran zaman ekseni (Geçmiş / Şimdi / Gelecek)
        [-0.36, 0, 0.36].forEach((off, i) => {
          const y = cy + off * R * 1.4;
          ctx.strokeStyle = i === 2 ? 'rgba(229,182,100,0.72)' : 'rgba(244,241,234,0.22)';
          ctx.lineWidth = i === 2 ? 1.8 : 1;
          ctx.beginPath(); ctx.moveTo(cx - R * 0.9, y); ctx.lineTo(cx + R * 0.9, y); ctx.stroke();
          if (i === 2) {
            const px = cx - R * 0.72 + ((t * 0.16) % 1) * R * 1.44;
            ctx.beginPath(); ctx.arc(px, y, 4.5, 0, 6.283);
            ctx.fillStyle = '#F2D28E'; ctx.fill();
          }
        });
      });
      drawLayer(1, () => {
        // Kesik tekil dal vs dingin merkez
        ctx.strokeStyle = 'rgba(202,124,84,0.62)'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(cx - R * 0.48, cy + R * 0.58); ctx.lineTo(cx - R * 0.48, cy - R * 0.06); ctx.stroke();
        ctx.beginPath(); ctx.arc(cx + R * 0.28, cy, R * 0.24, 0, 6.283);
        ctx.strokeStyle = 'rgba(244,218,162,0.58)'; ctx.lineWidth = 1.4; ctx.stroke();
      });
      drawLayer(2, () => {
        // Daralan koyu kafes içinde sarsılmayan iç ışık
        for (let i = 0; i < 6; i++) {
          const a = i * Math.PI / 3 + Math.sin(t * 0.5) * 0.03;
          ctx.strokeStyle = 'rgba(186,152,108,0.28)'; ctx.lineWidth = 1.1;
          ctx.beginPath();
          ctx.moveTo(cx + Math.cos(a) * R * 1.05, cy + Math.sin(a) * R * 1.05);
          ctx.lineTo(cx + Math.cos(a) * R * 0.46, cy + Math.sin(a) * R * 0.46);
          ctx.stroke();
        }
        ctx.beginPath(); ctx.arc(cx, cy, R * 0.34, 0, 6.283);
        ctx.strokeStyle = 'rgba(244,218,162,0.75)'; ctx.lineWidth = 1.5; ctx.stroke();
      });
      drawLayer(3, () => {
        // Kevser: akan altın yıldız nehir akışı
        for (let i = 0; i < 24; i++) {
          const p = (t * 0.14 + i * 0.042) % 1;
          const x = W * p, y = cy + Math.sin(p * 6.28 + t * 0.7 + i * 0.3) * R * 0.34;
          ctx.beginPath(); ctx.arc(x, y, 1.8 + (i % 3) * 1.1, 0, 6.283);
          ctx.fillStyle = `rgba(245,212,132,${(Math.sin(p * Math.PI) * 0.78).toFixed(3)})`; ctx.fill();
        }
        ctx.strokeStyle = 'rgba(229,182,100,0.34)'; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.arc(cx, cy, R * 0.84, 0, 6.283); ctx.stroke();
      });
      drawLayer(4, () => {
        // Kuru dal vs büyüyen altın soy ağacı
        ctx.strokeStyle = 'rgba(198,122,88,0.58)'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(cx - R * 0.62, cy + R * 0.66); ctx.lineTo(cx - R * 0.62, cy - R * 0.10); ctx.stroke();
        const branch = (x, y, a, l, d) => {
          if (!d) return;
          const nx = x + Math.cos(a) * l, ny = y + Math.sin(a) * l;
          ctx.strokeStyle = `rgba(229,182,100,${(0.32 + d * 0.14).toFixed(2)})`;
          ctx.lineWidth = d * 0.8;
          ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(nx, ny); ctx.stroke();
          branch(nx, ny, a - 0.36 + Math.sin(t * 0.8) * 0.02, l * 0.72, d - 1);
          branch(nx, ny, a + 0.36 - Math.sin(t * 0.8) * 0.02, l * 0.72, d - 1);
        };
        branch(cx + R * 0.52, cy + R * 0.68, -Math.PI / 2, R * 0.50, 4);
      });
      drawLayer(5, () => {
        // Genişleyen küresel ışık düğümleri takımyıldızı
        const pts = [];
        for (let i = 0; i < 12; i++) {
          const a = i * (6.283 / 12) + t * 0.05;
          const r = R * (0.56 + 0.36 * ((i % 2) * 0.75 + 0.25));
          pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
        }
        pts.forEach(([x, y], i) => {
          const [x2, y2] = pts[(i + 5) % pts.length];
          ctx.strokeStyle = 'rgba(229,182,100,0.22)'; ctx.lineWidth = 1;
          ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x2, y2); ctx.stroke();
          ctx.beginPath(); ctx.arc(x, y, 2.8, 0, 6.283); ctx.fillStyle = '#F2D28E'; ctx.fill();
        });
      });
    } else {
      // Tebbet 0..5 — tamamen soyut, insan silüetsiz 6 adımlı kutsal geometri koreografisi
      drawLayer(0, () => {
        // Gerilimli çift karşıt halka
        ctx.strokeStyle = 'rgba(229,182,100,0.48)'; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.arc(cx - R * 0.26, cy, R * 0.44, 0, 6.283); ctx.stroke();
        ctx.strokeStyle = 'rgba(206,126,82,0.48)';
        ctx.beginPath(); ctx.arc(cx + R * 0.26, cy, R * 0.44, 0, 6.283); ctx.stroke();
      });
      drawLayer(1, () => {
        // Kırılıp açılan himaye yayı
        const gap = 0.35 + 0.25 * (0.5 + 0.5 * Math.sin(t * 0.8));
        ctx.strokeStyle = 'rgba(229,182,100,0.58)'; ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.arc(cx, cy, R * 0.88, gap, 6.283 - gap); ctx.stroke();
        ctx.beginPath(); ctx.arc(cx, cy, R * 0.38, 0, 6.283); ctx.stroke();
      });
      drawLayer(2, () => {
        // Sönen kor kıvılcımları ve sarsılmaz merkez yıldız
        for (let i = 0; i < 12; i++) {
          const p = (t * 0.22 + i * 0.083) % 1;
          const a = i * (6.283 / 12);
          const rr = R * (0.35 + p * 0.65);
          ctx.fillStyle = `rgba(224,132,76,${((1 - p) * 0.48).toFixed(3)})`;
          ctx.beginPath(); ctx.arc(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr, 2.2, 0, 6.283); ctx.fill();
        }
        ctx.strokeStyle = 'rgba(244,218,162,0.72)'; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.arc(cx, cy, R * 0.30, 0, 6.283); ctx.stroke();
      });
      drawLayer(3, () => {
        // 5 aydınlık ayet halkası / yayılan davet dalgaları
        for (let k = 0; k < 5; k++) {
          const y = cy + (k - 2) * R * 0.26;
          ctx.strokeStyle = `rgba(229,182,100,${(0.28 + 0.14 * Math.sin(t * 1.2 + k)).toFixed(3)})`;
          ctx.lineWidth = 1.4;
          ctx.beginPath(); ctx.moveTo(cx - R * 0.62, y); ctx.lineTo(cx + R * 0.62, y); ctx.stroke();
        }
      });
      drawLayer(4, () => {
        // Titreyen sahte çokgen vs sabit öz daire
        ctx.strokeStyle = 'rgba(206,126,82,0.46)'; ctx.lineWidth = 1.3;
        ctx.beginPath();
        for (let i = 0; i <= 6; i++) {
          const a = (i / 6) * 6.283 + Math.sin(t * 1.4) * 0.08;
          const rr = R * (0.76 + (i % 2 ? 0.08 : -0.05) * Math.sin(t * 2 + i));
          const x = cx + Math.cos(a) * rr, y = cy + Math.sin(a) * rr;
          if (!i) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.stroke();
        ctx.strokeStyle = 'rgba(244,218,162,0.78)'; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.arc(cx, cy, R * 0.32, 0, 6.283); ctx.stroke();
      });
      drawLayer(5, () => {
        // Mühürlenen tarihsel sınama denge ekseni
        const tilt = Math.sin(t * 0.6) * 0.04;
        ctx.strokeStyle = 'rgba(244,218,162,0.68)'; ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(cx - R * 0.85, cy + Math.sin(tilt) * R);
        ctx.lineTo(cx + R * 0.85, cy - Math.sin(tilt) * R); ctx.stroke();
        ctx.beginPath(); ctx.arc(cx - R * 0.62, cy + Math.sin(tilt) * R * 0.72, 6.5, 0, 6.283); ctx.stroke();
        ctx.beginPath(); ctx.arc(cx + R * 0.62, cy - Math.sin(tilt) * R * 0.72, 6.5, 0, 6.283);
        ctx.fillStyle = '#E5B664'; ctx.fill();
      });
    }
  }

  function createMotes(canvas, theme) {
    const ctx = canvas.getContext('2d');
    if (!ctx) return { draw() {}, resize() {} };
    let W = 0, H = 0;
    const count = theme === 'cosmic' ? 42 : theme === 'ember' ? 30 : theme === 'ocean' ? 26 : 22;
    const color =
      theme === 'ocean' ? '156,225,220' :
      theme === 'cosmic' ? '245,232,200' :
      theme === 'ember' ? '244,186,98' : '224,188,122';
    let seed = 41;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const pts = Array.from({ length: count }, () => ({
      x: rnd(), y: rnd(), r: 0.7 + rnd() * 2.0,
      vx: (rnd() - 0.5) * (theme === 'desert' ? 0.015 : 0.006),
      vy: theme === 'ember' ? -(0.008 + rnd() * 0.014) : theme === 'ocean' ? -(0.004 + rnd() * 0.008) : (rnd() - 0.5) * 0.004,
      a: 0.14 + rnd() * 0.32, ph: rnd() * 6.28
    }));
    return {
      resize(w, h, dpr) {
        W = w; H = h;
        canvas.width = Math.max(1, Math.floor(w * dpr));
        canvas.height = Math.max(1, Math.floor(h * dpr));
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      },
      draw(t, dt, px, py) {
        if (!W || !H) return;
        ctx.clearRect(0, 0, W, H);
        for (let i = 0; i < pts.length; i++) {
          const p = pts[i];
          p.x += p.vx * dt; p.y += p.vy * dt;
          if (p.x < -0.05) p.x = 1.05; if (p.x > 1.05) p.x = -0.05;
          if (p.y < -0.05) p.y = 1.05; if (p.y > 1.05) p.y = -0.05;
          const tw = 0.65 + 0.35 * Math.sin(t * 1.4 + p.ph);
          const x = (p.x + px * 0.024 * (p.r / 2)) * W;
          const y = (p.y + py * 0.018 * (p.r / 2)) * H;
          ctx.beginPath(); ctx.arc(x, y, p.r, 0, 6.283);
          ctx.fillStyle = `rgba(${color},${(p.a * tw).toFixed(3)})`; ctx.fill();
        }
      }
    };
  }

  function coverScreenPoint(u, v, W, H, imgW, imgH, zoom, focus, pointer, strength) {
    if (!W || !H || !imgW || !imgH) return [W * u, H * v];
    const sAsp = W / Math.max(H, 1), tAsp = imgW / Math.max(imgH, 1);
    const sx = sAsp > tAsp ? 1.0 : sAsp / tAsp, sy = sAsp > tAsp ? tAsp / sAsp : 1.0;
    const fOffX = (focus[0] - 0.5) * (1.0 - 1.0 / Math.max(zoom, 1.0)) * 0.85;
    const fOffY = (focus[1] - 0.5) * (1.0 - 1.0 / Math.max(zoom, 1.0)) * 0.85;
    const pX = u - 0.5 - fOffX + pointer[0] * strength * 0.42;
    const pY = 0.5 - v + fOffY - pointer[1] * strength * 0.42;
    return [((pX * zoom) / sx + 0.5) * W, (1.0 - ((pY * zoom) / sy + 0.5)) * H];
  }

  function dioramaBaslat(s) {
    const sw = $('sw');
    const sahne = sw && sw.querySelector('.sahne');
    if (!sw || !sahne) return;

    const id = s.id;
    const isDemir = id === 'demir';
    const isSacred = SACRED_IDS.has(id);
    const st = O.metin(s);
    if (!st || !st.length) return;
    const N = st.length;
    const red = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const theme = THEME_MAP[id] || 'cosmic';
    const isEn = document.documentElement.lang === 'en';

    const oldDio = sahne.querySelector('.dio-stage');
    if (oldDio) oldDio.remove();
    sahne.classList.add('is-dio');

    const stage = document.createElement('div');
    stage.className = 'dio-stage' + (isSacred ? '' : ' is-loading');
    if (isSacred) {
      const hasSacredStory = typeof window.KM_DRAW_SACRED_STORY === 'function';
      const arWord = (S.ayet[s.hero[0]] && S.ayet[s.hero[0]].ar.split(' ')[0]) || '';
      const cornerSeal = hasSacredStory ? '' : `<div class="dio-sacred-emblem"><span class="dio-ar" lang="ar" dir="rtl">${esc(arWord)}</span></div>`;
      stage.innerHTML = `<canvas class="dio-sacred-cv" aria-hidden="true"></canvas>${cornerSeal}<canvas class="dio-mote" aria-hidden="true"></canvas><div class="dio-vignette"></div>`;
    } else {
      stage.innerHTML = `<canvas class="dio-gl" aria-hidden="true"></canvas><canvas class="dio-fx" aria-hidden="true"></canvas><canvas class="dio-mote" aria-hidden="true"></canvas><div class="dio-vignette"></div><div class="dio-overlay" aria-hidden="true"><svg class="dio-lines" preserveAspectRatio="none"></svg><div class="dio-pins"></div></div><div class="dio-scale-note">${isEn ? 'Illustrative 2.5D multi-step cutaway' : 'Temsilî 2.5B çok adımlı kesit'}</div>`;
    }
    sahne.insertBefore(stage, sahne.firstChild);

    const sacredCanvas = stage.querySelector('.dio-sacred-cv');
    const sacredCtx = sacredCanvas ? sacredCanvas.getContext('2d') : null;
    const fxCanvas = stage.querySelector('.dio-fx');
    const fxCtx = fxCanvas ? fxCanvas.getContext('2d') : null;
    const moteCanvas = stage.querySelector('.dio-mote');
    const motes = createMotes(moteCanvas, theme);
    const linesSvg = stage.querySelector('.dio-lines');
    const pinsBox = stage.querySelector('.dio-pins');
    const glCanvas = !isSacred ? stage.querySelector('.dio-gl') : null;
    const glRenderer = glCanvas ? createWebGLRenderer(glCanvas) : null;

    let W = 0, H = 0, dpr = 1;
    let ptrTgt = [0, 0], ptr = [0, 0];
    let focA = [0.5, 0.5], focB = [0.5, 0.5], focTgt = [0.5, 0.5];
    let zoomA = 1.04, zoomB = 1.04, zoomTgt = 1.04;
    let varA = 0.0, varB = 0.0;
    let imgSizeA = [1280, 720], imgSizeB = [1280, 720];
    let mix = 1.0, morphDir = 1, activeTexIdx = -1, pendingIdx = -1;
    let aktifAdim = -1, stepF = 0, pinObjs = [];
    let visible = true, alive = true, raf = 0, lastT = 0;
    let fallbackA = null, fallbackB = null, useCssFallback = !isSacred && !glRenderer;

    // Sıfır Takılmalı (Zero-Stutter) Adım Başına GPU Doku Havuzu & Arka Plan Asenkron Decode
    const texByUrl = new Map();
    const uploadQueue = [];
    let uploadScheduled = false;

    const flushUploadQueue = () => {
      uploadScheduled = false;
      if (!alive || !uploadQueue.length) return;
      const job = uploadQueue.shift();
      job();
      if (uploadQueue.length && alive) {
        uploadScheduled = true;
        requestAnimationFrame(flushUploadQueue);
      }
    };
    const enqueueUpload = (fn, urgent) => {
      if (urgent) {
        fn();
        return;
      }
      uploadQueue.push(fn);
      if (!uploadScheduled) {
        uploadScheduled = true;
        requestAnimationFrame(flushUploadQueue);
      }
    };

    const ensureUrlTexture = (url, isDepth, urgent, onReady) => {
      if (!url) return null;
      let entry = texByUrl.get(url);
      if (entry) {
        if (entry.ready) {
          if (onReady) onReady(entry);
        } else if (onReady) {
          entry.waiters.push(onReady);
          if (urgent && entry.decodedImg && !entry.uploaded && glRenderer) {
            entry.uploaded = true;
            glRenderer.uploadToTex(entry.tex, entry.decodedImg);
            entry.ready = true;
            const ws = entry.waiters.splice(0);
            ws.forEach(w => w(entry));
          }
        }
        return entry;
      }
      entry = {
        url,
        tex: glRenderer ? glRenderer.createStepTex(isDepth ? 110 : 10) : null,
        w: 1280,
        h: 720,
        ready: false,
        uploaded: false,
        decodedImg: null,
        waiters: onReady ? [onReady] : []
      };
      texByUrl.set(url, entry);

      const im = new Image();
      im.decoding = 'async';
      const finishDecode = () => {
        if (!alive) return;
        entry.w = im.naturalWidth || 1280;
        entry.h = im.naturalHeight || 720;
        entry.decodedImg = im;
        const doUpload = () => {
          if (!alive || entry.uploaded) return;
          entry.uploaded = true;
          if (glRenderer && entry.tex) {
            glRenderer.uploadToTex(entry.tex, im);
          }
          entry.ready = true;
          const ws = entry.waiters.splice(0);
          ws.forEach(w => w(entry));
        };
        enqueueUpload(doUpload, urgent || entry.waiters.length > 0);
      };
      im.onload = () => {
        if (!alive) return;
        if (typeof im.decode === 'function') {
          im.decode().then(finishDecode, finishDecode);
        } else {
          finishDecode();
        }
      };
      im.onerror = () => {
        if (!alive) return;
        const fbUrl = (!isSacred && !isDepth && typeof KRESIM !== 'undefined' && KRESIM[id]) ? KRESIM[id] : '';
        if (fbUrl && url !== fbUrl) {
          ensureUrlTexture(fbUrl, false, true, fbEntry => {
            entry.tex = fbEntry.tex;
            entry.w = fbEntry.w;
            entry.h = fbEntry.h;
            entry.ready = true;
            const ws = entry.waiters.splice(0);
            ws.forEach(w => w(entry));
          });
        }
      };
      im.src = url;
      return entry;
    };

    let slotImgA = null, slotDepA = null, slotImgB = null, slotDepB = null;

    // Tüm N adımın plaka ve derinlik dokularını sayfa açılır açılmaz arka planda decode edip GPU'ya yükle
    const warmAllSteps = () => {
      if (isSacred) return;
      for (let i = 0; i < N; i++) {
        const a = getStepAssets(id, i);
        const urgent = i === 0;
        ensureUrlTexture(a.img, false, urgent, null);
        if (glRenderer && a.depth) ensureUrlTexture(a.depth, true, urgent, null);
      }
    };

    const swapToStep = (k, spec) => {
      if (isSacred || k < 0 || k >= N) return;
      const assets = getStepAssets(id, k);
      pendingIdx = k;
      morphDir = activeTexIdx < 0 ? 1 : (k >= activeTexIdx ? 1 : -1);

      const applyEntry = imgEntry => {
        if (!alive || pendingIdx !== k) return;
        const firstLoad = activeTexIdx < 0;

        if (glRenderer) {
          if (!firstLoad && slotImgB) {
            slotImgA = slotImgB;
            slotDepA = slotDepB;
            imgSizeA = imgSizeB.slice();
            focA = focB.slice();
            zoomA = zoomB;
            varA = varB;
          } else {
            slotImgA = imgEntry.tex;
            imgSizeA = [imgEntry.w, imgEntry.h];
            focA = spec.f.slice();
            zoomA = spec.z;
            varA = assets.variant || 0;
          }
          slotImgB = imgEntry.tex;
          imgSizeB = [imgEntry.w, imgEntry.h];
          focB = spec.f.slice();
          zoomB = spec.z;
          varB = assets.variant || 0;

          const depEntry = assets.depth ? ensureUrlTexture(assets.depth, true, firstLoad, dp => {
            if (!alive) return;
            if (activeTexIdx === k) {
              slotDepB = dp.tex;
              if (firstLoad || !slotDepA) slotDepA = dp.tex;
              renderOnce();
            }
          }) : null;
          if (depEntry && depEntry.ready) {
            slotDepB = depEntry.tex;
            if (firstLoad || !slotDepA) slotDepA = depEntry.tex;
          }
          stage.classList.remove('is-loading');
        } else if (useCssFallback) {
          if (!fallbackA) {
            fallbackA = document.createElement('img');
            fallbackA.className = 'dio-fallback';
            fallbackB = document.createElement('img');
            fallbackB.className = 'dio-fallback';
            stage.insertBefore(fallbackA, moteCanvas);
            stage.insertBefore(fallbackB, moteCanvas);
            if (glCanvas) glCanvas.remove();
          }
          if (!firstLoad) fallbackA.src = fallbackB.src;
          varB = assets.variant || 0;
          const vv = varB ? VARIANT_VIEWS[varB] : null;
          fallbackB.style.opacity = '0';
          fallbackB.style.objectPosition = vv ? vv.objPos : '50% 50%';
          fallbackB.style.filter = vv ? vv.cssFilter : '';
          fallbackB.src = assets.img;
          requestAnimationFrame(() => { if (fallbackB) fallbackB.style.opacity = '1'; });
          stage.classList.remove('is-loading');
        }

        activeTexIdx = k;
        mix = (firstLoad || red) ? 1.0 : 0.0;
        renderOnce();
      };

      ensureUrlTexture(assets.img, false, true, applyEntry);
    };

    warmAllSteps();

    // Adım gezgini (mevcut .hud, .dz-yuz, .dz-alan, kaydırma ve ok tuşlarını aynen korur)
    let gec = null;
    const kur = k => {
      if (gec) gec.kapat();
      gec = telefonSahnesi(sw, N, k);
      aktifAdim = -1;
    };
    kur(0);

    // İnteraktif Çoklu Adım Film Şeridi (.dio-strip)
    const strip = document.createElement('div');
    strip.className = 'dio-strip';
    strip.setAttribute('role', 'tablist');
    strip.setAttribute('aria-label', isEn ? 'Scene steps' : 'Sahne adımları');
    const thumbs = [];
    for (let i = 0; i < N; i++) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'dio-thumb' + (isSacred ? ' is-sacred' : '') + (i === 0 ? ' is-on' : '');
      btn.setAttribute('role', 'tab');
      btn.setAttribute('aria-selected', i === 0 ? 'true' : 'false');
      btn.setAttribute('aria-label', `${i + 1} / ${N}: ${st[i].t || st[i].n}`);
      if (isSacred) {
        btn.innerHTML = `<canvas class="dio-thumb-cv" width="120" height="74" aria-hidden="true"></canvas><span class="dio-thumb-n">${i + 1}</span>`;
        const tcv = btn.querySelector('canvas');
        if (tcv && typeof window.KM_SACRED_THUMB === 'function') {
          window.KM_SACRED_THUMB(tcv, id, i);
        }
      } else {
        const a = getStepAssets(id, i);
        const vv = a.variant ? VARIANT_VIEWS[a.variant] : null;
        const imgStyle = vv
          ? ` style="object-position:${vv.objPos};transform-origin:${vv.objPos};transform:scale(1.28);filter:${vv.cssFilter}"`
          : '';
        btn.innerHTML = `<img src="${a.img}" alt="" loading="${i < 3 ? 'eager' : 'lazy'}" decoding="async"${imgStyle}><span class="dio-thumb-n">${i + 1}</span>`;
      }
      btn.addEventListener('click', () => {
        if (gec && typeof gec.git === 'function') gec.git(i);
      });
      strip.appendChild(btn);
      thumbs.push(btn);
    }
    const dzAlan = sahne.querySelector('.dz-alan');
    if (dzAlan) dzAlan.insertBefore(strip, dzAlan.firstChild);
    if (isSacred && typeof window.KM_SACRED_THUMB === 'function' && document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        if (!alive) return;
        thumbs.forEach((b, idx) => {
          const tcv = b.querySelector('canvas');
          if (tcv) window.KM_SACRED_THUMB(tcv, id, idx);
        });
      });
    }

    const updateStrip = k => {
      thumbs.forEach((b, i) => {
        const on = i === k;
        b.classList.toggle('is-on', on);
        b.setAttribute('aria-selected', on ? 'true' : 'false');
      });
      const act = thumbs[k];
      if (act && strip.scrollWidth > strip.clientWidth) {
        const target = act.offsetLeft - strip.clientWidth / 2 + act.clientWidth / 2;
        strip.scrollTo({ left: Math.max(0, target), behavior: red ? 'auto' : 'smooth' });
      }
    };

    const resize = () => {
      const r = stage.getBoundingClientRect();
      W = r.width; H = r.height;
      dpr = Math.min(2, devicePixelRatio || 1);
      if (!W || !H) return;
      if (glCanvas && glRenderer) {
        glCanvas.width = Math.max(1, Math.floor(W * dpr));
        glCanvas.height = Math.max(1, Math.floor(H * dpr));
        glRenderer.gl.viewport(0, 0, glCanvas.width, glCanvas.height);
      }
      if (fxCanvas && fxCtx) {
        fxCanvas.width = Math.max(1, Math.floor(W * dpr));
        fxCanvas.height = Math.max(1, Math.floor(H * dpr));
        fxCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
      if (sacredCanvas && sacredCtx) {
        sacredCanvas.width = Math.max(1, Math.floor(W * dpr));
        sacredCanvas.height = Math.max(1, Math.floor(H * dpr));
        sacredCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
      if (linesSvg) linesSvg.setAttribute('viewBox', `0 0 ${W} ${H}`);
      motes.resize(W, H, dpr);
      updatePins(false);
    };

    const setStepHud = k => {
      const a = st[k];
      const hv = $('hv'), hn = $('hn'), rf = $('rf'), rp = $('rp');
      if (hv) hv.textContent = isDemir ? (a.t || a.n) : a.n;
      if (hn) hn.textContent = isDemir ? a.n : `${k + 1} / ${N}`;
      const p = N > 1 ? k / (N - 1) : 1;
      if (rf) rf.style.width = (p * 100) + '%';
      if (rp) rp.style.left = (p * 100) + '%';
    };

    const rebuildPins = k => {
      if (!linesSvg || !pinsBox || isSacred) return;
      const spec = getStepSpec(id, k, st[k]);
      const portrait = W > 0 && H > 0 && W < H * 1.15;
      focTgt = [spec.f[0], spec.f[1]];
      zoomTgt = red ? 1.0 : (portrait ? 1.0 : spec.z);
      linesSvg.innerHTML = '';
      pinsBox.innerHTML = '';
      pinObjs = (spec.p || []).map(item => {
        const NS = 'http://www.w3.org/2000/svg';
        const halo = document.createElementNS(NS, 'path'); halo.setAttribute('class', 'dio-leader-halo');
        const path = document.createElementNS(NS, 'path'); path.setAttribute('class', 'dio-leader');
        linesSvg.append(halo, path);
        const pin = document.createElement('div'); pin.className = 'dio-pin';
        const dot = document.createElement('div'); dot.className = 'dio-dot';
        const badge = document.createElement('div'); badge.className = 'dio-badge';
        badge.innerHTML = `<b>${esc(item.t)}</b>${item.s ? `<span>${esc(item.s)}</span>` : ''}`;
        pin.append(dot, badge); pinsBox.append(pin);
        return { item, halo, path, dot, badge, ready: false };
      });
      requestAnimationFrame(() => updatePins(true));
      return spec;
    };

    const updatePins = animateDraw => {
      if (!pinObjs.length || !W || !H) return;
      const strength = red ? 0.0 : 0.036;
      const padX = W < 520 ? 80 : 118, padTop = 78, padBot = 52;
      for (let i = 0; i < pinObjs.length; i++) {
        const o = pinObjs[i];
        const [rawAx, rawAy] = coverScreenPoint(o.item.u, o.item.v, W, H, imgSizeB[0], imgSizeB[1], zoomB, focB, ptr, strength);
        const ax = Math.max(16, Math.min(W - 16, rawAx));
        const ay = Math.max(54, Math.min(H - 18, rawAy));
        const bx = Math.max(padX, Math.min(W - padX, o.item.lx * W + ptr[0] * -6));
        const by = Math.max(padTop, Math.min(H - padBot, o.item.ly * H + ptr[1] * -5));
        const elbowX = bx + (ax > bx ? Math.min(44, (ax - bx) * 0.35) : -Math.min(44, (bx - ax) * 0.35));
        const d = `M ${ax.toFixed(1)} ${ay.toFixed(1)} L ${elbowX.toFixed(1)} ${by.toFixed(1)} L ${bx.toFixed(1)} ${by.toFixed(1)}`;
        o.halo.setAttribute('d', d); o.path.setAttribute('d', d);
        o.dot.style.left = ax.toFixed(1) + 'px'; o.dot.style.top = ay.toFixed(1) + 'px';
        o.badge.style.left = bx.toFixed(1) + 'px'; o.badge.style.top = by.toFixed(1) + 'px';
        if (animateDraw && !o.ready && !red) {
          o.ready = true;
          try {
            const len = o.path.getTotalLength();
            o.path.style.strokeDasharray = len; o.path.style.strokeDashoffset = len;
            o.halo.style.strokeDasharray = len; o.halo.style.strokeDashoffset = len;
            requestAnimationFrame(() => { o.path.style.strokeDashoffset = '0'; o.halo.style.strokeDashoffset = '0'; });
          } catch (e) {}
        }
      }
    };

    const drawFrame = (tSec, dt) => {
      const k = gec ? gec.adim() : 0;
      if (k !== aktifAdim) {
        aktifAdim = k;
        setStepHud(k);
        updateStrip(k);
        const spec = rebuildPins(k) || getStepSpec(id, k, st[k]);
        swapToStep(k, spec);
      }

      const lerp = red ? 1.0 : Math.min(1.0, dt * 9.5);
      ptr[0] += (ptrTgt[0] - ptr[0]) * lerp;
      ptr[1] += (ptrTgt[1] - ptr[1]) * lerp;
      if (mix < 1.0) {
        mix = red ? 1.0 : Math.min(1.0, mix + dt / 0.28);
      }
      const easeMix = 1.0 - Math.pow(1.0 - mix, 3);

      stepF = (red || !dt) ? k : stepF + (k - stepF) * Math.min(1, dt * 15.0);
      if (Math.abs(stepF - k) < 0.002) stepF = k;
      if (isSacred && sacredCtx) {
        if (typeof window.KM_DRAW_SACRED_STORY === 'function') {
          window.KM_DRAW_SACRED_STORY(sacredCtx, W, H, red ? 0 : tSec, id, stepF, isEn);
        } else {
          drawSacredScene(sacredCtx, W, H, red ? 0 : tSec, id, stepF);
        }
      } else if (glRenderer && activeTexIdx >= 0) {
        const gl = glRenderer.gl, U = glRenderer.U;
        gl.useProgram(glRenderer.prog);
        glRenderer.bindPair(slotImgA, slotDepA, slotImgB, slotDepB);
        gl.uniform2f(U.uRes, glCanvas.width, glCanvas.height);
        gl.uniform2f(U.uImgSizeA, imgSizeA[0], imgSizeA[1]);
        gl.uniform2f(U.uImgSizeB, imgSizeB[0], imgSizeB[1]);
        gl.uniform2f(U.uPointer, ptr[0], ptr[1]);
        gl.uniform2f(U.uFocusA, focA[0], focA[1]);
        gl.uniform2f(U.uFocusB, focB[0], focB[1]);
        gl.uniform1f(U.uZoomA, zoomA);
        gl.uniform1f(U.uZoomB, zoomB);
        gl.uniform1f(U.uMix, easeMix);
        gl.uniform1f(U.uDir, morphDir);
        gl.uniform1f(U.uTime, red ? 0.0 : tSec);
        gl.uniform1f(U.uStrength, red ? 0.0 : 0.036);
        gl.uniform1f(U.uVariantA, varA);
        gl.uniform1f(U.uVariantB, varB);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      } else if (useCssFallback && fallbackB) {
        const tx = -ptr[0] * 14, ty = -ptr[1] * 10;
        fallbackB.style.transform = `perspective(1100px) translate3d(${tx.toFixed(1)}px,${ty.toFixed(1)}px,0) scale(${zoomB.toFixed(3)})`;
      }

      const hasTarihFx = !isSacred && !!(window.KM_TARIH_FX && typeof window.KM_TARIH_FX[id] === 'function');
      if (fxCtx && (!red || hasTarihFx)) drawLiveFx(fxCtx, W, H, red ? 0 : tSec, id, stepF);
      if (!red) motes.draw(tSec, dt, ptr[0], ptr[1]);
      updatePins(false);
    };

    const renderOnce = () => { if (alive) drawFrame(performance.now() * 0.001, 0.016); };
    const tick = now => {
      if (!alive) return;
      raf = 0;
      if (!visible) return;
      const tSec = now * 0.001;
      const dt = Math.min(0.05, Math.max(0.004, lastT ? (now - lastT) * 0.001 : 0.016));
      lastT = now;
      drawFrame(tSec, dt);
      raf = requestAnimationFrame(tick);
    };
    const startLoop = () => { if (alive && visible && !raf) { lastT = performance.now(); raf = requestAnimationFrame(tick); } };

    const onMove = e => {
      if (red) return;
      const r = stage.getBoundingClientRect();
      if (!r.width || !r.height) return;
      ptrTgt[0] = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width) * 2 - 1));
      ptrTgt[1] = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height) * 2 - 1));
    };
    const onLeave = () => { ptrTgt[0] = 0; ptrTgt[1] = 0; };
    sahne.addEventListener('pointermove', onMove, { passive: true });
    sahne.addEventListener('pointerleave', onLeave, { passive: true });

    const ro = new ResizeObserver(() => { resize(); renderOnce(); }); ro.observe(stage);
    const io = new IntersectionObserver(es => { visible = es.some(en => en.isIntersecting); if (visible) startLoop(); }, { rootMargin: '80px' });
    io.observe(stage);

    resize(); renderOnce(); startLoop();

    cleanup.push(() => {
      alive = false;
      if (raf) cancelAnimationFrame(raf);
      if (gec) gec.kapat();
      ro.disconnect(); io.disconnect();
      sahne.removeEventListener('pointermove', onMove);
      sahne.removeEventListener('pointerleave', onLeave);
      if (glRenderer) glRenderer.destroy();
      sahne.classList.remove('is-dio');
      if (stage.parentNode) stage.remove();
      if (strip.parentNode) strip.remove();
    });
  }

  sahneBaslat = function (s) { dioramaBaslat(s); };
  demirSahne = function () {
    const s = S.sections.find(x => x.id === 'demir');
    if (s) dioramaBaslat(s);
  };

  // /rum/ sayfasında hem 6-adımlı 2.5B #sw diorama sahnesini (rum.webp + KM_TARIH_FX.rum)
  // hem de sağ sütundaki #mod etkileşimli harita & -430 m Lut Gölü kesitini birlikte etkinleştir.
  if (typeof O !== 'undefined' && O) {
    const origSahne = O.sahne;
    const origSahneAc = O.sahneAc;
    const origModVar = O.modVar;
    const origMod = O.mod;
    const origModAc = O.modAc;
    const origSahneTus = O.sahneTus;

    if (typeof origSahne === 'function') {
      O.sahne = function (s) {
        if (s && s.id === 'rum') {
          const st = O.metin(s);
          if (st && st.length) {
            const isEn = document.documentElement.lang === 'en';
            const lblWrap = isEn ? 'Visual walkthrough' : 'Görsel anlatım';
            const lblAnim = isEn ? 'Illustrative animation' : 'Temsilî animasyon';
            return `<section class="sahne-wrap ch-sahne" id="sw" aria-label="${lblWrap}: ${esc(s.baslik)}"><div class="sahne"><canvas id="dc" role="img" aria-label="${lblAnim}: ${esc(st.map(x => x.n).join(', '))}"></canvas><div class="hud"><div class="hud-l"><div class="hud-v" id="hv">${esc(st[0].n)}</div><div class="hud-n" id="hn">1 / ${st.length}</div></div><div class="hud-r"><div class="rail"><div class="rail-f" id="rf"></div><span class="rail-p" id="rp"></span></div></div></div></div><div class="d-steps">${st.map((a, k) => `<div class="d-step"><div class="adim-kart"><div class="ylab">${k + 1}. ${esc(a.n)}</div><p>${esc(a.c)}</p><p class="kq">${esc(a.k)}</p></div></div>`).join('')}</div></section>`;
          }
        }
        return origSahne(s);
      };
    }

    if (typeof origSahneAc === 'function') {
      O.sahneAc = function (s) {
        if (s && s.id === 'rum') {
          dioramaBaslat(s);
          return;
        }
        origSahneAc(s);
      };
    }

    if (typeof origModVar === 'function') {
      O.modVar = function (s) {
        if (s && s.id === 'rum') {
          return typeof MODS !== 'undefined' && !!MODS.rum;
        }
        return origModVar(s);
      };
    }

    if (typeof origMod === 'function') {
      O.mod = function (s) {
        if (s && s.id === 'rum') {
          return O.modVar(s) ? '<div class="modwrap" id="mod"></div>' : '';
        }
        return origMod(s);
      };
    }

    if (typeof origModAc === 'function') {
      O.modAc = function (s) {
        if (s && s.id === 'rum') {
          if (O.modVar(s)) MODS.rum($('mod'), s);
          return;
        }
        origModAc(s);
      };
    }

    if (typeof origSahneTus === 'function') {
      O.sahneTus = function (e) {
        if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return false;
        const boxes = [...document.querySelectorAll('.sahne-wrap.dz, .rs.dz')];
        if (boxes.length > 1) {
          const hit = boxes.find(box => {
            const y = box.querySelector('.dz-yuz, .rs-map');
            if (!y) return false;
            const r = y.getBoundingClientRect();
            return r.height > 0 && r.bottom >= innerHeight * 0.25 && r.top <= innerHeight * 0.75;
          });
          if (!hit) return false;
          const b = hit.querySelector(e.key === 'ArrowRight' ? '.dz-i' : '.dz-g');
          if (!b || b.getAttribute('aria-disabled') === 'true' || b.textContent === 'Okumaya devam' || b.textContent === 'Continue reading') return true;
          b.click();
          return true;
        }
        return origSahneTus(e);
      };
    }
  }
})();
