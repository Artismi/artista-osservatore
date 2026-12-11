# Analisi d'insieme: cosa sanno fare gli abitanti, e cosa arriva davvero nelle tavole

Data: 11 dicembre 2026. Fatta fermando i giri di prova, sul codice di mader ramo `unito` (nato da `main`, con tutto unito).

Le osservazioni di Andrea che hanno portato qui:
- La seduta è per tutti.
- Le composizioni e i testi sono di base, e molto del lavoro fatto non emerge.
- Gli abitanti dovrebbero avere un'intelligenza e capacità rappresentative proprie.

## 1. Cosa abbiamo costruito (le capacità)

| Capacità | Dove | Stato |
|---|---|---|
| Lessico (MultiWordNet, relazioni, catena dei generi) | `reader/concepts.ts` | buono |
| Enciclopedia: 37.297 incipit di Wikipedia come rete | `reader/enciclopedia.ts` | buono, ma tassonomico |
| Descrizione simbolica (parti, quantità, posizione, attributi) da sezioni di Wikipedia, Wikizionario ed eredità | `reader/descrizione.ts` | buono, ancora rumoroso |
| Guardare un'immagine e capire se è disegnabile (fondo, sagoma, sagoma fine) | `hands/sguardo.ts` | buono |
| Scomporre in macchie, dettagli e toni; in parti | `hands/dettagli.ts`, `hands/parti.ts` | buono |
| Schema di una cosa dai suoi esemplari | `hands/schema.ts` | parziale |
| Il corpo per concetto: piano del quadrupede, adattamento alle immagini | `hands/corpo.ts` | parziale, misure scritte a mano |
| Il movimento: articolazioni, scopi delle azioni, equilibrio, andature | `hands/movimento.ts` | buono nel generare, debole nel riconoscere |
| Disegnare a mano da quello che si è capito | `hands/amano.ts` | **il migliore** |
| Ricerca astratta con shader evoluti | `hands/atelier.ts` (faiShader), metashader | buono |
| Tavola a strati e tavola di concetto | `hands/tavola.ts`, `hands/concetto.ts` | prove ferme |
| Musica d'insieme, canzone (jazz), musica in potenza, figura di Chladni, orecchio | `suono/*` | buono |
| Riunione e discorso; assemblea del reel col consenso | `mind/riunione.ts`, `hands/assemblea.ts` | buono come struttura |
| Seduta: la tavola calcolata discutendo, con occhi che scompongono | `hands/seduta.ts` | prima versione |

## 2. Cosa arriva davvero in una tavola e in un reel

**Moduli che il giro non raggiunge mai** (non sono importati da nessun file a partire da `giro.ts`):
- il corpo, il movimento, lo schema;
- l'enciclopedia e la descrizione;
- la tavola di concetto e la tavola a strati;
- rielabora e costruisci;
- sguardo (lo usano solo i riferimenti, attraverso altre strade);
- l'orecchio;
- montaggio d'insieme, pila, vedute, luce, girare, trame.

Tutta la cognizione degli ultimi giorni (capire per concetto, modellare, far muovere) **non tocca mai un'opera**.

**L'atelier lavora, ma quasi mai a mano.** Su 115 lavori nei giri di prova:
- 62 sono shader;
- 50 sono testo scritto o «dedotto» sul foglio;
- **6 sono disegni a mano**.

Le immagini sono piccole (192 px, ora 384 px) e restano nella memoria come miniature. Entrano in una tavola solo da oggi e solo quando l'autore ne ha una.

