# Passaggio di consegne — Copibolo, la cognizione artistica degli abitanti

Ciao. Riprendi un lavoro avviato in un'altra chat. Leggi tutto prima di toccare il codice.

Questo file continua `PASSAGGIO-ABITANTI.md`, `PASSAGGIO-CITTA.md` e `PASSAGGIO-PENSIERO-LINGUAGGIO.md`: le regole e il contesto di quei file valgono ancora. Leggi anche `ANALISI-COGNIZIONE-ARTISTICA.md`, che è su questo ramo: è il piano su cui stiamo lavorando.

## Chi e come
- Sono Andrea. Rispondimi in italiano: diretto, conciso, informale, senza muri di testo. Correggo in corsa con messaggi brevi, spesso con errori di battitura: interpreta il senso.
- **Copibolo** è una città procedurale di abitanti-artisti. Fanno opere, tavole, post e reel (Instagram @esselave_osbrimi).
- **Vai piano con i token.** Niente debug alla cieca: quando una strada non regge, fermati, dimmelo e proponi.

## Regole che non si toccano
- **Mai chiedere né maneggiare password o token.**
- **Niente AI esterne dentro Copibolo:** tutto è procedurale. Niente modelli, niente embedding, niente API di AI a runtime.
- **Niente live senza il mio "vai live" esplicito.**
  - Il giro live gira da `main` di `Artismi/artista-osservatore`.
  - Si lavora sui rami di lavoro: niente merge né push su `main` finché non lo dico io.
  - Una volta ho scritto "mettilo su main"; mi è stato chiesto se era un "vai live" e non l'ho confermato. Quindi **non c'è stato nessun merge**.
- **Non cancellare il lavoro vecchio.** Si aggiungono moduli nuovi: non si riscrivono quelli che ci sono (per esempio `disegno.ts` e `occhio.ts` esistevano già, per questo sono nati `amano.ts` e `sguardo.ts`).
- **Attribuzione dei doodle:** "Quick, Draw! Dataset — Google, CC BY 4.0".
- **Licenza dell'enciclopedia:** Wikipedia, CC BY-SA 4.0, da citare.
- **stateyour:**
  - tutto si legge da una fonte, niente numeri scritti a mano;
  - mai allentare le soglie dei test;
  - la copia in `apps/artista/public/stateyour/camera/` non si tocca.

## L'idea di questo filone (parole mie)
- **Gli abitanti devono disegnare, non tagliare e cucire.**
  - Non copiano le immagini: le capiscono e poi disegnano quello che vogliono.
  - Il 3D serve solo a capire meglio i soggetti, per rappresentarli, sommarli e costruirli per parti.
- **Libertà totale, niente esempi chiusi.**
  - Cercano loro i riferimenti e fanno quello che vogliono.
  - **Non devo essere io (né tu) a decidere al posto loro:** devono arrivarci loro.
- **Divisione in macchie e dettagli: sì, era la rappresentazione migliore. Cerchi: no, distruggono tutto.**
- **Ricerca astratta in parallelo,** libera.
- **Le opere singole oggi sono banali:** un gesto solo per opera. Servono tavole fitte e stratificate, costruite attorno a un concetto.
  - Esempio: chi ha lavorato giorni su una mano, migliorandola ogni giorno, alla tavola mette quella mano. Poi un testo sulla mano, uno shader che la rende più bella, uno sfondo adatto, un'immagine astratta che si sposa col concetto di "donare", una rosa disegnata da mettergli in mano. E 3D, animazione, filtri se servono.
- **Reel e post:** quando è ora di uscire, si riuniscono tutti.
  1. Scelgono le cose migliori e coordinate.
  2. Compongono un discorso che fili.
  3. Lo strutturano, lo montano, fanno le animazioni e scrivono la musica.
- **La musica:** suoni, ritmi e melodie procedurali, liberi, ma con giudizio. A volte possono uscire cose pazze, ma non sempre "campanacci dell'inferno".
- **Capire le cose per concetto (ultimo punto, il più importante adesso):**
  - **Il modello:** il cavallo va capito semanticamente. È un mammifero, quindi quattro gambe, un busto, una testa. Quanto lunghe e quanto larghe, i muscoli, dove stanno occhi, orecchie e coda: ogni pezzo disposto e capito.
  - **Gli esempi:** prima il modello; poi si leggono gli esempi e si affina il modello. Se un'immagine è troppo diversa, la si lascia. Poi il modello diventa una sua creazione.
  - **Le azioni:** deve anche pensare a cosa fa un cavallo, come muove il corpo per farlo, che sagoma ha e quale può assumere in quel caso.
