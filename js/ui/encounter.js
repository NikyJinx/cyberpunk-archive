// ============================================================
//  NIGHT CITY ARCHIVE — generatore di incontri (area GM)
//  (js/ui/: i file si caricano in ordine da index.html e condividono le costanti)
// ============================================================

// Il GM sceglie difficoltà, forma del gruppo, fazione e per quanti PG. Quanti nemici escono segue il
// rapporto per Edgerunner delle Fasce: Fascia 1 = 1 per PG, Fascia 2 = 1 ogni 2, Fascia 3 = 1 ogni 3,
// Fascia 4 = il boss di tutto il party. Difficoltà e «forza del gruppo» moltiplicano i PG equivalenti.
// Ogni nemico viene da CPR.generateEnemy, quindi resta dentro i tetti della sua Fascia.

// [Fascia, Livello, Estremo] per scagnozzi, capi e boss
const ENC_DIFF = [
  { id: "facile", label: "Facile", mult: 0.75, s: [1, "base"], c: [2, "hardened"], b: [3, "base"] },
  { id: "media", label: "Media", mult: 1, s: [1, "hardened"], c: [2, "hardened"], b: [3, "hardened"] },
  { id: "difficile", label: "Difficile", mult: 1.25, s: [2, "hardened"], c: [3, "hardened"], b: [4, "base"] },
  { id: "letale", label: "Letale", mult: 1.5, s: [2, "elite"], c: [3, "elite"], b: [4, "elite", true] },
];
const ENC_FORMS = [
  { id: "squadra", label: "Capo con scagnozzi" },
  { id: "branco", label: "Branco (solo scagnozzi)" },
  { id: "pochi", label: "Pochi ma forti (capi)" },
  { id: "scorta", label: "Boss con scorta" },
  { id: "boss", label: "Boss da solo" },
];
const ENC_FORCE = [["1", "Normale"], ["1.5", "Forte"], ["2", "Molto forte"]];
// fazioni: nome dei nemici e ruoli possibili per capi e boss (gli scagnozzi non hanno ruolo)
const ENC_FACTIONS = [
  { id: "", label: "Nessuna (ruoli misti)", roles: ["solo", "tech", "medtech", "nomad", "netrunner"] },
  { id: "booster", label: "Booster Gang", roles: ["solo", "tech", "netrunner"] },
  { id: "maelstrom", label: "Maelstrom", roles: ["solo", "tech", "netrunner"] },
  { id: "tyger", label: "Tyger Claws", roles: ["solo", "netrunner", "medtech"] },
  { id: "valentinos", label: "Valentinos", roles: ["solo", "tech", "medtech"] },
  { id: "6street", label: "6th Street", roles: ["solo", "tech", "medtech"] },
  { id: "corp", label: "Sicurezza corporativa", roles: ["solo", "netrunner", "medtech", "tech"] },
  { id: "ncpd", label: "NCPD", roles: ["solo", "medtech", "netrunner"] },
  { id: "nomadi", label: "Nomadi", roles: ["nomad", "solo", "tech"] },
  { id: "scav", label: "Scavenger", roles: ["solo", "tech", "medtech"] },
];
const ENC_SLOT = { s: ["Scagnozzo", "Scagnozzi"], c: ["Capo", "Capi"], b: ["Boss", "Boss"] };
// quanto «vale» un nemico in PG, secondo il rapporto della sua Fascia (Fascia 4: tutto il party)
const encCost = (tier, pg) => tier >= 4 ? pg : tier;

function encPlan(o) {
  const D = ENC_DIFF.find(d => d.id === o.diff) || ENC_DIFF[1], pg = clamp(num(o.pg) || 4, 1, 12);
  const budget = pg * D.mult * (num(o.force) || 1), cs = encCost(D.s[0], pg), cc = encCost(D.c[0], pg);
  const n = { s: 0, c: 0, b: 0 };
  if (o.form === "squadra") { n.c = 1; n.s = Math.max(2, Math.round((budget - cc) / cs)); }
  if (o.form === "branco") n.s = Math.max(3, Math.round(budget / cs));
  if (o.form === "pochi") n.c = Math.max(2, Math.round(budget / cc));
  if (o.form === "scorta") { const esc = budget * 0.75; n.b = 1; n.c = esc >= 2 * cc + cs ? 2 : 1; n.s = Math.max(1, Math.round((esc - n.c * cc) / cs)); }
  if (o.form === "boss") n.b = 1;
  return { D, pg, budget, n };
}

