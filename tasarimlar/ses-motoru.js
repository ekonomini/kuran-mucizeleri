/* ================= SES MOTORU · Stüdyo akustik foley + 9 katman müze atmosferi + 128 kbps tilavet =================
   derle.py bu dosyayı uygulama bloğunun içine, `hashGel();route();` satırından hemen önce enjekte eder;
   bu yüzden `SFX`, `S`, `simdi`, `cleanup` aynı kapsamdan okunur. Eski `SFX` nesnesi yerinde değiştirilir
   (`Object.assign`), böylece app-*.js / ortak.js içindeki bütün çağrı noktaları (isOn, setOn, click, pop, tick,
   open, close, whoosh, ok, no, done, ambient, stopAmb) yeni motora gider; tek bir eski osilatör bip'i çalmaz.

   Zincir:  [AudioBuffer foley] → ses kazancı (±0.6 dB, ±2.5 % perde) → SFX veri yolu
            SFX veri yolu → sıcak low-shelf +2 dB @180 Hz → high-cut 5.5 kHz → kuru %86 ┐
                                                         └→ taş salon Convolver (%14) ┤
            9 katman oda tonu (-28 dB, tilavette -16 dB ducking) ───────────────────┼→ ana kazanç → güvenlik sınırlayıcı → çıkış
   Kur'an tilaveti HTMLAudioElement ile ayrı çalar (everyayah.com CORS'suz; Web Audio'ya bağlanmaz). */
