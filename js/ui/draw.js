// ============================================================
//  NIGHT CITY ARCHIVE — mappa: disegno, righello e forme
//  (js/ui/: i file si caricano in ordine da index.html e condividono le costanti)
// ============================================================

// ---------- MAPPA: disegno, righello e forme ----------
// m.draw = [{ id, k: "free" | "line" | "rect" | "square" | "circle", pts [[x, y]…] (matita), x1, y1, x2, y2, c (colore), nf (senza riempimento), by }]
// Coordinate in caselle. Le forme si salvano nella mappa e le vedono tutti; righello e ping non si salvano ma passano
// sul canale in tempo reale, così li vede chi è sulla stessa mappa.
// by = codice casuale di questo dispositivo (non l'email: le mappe viaggiano sul canale pubblico).
const DRAW_TOOLS = [
  ["move", "✋", "Muovi token e mappa"], ["ruler", "📏", "Righello: trascina per misurare (lo vedono tutti) · mentre trascini, tasto destro = angolo e prosegui da lì"],
  ["ping", "📍", "Ping: clicca per segnalare un punto, trascina per un'area (lo vedono tutti) · anche Alt + clic"],
  ["boom", "💣", "Granata: l'area di 10 × 10 m segue il mouse; clicca per posizionarla, poi «💥 Esplodi» (la vedono tutti)"], ["free", "✏", "Matita"],
  ["text", "T", "Scritta: clicca dove scrivere (dimensione e colore nella barra) · clicca una tua scritta per cambiarla"],
  ["line", "╱", "Linea con la misura"], ["rect", "▭", "Rettangolo"], ["square", "◻", "Quadrato"], ["circle", "◯", "Cerchio: trascina dal centro"],
  ["shift", "✥", "Sposta: trascina un disegno o una forma (clic = selezionala per cambiarne colore e riempimento)"],
  ["erase", "⌫", "Gomma: clicca una forma per cancellarla"],
];
const DRAW_COLORS = ["#ff2a3d", "#f3e600", "#00f0ff", "#3dff9a", "#ff2bd6", "#ffffff"];
tt.tool = "move"; tt.color = ls.get("nc-draw-color", DRAW_COLORS[0]);
// riempimento di rettangoli, quadrati e cerchi: acceso = colorati dentro, spento = solo il bordo (nf: true)
tt.fill = ls.get("nc-draw-fill", true); tt.selShape = null;
// scritte: dimensione in caselle (si ingrandisce con lo zoom come la mappa)
const TEXT_SIZES = [["s", "S", .35, "Piccola"], ["m", "M", .55, "Media"], ["l", "L", .85, "Grande"], ["xl", "XL", 1.4, "Enorme"]];
tt.tsize = ls.get("nc-text-size", "m");
const textFs = id => (TEXT_SIZES.find(x => x[0] === id) || TEXT_SIZES[1])[2];
const textSizeOf = s => (TEXT_SIZES.reduce((b, x) => Math.abs(x[2] - num(s.fs)) < Math.abs(b[2] - num(s.fs)) ? x : b, TEXT_SIZES[1]))[0];
let drawCur = null;
const drawMe = () => { let id = ls.get("nc-draw-me", ""); if (!id) { id = NET.uid(); ls.set("nc-draw-me", id); } return id; };
const canDraw = () => Store.canEdit();
const drawMine = s => isGm() || s.by === drawMe();

// ---------- LAYER (come Roll20): Token, Map, GM ----------
// Token = i token e i disegni normali; Map = oggetti della mappa (sotto i token, si toccano solo da questo layer)
// e immagine di sfondo da spostare e ridimensionare; GM = token nascosti (hidden) e disegni solo per i GM.
// I giocatori sono sempre sul layer Token. I disegni del layer GM stanno in un record a parte ("mapgm", solo GM),
// perché la mappa viaggia sul canale pubblico.
const LAYERS = [["token", "🎲", "Layer Token: token e disegni"], ["map", "🗺", "Layer Map: oggetti della mappa e immagine di sfondo (spostala e ridimensionala)"], ["gm", "🔒", "Layer GM: token e disegni che vedono solo i GM"]];
tt.layer = ls.get("nc-layer", "token");
const curLayer = () => !gmTools() ? "token" : tt.layer === "gm" ? (isGm() && Store.gmReady ? "gm" : "token") : tt.layer === "map" ? "map" : "token";
const tokLayer = t => t.hidden ? "gm" : t.layer === "map" ? "map" : "token";
const shapeLayer = s => s.layer === "map" ? "map" : "token";
const gmDrawRec = m => (state.mapgm || []).find(x => x.id === m.id) || { id: m.id, mapId: m.id, draw: [] };
// le forme del layer attivo (sono le sole che gomma, annulla e cancella toccano)
const layerShapes = (m, L = curLayer()) => !m ? [] : L === "gm" ? gmDrawRec(m).draw || [] : (m.draw || []).filter(s => shapeLayer(s) === L);
function setLayer(l) {
  tt.layer = LAYERS.some(x => x[0] === l) ? l : "token"; ls.set("nc-layer", tt.layer);
  tt.sel = null; drawCur = null; drawTmp(null);
  renderTokens(); renderSide(); renderDrawBar(); renderBgFrame();
}
const r2 = v => Math.round(v * 100) / 100;
// in Cyberpunk RED la diagonale conta come una casella; 1 casella = 2 m
const sqLabel = n => `${n} ${n === 1 ? "casella" : "caselle"} · ${n * 2} m`;
const cellOf = p => ({ x: Math.floor(p.x), y: Math.floor(p.y) });

