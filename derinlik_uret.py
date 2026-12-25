"""
derinlik_uret.py — Fotogerçekçi diorama ve makro görsellerden pürüzsüz gri tonlamalı
2.5B paralaks derinlik haritaları üretir (gorseller/depth/*.webp).

Yöntem (saf numpy + PIL):
  1. Koyu obsidyen (#08090D) arka plan maskelemesi (uzay/boşluk sıfır derinlikte sabitlenir)
  2. Parlaklık (luminance) + kromatik canlılık (foreground salience)
  3. Yüksek frekanslı keskinlik/detay enerjisi (net ön plan odak nesnesi öne çıkar)
  4. Hafif eliptik merkez kubbe (diorama plakası izleyiciye doğru yumuşakça eğilir)
  5. İki oktav Gauss yumuşatma (r=5 %58 + r=18 %42) — yırtılmasız akıcı 3B eğim
  6. %8 kosinüs kenar yumuşatması — paralaks sırasında kenar gerilmesini önler
"""
import os
import sys
import numpy as np
from PIL import Image, ImageFilter

ROOT = os.path.dirname(os.path.abspath(__file__))
IMG_DIR = os.path.join(ROOT, "gorseller")
KONU_DIR = os.path.join(IMG_DIR, "konu")
DEPTH_DIR = os.path.join(IMG_DIR, "depth")


