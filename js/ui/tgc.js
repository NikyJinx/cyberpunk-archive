// ============================================================
//  NIGHT CITY ARCHIVE — Cyberpunk TGC: le carte da collezione
//  (js/ui/: i file si caricano in ordine da index.html e condividono le costanti)
// ============================================================
// Ogni account ha la sua collezione e le sue bustine (supabase/tgc.sql); le carte non ottenute restano coperte.
// I file stanno in tgc/<cartella>/: mini-N.webp per la griglia e index.html?carta=N con la versione animata.
// La versione animata gira in un iframe, così i suoi stili non toccano quelli del sito.

const TGC_BASE = [["Rare", "Dipinto"], ["Rare alternativa", "Manga"], ["Rare alternativa", "Ologramma"], ["Super Rare", "Vetrata"], ["Special Super Rare", "Stampa giapponese"], ["Braindance", "Cromo"]];
// (le armi sono modelli del Night Market, vedi js/market.js)
// Common e Uncommon sono immagini ferme: tgc/<cartella>/N.webp (grande) e mini-N.webp (griglia)
const tgcList = (rarity, list) => list.map(t => [rarity, ...t.split("|")]);
const TGC_COMMON = tgcList("Common", ["Granata|Esplosivo", "Molotov|Esplosivo", "Occhio cyber|Cyberware", "Cyberdeck|Netrunning", "Credchip|Denaro", "Iniettore|Medicina", "Ramen istantaneo|Vita di strada", "Bibita energetica|Vita di strada",
  "Arasaka Takanami|Heavy SMG", "Arasaka WAA|Assault Rifle", "IMI Chainknife|Medium Melee", "Thundercat Bat|Medium Melee", "Thermal Dagger|Medium Melee",
  "Braccio cyber|Cyberware", "Lame da polso|Cyberware", "Gamba cyber|Cyberware", "Presa neurale|Cyberware", "Cuore artificiale|Cyberware", "Drone|Tech", "Agent|Tech", "Attrezzi da Tech|Tech",
  "Giubbotto corazzato|Protezione", "Kit medico|Medicina", "Droga da strada|Sostanza", "Maschera antigas|Protezione", "Visore notturno|Protezione", "Distributore|Vita di strada", "Chitarra elettrica|Vita di strada", "Moto|Veicolo", "Auto blindata|Veicolo"]);
// la NET: programmi, Black ICE e Demoni del manuale base (vedi js/net.js)
const TGC_NET = tgcList("Common", ["Eraser|Boost", "See Ya|Boost", "Speedy Gonzalvez|Boost", "Worm|Boost", "Armor|Difensivo", "Flak|Difensivo", "Shield|Difensivo", "Banhammer|Anti-Programma", "Sword|Anti-Programma",
  "DeckKRASH|Anti-Operatore", "Hellbolt|Anti-Operatore", "Nervescrub|Anti-Operatore", "Poison Flatline|Anti-Operatore", "Superglue|Anti-Operatore", "Vrizzbolt|Anti-Operatore"]);
const TGC_ICE = tgcList("Uncommon", ["Cerbero", "Cobra", "Kraken", "Lich", "Raven", "Scorpion", "Skunk", "Sprite", "Titan"].map(n => n + "|Anti-Operatore").concat(["Dragon", "Killer", "Sabertooth"].map(n => n + "|Anti-Programma")));
// armi esotiche del Night Market e luoghi della Night City del 2045
const TGC_EXOTIC = tgcList("Uncommon", ["Kendachi Mono-Tre|Very Heavy Melee", "Malorian Arms 3516|Very Heavy Pistol", "Hurricane d’Assalto|Shotgun", "Dawnmaker AMR|Sniper Rifle", "Militech «Cowboy» U-56|Grenade Launcher"]);
const TGC_PLACES = tgcList("Uncommon", ["Playland by the Sea|Pacifica", "Totentanz|Club dei Maelstrom", "Hot Zone|Il Cratere", "Night Market|Mercato dei Fixer", "Forlorn Hope|Bar dei veterani", "Afterlife|Bar dei Solo"]);
// i quartieri del 2045 (la Hot Zone è fra i luoghi)
const TGC_DISTRICTS = tgcList("Uncommon", ["Little Europe", "Upper Marina", "Downtown", "Little China", "University District", "The Glen", "Old Japantown", "South Night City", "Port of Night City", "Reclamation Zone", "Old Combat Zone"].map(n => n + "|Isola")
  .concat(["NorCal Military Base", "Watson", "Kabuki"].map(n => n + "|Northside"), ["New Westbrook", "Charter Hill", "Executive Zone", "Heywood Docks", "North Heywood", "Industrial Zone", "Santo Domingo"].map(n => n + "|Terraferma"), ["Pacifica Playground|Southside", "Rancho Coronado|Southside", "Outskirts|Fuori città"]));
// due Puma Girls nella stessa scena
const TGC_DUOS = tgcList("Super Rare", ["Mouse & Pantera", "Lynx & Mouse", "Pantera & Doc Mittens", "Tigress & Lynx", "Doc Mittens & Tigress"].map(n => n + "|Vetrata di coppia"));
const TGC_DEMONS = tgcList("Rare", ["Imp|Demone", "Ifrit|Demone", "Balron|Demone"]);
// le cinque menti in sovraccarico: ritratti nel buio
const TGC_OVERLOAD = tgcList("Special Super Rare", ["Mouse", "Pantera", "Doc Mittens", "Tigress", "Lynx"].map(n => n + "|Sovraccarico"));
// carte segrete, senza numero: non compaiono da nessuna parte finché non si trovano (solo il GM le vede nel database carte).
// Non hanno numero e non contano nel totale del set.
const TGC_GLITCHED = tgcList("Glitched", ["Kaide|Colpo fuori campo", "John|Vista esplosa", "Nana|Sciame", "Echo|Feedback"]);
// Guerra tra Gang: tgc/gang/ (l'ordine è quello di ?carta=N: rarità mescolate, il numero lo dà la rarità)
const TGC_GANG = [...tgcList("Rare", ["Più cromo|Maelstrom", "Il tatuaggio morde|Tyger Claws", "Lo scherzo|Bozos", "Pezzi di ricambio|Scavvers", "Caccia al cromo|Inquisitors", "Spettacolo a sorpresa|Vampyres", "Piranha Smash|Piranhas", "In onda|Prime Time Players"]),
  ...tgcList("Rare alternativa", ["Mouse|Faccia di ricambio", "Pantera|Strisce", "Doc Mittens|Circo di carta", "Tigress|Saldi", "Lynx|Ultimo spettacolo"]),
  ...tgcList("Super Rare", ["Mouse|Presa al volo", "Pantera|Nell’occhio della tigre", "Doc Mittens|In apnea", "Tigress|Fuori catalogo", "Lynx|Prima luce"]),
  ["Braindance", "Nove vite", "La festa nella base"],
  ...tgcList("Special Super Rare", ["Coda|Mouse e Pantera", "Filo|Tigress", "Scintilla|Lynx e Doc Mittens"]),
  ...tgcList("Glitched", ["Ndo’vai|Fuori strada", "Aiken|Scacco", "Reef|Fuori scala", "Mei|In diretta"])];
const TGC_GANG_COMMON = tgcList("Common", ["Ottica strappata|Maelstrom", "Casco da moto|Tyger Claws", "Naso rosso|Bozos", "Sega da macello|Scavvers", "Tenaglie sacre|Inquisitors", "Canini finti|Vampyres", "Bicchiere fluo|Piranhas", "Ciak rotto|Prime Time Players"]);
const TGC_GANG_UNCOMMON = tgcList("Uncommon", ["Teschio cromato|Stemma dei Maelstrom", "Fauci di tigre|Stemma dei Tyger Claws", "Faccia da circo|Stemma dei Bozos", "Ganci e maschera|Stemma degli Scavvers", "Vetrata infranta|Stemma degli Inquisitors", "Maschera e rosa|Stemma dei Vampyres", "Insegna sul tetto|Stemma dei Piranhas", "Segnale di prova|Stemma dei Prime Time Players",
  "Vicolo dei cavi|Maelstrom contro Tyger Claws", "Lungomare abbandonato|Bozos contro Piranhas", "Cimitero delle insegne|Inquisitors contro Vampyres", "Teatro di posa saccheggiato|Prime Time Players contro Scavvers"]);
