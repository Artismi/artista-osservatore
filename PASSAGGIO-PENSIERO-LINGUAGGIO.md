# Passaggio: pensiero e linguaggio degli abitanti di Copibolo

Per la chat che prende in mano **come pensano e come parlano** gli abitanti. Andrea ci parla direttamente: rispondi in italiano, diretto, conciso, informale.

## Regole che non cambiano (da PASSAGGIO-ABITANTI.md)

- Mai chiedere né maneggiare password o token.
- Niente AI esterne dentro Copibolo: tutto è procedurale.
- **Niente live senza il "vai live" esplicito di Andrea.** Il giro live gira da `main` di `Artismi/artista-osservatore`. Si lavora su rami di lavoro; niente merge o push su `main` finché non dice "vai live".
- Non cancellare il lavoro vecchio.
- Attribuzione dei doodle: "Quick, Draw! Dataset — Google, CC BY 4.0".
- stateyour: tutto si legge da una fonte, niente numeri scritti a mano, mai allentare le soglie dei test. Non toccare la copia in `apps/artista/public/stateyour/camera/`.
- Andare piano con i token.

## Dove sta il codice

- **Sorgente:** il monorepo `Artismi/mader`, ramo `mestiere`, cartella `src/lib/studio-agent/`. `apps/artista/scripts/sync.mjs` la copia in `apps/artista/src/lib/studio-agent/`. Un'altra sessione può spingere su `mestiere`; se il push viene rifiutato, fai `git fetch origin mestiere && git merge --no-edit FETCH_HEAD` e poi `push`.
- **Giro:** `Artismi/artista-osservatore`, con `giro.mjs` e la build in `app/.next`.
- **Modello:** `Artismi/porto-vecchio`, `v7/src`, da leggere e basta. Contiene `unico_idee.js`, `unico_gruppi.js`, `unico_cultura.js`, `unico_desideri.js`, `unico_storie.js`, `unico_regista.js`, `unico_lingua.js`, `unico_mente.js`, `unico_memoria.js`, `creativita.js`, `imprese.js`, `convivenza.js`, `parola.js` e `azioni.js`. `coro.js` usa Gemini, quindi non si porta.

## Build e prova

1. Build:
   ```
   cd mader/apps/artista && node scripts/sync.mjs && npx tsc --noEmit -p tsconfig.json && npx next build
   ```
2. Copia `.next/standalone/.next` in `artista-osservatore/app/.next` e `.next/static` in `app/.next/static`. Fai commit su un ramo di lavoro, **non `main`**.
3. Giro di prova, senza pubblicare. Una giornata dura circa 12–25 minuti; ripeti per più giornate sulla stessa memoria:
   ```
   MEMORIA=<copia della memoria>/memoria STUDI=n SEQUENZA=si REEL=si PUBBLICA=no BOTTEGA=no CHROME=/opt/pw-browsers/chromium node giro.mjs
   ```
   Lo stato completo della città sta in `memoria/archivio.json.gz`, sotto `state.citta.vita`: `fatti`, `commedia`, `pensa`, `cronaca`, `ab[id].mente`… `citta.json` invece è solo la vista per il sito (`vitaPerIlSito`).
   **Attenzione:** due giri insieme si contendono la porta 3123 e uno fallisce con build vecchia o 500. Prima di lanciare un giro, chiudi quelli rimasti accesi (`node giro.mjs`, chromium).
4. Per provare la parlata senza fare un giro intero: uno script `.ts` che importa i moduli puri e crea fatti finti, lanciato con `npx esbuild t.ts --bundle --platform=node --format=esm --outfile=t.mjs && node t.mjs`.

## Cosa ha chiesto Andrea, in ordine

1. Importare da Porto Vecchio la struttura del linguaggio, in modo che gli abitanti producano nomi, idee, culti, concetti, poetica, visione concettuale, dialogo e ironia, mentre ragionano sui grandi concetti, sull'attualità, sul potere e sul controllo: «quello che gli pare mentre cercano di strutturare una comprensione e un linguaggio artistico e filosofico».
2. «Non genera solo quello, tutta l'intelligenza della città.»
3. «Senza le cose che non c'entrano con Copibolo»: niente parole o contenuti del gioco (l'isola del 1986, il Garante, i Grigi, la polizia, il combattimento, le sigarette, la mafia…). Il potere di Copibolo è quello di una città che pubblica: il Contatore, la Redazione, l'algoritmo, il Curatore, la piattaforma, le metriche, il feed, chi decide cosa esce.
4. «Nomi composti e strani sono parte della cosa»: niente pulizia dei nomi, anzi più composizione.
5. **Il punto più importante:** «La parlata anche qui è un esempio, non regole. Con queste regole escono fuori frasi senza senso proprio.» Porto Vecchio è un esempio da cui imparare, non un insieme di stampi da copiare. Niente battute fisse attaccate a parole a caso.

## Cosa è stato fatto (mader `mestiere`, ultimi commit fino a `7531c82`)

