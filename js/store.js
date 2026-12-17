// ============================================================
//  STORE — salvataggio dati
//  • modalità LOCALE: IndexedDB del browser (record + file)
//  • modalità CLOUD : Supabase (tabella "records" + bucket "media")
// ============================================================
window.Store = (() => {
  const cfg = window.SITE_CONFIG || {};
  const cloud = !!(cfg.supabaseUrl && cfg.supabaseAnonKey);
  const SUPABASE_JS = "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.min.js";
  const BUCKET = "media";

  let sb = null, session = null, idb = null;
  const authListeners = new Set();
  const urlCache = new Map();

  const uid = () =>
    (window.crypto && crypto.randomUUID) ? crypto.randomUUID()
      : "id-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 10);

  function loadScript(src) {
    return new Promise((res, rej) => {
      const s = document.createElement("script");
      s.src = src; s.onload = res; s.onerror = () => rej(new Error("Impossibile caricare " + src));
      document.head.appendChild(s);
    });
  }

  // ---------- IndexedDB helpers ----------
  function openIdb() {
    return new Promise((res, rej) => {
      const r = indexedDB.open("nc-archive", 1);
      r.onupgradeneeded = () => {
        const db = r.result;
        db.createObjectStore("records", { keyPath: "_key" });
        db.createObjectStore("files", { keyPath: "id" });
      };
      r.onsuccess = () => res(r.result);
      r.onerror = () => rej(r.error);
    });
  }
  function tx(storeName, mode, fn) {
    return new Promise((res, rej) => {
      const t = idb.transaction(storeName, mode);
      const out = fn(t.objectStore(storeName));
      t.oncomplete = () => res(out instanceof IDBRequest ? out.result : out);
      t.onerror = () => rej(t.error);
      t.onabort = () => rej(t.error || new Error("Transazione annullata (spazio esaurito?)"));
    });
  }

  // ---------- init ----------
  async function init() {
    if (cloud) {
      await loadScript(SUPABASE_JS);
      sb = window.supabase.createClient(cfg.supabaseUrl, cfg.supabaseAnonKey);
      const { data } = await sb.auth.getSession();
      session = data.session;
      await checkSchema();
      await refreshRole();
      sb.auth.onAuthStateChange(async (_evt, s) => {
        const changed = (!!s) !== (!!session);
        session = s;
        if (changed) { await refreshRole(); authListeners.forEach(f => f()); }
      });
    } else {
      idb = await openIdb();
      if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
      await refreshRole();
    }
  }

  // ---------- ruolo GM ----------
  // gmSchema: il database ha la colonna gm_only e la tabella gm_users (script supabase/schema.sql eseguito)
  // In modalità locale si è sempre GM; per provare la vista giocatore: localStorage "nc-local-player" = "1"
  let gmSchema = false, gm = false;
  async function checkSchema() {
    const { error } = await sb.from("records").select("gm_only").limit(1);
    gmSchema = !error;
  }
  async function refreshRole() {
    if (!cloud) { gm = localStorage.getItem("nc-local-player") !== "1"; return; }
    gm = false;
    if (!gmSchema || !session) return;
    const { data, error } = await sb.rpc("is_gm");
    gm = !error && data === true;
  }
  async function listGms() {
    if (!cloud) return [];
    const { data, error } = await sb.from("gm_users").select("email,added_at").order("added_at");
    if (error) throw error;
    return data;
  }
  async function addGm(email) {
    const { error } = await sb.from("gm_users").upsert({ email: String(email).trim().toLowerCase() });
    if (error) throw error;
  }
  async function removeGm(email) {
    const { error } = await sb.from("gm_users").delete().eq("email", email);
    if (error) throw error;
  }

  // ---------- records ----------
  // limit: solo gli N record aggiornati più di recente (es. il log dei dadi)
  // Le righe segrete (gmOnly) arrivano solo ai master: nel cloud le filtra il database.
  async function list(col, { limit } = {}) {
    if (cloud) {
      let q = sb.from("records").select("id,data,updated_at").eq("collection", col);
      if (limit) q = q.order("updated_at", { ascending: false }).limit(limit);
      const { data, error } = await q;
      if (error) throw error;
      return data.map(r => ({ ...r.data, id: r.id }));
    }
    const all = await tx("records", "readonly", s => s.getAll());
    let out = all.filter(r => r._col === col && (gm || !r.gmOnly)).map(({ _key, _col, ...r }) => r);
    if (limit) out = out.sort((a, b) => (b.updatedAt || "").localeCompare(a.updatedAt || "")).slice(0, limit);
    return out;
  }
  // un solo record (null se non esiste o se non posso vederlo)
  async function get(col, id) {
    if (cloud) {
      const { data, error } = await sb.from("records").select("id,data").eq("collection", col).eq("id", id).maybeSingle();
      if (error) throw error;
      return data ? { ...data.data, id: data.id } : null;
    }
    const r = await tx("records", "readonly", s => s.get(col + ":" + id));
    if (!r || (r.gmOnly && !gm)) return null;
    const { _key, _col, ...rec } = r;
    return rec;
  }

  // ---------- tempo reale (tavolo di gioco) ----------
  // cloud: canale "broadcast" di Supabase Realtime (non serve configurare il database)
  // locale: BroadcastChannel tra le schede dello stesso browser
  let chan = null, bc = null, liveOk = false;
  function live(onMsg, onStatus) {
    if (cloud) {
      chan = sb.channel("nc-table", { config: { broadcast: { self: false } } });
      chan.on("broadcast", { event: "m" }, ({ payload }) => onMsg(payload));
      chan.subscribe(status => {
        const was = liveOk;
        liveOk = status === "SUBSCRIBED";
        if (onStatus && was !== liveOk) onStatus(liveOk, was);
      });
    } else if ("BroadcastChannel" in window) {
      bc = new BroadcastChannel("nc-table");
      bc.onmessage = ev => onMsg(ev.data);
      liveOk = true;
    }
  }
  function send(msg) {
    try {
      if (chan) chan.send({ type: "broadcast", event: "m", payload: msg });
      else if (bc) bc.postMessage(msg);
    } catch (e) { console.warn("realtime", e); }
  }

  async function save(col, rec) {
    const now = new Date().toISOString();
    const data = { ...rec, id: rec.id || uid(), createdAt: rec.createdAt || now, updatedAt: now };
    if (cloud) {
      const { id, ...payload } = data;
      const row = { id, collection: col, data: payload, updated_at: now };
      if (gmSchema) row.gm_only = !!data.gmOnly;
      else if (data.gmOnly) throw new Error("Per le cose segrete del GM va prima eseguito lo script supabase/schema.sql su Supabase");
      const { error } = await sb.from("records").upsert(row);
      if (error) throw error;
    } else {
      await tx("records", "readwrite", s => s.put({ ...data, _key: col + ":" + data.id, _col: col }));
    }
    return data;
  }

  async function remove(col, rec) {
    if (cloud) {
      const { error } = await sb.from("records").delete().eq("id", rec.id);
      if (error) throw error;
    } else {
      await tx("records", "readwrite", s => s.delete(col + ":" + rec.id));
    }
    await deleteFiles(fileRefs(rec));
  }

  // elimina file caricati (ignora URL esterni e percorsi locali tipo music/…)
  async function deleteFiles(refs) {
    refs = [...new Set(refs.filter(Boolean))];
    if (cloud) {
      const paths = refs.map(storagePath).filter(Boolean);
      if (paths.length) await sb.storage.from(BUCKET).remove(paths).catch(() => {});
    } else {
      for (const ref of refs) {
        if (ref.startsWith("idb:")) await tx("files", "readwrite", s => s.delete(ref.slice(4))).catch(() => {});
      }
    }
  }

  function fileRefs(rec) {
    const one = ["image", "cover", "audio"].map(k => rec[k]);
    const many = Array.isArray(rec.images) ? rec.images : [];
    return [...one, ...many].filter(v => typeof v === "string" && v);
  }
  function storagePath(url) {
    const marker = "/storage/v1/object/public/" + BUCKET + "/";
    const i = url.indexOf(marker);
    return i >= 0 ? decodeURIComponent(url.slice(i + marker.length)) : null;
  }

  // ---------- files ----------
  async function uploadFile(blob, name, folder) {
    const safe = (name || "file").toLowerCase().replace(/[^a-z0-9._-]+/g, "-").slice(-60);
    if (cloud) {
      const path = `${folder}/${uid()}-${safe}`;
      const { error } = await sb.storage.from(BUCKET).upload(path, blob, { contentType: blob.type || undefined, upsert: false });
      if (error) throw error;
      return sb.storage.from(BUCKET).getPublicUrl(path).data.publicUrl;
    }
    const id = uid();
    await tx("files", "readwrite", s => s.put({ id, blob, name: safe, type: blob.type }));
    return "idb:" + id;
  }

  async function resolve(ref) {
    if (!ref) return "";
    if (!ref.startsWith("idb:")) return ref;
    if (urlCache.has(ref)) return urlCache.get(ref);
    if (!idb) return "";
    const f = await tx("files", "readonly", s => s.get(ref.slice(4)));
    const url = f ? URL.createObjectURL(f.blob) : "";
    urlCache.set(ref, url);
    return url;
  }

  // ---------- backup ----------
  const blobToDataUrl = b => new Promise((res, rej) => {
    const r = new FileReader(); r.onload = () => res(r.result); r.onerror = () => rej(r.error); r.readAsDataURL(b);
  });

  async function exportAll(collections) {
    const out = { app: "nc-archive", version: 1, exportedAt: new Date().toISOString(), mode: cloud ? "cloud" : "local", records: {}, files: {} };
    for (const c of collections) out.records[c] = await list(c);
    if (!cloud) {
      const files = await tx("files", "readonly", s => s.getAll());
      for (const f of files) out.files[f.id] = { name: f.name, type: f.type, data: await blobToDataUrl(f.blob) };
    }
    return out;
  }

  async function importAll(json) {
    if (!json || json.app !== "nc-archive") throw new Error("File di backup non valido");
    const idMap = {};
    // file inclusi (backup locale) → li ricarico nello store corrente
    for (const [oldId, f] of Object.entries(json.files || {})) {
      const blob = await (await fetch(f.data)).blob();
      idMap["idb:" + oldId] = await uploadFile(blob, f.name, "import");
    }
    // merge: true → i campi del file aggiornano la scheda esistente (stesso id o stesso nome),
    // tutto il resto (immagini, cyberware, modifiche fatte dal sito) resta com'è
    const merge = json.merge === true;
    let n = 0;
    for (const [col, recs] of Object.entries(json.records || {})) {
      const existing = merge ? await list(col) : [];
      for (const r of recs) {
        let rec = { ...r };
        for (const k of ["image", "cover", "audio"]) if (rec[k] && idMap[rec[k]]) rec[k] = idMap[rec[k]];
        if (Array.isArray(rec.images)) rec.images = rec.images.map(r => idMap[r] || r);
        if (merge) {
          const same = (a, b) => String(a || "").trim().toLowerCase() === String(b || "").trim().toLowerCase();
          const old = existing.find(x => x.id === rec.id) || existing.find(x => x.name && same(x.name, rec.name) && x.kind === rec.kind);
          if (old) {
            rec = { ...old, ...rec, id: old.id, createdAt: old.createdAt };
            // campi personalizzati: aggiungo quelli nuovi, aggiorno quelli con lo stesso nome
            if (Array.isArray(r.custom) && Array.isArray(old.custom)) {
              const out = old.custom.map(c => ({ ...c }));
              for (const c of r.custom) { const o = out.find(x => same(x.k, c.k)); if (o) o.v = c.v; else out.push(c); }
              rec.custom = out;
            }
            if (Array.isArray(r.tags) && Array.isArray(old.tags)) rec.tags = [...new Set([...old.tags, ...r.tags])];
            // cataloghi homebrew (meta markethb, cyberhb…): le voci del file si aggiungono o aggiornano per id, le altre restano
            if (Array.isArray(r.items) && Array.isArray(old.items)) {
              const out = old.items.map(x => ({ ...x }));
              for (const x of r.items) { const i = out.findIndex(y => y.id === x.id); if (i >= 0) out[i] = x; else out.push(x); }
              rec.items = out;
            }
          }
        }
        await save(col, { ...rec, createdAt: rec.createdAt });
        n++;
      }
    }
    return n;
  }

  // ---------- Cyberpunk TGC (bustine e collezioni, supabase/tgc.sql) ----------
  // Nel cloud le collezioni si leggono filtrate dal database e cambiano solo con le sue funzioni (tgc_open, tgc_buy, tgc_grant, tgc_give, tgc_propose, tgc_answer).
  // In locale le stesse regole girano qui: extra è la funzione che estrae le carte (tgc_open) o { price, name } per lo storico degli acquisti (tgc_buy).
  const tgcUser = () => cloud ? (session && session.user ? String(session.user.email || "").toLowerCase() : "") : (gm ? "gm@locale" : "giocatore@locale");
  async function tgcRows() {
    if (cloud) {
      if (!session) return [];
      let { data, error } = await sb.from("tgc_players").select("email,packs,stock,opened,cards,last");
      if (error && error.code === "42703") {   // manca la colonna stock: sul database c'è ancora il tgc.sql con una sola bustina
        ({ data, error } = await sb.from("tgc_players").select("email,packs,opened,cards,last"));
        if (data) data.old = true;
      }
      if (error) throw error;
      return data;
    }
    const all = await tx("records", "readonly", s => s.getAll());
    return all.filter(r => r._col === "tgc" && (gm || r.email === tgcUser())).map(({ _key, _col, ...r }) => r);
  }
  // scambi di doppioni: chi ha cosa e le proposte che mi riguardano. null = sul database manca ancora la parte degli scambi.
  // secret(id) dice quali carte non si scambiano: serve solo in locale, nel cloud lo sa il database
  async function tgcBoard(secret) {
    if (cloud) {
      if (!session) return null;
      const { data, error } = await sb.rpc("tgc_board");
      if (error && error.code === "PGRST202") return null;
      if (error) throw error;
      return data;
    }
    const { rows, trades, pgs } = await tgcLocal(), me = tgcUser(), cards = e => (rows.find(r => r.email === e) || { cards: {} }).cards;
    const dupes = e => Object.keys(cards(e)).filter(c => cards(e)[c] > 1 && !secret(c));
    return {
      players: [...pgs].filter(([e]) => e !== me && rows.some(r => r.email === e)).map(([e, pg]) => ({ pg, dupes: dupes(e), miss: dupes(me).filter(c => !cards(e)[c]) })),
      trades: trades.filter(t => t.from === me || t.to === me).map(t => ({ id: t._key, mine: t.from === me, pg: pgs.get(t.from === me ? t.to : t.from), give: t.give, want: t.want, at: t.at, ok: dupes(t.from).includes(t.give) && dupes(t.to).includes(t.want) })),
    };
  }
  async function tgcLocal() {
    const all = await tx("records", "readonly", s => s.getAll()), pgs = new Map();
    all.filter(r => r._col === "entries" && r.kind === "pg" && r.sheet && r.sheet.owner).forEach(r => { const e = r.sheet.owner.trim().toLowerCase(); if (!pgs.has(e)) pgs.set(e, r.id); });
    return { rows: all.filter(r => r._col === "tgc"), trades: all.filter(r => r._col === "tgctrades"), pgs };
  }
  async function tgcLocalTrade(fn, args) {
    const { rows, trades, pgs } = await tgcLocal(), me = tgcUser(), put = r => tx("records", "readwrite", s => s.put(r)), row = e => rows.find(r => r.email === e);
    if (fn === "tgc_propose") {
      const to = ([...pgs].find(([, pg]) => pg === args.p_entry) || [])[0];
      if (!to || to === me) throw new Error("Giocatore non trovato");
      if (trades.some(t => t.from === me && t.to === to && t.give === args.p_give && t.want === args.p_want)) throw new Error("Hai già fatto questa proposta");
      return put({ _key: "tgctrade:" + crypto.randomUUID(), _col: "tgctrades", from: me, to, give: args.p_give, want: args.p_want, at: new Date().toISOString() });
    }
    const t = trades.find(t => t._key === args.p_trade && (t.from === me || t.to === me)); if (!t) throw new Error("Questa proposta non c'è più");
    if (args.p_ok) {
      if (t.to !== me) throw new Error("Deve accettare l'altro giocatore");
      const a = row(t.from), b = row(t.to);
      if (!(a.cards[t.give] > 1 && b.cards[t.want] > 1)) throw new Error("Una delle due carte non è più un doppione");
      const move = (x, y, c) => { x.cards[c]--; y.cards[c] = (y.cards[c] || 0) + 1; };
      move(a, b, t.give); move(b, a, t.want); await put(a); await put(b);
    }
    await tx("records", "readwrite", s => s.delete(t._key));
  }
  async function tgcCall(fn, args = {}, extra) {
    if (cloud) {
      const { data, error } = await sb.rpc(fn, args);
      if (error) throw error;
      return data;
    }
    if (fn === "tgc_propose" || fn === "tgc_answer") return tgcLocalTrade(fn, args);
    const pc = fn === "tgc_buy" ? await get("entries", args.p_entry) : null, owner = String(pc && pc.sheet && pc.sheet.owner || "").trim().toLowerCase();
    if (pc && !gm && owner !== tgcUser()) throw new Error("Questo personaggio non è tuo");
    const email = fn === "tgc_open" ? tgcUser() : fn === "tgc_buy" ? owner || tgcUser() : args.p_email, key = "tgc:" + email;
    const p = (await tx("records", "readonly", s => s.get(key))) || { _key: key, _col: "tgc", email, packs: 0, opened: 0, cards: {}, last: [] };
    // le bustine del Set base sono in packs, quelle degli altri set in stock { tipo: quante }
    const kind = args.p_pack || "base", have = kind === "base" ? p.packs : +(p.stock || {})[kind] || 0, put = n => { if (kind === "base") p.packs = n; else p.stock = { ...p.stock, [kind]: n }; };
    let out = null;
    if (fn === "tgc_open") {
      if (have < 1) throw new Error("Non hai bustine da aprire");
      const { cards, god } = extra(), fresh = cards.filter(c => !p.cards[c]);
      cards.forEach(c => { p.cards[c] = (p.cards[c] || 0) + 1; });
      put(have - 1); p.opened++; p.last = [{ at: new Date().toISOString(), pack: kind, cards, fresh, ...(god ? { god } : {}) }, ...p.last].slice(0, 10);
      out = { cards, fresh, god, packs: have - 1 };
    } else if (fn === "tgc_buy") {
      const e = pc, money = Number(e && e.gear && e.gear.money) || 0;
      if (!e || e.kind !== "pg") throw new Error("Personaggio non trovato");
      if (money < extra.price) throw new Error("Non ci sono abbastanza eddies");
      e.gear.money = money - extra.price;
      e.gear.log = [...(e.gear.log || []), { at: new Date().toISOString(), id: "tgc", name: extra.name, type: "tgc", cost: extra.price, qty: args.p_packs }];
      await save("entries", e);
      put(have + args.p_packs);
    } else if (!gm) throw new Error("Solo un GM può farlo");
    else if (fn === "tgc_grant") put(Math.max(0, have + args.p_packs));
    else { const n = Math.max(0, (p.cards[args.p_card] || 0) + args.p_delta); if (n) p.cards[args.p_card] = n; else delete p.cards[args.p_card]; }
    await tx("records", "readwrite", s => s.put(p));
    return out;
  }

  // ---------- auth ----------
  async function signIn(email, password) {
    const { error } = await sb.auth.signInWithPassword({ email, password });
    if (error) throw error;
  }
  async function signOut() { await sb.auth.signOut(); }

  return {
    init, list, save, remove, uploadFile, deleteFiles, resolve, exportAll, importAll,
    signIn, signOut, live, send, get, listGms, addGm, removeGm, tgcUser, tgcRows, tgcBoard, tgcCall,
    get liveOk() { return liveOk; },
    get isGm() { return gm; },
    get gmReady() { return !cloud || gmSchema; },
    onAuth: fn => authListeners.add(fn),
    get mode() { return cloud ? "cloud" : "local"; },
    get user() { return session && session.user ? session.user.email : null; },
    canEdit: () => !cloud || !!session,
  };
})();
