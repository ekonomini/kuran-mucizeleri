# Kur'an Mucizeleri V5 — Tasarım ve Hareket Rehberi (`TASARIM_REHBERI.md`)

Bu dosya V5 yenilemesi ve 41 paralel konu incelemesi için **bağlayıcı** görsel/hareket kurallarını tanımlar.
Dayanaklar: Onur Naci Öztürkler anti-AI ilkeleri, 5 GitHub hareket deposu (`scrollama`, `basementstudio/scrollytelling`, `scrolltide/ai-studio-skill`, `Motionsites-AI/claude-skill`, `h3nryprod01/design-taste`) ve 10 referans site ölçütü (`neal.fun/deep-sea`, `pudding.cool`, `nytimes.com`, `eyes.nasa.gov`/`webbtelescope.org`, `spofilmstudios.com`, `stripe.com/press`, `linear.app`, `apple.com`, `nationalgeographic.com`, `rauno.me`).

## 1. Dokunulmaz Varlıklar
- `gorseller/konu/*.webp` (`39` dosya), `gorseller/adim/*.webp` (`180` dosya), `gorseller/depth/**/*.webp` (`231` dosya) ve `gorseller/kat-0..8.webp` (`9` dosya) **kesinlikle korunur**; silinmez, kalite düşürülmez, yerine basit 2B vektör çizim konmaz.
- `tebbet` ve `kevser` dini hassasiyet gereği **fotoğrafsız** kalır; 6 adımlı soyut/kutsal geometri ışık sahnesi olarak sunulur.
- Tipografi: **Dik `Prata 400`** (`font-style: normal`) başlık + **`Instrument Sans`** gövde/sayı + **`Amiri Quran`** Arapça metin. Sayısal sayaç ve ölçülerde `font-variant-numeric: tabular-nums; letter-spacing: -0.03em`.
- Güvenlik & içerik: Sıkı `CSP` (`script-src 'self'`), yerel `.woff2`, TR+EN tüm ayet, meal, hadis, alıntı, `ANLATIM` ve kaynaklar %100 korunur.

## 2. Kesinlikle Yasaklanan "AI Slop" Kalıpları
1. **Bulanık yarı-şeffaf cam kartlar YASAK:** `.dur`, `.tml-o li`, `.tml-k a`, `.tml-q`, `.kom`, `.btn-glass`, `.dio-badge` üzerinde `backdrop-filter: blur(16px-18px)` ve `%72-80` düşük opaklık kullanılmaz. *(İstisna: yalnız üst kayan nav çubuğu `.ust` hafif opak-cam kalabilir veya `%95` opak mat obsidyen olur.)*
2. **Başlık üstü hap rozetler YASAK:** `.kat-irtifa` pill kutusu kaldırılır; iki yanında ince `24px` kılcal çizgi olan çerçevesiz editoryal irtifa satırına dönüşür.
3. **Sahte oyun/HUD nişangâhları YASAK:** `.mod-inst-reticle` 4 köşe çerçeve çizgileri tamamen kaldırılır.
4. **Neon parlama ve yapay tarama çizgileri YASAK:**
   - `#iz` çizgisinde kalın neon `drop-shadow` ve kaba kesikli iz yasak; yerine `1px` sakin referans çizgisi + `1.6px` zarif altın kılcal tel + minimal odak noktası (`r=3.8`).
   - WebGL shader (`FS_SRC`) adım geçişinde yapay sarı `scanMask` (`contour * 0.28 + wave * 0.16`) parlaması yasak.
   - `drawLiveFx` içinde 5 farklı konuya kopyalanan jenerik sarı barkod/lazer çizgisi yasak.
5. **İtalik serif başlık, mor-mavi gradyan, zıplayan pop-up/hover scale animasyonu ve karanlık mod hilesi (`filter: invert(...) hue-rotate(...)` harita) YASAK.**

## 3. Yüzey Hiyerarşisi (Linear / Stripe / Spofilm Mat Tokluk)
- **Gece teması (`gece`):** Kartlar `%96` opak sıcak obsidyen kademeli yüzeydir (`linear-gradient(180deg, color-mix(in srgb, var(--panel2) 38%, var(--panel)), color-mix(in srgb, var(--panel) 97%, #07080C))`).
- **Kenar ve ışık:** `1px solid var(--line)` + `inset 0 1px 0 rgba(255,255,255,0.08)` specular üst kenar ışığı.
- **Parşömen teması (`parsomen`):** Çamurlu gri/yarı-şeffaf değil; temiz mat kitap kağıdı (`#F4EFE6` zemin, `#FBF8F1` kart, `#191613` mürekkep, `#9A5620` bronz vurgu, `rgba(25,22,19,0.12)` kılcal çizgi).
- **Koyu enstrüman sahneleri (`#mod .fig`, `.dio-stage`):** Açık parşömen temada dahi optik gözlem penceresi tok koyu obsidyen (`#0B0D12`–`#12151E`) kalır; etiketler yüksek kontrastlı (`>= 7:1`) sıcak kemik/altın tonlardadır.

## 4. Hareket ve Etkileşim Fiziği (Kowalski / Scrollama / Scrolltide)
- **Tekil güçlü easing eğrileri:**
  - Giriş / yerleşme / UI tepki: `--ease-out: cubic-bezier(0.23, 1, 0.32, 1)` (asla `ease-in` kullanma).
  - Sahne içi dönüşüm / katman kayması: `--ease-in-out: cubic-bezier(0.77, 0, 0.175, 1)`.
- **Scroll = fiziksel ölçü:** `neal.fun/deep-sea` ve `scrollama` gibi aşağı ve yukarı kaydırma çift yönlü pürüzsüz çalışır; 9 katman arasındaki renkler (`--bg`, `--panel`, `--panel2`, `--gold`) ve atmosfer parçacıkları keskin sıçramadan `lerp` ile akar.
- **Görsel üstü anlatısal katman (`.dio-fx`):** `.webp` fotoğrafı örtmeyen, ince (`opacity` kontrollü), **konuya ve aktif adıma (`stepIdx = 0..N-1`) özgü** fiziksel/tarihsel hareket (ör. `hiyeroglif`: kum tülü → 3 yazı kuşağı → kartuş çerçevesi; `dag-hareket`: manto konveksiyonu ve kayma vektörleri; `berzah`: haloklin sınır dalgası).
- **Durum değişiminde `lerp`:** Adım değişiminde WebGL odak (`uFocus`), yakınlaşma (`uZoom`), kutsal geometri (`stepMix`) ve `#mod` sekme/sürgü animasyonları tek karede sıçramadan yumuşak sönümleme (`lerp`) ile geçer.
- **Performans & erişilebilirlik:** Yalnız `transform`, `opacity` ve GPU canvas çizimleri; `IntersectionObserver` ile görünmeyen sahne durur; `prefers-reduced-motion: reduce` tam desteklenir.
- **Sıfır DOM kırılması:** `#mod` içindeki mevcut tüm `id`, `class`, `data-*`, `aria-*`, sürgü (`input[type=range]`), sekme (`.seg button`) ve TR/EN metin kancaları aynen korunur.
