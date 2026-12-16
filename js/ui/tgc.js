// ============================================================
//  NIGHT CITY ARCHIVE — Cyberpunk TGC: le carte da collezione
//  (js/ui/: i file si caricano in ordine da index.html e condividono le costanti)
// ============================================================
// Per ora si vedono tutte le carte: niente bustine né collezione dei giocatori.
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
const TGC_SETS = [
  { name: "Set base", sub: "", chars: [["mouse", "Mouse", "#c6f01a"], ["pantera", "Pantera", "#39c6f0"], ["doc-mittens", "Doc Mittens", "#ff8a3d"], ["tigress", "Tigress", "#ffe600"], ["lynx", "Lynx", "#39ff14"]]
    .map(([dir, name, color]) => ({ dir, name, color, cards: TGC_BASE })).concat({ dir: "demoni", name: "Demoni della NET", color: "#e6eaff", named: true, cards: TGC_DEMONS }, { dir: "sovraccarico", name: "Sovraccarico", color: "#ff9ad5", named: true, cards: TGC_OVERLOAD }, { dir: "coppie", name: "Carte di coppia", color: "#ffc24a", named: true, cards: [...TGC_DUOS, ["Braindance", "Puma Girls", "La crew al completo"]] }, { dir: "ice", name: "Black ICE", color: "#f0b88a", still: true, cards: TGC_ICE }, { dir: "esotiche", name: "Armi esotiche", color: "#f0b88a", still: true, cards: TGC_EXOTIC }, { dir: "luoghi", name: "Luoghi di Night City", color: "#f0b88a", still: true, luci: true, cards: TGC_PLACES }, { dir: "quartieri", name: "Quartieri di Night City", color: "#f0b88a", still: true, luci: true, cards: TGC_DISTRICTS }, { dir: "common", name: "Oggetti di Night City", color: "#c9cedd", still: true, cards: TGC_COMMON }, { dir: "net", name: "Programmi della NET", color: "#c9cedd", still: true, cards: TGC_NET }) },
  { name: "Set 2", sub: "Stili speciali", chars: [{ dir: "set-2-mouse", name: "Mouse", color: "#c6f01a", cards: [["Super Rare", "Graffiti"], ["Special Super Rare", "Acquerello"], ["Braindance", "Mosaico"]] }] },
];
// le rarità, dalla più comune alla più rara: [classe CSS, sigla]
const TGC_RARITY = { "Common": ["c"], "Uncommon": ["uc"], "Rare": ["r"], "Rare alternativa": ["ra"], "Super Rare": ["sr", "SR"], "Special Super Rare": ["ssr", "SSR"], "Braindance": ["bd"] };
// elenco piatto di tutte le carte. Il numero (num) conta dentro il pacchetto, in ordine di rarità; a pari rarità vale l'ordine
// qui sopra. Lo stesso numero è stampato sulle carte (carte-art/numera.py lo legge da qui).
const TGC_CARDS = TGC_SETS.flatMap(s => {
  const all = s.chars.flatMap(c => c.cards.map(([rarity, a, b], i) => ({ set: s.name, dir: c.dir, group: c.name, name: c.still || c.named ? a : c.name, color: c.color, rarity, style: c.still || c.named ? b : a, still: !!c.still, luci: !!c.luci, i })));
  const list = Object.keys(TGC_RARITY).flatMap(r => all.filter(c => c.rarity === r));
  return list.map((c, n) => ({ ...c, num: String(n + 1).padStart(String(list.length).length, "0"), of: list.length }));
});
const tgcBadge = r => `<span class="tgc-rar ${TGC_RARITY[r][0]}">${esc(r)}</span>`;