const TGC_SETS = [
  { name: "Set base", sub: "", chars: [["mouse", "Mouse", "#c6f01a"], ["pantera", "Pantera", "#39c6f0"], ["doc-mittens", "Doc Mittens", "#ff8a3d"], ["tigress", "Tigress", "#ffe600"], ["lynx", "Lynx", "#39ff14"]]
    .map(([dir, name, color]) => ({ dir, name, color, cards: TGC_BASE })).concat({ dir: "demoni", name: "Demoni della NET", color: "#e6eaff", named: true, cards: TGC_DEMONS }, { dir: "sovraccarico", name: "Sovraccarico", color: "#ff9ad5", named: true, cards: TGC_OVERLOAD }, { dir: "glitched", name: "Glitched", color: "#ff00dc", named: true, cards: TGC_GLITCHED }, { dir: "coppie", name: "Carte di coppia", color: "#ffc24a", named: true, cards: [...TGC_DUOS, ["Braindance", "Puma Girls", "La crew al completo"]] }, { dir: "ice", name: "Black ICE", color: "#f0b88a", still: true, cards: TGC_ICE }, { dir: "esotiche", name: "Armi esotiche", color: "#f0b88a", still: true, cards: TGC_EXOTIC }, { dir: "luoghi", name: "Luoghi di Night City", color: "#f0b88a", still: true, luci: true, cards: TGC_PLACES }, { dir: "quartieri", name: "Quartieri di Night City", color: "#f0b88a", still: true, luci: true, cards: TGC_DISTRICTS }, { dir: "common", name: "Oggetti di Night City", color: "#c9cedd", still: true, cards: TGC_COMMON }, { dir: "net", name: "Programmi della NET", color: "#c9cedd", still: true, cards: TGC_NET }) },
  { name: "Variant", sub: "Stili speciali, escono dalle bustine del Set base", chars: [{ dir: "set-2-mouse", name: "Mouse", color: "#c6f01a", cards: [["Super Rare", "Graffiti"], ["Special Super Rare", "Acquerello"], ["Braindance", "Mosaico"]] }] },
  { name: "Guerra tra Gang", sub: "", chars: [{ dir: "gang", name: "Guerra tra Gang", color: "#ff5f8f", named: true, cards: TGC_GANG }, { dir: "gang/uncommon", name: "Stemmi e territori", color: "#f0b88a", still: true, luci: true, cards: TGC_GANG_UNCOMMON }, { dir: "gang/common", name: "Oggetti delle gang", color: "#c9cedd", still: true, cards: TGC_GANG_COMMON }] },
];
// le rarità, dalla più comune alla più rara: [classe CSS, sigla]
const TGC_RARITY = { "Common": ["c"], "Uncommon": ["uc"], "Rare": ["r"], "Rare alternativa": ["ra"], "Super Rare": ["sr", "SR"], "Special Super Rare": ["ssr", "SSR"], "Braindance": ["bd"], "Glitched": ["gl"] };
// elenco piatto di tutte le carte. Il numero (num) conta dentro il pacchetto, in ordine di rarità; a pari rarità vale l'ordine
// qui sopra. Lo stesso numero è stampato sulle carte (carte-art/numera.py lo legge da qui).
const TGC_CARDS = TGC_SETS.flatMap(s => {
  const all = s.chars.flatMap(c => c.cards.map(([rarity, a, b], i) => ({ set: s.name, dir: c.dir, group: c.name, name: c.still || c.named ? a : c.name, color: c.color, rarity, style: c.still || c.named ? b : a, still: !!c.still, luci: !!c.luci, i })));
  const list = Object.keys(TGC_RARITY).flatMap(r => all.filter(c => c.rarity === r));
  const tot = list.filter(c => c.rarity !== "Glitched").length;
  return list.map((c, n) => ({ ...c, id: `${c.dir}/${c.i + 1}`, secret: n >= tot, num: n < tot ? String(n + 1).padStart(String(tot).length, "0") : "", of: tot }));
});
const tgcBadge = r => `<span class="tgc-rar ${TGC_RARITY[r][0]}">${esc(r)}</span>`;
const tgcTags = c => tgcBadge(c.rarity) + (c.set === "Variant" ? ` <span class="tgc-rar vr">Variant</span>` : "");
const TGC_COLORS = { c: "#c9cedd", uc: "#f0b88a", r: "#7fb2ff", ra: "#00f0ff", sr: "#ffc24a", ssr: "#ff9ad5", bd: "#ff2a3d", gl: "#ff00dc" };
const tgcPublic = () => TGC_CARDS.filter(c => !c.secret);   // le carte contate e mostrate a tutti
const tgcNum = c => c.secret ? "n. ???" : `${c.num}/${c.of}`;

// ---------- bustine ----------
// Queste probabilità valgono in modalità locale e per la tabella mostrata ai giocatori. Nel sito pubblicato estrae il
// database: se le cambi, rilancia tools/tgc-sql.js e riesegui supabase/tgc.sql su Supabase (finiscono nella tabella tgc_packs).
// slots: [quante carte, probabilità in %, titolo della tabella]. Somma sempre 100.
const tgcOnly = (...rar) => [[rar, 100]];
const TGC_PACKS = [
  { id: "base", name: "Set base", img: "tgc/bustina.webp", sets: ["Set base", "Variant"],   // le Variant escono con la loro rarità, insieme alle altre carte
    prices: [[1, 25], [10, 225]],   // quante bustine e quanti eb (il box da 10 ne regala una)
    // la Glitched è segreta: nella tabella dei giocatori la sua percentuale risulta dentro le Uncommon
    slots: [[3, tgcOnly("Common")], [1, tgcOnly("Uncommon")],
      [1, [[["Uncommon"], 34.5], [["Rare", "Rare alternativa"], 38], [["Super Rare"], 17], [["Special Super Rare"], 7], [["Braindance"], 3], [["Glitched"], 0.5]], "L'ultima carta può essere"]],
    second: 15,   // % di bustine in cui una carta del primo gruppo lascia il posto a una in più dell'ultimo
    // Glitched Pack (segreto): % di bustine speciali, e cosa contengono. Finché non c'è nessuna Glitched non esce
    god: 1, godSlots: [[4, [[["Special Super Rare"], 60], [["Braindance"], 40]]], [1, tgcOnly("Glitched")]] },
  { id: "gang", name: "Guerra tra Gang", img: "tgc/gang/bustina.webp", sets: ["Guerra tra Gang"],
    prices: [[1, 50], [10, 450]],
    slots: [[3, [[["Common"], 53], [["Uncommon"], 31.4], [["Rare"], 9], [["Rare alternativa"], 3.5], [["Super Rare"], 2], [["Special Super Rare"], 0.8], [["Braindance"], 0.2], [["Glitched"], 0.1]], "Ognuna delle prime tre carte"],
      [1, [[["Uncommon"], 68.4], [["Rare"], 18], [["Rare alternativa"], 7], [["Super Rare"], 4.4], [["Special Super Rare"], 1.6], [["Braindance"], 0.4], [["Glitched"], 0.2]], "La quarta, sempre da Uncommon in su"]],
    second: 0,
    god: 1, godSlots: [[3, [[["Rare"], 15], [["Rare alternativa"], 20], [["Super Rare"], 30], [["Special Super Rare"], 25], [["Braindance"], 10]]], [1, tgcOnly("Glitched")]] },
];
const tgcPackOf = id => TGC_PACKS.find(p => p.id === id) || TGC_PACKS[0];
const tgcSize = pk => pk.slots.reduce((n, s) => n + s[0], 0);
const tgcPick = t => { let x = Math.random() * 100; return (t.find(([, p]) => (x -= p) < 0) || t[0])[0]; };
// una bustina: { cards: [id…], god }, dalla carta meno rara alla più rara. Le stesse regole sono nel database (tgc_open)
function tgcDraw(id) {
  const pk = tgcPackOf(id), out = [], free = rar => TGC_CARDS.filter(c => pk.sets.includes(c.set) && rar.includes(c.rarity) && !out.includes(c.id));
  // rarità finita (la Braindance di un set piccolo può essere una sola): al suo posto una Uncommon, o una Special Super Rare nel Glitched Pack
  const take = (rar, alt) => { const l = free(rar).length ? free(rar) : free(alt); out.push(l[Math.floor(Math.random() * l.length)].id); };
  const god = free(["Glitched"]).length > 0 && Math.random() * 100 < pk.god, two = !god && Math.random() * 100 < pk.second, slots = god ? pk.godSlots : pk.slots;
  slots.forEach(([n, odds], i) => { if (two) n += i === slots.length - 1 ? 1 : i ? 0 : -1; while (n-- > 0) take(tgcPick(odds), [god ? "Special Super Rare" : "Uncommon"]); });
  const rank = id => Object.keys(TGC_RARITY).indexOf(tgcById(id).rarity);
  return { cards: out.sort((a, b) => rank(a) - rank(b)), god };
}