// righello con angoli: dalla casella di partenza, per gli angoli messi col tasto destro, fino al puntatore
function rulerShape(a, wp, b) {
  const cells = [cellOf(a), ...(wp || []), cellOf(b)].filter((c, i, l) => !i || c.x !== l[i - 1].x || c.y !== l[i - 1].y);
  const n = cells.slice(1).reduce((t, c, i) => t + Math.max(Math.abs(c.x - cells[i].x), Math.abs(c.y - cells[i].y)), 0);
  const pts = cells.map(c => [c.x + .5, c.y + .5]), last = pts[pts.length - 1];
  return { k: "ruler", pts, x1: pts[0][0], y1: pts[0][1], x2: last[0], y2: last[1], n, label: sqLabel(n) + (cells.length > 2 ? ` · ${cells.length - 1} tratti` : "") };
}
// tasto destro mentre si trascina il righello: un angolo nella casella sotto il puntatore
function rulerCorner(p) {
  const d = drawCur; if (!d || d.k !== "ruler") return false;
  const c = cellOf(p), wp = d.wp = d.wp || [], last = wp[wp.length - 1] || cellOf(d.a);
  if ((c.x !== last.x || c.y !== last.y) && wp.length < 18) wp.push(c);
  const s = rulerShape(d.a, wp, p); drawTmp(s); rulerSend(s, true);
  return true;
}
// forma finita (o in corso) dai due punti trascinati, già agganciata alla griglia
function drawShape(k, a, b, pts) {
  const { W, H } = mapSize(curMap());
  const cx = v => clamp(v, 0, W), cy = v => clamp(v, 0, H);
  if (k === "free") return { k, pts: pts.map(([x, y]) => [r2(cx(x)), r2(cy(y))]) };
  if (k === "line" || k === "ruler") {
    const A = cellOf(a), B = cellOf(b), n = Math.max(Math.abs(B.x - A.x), Math.abs(B.y - A.y));
    return { k, x1: A.x + .5, y1: A.y + .5, x2: B.x + .5, y2: B.y + .5, label: sqLabel(n), n };
  }
  if (k === "rect" || k === "square") {
    const x1 = cx(Math.round(a.x)), y1 = cy(Math.round(a.y));
    let x2 = cx(Math.round(b.x)), y2 = cy(Math.round(b.y));
    if (k === "square") { const s = Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1)); x2 = cx(x1 + (x2 < x1 ? -s : s)); y2 = cy(y1 + (y2 < y1 ? -s : s)); }
    const w = Math.abs(x2 - x1), h = Math.abs(y2 - y1);
    return { k, x1, y1, x2, y2, n: w * h, label: k === "square" ? `lato ${sqLabel(w)}` : `${w} × ${h} caselle · ${w * 2} × ${h * 2} m` };
  }
  // cerchio: centro a mezza casella, raggio a mezze caselle
  const x1 = Math.round(a.x * 2) / 2, y1 = Math.round(a.y * 2) / 2, r = Math.round(Math.hypot(b.x - x1, b.y - y1) * 2) / 2;
  return { k, x1, y1, x2: x1 + r, y2: y1, n: r, label: `raggio ${r} caselle · ${r * 2} m` };
}
function shapeSvg(s, tmp = false) {
  const c = safeColor(s.c || tt.color), P = v => v * CELL, attrs = `${tmp ? "" : `data-shape="${esc(s.id)}"`} stroke="${c}"`;
  const fill = s.nf ? "none" : c;
  const title = s.label ? `<title>${esc(s.label)}</title>` : "";
  if (s.k === "text") {
    const fs = P(clamp(num(s.fs) || .55, .2, 3)), lines = String(s.t || "").split("\n");
    return `<text ${tmp ? "" : `data-shape="${esc(s.id)}"`} class="d-text" x="${P(s.x1)}" y="${P(s.y1)}" font-size="${fs}" fill="${c}" style="stroke-width:${Math.max(2, fs * .14)}px">${lines.map((l, i) => `<tspan x="${P(s.x1)}" dy="${i ? fs * 1.15 : fs * .85}">${esc(l) || " "}</tspan>`).join("")}</text>`;
  }
  if (s.k === "free") return `<polyline ${attrs} class="d-free" points="${s.pts.map(([x, y]) => `${P(x)},${P(y)}`).join(" ")}">${title}</polyline>`;
  if (s.k === "ruler" && s.pts && s.pts.length > 2) return `<g ${attrs} class="d-line d-ruler"><polyline points="${s.pts.map(([x, y]) => `${P(x)},${P(y)}`).join(" ")}"/>
    ${s.pts.map(([x, y]) => `<circle fill="${c}" cx="${P(x)}" cy="${P(y)}" r="6"/>`).join("")}${title}</g>`;
  if (s.k === "line" || s.k === "ruler") return `<g ${attrs} class="d-line ${s.k === "ruler" ? "d-ruler" : ""}"><line x1="${P(s.x1)}" y1="${P(s.y1)}" x2="${P(s.x2)}" y2="${P(s.y2)}"/>
    <circle fill="${c}" cx="${P(s.x1)}" cy="${P(s.y1)}" r="6"/><circle fill="${c}" cx="${P(s.x2)}" cy="${P(s.y2)}" r="6"/>${title}</g>`;
  if (s.k === "circle") return `<circle ${attrs} class="d-area" fill="${fill}" cx="${P(s.x1)}" cy="${P(s.y1)}" r="${P(Math.abs(s.x2 - s.x1))}">${title}</circle>`;
  return `<rect ${attrs} class="d-area" fill="${fill}" x="${P(Math.min(s.x1, s.x2))}" y="${P(Math.min(s.y1, s.y2))}" width="${P(Math.abs(s.x2 - s.x1))}" height="${P(Math.abs(s.y2 - s.y1))}">${title}</rect>`;
}
// le misure si leggono anche dopo: passando il mouse sulla forma (title) e, per linee e righello, scritte accanto
const shapeTxt = s => (s.k === "line" || s.k === "ruler") && s.label
  ? `<text class="d-txt" x="${s.x2 * CELL + 10}" y="${s.y2 * CELL - 10}">${esc(s.label)}</text>` : "";
function renderDraw() {
  const m = curMap(), box = $("#tt-draw"); if (!m || !box) return;
  const L = curLayer(), pub = m.draw || [], gm = isGm() ? gmDrawRec(m).draw || [] : [];
  // prima il layer Map, poi il Token, poi (solo per i GM) il GM
  const all = [...pub.filter(s => shapeLayer(s) === "map").map(s => [s, "map"]), ...pub.filter(s => shapeLayer(s) === "token").map(s => [s, "token"]), ...gm.map(s => [s, "gm"])];
  // firma completa (non solo la lunghezza): una forma spostata ha la stessa lunghezza ma coordinate diverse
  const sel = tt.tool === "shift" ? tt.selShape : null;
  const sig = L + ":" + sel + ":" + JSON.stringify(all);
  if (box.dataset.sig !== sig) {
    box.innerHTML = all.map(([s, ly]) => `<g class="ly-${ly} ${ly === L ? "act" : ""} ${s.id === sel ? "sel" : ""}">${shapeSvg(s)}${shapeTxt(s)}</g>`).join("");
    box.dataset.sig = sig;
  }
  box.classList.toggle("erasing", tt.tool === "erase");
  box.classList.toggle("shifting", tt.tool === "shift");
}
function drawTmp(s) {
  const box = $("#tt-draw-tmp"); if (box) box.innerHTML = s ? shapeSvg({ ...s, c: s.k === "ruler" ? "#f3e600" : tt.color, nf: !tt.fill }, true) + shapeTxt(s) : "";
}
// forma selezionata con ✥ (solo se è ancora nel layer attivo e posso modificarla)
const selShape = () => { const s = tt.tool === "shift" && tt.selShape && layerShapes(curMap()).find(x => x.id === tt.selShape); return s && drawMine(s) ? s : null; };
const isArea = s => s && (s.k === "rect" || s.k === "square" || s.k === "circle");
function moveShape(s, dx, dy) {
  if (s.k === "free") return { ...s, pts: s.pts.map(([x, y]) => [r2(x + dx), r2(y + dy)]) };
  return { ...s, x1: r2(s.x1 + dx), y1: r2(s.y1 + dy), x2: r2(s.x2 + dx), y2: r2(s.y2 + dy) };
}
// colore e riempimento: valgono per le forme nuove e, con ✥, anche per quella selezionata
function setDrawColor(c) {
  tt.color = safeColor(c); ls.set("nc-draw-color", tt.color);
  const s = selShape();
  if (s) saveDraw(l => l.map(x => x.id === s.id ? { ...x, c: tt.color } : x)); else renderDrawBar();
}
function toggleFill() {
  const s = selShape();
  if (isArea(s)) { const nf = !s.nf; tt.fill = !nf; ls.set("nc-draw-fill", tt.fill); saveDraw(l => l.map(x => x.id === s.id ? { ...x, nf } : x)); return; }
  tt.fill = !tt.fill; ls.set("nc-draw-fill", tt.fill); renderDrawBar();
}
// piano della forma selezionata: nel suo layer l'ordine della lista è l'ordine di disegno (l'ultima sta sopra)
function shapeZ(how) {
  const s = selShape(); if (!s) return;
  saveDraw(l => {
    const i = l.findIndex(x => x.id === s.id); if (i < 0) return l;
    const out = l.filter(x => x.id !== s.id);
    const j = how === "front" ? out.length : how === "back" ? 0 : clamp(i + (how === "up" ? 1 : -1), 0, out.length);
    out.splice(j, 0, l[i]); return out;
  });
}
function drawLabel(ev, text) {
  const ruler = $("#tt-ruler"), wrap = $("#tt-wrap"); if (!ruler || !wrap) return;
  if (!text) { ruler.hidden = true; return; }
  const wr = wrap.getBoundingClientRect();
  ruler.hidden = false; ruler.textContent = text;
  ruler.style.left = ev.clientX - wr.left + 16 + "px"; ruler.style.top = ev.clientY - wr.top + 12 + "px";
}

