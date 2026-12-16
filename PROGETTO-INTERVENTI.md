# Progetto degli interventi: dalle 50 debolezze a tavole d'artista

16 dicembre 2026. Si basa su `ANALISI-PUNTI-DEBOLI.md` (i numeri fra parentesi sono i suoi punti) e su `ANALISI-CODICE.md`.
Codice: `Artismi/mader`, ramo `claude/ricette-libere`. Niente va live senza "vai live".

---

## 0. Come si lavora senza fare danni

Le regole valgono per ogni intervento, prima di qualunque riga di codice.

1. **Non si cancella niente.** Ogni intervento è un modulo nuovo o un ramo nuovo dentro un modulo esistente. Il comportamento di oggi resta raggiungibile.
2. **Ogni intervento ha un interruttore.** Si raccolgono in un solo oggetto, `st.regia2 = { pianta, inchiostro, occhio, … }`, con valori `0..1`. In prova si forzano con `window.__regia2` (come già `__motore`). Il default resta *spento* finché il confronto non lo promuove; tornare indietro vuol dire spegnere l'interruttore, senza revert.
3. **Confronto a parità di seme.** Il seme della giornata è già deterministico (`rng(st.seed + st.day * 7919)`, `day.ts:216`). Dalla stessa memoria si fanno due giri, interruttore spento e acceso, e si mettono i provini affiancati. Così si vede l'effetto dell'intervento, non del caso.
4. **Promozione per criterio, non a sensazione.** Un intervento si accende se migliora il punteggio dell'occhio (fase 0) senza peggiorare i controlli duri del redattore, e se Andrea approva il provino affiancato.
5. **Una cosa alla volta.** Ogni intervento è un commit con il suo giro A/B e il suo provino. Niente pacchetti.
6. **Le toppe di queste settimane restano** (riserva dei testi, sfoltire, mosse della seduta, intona) (7). Quando la *pianta* (fase 2) è accesa, leggono da lei invece di decidere da sole. A pianta spenta, si comportano come oggi.

---

## Fase 0 — Il banco di prova e l'occhio (prerequisito di tutto)

Senza un modo di misurare, ogni intervento successivo torna a essere un'opinione. (9, 10, 12, 14, 16, 50)

### 0.1 Script di confronto
- Nuovo `scripts/confronta.mjs` in artista-osservatore. Prende una memoria, la copia due volte e lancia due giri (`PUBBLICA=no`) con gli interruttori A e B.
- Per ogni tavola salva il PNG finale, non solo i fotogrammi del reel.
- Produce un provino affiancato A|B per tavola e un `confronto.json` con i punteggi.
- È solo additivo: non tocca `giro.mjs`, che già accetta `MEMORIA`, `PUBBLICA`, `SEQUENZA`.

### 0.2 Il corpus di riferimento
- Cartella `memoria/corpus/` con tre gruppi:
  - **storiche**: le tavole del 25 novembre – 10 dicembre, da `memoria/img`, scelte con Andrea;
  - **approvate**: quelle che Andrea indica di volta in volta;
  - **rifiutate**: gli esempi negativi, per esempio i giri 18–21.
- Un file `corpus.json` per gruppo con le misure di ogni immagine (0.3).

