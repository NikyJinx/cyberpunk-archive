# Come è fatta una carta in tgc/critici/index.html

Tutto il set è in un solo file. Le parti comuni sono uguali per ogni carta e **non si toccano per una carta singola**:
- cornice nera con il filo giallo (o rosso per i fallimenti);
- dado d10 in alto a destra, sul 10 (sull'1 per i fallimenti), con le crepe;
- foil;
- targa in basso con «CRITICA» o «FALLIMENTO», chi c'era e il numero;
- titolo;
- dedica facoltativa (`?dedica=`).

Ogni carta è una voce dell'array `C` più un blocco CSS `.mcN`. Le misure sono in `cqw`: 100cqw è la larghezza della carta, alta 140cqw (formato 5:7).

## La voce in C

```js
{k:"mc17",n:"Titolo",chi:"Echo e Crow",tocco:"cuori",fallo:true /*solo per i fallimenti*/,
 ...posa(1024,1536,[
   {f:"mc17-0",su:110,s:.1,l:-1,t:11},                        // sfondo (sempre il primo)
   {f:"mc17-1",z:8,s:.1,l:-1,t:11,k:"giu",e:1.1,su:1},        // livelli, dal più lontano
   {f:"mc17-2",z:16,s:.1,l:-1,t:11,k:"sx",e:1.4,fa:112,solo:1}]),
 piu:pi("p-cuori",28,cuore(14,58,6,-4,2.4)+cuore(54,44,4.4,5,3.6))},
```

| Campo | Significato |
|---|---|
| `k` | `"mcN"`, classe CSS della carta |
| `n` | titolo (anche nella griglia e nel nome dello scatto) |
| `chi` | chi c'era, scritto nella targa |
| `fallo` | `true` per i fallimenti: cornice rossa, dado sull'1, foil più debole |
| `tocco` | nome di una funzione in `TOCCO`: cosa succede toccando la carta aperta |
| `frasi`, `dove` | per i tocchi a battuta (`urla`, `salta`, `sbuffa`): frasi a rotazione e `[x, y, grandezza]` del fumetto |
| `bg`, `up` | li dà `posa()`; si possono arricchire, per esempio `...(p=>({bg:p.bg+'<i class="pioggia"></i>',up:p.up}))(posa(...))` |
| `piu` | elementi in più sopra i livelli, costruiti con `pi(classe, rilievo, html, ritardo)` |
| `timbri` | solo MC-01 |

### posa(W, H, livelli)

`W` e `H` sono le misure in pixel dello sfondo. Ogni livello:

| Campo | Significato |
|---|---|
| `f` | nome del file senza `.webp` |
| `s` | cqw per pixel: `W*s` è la larghezza in cqw. Lo sfondo deve coprire 100 × 140 |
| `l`, `t` | posizione (cqw) dell'angolo in alto a sinistra |
| `W`, `H` | misure del livello, se sono diverse da quelle dello sfondo |
| `z` | rilievo: più è alto, più il livello esce verso chi guarda quando la carta si inclina. Lo sfondo non ha `z` |
| `k` | classi: `sx`, `dx`, `giu` (da dove entra quando la carta si apre), `poi` (compare dopo), più classi della carta per le animazioni |
| `e` | ritardo dell'ingresso in secondi (di solito da 1.1 in su, a passi di 0.3) |
| `su` | sullo sfondo: pixel aggiunti in alto (da `strati.py --su`). Su un livello, `su:1` lo lascia uscire sopra la cornice |
| `sx`, `dx` | fino a che altezza (cqw dall'alto) il livello può uscire dalla cornice a sinistra o a destra |
| `fa` | dove comincia la sfumatura in basso (cqw, default 108): più alto = il livello arriva più giù sulla targa |
| `solo` | il livello non ha la copia piatta lungo i bordi (serve quando la copia si vedrebbe sotto un livello che si muove) |
| `h` | HTML al posto dell'immagine (per esempio un SVG animato) |

Valori tipici:
- sfondo verticale 1024×1536: `s:.1, l:-1`;
- sfondo orizzontale 1448×1086: `s:.1289`, con `l` negativo per scegliere quale parte si vede;
- `z` tra 4 e 20 per i personaggi, 26-50 per gli effetti sopra.

### Tocchi già usati (oggetto TOCCO)

`bacio` (MC-01), `scatto` flash (MC-02), `tira` (MC-03), `luci` cambio di colore (MC-04), `cuori` (MC-05), `rossetto` scritta (MC-06), `petali` (MC-07), `urla` battuta + scossa (MC-08), `salta` (MC-09), `canta` note (MC-10), `blocca` (MC-11), `spingi` (MC-12), `sbuffa` (MC-13), `bentornata` (MC-14), `ripresa` (MC-15), `botto` (MC-16), `troppi` un nemico vola via e ne arrivano due (MC-17), `maestra` correzioni a penna rossa (MC-18), `braindance` scena dopo scena e battute (MC-19), `progetto` si entra e si esce dal foglio, poi laser e battute del gatto (MC-20), `pacco` tre scene di burattini, poi minacce (MC-21), `rissa` picchiaduro: un nemico a tocco, poi il calcio volante (MC-22).

Strumenti già pronti:
- `colpo(x, classe, ms)`: aggiunge una classe alla carta per ms millisecondi, così un'animazione CSS riparte a ogni tocco;
- `punto(x, e)`: dà il punto toccato in cqw;
- `metti(x, ".p-qualcosa", html, max)`: aggiunge elementi nel contenitore e tiene solo gli ultimi max;
- generatori: `cuore`, `petalo`, `nota`, `urlo`, `lustro`, `segno`, `zeta`, `fumo`, `pezzo`, `scoppio`.

Un tocco nuovo è una voce in più in `TOCCO` più le sue regole CSS. Le animazioni che devono ripartire al tocco hanno nomi di keyframes diversi da quelle in loop: vedi MC-15, altrimenti il browser non le fa ripartire.

## Il blocco CSS della carta

Va dopo l'ultimo blocco `.mcN` e prima di `/* ---- carta aperta`. Almeno il titolo:
```css
/* MC-17, Titolo: una riga su cosa fa la carta */
.mc17 .ttl{bottom:15cqw;font:400 12cqw/1 "Nome Font",Orbitron,sans-serif;color:#fff;text-shadow:.5cqw .7cqw 0 #6a1f9c,0 0 4cqw #b45cff}.mc17 .ttl span{transform:rotate(-3deg)}
```
- Titolo lungo: font più piccolo (8-10cqw) e `bottom:15cqw`.
- Le animazioni in loop vanno su elementi interni (`.mc17 .qualcosa img{animation:...}`), non sui `.lay`, che hanno già il loro transform.
- Niente `mix-blend-mode` sui livelli: appiattirebbe il rilievo della carta.
- Le animazioni che devono partire solo a carta aperta si scrivono con `dialog .mc17 ...`.
- In `@media(prefers-reduced-motion:reduce)` le animazioni si spengono da sole; se qualcosa resterebbe invisibile, aggiungi una regola lì.

## Il font del titolo

Due posti, nella stessa posizione:
1. la riga `<link href="https://fonts.googleapis.com/css2?family=...">` in testa: aggiungi `&family=Nome+Font` (con il peso, se serve: `:wght@700`);
2. la lista nello script, `["Permanent Marker","Caveat Brush",...]`: l'elemento con indice N-1 è il font della carta MC-N. Serve per aspettare il font prima di mostrare la carta aperta da sola (`?carta=`).

Font già usati: Permanent Marker, Caveat Brush, Metal Mania, Tilt Neon, Chewy, Rock Salt, Cinzel, Bangers, Bungee, Monoton, VT323, Luckiest Guy, Audiowide, Limelight, Pinyon Script, Bowlby One, Shojumaru, Gloria Hallelujah, Rubik Wet Paint, Architects Daughter, Stardos Stencil, Press Start 2P (in più Nanum Pen Script per le correzioni della MC-18). Meglio sceglierne uno nuovo, adatto allo stile.

## Controlli

- `?carta=N-1` apre la carta da sola, come la mostra il sito; la pagina senza parametri mostra la griglia.
- Inclina la carta fino agli angoli: se si vede il vuoto, allarga lo sfondo (`s`) o aggiungi `su`.
- Il viso di chi conta non va sotto la targa (ultimi 40cqw) né sotto il dado (in alto a destra).
- Telefono 375 px: niente scorrimento orizzontale.
- Console senza errori.

## Carte a tocchi (scena dopo scena)

Più pose e più personaggi sulla stessa scena (MC-22): un solo livello con `W:100,H:140,s:1,l:0,t:0` e tutti gli sprite dentro `h`, così il ritaglio della cornice vale per tutti; la posa sta in `data-p` sulla carta e i passaggi li fa il tocco con `setTimeout`. Prima di dare un nome a una classe cerca se esiste già nel file (`vola`, `lampo`…): le regole di altre carte valgono ovunque.

Dalla MC-18 il primo tocco può cambiare scena invece di fare un effetto: la carta resta sulla prima scena finché l'utente tocca. Lo schema (vedi MC-18 e MC-19):
- il tocco aggiunge una classe alla carta (`girata`, `sveglio`) e i tocchi dopo fanno l'effetto normale;
- in `dialog .mcN:not(.classe)` si nascondono la scena finale, il titolo (`.ttl{animation:none}`) e, se serve, targa e riga; con `.classe` si mostrano con `j-poi` e `scrive`;
- nella griglia (fuori dal `dialog`) si vede la scena finale: la prima scena ha `opacity:0` di base;
- non aggiungere la classe `fatto` prima del cambio di scena: toglierebbe gli ingressi `poi`/`sx`/`dx`/`giu` e li farebbe comparire subito;
- gli effetti sullo sfondo (casse che pompano, neon che pulsano) vanno dentro il piano dello sfondo: `p.bg.replace('</span>', html + '</span>')`, con misure in cqw (pixel × `s`), perché il piano ha un margine e si sposta con l'inclinazione;
- un livello con solo le parti luminose dello sfondo (`mc19-n`, con `mix-blend-mode:screen` dentro lo sfondo) fa brillare neon e laser senza ridisegnarli.