// barra degli strumenti sopra la mappa (fuori dalla griglia, così non copre le prime caselle); si chiude con ▴
function drawBarHtml() {
  const open = ls.get("nc-tt-bar", true), cur = DRAW_TOOLS.find(t => t[0] === tt.tool) || DRAW_TOOLS[0];
  const tog = `<button type="button" class="tt-tool tt-bartog" data-action="tt-bar-toggle" aria-expanded="${open}" title="${open ? "Chiudi la barra degli strumenti" : "Apri la barra degli strumenti"}" aria-label="${open ? "Chiudi la barra degli strumenti" : "Apri la barra degli strumenti"}">${open ? "▴" : "▾"}</button>`;
  if (!open) return `${tog}<span class="tt-barmini" data-action="tt-bar-toggle" title="Strumento attivo: ${esc(cur[2])} · clicca per aprire la barra">${cur[1]} <small>Strumenti${curLayer() !== "token" ? ` · layer ${curLayer() === "map" ? "Map" : "GM"}` : ""}</small></span>`;
  return tog + drawBarFull();
}
function drawBarFull() {
  const draw = canDraw(), m = curMap(), L = curLayer(), mine = layerShapes(m, L).some(drawMine);
  const sel = selShape(), filled = isArea(sel) ? !sel.nf : tt.fill;
  const fillBtn = `<button type="button" class="tt-tool tt-fill ${filled ? "on" : ""}" data-action="tt-fill" aria-pressed="${filled}"
    title="${filled ? "Figure colorate dentro" : "Figure solo con il bordo"}${isArea(sel) ? " (vale per la figura selezionata)" : " (vale per le prossime figure)"}: clicca per cambiare">${filled ? "◼" : "◻"}</button>`;
  const layers = gmTools() ? `<span class="tt-layers" role="group" aria-label="Layer">${LAYERS.filter(([k]) => k !== "gm" || (isGm() && Store.gmReady)).map(([k, ic, tip]) => `<button type="button" class="tt-tool tt-ly ${L === k ? "on" : ""}" data-action="tt-layer" data-layer="${k}" title="${esc(tip)}" aria-label="${esc(tip)}">${ic}<small>${k === "token" ? "Token" : k === "map" ? "Map" : "GM"}</small></button>`).join("")}</span><span class="tt-sep"></span>` : "";
  const bgCtl = L === "map" && m && m.image ? `<span class="tt-sep"></span><button type="button" class="tt-tool tt-txt" data-action="tt-bg-fit" title="Rimetti l'immagine a coprire tutta la mappa">↺ Adatta</button>
    <label class="tt-chk" title="Acceso: l'immagine si sposta e si ridimensiona di casella in casella. Spento: libera"><input type="checkbox" data-bg-snap ${ls.get("nc-bg-snap", true) ? "checked" : ""}> griglia</label>
    <label class="tt-chk" title="Ridimensionando, l'immagine tiene le sue proporzioni"><input type="checkbox" data-bg-keep ${ls.get("nc-bg-keep", true) ? "checked" : ""}> proporzioni</label>` : "";
  return `${layers}${DRAW_TOOLS.filter(([k]) => draw || k === "move" || k === "ruler" || k === "ping" || k === "boom").map(([k, ic, tip]) => `<button type="button" class="tt-tool ${tt.tool === k ? "on" : ""}" data-action="tt-tool" data-tool="${k}" title="${esc(tip)}" aria-label="${esc(tip)}">${ic}</button>`).join("")}
    ${draw && (tt.tool === "text" || (sel && sel.k === "text")) ? `<span class="tt-sep"></span><span class="tt-tsize" role="group" aria-label="Dimensione della scritta">${TEXT_SIZES.map(([k, l, , tip]) => `<button type="button" class="tt-tool ${(sel && sel.k === "text" ? textSizeOf(sel) : tt.tsize) === k ? "on" : ""}" data-action="tt-tsize" data-s="${k}" title="Scritta ${tip.toLowerCase()}" aria-label="Scritta ${tip.toLowerCase()}">${l}</button>`).join("")}</span>` : ""}
    ${draw ? `<span class="tt-sep"></span>${DRAW_COLORS.map(c => `<button type="button" class="tt-color ${c === tt.color ? "on" : ""}" data-action="tt-color" data-c="${c}" style="--c:${c}" aria-label="Colore ${c}"></button>`).join("")}${fillBtn}
      ${sel ? `<span class="tt-sep"></span><span class="tt-zbar" title="Piano della forma selezionata nel suo layer">${[["back", "⤓", "Porta in fondo"], ["down", "↓", "Scendi di un piano"], ["up", "↑", "Sali di un piano"], ["front", "⤒", "Porta in primo piano"]]
        .map(([z, ic, tip]) => `<button type="button" class="tt-tool" data-action="tt-shape-z" data-z="${z}" title="${tip}" aria-label="${tip}">${ic}</button>`).join("")}</span>` : ""}
      <span class="tt-sep"></span><button type="button" class="tt-tool" data-action="tt-draw-undo" title="Annulla la mia ultima forma" ${mine ? "" : "disabled"}>↶</button>
      <button type="button" class="tt-tool" data-action="tt-draw-clear" title="${isGm() ? "Cancella tutti i disegni di questo layer" : "Cancella i miei disegni"}" ${mine ? "" : "disabled"}>🗑</button>` : ""}${bgCtl}`;
}
function renderDrawBar() {
  const bar = $("#tt-drawbar"), wrap = $("#tt-wrap");
  if (bar) bar.innerHTML = drawBarHtml();
  if (wrap) { wrap.classList.toggle("drawing", tt.tool !== "move"); ["token", "map", "gm"].forEach(l => wrap.classList.toggle("lay-" + l, curLayer() === l)); }
  renderDraw(); renderBgFrame();
}
function setTool(k) {
  if (tt.tool === "ruler" && k !== "ruler") rulerSend(null);   // il mio righello sparisce anche dagli schermi degli altri
  tt.tool = DRAW_TOOLS.some(t => t[0] === k) ? k : "move";
  tt.selShape = null; drawCur = null; drawTmp(null); drawLabel(null, "");
  if (tt.tool !== "boom") boomClear();
  renderDrawBar();
}
// fn riceve e restituisce le forme del layer attivo; le altre restano come sono
async function saveDraw(fn, L = curLayer()) {
  const m = curMap(); if (!m) return;
  if (L === "gm") {
    const rec = gmDrawRec(m);
    await saveRec("mapgm", { ...rec, gmOnly: true, draw: fn([...(rec.draw || [])]) });
  } else {
    // riparto dalla versione più recente della mappa, così non cancello le forme appena aggiunte da altri
    const cur = state.maps.find(x => x.id === m.id) || m, all = cur.draw || [];
    await saveMap({ ...cur, draw: [...all.filter(s => shapeLayer(s) !== L), ...fn(all.filter(s => shapeLayer(s) === L))] });
  }
  renderDrawBar();
}
async function drawUndo() {
  const list = layerShapes(curMap()), me = drawMe();
  let i = -1; for (let k = list.length - 1; k >= 0; k--) if (list[k].by === me || (isGm() && k === list.length - 1)) { i = k; break; }
  if (i >= 0) { const id = list[i].id; saveDraw(l => l.filter(s => s.id !== id)); }
}
async function drawClear() {
  const gm = isGm(), list = layerShapes(curMap());
  const n = gm ? list.length : list.filter(drawMine).length; if (!n) return;
  const name = { token: "Token", map: "Map", gm: "GM" }[curLayer()];
  if (!(await askConfirm(gm ? `Cancellare tutti i disegni del layer ${name} (${n})?` : `Cancellare i tuoi disegni (${n})?`))) return;
  saveDraw(l => gm ? [] : l.filter(s => !drawMine(s)));
}

