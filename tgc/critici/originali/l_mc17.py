# MC-17 da mc17a (magazzino), mc17b/c/d (Nana, tre pose) e mc17s (foglio di sei agenti), tutti già trasparenti tranne lo sfondo.
# Scrive in tgc/critici: mc17-0 sfondo, mc17-1 agenti dietro Nana, mc17-2/3/4 le pose di Nana, mc17-5 agenti ai lati,
# mc17-6 i due in primo piano, mc17-7 quello che la copre alla fine; mc17-s1/s2/s4 agenti singoli per il tocco.
# Livelli grandi come lo sfondo (1024x1536): sulla carta tutti con s:.1. Solo Pillow e numpy; dalla radice del repository:
#   python tgc/critici/originali/l_mc17.py [cartella anteprime]
import os, sys
import numpy as np
from PIL import Image

QUI = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.dirname(QUI)
PREV = sys.argv[1] if len(sys.argv) > 1 else os.path.join(OUT, "..", "..", "..", "critici-lavoro", "mc17")
os.makedirs(PREV, exist_ok=True)
W, H = 1024, 1536


def rgba(n):
    return np.asarray(Image.open(os.path.join(QUI, n + ".webp")).convert("RGBA")).astype(np.float32)


def salva(n, a, q=88):
    Image.fromarray(np.clip(a, 0, 255).astype(np.uint8), "RGBA" if a.shape[2] == 4 else "RGB").save(os.path.join(OUT, n + ".webp"), "WEBP", quality=q, method=6)


# --- occhi: GPT li ha fatti rosa, nel riferimento sono castani. Solo i pixel rosati dentro un cerchio attorno a ogni iride
OCCHI = {"mc17b": [(495, 184), (557, 183)], "mc17c": [(490, 202), (562, 202)], "mc17d": [(474, 170), (533, 168)]}


def occhi(a, centri, r=11):
    Y, X = np.mgrid[:a.shape[0], :a.shape[1]]
    R, G, B = a[..., 0], a[..., 1], a[..., 2]
    rosa = np.clip((R - G - 25) / 40, 0, 1) * np.clip((B - G + 10) / 30, 0, 1)
    for x, y in centri:
        m = rosa * np.clip((r - np.hypot(X - x, Y - y)) / 3, 0, 1)
        lum = (R * .3 + G * .59 + B * .11)[..., None]
        bruno = np.clip(lum / 120 * np.array([118, 70, 40.]), 0, 255)
        a[..., :3] += (bruno - a[..., :3]) * m[..., None]
    return a


def scala(a, k):
    h, w = a.shape[:2]
    p = a.copy()
    p[..., :3] *= p[..., 3:] / 255  # premoltiplicato: niente aloni ai bordi
    im = Image.fromarray(np.clip(p, 0, 255).astype(np.uint8), "RGBA").resize((max(1, round(w * k)), max(1, round(h * k))), Image.LANCZOS)
    o = np.asarray(im).astype(np.float32)
    o[..., :3] /= np.maximum(o[..., 3:], 1) / 255
    return np.clip(o, 0, 255)


def incolla(tela, s, x, y):
    """s con il centro dei piedi in (x, y) sulla tela"""
    h, w = s.shape[:2]
    x0, y0 = int(round(x - w / 2)), int(round(y - h))
    a, b = max(0, x0), max(0, y0)
    c, d = min(W, x0 + w), min(H, y0 + h)
    if c <= a or d <= b:
        return
    p = s[b - y0:d - y0, a - x0:c - x0]
    al = p[..., 3:] / 255
    t = tela[b:d, a:c]
    t[..., :3] = p[..., :3] * al + t[..., :3] * (1 - al)
    t[..., 3:] = 255 * (al + t[..., 3:] / 255 * (1 - al))


# --- prospettiva del piazzale, non rigorosa: Nana alta 480 con i piedi a 1090, chi è più vicino cresce
alta = lambda y: 480 + (y - 1090) * 1.3

# --- agenti: sei figure nel foglio 3x2
S = rgba("mc17s")
agenti = []
for r in range(2):
    for c in range(3):
        cell = S[r * 512:(r + 1) * 512, c * 512:(c + 1) * 512]
        m = cell[..., 3] > 24
        ys, xs = np.flatnonzero(m.any(1)), np.flatnonzero(m.any(0))
        agenti.append(cell[ys[0]:ys[-1] + 1, xs[0]:xs[-1] + 1].copy())
