# Gökçekoy Villaları – 64 sn tanıtım videosu montajı
# 8 hareketli sahne (Higgsfield) + 5 fotoğraf sahnesi (kodla yakınlaşma) + kapanış kartı
# Ses: seslendirme cümleleri sahnelere yerleştirilir, altında fon müziği (konuşurken kısılır)
import sys, subprocess, numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont, ImageFilter

W, H, FPS = 1920, 1080, 30
XF = 0.6                       # sahneler arası geçiş süresi
TOTAL = 64.0
K = sys.argv[2] if len(sys.argv) > 2 else "kaynak"   # klipler, görseller ve sesler
FONT_BASLIK = "fontlar/CormorantGaramond-600.ttf"
FONT_YAZI = "fontlar/Inter-SemiBold.otf"
DENIZ, KUM, KIREMIT = (18, 56, 74), (239, 230, 216), (200, 115, 79)

# (tür, dosya, başlangıç, bitiş, alt yazı etiketi, alt yazı)
SAHNELER = [
    ("v", "01-koy.mp4",        0, 5,  None, None),
    ("v", "02-sahil-yolu.mp4", 5, 10, "EGE KIYISINDA", "24 villa · 60.000 m²"),
    ("f", "dis-05.png",       10, 14, "BASLIK", None),
    ("v", "03-salon.mp4",     14, 19, None, None),
    ("f", "ic-02.png",        19, 23, "MALZEME", "Doğal taş ve meşe"),
    ("f", "ic-03.png",        23, 27, None, None),
    ("f", "ic-04.png",        27, 31, None, None),
    ("v", "04-poyraz.mp4",    31, 36, "POYRAZ", "5+1 · 420 m² · sonsuzluk havuzu"),
    ("v", "05-havuz.mp4",     36, 41, None, None),
    ("v", "06-iskele.mp4",    41, 46, "ÖZEL PLAJ", "Denize yalnızca 150 metre"),
    ("f", "gece-02.png",      46, 50, "TESLİM", "2028"),
    ("v", "07-gece-villa.mp4", 50, 55, None, None),
    ("v", "08-gece-koy.mp4",  55, 59, None, None),
]
KART = 59.0                    # kapanış kartının başladığı an

# Seslendirme: (kaynakta başlangıç, bitiş) -> videoda yerleşeceği an
CUMLELER = [(0.00, 2.42, 0.8), (2.97, 5.64, 5.6), (5.99, 7.15, 10.9), (7.73, 8.92, 15.0),
            (9.58, 11.26, 19.5), (11.74, 13.97, 23.5), (14.57, 16.66, 27.6), (17.14, 19.91, 31.7),
            (20.52, 25.66, 36.4), (26.27, 30.07, 41.8), (30.69, 34.17, 46.4), (34.77, 38.43, 59.6)]

def font(yol, boyut): return ImageFont.truetype(yol, boyut)

def kapla(im, olcek=1.15):
    """Görseli ekranı kaplayacak (biraz taşacak) boyuta getirir."""
    h, w = im.shape[:2]
    s = max(W * olcek / w, H * olcek / h)
    return cv2.resize(im, (int(w * s), int(h * s)), interpolation=cv2.INTER_AREA)