// ---------- SCRITTE ----------
// m.draw: { k: "text", x1, y1 (angolo in alto a sinistra, in caselle), x2 = x1, y2 = y1, t (testo, anche su più righe), fs (altezza in caselle), c }
function textAsk(title, t0 = "", size0 = tt.tsize) {
  return new Promise(resolve => {
    const d = document.createElement("dialog");
    d.className = "modal narrow confirm tt-textdlg";
    d.innerHTML = `<form method="dialog">
      <div class="modal-head"><h2>// ${esc(title)}</h2></div>
      <div class="modal-body">
        <textarea name="t" rows="3" maxlength="200" placeholder="Scrivi qui (Invio per confermare, Maiusc + Invio per andare a capo)">${esc(t0)}</textarea>
        <div class="tt-textopt"><span class="sh-k">Dimensione</span>${TEXT_SIZES.map(([k, l, , tip]) => `<label class="chip-opt"><input type="radio" name="s" value="${k}" ${k === size0 ? "checked" : ""}> ${l} <small>${tip}</small></label>`).join("")}</div>
      </div>
      <div class="modal-foot"><button type="button" class="btn ghost small cyan left" data-c="no">Annulla</button><button type="submit" class="btn">Scrivi</button></div></form>`;
    // chiudo e rispondo subito (non aspetto l'evento «close», che alcuni browser mandano in ritardo)
    let done = false;
    const end = answer => { if (done) return; done = true; if (d.open) d.close(); d.remove(); resolve(answer); };
    const ta = $("textarea", d), f = $("form", d);
    ta.addEventListener("keydown", ev => { if (ev.key === "Enter" && !ev.shiftKey) { ev.preventDefault(); f.requestSubmit(); } });
    f.addEventListener("submit", ev => { ev.preventDefault(); const t = ta.value.replace(/\s+$/, "").slice(0, 200); end(t.trim() ? { t, s: f.elements.s.value } : null); });
    d.addEventListener("click", ev => { if (ev.target.closest("[data-c=no]") || ev.target === d) end(null); });
    d.addEventListener("cancel", ev => { ev.preventDefault(); end(null); });
    d.addEventListener("close", () => end(null));
    document.body.appendChild(d); d.showModal(); ta.focus(); ta.select();
  });
}
async function textNew(p) {
  const L = curLayer(), a = await textAsk("NUOVA SCRITTA"); if (!a) return;
  tt.tsize = a.s; ls.set("nc-text-size", a.s);
  const x = r2(Math.round(p.x * 2) / 2), y = r2(Math.round(p.y * 2) / 2);
  saveDraw(l => [...l, { k: "text", x1: x, y1: y, x2: x, y2: y, t: a.t, fs: textFs(a.s), id: NET.uid(), c: tt.color, by: drawMe(), ...(L === "map" ? { layer: "map" } : {}) }], L);
}
async function textEdit(id) {
  const s = layerShapes(curMap()).find(x => x.id === id); if (!s || s.k !== "text" || !drawMine(s)) return;
  const a = await textAsk("MODIFICA SCRITTA", s.t || "", textSizeOf(s)); if (!a) return;
  saveDraw(l => l.map(x => x.id === id ? { ...x, t: a.t, fs: textFs(a.s) } : x));
}
// dimensione: per le prossime scritte e, con ✥, per quella selezionata
function setTextSize(k) {
  if (!TEXT_SIZES.some(x => x[0] === k)) return;
  tt.tsize = k; ls.set("nc-text-size", k);
  const s = selShape();
  if (s && s.k === "text") saveDraw(l => l.map(x => x.id === s.id ? { ...x, fs: textFs(k) } : x)); else renderDrawBar();
}

// distanza (in caselle) dal punto p a un segmento, e forma più vicina al punto per la gomma
function segDist(p, ax, ay, bx, by) {
  const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy;
  const t = l2 ? clamp(((p.x - ax) * dx + (p.y - ay) * dy) / l2, 0, 1) : 0;
  return Math.hypot(p.x - (ax + t * dx), p.y - (ay + t * dy));
}
// riquadro (in caselle) di una scritta, stimato dal numero di caratteri
function textBox(s) {
  const fs = clamp(num(s.fs) || .55, .2, 3), lines = String(s.t || "").split("\n");
  return { x1: s.x1, y1: s.y1, x2: s.x1 + Math.max(...lines.map(l => l.length), 1) * fs * .62, y2: s.y1 + lines.length * fs * 1.15 };
}
function shapeDist(s, p) {
  if (s.k === "text") { const b = textBox(s); return Math.hypot(Math.max(b.x1 - p.x, 0, p.x - b.x2), Math.max(b.y1 - p.y, 0, p.y - b.y2)); }
  if (s.k === "free") return Math.min(...s.pts.slice(1).map((q, i) => segDist(p, s.pts[i][0], s.pts[i][1], q[0], q[1])));
  if (s.k === "line") return segDist(p, s.x1, s.y1, s.x2, s.y2);
  if (s.k === "circle") return Math.max(0, Math.hypot(p.x - s.x1, p.y - s.y1) - Math.abs(s.x2 - s.x1));
  const x1 = Math.min(s.x1, s.x2), x2 = Math.max(s.x1, s.x2), y1 = Math.min(s.y1, s.y2), y2 = Math.max(s.y1, s.y2);
  return Math.hypot(Math.max(x1 - p.x, 0, p.x - x2), Math.max(y1 - p.y, 0, p.y - y2));
}
function nearShape(list, p) {
  let best = null, bd = 0.5;
  for (const s of list) { const d = shapeDist(s, p); if (d <= bd) { best = s; bd = d; } }
  return best;
}

// gestione del puntatore: restituisce true se l'evento è del disegno (e la mappa non deve spostarsi)
function drawDown(ev, cellAt) {
  if (tt.tool === "move") return false;
  if (ev.pointerType === "mouse" && ev.button !== 0) return false;
  ev.preventDefault();
  if (tt.tool === "erase") {
    // la forma cliccata o, se le linee sono sottili da prendere, la più vicina entro mezza casella
    const el = ev.target.closest && ev.target.closest(".act [data-shape]"), list = layerShapes(curMap());
    const s = el ? list.find(x => x.id === el.dataset.shape) : nearShape(list, cellAt(ev));
    if (s && drawMine(s)) saveDraw(l => l.filter(x => x.id !== s.id)); else if (s) toast("Puoi cancellare solo le tue forme", "err");
    return true;
  }
  if (tt.tool === "shift") {
    const el = ev.target.closest && ev.target.closest(".act [data-shape]"), list = layerShapes(curMap()), p = cellAt(ev);
    const s = el ? list.find(x => x.id === el.dataset.shape) : nearShape(list, p);
    if (!s) { if (tt.selShape) { tt.selShape = null; renderDrawBar(); } return true; }
    if (!drawMine(s)) { toast("Puoi spostare solo le tue forme", "err"); return true; }
    tt.selShape = s.id; renderDrawBar();
    const g = $(`#tt-draw [data-shape="${CSS.escape(s.id)}"]`);
    drawCur = { k: "shift", s, a: p, dx: 0, dy: 0, g: g && g.parentNode, id: ev.pointerId };
    try { $("#tt-wrap").setPointerCapture(ev.pointerId); } catch {}
    return true;
  }
  if (tt.tool === "text") {
    if (!canDraw()) return true;
    const p = cellAt(ev), el = ev.target.closest && ev.target.closest(".act [data-shape]"), list = layerShapes(curMap());
    const s = el ? list.find(x => x.id === el.dataset.shape) : null, mine = s && s.k === "text" && drawMine(s) ? s : list.filter(x => x.k === "text" && drawMine(x)).find(x => shapeDist(x, p) === 0);
    if (mine) textEdit(mine.id); else textNew(p);
    return true;
  }
  if (tt.tool === "ping") { const p = cellAt(ev); drawCur = { k: "ping", a: p, b: p, id: ev.pointerId }; try { $("#tt-wrap").setPointerCapture(ev.pointerId); } catch {} return true; }
  if (tt.tool === "boom") { const p = cellAt(ev); drawCur = { k: "boom", a: p, b: p, id: ev.pointerId }; try { $("#tt-wrap").setPointerCapture(ev.pointerId); } catch {} boomAim(p, ev); return true; }
  if (tt.tool !== "ruler" && !canDraw()) return true;
  const p = cellAt(ev);
  drawCur = { k: tt.tool, a: p, b: p, pts: [[p.x, p.y]], id: ev.pointerId };
  try { $("#tt-wrap").setPointerCapture(ev.pointerId); } catch {}
  drawTmp(drawShape(drawCur.k, p, p, drawCur.pts));
  return true;
}
function drawMove(ev, cellAt) {
  if (!drawCur) return false;
  const p = cellAt(ev), d = drawCur; d.b = p;
  if (d.k === "shift") {
    // a caselle intere (così rettangoli e linee restano sulla griglia), a mezze caselle per cerchi e matita
    const step = d.s.k === "circle" || d.s.k === "free" || d.s.k === "text" ? 0.5 : 1, snap = v => Math.round(v / step) * step;
    d.dx = snap(p.x - d.a.x); d.dy = snap(p.y - d.a.y);
    if (d.g) d.g.setAttribute("transform", `translate(${d.dx * CELL} ${d.dy * CELL})`);
    drawLabel(ev, d.dx || d.dy ? sqLabel(Math.max(Math.abs(Math.round(d.dx)), Math.abs(Math.round(d.dy)))) : "");
    return true;
  }
  if (d.k === "boom") { boomAim(p, ev); return true; }
  if (d.k === "ping") {
    const r = pingR(d.a, p);
    drawTmp(r ? { k: "circle", x1: d.a.x, y1: d.a.y, x2: d.a.x + r, y2: d.a.y } : null); drawLabel(ev, r ? `ping · raggio ${r} caselle · ${r * 2} m` : "");
    return true;
  }
  if (d.k === "free") { const [lx, ly] = d.pts[d.pts.length - 1]; if (Math.hypot(p.x - lx, p.y - ly) > 0.12) d.pts.push([p.x, p.y]); }
  const s = d.k === "ruler" ? rulerShape(d.a, d.wp, p) : drawShape(d.k, d.a, p, d.pts);
  drawTmp(s); drawLabel(ev, s.label || "");
  if (d.k === "ruler") rulerSend(s);
  return true;
}
function drawUp(ev, cancel) {
  if (!drawCur) return false;
  const d = drawCur; drawCur = null;
  if (d.k === "shift") {
    drawLabel(ev, "");
    if (cancel || (!d.dx && !d.dy)) { if (d.g) d.g.removeAttribute("transform"); return true; }
    const { dx, dy } = d, id = d.s.id;
    saveDraw(l => l.map(x => x.id === id ? moveShape(x, dx, dy) : x));
    return true;
  }
  if (d.k === "ping") { drawTmp(null); drawLabel(ev, ""); if (!cancel) pingAt(d.a, pingR(d.a, d.b)); return true; }
  if (d.k === "boom") { drawLabel(ev, ""); if (cancel) boomShow(); else boomSet(d.b); return true; }
  // il righello sparisce quando lasci il tasto, per te e per gli altri
  if (d.k === "ruler") { drawTmp(null); drawLabel(ev, ""); rulerSend(null); return true; }
  drawTmp(null); drawLabel(ev, "");
  if (cancel) return true;
  const s = drawShape(d.k, d.a, d.b, d.pts);
  const empty = d.k === "free" ? s.pts.length < 2 : d.k === "circle" ? !s.n : d.k === "line" ? s.x1 === s.x2 && s.y1 === s.y2 : !s.n;
  if (empty) return true;
  // la matita tiene al massimo 400 punti
  if (s.pts && s.pts.length > 400) { const step = Math.ceil(s.pts.length / 400); s.pts = s.pts.filter((_, i) => i % step === 0 || i === s.pts.length - 1); }
  const L = curLayer();
  saveDraw(l => [...l, { ...s, id: NET.uid(), c: tt.color, by: drawMe(), ...(!tt.fill && (s.k === "rect" || s.k === "square" || s.k === "circle") ? { nf: true } : {}), ...(L === "map" ? { layer: "map" } : {}) }], L);
  return true;
}


