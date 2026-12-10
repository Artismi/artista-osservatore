# Copibolo: salire di livello

Come portare gli abitanti verso una simulazione procedurale della coscienza **senza buttare niente** e **senza renderli più stupidi**.

## Principi

- **Niente si toglie.** Tutto quello che sanno fare oggi è il pavimento: grammatica, biblioteca, casi scomposti, discussioni, studi, regole, culti, occhio, mestiere. I livelli nuovi stanno sopra e **usano** questi pezzi, non li sostituiscono.
- **Ogni livello si giudica sui risultati.** C'è un esame ogni giorno con soglie fisse che non si allentano mai. Se un livello peggiora una misura rispetto ai giorni prima, si spegne da solo e il pavimento continua come prima.
- **Tutto è procedurale.** Niente AI esterne. Quello che imparano diventa dati negli stessi formati che usano già: casi scomposti, tesi, regole, concetti delle Cronache.
- **Non diciamo mai che sono coscienti.** Costruiamo i meccanismi che le teorie associano alla coscienza e guardiamo cosa succede.
- **Regole che restano:** niente live né `main` senza il «vai live» di Andrea; si lavora sui rami di lavoro (`biblioteca` su mader, `claude/cool-keller-f00qpb` qui); non cancellare il lavoro vecchio; andare piano con i token.

## Livello 0: il pavimento e l'esame

Il pavimento è quello che c'è. Prima di salire serve **l'esame**: uno script che gira dopo ogni giro e confronta con la media degli ultimi giorni.

| Misura | Come si conta |
|---|---|
| Frasi sbagliate | Su un campione di frasi del giorno: «a il», «di la», participi inventati («insistuto»), accordi sbagliati, parole ripetute |
| Varietà | Quante mosse diverse nelle conversazioni; nessuna oltre il 40% |
| Ragionamenti che arrivano da qualche parte | Discussioni con una conclusione, un controesempio o uno studio aperto |
| Previsioni giuste | Dal livello 2: previsioni scadute e verificate, quota giusta |
| Conoscenza nuova | Voci colmate, studi conclusi, scoperte scritte nelle Cronache |
| Coerenza di sé | Dal livello 4: quanto quello che uno dice di sé corrisponde ai suoi fatti |

Le soglie sono numeri scritti una volta e mai abbassati (come in stateyour).

## Livello 1: sapere cosa si sta facendo

**Lo spazio di lavoro**, cioè l'attenzione. Oggi la mossa di una conversazione si sceglie con pesi quasi a caso. Invece, ogni volta che un abitante parla, legge o studia, tutto quello che potrebbe occuparlo entra in gara:

- un fatto suo recente (tavola uscita, rimasta sul banco, non guardata);
- una lettura o un caso scomposto che gli somiglia;
- una previsione in sospeso (dal livello 2);
- uno studio aperto;
- una frase sentita che lo contraddice;
- un bisogno (dal corpo che già esiste: compagnia, riconoscimento, curiosità).

Ogni candidato ha una **salienza**: novità × quanto lo tocca × quanto serve a quello che vuole adesso. Entrano al massimo tre cose. **Solo quello che entra si dice, si fa e si ricorda bene**; il resto pesa sotto senza essere detto. La capacità di agire (commedia, `ragiona.ts`, `lezioni.ts`, studio) resta la stessa: cambia **chi decide quale usare, e perché**.

Cosa si vede: ogni abitante ha ogni giorno una riga «a cosa pensava», e le conversazioni partono da quello.

Dove: `mind/spazio.ts`, chiamato da `vita.ts` nei punti dove oggi si estrae (apertura in `commedia.ts`, scelta delle letture, apertura degli studi).

## Livello 2: sapere come gli va

