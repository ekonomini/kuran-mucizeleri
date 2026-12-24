/* ================= 6 · GÖKTEN YERE — SİNEMATİK İNİŞ & CANLI ALTIMETRE =================
   Tekil ana deneyim: Her katmanın arkasında tam boy yapışkan (sticky) fotogerçekçi
   çevre sahnesi (kat-0..8.webp), katmana özel 60fps atmosfer parçacıkları (#yolAtmos),
   altın iz üzerinde kayan ışık küresi (#izOrb) ve buzlu cam durak kartları.
   Sıfır boş arka plan, sıfır clip-art; tüm metin ve bağlantılar birebir korunur. */

const KAT_GECE = [
  { ad:'Temeller', irtifa:'ÖLÇÜ & USÛL', ids:['giris','korunmusluk','meydan-okuma','sayisal'],
    r:{ bg:'#0E0F12', pn:'#16171C', p2:'#202229', ink:'#F4F1EA', so:'#C9C5BC', fa:'#8F8A82', ac:'#E0B262', on:'#181206', vz:'#241F15' } },
  { ad:'Uzay', irtifa:'+13.8 MRY IY', ids:['genisleme','ayrilma','zaman','gul','pulsar','yorunge','yuvarlak','uclar'],
    r:{ bg:'#060810', pn:'#0E121E', p2:'#161C2E', ink:'#F2F3F8', so:'#BDC3D6', fa:'#838BA3', ac:'#E4B664', on:'#191100', vz:'#1E1B14' } },
  { ad:'Atmosfer', irtifa:'+100 KM', ids:['tavan','geri-donduren','direksiz','yukselme','bulut','ruzgar'],
    r:{ bg:'#09111C', pn:'#101B2B', p2:'#18283E', ink:'#F2F6FA', so:'#C0CFE3', fa:'#8296B0', ac:'#DFB86C', on:'#181204', vz:'#162436' } },
  { ad:'Dağlar', irtifa:'+8.848 M', ids:['dag-hareket','dag-kazik'],
    r:{ bg:'#0E1115', pn:'#161B21', p2:'#20262E', ink:'#F3F1EC', so:'#C7C4BC', fa:'#8C8981', ac:'#DDA562', on:'#1A1105', vz:'#241E17' } },
  { ad:'Canlılar', irtifa:'0 M · BİYOSFER', ids:['ari','orumcek','ciftler'],
    r:{ bg:'#0A100D', pn:'#121B16', p2:'#1B2821', ink:'#F2F1EB', so:'#C4C9C0', fa:'#858E83', ac:'#D8AF5E', on:'#171305', vz:'#1D2418' } },
  { ad:'İnsan', irtifa:'MİKRO EVREN', ids:['meni','embriyo','parmak-izi','uyku','on-lob','aci'],
    r:{ bg:'#0F0D0C', pn:'#191614', p2:'#231F1C', ink:'#F5F1EA', so:'#CEC7BD', fa:'#90887E', ac:'#DC9E5F', on:'#1A1006', vz:'#281F18' } },
  { ad:'Deniz', irtifa:'-200 M', ids:['berzah','sudan','dalga'],
    r:{ bg:'#061118', pn:'#0C1C26', p2:'#132937', ink:'#EEF5F7', so:'#B7CBD3', fa:'#7A94A0', ac:'#72CBBD', on:'#041B17', vz:'#102A2C' } },
  { ad:'Yerin altı', irtifa:'-6.371 KM', ids:['yeralti','petrol','demir'],
    r:{ bg:'#120D0B', pn:'#1C1511', p2:'#281E19', ink:'#F6F0E8', so:'#D1C4B8', fa:'#948578', ac:'#E38E52', on:'#1D0E04', vz:'#2E1E15' } },
  { ad:'Tarih ve gaybden haberler', irtifa:'ZAMAN & MUSHAF', ids:['rum','tebbet','kevser','hiyeroglif','firavun','irem'],
    r:{ bg:'#100E0C', pn:'#1A1613', p2:'#25201B', ink:'#F5F0E6', so:'#CEC5B6', fa:'#928878', ac:'#E0B262', on:'#191204', vz:'#282016' } }
];
const PARSOMEN_R = { bg:'#F4EFE6', pn:'#ECE5D8', p2:'#E2D9C8', ink:'#191613', so:'#534B42', fa:'#786E62', ac:'#9E5A22', on:'#FAF6F0', vz:'#E9DEC9' };
const KAT = KAT_GECE;
const YOL = KAT.flatMap((k, q) => k.ids.map(id => ({ k, q, s: S.sections.find(s => s.id === id) })));
const yer = id => YOL.findIndex(y => y.s.id === id);
const acikMi = () => document.documentElement.dataset.palet === 'parsomen';
const azH = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const kmRoot = () => window.KM_ROOT || './';
let donus = null, aktifKat = KAT[0];

