# Analisi: la cognizione artistica degli abitanti

*Copibolo, dicembre 2026. Un punto fermo dopo settimane di prove: cosa abbiamo, cosa non va, cosa dice chi ci ha già
lavorato, e come dare agli abitanti una cognizione artistica loro, varia, che arrivi da sola a immagini mentali disegnate
nel dettaglio.*

---

## 1. Cosa abbiamo (gli attrezzi, già scritti)

**Vedere (decodificare le immagini)**
- `leggere` — la lettura a macchie (zone, toni, trame, piani, profondità, la cosa principale ritagliata).
- `ridisegna` — l'immagine rifatta a strati, dal grande al piccolo, con forme sfumate (sul modello di Unlimited‑SVG).
- `sguardo` — il giudizio se un'immagine si può disegnare (una cosa sola, intera, su fondo uniforme; se è un foglio, guarda dentro).
- `trame` — distinguere le cose da come sono fatti i segni (incisioni).
- `parti` — le parti come le divide l'occhio (la regola dei minimi), con indirizzi e giunti.
- `dettagli` — segni e toni legati alle parti (gli occhi, le strisce, il pelo).
- `luce`, `vedute`, `modello`, `pila`, `girare` — il volume: dalla luce, da più foto, da scansioni 3D vere, a strati 2D.

**Fare**
- `amano` — il disegno a mano: costruzione, contorno cercato e ripassato, segni interni, tratteggio che gira attorno alle parti, velature, tre strumenti (penna, pennello, carbone).
- `metashader`/`codiceVivo` — la ricerca astratta: shader che crescono, si incrociano, evolvono.
- `tavola`, `concetto` — comporre a strati; comporre attorno a un concetto (la rosa nella mano).
- `insieme` — la musica fatta insieme (strumenti sintetizzati da ognuno, ritmi, motivi sviluppati, ascolto).
- `riunione`, `montaggioInsieme` — la riunione che sceglie le opere, il filo del discorso, il montaggio.

