---
name: momenti-critici
description: Crea una nuova carta del set «Momenti Critici» di Cyberpunk TGC (tgc/critici/), un'immagine alla volta e insieme all'utente. Si parte dal momento al tavolo (critico, bella giocata o fallimento) e da chi c'era; si decidono lo stile (anche da un'immagine di riferimento allegata o dai dati di generazione Civitai/ComfyUI), la posa e la scena; si scrivono i prompt per GPT, Gemini o ComfyUI (personaggi scontornati e sfondo separati) e, se serve, il workflow ComfyUI per il secondo PC. Poi si preparano i livelli dalle immagini generate e si monta la carta animata in tgc/critici/index.html, con titolo, tocco ed effetti. Usala ogni volta che l'utente vuole una nuova carta dei critici o dei fallimenti, un prompt o un'immagine per una di queste carte, i ritagli o il montaggio di una carta MC-NN, anche se non nomina la skill.
---

# Momenti Critici: una carta nuova

Le carte di questo set sono **premi**: il GM le assegna per un critico o una giocata da ricordare, oppure per un fallimento memorabile. Non hanno regole né statistiche. Contano l'illustrazione, il titolo, chi c'era e un'animazione con un tocco divertente.

Lavori **insieme all'utente, una carta alla volta**. Le decisioni creative sono sue: tu proponi 2-3 opzioni concrete, con la tua preferenza in una riga. Il lavoro meccanico (livelli, montaggio, controlli) lo fai tu e poi mostri il risultato. Parla in italiano semplice.

Prima di cominciare leggi:
- `tgc/critici/originali/PIANO.md`: le carte fatte, le regole del set e quelle in programma;
- `tgc/critici/originali/PROMPT.md`: i prompt in sospeso e le convenzioni che funzionano;
- `references/carta.md` di questa skill: come è fatta una voce di `C` in `tgc/critici/index.html` (livelli, tocco, titolo, effetti). **Leggilo prima del montaggio.**
- `references/prompt.md` di questa skill: come si scrivono i prompt per questo set e come si riprende lo stile da un riferimento. **Leggilo prima di scrivere i prompt.**

Lavora sul branch `feature/tgc-momenti-critici` e segui `AGENTS.md`: niente push né unione su `main` finché l'utente non lo chiede. Il repository è pubblico: niente segreti del GM in immagini, nomi o frasi. Se un nome non è ancora deciso, scrivi «(da confermare)» come fa PIANO.md.

Script della skill (Python con Pillow e numpy), dalla radice del repository:
```bash
SK=.claude/skills/momenti-critici/scripts
```

## 1. Il momento