// ---------- dati: bustine e collezioni ----------
const tgcData = { rows: [], gms: [], error: "", old: false, board: null };   // old: sul database manca ancora il nuovo tgc.sql, c'è solo la bustina del Set base
const tgcUi = { filter: "all", q: "", who: "", rar: "all", gq: "", payer: "", pack: "", set: "all", tWith: "", tWant: "", tGive: "" };
const tgcById = id => TGC_CARDS.find(c => c.id === id);
const tgcRow = email => tgcData.rows.find(r => r.email === email) || { email, packs: 0, stock: {}, opened: 0, cards: {}, last: [] };
// bustine da aprire: quelle del Set base sono in packs, le altre in stock { tipo: quante }
const tgcStock = (row, id) => id === "base" ? row.packs : +(row.stock || {})[id] || 0;
const tgcKinds = () => tgcData.old ? TGC_PACKS.slice(0, 1) : TGC_PACKS;
const tgcAll = row => tgcKinds().reduce((n, p) => n + tgcStock(row, p.id), 0);
// la bustina scelta nella pagina; senza scelta, la prima che si può aprire
const tgcKind = row => tgcKinds().find(p => p.id === tgcUi.pack) || tgcKinds().find(p => tgcStock(row, p.id)) || TGC_PACKS[0];
const tgcMine = () => tgcRow(Store.tgcUser());
const tgcOwned = row => tgcPublic().filter(c => row.cards[c.id]).length;
async function tgcLoad() {
  try {
    tgcData.rows = await Store.tgcRows(); tgcData.old = !!tgcData.rows.old; tgcData.error = "";
    tgcData.board = Store.tgcUser() ? await Store.tgcBoard(id => (tgcById(id) || { secret: true }).secret) : null;
    tgcData.gms = isGm() && Store.mode === "cloud" ? (await Store.listGms()).map(g => norm(g.email)) : [];
  } catch (e) { tgcData.rows = []; tgcData.board = null; tgcData.error = /PGRST205|42P01/.test(e.code || "") ? "setup" : String(e.message || e); console.warn("tgc", e); }
}
const tgcOnPage = () => /^#\/tgc/.test(location.hash);
// qualcuno ha aperto o ricevuto qualcosa: sul canale (pubblico) viaggia solo l'avviso, i dati li dà il database
async function tgcLive() {
  if (!Store.tgcUser()) return;
  const before = tgcAll(tgcMine()), had = tgcData.board, cards = tgcMine().cards; await tgcLoad();
  const n = tgcAll(tgcMine()) - before;
  if (n > 0) toast(n === 1 ? "Hai ricevuto una bustina TGC!" : `Hai ricevuto ${n} bustine TGC!`, "ok");
  if (had && tgcData.board) {
    const now = tgcData.board.trades;
    if (now.some(t => !t.mine && !had.trades.some(h => h.id === t.id))) toast("Hai ricevuto una proposta di scambio TGC!", "ok");
    had.trades.filter(h => h.mine && !now.some(t => t.id === h.id)).forEach(h => {
      const ok = (tgcMine().cards[h.want] || 0) > (cards[h.want] || 0);
      toast(ok ? `Scambio accettato: ora hai «${tgcById(h.want).name}»` : "Una tua proposta di scambio è stata rifiutata", ok ? "ok" : "err");
    });
  }
  if (tgcOnPage() && !tgcPull && !tgcView) tgcRefresh();
}
// ridisegna la pagina senza perdere il campo di ricerca in uso
function tgcRefresh() {
  const a = document.activeElement, id = a && a.id && /^tgc-/.test(a.id) ? a.id : "", pos = id && a.selectionStart;
  const tops = [...document.querySelectorAll(".tgc-picks")].map(x => x.scrollTop);
  route();
  document.querySelectorAll(".tgc-picks").forEach((x, i) => { x.scrollTop = tops[i] || 0; });
  const n = id && document.getElementById(id);
  if (n) { n.focus({ preventScroll: true }); if (pos != null && n.setSelectionRange) n.setSelectionRange(pos, pos); }
}

// ---------- pagina ----------
// o: qty (copie possedute), badge, fresh (nuova), note (riga in più), edit (pulsanti del GM), off (non posseduta), d (ritardo)
function tgcTile(c, o = {}) {
  return `<div class="tgc-cell${o.off ? " off" : ""}"${o.d == null ? "" : ` style="--d:${o.d}ms"`}><button type="button" class="tgc-card${c.still ? " still" : ""}" data-action="tgc-open" data-i="${TGC_CARDS.indexOf(c)}" aria-label="${esc(`${c.name}, ${c.style}, ${c.rarity}${c.secret ? "" : `, numero ${c.num} di ${c.of}`}${o.qty > 1 ? `, ${o.qty} copie` : ""}${o.fresh ? ", nuova" : ""}`)}">
    <span class="tgc-pic"><img src="tgc/${esc(c.dir)}/mini-${c.i + 1}.webp" alt="" width="608" height="726" loading="lazy" decoding="async">${o.qty > 1 ? `<span class="tgc-qty">×${o.qty}</span>` : ""}${o.fresh ? `<span class="tgc-new">NUOVA</span>` : ""}</span>
    <span class="tgc-cap">${c.secret ? "" : `<span class="tgc-num">${c.num}</span>`}<b>${esc(c.name)}</b><small>${esc(c.style)}</small>${o.badge ? tgcTags(c) : ""}${o.note ? `<small class="tgc-note">${esc(o.note)}</small>` : ""}</span></button>${o.edit || ""}</div>`;
}
// carta non ancora ottenuta: si vede solo il retro, senza nome né immagine (nemmeno nel codice della pagina)
const tgcBack = c => `<div class="tgc-cell"><div class="tgc-card still no" role="img" aria-label="Carta ${c.num}, ${esc(c.rarity)}: non ancora ottenuta"><span class="tgc-pic"><img src="tgc/retro.webp" alt="" width="600" height="840" loading="lazy" decoding="async"></span>
    <span class="tgc-cap"><span class="tgc-num">${c.num}</span><b>???</b></span></div></div>`;

