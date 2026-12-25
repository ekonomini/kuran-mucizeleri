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
        // Derinlik temelli katman geçiş eğrisi
        float cut = smoothstep(m - 0.22, m + 0.22, (1.0 - resB.a) * 0.42 + m * 0.58 + (vUv.x - 0.5) * 0.10 * uDir);
        float blend = smoothstep(0.0, 1.0, m);
        col = mix(resA.rgb, resB.rgb, clamp(blend * 0.78 + cut * 0.22, 0.0, 1.0));
        // Altın topoğrafik katman ayrıştırma tarama ışığı
        float scanMask = sin(m * 3.14159265);
        float cD = (resB.a - m) / 0.052;
        float contour = exp(-cD * cD);
        float wD = ((uDir > 0.0 ? vUv.x : 1.0 - vUv.x) - m) / 0.06;
        float wave = exp(-wD * wD);
        col += vec3(0.92, 0.72, 0.38) * (contour * 0.28 + wave * 0.16) * scanMask;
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

    const makeTex = (unit, fillByte) => {
      const t = gl.createTexture();
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([fillByte, fillByte, fillByte, 255]));
      return t;
    };
    const texImgA = makeTex(0, 10), texDepthA = makeTex(1, 110);
    const texImgB = makeTex(2, 10), texDepthB = makeTex(3, 110);

    return {
      gl, prog, U, texImgA, texDepthA, texImgB, texDepthB,
      upload(unit, tex, imgEl) {
        if (!imgEl) return;
        gl.activeTexture(gl.TEXTURE0 + unit);
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, imgEl);
      },
      destroy() {
        try {
          [texImgA, texDepthA, texImgB, texDepthB].forEach(t => gl.deleteTexture(t));
          gl.deleteBuffer(buf); gl.deleteProgram(prog);
          gl.deleteShader(vs); gl.deleteShader(fs);
          const ext = gl.getExtension('WEBGL_lose_context');
          if (ext) ext.loseContext();
        } catch (e) {}
      }
    };
  }

  // ---- 60fps Konu & Adım Duyarlı Canlı Bilimsel Hareket Katmanı (.dio-fx) ----
  function drawLiveFx(ctx, W, H, t, id, stepIdx) {
    ctx.clearRect(0, 0, W, H);
    if (!W || !H) return;
    ctx.save();
    const gold = '229,182,100';
    const cyan = '136,220,224';

    if (id === 'direksiz') {
      const cx = W * 0.5, gy = H * 0.86;
      if (stepIdx === 3) {
        // Adım 4: görünmeyen dikey altın kuvvet sütunları (katman arası akış)
        for (let i = 0; i < 5; i++) {
          const x = W * (0.20 + i * 0.15);
          const g = ctx.createLinearGradient(x, gy, x, H * 0.18);
          g.addColorStop(0, `rgba(${gold},0.0)`);
          g.addColorStop(0.5, `rgba(${gold},${(0.14 + 0.08 * Math.sin(t * 1.8 + i)).toFixed(3)})`);
          g.addColorStop(1, `rgba(${cyan},0.0)`);
          ctx.fillStyle = g;
          ctx.fillRect(x - 10, H * 0.16, 20, gy - H * 0.16);
          const py = gy - ((t * 48 + i * 62) % (gy - H * 0.18));
          ctx.beginPath(); ctx.arc(x, py, 2.2, 0, 6.283);
          ctx.fillStyle = `rgba(255,235,180,0.68)`; ctx.fill();
        }
      } else if (stepIdx === 4) {
        // Adım 5: Dünya ve Mars etrafında nabız atan çekim alanı halkaları
        for (let k = 0; k < 3; k++) {
          const r = Math.min(W, H) * (0.16 + ((t * 0.14 + k * 0.33) % 1) * 0.24);
          const a = (1 - ((t * 0.14 + k * 0.33) % 1)) * 0.28;
          ctx.strokeStyle = `rgba(${gold},${a.toFixed(3)})`; ctx.lineWidth = 1.2;
          ctx.beginPath(); ctx.arc(W * 0.34, H * 0.50, r, 0, 6.283); ctx.stroke();
        }
      } else {
        // Atmosferik denge yayları ve akan ışık noktaları
        for (let i = 0; i < 3; i++) {
          const R = Math.max(W * 0.55, H * 0.9) + i * 28;
          ctx.strokeStyle = `rgba(${i === 0 ? gold : cyan},${(0.16 - i * 0.03).toFixed(3)})`;
          ctx.lineWidth = i === 0 ? 1.5 : 1;
          ctx.beginPath(); ctx.arc(cx, H * 0.94 + R * 0.65, R, Math.PI * 1.18, Math.PI * 1.82); ctx.stroke();
          const ang = Math.PI * (1.22 + ((t * 0.06 + i * 0.31) % 0.56));
          const px = cx + Math.cos(ang) * R, py = H * 0.94 + R * 0.65 + Math.sin(ang) * R;
          if (py > 0 && py < H) {
            ctx.beginPath(); ctx.arc(px, py, 2.5, 0, 6.283);
            ctx.fillStyle = `rgba(255,232,175,0.75)`; ctx.fill();
          }
        }
      }
    } else if (id === 'dag-hareket') {
      // Yüksekte kayan bulut akımları + derinlikte manto konveksiyon okları
      for (let i = 0; i < 4; i++) {
        const x = ((t * (28 + i * 9) + i * W * 0.28) % (W + 180)) - 90;
        const y = H * (0.19 + (i % 2) * 0.09);
        const cg = ctx.createLinearGradient(x - 70, y, x + 70, y);
        cg.addColorStop(0, 'rgba(255,245,220,0)');
        cg.addColorStop(0.5, 'rgba(255,245,220,0.16)');
        cg.addColorStop(1, 'rgba(255,245,220,0)');
        ctx.fillStyle = cg; ctx.fillRect(x - 70, y - 5, 140, 10);
      }
      // Derin tektonik kayma vektörleri
      const my = H * 0.80;
      for (let i = 0; i < 5; i++) {
        const dir = stepIdx === 4 ? (i < 2 ? -1 : 1) : 1;
        const px = ((t * 24 * dir + i * W * 0.22 + W * 4) % (W + 40)) - 20;
        ctx.strokeStyle = `rgba(242,162,82,0.46)`; ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(px - 10 * dir, my - 4); ctx.lineTo(px, my); ctx.lineTo(px - 10 * dir, my + 4);
        ctx.stroke();
      }
    } else if (id === 'pulsar') {
      const cx = W * 0.50, cy = H * 0.48;
      const ang = t * 1.9;
      for (let s = 0; s < 2; s++) {
        const a = ang + s * Math.PI;
        const g = ctx.createLinearGradient(cx, cy, cx + Math.cos(a) * W * 0.48, cy + Math.sin(a) * W * 0.48);
        g.addColorStop(0, `rgba(255,242,205,0.42)`);
        g.addColorStop(1, `rgba(${cyan},0)`);
        ctx.strokeStyle = g; ctx.lineWidth = 10; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(a) * W * 0.48, cy + Math.sin(a) * W * 0.48); ctx.stroke();
      }
      for (let k = 0; k < 3; k++) {
        const p = ((t * 0.55 + k * 0.33) % 1);
        ctx.strokeStyle = `rgba(${gold},${((1 - p) * 0.32).toFixed(3)})`; ctx.lineWidth = 1.3;
        ctx.beginPath(); ctx.arc(cx, cy, 18 + p * Math.min(W, H) * 0.38, 0, 6.283); ctx.stroke();
      }
    } else if (id === 'tavan' || id === 'geri-donduren') {
      // Süzülen meteor çizgisi / radyo dalgası yayları
      if (id === 'tavan') {
        const p = (t * 0.42) % 1;
        if (p < 0.55) {
          const k = p / 0.55;
          const mx = W * (0.85 - k * 0.38), my = H * (0.12 + k * 0.24);
          const g = ctx.createLinearGradient(mx + 64, my - 40, mx, my);
          g.addColorStop(0, 'rgba(255,215,140,0)');
          g.addColorStop(1, `rgba(255,235,180,${((1 - k) * 0.92).toFixed(3)})`);
          ctx.strokeStyle = g; ctx.lineWidth = 2.6;
          ctx.beginPath(); ctx.moveTo(mx + 64, my - 40); ctx.lineTo(mx, my); ctx.stroke();
        }
      } else {
        for (let k = 0; k < 4; k++) {
          const p = (t * 0.38 + k * 0.25) % 1;
          ctx.strokeStyle = `rgba(${gold},${((1 - p) * 0.28).toFixed(3)})`; ctx.lineWidth = 1.4;
          ctx.beginPath(); ctx.arc(W * 0.24, H * 0.78, 22 + p * W * 0.55, Math.PI * 1.15, Math.PI * 1.92); ctx.stroke();
        }
      }
    } else if (id === 'berzah' || id === 'dalga') {
      // Canlı haloklin / iç dalga titreşimi
      const yMid = id === 'berzah' ? H * 0.52 : H * (0.34 + stepIdx * 0.08);
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        for (let x = 0; x <= W; x += 16) {
          const y = yMid + i * 22 + Math.sin(x * 0.016 - t * (1.2 + i * 0.3) + i) * (7 + i * 3);
          if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = i === 0 ? `rgba(${gold},0.28)` : `rgba(${cyan},0.16)`;
        ctx.lineWidth = i === 0 ? 1.5 : 1;
        ctx.stroke();
      }
    } else if (id === 'yorunge' || id === 'yuvarlak' || id === 'genisleme' || id === 'ayrilma' || id === 'zaman') {
      const cx = W * 0.5, cy = H * 0.5;
      for (let k = 0; k < 2; k++) {
        const rx = W * (0.24 + k * 0.14), ry = H * (0.16 + k * 0.10);
        ctx.strokeStyle = `rgba(${gold},${(0.16 - k * 0.05).toFixed(3)})`; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, -0.22 + k * 0.18, 0, 6.283); ctx.stroke();
        const ang = t * (0.45 - k * 0.18) + k * 2.1;
        const px = cx + Math.cos(ang) * rx * Math.cos(-0.22 + k * 0.18) - Math.sin(ang) * ry * Math.sin(-0.22 + k * 0.18);
        const py = cy + Math.cos(ang) * rx * Math.sin(-0.22 + k * 0.18) + Math.sin(ang) * ry * Math.cos(-0.22 + k * 0.18);
        ctx.beginPath(); ctx.arc(px, py, 3.0, 0, 6.283);
        ctx.fillStyle = `rgba(255,232,178,0.82)`; ctx.fill();
      }
    } else if (id === 'parmak-izi' || id === 'firavun' || id === 'korunmusluk' || id === 'hiyeroglif' || id === 'dag-kazik') {
      // Zarif altın lazer/optik tarama çizgisi (biyometrik / radyografi / jeolojik derinlik)
      const sy = H * (0.14 + (0.5 + 0.5 * Math.sin(t * 0.85)) * 0.72);
      const sg = ctx.createLinearGradient(0, sy - 18, 0, sy + 18);
      sg.addColorStop(0, `rgba(${gold},0)`);
      sg.addColorStop(0.5, `rgba(${gold},0.16)`);
      sg.addColorStop(1, `rgba(${gold},0)`);
      ctx.fillStyle = sg; ctx.fillRect(0, sy - 18, W, 36);
      ctx.strokeStyle = `rgba(${gold},0.42)`; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(W * 0.08, sy); ctx.lineTo(W * 0.92, sy); ctx.stroke();
    } else if (id === 'ari') {
      // Altın 8-şekilli dans izi
      const cx = W * 0.5, cy = H * 0.52, rx = Math.min(W, H) * 0.18, ry = rx * 0.45;
      const p = t * 1.1;
      ctx.strokeStyle = `rgba(${gold},0.22)`; ctx.lineWidth = 1.4;
      ctx.beginPath();
      for (let i = 0; i <= 48; i++) {
        const a = (i / 48) * 6.283;
        const x = cx + Math.sin(a) * rx, y = cy + Math.sin(a * 2) * ry;
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.beginPath(); ctx.arc(cx + Math.sin(p) * rx, cy + Math.sin(p * 2) * ry, 4, 0, 6.283);
      ctx.fillStyle = `rgba(255,234,175,0.9)`; ctx.fill();
    } else if (id === 'on-lob' || id === 'aci' || id === 'uyku') {
      // Sinir atımı / işitme perdesi dalga akışı
      const y0 = H * 0.52;
      for (let k = 0; k < 2; k++) {
        ctx.beginPath();
        for (let x = 0; x <= W; x += 12) {
          const damp = id === 'uyku' && x > W * 0.55 ? Math.exp(-(x - W * 0.55) * 0.015) : 1;
          const y = y0 + (k - 0.5) * 28 + Math.sin(x * 0.032 - t * 2.8 + k * 1.6) * 14 * damp;
          if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = `rgba(${k === 0 ? gold : cyan},0.24)`; ctx.lineWidth = 1.4; ctx.stroke();
      }
    } else {
      // Evrensel zarif altın optik halka nefesi
      const cx = W * 0.5, cy = H * 0.5;
      const r = Math.min(W, H) * (0.34 + 0.015 * Math.sin(t * 1.1));
      ctx.strokeStyle = `rgba(${gold},0.13)`; ctx.lineWidth = 1;
      ctx.setLineDash([4, 10]);
      ctx.beginPath(); ctx.arc(cx, cy, r, t * 0.08, t * 0.08 + 6.283); ctx.stroke();
      ctx.setLineDash([]);
    }
    ctx.restore();
  }

  // ---- Dini Hassasiyet: 6 Farklı Canlı Fotoğrafsız Kutsal Geometri Kompozisyonu ----
  function drawSacredScene(ctx, W, H, t, id, stepIdx) {
    ctx.clearRect(0, 0, W, H);
    const cx = W * 0.5, cy = H * 0.5, R = Math.min(W, H) * 0.36;
    const bg = ctx.createRadialGradient(cx, cy, R * 0.08, cx, cy, Math.max(W, H) * 0.65);
    bg.addColorStop(0, stepIdx === 3 && id === 'kevser' ? 'rgba(229,182,100,0.22)' : 'rgba(196,142,68,0.14)');
    bg.addColorStop(0.55, 'rgba(20,17,14,0.88)');
    bg.addColorStop(1, '#06070B');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);

    ctx.save();
    ctx.strokeStyle = 'rgba(229,182,100,0.34)';
    ctx.lineWidth = 1.2;

    if (id === 'kevser') {
      if (stepIdx === 0) {
        // 3 eş merkezli gayb zaman halkası
        [0.62, 0.88, 1.16].forEach((m, i) => {
          ctx.setLineDash(i === 1 ? [5, 7] : []);
          ctx.beginPath(); ctx.arc(cx, cy, R * m, t * 0.08 * (i % 2 ? -1 : 1), t * 0.08 * (i % 2 ? -1 : 1) + 6.283); ctx.stroke();
        });
        ctx.setLineDash([]);
      } else if (stepIdx === 1) {
        // Sönen tekil kor + sakin altın merkez
        ctx.beginPath(); ctx.arc(cx - R * 0.42, cy, 7, 0, 6.283);
        ctx.fillStyle = 'rgba(205,122,82,0.55)'; ctx.fill();
        ctx.beginPath(); ctx.arc(cx + R * 0.25, cy, R * 0.22, 0, 6.283);
        ctx.strokeStyle = 'rgba(244,218,162,0.6)'; ctx.stroke();
      } else if (stepIdx === 2) {
        // Daralan koyu kafes içinde sarsılmayan iç ışık
        for (let i = 0; i < 6; i++) {
          const a = i * Math.PI / 3 + Math.sin(t * 0.6) * 0.04;
          ctx.strokeStyle = 'rgba(180,145,105,0.28)';
          ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * R * 1.1, cy + Math.sin(a) * R * 1.1);
          ctx.lineTo(cx + Math.cos(a) * R * 0.48, cy + Math.sin(a) * R * 0.48); ctx.stroke();
        }
        ctx.beginPath(); ctx.arc(cx, cy, R * 0.34, 0, 6.283); ctx.strokeStyle = 'rgba(244,218,162,0.75)'; ctx.stroke();
      } else if (stepIdx === 3) {
        // Kevser: akan altın yıldız nehir akışı
        for (let i = 0; i < 24; i++) {
          const p = (t * 0.18 + i * 0.045) % 1;
          const x = W * p, y = cy + Math.sin(p * 6.28 + t * 0.8 + i * 0.3) * R * 0.38;
          ctx.beginPath(); ctx.arc(x, y, 2 + (i % 3) * 1.4, 0, 6.283);
          ctx.fillStyle = `rgba(245,212,132,${(Math.sin(p * Math.PI) * 0.85).toFixed(3)})`; ctx.fill();
        }
        ctx.beginPath(); ctx.arc(cx, cy, R * 0.85, 0, 6.283); ctx.stroke();
      } else if (stepIdx === 4) {
        // İki parça: solda kesik çizgi, sağda yeşeren altın soy ağacı
        ctx.strokeStyle = 'rgba(195,120,90,0.6)'; ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.moveTo(cx - R * 0.65, cy + R * 0.65); ctx.lineTo(cx - R * 0.65, cy - R * 0.12); ctx.stroke();
        const branch = (x, y, a, l, d) => {
          if (!d) return;
          const nx = x + Math.cos(a) * l, ny = y + Math.sin(a) * l;
          ctx.strokeStyle = `rgba(229,182,100,${(0.32 + d * 0.14).toFixed(2)})`;
          ctx.lineWidth = d * 0.85;
          ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(nx, ny); ctx.stroke();
          branch(nx, ny, a - 0.38, l * 0.72, d - 1);
          branch(nx, ny, a + 0.38, l * 0.72, d - 1);
        };
        branch(cx + R * 0.55, cy + R * 0.68, -Math.PI / 2, R * 0.52, 4);
      } else {
        // Genişleyen küresel ışık düğümleri takımyıldızı
        const pts = [];
        for (let i = 0; i < 12; i++) {
          const a = i * (6.283 / 12) + t * 0.06;
          const r = R * (0.58 + 0.38 * ((i % 2) * 0.8 + 0.2));
          pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
        }
        pts.forEach(([x, y], i) => {
          const [x2, y2] = pts[(i + 5) % pts.length];
          ctx.strokeStyle = 'rgba(229,182,100,0.22)'; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x2, y2); ctx.stroke();
          ctx.beginPath(); ctx.arc(x, y, 3.2, 0, 6.283); ctx.fillStyle = '#F5D68E'; ctx.fill();
        });
      }
    } else {
      // Tebbet 0..5 — tamamen soyut geometrik ışık sahneleri
      const spin = t * 0.08 * (stepIdx % 2 ? -1 : 1);
      for (let i = 0; i < 8; i++) {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(spin + i * Math.PI / 4);
        const s = R * (stepIdx === 4 ? 0.65 + Math.sin(t + i) * 0.08 : 0.76);
        ctx.strokeStyle = stepIdx === 2 ? 'rgba(228,154,92,0.34)' : 'rgba(229,182,100,0.30)';
        ctx.strokeRect(-s * 0.5, -s * 0.5, s, s);
        ctx.restore();
      }
      if (stepIdx === 1) {
        // Kırılan dış halka
        ctx.strokeStyle = 'rgba(229,182,100,0.58)'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(cx, cy, R * 0.96, 0.4, 5.2); ctx.stroke();
      } else if (stepIdx === 3) {
        // Yayılan davet halkaları
        for (let k = 0; k < 3; k++) {
          const p = (t * 0.35 + k * 0.33) % 1;
          ctx.strokeStyle = `rgba(229,182,100,${((1 - p) * 0.45).toFixed(3)})`;
          ctx.beginPath(); ctx.arc(cx, cy, R * (0.28 + p * 0.95), 0, 6.283); ctx.stroke();
        }
      } else if (stepIdx === 5) {
        // Denge çizgisi
        ctx.strokeStyle = 'rgba(244,218,162,0.65)'; ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.moveTo(cx - R * 0.85, cy); ctx.lineTo(cx + R * 0.85, cy); ctx.stroke();
        ctx.beginPath(); ctx.arc(cx - R * 0.65, cy, 8, 0, 6.283); ctx.stroke();
        ctx.beginPath(); ctx.arc(cx + R * 0.65, cy, 8, 0, 6.283); ctx.fillStyle = '#E5B664'; ctx.fill();
      }
    }
    ctx.restore();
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
      const arWord = (S.ayet[s.hero[0]] && S.ayet[s.hero[0]].ar.split(' ')[0]) || '';
      stage.innerHTML = `<canvas class="dio-sacred-cv" aria-hidden="true"></canvas><div class="dio-sacred-emblem" style="position:absolute;inset:0;display:grid;place-content:center;z-index:2;pointer-events:none;"><span class="dio-ar" lang="ar" dir="rtl">${esc(arWord)}</span><small>${esc(refOf(s.hero))}</small></div><canvas class="dio-mote" aria-hidden="true"></canvas><div class="dio-vignette"></div>`;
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
    let aktifAdim = -1, pinObjs = [];
    let visible = true, alive = true, raf = 0, lastT = 0;
    let fallbackA = null, fallbackB = null, useCssFallback = !isSacred && !glRenderer;

    // Adım başına görsel & derinlik önbelleği
    const imgCache = new Map();
    const depCache = new Map();

    const loadImg = (url, map, onOk) => {
      if (!url) return;
      const existing = map.get(url);
      if (existing) {
        if (existing.complete && existing.naturalWidth > 0 && onOk) onOk(existing);
        return;
      }
      const im = new Image();
      im.decoding = 'async';
      im.onload = () => { if (alive && onOk) onOk(im); };
      im.onerror = () => {
        if (!alive || !onOk) return;
        const fbUrl = (!isSacred && typeof KRESIM !== 'undefined' && KRESIM[id]) ? KRESIM[id] : '';
        if (fbUrl && url !== fbUrl) {
          const fb = map.get(fbUrl);
          if (fb && fb.complete && fb.naturalWidth > 0) { onOk(fb); return; }
        }
      };
      im.src = url;
      map.set(url, im);
    };

    const preloadStep = idx => {
      if (isSacred || idx < 0 || idx >= N) return;
      const a = getStepAssets(id, idx);
      loadImg(a.img, imgCache, null);
      if (glRenderer) loadImg(a.depth, depCache, null);
    };

    const swapToStep = (k, spec) => {
      if (isSacred || k < 0 || k >= N) return;
      const assets = getStepAssets(id, k);
      pendingIdx = k;
      morphDir = activeTexIdx < 0 ? 1 : (k >= activeTexIdx ? 1 : -1);

      const applyImg = im => {
        if (!alive || pendingIdx !== k) return;
        const firstLoad = activeTexIdx < 0;
        const nw = im.naturalWidth || 1280, nh = im.naturalHeight || 720;

        if (glRenderer) {
          if (!firstLoad) {
            const prevA = getStepAssets(id, activeTexIdx);
            const prevIm = imgCache.get(prevA.img);
            const prevDp = depCache.get(prevA.depth);
            if (prevIm && prevIm.complete && prevIm.naturalWidth > 0) {
              glRenderer.upload(0, glRenderer.texImgA, prevIm);
              imgSizeA = [prevIm.naturalWidth, prevIm.naturalHeight];
            }
            if (prevDp && prevDp.complete && prevDp.naturalWidth > 0) {
              glRenderer.upload(1, glRenderer.texDepthA, prevDp);
            }
            focA = focB.slice();
            zoomA = zoomB;
            varA = varB;
          } else {
            glRenderer.upload(0, glRenderer.texImgA, im);
            imgSizeA = [nw, nh];
            focA = spec.f.slice();
            zoomA = spec.z;
            varA = assets.variant || 0;
          }
          glRenderer.upload(2, glRenderer.texImgB, im);
          imgSizeB = [nw, nh];
          focB = spec.f.slice();
          zoomB = spec.z;
          varB = assets.variant || 0;
          const dpCached = depCache.get(assets.depth);
          if (dpCached && dpCached.complete && dpCached.naturalWidth > 0) {
            glRenderer.upload(3, glRenderer.texDepthB, dpCached);
            if (firstLoad) glRenderer.upload(1, glRenderer.texDepthA, dpCached);
          } else {
            loadImg(assets.depth, depCache, dp => {
              if (activeTexIdx === k && glRenderer) {
                glRenderer.upload(3, glRenderer.texDepthB, dp);
                renderOnce();
              }
            });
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
        // Komşu adımları sessizce önbelleğe al
        preloadStep(k + 1);
        preloadStep(k - 1);
      };

      const cached = imgCache.get(assets.img);
      if (cached && cached.complete && cached.naturalWidth > 0) {
        applyImg(cached);
      } else {
        loadImg(assets.img, imgCache, applyImg);
      }
    };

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
        btn.innerHTML = `<span class="dio-thumb-n">${i + 1}</span>`;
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

      const lerp = red ? 1.0 : Math.min(1.0, dt * 4.5);
      ptr[0] += (ptrTgt[0] - ptr[0]) * lerp;
      ptr[1] += (ptrTgt[1] - ptr[1]) * lerp;
      if (mix < 1.0) {
        mix = red ? 1.0 : Math.min(1.0, mix + dt / 0.68);
      }
      const easeMix = 1.0 - Math.pow(1.0 - mix, 3);

      if (isSacred && sacredCtx) {
        drawSacredScene(sacredCtx, W, H, red ? 0 : tSec, id, k);
      } else if (glRenderer && activeTexIdx >= 0) {
        const gl = glRenderer.gl, U = glRenderer.U;
        gl.useProgram(glRenderer.prog);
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

      if (!red && fxCtx) drawLiveFx(fxCtx, W, H, tSec, id, k);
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
})();
