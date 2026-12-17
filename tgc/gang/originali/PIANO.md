# Guerra tra Gang: piano del set

Set di espansione da 42 carte, più 4 Glitched segrete fuori numerazione (come nel set base). Qui ci sono le immagini di partenza, le bozze e gli strumenti: le carte finite stanno in `tgc/gang/`. Il set è collegato alla collezione del sito (`js/ui/tgc.js`); per attivare le bustine va rieseguito `supabase/tgc.sql` su Supabase.

## Carte
| N. | Rarità | Stato | File |
|---|---|---|---|
| 01–08 | Common: un oggetto per gang | fatte | `common/` |
| 09–16 | Uncommon: stemmi | fatte | `uncommon/` |
| 17–20 | Uncommon: territori contesi | fatte | `uncommon/` |
| 21–28 | Rare: la firma di ogni gang | fatte | `index.html?carta=0…7`, `rare/`, `mini-1…8` |
| 29–33 | Rare alternativa: Puma Girls infiltrate | fatte | `index.html?carta=8…12`, `mini-9…13` |
| 34–38 | Super Rare: «La via di fuga» | fatte | `index.html?carta=13…17`, `super-rare/`, `mini-14…18` |
| 39–41 | Special Super Rare: «Il volo del drago», trittico di origami | fatte | `index.html?carta=19…21`, `trittico/`, `mini-20…22` |
| 42 | Braindance: «Nove vite», le cinque e i quattro PG a una festa nella base, orizzontale | fatta | `index.html?carta=18`, `braindance/`, `mini-19` |
| segrete | 4 Glitched: Ndo'vai, Aiken, Reef, Mei | fatte | `index.html?carta=22…25`, `glitched/`, `mini-23…26` |

Gang: Maelstrom, Tyger Claws, Bozos, Scavvers, Inquisitors, Philharmonic Vampyres, Piranhas, Prime Time Players.

## Super Rare, «La via di fuga»
La copertura è saltata e ognuna scappa da sola. Ogni carta ha una tecnica diversa, originali in `super-rare/`.
- **Mouse**, Presa al volo: incisione arcobaleno.
- **Pantera**, Nell'occhio della tigre: vortice liquido.
- **Doc Mittens**, In apnea: acquerello.
- **Tigress**, Fuori catalogo: olio a spatola.
- **Lynx**, Prima luce: luce cinematografica.


## Special Super Rare, «Il volo del drago»
Di notte, sul tetto della base, le cinque fanno volare un drago-aquilone di origami che attraversa le tre carte: **Coda** (Mouse e Pantera), **Filo** (Tigress), **Scintilla** (Lynx e Doc Mittens).
- Carte pop-up: si aprono e le figure si alzano dalle pieghe. Il puntatore è la luce e sposta le ombre. Toccando la carta il drago si sveglia.
- Si aprono da sole o unite, con il drago continuo. Motore comune in `trittico/tr.js`; i livelli si rifanno con `strumenti/l_tr.py`.