- **`mind/fatti.ts`: il registro dei fatti veri.**
  - Tipi di fatto: `opera` (soggetti, luce, materia, peso, ritmo, scala, strumenti, idea, esito `esce`/`resta`, voti con i nomi di chi l'ha scelta, quanti l'hanno vista), `discussione`, `gesto` (sui muri), `notizia` (letta, con la fonte).
  - La lingua dei fatti: `racconta`, `breve` e `domande`; ogni domanda ha la sua risposta vera.
  - `regole(F, conosce, minimo)`: regole tirate dai fatti che uno conosce, del tipo «le tavole di notte escono». Il credulone si accontenta di 2 casi, il prudente ne vuole 5; così nascono anche superstizioni storte.
  - `controesempio`: il fatto di chi ascolta che smentisce la regola.
- **`mind/commedia.ts`: il frammento di dialogo, tutto su fatti veri.**
  - Si apre con un racconto, una regola creduta o una notizia. Chi risponde, secondo il suo registro (dai geni), fa una domanda, accosta un fatto suo, tira fuori una regola o va per conto suo. Il controesempio fa cedere il prudente («Allora non vale.») e fa ricontare il testardo («Cinque su sei, allora.»).
  - Un frammento a volte si sente a metà. Il mazzo abbassa le mosse usate da poco. Chi c'era «ha sentito» quei fatti (`K.sentiti`).
  - Si conoscono le proprie opere, quelle votate, quelle uscite (le vedono tutti) e quelle sentite raccontare: chi vede solo quello che esce ragiona storto.
  - I culti nascono da una regola creduta in due; il dogma è la regola. I nomi vengono da `battezza`, strani apposta: fusioni a tre radici, sigle col loro scioglimento, prefissi e trattini. Davanti a un controesempio i culti perdono seguaci, tranne i testardi.
- **`mind/intelligenza.ts`: la città che pensa, sul modello di `unico_idee` e `unico_gruppi`.**
  - Idee come dati (soggetto, tema, valenza, intensità), nate dai fatti: notizie, discussioni, un'opera rimasta sul banco (che fa avercela con il potere) o uscita (che fa andare fieri).
  - Girano sulle conversazioni secondo i tratti: il credulone le prende, il testardo le rifiuta, il bastian contrario le rovescia; c'è anche l'errore creativo, quando la diceria sbaglia soggetto.
  - Accumulo per quartiere fino all'idea di quartiere.
  - Gruppi: al massimo uno nuovo al giorno, e chi la pensa come un gruppo che c'è già ci entra invece di fondarne un altro. Niente gruppi su cose di casa o su titoli di tavola. Ogni gruppo ha nome (molti registri), motto, saluto e gergo.
  - Imprese col «come facciamo?»: effetto, mezzi ordinati per tratti, ruoli, esito.
  - Miti che si gonfiano a ogni racconto, anniversari, la lista dei «vorrebbe». I proverbi sono i dogmi dei culti che durano.
- **Collegamenti.**
  - `mind/vita.ts`: dopo ogni conversazione registra la discussione, fa nascere e girare le idee e, metà delle volte, fa un frammento di commedia (in `verbale` col tipo `commedia`; la nascita di un culto va in cronaca). A fine giornata gira `giornoIntelligenza`. Le notizie lette e i gesti diventano fatti.
  - `day.ts`: ogni opera della sequenza, dopo il voto di credito, diventa un fatto `opera` con la sua intenzione. `paroleCitta` porta le parole dei gruppi e le radici dei culti nelle intenzioni (`immagina`).
  - `mind/intenzione.ts`: le parole sono normalizzate, così la stessa parola scritta in due modi non diventa due soggetti («lotta che fa ombra a lotta»).

## Stato e cose aperte

- **Mai provata in un giro vero.** La parlata sui fatti è stata provata solo a parte, con fatti finti, e regge. Esempi:
  - «Le tavole fatte con lo shader escono. — La mia era su "muro e mare", all'alba… È rimasta sul banco. — Cinque su sei, allora.»
  - «Le tavole all'alba restano sul banco», che diventa «l'Ordine dei Albisti Scalzi».

  Il giro col codice nuovo non è mai partito, per il conflitto sulla porta 3123. La build di prova è sul ramo `claude/cool-keller-f00qpb` di artista-osservatore (commit «Build di prova: la parlata dai fatti»).
- **Ancora a stampo, quindi da ripensare nello stesso spirito:**
  - gli esiti comici delle imprese («Si è messo a piovere», «Il Contatore ha contato zero…»);
  - i motti dei gruppi («Per…» / «Contro…»);
  - i nomi dei gruppi (schemi fissi).
- **La conversazione vecchia.** `mind/conversa.ts` e `mind/mente.ts` (`frase`) producono frasi senza senso come «La cucina è il contrario del fame» o «Il letto si mangia il sonno»: credenze con relazioni casuali e accordi sbagliati. È da qui che viene molta della parlata che Andrea vede.
- **Il potere e l'attualità** entrano ancora poco: solo le notizie lette e l'esito delle opere. Andrea vuole che ragionino sui grandi concetti, sul potere e sul controllo, sempre a partire da cose vere.
