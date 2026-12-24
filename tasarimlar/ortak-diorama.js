/* ================= 2.5B WEBGL DİORAMA & ETKİLEŞİMLİ SVG ETİKET MOTORU =================
   Tüm 4 tasarımda (örnek 1–4) eski 2B kanvas çizimlerini (sahneBaslat / demirSahne)
   yüksek çözünürlüklü derinlik-paralaks WebGL2 diorama, atmosferik parçacık katmanı
   ve fare/dokunma/adım senkronlu jilet gibi SVG callout etiketleriyle değiştirir.
   (Rûm haritası MODS.rum üzerinde korunur; Tebbet & Kevser dini hassasiyet gereği
   temsili fotoğrafsız kutsal geometrik ışık sahnesi olarak sunulur.) */

(function () {
  const SACRED_IDS = new Set(['tebbet', 'kevser']);

  const THEME_MAP = {
    'dag-kazik': 'alpine', 'dag-hareket': 'alpine', 'yukselme': 'alpine', 'geri-donduren': 'alpine', 'yeralti': 'alpine',
    'berzah': 'ocean', 'dalga': 'ocean', 'sudan': 'ocean', 'bulut': 'ocean', 'aci': 'ocean',
    'demir': 'ember', 'tavan': 'ember', 'petrol': 'ember',
    'genisleme': 'cosmic', 'ayrilma': 'cosmic', 'yorunge': 'cosmic', 'direksiz': 'cosmic',
    'zaman': 'cosmic', 'pulsar': 'cosmic', 'gul': 'cosmic', 'uclar': 'cosmic', 'uyku': 'cosmic', 'yuvarlak': 'cosmic',
    'irem': 'desert', 'firavun': 'desert', 'hiyeroglif': 'desert', 'rum': 'desert',
    'korunmusluk': 'desert', 'meydan-okuma': 'desert', 'sayisal': 'desert', 'giris': 'desert',
    'embriyo': 'bio', 'meni': 'bio', 'on-lob': 'bio', 'ciftler': 'bio', 'ruzgar': 'bio',
    'ari': 'bio', 'orumcek': 'bio', 'parmak-izi': 'bio'
  };

  // [u, v] -> normalize görüntü koordinatları (0..1)
  // [lx, ly] -> etiket rozetinin konumu (sahne yüzdesi 0..1)
  const CURATED = {
    'dag-kazik': [
      { f: [0.47, 0.38], z: 1.04, p: [
        { u: 0.46, v: 0.25, lx: 0.63, ly: 0.23, t: 'DAĞLAR', s: 'Yüzey kütlesi ve zirveler' },
        { u: 0.50, v: 0.56, lx: 0.26, ly: 0.72, t: 'YER KABUĞU', s: 'Tortul kaya katmanları' }
      ]},
      { f: [0.54, 0.46], z: 1.08, p: [
        { u: 0.46, v: 0.24, lx: 0.29, ly: 0.22, t: 'DAĞLAR', s: 'Yüzeydeki görünen kesim' },
        { u: 0.77, v: 0.43, lx: 0.75, ly: 0.26, t: 'KAZIK', s: 'Gömülü sabitleyici · Nebe 78:7' }
      ]},
      { f: [0.50, 0.62], z: 1.15, p: [
        { u: 0.50, v: 0.76, lx: 0.72, ly: 0.75, t: 'DERİN KÖK', s: 'İzostatik kök · mantoya uzanır' },
        { u: 0.33, v: 0.57, lx: 0.26, ly: 0.33, t: 'KABUK TABAKASI', s: 'Kıvrımlı kayaçlar' }
      ]},
      { f: [0.52, 0.52], z: 1.10, p: [
        { u: 0.47, v: 0.69, lx: 0.27, ly: 0.74, t: 'MANTO DENGESİ', s: 'Alt katman basıncı' },
        { u: 0.76, v: 0.44, lx: 0.76, ly: 0.29, t: 'ÇADIR KAZIĞI', s: 'Üstteki görünen, alttaki gömülü' }
      ]},
      { f: [0.49, 0.50], z: 1.05, p: [
        { u: 0.46, v: 0.25, lx: 0.27, ly: 0.24, t: 'ZİRVE', s: 'Denge sağlayan kütle' },
        { u: 0.50, v: 0.75, lx: 0.71, ly: 0.76, t: 'SABİTLEYİCİ KÖK', s: 'Gökten-yere kesit bakışı' }
      ]}
    ],
    'demir': [
      { f: [0.50, 0.50], z: 1.04, p: [
        { u: 0.50, v: 0.48, lx: 0.26, ly: 0.27, t: 'METEORİT', s: 'Kozmik demir-nikel çekirdeği' }
      ]},
      { f: [0.45, 0.44], z: 1.12, p: [
        { u: 0.38, v: 0.46, lx: 0.25, ly: 0.28, t: 'GÜNEŞ YETERSİZ', s: '15 milyon °C demire yetmez' }
      ]},
      { f: [0.62, 0.38], z: 1.14, p: [
        { u: 0.68, v: 0.32, lx: 0.72, ly: 0.25, t: 'DEV YILDIZ', s: 'Yaklaşık 3 milyar °C çekirdek' }
      ]},
      { f: [0.52, 0.48], z: 1.08, p: [
        { u: 0.76, v: 0.54, lx: 0.74, ly: 0.74, t: 'SÜPERNOVA', s: 'Patlama ile uzaya saçılım' }
      ]},
      { f: [0.55, 0.50], z: 1.15, p: [
        { u: 0.57, v: 0.45, lx: 0.73, ly: 0.28, t: 'KRİSTAL DOKU', s: 'Widmanstätten demir deseni' }
      ]},
      { f: [0.48, 0.52], z: 1.04, p: [
        { u: 0.44, v: 0.54, lx: 0.27, ly: 0.75, t: 'DEMİR İNDİRİLDİ', s: 'Hadîd 57:25 · dış uzay kökeni' }
      ]}
    ],
    'berzah': [
      { f: [0.36, 0.45], z: 1.08, p: [
        { u: 0.30, v: 0.39, lx: 0.26, ly: 0.25, t: 'TATLI / AZ TUZLU SU', s: 'Güneşli nehir & üst akıntı' }
      ]},
      { f: [0.50, 0.48], z: 1.12, p: [
        { u: 0.50, v: 0.48, lx: 0.72, ly: 0.26, t: 'BERZAH · ENGEL', s: 'Rahmân 55:20 · hemen karışmaz' }
      ]},
      { f: [0.64, 0.46], z: 1.10, p: [
        { u: 0.68, v: 0.46, lx: 0.73, ly: 0.74, t: 'TUZLU DENİZ', s: 'Yüksek yoğunluklu alt akıntı' }
      ]},
      { f: [0.50, 0.50], z: 1.08, p: [
        { u: 0.50, v: 0.40, lx: 0.27, ly: 0.24, t: 'YOĞUNLUK SINIRI', s: 'Haloklin kırılma kuşağı' },
        { u: 0.50, v: 0.72, lx: 0.72, ly: 0.76, t: 'BOĞAZ TABANI', s: 'Kayaç deniz eşiği' }
      ]},
      { f: [0.50, 0.48], z: 1.04, p: [
        { u: 0.32, v: 0.40, lx: 0.26, ly: 0.26, t: 'ATLANTİK', s: 'Düşük tuzluluk' },
        { u: 0.68, v: 0.44, lx: 0.74, ly: 0.26, t: 'AKDENİZ', s: 'Yüksek tuzluluk' }
      ]}
    ],
    'dalga': [
      { f: [0.48, 0.28], z: 1.10, p: [
        { u: 0.48, v: 0.24, lx: 0.27, ly: 0.23, t: 'YÜZEY DALGASI', s: 'Güneş ışığının ulaştığı katman' }
      ]},
      { f: [0.50, 0.49], z: 1.14, p: [
        { u: 0.52, v: 0.48, lx: 0.73, ly: 0.27, t: 'İÇ DALGA', s: 'Yoğunluk sınırında gizli dev dalga' }
      ]},
      { f: [0.50, 0.62], z: 1.10, p: [
        { u: 0.50, v: 0.70, lx: 0.28, ly: 0.75, t: 'KARANLIK DERİNLİK', s: 'Nûr 24:40 · üst üste karanlıklar' }
      ]},
      { f: [0.50, 0.48], z: 1.04, p: [
        { u: 0.48, v: 0.48, lx: 0.72, ly: 0.74, t: 'PİKNOKLİN', s: 'İki su katmanı arasındaki yüzey' }
      ]}
    ],
    'tavan': [
      { f: [0.50, 0.36], z: 1.08, p: [
        { u: 0.50, v: 0.25, lx: 0.27, ly: 0.23, t: 'KORUYUCU TAVAN', s: 'Enbiyâ 21:32 · atmosfer kalkanı' }
      ]},
      { f: [0.68, 0.28], z: 1.14, p: [
        { u: 0.72, v: 0.26, lx: 0.74, ly: 0.25, t: 'METEOR KALKANI', s: 'Sürtünmeyle zararsız yanma' }
      ]},
      { f: [0.35, 0.38], z: 1.12, p: [
        { u: 0.28, v: 0.34, lx: 0.27, ly: 0.73, t: 'MANYETOSFER', s: 'Güneş rüzgârlarını saptırır' }
      ]},
      { f: [0.50, 0.52], z: 1.04, p: [
        { u: 0.52, v: 0.58, lx: 0.72, ly: 0.75, t: 'YERYÜZÜ', s: 'Yaşam için korunmuş kubbe' }
      ]}
    ],
    'dag-hareket': [
      { f: [0.50, 0.36], z: 1.06, p: [
        { u: 0.58, v: 0.27, lx: 0.28, ly: 0.24, t: 'DAĞ SİLSİLESİ', s: 'Duruyor sanılan kütle' }
      ]},
      { f: [0.46, 0.62], z: 1.14, p: [
        { u: 0.44, v: 0.68, lx: 0.27, ly: 0.75, t: 'MANTO AKIMI', s: 'Kıtaları taşıyan yavaş hareket' }
      ]},
      { f: [0.56, 0.48], z: 1.10, p: [
        { u: 0.62, v: 0.46, lx: 0.74, ly: 0.27, t: 'FAY SINIRI', s: 'Levha hareketiyle yükselen dağlar' }
      ]},
      { f: [0.50, 0.50], z: 1.04, p: [
        { u: 0.50, v: 0.64, lx: 0.72, ly: 0.75, t: 'BULUT GİBİ GEÇİŞ', s: 'Neml 27:88 · tektonik sürüklenme' }
      ]}
    ],
    'embriyo': [
      { f: [0.22, 0.54], z: 1.14, p: [{ u: 0.18, v: 0.56, lx: 0.26, ly: 0.28, t: 'NUTFE', s: 'İlk mikroskobik damla' }] },
      { f: [0.38, 0.50], z: 1.14, p: [{ u: 0.38, v: 0.50, lx: 0.30, ly: 0.25, t: 'ALAKA', s: 'Rahim duvarına tutunan' }] },
      { f: [0.56, 0.46], z: 1.14, p: [{ u: 0.56, v: 0.46, lx: 0.66, ly: 0.25, t: 'MUDĞA', s: 'Çiğnenmiş et görünümü' }] },
      { f: [0.76, 0.42], z: 1.14, p: [{ u: 0.76, v: 0.42, lx: 0.73, ly: 0.74, t: 'İZÂM · KEMİK', s: 'Kıkırdak taslakların sertleşmesi' }] },
      { f: [0.52, 0.48], z: 1.03, p: [{ u: 0.74, v: 0.46, lx: 0.72, ly: 0.26, t: 'LAHM · DOKU', s: 'Mü’minûn 23:14 · gelişim sırası' }] }
    ],
    'yeralti': [
      { f: [0.50, 0.32], z: 1.08, p: [{ u: 0.50, v: 0.26, lx: 0.27, ly: 0.24, t: 'YAĞMUR VE KAYNAK', s: 'Zümer 39:21 · gökten inen su' }] },
      { f: [0.46, 0.56], z: 1.14, p: [{ u: 0.42, v: 0.58, lx: 0.26, ly: 0.74, t: 'GEÇİRİMLİ KAYA', s: 'Kireçtaşı süzülme katmanı' }] },
      { f: [0.60, 0.62], z: 1.14, p: [{ u: 0.62, v: 0.62, lx: 0.73, ly: 0.74, t: 'AKİFER', s: 'Doğal yeraltı su deposu' }] },
      { f: [0.50, 0.48], z: 1.04, p: [{ u: 0.55, v: 0.52, lx: 0.72, ly: 0.26, t: 'PINARLAR', s: 'Yeraltından yüzeye çıkış' }] }
    ],
    'petrol': [
      { f: [0.50, 0.30], z: 1.08, p: [{ u: 0.48, v: 0.26, lx: 0.27, ly: 0.24, t: 'YEŞİL HAVZA', s: 'Önceki canlı ve bitki örtüsü' }] },
      { f: [0.50, 0.54], z: 1.12, p: [{ u: 0.52, v: 0.52, lx: 0.73, ly: 0.26, t: 'GEÇİRİMSİZ KAPAK', s: 'Antiklinal kayaç tuzağı' }] },
      { f: [0.52, 0.66], z: 1.16, p: [{ u: 0.52, v: 0.68, lx: 0.28, ly: 0.75, t: 'HAM PETROL', s: 'Sıkışmış karanlık organik rezerv' }] },
      { f: [0.50, 0.50], z: 1.04, p: [{ u: 0.52, v: 0.66, lx: 0.72, ly: 0.75, t: 'A’LÂ 87:4-5', s: 'Karanlık çör çöpe dönüşüm' }] }
    ],
    'irem': [
      { f: [0.50, 0.36], z: 1.08, p: [{ u: 0.50, v: 0.30, lx: 0.27, ly: 0.24, t: 'SÜTUNLU İREM', s: 'Fecr 89:7 · yükselen sütunlar' }] },
      { f: [0.50, 0.62], z: 1.14, p: [{ u: 0.48, v: 0.65, lx: 0.28, ly: 0.75, t: 'GÖMÜLÜ KATMAN', s: 'Kum altındaki antik yapı temelleri' }] },
      { f: [0.58, 0.48], z: 1.10, p: [{ u: 0.64, v: 0.48, lx: 0.73, ly: 0.27, t: 'ARABİSTAN ÇÖLÜ', s: 'Ubar / Şisr kazı analojisi' }] },
      { f: [0.50, 0.48], z: 1.04, p: [{ u: 0.50, v: 0.35, lx: 0.72, ly: 0.74, t: 'ZAMANLA ÖRTÜLEN ŞEHİR', s: 'Kum tabakaları altında izler' }] }
    ],
    'firavun': [
      { f: [0.28, 0.46], z: 1.12, p: [{ u: 0.26, v: 0.42, lx: 0.26, ly: 0.26, t: 'KIZILDENİZ', s: 'Suların kapandığı kıyı kesiti' }] },
      { f: [0.66, 0.48], z: 1.14, p: [{ u: 0.68, v: 0.46, lx: 0.73, ly: 0.26, t: 'KRALLAR VADİSİ', s: '1881 / 1898 kraliyet buluntuları' }] },
      { f: [0.52, 0.56], z: 1.06, p: [{ u: 0.62, v: 0.60, lx: 0.72, ly: 0.75, t: 'KORUNAN BEDEN', s: 'Yûnus 10:92 · tarihsel ibret' }] }
    ],
    'genisleme': [
      { f: [0.50, 0.46], z: 1.04, p: [{ u: 0.50, v: 0.44, lx: 0.27, ly: 0.25, t: 'ZÂRİYÂT 51:47', s: '“Elbette genişleticiyiz”' }] },
      { f: [0.46, 0.50], z: 1.12, p: [{ u: 0.42, v: 0.50, lx: 0.27, ly: 0.74, t: 'GÖKADALAR', s: 'Birbirinden uzaklaşan uzay dokusu' }] },
      { f: [0.58, 0.42], z: 1.10, p: [{ u: 0.64, v: 0.36, lx: 0.73, ly: 0.26, t: '1929 · HUBBLE', s: 'Gözlemle doğrulanan genişleme' }] }
    ],
    'yorunge': [
      { f: [0.50, 0.46], z: 1.05, p: [{ u: 0.50, v: 0.46, lx: 0.27, ly: 0.25, t: 'FELEK', s: 'Yâsîn 36:40 · kendi yörüngesi' }] },
      { f: [0.60, 0.44], z: 1.12, p: [{ u: 0.62, v: 0.42, lx: 0.73, ly: 0.27, t: 'GALAKTİK HAREKET', s: 'Güneş’in de kendi rotası var' }] }
    ],
    'pulsar': [
      { f: [0.50, 0.46], z: 1.06, p: [{ u: 0.50, v: 0.46, lx: 0.28, ly: 0.25, t: 'TÂRIK 86:1-3', s: '“Vuran, kapıyı çalan” yıldız' }] },
      { f: [0.60, 0.36], z: 1.14, p: [{ u: 0.62, v: 0.34, lx: 0.73, ly: 0.27, t: 'DÜZENLİ VURUŞ', s: '1967 · radyo sinyal demeti' }] }
    ],
    'zaman': [
      { f: [0.50, 0.48], z: 1.05, p: [{ u: 0.50, v: 0.48, lx: 0.28, ly: 0.26, t: 'YEVM', s: 'Gün veya uzun zaman dönemi' }] },
      { f: [0.58, 0.42], z: 1.12, p: [{ u: 0.64, v: 0.40, lx: 0.73, ly: 0.74, t: 'GÖRELİLİK', s: 'Zaman gözlemciye göre değişir' }] }
    ],
    'on-lob': [
      { f: [0.38, 0.44], z: 1.12, p: [{ u: 0.34, v: 0.42, lx: 0.27, ly: 0.25, t: 'ÖN LOB · NÂSİYE', s: 'Alak 96:15-16 · karar ve planlama' }] },
      { f: [0.54, 0.48], z: 1.06, p: [{ u: 0.52, v: 0.48, lx: 0.73, ly: 0.74, t: 'SİNİR AĞI', s: 'Prefrontal korteks bağlantıları' }] }
    ],
    'parmak-izi': [
      { f: [0.50, 0.48], z: 1.08, p: [{ u: 0.50, v: 0.48, lx: 0.27, ly: 0.25, t: 'BENÂN · PARMAK UCU', s: 'Kıyâme 75:4 · benzersiz kıvrımlar' }] },
      { f: [0.56, 0.56], z: 1.14, p: [{ u: 0.58, v: 0.56, lx: 0.73, ly: 0.74, t: 'KİŞİYE ÖZGÜ', s: 'Bireysel iz yapısı' }] }
    ],
    'hiyeroglif': [
      { f: [0.50, 0.46], z: 1.08, p: [{ u: 0.50, v: 0.34, lx: 0.27, ly: 0.25, t: 'ANTİK KABARTMA', s: 'Üç katmanlı taş yazıt analojisi' }] },
      { f: [0.50, 0.62], z: 1.12, p: [{ u: 0.50, v: 0.66, lx: 0.73, ly: 0.75, t: '1822 ÇÖZÜM', s: 'Dilin yeniden okunması' }] }
    ],
    'ari': [
      { f: [0.50, 0.46], z: 1.06, p: [{ u: 0.50, v: 0.46, lx: 0.27, ly: 0.25, t: 'İŞÇİ ARILAR', s: 'Nahl 16:68-69 · dişi kip fiiller' }] },
      { f: [0.60, 0.58], z: 1.12, p: [{ u: 0.62, v: 0.60, lx: 0.73, ly: 0.75, t: 'PETEK GEOMETRİSİ', s: 'Altıgen verimli mimari' }] }
    ],
    'korunmusluk': [
      { f: [0.50, 0.48], z: 1.05, p: [{ u: 0.50, v: 0.44, lx: 0.28, ly: 0.25, t: 'ERKEN MUSHAFLAR', s: 'Hicr 15:9 · ilk yüzyıl yazmaları' }] },
      { f: [0.58, 0.56], z: 1.10, p: [{ u: 0.60, v: 0.60, lx: 0.73, ly: 0.74, t: 'KARBON TESTİ', s: 'Parşömen tarih aralıkları' }] }
    ]
  };

  function getStepSpec(id, stepIdx, stepMeta) {
    const isEn = document.documentElement.lang === 'en';
    const list = CURATED[id];
    const cleanT = (stepMeta && (stepMeta.t || stepMeta.n) || '').split('·')[0].trim().slice(0, 26);
    const cleanS = (stepMeta && stepMeta.n && stepMeta.t ? stepMeta.n : (stepMeta && stepMeta.k ? stepMeta.k.split('·')[0].trim() : '')).slice(0, 44);
    if (list && list.length) {
      const base = list[Math.min(stepIdx, list.length - 1)];
      if (!isEn) return base;
      // İngilizce sayfalarda Türkçe etiket sızmasın; kamera ve pin koordinatları korunur
      const first = (base.p && base.p[0]) || { u: base.f[0], v: base.f[1], lx: 0.27, ly: 0.25 };
      return {
        f: base.f,
        z: base.z,
        p: cleanT ? [{ u: first.u, v: first.v, lx: first.lx, ly: first.ly, t: cleanT, s: cleanS }] : []
      };
    }
    // Diğer konular için SAHNE_METIN'den deterministik sinematik odak & etiket
    const angles = [
      { f: [0.48, 0.46], z: 1.04, u: 0.46, v: 0.44, lx: 0.27, ly: 0.25 },
      { f: [0.55, 0.44], z: 1.10, u: 0.58, v: 0.44, lx: 0.73, ly: 0.26 },
      { f: [0.45, 0.54], z: 1.12, u: 0.42, v: 0.56, lx: 0.27, ly: 0.74 },
      { f: [0.54, 0.54], z: 1.09, u: 0.56, v: 0.58, lx: 0.73, ly: 0.74 }
    ];
    const a = angles[stepIdx % angles.length];
    return {
      f: a.f,
      z: a.z,
      p: cleanT ? [{ u: a.u, v: a.v, lx: a.lx, ly: a.ly, t: cleanT, s: cleanS }] : []
    };
  }

  function buildSacredSvg() {
    const rays = [];
    for (let i = 0; i < 8; i++) {
      const ang = i * 45;
      rays.push(`<rect x="120" y="120" width="160" height="160" fill="none" stroke="rgba(224,178,98,0.38)" stroke-width="1" transform="rotate(${ang} 200 200)"/>`);
    }
    return `<svg class="dio-sacred-svg" viewBox="0 0 400 400" aria-hidden="true">
      <circle cx="200" cy="200" r="184" fill="none" stroke="rgba(224,178,98,0.22)" stroke-width="1" stroke-dasharray="3 7"/>
      <circle cx="200" cy="200" r="144" fill="none" stroke="rgba(224,178,98,0.32)" stroke-width="1.2"/>
      <circle cx="200" cy="200" r="113" fill="none" stroke="rgba(224,178,98,0.18)" stroke-width="1"/>
      ${rays.join('')}
      <circle cx="200" cy="200" r="76" fill="none" stroke="rgba(224,178,98,0.28)" stroke-width="1"/>
    </svg>`;
  }

  // WebGL Shader kaynakları
  const VS_SRC = `
    attribute vec2 aPos;
    varying vec2 vUv;
    void main() {
      vUv = aPos * 0.5 + 0.5;
      gl_Position = vec4(aPos, 0.0, 1.0);
    }
  `;

  const FS_SRC = `
    precision mediump float;
    varying vec2 vUv;
    uniform sampler2D uImg;
    uniform sampler2D uDepth;
    uniform vec2 uRes;
    uniform vec2 uImgSize;
    uniform vec2 uPointer;
    uniform vec2 uFocus;
    uniform float uZoom;
    uniform float uTime;
    uniform float uStrength;

    vec2 coverUv(vec2 uv, vec2 res, vec2 imgSize, float zoom, vec2 focus) {
      vec2 screen = res / max(res.y, 1.0);
      vec2 tex = imgSize / max(imgSize.y, 1.0);
      float sAsp = screen.x / max(screen.y, 0.001);
      float tAsp = tex.x / max(tex.y, 0.001);
      vec2 scale = sAsp > tAsp ? vec2(1.0, tAsp / sAsp) : vec2(sAsp / tAsp, 1.0);
      vec2 p = (uv - 0.5) * scale / max(zoom, 1.0);
      vec2 fOff = (focus - 0.5) * (1.0 - 1.0 / max(zoom, 1.0)) * 0.85;
      // Görsel y ekseni ters
      return vec2(0.5 + p.x + fOff.x, 0.5 - p.y + fOff.y);
    }

    float sampDepth(vec2 uv) {
      return texture2D(uDepth, clamp(uv, 0.002, 0.998)).r;
    }

    void main() {
      vec2 baseUv = coverUv(vUv, uRes, uImgSize, uZoom, uFocus);
      float d0 = sampDepth(baseUv);
      vec2 drift = vec2(sin(uTime * 0.42) * 0.0045, cos(uTime * 0.31) * 0.003);
      vec2 shift = (uPointer + drift) * uStrength;

      // 5-tap iteratif derinlik-paralaks yer değiştirmesi (yırtılmasız, net ön/arka ayrımı)
      vec2 uv = baseUv - shift * (d0 - 0.34);
      float d1 = sampDepth(uv);
      uv = baseUv - shift * (mix(d0, d1, 0.65) - 0.34);
      float d2 = sampDepth(uv);
      uv = baseUv - shift * (d2 - 0.34);
      uv = clamp(uv, 0.002, 0.998);

      vec3 col = texture2D(uImg, uv).rgb;
      // Hafif kenarlarda renk derinliği + yumuşak altın ışık eğimi (sonlu fark normali)
      float eps = 0.006;
      float dx = sampDepth(uv + vec2(eps, 0.0)) - sampDepth(uv - vec2(eps, 0.0));
      float dy = sampDepth(uv + vec2(0.0, eps)) - sampDepth(uv - vec2(0.0, eps));
      vec3 norm = normalize(vec3(-dx * 3.8, dy * 3.8, 1.0));
      vec3 lightDir = normalize(vec3(0.45 + uPointer.x * 0.75, 0.52 - uPointer.y * 0.55, 0.85));
      float spec = pow(max(dot(norm, lightDir), 0.0), 14.0);
      float rim = smoothstep(0.18, 0.85, d2);
      col += vec3(0.95, 0.76, 0.42) * spec * rim * 0.085;

      // Sinematik obsidyen kenar vinyeti
      vec2 vig = vUv - 0.5;
      float vf = 1.0 - dot(vig, vig) * 0.72;
      col *= clamp(vf, 0.42, 1.04);

      gl_FragColor = vec4(col, 1.0);
    }
  `;

  function compileShader(gl, type, src) {
    const sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      gl.deleteShader(sh);
      return null;
    }
    return sh;
  }

  function createWebGLRenderer(canvas) {
    const opts = { alpha: false, antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: false };
    let gl = null;
    try { gl = canvas.getContext('webgl2', opts) || canvas.getContext('webgl', opts) || canvas.getContext('experimental-webgl', opts); }
    catch (e) { gl = null; }
    if (!gl) return null;

    const vs = compileShader(gl, gl.VERTEX_SHADER, VS_SRC);
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, FS_SRC);
    if (!vs || !fs) return null;
    const prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      gl.deleteProgram(prog); gl.deleteShader(vs); gl.deleteShader(fs);
      return null;
    }
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const locPos = gl.getAttribLocation(prog, 'aPos');
    gl.enableVertexAttribArray(locPos);
    gl.vertexAttribPointer(locPos, 2, gl.FLOAT, false, 0, 0);

    const U = {};
    ['uImg', 'uDepth', 'uRes', 'uImgSize', 'uPointer', 'uFocus', 'uZoom', 'uTime', 'uStrength'].forEach(k => {
      U[k] = gl.getUniformLocation(prog, k);
    });
    gl.uniform1i(U.uImg, 0);
    gl.uniform1i(U.uDepth, 1);

    const makeTex = (unit, fillByte) => {
      const t = gl.createTexture();
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      const px = new Uint8Array([fillByte, fillByte, fillByte, 255]);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, px);
      return t;
    };
    const texImg = makeTex(0, 10);
    const texDepth = makeTex(1, 110);

    return {
      gl, prog, U, texImg, texDepth,
      upload(unit, tex, imgEl) {
        gl.activeTexture(gl.TEXTURE0 + unit);
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, imgEl);
      },
      destroy() {
        try {
          gl.deleteTexture(texImg);
          gl.deleteTexture(texDepth);
          gl.deleteBuffer(buf);
          gl.deleteProgram(prog);
          gl.deleteShader(vs);
          gl.deleteShader(fs);
          const ext = gl.getExtension('WEBGL_lose_context');
          if (ext) ext.loseContext();
        } catch (e) {}
      }
    };
  }

  function createMotes(canvas, theme) {
    const ctx = canvas.getContext('2d');
    if (!ctx) return { draw() {}, resize() {} };
    let W = 0, H = 0;
    const count = theme === 'cosmic' ? 46 : theme === 'ember' ? 32 : theme === 'ocean' ? 28 : 24;
    const color =
      theme === 'ocean' ? '156,225,220' :
      theme === 'cosmic' ? '245,232,200' :
      theme === 'ember' ? '244,186,98' : '224,188,122';
    let seed = 41;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const pts = Array.from({ length: count }, () => ({
      x: rnd(), y: rnd(), r: 0.7 + rnd() * 2.1,
      vx: (rnd() - 0.5) * (theme === 'desert' ? 0.014 : 0.006),
      vy: theme === 'ember' ? -(0.008 + rnd() * 0.014) : theme === 'ocean' ? -(0.004 + rnd() * 0.008) : (rnd() - 0.5) * 0.004,
      a: 0.14 + rnd() * 0.34,
      ph: rnd() * 6.28
    }));
    return {
      resize(w, h, dpr) {
        W = w; H = h;
        canvas.width = Math.max(1, Math.floor(w * dpr));
        canvas.height = Math.max(1, Math.floor(h * dpr));
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      },
      draw(t, dt, px, py) {
        if (!W || !H) return;
        ctx.clearRect(0, 0, W, H);
        for (let i = 0; i < pts.length; i++) {
          const p = pts[i];
          p.x += p.vx * dt; p.y += p.vy * dt;
          if (p.x < -0.05) p.x = 1.05; if (p.x > 1.05) p.x = -0.05;
          if (p.y < -0.05) p.y = 1.05; if (p.y > 1.05) p.y = -0.05;
          const tw = 0.65 + 0.35 * Math.sin(t * 1.4 + p.ph);
          const x = (p.x + px * 0.025 * (p.r / 2)) * W;
          const y = (p.y + py * 0.02 * (p.r / 2)) * H;
          ctx.beginPath();
          ctx.arc(x, y, p.r, 0, 6.283);
          ctx.fillStyle = `rgba(${color},${(p.a * tw).toFixed(3)})`;
          ctx.fill();
        }
      }
    };
  }

  function coverScreenPoint(u, v, W, H, imgW, imgH, zoom, focus, pointer, strength) {
    if (!W || !H || !imgW || !imgH) return [W * u, H * v];
    const sAsp = W / Math.max(H, 1);
    const tAsp = imgW / Math.max(imgH, 1);
    const sx = sAsp > tAsp ? 1.0 : sAsp / tAsp;
    const sy = sAsp > tAsp ? tAsp / sAsp : 1.0;
    const fOffX = (focus[0] - 0.5) * (1.0 - 1.0 / Math.max(zoom, 1.0)) * 0.85;
    const fOffY = (focus[1] - 0.5) * (1.0 - 1.0 / Math.max(zoom, 1.0)) * 0.85;
    // Ters cover-fit
    const pX = u - 0.5 - fOffX + pointer[0] * strength * 0.42;
    const pY = 0.5 - v + fOffY - pointer[1] * strength * 0.42;
    const vX = (pX * zoom) / sx + 0.5;
    const vY = 1.0 - ((pY * zoom) / sy + 0.5);
    return [vX * W, vY * H];
  }

  function dioramaBaslat(s) {
    const sw = $('sw');
    const sahne = sw && sw.querySelector('.sahne');
    if (!sw || !sahne) return;

    const id = s.id;
    const isDemir = id === 'demir';
    const isSacred = SACRED_IDS.has(id);
    const st = O.metin(s);
    if (!st || !st.length) return;
    const N = st.length;
    const red = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const theme = THEME_MAP[id] || 'cosmic';

    // Önceki varsa temizle
    const oldDio = sahne.querySelector('.dio-stage');
    if (oldDio) oldDio.remove();
    sahne.classList.add('is-dio');

    // Stage kabuğu
    const stage = document.createElement('div');
    stage.className = 'dio-stage' + (isSacred ? '' : ' is-loading');
    const isEn = document.documentElement.lang === 'en';
    const kmRoot = window.KM_ROOT || './';
    const imgSrc = (!isSacred && KRESIM[id]) ? KRESIM[id] : '';
    const depthSrc = (!isSacred && imgSrc) ? `${kmRoot}gorseller/depth/${id}.webp` : '';

    let glCanvas = null, glRenderer = null, fallbackImg = null;
    if (isSacred) {
      const arWord = (S.ayet[s.hero[0]] && S.ayet[s.hero[0]].ar.split(' ')[0]) || '';
      stage.innerHTML = `<div class="dio-sacred">${buildSacredSvg()}<div class="dio-sacred-emblem"><span class="dio-ar" lang="ar" dir="rtl">${esc(arWord)}</span><small>${esc(refOf(s.hero))}</small></div></div><canvas class="dio-mote" aria-hidden="true"></canvas><div class="dio-vignette"></div>`;
    } else {
      stage.innerHTML = `<canvas class="dio-gl" aria-hidden="true"></canvas><canvas class="dio-mote" aria-hidden="true"></canvas><div class="dio-vignette"></div><div class="dio-overlay" aria-hidden="true"><svg class="dio-lines" preserveAspectRatio="none"></svg><div class="dio-pins"></div></div><div class="dio-scale-note">${isEn ? 'Illustrative 2.5D scientific cutaway' : 'Temsilî 2.5B bilimsel kesit'}</div>`;
    }
    sahne.insertBefore(stage, sahne.firstChild);

    const moteCanvas = stage.querySelector('.dio-mote');
    const motes = createMotes(moteCanvas, theme);
    const linesSvg = stage.querySelector('.dio-lines');
    const pinsBox = stage.querySelector('.dio-pins');

    // Kamera & işaretçi yay fiziği (TDZ olmaması için kur()'dan önce tanımlanır)
    let W = 0, H = 0, dpr = 1;
    let ptrTgt = [0, 0], ptr = [0, 0];
    let focTgt = [0.5, 0.5], foc = [0.5, 0.5];
    let zoomTgt = 1.04, zoom = 1.04;
    let aktifAdim = -1, pinObjs = [];
    let visible = true, alive = true, raf = 0, lastT = 0;

    // Adım gezgini (mevcut .hud, .dz-yuz, .dz-alan, kaydırma ve ok tuşlarını aynen korur)
    let gec = null;
    const kur = k => {
      if (gec) gec.kapat();
      gec = telefonSahnesi(sw, N, k);
      aktifAdim = -1;
    };
    kur(0);

    // Görsel + Derinlik yükleme (WebGL2 veya CSS 3D fallback)
    let imgW = 1280, imgH = 720, imgReady = false, depthReady = false;
    let useCssFallback = false;
    if (!isSacred && imgSrc) {
      glCanvas = stage.querySelector('.dio-gl');
      glRenderer = createWebGLRenderer(glCanvas);
      const im = new Image();
      im.decoding = 'async';
      im.onload = () => {
        imgW = im.naturalWidth || 1280;
        imgH = im.naturalHeight || 720;
        imgReady = true;
        if (glRenderer) {
          glRenderer.upload(0, glRenderer.texImg, im);
          stage.classList.remove('is-loading');
        } else {
          useCssFallback = true;
          fallbackImg = document.createElement('img');
          fallbackImg.className = 'dio-fallback';
          fallbackImg.src = imgSrc;
          fallbackImg.alt = '';
          stage.insertBefore(fallbackImg, moteCanvas);
          if (glCanvas) glCanvas.remove();
          stage.classList.remove('is-loading');
        }
        renderOnce();
      };
      im.src = imgSrc;

      if (glRenderer && depthSrc) {
        const dp = new Image();
        dp.decoding = 'async';
        dp.onload = () => {
          depthReady = true;
          if (glRenderer) glRenderer.upload(1, glRenderer.texDepth, dp);
          renderOnce();
        };
        dp.src = depthSrc;
      }
    }

    const resize = () => {
      const r = stage.getBoundingClientRect();
      W = r.width; H = r.height;
      dpr = Math.min(2, devicePixelRatio || 1);
      if (!W || !H) return;
      if (glCanvas && glRenderer) {
        glCanvas.width = Math.max(1, Math.floor(W * dpr));
        glCanvas.height = Math.max(1, Math.floor(H * dpr));
        glRenderer.gl.viewport(0, 0, glCanvas.width, glCanvas.height);
      }
      if (linesSvg) linesSvg.setAttribute('viewBox', `0 0 ${W} ${H}`);
      motes.resize(W, H, dpr);
      updatePins();
    };

    const setStepHud = k => {
      const a = st[k];
      const hv = $('hv'), hn = $('hn'), rf = $('rf'), rp = $('rp');
      if (hv) hv.textContent = isDemir ? (a.t || a.n) : a.n;
      if (hn) hn.textContent = isDemir ? a.n : `${k + 1} / ${N}`;
      const p = N > 1 ? k / (N - 1) : 1;
      if (rf) rf.style.width = (p * 100) + '%';
      if (rp) rp.style.left = (p * 100) + '%';
    };

    const rebuildPins = k => {
      if (!linesSvg || !pinsBox || isSacred) return;
      const spec = getStepSpec(id, k, st[k]);
      const portrait = W > 0 && H > 0 && W < H * 1.15;
      focTgt = [spec.f[0], spec.f[1]];
      zoomTgt = red ? 1.0 : (portrait ? 1.0 : spec.z);
      linesSvg.innerHTML = '';
      pinsBox.innerHTML = '';
      pinObjs = (spec.p || []).map(item => {
        const NS = 'http://www.w3.org/2000/svg';
        const halo = document.createElementNS(NS, 'path');
        halo.setAttribute('class', 'dio-leader-halo');
        const path = document.createElementNS(NS, 'path');
        path.setAttribute('class', 'dio-leader');
        linesSvg.append(halo, path);

        const pin = document.createElement('div');
        pin.className = 'dio-pin';
        const dot = document.createElement('div');
        dot.className = 'dio-dot';
        const badge = document.createElement('div');
        badge.className = 'dio-badge';
        badge.innerHTML = `<b>${esc(item.t)}</b>${item.s ? `<span>${esc(item.s)}</span>` : ''}`;
        pin.append(dot, badge);
        pinsBox.append(pin);

        return { item, halo, path, dot, badge, ready: false };
      });
      // Giriş animasyonu için çizgi uzunluklarını sonraki karede tetikle
      requestAnimationFrame(() => updatePins(true));
    };

    const updatePins = (animateDraw) => {
      if (!pinObjs.length || !W || !H) return;
      const strength = red ? 0.0 : (depthReady ? 0.036 : 0.018);
      const padX = W < 520 ? 78 : 112;
      const padTop = 78;
      const padBot = 52;
      for (let i = 0; i < pinObjs.length; i++) {
        const o = pinObjs[i];
        const [rawAx, rawAy] = coverScreenPoint(o.item.u, o.item.v, W, H, imgW, imgH, zoom, foc, ptr, strength);
        const ax = Math.max(14, Math.min(W - 14, rawAx));
        const ay = Math.max(54, Math.min(H - 18, rawAy));
        // Rozeti güvenli sınırlar içinde tut (HUD & ok düğmelerinden uzak)
        const bx = Math.max(padX, Math.min(W - padX, o.item.lx * W + ptr[0] * -6));
        const by = Math.max(padTop, Math.min(H - padBot, o.item.ly * H + ptr[1] * -5));
        const elbowX = bx + (ax > bx ? Math.min(48, (ax - bx) * 0.35) : -Math.min(48, (bx - ax) * 0.35));
        const d = `M ${ax.toFixed(1)} ${ay.toFixed(1)} L ${elbowX.toFixed(1)} ${by.toFixed(1)} L ${bx.toFixed(1)} ${by.toFixed(1)}`;
        o.halo.setAttribute('d', d);
        o.path.setAttribute('d', d);
        o.dot.style.left = ax.toFixed(1) + 'px';
        o.dot.style.top = ay.toFixed(1) + 'px';
        o.badge.style.left = bx.toFixed(1) + 'px';
        o.badge.style.top = by.toFixed(1) + 'px';
        if (animateDraw && !o.ready && !red) {
          o.ready = true;
          try {
            const len = o.path.getTotalLength();
            o.path.style.strokeDasharray = len;
            o.path.style.strokeDashoffset = len;
            o.halo.style.strokeDasharray = len;
            o.halo.style.strokeDashoffset = len;
            requestAnimationFrame(() => {
              o.path.style.strokeDashoffset = '0';
              o.halo.style.strokeDashoffset = '0';
            });
          } catch (e) {}
        }
      }
    };

    const drawFrame = (tSec, dt) => {
      const k = gec ? gec.adim() : 0;
      if (k !== aktifAdim) {
        aktifAdim = k;
        setStepHud(k);
        rebuildPins(k);
      }

      const lerp = red ? 1.0 : Math.min(1.0, dt * 4.5);
      ptr[0] += (ptrTgt[0] - ptr[0]) * lerp;
      ptr[1] += (ptrTgt[1] - ptr[1]) * lerp;
      foc[0] += (focTgt[0] - foc[0]) * (red ? 1.0 : Math.min(1.0, dt * 2.8));
      foc[1] += (focTgt[1] - foc[1]) * (red ? 1.0 : Math.min(1.0, dt * 2.8));
      zoom += (zoomTgt - zoom) * (red ? 1.0 : Math.min(1.0, dt * 2.6));

      if (glRenderer && imgReady) {
        const gl = glRenderer.gl;
        const U = glRenderer.U;
        gl.useProgram(glRenderer.prog);
        gl.uniform2f(U.uRes, glCanvas.width, glCanvas.height);
        gl.uniform2f(U.uImgSize, imgW, imgH);
        gl.uniform2f(U.uPointer, ptr[0], ptr[1]);
        gl.uniform2f(U.uFocus, foc[0], foc[1]);
        gl.uniform1f(U.uZoom, zoom);
        gl.uniform1f(U.uTime, red ? 0.0 : tSec);
        gl.uniform1f(U.uStrength, red ? 0.0 : (depthReady ? 0.036 : 0.018));
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      } else if (useCssFallback && fallbackImg) {
        const tx = -ptr[0] * 14, ty = -ptr[1] * 10;
        const rx = -ptr[1] * 3.5, ry = ptr[0] * 4.2;
        fallbackImg.style.transform = `perspective(1100px) translate3d(${tx.toFixed(1)}px,${ty.toFixed(1)}px,0) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) scale(${zoom.toFixed(3)})`;
      }

      if (!red) motes.draw(tSec, dt, ptr[0], ptr[1]);
      updatePins(false);
    };

    const renderOnce = () => {
      if (!alive) return;
      drawFrame(performance.now() * 0.001, 0.016);
    };

    const tick = now => {
      if (!alive) return;
      raf = 0;
      if (!visible) return;
      const tSec = now * 0.001;
      const dt = Math.min(0.05, Math.max(0.004, lastT ? (now - lastT) * 0.001 : 0.016));
      lastT = now;
      drawFrame(tSec, dt);
      raf = requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (alive && visible && !raf) {
        lastT = performance.now();
        raf = requestAnimationFrame(tick);
      }
    };

    // İşaretçi etkileşimi (fare ve dokunmatik eğim)
    const onMove = e => {
      if (red) return;
      const r = stage.getBoundingClientRect();
      if (!r.width || !r.height) return;
      const nx = ((e.clientX - r.left) / r.width) * 2 - 1;
      const ny = ((e.clientY - r.top) / r.height) * 2 - 1;
      ptrTgt[0] = Math.max(-1, Math.min(1, nx));
      ptrTgt[1] = Math.max(-1, Math.min(1, ny));
    };
    const onLeave = () => { ptrTgt[0] = 0; ptrTgt[1] = 0; };
    sahne.addEventListener('pointermove', onMove, { passive: true });
    sahne.addEventListener('pointerleave', onLeave, { passive: true });

    // Boyut ve görünürlük gözlemcileri
    const ro = new ResizeObserver(() => { resize(); renderOnce(); });
    ro.observe(stage);
    const io = new IntersectionObserver(entries => {
      visible = entries.some(en => en.isIntersecting);
      if (visible) startLoop();
    }, { rootMargin: '80px' });
    io.observe(stage);

    resize();
    renderOnce();
    startLoop();

    // Temiz kapanış (GPU bellek sızıntısı sıfır)
    cleanup.push(() => {
      alive = false;
      if (raf) cancelAnimationFrame(raf);
      if (gec) gec.kapat();
      ro.disconnect();
      io.disconnect();
      sahne.removeEventListener('pointermove', onMove);
      sahne.removeEventListener('pointerleave', onLeave);
      if (glRenderer) { glRenderer.destroy(); glRenderer = null; }
      sahne.classList.remove('is-dio');
      if (stage.parentNode) stage.remove();
    });
  }

  // Tüm 4 sitede sahneBaslat ve demirSahne'yi kesintisiz devral (Rûm hariç)
  sahneBaslat = function (s) { dioramaBaslat(s); };
  demirSahne = function () {
    const s = S.sections.find(x => x.id === 'demir');
    if (s) dioramaBaslat(s);
  };
})();
