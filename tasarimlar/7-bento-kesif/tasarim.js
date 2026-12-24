/* ================= 7 · SPUNKRAM STUDIO — KOYU CAM BENTO & CANLI 3D VİTRİN =================
   Asimetrik Hero Bento (canlı SCN.genisleme kozmik tuvali + 3 kartlı sağ ray), filtreli 16:10
   görsel Bento vitrini ve konu sayfalarında sıfır boşluklu yatay 62/38 çalışma tezgahı. */

const TUMSORU = S.sections.flatMap(s => s.sorular.map((q, j) => ({ s, j, q: q[0], a: q[1] })));
const GRUP = [...new Set(S.sections.map(s => s.grup))];
const KATLAR7 = GRUP.map(ad => ({ ad, konular: S.sections.filter(s => s.grup === ad) }));
const azH = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const SON = {
  al() { try { return S.sections.find(s => s.id === localStorage.getItem('sonKonu7')); } catch (e) {} },
  yaz(id) { try { localStorage.setItem('sonKonu7', id); } catch (e) {} }
};
const kartMedya = (s, cls = '') => KRESIM[s.id]
  ? `<img class="${cls}" src="${KRESIM[s.id]}" alt="" width="220" height="220">`
  : `<span class="bk-ar" lang="ar">${esc(S.ayet[s.hero[0]].ar.split(' ')[0])}</span>`;

let gorunum7 = 'konu', filtre7 = 'Tümü', aranan7 = '', anaY7 = 0, acikSoru7 = null;

/* Hero içinde sessiz, yazısız canlı kozmik arka plan sahnesi (SCN.genisleme) */
function heroTuval(cv) {
  if (!cv || !SCN.genisleme) return;
  const ctx = cv.getContext('2d');
  // Hero arka planında hiçbir tuval metni ("7. yüzyıl" vb.) sızmasın
  const noop = () => {};
  ctx.fillText = noop;
  ctx.strokeText = noop;
  let W = 0, H = 0, raf = 0, t0 = 0;
  const boy = () => {
    const r = cv.parentElement.getBoundingClientRect();
    const d = Math.min(1.5, devicePixelRatio || 1);
    W = Math.max(300, Math.round(r.width));
    H = Math.max(260, Math.round(r.height));
    cv.width = W * d;
    cv.height = H * d;
    ctx.setTransform(d, 0, 0, d, 0, 0);
  };
  boy();
  const ciz = t => {
    raf = 0;
    if (!cv.isConnected) return;
    if (!t0) t0 = t;
    const prev = window.YAZISIZ;
    window.YAZISIZ = true;
    try {
      ctx.clearRect(0, 0, W, H);
      SCN.genisleme(ctx, W, H, azH() ? 1.85 : 1.0 + (((t - t0) / 7000) % 2.0), t, SH);
      // Sağ merkezde zarif altın yörünge halkaları & derin odak ışıltısı
      const cx = W * 0.72, cy = H * 0.46;
      const g = ctx.createRadialGradient(cx, cy, 4, cx, cy, Math.max(W, H) * 0.42);
      g.addColorStop(0, 'rgba(240, 190, 104, 0.20)');
      g.addColorStop(0.45, 'rgba(226, 174, 88, 0.05)');
      g.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(-0.22);
      [0.14, 0.24, 0.36].forEach((k, i) => {
        ctx.beginPath();
        ctx.ellipse(0, 0, W * k, W * k * 0.42, 0, 0, Math.PI * 2);
        ctx.strokeStyle = i === 0 ? 'rgba(240, 190, 104, 0.32)' : 'rgba(236, 238, 244, 0.08)';
        ctx.lineWidth = i === 0 ? 1.2 : 1;
        ctx.stroke();
      });
      ctx.restore();
    } catch (e) {}
    window.YAZISIZ = prev;
    if (!azH() && !document.hidden) raf = requestAnimationFrame(ciz);
  };
  raf = requestAnimationFrame(ciz);
  const ro = new ResizeObserver(boy); ro.observe(cv.parentElement);
  cleanup.push(() => { if (raf) cancelAnimationFrame(raf); ro.disconnect(); });
}