// ---------- immagine di sfondo: posizione e misura (m.bg = { x, y, w, h } in caselle) ----------
// Sul layer Map, con ✋, l'immagine ha una cornice: trascinala per spostarla, tira gli angoli per ridimensionarla.
const bgOf = m => { const { W, H } = mapSize(m), b = m.bg || {}; return b.w > 0 && b.h > 0 ? { x: num(b.x), y: num(b.y), w: num(b.w), h: num(b.h) } : { x: 0, y: 0, w: W, h: H }; };
function placeBg(img, b) {
  if (!img) return;
  Object.assign(img.style, { position: "absolute", left: b.x * CELL + "px", top: b.y * CELL + "px", width: b.w * CELL + "px", height: b.h * CELL + "px" });
}
function renderBgFrame() {
  const m = curMap(), board = $("#tt-board"); if (!m || !board) return;
  let f = $("#tt-bgframe");
  const on = curLayer() === "map" && tt.tool === "move" && !!m.image && gmTools();
  if (!on) { if (f) f.remove(); return; }
  if (!f) {
    f = document.createElement("div"); f.id = "tt-bgframe"; f.className = "tt-bgframe";
    f.innerHTML = ["nw", "ne", "sw", "se"].map(h => `<span class="bg-h ${h}" data-h="${h}"></span>`).join("") + `<span class="bg-size"></span>`;
    board.appendChild(f);
  }
  const b = tt.bgDrag ? tt.bgDrag.b : bgOf(m);
  Object.assign(f.style, { left: b.x * CELL + "px", top: b.y * CELL + "px", width: b.w * CELL + "px", height: b.h * CELL + "px" });
  $(".bg-size", f).textContent = `${r2(b.w)} × ${r2(b.h)} caselle`;
}
function bgDown(ev, cellAt) {
  const f = ev.target.closest && ev.target.closest("#tt-bgframe"); if (!f) return false;
  if (ev.pointerType === "mouse" && ev.button !== 0) return false;
  ev.preventDefault();
  const m = curMap(), img = $("#tt-bg img"), b = bgOf(m), h = ev.target.dataset && ev.target.dataset.h;
  const ratio = img && img.naturalWidth ? img.naturalHeight / img.naturalWidth : b.h / b.w;
  tt.bgDrag = { h: h || "move", p0: cellAt(ev), b0: b, b: { ...b }, ratio };
  try { $("#tt-wrap").setPointerCapture(ev.pointerId); } catch {}
  return true;
}
function bgMove(ev, cellAt) {
  const d = tt.bgDrag; if (!d) return false;
  const p = cellAt(ev), dx = p.x - d.p0.x, dy = p.y - d.p0.y, o = d.b0;
  // griglia: posizione e lati agganciati alle caselle intere; altrimenti liberi
  const snap = ls.get("nc-bg-snap", true), S = v => snap ? Math.round(v) : v;
  if (d.h === "move") d.b = { ...o, x: S(o.x + dx), y: S(o.y + dy) };
  else {
    // l'angolo opposto resta fermo
    let x1 = o.x, y1 = o.y, x2 = o.x + o.w, y2 = o.y + o.h;
    if (d.h.includes("w")) x1 = S(x1 + dx); else x2 = S(x2 + dx);
    if (d.h.includes("n")) y1 = S(y1 + dy); else y2 = S(y2 + dy);
    let w = Math.max(1, x2 - x1), h = Math.max(1, y2 - y1);
    if (ls.get("nc-bg-keep", true)) h = Math.max(1, snap ? Math.round(w * d.ratio) : w * d.ratio);
    d.b = { x: d.h.includes("w") ? o.x + o.w - w : o.x, y: d.h.includes("n") ? o.y + o.h - h : o.y, w, h };
  }
  placeBg($("#tt-bg img"), d.b); renderBgFrame();
  return true;
}
function bgUp(ev, cancel) {
  const d = tt.bgDrag; if (!d) return false;
  tt.bgDrag = null;
  const m = curMap();
  if (cancel || !m) { placeBg($("#tt-bg img"), bgOf(m)); renderBgFrame(); return true; }
  const b = { x: r2(d.b.x), y: r2(d.b.y), w: r2(d.b.w), h: r2(d.b.h) };
  saveMap({ ...(state.maps.find(x => x.id === m.id) || m), bg: b });
  return true;
}
function bgFit() {
  const m = curMap(); if (!m) return;
  const { bg, ...rest } = state.maps.find(x => x.id === m.id) || m;
  saveMap(rest);
}

