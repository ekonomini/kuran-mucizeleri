"""
derle.py — Tekil "Gökten Yere" sinematik Kur'an Mucizeleri sitesi (TR + EN çok sayfalı üretim).
Çıktılar:
  - assets/ (yazı tipleri, site.css, tema.js, simge.svg, kart/**, tasarim-tr.*, tasarim-en.*)
  - index.html, hakkinda/index.html, <id>/index.html (41 Türkçe konu sayfası)
  - en/index.html, en/hakkinda/index.html, en/<id>/index.html (41 İngilizce konu sayfası)
  - 404.html, sitemap.xml
Metinler, ayetler, mealler, hadisler, alıntılar ve ANLATIM verisi seriferoglu60/kuran-mucizeleri
kaynak reposundan birebir korunur.
"""
import hashlib
import html as html_mod
import json
import os
import re
import shutil

OUT_ROOT = os.path.dirname(os.path.abspath(__file__))
CACHE_ROOT = os.environ.get("KM_KAYNAK_REPO", os.path.join(OUT_ROOT, "_kaynak_repo"))
TAS_ROOT = os.path.join(OUT_ROOT, "tasarimlar")
KONU_IMG_DIR = os.path.join(OUT_ROOT, "gorseller", "konu")
ADIM_IMG_DIR = os.path.join(OUT_ROOT, "gorseller", "adim")
ASSETS_DIR = os.path.join(OUT_ROOT, "assets")
SITE_URL = "https://ekonomini.github.io/kuran-mucizeleri/"

CSP = (
    "default-src 'none'; "
    "script-src 'self'; "
    "style-src 'self' 'unsafe-inline'; "
    "font-src 'self' data:; "
    "img-src 'self' data: blob:; "
    "media-src 'self' https://everyayah.com blob: data:; "
    "connect-src 'self'; "
    "base-uri 'none'; "
    "form-action 'none'"
)


def oku(path):
    with open(path, "r", encoding="utf-8") as f:
        return f.read()


def yaz(path, content):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, "w", encoding="utf-8") as f:
        f.write(content)


def surum(path):
    h = hashlib.sha1()
    with open(path, "rb") as f:
        h.update(f.read())
    return h.hexdigest()[:8]


def degis(s, old, new):
    if old not in s:
        raise RuntimeError(f"Uygulama değişmiş, bulunamadı: {old[:120]}")
    return s.replace(old, new, 1)


def esc(s):
    return html_mod.escape(str(s if s is not None else ""), quote=True)


def kisalt(t):
    t = str(t or "")
    if len(t) <= 160:
        return t
    return re.sub(r"[\s,;:.]+\S*$", "", t[:158]) + "…"


def get_unicode_ranges():
    yazi_css = oku(os.path.join(CACHE_ROOT, "assets", "yazi", "yazi.css"))
    araliklar = re.findall(r"unicode-range:([^}]+)}", yazi_css)
    LATIN = next(a for a in araliklar if a.startswith("U+0000"))
    EXT = next(a for a in araliklar if a.startswith("U+0100"))
    return LATIN, EXT


