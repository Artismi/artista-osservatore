# 50 punti deboli: perché la città non fa ancora tavole da artista

16 dicembre 2026. Analisi del codice su `Artismi/mader`, ramo `claude/ricette-libere` (`src/lib/studio-agent`, `apps/artista`), letta insieme ai giri di prova 16–31.
Per ogni punto: **che cosa**, **dove** e **perché si vede che è una macchina**. In fondo, le priorità.

---

## A. Architettura: chi fa davvero la tavola

1. **La città non disegna le tavole pubblicate.** Tavole vive, giornata libera e assemblea (`cittaGiro`, `giro.ts:499`) girano *dopo* la pubblicazione. Le tavole pubblicate escono dalla sequenza di `day.ts`. Quindi l'intelligenza della città (relazioni, discussioni, ricerche) arriva alla pagina solo come testo, non come scelte visive.
2. **La tavola è un accumulo poi ripulito, non un progetto.** In `day.ts` circa 18 passi (opera, atelier, stratifica, seduta, intona, sfoltisci, occhio, testi) mettono ciascuno le proprie cose senza conoscere gli altri; poi altri passi tolgono e spostano. Un artista parte da un'idea dell'intero; qui l'intero non esiste finché non è finito.
3. **Manca il bozzetto.** Non si fanno 4–6 miniature alternative da confrontare a occhio prima di realizzarne una. I "bozzetti" di `mind/opera`/`grammatica` sono scelte di parametri, non immagini.
4. **Un solo tentativo per tavola.** Non c'è il ciclo "faccio, guardo, rifaccio" sui pixel: il redattore può bocciare o ritoccare, non ripensare.
5. **27 moduli mai raggiunti** da `app/page.tsx` (anima, composizione, luce, superficie, vettori, sguardo, personaggi, schemi…). Sono capacità scritte e perse: luce, superfici e vettori sono esattamente ciò che manca alle immagini.
6. **Il motore di impaginazione è spento** (`motore` p=0). Quando l'ho acceso dava un aspetto da sito web, perché non è mai stato legato al libro dei linguaggi. È un pezzo intero in attesa.
7. **Le toppe si accumulano.** Le mie modifiche di queste settimane (intona due volte, testi tolti e rimessi, sfoltire, mosse della seduta, riserva dei testi) sono riparazioni locali. La catena diventa più lunga e meno leggibile, e nessun passo è responsabile dell'immagine finale.
8. **Le scelte si tirano a sorte e poi si raccontano.** Contando le chiamate `r()`: 79 in `day.ts`, 40 in `mind/grammatica.ts`, 30 in `mind/episodio.ts`. Il log dice "porto X su un punto forte" o "allineo X su Y", ma la mossa è estratta fra poche possibili. La spiegazione è decorativa, non è il motivo.

## B. Giudizio: nessuno guarda l'immagine

9. **Nessun occhio vede l'immagine come immagine.** `mind/giudice.ts`, `criteria.ts`, `curatore.ts` ed `eyes/gusto.ts` leggono metadati e numeri, non pixel. Solo `redattore`, `judgement` e `measure` leggono i pixel, e solo per misure basse (contrasto, margini, sovrapposizioni).
10. **Si misurano i difetti, non la qualità.** Il redattore boccia ciò che non si legge o esce dai margini. Una tavola senza errori prende un voto alto anche se è banale: il giro 31 è pulito e piatto.
11. **Si misurano rettangoli, non segni.** `posa`, `sfoltisci` e il redattore usano la scatola del canvas, non l'inchiostro. L'ho visto nel giro 29: copertura 100% ovunque per colpa di un livello grande quasi quanto la pagina.
12. **Nessun riferimento misurato.** Né le tavole storiche (25 novembre – 10 dicembre) né lavori di designer veri sono usati come bersaglio: quanto vuoto, quanto grande il titolo, quanti elementi, che rapporti di colore. Niente confronta il risultato con "come lo farebbe un artista".
13. **Il gusto è fatto di numeri, non di ossessioni.** I personaggi differiscono per `densita`, `contrasto`, `rumore` (0..1). Un artista si riconosce da ciò a cui torna sempre (un motivo, un taglio, un errore), e qui nessuno ce l'ha.
14. **Non c'è memoria di ciò che ha funzionato a vederlo.** `esitoRegistro` registra l'interesse della direzione, non quali composizioni, palette o tagli sono piaciuti. Le critiche di Andrea non diventano dati.
15. **La seduta è teatro.** I personaggi discutono e motivano, ma la modifica che esce è una delle 9 operazioni di `hands/seduta.ts`. La discussione non cambia il repertorio.
16. **Manca il veto finale del direttore artistico.** Si pubblica se non ci sono difetti duri. Nessuno si chiede "è bella? dice qualcosa? l'ho già vista?".

