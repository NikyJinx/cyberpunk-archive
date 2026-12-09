// ============================================================
//  NIGHT CITY ARCHIVE — tab Veicoli (veicoli comprati e Scuderia di Famiglia del Nomade)
//  (js/ui/: i file si caricano in ordine da index.html e condividono le costanti)
// ============================================================
// I veicoli sono oggetti dell'inventario (gear.items, cat "veicoli"), come i vestiti per il Wardrobe:
//   it.veh = { uid, src: "role" | "buy", kind, model, active, dmg (PS persi), upgrades: [{ id, src, cost, u }] }
//   src "role" = preso con il Garage del Nomade (conta tra le scelte del ruolo), "buy" = comprato (default).
//   model = id del catalogo (VH_MODELS); senza modello le statistiche si cercano dal tipo (kind).
// Le armi del veicolo sono righe di sheet.weapons con veh = uid del veicolo:
//   quelle degli upgrade (Mitragliatrice, Lanciafiamme…) hanno anche vup = u dell'upgrade e spariscono con lui;
//   quelle montate dal PG (Supporto per Arma Pesante, Gun Mount della bici) restano sue e si smontano soltanto.
// Le schede vecchie tenevano la scuderia nel ruolo (sheet.roles[nomad].stable): si legge da lì
// e alla prima modifica si sposta nell'inventario.

const VH_KINDS = RL.VEHICLES.flatMap(v => v.list);
const vhUpgPrice = U => U && U.price ? U.price : U && U.g > 1 ? 5000 : 1000;      // Nomade sul libero mercato: grado 1 Molto Oneroso, gli altri Lussuosi
const vhRid = () => Math.random().toString(36).slice(2, 10);

// ---------- CATALOGO ----------
// cls: moto, auto, jetski, barca, gyro, aereo, bici · env: terra, acqua, aria · skill: abilità per guidare
// cabin: posti e prezzo per cabina (min = cabine minime)
const VM = (id, name, cls, env, sdp, seats, move, kmh, cost, desc, src, x = {}) => ({ id, name, kind: x.kind || name, cls, env, sdp, seats, move, kmh, cost, desc, src,
  skill: env === "aria" ? "pilotair" : env === "acqua" ? "pilotsea" : cls === "bici" ? "athletics" : "drive", ...x });
const BASE = "Manuale base, pag. 190";
const VH_MODELS = [
  VM("moto", "Motocicletta", "moto", "terra", 35, 2, 20, 161, 20000, "Normale moto a CHOOH2.", BASE),
  VM("supermoto", "Supermoto", "moto", "terra", 35, 2, 60, 483, 100000, "Moto speciale a CHOOH2 capace di raggiungere velocità estreme.", BASE),
  VM("utilitaria", "Utilitaria", "auto", "terra", 50, 4, 20, 161, 30000, "Normale auto a CHOOH2.", BASE),
  VM("sportiva", "Auto Sportiva", "auto", "terra", 50, 4, 40, 322, 50000, "Auto sportiva a CHOOH2.", BASE),
  VM("superauto", "Superauto", "auto", "terra", 50, 2, 60, 483, 100000, "Auto speciale a CHOOH2 capace di raggiungere velocità estreme.", BASE),
  VM("jetski", "Moto d'Acqua", "jetski", "acqua", 35, 2, 20, 97, 20000, "Normale moto d'acqua a CHOOH2.", BASE),
  VM("motoscafo", "Motoscafo", "barca", "acqua", 50, 4, 20, 97, 30000, "Motoscafo a CHOOH2.", BASE),
  VM("cabinato", "Cabinato", "barca", "acqua", 60, 2, 10, 24, 30000, "Imbarcazione di lusso con alloggi per pochi privilegiati; cabine personalizzate.", BASE, { cabin: 2 }),
  VM("yacht", "Yacht", "barca", "acqua", 100, 4, 10, 24, 50000, "Imbarcazione da diporto con alloggi e divertimenti per il proprietario e gli ospiti.", BASE, { cabin: 4 }),
  VM("girocottero", "Girocottero", "gyro", "aria", 35, 2, 20, 161, 20000, "Piccolo elicottero a CHOOH2, popolare tra gli hobbisti.", BASE),
  VM("elicottero", "Elicottero", "aereo", "aria", 60, 4, 40, 322, 40000, "Elicottero completo a CHOOH2, capace di volo prolungato.", BASE),
  VM("av4", "AV-4", "aereo", "aria", 100, 6, 40, 322, 50000, "Aerodyne multiruolo: aeromobile molto avanzato a decollo verticale.", BASE),
  VM("av9", "AV-9", "aereo", "aria", 60, 2, 60, 483, 100000, "Super Aerodyne a decollo verticale, capace di altissime velocità.", BASE),
  VM("aerozep", "Aerozep", "aereo", "aria", 100, 2, 20, 161, 30000, "Moderno dirigibile da carico; cabine personalizzate.", BASE, { cabin: 2 }),
  VM("metrocar", "Zonda Metrocar", "auto", "terra", 25, 2, 10, 48, 1000, "Utilitaria piccolissima ed economica per la città. Niente Telaio Pesante né Sedili Migliorati; con il Motore AV-4 vola alla stessa velocità; un Tech non può alzarne la velocità.",
    "DLC 12 Days of Gearmas", { kind: "Utilitaria", no: ["heavy", "seats"] }),
  VM("bici", "Bicicletta", "bici", "terra", 15, 1, 0, 0, 100, "Si guida con Athletics, si ripara con Basic Tech; niente Connettori d'Interfaccia, usi la tua Iniziativa. Velocità secondo il BODY di chi pedala (con BODY 11+ serve il Telaio Rinforzato). Speronando: 3d6 e cadi a terra.",
    "DLC Spinning Your Wheels", { kind: "Bicicletta" }),
];
const vhModel = V => VH_MODELS.find(m => m.id === V.model) || VH_MODELS.find(m => m.kind === V.kind && m.src === BASE) || VH_MODELS.find(m => norm2(m.name) === norm2(V.kind)) || null;

