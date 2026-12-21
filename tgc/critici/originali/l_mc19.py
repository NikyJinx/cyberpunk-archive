# MC-19 da mc19a (discoteca), mc19b (Kaide ed Echo che ballano: GPT ha disegnato una scacchiera al posto della trasparenza),
# mc19c (Kaide legato), mc19d (Echo legata e Melis), mc19s (sei mostriciattoli). c, d e s sono già trasparenti.
# Scrive in tgc/critici: mc19-0 la discoteca, mc19-1 il ballo, mc19-2 Echo e Melis, mc19-3 Kaide legato, mc19-m1…m6 i mostriciattoli.
# Solo Pillow e numpy; dalla radice del repository:  python tgc/critici/originali/l_mc19.py
import os
from collections import deque
import numpy as np
from PIL import Image, ImageFilter

QUI = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.dirname(QUI)


def apri(n):
    return Image.open(os.path.join(QUI, n + ".webp"))


def ritaglia(im, box=None, k=1.):
    if box:
        im = im.crop(box)
    a = np.asarray(im)[..., 3] > 16
    ys, xs = np.flatnonzero(a.any(1)), np.flatnonzero(a.any(0))
    im = im.crop((xs[0], ys[0], xs[-1] + 1, ys[-1] + 1))
    if k != 1:
        im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)
    return im


def salva(n, im, q=86):
    im.save(os.path.join(OUT, n + ".webp"), "WEBP", quality=q, method=6)
    print(n, im.size)


def senza_scacchiera(im):
    """la scacchiera è grigio neutro chiaro: si toglie dai bordi, nei buchi grandi e nei pezzetti tra i capelli (due grigi alternati)"""
    I = np.asarray(im.convert("RGB")).astype(np.int16)
    neutro = (I.max(2) - I.min(2) < 8) & (I.min(2) > 205)
    h, w = neutro.shape
    lab = np.zeros((h, w), np.int32)
    via = np.zeros((h, w), bool)
    n = 0
    for y0, x0 in zip(*np.nonzero(neutro)):
        if lab[y0, x0]:
            continue
        n += 1
        lab[y0, x0] = n
        q = deque([(y0, x0)])
        px = []
        bordo = False
        while q:
            y, x = q.popleft()
            px.append((y, x))
            bordo |= y in (0, h - 1) or x in (0, w - 1)
            for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                a, b = y + dy, x + dx
                if 0 <= a < h and 0 <= b < w and neutro[a, b] and not lab[a, b]:
                    lab[a, b] = n
                    q.append((a, b))
        ys, xs = zip(*px)
        L = I[list(ys), list(xs)].min(1)
        due_grigi = len(px) > 40 and (L > 246).mean() > .15 and (L < 240).mean() > .15  # i quadretti chiari e scuri insieme
        if bordo or len(px) > 1500 or due_grigi:
            ys, xs = zip(*px)
            via[list(ys), list(xs)] = True
    a = np.asarray(Image.fromarray((~via).astype(np.uint8) * 255).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(.8)))
    return Image.fromarray(np.dstack([I.astype(np.uint8), a]), "RGBA")


salva("mc19-0", apri("mc19a").convert("RGB"))
salva("mc19-1", ritaglia(senza_scacchiera(apri("mc19b")), k=.6), 88)
salva("mc19-2", ritaglia(apri("mc19d").convert("RGBA"), k=.4), 88)
salva("mc19-3", ritaglia(apri("mc19c").convert("RGBA"), k=.6), 88)
S = apri("mc19s").convert("RGBA")
for r in range(2):
    for c in range(3):
        salva(f"mc19-m{r * 3 + c + 1}", ritaglia(S, (c * 512, r * 512, (c + 1) * 512, (r + 1) * 512), .5), 88)

# mc19-n: solo i neon, i laser e i faretti della discoteca (colori accesi e saturi), per farli pulsare sopra lo sfondo
F = np.asarray(apri("mc19a").convert("RGB")).astype(np.float32)
mx, mn = F.max(2), F.min(2)
acceso = np.clip((mx - 170) / 60, 0, 1) * np.clip(((mx - mn) / np.maximum(mx, 1) - .45) / .25, 0, 1)
acceso *= 1 - ((F[..., 2] >= mx - 1) & (F[..., 0] < 140))  # non il blu dei muri
acceso *= np.clip((mx - 200) / 40, 0, 1)
acceso = np.asarray(Image.fromarray((acceso * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1)))
salva("mc19-n", Image.fromarray(np.dstack([F.astype(np.uint8), acceso]), "RGBA").resize((512, 768), Image.LANCZOS), 84)
