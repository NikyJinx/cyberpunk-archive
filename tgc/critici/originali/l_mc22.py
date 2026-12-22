# MC-22 da mc22a (Nana: guardia, pugno, gomitata), mc22b (Nana: spazzata, calcio volante, vittoria), mc22c (tre scagnozzi,
# in piedi e colpiti), mc22d (quello grosso: fermo, in carica, colpito) e mc22e (la strada).
# Tutto diventa pixel art vera: un pixel della carta vale .64cqw per figure e sfondo, colori piatti, contorno nero di 1 pixel.
# Gli occhi di Nana non si ridisegnano a mano (non piacevano): per ogni posa si cerca l'allineamento della griglia che li
# conserva meglio e i loro colori hanno più peso nella tavolozza. Nel pugno si correggono le braccia (erano mescolate: quello
# teso tutto di metallo, l'altro tutto di pelle). Attorno a Nana, un filo di luce.
# Scrive in tgc/critici mc22-0 (strada), n0…n5 (Nana), c/v/s 0-1 (cresta, scatola, visore: in piedi e colpiti), g0…g2 (quello
# grosso), x (scintilla) e stampa le misure in pixel della carta.
# Solo Pillow e numpy; dalla radice del repository:  python tgc/critici/originali/l_mc22.py
import os
import sys
import numpy as np
from PIL import Image, ImageDraw, ImageEnhance

QUI = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.dirname(QUI)
NERO, X = (12, 9, 16), 6  # X: ogni pixel si salva come un quadretto 6x6, così resta netto a ogni grandezza


def apri(n):
    return Image.open(os.path.join(QUI, n + ".webp")).convert("RGBA")


def braccia(im):
    """nel pugno: braccio teso di metallo, braccio piegato di pelle"""
    A = np.asarray(im).astype(np.float32).copy()
    R, G, B = (A[..., i].copy() for i in range(3))
    l = R * .3 + G * .59 + B * .11

    def zona(p):
        m = Image.new("L", im.size)
        ImageDraw.Draw(m).polygon(p, fill=255)
        return np.asarray(m) > 0

    def tinta(m, toni, forza=1):
        x = np.linspace(0, 255, len(toni))
        A[m, :3] = np.stack([np.interp(l[m] * forza, x, [t[i] for t in toni]) for i in range(3)], -1)
    metallo = [(20, 20, 28), (62, 64, 80), (118, 122, 138), (190, 196, 208), (235, 240, 245)]
    pelle = [(40, 16, 20), (150, 78, 62), (214, 132, 98), (240, 168, 128), (250, 200, 165)]
    t = zona([(792, 288), (872, 288), (872, 352), (806, 372), (796, 352)])
    luci = t & (B > R + 25) & (B > 90)
    tinta(t & ~luci & (R > B + 15) & (l > 45), metallo, .62)
    A[luci, :3] = (40, 190, 245)
    p = zona([(574, 300), (640, 296), (662, 326), (652, 350), (672, 385), (625, 452), (570, 448)])
    segni = p & (B > R + 50) & (B > 140)
    tinta(p & ~segni & (l > 42) & (R < B + 18), pelle)
    A[segni, :3] = (38, 110, 170)
    return Image.fromarray(A.astype(np.uint8), "RGBA")


def riduci(im, w, h):
    """per ogni pixel il colore mediano (per luminosità) della sua cella: tiene i dettagli netti più della media"""
    n = 7
    a = np.asarray(im.resize((w * n, h * n), Image.BOX)).astype(np.float32)
    c = a.reshape(h, n, w, n, 4).swapaxes(1, 2).reshape(h, w, n * n, 4)
    pieno = c[..., 3].mean(2) > 128
    c = c.reshape(h, w, n * n, 4)
    l = np.where(c[..., 3] > 128, c[..., 0] * .3 + c[..., 1] * .59 + c[..., 2] * .11, -1)
    o = np.argsort(l, 2)
    k = n * n - 1 - (c[..., 3] > 128).sum(2) // 2  # il mediano dei soli punti pieni
    j = np.take_along_axis(o, np.clip(k, 0, n * n - 1)[..., None], 2)
    return np.take_along_axis(c[..., :3], j[..., None], 2)[:, :, 0].astype(np.uint8), pieno