Chiedi all'utente, poche domande alla volta:
- **cosa è successo al tavolo**: critico, bella giocata o fallimento (`fallo:true`: cornice rossa e dado sull'1);
- **chi c'era**: PG e PNG, con i nomi come in PIANO.md;
- **il cuore della scena**: l'istante da illustrare, quello che fa ridere o emozionare chi c'era;
- **un titolo provvisorio** e l'idea per il **tocco**, cioè cosa succede toccando la carta. Per le idee guarda i tocchi già usati in `references/carta.md`; uno nuovo va bene.

Il numero è il prossimo libero (MC-17 se l'ultima è MC-16). Le carte si aggiungono solo in fondo, perché la posizione è l'id salvato nelle collezioni.

## 2. Lo stile

Ogni carta ha uno stile di disegno suo, e ogni fallimento ne ha uno diverso da tutti gli altri. Controlla in PIANO.md quelli già usati. Proponi 2-3 stili adatti alla scena: tecnica, palette e un font per il titolo che ci stia bene.

**Se l'utente allega un'immagine di riferimento:**
1. Guardala (con Read) e descrivi lo stile in 4-6 punti: tecnica, linee, superfici, luce, palette con nomi precisi e composizione. Tieni lo stile; il soggetto non si copia.
2. Se ci sono dati di generazione, leggili. Da un file immagine: `python $SK/read_metadata.py <immagine> --save-dir ../critici-lavoro/mcN`. Se l'utente incolla il testo di Civitai, salvalo in un .txt ed esegui lo stesso script su quel file. Riporta i parametri e le note (per esempio: con CFG 1 il negativo è ignorato, lo scheduler manca, LoRA da controllare). Se c'è un workflow ComfyUI incorporato, diventa la base del passo 4.
3. Se il riferimento è di un altro autore, ricorda in una riga di rispettarne la licenza. Niente immagini di altri nel repository: PIANO.md fa lo stesso per Ndo'vai.

## 3. Posa, scena e prompt

**Ogni carta ha almeno 2 sequenze da animare** (per esempio: prima e dopo, azione e conseguenza), che si susseguono toccando la carta. Proponile già con l'idea della scena e conta le pose che servono per ognuna.

Decidi con l'utente posa ed espressione di ognuno, inquadratura, ambiente, luce e cosa si anima. Pensa già ai livelli: chi sta davanti, chi dietro, chi entra in scena e da che lato.

Poi scrivi i prompt seguendo `references/prompt.md`. In breve:
- un'immagine per **ogni personaggio o gruppo che si muove da solo**, scontornata (con GPT: «transparent background, real PNG transparency»; altrimenti su tinta unita, verde #00FF00 o blu #0000FF, scelta in modo che non compaia nei vestiti o nei capelli);
- **uno sfondo** a parte, nello stesso stile, con il centro libero e il quarto in basso più scuro, perché lì c'è la targa;
- da allegare: i riferimenti dei personaggi in `tgc/gang/originali/fogli/`, sempre con la riga sul colore degli occhi.

Mostra i prompt e modificali con l'utente. Poi salvali in fondo a `tgc/critici/originali/PROMPT.md`, con un titolo per la carta e l'elenco di cosa allegare. Quando la carta è finita, sposta la sezione in PIANO.md o toglila, come è stato fatto per le altre.

## 4. ComfyUI (solo se l'utente genera lì)

ComfyUI è sul **secondo PC**. Il workflow si prepara qui e si carica là trascinando il file nella finestra di ComfyUI:
```bash
python $SK/build_workflow.py --prompt ../critici-lavoro/mcN/prompt-fondo.txt --out ../critici-lavoro/mcN/wf-fondo.json --larghezza 1024 --altezza 1536
```
- La base migliore è un workflow dell'utente esportato con **Workflow → Export (API)** (`--base`), oppure il workflow estratto dal riferimento. I template `chroma`, `flux` e `sdxl` sono esempi: i nomi dei modelli vanno controllati su quel PC.
- Le impostazioni del PC (indirizzo di ComfyUI, nomi dei modelli, valori di default) stanno in `~/.claude/momenti-critici.json`, fuori dal repository. Se manca, il formato è descritto in testa allo script.
- **Invio diretto**: se ComfyUI è avviato con `--listen` e la porta è aperta, `--invia IP:8188 --attendi --scarica ../critici-lavoro/mcN` invia il workflow, aspetta e scarica le immagini. Se questa sessione gira sul PC di ComfyUI, l'indirizzo è `127.0.0.1:8188`.
- Con GPT e Gemini non c'è workflow: l'utente genera lì e ti passa i file.

## 5. Le immagini generate

L'utente ti passa le immagini (percorsi o allegati). Guardale con lui: aderenza alla scena, occhi e capelli come nel riferimento, mani e braccia giuste, sfondo davvero tolto. Se serve, proponi una correzione mirata del prompt (con GPT conviene chiedere la modifica nella stessa chat).

Salva gli originali in `tgc/critici/originali/` come `mcN.webp`, `mcNa.webp`, `mcNb.webp`... (in WebP di qualità 90 se sono PNG grandi: il repository deve restare leggero).

## 6. I livelli

```bash
python $SK/strati.py N --fondo tgc/critici/originali/mcNa.webp --livello tgc/critici/originali/mcNb.webp --livello "tgc/critici/originali/mcNc.webp@riduci=2" [--su 120]
```
- I livelli si danno **dal più lontano al più vicino**. Diventano `mcN-1.webp`, `mcN-2.webp` e così via in `tgc/critici/`; lo sfondo diventa `mcN-0.webp`.
- La trasparenza o la tinta unita si tolgono da sole (`--chiave auto`). Con `@riduci=2` un livello grande si rimpicciolisce.
- `--su N` aggiunge N pixel in alto allo sfondo, per i personaggi che escono dalla cornice.
- Guarda **sempre** l'anteprima che lo script indica. Controlla gli aloni del colore di fondo sui capelli, i pezzi mancanti e i livelli quasi vuoti o quasi pieni.
- Se serve un lavoro più fine (separare due personaggi nella stessa immagine, ricostruire lo sfondo dietro, correggere gli occhi), scrivi un `tgc/critici/originali/l_mcN.py` come gli altri, con `mc.py` e gli strumenti in `originali/strumenti/`. Le istruzioni d'uso sono in PIANO.md.

## 7. Il montaggio

Segui `references/carta.md`. In `tgc/critici/index.html`:
1. aggiungi la voce in fondo a `C`, partendo dalla bozza stampata da strati.py: titolo, chi, tocco, livelli e gli eventuali `piu` (particelle, battute);
2. aggiungi il blocco CSS `.mcN` (almeno `.mcN .ttl` con il font) dopo l'ultimo blocco di carta e prima di «carta aperta»;
3. aggiungi il font alla riga `<link>` di Google Fonts **e** alla lista di font nello script, nella stessa posizione della carta: l'indice della lista è il numero della carta meno 1;
4. se il tocco è nuovo, aggiungilo a `TOCCO`, con le sue classi CSS.

Poi provala:
```bash
python -m http.server 8773   # dalla radice del repository, in background
```
Apri `http://127.0.0.1:8773/tgc/critici/index.html?carta=N-1` nel browser integrato (l'indice parte da 0) e anche la griglia `http://127.0.0.1:8773/tgc/critici/index.html`. Controlla:
- l'ingresso (dado, crepe, livelli che entrano, titolo);
- l'inclinazione: ai bordi non si deve vedere il vuoto;
- il tocco;
- la larghezza del telefono (375 px);
- la console senza errori.

Ritocca `s`, `l`, `t`, `z` e `fa` finché la composizione funziona, e mostra lo screenshot all'utente.

## 8. Chiusura

- Aggiorna la tabella di `PIANO.md`: numero, titolo provvisorio, chi, stato e tocco.
- Se l'utente lo vuole, salva un PNG fermo con `originali/strumenti/scatti.py`, come descritto in PIANO.md.
- Proponi il commit sul branch, con il messaggio in italiano: `Cyberpunk TGC: Momenti Critici, MC-NN «Titolo»`. Fai push e unione **solo** quando l'utente lo dice. Il set non è ancora collegato al sito (catalogo, pulsanti del GM, funzioni del database): non toccare `js/ui/tgc.js` né `supabase/` per una singola carta.

Lavora le bozze fuori dal repository, in `../critici-lavoro/mcN/` (accanto alla cartella del sito): prompt, workflow, anteprime e immagini scartate.
