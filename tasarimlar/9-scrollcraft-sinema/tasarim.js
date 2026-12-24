/* ================= 9 · SCROLL-CRAFT SİNEMA & FOTOGERÇEKÇİ GALERİ =================
   39IlNR-P3-Q (pear.no + scroll-craft) mekaniği:
   - Lerped (0.14) rAF scroll motoru (sakinleşince uyur, 60fps sıfır takılma)
   - Act 1: 3 sahneli değişen Iris-Portal Hero + toz partikül + mouse parallax
   - Act 2: 8 tam ekran fotogerçekçi katman IMAX scrubber + dwell-held anlatı + dairesel SVG yörünge nav
   - Act 3: "Bam!" sıcak alabaster galeri kırılması (3:4 triptik + 41 fotogerçekçi kart)
   - Act 4: Tam ekran final footer */

const ACTS = [
  { ad:'Uzay', irtifa:'+13.8 MRY IY', img:'./gorseller/kat-1.webp', taraf:'sol',
    ar:'وَإِنَّا لَمُوسِعُونَ',
    oz:'Genişleyen evrenden bitişikken ayrılan göklere, kırmızı gül bulutsusundan yörüngede yüzen yıldızlara kozmik katman.',
    ids:['genisleme','ayrilma','gul','pulsar','yorunge','zaman'] },
  { ad:'Atmosfer', irtifa:'+100 KM', img:'./gorseller/kat-2.webp', taraf:'sag',
    ar:'سَقْفًا مَحْفُوظًا',
    oz:'Korunmuş tavan, dönüş sahibi gök, ağır bulutların yükselmesi ve aşılayıcı rüzgârların gökyüzü dengesi.',
    ids:['tavan','geri-donduren','direksiz','yukselme','bulut','ruzgar'] },
  { ad:'Dağlar', irtifa:'+8.848 M', img:'./gorseller/kat-3.webp', taraf:'sol',
    ar:'وَالْجِبَالَ أَوْتَادًا',
    oz:'Sabit sanılan dağların kıta hareketiyle sürüklenmesi ve derin kökleriyle yerkabuğunu sabitleyen kazık yapısı.',
    ids:['dag-hareket','dag-kazik'] },
  { ad:'Canlılar', irtifa:'0 M · BİYOSFER', img:'./gorseller/kat-4.webp', taraf:'sag',
    ar:'أَوْحَىٰ رَبُّكَ إِلَى النَّحْلِ',
    oz:'Bal arısına verilen görev, örümcek ağının kırılgan mimarisi ve yaratılışta çiftler düzeni.',
    ids:['ari','orumcek','ciftler'] },
  { ad:'İnsan', irtifa:'MİKRO EVREN', img:'./gorseller/kat-5.webp', taraf:'sol',
    ar:'فَخَلَقْنَا الْعَلَقَةَ مُضْغَةً',
    oz:'Ana rahmindeki evreler, parmak ucundaki iz, uykuda dinlenme ve sinir uçlarıyla acıyı hissetme.',
    ids:['embriyo','meni','parmak-izi','uyku','on-lob','aci'] },
  { ad:'Deniz', irtifa:'-200 M', img:'./gorseller/kat-6.webp', taraf:'sag',
    ar:'بَيْنَهُمَا بَرْزَخٌ لَا يَبْغِيَانِ',
    oz:'İki deniz arasındaki karışmayan sınır, derin deniz iç dalgaları ve her canlının sudan yaratılışı.',
    ids:['berzah','dalga','sudan'] },
  { ad:'Yerin altı', irtifa:'-6.371 KM', img:'./gorseller/kat-7.webp', taraf:'sol',
    ar:'وَأَنْزَلْنَا الْحَدِيدَ',
    oz:'Yıldızlarda dövülüp yeryüzüne indirilen demir, yeraltı su hazneleri ve siyah petrol yatakları.',
    ids:['demir','yeralti','petrol'] },
  { ad:'Tarih ve gaybden haberler', irtifa:'ZAMAN & MUSHAF', img:'./gorseller/kat-8.webp', taraf:'sag',
    ar:'غُلِبَتِ الرُّومُ',
    oz:'Rûm Suresi’nin öngörüsü, Hiyerogliflerde Hâmân, Firavun’un bedeni, İrem sütunları ve ilk mushaflar.',
    ids:['rum','hiyeroglif','firavun','irem','korunmusluk','meydan-okuma'] }
];

