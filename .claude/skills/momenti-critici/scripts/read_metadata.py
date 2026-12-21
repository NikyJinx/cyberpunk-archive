"""Legge i dati di generazione da un'immagine di riferimento o da un testo incollato (Civitai/A1111).

Uso:
  python read_metadata.py <immagine.png|.jpg|.webp|testo.txt> [--save-dir DIR]

Stampa un JSON con: source, positive, negative, params, comfy (riassunto del workflow se presente).
Con --save-dir salva anche il workflow ComfyUI trovato (comfy_api.json / comfy_ui.json).
"""
import argparse
import json
import os
import re
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import comfy_utils as cu  # noqa: E402

PARAM_RE = re.compile(r'\s*([A-Za-z][\w \-/]*?):\s*("(?:[^"\\]|\\.)*"|[^,]*)(?:,|$)')


def parse_a1111(text):
    """Formato 'parameters' di A1111/Civitai: positivo, 'Negative prompt:', riga 'Steps: ...'."""
    text = text.strip()
    lines = text.splitlines()
    pidx = None
    for i in range(len(lines) - 1, -1, -1):
        if re.match(r"\s*Steps:\s*\d+", lines[i]):
            pidx = i
            break
    params_line = "\n".join(lines[pidx:]) if pidx is not None else ""
    body = "\n".join(lines[:pidx]) if pidx is not None else text
    m = re.search(r"^\s*Negative prompt:\s*", body, re.M)
    if m:
        positive, negative = body[:m.start()].strip(), body[m.end():].strip()
    else:
        positive, negative = body.strip(), ""
    params = {}
    for k, v in PARAM_RE.findall(params_line):
        v = v.strip()
        if v.startswith('"') and v.endswith('"'):
            v = v[1:-1]
        if re.fullmatch(r"-?\d+", v):
            v = int(v)
        elif re.fullmatch(r"-?\d+\.\d+", v):
            v = float(v)
        params[k.strip()] = v
    return {"positive": positive, "negative": negative, "params": params}


def exif_user_comment(img):
    try:
        exif = img.getexif()
        ifd = exif.get_ifd(0x8769)
        raw = ifd.get(0x9286) or exif.get(0x9286)
    except Exception:
        return None
    if raw is None:
        return None
    if isinstance(raw, bytes):
        head, data = raw[:8], raw[8:]
        if head.startswith(b"UNICODE"):
            for enc in ("utf-16-be", "utf-16-le"):
                try:
                    t = data.decode(enc)
                    if t and t.isprintable() or "\n" in t:
                        return t.strip("\x00")
                except UnicodeDecodeError:
                    pass
        return raw.decode("utf-8", "ignore").strip("\x00")
    return str(raw)


def read_image(path):
    from PIL import Image
    img = Image.open(path)
    info = dict(img.info)
    out = {"source": "image", "file": path, "size": list(img.size), "format": img.format}
    texts = {k: v for k, v in info.items() if isinstance(v, str)}
    uc = exif_user_comment(img)
    if uc:
        texts.setdefault("exif_user_comment", uc)
    api = ui = None
    if "prompt" in texts:
        try:
            cand = json.loads(texts["prompt"])
            if cu.is_api_format(cand):
                api = cand
        except json.JSONDecodeError:
            pass
    if "workflow" in texts:
        try:
            ui = json.loads(texts["workflow"])
        except json.JSONDecodeError:
            pass
    params_text = texts.get("parameters") or texts.get("exif_user_comment")
    if params_text and params_text.lstrip().startswith("{"):
        try:  # alcuni salvano JSON nell'EXIF
            cand = json.loads(params_text)
            if cu.is_api_format(cand):
                api = api or cand
            params_text = None
        except json.JSONDecodeError:
            pass
    if params_text:
        out.update(parse_a1111(params_text))
    out["comfy_api"] = api
    out["comfy_ui"] = ui
    if not params_text and not api and not ui:
        out["warning"] = ("Nessun metadato di generazione nell'immagine (spesso Civitai lo rimuove "
                          "dalle anteprime). Copia il testo dalla pagina Civitai o scarica il PNG originale.")
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("path")
    ap.add_argument("--save-dir")
    a = ap.parse_args()
    ext = os.path.splitext(a.path)[1].lower()
    if ext in (".txt", ".md", ""):
        with open(a.path, encoding="utf-8") as f:
            res = {"source": "text", "file": a.path, **parse_a1111(f.read())}
        res["comfy_api"] = res["comfy_ui"] = None
    else:
        res = read_image(a.path)

    api, ui = res.pop("comfy_api"), res.pop("comfy_ui")
    if api:
        res["comfy"] = cu.summarize(api)
        res["comfy"]["format"] = "api"
        if not res.get("positive"):
            res["positive"] = res["comfy"]["positive"]
            res["negative"] = res["comfy"]["negative"]
    if ui:
        nodes = ui.get("nodes", []) if isinstance(ui, dict) else []
        res.setdefault("comfy", {})["ui_workflow_nodes"] = sorted({n.get("type", "?") for n in nodes})
    if a.save_dir and (api or ui):
        os.makedirs(a.save_dir, exist_ok=True)
        if api:
            cu.save_json(os.path.join(a.save_dir, "comfy_api.json"), api)
            res["saved_api_workflow"] = os.path.join(a.save_dir, "comfy_api.json")
        if ui:
            cu.save_json(os.path.join(a.save_dir, "comfy_ui.json"), ui)
            res["saved_ui_workflow"] = os.path.join(a.save_dir, "comfy_ui.json")

    # avvisi utili per la riproduzione
    notes = []
    p = res.get("params", {})
    cfg = p.get("CFG scale") or next((s.get("cfg") for s in res.get("comfy", {}).get("samplers", [])), None)
    if cfg is not None and float(cfg) <= 1.0 and res.get("negative"):
        notes.append("CFG = 1: in ComfyUI il negative prompt viene di fatto ignorato. "
                     "Le esclusioni importanti vanno riscritte in positivo.")
    if p and "Schedule type" not in p and "Scheduler" not in p and "scheduler" not in p:
        notes.append("Scheduler non indicato: va scelto (simple/beta/karras) o chiesto.")
    if str(p.get("Sampler", "")).endswith("_gpu") or "sde" in str(p.get("Sampler", "")):
        notes.append("Sampler SDE: con GPU/driver diversi lo stesso seed puo' dare piccole differenze.")
    if p and not any(k.lower().startswith("lora") for k in p) and "Lora hashes" not in p:
        notes.append("Nessuna LoRA nei parametri: controlla 'Resources used' sulla pagina Civitai.")
    res["notes"] = notes
    json.dump(res, sys.stdout, ensure_ascii=False, indent=2)
    print()


if __name__ == "__main__":
    main()