# 0 di spalle che mira, 1 di spalle che cammina, 2 tre quarti da dietro verso destra, 3 di profilo verso destra,
# 4 tre quarti davanti verso sinistra, 5 di fronte


def agente(v, h, specchio=False, buio=0.):
    a = agenti[v]
    a = scala(a, h / a.shape[0])
    if specchio:
        a = a[:, ::-1].copy()
    if buio:  # più lontano = più scuro e più blu, come nelle stampe
        a[..., :3] = a[..., :3] * (1 - buio) + np.array([22, 34, 62.]) * buio
    return a


def livello(voci):
    t = np.zeros((H, W, 4), np.float32)
    for v, x, y, sp, buio, *h in sorted(voci, key=lambda q: q[2]):  # dal più lontano; h: altezza a mano
        incolla(t, agente(v, h[0] if h else alta(y), sp, buio), x, y)
    return t


L = {}
# dietro Nana, davanti alla saracinesca: guardano verso di noi (di fronte o tre quarti verso il centro)
L["mc17-1"] = livello([(4, 175, 992, True, .32), (5, 300, 972, False, .36), (4, 420, 962, True, .38),
                       (4, 615, 962, False, .38), (5, 735, 972, False, .36), (4, 860, 992, False, .32)])
# ai lati: tre quarti da dietro e di profilo, verso Nana
L["mc17-5"] = livello([(3, 30, 1225, False, .12), (2, 185, 1150, False, .2), (3, 1000, 1225, True, .12), (2, 845, 1150, True, .2)])
# primo piano, di spalle: uno a sinistra e uno a destra, il centro libero
L["mc17-6"] = livello([(0, 110, 1800, False, 0, 1000), (0, 915, 1780, True, 0, 980)])
# alla fine: quello che passa davanti a Nana
L["mc17-7"] = livello([(1, 560, 1880, False, 0, 1050)])

# --- Nana: le tre pose hanno la stessa inquadratura, stessa trasformazione per tutte
k = 640 / 1510  # Nana un po' più grande della prospettiva: è lei la protagonista
for i, n in enumerate(("mc17b", "mc17c", "mc17d"), 2):
    a = occhi(rgba(n), OCCHI[n])
    s = scala(a, k)
    t = np.zeros((H, W, 4), np.float32)
    incolla(t, s, 512, 1110 + (1536 - 1518) * k)  # i piedi dell'originale arrivano a 1518
    L[f"mc17-{i}"] = t

# --- sfondo
F = np.asarray(Image.open(os.path.join(QUI, "mc17a.webp")).convert("RGB")).astype(np.float32)
salva("mc17-0", F, 86)
for n, a in L.items():
    salva(n, a)
# agenti singoli per il tocco
for v in (0, 1, 3):
    salva(f"mc17-s{v + 1}", agente(v, 420))

# --- anteprime: le pose una accanto all'altra con tutto il cerchio, e gli occhi corretti
comp = []
for p in ("mc17-2", "mc17-3", "mc17-4"):
    c = F.copy()
    for n in ("mc17-1", p, "mc17-5", "mc17-6", "mc17-7"):
        al = L[n][..., 3:] / 255
        c = L[n][..., :3] * al + c * (1 - al)
    c[1040:] *= .55  # dove va la targa
    comp.append(c)
Image.fromarray(np.hstack(comp)[40:1440].astype(np.uint8)).resize((3 * 512, 700)).save(os.path.join(PREV, "anteprima-mc17.png"))
vis = [np.asarray(Image.fromarray(np.clip(occhi(rgba(n), OCCHI[n])[c[1] - 40:c[1] + 40, c[0] - 50:c[0] + 120, :3], 0, 255).astype(np.uint8)).resize((510, 240))) for n, c in ((n, OCCHI[n][0]) for n in OCCHI)]
Image.fromarray(np.hstack(vis)).save(os.path.join(PREV, "occhi-mc17.png"))
print("ok", ", ".join(sorted(L)), "->", OUT, "| anteprime in", os.path.abspath(PREV))
