"""Prepara il workflow ComfyUI (formato API) per un'immagine di una carta e, se richiesto, lo invia al PC con ComfyUI.

  python build_workflow.py --prompt prompt.txt --out lavoro/mc17/wf-fondo.json [--negativo "..."]
        [--base workflow_api.json | --template chroma|flux|sdxl] [--larghezza 1008 --altezza 1408]
        [--seed N] [--steps N] [--cfg X] [--sampler S] [--scheduler S]
        [--invia [IP:PORTA]] [--attendi --scarica CARTELLA]

Impostazioni del PC (non nel repository, che è pubblico): ~/.claude/momenti-critici.json
  {"comfy": {"host": "192.168.1.20", "port": 8188, "base_workflow": "C:/.../mio_workflow_api.json"},
   "models": {"family": "chroma", "unet": "...", "clip": "...", "clip_l": "...", "vae": "...", "checkpoint": ""},
   "defaults": {"steps": 12, "cfg": 1.0, "sampler": "dpmpp_2m_sde_gpu", "scheduler": "simple"}}
Base del workflow, in ordine: --base, poi comfy.base_workflow, poi il template (models.family).
"""
import argparse
import json
import os
import random
import sys
import time
import urllib.parse
import urllib.request
import uuid

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import comfy_utils as cu  # noqa: E402

TEMPLATES = os.path.join(HERE, "..", "assets", "workflows")
CONFIG = os.path.join(os.path.expanduser("~"), ".claude", "momenti-critici.json")


def http_json(url, data=None, timeout=30):
    req = urllib.request.Request(url, data=json.dumps(data).encode() if data is not None else None,
                                 headers={"Content-Type": "application/json"})
    with urllib.request.urlopen(req, timeout=timeout) as r:
        return json.loads(r.read().decode())


def send(api, host, out_dir, wait, timeout_s=900):
    base = host if host.startswith("http") else f"http://{host}"
    res = http_json(f"{base}/prompt", {"prompt": api, "client_id": str(uuid.uuid4())})
    if res.get("node_errors"):
        print("Errori nei nodi:", json.dumps(res["node_errors"], indent=2), file=sys.stderr)
    pid = res.get("prompt_id")
    print(f"Inviato a {base}, prompt_id={pid}")
    if not wait or not pid:
        return []
    t0 = time.time()
    while time.time() - t0 < timeout_s:
        time.sleep(2)
        hist = http_json(f"{base}/history/{pid}")
        if pid not in hist:
            continue
        entry = hist[pid]
        if entry.get("status", {}).get("status_str") == "error":
            print("ComfyUI ha segnalato un errore:", json.dumps(entry["status"], indent=2), file=sys.stderr)
            return []
        saved = []
        os.makedirs(out_dir, exist_ok=True)
        for node_out in entry.get("outputs", {}).values():
            for im in node_out.get("images", []):
                if im.get("type") != "output":
                    continue
                q = urllib.parse.urlencode({"filename": im["filename"], "subfolder": im.get("subfolder", ""),
                                            "type": "output"})
                dest = os.path.join(out_dir, im["filename"])
                with urllib.request.urlopen(f"{base}/view?{q}", timeout=60) as r, open(dest, "wb") as f:
                    f.write(r.read())
                saved.append(dest)
                print("Scaricata:", dest)
        return saved
    print("Timeout in attesa del risultato.", file=sys.stderr)
    return []


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--prompt", required=True, help="file di testo con il prompt positivo, oppure il testo stesso")
    ap.add_argument("--negativo", default="")
    ap.add_argument("--base")
    ap.add_argument("--template", choices=["chroma", "flux", "sdxl"])
    ap.add_argument("--larghezza", type=int)
    ap.add_argument("--altezza", type=int)
    ap.add_argument("--seed", type=int, default=-1)
    ap.add_argument("--steps", type=int)
    ap.add_argument("--cfg", type=float)
    ap.add_argument("--sampler")
    ap.add_argument("--scheduler")
    ap.add_argument("--prefisso", default="critici")
    ap.add_argument("--out", required=True)
    ap.add_argument("--invia", nargs="?", const="CONFIG", help="IP:PORTA (vuoto = da ~/.claude/momenti-critici.json)")
    ap.add_argument("--attendi", action="store_true")
    ap.add_argument("--scarica", help="cartella dove salvare le immagini con --attendi")
    a = ap.parse_args()

    cfg = cu.load_json(CONFIG) if os.path.exists(CONFIG) else {}
    d = cfg.get("defaults", {})
    positive = open(a.prompt, encoding="utf-8").read().strip() if os.path.exists(a.prompt) else a.prompt
    base = a.base or cfg.get("comfy", {}).get("base_workflow")
    if base and os.path.exists(base):
        api = cu.load_json(base)
        if not cu.is_api_format(api):
            sys.exit(f"{base} non è in formato API. In ComfyUI: Workflow > Export (API).")
        source, models = base, None
    else:
        fam = a.template or cfg.get("models", {}).get("family", "chroma")
        api = cu.load_json(os.path.join(TEMPLATES, f"{fam}.json"))
        source = f"template {fam}"
        m = cfg.get("models", {})
        models = {"unet_name": m.get("unet"), "ckpt_name": m.get("checkpoint"), "clip_name": m.get("clip"),
                  "clip_name1": m.get("clip_l"), "clip_name2": m.get("clip"), "vae_name": m.get("vae")}
    seed = a.seed if a.seed >= 0 else random.randint(0, 2**32 - 1)
    log = cu.patch(api, positive=positive, negative=a.negativo, seed=seed,
                   steps=a.steps or d.get("steps"), cfg=a.cfg if a.cfg is not None else d.get("cfg"),
                   sampler=a.sampler or d.get("sampler"), scheduler=a.scheduler or d.get("scheduler"),
                   width=a.larghezza, height=a.altezza, filename_prefix=a.prefisso, models=models)
    os.makedirs(os.path.dirname(os.path.abspath(a.out)), exist_ok=True)
    cu.save_json(a.out, api)
    s = cu.summarize(api)
    print(json.dumps({"workflow": os.path.abspath(a.out), "base": source, "seed": seed, "modifiche": log,
                      "modelli": s["models"], "lora": s["loras"], "sampler": s["samplers"][:1], "dimensioni": s["size"]},
                     ensure_ascii=False, indent=2))
    if not os.path.exists(CONFIG):
        print(f"Nota: {CONFIG} non esiste, i nomi dei modelli sono quelli d'esempio del template.")

    if a.invia:
        host = a.invia
        if host == "CONFIG":
            c = cfg.get("comfy", {})
            if not c.get("host"):
                sys.exit(f"Nessun host in {CONFIG} (comfy.host). Passa --invia IP:PORTA.")
            host = f"{c['host']}:{c.get('port', 8188)}"
        try:
            send(api, host, a.scarica or os.path.dirname(os.path.abspath(a.out)), a.attendi)
        except OSError as e:
            sys.exit(f"Impossibile raggiungere ComfyUI su {host}: {e}\n"
                     "ComfyUI va avviato con --listen e la porta va aperta nel firewall di quel PC.")


if __name__ == "__main__":
    main()