// tutte le carte divise per pacchetto e rarità: keep(c) le filtra, tile(c) le disegna, count(lista) scrive il conteggio
function tgcSections(keep, tile, count) {
  return TGC_SETS.map((s, si) => {
    const all = TGC_CARDS.filter(c => c.set === s.name), list = all.filter(keep); if (!list.length) return "";
    const row = l => `<div class="tgc-row">${l.map(tile).join("")}</div>`, rar = Object.keys(TGC_RARITY).filter(r => list.some(c => c.rarity === r));
    const id = r => `tgc-${si}-${TGC_RARITY[r][0]}`, of = r => r === "Glitched" ? list.filter(c => c.secret).length : count(all.filter(c => c.rarity === r));
    return `<section class="tgc-set">
      <div class="section-title"><h2>${esc(s.name)} <span class="hint">${s.sub ? `${esc(s.sub)} · ` : ""}${count(all.filter(c => !c.secret))}</span></h2></div>
      ${rar.length > 1 && list.length > 12 ? `<div class="tgc-jump">${rar.map(r => `<button type="button" class="tgc-rar ${TGC_RARITY[r][0]}" data-action="tgc-jump" data-id="${id(r)}">${esc(r)} <b>${of(r)}</b></button>`).join("")}</div>` : ""}
      ${rar.map(r => {
        const l = list.filter(c => c.rarity === r), gr = [...new Set(l.filter(c => c.still).map(c => c.group))], sigla = TGC_RARITY[r][1];
        return `<div class="tgc-char tgc-rar ${TGC_RARITY[r][0]}" id="${id(r)}"><h3>${esc(r)}${sigla ? ` (${sigla})` : ""} <small>${of(r)}</small></h3>
        ${gr.length ? gr.map(g => `<h4>${esc(g)}</h4>${row(l.filter(c => c.group === g))}`).join("") : row(l)}</div>`;
      }).join("")}
    </section>`;
  }).join("");
}
const tgcMatch = (c, q) => !q || [c.name, c.style, c.group, c.num, c.rarity].some(v => norm(v).includes(norm(q)));
const tgcInSet = c => tgcUi.set === "all" || c.set === tgcUi.set;
const tgcSetChips = () => tgcFilters("set", tgcUi.set, [["all", "Tutti i set"], ...TGC_SETS.map(s => [s.name, s.name])]);
const tgcFilters = (key, cur, list) => `<div class="chips">${list.map(([v, l, n]) => `<button type="button" class="chip ${cur === v ? "active" : ""}" aria-pressed="${cur === v}" data-action="tgc-filter" data-k="${key}" data-v="${esc(v)}">${esc(l)}${n == null ? "" : `<span class="count">${n}</span>`}</button>`).join("")}</div>`;