def copy_static_assets():
    os.makedirs(ASSETS_DIR, exist_ok=True)
    # Temel dosyalar
    for fn in ("site.css", "tema.js", "simge.svg"):
        src = os.path.join(CACHE_ROOT, "assets", fn)
        if os.path.exists(src):
            shutil.copy2(src, os.path.join(ASSETS_DIR, fn))

    # assets/yazi — yalnız Amiri Quran + yerel Prata & Instrument Sans (eski fontları temizle)
    yazi_dst = os.path.join(ASSETS_DIR, "yazi")
    os.makedirs(yazi_dst, exist_ok=True)
    keep_files = {
        "amiri-quran-arabic.woff2",
        "amiri-quran-latin.woff2",
        "LISANS-amiri-quran.txt",
        "prata-latin-400-normal.woff2",
        "prata-latin-ext-400-normal.woff2",
        "instrument-sans-latin-wght-normal.woff2",
        "instrument-sans-latin-ext-wght-normal.woff2",
        "LISANS-prata.txt",
        "LISANS-instrument-sans.txt",
        "yazi.css",
    }
    for fn in os.listdir(yazi_dst):
        if fn not in keep_files:
            fp = os.path.join(yazi_dst, fn)
            if os.path.isfile(fp):
                os.remove(fp)

    for fn in ("amiri-quran-arabic.woff2", "amiri-quran-latin.woff2", "LISANS-amiri-quran.txt"):
        shutil.copy2(os.path.join(CACHE_ROOT, "assets", "yazi", fn), os.path.join(yazi_dst, fn))

    tyazi_src = os.path.join(TAS_ROOT, "yazi")
    for fn in (
        "prata-latin-400-normal.woff2",
        "prata-latin-ext-400-normal.woff2",
        "instrument-sans-latin-wght-normal.woff2",
        "instrument-sans-latin-ext-wght-normal.woff2",
        "LISANS-prata.txt",
        "LISANS-instrument-sans.txt",
    ):
        shutil.copy2(os.path.join(tyazi_src, fn), os.path.join(yazi_dst, fn))

    # assets/yazi/yazi.css — Amiri Quran satırlarını aynen koru, Figtree yerine Prata + Instrument Sans yaz
    src_yazi_css = oku(os.path.join(CACHE_ROOT, "assets", "yazi", "yazi.css"))
    amiri_lines = [ln for ln in src_yazi_css.splitlines() if "Amiri Quran" in ln]
    LATIN, EXT = get_unicode_ranges()
    yazi_css_out = "\n".join([
        "/* Yazı tipleri siteyle birlikte gelir, dış sunucuya istek atılmaz. Lisans: SIL OFL 1.1 (LISANS-*.txt) */",
        f"@font-face{{font-family:'Prata';font-style:normal;font-weight:400;font-display:swap;src:url(prata-latin-ext-400-normal.woff2) format('woff2');unicode-range:{EXT}}}",
        f"@font-face{{font-family:'Prata';font-style:normal;font-weight:400;font-display:swap;src:url(prata-latin-400-normal.woff2) format('woff2');unicode-range:{LATIN}}}",
        f"@font-face{{font-family:'Instrument Sans';font-style:normal;font-weight:400 700;font-display:swap;src:url(instrument-sans-latin-ext-wght-normal.woff2) format('woff2');unicode-range:{EXT}}}",
        f"@font-face{{font-family:'Instrument Sans';font-style:normal;font-weight:400 700;font-display:swap;src:url(instrument-sans-latin-wght-normal.woff2) format('woff2');unicode-range:{LATIN}}}",
        *amiri_lines,
        "",
    ])
    yaz(os.path.join(yazi_dst, "yazi.css"), yazi_css_out)

    # assets/ses — stüdyo akustik foley (.wav) dosyaları; eski dosyalar temizlenir
    ses_src = os.path.join(TAS_ROOT, "ses")
    ses_dst = os.path.join(ASSETS_DIR, "ses")
    os.makedirs(ses_dst, exist_ok=True)
    ses_files = sorted(fn for fn in os.listdir(ses_src) if fn.endswith(".wav")) if os.path.isdir(ses_src) else []
    for fn in os.listdir(ses_dst):
        fp = os.path.join(ses_dst, fn)
        if os.path.isfile(fp) and fn not in ses_files:
            os.remove(fp)
    for fn in ses_files:
        shutil.copy2(os.path.join(ses_src, fn), os.path.join(ses_dst, fn))

    # assets/kart
    kart_src = os.path.join(CACHE_ROOT, "assets", "kart")
    if os.path.isdir(kart_src):
        shutil.copytree(kart_src, os.path.join(ASSETS_DIR, "kart"), dirs_exist_ok=True)


def build_font_faces():
    LATIN, EXT = get_unicode_ranges()

    def face(ad, dosya_kalip, agirlik, stil="normal"):
        parts = []
        for k in ("latin", "latin-ext"):
            fn = dosya_kalip.replace("*", k) + ".woff2"
            ur = LATIN if k == "latin" else EXT
            parts.append(
                f"@font-face{{font-family:'{ad}';font-style:{stil};font-weight:{agirlik};"
                f"font-display:swap;src:url(yazi/{fn}) format('woff2');unicode-range:{ur}}}"
            )
        return "\n".join(parts)

    return "\n".join([
        face("Prata", "prata-*-400-normal", "400"),
        face("Instrument Sans", "instrument-sans-*-wght-normal", "400 700"),
    ])


def get_konu_ids():
    ids = []
    if os.path.isdir(KONU_IMG_DIR):
        for fn in sorted(os.listdir(KONU_IMG_DIR)):
            if fn.endswith(".webp"):
                tid = fn[:-5]
                if tid in ("tebbet", "kevser"):
                    continue
                ids.append(tid)
    return ids


def get_adim_keys():
    keys = []
    if os.path.isdir(ADIM_IMG_DIR):
        for fn in sorted(os.listdir(ADIM_IMG_DIR)):
            if fn.endswith(".webp"):
                keys.append(fn[:-5])
    return keys


def load_sections_meta(lang):
    js = oku(os.path.join(CACHE_ROOT, "assets", f"app-{lang}.js"))
    line = next(x for x in js.splitlines() if x.startswith("const S={"))
    S = json.loads(line[8:].rstrip().rstrip(";"))
    sure_map = {}
    for m in re.finditer(r"^(?:const SURE=|Object\.assign\(SURE,)(\{[\s\S]*?\})\);", js, re.M):
        raw = m.group(1)
        for km in re.finditer(r"(\d+)\s*:\s*['\"]([^'\"]+)['\"]", raw):
            sure_map[int(km.group(1))] = km.group(2)

    def ref_of(hero):
        parts = []
        by_sur = {}
        for k in hero:
            s_no, v_no = k.split(":")
            by_sur.setdefault(int(s_no), []).append(int(v_no))
        for s_no, vs in by_sur.items():
            name = sure_map.get(s_no, str(s_no))
            if len(vs) == 1:
                parts.append(f"{name} {s_no}:{vs[0]}")
            else:
                parts.append(f"{name} {s_no}:{vs[0]}-{vs[-1]}")
        return " · ".join(parts)

    return S, ref_of


