/* ================= TAM KAPSAMLI BİLİMSEL & TARİHSEL MODÜL ANİMASYON MOTORU (V5.1) =================
   - 41 konunun tüm etkileşimli araçlarını (#mod) yüksek kontrastlı müze gözlem pencerelerinde
     60fps gerçek fiziksel ve arkeolojik simülasyonlarla çalıştırır.
   - Hiyeroglif (#hyVis): Tıklanabilir 3 kuşaklı (Hiyeroglif 14 / Demotik 32 / Yunanca 54 satır)
     oyma Rosetta Taşı, açılan hiyeratik papirüs parşömeni, kum fırtınasında gömülen tapınak kabartması,
     Duhân 44:29 nüzul ufku, Thomas Young fonetik eşleşme yayları, Champollion 6-hiyeroglifli kraliyet
     kartuşu çözümü ve canlı Osiris–Duhân kelime rezonans köprüsü.
   - Tüm sekme/sürgü geçiş süreleri yarı yarıya hızlandırıldı (k=16..22, ~150-210ms sıfır takılma).
   - Orijinal DOM ID/class/aria/button/slider ve TR/EN metinlerin tamamı %100 korunur. */

(function () {
  const isEn = () => document.documentElement.lang === 'en';
  const redMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const kmRoot = () => window.KM_ROOT || './';
  const cl01 = x => Math.max(0, Math.min(1, x));
  const lerp = (a, b, u) => a + (b - a) * u;
  const lerpDt = (cur, tgt, dt, k) => {
    if (redMotion() || dt <= 0) return tgt;
    const f = 1 - Math.exp(-dt * (k || 16));
    const v = cur + (tgt - cur) * f;
    return Math.abs(tgt - v) < 0.001 ? tgt : v;
  };

  function mkRng(seed) {
    let s = seed || 37;
    return () => (s = (s * 16807) % 2147483647) / 2147483647;
  }

  function roundRect(ctx, x, y, w, h, r) {
    const rr = Math.min(r, Math.max(0, w / 2), Math.max(0, h / 2));
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.arcTo(x + w, y, x + w, y + h, rr);
    ctx.arcTo(x + w, y + h, x, y + h, rr);
    ctx.arcTo(x, y + h, x, y, rr);
    ctx.arcTo(x, y, x + w, y, rr);
    ctx.closePath();
  }

  function label(ctx, text, x, y, opts) {
    if (!text) return;
    opts = opts || {};
    const fs = opts.fs || 11.5;
    ctx.save();
    ctx.font = `${opts.w || 600} ${fs}px "Instrument Sans", system-ui, sans-serif`;
    ctx.textAlign = opts.align || 'center';
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 3.2;
    ctx.strokeStyle = 'rgba(7, 9, 14, 0.88)';
    ctx.strokeText(text, x, y);
    ctx.fillStyle = opts.color || (opts.accent ? '#EBC983' : '#F4F1EA');
    ctx.fillText(text, x, y);
    ctx.restore();
  }

  function arText(ctx, text, x, y, size, col) {
    if (!text) return;
    ctx.save();
    ctx.direction = 'rtl';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `400 ${size || 24}px "Amiri Quran", Georgia, serif`;
    ctx.lineJoin = 'round';
    ctx.lineWidth = 3;
    ctx.strokeStyle = 'rgba(7, 9, 14, 0.86)';
    ctx.strokeText(text, x, y);
    ctx.fillStyle = col || '#F4E4C2';
    ctx.fillText(text, x, y);
    ctx.restore();
  }

  function fitLabel(ctx, text, x, y, maxW, opts) {
    if (!text) return;
    opts = opts || {};
    let fs = opts.fs || 11.5;
    const minFs = opts.minFs || 8.8;
    const fam = opts.serif ? '"Prata", Georgia, serif' : '"Instrument Sans", system-ui, sans-serif';
    const wt = opts.serif ? 400 : (opts.w || 600);
    ctx.save();
    ctx.font = `${wt} ${fs}px ${fam}`;
    if (maxW && maxW > 18) {
      while (fs > minFs && ctx.measureText(text).width > maxW) {
        fs -= 0.5;
        ctx.font = `${wt} ${fs}px ${fam}`;
      }
    }
    const tw = ctx.measureText(text).width;
    const align = opts.align || 'center';
    let dx = x;
    if (opts.W) {
      const pad = opts.pad != null ? opts.pad : 12;
      if (align === 'center') dx = Math.max(pad + tw * 0.5, Math.min(opts.W - pad - tw * 0.5, x));
      else if (align === 'left') dx = Math.max(pad, Math.min(opts.W - pad - tw, x));
      else if (align === 'right') dx = Math.min(opts.W - pad, Math.max(pad + tw, x));
    }
    ctx.textAlign = align;
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 3.2;
    ctx.strokeStyle = 'rgba(7, 9, 14, 0.92)';
    ctx.strokeText(text, dx, y);
    ctx.fillStyle = opts.color || (opts.accent ? '#EBC983' : '#F4F1EA');
    ctx.fillText(text, dx, y);
    ctx.restore();
  }

  function drawSanctuaryLamp(ctx, x, y, sc, t, wind, alpha) {
    ctx.save();
    ctx.globalAlpha *= (alpha == null ? 1 : alpha);
    const r = 6 * sc;
    const hg = ctx.createRadialGradient(x, y - r * 0.6, 1, x, y - r * 0.6, r * 3.2);
    hg.addColorStop(0, 'rgba(255, 232, 168, 0.42)');
    hg.addColorStop(0.55, 'rgba(229, 182, 100, 0.14)');
    hg.addColorStop(1, 'rgba(229, 182, 100, 0)');
    ctx.fillStyle = hg;
    ctx.beginPath(); ctx.arc(x, y - r * 0.6, r * 3.2, 0, 6.283); ctx.fill();
    // Bronz kandil gövdesi ve kaidesi (anikonik)
    ctx.fillStyle = '#8C6230';
    ctx.strokeStyle = '#E5B664';
    ctx.lineWidth = Math.max(0.9, 1.1 * sc);
    ctx.beginPath();
    ctx.moveTo(x - r * 0.9, y);
    ctx.quadraticCurveTo(x, y + r * 0.82, x + r * 0.9, y);
    ctx.lineTo(x + r * 0.55, y - r * 0.42);
    ctx.lineTo(x - r * 0.55, y - r * 0.42);
    ctx.closePath();
    ctx.fill(); ctx.stroke();
    // Rüzgârda eğilse de sönmeyen sıcak altın alev
    const bend = (wind || 0) * r * 0.65 + Math.sin(t * 5.2 + x * 0.13) * r * 0.16;
    const fh = r * (1.35 + 0.14 * Math.sin(t * 6.8 + x));
    ctx.fillStyle = '#FFF3D4';
    ctx.beginPath();
    ctx.moveTo(x - r * 0.30, y - r * 0.42);
    ctx.quadraticCurveTo(x + bend * 0.4, y - r * 0.42 - fh * 0.6, x + bend, y - r * 0.42 - fh);
    ctx.quadraticCurveTo(x + r * 0.32 + bend * 0.3, y - r * 0.42 - fh * 0.45, x + r * 0.30, y - r * 0.42);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawHashimShield(ctx, cx, cy, sz, splitAmt, t) {
    // Anikonik Haşimoğulları himaye arması / kalkanı (splitAmt=0 sağlam, >0 ortadan yarılmış)
    const hw = sz * 0.46, hh = sz * 0.56;
    [-1, 1].forEach(side => {
      ctx.save();
      const shift = side * splitAmt * sz * 0.24;
      const rot = side * splitAmt * 0.16;
      ctx.translate(cx + shift, cy);
      ctx.rotate(rot);
      ctx.beginPath();
      if (side < 0) {
        ctx.moveTo(0, -hh);
        ctx.quadraticCurveTo(-hw * 0.95, -hh * 0.78, -hw, -hh * 0.12);
        ctx.quadraticCurveTo(-hw * 0.92, hh * 0.56, 0, hh);
        ctx.lineTo(-splitAmt * 2.5, hh * 0.35);
        ctx.lineTo(splitAmt * 1.8, -hh * 0.28);
      } else {
        ctx.moveTo(0, -hh);
        ctx.quadraticCurveTo(hw * 0.95, -hh * 0.78, hw, -hh * 0.12);
        ctx.quadraticCurveTo(hw * 0.92, hh * 0.56, 0, hh);
        ctx.lineTo(splitAmt * 2.5, hh * 0.35);
        ctx.lineTo(-splitAmt * 1.8, -hh * 0.28);
      }
      ctx.closePath();
      const bg = ctx.createLinearGradient(-hw, -hh, hw, hh);
      bg.addColorStop(0, '#C9964E');
      bg.addColorStop(0.55, '#6F4A23');
      bg.addColorStop(1, '#3B2511');
      ctx.fillStyle = bg;
      ctx.fill();
      ctx.strokeStyle = splitAmt > 0.15 ? '#E38E52' : '#E5B664';
      ctx.lineWidth = 1.4;
      ctx.stroke();
      ctx.restore();
    });
    if (splitAmt > 0.08) {
      const pulse = 0.55 + 0.45 * Math.sin(t * 4.5);
      ctx.save();
      ctx.strokeStyle = `rgba(227, 142, 82, ${(splitAmt * (0.6 + 0.35 * pulse)).toFixed(2)})`;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(cx, cy - hh * 0.85);
      ctx.lineTo(cx - 3, cy - hh * 0.25);
      ctx.lineTo(cx + 3.5, cy + hh * 0.28);
      ctx.lineTo(cx, cy + hh * 0.85);
      ctx.stroke();
      ctx.restore();
    }
  }

  function drawBraidedRope(ctx, x0, y0, x1, y1, frayStart, t) {
    // Hablun min mesed — bükülmüş hurma lifi ipi ve uçta kıvılcımlara dağılan lifler
    const N = 34;
    for (let st = 0; st < 2; st++) {
      ctx.save();
      ctx.strokeStyle = st === 0 ? '#C48F50' : '#7D5428';
      ctx.lineWidth = 2.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      for (let i = 0; i <= N; i++) {
        const u = i / N;
        if (u > frayStart) break;
        const bx = lerp(x0, x1, u), by = lerp(y0, y1, u);
        const ang = Math.atan2(y1 - y0, x1 - x0) + Math.PI * 0.5;
        const off = Math.sin(u * 26 + st * Math.PI - t * 2.2) * 2.6;
        const px = bx + Math.cos(ang) * off, py = by + Math.sin(ang) * off;
        if (!i) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.stroke();
      ctx.restore();
    }
    // Liflerin saçaklanıp kor kıvılcımlara dönüşmesi
    const fx0 = lerp(x0, x1, frayStart), fy0 = lerp(y0, y1, frayStart);
    const baseA = Math.atan2(y1 - y0, x1 - x0);
    const flen = Math.hypot(x1 - x0, y1 - y0) * (1 - frayStart);
    for (let f = -2; f <= 2; f++) {
      const a = baseA + f * 0.24 + Math.sin(t * 3.1 + f) * 0.06;
      const ex = fx0 + Math.cos(a) * flen, ey = fy0 + Math.sin(a) * flen;
      const g = ctx.createLinearGradient(fx0, fy0, ex, ey);
      g.addColorStop(0, '#B88446');
      g.addColorStop(0.65, '#E38E52');
      g.addColorStop(1, 'rgba(217, 83, 56, 0.25)');
      ctx.strokeStyle = g;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(fx0, fy0);
      ctx.quadraticCurveTo((fx0 + ex) * 0.5, (fy0 + ey) * 0.5 + f * 3, ex, ey);
      ctx.stroke();
      const sp = (t * 0.9 + (f + 2) * 0.21) % 1;
      ctx.fillStyle = `rgba(232, 122, 61, ${(1 - sp).toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(ex + Math.cos(a) * sp * 11, ey + Math.sin(a) * sp * 11 - sp * 6, 1.5, 0, 6.283);
      ctx.fill();
    }
  }

  function drawArrow(ctx, x0, y0, x1, y1, col, lw) {
    const a = Math.atan2(y1 - y0, x1 - x0);
    const hl = 6.5;
    ctx.save();
    ctx.strokeStyle = col;
    ctx.lineWidth = lw || 1.6;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(x1, y1);
    ctx.moveTo(x1 - hl * Math.cos(a - 0.48), y1 - hl * Math.sin(a - 0.48));
    ctx.lineTo(x1, y1);
    ctx.lineTo(x1 - hl * Math.cos(a + 0.48), y1 - hl * Math.sin(a + 0.48));
    ctx.stroke();
    ctx.restore();
  }

  function drawStars(ctx, W, H, t, n, seed0) {
    const rnd = mkRng(seed0 || 37);
    for (let i = 0; i < (n || 44); i++) {
      const x = rnd() * W, y = rnd() * H, r = 0.6 + rnd() * 1.3, ph = rnd() * 6.28;
      const a = 0.16 + 0.36 * (0.5 + 0.5 * Math.sin(t * 1.3 + ph));
      ctx.fillStyle = `rgba(245,238,220,${a.toFixed(3)})`;
      ctx.beginPath(); ctx.arc(x, y, r, 0, 6.283); ctx.fill();
    }
  }

  function decorateFigBox(fig, sectionId) {
    if (!fig || fig.classList.contains('mod-inst-done')) return;
    fig.classList.add('mod-inst-done');
    const imgUrl = (typeof KRESIM !== 'undefined' && KRESIM[sectionId]) ? KRESIM[sectionId] : '';
    if (imgUrl && !['tebbet', 'kevser'].includes(sectionId)) {
      const bg = document.createElement('img');
      bg.className = 'mod-inst-bg';
      bg.src = imgUrl; bg.alt = ''; bg.setAttribute('aria-hidden', 'true');
      fig.insertBefore(bg, fig.firstChild);
    }
    const vig = document.createElement('div');
    vig.className = 'mod-inst-vig';
    vig.setAttribute('aria-hidden', 'true');
    fig.appendChild(vig);
  }

  function decorateFigs(root, sectionId) {
    if (!root || sectionId === 'rum') return;
    root.querySelectorAll('.fig').forEach(fig => decorateFigBox(fig, sectionId));
  }

  function createStageAbove(el, sectionId, compact) {
    const wrap = document.createElement('div');
    wrap.className = 'fig mod-stage-wrap' + (compact ? ' is-compact' : '');
    decorateFigBox(wrap, sectionId);
    el.insertBefore(wrap, el.firstChild);
    return wrap;
  }

  function attachHqCanvas(fig, drawFn, keepOrig) {
    if (!fig) return null;
    if (!keepOrig) fig.classList.add('is-hq');
    const cv = document.createElement('canvas');
    cv.className = 'mod-hq-cv';
    fig.appendChild(cv);
    const ctx = cv.getContext('2d');
    let W = 0, H = 0, raf = 0, alive = true, visible = true, lastNow = 0;
    const resize = () => {
      const r = fig.getBoundingClientRect();
      W = Math.max(10, r.width); H = Math.max(10, r.height);
      const dpr = Math.min(2, devicePixelRatio || 1);
      cv.width = Math.floor(W * dpr); cv.height = Math.floor(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    const render = (t, dt) => {
      if (!alive || !W || !H) return;
      ctx.clearRect(0, 0, W, H);
      drawFn(ctx, W, H, t, dt, cv);
    };
    const tick = now => {
      raf = 0;
      if (!alive || !visible) return;
      const dt = Math.min(0.05, Math.max(0.004, lastNow ? (now - lastNow) * 0.001 : 0.016));
      lastNow = now;
      render(redMotion() ? 0 : now * 0.001, dt);
      if (!redMotion()) raf = requestAnimationFrame(tick);
    };
    const ro = new ResizeObserver(() => { resize(); render(performance.now() * 0.001, 0.016); });
    ro.observe(fig);
    const io = new IntersectionObserver(es => {
      visible = es.some(e => e.isIntersecting);
      if (visible && !raf && !redMotion()) { lastNow = performance.now(); raf = requestAnimationFrame(tick); }
    }, { rootMargin: '60px' });
    io.observe(fig);
    resize(); render(0, 0.016);
    if (!redMotion()) raf = requestAnimationFrame(tick);
    cleanup.push(() => { alive = false; if (raf) cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); cv.remove(); });
    return { canvas: cv, getSize: () => [W, H], trigger: () => render(performance.now() * 0.001, 0.016) };
  }

  function activeSegIndex(container) {
    if (!container) return 0;
    const btns = [...container.querySelectorAll(':scope > button, .seg button, button[aria-pressed]')];
    const idx = btns.findIndex(b => b.getAttribute('aria-pressed') === 'true');
    return idx >= 0 ? idx : 0;
  }

  // ---- ANITSAL MISIR HİYEROGLİF, HİYERATİK/DEMOTİK VE YUNAN EPİGRAFİ ÇİZİCİSİ ----
  function drawMonumentGlyph(c, kind, x, y, s, col, lw) {
    c.save();
    c.translate(x, y);
    c.strokeStyle = col;
    c.fillStyle = col;
    c.lineWidth = lw || Math.max(1.1, s * 0.11);
    c.lineCap = 'round';
    c.lineJoin = 'round';
    const r = s * 0.44;
    switch (kind % 12) {
      case 0: { // Horus Gözü (Wedjat)
        c.beginPath();
        c.moveTo(-r, -r * 0.25); c.quadraticCurveTo(0, -r * 0.68, r, -r * 0.22);
        c.moveTo(-r * 0.92, r * 0.02); c.quadraticCurveTo(0, -r * 0.42, r * 0.92, r * 0.02);
        c.quadraticCurveTo(0, r * 0.44, -r * 0.92, r * 0.02);
        c.moveTo(-r * 0.12, r * 0.22); c.lineTo(-r * 0.12, r * 0.85);
        c.moveTo(r * 0.18, r * 0.20); c.quadraticCurveTo(r * 0.62, r * 0.72, r * 0.82, r * 0.48);
        c.stroke();
        c.beginPath(); c.arc(0, 0, r * 0.17, 0, 6.283); c.fill();
        break;
      }
      case 1: { // Güneş Kursu Ra (⊙)
        c.beginPath(); c.arc(0, 0, r * 0.76, 0, 6.283); c.stroke();
        c.beginPath(); c.arc(0, 0, r * 0.19, 0, 6.283); c.fill();
        break;
      }
      case 2: { // Nil Su Dalgası (N)
        for (let row = -1; row <= 1; row += 2) {
          c.beginPath();
          for (let i = 0; i <= 6; i++) {
            const px = -r * 0.92 + (i / 6) * r * 1.84;
            const py = row * r * 0.34 + (i % 2 ? -r * 0.20 : r * 0.20);
            if (!i) c.moveTo(px, py); else c.lineTo(px, py);
          }
          c.stroke();
        }
        break;
      }
      case 3: { // Kamış Yaprağı (Y / I)
        c.beginPath();
        c.moveTo(-r * 0.14, r * 0.92);
        c.lineTo(-r * 0.14, -r * 0.72);
        c.quadraticCurveTo(r * 0.46, -r * 0.95, r * 0.34, -r * 0.12);
        c.quadraticCurveTo(r * 0.24, r * 0.34, -r * 0.14, r * 0.42);
        c.stroke();
        break;
      }
      case 4: { // Şahin / Kuş Profili
        c.beginPath();
        c.arc(r * 0.34, -r * 0.44, r * 0.22, 0, 6.283);
        c.moveTo(r * 0.56, -r * 0.44); c.lineTo(r * 0.80, -r * 0.34); c.lineTo(r * 0.54, -r * 0.28);
        c.moveTo(r * 0.22, -r * 0.24);
        c.quadraticCurveTo(r * 0.42, r * 0.22, -r * 0.15, r * 0.38);
        c.lineTo(-r * 0.82, r * 0.62);
        c.lineTo(-r * 0.45, r * 0.08);
        c.quadraticCurveTo(-r * 0.12, -r * 0.30, r * 0.22, -r * 0.24);
        c.moveTo(r * 0.06, r * 0.36); c.lineTo(r * 0.06, r * 0.86);
        c.moveTo(-r * 0.18, r * 0.42); c.lineTo(-r * 0.18, r * 0.86);
        c.stroke();
        break;
      }
      case 5: { // Ankh
        c.beginPath();
        c.ellipse(0, -r * 0.42, r * 0.30, r * 0.42, 0, 0, 6.283);
        c.moveTo(-r * 0.62, 0.02); c.lineTo(r * 0.62, 0.02);
        c.moveTo(0, 0.02); c.lineTo(0, r * 0.90);
        c.stroke();
        break;
      }
      case 6: { // Yarım Daire Somun (T — Ptolemaios 2. harf)
        c.beginPath();
        c.arc(0, r * 0.38, r * 0.78, Math.PI, 0, false);
        c.closePath();
        c.stroke();
        break;
      }
      case 7: { // Oturan Aslan (L — Ptolemaios 4. harf)
        c.beginPath();
        c.moveTo(-r * 0.88, r * 0.56); c.lineTo(r * 0.88, r * 0.56);
        c.quadraticCurveTo(r * 0.76, r * 0.10, r * 0.44, r * 0.14);
        c.lineTo(-r * 0.22, r * 0.14);
        c.lineTo(-r * 0.32, -r * 0.34);
        c.arc(-r * 0.48, -r * 0.38, r * 0.22, 0, Math.PI * 1.4, true);
        c.lineTo(-r * 0.68, r * 0.56);
        c.moveTo(r * 0.68, r * 0.22); c.quadraticCurveTo(r * 0.96, -r * 0.30, r * 0.58, -r * 0.44);
        c.stroke();
        break;
      }
      case 8: { // Hasır Kaide Kare (P — Ptolemaios 1. harf)
        c.strokeRect(-r * 0.62, -r * 0.62, r * 1.24, r * 1.24);
        c.beginPath();
        c.moveTo(-r * 0.62, -r * 0.12); c.lineTo(r * 0.62, -r * 0.12);
        c.moveTo(-r * 0.62, r * 0.28); c.lineTo(r * 0.62, r * 0.28);
        c.stroke();
        break;
      }
      case 9: { // Düğümlü Kement (O — Ptolemaios 3. harf)
        c.beginPath();
        c.ellipse(-r * 0.18, -r * 0.12, r * 0.48, r * 0.34, -0.25, 0, 6.283);
        c.moveTo(r * 0.22, 0.04); c.lineTo(r * 0.78, r * 0.56);
        c.moveTo(r * 0.18, -0.10); c.lineTo(r * 0.82, -r * 0.32);
        c.stroke();
        break;
      }
      case 10: { // Katlı Kumaş / Asa (S — Ptolemaios son harf)
        c.beginPath();
        c.moveTo(-r * 0.14, r * 0.86);
        c.lineTo(-r * 0.14, -r * 0.56);
        c.arc(r * 0.14, -r * 0.56, r * 0.28, Math.PI, 0, false);
        c.lineTo(r * 0.42, -r * 0.05);
        c.stroke();
        break;
      }
      default: { // Tapınak Avlusu / Hane (M / Pr)
        c.beginPath();
        c.moveTo(-r * 0.24, r * 0.64);
        c.lineTo(-r * 0.74, r * 0.64);
        c.lineTo(-r * 0.74, -r * 0.64);
        c.lineTo(r * 0.74, -r * 0.64);
        c.lineTo(r * 0.74, r * 0.64);
        c.lineTo(r * 0.24, r * 0.64);
        c.stroke();
        break;
      }
    }
    c.restore();
  }

  function drawCursiveRow(c, xRight, y, width, hAmp, seed, prog, col, lw) {
    if (prog <= 0.01) return;
    const rnd = mkRng(seed);
    const maxLen = width * cl01(prog);
    c.save();
    c.strokeStyle = col;
    c.lineWidth = lw || 1.3;
    c.lineCap = 'round';
    c.beginPath();
    let cur = 0;
    while (cur < maxLen - 5) {
      const segW = 4 + rnd() * 7.5;
      const px = xRight - cur;
      const nx = xRight - Math.min(maxLen, cur + segW);
      const mode = rnd();
      if (mode < 0.38) {
        c.moveTo(px, y - hAmp * 0.35);
        c.quadraticCurveTo((px + nx) * 0.5, y + hAmp * (rnd() > 0.5 ? 0.65 : -0.65), nx, y + hAmp * 0.1);
      } else if (mode < 0.72) {
        c.moveTo(px, y + hAmp * 0.15);
        c.lineTo(nx, y - hAmp * 0.28);
        if (rnd() > 0.55) { c.moveTo(px - 1.5, y - hAmp * 0.55); c.lineTo(px - 2.2, y + hAmp * 0.48); }
      } else {
        c.arc((px + nx) * 0.5, y, Math.max(1.2, segW * 0.26), 0, Math.PI * 1.45);
      }
      cur += segW + 2 + rnd() * 2.5;
    }
    c.stroke();
    c.restore();
  }

  function drawGreekEpigraphyRow(c, x0, y, width, seed, col, lw) {
    const rnd = mkRng(seed);
    c.save();
    c.strokeStyle = col;
    c.lineWidth = lw || 1.1;
    c.lineCap = 'round';
    c.lineJoin = 'round';
    let px = x0;
    const end = x0 + width;
    while (px < end - 5) {
      const cw = 3.6 + rnd() * 2.2, ch = 3.8;
      const g = Math.floor(rnd() * 7);
      c.beginPath();
      if (g === 0) { // Δ / Α
        c.moveTo(px, y + ch * 0.5); c.lineTo(px + cw * 0.5, y - ch * 0.5); c.lineTo(px + cw, y + ch * 0.5); c.closePath();
      } else if (g === 1) { // Π / Η
        c.moveTo(px, y + ch * 0.5); c.lineTo(px, y - ch * 0.5); c.lineTo(px + cw, y - ch * 0.5); c.lineTo(px + cw, y + ch * 0.5);
      } else if (g === 2) { // Σ
        c.moveTo(px + cw, y - ch * 0.5); c.lineTo(px, y - ch * 0.5); c.lineTo(px + cw * 0.6, y); c.lineTo(px, y + ch * 0.5); c.lineTo(px + cw, y + ch * 0.5);
      } else if (g === 3) { // Ο / Θ
        c.ellipse(px + cw * 0.5, y, cw * 0.45, ch * 0.48, 0, 0, 6.283);
      } else if (g === 4) { // Τ
        c.moveTo(px, y - ch * 0.5); c.lineTo(px + cw, y - ch * 0.5); c.moveTo(px + cw * 0.5, y - ch * 0.5); c.lineTo(px + cw * 0.5, y + ch * 0.5);
      } else if (g === 5) { // Μ / Ν
        c.moveTo(px, y + ch * 0.5); c.lineTo(px, y - ch * 0.5); c.lineTo(px + cw, y + ch * 0.5); c.lineTo(px + cw, y - ch * 0.5);
      } else { // Ε
        c.moveTo(px + cw, y - ch * 0.5); c.lineTo(px, y - ch * 0.5); c.lineTo(px, y + ch * 0.5); c.lineTo(px + cw, y + ch * 0.5);
        c.moveTo(px, y); c.lineTo(px + cw * 0.75, y);
      }
      c.stroke();
      px += cw + 2.1;
    }
    c.restore();
  }

  // ---- 1. GİRİŞ (Ölçü & Usûl Usturlabı) ----
  function upgradeGiris(el) {
    const wrap = createStageAbove(el, 'giris', true);
    const btns = [...el.querySelectorAll('.olcu button')];
    let tgt = 0, glow = [1, 0, 0, 0];
    const sync = () => {
      const idx = btns.findIndex(b => b.getAttribute('aria-expanded') === 'true');
      tgt = idx >= 0 ? idx : 0;
    };
    el.addEventListener('click', () => setTimeout(sync, 8));
    sync();
    attachHqCanvas(wrap, (c, W, H, t, dt) => {
      const cx = W * 0.5, cy = H * 0.56;
      drawStars(c, W, H, t, 28, 13);
      [26, 44, 62, 80].forEach((r, i) => {
        glow[i] = lerpDt(glow[i], i === tgt ? 1 : 0, dt, 18);
        const rr = r * Math.min(1.05, H / 150);
        const rot = t * (0.24 - i * 0.04) * (i % 2 ? -1 : 1);
        c.strokeStyle = `rgba(229,182,100,${(0.20 + glow[i] * 0.72).toFixed(3)})`;
        c.lineWidth = 1.1 + glow[i] * 1.6;
        c.beginPath(); c.arc(cx, cy, rr, rot, rot + Math.PI * 1.72); c.stroke();
        const nx = cx + Math.cos(rot) * rr, ny = cy + Math.sin(rot) * rr;
        c.fillStyle = glow[i] > 0.4 ? '#FFF2CC' : 'rgba(229,182,100,0.45)';
        c.beginPath(); c.arc(nx, ny, 2.2 + glow[i] * 1.8, 0, 6.283); c.fill();
      });
      label(c, isEn() ? 'Verification Astrolabe · 4 Criteria' : 'Ölçü & Usûl Usturlabı', cx, 17, { accent: true, fs: 11 });
    });
  }

  // ---- 2. MEYDAN OKUMA (Tehaddî — 4 Basamak + Canlı Ses Rezonans Sahnesi) ----
  function upgradeMeydanOkuma(el) {
    const wrap = createStageAbove(el, 'meydan-okuma', true);
    let stepCur = 0, stepIdx = 0;
    const updateStep = () => {
      const idx = [...el.querySelectorAll('.steps button')].findIndex(b => b.getAttribute('aria-pressed') === 'true');
      stepIdx = idx >= 0 ? idx : 0;
    };
    el.addEventListener('click', () => setTimeout(updateStep, 8));
    updateStep();
    attachHqCanvas(wrap, (c, W, H, t, dt) => {
      stepCur = lerpDt(stepCur, stepIdx, dt, 18);
      const cx = W * 0.5, cy = H * 0.55;
      const dnBtn = el.querySelector('#dnBtn');
      const playing = dnBtn && dnBtn.getAttribute('aria-pressed') === 'true';
      const labels = isEn()
        ? ['Like statement · 52:34', '10 surahs · 11:13', '1 surah · 10:38', '1 surah & certainty · 2:23-24']
        : ['Benzeri söz · 52:34', '10 sure · 11:13', '1 sure · 10:38', 'Tek sure ve kesin haber · 2:23-24'];
      const radii = [Math.min(W * 0.34, 86), Math.min(W * 0.25, 64), Math.min(W * 0.17, 44), Math.min(W * 0.09, 24)];
      radii.forEach((r, i) => {
        const hi = Math.max(0, 1 - Math.abs(stepCur - i));
        const pulse = playing ? Math.sin(t * 5.2 - i * 0.8) * 3.5 : Math.sin(t * 1.6 - i) * 1.2;
        c.strokeStyle = `rgba(229,182,100,${(0.18 + hi * 0.74).toFixed(3)})`;
        c.lineWidth = 1.1 + hi * 1.8;
        c.beginPath(); c.arc(cx, cy, Math.max(8, r + pulse), 0, 6.283); c.stroke();
        if (i === 1 && hi > 0.2) {
          for (let k = 0; k < 10; k++) {
            const a = (k / 10) * 6.283 + t * 0.35;
            c.fillStyle = `rgba(244,218,162,${(0.8 * hi).toFixed(2)})`;
            c.beginPath(); c.arc(cx + Math.cos(a) * r, cy + Math.sin(a) * r, 2.3, 0, 6.283); c.fill();
          }
        }
      });
      for (let k = 0; k < (playing ? 3 : 1); k++) {
        const p = (t * (playing ? 0.65 : 0.25) + k * 0.33) % 1;
        c.strokeStyle = `rgba(245,212,132,${((1 - p) * (playing ? 0.38 : 0.18)).toFixed(3)})`; c.lineWidth = 1.2;
        c.beginPath(); c.arc(cx, cy, 14 + p * Math.min(W * 0.42, 108), 0, 6.283); c.stroke();
      }
      label(c, labels[Math.round(stepCur)] || labels[0], cx, 17, { accent: true, fs: 11 });
    });
  }

  // ---- 3. HİYEROGLİF (Rosetta 3 Tıklanabilir Kuşak + Hiyeratik Papirüs + Kum + 6-Glifli Kartuş + Rezonans Köprüsü) ----
  function upgradeHiyeroglif(el) {
    const vis = el.querySelector('#hyVis');
    const tl = el.querySelector('#hyTl');
    if (!vis || !tl) return;

    const arWords = (typeof S !== 'undefined' && S.ayet && S.ayet['44:29']) ? S.ayet['44:29'].ar.split(' ') : [];

    let stepIdx = 0, stepFade = 1, activeWord = '';
    let selBand = -1, hoverBand = -1;

    // 1) Osiris Papirüsü (BM EA 10188) ↔ Duhân 44:29 Canlı Kutup Tersinmesi & Rezonans Köprüsü (.hy-res-stage, 82px)
    const drawPolarityGlyph = (c, key, x, y, col) => {
      c.save();
      c.translate(x, y);
      c.strokeStyle = col; c.fillStyle = col; c.lineWidth = 1.5; c.lineCap = 'round'; c.lineJoin = 'round';
      if (key === 'gok') {
        // Mısır 'pt' gök kubbesi hiyeroglifi + düşen gözyaşı damlaları
        c.beginPath();
        c.moveTo(-12, -6); c.lineTo(12, -6);
        c.lineTo(12, 1); c.lineTo(9, -3); c.lineTo(-9, -3); c.lineTo(-12, 1); c.closePath();
        c.stroke();
        [-6, 0, 6].forEach((ox, i) => {
          c.beginPath(); c.arc(ox, 5 + (i % 2) * 3, 1.4, 0, 6.283); c.fill();
        });
      } else if (key === 'yer') {
        // Mısır 't3' yer/toprak şeridi + 3 mineral tanesi
        roundRect(c, -12, -4, 24, 3.5, 1.5); c.stroke();
        [-6, 0, 6].forEach(ox => {
          c.beginPath(); c.arc(ox, 4.5, 1.4, 0, 6.283); c.fill();
        });
      } else {
        // Ağlayan Wedjat / göz hiyeroglifi
        drawMonumentGlyph(c, 0, 0, -2, 22, col, 1.35);
        c.beginPath(); c.arc(-2, 9, 1.4, 0, 6.283); c.arc(3, 11, 1.3, 0, 6.283); c.fill();
      }
      c.restore();
    };

    const rd = el.querySelector('#hyRd');
    if (rd && !(rd.nextElementSibling && rd.nextElementSibling.classList.contains('hy-res-stage'))) {
      const resStage = document.createElement('div');
      resStage.className = 'hy-res-stage';
      resStage.setAttribute('aria-hidden', 'true');
      rd.after(resStage);
      attachHqCanvas(resStage, (c, W, H, t) => {
        const ts = redMotion() ? 2.2 : t;
        const en = isEn(), cy = H * 0.54;
        const map = {
          gok: { l: en ? '“Heaven” (+)' : '“gökler” (+)', r: arWords[3] || 'ٱلسَّمَآءُ', tr: en ? 'Heaven (wept not −)' : 'Gök (ağlamadı −)', col: '138,196,238' },
          yer: { l: en ? '“earth” (+)' : '“yer” (+)', r: arWords[4] || 'وَٱلْأَرْضُ', tr: en ? 'Earth (wept not −)' : 'Yer (ağlamadı −)', col: '218,182,126' },
          agla: { l: en ? '“weep” (+)' : '“ağlar” (+)', r: (arWords[0] ? arWords[0] + ' ' : '') + (arWords[1] || 'بَكَتْ'), tr: en ? 'did NOT weep (−)' : 'ağlamadı (−)', col: '229,182,100' }
        };
        const cur = map[activeWord];
        const rgb = cur ? cur.col : '229,182,100';
        const xL = Math.min(126, W * 0.27), xR = W - xL;

        // Sol: Papirüs BM EA 10188 rozeti + Mısır glifi
        drawPolarityGlyph(c, activeWord || 'agla', 24, cy - 2, '#D8BC84');
        fitLabel(c, en ? 'Papyrus BM EA 10188 (~305 BCE)' : 'Papirüs BM EA 10188 (~MÖ 305)', 44, 17, W * 0.42, { align: 'left', fs: 10, color: '#D8BC84', W });
        fitLabel(c, cur ? cur.l : (en ? '“Heaven & earth weep (+)”' : '“Gök ve yer ağlar (+)”'), 44, cy + 5, W * 0.36, { align: 'left', fs: 11, color: '#F4F1EA', W });

        // Orta: Canlı dalga köprüsü + kutup tersinmesi (+ ↔ −) mührü
        if (xR - xL > 44) {
          c.strokeStyle = `rgba(${rgb},${cur ? 0.52 : 0.26})`;
          c.lineWidth = cur ? 1.6 : 1.1;
          c.beginPath();
          for (let i = 0; i <= 44; i++) {
            const u = i / 44, x = lerp(xL, xR, u);
            const env = Math.sin(u * Math.PI);
            const y = cy + Math.sin(u * 10 - ts * 3.1) * (cur ? 8 : 4) * env;
            if (!i) c.moveTo(x, y); else c.lineTo(x, y);
          }
          c.stroke();
          for (let k = 0; k < (cur ? 4 : 2); k++) {
            const u = (ts * 0.34 + k / (cur ? 4 : 2)) % 1;
            const x = lerp(xL, xR, u);
            const y = cy + Math.sin(u * 10 - ts * 3.1) * (cur ? 8 : 4) * Math.sin(u * Math.PI);
            c.fillStyle = `rgba(${rgb},${(0.35 + 0.6 * Math.sin(u * Math.PI)).toFixed(2)})`;
            c.beginPath(); c.arc(x, y, cur ? 2.3 : 1.6, 0, 6.283); c.fill();
          }
          const mx = W * 0.5;
          roundRect(c, mx - 25, cy - 11, 50, 22, 11);
          c.fillStyle = 'rgba(14, 16, 22, 0.94)'; c.fill();
          c.strokeStyle = `rgba(${rgb}, 0.62)`; c.lineWidth = 1.1; c.stroke();
          fitLabel(c, '+  ↔  −', mx, cy, 46, { fs: 10, accent: true });
        }
        if (!cur) {
          fitLabel(c, en ? 'Tap an underlined word above' : 'Üstteki altı çizili kelimelere dokunun', W * 0.5, 17, W * 0.34, { fs: 9.5, color: '#C8C3B8', W });
        }

        // Sağ: Duhân 44:29 Arapça lafız + olumsuz hüküm (−)
        const arStr = cur ? cur.r : ((arWords[0] && arWords[1]) ? `${arWords[0]} ${arWords[1]}` : 'فَمَا بَكَتْ');
        arText(c, arStr, W - 56, cy - 6, 17, '#F5DFA8');
        fitLabel(c, cur ? `44:29 · ${cur.tr}` : (en ? 'Dukhan 44:29 · Wept NOT (−)' : 'Duhân 44:29 · Ağlamadı (−)'), W - 14, cy + 16, W * 0.42, { align: 'right', fs: 10, accent: true, W });
      }, true);
    }

    const syncState = () => {
      const btns = [...tl.querySelectorAll('button[data-i]')];
      const idx = btns.findIndex(b => b.getAttribute('aria-pressed') === 'true');
      const next = idx >= 0 ? idx : 0;
      if (next !== stepIdx) { stepIdx = next; stepFade = 0; hoverBand = -1; }
      const wBtn = el.querySelector('.hyw[aria-pressed="true"]');
      activeWord = wBtn ? (wBtn.dataset.k || '') : '';
      // #hyTx içindeki seçili kuşak çerçevesinden aktif bandı oku
      const tx = el.querySelector('#hyTx');
      if (tx && (stepIdx === 1 || stepIdx === 4)) {
        const cards = [...tx.querySelectorAll('.read > div')];
        const bIdx = cards.findIndex(d => (d.getAttribute('style') || '').includes('border-color'));
        if (bIdx >= 0) selBand = bIdx;
      }
    };
    const onClick = () => setTimeout(syncState, 8);
    el.addEventListener('click', onClick);
    cleanup.push(() => el.removeEventListener('click', onClick));
    syncState();

    // 2) #hyVis Kardeş Sarmalayıcı + Tıklanabilir 3 Kuşaklı Rosetta & 7-Duraklı Müze Sahnesi
    let host = vis.parentElement && vis.parentElement.classList.contains('hy-vis-host') ? vis.parentElement : null;
    if (!host) {
      host = document.createElement('div');
      host.className = 'hy-vis-host';
      vis.parentNode.insertBefore(host, vis);
      host.appendChild(vis);
    }

    const STONE_POLY = [
      [0.24, 0.08], [0.56, 0.05], [0.77, 0.14], [0.83, 0.30],
      [0.85, 0.88], [0.76, 0.93], [0.20, 0.93], [0.16, 0.78], [0.18, 0.20]
    ];
    const BAND_YR = [[0.14, 0.37], [0.39, 0.64], [0.66, 0.90]];

    const hq = attachHqCanvas(host, (c, W, H, t, dt, cv) => {
      stepFade = lerpDt(stepFade, 1, dt, 18);
      const cx = W * 0.5, cy = H * 0.5, S0 = Math.min(W, H);
      const bg = c.createRadialGradient(cx, cy * 0.9, S0 * 0.06, cx, cy, S0 * 0.78);
      bg.addColorStop(0, '#1B1813'); bg.addColorStop(1, '#080A0F');
      c.fillStyle = bg; c.fillRect(0, 0, W, H);

      const s = stepIdx;
      if (cv) cv.style.cursor = (s === 1 || s === 4) && hoverBand >= 0 ? 'pointer' : 'default';

      c.save();
      c.globalAlpha = 0.28 + 0.72 * stepFade;

      if (s === 0) {
        // MÖ 305: Ahşap makaralar arasında açılan dokulu Nil papirüsü + sağdan sola yazılan 5 satır hiyeratik mürekkep
        const unroll = 0.86 + 0.14 * stepFade;
        const pw = S0 * 0.74 * unroll, ph = S0 * 0.52;
        const x0 = cx - pw * 0.5, y0 = cy - ph * 0.52;
        // Papirüs gövdesi + lif dokusu
        const pg = c.createLinearGradient(x0, y0, x0, y0 + ph);
        pg.addColorStop(0, '#D8BC84'); pg.addColorStop(0.5, '#CCA96C'); pg.addColorStop(1, '#B89254');
        roundRect(c, x0, y0, pw, ph, 4);
        c.fillStyle = pg; c.fill();
        c.save();
        roundRect(c, x0, y0, pw, ph, 4); c.clip();
        c.strokeStyle = 'rgba(110, 74, 30, 0.16)'; c.lineWidth = 1;
        for (let fy = y0 + 5; fy < y0 + ph; fy += 7) { c.beginPath(); c.moveTo(x0, fy); c.lineTo(x0 + pw, fy); c.stroke(); }
        for (let fx = x0 + 8; fx < x0 + pw; fx += 13) { c.beginPath(); c.moveTo(fx, y0); c.lineTo(fx, y0 + ph); c.stroke(); }
        // 5 satır canlı yazılan hiyeratik kaligrafi (sağdan sola döngüsel kamış kalem izi)
        const cycle = (t * 0.34) % 5.8;
        for (let r = 0; r < 5; r++) {
          const ry = y0 + ph * (0.19 + r * 0.16);
          const rowProg = redMotion() ? 1 : cl01(cycle - r * 0.75 + 0.35);
          drawCursiveRow(c, x0 + pw - 12, ry, pw - 24, 5.2, 41 + r * 29, 1, 'rgba(68,40,16,0.26)', 1.1);
          drawCursiveRow(c, x0 + pw - 12, ry, pw - 24, 5.2, 41 + r * 29, rowProg, '#2E1808', 1.45);
          if (!redMotion() && rowProg > 0.02 && rowProg < 0.98) {
            const nibX = (x0 + pw - 12) - (pw - 24) * rowProg;
            const ng = c.createRadialGradient(nibX, ry, 0.5, nibX, ry, 9);
            ng.addColorStop(0, 'rgba(255,224,148,0.85)'); ng.addColorStop(1, 'rgba(255,224,148,0)');
            c.fillStyle = ng; c.beginPath(); c.arc(nibX, ry, 9, 0, 6.283); c.fill();
          }
        }
        c.restore();
        // Sol ve sağ ahşap parşömen makaraları
        [x0 - 5, x0 + pw - 3].forEach(rx => {
          roundRect(c, rx, y0 - 6, 8, ph + 12, 4);
          c.fillStyle = '#7A552C'; c.fill();
          c.strokeStyle = 'rgba(255,228,176,0.32)'; c.lineWidth = 0.9; c.stroke();
        });
        fitLabel(c, isEn() ? 'BM EA 10188 · Osiris Lament' : 'BM EA 10188 · Osiris Ağıdı', cx, 14, W - 18, { fs: 9.8, color: '#D8BC84', W });
        fitLabel(c, isEn() ? '~305 BCE · Hieratic Papyrus' : 'MÖ 305 · Hiyeratik Papirüs', cx, H - 13, W - 18, { accent: true, fs: 10, W });

      } else if (s === 1 || s === 4) {
        // MÖ 196 & 1799: Gerçek Kırık Bazalt Rosetta Taşı + 24 Oyma Hiyeroglif + 7 Satır Demotik + 9 Satır Yunanca + Tıklanabilir 3 Kuşak!
        const drawStonePath = () => {
          c.beginPath();
          STONE_POLY.forEach(([ux, uy], i) => {
            const px = ux * W, py = uy * (H - 12);
            if (!i) c.moveTo(px, py); else c.lineTo(px, py);
          });
          c.closePath();
        };
        // Dış bazalt kırık pah gölgesi
        c.save();
        c.translate(3, 4);
        drawStonePath();
        c.fillStyle = 'rgba(0,0,0,0.62)'; c.fill();
        c.restore();

        drawStonePath();
        const sg = c.createLinearGradient(W * 0.16, 0, W * 0.84, H);
        sg.addColorStop(0, '#363A43'); sg.addColorStop(0.5, '#252830'); sg.addColorStop(1, '#1A1C22');
        c.fillStyle = sg; c.fill();
        c.strokeStyle = 'rgba(229,182,100,0.38)'; c.lineWidth = 1.2; c.stroke();

        c.save();
        drawStonePath();
        c.clip();

        // Granodiyorit mineral benekleri
        const mr = mkRng(91);
        for (let i = 0; i < 110; i++) {
          const mx = W * (0.16 + mr() * 0.7), my = (H - 12) * (0.06 + mr() * 0.88);
          c.fillStyle = mr() > 0.5 ? 'rgba(220,226,238,0.12)' : 'rgba(0,0,0,0.28)';
          c.fillRect(mx, my, 1.3, 1.3);
        }

        const autoBand = selBand >= 0 ? selBand : (hoverBand >= 0 ? hoverBand : (redMotion() ? 0 : Math.floor(t * 0.75) % 3));
        const activeB = hoverBand >= 0 ? hoverBand : (selBand >= 0 ? selBand : autoBand);
        const Hst = H - 12;

        // Seçili/üzerinde durulan kuşak altın arka aydınlatması
        BAND_YR.forEach(([u0, u1], bi) => {
          const yTop = u0 * Hst, yBot = u1 * Hst;
          if (bi === activeB) {
            c.fillStyle = 'rgba(229, 182, 100, 0.15)';
            c.fillRect(W * 0.14, yTop, W * 0.72, yBot - yTop);
          }
          if (bi > 0) {
            c.strokeStyle = 'rgba(244,241,234,0.16)'; c.lineWidth = 0.8;
            c.beginPath(); c.moveTo(W * 0.16, yTop - 1.5); c.lineTo(W * 0.84, yTop - 1.5); c.stroke();
          }
        });

        // Kuşak 0: Hiyeroglif (14 satır — 3 sıra x 7 oyma anıtsal işaret + küçük kartuş)
        const b0Top = BAND_YR[0][0] * Hst, b0H = (BAND_YR[0][1] - BAND_YR[0][0]) * Hst;
        const col0 = activeB === 0 ? '#F4CE82' : 'rgba(226,222,212,0.72)';
        const gs = Math.min(W * 0.064, b0H * 0.27);
        for (let r = 0; r < 3; r++) {
          const ry = b0Top + b0H * (0.24 + r * 0.30);
          for (let k = 0; k < 7; k++) {
            const gx = W * (0.24 + k * 0.088);
            if (r === 1 && k >= 3 && k <= 5) {
              if (k === 3) {
                roundRect(c, gx - gs * 0.55, ry - gs * 0.48, W * 0.176 + gs * 1.1, gs * 0.96, gs * 0.46);
                c.strokeStyle = activeB === 0 ? '#FFE29E' : 'rgba(229,182,100,0.62)';
                c.lineWidth = 1.1; c.stroke();
              }
              drawMonumentGlyph(c, [8, 6, 7][k - 3], gx, ry, gs * 0.82, col0, 1.05);
            } else {
              drawMonumentGlyph(c, (r * 5 + k * 3) % 12, gx, ry, gs * 0.9, col0, 1.05);
            }
          }
        }

        // Kuşak 1: Demotik (32 satır — 7 sık satır işlek kamış yazısı)
        const b1Top = BAND_YR[1][0] * Hst, b1H = (BAND_YR[1][1] - BAND_YR[1][0]) * Hst;
        const col1 = activeB === 1 ? '#F4CE82' : 'rgba(222,218,208,0.64)';
        for (let r = 0; r < 7; r++) {
          const ry = b1Top + b1H * (0.13 + r * 0.125);
          drawCursiveRow(c, W * 0.81, ry, W * 0.62, 2.8, 107 + r * 37, 1, col1, activeB === 1 ? 1.25 : 0.95);
        }

        // Kuşak 2: Yunanca (54 satır — 8 sık satır oyma Yunan epigrafisi)
        const b2Top = BAND_YR[2][0] * Hst, b2H = (BAND_YR[2][1] - BAND_YR[2][0]) * Hst;
        const col2 = activeB === 2 ? '#F4CE82' : 'rgba(216,214,206,0.58)';
        for (let r = 0; r < 8; r++) {
          const ry = b2Top + b2H * (0.12 + r * 0.112);
          drawGreekEpigraphyRow(c, W * 0.20, ry, W * 0.60 - (r % 3) * 6, 211 + r * 43, col2, activeB === 2 ? 1.15 : 0.9);
        }

        // 1799 Reşid keşfi: taş kabartmasının üzerinden geçen sıcak fener ışık huzmesi
        if (s === 4 && !redMotion()) {
          const lx = W * (0.15 + 0.70 * (0.5 + 0.5 * Math.sin(t * 1.05)));
          const lg = c.createRadialGradient(lx, cy * 0.9, 4, lx, cy * 0.9, S0 * 0.42);
          lg.addColorStop(0, 'rgba(255,226,162,0.22)');
          lg.addColorStop(1, 'rgba(255,226,162,0)');
          c.fillStyle = lg; c.fillRect(0, 0, W, H);
        }
        c.restore();

        const bNames = isEn()
          ? ['Hieroglyphic · 14 lines', 'Demotic · 32 lines', 'Greek · 54 lines']
          : ['Hiyeroglif · 14 satır', 'Demotik · 32 satır', 'Yunanca · 54 satır'];
        if (s === 4) {
          fitLabel(c, isEn() ? '15 July 1799 · Rosetta Discovery' : '15 Temmuz 1799 · Reşid Keşfi', cx, 13, W - 18, { fs: 9.5, color: '#D8BC84', W });
        }
        fitLabel(c, bNames[activeB] + (selBand < 0 ? (isEn() ? ' (tap block)' : ' (bloğa dokunun)') : ''), cx, H - 13, W - 16, { accent: true, fs: 10, W });

      } else if (s === 2) {
        // MS 4. yy sonrası: Tapınak pilon duvarındaki 18 oyma hiyeroglifin rüzgârla savrulan çöl kumuna gömülmesi
        c.fillStyle = '#211A12';
        c.beginPath();
        c.moveTo(W * 0.14, H * 0.84); c.lineTo(W * 0.20, H * 0.16);
        c.lineTo(W * 0.80, H * 0.16); c.lineTo(W * 0.86, H * 0.84);
        c.closePath(); c.fill();
        c.strokeStyle = 'rgba(218,182,126,0.26)'; c.lineWidth = 1; c.stroke();

        const riseCyc = redMotion() ? 0.65 : (0.35 + 0.42 * (0.5 - 0.5 * Math.cos(t * 0.65)));
        const duneY = H * (0.74 - riseCyc * 0.34);
        const gs = S0 * 0.095;
        for (let r = 0; r < 3; r++) {
          for (let k = 0; k < 5; k++) {
            const gx = W * (0.26 + k * 0.12), gy = H * (0.27 + r * 0.18);
            const fade = cl01((duneY + 14 - gy) / 28);
            drawMonumentGlyph(c, (r * 4 + k * 2) % 12, gx, gy, gs, `rgba(224,188,124,${(0.16 + 0.52 * fade).toFixed(2)})`, 1.2);
          }
        }
        // Savrulan kum taneleri
        const sr = mkRng(63);
        for (let i = 0; i < 42; i++) {
          const px = ((sr() * W + t * (44 + sr() * 38)) % (W + 20)) - 10;
          const py = H * (0.18 + sr() * 0.68) + Math.sin(t * 2 + i) * 3;
          c.fillStyle = `rgba(218,180,118,${(0.22 + sr() * 0.36).toFixed(2)})`;
          c.beginPath(); c.arc(px, py, 0.9 + sr() * 1.1, 0, 6.283); c.fill();
        }
        // İki katmanlı yükselen kumul örtüsü
        [0, 1].forEach(layer => {
          const base = duneY + layer * 18;
          const dg = c.createLinearGradient(0, base - 10, 0, H);
          dg.addColorStop(0, layer ? '#6B5030' : 'rgba(158,120,72,0.88)');
          dg.addColorStop(1, '#1C140C');
          c.fillStyle = dg;
          c.beginPath(); c.moveTo(0, H);
          for (let x = 0; x <= W; x += 12) {
            const wy = base + Math.sin(x * 0.025 + t * (0.7 + layer * 0.3) + layer * 2) * 7;
            c.lineTo(x, wy);
          }
          c.lineTo(W, H); c.closePath(); c.fill();
        });
        fitLabel(c, isEn() ? '394 CE Philae → 1822 (~1,400 Yrs)' : 'MS 394 Philae → 1822 (~1.400 Yıl)', cx, 14, W - 18, { fs: 9.8, color: '#D8BC84', W });
        fitLabel(c, isEn() ? 'After 4th c. CE · Script Buried' : 'MS 4. yy sonrası · Yazı Kuma Gömüldü', cx, H - 13, W - 18, { accent: true, fs: 10, W });

      } else if (s === 3) {
        // 610–632: Karanlık unutuluş çağında gömülü kalıntıların üzerinde Duhân 44:29 Arapça hat levhası
        drawStars(c, W, H * 0.62, t, 34, 77);
        const hy = H * 0.68;
        // Altta kum altında sessiz hiyeroglif gölgeleri
        c.fillStyle = '#18130D'; c.fillRect(0, hy, W, H - hy);
        for (let k = 0; k < 6; k++) {
          drawMonumentGlyph(c, k * 2, W * (0.18 + k * 0.128), hy + 18, S0 * 0.075, 'rgba(180,146,96,0.14)', 1);
        }
        c.strokeStyle = 'rgba(229,182,100,0.45)'; c.lineWidth = 1.1;
        c.beginPath(); c.moveTo(14, hy); c.lineTo(W - 14, hy); c.stroke();

        // Üstte ışıldayan Mushaf ayet madalyonu
        const pulse = 0.5 + 0.5 * Math.sin(t * 1.4);
        const gl = c.createRadialGradient(cx, H * 0.38, 6, cx, H * 0.38, S0 * 0.42);
        gl.addColorStop(0, `rgba(229,182,100,${(0.20 + pulse * 0.08).toFixed(3)})`);
        gl.addColorStop(1, 'rgba(229,182,100,0)');
        c.fillStyle = gl; c.fillRect(0, 0, W, hy);

        roundRect(c, W * 0.09, H * 0.18, W * 0.82, H * 0.38, 10);
        c.fillStyle = 'rgba(18, 16, 13, 0.92)'; c.fill();
        c.strokeStyle = 'rgba(229,182,100,0.62)'; c.lineWidth = 1.3; c.stroke();

        const snippet = arWords.length >= 5
          ? `${arWords[0]} ${arWords[1]} … ${arWords[3]} ${arWords[4]}`
          : 'فَمَا بَكَتْ … ٱلسَّمَآءُ وَٱلْأَرْضُ';
        arText(c, snippet, cx, H * 0.37, Math.max(15, S0 * 0.084), '#F7E7C4');
        fitLabel(c, isEn() ? 'Living readers in 7th c.: 0' : '7. yy’da dünyada okuyan: 0 kişi', cx, 14, W - 18, { fs: 9.8, color: '#D8BC84', W });
        fitLabel(c, isEn() ? '610–632 · Ad-Dukhan 44:29' : '610–632 · Duhân 44:29 Nüzulü', cx, H - 13, W - 18, { accent: true, fs: 10, W });

      } else if (s === 5) {
        // Thomas Young: Kartuş içindeki [P - T - O - L] işaretlerinden Yunan [Π - Τ - Ο - Λ] seslerine canlı fonetik yaylar
        const glyphIds = [8, 6, 9, 7]; // P (hasır), T (somun), O (kement), L (oturan aslan)
        const grLetters = ['Π (P)', 'Τ (T)', 'Ο (O)', 'Λ (L)'];
        const yTop = H * 0.30, yBot = H * 0.72;
        const act = redMotion() ? 3 : Math.floor(t * 1.5) % 4;

        // Üst yarım kartuş çerçevesi
        roundRect(c, W * 0.12, yTop - 22, W * 0.76, 44, 22);
        c.fillStyle = 'rgba(38,41,48,0.9)'; c.fill();
        c.strokeStyle = 'rgba(229,182,100,0.72)'; c.lineWidth = 1.6; c.stroke();

        glyphIds.forEach((gid, i) => {
          const x = W * (0.23 + i * 0.18);
          const hi = i === act;
          drawMonumentGlyph(c, gid, x, yTop, S0 * 0.105, hi ? '#FFF0C2' : 'rgba(229,182,100,0.62)', hi ? 1.7 : 1.2);
          // Fonetik eşleşme yayı
          c.strokeStyle = hi ? 'rgba(245,208,125,0.92)' : 'rgba(229,182,100,0.22)';
          c.lineWidth = hi ? 1.8 : 1;
          c.setLineDash(hi ? [] : [3, 4]);
          c.beginPath();
          c.moveTo(x, yTop + 23);
          c.quadraticCurveTo(x + (i - 1.5) * 8, (yTop + yBot) * 0.5, x, yBot - 15);
          c.stroke();
          c.setLineDash([]);
          if (hi && !redMotion()) {
            const p = (t * 1.5) % 1;
            const py = lerp(yTop + 23, yBot - 15, p);
            c.fillStyle = '#FFF3CE';
            c.beginPath(); c.arc(x, py, 3, 0, 6.283); c.fill();
          }
          roundRect(c, x - 20, yBot - 13, 40, 24, 6);
          c.fillStyle = hi ? 'rgba(229,182,100,0.22)' : 'rgba(255,255,255,0.04)'; c.fill();
          c.strokeStyle = hi ? '#EBC983' : 'rgba(244,241,234,0.22)'; c.lineWidth = 1; c.stroke();
          fitLabel(c, grLetters[i], x, yBot, 38, { fs: 10, accent: hi });
        });
        fitLabel(c, isEn() ? 'Thomas Young · Phonetic Values' : 'Thomas Young · Ses Değeri Eşleşmesi', cx, H - 13, W - 18, { accent: true, fs: 10, W });

      } else {
        // 1822 Champollion: Granit zemin üzerinde tam Kraliyet Kartuşu (6 oyma hiyeroglif tek tek ses halkalarıyla çözülür!)
        const mr = mkRng(55);
        for (let i = 0; i < 85; i++) {
          c.fillStyle = mr() > 0.5 ? 'rgba(220,225,235,0.08)' : 'rgba(0,0,0,0.25)';
          c.fillRect(mr() * W, mr() * (H - 22), 1.4, 1.4);
        }
        const cw = W * 0.80, ch = S0 * 0.30, x0 = cx - cw * 0.52, y0 = cy - ch * 0.58;
        // Kartuş çift ip halkası + sağ shen düğümü dikmesi
        roundRect(c, x0, y0, cw, ch, ch * 0.5);
        c.fillStyle = 'rgba(26, 29, 36, 0.94)'; c.fill();
        c.strokeStyle = '#E5B664'; c.lineWidth = 2.4; c.stroke();
        roundRect(c, x0 + 4, y0 + 4, cw - 8, ch - 8, (ch - 8) * 0.5);
        c.strokeStyle = 'rgba(229,182,100,0.38)'; c.lineWidth = 1; c.stroke();
        const knotX = x0 + cw + 5;
        c.strokeStyle = '#E5B664'; c.lineWidth = 2.8;
        c.beginPath(); c.moveTo(knotX, y0 + 2); c.lineTo(knotX, y0 + ch - 2); c.stroke();

        // Kartuş içindeki 6 gerçek temsilî Ptolemaios hiyeroglifi + ses karşılıkları
        const cartGlyphs = [
          [8, 'P'], [6, 'T'], [9, 'O'], [7, 'L'], [11, 'M'], [10, 'S']
        ];
        const unlocked = redMotion() ? 6 : ((t * 1.45) % 7.2);
        cartGlyphs.forEach(([gid, snd], i) => {
          const gx = x0 + cw * (0.13 + i * 0.148), gy = y0 + ch * 0.5;
          const on = unlocked >= i;
          const justNow = Math.abs(unlocked - i - 0.35) < 0.45;
          if (justNow && !redMotion()) {
            c.strokeStyle = 'rgba(255,232,168,0.55)'; c.lineWidth = 1.2;
            c.beginPath(); c.arc(gx, gy, S0 * 0.085, 0, 6.283); c.stroke();
          }
          drawMonumentGlyph(c, gid, gx, gy, S0 * 0.105, on ? '#FFF0C2' : 'rgba(205,200,190,0.35)', on ? 1.65 : 1.1);
          fitLabel(c, snd, gx, y0 + ch + 16, 22, { fs: 10, accent: on, color: on ? '#EBC983' : 'rgba(244,241,234,0.35)' });
        });
        fitLabel(c, isEn() ? '27 Sept 1822 · Champollion Deciphers Cartouche' : '27 Eylül 1822 · Champollion Kartuş Çözümü', cx, H - 13, W - 18, { accent: true, fs: 10, W });
      }
      c.restore();
    }, true);

    // Rosetta Taşı 3 kuşağı üzerinde fare/dokunma etkileşimini orijinal .hyros düğmelerine ilet!
    if (hq && hq.canvas) {
      const bandAtEvent = e => {
        if (stepIdx !== 1 && stepIdx !== 4) return -1;
        const r = hq.canvas.getBoundingClientRect();
        if (!r.width || !r.height) return -1;
        const ux = (e.clientX - r.left) / r.width;
        const uy = (e.clientY - r.top) / Math.max(1, r.height - 12);
        if (ux < 0.15 || ux > 0.86) return -1;
        for (let bi = 0; bi < BAND_YR.length; bi++) {
          if (uy >= BAND_YR[bi][0] && uy <= BAND_YR[bi][1]) return bi;
        }
        return -1;
      };
      hq.canvas.addEventListener('pointermove', e => {
        hoverBand = bandAtEvent(e);
      });
      hq.canvas.addEventListener('pointerleave', () => {
        hoverBand = -1;
      });
      hq.canvas.addEventListener('click', e => {
        const bi = bandAtEvent(e);
        if (bi < 0) return;
        selBand = bi;
        const targetRect = vis.querySelector(`.hyros[data-b="${bi}"]`);
        if (targetRect) {
          targetRect.dispatchEvent(new MouseEvent('click', { bubbles: true }));
        }
      });
    }
  }

  // ---- 4. KORUNMUŞLUK / MUSHAF (540–800 C-14 Olasılık Eğrisi) ----
  function upgradeKorunmusluk(el) {
    const wrap = createStageAbove(el, 'korunmusluk', true);
    let selLo = 568, selHi = 645, curLo = 568, curHi = 645, hasSel = false;
    const sync = () => {
      const btn = el.querySelector('.bar[aria-pressed="true"]');
      if (btn && typeof S !== 'undefined' && S.mushaf) {
        const m = S.mushaf.find(x => x.no === +btn.dataset.n);
        if (m && m.r) { selLo = m.r[0]; selHi = m.r[1]; hasSel = true; return; }
      }
      hasSel = false;
    };
    el.addEventListener('click', () => setTimeout(sync, 10));
    sync();
    attachHqCanvas(wrap, (c, W, H, t, dt) => {
      curLo = lerpDt(curLo, selLo, dt, 18);
      curHi = lerpDt(curHi, selHi, dt, 18);
      const lo = 540, hi = 800, xOf = y => 28 + ((y - lo) / (hi - lo)) * (W - 56);
      const base = H - 28;
      c.strokeStyle = 'rgba(244,241,234,0.18)'; c.lineWidth = 1;
      c.beginPath(); c.moveTo(28, base); c.lineTo(W - 28, base); c.stroke();
      [622, 719].forEach(yr => {
        const x = xOf(yr);
        c.strokeStyle = 'rgba(229,182,100,0.52)'; c.setLineDash([3, 4]);
        c.beginPath(); c.moveTo(x, 26); c.lineTo(x, base); c.stroke();
        c.setLineDash([]);
        label(c, String(yr), x, base + 12, { fs: 10, color: '#EBC983' });
      });
      if (typeof S !== 'undefined' && S.mushaf) {
        c.beginPath(); c.moveTo(28, base);
        for (let px = 0; px <= 64; px++) {
          const yr = lo + (px / 64) * (hi - lo);
          let cnt = 0;
          for (const m of S.mushaf) if (m.r && yr >= m.r[0] && yr <= m.r[1]) cnt++;
          const x = xOf(yr), y = base - Math.min(H - 54, cnt * 3.5);
          c.lineTo(x, y);
        }
        c.lineTo(W - 28, base); c.closePath();
        c.fillStyle = 'rgba(229,182,100,0.14)'; c.fill();
        c.strokeStyle = 'rgba(229,182,100,0.44)'; c.lineWidth = 1.2; c.stroke();
      }
      if (hasSel) {
        const mid = (curLo + curHi) * 0.5, sig = Math.max(8, (curHi - curLo) * 0.36);
        c.beginPath(); c.moveTo(xOf(lo), base);
        for (let px = 0; px <= 68; px++) {
          const yr = lo + (px / 68) * (hi - lo);
          const g = Math.exp(-Math.pow((yr - mid) / sig, 2));
          c.lineTo(xOf(yr), base - g * (H - 52));
        }
        c.lineTo(xOf(hi), base); c.closePath();
        c.fillStyle = 'rgba(229,182,100,0.30)'; c.fill();
        c.strokeStyle = '#F2CE82'; c.lineWidth = 1.9; c.stroke();
        label(c, `${Math.round(curLo)}–${Math.round(curHi)}`, xOf(mid), 16, { accent: true, fs: 11 });
      } else {
        const scanYr = 575 + (0.5 + 0.5 * Math.sin(t * 0.9)) * 165;
        const sx = xOf(scanYr);
        c.strokeStyle = 'rgba(244,218,162,0.35)'; c.lineWidth = 1.2;
        c.beginPath(); c.moveTo(sx, 28); c.lineTo(sx, base); c.stroke();
        label(c, isEn() ? 'C-14 Dating Envelope (540–800 CE)' : 'Karbon-14 Dağılım Zarfı (540–800)', W * 0.5, 16, { accent: true, fs: 11 });
      }
    });
  }

  // ---- 5. SAYISAL (7 Örnek Geometrik Oran Sahnesi) ----
  function upgradeSayisal(el) {
    const wrap = createStageAbove(el, 'sayisal', true);
    let idx = 0, blend = 0;
    const sync = () => {
      const i = [...el.querySelectorAll('.ib')].findIndex(b => b.getAttribute('aria-pressed') === 'true');
      idx = i >= 0 ? i : 0;
    };
    el.addEventListener('click', () => setTimeout(sync, 8));
    sync();
    attachHqCanvas(wrap, (c, W, H, t, dt) => {
      blend = lerpDt(blend, idx, dt, 18);
      const cx = W * 0.5, cy = H * 0.56, R = Math.min(W, H) * 0.34;
      const i = Math.round(blend);
      if (i === 0) {
        c.strokeStyle = 'rgba(229,182,100,0.58)'; c.lineWidth = 1.4;
        c.beginPath(); c.arc(cx, cy, R, 0, 6.283); c.stroke();
        for (let k = 0; k < 12; k++) {
          const a = k * (6.283 / 12);
          c.beginPath(); c.moveTo(cx + Math.cos(a) * (R - 5), cy + Math.sin(a) * (R - 5));
          c.lineTo(cx + Math.cos(a) * R, cy + Math.sin(a) * R); c.stroke();
        }
        const a = t * 1.1;
        c.beginPath(); c.arc(cx + Math.cos(a) * R, cy + Math.sin(a) * R, 4.5, 0, 6.283);
        c.fillStyle = '#EBC983'; c.fill();
        label(c, 'yevm (tekil) · 365', cx, 17, { accent: true, fs: 11 });
      } else if (i === 1) {
        const wave = Math.floor(t * 9) % 30;
        for (let r = 0; r < 3; r++) for (let k = 0; k < 10; k++) {
          const n = r * 10 + k;
          const x = cx - 90 + k * 20, y = cy - 18 + r * 18;
          c.fillStyle = k < 9 ? (n === wave ? '#FFF2C6' : 'rgba(229,182,100,0.75)') : 'rgba(138,196,238,0.82)';
          c.beginPath(); c.arc(x, y, n === wave ? 5.2 : 4, 0, 6.283); c.fill();
        }
        label(c, 'eyyâm 27 + yevmeyn 3 = 30', cx, 17, { accent: true, fs: 11 });
      } else if (i === 2) {
        [0.58, 0.96].forEach((m, k) => {
          const a0 = t * (k ? 0.7 : -0.9);
          c.strokeStyle = k ? 'rgba(229,182,100,0.72)' : 'rgba(138,196,238,0.72)'; c.lineWidth = 1.6;
          c.beginPath(); c.arc(cx, cy, R * m, a0, a0 + 5.1); c.stroke();
        });
        label(c, 'sene · 19 yıllık Meton devri', cx, 17, { accent: true, fs: 11 });
      } else if (i === 3) {
        c.strokeStyle = 'rgba(229,182,100,0.48)'; c.lineWidth = 1.4;
        c.beginPath(); c.arc(cx, cy, R, 0, 6.283); c.stroke();
        const a = t * 1.15;
        c.beginPath(); c.arc(cx + Math.cos(a) * R, cy + Math.sin(a) * R, 6, 0, 6.283);
        c.fillStyle = '#DCE2EC'; c.fill();
        label(c, 'kamer · 27 gün', cx, 17, { accent: true, fs: 11 });
      } else if (i === 4) {
        for (let k = 0; k < 12; k++) {
          const a = (k / 12) * 6.283 - Math.PI / 2;
          const on = k === Math.floor(t * 3) % 12;
          c.strokeStyle = on ? '#FFF0C2' : 'rgba(244,241,234,0.34)';
          c.lineWidth = on ? 2.6 : 1.8;
          c.beginPath(); c.moveTo(cx + Math.cos(a) * R * 0.56, cy + Math.sin(a) * R * 0.56);
          c.lineTo(cx + Math.cos(a) * R, cy + Math.sin(a) * R); c.stroke();
        }
        label(c, 'şehr (tekil) · 12', cx, 17, { accent: true, fs: 11 });
      } else if (i === 5) {
        const pulse = Math.sin(t * 1.6) * 2;
        c.strokeStyle = '#E5B664'; c.lineWidth = 1.6;
        c.beginPath(); c.arc(cx, cy, R * 0.86 + pulse, 0, 6.283); c.stroke();
        c.setLineDash([4, 4]); c.strokeStyle = 'rgba(244,241,234,0.52)';
        c.beginPath(); c.arc(cx, cy, R * 0.72, 0, 6.283); c.stroke(); c.setLineDash([]);
        label(c, 'şems · 33 / 32', cx, 17, { accent: true, fs: 11 });
      } else {
        const bw = Math.min(W - 80, 320), x0 = cx - bw / 2, y = cy - 12;
        const landW = bw * (12 / 44);
        roundRect(c, x0, y, landW, 24, 6); c.fillStyle = '#C99658'; c.fill();
        roundRect(c, x0 + landW + 4, y, bw - landW - 4, 24, 6); c.fillStyle = '#2A6A94'; c.fill();
        label(c, '12', x0 + landW * 0.5, y + 12, { fs: 10.5 });
        label(c, '32', x0 + landW + 4 + (bw - landW - 4) * 0.5, y + 12, { fs: 10.5 });
        label(c, 'el-berr 12 / el-bahr 32 = 0,375', cx, 17, { accent: true, fs: 11 });
      }
    });
  }

  // ---- 6. ÖRÜMCEK (Etkileşimli ağ koparma kanvası korunur + canlı yapısal bütünlük çubuğu) ----
  function upgradeOrumcek(el) {
    const ctrl = el.querySelector('.ctrl'), orN = el.querySelector('#orN');
    if (!ctrl || !orN || ctrl.querySelector('.or-integrity')) return;
    const box = document.createElement('div');
    box.className = 'or-integrity';
    box.innerHTML = `<div class="or-integrity-head"><span>${isEn() ? 'Structural integrity' : 'Ağ bütünlüğü'}</span><strong id="orPct">100%</strong></div><div class="or-integrity-track"><div class="or-integrity-fill" id="orFill"></div></div>`;
    ctrl.appendChild(box);
    const pctEl = box.querySelector('#orPct'), fillEl = box.querySelector('#orFill');
    const sync = () => {
      const broken = parseInt(orN.textContent || '0', 10) || 0;
      const pct = Math.max(0, Math.round(100 - broken * 2.2));
      pctEl.textContent = pct + '%';
      fillEl.style.width = pct + '%';
    };
    const mo = new MutationObserver(sync);
    mo.observe(orN, { childList: true, characterData: true, subtree: true });
    cleanup.push(() => mo.disconnect());
    sync();
  }

  // ---- 7. FİRAVUN (1881 DB320 -> 1898 KV35 -> 1907 Sargı & Tuz Bulgusu -> 1975 Radyografi & Endoskopi) ----
  function upgradeFiravun(el) {
    if (!el || el.querySelector('.mod-firavun-stage')) return;
    const wrap = createStageAbove(el, 'firavun', false);
    wrap.classList.add('mod-firavun-stage');
    let idx = 1, cur = 1;
    const w = [0, 1, 0, 0];
    const sync = () => {
      const i = [...el.querySelectorAll('#fl button')].findIndex(b => b.getAttribute('aria-pressed') === 'true');
      idx = i >= 0 ? i : 1;
    };
    const onClick = () => setTimeout(sync, 8);
    el.addEventListener('click', onClick);
    cleanup.push(() => el.removeEventListener('click', onClick));
    sync();

    attachHqCanvas(wrap, (c, W, H, t, dt) => {
      const ts = redMotion() ? 2.4 : t;
      const en = isEn();
      cur = lerpDt(cur, idx, dt, 15);
      for (let i = 0; i < 4; i++) w[i] = lerpDt(w[i], i === idx ? 1 : 0, dt, 15);

      const cx = W * 0.5, sceneBot = H * 0.72;

      // Sahne 0: 1881 Deyrülbahri (DB320) Kireçtaşı Uçurum Kesiti & Gizli Kuyu Şaftı
      if (w[0] > 0.01) {
        c.save(); c.globalAlpha = w[0];
        // Thebes kireçtaşı dağ profili
        const cg = c.createLinearGradient(0, 32, 0, sceneBot);
        cg.addColorStop(0, 'rgba(94, 72, 46, 0.55)'); cg.addColorStop(1, 'rgba(26, 20, 15, 0.92)');
        c.fillStyle = cg;
        c.beginPath();
        c.moveTo(16, sceneBot);
        c.lineTo(W * 0.16, 44); c.lineTo(W * 0.36, 40);
        c.lineTo(W * 0.42, 54); c.lineTo(W * 0.74, 36);
        c.lineTo(W - 16, sceneBot); c.closePath(); c.fill();
        c.strokeStyle = 'rgba(229,182,100,0.34)'; c.lineWidth = 1.1; c.stroke();

        // Dikey 11m kuyu şaftı + yatay gizli lahit galerisi (anikonik lahit kutuları)
        const sx = W * 0.39, gy = sceneBot - 30, gw = Math.min(230, W * 0.44);
        c.fillStyle = '#080A0F';
        roundRect(c, sx - 11, 50, 22, gy - 32, 4); c.fill();
        roundRect(c, sx - 11, gy - 16, gw, 28, 6); c.fill();
        c.strokeStyle = 'rgba(229,182,100,0.52)'; c.lineWidth = 1.2;
        c.strokeRect(sx - 10, 52, 20, gy - 36);
        roundRect(c, sx - 11, gy - 16, gw, 28, 6); c.stroke();

        // Kuyu boyunca inen keşif feneri darbesi + 2 kraliyet sedir lahdi
        const pulseU = redMotion() ? 0.78 : ((ts * 0.38) % 1);
        const lx = pulseU < 0.45 ? sx : lerp(sx, sx + gw - 28, (pulseU - 0.45) / 0.55);
        const ly = pulseU < 0.45 ? lerp(56, gy - 2, pulseU / 0.45) : gy - 2;
        const lg = c.createRadialGradient(lx, ly, 1, lx, ly, 26);
        lg.addColorStop(0, 'rgba(255,232,168,0.75)'); lg.addColorStop(1, 'rgba(229,182,100,0)');
        c.fillStyle = lg; c.beginPath(); c.arc(lx, ly, 26, 0, 6.283); c.fill();

        [0, 1].forEach(k => {
          const bx = sx + 26 + k * Math.min(92, gw * 0.42), by = gy - 8;
          roundRect(c, bx, by, Math.min(74, gw * 0.34), 14, 4);
          c.fillStyle = '#5A3E22'; c.fill();
          c.strokeStyle = '#E5B664'; c.lineWidth = 1.2; c.stroke();
        });
        fitLabel(c, en ? 'DB320 Shaft · Hidden for 12+ centuries' : 'DB320 Kuyu Şaftı · 12 asır gizli kalan kraliyet lahitleri', cx, sceneBot - 44, W - 36, { fs: 10, color: '#D8BC84', W });
        c.restore();
      }

      // Sahne 1: 1898 Krallar Vadisi (KV35 · Victor Loret · Merneptah & Metin Karşılaştırması)
      if (w[1] > 0.01) {
        c.save(); c.globalAlpha = w[1];
        // Merdivenli KV35 mezar koridoru + taş lahit mahfazası (insan silüetsiz)
        const vx = cx, vy = H * 0.46, vw = Math.min(260, W * 0.68), vh = 54;
        roundRect(c, vx - vw * 0.5, vy - vh * 0.5, vw, vh, 10);
        c.fillStyle = 'rgba(22, 20, 17, 0.94)'; c.fill();
        c.strokeStyle = 'rgba(229,182,100,0.58)'; c.lineWidth = 1.5; c.stroke();

        // İçeride sedir kraliyet tabutu ve keten sargı dokusu şeritleri (anikonik)
        const cw = vw * 0.72, ch = 24;
        roundRect(c, vx - cw * 0.5, vy - ch * 0.5, cw, ch, 12);
        c.fillStyle = '#3B2B1C'; c.fill();
        c.strokeStyle = '#EBC983'; c.lineWidth = 1.4; c.stroke();
        for (let b = -4; b <= 4; b++) {
          const sx = vx + b * (cw * 0.09);
          c.strokeStyle = 'rgba(244, 228, 194, 0.45)'; c.lineWidth = 1.2;
          c.beginPath(); c.moveTo(sx - 3, vy - ch * 0.44); c.lineTo(sx + 3, vy + ch * 0.44); c.stroke();
        }
        // Arkeolojik inceleme spotu
        const spotX = vx + Math.sin(ts * 1.2) * (cw * 0.34);
        const sg = c.createRadialGradient(spotX, vy, 2, spotX, vy, 38);
        sg.addColorStop(0, 'rgba(255,234,178,0.34)'); sg.addColorStop(1, 'rgba(255,234,178,0)');
        c.fillStyle = sg; c.beginPath(); c.arc(spotX, vy, 38, 0, 6.283); c.fill();

        fitLabel(c, en ? 'Exodus 14: Silent on body  ↔  Yunus 10:92: “We save you in body”' : 'Çıkış 14: Beden kaydı yok  ↔  Yûnus 10:92: “Bedenini kurtaracağız”', cx, vy + vh * 0.5 + 15, W - 28, { fs: 10, color: '#D8BC84', W });
        c.restore();
      }

      // Sahne 2: 8 Temmuz 1907 · G. Elliot Smith Sargı Açılışı & Deniz Tuzu/Natron Kristalleri
      if (w[2] > 0.01) {
        c.save(); c.globalAlpha = w[2];
        const py = H * 0.46, bw = Math.min(240, W * 0.62);
        // Açılan keten sargı şeritleri
        for (let k = 0; k < 5; k++) {
          const off = (k - 2) * 7;
          const peel = Math.sin(ts * 1.4 + k * 0.7) * 4;
          c.strokeStyle = `rgba(232, 212, 174, ${(0.36 + k * 0.10).toFixed(2)})`;
          c.lineWidth = 3.2; c.lineCap = 'round';
          c.beginPath();
          c.moveTo(cx - bw * 0.48, py + off);
          c.quadraticCurveTo(cx, py + off - 10 - peel, cx + bw * 0.46, py + off + peel * 0.8);
          c.stroke();
        }
        // Pirinç büyüteç halkası + 6 parlayan altıgen tuz kristali (NaCl / natron)
        const lx = cx + bw * 0.14, ly = py - 2, lr = 27;
        c.fillStyle = 'rgba(14, 22, 28, 0.88)';
        c.beginPath(); c.arc(lx, ly, lr, 0, 6.283); c.fill();
        c.strokeStyle = '#E5B664'; c.lineWidth = 2.2; c.stroke();
        c.beginPath(); c.moveTo(lx + lr * 0.72, ly + lr * 0.72); c.lineTo(lx + lr * 1.32, ly + lr * 1.32); c.stroke();
        for (let i = 0; i < 6; i++) {
          const a = (i / 6) * 6.283 + ts * 0.35;
          const kx = lx + Math.cos(a) * (i % 2 ? 14 : 8), ky = ly + Math.sin(a) * (i % 2 ? 13 : 8);
          const cr = 3.2 + 0.7 * Math.sin(ts * 3 + i);
          c.strokeStyle = '#9CE8F6'; c.fillStyle = 'rgba(220,248,255,0.65)'; c.lineWidth = 1;
          c.beginPath();
          for (let v = 0; v < 6; v++) {
            const va = (v / 6) * 6.283;
            const px = kx + Math.cos(va) * cr, qy = ky + Math.sin(va) * cr;
            if (!v) c.moveTo(px, qy); else c.lineTo(px, qy);
          }
          c.closePath(); c.fill(); c.stroke();
        }
        fitLabel(c, en ? '8 July 1907 · Linen unwrapping & surface salt-crust record' : '8 Temmuz 1907 · Keten sargı açılışı ve yüzey tuz/korunma bulgusu', cx, py + 42, W - 28, { fs: 10, color: '#D8BC84', W });
        c.restore();
      }

      // Sahne 3: Haziran 1975 · Maurice Bucaille Radyografi (X-Ray) & Endoskopi Kafesi (silüetsiz)
      if (w[3] > 0.01) {
        c.save(); c.globalAlpha = w[3];
        const rx0 = cx - Math.min(138, W * 0.38), rw = Math.min(276, W * 0.76), ry0 = 32, rh = sceneBot - 44;
        roundRect(c, rx0, ry0, rw, rh, 10);
        c.fillStyle = 'rgba(8, 20, 28, 0.92)'; c.fill();
        c.strokeStyle = 'rgba(126, 224, 238, 0.55)'; c.lineWidth = 1.4; c.stroke();

        // Geometrik torasik kaburga yayları & omurga ekseni (soyut tıbbi radyografi kafesi, insan yüzü/silüeti yok)
        const my = ry0 + rh * 0.50;
        c.strokeStyle = 'rgba(148, 230, 242, 0.42)'; c.lineWidth = 1.6;
        c.beginPath(); c.moveTo(rx0 + 24, my); c.lineTo(rx0 + rw - 24, my); c.stroke();
        for (let r = 0; r < 8; r++) {
          const bx = rx0 + 44 + (r / 7) * (rw - 88);
          const arch = 15 + Math.sin((r / 7) * Math.PI) * 11;
          c.strokeStyle = (r === 3 || r === 5) ? 'rgba(235, 168, 104, 0.85)' : 'rgba(148, 230, 242, 0.46)';
          c.lineWidth = 1.5;
          c.beginPath();
          c.arc(bx, my, arch, -Math.PI * 0.44, Math.PI * 0.44);
          c.stroke();
        }
        // Şiddetli su darbesi travma odak halkaları
        [[rx0 + 44 + (3 / 7) * (rw - 88), my - 11], [rx0 + 44 + (5 / 7) * (rw - 88), my + 10]].forEach(([fx, fy], k) => {
          const pr = 5 + 2.5 * (0.5 + 0.5 * Math.sin(ts * 3.6 + k));
          c.strokeStyle = '#E5B664'; c.lineWidth = 1.3;
          c.beginPath(); c.arc(fx, fy, pr, 0, 6.283); c.stroke();
        });
        // Kayan X-ray optik düzlemi
        const scanX = rx0 + 18 + (redMotion() ? 0.58 : (0.5 + 0.5 * Math.sin(ts * 1.35))) * (rw - 36);
        const xg = c.createLinearGradient(scanX - 22, 0, scanX + 22, 0);
        xg.addColorStop(0, 'rgba(126,224,238,0)');
        xg.addColorStop(0.5, 'rgba(126,224,238,0.34)');
        xg.addColorStop(1, 'rgba(126,224,238,0)');
        c.fillStyle = xg; c.fillRect(rx0 + 2, ry0 + 2, rw - 4, rh - 4);
        fitLabel(c, en ? 'June 1975 · Radiography & Endoscopy · Water-impact trauma & intact body' : 'Haziran 1975 · Radyografi & Endoskopi · Su darbesi izi ve korunmuş yapı', cx, ry0 + rh + 12, W - 28, { fs: 9.8, color: '#9CE8F6', W });
        c.restore();
      }

      // Alt Kronoloji Rayı: 7. yy Vahiy (10:92) -> 1881 -> 1898 -> 1907 -> 1975
      const yrs = ['1881', '1898', '1907', '1975'];
      const xStart = Math.max(36, W * 0.12), xEnd = W - xStart, ry = H - 24;
      c.strokeStyle = 'rgba(244,241,234,0.18)'; c.lineWidth = 1.5;
      c.beginPath(); c.moveTo(xStart, ry); c.lineTo(xEnd, ry); c.stroke();
      const px = xStart + (cur / 3) * (xEnd - xStart);
      c.strokeStyle = '#E5B664'; c.lineWidth = 2.4;
      c.beginPath(); c.moveTo(xStart, ry); c.lineTo(px, ry); c.stroke();
      yrs.forEach((yr, i) => {
        const x = xStart + (i / 3) * (xEnd - xStart);
        const hi = Math.max(0, 1 - Math.abs(cur - i));
        c.fillStyle = hi > 0.45 ? '#EBC983' : '#585E6C';
        c.beginPath(); c.arc(x, ry, 4.0 + hi * 2.5, 0, 6.283); c.fill();
        fitLabel(c, yr, x, ry + 14, 52, { fs: 10, accent: hi > 0.45 });
      });

      const titles = en
        ? ['1881 · Deir el-Bahari Royal Cache (DB320)', '1898 · Valley of the Kings (KV35 · Merneptah)', '1907 · G. Elliot Smith Unwrapping & Salt Record', '1975 · M. Bucaille Radiography & Endoscopy']
        : ['1881 · Deyrülbahri Kraliyet Mumyaları (DB320)', '1898 · Krallar Vadisi (KV35 · Merneptah)', '1907 · Elliot Smith · Sargı Açılışı ve Tuz Kaydı', '1975 · M. Bucaille · Radyografi ve Endoskopi'];
      fitLabel(c, titles[Math.round(cur)] || titles[1], cx, 16, W - 24, { accent: true, fs: 11.5, W });
    });
  }

  // ---- 8. İREM (İkili Tefsir Sütun/Çadır + Tıklanabilir 1973 Ebla Tableti, 1980'ler NASA Radarı & 1992 Şisr 8 Kuleli Düden) ----
  function upgradeIrem(el) {
    if (!el || el.querySelector('.mod-irem-stage')) return;
    const wrap = createStageAbove(el, 'irem', false);
    wrap.classList.add('mod-irem-stage');

    let ia = 0, ik = 0, activeChip = -1, mode = 'ad';
    const MODES = ['ad', 'imad', 'unique', 'ebla', 'radar', 'ubar'];
    const wm = { ad: 1, imad: 0, unique: 0, ebla: 0, radar: 0, ubar: 0 };

    // Alttaki 4 kesikli etiketi metinlerini hiç değiştirmeden tıklanabilir arkeolojik merceklere dönüştür
    const chipSpans = [...el.querySelectorAll('.card span')].filter(sp => (sp.getAttribute('style') || '').includes('dashed'));
    const setChipPressed = idx => {
      activeChip = idx;
      chipSpans.forEach((sp, j) => sp.setAttribute('aria-pressed', j === idx ? 'true' : 'false'));
    };
    const modeForChip = idx => {
      if (idx === 2) return 'ebla';   // "Ebla tabletleri" / "Ebla tablets"
      if (idx === 3) return 'radar';  // "uydu görüntüsü" / "satellite image"
      return 'ubar';                  // "İrem'in yeri" / "Ubar"
    };
    chipSpans.forEach((sp, idx) => {
      sp.classList.add('irem-chip');
      sp.tabIndex = 0;
      sp.setAttribute('role', 'button');
      sp.setAttribute('aria-pressed', 'false');
      const activate = e => {
        e.stopPropagation();
        if (activeChip === idx) {
          setChipPressed(-1);
          mode = ia === 1 ? 'imad' : ia === 2 ? 'unique' : (ik === 4 ? 'ubar' : 'ad');
        } else {
          setChipPressed(idx);
          mode = modeForChip(idx);
        }
      };
      sp.addEventListener('click', activate);
      sp.addEventListener('keydown', e => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); activate(e); }
      });
    });

    const sync = e => {
      const a = [...el.querySelectorAll('#ia button')].findIndex(b => b.getAttribute('aria-pressed') === 'true');
      const k = [...el.querySelectorAll('#ik button')].findIndex(b => b.getAttribute('aria-pressed') === 'true');
      ia = a >= 0 ? a : 0;
      ik = k >= 0 ? k : 0;
      const fromIa = e && e.target && e.target.closest && e.target.closest('#ia button');
      const fromIk = e && e.target && e.target.closest && e.target.closest('#ik button');
      if (fromIa || fromIk) setChipPressed(-1);
      if (activeChip < 0) {
        if (fromIa) mode = ia === 1 ? 'imad' : ia === 2 ? 'unique' : 'ad';
        else mode = ik === 4 ? 'ubar' : (ia === 1 ? 'imad' : ia === 2 ? 'unique' : 'ad');
      }
    };
    const onClick = e => setTimeout(() => sync(e), 8);
    el.addEventListener('click', onClick);
    cleanup.push(() => el.removeEventListener('click', onClick));
    sync();

    attachHqCanvas(wrap, (c, W, H, t, dt) => {
      const ts = redMotion() ? 2.5 : t;
      const en = isEn(), cx = W * 0.5;
      MODES.forEach(m => { wm[m] = lerpDt(wm[m], mode === m ? 1 : 0, dt, 15); });

      // 1) MODE 'ad' (Fecr 89:6 · Âd Kavmi & Ahkâf Kasırgası — Meriç 46:24 bulutuyla güçlenir)
      if (wm.ad > 0.01) {
        c.save(); c.globalAlpha = wm.ad;
        const sandY = H * 0.72;
        drawStars(c, W, sandY * 0.75, ts, 24, 83);
        const storm = ik === 2 ? 1 : 0.45;
        // Ahkâf 46:24 ufukta yağmur sanılan koyu kehribar fırtına bulutu
        for (let b = 0; b < 4; b++) {
          const bx = W * (0.28 + b * 0.15) + Math.sin(ts * 0.6 + b) * 6;
          const by = 48 + (b % 2) * 8;
          const bg = c.createRadialGradient(bx, by, 4, bx, by, 46);
          bg.addColorStop(0, `rgba(186, 122, 66, ${(0.24 * storm).toFixed(2)})`);
          bg.addColorStop(1, 'rgba(18, 16, 14, 0)');
          c.fillStyle = bg; c.beginPath(); c.arc(bx, by, 46, 0, 6.283); c.fill();
        }
        // Yivli Âd taş sütunları
        for (let i = 0; i < 5; i++) {
          const sx = W * (0.20 + i * 0.15);
          const sh = (i === 2 ? H * 0.44 : (i === 1 || i === 3 ? H * 0.36 : H * 0.28));
          c.fillStyle = 'rgba(218, 182, 124, 0.38)';
          c.fillRect(sx - 7, sandY - sh, 14, sh);
          c.fillStyle = '#E5B664';
          c.fillRect(sx - 11, sandY - sh - 4, 22, 4);
        }
        // Savrulan Ahkâf kum fırtınası akış çizgileri
        const sr = mkRng(47);
        for (let i = 0; i < 36; i++) {
          const px = ((sr() * W + ts * (52 + sr() * 44) * (0.6 + storm * 0.6)) % (W + 24)) - 12;
          const py = 44 + sr() * (sandY - 38);
          c.strokeStyle = `rgba(229,186,122,${(0.22 + sr() * 0.32).toFixed(2)})`; c.lineWidth = 1.1;
          c.beginPath(); c.moveTo(px, py); c.lineTo(px - 8 - storm * 6, py + 1.5); c.stroke();
        }
        const dg = c.createLinearGradient(0, sandY - 10, 0, H);
        dg.addColorStop(0, '#735636'); dg.addColorStop(1, '#1C140D');
        c.fillStyle = dg;
        c.beginPath(); c.moveTo(0, H);
        for (let x = 0; x <= W; x += 14) c.lineTo(x, sandY + Math.sin(x * 0.022 + ts * 0.9) * 5);
        c.lineTo(W, H); c.closePath(); c.fill();

        fitLabel(c, en ? "Fajr 89:6 · Tribe of 'Ad in al-Ahqaf (46:21–24)" : 'Fecr 89:6 · Ahkâf Kumullarında Âd Kavmi (46:21–24)', cx, 16, W - 24, { accent: true, fs: 11.5, W });
        fitLabel(c, en ? 'Tap the 4 dashed tags below to inspect Ebla, NASA radar & Shisr sinkhole' : 'Alttaki kesikli etiketlere dokunarak Ebla, NASA radarı ve Şisr kesitini inceleyin', cx, H - 14, W - 24, { fs: 9.8, color: '#D8BC84', W });
        c.restore();
      }

      // 2) MODE 'imad' (Fecr 89:7 · İrem zâti'l-imâd — Diyanet İkili Tefsir Görünümü)
      if (wm.imad > 0.01) {
        c.save(); c.globalAlpha = wm.imad;
        const gy = H * 0.78;
        c.strokeStyle = 'rgba(229,182,100,0.36)'; c.setLineDash([4, 5]); c.lineWidth = 1.2;
        c.beginPath(); c.moveTo(cx, 32); c.lineTo(cx, H - 24); c.stroke(); c.setLineDash([]);

        // Sol Yarı: 1. Yüksek Sütunlu Şehir / Saray Mimarisi
        const lx = W * 0.25;
        c.fillStyle = 'rgba(110, 82, 50, 0.35)'; c.fillRect(16, gy, cx - 26, 8);
        for (let i = 0; i < 4; i++) {
          const px = lx - 48 + i * 32, ph = H * (i === 1 || i === 2 ? 0.42 : 0.34);
          c.fillStyle = 'rgba(229, 188, 126, 0.52)';
          c.fillRect(px - 6, gy - ph, 12, ph);
          c.fillStyle = '#EBC983';
          c.fillRect(px - 9, gy - ph - 4, 18, 4);
        }
        c.strokeStyle = '#E5B664'; c.lineWidth = 1.8;
        c.beginPath(); c.moveTo(lx - 58, gy - H * 0.42 - 6); c.lineTo(lx, gy - H * 0.50); c.lineTo(lx + 58, gy - H * 0.42 - 6); c.closePath(); c.stroke();
        fitLabel(c, en ? '1. Lofty-pillared city' : '1. Yüksek sütunlu şehir', lx, gy + 16, cx - 24, { fs: 10.2, accent: true, W });

        // Sağ Yarı: 2. Uzun Boylu / Sağlam Çadır Direkli Âd Boyu (İbn Kesîr · İbn Haldûn · Diyanet)
        const rx = W * 0.75, tw = Math.min(130, W * 0.32);
        c.fillStyle = 'rgba(110, 82, 50, 0.35)'; c.fillRect(cx + 10, gy, cx - 26, 8);
        // Gergin çöl çadırı ve merkez/yan direkleri
        c.fillStyle = 'rgba(182, 132, 76, 0.28)';
        c.strokeStyle = '#E5B664'; c.lineWidth = 1.6;
        c.beginPath();
        c.moveTo(rx - tw * 0.55, gy);
        c.quadraticCurveTo(rx - tw * 0.22, gy - H * 0.22, rx, gy - H * 0.44);
        c.quadraticCurveTo(rx + tw * 0.22, gy - H * 0.22, rx + tw * 0.55, gy);
        c.closePath(); c.fill(); c.stroke();
        [-0.26, 0, 0.26].forEach((u, i) => {
          const px = rx + u * tw, ph = i === 1 ? H * 0.44 : H * 0.24;
          c.strokeStyle = '#FFF0C8'; c.lineWidth = i === 1 ? 2.4 : 1.7;
          c.beginPath(); c.moveTo(px, gy); c.lineTo(px, gy - ph); c.stroke();
        });
        fitLabel(c, en ? "2. Tent-poled / tall 'Ad tribe" : '2. Çadır direkli / güçlü Âd boyu', rx, gy + 16, cx - 24, { fs: 10.2, color: '#F4F1EA', W });
        fitLabel(c, en ? "Fajr 89:7 · Iram dhat al-'imad · Dual Exegetical Reading (Diyanet)" : 'Fecr 89:7 · İrem zâti’l-imâd · Diyanet İkili Tefsir Dengesi', cx, 16, W - 24, { accent: true, fs: 11.5, W });
        c.restore();
      }

      // 3) MODE 'unique' (Fecr 89:8 · 8 Köşe Kuleli Sekizgen Vaha Mimarisi)
      if (wm.unique > 0.01) {
        c.save(); c.globalAlpha = wm.unique;
        const oy = H * 0.52, rx = Math.min(108, W * 0.28), ry = Math.min(62, H * 0.26);
        // Kervan yolları
        [[-1.8, -0.5], [1.8, -0.4], [-1.7, 0.6], [1.7, 0.55]].forEach(([dx, dy]) => {
          c.strokeStyle = 'rgba(229,182,100,0.22)'; c.setLineDash([4, 5]); c.lineWidth = 1.2;
          c.beginPath(); c.moveTo(cx, oy); c.lineTo(cx + dx * rx, oy + dy * ry); c.stroke(); c.setLineDash([]);
        });
        // Sekizgen sur + 8 kule
        const pts = Array.from({ length: 8 }, (_, i) => {
          const a = (i / 8) * 6.283 - Math.PI / 8;
          return [cx + Math.cos(a) * rx, oy + Math.sin(a) * ry];
        });
        c.fillStyle = 'rgba(42, 33, 22, 0.88)';
        c.strokeStyle = '#E5B664'; c.lineWidth = 1.8;
        c.beginPath();
        pts.forEach(([px, py], i) => { if (!i) c.moveTo(px, py); else c.lineTo(px, py); });
        c.closePath(); c.fill(); c.stroke();
        const lit = redMotion() ? -1 : Math.floor(ts * 2.4) % 8;
        pts.forEach(([px, py], i) => {
          const on = lit < 0 || i === lit;
          c.fillStyle = on ? '#FFF0C4' : '#C89B54';
          c.beginPath(); c.arc(px, py, on ? 5.2 : 4.0, 0, 6.283); c.fill();
        });
        fitLabel(c, en ? 'Fajr 89:8 · “The likes of whom had never been created in the land”' : 'Fecr 89:8 · “Ülkeler içinde onun benzeri yaratılmamıştı”', cx, 16, W - 24, { accent: true, fs: 11.5, W });
        fitLabel(c, en ? 'Monumental 8-tower desert oasis architecture' : '8 köşe kuleli anıtsal çöl vaha mimarisi', cx, H - 15, W - 24, { fs: 10, color: '#D8BC84', W });
        c.restore();
      }

      // 4) MODE 'ebla' (1973 Ebla / Tell Mardikh Çivi Yazılı Kil Tableti)
      if (wm.ebla > 0.01) {
        c.save(); c.globalAlpha = wm.ebla;
        const tw = Math.min(236, W * 0.66), th = Math.min(138, H * 0.56);
        const x0 = cx - tw * 0.5, y0 = H * 0.51 - th * 0.5;
        const tg = c.createLinearGradient(x0, y0, x0 + tw, y0 + th);
        tg.addColorStop(0, '#A87848'); tg.addColorStop(0.5, '#8A5E34'); tg.addColorStop(1, '#634121');
        roundRect(c, x0, y0, tw, th, 12);
        c.fillStyle = tg; c.fill();
        c.strokeStyle = 'rgba(244, 214, 158, 0.55)'; c.lineWidth = 1.4; c.stroke();

        // 5 çivi yazısı satırı; 3. satır altın vurguyla İ-R-E-M ticaret kaydını aydınlatır
        const activeWedge = redMotion() ? 8 : Math.floor((ts * 3.2) % 9);
        for (let r = 0; r < 5; r++) {
          const ry = y0 + 22 + r * ((th - 36) / 4);
          c.strokeStyle = 'rgba(42, 24, 10, 0.42)'; c.lineWidth = 0.9;
          c.beginPath(); c.moveTo(x0 + 14, ry + 7); c.lineTo(x0 + tw - 14, ry + 7); c.stroke();
          const isTarget = r === 2;
          if (isTarget) {
            roundRect(c, x0 + 12, ry - 9, tw - 24, 18, 4);
            c.fillStyle = 'rgba(255, 236, 178, 0.20)'; c.fill();
          }
          for (let k = 0; k < 8; k++) {
            const wx = x0 + 22 + k * ((tw - 44) / 7.3);
            const hi = isTarget && k <= activeWedge;
            c.fillStyle = hi ? '#FFF4CE' : 'rgba(38, 20, 8, 0.78)';
            c.strokeStyle = hi ? '#FFF4CE' : 'rgba(38, 20, 8, 0.78)';
            c.lineWidth = 1.3;
            c.beginPath();
            c.moveTo(wx - 3.5, ry - 3); c.lineTo(wx + 2.5, ry); c.lineTo(wx - 3.5, ry + 3); c.closePath();
            c.fill();
            c.beginPath(); c.moveTo(wx + 1, ry); c.lineTo(wx + 8, ry + (k % 2 ? -2 : 2)); c.stroke();
          }
        }
        fitLabel(c, en ? '1973 Ebla Cuneiform Archive (Tell Mardikh, ~2400 BCE)' : '1973 Ebla Çivi Yazılı Kil Tableti (Tell Mardikh, ~MÖ 2400)', cx, 16, W - 24, { accent: true, fs: 11.5, W });
        fitLabel(c, en ? 'Popularly cited city lists — not included as proof in scanned source books' : 'Popüler literatürde anılan şehir kayıtları · taranan kaynak kitaplarda yer almaz', cx, H - 14, W - 24, { fs: 9.8, color: '#D8BC84', W });
        c.restore();
      }

      // 5) MODE 'radar' (1980'ler NASA SIR-A / SIR-B Uzay Radarı & Kum Altı Buhur Kervan Yolları)
      if (wm.radar > 0.01) {
        c.save(); c.globalAlpha = wm.radar;
        const sandTop = H * 0.48, nodeX = cx + 18, nodeY = H * 0.73;
        // Üst kumul örtüsü (yarı şeffaf)
        c.fillStyle = 'rgba(138, 102, 58, 0.28)';
        c.beginPath(); c.moveTo(0, H);
        for (let x = 0; x <= W; x += 16) c.lineTo(x, sandTop + Math.sin(x * 0.025) * 6);
        c.lineTo(W, H); c.closePath(); c.fill();

        // Uydu radar vericisi ve tarayan SIR-A/B radar konisi
        const satX = cx + Math.sin(ts * 0.9) * (W * 0.16), satY = 34;
        const rg = c.createLinearGradient(satX, satY, nodeX, H);
        rg.addColorStop(0, 'rgba(126, 224, 238, 0.42)');
        rg.addColorStop(0.55, 'rgba(114, 203, 189, 0.16)');
        rg.addColorStop(1, 'rgba(229, 182, 100, 0.04)');
        c.fillStyle = rg;
        c.beginPath();
        c.moveTo(satX, satY);
        c.lineTo(cx - W * 0.34, H - 22);
        c.lineTo(cx + W * 0.36, H - 22);
        c.closePath(); c.fill();

        // Uydu gövdesi (anikonik)
        c.fillStyle = '#E5B664';
        c.fillRect(satX - 14, satY - 3, 28, 6);
        c.fillStyle = '#7EE0EE';
        c.fillRect(satX - 4, satY - 5, 8, 10);

        // Kumun altında aydınlanan gömülü antik günlük (frankincense) kervan izleri
        [[18, H * 0.62], [W * 0.14, H * 0.86], [W - 22, H * 0.58], [W * 0.84, H * 0.86]].forEach(([tx, ty], i) => {
          c.strokeStyle = 'rgba(126, 224, 238, 0.72)'; c.lineWidth = 1.8; c.setLineDash([5, 4]);
          c.beginPath();
          c.moveTo(tx, ty);
          c.quadraticCurveTo((tx + nodeX) * 0.5, ty - (i % 2 ? 10 : -8), nodeX, nodeY);
          c.stroke(); c.setLineDash([]);
        });
        c.fillStyle = '#FFF2C6'; c.strokeStyle = '#7EE0EE'; c.lineWidth = 1.8;
        c.beginPath(); c.arc(nodeX, nodeY, 6, 0, 6.283); c.fill(); c.stroke();

        fitLabel(c, en ? '1980s NASA SIR-A/B Space Radar · Sub-Sand Caravan Trails (JPL PIA01721)' : '1980’ler NASA SIR-A/B Uzay Radarı · Kum Altı Kervan Yolları (JPL PIA01721)', cx, 16, W - 24, { accent: true, fs: 11.2, W });
        fitLabel(c, en ? 'Radar penetrated dry sand to converge on the Shisr oasis hub' : 'Mekik radarı kuru kumu aşarak Şisr kervan düğümünü ortaya çıkardı', cx, H - 14, W - 24, { fs: 9.8, color: '#9CE8F6', W });
        c.restore();
      }

      // 6) MODE 'ubar' (1991–1992 Şisr / Ubar 8 Kuleli Çökmüş Kireçtaşı Düdeni & Epistemik Denge)
      if (wm.ubar > 0.01) {
        c.save(); c.globalAlpha = wm.ubar;
        const rimY = H * 0.46, pitBot = H * 0.80, pitW = Math.min(220, W * 0.56);
        // Sağ-sol sağlam kireçtaşı katmanı + ortada çökmüş yeraltı mağarası (sinkhole / düden)
        c.fillStyle = 'rgba(116, 88, 54, 0.44)';
        c.fillRect(14, rimY, cx - pitW * 0.5 - 14, pitBot - rimY + 6);
        c.fillRect(cx + pitW * 0.5, rimY, W - 14 - (cx + pitW * 0.5), pitBot - rimY + 6);

        c.fillStyle = 'rgba(10, 11, 16, 0.92)';
        c.strokeStyle = 'rgba(229, 182, 100, 0.48)'; c.lineWidth = 1.4;
        c.beginPath();
        c.moveTo(cx - pitW * 0.5, rimY);
        c.quadraticCurveTo(cx - pitW * 0.36, pitBot, cx, pitBot + 4);
        c.quadraticCurveTo(cx + pitW * 0.36, pitBot, cx + pitW * 0.5, rimY);
        c.stroke(); c.fill();

        // Çöküntü kenarında dizili 8 dev köşe kulesi (ortadakiler düdene doğru eğilmiş!)
        for (let i = 0; i < 8; i++) {
          const u = i / 7;
          const tx = lerp(cx - pitW * 0.54, cx + pitW * 0.54, u);
          const inPit = Math.sin(u * Math.PI);
          const ty = rimY + inPit * 16;
          const tilt = (u - 0.5) * -0.36 * inPit;
          c.save();
          c.translate(tx, ty);
          c.rotate(tilt);
          c.fillStyle = inPit > 0.55 ? 'rgba(214, 154, 92, 0.72)' : '#E5B664';
          c.fillRect(-5, -22, 10, 24);
          c.fillStyle = '#FFF0C6';
          c.fillRect(-6.5, -25, 13, 3);
          c.restore();
        }
        // Çöküş yönü okları
        drawArrow(c, cx, rimY + 6, cx, pitBot - 10, 'rgba(227, 142, 82, 0.78)', 1.6);

        fitLabel(c, en ? '1991–1992 Shisr (Oman) · 8-Tower Fortress & Collapsed Limestone Sinkhole' : '1991–1992 Şisr (Umman) · 8 Kuleli Kale ve Çökmüş Kireçtaşı Düdeni', cx, 16, W - 24, { accent: true, fs: 11.2, minFs: 8.0, W });
        fitLabel(c, en ? "Scholarly caution: Fortress confirmed, no 'Iram' inscription found (J. Zarins)" : 'İlmî ihtiyat: Kale doğrulandı; “İrem” yazılı kitabe çıkmadı (J. Zarins / TDV)', cx, H - 14, W - 22, { fs: 9.6, minFs: 7.8, color: '#D8BC84', W });
        c.restore();
      }
    });
  }

  // ---- 9. TEBBET (Fotoğrafsız 3-Sekmeli Anikonik Tarihsel Anlatı: 111:1-5 Triptik / Kabile Himayesi / ~10 Yıllık Sınama) ----
  function upgradeTebbet(el) {
    if (!el || el.querySelector('.mod-tebbet-stage')) return;
    const wrap = createStageAbove(el, 'tebbet', false);
    wrap.classList.add('mod-tebbet-stage');
    let curKey = 'ay', wAy = 1, wKim = 0, wSin = 0;
    const sync = () => {
      const btn = el.querySelector('.seg button[aria-pressed="true"]');
      curKey = (btn && btn.dataset.k) ? btn.dataset.k : 'ay';
    };
    const onClick = () => setTimeout(sync, 8);
    el.addEventListener('click', onClick);
    cleanup.push(() => el.removeEventListener('click', onClick));
    sync();

    const v111_3 = () => {
      try { return (typeof S !== 'undefined' && S.ayet && S.ayet['111:3']) ? S.ayet['111:3'].ar : 'سَيَصْلَىٰ نَارًۭا ذَاتَ لَهَبٍۢ'; }
      catch (e) { return 'سَيَصْلَىٰ نَارًۭا ذَاتَ لَهَبٍۢ'; }
    };

    attachHqCanvas(wrap, (c, W, H, t, dt) => {
      const ts = redMotion() ? 2.6 : t;
      const en = isEn(), cx = W * 0.5;
      wAy = lerpDt(wAy, curKey === 'ay' ? 1 : 0, dt, 16);
      wKim = lerpDt(wKim, curKey === 'kim' ? 1 : 0, dt, 16);
      wSin = lerpDt(wSin, curKey === 'sin' ? 1 : 0, dt, 16);

      // SEKME 1: 'ay' (Ayetler 111:1–5 — 3 Bölmeli Anikonik Sembolik Triptik)
      if (wAy > 0.01) {
        c.save(); c.globalAlpha = wAy;
        fitLabel(c, en ? 'Al-Masad 111:1–5 · Verdict Revealed in His Lifetime' : 'Tebbet 111:1–5 · Hayattayken İnen Açık Hüküm', cx, 16, W - 24, { accent: true, fs: 11.5, W });

        // Bölme ayırıcı kılcal çizgiler
        [W * 0.33, W * 0.67].forEach(dx => {
          c.strokeStyle = 'rgba(229,182,100,0.18)'; c.lineWidth = 1;
          c.beginPath(); c.moveTo(dx, 34); c.lineTo(dx, H - 24); c.stroke();
        });

        // Sol Bölme (111:1–2): Kırılan dünyevî güç mührü (anatomik el YOK!) & küle dönüşen altın dinarlar
        const x1 = W * 0.165, yMid = H * 0.50;
        drawHashimShield(c, x1, yMid - 16, Math.min(54, W * 0.13), 0.52, ts);
        for (let k = 0; k < 5; k++) {
          const drop = redMotion() ? (k / 5) : ((ts * 0.35 + k * 0.2) % 1);
          const dx = x1 - 24 + k * 12 + Math.sin(drop * 5 + k) * 3;
          const dy = lerp(yMid + 12, H - 36, drop);
          c.fillStyle = drop < 0.55 ? `rgba(229,182,100,${(0.9 - drop * 0.7).toFixed(2)})` : `rgba(130,124,116,${(0.85 * (1 - drop)).toFixed(2)})`;
          c.beginPath(); c.ellipse(dx, dy, 4.8 * (1 - drop * 0.35), 3.0, drop * 2, 0, 6.283); c.fill();
        }
        const narrowTb = W < 430;
        fitLabel(c, narrowTb ? (en ? '111:1–2 · Power & wealth' : '111:1–2 · Güç ve mal') : (en ? '111:1–2 · Power & wealth failed' : '111:1–2 · Gücü ve malı boşa çıktı'), x1, H - 15, W * 0.29, { fs: 9.6, minFs: 7.8, color: '#D8BC84' });

        // Orta Bölme (111:3): Mushaf kartuşunda 111:3 & 3 katmanlı canlı alev ocağı
        const x2 = W * 0.50, hearthY = H - 34;
        roundRect(c, x2 - Math.min(76, W * 0.15), 34, Math.min(152, W * 0.30), 30, 7);
        c.fillStyle = 'rgba(18, 14, 12, 0.92)'; c.fill();
        c.strokeStyle = 'rgba(229,182,100,0.55)'; c.lineWidth = 1.1; c.stroke();
        arText(c, v111_3(), x2, 49, Math.min(15, W * 0.032), '#F6E3B8');

        // 3 katmanlı kızıl-kehribar-altın ateş dilleri
        const fg = c.createRadialGradient(x2, hearthY - 22, 4, x2, hearthY - 24, 58);
        fg.addColorStop(0, 'rgba(235, 142, 72, 0.36)'); fg.addColorStop(1, 'rgba(217, 83, 56, 0)');
        c.fillStyle = fg; c.beginPath(); c.arc(x2, hearthY - 22, 58, 0, 6.283); c.fill();
        for (let f = -3; f <= 3; f++) {
          const fx = x2 + f * Math.min(9, W * 0.02);
          const fh = (38 - Math.abs(f) * 4.5) + Math.sin(ts * 5.4 + f * 1.4) * 6;
          c.fillStyle = Math.abs(f) > 1 ? 'rgba(217, 83, 56, 0.78)' : 'rgba(235, 172, 86, 0.88)';
          c.beginPath();
          c.moveTo(fx - 7, hearthY);
          c.quadraticCurveTo(fx + Math.sin(ts * 4 + f) * 4, hearthY - fh, fx + 7, hearthY);
          c.closePath(); c.fill();
        }
        c.fillStyle = '#522214';
        roundRect(c, x2 - 36, hearthY - 3, 72, 6, 3); c.fill();
        fitLabel(c, narrowTb ? (en ? '111:3 · Blazing Fire' : '111:3 · Alevli ateş') : (en ? '111:3 · Blazing Fire foretold' : '111:3 · Alevli ateş haberi'), x2, H - 15, W * 0.29, { fs: 9.6, minFs: 7.8, accent: true });

        // Sağ Bölme (111:4–5): Dikenli çalı/odun demeti & bükülmüş hurma lifi ipi (hablun min mesed)
        const x3 = W * 0.835;
        // Çapraz dikenli çalı dalları
        for (let b = -2; b <= 2; b++) {
          c.strokeStyle = 'rgba(156, 112, 72, 0.72)'; c.lineWidth = 1.6;
          c.beginPath();
          c.moveTo(x3 - 26, yMid + 26 + b * 3);
          c.lineTo(x3 + 26, yMid + 10 - b * 4);
          c.stroke();
        }
        drawBraidedRope(c, x3 - Math.min(42, W * 0.10), yMid - 24, x3 + Math.min(42, W * 0.10), yMid - 2, 0.62, ts);
        fitLabel(c, narrowTb ? (en ? '111:4–5 · Wood & fiber' : '111:4–5 · Odun ve lif') : (en ? '111:4–5 · Firewood & palm-fiber' : '111:4–5 · Odun ve bükülmüş lif'), x3, H - 15, W * 0.29, { fs: 9.6, minFs: 7.8, color: '#D8BC84' });
        c.restore();
      }

      // SEKME 2: 'kim' (Ebu Leheb Kimdi — 3 Duraklı Mekke Kabile Kronolojisi, Anikonik)
      if (wKim > 0.01) {
        c.save(); c.globalAlpha = wKim;
        fitLabel(c, en ? 'Banu Hashim Leadership → Protection Withdrawn → Steadfast Lamp' : 'Haşimoğulları Reisliği → Himayenin Çekilmesi → Sönmeyen Kandil', cx, 16, W - 24, { accent: true, fs: 11.5, W });

        // Arka planda Safâ tepesi ve Mekke vadisi silüeti
        const vy = H * 0.77;
        c.fillStyle = 'rgba(20, 17, 15, 0.85)';
        c.beginPath();
        c.moveTo(0, vy); c.lineTo(W * 0.18, vy - 28); c.lineTo(W * 0.38, vy - 12);
        c.lineTo(W * 0.62, vy - 34); c.lineTo(W * 0.84, vy - 16); c.lineTo(W, vy - 24);
        c.lineTo(W, H); c.lineTo(0, H); c.closePath(); c.fill();

        const xs = [W * 0.18, W * 0.50, W * 0.82], sy = H * 0.49;
        // 3 durağı bağlayan kronoloji oku
        drawArrow(c, xs[0] + 34, sy, xs[1] - 34, sy, 'rgba(229,182,100,0.42)', 1.5);
        drawArrow(c, xs[1] + 34, sy, xs[2] - 34, sy, 'rgba(227,142,82,0.52)', 1.5);

        const phase = redMotion() ? -1 : Math.floor((ts / 2.4) % 3);
        xs.forEach((sx, i) => {
          if (phase === i) {
            const g = c.createRadialGradient(sx, sy, 4, sx, sy, 52);
            g.addColorStop(0, 'rgba(229,182,100,0.18)'); g.addColorStop(1, 'rgba(229,182,100,0)');
            c.fillStyle = g; c.beginPath(); c.arc(sx, sy, 52, 0, 6.283); c.fill();
          }
        });

        const narrowKm = W < 430;
        // Durak 1: Ebu Talib sonrası sağlam himaye kalkanı + sakin kandil
        drawHashimShield(c, xs[0] - 8, sy, 48, 0, ts);
        drawSanctuaryLamp(c, xs[0] + 18, sy + 12, 0.95, ts, 0, 1);
        fitLabel(c, narrowKm ? (en ? '1. Brief protection' : '1. Kabile himayesi') : (en ? '1. Clan head & protection' : '1. Kabile reisi & himaye'), xs[0], H - 18, W * 0.28, { fs: 9.8, minFs: 7.8, accent: phase === 0 });

        // Durak 2: İkiye ayrılıp çekilen himaye kalkanı
        const splitOsc = redMotion() ? 0.65 : (0.45 + 0.35 * (0.5 + 0.5 * Math.sin(ts * 1.8)));
        drawHashimShield(c, xs[1], sy, 52, splitOsc, ts);
        fitLabel(c, narrowKm ? (en ? '2. Revoked' : '2. Himaye çekildi') : (en ? '2. Protection withdrawn' : '2. Korumayı kaldırma'), xs[1], H - 18, W * 0.28, { fs: 9.8, minFs: 7.8, accent: phase === 1 });

        // Durak 3: Diken ve kor baskı dalgalarına karşı sönmeyen tevhid kandili
        drawSanctuaryLamp(c, xs[2] + 8, sy + 10, 1.15, ts, 0.25, 1);
        c.strokeStyle = 'rgba(229,182,100,0.55)'; c.lineWidth = 1.4;
        c.beginPath(); c.arc(xs[2] + 8, sy + 3, 24, Math.PI * 0.68, Math.PI * 1.32); c.stroke();
        for (let k = 0; k < 3; k++) {
          const uy = sy - 12 + k * 12;
          drawArrow(c, xs[2] - 36, uy, xs[2] - 18, uy, 'rgba(217, 83, 56, 0.78)', 1.5);
        }
        fitLabel(c, narrowKm ? (en ? '3. Unshaken lamp' : '3. Sönmeyen kandil') : (en ? '3. Siege vs unshaken lamp' : '3. Eziyet ↔ Sönmeyen kandil'), xs[2], H - 18, W * 0.28, { fs: 9.8, minFs: 7.8, accent: phase === 2 });
        c.restore();
      }

      // SEKME 3: 'sin' (~10 Yıllık Açık Tarihsel Sınama: ~613 Nüzul -> 624 Ölüm -> 630 Fetih)
      if (wSin > 0.01) {
        c.save(); c.globalAlpha = wSin;
        fitLabel(c, en ? '~10-Year Falsifiability Test (~613 Revelation → 624 Death)' : '~10 Yıllık Açık Sınama (~613 Nüzul → 624 Ölüm)', cx, 15, W - 24, { accent: true, fs: 11.4, W });
        fitLabel(c, en ? 'Reading: One sentence could refute it · Objection: Stubborn foe' : 'Okuma: Tek sözle haberi bozabilirdi · İtiraz: İnatçı düşman tavrı', cx, 31, W - 24, { fs: 9.3, color: '#C8C3B8', W });

        // Sol Odak: Kapanıp mühürlenen ~10 yıllık bronz itiraz kapısı
        const gx = Math.max(40, W * 0.145), gy = H * 0.54, gw = Math.min(50, W * 0.13), gh = Math.min(76, H * 0.31);
        const tx0 = Math.max(gx + gw * 0.5 + 28, W * 0.33), tx624 = lerp(tx0, W - 26, 0.66), tx630 = W - 26;
        roundRect(c, gx - gw * 0.5, gy - gh * 0.5, gw, gh, 6);
        c.fillStyle = '#121010'; c.fill();
        c.strokeStyle = '#C9964E'; c.lineWidth = 1.8; c.stroke();
        const closeAmt = redMotion() ? 1 : (0.65 + 0.35 * (0.5 + 0.5 * Math.sin(ts * 1.1)));
        const leafW = (gw * 0.48) * closeAmt;
        c.fillStyle = 'rgba(138, 88, 42, 0.82)';
        c.fillRect(gx - gw * 0.5 + 1, gy - gh * 0.5 + 2, leafW, gh - 4);
        c.fillRect(gx + gw * 0.5 - 1 - leafW, gy - gh * 0.5 + 2, leafW, gh - 4);
        if (closeAmt > 0.82) {
          c.strokeStyle = '#E38E52'; c.lineWidth = 2.4;
          c.beginPath(); c.moveTo(gx - gw * 0.36, gy); c.lineTo(gx + gw * 0.36, gy); c.stroke();
        }
        fitLabel(c, en ? '~10 Yrs Gate' : '~10 Yıl Kapı', gx, gy - gh * 0.5 - 10, tx0 - 12, { fs: 9.2, minFs: 7.6, color: '#EBC983' });
        fitLabel(c, en ? 'Never feigned' : 'Rol bile yapmadı', gx, gy + gh * 0.5 + 12, tx0 - 14, { fs: 9.0, minFs: 7.6, color: '#D8BC84' });

        // Sağ Zaman Çizelgesi: ~613 -> 624 -> 630 Karşılaştırmalı Yörüngeler
        const axisY = H - 30;
        c.strokeStyle = 'rgba(244,241,234,0.20)'; c.lineWidth = 1.2;
        c.beginPath(); c.moveTo(tx0, axisY); c.lineTo(tx630, axisY); c.stroke();
        [[tx0, '~613'], [tx624, '624'], [tx630, '630']].forEach(([px, lbl], i) => {
          c.strokeStyle = i === 1 ? 'rgba(217,83,56,0.55)' : 'rgba(229,182,100,0.35)';
          c.setLineDash([3, 3]);
          c.beginPath(); c.moveTo(px, 46); c.lineTo(px, axisY); c.stroke(); c.setLineDash([]);
          fitLabel(c, lbl, px, axisY + 12, 42, { fs: 9.5, accent: i !== 1, color: i === 1 ? '#E38E52' : '#EBC983' });
        });

        // Üst 3 altın hidayet eğrisi (sonradan Müslüman olan düşmanlar ve kendi çocukları!)
        const converts = en
          ? [['Abu Sufyan → Muslim', 54], ['Khalid & Wahshi → Muslim', 80], ['His children (Utba, Durra) → Muslim', 106]]
          : [['Ebu Süfyan → İman etti', 54], ['Hâlid b. Velîd & Vahşi → İman etti', 80], ['Çocukları (Utbe, Dürre) → İman etti', 106]];
        converts.forEach(([txt, targetY], i) => {
          const startY = H * 0.62 + i * 7;
          const endY = Math.min(axisY - 46, targetY + (H > 260 ? 6 : 0));
          const g = c.createLinearGradient(tx0, startY, tx630, endY);
          g.addColorStop(0, 'rgba(150,140,130,0.45)');
          g.addColorStop(0.55, 'rgba(229,182,100,0.75)');
          g.addColorStop(1, '#FFF0C2');
          c.strokeStyle = g; c.lineWidth = 1.9;
          c.beginPath();
          c.moveTo(tx0, startY);
          c.bezierCurveTo(lerp(tx0, tx630, 0.48), startY, lerp(tx0, tx630, 0.62), endY, tx630 - 6, endY);
          c.stroke();
          c.fillStyle = '#FFF2C8';
          c.beginPath(); c.arc(tx630 - 6, endY, 3.6, 0, 6.283); c.fill();
          fitLabel(c, txt, tx630 - 12, endY - 9, tx630 - tx0 - 10, { align: 'right', fs: 9.4, color: '#F4F1EA', W });
        });

        // Alt Mühürlü Kor Hattı: Ebu Leheb -> 624 Bedir sonrası iman etmeden ölüm!
        const lehebY = axisY - 18;
        c.strokeStyle = '#D95338'; c.lineWidth = 2.4;
        c.beginPath(); c.moveTo(tx0, lehebY); c.lineTo(tx624, lehebY); c.stroke();
        // 624 kapalı duvar / mühür
        c.strokeStyle = '#E38E52'; c.lineWidth = 3;
        c.beginPath(); c.moveTo(tx624, lehebY - 9); c.lineTo(tx624, lehebY + 9); c.stroke();
        fitLabel(c, en ? 'Abu Lahab · Died unrepentant (624)' : 'Ebu Leheb · 624’te imansız öldü', (tx0 + tx624) * 0.5, lehebY - 11, tx624 - tx0 + 30, { fs: 9.6, color: '#F09A6E', W });
        c.restore();
      }
    });
  }

  // ---- 10. RÛM (Tersleme filtresiz antik harita + Canlı 614–627 Bid' sinîn & -430 m Lut Gölü Topoğrafik Kesit Sahnesi) ----
  function upgradeRum(el) {
    if (!el) return;
    const svg = el.querySelector('#rsv');
    if (!svg) return;
    svg.style.filter = 'none';
    svg.setAttribute('viewBox', '-12 -52 1024 784');
    svg.querySelectorAll('.rs-rl').forEach(g => {
      const tx = g.querySelector('text');
      const txt = tx ? (tx.textContent || '').trim() : '';
      if (txt === 'Suriye' || txt === 'Syria') {
        tx.setAttribute('x', '34');
        tx.setAttribute('y', '6');
      }
    });
    if (svg.dataset.kmKonFixed !== '1') {
      svg.dataset.kmKonFixed = '1';
      const kon = svg.querySelector('.rs-c[data-c="Konstantinopolis"] text.a');
      if (kon) {
        const curY = parseFloat(kon.getAttribute('y') || '0');
        kon.setAttribute('y', String(curY + 14));
        const konB = svg.querySelector('.rs-c[data-c="Konstantinopolis"] text.b');
        if (konB) konB.setAttribute('y', String(curY + 26));
      }
    }

    if (el.querySelector('.rum-topo-stage')) return;
    const rsBox = el.querySelector('.rs');
    const topo = document.createElement('div');
    topo.className = 'rum-topo-stage';
    topo.setAttribute('aria-hidden', 'true');
    if (rsBox && rsBox.parentNode === el) el.insertBefore(topo, rsBox);
    else el.insertBefore(topo, el.firstChild);

    let curYr = 614, ednaGlow = 0.6, badrGlow = 0;
    const readRumState = () => {
      const yEl = el.querySelector('#rsY');
      const raw = yEl ? (yEl.textContent || '').trim() : '614';
      let tgt = 614;
      if (raw === '614-618') tgt = 616;
      else if (raw === '618-619') tgt = 619;
      else if (raw === '622-627') tgt = 627;
      else {
        const m = raw.match(/\d{3}/);
        if (m) tgt = Math.max(600, Math.min(628, parseInt(m[0], 10)));
      }
      const oluPu = !!el.querySelector('.rs-c.pu[data-c="Ölü Deniz"]');
      const bedirPu = !!el.querySelector('.rs-c.pu[data-c="Bedir"]');
      return { tgt, oluPu, bedirPu };
    };

    // Bizans talih eğrisi: 600 dengeli -> 614 Kudüs/619 Mısır dip çukur -> 622 İssos -> 624 Medya/Bedir -> 627 Ninova zaferi
    const fortuneAt = y => {
      const pts = [[600, 0.52], [610, 0.48], [614, 0.18], [616, 0.14], [619, 0.10], [622, 0.50], [624, 0.74], [627, 0.94], [628, 0.95]];
      for (let i = 0; i < pts.length - 1; i++) {
        if (y <= pts[i + 1][0]) {
          const u = cl01((y - pts[i][0]) / (pts[i + 1][0] - pts[i][0]));
          return lerp(pts[i][1], pts[i + 1][1], u * u * (3 - 2 * u));
        }
      }
      return 0.94;
    };

    attachHqCanvas(topo, (c, W, H, t, dt) => {
      const ts = redMotion() ? 2.2 : t;
      const en = isEn();
      const st = readRumState();
      curYr = lerpDt(curYr, st.tgt, dt, 14);
      ednaGlow = lerpDt(ednaGlow, (st.oluPu || Math.abs(curYr - 614) < 1.3) ? 1 : 0.45, dt, 12);
      badrGlow = lerpDt(badrGlow, (st.bedirPu || Math.abs(curYr - 624) < 0.8) ? 1 : 0, dt, 12);

      const stacked = W < 560;
      const p1 = stacked ? { x: 10, y: 8, w: W - 20, h: H * 0.47 - 10 } : { x: 12, y: 10, w: W * 0.50 - 16, h: H - 20 };
      const p2 = stacked ? { x: 10, y: H * 0.51, w: W - 20, h: H * 0.49 - 8 } : { x: W * 0.50 + 6, y: 10, w: W * 0.50 - 18, h: H - 20 };

      if (!stacked) {
        c.strokeStyle = 'rgba(229,182,100,0.18)'; c.lineWidth = 1;
        c.beginPath(); c.moveTo(W * 0.50, 16); c.lineTo(W * 0.50, H - 16); c.stroke();
      } else {
        c.strokeStyle = 'rgba(229,182,100,0.18)'; c.lineWidth = 1;
        c.beginPath(); c.moveTo(16, H * 0.49); c.lineTo(W - 16, H * 0.49); c.stroke();
      }

      // ---- PANEL 1: 600–627 Stratejik Dönüşüm & Bid' sinîn (3–9 Yıl) Vadeli Haber Eğrisi ----
      const gx0 = p1.x + 14, gx1 = p1.x + p1.w - 14;
      const gyTop = p1.y + 26, gyBot = p1.y + p1.h - 22;
      const xOfY = y => lerp(gx0, gx1, cl01((y - 600) / 28));
      const yOfF = f => lerp(gyBot, gyTop, f);

      fitLabel(c, en ? "614 Defeat → Bid' sinin (3–9 Yrs) → 622–627 Victory" : '614 Kudüs Kaybı → Bid’ sinîn (3–9 Yıl) → 622–627 Zafer', p1.x + p1.w * 0.5, p1.y + 9, p1.w - 8, { accent: true, fs: 10.5 });

      // 3–9 yıl (617..625) altın vaat penceresi
      const wx0 = xOfY(617), wx1 = xOfY(625.5);
      c.fillStyle = 'rgba(229, 182, 100, 0.13)';
      roundRect(c, wx0, gyTop - 2, wx1 - wx0, gyBot - gyTop + 4, 5); c.fill();
      c.strokeStyle = 'rgba(229, 182, 100, 0.45)'; c.setLineDash([3, 3]); c.lineWidth = 1; c.stroke(); c.setLineDash([]);
      fitLabel(c, en ? '3–9 yrs' : '3–9 yıl', (wx0 + wx1) * 0.5, gyTop + 8, wx1 - wx0 + 18, { fs: 8.8, color: '#EBC983' });

      // Eğri çizimi
      c.beginPath();
      for (let i = 0; i <= 56; i++) {
        const yr = 600 + (i / 56) * 28;
        const px = xOfY(yr), py = yOfF(fortuneAt(yr));
        if (!i) c.moveTo(px, py); else c.lineTo(px, py);
      }
      const cg = c.createLinearGradient(gx0, 0, gx1, 0);
      cg.addColorStop(0, '#7BB4F0'); cg.addColorStop(0.5, '#E39A5E'); cg.addColorStop(0.78, '#7BB4F0'); cg.addColorStop(1, '#E5B664');
      c.strokeStyle = cg; c.lineWidth = 2.2; c.stroke();

      // Kilometre taşı düğümleri: X ekseninde çakışmasız yıllar (600, 614, 622, 627) + eğri üstünde 624 Bedir mührü
      [[600, '600', '#9AA4B4'], [614, en ? '614' : '614 Kudüs', '#E39A5E'], [622, '622', '#7BB4F0'], [627, en ? '627' : '627 Ninova', '#FFF0C2']].forEach(([yr, lbl, col]) => {
        const px = xOfY(yr), py = yOfF(fortuneAt(yr));
        c.fillStyle = col;
        c.beginPath(); c.arc(px, py, 2.8, 0, 6.283); c.fill();
        fitLabel(c, lbl, px, gyBot + 12, 52, { fs: 8.6, minFs: 7.5, color: col });
      });
      const bX = xOfY(624), bY = yOfF(fortuneAt(624));
      c.fillStyle = '#E5B664';
      c.beginPath(); c.arc(bX, bY, badrGlow > 0.3 ? 4.4 : 3.1, 0, 6.283); c.fill();
      if (Math.abs(curYr - 624) > 1.4) {
        fitLabel(c, en ? '624 Badr' : '624 Bedir', bX - 8, bY - 10, 56, { fs: 8.4, minFs: 7.5, color: '#EBC983' });
      }

      // Aktif yıl (#rsY / #rsK) canlı altın imleci
      const curX = xOfY(curYr), curY = yOfF(fortuneAt(curYr));
      c.strokeStyle = 'rgba(255, 240, 194, 0.45)'; c.lineWidth = 1.1;
      c.beginPath(); c.moveTo(curX, gyTop); c.lineTo(curX, gyBot); c.stroke();
      c.fillStyle = '#FFF3D0';
      c.beginPath(); c.arc(curX, curY, 4.6, 0, 6.283); c.fill();
      fitLabel(c, `${Math.round(curYr)}`, curX, Math.max(gyTop + 8, curY - 11), 40, { fs: 9.8, accent: true });

      // ---- PANEL 2: Ednâ el-ard · Lut Gölü / Ölü Deniz (-430 m) Topoğrafik Rakım Kesiti ----
      const tx0 = p2.x + 14, tx1 = p2.x + p2.w - 14;
      const tyTop = p2.y + 26, tyBot = p2.y + p2.h - 22;
      const seaY = lerp(tyTop, tyBot, 0.50); // 0 m Deniz seviyesi referansı

      fitLabel(c, en ? 'Adna al-Ard · Nearest Border & Dead Sea (-430 m)' : 'Ednâ el-ard · En Yakın Sınır & Lut Gölü (-430 m)', p2.x + p2.w * 0.5, p2.y + 9, p2.w - 8, { accent: true, fs: 10.5 });

      // Topoğrafik kesit noktaları: Akdeniz (0m) -> Kudüs (+754m) -> Lut Gölü (-430m) -> Ürdün Platosu (+820m)
      const prof = [
        [0.00, 0.50], [0.16, 0.50], [0.30, 0.22], [0.39, 0.16], // Kudüs +754m zirve
        [0.54, 0.78], [0.64, 0.88], [0.74, 0.86],               // Lut Gölü -430m çukur tabanı
        [0.88, 0.20], [1.00, 0.18]                              // Ürdün platosu +820m
      ];
      // Akdeniz (sol) & Lut Gölü (-430m) su aynası
      c.fillStyle = 'rgba(76, 134, 198, 0.32)';
      c.fillRect(tx0, seaY, (tx1 - tx0) * 0.18, tyBot - seaY);
      const deadWaterY = lerp(tyTop, tyBot, 0.74);
      c.fillStyle = `rgba(104, 199, 185, ${(0.34 + ednaGlow * 0.26).toFixed(2)})`;
      c.fillRect(lerp(tx0, tx1, 0.51), deadWaterY, (tx1 - tx0) * 0.26, lerp(tyTop, tyBot, 0.88) - deadWaterY);

      // Arazi kesit dolgusu
      const lg = c.createLinearGradient(0, tyTop, 0, tyBot);
      lg.addColorStop(0, '#5A4632'); lg.addColorStop(1, '#191512');
      c.fillStyle = lg;
      c.beginPath();
      c.moveTo(tx0, tyBot);
      prof.forEach(([u, v]) => c.lineTo(lerp(tx0, tx1, u), lerp(tyTop, tyBot, v)));
      c.lineTo(tx1, tyBot); c.closePath(); c.fill();
      c.strokeStyle = '#D8BC84'; c.lineWidth = 1.6;
      c.beginPath();
      prof.forEach(([u, v], i) => {
        const px = lerp(tx0, tx1, u), py = lerp(tyTop, tyBot, v);
        if (!i) c.moveTo(px, py); else c.lineTo(px, py);
      });
      c.stroke();

      // 0 m Deniz seviyesi kesikli referans hattı
      c.strokeStyle = 'rgba(123, 180, 240, 0.55)'; c.setLineDash([4, 4]); c.lineWidth = 1;
      c.beginPath(); c.moveTo(tx0, seaY); c.lineTo(tx1, seaY); c.stroke(); c.setLineDash([]);
      fitLabel(c, '0 m', tx0 + 14, seaY - 7, 36, { fs: 8.8, color: '#9CD2F8' });

      // Kudüs (+754 m) & Lut Gölü (-430 m) derinlik ölçeri
      const jerX = lerp(tx0, tx1, 0.38), jerY = lerp(tyTop, tyBot, 0.16);
      fitLabel(c, en ? 'Jerusalem +754m' : 'Kudüs +754m', jerX, jerY - 7, 86, { fs: 8.8, color: '#F4F1EA' });

      const dsX = lerp(tx0, tx1, 0.64), dsBotY = lerp(tyTop, tyBot, 0.87);
      const pulse = 0.6 + 0.4 * Math.sin(ts * 2.6);
      drawArrow(c, dsX, seaY + 2, dsX, dsBotY - 3, `rgba(229, 182, 100, ${(0.55 + ednaGlow * 0.42).toFixed(2)})`, 1.7);
      c.fillStyle = `rgba(255, 240, 194, ${(0.5 + ednaGlow * 0.45 * pulse).toFixed(2)})`;
      c.beginPath(); c.arc(dsX, dsBotY - 2, 3.2, 0, 6.283); c.fill();
      fitLabel(c, en ? 'Dead Sea · -430 m (Lowest land)' : 'Lut Gölü · -430 m (En alçak kara)', p2.x + p2.w * 0.5, tyBot + 12, p2.w - 10, { fs: 9.2, accent: true });
    });
  }

  // ---- 11. DEMİR (.dan sıcaklık/faz çubukları) & TÜM .zm ZAMAN SAYAÇLARI ----
  function upgradeMetersAndDemir(root) {
    if (!root) return;
    const io = new IntersectionObserver(es => {
      es.forEach(e => {
        if (e.isIntersecting) {
          e.target.classList.add('is-seen', 'is-revealed');
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.2 });

    root.querySelectorAll('.zm').forEach(zm => io.observe(zm));
    const danCards = [...root.querySelectorAll('.dan > div')];
    const fills = ['26%', '62%', '100%', '84%'];
    danCards.forEach((card, i) => {
      if (!card.querySelector('.dan-meter')) {
        const m = document.createElement('div');
        m.className = 'dan-meter';
        m.style.setProperty('--fill', fills[i % fills.length]);
        m.innerHTML = '<i></i>';
        card.appendChild(m);
      }
      io.observe(card);
    });
    cleanup.push(() => io.disconnect());
  }

  // ---- 12. DAĞ-KAZIK (3 Sekme Tam Destek: Çadır Kazığı / Everest Kökü / Kabuk Kıvrımları + #kr Kesit Perdesi) ----
  function upgradeDagKazik(el) {
    const fig = el.querySelector('.fig'), slider = el.querySelector('#kr'); if (!fig || !slider) return;
    let curDp = (+slider.value || 0) / 100;
    attachHqCanvas(fig, (c, W, H, t, dt) => {
      const modeT = activeSegIndex(el.querySelector('#kz') || el);
      const dpT = (+slider.value || 0) / 100;
      curDp = lerpDt(curDp, dpT, dt, 20);
      const gY = H * 0.36, en = isEn(), mx = W * 0.5;
      const sky = c.createLinearGradient(0, 0, 0, gY); sky.addColorStop(0, '#090C14'); sky.addColorStop(1, '#18202E');
      c.fillStyle = sky; c.fillRect(0, 0, W, gY);
      const soil = c.createLinearGradient(0, gY, 0, H); soil.addColorStop(0, '#2B221A'); soil.addColorStop(0.52, '#1C1410'); soil.addColorStop(1, '#33180E');
      c.fillStyle = soil; c.fillRect(0, gY, W, H - gY);

      if (modeT === 0) {
        // Çadır, gergi ipi ve toprağa gömülü kazık
        const tx = W * 0.34, px = W * 0.70, pegTop = gY - H * 0.06, pegBot = gY + (H - gY) * 0.74;
        const sway = Math.sin(t * 1.8) * 1.8;
        c.fillStyle = '#CFC0A6';
        c.beginPath(); c.moveTo(tx - W * 0.18, gY); c.lineTo(tx + sway, gY - H * 0.23); c.lineTo(tx + W * 0.18, gY); c.closePath(); c.fill();
        c.fillStyle = 'rgba(0,0,0,0.28)';
        c.beginPath(); c.moveTo(tx + sway, gY - H * 0.23); c.lineTo(tx + W * 0.18, gY); c.lineTo(tx + W * 0.02, gY); c.closePath(); c.fill();
        c.strokeStyle = '#E5B664'; c.lineWidth = 1.8;
        c.beginPath(); c.moveTo(tx + sway, gY - H * 0.22); c.lineTo(px, pegTop + 6); c.stroke();
        c.fillStyle = '#C48E54';
        c.beginPath(); c.moveTo(px - 6, pegTop); c.lineTo(px + 6, pegTop); c.lineTo(px + 4, pegBot - 12); c.lineTo(px, pegBot); c.lineTo(px - 4, pegBot - 12); c.closePath(); c.fill();
        label(c, en ? 'Tent' : 'Çadır', tx, gY - H * 0.28);
        label(c, en ? 'Buried peg (~2/3)' : 'Kazık · gömülü kısım', px - 72, gY + (H - gY) * 0.42, { accent: true });
      } else if (modeT === 1) {
        // Everest (9 km zirve + derin izostatik kök + astenosfer kaldırma okları)
        const peakY = gY - H * 0.22, rootBot = gY + (H - gY) * 0.82;
        const mg = c.createLinearGradient(mx, peakY, mx, rootBot);
        mg.addColorStop(0, '#F5F7FA'); mg.addColorStop(0.24, '#6E6052'); mg.addColorStop(1, '#D88442');
        c.fillStyle = mg;
        c.beginPath();
        c.moveTo(mx - W * 0.24, gY); c.lineTo(mx - W * 0.08, peakY + 14); c.lineTo(mx, peakY);
        c.lineTo(mx + W * 0.10, peakY + 18); c.lineTo(mx + W * 0.24, gY);
        c.quadraticCurveTo(mx + W * 0.14, gY + (rootBot - gY) * 0.65, mx, rootBot);
        c.quadraticCurveTo(mx - W * 0.14, gY + (rootBot - gY) * 0.65, mx - W * 0.24, gY);
        c.closePath(); c.fill();
        c.strokeStyle = 'rgba(229,182,100,0.65)'; c.setLineDash([5, 4]); c.lineWidth = 1.4; c.stroke(); c.setLineDash([]);
        [-0.14, 0, 0.14].forEach((ox, i) => {
          const ay = rootBot + 14 + Math.sin(t * 2 + i) * 3;
          drawArrow(c, mx + ox * W, ay, mx + ox * W, ay - 14, 'rgba(232,146,84,0.68)', 1.4);
        });
        label(c, en ? 'Visible peak (~9 km)' : 'Görünen zirve (~9 km)', mx, peakY - 12);
        label(c, en ? 'Deep root (70–125 km)' : 'Derin kök (70–125 km)', mx, rootBot - 18, { accent: true });
      } else {
        // Sekme 3: Yerkabuğu kalınlığı (kenarlarda 5 km ince kabuk, dağ altında 35 km+ kıvrımlı kalın kabuk)
        const bump = x => Math.exp(-Math.pow((x - mx) / (W * 0.17), 2));
        c.fillStyle = '#524538';
        c.beginPath();
        for (let i = 0; i <= 48; i++) { const x = (i / 48) * W; const y = gY - bump(x) * H * 0.16; if (!i) c.moveTo(x, y); else c.lineTo(x, y); }
        for (let i = 48; i >= 0; i--) { const x = (i / 48) * W; const y = gY + H * 0.08 + bump(x) * H * 0.42; c.lineTo(x, y); }
        c.closePath(); c.fill();
        c.strokeStyle = 'rgba(229,182,100,0.72)'; c.lineWidth = 1.5; c.stroke();
        // İç kıvrım katman çizgileri
        for (let k = 1; k <= 3; k++) {
          const f = k / 4;
          c.strokeStyle = 'rgba(244,241,234,0.22)'; c.lineWidth = 1;
          c.beginPath();
          for (let i = 0; i <= 48; i++) {
            const x = (i / 48) * W, b = bump(x);
            const y = lerp(gY - b * H * 0.16, gY + H * 0.08 + b * H * 0.42, f);
            if (!i) c.moveTo(x, y); else c.lineTo(x, y);
          }
          c.stroke();
        }
        label(c, en ? 'Thin crust (~5 km)' : 'İnce kabuk (~5 km)', W * 0.16, gY + H * 0.15, { fs: 10.5 });
        label(c, en ? 'Thick sub-mountain crust (~35+ km)' : 'Dağ altı kalın kabuk (35+ km)', mx, gY + H * 0.56, { accent: true, fs: 11 });
      }
      c.strokeStyle = 'rgba(244,241,234,0.24)'; c.lineWidth = 1;
      c.beginPath(); c.moveTo(0, gY); c.lineTo(W, gY); c.stroke();

      // #kr kesit tarama çizgisi & yarı saydam örtü
      const scanY = gY + curDp * (H - gY - 8);
      if (curDp < 0.98) {
        c.fillStyle = 'rgba(8, 10, 15, 0.52)';
        c.fillRect(0, scanY, W, H - scanY);
      }
      c.strokeStyle = 'rgba(229,182,100,0.88)'; c.lineWidth = 1.6; c.setLineDash([6, 4]);
      c.beginPath(); c.moveTo(0, scanY); c.lineTo(W, scanY); c.stroke(); c.setLineDash([]);
    });
  }

  // ---- 13. DAĞ-HAREKET ----
  function upgradeDagHareket(el) {
    const fig = el.querySelector('.fig'), slider = el.querySelector('#hr');
    if (!fig || !slider) return;
    fig.style.height = 'clamp(280px, 38vw, 340px)';
    let curMyr = +slider.value || 0;
    attachHqCanvas(fig, (c, W, H, t, dt) => {
      const en = isEn();
      curMyr = lerpDt(curMyr, +slider.value || 0, dt, 20);
      const mode = activeSegIndex(el.querySelector('#hs') || el);
      const lo = mode === 0 ? 1 : 3, hi = mode === 0 ? 5 : 15;
      const rows = [
        { label: en ? `Min: ${lo} cm/yr` : `En düşük: ${lo} cm/yıl`, d: curMyr * 10 * lo, y0: H * 0.08, h: H * 0.37 },
        { label: en ? `Max: ${hi} cm/yr` : `En yüksek: ${hi} cm/yıl`, d: curMyr * 10 * hi, y0: H * 0.54, h: H * 0.38 }
      ];
      rows.forEach(row => {
        const yTop = row.y0 + 18, yBot = row.y0 + row.h, midY = yTop + (yBot - yTop) * 0.48;
        const gap = Math.max(14, (row.d / 15000) * (W * 0.48));
        const cx = W * 0.5;
        roundRect(c, 16, yTop, W - 32, yBot - yTop, 10);
        const mg = c.createLinearGradient(0, midY, 0, yBot);
        mg.addColorStop(0, '#3C2214'); mg.addColorStop(1, '#261108');
        c.fillStyle = mg; c.fill();
        c.save(); roundRect(c, 16, yTop, W - 32, yBot - yTop, 10); c.clip();
        c.fillStyle = '#0F1826'; c.fillRect(16, yTop, W - 32, midY - yTop);
        c.fillStyle = '#154E74'; c.fillRect(cx - gap / 2, midY - 2, gap, 28);
        [-1, 1].forEach(side => {
          const edge = cx + side * (gap / 2), far = side < 0 ? 14 : W - 14, bw = Math.abs(far - edge);
          c.beginPath(); c.moveTo(edge, midY + 34); c.lineTo(edge, midY - 4);
          c.lineTo(edge + side * Math.min(bw * 0.3, 46), midY - 24);
          c.lineTo(edge + side * Math.min(bw * 0.6, 98), midY - 10);
          c.lineTo(far, midY - 2); c.lineTo(far, midY + 34); c.closePath();
          c.fillStyle = '#5D4F40'; c.fill();
          const mx = cx + side * (22 + ((t * 24) % 34));
          drawArrow(c, mx - side * 10, yBot - 10, mx, yBot - 10, 'rgba(232,146,84,0.68)', 1.3);
        });
        c.restore();
        label(c, row.label, 22, row.y0 + 7, { align: 'left', fs: 10.5 });
        label(c, `${Math.round(row.d).toLocaleString(en ? 'en-US' : 'tr-TR')} km`, cx, midY + 12, { accent: true, fs: 11.5 });
      });
    });
  }

  // ---- 14. DİREKSİZ ----
  function upgradeDireksiz(el) {
    const fig = el.querySelector('.fig'); if (!fig) return;
    fig.style.height = 'clamp(250px, 32vw, 315px)';
    let curM = activeSegIndex(el.querySelector('.seg') || el);
    attachHqCanvas(fig, (c, W, H, t, dt) => {
      const mode = activeSegIndex(el.querySelector('.seg') || el);
      curM = lerpDt(curM, mode, dt, 16);
      const en = isEn();
      drawStars(c, W, H, t, 46, 17);
      const cx = W * 0.5, earthR = Math.max(W * 0.62, H * 1.15), ey = H * 0.86 + earthR * 0.86, limbY = ey - earthR;
      const eg = c.createRadialGradient(cx, ey - earthR * 0.4, earthR * 0.2, cx, ey, earthR);
      eg.addColorStop(0, '#1D4D75'); eg.addColorStop(0.88, '#102C46'); eg.addColorStop(1, '#3D6A5C');
      c.fillStyle = eg; c.beginPath(); c.arc(cx, ey, earthR, 0, 6.283); c.fill();
      c.strokeStyle = 'rgba(229,182,100,0.58)'; c.lineWidth = 1.4;
      c.beginPath(); c.arc(cx, ey, earthR, Math.PI * 1.15, Math.PI * 1.85); c.stroke();
      const a0 = Math.max(0, 1 - curM);
      if (a0 > 0.02) {
        c.save(); c.globalAlpha = a0;
        const bodies = [[-0.28, 0.36, 7], [-0.06, 0.24, 10], [0.24, 0.34, 6], [0.08, 0.48, 5]];
        bodies.forEach(([ux, uy, r], i) => {
          const bx = cx + ux * W + Math.sin(t * 0.9 + i) * 4, by = H * uy + Math.cos(t * 0.8 + i) * 3;
          c.fillStyle = i === 1 ? '#F2BE64' : '#9CC8F0';
          c.beginPath(); c.arc(bx, by, r, 0, 6.283); c.fill();
        });
        label(c, en ? 'Sky raised without visible pillars' : 'Direksiz yükselen gök kubbe', cx, 22, { accent: true });
        c.restore();
      }
      const a1 = Math.max(0, 1 - Math.abs(curM - 1));
      if (a1 > 0.02) {
        c.save(); c.globalAlpha = a1;
        [-0.30, -0.15, 0, 0.15, 0.30].forEach((u, i) => {
          const px = cx + W * u, dy = Math.abs(u) * 34;
          const pulse = 0.22 + 0.14 * Math.sin(t * 2 + i);
          const g = c.createLinearGradient(px, limbY + dy, px, H * 0.16);
          g.addColorStop(0, `rgba(229,182,100,${pulse.toFixed(2)})`); g.addColorStop(1, 'rgba(136,214,244,0)');
          c.fillStyle = g; c.fillRect(px - 7, H * 0.16, 14, limbY + dy - H * 0.16);
        });
        label(c, en ? 'Unseen pillars (classical reading)' : 'Görünmeyen direkler yorumu', cx, 22, { accent: true });
        c.restore();
      }
      const a2 = Math.max(0, curM - 1);
      if (a2 > 0.02) {
        c.save(); c.globalAlpha = a2;
        const gx = W * 0.26, gy = H * 0.40, dx = W * 0.64, dy = H * 0.46;
        c.beginPath(); c.arc(gx, gy, 21, 0, 6.283); c.fillStyle = '#F2AE4C'; c.fill();
        c.beginPath(); c.arc(dx, dy, 14, 0, 6.283); c.fillStyle = '#2B7BB4'; c.fill();
        const ma = t * 1.4;
        c.strokeStyle = 'rgba(229,182,100,0.35)'; c.beginPath(); c.arc(dx, dy, 40, 0, 6.283); c.stroke();
        c.beginPath(); c.arc(dx + Math.cos(ma) * 40, dy + Math.sin(ma) * 40, 4.5, 0, 6.283); c.fillStyle = '#DCE0E8'; c.fill();
        drawArrow(c, gx + 26, gy + 3, dx - 22, dy - 3, 'rgba(229,182,100,0.75)', 1.5);
        drawArrow(c, dx - 22, dy - 3, gx + 26, gy + 3, 'rgba(138,204,244,0.75)', 1.5);
        label(c, en ? 'Gravitational equilibrium' : 'Çekim kanunu dengesi', cx, 22, { accent: true });
        c.restore();
      }
    });
  }

  // ---- 15. YÖRÜNGE ----
  function upgradeYorunge(el) {
    const fig = el.querySelector('.fig'); if (!fig) return;
    fig.style.height = 'clamp(250px, 32vw, 310px)';
    let phase = 0;
    attachHqCanvas(fig, (c, W, H, t, dt) => {
      const m = activeSegIndex(el.querySelector('.seg') || el);
      phase += dt;
      const en = isEn();
      drawStars(c, W, H, phase, 46, 19);
      const cx = W * 0.5, cy = H * 0.54;
      if (m === 0) {
        c.beginPath(); c.arc(cx, cy, 16, 0, 6.283); c.fillStyle = '#2B7BB4'; c.fill();
        [52, 94].forEach((r, i) => {
          c.strokeStyle = 'rgba(229,182,100,0.34)'; c.beginPath(); c.arc(cx, cy, r, 0, 6.283); c.stroke();
          const a = phase * (i ? 0.65 : 1.25);
          c.beginPath(); c.arc(cx + Math.cos(a) * r, cy + Math.sin(a) * r, i ? 11 : 5.5, 0, 6.283);
          c.fillStyle = i ? '#F5BD58' : '#E2E6EE'; c.fill();
        });
        label(c, en ? 'Geocentric view' : 'Dünya merkezli görünüm', cx, 22, { accent: true });
      } else if (m === 1) {
        c.beginPath(); c.arc(cx, cy, 19, 0, 6.283); c.fillStyle = '#F2AE4C'; c.fill();
        [54, 88, 120].forEach((rx, i) => {
          const ry = rx * 0.56;
          c.strokeStyle = 'rgba(229,182,100,0.32)'; c.beginPath(); c.ellipse(cx, cy, rx, ry, 0, 0, 6.283); c.stroke();
          const a = phase * (1.2 - i * 0.32) + i;
          const px = cx + Math.cos(a) * rx, py = cy + Math.sin(a) * ry;
          c.beginPath(); c.arc(px, py, i === 1 ? 6.5 : 5, 0, 6.283);
          c.fillStyle = i === 0 ? '#C9A882' : i === 1 ? '#3C91C8' : '#D48A5A'; c.fill();
          if (i === 1) {
            const ma = phase * 3.4;
            c.fillStyle = '#E6E9F0';
            c.beginPath(); c.arc(px + Math.cos(ma) * 13, py + Math.sin(ma) * 8, 2.2, 0, 6.283); c.fill();
          }
        });
        label(c, en ? 'Heliocentric model' : 'Güneş merkezli model', cx, 22, { accent: true });
      } else {
        // Solar Apex: Vega yönüne ilerleyen Güneş + sarmal gezegen yörüngeleri
        const sunX = W * 0.74, sunY = cy - 16;
        drawArrow(c, sunX + 18, sunY - 4, W - 22, sunY - 14, 'rgba(229,182,100,0.8)', 1.8);
        for (let p = 0; p < 3; p++) {
          const r = 16 + p * 15;
          c.strokeStyle = p === 1 ? 'rgba(120,204,244,0.68)' : 'rgba(229,182,100,0.48)'; c.lineWidth = 1.4;
          c.beginPath();
          let headX = 0, headY = 0;
          for (let x = 24; x <= sunX; x += 5) {
            const ph = (x - sunX) * 0.055 - phase * (3.1 - p * 0.5) + p * 2.1;
            const axisY = sunY + (sunX - x) * 0.11;
            const y = axisY + Math.sin(ph) * r;
            if (x === 24) c.moveTo(x, y); else c.lineTo(x, y);
            headX = x; headY = y;
          }
          c.stroke();
          c.fillStyle = p === 1 ? '#58B4EA' : '#E8B872';
          c.beginPath(); c.arc(headX, headY, 4.2, 0, 6.283); c.fill();
        }
        const sg = c.createRadialGradient(sunX, sunY, 2, sunX, sunY, 26);
        sg.addColorStop(0, '#FFF5D2'); sg.addColorStop(0.5, '#F2AE4C'); sg.addColorStop(1, 'rgba(242,174,76,0)');
        c.fillStyle = sg; c.beginPath(); c.arc(sunX, sunY, 26, 0, 6.283); c.fill();
        label(c, en ? 'Solar Apex → Vega (helical motion)' : 'Güneş de yol alır · Solar Apex → Vega', cx, 22, { accent: true });
      }
    });
  }

  // ---- 16. PULSAR ----
  function upgradePulsar(el) {
    const fig = el.querySelector('.fig'), sl = el.querySelector('#ps'), pb = el.querySelector('#pb');
    if (!fig || !sl) return;
    let ang = 0, running = true, curSpd = +(sl.value || 2);
    if (pb) pb.addEventListener('click', () => { setTimeout(() => { running = pb.getAttribute('aria-pressed') === 'true'; }, 8); });
    attachHqCanvas(fig, (c, W, H, t, dt) => {
      curSpd = lerpDt(curSpd, +(sl.value || 2), dt, 18);
      if (running && !redMotion()) ang += dt * curSpd * Math.PI * 2;
      drawStars(c, W, H, t, 42, 23);
      const cx = W * 0.32, cy = H * 0.44;
      const align = Math.pow(Math.max(0, Math.cos(ang)), 10);
      for (let s = 0; s < 2; s++) {
        const a = ang + s * Math.PI;
        const g = c.createLinearGradient(cx, cy, cx + Math.cos(a) * W * 0.46, cy + Math.sin(a) * W * 0.46);
        g.addColorStop(0, `rgba(255,246,220,${(0.72 + align * 0.28).toFixed(2)})`);
        g.addColorStop(0.5, 'rgba(136,214,244,0.28)'); g.addColorStop(1, 'rgba(136,214,244,0)');
        c.strokeStyle = g; c.lineWidth = 12 + align * 6; c.lineCap = 'round';
        c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.cos(a) * W * 0.46, cy + Math.sin(a) * W * 0.46); c.stroke();
      }
      c.beginPath(); c.arc(cx, cy, 11 + align * 3, 0, 6.283); c.fillStyle = '#F6FAFF'; c.fill();
      const gx = W * 0.54, gw = W * 0.40, gy = H * 0.74;
      c.strokeStyle = 'rgba(229,182,100,0.90)'; c.lineWidth = 1.7;
      c.beginPath();
      for (let i = 0; i <= 84; i++) {
        const u = i / 84, ph = ((u * 4.5 - (ang / (Math.PI * 2))) % 1 + 1) % 1;
        const spike = Math.exp(-Math.pow(ph - 0.5, 2) / 0.0035) * 38;
        const px = gx + u * gw, py = gy - spike + Math.sin(u * 38 + t * 9) * 1.3;
        if (!i) c.moveTo(px, py); else c.lineTo(px, py);
      }
      c.stroke();
      label(c, isEn() ? 'Radio pulse signal' : 'Düzenli radyo vuruşu', gx + gw * 0.5, H * 0.87, { fs: 10.5 });
    });
  }

  // ---- 17. DALGA (Spektrum Soğurulması + İç Yoğunluk Dalgası + 1000m Biyolüminesans) ----
  function upgradeDalga(el) {
    const fig = el.querySelector('.fig'), sl = el.querySelector('#dr'); if (!fig || !sl) return;
    let curDep = +sl.value || 0;
    attachHqCanvas(fig, (c, W, H, t, dt) => {
      curDep = lerpDt(curDep, +sl.value || 0, dt, 20);
      const en = isEn(), surfY = H * 0.14;
      // Gökyüzü, bulut ve yüzey dalgası
      c.fillStyle = '#122234'; c.fillRect(0, 0, W, surfY);
      const g = c.createLinearGradient(0, surfY, 0, H);
      g.addColorStop(0, '#2284B2'); g.addColorStop(0.20, '#0F4A72'); g.addColorStop(0.52, '#071E34'); g.addColorStop(1, '#020409');
      c.fillStyle = g; c.fillRect(0, surfY, W, H - surfY);

      // Güneş huzmeleri ve renk spektrumu soğurulma çubukları (Kırmızı -> Sarı -> Yeşil -> Mavi)
      const spec = [['236,92,74', 0.14], ['242,196,84', 0.26], ['94,210,142', 0.40], ['96,172,248', 0.58]];
      spec.forEach(([rgb, reach], i) => {
        const x = 16 + i * 8, len = (H - surfY) * reach;
        const sg = c.createLinearGradient(0, surfY, 0, surfY + len);
        sg.addColorStop(0, `rgba(${rgb},0.85)`); sg.addColorStop(1, `rgba(${rgb},0)`);
        c.fillStyle = sg; c.fillRect(x, surfY + 2, 5, len);
      });

      // Yüzey dalgası
      c.strokeStyle = 'rgba(220,244,255,0.68)'; c.lineWidth = 1.6;
      c.beginPath();
      for (let x = 0; x <= W; x += 10) {
        const y = surfY + Math.sin(x * 0.03 + t * 2.2) * 3;
        if (!x) c.moveTo(x, y); else c.lineTo(x, y);
      }
      c.stroke();

      // İç yoğunluk dalgası (200m–900m piknoklin)
      const iwY = H * 0.48;
      c.beginPath();
      for (let x = 0; x <= W; x += 10) {
        const y = iwY + Math.sin(x * 0.018 - t * 1.6) * 14 + Math.sin(x * 0.007 + t * 0.9) * 5;
        if (!x) c.moveTo(x, y); else c.lineTo(x, y);
      }
      c.strokeStyle = 'rgba(136,226,238,0.72)'; c.lineWidth = 2; c.stroke();

      // 1000m biyolüminesans derin deniz canlıları
      if (curDep > 650) {
        const ba = cl01((curDep - 650) / 300);
        for (let i = 0; i < 5; i++) {
          const bx = W * (0.20 + ((i * 0.17 + t * 0.03 * (i % 2 ? 1 : -1)) % 0.62 + 0.62) % 0.62);
          const by = H * (0.76 + (i % 3) * 0.06) + Math.sin(t * 1.8 + i) * 4;
          const pulse = 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(t * 3.2 + i * 1.7));
          const bg2 = c.createRadialGradient(bx, by, 1, bx, by, 13);
          bg2.addColorStop(0, `rgba(116,250,232,${(0.75 * ba * pulse).toFixed(2)})`);
          bg2.addColorStop(1, 'rgba(116,250,232,0)');
          c.fillStyle = bg2; c.beginPath(); c.arc(bx, by, 13, 0, 6.283); c.fill();
        }
      }

      // Derinlik sondası çizgisi
      const py = surfY + 4 + (curDep / 1000) * (H - surfY - 18);
      c.strokeStyle = 'rgba(229,182,100,0.9)'; c.lineWidth = 1.4; c.setLineDash([5, 5]);
      c.beginPath(); c.moveTo(0, py); c.lineTo(W, py); c.stroke(); c.setLineDash([]);
      c.fillStyle = '#FFE8A6'; c.beginPath(); c.arc(W * 0.48, py, 5, 0, 6.283); c.fill();
      label(c, `${Math.round(curDep)} m`, W - 18, py - 10, { align: 'right', accent: true, fs: 11.5 });
      label(c, en ? 'Internal waves (~200 m+)' : 'İç dalgalar (~200 m+)', W * 0.52, iwY - 18, { fs: 10.5 });
      label(c, en ? '1000 m · midnight zone' : '1000 m · tam karanlık ve biyolüminesans', W * 0.52, H - 14, { fs: 10 });
    });
  }

  // ---- 18. TAVAN (Çoklu Meteor Buharlaşması / Ozon UV / Van Allen Dipol Kalkanı) ----
  function upgradeTavan(el) {
    const fig = el.querySelector('.fig'); if (!fig) return;
    let vis = [1, 0, 0];
    attachHqCanvas(fig, (c, W, H, t, dt) => {
      const sel = activeSegIndex(el.querySelector('#tvs') || el), en = isEn();
      vis = vis.map((v, i) => lerpDt(v, i === sel ? 1 : 0, dt, 18));
      drawStars(c, W, H, t, 44, 29);
      const cx = W * 0.5, cy = H * 0.56, R = Math.min(W, H) * 0.22;
      const eg = c.createRadialGradient(cx - 8, cy - 8, 5, cx, cy, R);
      eg.addColorStop(0, '#449CD4'); eg.addColorStop(0.7, '#1B4B75'); eg.addColorStop(1, '#091E32');
      c.fillStyle = eg; c.beginPath(); c.arc(cx, cy, R, 0, 6.283); c.fill();

      if (vis[0] > 0.02) {
        c.save(); c.globalAlpha = vis[0];
        c.strokeStyle = 'rgba(136,204,248,0.62)'; c.lineWidth = 5;
        c.beginPath(); c.arc(cx, cy, R + 16, 0, 6.283); c.stroke();
        // 4 farklı açıdan gelip atmosfer kalkanında akkorlaşıp buharlaşan meteorlar
        for (let m = 0; m < 4; m++) {
          const p = (t * 0.65 + m * 0.25) % 1;
          const ang = -0.55 - m * 0.42;
          const dist = lerp(R + 86, R + 16, p);
          const mx = cx + Math.cos(ang) * dist, my = cy + Math.sin(ang) * dist;
          const tx = cx + Math.cos(ang) * (dist + 26), ty = cy + Math.sin(ang) * (dist + 26);
          const mg = c.createLinearGradient(tx, ty, mx, my);
          mg.addColorStop(0, 'rgba(255,210,120,0)');
          mg.addColorStop(1, `rgba(255,238,185,${(1 - p * 0.5).toFixed(2)})`);
          c.strokeStyle = mg; c.lineWidth = 2.2;
          c.beginPath(); c.moveTo(tx, ty); c.lineTo(mx, my); c.stroke();
          if (p > 0.78) {
            c.fillStyle = `rgba(255,196,108,${((1 - p) * 3.5).toFixed(2)})`;
            c.beginPath(); c.arc(mx, my, (p - 0.78) * 26, 0, 6.283); c.fill();
          }
        }
        label(c, en ? 'Atmosphere · meteors vaporize on impact' : 'Atmosfer · meteorlar çarpıp buharlaşır', cx, 20, { accent: true });
        c.restore();
      }
      if (vis[1] > 0.02) {
        c.save(); c.globalAlpha = vis[1];
        c.strokeStyle = 'rgba(104,234,204,0.68)'; c.lineWidth = 6;
        c.beginPath(); c.arc(cx, cy, R + 22, 0, 6.283); c.stroke();
        for (let i = 0; i < 6; i++) {
          const a = -2.45 + i * 0.18;
          const p = (t * 0.8 + i * 0.16) % 1;
          const r0 = R + 92, rHit = R + 23;
          const curR = lerp(r0, rHit, p);
          c.strokeStyle = 'rgba(216,170,255,0.52)'; c.lineWidth = 1.5;
          c.beginPath();
          c.moveTo(cx + Math.cos(a) * (curR + 18), cy + Math.sin(a) * (curR + 18));
          c.lineTo(cx + Math.cos(a) * curR, cy + Math.sin(a) * curR);
          c.stroke();
          if (p > 0.8) {
            c.fillStyle = 'rgba(104,234,204,0.65)';
            c.beginPath(); c.arc(cx + Math.cos(a) * rHit, cy + Math.sin(a) * rHit, 4, 0, 6.283); c.fill();
          }
        }
        label(c, en ? 'Ozone layer · UV radiation absorbed' : 'Ozon tabakası · zararlı UV soğurulur', cx, 20, { accent: true });
        c.restore();
      }
      if (vis[2] > 0.02) {
        c.save(); c.globalAlpha = vis[2];
        for (let i = 0; i < 3; i++) {
          c.strokeStyle = `rgba(229,182,100,${0.50 - i * 0.1})`; c.lineWidth = 1.5;
          c.beginPath(); c.ellipse(cx - (i + 1) * 26, cy, R + 28 + i * 17, R + 14 + i * 14, 0, 0, 6.283); c.stroke();
          c.beginPath(); c.ellipse(cx + (i + 1) * 26, cy, R + 28 + i * 17, R + 14 + i * 14, 0, 0, 6.283); c.stroke();
        }
        // Saptırılan güneş rüzgârı yüklü parçacıkları
        for (let k = 0; k < 10; k++) {
          const p = (t * 0.55 + k * 0.1) % 1;
          const side = k % 2 ? 1 : -1;
          const x = lerp(12, W - 12, p);
          const deflect = Math.exp(-Math.pow((p - 0.48) / 0.22, 2)) * (R + 48) * side;
          const y = cy + side * (8 + (k % 3) * 6) + deflect;
          c.fillStyle = 'rgba(255,204,132,0.82)';
          c.beginPath(); c.arc(x, y, 2.1, 0, 6.283); c.fill();
        }
        label(c, en ? 'Magnetosphere & Van Allen deflection' : 'Manyetik alan · yüklü parçacık saptırma', cx, 20, { accent: true });
        c.restore();
      }
    });
  }

  // ---- 19. GERİ DÖNDÜREN (4 Katmana Özel Ayrı Fizik: Yağmur / UV Soğurma / Radyo Yansıma / Parçacık Sapma) ----
  function upgradeGeriDonduren(el) {
    const fig = el.querySelector('.fig'); if (!fig) return;
    let curSel = activeSegIndex(el.querySelector('#gds') || el);
    attachHqCanvas(fig, (c, W, H, t, dt) => {
      const sel = activeSegIndex(el.querySelector('#gds') || el), en = isEn();
      curSel = lerpDt(curSel, sel, dt, 18);
      const labels = en
        ? ['Troposphere · vapor condenses & returns as rain', 'Ozonosphere · UV absorbed (held back)', 'Ionosphere · shortwave radio reflected', 'Magnetosphere · cosmic particles deflected']
        : ['Troposfer · buhar yoğunlaşıp yağışla döner', 'Ozonosfer · UV ışınları soğurularak tutulur', 'İyonosfer · kısa dalga radyo yansıması', 'Manyetosfer · yüklü parçacıkların saptırılması'];
      const bands = ['#163B5A', '#134A56', '#2A3350', '#161A2B'];
      const gnd = H * 0.90;
      bands.forEach((col, i) => {
        const y0 = H * (0.12 + (3 - i) * 0.195);
        const hi = Math.max(0, 1 - Math.abs(curSel - i));
        c.fillStyle = hi > 0.3 ? col : 'rgba(18,22,32,0.52)';
        c.fillRect(0, y0, W, H * 0.195);
        if (hi > 0.2) {
          c.strokeStyle = `rgba(229,182,100,${(hi * 0.72).toFixed(2)})`; c.lineWidth = 1.4;
          c.strokeRect(2, y0 + 1, W - 4, H * 0.195 - 2);
        }
      });
      c.fillStyle = '#2B2118'; c.fillRect(0, gnd, W, H - gnd);

      if (sel === 0) {
        // Troposfer: yükselen su buharı + yoğunlaşıp yere düşen yağmur damlaları
        const topY = H * 0.72;
        for (let i = 0; i < 16; i++) {
          const p = (t * 0.55 + i / 16) % 1;
          const x0 = W * (0.12 + ((i * 0.37) % 0.76));
          if (p < 0.5) {
            const q = p * 2, y = lerp(gnd - 4, topY, q);
            c.fillStyle = `rgba(220,238,255,${(0.75 * (1 - q * 0.3)).toFixed(2)})`;
            c.beginPath(); c.arc(x0 + Math.sin(q * 6 + i) * 4, y, 2.3, 0, 6.283); c.fill();
          } else {
            const q = (p - 0.5) * 2, y = lerp(topY, gnd - 2, q);
            c.strokeStyle = 'rgba(128,200,255,0.88)'; c.lineWidth = 1.6;
            c.beginPath(); c.moveTo(x0 + 14, y); c.lineTo(x0 + 12, y + 9); c.stroke();
          }
        }
      } else if (sel === 1) {
        // Ozonosfer: uzaydan inip ozon katmanında soğurulan UV ışınları
        const ozY = H * 0.60;
        for (let i = 0; i < 8; i++) {
          const p = (t * 0.7 + i * 0.125) % 1;
          const x = W * (0.14 + i * 0.10), y = lerp(24, ozY, p);
          c.strokeStyle = `rgba(214,168,255,${(0.85 * (1 - p * 0.3)).toFixed(2)})`; c.lineWidth = 1.8;
          c.beginPath(); c.moveTo(x - 6, y - 14); c.lineTo(x, y); c.stroke();
          if (p > 0.78) {
            c.fillStyle = `rgba(110,234,204,${((1 - p) * 3.8).toFixed(2)})`;
            c.beginPath(); c.arc(x, ozY, 3 + (p - 0.78) * 22, 0, 6.283); c.fill();
          }
        }
      } else if (sel === 2) {
        // İyonosfer: yerdeki kulelerden çıkıp iyonosferden yansıyarak ufuk ötesine inen radyo dalgaları
        const ionY = H * 0.40;
        [[0.16, 0.52], [0.48, 0.86]].forEach(([u0, u1], k) => {
          const xA = W * u0, xB = W * u1, xm = (xA + xB) * 0.5;
          c.strokeStyle = 'rgba(229,182,100,0.45)'; c.lineWidth = 1.5; c.setLineDash([4, 4]);
          c.beginPath(); c.moveTo(xA, gnd); c.lineTo(xm, ionY); c.lineTo(xB, gnd); c.stroke(); c.setLineDash([]);
          for (let j = 0; j < 3; j++) {
            const p = (t * 0.65 + j * 0.33 + k * 0.16) % 1;
            const px = p < 0.5 ? lerp(xA, xm, p * 2) : lerp(xm, xB, (p - 0.5) * 2);
            const py = p < 0.5 ? lerp(gnd, ionY, p * 2) : lerp(ionY, gnd, (p - 0.5) * 2);
            c.strokeStyle = '#FFF0C2'; c.lineWidth = 1.6;
            c.beginPath(); c.arc(px, py, 4.5, 0, 6.283); c.stroke();
          }
        });
      } else {
        // Manyetosfer: uzaydan gelip üst kalkandan geri saptırılan kozmik parçacıklar
        const magY = H * 0.22;
        for (let i = 0; i < 9; i++) {
          const p = (t * 0.6 + i / 9) % 1;
          const x0 = W * (0.10 + i * 0.085);
          const px = x0 + p * 46;
          const py = magY - Math.abs(p - 0.5) * 2 * (magY - 22);
          c.fillStyle = '#FFCF86';
          c.beginPath(); c.arc(px, py, 2.6, 0, 6.283); c.fill();
        }
      }
      label(c, labels[sel] || labels[0], W * 0.5, 16, { accent: true, fs: 11 });
    });
  }

  // ---- 20. YÜKSELME (Çift Loblu Akciğer + Kalp Atışı + Basınç Sütunu + Seyrelen O2 Molekülleri) ----
  function upgradeYukselme(el) {
    const fig = el.querySelector('.fig'), sl = el.querySelector('#ykr'); if (!fig || !sl) return;
    let curLvl = +sl.value || 0;
    const o2Seeds = Array.from({ length: 84 }, (_, i) => {
      const r = mkRng(101 + i * 7);
      return [r(), r(), r(), r() * 6.28];
    });
    attachHqCanvas(fig, (c, W, H, t, dt) => {
      curLvl = lerpDt(curLvl, +sl.value || 0, dt, 18);
      const u = curLvl / 3, en = isEn();
      const bg = c.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, '#060810'); bg.addColorStop(1, '#1A3A60');
      c.fillStyle = bg; c.fillRect(0, 0, W, H);
      drawStars(c, W, H * 0.5, t, 24, 33);

      // Sol dağ silueti & irtifa eşik çizgileri
      c.fillStyle = '#36302A';
      c.beginPath(); c.moveTo(0, H); c.lineTo(W * 0.22, H * 0.22); c.lineTo(W * 0.44, H); c.closePath(); c.fill();
      c.fillStyle = 'rgba(244,246,250,0.75)';
      c.beginPath(); c.moveTo(W * 0.16, H * 0.43); c.lineTo(W * 0.22, H * 0.22); c.lineTo(W * 0.28, H * 0.43); c.closePath(); c.fill();

      [[0.72, '3000 m'], [0.52, '5000 m'], [0.30, '7500 m']].forEach(([ry, txt]) => {
        c.strokeStyle = 'rgba(229,182,100,0.34)'; c.setLineDash([4, 4]); c.lineWidth = 1;
        c.beginPath(); c.moveTo(16, H * ry); c.lineTo(W * 0.68, H * ry); c.stroke(); c.setLineDash([]);
        label(c, txt, 20, H * ry - 8, { align: 'left', fs: 9.5, color: '#EBC983' });
      });

      // Orta: Yükselen ve daralan çift loblu akciğer + hızlanan kalp atışı
      const lx = W * 0.50, ly = lerp(H * 0.76, H * 0.26, u);
      const rate = 2.0 + curLvl * 1.6;
      const breath = 1 + Math.sin(t * rate) * (0.10 - u * 0.06);
      const shrink = (1 - u * 0.36) * breath;
      c.strokeStyle = 'rgba(240,188,188,0.85)'; c.lineWidth = 2;
      c.beginPath(); c.moveTo(lx, ly - 26); c.lineTo(lx, ly - 6); c.stroke();
      [-1, 1].forEach(sd => {
        c.fillStyle = `rgba(228,128,136,${(0.76 - u * 0.22).toFixed(2)})`;
        c.strokeStyle = 'rgba(255,214,218,0.72)'; c.lineWidth = 1.3;
        c.beginPath();
        c.ellipse(lx + sd * 15 * shrink, ly + 4, 12 * shrink, 22 * shrink, sd * 0.14, 0, 6.283);
        c.fill(); c.stroke();
      });
      const heartPulse = 4.5 + Math.max(0, Math.sin(t * (rate * 1.5))) * 2.2;
      c.fillStyle = '#E5B664';
      c.beginPath(); c.arc(lx, ly + 5, heartPulse, 0, 6.283); c.fill();

      // Sağ: Basınç sütunu & yüksekliğe göre seyrelen canlı O2 molekül odası
      const bx = W * 0.70, by = H * 0.22, bh = H * 0.62;
      c.strokeStyle = 'rgba(244,241,234,0.42)'; c.lineWidth = 1.2;
      c.strokeRect(bx, by, 14, bh);
      const fh = bh * (1 - u * 0.68);
      c.fillStyle = 'rgba(120,196,248,0.85)';
      c.fillRect(bx + 2, by + bh - fh, 10, fh);
      label(c, en ? 'Pressure' : 'Basınç', bx + 7, by - 10, { fs: 9.5 });

      const ox0 = bx + 28, ow = Math.max(32, W - ox0 - 14);
      o2Seeds.forEach(([px, py, thresh, ph]) => {
        if (thresh > 1 - u * 0.78) return;
        const x = ox0 + px * ow + Math.sin(t * 2.2 + ph) * 2.5;
        const y = by + py * bh + Math.cos(t * 1.9 + ph) * 2.5;
        c.fillStyle = 'rgba(142,232,255,0.78)';
        c.beginPath(); c.arc(x, y, 1.9, 0, 6.283); c.fill();
      });
      label(c, 'O₂', ox0 + ow * 0.5, by - 10, { fs: 10, color: '#9CE8FF' });

      const tags = en
        ? ['0–3000 m · comfortable breathing', '3000–5000 m · laboured breathing', '7500 m · severe tissue hypoxia', 'Above 7500 m · loss of consciousness']
        : ['0–3000 m · rahat solunum', '3000–5000 m · nefes darlığı', '7500 m · ciddi oksijen eksiği', '7500 m üzeri · bilinç kaybı'];
      label(c, tags[Math.round(curLvl)] || tags[0], W * 0.44, 16, { accent: true, fs: 10.5 });
    });
  }

  // ---- 21. YUVARLAK (Sarık Sarmak + Dönen Gece/Gündüz Küresi / Dehâ Yumurta Eğriliği / Meal Kıyas) ----
  function upgradeYuvarlak(el) {
    const fig = el.querySelector('.fig'); if (!fig) return;
    attachHqCanvas(fig, (c, W, H, t) => {
      const tab = activeSegIndex(el.querySelector('#yvs') || el), en = isEn();
      drawStars(c, W, H, t, 38, 43);
      const cx = W * 0.5, cy = H * 0.55, R = Math.min(W * 0.19, H * 0.32);

      const drawGlobe = (gx, gy, gr, flatY) => {
        const ry = gr * (flatY || 1);
        const g = c.createRadialGradient(gx - gr * 0.32, gy - ry * 0.25, 4, gx, gy, gr * 1.1);
        g.addColorStop(0, '#4CA4D8'); g.addColorStop(0.58, '#174870'); g.addColorStop(1, '#050D18');
        c.fillStyle = g; c.beginPath(); c.ellipse(gx, gy, gr, ry, 0, 0, 6.283); c.fill();
        c.save();
        c.beginPath(); c.ellipse(gx, gy, gr, ry, 0, 0, 6.283); c.clip();
        // Dönen boylam meridyenleri + gece/gündüz terminatör sarmalı
        for (let k = 0; k < 5; k++) {
          const a = t * 0.7 + k * (Math.PI / 5);
          c.strokeStyle = 'rgba(244,241,234,0.18)'; c.lineWidth = 1;
          c.beginPath(); c.ellipse(gx, gy, Math.max(1, Math.abs(Math.cos(a)) * gr), ry, 0, 0, 6.283); c.stroke();
        }
        const term = Math.sin(t * 0.85) * gr * 0.65;
        const ng = c.createLinearGradient(gx + term - 18, 0, gx + term + 24, 0);
        ng.addColorStop(0, 'rgba(4,6,12,0)'); ng.addColorStop(1, 'rgba(4,6,12,0.78)');
        c.fillStyle = ng; c.fillRect(gx - gr, gy - ry, gr * 2, ry * 2);
        c.restore();
        c.strokeStyle = 'rgba(229,182,100,0.68)'; c.lineWidth = 1.4;
        c.beginPath(); c.ellipse(gx, gy, gr, ry, 0, 0, 6.283); c.stroke();
      };

      if (tab === 0) {
        // Sol: sarmal sarık kuşakları (kevvera); Sağ: geceyi gündüze saran dönen küre
        const lx = W * 0.28, rx = W * 0.72;
        c.fillStyle = '#3B2D22'; c.beginPath(); c.arc(lx, cy, R * 0.85, 0, 6.283); c.fill();
        const wraps = 6, prog = redMotion() ? 1 : (0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * 1.2)));
        c.save(); c.beginPath(); c.arc(lx, cy, R * 0.86, 0, 6.283); c.clip();
        for (let i = 0; i < wraps; i++) {
          const a = cl01(prog * wraps - i);
          if (a <= 0.01) continue;
          const yy = cy - R * 0.70 + i * R * 0.24;
          c.strokeStyle = `rgba(238,224,192,${(0.85 * a).toFixed(2)})`; c.lineWidth = R * 0.19;
          c.beginPath(); c.moveTo(lx - R, yy - 6); c.quadraticCurveTo(lx, yy + 14, lx + R, yy + 2); c.stroke();
        }
        c.restore();
        drawArrow(c, cx - 18, cy, cx + 18, cy, 'rgba(229,182,100,0.75)', 1.6);
        drawGlobe(rx, cy, R, 1);
        label(c, en ? 'Winding (yukawwiru)' : 'Sarık sarmak (yükevviru)', lx, cy + R + 18, { fs: 10.5 });
        label(c, en ? 'Night wound over day' : 'Gecenin gündüze sarılması', rx, cy + R + 18, { fs: 10.5, accent: true });
      } else if (tab === 1) {
        // Dehâ: düz yayılış vs geo-elipsoid / devekuşu yumurtası eğriliği
        const lx = W * 0.28, rx = W * 0.72;
        c.fillStyle = '#5C4834';
        c.beginPath(); c.ellipse(lx, cy + 6, R * 1.15, R * 0.24, 0, 0, 6.283); c.fill();
        c.strokeStyle = 'rgba(229,182,100,0.6)'; c.lineWidth = 1.4; c.stroke();
        drawGlobe(rx, cy, R * 1.05, 0.94);
        label(c, '?', cx, cy, { fs: 22, accent: true });
        label(c, en ? 'Spread flat' : 'Döşeyip düzledi', lx, cy + R + 18, { fs: 10.5 });
        label(c, en ? 'Spherical / egg-like' : 'Yuvarlak olarak döşedi', rx, cy + R + 18, { fs: 10.5, accent: true });
      } else {
        // 3 Meal karşılaştırma şeması
        const rows = en
          ? [['Saheeh International', '“spread it”', 0.36], ['Scientific Miracles', '“spread out”', 0.62], ['Never-Ending Miracle', '“spread and rounded”', 1.0]]
          : [['Diyanet Vakfı', '“döşedi”', 0.36], ['Bilimsel Mucizeler', '“serip döşedi”', 0.62], ['Hiç Tükenmeyen Mucize', '“yayıp yuvarlattı”', 1.0]];
        rows.forEach(([src, tr, crv], i) => {
          const y = H * (0.28 + i * 0.24);
          label(c, src, 24, y - 7, { align: 'left', fs: 10.5, color: 'rgba(244,241,234,0.72)' });
          label(c, tr, 24, y + 9, { align: 'left', fs: 12, accent: true });
          c.strokeStyle = 'rgba(229,182,100,0.78)'; c.lineWidth = 2;
          c.beginPath();
          c.moveTo(W * 0.58, y + 6);
          c.quadraticCurveTo(W * 0.74, y + 6 - crv * 26, W * 0.90, y + 6);
          c.stroke();
        });
      }
      label(c, tab === 0 ? (en ? 'Zumar 39:5 · Wrapping Night & Day' : 'Zümer 39:5 · Geceyi Gündüze Sarmak') : tab === 1 ? (en ? 'Nazi‘at 79:30 · Two Lexical Readings' : 'Nâziât 79:30 · Dehâ İki Anlam') : (en ? 'Translation Comparison' : 'Üç Kaynakta Meal Karşılaştırması'), cx, 18, { accent: true, fs: 11 });
    });
  }

  // ---- 22. UÇLAR ----
  function upgradeUclar(el) {
    const fig = el.querySelector('.fig'); if (!fig) return;
    let ryFactor = 0.84;
    attachHqCanvas(fig, (c, W, H, t, dt) => {
      const m = activeSegIndex(el.querySelector('.seg') || el), en = isEn();
      ryFactor = lerpDt(ryFactor, m === 0 ? 0.83 : 1.0, dt, 18);
      drawStars(c, W, H, t, 40, 51);
      const cx = W * 0.5, cy = H * 0.54, rx = Math.min(W, H) * 0.29, ry = rx * ryFactor;
      if (m < 2) {
        c.fillStyle = '#184A74'; c.beginPath(); c.ellipse(cx, cy, rx, ry, 0, 0, 6.283); c.fill();
        c.strokeStyle = 'rgba(229,182,100,0.75)'; c.lineWidth = 1.6; c.stroke();
        if (m === 0) {
          c.strokeStyle = '#EBC983'; c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + rx, cy); c.moveTo(cx, cy); c.lineTo(cx, cy - ry); c.stroke();
          label(c, '6378,5 km', cx + rx + 42, cy, { fs: 10.5 });
          label(c, '6357 km', cx, cy - ry - 15, { fs: 10.5, accent: true });
        } else {
          for (let i = 0; i < 18; i++) {
            const a = i * (6.283 / 18) + t * 0.3, p = (t * 0.5 + i * 0.08) % 1;
            c.fillStyle = `rgba(229,182,100,${(1 - p).toFixed(2)})`;
            c.beginPath(); c.arc(cx + Math.cos(a) * (rx + p * 42), cy + Math.sin(a) * (ry + p * 42), 2.3, 0, 6.283); c.fill();
          }
          label(c, en ? 'Subtle mass escape' : 'Madde kaybı (temsilî)', cx, 20, { accent: true });
        }
      } else {
        const melt = 0.5 + 0.5 * Math.sin(t * 0.9);
        const seaY = H * (0.66 - melt * 0.16);
        c.fillStyle = '#4A3F32';
        c.beginPath(); c.moveTo(0, H); c.lineTo(0, H * 0.36); c.lineTo(W * 0.68, H * 0.78); c.lineTo(W, H * 0.84); c.lineTo(W, H); c.closePath(); c.fill();
        c.fillStyle = 'rgba(225,240,250,0.85)';
        c.beginPath(); c.moveTo(0, H * 0.36); c.lineTo(W * (0.20 - melt * 0.08), H * (0.48 - melt * 0.05)); c.lineTo(0, H * 0.48); c.closePath(); c.fill();
        c.fillStyle = 'rgba(28,108,148,0.84)'; c.fillRect(W * 0.20, seaY, W * 0.80, H - seaY);
        c.strokeStyle = 'rgba(229,182,100,0.82)'; c.setLineDash([4, 4]);
        c.beginPath(); c.moveTo(0, seaY); c.lineTo(W, seaY); c.stroke(); c.setLineDash([]);
        label(c, en ? 'Ice melt & receding coast' : 'Buzul erimesi & kıyı çekilmesi', cx, 20, { accent: true });
      }
    });
  }

  // ---- 23. AYRILMA (Ratk Tekilliği / Fatk Yarılma + Tohum Filizlenmesi / Duhân Kozmik Gaz & Yıldız Doğumu) ----
  function upgradeAyrilma(el) {
    const fig = el.querySelector('.fig'); if (!fig) return;
    let curRad = 32;
    attachHqCanvas(fig, (c, W, H, t, dt) => {
      const m = activeSegIndex(el.querySelector('.seg') || el), en = isEn();
      curRad = lerpDt(curRad, m === 0 ? 30 : m === 1 ? 78 : 114, dt, 16);
      drawStars(c, W, H, t, m === 2 ? 18 : 44, 61);
      const cx = W * 0.5, cy = H * 0.53;

      if (m === 0) {
        // Ratk: yoğun tekillik etrafında sıkıca bağlı dönen plazma çekirdeği
        const pulse = 1 + Math.sin(t * 3.2) * 0.08;
        const g = c.createRadialGradient(cx, cy, 3, cx, cy, curRad * pulse);
        g.addColorStop(0, '#FFF8DF'); g.addColorStop(0.5, '#E5A248'); g.addColorStop(1, 'rgba(229,162,72,0)');
        c.fillStyle = g; c.beginPath(); c.arc(cx, cy, curRad * pulse, 0, 6.283); c.fill();
        for (let i = 0; i < 18; i++) {
          const a = t * 1.8 + i * (6.283 / 18), rr = 10 + (i % 3) * 6;
          c.fillStyle = '#FFF3CE';
          c.beginPath(); c.arc(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr, 1.8, 0, 6.283); c.fill();
        }
      } else if (m === 1) {
        // Fatk: ikiye ayrılıp genişleyen kozmik kütle + sağ altta yarılan tohum filizi benzetmesi
        const sep = redMotion() ? 0.8 : (0.2 + 0.8 * ((t * 0.45) % 1));
        [-1, 1].forEach(sd => {
          const lx = cx + sd * sep * 52;
          const g = c.createRadialGradient(lx, cy, 3, lx, cy, 42);
          g.addColorStop(0, '#FFF4CE'); g.addColorStop(0.5, 'rgba(229,168,84,0.52)'); g.addColorStop(1, 'rgba(0,0,0,0)');
          c.fillStyle = g; c.beginPath(); c.arc(lx, cy, 42, 0, 6.283); c.fill();
        });
        c.strokeStyle = `rgba(244,216,154,${(1 - sep * 0.7).toFixed(2)})`; c.lineWidth = 1.6;
        c.beginPath(); c.arc(cx, cy, 18 + sep * 86, 0, 6.283); c.stroke();
        // Yarılan tohum filizi (Fatk kelime kökü örneği)
        const sx = W - 54, sy = H - 30, sp = sep;
        c.fillStyle = '#8C6840';
        c.beginPath(); c.ellipse(sx - 4 * sp, sy, 8, 5, -0.3 * sp, 0, 6.283); c.fill();
        c.beginPath(); c.ellipse(sx + 4 * sp, sy, 8, 5, 0.3 * sp, 0, 6.283); c.fill();
        c.strokeStyle = '#8AD48E'; c.lineWidth = 2.2;
        c.beginPath(); c.moveTo(sx, sy); c.quadraticCurveTo(sx - 3, sy - 16 * sp, sx + 4, sy - 26 * sp); c.stroke();
        label(c, en ? 'seed (fatq)' : 'tohum (fatk)', sx, sy + 14, { fs: 9.5, color: '#A6E2A8' });
      } else {
        // Duhân: sarmal kozmik duman/gaz bulutları ve içlerinde yoğunlaşan yıldız bebekleri
        for (let k = 0; k < 5; k++) {
          const a = t * 0.25 + k * 1.25;
          const gx = cx + Math.cos(a) * 34, gy = cy + Math.sin(a) * 20;
          const dg = c.createRadialGradient(gx, gy, 4, gx, gy, 62);
          dg.addColorStop(0, 'rgba(218,162,92,0.28)'); dg.addColorStop(1, 'rgba(28,34,48,0)');
          c.fillStyle = dg; c.beginPath(); c.arc(gx, gy, 62, 0, 6.283); c.fill();
          const pulse = 0.5 + 0.5 * Math.sin(t * 2.4 + k);
          c.fillStyle = `rgba(255,244,210,${(0.5 + 0.5 * pulse).toFixed(2)})`;
          c.beginPath(); c.arc(gx, gy, 2.2 + pulse * 1.6, 0, 6.283); c.fill();
        }
      }
      label(c, m === 0 ? (en ? 'Ratk · fused origin (21:30)' : 'Ratk · bitişik başlangıç (21:30)') : m === 1 ? (en ? 'Fatk · splitting apart' : 'Fatk · yarılıp ayrılma') : (en ? 'Duhân · cosmic smoke & stars (41:11)' : 'Duhân · kozmik gaz ve toz bulutu (41:11)'), cx, 20, { accent: true });
    });
  }

  // ---- 24. ZAMAN (Birikimli Relativistik Saatler) ----
  function upgradeZaman(el) {
    const fig = el.querySelector('.fig'), sl = el.querySelector('#zmr'); if (!fig || !sl) return;
    let speedFrac = (+sl.value || 0) >= 100 ? 1 : 0;
    let earthPhase = 0, shipPhase = 0;
    attachHqCanvas(fig, (c, W, H, t, dt) => {
      const en = isEn();
      speedFrac = lerpDt(speedFrac, (+sl.value || 0) >= 100 ? 1 : 0, dt, 16);
      earthPhase += dt * 1.6;
      shipPhase += dt * 1.6 * (1 - 0.5 * speedFrac);
      drawStars(c, W, H, t, 28, 39);
      const R = Math.min(W * 0.16, H * 0.30);
      const drawClock = (x, title, phase, col) => {
        c.strokeStyle = col; c.lineWidth = 2.2;
        c.beginPath(); c.arc(x, H * 0.48, R, 0, 6.283); c.stroke();
        for (let k = 0; k < 12; k++) {
          const ta = (k / 12) * 6.283;
          c.strokeStyle = 'rgba(244,241,234,0.28)'; c.lineWidth = 1;
          c.beginPath(); c.moveTo(x + Math.cos(ta) * (R - 6), H * 0.48 + Math.sin(ta) * (R - 6));
          c.lineTo(x + Math.cos(ta) * R, H * 0.48 + Math.sin(ta) * R); c.stroke();
        }
        const a = phase - Math.PI / 2;
        c.strokeStyle = col; c.lineWidth = 2.2;
        c.beginPath(); c.moveTo(x, H * 0.48); c.lineTo(x + Math.cos(a) * R * 0.74, H * 0.48 + Math.sin(a) * R * 0.74); c.stroke();
        label(c, title, x, H * 0.48 + R + 20, { color: col, fs: 10.5 });
      };
      drawClock(W * 0.32, en ? 'Earth · 100 days' : 'Dünya · 100 gün', earthPhase, '#8AC4EE');
      drawClock(W * 0.68, speedFrac > 0.5 ? (en ? '0.87c · 50 days' : '0,87c · 50 gün') : (en ? 'At rest · 100 days' : 'Duran · 100 gün'), shipPhase, '#EBC983');
    });
  }

  // ---- 25. GENİŞLEME (Sarmal Gökadalar + Metrik Uzay Kafesi + Kızılöteye Kayma + 1965 CMB Halkası) ----
  function upgradeGenisleme(el) {
    const fig = el.querySelector('.fig'), sl = el.querySelector('#gr'); if (!fig || !sl) return;
    let curK = (+sl.value || 0) / 6;
    attachHqCanvas(fig, (c, W, H, t, dt) => {
      curK = lerpDt(curK, (+sl.value || 0) / 6, dt, 18);
      const cx = W * 0.5, cy = H * 0.53, scale = 0.28 + curK * 0.92;
      // Uzayın kendisinin genişlemesini gösteren metrik ızgara
      const step = 28 * scale;
      c.strokeStyle = 'rgba(150,180,235,0.10)'; c.lineWidth = 1;
      for (let off = -4; off <= 4; off++) {
        c.beginPath(); c.moveTo(cx + off * step, 0); c.lineTo(cx + off * step, H); c.stroke();
        c.beginPath(); c.moveTo(0, cy + off * step); c.lineTo(W, cy + off * step); c.stroke();
      }
      // 1948/1965 Kozmik Mikrodalga Fon Işınımı (CMB) dış halesi
      if (curK > 0.58) {
        const ca = cl01((curK - 0.58) / 0.25);
        c.strokeStyle = `rgba(226,136,78,${(0.38 * ca).toFixed(2)})`; c.lineWidth = 8;
        c.beginPath(); c.ellipse(cx, cy, W * 0.44, H * 0.40, 0, 0, 6.283); c.stroke();
      }
      // Uzaklaşan sarmal gökadalar ve hız izleri
      for (let i = 0; i < 34; i++) {
        const a = i * 2.39996 + t * 0.03;
        const r0 = Math.sqrt(i / 34) * Math.min(W, H) * 0.42 * 0.30;
        const r = Math.sqrt(i / 34) * Math.min(W, H) * 0.45 * scale;
        const gx = cx + Math.cos(a) * r, gy = cy + Math.sin(a) * r * 0.78;
        if (curK > 0.08 && i > 0) {
          c.strokeStyle = 'rgba(236,134,88,0.28)'; c.lineWidth = 1;
          c.beginPath();
          c.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0 * 0.78);
          c.lineTo(gx, gy); c.stroke();
        }
        const redShift = cl01(curK * (i / 34) * 1.4);
        const col = i === 0 ? '#FFF6DA' : `rgba(${Math.round(lerp(220, 244, redShift))},${Math.round(lerp(232, 142, redShift))},${Math.round(lerp(250, 92, redShift))},0.92)`;
        c.save(); c.translate(gx, gy); c.rotate(a * 2 + t * 0.5);
        c.fillStyle = col;
        c.beginPath(); c.ellipse(0, 0, (2.8 + curK * 1.6) * 1.7, 2.2 + curK, 0, 0, 6.283); c.fill();
        c.restore();
      }
      label(c, isEn() ? `Metric expansion ${(scale * 100).toFixed(0)}%` : `Uzay dokusu genişleme ölçeği %${(scale * 100).toFixed(0)}`, cx, 18, { accent: true });
    });
  }

  // ---- 26. MENİ (4 Bez Salgı Akışı & Sülâle: 48 Yüzen Kuyruklu Hücreden Seçilen Tek Özün Yumurtaya Girişi) ----
  function upgradeMeni(el) {
    const fig = el.querySelector('.fig'); if (!fig) return;
    let ozF = 0, selIdx = 0;
    const sync = () => {
      const i = [...el.querySelectorAll('.i2 .ib')].findIndex(b => b.getAttribute('aria-pressed') === 'true');
      if (i >= 0) selIdx = i;
    };
    el.addEventListener('click', () => setTimeout(sync, 8));
    sync();

    const swimmers = Array.from({ length: 46 }, (_, i) => {
      const r = mkRng(211 + i * 13);
      return { u: r(), v: r(), sp: 0.55 + r() * 0.65, ph: r() * 6.28 };
    });
    const streamCols = ['#8AC4EE', '#EBC983', '#7ED8C8', '#E59B68'];

    attachHqCanvas(fig, (c, W, H, t, dt) => {
      const oz = el.querySelector('#mO') && el.querySelector('#mO').getAttribute('aria-pressed') === 'true';
      ozF = lerpDt(ozF, oz ? 1 : 0, dt, 16);
      const cx = W * 0.5, cy = H * 0.54, en = isEn();

      if (ozF < 0.98) {
        // Mod 1: 4 ayrı anatomik merkezden damla haznesine akan ışıklı sıvı akımları
        c.save();
        c.globalAlpha = 1 - ozF;
        const dr = Math.min(W, H) * 0.24;
        const dg = c.createRadialGradient(cx - dr * 0.2, cy - dr * 0.2, 4, cx, cy, dr);
        dg.addColorStop(0, 'rgba(210,235,255,0.24)'); dg.addColorStop(1, 'rgba(70,130,180,0.08)');
        c.fillStyle = dg; c.beginPath(); c.arc(cx, cy + 6, dr, 0, 6.283); c.fill();
        c.strokeStyle = 'rgba(229,182,100,0.42)'; c.lineWidth = 1.4; c.stroke();

        const corners = [[0.14, 0.24], [0.86, 0.24], [0.14, 0.84], [0.86, 0.84]];
        corners.forEach(([ux, uy], i) => {
          const sx = W * ux, sy = H * uy, tx = cx + (i % 2 ? 14 : -14), ty = cy + (i < 2 ? -6 : 16);
          const on = i === selIdx;
          c.strokeStyle = on ? streamCols[i] : 'rgba(244,241,234,0.16)';
          c.lineWidth = on ? 2.4 : 1.1;
          c.beginPath(); c.moveTo(sx, sy); c.quadraticCurveTo(cx, sy, tx, ty); c.stroke();
          for (let k = 0; k < (on ? 6 : 2); k++) {
            const p = (t * (on ? 0.75 : 0.35) + k / (on ? 6 : 2)) % 1;
            const q = 1 - p;
            const px = q * q * sx + 2 * q * p * cx + p * p * tx;
            const py = q * q * sy + 2 * q * p * sy + p * p * ty;
            c.fillStyle = streamCols[i];
            c.beginPath(); c.arc(px, py, on ? 3.2 : 1.8, 0, 6.283); c.fill();
          }
          c.fillStyle = streamCols[i];
          c.beginPath(); c.arc(sx, sy, on ? 6 : 4, 0, 6.283); c.fill();
        });
        c.restore();
      }

      if (ozF > 0.02) {
        // Mod 2 (Sülâle / Öz): Sağda ışıldayan yumurta hücresi + soldan dalgalanan kuyruklarıyla yüzen 46 hücreden YALNIZ BİRİNİN kabulü!
        c.save();
        c.globalAlpha = ozF;
        const ox = W * 0.78, oy = cy, or = Math.min(W, H) * 0.21;
        const og = c.createRadialGradient(ox - 6, oy - 6, 4, ox, oy, or * 1.35);
        og.addColorStop(0, '#FFF4CE'); og.addColorStop(0.55, 'rgba(229,174,86,0.58)'); og.addColorStop(1, 'rgba(229,174,86,0)');
        c.fillStyle = og; c.beginPath(); c.arc(ox, oy, or * 1.35, 0, 6.283); c.fill();
        c.strokeStyle = 'rgba(245,216,148,0.82)'; c.lineWidth = 1.8;
        c.beginPath(); c.arc(ox, oy, or, 0, 6.283); c.stroke();

        const drawSperm = (hx, hy, ang, col, chosen) => {
          c.save();
          c.translate(hx, hy);
          c.rotate(ang);
          c.strokeStyle = col; c.lineWidth = chosen ? 1.8 : 1.1;
          c.beginPath(); c.moveTo(-4, 0);
          for (let s = 1; s <= 10; s++) {
            c.lineTo(-4 - s * 2.1, Math.sin(t * 14 - s * 0.75) * (1.2 + s * 0.28));
          }
          c.stroke();
          c.fillStyle = chosen ? '#FFF3CC' : col;
          c.beginPath(); c.ellipse(0, 0, chosen ? 4.4 : 3.0, chosen ? 2.8 : 1.9, 0, 0, 6.283); c.fill();
          c.restore();
        };

        // 45 diğer hücre dış zarda yavaşlayıp dağılır
        swimmers.forEach((sw, i) => {
          if (i === 0) return;
          const p = (t * 0.22 * sw.sp + sw.u) % 1;
          const maxReach = ox - or - 18 - (i % 4) * 8;
          const sx = lerp(18, maxReach, p);
          const sy = H * (0.18 + sw.v * 0.68) + Math.sin(t * 2.4 + sw.ph) * 6;
          const fade = p > 0.82 ? (1 - p) / 0.18 : 1;
          drawSperm(sx, sy, Math.sin(t * 2 + sw.ph) * 0.14, `rgba(186,216,238,${(0.52 * fade).toFixed(2)})`, false);
        });

        // Seçilmiş TEK ÖZ (Sülâle) altın haleyle doğrudan yumurta zarına ulaşır ve dalga yayar
        const cp = redMotion() ? 0.92 : ((t * 0.34) % 1.25);
        const reach = Math.min(1, cp);
        const chX = lerp(28, ox - or + 3, reach * reach * (3 - 2 * reach));
        const chY = oy + Math.sin((1 - reach) * 5) * 10 * (1 - reach);
        const cg = c.createRadialGradient(chX, chY, 1, chX, chY, 16);
        cg.addColorStop(0, 'rgba(255,230,150,0.72)'); cg.addColorStop(1, 'rgba(255,230,150,0)');
        c.fillStyle = cg; c.beginPath(); c.arc(chX, chY, 16, 0, 6.283); c.fill();
        drawSperm(chX, chY, 0, '#EBC983', true);
        if (cp > 0.95) {
          const rp = (cp - 0.95) / 0.30;
          c.strokeStyle = `rgba(255,238,180,${(1 - rp).toFixed(2)})`; c.lineWidth = 2;
          c.beginPath(); c.arc(ox, oy, or + rp * 22, 0, 6.283); c.stroke();
        }
        c.restore();
      }
      label(c, oz ? (en ? 'Sulalah · 1 chosen cell reaches ovum' : 'Sülâle · milyonlarca hücreden seçilen tek öz') : (en ? '4 glandular fluid streams' : 'Dört ayrı merkezden karışan sıvı bileşenleri'), cx, 20, { accent: true });
    });
  }

  // ---- 27. PARMAK İZİ (4 Kaynak Sekmesine Duyarlı Kılcal Sırt Labirenti & Çatal/Minutiae Noktaları) ----
  function upgradeParmakIzi(el) {
    const fig = el.querySelector('.fig'); if (!fig) return;
    attachHqCanvas(fig, (c, W, H, t) => {
      const idx = activeSegIndex(el.querySelector('#pfb') || el), en = isEn();
      const cx = W * 0.5, cy = H * 0.56, rx = Math.min(W * 0.24, 68), ry = Math.min(H * 0.38, 86);
      // Parmak ucu konturu
      c.save();
      c.beginPath();
      c.moveTo(cx - rx, cy + ry);
      c.lineTo(cx - rx, cy - ry * 0.15);
      c.arc(cx, cy - ry * 0.15, rx, Math.PI, 0, false);
      c.lineTo(cx + rx, cy + ry);
      c.closePath();
      c.fillStyle = '#191512'; c.fill();
      c.strokeStyle = 'rgba(229,182,100,0.42)'; c.lineWidth = 1.4; c.stroke();
      c.clip();

      // 13 katmanlı kılcal whorl/loop sırt çizgileri (çatallı ve kesintili karakteristik izler)
      for (let i = 1; i <= 13; i++) {
        const s = i / 13;
        const wave = 0.5 + 0.5 * Math.sin(t * 2.2 - i * 0.45);
        c.strokeStyle = `rgba(229,182,100,${((idx === 3 ? 0.16 : 0.28) + wave * 0.42).toFixed(3)})`;
        c.lineWidth = 1.35;
        if (idx === 3) c.setLineDash([5, 4]);
        const gapA = (i * 0.85) % 1.4;
        c.beginPath();
        c.ellipse(cx + Math.sin(i) * 2, cy + 4, rx * 0.88 * s, ry * 0.86 * s, 0, gapA + 0.22, gapA + Math.PI * 1.78);
        c.stroke();
        c.setLineDash([]);
      }
      // Minutiae (çatal / uç) biyometrik düğüm noktaları
      if (idx !== 3) {
        const pts = [[-0.36, -0.22], [0.28, -0.30], [-0.44, 0.18], [0.38, 0.12], [-0.14, 0.34], [0.22, 0.42]];
        const act = Math.floor(t * 2.4) % pts.length;
        pts.forEach(([ux, uy], k) => {
          const px = cx + ux * rx, py = cy + uy * ry;
          const on = k === act;
          c.fillStyle = on ? '#FFF3CC' : 'rgba(229,182,100,0.62)';
          c.beginPath(); c.arc(px, py, on ? 3.2 : 2.0, 0, 6.283); c.fill();
          if (on) {
            c.strokeStyle = 'rgba(255,234,172,0.7)'; c.lineWidth = 1;
            c.beginPath(); c.arc(px, py, 7, 0, 6.283); c.stroke();
          }
        });
      }
      c.restore();

      if (idx === 2 && typeof S !== 'undefined' && S.ayet && S.ayet['75:4']) {
        const w = S.ayet['75:4'].ar.split(' ')[5] || 'بَنَانَهُۥ';
        arText(c, w, cx + rx + 48, cy - 10, 24, '#F5DFA8');
        label(c, 'el-Benân', cx + rx + 48, cy + 16, { fs: 10.5, accent: true });
      }
      label(c, idx === 3 ? (en ? 'Critical note · single source' : 'Kaynak sınırı · tek kitapta geçer') : (en ? 'Unique papillary ridge minutiae' : 'Benân · kişiye özgü kılcal sırt ve çatal noktaları'), cx, 18, { accent: true });
    });
  }

  // ---- 28. ÇİFTLER ----
  function upgradeCiftler(el) {
    const svgs = el.querySelectorAll('.ib svg');
    if (svgs[0]) svgs[0].outerHTML = `<svg class="mod-pair-emblem" viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="20" cy="20" r="4"/><ellipse cx="20" cy="11" rx="4" ry="7"/><ellipse cx="20" cy="29" rx="4" ry="7"/><ellipse cx="11" cy="20" rx="7" ry="4"/><ellipse cx="29" cy="20" rx="7" ry="4"/></svg>`;
    if (svgs[1]) svgs[1].outerHTML = `<svg class="mod-pair-emblem" viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M12 6c0 10 16 18 16 28M28 6c0 10-16 18-16 28"/><line x1="14" y1="14" x2="26" y2="14"/><line x1="14" y1="26" x2="26" y2="26"/></svg>`;
    if (svgs[2]) svgs[2].outerHTML = `<svg class="mod-pair-emblem" viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="14" cy="20" r="7"/><circle cx="26" cy="20" r="7"/><path d="M14 17v6M11 20h6M23 20h6"/></svg>`;
    const wrap = createStageAbove(el, 'ciftler', false);
    attachHqCanvas(wrap, (c, W, H, t) => {
      const i = Math.max(0, [...el.querySelectorAll('.i2 .ib')].findIndex(b => b.getAttribute('aria-pressed') === 'true'));
      const en = isEn(), cx = W * 0.5, cy = H * 0.55;
      if (i === 0) {
        // Bitkilerde erkek-dişi çiçek organı ve uçuşan polen çifti
        [-72, 72].forEach((ox, k) => {
          for (let p = 0; p < 6; p++) {
            const a = p * Math.PI / 3 + t * 0.18 * (k ? -1 : 1);
            c.strokeStyle = k ? 'rgba(196,158,236,0.78)' : 'rgba(229,182,100,0.82)'; c.lineWidth = 1.5;
            c.beginPath(); c.ellipse(cx + ox + Math.cos(a) * 18, cy + Math.sin(a) * 18, 12, 6, a, 0, 6.283); c.stroke();
          }
        });
        for (let m = 0; m < 10; m++) {
          const u = (t * 0.45 + m / 10) % 1;
          const px = lerp(cx - 50, cx + 50, u), py = cy - Math.sin(u * Math.PI) * 26;
          c.fillStyle = '#FFE28A'; c.beginPath(); c.arc(px, py, 2.3, 0, 6.283); c.fill();
        }
        label(c, en ? 'Botanical pairs · male & female organs' : 'Bitkilerde eşli yapı ve tozlaşma', cx, 20, { accent: true });
      } else if (i === 1) {
        // Çift sarmal DNA + baz çifti basamakları
        for (let x = W * 0.18; x <= W * 0.82; x += 14) {
          const ph = x * 0.032 - t * 2.4;
          const y1 = cy + Math.sin(ph) * 28, y2 = cy + Math.sin(ph + Math.PI) * 28;
          c.strokeStyle = 'rgba(244,241,234,0.22)'; c.lineWidth = 1.2;
          c.beginPath(); c.moveTo(x, y1); c.lineTo(x, y2); c.stroke();
          c.fillStyle = '#EBC983'; c.beginPath(); c.arc(x, y1, 3.2, 0, 6.283); c.fill();
          c.fillStyle = '#8AC4EE'; c.beginPath(); c.arc(x, y2, 3.2, 0, 6.283); c.fill();
        }
        label(c, en ? 'Paired human genetics' : 'İnsanda eşli yaratılış', cx, 20, { accent: true });
      } else if (i === 2) {
        // Madde (+) ve antimadde (-) ortak kütle merkezi yörüngesi
        const a = t * 2.0, r = 46;
        c.strokeStyle = 'rgba(244,241,234,0.18)'; c.setLineDash([4, 4]);
        c.beginPath(); c.arc(cx, cy, r, 0, 6.283); c.stroke(); c.setLineDash([]);
        const p1 = [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
        const p2 = [cx - Math.cos(a) * r, cy - Math.sin(a) * r];
        c.fillStyle = '#E5B664'; c.beginPath(); c.arc(p1[0], p1[1], 11, 0, 6.283); c.fill();
        c.fillStyle = '#78BCEE'; c.beginPath(); c.arc(p2[0], p2[1], 11, 0, 6.283); c.fill();
        label(c, '+', p1[0], p1[1], { color: '#141008', fs: 13 });
        label(c, '−', p2[0], p2[1], { color: '#08131E', fs: 13 });
        label(c, en ? 'Matter & antimatter pairs' : 'Atomaltı parçacık & karşıt parçacık çiftleri', cx, 20, { accent: true });
      } else {
        c.strokeStyle = 'rgba(244,241,234,0.28)'; c.setLineDash([4, 5]);
        c.beginPath(); c.moveTo(cx, 36); c.lineTo(cx, H - 22); c.stroke(); c.setLineDash([]);
        [-68, 68].forEach((ox, k) => {
          c.strokeStyle = k ? 'rgba(136,214,244,0.78)' : 'rgba(229,182,100,0.78)'; c.lineWidth = 1.7;
          c.beginPath(); c.arc(cx + ox, cy, 24 + Math.sin(t * 1.8 + k * Math.PI) * 3, 0, 6.283); c.stroke();
        });
        label(c, en ? 'Comparison · Quarks, leptons & exceptions' : 'Karşılaştırma · Kuark/lepton çiftleri ve sınırlar', cx, 20, { accent: true });
      }
    });
  }

  // ---- 29. EMBRİYO ----
  function upgradeEmbriyo(el) {
    const fig = el.querySelector('.fig'); if (!fig) return;
    fig.classList.add('is-hq', 'mod-emb-wrap');
    const img = document.createElement('img'); img.className = 'mod-emb-img'; img.alt = '';
    fig.insertBefore(img, fig.firstChild);
    // Tüm 5 evreyi peşinen önbelleğe al (geçişte sıfır bekleme!)
    const urls = [0, 1, 2, 3, 4].map(i => i === 0 ? `${kmRoot()}gorseller/konu/embriyo.webp` : `${kmRoot()}gorseller/adim/embriyo-${i + 1}.webp`);
    urls.forEach(u => { const im = new Image(); im.decoding = 'async'; im.src = u; });
    const update = () => {
      const i = Math.min(4, activeSegIndex(el.querySelector('#es') || el));
      const src = urls[i];
      if (img.getAttribute('data-src') !== src) {
        img.setAttribute('data-src', src);
        img.src = src;
      }
    };
    update();
    el.addEventListener('click', () => setTimeout(update, 8));
  }

  // ---- 30. BERZAH (Akışkan İki Tabakalı Akıntı Parçacıkları + Sonda) ----
  function upgradeBerzah(el) {
    const fig = el.querySelector('.fig'), probe = el.querySelector('#probe'); if (!fig || !probe) return;
    let curPx = (+probe.value || 38) / 100;
    attachHqCanvas(fig, (c, W, H, t, dt) => {
      const isStrait = el.querySelector('#bBogaz') && el.querySelector('#bBogaz').getAttribute('aria-pressed') === 'true';
      curPx = lerpDt(curPx, (+probe.value || 38) / 100, dt, 22);
      const surf = H * 0.14, floor = H * 0.86, en = isEn();
      const deepG = c.createLinearGradient(0, surf, 0, floor); deepG.addColorStop(0, '#0D456E'); deepG.addColorStop(1, '#041526');
      c.fillStyle = deepG; c.fillRect(0, surf, W, floor - surf);
      const boundY = u => isStrait ? surf + (floor - surf) * (0.46 + 0.06 * Math.sin(u * 5 + t * 1.1)) : surf + (floor - surf) * (u < 0.28 ? 0.98 : Math.max(0.24, 0.98 - (u - 0.28) * 1.18));
      c.beginPath(); c.moveTo(0, surf); c.lineTo(W, surf);
      for (let i = 44; i >= 0; i--) { const u = i / 44; c.lineTo(u * W, boundY(u) + Math.sin(u * 12 + t * 2.0) * 3.5); }
      c.closePath(); c.fillStyle = 'rgba(54,174,162,0.82)'; c.fill();

      // İki su kütlesinin kendi yoğunluk katmanında akan canlı akıntı parçacıkları
      for (let i = 0; i < 16; i++) {
        const u1 = (t * 0.20 + i / 16) % 0.88;
        const y1 = lerp(surf + 10, boundY(u1) - 8, (i % 3 + 0.5) / 3.5);
        drawArrow(c, u1 * W - 8, y1, u1 * W + 6, y1, 'rgba(225,255,248,0.65)', 1.3);
        const u2 = isStrait ? (1 - ((t * 0.16 + i / 16) % 0.86)) : (0.36 + ((t * 0.12 + i / 16) % 0.60));
        const b2 = boundY(u2);
        if (floor - b2 > 18) {
          const y2 = lerp(b2 + 10, floor - 10, (i % 3 + 0.5) / 3.5);
          if (isStrait) drawArrow(c, u2 * W + 8, y2, u2 * W - 6, y2, 'rgba(146,204,250,0.58)', 1.3);
          else { c.fillStyle = 'rgba(146,204,250,0.55)'; c.beginPath(); c.arc(u2 * W, y2, 2, 0, 6.283); c.fill(); }
        }
      }

      c.strokeStyle = 'rgba(229,200,140,0.90)'; c.lineWidth = 2.2; c.setLineDash([6, 4]);
      c.beginPath(); for (let i = 0; i <= 50; i++) { const u = i / 50; const y = boundY(u); if (!i) c.moveTo(u * W, y); else c.lineTo(u * W, y); } c.stroke(); c.setLineDash([]);
      const sx = Math.max(24, Math.min(W - 24, curPx * W));
      c.strokeStyle = '#F4F1EA'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(sx, surf); c.lineTo(sx, floor); c.stroke();
      c.fillStyle = '#EBC983'; c.beginPath(); c.arc(sx, boundY(curPx), 4.5, 0, 6.283); c.fill();
      label(c, isStrait ? (en ? 'Atlantic (upper →)' : 'Atlas suyu (üst →)') : (en ? 'Fresh river (→)' : 'Tatlı nehir suyu (→)'), 18, surf + 18, { align: 'left', fs: 10.5 });
      label(c, en ? 'Halocline barrier' : 'Berzah · yoğunluk sınırı', W * 0.52, boundY(0.52) - 12, { accent: true, fs: 10.5 });
      label(c, isStrait ? (en ? 'Mediterranean (← lower)' : 'Akdeniz suyu (← alt)') : (en ? 'Salty sea' : 'Tuzlu deniz suyu'), W - 18, floor - 18, { align: 'right', fs: 10.5 });
    });
  }

  // ---- 31. PETROL (5 Sekmenin Tamamı Ayrı Jeolojik Simülasyon!) ----
  function upgradePetrol(el) {
    const fig = el.querySelector('.fig'); if (!fig) return;
    attachHqCanvas(fig, (c, W, H, t) => {
      const step = activeSegIndex(el.querySelector('#ps') || el), en = isEn();
      const topY = H * 0.22;
      if (step === 0) {
        // 1. Otlak & alg/organik madde: güneşli denizde dibe çöken yeşil organik parçacıklar
        const sg = c.createLinearGradient(0, 0, 0, H);
        sg.addColorStop(0, '#144B6B'); sg.addColorStop(0.76, '#0B2438'); sg.addColorStop(0.76, '#3B3022'); sg.addColorStop(1, '#201810');
        c.fillStyle = sg; c.fillRect(0, 0, W, H);
        for (let i = 0; i < 28; i++) {
          const p = (t * 0.24 + i / 28) % 1;
          const x = W * (0.10 + ((i * 0.29) % 0.80)) + Math.sin(t * 1.6 + i) * 5;
          const y = lerp(24, H * 0.74, p);
          c.fillStyle = 'rgba(134,218,148,0.85)';
          c.beginPath(); c.arc(x, y, 2.6, 0, 6.283); c.fill();
        }
        label(c, en ? '1. Algae & organic matter settling' : '1. Alg ve organik maddenin çökelmesi', W * 0.5, 18, { accent: true });
      } else if (step === 1) {
        // 2. Çürüme: deniz tabanında bakteri etkisiyle kehribar/yağlı damlacıklara dönüşüm
        c.fillStyle = '#0C2436'; c.fillRect(0, 0, W, H * 0.45);
        c.fillStyle = '#2E251B'; c.fillRect(0, H * 0.45, W, H * 0.55);
        for (let i = 0; i < 26; i++) {
          const x = W * (0.12 + ((i * 0.31) % 0.76)), y = H * (0.54 + (i % 4) * 0.09);
          const pulse = 0.5 + 0.5 * Math.sin(t * 2.2 + i);
          c.fillStyle = `rgba(229,176,88,${(0.45 + 0.45 * pulse).toFixed(2)})`;
          c.beginPath(); c.arc(x, y, 3.2 + pulse * 1.2, 0, 6.283); c.fill();
        }
        label(c, en ? '2. Anaerobic decay into oily kerogen' : '2. Deniz yatağında çürüme ve yağlı kalıntı', W * 0.5, 18, { accent: true });
      } else if (step === 2) {
        // 3. Çamur altında kalma: üst üste binen tortul kayaç basıncıyla siyaha dönüşüm
        ['#3D3226', '#2F261D', '#211B15', '#120E0B'].forEach((col, i) => {
          c.fillStyle = col; c.fillRect(0, topY + (H - topY) * i / 4, W, (H - topY) / 4);
        });
        [-0.22, 0, 0.22].forEach(ox => drawArrow(c, W * (0.5 + ox), topY + 10, W * (0.5 + ox), topY + 34, 'rgba(229,182,100,0.75)', 1.6));
        for (let i = 0; i < 22; i++) {
          const x = W * (0.16 + ((i * 0.27) % 0.68)), y = H * (0.74 + (i % 3) * 0.06);
          c.fillStyle = '#070605'; c.strokeStyle = 'rgba(229,182,100,0.5)'; c.lineWidth = 1;
          c.beginPath(); c.arc(x, y, 4, 0, 6.283); c.fill(); c.stroke();
        }
        label(c, en ? '3. Burial under mud, heat & rock pressure' : '3. Çamur altında sıkışma ve petrole dönüşüm', W * 0.5, 18, { accent: true });
      } else if (step === 3) {
        // 4. Göç: gözenekli kumtaşı içinden yukarı süzülen petrol damlacıkları
        ['#3A3024', '#2C241B', '#1F1914'].forEach((col, i) => {
          c.fillStyle = col; c.fillRect(0, topY + (H - topY) * i / 3, W, (H - topY) / 3);
        });
        for (let i = 0; i < 24; i++) {
          const p = (t * 0.34 + i / 24) % 1;
          const x = W * (0.20 + ((i * 0.23) % 0.60)) + Math.sin(p * 8 + i) * 10;
          const y = lerp(H - 14, topY + 24, p);
          c.fillStyle = '#0C0907'; c.strokeStyle = '#E5B664'; c.lineWidth = 1.2;
          c.beginPath(); c.arc(x, y, 3.5, 0, 6.283); c.fill(); c.stroke();
        }
        label(c, en ? '4. Upward migration through porous rock' : '4. Gözenekli kayaç içinde yukarı göç', W * 0.5, 18, { accent: true });
      } else {
        // 5. Birikme: geçirimsiz antiklinal kapak kayası altında petrol kapanı + 1859 Drake kuyusu
        c.fillStyle = '#2C231A'; c.fillRect(0, topY, W, H - topY);
        const rx = W * 0.5, ry = H * 0.62;
        // Geçirimsiz kemer kapak kayası
        c.strokeStyle = '#9E9689'; c.lineWidth = 10;
        c.beginPath(); c.moveTo(W * 0.16, ry + 42); c.quadraticCurveTo(rx, ry - 48, W * 0.84, ry + 42); c.stroke();
        // Kapan altında siyah petrol havuzu
        c.fillStyle = '#080605';
        c.beginPath(); c.moveTo(W * 0.24, ry + 28); c.quadraticCurveTo(rx, ry - 38, W * 0.76, ry + 28); c.closePath(); c.fill();
        c.strokeStyle = 'rgba(229,182,100,0.75)'; c.lineWidth = 1.8; c.stroke();
        // Sondaj borusu
        c.strokeStyle = '#EBC983'; c.lineWidth = 2;
        c.beginPath(); c.moveTo(rx, topY - 12); c.lineTo(rx, ry - 2); c.stroke();
        label(c, en ? '5. Anticlinal cap-rock trap (1859 · 21 m)' : '5. Geçirimsiz kapak kayası altında birikme', rx, 18, { accent: true });
      }
    });
  }

  // ---- 32. RÜZGÂR (3 Sekme Tam Fizik: Sallanan Erkek/Dişi Çiçek + 32 Polen / Deniz Köpüğü->Bulut / Bucaille İkili) ----
  function upgradeRuzgar(el) {
    const fig = el.querySelector('.fig'); if (!fig) return;
    const seeds = Array.from({ length: 32 }, (_, i) => {
      const r = mkRng(307 + i * 11);
      return [r(), r(), 0.65 + r() * 0.7];
    });

    const drawBotanicalFlower = (c, bx, gy, headY, r, petalCol, isFemale, t) => {
      const sway = Math.sin(t * 2.1 + (isFemale ? 1.4 : 0)) * 5;
      const hx = bx + sway;
      // Sap ve yaprak
      c.strokeStyle = '#5D8C5A'; c.lineWidth = 2.6;
      c.beginPath(); c.moveTo(bx, gy); c.quadraticCurveTo(bx + sway * 0.4, (gy + headY) * 0.5, hx, headY); c.stroke();
      c.fillStyle = 'rgba(93,140,90,0.75)';
      c.beginPath(); c.ellipse(bx + (isFemale ? -10 : 10), (gy + headY) * 0.62, 9, 4, isFemale ? -0.4 : 0.4, 0, 6.283); c.fill();
      // Taç yapraklar
      for (let p = 0; p < 6; p++) {
        const a = (p / 6) * 6.283 + sway * 0.02;
        c.fillStyle = petalCol;
        c.beginPath(); c.ellipse(hx + Math.cos(a) * r * 0.85, headY + Math.sin(a) * r * 0.85, r * 0.65, r * 0.36, a, 0, 6.283); c.fill();
      }
      if (!isFemale) {
        // Erkek organlar (altın anter başçıkları)
        for (let s = -2; s <= 2; s++) {
          const ax = hx + s * 4.5, ay = headY - r * 0.8 - Math.abs(s) * -1.5;
          c.strokeStyle = '#F0D58C'; c.lineWidth = 1.1;
          c.beginPath(); c.moveTo(hx, headY); c.lineTo(ax, ay); c.stroke();
          c.fillStyle = '#F5C542';
          c.beginPath(); c.arc(ax, ay, 2.3, 0, 6.283); c.fill();
        }
      } else {
        // Dişi tepecik (stigma)
        c.fillStyle = '#FFE4A0';
        c.beginPath(); c.arc(hx, headY, r * 0.44, 0, 6.283); c.fill();
      }
      return [hx, headY];
    };

    const drawPollination = (c, x0, w, H, t) => {
      const gy = H * 0.86, r = Math.min(w * 0.07, 17);
      c.fillStyle = '#14110D'; c.fillRect(x0, gy, w, H - gy);
      const [ax, ay] = drawBotanicalFlower(c, x0 + w * 0.20, gy, H * 0.56, r, 'rgba(240,234,224,0.88)', false, t);
      const [bx, by] = drawBotanicalFlower(c, x0 + w * 0.80, gy, H * 0.56, r, 'rgba(214,154,186,0.84)', true, t);
      // İpeksi rüzgâr akım çizgileri
      for (let i = 0; i < 3; i++) {
        const yOff = (i - 1) * 16;
        c.strokeStyle = 'rgba(229,182,100,0.20)'; c.lineWidth = 1.1;
        c.beginPath();
        c.moveTo(ax + r, ay + yOff * 0.4);
        c.bezierCurveTo(x0 + w * 0.42, ay - 34 + yOff, x0 + w * 0.62, by - 10 + yOff, bx - r, by + yOff * 0.3);
        c.stroke();
      }
      // 28 altın polen tanesi erkek anterden dişi stigmayla kavuşur
      seeds.slice(0, 28).forEach(([u0, v0, sp]) => {
        const u = redMotion() ? u0 : ((t * 0.34 * sp + u0) % 1);
        const px = lerp(ax + 4, bx - 4, u);
        const arc = Math.sin(u * Math.PI) * (24 + v0 * 24);
        const py = lerp(ay - 6, by, u) - arc + Math.sin(u * 10 + t * 3) * 3;
        c.fillStyle = `rgba(248,204,88,${(0.35 + 0.65 * Math.sin(u * Math.PI)).toFixed(2)})`;
        c.beginPath(); c.arc(px, py, 2.3, 0, 6.283); c.fill();
      });
    };

    const drawCloudSeeding = (c, x0, w, H, t) => {
      const sy = H * 0.80, cx = x0 + w * 0.5;
      const sg = c.createLinearGradient(0, sy, 0, H);
      sg.addColorStop(0, '#134468'); sg.addColorStop(1, '#071828');
      c.fillStyle = sg; c.fillRect(x0, sy, w, H - sy);
      c.strokeStyle = 'rgba(164,224,255,0.65)'; c.lineWidth = 1.6;
      c.beginPath();
      for (let x = x0; x <= x0 + w; x += 8) {
        const y = sy + Math.sin(x * 0.04 + t * 2.4) * 3;
        if (x === x0) c.moveTo(x, y); else c.lineTo(x, y);
      }
      c.stroke();
      // Üstte kümülonimbus bulutu
      [[-28, 4, 24], [0, -6, 32], [28, 4, 24]].forEach(([ox, oy, cr]) => {
        const cg = c.createRadialGradient(cx + ox, H * 0.25 + oy, 3, cx + ox, H * 0.25 + oy, cr * 1.3);
        cg.addColorStop(0, 'rgba(220,230,242,0.78)'); cg.addColorStop(1, 'rgba(30,40,56,0)');
        c.fillStyle = cg; c.beginPath(); c.arc(cx + ox, H * 0.25 + oy, cr * 1.3, 0, 6.283); c.fill();
      });
      // Deniz köpüğünden yükselen tuz/aerosol çekirdekleri + yoğunlaşan su buharı haleleri + yağmur
      seeds.slice(0, 22).forEach(([u0, v0, sp], i) => {
        const p = redMotion() ? u0 : ((t * 0.28 * sp + u0) % 1);
        const x = x0 + w * (0.14 + v0 * 0.72) + Math.sin(p * 6 + i) * 7;
        const y = lerp(sy - 3, H * 0.28, p);
        c.fillStyle = 'rgba(244,248,255,0.82)';
        c.beginPath(); c.arc(x, y, 2.0, 0, 6.283); c.fill();
        if (p > 0.42) {
          const cond = (p - 0.42) / 0.58;
          c.fillStyle = `rgba(122,202,252,${(0.36 * cond).toFixed(2)})`;
          c.beginPath(); c.arc(x, y, 2 + cond * 8, 0, 6.283); c.fill();
        }
      });
      for (let r = 0; r < 10; r++) {
        const rx = cx - 34 + r * 7.5, ry = H * 0.34 + ((t * 84 + r * 19) % (sy - H * 0.36));
        c.strokeStyle = 'rgba(136,204,250,0.52)'; c.lineWidth = 1.2;
        c.beginPath(); c.moveTo(rx, ry); c.lineTo(rx - 2, ry + 8); c.stroke();
      }
    };

    attachHqCanvas(fig, (c, W, H, t) => {
      const btn = el.querySelector('.seg button[aria-pressed="true"]');
      const k = btn ? btn.dataset.k : 'bit', en = isEn();
      if (k === 'bit') {
        drawPollination(c, 0, W, H, t);
        label(c, en ? 'Male stamen' : 'Erkek organ', W * 0.20, H * 0.34, { fs: 10.5 });
        label(c, en ? 'Female stigma' : 'Dişi tepecik', W * 0.80, H * 0.34, { fs: 10.5 });
        label(c, en ? 'Wind-borne pollen fertilization' : 'Rüzgârla taşınan polen tozlaşması', W * 0.5, 18, { accent: true });
      } else if (k === 'bul') {
        drawCloudSeeding(c, 0, W, H, t);
        label(c, en ? 'Sea-spray aerosols → cloud condensation & rain' : 'Deniz köpüğü aerosolleri → bulut yoğunlaşması ve yağış', W * 0.5, 18, { accent: true, color: '#9CD6FA' });
      } else {
        drawPollination(c, 0, W * 0.49, H, t);
        drawCloudSeeding(c, W * 0.51, W * 0.49, H, t);
        c.strokeStyle = 'rgba(244,241,234,0.28)'; c.setLineDash([4, 5]);
        c.beginPath(); c.moveTo(W * 0.5, 30); c.lineTo(W * 0.5, H - 12); c.stroke(); c.setLineDash([]);
        label(c, en ? '1. Pollination' : '1. Bitki tozlaşması', W * 0.25, 18, { accent: true, fs: 10.5 });
        label(c, en ? '2. Cloud seeding' : '2. Bulut aşılama', W * 0.75, 18, { color: '#9CD6FA', fs: 10.5 });
      }
    });
  }

  // ---- 33. BULUT (#blR 0..3: Rüzgârla Sürülme -> Birleşme -> Kule Yığılma & Yukarı Çekiş -> Yağmur, Dolu & Şimşek) ----
  function upgradeBulut(el) {
    const fig = el.querySelector('.fig'), sl = el.querySelector('#blR'); if (!fig) return;
    let curStep = sl ? (+sl.value || 0) : activeSegIndex(el);
    attachHqCanvas(fig, (c, W, H, t, dt) => {
      const tgt = sl ? (+sl.value || 0) : activeSegIndex(el);
      curStep = lerpDt(curStep, tgt, dt, 18);
      const en = isEn(), cx = W * 0.5;
      const mg = cl01(curStep / 1.15), tower = cl01((curStep - 1.0) / 1.0), precip = cl01((curStep - 2.0) / 0.8);

      // Fırtına şimşek aydınlanması (aşama 3)
      const flash = precip > 0.35 && !redMotion() ? Math.pow(Math.max(0, Math.sin(t * 4.7) * Math.sin(t * 11.3)), 14) * precip : 0;
      if (flash > 0.02) {
        c.fillStyle = `rgba(215,232,255,${(flash * 0.26).toFixed(3)})`;
        c.fillRect(0, 0, W, H);
      }

      // Küçük kümülüs parçalarının rüzgârla merkeze sürülüp birleşmesi ve dikey kuleleşmesi
      const spread = 1 - mg * 0.62;
      const cells = [
        [-115, 8, 44], [115, 10, 46], [-62, -6, 54], [64, -4, 54], [0, -18, 66]
      ];
      cells.forEach(([ox, oy, r], i) => {
        const x = cx + ox * spread + Math.sin(t * 0.9 + i) * 4 * (1 - mg * 0.5);
        const y = H * 0.50 + oy;
        const pg = c.createRadialGradient(x, y - 6, 4, x, y, r);
        pg.addColorStop(0, 'rgba(222,230,242,0.86)'); pg.addColorStop(1, 'rgba(30,38,54,0)');
        c.fillStyle = pg; c.beginPath(); c.arc(x, y, r, 0, 6.283); c.fill();
      });

      if (tower > 0.02) {
        for (let k = 1; k <= 4; k++) {
          const ty = H * 0.46 - k * 24 * tower;
          const tr = (64 - k * 6) * (k === 4 ? 1.28 : 1);
          const tg = c.createRadialGradient(cx, ty, 5, cx, ty, tr);
          tg.addColorStop(0, `rgba(${210 + k * 8},${220 + k * 7},242,${(0.78 * tower).toFixed(2)})`);
          tg.addColorStop(1, 'rgba(28,36,52,0)');
          c.fillStyle = tg; c.beginPath(); c.arc(cx, ty, tr, 0, 6.283); c.fill();
        }
        // Bulut içi sıcak yukarı konveksiyon çekiş okları
        for (let u = 0; u < 12; u++) {
          const p = (t * 0.65 + u / 12) % 1;
          const ux = cx + ((u % 3) - 1) * 26 + Math.sin(p * 6 + u) * 5;
          const uy = lerp(H * 0.56, H * (0.46 - 88 * tower / H), p);
          c.fillStyle = `rgba(245,204,126,${(0.75 * tower * (1 - precip * 0.4) * Math.sin(p * Math.PI)).toFixed(2)})`;
          c.beginPath(); c.arc(ux, uy, 2.3, 0, 6.283); c.fill();
        }
      }

      if (curStep < 0.9) {
        const wa = 1 - curStep / 0.9;
        drawArrow(c, 22, H * 0.50, 68, H * 0.50, `rgba(154,212,250,${(0.75 * wa).toFixed(2)})`, 1.8);
        drawArrow(c, W - 22, H * 0.50, W - 68, H * 0.50, `rgba(154,212,250,${(0.75 * wa).toFixed(2)})`, 1.8);
      }

      // Yağmur çizgileri, beyaz dolu taneleri ve şimşek çatalı
      if (precip > 0.02) {
        for (let i = 0; i < 24; i++) {
          const isHail = i % 3 === 0;
          const p = (t * (isHail ? 0.85 : 0.72) + i / 24) % 1;
          const rx = cx - 82 + ((i * 19) % 164);
          const ry = lerp(H * 0.52, H - 10, p);
          if (isHail) {
            c.fillStyle = `rgba(240,248,255,${(0.92 * precip).toFixed(2)})`;
            c.beginPath(); c.arc(rx, ry, 2.6, 0, 6.283); c.fill();
          } else {
            c.strokeStyle = `rgba(136,204,252,${(0.72 * precip).toFixed(2)})`; c.lineWidth = 1.4;
            c.beginPath(); c.moveTo(rx, ry); c.lineTo(rx - 3, ry + 11); c.stroke();
          }
        }
        if (flash > 0.15) {
          c.strokeStyle = `rgba(255,248,214,${Math.min(1, flash * 1.4).toFixed(2)})`; c.lineWidth = 2.2;
          c.beginPath();
          c.moveTo(cx + 8, H * 0.44); c.lineTo(cx - 8, H * 0.58);
          c.lineTo(cx + 6, H * 0.64); c.lineTo(cx - 12, H * 0.88);
          c.moveTo(cx - 8, H * 0.58); c.lineTo(cx - 26, H * 0.72);
          c.stroke();
        }
      }

      const stageLbl = curStep < 0.75
        ? (en ? '1. Wind drives cloud fragments' : '1. Rüzgârla sürülme')
        : curStep < 1.55
        ? (en ? '2. Small clouds merge' : '2. Bulutların birleşmesi')
        : curStep < 2.35
        ? (en ? '3. Vertical updraft & piling up' : '3. Yukarı çekiş ve dağ gibi yığılma')
        : (en ? '4. Heavy rain, hail & lightning' : '4. Yağmur, dolu ve şimşek');
      label(c, stageLbl, cx, 18, { accent: true });
    });
  }

  // ---- 34. YERALTI (4 Tarihsel Su Döngüsü Modelinin Tamamı Ayrı Animasyon!) ----
  function upgradeYeralti(el) {
    const fig = el.querySelector('.fig'); if (!fig) return;
    attachHqCanvas(fig, (c, W, H, t) => {
      const btn = el.querySelector('.seg button[aria-pressed="true"]');
      const k = btn ? btn.dataset.k : 'thales', en = isEn();
      const gY = H * 0.46;
      // Ortak kesit: sol okyanus, sağ dağ ve yamaç pınarı
      c.fillStyle = '#3E3328';
      c.beginPath();
      c.moveTo(0, gY + 18); c.lineTo(W * 0.30, gY + 18);
      c.lineTo(W * 0.60, H * 0.18); c.lineTo(W * 0.90, gY + 6);
      c.lineTo(W, gY + 14); c.lineTo(W, H); c.lineTo(0, H); c.closePath(); c.fill();
      c.fillStyle = '#124C74'; c.fillRect(0, gY + 14, W * 0.30, H - gY - 14);

      const spX = W * 0.88, spY = gY + 6;
      c.fillStyle = '#7ED8EA'; c.beginPath(); c.arc(spX, spY, 5, 0, 6.283); c.fill();

      if (k === 'thales') {
        // Thales & Platon: rüzgârla okyanustan karaya basılan su yayı + girdap
        drawArrow(c, 18, gY, W * 0.24, gY, 'rgba(180,226,255,0.8)', 1.8);
        c.strokeStyle = 'rgba(104,196,244,0.75)'; c.lineWidth = 2.4;
        c.beginPath(); c.moveTo(W * 0.24, gY + 26); c.quadraticCurveTo(W * 0.54, H * 0.90, spX, spY + 4); c.stroke();
        for (let i = 0; i < 8; i++) {
          const u = (t * 0.4 + i / 8) % 1, q = 1 - u;
          const px = q * q * W * 0.24 + 2 * q * u * W * 0.54 + u * u * spX;
          const py = q * q * (gY + 26) + 2 * q * u * (H * 0.90) + u * u * (spY + 4);
          c.fillStyle = '#B8ECFF'; c.beginPath(); c.arc(px, py, 2.6, 0, 6.283); c.fill();
        }
        label(c, en ? 'Thales & Plato · ocean water forced inland' : 'Thales & Platon · okyanus suyunun rüzgârla basılması', W * 0.5, 16, { accent: true });
      } else if (k === 'aristo') {
        // Aristo: yerden soğuk dağ mağarasına yükselen buhar ve yeraltı gölü
        c.fillStyle = '#0A1E30'; c.beginPath(); c.ellipse(W * 0.60, H * 0.46, 30, 11, 0, 0, 6.283); c.fill();
        c.fillStyle = 'rgba(92,184,232,0.82)'; c.beginPath(); c.ellipse(W * 0.60, H * 0.74, 48, 14, 0, 0, 6.283); c.fill();
        for (let i = 0; i < 10; i++) {
          const p = (t * 0.35 + i / 10) % 1;
          const vx = lerp(W * 0.42, W * 0.60, p), vy = lerp(H * 0.88, H * 0.48, p);
          c.fillStyle = 'rgba(230,242,255,0.62)'; c.beginPath(); c.arc(vx, vy, 2.2, 0, 6.283); c.fill();
        }
        drawArrow(c, W * 0.68, H * 0.72, spX - 4, spY + 6, '#6CC6F0', 2);
        label(c, en ? 'Aristotle · ground vapour condensing in caverns' : 'Aristo · toprak buharının soğuk mağarada yoğunlaşması', W * 0.5, 16, { accent: true });
      } else {
        // Palissy (1580) & Zümer 39:21: buluttan yağan yağmurun toprağa sızıp akifer pınarlarını beslemesi
        const clX = k === 'zumer' ? W * 0.64 : W * 0.52;
        [[-22, 2, 18], [0, -5, 24], [22, 2, 18]].forEach(([ox, oy, cr]) => {
          c.fillStyle = 'rgba(205,218,234,0.78)';
          c.beginPath(); c.arc(clX + ox, 34 + oy, cr, 0, 6.283); c.fill();
        });
        // Yağmur damlaları + toprak içi süzülme (infiltrasyon) + yeraltı akifer damarı
        for (let i = 0; i < 14; i++) {
          const p = (t * 0.65 + i / 14) % 1;
          const rx = clX - 28 + (i % 7) * 9.5;
          const surfHit = lerp(H * 0.20, gY, Math.abs(rx - W * 0.60) / (W * 0.30));
          if (p < 0.5) {
            const ry = lerp(46, surfHit, p * 2);
            c.strokeStyle = 'rgba(146,218,252,0.85)'; c.lineWidth = 1.4;
            c.beginPath(); c.moveTo(rx, ry); c.lineTo(rx - 2, ry + 9); c.stroke();
          } else {
            const sy = lerp(surfHit + 4, H * 0.66, (p - 0.5) * 2);
            c.fillStyle = 'rgba(116,222,238,0.85)';
            c.beginPath(); c.arc(rx, sy, 2.1, 0, 6.283); c.fill();
          }
        }
        c.strokeStyle = 'rgba(88,214,226,0.85)'; c.lineWidth = 7; c.lineCap = 'round';
        c.beginPath(); c.moveTo(clX - 18, H * 0.68); c.quadraticCurveTo(W * 0.76, H * 0.70, spX, spY + 2); c.stroke();
        label(c, k === 'zumer' ? (en ? 'Zumar 39:21 · Sky water placed into underground springs' : 'Zümer 39:21 · Gökten inen suyun yeraltı kaynaklarına yerleşmesi') : (en ? 'Palissy (1580) · Rain infiltration feeds springs' : 'Palissy (1580) · Yağmur sızmasıyla beslenen akifer'), W * 0.5, 16, { accent: true });
      }
    });
  }

  // ---- 35. GÜL ----
  function upgradeGul(el) {
    const fig = el.querySelector('.fig'); if (!fig) return;
    attachHqCanvas(fig, (c, W, H, t) => {
      const mainSeg = el.querySelector('.seg');
      const tab = mainSeg ? Math.max(0, [...mainSeg.querySelectorAll('button')].findIndex(b => b.getAttribute('aria-pressed') === 'true')) : 0;
      const subSeg = el.querySelector('#gus .seg');
      const sub = subSeg ? [...subSeg.querySelectorAll('button')].findIndex(b => b.getAttribute('aria-pressed') === 'true') : -1;
      const en = isEn(), cx = W * 0.5, cy = H * 0.54;
      drawStars(c, W, H, t, 42, 71);
      if (tab === 0) {
        const pulse = 1 + Math.sin(t * 1.4) * 0.06;
        const g = c.createRadialGradient(cx, cy, 6, cx, cy, Math.min(W, H) * 0.44 * pulse);
        g.addColorStop(0, 'rgba(255,222,168,0.92)'); g.addColorStop(0.45, 'rgba(212,68,54,0.52)'); g.addColorStop(1, 'rgba(0,0,0,0)');
        c.fillStyle = g; c.beginPath(); c.ellipse(cx, cy, W * 0.36 * pulse, 42, -0.15, 0, 6.283); c.fill();
        c.strokeStyle = 'rgba(255,236,196,0.85)'; c.lineWidth = 2;
        c.beginPath(); c.moveTo(cx - W * 0.28, cy + 16); c.quadraticCurveTo(cx, cy - 8, cx + W * 0.28, cy - 16); c.stroke();
        label(c, en ? 'Sky splitting like crimson oil/leather' : 'Kıyamet sahnesi · göğün yarılıp kızarması', cx, 20, { accent: true });
      } else if (tab === 1) {
        for (let ring = 0; ring < 2; ring++) {
          const petals = ring ? 10 : 7, dist = ring ? 44 : 26;
          for (let k = 0; k < petals; k++) {
            const a = k * (6.283 / petals) + t * (ring ? -0.10 : 0.14);
            c.fillStyle = ring ? 'rgba(196,58,54,0.22)' : 'rgba(232,96,76,0.30)';
            c.beginPath(); c.ellipse(cx + Math.cos(a) * dist, cy + Math.sin(a) * dist * 0.84, 38, 20, a, 0, 6.283); c.fill();
          }
        }
        c.beginPath(); c.arc(cx, cy, 12, 0, 6.283); c.fillStyle = '#FFF0CE'; c.fill();
        label(c, en ? 'Rosette Nebula (NGC 2237)' : 'Rosette (Gül) Bulutsusu · 5.200 ışık yılı', cx, 20, { accent: true });
      } else {
        const f = [['#E86A42', 25], ['#F2F6FA', 9], ['#8CCDF2', 7], ['#07080D', 14]];
        f.forEach(([col, r], i) => {
          const x = W * (0.2 + i * 0.2), hi = i === sub;
          if (i === 2) {
            const a = t * 4;
            c.strokeStyle = 'rgba(140,205,242,0.5)'; c.lineWidth = 3;
            c.beginPath(); c.moveTo(x - Math.cos(a) * 24, cy - Math.sin(a) * 24); c.lineTo(x + Math.cos(a) * 24, cy + Math.sin(a) * 24); c.stroke();
          }
          c.beginPath(); c.arc(x, cy, r + (hi ? 4 : 0), 0, 6.283); c.fillStyle = col; c.fill();
          c.strokeStyle = hi ? '#F2CE82' : 'rgba(229,182,100,0.48)'; c.lineWidth = hi ? 2.4 : 1.3; c.stroke();
        });
        label(c, en ? 'Stellar evolution fates' : 'Yıldızların sonu: dev → cüce → nötron → karadelik', cx, 20, { accent: true });
      }
    });
  }

  // ---- 36. ACI (3 Deri Katmanı + Alev + Dallanan Sinir Liflerinde Yükselen ve Tam Kalınlıkta Sönen Sinyaller!) ----
  function upgradeAci(el) {
    const fig = el.querySelector('.fig'); if (!fig) return;
    let curDmg = 0;
    attachHqCanvas(fig, (c, W, H, t, dt) => {
      const idx = activeSegIndex(el.querySelector('#acb') || el), en = isEn();
      const tgtDmg = idx === 0 ? 0 : idx === 5 ? 1.0 : Math.min(1, idx * 0.26);
      curDmg = lerpDt(curDmg, tgtDmg, dt, 18);

      // 3 anatomik deri katmanı: Epidermis / Dermis / Subkutan doku
      const yEpi = H * 0.24, yDer = H * 0.46, ySub = H * 0.78;
      c.fillStyle = '#52382B'; c.fillRect(0, yEpi, W, yDer - yEpi);
      c.fillStyle = '#38251E'; c.fillRect(0, yDer, W, ySub - yDer);
      c.fillStyle = '#211714'; c.fillRect(0, ySub, W, H - ySub);

      // Yanık cephesi derinliği
      if (curDmg > 0.01) {
        const burnH = (H - yEpi) * curDmg * 0.82;
        const bg = c.createLinearGradient(0, yEpi, 0, yEpi + burnH);
        bg.addColorStop(0, curDmg > 0.8 ? 'rgba(34,24,20,0.88)' : 'rgba(218,92,46,0.52)');
        bg.addColorStop(1, 'rgba(180,68,34,0.08)');
        c.fillStyle = bg; c.fillRect(0, yEpi, W, burnH);
      }

      // Sekme 0 (Ayet): yüzey üstünde hafif termal alev dilleri
      if (idx === 0) {
        for (let f = 0; f < 9; f++) {
          const fx = W * (0.20 + f * 0.075), fh = 14 + Math.sin(t * 7 + f * 1.6) * 5;
          c.fillStyle = 'rgba(236,148,68,0.52)';
          c.beginPath(); c.moveTo(fx - 7, yEpi); c.quadraticCurveTo(fx, yEpi - fh, fx + 7, yEpi); c.closePath(); c.fill();
        }
      }

      // 6 Dallanan ağrı siniri (nosiseptör) ve sinir lifi boyunca akan aksiyon potansiyeli kıvılcımları!
      const intact = curDmg < 0.85;
      const fireRate = curDmg < 0.05 ? 0.7 : curDmg < 0.6 ? 2.4 : curDmg < 0.85 ? 0.45 : 0;
      for (let i = 0; i < 6; i++) {
        const bx = W * (0.14 + i * 0.144);
        const sway = (i % 2 ? 12 : -12);
        c.strokeStyle = intact ? 'rgba(229,182,100,0.62)' : 'rgba(110,102,98,0.28)';
        c.lineWidth = 1.8;
        c.beginPath(); c.moveTo(bx, H - 8); c.quadraticCurveTo(bx + sway, H * 0.62, bx, yDer + 4);
        c.moveTo(bx, yDer + 4); c.lineTo(bx - 7, yDer - 8);
        c.moveTo(bx, yDer + 4); c.lineTo(bx + 7, yDer - 8);
        c.stroke();

        if (intact && fireRate > 0 && !redMotion()) {
          const p = (t * fireRate + i * 0.19) % 1;
          const q = 1 - p;
          // Sinyal reseptörden (üst) omuriliğe (alt) iner
          const sx = q * q * bx + 2 * q * p * (bx + sway) + p * p * bx;
          const sy = q * q * (yDer + 2) + 2 * q * p * (H * 0.62) + p * p * (H - 8);
          c.fillStyle = '#FFF0B8';
          c.beginPath(); c.arc(sx, sy, 3.0, 0, 6.283); c.fill();
        }
      }
      label(c, !intact ? (en ? 'Full thickness · nerve endings destroyed (no pain)' : 'Tam kalınlık · sinir uçları tahrip olur, ağrı duyulmaz') : (en ? 'Active skin nociceptors firing pain impulses' : 'Deri ağrı reseptörleri ve sinir iletimi aktif'), W * 0.5, 16, { accent: true });
    });
  }

  // ---- 37. SUDAN (Sitoplazmik Hücre İçi Su Akışı / Güneşli Deniz Alg & İlk Canlılar) ----
  function upgradeSudan(el) {
    const fig = el.querySelector('.fig'); if (!fig) return;
    attachHqCanvas(fig, (c, W, H, t) => {
      const tab = activeSegIndex(el.querySelector('.seg') || el), en = isEn();
      const cx = W * 0.5, cy = H * 0.55, R = Math.min(W * 0.34, H * 0.36);
      if (tab === 0) {
        // Çift katmanlı hücre zarı, çekirdek ve sitoplazma içinde dolaşan su molekülleri
        const wob = Math.sin(t * 1.4) * 3;
        const g = c.createRadialGradient(cx - 10, cy - 10, 6, cx, cy, R * 1.25);
        g.addColorStop(0, 'rgba(94,218,212,0.52)'); g.addColorStop(0.75, 'rgba(20,76,108,0.72)'); g.addColorStop(1, 'rgba(10,30,48,0.9)');
        c.fillStyle = g;
        c.beginPath(); c.ellipse(cx, cy, R * 1.28 + wob, R * 0.92 - wob * 0.5, 0, 0, 6.283); c.fill();
        c.strokeStyle = 'rgba(229,198,128,0.78)'; c.lineWidth = 2.2; c.stroke();
        // Hücre çekirdeği
        c.fillStyle = 'rgba(42,32,24,0.78)'; c.strokeStyle = 'rgba(244,218,162,0.55)'; c.lineWidth = 1.3;
        c.beginPath(); c.ellipse(cx - 12, cy - 4, R * 0.32, R * 0.25, 0.1, 0, 6.283); c.fill(); c.stroke();
        // Sitoplazmik akışla dönen 24 H2O damlacığı
        for (let i = 0; i < 24; i++) {
          const a = t * 0.75 + i * (6.283 / 24);
          const rr = 0.48 + (i % 3) * 0.16;
          const wx = cx + Math.cos(a) * R * 1.15 * rr, wy = cy + Math.sin(a) * R * 0.80 * rr;
          c.fillStyle = 'rgba(176,240,255,0.82)';
          c.beginPath(); c.arc(wx, wy, 2.5, 0, 6.283); c.fill();
        }
        label(c, en ? 'Living cell · 60–80% cytoplasmic water' : 'Canlı hücre · %60–80 sitoplazmik su dolaşımı', cx, 18, { accent: true });
      } else {
        // Denizde güneş huzmeleri, salınan algler ve yüzen deniz canlıları
        const sg = c.createLinearGradient(0, 32, 0, H);
        sg.addColorStop(0, '#165D84'); sg.addColorStop(1, '#061B2C');
        c.fillStyle = sg; c.fillRect(0, 32, W, H - 32);
        for (let k = 0; k < 5; k++) {
          const kx = W * (0.12 + k * 0.08);
          c.strokeStyle = 'rgba(106,210,132,0.78)'; c.lineWidth = 3.2;
          c.beginPath(); c.moveTo(kx, H);
          c.quadraticCurveTo(kx + Math.sin(t * 2 + k) * 14, H * 0.72, kx + Math.cos(t * 1.7 + k) * 10, H * 0.48);
          c.stroke();
        }
        for (let f = 0; f < 4; f++) {
          const fx = W * (0.52 + ((t * 0.09 + f * 0.24) % 0.42));
          const fy = H * (0.46 + f * 0.11) + Math.sin(t * 2.4 + f) * 5;
          c.fillStyle = '#EAB272';
          c.beginPath(); c.ellipse(fx, fy, 13, 6.5, 0, 0, 6.283); c.fill();
          c.beginPath(); c.moveTo(fx - 12, fy); c.lineTo(fx - 20, fy - 6); c.lineTo(fx - 20, fy + 6); c.closePath(); c.fill();
        }
        label(c, en ? 'Aquatic biosphere · algae & marine life' : 'Suda ortaya çıkan yaşam · algler ve deniz canlıları', cx, 18, { accent: true });
      }
    });
  }

  // ---- 38. UYKU (Kehf 18:11 Kulağa Vurulan İşitme Perdesi / 18:18 Sağa Sola Çevrilme & Basınç Dağılımı) ----
  function upgradeUyku(el) {
    const fig = el.querySelector('.fig'); if (!fig) return;
    attachHqCanvas(fig, (c, W, H, t) => {
      const bC = el.querySelector('#uC');
      const tab = bC && bC.getAttribute('aria-pressed') === 'true' ? 1 : activeSegIndex(el.querySelector('.seg') || el);
      const en = isEn();
      if (tab === 0) {
        const gateX = W * 0.54, earX = W * 0.74, cy = H * 0.54;
        // Dış ses dalgaları altın işitme perdesinde sönümlenir
        for (let k = 0; k < 2; k++) {
          c.beginPath();
          for (let x = 18; x <= earX; x += 5) {
            const damp = x > gateX ? Math.exp(-(x - gateX) * 0.045) : 1;
            const y = cy + Math.sin(x * 0.055 - t * 4.2 + k * 1.5) * (28 * damp);
            if (x === 18) c.moveTo(x, y); else c.lineTo(x, y);
          }
          c.strokeStyle = k ? 'rgba(130,194,236,0.55)' : 'rgba(229,182,100,0.90)'; c.lineWidth = 2; c.stroke();
        }
        // Altın işitme perdesi yayı + sakin kulak/baş silueti
        c.strokeStyle = '#F2CE82'; c.lineWidth = 2.6;
        c.beginPath(); c.arc(earX + 24, cy, earX + 24 - gateX, Math.PI * 0.78, Math.PI * 1.22); c.stroke();
        c.strokeStyle = 'rgba(244,241,234,0.45)'; c.lineWidth = 2;
        c.beginPath(); c.arc(earX + 18, cy, 34, 0, 6.283); c.stroke();
        c.strokeStyle = 'rgba(229,182,100,0.72)';
        c.beginPath(); c.arc(earX, cy, 10, -Math.PI * 0.6, Math.PI * 0.75); c.stroke();
        label(c, en ? 'Acoustic veil over the ear (Kahf 18:11)' : 'Dış sesleri sönümleyen işitme perdesi (Kehf 18:11)', W * 0.5, 18, { accent: true });
      } else {
        // Sağa ve sola çevrilme + doku basınç noktalarının rahatlaması ve dolaşım
        const cx = W * 0.5, gy = H * 0.68;
        c.strokeStyle = 'rgba(244,241,234,0.24)'; c.lineWidth = 2;
        c.beginPath(); c.moveTo(W * 0.18, gy + 20); c.lineTo(W * 0.82, gy + 20); c.stroke();
        const roll = Math.sin(t * 1.35);
        const tilt = roll * 0.55;
        c.save();
        c.translate(cx + roll * 18, gy - 4);
        c.scale(1 - Math.abs(roll) * 0.25, 1);
        c.fillStyle = 'rgba(229,182,100,0.22)'; c.strokeStyle = '#EBC983'; c.lineWidth = 2;
        c.beginPath(); c.ellipse(0, 0, 56, 20, 0, 0, 6.283); c.fill(); c.stroke();
        c.restore();
        // Üstteki dönüş yayı
        c.strokeStyle = 'rgba(136,214,244,0.72)'; c.lineWidth = 1.8;
        c.beginPath(); c.arc(cx, gy - 12, 64, -Math.PI * 0.82, -Math.PI * 0.18); c.stroke();
        const ax = cx + Math.cos(-Math.PI * 0.5 + tilt) * 64, ay = gy - 12 + Math.sin(-Math.PI * 0.5 + tilt) * 64;
        c.fillStyle = '#FFF0C2'; c.beginPath(); c.arc(ax, ay, 4.5, 0, 6.283); c.fill();
        // Doku basıncı rahatlama noktaları
        [-38, 0, 38].forEach((ox, i) => {
          const relief = 0.25 + 0.55 * Math.abs(Math.sin(t * 1.35 + i));
          c.fillStyle = `rgba(116,220,196,${relief.toFixed(2)})`;
          c.beginPath(); c.arc(cx + ox, gy + 20, 4, 0, 6.283); c.fill();
        });
        label(c, en ? 'Turning right & left prevents pressure sores (18:18)' : 'Sağa sola çevrilme · dolaşım ve basınç koruması (18:18)', cx, 18, { accent: true });
      }
    });
  }

  // ---- 39. KEVSER (7-Durumlu Etkileşimli İki Dünya Panoraması & 14 Asır Sonra Bugün Küresel Soy Sahnesi) ----
  function upgradeKevser(el) {
    if (!el) return;
    const fig = el.querySelector('.fig'); if (!fig || fig.querySelector('.mod-hq-cv')) return;
    fig.classList.add('mod-kevser-fig');

    // Çoklu kart açılma hatası düzeltmesi: son açılan kartı veya #kvb'yi anında sahne odağına alır
    const KEYS = ['overview', 'l0', 'l1', 'l2', 'r0', 'r1', 'today'];
    const wk = { overview: 1, l0: 0, l1: 0, l2: 0, r0: 0, r1: 0, today: 0 };
    let activeKey = 'overview', splitU = 0.50;
    const openStack = [];

    const updateFocusAttr = () => {
      el.querySelectorAll('.kv-c, #kvb').forEach(b => {
        const k = b.id === 'kvb' ? 'today' : (b.dataset.s + b.dataset.i);
        if (k === activeKey && b.getAttribute('aria-expanded') === 'true') b.setAttribute('data-km-focus', 'true');
        else b.removeAttribute('data-km-focus');
      });
    };

    const onClick = e => {
      const btn = e.target.closest('.kv-c, #kvb');
      if (!btn) return;
      setTimeout(() => {
        const key = btn.id === 'kvb' ? 'today' : (btn.dataset.s + btn.dataset.i);
        const isOpen = btn.getAttribute('aria-expanded') === 'true';
        const pos = openStack.indexOf(key);
        if (pos >= 0) openStack.splice(pos, 1);
        if (isOpen) {
          openStack.push(key);
          activeKey = key;
        } else {
          // Hâlâ açık kalan en son kartı veya #kvb'yi bul, yoksa 'overview'
          let found = 'overview';
          for (let i = openStack.length - 1; i >= 0; i--) {
            const k = openStack[i];
            const node = k === 'today' ? el.querySelector('#kvb') : el.querySelector(`.kv-c[data-s="${k[0]}"][data-i="${k[1]}"]`);
            if (node && node.getAttribute('aria-expanded') === 'true') { found = k; break; }
          }
          activeKey = found;
        }
        updateFocusAttr();
      }, 4);
    };
    el.addEventListener('click', onClick);
    cleanup.push(() => el.removeEventListener('click', onClick));

    const v108_1 = () => {
      try { return (typeof S !== 'undefined' && S.ayet && S.ayet['108:1']) ? S.ayet['108:1'].ar : 'إِنَّآ أَعْطَيْنَٰكَ ٱلْكَوْثَرَ'; }
      catch (e) { return 'إِنَّآ أَعْطَيْنَٰكَ ٱلْكَوْثَرَ'; }
    };
    const v108_3 = () => {
      try { return (typeof S !== 'undefined' && S.ayet && S.ayet['108:3']) ? S.ayet['108:3'].ar : 'إِنَّ شَانِئَكَ هُوَ ٱلْأَبْتَرُ'; }
      catch (e) { return 'إِنَّ شَانِئَكَ هُوَ ٱلْأَبْتَرُ'; }
    };

    attachHqCanvas(fig, (c, W, H, t, dt) => {
      const ts = redMotion() ? 2.4 : t;
      const en = isEn();
      KEYS.forEach(k => { wk[k] = lerpDt(wk[k], activeKey === k ? 1 : 0, dt, 16); });
      const leftW = wk.l0 + wk.l1 + wk.l2;
      const rightW = wk.r0 + wk.r1;
      const tgtSplit = leftW > 0.2 ? 0.64 : (rightW > 0.2 ? 0.36 : 0.50);
      splitU = lerpDt(splitU, tgtSplit, dt, 14);

      const worldA = 1 - wk.today;
      if (worldA > 0.01) {
        c.save();
        c.globalAlpha = worldA;
        const sx = W * splitU, gy = H * 0.79;

        // Sağ ufukta Kevser şafak aydınlığı + yıldızlar
        drawStars(c, W, gy * 0.85, ts, 30, 59);
        const dawn = c.createRadialGradient(lerp(sx, W, 0.52), gy, 8, lerp(sx, W, 0.52), gy, W * 0.48);
        dawn.addColorStop(0, `rgba(229, 182, 100, ${(0.18 + rightW * 0.10).toFixed(2)})`);
        dawn.addColorStop(1, 'rgba(229, 182, 100, 0)');
        c.fillStyle = dawn; c.fillRect(sx * 0.6, 0, W, gy);

        // Toprak altı kesiti (köklerin ve köksüzlüğün görünmesi için!)
        const soilG = c.createLinearGradient(0, gy, 0, H);
        soilG.addColorStop(0, '#1C1712'); soilG.addColorStop(1, '#090A0E');
        c.fillStyle = soilG; c.fillRect(0, gy, W, H - gy);
        c.strokeStyle = 'rgba(229, 182, 100, 0.28)'; c.lineWidth = 1.1;
        c.beginPath(); c.moveTo(0, gy); c.lineTo(W, gy); c.stroke();

        // İki dünya arasındaki ince ayırıcı kılavuz çizgisi
        c.strokeStyle = 'rgba(244, 241, 234, 0.20)'; c.setLineDash([4, 5]); c.lineWidth = 1;
        c.beginPath(); c.moveTo(sx, 28); c.lineTo(sx, H - 12); c.stroke(); c.setLineDash([]);

        // ---- SOL DÜNYA: 7. yy Mekke'de Görünen Durum ("Ebter" İddiası) ----
        c.save();
        c.globalAlpha *= lerp(1, 0.30, cl01(rightW));
        const lMid = sx * 0.5;
        fitLabel(c, en ? '7th-c. Apparent Situation' : '7. yy Mekke · Görünen Durum', lMid, 16, sx - 16, { fs: 10.8, color: leftW > 0.3 ? '#EBC983' : '#C8C3B8', W });

        // l2: Müşriklerin övündüğü çok sayıda erkek evlat / kabile gücü (arkada yüksek ama toprak altında köksüz kuru dikmeler!)
        const stalksX = sx * 0.76;
        for (let s = 0; s < 5; s++) {
          const px = stalksX - 24 + s * 11;
          const sh = (36 + (s % 2) * 14 + (s === 2 ? 12 : 0)) * (1 + wk.l2 * 0.28);
          c.strokeStyle = `rgba(176, 134, 96, ${(0.36 + wk.l2 * 0.52).toFixed(2)})`;
          c.lineWidth = 2.1 + wk.l2 * 0.7; c.lineCap = 'round';
          c.beginPath(); c.moveTo(px, gy); c.lineTo(px + (s - 2) * 1.6, gy - sh); c.stroke();
          // Toprak altında sığ, kopuk kuru kök izi
          c.strokeStyle = `rgba(130, 108, 92, ${(0.28 + wk.l2 * 0.4).toFixed(2)})`; c.lineWidth = 1;
          c.beginPath(); c.moveTo(px, gy + 1); c.lineTo(px + (s - 2) * 2, gy + 7); c.stroke();
        }

        // l0: Oğlun vefatı — yan filizi toprağa düşen fidan + müşriklerin alay halkaları + toprak altında diri altın ana kök!
        const sapX = sx * 0.26;
        c.strokeStyle = `rgba(196, 148, 106, ${(0.65 + wk.l0 * 0.32).toFixed(2)})`;
        c.lineWidth = 2.8; c.lineCap = 'round';
        c.beginPath();
        c.moveTo(sapX, gy); c.lineTo(sapX, gy - H * 0.24);
        c.moveTo(sapX, gy - H * 0.14); c.lineTo(sapX - 13, gy - H * 0.21);
        c.stroke();
        // Kopup toprağa süzülen taze altın filiz yaprağı
        const fall = redMotion() ? 0.85 : ((ts * 0.36) % 1);
        const fx = sapX + 10 + fall * 12, fy = lerp(gy - H * 0.16, gy - 4, fall);
        c.fillStyle = `rgba(229, 182, 100, ${(0.85 - fall * 0.45).toFixed(2)})`;
        c.beginPath(); c.ellipse(fx, fy, 4.5, 2.2, 0.4 + fall, 0, 6.283); c.fill();
        if (wk.l0 > 0.15) {
          for (let r = 0; r < 2; r++) {
            const pr = 18 + ((ts * 18 + r * 16) % 30);
            c.strokeStyle = `rgba(217, 118, 76, ${(wk.l0 * (1 - pr / 48) * 0.55).toFixed(2)})`; c.lineWidth = 1.1;
            c.beginPath(); c.arc(sapX, gy - H * 0.14, pr, 0, 6.283); c.stroke();
          }
        }
        // Toprak altında görünmeyen canlı altın kök nabzı!
        const rootGlow = 0.45 + 0.35 * Math.sin(ts * 2.4) + wk.l0 * 0.2;
        c.strokeStyle = `rgba(229, 182, 100, ${Math.min(1, rootGlow).toFixed(2)})`; c.lineWidth = 2.0;
        c.beginPath();
        c.moveTo(sapX, gy);
        c.quadraticCurveTo(sapX + 4, gy + 16, sapX + 22, gy + 22);
        c.moveTo(sapX + 2, gy + 10); c.lineTo(sapX - 10, gy + 19);
        c.stroke();

        // l1: Zayıf topluluk — kuşatma dikenleri ve sert rüzgâr altında birbirine sığınmış 7 sönmeyen kandil
        const campX = sx * 0.52;
        if (wk.l1 > 0.08) {
          // Kuşatma diken/duvar silüetleri ve rüzgâr çizgileri
          [-38, 38].forEach(ox => {
            c.fillStyle = `rgba(38, 24, 20, ${(0.75 * wk.l1).toFixed(2)})`;
            c.beginPath();
            c.moveTo(campX + ox - 8, gy); c.lineTo(campX + ox, gy - 46); c.lineTo(campX + ox + 8, gy);
            c.closePath(); c.fill();
          });
          for (let w = 0; w < 5; w++) {
            const wx = campX - 44 + ((ts * 54 + w * 22) % 88), wy = gy - 16 - w * 7;
            c.strokeStyle = `rgba(218, 144, 96, ${(0.42 * wk.l1).toFixed(2)})`; c.lineWidth = 1.1;
            c.beginPath(); c.moveTo(wx, wy); c.lineTo(wx + 14, wy + 2); c.stroke();
          }
        }
        for (let k = 0; k < 7; k++) {
          const kx = campX - 21 + k * 7, ky = gy - 2 - (k % 2) * 3;
          drawSanctuaryLamp(c, kx, ky, 0.58 + wk.l1 * 0.24, ts + k, 0.25 + wk.l1 * 0.55, 0.85 + wk.l1 * 0.15);
        }

        if (leftW <= 0.35 && rightW <= 0.35) {
          fitLabel(c, en ? 'Severed shoot & 7 weak lamps' : 'Kopan filiz, 7 kandil ve soy iddiası', lMid, H - 13, sx - 18, { fs: 9.4, minFs: 7.5, color: '#C8C3B8' });
        }
        c.restore();

        // ---- SAĞ DÜNYA: Ayetin Haberi (Kevser 108:1, 3) ----
        c.save();
        c.globalAlpha *= lerp(1, 0.30, cl01(leftW));
        const rSpan = W - sx, rMid = sx + rSpan * 0.5;
        fitLabel(c, en ? "Al-Kawthar 108:1, 3 · The Verse's News" : 'Ayetin Haberi · Kevser 108:1, 3', rMid, 16, rSpan - 16, { fs: 10.8, minFs: 8.0, accent: true });

        if (wk.r0 > 0.25) {
          arText(c, v108_1(), rMid, 37, Math.min(15.5, W * 0.033), `rgba(247, 231, 196, ${wk.r0.toFixed(2)})`);
        } else if (wk.r1 > 0.25) {
          arText(c, v108_3(), rMid, 37, Math.min(15.5, W * 0.033), `rgba(247, 231, 196, ${wk.r1.toFixed(2)})`);
        }

        // r0: Ufuk mihrabından doğan Kevser pınarı ve altın-turkuaz ırmak akışı
        const spX = sx + rSpan * 0.22, treeX = sx + rSpan * 0.54;
        const spG = c.createRadialGradient(spX, gy - 4, 2, spX, gy - 4, 28 + wk.r0 * 14);
        spG.addColorStop(0, 'rgba(255, 243, 212, 0.85)');
        spG.addColorStop(0.5, 'rgba(104, 199, 185, 0.36)');
        spG.addColorStop(1, 'rgba(104, 199, 185, 0)');
        c.fillStyle = spG; c.beginPath(); c.arc(spX, gy - 4, 28 + wk.r0 * 14, 0, 6.283); c.fill();

        for (let st = 0; st < 3; st++) {
          c.strokeStyle = st === 1 ? `rgba(104, 199, 185, ${(0.48 + wk.r0 * 0.35).toFixed(2)})` : `rgba(229, 182, 100, ${(0.48 + wk.r0 * 0.38).toFixed(2)})`;
          c.lineWidth = 1.6 + (st === 0 ? 0.6 : 0);
          c.beginPath();
          for (let i = 0; i <= 28; i++) {
            const u = i / 28;
            const rx = lerp(spX, treeX + rSpan * 0.22, u);
            const ry = gy + 2 + st * 3.5 + Math.sin(u * 9 - ts * 2.8 + st) * 2.6;
            if (!i) c.moveTo(rx, ry); else c.lineTo(rx, ry);
          }
          c.stroke();
        }

        // Çok kuşaklı salınan altın Kevser ağacı ve 30+ parlayan yıldız tomurcuğu (üstte Arapça ayete temiz nefes alanı bırakır)
        const arClear = (wk.r0 + wk.r1) > 0.2 ? 0.84 : 1.0;
        const treeScale = Math.min(H * 0.22, rSpan * 0.23) * arClear;
        const drawBranch = (x, y, a, len, d) => {
          if (d <= 0) {
            const pulse = 0.55 + 0.45 * Math.sin(ts * 2.4 + x * 0.09 + y * 0.05);
            c.fillStyle = `rgba(255, 240, 190, ${pulse.toFixed(2)})`;
            c.beginPath(); c.arc(x, y, 2.3 + wk.r1 * 0.5, 0, 6.283); c.fill();
            return;
          }
          const sway = Math.sin(ts * 1.25 + d * 0.8) * 0.032;
          const nx = x + Math.cos(a + sway) * len, ny = y + Math.sin(a + sway) * len;
          c.strokeStyle = `rgba(229, 182, 100, ${(0.48 + d * 0.11 + rightW * 0.12).toFixed(2)})`;
          c.lineWidth = Math.max(0.9, d * 0.82);
          c.lineCap = 'round';
          c.beginPath(); c.moveTo(x, y); c.lineTo(nx, ny); c.stroke();
          drawBranch(nx, ny, a - 0.42, len * 0.73, d - 1);
          drawBranch(nx, ny, a + 0.42, len * 0.73, d - 1);
        };
        drawBranch(treeX, gy, -Math.PI * 0.5, treeScale, 5);
        // Derin altın kök ağı
        for (let r = -2; r <= 2; r++) {
          c.strokeStyle = 'rgba(229, 182, 100, 0.42)'; c.lineWidth = 1.3;
          c.beginPath(); c.moveTo(treeX, gy); c.quadraticCurveTo(treeX + r * 8, gy + 12, treeX + r * 16, gy + 20); c.stroke();
        }

        // r1: Hınç besleyenin ("şânieke") köksüz dikenli dalının kırılıp rüzgârda küle dönüşmesi!
        const foeX = sx + rSpan * 0.84;
        const crumble = 0.35 + wk.r1 * 0.65;
        c.strokeStyle = `rgba(138, 114, 98, ${(0.55 - wk.r1 * 0.25).toFixed(2)})`;
        c.lineWidth = 2.2; c.setLineDash([4, 3]);
        c.beginPath();
        c.moveTo(foeX, gy); c.lineTo(foeX + 5, gy - 26); c.lineTo(foeX - 4, gy - 44 * (1 - wk.r1 * 0.35));
        c.stroke(); c.setLineDash([]);
        for (let a = 0; a < 10; a++) {
          const p = redMotion() ? (a / 10) : ((ts * 0.45 + a * 0.1) % 1);
          const ax = foeX + p * 24, ay = gy - 14 - (a % 4) * 8 - p * 12;
          c.fillStyle = `rgba(156, 148, 140, ${((1 - p) * 0.65 * crumble).toFixed(2)})`;
          c.beginPath(); c.arc(ax, ay, 1.4, 0, 6.283); c.fill();
        }

        if (leftW <= 0.35 && rightW <= 0.35) {
          fitLabel(c, en ? 'Kawthar spring & living tree' : 'Kevser pınarı, soy ağacı ve kül', rMid, H - 13, rSpan - 18, { fs: 9.4, minFs: 7.5, accent: true });
        }
        c.restore();

        // Bir kart seçiliyse alt şeritte tam genişlikte çakışmasız tek odak başlığı göster!
        if (leftW > 0.35 || rightW > 0.35) {
          const spotCap = wk.l0 > 0.35
            ? (en ? 'No surviving son → Mocked as “Abtar” (unseen golden taproot alive)' : 'Görünürde erkek evlat yok → “Ebter” alayı (toprak altı altın kök diri)')
            : wk.l1 > 0.35
            ? (en ? '7 sheltered lamps · Believers too weak to halt persecution' : '7 sığınmış kandil · Eziyeti dahi önleyemeyecek kadar zayıf topluluk')
            : wk.l2 > 0.35
            ? (en ? 'Polytheists boasted many sons — tall stalks without deep roots' : 'Müşriklerin çok sayıda erkek evladı · yüksek ama köksüz dikmeler')
            : wk.r0 > 0.35
            ? (en ? '108:1 · Worldly abundance, Fatima lineage & ummah · River of Kawthar' : '108:1 · Dünyada Fâtıma soyu, ilim ve ümmet · Ahirette Kevser ırmağı')
            : (en ? "108:3 · Truly cut off: the hater's cause crumbles into ash" : '108:3 · Asıl sonu kesik olan: hınç besleyenin davası küle döndü');
          fitLabel(c, spotCap, W * 0.5, H - 13, W - 24, { fs: 9.8, minFs: 7.8, accent: rightW > 0.35, W });
        }

        c.restore();
      }

      // ---- DÜNYA B (#kvb — 'today'): 14 Asır Sonra Bugün Küresel Soy & Ümmet Ufku ----
      if (wk.today > 0.01) {
        c.save();
        c.globalAlpha = wk.today;
        drawStars(c, W, H * 0.65, ts, 40, 101);
        const cx = W * 0.5, earthR = Math.max(W * 0.78, 340), earthCy = H * 0.54 + earthR;

        // Gece Dünya ufuk yayı ve atmosfer parıltısı
        const ag = c.createRadialGradient(cx, earthCy, earthR - 16, cx, earthCy, earthR + 28);
        ag.addColorStop(0, '#0D1522');
        ag.addColorStop(0.55, 'rgba(229, 182, 100, 0.24)');
        ag.addColorStop(1, 'rgba(104, 199, 185, 0)');
        c.fillStyle = ag;
        c.beginPath(); c.arc(cx, earthCy, earthR + 26, Math.PI * 1.12, Math.PI * 1.88); c.fill();

        c.fillStyle = '#0B1018';
        c.strokeStyle = 'rgba(229, 182, 100, 0.55)'; c.lineWidth = 1.6;
        c.beginPath(); c.arc(cx, earthCy, earthR, Math.PI * 1.10, Math.PI * 1.90); c.lineTo(W, H); c.lineTo(0, H); c.closePath();
        c.fill(); c.stroke();

        // İnce enlem/boylam ızgara yayları
        c.strokeStyle = 'rgba(244, 241, 234, 0.08)'; c.lineWidth = 0.9;
        [22, 48, 78].forEach(dr => {
          c.beginPath(); c.arc(cx, earthCy + dr * 0.5, earthR - dr, Math.PI * 1.16, Math.PI * 1.84); c.stroke();
        });

        // Mekke merkez düğümünden kıtalara yayılan 12 altın soy & ümmet filamenti ve 36 ışık düğümü
        const mX = W * 0.45, mY = H * 0.63;
        const targets = [
          [0.10, 0.76], [0.16, 0.66], [0.24, 0.59], [0.31, 0.73], [0.36, 0.56],
          [0.54, 0.56], [0.62, 0.68], [0.69, 0.58], [0.77, 0.65], [0.85, 0.72], [0.90, 0.79], [0.52, 0.78]
        ];
        targets.forEach(([tu, tv], i) => {
          const tx = W * tu, ty = H * tv;
          const midX = (mX + tx) * 0.5, midY = Math.min(mY, ty) - 18 - (i % 3) * 10;
          c.strokeStyle = 'rgba(229, 182, 100, 0.46)'; c.lineWidth = 1.3;
          c.beginPath(); c.moveTo(mX, mY); c.quadraticCurveTo(midX, midY, tx, ty); c.stroke();

          if (!redMotion()) {
            const p = (ts * 0.36 + i * 0.13) % 1, q = 1 - p;
            const px = q * q * mX + 2 * q * p * midX + p * p * tx;
            const py = q * q * mY + 2 * q * p * midY + p * p * ty;
            c.fillStyle = '#FFF4D2';
            c.beginPath(); c.arc(px, py, 2.0, 0, 6.283); c.fill();
          }
          c.fillStyle = '#EBC983';
          c.beginPath(); c.arc(tx, ty, 2.6, 0, 6.283); c.fill();
        });

        // Mekke ana altın fener düğümü
        const mg = c.createRadialGradient(mX, mY, 1, mX, mY, 20);
        mg.addColorStop(0, '#FFF5D6'); mg.addColorStop(0.4, 'rgba(229,182,100,0.6)'); mg.addColorStop(1, 'rgba(229,182,100,0)');
        c.fillStyle = mg; c.beginPath(); c.arc(mX, mY, 20, 0, 6.283); c.fill();
        c.fillStyle = '#FFF5D6'; c.beginPath(); c.arc(mX, mY, 4.2, 0, 6.283); c.fill();

        // Sağ-alt sönük karşılaştırma levhası: Ebu Leheb / Ebu Cehil'e nispet: 0
        const pw = Math.min(248, W * 0.68), ph = 24, px0 = W - pw - 14, py0 = H - ph - 10;
        roundRect(c, px0, py0, pw, ph, 7);
        c.fillStyle = 'rgba(12, 13, 18, 0.92)'; c.fill();
        c.strokeStyle = 'rgba(244, 241, 234, 0.22)'; c.lineWidth = 1; c.stroke();
        fitLabel(c, en ? 'Claimed lineage to Abu Lahab / Abu Jahl: 0' : 'Ebu Leheb / Ebu Cehil’e soy nispeti: 0', px0 + pw * 0.5, py0 + ph * 0.5, pw - 14, { fs: 9.6, color: '#C8C3B8' });

        fitLabel(c, en ? '14 Centuries Later Today · Global Lineage (Sayyid/Sharif) & Living Ummah' : '14 Asır Sonra Bugün · Peygamber’e Soy Nispeti ve Yaşayan Ümmet', cx, 16, W - 24, { accent: true, fs: 11.4, W });
        c.restore();
      }
    });
  }

  // ---- 40. ARI (Altıgen Petek Örgüsü + 8 Çizen Sallanma Dansı Titreşimi) ----
  function upgradeAri(el) {
    const wrap = createStageAbove(el, 'ari', true);
    let hiW = '';
    el.addEventListener('click', () => setTimeout(() => {
      const b = el.querySelector('.aw[aria-pressed="true"]');
      hiW = b ? b.dataset.k : '';
    }, 8));
    attachHqCanvas(wrap, (c, W, H, t) => {
      const en = isEn(), R = 15, dx = R * 1.5, dy = R * Math.sqrt(3);
      c.strokeStyle = `rgba(229,182,100,${hiW ? 0.28 : 0.18})`; c.lineWidth = 1;
      for (let gx = -1; gx < W / dx + 2; gx++) {
        for (let gy = -1; gy < H / dy + 2; gy++) {
          const cx = gx * dx, cy = gy * dy + (gx % 2 ? dy / 2 : 0);
          c.beginPath();
          for (let k = 0; k < 6; k++) {
            const a = (Math.PI / 3) * k;
            const px = cx + Math.cos(a) * R, py = cy + Math.sin(a) * R;
            if (!k) c.moveTo(px, py); else c.lineTo(px, py);
          }
          c.closePath(); c.stroke();
        }
      }
      const mx = W * 0.5, my = H * 0.58, rx = Math.min(W * 0.24, 92), ry = H * 0.24;
      c.strokeStyle = 'rgba(245,212,130,0.68)'; c.lineWidth = 1.8;
      c.beginPath();
      for (let i = 0; i <= 56; i++) {
        const a = (i / 56) * 6.283;
        const x = mx + Math.sin(a) * rx, y = my + Math.sin(a * 2) * ry;
        if (!i) c.moveTo(x, y); else c.lineTo(x, y);
      }
      c.stroke();
      const ph = t * 1.8;
      const waggle = Math.abs(Math.sin(ph)) < 0.45 ? Math.sin(t * 36) * 3.5 : 0;
      const px = mx + Math.sin(ph) * rx, py = my + Math.sin(ph * 2) * ry + waggle;
      c.fillStyle = '#F5C542';
      c.beginPath(); c.ellipse(px, py, 5.5, 3.6, Math.cos(ph) * 0.5, 0, 6.283); c.fill();
      c.fillStyle = 'rgba(255,250,235,0.75)';
      c.beginPath(); c.ellipse(px - 1, py - 4 + Math.sin(t * 48) * 1.5, 3.5, 2, -0.3, 0, 6.283); c.fill();
      label(c, en ? 'Worker bee (fem.) · hex comb & waggle dance' : 'İşçi arı (dişi kip) · altıgen petek ve yön dansı', mx, 17, { accent: true, fs: 10.5 });
    });
  }

  // ---- 41. ÖN LOB (5 Ölçüt Sınama Kadranı + Prefrontal Sinaptik Dalga) ----
  function upgradeOnLob(el) {
    const wrap = createStageAbove(el, 'on-lob', true);
    let curIdx = 0;
    attachHqCanvas(wrap, (c, W, H, t, dt) => {
      const en = isEn();
      const btns = [...el.querySelectorAll('#olb button')];
      const idx = Math.max(0, btns.findIndex(b => b.getAttribute('aria-pressed') === 'true'));
      curIdx = lerpDt(curIdx, idx, dt, 18);
      const cx = W * 0.5, cy = H * 0.78, R = Math.min(W * 0.32, H * 0.56);
      for (let i = 0; i < 5; i++) {
        const a0 = Math.PI + (i * Math.PI) / 5 + 0.05;
        const a1 = Math.PI + ((i + 1) * Math.PI) / 5 - 0.05;
        const hi = Math.max(0, 1 - Math.abs(curIdx - i));
        c.strokeStyle = `rgba(229,182,100,${(0.22 + hi * 0.74).toFixed(3)})`;
        c.lineWidth = 6 + hi * 4; c.lineCap = 'round';
        c.beginPath(); c.arc(cx, cy, R, a0, a1); c.stroke();
      }
      const na = Math.PI + ((curIdx + 0.5) * Math.PI) / 5;
      c.strokeStyle = '#FFF4D4'; c.lineWidth = 2.2;
      c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.cos(na) * (R - 12), cy + Math.sin(na) * (R - 12)); c.stroke();
      c.beginPath(); c.arc(cx, cy, 4.5, 0, 6.283); c.fillStyle = '#E5B664'; c.fill();
      label(c, en ? `Criterion ${idx + 1} / 5 · Evaluation` : `Ölçüt ${idx + 1} / 5 · Metodolojik Sınama`, cx, 17, { accent: true, fs: 10.5 });
    });
  }

  const UPGRADERS = {
    'giris': upgradeGiris,
    'korunmusluk': upgradeKorunmusluk,
    'meydan-okuma': upgradeMeydanOkuma,
    'sayisal': upgradeSayisal,
    'genisleme': upgradeGenisleme,
    'ayrilma': upgradeAyrilma,
    'yorunge': upgradeYorunge,
    'direksiz': upgradeDireksiz,
    'zaman': upgradeZaman,
    'pulsar': upgradePulsar,
    'gul': upgradeGul,
    'yuvarlak': upgradeYuvarlak,
    'tavan': upgradeTavan,
    'geri-donduren': upgradeGeriDonduren,
    'yukselme': upgradeYukselme,
    'dag-kazik': upgradeDagKazik,
    'dag-hareket': upgradeDagHareket,
    'uclar': upgradeUclar,
    'petrol': upgradePetrol,
    'ruzgar': upgradeRuzgar,
    'bulut': upgradeBulut,
    'yeralti': upgradeYeralti,
    'berzah': upgradeBerzah,
    'dalga': upgradeDalga,
    'embriyo': upgradeEmbriyo,
    'meni': upgradeMeni,
    'sudan': upgradeSudan,
    'ciftler': upgradeCiftler,
    'ari': upgradeAri,
    'orumcek': upgradeOrumcek,
    'uyku': upgradeUyku,
    'parmak-izi': upgradeParmakIzi,
    'on-lob': upgradeOnLob,
    'aci': upgradeAci,
    'rum': upgradeRum,
    'firavun': upgradeFiravun,
    'hiyeroglif': upgradeHiyeroglif,
    'kevser': upgradeKevser,
    'tebbet': upgradeTebbet,
    'irem': upgradeIrem
  };

  if (typeof O !== 'undefined') {
    if (typeof O.modAc === 'function') {
      const origModAc = O.modAc;
      O.modAc = function (s) {
        origModAc(s);
        const root = $('mod');
        if (!root || !s) return;
        decorateFigs(root, s.id);
        const fn = UPGRADERS[s.id];
        if (fn) {
          try { fn(root); } catch (e) { console.warn('mod upgrade warn:', s.id, e); }
        }
      };
    }
    if (typeof O.sahneAc === 'function') {
      const origSahneAc = O.sahneAc;
      O.sahneAc = function (s) {
        origSahneAc(s);
        if (!s) return;
        if (s.id === 'rum') {
          try { upgradeRum($('mod')); } catch (e) { console.warn('rum upgrade warn:', e); }
        }
        try { upgradeMetersAndDemir(document.querySelector('.drk')); } catch (e) { console.warn('meters warn:', e); }
      };
    }
  }
})();