// ---------- UPGRADE ----------
// Nomade (manuale base): quelli del ruolo, con effetti e armi; bici (DLC Spinning Your Wheels): uno per tipo
const VH_NOMAD_FX = {
  comms: { ico: "📡" }, nos: { ico: "🔥", nos: 1 }, seats: { ico: "💺", seats: 2 }, smuggler: { ico: "🗝" }, glass: { ico: "🪟", glass: 1 },
  security: { ico: "🔒" }, armor: { ico: "⛨", sp: 13 }, heavy: { ico: "🏗", sdp: 20 }, hover: { ico: "🌊" }, av4: { ico: "✈" }, ram: { ico: "🐏", ram: 1 },
  bikeiface: { ico: "🔌" }, spikes: { ico: "✴" }, quarters: { ico: "🛏" },
  flamer: { ico: "🔥", w: { cat: "flamer", name: "Lanciafiamme montato", note: "Lo usa il pilota come Azione; non si ricarica in movimento" } },
  mg: { ico: "⌖", w: { cat: "ar", name: "Mitragliatrice montata", mag: 30, autoOnly: true, note: "Solo Fuoco Automatico; la usa il pilota come Azione" } },
  rockets: { ico: "🚀", w: { cat: "rl", name: "Lanciarazzi montato", mag: 3, note: "3 colpi, montato davanti; lo usa il pilota come Azione" } },
  melee: { ico: "🗡", w: { cat: "vhmelee", name: "Arma da mischia montata", note: "Molto Pesante, montata fuori; la usa il pilota come Azione" } },
  hwmount: { ico: "🛠", mount: { types: ["ar", "mg", "shotgun", "sniper", "gl", "rl", "flamer", "bow"], who: "un passeggero" } },
};
// a cosa si montano gli upgrade del Nomade (cls del modello; senza modello vanno tutti)
const NOSMALL = ["moto", "jetski", "gyro", "bici"];
const VH_FITS = {
  seats: m => !NOSMALL.includes(m.cls), smuggler: m => !NOSMALL.includes(m.cls), heavy: m => !NOSMALL.includes(m.cls),
  rockets: m => !NOSMALL.includes(m.cls), hwmount: m => !NOSMALL.includes(m.cls),
  melee: m => m.env !== "aria", hover: m => m.env === "terra", av4: m => m.env === "terra",
  ram: m => m.env !== "aria" && !NOSMALL.includes(m.cls), bikeiface: m => m.cls === "moto", spikes: m => m.cls === "auto",
  quarters: m => ["aerozep", "av4", "cabinato", "yacht"].includes(m.id) || m.cls === "auto",
};
const VH_REQ = { rockets: ["heavy"], hwmount: ["heavy"] };
const BU = (id, name, price, eff, x = {}) => ({ id: "b-" + id, name, price, eff, bike: true, on: "Biciclette", ...x });
const VH_BIKE_UPG = [
  BU("dynamo", "Dinamo da Borraccia", 20, "Con un'ora di pedalata ricarichi una batteria (Microwaver e simili).", { ico: "🔋" }),
  BU("glass", "Vetri Antiproiettile", 50, "I finestrini del triciclo diventano Copertura Sottile da 7 PF.", { ico: "🪟", req: ["b-enclosure"] }),
  BU("armor", "Corazza da Bici", 100, "Placche e rinforzi: la bici ha SP 7 (anche le pareti della carenatura).", { ico: "⛨", sp: 7, req: ["b-frame"] }),
  BU("pedal", "Pedalata Assistita", 100, "Velocità narrativa alla fascia di BODY successiva (o +8 km/h) e +4 a Endurance contro la fatica.", { ico: "⚡", pedal: 1 }),
  BU("enclosure", "Carenatura", 100, "Diventa un triciclo chiuso da pareti in vetroresina e plastica contro il tempo.", { ico: "🛺", no: ["b-fold"] }),
  BU("seat", "Sellino Lungo", 20, "Porta un passeggero dietro: 2 posti.", { ico: "💺", seats: 1 }),
  BU("fold", "Telaio Pieghevole", 100, "Si piega in un pacco grande come una valigetta.", { ico: "🧳", no: ["b-enclosure", "b-frame", "b-smuggle"] }),
  BU("gunmount", "Supporto per Arma", 100, "Fucile d'Assalto, Heavy SMG o Shotgun sul manubrio con il grilletto sulla manopola: niente mano libera, spara solo avanti, non si ricarica in viaggio. Montarla o toglierla è un'Azione.",
    { ico: "⌖", mount: { types: ["ar", "hsmg", "shotgun"], who: "chi pedala" } }),
  BU("neon", "Luci Neon", 20, "Fibra ottica luminosa nel telaio e nelle ruote: conta come un Light Tattoo per il bonus di Wardrobe & Style.", { ico: "✨" }),
  BU("frame", "Telaio Rinforzato", 100, "+5 PS e la può guidare anche chi ha BODY 11 o più.", { ico: "🏗", sdp: 5, no: ["b-fold"] }),
  BU("security", "Sistema di Sicurezza", 500, "Dall'app dell'Agent la bici si elettrifica: chi la afferra fa Resist Torture/Drugs VD 13 o la molla. Nano-VIN: Yang's Wheels la ritrova se qualcuno prova a rivenderla.", { ico: "🔒" }),
  BU("smuggle", "Vano Segreto", 50, "Scomparto nascosto nel telaio (2,5 × 15 cm): Conceal/Reveal Object VD 17 per trovarlo.", { ico: "🗝", no: ["b-fold"] }),
  BU("stunt", "Telaio da Acrobazie", 100, "+2 ad Athletics per le manovre in bici.", { ico: "🤸", man: 2 }),
  BU("trailer", "Rimorchio", 50, "Rimorchio da 1,5 × 0,46 m; si attacca o stacca con un'Azione.", { ico: "🛒" }),
];
const vhUpgDef = id => { const N = RL.upgradeById(id); return N ? { ...N, ...(VH_NOMAD_FX[N.id] || {}) } : VH_BIKE_UPG.find(u => u.id === id) || null; };
const vhUpgName = id => (vhUpgDef(id) || { name: id }).name;

