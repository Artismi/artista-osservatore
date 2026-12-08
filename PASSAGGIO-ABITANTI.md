# Passaggio di consegne — Copibolo, gli abitanti che fanno tutto

Ciao. Riprendi un lavoro avviato in un'altra chat. Leggi tutto prima di toccare codice. Questo file continua `PASSAGGIO-CITTA.md` (su `main`): le regole e il contesto di là valgono ancora.

## Chi e come
- Sono Andrea, designer e artista a Torino. Rispondimi in italiano: diretto, conciso, informale, senza muri di testo. Correggo in tempo reale con messaggi brevi.
- **Progetto:** Copibolo, repo `artista-osservatore`, Instagram @esselave_osbrimi. È un agente artista procedurale, **senza AI esterne**.

## Regole che non si toccano
- **Mai chiedermi né maneggiare password o token.**
- **Niente AI esterne** dentro Copibolo.
- **Niente live senza il mio "vai live" esplicito.** Il giro live gira da `main` di `Artismi/artista-osservatore`. Lavora sui rami di lavoro; su `main` niente merge né push, tranne al "vai live".
- **Non cancellare il lavoro vecchio.**
- **Attribuzione** dei doodle: "Quick, Draw! Dataset — Google, CC BY 4.0".
- **stateyour:**
  - tutto da leggi con una fonte, niente numeri a mano, mai allentare le soglie dei test;
  - la copia in `apps/artista/public/stateyour/camera/` non si modifica.

## L'idea (parole mie, da tenere a mente)
- **Al posto del giocatore di Creatures c'è la città stessa:** chimica, farmaci, aria dei luoghi. Il legame se lo creano tra loro. Superare Creatures unendolo ai sistemi di Copibolo: non copiarlo e non smorzarlo.
- **Copibolo è il sistema intero, tutto e niente.** Gli abitanti sono una collettività ma anche uno solo. Il loro scopo comune è quello che fa Copibolo: produrre, conoscere, abbellire.
- **L'individualità di ognuno è fondamentale.**
- **Le tavole, i post e i reel sono lavoro degli abitanti.** Copibolo non perde niente di quello che sa fare: il suo sapere passa a loro come qualcosa da consultare, non come copione né come imposizione.
- **Loro devono scegliere tutto.** Devono usare tutti gli strumenti, anche quelli che modificano il codice dei generatori, ed evolversi: più creativi, diversi, sperimentali, ma anche capaci di ordinare, disordinare e migliorare nel tempo.
- **I nomi se li scelgono loro.** Si danno soprannomi, li cambiano, li danno ai figli.

## Stato
- **Live** (`main` = 80c7b23): il cervello degli abitanti (corpo, chimica, cervello che impara, sogno, generazioni, nascite e morti). Mani, nomi e mestiere **non sono live**.
- **Codice:** monorepo `Artismi/mader`.
  - Ramo `citta-interna`: mani e nomi, commit in testa 38fea60.
  - Ramo **`mestiere`**: parte da 38fea60 e aggiunge 11 commit, in testa 4b7ed68. **È il ramo di lavoro attuale.** Una sessione intermedia (il punto 5) ci ha lavorato ed è rimasta bloccata.
  - La sorgente è in `src/lib/studio-agent/`; si sincronizza con `node apps/artista/scripts/sync.mjs`.
  - `apps/artista/src/lib/studio-agent/giro.ts` e `transport.ts` esistono solo nell'app: il secondo l'ho modificato lì direttamente.
- **Build di prova:** repo del giro, ramo `claude/vibrant-darwin-sn98r9`. L'ultima è bebbcd3, cioè `mestiere` 4b7ed68, con `app/public/stateyour` ricopiato a 28d492e. Non è su `main`.

## Cosa è stato fatto in questa chat