// un gruppo = un record nemico; gli scagnozzi uguali sono un solo record con più token
function encRoll(slot, D, fac) {
  const [tier, level, extreme] = D[slot];
  const role = slot === "s" ? "none" : slot === "b" ? "solo" : fac.roles[Math.floor(Math.random() * fac.roles.length)];
  const E = CPR.generateEnemy(tier, level, { role, extreme: !!extreme });
  const nick = (/«(.+)»/.exec(E.name) || [])[1] || "";
  const base = fac.id ? fac.label : "";
  E.name = slot === "s" ? `${base || "Scagnozzi"}${base ? " · scagnozzi" : ""}` : `${base ? base + " · " : ""}${ENC_SLOT[slot][0]} «${nick}»`;
  return E;
}
function encBuild(o) {
  const P = encPlan(o), fac = ENC_FACTIONS.find(f => f.id === o.fac) || ENC_FACTIONS[0], out = [];
  for (let i = 0; i < P.n.b; i++) out.push({ slot: "b", n: 1, E: encRoll("b", P.D, fac) });
  for (let i = 0; i < P.n.c; i++) out.push({ slot: "c", n: 1, E: encRoll("c", P.D, fac) });
  if (P.n.s) out.push({ slot: "s", n: P.n.s, E: encRoll("s", P.D, fac) });
  return out;
}

// riga di riepilogo: quello che serve al GM per capire se l'incontro è sbilanciato
function encSummary(E) {
  const D = CPR.deriveEnemy(E), ev = D.skills.find(s => s.id === "evasion");
  const evs = ev ? ev.effArmor : D.stats.DEX.armor;
  return `<span class="enc-stats"><b>HP ${D.hp}</b> · SP ${+((D.armor.body || {}).sp) || 0} · Evasion ${evs} · REF ${D.stats.REF.armor}${D.stats.REF.armor >= 8 ? " <small>(schiva i proiettili)</small>" : ""}</span>
    <span class="enc-wpns">${D.weapons.map(w => `${esc(w.name)} ${esc(w.dmg)} <b>${w.effArmor}</b>`).join(" · ") || "nessuna arma"}</span>`;
}