function viewTgc(arg) {
  const tab = arg === "sbusta" ? "sbusta" : arg === "scambi" && tgcData.board ? "scambi" : arg === "gm" && isGm() ? "gm" : "", me = tgcMine();
  const tabs = [["", "La mia collezione"], ["sbusta", `Sbusta${tgcAll(me) ? ` (${tgcAll(me)})` : ""}`], ...(tgcData.board ? [["scambi", `Scambi${tgcIn().length ? ` (${tgcIn().length})` : ""}`]] : []), ...(isGm() ? [["gm", "🔒 Database carte"]] : [])];
  const intro = { "": "Le carte che hai ottenuto. Quelle che ti mancano restano coperte finché non le trovi.", sbusta: "Strappa la bustina e scopri le carte una alla volta.", scambi: "Un doppione per un doppione, con gli altri giocatori. A ognuno resta sempre almeno una copia.", gm: "Tutte le carte, chi le ha e le bustine dei giocatori. Attenzione: qui vedi anche quelle che non hai trovato." }[tab];
  const head = `<div class="page-head">
      <div><div class="kicker">// TRADING_CARD_FEED</div><h1>Cyberpunk TGC</h1><p>${intro}</p></div>
      ${Store.tgcUser() && !tgcData.error && tab !== "gm" ? `<div class="tgc-count"><b>${tgcOwned(me)}</b> / ${tgcPublic().length} carte</div>` : ""}
    </div>`;
  if (!Store.tgcUser()) return head + `<div class="empty"><div class="big">// ACCESSO RICHIESTO</div>Ogni account ha la sua collezione: accedi per vedere le tue carte e aprire le bustine.<br><button type="button" class="btn" data-action="settings">Accedi</button></div>`;
  if (tgcData.error) return head + (tgcData.error === "setup"
    ? `<div class="gm-warn">⚠ ${isGm() ? "Le bustine non sono ancora attive: esegui <b>supabase/tgc.sql</b> nell'editor SQL di Supabase, poi ricarica la pagina." : "Le bustine non sono ancora attive: manca un passaggio del GM."}</div>`
    : `<div class="gm-warn">⚠ Non riesco a leggere le carte: ${esc(tgcData.error)}</div>`);
  return `${head}<nav class="chips tgc-tabs" aria-label="Sezioni TGC">${tabs.map(([id, l]) => `<a class="chip ${tab === id ? "active" : ""}" ${tab === id ? `aria-current="page"` : ""} href="#/tgc${id ? "/" + id : ""}">${esc(l)}</a>`).join("")}</nav>
    ${tab === "sbusta" ? tgcPackView(me) : tab === "scambi" ? tgcTradeView(me) : tab === "gm" ? tgcGmView() : tgcMyView(me)}`;
}
function tgcMyView(me) {
  const f = tgcUi.filter, own = tgcOwned(me), dup = TGC_CARDS.filter(c => me.cards[c.id] > 1).length, tot = tgcPublic().length;
  const keep = c => {
    const n = me.cards[c.id] || 0, ok = f === "own" ? n > 0 : f === "dup" ? n > 1 : f === "no" ? !n : true;
    return ok && tgcInSet(c) && (n > 0 || !c.secret) && (!tgcUi.q || (n > 0 && tgcMatch(c, tgcUi.q)));   // la ricerca non tradisce le carte coperte
  };
  const body = tgcSections(keep, c => me.cards[c.id] ? tgcTile(c, { qty: me.cards[c.id] }) : tgcBack(c), l => `${l.filter(c => me.cards[c.id]).length}/${l.length}`);
  return `<div class="toolbar tgc-tools">${tgcSetChips()}${tgcFilters("filter", f, [["all", "Tutte", tot], ["own", "Ottenute", own], ["dup", "Doppioni", dup], ["no", "Mancanti", tot - own]])}
      <input class="search" id="tgc-q" type="search" placeholder="> cerca fra le tue carte…" aria-label="Cerca fra le tue carte" value="${esc(tgcUi.q)}"></div>
    ${body || `<div class="empty"><div class="big">// NESSUNA CARTA</div>${own ? "Nessuna carta corrisponde." : `La tua collezione è ancora vuota.<br><a class="btn" href="#/tgc/sbusta">Vai alle bustine</a>`}</div>`}`;
}
// chi può pagare: il giocatore solo con i suoi PG (campo «Giocatore» della scheda); il GM compra per qualsiasi PG, con i suoi per primi
function tgcPayers() {
  const pcs = state.entries.filter(e => e.kind === "pg"), mine = e => ownerOf(e) === norm(Store.tgcUser());
  return isGm() ? [...pcs.filter(mine), ...pcs.filter(e => !mine(e))] : pcs.filter(mine);
}
const tgcPayer = () => { const l = tgcPayers(); return l.find(e => e.id === tgcUi.payer) || l[0] || null; };
// le bustine vanno all'account del giocatore del PG; se la scheda non ne ha uno, a chi compra (solo il GM può)
const tgcFor = e => { const o = ownerOf(e); return o && o !== norm(Store.tgcUser()) ? o.split("@")[0] : ""; };
function tgcShop(pk) {
  const l = tgcPayers(), who = tgcPayer();
  if (!who) return `<div class="tgc-shop"><h3>Compra bustine · ${esc(pk.name)}</h3><p class="hint">Per comprarle serve un personaggio collegato al tuo account: chiedi al GM di compilare il campo «Giocatore» della scheda.</p></div>`;
  const money = moneyOf(who), to = tgcFor(who);
  return `<div class="tgc-shop"><h3>Compra bustine · ${esc(pk.name)}</h3>
      <div class="tgc-payer">${l.length > 1 ? `<label for="tgc-payer">Paga</label><select id="tgc-payer">${l.map(e => `<option value="${esc(e.id)}" ${e === who ? "selected" : ""}>${esc(titleOf(e))}</option>`).join("")}</select>` : `<span>Paga <b>${esc(titleOf(who))}</b></span>`}<b class="eb">${fmtEb(money)}</b></div>
      ${isGm() ? `<p class="hint">Le bustine vanno ${to ? `a <b>${esc(to)}</b>, il giocatore di ${esc(titleOf(who))}` : "al tuo account"}.</p>` : ""}
      <div class="tgc-buy">${pk.prices.map(([n, eb]) => `<button type="button" class="btn ghost" data-action="tgc-buy" data-pack="${pk.id}" data-n="${n}" ${money < eb ? "disabled" : ""}><span>${n === 1 ? "1 bustina" : `Box da ${n}`}</span><b>${fmtEb(eb)}</b></button>`).join("")}</div>
      ${money < pk.prices[0][1] ? `<p class="hint">${esc(titleOf(who))} non ha abbastanza eddies.</p>` : ""}</div>`;
}
const tgcArg = id => id === "base" ? {} : { p_pack: id };   // senza tipo vale Set base: funziona anche con il tgc.sql di prima
let tgcBuying = false;
async function tgcBuy(n, kind) {
  const pk = tgcPackOf(kind), who = tgcPayer(), price = (pk.prices.find(p => p[0] === n) || [])[1];
  if (tgcBuying || !who || !price) return;
  tgcBuying = true;
  try {
    if (n > 1 && !(await askConfirm(`${titleOf(who)} paga ${fmtEb(price)} per un box da ${n} bustine «${pk.name}»${tgcFor(who) ? `, che vanno a ${tgcFor(who)}` : ""}. Le bustine non si possono restituire.`, "Compra il box"))) return;
    await Store.tgcCall("tgc_buy", { p_entry: who.id, p_packs: n, ...tgcArg(pk.id) }, { price, name: (n === 1 ? "Bustina TGC" : "Box di bustine TGC") + (pk.id === "base" ? "" : ` · ${pk.name}`) });
    const saved = await Store.get("entries", who.id);   // i soldi li ha scalati il database: rileggo la scheda
    if (saved) { upsert(state.entries, saved); liveSend("entries", saved); refreshParty(); }
    Store.send({ t: "tgc" });
    toast(`${n === 1 ? "Bustina comprata" : `${n} bustine comprate`}: ${pk.name}${tgcFor(who) ? ` per ${tgcFor(who)}` : ""} (−${fmtEb(price)})`, "ok");
    await tgcLoad(); if (tgcOnPage()) tgcRefresh();
  } catch (e) { fail(e); }
  finally { tgcBuying = false; }
}
// le probabilità mostrate ai giocatori: la quota della Glitched, segreta, sta dentro le Uncommon
function tgcOdds(pk) {
  const line = (r, v) => `<li>${tgcBadge(r)}<b>${v}</b></li>`, fixed = pk.slots.filter(s => !s[2]), pct = x => (Math.round(x * 10) / 10).toLocaleString("it-IT") + "%";
  return `<div class="tgc-odds"><h3>Cosa c'è dentro</h3>${fixed.length ? `<ul>${fixed.map(([n, t]) => line(t[0][0][0], n === 1 ? "1 carta" : `${n} carte`)).join("")}</ul>` : ""}
    ${pk.slots.filter(s => s[2]).map(([, t, h]) => { const gl = (t.find(([r]) => r[0] === "Glitched") || [0, 0])[1]; return `<h4>${h}</h4><ul>${t.filter(([r]) => r[0] !== "Glitched").map(([r, p]) => line(r[0], pct(p + (r[0] === "Uncommon" ? gl : 0)))).join("")}</ul>`; }).join("")}
    ${pk.second ? `<h4>${pk.second}% delle bustine: una Common diventa una seconda carta così</h4>` : ""}</div>`;
}
function tgcPackView(me) {
  const pk = tgcKind(me), n = tgcStock(me, pk.id), kinds = tgcKinds();
  return `${tgcData.old && isGm() ? `<div class="gm-warn">⚠ Le bustine «Guerra tra Gang» non sono ancora attive: esegui il nuovo <b>supabase/tgc.sql</b> nell'editor SQL di Supabase, poi ricarica la pagina.</div>` : ""}
    ${kinds.length > 1 ? `<div class="tgc-kinds" role="group" aria-label="Tipo di bustina">${kinds.map(p => `<button type="button" class="tgc-kind ${p === pk ? "on" : ""}" aria-pressed="${p === pk}" data-action="tgc-filter" data-k="pack" data-v="${p.id}"><img src="${p.img}" alt="" width="780" height="1300"><span><b>${esc(p.name)}</b><small>${tgcSize(p)} carte · ${fmtEb(p.prices[0][1])}</small><small class="n">${tgcStock(me, p.id)} da aprire</small></span></button>`).join("")}</div>` : ""}
    <div class="tgc-open">
      <button type="button" class="tgc-pack${n ? "" : " empty-pack"}" data-action="tgc-pack" data-pack="${pk.id}" ${n ? "" : "disabled"} aria-label="Apri una bustina ${esc(pk.name)}"><img src="${pk.img}" alt="Bustina Cyberpunk TGC, ${esc(pk.name)}" width="780" height="1300"></button>
      <div class="tgc-open-side">
        <div class="tgc-packs"><b>${n}</b> ${n === 1 ? "bustina da aprire" : "bustine da aprire"}</div>
        ${n ? `<button type="button" class="btn yellow" data-action="tgc-pack" data-pack="${pk.id}">Sbusta</button>` : ""}
        ${tgcShop(pk)}
        ${tgcOdds(pk)}
        <p class="hint">Bustine aperte finora, di ogni tipo: ${me.opened}</p>
      </div></div>
    ${me.last.length ? `<div class="section-title"><h2>Ultime bustine</h2></div>${me.last.map(l => `<div class="tgc-set tgc-last"><h4>${fmtStamp(l.at)} · ${esc(tgcPackOf(l.pack).name)}${l.god ? ` <span class="tgc-rar gl">Glitched Pack</span>` : ""}</h4><div class="tgc-row">${l.cards.map(tgcById).filter(c => c && me.cards[c.id]).map(c => tgcTile(c, { badge: true, fresh: (l.fresh || []).includes(c.id) })).join("")}</div></div>`).join("")}` : ""}`;
}

// ---------- database carte (GM) ----------
// account conosciuti: chi ha un PG, i GM e chi ha già una riga
function tgcPeople() {
  const m = new Map();
  state.entries.filter(e => e.kind === "pg" && ownerOf(e)).forEach(e => { if (!m.has(ownerOf(e))) m.set(ownerOf(e), titleOf(e)); });
  if (Store.mode === "local") m.set("giocatore@locale", "Giocatore di prova");
  const pg = [...m.keys()];
  if (Store.mode === "local") m.set("gm@locale", "GM");
  [...tgcData.gms, ...tgcData.rows.map(r => r.email)].forEach(x => { if (!m.has(x)) m.set(x, x.split("@")[0]); });
  return [...m].map(([email, name]) => ({ email, name, gm: tgcData.gms.includes(email) || email === "gm@locale", pg: pg.includes(email) })).sort((a, b) => a.name.localeCompare(b.name, "it"));
}
function tgcGmView() {
  const people = tgcPeople(), who = people.find(p => p.email === tgcUi.who), row = who && tgcRow(who.email), rows = people.map(p => [p.name, tgcRow(p.email).cards]);
  const note = c => rows.filter(([, k]) => k[c.id]).map(([n, k]) => n + (k[c.id] > 1 ? ` ×${k[c.id]}` : "")).join(", ") || "nessuno";
  const btn = (c, n) => `<button type="button" class="icon-btn" data-action="tgc-give" data-card="${esc(c.id)}" data-n="${n}" ${n < 0 && !row.cards[c.id] ? "disabled" : ""} aria-label="${n < 0 ? "Togli" : "Dai"} una copia di ${esc(c.name)}${c.secret ? "" : " " + c.num}">${n < 0 ? "−" : "+"}</button>`;
  const edit = c => `<div class="tgc-edit">${btn(c, -1)}<b>${row.cards[c.id] || 0}</b>${btn(c, 1)}</div>`;
  const keep = c => tgcInSet(c) && (tgcUi.rar === "all" || c.rarity === tgcUi.rar) && tgcMatch(c, tgcUi.gq);
  const person = p => {
    const r = tgcRow(p.email), on = who === p;
    return `<div class="tgc-person ${on ? "on" : ""}">
      <div class="tgc-who"><b>${esc(p.name)}</b>${p.gm ? ` <span class="badge gm">GM</span>` : ""}<small>${esc(p.email)}</small></div>
      <div class="tgc-pn"><b>${tgcAll(r)}</b> ${tgcAll(r) === 1 ? "bustina" : "bustine"}<small>${r.opened} aperte · ${tgcOwned(r)}/${tgcPublic().length} carte</small></div>
      <div class="row-btns">${tgcKinds().map(k => { const have = tgcStock(r, k.id); return `<span class="tgc-give"><small>${esc(k.name)} <b>${have}</b></small>${[-1, 1, 5].map(n => `<button type="button" class="btn ghost small ${n > 0 ? "yellow" : ""}" data-action="tgc-grant" data-email="${esc(p.email)}" data-pack="${k.id}" data-n="${n}" ${n < 0 && !have ? "disabled" : ""} aria-label="${n < 0 ? "Togli 1 bustina" : `Dai ${n} ${n === 1 ? "bustina" : "bustine"}`} ${esc(k.name)} a ${esc(p.name)}">${n < 0 ? "−1" : "+" + n}</button>`).join("")}</span>`; }).join("")}
      <button type="button" class="btn ghost small cyan" data-action="tgc-filter" data-k="who" data-v="${on ? "" : esc(p.email)}">${on ? "Chiudi" : "Collezione"}</button></div></div>`;
  };
  return `<div class="section-title"><h2>Giocatori e bustine</h2><span class="en-actions">${tgcKinds().map(k => `<button type="button" class="btn small yellow" data-action="tgc-grant" data-email="*" data-pack="${k.id}" data-n="1">+1 a tutti · ${esc(k.name)}</button>`).join("")}</span></div>
    <div class="tgc-people">${people.map(person).join("") || `<p class="hint">Nessun account: collega i PG ai giocatori dal campo «Giocatore» della scheda.</p>`}</div>
    <div class="section-title"><h2>${who ? `Collezione di ${esc(who.name)}` : "Tutte le carte"} <span class="hint">${who ? "con − e + togli o dai una copia" : "sotto ogni carta c'è chi la possiede"}</span></h2></div>
    <div class="toolbar tgc-tools">${tgcSetChips()}${tgcFilters("rar", tgcUi.rar, [["all", "Tutte"], ...Object.keys(TGC_RARITY).map(r => [r, r])])}
      <input class="search" id="tgc-gq" type="search" placeholder="> cerca nome, numero, gruppo…" aria-label="Cerca nel database carte" value="${esc(tgcUi.gq)}"></div>
    ${tgcSections(keep, c => who ? tgcTile(c, { qty: row.cards[c.id], edit: edit(c), off: !row.cards[c.id] }) : tgcTile(c, { note: note(c) }), l => who ? `${l.filter(c => row.cards[c.id]).length}/${l.length}` : `${l.length} carte`) || `<div class="empty">Nessuna carta corrisponde.</div>`}`;
}
function bindTgc() {
  const pay = document.getElementById("tgc-payer"); if (pay) pay.addEventListener("change", () => { tgcUi.payer = pay.value; tgcRefresh(); });
  [["tgc-q", "q"], ["tgc-gq", "gq"]].forEach(([id, k]) => { const i = document.getElementById(id); if (i) i.addEventListener("input", () => { tgcUi[k] = i.value; tgcRefresh(); }); });
}
async function tgcSaveGm(el, calls) {
  if (!isGm() || el.disabled) return;
  el.disabled = true;
  try { for (const [fn, args] of calls) await Store.tgcCall(fn, args); Store.send({ t: "tgc" }); }
  catch (e) { fail(e); }
  await tgcLoad(); if (tgcOnPage()) tgcRefresh();
}
function tgcGrant(el) {
  const n = +el.dataset.n, to = el.dataset.email === "*" ? tgcPeople().filter(p => p.pg && !p.gm).map(p => p.email) : [el.dataset.email];
  if (!to.length) { toast("Nessun giocatore collegato a un PG", "err"); return; }
  return tgcSaveGm(el, to.map(p_email => ["tgc_grant", { p_email, p_packs: n, ...tgcArg(el.dataset.pack) }]));
}
const tgcGive = el => tgcSaveGm(el, [["tgc_give", { p_email: tgcUi.who, p_card: el.dataset.card, p_delta: +el.dataset.n }]]);

// ---------- scambi ----------
// Un doppione per un doppione, qualsiasi rarità. Gli altri giocatori arrivano dal database come id di un loro PG, mai come email.
const tgcIn = () => tgcData.board ? tgcData.board.trades.filter(t => !t.mine && t.ok) : [];
const tgcPgName = id => { const e = state.entries.find(x => x.id === id); return e ? titleOf(e) : "Un altro giocatore"; };
const tgcMini = (c, tag = "") => `<span class="tgc-pic"><img src="tgc/${esc(c.dir)}/mini-${c.i + 1}.webp" alt="" width="608" height="726" loading="lazy" decoding="async">${tag}</span><span class="tgc-cap"><b>${esc(c.name)}</b><small>${esc(c.style)}</small>${tgcBadge(c.rarity)}</span>`;
// i doppioni fra cui scegliere in due gruppi: prima le carte che mancano a chi le riceve, sotto quelle che ha già. Dentro ogni gruppo, dal più raro
function tgcPickList(key, cards, missing, tag, titles) {
  const rank = c => Object.keys(TGC_RARITY).indexOf(c.rarity), l = cards.map(tgcById).filter(c => c && tgcInSet(c)).sort((a, b) => rank(b) - rank(a));
  const tile = c => { const on = tgcUi[key] === c.id; return `<button type="button" class="tgc-pick ${on ? "on" : ""}" aria-pressed="${on}" data-action="tgc-filter" data-k="${key}" data-v="${on ? "" : esc(c.id)}">${tgcMini(c, missing(c) ? `<span class="tgc-new">${tag}</span>` : "")}</button>`; };
  const group = (title, g, cls) => g.length ? `<h4 class="${cls}">${title} <small>${g.length}</small></h4>${g.map(tile).join("")}` : "";
  return l.length ? `<div class="tgc-picks">${group(titles[0], l.filter(missing), "miss")}${group(titles[1], l.filter(c => !missing(c)), "")}</div>`
    : `<p class="hint">Nessun doppione${tgcUi.set === "all" ? "" : " in questo set"}.</p>`;
}
function tgcTradeView(me) {
  const b = tgcData.board, others = b.players.filter(p => p.dupes.length), who = others.find(p => p.pg === tgcUi.tWith) || others[0];
  const my = TGC_CARDS.filter(c => !c.secret && me.cards[c.id] > 1).map(c => c.id);
  const trade = t => {
    const give = tgcById(t.mine ? t.give : t.want), get = tgcById(t.mine ? t.want : t.give); if (!give || !get) return "";
    const btn = (ok, l, cls) => `<button type="button" class="btn small ${cls}" data-action="tgc-answer" data-id="${esc(t.id)}" data-ok="${ok}">${l}</button>`;
    return `<div class="tgc-trade ${t.ok ? "" : "ko"}"><h3>${t.mine ? "A" : "Da"} ${esc(tgcPgName(t.pg))} <small>${fmtStamp(t.at)}</small></h3>
      <div class="tgc-swap"><div><h4>Dai</h4>${tgcMini(give)}</div><span class="ar" aria-hidden="true">⇄</span><div><h4>Ricevi</h4>${tgcMini(get, me.cards[get.id] ? "" : `<span class="tgc-new">TI MANCA</span>`)}</div></div>
      ${t.ok ? "" : `<p class="hint">Una delle due carte non è più un doppione: lo scambio non si può fare.</p>`}
      <div class="row-btns">${t.mine ? btn(0, "Annulla la proposta", "ghost") : (t.ok ? btn(1, "Accetta", "yellow") : "") + btn(0, "Rifiuta", "ghost")}</div></div>`;
  };
  const list = (title, l, none) => l.length || none ? `<div class="section-title"><h2>${title} <span class="hint">${l.length || ""}</span></h2></div>${l.length ? `<div class="tgc-trades">${l.map(trade).join("")}</div>` : `<p class="hint">${none}</p>`}` : "";
  const { want, give } = tgcDeal(), nome = who && esc(tgcPgName(who.pg));
  return `${list("Proposte ricevute", b.trades.filter(t => !t.mine), "Nessuna proposta da valutare.")}${list("Proposte inviate", b.trades.filter(t => t.mine), "")}
    <div class="section-title"><h2>Proponi uno scambio</h2></div>
    ${!my.length ? `<p class="hint">Non hai doppioni da scambiare: serve una carta in almeno due copie.</p>` : !who ? `<p class="hint">Per ora nessun altro giocatore ha doppioni.</p>` : `
    <div class="toolbar tgc-tools">${tgcFilters("tWith", who.pg, others.map(p => [p.pg, tgcPgName(p.pg), p.dupes.length]))}${tgcSetChips()}</div>
    <h3 class="tgc-step">1 · Cosa vuoi da ${nome}</h3>${tgcPickList("tWant", who.dupes, c => !me.cards[c.id], "TI MANCA", ["Ti mancano", "Le hai già"])}
    <h3 class="tgc-step">2 · Cosa dai in cambio</h3>${tgcPickList("tGive", my, c => who.miss.includes(c.id), "NON CE L'HA", [`Mancano a ${nome}`, `${nome} le ha già`])}
    <div class="tgc-deal${want || give ? " on" : ""}"><span>${give ? `Dai <b>${esc(give.name)}</b> (${esc(give.rarity)})` : "Scegli la carta da dare"} · ${want ? `ricevi <b>${esc(want.name)}</b> (${esc(want.rarity)})` : "scegli la carta da ricevere"}</span>
      <button type="button" class="btn yellow" data-action="tgc-propose" ${give && want && give !== want ? "" : "disabled"}>Proponi a ${nome}</button></div>`}`;
}
// la coppia scelta, solo se è ancora scambiabile
function tgcDeal() {
  const others = tgcData.board.players.filter(p => p.dupes.length), who = others.find(p => p.pg === tgcUi.tWith) || others[0];
  return { who, want: who && who.dupes.includes(tgcUi.tWant) ? tgcById(tgcUi.tWant) : null, give: tgcMine().cards[tgcUi.tGive] > 1 ? tgcById(tgcUi.tGive) : null };
}
async function tgcTradeCall(el, fn, args, msg) {
  el.disabled = true;
  try { await Store.tgcCall(fn, args); Store.send({ t: "tgc" }); toast(msg, "ok"); tgcUi.tWant = tgcUi.tGive = ""; }
  catch (e) { fail(e); }
  await tgcLoad(); if (tgcOnPage()) tgcRefresh();
}
function tgcPropose(el) {
  const { who, want, give } = tgcDeal(); if (!who || !want || !give || el.disabled) return;
  return tgcTradeCall(el, "tgc_propose", { p_entry: who.pg, p_give: give.id, p_want: want.id }, `Proposta inviata a ${tgcPgName(who.pg)}`);
}
async function tgcAnswer(el) {
  const t = tgcData.board.trades.find(x => x.id === el.dataset.id), ok = el.dataset.ok === "1"; if (!t || el.disabled) return;
  if (ok) { const g = tgcById(t.want), r = tgcById(t.give); if (!await askConfirm(`Dai una copia di «${g.name}» (${g.rarity}) e ricevi «${r.name}» (${r.rarity})?`, "Scambia")) return; }
  return tgcTradeCall(el, "tgc_answer", { p_trade: t.id, p_ok: ok }, ok ? `Scambio fatto: hai ricevuto «${tgcById(t.give).name}»` : t.mine ? "Proposta annullata" : "Proposta rifiutata");
}

// ---------- sbustamento ----------
// Le carte sono già nella collezione quando la bustina si apre: chiudendo a metà non si perde niente.
let tgcPull = null;   // { el, cards, fresh, packs, n, busy, done, ready }
let tgcDrawing = false;
async function tgcPackOpen(btn) {
  if (tgcDrawing) return;
  tgcDrawing = true;
  try {
    const pk = tgcPackOf(btn.dataset.pack), r = await Store.tgcCall("tgc_open", tgcArg(pk.id), () => tgcDraw(pk.id));
    await tgcLoad(); Store.send({ t: "tgc" });
    tgcPullStart(r, pk);
  } catch (e) { fail(e); await tgcLoad(); if (tgcOnPage()) tgcRefresh(); }
  finally { tgcDrawing = false; }
}
const tgcCalm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const tgcWait = ms => new Promise(r => setTimeout(r, ms));
function tgcPullStart(r, pk) {
  if (tgcPull) tgcPullEnd(true);
  const el = document.createElement("dialog"), img = `<img src="${pk.img}" alt="">`;
  el.className = "tgc-view tgp"; el.setAttribute("aria-label", "Apertura della bustina");
  el.innerHTML = `<button type="button" class="tgp-stage" aria-label="Strappa la bustina"><span class="tgp-pack"><span class="top">${img}</span><span class="rest">${img}</span><span class="luce"></span></span></button>
    <div class="tgc-bar"><div class="tgp-dots" aria-hidden="true">${r.cards.map(() => "<i></i>").join("")}</div><div class="tgc-info" aria-live="polite"><b>Tocca la bustina per strapparla</b></div><button type="button" class="btn ghost small yellow tgp-skip">Salta</button></div>`;
  $(".tgp-stage", el).addEventListener("click", tgcPullNext);
  $(".tgp-skip", el).addEventListener("click", tgcPullAll);
  el.addEventListener("close", () => tgcPullEnd());
  document.body.appendChild(el);
  tgcPull = { el, cards: r.cards.map(tgcById).filter(Boolean), fresh: r.fresh, packs: r.packs, pack: pk.id, god: !!r.god, n: -1, busy: false };
  tgcPull.cards.filter(c => c.still).forEach(c => { new Image().src = `tgc/${c.dir}/${c.i + 1}.webp`; });
  el.showModal(); $(".tgp-stage", el).focus();
}
async function tgcPullNext() {
  const p = tgcPull; if (!p || p.busy) return;
  p.busy = true;
  if (p.n < 0) { $(".tgp-pack", p.el).classList.add("rip"); await tgcWait(tgcCalm() ? 150 : 1050); if (p.god && p === tgcPull && !p.done) await tgcGodShow(p); }
  if (p !== tgcPull || p.done) return;
  if (++p.n >= p.cards.length) return tgcPullAll();
  await tgcPullShow(p);
  if (p === tgcPull) p.busy = false;
}
// Glitched Pack: la bustina stessa è un errore, il sito si guasta prima della prima carta
async function tgcGodShow(p) {
  $(".tgp-stage", p.el).innerHTML = `<span class="tgp-god"><b>GLITCHED</b><b>PACK</b></span>`;
  $(".tgc-info", p.el).innerHTML = `<b class="tgp-err">// ERRORE 0x2077: BUSTINA NON PREVISTA</b>`;
  p.el.classList.add("guasto", "god");
  await tgcWait(tgcCalm() ? 900 : 2600);
  if (p === tgcPull) p.el.classList.remove("guasto");
}
async function tgcPullShow(p) {
  const c = p.cards[p.n], st = $(".tgp-stage", p.el), info = $(".tgc-info", p.el), last = p.n === p.cards.length - 1, raro = !c.still, guasto = c.rarity === "Glitched";
  st.style.setProperty("--rc", TGC_COLORS[TGC_RARITY[c.rarity][0]]);
  st.setAttribute("aria-label", last ? "Vedi il resoconto" : "Scopri la carta successiva");
  $$(".tgp-dots i", p.el).forEach((d, i) => { d.className = i === p.n ? "on" : i < p.n ? "ok" : ""; });
  info.innerHTML = `<small>Carta ${p.n + 1} di ${p.cards.length}</small>`;
  st.classList.remove("svelata"); p.el.classList.toggle("guasto", guasto);
  const pronta = new Promise(r => { p.ready = r; });   // prima dell'iframe, per non perdere il suo avviso
  st.innerHTML = `<span class="tgp-alone${raro ? " raro" : ""}"></span>${raro ? `<iframe title="${esc(c.name)}" tabindex="-1" src="tgc/${esc(c.dir)}/index.html?carta=${c.i}"></iframe>` : ""}<span class="tgp-card${raro ? " carica" : ""}"><img class="dorso" src="tgc/retro.webp" alt="">${raro ? "" : `<img class="faccia" src="tgc/${esc(c.dir)}/${c.i + 1}.webp" alt="">`}</span>`;
  if (guasto) {   // la carta segreta: il sito sembra rompersi prima di mostrarla
    info.innerHTML = `<b class="tgp-err">// ERRORE 0x2077: CARTA NON PREVISTA</b>`;
    await tgcWait(tgcCalm() ? 300 : 1500); if (p !== tgcPull || p.done) return;
  }
  if (raro) {   // la carta animata avvisa quando è pronta (tgcReady); nel frattempo il dorso trema e si illumina
    await Promise.all([tgcWait(tgcCalm() ? 100 : 1100), Promise.race([pronta, tgcWait(7000)])]);
  } else { await Promise.race([$(".faccia", st).decode().catch(() => 0), tgcWait(4000)]); await tgcWait(tgcCalm() ? 0 : 260); }
  if (p !== tgcPull || p.done) return;
  st.classList.add("svelata"); p.el.classList.remove("guasto");
  $(".tgp-card", st).classList.add(raro ? "via" : "gira");
  if (raro) $("iframe", st).classList.add("via");
  info.innerHTML = `<b style="color:${esc(c.color)}">${esc(c.name)}</b> ${tgcTags(c)}${p.fresh.includes(c.id) ? ` <span class="tgc-new in">NUOVA</span>` : ""} <small>${esc(c.style)} · ${tgcNum(c)} · ${last ? "tocca per il resoconto" : "tocca per la prossima"}</small>`;
  await tgcWait(tgcCalm() ? 0 : raro ? 900 : 420);
}
// resoconto: tutte le carte della bustina insieme
function tgcPullAll() {
  const p = tgcPull; if (!p || p.done) return;
  p.done = true; p.el.classList.remove("guasto");
  const nuove = new Set(p.cards.filter(c => p.fresh.includes(c.id))).size;
  p.el.setAttribute("aria-label", "Resoconto della bustina");
  p.el.innerHTML = `<div class="tgp-sum"><h2>${p.god ? `<span class="tgp-err">Glitched Pack</span>` : "Resoconto della bustina"}</h2><p>${nuove ? `${nuove} ${nuove === 1 ? "carta nuova" : "carte nuove"} su ${p.cards.length}` : "Tutti doppioni, stavolta"}. Tocca una carta per ingrandirla.</p>
      <div class="tgc-row">${p.cards.map((c, i) => tgcTile(c, { badge: true, fresh: p.fresh.includes(c.id), d: i * 90 })).join("")}</div></div>
    <div class="tgc-bar">${p.packs ? `<button type="button" class="btn small yellow" data-action="tgc-pack" data-pack="${p.pack}">Sbusta ancora (${p.packs})</button>` : ""}<button type="button" class="btn small ghost cyan tgp-close">Chiudi</button></div>`;
  $(".tgp-close", p.el).addEventListener("click", () => tgcPullEnd());
  ($(`[data-action="tgc-pack"]`, p.el) || $(".tgp-close", p.el)).focus();
}
function tgcPullEnd(again) {
  if (!tgcPull) return;
  const { el } = tgcPull; tgcPull = null; el.remove();
  if (!again && tgcOnPage()) { tgcRefresh(); const b = $(".tgc-pack"); if (b) b.focus({ preventScroll: true }); }
}

