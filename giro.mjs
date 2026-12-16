// Un giro dell'artista-osservatore senza schermo.
// Lo sveglia GitHub Actions (o chiunque lanci `node giro.mjs`): avvia il programma, gli ridà la memoria,
// gli fa fare qualche studio e una sequenza, monta i video con la musica, pubblica su Instagram,
// salva la memoria e il sito, e si spegne.
import { chromium } from 'playwright-core'
import { spawn, execFileSync } from 'node:child_process'
import { gzipSync, gunzipSync } from 'node:zlib'

// la dieta della memoria: quello che cresce a ogni giro senza fermarsi va tenuto in misura, se no l'archivio prima o poi
// non passa più (il 1° dicembre il verbale della città, 60 giornate da 800 KB l'una, l'ha portato oltre i 100 MB).
// Le opere recenti restano intere; delle vecchie restano quello che serve a ricordarle e a sceglierle (titolo, testo,
// verdetto, misure, palette, parole, strumenti tenuti), non il dibattito per esteso e i parametri di ogni gesto.
const RECENTI = 1500
function dieta(m) {
  const mb = x => (JSON.stringify(x ?? null).length / 1e6).toFixed(1), prima = mb(m)
  const S = m.state ?? {}
  // i nomi dei linguaggi incrociati non devono esplodere (vedi normaLing in linguaggi.ts): qui la stessa regola, per sicurezza
  const norma = id => { const ps = String(id ?? '').split('×').filter(Boolean), n = new Map(); ps.forEach((p, i) => n.set(p, (n.get(p) ?? 0) + 1 + (ps.length - i) * 1e-6)); return [...n.entries()].sort((a, b) => b[1] - a[1]).slice(0, 3).map(x => x[0]).sort().join('×') }
  if (S.linguaggi) { const vis = new Map(); for (const L of S.linguaggi.nati ?? []) { const x = { ...L, id: norma(L.id), genitori: L.genitori?.map(norma), radici: (L.radici ?? []).slice(0, 12), follie: (L.follie ?? []).slice(0, 8) }; const v = vis.get(x.id); if (!v || (x.punteggio ?? 0) > (v.punteggio ?? 0)) vis.set(x.id, x) } S.linguaggi.nati = [...vis.values()]; S.linguaggi.storia = (S.linguaggi.storia ?? []).map(x => ({ ...x, id: norma(x.id) })) }
  if (S.registri && Object.keys(S.registri).some(k => k.length > 80)) { const N = {}; for (const [k, x] of Object.entries(S.registri)) { const k2 = norma(k), y = N[k2]; if (!y) N[k2] = { ...x }; else { const n = (y.n + x.n) || 1; N[k2] = { n: y.n + x.n, m: (y.m * y.n + x.m * x.n) / n, s2: (y.s2 * y.n + x.s2 * x.n) / n } } } S.registri = N }
  if (Array.isArray(S.diarioCitta)) S.diarioCitta = S.diarioCitta.slice(-20).map(g => ({ ...g, verbale: (g.verbale ?? []).slice(0, 300).map(v => ({ ...v, testo: String(v.testo ?? '').slice(0, 400) })) }))
  // le co-occorrenze delle parole: un milione e mezzo di coppie con 15 decimali. Si arrotondano e si tengono le 700 mila
  // più forti (sotto una co-occorrenza piena sono rumore di una frase sola)
  const co = S.words?.cooc
  if (co && Object.keys(co).length > 700000) { const es = Object.entries(co).filter(([, v]) => v >= 0.5).sort((a, b) => b[1] - a[1]).slice(0, 700000); S.words.cooc = Object.fromEntries(es.map(([k, v]) => [k, Math.round(v * 100) / 100])) }
  const ws = (m.works ?? []).slice().sort((a, b) => (b.day - a.day) || String(b.createdAt).localeCompare(String(a.createdAt)))
  const vecchie = new Set(ws.slice(RECENTI).map(w => w.id))
  m.works = (m.works ?? []).map(w => !vecchie.has(w.id) || w.leggera ? w : {
    ...w, leggera: true,
    debate: w.debate ? { verdict: w.debate.verdict, accepted: [], args: [], verbale: [] } : w.debate,
    gestures: (w.gestures ?? []).filter(g => g.kept).map(g => ({ tool: g.tool, kept: true })),
    visual: w.visual ? { palette: w.visual.palette, features: w.visual.features, words: w.visual.words } : w.visual,
  })
  const parti = Object.entries(S).map(([k, v]) => [k, +mb(v)]).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([k, v]) => `${k} ${v}`).join(', ')
  log(`dieta della memoria: ${prima} → ${mb(m)} MB (opere ${mb(m.works)}; stato: ${parti})`)
}
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { createCipheriv, createDecipheriv, createHash, randomBytes } from 'node:crypto'
import { homedir } from 'node:os'
import { scriviBlog } from './sito.mjs'
import { scriviCitta } from './citta.mjs'

