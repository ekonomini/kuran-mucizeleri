/* ================= KAT 8 · ANİKONİK HİKÂYE ANLATIMLI MADALYONLAR (TEBBET & KEVSER) =================
   - Ana sayfa (/ ve /en/) Katman 8'deki #d-tebbet .lom ve #d-kevser .lom siyah boş kutularını
     60fps HiDPI anikonik hikâye anlatımlı müze sahnelerine dönüştürür.
   - Alt sayfalardaki (.kom[href*="tebbet"], .kom[href*="kevser"]) komşu durak kartlarına da
     84x84 (168x168 HiDPI) eşlenik görsel madalyon ekler.
   - Dini hassasiyet gereği sıfır insan figürü, yüz, el veya silüet.
   - SPA geçişleri için #app üzerinde MutationObserver, görünürlük için IntersectionObserver
     ve prefers-reduced-motion: reduce için yüksek ayrıntılı sabit kare desteği içerir. */

(function () {
  'use strict';

  var CANONICAL_STILL_TIME = 2.6;
  var TOPIC_RE = /(?:^|\/|#|-)((?:tebbet)|(?:kevser))(?:\/|$|\?|#)/i;

  function isReducedMotion() {
    return typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  function mkRng(seed) {
    var s = seed || 53;
    return function () {
      s = (s * 16807) % 2147483647;
      return s / 2147483647;
    };
  }

  function clamp(v, lo, hi) {
    return v < lo ? lo : (v > hi ? hi : v);
  }

  function mix(a, b, t) {
    return a + (b - a) * t;
  }

  function quadPt(x0, y0, cx, cy, x1, y1, t) {
    var inv = 1 - t;
    return [
      inv * inv * x0 + 2 * inv * t * cx + t * t * x1,
      inv * inv * y0 + 2 * inv * t * cy + t * t * y1
    ];
  }

  function quadTan(x0, y0, cx, cy, x1, y1, t) {
    var dx = 2 * (1 - t) * (cx - x0) + 2 * t * (x1 - cx);
    var dy = 2 * (1 - t) * (cy - y0) + 2 * t * (y1 - cy);
    var len = Math.sqrt(dx * dx + dy * dy) || 1;
    return [dx / len, dy / len];
  }

  // Ön hesaplı deterministik parçacık tabloları (kare başına sıfır GC tahsisi)
  var TEBBET_EMBERS = (function () {
    var rnd = mkRng(111);
    var arr = [];
    for (var i = 0; i < 22; i++) {
      arr.push({
        x0: 0.16 + rnd() * 0.68,
        sp: 0.10 + rnd() * 0.13,
        ph: rnd(),
        swayA: 0.020 + rnd() * 0.036,
        swayF: 1.6 + rnd() * 2.2,
        r: 0.85 + rnd() * 1.35,
        warm: rnd()
      });
    }
    return arr;
  })();

  var KEVSER_STARS = (function () {
    var rnd = mkRng(108);
    var arr = [];
    for (var i = 0; i < 18; i++) {
      var sx = 0.08 + rnd() * 0.84;
      var sy = 0.07 + rnd() * 0.47;
      // Sol üst mühür çevresini temiz bırak
      if (sx < 0.35 && sy < 0.33) {
        sx = 0.38 + rnd() * 0.54;
      }
      arr.push({
        x: sx,
        y: sy,
        r: 0.55 + rnd() * 0.80,
        ph: rnd() * 6.283,
        sp: 1.0 + rnd() * 1.1
      });
    }
    return arr;
  })();

  var KEVSER_DROPS = (function () {
    var rnd = mkRng(308);
    var arr = [];
    for (var i = 0; i < 12; i++) {
      arr.push({
        ph: i / 12 + rnd() * 0.04,
        lane: (rnd() - 0.5) * 1.15,
        r: 0.8 + rnd() * 0.85,
        sp: 0.19 + rnd() * 0.07
      });
    }
    return arr;
  })();

  var KEVSER_POLLEN = (function () {
    var rnd = mkRng(508);
    var arr = [];
    for (var i = 0; i < 8; i++) {
      arr.push({
        x: 0.44 + rnd() * 0.44,
        y0: 0.48 + rnd() * 0.22,
        sp: 0.07 + rnd() * 0.06,
        ph: rnd(),
        r: 0.7 + rnd() * 0.65
      });
    }
    return arr;
  })();

  /* ---- Ortak Köşe Mushaf Mührü (8 köşeli Rub el-Hizb halka + Amiri Quran lafız) ---- */
  function drawCornerSeal(ctx, cx, cy, r, word, u) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, r * 1.04, 0, 6.2832);
    ctx.fillStyle = 'rgba(7, 8, 13, 0.52)';
    ctx.fill();

    // İki döndürülmüş kare ile zarif 8 köşeli tezhip çerçevesi
    var hs = r * 0.76;
    ctx.strokeStyle = 'rgba(229, 182, 100, 0.28)';
    ctx.lineWidth = Math.max(0.75, 0.9 * u);
    for (var rot = 0; rot < 2; rot++) {
      ctx.save();
      ctx.translate(cx, cy);
      if (rot === 1) ctx.rotate(Math.PI / 4);
      ctx.strokeRect(-hs, -hs, hs * 2, hs * 2);
      ctx.restore();
    }

    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.74, 0, 6.2832);
    ctx.strokeStyle = 'rgba(229, 182, 100, 0.18)';
    ctx.lineWidth = Math.max(0.65, 0.75 * u);
    ctx.stroke();

    var fs = Math.max(10, Math.round(14.5 * u));
    ctx.direction = 'rtl';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '400 ' + fs + 'px "Amiri Quran", Georgia, serif';
    ctx.fillStyle = 'rgba(246, 234, 206, 0.74)';
    ctx.fillText(word, cx, cy + 1.1 * u);
    ctx.restore();
  }

  /* ============================================================================
     1. TEBBET (111:1-5) — "Ebu Leheb'in iki eli" Anikonik Madalyon Sahnesi
     - Çatlayıp ikiye ayrılan bronz Haşimoğulları himaye kalkanı & dökülen dinarlar
     - Sağda ~10 yıllık açık imkân kapısının kapanışı & tükenen kum saati (~613-624)
     - Önde çözülüp kor kıvılcımlara ve küle dönüşen bükülmüş hurma lifi ip (mesed)
     - Altta kor mangal ufku, Safâ vadisi silüeti, yükselen kor ve soğuyan küller
     ============================================================================ */
  function traceShieldOutline(ctx, sw, sh) {
    ctx.beginPath();
    ctx.moveTo(0, -sh);
    ctx.bezierCurveTo(sw * 0.62, -sh * 0.96, sw * 0.98, -sh * 0.66, sw * 0.96, -sh * 0.20);
    ctx.bezierCurveTo(sw * 0.93, sh * 0.34, sw * 0.52, sh * 0.77, 0, sh);
    ctx.bezierCurveTo(-sw * 0.52, sh * 0.77, -sw * 0.93, sh * 0.34, -sw * 0.96, -sh * 0.20);
    ctx.bezierCurveTo(-sw * 0.98, -sh * 0.66, -sw * 0.62, -sh * 0.96, 0, -sh);
    ctx.closePath();
  }

  function drawTebbetMedallion(ctx, W, H, t, compact) {
    var S = Math.min(W, H);
    var u = S / 144;
    var pulse = 0.5 + 0.5 * Math.sin(t * 1.85);

    ctx.save();
    ctx.clearRect(0, 0, W, H);

    // 1. Koyu müze obsidyen zemin & kor ufuk ışıması
    var bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0.00, '#07080D');
    bg.addColorStop(0.46, '#110D0C');
    bg.addColorStop(0.80, '#1F110D');
    bg.addColorStop(1.00, '#0D0707');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    var brazierGlow = ctx.createRadialGradient(
      W * 0.48, H * 0.95, S * 0.03,
      W * 0.48, H * 0.92, S * 0.70
    );
    brazierGlow.addColorStop(0.00, 'rgba(217, 83, 56, ' + (0.28 + 0.07 * pulse).toFixed(3) + ')');
    brazierGlow.addColorStop(0.46, 'rgba(227, 142, 82, ' + (0.12 + 0.03 * pulse).toFixed(3) + ')');
    brazierGlow.addColorStop(1.00, 'rgba(12, 9, 9, 0)');
    ctx.fillStyle = brazierGlow;
    ctx.fillRect(0, 0, W, H);

    // Üst sol mühür (yalnız ana .lom madalyonunda)
    if (!compact) {
      drawCornerSeal(ctx, W * 0.205, H * 0.185, S * 0.122, 'تَبَّتْ', u);
    }

    // 2. Sağ arka odak: Kapanmış bronz kapı ve ~10 yıllık kum saati (~613 -> 624)
    var px = W * 0.785;
    var py = H * 0.365;
    var pw = W * 0.21;
    var ph = H * 0.36;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(px - pw * 0.5, py + ph * 0.5);
    ctx.lineTo(px - pw * 0.5, py - ph * 0.14);
    ctx.quadraticCurveTo(px - pw * 0.5, py - ph * 0.46, px, py - ph * 0.52);
    ctx.quadraticCurveTo(px + pw * 0.5, py - ph * 0.46, px + pw * 0.5, py - ph * 0.14);
    ctx.lineTo(px + pw * 0.5, py + ph * 0.5);
    ctx.closePath();
    ctx.fillStyle = 'rgba(11, 9, 10, 0.88)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(209, 160, 88, 0.46)';
    ctx.lineWidth = Math.max(0.9, 1.15 * u);
    ctx.stroke();

    // Kapı orta kanat çizgisi ve yatay sürgü mührü
    ctx.beginPath();
    ctx.moveTo(px, py - ph * 0.48);
    ctx.lineTo(px, py + ph * 0.5);
    ctx.strokeStyle = 'rgba(209, 160, 88, 0.25)';
    ctx.lineWidth = Math.max(0.7, 0.85 * u);
    ctx.stroke();

    var lockY = py + ph * 0.31;
    ctx.strokeStyle = '#B88444';
    ctx.lineWidth = Math.max(1.2, 1.8 * u);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(px - pw * 0.38, lockY);
    ctx.lineTo(px + pw * 0.38, lockY);
    ctx.stroke();

    // Bronz kapı içinde kum saati (tükenen 10 yıllık mühlet)
    var hx = px;
    var hy = py - ph * 0.03;
    var hw = pw * 0.48;
    var hh = ph * 0.48;
    ctx.strokeStyle = '#D9A85E';
    ctx.lineWidth = Math.max(0.95, 1.25 * u);
    ctx.beginPath();
    ctx.moveTo(hx - hw * 0.56, hy - hh * 0.5);
    ctx.lineTo(hx + hw * 0.56, hy - hh * 0.5);
    ctx.moveTo(hx - hw * 0.56, hy + hh * 0.5);
    ctx.lineTo(hx + hw * 0.56, hy + hh * 0.5);
    ctx.stroke();

    // Cam hazneler
    ctx.strokeStyle = 'rgba(244, 234, 212, 0.38)';
    ctx.lineWidth = Math.max(0.75, 0.9 * u);
    ctx.beginPath();
    ctx.moveTo(hx - hw * 0.46, hy - hh * 0.48);
    ctx.quadraticCurveTo(hx - hw * 0.42, hy - hh * 0.12, hx, hy);
    ctx.quadraticCurveTo(hx + hw * 0.42, hy - hh * 0.12, hx + hw * 0.46, hy - hh * 0.48);
    ctx.moveTo(hx - hw * 0.46, hy + hh * 0.48);
    ctx.quadraticCurveTo(hx - hw * 0.42, hy + hh * 0.12, hx, hy);
    ctx.quadraticCurveTo(hx + hw * 0.42, hy + hh * 0.12, hx + hw * 0.46, hy + hh * 0.48);
    ctx.stroke();

    // Alt haznede birikmiş altın kum & son kum ipi
    ctx.fillStyle = 'rgba(224, 172, 92, 0.78)';
    ctx.beginPath();
    ctx.moveTo(hx - hw * 0.40, hy + hh * 0.46);
    ctx.quadraticCurveTo(hx, hy + hh * 0.16, hx + hw * 0.40, hy + hh * 0.46);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = 'rgba(235, 188, 108, ' + (0.30 + 0.25 * Math.sin(t * 4.2)).toFixed(3) + ')';
    ctx.lineWidth = Math.max(0.65, 0.8 * u);
    ctx.beginPath();
    ctx.moveTo(hx, hy - hh * 0.03);
    ctx.lineTo(hx, hy + hh * 0.26);
    ctx.stroke();
    ctx.restore();

    // 3. Orta-sol ana odak: Çatlamış bronz Haşimoğulları himaye kalkanı & dökülen dinarlar
    var sx = W * (compact ? 0.39 : 0.425);
    var sy = H * (compact ? 0.44 : 0.455);
    var sw = W * 0.185;
    var sh = H * 0.215;
    var crackNodes = [
      [0, -sh * 1.05],
      [-sw * 0.14, -sh * 0.64],
      [sw * 0.11, -sh * 0.28],
      [-sw * 0.16, sh * 0.08],
      [sw * 0.12, sh * 0.44],
      [-sw * 0.07, sh * 0.76],
      [0, sh * 1.05]
    ];
    var breath = 0.5 + 0.5 * Math.sin(t * 1.35);
    var gap = (2.6 + 1.35 * breath) * u;
    var tilt = 0.042 + 0.020 * breath;

    // Çatlak arasından sızan kor parıltısı
    var seamGlow = ctx.createRadialGradient(sx, sy, sw * 0.04, sx, sy, sw * 0.92);
    seamGlow.addColorStop(0.0, 'rgba(227, 114, 58, ' + (0.42 + 0.12 * pulse).toFixed(3) + ')');
    seamGlow.addColorStop(0.55, 'rgba(217, 83, 56, 0.12)');
    seamGlow.addColorStop(1.0, 'rgba(217, 83, 56, 0)');
    ctx.fillStyle = seamGlow;
    ctx.beginPath();
    ctx.arc(sx, sy, sw * 0.95, 0, 6.2832);
    ctx.fill();

    // Kalkanın sol ve sağ kırık yarıları
    for (var side = -1; side <= 1; side += 2) {
      ctx.save();
      ctx.translate(sx + side * gap * 0.5, sy + (side > 0 ? 0.8 * u : -0.4 * u));
      ctx.rotate(side * tilt);

      // Kırık hattına göre yarı düzlem kırpması (clip)
      ctx.beginPath();
      var farX = side * sw * 1.6;
      ctx.moveTo(crackNodes[0][0], crackNodes[0][1]);
      for (var ci = 1; ci < crackNodes.length; ci++) {
        ctx.lineTo(crackNodes[ci][0], crackNodes[ci][1]);
      }
      ctx.lineTo(farX, sh * 1.3);
      ctx.lineTo(farX, -sh * 1.3);
      ctx.closePath();
      ctx.clip();

      // Metalik antik bronz gövde
      traceShieldOutline(ctx, sw, sh);
      var bronzeGrad = ctx.createLinearGradient(-sw, -sh, sw, sh);
      bronzeGrad.addColorStop(0.00, '#DFB26A');
      bronzeGrad.addColorStop(0.42, '#9A6833');
      bronzeGrad.addColorStop(0.82, '#533316');
      bronzeGrad.addColorStop(1.00, '#2F1B0B');
      ctx.fillStyle = bronzeGrad;
      ctx.fill();

      // İç kabartma halka ve geometrik nervürler
      ctx.strokeStyle = 'rgba(255, 238, 202, 0.25)';
      ctx.lineWidth = Math.max(0.7, 0.85 * u);
      ctx.beginPath();
      ctx.arc(0, -sh * 0.06, sw * 0.54, 0, 6.2832);
      ctx.stroke();

      for (var ri = 0; ri < 8; ri++) {
        var ang = ri * (Math.PI / 4);
        ctx.beginPath();
        ctx.moveTo(Math.cos(ang) * sw * 0.16, -sh * 0.06 + Math.sin(ang) * sw * 0.16);
        ctx.lineTo(Math.cos(ang) * sw * 0.52, -sh * 0.06 + Math.sin(ang) * sw * 0.52);
        ctx.stroke();
      }

      // Dış altın pah (specular rim)
      traceShieldOutline(ctx, sw, sh);
      ctx.strokeStyle = '#E5B664';
      ctx.lineWidth = Math.max(1.0, 1.35 * u);
      ctx.stroke();

      // Kırık yüzey kor kenar çizgisi
      ctx.beginPath();
      ctx.moveTo(crackNodes[0][0], crackNodes[0][1]);
      for (var cj = 1; cj < crackNodes.length; cj++) {
        ctx.lineTo(crackNodes[cj][0], crackNodes[cj][1]);
      }
      ctx.strokeStyle = 'rgba(235, 132, 68, ' + (0.72 + 0.20 * pulse).toFixed(3) + ')';
      ctx.lineWidth = Math.max(0.95, 1.25 * u);
      ctx.stroke();

      ctx.restore();
    }

    // Kırık kalkandan aşağı dökülüp kararan dinarlar ("Malı ona fayda vermedi" - 111:2)
    for (var di = 0; di < 3; di++) {
      var fall = ((t * 0.24 + di * 0.33) % 1);
      var dx = sx + (di - 1) * 9.5 * u + Math.sin(fall * 5 + di) * 2.4 * u;
      var dy = sy + sh * 0.72 + fall * 24 * u;
      var coinAlpha = (1 - fall) * 0.82;
      var crx = (3.3 - fall * 0.7) * u;
      var cry = crx * (0.42 + 0.38 * Math.abs(Math.cos(t * 2.1 + di * 1.4)));
      ctx.save();
      ctx.translate(dx, dy);
      ctx.rotate(di * 0.6 + fall * 1.4);
      ctx.beginPath();
      ctx.ellipse(0, 0, Math.max(0.8, crx), Math.max(0.6, cry), 0, 0, 6.2832);
      ctx.fillStyle = fall < 0.55
        ? 'rgba(218, 170, 92, ' + coinAlpha.toFixed(3) + ')'
        : 'rgba(132, 112, 96, ' + coinAlpha.toFixed(3) + ')';
      ctx.fill();
      ctx.strokeStyle = 'rgba(245, 214, 148, ' + (coinAlpha * 0.75).toFixed(3) + ')';
      ctx.lineWidth = Math.max(0.6, 0.75 * u);
      ctx.stroke();
      ctx.restore();
    }

    // 4. Ön plan diyagonal motif: Bükülmüş hurma lifi ip (hablun min mesed - 111:5) ve korlaşan saçaklar
    var rx0 = W * 0.10, ry0 = H * 0.77;
    var rcx = W * 0.45, rcy = H * 0.67;
    var rx1 = W * 0.60, ry1 = H * 0.58;
    var strandCols = ['#6E471F', '#A8743D', '#DFAF6B'];
    var steps = 26;

    for (var st = 0; st < 3; st++) {
      ctx.beginPath();
      for (var si = 0; si <= steps; si++) {
        var su = si / steps;
        var base = quadPt(rx0, ry0, rcx, rcy, rx1, ry1, su);
        var tan = quadTan(rx0, ry0, rcx, rcy, rx1, ry1, su);
        var nx = -tan[1], ny = tan[0];
        var wave = Math.sin(su * 21 + st * 2.094 - t * 1.1) * 2.15 * u;
        var pxS = base[0] + nx * wave;
        var pyS = base[1] + ny * wave;
        if (si === 0) ctx.moveTo(pxS, pyS);
        else ctx.lineTo(pxS, pyS);
      }
      ctx.strokeStyle = strandCols[st];
      ctx.lineWidth = Math.max(1.15, (2.05 - st * 0.25) * u);
      ctx.lineCap = 'round';
      ctx.stroke();
    }

    // Sağ uçta (rx1, ry1) 5 ince saçak telin çözülüp kor kıvılcımlara dönüşmesi
    var endTan = quadTan(rx0, ry0, rcx, rcy, rx1, ry1, 1);
    var endNx = -endTan[1], endNy = endTan[0];
    var frayLen = W * 0.27;
    for (var fi = -2; fi <= 2; fi++) {
      var spread = fi * 0.29;
      var flutter = Math.sin(t * 2.5 + fi * 1.37) * 2.6 * u;
      var fx1 = rx1 + endTan[0] * frayLen * 0.52 + endNx * (spread * 12 * u);
      var fy1 = ry1 + endTan[1] * frayLen * 0.52 + endNy * (spread * 12 * u) - 2.5 * u;
      var fx2 = rx1 + endTan[0] * frayLen + endNx * (spread * 24 * u + flutter);
      var fy2 = ry1 + endTan[1] * frayLen + endNy * (spread * 24 * u) - Math.abs(fi) * 2.2 * u - 5.5 * u + flutter * 0.6;

      var fGrad = ctx.createLinearGradient(rx1, ry1, fx2, fy2);
      fGrad.addColorStop(0.00, '#B57E43');
      fGrad.addColorStop(0.48, '#542A18');
      fGrad.addColorStop(0.84, '#E05A34');
      fGrad.addColorStop(1.00, '#FFB268');

      ctx.beginPath();
      ctx.moveTo(rx1, ry1);
      ctx.quadraticCurveTo(fx1, fy1, fx2, fy2);
      ctx.strokeStyle = fGrad;
      ctx.lineWidth = Math.max(0.8, (1.28 - Math.abs(fi) * 0.12) * u);
      ctx.lineCap = 'round';
      ctx.stroke();

      // Saçak ucunda canlı kor noktası
      var sparkA = 0.55 + 0.42 * Math.sin(t * 3.4 + fi * 1.9);
      ctx.beginPath();
      ctx.arc(fx2, fy2, Math.max(0.9, 1.35 * u), 0, 6.2832);
      ctx.fillStyle = 'rgba(255, 182, 108, ' + sparkA.toFixed(3) + ')';
      ctx.fill();
    }

    // 5. Alt brazier alev dilleri & Mekke vadisi kayalık ufuk çizgisi (nâran zâte leheb - 111:3)
    for (var fl = 0; fl < 5; fl++) {
      var flX = W * (0.18 + fl * 0.16);
      var flSway = Math.sin(t * 2.3 + fl * 1.45) * 4.5 * u;
      var flH = (16 + (fl % 3) * 5 + Math.sin(t * 3.1 + fl) * 3.2) * u;
      var flG = ctx.createLinearGradient(flX, H * 0.94, flX, H * 0.94 - flH);
      flG.addColorStop(0.0, 'rgba(217, 83, 56, 0.34)');
      flG.addColorStop(0.6, 'rgba(227, 142, 82, 0.16)');
      flG.addColorStop(1.0, 'rgba(227, 142, 82, 0)');
      ctx.fillStyle = flG;
      ctx.beginPath();
      ctx.moveTo(flX - 10 * u, H * 0.95);
      ctx.quadraticCurveTo(flX - 3 * u + flSway * 0.5, H * 0.94 - flH * 0.7, flX + flSway, H * 0.94 - flH);
      ctx.quadraticCurveTo(flX + 4 * u + flSway * 0.4, H * 0.94 - flH * 0.65, flX + 10 * u, H * 0.95);
      ctx.closePath();
      ctx.fill();
    }

    // Vadi sırtı silüeti
    ctx.beginPath();
    ctx.moveTo(0, H);
    ctx.lineTo(0, H * 0.88);
    ctx.quadraticCurveTo(W * 0.22, H * 0.83, W * 0.44, H * 0.89);
    ctx.quadraticCurveTo(W * 0.70, H * 0.93, W, H * 0.85);
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fillStyle = '#090708';
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(0, H * 0.88);
    ctx.quadraticCurveTo(W * 0.22, H * 0.83, W * 0.44, H * 0.89);
    ctx.quadraticCurveTo(W * 0.70, H * 0.93, W, H * 0.85);
    ctx.strokeStyle = 'rgba(227, 126, 72, 0.28)';
    ctx.lineWidth = Math.max(0.8, 1.0 * u);
    ctx.stroke();

    // 6. Yükselen kor kıvılcımlar -> üst yarıda soğuyan mat küller
    for (var ei = 0; ei < TEBBET_EMBERS.length; ei++) {
      var em = TEBBET_EMBERS[ei];
      var age = (t * em.sp + em.ph) % 1;
      var ey = H * (0.94 - age * 0.78);
      var ex = W * (em.x0 + Math.sin(age * 6.2 + ei) * em.swayA);
      var er = em.r * u * (1 - age * 0.35);
      ctx.beginPath();
      ctx.arc(ex, ey, Math.max(0.55, er), 0, 6.2832);
      if (age < 0.46) {
        var ea = (0.35 + 0.55 * (1 - age / 0.46));
        ctx.fillStyle = em.warm > 0.45
          ? 'rgba(244, 158, 76, ' + ea.toFixed(3) + ')'
          : 'rgba(219, 88, 56, ' + ea.toFixed(3) + ')';
      } else {
        var ashU = (age - 0.46) / 0.54;
        var aa = (1 - ashU) * 0.36;
        ctx.fillStyle = 'rgba(158, 150, 142, ' + aa.toFixed(3) + ')';
      }
      ctx.fill();
    }

    ctx.restore();
  }

  /* ============================================================================
     2. KEVSER (108:1-3) — "Soyu kesik kim?" Anikonik Madalyon Sahnesi
     - Sol altta kurak kayalıkta köksüz, budanmış kuru kütük ve kopuk dal ("ebter")
     - Ufuk pınarından doğup öne doğru genişleyen altın-turkuaz Kevser ırmağı
     - Irmaktan beslenen canlı altın kökler ve rüzgârda salınan çok dallı ışık ağacı
     - Dalların ucunda yıldız gibi nefes alan 26 altın tomurcuk/kandil (nesil & ümmet)
     ============================================================================ */
  function riverCenterX(W, s) {
    // s=0 ufuk pınarı (0.50*W) -> s=1 ön kıyı (0.66*W) zarif S kıvrımı
    return W * (0.50 - 0.055 * Math.sin(s * Math.PI * 1.15) + 0.16 * Math.pow(s, 1.25));
  }

  function riverHalfW(W, s) {
    return W * (0.018 + 0.165 * Math.pow(s, 1.48));
  }

  function drawKevserMedallion(ctx, W, H, t, compact) {
    var S = Math.min(W, H);
    var u = S / 144;
    var horY = H * 0.67;

    ctx.save();
    ctx.clearRect(0, 0, W, H);

    // 1. Gece göğünden altın şafak ufkuna geçiş
    var sky = ctx.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0.00, '#060810');
    sky.addColorStop(0.42, '#0C1320');
    sky.addColorStop(0.66, '#1E1A14');
    sky.addColorStop(0.72, '#111014');
    sky.addColorStop(1.00, '#08090D');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, H);

    // Ufuk pınarı şafak halesi
    var dawn = ctx.createRadialGradient(
      W * 0.52, horY, S * 0.02,
      W * 0.54, horY, S * 0.54
    );
    var dPulse = 0.5 + 0.5 * Math.sin(t * 1.2);
    dawn.addColorStop(0.00, 'rgba(242, 202, 124, ' + (0.30 + 0.06 * dPulse).toFixed(3) + ')');
    dawn.addColorStop(0.48, 'rgba(229, 182, 100, 0.10)');
    dawn.addColorStop(1.00, 'rgba(10, 14, 22, 0)');
    ctx.fillStyle = dawn;
    ctx.fillRect(0, 0, W, H);

    // Gökyüzü yıldızları
    for (var si = 0; si < KEVSER_STARS.length; si++) {
      var st = KEVSER_STARS[si];
      var tw = 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(t * st.sp + st.ph));
      ctx.beginPath();
      ctx.arc(st.x * W, st.y * H, Math.max(0.45, st.r * u), 0, 6.2832);
      ctx.fillStyle = 'rgba(255, 244, 216, ' + (0.22 + 0.46 * tw).toFixed(3) + ')';
      ctx.fill();
    }

    // Üst sol mühür (yalnız ana .lom madalyonunda)
    if (!compact) {
      drawCornerSeal(ctx, W * 0.205, H * 0.185, S * 0.122, 'إِنَّا', u);
    }

    // Ufuk tepeleri: sol kurak sırt, sağ altın şafak kıyısı
    ctx.beginPath();
    ctx.moveTo(0, horY + 3 * u);
    ctx.quadraticCurveTo(W * 0.18, horY - 5 * u, W * 0.38, horY + 1.5 * u);
    ctx.quadraticCurveTo(W * 0.50, horY + 3.5 * u, W * 0.64, horY - 2 * u);
    ctx.quadraticCurveTo(W * 0.82, horY - 7 * u, W, horY - 1 * u);
    ctx.lineTo(W, H);
    ctx.lineTo(0, H);
    ctx.closePath();
    ctx.fillStyle = '#0A0B0F';
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(W * 0.44, horY + 2 * u);
    ctx.quadraticCurveTo(W * 0.72, horY - 6 * u, W, horY - 1 * u);
    ctx.strokeStyle = 'rgba(229, 182, 100, 0.26)';
    ctx.lineWidth = Math.max(0.75, 0.95 * u);
    ctx.stroke();

    // 2. Ufuktan öne akan Kevser pınarı ve ırmağı (108:1)
    var rSteps = 22;
    ctx.beginPath();
    for (var ri = 0; ri <= rSteps; ri++) {
      var rs = ri / rSteps;
      var rxL = riverCenterX(W, rs) - riverHalfW(W, rs);
      var ryL = mix(horY, H * 1.02, rs);
      if (ri === 0) ctx.moveTo(rxL, ryL);
      else ctx.lineTo(rxL, ryL);
    }
    for (var rj = rSteps; rj >= 0; rj--) {
      var rs2 = rj / rSteps;
      var rxR = riverCenterX(W, rs2) + riverHalfW(W, rs2);
      var ryR = mix(horY, H * 1.02, rs2);
      ctx.lineTo(rxR, ryR);
    }
    ctx.closePath();
    var rivGrad = ctx.createLinearGradient(W * 0.50, horY, W * 0.66, H);
    rivGrad.addColorStop(0.00, 'rgba(246, 216, 148, 0.58)');
    rivGrad.addColorStop(0.42, 'rgba(104, 199, 185, 0.36)');
    rivGrad.addColorStop(1.00, 'rgba(229, 182, 100, 0.28)');
    ctx.fillStyle = rivGrad;
    ctx.fill();

    // Kevser su kostikleri (altın + mineral turkuaz akış şeritleri)
    var lanes = [-0.66, -0.32, 0.0, 0.32, 0.66];
    for (var li = 0; li < lanes.length; li++) {
      ctx.beginPath();
      for (var si2 = 0; si2 <= rSteps; si2++) {
        var su = si2 / rSteps;
        var cxR = riverCenterX(W, su);
        var hwR = riverHalfW(W, su);
        var ripple = lanes[li] + 0.17 * Math.sin(su * 10.0 - t * 2.15 + li * 1.35);
        var lx = cxR + hwR * clamp(ripple, -0.92, 0.92);
        var ly = mix(horY, H * 1.02, su);
        if (si2 === 0) ctx.moveTo(lx, ly);
        else ctx.lineTo(lx, ly);
      }
      ctx.strokeStyle = (li % 2 === 0)
        ? 'rgba(246, 218, 152, 0.62)'
        : 'rgba(104, 199, 185, 0.46)';
      ctx.lineWidth = Math.max(0.75, (1.05 + (li === 2 ? 0.35 : 0)) * u);
      ctx.lineCap = 'round';
      ctx.stroke();
    }

    // Irmak üzerinde süzülen ışık damlacıkları
    for (var di = 0; di < KEVSER_DROPS.length; di++) {
      var dr = KEVSER_DROPS[di];
      var ds = (t * dr.sp + dr.ph) % 1;
      var dcx = riverCenterX(W, ds) + riverHalfW(W, ds) * dr.lane * 0.68;
      var dcy = mix(horY + 1 * u, H * 0.99, ds);
      var da = Math.sin(ds * Math.PI) * 0.78;
      ctx.beginPath();
      ctx.arc(dcx, dcy, Math.max(0.6, dr.r * u * (0.65 + ds * 0.55)), 0, 6.2832);
      ctx.fillStyle = 'rgba(255, 244, 214, ' + da.toFixed(3) + ')';
      ctx.fill();
    }

    // Ufuk pınarı ışık kemeri
    ctx.beginPath();
    ctx.arc(W * 0.50, horY, Math.max(1.8, 3.2 * u), Math.PI, 0);
    ctx.fillStyle = 'rgba(255, 242, 206, 0.82)';
    ctx.fill();

    // 3. Sol alt karşıtlık motifi: Kurak zeminde köksüz, kesik kuru kütük ("ebter" - 108:3)
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(0, H * 0.85);
    ctx.quadraticCurveTo(W * 0.19, H * 0.82, W * 0.35, H * 0.89);
    ctx.lineTo(W * 0.35, H);
    ctx.lineTo(0, H);
    ctx.closePath();
    ctx.fillStyle = '#120F10';
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(0, H * 0.85);
    ctx.quadraticCurveTo(W * 0.19, H * 0.82, W * 0.35, H * 0.89);
    ctx.strokeStyle = 'rgba(148, 136, 126, 0.24)';
    ctx.lineWidth = Math.max(0.75, 0.9 * u);
    ctx.stroke();

    // Kesik kuru gövde
    var stX = W * 0.195;
    var stBaseY = H * 0.855;
    var stTopY = H * 0.665;
    ctx.strokeStyle = '#735B4B';
    ctx.lineWidth = Math.max(1.7, 2.8 * u);
    ctx.lineCap = 'butt';
    ctx.beginPath();
    ctx.moveTo(stX + 1.2 * u, stBaseY);
    ctx.quadraticCurveTo(stX - 2.2 * u, (stBaseY + stTopY) * 0.5, stX - 0.8 * u, stTopY);
    ctx.stroke();

    // Kuru yan dal çıkıntısı
    ctx.lineWidth = Math.max(1.0, 1.45 * u);
    ctx.beginPath();
    ctx.moveTo(stX - 1.3 * u, H * 0.745);
    ctx.lineTo(W * 0.125, H * 0.705);
    ctx.stroke();

    // Yere düşmüş kopuk kuru dal parçası
    ctx.strokeStyle = '#655042';
    ctx.lineWidth = Math.max(0.95, 1.35 * u);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(W * 0.245, H * 0.865);
    ctx.lineTo(W * 0.325, H * 0.885);
    ctx.stroke();

    // Kuru kütükten savrulan soluk kül/toz zerreleri
    for (var ai = 0; ai < 4; ai++) {
      var du = ((t * 0.16 + ai * 0.25) % 1);
      var ax = stX - du * 14 * u;
      var ay = stTopY + (ai - 1.5) * 3.5 * u - du * 4 * u;
      ctx.beginPath();
      ctx.arc(ax, ay, Math.max(0.55, 0.85 * u), 0, 6.2832);
      ctx.fillStyle = 'rgba(155, 146, 138, ' + ((1 - du) * 0.34).toFixed(3) + ')';
      ctx.fill();
    }
    ctx.restore();

    // 4. Sağ/orta-sağ ana odak: Kevser ırmağından beslenen çok dallı altın ışık ağacı
    var tx = W * 0.685;
    var ty = H * 0.815;

    // Taç halesi
    var crownGlow = ctx.createRadialGradient(
      W * 0.65, H * 0.35, S * 0.03,
      W * 0.65, H * 0.35, S * 0.32
    );
    crownGlow.addColorStop(0.0, 'rgba(229, 182, 100, 0.17)');
    crownGlow.addColorStop(1.0, 'rgba(229, 182, 100, 0)');
    ctx.fillStyle = crownGlow;
    ctx.beginPath();
    ctx.arc(W * 0.65, H * 0.35, S * 0.32, 0, 6.2832);
    ctx.fill();

    // Irmağa uzanan canlı altın kök damarları
    var rootOffsets = [-15, -8, -1, 6, 13];
    for (var rti = 0; rti < rootOffsets.length; rti++) {
      var ro = rootOffsets[rti] * u;
      var rPulse = 0.36 + 0.22 * Math.sin(t * 1.9 + rti * 0.8);
      ctx.beginPath();
      ctx.moveTo(tx, ty);
      ctx.quadraticCurveTo(tx + ro * 0.45, ty + 6 * u, tx + ro, ty + (11 + (rti % 2) * 3.5) * u);
      ctx.strokeStyle = 'rgba(235, 188, 104, ' + rPulse.toFixed(3) + ')';
      ctx.lineWidth = Math.max(0.75, (1.35 - Math.abs(rti - 2) * 0.18) * u);
      ctx.lineCap = 'round';
      ctx.stroke();
    }

    // Rüzgârda yumuşakça salınan çok katmanlı altın ağaç ve yıldız tomurcuklar
    var buds = [];
    var sway0 = Math.sin(t * 1.15) * 1.6 * u;
    var trunkTopX = W * 0.665 + sway0;
    var trunkTopY = H * 0.545;

    // Ana gövde
    var trunkGrad = ctx.createLinearGradient(tx, ty, trunkTopX, H * 0.18);
    trunkGrad.addColorStop(0.00, '#B88134');
    trunkGrad.addColorStop(0.45, '#E5B664');
    trunkGrad.addColorStop(1.00, '#F7DF9E');

    ctx.strokeStyle = trunkGrad;
    ctx.lineCap = 'round';
    ctx.lineWidth = Math.max(2.0, 3.4 * u);
    ctx.beginPath();
    ctx.moveTo(tx, ty);
    ctx.quadraticCurveTo(tx - 3.5 * u + sway0 * 0.4, (ty + trunkTopY) * 0.5, trunkTopX, trunkTopY);
    ctx.stroke();

    // Deterministik, dengeli 3 ana kol -> 9 ikincil dal -> 18 uç filiz
    var mainAngles = [-2.22, -1.58, -0.94];
    var mainLens = [0.195 * S, 0.215 * S, 0.185 * S];

    for (var b1 = 0; b1 < 3; b1++) {
      var a1 = mainAngles[b1] + Math.sin(t * 1.15 + b1 * 0.9) * 0.032;
      var l1 = mainLens[b1];
      var x1 = trunkTopX + Math.cos(a1) * l1;
      var y1 = trunkTopY + Math.sin(a1) * l1;
      var cx1 = (trunkTopX + x1) * 0.5 + (b1 - 1) * 2.5 * u;
      var cy1 = (trunkTopY + y1) * 0.5 - 2.0 * u;

      ctx.lineWidth = Math.max(1.35, 2.25 * u);
      ctx.beginPath();
      ctx.moveTo(trunkTopX, trunkTopY);
      ctx.quadraticCurveTo(cx1, cy1, x1, y1);
      ctx.stroke();

      var subOffsets = [-0.46, 0.0, 0.46];
      for (var b2 = 0; b2 < 3; b2++) {
        var a2 = a1 + subOffsets[b2] + Math.sin(t * 1.35 + b1 * 1.3 + b2 * 0.8) * 0.044;
        var l2 = l1 * (b2 === 1 ? 0.74 : 0.68);
        var x2 = x1 + Math.cos(a2) * l2;
        var y2 = y1 + Math.sin(a2) * l2;

        ctx.lineWidth = Math.max(0.95, 1.45 * u);
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.quadraticCurveTo((x1 + x2) * 0.5, (y1 + y2) * 0.5 - 1.5 * u, x2, y2);
        ctx.stroke();
        buds.push([x2, y2, 0.85, b1 * 3 + b2]);

        for (var b3 = -1; b3 <= 1; b3 += 2) {
          var a3 = a2 + b3 * 0.36 + Math.sin(t * 1.55 + b1 + b2 + b3) * 0.052;
          var l3 = l2 * 0.64;
          var x3 = clamp(x2 + Math.cos(a3) * l3, W * 0.37, W * 0.94);
          var y3 = clamp(y2 + Math.sin(a3) * l3, H * 0.11, H * 0.62);

          ctx.lineWidth = Math.max(0.7, 0.92 * u);
          ctx.beginPath();
          ctx.moveTo(x2, y2);
          ctx.lineTo(x3, y3);
          ctx.stroke();
          buds.push([x3, y3, 1.0, b1 * 7 + b2 * 2 + (b3 > 0 ? 1 : 0)]);
        }
      }
    }

    // 5. Taç üzerindeki 27 yıldız-tomurcuk / kandil (sönmeyen bereket, nesil ve ümmet)
    for (var bi = 0; bi < buds.length; bi++) {
      var bd = buds[bi];
      var bx = bd[0], by = bd[1], bScale = bd[2], bSeed = bd[3];
      var bTw = 0.5 + 0.5 * Math.sin(t * 1.95 + bSeed * 0.93);
      var haloR = (2.8 + 1.4 * bTw) * bScale * u;
      var coreR = (1.15 + 0.55 * bTw) * bScale * u;

      ctx.beginPath();
      ctx.arc(bx, by, Math.max(1.2, haloR), 0, 6.2832);
      ctx.fillStyle = 'rgba(229, 182, 100, ' + ((0.18 + 0.18 * bTw) * bScale).toFixed(3) + ')';
      ctx.fill();

      ctx.beginPath();
      ctx.arc(bx, by, Math.max(0.7, coreR), 0, 6.2832);
      ctx.fillStyle = '#FFF5DC';
      ctx.fill();

      // En parlak dış tomurcuklarda zarif 4 uçlu yıldız ışıltısı
      if (!compact && bScale > 0.9 && (bi % 4 === 0) && bTw > 0.62) {
        var spR = (3.4 + 1.6 * bTw) * u;
        ctx.strokeStyle = 'rgba(255, 246, 220, ' + (0.35 * bTw).toFixed(3) + ')';
        ctx.lineWidth = Math.max(0.6, 0.75 * u);
        ctx.beginPath();
        ctx.moveTo(bx - spR, by);
        ctx.lineTo(bx + spR, by);
        ctx.moveTo(bx, by - spR);
        ctx.lineTo(bx, by + spR);
        ctx.stroke();
      }
    }

    // Taçtan göğe yükselen ince altın polen/bereket zerreleri
    for (var pi = 0; pi < KEVSER_POLLEN.length; pi++) {
      var pl = KEVSER_POLLEN[pi];
      var pAge = (t * pl.sp + pl.ph) % 1;
      var pyP = H * (pl.y0 - pAge * 0.34);
      var pxP = W * (pl.x + Math.sin(pAge * 5 + pi) * 0.025);
      var pa = Math.sin(pAge * Math.PI) * 0.46;
      ctx.beginPath();
      ctx.arc(pxP, pyP, Math.max(0.5, pl.r * u), 0, 6.2832);
      ctx.fillStyle = 'rgba(246, 222, 162, ' + pa.toFixed(3) + ')';
      ctx.fill();
    }

    ctx.restore();
  }

  /* ============================================================================
     3. SPA Yaşam Döngüsü, Boyutlandırma, Görünürlük ve Performans Yöneticisi
     ============================================================================ */
  var instances = [];
  var rafId = 0;
  var scanRaf = 0;
  var sharedIO = null;

  function detectTopic(el) {
    if (!el) return '';
    var id = el.id || '';
    if (id === 'd-tebbet') return 'tebbet';
    if (id === 'd-kevser') return 'kevser';
    var href = el.getAttribute('href') || '';
    var m = TOPIC_RE.exec(href);
    return m ? m[1].toLowerCase() : '';
  }

  function drawInst(inst, tSec) {
    if (!inst || !inst.ctx || !inst.w || !inst.h) return;
    if (inst.topic === 'tebbet') {
      drawTebbetMedallion(inst.ctx, inst.w, inst.h, tSec, inst.compact);
    } else if (inst.topic === 'kevser') {
      drawKevserMedallion(inst.ctx, inst.w, inst.h, tSec, inst.compact);
    }
  }

  function resizeInst(inst) {
    if (!inst || !inst.canvas.isConnected) return;
    var host = inst.host;
    var rect = host.getBoundingClientRect();
    var defSize = inst.compact ? 84 : 144;
    var w = Math.round(host.clientWidth || rect.width || defSize);
    var h = Math.round(host.clientHeight || rect.height || defSize);
    if (w < 16) w = defSize;
    if (h < 16) h = defSize;
    var dpr = Math.min(2, Math.max(1, window.devicePixelRatio || 1));
    var bw = Math.max(1, Math.round(w * dpr));
    var bh = Math.max(1, Math.round(h * dpr));
    if (inst.canvas.width !== bw || inst.canvas.height !== bh || inst.w !== w || inst.h !== h) {
      inst.w = w;
      inst.h = h;
      inst.dpr = dpr;
      inst.canvas.width = bw;
      inst.canvas.height = bh;
      inst.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    var tNow = isReducedMotion() ? CANONICAL_STILL_TIME : (performance.now() * 0.001);
    drawInst(inst, tNow);
  }

  function tick(now) {
    rafId = 0;
    if (isReducedMotion() || document.hidden) return;
    var tSec = now * 0.001;
    var anyActive = false;
    for (var i = instances.length - 1; i >= 0; i--) {
      var inst = instances[i];
      if (!inst.canvas.isConnected) {
        destroyInst(inst);
        continue;
      }
      if (inst.visible) {
        anyActive = true;
        drawInst(inst, tSec);
      }
    }
    if (anyActive) {
      rafId = requestAnimationFrame(tick);
    }
  }

  function ensureLoop() {
    if (rafId || isReducedMotion() || document.hidden) return;
    var hasVis = false;
    for (var i = 0; i < instances.length; i++) {
      if (instances[i].visible && instances[i].canvas.isConnected) {
        hasVis = true;
        break;
      }
    }
    if (hasVis) {
      rafId = requestAnimationFrame(tick);
    }
  }

  function ensureIO() {
    var IO = window.IntersectionObserver;
    if (sharedIO || typeof IO === 'undefined') return;
    sharedIO = new IO(function (entries) {
      for (var i = 0; i < entries.length; i++) {
        var en = entries[i];
        var inst = en.target.__kat8Inst;
        if (inst) {
          inst.visible = en.isIntersecting;
        }
      }
      ensureLoop();
    }, { rootMargin: '120px 0px', threshold: 0.01 });
  }

  function destroyInst(inst) {
    if (!inst) return;
    if (inst.ro) {
      try { inst.ro.disconnect(); } catch (e) {}
      inst.ro = null;
    }
    if (sharedIO && inst.canvas) {
      try { sharedIO.unobserve(inst.canvas); } catch (e) {}
    }
    var idx = instances.indexOf ? instances.indexOf(inst) : -1;
    if (idx >= 0) {
      instances.splice(idx, 1);
    } else {
      for (var k = instances.length - 1; k >= 0; k--) {
        if (instances[k] === inst) instances.splice(k, 1);
      }
    }
  }

  function pruneDisconnected() {
    for (var i = instances.length - 1; i >= 0; i--) {
      if (!instances[i].canvas.isConnected) {
        destroyInst(instances[i]);
      }
    }
  }

  function mountInst(topic, canvas, host, compact) {
    var ctx = canvas.getContext('2d');
    if (!ctx) return;
    var inst = {
      topic: topic,
      canvas: canvas,
      ctx: ctx,
      host: host,
      compact: !!compact,
      w: 0,
      h: 0,
      dpr: 1,
      visible: typeof window.IntersectionObserver === 'undefined',
      ro: null
    };
    canvas.__kat8Inst = inst;
    instances.push(inst);

    // İlk kareyi anında çiz (scroll ya da ekran görüntüsü anında sıfır siyah kutu)
    resizeInst(inst);

    var RO = window.ResizeObserver;
    if (typeof RO !== 'undefined') {
      inst.ro = new RO(function () {
        resizeInst(inst);
      });
      inst.ro.observe(host);
    }

    ensureIO();
    if (sharedIO) {
      sharedIO.observe(canvas);
    }
    ensureLoop();
  }

  function scanAndMount() {
    pruneDisconnected();
    var root = document.getElementById('app') || document.body;
    if (!root) return;

    // 1. Ana iniş sayfasındaki .dur .lom madalyonları (#d-tebbet, #d-kevser)
    var durs = root.querySelectorAll('#d-tebbet, #d-kevser, .dur[href*="tebbet"], .dur[href*="kevser"]');
    for (var i = 0; i < durs.length; i++) {
      var dur = durs[i];
      var topic = detectTopic(dur);
      var lom = dur.querySelector('.lom');
      if (!topic || !lom) continue;
      if (lom.querySelector('img') || lom.querySelector('.kat8-lom-cv')) continue;

      lom.classList.add('is-kat8-sacred');
      var cv = document.createElement('canvas');
      cv.className = 'kat8-lom-cv';
      cv.setAttribute('aria-hidden', 'true');
      lom.appendChild(cv);
      mountInst(topic, cv, lom, false);
    }

    // 2. Alt sayfalardaki komşu durak (.kom) kartları
    var koms = root.querySelectorAll('.kom[href*="tebbet"], .kom[href*="kevser"]');
    for (var j = 0; j < koms.length; j++) {
      var kom = koms[j];
      var kTopic = detectTopic(kom);
      if (!kTopic) continue;
      if (kom.querySelector('img') || kom.querySelector('.kat8-kom-cv')) continue;

      var kcv = document.createElement('canvas');
      kcv.className = 'kat8-kom-cv';
      kcv.setAttribute('aria-hidden', 'true');
      kom.insertBefore(kcv, kom.firstChild);
      mountInst(kTopic, kcv, kcv, true);
    }
  }

  function scheduleScan() {
    if (scanRaf) return;
    scanRaf = requestAnimationFrame(function () {
      scanRaf = 0;
      scanAndMount();
    });
  }

  function isOwnCanvasNode(node) {
    return node && node.nodeType === 1 && (
      node.classList.contains('kat8-lom-cv') ||
      node.classList.contains('kat8-kom-cv')
    );
  }

  function init() {
    scanAndMount();
    scheduleScan();

    var app = document.getElementById('app');
    var MO = window.MutationObserver;
    if (app && typeof MO !== 'undefined') {
      var mo = new MO(function (mutations) {
        var relevant = false;
        for (var i = 0; i < mutations.length; i++) {
          var m = mutations[i];
          var k;
          for (k = 0; k < m.addedNodes.length; k++) {
            if (!isOwnCanvasNode(m.addedNodes[k])) { relevant = true; break; }
          }
          if (relevant) break;
          for (k = 0; k < m.removedNodes.length; k++) {
            if (!isOwnCanvasNode(m.removedNodes[k])) { relevant = true; break; }
          }
          if (relevant) break;
        }
        if (relevant) scheduleScan();
      });
      mo.observe(app, { childList: true, subtree: true });
    }

    document.addEventListener('visibilitychange', function () {
      if (document.hidden) {
        if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
      } else {
        ensureLoop();
      }
    });

    if (typeof window.matchMedia === 'function') {
      var mq = window.matchMedia('(prefers-reduced-motion: reduce)');
      var onMotionChange = function () {
        if (isReducedMotion()) {
          if (rafId) {
            cancelAnimationFrame(rafId);
            rafId = 0;
          }
          for (var mi = 0; mi < instances.length; mi++) {
            drawInst(instances[mi], CANONICAL_STILL_TIME);
          }
        } else {
          ensureLoop();
        }
      };
      if (typeof mq.addEventListener === 'function') {
        mq.addEventListener('change', onMotionChange);
      }
    }

    // Amiri Quran yazı tipi yüklendiğinde tüm mühürleri keskin olarak yeniden çiz
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(function () {
        var tNow = isReducedMotion() ? CANONICAL_STILL_TIME : (performance.now() * 0.001);
        for (var fi = 0; fi < instances.length; fi++) {
          if (instances[fi].canvas.isConnected) drawInst(instances[fi], tNow);
        }
      });
    }
  }

  window.KM_KAT8_MADALYON = {
    mount: scanAndMount,
    drawTebbet: drawTebbetMedallion,
    drawKevser: drawKevserMedallion
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();
