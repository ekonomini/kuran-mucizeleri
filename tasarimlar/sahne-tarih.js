/* ================= KATMAN 8 · TARİH VE GAYBDEN HABERLER (#sw .dio-fx) HİKÂYE ANLATIM MOTORU =================
   Konular: rum (Rûm 30:1-6), hiyeroglif (Duhân 44:29 & Kasas 28:38), firavun (Yûnus 10:90-92), irem (Fecr 89:6-8)
   - Her adımda (stepF: 0.0 .. 5.0) altındaki SAHNE_METIN başlığı, kaynak kitap alıntıları ve Diyanet Kur'an Yolu Tefsiri
     ile birebir örtüşen, 16:9 .webp plakalarına platePt(u,v) ile hizalanmış 60fps müze kalitesinde görsel koreografi.
   - Sıfır insan silüeti/çöp adam, sıfır cam bulanıklığı, sıfır oyun nişangâhı, sıfır neon parlama.
   - TR (!isEn) ve EN (isEn) tam dil desteği; üst HUD (y < 56px) ve alt ölçek notu (y > H - 34px) güvenli bölge koruması;
     prefers-reduced-motion açıkken (t === 0) eksiksiz durağan bilgi şeması. */

(function () {
  'use strict';

  const cl01 = x => (x < 0 ? 0 : x > 1 ? 1 : x);
  const lerp = (a, b, u) => a + (b - a) * u;
  const smooth01 = x => {
    const u = cl01(x);
    return u * u * (3 - 2 * u);
  };
  const wStep = (stepF, k, span) => smooth01(1 - Math.abs(stepF - k) / (span || 0.92));

  // Deterministik sözde-rastgele tohumlar (kum, yıldız, köpük, tuz kristali)
  const makeRng = seed => {
    let s = seed || 137;
    return () => ((s = (s * 16807) % 2147483647) / 2147483647);
  };
  const SEEDS = Array.from({ length: 72 }, (_, i) => {
    const r = makeRng(1409 + i * 29);
    return [r(), r(), r(), r() * Math.PI * 2];
  });

  // Katman 8 Müze Renk Sabitleri (RGB string)
  const COL = {
    gold: '229,182,100',
    warm: '235,201,131',
    bone: '244,241,234',
    soft: '206,197,182',
    faint: '158,152,140',
    byz: '123,180,240',
    sas: '227,154,94',
    ember: '227,142,82',
    teal: '114,203,189',
    xray: '126,224,238',
    sand: '216,188,132',
    obs: '10,12,18'
  };

  function ensureRumStepsData() {
    if (window.KM_STEPS_DATA && !window.KM_STEPS_DATA.rum) {
      window.KM_STEPS_DATA.rum = [
        { f: [0.50, 0.48], z: 1.04, p: [] },
        { f: [0.52, 0.48], z: 1.12, p: [] },
        { f: [0.58, 0.60], z: 1.16, p: [] },
        { f: [0.44, 0.36], z: 1.14, p: [] },
        { f: [0.52, 0.34], z: 1.14, p: [] },
        { f: [0.54, 0.42], z: 1.10, p: [] }
      ];
    }
  }
  ensureRumStepsData();

  function isReducedMotion(t) {
    if (t === 0) return true;
    try {
      return typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
    } catch (e) {
      return false;
    }
  }

  // 16:9 WebGL plaka (u, v) -> Ekran (x, y) dönüşümü
  function platePt(u, v, W, H, zoom, fx, fy) {
    const sAsp = W / Math.max(H, 1);
    const tAsp = 16 / 9;
    const sx = sAsp > tAsp ? 1.0 : sAsp / tAsp;
    const sy = sAsp > tAsp ? tAsp / sAsp : 1.0;
    const z = W < H * 1.15 ? 1.0 : Math.max(1.0, zoom || 1.04);
    const focusX = fx == null ? 0.5 : fx;
    const focusY = fy == null ? 0.48 : fy;
    const fOffX = (focusX - 0.5) * (1.0 - 1.0 / z) * 0.85;
    const fOffY = (focusY - 0.5) * (1.0 - 1.0 / z) * 0.85;
    const pX = u - 0.5 - fOffX;
    const pY = 0.5 - v + fOffY;
    return [((pX * z) / sx + 0.5) * W, (1.0 - ((pY * z) / sy + 0.5)) * H];
  }

  function rRect(ctx, x, y, w, h, r) {
    const rr = Math.max(0, Math.min(r, Math.min(w, h) * 0.5));
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.arcTo(x + w, y, x + w, y + h, rr);
    ctx.arcTo(x + w, y + h, x, y + h, rr);
    ctx.arcTo(x, y + h, x, y, rr);
    ctx.arcTo(x, y, x + w, y, rr);
    ctx.closePath();
  }

  // Yumuşak doğal ışık noktası (neon parlama olmadan sıcak müze odağı)
  function softNode(ctx, x, y, r, rgb, a) {
    if (a <= 0.01) return;
    const g = ctx.createRadialGradient(x, y, 0.4, x, y, r * 2.5);
    g.addColorStop(0, `rgba(255,248,230,${Math.min(1, a * 0.95).toFixed(3)})`);
    g.addColorStop(0.42, `rgba(${rgb},${(a * 0.62).toFixed(3)})`);
    g.addColorStop(1, `rgba(${rgb},0)`);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r * 2.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Mat obsidyen müze bilgi kartı (otomatik güvenli bölge sınırlandırmalı: y:[56..H-34], x:[10..W-10])
  function drawMuseumCard(ctx, W, H, x, y, title, sub, opts) {
    const o = opts || {};
    const alpha = o.alpha == null ? 1 : o.alpha;
    if (alpha <= 0.02 || (!title && !sub)) return null;
    const mob = W < 470;
    const fsT = o.fsT || (mob ? 9.5 : 10.8);
    const fsS = o.fsS || (mob ? 8.6 : 9.8);
    const padX = mob ? 8 : 11;
    const padY = mob ? 5.5 : 7;
    const maxW = Math.min(o.maxW || (mob ? W - 22 : Math.min(344, W * 0.64)), W - 20);

    ctx.save();
    ctx.globalAlpha *= alpha;
    ctx.font = `600 ${fsT}px "Instrument Sans", system-ui, sans-serif`;
    const wT = title ? Math.min(maxW - padX * 2, ctx.measureText(title).width) : 0;
    ctx.font = `400 ${fsS}px "Instrument Sans", system-ui, sans-serif`;
    const wS = sub ? Math.min(maxW - padX * 2, ctx.measureText(sub).width) : 0;

    const bw = Math.min(maxW, Math.max(wT, wS) + padX * 2);
    const bh = padY * 2 + (title ? fsT * 1.18 : 0) + (sub ? fsS * 1.24 + (title ? 2.5 : 0) : 0);

    const align = o.align || 'center';
    let bx = align === 'left' ? x : align === 'right' ? x - bw : x - bw * 0.5;
    let by = y - bh * 0.5;

    const safeTop = o.safeTop == null ? 56 : o.safeTop;
    const safeBot = H - (o.safeBot == null ? 34 : o.safeBot);
    bx = Math.max(10, Math.min(W - 10 - bw, bx));
    by = Math.max(safeTop, Math.min(safeBot - bh, by));

    rRect(ctx, bx, by, bw, bh, 8);
    ctx.fillStyle = o.bg || 'rgba(10, 12, 18, 0.93)';
    ctx.fill();
    ctx.lineWidth = 1;
    ctx.strokeStyle = o.border || `rgba(${o.rgb || COL.gold}, 0.38)`;
    ctx.stroke();

    // Üst kenar ince specular çizgi (TASARIM_REHBERI §3)
    ctx.beginPath();
    ctx.moveTo(bx + 7, by + 0.8);
    ctx.lineTo(bx + bw - 7, by + 0.8);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.stroke();

    const tx = bx + padX;
    let ty = by + padY;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    if (title) {
      ctx.font = `600 ${fsT}px "Instrument Sans", system-ui, sans-serif`;
      ctx.fillStyle = o.titleCol || '#EBC983';
      ctx.fillText(title, tx, ty, bw - padX * 2);
      ty += fsT * 1.18 + 2.5;
    }
    if (sub) {
      ctx.font = `400 ${fsS}px "Instrument Sans", system-ui, sans-serif`;
      ctx.fillStyle = o.subCol || 'rgba(244, 241, 234, 0.86)';
      ctx.fillText(sub, tx, ty, bw - padX * 2);
    }
    ctx.restore();
    return { x: bx, y: by, w: bw, h: bh };
  }

  // Koyu konturlu net nokta/harita etiketi
  function drawCrispText(ctx, text, x, y, opts) {
    if (!text) return;
    const o = opts || {};
    ctx.save();
    if (o.alpha != null) ctx.globalAlpha *= o.alpha;
    ctx.font = o.font || `${o.weight || 600} ${o.size || 10.5}px "Instrument Sans", system-ui, sans-serif`;
    ctx.textAlign = o.align || 'center';
    ctx.textBaseline = o.base || 'middle';
    if (o.tabular) {
      try { ctx.fontVariantNumeric = 'tabular-nums'; } catch (e) {}
    }
    ctx.lineJoin = 'round';
    ctx.lineWidth = o.haloWidth || 3.2;
    ctx.strokeStyle = o.halo || 'rgba(7, 9, 14, 0.88)';
    if (o.maxW) ctx.strokeText(text, x, y, o.maxW);
    else ctx.strokeText(text, x, y);
    ctx.fillStyle = o.color || '#F4F1EA';
    if (o.maxW) ctx.fillText(text, x, y, o.maxW);
    else ctx.fillText(text, x, y);
    ctx.restore();
  }

  function drawArabicSeal(ctx, text, x, y, size, color, alpha) {
    if (!text || alpha <= 0.02) return;
    ctx.save();
    ctx.globalAlpha *= alpha;
    ctx.direction = 'rtl';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `400 ${size}px "Amiri Quran", Georgia, serif`;
    ctx.lineWidth = 3;
    ctx.strokeStyle = 'rgba(7, 9, 14, 0.86)';
    ctx.strokeText(text, x, y);
    ctx.fillStyle = color || '#F5DFA8';
    ctx.fillText(text, x, y);
    ctx.restore();
  }

  function quadAt(x0, y0, cx, cy, x1, y1, u) {
    const q = 1 - u;
    return [
      q * q * x0 + 2 * q * u * cx + u * u * x1,
      q * q * y0 + 2 * q * u * cy + u * u * y1
    ];
  }

  function drawQuadArc(ctx, x0, y0, cx, cy, x1, y1, prog, rgb, opts) {
    const o = opts || {};
    const p = cl01(prog);
    if (p <= 0.01) return;
    const steps = 28;
    const maxI = Math.max(1, Math.round(steps * p));
    ctx.save();
    if (o.alpha != null) ctx.globalAlpha *= o.alpha;

    const buildPath = () => {
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      for (let i = 1; i <= maxI; i++) {
        const u = i / steps;
        const [px, py] = quadAt(x0, y0, cx, cy, x1, y1, Math.min(p, u));
        ctx.lineTo(px, py);
      }
    };

    if (!o.noHalo) {
      buildPath();
      ctx.strokeStyle = 'rgba(6, 8, 13, 0.72)';
      ctx.lineWidth = (o.lw || 1.8) + 2.2;
      if (o.dash) ctx.setLineDash(o.dash);
      ctx.stroke();
    }

    buildPath();
    ctx.strokeStyle = `rgba(${rgb}, ${o.strokeA == null ? 0.88 : o.strokeA})`;
    ctx.lineWidth = o.lw || 1.8;
    if (o.dash) ctx.setLineDash(o.dash);
    ctx.stroke();
    ctx.setLineDash([]);

    const [hx, hy] = quadAt(x0, y0, cx, cy, x1, y1, p);
    const [px0, py0] = quadAt(x0, y0, cx, cy, x1, y1, Math.max(0, p - 0.05));
    if (o.arrow !== false && p > 0.12) {
      const ang = Math.atan2(hy - py0, hx - px0);
      const hl = o.headLen || 6.5;
      ctx.beginPath();
      ctx.moveTo(hx, hy);
      ctx.lineTo(hx - Math.cos(ang - 0.46) * hl, hy - Math.sin(ang - 0.46) * hl);
      ctx.moveTo(hx, hy);
      ctx.lineTo(hx - Math.cos(ang + 0.46) * hl, hy - Math.sin(ang + 0.46) * hl);
      ctx.strokeStyle = `rgba(${rgb}, 0.95)`;
      ctx.lineWidth = o.lw || 1.8;
      ctx.stroke();
    }
    if (o.pulseU != null) {
      const [qx, qy] = quadAt(x0, y0, cx, cy, x1, y1, cl01(o.pulseU) * p);
      softNode(ctx, qx, qy, o.pulseR || 2.8, rgb, 0.88);
    }
    ctx.restore();
  }

  function drawPinRing(ctx, x, y, r, rgb, pulse, solid) {
    ctx.save();
    if (pulse > 0) {
      ctx.beginPath();
      ctx.arc(x, y, r + pulse * 10, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(${rgb}, ${((1 - pulse) * 0.55).toFixed(3)})`;
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = solid ? `rgba(${rgb}, 0.92)` : 'rgba(9, 11, 16, 0.88)';
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = `rgba(${rgb}, 0.92)`;
    ctx.stroke();
    if (!solid) {
      ctx.beginPath();
      ctx.arc(x, y, Math.max(1.8, r * 0.42), 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${rgb}, 0.95)`;
      ctx.fill();
    }
    ctx.restore();
  }

  function drawStageSheet(ctx, W, H, alpha, fillAlpha) {
    const mob = W < 470;
    const mx = mob ? 10 : 18;
    const top = 56;
    const bot = H - 34;
    const sw = W - mx * 2;
    const sh = Math.max(120, bot - top);
    ctx.save();
    ctx.globalAlpha *= alpha;
    rRect(ctx, mx, top, sw, sh, 12);
    ctx.fillStyle = `rgba(9, 11, 17, ${(fillAlpha == null ? 0.78 : fillAlpha).toFixed(3)})`;
    ctx.fill();
    ctx.lineWidth = 1;
    ctx.strokeStyle = 'rgba(229, 182, 100, 0.28)';
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(mx + 12, top + 0.8);
    ctx.lineTo(mx + sw - 12, top + 0.8);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.stroke();
    ctx.restore();
    return { x: mx, y: top, w: sw, h: sh, mob };
  }

  // ============================================================================
  // 1. RÛM (Rûm 30:1-6) — 6 Adımlı Stratejik & Jeodezik (-430 m Lut Gölü) Koreografi
  // ============================================================================

  function drawLevantVectorBackdrop(ctx, box, alpha) {
    const { x, y, w, h } = box;
    const pt = (u, v) => [x + u * w, y + v * h];
    ctx.save();
    ctx.globalAlpha *= alpha;

    ctx.strokeStyle = 'rgba(244, 241, 234, 0.055)';
    ctx.lineWidth = 0.8;
    for (let i = 1; i <= 4; i++) {
      const gx = x + (w * i) / 5;
      ctx.beginPath(); ctx.moveTo(gx, y + 6); ctx.lineTo(gx, y + h - 6); ctx.stroke();
    }
    for (let j = 1; j <= 3; j++) {
      const gy = y + (h * j) / 4;
      ctx.beginPath(); ctx.moveTo(x + 6, gy); ctx.lineTo(x + w - 6, gy); ctx.stroke();
    }

    const coast = [
      [0.12, 0.30], [0.19, 0.25], [0.29, 0.22], [0.41, 0.20], [0.51, 0.24],
      [0.46, 0.35], [0.38, 0.38], [0.26, 0.38], [0.20, 0.33],
      [0.47, 0.37], [0.49, 0.48], [0.48, 0.62], [0.45, 0.72],
      [0.34, 0.75], [0.22, 0.73]
    ];
    ctx.beginPath();
    coast.forEach(([u, v], idx) => {
      const [px, py] = pt(u, v);
      if (!idx) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.strokeStyle = 'rgba(216, 188, 132, 0.22)';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    ctx.beginPath();
    const [n0x, n0y] = pt(0.58, 0.24);
    const [n1x, n1y] = pt(0.68, 0.35);
    const [n2x, n2y] = pt(0.80, 0.49);
    ctx.moveTo(n0x, n0y);
    ctx.quadraticCurveTo(n1x, n1y, n2x, n2y);
    ctx.strokeStyle = 'rgba(123, 180, 240, 0.16)';
    ctx.lineWidth = 1.0;
    ctx.stroke();

    ctx.restore();
  }

  function drawDeadSeaCutaway(ctx, box, t, red, isEn) {
    const { x, y, w, h, mob } = box;
    const x0 = x + (mob ? 14 : 24);
    const x1 = x + w - (mob ? 14 : 24);
    const pw = x1 - x0;
    const ySea = y + h * 0.44;
    const yPeak = y + h * 0.21;
    const yRift = y + h * 0.78;
    const yBase = y + h - (mob ? 10 : 12);

    const prof = [
      [0.00, ySea + 4],
      [0.14, ySea],
      [0.24, ySea - (ySea - yPeak) * 0.55],
      [0.34, yPeak + 3],
      [0.41, yPeak + 10],
      [0.50, yRift - 4],
      [0.57, yRift],
      [0.64, yRift - 3],
      [0.74, yPeak],
      [0.88, yPeak + 8],
      [1.00, yPeak + 14]
    ];
    const pxOf = u => x0 + u * pw;

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(pxOf(0), ySea);
    ctx.lineTo(pxOf(0.14), ySea);
    ctx.lineTo(pxOf(0), ySea + 6);
    ctx.closePath();
    ctx.fillStyle = 'rgba(123, 180, 240, 0.24)';
    ctx.fill();

    const rockG = ctx.createLinearGradient(0, yPeak, 0, yBase);
    rockG.addColorStop(0, 'rgba(186, 146, 92, 0.34)');
    rockG.addColorStop(0.55, 'rgba(98, 74, 48, 0.42)');
    rockG.addColorStop(1, 'rgba(20, 18, 16, 0.72)');
    ctx.beginPath();
    ctx.moveTo(pxOf(0), yBase);
    prof.forEach(([u, py]) => ctx.lineTo(pxOf(u), py));
    ctx.lineTo(pxOf(1), yBase);
    ctx.closePath();
    ctx.fillStyle = rockG;
    ctx.fill();

    for (let s = 1; s <= 2; s++) {
      ctx.beginPath();
      prof.forEach(([u, py], i) => {
        const sy = lerp(py, yBase, s * 0.32);
        if (!i) ctx.moveTo(pxOf(u), sy);
        else ctx.lineTo(pxOf(u), sy);
      });
      ctx.strokeStyle = 'rgba(216, 188, 132, 0.14)';
      ctx.lineWidth = 0.9;
      ctx.stroke();
    }

    const wLx = pxOf(0.49), wRx = pxOf(0.65), wY = yRift - 5;
    ctx.beginPath();
    ctx.moveTo(wLx, wY);
    ctx.quadraticCurveTo(pxOf(0.57), yRift + 3, wRx, wY);
    ctx.closePath();
    ctx.fillStyle = 'rgba(114, 203, 189, 0.52)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(126, 224, 238, 0.85)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(wLx, wY);
    ctx.lineTo(wRx, wY);
    ctx.stroke();

    ctx.beginPath();
    prof.forEach(([u, py], i) => {
      if (!i) ctx.moveTo(pxOf(u), py);
      else ctx.lineTo(pxOf(u), py);
    });
    ctx.strokeStyle = 'rgba(235, 201, 131, 0.86)';
    ctx.lineWidth = 1.8;
    ctx.stroke();

    ctx.beginPath();
    ctx.setLineDash([5, 5]);
    ctx.moveTo(x0, ySea);
    ctx.lineTo(x1, ySea);
    ctx.strokeStyle = 'rgba(123, 180, 240, 0.58)';
    ctx.lineWidth = 1.1;
    ctx.stroke();
    ctx.setLineDash([]);

    const dipProg = red ? 1.0 : smooth01(0.32 + 0.68 * (0.5 + 0.5 * Math.sin(t * 1.45)));
    const riftX = pxOf(0.57);
    const curY = lerp(ySea, yRift - 2, dipProg);
    const curMeters = Math.round(lerp(0, -430, dipProg));

    ctx.beginPath();
    ctx.moveTo(riftX, ySea);
    ctx.lineTo(riftX, curY);
    ctx.strokeStyle = 'rgba(235, 201, 131, 0.95)';
    ctx.lineWidth = 1.8;
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(riftX - 6, ySea); ctx.lineTo(riftX + 6, ySea);
    ctx.moveTo(riftX - 7, yRift - 2); ctx.lineTo(riftX + 7, yRift - 2);
    ctx.stroke();
    softNode(ctx, riftX, curY, 3.2, COL.warm, 0.92);

    const fs = mob ? 8.5 : 9.9;
    drawCrispText(ctx, isEn ? 'Med. Sea (0 m)' : 'Akdeniz (0 m)', pxOf(0.02), ySea - 9, {
      align: 'left', size: fs, color: '#9CC8F6'
    });
    drawCrispText(ctx, isEn ? 'Jerusalem (+754 m)' : 'Kudüs (+754 m)', pxOf(0.34), yPeak - 9, {
      align: 'center', size: fs, color: '#F4F1EA'
    });
    drawCrispText(ctx, isEn ? 'Jordan (+820 m)' : 'Ürdün (+820 m)', pxOf(0.82), yPeak - 9, {
      align: 'center', size: fs, color: '#CEC5B6'
    });

    const meterTxt = red ? '-430 m' : `${curMeters} m (-430 m)`;
    drawCrispText(
      ctx,
      isEn ? `DEAD SEA · ${meterTxt} · Lowest Land` : `LUT GÖLÜ · ${meterTxt} · En Alçak Kara`,
      riftX,
      Math.min(yBase - 4, yRift + (mob ? 11 : 13)),
      { align: 'center', size: mob ? 9.1 : 10.5, weight: 700, color: '#EBC983', tabular: true, maxW: pw - 12 }
    );
    ctx.restore();
  }

  function drawRum(ctx, W, H, t, stepF, isEn) {
    ensureRumStepsData();
    ctx.clearRect(0, 0, W, H);
    if (!W || !H) return;
    const red = isReducedMotion(t);
    const mob = W < 470;

    // STEP 0 (1/6): 614 · Kudüs düşer
    const a0 = wStep(stepF, 0);
    if (a0 > 0.01) {
      ctx.save();
      ctx.globalAlpha = a0;
      ctx.fillStyle = 'rgba(7, 9, 14, 0.24)';
      ctx.fillRect(0, 0, W, H);

      const pt = (u, v) => platePt(u, v, W, H, 1.04, 0.50, 0.48);
      const pKon = pt(0.25, 0.30);
      const pKad = pt(0.27, 0.31);
      const pAnt = pt(0.50, 0.32);
      const pSam = pt(0.56, 0.43);
      const pKud = pt(0.57, 0.56);
      const pLut = pt(0.615, 0.65);
      const pTiz = pt(0.76, 0.35);

      const pulse = red ? 0.5 : (t * 0.55) % 1;
      const adv = red ? 1.0 : cl01(0.45 + 0.55 * (0.5 + 0.5 * Math.sin(t * 0.9)));

      drawQuadArc(ctx, pTiz[0], pTiz[1], lerp(pTiz[0], pSam[0], 0.5), pTiz[1] - 18, pSam[0], pSam[1], 1.0, COL.sas, {
        lw: 2.1, pulseU: red ? null : pulse
      });
      drawQuadArc(ctx, pSam[0], pSam[1], pSam[0] - 8, lerp(pSam[1], pKud[1], 0.5), pKud[0], pKud[1], adv, COL.sas, {
        lw: 2.3, pulseU: red ? null : (pulse + 0.35) % 1
      });
      drawQuadArc(ctx, pTiz[0], pTiz[1], pAnt[0] + 18, pAnt[1] - 16, pKad[0], pKad[1], 0.92, COL.sas, {
        lw: 1.4, dash: [4, 5], strokeA: 0.58
      });

      drawPinRing(ctx, pKon[0], pKon[1], 4.8, COL.byz, 0, false);
      drawPinRing(ctx, pTiz[0], pTiz[1], 5.0, COL.sas, red ? 0 : pulse, true);
      drawPinRing(ctx, pSam[0], pSam[1], 3.4, COL.sas, 0, true);
      drawPinRing(ctx, pKud[0], pKud[1], 5.2, COL.ember, red ? 0.35 : (pulse + 0.5) % 1, true);
      drawPinRing(ctx, pLut[0], pLut[1], 3.6, COL.gold, 0, false);

      const fs = mob ? 8.7 : 10.2;
      drawCrispText(ctx, isEn ? 'Byzantium · Constantinople' : 'Bizans · Konstantinopolis', Math.max(76, pKon[0]), Math.max(66, pKon[1] - 13), {
        size: fs, color: '#A8D0FA'
      });
      drawCrispText(ctx, isEn ? 'Sasanians · Ctesiphon' : 'Sâsânî · Tizpon', Math.min(W - 68, pTiz[0]), Math.max(66, pTiz[1] - 13), {
        size: fs, color: '#F3B47E'
      });
      drawCrispText(ctx, isEn ? 'Damascus 613' : 'Şam 613', pSam[0] + 8, pSam[1] - 9, {
        align: 'left', size: fs - 0.6, color: '#F4E4C8'
      });
      drawCrispText(ctx, isEn ? 'Jerusalem 614' : 'Kudüs 614', pKud[0] - 9, pKud[1] - 4, {
        align: 'right', size: fs + 0.4, weight: 700, color: '#FFD19A'
      });
      drawCrispText(ctx, isEn ? 'Dead Sea (-430 m)' : 'Lut Gölü (-430 m)', pLut[0] + 8, Math.min(H - 42, pLut[1] + 4), {
        align: 'left', size: fs - 0.6, color: '#EBC983'
      });

      drawMuseumCard(
        ctx, W, H, W - 14, H - 54,
        isEn ? '613–614 CE · Syria & Jerusalem Fall' : 'MS 613–614 · Suriye ve Kudüs Düşer',
        isEn ? 'Sasanian armies occupy Levant & reach Bosporus' : 'Sâsânî orduları Şam, Kudüs ve Boğaz kıyısında',
        { align: 'right', rgb: COL.sas }
      );
      ctx.restore();
    }

    // STEP 1 (2/6): 614-618 · ayetler iner — Bid' sinîn (3-9 Yıl) + Ednâ el-ard
    const a1 = wStep(stepF, 1);
    if (a1 > 0.01) {
      ctx.save();
      ctx.globalAlpha = a1;
      const box = drawStageSheet(ctx, W, H, 1, 0.80);
      const cx = box.x + box.w * 0.5;

      drawArabicSeal(ctx, 'غُلِبَتِ ٱلرُّومُ ۝ فِىٓ أَدْنَى ٱلْأَرْضِ', cx, box.y + (mob ? 18 : 22), mob ? 14.5 : 18, '#F5DFA8', 1);
      drawCrispText(
        ctx,
        isEn ? 'Ar-Rum 30:2–4 · Dual Prophetic Promise (614–618 CE)' : 'Rûm 30:2–4 · Çifte Gayb Haberi (MS 614–618)',
        cx, box.y + (mob ? 34 : 41),
        { size: mob ? 9.0 : 10.4, color: '#CEC5B6', maxW: box.w - 20 }
      );

      const midY = box.y + box.h * 0.52;
      const arcL = box.x + (mob ? 18 : 28);
      const arcR = box.x + box.w - (mob ? 18 : 28);
      const arcY = box.y + box.h * 0.43;
      const pulse = red ? 0.72 : (t * 0.36) % 1;

      drawQuadArc(ctx, arcL, arcY, cx, box.y + box.h * 0.24, arcR, arcY, 1.0, COL.gold, {
        lw: 2.0, pulseU: pulse
      });
      drawPinRing(ctx, arcL, arcY, 4.0, COL.sas, 0, true);
      drawPinRing(ctx, arcR, arcY, 4.6, COL.gold, red ? 0 : pulse, false);

      drawCrispText(ctx, isEn ? '614–618 Defeat' : '614–618 Yenilgi', arcL, arcY + 12, {
        align: 'left', size: mob ? 8.3 : 9.5, color: '#F3B47E'
      });
      drawCrispText(ctx, isEn ? '622–625 Victory' : '622–625 Zafer', arcR, arcY + 12, {
        align: 'right', size: mob ? 8.3 : 9.5, color: '#EBC983'
      });

      const cellN = 9;
      const barW = Math.min(box.w - (mob ? 28 : 56), 360);
      const barX = cx - barW * 0.5;
      const barY = midY + (mob ? 3 : 7);
      const cw = (barW - (cellN - 1) * 3) / cellN;
      const ch = mob ? 15 : 18;
      const actCell = red ? 6 : 2 + (Math.floor(t * 1.8) % 7);

      for (let i = 0; i < cellN; i++) {
        const inBid = i >= 2;
        const isHi = i === actCell;
        const gx = barX + i * (cw + 3);
        rRect(ctx, gx, barY, cw, ch, 4);
        ctx.fillStyle = isHi
          ? 'rgba(235, 201, 131, 0.34)'
          : inBid ? 'rgba(229, 182, 100, 0.16)' : 'rgba(244, 241, 234, 0.05)';
        ctx.fill();
        ctx.strokeStyle = isHi
          ? 'rgba(245, 223, 168, 0.95)'
          : inBid ? 'rgba(229, 182, 100, 0.52)' : 'rgba(244, 241, 234, 0.16)';
        ctx.lineWidth = isHi ? 1.4 : 0.9;
        ctx.stroke();
        drawCrispText(ctx, String(i + 1), gx + cw * 0.5, barY + ch * 0.5 + 0.5, {
          size: mob ? 8.2 : 9.3,
          weight: inBid ? 700 : 500,
          color: inBid ? '#F5DFA8' : '#8E887E',
          tabular: true,
          haloWidth: 2
        });
      }

      drawCrispText(
        ctx,
        isEn
          ? "Bid' sinin = 3–9 Years (Tirmidhi 3191) · Abu Bakr's 100-camel wager"
          : "Bid' sinîn = 3–9 Yıl (Tirmizî 3191) · Hz. Ebû Bekir'in 100 deve bahsi",
        cx, barY + ch + (mob ? 10 : 12),
        { size: mob ? 8.3 : 9.5, color: '#EBC983', maxW: box.w - 20 }
      );

      const botY = box.y + box.h - (mob ? 20 : 24);
      const rRing = mob ? 9 : 11;
      ctx.beginPath();
      ctx.arc(cx - rRing * 0.55, botY, rRing, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(229, 182, 100, 0.72)';
      ctx.lineWidth = 1.3;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx + rRing * 0.55, botY, rRing, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(114, 203, 189, 0.75)';
      ctx.stroke();
      softNode(ctx, cx, botY, 2.3, COL.warm, 0.9);

      drawCrispText(
        ctx,
        isEn ? '1. Nearest border to Arabia' : "1. Hicaz'a en yakın sınır",
        cx - rRing * 1.9, botY,
        { align: 'right', size: mob ? 8.2 : 9.4, color: '#F4F1EA', maxW: box.w * 0.42 }
      );
      drawCrispText(
        ctx,
        isEn ? '2. Lowest land (-430 m)' : '2. En alçak kara (-430 m)',
        cx + rRing * 1.9, botY,
        { align: 'left', size: mob ? 8.2 : 9.4, color: '#8CE2D6', maxW: box.w * 0.42 }
      );
      ctx.restore();
    }

    // STEP 2 (3/6): 616 · Persler Mısır'da + Ednâ el-ard (-430 m Lut Gölü) Topoğrafik Kesiti
    const a2 = wStep(stepF, 2);
    if (a2 > 0.01) {
      ctx.save();
      ctx.globalAlpha = a2;
      const box = drawStageSheet(ctx, W, H, 1, 0.84);

      const topH = box.h * 0.25;
      const yVec = box.y + topH * 0.58;
      const xKud = box.x + box.w * 0.22;
      const xIsk = box.x + box.w * 0.78;
      drawQuadArc(ctx, xKud, yVec, (xKud + xIsk) * 0.5, yVec - 9, xIsk, yVec, 1.0, COL.sas, {
        lw: 1.9, pulseU: red ? null : (t * 0.5) % 1
      });
      drawPinRing(ctx, xKud, yVec, 3.5, COL.sas, 0, true);
      drawPinRing(ctx, xIsk, yVec, 4.3, COL.ember, red ? 0 : (t * 0.7) % 1, true);

      drawCrispText(ctx, isEn ? '614 Jerusalem' : '614 Kudüs', xKud, yVec + 11, {
        size: mob ? 8.3 : 9.4, color: '#CEC5B6'
      });
      drawCrispText(ctx, isEn ? '616 Alexandria (Egypt)' : '616 İskenderiye (Mısır)', xIsk, yVec + 11, {
        size: mob ? 8.5 : 9.7, weight: 700, color: '#F3B47E'
      });
      drawCrispText(
        ctx,
        isEn ? 'Empire at lowest ebb · Elevation profile of Ednâ el-ard' : 'Tahıl deposu düştü · Ednâ el-ard jeodezik rakım kesiti',
        box.x + box.w * 0.5, box.y + 11,
        { size: mob ? 8.2 : 9.4, color: '#EBC983', maxW: box.w - 20 }
      );

      ctx.beginPath();
      ctx.moveTo(box.x + 14, box.y + topH + 4);
      ctx.lineTo(box.x + box.w - 14, box.y + topH + 4);
      ctx.strokeStyle = 'rgba(229, 182, 100, 0.18)';
      ctx.lineWidth = 1;
      ctx.stroke();

      drawDeadSeaCutaway(ctx, {
        x: box.x,
        y: box.y + topH + 4,
        w: box.w,
        h: box.h - topH - 4,
        mob
      }, t, red, isEn);
      ctx.restore();
    }

    // STEP 3 (4/6): 622 · ilk sefer — Herakleios'un Kilikya / İskenderun (İssos) Çıkarması
    const a3 = wStep(stepF, 3);
    if (a3 > 0.01) {
      ctx.save();
      ctx.globalAlpha = a3;
      const box = drawStageSheet(ctx, W, H, 1, 0.80);
      drawLevantVectorBackdrop(ctx, box, 1);

      const pt = (u, v) => [box.x + u * box.w, box.y + v * box.h];
      const pKon = pt(0.18, 0.30);
      const pEge = pt(0.17, 0.56);
      const pIsk = pt(0.49, 0.40);
      const pSam = pt(0.54, 0.58);
      const pTiz = pt(0.82, 0.48);

      drawQuadArc(ctx, pTiz[0], pTiz[1], (pTiz[0] + pSam[0]) * 0.5, pTiz[1] + 10, pSam[0], pSam[1], 1.0, COL.sas, {
        lw: 1.3, dash: [4, 5], strokeA: 0.25, arrow: false
      });

      const pulse = red ? 0.85 : (t * 0.48) % 1;
      drawQuadArc(ctx, pKon[0], pKon[1], pEge[0], pEge[1] + 12, pIsk[0], pIsk[1], 1.0, COL.byz, {
        lw: 2.4, pulseU: pulse
      });
      drawQuadArc(ctx, pKon[0], pKon[1], pt(0.34, 0.24)[0], pt(0.34, 0.24)[1], pIsk[0], pIsk[1], 1.0, COL.gold, {
        lw: 1.4, dash: [4, 4], strokeA: 0.62
      });

      drawPinRing(ctx, pKon[0], pKon[1], 4.6, COL.byz, 0, true);
      drawPinRing(ctx, pIsk[0], pIsk[1], 5.4, COL.gold, red ? 0.3 : pulse, false);
      drawPinRing(ctx, pTiz[0], pTiz[1], 3.8, COL.sas, 0, false);

      const fs = mob ? 8.7 : 10.1;
      drawCrispText(ctx, isEn ? 'Constantinople' : 'Konstantinopolis', pKon[0] + 6, pKon[1] - 12, {
        align: 'left', size: fs, color: '#A8D0FA'
      });
      drawCrispText(ctx, isEn ? '622 · Cilicia / Iskenderun (Issus)' : '622 · Kilikya / İskenderun (İssos)', pIsk[0], pIsk[1] - 14, {
        size: fs + 0.4, weight: 700, color: '#EBC983'
      });
      drawCrispText(ctx, isEn ? 'Naval landing turns the tide' : 'Denizden çıkarma ile rüzgâr döner', pIsk[0], pIsk[1] + 15, {
        size: fs - 0.6, color: '#F4F1EA'
      });

      drawMuseumCard(
        ctx, W, H, box.x + box.w - 8, box.y + box.h - 22,
        isEn ? '622 CE · 4–8 Yrs After Revelation' : 'MS 622 · İnişten 4–8 Yıl Sonra',
        isEn ? "Inside the 3–9 year (bid' sinin) promise" : "Tam 3–9 yıllık (bid' sinîn) vaadin içinde",
        { align: 'right', rgb: COL.gold }
      );
      ctx.restore();
    }

    // STEP 4 (5/6): 623-624 · ikinci sefer (Ermeni dağları -> Medya) & 624 Bedir Çifte Sevinci
    const a4 = wStep(stepF, 4);
    if (a4 > 0.01) {
      ctx.save();
      ctx.globalAlpha = a4;
      const box = drawStageSheet(ctx, W, H, 1, 0.80);
      drawLevantVectorBackdrop(ctx, box, 0.9);

      const pt = (u, v) => [box.x + u * box.w, box.y + v * box.h];
      const pKon = pt(0.16, 0.28);
      const pIsk = pt(0.45, 0.36);
      const pErm = pt(0.58, 0.22);
      const pMed = pt(0.76, 0.33);
      const pBed = pt(0.58, 0.77);

      // Ermenistan sıradağ silüeti
      const peaks = [[-28, 8], [-19, -7], [-10, 3], [0, -10], [10, 3], [19, -6], [28, 8]];
      ctx.beginPath();
      peaks.forEach(([dx, dy], idx) => {
        if (!idx) ctx.moveTo(pErm[0] + dx, pErm[1] + dy);
        else ctx.lineTo(pErm[0] + dx, pErm[1] + dy);
      });
      ctx.strokeStyle = 'rgba(216, 188, 132, 0.55)';
      ctx.lineWidth = 1.4;
      ctx.stroke();

      const pulse = red ? 0.8 : (t * 0.45) % 1;
      drawQuadArc(ctx, pKon[0], pKon[1], pt(0.36, 0.16)[0], pt(0.36, 0.16)[1], pErm[0], pErm[1], 1.0, COL.byz, {
        lw: 2.0, pulseU: pulse
      });
      drawQuadArc(ctx, pIsk[0], pIsk[1], pt(0.51, 0.29)[0], pt(0.51, 0.29)[1], pErm[0], pErm[1], 1.0, COL.byz, {
        lw: 1.5, dash: [3, 4], strokeA: 0.7
      });
      drawQuadArc(ctx, pErm[0], pErm[1], lerp(pErm[0], pMed[0], 0.55), pErm[1] - 8, pMed[0], pMed[1], 1.0, COL.gold, {
        lw: 2.3, pulseU: (pulse + 0.35) % 1
      });

      // Kuzey (624 Medya) <-> Güney (624 Bedir) Eşzamanlı Çifte Sevinç Rezonans Teli (Rûm 30:4)
      ctx.beginPath();
      ctx.setLineDash([4, 4]);
      ctx.moveTo(pMed[0], pMed[1] + 6);
      ctx.lineTo(pBed[0], pBed[1] - 6);
      ctx.strokeStyle = 'rgba(235, 201, 131, 0.62)';
      ctx.lineWidth = 1.3;
      ctx.stroke();
      ctx.setLineDash([]);
      if (!red) {
        const uSync = (t * 0.6) % 1;
        softNode(ctx, lerp(pMed[0], pBed[0], uSync), lerp(pMed[1], pBed[1], uSync), 2.5, COL.warm, 0.85);
      }

      drawPinRing(ctx, pKon[0], pKon[1], 4.0, COL.byz, 0, true);
      drawPinRing(ctx, pMed[0], pMed[1], 5.0, COL.gold, red ? 0.3 : pulse, false);
      drawPinRing(ctx, pBed[0], pBed[1], 5.2, COL.gold, red ? 0.3 : pulse, true);

      const fs = mob ? 8.5 : 9.9;
      drawCrispText(ctx, isEn ? 'Armenian Mts.' : 'Ermeni Dağları', pErm[0], pErm[1] - 15, {
        size: fs - 0.3, color: '#D8BC84'
      });
      drawCrispText(ctx, isEn ? '623–624 Media (Ganzak)' : '623–624 Medya (Ganzaka)', pMed[0], pMed[1] - 13, {
        align: 'center', size: fs + 0.2, weight: 700, color: '#EBC983'
      });
      drawCrispText(
        ctx,
        isEn ? "624 Badr · 'That day believers will rejoice' (30:4)" : "624 Bedir · 'O gün müminler de sevinecekler' (30:4)",
        box.x + box.w * 0.5, Math.min(box.y + box.h - 11, pBed[1] + 15),
        { size: mob ? 8.6 : 9.8, weight: 700, color: '#F5DFA8', maxW: box.w - 20 }
      );
      ctx.restore();
    }

    // STEP 5 (6/6): 627 · Ninova & Çifte Anlam / Tarihsel Sentez Terazisi
    const a5 = wStep(stepF, 5);
    if (a5 > 0.01) {
      ctx.save();
      ctx.globalAlpha = a5;
      const box = drawStageSheet(ctx, W, H, 1, 0.84);

      // Üst %44: Konstantinopolis -> İssos 622 -> Ermenistan 624 -> Ninova 627 kesin zafer hattı
      const topH = box.h * 0.44;
      const pt = (u, v) => [box.x + u * box.w, box.y + v * topH];
      const pKon = pt(0.14, 0.56);
      const pIss = pt(0.38, 0.68);
      const pErm = pt(0.56, 0.36);
      const pNin = pt(0.80, 0.58);
      const pulse = red ? 0.5 : (t * 0.5) % 1;

      drawQuadArc(ctx, pKon[0], pKon[1], pt(0.26, 0.74)[0], pt(0.26, 0.74)[1], pIss[0], pIss[1], 1.0, COL.byz, { lw: 1.8 });
      drawQuadArc(ctx, pIss[0], pIss[1], pt(0.46, 0.44)[0], pt(0.46, 0.44)[1], pErm[0], pErm[1], 1.0, COL.byz, { lw: 1.8 });
      drawQuadArc(ctx, pErm[0], pErm[1], pt(0.68, 0.38)[0], pt(0.68, 0.38)[1], pNin[0], pNin[1], 1.0, COL.gold, {
        lw: 2.4, pulseU: pulse
      });

      drawPinRing(ctx, pKon[0], pKon[1], 3.8, COL.byz, 0, true);
      drawPinRing(ctx, pIss[0], pIss[1], 3.5, COL.byz, 0, true);
      drawPinRing(ctx, pErm[0], pErm[1], 3.5, COL.gold, 0, true);
      drawPinRing(ctx, pNin[0], pNin[1], 5.6, COL.gold, red ? 0.35 : pulse, false);
      drawPinRing(ctx, pNin[0], pNin[1], 9.5, COL.gold, 0, false);

      const fs = mob ? 8.3 : 9.6;
      drawCrispText(ctx, '622', pIss[0], pIss[1] + 12, { size: fs, color: '#A8D0FA', tabular: true });
      drawCrispText(ctx, '624', pErm[0], pErm[1] - 11, { size: fs, color: '#EBC983', tabular: true });
      drawCrispText(ctx, isEn ? 'Dec 627 · Nineveh' : 'Aralık 627 · Ninova', pNin[0], pNin[1] - 15, {
        size: fs + 0.6, weight: 700, color: '#F5DFA8'
      });
      drawCrispText(ctx, isEn ? 'Final Byzantine Victory' : 'Kesin Bizans Zaferi', pNin[0], pNin[1] + 15, {
        size: fs - 0.5, color: '#CEC5B6'
      });

      // Alt %52: İki sütunlu sentez kartları (Zaman Doğrulaması | Coğrafî Çift Anlam)
      const cardY = box.y + topH + 6;
      const cardH = box.h - topH - 14;
      const gap = mob ? 6 : 10;
      const cw = (box.w - (mob ? 16 : 26) - gap) * 0.5;
      const lx = box.x + (mob ? 8 : 13);
      const rx = lx + cw + gap;

      const panels = [
        {
          x: lx,
          rgb: COL.gold,
          h: isEn ? "1. Timeframe (Bid' sinin)" : "1. Zaman Vaadi (Bid' sinîn)",
          b1: isEn ? '614 Collapse → 3–9 Yrs Promise' : '614 Çöküş → 3–9 Yıl Vadeli Haber',
          b2: isEn ? '622 Counter-attack · 624 Badr · 627 Nineveh' : '622 İlk Sefer · 624 Bedir · 627 Ninova'
        },
        {
          x: rx,
          rgb: COL.teal,
          h: isEn ? '2. Dual Place (Ednâ el-ard)' : '2. Çift Anlam (Ednâ el-ard)',
          b1: isEn ? 'Nearest border land to Arabia' : "Hicaz'a en yakın sınır havzası",
          b2: isEn ? 'Lowest land on Earth (-430 m Dead Sea)' : 'Yeryüzünün en alçak karası (-430 m)'
        }
      ];

      panels.forEach(p => {
        rRect(ctx, p.x, cardY, cw, cardH, 8);
        ctx.fillStyle = 'rgba(15, 18, 26, 0.92)';
        ctx.fill();
        ctx.strokeStyle = `rgba(${p.rgb}, 0.36)`;
        ctx.lineWidth = 1;
        ctx.stroke();

        const tx = p.x + (mob ? 7 : 10);
        const mw = cw - (mob ? 14 : 20);
        drawCrispText(ctx, p.h, tx, cardY + cardH * 0.25, {
          align: 'left', size: mob ? 8.5 : 9.8, weight: 700, color: p.rgb === COL.teal ? '#8CE2D6' : '#EBC983', maxW: mw
        });
        drawCrispText(ctx, p.b1, tx, cardY + cardH * 0.54, {
          align: 'left', size: mob ? 7.9 : 9.0, weight: 500, color: '#F4F1EA', maxW: mw
        });
        drawCrispText(ctx, p.b2, tx, cardY + cardH * 0.80, {
          align: 'left', size: mob ? 7.8 : 8.9, weight: 500, color: '#CEC5B6', maxW: mw
        });
      });

      ctx.restore();
    }
  }

  // ============================================================================
  // 2. HİYEROGLİF (Duhân 44:29 & Kasas 28:38) — 6 Plakaya Piksel Hizalı Koreografi
  // ============================================================================

  // Mısır 'pt' Gök Kubbesi Hiyeroglifi + Düşen Gözyaşı Damlaları
  function drawPtSkyGlyph(ctx, x, y, s, t, red) {
    ctx.save();
    ctx.translate(x, y);
    ctx.strokeStyle = 'rgba(245, 220, 158, 0.94)';
    ctx.fillStyle = 'rgba(235, 201, 131, 0.24)';
    ctx.lineWidth = 1.7;
    // pt gök tavanı (iki ucu aşağı kıvrık yatay kiriş)
    ctx.beginPath();
    ctx.moveTo(-s, -s * 0.42);
    ctx.lineTo(s, -s * 0.42);
    ctx.lineTo(s, s * 0.08);
    ctx.lineTo(s * 0.76, s * 0.08);
    ctx.lineTo(s * 0.76, -s * 0.20);
    ctx.lineTo(-s * 0.76, -s * 0.20);
    ctx.lineTo(-s * 0.76, s * 0.08);
    ctx.lineTo(-s, s * 0.08);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Düşen 3 altın gözyaşı damlası
    [-0.45, 0, 0.45].forEach((ox, k) => {
      const p = red ? 0.55 : (t * 0.7 + k * 0.33) % 1;
      const dx = ox * s;
      const dy = lerp(s * 0.04, s * 0.76, p);
      const r = 2.1;
      ctx.beginPath();
      ctx.moveTo(dx, dy - r * 1.6);
      ctx.quadraticCurveTo(dx + r * 1.2, dy, dx, dy + r);
      ctx.quadraticCurveTo(dx - r * 1.2, dy, dx, dy - r * 1.6);
      ctx.fillStyle = `rgba(245, 220, 158, ${(Math.sin(p * Math.PI) * 0.92).toFixed(3)})`;
      ctx.fill();
    });
    ctx.restore();
  }

  // Mısır 't3' Yer/Toprak Şeridi + Eğilen Ağıt Kamışı Hiyeroglifi
  function drawTaEarthGlyph(ctx, x, y, s, t, red) {
    ctx.save();
    ctx.translate(x, y);
    ctx.strokeStyle = 'rgba(245, 220, 158, 0.94)';
    ctx.fillStyle = 'rgba(235, 201, 131, 0.24)';
    ctx.lineWidth = 1.7;

    // t3 düz alüvyon toprak çubuğu + altta 3 kum tanesi
    rRect(ctx, -s, s * 0.14, s * 2, s * 0.22, 2.5);
    ctx.fill();
    ctx.stroke();
    [-0.52, 0, 0.52].forEach(ox => {
      ctx.beginPath();
      ctx.arc(ox * s, s * 0.56, 1.8, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(245, 220, 158, 0.88)';
      ctx.fill();
    });

    // Üstte rüzgârla/yasla eğilen kamış yaprağı
    const sway = red ? 0 : Math.sin(t * 1.8) * 2.5;
    ctx.beginPath();
    ctx.moveTo(-s * 0.15, s * 0.14);
    ctx.quadraticCurveTo(-s * 0.15, -s * 0.58, s * 0.36 + sway, -s * 0.44);
    ctx.quadraticCurveTo(s * 0.08, -s * 0.20, -s * 0.05, s * 0.14);
    ctx.stroke();
    ctx.restore();
  }

  // Kraliyet Kartuşu İçi 7 Klasik Hiyeroglif (P-T-O-L-M-Y-S)
  function drawCartoucheGlyph(ctx, idx, x, y, s, hi) {
    ctx.save();
    ctx.translate(x, y);
    ctx.strokeStyle = hi ? '#FFF4D2' : 'rgba(235, 201, 131, 0.62)';
    ctx.lineWidth = hi ? 1.8 : 1.25;
    const r = s * 0.44;
    ctx.beginPath();
    switch (idx) {
      case 0: // P (dokuma hasır karesi)
        ctx.rect(-r * 0.65, -r * 0.65, r * 1.3, r * 1.3);
        ctx.moveTo(-r * 0.65, -r * 0.15); ctx.lineTo(r * 0.65, -r * 0.15);
        ctx.moveTo(-r * 0.65, r * 0.25); ctx.lineTo(r * 0.65, r * 0.25);
        break;
      case 1: // T (somun yarım daire)
        ctx.arc(0, r * 0.38, r * 0.72, Math.PI, 0, false);
        ctx.closePath();
        break;
      case 2: // O (kement ilmeği)
        ctx.ellipse(-r * 0.16, -r * 0.05, r * 0.46, r * 0.30, -0.2, 0, Math.PI * 2);
        ctx.moveTo(r * 0.24, 0.02); ctx.lineTo(r * 0.72, r * 0.48);
        ctx.moveTo(r * 0.15, r * 0.14); ctx.lineTo(r * 0.48, r * 0.56);
        break;
      case 3: // L (kaide üstü uzanan arslan glifi — geometrik taş rölyef formu)
        ctx.moveTo(-r * 0.78, r * 0.48); ctx.lineTo(r * 0.78, r * 0.48);
        ctx.lineTo(r * 0.42, r * 0.08); ctx.lineTo(-r * 0.26, r * 0.08);
        ctx.lineTo(-r * 0.44, -r * 0.42); ctx.lineTo(-r * 0.68, -r * 0.22);
        ctx.lineTo(-r * 0.56, r * 0.48);
        break;
      case 4: // M (yamuk kaide kaburgası)
        ctx.moveTo(-r * 0.72, -r * 0.36); ctx.lineTo(r * 0.72, -r * 0.36);
        ctx.lineTo(r * 0.52, r * 0.36); ctx.lineTo(-r * 0.72, r * 0.36);
        ctx.closePath();
        break;
      case 5: // Y (çift kamış yaprağı)
        [-0.28, 0.24].forEach(ox => {
          ctx.moveTo(ox * r, r * 0.72);
          ctx.lineTo(ox * r, -r * 0.58);
          ctx.quadraticCurveTo((ox + 0.34) * r, -r * 0.68, (ox + 0.26) * r, -r * 0.08);
        });
        break;
      default: // S (katlanmış keten asa)
        ctx.moveTo(-r * 0.18, r * 0.74);
        ctx.lineTo(-r * 0.18, -r * 0.42);
        ctx.arc(r * 0.10, -r * 0.42, r * 0.28, Math.PI, 0, false);
        ctx.lineTo(r * 0.38, r * 0.08);
        break;
    }
    ctx.stroke();
    ctx.restore();
  }

  function drawHiyeroglif(ctx, W, H, t, stepF, isEn) {
    ctx.clearRect(0, 0, W, H);
    if (!W || !H) return;
    const red = isReducedMotion(t);
    const mob = W < 470;

    // STEP 0 (1/6): Duhân 44:29 — Sessiz gök ve yer (rozet sol-üst 0.27,0.26)
    const a0 = wStep(stepF, 0);
    if (a0 > 0.01) {
      ctx.save();
      ctx.globalAlpha = a0;
      const pt = (u, v) => platePt(u, v, W, H, 1.04, 0.49, 0.46);

      // Sağ-üst gökte dingin, ağlamayan takımyıldız düğümleri
      const stars = [[0.56, 0.15], [0.64, 0.12], [0.73, 0.16], [0.82, 0.13], [0.88, 0.20]];
      ctx.beginPath();
      stars.forEach(([u, v], i) => {
        const [sx, sy] = pt(u, v);
        if (!i) ctx.moveTo(sx, sy);
        else ctx.lineTo(sx, sy);
      });
      ctx.strokeStyle = 'rgba(244, 241, 234, 0.16)';
      ctx.lineWidth = 0.85;
      ctx.stroke();
      stars.forEach(([u, v], i) => {
        const [sx, sy] = pt(u, v);
        const tw = red ? 0.8 : 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(t * 1.3 + i * 1.1));
        softNode(ctx, sx, sy, 1.7, COL.bone, 0.65 * tw);
      });

      // Taş blok üzerindeki 3 hiyeroglif kuşağında sessiz kehribar referans çizgileri
      [0.35, 0.50, 0.65].forEach(v => {
        const [xL, yBand] = pt(0.26, v);
        const [xR] = pt(0.74, v);
        ctx.beginPath();
        ctx.moveTo(xL, yBand);
        ctx.lineTo(xR, yBand);
        ctx.strokeStyle = 'rgba(229, 182, 100, 0.18)';
        ctx.lineWidth = 1;
        ctx.stroke();
      });

      // Durgun ufuk çizgisi
      const [hx0, hy0] = pt(0.16, 0.80);
      const [hx1] = pt(0.84, 0.80);
      ctx.beginPath();
      ctx.moveTo(hx0, hy0);
      ctx.lineTo(hx1, hy0);
      ctx.strokeStyle = 'rgba(229, 182, 100, 0.34)';
      ctx.lineWidth = 1.1;
      ctx.stroke();

      drawMuseumCard(
        ctx, W, H, W - 14, H - 54,
        isEn ? 'Ad-Dukhan 44:29 · Silent Cosmos' : 'Duhân 44:29 · Sessiz Gök ve Yer',
        isEn ? '"Neither heaven nor earth wept for them"' : '"Gök ve yer onların ardından ağlamadı"',
        { align: 'right', rgb: COL.gold }
      );
      ctx.restore();
    }

    // STEP 1 (2/6): Osiris ağıdı · BM EA 10188 — hiyeroglif-2.webp papirüs üzerinde (rozet sağ-üst 0.73,0.26)
    const a1 = wStep(stepF, 1);
    if (a1 > 0.01) {
      ctx.save();
      ctx.globalAlpha = a1;
      const pt = (u, v) => platePt(u, v, W, H, 1.08, 0.51, 0.46);
      const [pLx, pTy] = pt(0.28, 0.30);
      const [pRx, pBy] = pt(0.72, 0.68);

      // Papirüs orta okuma alanı üzerine koyu-kehribar kontrast penceresi (altın gliflerin cam gibi okunması için)
      rRect(ctx, pLx, Math.max(58, pTy), pRx - pLx, Math.max(70, pBy - Math.max(58, pTy)), 10);
      ctx.fillStyle = 'rgba(14, 12, 9, 0.66)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(229, 182, 100, 0.36)';
      ctx.lineWidth = 1;
      ctx.stroke();

      // Sağdan sola canlı yazılan hiyeratik kamış kalem satırı
      const [wRx, wY] = pt(0.68, 0.36);
      const [wLx] = pt(0.32, 0.36);
      const wProg = red ? 1.0 : 0.25 + 0.75 * ((t * 0.38) % 1);
      const strokes = 16;
      ctx.beginPath();
      let nibX = wRx;
      for (let k = 0; k < Math.floor(strokes * wProg); k++) {
        const sx = lerp(wRx, wLx, k / strokes);
        const nx = lerp(wRx, wLx, (k + 0.75) / strokes);
        ctx.moveTo(sx, wY - 2.5);
        ctx.quadraticCurveTo((sx + nx) * 0.5, wY + (k % 2 ? 4.5 : -4.5), nx, wY + 1);
        nibX = nx;
      }
      ctx.strokeStyle = 'rgba(245, 220, 158, 0.72)';
      ctx.lineWidth = 1.4;
      ctx.stroke();
      if (!red) softNode(ctx, nibX, wY, 2.6, COL.warm, 0.85);

      // Sol madalyon: pt Gök Kubbesi + Gözyaşları | Sağ madalyon: t3 Yer + Eğilen Kamış
      const [gSkyX, gSkyY] = pt(0.41, 0.49);
      const [gEarX, gEarY] = pt(0.59, 0.49);
      const gSize = mob ? 14 : 18;
      drawPtSkyGlyph(ctx, gSkyX, gSkyY, gSize, t, red);
      drawTaEarthGlyph(ctx, gEarX, gEarY, gSize, t, red);

      drawCrispText(ctx, isEn ? 'pt · Sky weeps (+)' : 'pt · Gök ağlar (+)', gSkyX, gSkyY + gSize + 10, {
        size: mob ? 8.4 : 9.6, color: '#F5DFA8'
      });
      drawCrispText(ctx, isEn ? 't3 · Earth weeps (+)' : 't3 · Yer ağlar (+)', gEarX, gEarY + gSize + 10, {
        size: mob ? 8.4 : 9.6, color: '#F5DFA8'
      });

      drawMuseumCard(
        ctx, W, H, W * 0.46, H - 54,
        isEn ? 'Papyrus BM EA 10188 (~305 BCE)  ↔  Ad-Dukhan 44:29' : 'Papirüs BM EA 10188 (~MÖ 305)  ↔  Duhân 44:29',
        isEn ? '"Heaven & earth weep for you (+)"  vs  "Wept not for them (−)"' : '"Gök ve yer senin için ağlar (+)"  ↔  "Onlara ağlamadı (−)"',
        { align: 'center', rgb: COL.gold }
      );
      ctx.restore();
    }

    // STEP 2 (3/6): Unutuluş · MS 394 Philae -> 14 Asır (hiyeroglif-3.webp, rozet sol-alt 0.27,0.74)
    const a2 = wStep(stepF, 2);
    if (a2 > 0.01) {
      ctx.save();
      ctx.globalAlpha = a2;
      const pt = (u, v) => platePt(u, v, W, H, 1.10, 0.49, 0.52);

      // Yükselen kumul dalgası yüksekliği (0..1)
      const bury = red ? 0.68 : 0.35 + 0.55 * (0.5 + 0.5 * Math.sin(t * 0.75));

      // Sütunlar ve eğik dikilitaş üzerinde kumla örtülüp silikleşen oyma glifler
      const glyphCols = [[0.30, 0.42], [0.39, 0.45], [0.49, 0.40], [0.61, 0.44]];
      glyphCols.forEach(([u, v], idx) => {
        const [gx, gy] = pt(u, v);
        const fade = Math.max(0.08, 1 - bury * 0.92);
        ctx.save();
        ctx.globalAlpha *= fade;
        drawCartoucheGlyph(ctx, idx, gx, gy, mob ? 14 : 17, false);
        drawCartoucheGlyph(ctx, (idx + 3) % 7, gx, gy + 16, mob ? 13 : 16, false);
        ctx.restore();
      });

      // 60 savrulan çöl kumu parçacığı
      for (let i = 0; i < 60; i++) {
        const [u0, v0, sp, ph] = SEEDS[i];
        const px = red ? u0 * W : ((u0 * W + t * (58 + sp * 52)) % (W + 24)) - 12;
        const py = H * (0.20 + v0 * 0.66) + Math.sin((red ? 1 : t * 2.4) + ph) * 5;
        ctx.beginPath();
        ctx.arc(px, py, 0.9 + sp * 1.25, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${COL.sand}, ${(0.26 + sp * 0.44).toFixed(3)})`;
        ctx.fill();
      }

      // Yükselen yarı-saydam çöl kumulu örtüsü
      const yDune = H * lerp(0.70, 0.50, bury);
      const dg = ctx.createLinearGradient(0, yDune - 14, 0, H);
      dg.addColorStop(0, `rgba(${COL.sand}, 0)`);
      dg.addColorStop(0.45, 'rgba(172, 134, 82, 0.28)');
      dg.addColorStop(1, 'rgba(16, 13, 10, 0.52)');
      ctx.fillStyle = dg;
      ctx.beginPath();
      ctx.moveTo(0, H);
      for (let x = 0; x <= W; x += 18) {
        const wy = yDune + Math.sin(x * 0.013 + (red ? 0.5 : t * 1.0)) * 9;
        ctx.lineTo(x, wy);
      }
      ctx.lineTo(W, H);
      ctx.closePath();
      ctx.fill();

      // Sağ-üst güvenli köşede kronoloji sayacı (sol-alt rozetten tamamen uzak)
      drawMuseumCard(
        ctx, W, H, W - 14, 78,
        isEn ? '394 CE (Philae) → 1822 · ~1,400 Years Lost' : 'MS 394 (Philae) → 1822 · ~1.400 Yıl Unutuluş',
        isEn ? 'Living readers in the 7th century: 0' : "7. yüzyılda dünyada okuyabilen: 0 kişi",
        { align: 'right', rgb: COL.sand }
      );
      ctx.restore();
    }

    // STEP 3 (4/6): Rosetta, 1799 — hiyeroglif-4.webp 3 Kuşak Analizi (rozet sağ-alt 0.73,0.74)
    const a3 = wStep(stepF, 3);
    if (a3 > 0.01) {
      ctx.save();
      ctx.globalAlpha = a3;
      const pt = (u, v) => platePt(u, v, W, H, 1.08, 0.51, 0.50);
      const actBand = red ? -1 : Math.floor(t * 0.85) % 3;

      const bands = [
        { v0: 0.16, v1: 0.35, vm: 0.255, tr: '1. Hiyeroglif (14 satır)', en: '1. Hieroglyphic (14 lines)' },
        { v0: 0.39, v1: 0.59, vm: 0.490, tr: '2. Demotik (32 satır)', en: '2. Demotic (32 lines)' },
        { v0: 0.63, v1: 0.85, vm: 0.730, tr: '3. Antik Yunanca (54 satır)', en: '3. Ancient Greek (54 lines)' }
      ];

      bands.forEach((b, idx) => {
        const hi = actBand < 0 || actBand === idx;
        const [xL, y0] = pt(0.32, b.v0);
        const [, y1] = pt(0.32, b.v1);
        const [xR, ym] = pt(0.67, b.vm);
        const col = hi ? `rgba(${COL.warm}, 0.88)` : `rgba(${COL.gold}, 0.36)`;

        // Sol ve sağ arkeolojik köşeli parantezler
        ctx.strokeStyle = col;
        ctx.lineWidth = hi ? 1.8 : 1.1;
        ctx.beginPath();
        ctx.moveTo(xL + 7, y0); ctx.lineTo(xL, y0); ctx.lineTo(xL, y1); ctx.lineTo(xL + 7, y1);
        ctx.moveTo(xR - 7, y0); ctx.lineTo(xR, y0); ctx.lineTo(xR, y1); ctx.lineTo(xR - 7, y1);
        ctx.stroke();

        if (hi) {
          ctx.fillStyle = 'rgba(229, 182, 100, 0.08)';
          ctx.fillRect(xL, y0, xR - xL, y1 - y0);
        }

        // Tüm kuşak etiketleri taşın SOLUNDA (sağ-alt .dio-badge ile sıfır çakışma)
        const lblX = Math.max(12, xL - 8);
        drawCrispText(ctx, isEn ? b.en : b.tr, lblX, Math.max(64, Math.min(H - 42, ym)), {
          align: 'right',
          size: mob ? 8.3 : 9.8,
          weight: hi ? 700 : 600,
          color: hi ? '#F5DFA8' : '#CEC5B6',
          maxW: Math.max(68, lblX - 8)
        });
      });

      // Sağ kenarda Antik Yunanca'dan (kuşak 2) Demotik ve Hiyeroglif'e yükselen altın çeviri anahtarı yayları
      const [rxG, ryG] = pt(0.675, 0.68);
      const [rxD, ryD] = pt(0.675, 0.49);
      const [rxH, ryH] = pt(0.675, 0.255);
      const pulse = red ? 0.7 : (t * 0.55) % 1;
      drawQuadArc(ctx, rxG, ryG, rxG + (mob ? 18 : 28), (ryG + ryD) * 0.5, rxD, ryD, 1.0, COL.gold, {
        lw: 1.5, pulseU: pulse
      });
      drawQuadArc(ctx, rxG, ryG, rxG + (mob ? 28 : 44), (ryG + ryH) * 0.5, rxH, ryH, 1.0, COL.warm, {
        lw: 1.7, pulseU: (pulse + 0.4) % 1
      });
      ctx.restore();
    }

    // STEP 4 (5/6): Champollion, 1822 — Kraliyet Kartuşu Fonetik Çözümü (hiyeroglif-5.webp, rozet sol-üst 0.27,0.26)
    const a4 = wStep(stepF, 4);
    if (a4 > 0.01) {
      ctx.save();
      ctx.globalAlpha = a4;
      const pt = (u, v) => platePt(u, v, W, H, 1.04, 0.49, 0.46);
      const [lampX, lampY] = pt(0.72, 0.24);
      const [lensX, lensY] = pt(0.465, 0.46);

      // Gaz lambası sıcak titreme halesi + büyüteç optik halkası
      const flick = red ? 0.85 : 0.72 + 0.28 * Math.sin(t * 5.2) * Math.cos(t * 3.1);
      softNode(ctx, lampX, lampY, 13, COL.warm, 0.34 * flick);
      ctx.beginPath();
      ctx.arc(lensX, lensY, mob ? 18 : 24, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(235, 201, 131, 0.62)';
      ctx.lineWidth = 1.4;
      ctx.stroke();

      // Alt-orta güvenli bölgede büyük, net Kraliyet Kartuşu (P-T-O-L-M-Y-S) paneli
      const cw = Math.min(W - 24, mob ? 292 : 368);
      const ch = mob ? 68 : 78;
      const cx = W * 0.52;
      const cy = Math.min(H - 38 - ch * 0.5, Math.max(lensY + 52, H * 0.75));
      const bx = Math.max(12, Math.min(W - 12 - cw, cx - cw * 0.5));
      const by = cy - ch * 0.5;

      // Büyüteçten kartuşa inen optik projeksiyon kılavuzları
      ctx.beginPath();
      ctx.setLineDash([3, 4]);
      ctx.moveTo(lensX - 12, lensY + 14); ctx.lineTo(bx + 26, by);
      ctx.moveTo(lensX + 12, lensY + 14); ctx.lineTo(bx + cw - 26, by);
      ctx.strokeStyle = 'rgba(229, 182, 100, 0.34)';
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.setLineDash([]);

      // Mat obsidyen kartuş zemini
      rRect(ctx, bx, by, cw, ch, 12);
      ctx.fillStyle = 'rgba(10, 12, 18, 0.93)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(229, 182, 100, 0.42)';
      ctx.lineWidth = 1;
      ctx.stroke();

      // Çift çizgili Mısır shen-halkalı kraliyet kartuşu çerçevesi
      const padIn = mob ? 16 : 22;
      const kx = bx + padIn;
      const ky = by + 7;
      const kw = cw - padIn * 2 - 10;
      const kh = mob ? 34 : 38;
      rRect(ctx, kx, ky, kw, kh, kh * 0.5);
      ctx.strokeStyle = 'rgba(235, 201, 131, 0.88)';
      ctx.lineWidth = 1.8;
      ctx.stroke();
      rRect(ctx, kx + 3, ky + 3, kw - 6, kh - 6, (kh - 6) * 0.5);
      ctx.strokeStyle = 'rgba(235, 201, 131, 0.35)';
      ctx.lineWidth = 0.9;
      ctx.stroke();
      // Sağ shen düğüm çubuğu
      ctx.beginPath();
      ctx.moveTo(kx + kw + 5, ky + 2);
      ctx.lineTo(kx + kw + 5, ky + kh - 2);
      ctx.strokeStyle = 'rgba(235, 201, 131, 0.92)';
      ctx.lineWidth = 2.4;
      ctx.stroke();

      const letters = ['P', 'T', 'O', 'L', 'M', 'Y', 'S'];
      const actIdx = red ? -1 : Math.floor(t * 2.0) % 7;
      for (let g = 0; g < 7; g++) {
        const gx = kx + 20 + (g * (kw - 40)) / 6;
        const gy = ky + kh * 0.5;
        const hi = actIdx < 0 || g === actIdx;
        drawCartoucheGlyph(ctx, g, gx, gy, mob ? 16 : 19, hi);
        if (g === actIdx) softNode(ctx, gx, gy, 3.5, COL.warm, 0.45);
        drawCrispText(ctx, letters[g], gx, ky + kh + (mob ? 9 : 11), {
          size: mob ? 8.6 : 9.8,
          weight: 700,
          color: hi ? '#FFF0C2' : '#C8B898',
          haloWidth: 2
        });
      }

      drawCrispText(
        ctx,
        isEn ? '27 Sept 1822 · Phonetic Cartouche Key Unlocked' : '27 Eylül 1822 · Fonetik Kartuş Anahtarı Çözüldü',
        bx + cw * 0.5, by + ch - (mob ? 6 : 7),
        { size: mob ? 8.0 : 9.0, color: '#EBC983', maxW: cw - 16 }
      );
      ctx.restore();
    }

    // STEP 5 (6/6): Hâmân · Kasas 28:38 — Taş & Pişmiş Tuğla Kesiti (hiyeroglif-6.webp, rozet sağ-üst 0.73,0.26)
    const a5 = wStep(stepF, 5);
    if (a5 > 0.01) {
      ctx.save();
      ctx.globalAlpha = a5;
      const pt = (u, v) => platePt(u, v, W, H, 1.08, 0.51, 0.46);

      // Kesitteki açıkta kalan pişmiş tuğla örgü katmanları üzerinde sıcak fırın/tuğla vurgusu
      const brickZones = [[0.345, 0.52], [0.53, 0.73], [0.73, 0.57]];
      const pulse = red ? 0.65 : 0.5 + 0.5 * Math.sin(t * 2.0);
      brickZones.forEach(([u, v]) => {
        const [bx, by] = pt(u, v);
        softNode(ctx, bx, by, mob ? 9 : 12, COL.ember, 0.28 + 0.20 * pulse);
        drawPinRing(ctx, bx, by, 3.8, COL.ember, 0, false);
      });

      // Mimari şakul (çekül) ve yükseklik kılavuzları (sol pilon & orta sütun)
      [[0.23, 0.21, 0.74], [0.425, 0.31, 0.69]].forEach(([u, vTop, vBot], k) => {
        const [px, y0] = pt(u, vTop);
        const [, y1] = pt(u, vBot);
        ctx.beginPath();
        ctx.setLineDash([4, 5]);
        ctx.moveTo(px, Math.max(58, y0));
        ctx.lineTo(px, Math.min(H - 40, y1));
        ctx.strokeStyle = 'rgba(229, 182, 100, 0.52)';
        ctx.lineWidth = 1.15;
        ctx.stroke();
        ctx.setLineDash([]);

        // Şakul ağırlığı (pirinç çekül)
        const bobY = Math.min(H - 44, y1);
        ctx.beginPath();
        ctx.moveTo(px - 4, bobY - 5);
        ctx.lineTo(px + 4, bobY - 5);
        ctx.lineTo(px, bobY + 3);
        ctx.closePath();
        ctx.fillStyle = '#EBC983';
        ctx.fill();

        if (!red) {
          const scanU = (t * 0.34 + k * 0.4) % 1;
          softNode(ctx, px, lerp(Math.min(H - 44, y1), Math.max(58, y0), scanU), 2.4, COL.warm, 0.78);
        }
      });

      drawMuseumCard(
        ctx, W, H, 14, H - 54,
        isEn ? "Haman · Al-Qasas 28:38 ('Fire upon clay / lofty tower')" : "Hâmân · Kasas 28:38 ('Çamur üzerine ateş yak / kule yap')",
        isEn ? 'Named 6× in Qur’an · Royal brick-kiln & quarry context' : "Kur'an'da 6 ayette anılır · Pişmiş tuğla ve inşaat başkanı bağlamı",
        { align: 'left', rgb: COL.ember }
      );
      ctx.restore();
    }
  }

  // ============================================================================
  // 3. FİRAVUN (Yûnus 10:90-92) — Sıfır İnsan Silüetli 6 Adımlı Arkeoloji & Adlî Tıp
  // ============================================================================

  // Silüetsiz Kraliyet Keten/Lahit Mahfaza Sembolü (Adım 1 kıyı sahanlığı için)
  function drawRoyalCasketEmblem(ctx, x, y, s) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(-0.14);
    // Altın koruma halkası
    ctx.beginPath();
    ctx.ellipse(0, 0, s * 1.45, s * 0.72, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(229, 182, 100, 0.14)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(235, 201, 131, 0.78)';
    ctx.lineWidth = 1.3;
    ctx.stroke();

    // Dikdörtgen pahlı sedir/keten lahit sandukası (kesinlikle insan formu içermez)
    rRect(ctx, -s * 0.88, -s * 0.30, s * 1.76, s * 0.60, 4);
    ctx.fillStyle = 'rgba(24, 20, 14, 0.90)';
    ctx.fill();
    ctx.strokeStyle = '#F5DFA8';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Keten sargı şeritleri
    for (let i = -2; i <= 2; i++) {
      const lx = i * s * 0.28;
      ctx.beginPath();
      ctx.moveTo(lx, -s * 0.28);
      ctx.lineTo(lx + 2, s * 0.28);
      ctx.strokeStyle = 'rgba(235, 201, 131, 0.55)';
      ctx.lineWidth = 1;
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawSaltCrystal(ctx, x, y, r, rot) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.strokeStyle = 'rgba(245, 242, 232, 0.90)';
    ctx.fillStyle = 'rgba(126, 224, 238, 0.20)';
    ctx.lineWidth = 1.15;
    ctx.beginPath();
    ctx.rect(-r, -r, r * 2, r * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-r, -r); ctx.lineTo(r, r);
    ctx.moveTo(r, -r); ctx.lineTo(-r, r);
    ctx.strokeStyle = 'rgba(235, 201, 131, 0.55)';
    ctx.lineWidth = 0.7;
    ctx.stroke();
    ctx.restore();
  }

  function drawFiravun(ctx, W, H, t, stepF, isEn) {
    ctx.clearRect(0, 0, W, H);
    if (!W || !H) return;
    const red = isReducedMotion(t);
    const mob = W < 470;

    // STEP 0 (1/6): Deniz kapanır · Yûnus 10:90 (firavun.webp, rozet sol-üst 0.27,0.26)
    const a0 = wStep(stepF, 0);
    if (a0 > 0.01) {
      ctx.save();
      ctx.globalAlpha = a0;
      const pt = (u, v) => platePt(u, v, W, H, 1.04, 0.49, 0.46);
      const [cX, cY] = pt(0.36, 0.55);

      // İki yandan merkeze kapanan Kızıldeniz su duvarı vektörleri
      const pWave = red ? 0.85 : 0.45 + 0.55 * ((t * 0.55) % 1);
      const leftStarts = [[0.14, 0.44], [0.16, 0.56], [0.20, 0.66]];
      const rightStarts = [[0.56, 0.46], [0.54, 0.58], [0.49, 0.68]];
      leftStarts.forEach(([u, v], k) => {
        const [sx, sy] = pt(u, v);
        drawQuadArc(ctx, sx, sy, lerp(sx, cX, 0.5), sy - 22, cX - 6, cY + (k - 1) * 10, pWave, COL.teal, {
          lw: 2.0, pulseU: red ? null : (t * 0.7 + k * 0.3) % 1
        });
      });
      rightStarts.forEach(([u, v], k) => {
        const [sx, sy] = pt(u, v);
        drawQuadArc(ctx, sx, sy, lerp(sx, cX, 0.5), sy - 22, cX + 6, cY + (k - 1) * 10, pWave, COL.xray, {
          lw: 2.0, pulseU: red ? null : (t * 0.7 + k * 0.3 + 0.15) % 1
        });
      });

      // Kırılan köpük parçacıkları
      for (let i = 0; i < 24; i++) {
        const [u0, v0, sp] = SEEDS[i];
        const p = red ? u0 : (t * (0.45 + sp * 0.3) + u0) % 1;
        const sd = i % 2 ? 1 : -1;
        const [sx, sy] = pt(0.36 + sd * 0.20 * (1 - p), 0.44 + v0 * 0.24);
        softNode(ctx, sx, sy - Math.sin(p * Math.PI) * 14, 1.9, COL.bone, (1 - p * 0.35) * 0.75);
      }

      drawMuseumCard(
        ctx, W, H, W - 14, H - 54,
        isEn ? 'Yunus 10:90–91 · The Red Sea Closes' : 'Yûnus 10:90–91 · Kızıldeniz Kapanır',
        isEn ? 'Drowning in the surge; last-moment plea comes too late' : 'Kapanan dalgalar ve son andaki geç kalmış iman sözü',
        { align: 'right', rgb: COL.teal }
      );
      ctx.restore();
    }

    // STEP 1 (2/6): Bedenin akıbeti · nüneccîke bi-bedenike (firavun-2.webp, rozet sağ-üst 0.73,0.26)
    const a1 = wStep(stepF, 1);
    if (a1 > 0.01) {
      ctx.save();
      ctx.globalAlpha = a1;
      const pt = (u, v) => platePt(u, v, W, H, 1.08, 0.51, 0.46);
      const [seaX, seaY] = pt(0.25, 0.56);
      const [shX, shY] = pt(0.62, 0.58);
      const pulse = red ? 0.65 : (t * 0.42) % 1;

      // Sola çekilen dip akıntıları
      const [d0x, d0y] = pt(0.42, 0.64);
      const [d1x, d1y] = pt(0.18, 0.68);
      drawQuadArc(ctx, d0x, d0y, (d0x + d1x) * 0.5, d0y + 10, d1x, d1y, 1.0, COL.byz, {
        lw: 1.3, dash: [4, 5], strokeA: 0.45
      });

      // Kıyı sahanlığına taşıyan 3 altın kurtarma/kaldırma akıntısı
      [-12, 0, 12].forEach((dy, k) => {
        drawQuadArc(
          ctx,
          seaX, seaY + dy,
          lerp(seaX, shX, 0.48), seaY + dy - 18,
          shX - 18, shY + dy * 0.45,
          1.0, COL.gold,
          { lw: k === 1 ? 2.2 : 1.5, pulseU: red ? null : (pulse + k * 0.28) % 1 }
        );
      });

      // Kıyı sekisinde korunan silüetsiz kraliyet keten/lahit mührü (önce dış hale, üstte sanduka)
      if (!red) {
        ctx.beginPath();
        ctx.arc(shX, shY, (mob ? 18 : 22) + pulse * 10, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(${COL.gold}, ${((1 - pulse) * 0.55).toFixed(3)})`;
        ctx.lineWidth = 1.2;
        ctx.stroke();
      }
      drawRoyalCasketEmblem(ctx, shX, shY, mob ? 15 : 18);

      drawMuseumCard(
        ctx, W, H, 14, H - 54,
        isEn ? "Yunus 10:92 · 'Today We Will Save You in Body'" : "Yûnus 10:92 · 'Bugün Senin Bedenini Kurtaracağız'",
        isEn ? 'Cast safely ashore as a sign (nunejjika bi-badanika)' : 'Senden sonrakilere ibret olması için kıyıya çıkarılan beden',
        { align: 'left', rgb: COL.gold }
      );
      ctx.restore();
    }

    // STEP 2 (3/6): 1881 · Kraliyet mumyaları & Metin Karşılaştırması (firavun-3.webp, rozet sol-alt 0.27,0.74)
    const a2 = wStep(stepF, 2);
    if (a2 > 0.01) {
      ctx.save();
      ctx.globalAlpha = a2;
      const pt = (u, v) => platePt(u, v, W, H, 1.10, 0.49, 0.52);

      // firavun-3.webp dağ kesitindeki gerçek merdiven ve şaft rotası
      const shaft = [
        pt(0.285, 0.49), // Mezar girişi
        pt(0.400, 0.62), // 1. merdiven dibi
        pt(0.520, 0.63), // Meşaleli galeri
        pt(0.520, 0.68), // Dikey kuyu geçişi
        pt(0.580, 0.78), // 2. merdiven dibi
        pt(0.630, 0.79)  // Gizli lahit odası
      ];

      ctx.beginPath();
      shaft.forEach(([sx, sy], i) => {
        if (!i) ctx.moveTo(sx, sy);
        else ctx.lineTo(sx, sy);
      });
      ctx.strokeStyle = 'rgba(7, 9, 14, 0.78)';
      ctx.lineWidth = 4.2;
      ctx.stroke();
      ctx.strokeStyle = 'rgba(235, 201, 131, 0.90)';
      ctx.lineWidth = 2.0;
      ctx.stroke();

      // Şaft boyunca inen canlı keşif feneri darbesi
      if (!red) {
        const uTot = ((t * 0.42) % 1) * (shaft.length - 1);
        const seg = Math.min(shaft.length - 2, Math.floor(uTot));
        const f = uTot - seg;
        const fx = lerp(shaft[seg][0], shaft[seg + 1][0], f);
        const fy = lerp(shaft[seg][1], shaft[seg + 1][1], f);
        softNode(ctx, fx, fy, 3.6, COL.warm, 0.95);
      }

      const [chX, chY] = shaft[shaft.length - 1];
      drawPinRing(ctx, shaft[0][0], shaft[0][1], 3.5, COL.gold, 0, true);
      drawPinRing(ctx, chX, chY, 5.2, COL.gold, red ? 0.35 : (t * 0.6) % 1, false);
      drawCrispText(ctx, isEn ? '1881 DB320 · 1898 KV35' : '1881 DB320 · 1898 KV35', chX + 8, Math.min(H - 40, chY), {
        align: 'left', size: mob ? 8.4 : 9.6, weight: 700, color: '#F5DFA8'
      });

      // Sağ-üst güvenli bölgede 12 Asırlık Metin Karşılaştırma Kartı (sol-alt rozetten uzak)
      const cw = Math.min(W - 24, mob ? 256 : 316);
      const ch = mob ? 56 : 64;
      const bx = W - 12 - cw;
      const by = 60;
      rRect(ctx, bx, by, cw, ch, 9);
      ctx.fillStyle = 'rgba(10, 12, 18, 0.93)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(229, 182, 100, 0.38)';
      ctx.lineWidth = 1;
      ctx.stroke();

      drawCrispText(
        ctx,
        isEn ? 'Exodus 14: Drowning only — silent on body' : 'Tevrat (Çıkış 14): Yalnız boğulma — beden kaydı yok',
        bx + 10, by + ch * 0.30,
        { align: 'left', size: mob ? 8.0 : 9.1, color: '#A6A096', maxW: cw - 20 }
      );
      drawCrispText(
        ctx,
        isEn ? "Qur'an 10:92 (7th c.): Body saved (~1,250 yrs before 1881)" : "Kur'an 10:92 (7. yy): Beden korundu (1881'den ~1250 yıl önce)",
        bx + 10, by + ch * 0.70,
        { align: 'left', size: mob ? 8.2 : 9.3, weight: 700, color: '#EBC983', maxW: cw - 20 }
      );
      ctx.restore();
    }

    // STEP 3 (4/6): 1898 · Merneptah · KV35 (firavun-4.webp sedir tabut, rozet sağ-alt 0.73,0.74)
    const a3 = wStep(stepF, 3);
    if (a3 > 0.01) {
      ctx.save();
      ctx.globalAlpha = a3;
      const pt = (u, v) => platePt(u, v, W, H, 1.08, 0.51, 0.50);
      const [sLx, sY] = pt(0.28, 0.335);
      const [sRx] = pt(0.74, 0.335);

      // Tabutun üst kapak açıklığı boyunca arkeolojik inceleme çerçevesi ve gezen odak
      rRect(ctx, sLx, sY - 12, sRx - sLx, 24, 6);
      ctx.strokeStyle = 'rgba(235, 201, 131, 0.65)';
      ctx.lineWidth = 1.4;
      ctx.stroke();

      const scanU = red ? 0.5 : 0.5 + 0.42 * Math.sin(t * 1.15);
      const spotX = lerp(sLx, sRx, scanU);
      softNode(ctx, spotX, sY, 14, COL.warm, 0.36);
      drawPinRing(ctx, spotX, sY, 4.2, COL.gold, 0, false);

      drawCrispText(
        ctx,
        isEn ? 'Preserved Royal Linen Wrappings (KV35 Cache)' : 'Korunmuş Kraliyet Keten Sargıları (KV35 Zulası)',
        (sLx + sRx) * 0.5, sY + 22,
        { size: mob ? 8.5 : 9.8, color: '#F5DFA8' }
      );

      // Sol-üst güvenli köşede kart (sağ-alt rozetten uzak)
      drawMuseumCard(
        ctx, W, H, 14, 78,
        isEn ? '1898 · Valley of the Kings (KV35)' : '1898 · Krallar Vadisi (KV35 Keşfi)',
        isEn ? 'Victor Loret discovers Merneptah → moved to Cairo' : "Victor Loret Merneptah mumyasını buldu → Kahire'ye taşındı",
        { align: 'left', rgb: COL.gold }
      );
      ctx.restore();
    }

    // STEP 4 (5/6): 1907 · Elliot Smith Sargı Açılışı & Tuz Kristalleri (firavun-5.webp, rozet sol-üst 0.27,0.26)
    const a4 = wStep(stepF, 4);
    if (a4 > 0.01) {
      ctx.save();
      ctx.globalAlpha = a4;
      const pt = (u, v) => platePt(u, v, W, H, 1.04, 0.49, 0.46);
      const [lin1X, lin1Y] = pt(0.42, 0.47);
      const [lin2X, lin2Y] = pt(0.52, 0.56);
      const [lensX, lensY] = pt(0.46, 0.67);
      const [lampX, lampY] = pt(0.63, 0.25);

      softNode(ctx, lampX, lampY, 16, COL.warm, 0.28);

      // Keten sargılardan büyüteç merceğine ince analiz yayları
      const pulse = red ? 0.6 : (t * 0.55) % 1;
      drawQuadArc(ctx, lin1X, lin1Y, lin1X - 14, (lin1Y + lensY) * 0.5, lensX, lensY - 6, 1.0, COL.gold, {
        lw: 1.4, pulseU: pulse
      });
      drawQuadArc(ctx, lin2X, lin2Y, lin2X + 10, (lin2Y + lensY) * 0.5, lensX + 4, lensY - 4, 1.0, COL.warm, {
        lw: 1.4, pulseU: (pulse + 0.45) % 1
      });

      // Büyüteç merceği halkası ve içinde 6 kübik deniz tuzu / natron (NaCl) kristali
      const lr = mob ? 19 : 24;
      ctx.beginPath();
      ctx.arc(lensX, lensY, lr, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(126, 224, 238, 0.10)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(235, 201, 131, 0.85)';
      ctx.lineWidth = 1.6;
      ctx.stroke();

      for (let k = 0; k < 6; k++) {
        const ang = (k / 6) * Math.PI * 2 + (red ? 0.3 : t * 0.25);
        const rad = lr * (k % 2 ? 0.56 : 0.34);
        drawSaltCrystal(ctx, lensX + Math.cos(ang) * rad, lensY + Math.sin(ang) * rad, mob ? 2.6 : 3.2, ang * 0.7);
      }

      drawCrispText(ctx, isEn ? 'NaCl / Salt Crust Crystals' : 'Tuz Tabakası Kristalleri (NaCl)', lensX, Math.max(66, lensY - lr - 9), {
        size: mob ? 8.3 : 9.4, color: '#9CE8F2'
      });

      drawMuseumCard(
        ctx, W, H, W - 14, H - 54,
        isEn ? '8 July 1907 · G. Elliot Smith Unwrapping' : '8 Temmuz 1907 · G. Elliot Smith Sargı Açılışı',
        isEn ? 'Salt-encrusted skin & complete corporeal preservation' : 'Deri üzerinde tuz tabakası ve tam korunmuş beden kaydı',
        { align: 'right', rgb: COL.gold }
      );
      ctx.restore();
    }

    // STEP 5 (6/6): 1975 · Maurice Bucaille Radyografi & Endoskopi (firavun-6.webp, rozet sağ-üst 0.73,0.26)
    const a5 = wStep(stepF, 5);
    if (a5 > 0.01) {
      ctx.save();
      ctx.globalAlpha = a5;
      const pt = (u, v) => platePt(u, v, W, H, 1.08, 0.51, 0.46);
      const [footX, footY] = pt(0.33, 0.55);
      const [thorX, thorY] = pt(0.53, 0.49);
      const [headX, headY] = pt(0.66, 0.415);

      // Gantri ekseni boyunca kayan turkuaz-altın radyografik tarama düzlemi
      const uScan = red ? 0.58 : 0.18 + 0.72 * (0.5 + 0.5 * Math.sin(t * 1.15));
      const sx = lerp(footX, headX, uScan);
      const sy = lerp(footY, headY, uScan);

      ctx.save();
      ctx.translate(sx, sy);
      ctx.rotate(-0.28);
      const rg = ctx.createLinearGradient(-16, 0, 16, 0);
      rg.addColorStop(0, 'rgba(126, 224, 238, 0)');
      rg.addColorStop(0.5, 'rgba(126, 224, 238, 0.34)');
      rg.addColorStop(1, 'rgba(126, 224, 238, 0)');
      ctx.fillStyle = rg;
      ctx.fillRect(-16, -38, 32, 76);
      ctx.beginPath();
      ctx.moveTo(0, -38);
      ctx.lineTo(0, 38);
      ctx.strokeStyle = 'rgba(126, 224, 238, 0.88)';
      ctx.lineWidth = 1.4;
      ctx.stroke();
      ctx.restore();

      // Toraks ve kraniyal su-darbesi travma odakları (insan yüzü/silüeti çizmeden geometrik adlî işaretçiler)
      const pulse = red ? 0.4 : (t * 0.65) % 1;
      drawPinRing(ctx, thorX, thorY, 5.5, COL.xray, pulse, false);
      drawPinRing(ctx, headX, headY, 4.8, COL.gold, (pulse + 0.45) % 1, false);

      // Radyografik yoğunluk dalga izi (sol-alt kartın hemen üstünde temiz osilogram)
      const wx0 = 16;
      const ww = Math.min(220, W * 0.46);
      const wy = H - 84;
      ctx.beginPath();
      for (let i = 0; i <= 44; i++) {
        const u = i / 44;
        const env = Math.exp(-Math.pow(u - 0.52, 2) / 0.045);
        const osc = Math.sin(u * 32 - (red ? 0 : t * 4.2)) * 9 * env;
        const px = wx0 + u * ww;
        const py = wy - osc;
        if (!i) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.strokeStyle = 'rgba(126, 224, 238, 0.78)';
      ctx.lineWidth = 1.4;
      ctx.stroke();

      drawMuseumCard(
        ctx, W, H, 14, H - 52,
        isEn ? 'June 1975 · Radiography & Endoscopy (M. Bucaille)' : 'Haziran 1975 · Radyografi ve Endoskopi (M. Bucaille)',
        isEn ? 'Lethal water-impact trauma lines · Mummified structure intact' : 'Şiddetli su darbesi travma izleri · Mumya bütünlüğü korunmuş',
        { align: 'left', rgb: COL.xray }
      );
      ctx.restore();
    }
  }

  // ============================================================================
  // 4. İREM (Fecr 89:6-8) — Sütunlar, 1973 Ebla, 1980'ler NASA Radarı, 1992 Şisr Düdeni & İkili Tefsir
  // ============================================================================

  // Çivi Yazısı (Cuneiform) Kama Çizici + 1973 Ebla Kil Tableti (İ-R-E-M)
  function drawCuneiformWedge(ctx, x, y, len, ang, hi) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(ang);
    ctx.fillStyle = hi ? '#FFF0C2' : 'rgba(216, 188, 132, 0.45)';
    ctx.strokeStyle = hi ? '#FFF0C2' : 'rgba(216, 188, 132, 0.50)';
    // Üçgen stylus başı
    ctx.beginPath();
    ctx.moveTo(-len * 0.45, -2.6);
    ctx.lineTo(-len * 0.45, 2.6);
    ctx.lineTo(-len * 0.08, 0);
    ctx.closePath();
    ctx.fill();
    // İnce kama kuyruğu
    ctx.lineWidth = hi ? 1.4 : 1.0;
    ctx.beginPath();
    ctx.moveTo(-len * 0.15, 0);
    ctx.lineTo(len * 0.55, 0);
    ctx.stroke();
    ctx.restore();
  }

  function drawEblaTabletCard(ctx, W, H, rightX, topY, t, red, isEn) {
    const mob = W < 470;
    const tw = mob ? 168 : 206;
    const th = mob ? 80 : 92;
    const bx = Math.max(10, Math.min(W - 10 - tw, rightX - tw));
    const by = Math.max(58, topY);

    ctx.save();
    // Mat müze kartı + pişmiş kil tablet dokusu
    rRect(ctx, bx, by, tw, th, 10);
    ctx.fillStyle = 'rgba(14, 13, 12, 0.93)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(229, 182, 100, 0.44)';
    ctx.lineWidth = 1;
    ctx.stroke();

    // İç kil tablet çerçevesi
    const pad = 8;
    const qx = bx + pad, qy = by + 20, qw = tw - pad * 2, qh = th - 40;
    rRect(ctx, qx, qy, qw, qh, 6);
    ctx.fillStyle = 'rgba(128, 88, 52, 0.24)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(216, 172, 112, 0.36)';
    ctx.lineWidth = 0.9;
    ctx.stroke();

    drawCrispText(
      ctx,
      isEn ? '1973 Ebla Tablet (Tell Mardikh)' : '1973 Ebla Kil Tableti (Tell Mardikh)',
      bx + tw * 0.5, by + 11,
      { size: mob ? 8.1 : 9.1, weight: 700, color: '#EBC983', maxW: tw - 12 }
    );

    // 3 satır x 4 sütun çivi yazısı ızgarası (orta satır kama kama İ-R-E-M olarak yanar!)
    const actCol = red ? 4 : Math.floor(t * 2.1) % 5; // 0..3 tek tek, 4 tümü
    for (let r = 0; r < 3; r++) {
      const ry = qy + ((r + 0.5) * qh) / 3;
      if (r > 0) {
        ctx.beginPath();
        ctx.moveTo(qx + 4, qy + (r * qh) / 3);
        ctx.lineTo(qx + qw - 4, qy + (r * qh) / 3);
        ctx.strokeStyle = 'rgba(216, 188, 132, 0.16)';
        ctx.stroke();
      }
      for (let c = 0; c < 4; c++) {
        const cx = qx + ((c + 0.5) * qw) / 4;
        const isIremRow = r === 1;
        const hi = isIremRow && (actCol === 4 || c <= actCol);
        const ang = ((r + c) % 3 === 0) ? 0 : ((r + c) % 3 === 1 ? 0.35 : -0.25);
        drawCuneiformWedge(ctx, cx - 3, ry, mob ? 10 : 12, ang, hi);
        drawCuneiformWedge(ctx, cx + 4, ry - 2, mob ? 7 : 8, Math.PI * 0.5, hi);
      }
    }

    const syl = isEn ? 'I  ·  R  ·  A  ·  M' : 'İ  ·  R  ·  E  ·  M';
    drawCrispText(ctx, syl, bx + tw * 0.5, by + th - 10, {
      size: mob ? 8.5 : 9.6, weight: 700, color: '#FFF0C2'
    });
    ctx.restore();
  }

  // 1991-1992 Şisr (Ubar) Çökmüş Kireçtaşı Mağarası (Düden) & 8 Çevre Kulesi Kesit Kartı
  function drawUbarSinkholeCard(ctx, W, H, rightX, botY, t, red, isEn) {
    const mob = W < 470;
    const cw = mob ? 204 : 254;
    const ch = mob ? 88 : 100;
    const bx = Math.max(10, Math.min(W - 10 - cw, rightX - cw));
    const by = Math.max(60, Math.min(H - 35 - ch, botY - ch));

    ctx.save();
    rRect(ctx, bx, by, cw, ch, 10);
    ctx.fillStyle = 'rgba(10, 12, 18, 0.93)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(229, 182, 100, 0.42)';
    ctx.lineWidth = 1;
    ctx.stroke();

    drawCrispText(
      ctx,
      isEn ? '1991–92 Shisr (Ubar) · 8-Tower Sinkhole' : '1991–92 Şisr (Ubar) · 8 Kuleli Düden Kesiti',
      bx + cw * 0.5, by + 11,
      { size: mob ? 8.1 : 9.2, weight: 700, color: '#EBC983', maxW: cw - 12 }
    );

    const cx = bx + cw * 0.5;
    const rimY = by + ch * 0.44;
    const rx = cw * 0.34;
    const ry = ch * 0.14;

    // Alt kireçtaşı mağara çöküntü hunisi
    ctx.beginPath();
    ctx.moveTo(cx - rx, rimY);
    ctx.quadraticCurveTo(cx - rx * 0.55, by + ch * 0.80, cx, by + ch * 0.80);
    ctx.quadraticCurveTo(cx + rx * 0.55, by + ch * 0.80, cx + rx, rimY);
    ctx.fillStyle = 'rgba(182, 134, 78, 0.20)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(227, 142, 82, 0.65)';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // Çöküş yönü okları
    [-0.35, 0, 0.35].forEach((ox, k) => {
      const ax = cx + ox * rx;
      const p = red ? 0.6 : (t * 0.6 + k * 0.3) % 1;
      const ay = lerp(rimY + 4, by + ch * 0.73, p);
      ctx.beginPath();
      ctx.moveTo(ax, ay - 5);
      ctx.lineTo(ax, ay);
      ctx.strokeStyle = 'rgba(227, 142, 82, 0.75)';
      ctx.lineWidth = 1.2;
      ctx.stroke();
    });

    // Düden ağzı elipsi ve çevresindeki 8 masif kule/sütun!
    ctx.beginPath();
    ctx.ellipse(cx, rimY, rx, ry, 0, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(235, 201, 131, 0.78)';
    ctx.lineWidth = 1.3;
    ctx.stroke();

    for (let i = 0; i < 8; i++) {
      const ang = (i / 8) * Math.PI * 2;
      const tx = cx + Math.cos(ang) * rx;
      const ty = rimY + Math.sin(ang) * ry;
      const th = mob ? 8 : 10;
      ctx.fillStyle = '#EBC983';
      ctx.fillRect(tx - 2.2, ty - th, 4.4, th);
      ctx.strokeStyle = 'rgba(10, 12, 18, 0.85)';
      ctx.lineWidth = 0.7;
      ctx.strokeRect(tx - 2.2, ty - th, 4.4, th);
    }

    drawCrispText(
      ctx,
      isEn ? 'Collapsed limestone cavern & 8 perimeter towers' : 'Çöken kireçtaşı su mağarası ve 8 çevre kulesi',
      cx, by + ch - 9,
      { size: mob ? 7.7 : 8.6, color: '#CEC5B6', maxW: cw - 12 }
    );
    ctx.restore();
  }

  function drawIrem(ctx, W, H, t, stepF, isEn) {
    ctx.clearRect(0, 0, W, H);
    if (!W || !H) return;
    const red = isReducedMotion(t);
    const mob = W < 470;

    // STEP 0 (1/6): Soru · Fecr 89:6-7 — 3 Dev Sütun & Rub'ül-Hâlî Kum Fırtınası (irem.webp, rozet sol-üst 0.27,0.26)
    const a0 = wStep(stepF, 0);
    if (a0 > 0.01) {
      ctx.save();
      ctx.globalAlpha = a0;
      const pt = (u, v) => platePt(u, v, W, H, 1.04, 0.49, 0.46);

      // 3 dev yivli taş sütun boyunca yükselen altın mimari eksenler
      const cols = [[0.465, 0.15, 0.39], [0.535, 0.10, 0.35], [0.635, 0.14, 0.38]];
      cols.forEach(([u, vTop, vBot], idx) => {
        const [cx, y0] = pt(u, vTop);
        const [, y1] = pt(u, vBot);
        ctx.beginPath();
        ctx.moveTo(cx, Math.max(56, y0));
        ctx.lineTo(cx, y1);
        ctx.strokeStyle = 'rgba(235, 201, 131, 0.52)';
        ctx.lineWidth = 1.4;
        ctx.stroke();
        drawPinRing(ctx, cx, Math.max(60, y0), 3.2, COL.gold, red ? 0 : (t * 0.5 + idx * 0.3) % 1, false);
      });

      // Sütunlar arasından dolanan Ahkâf / Rub'ül-Hâlî kum fırtınası akım çizgileri ve 48 kum tanesi
      for (let s = 0; s < 3; s++) {
        const yBase = H * (0.34 + s * 0.13);
        ctx.beginPath();
        for (let x = 16; x <= W - 16; x += 18) {
          const wy = yBase + Math.sin(x * 0.014 - (red ? 0 : t * 1.8) + s * 1.4) * 10;
          if (x === 16) ctx.moveTo(x, wy);
          else ctx.lineTo(x, wy);
        }
        ctx.strokeStyle = `rgba(${COL.sand}, 0.22)`;
        ctx.lineWidth = 1.2;
        ctx.stroke();
      }
      for (let i = 0; i < 48; i++) {
        const [u0, v0, sp] = SEEDS[i];
        const px = red ? u0 * W : ((u0 * W + t * (54 + sp * 46)) % (W + 20)) - 10;
        const py = H * (0.20 + v0 * 0.62) + Math.sin(px * 0.02 + (red ? 0 : t * 2)) * 5;
        softNode(ctx, px, py, 1.4, COL.sand, 0.55);
      }

      drawMuseumCard(
        ctx, W, H, W - 14, H - 54,
        isEn ? "Al-Fajr 89:6–7 · 'Ad & Lofty-Pillared Iram" : "Fecr 89:6–7 · Âd Kavmi ve Yüksek Sütunlu İrem",
        isEn ? 'Towering sandstone colonnades in the winds of al-Ahqaf' : 'Ahkâf kum fırtınaları içinde yükselen yivli taş sütunlar',
        { align: 'right', rgb: COL.gold }
      );
      ctx.restore();
    }

    // STEP 1 (2/6): Direkli şehir & 14 Asırlık "Efsane mi?" Serap Tülü (irem-2.webp, rozet sağ-üst 0.73,0.26)
    const a1 = wStep(stepF, 1);
    if (a1 > 0.01) {
      ctx.save();
      ctx.globalAlpha = a1;
      const pt = (u, v) => platePt(u, v, W, H, 1.08, 0.51, 0.46);

      // 4 anıtsal sütun başlığı üzerinde mimari şakul ve başlık işaretçileri
      [0.41, 0.455, 0.555, 0.595].forEach((u, k) => {
        const [cx, y0] = pt(u, 0.14);
        const [, y1] = pt(u, 0.48);
        ctx.beginPath();
        ctx.setLineDash([4, 5]);
        ctx.moveTo(cx, Math.max(58, y0));
        ctx.lineTo(cx, y1);
        ctx.strokeStyle = 'rgba(235, 201, 131, 0.44)';
        ctx.lineWidth = 1.1;
        ctx.stroke();
        ctx.setLineDash([]);
        drawPinRing(ctx, cx, Math.max(62, y0 + 6), 3.0, COL.warm, 0, true);
      });

      // Yüzyıllar süren "masal / efsane mi?" şüphesini simgeleyen dalgalı serap kırınım perdesi
      for (let m = 0; m < 4; m++) {
        const my = H * (0.48 + m * 0.055);
        const alphaM = 0.16 + 0.10 * Math.sin((red ? 1 : t * 1.5) + m);
        ctx.beginPath();
        for (let x = W * 0.14; x <= W * 0.86; x += 14) {
          const wy = my + Math.sin(x * 0.025 - (red ? 0 : t * 2.2) + m * 0.9) * 4.5;
          if (x === W * 0.14) ctx.moveTo(x, wy);
          else ctx.lineTo(x, wy);
        }
        ctx.strokeStyle = `rgba(${COL.sand}, ${alphaM.toFixed(3)})`;
        ctx.lineWidth = 1.3;
        ctx.stroke();
      }

      drawMuseumCard(
        ctx, W, H, 14, H - 54,
        isEn ? "Iram dhat al-'imad (89:7) · 14 Centuries of Debate" : "İrem zâti'l-imâd (89:7) · 14 Asırlık Tartışma",
        isEn ? 'Lofty pillars long questioned by skeptics as mere legend' : "Yüksek direkli yapı; yüzyıllarca 'yalnız bir efsane mi?' diye soruldu",
        { align: 'left', rgb: COL.sand }
      );
      ctx.restore();
    }

    // STEP 2 (3/6): Benzersiz (Fecr 89:8) — 8 Kuleli Sekizgen Kale & 1973 Ebla Tableti (irem-3.webp, rozet sol-alt 0.27,0.74)
    const a2 = wStep(stepF, 2);
    if (a2 > 0.01) {
      ctx.save();
      ctx.globalAlpha = a2;
      const pt = (u, v) => platePt(u, v, W, H, 1.10, 0.49, 0.52);

      // irem-3.webp üzerindeki sekizgen surun 8 gerçek köşe kulesi
      const towers = [
        [0.47, 0.24], [0.65, 0.29], [0.71, 0.40], [0.65, 0.54],
        [0.48, 0.59], [0.33, 0.53], [0.29, 0.40], [0.34, 0.29]
      ].map(([u, v]) => pt(u, v));

      ctx.beginPath();
      towers.forEach(([tx, ty], i) => {
        if (!i) ctx.moveTo(tx, ty);
        else ctx.lineTo(tx, ty);
      });
      ctx.closePath();
      ctx.strokeStyle = 'rgba(235, 201, 131, 0.78)';
      ctx.lineWidth = 1.7;
      ctx.stroke();

      const actT = red ? -1 : Math.floor(t * 2.4) % 8;
      towers.forEach(([tx, ty], i) => {
        const hi = actT < 0 || i === actT;
        drawPinRing(ctx, tx, ty, hi ? 4.2 : 3.0, COL.gold, i === actT && !red ? (t * 2.4) % 1 : 0, hi);
      });

      // Sağ-üst güvenli köşede 1973 Ebla Çivi Yazılı Kil Tableti (İ-R-E-M)
      drawEblaTabletCard(ctx, W, H, W - 12, 60, t, red, isEn);
      ctx.restore();
    }

    // STEP 3 (4/6): Hud'un Çağrısı & 1980'ler NASA SIR-A/B Kum-Altı Kervan Yolları (irem-4.webp, rozet sağ-alt 0.73,0.74)
    const a3 = wStep(stepF, 3);
    if (a3 > 0.01) {
      ctx.save();
      ctx.globalAlpha = a3;
      const pt = (u, v) => platePt(u, v, W, H, 1.08, 0.51, 0.50);
      const [hubX, hubY] = pt(0.50, 0.58);
      const [orbX, orbY] = [hubX, 58];

      // Tepeden inen 1980'ler NASA SIR-A/B Uydu Radar Tarama Yelpazesi
      const sweep = red ? 0 : Math.sin(t * 1.25) * (W * 0.14);
      const fanW = Math.min(W * 0.34, 175);
      const rg = ctx.createLinearGradient(orbX, orbY, hubX, hubY + 26);
      rg.addColorStop(0, 'rgba(126, 224, 238, 0.42)');
      rg.addColorStop(0.65, 'rgba(114, 203, 189, 0.14)');
      rg.addColorStop(1, 'rgba(114, 203, 189, 0)');
      ctx.beginPath();
      ctx.moveTo(orbX, orbY);
      ctx.lineTo(hubX - fanW + sweep, hubY + 24);
      ctx.lineTo(hubX + fanW + sweep, hubY + 24);
      ctx.closePath();
      ctx.fillStyle = rg;
      ctx.fill();

      // Radar yay halkaları
      for (let k = 1; k <= 3; k++) {
        const rad = (hubY - orbY) * (k * 0.28);
        ctx.beginPath();
        ctx.arc(orbX, orbY, rad, Math.PI * 0.34, Math.PI * 0.66);
        ctx.strokeStyle = 'rgba(126, 224, 238, 0.42)';
        ctx.lineWidth = 1.1;
        ctx.stroke();
      }

      // Kumun altında tek merkez düğüme (hubX, hubY) birleşen 5 antik günlük (buhur) kervan izi!
      const trails = [[0.14, 0.66], [0.22, 0.80], [0.46, 0.84], [0.78, 0.62], [0.86, 0.48]];
      const pulse = red ? 0.8 : (t * 0.48) % 1;
      trails.forEach(([u, v], idx) => {
        const [sx, sy] = pt(u, v);
        drawQuadArc(
          ctx,
          sx, Math.min(H - 38, sy),
          lerp(sx, hubX, 0.5), lerp(sy, hubY, 0.5) + (idx % 2 ? 10 : -10),
          hubX, hubY,
          1.0, idx % 2 ? COL.gold : COL.teal,
          { lw: 1.5, dash: [4, 4], pulseU: red ? null : (pulse + idx * 0.2) % 1, arrow: false }
        );
      });

      // Merkez meydanda Hz. Hûd'un tebliğ/uyarı halkaları
      drawPinRing(ctx, hubX, hubY, 6, COL.gold, red ? 0.4 : pulse, false);
      drawPinRing(ctx, hubX, hubY, 15, COL.teal, 0, false);

      // Sol-üst güvenli köşede kart (sağ-alt rozetten uzak)
      drawMuseumCard(
        ctx, W, H, 14, 78,
        isEn ? "Hud's Call (46:21) & 1980s NASA SIR-A/B Radar" : "Hz. Hûd'un Çağrısı (46:21) & 1980'ler NASA Radarı",
        isEn ? 'Space radar penetrates sand, revealing converging caravan trails' : 'Kum altına inen uydu radarı tek noktada birleşen kervan yollarını buldu',
        { align: 'left', rgb: COL.teal }
      );
      ctx.restore();
    }

    // STEP 4 (5/6): Âd'dan Sonrası (A'râf 7:74) & 1991-92 Şisr 8 Kuleli Düden Kesiti (irem-5.webp, rozet sol-üst 0.27,0.26)
    const a4 = wStep(stepF, 4);
    if (a4 > 0.01) {
      ctx.save();
      ctx.globalAlpha = a4;
      const pt = (u, v) => platePt(u, v, W, H, 1.04, 0.49, 0.46);
      const [plainX, plainY] = pt(0.33, 0.55);
      const [cliffX, cliffY] = pt(0.71, 0.42);

      drawPinRing(ctx, plainX, plainY, 4.4, COL.gold, 0, false);
      drawPinRing(ctx, cliffX, cliffY, 4.6, COL.ember, 0, false);
      drawCrispText(ctx, isEn ? 'Plains: Palaces (7:74)' : 'Ovalarda Saraylar (7:74)', plainX, plainY + 15, {
        size: mob ? 8.3 : 9.5, color: '#F5DFA8'
      });
      drawCrispText(ctx, isEn ? 'Cliffs: Carved Homes' : 'Dağlarda Yontma Evler', cliffX, Math.max(66, cliffY - 14), {
        size: mob ? 8.3 : 9.5, color: '#F3B47E'
      });

      // Sağ-alt güvenli bölgede 1991-1992 Şisr (Ubar) 8 Kuleli Kireçtaşı Düdeni Kesiti
      drawUbarSinkholeCard(ctx, W, H, W - 12, H - 36, t, red, isEn);
      ctx.restore();
    }

    // STEP 5 (6/6): Kaynakların Sınırı & Diyanet İkili Tefsir Sentezi (irem-6.webp şeffaf kesit, rozet sağ-üst 0.73,0.26)
    const a5 = wStep(stepF, 5);
    if (a5 > 0.01) {
      ctx.save();
      ctx.globalAlpha = a5;
      const pt = (u, v) => platePt(u, v, W, H, 1.08, 0.51, 0.46);

      // irem-6.webp şeffaf cam kesiti altındaki antik cadde ve 8 kuleli temel düğümü
      const [st0X, st0Y] = pt(0.38, 0.70);
      const [st1X, st1Y] = pt(0.74, 0.44);
      const [fndX, fndY] = pt(0.56, 0.57);
      const pulse = red ? 0.5 : (t * 0.48) % 1;

      drawQuadArc(ctx, st0X, st0Y, lerp(st0X, st1X, 0.5), lerp(st0Y, st1Y, 0.5), st1X, st1Y, 1.0, COL.teal, {
        lw: 1.7, dash: [4, 4], pulseU: pulse, arrow: false
      });
      drawPinRing(ctx, fndX, fndY, 10, COL.gold, red ? 0 : pulse, false);
      for (let i = 0; i < 8; i++) {
        const ang = (i / 8) * Math.PI * 2;
        softNode(ctx, fndX + Math.cos(ang) * 10, fndY + Math.sin(ang) * 6, 1.6, COL.warm, 0.85);
      }

      // Alt güvenli bölgede Dengeli Diyanet İkili Tefsir Diyagramı (sol/merkez)
      const totW = Math.min(W - 22, mob ? 336 : 430);
      const ch = mob ? 62 : 68;
      const bx = 12;
      const by = H - 35 - ch;
      rRect(ctx, bx, by, totW, ch, 10);
      ctx.fillStyle = 'rgba(10, 12, 18, 0.94)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(229, 182, 100, 0.42)';
      ctx.lineWidth = 1;
      ctx.stroke();

      drawCrispText(
        ctx,
        isEn ? "Diyanet Tafsir Synthesis · Two Readings of 'Dhat al-'Imad' (89:7)" : "Diyanet Tefsiri Sentezi · 'Zâtü'l-İmâd' (89:7) İki Okuma",
        bx + totW * 0.5, by + 12,
        { size: mob ? 8.1 : 9.2, weight: 700, color: '#EBC983', maxW: totW - 16 }
      );

      const midX = bx + totW * 0.5;
      ctx.beginPath();
      ctx.moveTo(midX, by + 23);
      ctx.lineTo(midX, by + ch - 8);
      ctx.strokeStyle = 'rgba(229, 182, 100, 0.25)';
      ctx.stroke();

      drawCrispText(
        ctx,
        isEn ? '1. Lofty-pillared / towered city' : '1. Yüksek sütunlu / kuleli şehir',
        bx + totW * 0.24, by + 33,
        { size: mob ? 8.0 : 9.0, weight: 600, color: '#F4F1EA', maxW: totW * 0.45 }
      );
      drawCrispText(
        ctx,
        isEn ? 'Shisr fortress found (no Iram inscription)' : "Şisr kalesi bulundu ('İrem' kitabesi yok)",
        bx + totW * 0.24, by + 49,
        { size: mob ? 7.5 : 8.3, color: '#9CE2D8', maxW: totW * 0.45 }
      );

      drawCrispText(
        ctx,
        isEn ? "2. Tall / tent-poled 'Ad tribe" : '2. Uzun boylu / çadır direkli Âd boyu',
        bx + totW * 0.76, by + 33,
        { size: mob ? 8.0 : 9.0, weight: 600, color: '#F4F1EA', maxW: totW * 0.45 }
      );
      drawCrispText(
        ctx,
        isEn ? 'Tribal lineage & moral lesson stands firm' : 'Kabile gücü yorumu · İbret mesajı ortaktır',
        bx + totW * 0.76, by + 49,
        { size: mob ? 7.5 : 8.3, color: '#CEC5B6', maxW: totW * 0.45 }
      );

      ctx.restore();
    }
  }

  window.KM_TARIH_FX = {
    rum: drawRum,
    hiyeroglif: drawHiyeroglif,
    firavun: drawFiravun,
    irem: drawIrem
  };
})();
