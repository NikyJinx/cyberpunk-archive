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
| 42 | Braindance: le cinque a tavola con i quattro PG della crew | idea decisa, mancano le immagini dei PG | |
| segrete | 4 Glitched | da inventare | |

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