const vhUpg = u => typeof u === "string" ? { id: u, src: "role" } : u;
const vhInfo = it => { const v = it.veh || {}; return { uid: v.uid || "", src: v.src === "role" ? "role" : "buy", kind: v.kind || "", model: v.model || "", active: !!v.active, dmg: num(v.dmg), cabins: num(v.cabins), upgrades: (v.upgrades || []).map(vhUpg) }; };
const legacyStable = e => ((roleOfE(e, "nomad") || {}).stable || []);
const stableToGear = v => ({ cat: "veicoli", name: v.name || v.kind || "Veicolo", qty: 1,
  veh: { src: "role", kind: v.kind || "", active: !!v.active, upgrades: (v.upgrades || []).map(u => ({ id: u, src: "role" })) } });
// veicoli della scheda: { it, gi } (gi = indice in gear.items, null per quelli ancora nel ruolo)
const vehiclesOf = e => [...gearItems(e).map((it, gi) => ({ it, gi })).filter(x => x.it.cat === "veicoli"), ...legacyStable(e).map(v => ({ it: stableToGear(v), gi: null }))];
// scelte del Garage usate: ogni veicolo e ogni upgrade presi dal ruolo
const garageUsed = e => vehiclesOf(e).reduce((a, x) => { const V = vhInfo(x.it); return a + (V.src === "role" ? 1 : 0) + V.upgrades.filter(u => u.src === "role").length; }, 0);

// ---------- STATISTICHE ----------
// bici: la velocità dipende dal BODY di chi pedala (BODY < 4 / 4–7 / 8+)
const VH_BIKE_TIERS = [[8, 19], [10, 32], [15, 48]];
function vhStats(e, it) {
  const V = vhInfo(it), M = vhModel(V), has = id => V.upgrades.some(u => u.id === id), defs = V.upgrades.map(u => vhUpgDef(u.id)).filter(Boolean);
  const S = { M, name: it.name || V.kind || (M && M.name) || "Veicolo", skill: M ? M.skill : "drive", sdp: M ? M.sdp : 0, sp: 0, seats: M ? M.seats : 0, move: M ? M.move : 0, kmh: M ? M.kmh : 0, notes: [] };
  if (M && M.cls === "bici") {
    const body = statBase(e, "BODY"), t = body >= 8 ? 2 : body >= 4 ? 1 : 0;
    S.move = VH_BIKE_TIERS[t][0]; S.kmh = VH_BIKE_TIERS[t][1];
    if (has("b-pedal")) S.kmh = t < 2 ? VH_BIKE_TIERS[t + 1][1] : S.kmh + 8;
    if (body >= 11 && !has("b-frame")) S.notes.push("BODY 11+: serve il Telaio Rinforzato per pedalare bene");
  }
  if (M && M.cabin) { const c = Math.max(V.cabins || 0, M.id === "yacht" ? 4 : 2); S.cabins = c; S.seats = M.cabin * c; }
  defs.forEach(D => { S.sdp += num(D.sdp); S.seats += num(D.seats); if (D.sp) S.sp = Math.max(S.sp, D.sp); });
  const glass = V.upgrades.filter(u => u.id === "glass").length;
  if (glass) S.notes.push(`Vetri Antiproiettile ${glass > 1 ? "Spessi (30 PF)" : "Sottili (15 PF)"}`);
  // Motore AV-4: in più, non al posto della guida normale; in volo il veicolo funziona come un AV-4 (la Metrocar resta lenta)
  if (has("av4")) S.fly = M && M.id === "metrocar" ? { move: S.move, kmh: S.kmh } : { move: 40, kmh: 322 };
  if (has("hover")) S.notes.push("Sull'acqua alla velocità di un Cabinato");
  S.nos = V.upgrades.filter(u => u.id === "nos").length;
  S.ram = has("ram"); S.man = defs.reduce((a, D) => a + num(D.man), 0);
  S.sdpNow = Math.max(0, S.sdp - V.dmg);
  return S;
}
const VH_SKILL_LABEL = { drive: "Drive Land Vehicle", pilotair: "Pilot Air Vehicle", pilotsea: "Pilot Sea Vehicle", athletics: "Athletics" };
// parti del tiro di guida: REF + abilità (+ bonus della scheda e degli upgrade)
function vhDriveParts(e, S, skillId) {
  const k = skillByKey(e, "skill:" + skillId);
  return [{ l: "REF", v: statEff(e, "REF") }, ...(k ? [{ l: k.label, v: k.lvl }, ...skillBonusAll(e, k)] : []), ...(S.man ? [{ l: "Telaio da Acrobazie", v: S.man }] : [])];
}