## C. Composizione

17. **Terzi e punti forti come ricetta universale.** La seduta (op0) e lo sfoltire (`PUNTI`) portano tutto sugli stessi 8 punti, quindi le tavole si somigliano. I designer rompono la griglia di proposito.
18. **Il testo va dove avanza spazio.** Con la mia ultima modifica il testo va nella fascia più vuota: è un riempitivo, non un coprotagonista. Nei lavori d'artista testo e immagine si incastrano.
19. **La sovrapposizione è solo un errore.** Lo sfoltire caccia le figure che toccano i testi. Non si può più fare un titolo dietro al soggetto, una figura che taglia la parola, un testo stampato sull'immagine: sono gesti tipici del graphic design d'autore.
20. **Poco contrasto di scala.** Le figure stanno fra 0,4 e 0,66, i titoli fra 0,065 e 0,19 di altezza. Mancano il dettaglio minuscolo contro il taglio enorme, salvo il layout `zoom`.
21. **Niente taglio al vivo.** Il margine obbligatorio (`M=0.06`) impedisce di tagliare il soggetto sul bordo, che è uno dei gesti più riconoscibili di un fotografo o di un designer.
22. **I layout sono formule a coordinate fisse.** In `mind/episodio.ts` (`case 'vuoto'`: x in [1/3, 2/3], y 0,3 o 0,62; `griglia`: 0,18 + …) gli 8 layout del libro sono posizioni scritte a mano, e dopo pochi giorni si riconoscono.
23. **Il tetto di figure appiattisce i linguaggi.** `dirS.figure` (1–3) vale anche per collage, ornamento e ossessione, che vivono di molti elementi. Tutti i linguaggi finiscono nella stessa pagina con 1–3 figure.
24. **Gli elementi non hanno relazioni fra loro.** `posaRispetto` mette accanto, sopra o allineato, ma non c'è rima di forme, direzione degli sguardi, ritmo, sequenza o tensione fra due cose.
25. **La profondità non è progettata.** L'ordine dei livelli è l'ordine di arrivo. Primo piano, quinta e sfondo non sono decisi.
26. **Le diagonali non sono struttura.** La rotazione è rara o casuale; il costruttivismo dichiara "diagonali" ma l'impaginazione resta ortogonale.

## D. Immagini e generatori

27. **I generatori producono dimostrazioni, non immagini.** Tessere di pattern, dischi di shader, bersagli concentrici: si riconoscono subito come output generativo (giri 26, 30, 31).
28. **Sempre gli stessi motivi.** Cristallo, camera, universo, shader e pattern tornano ogni giorno; i cerchi concentrici compaiono nei giri 26, 27, 30 e 31.
29. **Ritagli rettangolari.** L'output dei generatori resta nel suo canvas quadrato. Il distacco dal riquadro del giro 31 non è mai scattato, e il rettangolo incollato è il segnale più evidente di una macchina.
30. **Il vocabolario del disegno è piccolo.** I disegni dell'atelier nascono da `forme.json` e `parti.json`, e `disegnoUtile` ne scarta molti (blocchi pieni, sagome piatte). Restano pochi soggetti, sempre gli stessi.
31. **Niente fotografia o materiale trovato.** `hands/riferimenti.ts` sa cercare immagini, ma nelle tavole pubblicate non entrano fotografie, scansioni o ritagli veri, che sono la materia prima di collage, riso e fanzine.
32. **Niente mano.** Non c'è variazione del tratto, fuori registro voluto o imperfezione di stampa. `hands/stampa.ts` (bicromia, retino, sovrastampa) lavora solo sul percorso del motore, che è spento.
33. **Le texture sono veli.** La "pelle" (grana, retino, materia) si appoggia sopra a opacità ridotta invece di essere il materiale dell'immagine.
34. **Lo scontorno lascia aloni.** `scontorna` toglie per distanza di colore con una rampa morbida, e su fondi non uniformi restano bordi fantasma.
35. **Fedeltà bassa.** Figure nate su canvas piccoli e poi ingrandite risultano sfocate, come la radice nel rettangolo sfumato del giro 30–31.

## E. Colore e materia

