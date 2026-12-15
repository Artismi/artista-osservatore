# Analisi del codice: come nasce davvero una tavola pubblicata

**Data e codice analizzato:**
- 15 dicembre 2026.
- Codice di mader, ramo `claude/ricette-libere`: `src/lib/studio-agent`, 227 file, circa 42.000 righe.
- `apps/artista/src/lib/studio-agent/giro.ts`: esiste solo nell'app, non viene sincronizzato da `src`.
- `giro.mjs` di artista-osservatore.

**Il problema di partenza:** Andrea vede tavole e reel «a caso»: elementi sovrapposti, testi dietro, impaginazioni che non vengono da dove si penserebbe. Questa analisi ricostruisce cosa gira davvero, in che ordine, e chi tocca la tavola. Serve a smettere di correggere a valle senza vedere l'insieme.

---

## 1. Il giro, dall'inizio alla fine

`giro.mjs` (GitHub Actions, o `node giro.mjs` in locale):
1. **Avvio.** Avvia l'app Next in Chromium invisibile e le ridà la memoria (archivio, immagini, cassetto).
2. **`agenda()` (giro.ts):** decide cosa deve uscire. Il reel è obbligato ogni 2 ore; ogni 45 minuti esce qualcosa, e il reel pesa di più.
3. **`giro()` (giro.ts):**
   - `preparaCosmo` e il fotografo del cosmo;
   - N «studi»: `runDay` senza episodio, cioè opere singole, la vecchia funzione `tavola()` in `day.ts`;
   - **la sequenza:** `runDay` con episodio e reel, che passa da `episodioCurato` a `episodioCuratoDentro` in `day.ts`. **Le tavole pubblicate nascono tutte qui.**
4. **Musica e reel:** `branoSequenza` e `reelSequenza` (il reel lo monta `reelTavole` con la genesi), poi la pubblicazione.
5. **Città e bottega, dopo la pubblicazione:**
   - `bottegaGiro` (mind/bottega);
   - `cittaGiro`: vita, ricerche, atelier, **giornata libera, tavole vive, assemblea del giorno** (hands/giornata.ts).
6. **Salvataggio:** memoria, sito, tessuti, gesti.

**Conseguenza:** l'architettura decisa l'11 dicembre (vedi `ANALISI-INSIEME.md` §8) gira, ma **dopo** la pubblicazione e in un mondo a parte. Le tavole vive, la giornata libera e l'assemblea non producono le tavole che escono. Quello che esce lo fa ancora la sequenza imposta.

Dalla città nella sequenza entrano solo tre cose:
- il disegno migliore dell'atelier di chi fa la tavola;
- i pezzi portati in seduta;
- le animazioni delle tavole vive nel reel, se ci sono.

## 2. La catena di una tavola della sequenza, passo per passo

Tutto in `day.ts`, `episodioCuratoDentro`, dentro il ciclo sulle schede. Per ogni passo: **chi lo fa**, **cosa tocca** (immagine e/o testo) e **come decide**.