// sposta la scuderia vecchia nell'inventario (su una copia del record)
function vhMigrate(e) {
  const r = ((e.sheet || {}).roles || []).find(x => x.id === "nomad");
  e.gear = e.gear || {}; e.gear.items = e.gear.items || [];
  if (r && (r.stable || []).length) e.gear.items.push(...r.stable.map(stableToGear));
  if (r) delete r.stable;
  return e;
}
// modifica di un veicolo: fn(it, e) sul veicolo numero k della lista (dopo la migrazione)
function vhPatch(id, k, fn, msg) {
  return entryPatch(id, e => { vhMigrate(e); const list = e.gear.items.filter(it => it.cat === "veicoli"), it = list[k]; if (!it) return null;
    it.veh = { src: "buy", upgrades: [], ...(it.veh || {}) }; it.veh.uid = it.veh.uid || vhRid(); it.veh.upgrades = (it.veh.upgrades || []).map(vhUpg);
    return fn(it, e) === false ? null : e; }, msg);
}
// riga dell'arma di un upgrade (Mitragliatrice, Lanciafiamme…) per sheet.weapons
function vhWeaponRow(D, vname, uid, u) {
  const T = CPR.weaponType(D.w.cat) || {};
  return { name: `${D.w.name} · ${vname}`, cat: D.w.cat, skill: T.skill || "melee", dmg: T.dmg, rof: T.rof || 1, mag: String(D.w.mag || T.mag || ""), ...(D.w.autoOnly ? { autoOnly: true } : {}),
    note: D.w.note, veh: uid, vup: u };
}

