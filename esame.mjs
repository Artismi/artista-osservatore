// L'esame di Copibolo: dopo un giro, misura se gli abitanti sono più o meno intelligenti dei giorni prima.
// Legge lo stato salvato nella memoria (archivio.json.gz), conta, confronta con soglie fisse e con la media degli ultimi giorni.
// Le soglie sono scritte qui una volta sola e non si abbassano mai. Uso: MEMORIA=<cartella> node esame.mjs
import { readFileSync, writeFileSync, existsSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import { join } from 'node:path'

const MEM = process.env.MEMORIA ?? 'memoria'
const S = JSON.parse(gunzipSync(readFileSync(join(MEM, 'archivio.json.gz'))).toString()).state
const V = S.citta?.vita
if (!V) { console.log('esame: nessuna vita in memoria'); process.exit(0) }
const g = V.giorno, K = V.commedia ?? { frammenti: [] }, B = V.biblioteca ?? {}

// le frasi del giorno: frammenti della commedia e turni delle conversazioni
const fr = (K.frammenti ?? []).filter(f => f.g > g - 3)
const frasi = [...fr.flatMap(f => f.righe.map(r => r.testo)), ...(V.conversazioni ?? []).filter(c => c.g > g - 3).flatMap(c => c.turni.map(t => t.testo))]

// errori che la grammatica non deve fare
const ERRORI = [
  [/\b(a|di|da|in|su) (il|lo|la|i|gli|le)\b/, 'preposizione non fusa'],
  [/\b(al|del|dal|nel|sul) (fame|solitudine|cucina|notte|mano|gente|città)\b/, 'articolo sbagliato'],
  [/\b\w+(uuto|guuto|aono|eono)\b/, 'verbo inventato'],
  [/\b(ha|hanno) (andat|venut|nat|mort|partit|arrivat|tornat|diventat|cadut|uscit|entrat)\w*/, 'ausiliare sbagliato'],
  [/\b(\w{4,}) \1\b/i, 'parola ripetuta'],
  [/«\s*»|\(\s*\)|\s[,.]/, 'punteggiatura vuota'],
  [/\b(il|lo|la) (due|tre|quattro|cinque|sei|sette|otto|nove|dieci|venti\w*|cento\w*|quasi|anche|nel\w*)\b/, 'articolo singolare davanti a un plurale'],
  [/«\w+:\w+»/, 'etichetta interna detta a voce'],
]
const sbagliate = frasi.map(t => ERRORI.find(([re]) => re.test(t))).filter(Boolean)
const mosse = {}; for (const f of fr) { const m = f.mossa.split(':').pop(); mosse[m] = (mosse[m] ?? 0) + 1 }
const totM = Object.values(mosse).reduce((a, b) => a + b, 0)

const misure = {
  frasi: frasi.length,
  sbagliate: frasi.length ? sbagliate.length / frasi.length : 0,
  varieta: Object.keys(mosse).length,
  mossaMax: totM ? Math.max(...Object.values(mosse)) / totM : 0,
  ragionamenti: fr.filter(f => /ragiona|analogia|regola|studio/.test(f.mossa)).length,
  analogie: fr.filter(f => f.mossa.startsWith('analogia')).length,
  studiConclusi: (B.studi ?? []).filter(s => s.stato === 'concluso' && s.nato > g - 3).length,
  colmate: (B.colmate ?? []).length,
  culti: (K.culti ?? []).length,
}
// soglie fisse: mai allentarle
const SOGLIE = { sbagliate: ['<=', 0.03], mossaMax: ['<=', 0.4], varieta: ['>=', 3], ragionamenti: ['>=', 3] }
const ok = (k) => { const [op, x] = SOGLIE[k]; return op === '<=' ? misure[k] <= x : misure[k] >= x }

// la storia: si confronta con la media degli ultimi cinque esami
const file = join(MEM, 'esame.json'), storia = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : []
const prima = storia.slice(-5), media = k => prima.length ? prima.reduce((a, e) => a + (e.misure[k] ?? 0), 0) / prima.length : undefined
const peggio = ['sbagliate', 'mossaMax'], meglio = ['ragionamenti', 'analogie', 'varieta']
const regressi = [...peggio.filter(k => media(k) !== undefined && misure[k] > media(k) * 1.5 + 0.01), ...meglio.filter(k => media(k) !== undefined && misure[k] < media(k) * 0.5)]

const esito = { g, quando: new Date().toISOString(), misure, soglie: Object.fromEntries(Object.keys(SOGLIE).map(k => [k, ok(k)])), regressi }
storia.push(esito); writeFileSync(file, JSON.stringify(storia.slice(-60)))
const pct = x => (x * 100).toFixed(1) + '%'
console.log(`esame del giorno ${g}: ${misure.frasi} frasi, ${pct(misure.sbagliate)} sbagliate; ${misure.varieta} mosse diverse, la più usata ${pct(misure.mossaMax)}; ${misure.ragionamenti} ragionamenti (${misure.analogie} analogie); ${misure.studiConclusi} studi conclusi; ${misure.culti} culti`)
for (const [k, v] of Object.entries(esito.soglie)) if (!v) console.log(`  sotto soglia: ${k} (${misure[k]}; soglia ${SOGLIE[k].join(' ')})`)
for (const k of regressi) console.log(`  peggiorato rispetto agli ultimi giorni: ${k}`)
const campione = frasi.filter(t => ERRORI.some(([re]) => re.test(t))).slice(0, 8)
for (const t of campione) console.log(`  · ${ERRORI.find(([re]) => re.test(t))[1]}: ${t.slice(0, 160)}`)
