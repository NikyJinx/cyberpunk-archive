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
| Carta libera | 55 | 31,92 | 8 | 2,8 | 1,5 | 0,55 | 0,15 | 0,08 |
| Carta garantita | – | 71,84 | 17,5 | 5,8 | 3,2 | 1,2 | 0,3 | 0,16 |
| Almeno una in una bustina | 90,9 | 91,1 | 35,8 | 13,5 | 7,5 | 2,8 | 0,75 | 0,40 |

- In media una Braindance ogni 134 bustine e una Glitched ogni 250.
- La Glitched è segreta: nella tabella dei giocatori la sua percentuale risulta dentro le Uncommon.
- Niente Glitched Pack in questo set: all'1% come nel set base renderebbe le Glitched più comuni della Braindance.
- Come nel set base, la stessa carta non esce due volte nella stessa bustina.

## Da fare dopo le carte
- Grafica della bustina.
- Collegamento a `js/ui/tgc.js`, nuovo `supabase/tgc.sql` (da rieseguire a mano su Supabase), README, `?v=` in `index.html`.
- Idea per il futuro: scambiare i doppioni con una carta nuova della stessa rarità.

## Strumenti
In `strumenti/` gli script usati per ritagliare i livelli e montare le carte (Python con numpy ed Edge). Vanno copiati in una cartella fuori dal repository, con le immagini in `src/` e una cartella `out/`. `comfyui-super-rare.json` è il workflow di prova per Qwen Image Edit.
