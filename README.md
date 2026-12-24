# Kur'an Mucizeleri

[seriferoglu60/kuran-mucizeleri](https://github.com/seriferoglu60/kuran-mucizeleri) projesindeki **"Gökten Yere"** tekil sinematik iniş deneyimi, tüm **41 konu**, Türkçe & İngilizce sayfalar, Kur'an ayetleri, Diyanet / Saheeh International mealleri, hadisler, `ANLATIM` metinleri ve kitap alıntıları birebir korunarak yeniden inşa edildi.

## Canlı Site

- **Türkçe (Ana Site):** https://ekonomini.github.io/kuran-mucizeleri/
- **English Mirror:** https://ekonomini.github.io/kuran-mucizeleri/en/
- **Örnek Konular:** [Dağlar Birer Kazık](https://ekonomini.github.io/kuran-mucizeleri/dag-kazik/) · [Demir](https://ekonomini.github.io/kuran-mucizeleri/demir/) · [Berzah](https://ekonomini.github.io/kuran-mucizeleri/berzah/) · [İç Dalgalar](https://ekonomini.github.io/kuran-mucizeleri/dalga/) · [Embriyo](https://ekonomini.github.io/kuran-mucizeleri/embriyo/) · [İrem](https://ekonomini.github.io/kuran-mucizeleri/irem/) · [Tebbet](https://ekonomini.github.io/kuran-mucizeleri/tebbet/) · [Rûm](https://ekonomini.github.io/kuran-mucizeleri/rum/)

## Öne Çıkan Yenilikler

- **Kesintisiz Gökten Yere Sinematik Akış:** 9 katmanın her birinde tam boy yapışkan (`position: sticky`) fotogerçekçi çevre sahnesi (`gorseller/kat-0..8.webp`), katmana özel 60fps atmosfer parçacıkları, altın iniş izi üzerinde kayan ışık küresi ve buzlu obsidyen durak kartları.
- **51 Birleşik Hiper-Fotogerçekçi Görsel & Derinlik Haritası:** Tüm `39` konu dioraması (`1280×720` `.webp`), `9` çevre katman plakası (`1600×900` `.webp`), `3` kahraman sahnesi ve `51` gri tonlamalı derinlik haritası (`gorseller/depth/*.webp`).
- **2.5B WebGL Diorama & SVG Etiket Motoru (`tasarimlar/ortak-diorama.{css,js}`):** 5-tap derinlik paralaksı, altın kenar ışığı, adım bazlı kamera yakınlaşması ve vektörel SVG callout etiketleri (`tebbet` ve `kevser` dini hassasiyet gereği fotoğrafsız geometrik ışık sahnesi).
- **39 Yenilenen Etkileşimli Bilimsel Modül (`tasarimlar/ortak-moduller.{css,js}`):** Koyu optik cihaz kabuğu, açık/koyu tema renk terslenmesi düzeltmesi ve `dag-kazik`, `berzah`, `embriyo`, `petrol`, `ruzgar`, `bulut`, `yeralti`, `aci`, `sudan`, `gul`, `kevser`, `uyku` için yüksek DPI fiziksel görselleştirmeler.

## Yeniden Derleme

`derle.py`, yerel kaynak repo yolunu `KM_KAYNAK_REPO` ortam değişkeninden (veya `_kaynak_repo/` klasöründen) okuyarak tüm `TR` + `EN` çok sayfalı yapıyı üretir.