- **L'enciclopedia:** dargli un'enciclopedia intera, trattata in modo che ne capiscano la struttura come una rete di significati e definizioni.

## Repo, rami, comandi
- **Codice:** monorepo `Artismi/mader`, ramo **`biblioteca`**, in testa `e53becd`. Albero pulito, tutto pubblicato.
  - La sorgente è in `src/lib/studio-agent/`.
  - Si sincronizza nell'app con `cd apps/artista && node scripts/sync.mjs`.
  - Controllo dei tipi: `cd apps/artista && node scripts/sync.mjs && npx tsc --noEmit -p tsconfig.json`.
- **Enciclopedia:** ramo **`enciclopedia`** di mader, in testa `00a0813`, nato da `biblioteca`.
  - **Non è ancora unito a `biblioteca`:** era la domanda aperta.
  - L'ha fatto un'altra sessione ("Copibolo: enciclopedia come rete di significato").
- **Build e giro:** `Artismi/artista-osservatore`, ramo **`claude/cool-keller-f00qpb`**. Qui ci sono l'analisi, le build di prova e questo file.
  - Fare la build: `cd apps/artista && npx next build`.
  - Copiare `.next/standalone/.../.next` più `.next/static` in `artista-osservatore/app/.next`.
  - Giro di prova, senza pubblicare:
    ```
    NODE_USE_ENV_PROXY=1 NODE_EXTRA_CA_CERTS=/root/.ccr/ca-bundle.crt MEMORIA=<dir> STUDI=1 SEQUENZA=si REEL=no PUBBLICA=no BOTTEGA=no CHROME=/opt/pw-browsers/chromium node giro.mjs
    ```
  - **Nota:** il giro usa ancora la vecchia catena dei reel. Riunione, musica e montaggio nuovi non sono ancora collegati al giro.
- **Prove dei moduli:**
  - Si fa un piccolo `.ts` che importa i moduli e definisce `window.prova(...)`.
  - Si impacchetta con `esbuild X.ts --bundle --format=iife --outfile=X.js --alias:@=<mader>/src`.
  - Si apre in Playwright da `file://` con `--allow-file-access-from-files`. Per gli shader aggiungi `--use-gl=swiftshader --enable-webgl`.
  - Le richieste di rete vanno fatte dal lato Node con `page.exposeFunction`.
  - Le prove vecchie stavano nello scratchpad della sessione precedente e **sono perse**: rifalle, sono brevi.
- **Rete dell'ambiente "artrtr":**
  - **Host aperti:** it.wikipedia, commons, upload.wikimedia, openverse, api/www.artic.edu (Art Institute of Chicago), met, raw.githubusercontent.com, graphics.stanford.edu, dumps.wikimedia.org.
  - **Dove ci sono limiti:**
    - le API di Wikimedia rispondono spesso 429 (troppe richieste);
    - Openverse senza chiave a volte risponde 429;
    - le immagini dell'Art Institute di Chicago (IIIF) funzionano bene.
  - Le immagini di prova dei cavalli venivano dall'Art Institute di Chicago (12 immagini, cercate con "horse").

## Cosa c'è (moduli principali di questo filone, in `src/lib/studio-agent/`)
**Vedere e capire le immagini**
- `hands/sguardo.ts` — `leggibile(img)`: decide se un'immagine è disegnabile.
  - Toglie il fondo con una superficie quadratica stimata dai bordi, rifinisce con un taglio a grafo, toglie il piano d'appoggio.
  - Scarta scene, riquadri e cose tagliate; se trova un disegno su un foglio, guarda dentro il foglio.
  - Restituisce `M`, la sagoma chiusa, e ora anche `fine`, la sagoma senza chiusura, dove i vuoti tra le gambe restano vuoti.
- `hands/dettagli.ts` (macchie, segni e toni), `hands/parti.ts` (parti con la regola dei minimi, pose), `hands/forme.ts` (`scheletro`, `ramiDi`, `attraversa`).
- `hands/schema.ts`: schema di una cosa dai suoi esemplari (parti, tipico, varietà), poi `immagina`.
  - Funziona solo in parte: le pose muovono soltanto testa e collo.

**Disegnare**
- `hands/amano.ts` — `disegnaAMano`: costruzione, contorno cercato e ripassato, segni, tratteggio, velature; penna, pennello o carbone.
  - Nessun pixel del riferimento finisce sul foglio. **È la cosa che funziona meglio.**