## Braindance, «Nove vite»
Un ricordo da esplorare, diverso da tutte le altre carte: niente livelli, il disegno è uno shader WebGL (`braindance/bd.js`).
- Si accende: linee nere su bianco, poi le cinque macchie di colore esplodono una dopo l'altra. Da accesa il tratto trema e gli sfondi bruciano.
- Si tocca un gruppo per entrarci: Mouse ed Echo mandano onde dal microfono, Pantera vede tutto rosso, il braccio di John e Doc mostra i circuiti, con Kaide e Tigress la carta si inclina, con Nana e Lynx volano le farfalle.
- Visti tutti e cinque, il ricordo è completo: la cornice si crepa e i colori escono dalla carta.
- `mappa.webp` dice a quale gruppo appartiene ogni punto; si rifà con `strumenti/l_bd.py`. Senza WebGL si vede `ferma.webp`.
- Facoltativo: con una o due varianti del disegno (bocche e braccia in altra posa) si può fare una vera animazione.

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
- Grafica della bustina: fatta (`bustina.webp`, 780×1300 come quella del set base; si rifà con `strumenti/bustina.html`, che usa i livelli delle Rare alternativa come sagome nere: niente spoiler).
- Collegamento al sito: fatto (`TGC_PACKS` in `js/ui/tgc.js`). **Prima** si esegue `supabase/tgc.sql` su Supabase, **poi** si pubblica. Finché il file non è eseguito il sito mostra solo la bustina del Set base.
- Scambi: solo un doppione per un doppione tra giocatori (deciso dall'utente e fatto). Niente conversione dei doppioni in carte nuove. Senza scambi servono in media circa 160 bustine per le 42 carte.

## Strumenti
In `strumenti/` gli script usati per ritagliare i livelli e montare le carte (Python con numpy ed Edge). Vanno copiati in una cartella fuori dal repository, con le immagini in `src/` e una cartella `out/`. `comfyui-super-rare.json` è il workflow di prova per Qwen Image Edit.

## Riprendere il lavoro
Le probabilità della bustina sono definitive. Le carte sono tutte fatte:
- **39–41**: montate.
- **42**: montata. Prima di pubblicarla, chiedere l'ok ai giocatori dei PG.
- **Glitched**: montate tutte e quattro.

Il branch si pubblica (unione su `main`) solo quando lo dice l'utente.

### Prompt della Braindance
Stile: locandina anime d'azione, linee grezze a pennello, colori piatti e accesi con una sola ombra netta; ogni gruppo sta su una macchia di colore diversa. Carta **orizzontale**, l'unica del set: di lato nell'album, sempre dritta quando si apre, anche sul telefono.

Gruppi: Mouse ed Echo che cantano insieme allo stesso microfono, Pantera che le guarda gelosa, John con Doc Mittens che gli spiega un cyberware, Kaide con Tigress, Nana con Lynx.

Da allegare: `fogli/cinque-ragazze.png` (Image 1) e `fogli/quattro-pg.png` (Image 2: A Kaide, B John, C Nana, D Echo).

```text
Image 1 is a CHARACTER SHEET with five women, numbered 1 to 5. Image 2 is a CHARACTER SHEET with four people, lettered A to D. Keep all nine recognizable: faces, hair, ears, helmet, clothes, cybernetic arms. Do not mix features, do not add or remove anyone. Ignore the drawing styles, numbers, letters and backgrounds of the sheets: redraw everyone in one single style.

Horizontal 3:2. STYLE: explosive hand drawn ACTION ANIME poster. ROUGH black ink lines, uneven and scratchy, very thick on the outside and broken inside, with visible sketch strokes and fast hatching. Simple angular shapes, sharp pointed hair, big expressive eyes and mouths. FLAT pure colors with only ONE hard edged shadow, no gradients on skin or clothes, no rendering, no texture, no glow blur. Exaggerated perspective: huge hands and objects close to us, small figures far away. Looks like a 2D animator's drawing, NOT a detailed digital painting, NOT semi realistic, NOT 3D.

COLOR: the background is not a normal room, it is made of big flat flame shaped splashes of pure color, one for each group, clashing hard against each other with ragged brush edges and some bare white paper: hot magenta, acid yellow, toxic green, electric cyan, blood orange. Black shapes cut between them.

CYBERPUNK: inside the color splashes, drawn in rough line and only one or two colors, a street gang hideout: thick bundles of hanging cables, stacked broken monitors, blank neon signs, ventilation pipes, a robot arm, a motorcycle, skyscrapers behind a broken window. Chrome is drawn with hard black and white reflections.

SCENE: a wild party. Exactly nine friends in small groups at very different sizes, everyone in motion, nobody posing or looking at us. Every face clearly visible, no one covering anyone else.

FOREGROUND LEFT, biggest figures, on the MAGENTA splash: 1 (purple hair, cat ears, green jacket) and D (long pink and blue hair, black tank top, mechanical right hand) SINGING A DUET, cheek to cheek, mouths wide open, having the time of their lives. D holds one real stage microphone in her mechanical right hand, between their two mouths, and they both sing into it; 1 has one arm around D's shoulders and the other fist in the air. The microphone does not cover their faces.

CENTER, on the BLOOD ORANGE splash: 2 (blue cat helmet, face never visible) stands alone, a few steps behind 1 and D. She is STARING AT 1 AND D: head and shoulders turned to the left, the front of the helmet pointing directly at the two singers, not at us and not at anyone else. She is furious with jealousy: helmet lights burning red, one fist on her hip, the other crushing a can, soda exploding, a jagged flame shaped aura behind.

FOREGROUND RIGHT, big figures, on the ACID YELLOW splash: B (short black hair with magenta tips, yellow glasses, goatee, black and yellow jacket) leans in with raised eyebrows, fascinated, yellow glasses sliding down his nose, looking at an opened cybernetic forearm on a crate, its plates lifted to show pistons and colored wires; 4 (short dark hair, orange tabby ears, metal arms, orange backpack) explains it with enthusiasm, pointing at the mechanism with a small screwdriver. Nobody is injured, no bandages.

BACK LEFT, on the TOXIC GREEN splash: A (messy green hair, purple paint around the eyes, black leather jacket with skull patches) and 3 (auburn hair, black leather jacket) arm wrestling, teeth clenched in huge grins, the table cracking, noodles flying.

BACK RIGHT, on the ELECTRIC CYAN splash: C (blue and pink bob hair, black vest, butterfly tattoo, one mechanical arm) launches small mechanical butterflies at 5 (orange and green hair, green cat headphones), who hangs upside down from an armchair, bored, catching one between two fingers.

Every person has exactly two arms. Only one microphone in the whole image. No text, no letters on the signs, no border, no signature, no weapons, no extra people.
```

### Proposte da confermare
Foglio delle cinque ragazze: `fogli/cinque-ragazze.png` (1 Mouse, 2 Pantera, 3 Tigress, 4 Doc Mittens, 5 Lynx).

**Glitched** (deciso): Ndo'vai, Aiken, Reef e Mei, con la stessa idea del set base («Questa carta non esiste», cornice rotta a scacchi magenta e neri) e un guasto diverso per ognuno. Servono le immagini. Il repository è pubblico: niente segreti del GM nelle immagini, nei nomi o nelle frasi.

### Le quattro Glitched
Motore comune in `glitched/gl.js`; ogni carta è una voce di `GL.C` con il suo shader (esempio: `glitched/ndovai.js`). Ritagli `strumenti/l_nd.py`, `l_ai.py` e `l_rm.py`, prova a istanti precisi `glprova.py`, miniatura `glfoto.py`.
Cornice rotta, scritte, cuori e scacchi del glitch si aggiungono nel montaggio, animati. Riferimenti in `fogli/png-*.jpg`; quello di Ndo'vai non è nel repository perché sembra un'illustrazione già pubblicata altrove.

| | Guasto | Nella carta | Frase |
|---|---|---|---|
| Ndo'vai | Fuori strada | l'auto sfonda la cornice, dallo squarcio entra la sabbia | «Ndo'vai.» |
| Aiken | Scacco | gli scacchi del glitch diventano la sua scacchiera, le pedine le sposta lei | «Non esiste. Quindi costa il doppio.» |
| Reef | Fuori scala | l'immagine salta a colonne, come un equalizzatore; il cavo esce a destra | «Prova, prova. Si vede?» |
| Mei | In diretta | la carta è un telefono in live, cuori e notifiche escono dalla cornice; il cavo di Reef entra da sinistra | «Siamo in diretta? SIAMO IN DIRETTA!» |

**Ndo'vai**
```text
Use the attached image ONLY as the character reference: same weathered face of an old man, red paint on the upper face and shaved head, thin black mohawk strip, dark hair behind the neck, small metal implants on the cheek, olive green bomber jacket with turquoise collar, goggles hanging around his neck. Do not copy its pose or its painting style. No rifle, no traffic cone.

Vertical 3:4. STYLE: sun bleached airbrush poster of the 1970s, grainy paper, warm orange, dusty pink and turquoise, hard desert light.

SCENE: extreme low angle, wide lens. A battered, armored nomad muscle car bursts straight TOWARD us out of a sandstorm, huge front grille and one front wheel almost touching the viewer, sand and small stones exploding forward. There is no windshield: the old man is clearly visible at the wheel, both hands on it, completely calm and silent, not smiling, looking straight at us. A cold beer bottle stands on the dashboard. Behind: endless desert road, low sun, broken highway signs without text.

The car is complete, with a clean readable outline against the dust. His face is well lit and large enough to be recognized. No text, no logos, no frame, no extra people.
```

**Aiken**
```text
Use the attached image as the character reference: same woman, short black hair with crimson tips and a small spiky ponytail, red eyes, armored metal neck, both arms fully cybernetic in glossy black metal with blades on the forearms, elegant black and crimson outfit. Do not copy its pose.

Vertical 3:4, framed from the waist up. STYLE: dark luxury oil portrait, strong chiaroscuro, deep black, crimson and gold, one cold magenta rim light.

SCENE: she sits behind a chessboard seen from slightly above, leaning toward us, elegant, powerful and dangerous, a small amused smile, like a queen who already won. One black metal hand comes forward, large in perspective, holding a chess pawn between two fingers just above the board, about to place it. The pawns are tiny glossy human figurines, anonymous, no recognizable faces. Around the board: neat stacks of plain gold coins. Thin golden threads go from the fingers of her other hand to the pieces, like puppet strings. Background almost black, blurred city lights far below.

Both metal hands have five fingers. Face clearly visible. No text, no numbers, no logos, no frame, no extra people.
```

Reef e Mei si aprono anche unite (`GL.html([2,3])`): il cavo passa da una carta all'altra. Nella sua c'è un adesivo con il viso di lei, in quella di lei un suo messaggio in chat. Si sono scambiati la giacca: lui ha addosso quella di lei, lei quella di lui. A ogni prompt si allegano tutte e due le immagini, prima quella del personaggio della carta.

**Reef** (allegare prima Reef, poi Mei)
```text
Two attached images. IMAGE 1 is the character: same young man, dark brown skin, spiky black hair with shaved lines on the side, black stud earring, black zipped high-neck top, fingerless gloves. IMAGE 2 is used ONLY for one garment: the oversized windbreaker with black, cream and yellow patches. Do not draw the person of image 2.

He is NOT wearing his own black jacket: he wears the patched windbreaker of image 2, open, clearly too small for him, sleeves pushed up to the elbows. Around one wrist he has a string of small beads wrapped like a bracelet. The patches have abstract shapes, no letters. Do not copy the poses.

Vertical 3:4. STYLE: risograph print with only four inks, fluorescent yellow, hot coral, teal and black, big halftone dots, slightly misregistered colors.

SCENE: he stands behind a huge sound mixing desk seen from the front, laughing out loud, full of energy, one hand pushing a fader up, the other holding one headphone cup to his ear. A thick coral audio cable comes out of the desk and leaves the image on the RIGHT side, at mid height. Behind him a wall of speakers, their membranes vibrating, concentric sound waves as bold graphic shapes.

Only one person. Clean readable outline around him, thick yellow rim light. Both hands have five fingers. Face clearly visible, natural skin tone readable. No text, no logos, no frame.
```

**Mei** (allegare prima Mei, poi Reef)
```text
Two attached images. IMAGE 1 is the character: same adult woman, long straight black hair with strings of small beads, big gold hoop earrings, black t-shirt, necklaces, black nails and rings, blue jeans. IMAGE 2 is used ONLY for one garment: the black jacket with the high open collar and shoulder straps. Do not draw the person of image 2.

She is NOT wearing her own patched windbreaker: she wears the black jacket of image 2, open, much too big for her, sleeves covering half of her hands. Big studio headphones hang around her neck. The t-shirt has abstract shapes, no letters. Do not copy the poses or her serious expression.

Vertical 3:4. STYLE: glossy early 2000s pop sticker art, candy colors, shiny highlights, thick white outline around the character, holographic pink and sky blue background.

SCENE: selfie point of view. She stretches one arm toward us as if holding the camera, black sleeve and hand very large in perspective at the edge of the image, the other hand making a peace sign. Winking, huge contagious smile, hair and beads flying, jacket puffed by the movement. A thick coral audio cable enters the image from the LEFT side, at mid height, and is wrapped around her wrist like a bracelet. Around her only soft bubbles and sparkles, empty space near the borders.

Only one person. Both hands have five fingers. Face clearly visible. No text, no icons, no interface, no logos, no frame.
```