home = function () {
  navMark('m');
  document.body.className = 'bento-ana';
  const son = SON.al();
  const toplamAyet = Object.keys(S.ayet).length;
  const toplamAlinti = Object.keys(S.quotes).length;
  const olcu3 = ['Teoriye dayanmama', 'Metinde açık atıf', 'Metinlerin karşılaştırılması'].map(b => S.olculer.find(o => o.baslik === b));
  const hedefKonu = son || S.sections.find(s => s.id === 'demir') || S.sections[0];

  $('app').innerHTML = `<div class="studio">
    <section class="hero-bento" aria-label="Öne çıkan">
      <div class="hb-stage">
        <canvas id="heroCv" aria-hidden="true"></canvas>
        <div class="hb-vig" aria-hidden="true"></div>
        <div class="hb-icerik">
          <h1>Kur'an <span>Mucizeleri</span></h1>
          <p>${S.sections.length} etkileşimli konu: her birinde üç boyutlu sahne, canlı inceleme simülasyonu, birebir kaynak alıntıları ve eleştirel itirazlar.</p>
          <div class="hb-cta">
            <button type="button" class="cta-metal" id="kesifGit">Vitrini Keşfet ↓</button>
            <a class="cta-ghost" href="${yol('giris')}">Üç Temel Ölçü</a>
          </div>
        </div>
      </div>
      <aside class="hb-ray" aria-label="Yöntem ve özet">
        <div class="bento-card ray-olcu">
          <h2>Değerlendirme Ölçüleri</h2>
          <ul>${olcu3.map(o => `<li><i></i><div><b>${esc(o.baslik)}</b>${esc(o.aciklama.split('.')[0] + '.')}</div></li>`).join('')}</ul>
        </div>
        <div class="bento-card ray-ozet">
          <div class="st-k"><span>Konu</span><b>${S.sections.length}</b></div>
          <div class="st-k"><span>Ayet</span><b>${toplamAyet}</b></div>
          <div class="st-k"><span>Alıntı</span><b>${toplamAlinti}</b></div>
          <div class="st-k"><span>Soru & İtiraz</span><b>${TUMSORU.length}</b></div>
        </div>
        <a class="ray-git" href="${yol(hedefKonu.id)}">
          <div><span>${son ? 'Kaldığınız yerden' : 'Öne çıkan 3D sahne'}</span><b>${esc(hedefKonu.baslik)}</b></div>
          <em aria-hidden="true">→</em>
        </a>
      </aside>
    </section>

    <section id="vitrin">
      <div class="vit-bas">
        <div>
          <h2>Konu Vitrini</h2>
          <p>Kategoriye göre süzün veya sure, ayet ve kavram arayın.</p>
        </div>
        <div class="mod-sw" role="group" aria-label="Görünüm">
          <button type="button" data-g="konu">Konular</button>
          <button type="button" data-g="soru">Sorular ve İtirazlar</button>
        </div>
      </div>
      <div class="arac-bar">
        <div class="ara-kutu"><input id="q7" type="search" autocomplete="off" placeholder="Konu, sure, ayet veya itiraz ara…" value="${esc(aranan7)}" aria-label="Konu, sure, ayet veya itiraz ara"></div>
        <div class="kat-filtre" id="kf7" role="group" aria-label="Kategori filtresi">
          ${['Tümü', ...GRUP].map(g => `<button type="button" data-f="${esc(g)}">${esc(g)}</button>`).join('')}
        </div>
      </div>
      <p id="say" aria-live="polite"></p>
      <div class="bento-grid" id="konular7">
        ${S.sections.map(s => `<a class="bk" href="${yol(s.id)}" data-g="${esc(s.grup)}" data-t="${esc(O.duz(s.baslik + ' ' + s.kisa + ' ' + s.grup + ' ' + refOf(s.hero)))}">
          <div class="bk-media">${kartMedya(s)}<span class="bk-ref">${esc(refOf(s.hero))}</span></div>
          <div class="bk-body"><span class="bk-grp">${esc(s.grup)}</span><b>${esc(s.baslik)}</b><span class="ozet">${esc(s.kisa)}</span></div>
        </a>`).join('')}
      </div>
      <div id="sorular" hidden>
        ${S.sections.map(s => `<section data-id="${s.id}" data-g="${esc(s.grup)}"><h3><a href="${yol(s.id)}">${esc(s.baslik)}</a></h3>${s.sorular.map(([q, a], j) => `<details class="sr" data-j="${j}" data-t="${esc(O.duz(s.baslik + ' ' + q + ' ' + a))}"><summary>${esc(q)}</summary><p>${esc(a)}</p><p class="sr-a">«${O.meal(s)}» <span>${esc(refOf(s.hero))} · Diyanet Vakfı</span></p><a href="${yol(s.id)}">Ayeti ve 3D sahneyi aç →</a></details>`).join('')}</section>`).join('')}
      </div>
      <p id="bos7" hidden style="color:var(--soft);padding:24px 0">Bu aramayla eşleşen bir konu veya soru bulunamadı.</p>
    </section>
    <div class="imza-ft" aria-hidden="true"><span>Kur'an Mucizeleri</span></div>
  </div>`;

  heroTuval($('heroCv'));
  $('kesifGit').addEventListener('click', () => $('vitrin').scrollIntoView({ behavior: azH() ? 'auto' : 'smooth', block: 'start' }));

  const sur = () => {
    const t = O.duz(aranan7.trim());
    let nk = 0, ns = 0;
    document.querySelectorAll('#konular7 .bk').forEach(el => {
      const okG = filtre7 === 'Tümü' || el.dataset.g === filtre7;
      const okT = !t || el.dataset.t.includes(t);
      el.hidden = !(okG && okT);
      if (!el.hidden) nk++;
    });
    document.querySelectorAll('#sorular section').forEach(sec => {
      const okG = filtre7 === 'Tümü' || sec.dataset.g === filtre7;
      let m = 0;
      sec.querySelectorAll('.sr').forEach(d => {
        const ok = okG && (!t || d.dataset.t.includes(t));
        d.hidden = !ok;
        if (ok) m++;
      });
      sec.hidden = !m;
      ns += m;
    });
    $('konular7').hidden = t ? !nk : gorunum7 !== 'konu';
    $('sorular').hidden = t ? !ns : gorunum7 !== 'soru';
    $('say').textContent = t ? `${nk} konu, ${ns} soru bulundu` : (filtre7 !== 'Tümü' && gorunum7 === 'konu' ? `${nk} konu listeleniyor` : '');
    $('bos7').hidden = (nk + ns) > 0;
    document.querySelectorAll('.mod-sw button').forEach(b => b.setAttribute('aria-pressed', b.dataset.g === gorunum7));
    document.querySelectorAll('#kf7 button').forEach(b => b.setAttribute('aria-pressed', b.dataset.f === filtre7));
  };
  $('q7').addEventListener('input', e => { aranan7 = e.target.value; sur(); });
  document.querySelector('.mod-sw').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { gorunum7 = b.dataset.g; sur(); } });
  $('kf7').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { filtre7 = b.dataset.f; sur(); } });
  $('vitrin').addEventListener('click', e => {
    const a = e.target.closest('a'); if (!a) return;
    anaY7 = scrollY;
    const d = a.closest('.sr');
    acikSoru7 = d ? +d.dataset.j : null;
  });
  sur();
  if (anaY7) { const y = anaY7; anaY7 = 0; requestAnimationFrame(() => scrollTo({ top: y, behavior: 'instant' })); }
  O.listeKur(KATLAR7);
};