| # | Passo | Dove | Tocca | Come decide |
|---|---|---|---|---|
| 0 | Regista, linguaggio, tono, follie, direzione | day.ts 586–636, mind/linguaggi, mind/direzione | la cornice | il linguaggio dà toni, armonie, strumenti, `lay` (griglia, coppia, vuoto, diviso, zoom, sovrapposti, orbita, solo) e `tipo` (carattere, maiuscolo, barra, scala) |
| 1 | Brief al tavolo | mind/brief, mind/tavolo | caratteri, economia, gabbia, sagoma | le menti sedute rispondono a giri, fino al consenso |
| 2 | Redazione a monte (tolleranza ΔE) | mind/redazioneReel | tono | dai geni del tavolo *(questa sessione)* |
| 3 | Chi fa la tavola, «a modo suo» o no | day.ts 712–755 | tono, carattere | estrazione pesata |
| 4 | Banco: forgia, componi, correggi | mind/laboratorio, day.ts 756–790 | immagine | probabilità |
| 5 | **Opera:** intenzione, grammatica, 6–10 bozzetti, i 2 migliori in grande | mind/intenzione, mind/grammatica, hands/impagina, componi | immagine | il voto del gusto, più il «mestiere» *(questa sessione)* |
| 6 | **`rendiScheda`:** campo, segni, poi **i testi con `impaginaTesti`** | mind/episodio 308–460, hands/tipo, hands/gabbia | immagine **e testo** | `lay` del linguaggio, scelto con `scegliVisiva` (impara dal suo occhio); `tipo` del linguaggio; caratteri del brief; gabbia; sagoma di serie; zona riservata della regia *(questa sessione)* |
| 7 | Discernimento: chi l'ha fatta la guarda; se non gli piace la rifà da capo | day.ts 808–835 | tutto | gusto e distanza dalle altre tavole |
| 8 | Redattore (1ª volta): se ci sono difetti duri la rifà, al più due volte | eyes/redattore | tutto | regole (si legge, margini, testi che si pestano) |
| 9 | **Stratificare:** i pezzi degli altri, sotto i testi | day.ts 846–872, hands/posa | immagine | `posaRispetto` col gusto: chi ama la densità sovrappone |
| 10 | Intonare: le immagini fuori tavolozza riportate nei colori della serie | hands/intona *(questa sessione)* | immagine | ΔE |
| 11 | **Disegno dell'atelier:** grande, quasi al centro, sotto i testi | day.ts 881–915 | immagine | il migliore per voto; fuori dalla zona dei testi *(questa sessione)* |
| 12 | **Seduta:** 3–5 persone, mosse provate e tenute se nessuno le rifiuta | hands/seduta | immagine **e testo** | **casuale** (vedi §3) |
| 13 | Sfoltire | hands/sfoltisci *(questa sessione)* | immagine, ordine dei livelli | quante figure regge il linguaggio |
| 14 | Motore dei modelli (spento di base) | hands/motore, components/studio/compose | tutto | stile e impaginazione da `sceltePer` |
| 15 | **Occhio** (se non c'è il motore) | hands/occhio | immagine **e testo** | protagonista su un punto forte, figure nei margini, **scala tipografica modulare**, **griglia a 12 colonne**, contrasto |
| 16 | Redattore e tavolo della serie (2ª volta): misura, blocca a maggioranza, ripara | eyes/redattore, mind/tavolo | testo (sposta, toglie, aggiunge piastre) | regole, più il voto delle menti |
| 17 | Salvataggio, cassetto, tavola viva dell'autore, animazione, voto delle cerchie | day.ts 1000–1040 | — | — |
| 18 | Reel: le tavole che escono, animate dalla genesi sul brano degli autori | day.ts `reelTavole`, hands/genesi | — | — |

**Il punto:** i testi si impaginano al passo 6. Dopo, sulla stessa tavola passano **dieci mani in fila**, dal 7 al 16. Ognuna aggiunge, sposta o ridimensiona con un criterio suo e non sa cosa faranno le altre.
- Tre mani aggiungono immagini: stratificare, disegno dell'atelier, seduta.
- Tre spostano o ridimensionano i testi: seduta, occhio, redattore.
- Due rifanno la tavola da capo: discernimento e redattore 1.

Non esiste un momento in cui qualcuno guarda la tavola finita e la impagina come una pagina sola. È la «composizione a caso» che vede Andrea.

## 3. Dove entra il caso (trovato nel codice)

- **Seduta** (`hands/seduta.ts`, funzione `prova`): ogni seduto propone mosse con un salto casuale.
  - **op 0:** sposta una figura di `n(0.18)`, cioè fino a circa 1/5 della pagina in una direzione qualsiasi.
  - **op 1:** la ingrandisce o rimpicciolisce a caso.
  - **op 4:** **scambia l'ordine di due livelli**, quindi un testo può finire sotto un'immagine.
  - **op 5:** **sposta un testo** a caso.
  - **op 6:** mette una fascia di carta sotto un testo.
  - **op 7:** porta un pezzo dell'atelier in un punto a caso.
  - La mossa si tiene se nessuno la rifiuta, giudicando col gusto (misure di densità, contrasto, vuoto). Il gusto non conosce l'allineamento, la gerarchia o la gabbia.
- **Stratificare** (`posaRispetto`): chi ama la densità sovrappone di proposito.
- **Il disegno dell'atelier** entra «grande, quasi al centro» (fino a questa sessione con scala 0.58–0.72, cioè metà tavola) dopo che i testi sono stati messi. Era lui il blocco sopra il testo nella tavola verde dei giri 16, 17 e 23.
- **L'occhio** applica la sua scala tipografica e la sua griglia a 12 colonne, diverse da quelle del brief e della gabbia (passo 1 e `hands/gabbia`). Ci sono **due gabbie**.
- **La regia della pagina** *(mia, questa sessione)*: se c'è una zona riservata, `impaginaTesti` **rimpicciolisce il titolo** finché entra (al più il 62% dell'altezza della zona). Con una fascia stretta il titolo diventa minuscolo, come «idea» nei giri 17 e 23.

## 4. Da dove vengono testo e impaginazione (le fonti, tutte insieme)