### 1. Il cervello (live)
- **File:** `mind/cervello.ts`, collegato a `vita.ts`, `mente.ts` e `conversa.ts`.
- **Chimica e geni:** loci, canali, reazioni e mezze vite; geni espressi per stadio di vita, con crossover e mutazioni.
- **Apprendimento:** a tre fattori; di notte sogna la giornata intera.
- **Corpo e cultura:**
  - il corpo insegna alla mente; la cultura passa con un filtro;
  - i legami nascono dalle ore migliori del solito; la chimica si contagia tra amici.
- **La città come farmacia:** l'aria dei luoghi, i farmaci (caffè, vino, tisana) con tolleranza.
- **Generazioni:** invecchiamento, morte e lutto, nascite dalle coppie.

### 2. Le mani (non live)
- **Gene "mano":** `GT.mano` in `cervello.ts`, 22 byte (`MANO`). Contiene carattere tipografico, tono, margini, griglia, gusto (vuoto, densità, contrasto…), curiosità, codice, studio, regia, ostinazione, imitazione.
  - I fondatori lo ricevono con `manoACaso`, sparso e piegato dal carattere.
  - Chi c'era prima lo riceve una volta sola con `assicuraMano`; i figli dai genitori.
- **`mind/mani.ts` (puro):**
  - la mano di ognuno: firma, gusto, esperienza degli strumenti, metodi, sapere (`sa`), shader suoi, opere, maestri;
  - `indossa`: per la durata di un lavoro lo stato di Copibolo prende firma, strumenti e umore di chi lavora; dopo, quello che la mano ha imparato entra anche nell'esperienza comune;
  - `scegliMetodo`: libero, enunciato, scena, linguaggio, ripresa, sferzata, esercizio, codice. Un metodo si conosce quanto si è consultata quella parte del sapere (`FONTE`) e si rafforza con gli esiti;
  - `esito`: il risultato torna come premio o punizione nel corpo, nel gusto e nel diario; l'opera va in mostra;
  - `guardaMostra`, ogni giornata: la città guarda le opere nuove. A chi piace prova a fare così, chi è contrario se ne allontana, e l'accoglienza torna all'autore;
  - `consulta` (biblioteca, officina, quaderno), `insegna` (tra chi si vuole bene) e `dimentica` (1,5% a notte);
  - in una prova di 40 giorni la varietà del gusto resta stabile (deviazione standard 0,10–0,15).
- **`mind/maniDay.ts`:** `preparaMani`, `prendiMano`, `gustoInIntenzione`, `parolaSua`, `fraseSua`, `ripresaDi`, `restituisci`.
- **`day.ts`:**
  - ogni tavola di studio ha un autore, a volte a quattro mani, che sceglie metodo e parola e decide se scrivere una cosa sua (diario o pensiero) o la voce di Copibolo;
  - la firma sulla tavola è "Nome · Copibolo".