const MEM = process.env.MEMORIA ?? 'memoria'
const PORT = Number(process.env.PORTA ?? 3123)
const BASE = `http://127.0.0.1:${PORT}`
const STUDI = Number(process.env.STUDI ?? 3)
const TAVOLE = Number(process.env.TAVOLE ?? 14)
const PER_POST = Number(process.env.PER_POST ?? 10)
const PUBBLICA = process.env.PUBBLICA !== 'no'
const REEL = process.env.REEL !== 'no'
const MEDIA = join(homedir(), '.artista-osservatore', 'media')
const log = (...a) => console.log('·', ...a)
const pausa = ms => new Promise(r => setTimeout(r, ms))

// ── il token: il segreto del repository, oppure la sua versione rinnovata (cifrata con una chiave che viene dal segreto) ──
const segreto = (process.env.IG_TOKEN ?? '').trim()
const chiave = segreto ? createHash('sha256').update('artista:' + segreto).digest() : null
const cifra = t => { const iv = randomBytes(12), c = createCipheriv('aes-256-gcm', chiave, iv); const d = Buffer.concat([c.update(t, 'utf8'), c.final()]); return Buffer.concat([iv, c.getAuthTag(), d]).toString('base64') }
const decifra = s => { const b = Buffer.from(s, 'base64'), d = createDecipheriv('aes-256-gcm', chiave, b.subarray(0, 12)); d.setAuthTag(b.subarray(12, 28)); return Buffer.concat([d.update(b.subarray(28)), d.final()]).toString('utf8') }
let token = segreto
if (chiave && existsSync(join(MEM, 'ig.enc'))) { try { token = decifra(readFileSync(join(MEM, 'ig.enc'), 'utf8').trim()) } catch { token = segreto } }

// ── il programma ──
mkdirSync(MEM, { recursive: true }); mkdirSync(join(MEM, 'img'), { recursive: true })
const srv = spawn(process.execPath, ['app/server.js'], { env: { ...process.env, PORT: String(PORT), HOSTNAME: '127.0.0.1', NODE_ENV: 'production' }, stdio: ['ignore', 'inherit', 'inherit'] })
const fine = async code => { try { await browser?.close() } catch {} srv.kill(); process.exit(code) }
for (let i = 0; i < 60; i++) { if (await fetch(BASE).then(r => r.ok).catch(() => false)) break; await pausa(1000) }
const api = (op, body) => fetch(`${BASE}/api/studio-agent/${op}`, body === undefined ? undefined : { method: 'POST', body: JSON.stringify(body) }).then(r => r.json())
let ig = { collegato: false }
if (token && PUBBLICA) { ig = await api('ig-token', { token }).catch(e => ({ collegato: false, error: String(e) })); log('Instagram:', ig.collegato ? `collegato come @${ig.username}` : `non collegato (${ig.error ?? '?'})`) }

