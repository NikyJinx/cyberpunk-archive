# Momenti Critici: piano del set (nome provvisorio)

Carte premio: un critico o una bella giocata, le assegna solo il GM. Protagonisti PG, PNG e scene tra loro. Il set cresce nel tempo.

## Regole decise
- Una carta già uscita a un giocatore non può più uscirgli (gli altri possono ancora trovarla). Vale per l'account.

## Proposte da confermare
- Critico: carta a caso fra quelle che mancano, al massimo una a testa per sessione. Bella giocata: la sceglie il GM.
- Set completato: il premio resta in sospeso fino alle carte nuove.
- Niente bustine, acquisti e scambi. Dedica con data e motivo su ogni carta (`?dedica=`).
- 24 carte di partenza: Il Dieci (4), L'Uno (4), In due (6), Volti e scene (10). Prima uscita da 12.

## Carte
| N. | Titolo | Chi | Stato |
|---|---|---|---|
| MC-01 | Colpo a segno (provvisorio) | Kaide e Susie | pronta; tocco = bacio |
| MC-02 | Tutti in posa (provvisorio) | Echo, Reef, Mei e Kaide | pronta; tocco = flash |
| MC-03 | All'amo (provvisorio) | Kaide e Aiken | pronta; tocco = tira il filo |
| MC-04 | Pronte a uscire (provvisorio) | Shana (rosa) e Susie (nero) | pronta; tocco = cambia le luci |
| MC-05 | Nascondino (provvisorio) | Crow e Echo | pronta; tocco = cuori |
| MC-06 | Allo specchio (provvisorio) | Kaide e Susie | pronta; tocco = scrive col rossetto |
| MC-07 | Sotto la pioggia (provvisorio) | Kaide e Susie | pronta; tocco = petali |
| MC-08 | Tempismo perfetto (provvisorio) | John, Kaide e Susie (da confermare) | pronta; tocco = John urla |
| MC-09 | Carico prezioso (provvisorio) | John e una ragazza dai capelli rossi (da confermare) | pronta; tocco = saltello e battuta |
| MC-10 | Karaoke (provvisorio) | tutta la crew | pronta; tocco = note |
| MC-11 | Non disturbare (provvisorio) | John e una ragazza dai capelli bianchi (da confermare) | pronta; tocco = accesso negato |
| MC-12 | Spintarella (provvisorio) | Echo, Reef e Mei | pronta; tocco = spinta e cuori |
| MC-13 | Terzo incomodo (provvisorio) | John, Kaide e Susie (John da confermare) | pronta; tocco = sbuffa |
| MC-14 | Ritorno a casa (provvisorio) | Echo e sua madre (nome da chiedere), Crow e due guardie sullo sfondo | **fallimento**, pronta; tocco = porte chiuse e «Bentornata a casa» |
| MC-15 | Pranzo di famiglia (provvisorio) | Echo, la madre e il padre (nomi da chiedere) | **fallimento**, pronta; incisione da banconota; l'occhio azzurro (controllo mentale della madre, `l_mc15o.py`) affiora ogni 16 s, ruota e svanisce; tocco = «Stai dritta.», Echo si raddrizza con gli occhi azzurri |
| MC-16 | Ma che cazz... | John | **fallimento**, pronta; serigrafia pop in tre riquadri (affare, click, botto); tocco = si rivede la scena |
| MC-17 | Ma quanti sono?! | Nana | **fallimento**, pronta; xilografia ukiyo-e, fuori dal magazzino della base Militech; Nana spara, fa click, si mette in guardia e gli agenti la accerchiano a cerchi (×1, ×6, ×10, ×47, «TROPPI!»); tocco = un agente vola via e ne arrivano due. Livelli da `l_mc17.py` (occhi corretti in castano, cerchio composto con il foglio di sei agenti `mc17s`) |
| MC-18 | Scelte sbagliate | John | **fallimento**, pronta; disegno da bambino a pastelli: il foglio con tre disegni (il medico, la stretta di mano, il lettino) si colora e la maestra lo corregge («Ti sei fidato?», «Non si fa!», «Voto: 2»); al primo tocco vola via e sotto c'è il covo degli Scav con John senza la mano sinistra e con i cavi dietro la testa, e quattro pezzi di cyberware appesi che dondolano; poi ogni tocco è un'altra correzione a penna rossa. Livelli da `l_mc18.py` |
| MC-19 | Non proprio come previsto | Kaide ed Echo (con Melis sullo sfondo) | **fallimento**, pronta; fumetto underground grottesco: in discoteca Kaide si mette la braindance; al primo tocco il trip (mostriciattoli e glitch), poi il risveglio: Kaide legato in primo piano, Echo legata sul bancone con Melis; poi ogni tocco Kaide si dimena e parla. Sullo sfondo le casse pompano, neon, faretti e globo brillano. Livelli da `l_mc19.py` (toglie anche la scacchiera disegnata da GPT) |

Fallimenti: `fallo:true` nella voce della carta (cornice rossa, dado sull'1, etichetta «Fallimento»). Ogni fallimento ha uno stile di disegno suo; le immagini arrivano già separate, personaggi su tinta unita e sfondo a parte (`l_mc14.py` toglie il verde; quelle di GPT sono già trasparenti: in MC-15 Echo è il file com'è, sala e genitori li separa `l_mc15.py`).
In programma (prompt in `PROMPT.md`): Kaide «Due di picche» (romanzo rosa).

Ritagli: `originali/l_mcN.py` con `mc.py` e gli strumenti di `originali/strumenti/`, da copiare in una cartella di lavoro fuori dal repository (con le sottocartelle `src/` e `out/` e `srv.py` avviato). `scatti.py` salva un PNG fermo di ogni carta. Da MC-02 in poi i livelli li posa `posa()`.
Cornice, dado e targa sono comuni a tutto il set (`index.html`); ogni carta è una voce di `C`, da aggiungere sempre in fondo.
Il set non è ancora collegato al sito: mancano catalogo, pulsanti del GM e funzioni del database.
