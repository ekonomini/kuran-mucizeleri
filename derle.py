"""
derle.py — seriferoglu60/kuran-mucizeleri tek dosyalık derleyici (4 site).
Tüm 4 sitede eski 220x220 kucuk-resim.json tuval çizimleri yerine Nano Banana ile
üretilen fotogerçekçi ./gorseller/konu/<id>.webp fotoğraflarını bağlar.
(tebbet ve kevser dini hassasiyet gereği fotoğrafsız, hat/ayet yazılı kalır.)
"""
import base64
import json
import os
import re

OUT_ROOT = os.path.dirname(os.path.abspath(__file__))
CACHE_ROOT = os.environ.get("KM_KAYNAK_REPO", os.path.join(OUT_ROOT, "_kaynak_repo"))
TAS_ROOT = os.path.join(OUT_ROOT, "tasarimlar")
KONU_IMG_DIR = os.path.join(OUT_ROOT, "gorseller", "konu")


def oku(path):
    with open(path, "r", encoding="utf-8") as f:
        return f.read()


def b64(path):
    with open(path, "rb") as f:
        return base64.b64encode(f.read()).decode("ascii")


def degis(s, old, new):
    if old not in s:
        raise RuntimeError(f"Uygulama değişmiş, bulunamadı: {old[:120]}")
    return s.replace(old, new, 1)


def build_kresim_foto():
    kr = {}
    if os.path.isdir(KONU_IMG_DIR):
        for fn in sorted(os.listdir(KONU_IMG_DIR)):
            if fn.endswith(".webp"):
                tid = fn[:-5]
                if tid in ("tebbet", "kevser"):
                    continue
                kr[tid] = f"./gorseller/konu/{fn}"
    return kr


