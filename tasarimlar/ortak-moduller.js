/* ================= TAM KAPSAMLI BİLİMSEL MODÜL GÖRSELLEŞTİRME MOTORU =================
   41 konunun tüm etkileşimli araçlarını (#mod) koyu optik gözlem kabuğuna alır ve
   öncelikli dag-hareket & direksiz dahil tüm 2B/SVG modülleri yüksek DPI, 60fps,
   sürgü/düğme senkronlu müze düzeyinde fiziksel çizimlere yükseltir.
   Orijinal düğme, sürgü, okuma alanı, ses ve TR/EN metinlerin tamamı aynen korunur. */

(function () {
  const isEn = () => document.documentElement.lang === 'en';
  const redMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const kmRoot = () => window.KM_ROOT || './';

  function roundRect(ctx, x, y, w, h, r) {
    const rr = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.arcTo(x + w, y, x + w, y + h, rr);
    ctx.arcTo(x + w, y + h, x, y + h, rr);
    ctx.arcTo(x, y + h, x, y, rr);
    ctx.arcTo(x, y, x + w, y, rr);
    ctx.closePath();
  }

  function pill(ctx, text, x, y, opts) {
    opts = opts || {};
    const fs = opts.fs || 11.5;
    ctx.save();
    ctx.font = `${opts.w || 600} ${fs}px var(--yz, "Familjen Grotesk", system-ui, sans-serif)`;
    const tw = ctx.measureText(text).width;
    const px = 8, py = 3.5, bw = tw + px * 2, bh = fs + py * 2;
    let bx = x - bw / 2;
    if (opts.align === 'left') bx = x;
    if (opts.align === 'right') bx = x - bw;
    const by = y - bh / 2;
    roundRect(ctx, bx, by, bw, bh, 6);
    ctx.fillStyle = opts.bg || 'rgba(8, 10, 15, 0.88)';
    ctx.fill();
    ctx.strokeStyle = opts.border || 'rgba(229, 182, 100, 0.48)';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.fillStyle = opts.color || '#F4E7CE';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, bx + bw / 2, by + bh / 2 + 0.5);
    ctx.restore();
  }

  function drawStars(ctx, W, H, t, n, seed0) {
    let s = seed0 || 37;
    const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < (n || 48); i++) {
      const x = rnd() * W, y = rnd() * H, r = 0.6 + rnd() * 1.4, ph = rnd() * 6.28;
      const a = 0.18 + 0.38 * (0.5 + 0.5 * Math.sin(t * 1.3 + ph));
      ctx.fillStyle = `rgba(245,236,214,${a.toFixed(3)})`;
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
    const vig = document.createElement('div'); vig.className = 'mod-inst-vig'; vig.setAttribute('aria-hidden', 'true');
    const ret = document.createElement('div'); ret.className = 'mod-inst-reticle'; ret.setAttribute('aria-hidden', 'true');
    ret.innerHTML = '<i></i><i></i><i></i><i></i>';
    fig.append(vig, ret);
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

  function attachHqCanvas(fig, drawFn) {
    if (!fig) return null;
    fig.classList.add('is-hq');
    const cv = document.createElement('canvas');
    cv.className = 'mod-hq-cv';
    fig.appendChild(cv);
    const ctx = cv.getContext('2d');
    let W = 0, H = 0, raf = 0, alive = true, visible = true;
    const resize = () => {
      const r = fig.getBoundingClientRect();
      W = Math.max(10, r.width); H = Math.max(10, r.height);
      const dpr = Math.min(2, devicePixelRatio || 1);
      cv.width = Math.floor(W * dpr); cv.height = Math.floor(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    const render = t => {
      if (!alive || !W || !H) return;
      ctx.clearRect(0, 0, W, H);
      drawFn(ctx, W, H, t);
    };
    const tick = now => {
      raf = 0;
      if (!alive || !visible) return;
      render(redMotion() ? 0 : now * 0.001);
      if (!redMotion()) raf = requestAnimationFrame(tick);
    };
    const ro = new ResizeObserver(() => { resize(); render(performance.now() * 0.001); });
    ro.observe(fig);
    const io = new IntersectionObserver(es => {
      visible = es.some(e => e.isIntersecting);
      if (visible && !raf && !redMotion()) raf = requestAnimationFrame(tick);
    }, { rootMargin: '60px' });
    io.observe(fig);
    resize(); render(0);
    if (!redMotion()) raf = requestAnimationFrame(tick);
    cleanup.push(() => { alive = false; if (raf) cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); cv.remove(); });
    return { trigger: () => render(performance.now() * 0.001) };
  }

  function activeSegIndex(container) {
    if (!container) return 0;
    const btns = [...container.querySelectorAll('.seg button, button[aria-pressed]')];
    const idx = btns.findIndex(b => b.getAttribute('aria-pressed') === 'true');
    return idx >= 0 ? idx : 0;
  }

  function bindRedraw(el, hq, extraSel) {
    el.addEventListener('click', () => setTimeout(() => hq && hq.trigger(), 18));
    if (extraSel) {
      const inp = el.querySelector(extraSel);
      if (inp) inp.addEventListener('input', () => hq && hq.trigger());
    }
  }

  // ---- 1. ÖNCELİKLİ: DAĞLARIN HAREKETİ (Tektonik Kıta Kayması & Deniz Tabanı Yayılması) ----
  function upgradeDagHareket(el) {
    const fig = el.querySelector('.fig'), slider = el.querySelector('#hr');
    if (!fig || !slider) return;
    fig.style.height = 'clamp(280px, 38vw, 350px)';
    const hq = attachHqCanvas(fig, (c, W, H, t) => {
      const en = isEn();
      const myr = +slider.value || 0;
      const mode = activeSegIndex(el.querySelector('#hs') || el);
      const lo = mode === 0 ? 1 : 3, hi = mode === 0 ? 5 : 15;
      const rows = [
        { label: en ? `Min speed: ${lo} cm/yr` : `En düşük hız: ${lo} cm/yıl`, d: myr * 10 * lo, y0: H * 0.08, h: H * 0.37 },
        { label: en ? `Max speed: ${hi} cm/yr` : `En yüksek hız: ${hi} cm/yıl`, d: myr * 10 * hi, y0: H * 0.54, h: H * 0.38 }
      ];
      rows.forEach((row, ri) => {
        const yTop = row.y0 + 18, yBot = row.y0 + row.h, midY = yTop + (yBot - yTop) * 0.48;
        const maxGap = W * 0.48;
        const gap = Math.max(14, (row.d / 15000) * maxGap);
        const cx = W * 0.5;
        // Eriyik astenosfer mantosu
        const mg = c.createLinearGradient(0, midY, 0, yBot);
        mg.addColorStop(0, '#3C2214'); mg.addColorStop(0.55, '#6C2F12'); mg.addColorStop(1, '#261108');
        c.fillStyle = mg;
        roundRect(c, 16, yTop, W - 32, yBot - yTop, 10);
        c.fill();
        c.save();
        roundRect(c, 16, yTop, W - 32, yBot - yTop, 10);
        c.clip();
        // Gökyüzü bandı
        const sky = c.createLinearGradient(0, yTop, 0, midY);
        sky.addColorStop(0, '#090F1A'); sky.addColorStop(1, '#1A2636');
        c.fillStyle = sky; c.fillRect(16, yTop, W - 32, midY - yTop);
        // Okyanus sırtı / yayılan deniz tabanı
        const waterG = c.createLinearGradient(0, midY - 6, 0, midY + 26);
        waterG.addColorStop(0, '#1B658E'); waterG.addColorStop(1, '#09243B');
        c.fillStyle = waterG; c.fillRect(cx - gap / 2, midY - 2, gap, 28);
        // Volkanik yarık parıltısı
        const riftGlow = c.createRadialGradient(cx, midY + 28, 3, cx, midY + 28, Math.max(24, gap * 0.5));
        riftGlow.addColorStop(0, `rgba(255,165,68,${(0.65 + 0.2 * Math.sin(t * 2.5 + ri)).toFixed(2)})`);
        riftGlow.addColorStop(1, 'rgba(255,100,20,0)');
        c.fillStyle = riftGlow; c.fillRect(cx - gap, midY - 6, gap * 2, yBot - midY + 6);
        // Sol ve sağ dağlık kıta blokları
        [-1, 1].forEach(side => {
          const edge = cx + side * (gap / 2);
          const far = side < 0 ? 14 : W - 14;
          const bw = Math.abs(far - edge);
          // Kayaç kabuk
          c.beginPath();
          c.moveTo(edge, midY + 34);
          c.lineTo(edge, midY - 4);
          c.lineTo(edge + side * Math.min(bw * 0.3, 46), midY - 26);
          c.lineTo(edge + side * Math.min(bw * 0.55, 92), midY - 10);
          c.lineTo(edge + side * Math.min(bw * 0.78, 138), midY - 22);
          c.lineTo(far, midY - 2);
          c.lineTo(far, midY + 34);
          c.closePath();
          const rg = c.createLinearGradient(0, midY - 26, 0, midY + 34);
          rg.addColorStop(0, '#E8EEF5'); rg.addColorStop(0.32, '#7B6B58'); rg.addColorStop(0.65, '#4A3A2B'); rg.addColorStop(1, '#2D2118');
          c.fillStyle = rg; c.fill();
          c.strokeStyle = 'rgba(229,182,100,0.38)'; c.lineWidth = 1; c.stroke();
          // Konveksiyon oku
          const ax = cx + side * (gap * 0.25 + 16 + ((t * 18) % 28));
          c.strokeStyle = 'rgba(244,178,94,0.68)'; c.lineWidth = 1.5;
          c.beginPath(); c.moveTo(ax - side * 12, midY + 46); c.lineTo(ax, midY + 46); c.lineTo(ax - side * 5, midY + 42); c.stroke();
        });
        c.restore();
        // Etiket & km ölçüsü
        pill(c, row.label, 24, row.y0 + 8, { align: 'left', fs: 10.5 });
        pill(c, `${Math.round(row.d).toLocaleString(en ? 'en-US' : 'tr-TR')} km`, cx, midY + 12, { fs: 11.5, border: 'rgba(229,182,100,0.8)' });
      });
    });
    bindRedraw(el, hq, '#hr');
  }

  // ---- 2. ÖNCELİKLİ: DİREKSİZ YÜKSELEN GÖKYÜZÜ (3-Modlu Atmosfer & Çekim Kubbesi) ----
  function upgradeDireksiz(el) {
    const fig = el.querySelector('.fig');
    if (!fig) return;
    fig.style.height = 'clamp(260px, 34vw, 330px)';
    const hq = attachHqCanvas(fig, (c, W, H, t) => {
      const mode = activeSegIndex(el.querySelector('.seg') || el);
      const en = isEn();
      drawStars(c, W, H, t, 56, 17);
      const cx = W * 0.5, earthR = Math.max(W * 0.62, H * 1.15), ey = H * 0.86 + earthR * 0.86;
      const limbY = ey - earthR;

      // Atmosferik Rayleigh parlaması
      const atm = c.createRadialGradient(cx, ey, earthR * 0.96, cx, ey, earthR + 96);
      atm.addColorStop(0, 'rgba(72,152,224,0.62)');
      atm.addColorStop(0.45, 'rgba(229,182,100,0.18)');
      atm.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = atm; c.beginPath(); c.arc(cx, ey, earthR + 96, Math.PI * 1.12, Math.PI * 1.88); c.fill();

      // Dünya yayı
      const eg = c.createRadialGradient(cx, ey - earthR * 0.4, earthR * 0.2, cx, ey, earthR);
      eg.addColorStop(0, '#1D4D75'); eg.addColorStop(0.88, '#102C46'); eg.addColorStop(1, '#4C7A68');
      c.fillStyle = eg; c.beginPath(); c.arc(cx, ey, earthR, 0, 6.283); c.fill();
      c.strokeStyle = 'rgba(229,182,100,0.65)'; c.lineWidth = 1.6;
      c.beginPath(); c.arc(cx, ey, earthR, Math.PI * 1.15, Math.PI * 1.85); c.stroke();

      // Atmosfer katman yayları
      [38, 76].forEach((off, i) => {
        c.strokeStyle = `rgba(146,204,248,${(0.32 - i * 0.12).toFixed(2)})`;
        c.lineWidth = 1.2;
        c.setLineDash(i ? [6, 8] : []);
        c.beginPath(); c.arc(cx, ey, earthR + off, Math.PI * 1.16, Math.PI * 1.84); c.stroke();
      });
      c.setLineDash([]);

      if (mode === 0) {
        // Direk yok — berrak yükselen kubbe, eski direk hayalet çizgileri kayboluyor
        const fade = 0.08 + 0.06 * Math.sin(t * 1.6);
        [-0.28, 0.28].forEach(u => {
          const px = cx + W * u;
          c.strokeStyle = `rgba(255,255,255,${fade.toFixed(2)})`;
          c.setLineDash([4, 6]);
          c.beginPath(); c.moveTo(px, limbY + 8); c.lineTo(px, limbY - 64); c.stroke();
        });
        c.setLineDash([]);
        pill(c, en ? 'Sky raised without pillars' : 'Direksiz yükselen gök kubbe', cx, H * 0.20, { border: 'rgba(229,182,100,0.85)' });
        pill(c, en ? 'Gravity holds atmosphere' : 'Açık & berrak atmosfer', cx, limbY - 18);
      } else if (mode === 1) {
        // Görünmeyen direkler — dağlardan göğe yükselen saydam altın kuvvet sütunları
        [-0.26, 0, 0.26].forEach((u, i) => {
          const px = cx + W * u;
          const dy = Math.abs(u) * 38;
          const g = c.createLinearGradient(px, limbY + dy, px, H * 0.22);
          g.addColorStop(0, 'rgba(229,182,100,0.52)');
          g.addColorStop(0.6, `rgba(229,182,100,${(0.18 + 0.1 * Math.sin(t * 2 + i)).toFixed(2)})`);
          g.addColorStop(1, 'rgba(136,214,244,0)');
          c.fillStyle = g; c.fillRect(px - 10, H * 0.20, 20, limbY + dy - H * 0.20);
          // Dağ zirvesi
          c.fillStyle = '#5E5346';
          c.beginPath(); c.moveTo(px - 24, limbY + dy + 10); c.lineTo(px, limbY + dy - 22); c.lineTo(px + 24, limbY + dy + 10); c.closePath(); c.fill();
        });
        pill(c, en ? 'Unseen pillars (classical reading)' : 'Görünmeyen direkler · dağ yorumu', cx, H * 0.16, { border: 'rgba(229,182,100,0.8)' });
      } else {
        // Çekim yorumu — Güneş, Dünya ve Ay çekim yörüngeleri
        const gx = W * 0.22, gy = H * 0.34, dx = W * 0.62, dy = H * 0.42;
        const sunG = c.createRadialGradient(gx, gy, 4, gx, gy, 36);
        sunG.addColorStop(0, '#FFF5D0'); sunG.addColorStop(0.5, '#F2AE4C'); sunG.addColorStop(1, 'rgba(242,174,76,0)');
        c.fillStyle = sunG; c.beginPath(); c.arc(gx, gy, 36, 0, 6.283); c.fill();
        c.beginPath(); c.arc(dx, dy, 16, 0, 6.283); c.fillStyle = '#2B7BB4'; c.fill();
        const ma = t * 1.1;
        c.strokeStyle = 'rgba(229,182,100,0.34)'; c.beginPath(); c.arc(dx, dy, 46, 0, 6.283); c.stroke();
        c.beginPath(); c.arc(dx + Math.cos(ma) * 46, dy + Math.sin(ma) * 46, 5, 0, 6.283); c.fillStyle = '#DCE0E8'; c.fill();
        // Çekim bağı
        c.setLineDash([5, 6]); c.strokeStyle = 'rgba(229,182,100,0.72)'; c.lineWidth = 1.6;
        c.beginPath(); c.moveTo(gx + 24, gy + 4); c.lineTo(dx - 20, dy - 2); c.stroke(); c.setLineDash([]);
        pill(c, en ? 'Gravitational equilibrium' : 'Çekim kanunu dengesi', cx, H * 0.14, { border: 'rgba(229,182,100,0.8)' });
        pill(c, en ? 'Sun' : 'Güneş', gx, gy + 36, { fs: 10 });
        pill(c, en ? 'Earth & Moon' : 'Dünya & Ay', dx, dy + 34, { fs: 10 });
      }
    });
    bindRedraw(el, hq);
  }

  // ---- 3. YÖRÜNGE (3 Modlu Hacimli Orrery & Helisel Solar Apex) ----
  function upgradeYorunge(el) {
    const fig = el.querySelector('.fig'); if (!fig) return;
    fig.style.height = 'clamp(250px, 32vw, 310px)';
    const hq = attachHqCanvas(fig, (c, W, H, t) => {
      const m = activeSegIndex(el.querySelector('.seg') || el);
      const en = isEn();
      drawStars(c, W, H, t, 54, 19);
      const cx = W * 0.5, cy = H * 0.5;
      if (m === 0) {
        c.beginPath(); c.arc(cx, cy, 18, 0, 6.283); c.fillStyle = '#2B7BB4'; c.fill();
        [54, 96].forEach((r, i) => {
          c.strokeStyle = 'rgba(229,182,100,0.34)'; c.beginPath(); c.arc(cx, cy, r, 0, 6.283); c.stroke();
          const a = t * (i ? 0.55 : 1.1);
          c.beginPath(); c.arc(cx + Math.cos(a) * r, cy + Math.sin(a) * r, i ? 12 : 6, 0, 6.283);
          c.fillStyle = i ? '#F5BD58' : '#E2E6EE'; c.fill();
        });
        pill(c, en ? 'Geocentric view' : 'Dünya merkezli (eski görüş)', cx, 26);
      } else if (m === 1) {
        const sg = c.createRadialGradient(cx, cy, 4, cx, cy, 34);
        sg.addColorStop(0, '#FFF5D0'); sg.addColorStop(0.5, '#F2AE4C'); sg.addColorStop(1, 'rgba(242,174,76,0)');
        c.fillStyle = sg; c.beginPath(); c.arc(cx, cy, 34, 0, 6.283); c.fill();
        [62, 102].forEach((rx, i) => {
          const ry = rx * 0.58;
          c.strokeStyle = 'rgba(229,182,100,0.34)'; c.beginPath(); c.ellipse(cx, cy, rx, ry, 0, 0, 6.283); c.stroke();
          const a = t * (i ? 0.5 : 0.9);
          c.beginPath(); c.arc(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, i ? 8 : 6, 0, 6.283);
          c.fillStyle = i ? '#D48A5A' : '#3C91C8'; c.fill();
        });
        pill(c, en ? 'Heliocentric view' : 'Güneş merkezli model', cx, 26);
      } else {
        // Solar Apex: helisel yörüngede Vega'ya doğru ilerleyen Güneş
        for (let p = 0; p < 3; p++) {
          const r = 18 + p * 16;
          c.strokeStyle = `rgba(${p === 0 ? '136,214,244' : '229,182,100'},${0.5 - p * 0.1})`;
          c.lineWidth = 1.4; c.beginPath();
          for (let x = 24; x < W - 40; x += 6) {
            const ph = x * 0.045 - t * 2.6 + p * 2.1;
            const y = cy + (W - x) * 0.10 - 16 + Math.sin(ph) * r;
            if (x === 24) c.moveTo(x, y); else c.lineTo(x, y);
          }
          c.stroke();
        }
        const sx = W * 0.72, sy = cy - 12;
        const sg = c.createRadialGradient(sx, sy, 3, sx, sy, 28);
        sg.addColorStop(0, '#FFF5D0'); sg.addColorStop(0.5, '#F2AE4C'); sg.addColorStop(1, 'rgba(242,174,76,0)');
        c.fillStyle = sg; c.beginPath(); c.arc(sx, sy, 28, 0, 6.283); c.fill();
        pill(c, en ? 'Solar Apex → Vega' : 'Güneş de yol alır · Solar Apex', cx, 26, { border: 'rgba(229,182,100,0.85)' });
      }
    });
    bindRedraw(el, hq);
  }

  // ---- 4. PULSAR (Dönen Işık Demeti + Canlı Osiloskop) ----
  function upgradePulsar(el) {
    const fig = el.querySelector('.fig'), sl = el.querySelector('#ps'), pb = el.querySelector('#pb');
    if (!fig || !sl) return;
    let ang = 0, lastT = 0, running = true;
    if (pb) pb.addEventListener('click', () => { running = !running; });
    const hq = attachHqCanvas(fig, (c, W, H, t) => {
      const dt = Math.min(0.05, Math.max(0.005, lastT ? t - lastT : 0.016));
      lastT = t;
      const spd = +(sl.value || 2);
      if (running && !redMotion()) ang += dt * spd * 2.2;
      drawStars(c, W, H, t, 46, 23);
      const cx = W * 0.34, cy = H * 0.44;
      // Çift demet
      for (let s = 0; s < 2; s++) {
        const a = ang + s * Math.PI;
        const g = c.createLinearGradient(cx, cy, cx + Math.cos(a) * W * 0.44, cy + Math.sin(a) * W * 0.44);
        g.addColorStop(0, 'rgba(255,245,215,0.85)'); g.addColorStop(0.5, 'rgba(136,214,244,0.28)'); g.addColorStop(1, 'rgba(136,214,244,0)');
        c.strokeStyle = g; c.lineWidth = 14; c.lineCap = 'round';
        c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.cos(a) * W * 0.44, cy + Math.sin(a) * W * 0.44); c.stroke();
      }
      c.beginPath(); c.arc(cx, cy, 13, 0, 6.283); c.fillStyle = '#F6FAFF'; c.fill();
      // Canlı radyo vuruş grafiği
      const gx = W * 0.56, gw = W * 0.38, gy = H * 0.72;
      c.strokeStyle = 'rgba(229,182,100,0.88)'; c.lineWidth = 1.6;
      c.beginPath();
      for (let i = 0; i <= 80; i++) {
        const u = i / 80, ph = (u * 5 - t * spd * 1.1) % 1;
        const spike = Math.exp(-Math.pow((ph + 1) % 1 - 0.5, 2) / 0.004) * 38;
        const px = gx + u * gw, py = gy - spike + Math.sin(u * 40 + t * 8) * 2;
        if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
      }
      c.stroke();
      pill(c, isEn() ? 'Radio pulse signal' : 'Düzenli radyo vuruşu', gx + gw * 0.5, H * 0.84, { fs: 10.5 });
    });
    bindRedraw(el, hq, '#ps');
  }

  // ---- 5. DALGA (0–1000m Batimetri & İç Dalga Dalış Kesiti) ----
  function upgradeDalga(el) {
    const fig = el.querySelector('.fig'), sl = el.querySelector('#dr');
    if (!fig || !sl) return;
    const hq = attachHqCanvas(fig, (c, W, H, t) => {
      const en = isEn(), dep = +sl.value || 0;
      const g = c.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, '#1D7DA8'); g.addColorStop(0.22, '#0E4870'); g.addColorStop(0.55, '#071F36'); g.addColorStop(1, '#02060D');
      c.fillStyle = g; c.fillRect(0, 0, W, H);
      // Işık süzmeleri üst kısımda
      for (let i = 0; i < 6; i++) {
        const gx = W * (0.12 + i * 0.14);
        const rg = c.createLinearGradient(gx, 0, gx + 40, H * 0.42);
        rg.addColorStop(0, 'rgba(215,248,255,0.22)'); rg.addColorStop(1, 'rgba(215,248,255,0)');
        c.fillStyle = rg; c.beginPath(); c.moveTo(gx, 0); c.lineTo(gx + 26, 0); c.lineTo(gx + 76, H * 0.42); c.lineTo(gx + 16, H * 0.42); c.closePath(); c.fill();
      }
      // 200-600m İç dalga
      c.beginPath();
      for (let x = 0; x <= W; x += 12) {
        const y = H * 0.44 + Math.sin(x * 0.022 - t * 1.4) * 14;
        if (x === 0) c.moveTo(x, y); else c.lineTo(x, y);
      }
      c.strokeStyle = 'rgba(229,182,100,0.72)'; c.lineWidth = 2.2; c.stroke();
      // Derinlik biyolüminesans noktaları (1000m)
      for (let i = 0; i < 14; i++) {
        const bx = W * (0.08 + ((i * 37) % 84) * 0.01), by = H * (0.72 + ((i * 19) % 24) * 0.01);
        const a = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(t * 1.8 + i));
        c.fillStyle = `rgba(112,232,226,${a.toFixed(2)})`;
        c.beginPath(); c.arc(bx, by, 2.2, 0, 6.283); c.fill();
      }
      // Sürgü derinlik işaretçisi
      const py = 18 + (dep / 1000) * (H - 36);
      c.strokeStyle = 'rgba(245,212,130,0.92)'; c.lineWidth = 1.6; c.setLineDash([6, 5]);
      c.beginPath(); c.moveTo(0, py); c.lineTo(W, py); c.stroke(); c.setLineDash([]);
      pill(c, `${dep} m`, W - 20, py, { align: 'right', border: 'rgba(229,182,100,0.9)' });
      pill(c, en ? 'Internal waves' : 'İç dalgalar', W * 0.24, H * 0.44 - 22);
      pill(c, en ? '1000 m · midnight zone' : '1000 m · tam karanlık', W * 0.24, H * 0.86);
    });
    bindRedraw(el, hq, '#dr');
  }

  // ---- 6. TAVAN & GERİ DÖNDÜREN ----
  function upgradeTavan(el) {
    const fig = el.querySelector('.fig'); if (!fig) return;
    const hq = attachHqCanvas(fig, (c, W, H, t) => {
      const sel = activeSegIndex(el.querySelector('#tvs') || el);
      const en = isEn();
      drawStars(c, W, H, t, 48, 29);
      const cx = W * 0.5, cy = H * 0.54, R = Math.min(W, H) * 0.23;
      const eg = c.createRadialGradient(cx - 8, cy - 8, 6, cx, cy, R);
      eg.addColorStop(0, '#3C92CC'); eg.addColorStop(0.7, '#1B4B75'); eg.addColorStop(1, '#091E32');
      c.fillStyle = eg; c.beginPath(); c.arc(cx, cy, R, 0, 6.283); c.fill();
      if (sel === 0) {
        c.strokeStyle = 'rgba(136,204,248,0.6)'; c.lineWidth = 5;
        c.beginPath(); c.arc(cx, cy, R + 16, 0, 6.283); c.stroke();
        const p = (t * 0.65) % 1;
        const mx = W * 0.84 - p * W * 0.25, my = H * 0.14 + p * H * 0.24;
        c.strokeStyle = `rgba(255,224,148,${(1 - p).toFixed(2)})`; c.lineWidth = 2.6;
        c.beginPath(); c.moveTo(mx + 26, my - 22); c.lineTo(mx, my); c.stroke();
        pill(c, en ? 'Meteor shield · atmosphere' : 'Atmosfer · meteor kalkanı', cx, 24);
      } else if (sel === 1) {
        c.strokeStyle = 'rgba(110,234,204,0.68)'; c.lineWidth = 6;
        c.beginPath(); c.arc(cx, cy, R + 24, 0, 6.283); c.stroke();
        pill(c, en ? 'Ozone UV filter' : 'Ozon tabakası · UV soğurumu', cx, 24);
      } else {
        for (let i = 0; i < 3; i++) {
          c.strokeStyle = 'rgba(229,182,100,0.48)'; c.lineWidth = 1.6;
          c.beginPath(); c.ellipse(cx - (i + 1) * 28, cy, R + 32 + i * 18, R + 14 + i * 16, 0, 0, 6.283); c.stroke();
          c.beginPath(); c.ellipse(cx + (i + 1) * 28, cy, R + 32 + i * 18, R + 14 + i * 16, 0, 0, 6.283); c.stroke();
        }
        pill(c, en ? 'Magnetosphere & Van Allen' : 'Manyetik alan · Van Allen', cx, 24);
      }
    });
    bindRedraw(el, hq);
  }

  function upgradeGeriDonduren(el) {
    const fig = el.querySelector('.fig'); if (!fig) return;
    const hq = attachHqCanvas(fig, (c, W, H, t) => {
      const sel = activeSegIndex(el.querySelector('#gds') || el);
      const en = isEn();
      const labels = en
        ? ['Troposphere · rain cycle', 'Ozonosphere · UV absorption', 'Ionosphere · radio bounce', 'Magnetosphere · deflection']
        : ['Troposfer · yağış dönüşü', 'Ozonosfer · UV soğurma', 'İyonosfer · radyo yansıması', 'Manyetosfer · parçacık saptırma'];
      const bands = ['#163B5A', '#134A56', '#2A3350', '#161A2B'];
      bands.forEach((col, i) => {
        const y0 = H * (0.12 + (3 - i) * 0.21);
        c.fillStyle = i === sel ? col : 'rgba(18,22,32,0.55)';
        c.fillRect(0, y0, W, H * 0.21);
        if (i === sel) {
          c.strokeStyle = 'rgba(229,182,100,0.75)'; c.lineWidth = 1.5;
          c.strokeRect(2, y0 + 1, W - 4, H * 0.21 - 2);
        }
      });
      // Animasyonlu geri dönüş yolu
      const sy = H * (0.22 + (3 - sel) * 0.21);
      c.strokeStyle = '#F2C168'; c.lineWidth = 2.4;
      c.beginPath();
      if (sel === 0) {
        c.moveTo(W * 0.3, H * 0.92); c.quadraticCurveTo(W * 0.5, sy - 10, W * 0.7, H * 0.92);
      } else {
        c.moveTo(W * 0.16, H * 0.92); c.lineTo(W * 0.5, sy); c.lineTo(W * 0.84, H * 0.92);
      }
      c.stroke();
      const p = (t * 0.45) % 1;
      const dx = W * (0.16 + p * 0.68), dy = p < 0.5 ? H * 0.92 - (p * 2) * (H * 0.92 - sy) : sy + ((p - 0.5) * 2) * (H * 0.92 - sy);
      c.beginPath(); c.arc(dx, dy, 5, 0, 6.283); c.fillStyle = '#FFF3CE'; c.fill();
      pill(c, labels[sel], W * 0.5, 22, { border: 'rgba(229,182,100,0.85)' });
    });
    bindRedraw(el, hq);
  }

  // ---- 7. YÜKSELME, YUVARLAK, UÇLAR, AYRILMA, ZAMAN ----
  function upgradeYukselme(el) {
    const fig = el.querySelector('.fig'), sl = el.querySelector('#ykr'); if (!fig || !sl) return;
    const hq = attachHqCanvas(fig, (c, W, H, t) => {
      const lvl = +sl.value || 0, en = isEn();
      const bg = c.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, '#05070F'); bg.addColorStop(1, '#1C3F68');
      c.fillStyle = bg; c.fillRect(0, 0, W, H);
      // Dağ profili
      c.fillStyle = '#3C352E'; c.beginPath(); c.moveTo(0, H); c.lineTo(W * 0.25, H * 0.35); c.lineTo(W * 0.5, H); c.closePath(); c.fill();
      // Hava yoğunluğu molekülleri
      for (let i = 0; i < 42; i++) {
        const y = H * (0.1 + Math.pow((i * 17 % 100) / 100, 0.55) * 0.85);
        const x = (i * 59 % 100) * 0.01 * W + Math.sin(t + i) * 5;
        c.fillStyle = 'rgba(180,224,252,0.55)'; c.beginPath(); c.arc(x, y, 2, 0, 6.283); c.fill();
      }
      // Yükseklik göstergesi & ciğer daralma halkası
      const ay = H * (0.82 - lvl * 0.22);
      const rLung = 34 - lvl * 6.5 + Math.sin(t * (2 + lvl)) * 2;
      c.strokeStyle = 'rgba(229,182,100,0.9)'; c.lineWidth = 2.4;
      c.beginPath(); c.arc(W * 0.72, ay, rLung, 0, 6.283); c.stroke();
      const tags = en ? ['0–3000 m · comfortable', '3000–5000 m · laboured', '7500 m · severe hypoxia', 'Above · unconscious'] : ['0–3000 m · rahat', '3000–5000 m · nefes darlığı', '7500 m · ciddi oksijen eksiği', 'Üzeri · bilinç kaybı'];
      pill(c, tags[lvl], W * 0.72, ay - rLung - 18, { border: 'rgba(229,182,100,0.85)' });
    });
    bindRedraw(el, hq, '#ykr');
  }

  function upgradeYuvarlak(el) {
    const fig = el.querySelector('.fig'); if (!fig) return;
    const hq = attachHqCanvas(fig, (c, W, H, t) => {
      const tab = activeSegIndex(el.querySelector('#yvs') || el), en = isEn();
      drawStars(c, W, H, t, 42, 43);
      const cx = W * 0.5, cy = H * 0.52, R = Math.min(W * 0.24, H * 0.34);
      // Küre & gece-gündüz sarması
      const g = c.createRadialGradient(cx - R * 0.3, cy - R * 0.2, 6, cx, cy, R);
      g.addColorStop(0, '#449ED2'); g.addColorStop(0.65, '#174870'); g.addColorStop(1, '#050E1A');
      c.fillStyle = g; c.beginPath(); c.arc(cx, cy, R, 0, 6.283); c.fill();
      c.strokeStyle = 'rgba(229,182,100,0.68)'; c.lineWidth = 1.6;
      const rx = Math.max(4, Math.abs(Math.sin(t * 0.6)) * R);
      c.beginPath(); c.ellipse(cx, cy, rx, R, 0, -Math.PI / 2, Math.PI / 2); c.stroke();
      pill(c, tab === 0 ? (en ? 'Wrapping night & day' : 'Geceyi gündüze sarmak') : (tab === 1 ? (en ? 'Spherical / egg curvature' : 'Dehâ · küremsi yayılış') : (en ? 'Translation comparison' : 'Meal karşılaştırması')), cx, 24);
    });
    bindRedraw(el, hq);
  }

  function upgradeUclar(el) {
    const fig = el.querySelector('.fig'); if (!fig) return;
    const hq = attachHqCanvas(fig, (c, W, H, t) => {
      const m = activeSegIndex(el.querySelector('.seg') || el), en = isEn();
      drawStars(c, W, H, t, 40, 51);
      const cx = W * 0.5, cy = H * 0.52, rx = Math.min(W, H) * 0.30, ry = m === 0 ? rx * 0.84 : rx;
      c.fillStyle = '#184A74'; c.beginPath(); c.ellipse(cx, cy, rx, ry, 0, 0, 6.283); c.fill();
      c.strokeStyle = 'rgba(229,182,100,0.75)'; c.lineWidth = 1.8; c.stroke();
      if (m === 0) {
        c.strokeStyle = '#F2C66E'; c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + rx, cy); c.moveTo(cx, cy); c.lineTo(cx, cy - ry); c.stroke();
        pill(c, '6378,5 km', cx + rx + 42, cy, { fs: 10.5 });
        pill(c, '6357 km', cx, cy - ry - 18, { fs: 10.5 });
      } else if (m === 1) {
        for (let i = 0; i < 16; i++) {
          const a = i * (6.283 / 16) + t * 0.2, p = (t * 0.4 + i * 0.1) % 1;
          c.fillStyle = `rgba(229,182,100,${(1 - p).toFixed(2)})`;
          c.beginPath(); c.arc(cx + Math.cos(a) * (rx + p * 42), cy + Math.sin(a) * (ry + p * 42), 2.4, 0, 6.283); c.fill();
        }
        pill(c, en ? 'Subtle mass escape' : 'Madde kaybı (temsilî)', cx, 24);
      } else {
        pill(c, en ? 'Ice melt & sea level' : 'Buzul erimesi & kıyı değişimi', cx, 24);
      }
    });
    bindRedraw(el, hq);
  }

  function upgradeAyrilma(el) {
    const fig = el.querySelector('.fig'); if (!fig) return;
    const hq = attachHqCanvas(fig, (c, W, H, t) => {
      const m = activeSegIndex(el.querySelector('.seg') || el), en = isEn();
      drawStars(c, W, H, t, 50, 61);
      const cx = W * 0.5, cy = H * 0.5;
      const rad = m === 0 ? 34 + Math.sin(t * 2) * 3 : (m === 1 ? 82 + Math.sin(t * 1.4) * 14 : 118);
      const g = c.createRadialGradient(cx, cy, 4, cx, cy, rad);
      g.addColorStop(0, '#FFF5D0'); g.addColorStop(0.45, m === 2 ? 'rgba(218,162,88,0.45)' : '#E59D44'); g.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = g; c.beginPath(); c.arc(cx, cy, rad, 0, 6.283); c.fill();
      if (m === 1) {
        c.strokeStyle = 'rgba(244,216,154,0.68)'; c.lineWidth = 1.6;
        for (let i = 0; i < 8; i++) {
          const a = i * (Math.PI / 4) + t * 0.25;
          c.beginPath(); c.moveTo(cx + Math.cos(a) * 16, cy + Math.sin(a) * 16); c.lineTo(cx + Math.cos(a) * (rad + 20), cy + Math.sin(a) * (rad + 20)); c.stroke();
        }
      }
      pill(c, m === 0 ? (en ? 'Ratk · fused origin' : 'Ratk · bitişik başlangıç') : m === 1 ? (en ? 'Fatk · splitting apart' : 'Fatk · yarılıp ayrılma') : (en ? 'Duhân · cosmic smoke' : 'Duhân · gaz ve toz bulutu'), cx, 24);
    });
    bindRedraw(el, hq);
  }

  function upgradeZaman(el) {
    const fig = el.querySelector('.fig'), sl = el.querySelector('#zmr'); if (!fig || !sl) return;
    const hq = attachHqCanvas(fig, (c, W, H, t) => {
      const fast = (+sl.value || 0) >= 100, en = isEn();
      const R = Math.min(W * 0.16, H * 0.30);
      const drawClock = (x, label, rate, col) => {
        c.strokeStyle = col; c.lineWidth = 2.4;
        c.beginPath(); c.arc(x, H * 0.48, R, 0, 6.283); c.stroke();
        const a = t * rate * 1.4 - Math.PI / 2;
        c.beginPath(); c.moveTo(x, H * 0.48); c.lineTo(x + Math.cos(a) * R * 0.72, H * 0.48 + Math.sin(a) * R * 0.72); c.stroke();
        pill(c, label, x, H * 0.48 + R + 22, { border: col });
      };
      drawClock(W * 0.32, en ? 'Earth · 100 days' : 'Dünya · 100 gün', 1, 'rgba(136,204,248,0.85)');
      drawClock(W * 0.68, fast ? (en ? '0.87c · 50 days' : '0,87c · 50 gün') : (en ? 'At rest · 100 days' : 'Duran · 100 gün'), fast ? 0.5 : 1, 'rgba(229,182,100,0.92)');
    });
    bindRedraw(el, hq, '#zmr');
  }

  // ---- 8. GENİŞLEME, MENİ, PARMAK İZİ, ÇİFTLER, GİRİŞ, MEYDAN OKUMA ----
  function upgradeGenisleme(el) {
    const fig = el.querySelector('.fig'), sl = el.querySelector('#gr'); if (!fig || !sl) return;
    const hq = attachHqCanvas(fig, (c, W, H, t) => {
      const k = (+sl.value || 0) / 6;
      const cx = W * 0.5, cy = H * 0.5;
      const scale = 0.25 + k * 0.9;
      for (let i = 0; i < 36; i++) {
        const a = i * 2.39996 + t * 0.03, r = Math.sqrt(i / 36) * Math.min(W, H) * 0.46 * scale;
        const col = k > 0.35 && i % 3 === 0 ? 'rgba(232,148,96,0.9)' : 'rgba(245,232,200,0.85)';
        c.fillStyle = col; c.beginPath(); c.arc(cx + Math.cos(a) * r, cy + Math.sin(a) * r, 2.1 + k * 1.4, 0, 6.283); c.fill();
      }
      pill(c, isEn() ? `Expansion scale ${(scale * 100).toFixed(0)}%` : `Genişleme ölçeği %${(scale * 100).toFixed(0)}`, cx, 22);
    });
    bindRedraw(el, hq, '#gr');
  }

  function upgradeMeni(el) {
    const fig = el.querySelector('.fig'); if (!fig) return;
    const hq = attachHqCanvas(fig, (c, W, H, t) => {
      const oz = el.querySelector('#mO') && el.querySelector('#mO').getAttribute('aria-pressed') === 'true';
      const cx = W * 0.5, cy = H * 0.5;
      for (let i = 0; i < (oz ? 1 : 34); i++) {
        const a = i * 1.7 + t * 0.6, r = oz ? 0 : 28 + (i % 5) * 18;
        const px = cx + Math.cos(a) * r * (oz ? 0 : 1.4), py = cy + Math.sin(a) * r * 0.8;
        c.fillStyle = oz ? '#F5CE78' : 'rgba(196,222,238,0.68)';
        c.beginPath(); c.arc(px, py, oz ? 9 : 3.2, 0, 6.283); c.fill();
      }
      if (oz) {
        c.strokeStyle = 'rgba(229,182,100,0.65)'; c.lineWidth = 1.6;
        c.beginPath(); c.arc(cx, cy, 26 + Math.sin(t * 2) * 4, 0, 6.283); c.stroke();
      }
      pill(c, oz ? (isEn() ? 'Single selected essence' : 'Sülâle · seçilmiş tek öz') : (isEn() ? 'Mixed fluid suspension' : 'Karışık sıvı bileşenleri'), cx, 22);
    });
    bindRedraw(el, hq);
  }

  function upgradeParmakIzi(el) {
    const fig = el.querySelector('.fig'); if (!fig) return;
    const hq = attachHqCanvas(fig, (c, W, H, t) => {
      const cx = W * 0.5, cy = H * 0.54;
      for (let i = 1; i <= 10; i++) {
        c.strokeStyle = `rgba(229,182,100,${(0.18 + (i % 2) * 0.16).toFixed(2)})`; c.lineWidth = 1.6;
        c.beginPath(); c.ellipse(cx, cy, i * 9, i * 12.5, 0, Math.PI * 0.1, Math.PI * 1.9); c.stroke();
      }
      const sy = H * (0.16 + (0.5 + 0.5 * Math.sin(t * 1.4)) * 0.68);
      c.strokeStyle = 'rgba(245,214,132,0.85)'; c.lineWidth = 2;
      c.beginPath(); c.moveTo(cx - 105, sy); c.lineTo(cx + 105, sy); c.stroke();
      pill(c, isEn() ? 'Unique epidermal ridge scan' : 'Benân · benzersiz iz taraması', cx, 22);
    });
    bindRedraw(el, hq);
  }

  function upgradeCiftler(el) {
    // 3 düz çizgi-adam SVG ikonunu altın minimalist sembollere çevir ve üstte canlı simetri sahnesi ekle
    const svgs = el.querySelectorAll('.ib svg');
    if (svgs[0]) svgs[0].outerHTML = `<svg class="mod-pair-emblem" viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="20" cy="20" r="4"/><ellipse cx="20" cy="11" rx="4" ry="7"/><ellipse cx="20" cy="29" rx="4" ry="7"/><ellipse cx="11" cy="20" rx="7" ry="4"/><ellipse cx="29" cy="20" rx="7" ry="4"/></svg>`;
    if (svgs[1]) svgs[1].outerHTML = `<svg class="mod-pair-emblem" viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M12 6c0 10 16 18 16 28M28 6c0 10-16 18-16 28"/><line x1="14" y1="14" x2="26" y2="14"/><line x1="14" y1="26" x2="26" y2="26"/></svg>`;
    if (svgs[2]) svgs[2].outerHTML = `<svg class="mod-pair-emblem" viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="14" cy="20" r="7"/><circle cx="26" cy="20" r="7"/><path d="M14 17v6M11 20h6M23 20h6"/></svg>`;
    const wrap = createStageAbove(el, 'ciftler', false);
    const hq = attachHqCanvas(wrap, (c, W, H, t) => {
      const i = activeSegIndex(el.querySelector('.i2') || el), en = isEn();
      const cx = W * 0.5, cy = H * 0.52;
      if (i === 0) {
        for (let k = 0; k < 6; k++) {
          const a = k * Math.PI / 3 + t * 0.15;
          c.strokeStyle = 'rgba(229,182,100,0.68)'; c.lineWidth = 1.6;
          c.beginPath(); c.ellipse(cx + Math.cos(a) * 32, cy + Math.sin(a) * 32, 22, 11, a, 0, 6.283); c.stroke();
        }
        pill(c, en ? 'Botanical pairs' : 'Bitkilerde eşli yapı', cx, 22);
      } else if (i === 1) {
        c.lineWidth = 2;
        for (let k = 0; k < 2; k++) {
          c.strokeStyle = k ? 'rgba(136,214,244,0.8)' : 'rgba(229,182,100,0.85)';
          c.beginPath();
          for (let x = W * 0.2; x <= W * 0.8; x += 6) {
            const y = cy + Math.sin(x * 0.032 - t * 2 + k * Math.PI) * 30;
            if (x === W * 0.2) c.moveTo(x, y); else c.lineTo(x, y);
          }
          c.stroke();
        }
        pill(c, en ? 'Paired genetics (XY)' : 'İnsanda eşli yaratılış', cx, 22);
      } else {
        c.strokeStyle = 'rgba(229,182,100,0.7)'; c.lineWidth = 1.6;
        c.beginPath(); c.ellipse(cx - 38, cy, 42, 22, 0.3, 0, 6.283); c.stroke();
        c.strokeStyle = 'rgba(136,214,244,0.7)';
        c.beginPath(); c.ellipse(cx + 38, cy, 42, 22, -0.3, 0, 6.283); c.stroke();
        pill(c, en ? 'Matter & antimatter pairs' : 'Parçacık & karşıt parçacık çiftleri', cx, 22);
      }
    });
    bindRedraw(el, hq);
  }

  function upgradeGiris(el) {
    const wrap = createStageAbove(el, 'giris', false);
    const hq = attachHqCanvas(wrap, (c, W, H, t) => {
      const cx = W * 0.5, cy = H * 0.52;
      const expanded = [...el.querySelectorAll('.olcu button')].findIndex(b => b.getAttribute('aria-expanded') === 'true');
      [34, 58, 82, 106].forEach((r, i) => {
        c.strokeStyle = i === expanded ? 'rgba(245,212,130,0.95)' : 'rgba(229,182,100,0.28)';
        c.lineWidth = i === expanded ? 2.4 : 1.1;
        c.beginPath(); c.arc(cx, cy, r, t * 0.14 * (i % 2 ? -1 : 1), t * 0.14 * (i % 2 ? -1 : 1) + Math.PI * 1.65); c.stroke();
      });
      pill(c, isEn() ? 'Verification Astrolabe · 4 Criteria' : 'Ölçü & Usûl Usturlabı', cx, 22);
    });
    bindRedraw(el, hq);
  }

  function upgradeMeydanOkuma(el) {
    const wrap = createStageAbove(el, 'meydan-okuma', true);
    attachHqCanvas(wrap, (c, W, H, t) => {
      const bars = 32;
      for (let i = 0; i < bars; i++) {
        const x = (i + 0.5) * (W / bars);
        const h = 10 + Math.abs(Math.sin(t * 2.2 + i * 0.35)) * (H * 0.48);
        c.fillStyle = `rgba(229,182,100,${(0.32 + (h / H) * 0.55).toFixed(2)})`;
        roundRect(c, x - 3, H * 0.5 - h * 0.5, 6, h, 3); c.fill();
      }
    });
  }

  // ---- Önceki 12 Modül (iyileştirilmiş & çoklu sekme senkronlu) ----
  function upgradeDagKazik(el) {
    const fig = el.querySelector('.fig'), slider = el.querySelector('#kr'); if (!fig || !slider) return;
    const hq = attachHqCanvas(fig, (c, W, H) => {
      const mode = activeSegIndex(el.querySelector('#kz') || el), dp = (+slider.value || 0) / 100, gY = H * 0.36, en = isEn();
      const sky = c.createLinearGradient(0, 0, 0, gY); sky.addColorStop(0, '#090C14'); sky.addColorStop(1, '#1A202D');
      c.fillStyle = sky; c.fillRect(0, 0, W, gY);
      const soil = c.createLinearGradient(0, gY, 0, H); soil.addColorStop(0, '#2B221A'); soil.addColorStop(0.55, '#1B1410'); soil.addColorStop(1, '#2D170E');
      c.fillStyle = soil; c.fillRect(0, gY, W, H - gY);
      const mx = W * 0.5, peakY = gY - H * 0.21, rootBot = gY + (H - gY) * 0.80;
      if (mode === 0) {
        const px = W * 0.68, pegTop = gY - H * 0.08, pegBot = gY + (H - gY) * 0.72;
        c.fillStyle = '#C9B89E'; c.beginPath(); c.moveTo(W * 0.18, gY); c.lineTo(W * 0.36, gY - H * 0.22); c.lineTo(W * 0.54, gY); c.closePath(); c.fill();
        c.fillStyle = '#B88450'; c.fillRect(px - 6, pegTop, 12, pegBot - pegTop);
        c.strokeStyle = '#E5B664'; c.lineWidth = 2; c.beginPath(); c.moveTo(W * 0.36, gY - H * 0.21); c.lineTo(px, pegTop + 8); c.stroke();
        pill(c, en ? 'Tent' : 'Çadır', W * 0.36, gY - H * 0.28);
        pill(c, en ? 'Buried part (~2/3)' : 'Gömülü kısım', px - 74, gY + (H - gY) * 0.44);
      } else {
        const mg = c.createLinearGradient(mx, peakY, mx, rootBot);
        mg.addColorStop(0, '#F5F7FA'); mg.addColorStop(0.28, '#6B5D50'); mg.addColorStop(1, '#F29D4B');
        c.fillStyle = mg; c.beginPath(); c.moveTo(mx - W * 0.24, gY); c.lineTo(mx, peakY); c.lineTo(mx + W * 0.24, gY); c.quadraticCurveTo(mx + W * 0.12, rootBot * 0.85, mx, rootBot); c.quadraticCurveTo(mx - W * 0.12, rootBot * 0.85, mx - W * 0.24, gY); c.closePath(); c.fill();
        pill(c, en ? 'Visible peak (~9 km)' : 'Görünen zirve (~9 km)', mx, peakY - 14);
        pill(c, en ? 'Deep root (70–125 km)' : 'Derin kök (70–125 km)', mx, rootBot - 22);
      }
      const scanY = gY + dp * (H - gY - 12);
      c.strokeStyle = 'rgba(245,210,130,0.88)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(0, scanY); c.lineTo(W, scanY); c.stroke();
    });
    bindRedraw(el, hq, '#kr');
  }

  function upgradeBerzah(el) {
    const fig = el.querySelector('.fig'), probe = el.querySelector('#probe'); if (!fig || !probe) return;
    const hq = attachHqCanvas(fig, (c, W, H, t) => {
      const isStrait = el.querySelector('#bBogaz') && el.querySelector('#bBogaz').getAttribute('aria-pressed') === 'true';
      const px = (+probe.value || 38) / 100, surf = H * 0.14, floor = H * 0.86, en = isEn();
      const deepG = c.createLinearGradient(0, surf, 0, floor); deepG.addColorStop(0, '#0D456E'); deepG.addColorStop(1, '#041526');
      c.fillStyle = deepG; c.fillRect(0, surf, W, floor - surf);
      const boundY = u => isStrait ? surf + (floor - surf) * (0.44 + 0.06 * Math.sin(u * 5 + t * 0.7)) : surf + (floor - surf) * (u < 0.28 ? 0.98 : Math.max(0.24, 0.98 - (u - 0.28) * 1.18));
      c.beginPath(); c.moveTo(0, surf); c.lineTo(W, surf);
      for (let i = 40; i >= 0; i--) { const u = i / 40; c.lineTo(u * W, boundY(u) + Math.sin(u * 12 + t * 1.5) * 4); }
      c.closePath(); c.fillStyle = 'rgba(54,174,162,0.84)'; c.fill();
      c.strokeStyle = 'rgba(229,200,140,0.88)'; c.lineWidth = 2.2; c.setLineDash([7, 5]);
      c.beginPath(); for (let i = 0; i <= 50; i++) { const u = i / 50; const y = boundY(u); if (!i) c.moveTo(u * W, y); else c.lineTo(u * W, y); } c.stroke(); c.setLineDash([]);
      const sx = Math.max(24, Math.min(W - 24, px * W));
      c.strokeStyle = '#F4F1EA'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(sx, surf); c.lineTo(sx, floor); c.stroke();
      pill(c, isStrait ? (en ? 'Atlantic' : 'Atlantik · üst') : (en ? 'Fresh river' : 'Tatlı nehir'), W * 0.14, surf + 26, { align: 'left' });
      pill(c, en ? 'Halocline barrier' : 'Berzah · yoğunluk sınırı', W * 0.52, boundY(0.52));
      pill(c, isStrait ? (en ? 'Mediterranean' : 'Akdeniz · alt') : (en ? 'Salty sea' : 'Tuzlu deniz'), W * 0.86, floor - 26, { align: 'right' });
    });
    bindRedraw(el, hq, '#probe');
  }

  function upgradeEmbriyo(el) {
    const fig = el.querySelector('.fig'); if (!fig) return;
    fig.classList.add('is-hq', 'mod-emb-wrap');
    const img = document.createElement('img'); img.className = 'mod-emb-img'; img.alt = '';
    fig.insertBefore(img, fig.firstChild);
    const update = () => {
      const i = Math.min(4, activeSegIndex(el.querySelector('#es') || el));
      const src = i === 0 ? `${kmRoot()}gorseller/konu/embriyo.webp` : `${kmRoot()}gorseller/adim/embriyo-${i + 1}.webp`;
      if (img.getAttribute('data-src') !== src) {
        img.style.opacity = '0.25';
        img.setAttribute('data-src', src);
        const preload = new Image();
        preload.onload = () => { img.src = src; img.style.opacity = '1'; };
        preload.onerror = () => { img.src = `${kmRoot()}gorseller/konu/embriyo.webp`; img.style.opacity = '1'; };
        preload.src = src;
      }
    };
    update();
    el.addEventListener('click', () => setTimeout(update, 18));
  }

  function upgradePetrol(el) {
    const fig = el.querySelector('.fig'); if (!fig) return;
    const hq = attachHqCanvas(fig, (c, W, H, t) => {
      const step = activeSegIndex(el.querySelector('#ps') || el), en = isEn();
      const topY = H * 0.25;
      ['#2F4028', '#3F3325', '#2E2620', '#1A1614'].forEach((col, i) => { c.fillStyle = col; c.fillRect(0, topY + (H - topY) * i / 4, W, (H - topY) / 4); });
      if (step >= 3) {
        const rx = W * 0.5, ry = H * 0.56;
        c.fillStyle = '#140E08'; c.beginPath(); c.moveTo(W * 0.26, ry + 26); c.quadraticCurveTo(rx, ry - 36, W * 0.74, ry + 26); c.closePath(); c.fill();
        c.strokeStyle = 'rgba(229,182,100,0.65)'; c.lineWidth = 4; c.stroke();
        pill(c, en ? 'Anticlinal oil trap' : 'Geçirimsiz kapak & petrol', rx, ry + 48);
      } else {
        for (let i = 0; i < 20; i++) {
          c.fillStyle = step === 0 ? 'rgba(130,210,145,0.85)' : 'rgba(229,178,92,0.75)';
          c.beginPath(); c.arc(W * (0.14 + (i * 0.036) % 0.72), topY + 24 + step * 30 + Math.sin(t + i) * 5, 3, 0, 6.283); c.fill();
        }
        pill(c, step === 0 ? (en ? 'Organic matter' : 'Alg ve organik madde') : (en ? 'Decay & pressure' : 'Çürüme ve basınç'), W * 0.5, 24);
      }
    });
    bindRedraw(el, hq);
  }

  function upgradeRuzgar(el) {
    const fig = el.querySelector('.fig'); if (!fig) return;
    const hq = attachHqCanvas(fig, (c, W, H, t) => {
      const tab = activeSegIndex(el), en = isEn();
      for (let i = 0; i < 6; i++) {
        c.strokeStyle = tab === 0 ? 'rgba(229,182,100,0.28)' : 'rgba(136,204,242,0.28)'; c.lineWidth = 1.4;
        c.beginPath(); for (let x = 0; x <= W; x += 18) { const y = H * (0.2 + i * 0.12) + Math.sin(x * 0.015 - t * 2 + i) * 10; if (!x) c.moveTo(x, y); else c.lineTo(x, y); } c.stroke();
      }
      for (let i = 0; i < 28; i++) {
        c.fillStyle = tab === 0 ? 'rgba(244,200,110,0.88)' : 'rgba(170,224,248,0.82)';
        c.beginPath(); c.arc(((t * 60 + i * 28) % W), H * (0.18 + (i * 19 % 68) * 0.01), 3, 0, 6.283); c.fill();
      }
      pill(c, tab === 0 ? (en ? 'Pollen-bearing wind' : 'Polen taşıyan rüzgâr') : (en ? 'Condensation nuclei' : 'Su damlacığı çekirdekleri'), W * 0.5, 22);
    });
    bindRedraw(el, hq);
  }

  function upgradeBulut(el) {
    const fig = el.querySelector('.fig'); if (!fig) return;
    const hq = attachHqCanvas(fig, (c, W, H, t) => {
      const step = activeSegIndex(el), en = isEn();
      const cx = W * 0.5;
      const spread = Math.max(0.45, 1 - step * 0.18);
      [[0,-40,74],[-78*spread,-14,56],[78*spread,-12,58],[-40*spread,14,48],[42*spread,14,48]].forEach(([ox,oy,r]) => {
        const pg = c.createRadialGradient(cx + ox, H * 0.44 + oy, 6, cx + ox, H * 0.44 + oy, r);
        pg.addColorStop(0, 'rgba(225,232,240,0.88)'); pg.addColorStop(1, 'rgba(28,36,52,0)');
        c.fillStyle = pg; c.beginPath(); c.arc(cx + ox, H * 0.44 + oy, r, 0, 6.283); c.fill();
      });
      if (step >= 2) {
        for (let i = 0; i < 18; i++) {
          c.strokeStyle = 'rgba(170,214,242,0.58)'; c.beginPath();
          const rx = cx - 72 + (i * 9 % 144), ry = H * 0.54 + ((t * 90 + i * 24) % (H * 0.42));
          c.moveTo(rx, ry); c.lineTo(rx - 3, ry + 12); c.stroke();
        }
      }
      pill(c, en ? 'Cumulonimbus buildup' : 'Yığılmış kümülonimbus', cx, 22);
    });
    bindRedraw(el, hq);
  }

  function upgradeYeralti(el) {
    const fig = el.querySelector('.fig'); if (!fig) return;
    const hq = attachHqCanvas(fig, (c, W, H, t) => {
      const tab = activeSegIndex(el), en = isEn(), gY = H * 0.42;
      c.fillStyle = '#4E4438'; c.beginPath(); c.moveTo(0, gY + 18); c.lineTo(W * 0.34, gY + 18); c.lineTo(W * 0.62, gY - H * 0.24); c.lineTo(W, gY + 8); c.lineTo(W, H); c.lineTo(0, H); c.closePath(); c.fill();
      c.fillStyle = 'rgba(20,96,138,0.85)'; c.fillRect(0, gY + 14, W * 0.34, H * 0.24);
      c.strokeStyle = 'rgba(84,210,218,0.88)'; c.lineWidth = 12; c.lineCap = 'round';
      c.beginPath(); c.moveTo(W * 0.34, H * 0.64); c.quadraticCurveTo(W * 0.62, H * 0.56, W * 0.92, H * 0.72); c.stroke();
      if (tab >= 2) {
        for (let i = 0; i < 14; i++) {
          c.strokeStyle = 'rgba(146,218,244,0.72)'; c.lineWidth = 1.6;
          const rx = W * (0.48 + i * 0.025), ry = (t * 80 + i * 24) % (gY + 8);
          c.beginPath(); c.moveTo(rx, ry); c.lineTo(rx - 2, ry + 11); c.stroke();
        }
      }
      pill(c, tab < 2 ? (en ? 'Early ocean hypothesis' : 'Eski okyanus/girdap görüşü') : (en ? 'Rain-fed aquifer' : 'Yağmurla beslenen akifer'), W * 0.5, 22);
    });
    bindRedraw(el, hq);
  }

  function upgradeGul(el) {
    const fig = el.querySelector('.fig'); if (!fig) return;
    const hq = attachHqCanvas(fig, (c, W, H, t) => {
      const tab = activeSegIndex(el.querySelector('#gus') || el), en = isEn();
      drawStars(c, W, H, t, 46, 71);
      const cx = W * 0.5, cy = H * 0.52;
      if (tab === 0) {
        const g = c.createRadialGradient(cx, cy, 8, cx, cy, Math.min(W, H) * 0.44);
        g.addColorStop(0, 'rgba(255,212,158,0.88)'); g.addColorStop(0.55, 'rgba(208,68,54,0.48)'); g.addColorStop(1, 'rgba(0,0,0,0)');
        c.fillStyle = g; c.beginPath(); c.ellipse(cx, cy, W * 0.36, 46, 0, 0, 6.283); c.fill();
        pill(c, en ? 'Sky rift reading' : 'Kıyamet sahnesi · kızıl yarılma', cx, 22);
      } else if (tab === 1) {
        for (let k = 0; k < 8; k++) {
          const a = k * Math.PI / 4 + t * 0.08;
          c.fillStyle = 'rgba(218,76,66,0.30)';
          c.beginPath(); c.ellipse(cx + Math.cos(a) * 38, cy + Math.sin(a) * 32, 46, 26, a, 0, 6.283); c.fill();
        }
        c.beginPath(); c.arc(cx, cy, 12, 0, 6.283); c.fillStyle = '#FFECC8'; c.fill();
        pill(c, en ? 'Rosette Nebula (NGC 2237)' : 'Rosette Bulutsusu', cx, 22);
      } else {
        const f = [['#E86A42', 26], ['#F2F6FA', 8], ['#8CCDF2', 6], ['#040507', 14]];
        f.forEach(([col, r], i) => {
          const x = W * (0.2 + i * 0.2);
          c.beginPath(); c.arc(x, cy, r, 0, 6.283); c.fillStyle = col; c.fill();
          c.strokeStyle = 'rgba(229,182,100,0.7)'; c.lineWidth = 1.4; c.stroke();
        });
        pill(c, en ? 'Stellar evolution fates' : 'Yıldızların sonu: dev → cüce → nötron → karadelik', cx, 22);
      }
    });
    bindRedraw(el, hq);
  }

  function upgradeAci(el) {
    const fig = el.querySelector('.fig'); if (!fig) return;
    const hq = attachHqCanvas(fig, (c, W, H, t) => {
      const idx = activeSegIndex(el.querySelector('#acb') || el), en = isEn();
      [['#3A2C22', 0, H * 0.26], ['#241B16', H * 0.26, H * 0.48], ['#141112', H * 0.74, H * 0.26]].forEach(([col, y, h]) => {
        c.fillStyle = col; c.fillRect(0, y, W, h);
      });
      const dmg = Math.max(0, Math.min(1, (idx - 1) * 0.28));
      c.fillStyle = 'rgba(228,112,56,0.38)'; c.fillRect(0, 0, W, H * (0.1 + dmg * 0.68));
      for (let i = 0; i < 6; i++) {
        const bx = W * (0.12 + i * 0.14);
        const intact = idx < 4;
        c.strokeStyle = intact ? `rgba(229,182,100,${(0.6 + 0.35 * Math.sin(t * 2.4 + i)).toFixed(2)})` : 'rgba(130,120,115,0.35)';
        c.lineWidth = 2; c.beginPath(); c.moveTo(bx, H * 0.92); c.quadraticCurveTo(bx + (i % 2 ? 14 : -14), H * 0.56, bx, H * 0.28); c.stroke();
        c.beginPath(); c.arc(bx, H * 0.28, 4.5, 0, 6.283); c.fillStyle = intact ? '#F5C978' : '#554E4B'; c.fill();
      }
      pill(c, idx >= 4 ? (en ? 'Damaged nerves · reduced sensation' : 'Sinir uçları hasarlı · his azalır') : (en ? 'Active dermis nociceptors' : 'Duyarlı ağrı reseptörleri'), W * 0.5, 22);
    });
    bindRedraw(el, hq);
  }

  function upgradeSudan(el) {
    const fig = el.querySelector('.fig'); if (!fig) return;
    const hq = attachHqCanvas(fig, (c, W, H, t) => {
      const tab = activeSegIndex(el.querySelector('.seg') || el), en = isEn();
      const cx = W * 0.5, cy = H * 0.52, R = Math.min(W, H) * 0.34;
      if (tab === 0) {
        const g = c.createRadialGradient(cx, cy, R * 0.1, cx, cy, R);
        g.addColorStop(0, 'rgba(94,214,206,0.75)'); g.addColorStop(1, 'rgba(12,46,66,0.88)');
        c.fillStyle = g; c.beginPath(); c.arc(cx, cy, R, 0, 6.283); c.fill();
        c.strokeStyle = 'rgba(229,198,128,0.75)'; c.lineWidth = 2; c.stroke();
        pill(c, en ? 'Water 60–80% in cell' : 'Hücrede %60–80 su', cx, 22);
      } else {
        for (let i = 0; i < 18; i++) {
          c.fillStyle = 'rgba(84,214,186,0.65)';
          c.beginPath(); c.arc(W * (0.1 + i * 0.046), cy + Math.sin(t + i) * 26, 5 + (i % 3) * 3, 0, 6.283); c.fill();
        }
        pill(c, en ? 'Aquatic origin of life' : 'Suda ortaya çıkan yaşam', cx, 22);
      }
    });
    bindRedraw(el, hq);
  }

  function upgradeUyku(el) {
    const fig = el.querySelector('.fig'); if (!fig) return;
    const hq = attachHqCanvas(fig, (c, W, H, t) => {
      const tab = activeSegIndex(el.querySelector('.seg') || el), en = isEn();
      const gateX = W * 0.54;
      if (tab === 0) {
        for (let k = 0; k < 2; k++) {
          c.beginPath();
          for (let x = 0; x <= W; x += 6) {
            const damp = x > gateX ? Math.exp(-(x - gateX) * 0.025) : 1;
            const y = H * 0.5 + Math.sin(x * 0.045 - t * 3 + k * 1.4) * (32 * damp);
            if (!x) c.moveTo(x, y); else c.lineTo(x, y);
          }
          c.strokeStyle = k ? 'rgba(130,188,224,0.52)' : 'rgba(229,182,100,0.88)'; c.lineWidth = 2; c.stroke();
        }
        c.strokeStyle = 'rgba(229,182,100,0.7)'; c.setLineDash([5, 5]); c.beginPath(); c.moveTo(gateX, 18); c.lineTo(gateX, H - 18); c.stroke(); c.setLineDash([]);
        pill(c, en ? 'Acoustic veil (18:11)' : 'İşitme perdesi (18:11)', gateX, 22);
      } else {
        const rx = W * 0.5, ry = H * 0.52;
        c.strokeStyle = 'rgba(229,182,100,0.75)'; c.lineWidth = 2;
        c.beginPath(); c.arc(rx, ry, 46, Math.PI * 0.15, Math.PI * 1.85); c.stroke();
        pill(c, en ? 'Posture turns & circulation (18:18)' : 'Sağa sola çevrilme · dolaşım (18:18)', rx, 22);
      }
    });
    bindRedraw(el, hq);
  }

  function upgradeKevser(el) {
    const fig = el.querySelector('.fig'); if (!fig) return;
    attachHqCanvas(fig, (c, W, H, t) => {
      const en = isEn();
      c.strokeStyle = 'rgba(200,140,110,0.68)'; c.lineWidth = 3;
      c.beginPath(); c.moveTo(W * 0.26, H * 0.84); c.lineTo(W * 0.26, H * 0.42); c.stroke();
      pill(c, en ? 'Cut off (ebter)' : 'Soyu kesik (ebter)', W * 0.26, 26);
      const drawBranch = (x, y, a, l, d) => {
        if (!d) return;
        const nx = x + Math.cos(a) * l, ny = y + Math.sin(a) * l;
        c.strokeStyle = `rgba(229,182,100,${(0.38 + d * 0.14).toFixed(2)})`; c.lineWidth = d * 0.9;
        c.beginPath(); c.moveTo(x, y); c.lineTo(nx, ny); c.stroke();
        drawBranch(nx, ny, a - 0.42 + Math.sin(t) * 0.02, l * 0.72, d - 1);
        drawBranch(nx, ny, a + 0.42 - Math.sin(t) * 0.02, l * 0.72, d - 1);
      };
      drawBranch(W * 0.72, H * 0.84, -Math.PI / 2, H * 0.26, 4);
      pill(c, en ? 'Kevser · abundance' : 'Kevser · bolluk ve hayır', W * 0.72, 26);
    });
  }

  function upgradeAri(el) {
    const wrap = createStageAbove(el, 'ari', true);
    const hq = attachHqCanvas(wrap, (c, W, H, t) => {
      const en = isEn();
      // Zarif altıgen petek ızgarası
      const R = 16, dx = R * 1.5, dy = R * Math.sqrt(3);
      c.strokeStyle = 'rgba(229,182,100,0.22)'; c.lineWidth = 1;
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
      // 8-şekilli altın sallanma dansı izi
      const mx = W * 0.5, my = H * 0.54, rx = Math.min(W * 0.24, 96), ry = H * 0.26;
      c.strokeStyle = 'rgba(245,212,130,0.68)'; c.lineWidth = 2;
      c.beginPath();
      for (let i = 0; i <= 48; i++) {
        const a = (i / 48) * 6.283;
        const x = mx + Math.sin(a) * rx, y = my + Math.sin(a * 2) * ry;
        if (!i) c.moveTo(x, y); else c.lineTo(x, y);
      }
      c.stroke();
      const px = mx + Math.sin(t * 1.5) * rx, py = my + Math.sin(t * 3.0) * ry;
      c.beginPath(); c.arc(px, py, 4.5, 0, 6.283); c.fillStyle = '#FFF3CE'; c.fill();
      pill(c, en ? 'Worker bee (fem.) · hex comb' : 'İşçi arı (dişi kip) · altıgen petek', mx, 20);
    });
    bindRedraw(el, hq);
  }

  function upgradeOnLob(el) {
    const wrap = createStageAbove(el, 'on-lob', true);
    const hq = attachHqCanvas(wrap, (c, W, H, t) => {
      const en = isEn();
      const btns = [...el.querySelectorAll('.seg button')];
      const idx = Math.max(0, btns.findIndex(b => b.getAttribute('aria-pressed') === 'true'));
      const cx = W * 0.5, cy = H * 0.72, R = Math.min(W * 0.34, H * 0.58);
      for (let i = 0; i < 5; i++) {
        const a0 = Math.PI + (i * Math.PI) / 5 + 0.05;
        const a1 = Math.PI + ((i + 1) * Math.PI) / 5 - 0.05;
        c.strokeStyle = i === idx ? '#F5CE78' : 'rgba(229,182,100,0.30)';
        c.lineWidth = i === idx ? 10 : 6;
        c.lineCap = 'round';
        c.beginPath(); c.arc(cx, cy, R, a0, a1); c.stroke();
      }
      const na = Math.PI + ((idx + 0.5) * Math.PI) / 5 + Math.sin(t * 1.6) * 0.02;
      c.strokeStyle = '#FFF4D4'; c.lineWidth = 2;
      c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.cos(na) * (R - 14), cy + Math.sin(na) * (R - 14)); c.stroke();
      c.beginPath(); c.arc(cx, cy, 5, 0, 6.283); c.fillStyle = '#E5B664'; c.fill();
      pill(c, en ? `Criterion ${idx + 1} / 5 · Evaluation` : `Ölçüt ${idx + 1} / 5 · Yorum sınaması`, cx, 22);
    });
    bindRedraw(el, hq);
  }

  const UPGRADERS = {
    'giris': upgradeGiris,
    'meydan-okuma': upgradeMeydanOkuma,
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
    'uyku': upgradeUyku,
    'parmak-izi': upgradeParmakIzi,
    'on-lob': upgradeOnLob,
    'aci': upgradeAci,
    'kevser': upgradeKevser
  };

  if (typeof O !== 'undefined' && typeof O.modAc === 'function') {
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
})();