def yakinlas(src, u, z0, z1, px):
    """Fotoğraf sahnesi: yumuşak yakınlaşma ve hafif kayma (Ken Burns)."""
    e = u * u * (3 - 2 * u)
    sh, sw = src.shape[:2]
    s = max(W / sw, H / sh) * 1.08 * (z0 + (z1 - z0) * e)
    cx, cy = sw / 2 + px * sw * (2 * e - 1), sh / 2
    M = np.float32([[s, 0, W / 2 - cx * s], [0, s, H / 2 - cy * s]])
    return cv2.warpAffine(src, M, (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)

def klip_oku(yol):
    kap, kareler = cv2.VideoCapture(yol), []
    while True:
        ok, k = kap.read()
        if not ok: break
        kareler.append(k)
    return kareler

def katman(cizim):
    im = Image.new("RGBA", (W, H), (0, 0, 0, 0)); cizim(im, ImageDraw.Draw(im))
    a = np.asarray(im).astype(np.float32)
    return cv2.cvtColor(a[..., :3].astype(np.uint8), cv2.COLOR_RGB2BGR).astype(np.float32), a[..., 3:] / 255.0

def alt_golge(im):
    g = Image.new("L", (1, 380))
    for y in range(380): g.putpixel((0, y), int(170 * (y / 379) ** 1.8))
    siyah = Image.new("RGBA", (W, 380), (8, 22, 30, 255)); siyah.putalpha(g.resize((W, 380)))
    im.alpha_composite(siyah, (0, H - 380))

def altyazi_katmani(etiket, yazi):
    def c(im, d):
        alt_golge(im)
        x, y = 120, H - 210
        d.text((x, y), etiket, font=font(FONT_YAZI, 30), fill=KIREMIT + (255,))
        d.line([x, y + 50, x + 70, y + 50], fill=KUM + (230,), width=2)
        d.text((x, y + 62), yazi, font=font(FONT_BASLIK, 74), fill=(251, 248, 243, 255))
    return katman(c)

def baslik_katmani():
    def c(im, d):
        im.alpha_composite(Image.new("RGBA", (W, H), (8, 22, 30, 95)))      # açık zeminde okunsun diye hafif karartma
        alt_golge(im)
        golge = Image.new("RGBA", (W, H), (0, 0, 0, 0)); dg = ImageDraw.Draw(golge)
        dg.text(((W - dg.textlength("Gökçekoy Villaları", font=font(FONT_BASLIK, 140))) / 2, H - 354),
                "Gökçekoy Villaları", font=font(FONT_BASLIK, 140), fill=(0, 0, 0, 160))
        im.alpha_composite(golge.filter(ImageFilter.GaussianBlur(10)))
        f1, f2 = font(FONT_BASLIK, 140), font(FONT_YAZI, 32)
        t1, t2 = "Gökçekoy Villaları", "EGE KIYISINDA 24 VİLLA"
        d.text(((W - d.textlength(t1, font=f1)) / 2, H - 360), t1, font=f1, fill=(251, 248, 243, 255))
        d.line([(W - 120) / 2, H - 170, (W + 120) / 2, H - 170], fill=KIREMIT + (255,), width=3)
        d.text(((W - d.textlength(t2, font=f2)) / 2, H - 140), t2, font=f2, fill=KUM + (235,))
    return katman(c)

def kapanis_karti():
    arka = Image.open(f"{K}/gece-03.png").convert("RGB")
    s = max(W / arka.width, H / arka.height)
    arka = arka.resize((int(arka.width * s) + 1, int(arka.height * s) + 1)).crop((0, 0, W, H))
    arka = arka.resize((W // 4, H // 4)).filter(ImageFilter.GaussianBlur(5)).resize((W, H), Image.BICUBIC)
    im = Image.blend(arka, Image.new("RGB", (W, H), DENIZ), 0.72).convert("RGBA")
    d = ImageDraw.Draw(im)
    f1, f2, f3 = font(FONT_BASLIK, 150), font(FONT_BASLIK, 64), font(FONT_YAZI, 24)
    for t, f, y, renk in [("Gökçekoy Villaları", f1, 330, (251, 248, 243)), ("Denizin en sakin hâli.", f2, 560, KUM)]:
        d.text(((W - d.textlength(t, font=f)) / 2, y), t, font=f, fill=renk + (255,))
    d.line([(W - 140) / 2, 525, (W + 140) / 2, 525], fill=KIREMIT + (255,), width=3)
    not_ = "Hayali bir projedir. Görseller yapay zekâ ile üretilmiştir."
    d.text(((W - d.textlength(not_, font=f3)) / 2, H - 80), not_, font=f3, fill=KUM + (150,))
    return cv2.cvtColor(np.asarray(im.convert("RGB")), cv2.COLOR_RGB2BGR)

def karistir(kare, kat, a):
    if a <= 0: return kare
    rgb, al = kat; al = al * a
    return (kare.astype(np.float32) * (1 - al) + rgb * al).astype(np.uint8)

def kareler_hazirla():
    kaynak, katlar = [], []
    for i, (tur, dosya, a, b, et, yz) in enumerate(SAHNELER):
        if tur == "v": kaynak.append(klip_oku(f"{K}/{dosya}"))
        else: kaynak.append(kapla(cv2.imread(f"{K}/{dosya}")))
        katlar.append(baslik_katmani() if et == "BASLIK" else altyazi_katmani(et, yz) if et else None)
    return kaynak, katlar, kapanis_karti()

def sahne_karesi(i, t, kaynak, katlar):
    tur, _, a, b, et, _ = SAHNELER[i]
    u = min(max((t - (a - XF / 2)) / ((b - a) + XF), 0), 1)       # sahnenin 0..1 ilerlemesi
    if tur == "v":
        kl = kaynak[i]; k = kl[min(int(u * (len(kl) - 1)), len(kl) - 1)]   # klip sahneye yayılır
        f = cv2.resize(k, (W, H), interpolation=cv2.INTER_CUBIC)
    else:
        z = (1.0, 1.07) if i % 2 else (1.07, 1.0)
        f = yakinlas(kaynak[i], u, z[0], z[1], 0.015 if i % 2 else -0.015)
    if katlar[i] is not None:
        al = min(max((t - a - 0.35) / 0.6, 0), 1) * min(max((b - t - 0.1) / 0.4, 0), 1)
        f = karistir(f, katlar[i], al)
    return f

def kart_karesi(t, kart):
    k = min(max((t - KART) / (TOTAL - KART), 0), 1)
    M = cv2.getRotationMatrix2D((W / 2, H / 2), 0, 1.0 + 0.04 * k)
    return cv2.warpAffine(kart, M, (W, H), borderMode=cv2.BORDER_REFLECT)

def kare(t, kaynak, katlar, kart):
    aktif = [i for i, s in enumerate(SAHNELER) if s[2] - XF / 2 <= t < s[3] + XF / 2]
    parca = [("s", i, SAHNELER[i][2]) for i in aktif]
    if t >= KART - XF / 2: parca.append(("k", -1, KART))
    ciz = lambda p: sahne_karesi(p[1], t, kaynak, katlar) if p[0] == "s" else kart_karesi(t, kart)
    if len(parca) == 1: f = ciz(parca[0])
    else:
        w = min(max((t - (parca[1][2] - XF / 2)) / XF, 0), 1)
        f = cv2.addWeighted(ciz(parca[0]), 1 - w, ciz(parca[1]), w, 0)
    sol = min(t / 0.8, 1) * min((TOTAL - t) / 1.0, 1)          # başta ve sonda karartma
    return f if sol >= 1 else (f.astype(np.float32) * max(sol, 0)).astype(np.uint8)

def ses_filtresi(ses="[1:a]", muzik="[2:a]"):
    """Seslendirme cümlelerini yerleştirir, müziği konuşmada kısar (ducking)."""
    n = len(CUMLELER)
    parcalar = [f"{ses}asplit={n}" + "".join(f"[s{j}]" for j in range(n))]   # aynı sesi n kopyaya böl
    adlar = []
    for j, (a, b, hedef) in enumerate(CUMLELER):
        ms = int(hedef * 1000)
        parcalar.append(f"[s{j}]atrim={max(a - 0.08, 0):.2f}:{b + 0.12:.2f},asetpts=PTS-STARTPTS,adelay={ms}|{ms}[c{j}]")
        adlar.append(f"[c{j}]")
    parcalar.append("".join(adlar) + f"amix=inputs={len(adlar)}:normalize=0,apad=whole_dur={TOTAL},volume=1.6[ses]")
    parcalar.append("[ses]asplit=2[ses1][ses2]")
    parcalar.append(f"{muzik}atrim=0:{TOTAL},volume=0.55,afade=t=in:d=1.5,afade=t=out:st={TOTAL - 4.5}:d=4.5[muz]")
    parcalar.append("[muz][ses2]sidechaincompress=threshold=0.03:ratio=6:attack=30:release=600[muzk]")
    parcalar.append("[ses1][muzk]amix=inputs=2:normalize=0,alimiter=limit=0.95[sonses]")
    return ";".join(parcalar)

def main():
    cikis = sys.argv[1]
    if cikis == "kareler":
        kaynak, katlar, kart = kareler_hazirla()
        for t in [float(x) for x in sys.argv[3:]]:
            cv2.imwrite(f"kare_{t:05.2f}.jpg", kare(t, kaynak, katlar, kart), [cv2.IMWRITE_JPEG_QUALITY, 88])
        return
    kaynak, katlar, kart = kareler_hazirla()
    gecici = cikis + ".gecici.mp4"
    p = subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error",
                          "-f", "rawvideo", "-pix_fmt", "bgr24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
                          "-i", f"{K}/seslendirme.mp3", "-i", f"{K}/muzik.mp3",
                          "-filter_complex", ses_filtresi(),
                          "-map", "0:v", "-map", "[sonses]", "-c:v", "libx264", "-preset", "veryfast", "-crf", "20",
                          "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart",
                          "-t", str(TOTAL), gecici], stdin=subprocess.PIPE)
    for n in range(int(TOTAL * FPS)):
        p.stdin.write(kare(n / FPS, kaynak, katlar, kart).tobytes())
    p.stdin.close()
    if p.wait() == 0:
        import os; os.replace(gecici, cikis)
    else: sys.exit("render başarısız")

if __name__ == "__main__":
    main()
