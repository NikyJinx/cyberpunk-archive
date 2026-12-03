// ============================================================
//  NIGHT CITY ARCHIVE — avvio del sito
//  (js/ui/: i file si caricano in ordine da index.html e condividono le costanti)
// ============================================================

// ---------- benvenuto del giocatore ----------
// a ogni apertura (e dopo l'accesso) chi ha un PG collegato vede il nome del suo PG, preso dalla scheda: niente email nel codice
const isJohn = e => [e.handle, e.name].some(n => /^\s*j(oh|ho)n\b/i.test(n || ""));
function welcome() {
  const e = !POP ? myPg() : null; if (!e) return;   // anche il GM, se ha un PG suo
  const nome = esc((e.handle || "").trim() || e.name || "choom");
  const txt = isJohn(e)
    ? `<p>Benvenuto, <b>${nome}</b>.</p><p>Se per qualche miracolo esci vivo anche da questa sessione, ricordati di scaricare i video da Twitch, coglione.</p>`
    : `<p>Ciao, <b>${nome}</b>. Night City ti stava aspettando.</p><p>La città non dorme e non dimentica: i contatti sono in linea, l'archivio è aggiornato. Controlla il chrome, carica l'arma e tieni gli occhi aperti, choom.</p>`;
  openModal(`<div class="welcome">
    <div class="modal-head"><h2>// CONNESSIONE STABILITA</h2><button type="button" class="x" data-action="close" aria-label="Chiudi">×</button></div>
    <div class="welcome-body">${txt}</div>
    <div class="modal-foot"><button type="button" class="btn" data-action="close">Entra</button></div></div>`, true);
}

// ---------- avvio ----------
async function boot() {
  try {
    await Store.init();
    await loadAll();
  } catch (e) {
    $("#app").innerHTML = `<div class="empty"><div class="big">// CONNESSIONE FALLITA</div>${esc(e.message || e)}<br><br>Controlla js/config.js e il README.</div>`;
    console.error(e); return;
  }
  // accesso o uscita: ricarico i dati, perché un GM vede anche le righe segrete
  Store.onAuth(async () => {
    closeModal(); closeDrawer();
    try { await loadAll(); } catch (e) { console.warn(e); }
    tt.view = null; tt.sel = null; route();
    if (isGm()) toast("Accesso come GM: vedi anche le cose segrete", "ok");
    welcome();
  });
  ensureDrawer();
  try { Store.live(onLive, onLiveStatus); } catch (e) { console.warn("realtime", e); }
  window.addEventListener("hashchange", () => {
    // navigando altrove chiudo il dossier aperto
    if (!/^#\/(database|appunti)\/.+/.test(location.hash) && !$("#modal").classList.contains("free") && !POP) closeModal();
    route();
  });
  route();
  // finestra esterna: solo la scheda del personaggio, a tutta finestra
  if (POP) {
    document.body.classList.add("popout");
    if (state.entries.some(e => e.id === POP)) openEntry(POP, ls.get("nc-pop-tab", "sheet"));
    else $("#app").innerHTML = `<div class="empty"><div class="big">// SCHEDA NON TROVATA</div>Forse è segreta o è stata eliminata.</div>`;
  }
  welcome();
}
boot();
