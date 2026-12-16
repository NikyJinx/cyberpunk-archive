# Guerra tra Gang: piano del set

Set di espansione da 42 carte. Qui ci sono le immagini di partenza, le bozze e gli strumenti: le carte finite stanno in `tgc/gang/`. Il set **non è ancora collegato** alla collezione del sito (`js/ui/tgc.js`).

## Carte
| N. | Rarità | Stato | File |
|---|---|---|---|
| 01–08 | Common: un oggetto per gang | fatte | `common/` |
| 09–16 | Uncommon: stemmi | fatte | `uncommon/` |
| 17–20 | Uncommon: territori contesi | fatte | `uncommon/` |
| 21–28 | Rare: la firma di ogni gang | fatte | `index.html?carta=0…7`, `rare/`, `mini-1…8` |
| 29–33 | Rare alternativa: Puma Girls infiltrate | fatte | `index.html?carta=8…12`, `mini-9…13` |
| 34–38 | Super Rare: «Copertura saltata» | Mouse: immagine pronta, da montare. Mancano Pantera, Doc Mittens, Tigress, Lynx | `originali/super-rare/` |
| 39–41 | Special Super Rare: la fuga, trittico che si unisce in una scena | solo l'idea, da confermare | |
| 42 | Braindance: dopo la guerra, scena quieta | solo l'idea, da confermare | |

Gang: Maelstrom, Tyger Claws, Bozos, Scavvers, Inquisitors, Philharmonic Vampyres, Piranhas, Prime Time Players.

## Super Rare, «Copertura saltata»
Il seguito delle Rare alternative: la gang scopre la spia.
- **Mouse** (Maelstrom): incisione arcobaleno. Da aggiungere: riflesso arcobaleno sui graffi quando la carta si inclina.
- **Pantera** (Tyger Claws): vortice liquido, la tigre d'inchiostro diventa il vortice.
- **Doc Mittens** (Bozos): esce dalla bocca gigante del clown. Stile da scegliere.
- **Tigress** (Scavvers): il cartellino del prezzo ce l'ha addosso lei. Stile da scegliere.
- **Lynx** (Vampyres): sul palco, lancia la granata. Stile da scegliere.

## Bustina
- 4 carte: 3 libere, la quarta almeno Uncommon. Prezzo 50 eb, box da 10 a 450 eb.

| % | Common | Uncommon | Rare | Rare alt. | Super Rare | Special SR | Braindance |
|---|---|---|---|---|---|---|---|
| Carta libera | 50 | 30 | 10 | 4,5 | 3,5 | 1,6 | 0,4 |
| Carta garantita | – | 60 | 20 | 9 | 7 | 3,2 | 0,8 |

## Da fare dopo le carte
- Grafica della bustina.
- Collegamento a `js/ui/tgc.js`, nuovo `supabase/tgc.sql` (da rieseguire a mano su Supabase), README, `?v=` in `index.html`.
- Idea per il futuro: scambiare i doppioni con una carta nuova della stessa rarità.

## Strumenti
In `strumenti/` gli script usati per ritagliare i livelli e montare le carte (Python con numpy ed Edge). Vanno copiati in una cartella fuori dal repository, con le immagini in `src/` e una cartella `out/`. `comfyui-super-rare.json` è il workflow di prova per Qwen Image Edit.
