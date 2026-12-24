/* ================= 6 · GÖKTEN YERE — SİNEMATİK İNİŞ & CANLI ALTIMETRE =================
   Tüm 9 katman kesintisiz Sıcak Obsidyen evreninde (ve #tema ile isteğe bağlı Sıcak Parşömen modunda) çalışır.
   Sıfır clip-art: yalnızca ince atmosferik ufuk yayları, topoğrafik izohipsler, yörünge hatları ve batimetri çizgileri. */

const KAT_GECE = [
  { ad:'Temeller', irtifa:'ÖLÇÜ & USÛL', ids:['giris','korunmusluk','meydan-okuma','sayisal'],
    r:{ bg:'#111113', pn:'#17171A', p2:'#212126', ink:'#F4F1EA', so:'#C8C4BC', fa:'#8B867E', ac:'#D4A857', on:'#181206', vz:'#231E14' } },
  { ad:'Uzay', irtifa:'+13.8 MRY IY', ids:['genisleme','ayrilma','zaman','gul','pulsar','yorunge','yuvarlak','uclar'],
    r:{ bg:'#070910', pn:'#0E121E', p2:'#161C2E', ink:'#F2F3F8', so:'#BCC2D4', fa:'#7E869E', ac:'#E0B060', on:'#191100', vz:'#1D1A14' } },
  { ad:'Atmosfer', irtifa:'+100 KM', ids:['tavan','geri-donduren','direksiz','yukselme','bulut','ruzgar'],
    r:{ bg:'#0A121E', pn:'#101B2B', p2:'#17263B', ink:'#F2F6FA', so:'#BDCCE0', fa:'#7F93AD', ac:'#DFB86C', on:'#181204', vz:'#162334' } },
  { ad:'Dağlar', irtifa:'+8.848 M', ids:['dag-hareket','dag-kazik'],
    r:{ bg:'#101316', pn:'#171B20', p2:'#20262D', ink:'#F3F1EC', so:'#C5C2BA', fa:'#88857D', ac:'#D69E5C', on:'#1A1105', vz:'#221D17' } },
  { ad:'Canlılar', irtifa:'0 M · BİYOSFER', ids:['ari','orumcek','ciftler'],
    r:{ bg:'#0D1310', pn:'#131C17', p2:'#1B2720', ink:'#F2F1EB', so:'#C2C6BE', fa:'#828A80', ac:'#D4AA5A', on:'#171305', vz:'#1D2318' } },
  { ad:'İnsan', irtifa:'MİKRO EVREN', ids:['meni','embriyo','parmak-izi','uyku','on-lob','aci'],
    r:{ bg:'#131110', pn:'#1B1816', p2:'#24201D', ink:'#F5F1EA', so:'#CCC5BC', fa:'#8E867C', ac:'#D89A5B', on:'#1A1006', vz:'#271E17' } },
  { ad:'Deniz', irtifa:'-200 M', ids:['berzah','sudan','dalga'],
    r:{ bg:'#07131A', pn:'#0D1D27', p2:'#142936', ink:'#EEF5F7', so:'#B5C9D1', fa:'#77919C', ac:'#6EC6B8', on:'#041B17', vz:'#10282A' } },
  { ad:'Yerin altı', irtifa:'-6.371 KM', ids:['yeralti','petrol','demir'],
    r:{ bg:'#15100D', pn:'#1E1713', p2:'#291F1A', ink:'#F6F0E8', so:'#CFC2B6', fa:'#918275', ac:'#E08B4F', on:'#1D0E04', vz:'#2C1D14' } },
  { ad:'Tarih ve gaybden haberler', irtifa:'ZAMAN & MUSHAF', ids:['rum','tebbet','kevser','hiyeroglif','firavun','irem'],
    r:{ bg:'#12100E', pn:'#1A1714', p2:'#24201B', ink:'#F5F0E6', so:'#CCC3B4', fa:'#8F8575', ac:'#D4A857', on:'#191204', vz:'#261F15' } }
];
const PARSOMEN_R = { bg:'#F4EFE6', pn:'#ECE5D8', p2:'#E2D9C8', ink:'#191613', so:'#534B42', fa:'#786E62', ac:'#9E5A22', on:'#FAF6F0', vz:'#E9DEC9' };
const KAT = KAT_GECE;
const YOL = KAT.flatMap((k, q) => k.ids.map(id => ({ k, q, s: S.sections.find(s => s.id === id) })));
const yer = id => YOL.findIndex(y => y.s.id === id);
const acikMi = () => document.documentElement.dataset.palet === 'parsomen';
const azH = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
let donus = null, aktifKat = KAT[0];