def generate_depth(src_path, dst_path, max_w=640, quality=82):
    with Image.open(src_path) as im:
        rgb = im.convert("RGB")
        w0, h0 = rgb.size
        if w0 > max_w:
            nh = max(1, int(round(h0 * (max_w / w0))))
            rgb = rgb.resize((max_w, nh), Image.Resampling.LANCZOS)
        w, h = rgb.size
        arr = np.asarray(rgb, dtype=np.float32) / 255.0

    # Parlaklık (Rec.709)
    lum = 0.2126 * arr[:, :, 0] + 0.7152 * arr[:, :, 1] + 0.0722 * arr[:, :, 2]

    # Renk doygunluğu / kontrast (ön plan kaya/su/altın vurguları öne çıkar)
    cmax = arr.max(axis=2)
    cmin = arr.min(axis=2)
    chroma = cmax - cmin

    # Arka plan köşe rengine göre ön plan maskesi
    # (Sıcak obsidyen boşluk 0'a yakın kalır, yüzen kesitler yüksek değer alır)
    corner = np.concatenate([
        arr[:max(2, h // 20), :max(2, w // 20)].reshape(-1, 3),
        arr[:max(2, h // 20), -max(2, w // 20):].reshape(-1, 3),
        arr[-max(2, h // 20):, :max(2, w // 20)].reshape(-1, 3),
        arr[-max(2, h // 20):, -max(2, w // 20):].reshape(-1, 3),
    ], axis=0)
    bg_color = np.median(corner, axis=0)
    bg_dist = np.linalg.norm(arr - bg_color[None, None, :], axis=2)
    fg_mask = np.clip((bg_dist - 0.045) / 0.24, 0.0, 1.0)
    # Yumuşak S-eğrisi
    fg_mask = fg_mask * fg_mask * (3.0 - 2.0 * fg_mask)

    # Kenar/detay enerjisi (net odak nesnesi bulanık arka plandan daha yakındır)
    gx = np.abs(np.diff(lum, axis=1, prepend=lum[:, :1]))
    gy = np.abs(np.diff(lum, axis=0, prepend=lum[:1, :]))
    grad = np.clip((gx + gy) * 5.0, 0.0, 1.0)
    grad_img = Image.fromarray((grad * 255).astype(np.uint8), mode="L").filter(ImageFilter.GaussianBlur(radius=9))
    detail = np.asarray(grad_img, dtype=np.float32) / 255.0

    # Hafif merkez + alt-ağırlıklı eliptik kubbe (müze diorama perspektifi)
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    nx = (xx / max(1, w - 1) - 0.5) * 2.0
    ny = (yy / max(1, h - 1) - 0.54) * 2.0
    dome = np.exp(-(nx * nx * 0.82 + ny * ny * 1.15))

    # Bileşik ham derinlik
    raw = (0.36 * lum + 0.18 * chroma + 0.26 * dome + 0.20 * detail)
    # Çok karanlık arka planların neredeyse sabit kalması ama hafif taban eğimi koruması
    raw = raw * (0.18 + 0.82 * fg_mask)

    # İki oktav Gauss yumuşatma
    raw_u8 = (np.clip(raw, 0.0, 1.0) * 255.0).astype(np.uint8)
    raw_pil = Image.fromarray(raw_u8, mode="L")
    b_fine = np.asarray(raw_pil.filter(ImageFilter.GaussianBlur(radius=5)), dtype=np.float32) / 255.0
    b_wide = np.asarray(raw_pil.filter(ImageFilter.GaussianBlur(radius=18)), dtype=np.float32) / 255.0
    depth = 0.58 * b_fine + 0.42 * b_wide

    # Yüzdelik germe (kontrastlı ama pürüzsüz derinlik aralığı)
    p2, p98 = np.percentile(depth, [2, 98])
    if p98 - p2 > 1e-4:
        depth = np.clip((depth - p2) / (p98 - p2), 0.0, 1.0)

    # %8 kosinüs kenar yumuşatması -> çerçeve kenarları 0.0'a sabitlenir
    fx = max(4, int(round(w * 0.08)))
    fy = max(4, int(round(h * 0.08)))
    wx = np.ones(w, dtype=np.float32)
    wy = np.ones(h, dtype=np.float32)
    ramp_x = 0.5 * (1.0 - np.cos(np.pi * np.linspace(0.0, 1.0, fx, dtype=np.float32)))
    ramp_y = 0.5 * (1.0 - np.cos(np.pi * np.linspace(0.0, 1.0, fy, dtype=np.float32)))
    wx[:fx] = ramp_x
    wx[-fx:] = ramp_x[::-1]
    wy[:fy] = ramp_y
    wy[-fy:] = ramp_y[::-1]
    depth = depth * (wy[:, None] * wx[None, :])

    os.makedirs(os.path.dirname(dst_path), exist_ok=True)
    out_u8 = np.clip(np.round(depth * 255.0), 0, 255).astype(np.uint8)
    Image.fromarray(out_u8, mode="L").save(dst_path, "WEBP", quality=quality, method=4)


def main():
    os.makedirs(DEPTH_DIR, exist_ok=True)
    count = 0
    total_bytes = 0

    # Konu görselleri -> gorseller/depth/<id>.webp
    if os.path.isdir(KONU_DIR):
        for fn in sorted(os.listdir(KONU_DIR)):
            if not fn.endswith(".webp"):
                continue
            src = os.path.join(KONU_DIR, fn)
            dst = os.path.join(DEPTH_DIR, fn)
            generate_depth(src, dst, max_w=640)
            count += 1
            total_bytes += os.path.getsize(dst)

    # Hero ve kategori görselleri -> gorseller/depth/hero-*.webp, kat-*.webp
    for fn in sorted(os.listdir(IMG_DIR)):
        if fn.endswith(".webp") and (fn.startswith("hero-") or fn.startswith("kat-")):
            src = os.path.join(IMG_DIR, fn)
            dst = os.path.join(DEPTH_DIR, fn)
            generate_depth(src, dst, max_w=640)
            count += 1
            total_bytes += os.path.getsize(dst)

    # Adım devam görselleri -> gorseller/depth/adim/<id>-<step>.webp
    adim_dir = os.path.join(IMG_DIR, "adim")
    depth_adim_dir = os.path.join(DEPTH_DIR, "adim")
    if os.path.isdir(adim_dir):
        os.makedirs(depth_adim_dir, exist_ok=True)
        for fn in sorted(os.listdir(adim_dir)):
            if not fn.endswith(".webp"):
                continue
            src = os.path.join(adim_dir, fn)
            dst = os.path.join(depth_adim_dir, fn)
            generate_depth(src, dst, max_w=480, quality=78)
            count += 1
            total_bytes += os.path.getsize(dst)

    print(f"OK: {count} derinlik haritası üretildi ({total_bytes / 1024:.1f} KB toplam) -> {DEPTH_DIR}")


if __name__ == "__main__":
    main()
