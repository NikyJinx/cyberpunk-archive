# MC-21 da mc21a (il fixer dà il pacco a Nana), mc21b (Nana inciampa e Nana spaventata), mc21c (il fixer minaccia),
# mc21d (quattro scagnozzi, servono anche per la MC-22), mc21e (pacco, pacco rotto, tombino) e mc21f (il palco).
# Sono già trasparenti tranne il palco. Qui: occhi di Nana dal viola al castano, figure separate, via i granelli.
# Scrive in tgc/critici: mc21-0 palco, 1 incarico, 2 Nana inciampa, 3 Nana spaventata, 4 fixer, 5…8 scagnozzi, 9 pacco,
# 10 pacco rotto, 11 tombino. Stampa le misure per W e H (quelle dell'originale: il file è ridotto con K).
# Solo Pillow e numpy; dalla radice del repository:  python tgc/critici/originali/l_mc21.py
import os
from collections import deque
import numpy as np
from PIL import Image

QUI = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.dirname(QUI)
K, C = .75, 4  # riduzione dei file; lato in pixel delle celle con cui si cercano le figure


def apri(n):
    return np.asarray(Image.open(os.path.join(QUI, n + ".webp")).convert("RGBA")).astype(np.float32)


def occhi(a, centri, r):
    Y, X = np.mgrid[:a.shape[0], :a.shape[1]]
    R, G, B = a[..., 0], a[..., 1], a[..., 2]
    viola = np.clip((R - G - 20) / 35, 0, 1) * np.clip((B - G - 8) / 25, 0, 1)
    for x, y in centri:
        m = viola * np.clip((r - np.hypot(X - x, Y - y)) / 2, 0, 1)
        lum = (R * .3 + G * .59 + B * .11)[..., None]
        bruno = np.clip(lum / 95 * np.array([128, 74, 38.]), 0, 255)
        a[..., :3] += (bruno - a[..., :3]) * m[..., None]
    return a


def figure(a, minimo):
    """maschere delle figure staccate, da sinistra a destra; quelle più piccole di minimo celle si scartano"""
    h, w = a.shape[0] // C, a.shape[1] // C
    piene = a[:h * C, :w * C, 3].reshape(h, C, w, C).max((1, 3)) > 60
    vista, trovate = np.zeros_like(piene), []
    for y, x in zip(*np.nonzero(piene)):
        if vista[y, x]:
            continue
        q, m = deque([(y, x)]), np.zeros_like(piene)
        vista[y, x] = m[y, x] = True
        while q:
            b, c = q.popleft()
            for i in range(max(0, b - 1), min(h, b + 2)):
                for j in range(max(0, c - 1), min(w, c + 2)):
                    if piene[i, j] and not vista[i, j]:
                        vista[i, j] = m[i, j] = True
                        q.append((i, j))
        if m.sum() >= minimo:
            trovate.append(m)
    trovate.sort(key=lambda m: np.nonzero(m.any(0))[0][0])
    return trovate


def salva(n, a, m, q=86):
    g = m.copy()  # una cella in più attorno, per tenere i bordi morbidi
    g[1:] |= m[:-1]; g[:-1] |= m[1:]; g[:, 1:] |= g[:, :-1].copy(); g[:, :-1] |= g[:, 1:].copy()
    g = np.kron(g, np.ones((C, C), bool))
    a = a.copy()
    a[..., 3] *= g[:a.shape[0], :a.shape[1]]
    ys, xs = np.nonzero(a[..., 3] > 16)
    b = xs.min(), ys.min(), xs.max() + 1, ys.max() + 1
    im = Image.fromarray(a.astype(np.uint8), "RGBA").crop(b)
    print(f"mc21-{n} W:{im.width},H:{im.height} da {tuple(int(v) for v in b)}")
    im.resize((round(im.width * K), round(im.height * K)), Image.LANCZOS).save(os.path.join(OUT, f"mc21-{n}.webp"), "WEBP", quality=q, method=6)


if __name__ == "__main__":
    Image.open(os.path.join(QUI, "mc21f.webp")).convert("RGB").save(os.path.join(OUT, "mc21-0.webp"), "WEBP", quality=86, method=6)
    a = occhi(apri("mc21a"), [(212, 357), (260.6, 352.4)], 9)
    salva(1, a, figure(a, 2000)[0])
    a = occhi(apri("mc21b"), [(636, 126), (684, 136.6), (1299, 147.6), (1359.5, 152)], 10)
    for n, m in zip((2, 3), figure(a, 2000)):
        salva(n, a, m)
    a = apri("mc21c")
    salva(4, a, figure(a, 2000)[0])
    a = apri("mc21d")
    f = figure(a, 2000)
    assert len(f) == 4, len(f)
    for n, m in enumerate(f, 5):
        salva(n, a, m)
    a = apri("mc21e")
    f = figure(a, 8)  # i pezzetti del pacco rotto sono figure a parte: si dividono per colonna
    for n, x0, x1 in ((9, 0, 450), (10, 450, 982), (11, 982, 1536)):
        salva(n, a, np.any([m for m in f if x0 <= np.nonzero(m.any(0))[0].mean() * C < x1], axis=0))