def parse_ingilizce_pairs():
    src = oku(os.path.join(CACHE_ROOT, "tasarimlar", "ingilizce.mjs"))
    # Evaluate JS arrays cleanly via regex for [old, new] single/double quoted literals
    def grab_list(export_name):
        m = re.search(rf"export const {export_name}=\[([\s\S]*?)\];", src)
        if not m:
            return []
        block = m.group(1)
        # Match simple ["...", "..."] or ['...', '...']
        # Parse with small stateful scanner handling escapes
        pairs = []
        i = 0
        n = len(block)

        def read_str(pos):
            q = block[pos]
            pos += 1
            out = []
            while pos < n:
                ch = block[pos]
                if ch == "\\" and pos + 1 < n:
                    nxt = block[pos + 1]
                    if nxt == "n":
                        out.append("\n")
                    else:
                        out.append(nxt)
                    pos += 2
                    continue
                if ch == q:
                    return "".join(out), pos + 1
                out.append(ch)
                pos += 1
            raise RuntimeError("Unterminated string in ingilizce.mjs")

        while i < n:
            if block[i] == "/" and i + 1 < n and block[i + 1] == "/":
                nl = block.find("\n", i)
                i = n if nl < 0 else nl + 1
                continue
            if block[i] == "[":
                i += 1
                while i < n and block[i] in " \t\r\n":
                    i += 1
                a, i = read_str(i)
                while i < n and block[i] in " \t\r\n,":
                    i += 1
                b, i = read_str(i)
                pairs.append((a, b))
                while i < n and block[i] != "]":
                    i += 1
                i += 1
            else:
                i += 1
        return pairs

    return grab_list("ORTAK")


EN_TASARIM_JS = [
    ("ad:'Temeller', irtifa:'ÖLÇÜ & USÛL'", "ad:'Foundations', irtifa:'CRITERIA & METHOD'"),
    ("ad:'Uzay', irtifa:'+13.8 MRY IY'", "ad:'Space', irtifa:'+13.8B LY'"),
    ("ad:'Atmosfer', irtifa:'+100 KM'", "ad:'Atmosphere', irtifa:'+100 KM'"),
    ("ad:'Dağlar', irtifa:'+8.848 M'", "ad:'Mountains', irtifa:'+8,848 M'"),
    ("ad:'Canlılar', irtifa:'0 M · BİYOSFER'", "ad:'Living things', irtifa:'0 M · BIOSPHERE'"),
    ("ad:'İnsan', irtifa:'MİKRO EVREN'", "ad:'Human being', irtifa:'MICRO UNIVERSE'"),
    ("ad:'Deniz', irtifa:'-200 M'", "ad:'Sea', irtifa:'-200 M'"),
    ("ad:'Yerin altı', irtifa:'-6.371 KM'", "ad:'Underground', irtifa:'-6,371 KM'"),
    ("ad:'Tarih ve gaybden haberler', irtifa:'ZAMAN & MUSHAF'", "ad:'History and news of the Unseen', irtifa:'TIME & MANUSCRIPTS'"),
    ("['Teoriye dayanmama', 'Metinde açık atıf', 'Metinlerin karşılaştırılması']", "['Not based on theory', 'Explicit reference in the text', 'Comparing the texts']"),
    ("<h1>Kur'an <span>Mucizeleri</span></h1><p>Önce temel: mucize nedir, bir iddia nasıl tartılır? Sonra gökten yere inerek ${S.sections.length - k.ids.length} konu.</p>",
     "<h1>Qur'an <span>Miracles</span></h1><p>Foundations first: what is a miracle, and how is a claim weighed? Then ${S.sections.length - k.ids.length} topics, descending from sky to earth.</p>"),
    (">Temelden Başla<", ">Start with Foundations<"),
    (">İnişe Geç: ${esc(KAT[1].ad)} ↓<", ">Begin Descent: ${esc(KAT[1].ad)} ↓<"),
    ("<h2>Önce temel</h2>", "<h2>Foundations first</h2>"),
    ("Bu sitede her konuya şu üç ölçüyle bakılır:", "On this site every topic is weighed with these three criteria:"),
    ("}, s. ${", "}, p. ${"),
    ("Yolculuğa Başla: ${esc(KAT[1].ad)} ↓", "Begin the Journey: ${esc(KAT[1].ad)} ↓"),
    ('aria-label="Katman altimetresi"', 'aria-label="Layer altimeter"'),
    ("'Bir durak aşağı'", "'One stop down'"),
    ("'Bir durak yukarı'", "'One stop up'"),
    ("'Yolun sonu'", "'End of the path'"),
    ("'Yolun başı'", "'Start of the path'"),
    ("<b>Yolculuğa Dön</b>", "<b>Back to Journey</b>"),
    ("← Yolculuğa dön", "← Back to Journey"),
    ("Bulunduğunuz bölüm: ", "You are in: "),
    ("Meal: Türkiye Diyanet Vakfı", "Translation: Saheeh International"),
    ("Bu konuda geçen ayetler", "Verses mentioned in this topic"),
    ("Çizimler temsilîdir.", "The visuals are illustrative."),
    ("Kitaplardan, birebir", "From the books, word for word"),
    ("Kaynak kitaplar (", "Source books ("),
    ("Sorular ve itirazlar", "Questions and objections"),
    ("Neyin kesin, neyin yorum ya da aktarma olduğunu ayırmak anlatılanı güçlendirir.", "Separating what is certain from what is interpretation or report makes the account stronger."),
    ('aria-label="Komşu duraklar"', 'aria-label="Neighbouring stops"'),
    ("<span>Kur'an Mucizeleri</span>", "<span>Qur'an Miracles</span>"),
]