def pulisci(p, minimo=5):
    """via i granelli isolati"""
    p, visti = p.copy(), np.zeros_like(p)
    for y, x in zip(*np.nonzero(p)):
        if visti[y, x]:
            continue
        visti[y, x], g = True, [(y, x)]
        for b, c in g:
            for i, j in ((b + 1, c), (b - 1, c), (b, c + 1), (b, c - 1)):
                if 0 <= i < p.shape[0] and 0 <= j < p.shape[1] and p[i, j] and not visti[i, j]:
                    visti[i, j] = True
                    g.append((i, j))
        if len(g) < minimo:
            for q in g:
                p[q] = False
    return p


def tavola(rgb, m, colori, conta=None):
    vivo = Image.fromarray(rgb)
    vivo = ImageEnhance.Contrast(ImageEnhance.Color(vivo).enhance(1.25)).enhance(1.12)
    punti = np.asarray(vivo)[m]
    if conta is not None:  # i colori di questa zona pesano di più
        punti = np.concatenate([punti] + [np.asarray(vivo)[conta]] * 12)
    fig = Image.fromarray(punti.reshape(1, -1, 3))
    pal = fig.quantize(colori, method=Image.Quantize.MAXCOVERAGE, kmeans=4)
    return np.asarray(vivo.quantize(palette=pal, dither=Image.Dither.NONE).convert("RGB")).copy()


def salva(n, a):
    Image.fromarray(np.kron(a, np.ones((X, X, 1), np.uint8))).save(os.path.join(OUT, f"mc22-{n}.webp"), lossless=True, method=6)


def figura(n, im, box, passo):
    im = im.crop(box)
    c, m = riduci(im, round(im.width / passo), round(im.height / passo))
    m = pulisci(m)
    ys, xs = np.nonzero(m.any(1))[0], np.nonzero(m.any(0))[0]
    c, m = (v[ys[0]:ys[-1] + 1, xs[0]:xs[-1] + 1] for v in (c, m))
    q = tavola(c, m, 22)
    p = np.pad(m, 1)
    q[m & ~(p[:-2, 1:-1] & p[2:, 1:-1] & p[1:-1, :-2] & p[1:-1, 2:])] = NERO
    a = np.dstack([q, m * np.uint8(255)])
    salva(n, a)
    print(f"mc22-{n}  {a.shape[1]}x{a.shape[0]}")
    return a


def cuore(a, x, y, p=8):
    """riduzione che guarda solo il centro di ogni cella: i dettagli restano netti"""
    h, w = (a.shape[0] - y) // p, (a.shape[1] - x) // p
    c = a[y:y + h * p, x:x + w * p].reshape(h, p, w, p, 4).swapaxes(1, 2)
    q = p // 2
    return np.median(c[:, :, q - 2:q + 2, q - 2:q + 2, :3].reshape(h, w, 16, 3), 2).astype(np.uint8), c[..., 3].mean((2, 3)) > 128