def main():
    yazi_css = oku(os.path.join(CACHE_ROOT, "assets", "yazi", "yazi.css"))
    araliklar = re.findall(r"unicode-range:([^}]+)}", yazi_css)
    LATIN = next(a for a in araliklar if a.startswith("U+0000"))
    EXT = next(a for a in araliklar if a.startswith("U+0100"))

    def embed_yazi_url(m):
        fname = m.group(1).strip().strip("'\"")
        full = os.path.join(CACHE_ROOT, "assets", "yazi", fname)
        return f"url(data:font/woff2;base64,{b64(full)})"

    temel_yazi = re.sub(r"url\(([^)]+)\)", embed_yazi_url, yazi_css)

    def yazi_face(ad, dosya_kalip, agirlik, stil="normal"):
        parts = []
        for k in ("latin", "latin-ext"):
            fn = dosya_kalip.replace("*", k) + ".woff2"
            fp = os.path.join(CACHE_ROOT, "tasarimlar", "yazi", fn)
            ur = LATIN if k == "latin" else EXT
            parts.append(
                f"@font-face{{font-family:'{ad}';font-style:{stil};font-weight:{agirlik};"
                f"font-display:swap;src:url(data:font/woff2;base64,{b64(fp)}) format('woff2');"
                f"unicode-range:{ur}}}"
            )
        return "\n".join(parts)

    gentium = (
        yazi_face("Gentium Book Plus", "gentium-book-plus-*-400-normal", "400")
        + "\n"
        + yazi_face("Gentium Book Plus", "gentium-book-plus-*-700-normal", "700")
        + "\n"
        + yazi_face("Gentium Book Plus", "gentium-book-plus-*-400-italic", "400", "italic")
    )
    schibsted = yazi_face("Schibsted Grotesk", "schibsted-grotesk-*-wght-normal", "400 900")
    familjen = yazi_face("Familjen Grotesk", "familjen-grotesk-*-wght-normal", "400 700")
    bricolage = yazi_face("Bricolage Grotesque", "bricolage-grotesque-*-wght-normal", "200 800")

    kr_foto = build_kresim_foto()
    kr_raw = json.dumps(kr_foto, ensure_ascii=False, separators=(",", ":"))
    print(f"Bağlanan fotogerçekçi konu görseli: {len(kr_foto)}")

    idx_html = oku(os.path.join(CACHE_ROOT, "index.html"))
    alt_match = re.search(r'<footer class="ft">[\s\S]*?</footer>', idx_html)
    if not alt_match:
        raise RuntimeError("index.html içinde footer.ft bulunamadı")
    alt_html = alt_match.group(0)

    anl_dir = os.path.join(CACHE_ROOT, "tasarimlar", "anlatim")
    anl_dict = {}
    for fn in sorted(os.listdir(anl_dir)):
        if fn.endswith(".json"):
            anl_dict[fn[:-5]] = json.loads(oku(os.path.join(anl_dir, fn)))
    anl_json = json.dumps(anl_dict, ensure_ascii=False, separators=(",", ":"))
    print(f"Yüklenen anlatım sayısı: {len(anl_dict)}")

    app_base = oku(os.path.join(CACHE_ROOT, "assets", "app-tr.js"))
    app_base = degis(
        app_base,
        "klasik tefsir yorumları kaynaklarımızda yer almıyor; bu yüzden sunumda yalnızca bir kaynağın yorumu aktarılır.",
        "klasik tefsir yorumları bu kitaplarda yer almıyor; onlar “Ayrıntılı anlatım” bölümünde veriliyor.",
    )
    app_base = degis(
        app_base,
        "Bu yüzden yorum tek bir kaynağa dayanıyor.",
        "Yani taradığımız kitaplar içinde yorum tek bir kitaba dayanıyor; başka tefsirlerin ne dediği “Ayrıntılı anlatım” bölümünde.",
    )
    app_base = degis(app_base, "YEREL=location.protocol==='file:'", "YEREL=true")
    app_base = degis(
        app_base,
        "const KMQ=matchMedia('(max-width:640px),(max-width:1100px) and (max-aspect-ratio:9/10)');",
        "const KMQ={matches:true,addEventListener(){},removeEventListener(){}}; // tasarımlarda sahneler her ekranda dokunarak ilerler\n",
    )
    app_base = degis(
        app_base,
        "if(KMQ.matches){const k=8;",
        "if(this.canvas.height>this.canvas.width){const k=8;",
    )
    app_base = degis(app_base, "if(!h)return null;const id=", "if(!h)return '';const id=")
    app_base = degis(
        app_base,
        "css:n=>getComputedStyle(document.documentElement).getPropertyValue(n).trim()",
        "css:n=>{const c=getComputedStyle(document.documentElement);return (c.getPropertyValue('--sh'+n.slice(1))||c.getPropertyValue(n)).trim()}",
    )
    app_base = app_base.replace(
        "ACC=()=>{const h=(getComputedStyle(document.documentElement).getPropertyValue('--green')",
        "ACC=()=>{const h=(getComputedStyle(document.documentElement).getPropertyValue('--sh-green')||getComputedStyle(document.documentElement).getPropertyValue('--green')",
    )
    app_base = degis(
        app_base,
        "x.fillText=function(s,px,py,mw){const m=",
        "x.fillText=function(s,px,py,mw){if(window.YAZISIZ)return;const m=",
    )
    app_base = degis(app_base, "const T=62,B=H*.6-8;", "const T=window.SAHNEUST||62,B=H*.6-8;")
    app_base = degis(
        app_base,
        "function demirPage(s,i){",
        "function demirPage(s,i,$=id=>document.getElementById(id)){",
    )
    if "if(!gor()){" not in app_base:
        raise RuntimeError("if(!gor()){ bulunamadı")
    app_base = app_base.replace("if(!gor()){", "if(!gor()||!cv.width||!cv.height){")

    site_css = oku(os.path.join(CACHE_ROOT, "assets", "site.css")).replace("Figtree,", "var(--yz),")
    ortak_css = oku(os.path.join(CACHE_ROOT, "tasarimlar", "ortak", "ortak.css"))
    ortak_yama_css = oku(os.path.join(TAS_ROOT, "ortak-yama.css"))
    ortak_diorama_css = oku(os.path.join(TAS_ROOT, "ortak-diorama.css"))
    ortak_js = oku(os.path.join(CACHE_ROOT, "tasarimlar", "ortak", "ortak.js"))
    ortak_diorama_js = oku(os.path.join(TAS_ROOT, "ortak-diorama.js"))

    variants = [
        {
            "src": "6-sinematik-inis",
            "out": "ornek-1-sinematik-inis.html",
            "title": "Kur'an Mucizeleri — Örnek 1: Gökten Yere (Fotogerçekçi Sinematik İniş)",
            "default_palet": "gece",
            "pal_key": "km_palet_6",
            "fonts": "\n".join([gentium, schibsted, familjen]),
        },
        {
            "src": "7-bento-kesif",
            "out": "ornek-2-bento-kesif.html",
            "title": "Kur'an Mucizeleri — Örnek 2: Bento Koyu Cam Vitrin (Fotogerçekçi)",
            "default_palet": "gece",
            "pal_key": "km_palet_7",
            "fonts": "\n".join([bricolage, gentium, schibsted]),
        },
        {
            "src": "8-editoryal-mushaf",
            "out": "ornek-3-editoryal-mushaf.html",
            "title": "Kur'an Mucizeleri — Örnek 3: Kil & Kor (Fotogerçekçi Editoryal Mushaf)",
            "default_palet": "parsomen",
            "pal_key": "km_palet_8",
            "fonts": "\n".join([gentium, schibsted]),
        },
        {
            "src": "9-scrollcraft-sinema",
            "out": "ornek-4-scrollcraft-sinema.html",
            "title": "Kur'an Mucizeleri — Örnek 4: Scroll-Craft Sinema & Fotogerçekçi Sergi",
            "default_palet": "parsomen",
            "pal_key": "km_palet_9",
            "fonts": "\n".join([gentium, schibsted]),
        },
    ]

    for v in variants:
        vdir = os.path.join(TAS_ROOT, v["src"])
        ust = oku(os.path.join(vdir, "ust.html"))
        tcss = oku(os.path.join(vdir, "tasarim.css"))
        tjs = oku(os.path.join(vdir, "tasarim.js"))
        tjs = tjs.replace(
            "Çizimler temsilîdir.",
            "Etkileşimli 2.5B bilimsel kesit sahnesi · Temsilî görselleştirme — fare/dokunma ve adımlarla inceleyin.",
        )

        app_v = degis(
            app_base,
            "localStorage.setItem('palet',p)",
            f"localStorage.setItem('{v['pal_key']}',p)",
        )
        app_v = degis(
            app_v,
            "{let p=null;try{p=localStorage.getItem('palet')}catch(e){}setPal(p||'gece')}",
            f"{{let p=null;try{{p=localStorage.getItem('{v['pal_key']}')}}catch(e){{}}setPal(p||'{v['default_palet']}')}}",
        )
        inject = (
            f"const KRESIM={kr_raw};\n"
            f"const ANLATIM={anl_json};\n"
            f"const TEMELBASTA=true;\n"
            f"{ortak_js}\n"
            f"{tjs}\n"
            f"{ortak_diorama_js}\n"
            f"hashGel();route();"
        )
        js = degis(app_v, "hashGel();route();", inject).replace("</script", "<\\/script")

        css_all = "\n".join([temel_yazi, v["fonts"], site_css, ortak_css, ortak_yama_css, tcss, ortak_diorama_css])
        html = f"""<!DOCTYPE html>
<html lang="tr" data-kok="./" data-sayfa="" data-palet="{v['default_palet']}" data-tasarim="{v['src']}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{v['title']}</title>
<style>
{css_all}
</style>
</head>
<body>
<a class="atla" href="#app">İçeriğe geç</a>
<div id="prog" aria-hidden="true"></div>
{ust}
<main id="app" tabindex="-1"></main>
{alt_html}
<script>{js}</script>
</body>
</html>
"""
        out_path = os.path.join(OUT_ROOT, v["out"])
        with open(out_path, "w", encoding="utf-8") as f:
            f.write(html)
        size_mb = os.path.getsize(out_path) / (1024 * 1024)
        print(f"OK -> {v['out']} ({size_mb:.2f} MB)")


if __name__ == "__main__":
    main()
