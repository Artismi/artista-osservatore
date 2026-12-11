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

## Stato (9 dicembre)
- **Live** (`main` = 80c7b23): solo il cervello degli abitanti (corpo, chimica, cervello che impara, sogno, generazioni, nascite e morti). Mani, nomi, mestiere, discernimento e raccolte **non sono live**.
- **Codice:** monorepo `Artismi/mader`.
  - Ramo `citta-interna`: mani e nomi, commit in testa 38fea60.
  - Ramo **`mestiere`**: è il ramo di lavoro, parte da 38fea60. Ci hanno lavorato più sessioni:
    - la sessione del mestiere fino a 4b7ed68;
    - questa sessione: a modo suo, discernimento e raccolte, fino a 976d4c1;
    - **un'altra sessione ha ripreso il 9 dicembre** (e4bdd57…94e1518: occhio, intenzione, ricerca, messi da parte). Ha incorporato i miei commit, senza conflitti.
  - **Prima di toccare `mestiere`: `git fetch` e guarda chi ci sta lavorando.** Due sessioni insieme sullo stesso ramo si pestano i piedi.
  - La sorgente è in `src/lib/studio-agent/`; si sincronizza con `node apps/artista/scripts/sync.mjs`.
  - `apps/artista/src/lib/studio-agent/giro.ts` e `transport.ts` esistono solo nell'app.
- **Build di prova:** repo del giro, ramo `claude/vibrant-darwin-sn98r9`. L'ultima è 4370a029, cioè `mestiere` 72d21d7: non contiene ancora il lavoro dell'altra sessione. Non è su `main`.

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

### 6. Più libertà e discernimento nelle sequenze (questa sessione)
- **A modo suo:** chi non segue il regista prima cambiava solo tono e carattere. Ora progetta anche il soggetto, a volte partendo da una parola sua (`rendiScheda` con `proprio` e `parola`). Il progetto vale anche nelle tavole di parole.
- **Nessuna ripetizione nella sequenza:**
  - una frase con lo stesso attacco già usato si sostituisce con una frase dell'abitante (diario o pensiero), o con «E se X fosse Y?»;
  - un pezzo del banco, o due pezzi dello stesso autore, non si stratificano due volte nella stessa sequenza.
- **Correggere:** si tengono solo le immagini dell'altro, non i suoi testi (`base` in `rendiScheda`); sopra si scrive la propria tavola.
- **Discernimento:** chi fa la tavola la guarda.
  - Misura quanto è riuscita rispetto al suo gusto e quanto è distante dalle altre tavole della sequenza, con le 8 misure del gusto su `measure`.
  - Se non è abbastanza (soglie dai geni: novità e ostinazione), la rifà a modo suo e tiene la migliore.
  - Soglie attuali: distanza 0.05 + 0.1·novità, riuscita 0.62 + 0.2·ostinazione.
  - Nel giro 12: Nora ha rifatto la sua e tenuto la seconda (84% contro 77%); Marco il Muto l'ha rifatta e tenuto la prima.
  - Prima scatta solo nelle sequenze. Negli studi l'altra sessione ha fatto una cosa simile («guardate con il suo occhio, rivista la migliore»).