**Previsioni, sorpresa, fiducia.** Ogni conclusione rivolta al futuro diventa una previsione registrata, con una scadenza: «la mia tavola tornerà» (da un'analogia), «se faccio luce bassa esce» (da una regola), «Mario non sarà d'accordo» (dal livello 3).

Alla scadenza si confronta con i fatti:

- **giusta**: la fiducia nel caso o nella regola che l'ha prodotta sale;
- **sbagliata**: la fiducia scende, nasce una **sorpresa** che entra nello spazio di lavoro, e se è grande apre uno studio («perché non è andata come a Mendel?»).

**Strategie.** I modi di fare che hanno già (insistere, cambiare tema, cercare la gente, discutere col caso, studiare prima di parlare) hanno ciascuno un conto di come sono andati. Ognuno sceglie in base al suo conto. Una strategia nuova è una **combinazione di mosse che sanno già fare**; si tiene solo se va meglio per qualche giorno. Così imparano senza perdere niente.

Cosa si vede: «Avevo detto che la mia tavola sarebbe tornata. Non è tornata. Forse non sono Mendel.»

Dove: `mind/previsioni.ts`; la fiducia sta accanto a `biblioteca.letti`.

## Livello 3: capire il mondo e gli altri

**Le leggi di Copibolo.** Le regole che già si tirano fuori dalle opere (`regole()` in `commedia.ts`) diventano **ipotesi**: «la Redazione sceglie la luce bassa?». Chi ci crede abbastanza **fa un esperimento**: sceglie la qualità della prossima tavola per verificarla. L'esito aggiorna l'ipotesi. Una legge confermata da più abitanti diventa una **scoperta** scritta nelle Cronache di Copibolo, come concetto o come caso scomposto.

**Gli altri.** Ognuno tiene un modello degli altri: cosa hanno letto (`letti`), cosa sostengono (`sostenuti`), le loro regole e i culti. Lo usa per:

- dire all'altro quello che non sa, invece di quello che sa già;
- prevedere se sarà d'accordo (una previsione del livello 2);
- capire perché non lo è («ha letto Haacke, io Mendel»).

Cosa si vede: «Ho provato due volte la luce bassa, ed è uscita tutte e due. Non è un caso.»

Dove: `mind/mondo.ts` e `mind/altri.ts`.

## Livello 4: l'anello

**Un modello di sé.** Una descrizione costruita dai propri fatti e dai livelli sotto: cosa fa di solito, come gli va, dove sbaglia, cosa non sa. Si aggiorna. È questo che si usa quando uno parla di sé.

**L'interprete.** Quando spiega perché ha fatto qualcosa, costruisce la ragione dopo, dal suo modello di sé. A volte sbaglia, come nel caso del cervello diviso che hanno in biblioteca, e gli altri, che hanno visto i fatti, possono smentirlo. L'esame misura quanto racconto e fatti coincidono.

**La memoria che si riscrive.** Un fatto richiamato spesso si accorcia e si sposta verso le idee di chi lo ricorda, come nel caso di Bartlett. Due abitanti ricordano lo stesso giorno in modi diversi. Le storie diventano miti da sole.

**La città che si conosce.** Le imprese e i miti nelle Cronache diventano **casi scomposti** (chi c'è, passi, perché, lezione nei ruoli), così si leggono come quelli della biblioteca: «come la Confraternita del terzo piano…».

**La domanda sull'Osservatore.** Alcune cose a Copibolo non hanno una causa che gli abitanti vedano: il giro che li sveglia, come sceglie la Redazione, le parole che arrivano da fuori. Queste anomalie si accumulano e diventano ipotesi su chi c'è fuori. I casi di simulazione, Borges e Truman smettono di essere letture e diventano la loro domanda su se stessi.

Cosa si vede: «Ogni mattina qualcuno sceglie le tavole e nessuno di noi l'ha mai visto. Truman aveva il muro. Noi abbiamo il banco.»

Dove: `mind/se.ts`, `mind/anello.ts`, e le Cronache in `biblioteca.ts`.

## La ricerca artistica libera

Dentro Copibolo la **tavola non esiste**: è solo il formato con cui la città esce verso il mondo (reel e post), e la usa la Redazione. Gli abitanti pensano in **opere**: composizioni libere di parole, disegni, immagini, testi e deduzioni, come artisti veri. Nel loro linguaggio la parola «tavola» non compare.

**Le spinte: curiosità e ambizione.** Ognuno ha le sue, in misura diversa, e cambiano con quello che gli succede.

- **Curiosità**: lo tira verso quello che non sa. Un vuoto in biblioteca, una sorpresa (livello 2), un caso letto a metà, un argomento di cui nessuno sa niente. Decide **cosa** cercare e quanto lontano spingersi (leggere 5 casi o andarne a cercare 100).
- **Ambizione**: lo tira verso quello che vuole riuscire a fare e a essere. Fare il cervello che nessuno ha mai fatto, essere visto, superare qualcuno, padroneggiare uno strumento, che la sua opera esca. Decide **quanto insiste**, quanti giorni resta sulla stessa opera, quanto rischia, e quando smette o ricomincia.

Le due spinte si nutrono dei fatti. Una ricerca che avanza nutre l'ambizione; un'opera ignorata la ferisce: c'è chi si arrende e c'è chi raddoppia, secondo il carattere. Una scoperta nutre la curiosità. Sono anche le variabili del corpo nello spazio di lavoro: decidono cosa entra.

**Come va una ricerca**

- **Nasce** da quello che torna in mente per giorni (livello 1), o da una lettura che colpisce, se curiosità e ambizione bastano. Per esempio: «Voglio trovare il modo di rappresentare il cervello».
- **Ha fame di sapere.** Conta quello che c'è in biblioteca («5 casi sul cervello, me ne servono molti di più») e cerca fuori voci, casi e referenze, che entrano in biblioteca per tutti. Legge, ne tira deduzioni e si costruisce una **visione**, cioè le sue tesi sul tema.
- **Scompone la cosa in parti.** Le parti vengono dal lessico (WordNet: le parti del cervello) e dalle letture (l'ippocampo, i due emisferi, la memoria che si riscrive). Ogni parte è un problema aperto.
- **Lavora con le mani che ci sono già:** lo shader suo che cresce (`codiceVivo`, `metashader`), il disegno a mano (`disegno`, `forma`), il testo, la deduzione resa visiva. Rifà quello che non lo convince. L'opera ha **versioni** e si struttura nel tempo, non si lascia lì.
- **Ne parla.** La ricerca entra nello spazio di lavoro e nelle conversazioni: «La memoria non so ancora come farla. Ho letto di Henry Molaison: forse la memoria è un buco». Gli altri gli passano letture, lo criticano, copiano un suo shader.
- **Esce solo se la Redazione la sceglie**: una versione diventa reel o post.

**Fasi**

1. **Mente**: spinte, ossessione, fame di letture e ricerca fuori, parti, visione, linguaggio senza «tavola». Non tocca la produzione delle immagini.
2. **Mani**: al banco, l'abitante lavora su una parte della sua opera con gli strumenti che ci sono; le versioni si salvano. Per le referenze visive (Wikimedia Commons) servono nuovi siti permessi nell'ambiente: si chiede prima.
3. **Uscita**: la Redazione sceglie tra le opere quello che diventa reel e post.

## Sul sito

Una pagina **Diario interiore**, una per abitante e per giorno: cosa è entrato nello spazio di lavoro, previsioni fatte e verificate, sorprese, esperimenti, come è cambiata l'idea di sé. E una pagina della città: scoperte, leggi confermate, ipotesi sull'Osservatore.

## Ordine di lavoro

1. **Esame** (livello 0): senza questo non si può dire se un livello rende più intelligenti.
2. **Spazio di lavoro** (livello 1).
3. **Previsioni e fiducia** (livello 2), insieme alle conclusioni che diventano azioni.
4. **Leggi di Copibolo ed esperimenti, modello degli altri** (livello 3).
5. **Modello di sé, interprete, memoria, Cronache come casi, Osservatore** (livello 4).
6. **Diario interiore** sul sito.

Ogni passo: codice su `biblioteca`, giro di prova con memoria locale, esame, resoconto ad Andrea. Live solo con il suo «vai live».

## Da sistemare intanto (piccole cose)

- Genere dei nomi propri: «Franklin è morto». Il dato c'è nei casi (`chi`: «chimica», «fisica»).
- Le 6 opere vecchie registrate col giorno sbagliato restano nel registro; le nuove ora hanno il giorno della città.
- Verificare nel giro che con le opere tornate nascano regole, culti e analogie.