**Le tavole le fa ancora la vecchia catena.** Le produce `rendiScheda`, con gli strumenti di sempre: grana, pattern, muffe, campi. Lo fa un autore estratto dalla cerchia del regista, «nel tono del regista». Le mani nuove (disegno dell'atelier, seduta) intervengono dopo, come ritocchi.

**I testi sono a formula.** Sono frasi come «Perché «X» è un tipo di «Y», il curatore porta…» o «ci ha lavorato». Il ragionamento degli abitanti (le tesi, le letture, la ricerca) non diventa scrittura loro.

**Le sedute e le assemblee hanno pochi partecipanti, e spesso finti.**
- Seduta: autore più 2 amici più 2 sulla stessa ricerca. A volte facilita «chi pensa a «opera»», che è un ruolo, non un abitante.
- Assemblea del reel del giro 6: una persona sola.

**Gli occhi della seduta sono ancora poveri.** Misurano la tavola (elementi, macchie, misure), ma non sanno cosa c'è disegnato: non riconoscono il cavallo, la mano, la rosa. Quindi non possono dire «la mano non regge la rosa», «la figura non c'entra col concetto».

**Il reel:** le mani a strati animano tavole che sono già deboli. La musica a volte non si sente (corretto ieri con l'ascolto e la lastra accordata, non ancora provato in un giro vero).

## 3. Il nodo: tre mondi che non si parlano

1. **La mente e la città:** vita, legami, biblioteca, letture, tesi, ragionamento, ricerche (chi si ossessiona per cosa).
2. **L'atelier:** le ricerche diventano piccole immagini, quasi sempre shader o testo.
3. **La produzione:** tavole dalla vecchia catena di strumenti, regista, testi a formula, reel.

Quello che gli abitanti *pensano* (1) non decide cosa *rappresentano* (2), e quello che rappresentano non decide come è *fatta* la tavola (3). Ogni pezzo nuovo che abbiamo costruito si è attaccato a un punto di questa catena come ritocco, invece di sostituire il passaggio vecchio.

## 4. Cosa vuol dire «intelligenza e capacità rappresentative proprie»

Una catena unica, dall'idea alla tavola, dove ogni passaggio è degli abitanti:

1. **Pensiero:** cosa voglio dire. Viene dalle letture, dalle tesi, dalla ricerca e dalla discussione con gli altri. Ne esce un concetto e le cose che lo portano (es. «donare» → una mano, una rosa).
2. **Conoscenza:** cosa sono quelle cose. Enciclopedia e descrizione danno parti, quantità, posizioni, materiali, cosa fanno.
3. **Immagine mentale:** il modello della cosa.
   - È costruito dal piano del corpo o della forma, generalizzando quello che `corpo.ts` fa per il quadrupede a qualunque cosa, a partire dalla descrizione.
   - È affinato guardando i riferimenti (sguardo, parti, dettagli).
   - È messo in posa con un'azione (movimento: dai verbi). Es. «la mano porge la rosa».
4. **Rappresentazione:**
   - le cose concrete si disegnano a mano dal modello, a piena risoluzione, mai dai pixel del riferimento;
   - i concetti astratti con shader nati dal concetto;
   - il testo lo scrive l'abitante dal suo ragionamento.
5. **Composizione in seduta:** tutti quelli che hanno qualcosa da portare (vedi 5).
   - Gli occhi scompongono la tavola e **riconoscono le cose disegnate** perché le hanno modellate loro: sanno dov'è la mano, dov'è la rosa, cosa tocca cosa.
   - I metri della città, pesati dal gusto di ognuno, danno le obiezioni.
   - Le mosse si provano davvero; si arriva a un consenso. Quando serve qualcosa che non c'è («ci servirebbe uno shader così»), lo si fa insieme in quel momento.
6. **Pratica:** il quaderno. La stessa cosa rifatta giorno dopo giorno, giudicata contro l'intenzione. Il disegno migliore sostituisce quello di prima, e un giorno entra in una tavola.
7. **Reel:** l'assemblea decide animazioni e musica con lo stesso metodo. La musica si ascolta, la lastra si accorda, e la figura della musica ha un suo spazio quando lo vogliono.

## 5. «La seduta è per tutti»

Oggi siedono 3–5 persone scelte per amicizia. Dovrebbe essere aperta: viene chi ha qualcosa da portare o da dire su quella tavola, e lo decidono i legami tra le ricerche, misurati nel lessico e nell'enciclopedia, non l'amicizia.

Con 200 abitanti non si può far parlare tutti su ogni tavola (ogni intervento è un calcolo vero). Si può però fare così:
- **chi viene:** il tavolo si apre a tutti, e viene chi ha legami o competenze (fino a 10–12 per seduta);
- **i turni:** a rotazione, in modo che nel giorno siano passati in tanti;
- **chi facilita:** cambia ogni volta, e solo tra abitanti veri.

## 6. Ordine di lavoro proposto

Ogni passo si misura su un'uscita vera, con il giro di prova.

1. **Il disegno a mano diventa la via normale per le cose concrete.** Nell'atelier, dove oggi vince lo shader. Disegni a piena risoluzione, non miniature. *Misura:* metà dei lavori sulle cose concrete fatti a mano.
2. **La catena dell'immagine mentale entra nell'atelier:** descrizione → modello (corpo generalizzato) → posa → disegno a mano. *Misura:* un abitante disegna un cavallo che bruca o una mano che porge senza copiare un riferimento.
3. **La tavola nasce dal pensiero e dagli elementi degli abitanti, non da `rendiScheda`.** Concetto, elementi di più ricerche e testo scritto dal ragionamento, composti in seduta. La vecchia catena resta come una delle mani possibili, non come base. *Misura:* nelle tavole si riconoscono i soggetti e il concetto.
4. **Seduta aperta,** con occhi che riconoscono le cose (dagli stessi modelli) e possibilità di fare insieme shader, fondi e filtri. *Misura:* il verbale nomina le cose («la rosa è troppo piccola nella mano»), e la tavola migliora per tutti.
5. **Testi propri:** dalla tesi e dalla lettura, non da formule.
6. **Quaderno e pratica:** la stessa cosa migliorata nei giorni.
7. **Reel:** assemblea con ascolto e lastra accordata (già fatto, da provare), spazio della musica, animazioni decise in seduta.

## 7. Rischi e vincoli

- **Tempo di calcolo:** ogni disegno a mano, ogni prova di seduta, ogni lastra costano secondi. Il giro ha limiti di tempo; servono campioni e turni.
- **Peso della memoria:** disegni grandi per 200 abitanti. Va tenuto solo il migliore per ricerca, compresso.
- **Regole scritte a mano:** il piano del quadrupede, gli scopi delle azioni e alcune soglie sono ancora numeri miei. Vanno portati sulla descrizione e sull'enciclopedia.
- **Niente live:** nulla di questo è su `main`. Il live gira ancora l'app di tre giorni fa.

## 8. L'architettura decisa con Andrea (11 dicembre)

- **La tavola è l'unità.** Gli abitanti ragionano in tavole, non in opere. Ognuno ha le sue *tavole vive*.
  - Ci torna sopra per farle esprimere meglio il suo concetto.
  - Ne fa altre collegate (una serie sua).
  - Ci mette dentro le animazioni: le animazioni sono parte della ricerca, non una cosa del reel.
- **La giornata è libera.** Niente ciclo imposto né sequenza fissa. Ognuno ha davanti tutte le azioni possibili, nell'ordine e quante volte vuole, e sceglie guardando il suo stato. Le azioni:
  - iniziare una tavola;
  - tornarci sopra;
  - disegnare o farsi un elemento;
  - portarne uno nella tavola di un altro;
  - animarla;
  - collegarla;
  - leggere, pensare, discutere.

  Tutto quello che c'è già (la vecchia catena di strumenti, la tavola a strati, la tavola di concetto, l'atelier, gli occhi della seduta, le regole del regista) diventa strumento e metro da capire e usare, non un binario.
- **L'assemblea è fissa, ogni giorno.**
  1. Facilitatore a rotazione, ordine del giorno, parola per alzata di mano.
  2. Ognuno racconta cosa ha fatto e perché.
  3. Commenti, legami tra tavole, competenze che si passano.
  4. Decisioni per consenso.
- **Pubblicare è co-progettazione.** Conoscono il calendario e si prendono il tempo in anticipo. Il reel lo progettano insieme:
  - scelgono tavole di più persone che raccontano una storia;
  - decidono i passaggi: un elemento animato in mezzo, una trasformazione tra due elementi simili, il lavoro sui fondi, cose animate in più;
  - fanno la musica e animano tutto in relazione a lei.

  È design partecipato per comunicare con l'esterno: cosa stanno capendo, la loro visione politica, artistica, filosofica.
- **Ordine di lavoro:**
  1. tavola viva;
  2. giornata libera;
  3. assemblea quotidiana;
  4. pubblicazione co-progettata (tavole scelte, passaggi, musica);
  5. la vecchia sequenza imposta esce dal giro e resta come uno strumento.
