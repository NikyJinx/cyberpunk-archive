"""Utility per workflow ComfyUI in formato API (dict id -> {class_type, inputs}).

Usato da read_metadata.py e build_workflow.py.
"""
import json

MODEL_KEYS = ("unet_name", "ckpt_name", "clip_name", "clip_name1", "clip_name2",
              "clip_name3", "vae_name", "lora_name", "control_net_name", "upscale_model_name")
TEXT_KEYS = ("text", "t5xxl", "clip_l", "clip_g", "prompt")
# nodi che fanno passare il conditioning senza contenere testo
PASSTHROUGH_KEYS = ("conditioning", "conditioning_1", "conditioning_to", "positive", "negative")


def is_link(v):
    return isinstance(v, list) and len(v) == 2 and isinstance(v[0], (str, int))


def is_api_format(data):
    if not isinstance(data, dict) or not data:
        return False
    return all(isinstance(n, dict) and "class_type" in n for n in data.values())


def find_samplers(api):
    out = []
    for nid, node in api.items():
        ins = node.get("inputs", {})
        ct = node.get("class_type", "")
        if "positive" in ins or ct.startswith("KSampler") or ct == "SamplerCustom":
            out.append(nid)
    return out


def trace_text(api, link, depth=0):
    """Segue un collegamento di conditioning fino al nodo con il testo.
    Ritorna lista di (node_id, input_key) che contengono testo."""
    if depth > 12 or not is_link(link):
        return []
    nid = str(link[0])
    node = api.get(nid)
    if not node:
        return []
    ins = node.get("inputs", {})
    found = [(nid, k) for k in TEXT_KEYS if isinstance(ins.get(k), str)]
    if found:
        return found
    res = []
    for k in PASSTHROUGH_KEYS:
        if is_link(ins.get(k)):
            res += trace_text(api, ins[k], depth + 1)
    if not res:  # ultimo tentativo: qualunque input collegato
        for k, v in ins.items():
            if is_link(v) and k not in ("clip", "model", "vae"):
                res += trace_text(api, v, depth + 1)
    return res


def find_latent_size_nodes(api):
    return [nid for nid, n in api.items()
            if "width" in n.get("inputs", {}) and "height" in n.get("inputs", {})
            and not is_link(n["inputs"]["width"])]


def summarize(api):
    s = {"models": {}, "loras": [], "samplers": [], "size": None, "positive": None, "negative": None,
         "node_types": sorted({n.get("class_type", "?") for n in api.values()})}
    for nid, n in api.items():
        ins = n.get("inputs", {})
        for k in MODEL_KEYS:
            if isinstance(ins.get(k), str):
                if k == "lora_name":
                    s["loras"].append({"name": ins[k], "strength_model": ins.get("strength_model"),
                                       "strength_clip": ins.get("strength_clip")})
                else:
                    s["models"][f"{n['class_type']}.{k}"] = ins[k]
    for sid in find_samplers(api):
        ins = api[sid]["inputs"]
        info = {"node": sid, "class_type": api[sid]["class_type"]}
        for k in ("seed", "noise_seed", "steps", "cfg", "sampler_name", "scheduler", "denoise"):
            if k in ins and not is_link(ins[k]):
                info[k] = ins[k]
        s["samplers"].append(info)
        for pol in ("positive", "negative"):
            if s[pol] is None and is_link(ins.get(pol)):
                hits = trace_text(api, ins[pol])
                if hits:
                    s[pol] = api[hits[0][0]]["inputs"][hits[0][1]]
    sizes = find_latent_size_nodes(api)
    if sizes:
        ins = api[sizes[0]]["inputs"]
        s["size"] = [ins["width"], ins["height"]]
    return s


def patch(api, positive=None, negative=None, seed=None, steps=None, cfg=None, sampler=None,
          scheduler=None, width=None, height=None, filename_prefix=None, models=None):
    """Modifica il workflow sul posto. Ritorna lista di modifiche fatte (per il log)."""
    log = []
    samplers = find_samplers(api)
    if not samplers:
        log.append("ATTENZIONE: nessun sampler trovato, prompt non inseriti")
    for sid in samplers[:1]:  # il primo sampler = generazione principale
        ins = api[sid]["inputs"]
        for pol, text in (("positive", positive), ("negative", negative)):
            if text is None or not is_link(ins.get(pol)):
                continue
            for nid, key in trace_text(api, ins[pol]):
                api[nid]["inputs"][key] = text
                log.append(f"{pol}: nodo {nid} ({api[nid]['class_type']}).{key}")
    for sid in samplers:
        ins = api[sid]["inputs"]
        for key, val in (("seed", seed), ("noise_seed", seed), ("steps", steps), ("cfg", cfg),
                         ("sampler_name", sampler), ("scheduler", scheduler)):
            if val is not None and key in ins and not is_link(ins[key]):
                ins[key] = val
                log.append(f"{key}={val} su nodo {sid}")
    # seed anche su nodi RandomNoise (SamplerCustomAdvanced)
    if seed is not None:
        for nid, n in api.items():
            if n.get("class_type") == "RandomNoise" and "noise_seed" in n["inputs"]:
                n["inputs"]["noise_seed"] = seed
                log.append(f"noise_seed={seed} su nodo {nid}")
    if width and height:
        for nid in find_latent_size_nodes(api):
            api[nid]["inputs"]["width"] = width
            api[nid]["inputs"]["height"] = height
            log.append(f"dimensioni {width}x{height} su nodo {nid}")
    if filename_prefix:
        for nid, n in api.items():
            if "filename_prefix" in n.get("inputs", {}):
                n["inputs"]["filename_prefix"] = filename_prefix
    if models:
        for nid, n in api.items():
            ins = n.get("inputs", {})
            for key, val in models.items():
                if val and key in ins and isinstance(ins[key], str):
                    ins[key] = val
                    log.append(f"{key}={val} su nodo {nid}")
    return log


def load_json(path):
    with open(path, encoding="utf-8") as f:
        return json.load(f)


def save_json(path, data):
    with open(path, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=2)