// ---------- PING, RIGHELLO CONDIVISO E MENÙ DEL TASTO DESTRO ----------
// Ping e righello non si salvano: passano sul canale in tempo reale e li vede chi guarda la stessa mappa.
// Su una mappa nascosta ai giocatori non si mandano.
tt.rulers = {};
const fxShared = m => !!m && !m.hidden;
const fxWho = () => { const e = rollAs(); return e ? e.name : Store.user ? Store.user.split("@")[0] : ""; };
// raggio del ping trascinato: a mezze caselle; sotto mezza casella è un ping su un punto
const pingR = (a, b) => { const r = Math.round(Math.hypot(b.x - a.x, b.y - a.y) * 2) / 2; return r >= 1 ? r : 0; };
function pingAt(p, r = 0, send = true, who = "", c = "") {
  const m = curMap(), box = $("#tt-fx .fx-pings"); if (!m) return;
  const x = r2(num(p.x)), y = r2(num(p.y)), rr = clamp(r2(num(r)), 0, 60), col = safeColor(c || tt.color), P = v => v * CELL;
  if (send && fxShared(m)) Store.send({ t: "ping", map: m.id, x, y, r: rr, c: col, who: fxWho() });
  if (!box) return;
  const g = document.createElementNS("http://www.w3.org/2000/svg", "g");
  g.setAttribute("class", "fx-ping" + (rr ? " area" : "")); g.style.setProperty("--pc", col);
  g.innerHTML = (rr ? `<circle class="a" cx="${P(x)}" cy="${P(y)}" r="${P(rr)}"/>` : `<circle class="r1" cx="${P(x)}" cy="${P(y)}" r="${CELL * .7}"/><circle class="r2" cx="${P(x)}" cy="${P(y)}" r="${CELL * .7}"/>`)
    + `<circle class="dot" cx="${P(x)}" cy="${P(y)}" r="7"/>` + (who ? `<text x="${P(x)}" y="${P(y - (rr || .7)) - 10}">${esc(who)}</text>` : "");
  box.appendChild(g);
  setTimeout(() => g.remove(), 3600);
}
// ---------- GRANATA ----------
// Esplosivi del manuale: colpiscono tutti in un'area di 10 × 10 m, cioè 5 × 5 caselle da 2 m attorno alla casella scelta.
// Come il ping, non si salva: passa sul canale in tempo reale ({ t: "boom", map, x, y, who }).
const BOOM_R = 2;   // caselle attorno al centro
const boomCell = p => ({ x: Math.floor(num(p.x)), y: Math.floor(num(p.y)) });
// token toccati dall'area (anche solo in parte); ognuno vede solo i token che ha
function boomHits(m, c) {
  const x0 = c.x - BOOM_R, y0 = c.y - BOOM_R, x1 = c.x + BOOM_R + 1, y1 = c.y + BOOM_R + 1;
  return mapTokens(m).filter(t => { const s = tokSize(t), tx = num(t.x), ty = num(t.y); return tx < x1 && tx + s > x0 && ty < y1 && ty + s > y0; });
}
// mira: l'area segue il mouse; il clic la posiziona (tt.boom) e si conferma con «💥 Esplodi»
tt.boom = null;
const boomAimSvg = (c, fixed, who = "") => { const P = v => v * CELL;
  return `<rect class="fx-boom-aim ${fixed ? "set" : ""}" x="${P(c.x - BOOM_R)}" y="${P(c.y - BOOM_R)}" width="${P(BOOM_R * 2 + 1)}" height="${P(BOOM_R * 2 + 1)}"/><circle class="fx-boom-dot" cx="${P(c.x + .5)}" cy="${P(c.y + .5)}" r="8"/>`
    + (who ? `<text class="fx-boom-who" x="${P(c.x + .5)}" y="${P(c.y - BOOM_R) - 10}">💣 ${esc(who)}</text>` : ""); };