EN_TASARIM_CSS = [
    ("content: 'Katman seç'", "content: 'Select layer'"),
]


DARK_CSS_HELPER = (
    "const css=n=>({'--ink':'#F4F1EA','--soft':'#C8C3B8','--faint':'#9E988C',"
    "'--line':'rgba(244,241,234,0.22)','--bg':'#090B10','--panel':'#11141D',"
    "'--panel2':'#181C28','--gold':'#E5B664','--green':'#E5B664','--sea':'#E5B664',"
    "'--coral':'#E5955A','--fresh':'#5EC8B8','--deep':'#1F6FA3','--deep2':'#0B1826'}[n]"
    "||getComputedStyle(document.documentElement).getPropertyValue(n).trim())"
)


def patch_app(lang):
    s = oku(os.path.join(CACHE_ROOT, "assets", f"app-{lang}.js"))
    if lang == "tr":
        s = degis(
            s,
            "klasik tefsir yorumları kaynaklarımızda yer almıyor; bu yüzden sunumda yalnızca bir kaynağın yorumu aktarılır.",
            "klasik tefsir yorumları bu kitaplarda yer almıyor; onlar “Ayrıntılı anlatım” bölümünde veriliyor.",
        )
        s = degis(
            s,
            "Bu yüzden yorum tek bir kaynağa dayanıyor.",
            "Yani taradığımız kitaplar içinde yorum tek bir kitaba dayanıyor; başka tefsirlerin ne dediği “Ayrıntılı anlatım” bölümünde.",
        )

    # Çok sayfalı menü bağlantıları
    s = degis(
        s,
        "document.querySelectorAll('header.bar a:not([data-kok])')",
        "document.querySelectorAll('.ust a:not([data-kok])')",
    )
    # Sahne her ekranda dokunarak/oklarla ilerler
    s = degis(
        s,
        "const KMQ=matchMedia('(max-width:640px),(max-width:1100px) and (max-aspect-ratio:9/10)');",
        "const KMQ={matches:true,addEventListener(){},removeEventListener(){}};\n",
    )
    s = degis(s, "if(KMQ.matches){const k=8;", "if(this.canvas.height>this.canvas.width){const k=8;")
    # Koyu enstrüman renk yardımcısı (açık parşömen temada koyu kanvas yazıları kaybolmasın!)
    s = degis(s, "const css=n=>getComputedStyle(document.documentElement).getPropertyValue(n).trim()", DARK_CSS_HELPER)
    s = degis(
        s,
        "css:n=>getComputedStyle(document.documentElement).getPropertyValue(n).trim()",
        "css:n=>{const c=getComputedStyle(document.documentElement);return (c.getPropertyValue('--sh'+n.slice(1))||c.getPropertyValue(n)).trim()}",
    )
    s = s.replace(
        "ACC=()=>{const h=(getComputedStyle(document.documentElement).getPropertyValue('--green')",
        "ACC=()=>{const h=(getComputedStyle(document.documentElement).getPropertyValue('--sh-green')||getComputedStyle(document.documentElement).getPropertyValue('--green')",
    )
    s = s.replace(
        "const accOf=()=>rgbOf(getComputedStyle(document.documentElement).getPropertyValue('--green'))",
        "const accOf=()=>rgbOf('#E5B664')",
    )
    s = degis(s, "x.fillText=function(s,px,py,mw){const m=", "x.fillText=function(s,px,py,mw){if(window.YAZISIZ)return;const m=")
    s = degis(s, "const T=62,B=H*.6-8;", "const T=window.SAHNEUST||62,B=H*.6-8;")
    s = degis(s, "return {goster,adim:()=>k,", "return {goster,iste,adim:()=>k,")
    s = degis(s, "return {adim:g.adim,", "return {adim:g.adim,git:g.iste,")
    s = degis(s, "function demirPage(s,i){", "function demirPage(s,i,$=id=>document.getElementById(id)){")
    if "if(!gor()){" not in s:
        raise RuntimeError(f"if(!gor()){{ bulunamadı ({lang})")
    s = s.replace("if(!gor()){", "if(!gor()||!cv.width||!cv.height){")
    # Geçiş animasyonu sürelerini yarı yarıya kısalt (tüm alt sayfalar ve modüller)
    s = degis(s, "(t-t0)/1100", "(t-t0)/480")
    s = s.replace("(now-t0)/1300", "(now-t0)/580")
    s = s.replace("*(rm?1:0.12)", "*(rm?1:0.26)")
    s = s.replace("*(rm?1:.06)", "*(rm?1:.16)")
    s = s.replace("vis[i]=lerp(vis[i],i===sel?1:0,.12)", "vis[i]=lerp(vis[i],i===sel?1:0,.26)")
    s = s.replace("act[i]=lerp(act[i],i===sel?1:0,.14)", "act[i]=lerp(act[i],i===sel?1:0,.28)")
    s = s.replace("cur=lerp(cur,ST[lvl][2],.1)", "cur=lerp(cur,ST[lvl][2],.24)")
    s = s.replace("Math.min(k,4)*70+'ms'", "Math.min(k,4)*30+'ms'")
    s = s.replace("style=\"font:500 15px Figtree,sans-serif", "style=\"font:500 15px 'Instrument Sans',sans-serif")
    s = s.replace("style=\"font:600 16px Figtree,sans-serif", "style=\"font:600 16px 'Instrument Sans',sans-serif")
    s = s.replace("document.fonts.load('italic 400 30px Figtree')", "document.fonts.load('400 30px \"Instrument Sans\"')")
    s = s.replace("italic 400 ${mz}px Figtree,sans-serif", '400 ${mz}px "Instrument Sans",sans-serif')
    s = s.replace("italic 600 ${m?12:14}px Figtree,sans-serif", '600 ${m?12:14}px "Instrument Sans",sans-serif')
    s = s.replace("Figtree,sans-serif", '"Instrument Sans",sans-serif')
    s = s.replace("px Figtree", 'px "Instrument Sans"')
    # 128 kbps stüdyo kâri seçimi (ses-motoru.js → window.KM_KARI_TABAN)
    kari_eski = "'https://everyayah.com/data/Yasser_Ad-Dussary_128kbps/'"
    if kari_eski not in s:
        raise RuntimeError(f"Tilavet taban adresi bulunamadı ({lang})")
    s = s.replace(
        kari_eski,
        "(window.KM_KARI_TABAN?window.KM_KARI_TABAN():'https://everyayah.com/data/Husary_128kbps/')",
    )
    return s