- `hands/atelier.ts`:
  - i concetti astratti vanno allo shader; le cose concrete si disegnano a mano;
  - la scelta della strada la fa il gusto; i cerchi hanno peso zero, ma il codice resta.
- `hands/riferimenti.ts`, `hands/rielabora.ts` (`disegnaRicerca`), `hands/costruisci.ts` (scena composta; il montaggio di parti è stato tolto perché faceva mostri).
- `hands/tavola.ts` e `hands/concetto.ts` (tavola di concetto a strati): sono prove ferme, aspettavano l'analisi.

**Lessico**
- `reader/concepts.ts`: MultiWordNet in italiano, con l'inglese per ogni senso.
  - Relazioni: iperonimi, parti e altre.
  - Funzioni aggiunte: `chiRimandaA`, `ingleseCome`, `titoloParlaDi`, e dall'altra sessione `sensoInfo`, `catenaIperonimi`, `tuttiSensi`.
- `reader/enciclopedia.ts` (ramo `enciclopedia`):
  - 37.297 incipit di Wikipedia in italiano, in `public/lessico/enciclopedia.json.gz` (6,6 MB, caricato a parte).
  - Funzioni, tutte a regole: `voce`, `definizione`, `genere`, `parti` (con quantità), `attributi`, `luoghi`, `funzioni`, `somiglianze`, `rimandi`, `catenaGeneri`, `partiEreditate`, `attributiEreditati`, `riassunto`.
  - **Limite:** gli incipit sono tassonomici. Per il cavallo non dicono "quattro zampe", "criniera", "coda". Circa un terzo dei nomi non ha voce.
- `reader/descrizione.ts` (ramo `enciclopedia`, commit `00a0813`):
  - Si carica con `loadDescrizioni()`, poi `descrizione(parola, schema?)` oppure `descrivi(parola)`.
  - **Restituisce:** genere e catena, definizioni, parti con quantità, dove stanno e da dove vengono (anche se ereditate), attributi, aggettivi tipici, luoghi, funzioni, e se la descrizione è propria o solo ereditata.
  - **Tre strati di fonti:**
    1. Le sezioni descrittive di Wikipedia (Descrizione, Morfologia, Anatomia, Habitat…): 13.345 voci in `descrizioni.json.gz`, 6,4 MB.
    2. Il Wikizionario: 17.601 nomi in `dizionario.json.gz`, 1 MB.
    3. L'eredità dal genere più vicino, più i rimandi inversi del dizionario (criniera = «crini del collo del cavallo» → il cavallo ha la criniera sul collo).
  - **Esempi:** cavallo → pelo, 4 zampe, 1 coda, 4 zoccoli, garrese, criniera sul collo. Ragno → 8 zampe, cheliceri. Sedia → piano, 4 gambe, schienale; legno, paglia, plastica.
  - **Limiti:**
    - ci sono ancora alcune regole fisse (quadrupede → 4 zampe);
    - le parti ereditate dal lessico sono generiche;
    - le misure prese dai template di Wikipedia hanno perso l'unità;
    - qualche luogo o funzione è rumoroso.
  - Mancano ancora i verbi come azioni del corpo.

**Il corpo per concetto (il lavoro più recente)**
- `hands/corpo.ts`:
  - `pianoDi(cosa)`: risale il lessico fino a "quadrupede". `partiDette` dà le parti che il lessico conosce.
  - `QUADRUPEDE`: misure di partenza con la loro incertezza, rispetto alla lunghezza del busto. ⚠ **Le ho scritte a mano: vanno sostituite con quello che dice l'enciclopedia.**
  - `quadrupede(misure, posa)` costruisce i pezzi: busto con muscoli, collo con criniera, testa con occhio, narice, bocca e orecchie, gambe in due pezzi più lo zoccolo, coda.
  - `figuraDalModello` porta il modello alla forma che `disegnaAMano` sa disegnare.
  - `adatta`: adatta il modello alla sagoma.
    - Il punteggio è la sovrapposizione tra le sagome, moltiplicata per la verifica dei vuoti, meno un prezzo per la "stranezza" rispetto al concetto. Il modello è inserito in un margine.
    - Prova i due versi.
  - `affina`: mediana delle misure degli adattamenti buoni, mescolata con l'idea di partenza.
  - `leggiQuadrupede`: legge la struttura prima di misurare.
    1. Toglie la base.
    2. Fa lo scheletro e ne pota i rami corti.
    3. Prende gli appoggi in basso come piedi, la punta alta come testa e quella opposta come coda.
    4. Il cammino testa→coda è la spina; dove si attaccano le gambe ci sono spalla e anca.
    5. Da qui le misure. Se non ci riesce, dice perché e scarta l'immagine.