def nana(n, im, box, occhi):
    f = Image.new("RGB", im.size, NERO)
    f.paste(im, mask=im.getchannel("A"))
    a = np.dstack([np.asarray(f), np.asarray(im)[..., 3]])[box[1]:box[3], box[0]:box[2]]
    x0, y0, x1, y1 = occhi[0] - box[0], occhi[1] - box[1], occhi[2] - box[0], occhi[3] - box[1]
    vero, meglio = a[y0:y1, x0:x1, :3].astype(float), None
    for x in range(8):
        for y in range(8):
            c, m = cuore(a, x, y)
            g = np.kron(c, np.ones((8, 8, 1)))[y0 - y:y1 - y, x0 - x:x1 - x]
            d = np.abs(g - vero).mean()
            if meglio is None or d < meglio[0]:
                meglio = d, c, m, x, y
    _, c, m, x, y = meglio
    m = pulisci(m)
    viso = np.zeros_like(m)
    viso[(y0 - y) // 8:(y1 - y) // 8 + 1, (x0 - x) // 8:(x1 - x) // 8 + 1] = True
    q = tavola(c, m, 30, viso & m)
    p = np.pad(m, 1)
    q[m & ~(p[:-2, 1:-1] & p[2:, 1:-1] & p[1:-1, :-2] & p[1:-1, 2:])] = NERO
    a, p = np.pad(np.dstack([q, m * np.uint8(255)]), ((1, 1), (1, 1), (0, 0))), np.pad(m, 2)
    a[(p[:-2, 1:-1] | p[2:, 1:-1] | p[1:-1, :-2] | p[1:-1, 2:]) & ~p[1:-1, 1:-1]] = (*LUCE, 255)
    ys, xs = np.nonzero(a[..., 3].any(1))[0], np.nonzero(a[..., 3].any(0))[0]
    a = a[ys[0]:ys[-1] + 1, xs[0]:xs[-1] + 1]
    salva(n, a)
    print(f"mc22-{n}  {a.shape[1]}x{a.shape[0]}")
    return a


OCCHI = {"n0": (234, 217, 330, 265), "n1": (727, 217, 823, 265), "n2": (1342, 212, 1438, 260),
         "n3": (165, 531, 261, 579), "n4": (815, 321, 911, 369), "n5": (1342, 288, 1438, 336)}
LUCE = (158, 126, 255)


def scintilla(n=33):
    c = n // 2
    a = np.zeros((n, n, 4), np.uint8)
    y, x = np.mgrid[:n, :n] - c
    r, q = np.hypot(x, y), np.arctan2(y, x)
    raggio = (.45 + .55 * np.abs(np.cos(4 * q))) * np.where(np.cos(8 * q + .01) > 0, 1, .9) * np.where(np.abs(np.sin(2 * q)) > .7, .82, 1)
    for k, col in ((16, NERO), (14.5, (255, 122, 24)), (11, (255, 224, 60)), (7, (255, 255, 255))):
        a[r <= k * raggio] = (*col, 255)
    salva("x", a)


if __name__ == "__main__":
    A, B, Cc, D = braccia(apri("mc22a")), apri("mc22b"), apri("mc22c"), apri("mc22d")
    f = {}
    for n, im, box in (("n0", A, (0, 60, 510, 920)), ("n1", A, (520, 60, 1084 + 10, 920)), ("n2", A, (1086, 60, 1536, 920)),
                       ("n3", B, (0, 380, 594, 900)), ("n4", B, (594, 200, 1118, 720)), ("n5", B, (1118, 100, 1536, 950))):
        f[n] = nana(n, im, box, OCCHI[n])
    for n, box in (("c0", (100, 0, 480, 535)), ("v0", (590, 90, 970, 535)), ("s0", (1090, 40, 1470, 535)),
                   ("c1", (20, 550, 500, 1020)), ("v1", (560, 600, 1020, 1015)), ("s1", (1050, 550, 1536, 1010))):
        f[n] = figura(n, Cc, box, 5.6)
    for n, box in (("g0", (20, 150, 445, 840)), ("g1", (447, 250, 1032, 810)), ("g2", (1034, 200, 1520, 820))):
        f[n] = figura(n, D, box, 5.8)
    c, m = riduci(apri("mc22e"), 160, 240)
    salva("0", tavola(c, m, 40))
    scintilla()
    if len(sys.argv) > 1:  # prova: tutti gli sprite in un foglio
        W = Image.new("RGB", (1500, 1500), (70, 60, 110))
        x = y = r = 0
        for a in f.values():
            i = Image.fromarray(a).resize((a.shape[1] * 3, a.shape[0] * 3), Image.NEAREST)
            if x + i.width > 1500:
                x, y, r = 0, y + r + 10, 0
            W.paste(i, (x, y), i)
            x, r = x + i.width + 10, max(r, i.height)
        W.save(sys.argv[1])
