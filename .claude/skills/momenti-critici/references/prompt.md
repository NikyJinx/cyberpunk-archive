# Prompt per le carte Momenti Critici

## Cosa generare

Una carta è fatta di **livelli**, quindi le immagini si chiedono separate:
- **personaggi**: uno per immagine, oppure un gruppo che si muove insieme. Scontornati, a figura intera o fino alla vita, con un po' di spazio intorno;
- **sfondo**: la scena senza i personaggi, con il centro libero, nello stesso stile, stessa luce e stessa prospettiva. Si allega l'immagine del personaggio già fatta perché ne copi lo stile, specificando di non disegnarlo;
- **dettagli animati**, se servono: un oggetto, un occhio, uno schermo. Isolati, su trasparente.

Formati: verticale 2:3 o 3:4 (1024×1536) per la maggior parte delle carte. Orizzontale 3:2 se la scena è larga e ne mostrerai solo una parte. Quadrato per i personaggi a figura intera.

## Struttura (ripresa da PROMPT.md, che funziona)

```text
Create a character cutout. IMAGE 1 is the CHARACTER REFERENCE for <NOME>: <tratti che non devono cambiare: viso, capelli e colori, trucco, tatuaggi, cyberware e da che lato, vestiti>. Do not copy its pose or art style.

STYLE (mandatory): <tecnica precisa, con un riferimento storico o di genere>. <linee, superfici, palette con nomi di colori>. Push this style to the maximum. Not anime, not a photo, not 3D.  (adattare: togliere quello che lo stile è)

POSE: <chi, inquadratura, posa, cosa fa CIASCUNA mano, espressione>.

ANATOMY: one person, exactly two arms and two hands.
EYES: keep exactly the same eye color as in the character reference.

FRAMING: <formato>, <da dove a dove>, fully inside the image with some space around. No text, no border.
BACKGROUND: transparent background, real PNG transparency, clean edges around the hair. No ground, no shadow.
```

Sfondo:
```text
Create a background scene. IMAGE 1 shows the character that will be placed in front later. Use it only to match art style, perspective and light. Do NOT draw him.

STYLE (mandatory): <lo stesso blocco>.

SCENE: <luogo, luce, dettagli che raccontano il momento>. The center is open and empty.

RULES: vertical 3:4 image, everything in sharp focus, no blur. Bottom quarter darker. No text, no logos, no border.
```

Per la seconda posa dello stesso personaggio (stessa chat): «Use the previous image as the exact base. Same woman, same style, same clothes, same colors, same size. Change only this: ...».

## Per strumento