// ---------- HTML ----------
// fly = [valore, sotto] del secondo modo (in volo con il Motore AV-4), grande come il primo
const vhNum = (l, v, sub = "", fly = null) => `<div class="vh-stat"><span class="l">${l}</span><b>${v}</b>${sub ? `<small>${sub}</small>` : ""}${fly ? `<b class="vh-fly">${fly[0]}</b><small>${fly[1]}</small>` : ""}</div>`;
function vehiclesHtml(e) {
  const id = esc(e.id), edit = Store.canEdit(), list = vehiclesOf(e), rank = roleRankOf(e, "nomad"), nomad = !!roleOfE(e, "nomad");
  const used = garageUsed(e), kinds = RL.vehiclesFor(rank);
  const srcBtn = (k, src, j) => {
    const lab = src === "role" ? "🏕 dal ruolo" : "💰 comprato", tip = src === "role" ? "Preso con il Garage del Nomade: conta tra le scelte del ruolo" : "Comprato: non conta tra le scelte del Garage";
    return edit && nomad ? `<button type="button" class="vh-src ${src}" data-action="vh-src" data-id="${id}" data-k="${k}" ${j != null ? `data-j="${j}"` : ""} title="${tip} · clic per cambiare">${lab}</button>`
      : `<span class="vh-src ${src}" title="${tip}">${lab}</span>`;
  };
  const card = (x, k) => {
    const V = vhInfo(x.it), it = x.it, S = vhStats(e, it), M = S.M, sk = S.skill;
    const pct = S.sdp ? Math.round(S.sdpNow / S.sdp * 100) : 0;
    const parts = vhDriveParts(e, S, sk), base = parts.reduce((a, p) => a + num(p.v), 0), baseFly = S.fly ? vhDriveParts(e, S, "pilotair").reduce((a, p) => a + num(p.v), 0) : 0;
    const ws = (sheetOf(e).weapons || []).map((w, i) => ({ w, i })).filter(y => V.uid && y.w.veh === V.uid);
    const mounts = V.upgrades.map(u => vhUpgDef(u.id)).filter(D => D && D.mount);
    const free = mounts.length ? (sheetOf(e).weapons || []).map((w, i) => ({ w, i })).filter(y => !y.w.veh && mounts.some(D => D.mount.types.includes(sheetWeaponCat(y.w)))) : [];
    const roll = (r, lab, tip) => `<button type="button" class="btn small" data-action="vh-roll" data-id="${id}" data-k="${k}" data-r="${r}" title="${esc(tip)}">${lab}</button>`;
    const ramDmg = M && M.cls === "bici" ? "3d6" : "6d6";
    return `<section class="vh-card ${V.active ? "on" : ""} ${S.sdp && !S.sdpNow ? "wreck" : ""}">
      <header class="vh-h">
        ${edit ? `<label class="check" title="Il veicolo che stai usando"><input type="checkbox" data-vh-f="active" data-id="${id}" data-k="${k}" ${V.active ? "checked" : ""}> in uso</label>` : V.active ? `<span class="vh-on">in uso</span>` : ""}
        ${edit ? `<input class="vh-name" data-vh-f="name" data-id="${id}" data-k="${k}" value="${esc(it.name || "")}" placeholder="Nome o modello" aria-label="Nome del veicolo">` : `<h4>${esc(S.name)}</h4>`}
        ${srcBtn(k, V.src)}
        ${edit ? `<button type="button" class="gp-btn del" data-action="vh-del" data-id="${id}" data-k="${k}" title="Togli il veicolo" aria-label="Togli il veicolo">✕</button>` : ""}
      </header>
      <div class="vh-meta">
        ${edit ? `<label>Modello <select data-vh-f="model" data-id="${id}" data-k="${k}" aria-label="Modello del veicolo">${vhModelOpts(M ? M.id : "", V.kind)}</select></label>`
          : M ? `<span>${esc(M.name)}</span>` : V.kind ? `<span>${esc(V.kind)}</span>` : ""}
        ${V.src === "role" && V.kind && !kinds.includes(V.kind) && VH_KINDS.includes(V.kind) ? `<span class="vh-warn">serve Garage ${(RL.VEHICLES.find(v => v.list.includes(V.kind)) || {}).min}</span>` : ""}
        ${it.cost ? `<span class="hint">pagato ${fmtEb(it.cost)}</span>` : ""}
        ${M ? `<span class="hint vh-src-book">${esc(M.src)}</span>` : ""}
        ${it.detail ? `<span class="hint">${esc(it.detail)}</span>` : ""}${it.note ? `<span class="hint">${esc(it.note)}</span>` : ""}
      </div>
      ${M ? `<p class="hint vh-desc">${esc(M.desc)}</p>` : `<p class="hint">Scegli il modello per vedere le statistiche del manuale.</p>`}
      ${S.sdp ? `<div class="vh-stats">
        <div class="vh-stat vh-sdp"><span class="l">Punti Struttura</span><b>${S.sdpNow}<small> / ${S.sdp}</small></b>
          <span class="bar"><span style="width:${pct}%"></span></span>
          ${edit ? `<span class="sh-adj">${[-5, -1, 1, 5].map(d => `<button type="button" class="gp-btn" data-action="vh-sdp" data-id="${id}" data-k="${k}" data-d="${d}" aria-label="${d > 0 ? "+" : ""}${d} PS">${d > 0 ? "+" : "−"}${Math.abs(d) === 1 ? "" : Math.abs(d)}</button>`).join("")}<button type="button" class="gp-btn" data-action="vh-sdp" data-id="${id}" data-k="${k}" data-d="fix" title="Riparato: PS al massimo">↺</button></span>` : ""}
          ${S.sdp && !S.sdpNow ? `<small class="vh-warn">Distrutto: non si muove e non fa da copertura finché non lo ripari</small>` : ""}</div>
        ${vhNum("SP", S.sp || "—", S.sp ? "armatura" : "nessuna")}
        ${vhNum("VEL", S.move ? `MOVE ${S.move}` : "—", S.move ? `${S.move * 2} m/turno${S.fly ? " a terra" : ""}` : "", S.fly ? [`✈ MOVE ${S.fly.move}`, `${S.fly.move * 2} m/turno in volo`] : null)}
        ${vhNum("Velocità", S.kmh ? `${S.kmh} km/h` : "—", M && M.cls === "bici" ? `BODY ${statBase(e, "BODY")}` : S.fly ? "a terra" : "narrativa", S.fly ? [`✈ ${S.fly.kmh} km/h`, "in volo"] : null)}
        ${vhNum("Posti", S.seats || "—", S.cabins ? `${M.cabin} per cabina × ${S.cabins}` : "")}
        ${vhNum("Abilità", esc(VH_SKILL_LABEL[sk] || sk), `base ${base}${S.fly ? ` · ✈ Pilot Air Vehicle base ${baseFly}` : ""}`)}
      </div>` : ""}
      ${S.notes.length ? `<div class="vh-notes">${S.notes.map(n => `<span>${esc(n)}</span>`).join("")}</div>` : ""}
      ${M ? `<div class="vh-rolls">
        ${roll("man", `⌖ Manovra <b>${base}</b>`, "REF + abilità + 1d10 · Sterzata, Curva Stretta, Frenata d'Emergenza VD 13 · Sgommata e Salto VD 17 · Atterraggio 13, Acrobazia aerea 17")}
        ${S.fly ? roll("manfly", `✈ Manovra in volo <b>${baseFly}</b>`, "Motore AV-4: in volo funziona come un AV-4 · REF + Pilot Air Vehicle + 1d10 · Atterraggio VD 13, Acrobazia VD 17") : ""}
        ${base <= 9 && M.cls !== "bici" ? `<span class="hint">Base ≤ 9: ogni turno un'Azione per guidare (VD 10)</span>` : ""}
        ${roll("ram", `💥 Speronamento ${ramDmg}`, M.cls === "bici" ? "3d6 alla bici e al bersaglio; chi pedala prende il Colpo di Frusta e cade a terra" : "6d6 al veicolo e al bersaglio; tutti prendono il Colpo di Frusta")}
        ${S.ram && S.nos ? roll("ramnos", "💥 Speronamento + NOS +2d6", "Rostro: niente danni al veicolo né Colpo di Frusta; con il NOS +2d6 al danno") : ""}
      </div>` : ""}
      ${ws.length || mounts.length ? `<div class="vh-wpns"><span class="sh-k">Armi del veicolo</span>
        ${ws.length ? `<div class="sh-weapons">${ws.map(y => `<div class="vh-wrow">${cbCard(pcSrc(e, y.i), true)}${edit && !y.w.vup ? `<button type="button" class="btn ghost small" data-action="vh-unmount" data-id="${id}" data-i="${y.i}" title="Smonta l'arma: torna tra le tue armi">⇩ Smonta</button>` : ""}</div>`).join("")}</div>` : ""}
        ${edit && mounts.length ? `<select class="st-add" data-vh-mount data-id="${id}" data-k="${k}" aria-label="Monta un'arma sul veicolo"><option value="">⌖ Monta un'arma (${esc(mounts.map(D => D.mount.who).join(", "))})…</option>${free.map(y => `<option value="${y.i}">${esc(y.w.name)}</option>`).join("")}</select>${free.length ? "" : ` <span class="hint">Nessuna arma adatta tra le tue.</span>`}` : ""}
      </div>` : ""}
      <div class="vh-upgs">${V.upgrades.map((u, j) => { const D = vhUpgDef(u.id) || { name: u.id, eff: "" };
        return `<div class="vh-u ${u.src}"><span class="vh-ico">${D.ico || "⚙"}</span><div class="vh-u-b"><b>${esc(D.name)}</b><small>${esc(D.eff || "")}</small></div>
          <div class="vh-u-s">${D.bike ? `<span class="vh-src buy">${fmtEb(u.cost || D.price)}</span>` : srcBtn(k, u.src, j)}${edit ? `<button type="button" class="gp-btn del" data-action="vh-upg-del" data-id="${id}" data-k="${k}" data-j="${j}" title="Togli l'upgrade" aria-label="Togli l'upgrade">✕</button>` : ""}</div></div>`; }).join("")}
        ${!V.upgrades.length ? `<span class="hint">Nessun upgrade.</span>` : ""}</div>
      ${edit ? vhShopHtml(e, k, V, M, nomad, rank) : ""}
    </section>`;
  };
  return `<div class="lf-tab vh" data-life="${id}" data-life-tab="veicoli">
    ${nomad ? `<div class="en-budget ${used > rank ? "over" : ""}">Garage ${rank}: <b>${used}</b> / ${rank} scelte dal ruolo · veicoli sbloccati: ${esc(kinds.join(", "))}</div>
      <p class="hint">A ogni grado (e per ogni punto di partenza) un veicolo nuovo o un upgrade della Famiglia. Usi un veicolo alla volta${rank >= 10 ? " (a grado 10 tutti insieme)" : ""}; se è distrutto la Famiglia lo ripara in una settimana per 500 E$. I veicoli e gli upgrade «comprati» non contano tra le scelte.</p>`
      : `<p class="hint">Veicoli del manuale base e dei DLC: le statistiche si calcolano con gli upgrade. Gli upgrade del Nomade si comprano sul libero mercato (grado 1 Molto Onerosi, 1.000 E$; gli altri Lussuosi, 5.000 E$).</p>`}
    ${list.length ? `<div class="vh-list">${list.map(card).join("")}</div>` : `<div class="empty"><div class="big">// GARAGE VUOTO</div>Scegli un modello qui sotto${nomad ? " o prendine uno dalla Famiglia" : ""}.</div>`}
    ${edit ? `<div class="vh-add">
      <select data-vh-new="model" aria-label="Modello del nuovo veicolo">${vhModelOpts("", "", true)}</select>
      <input data-vh-new="name" placeholder="Nome (facoltativo)" aria-label="Nome del nuovo veicolo">
      ${nomad ? `<button type="button" class="btn ghost small cyan" data-action="vh-add" data-id="${id}" data-src="role" title="Dalla Famiglia: conta tra le scelte del Garage">🏕 Dal ruolo</button>` : ""}
      <button type="button" class="btn ghost small yellow" data-action="vh-add" data-id="${id}" data-src="pay" title="Compralo: scala gli eddies">💰 Compra</button>
      <button type="button" class="btn ghost small" data-action="vh-add" data-id="${id}" data-src="buy" title="Già tuo: senza pagare">+ Già mio</button></div>` : ""}
  </div>`;
}
// elenco dei modelli per i menu, raggruppati per tipo
function vhModelOpts(cur, kind, withPrice = false) {
  const g = (l, f) => `<optgroup label="${l}">${VH_MODELS.filter(f).map(m => `<option value="${m.id}" ${m.id === cur ? "selected" : ""}>${esc(m.name)}${withPrice ? ` · PS ${m.sdp}${m.move ? ` · VEL ${m.move}` : ""} · ${fmtEb(m.cost * (m.cabin ? (m.id === "yacht" ? 4 : 2) : 1))}` : ""}</option>`).join("")}</optgroup>`;
  return `<option value="">${withPrice ? "Scegli il modello…" : cur ? "" : esc(kind || "— altro —")}</option>`
    + g("Terrestri (manuale base)", m => m.env === "terra" && m.src === BASE) + g("Imbarcazioni (manuale base)", m => m.env === "acqua") + g("Aeromobili (manuale base)", m => m.env === "aria")
    + g("DLC", m => m.src !== BASE);
}
// negozio degli upgrade del veicolo: schede con effetto, prezzo e pulsanti
function vhShopHtml(e, k, V, M, nomad, rank) {
  const id = esc(e.id), has = uid => V.upgrades.some(u => u.id === uid);
  const bike = M && M.cls === "bici";
  const nomadList = bike ? [] : RL.NOMAD_UPGRADES.map(u => vhUpgDef(u.id)).filter(D => !M || ((VH_FITS[D.id] || (() => true))(M) && !(M.no || []).includes(D.id)));
  const bikeList = bike ? VH_BIKE_UPG : [];
  const tile = D => {
    if (has(D.id) && !D.multi) return "";     // già montato: si vede tra gli upgrade del veicolo
    const taken = false, miss = (D.req || VH_REQ[D.id] || []).filter(r => !has(r)), clash = (D.no || []).filter(has);
    const why = taken ? "già montato" : miss.length ? `serve ${miss.map(vhUpgName).join(" e ")}` : clash.length ? `incompatibile con ${clash.map(vhUpgName).join(", ")}` : "";
    const b = (src, lab, cls, tip) => `<button type="button" class="btn ghost small ${cls}" data-action="vh-upg-add" data-id="${id}" data-k="${k}" data-u="${D.id}" data-src="${src}" title="${esc(tip)}" ${why ? "disabled" : ""}>${lab}</button>`;
    return `<div class="vh-u shop ${why ? "off" : ""}"><span class="vh-ico">${D.ico || "⚙"}</span><div class="vh-u-b"><b>${esc(D.name)}${D.g ? ` <small class="vh-g">grado ${D.g}</small>` : ""}${D.multi ? ` <small class="vh-g">più volte</small>` : ""}</b>
      <small>${esc(D.eff)}</small>${D.on && !bike ? `<small class="vh-on-k">${esc(D.on)}</small>` : ""}${why ? `<small class="vh-warn">${esc(why)}</small>` : ""}</div>
      <div class="vh-u-s">${nomad && !D.bike && D.g <= Math.max(1, rank) ? b("role", "🏕 Ruolo", "cyan", "Dalla Famiglia: conta tra le scelte del Garage") : ""}${b("pay", `💰 ${fmtEb(vhUpgPrice(D))}`, "yellow", "Compralo: scala gli eddies")}${b("buy", "+ Già montato", "", "Senza pagare")}</div></div>`;
  };
  return `<details class="vh-shop"><summary>＋ Aggiungi un upgrade</summary>
    ${nomadList.length ? `<div class="vh-shop-g"><span class="sh-k">Upgrade del Nomade (manuale base, pag. 163)</span><div class="vh-upgs">${nomadList.map(tile).join("")}</div></div>` : ""}
    ${bikeList.length ? `<div class="vh-shop-g"><span class="sh-k">Upgrade della bici (DLC Spinning Your Wheels) · uno per tipo</span><div class="vh-upgs">${bikeList.map(tile).join("")}</div></div>` : ""}
    ${bike ? `<p class="hint">Le bici non si prendono né si migliorano con il Garage del Nomade.</p>` : ""}
  </details>`;
}

// ---------- azioni ----------
async function vhAdd(id, src) {
  const e = state.entries.find(x => x.id === id), box = $(`#modal [data-life="${CSS.escape(id)}"]`); if (!e || !box || !Store.canEdit()) return;
  const M = VH_MODELS.find(m => m.id === $("[data-vh-new=model]", box).value), name = $("[data-vh-new=name]", box).value.trim();
  if (!M && !name) return toast("Scegli un modello o scrivi un nome", "err");
  const kind = M ? M.kind : name, price = M ? M.cost * (M.cabin ? (M.id === "yacht" ? 4 : 2) : 1) : 0;
  if (src === "role") {
    const rank = roleRankOf(e, "nomad");
    if (M && M.cls === "bici") return toast("Le bici non si prendono con il Garage del Nomade", "err");
    if (kind && VH_KINDS.includes(kind) && !RL.vehiclesFor(rank).includes(kind) && !(await askConfirm(`${kind} si sblocca a un grado di Garage più alto (ora ${rank}). Aggiungerlo comunque?`, "Aggiungi"))) return;
    if (garageUsed(e) >= rank && !(await askConfirm(`Le scelte del Garage sono finite (${garageUsed(e)}/${rank}). Aggiungerlo comunque?`, "Aggiungi"))) return;
  }
  if (src === "pay") {
    if (!M) return toast("Scegli il modello per sapere il prezzo", "err");
    if (!(await askConfirm(`Comprare ${M.name} per ${fmtEb(price)}? ${e.name} ha ${fmtEb(moneyOf(e))}.`, "Paga"))) return;
  }
  entryPatch(id, x => { vhMigrate(x);
    const first = !x.gear.items.some(it => it.cat === "veicoli");
    x.gear.items.push({ cat: "veicoli", name: name || (M ? M.name : kind), qty: 1, ...(src === "pay" ? { cost: price } : {}),
      veh: { uid: vhRid(), src: src === "role" ? "role" : "buy", kind, ...(M ? { model: M.id } : {}), active: first, upgrades: [] } });
    if (src === "pay") x.gear.money = num(x.gear.money) - price;
    return x; }, `${name || (M ? M.name : kind)} nel garage${src === "pay" ? ` (−${fmtEb(price)})` : ""}`);
}
// toglie dalle armi quelle degli upgrade del veicolo e smonta le altre
const vhDropWeapons = (e, uid, vup) => { const s = e.sheet || {}; if (!s.weapons) return;
  s.weapons = s.weapons.filter(w => !(w.veh === uid && w.vup && (vup == null || w.vup === vup)));
  if (vup == null) s.weapons.forEach(w => { if (w.veh === uid) delete w.veh; }); };