### 0.3 L'occhio misurato (locale, senza servizi esterni)
Nuovo `eyes/occhioVero.ts`. Lavora sulla **tavola finita** ridotta a 256 px, non sui livelli. Misura:
- **vuoto e massa**: frazione di superficie quieta, baricentro visivo, equilibrio;
- **contrasto di scala**: rapporto fra la macchia più grande e la più piccola (componenti connesse dell'inchiostro);
- **rettangoli**: quante figure hanno bordi diritti e paralleli alla pagina (il segno della macchina, 29);
- **tagli al vivo**: inchiostro che tocca il bordo;
- **gerarchia tipografica**: rapporto fra corpo del titolo e corpo del testo, quota di area occupata dal testo;
- **colore**: numero di cromie effettive, presenza e posizione di un accento, distanza dalla tavolozza della serie;
- **ripetizione**: somiglianza (hash percettivo) con le tavole degli ultimi 14 giorni (28).

Il punteggio è la **distanza dal corpus**: vicino alle storiche e alle approvate, lontano dalle rifiutate e dalle tavole già fatte. Non sostituisce il redattore: il redattore boccia gli errori, l'occhio misura la qualità (10).

### 0.4 L'occhio che vede (opzionale, decisione di Andrea)
Un modello che guarda l'immagine e la commenta da art director: "è bella? dice qualcosa? l'ho già vista?" (16).
- Il codice c'è già nel repository (`src/lib/ai/model-provider.ts`, OpenRouter, modello "design"), ma il giro su GitHub Actions oggi non ha chiavi per un modello: servirebbe un segreto nuovo nel workflow, e ogni giro ha un costo.
- Se Andrea dice di no, tutto il progetto funziona con l'occhio misurato. Se dice sì, il modello diventa un secondo giudice su 2–3 candidati per tavola, non su tutto.

### 0.5 La memoria del giudizio
- `memoria/giudizi.json`: per ogni tavola pubblicata, `{ id, voto: +1 | -1, nota }`.
- Andrea lo compila: a mano, oppure con due pulsanti su `diario.html` che generano il JSON da incollare.
- Ogni voto entra nel corpus (approvate o rifiutate) e sposta i gusti dei personaggi che hanno fatto quella tavola (14, 50).

**Uscita della fase 0:** un giro A/B produce numeri e provini affiancati, e da qui in poi ogni intervento si giudica così.

---

## Fase 1 — Le fondamenta: misurare il segno, non le scatole

### 1.1 La mappa d'inchiostro condivisa (11)
- Nuovo `hands/inchiostro.ts`: `mappaInchiostro(sheet, filtro, N = 64)` e `copertura(mappa, zona)`.
- Disegna i livelli nella loro posizione vera, con rotazione e alfa, e restituisce dove c'è segno. È la funzione che ho scritto dentro `day.ts` per i testi, portata fuori e corretta.
- Usata da `posa.ts`, `sfoltisci.ts`, `redattore.ts`, seduta e testi, ciascuno dietro `regia2.inchiostro`. Le funzioni a scatole restano.

### 1.2 Staccare dal riquadro, davvero (29, 34)
- Il criterio va corretto: oggi conta i pixel del bordo *opachi*, e così non è mai scattato. Deve riconoscere il fondo dal **colore uniforme del bordo**, anche quando è sfumato o semitrasparente.
- Tre esiti, scelti dal linguaggio:
  - **scontornare**: il segno senza fondo;
  - **ritagliare apposta**: una forma netta (cerchio, taglio diagonale, strappo per il collage);
  - **lasciare il riquadro**: ma solo se è voluto, quindi al vivo o grande, mai un francobollo al centro.
- Bordi senza aloni: maschera con soglia adattiva e un pixel di erosione prima della sfumatura.

### 1.3 Fedeltà (35)
- I generatori si fanno alla risoluzione finale della figura, non piccoli e poi ingranditi: si passa la misura prevista quando si chiama il generatore.
- Le figure che dovrebbero crescere oltre 1,5× la loro risoluzione si rigenerano o si tengono più piccole.

---

## Fase 2 — La pianta: progettare l'intero prima delle parti

È il cambiamento principale: da accumulo ripulito a progetto (2, 3, 4, 7, 8).

### 2.1 La pianta della tavola
Nuovo `mind/pianta.ts`. Una **pianta** descrive la tavola prima che esista:
- **protagonista**: che cosa è (generatore, disegno, pezzo d'altri, parola), dove sta, quanto è grande, se è **tagliato al vivo** e su quale lato (21);
- **comprimari**: 0–N (il numero viene dal linguaggio, non da un tetto unico, 23), ciascuno con la sua **relazione** con il protagonista: rima di forma, eco di scala, contrappunto, sequenza, sguardo (24);
- **testo**: posizione e ruolo:
  - accanto;
  - sopra l'immagine, voluto;
  - dietro il soggetto;
  - tagliato dal soggetto;
  - a tutta pagina (18, 19);
- **profondità**: che cosa sta davanti e che cosa fa da quinta (25);
- **direzione**: ortogonale, diagonale, radiale (26);
- **accento**: un punto solo, con dove e quale colore (38);
- **vuoto**: quanto e dove (17).

### 2.2 Le piante nascono dal linguaggio, non da coordinate fisse (22)
- Ogni `lay` del libro (griglia, coppia, vuoto, diviso, zoom, sovrapposti, orbita, solo) diventa un **generatore di piante** con regole e rotture. Per esempio, "vuoto" vuol dire 60–80% di quiete con il soggetto sul bordo, a volte tagliato; non più "x in [1/3, 2/3]".
- Le coordinate di oggi (`mind/episodio.ts`, lo `switch` dei layout) restano come ripiego.
- I **punti forti** diventano una possibilità fra tante, con una quota di rottura per linguaggio: il costruttivismo rompe sempre, lo svizzero quasi mai (17).

### 2.3 I bozzetti (3, 4)
- Per ogni tavola si generano **6 piante** e se ne fanno 6 **miniature rapide** (256 px): silhouette e toni veri dei pezzi già pronti, rettangoli di testo, nessun effetto.
- L'occhio (fase 0) le confronta e sceglie la migliore. Il log racconta perché: "la terza: il taglio al vivo e il titolo dietro la figura la avvicinano alle tavole del 2 dicembre". La spiegazione diventa il motivo vero della scelta (8).

### 2.4 Tutti i passi obbediscono alla pianta (2, 7)
A pianta accesa:
- l'atelier mette il disegno dove la pianta dice;
- la stratifica porta solo i comprimari che la pianta prevede;
- lo sfoltire toglie ciò che la pianta non contiene;
- i testi vanno nel ruolo e nella zona della pianta (anche sopra o dietro le figure, se previsto);
- le sovrapposizioni previste non sono errori: il redattore le riceve come "volute" e non le boccia.

### 2.5 Il ciclo fai–guarda–rifai (4)
Dopo il rendering, l'occhio guarda la tavola vera. Se è lontana dalla miniatura scelta (la pianta non si è realizzata), si ritocca la pianta e si rifà al massimo una volta.

---

## Fase 3 — La città dentro la tavola

(1, 13, 15, 28)

### 3.1 Le ossessioni dei personaggi (13, 28)
- Nuovo campo persistente per abitante, `ossessione`:
  - **motivo**: una forma, un soggetto, un generatore preferito;
  - **taglio**: come inquadra;
  - **materiale**: retino, carta, fotocopia, luce;
  - **tic tipografico**: per esempio sempre in basso a destra, sempre maiuscolo tagliato, sempre una parola sola.
- Nasce dalla storia che il personaggio ha già (ricerche, atelier) e cambia lentamente con i giudizi (0.5).
- Pesa sulla scelta delle piante: un autore si riconosce dalla tavola.

### 3.2 La seduta modifica la pianta (15)
- Le voci della seduta non estraggono più una delle 9 operazioni: propongono **modifiche alla pianta**. Esempi: "il titolo dietro la figura", "taglia la figura a destra", "togli un comprimario".
- Ogni modifica si prova in miniatura, e passa solo se l'occhio la preferisce. La discussione cambia davvero la tavola.

### 3.3 La città prima della pubblicazione (1)
- Le tavole vive e l'assemblea di `cittaGiro` (oggi *dopo* la pubblicazione) producono le **piante proposte** per le tavole del giorno dopo. La sequenza le esegue.
- L'ordine del giro non cambia: si usa il prodotto della città del giorno prima, quindi i tempi su Actions restano uguali.
- È la decisione dell'11 dicembre (ANALISI-INSIEME §8) resa operativa senza riscrivere né la città né la sequenza. **Da confermare con Andrea.**

---

## Fase 4 — Immagini e materia

(5, 27, 28, 30, 31, 32, 33, 39)

### 4.1 I generatori come materia, non come dimostrazione (27)
Tre usi nuovi, scelti dalla pianta:
- **dettaglio**: un taglio stretto e ingrandito dentro l'output del generatore, non il disco intero;
- **riempimento**: la texture del generatore dentro una forma dell'atelier o dentro le lettere del titolo;
- **fusione**: due generatori in maschera reciproca.

### 4.2 Rotazione e memoria dei generatori (28)
- Registro di uso per generatore e motivo (ultimi 14 giorni).
- La pianta penalizza ciò che si è visto di recente, salvo che sia l'ossessione dichiarata di un autore. In quel caso deve **svilupparsi**, non ripetersi.

### 4.3 Recupero dei moduli spenti (5)
- Revisione uno a uno dei 27 moduli non raggiungibili. Prima `luce`, `superficie`, `vettori`, `sguardo`, `composizione`.
- Ognuno si collega come strumento della pianta, dietro interruttore. Se non serve resta dov'è: niente si cancella.

### 4.4 La stampa nel percorso normale (32, 33, 39)
- `hands/stampa.ts` (bicromia, retino, sovrastampa, carta) diventa una **finitura per linguaggio** applicata alla tavola intera, non solo sul percorso del motore. Riso, collage, costruttivismo e brutalismo la usano; minimo e svizzero quasi mai.
- La pelle diventa il **materiale** della tavola: carta con fibra e luce non uniforme, non un velo al 40%.
- **Fuori registro voluto**: gli inchiostri si sfasano di 1–3 px, a seconda del linguaggio.

### 4.5 Materiale trovato (31)
- Per collage, riso e fanzine: fotografie e scansioni da archivi in **pubblico dominio o con licenza libera** (`hands/riferimenti.ts` sa già cercare), trattate (duotono, retino, strappo).
- Ogni immagine ha fonte e licenza salvate in memoria. **Da decidere con Andrea quali archivi.**

### 4.6 Più vocabolario per il disegno (30)
- Nuove `cose` in `forme/parti.json` nate dai temi delle letture del giorno.
- Il disegno dell'atelier usa i generatori come riempimento (4.1), così anche una sagoma semplice ha dentro qualcosa.

---

## Fase 5 — Colore

(36, 37, 38)

- **Tavolozze dal corpus e dalla memoria**: si estraggono dalle tavole approvate e dalle immagini trovate, non solo dai toni nominati. I toni nominati restano come base (36).
- **Intona più delicata** (37): tolleranza per linguaggio (glitch e acido quasi senza), più una **zona protetta**, cioè l'accento della pianta e un incidente di colore per tavola, che non si intona mai.
- **L'accento ha un posto** (38): lo decide la pianta. Il resto della tavola sta nella tavolozza; l'accento è uno solo.

---

## Fase 6 — Tipografia e testi

(40–46)

### 6.1 Titoli d'autore (41)
- Per ogni tavola, **20 candidati** fra le frasi già prodotte dalla città (relazioni, ricerche, letture), poi una selezione: brevi (2–6 parole), concreti, senza i modelli a schema ("Come si fa a…", "passando da…", "che cosa tiene insieme…"), mai già detti.
- I modelli di frase restano per il diario e i testi lunghi; sulla tavola vanno solo i candidati scelti.
- Opzionale, se si accende 0.4: il modello sceglie fra i candidati, non li inventa.

### 6.2 Mai troncare (44)
Il corpo entra intero o si taglia a fine frase. Se non entra, si toglie il corpo e resta il titolo.

### 6.3 La lettera come immagine (42)
Trattamenti nuovi per linguaggio, tutti in `hands/tipo.ts` come modi aggiuntivi:
- titolo tagliato dal bordo;
- lettere a scale diverse;
- crenatura stretta;
- parola riempita da un generatore;
- parola ripetuta come pattern.

### 6.4 Il titolo risponde all'immagine (43)
- La pianta dà al titolo una relazione: segue la diagonale del protagonista, si incastra nel suo vuoto, gli passa dietro.
- I 7 modi restano; la scelta viene dalla pianta, non da `pickPesato`.

### 6.5 Leggibilità per posizione, piastre per ultime (40)
Prima si cerca il posto dove il testo si legge; le piastre e gli aloni solo se il linguaggio li vuole (brutalismo, collage) o come ultima risorsa.

### 6.6 Apparato solo dove serve (45)
"fonte", "fig." e numerazione solo nei linguaggi editoriali (svizzero, datapoesia), e allineati alla gabbia.

### 6.7 Una gabbia sola (46)
`apriGabbia` diventa la gabbia della **pianta**: figure e testi si allineano alle stesse colonne e linee, e si rompe solo dove la pianta lo dice.

---

## Fase 7 — Serie, ritmo, reel

(47, 48, 49)

- **L'arco della serie** (47): le 6 piante del giorno si fanno insieme. Un motivo appare piccolo nella prima tavola, protagonista al centro della serie, frammento nell'ultima. Ci sono un'apertura, un culmine e una chiusa, e l'occhio misura anche la serie.
- **Il reel anima l'immagine, non il cantiere** (48):
  - sulla tavola finita: movimento di camera, rivelazione per maschera, respiro del generatore, tipografia che entra;
  - la genesi a strati resta una delle possibilità, non l'unica;
  - basta con le lunghe pause ferme.
- **Il ritmo irregolare** (49): giorni eccezionali decisi dalla città, cioè una tavola sola, solo tipografia o una serie spezzata, con frequenza bassa e mai due di fila.

---

## Fase 8 — Il motore di impaginazione, riallacciato al libro

(6)

- Il motore (`hands/motore.ts`, `compose.ts`) torna come **una delle sorgenti di piante**, non come percorso parallelo: le sue impaginazioni diventano piante e passano dai bozzetti e dall'occhio come le altre.
- Usa caratteri, colori e scale del linguaggio.
- Resta spento (`p = 0`) finché l'occhio non dice che le sue piante battono le altre.

---

## Ordine, dipendenze, verifiche

| Fase | Dipende da | Interventi (commit) | Verifica |
|---|---|---|---|
| 0 Banco e occhio | — | 0.1, 0.2, 0.3, 0.5 (0.4 se approvato) | l'occhio dà punteggi alti alle storiche e bassi ai giri 18–21 |
| 1 Fondamenta | 0 | 1.1, 1.2, 1.3 | niente rettangoli nei provini; sovrapposizioni misurate sull'inchiostro |
| 2 Pianta | 0, 1 | 2.1–2.5 | A/B: punteggio dell'occhio più alto, provini approvati da Andrea |
| 3 Città | 2 | 3.1, 3.2, 3.3 | autori riconoscibili in una serie di 3 giorni |
| 4 Materia | 2 | 4.1–4.6 | nessun "disco intero"; rotazione dei motivi in 14 giorni |
| 5 Colore | 2 | 5 | accento unico misurato; meno appiattimento |
| 6 Tipografia | 2 | 6.1–6.7 | nessun troncamento; nessuna frase a schema; titolo in relazione |
| 7 Serie e reel | 2, 6 | 7 | arco misurato; reel senza pause ferme |
| 8 Motore | 2 | 8 | solo se batte le altre piante |

- Le fasi 4, 5 e 6 sono indipendenti fra loro e si possono alternare.
- Ogni commit è seguito da un giro A/B locale e da un provino inviato ad Andrea.

## Decisioni che spettano ad Andrea

1. **L'occhio che vede (0.4)**: usare un modello di visione nel giro (un segreto nuovo nel workflow e un costo per giro), oppure solo l'occhio misurato?
2. **La città prima della pubblicazione (3.3)**: le tavole pubblicate nascono dalle piante della città, come deciso l'11 dicembre?
3. **Il corpus (0.2)**: quali tavole storiche sono il riferimento, e quali giri sono gli esempi negativi?
4. **Il materiale trovato (4.5)**: quali archivi in pubblico dominio usare?
5. **Come dare i giudizi (0.5)**: a mano nel JSON, oppure con pulsanti sul diario?

## Corrispondenza punti → interventi

| Punti | Intervento |
|---|---|
| 1 | 3.3 |
| 2, 3, 4 | 2.1–2.5 |
| 5 | 4.3 |
| 6 | 8 |
| 7 | 0 (regola 6), 2.4 |
| 8 | 2.3 |
| 9, 10, 12, 16 | 0.3, 0.4 |
| 11 | 1.1 |
| 13 | 3.1 |
| 14, 50 | 0.5 |
| 15 | 3.2 |
| 17, 22 | 2.2 |
| 18, 19 | 2.1, 2.4, 6.4 |
| 20, 21, 23–26 | 2.1, 2.2 |
| 27 | 4.1 |
| 28 | 4.2, 3.1 |
| 29, 34 | 1.2 |
| 30 | 4.6 |
| 31 | 4.5 |
| 32, 33, 39 | 4.4 |
| 35 | 1.3 |
| 36, 37, 38 | 5 |
| 40–46 | 6.1–6.7 |
| 47, 48, 49 | 7 |