function tgcTile(c, badge) {
  return `<button type="button" class="tgc-card${c.still ? " still" : ""}" data-action="tgc-open" data-i="${TGC_CARDS.indexOf(c)}" aria-label="${esc(`${c.name}, ${c.style}, ${c.rarity}, numero ${c.num} di ${c.of}`)}">
    <span class="tgc-pic"><img src="tgc/${esc(c.dir)}/mini-${c.i + 1}.webp" alt="" width="608" height="726" loading="lazy" decoding="async"></span>
    <span class="tgc-cap"><span class="tgc-num">${c.num}</span><b>${esc(c.name)}</b><small>${esc(c.style)}</small>${badge ? tgcBadge(c.rarity) : ""}</span></button>`;
}
function viewTgc() {
  const row = (list, badge) => `<div class="tgc-row">${list.map(c => tgcTile(c, badge)).join("")}</div>`;
  return `
    <div class="page-head">
      <div><div class="kicker">// TRADING_CARD_FEED</div><h1>Cyberpunk TGC</h1><p>Le carte da collezione di Night City, numerate per pacchetto dalla più comune alla più rara. Tocca una carta per ingrandirla: dalle Rare in su sono olografiche ed escono dalla cornice.</p></div>
      <div class="tgc-count"><b>${TGC_CARDS.length}</b> carte</div>
    </div>
    ${TGC_SETS.map((s, si) => {
      const list = TGC_CARDS.filter(c => c.set === s.name), rar = Object.keys(TGC_RARITY).filter(r => list.some(c => c.rarity === r));
      return `<section class="tgc-set">
      <div class="section-title"><h2>${esc(s.name)} <span class="hint">${s.sub ? `${esc(s.sub)} · ` : ""}${list.length} carte</span></h2></div>
      ${list.length <= 12 ? row(list, true) : `<div class="tgc-jump">${rar.map(r => `<button type="button" class="tgc-rar ${TGC_RARITY[r][0]}" data-action="tgc-jump" data-id="tgc-${si}-${TGC_RARITY[r][0]}">${esc(r)} <b>${list.filter(c => c.rarity === r).length}</b></button>`).join("")}</div>
      ${rar.map(r => {
        const l = list.filter(c => c.rarity === r), gr = [...new Set(l.filter(c => c.still).map(c => c.group))], sigla = TGC_RARITY[r][1];
        return `<div class="tgc-char tgc-rar ${TGC_RARITY[r][0]}" id="tgc-${si}-${TGC_RARITY[r][0]}"><h3>${esc(r)}${sigla ? ` (${sigla})` : ""} <small>${l[0].num}${l.length > 1 ? `–${l[l.length - 1].num}` : ""}</small></h3>
        ${gr.length ? gr.map(g => `<h4>${esc(g)}</h4>${row(l.filter(c => c.group === g))}`).join("") : row(l)}</div>`;
      }).join("")}`}
    </section>`;
    }).join("")}`;
}

// ---------- carta ingrandita ----------
let tgcView = null;   // { el, i, from }
function tgcOpen(i) {
  const from = document.activeElement, el = document.createElement("dialog");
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
  tgcView = { el, i, from };
  tgcShow(i); el.showModal();
}
function tgcShow(i) {
  const n = TGC_CARDS.length, c = TGC_CARDS[tgcView.i = (i + n) % n], st = $(".tgc-stage", tgcView.el);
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
  $(".tgc-info", tgcView.el).innerHTML = `<b style="color:${esc(c.color)}">${esc(c.name)}</b> ${tgcBadge(c.rarity)} <small>${esc(c.set)} · ${esc(c.style)} · ${c.num}/${c.of}</small>`;
}
// le tre funzioni qui sotto le chiama anche la pagina della carta, dall'iframe
function tgcStep(d) { if (tgcView) tgcShow(tgcView.i + d); }
function tgcReady() {
  if (!tgcView) return;
  const w = $(".tgc-wait", tgcView.el), f = $("iframe", tgcView.el); if (w) w.remove(); if (f) f.focus();
}
function tgcClose() {
  if (!tgcView) return;
  const { el, from } = tgcView; tgcView = null; el.remove();
  if (from && from.isConnected) from.focus({ preventScroll: true });
}
window.addEventListener("hashchange", tgcClose);
