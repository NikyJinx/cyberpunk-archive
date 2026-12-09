// ============================================================
//  NIGHT CITY ARCHIVE — Spillette: gli Achievement che il GM concede ai PG
//  (js/ui/: i file si caricano in ordine da index.html e condividono le costanti)
// ============================================================
// entry.pins = [{ uid, ref (id del DLC, vuoto = homebrew), name, image, how (come è stata ottenuta), used (quando è stata usata), at }]
// Le concede e le toglie solo il GM, che vede anche l'elenco di tutti gli Achievement; i giocatori vedono solo quelli ottenuti.
// Immagine e note le può cambiare chi modifica la scheda.

// i 30 Achievement del DLC «Achievements and Loot Boxes» (R. Talsorian 2023; versione italiana Need Games 2024): nome italiano, condizione in breve, nome inglese
const PINS_DLC = [
  ["15min", "15 Minuti di Celebrità", "Raggiungere Reputazione 7.", "15 Minutes of Fame"],
  ["bellavita", "Bella Vita", "Nello stesso mese tutta la Squadra ha lo Stile di Vita Cibo Fresco.", "High Life"],
  ["bruttagiornata", "Brutta Giornata", "Tutta la Squadra sopravvive a uno scontro con almeno tre Ferite Critiche subite.", "Bad Day"],
  ["trofei", "Cacciatore di Trofei", "Un oggetto simbolo di Bozos, Inquisitori, Maelstrom, Piranhas, Red Chrome Legion, Tyger Claws, NCPD, Trauma Team e Danger Gal.", "Trophy Hunter"],
  ["cecchino", "Cecchino", "Uccidere con un colpo alla testa di fucile da cecchino da almeno 800 m.", "Longshot"],
  ["chippato", "Chippato", "Un PG senza cyberware installa il suo primo pezzo che costa Umanità.", "Chippin' In"],
  ["distrutto", "Distrutto", "Distruggere un veicolo di un membro della Squadra o della sua famiglia Nomade.", "Totaled"],
  ["doppia", "Doppia Uccisione", "Uccidere più avversari con un solo ordigno esplosivo.", "Double Kill"],
  ["epicentro", "Epicentro", "Arrivare alle rovine delle Torri Arasaka.", "Ground Zero"],
  ["flatlineato", "Flatlineato", "Organizzare il funerale di un PG e andarci.", "Flatlined"],
  ["gamer", "Gamer", "Finire un dungeon di Elflines Online senza che muoia un elfo del gruppo.", "Gamer"],
  ["paga", "Giorno di Paga", "Completare un Lavoro Pericoloso ed essere pagati.", "Payday"],
  ["bar", "Giro dei Bar", "Comprare e bere qualcosa in un bar di ogni quartiere di Night City.", "Pub Crawl"],
  ["guerriero", "Guerriero della Strada", "Sopravvivere a una missione nelle Badlands.", "Road Warrior"],
  ["limite", "Il Limite", "Scendere a EMP 1 o meno per il cyberware, dopo la creazione del PG.", "The Edge"],
  ["solitario", "Il Numero Più Solitario", "Finire uno scontro con 1 PF.", "One is the Loneliest #"],
  ["felice", "Il Posto Più Felice", "Sopravvivere all'ottovolante di Playland.", "The Happiest Place"],
  ["io", "Input/Output", "Andare a un appuntamento a Night City.", "Input/Output"],
  ["investimento", "Investimento", "Comprare un oggetto Lussuoso o Superlussuoso a un Mercato Notturno o di Mezzanotte.", "Investment"],
  ["leggenda", "Leggenda di Night City", "Arrivare a 10 in un'abilità, in una Capacità di Ruolo o in Reputazione.", "Night City Legend"],
  ["papero", "Maledetto Papero", "Fare il bagno in una vasca con almeno 100.000 eddie in contanti.", "Dirty Duck"],
  ["migliorarsi", "Migliorarsi", "Iscriversi o seguire un corso all'Università di Night City.", "Self-Improvement"],
  ["pace", "Pace Interiore", "Recuperare almeno 14 punti Umanità con la Terapia.", "Inner Peace"],
  ["presenza", "Partecipazione Perfetta", "Tutti i giocatori puntuali per tre sessioni di fila.", "Perfect Attendance"],
  ["silenzio", "Silenzio Radio", "Finire un lavoro Tipico o Pericoloso senza nessun round di combattimento.", "Going Dark"],
  ["stanza36", "Stanza 36", "Battere da soli un nemico con Arti Marziali base 18+, usando solo mischia, Arti Marziali, Evasion e Brawling.", "Chamber 36"],
  ["stendino", "Stendino", "Un capo di moda per ogni stile del Manuale Base.", "Clotheshorse"],
  ["clima", "Strano Clima", "Sopravvivere a uno scontro all'aperto con un clima bizzarro (pioggia di sangue, acida, tempesta di sabbia…).", "Strange Weather"],
  ["vendetta", "Vendetta", "Uccidere chi è direttamente responsabile della morte di un PG.", "Vengeance"],
  ["vip", "VIP", "Ricevere l'invito a un Mercato di Mezzanotte.", "VIP"],
].map(([id, name, cond, en]) => ({ id, name, cond, en }));
const pinDlc = ref => PINS_DLC.find(p => p.id === ref) || null;
const pinsOf = e => (e && e.pins) || [];
const pinCanGive = () => isGm();
// la Squadra ottiene ogni Achievement una volta sola: quelli già dati a qualcuno del party
const pinsTaken = () => new Map(state.entries.filter(x => x.kind === "pg").flatMap(x => pinsOf(x).filter(p => p.ref).map(p => [p.ref, x.name])));