function openEncounter() {
  const saved = ls.get("nc-enc", {});
  const o = { pg: 4, force: "1", diff: "media", form: "squadra", fac: "", ...saved };
  let groups = encBuild(o);
  const m = curMap();
  const opt = (list, v) => list.map(([id, l]) => `<option value="${esc(id)}" ${String(id) === String(v) ? "selected" : ""}>${esc(l)}</option>`).join("");
  openModal(`
    <form class="form" id="enc-form">
      <div class="modal-head"><h2>// 🔒 GENERA INCONTRO</h2><button type="button" class="x" data-action="close" aria-label="Chiudi">×</button></div>
      <div class="modal-body">
        <div class="fields enc-par">
          <div class="field"><label for="enc-diff">Difficoltà</label><select id="enc-diff" name="diff">${opt(ENC_DIFF.map(d => [d.id, d.label]), o.diff)}</select></div>
          <div class="field"><label for="enc-form-s">Forma</label><select id="enc-form-s" name="form">${opt(ENC_FORMS.map(f => [f.id, f.label]), o.form)}</select></div>
          <div class="field"><label for="enc-fac">Fazione</label><select id="enc-fac" name="fac">${opt(ENC_FACTIONS.map(f => [f.id, f.label]), o.fac)}</select></div>
          <div class="field"><label for="enc-pg">Per quanti PG</label><input id="enc-pg" name="pg" type="number" min="1" max="12" value="${esc(o.pg)}"></div>
          <div class="field"><label for="enc-force" title="Se il vostro gruppo vince facilmente gli scontri «alla pari», alzala: aumenta il numero di nemici">Forza del gruppo</label><select id="enc-force" name="force">${opt(ENC_FORCE, o.force)}</select></div>
          <div class="field enc-gen"><button type="button" class="btn yellow" data-enc-gen>⚄ Rigenera tutto</button></div>
        </div>
        <p class="hint enc-head" id="enc-head"></p>
        <div id="enc-list" class="enc-list"></div>
        <p class="hint">Fascia 1 = 1 nemico per PG, Fascia 2 = 1 ogni 2, Fascia 3 = 1 ogni 3, Fascia 4 = il boss di tutto il party. I nemici si salvano 🔒 solo per i GM; dopo li modifichi come gli altri.</p>
        ${m ? `<label class="check gm-check"><input type="checkbox" name="hidden" checked> 🔒 Token nascosti ai giocatori (li riveli dalla mappa)</label>` : ""}
      </div>
      <div class="modal-foot">
        <button type="button" class="btn ghost small left" data-action="close">Annulla</button>
        <button type="submit" class="btn ghost" data-enc-save="list">Salva i nemici</button>
        ${m ? `<button type="submit" class="btn" data-enc-save="map">Salva e metti su «${esc(m.name || "Mappa")}»</button>` : ""}
      </div>
    </form>`);
  const form = $("#enc-form");
  const read = () => { ["pg", "force", "diff", "form", "fac"].forEach(k => o[k] = form.elements[k].value); o.pg = clamp(num(o.pg) || 4, 1, 12); ls.set("nc-enc", o); };
  const render = () => {
    const P = encPlan(o), D = P.D, tot = groups.reduce((t, g) => t + g.n, 0);
    const lab = s => `F${D[s][0]} ${CPR.LEVEL_LABELS[D[s][1]] || ""}${D[s][2] ? " ☢" : ""}`;
    $("#enc-head", form).innerHTML = `<b>${esc(D.label)}</b> · per ${P.pg} PG${num(o.force) > 1 ? ` (gruppo ${esc((ENC_FORCE.find(f => f[0] === String(o.force)) || [, ""])[1].toLowerCase())})` : ""} · ${tot} nemici · scagnozzi ${lab("s")}, capi ${lab("c")}, boss ${lab("b")}`;
    $("#enc-list", form).innerHTML = groups.map((g, i) => `
      <div class="enc-g enc-${g.slot}">
        <div class="enc-top">
          <span class="enc-slot">${ENC_SLOT[g.slot][g.n > 1 ? 1 : 0]}</span>
          <input class="enc-name" data-enc-name="${i}" value="${esc(g.E.name)}" aria-label="Nome">
          <span class="enc-tier">${esc(tierBadge(g.E))}${g.E.role !== "none" ? ` · ${esc(CPR.roleOf(g.E.role).label)}` : ""}</span>
          <span class="enc-n">${g.slot === "s" ? `<button type="button" class="btn ghost small" data-enc-n="${i}" data-d="-1" aria-label="Uno in meno">−</button><b>×${g.n}</b><button type="button" class="btn ghost small" data-enc-n="${i}" data-d="1" aria-label="Uno in più">+</button>` : ""}</span>
          <button type="button" class="btn ghost small" data-enc-re="${i}" title="Ritira solo questo nemico">⚄</button>
          ${groups.length > 1 ? `<button type="button" class="btn ghost small danger" data-enc-del="${i}" title="Togli dall'incontro" aria-label="Togli">✕</button>` : ""}
        </div>
        <div class="enc-sum">${encSummary(g.E)}</div>
      </div>`).join("") || `<p class="hint">Nessun nemico.</p>`;
  };
  form.addEventListener("change", ev => { if (ev.target.matches("[data-enc-name]")) return; read(); groups = encBuild(o); render(); });
  form.addEventListener("input", ev => { const n = ev.target.closest("[data-enc-name]"); if (n) groups[+n.dataset.encName].E.name = n.value; });
  form.addEventListener("click", ev => {
    const t = ev.target;
    if (t.closest("[data-enc-gen]")) { read(); groups = encBuild(o); return render(); }
    const re = t.closest("[data-enc-re]");
    if (re) { const g = groups[+re.dataset.encRe], P = encPlan(o), fac = ENC_FACTIONS.find(f => f.id === o.fac) || ENC_FACTIONS[0]; g.E = encRoll(g.slot, P.D, fac); return render(); }
    const nn = t.closest("[data-enc-n]");
    if (nn) { const g = groups[+nn.dataset.encN]; g.n = clamp(g.n + num(nn.dataset.d), 1, 20); return render(); }
    const del = t.closest("[data-enc-del]");
    if (del) { groups.splice(+del.dataset.encDel, 1); return render(); }
  });
  form.addEventListener("submit", async ev => {
    ev.preventDefault();
    const toMap = ev.submitter && ev.submitter.dataset.encSave === "map", hidden = !form.elements["hidden"] || form.elements["hidden"].checked;
    if (!groups.length) return toast("Nessun nemico da salvare", "err");
    $$("[type=submit]", form).forEach(b => b.disabled = true);
    try {
      const recs = [];
      for (const g of groups) {
        const enemy = { ...g.E, name: g.E.name.trim() || ENC_SLOT[g.slot][0] };
        const rec = await Store.save("entries", { status: "vivo", custom: [], kind: "nemico", name: enemy.name, gmOnly: true, enemy });
        upsert(state.entries, rec); liveSend("entries", rec); recs.push({ rec, g });
      }
      closeModal();
      if (toMap && m) {
        const taken = new Set(mapTokens(m).map(t => num(t.x) + "," + num(t.y)));
        const color = { b: "#ff2a6d", c: "#ff8a3d", s: "#f3e600" };
        for (const { rec, g } of recs) for (let i = 0; i < g.n; i++)
          await saveRec("tokens", enemyToken(rec, m, { name: g.n > 1 ? `${rec.name} ${i + 1}` : "", color: color[g.slot], hidden, ...freeCell(m, taken) }));
        toast(`Incontro sulla mappa: ${recs.reduce((t, x) => t + x.g.n, 0)} token`, "ok");
        tt.view = m.id; if (onTable()) { renderTokens(); renderSide(); } else location.hash = "#/mappa";
      } else { toast(`Salvati ${recs.length} nemici nell'area GM`, "ok"); if (/^#\/gm/.test(location.hash)) route(); }
    } catch (err) { $$("[type=submit]", form).forEach(b => b.disabled = false); fail(err); }
  });
  render();
}
