/* ================= YÜKSEK ÇÖZÜNÜRLÜKLÜ BİLİMSEL MODÜL GÖRSELLEŞTİRME MOTORU =================
   39 etkileşimli #mod aracının tümünü koyu optik bilimsel cihaz kabuğuna alır ve
   ilkel/düz çizimli 12 modülü (dag-kazik, berzah, embriyo, petrol, ruzgar, bulut,
   yeralti, aci, sudan, gul, kevser, uyku) yüksek DPI fiziksel/gölgelemeli çizimlere
   yükseltir. Tüm orijinal düğme, sürgü, okuma alanı ve TR/EN metinler aynen korunur. */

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
    const fs = opts.fs || 12;
    ctx.save();
    ctx.font = `${opts.w || 600} ${fs}px var(--yz, "Familjen Grotesk", system-ui, sans-serif)`;
    const tw = ctx.measureText(text).width;
    const px = 9, py = 4, bw = tw + px * 2, bh = fs + py * 2;
    let bx = x - bw / 2;
    if (opts.align === 'left') bx = x;
    if (opts.align === 'right') bx = x - bw;
    const by = y - bh / 2;
    roundRect(ctx, bx, by, bw, bh, 6);
    ctx.fillStyle = opts.bg || 'rgba(9, 11, 16, 0.86)';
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

  function decorateFigs(root, sectionId) {
    if (!root || sectionId === 'rum') return;
    const imgUrl = (typeof KRESIM !== 'undefined' && KRESIM[sectionId]) ? KRESIM[sectionId] : '';
    root.querySelectorAll('.fig').forEach(fig => {
      if (fig.classList.contains('mod-inst-done')) return;
      fig.classList.add('mod-inst-done');
      if (imgUrl && !['tebbet', 'kevser'].includes(sectionId)) {
        const bg = document.createElement('img');
        bg.className = 'mod-inst-bg';
        bg.src = imgUrl;
        bg.alt = '';
        bg.setAttribute('aria-hidden', 'true');
        fig.insertBefore(bg, fig.firstChild);
      }
      const vig = document.createElement('div');
      vig.className = 'mod-inst-vig';
      vig.setAttribute('aria-hidden', 'true');
      const ret = document.createElement('div');
      ret.className = 'mod-inst-reticle';
      ret.setAttribute('aria-hidden', 'true');
      ret.innerHTML = '<i></i><i></i><i></i><i></i>';
      fig.append(vig, ret);
    });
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
      W = Math.max(10, r.width);
      H = Math.max(10, r.height);
      const dpr = Math.min(2, devicePixelRatio || 1);
      cv.width = Math.floor(W * dpr);
      cv.height = Math.floor(H * dpr);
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
    resize();
    render(0);
    if (!redMotion()) raf = requestAnimationFrame(tick);
    cleanup.push(() => {
      alive = false;
      if (raf) cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      cv.remove();
    });
    return { trigger: () => render(performance.now() * 0.001) };
  }

  function activeSegIndex(container) {
    const btns = [...container.querySelectorAll('.seg button, button[aria-pressed]')];
    const idx = btns.findIndex(b => b.getAttribute('aria-pressed') === 'true');
    return idx >= 0 ? idx : 0;
  }

  // ---- 1. DAĞLAR BİRER KAZIK ----
  function upgradeDagKazik(el) {
    const fig = el.querySelector('.fig');
    const slider = el.querySelector('#kr');
    if (!fig || !slider) return;
    const hq = attachHqCanvas(fig, (c, W, H, t) => {
      const mode = activeSegIndex(el.querySelector('#kz') || el);
      const dp = (+slider.value || 0) / 100;
      const gY = H * 0.36;
      const en = isEn();

      // Atmosferik arka gökyüzü
      const sky = c.createLinearGradient(0, 0, 0, gY);
      sky.addColorStop(0, '#090C14');
      sky.addColorStop(1, '#1A202D');
      c.fillStyle = sky;
      c.fillRect(0, 0, W, gY);

      // Hafif ışık hüzmesi
      const beam = c.createRadialGradient(W * 0.78, 0, 10, W * 0.65, gY * 0.7, W * 0.65);
      beam.addColorStop(0, 'rgba(229, 182, 100, 0.14)');
      beam.addColorStop(1, 'rgba(229, 182, 100, 0)');
      c.fillStyle = beam;
      c.fillRect(0, 0, W, H);

      // Derin yer katmanı
      const soil = c.createLinearGradient(0, gY, 0, H);
      soil.addColorStop(0, '#2B221A');
      soil.addColorStop(0.55, '#1B1410');
      soil.addColorStop(1, '#2D170E');
      c.fillStyle = soil;
      c.fillRect(0, gY, W, H - gY);

      // Jeolojik tabakalar (kıvrımlı tortul)
      const strataColors = ['#3B2E23', '#4E3C2D', '#2D241C', '#5C4430', '#38251C'];
      for (let i = 0; i < 5; i++) {
        const y0 = gY + (H - gY) * (0.10 + i * 0.16);
        c.beginPath();
        c.moveTo(0, y0);
        for (let x = 0; x <= W; x += 24) {
          const bend = mode === 1 ? Math.exp(-Math.pow((x - W * 0.5) / (W * 0.22), 2)) * (18 + i * 16) : Math.sin(x * 0.015 + i) * 5;
          c.lineTo(x, y0 + bend);
        }
        c.lineTo(W, H);
        c.lineTo(0, H);
        c.closePath();
        c.fillStyle = strataColors[i];
        c.globalAlpha = 0.58;
        c.fill();
        c.globalAlpha = 1;
      }

      if (mode === 0) {
        // Çadır + gömülü kazık
        const tx = W * 0.36;
        c.beginPath();
        c.moveTo(tx - W * 0.18, gY);
        c.lineTo(tx, gY - H * 0.22);
        c.lineTo(tx + W * 0.18, gY);
        c.closePath();
        const tg = c.createLinearGradient(tx - W * 0.16, gY - H * 0.2, tx + W * 0.16, gY);
        tg.addColorStop(0, '#DFD2BC');
        tg.addColorStop(1, '#9A8870');
        c.fillStyle = tg;
        c.fill();
        c.strokeStyle = 'rgba(229,182,100,0.45)';
        c.lineWidth = 1.5;
        c.stroke();

        // Kazık (üstte görünen + altta gömülü)
        const px = W * 0.68, pegTop = gY - H * 0.08, pegBot = gY + (H - gY) * 0.72;
        c.beginPath();
        c.moveTo(px - 7, pegTop);
        c.lineTo(px + 7, pegTop);
        c.lineTo(px + 4, pegBot - 16);
        c.lineTo(px, pegBot);
        c.lineTo(px - 4, pegBot - 16);
        c.closePath();
        const pg = c.createLinearGradient(px - 7, pegTop, px + 7, pegTop);
        pg.addColorStop(0, '#A67A4B');
        pg.addColorStop(0.5, '#E2B678');
        pg.addColorStop(1, '#6E4B28');
        c.fillStyle = pg;
        c.fill();

        // İp
        c.beginPath();
        c.moveTo(tx, gY - H * 0.21);
        c.quadraticCurveTo((tx + px) / 2, gY - H * 0.09, px, pegTop + 8);
        c.strokeStyle = '#E5B664';
        c.lineWidth = 2;
        c.stroke();

        pill(c, en ? 'Tent' : 'Çadır', tx, gY - H * 0.27);
        pill(c, en ? 'Peg' : 'Kazık', px, pegTop - 22);
        pill(c, en ? 'Buried part (~2/3)' : 'Gömülü kısım', px - 78, gY + (H - gY) * 0.44);
      } else if (mode === 1) {
        // Everest + derin izostatik kök
        const mx = W * 0.5, peakY = gY - H * 0.21, rootBot = gY + (H - gY) * 0.80;
        const mg = c.createLinearGradient(mx, peakY, mx, rootBot);
        mg.addColorStop(0, '#F5F7FA');
        mg.addColorStop(0.20, '#8A94A2');
        mg.addColorStop(0.32, '#5F5448');
        mg.addColorStop(0.85, '#B85A26');
        mg.addColorStop(1, '#F29D4B');
        c.beginPath();
        c.moveTo(mx - W * 0.23, gY);
        c.lineTo(mx - W * 0.07, peakY + H * 0.08);
        c.lineTo(mx, peakY);
        c.lineTo(mx + W * 0.08, peakY + H * 0.09);
        c.lineTo(mx + W * 0.23, gY);
        c.quadraticCurveTo(mx + W * 0.14, rootBot * 0.86, mx, rootBot);
        c.quadraticCurveTo(mx - W * 0.14, rootBot * 0.86, mx - W * 0.23, gY);
        c.closePath();
        c.fillStyle = mg;
        c.fill();

        // Kök parıltısı
        const glow = c.createRadialGradient(mx, rootBot - 16, 4, mx, rootBot - 16, W * 0.18);
        glow.addColorStop(0, 'rgba(242, 157, 75, 0.36)');
        glow.addColorStop(1, 'rgba(242, 157, 75, 0)');
        c.fillStyle = glow;
        c.fillRect(0, gY, W, H - gY);

        pill(c, en ? 'Everest ~9 km' : 'Everest (~9 km)', mx, peakY - 16);
        pill(c, en ? 'Deep Root (70–125 km)' : 'Derin kök (70–125 km)', mx, rootBot - 22, { border: 'rgba(242,157,75,0.72)' });
      } else {
        // Okyanus kabuğu (~5 km) vs Kıta/dağ kabuğu (~35-75 km)
        const seaY = gY + 18;
        c.fillStyle = 'rgba(32, 118, 158, 0.72)';
        c.fillRect(0, gY, W * 0.44, 24);
        c.fillStyle = '#3C4756';
        c.fillRect(0, gY + 24, W * 0.44, 28);
        c.beginPath();
        c.moveTo(W * 0.44, gY);
        c.lineTo(W * 0.62, gY - H * 0.18);
        c.lineTo(W * 0.78, gY - H * 0.10);
        c.lineTo(W, gY);
        c.lineTo(W, gY + (H - gY) * 0.68);
        c.lineTo(W * 0.44, gY + (H - gY) * 0.48);
        c.closePath();
        const cg = c.createLinearGradient(0, gY - H * 0.18, 0, gY + (H - gY) * 0.7);
        cg.addColorStop(0, '#D4DCE6');
        cg.addColorStop(0.32, '#6A5B4C');
        cg.addColorStop(1, '#3B281E');
        c.fillStyle = cg;
        c.fill();
        pill(c, en ? 'Oceanic crust (~5 km)' : 'Okyanus kabuğu (~5 km)', W * 0.22, seaY + 58);
        pill(c, en ? 'Mountain crust (35–75 km)' : 'Dağ altı kabuk (35–75 km)', W * 0.72, gY + (H - gY) * 0.42);
      }

      // Yüzey çizgisi
      c.save();
      c.setLineDash([6, 6]);
      c.strokeStyle = 'rgba(229, 182, 100, 0.62)';
      c.lineWidth = 1.25;
      c.beginPath(); c.moveTo(0, gY); c.lineTo(W, gY); c.stroke();
      c.restore();

      // Sürgüye bağlı derinlik tarama çizgisi
      const scanY = gY + dp * (H - gY - 12);
      c.save();
      c.strokeStyle = 'rgba(245, 210, 130, 0.88)';
      c.lineWidth = 1.5;
      c.beginPath(); c.moveTo(0, scanY); c.lineTo(W, scanY); c.stroke();
      c.fillStyle = 'rgba(229, 182, 100, 0.08)';
      c.fillRect(0, gY, W, Math.max(0, scanY - gY));
      c.restore();
    });
    slider.addEventListener('input', () => hq && hq.trigger());
    el.addEventListener('click', () => setTimeout(() => hq && hq.trigger(), 15));
  }

  // ---- 2. BERZAH (İki deniz & CTD sonda) ----
  function upgradeBerzah(el) {
    const fig = el.querySelector('.fig');
    const probe = el.querySelector('#probe');
    if (!fig || !probe) return;
    const hq = attachHqCanvas(fig, (c, W, H, t) => {
      const isStrait = el.querySelector('#bBogaz') && el.querySelector('#bBogaz').getAttribute('aria-pressed') === 'true';
      const px = (+probe.value || 38) / 100;
      const surf = H * 0.14, floor = H * 0.86;
      const en = isEn();

      // Sağ/alt tuzlu deniz (derin safir)
      const deepG = c.createLinearGradient(0, surf, 0, floor);
      deepG.addColorStop(0, '#0D456E');
      deepG.addColorStop(0.55, '#092B48');
      deepG.addColorStop(1, '#041526');
      c.fillStyle = deepG;
      c.fillRect(0, surf, W, floor - surf);

      // Sol/üst tatlı veya az tuzlu su (aydınlık turkuaz)
      const boundY = xNorm => isStrait
        ? surf + (floor - surf) * (0.44 + 0.07 * Math.sin(xNorm * 5.0 + t * 0.7))
        : surf + (floor - surf) * (xNorm < 0.28 ? 0.98 : Math.max(0.24, 0.98 - (xNorm - 0.28) * 1.18));

      c.beginPath();
      c.moveTo(0, surf);
      c.lineTo(W, surf);
      for (let i = 40; i >= 0; i--) {
        const u = i / 40;
        c.lineTo(u * W, boundY(u) + Math.sin(u * 12 + t * 1.5) * 4);
      }
      c.closePath();
      const topG = c.createLinearGradient(0, surf, W * 0.85, floor * 0.75);
      topG.addColorStop(0, 'rgba(66, 184, 170, 0.92)');
      topG.addColorStop(0.65, 'rgba(42, 148, 142, 0.76)');
      topG.addColorStop(1, 'rgba(32, 118, 138, 0.42)');
      c.fillStyle = topG;
      c.fill();

      // Haloklin parlak sınır çizgisi
      c.beginPath();
      for (let i = 0; i <= 60; i++) {
        const u = i / 60;
        const y = boundY(u) + Math.sin(u * 12 + t * 1.5) * 4;
        if (i === 0) c.moveTo(u * W, y); else c.lineTo(u * W, y);
      }
      c.strokeStyle = 'rgba(229, 200, 140, 0.85)';
      c.lineWidth = 2.4;
      c.setLineDash([7, 5]);
      c.stroke();
      c.setLineDash([]);

      // Işık hüzmeleri
      for (let i = 0; i < 6; i++) {
        const gx = W * (0.08 + i * 0.14);
        const rg = c.createLinearGradient(gx, surf, gx + 48, floor * 0.65);
        rg.addColorStop(0, 'rgba(220, 250, 246, 0.13)');
        rg.addColorStop(1, 'rgba(220, 250, 246, 0)');
        c.fillStyle = rg;
        c.beginPath();
        c.moveTo(gx, surf); c.lineTo(gx + 34, surf); c.lineTo(gx + 96, floor * 0.7); c.lineTo(gx + 22, floor * 0.7);
        c.closePath(); c.fill();
      }

      // Deniz tabanı / eşik
      c.beginPath();
      c.moveTo(0, floor);
      if (isStrait) {
        c.lineTo(W * 0.35, floor);
        c.quadraticCurveTo(W * 0.5, floor - 42, W * 0.65, floor);
        c.lineTo(W, floor);
      } else {
        c.lineTo(W * 0.25, floor - 14);
        c.quadraticCurveTo(W * 0.5, floor + 4, W, floor);
      }
      c.lineTo(W, H); c.lineTo(0, H); c.closePath();
      c.fillStyle = '#382B20';
      c.fill();

      // Dikey CTD sonda hattı
      const sx = Math.max(24, Math.min(W - 24, px * W));
      const sy = boundY(px);
      c.strokeStyle = 'rgba(245, 241, 234, 0.9)';
      c.lineWidth = 1.6;
      c.beginPath(); c.moveTo(sx, surf); c.lineTo(sx, floor); c.stroke();
      [surf + 10, sy, floor - 10].forEach((dy, k) => {
        c.beginPath(); c.arc(sx, dy, k === 1 ? 6 : 4.5, 0, 6.283);
        c.fillStyle = k === 1 ? '#E5B664' : '#F4F1EA';
        c.fill();
        c.strokeStyle = '#090B10'; c.lineWidth = 1.5; c.stroke();
      });

      pill(c, isStrait ? (en ? 'Atlantic outflow' : 'Atlantik · üst akıntı') : (en ? 'Fresh river water' : 'Tatlı nehir suyu'), W * 0.16, surf + 28, { align: 'left', border: 'rgba(94,200,184,0.6)' });
      pill(c, isStrait ? (en ? 'Mediterranean saline' : 'Akdeniz · tuzlu alt akıntı') : (en ? 'Salty sea water' : 'Tuzlu deniz suyu'), W * 0.84, floor - 28, { align: 'right', border: 'rgba(110,168,218,0.6)' });
      pill(c, en ? 'Halocline boundary' : 'Berzah · yoğunluk sınırı', W * 0.52, boundY(0.52), { border: 'rgba(229,182,100,0.75)' });
    });
    probe.addEventListener('input', () => hq && hq.trigger());
    el.addEventListener('click', () => setTimeout(() => hq && hq.trigger(), 15));
  }

  // ---- 3. EMBRİYO (5 evre — cam optik odak) ----
  function upgradeEmbriyo(el) {
    const fig = el.querySelector('.fig');
    if (!fig) return;
    const focus = [[0.14, 0.62, 2.2], [0.27, 0.54, 1.9], [0.55, 0.50, 1.85], [0.78, 0.45, 1.8], [0.78, 0.46, 1.65]];
    const img = document.createElement('img');
    img.className = 'mod-emb-img';
    img.src = (typeof KRESIM !== 'undefined' && KRESIM.embriyo) ? KRESIM.embriyo : `${kmRoot()}gorseller/konu/embriyo.webp`;
    img.alt = '';
    fig.classList.add('is-hq', 'mod-emb-wrap');
    fig.insertBefore(img, fig.firstChild);

    const update = () => {
      const i = activeSegIndex(el.querySelector('#es') || el);
      const [fx, fy, sc] = focus[Math.min(i, focus.length - 1)];
      img.style.transformOrigin = `${(fx * 100).toFixed(1)}% ${(fy * 100).toFixed(1)}%`;
      img.style.transform = `scale(${sc})`;
      img.style.filter = i === 3 ? 'contrast(1.14) saturate(0.85) brightness(1.06)' : 'contrast(1.05) brightness(1.02)';
    };
    update();
    el.addEventListener('click', () => setTimeout(update, 15));
  }

  // ---- 4. PETROL (5 evreli havza kesiti) ----
  function upgradePetrol(el) {
    const fig = el.querySelector('.fig');
    if (!fig) return;
    const hq = attachHqCanvas(fig, (c, W, H, t) => {
      const step = activeSegIndex(el.querySelector('#ps') || el);
      const en = isEn();
      const topY = H * 0.25;
      // Üst atmosfer
      const sky = c.createLinearGradient(0, 0, 0, topY);
      sky.addColorStop(0, '#090D14'); sky.addColorStop(1, '#1A2426');
      c.fillStyle = sky; c.fillRect(0, 0, W, topY);

      // Tabakalar
      const layers = ['#2F4028', '#3F3325', '#2E2620', '#1E1A18', '#151212'];
      for (let i = 0; i < 5; i++) {
        const y = topY + (H - topY) * (i / 5);
        c.beginPath(); c.moveTo(0, y);
        for (let x = 0; x <= W; x += 24) {
          const arch = step >= 3 ? -Math.exp(-Math.pow((x - W * 0.5) / (W * 0.26), 2)) * (i === 2 ? 28 : 16) : 0;
          c.lineTo(x, y + arch + Math.sin(x * 0.012 + i) * 3);
        }
        c.lineTo(W, H); c.lineTo(0, H); c.closePath();
        c.fillStyle = i === 0 && step >= 2 ? '#4D3D2B' : layers[i];
        c.fill();
      }

      if (step === 0) {
        // Organik yeşil havza + su
        c.fillStyle = 'rgba(54, 134, 130, 0.55)';
        c.fillRect(W * 0.12, topY - 4, W * 0.76, 20);
        for (let i = 0; i < 24; i++) {
          const x = W * (0.14 + (i * 0.031) % 0.72), y = topY + 6 + Math.sin(t * 1.4 + i) * 4;
          c.beginPath(); c.arc(x, y, 2.5 + (i % 3), 0, 6.283);
          c.fillStyle = 'rgba(130, 210, 145, 0.85)'; c.fill();
        }
        pill(c, en ? 'Algae & organic matter' : 'Alg ve organik madde', W * 0.5, topY + 46);
      } else if (step <= 2) {
        // Çürüme ve sıkışma
        for (let i = 0; i < 28; i++) {
          const x = W * (0.16 + ((i * 73) % 100) * 0.0068);
          const y = H * (step === 1 ? 0.52 : 0.64) + Math.sin(i * 1.7 + t) * 5;
          c.beginPath(); c.arc(x, y, 3.2, 0, 6.283);
          c.fillStyle = step === 1 ? 'rgba(155, 132, 82, 0.75)' : 'rgba(229, 178, 92, 0.72)';
          c.fill();
        }
        pill(c, step === 1 ? (en ? 'Decay & lipid remains' : 'Milyonlarca yıllık çürüme') : (en ? 'Pressure & shale formation' : 'Basınç altında kayaç ve petrol'), W * 0.5, H * 0.42);
      } else {
        // Göç ve antiklinal rezervuar
        const rx = W * 0.5, ry = H * 0.54;
        // Geçirimsiz kapak kayaç
        c.beginPath();
        c.moveTo(W * 0.2, ry + 32);
        c.quadraticCurveTo(rx, ry - 48, W * 0.8, ry + 32);
        c.strokeStyle = 'rgba(218, 206, 184, 0.55)';
        c.lineWidth = 7; c.stroke();

        // Petrol havuzu
        c.beginPath();
        c.moveTo(W * 0.28, ry + 26);
        c.quadraticCurveTo(rx, ry - 32, W * 0.72, ry + 26);
        c.closePath();
        const og = c.createLinearGradient(0, ry - 26, 0, ry + 28);
        og.addColorStop(0, '#E5B25C');
        og.addColorStop(0.28, '#2C1B0E');
        og.addColorStop(1, '#050404');
        c.fillStyle = og; c.fill();

        // Göç eden damlalar
        if (step === 3) {
          for (let i = 0; i < 12; i++) {
            const p = ((t * 0.28 + i * 0.17) % 1);
            const dx = W * (0.25 + (i % 6) * 0.1);
            const dy = H * 0.88 - p * (H * 0.36);
            c.beginPath(); c.arc(dx, dy, 3.6, 0, 6.283);
            c.fillStyle = 'rgba(229, 178, 92, 0.85)'; c.fill();
          }
        }
        pill(c, en ? 'Impermeable cap rock' : 'Geçirimsiz kapak kayaç', rx, ry - 48);
        pill(c, en ? 'Crude oil reservoir' : 'Petrol rezervi', rx, ry + 48, { border: 'rgba(229,182,100,0.8)' });
      }
    });
    el.addEventListener('click', () => setTimeout(() => hq && hq.trigger(), 15));
  }

  // ---- 5. RÜZGÂR (Polen & bulut tohumlama rüzgâr tüneli) ----
  function upgradeRuzgar(el) {
    const fig = el.querySelector('.fig');
    if (!fig) return;
    const hq = attachHqCanvas(fig, (c, W, H, t) => {
      const tab = activeSegIndex(el);
      const en = isEn();
      // Akış çizgileri
      for (let i = 0; i < 7; i++) {
        const y0 = H * (0.18 + i * 0.11);
        c.beginPath();
        for (let x = 0; x <= W; x += 20) {
          const y = y0 + Math.sin(x * 0.012 - t * 1.8 + i) * 12;
          if (x === 0) c.moveTo(x, y); else c.lineTo(x, y);
        }
        c.strokeStyle = tab === 0 ? 'rgba(229, 182, 100, 0.24)' : 'rgba(138, 194, 232, 0.24)';
        c.lineWidth = 1.4;
        c.stroke();
      }
      // Polen veya su zerrecikleri
      const count = 38;
      for (let i = 0; i < count; i++) {
        const u = ((t * (0.16 + (i % 5) * 0.03) + i * 0.07) % 1);
        const x = u * W;
        const y = H * (0.16 + ((i * 29) % 70) * 0.01) + Math.sin(x * 0.015 - t * 2 + i) * 10;
        const r = tab === 0 ? 2.4 + (i % 3) * 1.1 : 3.2 + (i % 4) * 1.2;
        c.beginPath(); c.arc(x, y, r, 0, 6.283);
        c.fillStyle = tab === 0 ? 'rgba(244, 200, 110, 0.85)' : 'rgba(170, 224, 248, 0.78)';
        c.fill();
      }
      pill(c, tab === 0 ? (en ? 'Pollen-bearing wind' : 'Polen taşıyan aşılayıcı rüzgâr') : (en ? 'Cloud condensation nuclei' : 'Su damlacığı çekirdekleri'), W * 0.5, H * 0.14);
      pill(c, tab === 0 ? (en ? 'Donor blossom' : 'Erkek çiçek') : (en ? 'Micro-droplet' : 'Yoğunlaşma çekirdeği'), W * 0.2, H * 0.82);
      pill(c, tab === 0 ? (en ? 'Pollination target' : 'Dişi çiçek / tozlaşma') : (en ? 'Raincloud formation' : 'Yağmur bulutu'), W * 0.8, H * 0.82);
    });
    el.addEventListener('click', () => setTimeout(() => hq && hq.trigger(), 15));
  }

  // ---- 6. BULUT (Kümülonimbus kesiti) ----
  function upgradeBulut(el) {
    const fig = el.querySelector('.fig');
    if (!fig) return;
    const hq = attachHqCanvas(fig, (c, W, H, t) => {
      const en = isEn();
      const step = activeSegIndex(el);
      const seaY = H * 0.84;
      c.fillStyle = '#0B243B'; c.fillRect(0, seaY, W, H - seaY);
      // Hacimli fırtına bulutu
      const cx = W * 0.5;
      const puffs = [[0, -68, 92], [-72, -32, 68], [76, -26, 70], [-42, 16, 62], [44, 18, 60], [-108, -72, 54], [112, -70, 56]];
      puffs.forEach(([ox, oy, r]) => {
        const pg = c.createRadialGradient(cx + ox - 12, H * 0.44 + oy - 12, 8, cx + ox, H * 0.44 + oy, r);
        pg.addColorStop(0, 'rgba(225, 232, 240, 0.88)');
        pg.addColorStop(0.65, 'rgba(84, 98, 118, 0.82)');
        pg.addColorStop(1, 'rgba(28, 36, 52, 0)');
        c.fillStyle = pg;
        c.beginPath(); c.arc(cx + ox, H * 0.44 + oy, r, 0, 6.283); c.fill();
      });
      // Yağmur / dolu
      for (let i = 0; i < 24; i++) {
        const rx = cx - 96 + ((i * 19) % 192);
        const ry = H * 0.58 + ((t * 95 + i * 29) % (seaY - H * 0.56));
        c.strokeStyle = 'rgba(170, 214, 242, 0.58)'; c.lineWidth = 1.4;
        c.beginPath(); c.moveTo(rx, ry); c.lineTo(rx - 4, ry + 14); c.stroke();
      }
      // Sıcak şimşek parıltısı
      const flash = Math.pow(Math.max(0, Math.sin(t * 2.2)), 14);
      if (flash > 0.1 || step >= 2) {
        c.strokeStyle = `rgba(248, 214, 128, ${Math.max(0.42, flash)})`;
        c.lineWidth = 2.4;
        c.beginPath();
        c.moveTo(cx, H * 0.48); c.lineTo(cx - 18, H * 0.58); c.lineTo(cx + 12, H * 0.65); c.lineTo(cx - 8, H * 0.78);
        c.stroke();
      }
      pill(c, en ? 'Cumulonimbus anvil' : 'Yığılmış kümülonimbus', cx, H * 0.14);
      pill(c, en ? 'Rain & hail column' : 'Yağmur ve dolu sütunu', cx, seaY + 22);
    });
    el.addEventListener('click', () => setTimeout(() => hq && hq.trigger(), 15));
  }

  // ---- 7. YERALTI SULARI ----
  function upgradeYeralti(el) {
    const fig = el.querySelector('.fig');
    if (!fig) return;
    const hq = attachHqCanvas(fig, (c, W, H, t) => {
      const en = isEn();
      const tab = activeSegIndex(el);
      const gY = H * 0.42;
      // Kireçtaşı dağ ve vadi
      c.beginPath(); c.moveTo(0, gY + 18); c.lineTo(W * 0.34, gY + 18);
      c.lineTo(W * 0.60, gY - H * 0.24); c.lineTo(W * 0.85, gY - H * 0.08); c.lineTo(W, gY + 6);
      c.lineTo(W, H); c.lineTo(0, H); c.closePath();
      const rock = c.createLinearGradient(0, gY - H * 0.2, 0, H);
      rock.addColorStop(0, '#968B78'); rock.addColorStop(0.35, '#594E40'); rock.addColorStop(1, '#26201A');
      c.fillStyle = rock; c.fill();
      // Okyanus
      c.fillStyle = 'rgba(20, 96, 138, 0.85)';
      c.fillRect(0, gY + 14, W * 0.34, H * 0.24);
      // Akifer katmanı
      c.beginPath();
      c.moveTo(W * 0.32, H * 0.64);
      c.quadraticCurveTo(W * 0.62, H * 0.56, W * 0.94, H * 0.72);
      c.strokeStyle = 'rgba(84, 210, 218, 0.85)';
      c.lineWidth = 14; c.lineCap = 'round'; c.stroke();
      // Yağmur damlaları (Palissy & Zümer 21)
      if (tab >= 2) {
        for (let i = 0; i < 16; i++) {
          const rx = W * (0.48 + (i * 0.025));
          const ry = (t * 80 + i * 24) % (gY + 10);
          c.strokeStyle = 'rgba(146, 218, 244, 0.68)'; c.lineWidth = 1.6;
          c.beginPath(); c.moveTo(rx, ry); c.lineTo(rx - 3, ry + 12); c.stroke();
        }
      }
      pill(c, en ? 'Ocean' : 'Okyanus', W * 0.16, gY + 34);
      pill(c, en ? 'Subterranean aquifer' : 'Yeraltı akiferi / kaynak', W * 0.64, H * 0.65, { border: 'rgba(84,210,218,0.7)' });
    });
    el.addEventListener('click', () => setTimeout(() => hq && hq.trigger(), 15));
  }

  // ---- 8. ACI (Deri histolojisi & sinir uçları) ----
  function upgradeAci(el) {
    const fig = el.querySelector('.fig');
    if (!fig) return;
    const hq = attachHqCanvas(fig, (c, W, H, t) => {
      const en = isEn();
      // Epidermis, Dermis, Subkütan
      const bands = [
        [0, H * 0.24, '#2A221B', en ? 'Epidermis' : 'Üst katman (epidermis)'],
        [H * 0.24, H * 0.50, '#1B1615', en ? 'Dermis & nociceptors' : 'Orta katman & sinir uçları'],
        [H * 0.74, H * 0.26, '#141112', en ? 'Subcutaneous' : 'Alt katman']
      ];
      bands.forEach(([y, h, col, label]) => {
        c.fillStyle = col; c.fillRect(0, y, W, h);
        c.strokeStyle = 'rgba(229,182,100,0.22)'; c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke();
        pill(c, label, W * 0.88, y + h / 2, { align: 'right', fs: 11 });
      });
      // Altın sinir uçları
      for (let i = 0; i < 6; i++) {
        const bx = W * (0.12 + i * 0.11);
        const pulse = 0.55 + 0.45 * Math.sin(t * 2.4 + i);
        c.strokeStyle = `rgba(229, 182, 100, ${pulse})`;
        c.lineWidth = 2;
        c.beginPath();
        c.moveTo(bx, H * 0.92);
        c.quadraticCurveTo(bx + (i % 2 ? 18 : -18), H * 0.58, bx, H * 0.26);
        c.stroke();
        c.beginPath(); c.arc(bx, H * 0.26, 4.5, 0, 6.283);
        c.fillStyle = '#F5C978'; c.fill();
      }
    });
    el.addEventListener('click', () => setTimeout(() => hq && hq.trigger(), 15));
  }

  // ---- 9. SUDAN (Hücre sitoplazması) ----
  function upgradeSudan(el) {
    const fig = el.querySelector('.fig');
    if (!fig) return;
    attachHqCanvas(fig, (c, W, H, t) => {
      const en = isEn();
      const cx = W * 0.5, cy = H * 0.5, R = Math.min(W, H) * 0.34;
      const g = c.createRadialGradient(cx - R * 0.2, cy - R * 0.2, R * 0.1, cx, cy, R);
      g.addColorStop(0, 'rgba(94, 214, 206, 0.72)');
      g.addColorStop(0.7, 'rgba(26, 114, 134, 0.55)');
      g.addColorStop(1, 'rgba(12, 46, 66, 0.85)');
      c.beginPath(); c.arc(cx, cy, R, 0, 6.283); c.fillStyle = g; c.fill();
      c.strokeStyle = 'rgba(229, 198, 128, 0.72)'; c.lineWidth = 2; c.stroke();
      // Çekirdek
      c.beginPath(); c.arc(cx + Math.sin(t * 0.8) * 5, cy + Math.cos(t * 0.6) * 4, R * 0.28, 0, 6.283);
      c.fillStyle = 'rgba(244, 200, 118, 0.45)'; c.fill();
      c.strokeStyle = 'rgba(244, 200, 118, 0.85)'; c.lineWidth = 1.5; c.stroke();
      pill(c, en ? 'Water 60–80% (source)' : '%60–80 su (kaynağa göre)', cx, H * 0.14);
      pill(c, en ? 'Nucleus' : 'Çekirdek', cx, cy);
    });
  }

  // ---- 10. GÜL (Kozmik gül bulutsusu) ----
  function upgradeGul(el) {
    const fig = el.querySelector('.fig');
    if (!fig) return;
    attachHqCanvas(fig, (c, W, H, t) => {
      const cx = W * 0.5, cy = H * 0.5, R = Math.min(W, H) * 0.36;
      for (let k = 0; k < 3; k++) {
        const rr = R * (0.45 + k * 0.28) * (1 + 0.04 * Math.sin(t * 1.1 + k));
        const g = c.createRadialGradient(cx, cy, rr * 0.1, cx, cy, rr);
        g.addColorStop(0, k === 0 ? 'rgba(255, 224, 178, 0.9)' : 'rgba(214, 72, 68, 0.38)');
        g.addColorStop(0.55, k === 0 ? 'rgba(218, 92, 66, 0.62)' : 'rgba(138, 36, 46, 0.22)');
        g.addColorStop(1, 'rgba(0,0,0,0)');
        c.fillStyle = g;
        c.beginPath(); c.arc(cx, cy, rr, 0, 6.283); c.fill();
      }
      c.beginPath(); c.arc(cx, cy, 4.5, 0, 6.283); c.fillStyle = '#FFF7E8'; c.fill();
    });
  }

  // ---- 11. KEVSER (Altın soy ağacı — yüksek kontrast) ----
  function upgradeKevser(el) {
    const fig = el.querySelector('.fig');
    if (!fig) return;
    attachHqCanvas(fig, (c, W, H, t) => {
      const en = isEn();
      // Sol: kesik dal
      c.strokeStyle = 'rgba(200, 140, 110, 0.65)';
      c.lineWidth = 3;
      c.beginPath(); c.moveTo(W * 0.26, H * 0.84); c.lineTo(W * 0.26, H * 0.42); c.stroke();
      c.beginPath(); c.moveTo(W * 0.21, H * 0.39); c.lineTo(W * 0.31, H * 0.45); c.strokeStyle = '#E08264'; c.lineWidth = 2.5; c.stroke();
      pill(c, en ? 'Cut off (ebter)' : 'Soyu kesik (ebter)', W * 0.26, H * 0.22, { border: 'rgba(224,130,100,0.75)' });

      // Sağ: bereketli altın dallar & ışık
      const rx = W * 0.72, baseY = H * 0.84;
      const drawBranch = (x, y, ang, len, depth) => {
        if (!depth) return;
        const nx = x + Math.cos(ang) * len, ny = y + Math.sin(ang) * len;
        c.strokeStyle = `rgba(229, 182, 100, ${0.4 + depth * 0.14})`;
        c.lineWidth = depth * 0.9;
        c.beginPath(); c.moveTo(x, y); c.lineTo(nx, ny); c.stroke();
        drawBranch(nx, ny, ang - 0.42, len * 0.72, depth - 1);
        drawBranch(nx, ny, ang + 0.42, len * 0.72, depth - 1);
      };
      drawBranch(rx, baseY, -Math.PI / 2, H * 0.26, 4);
      pill(c, en ? 'Kevser · abundance' : 'Kevser · bolluk ve hayır', rx, H * 0.22, { border: 'rgba(229,182,100,0.85)' });
    });
  }

  // ---- 12. UYKU (Ses perdesi & sirkadiyen dalga) ----
  function upgradeUyku(el) {
    const fig = el.querySelector('.fig');
    if (!fig) return;
    attachHqCanvas(fig, (c, W, H, t) => {
      const en = isEn();
      // Dış ses dalgaları soldan sağa, altın perdeden geçince sönümlenir
      const gateX = W * 0.56;
      for (let k = 0; k < 2; k++) {
        c.beginPath();
        for (let x = 0; x <= W; x += 6) {
          const damp = x > gateX ? Math.exp(-(x - gateX) * 0.025) : 1;
          const y = H * 0.5 + Math.sin(x * 0.045 - t * 3.0 + k * 1.4) * (34 * damp);
          if (x === 0) c.moveTo(x, y); else c.lineTo(x, y);
        }
        c.strokeStyle = k === 0 ? 'rgba(229, 182, 100, 0.85)' : 'rgba(130, 188, 224, 0.5)';
        c.lineWidth = 2; c.stroke();
      }
      c.strokeStyle = 'rgba(229, 182, 100, 0.65)';
      c.setLineDash([5, 5]);
      c.beginPath(); c.moveTo(gateX, 18); c.lineTo(gateX, H - 18); c.stroke();
      c.setLineDash([]);
      pill(c, en ? 'External sound' : 'Dış ses', W * 0.22, H * 0.16);
      pill(c, en ? 'Acoustic veil' : 'İşitme perdesi', gateX, H * 0.16, { border: 'rgba(229,182,100,0.85)' });
      pill(c, en ? 'Deep rest' : 'Derin sükûnet', W * 0.82, H * 0.16);
    });
  }

  const UPGRADERS = {
    'dag-kazik': upgradeDagKazik,
    'berzah': upgradeBerzah,
    'embriyo': upgradeEmbriyo,
    'petrol': upgradePetrol,
    'ruzgar': upgradeRuzgar,
    'bulut': upgradeBulut,
    'yeralti': upgradeYeralti,
    'aci': upgradeAci,
    'sudan': upgradeSudan,
    'gul': upgradeGul,
    'kevser': upgradeKevser,
    'uyku': upgradeUyku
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
