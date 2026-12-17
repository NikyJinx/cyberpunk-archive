# Guerra tra Gang: piano del set

Set di espansione da 42 carte, più 4 Glitched segrete fuori numerazione (come nel set base). Qui ci sono le immagini di partenza, le bozze e gli strumenti: le carte finite stanno in `tgc/gang/`. Il set **non è ancora collegato** alla collezione del sito (`js/ui/tgc.js`).

## Carte
| N. | Rarità | Stato | File |
|---|---|---|---|
| 01–08 | Common: un oggetto per gang | fatte | `common/` |
| 09–16 | Uncommon: stemmi | fatte | `uncommon/` |
| 17–20 | Uncommon: territori contesi | fatte | `uncommon/` |
| 21–28 | Rare: la firma di ogni gang | fatte | `index.html?carta=0…7`, `rare/`, `mini-1…8` |
| 29–33 | Rare alternativa: Puma Girls infiltrate | fatte | `index.html?carta=8…12`, `mini-9…13` |
| 34–38 | Super Rare: «La via di fuga» | fatte | `index.html?carta=13…17`, `super-rare/`, `mini-14…18` |
| 39–41 | Special Super Rare: il ritrovo, trittico che si unisce in una scena | solo l'idea, da confermare | |
| 42 | Braindance: le cinque a tavola con i quattro PG della crew | fogli e prompt pronti, manca l'immagine | |
| segrete | 4 Glitched: NPC importanti della campagna | da scegliere gli NPC | |

Gang: Maelstrom, Tyger Claws, Bozos, Scavvers, Inquisitors, Philharmonic Vampyres, Piranhas, Prime Time Players.

## Super Rare, «La via di fuga»
La copertura è saltata e ognuna scappa da sola. Ogni carta ha una tecnica diversa, originali in `super-rare/`.
- **Mouse**, Presa al volo: incisione arcobaleno.
- **Pantera**, Nell'occhio della tigre: vortice liquido.
- **Doc Mittens**, In apnea: acquerello.
- **Tigress**, Fuori catalogo: olio a spatola.
- **Lynx**, Prima luce: luce cinematografica.

La fuga è già raccontata qui: per il trittico 39–41 la proposta è **il ritrovo** delle cinque all'alba. Per la Braindance serve uno stile diverso da quello di Lynx.

## Bustina
- 4 carte: 3 libere, la quarta almeno Uncommon. Prezzo 50 eb, box da 10 a 450 eb.

| % | Common | Uncommon | Rare | Rare alt. | Super Rare | Special SR | Braindance | Glitched |
|---|---|---|---|---|---|---|---|---|
| Carta libera | 53 | 31,4 | 9 | 3,5 | 2 | 0,8 | 0,2 | 0,1 |
| Carta garantita | – | 68,4 | 18 | 7 | 4,4 | 1,6 | 0,4 | 0,2 |
| Almeno una in una bustina normale | 89,6 | 89,8 | 38,2 | 16,4 | 10,0 | 3,9 | 1,0 | 0,5 |

- Contando anche il Glitched Pack: in media una Braindance ogni 80 bustine e una Glitched ogni 67.
- La Glitched è segreta: nella tabella dei giocatori la sua percentuale risulta dentro le Uncommon.
- **Glitched Pack** (segreto): 1% delle bustine. Le prime 3 carte sono tutte da Rare in su: Rare 15%, Rare alternativa 20%, Super Rare 30%, Special Super Rare 25%, Braindance 10%. La quarta è sempre Glitched. Se la Braindance esce una seconda volta diventa una Special Super Rare.
- Come nel set base, la stessa carta non esce due volte nella stessa bustina.

## Da fare dopo le carte
- Grafica della bustina.
- Collegamento a `js/ui/tgc.js`, nuovo `supabase/tgc.sql` (da rieseguire a mano su Supabase), README, `?v=` in `index.html`.
- Idea per il futuro: scambiare i doppioni con una carta nuova della stessa rarità.