def apply_pairs(text, pairs, label):
    for old, new in pairs:
        if old not in text:
            raise RuntimeError(f"{label} eşleşmedi: {old[:100]}")
        text = text.replace(old, new)
    return text


def build_anlatim_json():
    anl_dir = os.path.join(CACHE_ROOT, "tasarimlar", "anlatim")
    anl = {}
    for fn in sorted(os.listdir(anl_dir)):
        if fn.endswith(".json"):
            anl[fn[:-5]] = json.loads(oku(os.path.join(anl_dir, fn)))
    return anl


def anlatim_static_html(anl_dict, tid):
    a = anl_dict.get(tid)
    if not a:
        return ""
    parts = ["<h2>Ayrıntılı anlatım</h2>"]
    for b in a.get("bolumler", []):
        parts.append(f"<h3>{esc(b['baslik'])}</h3>")
        for p in b.get("paragraflar", []):
            ayet_txt = f" «{esc(p['parca'])}»" if p.get("ayet") else ""
            parts.append(f"<p>{esc(p['m'])}{ayet_txt}</p>")
    parts.append("<ol>")
    for k in a.get("kaynaklar", []):
        if k.get("url"):
            parts.append(f'<li><a href="{esc(k["url"])}">{esc(k["ad"])}</a></li>')
        else:
            parts.append(f"<li>{esc(k['ad'])}</li>")
    parts.append("</ol>")
    return "".join(parts)