section = function (s, i) {
  navMark('m');
  document.body.className = 'bento-konu';
  SON.yaz(s.id);
  const j0 = acikSoru7; acikSoru7 = null;
  const on = S.sections[i - 1], son = S.sections[i + 1], z = O.zaman(s), sv = O.sahneVar(s);
  const D = s.id === 'demir' ? O.demirAnlati() : null;
  const anlData = ANLATIM[s.id];
  const B = [
    sv && ['b-anlat', '3D Sahne'],
    O.modVar(s) && ['b-mod', 'İnceleyin'],
    D && ['b-kelime', 'Demir'],
    anlData && ['anlatim', 'Ayrıntılı Anlatım'],
    ['b-kay', 'Kaynaklar'],
    ['b-itiraz', 'İtirazlar']
  ].filter(Boolean);

  const anlHtml = anlData
    ? `<section class="blm an an-bento" id="anlatim"><h2>Ayrıntılı anlatım</h2><div class="an-ic"><nav class="an-toc" aria-label="Bölüm başlıkları">${anlData.bolumler.map((b, k) => `<a href="#ab${k}">${esc(b.baslik)}</a>`).join('')}</nav><div class="an-govde">${anlData.bolumler.map((b, k) => `<h3 id="ab${k}">${esc(b.baslik)}</h3>${b.paragraflar.map(p => `<p>${esc(p.m)}${p.k && p.k.length ? ` <span class="ank">${p.k.map(no => `<a href="#ak${no}" data-ak="${no}" aria-label="Kaynak ${no}">${no}</a>`).join('')}</span>` : ''}</p>${p.ayet ? `<blockquote class="an-a">«${esc(p.parca)}» <small>${esc(refOf([p.ayet]))} · Meal: Türkiye Diyanet Vakfı</small></blockquote>` : ''}`).join('')}`).join('')}<details class="an-k" id="anK"><summary>Bu anlatımın kaynakları (${anlData.kaynaklar.length})</summary><ol>${anlData.kaynaklar.map((k, idx) => `<li id="ak${idx + 1}" tabindex="-1">${k.url ? `<a href="${esc(k.url)}" target="_blank" rel="noopener noreferrer">${esc(k.ad)}</a>` : esc(k.ad)}</li>`).join('')}</ol></details></div></div></section>`
    : '';

  $('app').innerHTML = `<div class="srt" id="srt"><div><button type="button" class="srt-a" id="srtA"><b>${esc(refOf(s.hero))}</b> <span>${MARK[s.id] ? `«…${esc(MARK[s.id])}…»` : `«${esc(S.ayet[s.hero[0]].tr)}»`}</span></button><nav aria-label="Bölümler">${B.map(([k, a]) => `<button type="button" data-b="${k}">${a}</button>`).join('')}</nav></div></div>
    <article class="kon7">
      <header class="bas7">
        <div>
          <p class="grp7">${esc(s.grup)} · ${esc(refOf(s.hero))}</p>
          <h1>${esc(s.baslik)}</h1>
          <p class="hook">${esc(s.kisa)}</p>
          <p class="intro">${esc(s.lead)}</p>
        </div>
        <div class="mushaf-kutu ay7" id="ay7">
          <p class="ar" lang="ar" dir="rtl">${O.ar(s)}</p>
          <p class="tr">«${O.meal(s)}»</p>
          <p class="ref">${esc(refOf(s.hero))} · Meal: Türkiye Diyanet Vakfı</p>
          ${O.ayetVar(s) ? `<details class="dig"><summary>Bu konuda geçen ayetler</summary>${O.digerAyetler(s)}</details>` : ''}
        </div>
      </header>
      ${sv ? `<section class="blm gor${s.id === 'rum' ? ' gor-rum' : ''}" id="b-anlat">${O.sahne(s)}<p class="note">Çizimler temsilîdir.</p></section>` : ''}
      ${z ? `<section class="blm" id="b-zaman">${z}</section>` : ''}
      ${O.modVar(s) ? `<section class="blm" id="b-mod">${O.modBaslik(s)}${O.mod(s)}</section>` : ''}
      ${D ? `<section class="blm dan dan-4" id="b-kelime">${D.map(h => `<div>${h}</div>`).join('')}</section>` : ''}
      ${anlHtml}
      <section class="ter7" aria-label="Kaynaklar ve itirazlar">
        <div id="b-kay"><h2>Kitaplardan, birebir</h2>${O.alintilar(s).join('')}<details class="dahas"><summary>Kaynak kitaplar (${O.kaynakSay(s)})</summary>${O.kaynakca(s)}</details></div>
        <div id="b-itiraz" class="it5"><h2>Sorular ve itirazlar</h2><p class="lede">Neyin kesin, neyin yorum ya da aktarma olduğunu ayırmak anlatılanı güçlendirir.</p>${O.sorular(s, j0 ?? 0)}${D ? `<p class="dan-s">${esc(D.soru)}</p>` : ''}</div>
      </section>
      ${PAYLAS()}
      <nav class="sir7" aria-label="Diğer konular">
        ${on ? `<a href="${yol(on.id)}">${KRESIM[on.id] ? `<img src="${KRESIM[on.id]}" alt="" width="72" height="72">` : `<span class="sir7-ph" lang="ar">${esc(S.ayet[on.hero[0]].ar.split(' ')[0])}</span>`}<span><small>← Önceki</small><b>${esc(on.baslik)}</b></span></a>` : '<span></span>'}
        ${son ? `<a href="${yol(son.id)}">${KRESIM[son.id] ? `<img src="${KRESIM[son.id]}" alt="" width="72" height="72">` : `<span class="sir7-ph" lang="ar">${esc(S.ayet[son.hero[0]].ar.split(' ')[0])}</span>`}<span><small>Sonraki →</small><b>${esc(son.baslik)}</b></span></a>` : `<a href="${yol('')}"><span><small>Son konu</small><b>Vitrine Dön</b></span></a>`}
      </nav>
    </article>
    <div class="imza-ft" aria-hidden="true"><span>Kur'an Mucizeleri</span></div>`;

  O.anlatimBagla(s);
  paylasInit(s, i);
  O.modAc(s);
  O.sahneAc(s);
  O.listeKur(KATLAR7);
  O.tuslar(e => {
    if ($('liste').open) return 'dur';
    if (O.sahneTus(e)) return true;
    if (e.key === 'ArrowRight' && son) { git(son.id); return true; }
    if (e.key === 'ArrowLeft' && on) { git(on.id); return true; }
    return false;
  });
  const srt = $('srt'), ay = $('ay7'), BE = B.map(([k]) => $(k)), dug = [...srt.querySelectorAll('nav button')];
  $('srtA').addEventListener('click', () => scrollTo({ top: 0, behavior: azH() ? 'auto' : 'smooth' }));
  srt.querySelector('nav').addEventListener('click', e => { const b = e.target.closest('button'); if (b) $(b.dataset.b).scrollIntoView({ behavior: azH() ? 'auto' : 'smooth', block: 'start' }); });
  let bek = 0;
  const bak = () => {
    bek = 0;
    const on_ = ay.getBoundingClientRect().bottom < 64;
    srt.classList.toggle('var', on_);
    srt.inert = !on_;
    let k = -1;
    BE.forEach((e, j) => { if (e && e.getBoundingClientRect().top < innerHeight * 0.42) k = j; });
    dug.forEach((b, j) => b.setAttribute('aria-current', j === k));
  };
  const onS = () => { if (!bek) bek = requestAnimationFrame(bak); };
  addEventListener('scroll', onS, { passive: true });
  cleanup.push(() => { removeEventListener('scroll', onS); cancelAnimationFrame(bek); });
  bak();
};
demirPage = section;
{ const a = about; about = function () { document.body.className = 'hak'; a(); O.listeKur(KATLAR7); }; }