36. **Poche tavolozze, sempre quelle.** I toni nominati (carta, osso, cenere, acido, sangue…) sono un insieme chiuso, e fondi crema e lime si ripetono.
37. **Intona appiattisce.** La gradient map sulla tavolozza (`hands/intona.ts`) porta tutto verso un duotono uniforme e cancella l'incidente di colore che un artista tiene.
38. **L'accento non ha un posto.** Manca la decisione "un solo rosso, lì": l'accento si spande dove capita.
39. **Il fondo è una tinta piatta.** Non ci sono carta, luce, ombra di stampa o variazione: il fondo è un riempimento.
40. **La leggibilità è risolta da interfaccia.** Piastre, aloni ed evidenziatori (`leggibile` in `hands/tipo.ts`) sono soluzioni da UI. Un designer sceglie dove mettere il testo perché si legga, o accetta che si legga poco.

## F. Tipografia e testi

41. **I testi suonano da macchina.** Titoli e corpi nascono da frasi a modello: "Come si fa a {voglia}? {capo} ha un'idea: {mezzo}." (`mind/intelligenza.ts:165`), "che cosa tiene insieme {det:t}" (`mind/episodio.ts:51`), "passando da X a chi pensa a «storia»…". I titoli d'artista sono brevi e carichi.
42. **Pochi caratteri e poco trattamento.** Una coppia fissa per linguaggio, e nessun lavoro espressivo sulla lettera: crenatura, lettere tagliate, scala dentro la parola, parola come immagine.
43. **Il titolo non guarda l'immagine.** I 7 modi tipografici si scelgono a pesi casuali (`pickPesato`); il titolo non segue le forme, le direzioni o i vuoti della figura.
44. **Testi troncati.** I corpi lunghi finiscono con "…", e una tavola con una frase interrotta sembra un'anteprima, non un'opera.
45. **Le didascalie sono un tic.** "fonte: …", "fig. — …" e la numerazione sono minuscole e sempre negli stessi posti: un apparato che non serve alla tavola.
46. **Due gabbie separate.** `apriGabbia` allinea i testi su colonne e linee di base, ma le figure non conoscono quella gabbia. Testo e immagine non stanno sulla stessa struttura.

## G. Serie, tempo e reel

47. **La serie è coerente solo nel colore.** Nelle 6 tavole non c'è un motivo che ritorna e si sviluppa, né un inizio, un culmine e una chiusa.
48. **Il reel mostra il montaggio.** L'animazione genesi costruisce i livelli in ordine: si vede la macchina che assembla, poi una lunga pausa ferma. Un'animazione d'autore muove l'immagine, non il suo cantiere.
49. **Il ritmo è sempre lo stesso.** Stessa struttura ogni giorno (6 tavole, stessa catena). Mancano i giorni eccezionali: una tavola sola, solo tipografia, una serie spezzata. Il ritmo irregolare è parte dell'identità di un artista.
50. **Il ciclo con Andrea è fuori dal codice.** Ogni critica diventa una mia modifica scritta a mano; il sistema non impara da "questo sì, questo no".

---

## Priorità: i 10 punti che cambiano di più

| # | Intervento | Punti |
|---|---|---|
| 1 | Un **occhio vero** che guarda la tavola finita (miniatura) e la confronta con un corpus di riferimento: le tavole storiche e quelle che Andrea approva | 9, 10, 12, 16 |
| 2 | **Bozzetti in miniatura**: 4–6 composizioni dell'intero prima di realizzarne una, scelte da quell'occhio | 2, 3, 4 |
| 3 | La **città dentro la tavola**: la composizione si decide in tavole vive e assemblea, la sequenza esegue | 1, 15 |
| 4 | **Misurare l'inchiostro, non le scatole**, ovunque (posa, sfoltire, redattore) | 11 |
| 5 | **Mai più rettangoli**: figure staccate dal riquadro o ritagliate apposta, al vivo | 21, 29, 34 |
| 6 | **Testo e immagine insieme**: sovrapposizioni volute, titolo che risponde alla forma, una gabbia unica | 18, 19, 43, 46 |
| 7 | **Titoli d'autore**: brevi, scelti fra molti candidati, mai troncati | 41, 44 |
| 8 | **Ossessioni dei personaggi**: motivi, tagli e materiali ricorrenti e riconoscibili | 13, 28 |
| 9 | **Materia**: stampa, carta, retino e fuori registro nel percorso normale; recuperare luce, superficie e vettori | 5, 32, 33, 39 |
| 10 | **Memoria del giudizio**: le critiche di Andrea diventano dati che pesano sulle scelte | 14, 50 |