function boomAim(p, ev, fixed = false) {
  const c = boomCell(p), box = $("#tt-draw-tmp"), n = boomHits(curMap(), c).length;
  if (box) box.innerHTML = boomAimSvg(c, fixed);
  if (ev) drawLabel(ev, `💣 10 × 10 m${n ? ` · ${n} token nell'area` : ""}`);
  boomAimSend(c, fixed);
}
// la mia mira agli altri: solo quando cambia casella o la posiziono (al massimo ogni 80 ms); c = null = toglila
let aimLast = 0, aimTimer = null, aimSig = "";
function boomAimSend(c, fixed = false) {
  const m = curMap(); if (!fxShared(m)) return;
  const sig = c ? `${m.id}:${c.x}:${c.y}:${fixed ? 1 : 0}` : "";
  if (sig === aimSig) return; aimSig = sig;
  const msg = c ? { t: "boomaim", map: m.id, by: drawMe(), who: fxWho(), x: c.x, y: c.y, set: !!fixed } : { t: "boomaim", map: m.id, by: drawMe(), clear: true };
  clearTimeout(aimTimer);
  const go = () => { aimLast = Date.now(); Store.send(msg); };
  if (!c || fixed || Date.now() - aimLast > 80) go(); else aimTimer = setTimeout(go, 80);
}
// le mire degli altri: spariscono con l'esplosione, con «Annulla» o dopo un po' senza notizie
tt.aims = {};
function boomAimLive(msg) {
  const by = String(msg.by || ""); if (!by || by === drawMe()) return;
  if (msg.clear) delete tt.aims[by];
  else tt.aims[by] = { map: String(msg.map || ""), who: String(msg.who || "").slice(0, 40), x: Math.floor(num(msg.x)), y: Math.floor(num(msg.y)), set: !!msg.set, at: Date.now() };
  if (onTable()) renderFx();
}
// passando il mouse con la granata in mano (finché non l'hai posizionata)
function boomHover(ev, cellAt) {
  if (tt.tool !== "boom" || tt.boom || drawCur) return false;
  boomAim(cellAt(ev), ev); return true;
}
function boomSet(p) {
  tt.boom = boomCell(p); boomShow();
}
function boomShow() {
  const ask = $("#tt-boom-ask"), m = curMap();
  if (!tt.boom || !m) { if (ask) ask.hidden = true; return; }
  boomAim(tt.boom, null, true);
  const hits = boomHits(m, tt.boom);
  if (ask) { ask.hidden = false; ask.innerHTML = `<span>💣 Area 10 × 10 m · ${hits.length ? `<b>${hits.length}</b> token<span class="boom-names">: ${esc(hits.slice(0, 4).map(tokName).join(", "))}${hits.length > 4 ? ` e altri ${hits.length - 4}` : ""}</span>` : "nessun token"} <small class="boom-names">· clicca altrove per spostarla</small></span>
    <button type="button" class="btn small" data-action="tt-boom-go">💥 Esplodi</button><button type="button" class="btn ghost small" data-action="tt-boom-x">✕ Annulla</button>`; }
}
function boomClear() {
  tt.boom = null; const ask = $("#tt-boom-ask"); if (ask) ask.hidden = true;
  if (tt.tool === "boom" || !drawCur) drawTmp(null);
  boomAimSend(null);
}
function boomGo() {
  if (!tt.boom) return;
  const c = tt.boom; boomClear(); boomAt({ x: c.x, y: c.y });
}
function boomAt(p, send = true, who = "") {
  const m = curMap(), box = $("#tt-fx .fx-pings"); if (!m) return;
  const c = boomCell(p), P = v => v * CELL, cx = P(c.x + .5), cy = P(c.y + .5);
  if (send && fxShared(m)) Store.send({ t: "boom", map: m.id, x: c.x, y: c.y, who: fxWho(), by: drawMe() });
  const hits = boomHits(m, c);
  if (send) toast(`💣 Esplosione${hits.length ? `: ${hits.map(tokName).join(", ")}` : ": nessun token nell'area"}`);
  if (!box) return;
  const g = document.createElementNS("http://www.w3.org/2000/svg", "g");
  g.setAttribute("class", "fx-boom");
  g.innerHTML = who ? `<text x="${cx}" y="${P(c.y - BOOM_R) - 10}">💣 ${esc(who)}</text>` : "";
  box.appendChild(g);
  boomFx(cx, cy);
  // i token colpiti lampeggiano per qualche secondo
  const els = hits.map(t => $(`.tt-token[data-tok="${CSS.escape(t.id)}"]`)).filter(Boolean);
  els.forEach(el => el.classList.add("boom-hit"));
  setTimeout(() => { g.remove(); els.forEach(el => el.classList.remove("boom-hit")); }, 4500);
}
// ---------- esplosione: particelle su un canvas sopra la mappa ----------
// lampo, palla di fuoco, onda d'urto, scintille, detriti, fumo, braci e bruciatura che resta qualche secondo.
// Il canvas sta nelle coordinate della mappa (si ingrandisce con lo zoom) e sparisce da solo.
function boomFx(cx, cy) {
  const board = $("#tt-board"); if (!board) return;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const R = CELL * 4.5, S = R * 2, q = clamp((window.devicePixelRatio || 1) * (tt.zoom || 1), .6, 2);
  const cv = document.createElement("canvas");
  cv.className = "fx-boom-cv"; cv.width = Math.round(S * q); cv.height = Math.round(S * q);
  cv.style.cssText = `left:${cx - R}px;top:${cy - R}px;width:${S}px;height:${S}px`;
  board.appendChild(cv);
  const g = cv.getContext("2d"); g.scale(q, q);
  const rnd = (a, b) => a + Math.random() * (b - a), O = R;   // O = centro nel canvas
  const out = (sp, a = rnd(0, Math.PI * 2)) => ({ vx: Math.cos(a) * sp, vy: Math.sin(a) * sp });
  const fire = [], sparks = [], smoke = [], debris = [], embers = [];
  for (let i = 0; i < (reduce ? 0 : 54); i++) fire.push({ x: O, y: O, ...out(rnd(90, 520)), r: rnd(16, 32), g: rnd(55, 120), life: rnd(.55, 1.3), t: -rnd(0, .1), h: rnd(-1, 1) });
  for (let i = 0; i < (reduce ? 0 : 60); i++) sparks.push({ x: O, y: O, ...out(rnd(260, 760)), life: rnd(.25, .7), t: 0, w: rnd(1, 2.6) });
  for (let i = 0; i < (reduce ? 0 : 26); i++) smoke.push({ x: O + rnd(-20, 20), y: O + rnd(-20, 20), ...out(rnd(25, 110)), r: rnd(26, 46), g: rnd(22, 48), life: rnd(2.2, 3.4), t: -rnd(.12, .45), s: rnd(.4, .65) });
  for (let i = 0; i < (reduce ? 0 : 14); i++) debris.push({ x: O, y: O, ...out(rnd(150, 420)), a: rnd(0, 6), va: rnd(-12, 12), z: rnd(3, 7), life: rnd(.6, 1.1), t: 0 });
  for (let i = 0; i < (reduce ? 0 : 30); i++) embers.push({ x: O, y: O, ...out(rnd(30, 200)), life: rnd(1.2, 2.6), t: -rnd(.05, .3), f: rnd(0, 6) });
  const T = reduce ? 1.2 : 4.2, t0 = performance.now();
  // colore del fuoco con l'età: bianco → giallo → arancione → rosso → fumo scuro
  const fireCol = k => k < .15 ? [255, 255, 235] : k < .35 ? [255, 215, 90] : k < .6 ? [255, 130, 35] : k < .85 ? [200, 50, 20] : [70, 40, 35];
  const blob = (x, y, r, [cr, cg, cb], a) => { const gr = g.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, `rgba(${cr},${cg},${cb},${a})`); gr.addColorStop(.45, `rgba(${cr},${cg},${cb},${a * .55})`); gr.addColorStop(1, `rgba(${cr},${cg},${cb},0)`);
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); };
  let last = t0, dt = 0;
  // attrito che non dipende dai fotogrammi al secondo
  const damp = (p, k) => { const f = Math.exp(-k * dt); p.vx *= f; p.vy *= f; };
  const frame = now => {
    const t = (now - t0) / 1000; dt = Math.min(.05, (now - last) / 1000); last = now;
    g.clearRect(0, 0, S, S);
    // bruciatura a terra: resta e sfuma alla fine
    const scA = Math.min(1, t / .25) * (t > T - 1 ? Math.max(0, (T - t) / 1) : 1);
    if (scA > 0) { g.globalCompositeOperation = "source-over"; const gr = g.createRadialGradient(O, O, 0, O, O, CELL * 1.7);
      gr.addColorStop(0, `rgba(10,6,4,${.75 * scA})`); gr.addColorStop(.6, `rgba(25,14,8,${.45 * scA})`); gr.addColorStop(1, "rgba(25,14,8,0)");
      g.fillStyle = gr; g.beginPath(); g.arc(O, O, CELL * 1.7, 0, Math.PI * 2); g.fill(); }
    // fumo (sotto il fuoco)
    g.globalCompositeOperation = "source-over";
    for (const p of smoke) { p.t += dt; if (p.t < 0 || p.t > p.life) continue; const k = p.t / p.life;
      p.x += p.vx * dt; p.y += p.vy * dt; damp(p, .8); p.r += p.g * dt;
      blob(p.x, p.y, p.r, [45, 42, 46], p.s * Math.sin(Math.PI * Math.min(1, k * 1.15))); }
    // detriti
    for (const p of debris) { p.t += dt; if (p.t > p.life) continue; const k = p.t / p.life;
      p.x += p.vx * dt; p.y += p.vy * dt; damp(p, 2.6); p.a += p.va * dt;
      g.save(); g.translate(p.x, p.y); g.rotate(p.a); g.fillStyle = `rgba(30,24,20,${1 - k})`; g.fillRect(-p.z / 2, -p.z / 2, p.z, p.z * .7); g.restore(); }
    g.globalCompositeOperation = "lighter";
    // lampo iniziale
    if (t < .35) blob(O, O, CELL * (1.2 + t * 7), [255, 245, 210], (1 - t / .35) * .95);
    // onde d'urto
    for (const [d, w, a] of [[0, 9, .8], [.08, 4, .45]]) { const k = (t - d) / .55; if (k <= 0 || k >= 1) continue;
      const rr = CELL * .4 + (R - CELL * .4) * (1 - Math.pow(1 - k, 3));
      g.strokeStyle = `rgba(255,220,150,${a * (1 - k)})`; g.lineWidth = w * (1 - k) + 1; g.beginPath(); g.arc(O, O, rr, 0, Math.PI * 2); g.stroke(); }
    // palla di fuoco
    for (const p of fire) { p.t += dt; if (p.t < 0 || p.t > p.life) continue; const k = p.t / p.life;
      p.x += p.vx * dt; p.y += p.vy * dt; damp(p, 3.2); p.r += p.g * dt * (1 - k);
      blob(p.x, p.y, p.r, fireCol(Math.min(1, k + p.h * .08)), (1 - k) * .62); }
    // scintille: scie veloci che rallentano
    for (const p of sparks) { p.t += dt; if (p.t > p.life) continue; const k = p.t / p.life;
      const x0 = p.x, y0 = p.y; p.x += p.vx * dt; p.y += p.vy * dt; damp(p, 4);
      g.strokeStyle = `rgba(255,${200 + Math.round(55 * (1 - k))},120,${1 - k})`; g.lineWidth = p.w;
      g.beginPath(); g.moveTo(x0 - p.vx * .03, y0 - p.vy * .03); g.lineTo(p.x, p.y); g.stroke(); }
    // braci che tremolano
    for (const p of embers) { p.t += dt; if (p.t < 0 || p.t > p.life) continue; const k = p.t / p.life;
      p.x += p.vx * dt; p.y += p.vy * dt; damp(p, 1.6);
      const a = (1 - k) * (.55 + .45 * Math.sin(p.f + t * 22)); g.fillStyle = `rgba(255,${120 + Math.round(80 * (1 - k))},40,${a})`;
      g.beginPath(); g.arc(p.x, p.y, 1.8, 0, Math.PI * 2); g.fill(); }
    g.globalCompositeOperation = "source-over";
    if (t < T && cv.isConnected) requestAnimationFrame(frame); else cv.remove();
  };
  requestAnimationFrame(frame);
  // la mappa trema un attimo
  const sz = $("#tt-sizer");
  if (sz && !reduce) { sz.classList.remove("boom-shake"); void sz.offsetWidth; sz.classList.add("boom-shake"); setTimeout(() => sz.classList.remove("boom-shake"), 500); }
}
// il mio righello agli altri (al massimo ogni 80 ms; final = posizione finale, s = null = toglilo)
let rulerLast = 0, rulerTimer = null;
function rulerSend(s, final = false) {
  const m = curMap(); if (!fxShared(m)) return;
  const msg = s ? { t: "ruler", map: m.id, by: drawMe(), who: fxWho(), s: { x1: s.x1, y1: s.y1, x2: s.x2, y2: s.y2, label: s.label, ...(s.pts && s.pts.length > 2 ? { pts: s.pts } : {}) } } : { t: "ruler", map: m.id, by: drawMe(), clear: true };
  clearTimeout(rulerTimer);
  const go = () => { rulerLast = Date.now(); Store.send(msg); };
  if (final || !s || Date.now() - rulerLast > 80) go(); else rulerTimer = setTimeout(go, 80);
}
function rulerLive(msg) {
  const by = String(msg.by || ""); if (!by || by === drawMe()) return;
  if (msg.clear) delete tt.rulers[by];
  else { const q = msg.s || {}; tt.rulers[by] = { map: String(msg.map || ""), who: String(msg.who || "").slice(0, 40), at: Date.now(),
    s: { x1: num(q.x1), y1: num(q.y1), x2: num(q.x2), y2: num(q.y2), label: String(q.label || "").slice(0, 60),
      ...(Array.isArray(q.pts) ? { pts: q.pts.slice(0, 20).map(v => [num((v || [])[0]), num((v || [])[1])]) } : {}) } }; }
  if (onTable()) renderFx();
}
function renderFx() {
  const box = $("#tt-fx .fx-rulers"), m = curMap(); if (!box || !m) return;
  if (tt.boom) boomShow();
  box.innerHTML = Object.values(tt.rulers).filter(x => x.map === m.id).map(x => shapeSvg({ ...x.s, k: "ruler", c: "#f3e600" }, true)
    + shapeTxt({ ...x.s, k: "ruler", label: `${x.who ? x.who + " · " : ""}${x.s.label}` })).join("")
    + Object.values(tt.aims).filter(x => x.map === m.id).map(x => boomAimSvg(x, x.set, x.who || "?")).join("");
}
// i righelli degli altri spariscono dopo 15 secondi senza movimenti; le mire dopo 15 s (2 minuti se posizionate)
setInterval(() => {
  const old = Object.keys(tt.rulers).filter(k => Date.now() - tt.rulers[k].at > 15000);
  const oldA = Object.keys(tt.aims).filter(k => Date.now() - tt.aims[k].at > (tt.aims[k].set ? 120000 : 15000));
  if (old.length || oldA.length) { old.forEach(k => delete tt.rulers[k]); oldA.forEach(k => delete tt.aims[k]); if (onTable()) renderFx(); }
}, 2000);