def main():
    copy_static_assets()
    fonts_css = build_font_faces()
    konu_ids = get_konu_ids()
    adim_keys = get_adim_keys()
    print(f"Konu görseli: {len(konu_ids)} (tebbet & kevser fotoğrafsız), adım plakası: {len(adim_keys)}")

    anl_dict = build_anlatim_json()
    anl_json = json.dumps(anl_dict, ensure_ascii=False, separators=(",", ":"))
    print(f"Ayrıntılı anlatım: {len(anl_dict)}")

    site_css = oku(os.path.join(ASSETS_DIR, "site.css"))
    site_css = (
        ":root{--yz:'Instrument Sans',system-ui,sans-serif;--yz-baslik:'Prata',Georgia,serif}\n"
        + site_css
        .replace("Figtree,system-ui,sans-serif", "var(--yz)")
        .replace("Figtree,sans-serif", "var(--yz)")
        .replace("Figtree,", "var(--yz),")
        .replace("Figtree", "var(--yz)")
        .replace(
            "h1,h2,h3{font-family:var(--yz);font-weight:700;letter-spacing:-.025em;text-wrap:balance}",
            "h1,h2,h3{font-family:var(--yz-baslik);font-weight:400;font-style:normal;letter-spacing:-.015em;line-height:1.12;text-wrap:balance}",
        )
        .replace("font-style:italic", "font-style:normal")
    )
    yaz(os.path.join(ASSETS_DIR, "site.css"), site_css)

    ortak_css = (
        oku(os.path.join(CACHE_ROOT, "tasarimlar", "ortak", "ortak.css"))
        .replace(":root{--yz:Figtree}", ":root{--yz:'Instrument Sans',system-ui,sans-serif;--yz-baslik:'Prata',Georgia,serif}")
        .replace(".zm-b b{font-variant-numeric:proportional-nums}", "")
    )
    ortak_yama_css = oku(os.path.join(TAS_ROOT, "ortak-yama.css"))
    tcss_tr = oku(os.path.join(TAS_ROOT, "6-sinematik-inis", "tasarim.css"))
    ortak_diorama_css = oku(os.path.join(TAS_ROOT, "ortak-diorama.css"))
    ortak_moduller_css = oku(os.path.join(TAS_ROOT, "ortak-moduller.css"))
    kat8_madalyon_css = oku(os.path.join(TAS_ROOT, "kat8-madalyon.css"))
    ses_motoru_css = oku(os.path.join(TAS_ROOT, "ses-motoru.css"))

    ortak_js_tr = oku(os.path.join(CACHE_ROOT, "tasarimlar", "ortak", "ortak.js"))
    tjs_tr = oku(os.path.join(TAS_ROOT, "6-sinematik-inis", "tasarim.js"))
    km_steps_data_js = oku(os.path.join(TAS_ROOT, "km_steps_data.js"))
    sahne_kutsal_js = oku(os.path.join(TAS_ROOT, "sahne-kutsal.js"))
    sahne_tarih_js = oku(os.path.join(TAS_ROOT, "sahne-tarih.js"))
    ortak_diorama_js = oku(os.path.join(TAS_ROOT, "ortak-diorama.js"))
    ortak_moduller_js = oku(os.path.join(TAS_ROOT, "ortak-moduller.js"))
    kat8_madalyon_js = oku(os.path.join(TAS_ROOT, "kat8-madalyon.js"))
    ses_motoru_js = oku(os.path.join(TAS_ROOT, "ses-motoru.js"))

    en_ortak_pairs = parse_ingilizce_pairs()
    ortak_js_en = apply_pairs(ortak_js_tr, en_ortak_pairs, "ORTAK_EN")
    tjs_en = apply_pairs(tjs_tr, EN_TASARIM_JS, "TASARIM_EN")
    tcss_en = apply_pairs(tcss_tr, EN_TASARIM_CSS, "CSS_EN")

    kresim_bootstrap = (
        "const KM_ROOT=(()=>{const d=document.documentElement.dataset.gorsel;"
        "return d?new URL(d,location.href).href:new URL('./',location.href).href})();"
        "window.KM_ROOT=KM_ROOT;"
        f"const KM_IDS={json.dumps(konu_ids, ensure_ascii=False, separators=(',', ':'))};"
        f"window.KM_ADIM_SET=new Set({json.dumps(adim_keys, ensure_ascii=False, separators=(',', ':'))});"
        "const KRESIM=Object.fromEntries(KM_IDS.map(id=>[id,KM_ROOT+'gorseller/konu/'+id+'.webp']));"
    )

    for lang, ojs, tjs, tcss, anl_raw in [
        ("tr", ortak_js_tr, tjs_tr, tcss_tr, anl_json),
        ("en", ortak_js_en, tjs_en, tcss_en, "{}"),
    ]:
        app_js = patch_app(lang)
        inject = (
            f"{kresim_bootstrap}\n"
            f"const ANLATIM={anl_raw};\n"
            f"const TEMELBASTA=true;\n"
            f"{{const _ic=document.querySelector('link[rel=\"icon\"]');if(_ic)_ic.href=_ic.href;}}\n"
            f"{ojs}\n"
            f"{tjs}\n"
            f"{km_steps_data_js}\n"
            f"{sahne_kutsal_js}\n"
            f"{sahne_tarih_js}\n"
            f"{ortak_diorama_js}\n"
            f"{ortak_moduller_js}\n"
            f"{kat8_madalyon_js}\n"
            f"{ses_motoru_js}\n"
            f"hashGel();route();"
        )
        final_js = degis(app_js, "hashGel();route();", inject)
        final_css = "\n".join([
            "/* derle.py tarafından üretilir */",
            fonts_css,
            site_css,
            ortak_css,
            ortak_yama_css,
            tcss,
            ortak_diorama_css,
            ortak_moduller_css,
            kat8_madalyon_css,
            ses_motoru_css,
        ])
        yaz(os.path.join(ASSETS_DIR, f"tasarim-{lang}.js"), final_js)
        yaz(os.path.join(ASSETS_DIR, f"tasarim-{lang}.css"), final_css)
        for bad in ("Figtree", "Gentium Book Plus", "Schibsted Grotesk", "Familjen Grotesk"):
            if bad in final_css:
                raise RuntimeError(f"Eski font adı CSS içinde kaldı ({lang}): {bad}")
            if bad in final_js:
                raise RuntimeError(f"Eski font adı JS içinde kaldı ({lang}): {bad}")
        print(f"OK assets/tasarim-{lang}.js ({len(final_js)/1e6:.2f} MB) & .css ({len(final_css)/1024:.1f} KB)")

    V = {
        "yazi": surum(os.path.join(ASSETS_DIR, "yazi", "yazi.css")),
        "site": surum(os.path.join(ASSETS_DIR, "site.css")),
        "tema": surum(os.path.join(ASSETS_DIR, "tema.js")),
        "tr_css": surum(os.path.join(ASSETS_DIR, "tasarim-tr.css")),
        "tr_js": surum(os.path.join(ASSETS_DIR, "tasarim-tr.js")),
        "en_css": surum(os.path.join(ASSETS_DIR, "tasarim-en.css")),
        "en_js": surum(os.path.join(ASSETS_DIR, "tasarim-en.js")),
    }

    en_idx_html = oku(os.path.join(CACHE_ROOT, "en", "index.html"))
    m_en_ft = re.search(r'<footer class="ft"><div class="wrap"><p>([\s\S]*?)</p>', en_idx_html)
    alt_en = m_en_ft.group(1) if m_en_ft else "Verses: Uthmani text and Saheeh International translation."

    D = {
        "tr": {
            "on": "", "ad": "Kur'an Mucizeleri", "menu": "Ana menü", "yol": "Yolculuk", "ara": "Konu ara",
            "h": "Hakkında", "ses": "Site sesleri", "tema": "Okuma temasını değiştir", "atla": "İçeriğe geç",
            "soru": "Sorular ve itirazlar", "tum": "Bütün konular", "locale": "tr_TR",
            "acik": "Kur'an'daki 41 konu: gökten yere sinematik iniş, 2.5B etkileşimli kesitler, kaynaklar ve itirazlar.",
            "hak": "Bu sunum nasıl hazırlandı, hangi kaynaklar kullanıldı?",
            "alt": esc("Ayetler: Arapça Uthmani metin ve Türkiye Diyanet Vakfı meali (alquran.cloud). Alıntılar verilen kaynak kitaplardan birebir alınmıştır; İngilizce alıntıların Türkçe çevirileri bize aittir. Sayfa numaraları PDF sayfa sırasıdır. Klavyede ← → ile konular arasında geçebilirsiniz."),
        },
        "en": {
            "on": "en/", "ad": "Qur'an Miracles", "menu": "Main menu", "yol": "Journey", "ara": "Search",
            "h": "About", "ses": "Site sounds", "tema": "Switch reading theme", "atla": "Skip to content",
            "soru": "Questions and objections", "tum": "All topics", "locale": "en_US",
            "acik": "41 topics from the Qur'an: cinematic sky-to-earth descent, 2.5D interactive cutaways, sources and objections.",
            "hak": "How was this presentation prepared, and which sources were used?",
            "alt": alt_en,
        },
    }

    def render_page(lang, tid, baslik, aciklama, govde):
        d = D[lang]
        aciklama = kisalt(aciklama)
        derin = (1 if tid else 0) + (1 if lang == "en" else 0)
        r = "../" * derin or "./"
        dk = "../" if tid else "./"
        u = f"{tid}/" if tid else ""
        adres_tr = SITE_URL + D["tr"]["on"] + u
        adres_en = SITE_URL + D["en"]["on"] + u
        adres = adres_tr if lang == "tr" else adres_en
        kart = f"{SITE_URL}assets/kart/{lang}/{'ana' if (not tid or tid == 'hakkinda') else tid}.jpg"
        dl, dad = ("tr", "Türkçe") if lang == "en" else ("en", "English")
        other_href = f"{r}{'en/' if dl == 'en' else ''}{u}"
        other_kok = "en/" if dl == "en" else "../"

        ust = (
            f'<header class="ust">'
            f'<a class="ad" href="{dk}">{esc(d["ad"])}</a>'
            f'<nav aria-label="{d["menu"]}">'
            f'<a href="{dk}" id="nM">{d["yol"]}</a>'
            f'<button type="button" id="tumu">{d["ara"]}</button>'
            f'<a href="{dk}hakkinda/" id="nH">{d["h"]}</a>'
            f'</nav>'
            f'<div class="ust-sag">'
            f'<div class="langsw"><a href="{other_href}" data-kok="{other_kok}" lang="{dl}" hreflang="{dl}" title="{dad}">{dl.upper()}</a></div>'
            f'<button type="button" id="sesG" aria-pressed="false" aria-label="{d["ses"]}" hidden></button>'
            f'<button type="button" id="tema" aria-label="{d["tema"]}" hidden></button>'
            f'</div>'
            f'</header>'
        )

        html = f"""<!DOCTYPE html>
<html lang="{lang}" data-palet="gece" data-kok="{dk}" data-gorsel="{r}" data-sayfa="{tid}">
<head>
<meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="{CSP}">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{esc(baslik)}</title>
<meta name="description" content="{esc(aciklama)}">
<link rel="canonical" href="{adres}">
<link rel="alternate" hreflang="tr" href="{adres_tr}">
<link rel="alternate" hreflang="en" href="{adres_en}">
<link rel="alternate" hreflang="x-default" href="{adres_tr}">
<meta property="og:type" content="{'article' if (tid and tid != 'hakkinda') else 'website'}">
<meta property="og:site_name" content="{esc(d['ad'])}">
<meta property="og:locale" content="{d['locale']}">
<meta property="og:title" content="{esc(baslik)}">
<meta property="og:description" content="{esc(aciklama)}">
<meta property="og:url" content="{adres}">
<meta property="og:image" content="{kart}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="{r}assets/simge.svg" type="image/svg+xml">
<link rel="stylesheet" href="{r}assets/yazi/yazi.css?v={V['yazi']}">
<link rel="stylesheet" href="{r}assets/tasarim-{lang}.css?v={V[lang + '_css']}">
</head>
<body>
<a class="atla" href="#app">{d['atla']}</a>
<div id="prog" aria-hidden="true"></div>
{ust}
<main id="app" tabindex="-1">{govde}</main>
<footer class="ft"><div class="wrap"><p>{d['alt']}</p></div></footer>
<script src="{r}assets/tasarim-{lang}.js?v={V[lang + '_js']}"></script>
</body>
</html>
"""
        out_path = os.path.join(OUT_ROOT, d["on"], u, "index.html")
        yaz(out_path, html)

    adresler = []
    page_count = 0
    for lang in ("tr", "en"):
        S, ref_of = load_sections_meta(lang)
        d = D[lang]
        liste = lambda prefix: (
            f"<h2>{d['tum']}</h2><ul>"
            + "".join(f'<li><a href="{prefix}{s["id"]}/">{esc(s["baslik"])}</a> ({esc(ref_of(s["hero"]))})</li>' for s in S["sections"])
            + "</ul>"
        )
        render_page(lang, "", d["ad"], d["acik"], f'<div class="narrow"><h1>{esc(d["ad"])}</h1><p>{esc(d["acik"])}</p>{liste("./")}</div>')
        render_page(lang, "hakkinda", f"{d['h']} | {d['ad']}", d["hak"], f'<div class="narrow"><h1>{d["h"]}</h1><p>{esc(d["hak"])}</p></div>')
        page_count += 2
        for s in S["sections"]:
            ref = ref_of(s["hero"])
            ay = "".join(
                f'<p class="ar" lang="ar" dir="rtl">{esc(S["ayet"][k]["ar"])}</p><p>{esc(S["ayet"][k]["tr"])}</p>'
                for k in s["hero"]
            )
            soru_html = "".join(f"<h3>{esc(q[0])}</h3><p>{esc(q[1])}</p>" for q in s["sorular"])
            anl_html = anlatim_static_html(anl_dict, s["id"]) if lang == "tr" else ""
            govde = f'<article class="narrow"><h1>{esc(s["baslik"])}</h1><p>{esc(ref)}</p>{ay}<p>{esc(s["lead"])}</p>{anl_html}<h2>{d["soru"]}</h2>{soru_html}{liste("../")}</article>'
            render_page(lang, s["id"], f"{s['baslik']} ({ref}) | {d['ad']}", s["kisa"], govde)
            page_count += 1
            if lang == "tr":
                adresler.append(f"{s['id']}/")

    # 404.html
    yaz(
        os.path.join(OUT_ROOT, "404.html"),
        f"""<!DOCTYPE html>
<html lang="tr">
<head>
<meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="{CSP}">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>Sayfa bulunamadı | Kur'an Mucizeleri</title>
<link rel="icon" href="/kuran-mucizeleri/assets/simge.svg" type="image/svg+xml">
<script src="/kuran-mucizeleri/assets/tema.js?v={V['tema']}"></script>
<link rel="stylesheet" href="/kuran-mucizeleri/assets/yazi/yazi.css?v={V['yazi']}">
<link rel="stylesheet" href="/kuran-mucizeleri/assets/site.css?v={V['site']}">
</head>
<body><main><div class="narrow" style="padding-block:18vh"><h1>Sayfa bulunamadı</h1><p>Bu adreste bir sayfa yok. <a href="/kuran-mucizeleri/">Bütün mucizelere dönün</a>.</p><p lang="en">Page not found. <a href="/kuran-mucizeleri/en/">Go to all miracles</a>.</p></div></main></body>
</html>
""",
    )

    # sitemap.xml
    hepsi = ["", "hakkinda/"] + adresler
    urls = []
    for u in hepsi:
        for lang in ("tr", "en"):
            loc = SITE_URL + D[lang]["on"] + u
            alt_tr = SITE_URL + D["tr"]["on"] + u
            alt_en = SITE_URL + D["en"]["on"] + u
            urls.append(
                f'<url><loc>{loc}</loc>'
                f'<xhtml:link rel="alternate" hreflang="tr" href="{alt_tr}"/>'
                f'<xhtml:link rel="alternate" hreflang="en" href="{alt_en}"/></url>'
            )
    yaz(
        os.path.join(OUT_ROOT, "sitemap.xml"),
        '<?xml version="1.0" encoding="UTF-8"?>\n'
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n'
        + "\n".join(urls)
        + "\n</urlset>\n",
    )
    print(f"OK: Toplam {page_count} HTML sayfası + 404.html + sitemap.xml üretildi!")


if __name__ == "__main__":
    main()