(() => {
  if (typeof SFX === 'undefined' || !SFX) return;
  const W = window;
  const DOC = document;
  const AC_CTOR = W.AudioContext || W.webkitAudioContext;
  const EN = DOC.documentElement.lang === 'en';
  const ROOT = () => W.KM_ROOT || './';
  const LS = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  };
  const kacis = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const simdiId = () => { try { return simdi; } catch (e) { return DOC.documentElement.dataset.sayfa || ''; } };

  const L = EN ? {
    kariSec: 'Choose reciter', kariH: 'Reciter · 128 kbps studio murattal', kariKisa: 'Reciter',
    kaynak: 'Audio: EveryAyah.com archive. Your choice is saved on this device.',
    tilGrup: 'Verse recitation', dinle: 'Listen', dinleUzun: 'Listen to the verses', duraklat: 'Pause', devam: 'Resume',
    hata: 'Could not load · check your connection', tekrar: 'Retry'
  } : {
    kariSec: 'Kârî seç', kariH: 'Kârî · 128 kbps stüdyo murattal', kariKisa: 'Kârî',
    kaynak: 'Ses: EveryAyah.com arşivi. Seçiminiz bu cihazda saklanır.',
    tilGrup: 'Ayet tilaveti', dinle: 'Dinle', dinleUzun: 'Ayetleri dinle', duraklat: 'Duraklat', devam: 'Devam',
    hata: 'Yüklenemedi · bağlantıyı denetleyin', tekrar: 'Yeniden dene'
  };

  /* ------------------------------------------------------------------ Kârîler (doğrulanmış 128 kbps / 44.1 kHz) */
  const KARI = [
    { dir: 'Husary_128kbps', tr: 'Mahmud Halil el-Husarî', en: 'Mahmoud Khalil Al-Husary', kisa: ['Husarî', 'Al-Husary'],
      not: ['Murattal · tane tane, berrak tecvid', 'Murattal · measured, crystal-clear tajweed'] },
    { dir: 'Alafasy_128kbps', tr: 'Mişari Raşid el-Afâsî', en: 'Mishary Rashid Alafasy', kisa: ['Afâsî', 'Alafasy'],
      not: ['Murattal · sıcak, akıcı stüdyo kaydı', 'Murattal · warm, flowing studio recording'] },
    { dir: 'Minshawy_Murattal_128kbps', tr: 'Muhammed Sıddık el-Minşâvî', en: 'Mohamed Siddiq El-Minshawy', kisa: ['Minşâvî', 'Minshawy'],
      not: ['Murattal · derin, klasik', 'Murattal · deep, classical'] }
  ];
  const ESKI_DIR = ['Yasser_Ad-Dussary_128kbps'];
  const ESKI_AD = ['Yâsir ed-Dûserî', 'Yasser Al-Dosari'];
  let kari = KARI.find(k => k.dir === LS.get('km_kari')) || KARI[0];
  const kariAd = k => (EN ? k.en : k.tr);
  const kariKisa = k => k.kisa[EN ? 1 : 0];
  const taban = () => 'https://everyayah.com/data/' + kari.dir + '/';
  const ayetUrl = key => taban() + String(key).split(':').map(x => x.padStart(3, '0')).join('') + '.mp3';
  W.KM_KARI_TABAN = taban; // derle.py patch_app kancası: eski sabit klasör yerine bu çağrılır

  /* ------------------------------------------------------------------ motor durumu */
  const FOLEY = ['click', 'tab', 'step', 'open', 'close', 'chime'];
  // dosya tepe -6 dBFS; kazançlar gerçek çalım tepesini -18…-24 dBFS aralığına oturtur
  const SEV = { click: 0.20, tick: 0.063, tab: 0.224, pop: 0.224, step: 0.25, whoosh: 0.16, open: 0.224, close: 0.224,
    chime: 0.178, ok: 0.178, done: 0.126, no: 0.20, acilis: 0.10 };
  const SOGUMA = { click: 40, tick: 85, tab: 60, pop: 60, step: 110, whoosh: 240, open: 90, close: 90, chime: 260, ok: 260, done: 400, no: 160, acilis: 400 };
  const ONCELIK = { click: 1, tick: 1, tab: 2, pop: 2, no: 2, step: 3, whoosh: 3, open: 3, close: 3, chime: 4, ok: 4, done: 4, acilis: 4 };
  const ATM = Math.pow(10, -28 / 20);   // -28 dB oda tonu yatağı
  const DUCK = Math.pow(10, -16 / 20);  // tilavette -16 dB

  let on = LS.get('ses') === '1';
  let ac = null, N = null, yuk = null, atmK = null;
  const buf = {};
  const sonCal = {};
  let jest = { t: 0, p: 0 };
  let seri = { t: 0, n: 0 };
  let sonPerde = 0;
  let sonKullanici = 0;   // son gerçek kullanıcı jesti (otomatik tick fırtınasını susturmak için)
  let acilisT = 0;
  let bekleyen = null;

  const rampa = (p, v, tc) => { if (!ac) return; try { p.setTargetAtTime(v, ac.currentTime, tc); } catch (e) { p.value = v; } };

  const kur = () => {
    if (ac || !AC_CTOR) return ac;
    try { ac = new AC_CTOR({ latencyHint: 'interactive' }); } catch (e) { try { ac = new AC_CTOR(); } catch (e2) { ac = null; return null; } }
    const c = ac;
    const lim = c.createDynamicsCompressor();
    lim.threshold.value = -14; lim.knee.value = 6; lim.ratio.value = 12; lim.attack.value = 0.002; lim.release.value = 0.09;
    const ana = c.createGain(); ana.gain.value = 0.0001;
    ana.connect(lim); lim.connect(c.destination);

    const sfx = c.createGain(); sfx.gain.value = 1;
    const sicak = c.createBiquadFilter(); sicak.type = 'lowshelf'; sicak.frequency.value = 180; sicak.gain.value = 2;
    const kes = c.createBiquadFilter(); kes.type = 'lowpass'; kes.frequency.value = 5500; kes.Q.value = 0.5;
    sfx.connect(sicak); sicak.connect(kes);
    const kuru = c.createGain(); kuru.gain.value = 0.86;
    const konv = c.createConvolver(); konv.normalize = true;
    const islak = c.createGain(); islak.gain.value = 0.14;
    kes.connect(kuru); kuru.connect(ana);
    kes.connect(konv); konv.connect(islak); islak.connect(ana);

    const atm = c.createGain(); atm.gain.value = 0.0001;   // açık/kapalı + görünürlük
    const duk = c.createGain(); duk.gain.value = 1;        // tilavet ducking
    atm.connect(duk); duk.connect(ana);
    const atmIslak = c.createGain(); atmIslak.gain.value = 0.22;
    duk.connect(atmIslak); atmIslak.connect(konv);
    N = { ana, sfx, konv, atm, duk };
    return c;
  };

  const coz = ab => new Promise((ok, no) => {
    try { const p = ac.decodeAudioData(ab, ok, no); if (p && p.then) p.then(ok, no); } catch (e) { no(e); }
  });
  const yukle = () => {
    if (yuk || !kur()) return yuk;
    const al = ad => fetch(ROOT() + 'assets/ses/' + ad + '.wav', { cache: 'force-cache' })
      .then(r => { if (!r.ok) throw new Error(String(r.status)); return r.arrayBuffer(); })
      .then(coz)
      .then(b => { if (ad === 'ir-stone') N.konv.buffer = b; else buf[ad] = b; })
      .catch(() => {});
    yuk = Promise.all(FOLEY.concat('ir-stone').map(al)).then(bosalt);
    return yuk;
  };
  const uyan = () => {
    const c = kur(); if (!c) return null;
    if (c.state === 'suspended' && on && !DOC.hidden) c.resume().then(bosalt, () => {});
    yukle();
    return c;
  };

  /* ------------------------------------------------------------------ foley çalıcı (insanlaştırma + hakem) */
  const cal = (ad, tur, o) => {
    o = o || {};
    if (!on || DOC.hidden) return;
    const now = performance.now();
    const k = tur || ad;
    const pri = ONCELIK[k] || 1;
    // tek jest hakemi: 48 ms içinde eşit/düşük öncelikli ikinci çağrı yutulur
    if (now - jest.t < 48 && pri <= jest.p) return;
    if (now - (sonCal[k] || 0) < (SOGUMA[k] || 40)) return;
    const c = ac;
    const b = buf[ad];
    if (!c || c.state !== 'running' || !b) { bekleyen = { ad, tur, o, t: now }; uyan(); return; }
    jest = { t: now, p: pri };
    sonCal[k] = now;
    seri.n = now - seri.t < 170 ? Math.min(6, seri.n + 1) : 0;
    seri.t = now;
    const src = c.createBufferSource();
    src.buffer = b;
    let perde = (Math.random() * 2 - 1) * 0.025;
    if (Math.abs(perde - sonPerde) < 0.006) perde = -perde || 0.012; // ardışık aynı perde gelmez
    sonPerde = perde;
    src.playbackRate.value = (o.hiz || 1) * (1 + perde);
    const g = c.createGain();
    const db = (Math.random() * 2 - 1) * 0.6;
    g.gain.value = (o.sev != null ? o.sev : (SEV[k] || 0.2)) * Math.pow(10, db / 20) * Math.pow(0.84, seri.n);
    let uc = g;
    const zincir = [g];
    if (o.lp) {
      const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = o.lp; f.Q.value = 0.6;
      uc.connect(f); uc = f; zincir.push(f);
    }
    if (c.createStereoPanner) {
      const p = c.createStereoPanner(); p.pan.value = o.pan != null ? o.pan : (Math.random() * 2 - 1) * 0.1;
      uc.connect(p); uc = p; zincir.push(p);
    }
    src.connect(g); uc.connect(N.sfx);
    src.onended = () => { try { src.disconnect(); zincir.forEach(n => n.disconnect()); } catch (e) {} };
    src.start(c.currentTime + 0.003);
  };
  function bosalt() {
    const b = bekleyen; bekleyen = null;
    if (b && performance.now() - b.t < 900 && ac && ac.state === 'running' && buf[b.ad]) cal(b.ad, b.tur, b.o);
  }

  /* ------------------------------------------------------------------ hedef sınıflandırıcı (window capture, document'tan önce) */
  let hedef = null, hedefT = 0;
  const jestKaydet = () => { sonKullanici = performance.now(); if (on) uyan(); };
  W.addEventListener('pointerdown', jestKaydet, true);
  W.addEventListener('keydown', jestKaydet, true);
  W.addEventListener('input', jestKaydet, true);
  W.addEventListener('click', e => { hedef = e.target; hedefT = performance.now(); }, true);
  const SINIF = [
    // gezinme bağlantılarında tek ses: ardından gelen whoosh (taş/parşömen geçişi) yeter
    ['none', 'input[type=range], #sesG, .dur, .kom, .tml-k a, .ust nav a, .ust .ad, .drk-u a, #liste a'],
    ['step', '.dio-thumb, .dz-i, .dz-g, .dz-b, .der button[data-q]'],
    ['open', '#tumu, #kariG, .km-til-s'],
    ['close', '#liK'],
    ['tab', '.seg button, [role=tab], [role=radio], .steps button, .sart-i, .tl button, .chips button, .bar, #mod .ib, .km-til-b']
  ];
  const tikla = () => {
    const el = hedef && performance.now() - hedefT < 80 && hedef.closest ? hedef : null;
    if (el) {
      for (const [tur, sec] of SINIF) {
        if (el.closest(sec)) {
          if (tur === 'none') return;
          if (tur === 'step') return cal('step', 'step');
          if (tur === 'open') return cal('open', 'open');
          if (tur === 'close') return cal('close', 'close');
          return cal('tab', 'tab');
        }
      }
    }
    cal('click', 'click');
  };

  /* ------------------------------------------------------------------ 9 katman "Gökten Yere" müze oda tonu */
  // lp: ana alçak geçiren, lp2: dik ikinci kademe, nz: gürültü kazancı, br: kahverengi/pembe oranı,
  // sub/f/f2: saf sinüs alt rezonanslar, lfo/la/lf: nefes hızı, genlik ve filtre derinliği, hv/hf: hava bandı
  const KATMAN = [
    { lp: 520, lp2: 900, q: 0.9, nz: 0.62, br: 0.80, sub: 0.040, f: 110, f2: 220, lfo: 0.06, la: 0.00, lf: 60, hv: 0.05, hf: 2000 },  // 0 Temeller · arşiv sıcaklığı
    { lp: 260, lp2: 420, q: 0.6, nz: 0.28, br: 1.00, sub: 0.500, f: 55, f2: 82.5, lfo: 0.05, la: 0.12, lf: 30, hv: 0.00, hf: 2000 },  // 1 Uzay · 55/82.5 Hz alt beşli
    { lp: 900, lp2: 1500, q: 0.5, nz: 0.75, br: 0.45, sub: 0.000, f: 55, f2: 82.5, lfo: 0.07, la: 0.00, lf: 220, hv: 0.18, hf: 340 }, // 2 Atmosfer · ipek esinti
    { lp: 1100, lp2: 1800, q: 0.5, nz: 0.65, br: 0.40, sub: 0.080, f: 110, f2: 165, lfo: 0.13, la: 0.00, lf: 300, hv: 0.20, hf: 420 }, // 3 Dağlar · sırt havası
    { lp: 1300, lp2: 2000, q: 0.5, nz: 0.55, br: 0.50, sub: 0.050, f: 146.8, f2: 220, lfo: 0.09, la: 0.00, lf: 260, hv: 0.16, hf: 520 }, // 4 Canlılar · organik hava
    { lp: 240, lp2: 420, q: 0.7, nz: 0.30, br: 0.90, sub: 0.420, f: 65, f2: 97.5, lfo: 0.933, la: 0.85, lf: 30, hv: 0.00, hf: 2000 }, // 5 İnsan · 56 BPM alt sıcaklık
    { lp: 250, lp2: 600, q: 1.0, nz: 0.80, br: 0.85, sub: 0.060, f: 41.2, f2: 61.8, lfo: 0.11, la: 0.20, lf: 70, hv: 0.00, hf: 2000 }, // 6 Deniz · boğuk hidrofon
    { lp: 210, lp2: 360, q: 0.8, nz: 0.55, br: 1.00, sub: 0.380, f: 48, f2: 72, lfo: 0.06, la: 0.22, lf: 40, hv: 0.00, hf: 2000 },     // 7 Yerin altı · toprak rezonansı
    { lp: 700, lp2: 1200, q: 0.6, nz: 0.50, br: 0.65, sub: 0.070, f: 98, f2: 146.8, lfo: 0.08, la: 0.00, lf: 120, hv: 0.08, hf: 1200 } // 8 Tarih · sığınak havası
  ];
  let qHedef = 0;

  const gurultu = (c, kahve) => {
    const sr = c.sampleRate, Lb = Math.floor(sr * 6), F = Math.floor(sr * 0.08);
    const b = c.createBuffer(2, Lb, sr);
    for (let ch = 0; ch < 2; ch++) {
      const a = new Float32Array(Lb + F);
      let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0, y = 0, m = 0;
      for (let i = 0; i < a.length; i++) {
        const w = Math.random() * 2 - 1;
        if (kahve) { y = 0.996 * y + w * 0.06; a[i] = y; }
        else {
          b0 = 0.99886 * b0 + w * 0.0555179; b1 = 0.99332 * b1 + w * 0.0750759; b2 = 0.969 * b2 + w * 0.153852;
          b3 = 0.8665 * b3 + w * 0.3104856; b4 = 0.55 * b4 + w * 0.5329522; b5 = -0.7616 * b5 - w * 0.016898;
          a[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.11; b6 = w * 0.115926;
        }
        m += a[i];
      }
      m /= a.length;
      let p = 0;
      for (let i = 0; i < a.length; i++) { a[i] -= m; p = Math.max(p, Math.abs(a[i])); }
      const s = p ? 0.9 / p : 1;
      const d = b.getChannelData(ch);
      for (let i = 0; i < Lb; i++) d[i] = a[i] * s;
      // eşit güçlü döngü geçişi: d[Lb-1] → d[0] kesintisiz (DC pop yok)
      for (let i = 0; i < F; i++) { const r = i / F; d[i] = (a[i] * Math.sin(r * Math.PI / 2) + a[Lb + i] * Math.cos(r * Math.PI / 2)) * s; }
    }
    return b;
  };

  const atmKur = () => {
    if (atmK || !ac || !N) return atmK;
    const c = ac;
    const ps = c.createBufferSource(); ps.buffer = gurultu(c, false); ps.loop = true;
    const bs = c.createBufferSource(); bs.buffer = gurultu(c, true); bs.loop = true;
    const pg = c.createGain(), bg = c.createGain();
    const hp = c.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 28; hp.Q.value = 0.7;
    const lp = c.createBiquadFilter(); lp.type = 'lowpass';
    const lp2 = c.createBiquadFilter(); lp2.type = 'lowpass'; lp2.Q.value = 0.6;
    const nz = c.createGain();
    ps.connect(pg); bs.connect(bg); pg.connect(hp); bg.connect(hp); hp.connect(lp); lp.connect(lp2); lp2.connect(nz); nz.connect(N.atm);
    const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = 0.7;
    const hv = c.createGain(); ps.connect(bp); bp.connect(hv); hv.connect(N.atm);
    const o1 = c.createOscillator(), o2 = c.createOscillator(); o1.type = 'sine'; o2.type = 'sine';
    const o2g = c.createGain(); o2g.gain.value = 0.55;
    const sub = c.createGain(); sub.gain.value = 0;
    o1.connect(sub); o2.connect(o2g); o2g.connect(sub); sub.connect(N.atm);
    const lfo = c.createOscillator(); lfo.type = 'sine';
    const la = c.createGain(); la.gain.value = 0; lfo.connect(la); la.connect(sub.gain);
    const lf = c.createGain(); lf.gain.value = 0; lfo.connect(lf); lf.connect(lp.frequency);
    [ps, bs, o1, o2, lfo].forEach(n => n.start());
    atmK = { pg, bg, lp, lp2, nz, bp, hv, o1, o2, sub, lfo, la, lf };
    katmanUygula(0.01);
    return atmK;
  };
  const katmanUygula = tc => {
    if (!atmK || !ac) return;
    const K = KATMAN[qHedef] || KATMAN[0];
    const t = tc == null ? 0.65 : tc;
    rampa(atmK.lp.frequency, K.lp, t); rampa(atmK.lp.Q, K.q, t); rampa(atmK.lp2.frequency, K.lp2, t);
    rampa(atmK.pg.gain, 1 - K.br, t); rampa(atmK.bg.gain, K.br, t);
    rampa(atmK.nz.gain, K.nz, t);
    rampa(atmK.bp.frequency, K.hf, t); rampa(atmK.hv.gain, K.hv, t);
    rampa(atmK.o1.frequency, K.f, t); rampa(atmK.o2.frequency, K.f2, t);
    rampa(atmK.sub.gain, K.sub, t);
    rampa(atmK.lfo.frequency, K.lfo, t);
    rampa(atmK.la.gain, K.sub * K.la, t);
    rampa(atmK.lf.gain, K.lf, t);
  };
  const katmanBul = () => {
    const d = DOC.querySelector('.der [aria-current="true"]');
    if (d && d.dataset.q != null) return Math.max(0, Math.min(8, +d.dataset.q || 0));
    const m = DOC.querySelector('.der-m');
    if (m) { const i = [...m.children].findIndex(x => x.classList.contains('on')); if (i >= 0) return Math.min(8, i); }
    return 0;
  };
  const katmanTazele = () => {
    const q = katmanBul();
    if (q !== qHedef) { qHedef = q; katmanUygula(); }
  };
  // tasarım motoru aria-current'ı kendi rAF'ında günceller; biz ondan sonra (60 ms) okuruz
  let kayT = 0;
  W.addEventListener('scroll', () => {
    if (!on || kayT) return;
    kayT = setTimeout(() => { kayT = 0; katmanTazele(); }, 60);
  }, { passive: true });

  /* ------------------------------------------------------------------ seviye, görünürlük, ducking */
  let askiT = 0;
  const seviye = () => {
    if (!ac || !N) return;
    const acik = on && !DOC.hidden;
    rampa(N.ana.gain, acik ? 0.9 : 0.0001, acik ? 0.08 : 0.06);
    rampa(N.atm.gain, acik ? ATM : 0.0001, acik ? 0.6 : 0.05);
    clearTimeout(askiT);
    if (acik) {
      if (ac.state !== 'running') ac.resume().then(bosalt, () => {});
      atmKur(); katmanTazele();
    } else {
      askiT = setTimeout(() => { if (!(on && !DOC.hidden) && ac && ac.state === 'running') ac.suspend().catch(() => {}); }, 220);
    }
  };
  DOC.addEventListener('visibilitychange', seviye);

  const izlenen = new Set();
  let geciciDuk = 0, dukT = 0;
  const tilavetVar = () => { for (const a of izlenen) { if (!a.paused && !a.ended) return true; } return false; };
  const dukGuncelle = () => {
    if (!ac || !N) return;
    const d = tilavetVar() || performance.now() < geciciDuk;
    rampa(N.duk.gain, d ? DUCK : 1, d ? 0.25 : 0.8);
    clearTimeout(dukT);
    if (!d) return;
    dukT = setTimeout(dukGuncelle, 1200);
  };
  const sesAc = (a, ms) => {
    clearTimeout(a._kmF);
    const t0 = performance.now(), v0 = 0.02;
    a.volume = v0;
    const adim = () => {
      const k = Math.min(1, (performance.now() - t0) / (ms || 90));
      a.volume = v0 + (1 - v0) * k * k * (3 - 2 * k);
      if (k < 1) a._kmF = setTimeout(adim, 15);
    };
    adim();
  };
  const sesKapat = (a, ms, sonra) => {
    clearTimeout(a._kmF);
    const t0 = performance.now(), v0 = a.volume;
    const adim = () => {
      const k = Math.min(1, (performance.now() - t0) / (ms || 110));
      a.volume = Math.max(0, v0 * (1 - k * k * (3 - 2 * k)));
      if (k < 1 && !DOC.hidden) a._kmF = setTimeout(adim, 15);
      else { a.pause(); a.volume = 1; if (sonra) sonra(); }
    };
    adim();
  };
  const izle = a => {
    if (!a || izlenen.has(a)) return;
    izlenen.add(a);
    ['play', 'playing', 'pause', 'ended', 'emptied', 'error'].forEach(ev => a.addEventListener(ev, () => {
      if (ev === 'playing') sesAc(a, 90);
      dukGuncelle();
    }));
  };
  // eski MODS oynatıcıları (Mü'minûn 84-89, Nâs 1-6) her ayetten önce bu olayı fırlatır
  const EA = /^https:\/\/everyayah\.com\/data\/([^/]+)\/(\d{6}\.mp3)(?:[?#].*)?$/;
  DOC.addEventListener('ses-basla', e => {
    const a = e.detail;
    if (!a || typeof a.play !== 'function') return;
    const m = EA.exec(a.src || '');
    if (m && m[1] !== kari.dir) a.src = taban() + m[2]; // patch_app yoksa yedek yükseltme
    izle(a);
    geciciDuk = performance.now() + 2500;
    dukGuncelle();
  });

  /* ------------------------------------------------------------------ eski SFX'in yerinde değiştirilmesi */
  const api = {
    isOn: () => on,
    setOn(b) {
      on = !!b;
      LS.set('ses', on ? '1' : '0');
      if (on) { acilisT = performance.now(); uyan(); }
      seviye();
    },
    click: tikla,
    tick: () => {
      // yalnız kullanıcı etkileşimine bağlı tıklar; rAF kaynaklı otomatik fırtına (pulsar vb.) susar
      if (performance.now() - sonKullanici > 1200) return;
      cal('click', 'tick', { hiz: 1.12, lp: 1800, pan: 0 });
    },
    pop: () => {
      if (performance.now() - acilisT < 400) return cal('chime', 'acilis', { pan: 0 }); // #sesG ilk açılış: -22 dB bronz
      cal('tab', 'pop', { hiz: 1.03 });
    },
    open: () => cal('open', 'open'),
    close: () => cal('close', 'close'),
    whoosh: () => cal('step', 'whoosh', { hiz: 0.92, lp: 1600, pan: 0 }),
    ok: () => cal('chime', 'ok', { pan: 0 }),
    done: () => cal('chime', 'done', { hiz: 0.95, pan: 0 }),
    no: () => cal('close', 'no', { hiz: 0.82, pan: 0 }),
    step: () => cal('step', 'step'),
    tab: () => cal('tab', 'tab'),
    chime: () => cal('chime', 'chime', { pan: 0 }),
    stopAmb() {
      // eski kod tilavet başlarken ambiyansı öldürürdü; şimdi -16 dB ducking
      geciciDuk = performance.now() + 2500;
      dukGuncelle();
    },
    ambient() {
      setTimeout(sayfaHazir, 0);
    },
    katman: q => { qHedef = Math.max(0, Math.min(8, q | 0)); katmanUygula(); },
    kari: () => kari.dir,
    // QA / hata ayıklama: salt-okunur motor durumu
    durum: () => ({ on, ctx: ac ? ac.state : null, foley: Object.keys(buf), ir: !!(N && N.konv.buffer), atmosfer: !!atmK,
      katman: qHedef, duck: N ? +N.duk.gain.value.toFixed(3) : null, kari: kari.dir })
  };
  Object.assign(SFX, api);
  W.SFX = SFX;

  /* ------------------------------------------------------------------ kârî seçici popover */
  let pop = null, capa = null;
  const popKur = () => {
    if (pop) return pop;
    pop = DOC.createElement('div');
    pop.id = 'kariP';
    pop.className = 'km-kari';
    pop.setAttribute('role', 'dialog');
    pop.setAttribute('aria-label', L.kariH);
    pop.hidden = true;
    pop.innerHTML = `<p class="km-kari-h">${kacis(L.kariH)}</p><div class="km-kari-l" role="radiogroup" aria-label="${kacis(L.kariSec)}">${KARI.map(k =>
      `<button type="button" role="radio" data-k="${k.dir}" aria-checked="false" tabindex="-1"><span class="km-kari-o" aria-hidden="true"></span><span class="km-kari-t"><b>${kacis(kariAd(k))}</b><small>${kacis(k.not[EN ? 1 : 0])} · 128 kbps</small></span></button>`).join('')}</div><p class="km-kari-n">${kacis(L.kaynak)}</p>`;
    DOC.body.appendChild(pop);
    pop.addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (b) { kariSec(b.dataset.k); popKapa(true); } });
    pop.addEventListener('keydown', e => {
      const R = [...pop.querySelectorAll('[role=radio]')];
      const i = R.indexOf(DOC.activeElement);
      if (e.key === 'Escape') { e.preventDefault(); popKapa(true); return; }
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        const j = (Math.max(0, i) + (e.key === 'ArrowDown' ? 1 : R.length - 1)) % R.length;
        R[j].focus();
      }
      if (e.key === 'Tab') { e.preventDefault(); popKapa(true); }
    });
    return pop;
  };
  const popIsaretle = () => {
    if (!pop) return;
    pop.querySelectorAll('[role=radio]').forEach(b => {
      const s = b.dataset.k === kari.dir;
      b.setAttribute('aria-checked', String(s));
      b.tabIndex = s ? 0 : -1;
    });
  };
  const popYerlestir = () => {
    if (!pop || pop.hidden || !capa) return;
    const r = capa.getBoundingClientRect();
    const pw = Math.min(330, innerWidth - 24);
    pop.style.width = pw + 'px';
    const ph = pop.offsetHeight;
    let left = Math.min(innerWidth - pw - 12, Math.max(12, r.right - pw));
    let top = r.bottom + 8;
    if (top + ph > innerHeight - 12 && r.top - ph - 8 > 12) top = r.top - ph - 8;
    pop.style.left = Math.round(left) + 'px';
    pop.style.top = Math.round(top) + 'px';
  };
  const disTik = e => { if (pop && !pop.contains(e.target) && !(capa && capa.contains(e.target))) popKapa(false); };
  const kaydirKapa = () => popKapa(false);
  const popAc = c => {
    popKur(); popIsaretle();
    if (capa && capa !== c) capa.setAttribute('aria-expanded', 'false');
    capa = c;
    pop.hidden = false;
    c.setAttribute('aria-expanded', 'true');
    popYerlestir();
    const sec = pop.querySelector('[aria-checked=true]');
    if (sec) sec.focus({ preventScroll: true });
    DOC.addEventListener('pointerdown', disTik, true);
    W.addEventListener('resize', popYerlestir);
    W.addEventListener('scroll', kaydirKapa, { passive: true });
  };
  function popKapa(odak) {
    if (!pop || pop.hidden) return;
    pop.hidden = true;
    DOC.removeEventListener('pointerdown', disTik, true);
    W.removeEventListener('resize', popYerlestir);
    W.removeEventListener('scroll', kaydirKapa);
    if (capa) { capa.setAttribute('aria-expanded', 'false'); if (odak && capa.isConnected) capa.focus({ preventScroll: true }); }
    if (!odak) cal('close', 'close');
  }
  const popDegistir = c => (pop && !pop.hidden && capa === c ? popKapa(true) : popAc(c));
  // sahne / konu ok tuşları (O.tuslar, capture) popover içindeyken sayfayı değiştirmesin
  W.addEventListener('keydown', e => {
    if (pop && !pop.hidden && pop.contains(DOC.activeElement) && /^Arrow/.test(e.key)) {
      e.stopImmediatePropagation();
    }
  }, true);

  const kariG = () => {
    const sag = DOC.querySelector('.ust-sag');
    if (!sag || DOC.getElementById('kariG')) return;
    const b = DOC.createElement('button');
    b.type = 'button';
    b.id = 'kariG';
    b.setAttribute('aria-haspopup', 'dialog');
    b.setAttribute('aria-expanded', 'false');
    b.setAttribute('aria-controls', 'kariP');
    b.setAttribute('aria-label', L.kariSec + ': ' + kariAd(kari));
    b.title = L.kariSec;
    b.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M3.5 6.2c2.9-1.5 5.7-1.4 8.5.6 2.8-2 5.6-2.1 8.5-.6v11.6c-2.9-1.4-5.7-1.3-8.5.7-2.8-2-5.6-2.1-8.5-.7z"/><path d="M12 6.8v11.7"/></svg>';
    const sg = DOC.getElementById('sesG');
    if (sg && sg.parentNode === sag) sg.insertAdjacentElement('afterend', b); else sag.appendChild(b);
    b.addEventListener('click', () => popDegistir(b));
  };

  /* ------------------------------------------------------------------ metin güncelleme (eski kârî adları) */
  const kacRx = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const ADRX = new RegExp(ESKI_AD.concat(KARI.map(k => k.tr), KARI.map(k => k.en)).map(kacRx).join('|'), 'g');
  const DIRRX = new RegExp(ESKI_DIR.concat(KARI.map(k => k.dir)).map(kacRx).join('|'), 'g');
  const metinDuzelt = () => {
    DOC.querySelectorAll('#moDn, #fisilti').forEach(kok => {
      const w = DOC.createTreeWalker(kok, NodeFilter.SHOW_TEXT);
      while (w.nextNode()) {
        const n = w.currentNode, t = n.data;
        const y = t.replace(DIRRX, kari.dir).replace(ADRX, kariAd(kari));
        if (y !== t) n.data = y;
      }
    });
  };

  /* ------------------------------------------------------------------ .mushaf-kutu tilavet çubuğu (41 konu) */
  const PL = 'M8 5v14l11-7z', PA = 'M7 5h3.5v14H7zM13.5 5H17v14h-3.5z';
  const tilavetKur = () => {
    const kutu = DOC.querySelector('.mushaf-kutu');
    if (!kutu || kutu.querySelector('.km-til')) return;
    let s = null;
    try { s = S.sections.find(x => x.id === simdiId()); } catch (e) { s = null; }
    const KS = s && Array.isArray(s.hero) ? s.hero.filter(k => /^\d{1,3}:\d{1,3}$/.test(k)) : [];
    if (!KS.length) return;
    const w = DOC.createElement('div');
    w.className = 'km-til';
    w.setAttribute('role', 'group');
    w.setAttribute('aria-label', L.tilGrup);
    w.innerHTML = `<button type="button" class="km-til-b" aria-pressed="false" aria-label="${kacis(L.dinleUzun)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${PL}" fill="currentColor"/></svg></button>
      <span class="km-til-m"><b class="km-til-d">${kacis(L.dinle)}</b><span class="km-til-k"></span></span>
      <span class="km-til-t" aria-hidden="true"><i></i></span>
      <span class="km-til-n" aria-live="polite"></span>
      <button type="button" class="km-til-s" aria-haspopup="dialog" aria-expanded="false" aria-controls="kariP">${kacis(L.kariKisa)}</button>`;
    kutu.appendChild(w);
    const btn = w.querySelector('.km-til-b'), ic = btn.querySelector('path'), dl = w.querySelector('.km-til-d'),
      kl = w.querySelector('.km-til-k'), dol = w.querySelector('.km-til-t i'), sy = w.querySelector('.km-til-n'), ks = w.querySelector('.km-til-s');
    const au = new Audio(); au.preload = 'none';
    const isit = new Audio(); isit.preload = 'auto';
    let cur = -1, play = false, eskidi = false, hatali = false;
    const etiket = () => { kl.textContent = kariKisa(kari) + ' · 128 kbps'; };
    const ui = () => {
      btn.setAttribute('aria-pressed', String(play));
      btn.setAttribute('aria-label', play ? L.duraklat : L.dinleUzun);
      ic.setAttribute('d', play ? PA : PL);
      dl.textContent = play ? L.duraklat : (hatali ? L.tekrar : (cur >= 0 ? L.devam : L.dinle));
      w.classList.toggle('calar', play);
      w.classList.toggle('hatali', hatali && !play);
      if (hatali && !play) sy.textContent = L.hata;
      else if (cur >= 0 && KS.length > 1) sy.textContent = (cur + 1) + ' / ' + KS.length;
      else sy.textContent = '';
    };
    const ilerle = () => {
      const f = au.duration > 0 ? Math.min(1, au.currentTime / au.duration) : 0;
      dol.style.transform = 'scaleX(' + (cur < 0 ? 0 : ((cur + f) / KS.length)).toFixed(4) + ')';
    };
    const baslat = () => {
      hatali = false;
      DOC.dispatchEvent(new CustomEvent('ses-basla', { detail: au }));
      au.play().then(ui).catch(e => {
        if (e && e.name === 'AbortError') return;
        play = false; hatali = true; ui();
      });
    };
    const git = i => {
      if (i >= KS.length) { play = false; cur = -1; ilerle(); ui(); return; }
      cur = i; eskidi = false;
      au.src = ayetUrl(KS[i]);
      if (KS[i + 1]) isit.src = ayetUrl(KS[i + 1]);
      ilerle(); baslat(); ui();
    };
    btn.addEventListener('click', () => {
      if (play) { play = false; ui(); sesKapat(au, 110); return; }
      play = true;
      if (cur < 0 || au.ended) git(cur < 0 ? 0 : cur + 1);
      else if (eskidi || hatali || au.error || au.networkState === 3) git(cur);
      else { baslat(); ui(); }
    });
    ks.addEventListener('click', () => popDegistir(ks));
    au.addEventListener('timeupdate', ilerle);
    au.addEventListener('ended', () => { if (play) git(cur + 1); });
    const sus = e => { if (e.detail !== au && play) { play = false; au.pause(); ui(); } };
    const kariDegisti = () => { etiket(); if (cur >= 0) { if (play) git(cur); else eskidi = true; } };
    DOC.addEventListener('ses-basla', sus);
    DOC.addEventListener('km-kari', kariDegisti);
    etiket(); ui();
    try {
      cleanup.push(() => {
        DOC.removeEventListener('ses-basla', sus);
        DOC.removeEventListener('km-kari', kariDegisti);
        clearTimeout(au._kmF);
        au.pause(); au.removeAttribute('src'); isit.removeAttribute('src');
      });
    } catch (e) {}
  };

  function kariSec(dir) {
    const k = KARI.find(x => x.dir === dir);
    if (!k || k === kari) { popIsaretle(); return; }
    kari = k;
    LS.set('km_kari', k.dir);
    popIsaretle();
    const g = DOC.getElementById('kariG');
    if (g) g.setAttribute('aria-label', L.kariSec + ': ' + kariAd(kari));
    metinDuzelt();
    DOC.dispatchEvent(new CustomEvent('km-kari', { detail: k.dir }));
  }

  /* ------------------------------------------------------------------ #sw diorama adım gözlemcisi */
  let adimGoz = null;
  const adimBagla = () => {
    if (adimGoz) { adimGoz.disconnect(); adimGoz = null; }
    const hn = DOC.getElementById('hn');
    if (!hn || !W.MutationObserver) return;
    let son = hn.textContent;
    adimGoz = new MutationObserver(() => {
      const t = hn.textContent;
      if (t !== son) { son = t; api.step(); }
    });
    adimGoz.observe(hn, { childList: true, characterData: true, subtree: true });
  };

  /* ------------------------------------------------------------------ her rota sonrası */
  function sayfaHazir() {
    popKapa(false);
    kariG();
    tilavetKur();
    metinDuzelt();
    adimBagla();
    katmanTazele();
    if (on) seviye();
  }

  // kayıtlı tercih "açık" ise: tarayıcı sesi yalnız ilk dokunuşta başlatır
  const ilkJest = () => {
    W.removeEventListener('pointerdown', ilkJest, true);
    W.removeEventListener('keydown', ilkJest, true);
    if (on) { uyan(); seviye(); }
  };
  W.addEventListener('pointerdown', ilkJest, true);
  W.addEventListener('keydown', ilkJest, true);
  if (DOC.readyState !== 'loading') kariG(); else DOC.addEventListener('DOMContentLoaded', kariG, { once: true });
})();