**Pensare (il mini cervello)**
- il lessico (WordNet italiano con l'inglese e le relazioni: è un tipo di, ha come parte, è parte di, somiglia a…),
- `ragiona`, `lezioni`, `spazio` (spazio di lavoro, attenzione), `arte` (ricerche, spinte: curiosità e ambizione), la
  commedia e i fatti della città, il gusto di ognuno (vuoto, densità, contrasto, complessità, diagonali, terzi…).

Gli attrezzi ci sono quasi tutti. **Il problema non è cosa sanno fare, è in che ordine lo fanno e chi lo decide.**

---

## 2. Cosa ha funzionato e cosa no (dalle prove)

| Ha funzionato | Non ha funzionato |
|---|---|
| Lettura a macchie e ridisegno con i dettagli (leone, gatto, cervo, bronzo) | Montare parti prese da figure diverse: mostri |
| Disegno a mano a tratti da una figura capita | I cerchi (epicicli) come modo di disegnare: disfano la forma |
| Le parti per la regola dei minimi (gatto, cervo) | Lo scheletro a tubi: blob |
| Scansioni 3D vere affettate e impilate | Il volume indovinato da una foto sola: gonfio |
| Lo sguardo severo: quello che tiene è giusto | La ricerca di immagini fatta dagli abitanti: soggetti strani (lessico che porta lontano, fonti limitate, blocchi delle API) |
| La musica con un battito comune e ruoli | La musica con libertà senza giudizio («campanacci dell'inferno») |
| La riunione e il montaggio funzionano dall'inizio alla fine | Le opere che la riunione sceglie sono banali, un gesto solo; il filo non trova legami |

---

## 3. Debolezze, imperfezioni, dissonanze

### 3.1 L'ordine è rovesciato (la debolezza principale)
Oggi il percorso va **dall'immagine trovata al disegno**: l'abitante cerca, trova qualcosa, lo capisce, lo ridisegna.
Così il disegno dipende da cosa capita di trovare, e il risultato è una copia più o meno stilizzata.

Un artista va al contrario: **dall'intenzione all'immagine mentale, e cerca solo quello che gli manca per vederla**.
«Voglio dire donare» → «una mano aperta che porge una rosa, luce calda, lo spazio attorno vuoto» → «come è fatta una mano
che porge? come si tiene una rosa?» → guarda, prova, rifà → disegna la *sua* mano con la *sua* rosa.

### 3.2 Manca la conoscenza delle cose
Il lessico dice che la mano ha le dita, ma non **come** (proporzioni, pose possibili), né **a cosa serve** (tiene,
porge, indica), né **dove** una cosa si mette rispetto a un'altra (in mano, sopra, dentro, accanto).
È esattamente il problema che hanno affrontato AARON (Cohen ha dovuto dare al programma «come sono fatte le persone,
come si muovono, come crescono le piante») e WordsEye (per capire «la mela nella ciotola» bisogna sapere che la ciotola ha
un dentro che contiene). Senza questa conoscenza la composizione per concetti (la rosa nella mano) non si può fare da
soli: la stavo facendo io.

### 3.3 Non c'è apprendimento nel tempo
«Ogni giorno la mano un po' meglio»: oggi non succede. Ogni disegno riparte da capo. Il quaderno (le prove ripetute)
esisteva solo per i cerchi. Manca una **memoria del soggetto**: lo schema che l'abitante si è fatto della mano (parti,
proporzioni, pose viste e provate), che cresce con ogni immagine guardata e ogni prova, e che alla fine gli permette di
disegnare la mano **senza guardare**, in una posa che non ha mai visto. È il modo in cui Lake e colleghi descrivono
l'imparare un concetto da pochi esempi: il concetto come un piccolo programma che genera le sue varianti.

### 3.4 Il giudizio guarda la superficie, non il senso
Oggi l'abitante giudica la sua opera con misure di inchiostro, bordi, varietà. Non si chiede **se dice quello che voleva
dire**. Colton (The Painting Fool) mette l'apprezzamento e l'intenzione al centro: un sistema creativo deve sapere cosa
stava cercando e valutare il risultato rispetto a quello.

### 3.5 Guardare quello che si è fatto
Stiny (shape grammars): chi disegna alterna fare e vedere, e nel vedere scopre forme che non aveva messo apposta
(l'emergenza). Gli abitanti non riguardano il disegno mentre lo fanno: niente sorprese, niente correzioni, niente idee
nate dal foglio.

### 3.6 La composizione è a caso o è mia
`tavola` mette strati a caso dentro regole; `concetto` mette le cose dove ho deciso io. Nessuna delle due nasce da un
**pensiero sulla scena** dell'abitante.

### 3.7 La ricerca online è fragile
Limiti delle API (Wikimedia rifiuta, Openverse rallenta), fonti strette, parole che portano lontano (bianco → vino
bianco). Va usata **poco e bene**: per colmare un dubbio preciso, con quello che si è già visto conservato e riusato.

### 3.8 Dissonanze con i tuoi principi
- **Libertà**: ho scritto elenchi chiusi (decori, strumenti, gesti) e ho deciso io le composizioni. Deve venire da loro.
- **Non copiare**: finché il disegno parte da un'immagine trovata, resta una copia.
- **Generalizzare**: ogni volta che ho aggiustato un caso (il leone, il vaso) ho perso la generalità.
- **Giudizio, non vincoli**: la musica ha mostrato cosa succede con libertà senza giudizio.

### 3.9 Il pubblico
I reel e i post usciti sono ancora le tavole vecchie montate con le regole. La riunione è scritta ma non collegata, e
porta opere deboli perché a monte le opere sono deboli.

---

## 4. Cosa dice la ricerca

- **AARON (Harold Cohen)** — niente immagini memorizzate del mondo: piante e figure nascono da regole su come sono fatte
  (crescita, rami, foglie; il corpo come qualche centinaio di punti). Il passaggio al figurativo ha richiesto una
  conoscenza concreta del mondo. *Lezione: la conoscenza delle cose è il centro, non l'immagine trovata.*
- **WordsEye (Coyne, Sproat)** — dal testo alla scena: il testo diventa relazioni (chi, cosa, dove, come), le relazioni
  diventano vincoli (posizione, orientamento, grandezza, posa), e da lì la scena. Serve una conoscenza delle cose:
  parti, dentro/sopra, cosa si tiene e come. *Lezione: il ponte tra parola e immagine è una descrizione di scena.*
- **The Painting Fool (Simon Colton)** — sette criteri: abilità, apprezzamento, immaginazione, apprendimento,
  intenzionalità, riflessione, invenzione; l'opera deve venire con la sua motivazione. *Lezione: intenzione e
  apprezzamento vanno insieme.*
- **Bayesian Program Learning (Lake, Salakhutdinov, Tenenbaum)** — un concetto è un piccolo programma che spiega gli
  esempi: tratti, sotto‑tratti, relazioni tra tratti. Da pochi esempi genera varianti nuove. *Lezione: lo schema di un
  soggetto si impara e poi si «esegue» in modi sempre diversi.*
- **Immagini mentali (Kosslyn)** — una descrizione in memoria genera un'immagine in uno «spazio visivo»; l'immagine si
  ispeziona e si trasforma (girare, ingrandire, cercare una parte). *Lezione: tra il pensiero e il disegno serve un
  foglio mentale da guardare e correggere.*
- **Fusione concettuale (Fauconnier e Turner; The Blender, Cunha e colleghi)** — si integrano due spazi mentali in uno
  nuovo; i lavori visivi migliori partono dal concetto, non dal mescolare immagini. *Lezione: «donare» = mano + rosa
  nasce da un pensiero, poi si disegna.*
- **Shape grammars (Stiny)** — regole che generano e descrivono; il ciclo vedere‑fare, con l'emergenza di forme nuove.
  *Lezione: riguardare il disegno mentre lo si fa.*

---

## 5. La proposta: una cognizione in sette passi, tutta loro

```
 INTENZIONE ──▶ PENSIERO DI SCENA ──▶ CONOSCENZA DELLE COSE ──▶ IMMAGINE MENTALE ──▶ DISEGNO ──▶ GUARDARE ──▶ PRATICA
 (dalla vita)    (parole → relazioni)   (schemi imparati)          (foglio mentale)     (la mano)   (senso)      (giorni)
```

1. **Intenzione.** Dalla vita della città: la ricerca in corso, un fatto, un'emozione, un'analogia. Una frase: «voglio
   dire donare». Ce l'hanno già (le ricerche, le spinte, i fatti).
2. **Pensiero di scena.** Il mini cervello trasforma il concetto in una descrizione: *chi* (una mano), *cosa* (una rosa:
   un dono), *relazione* (la mano porge la rosa), *come* (aperta, luce calda, molto vuoto). Le relazioni vengono dal
   lessico e dalle analogie (fusione concettuale); il tono dal gusto. Ognuno lo fa a modo suo: lo stesso concetto dà
   scene diverse ad abitanti diversi.
3. **Conoscenza delle cose (schemi).** Per ogni cosa che gli serve, l'abitante ha (o si fa) uno schema: le parti, le
   proporzioni, le pose possibili, *dove si tiene* (la presa), *dove si appoggia*, cosa contiene, il volume. Lo schema
   si impara guardando immagini scelte con lo sguardo severo, ma solo quando manca o è povero, e cresce ogni volta. Il 3D
   (scansioni, viste) serve qui: a capire, non a mostrare.
4. **Immagine mentale.** Dalla scena e dagli schemi si costruisce un foglio mentale: dove sta ogni cosa, quanto è
   grande, cosa copre cosa, da dove viene la luce, il vuoto. Si ispeziona e si corregge *prima* di disegnare: la rosa
   sta nella mano? la mano si legge? c'è il vuoto che voleva?
5. **Disegno.** La mano esegue: costruzione leggera, contorni, dettagli dagli schemi (le unghie, le pieghe, i petali),
   tono, colore; e quando serve gli altri mezzi: lo shader come materia o come luce, un filtro, il 3D, l'animazione.
   Niente pixel di riferimenti sul foglio.
6. **Guardare.** Riguarda il disegno mentre lo fa e alla fine: se dice quello che voleva (apprezzamento legato
   all'intenzione), se è nata qualcosa di nuovo (emergenza), cosa correggere. Tiene, rifà o cambia idea.
7. **Pratica.** Ogni giorno lo stesso soggetto un po' meglio: lo schema si raffina, la mano impara, il quaderno conserva
   le prove. Quando è il momento della tavola, porta la sua versione migliore.

Poi **la riunione**: portano le opere migliori, cercano il filo (ora più facile, perché le opere nascono da concetti),
ne fanno il discorso, e il discorso diventa il post: struttura, montaggio, animazioni, musica fatta insieme con
giudizio.

### Cosa cambia rispetto a ora
- Si parte dal concetto, non dall'immagine trovata.
- Le immagini online servono a imparare gli schemi, una volta, e si conservano.
- La composizione nasce dalla descrizione di scena dell'abitante, non da regole mie.
- Il giudizio confronta il risultato con l'intenzione.
- Il tempo conta: si migliora.

---

## 6. Espansioni (dopo)
- **Analogie visive**: due cose che si somigliano nella forma (la mano e la radice, la rosa e il cuore) proposte dagli
  schemi stessi, non dal lessico.
- **Stili che si imparano dagli altri**: un abitante guarda le opere di un altro e prende un modo di fare (il suo
  tratteggio, la sua tavolozza), come in una bottega.
- **Serie**: lo stesso concetto in più tavole che si rispondono (per i caroselli).
- **Il suono dalle opere**: la musica che nasce dalle forme e dai colori delle opere scelte (non solo dal tema scritto).
- **L'animazione dal processo**: il disegno che si fa davanti a chi guarda, tratto per tratto (i tratti ci sono già).

---

## 7. Ordine di lavoro proposto (ogni passo misurato prima del successivo)
1. **Schemi delle cose**: struttura dati e apprendimento da immagini scelte con lo sguardo; misura: dopo 3–5 immagini,
   l'abitante disegna la cosa in una posa nuova e la si riconosce.
2. **Pensiero di scena**: dal concetto alla descrizione (chi, cosa, relazione, come) col lessico e le analogie; misura:
   scene diverse per abitanti diversi, tutte sensate.
3. **Immagine mentale e ispezione**: dalla descrizione al foglio mentale, con correzione prima del disegno.
4. **Il quaderno della pratica**: lo stesso soggetto giorno dopo giorno.
5. **Guardare con l'intenzione**: il giudizio di senso.
6. **Riunione, post e musica** collegati al giro, con le opere nuove.

Niente `main` e niente live finché non lo dici tu.

---

## Fonti
- [WordsEye: An Automatic Text-to-Scene Conversion System (Coyne, Sproat)](https://www.cs.columbia.edu/~coyne/papers/wordseye_siggraph.pdf)
- [Coyne et al., conoscenza spaziale e funzionale per il testo‑scena (COSLI 2010)](https://www.cs.columbia.edu/~coyne/papers/cosli-2010.pdf)
- [Harold Cohen and AARON — A 40-Year Collaboration (Computer History Museum)](https://computerhistory.org/blog/harold-cohen-and-aaron-a-40-year-collaboration/)
- [Harold Cohen, AAAI 1988](https://cdn.aaai.org/AAAI/1988/AAAI88-150.pdf)
- [Harold Cohen: AARON (Whitney Museum)](https://whitney.org/exhibitions/harold-cohen-aaron?section=3)
- [Simon Colton — The Painting Fool, slides (Sussex, 2012)](https://www.sussex.ac.uk/cogs/documents/colton---slides---2012.pdf)
- [Abstract portraits painted by an AI program (Smithsonian)](https://www.smithsonianmag.com/science-nature/these-abstract-portraits-were-painted-by-an-artificial-intelligence-program-180947590/)
- [Lake, Salakhutdinov, Tenenbaum — Human-level concept learning (Science 2015)](https://cims.nyu.edu/~brenden/papers/LakeEtAl2015Science.pdf)
- [Feinman, Lake — Learning task-general representations with generative neuro-symbolic modeling (ICLR 2021)](https://www.cs.princeton.edu/~bl8144/papers/FeinmanLake2021ICLR.pdf)
- [Stanford Encyclopedia of Philosophy — Mental imagery, quasi-pictorial theory](https://plato.stanford.edu/archives/spr2021/entries/mental-imagery/quasi-pictorial.html)
- [Kosslyn 2005 (UCSD)](https://pages.ucsd.edu/~scoulson/203/kosslyn05.pdf)
- [Cunha et al. — A Pig, an Angel and a Cactus Walk Into a Blender](https://arxiv.org/pdf/1706.09076.pdf)
- [Cunha et al. — Let's Figure This Out: a roadmap for visual conceptual blending](https://cdv.dei.uc.pt/wp-content/uploads/2021/01/cunha2020roadmap.pdf)
- [Design without representation (Stiny e colleghi, AI EDAM)](https://www.cambridge.org/core/services/aop-cambridge-core/content/view/DEC9A1FAEA046B4B783BF1DEADD3E07B/S0890060421000421a.pdf/design_without_representation.pdf)
- [MIT 4.540 Introduction to Shape Grammars](https://ocw.mit.edu/courses/4-540-introduction-to-shape-grammars-i-fall-2018/e30a7279edca537998b17385065593f4_MIT4_540F18_lectureslides.pdf)