## Strumenti
In `strumenti/` gli script usati per ritagliare i livelli e montare le carte (Python con numpy ed Edge). Vanno copiati in una cartella fuori dal repository, con le immagini in `src/` e una cartella `out/`. `comfyui-super-rare.json` è il workflow di prova per Qwen Image Edit.

## Riprendere il lavoro
Le probabilità della bustina sono definitive. Mancano 8 carte:
- **39–41**: serve l'ok al ritrovo all'alba e uno stile di riferimento.
- **42**: fogli e prompt pronti qui sotto, manca l'immagine. Prima di pubblicarla, chiedere l'ok ai giocatori dei PG.
- **Glitched**: da scegliere i quattro NPC importanti della campagna.

Il branch si pubblica (unione su `main`) solo quando lo dice l'utente.

### Prompt della Braindance
Stile: un ricordo registrato, realistico al centro e che si sgretola in punti di luce verso i bordi.

Da allegare: `fogli/cinque-ragazze.png` (Image 1) e `fogli/quattro-pg.png` (Image 2: A Kaide, B John, C Nana, D Echo).

```text
Image 1 is a CHARACTER SHEET with five women, numbered 1 to 5. Image 2 is a CHARACTER SHEET with four people, lettered A to D. Keep all nine recognizable: faces, hair, ears, helmet, clothes, cybernetic arms. Do not mix features, do not add or remove anyone. Ignore the drawing styles, the glitches, the numbers, the letters and the plain backgrounds of the sheets: redraw everyone in the same realistic style.

Vertical 3:4. A frame from a recorded memory: realistic, cinematic, warm, like a candid movie still. In the center everything is solid and detailed; toward the edges the scene breaks apart into thousands of floating points of light, like an unfinished 3D scan.

SCENE: late night in a cyberpunk crew's hideout. Exactly nine friends around a big round table, seen from slightly above, every face clearly visible and not covered. They are talking and laughing, nobody is posing or looking at us.

BACK OF THE TABLE, from left to right: 1 (purple hair, cat ears, green jacket) telling a story with big gestures; 2 (blue cat helmet, face never visible) with crossed arms, listening; 3 (auburn hair, black leather jacket) standing and leaning over the table; 4 (short dark hair, orange tabby ears, metal arms) laughing; 5 (orange and green hair, green cat headphones) half asleep, chin on her hand.

LEFT SIDE OF THE TABLE, in three quarter view: A (messy green hair, purple paint around the eyes, tattooed neck, black leather jacket with skull patches) leaning back on his chair with a crooked grin; next to him B (short black hair with magenta tips, yellow glasses, small goatee, black and yellow jacket with a high collar, normal human hands) sitting straight, serious, almost smiling.

RIGHT SIDE OF THE TABLE, in three quarter view: C (blue and pink bob hair, black vest, butterfly tattoo, one mechanical arm with a normal hand) with a tiny mechanical butterfly on her finger; next to her D (long pink and blue hair, black tank top, choker, tattooed arms, mechanical right hand) laughing out loud, using a fork as a microphone.

ON THE TABLE: noodle boxes, cans, a glowing chip, a red clown nose, a blank price tag, plastic vampire fangs.

LIGHT: one warm lamp above the table, cyan and magenta neon from a rainy window behind.

No text, no border, no signature, no weapons, no extra people.
```

### Proposte da confermare
Foglio delle cinque ragazze: `fogli/cinque-ragazze.png` (1 Mouse, 2 Pantera, 3 Tigress, 4 Doc Mittens, 5 Lynx).

**Trittico 39–41, «Il ritrovo»**: una sola immagine 21:9 tagliata in tre, Art Nouveau con foglia d'oro. Alba su un cavalcavia abbandonato, con il pickup di Tigress al centro.
- 39 Mouse e Pantera, 40 Tigress, 41 Doc Mittens e Lynx.

**Glitched** (deciso): quattro NPC importanti della campagna, da scegliere. Il repository è pubblico: niente segreti del GM nelle immagini, nei nomi o nelle frasi.