- **Sequenze:**
  - un regista (`scegliRegista`) sceglie tema, tono, ordine (chi non ama l'ordine scompiglia la sequenza) e didascalia;
  - ogni tavola la fa una mano della sua cerchia, che decide se seguire tono, carattere e linguaggio del regista o fare a modo suo;
  - in didascalia c'è "Mani: … Cura: …".
- **`adhoc.ts`:** le varianti per il post le fanno mani diverse e vince la migliore.
- **`hands/codiceVivo.ts`:** nuovo strumento `codice`. Chi sa scrivere codice fa crescere shader suoi con il meta-generatore (`metashader.ts`, che prima le tavole non usavano), partendo dagli alberi che ha già scritto.
- **`transport.ts`** (src e app): ogni opera salvata porta `autore: { id, nome, con, metodo }`.
- **`vita.ts`:**
  - la biblioteca, l'officina e i banchi insegnano; la mostra si guarda a inizio giornata;
  - in `vitaPerIlSito` c'è `mano` per abitante.

### 3. I nomi (non live)
- **File:** `mind/nomi.ts`.
- **Figli:** i genitori scelgono `nomeDelFiglio`: famiglia, parola amata, impasto dei due nomi, maestro ammirato, nome inventato o tradizione.
- **Soprannomi:** nascono tra amici, da quello che uno fa, disegna o è; se li usano in quattro, a volte restano.
- **`rinomina`:** cambio di nome raro, più probabile dopo un fatto forte; si può tornare al nome di nascita. Non si prende un nome già usato da un altro.
- **Nomi di ruolo:** i fondatori con nome di ruolo ("l'urbanista") non vengono accorciati né uniti.
- **Prova:** 9 cambi di nome in 40 giorni.

### 4. Testi tagliati
- `breve()` in `redazione.ts`: le frasi finiscono intere o con i puntini.

### 5. Il mestiere (ramo `mestiere`, non live)
Le tue richieste:
- libertà completa;
- ogni generatore, stateyour, ricetta, stile e manuale comandato nei minimi dettagli, non a caso;
- conoscere strumenti, concetti, immagini, metodi rappresentativi, narrativi, metaforici e illustrativi.

Cosa c'è:
- **`mind/progetto.ts`:** chi lavora progetta la tavola prima di toccarla.
  - Sceglie il metodo: rappresentativo, metaforico, narrativo, illustrativo o astratto.
  - Il soggetto viene dall'iconografia. Piano e posizione dipendono dal suo gusto e dalla firma.
  - I colori sono veri o dichiarati; i trattamenti sono solo tra gli strumenti che conosce.
  - Prova più inquadrature in fila e tiene la migliore secondo la misura di stateyour. Se il soggetto non si vede, si avvicina.
- **`mind/iconografia.ts`:** soggetti con radici, temi, qualità e scala, con i comandi precisi per ogni strumento.
  - Ci sono anche rosone, corridoio, tessuto, deriva, campitura, carta da parati, fregio e tracce del cosmo.
- **Strumenti nuovi**, tutti dai dati veri di stateyour:
  - `hands/cosmo.ts`: ragnatela cosmica 3D, galassia, campo di stelle (puntato dove le stelle ci sono), sistema con orbite;
  - `hands/fotocosmo.ts`;
  - `hands/atomi.ts`: acqua molecolare, salgemma, quarzo, ghiaccio;
  - `hands/roccia.ts`: granito, basalto, vetro, fiocco di Nakaya, sedimento.
- **`mind/motivi.ts`:** camera, cristallo e universo scelgono il motivo per quello che dice, e lo verificano con la misura del mondo. Basta indirizzi numerici a caso.
  - Camera: per forma, cioè tracce, carta da parati (17 gruppi) e fregio (7).
  - Cristallo: per famiglia di sguardo e carattere.
- **`mind/comandi.ts`:** chi è al lavoro comanda gli strumenti con il suo gusto e la sua firma, e ogni scelta ha il suo perché.
  - Riguarda praticamente tutti gli strumenti: pattern, caleido, ornato, flusso, mosaico, dither, retino, effetti, look, forme, pennello, parole, grana, tagli, disposizione, fondo, shader, duotono, deformazione, grafico, ombra, fuori registro, acqua, luce, vetro, particelle, sciame…
  - Lo stesso vale per le ricette del laboratorio a mano libera.
  - Se il progetto ha già fissato una manopola, il comando non la tocca.
- **Il copione è un consiglio:**
  - ognuno decide quanti gesti fare, e chi è libero rompe il linguaggio;
  - il quaderno esplora intorno alla proposta comandata, e salta a caso solo chi è libero.
- **`mind/regista.ts`:** chi cura il reel misura le tavole e sceglie il modo con i geni della sua mano e la noia dei modi recenti.
  - I modi sono quattro: tavole animate, coreografo, montaggio a inquadrature, regia di carte.
  - Montaggio e regia prima non erano collegati a niente; ora girano.
- **`mind/laboratorio.ts`:** banco comune, attività per persona, analisi con la banda di Wundt, credito da due cerchie, Effort di Laban sul reel.

## Prove fatte
- **Simulazione in node delle mani e dei nomi:** `mani-prova.ts` e `nomi-prova.ts` nello scratchpad. Le ricostruisci facilmente: caricano `archivio.json.gz` della memoria e fanno girare `viviGiornata`, più autori e esiti simulati.
- **Primo giro vero in locale** (memoria live, `STUDI=2 SEQUENZA=si REEL=si PUBBLICA=no BOTTEGA=no`): uscita 0, 13 tavole.
  - le tavole di studio di Grazia Zampa (a mano libera) e di "chi pensa a «esempio»" (esercizio) sono molto più varie di prima;
  - la sequenza è stata curata da Tito Mezzalingua, con sei mani.
- **Secondo giro (con "scelgono tutto"):** finito senza errori: 17 tavole nuove e una sequenza pronta (non pubblicata, in prova). Log: `giro-mani2.log` nello scratchpad.
  - Piero lavora dentro un linguaggio;
  - Renzo e l'urbanista, a quattro mani, hanno scritto codice: "uno shader cresciuto in 3 generazioni dai suoi alberi". È il primo uso del codice vivo in una tavola vera. Poi l'ha usato anche il curatore;
  - la sequenza l'ha curata Bonaria: ha scelto lei il tema («software»). Sei tavole su otto sono "a modo suo", con toni (Acido, Rosa notte, Sangue), caratteri e linguaggi diversi (brutalismo, glitch organico); due seguono il tono della regista;
  - restano da guardare le immagini.

## Come provare in locale
1. `cd mader/apps/artista && node scripts/sync.mjs && npx tsc --noEmit -p tsconfig.json && npx next build`. Se mancano pacchetti del monorepo: `npm i --no-save onnxruntime-web@^1.30.0 @types/culori@^4.0.1 @types/matter-js@^0.20.2 @types/opentype.js@^1.3.10`.
2. Copia la build nel repo del giro: `.next/standalone/.next` → `app/.next`; `.next/static` → `app/.next/static`.
3. Prepara una memoria: `git clone --depth 1 --branch memoria …` in una cartella di prova.
4. Lancia: `MEMORIA=<cartella> STUDI=2 SEQUENZA=si REEL=si PUBBLICA=no BOTTEGA=no CHROME=<chrome> node giro.mjs`.
5. Se il giro dà problemi di dipendenze (nel lockfile manca `three`, problema vecchio): `npm install --no-package-lock --no-save`.

## Cose aperte
- **Andare live con le mani:** solo al mio "vai live". Si fa il merge del lavoro su `main` del giro (la `app/` del ramo di sessione o una build nuova) e si porta `citta-interna` su `studio-agent` in mader.
- **Sequenze uniformi:** nel primo giro erano tutte verde acido. Nel secondo, dai log, sono già molto più varie: va verificato sulle immagini.
- **Testo accavallato** in una tavola ("Ho trascinato…": le prime lettere si sovrappongono).
- **Forma del post** (carosello, reel, storia): la decide ancora `decidiForma` dallo stato di Copibolo (con addosso la mano del regista), non da un suo gusto esplicito.
- **Il sito città (`citta.js`)** non mostra ancora corpo, aria, mani e nomi, anche se sono in `citta.json`.
- **Giri più lenti:** con il cervello una giornata di città dura circa il doppio (2,2–2,5 s invece di 1,2), quindi un giro vive meno giornate.
- **Peso della memoria:** mani circa 0,45 MB e corpi circa 2 MB, prima della compressione.
- **Dal passaggio precedente:** solidi smussati e superfici dipingibili nella città 3D, mappa delle parole in 3D, filtri rotti, ecc.

## Da dove ripartire
1. Guarda come è finito il secondo giro di prova. Se non c'è più, rifallo.
2. Fammi vedere un provino delle tavole (studio e sequenza) con gli autori.
3. Poi aspetta le mie correzioni o il "vai live".