// ---------- carta ingrandita ----------
// le frecce scorrono solo le carte visibili nella stessa pagina: quelle non ottenute non si raggiungono
let tgcView = null;   // { el, list, k, from }
function tgcOpen(i, btn) {
  const from = document.activeElement, box = btn && btn.closest(".tgp, #app");
  const list = box ? [...new Set($$(`[data-action="tgc-open"]`, box).map(b => +b.dataset.i))] : [i], el = document.createElement("dialog");
  el.className = "tgc-view"; el.setAttribute("aria-label", "Carta ingrandita");
  el.innerHTML = `<div class="tgc-stage"></div>
    <div class="tgc-bar"><button type="button" class="icon-btn" data-tgc="-1" aria-label="Carta precedente">‹</button>
      <div class="tgc-info" aria-live="polite"></div>
      <button type="button" class="icon-btn" data-tgc="1" aria-label="Carta successiva">›</button>
      <button type="button" class="icon-btn" data-tgc="x" aria-label="Chiudi">×</button></div>`;
  el.addEventListener("click", ev => {
    const b = ev.target.closest("[data-tgc]");
    if (b) b.dataset.tgc === "x" ? tgcClose() : tgcStep(+b.dataset.tgc);
    else if (ev.target === el) tgcClose();
  });
  el.addEventListener("keydown", ev => { const d = { ArrowLeft: -1, ArrowRight: 1 }[ev.key]; if (d) { ev.preventDefault(); tgcStep(d); } });
  el.addEventListener("close", tgcClose);
  document.body.appendChild(el);
  tgcView = { el, list, k: Math.max(0, list.indexOf(i)), from };
  if (list.length < 2) $$(`[data-tgc="1"], [data-tgc="-1"]`, el).forEach(b => { b.hidden = true; });
  tgcShow(tgcView.k); el.showModal();
}
function tgcShow(i) {
  const n = tgcView.list.length, c = TGC_CARDS[tgcView.list[tgcView.k = (i + n) % n]], st = $(".tgc-stage", tgcView.el);
  // un iframe nuovo ogni volta: così il tasto Indietro del telefono non ripassa da tutte le carte viste
  if (c.still) {
    const pic = cls => `<img${cls} src="tgc/${esc(c.dir)}/${c.i + 1}.webp" alt="${esc(c.name)}" width="800" height="1120">`;
    // luoghi e quartieri: sopra la carta c'è uno strato con le sole luci (luci-N.webp) che pulsa, più un riflesso
    st.innerHTML = c.luci ? `<span class="tgc-still tgc-luci">${pic("")}<img src="tgc/${esc(c.dir)}/luci-${c.i + 1}.webp" alt=""><i></i></span>` : pic(' class="tgc-still"');
    const img = $(".tgc-still", st);
    // si inclina verso il puntatore, come le carte animate
    img.addEventListener("pointermove", ev => { const r = st.getBoundingClientRect(); img.style.transform = `perspective(1100px) rotateY(${((ev.clientX - r.left) / r.width - .5) * 34}deg) rotateX(${(.5 - (ev.clientY - r.top) / r.height) * 22}deg)`; img.style.setProperty("--gx", `${100 - (ev.clientX - r.left) / r.width * 100}%`); });
    img.addEventListener("pointerleave", () => { img.style.transform = ""; });
    img.addEventListener("click", tgcClose);
    st.onclick = ev => { if (ev.target === st) tgcClose(); };
  } else st.innerHTML = `<span class="tgc-wait">// CARICAMENTO…</span><iframe title="${esc(`${c.name}, ${c.style}`)}" src="tgc/${esc(c.dir)}/index.html?carta=${c.i}"></iframe>`;
  $(".tgc-info", tgcView.el).innerHTML = `<b style="color:${esc(c.color)}">${esc(c.name)}</b> ${tgcTags(c)} <small>${esc(c.secret ? "Fuori catalogo" : c.set)} · ${esc(c.style)} · ${tgcNum(c)}</small>`;
}
// le tre funzioni qui sotto le chiama anche la pagina della carta, dall'iframe
function tgcStep(d) { if (tgcView) tgcShow(tgcView.k + d); }
function tgcReady() {
  if (!tgcView && tgcPull && tgcPull.ready) {
    const d = ($(".tgp-stage iframe", tgcPull.el) || {}).contentDocument;   // qui la carta si guarda e basta: niente contorno del focus
    if (d && d.head) d.head.insertAdjacentHTML("beforeend", "<style>:focus-visible{outline:none!important}</style>");
    tgcPull.ready(); return;
  }
  if (!tgcView) return;
  const w = $(".tgc-wait", tgcView.el), f = $("iframe", tgcView.el); if (w) w.remove(); if (f) f.focus();
}
function tgcClose() {
  if (!tgcView) return;
  const { el, from } = tgcView; tgcView = null; el.remove();
  if (from && from.isConnected) from.focus({ preventScroll: true });
}
window.addEventListener("hashchange", () => { tgcClose(); tgcPullEnd(); });
