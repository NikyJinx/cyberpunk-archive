"""Prepara i livelli di una carta Momenti Critici: sfondo + personaggi già separati (PNG trasparente o su tinta unita).

  python strati.py 17 --fondo sala.png --livello echo.png --livello madre.png@riduci=2 [--su 120]
        [--chiave auto|no|verde|blu|#rrggbb] [--qualita .86] [--anteprima CARTELLA] [--sovrascrivi]

Scrive tgc/critici/mc17-0.webp (sfondo) e mc17-1.webp, mc17-2.webp... (livelli, nell'ordine dato: dal più lontano
al più vicino), un'anteprima su verde e una bozza della voce per C in tgc/critici/index.html.

Opzioni di un livello, dopo il nome del file separate da @:
  riduci=K   rimpicciolisce di K volte (le immagini di GPT sono spesso più grandi di quanto serve sulla carta)
  chiave=... come --chiave, solo per quel livello
--chiave auto: usa la trasparenza se c'è, altrimenti toglie la tinta unita letta negli angoli (verde, blu...).
--su N: aggiunge N pixel in alto allo sfondo, specchiati, per i livelli che escono dalla cornice (parametro su di posa).
"""
import argparse
import os
import sys

import numpy as np
from PIL import Image

REPO = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "..", ".."))
DEST = os.path.join(REPO, "tgc", "critici")