// menù del tasto destro: cosa si può fare sul token, sulla forma o sul punto cliccato
function closeCtx() { const c = $("#tt-ctx"); if (c) c.remove(); }
function openCtx(ev, p) {
  closeCtx();
  const m = curMap(); if (!m) return;
  const el = ev.target.closest(".tt-token"), t = el && state.tokens.find(x => x.id === el.dataset.tok);
  const shape = !t && canDraw() ? nearShape(layerShapes(m), p) : null;
  const B = (action, label, attrs = "", cls = "") => `<button type="button" class="ctx-it ${cls}" role="menuitem" data-action="${action}" ${attrs}>${label}</button>`;
  const items = [];
  if (t) {
    selectToken(t.id);
    const e = tokEntry(t), gm = gmTools() && tokLayer(t) === curLayer();
    items.push(`<div class="ctx-h">${esc(tokName(t))}</div>`);
    if (e && isPerson(e)) items.push(B("open-entry-tab", "📄 Scheda", `data-id="${esc(e.id)}" data-tab="sheet"`));
    if (gm) items.push(B("tt-size", "➕ Ingrandisci", `data-d="1"`) + B("tt-size", "➖ Riduci", `data-d="-1"`) + B("tt-z", "⤒ In primo piano", `data-z="front"`) + B("tt-z", "⤓ In fondo", `data-z="back"`));
    if (gm && !tokSheet(t)) items.push(B("tt-dup", "⧉ Duplica"));
    if (gm) items.push(B("tt-edit-token", "✎ Modifica") + B("tt-del-token", "🗑 Rimuovi", "", "danger"));
  } else if (shape && drawMine(shape)) {
    const id = `data-id="${esc(shape.id)}"`;
    items.push(`<div class="ctx-h">${esc(shape.label || "Disegno")}</div>`);
    if (shape.k === "text") items.push(B("tt-shape", "✎ Modifica testo", `${id} data-op="edit"`));
    if (isArea(shape) || shape.k === "text") items.push(B("tt-shape", "➕ Ingrandisci", `${id} data-op="grow"`) + B("tt-shape", "➖ Riduci", `${id} data-op="shrink"`));
    items.push(B("tt-shape", "🎨 Colore attuale", `${id} data-op="color"`) + B("tt-shape", "⤒ In primo piano", `${id} data-op="front"`) + B("tt-shape", "⤓ In fondo", `${id} data-op="back"`) + B("tt-shape", "🗑 Elimina", `${id} data-op="del"`, "danger"));
  }
  items.push(B("tt-ping-here", "📍 Ping qui", `data-x="${r2(p.x)}" data-y="${r2(p.y)}"`));
  items.push(B("tt-boom-here", "💣 Granata qui…", `data-x="${r2(p.x)}" data-y="${r2(p.y)}"`));
  const menu = document.createElement("div");
  menu.id = "tt-ctx"; menu.className = "tt-ctx"; menu.setAttribute("role", "menu");
  menu.innerHTML = items.join("");
  document.body.appendChild(menu);
  const w = menu.offsetWidth, h = menu.offsetHeight;
  menu.style.left = clamp(ev.clientX, 4, innerWidth - w - 4) + "px"; menu.style.top = clamp(ev.clientY, 4, innerHeight - h - 4) + "px";
  menu.addEventListener("click", ev2 => { if (ev2.target.closest(".ctx-it")) setTimeout(closeCtx); });
  const first = menu.querySelector(".ctx-it"); if (first) first.focus({ preventScroll: true });
}
// fuori dal menù, Esc, rotella o cambio pagina: si chiude
document.addEventListener("pointerdown", ev => { if (!ev.target.closest || !ev.target.closest("#tt-ctx")) closeCtx(); }, true);
document.addEventListener("keydown", ev => { if (ev.key === "Escape") closeCtx(); });
window.addEventListener("wheel", () => closeCtx(), { passive: true });
window.addEventListener("hashchange", closeCtx);
// operazioni su una forma dal menù: ingrandire e ridurre le aree, colore, piano, eliminare
function shapeOp(id, op) {
  const s = layerShapes(curMap()).find(x => x.id === id); if (!s || !drawMine(s) || !canDraw()) return;
  if (op === "del") return saveDraw(l => l.filter(x => x.id !== id));
  if (op === "color") return saveDraw(l => l.map(x => x.id === id ? { ...x, c: tt.color } : x));
  if (op === "front" || op === "back") return saveDraw(l => { const x = l.find(y => y.id === id), o = l.filter(y => y.id !== id); return op === "front" ? [...o, x] : [x, ...o]; });
  if (op === "edit" && s.k === "text") return textEdit(id);
  const d = op === "grow" ? 1 : -1;
  if (s.k === "text") {
    const i = clamp(TEXT_SIZES.findIndex(x => x[0] === textSizeOf(s)) + d, 0, TEXT_SIZES.length - 1);
    return saveDraw(l => l.map(x => x.id === id ? { ...x, fs: TEXT_SIZES[i][2] } : x));
  }
  if (s.k === "circle") {
    const r = Math.max(0.5, Math.abs(s.x2 - s.x1) + d * 0.5), n = drawShape("circle", { x: s.x1, y: s.y1 }, { x: s.x1 + r, y: s.y1 });
    return saveDraw(l => l.map(x => x.id === id ? { ...x, x2: n.x2, y2: n.y2, n: n.n, label: n.label } : x));
  }
  if (s.k === "rect" || s.k === "square") {
    // si allarga o si stringe di una casella per lato, attorno al centro
    const x1 = Math.min(s.x1, s.x2) - d, y1 = Math.min(s.y1, s.y2) - d, x2 = Math.max(s.x1, s.x2) + d, y2 = Math.max(s.y1, s.y2) + d;
    if (x2 - x1 < 1 || y2 - y1 < 1) return;
    const n = drawShape(s.k, { x: x1, y: y1 }, { x: x2, y: y2 });
    return saveDraw(l => l.map(x => x.id === id ? { ...x, x1: n.x1, y1: n.y1, x2: n.x2, y2: n.y2, n: n.n, label: n.label } : x));
  }
}