Oggi decidono la disposizione dei testi **otto fonti**, in quest'ordine:
1. `lay` del linguaggio, scelto con `scegliVisiva` e `LAY_REL` dalla relazione fra le due parole;
2. `tipo` del linguaggio (carattere, maiuscolo, barra, scala);
3. il brief al tavolo (i due caratteri della serie, l'economia, la gabbia, la sagoma);
4. `hands/gabbia` (margini, colonne, linea di base, scala modulare);
5. la sagoma di serie per gli interni del carosello;
6. la zona riservata della regia della pagina *(mia)*;
7. occhio (seconda griglia, seconda scala, contrasto);
8. seduta, redattore e motore (quando è acceso).

Nelle tavole del 25 novembre – 10 dicembre le fonti erano 1, 2 e, dal 9–10 dicembre, 3–4. Il motore era stato collegato il 25 novembre ma **spento** (p = 0). L'ho acceso io il 14 e il 15 dicembre (25%, poi 70%), ed è per questo che testo e caratteri arrivavano dai modelli del motore. Ora è di nuovo spento.

## 5. Moduli che il giro non raggiunge mai

Ce ne sono 27 su 229, calcolati con il grafo degli import a partire da `app/page.tsx`, import dinamici compresi:
- `hands/`: anima, composizione, concetto, corpo, costruisci, forma, formula, girare, laboratorio, luce, modello, montaggioInsieme, movimento, personaggi, pila, rielabora, schema, schemi, sguardo, superficie, tavola, vedute, vettori;
- `server/`: fonti, instagram, web (girano solo lato server);
- `suono/orecchio`.

È lo stesso elenco di `ANALISI-INSIEME.md` §2: **il corpo, il movimento, la tavola di concetto e la tavola a strati non toccano ancora nessuna opera.**

## 6. Cosa ho fatto in questa sessione, e come pesa

| Cosa | Effetto |
|---|---|
| Genesi del reel, mappa dei tempi, bande e durate | buono: il reel è la tavola che si fa |
| Catena a monte (curatore, redazione, redattore che sa cosa è già detto) | buono |
| Cornice del linguaggio per chi fa «a modo suo» | buono |
| Grammatica: pattern in tutti i linguaggi, tavola composta più frequente, regia della pagina | in parte buono; **la regia rimpicciolisce i titoli** |
| Disegno dell'atelier scontornato, niente sagome piatte | buono, ma resta un'aggiunta a valle dei testi |
| Intonare, sfoltire | toppe a valle: curano i sintomi della catena di §2 |
| **Motore dei modelli acceso** (14–15 dicembre) | **sbagliato**: testo e font non venivano più dal libro. Ora spento |
| Stampa per stile (bicromia, sovrastampa, retino, carta) | vale solo col motore, quindi oggi non entra |

## 7. Il nodo, e cosa propongo

Il nodo è lo stesso di `ANALISI-INSIEME.md` §3: **ogni pezzo nuovo si attacca alla vecchia catena come ritocco, invece di sostituire un passaggio.** In questa sessione l'ho fatto anch'io: sfoltire, intonare e la stampa sono altri anelli in fondo alla catena.

Propongo di cambiare l'ordine, non di aggiungere altro:

1. **Prima l'immagine intera, poi la pagina, i testi per ultimi.**
   - Tutto quello che porta immagini va **prima** dell'impaginazione dei testi: opera, stratificare, disegno dell'atelier, pezzi della seduta.
   - Dopo, **una sola** impaginazione, quella del libro: il `lay` e il `tipo` del linguaggio, dentro la gabbia del brief. Mette insieme immagine e testi sapendo tutto quello che c'è.
2. **La seduta discute l'immagine, non sposta i testi a caso.**
   - Le mosse 4 e 5 escono.
   - Le mosse 0 e 1 diventano mosse da designer: allinea alla colonna, porta su un punto forte, porta alla misura della scala. Niente salti casuali.
3. **Una sola gabbia.**
   - L'occhio usa la gabbia del brief, non una sua a 12 colonne.
   - Il redattore ripara dentro la stessa gabbia.
4. **La regia della pagina non rimpicciolisce il titolo:** se la zona è stretta, sceglie un'altra disposizione.
5. **Togliere quello che è diventato superfluo:**
   - `sfoltisci` e `intona`, se il punto 1 regge;
   - il motore, che resta spento e disponibile su richiesta.
6. **Poi, la domanda grande (§1):** le tavole che escono devono venire dalla città (tavole vive, giornata libera, assemblea) come deciso l'11 dicembre, o dalla sequenza?
   - Oggi le due cose girano separate e la città lavora dopo la pubblicazione.
   - Questa decisione va presa prima di qualunque altra correzione estetica: decide quale delle due catene va curata.