const boya = k => {
  aktifKat = k;
  const d = document.documentElement;
  const r = acikMi() ? PARSOMEN_R : k.r;
  const m = { bg:'bg', panel:'pn', panel2:'p2', ink:'ink', soft:'so', faint:'fa', gold:'ac', green:'ac', sea:'ac', onacc:'on', vz:'vz' };
  for (const a in m) d.style.setProperty('--' + a, r[m[a]]);
};

$('tema').addEventListener('click', () => {
  setTimeout(() => {
    boya(aktifKat);
    const KE = [...document.querySelectorAll('.kat')];
    if (KE.length) KE.forEach((e, j) => cizim(e, j));
  }, 0);
});

/* ---- Sabit Viewport Atmosfer Parçacıkları (katman değiştikçe evrilir) ---- */
function initAtmos(cv, getKatIdx) {
  if (!cv || azH()) return;
  const ctx = cv.getContext('2d');
  if (!ctx) return;
  const PAL = [
    ['229,182,100', 0.25, -0.004, 0.004],  // 0 Temeller: altın toz
    ['244,236,214', 0.34, -0.001, 0.002],  // 1 Uzay: yıldız tozu
    ['202,226,248', 0.22,  0.002, 0.012],  // 2 Atmosfer: yüksek sis/sirrus
    ['236,242,248', 0.28,  0.010, 0.005],  // 3 Dağlar: kar & serin sis
    ['236,198,108', 0.32, -0.006, 0.008],  // 4 Canlılar: altın polen
    ['244,218,176', 0.24, -0.003, 0.003],  // 5 İnsan: sıcak hücresel bokeh
    ['136,226,214', 0.30, -0.010, 0.004],  // 6 Deniz: su altı kabarcık & ışık
    ['242,148,78',  0.34, -0.014, 0.005],  // 7 Yerin altı: yükselen kor
    ['229,188,118', 0.28, -0.003, 0.008],  // 8 Tarih: gün ışığı arşiv tozu
  ];
  let W = 0, H = 0, raf = 0, alive = true, lastT = 0;
  let seed = 73;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const pts = Array.from({ length: 38 }, () => ({
    x: rnd(), y: rnd(), r: 0.9 + rnd() * 2.4,
    sp: 0.6 + rnd() * 0.9, ph: rnd() * 6.28, a: 0.35 + rnd() * 0.65
  }));
  const resize = () => {
    const dpr = Math.min(1.5, devicePixelRatio || 1);
    W = innerWidth; H = innerHeight;
    cv.width = Math.max(1, Math.floor(W * dpr));
    cv.height = Math.max(1, Math.floor(H * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();
  const draw = now => {
    raf = 0;
    if (!alive || !cv.isConnected) return;
    if (document.hidden) { raf = requestAnimationFrame(draw); return; }
    const dt = Math.min(0.05, Math.max(0.008, lastT ? (now - lastT) * 0.001 : 0.016));
    lastT = now;
    const t = now * 0.001;
    const q = Math.max(0, Math.min(PAL.length - 1, getKatIdx()));
    const [rgb, baseA, vy, vx] = PAL[q];
    const light = acikMi();
    ctx.clearRect(0, 0, W, H);
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i];
      p.y += vy * p.sp * dt * 8;
      p.x += (vx + Math.sin(t * 0.6 + p.ph) * 0.004) * p.sp * dt * 8;
      if (p.y < -0.04) p.y = 1.04;
      if (p.y > 1.04) p.y = -0.04;
      if (p.x < -0.04) p.x = 1.04;
      if (p.x > 1.04) p.x = -0.04;
      const tw = 0.6 + 0.4 * Math.sin(t * 1.5 + p.ph);
      const alpha = (light ? baseA * 0.35 : baseA) * p.a * tw;
      ctx.beginPath();
      ctx.arc(p.x * W, p.y * H, q === 5 ? p.r * 2.2 : p.r, 0, 6.283);
      ctx.fillStyle = light ? `rgba(158,90,34,${alpha.toFixed(3)})` : `rgba(${rgb},${alpha.toFixed(3)})`;
      ctx.fill();
    }
    raf = requestAnimationFrame(draw);
  };
  addEventListener('resize', resize);
  raf = requestAnimationFrame(draw);
  cleanup.push(() => {
    alive = false;
    if (raf) cancelAnimationFrame(raf);
    removeEventListener('resize', resize);
  });
}

/* ---- Bilimsel & Sinematik Katman Çizgileri (fotoğraf üstünde ince katman) ---- */
const cizim = (() => {
  const rs = s => () => (s = s * 16807 % 2147483647) / 2147483647;
  const f = x => x.toFixed(1);
  const dalga = (W, y, a, R, n = 10) => {
    let d = `M-20 ${f(y)}`;
    const st = (W + 40) / n;
    for (let i = 0; i < n; i++) {
      const x = -20 + i * st;
      d += `Q${f(x + st / 2)} ${f(y + (R() - 0.5) * a * 2)} ${f(x + st)} ${f(y + (R() - 0.5) * a * 0.6)}`;
    }
    return d;
  };
  const CZ = [
    // 0: Temeller — Usturlap konsantrik yayları
    (W, H, R, c, ac) => {
      const cx = W * 0.5, cy = H * 0.42, rmax = Math.max(W, H) * 0.56;
      let o = '';
      [0.20, 0.34, 0.50, 0.68].forEach((k, i) => {
        o += `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(rmax * k)}" fill="none" stroke="${c.line}" stroke-width="1" stroke-opacity="${f(0.11 - i * 0.018)}"${i === 2 ? ' stroke-dasharray="4 10"' : ''}/>`;
      });
      return o;
    },
    // 1: Uzay — Eliptik yörünge yayları
    (W, H, R, c) => {
      let o = '';
      for (let i = 0; i < 4; i++) {
        o += `<ellipse cx="${f(W * 0.5)}" cy="${f(H * 0.5)}" rx="${f(W * (0.30 + i * 0.14))}" ry="${f(H * (0.14 + i * 0.10))}" transform="rotate(${-14 + i * 5} ${f(W * 0.5)} ${f(H * 0.5)})" fill="none" stroke="${c.line}" stroke-opacity="${f(0.08 - i * 0.01)}"/>`;
      }
      return o;
    },
    // 2: Atmosfer — Gezegen ufuk eğrisi
    (W, H, R, c, ac) => {
      const r = Math.max(W * 1.45, 1300);
      return [0, 58, 132].map((dy, i) =>
        `<circle cx="${f(W / 2)}" cy="${f(r + H * 0.42 + dy)}" r="${f(r)}" fill="none" stroke="${i === 0 ? ac : '#88BEEA'}" stroke-width="${[1.6, 1, 1][i]}" stroke-opacity="${[0.26, 0.14, 0.08][i]}"/>`
      ).join('');
    },
    // 3: Dağlar — İnce topoğrafik izohips kontur çizgileri
    (W, H, R, c) => {
      let o = '';
      for (let i = 0; i < 8; i++) {
        o += `<path d="${dalga(W, H * (0.14 + i * 0.11), 24 + (i % 3) * 10, R, 8)}" fill="none" stroke="${c.line}" stroke-width="${i % 3 === 0 ? 1.2 : 0.8}" stroke-opacity="${i % 3 === 0 ? 0.14 : 0.07}"/>`;
      }
      return o;
    },
    // 4: Canlılar — Phyllotaxis altın açı noktaları
    (W, H, R, c) => {
      let o = '';
      const cx = W * 0.5, cy = H * 0.5, sc = Math.min(W * 0.42, H * 0.42);
      for (let i = 1; i < 110; i++) {
        const a = i * 2.3999632, r = Math.sqrt(i / 110) * sc;
        o += `<circle cx="${f(cx + Math.cos(a) * r)}" cy="${f(cy + Math.sin(a) * r)}" r="${f(1.2 + (i % 2) * 0.5)}" fill="${c.line}" opacity="${f(0.06 + (1 - i / 110) * 0.11)}"/>`;
      }
      return o;
    },
    // 5: İnsan — Dingin zarif yatay ritim çizgileri
    (W, H, R, c) => {
      let o = '';
      for (let i = 0; i < 6; i++) {
        o += `<path d="${dalga(W, H * (0.18 + i * 0.13), 14, R, 6)}" fill="none" stroke="${c.line}" stroke-opacity="0.08"/>`;
      }
      return o;
    },
    // 6: Deniz — Batimetri çizgileri
    (W, H, R, c, ac) => {
      let o = '';
      for (let i = 0; i < 8; i++) {
        o += `<path d="${dalga(W, H * (0.16 + i * 0.10), 16 + i * 1.4, R, 7)}" fill="none" stroke="${ac}" stroke-opacity="${f(0.14 - i * 0.01)}" stroke-width="${i === 3 ? 1.5 : 0.9}"/>`;
      }
      return o;
    },
    // 7: Yerin altı — Jeolojik katman çizgileri
    (W, H, R, c, ac) => {
      let o = '';
      for (let i = 0; i < 8; i++) {
        o += `<path d="${dalga(W, H * (0.14 + i * 0.10), 18, R, 9)}" fill="none" stroke="${i > 5 ? ac : c.line}" stroke-opacity="${i > 5 ? 0.18 : 0.08}"/>`;
      }
      return o;
    },
    // 8: Tarih ve gaybden haberler — İnce Mushaf kılavuz ızgarası
    (W, H, R, c) => {
      let o = '';
      const step = 110;
      for (let x = step; x < W; x += step) o += `<line x1="${x}" y1="0" x2="${x}" y2="${H}" stroke="${c.line}" stroke-opacity="0.05"/>`;
      for (let y = step; y < H; y += step) o += `<line x1="0" y1="${y}" x2="${W}" y2="${y}" stroke="${c.line}" stroke-opacity="0.05"/>`;
      return o;
    }
  ];
  return (el, q) => {
    const svg = el.querySelector('svg.mz');
    if (!svg) return;
    const sahne = el.querySelector('.kat-sahne') || el;
    const W = sahne.clientWidth || innerWidth, H = sahne.clientHeight || innerHeight;
    if (!W || !H) return;
    const pal = acikMi() ? PARSOMEN_R : KAT[q].r;
    const c = acikMi() ? { line: '#191613' } : { line: '#F4F1EA' };
    svg.setAttribute('width', W);
    svg.setAttribute('height', H);
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    svg.innerHTML = CZ[q](W, H, rs(97 + q * 31), c, pal.ac);
  };
})();

const KATLAR = KAT.map(k => ({ ad: k.ad, konular: k.ids.map(id => S.sections.find(s => s.id === id)) }));
const listeKur6 = () => O.listeKur(KATLAR);
document.querySelector('.ust .ad').addEventListener('click', () => { donus = null; });

home = function () {
  navMark('m');
  document.body.className = 'yolda';
  boya(KAT[0]);
  const root = kmRoot();
  let n = 0;
  const durak = id => {
    const s = S.sections.find(x => x.id === id), r = KRESIM[id], y = n++ % 2;
    return `<a class="dur ${y ? 'sag' : 'sol'}" id="d-${id}" href="${yol(id)}"><span class="lom">${r ? `<img src="${r}" alt="" width="288" height="288" loading="lazy">` : `<span class="lom-y" lang="ar">${esc(S.ayet[s.hero[0]].ar.split(' ')[0])}</span>`}</span><span class="dur-y"><small>${esc(refOf(s.hero))}</small><b>${esc(s.baslik)}</b><span>${esc(s.kisa)}</span></span></a>`;
  };
  const olcu = ['Teoriye dayanmama', 'Metinde açık atıf', 'Metinlerin karşılaştırılması'].map(b => S.olculer.find(o => o.baslik === b));
  const bk = S.quotes['tr-bilim-kitabi-degil'];
  const temel = k => `<div class="bas"><h1>Kur'an <span>Mucizeleri</span></h1><p>Önce temel: mucize nedir, bir iddia nasıl tartılır? Sonra gökten yere inerek ${S.sections.length - k.ids.length} konu.</p><div class="bas-t"><button type="button" class="btn-gold" id="inT">Temelden Başla</button><button type="button" class="btn-glass" id="inU">İnişe Geç: ${esc(KAT[1].ad)} ↓</button></div></div>
    <div class="tml" id="tml"><h2>Önce temel</h2><p class="tml-g">${esc(S.sections.find(s => s.id === 'giris').lead.split('. ')[0] + '.')} Bu sitede her konuya şu üç ölçüyle bakılır:</p>
    <ol class="tml-o">${olcu.map(o => `<li><b>${esc(o.baslik)}</b><span>${esc(o.aciklama)}</span></li>`).join('')}</ol>
    <p class="tml-q">“${esc(bk.metin)}” <small>${esc(S.kisa[bk.kaynak])}, s. ${esc(bk.sayfa)}</small></p>
    <div class="tml-k">${k.ids.map(id => { const s = S.sections.find(x => x.id === id); return `<a id="d-${id}" href="${yol(id)}"><span class="tml-im">${KRESIM[id] ? `<img src="${KRESIM[id]}" alt="" loading="lazy">` : ''}</span><span class="tml-tx"><small>${esc(refOf(s.hero))}</small><b>${esc(s.baslik)}</b><span>${esc(s.kisa)}</span></span></a>`; }).join('')}</div>
    <button type="button" class="btn-gold tml-b" id="inB">Yolculuğa Başla: ${esc(KAT[1].ad)} ↓</button></div>`;

  const layerHtml = (k, q) => `<section class="kat k${q}${q ? '' : ' temel'}" id="kat${q}" data-q="${q}" aria-label="${esc(k.ad)}">
    <div class="kat-sahne" aria-hidden="true">
      <img class="kat-bg" src="${root}gorseller/kat-${q}.webp" alt="" loading="${q < 2 ? 'eager' : 'lazy'}" decoding="async">
      <svg class="mz"></svg>
      <div class="kat-mask"></div>
    </div>
    <div class="kat-ic">${q ? `<div class="kat-bas"><span class="kat-irtifa">${esc(k.irtifa)}</span><h2 class="kat-ad">${esc(k.ad)}</h2></div><div class="kat-yol">${k.ids.map(durak).join('')}</div>` : temel(k)}</div>
  </section>`;

  $('app').innerHTML = `<canvas class="yol-atmos" id="yolAtmos" aria-hidden="true"></canvas>
  <div class="yol" id="yol"><svg class="iz" id="iz" aria-hidden="true"><path class="i0"/><path class="i1" pathLength="1"/><circle class="iz-orb" id="izOrb" r="5.5" cx="-20" cy="-20"/></svg>${KAT.map(layerHtml).join('')}
  <div class="imza-ft" aria-hidden="true"><span>Kur'an Mucizeleri</span></div></div>
  <nav class="der" id="der" aria-label="Katman altimetresi"><div class="der-olcu" id="derO">${esc(KAT[0].irtifa)}</div><button type="button" class="der-s" aria-expanded="false"></button><ol>${KAT.map((k, q) => `<li><button type="button" data-q="${q}"><span>${esc(k.ad)}</span><i></i></button></li>`).join('')}</ol></nav>`;

  const Y = $('yol'), KE = [...document.querySelectorAll('.kat')], DR = [...document.querySelectorAll('.dur')];
  const BGS = KE.map(e => e.querySelector('.kat-bg'));
  const i0 = document.querySelector('.i0'), i1 = document.querySelector('.i1'), orb = $('izOrb'), der = $('der'), derO = $('derO');
  let P = [], sonW = 0, q = 0, lastQ = -1, hazir = false, LUT = null, totalLen = 0;

  initAtmos($('yolAtmos'), () => q);

  const kur = () => {
    if (!hazir) return;
    const W = Y.clientWidth;
    if (W === sonW) return;
    sonW = W; LUT = null;
    KE.forEach((e, j) => cizim(e, j));
    const r0 = Y.getBoundingClientRect();
    P = [[W / 2, $('inB').getBoundingClientRect().bottom - r0.top + 18]];
    DR.forEach(d => {
      const r = d.querySelector('.lom').getBoundingClientRect();
      P.push([r.left + r.width / 2 - r0.left, r.top + r.height / 2 - r0.top]);
    });
    let d = 'M' + P[0];
    for (let i = 1; i < P.length; i++) {
      const a = P[i - 1], b = P[i], m = (a[1] + b[1]) / 2;
      d += `C${a[0]} ${m} ${b[0]} ${m} ${b[0]} ${b[1]}`;
    }
    $('iz').setAttribute('width', W);
    $('iz').setAttribute('height', Y.scrollHeight);
    i0.setAttribute('d', d);
    i1.setAttribute('d', d);
    try { totalLen = i1.getTotalLength(); } catch (e) { totalLen = 0; }
    kay();
  };

  const yolda = y => {
    if (!LUT || LUT.w !== sonW) {
      LUT = [];
      const N = 320, L = totalLen || i1.getTotalLength();
      for (let i = 0; i <= N; i++) LUT.push(i1.getPointAtLength(L * i / N).y);
      LUT.w = sonW;
    }
    const i = LUT.findIndex(v => v >= y);
    return i < 0 ? 1 : i / (LUT.length - 1);
  };

  const kay = () => {
    if (!P.length) return;
    const vh = innerHeight;
    const y = scrollY + vh * 0.55 - Y.offsetTop;
    const u = Math.max(0, Math.min(1, yolda(y)));
    i1.style.strokeDasharray = `${u} 1`;
    if (orb && totalLen > 0) {
      const pt = i1.getPointAtLength(u * totalLen);
      orb.setAttribute('cx', pt.x.toFixed(1));
      orb.setAttribute('cy', pt.y.toFixed(1));
      orb.style.opacity = u > 0.004 ? '1' : '0';
    }
    // Yumuşak Ken Burns dikey paralaks (aktif ve komşu katmanlarda)
    let j = 0;
    for (let idx = 0; idx < KE.length; idx++) {
      const r = KE[idx].getBoundingClientRect();
      if (r.bottom > vh * 0.45 && j === 0) j = idx;
      if (r.bottom > -vh * 0.5 && r.top < vh * 1.5 && BGS[idx] && !azH()) {
        const prog = Math.max(0, Math.min(1, (vh - r.top) / Math.max(1, r.height + vh)));
        const shift = (prog - 0.5) * -46;
        BGS[idx].style.transform = `scale(1.09) translate3d(0, ${shift.toFixed(1)}px, 0)`;
      }
    }
    if (KE[KE.length - 1].getBoundingClientRect().bottom <= vh * 0.45) j = KE.length - 1;
    // Bulunulan katman
    const activeIdx = KE.findIndex(e => e.getBoundingClientRect().bottom > vh * 0.45);
    q = activeIdx < 0 ? KE.length - 1 : activeIdx;
    DR.forEach((d, i) => d.classList.toggle('gec', P[i + 1][1] <= y));
    if (q !== lastQ) {
      lastQ = q;
      boya(KAT[q]);
      derO.textContent = KAT[q].irtifa;
      der.querySelectorAll('li button').forEach((b, i) => b.setAttribute('aria-current', i === q));
      der.querySelector('.der-s').textContent = `${KAT[q].ad} · ${KAT[q].irtifa}`;
    }
  };

  let bek = 0;
  const onS = () => { if (!bek) bek = requestAnimationFrame(() => { bek = 0; kay(); }); };
  addEventListener('scroll', onS, { passive: true });
  const ro = new ResizeObserver(kur); ro.observe(Y);
  cleanup.push(() => { removeEventListener('scroll', onS); ro.disconnect(); cancelAnimationFrame(bek); });

  const inK = j => KE[j].scrollIntoView({ behavior: azH() ? 'auto' : 'smooth', block: 'start' });
  $('inT').addEventListener('click', () => $('tml').scrollIntoView({ behavior: azH() ? 'auto' : 'smooth', block: 'start' }));
  for (const b of ['inB', 'inU']) $(b).addEventListener('click', () => inK(1));
  der.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.className === 'der-s') { const a = der.classList.toggle('acik'); b.setAttribute('aria-expanded', a); return; }
    der.classList.remove('acik'); der.querySelector('.der-s').setAttribute('aria-expanded', false); inK(+b.dataset.q);
  });
  document.fonts.ready.then(() => {
    if (!Y.isConnected) return;
    hazir = true; kur();
    const d = donus && $('d-' + donus);
    if (d) d.scrollIntoView({ block: 'center', behavior: 'instant' });
  });
  listeKur6();
};