- `hands/movimento.ts`:
  - **Il corpo snodato:** busto che si inclina, tre articolazioni per gamba con limiti veri (il ginocchio davanti piega indietro, il garretto in avanti), collo, testa, coda.
  - `inPosa` poggia il corpo a terra e calcola il baricentro.
  - **Le azioni (`AZIONI`) sono scopi detti col corpo:** stare, brucare, nitrire, impennarsi, scalciare, sdraiarsi, saltare.
  - `trovaPosa`: il corpo cerca da solo come piegarsi, con più tentativi, rispettando tre regole:
    - equilibrio sopra i piedi che appoggiano;
    - a terra toccano solo gli zoccoli;
    - ogni piega costa fatica.
  - **Le andature sono ritmi** (`passoDi`): passo con le zampe una dopo l'altra, trotto a coppie diagonali, galoppo con un attimo di volo.
  - `repertorio` dà le sagome possibili; `cosaFa(sagoma)` dice quale azione spiega meglio un'immagine.
  - ⚠ **Gli scopi e i ritmi li ho scritti a mano:** dovranno venire dall'enciclopedia e dal Wikizionario.

**Musica, riunione, montaggio**
- `suono/insieme.ts`: musica d'insieme.
  - Ognuno sintetizza il suo strumento, con timbri armonici.
  - Scale da quinte impilate, un battito comune, ruoli (canto, basso, accordi, ritmo), motivo sviluppato.
  - Un ascolto che fa rifare il pezzo se è troppo fitto o troppo acuto.
- `mind/riunione.ts`: riunione con voto, filo del discorso, titolo e frasi. `hands/montaggioInsieme.ts`: sezioni, rivelazione a inchiostro, transizioni, testo battuto.
- La catena intera funziona (è uscito un reel di prova in mp4), ma **non è collegata al giro**.

## Dove siamo, onestamente
- **Disegnare dal modello del cavallo:**
  - l'idea di partenza è già un cavallo riconoscibile;
  - passo, trotto e galoppo si leggono;
  - brucare, nitrire, impennarsi, scalciare e saltare sono credibili;
  - sdraiarsi è ancora storto e brucare non arriva del tutto a terra.
- **Leggere le immagini è il punto debole.**
  - L'adattamento sulla sola sagoma "ci prende a caso". Ho detto io: *"non coglie la forma dalle diverse pose, sovrappone il suo modello a caso"*.
  - La lettura dallo scheletro è fragile: basi, ombre e cavalieri la confondono, e un pixel sbagliato fa sparire una gamba.
  - Riconoscere l'azione con `cosaFa` è debole: il Tang fermo viene letto "galoppa", l'impennato "si sdraia", quello che scalcia "bruca".
- **Immagini di prova:** 12 cavalli presi dall'Art Institute di Chicago.
  - Vasi, una scatola e una scultura cubista vanno scartati.
  - Tang (h8), haniwa (h5) e il cavallo col cavaliere (h11) sono cavalli veri.

## Prossimi passi proposti
1. **Enciclopedia:**
   - le descrizioni della forma ci sono già (`descrizione.ts`);
   - mancano i verbi come azioni ("brucare: mangiare l'erba", "impennarsi: alzarsi sulle zampe posteriori");
   - poi unire `enciclopedia` a `biblioteca`: l'unione aspetta il mio ok.
2. **Piani del corpo e scopi delle azioni dal testo, non scritti a mano.**
   - Quante zampe, coda, criniera, corna, ali.
   - Le azioni come verbi collegati alla cosa: dove sta l'erba, chi appoggia, cosa si alza.
   - Così vale per qualunque animale o cosa, non solo per il cavallo.
3. **Leggere per sintesi, dall'alto:**
   - prima si sceglie l'azione dal repertorio;
   - poi si adattano misure e articolazioni a quel cavallo, confrontando i contorni e le linee interne, non la macchia;
   - da ogni immagine si impara la posa e le proporzioni;
   - servono più esempi e più puliti.
4. **Il resto del piano di `ANALISI-COGNIZIONE-ARTISTICA.md`:**
   - pensiero di scena, immagine mentale ispezionabile, quaderno e pratica (migliorare la stessa cosa giorno dopo giorno);
   - il giudizio confrontato con l'intenzione;
   - la tavola di concetto fatta da loro;
   - poi riunione, musica e montaggio collegati al giro al posto della vecchia catena dei reel.
5. **Niente live** finché non dico "vai live".