let browser
try {
  browser = await chromium.launch({ channel: process.env.CHROME ? undefined : 'chrome', executablePath: process.env.CHROME || undefined, headless: true, args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] })
  const pg = await browser.newPage({ viewport: { width: 1400, height: 1000 } })
  // i giudizi di Andrea: memoria/giudizi.json, [{ id, voto: 1 | -1, nota? }]; le tavole giudicate (le loro immagini in
  // memoria/img) entrano nel corpus dell'occhio vero, le approvate come riferimento buono, le rifiutate come cattivo
  try { const gz = JSON.parse(readFileSync(join(MEM, 'giudizi.json'), 'utf8')), du = id => { const f = join(MEM, 'img', `${id}.jpg`); return existsSync(f) ? 'data:image/jpeg;base64,' + readFileSync(f).toString('base64') : null }
    const G = { buone: gz.filter(g => g.voto > 0).map(g => du(g.id)).filter(Boolean), cattive: gz.filter(g => g.voto < 0).map(g => du(g.id)).filter(Boolean) }
    if (G.buone.length || G.cattive.length) { await pg.addInitScript(v => { window.__giudizi = JSON.parse(v) }, JSON.stringify(G)); log(`Giudizi di Andrea: ${G.buone.length} approvate, ${G.cattive.length} rifiutate, nel corpus dell'occhio.`) } } catch { /* nessun giudizio */ }
  if (process.env.NUVOLA) await pg.addInitScript(() => { window.__nuvola = true })
  if (process.env.OFFICINA) await pg.addInitScript(() => { window.__officina = true })
  if (process.env.TAVOLE) await pg.addInitScript(() => { window.__tavole = true })
  if (process.env.MOTORE) await pg.addInitScript(() => { window.__motore = true })
  pg.on('console', m => { const t = m.text(); if (!/Download the React DevTools|\[Fast Refresh\]/.test(t)) console.log('  ', t.slice(0, 300)) })
  pg.on('pageerror', e => console.log('  errore pagina:', e.message))
  pg.setDefaultTimeout(0)
  await pg.goto(BASE, { waitUntil: 'load' })
  await pg.waitForFunction(() => window.__artista, null, { timeout: 60000 })

  // la memoria
  // l'archivio sta compresso (archivio.json.gz): in chiaro ha passato i 100 MB, il limite di GitHub per un file
  const arch = join(MEM, 'archivio.json'), archZ = arch + '.gz'
  if (existsSync(archZ) || existsSync(arch)) {
    // l'archivio passa come testo, a pezzi: come oggetto, oltre una certa misura, il messaggio verso il browser diventa
    // troppo grande e il browser cade (è quello che ha fermato il ciclo il 29 novembre, quando l'archivio ha passato i 70 MB)
    const a = JSON.parse(existsSync(archZ) ? gunzipSync(readFileSync(archZ)).toString('utf8') : readFileSync(arch, 'utf8'))
    a.images = {}
    const testo = JSON.stringify(a), PEZZO = 8_000_000
    await pg.evaluate(() => { window.__arch = [] })
    for (let i = 0; i < testo.length; i += PEZZO) await pg.evaluate(t => { window.__arch.push(t) }, testo.slice(i, i + PEZZO))
    await pg.evaluate(() => { const a = JSON.parse(window.__arch.join('')); window.__arch = null; return window.__artista.memoria.importa(a) })
    // le immagini una alla volta: tutte insieme in un messaggio solo, con centinaia di tavole, fanno cadere il browser
    for (const f of readdirSync(join(MEM, 'img'))) if (f.endsWith('.jpg')) {
      try { await pg.evaluate(([id, u]) => window.__artista.memoria.immagine(id, u), [f.slice(0, -4), 'data:image/jpeg;base64,' + readFileSync(join(MEM, 'img', f)).toString('base64')]) } catch (e) { log('immagine: non riesco a riprendere', f, e.message) }
    }
    // il cassetto (le tavole con i loro livelli): una per volta, tutte insieme sforano il messaggio
    if (existsSync(join(MEM, 'cassetto'))) for (const f of readdirSync(join(MEM, 'cassetto'))) if (f.endsWith('.json')) {
      try { await pg.evaluate(([id, j]) => window.__artista.memoria.riponi(id, j), [f.slice(0, -5), readFileSync(join(MEM, 'cassetto', f), 'utf8')]) } catch (e) { log('cassetto: non riesco a riprendere', f, e.message) }
    }
    log(`memoria ripresa: giorno ${a.state?.day ?? 0}, ${a.works.length} opere, ${Object.keys(a.images).length} immagini`)
  } else log('nessuna memoria: nasce adesso')

  // il lavoro
  // l'agenda: che cosa è dovuto (reel obbligato ogni 2 ore; carosello e storia quando vuole lui) e se c'è la finestra libera (ogni ora)
  const AG = await pg.evaluate(() => window.__artista.agenda())
  log(`agenda: ${AG.dovute.length ? `tocca a ${AG.dovute.join(', ')}` : 'niente di dovuto'}${AG.libera ? '; finestra libera' : ''} (ultima uscita ${AG.daUltima > 90 ? 'mai' : `${AG.daUltima.toFixed(1)} ore fa`})`)
  const vuoleSequenza = AG.dovute.includes('reel') || AG.dovute.includes('carosello')
  const r = await pg.evaluate(o => window.__artista.giro({ ...o, log: m => console.log(m) }), { studi: STUDI, epN: TAVOLE, reel: REEL, forza: !!process.env.CURATORE_FORZA || AG.dovute.includes('reel'), deve: AG.dovute, ...(vuoleSequenza && !process.env.SEQUENZA ? { sequenza: true } : {}), oreTraPost: Number(process.env.ORE_MIN ?? 0.5), oreMax: Number(process.env.ORE_MAX ?? 4), ...(process.env.SEQUENZA ? { sequenza: process.env.SEQUENZA === 'si' } : {}) })
  log(`giro fatto: ${r.nome}, giorno ${r.giorno}, ${r.opere} tavole nuove${r.episodio ? `, sequenza nuova ${r.episodio}` : ''}${r.pronta ? `; sequenza pronta ${r.pronta}${r.puoPubblicare ? ', si pubblica' : ', aspetta (mezz’ora minima dal post prima)'}` : ''}`)

  // il brano della sequenza, per il sito (mp3)
  if (r.episodio) {
    try {
      const nome = await pg.evaluate(id => window.__artista.branoSequenza(id), r.episodio)
      if (nome) { mkdirSync(join(MEM, 'audio'), { recursive: true }); execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', join(MEDIA, nome), '-c:a', 'libmp3lame', '-b:a', '128k', join(MEM, 'audio', `${r.episodio}.mp3`)]) }
    } catch (e) { log('brano non salvato:', e.message) }
  }
  // il reel: video + il suo beat (per il sito, e per Instagram se tocca a lui)
  let reelFile = null
  if (r.episodio && REEL) {
    try {
      const rv = await pg.evaluate(id => window.__artista.reelSequenza(id), r.episodio)
      const v = rv?.video ?? (typeof rv === 'string' ? rv : null)
      const brano = rv?.audio ? join(MEDIA, rv.audio) : join(MEDIA, `${r.episodio}-brano.wav`)
      if (v && existsSync(brano)) {
        mkdirSync(join(MEM, 'reel'), { recursive: true })
        reelFile = join(MEM, 'reel', `${r.episodio}.mp4`)
        execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', join(MEDIA, v), '-i', brano, '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-ar', '44100', '-shortest', '-movflags', '+faststart', reelFile])
        log('reel montato con il brano')
        const vecchi = readdirSync(join(MEM, 'reel')).map(f => ({ f, t: statSync(join(MEM, 'reel', f)).mtimeMs })).sort((a, b) => b.t - a.t).slice(6)
        for (const x of vecchi) rmSync(join(MEM, 'reel', x.f))
      }
    } catch (e) { log('reel non montato:', e.message) }
  }

  // che cosa esce adesso: prima quello che è dovuto (il più in ritardo), poi la finestra libera, dove sceglie lui.
  // Mai due uscite a meno di 40 minuti: così reel e carosello vengono sfalsati.
  const PUB_REEL = process.env.PUBBLICA_REEL !== 'no', PUB_STORIE = process.env.PUBBLICA_STORIE !== 'no'
  const possibili = { reel: !!reelFile && PUB_REEL, carosello: !!r.pronta, storia: PUB_STORIE }
  let scelta = null, perche = ''
  if (ig.collegato && AG.daUltima >= 0.66) {
    for (const f of AG.dovute) if (possibili[f]) { scelta = f; perche = `tocca a ${f === 'reel' ? 'un reel' : f === 'storia' ? 'una storia' : 'un carosello'}`; break }
    // nella finestra libera sceglie la forma che arriva a più persone (pesiForma, dalla portata misurata), con un occhio a quella che aveva in mente
    if (!scelta && AG.libera && r.pronta) { const pf = AG.pesiForma ?? {}, cand = Object.keys(possibili).filter(f => possibili[f]); const f = cand.sort((a, b) => (pf[b] ?? 1) * (b === r.forma ? 1.1 : 1) - (pf[a] ?? 1) * (a === r.forma ? 1.1 : 1))[0] ?? 'carosello'; scelta = f; perche = `finestra libera: ho qualcosa da aggiungere (${f} arriva di più)` }
  }
  if (scelta) log(`esce ${scelta === 'reel' ? 'un reel' : scelta === 'storia' ? 'una storia' : 'un carosello'} (${perche})`)
  else if (r.pronta) log('la sequenza aspetta la sua finestra')
  const didascalia = async ep => (await pg.evaluate(([id, n]) => window.__artista.preparaPost(id, n), [ep, PER_POST])).didascalia
  if (scelta === 'reel') {
    try {
      const nome = `${r.episodio}-pubblico.mp4`; copyFileSync(reelFile, join(MEDIA, nome))
      const esito = await api('ig-pubblica', { file: [nome], didascalia: await didascalia(r.episodio) }).catch(e => ({ error: String(e) }))
      log(esito.error ? `Instagram (reel): errore — ${esito.error}` : `Instagram: reel pubblicato ${esito.permalink ?? esito.id}`)
      await pg.evaluate(([e, x]) => window.__artista.annotaPubblicazione('reel', e, [], x), [r.episodio, esito])
    } catch (e) { log('reel non pubblicato:', e.message) }
  }
  if (scelta === 'storia') {
    try {
      const w = (r.forma === 'storia' && r.storia) || await pg.evaluate(() => window.__artista.scegliStoria())
      if (!w) throw new Error('nessuna tavola per la storia')
      const nome = await pg.evaluate(([w, e]) => window.__artista.preparaStoria(w, e), [w, r.pronta ?? w])
      mkdirSync(join(MEM, 'storie'), { recursive: true }); copyFileSync(join(MEDIA, nome), join(MEM, 'storie', `${w}.jpg`))
      const esito = await api('ig-storia', { file: nome }).catch(e => ({ error: String(e) }))
      log(esito.error ? `Instagram (storia): errore — ${esito.error}` : `Instagram: storia pubblicata ${esito.id}`)
      await pg.evaluate(([e, w, x]) => window.__artista.annotaPubblicazione('storia', e, [w], x), [r.forma === 'storia' ? r.pronta : null, w, esito])
      if (!esito.error && r.forma === 'storia' && r.pronta) await pg.evaluate(id => window.__artista.lasciaNelSito(id), r.pronta)
    } catch (e) { log('storia non riuscita:', e.message) }
  }
  if (scelta === 'carosello') {
    try {
      const p = await pg.evaluate(([id, n]) => window.__artista.preparaPost(id, n), [r.pronta, PER_POST])
      const file = []
      for (const x of p.pezzi) {
        if (!x.wav) { file.push(x.jpg); continue }
        const out = x.jpg.replace(/\.jpg$/, '.mp4')
        execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-loop', '1', '-framerate', '30', '-i', join(MEDIA, x.jpg), '-i', join(MEDIA, x.wav), '-c:v', 'libx264', '-tune', 'stillimage', '-pix_fmt', 'yuv420p', '-vf', 'scale=1080:1350', '-c:a', 'aac', '-b:a', '192k', '-ar', '44100', '-shortest', '-movflags', '+faststart', join(MEDIA, out)])
        file.push(out)
      }
      log(`pubblico ${file.length} slide…`)
      const esito = await api('ig-pubblica', { file, didascalia: p.didascalia }).catch(e => ({ error: String(e) }))
      log(esito.error ? `Instagram: errore — ${esito.error}` : `Instagram: pubblicato ${esito.permalink ?? esito.id}`)
      await pg.evaluate(([id, x]) => window.__artista.annotaPubblicazione('carosello', id, [], x), [r.pronta, esito])
    } catch (e) { log('Instagram: errore —', e.message) }
  }
  if (!ig.collegato && r.pronta) log('Instagram non collegato: la sequenza resta nel sito')

  // ascoltare: i numeri e i commenti di quello che ha pubblicato entrano nelle sue scelte
  if (ig.collegato) {
    try {
      const ids = await pg.evaluate(() => window.__artista.daAscoltare())
      if (ids.length) {
        const dati = await api('ig-ascolta', { ids })
        const a = await pg.evaluate(d => window.__artista.ascolta(d), dati)
        log(`ascolto: ${a.ascoltati} contenuti, ${a.commentiNuovi} parole nuove dai commenti${a.migliore ? `; il più arrivato: ${a.migliore}` : ''}${a.errori.length ? ` — non riesco a leggere tutto: ${a.errori.join(' | ')}` : ''}`)
        for (const n of a.note) log(`  ${n}`)
      }
    } catch (e) { log('ascolto non riuscito:', e.message) }
  }

  // salva la memoria (immagini solo delle opere recenti, il resto vive su Instagram e nel sito)
  // la bottega: prima di salvare, qualche prova di strumenti sulle tavole del cassetto (per conoscerli; niente si pubblica)
  try { if (process.env.BOTTEGA !== 'no') await pg.evaluate(o => window.__artista.bottegaGiro({ ...o, log: m => console.log(m) }), { prove: Number(process.env.PROVE ?? 40), secondi: Number(process.env.BOTTEGA_S ?? 150) }) } catch (e) { log('bottega saltata:', String(e).slice(0, 120)) }
  // la città interna: il territorio delle tavole e una giornata degli abitanti (osservano e scrivono il verbale)
  try { if (process.env.CITTA !== 'no') { const v = await pg.evaluate(() => window.__artista.cittaGiro({ log: m => console.log(m) })); for (const b of v.slice(0, 40)) log(`  [${b.fase}] ${b.chi}: ${b.testo.slice(0, 160)}`) } } catch (e) { log('città saltata:', String(e).slice(0, 160)) }
  // anche all'uscita l'archivio torna a pezzi di testo (come oggetto unico il messaggio diventa troppo grande)
  const nPezzi = await pg.evaluate(async () => { const t = JSON.stringify(await window.__artista.memoria.esporta(0)); window.__esp = []; for (let i = 0; i < t.length; i += 8_000_000) window.__esp.push(t.slice(i, i + 8_000_000)); return window.__esp.length })
  let testoM = ''; for (let i = 0; i < nPezzi; i++) testoM += await pg.evaluate(i => window.__esp[i], i)
  await pg.evaluate(() => { window.__esp = null }); const m = JSON.parse(testoM); testoM = ''
  // le immagini una alla volta (tutte insieme in un messaggio solo fanno cadere il browser); quelle già su disco non si rifanno
  const tenere = new Set(await pg.evaluate(() => window.__artista.memoria.recenti(400)))
  mkdirSync(join(MEM, 'img'), { recursive: true })
  for (const id of tenere) {
    if (existsSync(join(MEM, 'img', `${id}.jpg`))) continue
    try { const url = await pg.evaluate(id => window.__artista.memoria.jpeg(id), id); if (url) writeFileSync(join(MEM, 'img', `${id}.jpg`), Buffer.from(url.split(',')[1], 'base64')) } catch (e) { log('immagine: non riesco a salvare', id, e.message) }
  }
  // le miniature: di ogni tavola resta per sempre una piccola immagine (la città mostra tutto, finché qualcuno non cancella)
  mkdirSync(join(MEM, 'mini'), { recursive: true })
  for (const f of readdirSync(join(MEM, 'img'))) {
    const id = f.replace(/\.jpg$/, ''); if (!f.endsWith('.jpg') || existsSync(join(MEM, 'mini', f))) continue
    try { const u = await pg.evaluate(async src => { const im = new Image(); im.src = src; await im.decode(); const k = 320 / Math.max(im.width, im.height), c = document.createElement('canvas'); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); return c.toDataURL('image/jpeg', 0.72) }, 'data:image/jpeg;base64,' + readFileSync(join(MEM, 'img', f)).toString('base64')); writeFileSync(join(MEM, 'mini', f), Buffer.from(u.split(',')[1], 'base64')) } catch (e) { log('miniatura non fatta', id, e.message) }
  }
  for (const f of readdirSync(join(MEM, 'img'))) if (!tenere.has(f.replace(/\.jpg$/, ''))) rmSync(join(MEM, 'img', f))
  mkdirSync(join(MEM, 'cassetto'), { recursive: true })
  const tieni = new Set()
  for (const id of await pg.evaluate(() => window.__artista.memoria.cassetto())) {
    const j = await pg.evaluate(id => window.__artista.memoria.prendi(id), id)
    if (j) { writeFileSync(join(MEM, 'cassetto', `${id}.json`), j); tieni.add(id) }
  }
  for (const f of readdirSync(join(MEM, 'cassetto'))) if (!tieni.has(f.replace(/\.json$/, ''))) rmSync(join(MEM, 'cassetto', f))
  dieta(m)
  writeFileSync(archZ, gzipSync(JSON.stringify({ state: m.state, works: m.works }), { level: 6 })); if (existsSync(arch)) rmSync(arch)
  log(`archivio salvato: ${(statSync(archZ).size / 1e6).toFixed(1)} MB compressi`)
  // i brani: solo delle ultime 12 sequenze
  if (existsSync(join(MEM, 'audio'))) {
    const tieni = new Set((await pg.evaluate(() => window.__artista.perIlSito())).sequenze.slice(0, 12).map(e => `${e.id}.mp3`))
    for (const f of readdirSync(join(MEM, 'audio'))) if (!tieni.has(f)) rmSync(join(MEM, 'audio', f))
  }
  // il sito
  const s = await pg.evaluate(() => window.__artista.perIlSito())
  try { rmSync(join(MEM, 'appunti.html'), { force: true }) } catch {}
  try { scriviBlog(MEM, s, tenere) } catch (e) { console.error('sito non scritto:', e) } // il sito non deve mai far perdere la memoria
  // i tessuti della città (i fondali tessuti oggi dai generatori): restano per sempre, come le miniature
  try { mkdirSync(join(MEM, 'tessuti'), { recursive: true }); for (const t of await pg.evaluate(() => window.__artista.tessutiNuovi?.() ?? [])) writeFileSync(join(MEM, 'tessuti', `${t.id}.jpg`), Buffer.from(t.url.split(',')[1], 'base64')) } catch (e) { log('tessuti non salvati:', e.message) }
  // i gesti per terra resi con gli strumenti veri: restano per sempre anche loro
  try { mkdirSync(join(MEM, 'gesti'), { recursive: true }); for (const t of await pg.evaluate(() => window.__artista.gestiNuovi?.() ?? [])) writeFileSync(join(MEM, 'gesti', `${t.id}.jpg`), Buffer.from(t.url.split(',')[1], 'base64')) } catch (e) { log('gesti non salvati:', e.message) }
  try { scriviCitta(MEM, await pg.evaluate(() => window.__artista.perLaCitta()), tenere, s) } catch (e) { console.error('città non scritta:', e) }
  // la regia della città: il redattore prova qualche variante dell'impaginazione, la fotografa dall'alto e la fa giudicare
  // agli stessi occhi delle tavole; tiene la migliore (regia.json, che entra in citta.json)
  try {
    const fR = join(MEM, 'regia.json'), R0 = existsSync(fR) ? JSON.parse(readFileSync(fR, 'utf8')) : { regia: {}, voto: null, storia: [] }
    const LIM = { maglia: [22, 40], scala: [1.8, 3.6], respiro: [0.8, 1.8], passo: [8, 13], storto: [0, 1.2], strade: [0.6, 1.6], gesti: [0.6, 2], pittura: [0.5, 1.4], alberi: [100, 1400] }
    const BASE = { maglia: 30, scala: 2.6, respiro: 1.15, passo: 9.5, storto: 0.7, strade: 1, gesti: 1, pittura: 1, alberi: 900, ...R0.regia }
    delete BASE.quartieri
    const muta = () => { const v = { ...BASE }, k = Object.keys(LIM).sort(() => Math.random() - 0.5).slice(0, 2); for (const x of k) { const [a, b] = LIM[x]; v[x] = +Math.min(b, Math.max(a, v[x] * (0.72 + Math.random() * 0.6))).toFixed(3) } return { v, cosa: k.join(' e ') } }
    const http = await import('node:http'), tipi = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.jpg': 'image/jpeg', '.png': 'image/png', '.css': 'text/css' }
    const sv = http.createServer((q, w) => { const f = join(MEM, decodeURIComponent(q.url.split('?')[0])); if (!existsSync(f) || statSync(f).isDirectory()) { w.writeHead(404); w.end(); return } w.writeHead(200, { 'content-type': tipi[f.slice(f.lastIndexOf('.'))] ?? 'application/octet-stream' }); w.end(readFileSync(f)) }).listen(PORT + 7)
    const foto = async regia => { const pc = await browser.newPage({ viewport: { width: 1200, height: 900 } }); try { await pc.goto(`http://127.0.0.1:${PORT + 7}/citta.html?vista=insieme&ora=11&regia=${encodeURIComponent(JSON.stringify(regia))}`); await pc.waitForFunction(() => window.__citta === true, null, { timeout: 300000 }); await pc.addStyleTag({ content: 'body>*:not(canvas){display:none!important}#etichette{display:none!important}' }); await pc.waitForTimeout(9000); return 'data:image/jpeg;base64,' + (await pc.screenshot({ type: 'jpeg', quality: 85 })).toString('base64') } finally { await pc.close() } }
    const nome = JSON.parse(readFileSync(join(MEM, 'citta.json'), 'utf8')).nome ?? 'città', voto = async regia => (await pg.evaluate(([u, n]) => window.__artista.giudicaCitta(u, n), [await foto(regia), nome]))
    const ora = await voto(BASE); let meglio = { v: BASE, g: ora, cosa: 'com\'era' }
    for (let i = 0; i < Number(process.env.REGIA_PROVE ?? 3); i++) { const m = muta(), g = await voto(m.v); log(`regia: provo ${m.cosa} → ${g.voto} (ora ${ora.voto})`); if (g.voto > meglio.g.voto + 0.004) meglio = { v: m.v, g, cosa: m.cosa } }
    sv.close()
    const R1 = { regia: meglio.v, voto: meglio.g.voto, parti: meglio.g.parti, storia: [...(R0.storia ?? []), { quando: new Date().toISOString(), voto: meglio.g.voto, cambiato: meglio.cosa }].slice(-60) }
    writeFileSync(fR, JSON.stringify(R1, null, 1)); log(`regia: ${meglio.cosa === 'com\'era' ? 'resta com\'era' : 'cambia ' + meglio.cosa} (voto ${meglio.g.voto})`)
  } catch (e) { log('regia saltata:', e.message) }
  try { const fR = join(MEM, 'regia.json'), fC = join(MEM, 'citta.json'); if (existsSync(fR) && existsSync(fC)) { const C = JSON.parse(readFileSync(fC, 'utf8')); C.regia = JSON.parse(readFileSync(fR, 'utf8')).regia; writeFileSync(fC, JSON.stringify(C)) } } catch (e) { log('regia non scritta:', e.message) }
  writeFileSync(join(MEM, '.nojekyll'), '')
  if (process.env.DOMINIO) writeFileSync(join(MEM, 'CNAME'), process.env.DOMINIO + '\n') // il suo indirizzo su artismi, se c'è
  // il token rinnovato, cifrato
  try {
    const conf = JSON.parse(readFileSync(join(homedir(), '.artista-osservatore', 'instagram.json'), 'utf8'))
    if (chiave && conf.token && conf.token !== segreto) writeFileSync(join(MEM, 'ig.enc'), cifra(conf.token))
  } catch {}
  log('memoria salvata')
  // l'esame: gli abitanti sono più o meno intelligenti dei giorni prima? (non ferma il giro)
  try { for (const r of execFileSync(process.execPath, [new URL('./esame.mjs', import.meta.url).pathname], { env: { ...process.env, MEMORIA: MEM }, encoding: 'utf8' }).trim().split('\n')) log(r) } catch (e) { log('esame non riuscito: ' + (e instanceof Error ? e.message.split('\n')[0] : e)) }
  await fine(0)
} catch (e) {
  console.error('giro fallito:', e)
  await fine(1)
}

