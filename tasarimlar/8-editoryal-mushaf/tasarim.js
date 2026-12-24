/* ================= 8 · KİL & KOR — EDİTORYAL MUSHAF, 114 SURE UFKU & DİYALEKTİK KİTAP =================
   Mushaf sırası, 114 sure ufuk cetveli, çift çizgili .cetvel ayet levhası, çerçeveli 3D plaka ve
   50/50 yan yana Kaynaklar / İtirazlar terazisi. */

const SIRALI = S.sections.map((s, i) => ({ s, i, sure: +s.hero[0].split(':')[0], ayet: +s.hero[0].split(':')[1] }))
  .sort((a, b) => a.sure - b.sure || a.ayet - b.ayet);
const GRUP8 = [...new Set(S.sections.map(s => s.grup))];
const KATLAR8 = GRUP8.map(ad => ({ ad, konular: S.sections.filter(s => s.grup === ad) }));
const azH8 = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
let fihMod = 'mushaf', fihAra = '';

home = function () {
  navMark('m');
  document.body.className = 'fihrist-ana';
  const olcu = ['Teoriye dayanmama', 'Metinde açık atıf', 'Metinlerin karşılaştırılması'].map(b => S.olculer.find(o => o.baslik === b));
  const bk = S.quotes['tr-bilim-kitabi-degil'];
  const varOlan = new Map();
  SIRALI.forEach(x => { if (!varOlan.has(x.sure)) varOlan.set(x.sure, []); varOlan.get(x.sure).push(x); });

  const satir = x => `<a class="fs" href="${yol(x.s.id)}" data-t="${esc(O.duz(x.s.baslik + ' ' + x.s.kisa + ' ' + x.s.grup + ' ' + refOf(x.s.hero)))}">
    <span class="fs-im">${KRESIM[x.s.id] ? `<img src="${KRESIM[x.s.id]}" alt="" width="68" height="68">` : `<span lang="ar">${esc(S.ayet[x.s.hero[0]].ar.split(' ')[0])}</span>`}</span>
    <span class="fs-r">${esc(refOf(x.s.hero))}</span>
    <span class="fs-b">${esc(x.s.baslik)}</span>
    <span class="fs-k">${esc(x.s.kisa)}</span>
    <span class="fs-a" lang="ar" dir="rtl" aria-hidden="true">${esc(S.ayet[x.s.hero[0]].ar.split(' ').slice(0, 3).join(' '))}…</span>
  </a>`;

  $('app').innerHTML = `<div class="fih-wrap">
    <section class="ed-hero">
      <div>
        <h1>Metinde başlar,<br><span class="kor">ölçüyle</span> tartılır.</h1>
        <p class="ed-lead">${S.sections.length} konu, mushaftaki sure sırasına göre dizildi. Her sayfada ayetin kendisi, üç boyutlu gözlem plakası, birebir kaynaklar ve eleştirel itirazlar yan yana durur.</p>
        <div class="ed-cta">
          <a class="ed-btn" href="${yol('giris')}">Önce Ölçüleri Oku</a>
          <a class="ed-link" href="#fihrist">114 Sure Fihristine İn ↓</a>
        </div>
      </div>
      <div class="ed-sag">
        <blockquote class="ed-alinti">“${esc(bk.metin)}”<small>${esc(S.kisa[bk.kaynak])}, s. ${esc(bk.sayfa)}</small></blockquote>
        <div class="ed-olculer">${olcu.map(o => `<div><b>${esc(o.baslik)}</b><span>${esc(o.aciklama)}</span></div>`).join('')}</div>
      </div>
    </section>

    <section class="serit" aria-label="114 sure ufuk cetveli">
      <div class="serit-ust">
        <h2>114 Sure Ufku</h2>
        <output id="srY8">İşaretli surelerden birini seçerek o suredeki konulara doğrudan atlayın.</output>
      </div>
      <div class="serit-c" id="seritC8">
        ${Array.from({ length: 114 }, (_, k) => {
          const v = varOlan.get(k + 1);
          return v ? `<button type="button" class="v" data-sure="${k + 1}" style="--n:${v.length}" aria-label="${esc(SURE[k + 1])} suresi, ${v.length} konu"><i></i></button>` : '<span><i></i></span>';
        }).join('')}
      </div>
      <div class="serit-alt"><span>1. Fâtiha</span><span>57. Hadîd</span><span>114. Nâs</span></div>
    </section>

    <section id="fihrist">
      <div class="fih-a">
        <label><span class="vh">Fihristte ara</span><input id="q8" type="search" autocomplete="off" placeholder="Ara: demir, Rahmân, 55:19, embriyo…" value="${esc(fihAra)}"></label>
        <div class="sec8" role="group" aria-label="Sıralama">
          <button type="button" data-s="mushaf">Mushaf Sırası</button>
          <button type="button" data-s="konu">Katmanlar</button>
          <button type="button" data-s="soru">İtirazlar</button>
        </div>
      </div>
      <div class="fih-liste" id="liste8"></div>
      <p id="bos8" hidden style="color:var(--soft);padding:20px 0">Bu aramayla eşleşen bir kayıt bulunamadı.</p>
    </section>
  </div>
  <div class="imza-ft" aria-hidden="true"><span>Kur'an Mucizeleri</span></div>`;

  const dok = () => {
    const L = $('liste8');
    if (fihMod === 'mushaf') {
      L.innerHTML = [...varOlan].map(([n, v]) => `<section id="sr8-${n}"><h2><span class="sn">${n}</span>${esc(SURE[n])}</h2>${v.map(satir).join('')}</section>`).join('');
    } else if (fihMod === 'konu') {
      L.innerHTML = GRUP8.map(g => `<section><h2>${esc(g)}</h2>${SIRALI.filter(x => x.s.grup === g).map(satir).join('')}</section>`).join('');
    } else {
      L.innerHTML = S.sections.map(s => `<section class="sr8-sec"><h3><a href="${yol(s.id)}">${esc(s.baslik)} <span style="font-size:0.86rem;color:var(--faint);font-weight:500">· ${esc(refOf(s.hero))}</span></a></h3>${s.sorular.map(([q, a]) => `<details class="sr8-d" data-t="${esc(O.duz(s.baslik + ' ' + q + ' ' + a))}"><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}</section>`).join('');
    }
    document.querySelectorAll('.sec8 button').forEach(b => b.setAttribute('aria-pressed', b.dataset.s === fihMod));
    sur();
  };
  const sur = () => {
    const t = O.duz(fihAra.trim());
    let toplam = 0;
    document.querySelectorAll('#liste8 section').forEach(sec => {
      const items = sec.querySelectorAll('.fs, .sr8-d');
      let m = 0;
      items.forEach(e => {
        const ok = !t || e.dataset.t.includes(t);
        e.hidden = !ok;
        if (ok) m++;
      });
      sec.hidden = !m;
      toplam += m;
    });
    $('bos8').hidden = toplam > 0;
  };

  $('q8').addEventListener('input', e => { fihAra = e.target.value; sur(); });
  document.querySelector('.sec8').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { fihMod = b.dataset.s; dok(); } });
  const yakin = e => [...document.querySelectorAll('#seritC8 .v')]
    .map(b => { const r = b.getBoundingClientRect(); return [Math.abs(e.clientX - r.left - r.width / 2), b]; })
    .sort((a, b) => a[0] - b[0])[0][1];
  $('seritC8').addEventListener('pointermove', e => {
    const b = yakin(e);
    if (b) $('srY8').textContent = `${SURE[b.dataset.sure]} (${b.dataset.sure}): ` + varOlan.get(+b.dataset.sure).map(x => x.s.baslik).join(' · ');
  });
  $('seritC8').addEventListener('click', e => {
    const b = yakin(e); if (!b) return;
    fihAra = ''; $('q8').value = '';
    if (fihMod !== 'mushaf') { fihMod = 'mushaf'; dok(); }
    const sec = $('sr8-' + b.dataset.sure);
    if (sec) {
      document.querySelectorAll('#liste8 .sec-on').forEach(x => x.classList.remove('sec-on'));
      sec.classList.add('sec-on');
      sec.scrollIntoView({ block: 'center', behavior: azH8() ? 'auto' : 'smooth' });
    }
  });
  dok();
  O.listeKur(KATLAR8);
};

section = function (s) {
  navMark('m');
  document.body.className = 'fihrist-konu';
  const p = SIRALI.findIndex(x => x.s === s), on = SIRALI[p - 1], son = SIRALI[p + 1];
  const z = O.zaman(s), sv = O.sahneVar(s), D = s.id === 'demir' ? O.demirAnlati() : null;
  const A = O.alintilar(s);

  $('app').innerHTML = `<article class="kon8">
    <div class="k8-ust"><a href="${yol('')}">← 114 Sure Fihristi</a><span>${esc(s.grup)} · ${esc(refOf(s.hero))}</span></div>
    <header class="k8-bas">
      <small>${esc(refOf(s.hero))}</small>
      <h1>${esc(s.baslik)}</h1>
      <p class="hook">${esc(s.kisa)}</p>
      <p class="intro">${esc(s.lead)}</p>
    </header>
    <section class="k8-ayet mushaf-kutu">
      <p class="ar" lang="ar" dir="rtl">${O.ar(s)}</p>
      <p class="tr">«${O.meal(s)}»</p>
      <p class="ref">${esc(refOf(s.hero))} · Meal: Türkiye Diyanet Vakfı</p>
      ${O.ayetVar(s) ? `<details class="dig"><summary>Bu konuda geçen diğer ayetler</summary>${O.digerAyetler(s)}</details>` : ''}
    </section>
    ${sv ? `<section class="plaka${s.id === 'rum' ? ' gor-rum' : ''}" aria-label="Görsel gözlem plakası">${O.sahne(s)}<p class="note">Çizimler temsilîdir.</p></section>` : ''}
    ${z ? `<section class="blm">${z}</section>` : ''}
    ${O.modVar(s) ? `<section class="blm">${O.modBaslik(s)}${O.mod(s)}</section>` : ''}
    ${D ? `<section class="blm dan dan-k8">${D.map(h => `<div>${h}</div>`).join('')}</section>` : ''}
    ${ANLATIM[s.id] ? `<div class="an-ed">${O.anlatim(s)}</div>` : ''}
    <section class="terazi" aria-label="Kaynaklar ve itirazlar terazisi">
      <div class="t-sol"><h2>Kitaplardan, birebir</h2>${A.join('')}<details class="kay" style="border-top:1px solid var(--line);padding-top:10px"><summary style="cursor:pointer;font-weight:600">Kaynak kitaplar (${O.kaynakSay(s)})</summary>${O.kaynakca(s)}</details></div>
      <div class="t-sag"><h2>Sorular ve itirazlar</h2><p class="lede">Neyin kesin, neyin yorum ya da aktarma olduğunu ayırmak anlatılanı güçlendirir.</p>${O.sorular(s, 0)}${D ? `<p class="dan-s">${esc(D.soru)}</p>` : ''}</div>
    </section>
    ${PAYLAS()}
    <nav class="sir8" aria-label="Mushaf sırasına göre komşu konular">
      ${on ? `<a href="${yol(on.s.id)}"><span><small>← Mushafta önceki · ${esc(refOf(on.s.hero))}</small><b>${esc(on.s.baslik)}</b></span></a>` : '<span></span>'}
      ${son ? `<a href="${yol(son.s.id)}"><span><small>Mushafta sonraki · ${esc(refOf(son.s.hero))} →</small><b>${esc(son.s.baslik)}</b></span></a>` : `<a href="${yol('')}"><span><small>Son konu</small><b>Fihriste Dön</b></span></a>`}
    </nav>
  </article>
  <div class="imza-ft" aria-hidden="true"><span>Kur'an Mucizeleri</span></div>`;

  O.anlatimBagla(s);
  paylasInit(s, S.sections.indexOf(s));
  O.modAc(s);
  O.sahneAc(s);
  O.listeKur(KATLAR8);
  O.tuslar(e => {
    if ($('liste').open) return 'dur';
    if (O.sahneTus(e)) return true;
    if (e.key === 'ArrowRight' && son) { git(son.s.id); return true; }
    if (e.key === 'ArrowLeft' && on) { git(on.s.id); return true; }
    return false;
  });
};
demirPage = section;
{ const a = about; about = function () { document.body.className = 'hak'; a(); O.listeKur(KATLAR8); }; }
