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
| 42 | Braindance: le cinque e i quattro PG della crew a una festa nella base, orizzontale | fogli e prompt pronti, manca l'immagine | |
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
Stile: anime cyberpunk molto colorato e contrastato; ai bordi il ricordo si rompe in blocchi di colore. Carta **orizzontale**, l'unica del set: di lato nell'album, dritta quando si apre.

Gruppi: Mouse con Echo e Pantera che le guarda gelosa, John con Doc Mittens, Kaide con Tigress, Nana con Lynx.

Da allegare: `fogli/cinque-ragazze.png` (Image 1) e `fogli/quattro-pg.png` (Image 2: A Kaide, B John, C Nana, D Echo).

```text
Image 1 is a CHARACTER SHEET with five women, numbered 1 to 5. Image 2 is a CHARACTER SHEET with four people, lettered A to D. Keep all nine recognizable: faces, hair, ears, helmet, clothes, cybernetic arms. Do not mix features, do not add or remove anyone. Ignore the drawing styles, numbers, letters and backgrounds of the sheets: redraw everyone in one single style.

Horizontal 3:2, wide shot. STYLE: modern cyberpunk ANIME key visual, hand drawn. Bold angular ink lines, hard two tone cel shading, big flat shapes of pure saturated color, deep black shadows. Extreme color contrast: acid yellow against violet, hot magenta against cyan, toxic green against red. Expressive faces, energetic poses, slightly tilted camera, strong depth. Not photorealistic, not 3D, no soft gradients.

SCENE: a loud party night in a cyberpunk crew's hideout. Exactly nine friends, mixed in small groups at different distances, everyone busy, nobody posing or looking at us. Every face clearly visible, no one covering anyone else.

FOREGROUND LEFT, the biggest figures: 1 (purple hair, cat ears, green jacket) and D (long pink and blue hair, black tank top, mechanical right hand) sit side by side on the back of a sofa, laughing shoulder to shoulder, sharing one pair of headphones; D sings into a fork like a microphone.

CENTER, behind them: 2 (blue cat helmet, face never visible) stands alone, stiff, arms crossed, helmet turned straight toward 1 and D, clearly jealous: the lights of the helmet burn red instead of cyan and a can is crushed in one fist, soda spraying out.

FOREGROUND RIGHT: B (short black hair with magenta tips, yellow glasses, goatee, black and yellow jacket) sits on a crate, serious and embarrassed, while 4 (short dark hair, orange tabby ears, metal arms, orange backpack) bandages his knuckles and scolds him with a smile.

BACKGROUND LEFT: A (messy green hair, purple paint around the eyes, black leather jacket with skull patches) and 3 (auburn hair, black leather jacket) arm wrestle across a table, both grinning, noodle boxes flying into the air.

BACKGROUND RIGHT: C (blue and pink bob hair, black vest, butterfly tattoo, one mechanical arm) sends tiny glowing mechanical butterflies toward 5 (orange and green hair, green cat headphones), who lies upside down on an armchair and touches one with her finger.

SMALL DETAILS: a glowing chip, a red clown nose, a blank price tag and plastic vampire fangs on the table.

LIGHT: magenta neon from the left, cyan neon from a rainy window on the right, one acid yellow lamp in the middle. It is a recorded memory: only at the outer edges the drawing breaks into sharp colored blocks and scan lines.

No text, no border, no signature, no weapons, no extra people.
```

### Proposte da confermare
Foglio delle cinque ragazze: `fogli/cinque-ragazze.png` (1 Mouse, 2 Pantera, 3 Tigress, 4 Doc Mittens, 5 Lynx).

**Trittico 39–41, «Il ritrovo»**: una sola immagine 21:9 tagliata in tre, Art Nouveau con foglia d'oro. Alba su un cavalcavia abbandonato, con il pickup di Tigress al centro.
- 39 Mouse e Pantera, 40 Tigress, 41 Doc Mittens e Lynx.

**Glitched** (deciso): quattro NPC importanti della campagna, da scegliere. Il repository è pubblico: niente segreti del GM nelle immagini, nei nomi o nelle frasi.