const HERO_SAHNELER = [
  { key:'I', img:'./gorseller/hero-1.webp', cap:'SÜPERNOVA & DEMİR ÇAĞI' },
  { key:'II', img:'./gorseller/hero-2.webp', cap:'YÖRÜNGE & ATMOSFER UFUK ÇİZGİSİ' },
  { key:'III', img:'./gorseller/hero-3.webp', cap:'İKİ DENİZİN KESİŞİM SINIRI' }
];
const GRUP9 = [...new Set(S.sections.map(s => s.grup))];
const KATLAR9 = GRUP9.map(ad => ({ ad, konular: S.sections.filter(s => s.grup === ad) }));
const azH9 = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp01 = v => Math.max(0, Math.min(1, v));
const smooth = (a, b, x) => { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); };

let filtre9 = 'Tümü', ara9 = '';

// Sayfa her yenilendiğinde pear.no gibi başlangıç sahnesi değişir
let heroIdx = 0;
try {
  const prev = parseInt(sessionStorage.getItem('km_hero_idx') || '-1', 10);
  heroIdx = (prev + 1) % HERO_SAHNELER.length;
  sessionStorage.setItem('km_hero_idx', String(heroIdx));
} catch (e) { heroIdx = 0; }

/* Hafif altın toz & ışık zerreleri katmanı (Hero depth plane) */
function dustPlane(cv) {
  if (!cv) return;
  const ctx = cv.getContext('2d');
  let W = 0, H = 0, raf = 0;
  const pts = Array.from({ length: 48 }, () => ({
    x: Math.random(), y: Math.random(), r: 0.6 + Math.random() * 1.9,
    v: 0.00018 + Math.random() * 0.00045, a: 0.14 + Math.random() * 0.42
  }));
  const boy = () => {
    const d = Math.min(1.5, devicePixelRatio || 1);
    W = cv.clientWidth || innerWidth; H = cv.clientHeight || innerHeight;
    cv.width = W * d; cv.height = H * d; ctx.setTransform(d, 0, 0, d, 0, 0);
  };
  boy();
  const ciz = () => {
    raf = 0;
    if (!cv.isConnected) return;
    ctx.clearRect(0, 0, W, H);
    pts.forEach(p => {
      if (!azH9()) { p.y -= p.v; if (p.y < -0.02) { p.y = 1.02; p.x = Math.random(); } }
      ctx.beginPath();
      ctx.arc(p.x * W, p.y * H, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(240, 200, 128, ${p.a})`;
      ctx.fill();
    });
    if (!azH9() && !document.hidden) raf = requestAnimationFrame(ciz);
  };
  raf = requestAnimationFrame(ciz);
  addEventListener('resize', boy);
  cleanup.push(() => { if (raf) cancelAnimationFrame(raf); removeEventListener('resize', boy); });
}

home = function () {
  navMark('m');
  document.body.className = 'sc-ana';
  const olcu = ['Teoriye dayanmama', 'Metinde açık atıf', 'Metinlerin karşılaştırılması'].map(b => S.olculer.find(o => o.baslik === b));
  const tripIds = ['demir', 'berzah', 'korunmusluk'];
  const ustEl = document.querySelector('.ust');

  $('app').innerHTML = `
  <section class="sc-hero-track" id="scHeroTrack">
    <div class="sc-hero-pin">
      <div class="sc-hero-frame" id="scHeroFrame">
        ${HERO_SAHNELER.map((h, i) => `<img class="sc-hero-bg${i === heroIdx ? ' on' : ''}" src="${h.img}" alt="" data-hi="${i}">`).join('')}
        <div class="sc-hero-vig" aria-hidden="true"></div>
      </div>
      <canvas id="scDust" aria-hidden="true"></canvas>
      <div class="sc-hero-copy" id="scHeroCopy">
        <h1>Kur'an <span>Mucizeleri</span></h1>
        <p>${S.sections.length} etkileşimli konu: fotogerçekçi katmanlar, üç boyutlu bilimsel incelemeler, birebir kaynaklar ve eleştirel itirazlar.</p>
        <div class="sc-hero-btns">
          <button type="button" class="sc-btn-p" id="scBasla">Yolculuğa Gir ↓</button>
          <a class="sc-btn-s" href="#scGaleri">41 Konuluk Sergi</a>
        </div>
      </div>
      <div class="sc-hero-beat2" id="scHeroBeat2">
        <div class="sc-olcu-grid">
          ${olcu.map(o => `<div class="sc-olcu-card"><b>${esc(o.baslik)}</b><span>${esc(o.aciklama)}</span></div>`).join('')}
        </div>
      </div>
      <div class="sc-scene-sw" id="scSceneSw" role="group" aria-label="Açılış sahnesi">
        ${HERO_SAHNELER.map((h, i) => `<button type="button" data-hi="${i}" aria-pressed="${i === heroIdx}">${h.key}</button>`).join('')}
      </div>
      <div class="sc-scene-cap" id="scSceneCap">${HERO_SAHNELER[heroIdx].cap}</div>
    </div>
  </section>

  <section class="sc-film-track" id="scFilmTrack" aria-label="Gökten yere sinematik iniş">
    <div class="sc-film-pin">
      ${ACTS.map((a, i) => `<img class="sc-act-img" src="${a.img}" alt="" data-ai="${i}" loading="eager" decoding="async">`).join('')}
      <div class="sc-film-vig" aria-hidden="true"></div>
      ${ACTS.map((a, i) => `<div class="sc-act-copy ${a.taraf}" data-ci="${i}">
        <span class="sc-act-alt">${esc(a.irtifa)}</span>
        <h2>${esc(a.ad)}</h2>
        <p class="sc-act-ar" lang="ar">${esc(a.ar)}</p>
        <p class="sc-act-oz">${esc(a.oz)}</p>
        <div class="sc-act-chips">
          ${a.ids.slice(0, 4).map(id => {
            const s = S.sections.find(x => x.id === id);
            return s ? `<a href="${yol(id)}">${esc(s.baslik)} →</a>` : '';
          }).join('')}
        </div>
      </div>`).join('')}
    </div>
  </section>

  <aside class="sc-orbit" id="scOrbit" aria-label="Bölüm göstergesi">
    <div class="sc-ring-box">
      <svg viewBox="0 0 58 58"><circle class="sc-ring-bg" cx="29" cy="29" r="24"/><circle class="sc-ring-fg" id="scRingFg" cx="29" cy="29" r="24"/></svg>
      <span class="sc-ring-num" id="scRingNum">1/8</span>
    </div>
    <div class="sc-orbit-dots">
      ${ACTS.map((a, i) => `<button type="button" data-ai="${i}" aria-label="${esc(a.ad)}" aria-current="${i === 0}"></button>`).join('')}
    </div>
  </aside>

  <section class="sc-gallery" id="scGaleri">
    <div class="sc-gal-in">
      <div class="sc-gal-head">
        <h2>Bütün konular, <span>tek sergide.</span></h2>
        <p>Karanlık sinema geçişinin ardından her konuyu fotogerçekçi görseli, ayeti, bilimsel incelemesi ve eleştirel notlarıyla doğrudan açın.</p>
      </div>
      <div class="sc-triptych">
        ${tripIds.map(id => {
          const s = S.sections.find(x => x.id === id);
          return `<a class="sc-trip-card" href="${yol(id)}"><img src="${KRESIM[id] || './gorseller/hero-1.webp'}" alt="" loading="lazy"><div class="sc-trip-txt"><small>${esc(refOf(s.hero))}</small><b>${esc(s.baslik)}</b><span>${esc(s.kisa)}</span></div></a>`;
        }).join('')}
      </div>
      <div class="sc-arac">
        <input id="q9" type="search" autocomplete="off" placeholder="Konu, sure ya da ayet ara…" value="${esc(ara9)}" aria-label="Konu, sure ya da ayet ara">
        <div class="sc-filt" id="kf9" role="group" aria-label="Kategori filtresi">
          ${['Tümü', ...GRUP9].map(g => `<button type="button" data-f="${esc(g)}">${esc(g)}</button>`).join('')}
        </div>
      </div>
      <div class="sc-grid" id="grid9">
        ${S.sections.map(s => `<a class="sc-card" href="${yol(s.id)}" data-g="${esc(s.grup)}" data-t="${esc(O.duz(s.baslik + ' ' + s.kisa + ' ' + s.grup + ' ' + refOf(s.hero)))}">
          <div class="sc-card-m">${KRESIM[s.id] ? `<img src="${KRESIM[s.id]}" alt="" loading="lazy">` : `<span class="sc-card-ar" lang="ar">${esc(S.ayet[s.hero[0]].ar.split(' ')[0])}</span>`}<span class="sc-card-ref">${esc(refOf(s.hero))}</span></div>
          <div class="sc-card-b"><small>${esc(s.grup)}</small><b>${esc(s.baslik)}</b><span>${esc(s.kisa)}</span></div>
        </a>`).join('')}
      </div>
      <p id="bos9" hidden style="color:var(--gal-soft);padding:24px 0">Bu aramayla eşleşen bir konu bulunamadı.</p>
    </div>
  </section>

  <section class="sc-finale">
    <img src="./gorseller/hero-2.webp" alt="" loading="lazy">
    <div class="sc-finale-in">
      <span class="sig">Kur'an Mucizeleri</span>
      <p>Her ayet, meal, hadis ve kitap alıntısı güvenilir kaynaklardan birebir aktarılmıştır. Dilersen baştan gez, dilersen doğrudan bir konuyu ara.</p>
      <div class="sc-hero-btns">
        <button type="button" class="sc-btn-p" id="scUstGit">Başa Dön ↑</button>
        <button type="button" class="sc-btn-s" id="scAraAc">Konu Ara</button>
      </div>
    </div>
  </section>`;

  dustPlane($('scDust'));

  // Hero sahne seçici (I · II · III)
  const heroImgs = [...document.querySelectorAll('.sc-hero-bg')];
  const heroBtns = [...document.querySelectorAll('#scSceneSw button')];
  const setHero = i => {
    heroIdx = i;
    heroImgs.forEach((im, k) => im.classList.toggle('on', k === i));
    heroBtns.forEach((b, k) => b.setAttribute('aria-pressed', k === i));
    $('scSceneCap').textContent = HERO_SAHNELER[i].cap;
  };
  $('scSceneSw').addEventListener('click', e => {
    const b = e.target.closest('button');
    if (b) setHero(+b.dataset.hi);
  });

  // Filtre & Arama
  const sur9 = () => {
    const t = O.duz(ara9.trim());
    let n = 0;
    document.querySelectorAll('#grid9 .sc-card').forEach(c => {
      const ok = (filtre9 === 'Tümü' || c.dataset.g === filtre9) && (!t || c.dataset.t.includes(t));
      c.hidden = !ok;
      if (ok) n++;
    });
    $('bos9').hidden = n > 0;
    document.querySelectorAll('#kf9 button').forEach(b => b.setAttribute('aria-pressed', b.dataset.f === filtre9));
  };
  $('q9').addEventListener('input', e => { ara9 = e.target.value; sur9(); });
  $('kf9').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { filtre9 = b.dataset.f; sur9(); } });
  sur9();

  // Lerped 60fps scroll motoru (scroll-craft: 0.14 lerp, uyur when settled)
  const heroTrack = $('scHeroTrack'), heroFrame = $('scHeroFrame'), heroCopy = $('scHeroCopy'), heroBeat2 = $('scHeroBeat2');
  const filmTrack = $('scFilmTrack'), galEl = $('scGaleri');
  const actImgs = [...document.querySelectorAll('.sc-act-img')];
  const actCopies = [...document.querySelectorAll('.sc-act-copy')];
  const orbit = $('scOrbit'), ringFg = $('scRingFg'), ringNum = $('scRingNum');
  const orbitDots = [...document.querySelectorAll('.sc-orbit-dots button')];
  const CIRC = 2 * Math.PI * 24;

  let curY = scrollY, tgtY = scrollY, mx = 0, my = 0, smx = 0, smy = 0, raf = 0;
  const guncelle = () => {
    raf = 0;
    const red = azH9();
    curY = red ? tgtY : curY + (tgtY - curY) * 0.14;
    smx += (mx - smx) * 0.08;
    smy += (my - smy) * 0.08;

    const vh = innerHeight;
    // ACT 1: Iris-Portal Hero (225svh track)
    const hMax = Math.max(1, heroTrack.offsetHeight - vh);
    const hp = clamp01((curY - heroTrack.offsetTop) / hMax);
    const inset = hp * 4.5;
    heroFrame.style.clipPath = `inset(${inset.toFixed(2)}% ${(inset * 1.4).toFixed(2)}% ${inset.toFixed(2)}% ${(inset * 1.4).toFixed(2)}% round ${(hp * 26).toFixed(1)}px)`;
    const activeBg = heroImgs[heroIdx];
    if (activeBg) {
      activeBg.style.transform = `scale(${(1.06 + hp * 0.14).toFixed(4)}) translate3d(${(smx * -18).toFixed(1)}px, ${(smy * -12 + hp * -24).toFixed(1)}px, 0)`;
    }
    const cOut = smooth(0.18, 0.48, hp);
    heroCopy.style.opacity = String(1 - cOut);
    heroCopy.style.transform = `translate3d(0, ${(-cOut * 48).toFixed(1)}px, 0) scale(${(1 - cOut * 0.05).toFixed(3)})`;
    const b2In = smooth(0.42, 0.68, hp);
    heroBeat2.style.opacity = String(b2In);
    heroBeat2.style.transform = `translate3d(0, ${((1 - b2In) * 36).toFixed(1)}px, 0)`;
    heroBeat2.classList.toggle('on', b2In > 0.35);

    // ACT 2: Pinned 8-Layer IMAX Filmstrip Scrubber
    const fTop = filmTrack.offsetTop;
    const fMax = Math.max(1, filmTrack.offsetHeight - vh);
    const fp = clamp01((curY - fTop) / fMax);
    const inFilm = curY >= fTop - vh * 0.45 && curY <= fTop + fMax + vh * 0.45;
    orbit.classList.toggle('on', inFilm);

    const N = ACTS.length;
    const seg = fp * (N - 1);
    const activeIdx = Math.min(N - 1, Math.round(seg));
    ringFg.style.strokeDashoffset = String((CIRC * (1 - fp)).toFixed(2));
    ringNum.textContent = `${activeIdx + 1}/${N}`;
    orbitDots.forEach((d, k) => d.setAttribute('aria-current', k === activeIdx));

    ACTS.forEach((a, i) => {
      const dist = Math.abs(seg - i);
      const op = dist >= 1 ? 0 : Math.pow(1 - dist, 0.72);
      const localP = clamp01((seg - i + 1) / 2);
      actImgs[i].style.opacity = op.toFixed(3);
      if (op > 0.01) {
        actImgs[i].style.transform = `scale(${(1.10 - localP * 0.09).toFixed(4)}) translate3d(0, ${((0.5 - localP) * 28).toFixed(1)}px, 0)`;
      }
      // Dwell hold: dist < 0.35 iken tamamen opacity: 1 (yazı asla erken kaybolmaz!)
      const cOp = dist < 0.32 ? 1 : clamp01(1 - (dist - 0.32) / 0.34);
      const sideSign = a.taraf === 'sol' ? -1 : 1;
      const shiftX = (1 - cOp) * sideSign * 38;
      actCopies[i].style.opacity = cOp.toFixed(3);
      actCopies[i].style.transform = `translate3d(${shiftX.toFixed(1)}px, calc(-50% + ${((1 - cOp) * 16).toFixed(1)}px), 0)`;
      if (innerWidth <= 899) {
        actCopies[i].style.transform = `translate3d(0, ${((1 - cOp) * 24).toFixed(1)}px, 0)`;
      }
      actCopies[i].classList.toggle('aktif', cOp > 0.4);
    });

    // ACT 3: Üst bar ışık kırılmasına uyum sağlasın ("Bam!" Warm Alabaster floor)
    const galRect = galEl.getBoundingClientRect();
    const isLightFloor = document.documentElement.dataset.palet === 'parsomen';
    ustEl.classList.toggle('acik-ust', isLightFloor && galRect.top < 74 && galRect.bottom > 60);

    if (!red && (Math.abs(tgtY - curY) > 0.35 || Math.abs(mx - smx) > 0.002)) {
      raf = requestAnimationFrame(guncelle);
    }
  };
  const tetikle = () => { tgtY = scrollY; if (!raf) raf = requestAnimationFrame(guncelle); };
  const onPtr = e => { mx = (e.clientX / innerWidth - 0.5); my = (e.clientY / innerHeight - 0.5); if (!raf) raf = requestAnimationFrame(guncelle); };
  addEventListener('scroll', tetikle, { passive: true });
  addEventListener('resize', tetikle);
  addEventListener('pointermove', onPtr, { passive: true });
  cleanup.push(() => {
    removeEventListener('scroll', tetikle);
    removeEventListener('resize', tetikle);
    removeEventListener('pointermove', onPtr);
    if (raf) cancelAnimationFrame(raf);
    ustEl.classList.remove('acik-ust');
  });

  $('scBasla').addEventListener('click', () => filmTrack.scrollIntoView({ behavior: azH9() ? 'auto' : 'smooth', block: 'start' }));
  $('scUstGit').addEventListener('click', () => scrollTo({ top: 0, behavior: azH9() ? 'auto' : 'smooth' }));
  $('scAraAc').addEventListener('click', () => $('tumu').click());
  $('scOrbit').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    const idx = +b.dataset.ai;
    const targetY = filmTrack.offsetTop + (filmTrack.offsetHeight - innerHeight) * (idx / (ACTS.length - 1));
    scrollTo({ top: targetY, behavior: azH9() ? 'auto' : 'smooth' });
  });
  guncelle();
  O.listeKur(KATLAR9);
};

section = function (s, i) {
  navMark('m');
  document.body.className = 'sc-konu';
  document.querySelector('.ust').classList.remove('acik-ust');
  const on = S.sections[i - 1], son = S.sections[i + 1], z = O.zaman(s), sv = O.sahneVar(s);
  const D = s.id === 'demir' ? O.demirAnlati() : null;
  const heroImg = KRESIM[s.id] || './gorseller/hero-1.webp';

  $('app').innerHTML = `<article>
    <header class="k9-hero">
      <img src="${heroImg}" alt="">
      <div class="k9-hero-in">
        <a class="k9-geri" href="${yol('')}">← Sinematik Sergiye Dön</a>
        <small>${esc(s.grup)} · ${esc(refOf(s.hero))}</small>
        <h1>${esc(s.baslik)}</h1>
        <p>${esc(s.kisa)}</p>
      </div>
    </header>
    <div class="k9-body">
      <section class="k9-ayet mushaf-kutu">
        <p class="ar" lang="ar" dir="rtl">${O.ar(s)}</p>
        <p class="tr">«${O.meal(s)}»</p>
        <p class="ref">${esc(refOf(s.hero))} · Meal: Türkiye Diyanet Vakfı</p>
        ${O.ayetVar(s) ? `<details class="dig"><summary>Bu konuda geçen diğer ayetler</summary>${O.digerAyetler(s)}</details>` : ''}
      </section>
      <p class="k9-lead">${esc(s.lead)}</p>
      ${sv ? `<section class="k9-lab${s.id === 'rum' ? ' gor-rum' : ''}" aria-label="Etkileşimli bilimsel şema ve simülasyon"><div class="k9-lab-ust"><span>ETKİLEŞİMLİ BİLİMSEL ŞEMA &amp; SİMÜLASYON</span><span>${esc(refOf(s.hero))}</span></div>${O.sahne(s)}<p class="note">Bu etkileşimli diyagram temsilî bilimsel görselleştirmedir.</p></section>` : ''}
      ${z ? `<section class="blm">${z}</section>` : ''}
      ${O.modVar(s) ? `<section class="blm">${O.modBaslik(s)}${O.mod(s)}</section>` : ''}
      ${D ? `<section class="blm dan dan-k9">${D.map(h => `<div>${h}</div>`).join('')}</section>` : ''}
      ${ANLATIM[s.id] ? `<div class="an-k9">${O.anlatim(s)}</div>` : ''}
      <section class="ter9" aria-label="Kaynaklar ve itirazlar">
        <div class="t-sol"><h2>Kitaplardan, birebir</h2>${O.alintilar(s).join('')}<details class="kay" style="border-top:1px solid var(--line);padding-top:10px"><summary style="cursor:pointer;font-weight:600">Kaynak kitaplar (${O.kaynakSay(s)})</summary>${O.kaynakca(s)}</details></div>
        <div class="t-sag"><h2>Sorular ve itirazlar</h2><p class="lede">Neyin kesin, neyin yorum ya da aktarma olduğunu ayırmak anlatılanı güçlendirir.</p>${O.sorular(s, 0)}${D ? `<p class="dan-s">${esc(D.soru)}</p>` : ''}</div>
      </section>
      ${PAYLAS()}
      <nav class="sir9" aria-label="Diğer konular">
        ${on ? `<a href="${yol(on.id)}">${KRESIM[on.id] ? `<img src="${KRESIM[on.id]}" alt="">` : ''}<span><small>← Önceki</small><b>${esc(on.baslik)}</b></span></a>` : '<span></span>'}
        ${son ? `<a href="${yol(son.id)}">${KRESIM[son.id] ? `<img src="${KRESIM[son.id]}" alt="">` : ''}<span><small>Sonraki →</small><b>${esc(son.baslik)}</b></span></a>` : `<a href="${yol('')}"><span><small>Son konu</small><b>Sergiye Dön</b></span></a>`}
      </nav>
    </div>
  </article>`;

  O.anlatimBagla(s);
  paylasInit(s, i);
  O.modAc(s);
  O.sahneAc(s);
  O.listeKur(KATLAR9);
  O.tuslar(e => {
    if ($('liste').open) return 'dur';
    if (O.sahneTus(e)) return true;
    if (e.key === 'ArrowRight' && son) { git(son.id); return true; }
    if (e.key === 'ArrowLeft' && on) { git(on.id); return true; }
    return false;
  });
};
demirPage = section;
{ const a = about; about = function () { document.body.className = 'hak'; document.querySelector('.ust').classList.remove('acik-ust'); a(); O.listeKur(KATLAR9); }; }
