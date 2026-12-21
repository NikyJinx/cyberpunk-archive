# MC-18 da mc18a (foglio con i disegni 1-3), mc18b (covo degli Scav), mc18c (John, trasparente), mc18d (quattro pezzi appesi, trasparente).
# Scrive in tgc/critici: mc18-0 il covo, mc18-1 il foglio, mc18-2 John ritagliato, mc18-3 la mano di John, mc18-4 l'occhio,
# mc18-5 il braccio meccanico, mc18-6 la gamba.
# Solo Pillow e numpy; dalla radice del repository:  python tgc/critici/originali/l_mc18.py
import os
import numpy as np
from PIL import Image

QUI = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.dirname(QUI)


def ritaglia(im, box=None, k=1.):
    """ritaglia sul disegno (alfa > 16), eventualmente dentro box, e rimpicciolisce di k"""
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


salva("mc18-0", Image.open(os.path.join(QUI, "mc18b.webp")).convert("RGB"))
salva("mc18-1", Image.open(os.path.join(QUI, "mc18a.webp")).convert("RGB"))
salva("mc18-2", ritaglia(Image.open(os.path.join(QUI, "mc18c.webp")).convert("RGBA"), k=.6), 88)
pezzi = Image.open(os.path.join(QUI, "mc18d.webp")).convert("RGBA")
salva("mc18-3", ritaglia(pezzi, (627, 0, 1254, 627), .5), 88)   # la mano nera e gialla: è quella di John
salva("mc18-4", ritaglia(pezzi, (0, 627, 627, 1254), .5), 88)   # l'occhio
salva("mc18-5", ritaglia(pezzi, (0, 0, 627, 627), .5), 88)         # il braccio meccanico
salva("mc18-6", ritaglia(pezzi, (627, 627, 1254, 1254), .5), 88)  # la gamba
