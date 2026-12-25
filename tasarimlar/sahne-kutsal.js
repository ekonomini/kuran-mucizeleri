/* ================= KUTSAL ANLATI SAHNESİ (KEVSER 108 & TEBBET 111) =================
   Dini hassasiyet gereği kesinlikle insan figürü, silüet, yüz veya anatomik el içermez.
   Her adım (1/6 .. 6/6) sahnenin altındaki kaynaklı açıklamayı ve Diyanet Kur'an Yolu
   Tefsiri bağlamını mimari, botanik, mushaf, astronomik ve sembolik nesnelerle canlandırır.
   Dışa açılan sözleşme:
     1. window.KM_DRAW_SACRED_STORY(ctx, W, H, t, id, stepF, isEn)
     2. window.KM_SACRED_THUMB(canvas, id, stepIdx)
   =================================================================================== */

(function () {
  'use strict';

  const TAU = Math.PI * 2;
  const FONT_TITLE = '"Prata", Georgia, serif';
  const FONT_SANS = '"Instrument Sans", system-ui, sans-serif';
  const FONT_AR = '"Amiri Quran", Georgia, serif';

  // S.ayet yüklenmemişse veya bağımsız testte kullanılırsa birebir Uthmani yedekleri
  const VERBATIM_AR = {
    '108:1': 'إِنَّآ أَعْطَيْنَٰكَ ٱلْكَوْثَرَ',
    '108:2': 'فَصَلِّ لِرَبِّكَ وَٱنْحَرْ',
    '108:3': 'إِنَّ شَانِئَكَ هُوَ ٱلْأَبْتَرُ',
    '111:1': 'تَبَّتْ يَدَآ أَبِى لَهَبٍۢ وَتَبَّ',
    '111:2': 'مَآ أَغْنَىٰ عَنْهُ مَالُهُۥ وَمَا كَسَبَ',
    '111:3': 'سَيَصْلَىٰ نَارًۭا ذَاتَ لَهَبٍۢ',
    '111:4': 'وَٱمْرَأَتُهُۥ حَمَّالَةَ ٱلْحَطَبِ',
    '111:5': 'فِى جِيدِهَا حَبْلٌۭ مِّن مَّسَدٍۭ'
  };

  function ayetAr(ref) {
    try {
      if (typeof S !== 'undefined' && S && S.ayet && S.ayet[ref] && S.ayet[ref].ar) {
        return S.ayet[ref].ar;
      }
    } catch (e) {}
    return VERBATIM_AR[ref] || '';
  }

  const cl01 = x => (x < 0 ? 0 : x > 1 ? 1 : x);
  const clamp = (x, a, b) => (x < a ? a : x > b ? b : x);
  const lerp = (a, b, u) => a + (b - a) * u;
  const smooth01 = x => {
    const u = cl01(x);
    return u * u * (3 - 2 * u);
  };
  const smoothRange = (x, a, b) => smooth01((x - a) / Math.max(0.0001, b - a));

  // Hermite adım ağırlığı: komşu iki adımın toplam ağırlığı daima 1.0 eder
  function wStep(stepF, k) {
    const d = Math.abs(stepF - k);
    if (d >= 1) return 0;
    const u = 1 - d;
    return u * u * (3 - 2 * u);
  }

  function makeRng(seed) {
    let s = seed % 2147483647;
    if (s <= 0) s += 2147483646;
    return function () {
      s = (s * 16807) % 2147483647;
      return (s - 1) / 2147483646;
    };
  }

  // Deterministik yıldız, kül, kor ve dünya düğümü tabloları
  const STARS = (function () {
    const r = makeRng(108111);
    const out = [];
    for (let i = 0; i < 42; i++) {
      out.push({
        u: 0.04 + r() * 0.92,
        v: 0.03 + r() * 0.62,
        sz: 0.55 + r() * 1.25,
        ph: r() * TAU,
        sp: 0.7 + r() * 1.3
      });
    }
    return out;
  })();

  const PARTICLES = (function () {
    const r = makeRng(613624);
    const out = [];
    for (let i = 0; i < 56; i++) {
      out.push({
        u: r(),
        v: r(),
        sp: 0.22 + r() * 0.45,
        ph: r() * TAU,
        sz: 0.9 + r() * 1.9,
        drift: (r() - 0.5) * 2
      });
    }
    return out;
  })();

  // Küresel ümmet / soy düğümleri (Mekke merkezinden doğu-batı kıtalarına yayılan 14 kol, 64 düğüm)
  const GLOBE_NODES = (function () {
    const r = makeRng(1445);
    const arcs = [];
    const targets = [
      [-0.38, -0.10], [-0.31, -0.20], [-0.24, -0.26], [-0.18, -0.14],
      [-0.12, -0.25], [-0.27, 0.04], [-0.16, 0.11], [0.13, -0.24],
      [0.22, -0.18], [0.30, -0.10], [0.38, -0.02], [0.43, 0.09],
      [0.26, 0.08], [0.14, 0.14]
    ];
    for (let i = 0; i < targets.length; i++) {
      const [du, dv] = targets[i];
      const sub = [];
      const count = 4 + (i % 2);
      for (let j = 1; j <= count; j++) {
        const f = j / count;
        sub.push({
          f,
          jU: (r() - 0.5) * 0.022,
          jV: (r() - 0.5) * 0.022,
          sz: j === count ? 2.4 : 1.45 + (j % 2) * 0.45,
          ph: r() * TAU
        });
      }
      arcs.push({ du, dv, lift: 0.07 + (i % 3) * 0.035, ph: r() * TAU, sub });
    }
    return arcs;
  })();

  function isReducedMotion() {
    try {
      return typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
    } catch (e) {
      return false;
    }
  }

  function rrPath(ctx, x, y, w, h, rad) {
    const r = Math.max(0, Math.min(rad, Math.min(w, h) * 0.5));
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  function softGlow(ctx, x, y, r, rgb, alpha) {
    if (alpha <= 0.004 || r <= 0.5) return;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, `rgba(${rgb},${Math.min(1, alpha).toFixed(3)})`);
    g.addColorStop(0.45, `rgba(${rgb},${(alpha * 0.42).toFixed(3)})`);
    g.addColorStop(1, `rgba(${rgb},0)`);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    ctx.fill();
  }

  // Halo konturlu, yatay taşma korumalı ve otomatik satır kırmalı metin çizici
  function drawWrapLabel(ctx, text, x, y, opts) {
    if (!text) return 0;
    const o = opts || {};
    const fs = o.fs || 12;
    const weight = o.weight || 600;
    const family = o.serif ? FONT_TITLE : FONT_SANS;
    const align = o.align || 'center';
    const color = o.color || '#F4F1EA';
    const maxW = o.maxW || 260;
    const lineH = o.lineH || Math.round(fs * 1.28);
    const minX = o.minX !== undefined ? o.minX : 18;
    const maxX = o.maxX !== undefined ? o.maxX : (ctx.canvas ? ctx.canvas.width : 1200) - 18;

    ctx.save();
    ctx.font = `${weight} ${fs.toFixed(1)}px ${family}`;
    ctx.textBaseline = 'middle';
    ctx.direction = 'ltr';

    // Kelime bazlı 1-2 satır sarma
    const words = String(text).split(/\s+/);
    const lines = [];
    let cur = '';
    for (let i = 0; i < words.length; i++) {
      const test = cur ? cur + ' ' + words[i] : words[i];
      if (ctx.measureText(test).width <= maxW || !cur) {
        cur = test;
      } else {
        lines.push(cur);
        cur = words[i];
      }
    }
    if (cur) lines.push(cur);

    // En fazla 2 satırda tut; aşarsa hafif font küçült
    if (lines.length > 2) {
      const shrunk = Math.max(9.2, fs * 0.88);
      ctx.font = `${weight} ${shrunk.toFixed(1)}px ${family}`;
      lines.length = 0;
      cur = '';
      for (let i = 0; i < words.length; i++) {
        const test = cur ? cur + ' ' + words[i] : words[i];
        if (ctx.measureText(test).width <= maxW * 1.06 || !cur) {
          cur = test;
        } else {
          lines.push(cur);
          cur = words[i];
        }
      }
      if (cur) lines.push(cur);
    }

    let widest = 0;
    for (let i = 0; i < lines.length; i++) {
      const w = ctx.measureText(lines[i]).width;
      if (w > widest) widest = w;
    }

    let drawX = x;
    if (align === 'center') {
      const half = widest * 0.5;
      drawX = clamp(x, minX + half, Math.max(minX + half, maxX - half));
    } else if (align === 'left') {
      drawX = clamp(x, minX, Math.max(minX, maxX - widest));
    } else if (align === 'right') {
      drawX = clamp(x, Math.min(maxX, minX + widest), maxX);
    }

    ctx.textAlign = align;
    ctx.lineJoin = 'round';
    ctx.miterLimit = 2;
    ctx.strokeStyle = o.halo || 'rgba(7, 9, 14, 0.92)';
    ctx.lineWidth = o.haloW !== undefined ? o.haloW : 3.3;

    const startY = y - ((lines.length - 1) * lineH) * 0.5;
    for (let i = 0; i < lines.length; i++) {
      const ly = startY + i * lineH;
      ctx.strokeText(lines[i], drawX, ly);
      ctx.fillStyle = color;
      ctx.fillText(lines[i], drawX, ly);
    }
    ctx.restore();
    return lines.length * lineH;
  }

  function drawArabicLine(ctx, text, x, y, fs, color, maxW) {
    if (!text) return;
    ctx.save();
    let size = fs;
    ctx.font = `400 ${size.toFixed(1)}px ${FONT_AR}`;
    if (maxW) {
      const measured = ctx.measureText(text).width;
      if (measured > maxW && measured > 1) {
        size = Math.max(11, size * (maxW / measured));
        ctx.font = `400 ${size.toFixed(1)}px ${FONT_AR}`;
      }
    }
    ctx.direction = 'rtl';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = 'rgba(7, 9, 14, 0.92)';
    ctx.lineWidth = 3.4;
    ctx.strokeText(text, x, y);
    ctx.fillStyle = color || '#F4E7CE';
    ctx.fillText(text, x, y);
    ctx.restore();
  }

  // Mat obsidyen müze bilgi plakası (kesinlikle blur/cam efekti içermez)
  function drawPlaque(ctx, cx, cy, title, sub, opts) {
    const o = opts || {};
    const W = o.stageW || 600;
    const minX = 16;
    const maxX = W - 16;
    const fs1 = o.fs1 || clamp(W * 0.0185, 10, 12.4);
    const fs2 = o.fs2 || clamp(W * 0.016, 9.2, 11.2);
    ctx.save();
    ctx.font = `600 ${fs1.toFixed(1)}px ${FONT_SANS}`;
    const w1 = title ? ctx.measureText(title).width : 0;
    ctx.font = `500 ${fs2.toFixed(1)}px ${FONT_SANS}`;
    const w2 = sub ? ctx.measureText(sub).width : 0;
    const padH = 11;
    const boxW = Math.min(W - 32, Math.max(w1, w2) + padH * 2 + (o.dot ? 14 : 0));
    const boxH = sub ? Math.round(fs1 + fs2 + 17) : Math.round(fs1 + 13);
    const bx = clamp(cx - boxW * 0.5, minX, Math.max(minX, maxX - boxW));
    const by = cy - boxH * 0.5;

    rrPath(ctx, bx, by, boxW, boxH, 8);
    ctx.fillStyle = o.bg || 'rgba(11, 13, 18, 0.93)';
    ctx.fill();
    ctx.lineWidth = 1;
    ctx.strokeStyle = o.border || 'rgba(229, 182, 100, 0.34)';
    ctx.stroke();

    // Üst kenar ince speküler çizgi
    ctx.beginPath();
    ctx.moveTo(bx + 8, by + 1);
    ctx.lineTo(bx + boxW - 8, by + 1);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.stroke();

    let textX = bx + boxW * 0.5;
    if (o.dot) {
      const dx = bx + 12;
      const dy = by + boxH * 0.5;
      ctx.beginPath();
      ctx.arc(dx, dy, 3.3, 0, TAU);
      ctx.fillStyle = o.dot;
      ctx.fill();
      textX += 6;
    }

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.direction = 'ltr';
    if (title && sub) {
      ctx.font = `600 ${fs1.toFixed(1)}px ${FONT_SANS}`;
      ctx.fillStyle = o.titleCol || '#F2D28E';
      ctx.fillText(title, textX, by + boxH * 0.34, boxW - 18);
      ctx.font = `500 ${fs2.toFixed(1)}px ${FONT_SANS}`;
      ctx.fillStyle = o.subCol || '#CEC8BC';
      ctx.fillText(sub, textX, by + boxH * 0.72, boxW - 18);
    } else if (title) {
      ctx.font = `600 ${fs1.toFixed(1)}px ${FONT_SANS}`;
      ctx.fillStyle = o.titleCol || '#F4F1EA';
      ctx.fillText(title, textX, by + boxH * 0.52, boxW - 18);
    }
    ctx.restore();
  }

  // ---- ANİKONİK SANAT NESNELERİ ----

  // 1. Mimari Cam & Pirinç Mescid Kandili (kesinlikle nesne geometrisi)
  function drawSanctuaryLantern(ctx, x, y, s, t, opts) {
    const o = opts || {};
    const lean = o.lean || 0;
    const ph = o.phase || 0;
    const haloR = o.haloR !== undefined ? o.haloR : 32 * s;

    ctx.save();
    softGlow(ctx, x, y - 13 * s, haloR, '229,182,100', o.haloA !== undefined ? o.haloA : 0.26);

    // Kademeli taş/bronz kaide
    ctx.fillStyle = '#2A2117';
    ctx.strokeStyle = 'rgba(229,182,100,0.62)';
    ctx.lineWidth = Math.max(1, 1.1 * s);
    rrPath(ctx, x - 10 * s, y - 3.5 * s, 20 * s, 4 * s, 1.5 * s);
    ctx.fill();
    ctx.stroke();

    // Alt pirinç çanak
    ctx.beginPath();
    ctx.moveTo(x - 6.5 * s, y - 3.5 * s);
    ctx.lineTo(x + 6.5 * s, y - 3.5 * s);
    ctx.lineTo(x + 8.5 * s, y - 8 * s);
    ctx.lineTo(x - 8.5 * s, y - 8 * s);
    ctx.closePath();
    ctx.fillStyle = '#7C5828';
    ctx.fill();
    ctx.stroke();

    // Cam hazne (altıgen/vazo kesitli kandil gövdesi)
    ctx.beginPath();
    ctx.moveTo(x - 8.2 * s, y - 8 * s);
    ctx.quadraticCurveTo(x - 10.5 * s, y - 15 * s, x - 6.8 * s, y - 22 * s);
    ctx.lineTo(x + 6.8 * s, y - 22 * s);
    ctx.quadraticCurveTo(x + 10.5 * s, y - 15 * s, x + 8.2 * s, y - 8 * s);
    ctx.closePath();
    const glassG = ctx.createRadialGradient(x, y - 14 * s, 1 * s, x, y - 15 * s, 11 * s);
    glassG.addColorStop(0, 'rgba(255,244,212,0.52)');
    glassG.addColorStop(0.55, 'rgba(229,182,100,0.22)');
    glassG.addColorStop(1, 'rgba(38,28,16,0.55)');
    ctx.fillStyle = glassG;
    ctx.fill();
    ctx.strokeStyle = 'rgba(238,198,122,0.72)';
    ctx.stroke();

    // İnce dikey pirinç kafes telleri
    ctx.strokeStyle = 'rgba(229,182,100,0.34)';
    ctx.lineWidth = Math.max(0.7, 0.8 * s);
    for (let k = -1; k <= 1; k += 2) {
      ctx.beginPath();
      ctx.moveTo(x + k * 4.1 * s, y - 8 * s);
      ctx.quadraticCurveTo(x + k * 5.2 * s, y - 15 * s, x + k * 3.5 * s, y - 22 * s);
      ctx.stroke();
    }

    // Canlı kandil alevi (rüzgârda eğilse de sönmez)
    const fl = lean + Math.sin(t * 5.1 + ph) * 0.11;
    const tipX = x + Math.sin(fl) * 4.6 * s;
    const tipY = y - (18.6 - Math.abs(fl) * 1.4) * s;
    ctx.beginPath();
    ctx.moveTo(x, y - 10.2 * s);
    ctx.quadraticCurveTo(x - 3.3 * s, y - 13.8 * s, tipX, tipY);
    ctx.quadraticCurveTo(x + 3.3 * s, y - 13.8 * s, x, y - 10.2 * s);
    ctx.fillStyle = '#F5BA54';
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(x, y - 10.8 * s);
    ctx.quadraticCurveTo(x - 1.6 * s, y - 13.4 * s, x + Math.sin(fl) * 2.4 * s, tipY + 2.1 * s);
    ctx.quadraticCurveTo(x + 1.6 * s, y - 13.4 * s, x, y - 10.8 * s);
    ctx.fillStyle = '#FFF7DF';
    ctx.fill();

    // Delikli pirinç kubbe kapak ve askı halkası
    ctx.beginPath();
    ctx.moveTo(x - 7.6 * s, y - 22 * s);
    ctx.quadraticCurveTo(x, y - 30.5 * s, x + 7.6 * s, y - 22 * s);
    ctx.closePath();
    ctx.fillStyle = '#8F6730';
    ctx.fill();
    ctx.strokeStyle = 'rgba(242,210,142,0.78)';
    ctx.lineWidth = Math.max(0.9, 1.0 * s);
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(x, y - 29.2 * s, 2.0 * s, 0, TAU);
    ctx.stroke();
    ctx.restore();
  }

  // 2. Üç Ayaklı Bronz/Demir Kor Çanağı (Brazier)
  function drawSmokyBrazier(ctx, x, y, s, t, opts) {
    const o = opts || {};
    const inten = o.intensity !== undefined ? o.intensity : 1;

    ctx.save();
    softGlow(ctx, x, y - 14 * s, 30 * s * inten, '217,83,56', 0.24 * inten);

    // Üç ayak (mimari demir sehpa)
    ctx.strokeStyle = '#5B3E2B';
    ctx.lineWidth = Math.max(1.4, 2.0 * s);
    ctx.lineCap = 'round';
    [[-9, -3.5], [0, -2.5], [9, -3.5]].forEach(([bx, tx]) => {
      ctx.beginPath();
      ctx.moveTo(x + bx * s, y);
      ctx.lineTo(x + tx * s, y - 10.5 * s);
      ctx.stroke();
    });

    // Dövme bronz ateş çanağı
    ctx.beginPath();
    ctx.moveTo(x - 14 * s, y - 15.5 * s);
    ctx.quadraticCurveTo(x - 11 * s, y - 8.5 * s, x, y - 8.5 * s);
    ctx.quadraticCurveTo(x + 11 * s, y - 8.5 * s, x + 14 * s, y - 15.5 * s);
    ctx.closePath();
    const bowlG = ctx.createLinearGradient(x - 14 * s, y - 16 * s, x + 14 * s, y - 8 * s);
    bowlG.addColorStop(0, '#4E3120');
    bowlG.addColorStop(0.5, '#261712');
    bowlG.addColorStop(1, '#683E25');
    ctx.fillStyle = bowlG;
    ctx.fill();
    ctx.strokeStyle = 'rgba(227,142,82,0.68)';
    ctx.lineWidth = Math.max(1, 1.2 * s);
    ctx.stroke();

    // Kor yatağı
    for (let i = 0; i < 5; i++) {
      const cx = x + (i - 2) * 4.2 * s;
      const cy = y - 16 * s - (i % 2) * 1.4 * s;
      const pulse = 0.55 + 0.45 * Math.sin(t * 3.8 + i * 1.3);
      ctx.fillStyle = i % 2 ? `rgba(217,83,56,${(0.75 * pulse).toFixed(2)})` : `rgba(235,152,78,${(0.82 * pulse).toFixed(2)})`;
      ctx.beginPath();
      ctx.ellipse(cx, cy, 3.2 * s, 1.9 * s, (i - 2) * 0.2, 0, TAU);
      ctx.fill();
    }

    // Duman halkaları ve huzursuz kıvılcımlar
    for (let i = 0; i < 9; i++) {
      const p = PARTICLES[i];
      const u = (t * (0.28 + p.sp * 0.35) + p.u) % 1;
      const sx = x + Math.sin(u * 5 + p.ph + t * 1.4) * (5 + u * 11) * s;
      const sy = y - (17 + u * 28) * s;
      if (i % 2 === 0) {
        ctx.fillStyle = `rgba(118,110,104,${((1 - u) * 0.22 * inten).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(sx, sy, (2.2 + u * 4.5) * s, 0, TAU);
        ctx.fill();
      } else {
        ctx.fillStyle = u < 0.55
          ? `rgba(232,126,68,${((1 - u) * 0.85 * inten).toFixed(3)})`
          : `rgba(140,132,125,${((1 - u) * 0.5 * inten).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(sx, sy, (1.5 - u * 0.6) * s, 0, TAU);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  // 3. Hâşimoğulları Kabile Himaye Kalkanı (bütün veya ortadan kırılıp ayrılan iki yarım)
  function drawHashimShield(ctx, cx, cy, R, fracture, t) {
    const f = cl01(fracture);
    const seamPts = [
      [0, -0.96],
      [-0.07, -0.60],
      [0.08, -0.26],
      [-0.09, 0.06],
      [0.07, 0.38],
      [-0.05, 0.68],
      [0, 1.0]
    ];

    function shieldOutline(pathCtx) {
      pathCtx.beginPath();
      pathCtx.moveTo(0, -R * 0.96);
      pathCtx.quadraticCurveTo(R * 0.72, -R * 0.80, R * 0.78, -R * 0.14);
      pathCtx.quadraticCurveTo(R * 0.74, R * 0.54, 0, R * 1.0);
      pathCtx.quadraticCurveTo(-R * 0.74, R * 0.54, -R * 0.78, -R * 0.14);
      pathCtx.quadraticCurveTo(-R * 0.72, -R * 0.80, 0, -R * 0.96);
      pathCtx.closePath();
    }

    function drawHalf(side) {
      // side: -1 sol yarım, +1 sağ yarım
      ctx.save();
      const shiftX = side < 0 ? -f * R * 0.16 : f * R * 0.64;
      const shiftY = side < 0 ? 0 : f * R * 0.08;
      const rot = side < 0 ? -f * 0.07 : f * 0.21;
      ctx.translate(cx + shiftX, cy + shiftY);
      ctx.rotate(rot);
      ctx.globalAlpha *= side > 0 ? (1 - f * 0.28) : 1;

      // Kırık yarım maskesi
      ctx.beginPath();
      ctx.moveTo(seamPts[0][0] * R, seamPts[0][1] * R);
      for (let i = 1; i < seamPts.length; i++) {
        ctx.lineTo(seamPts[i][0] * R, seamPts[i][1] * R);
      }
      if (side < 0) {
        ctx.lineTo(-R * 1.25, R * 1.25);
        ctx.lineTo(-R * 1.25, -R * 1.25);
      } else {
        ctx.lineTo(R * 1.25, R * 1.25);
        ctx.lineTo(R * 1.25, -R * 1.25);
      }
      ctx.closePath();
      ctx.clip();

      shieldOutline(ctx);
      const g = ctx.createLinearGradient(-R * 0.75, -R * 0.9, R * 0.75, R * 0.95);
      if (side > 0 && f > 0.25) {
        g.addColorStop(0, '#785434');
        g.addColorStop(0.5, '#3E2B1C');
        g.addColorStop(1, '#221813');
      } else {
        g.addColorStop(0, '#D4A45E');
        g.addColorStop(0.48, '#875B2B');
        g.addColorStop(1, '#3D2714');
      }
      ctx.fillStyle = g;
      ctx.fill();

      ctx.lineWidth = Math.max(1.4, R * 0.042);
      ctx.strokeStyle = side > 0 && f > 0.35 ? 'rgba(204,132,82,0.72)' : '#E8C074';
      ctx.stroke();

      // İç kabartma kemer ve 8 köşeli Hâşimî geometrik rozet
      ctx.save();
      ctx.scale(0.82, 0.82);
      shieldOutline(ctx);
      ctx.lineWidth = Math.max(0.9, R * 0.02);
      ctx.strokeStyle = 'rgba(248,224,172,0.34)';
      ctx.stroke();
      ctx.restore();

      ctx.strokeStyle = 'rgba(248,224,172,0.42)';
      ctx.lineWidth = Math.max(0.9, R * 0.022);
      for (let r = 0; r < 2; r++) {
        ctx.save();
        ctx.rotate((r * Math.PI) / 4);
        const s = R * 0.34;
        ctx.strokeRect(-s * 0.5, -s * 0.5, s, s);
        ctx.restore();
      }

      // Kırık iç kenar kor çizgisi
      if (f > 0.03) {
        ctx.beginPath();
        ctx.moveTo(seamPts[0][0] * R, seamPts[0][1] * R);
        for (let i = 1; i < seamPts.length; i++) {
          ctx.lineTo(seamPts[i][0] * R, seamPts[i][1] * R);
        }
        ctx.strokeStyle = `rgba(240,136,72,${Math.min(0.95, f * 1.4).toFixed(3)})`;
        ctx.lineWidth = Math.max(1.4, R * 0.04);
        ctx.stroke();
      }
      ctx.restore();
    }

    drawHalf(-1);
    drawHalf(1);

    // Kırılma anı kıvılcımları
    if (f > 0.06) {
      softGlow(ctx, cx + f * R * 0.16, cy, R * 0.65, '227,132,74', 0.22 * (1 - f * 0.35));
      for (let i = 0; i < 8; i++) {
        const sp = seamPts[i % seamPts.length];
        const jit = Math.sin(t * 3.6 + i * 1.9);
        const px = cx + sp[0] * R + f * R * (0.06 + (i % 3) * 0.11) + jit * 3;
        const py = cy + sp[1] * R * 0.84 + Math.cos(t * 2.8 + i) * 3;
        ctx.fillStyle = `rgba(242,164,92,${((1 - f * 0.4) * 0.72).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(px, py, 1.5 + (i % 2) * 0.7, 0, TAU);
        ctx.fill();
      }
    }
  }

  // 4. Bükülmüş Hurma Lifi İp (Hablun min mesed) — ucunda lif lif çözülüp küle dönüşür
  function drawTwistedPalmRope(ctx, x0, y0, x1, y1, frayStart, t) {
    const steps = 26;
    const dx = x1 - x0;
    const dy = y1 - y0;
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len;
    const ny = dx / len;
    const fs = clamp(frayStart, 0.35, 0.85);

    ctx.save();
    ctx.lineCap = 'round';

    // Örgülü 3-tel sarmal gövde (0 .. frayStart)
    for (let strand = 0; strand < 3; strand++) {
      const ph0 = (strand * TAU) / 3;
      ctx.beginPath();
      const maxI = Math.floor(steps * fs);
      for (let i = 0; i <= maxI; i++) {
        const u = i / steps;
        const sag = Math.sin(u * Math.PI) * len * 0.055;
        const wave = Math.sin(u * 26 - t * 1.4 + ph0) * 3.1;
        const px = x0 + dx * u + nx * (wave + sag * 0.2);
        const py = y0 + dy * u + ny * wave + sag;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.strokeStyle = strand === 0 ? '#C99556' : strand === 1 ? '#8F6030' : '#5E3D1E';
      ctx.lineWidth = strand === 0 ? 2.5 : 2.1;
      ctx.stroke();
    }

    // Çözülen 5 lif ve kor/kül uçları (frayStart .. 1.0)
    const bx = x0 + dx * fs;
    const by = y0 + dy * fs + Math.sin(fs * Math.PI) * len * 0.055;
    for (let f = 0; f < 5; f++) {
      const spread = (f - 2) * 0.42;
      const flutter = Math.sin(t * 2.4 + f * 1.4) * 4.5;
      const ex = x1 + nx * (spread * 26 + flutter);
      const ey = y1 + ny * (spread * 26) + Math.abs(spread) * 14 + 8;
      const g = ctx.createLinearGradient(bx, by, ex, ey);
      g.addColorStop(0, '#B58347');
      g.addColorStop(0.55, '#E07D44');
      g.addColorStop(1, 'rgba(130,122,115,0.22)');
      ctx.strokeStyle = g;
      ctx.lineWidth = 1.35;
      ctx.beginPath();
      ctx.moveTo(bx, by);
      ctx.quadraticCurveTo(
        lerp(bx, ex, 0.52) + nx * spread * 10,
        lerp(by, ey, 0.48) - 4 + flutter * 0.4,
        ex,
        ey
      );
      ctx.stroke();

      // Uçtan kopan kor/kül tanesi
      const pu = (t * 0.45 + f * 0.19) % 1;
      const ax = ex + pu * 14 + Math.sin(t * 2 + f) * 3;
      const ay = ey + pu * 18;
      ctx.fillStyle = pu < 0.35
        ? `rgba(227,120,66,${(0.85 - pu).toFixed(2)})`
        : `rgba(138,132,126,${((1 - pu) * 0.65).toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(ax, ay, 1.5, 0, TAU);
      ctx.fill();
    }
    ctx.restore();
  }

  // 5. Çatlayıp Küle Dönüşen Dinar / Mal Diskleri (111:2)
  function drawCrumblingDinars(ctx, cx, cy, R, t) {
    const coins = [
      [-0.58, -0.18, 1.0, 0.1],
      [-0.18, -0.30, 0.92, -0.2],
      [0.24, -0.16, 1.05, 0.15],
      [-0.40, 0.16, 0.88, -0.12],
      [0.04, 0.12, 0.96, 0.22],
      [0.46, 0.10, 0.86, -0.18]
    ];
    ctx.save();
    for (let i = 0; i < coins.length; i++) {
      const [ox, oy, sc, tilt] = coins[i];
      const decay = (t * 0.22 + i * 0.17) % 1;
      const x = cx + ox * R;
      const y = cy + oy * R * 0.68 + decay * 7;
      const cr = Math.max(7, R * 0.155 * sc);

      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(tilt + decay * 0.16);
      const alpha = 1 - decay * 0.45;
      ctx.globalAlpha *= alpha;

      // Dinar gövdesi
      ctx.beginPath();
      ctx.ellipse(0, 0, cr, cr * 0.68, 0, 0, TAU);
      const cg = ctx.createLinearGradient(-cr, -cr, cr, cr);
      cg.addColorStop(0, '#D7A85A');
      cg.addColorStop(0.55, '#8A5E2B');
      cg.addColorStop(1, '#553F32');
      ctx.fillStyle = cg;
      ctx.fill();
      ctx.lineWidth = 1.1;
      ctx.strokeStyle = 'rgba(242,210,142,0.68)';
      ctx.stroke();

      // İç halka
      ctx.beginPath();
      ctx.ellipse(0, 0, cr * 0.66, cr * 0.44, 0, 0, TAU);
      ctx.strokeStyle = 'rgba(242,210,142,0.30)';
      ctx.lineWidth = 0.8;
      ctx.stroke();

      // Çatlak hattı
      ctx.beginPath();
      ctx.moveTo(-cr * 0.55, -cr * 0.28);
      ctx.lineTo(-cr * 0.08, cr * 0.04);
      ctx.lineTo(cr * 0.15, -cr * 0.12);
      ctx.lineTo(cr * 0.58, cr * 0.26);
      ctx.strokeStyle = 'rgba(24,18,15,0.88)';
      ctx.lineWidth = 1.3;
      ctx.stroke();
      ctx.restore();

      // Dökülen kül zerreleri
      for (let k = 0; k < 3; k++) {
        const p = (t * 0.36 + i * 0.21 + k * 0.31) % 1;
        const ax = x + (k - 1) * 6 + Math.sin(p * 5 + i) * 4;
        const ay = y + cr * 0.5 + p * R * 0.48;
        ctx.fillStyle = `rgba(138,131,124,${((1 - p) * 0.62).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(ax, ay, 1.4, 0, TAU);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  // 6. 3-Katmanlı Kaligrafik / Organik Ateş (Nâran zâte leheb · 111:3)
  function drawLayeredFire(ctx, cx, baseY, w, h, t) {
    ctx.save();
    softGlow(ctx, cx, baseY - h * 0.36, Math.max(w, h) * 0.85, '217,83,56', 0.26);

    // Obsidyen ocak eşiği
    ctx.beginPath();
    ctx.ellipse(cx, baseY, w * 0.56, Math.max(4, h * 0.08), 0, 0, TAU);
    ctx.fillStyle = '#1A110F';
    ctx.fill();
    ctx.strokeStyle = 'rgba(217,112,64,0.45)';
    ctx.lineWidth = 1.1;
    ctx.stroke();

    const tiers = [
      { n: 7, col0: 'rgba(158,38,24,0.86)', col1: 'rgba(217,83,56,0.45)', wf: 0.92, hf: 1.0 },
      { n: 5, col0: 'rgba(222,108,52,0.88)', col1: 'rgba(238,162,76,0.52)', wf: 0.66, hf: 0.78 },
      { n: 3, col0: 'rgba(246,198,104,0.92)', col1: 'rgba(255,244,210,0.72)', wf: 0.38, hf: 0.54 }
    ];

    for (let ti = 0; ti < tiers.length; ti++) {
      const tr = tiers[ti];
      for (let i = 0; i < tr.n; i++) {
        const frac = tr.n === 1 ? 0 : (i / (tr.n - 1)) * 2 - 1;
        const bx = cx + frac * w * 0.38 * tr.wf;
        const arch = 1 - frac * frac * 0.38;
        const sway = Math.sin(t * (3.1 + ti * 0.7) + i * 1.4) * w * 0.055;
        const fh = h * tr.hf * arch * (0.88 + 0.12 * Math.sin(t * 4.3 + i * 2.1));
        const bw = (w * tr.wf) / (tr.n * 0.95);

        const fg = ctx.createLinearGradient(bx, baseY, bx + sway, baseY - fh);
        fg.addColorStop(0, tr.col0);
        fg.addColorStop(1, tr.col1);
        ctx.fillStyle = fg;

        ctx.beginPath();
        ctx.moveTo(bx - bw, baseY);
        ctx.quadraticCurveTo(bx - bw * 0.85 + sway * 0.3, baseY - fh * 0.52, bx + sway, baseY - fh);
        ctx.quadraticCurveTo(bx + bw * 0.85 + sway * 0.3, baseY - fh * 0.48, bx + bw, baseY);
        ctx.closePath();
        ctx.fill();
      }
    }

    // Yükselen kor kıvılcımları
    for (let i = 0; i < 12; i++) {
      const p = PARTICLES[12 + i];
      const u = (t * (0.42 + p.sp * 0.4) + p.u) % 1;
      const sx = cx + (p.v - 0.5) * w * 0.75 + Math.sin(u * 6 + p.ph) * 6;
      const sy = baseY - u * h * 1.22;
      ctx.fillStyle = u < 0.65
        ? `rgba(246,178,86,${((1 - u) * 0.82).toFixed(3)})`
        : `rgba(130,122,115,${((1 - u) * 0.45).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(sx, sy, 1.5 - u * 0.6, 0, TAU);
      ctx.fill();
    }
    ctx.restore();
  }

  // 7. Kevser Soy & Ümmet Işık Ağacı (organik eğrisel dallar + parlayan kandil-tomurcuklar)
  function drawKawtharTree(ctx, rootX, rootY, trunkL, maxDepth, t, opts) {
    const o = opts || {};
    const swayScale = o.sway !== undefined ? o.sway : 1;
    const buds = [];

    ctx.save();
    ctx.lineCap = 'round';
    softGlow(ctx, rootX, rootY - trunkL * 1.65, trunkL * 2.1, '229,182,100', 0.18);

    // Kök bağlantı lifleri
    ctx.strokeStyle = 'rgba(229,182,100,0.44)';
    ctx.lineWidth = 1.5;
    [-1, -0.45, 0.45, 1].forEach(sd => {
      ctx.beginPath();
      ctx.moveTo(rootX, rootY - 1);
      ctx.quadraticCurveTo(rootX + sd * trunkL * 0.28, rootY + 5, rootX + sd * trunkL * 0.56, rootY + 8);
      ctx.stroke();
    });

    function branch(x, y, ang, len, d, seed) {
      const sway = Math.sin(t * 1.25 + seed * 0.9 + d * 0.6) * 0.032 * swayScale * (maxDepth - d + 1) * 0.45;
      const a = ang + sway;
      const nx = x + Math.cos(a) * len;
      const ny = y + Math.sin(a) * len;
      const mx = (x + nx) * 0.5 + Math.sin(seed * 1.7) * len * 0.07;
      const my = (y + ny) * 0.5;

      ctx.strokeStyle = d === maxDepth
        ? '#C99646'
        : `rgba(235,194,114,${(0.45 + (d / maxDepth) * 0.48).toFixed(3)})`;
      ctx.lineWidth = Math.max(0.85, Math.pow(d / maxDepth, 1.25) * 4.0 * (o.thick || 1));
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(mx, my, nx, ny);
      ctx.stroke();

      if (d <= 2) {
        buds.push([nx, ny, seed, d === 1 ? 2.4 : 1.7]);
      }
      if (d <= 1) return;

      const spread = 0.37 + (maxDepth - d) * 0.03;
      branch(nx, ny, a - spread, len * 0.74, d - 1, seed * 1.7 + 0.4);
      branch(nx, ny, a + spread, len * 0.74, d - 1, seed * 1.7 + 1.3);
      if (d === maxDepth || (d === maxDepth - 1 && o.lush !== false)) {
        branch(nx, ny, a + (seed % 2 ? 0.07 : -0.07), len * 0.68, d - 2, seed * 1.3 + 2.1);
      }
    }

    branch(rootX, rootY, -Math.PI / 2, trunkL, maxDepth, 1.1);

    // Parlayan yıldız-kandil tomurcukları
    for (let i = 0; i < buds.length; i++) {
      const [bx, by, sd, r] = buds[i];
      const pulse = 0.58 + 0.42 * Math.sin(t * 2.3 + sd * 2.1 + i * 0.5);
      softGlow(ctx, bx, by, r * 3.4, '242,210,142', 0.32 * pulse);
      ctx.fillStyle = `rgba(255,244,214,${(0.72 + 0.28 * pulse).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(bx, by, r * (0.85 + 0.2 * pulse), 0, TAU);
      ctx.fill();
    }
    ctx.restore();
  }

  // 8. Kökü Kopuk, Çatlak ve Rüzgârda Küle Dağılan Kuru Dal ("Ebter")
  function drawWitheredBough(ctx, rootX, rootY, h, t, shedAsh) {
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // Topraktan kopuk sığ/kırık kök uçları
    ctx.strokeStyle = 'rgba(118,92,76,0.55)';
    ctx.lineWidth = 1.5;
    [[-14, 5], [-5, 7], [7, 6], [16, 4]].forEach(([dx, dy]) => {
      ctx.beginPath();
      ctx.moveTo(rootX + dx * 0.25, rootY + 1);
      ctx.lineTo(rootX + dx, rootY + dy);
      ctx.stroke();
    });

    // Kırık ana kütük ve küt dallar
    ctx.strokeStyle = '#7E604C';
    ctx.lineWidth = 3.6;
    ctx.beginPath();
    ctx.moveTo(rootX, rootY);
    ctx.lineTo(rootX - 3, rootY - h * 0.42);
    ctx.lineTo(rootX + 5, rootY - h * 0.76);
    ctx.lineTo(rootX + 1, rootY - h);
    ctx.stroke();

    ctx.lineWidth = 2.1;
    ctx.strokeStyle = '#6A5141';
    ctx.beginPath();
    ctx.moveTo(rootX - 2, rootY - h * 0.45);
    ctx.lineTo(rootX - h * 0.34, rootY - h * 0.68);
    ctx.lineTo(rootX - h * 0.42, rootY - h * 0.63);
    ctx.moveTo(rootX + 4, rootY - h * 0.70);
    ctx.lineTo(rootX + h * 0.28, rootY - h * 0.88);
    ctx.stroke();

    // Gövde içi kuru yarık
    ctx.strokeStyle = '#211815';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(rootX - 1, rootY - h * 0.12);
    ctx.lineTo(rootX + 2, rootY - h * 0.56);
    ctx.stroke();

    // Yerde kopmuş kuru dal parçası
    ctx.strokeStyle = 'rgba(122,94,76,0.62)';
    ctx.lineWidth = 1.9;
    ctx.beginPath();
    ctx.moveTo(rootX + 14, rootY + 3);
    ctx.lineTo(rootX + 34, rootY + 1);
    ctx.lineTo(rootX + 41, rootY - 4);
    ctx.stroke();

    // Rüzgârla savrulan gri kül zerreleri
    if (shedAsh) {
      for (let i = 0; i < 18; i++) {
        const p = PARTICLES[24 + i];
        const u = (t * (0.24 + p.sp * 0.28) + p.u) % 1;
        const sx = rootX + (p.v - 0.5) * h * 0.5 - u * h * 0.72;
        const sy = rootY - h * (0.25 + p.v * 0.7) + Math.sin(u * 5 + p.ph) * 8 + u * 12;
        ctx.fillStyle = `rgba(138,132,125,${((1 - u) * 0.62).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(sx, sy, 1.45 - u * 0.5, 0, TAU);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  // ---- ORTAK SAHNE ATMOSFERİ (MEKKİ DAĞ SİLÜETİ & YILDIZLI UFUK) ----

  function drawSacredBackdrop(ctx, W, H, t, id, stepF, safeTop, safeBot) {
    const SH = safeBot - safeTop;
    const isKevser = id === 'kevser';
    const dawn = isKevser ? smoothRange(stepF, 2.1, 4.6) : 0;
    const emberGlow = !isKevser ? (0.14 + 0.10 * smoothRange(stepF, 1.2, 4.4)) : 0;

    // Koyu müze obsidyen gökyüzü
    const sky = ctx.createLinearGradient(0, 0, 0, H);
    if (isKevser) {
      sky.addColorStop(0, '#06080E');
      sky.addColorStop(0.56, lerpColor('#0C101A', '#141A26', dawn));
      sky.addColorStop(1, '#08090D');
    } else {
      sky.addColorStop(0, '#07070B');
      sky.addColorStop(0.58, '#130F10');
      sky.addColorStop(1, '#08070A');
    }
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, H);

    // Ufuk parıltısı (Kevser'de altın tan ağartısı, Tebbet'te kor ufuk)
    const horY = safeTop + SH * 0.78;
    if (isKevser) {
      softGlow(ctx, W * 0.54, horY, Math.max(W, H) * 0.54, '229,182,100', 0.09 + dawn * 0.18);
      if (dawn > 0.02) {
        softGlow(ctx, W * 0.62, horY - SH * 0.08, Math.max(W, H) * 0.34, '104,199,185', dawn * 0.09);
      }
    } else {
      softGlow(ctx, W * 0.56, horY + 10, Math.max(W, H) * 0.5, '217,104,62', emberGlow);
    }

    // Yıldızlar
    for (let i = 0; i < STARS.length; i++) {
      const st = STARS[i];
      const tw = 0.52 + 0.48 * Math.sin(t * st.sp + st.ph);
      const a = (0.16 + 0.26 * tw) * (1 - dawn * 0.38);
      ctx.fillStyle = `rgba(244,236,216,${a.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(st.u * W, safeTop * 0.4 + st.v * SH * 0.72, st.sz, 0, TAU);
      ctx.fill();
    }

    // Çok hafif kutsal usturlap yayları (arka plan derinliği)
    ctx.save();
    ctx.strokeStyle = 'rgba(229,182,100,0.055)';
    ctx.lineWidth = 1;
    const arcR = Math.min(W, SH) * 0.56;
    ctx.beginPath();
    ctx.arc(W * 0.5, safeTop + SH * 0.52, arcR, Math.PI * 1.08, Math.PI * 1.92);
    ctx.stroke();
    ctx.restore();

    // Mekke vadisi yumuşak dağ sırtları (Adım 5 küre görünümünde nazikçe çekilir)
    const hillFade = isKevser ? (1 - smoothRange(stepF, 4.3, 5.0) * 0.85) : 1;
    if (hillFade > 0.02) {
      ctx.save();
      ctx.globalAlpha = hillFade;
      ctx.beginPath();
      ctx.moveTo(0, H);
      ctx.lineTo(0, horY - SH * 0.04);
      ctx.quadraticCurveTo(W * 0.16, horY - SH * 0.13, W * 0.34, horY - SH * 0.03);
      ctx.quadraticCurveTo(W * 0.52, horY + SH * 0.03, W * 0.68, horY - SH * 0.05);
      ctx.quadraticCurveTo(W * 0.86, horY - SH * 0.14, W, horY - SH * 0.03);
      ctx.lineTo(W, H);
      ctx.closePath();
      ctx.fillStyle = isKevser ? '#090B11' : '#0B090C';
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(0, horY - SH * 0.04);
      ctx.quadraticCurveTo(W * 0.16, horY - SH * 0.13, W * 0.34, horY - SH * 0.03);
      ctx.quadraticCurveTo(W * 0.52, horY + SH * 0.03, W * 0.68, horY - SH * 0.05);
      ctx.quadraticCurveTo(W * 0.86, horY - SH * 0.14, W, horY - SH * 0.03);
      ctx.strokeStyle = isKevser ? 'rgba(229,182,100,0.14)' : 'rgba(218,136,84,0.14)';
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.restore();
    }
  }

  function lerpColor(hexA, hexB, u) {
    const t = cl01(u);
    const a = parseInt(hexA.slice(1), 16);
    const b = parseInt(hexB.slice(1), 16);
    const r = Math.round(lerp((a >> 16) & 255, (b >> 16) & 255, t));
    const g = Math.round(lerp((a >> 8) & 255, (b >> 8) & 255, t));
    const bl = Math.round(lerp(a & 255, b & 255, t));
    return `rgb(${r},${g},${bl})`;
  }

  // ================= KEVSER 108: 6 ADIMLI HİKÂYE SAHNELERİ =================

  function drawKevserScene(ctx, W, H, t, stepF, en, yAt) {
    const SH = yAt(1) - yAt(0);
    const compact = W < 470;
    const fsH = clamp(W * 0.022, 11, 14.5);
    const fsL = clamp(W * 0.019, 10, 12.6);
    const fsS = clamp(W * 0.0165, 9.2, 11.2);
    const fsAr = clamp(W * 0.034, 15.5, 23);

    const runStep = (k, fn) => {
      const a = wStep(stepF, k);
      if (a <= 0.005) return;
      ctx.save();
      ctx.globalAlpha = a;
      ctx.translate(0, (k - stepF) * SH * 0.045);
      fn(a);
      ctx.restore();
    };

    // ---- ADIM 0 (1/6): GAYB HABERİ — Geçmiş · O Gün · Gelecek Üçlü Levha ----
    runStep(0, () => {
      const cy = yAt(0.47);
      const cardW = Math.min(156, (W - (compact ? 42 : 76)) / 3.25);
      const cardH = Math.min(SH * 0.56, 162);
      const xs = [W * 0.19, W * 0.50, W * 0.81];

      // Zaman ekseni bağı
      ctx.strokeStyle = 'rgba(229,182,100,0.28)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(xs[0], cy);
      ctx.lineTo(xs[2], cy);
      ctx.stroke();

      const cards = en
        ? [
            { t: compact ? '1. Past' : '1. Past Unseen', s: 'Earlier peoples', hi: false },
            { t: compact ? '2. Present' : '2. Present Unseen', s: 'Time of revelation', hi: false },
            { t: compact ? '3. Future' : '3. Future Unseen', s: 'Al-Kawthar 108', hi: true }
          ]
        : [
            { t: compact ? '1. Geçmiş' : '1. Geçmişe Dair', s: 'Önceki kavimler', hi: false },
            { t: compact ? '2. O Gün' : '2. O Güne Dair', s: 'Nüzul dönemi', hi: false },
            { t: compact ? '3. Gelecek' : '3. Geleceğe Dair', s: 'Kevser 108:1–3', hi: true }
          ];

      cards.forEach((item, idx) => {
        const x = xs[idx];
        const bx = x - cardW * 0.5;
        const by = cy - cardH * 0.5;

        if (item.hi) {
          softGlow(ctx, x, cy, cardW * 0.95, '229,182,100', 0.25);
        }

        // Kemerli (Mihrap biçimli) kronik levha
        ctx.beginPath();
        const archH = Math.min(26, cardH * 0.22);
        ctx.moveTo(bx, by + cardH);
        ctx.lineTo(bx, by + archH);
        ctx.quadraticCurveTo(bx, by + 3, x, by);
        ctx.quadraticCurveTo(bx + cardW, by + 3, bx + cardW, by + archH);
        ctx.lineTo(bx + cardW, by + cardH);
        ctx.closePath();

        const bg = ctx.createLinearGradient(x, by, x, by + cardH);
        if (item.hi) {
          bg.addColorStop(0, 'rgba(54, 41, 19, 0.92)');
          bg.addColorStop(1, 'rgba(18, 16, 13, 0.95)');
        } else {
          bg.addColorStop(0, 'rgba(22, 24, 33, 0.90)');
          bg.addColorStop(1, 'rgba(11, 13, 19, 0.94)');
        }
        ctx.fillStyle = bg;
        ctx.fill();
        ctx.lineWidth = item.hi ? 1.8 : 1.1;
        ctx.strokeStyle = item.hi ? '#E5B664' : 'rgba(244,241,234,0.22)';
        ctx.stroke();

        // Levha içi sembolik ikonlar
        const iy = by + cardH * 0.40;
        if (idx === 0) {
          // Geçmiş: antik yazıt satırları ve sütun başlığı
          ctx.strokeStyle = 'rgba(200,195,184,0.42)';
          ctx.lineWidth = 1.3;
          for (let l = -1; l <= 1; l++) {
            ctx.beginPath();
            ctx.moveTo(x - cardW * 0.26, iy + l * 7);
            ctx.lineTo(x + cardW * 0.26 - (l === 1 ? 8 : 0), iy + l * 7);
            ctx.stroke();
          }
        } else if (idx === 1) {
          // O Gün: Mekke vadisi ve tekil kandil noktası
          ctx.strokeStyle = 'rgba(224,186,120,0.48)';
          ctx.lineWidth = 1.3;
          ctx.beginPath();
          ctx.moveTo(x - cardW * 0.28, iy + 8);
          ctx.lineTo(x - cardW * 0.10, iy - 5);
          ctx.lineTo(x + cardW * 0.04, iy + 6);
          ctx.lineTo(x + cardW * 0.22, iy - 7);
          ctx.lineTo(x + cardW * 0.30, iy + 8);
          ctx.stroke();
          ctx.fillStyle = '#E5B664';
          ctx.beginPath();
          ctx.arc(x, iy + 3, 2.6, 0, TAU);
          ctx.fill();
        } else {
          // Gelecek: doğan şafak yayları ve filizlenen Kevser çekirdeği
          for (let r = 1; r <= 3; r++) {
            const pulse = ((t * 0.48 + r * 0.33) % 1);
            ctx.strokeStyle = `rgba(242,210,142,${((1 - pulse) * 0.62).toFixed(3)})`;
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            ctx.arc(x, iy + 9, 6 + pulse * cardW * 0.28, Math.PI, TAU);
            ctx.stroke();
          }
          ctx.strokeStyle = '#F2D28E';
          ctx.lineWidth = 1.7;
          ctx.beginPath();
          ctx.moveTo(x, iy + 11);
          ctx.lineTo(x, iy - 7);
          ctx.moveTo(x, iy + 2);
          ctx.lineTo(x - 7, iy - 5);
          ctx.moveTo(x, iy + 2);
          ctx.lineTo(x + 7, iy - 5);
          ctx.stroke();
          ctx.fillStyle = '#FFF3D4';
          ctx.beginPath();
          ctx.arc(x, iy - 9, 2.5, 0, TAU);
          ctx.fill();
        }

        drawWrapLabel(ctx, item.t, x, by + cardH * 0.69, {
          fs: fsL,
          weight: 700,
          color: item.hi ? '#F2D28E' : '#E8E3D9',
          maxW: cardW - 10
        });
        drawWrapLabel(ctx, item.s, x, by + cardH * 0.86, {
          fs: fsS,
          weight: 500,
          color: item.hi ? '#E5B664' : '#B4AEA2',
          maxW: cardW - 10
        });
      });

      // O Gün'den Geleceğe akan altın gayb haberi ışık nabzı
      const p = (t * 0.34) % 1;
      const px = lerp(xs[1], xs[2], smooth01(p));
      softGlow(ctx, px, cy, 16, '248,214,132', 0.72);
      ctx.fillStyle = '#FFF3D4';
      ctx.beginPath();
      ctx.arc(px, cy, 3.6, 0, TAU);
      ctx.fill();

      drawWrapLabel(
        ctx,
        en
          ? 'Three categories of unseen news — Al-Kawthar announces the future in Mecca'
          : 'Üç grup gayb haberi — Kevser suresi Mekke döneminde geleceği bildirir',
        W * 0.5,
        yAt(0.91),
        { fs: fsS, weight: 500, color: '#CEC8BC', maxW: W - 40 }
      );
    });

    // ---- ADIM 1 (2/6): OĞUL VEFAT EDER — Düşen Filiz, "Ebter" Baskısı ve Görünmeyen Kök ----
    runStep(1, () => {
      const soilY = yAt(0.65);
      const sx = W * 0.35;

      // Toprak altı kesit katmanı
      const soilG = ctx.createLinearGradient(0, soilY, 0, yAt(0.98));
      soilG.addColorStop(0, 'rgba(28, 22, 18, 0.90)');
      soilG.addColorStop(1, 'rgba(9, 9, 13, 0.96)');
      ctx.fillStyle = soilG;
      ctx.fillRect(16, soilY, W - 32, yAt(0.98) - soilY);

      ctx.strokeStyle = 'rgba(229,182,100,0.28)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(16, soilY);
      ctx.lineTo(W - 16, soilY);
      ctx.stroke();

      // Toprak altında dışarıdan görünmeyen sıcak altın ana kök (ilâhî vaat)
      const rootPulse = 0.58 + 0.42 * Math.sin(t * 2.2);
      softGlow(ctx, sx, soilY + SH * 0.11, SH * 0.20, '229,182,100', 0.24 * rootPulse);
      ctx.strokeStyle = `rgba(242,202,118,${(0.62 + 0.32 * rootPulse).toFixed(3)})`;
      ctx.lineWidth = 2.6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(sx, soilY + 1);
      ctx.quadraticCurveTo(sx - 4, soilY + SH * 0.09, sx + 2, soilY + SH * 0.175);
      ctx.stroke();

      ctx.lineWidth = 1.4;
      [[-26, 0.10], [-14, 0.15], [16, 0.11], [28, 0.155]].forEach(([dx, vf]) => {
        ctx.beginPath();
        ctx.moveTo(sx, soilY + SH * (vf * 0.55));
        ctx.quadraticCurveTo(sx + dx * 0.5, soilY + SH * vf, sx + dx, soilY + SH * (vf + 0.02));
        ctx.stroke();
      });

      // Toprak üstü genç fidan
      const trunkH = SH * 0.34;
      ctx.strokeStyle = '#C9A878';
      ctx.lineWidth = 3.0;
      ctx.beginPath();
      ctx.moveTo(sx, soilY);
      ctx.quadraticCurveTo(sx - 3, soilY - trunkH * 0.5, sx, soilY - trunkH);
      ctx.stroke();

      // Sol canlı ince dal
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(sx - 1, soilY - trunkH * 0.62);
      ctx.quadraticCurveTo(sx - 22, soilY - trunkH * 0.78, sx - 32, soilY - trunkH * 0.90);
      ctx.stroke();

      // Sağ yanda kopup toprağa süzülen körpe altın filiz (oğlun vefatı)
      const fallCyc = (t * 0.19) % 1;
      const fall = smooth01(fallCyc);
      const branchOriginX = sx + 2;
      const branchOriginY = soilY - trunkH * 0.68;
      const shootX = lerp(branchOriginX + 10, sx + 46, fall);
      const shootY = lerp(branchOriginY - 6, soilY - 6, fall * fall);
      const shootRot = lerp(-0.35, 0.55, fall);

      ctx.save();
      ctx.translate(shootX, shootY);
      ctx.rotate(shootRot);
      const shootA = 0.92 - fall * 0.38;
      ctx.strokeStyle = `rgba(235,192,118,${shootA.toFixed(3)})`;
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(18, -7);
      ctx.stroke();
      ctx.fillStyle = `rgba(248,216,142,${shootA.toFixed(3)})`;
      ctx.beginPath();
      ctx.ellipse(20, -8, 4.5, 2.3, -0.3, 0, TAU);
      ctx.fill();
      ctx.restore();

      // Sağdan içeri doğru sıkıştıran bakır-pas "Ebter" alay dalgaları
      const rx = W * 0.78;
      const ry = soilY - trunkH * 0.54;
      for (let i = 0; i < 3; i++) {
        const p = (t * 0.36 + i / 3) % 1;
        const rad = 22 + p * (W * 0.25);
        ctx.strokeStyle = `rgba(214,122,78,${((1 - p) * 0.72).toFixed(3)})`;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(rx, ry, rad, Math.PI * 0.74, Math.PI * 1.26);
        ctx.stroke();
      }

      drawWrapLabel(
        ctx,
        en ? 'Son passes away · No surviving son' : 'Oğlun vefatı · Görünürde erkek vâris yok',
        W * 0.29,
        yAt(0.11),
        { fs: fsL, color: '#F4F1EA', maxW: W * 0.46 }
      );
      drawWrapLabel(
        ctx,
        en ? 'Polytheist taunt: “Abtar” (Cut off)' : 'Müşriklerin lakabı: “Ebter” (Soyu kesik)',
        W * 0.72,
        yAt(0.28),
        { fs: fsL, color: '#E89B6C', maxW: W * 0.46 }
      );
      drawWrapLabel(
        ctx,
        en ? 'Unseen living root of divine promise beneath' : 'Toprağın altında görünmeyen canlı vaat kökü',
        W * 0.50,
        yAt(0.91),
        { fs: fsS, color: '#F2D28E', maxW: W - 44 }
      );
    });

    // ---- ADIM 2 (3/6): ALAY VE EZİYET — Kuşatma Duvarları İçinde Sönmeyen 7 Kandil ----
    runStep(2, () => {
      const floorY = yAt(0.75);
      const cx = W * 0.50;

      // İki yandan üzerine eğilen koyu bazalt/dikenli Mekke kuşatma blokları
      [-1, 1].forEach(side => {
        const edgeX = side < 0 ? 0 : W;
        const dir = -side;
        const spikes = [
          [0.0, 0.78, 0.20, 0.20],
          [0.04, 0.78, 0.26, 0.36],
          [0.09, 0.78, 0.29, 0.54]
        ];
        spikes.forEach(([u0, v0, uTip, vTip], idx) => {
          ctx.beginPath();
          ctx.moveTo(edgeX + dir * W * u0, yAt(v0));
          ctx.lineTo(edgeX + dir * W * uTip, yAt(vTip));
          ctx.lineTo(edgeX + dir * W * (u0 + 0.14), yAt(v0));
          ctx.closePath();
          ctx.fillStyle = idx === 1 ? '#181316' : '#100E12';
          ctx.fill();
          ctx.strokeStyle = 'rgba(206,122,78,0.34)';
          ctx.lineWidth = 1.1;
          ctx.stroke();
        });

        // İçeri savrulan alay/baskı yayları
        for (let w = 0; w < 2; w++) {
          const p = (t * 0.42 + w * 0.5 + (side > 0 ? 0.25 : 0)) % 1;
          const wx = edgeX + dir * W * (0.20 + p * 0.17);
          const wy = yAt(0.55);
          ctx.strokeStyle = `rgba(218,124,78,${((1 - p) * 0.58).toFixed(3)})`;
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          if (side < 0) ctx.arc(wx - 16, wy, 26, -0.55, 0.55);
          else ctx.arc(wx + 16, wy, 26, Math.PI - 0.55, Math.PI + 0.55);
          ctx.stroke();
        }
      });

      // Rüzgâr çizgileri
      for (let i = 0; i < 6; i++) {
        const p = (t * 0.35 + i * 0.17) % 1;
        const wx = lerp(W * 0.14, W * 0.86, p);
        const wy = yAt(0.36 + (i % 3) * 0.11) + Math.sin(p * 6 + i) * 4;
        ctx.strokeStyle = `rgba(216,144,96,${(Math.sin(p * Math.PI) * 0.26).toFixed(3)})`;
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.moveTo(wx - 18, wy);
        ctx.lineTo(wx + 18, wy);
        ctx.stroke();
      }

      // Merkezde birbirine kenetlenmiş 7 küçük tevhid kandili (kesinlikle nesne)
      ctx.beginPath();
      ctx.ellipse(cx, floorY - 2, Math.min(W * 0.19, 96), 11, 0, 0, TAU);
      ctx.strokeStyle = 'rgba(229,182,100,0.40)';
      ctx.lineWidth = 1.2;
      ctx.stroke();

      const spread = Math.min(W * 0.16, 82);
      const lampOffsets = [
        [-1.0, 2, 0.62],
        [-0.66, -4, 0.66],
        [-0.33, 3, 0.72],
        [0.0, -3, 0.84],
        [0.33, 3, 0.72],
        [0.66, -4, 0.66],
        [1.0, 2, 0.62]
      ];
      lampOffsets.forEach(([uf, dy, sc], idx) => {
        drawSanctuaryLantern(ctx, cx + uf * spread, floorY + dy, sc, t, {
          lean: 0.26 + Math.sin(t * 2.4) * 0.08,
          phase: idx * 0.9,
          haloR: 22 * sc,
          haloA: 0.22
        });
      });

      drawWrapLabel(
        ctx,
        en ? 'Meccan siege, mockery & persecution waves' : 'Kureyş baskısı, kuşatma ve alay dalgaları',
        cx,
        yAt(0.10),
        { fs: fsL, color: '#E89B6C', maxW: W - 44 }
      );
      drawWrapLabel(
        ctx,
        en
          ? 'Very weak community of believers · 7 lamps bending in wind yet unextinguished'
          : 'Çok zayıf müminler topluluğu · Rüzgârda eğilse de sönmeyen 7 kandil',
        cx,
        yAt(0.90),
        { fs: fsS, color: '#F2D28E', maxW: W - 36 }
      );
    });

    // ---- ADIM 3 (4/6): BİRİNCİ HABER — Kevser Pınarı ve Çift Kollu Nehir (108:1) ----
    runStep(3, () => {
      const cx = W * 0.50;
      const archY = yAt(0.32);
      const botY = yAt(0.84);

      // 108:1 Uthmani ayet tacı (üstte, mihrap kemerinin tepe noktasından ferahça ayrı)
      drawArabicLine(ctx, ayetAr('108:1'), cx, yAt(0.08), fsAr, '#F4E7CE', W - 48);

      // Ufukta açılan altın mihrap/kaynak kemeri
      softGlow(ctx, cx, archY, Math.min(W, SH) * 0.34, '229,182,100', 0.38);
      const aw = Math.min(54, W * 0.13);
      const ah = Math.min(34, SH * 0.15);
      ctx.beginPath();
      ctx.moveTo(cx - aw * 0.5, archY + 6);
      ctx.lineTo(cx - aw * 0.5, archY - ah * 0.35);
      ctx.quadraticCurveTo(cx - aw * 0.5, archY - ah, cx, archY - ah * 1.12);
      ctx.quadraticCurveTo(cx + aw * 0.5, archY - ah, cx + aw * 0.5, archY - ah * 0.35);
      ctx.lineTo(cx + aw * 0.5, archY + 6);
      ctx.strokeStyle = '#F2D28E';
      ctx.lineWidth = 2.0;
      ctx.stroke();

      // Perspektifli ana Kevser ırmağı ve iki bereket kolu (dünya & ahiret)
      [-1, 1].forEach(side => {
        for (let r = 0; r < 4; r++) {
          ctx.beginPath();
          const steps = 28;
          for (let i = 0; i <= steps; i++) {
            const u = i / steps;
            const y = lerp(archY, botY, u);
            const branchSpread = Math.pow(u, 1.35) * W * 0.24 * side;
            const ribbonSpread = (r - 1.5) * (3 + u * 13);
            const wave = Math.sin(u * 10 - t * 2.4 + r * 1.1 + side) * (2 + u * 5);
            const x = cx + branchSpread + ribbonSpread + wave;
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.strokeStyle = r % 2 === 0
            ? `rgba(229,182,100,${(0.52 - r * 0.07).toFixed(2)})`
            : `rgba(104,199,185,${(0.44 - r * 0.06).toFixed(2)})`;
          ctx.lineWidth = 1.6 + (3 - r) * 0.55;
          ctx.stroke();
        }
      });

      // Akış boyunca süzülen 28 ışık damlası
      for (let i = 0; i < 28; i++) {
        const p = PARTICLES[i];
        const u = (t * (0.24 + p.sp * 0.24) + p.u) % 1;
        const side = i % 2 === 0 ? -1 : 1;
        const y = lerp(archY, botY, u);
        const x = cx + Math.pow(u, 1.35) * W * 0.24 * side + (p.v - 0.5) * (8 + u * 26);
        const env = Math.sin(u * Math.PI);
        const col = i % 3 === 0 ? '104,199,185' : '246,214,136';
        softGlow(ctx, x, y, 4.5 + u * 3, col, 0.65 * env);
      }

      drawPlaque(
        ctx,
        W * 0.24,
        yAt(0.56),
        en ? 'In This World' : 'Dünyada Kevser',
        en ? 'Qur\'an, lineage & ummah' : 'Kur\'an, Fâtıma nesli, ümmet',
        { stageW: W, border: 'rgba(229,182,100,0.42)' }
      );
      drawPlaque(
        ctx,
        W * 0.76,
        yAt(0.56),
        en ? 'In the Hereafter' : 'Ahirette Kevser',
        en ? 'River of Kawthar & good' : 'Kevser ırmağı ve ebedî hayır',
        { stageW: W, border: 'rgba(104,199,185,0.44)', titleCol: '#9CE3D8' }
      );

      drawWrapLabel(
        ctx,
        en
          ? 'Root (k-s-r): Boundless plenty, blessing & unceasing good (108:1–2)'
          : 'Kök (k-s-r): Çokluk, bereket ve kesilmeyen hayır (108:1–2)',
        cx,
        yAt(0.92),
        { fs: fsS, color: '#CEC8BC', maxW: W - 36 }
      );
    });

    // ---- ADIM 4 (5/6): İKİNCİ HABER — Kuru Kütük ("Ebter") vs Yeşeren Kevser Ağacı (108:3) ----
    runStep(4, () => {
      const cx = W * 0.50;
      const groundY = yAt(0.80);

      drawArabicLine(ctx, ayetAr('108:3'), cx, yAt(0.09), fsAr, '#F2D28E', W - 48);

      // Orta karşılaştırma ekseni ve tersine dönüş rozeti
      ctx.save();
      ctx.setLineDash([4, 5]);
      ctx.strokeStyle = 'rgba(244,241,234,0.18)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(cx, yAt(0.18));
      ctx.lineTo(cx, groundY + 4);
      ctx.stroke();
      ctx.restore();

      ctx.beginPath();
      ctx.arc(cx, yAt(0.49), 11, 0, TAU);
      ctx.fillStyle = '#11141D';
      ctx.fill();
      ctx.strokeStyle = 'rgba(229,182,100,0.45)';
      ctx.lineWidth = 1;
      ctx.stroke();
      drawWrapLabel(ctx, '⇄', cx, yAt(0.49), { fs: 11.5, color: '#E5B664', haloW: 0 });

      // Zemin çizgileri
      ctx.strokeStyle = 'rgba(130,104,86,0.35)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(W * 0.08, groundY);
      ctx.lineTo(cx - 16, groundY);
      ctx.stroke();

      // Sağ zeminde Kevser su şeridi
      const rx = W * 0.74;
      for (let w = 0; w < 2; w++) {
        ctx.beginPath();
        for (let x = cx + 18; x <= W * 0.93; x += 6) {
          const y = groundY + w * 4 + Math.sin(x * 0.07 - t * 2.5 + w) * 2.2;
          if (x === cx + 18) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = w === 0 ? 'rgba(229,182,100,0.52)' : 'rgba(104,199,185,0.46)';
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }

      // Sol: köksüz, çatlak ve rüzgârda küle dağılan ebter dalı
      drawWitheredBough(ctx, W * 0.26, groundY, SH * 0.42, t, true);

      // Sağ: Kevser ırmağından beslenen 5 kademeli ihtişamlı altın soy/ümmet ağacı
      drawKawtharTree(ctx, rx, groundY, SH * 0.165, 5, t, { thick: 1.0, sway: 1.0 });

      drawWrapLabel(
        ctx,
        en ? 'The hater: Rootless cause cut off (“Abtar”)' : 'Hınç besleyen: Kökü kuruyan dava (“Ebter”)',
        W * 0.25,
        yAt(0.90),
        { fs: fsS, color: '#D4A58E', maxW: W * 0.44 }
      );
      drawWrapLabel(
        ctx,
        en ? 'Kawthar promise: Enduring lineage & ummah' : 'Kevser vaadi: Fâtıma soyu ve yaşayan ümmet',
        W * 0.75,
        yAt(0.90),
        { fs: fsS, color: '#F2D28E', maxW: W * 0.44 }
      );
    });

    // ---- ADIM 5 (6/6): BUGÜNE BAKIŞ — Küresel Soy & Ümmet Ağı vs 0 Nispet ----
    runStep(5, () => {
      const cx = W * 0.50;
      const globeR = Math.max(W * 0.68, SH * 1.15);
      const globeCY = yAt(0.32) + globeR;
      const meccaX = W * 0.48;
      const meccaY = yAt(0.50);

      // Gece-Dünya ufuk kubbesi
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, globeCY, globeR, Math.PI * 1.12, Math.PI * 1.88);
      ctx.lineTo(W, yAt(0.98));
      ctx.lineTo(0, yAt(0.98));
      ctx.closePath();
      const eg = ctx.createRadialGradient(meccaX, meccaY, 12, cx, globeCY, globeR);
      eg.addColorStop(0, 'rgba(38, 46, 64, 0.52)');
      eg.addColorStop(0.45, 'rgba(13, 18, 28, 0.94)');
      eg.addColorStop(1, 'rgba(7, 9, 14, 0.98)');
      ctx.fillStyle = eg;
      ctx.fill();

      // Atmosfer altın-turkuaz ince kenar yayı
      ctx.beginPath();
      ctx.arc(cx, globeCY, globeR, Math.PI * 1.14, Math.PI * 1.86);
      ctx.strokeStyle = 'rgba(229,182,100,0.42)';
      ctx.lineWidth = 1.6;
      ctx.stroke();

      // Enlem ve boylam ızgara yayları
      ctx.strokeStyle = 'rgba(229,182,100,0.10)';
      ctx.lineWidth = 0.9;
      [0.93, 0.85, 0.76].forEach(rf => {
        ctx.beginPath();
        ctx.arc(cx, globeCY, globeR * rf, Math.PI * 1.18, Math.PI * 1.82);
        ctx.stroke();
      });
      for (let m = -3; m <= 3; m++) {
        ctx.beginPath();
        ctx.moveTo(cx + m * W * 0.12, yAt(0.35));
        ctx.quadraticCurveTo(cx + m * W * 0.17, yAt(0.60), cx + m * W * 0.21, yAt(0.84));
        ctx.stroke();
      }
      ctx.restore();

      // Mekke merkezinden kıtalara yayılan 14 altın soy/ümmet filamanı ve 64 düğüm
      softGlow(ctx, meccaX, meccaY, 34, '248,212,126', 0.52);

      for (let i = 0; i < GLOBE_NODES.length; i++) {
        const arc = GLOBE_NODES[i];
        const tx = meccaX + arc.du * W;
        const ty = meccaY + arc.dv * SH;
        const cpx = (meccaX + tx) * 0.5;
        const cpy = Math.min(meccaY, ty) - arc.lift * SH;

        ctx.strokeStyle = 'rgba(229,182,100,0.28)';
        ctx.lineWidth = 1.15;
        ctx.beginPath();
        ctx.moveTo(meccaX, meccaY);
        ctx.quadraticCurveTo(cpx, cpy, tx, ty);
        ctx.stroke();

        // Yay üzerinde ilerleyen canlı altın ışık paketi
        const u = (t * 0.26 + i * 0.071) % 1;
        const q = 1 - u;
        const px = q * q * meccaX + 2 * q * u * cpx + u * u * tx;
        const py = q * q * meccaY + 2 * q * u * cpy + u * u * ty;
        softGlow(ctx, px, py, 5.5, '255,236,176', 0.65);

        // Kıtalar üzerindeki yaşayan ümmet / nesil düğümleri
        for (let j = 0; j < arc.sub.length; j++) {
          const nd = arc.sub[j];
          const nq = 1 - nd.f;
          const nx = nq * nq * meccaX + 2 * nq * nd.f * cpx + nd.f * nd.f * tx + nd.jU * W;
          const ny = nq * nq * meccaY + 2 * nq * nd.f * cpy + nd.f * nd.f * ty + nd.jV * SH;
          const tw = 0.55 + 0.45 * Math.sin(t * 2.1 + nd.ph);
          ctx.fillStyle = `rgba(248,220,148,${(0.52 + 0.42 * tw).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(nx, ny, nd.sz, 0, TAU);
          ctx.fill();
        }
      }

      // Mekke merkez mücevher noktası
      ctx.fillStyle = '#FFF5D8';
      ctx.beginPath();
      ctx.arc(meccaX, meccaY, 4.2, 0, TAU);
      ctx.fill();

      drawWrapLabel(
        ctx,
        en
          ? '14 Centuries Later: Enduring lineage & global remembrance'
          : '14 Asır Sonra: Yaşayan ad, Fâtıma soyu ve küresel ümmet',
        cx,
        yAt(0.10),
        { fs: fsH, serif: true, weight: 400, color: '#F2D28E', maxW: W - 36 }
      );

      drawPlaque(
        ctx,
        cx,
        yAt(0.88),
        en
          ? 'Lineage claimed to Abu Lahab / Abu Jahl: None known (0)'
          : 'Ebu Leheb / Ebu Cehil\'e soy nispeti: Bilinmiyor (0)',
        null,
        {
          stageW: W,
          dot: '#6E6A65',
          border: 'rgba(244,241,234,0.20)',
          titleCol: '#CEC8BC'
        }
      );
    });
  }

  // ================= TEBBET 111: 6 ADIMLI HİKÂYE SAHNELERİ =================

  function drawTebbetScene(ctx, W, H, t, stepF, en, yAt) {
    const SH = yAt(1) - yAt(0);
    const compact = W < 470;
    const fsL = clamp(W * 0.019, 10, 12.6);
    const fsS = clamp(W * 0.0165, 9.2, 11.2);

    const runStep = (k, fn) => {
      const a = wStep(stepF, k);
      if (a <= 0.005) return;
      ctx.save();
      ctx.globalAlpha = a;
      ctx.translate(0, (k - stepF) * SH * 0.045);
      fn(a);
      ctx.restore();
    };

    // ---- ADIM 0 (1/6): PEYGAMBER'İN AMCASI — Hâşimoğulları Aile Arması, Kandil ve Kor Çanağı ----
    runStep(0, () => {
      const cx = W * 0.50;
      const crestY = yAt(0.26);
      const pedY = yAt(0.68);
      const lx = W * 0.25;
      const rx = W * 0.75;

      // Aynı atadan inen iki bronz soy kolu
      ctx.strokeStyle = 'rgba(214,170,104,0.52)';
      ctx.lineWidth = 2.0;
      [-1, 1].forEach(sd => {
        const tx = sd < 0 ? lx : rx;
        ctx.beginPath();
        ctx.moveTo(cx + sd * 14, crestY + 14);
        ctx.bezierCurveTo(cx + sd * W * 0.16, crestY + SH * 0.10, tx, crestY + SH * 0.20, tx, pedY - 34);
        ctx.stroke();
      });

      // Üst merkezde Hâşimoğulları sağlam bronz kabile arması
      drawHashimShield(ctx, cx, crestY, Math.min(28, SH * 0.13), 0, t);

      drawWrapLabel(
        ctx,
        en ? 'Banu Hashim · Same Clan & Bloodline' : 'Hâşimoğulları · Aynı Aile ve Kabile Bağı',
        cx,
        yAt(0.09),
        { fs: fsL, color: '#E8C47A', maxW: W - 36 }
      );

      // Sol kaide: Dingin altın tevhid kandili
      drawSanctuaryLantern(ctx, lx, pedY, 1.08, t, { haloR: 42, haloA: 0.30 });
      for (let r = 1; r <= 2; r++) {
        const p = (t * 0.28 + r * 0.5) % 1;
        ctx.strokeStyle = `rgba(229,182,100,${((1 - p) * 0.36).toFixed(3)})`;
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.arc(lx, pedY - 16, 16 + p * 28, 0, TAU);
        ctx.stroke();
      }

      // Sağ kaide: Dumanlı ve kor kıvılcımlı bronz ateş çanağı
      drawSmokyBrazier(ctx, rx, pedY, 1.08, t, { intensity: 1.0 });

      drawWrapLabel(
        ctx,
        en
          ? (compact ? 'Nephew: Monotheism Lamp' : 'Nephew: Sanctuary of Monotheism')
          : (compact ? 'Yeğen: Tevhid Kandili' : 'Yeğen: Hz. Muhammed (Tevhid Kandili)'),
        lx,
        yAt(0.79),
        { fs: fsS, color: '#F2D28E', maxW: W * 0.40 }
      );
      drawWrapLabel(
        ctx,
        en
          ? (compact ? 'Uncle: Abu Lahab' : 'Paternal Uncle: Abu Lahab (\'Abd al-\'Uzza)')
          : (compact ? 'Öz Amca: Ebu Leheb' : 'Öz Amca: Ebu Leheb (Abdüluzzâ)'),
        rx,
        yAt(0.79),
        { fs: fsS, color: '#E89B6C', maxW: W * 0.40 }
      );
      drawWrapLabel(
        ctx,
        en ? 'Close kinship under one clan crest — yet two opposite paths' : 'Tek aile arması altında yakın akrabalık — fakat iki zıt yol',
        cx,
        yAt(0.93),
        { fs: fsS, color: '#C8C3B8', maxW: W - 36 }
      );
    });

    // ---- ADIM 1 (2/6): HİMAYE VE KOPUŞ — Kırılıp Çekilen Himaye Kalkanı ----
    runStep(1, () => {
      const cx = W * 0.48;
      const midY = yAt(0.51);
      const pedY = yAt(0.68);
      const lx = W * 0.22;
      const rx = W * 0.80;

      // 6.2 saniyelik anlatı döngüsü: kısa himaye (%0..26) -> çatlama ve korumanın çekilmesi (%26..100)
      // tt = 3.8 (reduced-motion) olduğunda cyc ≈ 0.61 -> fracture ≈ 0.84 (tam kırılmış ve çekilmiş net kare!)
      const cyc = (t / 6.2) % 1;
      const fracture = cyc < 0.24
        ? 0
        : cyc < 0.86
          ? smoothRange(cyc, 0.24, 0.56)
          : 1 - smoothRange(cyc, 0.86, 1.0);

      // Sol: Sarsılmayan altın kandil
      drawSanctuaryLantern(ctx, lx, pedY, 1.05, t, { haloR: 38, haloA: 0.30 });

      // Sağ: Alevlenen kor çanağı
      drawSmokyBrazier(ctx, rx, pedY, 1.05, t, { intensity: 0.85 + fracture * 0.4 });

      // Merkez: Kırılıp sağa çekilen büyük bronz Hâşimî Himaye Kalkanı
      const shieldR = Math.min(SH * 0.26, W * 0.13, 58);
      drawHashimShield(ctx, cx, midY, shieldR, fracture, t);

      // Kalkan çekildiğinde aradan sızan düşmanlık yayları (kandil halesinde erir)
      if (fracture > 0.35) {
        const leakA = (fracture - 0.35) / 0.65;
        for (let i = 0; i < 3; i++) {
          const p = (t * 0.48 + i / 3) % 1;
          const ax = lerp(rx - 22, lx + 36, p);
          const ay = pedY - 16 + Math.sin(p * 5 + i) * 5;
          ctx.strokeStyle = `rgba(217,104,64,${((1 - p) * 0.62 * leakA).toFixed(3)})`;
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.arc(ax + 12, ay, 16, Math.PI * 0.72, Math.PI * 1.28);
          ctx.stroke();
        }
      }

      drawWrapLabel(
        ctx,
        en
          ? 'After Abu Talib: Brief clan protection → Protection revoked'
          : 'Ebu Talib\'in vefatı sonrası: Kısa himaye → Korumayı kaldırma',
        W * 0.50,
        yAt(0.10),
        { fs: fsL, color: '#F2D28E', maxW: W - 36 }
      );

      const statusTxt = fracture < 0.25
        ? (en ? '1. Clan chief briefly declares protection' : '1. Kabile reisi olarak kısa himaye ilanı')
        : (en ? '2. Clan shield fractures — protection withdrawn' : '2. Himaye kalkanı kırılır — koruma geri çekilir');
      drawPlaque(ctx, W * 0.50, yAt(0.90), statusTxt, null, {
        stageW: W,
        border: fracture < 0.25 ? 'rgba(229,182,100,0.42)' : 'rgba(227,132,78,0.48)',
        titleCol: fracture < 0.25 ? '#F2D28E' : '#F0A875'
      });
    });

    // ---- ADIM 2 (3/6): HAKARET VE ALAY — Evlat Acısında Alay Dalgaları & Yola Serilen Dikenler ----
    runStep(2, () => {
      const floorY = yAt(0.74);
      const lx = W * 0.24;
      const rx = W * 0.79;

      // Sol sığınak: Sakin koruyucu ışık halesi içinde kandil + yanında tomurcuğu düşmüş zeytin/çöl dalı
      const haloR = Math.min(46, W * 0.12);
      softGlow(ctx, lx + 8, floorY - 18, haloR * 1.35, '229,182,100', 0.26);
      ctx.beginPath();
      ctx.arc(lx + 8, floorY - 18, haloR, -0.85, 0.85);
      ctx.strokeStyle = 'rgba(242,210,142,0.52)';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      drawSanctuaryLantern(ctx, lx, floorY, 1.04, t, { haloR: 32, haloA: 0.25 });

      // Kandilin hemen sağında küçük fidan ve taş kaideye düşmüş altın gonca (oğlun vefatı acısı)
      const bx = lx + 20;
      ctx.strokeStyle = 'rgba(206,174,120,0.68)';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(bx, floorY);
      ctx.quadraticCurveTo(bx + 2, floorY - 16, bx + 9, floorY - 26);
      ctx.stroke();
      ctx.fillStyle = 'rgba(242,202,120,0.78)';
      ctx.beginPath();
      ctx.ellipse(bx + 10, floorY - 3, 3.8, 2.0, 0.2, 0, TAU);
      ctx.fill();

      // Sağda harlayan amca kor çanağı
      drawSmokyBrazier(ctx, rx, floorY, 1.12, t, { intensity: 1.2 });

      // Sağdan sola saldıran keskin bakır-kızıl alay dalgaları (altın halede kırılıp söner)
      for (let i = 0; i < 4; i++) {
        const p = (t * 0.44 + i * 0.25) % 1;
        const wx = lerp(rx - 22, lx + haloR + 10, p);
        const wy = floorY - 22 + (i % 2 ? -5 : 5);
        const fade = p > 0.82 ? (1 - p) / 0.18 : Math.sin(p * Math.PI * 0.85 + 0.2);
        ctx.strokeStyle = `rgba(222,102,62,${(cl01(fade) * 0.78).toFixed(3)})`;
        ctx.lineWidth = 1.9;
        ctx.beginPath();
        ctx.moveTo(wx + 12, wy - 14);
        ctx.lineTo(wx, wy - 4);
        ctx.lineTo(wx + 7, wy);
        ctx.lineTo(wx - 2, wy + 7);
        ctx.lineTo(wx + 12, wy + 15);
        ctx.stroke();
      }

      // Vadi tabanına serilen dikenli çalılar (Ümmü Cemîl · Hammâlete'l-hatab atfı)
      ctx.strokeStyle = 'rgba(154,96,68,0.72)';
      ctx.lineWidth = 1.4;
      for (let k = 0; k < 5; k++) {
        const tx = lerp(lx + haloR + 18, rx - 30, k / 4);
        const ty = floorY - 1 + (k % 2) * 3;
        ctx.beginPath();
        ctx.moveTo(tx - 9, ty + 2);
        ctx.lineTo(tx + 9, ty - 3);
        ctx.moveTo(tx - 3, ty);
        ctx.lineTo(tx - 6, ty - 6);
        ctx.moveTo(tx + 3, ty - 1);
        ctx.lineTo(tx + 6, ty - 7);
        ctx.stroke();
      }

      drawWrapLabel(
        ctx,
        en
          ? 'Own uncle\'s gloating over his son\'s death & thorny persecution'
          : 'Oğlun vefatıyla keyiflenen öz amcanın alayı ve dikenli eziyet',
        W * 0.54,
        yAt(0.10),
        { fs: fsL, color: '#E89B6C', maxW: W - 36 }
      );
      drawWrapLabel(
        ctx,
        en
          ? 'Every taunt dissolves against steadfast prophetic dignity'
          : 'Alay ve eziyet dalgaları sarsılmayan vakar halesinde dağılır',
        W * 0.50,
        yAt(0.91),
        { fs: fsS, color: '#F2D28E', maxW: W - 36 }
      );
    });

    // ---- ADIM 3 (4/6): SURENİN İNİŞİ — Safâ Tepesi İlk Açık Davet & 5 Ayetlik Mushaf Levhası ----
    runStep(3, () => {
      // Sol alt: Safâ Tepesi kademeli kaya silüeti ve davet ışığı
      const safaX = compact ? W * 0.17 : W * 0.20;
      const peakY = yAt(0.45);
      const baseY = yAt(0.80);

      ctx.beginPath();
      ctx.moveTo(14, baseY);
      ctx.lineTo(safaX - 32, peakY + 26);
      ctx.lineTo(safaX - 16, peakY + 18);
      ctx.lineTo(safaX, peakY);
      ctx.lineTo(safaX + 20, peakY + 15);
      ctx.lineTo(safaX + 42, baseY);
      ctx.closePath();
      const sg = ctx.createLinearGradient(safaX, peakY, safaX, baseY);
      sg.addColorStop(0, '#3C2E1E');
      sg.addColorStop(1, '#120F12');
      ctx.fillStyle = sg;
      ctx.fill();
      ctx.strokeStyle = 'rgba(229,182,100,0.52)';
      ctx.lineWidth = 1.3;
      ctx.stroke();

      // Safâ zirvesinden yayılan açık davet halkaları
      softGlow(ctx, safaX, peakY - 4, 28, '248,214,132', 0.55);
      for (let r = 0; r < 3; r++) {
        const p = (t * 0.34 + r / 3) % 1;
        ctx.strokeStyle = `rgba(242,210,142,${((1 - p) * 0.55).toFixed(3)})`;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(safaX, peakY - 3, 8 + p * 38, Math.PI * 1.05, Math.PI * 1.98);
        ctx.stroke();
      }
      ctx.fillStyle = '#FFF3D4';
      ctx.beginPath();
      ctx.arc(safaX, peakY - 3, 3.2, 0, TAU);
      ctx.fill();

      // Sağ-Merkez: 5 Satırlık Müzehhep Tebbet Suresi (111:1–5) Mushaf Levhası
      const tabW = compact ? W * 0.66 : Math.min(W * 0.58, 376);
      const tabH = Math.min(SH * 0.66, 206);
      const tabCX = compact ? W * 0.63 : W * 0.62;
      const tabCY = yAt(0.50);
      const tx = tabCX - tabW * 0.5;
      const ty = tabCY - tabH * 0.5;

      softGlow(ctx, tabCX, tabCY, tabW * 0.68, '229,182,100', 0.18);

      rrPath(ctx, tx, ty, tabW, tabH, 10);
      const pg = ctx.createLinearGradient(tx, ty, tx, ty + tabH);
      pg.addColorStop(0, '#1D1711');
      pg.addColorStop(0.5, '#15110D');
      pg.addColorStop(1, '#1B1410');
      ctx.fillStyle = pg;
      ctx.fill();
      ctx.lineWidth = 1.7;
      ctx.strokeStyle = '#E5B664';
      ctx.stroke();

      // İç tezhip çerçevesi
      rrPath(ctx, tx + 5, ty + 5, tabW - 10, tabH - 10, 7);
      ctx.lineWidth = 0.85;
      ctx.strokeStyle = 'rgba(229,182,100,0.34)';
      ctx.stroke();

      const refs = ['111:1', '111:2', '111:3', '111:4', '111:5'];
      const rowStep = (tabH - 26) / 5;
      const arFs = clamp(tabH * 0.088, 12, 17.5);
      for (let i = 0; i < 5; i++) {
        const ry = ty + 15 + rowStep * (i + 0.5);
        if (i === 2) {
          // 111:3 ("Alevli bir ateşte yanacak") satırı kehribar-kızıl vurgu kuşağında
          rrPath(ctx, tx + 9, ry - rowStep * 0.44, tabW - 18, rowStep * 0.88, 5);
          ctx.fillStyle = 'rgba(217, 96, 52, 0.17)';
          ctx.fill();
          ctx.strokeStyle = 'rgba(235, 150, 88, 0.42)';
          ctx.lineWidth = 0.9;
          ctx.stroke();
        }
        const col = i === 0 ? '#F2D28E' : i === 2 ? '#F6AE70' : '#E5DDD0';
        drawArabicLine(ctx, ayetAr(refs[i]), tabCX, ry, arFs, col, tabW - 26);
      }

      drawWrapLabel(
        ctx,
        en
          ? 'First open warning on Mount Safa → Surah 111 revealed in his lifetime'
          : 'Safâ Tepesi\'nde ilk açık davet → Ebu Leheb hayattayken inen 5 ayet',
        W * 0.50,
        yAt(0.09),
        { fs: fsL, color: '#F2D28E', maxW: W - 36 }
      );
      drawWrapLabel(
        ctx,
        en ? 'Mount Safa' : 'Safâ Tepesi',
        safaX,
        yAt(0.88),
        { fs: fsS, color: '#E5B664', maxW: W * 0.30 }
      );
      drawWrapLabel(
        ctx,
        en
          ? (compact ? 'Al-Masad 111:1–5 (111:3 Fire verdict)' : 'Al-Masad 111:1–5 (111:3 blazing Fire verdict)')
          : (compact ? 'Tebbet 111:1–5 (111:3 ateş hükmü)' : 'Tebbet 111:1–5 (111:3 açık ateş hükmü)'),
        tabCX,
        yAt(0.89),
        { fs: fsS, color: '#CEC8BC', maxW: tabW - 8 }
      );
    });

    // ---- ADIM 4 (5/6): HABER — Küle Dönen Mal & Lif, Alevli Ateş ve İman Etmeyeceği Çıkarımı ----
    runStep(4, () => {
      const leftCX = compact ? W * 0.30 : W * 0.28;
      const fireCX = compact ? W * 0.34 : W * 0.36;

      // Üst-sol: Çatlayıp küle dönüşen altın dinarlar (111:2) ve çözülen hurma lifi ip (111:5)
      drawCrumblingDinars(ctx, leftCX, yAt(0.32), Math.min(82, W * 0.16), t);
      drawTwistedPalmRope(
        ctx,
        W * 0.10,
        yAt(0.50),
        W * 0.48,
        yAt(0.45),
        0.58,
        t
      );

      // Alt-merkez/sol: 3 katmanlı canlı ateş (111:3)
      drawLayeredFire(ctx, fireCX, yAt(0.83), Math.min(118, W * 0.25), SH * 0.32, t);

      // Sağ: Ateş hükmünden çıkarılan gelecek haberi kartı (111:3 -> İman etmeyecek)
      const cardCX = compact ? W * 0.73 : W * 0.73;
      const cardW = compact ? W * 0.44 : Math.min(230, W * 0.40);
      const cardH = Math.min(SH * 0.54, 150);
      const bx = cardCX - cardW * 0.5;
      const by = yAt(0.51) - cardH * 0.5;

      // Ateşten çıkarım levhasına altın işaret oku
      ctx.strokeStyle = 'rgba(235,164,96,0.55)';
      ctx.lineWidth = 1.4;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(fireCX + 46, yAt(0.66));
      ctx.quadraticCurveTo(bx - 16, yAt(0.66), bx - 4, yAt(0.53));
      ctx.stroke();
      ctx.setLineDash([]);

      rrPath(ctx, bx, by, cardW, cardH, 10);
      ctx.fillStyle = 'rgba(13, 14, 20, 0.94)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(229,182,100,0.44)';
      ctx.lineWidth = 1.3;
      ctx.stroke();

      drawWrapLabel(
        ctx,
        en ? '111:3 · Announced While Alive' : '111:3 · Hayattayken Açık Hüküm',
        cardCX,
        by + cardH * 0.21,
        { fs: fsS, color: '#E89B6C', maxW: cardW - 14 }
      );
      drawWrapLabel(
        ctx,
        en ? '“Will burn in a blazing Fire”' : '“Alevli bir ateşte yanacak”',
        cardCX,
        by + cardH * 0.44,
        { fs: fsL, serif: true, weight: 400, color: '#F4F1EA', maxW: cardW - 14 }
      );
      drawWrapLabel(ctx, '↓', cardCX, by + cardH * 0.63, { fs: 12, color: '#E5B664', haloW: 0 });
      drawWrapLabel(
        ctx,
        en ? 'Inference: He will never believe' : 'Çıkarım: İman etmeyecek',
        cardCX,
        by + cardH * 0.81,
        { fs: fsL, weight: 700, color: '#F2D28E', maxW: cardW - 14 }
      );

      drawWrapLabel(
        ctx,
        en ? 'Wealth, gains & twisted fiber turn to ash (111:1–2, 5)' : 'Malı, kazandığı ve bükülmüş lif küle döner (111:1–2, 5)',
        W * 0.34,
        yAt(0.10),
        { fs: fsL, color: '#F2D28E', maxW: W * 0.60 }
      );
      drawWrapLabel(
        ctx,
        en
          ? 'Unconditional future verdict proclaimed ~10 years before his death'
          : 'Ölümünden ~10 yıl önce hiçbir şart koşulmadan bildirilen akıbet',
        W * 0.50,
        yAt(0.92),
        { fs: fsS, color: '#CEC8BC', maxW: W - 36 }
      );
    });

    // ---- ADIM 5 (6/6): OKUMA VE İTİRAZ — ~10 Yıllık Açık Kapı + Tarihsel Karşılaştırma ----
    runStep(5, () => {
      // 7.0s döngü: tt = 3.8 (reduced motion) -> cyc ≈ 0.54 -> closeAmt ≈ 0.80 (neredeyse kapanmış/kilitli!)
      const cyc = (t / 7.0) % 1;
      const closeAmt = cyc < 0.78 ? smoothRange(cyc, 0.14, 0.62) : 1 - smoothRange(cyc, 0.78, 1.0);

      // SOL BÖLGE: ~10 Yıllık Açık Bronz Kapı + Kum Saati (~613 -> 624)
      const portCX = compact ? W * 0.22 : W * 0.23;
      const portW = compact ? Math.min(64, W * 0.20) : Math.min(88, W * 0.19);
      const portH = Math.min(SH * 0.45, 134);
      const portTop = yAt(0.22);
      const portBot = portTop + portH;

      // Kapı içindeki açık imkân ışığı (kapı kapanırken kısılır)
      rrPath(ctx, portCX - portW * 0.5, portTop, portW, portH, 4);
      const innerG = ctx.createLinearGradient(portCX, portTop, portCX, portBot);
      innerG.addColorStop(0, `rgba(242,202,120,${(0.45 * (1 - closeAmt * 0.75)).toFixed(3)})`);
      innerG.addColorStop(1, 'rgba(18,14,12,0.95)');
      ctx.fillStyle = innerG;
      ctx.fill();

      // Kapanan çift bronz kapı kanadı
      const leafW = portW * 0.5 * (0.22 + 0.78 * closeAmt);
      ctx.fillStyle = '#5C4024';
      ctx.strokeStyle = '#D9A95B';
      ctx.lineWidth = 1.3;
      // Sol kanat
      ctx.fillRect(portCX - portW * 0.5, portTop, leafW, portH);
      ctx.strokeRect(portCX - portW * 0.5, portTop, leafW, portH);
      // Sağ kanat
      ctx.fillRect(portCX + portW * 0.5 - leafW, portTop, leafW, portH);
      ctx.strokeRect(portCX + portW * 0.5 - leafW, portTop, leafW, portH);

      // Dış taş/bronz söve
      ctx.strokeStyle = '#E5B664';
      ctx.lineWidth = 2.0;
      ctx.strokeRect(portCX - portW * 0.5 - 2, portTop - 2, portW + 4, portH + 4);

      // Kapı kapandığında oturan yatay mühür sürgüsü (624)
      if (closeAmt > 0.62) {
        const lockA = smoothRange(closeAmt, 0.62, 0.88);
        ctx.save();
        ctx.globalAlpha *= lockA;
        rrPath(ctx, portCX - portW * 0.36, portTop + portH * 0.52 - 4, portW * 0.72, 8, 3);
        ctx.fillStyle = '#C97B48';
        ctx.fill();
        ctx.strokeStyle = '#FFF0CC';
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.restore();
      }

      // Kapının sol-üst yanında çalışan ~10 Yıllık Kum Saati
      const hgX = portCX + portW * 0.5 + (compact ? 11 : 16);
      const hgY = portTop + 22;
      const hgH = 18;
      ctx.strokeStyle = 'rgba(229,182,100,0.75)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(hgX - 7, hgY - hgH);
      ctx.lineTo(hgX + 7, hgY - hgH);
      ctx.lineTo(hgX - 7, hgY + hgH);
      ctx.lineTo(hgX + 7, hgY + hgH);
      ctx.closePath();
      ctx.stroke();
      // Üstten alta akan kum seviyesi
      const sandRem = 1 - closeAmt;
      ctx.fillStyle = 'rgba(242,198,112,0.75)';
      ctx.beginPath();
      ctx.moveTo(hgX, hgY);
      ctx.lineTo(hgX - 5 * sandRem, hgY - hgH * sandRem);
      ctx.lineTo(hgX + 5 * sandRem, hgY - hgH * sandRem);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(hgX - 6, hgY + hgH - 1);
      ctx.lineTo(hgX + 6, hgY + hgH - 1);
      ctx.lineTo(hgX, hgY + hgH - 2 - hgH * 0.8 * closeAmt);
      ctx.closePath();
      ctx.fill();

      drawWrapLabel(
        ctx,
        en ? '~10-Year Open Door (~613–624)' : '~10 Yıl Açık Kapı (~613–624)',
        portCX,
        yAt(0.12),
        { fs: fsS, color: '#F2D28E', maxW: W * 0.40 }
      );
      drawWrapLabel(
        ctx,
        en ? 'Never even feigned “I believe”' : 'Yalandan bile “İman ettim” demedi',
        portCX,
        yAt(0.76),
        { fs: fsS, color: '#E89B6C', maxW: W * 0.39 }
      );

      // SAĞ BÖLGE: Tarihsel Karşılaştırma Yörüngeleri (Ebu Süfyan, Hâlid/Vahşi, Çocukları vs Ebu Leheb)
      const x0 = compact ? W * 0.46 : W * 0.45;
      const x624 = lerp(x0, W - 26, 0.64);
      const x630 = W - 26;
      const topY = yAt(0.24);
      const botChartY = yAt(0.75);

      // Zaman dikey referans çizgileri (~613, 624, 630)
      ctx.strokeStyle = 'rgba(244,241,234,0.14)';
      ctx.lineWidth = 1;
      [[x0, '~613'], [x624, '624'], [x630, '630']].forEach(([xv, yr]) => {
        ctx.beginPath();
        ctx.moveTo(xv, topY);
        ctx.lineTo(xv, botChartY + 4);
        ctx.stroke();
        drawWrapLabel(ctx, yr, xv, topY - 9, { fs: 9.5, color: '#B4AEA2', maxW: 44 });
      });

      const rows = en
        ? [
            { name: 'Abu Sufyan', ok: true, yF: 0.32 },
            { name: compact ? 'Khalid & Wahshi' : 'Khalid b. Walid · Wahshi', ok: true, yF: 0.46 },
            { name: compact ? 'His 3 children' : 'His children (Utba, Durra)', ok: true, yF: 0.60 },
            { name: 'Abu Lahab (died 624)', ok: false, yF: 0.74 }
          ]
        : [
            { name: 'Ebu Süfyan', ok: true, yF: 0.32 },
            { name: compact ? 'Hâlid · Vahşi' : 'Hâlid b. Velîd · Vahşi', ok: true, yF: 0.46 },
            { name: compact ? 'Kendi 3 çocuğu' : 'Çocukları (Utbe, Muattib, Dürre)', ok: true, yF: 0.60 },
            { name: 'Ebu Leheb (624 ölüm)', ok: false, yF: 0.74 }
          ];

      rows.forEach((r, idx) => {
        const yBase = yAt(r.yF);
        if (r.ok) {
          const endY = yBase - SH * 0.055;
          const g = ctx.createLinearGradient(x0, yBase, x630, endY);
          g.addColorStop(0, 'rgba(206,126,82,0.55)');
          g.addColorStop(0.55, 'rgba(229,182,100,0.85)');
          g.addColorStop(1, '#F2D28E');
          ctx.strokeStyle = g;
          ctx.lineWidth = 2.0;
          ctx.beginPath();
          ctx.moveTo(x0, yBase);
          ctx.bezierCurveTo(lerp(x0, x630, 0.48), yBase + 3, lerp(x0, x630, 0.68), endY, x630 - 6, endY);
          ctx.stroke();

          // Altın iman yıldızı düğümü
          softGlow(ctx, x630 - 6, endY, 10, '248,214,132', 0.65);
          ctx.fillStyle = '#FFF3D4';
          ctx.beginPath();
          ctx.arc(x630 - 6, endY, 3.0, 0, TAU);
          ctx.fill();

          drawWrapLabel(ctx, r.name, x0 + 4, yBase - 10, {
            fs: fsS,
            align: 'left',
            color: '#E8E2D5',
            maxW: x630 - x0 - 14
          });
        } else {
          // Ebu Leheb: 624 Bedir sonrasında mühürlü kırmızı-kül sonlanma çizgisi
          ctx.strokeStyle = '#C95B3C';
          ctx.lineWidth = 2.3;
          ctx.beginPath();
          ctx.moveTo(x0, yBase);
          ctx.lineTo(x624, yBase);
          ctx.stroke();

          // 624 mühür taşı dikmesi
          ctx.strokeStyle = '#E38E52';
          ctx.lineWidth = 2.6;
          ctx.beginPath();
          ctx.moveTo(x624, yBase - 7);
          ctx.lineTo(x624, yBase + 7);
          ctx.stroke();

          drawWrapLabel(ctx, r.name, x0 + 4, yBase - 11, {
            fs: fsS,
            align: 'left',
            color: '#F09D70',
            maxW: x630 - x0 - 8
          });
        }
      });

      drawWrapLabel(
        ctx,
        en
          ? 'Reading: 10-year falsifiable prophecy · Objection: A stubborn enemy staying hostile'
          : 'Okuma: 10 yıl sınanan gelecek haberi · İtiraz: İnatçı düşmanın tavrını sürdürmesi',
        W * 0.50,
        yAt(0.93),
        { fs: fsS, color: '#CEC8BC', maxW: W - 32 }
      );
    });
  }

  // ================= ANA SAHNE GİRİŞ NOKTASI =================

  window.KM_DRAW_SACRED_STORY = function (ctx, W, H, t, id, stepF, isEn) {
    if (!ctx || !W || !H) return;
    ctx.clearRect(0, 0, W, H);

    const en = typeof isEn === 'boolean'
      ? isEn
      : (typeof document !== 'undefined' && document.documentElement && document.documentElement.lang === 'en');

    // Hareket azaltma (t === 0) durumunda her döngünün en anlamlı durgun karesini seç (3.8 sn)
    const tt = (!t || isReducedMotion()) ? 3.8 : t;
    const sf = clamp(typeof stepF === 'number' && !isNaN(stepF) ? stepF : 0, 0, 5);

    // Üst .hud (y < 58px) ve alt vinyet (y > H - 18px) güvenli çizim penceresi
    const safeTop = Math.max(58, Math.min(74, H * 0.165));
    const safeBot = Math.max(safeTop + 120, H - 18);
    const yAt = v => safeTop + v * (safeBot - safeTop);

    ctx.save();
    drawSacredBackdrop(ctx, W, H, tt, id, sf, safeTop, safeBot);

    if (id === 'kevser') {
      drawKevserScene(ctx, W, H, tt, sf, en, yAt);
    } else {
      drawTebbetScene(ctx, W, H, tt, sf, en, yAt);
    }
    ctx.restore();
  };

  // ================= 6 ADIM MİNYATÜR FİLM ŞERİDİ ÖNİZLEMELERİ (120×74) =================

  window.KM_SACRED_THUMB = function (canvas, id, stepIdx) {
    if (!canvas || typeof canvas.getContext !== 'function') return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const lw = 120;
    const lh = 74;
    const dpr = Math.min(2, (typeof window !== 'undefined' && window.devicePixelRatio) || 1);
    canvas.width = Math.round(lw * dpr);
    canvas.height = Math.round(lh * dpr);
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.display = 'block';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const k = clamp(stepIdx | 0, 0, 5);
    const bg = ctx.createRadialGradient(lw * 0.54, lh * 0.48, 4, lw * 0.5, lh * 0.5, lw * 0.72);
    bg.addColorStop(0, id === 'kevser' ? '#1B1A16' : '#1E1411');
    bg.addColorStop(1, '#090B10');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, lw, lh);

    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    if (id === 'kevser') {
      if (k === 0) {
        // 3 zaman levhası — 3. levha parlak altın şafak
        [28, 60, 92].forEach((x, i) => {
          const hi = i === 2;
          if (hi) softGlow(ctx, x, 37, 24, '229,182,100', 0.45);
          rrPath(ctx, x - 11, 18, 22, 36, 5);
          ctx.fillStyle = hi ? 'rgba(64,48,20,0.95)' : 'rgba(20,23,32,0.92)';
          ctx.fill();
          ctx.strokeStyle = hi ? '#F2D28E' : 'rgba(244,241,234,0.28)';
          ctx.lineWidth = hi ? 1.6 : 1.0;
          ctx.stroke();
        });
        ctx.fillStyle = '#FFF3D4';
        ctx.beginPath();
        ctx.arc(92, 35, 3.2, 0, TAU);
        ctx.fill();
      } else if (k === 1) {
        // Fidan + düşen yaprak + toprak altı altın kök
        ctx.strokeStyle = 'rgba(229,182,100,0.32)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(12, 48);
        ctx.lineTo(108, 48);
        ctx.stroke();

        softGlow(ctx, 44, 59, 16, '229,182,100', 0.48);
        ctx.strokeStyle = '#F2D28E';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(44, 48);
        ctx.lineTo(45, 66);
        ctx.stroke();

        ctx.strokeStyle = '#C9A878';
        ctx.beginPath();
        ctx.moveTo(44, 48);
        ctx.lineTo(44, 21);
        ctx.stroke();

        ctx.fillStyle = '#E89B6C';
        ctx.beginPath();
        ctx.ellipse(62, 40, 4.5, 2.2, 0.4, 0, TAU);
        ctx.fill();

        for (let r = 0; r < 2; r++) {
          ctx.strokeStyle = `rgba(214,122,78,${0.65 - r * 0.22})`;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.arc(98, 34, 15 + r * 11, Math.PI * 0.72, Math.PI * 1.28);
          ctx.stroke();
        }
      } else if (k === 2) {
        // Koyu kuşatma dikenleri arasında parlayan kandil kümesi
        [-1, 1].forEach(sd => {
          const ex = sd < 0 ? 0 : lw;
          const d = -sd;
          ctx.fillStyle = '#191317';
          ctx.strokeStyle = 'rgba(206,122,78,0.48)';
          ctx.lineWidth = 1.1;
          ctx.beginPath();
          ctx.moveTo(ex, 62);
          ctx.lineTo(ex + d * 32, 20);
          ctx.lineTo(ex + d * 18, 62);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        });
        softGlow(ctx, 60, 44, 26, '229,182,100', 0.45);
        [-14, -7, 0, 7, 14].forEach((dx, i) => {
          ctx.fillStyle = i === 2 ? '#FFF3D4' : '#F2C670';
          ctx.beginPath();
          ctx.arc(60 + dx, 46 - (i % 2) * 3, i === 2 ? 2.8 : 2.1, 0, TAU);
          ctx.fill();
        });
      } else if (k === 3) {
        // Ufuk kemerinden akan çift kollu Kevser ırmağı
        softGlow(ctx, 60, 18, 22, '229,182,100', 0.5);
        ctx.strokeStyle = '#F2D28E';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(60, 21, 9, Math.PI, TAU);
        ctx.stroke();

        [-1, 1].forEach((sd, idx) => {
          ctx.strokeStyle = idx ? '#68C7B9' : '#E5B664';
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.moveTo(60, 22);
          ctx.bezierCurveTo(60 + sd * 6, 38, 60 + sd * 28, 48, 60 + sd * 34, 66);
          ctx.stroke();
        });
      } else if (k === 4) {
        // Sol kuru kütük vs sağ yeşeren altın ağaç
        ctx.strokeStyle = '#7E604C';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(34, 60);
        ctx.lineTo(34, 34);
        ctx.moveTo(34, 46);
        ctx.lineTo(24, 38);
        ctx.stroke();

        drawKawtharTree(ctx, 84, 61, 15, 3, 3.8, { thick: 0.75, sway: 0, lush: false });
      } else {
        // Küresel ufuk yayı ve Mekke'den yayılan altın takımyıldız kolları
        ctx.strokeStyle = 'rgba(229,182,100,0.52)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(60, 96, 62, Math.PI * 1.18, Math.PI * 1.82);
        ctx.stroke();

        softGlow(ctx, 58, 42, 18, '248,214,132', 0.55);
        [[-30, -8], [-18, -16], [18, -15], [32, -6], [24, 6]].forEach(([dx, dy]) => {
          ctx.strokeStyle = 'rgba(229,182,100,0.45)';
          ctx.lineWidth = 1.1;
          ctx.beginPath();
          ctx.moveTo(58, 42);
          ctx.quadraticCurveTo(58 + dx * 0.5, 42 + dy - 7, 58 + dx, 42 + dy);
          ctx.stroke();
          ctx.fillStyle = '#FFF3D4';
          ctx.beginPath();
          ctx.arc(58 + dx, 42 + dy, 2.0, 0, TAU);
          ctx.fill();
        });
      }
    } else {
      // TEBBET 0..5 MİNYATÜRLERİ
      if (k === 0) {
        // Üst aile arması -> sol altın kandil & sağ kızıl kor çanağı
        ctx.strokeStyle = 'rgba(214,170,104,0.55)';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(60, 22);
        ctx.quadraticCurveTo(36, 30, 32, 46);
        ctx.moveTo(60, 22);
        ctx.quadraticCurveTo(84, 30, 88, 46);
        ctx.stroke();
        drawHashimShield(ctx, 60, 18, 9, 0, 3.8);
        softGlow(ctx, 32, 50, 14, '229,182,100', 0.55);
        ctx.fillStyle = '#FFF3D4';
        ctx.beginPath();
        ctx.arc(32, 50, 3.5, 0, TAU);
        ctx.fill();
        softGlow(ctx, 88, 50, 15, '217,83,56', 0.55);
        ctx.fillStyle = '#E37A48';
        ctx.beginPath();
        ctx.arc(88, 50, 3.8, 0, TAU);
        ctx.fill();
      } else if (k === 1) {
        // Ortadan kırılıp ayrılan bronz Hâşimî kalkanı
        drawHashimShield(ctx, 56, 37, 21, 0.82, 3.8);
      } else if (k === 2) {
        // Altın kandil halesine çarpıp dağılan kızıl alay yayları
        softGlow(ctx, 34, 40, 18, '229,182,100', 0.5);
        ctx.strokeStyle = '#F2D28E';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(34, 40, 13, -0.9, 0.9);
        ctx.stroke();
        ctx.fillStyle = '#FFF3D4';
        ctx.beginPath();
        ctx.arc(32, 40, 3.2, 0, TAU);
        ctx.fill();

        [0, 1, 2].forEach(i => {
          ctx.strokeStyle = `rgba(222,102,62,${0.8 - i * 0.18})`;
          ctx.lineWidth = 1.7;
          const x = 58 + i * 14;
          ctx.beginPath();
          ctx.moveTo(x + 7, 28);
          ctx.lineTo(x, 38);
          ctx.lineTo(x + 5, 42);
          ctx.lineTo(x - 1, 51);
          ctx.stroke();
        });
      } else if (k === 3) {
        // Safâ tepesi + 5 satırlık altın mushaf levhası
        ctx.fillStyle = '#382A1B';
        ctx.strokeStyle = '#E5B664';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(10, 60);
        ctx.lineTo(28, 34);
        ctx.lineTo(44, 60);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        rrPath(ctx, 54, 14, 52, 46, 5);
        ctx.fillStyle = '#19140F';
        ctx.fill();
        ctx.strokeStyle = '#E5B664';
        ctx.lineWidth = 1.5;
        ctx.stroke();
        for (let r = 0; r < 5; r++) {
          const y = 22 + r * 7.5;
          ctx.strokeStyle = r === 2 ? '#F0985A' : r === 0 ? '#F2D28E' : 'rgba(229,218,200,0.58)';
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.moveTo(62, y);
          ctx.lineTo(98, y);
          ctx.stroke();
        }
      } else if (k === 4) {
        // Çözülen ip + dinarlar + altta 3 katmanlı ateş
        ctx.fillStyle = '#C9964B';
        [38, 58, 78].forEach((x, i) => {
          ctx.beginPath();
          ctx.ellipse(x, 21 + (i % 2) * 4, 6, 4, 0.2, 0, TAU);
          ctx.fill();
        });
        drawLayeredFire(ctx, 62, 64, 48, 28, 3.8);
      } else {
        // Sol kapalı bronz kapı + sağ yükselen 3 altın eğri vs 1 mühürlü kızıl hat
        ctx.fillStyle = '#5C4024';
        ctx.strokeStyle = '#E5B664';
        ctx.lineWidth = 1.5;
        ctx.fillRect(20, 18, 24, 38);
        ctx.strokeRect(20, 18, 24, 38);
        ctx.beginPath();
        ctx.moveTo(32, 18);
        ctx.lineTo(32, 56);
        ctx.stroke();

        [24, 34, 44].forEach(y => {
          ctx.strokeStyle = '#E5B664';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(56, y + 4);
          ctx.quadraticCurveTo(80, y + 3, 104, y - 5);
          ctx.stroke();
        });
        ctx.strokeStyle = '#D95B3C';
        ctx.lineWidth = 2.0;
        ctx.beginPath();
        ctx.moveTo(56, 55);
        ctx.lineTo(90, 55);
        ctx.moveTo(90, 51);
        ctx.lineTo(90, 59);
        ctx.stroke();
      }
    }
    ctx.restore();
  };
})();