const boya = k => {
  aktifKat = k;
  const d = document.documentElement;
  const r = acikMi() ? PARSOMEN_R : k.r;
  const m = { bg:'bg', panel:'pn', panel2:'p2', ink:'ink', soft:'so', faint:'fa', gold:'ac', green:'ac', sea:'ac', onacc:'on', vz:'vz' };
  for (const a in m) d.style.setProperty('--' + a, r[m[a]]);
};
// #tema tıklanınca aktif katmanın renklerini anında yeniden boya
$('tema').addEventListener('click', () => {
  setTimeout(() => {
    boya(aktifKat);
    const KE = [...document.querySelectorAll('.kat')];
    if (KE.length) KE.forEach((e, j) => cizim(e, j));
  }, 0);
});

/* ---- Bilimsel & Sinematik Arka Plan Çizimleri (SIFIR Clip-Art) ---- */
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
  const yildiz = (W, H, n, R, c) => {
    let o = '';
    for (let i = 0; i < n; i++) {
      const x = R() * W, y = R() * H, r = 0.4 + R() * R() * 1.45;
      o += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${c}" opacity="${f(0.12 + R() * 0.45)}"/>`;
    }
    return o;
  };
  const CZ = [
    // 0: Temeller — Usturlap konsantrik yayları ve sıcak merkez odak ışığı
    (W, H, R, c, ac) => {
      const cx = W * 0.5, cy = Math.min(H * 0.22, 340);
      const rmax = Math.max(W, 1100) * 0.58;
      let o = `<radialGradient id="g0" cx="50%" cy="22%" r="55%"><stop offset="0" stop-color="${ac}" stop-opacity="${c.glow}"/><stop offset="1" stop-color="${ac}" stop-opacity="0"/></radialGradient><rect width="${W}" height="${H}" fill="url(#g0)"/>`;
      [0.18, 0.30, 0.44, 0.60, 0.78].forEach((k, i) => {
        o += `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(rmax * k)}" fill="none" stroke="${c.line}" stroke-width="1" stroke-opacity="${f(0.09 - i * 0.012)}"${i === 2 ? ' stroke-dasharray="4 10"' : ''}/>`;
      });
      o += `<line x1="0" y1="${f(cy)}" x2="${W}" y2="${f(cy)}" stroke="${c.line}" stroke-opacity="0.045"/>`;
      return o;
    },
    // 1: Uzay — Derin yıldız tozu + eliptik yörünge yayları + hafif nebula
    (W, H, R, c, ac) => {
      let o = `<radialGradient id="g1" cx="76%" cy="24%" r="48%"><stop offset="0" stop-color="${ac}" stop-opacity="${c.glow * 0.85}"/><stop offset="1" stop-color="${ac}" stop-opacity="0"/></radialGradient><rect width="${W}" height="${H}" fill="url(#g1)"/>`;
      o += yildiz(W, H, Math.min(180, Math.round(W * H / 9000)), R, c.line);
      for (let i = 0; i < 5; i++) {
        o += `<ellipse cx="${f(W * 0.5)}" cy="${f(H * 0.5)}" rx="${f(W * (0.28 + i * 0.14))}" ry="${f(H * (0.12 + i * 0.09))}" transform="rotate(${-14 + i * 4} ${f(W * 0.5)} ${f(H * 0.5)})" fill="none" stroke="${c.line}" stroke-opacity="${f(0.065 - i * 0.006)}"/>`;
      }
      return o;
    },
    // 2: Atmosfer — Gezegen ufuk eğrisi (atmospheric limb glow)
    (W, H, R, c, ac) => {
      const r = Math.max(W * 1.45, 1300);
      let o = `<radialGradient id="g2" cx="50%" cy="62%" r="60%"><stop offset="0" stop-color="#6EA8DA" stop-opacity="${c.glow * 0.9}"/><stop offset="1" stop-color="#6EA8DA" stop-opacity="0"/></radialGradient><rect width="${W}" height="${H}" fill="url(#g2)"/>`;
      [0, 56, 128, 220].forEach((dy, i) => {
        o += `<circle cx="${f(W / 2)}" cy="${f(r + H * 0.18 + dy)}" r="${f(r)}" fill="none" stroke="${i === 0 ? ac : '#88BEEA'}" stroke-width="${[1.6, 1, 1, 1][i]}" stroke-opacity="${[0.2, 0.11, 0.08, 0.05][i]}"/>`;
      });
      return o;
    },
    // 3: Dağlar — Harita mühendisliği tarzı ince topoğrafik izohips kontur çizgileri
    (W, H, R, c, ac) => {
      let o = `<radialGradient id="g3" cx="50%" cy="35%" r="55%"><stop offset="0" stop-color="${ac}" stop-opacity="${c.glow * 0.55}"/><stop offset="1" stop-color="${ac}" stop-opacity="0"/></radialGradient><rect width="${W}" height="${H}" fill="url(#g3)"/>`;
      for (let i = 0; i < 14; i++) {
        o += `<path d="${dalga(W, H * (0.08 + i * 0.068), 32 + (i % 3) * 14, R, 8)}" fill="none" stroke="${c.line}" stroke-width="${i % 4 === 0 ? 1.4 : 0.9}" stroke-opacity="${i % 4 === 0 ? 0.12 : 0.06}"/>`;
      }
      return o;
    },
    // 4: Canlılar — Phyllotaxis altın açı noktaları & zarif organik eksen
    (W, H, R, c, ac) => {
      let o = `<radialGradient id="g4" cx="50%" cy="50%" r="55%"><stop offset="0" stop-color="${ac}" stop-opacity="${c.glow * 0.5}"/><stop offset="1" stop-color="${ac}" stop-opacity="0"/></radialGradient><rect width="${W}" height="${H}" fill="url(#g4)"/>`;
      const cx = W * 0.5, cy = H * 0.5, sc = Math.min(W * 0.42, H * 0.36);
      for (let i = 1; i < 160; i++) {
        const a = i * 2.3999632, r = Math.sqrt(i / 160) * sc;
        o += `<circle cx="${f(cx + Math.cos(a) * r)}" cy="${f(cy + Math.sin(a) * r)}" r="${f(1.2 + (i % 3) * 0.45)}" fill="${c.line}" opacity="${f(0.05 + (1 - i / 160) * 0.09)}"/>`;
      }
      return o;
    },
    // 5: İnsan — Dingin sıcak odak ışığı ve minimal kesit çizgileri
    (W, H, R, c, ac) => {
      let o = `<radialGradient id="g5" cx="50%" cy="42%" r="52%"><stop offset="0" stop-color="${ac}" stop-opacity="${c.glow * 0.65}"/><stop offset="1" stop-color="${ac}" stop-opacity="0"/></radialGradient><rect width="${W}" height="${H}" fill="url(#g5)"/>`;
      for (let i = 0; i < 8; i++) {
        o += `<path d="${dalga(W, H * (0.14 + i * 0.1), 16, R, 6)}" fill="none" stroke="${c.line}" stroke-opacity="0.055"/>`;
      }
      return o;
    },
    // 6: Deniz — Derinlik batimetri çizgileri ve yumuşak iç dalga hüzmeleri
    (W, H, R, c, ac) => {
      let o = `<radialGradient id="g6" cx="30%" cy="18%" r="60%"><stop offset="0" stop-color="${ac}" stop-opacity="${c.glow * 0.9}"/><stop offset="1" stop-color="${ac}" stop-opacity="0"/></radialGradient><rect width="${W}" height="${H}" fill="url(#g6)"/>`;
      for (let i = 0; i < 12; i++) {
        o += `<path d="${dalga(W, H * (0.1 + i * 0.075), 18 + i * 1.4, R, 7)}" fill="none" stroke="${ac}" stroke-opacity="${f(0.11 - i * 0.005)}" stroke-width="${i === 4 ? 1.5 : 0.9}"/>`;
      }
      return o;
    },
    // 7: Yerin altı — Jeolojik tabaka konturları ve derin kor parıltısı
    (W, H, R, c, ac) => {
      let o = `<radialGradient id="g7" cx="50%" cy="88%" r="60%"><stop offset="0" stop-color="${ac}" stop-opacity="${c.glow * 1.15}"/><stop offset="1" stop-color="${ac}" stop-opacity="0"/></radialGradient><rect width="${W}" height="${H}" fill="url(#g7)"/>`;
      for (let i = 0; i < 13; i++) {
        o += `<path d="${dalga(W, H * (0.08 + i * 0.072), 20, R, 9)}" fill="none" stroke="${i > 8 ? ac : c.line}" stroke-opacity="${i > 8 ? 0.14 : 0.065}"/>`;
      }
      return o;
    },
    // 8: Tarih ve gaybden haberler — İnce klasik Mushaf kılavuz ızgarası
    (W, H, R, c, ac) => {
      let o = `<radialGradient id="g8" cx="50%" cy="50%" r="60%"><stop offset="0" stop-color="${ac}" stop-opacity="${c.glow * 0.7}"/><stop offset="1" stop-color="${ac}" stop-opacity="0"/></radialGradient><rect width="${W}" height="${H}" fill="url(#g8)"/>`;
      const step = 96;
      for (let x = step; x < W; x += step) o += `<line x1="${x}" y1="0" x2="${x}" y2="${H}" stroke="${c.line}" stroke-opacity="0.038"/>`;
      for (let y = step; y < H; y += step) o += `<line x1="0" y1="${y}" x2="${W}" y2="${y}" stroke="${c.line}" stroke-opacity="0.038"/>`;
      return o;
    }
  ];
  return (el, q) => {
    const W = el.clientWidth, H = el.clientHeight;
    if (!W || !H) return;
    const pal = acikMi() ? PARSOMEN_R : KAT[q].r;
    const c = acikMi() ? { line: '#191613', glow: 0.08 } : { line: '#F4F1EA', glow: 0.12 };
    el.style.background = pal.bg;
    el.querySelector('svg.mz').outerHTML = `<svg class="mz" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" aria-hidden="true">${CZ[q](W, H, rs(97 + q * 31), c, pal.ac)}</svg>`;
  };
})();