async function vhDel(id, k) {
  const e = state.entries.find(x => x.id === id), x = e && vehiclesOf(e)[k]; if (!x) return;
  if (!(await askConfirm(`Togliere ${x.it.name || "il veicolo"} con i suoi upgrade e le sue armi montate?`, "Togli"))) return;
  entryPatch(id, r => { vhMigrate(r); const it = r.gear.items.filter(i => i.cat === "veicoli")[k]; if (!it) return null;
    if (it.veh && it.veh.uid) vhDropWeapons(r, it.veh.uid, null);
    r.gear.items.splice(r.gear.items.indexOf(it), 1); return r; });
}
// cambia comprato ↔ dal ruolo (del veicolo o, con j, di un upgrade)
function vhSrc(id, k, j) {
  vhPatch(id, k, it => { const o = j == null ? it.veh : it.veh.upgrades[j]; if (!o) return false; o.src = o.src === "role" ? "buy" : "role"; });
}
function vhField(el) {
  const id = el.dataset.id, k = num(el.dataset.k), f = el.dataset.vhF, e = state.entries.find(x => x.id === id);
  if (!e || !Store.canEdit()) return;
  const multi = roleRankOf(e, "nomad") >= 10;     // a Garage 10 si usano tutti insieme
  vhPatch(id, k, (it, r) => {
    if (f === "name") it.name = el.value.trim() || it.veh.kind || "Veicolo";
    if (f === "model") { const M = VH_MODELS.find(m => m.id === el.value); if (M) { it.veh.model = M.id; it.veh.kind = M.kind; } else delete it.veh.model; }
    if (f === "active") { if (el.checked && !multi) r.gear.items.forEach(x => { if (x.cat === "veicoli" && x.veh) x.veh.active = false; }); it.veh.active = el.checked; }
  });
}
async function vhUpgAdd(el) {
  const id = el.dataset.id, k = num(el.dataset.k), src = el.dataset.src, uid = el.dataset.u, e = state.entries.find(x => x.id === id);
  if (!e || !uid || !Store.canEdit()) return;
  const D = vhUpgDef(uid), rank = roleRankOf(e, "nomad"); if (!D) return;
  if (src === "role" && garageUsed(e) >= rank && !(await askConfirm(`Le scelte del Garage sono finite (${garageUsed(e)}/${rank}). Aggiungere l'upgrade comunque?`, "Aggiungi"))) return;
  const paid = src === "pay" ? vhUpgPrice(D) : 0;
  if (paid && !(await askConfirm(`Comprare ${D.name} per ${fmtEb(paid)}? ${e.name} ha ${fmtEb(moneyOf(e))}.`, "Paga"))) return;
  vhPatch(id, k, (it, r) => {
    const u = vhRid();
    it.veh.upgrades.push({ id: uid, src: src === "role" ? "role" : "buy", u, ...(paid ? { cost: paid } : {}) });
    if (paid) r.gear.money = num(r.gear.money) - paid;
    // le armi dell'upgrade entrano subito tra le armi (anche nel Combattimento)
    if (D.w) { r.sheet = r.sheet || {}; r.sheet.weapons = [...(r.sheet.weapons || []), vhWeaponRow(D, it.name || it.veh.kind || "veicolo", it.veh.uid, u)]; }
  }, `${D.name} montato${paid ? ` (−${fmtEb(paid)})` : ""}`);
}
function vhUpgDel(id, k, j) {
  vhPatch(id, k, (it, r) => { const u = it.veh.upgrades[j]; if (!u) return false;
    it.veh.upgrades.splice(j, 1);
    if (u.u) vhDropWeapons(r, it.veh.uid, u.u);
    // senza più supporti si smontano anche le armi del PG
    if (!it.veh.upgrades.some(x => (vhUpgDef(x.id) || {}).mount)) ((r.sheet || {}).weapons || []).forEach(w => { if (w.veh === it.veh.uid && !w.vup) delete w.veh; });
  });
}
function vhSdp(id, k, d) {
  const e = state.entries.find(x => x.id === id), x = e && vehiclesOf(e)[k]; if (!x) return;
  const S = vhStats(e, x.it);
  vhPatch(id, k, it => { const dmg = d === "fix" ? 0 : clamp(num(it.veh.dmg) - num(d), 0, S.sdp); if (dmg) it.veh.dmg = dmg; else delete it.veh.dmg; });
}
function vhMount(el) {
  const id = el.dataset.id, k = num(el.dataset.k), i = num(el.value); el.value = "";
  vhPatch(id, k, (it, r) => { const w = ((r.sheet || {}).weapons || [])[i]; if (!w) return false; w.veh = it.veh.uid; delete w.away; }, "Arma montata sul veicolo");
}
function vhUnmount(id, i) { sheetPatch(id, s => { const w = (s.weapons || [])[i]; if (w) delete w.veh; return s; }); }
function vhRoll(id, k, r) {
  const e = state.entries.find(x => x.id === id), x = e && vehiclesOf(e)[k]; if (!x) return;
  const V = vhInfo(x.it), S = vhStats(e, x.it), M = S.M; if (!M) return;
  if (r === "manfly") return sheetCheck(e, `Manovra in volo · ${S.name}`, vhDriveParts(e, S, "pilotair"), { note: "Motore AV-4 · Atterraggio VD 13 · Acrobazia aerea VD 17 · se fallisci perdi il controllo" });
  if (r === "man") return sheetCheck(e, `Manovra · ${S.name}`, vhDriveParts(e, S, S.skill),
    { note: "Sterzata, Curva Stretta, Frenata d'Emergenza, Atterraggio VD 13 · Sgommata, Salto, Acrobazia aerea VD 17 · se fallisci perdi il controllo" });
  const expr = M.cls === "bici" ? "3d6" : r === "ramnos" ? "8d6" : "6d6", R = CPR.rollExpr(expr, { damage: true });
  postRoll({ kind: "damage", who: e.name, entryId: e.id, label: `Speronamento · ${S.name}`, ...R,
    note: M.cls === "bici" ? "Anche la bici prende 3d6; chi pedala prende il Colpo di Frusta e cade a terra" : S.ram ? "Rostro: il veicolo non si danneggia e nessuno prende il Colpo di Frusta" : "Anche il veicolo prende lo stesso danno; tutti prendono il Colpo di Frusta" });
}