- **GPT**: il migliore per i personaggi, perché fa la trasparenza vera in PNG e rispetta bene i riferimenti. Le correzioni si chiedono nella stessa chat. Gli occhi a volte cambiano colore: tieni sempre la riga EYES e controlla.
- **Gemini**: va bene per gli sfondi. Per i personaggi conviene il fondo a tinta unita: «one perfectly flat, uniform, solid green color (#00FF00). No shadow, no glow, no green light on the character, no green in the clothes». Usa il blu #0000FF se il personaggio ha qualcosa di verde, per esempio i capelli di Kaide.
- **ComfyUI** (secondo PC): prompt descrittivi e lunghi in inglese. Con i modelli *turbo* o distillati (Kroma, Flux) a CFG 1 il negativo è ignorato: le esclusioni vanno nel positivo. Il fondo a tinta unita va chiesto nel positivo. Per mantenere i personaggi uguali al riferimento serve un modello che accetta immagini (per esempio Qwen Image Edit: c'è un workflow di prova in `tgc/gang/originali/strumenti/comfyui-super-rare.json`).

## Riprendere lo stile da un riferimento

Dal riferimento si prende **lo stile, non il soggetto**. Scrivi un blocco STYLE di 3-5 frasi con:
- tecnica (per esempio «19th century ukiyo-e woodblock print», «1980s romance novel cover, oil», «risograph with four inks», «pop art screen print»);
- linee e forme (spessore, contorni, silhouette);
- superfici (grana, pennellate, retino, texture della carta);
- luce (chiaroscuro, controluce, neon da un lato);
- palette di 4-6 colori con nomi precisi;
- l'uso dello spazio vuoto.

Se ci sono i dati di generazione (Civitai/ComfyUI), annota modello, sampler, scheduler, step, CFG, seed e LoRA: servono solo per rigenerare con ComfyUI. Con GPT e Gemini si allega il riferimento con «use the attached image ONLY as a style reference: match technique, palette, light and shape language; do not copy its subject or composition».

## Da negativi a positivi (GPT, Gemini, ComfyUI a CFG 1)

| Da evitare | Si scrive |
|---|---|
| testo, firme, loghi | No text, no letters, no logos, no signature anywhere |
| cornice | No border, no frame |
| mani o braccia sbagliate | exactly two arms and two hands, five fingers each |
| personaggi in più | no extra people |
| sfocato | everything in sharp focus, no blur |
| colore del fondo sul personaggio | no green light on the character, no green in the clothes |
| ombra a terra (per i ritagli) | No ground, no shadow |

## Pensare all'animazione mentre si scrive

- Ciò che si muove da solo va in un'immagine a parte: un braccio, un oggetto, un occhio, un fumetto.
- I personaggi che entrano da un lato devono essere interi da quel lato.
- Lascia spazio sopra le teste se il livello deve uscire dalla cornice (`su`).
- Il quarto in basso dello sfondo è coperto dalla targa e dal titolo: niente di importante lì.

## Lezioni dalle ultime carte (MC-17…MC-19)

- **Gemini rifiuta i nomi** di artisti, opere famose e aziende («Hokusai's great wave», «Militech»): risponde «third-party content providers». Descrivi la forma e lo stile a parole e allega un riferimento. GPT li accetta, ma loghi e nomi di aziende rischiano lettere storte: meglio evitarli anche lì.
- **GPT a volte disegna la scacchiera** invece della trasparenza (l'immagine è RGB, senza alfa). Aggiungi «IMPORTANT: real transparent PNG background (alpha channel). Do NOT draw a checkerboard pattern.». Se capita lo stesso, non serve rigenerare: `senza_scacchiera()` in `tgc/critici/originali/l_mc19.py` la toglie (anche nei buchi tra i capelli).
- **Controlla sempre la trasparenza** delle immagini ricevute (modo RGBA e percentuale di pixel trasparenti) prima di dire che va bene.
- **Gli occhi cambiano colore** anche con la riga EYES: se succede, si correggono in codice senza rigenerare (`occhi()` in `l_mc17.py`).
- **Stili grezzi** (fumetto underground, zine): GPT tende a rifinire. Se viene troppo pulito, chiedi nella stessa chat «Redraw the SAME image, change only the style» con: crude, loose, scratchy; thick wobbly outlines; FLAT colors only, no shading, no gradients, no shine; grotesque distortion; «not anime, not manga, not a polished illustration, not semi-realistic». Il blocco STYLE che ha funzionato poi va ripetuto per intero in tutti i prompt successivi, con «Keep EXACTLY the same style as the corrected image».
- **Stile dal riferimento**: allegalo solo al primo prompt della chat, poi GPT lo prende dalle immagini già fatte. Se non lo segue, in una chat nuova chiedi prima «Describe the art style of this image in detail» e usa quella descrizione come STYLE.
- **Molte figure uguali** (folle, eserciti): non chiederle già composte. Chiedi un foglio di 6 figure singole separate, in viste diverse (di spalle, tre quarti, profilo, di fronte); la folla si compone in codice con copie specchiate e ridimensionate (`l_mc17.py`).
- **Sequenze di scene**: un foglio con 2-3 vignette in una sola immagine costa una generazione sola e resta coerente (MC-18).
- **Un'immagine di sfondo basta per due scene** (prima e dopo): la differenza la fanno i personaggi, non un filtro scuro sopra (all'utente non piace che i colori si attenuino).


## Pixel art

GPT fa un finto pixel, con quadretti piccoli e irregolari. Nel prompt chiedi figure alte circa 72 pixel, 16 colori, testa e pugni grandi e vestiti a zone piatte senza toppe né grana; poi i pixel veri si fanno in codice, come in `originali/l_mc22.py` (colore mediano per cella, tavolozza ridotta, contorno nero di 1 pixel, filo di luce attorno a chi è vestito di scuro). Tutte le figure hanno pixel della stessa misura, anche il PG. Gli occhi non si ridisegnano a mano (all'utente non sono piaciuti): si cerca l'allineamento della griglia che li conserva meglio, come fa `nana()`. Un braccio diverso dall'altro va descritto posa per posa («the arm stretched out is ALL METAL»), altrimenti li mescola.