function pinsHtml(e) {
  const id = esc(e.id), list = pinsOf(e), edit = Store.canEdit(), gm = pinCanGive(), taken = pinsTaken();
  const card = (p, i) => { const D = pinDlc(p.ref);
    return `<article class="pin ${p.used ? "pin-used" : ""}">
      <div class="pin-img">${p.image ? imgTag(p.image, p.name) : `<div class="pin-ph">★</div>`}</div>
      <div class="pin-body">
        <header><h4>${esc(p.name)}${D && D.en !== p.name ? ` <small class="pin-en">(${esc(D.en)})</small>` : ""}</h4><small>${D ? "DLC Achievement" : "Homebrew"}${p.at ? ` · ${esc(new Date(p.at).toLocaleDateString("it-IT"))}` : ""}</small></header>
        ${D ? `<p class="pin-cond">${esc(D.cond)}</p>` : ""}
        <p><span class="sh-k">Come è stata ottenuta</span>${p.how ? esc(p.how) : `<span class="hint">da scrivere</span>`}</p>
        <p><span class="sh-k">Quando è stata usata</span>${p.used ? esc(p.used) : `<span class="hint">non ancora usata</span>`}</p>
        ${edit ? `<div class="pin-act"><button type="button" class="btn ghost small" data-action="pin-edit" data-id="${id}" data-i="${i}">✎ Modifica</button>
          ${gm ? `<button type="button" class="btn ghost small danger" data-action="pin-del" data-id="${id}" data-i="${i}">Togli</button>` : ""}</div>` : ""}
      </div></article>`; };
  const free = PINS_DLC.filter(p => !taken.has(p.id));
  return `<div class="lf-tab pins" data-life="${id}" data-life-tab="pins">
    <p class="hint">Le spillette sono gli Achievement che concede il GM: quelle del DLC «Achievement e Loot Box» o homebrew. Da manuale la Squadra ottiene ogni Achievement una volta sola e, se tutto il gruppo è d'accordo, lo può spendere per ritirare 1d10 (non nel Death Save) o per una Mystery Box.</p>
    ${gm ? `<button type="button" class="btn cyan small" data-action="pin-edit" data-id="${id}" data-i="new">+ Concedi una spilletta</button>` : ""}
    ${list.length ? `<div class="pin-grid">${list.map(card).join("")}</div>` : `<div class="empty"><div class="big">// NESSUNA SPILLETTA</div>${esc(e.name)} non ha ancora ottenuto spillette.</div>`}
    ${gm ? `<details class="pin-dlc"><summary>Achievement del DLC <small>${free.length} ancora liberi su ${PINS_DLC.length}</small></summary>
      <ul>${PINS_DLC.map(p => `<li class="${taken.has(p.id) ? "taken" : ""}"><b>${esc(p.name)}</b>${p.en !== p.name ? ` <small class="pin-en">(${esc(p.en)})</small>` : ""} <span>${esc(p.cond)}</span>${taken.has(p.id) ? ` <small>· ottenuto da ${esc(taken.get(p.id))}</small>` : ""}</li>`).join("")}</ul></details>` : ""}
  </div>`;
}

// modulo: nuova spilletta (solo GM) o modifica di una esistente
function pinEdit(id, i) {
  const e = state.entries.find(x => x.id === id); if (!e || !Store.canEdit()) return;
  const isNew = i === "new"; if (isNew && !pinCanGive()) return;
  const p = isNew ? { at: new Date().toISOString() } : pinsOf(e)[num(i)]; if (!p) return;
  const taken = pinsTaken(), gm = pinCanGive();
  openModal(`<form class="form" id="pin-form">
    <div class="modal-head"><h2>// SPILLETTA · ${esc(e.name)}</h2><button type="button" class="x" data-action="open-entry-tab" data-id="${esc(id)}" data-tab="pins" aria-label="Chiudi">×</button></div>
    <div class="modal-body"><div class="fields">
      ${gm ? `<div class="field full"><label for="pin-ref">Achievement</label><select id="pin-ref" name="ref">
        <option value="">★ Homebrew (nome libero)</option>
        ${PINS_DLC.map(d => `<option value="${d.id}" ${d.id === (p.ref || "") ? "selected" : ""}>${esc(d.name)}${d.en !== d.name ? ` (${esc(d.en)})` : ""}${taken.has(d.id) && d.id !== p.ref ? ` · già di ${esc(taken.get(d.id))}` : ""}</option>`).join("")}</select>
        <span class="hint" data-pin-cond>${esc((pinDlc(p.ref) || {}).cond || "")}</span></div>` : ""}
      <div class="field"><label for="pin-name">Nome</label><input id="pin-name" name="name" required value="${esc(p.name || "")}" placeholder="es. Cecchino"></div>
      <div class="field"><label for="pin-at">Ottenuta il</label><input id="pin-at" name="at" type="date" value="${esc((p.at || "").slice(0, 10))}"></div>
      <div class="field full"><span class="lbl">Immagine</span>${imagePicker("image", p.image || "", true)}</div>
      <div class="field full"><label for="pin-how">Come è stata ottenuta</label><textarea id="pin-how" name="how" rows="3" placeholder="Cosa è successo, in che sessione…">${esc(p.how || "")}</textarea></div>
      <div class="field full"><label for="pin-used">Quando è stata usata <small>vuoto = non ancora usata</small></label><textarea id="pin-used" name="used" rows="2" placeholder="es. Ritirato 1d10 contro il Maelstrom, sessione 12">${esc(p.used || "")}</textarea></div>
    </div></div>
    <div class="modal-foot"><button type="button" class="btn ghost left" data-action="open-entry-tab" data-id="${esc(id)}" data-tab="pins">Annulla</button><button class="btn cyan" type="submit">${isNew ? "Concedi" : "Salva"}</button></div></form>`);
  const form = $("#pin-form");
  bindPickers(form);
  // scegliendo un Achievement del DLC il nome si compila da solo
  const ref = form.elements.ref;
  if (ref) ref.addEventListener("change", () => {
    const d = pinDlc(ref.value), nm = form.elements.name;
    $("[data-pin-cond]", form).textContent = d ? d.cond : "";
    if (d && (!nm.value.trim() || PINS_DLC.some(x => x.name === nm.value.trim()))) nm.value = d.name;
  });
  form.addEventListener("submit", async ev => {
    ev.preventDefault();
    const F = form.elements, name = F.name.value.trim(); if (!name) return;
    const r = ref ? ref.value : p.ref || "";
    if (isNew && r && taken.has(r) && !(await askConfirm(`${pinDlc(r).name} l'ha già ottenuto ${taken.get(r)}: da manuale la Squadra lo ottiene una volta sola. Concederlo comunque?`, "Concedi"))) return;
    try {
      const image = await commitPicker(form, "image", "pins");
      const pin = { uid: p.uid || NET.uid(), ...(r ? { ref: r } : {}), name, ...(image ? { image } : {}), how: F.how.value.trim(), used: F.used.value.trim(),
        at: F.at.value ? new Date(F.at.value + "T12:00:00").toISOString() : p.at || "" };
      const saved = await entryPatch(id, x => {
        const L = [...pinsOf(x)];
        if (isNew) L.push(pin); else { const k = L.findIndex(y => y.uid ? y.uid === p.uid : y.name === p.name); if (k < 0) return null; L[k] = pin; }
        x.pins = L; return x;
      }, isNew ? `Spilletta «${name}» concessa a ${e.name}` : "Spilletta salvata");
      if (saved) openEntry(id, "pins");
    } catch (err) { fail(err); }
  });
}
async function pinDel(id, i) {
  const e = state.entries.find(x => x.id === id), p = e && pinsOf(e)[num(i)]; if (!p || !pinCanGive()) return;
  if (!(await askConfirm(`Togliere la spilletta «${p.name}» a ${e.name}?`, "Togli"))) return;
  entryPatch(id, x => { x.pins = pinsOf(x).filter((_, k) => k !== num(i)); return x; }, `Spilletta «${p.name}» tolta`);
}