### 7. Le raccolte (`mind/raccolte.ts`, questa sessione)
- **Cosa fanno:** chi ne ha voglia, per lo più chi ama l'ordine, studia o è curioso, cura le tavole vecchie. Circa 2 atti per giornata di città.
  - **deposito:** una tavola giudicata inutile, sempre con il perché (doppione di una migliore, lontana dal proprio gusto, non dice niente, non tenuta). **Non si cancella niente**: chiunque la può ripescare se ci ritrova il suo gusto, e chi l'aveva messa in deposito se la prende un po'.
  - **moodboard** proprie (al massimo 3 a testa): nome, tavole e disposizione (griglia, fila, cerchio, nuvola, sparse) dal gusto e dai geni.
  - **aree tematiche** su una parola che torna spesso.
  - poi aggiungere, togliere (litigando un po'), riordinare, rinominare, unirsi a curare quelle degli amici.
- **Dove finiscono:**
  - le raccolte vivono in `vita.raccolte` e arrivano in `citta.json` (`vitaPerIlSito`);
  - le tavole in deposito escono dal territorio e dalle riprese (`inDeposito`);
  - il collegamento è in `giro.ts` (`cittaGiro`), dopo `viviGiornata`.
- **Prove:**
  - `raccolte-prova.ts` in node, 30 giornate: 28 raccolte e 17 tavole in deposito;
  - giro 12: 5 raccolte (l'area di «storia» di Grazia, «società, per dopo» del tipografo, «storia, scorte» di Gino, la moodboard della filosofa della scienza, il muro dell'astronoma) e 7 tavole in deposito.
- **Da fare:** il sito città (`citta.js`) non le mostra ancora. Va controllato anche l'incrocio con le «moodboard» dell'occhio che ha fatto l'altra sessione (5cb0e3e): forse conviene che siano le stesse.

### 8. L'altra sessione, dal 9 dicembre (letto dai commit, non verificato)
- **Occhio di ognuno:** il gusto è fatto di immagini amate (moodboard, cose riuscite, cose votate). Piace quello che somiglia senza essere una copia.
- **Intenzione e procedura:** ogni opera nasce da un'intenzione aperta (soggetti, relazione, luce, materia, ritmo, scala). Da lì nascono più procedure complete; si guarda il risultato e si rivede la migliore un passo alla volta.
- **Ricerca di elementi e messi da parte** (`mind/messi.ts`):
  - i curatori compongono dagli elementi messi da parte;
  - gli shader scritti dagli abitanti vanno sul banco comune;
  - reel e forme non sono più imposti.
- **Laboratorio:** soglie di voto e di credito più alte.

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
- **Andare live:** solo al mio "vai live". Prima va fatta una build nuova dalla testa di `mestiere` (che ora contiene tutto), poi un giro di prova completo. Poi il merge sul `main` del giro e `mestiere` in mader.
- **Il sito città** non mostra ancora raccolte, deposito, corpo, aria, mani e nomi, anche se sono tutti in `citta.json`.
- **Raccolte e occhio** da far parlare tra loro (vedi il punto 7).
- **Colori:** nel giro 11, quattro tavole di sequenza su sette avevano il fondo cobalto. Il tono del regista pesa ancora tanto.
- **Impaginazione:**
  - colonna di una parola per riga (una tavola di Anna, giro 12);
  - etichette che si toccano in basso (Antonio il Muto, giro 12) e in alto (Olga, giro 11);
  - il vecchio "Ho trascinato…".
- **Forma del post:** `decidiForma` resta del sistema. L'altra sessione dice di aver tolto le forme imposte: va controllato.
- **Giri più lenti:** cervello e discernimento costano. Un rifacimento costa circa 20–30 secondi per tavola.
- **Peso della memoria:** mani circa 0,45 MB, corpi circa 2 MB; ora si aggiungono le raccolte (piccole).
- **Dal passaggio precedente:** solidi smussati e superfici dipingibili nella città 3D, mappa delle parole in 3D, filtri rotti.

## Da dove ripartire
1. `git fetch` di `mestiere` e controllo di chi ci sta lavorando.
2. Build dalla testa di `mestiere`, poi giro di prova (`STUDI=3 SEQUENZA=si REEL=si PUBBLICA=no BOTTEGA=no`, memoria clonata fresca) e provino con l'autore sotto ogni tavola. Lo script è `provino.cjs`: Playwright su una griglia HTML delle immagini in `img/<id>.jpg` della memoria, con le didascalie da `archivio.json.gz`.
3. Le raccolte nel sito città.
4. Poi aspetta le mie correzioni o il "vai live".
