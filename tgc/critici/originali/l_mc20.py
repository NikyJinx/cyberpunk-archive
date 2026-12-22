# MC-20 da mc20a (laboratorio), mc20b (Nana al lavoro), mc20c (tavolo), mc20d (il gatto in due pose),
# mc20e (il progetto del braccio-bazooka) e mc20f (Nana che festeggia). b, c, d ed f sono già trasparenti.
# Scrive in tgc/critici: mc20-0 laboratorio, mc20-1 Nana al lavoro, mc20-2 tavolo, mc20-3 gatto seduto,
# mc20-4 progetto, mc20-5 Nana che festeggia, mc20-6 gatto in piedi. Stampa le misure dei ritagli per la voce di C.
# Solo Pillow e numpy; dalla radice del repository:  python tgc/critici/originali/l_mc20.py
import os
import numpy as np
from PIL import Image

QUI = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.dirname(QUI)


def apri(n):
    return Image.open(os.path.join(QUI, n + ".webp"))


def ritaglia(im, box=None):
    im = im.convert("RGBA")
    if box:
        im = im.crop(box)
    a = np.asarray(im)[..., 3] > 16
    ys, xs = np.flatnonzero(a.any(1)), np.flatnonzero(a.any(0))
    b = (xs[0], ys[0], xs[-1] + 1, ys[-1] + 1)
    return im.crop(b), b


def salva(n, im, q=86):
    im.save(os.path.join(OUT, n + ".webp"), "WEBP", quality=q, method=6)
    print(n, im.size)


salva("mc20-0", apri("mc20a").convert("RGB"))
salva("mc20-4", apri("mc20e").convert("RGB"), 88)
for n, f, box in (("mc20-1", "mc20b", None), ("mc20-2", "mc20c", None), ("mc20-3", "mc20d", (0, 0, 768, 1024)),
                  ("mc20-5", "mc20f", None), ("mc20-6", "mc20d", (768, 0, 1536, 1024))):
    im, b = ritaglia(apri(f), box)
    print("  ritaglio di", f, b)
    salva(n, im)