const KATLAR = KAT.map(k => ({ ad: k.ad, konular: k.ids.map(id => S.sections.find(s => s.id === id)) }));
const listeKur6 = () => O.listeKur(KATLAR);
document.querySelector('.ust .ad').addEventListener('click', () => { donus = null; });

home = function () {
  navMark('m');
  document.body.className = 'yolda';
  boya(KAT[0]);
  let n = 0;
  const durak = id => {
    const s = S.sections.find(x => x.id === id), r = KRESIM[id], y = n++ % 2;
    return `<a class="dur ${y ? 'sag' : 'sol'}" id="d-${id}" href="${yol(id)}"><span class="lom">${r ? `<img src="${r}" alt="" width="220" height="220">` : `<span class="lom-y" lang="ar">${esc(S.ayet[s.hero[0]].ar.split(' ')[0])}</span>`}</span><span class="dur-y"><small>${esc(refOf(s.hero))}</small><b>${esc(s.baslik)}</b><span>${esc(s.kisa)}</span></span></a>`;
  };
  const olcu = ['Teoriye dayanmama', 'Metinde açık atıf', 'Metinlerin karşılaştırılması'].map(b => S.olculer.find(o => o.baslik === b));
  const bk = S.quotes['tr-bilim-kitabi-degil'];
  const temel = k => `<div class="bas"><h1>Kur'an <span>Mucizeleri</span></h1><p>Önce temel: mucize nedir, bir iddia nasıl tartılır? Sonra gökten yere inerek ${S.sections.length - k.ids.length} konu.</p><div class="bas-t"><button type="button" class="btn-gold" id="inT">Temelden Başla</button><button type="button" class="btn-glass" id="inU">İnişe Geç: ${esc(KAT[1].ad)} ↓</button></div></div>
    <div class="tml" id="tml"><h2>Önce temel</h2><p class="tml-g">${esc(S.sections.find(s => s.id === 'giris').lead.split('. ')[0] + '.')} Bu sitede her konuya şu üç ölçüyle bakılır:</p>
    <ol class="tml-o">${olcu.map(o => `<li><b>${esc(o.baslik)}</b><span>${esc(o.aciklama)}</span></li>`).join('')}</ol>
    <p class="tml-q">“${esc(bk.metin)}” <small>${esc(S.kisa[bk.kaynak])}, s. ${esc(bk.sayfa)}</small></p>
    <div class="tml-k">${k.ids.map(id => { const s = S.sections.find(x => x.id === id); return `<a id="d-${id}" href="${yol(id)}"><small>${esc(refOf(s.hero))}</small><b>${esc(s.baslik)}</b><span>${esc(s.kisa)}</span></a>`; }).join('')}</div>
    <button type="button" class="btn-gold tml-b" id="inB">Yolculuğa Başla: ${esc(KAT[1].ad)} ↓</button></div>`;

  $('app').innerHTML = `<div class="yol" id="yol"><svg class="iz" id="iz" aria-hidden="true"><path class="i0"/><path class="i1" pathLength="1"/></svg>${KAT.map((k, q) => `<section class="kat k${q}${q ? '' : ' temel'}" id="kat${q}" data-q="${q}" aria-label="${esc(k.ad)}"><svg class="mz"></svg>${q ? `<div class="kat-bas"><span class="kat-irtifa">${esc(k.irtifa)}</span><h2 class="kat-ad">${esc(k.ad)}</h2></div><div class="kat-yol">${k.ids.map(durak).join('')}</div>` : temel(k)}</section>`).join('')}
  <div class="imza-ft" aria-hidden="true"><span>Kur'an Mucizeleri</span></div></div>
  <nav class="der" id="der" aria-label="Katman altimetresi"><div class="der-olcu" id="derO">${esc(KAT[0].irtifa)}</div><button type="button" class="der-s" aria-expanded="false"></button><ol>${KAT.map((k, q) => `<li><button type="button" data-q="${q}"><span>${esc(k.ad)}</span><i></i></button></li>`).join('')}</ol></nav>`;

  const Y = $('yol'), KE = [...document.querySelectorAll('.kat')], DR = [...document.querySelectorAll('.dur')], i0 = document.querySelector('.i0'), i1 = document.querySelector('.i1'), der = $('der'), derO = $('derO');
  let P = [], sonW = 0, q = -1, hazir = false, LUT = null;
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
    kay();
  };
  const yolda = y => {
    if (!LUT || LUT.w !== sonW) {
      LUT = [];
      const N = 300, L = i1.getTotalLength();
      for (let i = 0; i <= N; i++) LUT.push(i1.getPointAtLength(L * i / N).y);
      LUT.w = sonW;
    }
    const i = LUT.findIndex(v => v >= y);
    return i < 0 ? 1 : i / (LUT.length - 1);
  };
  const kay = () => {
    if (!P.length) return;
    const y = scrollY + innerHeight * 0.55 - Y.offsetTop;
    const u = Math.max(0, Math.min(1, yolda(y)));
    i1.style.strokeDasharray = `${u} 1`;
    let j = KE.findIndex(e => e.getBoundingClientRect().bottom > innerHeight * 0.45);
    if (j < 0) j = KE.length - 1;
    DR.forEach((d, i) => d.classList.toggle('gec', P[i + 1][1] <= y));
    if (j !== q) {
      q = j;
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
  donus = s.id;
  document.body.className = 'durakta';
  boya(y.k);
  const kom = (x, yon) => x
    ? `<a class="kom ${yon}" href="${yol(x.s.id)}">${KRESIM[x.s.id] ? `<img src="${KRESIM[x.s.id]}" alt="" width="78" height="78">` : ''}<span><small>${yon === 'alt' ? 'Bir durak aşağı' : 'Bir durak yukarı'}${x.k !== y.k ? ' · ' + esc(x.k.ad) : ''}</small><b>${esc(x.s.baslik)}</b></span></a>`
    : `<a class="kom ${yon}" href="${yol('')}"><span><small>${yon === 'alt' ? 'Yolun sonu' : 'Yolun başı'}</small><b>Yolculuğa Dön</b></span></a>`;
  $('app').innerHTML = `<article class="drk${sv ? '' : ' sahnesiz'}">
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