def key_color(I):
    h, w = I.shape[:2]
    k = max(8, min(h, w) // 25)
    corners = np.concatenate([I[:k, :k], I[:k, -k:], I[-k:, :k], I[-k:, -k:]]).reshape(-1, 3)
    return np.median(corners, 0)


def parse_key(s, I):
    if s in ("verde", "green"):
        return np.array([0, 255, 0.])
    if s in ("blu", "blue"):
        return np.array([0, 0, 255.])
    if s.startswith("#") and len(s) == 7:
        return np.array([int(s[i:i + 2], 16) for i in (1, 3, 5)], float)
    return key_color(I)


def remove_key(I, b):
    """alfa dalla tinta di fondo b; poi si toglie il colore del fondo rimasto sui bordi (come verde() di l_mc14.py)"""
    ch = int(np.argmax(b))
    oth = [i for i in range(3) if i != ch]
    m = b[ch] - max(b[oth[0]], b[oth[1]])
    if m > 60:  # tinta satura su un canale: verde, blu, rosso
        d = I[..., ch] - np.maximum(I[..., oth[0]], I[..., oth[1]])
        a = 1 - np.clip((d - 14) / (m * .86 - 14), 0, 1)
    else:  # altra tinta: distanza dal colore
        dist = np.sqrt(((I - b) ** 2).sum(2))
        a = np.clip((dist - 28) / 60, 0, 1)
    c = (I - (1 - a[..., None]) * b) / np.maximum(a, .06)[..., None]
    if m > 60:
        lim = np.maximum(c[..., oth[0]], c[..., oth[1]])
        c[..., ch] = np.minimum(c[..., ch], np.where(a < .995, lim, 255))
    return np.clip(c, 0, 255), a


def load_layer(path, key, reduce):
    im = Image.open(path)
    has_alpha = im.mode in ("RGBA", "LA") or (im.mode == "P" and "transparency" in im.info)
    rgba = np.asarray(im.convert("RGBA")).astype(np.float32)
    I, A = rgba[..., :3], rgba[..., 3] / 255
    how = ""
    if key == "no":
        how = "nessuna"
    elif has_alpha and A.min() < .98 and key == "auto":
        how = "trasparenza del file"
    else:
        b = parse_key(key, I)
        I, A = remove_key(I, b)
        how = "tinta " + "#%02x%02x%02x" % tuple(int(v) for v in b)
    if reduce > 1:
        h, w = (I.shape[0] // reduce) * reduce, (I.shape[1] // reduce) * reduce
        P = (I * A[..., None])[:h, :w].reshape(h // reduce, reduce, w // reduce, reduce, 3).mean((1, 3))
        A = A[:h, :w].reshape(h // reduce, reduce, w // reduce, reduce).mean((1, 3))
        I = P / np.maximum(A, 1e-3)[..., None]
    return np.dstack([np.clip(I, 0, 255), np.clip(A, 0, 1) * 255]).astype(np.uint8), how


def tile(rgba, bg=(40, 150, 60)):
    a = rgba[..., 3:4] / 255.
    return (rgba[..., :3] * a + np.array(bg) * (1 - a)).astype(np.uint8)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("n", type=int, help="numero della carta (17 per MC-17)")
    ap.add_argument("--fondo", required=True)
    ap.add_argument("--livello", action="append", default=[])
    ap.add_argument("--su", type=int, default=0)
    ap.add_argument("--chiave", default="auto")
    ap.add_argument("--qualita", type=float, default=.86)
    ap.add_argument("--anteprima")
    ap.add_argument("--sovrascrivi", action="store_true")
    a = ap.parse_args()

    n = a.n
    out = [os.path.join(DEST, f"mc{n}-{i}.webp") for i in range(len(a.livello) + 1)]
    esist = [p for p in out if os.path.exists(p)]
    if esist and not a.sovrascrivi:
        sys.exit("Esistono già: " + ", ".join(os.path.basename(p) for p in esist) + ". Usa --sovrascrivi se è voluto.")
    prev_dir = a.anteprima or os.path.join(os.path.dirname(REPO), "critici-lavoro", f"mc{n}")
    os.makedirs(prev_dir, exist_ok=True)

    bg = np.asarray(Image.open(a.fondo).convert("RGB"))
    if a.su:
        bg = np.pad(bg, ((a.su, 0), (0, 0), (0, 0)), mode="reflect")
    Image.fromarray(bg).save(out[0], "WEBP", quality=int(a.qualita * 100), method=6)
    H, W = bg.shape[0] - a.su, bg.shape[1]
    info = [("mc%d-0" % n, W, H, "sfondo", os.path.getsize(out[0]) // 1024)]

    layers = []
    for i, spec in enumerate(a.livello, 1):
        parts = spec.split("@")
        opts = dict(p.split("=", 1) for p in parts[1:])
        rgba, how = load_layer(parts[0], opts.get("chiave", a.chiave), int(opts.get("riduci", 1)))
        cover = (rgba[..., 3] > 128).mean()
        if cover > .92:
            print(f"ATTENZIONE: {os.path.basename(parts[0])} è quasi tutto pieno ({cover:.0%}): il fondo non è stato tolto?")
        if cover < .01:
            print(f"ATTENZIONE: {os.path.basename(parts[0])} è quasi vuoto ({cover:.0%}): chiave sbagliata?")
        Image.fromarray(rgba, "RGBA").save(out[i], "WEBP", quality=int(min(a.qualita + .02, .95) * 100), method=6)
        layers.append(rgba)
        info.append(("mc%d-%d" % (n, i), rgba.shape[1], rgba.shape[0], how, os.path.getsize(out[i]) // 1024))

    # anteprima: ogni livello su verde, più il montaggio se i livelli hanno le misure dello sfondo
    tiles = [bg[a.su:]] + [tile(l) for l in layers]
    comp = bg[a.su:].astype(np.float32).copy()
    same = True
    for l in layers:
        if l.shape[:2] != comp.shape[:2]:
            same = False
            continue
        al = l[..., 3:4] / 255.
        comp = comp * (1 - al) + l[..., :3] * al
    if same and layers:
        tiles.append(comp.astype(np.uint8))
    th = 520
    ims = [Image.fromarray(t).resize((max(1, round(t.shape[1] * th / t.shape[0])), th)) for t in tiles]
    sheet = Image.new("RGB", (sum(i.width for i in ims) + 12 * (len(ims) - 1), th), (0, 0, 0))
    x = 0
    for im in ims:
        sheet.paste(im, (x, 0))
        x += im.width + 12
    prev = os.path.join(prev_dir, f"anteprima-mc{n}.png")
    sheet.save(prev)

    # bozza della voce di C: lo sfondo copre la carta (100 x 140 cqw), centrato; i numeri vanno poi ritoccati a occhio
    s = max(102.4 / W, 140 / H)
    l = round(50 - W * s / 2, 1)
    t = round(a.su * s, 1) if a.su else 0
    fondo = f'{{f:"mc{n}-0",{"su:%d," % a.su if a.su else ""}s:{s:.4f},l:{l},t:{t}}}'
    voci = []
    kinds = ["giu", "sx", "dx"]
    for i, (name, w, h, _, _) in enumerate(info[1:], 1):
        dims = "" if (w, h) == (W, H) else f"W:{w},H:{h},"
        sl = s * W / w  # un livello più piccolo (riduci=K) copre la stessa larghezza dello sfondo
        z = 6 * i + (6 if i > 1 else 0)
        voci.append(f'{{f:"{name}",{dims}z:{z},s:{sl:.4f},l:{l},t:{t},k:"{kinds[(i - 1) % 3]}",e:{1.1 + .3 * (i - 1):.1f}}}')
    print("Livelli scritti in", DEST)
    for name, w, h, how, kb in info:
        print(f"  {name}.webp  {w}x{h}  {kb} KB  ({how})")
    print("Anteprima:", prev)
    print("\nBozza per C (in fondo all'elenco):")
    print(f' {{k:"mc{n}",n:"TITOLO",chi:"CHI",tocco:"TOCCO",...posa({W},{H},[{fondo},')
    print("  " + ",".join(voci) + "])},")


if __name__ == "__main__":
    main()