section = function (s) {
  navMark('m');
  const p = yer(s.id), y = YOL[p], on = YOL[p - 1], son = YOL[p + 1], z = O.zaman(s), sv = O.sahneVar(s);
  const root = kmRoot();
  donus = s.id;
  document.body.className = 'durakta';
  boya(y.k);
  const kom = (x, yon) => x
    ? `<a class="kom ${yon}" href="${yol(x.s.id)}">${KRESIM[x.s.id] ? `<img src="${KRESIM[x.s.id]}" alt="" width="78" height="78">` : ''}<span><small>${yon === 'alt' ? 'Bir durak aşağı' : 'Bir durak yukarı'}${x.k !== y.k ? ' · ' + esc(x.k.ad) : ''}</small><b>${esc(x.s.baslik)}</b></span></a>`
    : `<a class="kom ${yon}" href="${yol('')}"><span><small>${yon === 'alt' ? 'Yolun sonu' : 'Yolun başı'}</small><b>Yolculuğa Dön</b></span></a>`;
  $('app').innerHTML = `<div class="drk-atmos" aria-hidden="true"><img src="${root}gorseller/kat-${y.q}.webp" alt=""></div>
  <article class="drk${sv ? '' : ' sahnesiz'}">
    <div class="drk-u"><a href="${yol('')}">← Yolculuğa dön</a><ol class="der-m" aria-label="Bulunduğunuz bölüm: ${esc(y.k.ad)}">${KAT.map(k => `<li${k === y.k ? ' class="on"' : ''}>${k === y.k ? esc(k.ad) + ' · ' + esc(k.irtifa) : ''}</li>`).join('')}</ol></div>
    <header class="drk-b"><small>${esc(refOf(s.hero))}</small><h1>${esc(s.baslik)}</h1><p class="hook">${esc(s.kisa)}</p></header>
    <section class="ayt"><div class="mushaf-kutu"><p class="ar" lang="ar" dir="rtl">${O.ar(s)}</p><p class="tr">«${O.meal(s)}»</p><p class="ref">${esc(refOf(s.hero))} · Meal: Türkiye Diyanet Vakfı</p></div>${O.ayetVar(s) ? `<details class="dig"><summary>Bu konuda geçen ayetler</summary>${O.digerAyetler(s)}</details>` : ''}</section>
    ${sv ? `<div class="drk-s">${O.sahne(s)}<p class="note">Çizimler temsilîdir.</p></div>` : ''}
    <div class="drk-m">
      <p class="intro">${esc(s.lead)}</p>
      ${z ? `<section class="blm">${z}</section>` : ''}
      ${O.modVar(s) ? `<section class="blm">${O.modBaslik(s)}${O.mod(s)}</section>` : ''}
      ${s.id === 'demir' ? `<section class="blm dan">${O.demirAnlati().map(h => `<div>${h}</div>`).join('')}</section>` : ''}
      ${O.anlatim(s)}
      <section class="blm"><h2>Kitaplardan, birebir</h2>${O.alintilar(s).join('')}<details class="kay"><summary>Kaynak kitaplar (${O.kaynakSay(s)})</summary>${O.kaynakca(s)}</details></section>
      <section class="blm"><h2>Sorular ve itirazlar</h2><p class="lede">Neyin kesin, neyin yorum ya da aktarma olduğunu ayırmak anlatılanı güçlendirir.</p>${O.sorular(s, 0)}${s.id === 'demir' ? `<p class="dan-s">${esc(O.demirAnlati().soru)}</p>` : ''}</section>
      ${PAYLAS()}
    </div>
  </article>
  <nav class="koml" aria-label="Komşu duraklar">${kom(on, 'ust-d')}${kom(son, 'alt')}</nav>
  <div class="imza-ft" aria-hidden="true"><span>Kur'an Mucizeleri</span></div>`;
  O.anlatimBagla(s);
  listeKur6();
  paylasInit(s, S.sections.indexOf(s));
  O.modAc(s);
  O.sahneAc(s);
  O.tuslar(e => {
    if ($('liste').open) return 'dur';
    if (O.sahneTus(e)) return true;
    if (e.key === 'ArrowRight' && son) { git(son.s.id); return true; }
    if (e.key === 'ArrowLeft' && on) { git(on.s.id); return true; }
    return false;
  });
};
demirPage = section;
{ const a = about; about = function () { document.body.className = 'hak'; boya(KAT[0]); a(); listeKur6(); }; }
