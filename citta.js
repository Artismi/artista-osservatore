// La città interna come paesaggio: un diorama della conoscenza. Le colline sono dove le tavole si accumulano, il terreno
// coltivato (il giardino) avanza giorno dopo giorno come una muffa verso dove le tavole sono più fitte, le strade nascono
// tra le sale più legate come le reti di una muffa che collega il cibo. Le sale sono radure di tavole in piedi, disposte
// dal curatore che le abita. In piazza la tavola più amata, resa in rilievo. Niente modelli: solo le immagini e il codice che fa il suolo. Gli abitanti sono le figure di Porto Vecchio.
// Nessun edificio: le architetture sono metafore della crescita, non oggetti. Motore: il three di Porto Vecchio (globale).
// un cartello mentre la città si costruisce (sul telefono ci mette un po'), e il motivo se non ce la fa
const CARTELLO = (() => { const d = document.createElement('div'); d.style.cssText = 'position:fixed;inset:0;display:flex;align-items:center;justify-content:center;flex-direction:column;gap:10px;background:#06050a;color:#e8e2d6;font:13px/1.5 JetBrains Mono,monospace;letter-spacing:.08em;z-index:50;text-align:center;padding:24px;transition:opacity .6s'
  d.innerHTML = '<div style="font:500 18px Inter,sans-serif;letter-spacing:0">la città si sta costruendo</div><div class="passo" style="opacity:.6">i luoghi, le strade, le stanze, gli abitanti…</div>'; (document.body ? Promise.resolve() : new Promise(r => addEventListener('DOMContentLoaded', r))).then(() => document.body.appendChild(d))
  return { passo: t => { const q = d.querySelector('.passo'); if (q) q.textContent = t }, via: () => { d.style.opacity = 0; setTimeout(() => d.remove(), 700) }, errore: e => { d.querySelector('.passo').innerHTML = 'non ce l\'ha fatta: ' + String(e).replace(/[<>&]/g, '') + '<br><br>prova a riaprire la pagina (o dal computer)' } } })()
;(async function () {
  'use strict'
  CARTELLO.passo('scarico la memoria della città…')
  const D = await (await fetch('citta.json', { cache: 'no-store' })).json()
  // la regia: le poche manopole con cui il redattore impagina la città. Ogni giro prova qualche variante, la fotografa
  // dall'alto e la fa giudicare agli stessi occhi delle tavole; tiene la migliore (D.regia). ?regia={...} per provare.
  const REGIA = Object.assign({ fregi: 0, zen: 0, nomiVie: 0, sobrio: 0.3, quartieri: 0, maglia: 30, scala: 2.6, respiro: 1.15, passo: 9.5, storto: 0.7, strade: 1, gesti: 1, pittura: 1, alberi: 420 }, (({ quartieri, zen, sobrio, ...r }) => r)(D.regia ?? {}), (() => { try { return JSON.parse(new URLSearchParams(location.search).get('regia') ?? '{}') } catch { return {} } })())
  window.__regia = REGIA
  // la tavolozza della città: i colori dei suoli delle sale, mediati (il tono di fondo di tutto l'ambiente)
  const TONO_CITTA = (() => { const c = new THREE.Color(0, 0, 0); let n = 0; for (const q of D.quartieri ?? []) for (const h of q.sala?.suolo?.colori ?? []) { const k = new THREE.Color(h), hsl = {}; k.getHSL(hsl); if (hsl.l > 0.25 && hsl.l < 0.9) { c.add(k); n++ } } if (!n) return new THREE.Color(0.62, 0.66, 0.52); c.multiplyScalar(1 / n); return c.lerp(new THREE.Color(0.6, 0.68, 0.5), 0.5) })()
  if (D.vita?.popolo?.length) D.abitanti = [...D.abitanti, ...D.vita.popolo] // il popolo: tutti gli abitanti, non solo chi discute in piazza
  const esc = t => String(t ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]))
  const nomeDi = id => D.abitanti.find(a => a.id === id)?.nome ?? id
  const da = n => n.replace(/^il /, 'dal ').replace(/^lo /, 'dallo ').replace(/^la /, 'dalla ').replace(/^l'/, "dall'").replace(/^chi /, 'da chi ')
  let z0 = 917; const caso = () => { z0 = (z0 * 1664525 + 1013904223) >>> 0; return z0 / 4294967296 }
  const posDi = new Map(D.punti.map(p => [p.id, p]))
  const K = D.costruito ?? { costruzioni: [], nomiVie: {}, coltivato: [] }
  const costr = K.costruzioni ?? []
  // i territori respirano: ognuno sulla sua collina, con il prato attorno. I centri si scostano finché tra uno e l'altro
  // c'è aria; le tavole si raccolgono attorno al loro centro; tutto il resto (piazza, luoghi, case, sentieri) segue
  // lo spostamento dei territori vicini, come un tessuto che si allarga.
  {
    const Qs = D.quartieri ?? [], C0 = Qs.map(q => { const ps = D.punti.filter(p => p.q === q.id); const n = ps.length || 1; return { id: q.id, x: ps.length ? ps.reduce((s, p) => s + p.x, 0) / n : q.x, y: ps.length ? ps.reduce((s, p) => s + p.y, 0) / n : q.y, n, r: 12 + Math.sqrt(n) * 3.4 } })
    const P = C0.map(c => ({ ...c, x0: c.x, y0: c.y }))
    for (let it = 0; it < 240; it++) { for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) { const a = P[i], b = P[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1, m = a.r + b.r + 70; if (d < m) { const k = (m - d) / 2 / d * 0.6; a.x -= dx * k; a.y -= dy * k; b.x += dx * k; b.y += dy * k } }
      for (const c of P) { c.x += (c.x0 - c.x) * 0.01; c.y += (c.y0 - c.y) * 0.01 } }
    const del = new Map(P.map(c => [c.id, [c.x - c.x0, c.y - c.y0, c]]))
    const campoSp = (x, y) => { let sx = 0, sy = 0, sw = 1e-6; for (const c of P) { const w = Math.exp(-((x - c.x0) ** 2 + (y - c.y0) ** 2) / (2 * 90 * 90)) * (c.r + 10); sx += (c.x - c.x0) * w; sy += (c.y - c.y0) * w; sw += w } return [sx / sw, sy / sw] }
    const sposta = o => { if (!o || o.x == null) return; const [dx, dy] = campoSp(o.x, o.y); o.x += dx; o.y += dy }
    for (const p of D.punti) { const d = del.get(p.q); if (!d) { sposta(p); continue } const c = d[2]; p.x = c.x + (p.x - c.x0) * 0.6; p.y = c.y + (p.y - c.y0) * 0.6 }
    for (const q of Qs) { const d = del.get(q.id); if (d) { q.x += d[0]; q.y += d[1] } }
    sposta(D.piazza); for (const w of Object.values(D.costruito?.parole ?? {})) sposta(w)
    for (const c of D.costruito?.costruzioni ?? []) if (c.pos?.x != null) { const d = del.get(c.q); if (d) { c.pos.x += d[0]; c.pos.y += d[1] } else sposta(c.pos) }
    if (D.vita) { for (const l of D.vita.luoghi) { const d = l.q != null && l.tipo === 'sala' ? del.get(l.q) : null; if (d) { l.x += d[0]; l.y += d[1] } else sposta(l) } for (const t of D.vita.tracce) sposta(t)
      for (const v of Object.values(D.vita.ab)) for (const o of v.oggi ?? []) sposta(o) }
    D.__coltivatoSpostato = true
  }
  // il diorama comprende solo quello che gli abitanti hanno costruito o coltivato (più un margine): cresce con loro
  const G48 = 48, pts0 = [[D.piazza.x, D.piazza.y], ...D.punti.map(p => [p.x, p.y]), ...costr.filter(c => c.pos?.x != null).map(c => [c.pos.x, c.pos.y]), ...(K.coltivato ?? []).map(k => [((k % G48) + 0.5) / G48 * 1000, (Math.floor(k / G48) + 0.5) / G48 * 1000])]
  const bx0 = Math.min(...pts0.map(p => p[0])) - 70, bx1 = Math.max(...pts0.map(p => p[0])) + 70, by0 = Math.min(...pts0.map(p => p[1])) - 70, by1 = Math.max(...pts0.map(p => p[1])) + 70
  const cxT = (bx0 + bx1) / 2, cyT = (by0 + by1) / 2
  const S = 2.0, LX = (bx1 - bx0) * S, LZ = (by1 - by0) * S, LATO = Math.max(LX, LZ), X = x => (x - cxT) * S, Z = y => (y - cyT) * S

  // ── motore ────────────────────────────────────────────────────────────────────────────────────────────
  const cv = document.getElementById('mondo')
  const R = new THREE.WebGLRenderer({ canvas: cv, antialias: true })
  const SENZA = new URLSearchParams(location.search).get('senza') ?? '' // per le prove di peso
  const LIBERABILI = new Set() // tele già caricate sulla scheda grafica, che dopo la prima volta non servono più in memoria
  const LEGGERA = matchMedia('(pointer: coarse)').matches || innerWidth < 900 // sul telefono (e nel browser di Instagram) la città si alleggerisce
  // sul telefono i pannelli non coprono la città: l'elenco delle sale si apre col bottone, la redazione e l'aiuto si nascondono
  if (innerWidth < 760) { const st = document.createElement('style'); st.textContent = `#indice{display:none!important}body.indice #indice{display:block!important;position:fixed;inset:0;overflow:auto;z-index:20;background:rgba(6,5,10,.94);padding:70px 22px 30px}
    #redazione,#aiuto{display:none!important}header p,header .sotto{display:none}header h1{font-size:20px!important}#apri{right:12px!important;bottom:12px!important;font-size:10px!important;padding:8px 10px!important}
    #sale-bt{position:fixed;left:12px;bottom:12px;z-index:21;font:500 10px 'JetBrains Mono',monospace;letter-spacing:.16em;text-transform:uppercase;background:rgba(12,13,17,.75);color:#e8e6e1;border:1px solid rgba(232,226,214,.3);padding:8px 10px}`; document.head.appendChild(st)
    const bt = document.createElement('button'); bt.id = 'sale-bt'; bt.textContent = 'le sale'; bt.onclick = () => { document.body.classList.toggle('indice'); bt.textContent = document.body.classList.contains('indice') ? 'la città' : 'le sale' }; document.body.appendChild(bt)
    document.addEventListener('click', e => { if (e.target.closest?.('#indice button')) { document.body.classList.remove('indice'); bt.textContent = 'le sale' } }) }
  R.setPixelRatio(Math.min(LEGGERA ? 1.25 : 2, devicePixelRatio)); R.setSize(innerWidth, innerHeight); R.outputEncoding = THREE.sRGBEncoding
  R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.0; R.shadowMap.enabled = !LEGGERA; R.shadowMap.type = THREE.PCFSoftShadowMap
  const scena = new THREE.Scene(); scena.fog = null
  // la luce a fasce di Porto Vecchio (render.js [fumetto], ricetta minima): due gradini netti nella luce diretta, un po' di blu nell'ombra
  { const DNL = 'float dotNL = saturate( dot( geometry.normal, directLight.direction ) );', C = THREE.ShaderChunk
    if (C.lights_physical_pars_fragment.includes(DNL) && !C.lights_physical_pars_fragment.includes("float cw = .02")) C.lights_physical_pars_fragment = C.lights_physical_pars_fragment.replace(DNL, DNL + `{ float cw = .02; dotNL = .45*smoothstep(.03-cw,.03+cw,dotNL) + .55*smoothstep(.34-cw,.34+cw,dotNL); }`)
    if (!C.lights_fragment_end.includes('vec3(.10,.07,.20)')) C.lights_fragment_end += `\nreflectedLight.indirectDiffuse += diffuseColor.rgb*vec3(.10,.07,.20);` } // l'ombra violetta, mai nera
  // l'inquadratura assonometrica: una camera ortografica, a 45° sul piano e 35° dall'alto, come un disegno di progetto
  const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, -6000, 6000)
  const inquadra = () => { const a = innerWidth / innerHeight, h = O.dist / 2; cam.left = -h * a; cam.right = h * a; cam.top = h; cam.bottom = -h; cam.updateProjectionMatrix() }
  addEventListener('resize', () => { R.setSize(innerWidth, innerHeight); inquadra() })
  // la luce di Porto Vecchio (DIREZIONE_ARTISTICA §4): un momento per ora, l'ombra sempre colorata dal cielo, mai nera.
  // Il cielo dell'ora riempie le ombre (oltremare e lilla di giorno, magenta-viola la sera, blu profondo la notte).
  const emi = new THREE.HemisphereLight(0x9cc4f2, 0xad9c84, 0.5); scena.add(emi)
  const MOMENTI = [ // ora, sole, ×, cielo, ×, terra, nebbia, cielo alto, fascia
    [7, 0xffd9a2, 1.36, 0x9cc4f2, 0.50, 0xad9c84, 0xe2dfd8, 0x3a5fc8, 0xf2c6b8],
    [15, 0xffdca8, 1.38, 0x9ec6f2, 0.48, 0xb09c82, 0xe4e0d8, 0x2a4cb8, 0xe8d4c8],
    [19.5, 0xffb47a, 1.0, 0x9a88c8, 0.60, 0xa8826a, 0xd8a0ac, 0x1f2f7a, 0xff8fa8],
    [23, 0x9ab0e0, 0.34, 0x2a3360, 0.40, 0x2a2230, 0x141a2c, 0x0d1430, 0x3a2a5a],
    [31, 0xffd9a2, 1.36, 0x9cc4f2, 0.50, 0xad9c84, 0xe2dfd8, 0x3a5fc8, 0xf2c6b8]]
  const cA = new THREE.Color(), cB = new THREE.Color(), mix3 = (a, b, t, out) => out.copy(cA.set(a)).lerp(cB.set(b), t)
  const nebbia = new THREE.Color(), cieloAlto = new THREE.Color(), fascia = new THREE.Color()
  const cv0 = document.createElement('canvas'); cv0.width = 2; cv0.height = 256; const g0 = cv0.getContext('2d'), cieloTx = new THREE.CanvasTexture(cv0); cieloTx.encoding = THREE.sRGBEncoding
  let ultimaLuce = -1
  const PLASTICO = (new URLSearchParams(location.search).get('suolo') ?? ((new URLSearchParams(location.search).get('forma') ?? 'viva') === 'pagina' ? 'plastico' : 'prato')) === 'plastico' // il fondo come un plastico di cartoncino: il colore resta alle tavole e agli abitanti
  function luce(h) {
    const hh = h < 7 ? h + 24 : h; let i = 0; while (i < MOMENTI.length - 2 && hh > MOMENTI[i + 1][0]) i++
    const A = MOMENTI[i], B = MOMENTI[i + 1], t = Math.max(0, Math.min(1, (hh - A[0]) / (B[0] - A[0]))), e = t * t * (3 - 2 * t)
    mix3(A[1], B[1], e, sole.color); sole.intensity = A[2] + (B[2] - A[2]) * e
    mix3(A[3], B[3], e, emi.color); emi.intensity = A[4] + (B[4] - A[4]) * e; mix3(A[5], B[5], e, emi.groundColor)
    mix3(A[6], B[6], e, nebbia); mix3(A[7], B[7], e, cieloAlto); mix3(A[8], B[8], e, fascia)
    if (PLASTICO) { const P0 = new THREE.Color(0xe4ddd0), k = 0.2; nebbia.lerpColors(P0, nebbia, k); cieloAlto.lerpColors(P0, cieloAlto, k); fascia.lerpColors(P0, fascia, k); emi.color.lerp(new THREE.Color(0xfff6ea), 0.7); emi.groundColor.lerp(new THREE.Color(0xe8dccb), 0.7) }
    const an = (hh - 6) / 24 * Math.PI * 2; sole.position.set(-Math.cos(an) * 900, 300 + Math.max(0.15, Math.sin(an * 0.5 + 0.3)) * 1000, 500)
    if (Math.abs(hh - ultimaLuce) > 0.05) { ultimaLuce = hh; const gr = g0.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#' + cieloAlto.getHexString()); gr.addColorStop(0.62, '#' + cieloAlto.clone().lerp(fascia, 0.35).getHexString()); gr.addColorStop(0.82, '#' + fascia.getHexString()); gr.addColorStop(1, '#' + nebbia.getHexString()); g0.fillStyle = gr; g0.fillRect(0, 0, 2, 256); cieloTx.needsUpdate = true }
  }
  const sole = new THREE.DirectionalLight(0xfff0dc, 0.95); sole.position.set(-700, 1100, 500); sole.castShadow = true
  sole.shadow.mapSize.set(2048, 2048); Object.assign(sole.shadow.camera, { left: -700, right: 700, top: 700, bottom: -700, near: 10, far: 3000 }); sole.shadow.bias = -0.0006; scena.add(sole); scena.add(sole.target)

  // ── orbita: trascina per girare, destro (o maiuscolo) per spostarti, rotella per avvicinarti ───────────────
  const O = { t: new THREE.Vector3(0, 20, 0), yaw: Math.PI / 4, pitch: 0.615, dist: 560, v: { yaw: 0, pitch: 0, x: 0, z: 0 }, auto: false, distT: null, yawT: null }
  // il punto del suolo sotto il cursore, rispetto al centro della vista (per avvicinarsi proprio lì)
  const sottoCursore = (cx, cy) => { const k = O.dist / innerHeight, dx = cx - innerWidth / 2, dy = cy - innerHeight / 2, ds = [Math.cos(O.yaw), -Math.sin(O.yaw)], fw = [-Math.sin(O.yaw), -Math.cos(O.yaw)]; return [ds[0] * dx * k - fw[0] * dy * k / Math.sin(O.pitch), ds[1] * dx * k - fw[1] * dy * k / Math.sin(O.pitch)] }
  let tira = null, volo = null
  cv.addEventListener('pointerdown', e => { tira = { x: e.clientX, y: e.clientY, b: e.button, sh: e.shiftKey, mosso: 0 }; O.auto = false; volo = null; cv.setPointerCapture(e.pointerId) })
  cv.addEventListener('pointermove', e => {
    if (!tira) return; const dx = e.clientX - tira.x, dy = e.clientY - tira.y; tira.x = e.clientX; tira.y = e.clientY; tira.mosso += Math.abs(dx) + Math.abs(dy)
    // trascinare sposta il disegno (come una tavola sul tavolo); col destro o con maiuscolo si gira attorno
    if (tira.b === 2 || tira.sh) { O.v.yaw = -dx * 0.005 }
    else { const k = O.dist / innerHeight, ds = new THREE.Vector3(Math.cos(O.yaw), 0, -Math.sin(O.yaw)), fw = new THREE.Vector3(-Math.sin(O.yaw), 0, -Math.cos(O.yaw)), mx = -ds.x * dx * k + fw.x * dy * k / Math.sin(O.pitch), mz = -ds.z * dx * k + fw.z * dy * k / Math.sin(O.pitch); O.t.x += mx; O.t.z += mz; O.v.x = mx; O.v.z = mz } // con un poco di slancio al rilascio
  })
  cv.addEventListener('pointerup', () => { setTimeout(() => { tira = null }, 0) })
  cv.addEventListener('contextmenu', e => e.preventDefault())
  // i comandi a vista: ruotare di un quarto di giro, avvicinarsi, allontanarsi, tornare all'insieme (anche coi tasti Q E + -)
  { const pan = document.createElement('div'); pan.style.cssText = 'position:fixed;left:50%;transform:translateX(-50%);bottom:44px;display:flex;gap:6px;z-index:6'
    const bt = (t, tit, fn) => { const b = document.createElement('button'); b.textContent = t; b.title = tit; b.style.cssText = 'width:38px;height:38px;border:1px solid rgba(232,226,214,.35);background:rgba(12,13,16,.8);color:#e8e2d6;font:16px Inter,sans-serif;cursor:pointer'; b.onclick = e => { e.stopPropagation(); O.auto = false; volo = null; fn() }; pan.appendChild(b) }
    const gira = k => { O.yawT = (O.yawT ?? O.yaw) + k * Math.PI / 4 }, zoom = k => { O.distT = Math.min(4800, Math.max(40, (O.distT ?? O.dist) * k)) }
    bt('⟲', 'ruota a sinistra (Q)', () => gira(1)); bt('⟳', 'ruota a destra (E)', () => gira(-1)); bt('+', 'avvicina (+)', () => zoom(0.7)); bt('−', 'allontana (−)', () => zoom(1.4)); bt('◇', "torna all'insieme", () => vola(URB.pagina ? new THREE.Vector3(0, 0, 0) : PZ.clone(), URB.giro ?? 1700, URB.pagina ? 1.05 : 0.615, URB.pagina ? 0 : Math.PI / 4))
    document.body.appendChild(pan)
    addEventListener('keydown', e => { if (e.target.tagName === 'INPUT') return; if (e.key === 'q' || e.key === 'Q') gira(1); else if (e.key === 'e' || e.key === 'E') gira(-1); else if (e.key === '+' || e.key === '=') zoom(0.8); else if (e.key === '-') zoom(1.25) })
    let prima = null
    cv.addEventListener('touchmove', e => { if (e.touches.length !== 2) { prima = null; return } e.preventDefault(); const [a, b] = e.touches, d = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY), an = Math.atan2(b.clientY - a.clientY, b.clientX - a.clientX)
      if (prima) { O.dist = Math.min(4800, Math.max(40, O.dist * prima.d / d)); O.distT = null; O.yaw += (an - prima.an) } prima = { d, an } }, { passive: false })
    cv.addEventListener('touchend', () => { prima = null }) }
  // la rotella avvicina verso il punto sotto il cursore, con dolcezza; il doppio clic ci vola sopra
  cv.addEventListener('wheel', e => { e.preventDefault(); O.auto = false; volo = null; const prima = O.distT ?? O.dist, dopo = Math.min(4800, Math.max(40, prima * Math.exp(e.deltaY * 0.0014))), [ox, oz] = sottoCursore(e.clientX, e.clientY), f = 1 - dopo / prima
    O.t.x += ox * f; O.t.z += oz * f; O.distT = dopo }, { passive: false })
  cv.addEventListener('dblclick', e => { const [ox, oz] = sottoCursore(e.clientX, e.clientY); vola(new THREE.Vector3(O.t.x + ox, 20, O.t.z + oz), Math.max(120, O.dist * 0.45), O.pitch) })
  const metti = () => {
    O.yaw += O.v.yaw; O.v.yaw *= 0.85
    if (!tira && (Math.abs(O.v.x) + Math.abs(O.v.z)) > 0.01) { O.t.x += O.v.x; O.t.z += O.v.z; O.v.x *= 0.88; O.v.z *= 0.88 } else if (!tira) { O.v.x = O.v.z = 0 }
    if (O.distT != null) { O.dist += (O.distT - O.dist) * 0.2; if (Math.abs(O.distT - O.dist) < 0.5) { O.dist = O.distT; O.distT = null } }
    if (O.yawT != null) { O.yaw += (O.yawT - O.yaw) * 0.16; if (Math.abs(O.yawT - O.yaw) < 0.002) { O.yaw = O.yawT; O.yawT = null } }
    O.t.x = Math.max(-LX / 2 - 600, Math.min(LX / 2 + 600, O.t.x)); O.t.z = Math.max(-LZ / 2 - 600, Math.min(LZ / 2 + 600, O.t.z)); if (typeof occhio !== 'undefined') occhio.value.set(O.t.x, O.t.z, O.dist * Math.max(1, innerWidth / innerHeight) * 0.6); O.t.y = 20
    cam.position.set(O.t.x + 2000 * Math.cos(O.pitch) * Math.sin(O.yaw), O.t.y + 2000 * Math.sin(O.pitch), O.t.z + 2000 * Math.cos(O.pitch) * Math.cos(O.yaw)); cam.lookAt(O.t); inquadra()
  }

  // ── le aree come placche: ogni quartiere è un campo che si allarga dove stanno le sue tavole e sotto le parole che
  // gli appartengono, anche in parte. Ogni punto del suolo è dell'area col campo più forte; dove due campi si equivalgono
  // c'è il confine, e com'è lo decidono i due curatori (si fondono, si separano con la carta, si scontrano). ──────────
  const QS = D.quartieri, NQ = QS.length, qIdx = new Map(QS.map((q, i) => [q.id, i]))
  // le parole: i concetti dei quartieri. Una parola appartiene alle aree in proporzione a quante tavole di ciascuna la nominano.
  const parole = new Map()
  for (const q of QS) for (const w of q.concetti ?? []) if (!parole.has(w)) parole.set(w, { w, da: q.id, dist: new Float32Array(NQ), tot: 0 })
  const radiceP = w => w.toLowerCase().slice(0, Math.max(4, w.length - 2))
  { const rad = [...parole.values()].map(p => [p, radiceP(p.w)]); for (const p of D.punti) { const t = (p.t ?? '').toLowerCase(), k = qIdx.get(p.q); if (k == null) continue; for (const [P, r] of rad) if (t.includes(r)) { P.dist[k]++; P.tot++ } } }
  const centroQ = QS.map(q => { const ps = D.punti.filter(p => p.q === q.id); return ps.length ? [ps.reduce((s, p) => s + p.x, 0) / ps.length, ps.reduce((s, p) => s + p.y, 0) / ps.length] : [q.x, q.y] })
  for (const P of parole.values()) {
    if (!P.tot) { P.dist[qIdx.get(P.da)] = 1; P.tot = 1 }
    let x = 0, y = 0, H = 0, n = 0; for (let k = 0; k < NQ; k++) { const s = P.dist[k] / P.tot; if (!s) continue; x += s * centroQ[k][0]; y += s * centroQ[k][1]; H -= s * Math.log(s); n++ }
    P.x = x; P.y = y; P.generale = NQ > 1 ? H / Math.log(NQ) : 0 // quanto la parola lega aree diverse: 0 = di una sola, 1 = di tutte
  }
  const pmax = Math.max(1, ...[...parole.values()].map(p => p.tot))
  // il campo di ogni area su una griglia sopra il territorio
  const PAD = 120, GX0 = -LX / 2 - PAD, GZ0 = -LZ / 2 - PAD, GLX = LX + 2 * PAD, GLZ = LZ + 2 * PAD, GN = 192
  const campo = QS.map(() => new Float32Array(GN * GN)), cella = x => x * GN
  const spruzza = (F, wx, wz, amp, sig) => { const ci = (wx - GX0) / GLX * GN, cj = (wz - GZ0) / GLZ * GN, R = Math.ceil(3 * sig / GLX * GN), s2 = 2 * (sig / GLX * GN) ** 2; for (let j = Math.max(0, Math.floor(cj - R)); j <= Math.min(GN - 1, Math.ceil(cj + R)); j++) for (let i = Math.max(0, Math.floor(ci - R)); i <= Math.min(GN - 1, Math.ceil(ci + R)); i++) F[j * GN + i] += amp * Math.exp(-((i - ci) ** 2 + (j - cj) ** 2) / s2) }
  for (const p of D.punti) { const k = qIdx.get(p.q); if (k != null) spruzza(campo[k], X(p.x), Z(p.y), 0.4 + (p.i ?? 0.5), 42) }
  // un'area si allunga sotto le parole che le appartengono anche se stanno altrove (lingue, penisole, isole)
  const pesoP = QS.map((_, k) => D.punti.filter(p => qIdx.get(p.q) === k).length)
  for (const P of parole.values()) for (let k = 0; k < NQ; k++) { const s = P.dist[k] / P.tot; if (s > 0.12) spruzza(campo[k], X(P.x), Z(P.y), s * pesoP[k] * 0.06 * (P.tot / pmax + 0.3), 55) }
  // i legami tra le aree (i fili che le attraversano) e l'accordo sui confini tra i loro curatori
  const legameQ = new Float32Array(NQ * NQ); for (const [a, b, w] of D.fili ?? []) { const ka = qIdx.get(D.punti[a]?.q), kb = qIdx.get(D.punti[b]?.q); if (ka == null || kb == null || ka === kb) continue; legameQ[ka * NQ + kb] += w; legameQ[kb * NQ + ka] += w }
  const lmax = Math.max(1e-6, ...legameQ), carDi = id => D.abitanti.find(a => a.id === id)?.carattere ?? {}
  const accordo = (a, b) => { const l = legameQ[a * NQ + b] / lmax, A = carDi(QS[a].sala?.curatore), B = carDi(QS[b].sala?.curatore); if (l > 0.5) return 0; return 1 } // 0 si fondono, 1 carta, 2 contrasto
  const tot = new Float32Array(GN * GN), maschere = QS.map(() => new Uint8Array(GN * GN))
  let fmax = 0; for (let c = 0; c < GN * GN; c++) { let s = 0; for (let k = 0; k < NQ; k++) s += campo[k][c]; tot[c] = s; fmax = Math.max(fmax, s) }
  const liscio = (a, b, t) => { t = Math.min(1, Math.max(0, (t - a) / (b - a))); return t * t * (3 - 2 * t) }
  const accordi = new Map()
  for (let c = 0; c < GN * GN; c++) {
    let b = -1, s = -1, fb = 0, fs = 0; for (let k = 0; k < NQ; k++) { const f = campo[k][c]; if (f > fb) { s = b; fs = fb; b = k; fb = f } else if (f > fs) { s = k; fs = f } }
    if (b < 0) continue
    const presenza = liscio(0.04, 0.16, fb / (fmax || 1)), m = (fb - fs) / (fb + fs + 1e-9), kk = s < 0 ? 1 : (accordi.get(b * NQ + s) ?? (accordi.set(b * NQ + s, accordo(b, s)), accordi.get(b * NQ + s)))
    let wb = 1, ws = 0
    if (s >= 0) { if (kk === 0) { wb = 0.5 + 0.5 * liscio(0, 0.35, m); ws = 1 - wb } else if (kk === 1) wb = liscio(0.0, 0.45, m); else wb = m > 0.015 ? 1 : 0 }
    maschere[b][c] = Math.round(255 * wb * presenza); if (s >= 0 && ws) maschere[s][c] = Math.round(255 * ws * presenza)
  }
  // il rilievo: dolce, più alto dove il sapere si accumula
  // la geologia di stateyour sotto la città: altezze, mari (dove la crosta non emerge), crinali (dove le placche spingono)
  const GEO = K.geologia, GL = GEO?.lato ?? 0
  const geoA = (x, z) => { if (!GL) return 0; const u = Math.min(GL - 1, Math.max(0, Math.floor((x / S + cxT) / 1000 * GL))), v = Math.min(GL - 1, Math.max(0, Math.floor((z / S + cyT) / 1000 * GL))); return GEO.alt[v * GL + u] }
  // oltre la città il mondo curva e scende nel buio, come un orizzonte vicino
  const RAGGIO = Math.max(LX, LZ) * 0.62
  function altezza(x, z) { return 0 } // la città sta in piano: un pavimento nero, le strade, i lotti (le colline restano nei conti del cantiere)
  function geoLiscia(x, z) { if (!GL) return 0; let s = 0; for (const [dx, dz] of [[0, 0], [12, 0], [-12, 0], [0, 12], [0, -12]]) s += geoA(x + dx, z + dz); return Math.max(-6, Math.min(10, s / 5 / 8000 * 14)) }
  function altezzaBase(x, z) {
    const u = (x - GX0) / GLX * (GN - 1), v = (z - GZ0) / GLZ * (GN - 1)
    if (u < 0 || v < 0 || u > GN - 1 || v > GN - 1) return 2 + Math.sin(x * 0.01) * Math.cos(z * 0.012) * 1.5
    const i = Math.min(GN - 2, Math.floor(u)), j = Math.min(GN - 2, Math.floor(v)), fu = u - i, fv = v - j, a = (ii, jj) => tot[jj * GN + ii]
    const d = (a(i, j) * (1 - fu) + a(i + 1, j) * fu) * (1 - fv) + (a(i, j + 1) * (1 - fu) + a(i + 1, j + 1) * fu) * fv
    return 2 + Math.pow(d / (fmax || 1), 0.6) * 26
  }
  const nodoXY = id => { if (id === 'piazza') return [D.piazza.x, D.piazza.y]; const c = costr.find(x => x.id === id); return c?.pos?.x != null ? [c.pos.x, c.pos.y] : null }
  const strade = costr.filter(c => c.tipo === 'strada').map(c => ({ c, a: nodoXY(c.a), b: nodoXY(c.b) })).filter(s => s.a && s.b)
  const curvaStrada = s => { const [ax, ay] = s.a, [bx, by] = s.b, mx = (ax + bx) / 2 + (ay - by) * 0.12, my = (ay + by) / 2 + (bx - ax) * 0.12; const pts = []; for (let k = 0; k <= 40; k++) { const t = k / 40, x = (1 - t) ** 2 * ax + 2 * (1 - t) * t * mx + t * t * bx, y = (1 - t) ** 2 * ay + 2 * (1 - t) * t * my + t * t * by; pts.push([x, y]) } return pts }
  // una toppa di suolo che segue il rilievo (per i fondi e per l'inchiostro)
  const toppa = (x0, z0, lx, lz, su, n = 160) => { const g = new THREE.PlaneGeometry(lx, lz, n, n); g.rotateX(-Math.PI / 2); g.translate(x0 + lx / 2, 0, z0 + lz / 2); const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, altezza(p.getX(i), p.getZ(i)) + su); return g }
  {
    // la carta: il suolo infinito, chiaro, che sfuma attorno allo sguardo
    const AMPIO = LATO + 2400, geo = new THREE.PlaneGeometry(AMPIO, AMPIO, 360, 360); geo.rotateX(-Math.PI / 2)
    const pos = geo.attributes.position; for (let i = 0; i < pos.count; i++) pos.setY(i, altezza(pos.getX(i), pos.getZ(i))); geo.computeVertexNormals()
    const mat = new THREE.MeshStandardMaterial({ color: 0x2f8a22, roughness: 0.92, metalness: 0 })
    var occhio = { value: new THREE.Vector3() }
    var geoTex = null
    { const cv = document.createElement('canvas'), N = Math.max(1, GL); cv.width = cv.height = N; const g = cv.getContext('2d'), im = g.createImageData(N, N)
      if (GL) for (let i = 0; i < N * N; i++) { im.data[i * 4] = GEO.cont[i] ? 0 : 255; im.data[i * 4 + 1] = Math.min(255, GEO.spinta[i] * 2.55); im.data[i * 4 + 2] = Math.min(255, GEO.fosse[i] * 2.55); im.data[i * 4 + 3] = 255 }
      g.putImageData(im, 0, 0); geoTex = new THREE.CanvasTexture(cv); geoTex.magFilter = THREE.LinearFilter }
    mat.onBeforeCompile = sh => {
      sh.uniforms.occhio = occhio; sh.uniforms.geo = { value: geoTex }; sh.uniforms.nebbia = { value: nebbia }
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vMondo;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvMondo = (modelMatrix*vec4(position,1.)).xyz;')
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vMondo; uniform vec3 occhio; uniform sampler2D geo; uniform vec3 nebbia;
        // il prato di Porto Vecchio (render.js, prato9): fili, ciuffi, fughe fredde, punte calde, chiazze secche
        float ph9(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
        float pn9(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3. - 2.*f); return mix(mix(ph9(i), ph9(i + vec2(1., 0.)), f.x), mix(ph9(i + vec2(0., 1.)), ph9(i + 1.), f.x), f.y); }
        vec3 prato9(vec3 base, vec2 p){
          vec2 fw = fwidth(p); float mpp = max(fw.x, fw.y);
          float aa = 1. - smoothstep(.025, .07, mpp), aa2 = 1. - smoothstep(.04, .12, mpp);
          float cl = pn9(p * 1.9) * .6 + pn9(p * 4.6 + 3.) * .4, zo = pn9(p * .21 + 11.), dryN = pn9(p * .55 + 31.);
          vec2 a = mat2(.96, .28, -.28, .96) * p, b = mat2(.93, -.37, .37, .93) * p;
          float s1 = pn9(a * vec2(19., 4.2)), s2 = pn9(b * vec2(29., 6.) + 5.), s3 = pn9(p * vec2(9., 2.4) + 17.);
          float bl = smoothstep(.55, .9, max(s1, s2 * .97)), gap = smoothstep(.32, .06, min(s1, s2));
          float tuft = smoothstep(.6, .85, s3) * smoothstep(.45, .7, cl);
          float k = .86 + (cl - .5) * .42 + (zo - .5) * .3;
          vec3 c = base * (k + (bl * .5 - gap * .38) * aa + tuft * .22 * aa2);
          c = mix(c, c * vec3(1.1, 1.07, .78), clamp(bl * aa * .55 + tuft * aa2 * .3, 0., 1.));
          c = mix(c, c * vec3(.8, .94, 1.12), gap * aa * .6);
          float dry = smoothstep(.7, .88, dryN) * (1. - tuft);
          c = mix(c, vec3(dot(c, vec3(.3, .59, .11))) * vec3(1.2, 1.15, .8), dry * .25);
          return c; }
        float fbm9(vec2 p){ return pn9(p) * .55 + pn9(p * 2.1 + 7.) * .28 + pn9(p * 4.3 + 13.) * .17; }`).replace('#include <color_fragment>', `#include <color_fragment>
        vec2 gu = vec2((vMondo.x/${S.toFixed(3)}+${cxT.toFixed(2)})/1000., (vMondo.z/${S.toFixed(3)}+${cyT.toFixed(2)})/1000.); vec3 g = texture2D(geo, gu).rgb * step(0., gu.x)*step(gu.x,1.)*step(0.,gu.y)*step(gu.y,1.);
        vec2 pm = vMondo.xz * .45;
        // il verde pastello, morbido: verde foglia con riflessi rosati e giallini che scorrono a macchie larghe
        float m1 = fbm9(vMondo.xz * .010), m2 = fbm9(vMondo.xz * .023 + 9.), m3 = fbm9(vMondo.xz * .006 + 21.);
        vec3 verde = mix(vec3(.30,.62,.30), vec3(.52,.78,.36), smoothstep(1., 22., vMondo.y));
        verde = mix(verde, vec3(.72,.80,.42), smoothstep(.52, .78, m1) * .55);   // riflessi giallini
        verde = mix(verde, vec3(.78,.62,.62), smoothstep(.55, .82, m2) * .35);   // riflessi rosati
        verde = mix(verde, vec3(.22,.56,.40), smoothstep(.6, .85, m3) * .4);     // verde foglia più fresco
        verde = pow(verde, vec3(2.2));                                           // i colori sono pensati in sRGB
        vec3 prato = mix(prato9(verde, pm), verde, .35);                         // la grana del prato, ma ammorbidita
        // la terra rosa come sabbia al tramonto: chiazze morbide che escono da sotto il prato, con l'orlo sfumato
        float n = fbm9(vMondo.xz * .009 + 3.) + (g.r - .5) * .12, orlo = (pn9(pm * 2.) - .5) * .05;
        float terra = smoothstep(.66, .80, n + orlo) * (1. - smoothstep(14., 26., vMondo.y));
        vec3 rosa = mix(vec3(.93,.66,.62), vec3(.98,.78,.66), pn9(vMondo.xz * .03)) * (.94 + .08 * pn9(pm * 5.)); rosa = pow(rosa, vec3(2.2));
        diffuseColor.rgb = mix(prato, rosa, terra);`)
        .replace('#include <fog_fragment>', `#include <fog_fragment>
        float lontano = length(vMondo.xz); gl_FragColor.rgb *= 1. - smoothstep(${(Math.max(LX, LZ) * 0.5).toFixed(1)}, ${(Math.max(LX, LZ) * 0.95).toFixed(1)}, lontano); gl_FragColor.rgb = mix(gl_FragColor.rgb, vec3(.004,.005,.006), smoothstep(occhio.z * 1.4, occhio.z * 2.6, length(vMondo.xz - occhio.xy)));`)
    }
    const terra = new THREE.Mesh(geo, mat); terra.receiveShadow = true; terra.visible = false; scena.add(terra) // il prato è messo da parte: restano i luoghi, sospesi
    scena.background = new THREE.Color(0x030405) // attorno, il buio: la città è un'isola di luce
  }
  // i fondi delle aree: lo shader che il curatore ha composto (o raccolto), steso dentro il lotto dell'area
  const fondiVivi = []
  {
    const prova = (() => { const gl = (window.__glProva ??= document.createElement('canvas').getContext('webgl')); return src => { if (!gl) return true; const s = gl.createShader(gl.FRAGMENT_SHADER); gl.shaderSource(s, src); gl.compileShader(s); const ok = gl.getShaderParameter(s, gl.COMPILE_STATUS); gl.deleteShader(s); return ok } })()
    QS.forEach((q, k) => {
      const F = q.sala?.suolo; if (!F?.codice) return
      let corpo = F.codice.replace(/#version[^\n]*\n/g, '').replace(/\bgl_FragCoord\b/g, 'vec4(vU*u_resolution,0.,1.)').replace(/void\s+main\s*\(\s*\)/, 'void fondo_main()')
      if (/mainImage\s*\(/.test(corpo)) corpo = corpo.replace(/void\s+fondo_main\s*\(\s*\)/, 'void fondo_main_x()') + '\nvoid fondo_main(){ vec4 c=vec4(0.); mainImage(c, vU*u_resolution); gl_FragColor=vec4(c.rgb,1.); }'
      const testa = `precision highp float;\nuniform float u_time; uniform vec2 u_resolution; uniform float u_seed; uniform sampler2D maschera; varying vec2 vU; varying vec2 vM;\n${/mainImage/.test(corpo) ? '#define iTime u_time\n#define iResolution vec3(u_resolution,1.)\n' : ''}`
      const frag = testa + corpo + '\nvoid main(){ fondo_main(); gl_FragColor.a = texture2D(maschera, vM).r * .62; }'
      if (!prova(frag)) return
      // la toppa copre solo dove la maschera dell'area c'è
      let i0 = GN, i1 = 0, j0 = GN, j1 = 0; const M = maschere[k]; for (let j = 0; j < GN; j++) for (let i = 0; i < GN; i++) if (M[j * GN + i] > 8) { i0 = Math.min(i0, i); i1 = Math.max(i1, i); j0 = Math.min(j0, j); j1 = Math.max(j1, j) }
      if (i1 < i0) return
      const x0 = GX0 + i0 / GN * GLX, z0 = GZ0 + j0 / GN * GLZ, lx = (i1 - i0 + 1) / GN * GLX, lz = (j1 - j0 + 1) / GN * GLZ
      const tm = new THREE.DataTexture(M, GN, GN, THREE.RedFormat, THREE.UnsignedByteType); tm.magFilter = tm.minFilter = THREE.LinearFilter; tm.needsUpdate = true
      const mat = new THREE.ShaderMaterial({ uniforms: { u_time: { value: 0 }, u_resolution: { value: new THREE.Vector2(lx * 2, lz * 2) }, u_seed: { value: k * 7.13 }, maschera: { value: tm } }, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1 - k * 0.01, polygonOffsetUnits: -2,
        vertexShader: `varying vec2 vU; varying vec2 vM; void main(){ vec4 w = modelMatrix*vec4(position,1.); vU = vec2((w.x-(${x0.toFixed(2)}))/${lx.toFixed(2)}, 1.-(w.z-(${z0.toFixed(2)}))/${lz.toFixed(2)}); vM = vec2((w.x-(${GX0.toFixed(2)}))/${GLX.toFixed(2)}, (w.z-(${GZ0.toFixed(2)}))/${GLZ.toFixed(2)}); gl_Position = projectionMatrix*viewMatrix*w; }`,
        fragmentShader: frag.replace(/^precision highp float;\n/, '') })
      const m = new THREE.Mesh(toppa(x0, z0, lx, lz, 0.25, Math.min(160, Math.max(24, Math.round(Math.max(lx, lz) / 6)))), mat); m.renderOrder = 1; m.visible = false; scena.add(m)
      fondiVivi.push(mat)
    })
  }
  var reteMat = null, cartMat = []

  const PZ = new THREE.Vector3(X(D.piazza.x), 0, Z(D.piazza.y)); PZ.y = altezza(PZ.x, PZ.z)
  CARTELLO.passo('traccio le strade dalle parole…'); await new Promise(r => setTimeout(r, 30))
  // ── le stanze di ogni luogo, composte da Porto Vecchio (interiors.js): servono già all'urbanista, per sapere quanto è grande
  // ogni lotto (fronte sulla strada e profondità), e poi all'arredatore. Una volta sola per luogo. ───────────────────────────
  const USI_P = { mensa: ['trattoria', ['sala_trattoria', 'cucina_trattoria']], biblioteca: ['biblioteca', ['lettura', 'scaffali', 'archivio']], bottega: ['tipografia', ['tipografia', 'ufficio']], officina: ['officina', ['officina']],
    osservatorio: ['cinema', ['sala_cinema']], archivio: ['biblioteca', ['scaffali', 'archivio']], assemblea: ['cultura', ['salone_cultura']], guardaroba: ['sartoria', ['sartoria', 'prova']], piazza: ['bar', ['sala_bar']], casa: ['casa', [], [/^camera/, /stanza_fam/, /cameretta/, /stanza_ospiti|salotto|soggiorno/, /cucina/]], confine: ['bottega', ['bottega', 'retro']] }
  const hashN0 = s => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7), STANZE_C = new Map()
  const stanzaDi = l => { if (STANZE_C.has(l.id)) return STANZE_C.get(l.id); let out = null; const u = USI_P[l.tipo === 'piazza' && l.id === 'piazza' ? 'piazza' : l.tipo], PVI = window.Interior
    if (u && PVI) try { const h = hashN0(l.id), bx = (h % 97) * 6, by = ((h >> 7) % 89) * 6, bid = 'citta:' + l.id, Lb = PVI.layout({ id: bid, i: bid, use: u[0], x: bx, y: by, w: 4, h: 4, fl: 1, door: [bx + 2, by + 4] }), f = Lb?.floors?.[0]
      if (f) { let idx = f.rooms.map((r, i) => u[1].includes(r.name) ? i : -1).filter(i => i >= 0); if (!idx.length && u[2]) for (const re of u[2]) { const i = f.rooms.findIndex(r => re.test(r.name)); if (i >= 0) { idx = [i]; break } }
        const rs = idx.map(i => f.rooms[i]); if (rs.length) { const x0 = Math.min(...rs.map(r => r.x)), x1 = Math.max(...rs.map(r => r.x + r.w)), y0 = Math.min(...rs.map(r => r.y)), y1 = Math.max(...rs.map(r => r.y + r.h))
          out = { f, idx, rs, x0, x1, y0, y1, cx: (x0 + x1) / 2, cy: (y0 + y1) / 2, W: (x1 - x0) * 4.5, H: (y1 - y0) * 4.5, fondo: /casa/.test(u[0]) ? 'assi' : 'cemento' } } } } catch (e) { console.warn('[interni]', l.id, e) }
    STANZE_C.set(l.id, out); return out }
  // ── l'urbanistica: la città è fatta di isolati su una griglia. Ogni luogo ha il suo lotto (la piazza e le sale un isolato
  // doppio, le case mezzo lotto, due per isolato); le strade corrono tra i lotti e nascono dove gli abitanti passano davvero:
  // ogni loro andare (le vie della vita) cerca il percorso più breve, preferendo le strade che ci sono già. Così le vie battute
  // diventano corsi larghi, le altre restano vie e sentieri. Lo costruiscono loro, giorno dopo giorno. ───────────────────────────
  const CELLA = 100, URB = { lotti: new Map(), lati: new Map(), strade: [], percorsi: new Map(), forma: 'griglia' }
  const FORMA_C = new URLSearchParams(location.search).get('forma') ?? 'viva' // una città sola (griglia e muffa restano per le prove)
  function cittaGriglia() {
    const VIu = D.vita, occ = new Map(), k2 = (i, j) => i + ',' + j, mezze = []
    const libero = (i, j, w, h) => { for (let a = 0; a < w; a++) for (let b = 0; b < h; b++) if (occ.has(k2(i + a, j + b))) return false; return true }
    const prendi = (id, x, z, w, h, tipo) => {
      const i0 = Math.round(x / CELLA - (w - 1) / 2), j0 = Math.round(z / CELLA - (h - 1) / 2)
      for (let r = 0; r < 60; r++) {
        const cand = []; for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) if (Math.max(Math.abs(a), Math.abs(b)) === r) cand.push([i0 + a, j0 + b])
        const cx = (i, j) => Math.hypot((i + (w - 1) / 2) * CELLA - x, (j + (h - 1) / 2) * CELLA - z); cand.sort((p, q) => cx(...p) - cx(...q))
        for (const [i, j] of cand) if (libero(i, j, w, h)) { for (let a = 0; a < w; a++) for (let b = 0; b < h; b++) occ.set(k2(i + a, j + b), id)
          const L = { id, tipo, i, j, w, h, x: (i + (w - 1) / 2) * CELLA, z: (j + (h - 1) / 2) * CELLA, lx: w * CELLA, lz: h * CELLA }; URB.lotti.set(id, L); return L }
      } }
    // la casa: mezzo isolato; si cerca prima un isolato di case con la metà libera lì vicino
    const prendiCasa = (id, x, z) => {
      const m = mezze.filter(q => !q.piena).sort((p, q) => Math.hypot(p.x - x, p.z - z) - Math.hypot(q.x - x, q.z - z))[0]
      if (m && Math.hypot(m.x - x, m.z - z) < CELLA * 1.6) { m.piena = true; const L = { id, tipo: 'casa', i: m.L.i, j: m.L.j, w: 1, h: 1, x: m.L.x + CELLA / 4, z: m.L.z, lx: CELLA / 2, lz: CELLA, mezza: 1 }; URB.lotti.set(id, L); return L }
      const L0 = prendi(id, x, z, 1, 1, 'casa'); const L = Object.assign(L0, { x: L0.x - CELLA / 4, lx: CELLA / 2, mezza: -1 }); mezze.push({ L: L0, x: L0.x + CELLA / 2, z: L0.z, piena: false }); return L }
    const WP = l => [X(l.x), Z(l.y)]
    const luoghi = VIu?.luoghi ?? [], per = t => luoghi.filter(l => l.tipo === t)
    prendi('piazza', PZ.x, PZ.z, 2, 2, 'piazza')
    const caps = costr.filter(c => c.tipo === 'capsula' && c.pos?.x != null).sort((a, b) => (quartN(b) - quartN(a)))
    function quartN(c) { return D.quartieri.find(q => q.id === c.q)?.n ?? 0 }
    for (const c of caps) { const L = prendi('capsula:' + c.id, X(c.pos.x), Z(c.pos.y), 2, 2, 'sala'); URB.lotti.set('sala:' + c.q, L) }
    for (const l of luoghi) if (['mensa', 'biblioteca', 'bottega', 'officina', 'osservatorio', 'archivio', 'assemblea', 'guardaroba', 'fontana', 'giardino'].includes(l.tipo)) prendi(l.id, ...WP(l), 1, 1, l.tipo)
    for (const l of per('sala')) if (!URB.lotti.has(l.id)) prendi(l.id, ...WP(l), 2, 2, 'sala')
    for (const l of per('confine')) prendi(l.id, ...WP(l), 1, 1, 'confine')
    for (const l of per('piazza')) if (l.id !== 'piazza') prendi(l.id, ...WP(l), 1, 1, 'piazzetta')
    for (const l of per('casa')) prendiCasa(l.id, ...WP(l))
    // le parole sono gli incroci: ogni concetto del database vettoriale prende l'angolo d'isolato più vicino al suo punto
    // (i più pesanti scelgono per primi). Le loro relazioni diventano i corsi: la città prende forma da lì.
    const KPu = D.costruito?.parole ?? {}, PW = Object.entries(KPu).map(([w, q]) => ({ w, x: X(q.x), z: Z(q.y), q, peso: (q.vett ?? []).reduce((a, b) => a + b, 0) })).sort((a, b) => b.peso - a.peso)
    URB.parole = new Map(); URB.relazioni = []
    { const presi = new Set(); for (const L of new Set(URB.lotti.values())) if (L.w === 2 && L.tipo !== 'piazza') presi.add(k2(L.i + 1, L.j + 1))
      for (const P of PW) { const a0 = Math.round(P.x / CELLA + 0.5), b0 = Math.round(P.z / CELLA + 0.5); let ok = null
        for (let r = 0; r < 12 && !ok; r++) for (let a = -r; a <= r && !ok; a++) for (let b = -r; b <= r && !ok; b++) if (Math.max(Math.abs(a), Math.abs(b)) === r && !presi.has(k2(a0 + a, b0 + b))) ok = [a0 + a, b0 + b]
        if (!ok) continue; presi.add(k2(...ok)); P.a = ok[0]; P.b = ok[1]; URB.parole.set(P.w, P) } }
    // la rete: i nodi sono gli angoli degli isolati, i lati i tratti di strada tra due angoli
    let i0 = 1e9, i1 = -1e9, j0 = 1e9, j1 = -1e9; for (const L of URB.lotti.values()) { i0 = Math.min(i0, L.i); j0 = Math.min(j0, L.j); i1 = Math.max(i1, L.i + L.w); j1 = Math.max(j1, L.j + L.h) }
    for (const P of URB.parole.values()) { i0 = Math.min(i0, P.a); j0 = Math.min(j0, P.b); i1 = Math.max(i1, P.a); j1 = Math.max(j1, P.b) }
    i0 -= 1; j0 -= 1; i1 += 1; j1 += 1
    const NX = i1 - i0 + 1, NZ = j1 - j0 + 1, nodo = (a, b) => (b - j0) * NX + (a - i0), nodoXZ = n => [((n % NX) + i0 - 0.5) * CELLA, (Math.floor(n / NX) + j0 - 0.5) * CELLA]
    URB.nodoXZ = nodoXZ
    const latoK = (n, m) => n < m ? n + '-' + m : m + '-' + n
    // dentro una sala (isolato doppio) non si passa; dentro la piazza sì, è tutta lastricata
    const chiusi = new Set(), piazzaL = URB.lotti.get('piazza')
    for (const L of new Set(URB.lotti.values())) if (L.w === 2 && L.tipo !== 'piazza') { const c = nodo(L.i + 1, L.j + 1); for (const n of [nodo(L.i + 1, L.j), nodo(L.i, L.j + 1), nodo(L.i + 2, L.j + 1), nodo(L.i + 1, L.j + 2)]) chiusi.add(latoK(c, n)) }
    const vicini = n => { const a = n % NX, b = Math.floor(n / NX), v = []; if (a > 0) v.push(n - 1); if (a < NX - 1) v.push(n + 1); if (b > 0) v.push(n - NX); if (b < NZ - 1) v.push(n + NX); return v }
    const bordo = L => { const s = []; for (let a = 0; a <= L.w; a++) for (let b = 0; b <= L.h; b++) if (a === 0 || b === 0 || a === L.w || b === L.h) s.push(nodo(L.i + a, L.j + b)); return s }
    const uso = new Map() // lato → quanto ci si passa
    const dijkstra = (da, a, costo) => { // dai nodi «da» al primo nodo di «a»
      const dist = new Map(), prev = new Map(), mete = new Set(a), H = []; const push = (n, d) => { H.push([d, n]); let i = H.length - 1; while (i > 0) { const p = (i - 1) >> 1; if (H[p][0] <= H[i][0]) break; [H[p], H[i]] = [H[i], H[p]]; i = p } }
      const pop = () => { const t = H[0], e = H.pop(); if (H.length) { H[0] = e; let i = 0; for (;;) { const l = 2 * i + 1, r = l + 1; let m = i; if (l < H.length && H[l][0] < H[m][0]) m = l; if (r < H.length && H[r][0] < H[m][0]) m = r; if (m === i) break; [H[m], H[i]] = [H[i], H[m]]; i = m } } return t }
      for (const n of da) { dist.set(n, 0); push(n, 0) }
      while (H.length) { const [d, n] = pop(); if (d > dist.get(n)) continue; if (mete.has(n)) { const via = [n]; let k = n; while (prev.has(k)) { k = prev.get(k); via.push(k) } return via.reverse() }
        for (const m of vicini(n)) { const c = costo(n, m); if (!isFinite(c)) continue; const nd = d + c; if (nd < (dist.get(m) ?? Infinity)) { dist.set(m, nd); prev.set(m, n); push(m, nd) } } }
      return null }
    const costoNuovo = (n, m) => { const k = latoK(n, m); if (chiusi.has(k)) return Infinity; return (uso.has(k) ? 0.55 : 1) }
    // prima le relazioni tra le parole: ognuna traccia il suo corso (pesa come una via battutissima)
    { const visti = new Set(); for (const P of URB.parole.values()) for (const v of P.q.vicini ?? []) { const Q = URB.parole.get(v); if (!Q) continue; const k = [P.w, Q.w].sort().join('|'); if (visti.has(k)) continue; visti.add(k)
        const via = dijkstra([nodo(P.a, P.b)], [nodo(Q.a, Q.b)], costoNuovo); if (!via) continue; for (let k = 1; k < via.length; k++) { const q = latoK(via[k - 1], via[k]); uso.set(q, (uso.get(q) ?? 0) + 40) } URB.relazioni.push({ A: P.w, B: Q.w, via, peso: P.peso + Q.peso }) } }
    for (const P of URB.parole.values()) P.n = nodo(P.a, P.b)
    URB.latoK = latoK
    const vie = (VIu?.vie ?? []).filter(v => v[2] >= 2 && URB.lotti.has(v[0]) && URB.lotti.has(v[1]) && URB.lotti.get(v[0]) !== URB.lotti.get(v[1])).sort((a, b) => b[2] - a[2]).slice(0, 520)
    for (const [a, b, n] of vie) { const via = dijkstra(bordo(URB.lotti.get(a)), bordo(URB.lotti.get(b)), costoNuovo); if (!via) continue; for (let k = 1; k < via.length; k++) { const q = latoK(via[k - 1], via[k]); uso.set(q, (uso.get(q) ?? 0) + n) } }
    // chi è rimasto fuori dalla rete ci si allaccia con un tratto nuovo (poco battuto)
    const inRete = () => { const s = new Set(); for (const k of uso.keys()) for (const n of k.split('-')) s.add(+n); return s }
    let rete = inRete()
    for (const L of new Set(URB.lotti.values())) { const b = bordo(L); if (b.some(n => rete.has(n)) || !rete.size) continue; const via = dijkstra(b, [...rete], costoNuovo); if (!via) continue; for (let k = 1; k < via.length; k++) { const q = latoK(via[k - 1], via[k]); uso.set(q, (uso.get(q) ?? 0) + 1) } via.forEach(n => rete.add(n)) }
    for (const P of URB.parole.values()) { if (rete.has(P.n) || !rete.size) continue; const via = dijkstra([P.n], [...rete], costoNuovo); if (!via) continue; for (let k = 1; k < via.length; k++) { const q = latoK(via[k - 1], via[k]); uso.set(q, (uso.get(q) ?? 0) + 6) } via.forEach(n => rete.add(n)) }
    // il rango: corso, via, sentiero (e i lati dentro la piazza sono lastricato)
    const valori = [...uso.values()].sort((a, b) => b - a), soglia = q => valori[Math.floor(valori.length * q)] ?? 0, sCorso = soglia(0.14), sVia = soglia(0.5)
    for (const [k, u] of uso) { const [n, m] = k.split('-').map(Number), [ax, az] = nodoXZ(n), [bx, bz] = nodoXZ(m)
      const rango = u >= sCorso ? 'corso' : u >= sVia ? 'via' : 'sentiero', largo = { corso: 14, via: 9, sentiero: 4.5 }[rango]
      const S0 = { k, n, m, a: [ax, az], b: [bx, bz], pts: [[ax, az], [bx, bz]], vis: [[ax, az], [bx, bz]], uso: u, rango, largo, oriz: az === bz, lati: [[], []] }; URB.lati.set(k, S0); URB.strade.push(S0) }
    // il percorso a piedi tra due nodi della rete: le strade larghe costano un po' meno
    const costoPiedi = (n, m) => { const S0 = URB.lati.get(latoK(n, m)); return S0 ? (S0.rango === 'corso' ? 0.8 : S0.rango === 'via' ? 0.9 : 1) : Infinity }
    // la porta di un lotto: il punto del suo bordo sulla strada più battuta che lo tocca
    const latiDel = L => { const out = []; for (let a = 0; a < L.w; a++) { out.push([nodo(L.i + a, L.j), nodo(L.i + a + 1, L.j), 'N'], [nodo(L.i + a, L.j + L.h), nodo(L.i + a + 1, L.j + L.h), 'S']) } for (let b = 0; b < L.h; b++) { out.push([nodo(L.i, L.j + b), nodo(L.i, L.j + b + 1), 'W'], [nodo(L.i + L.w, L.j + b), nodo(L.i + L.w, L.j + b + 1), 'E']) } return out }
    for (const L of new Set(URB.lotti.values())) {
      let best = null; for (const [n, m, lato] of latiDel(L)) { if (L.mezza && ((L.mezza < 0 && lato === 'E') || (L.mezza > 0 && lato === 'W'))) continue; const S0 = URB.lati.get(latoK(n, m)); if (S0 && (!best || S0.uso > best.S.uso)) best = { S: S0, lato, n, m } }
      if (!best) { const b = bordo(L).filter(n => rete.has(n)); L.porta = { lato: 'S', nodi: b.length ? b : bordo(L), p: [L.x, L.z + L.lz / 2] }; continue }
      const [ax, az] = nodoXZ(best.n), [bx, bz] = nodoXZ(best.m), oriz = az === bz
      const p = oriz ? [Math.max(Math.min(L.x, Math.max(ax, bx) - 8), Math.min(ax, bx) + 8), az] : [ax, Math.max(Math.min(L.z, Math.max(az, bz) - 8), Math.min(az, bz) + 8)]
      L.porta = { lato: best.lato, nodi: [best.n, best.m], p, S: best.S }
      // la stanza guarda la sua strada: +z locale verso la porta
      L.ry = { S: 0, N: Math.PI, E: Math.PI / 2, W: -Math.PI / 2 }[best.lato]
    }
    URB.nodoVicino = (x, z) => { let best = null, bd = Infinity; for (const n of rete) { const [a, b] = nodoXZ(n), d = Math.hypot(a - x, b - z); if (d < bd) { bd = d; best = n } } return best }
    // da un lotto a un altro: fuori dalla porta, lungo le strade, dentro dall'altra porta
    URB.percorso = (A, B) => {
      const k = A.id + '>' + B.id; if (URB.percorsi.has(k)) return URB.percorsi.get(k)
      let via = null; if (A !== B) via = dijkstra(A.porta.nodi, B.porta.nodi, costoPiedi)
      const pts = [A.porta.p]; if (via) for (const n of via) pts.push(nodoXZ(n)); pts.push(B.porta.p)
      URB.percorsi.set(k, pts); return pts }
    URB.inRete = rete
    URB.traNodi = (a, b) => (dijkstra([a], [b], costoPiedi) ?? [b]).map(nodoXZ)
    // i luoghi «strada» (la strada per…): stanno sul tratto di strada più vicino
    for (const l of per('strada')) { const [x, z] = WP(l); let best = null, bd = Infinity; for (const S0 of URB.strade) { const mx = (S0.a[0] + S0.b[0]) / 2, mz = (S0.a[1] + S0.b[1]) / 2, d = Math.hypot(mx - x, mz - z); if (d < bd) { bd = d; best = S0 } }
      if (best) { const mx = (best.a[0] + best.b[0]) / 2, mz = (best.a[1] + best.b[1]) / 2; URB.lotti.set(l.id, { id: l.id, tipo: 'strada', x: mx, z: mz, lx: 20, lz: 20, w: 0, h: 0, porta: { lato: 'S', nodi: [best.n, best.m], p: [mx, mz], S: best } }) } }
  }

  // ── la città come una muffa: niente griglia. I luoghi stanno dove li mette la memoria (il loro punto nel territorio),
  // scostati quel tanto che basta per non toccarsi; tra loro germinano spore, e la rete cresce come un fisaro: tra le
  // parole legate e lungo le vie della vita si rinforzano i tubi più battuti, gli altri non nascono nemmeno. Le strade
  // curvano, si gonfiano agli incroci, i luoghi ci stanno appesi come frutti, ognuno col suo peduncolo. ─────────────────────
  function cittaMuffa() {
    const VIu = D.vita, luoghi = VIu?.luoghi ?? [], per = t => luoghi.filter(l => l.tipo === t), WP = l => [X(l.x), Z(l.y)]
    const corpi = [] // i luoghi come dischi: x, z, raggio
    const metti = (id, x, z, r, tipo) => { const L = { id, tipo, x, z, r, lx: r * 2, lz: r * 2, w: 1, h: 1 }; URB.lotti.set(id, L); corpi.push(L); return L }
    metti('piazza', PZ.x, PZ.z, 105, 'piazza')
    for (const c of costr.filter(c => c.tipo === 'capsula' && c.pos?.x != null)) { const L = metti('capsula:' + c.id, X(c.pos.x), Z(c.pos.y), 92, 'sala'); URB.lotti.set('sala:' + c.q, L) }
    for (const l of luoghi) if (['mensa', 'biblioteca', 'bottega', 'officina', 'osservatorio', 'archivio', 'assemblea', 'guardaroba'].includes(l.tipo)) metti(l.id, ...WP(l), 52, l.tipo)
    for (const l of luoghi) if (['fontana', 'giardino'].includes(l.tipo)) metti(l.id, ...WP(l), 38, l.tipo)
    for (const l of per('sala')) if (!URB.lotti.has(l.id)) metti(l.id, ...WP(l), 92, 'sala')
    for (const l of per('confine')) metti(l.id, ...WP(l), 46, 'confine')
    for (const l of per('piazza')) if (l.id !== 'piazza') metti(l.id, ...WP(l), 24, 'piazzetta')
    for (const l of per('casa')) metti(l.id, ...WP(l), 24, 'casa')
    // si scostano finché non si toccano più (la piazza non si muove)
    for (let it = 0; it < 220; it++) { let mosso = false
      for (let i = 0; i < corpi.length; i++) for (let j = i + 1; j < corpi.length; j++) { const A = corpi[i], B = corpi[j], dx = B.x - A.x, dz = B.z - A.z, d = Math.hypot(dx, dz) || 0.01, m = A.r + B.r + 20; if (d >= m) continue; mosso = true
        const k = (m - d) / d, wa = A.id === 'piazza' ? 0 : B.id === 'piazza' ? 1 : 0.5, wb = 1 - wa; A.x -= dx * k * wa; A.z -= dz * k * wa; B.x += dx * k * wb; B.z += dz * k * wb }
      if (!mosso) break }
    // i nodi: le parole (incroci) e le spore che germinano negli spazi liberi tra i luoghi
    const NODI = [], tipoN = [], libero = (x, z, m) => corpi.every(L => Math.hypot(L.x - x, L.z - z) > L.r + m)
    const KPu = D.costruito?.parole ?? {}, PW = Object.entries(KPu).map(([w, q]) => ({ w, x: X(q.x), z: Z(q.y), q, peso: (q.vett ?? []).reduce((a, b) => a + b, 0) })).sort((a, b) => b.peso - a.peso)
    URB.parole = new Map(); URB.relazioni = []
    for (const P of PW) { let x = P.x, z = P.z; for (let r = 0; r < 400 && !(libero(x, z, 14) && NODI.every(([a, b]) => Math.hypot(a - x, b - z) > 30)); r += 6) { const a = r * 0.37; x = P.x + Math.cos(a) * r; z = P.z + Math.sin(a) * r }
      P.n = NODI.length; NODI.push([x, z]); tipoN.push('parola'); URB.parole.set(P.w, P) }
    let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity; for (const L of corpi) { x0 = Math.min(x0, L.x - L.r); x1 = Math.max(x1, L.x + L.r); z0 = Math.min(z0, L.z - L.r); z1 = Math.max(z1, L.z + L.r) }
    let hs = 7; const rnd = () => ((hs = (hs * 1664525 + 1013904223) >>> 0) / 4294967296)
    for (let x = x0; x <= x1; x += 40) for (let z = z0; z <= z1; z += 40) { const px = x + (rnd() - 0.5) * 26, pz = z + (rnd() - 0.5) * 26
      if (!libero(px, pz, 7) || NODI.some(([a, b]) => Math.hypot(a - px, b - pz) < 26)) continue
      if (!corpi.some(L => Math.hypot(L.x - px, L.z - pz) < L.r + 140)) continue // solo dove c'è vita vicino
      NODI.push([px, pz]); tipoN.push('spora') }
    const nB = NODI.length // i luoghi vengono dopo: sono foglie, si raggiungono ma non si attraversano
    const taglia = (ax, az, bx, bz, salta) => corpi.some(L => { if (salta.includes(L)) return false; const ex = bx - ax, ez = bz - az, L2 = ex * ex + ez * ez || 1, t = Math.max(0, Math.min(1, ((L.x - ax) * ex + (L.z - az) * ez) / L2)); return Math.hypot(ax + ex * t - L.x, az + ez * t - L.z) < L.r + 4 })
    const adj = new Map(), cand = new Map(), latoK = (n, m) => n < m ? n + '-' + m : m + '-' + n
    const lega = (n, m) => { const k = latoK(n, m); if (cand.has(k)) return; const [ax, az] = NODI[n], [bx, bz] = NODI[m]; cand.set(k, { n, m, len: Math.hypot(bx - ax, bz - az) }); if (!adj.has(n)) adj.set(n, []); if (!adj.has(m)) adj.set(m, []); adj.get(n).push(m); adj.get(m).push(n) }
    for (let n = 0; n < nB; n++) { const [x, z] = NODI[n]; const vic = []; for (let m = 0; m < nB; m++) if (m !== n) vic.push([Math.hypot(NODI[m][0] - x, NODI[m][1] - z), m]); vic.sort((a, b) => a[0] - b[0])
      let k = 0; for (const [d, m] of vic) { if (k >= 6 || d > 190) break; if (taglia(x, z, NODI[m][0], NODI[m][1], [])) continue; lega(n, m); k++ } }
    const corpiN = new Map()
    // ogni luogo ha il suo peduncolo verso la spora o la parola più vicina che si raggiunge senza attraversare altri luoghi
    for (const L of new Set(URB.lotti.values())) { L.nodo = NODI.length; corpiN.set(L.nodo, L); NODI.push([L.x, L.z]); tipoN.push('luogo')
      const vic = []; for (let m = 0; m < nB; m++) vic.push([Math.hypot(NODI[m][0] - L.x, NODI[m][1] - L.z), m]); vic.sort((a, b) => a[0] - b[0])
      let k = 0; for (const [, m] of vic) { if (k >= (L.r > 60 ? 3 : 2)) break; if (taglia(L.x, L.z, NODI[m][0], NODI[m][1], [L])) continue; lega(L.nodo, m); k++ }
      if (!k && vic.length) lega(L.nodo, vic[0][1]) } // stretto tra gli altri: si allaccia comunque alla spora più vicina
    const uso = new Map()
    const dijkstra = (da, a, costo) => { const dist = new Map(), prev = new Map(), mete = new Set(a), H = []; const push = (n, d) => { H.push([d, n]); let i = H.length - 1; while (i > 0) { const p = (i - 1) >> 1; if (H[p][0] <= H[i][0]) break; [H[p], H[i]] = [H[i], H[p]]; i = p } }
      const pop = () => { const t = H[0], e = H.pop(); if (H.length) { H[0] = e; let i = 0; for (;;) { const l = 2 * i + 1, r = l + 1; let m = i; if (l < H.length && H[l][0] < H[m][0]) m = l; if (r < H.length && H[r][0] < H[m][0]) m = r; if (m === i) break; [H[m], H[i]] = [H[i], H[m]]; i = m } } return t }
      for (const n of da) { dist.set(n, 0); push(n, 0) }
      while (H.length) { const [d, n] = pop(); if (d > dist.get(n)) continue; if (mete.has(n)) { const via = [n]; let k = n; while (prev.has(k)) { k = prev.get(k); via.push(k) } return via.reverse() }
        if (n >= nB && !da.includes(n)) continue // dentro un luogo non si passa
        for (const m of adj.get(n) ?? []) { const c = costo(n, m); if (!isFinite(c)) continue; const nd = d + c; if (nd < (dist.get(m) ?? Infinity)) { dist.set(m, nd); prev.set(m, n); push(m, nd) } } }
      return null }
    // il fisaro: chi passa rinforza, e un tubo già grosso costa meno (così i percorsi si raccolgono in pochi tubi)
    const costoNuovo = (n, m) => { const c = cand.get(latoK(n, m)), u = uso.get(latoK(n, m)) ?? 0; return c.len * (1 / (1 + Math.log1p(u) * 0.35)) }
    const segna = (via, w) => { for (let k = 1; k < via.length; k++) { const q = latoK(via[k - 1], via[k]); uso.set(q, (uso.get(q) ?? 0) + w) } }
    { const visti = new Set(); for (const P of URB.parole.values()) for (const v of P.q.vicini ?? []) { const Q = URB.parole.get(v); if (!Q) continue; const k = [P.w, Q.w].sort().join('|'); if (visti.has(k)) continue; visti.add(k)
        const via = dijkstra([P.n], [Q.n], costoNuovo); if (!via) continue; segna(via, 40); URB.relazioni.push({ A: P.w, B: Q.w, via, peso: P.peso + Q.peso }) } }
    const vie = (VIu?.vie ?? []).filter(v => v[2] >= 2 && URB.lotti.has(v[0]) && URB.lotti.has(v[1]) && URB.lotti.get(v[0]) !== URB.lotti.get(v[1])).sort((a, b) => b[2] - a[2]).slice(0, 520)
    for (const [a, b, n] of vie) { const via = dijkstra([URB.lotti.get(a).nodo], [URB.lotti.get(b).nodo], costoNuovo); if (via) segna(via, n) }
    const rete = new Set(); for (const k of uso.keys()) for (const n of k.split('-')) rete.add(+n)
    for (const L of new Set(URB.lotti.values())) { if (rete.has(L.nodo) || !rete.size) continue; const via = dijkstra([L.nodo], [...rete].filter(n => n < nB), costoNuovo); if (!via) continue; segna(via, 1); via.forEach(n => rete.add(n)) }
    for (const P of URB.parole.values()) { if (rete.has(P.n) || !rete.size) continue; const via = dijkstra([P.n], [...rete].filter(n => n < nB), costoNuovo); if (!via) continue; segna(via, 6); via.forEach(n => rete.add(n)) }
    // i tubi: curve morbide (piegate un poco, sempre dallo stesso lato per la stessa coppia), larghe quanto sono battute
    const valori = [...uso.values()].sort((a, b) => b - a), soglia = q => valori[Math.floor(valori.length * q)] ?? 0, sCorso = soglia(0.14), sVia = soglia(0.5)
    for (const [k, u] of uso) { const [n, m] = k.split('-').map(Number), A = NODI[n], B = NODI[m]
      const rango = u >= sCorso ? 'corso' : u >= sVia ? 'via' : 'sentiero', largo = { corso: 12 + Math.min(8, Math.log1p(u)), via: 8, sentiero: 4.5 }[rango]
      const ex = B[0] - A[0], ez = B[1] - A[1], len = Math.hypot(ex, ez) || 1, h = ((n * 73856093) ^ (m * 19349663)) >>> 0, piega = (((h % 1000) / 1000) - 0.5) * 0.36 * len
      const cx = (A[0] + B[0]) / 2 - ez / len * piega, cz = (A[1] + B[1]) / 2 + ex / len * piega, pts = []
      for (let i = 0; i <= 12; i++) { const t = i / 12; pts.push([(1 - t) ** 2 * A[0] + 2 * (1 - t) * t * cx + t * t * B[0], (1 - t) ** 2 * A[1] + 2 * (1 - t) * t * cz + t * t * B[1]]) }
      // dentro il disco di un luogo il tubo non si vede: comincia dal suo bordo
      const dentro = (q, L) => L && Math.hypot(q[0] - L.x, q[1] - L.z) < L.r * 0.92, Ln = n >= nB ? corpiN.get(n) : null, Lm = m >= nB ? corpiN.get(m) : null
      const visibili = pts.filter(q => !dentro(q, Ln) && !dentro(q, Lm))
      const S0 = { k, n, m, pts, vis: visibili.length >= 2 ? visibili : pts, a: pts[0], b: pts[pts.length - 1], uso: u, rango, largo, lati: [[], []], pedu: n >= nB || m >= nB }; URB.lati.set(k, S0); URB.strade.push(S0) }
    // la porta di ogni luogo: dove il suo peduncolo più battuto tocca il bordo, e la stanza guarda da quella parte
    for (const L of new Set(URB.lotti.values())) { let best = null; for (const m of adj.get(L.nodo) ?? []) { const S0 = URB.lati.get(latoK(L.nodo, m)); if (S0 && (!best || S0.uso > best.uso)) best = S0 }
      const verso = best ? (best.n === L.nodo ? best.pts[3] : best.pts[best.pts.length - 4]) : [L.x, L.z + 1], dx = verso[0] - L.x, dz = verso[1] - L.z, d = Math.hypot(dx, dz) || 1
      L.ry = Math.atan2(dx, dz); L.porta = { nodi: [L.nodo], p: [L.x + dx / d * L.r * 0.9, L.z + dz / d * L.r * 0.9], S: best } }
    URB.nodoXZ = n => NODI[n]; URB.latoK = latoK; URB.inRete = new Set([...rete].filter(n => n < nB))
    URB.nodoVicino = (x, z) => { let best = null, bd = Infinity; for (const n of URB.inRete) { const d = Math.hypot(NODI[n][0] - x, NODI[n][1] - z); if (d < bd) { bd = d; best = n } } return best }
    const costoPiedi = (n, m) => { const S0 = URB.lati.get(latoK(n, m)); return S0 ? cand.get(latoK(n, m)).len * (S0.rango === 'corso' ? 0.8 : S0.rango === 'via' ? 0.9 : 1) : Infinity }
    const lungo = via => { const out = []; for (let k = 1; k < via.length; k++) { const S0 = URB.lati.get(latoK(via[k - 1], via[k])); if (!S0) continue; const p = S0.n === via[k - 1] ? S0.pts : S0.pts.slice().reverse(); out.push(...(out.length ? p.slice(1) : p)) } return out }
    URB.traNodi = (a, b) => { const via = dijkstra([a], [b], costoPiedi); return via ? lungo(via) : [NODI[b]] }
    URB.percorso = (A, B) => { const k = A.id + '>' + B.id; if (URB.percorsi.has(k)) return URB.percorsi.get(k); const via = A !== B ? dijkstra([A.nodo], [B.nodo], costoPiedi) : null
      const pts = via ? lungo(via) : [A.porta.p, B.porta.p]; URB.percorsi.set(k, pts); return pts }
    for (const l of per('strada')) { const [x, z] = WP(l); let best = null, bd = Infinity; for (const S0 of URB.strade) { if (S0.pedu) continue; const q = S0.pts[6], d = Math.hypot(q[0] - x, q[1] - z); if (d < bd) { bd = d; best = S0 } }
      if (best) { const q = best.pts[6]; URB.lotti.set(l.id, { id: l.id, tipo: 'strada', x: q[0], z: q[1], lx: 20, lz: 20, r: 10, w: 0, h: 0, nodo: best.n, porta: { nodi: [best.n], p: q, S: best } }) } }
    URB.forma = 'muffa'
  }
  // ── la città, una sola: cresce come una muffa e prende la forma della memoria. Le parole sono gli incroci, nel punto dove
  // stanno nello spazio dei concetti; tra loro germinano spore; la rete si rinforza dove passano le relazioni tra le parole e
  // le vie della vita (i tubi più battuti diventano corsi, gli altri vie e sentieri, gli altri ancora non nascono). Poi ogni
  // luogo si affaccia su una strada vicina al suo punto della memoria, a filo con i vicini: fronte sulla via, stanze dietro.
  // Così le strade hanno le loro facciate e la città è un tessuto unico, non stanze sparse. ──────────────────────────────────
  function cittaUna() {
    const VIu = D.vita, luoghi = VIu?.luoghi ?? [], per = t => luoghi.filter(l => l.tipo === t), WP = l => [X(l.x), Z(l.y)]
    const NODI = [], latoK = (n, m) => n < m ? n + '-' + m : m + '-' + n
    const KPu = D.costruito?.parole ?? {}, PW = Object.entries(KPu).map(([w, q]) => ({ w, x: X(q.x), z: Z(q.y), q, peso: (q.vett ?? []).reduce((a, b) => a + b, 0) })).sort((a, b) => b.peso - a.peso)
    URB.parole = new Map(); URB.relazioni = []
    const PIAZZA_R = 105, lontanoDallaPiazza = (x, z, m) => Math.hypot(x - PZ.x, z - PZ.z) > PIAZZA_R + m
    for (const P of PW) { let x = P.x, z = P.z; for (let r = 0; r < 600 && !(NODI.every(([a, b]) => Math.hypot(a - x, b - z) > 70) && lontanoDallaPiazza(x, z, 20)); r += 8) { const a = r * 0.37; x = P.x + Math.cos(a) * r; z = P.z + Math.sin(a) * r }
      P.n = NODI.length; NODI.push([x, z]); URB.parole.set(P.w, P) }
    // le spore: dove c'è memoria vicino (i luoghi, le parole), una ogni centinaio di unità, mai troppo vicine
    const memorie = [...luoghi.map(WP), ...PW.map(P => [P.x, P.z]), [PZ.x, PZ.z]]
    let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity; for (const [x, z] of memorie) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z) }
    let hs = 11; const rnd = () => ((hs = (hs * 1664525 + 1013904223) >>> 0) / 4294967296)
    for (let x = x0 - 120; x <= x1 + 120; x += 105) for (let z = z0 - 120; z <= z1 + 120; z += 105) { const px = x + (rnd() - 0.5) * 60, pz = z + (rnd() - 0.5) * 60
      if (NODI.some(([a, b]) => Math.hypot(a - px, b - pz) < 78) || !lontanoDallaPiazza(px, pz, 10)) continue
      if (!memorie.some(([a, b]) => Math.hypot(a - px, b - pz) < 170)) continue
      NODI.push([px, pz]) }
    // il nodo della piazza: il suo centro (le strade la attraversano, è lastricata)
    const nPiazza = NODI.length; NODI.push([PZ.x, PZ.z])
    const adj = new Map(), cand = new Map()
    const lega = (n, m) => { const k = latoK(n, m); if (cand.has(k)) return; const [ax, az] = NODI[n], [bx, bz] = NODI[m]; cand.set(k, { n, m, len: Math.hypot(bx - ax, bz - az) }); if (!adj.has(n)) adj.set(n, []); if (!adj.has(m)) adj.set(m, []); adj.get(n).push(m); adj.get(m).push(n) }
    for (let n = 0; n < NODI.length; n++) { const [x, z] = NODI[n], vic = []; for (let m = 0; m < NODI.length; m++) if (m !== n) vic.push([Math.hypot(NODI[m][0] - x, NODI[m][1] - z), m]); vic.sort((a, b) => a[0] - b[0])
      let k = 0; for (const [d, m] of vic) { if (k >= 5 || d > 230) break; lega(n, m); k++ } }
    const dijkstra = (da, a, costo) => { const dist = new Map(), prev = new Map(), mete = new Set(a), H = []; const push = (n, d) => { H.push([d, n]); let i = H.length - 1; while (i > 0) { const p = (i - 1) >> 1; if (H[p][0] <= H[i][0]) break; [H[p], H[i]] = [H[i], H[p]]; i = p } }
      const pop = () => { const t = H[0], e = H.pop(); if (H.length) { H[0] = e; let i = 0; for (;;) { const l = 2 * i + 1, r = l + 1; let m = i; if (l < H.length && H[l][0] < H[m][0]) m = l; if (r < H.length && H[r][0] < H[m][0]) m = r; if (m === i) break; [H[m], H[i]] = [H[i], H[m]]; i = m } } return t }
      for (const n of da) { dist.set(n, 0); push(n, 0) }
      while (H.length) { const [d, n] = pop(); if (d > dist.get(n)) continue; if (mete.has(n)) { const via = [n]; let k = n; while (prev.has(k)) { k = prev.get(k); via.push(k) } return via.reverse() }
        for (const m of adj.get(n) ?? []) { const c = costo(n, m); if (!isFinite(c)) continue; const nd = d + c; if (nd < (dist.get(m) ?? Infinity)) { dist.set(m, nd); prev.set(m, n); push(m, nd) } } }
      return null }
    const uso = new Map(), costoNuovo = (n, m) => { const c = cand.get(latoK(n, m)), u = uso.get(latoK(n, m)) ?? 0; return c.len * (1 / (1 + Math.log1p(u) * 0.35)) }
    const segna = (via, w) => { for (let k = 1; k < via.length; k++) { const q = latoK(via[k - 1], via[k]); uso.set(q, (uso.get(q) ?? 0) + w) } }
    const nodoMemoria = (x, z) => { let best = 0, bd = Infinity; for (let n = 0; n < NODI.length; n++) { const d = Math.hypot(NODI[n][0] - x, NODI[n][1] - z); if (d < bd) { bd = d; best = n } } return best }
    const memoriaDi = new Map(luoghi.map(l => [l.id, l.id === 'piazza' ? nPiazza : nodoMemoria(...WP(l))]))
    { const visti = new Set(); for (const P of URB.parole.values()) for (const v of P.q.vicini ?? []) { const Q = URB.parole.get(v); if (!Q) continue; const k = [P.w, Q.w].sort().join('|'); if (visti.has(k)) continue; visti.add(k)
        const via = dijkstra([P.n], [Q.n], costoNuovo); if (!via) continue; segna(via, 40); URB.relazioni.push({ A: P.w, B: Q.w, via, peso: P.peso + Q.peso }) } }
    const vie = (VIu?.vie ?? []).filter(v => v[2] >= 2 && memoriaDi.has(v[0]) && memoriaDi.has(v[1]) && memoriaDi.get(v[0]) !== memoriaDi.get(v[1])).sort((a, b) => b[2] - a[2]).slice(0, 600)
    for (const [a, b, n] of vie) { const via = dijkstra([memoriaDi.get(a)], [memoriaDi.get(b)], costoNuovo); if (via) segna(via, n) }
    const rete = new Set(); for (const k of uso.keys()) for (const n of k.split('-')) rete.add(+n)
    for (const n of new Set([...memoriaDi.values(), ...[...URB.parole.values()].map(P => P.n)])) { if (rete.has(n) || !rete.size) continue; const via = dijkstra([n], [...rete], costoNuovo); if (!via) continue; segna(via, 3); via.forEach(q => rete.add(q)) }
    // i tubi: curve morbide, larghe quanto sono battute
    const valori = [...uso.values()].sort((a, b) => b - a), soglia = q => valori[Math.floor(valori.length * q)] ?? 0, sCorso = soglia(0.16), sVia = soglia(0.55)
    for (const [k, u] of uso) { const [n, m] = k.split('-').map(Number), A = NODI[n], B = NODI[m]
      const rango = u >= sCorso ? 'corso' : u >= sVia ? 'via' : 'sentiero', largo = { corso: 12 + Math.min(6, Math.log1p(u)), via: 8, sentiero: 5 }[rango]
      const ex = B[0] - A[0], ez = B[1] - A[1], len = Math.hypot(ex, ez) || 1, h = ((n * 73856093) ^ (m * 19349663)) >>> 0, piega = (((h % 1000) / 1000) - 0.5) * 0.3 * len
      const cx = (A[0] + B[0]) / 2 - ez / len * piega, cz = (A[1] + B[1]) / 2 + ex / len * piega, pts = []
      for (let i = 0; i <= 16; i++) { const t = i / 16; pts.push([(1 - t) ** 2 * A[0] + 2 * (1 - t) * t * cx + t * t * B[0], (1 - t) ** 2 * A[1] + 2 * (1 - t) * t * cz + t * t * B[1]]) }
      const cum = [0]; for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]))
      const S0 = { k, n, m, pts, vis: pts, cumP: cum, Lp: cum[cum.length - 1], a: pts[0], b: pts[pts.length - 1], uso: u, rango, largo, lati: [[], []], fronti: [[], []] }; URB.lati.set(k, S0); URB.strade.push(S0) }
    // un indice spaziale dei tratti di strada, per sapere subito se un lotto ci finisce sopra
    const CS = 40, griglia = new Map(), kc = (x, z) => Math.floor(x / CS) + ',' + Math.floor(z / CS)
    for (const s of URB.strade) for (let i = 1; i < s.pts.length; i++) { const [ax, az] = s.pts[i - 1], [bx, bz] = s.pts[i]; for (let t = 0; t <= 1; t += 0.25) { const k = kc(ax + (bx - ax) * t, az + (bz - az) * t); if (!griglia.has(k)) griglia.set(k, new Set()); griglia.get(k).add(s.k + '|' + i) } }
    const suStrada = (x, z, m) => { const i0 = Math.floor(x / CS), j0 = Math.floor(z / CS); for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (const q of griglia.get((i0 + a) + ',' + (j0 + b)) ?? []) { const [k, i] = q.split('|'), s = URB.lati.get(k), A = s.pts[+i - 1], B = s.pts[+i], ex = B[0] - A[0], ez = B[1] - A[1], L2 = ex * ex + ez * ez || 1, t = Math.max(0, Math.min(1, ((x - A[0]) * ex + (z - A[1]) * ez) / L2)); if (Math.hypot(A[0] + ex * t - x, A[1] + ez * t - z) < s.largo / 2 + m) return true } return false }
    const puntoSu = (s, l) => { let i = 1; while (i < s.pts.length - 1 && s.cumP[i] < l) i++; const a = s.pts[i - 1], b = s.pts[i], seg = (s.cumP[i] - s.cumP[i - 1]) || 1, t = (l - s.cumP[i - 1]) / seg; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, (b[0] - a[0]) / seg, (b[1] - a[1]) / seg] }
    const vicinoSu = (s, x, z) => { let best = [Infinity, 0, 0]; for (let i = 1; i < s.pts.length; i++) { const a = s.pts[i - 1], b = s.pts[i], ex = b[0] - a[0], ez = b[1] - a[1], L2 = ex * ex + ez * ez || 1, t = Math.max(0, Math.min(1, ((x - a[0]) * ex + (z - a[1]) * ez) / L2)), d = Math.hypot(a[0] + ex * t - x, a[1] + ez * t - z)
        if (d < best[0]) best = [d, s.cumP[i - 1] + t * Math.sqrt(L2), (ex * (z - a[1]) - ez * (x - a[0])) > 0 ? 1 : 0] } return best }
    // i lotti: rettangoli orientati che non si sovrappongono (separazione sugli assi)
    const messi = [], angoli = L => { const c = Math.cos(L.ry), s = Math.sin(L.ry), hx = L.lx / 2, hz = L.lz / 2; return [[-hx, -hz], [hx, -hz], [hx, hz], [-hx, hz]].map(([a, b]) => [L.x + a * c + b * s, L.z - a * s + b * c]) }
    const separati = (A, B) => { if (Math.hypot(A.x - B.x, A.z - B.z) > (Math.hypot(A.lx, A.lz) + Math.hypot(B.lx, B.lz)) / 2 + 2) return true; const pa = angoli(A), pb = angoli(B)
      for (const P of [pa, pb]) for (let i = 0; i < 4; i++) { const [x1_, z1_] = P[i], [x2_, z2_] = P[(i + 1) % 4], nx = -(z2_ - z1_), nz = x2_ - x1_, ln = Math.hypot(nx, nz) || 1; const pr = Q => Q.map(([x, z]) => x * nx + z * nz), A1 = pr(pa), B1 = pr(pb); if (Math.max(...A1) + 2 * ln <= Math.min(...B1) || Math.max(...B1) + 2 * ln <= Math.min(...A1)) return true } return false }
    const sulLotto = L => { const c = Math.cos(L.ry), s = Math.sin(L.ry); for (const a of [-0.5, 0, 0.5]) for (const b of [-0.5, 0, 0.5]) { const x = L.x + a * L.lx * c + b * L.lz * s, z = L.z - a * L.lx * s + b * L.lz * c; if (suStrada(x, z, 1.5)) return true } return false }
    const piazzaL = { id: 'piazza', tipo: 'piazza', x: PZ.x, z: PZ.z, lx: PIAZZA_R * 2, lz: PIAZZA_R * 2, r: PIAZZA_R, ry: 0, w: 1, h: 1 }; URB.lotti.set('piazza', piazzaL); messi.push(piazzaL)
    const misure = l => { if (l.tipo === 'sala') return [118, 96]; if (l.tipo === 'fontana') return [52, 52]; if (l.tipo === 'giardino') return [74, 62]; if (l.tipo === 'piazza') return [40, 36]; const S = stanzaDi(l); return S ? [S.W + 4, S.H + 4] : [44, 40] }
    const affaccia = (id, tipo, x, z, F, Dp) => {
      const cands = URB.strade.map(s => [vicinoSu(s, x, z), s]).sort((a, b) => a[0][0] - b[0][0]).slice(0, 26)
      for (const [[, l0, lato], s] of cands) { const marg = F / 2 + 8; if (s.Lp < 2 * marg) continue
        for (const sd of [lato, 1 - lato]) for (let k = 0; k < 40; k++) { const l = l0 + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 7; if (l < marg || l > s.Lp - marg) continue
          if (s.fronti[sd].some(([a, b]) => l + F / 2 > a - 2 && l - F / 2 < b + 2)) continue
          const [px, pz, ux, uz] = puntoSu(s, l), nx = sd ? -uz : uz, nz = sd ? ux : -ux, off = s.largo / 2 + 5 + Dp / 2
          const L = { id, tipo, x: px + nx * off, z: pz + nz * off, lx: F, lz: Dp, ry: Math.atan2(-nx, -nz), w: 1, h: 1 }
          if (!messi.every(M2 => separati(L, M2)) || sulLotto(L)) continue
          s.fronti[sd].push([l - F / 2, l + F / 2]); L.r = Math.min(F, Dp) / 2; L.porta = { p: [px, pz], s, l, nodi: [s.n, s.m] }; messi.push(L); return L } }
      // nessuna strada ha posto: resta al suo punto, scostato quanto serve
      const L = { id, tipo, x, z, lx: F, lz: Dp, ry: 0, w: 1, h: 1, r: Math.min(F, Dp) / 2 }; for (let r = 0; r < 800 && !messi.every(M2 => separati(L, M2)); r += 10) { const a = r * 0.3; L.x = x + Math.cos(a) * r; L.z = z + Math.sin(a) * r } messi.push(L)
      const n = URB.nodoVicinoIn ? URB.nodoVicinoIn(L.x, L.z) : null; L.porta = { p: n != null ? NODI[n] : [L.x, L.z], nodi: n != null ? [n] : [] }; return L }
    URB.nodoVicinoIn = (x, z) => { let best = null, bd = Infinity; for (const n of rete) { const d = Math.hypot(NODI[n][0] - x, NODI[n][1] - z); if (d < bd) { bd = d; best = n } } return best }
    const ordine = [...costr.filter(c => c.tipo === 'capsula' && c.pos?.x != null).map(c => ({ id: 'capsula:' + c.id, tipo: 'sala', x: X(c.pos.x), z: Z(c.pos.y), c })),
      ...luoghi.filter(l => ['mensa', 'biblioteca', 'bottega', 'officina', 'osservatorio', 'archivio', 'assemblea', 'guardaroba', 'fontana', 'giardino'].includes(l.tipo)).map(l => ({ l })),
      ...per('sala').filter(l => !costr.some(c => c.tipo === 'capsula' && 'sala:' + c.q === l.id)).map(l => ({ l })), ...per('confine').map(l => ({ l })), ...per('piazza').filter(l => l.id !== 'piazza').map(l => ({ l })), ...per('casa').map(l => ({ l }))]
    for (const o of ordine) { if (o.c) { const L = affaccia(o.id, 'sala', o.x, o.z, 118, 96); URB.lotti.set(o.id, L); URB.lotti.set('sala:' + o.c.q, L); continue }
      const l = o.l, [x, z] = WP(l), [F, Dp] = misure(l), L = affaccia(l.id, l.tipo === 'piazza' ? 'piazzetta' : l.tipo, x, z, F, Dp); URB.lotti.set(l.id, L) }
    piazzaL.porta = { p: [PZ.x, PZ.z], nodi: [nPiazza] }
    URB.nodoXZ = n => NODI[n]; URB.latoK = latoK; URB.inRete = rete; URB.nodoVicino = URB.nodoVicinoIn
    const costoPiedi = (n, m) => { const S0 = URB.lati.get(latoK(n, m)); return S0 ? S0.Lp * (S0.rango === 'corso' ? 0.85 : S0.rango === 'via' ? 0.92 : 1) : Infinity }
    const lungo = via => { const out = []; for (let k = 1; k < via.length; k++) { const S0 = URB.lati.get(latoK(via[k - 1], via[k])); if (!S0) continue; const p = S0.n === via[k - 1] ? S0.pts : S0.pts.slice().reverse(); out.push(...(out.length ? p.slice(1) : p)) } return out }
    // un pezzo di strada dalla porta fino a un capo del tratto
    const tratto = (s, l, n) => { if (!s) return []; const out = []; if (n === s.n) { for (let i = s.pts.length - 1; i >= 0; i--) if (s.cumP[i] < l) out.push(s.pts[i]) } else { for (let i = 0; i < s.pts.length; i++) if (s.cumP[i] > l) out.push(s.pts[i]) } return out }
    URB.traNodi = (a, b) => { const via = dijkstra([a], [b], costoPiedi); return via ? lungo(via) : [NODI[b]] }
    URB.percorso = (A, B) => { const k = A.id + '>' + B.id; if (URB.percorsi.has(k)) return URB.percorsi.get(k); let pts
      if (A === B) pts = [A.porta.p]
      else if (A.porta.s && A.porta.s === B.porta.s) pts = [A.porta.p, B.porta.p]
      else { const via = dijkstra(A.porta.nodi, B.porta.nodi, costoPiedi); pts = via ? [A.porta.p, ...tratto(A.porta.s, A.porta.l, via[0]), ...lungo(via), ...tratto(B.porta.s, B.porta.l, via[via.length - 1]).reverse(), B.porta.p] : [A.porta.p, B.porta.p] }
      URB.percorsi.set(k, pts); return pts }
    for (const l of per('strada')) { const [x, z] = WP(l); let best = null, bd = Infinity; for (const S0 of URB.strade) { const q = S0.pts[8], d = Math.hypot(q[0] - x, q[1] - z); if (d < bd) { bd = d; best = S0 } }
      if (best) { const q = best.pts[8]; URB.lotti.set(l.id, { id: l.id, tipo: 'strada', x: q[0], z: q[1], lx: 20, lz: 20, r: 10, w: 0, h: 0, porta: { p: q, s: best, l: best.cumP[8], nodi: [best.n, best.m] } }) } }
    URB.forma = 'muffa'
  }
  // ── la città radiale: una forma che si legge al primo sguardo, come le città storiche o un cervello visto dall'alto.
  // Al centro la piazza; attorno l'anello dei luoghi comuni (mensa, biblioteca, officina…); poi l'anello di mezzo coi confini e
  // le piazzette; dall'anello di mezzo partono i viali, uno per sala, ognuno il quartiere di un tema, con le case degli
  // abitanti ai due lati; in fondo a ogni viale la sua sala, e l'anello esterno che li lega. I quartieri stanno nell'ordine in
  // cui stanno i loro temi nel territorio (vicini di senso, vicini di casa). Ogni stanza è girata verso la sua strada,
  // nessuna a caso; le tavole stanno stese per terra lungo i marciapiedi, come una mostra sul selciato. ─────────────────────
  function cittaRadiale() {
    const VIu = D.vita, luoghi = VIu?.luoghi ?? [], per = t => luoghi.filter(l => l.tipo === t), WP = l => [X(l.x), Z(l.y)]
    const NODI = [], latoK = (n, m) => n < m ? n + '-' + m : m + '-' + n, adj = new Map()
    const nodo = (x, z) => { NODI.push([x, z]); return NODI.length - 1 }
    const cx0 = PZ.x, cz0 = PZ.z, polare = (r, a) => [cx0 + Math.sin(a) * r, cz0 + Math.cos(a) * r]
    // i quartieri: le sale, nell'ordine dell'angolo dei loro temi attorno alla piazza
    const caps = costr.filter(c => c.tipo === 'capsula' && c.pos?.x != null).map(c => ({ c, a: Math.atan2(X(c.pos.x) - cx0, Z(c.pos.y) - cz0) })).sort((p, q) => p.a - q.a)
    const N = Math.max(6, caps.length), PRINC = new Set(Array.from({ length: N }, (_, k) => k).filter(k => k % Math.ceil(N / 8) === 0))
    const ang = k => (k / N) * Math.PI * 2 + (caps[0]?.a ?? 0)
    const RP = 105, RA = 250, RM = 470, RB = 780, RS = RB + 74 // piazza, anello dei luoghi comuni, di mezzo, esterno, sale
    const nC = nodo(cx0, cz0), nP = [], nA = [], nM = [], nB = []
    for (let k = 0; k < N; k++) { nP.push(PRINC.has(k) ? nodo(...polare(RP, ang(k))) : null); nA.push(PRINC.has(k) ? nodo(...polare(RA, ang(k))) : null); nM.push(nodo(...polare(RM, ang(k)))); nB.push(nodo(...polare(RB, ang(k)))) }
    const strada = (n, m, pts, rango, largo, uso) => { const cum = [0]; for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]))
      const S0 = { k: latoK(n, m), n, m, pts, vis: pts, cumP: cum, Lp: cum[cum.length - 1], a: pts[0], b: pts[pts.length - 1], uso, rango, largo, lati: [[], []], fronti: [[], []] }
      URB.lati.set(S0.k, S0); URB.strade.push(S0); for (const [a, b] of [[n, m], [m, n]]) { if (!adj.has(a)) adj.set(a, []); adj.get(a).push(b) } return S0 }
    const dritta = (n, m) => [NODI[n], NODI[m]]
    const arco = (r, a0, a1, n0, n1) => { const pts = [], passi = Math.max(4, Math.ceil(Math.abs(a1 - a0) * r / 14)); for (let i = 0; i <= passi; i++) pts.push(polare(r, a0 + (a1 - a0) * i / passi)); pts[0] = NODI[n0]; pts[pts.length - 1] = NODI[n1]; return pts }
    // i viali principali dalla piazza all'anello di mezzo; tutti i viali dall'anello di mezzo a quello esterno
    for (let k = 0; k < N; k++) {
      if (PRINC.has(k)) { strada(nC, nP[k], dritta(nC, nP[k]), 'corso', 14, 90).tipo = 'piazza'; strada(nP[k], nA[k], dritta(nP[k], nA[k]), 'corso', 14, 90).tipo = 'raggio'; strada(nA[k], nM[k], dritta(nA[k], nM[k]), 'corso', 14, 80).tipo = 'raggio' }
      strada(nM[k], nB[k], dritta(nM[k], nB[k]), 'via', 10, 40).tipo = 'viale' }
    // gli anelli: quello dei luoghi comuni tra i viali principali, quello di mezzo e quello esterno tra tutti i viali
    const princ = [...PRINC].sort((a, b) => a - b)
    for (let i = 0; i < princ.length; i++) { const k = princ[i], j = princ[(i + 1) % princ.length], a1 = ang(j) + (j <= k ? Math.PI * 2 : 0); strada(nA[k], nA[j], arco(RA, ang(k), a1, nA[k], nA[j]), 'via', 10, 50).tipo = 'anelloA' }
    for (let k = 0; k < N; k++) { const j = (k + 1) % N, a1 = ang(j) + (j <= k ? Math.PI * 2 : 0); strada(nM[k], nM[j], arco(RM, ang(k), a1, nM[k], nM[j]), 'via', 10, 45).tipo = 'anelloM'; strada(nB[k], nB[j], arco(RB, ang(k), a1, nB[k], nB[j]), 'sentiero', 6, 12).tipo = 'anelloB' }
    // ── i lotti: ognuno affacciato su un lato di una strada, a filo coi vicini, girato verso la strada
    const STRISCIA = 20 // il marciapiede dove stanno stese le tavole
    const CS = 120, griglia = new Map(), kc = (i, j) => i + ',' + j
    const messi = { push(L) { const i = Math.floor(L.x / CS), j = Math.floor(L.z / CS); if (!griglia.has(kc(i, j))) griglia.set(kc(i, j), []); griglia.get(kc(i, j)).push(L) }, vicini(L) { const i = Math.floor(L.x / CS), j = Math.floor(L.z / CS), out = []; for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) out.push(...(griglia.get(kc(i + a, j + b)) ?? [])); return out } }
    const angoli = L => { const c = Math.cos(L.ry), s = Math.sin(L.ry), hx = L.lx / 2, hz = L.lz / 2; return [[-hx, -hz], [hx, -hz], [hx, hz], [-hx, hz]].map(([a, b]) => [L.x + a * c + b * s, L.z - a * s + b * c]) }
    const separati = (A, B) => { if (Math.hypot(A.x - B.x, A.z - B.z) > (Math.hypot(A.lx, A.lz) + Math.hypot(B.lx, B.lz)) / 2 + 2) return true; const pa = angoli(A), pb = angoli(B)
      for (const P of [pa, pb]) for (let i = 0; i < 4; i++) { const [x1_, z1_] = P[i], [x2_, z2_] = P[(i + 1) % 4], nx = -(z2_ - z1_), nz = x2_ - x1_, ln = Math.hypot(nx, nz) || 1; const pr = Q => Q.map(([x, z]) => x * nx + z * nz), A1 = pr(pa), B1 = pr(pb); if (Math.max(...A1) + 4 * ln <= Math.min(...B1) || Math.max(...B1) + 4 * ln <= Math.min(...A1)) return true } return false }
    const puntoSu = (s, l) => { let i = 1; while (i < s.pts.length - 1 && s.cumP[i] < l) i++; const a = s.pts[i - 1], b = s.pts[i], seg = (s.cumP[i] - s.cumP[i - 1]) || 1, t = (l - s.cumP[i - 1]) / seg; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, (b[0] - a[0]) / seg, (b[1] - a[1]) / seg] }
    const strade = URB.strade.slice(), latoDa = (s, verso) => { const [px, pz, ux, uz] = puntoSu(s, s.Lp / 2); return ((-uz) * (verso[0] - px) + ux * (verso[1] - pz)) > 0 ? 1 : 0 }
    // la piazza e le strade stesse sono già «occupate» (dischi lungo le strade, perché nessun lotto ci finisca sopra)
    const piazzaL = { id: 'piazza', tipo: 'piazza', x: cx0, z: cz0, lx: RP * 2, lz: RP * 2, r: RP, ry: 0, w: 1, h: 1 }; URB.lotti.set('piazza', piazzaL); messi.push(piazzaL)
    for (const s of strade) for (let l = 0; l <= s.Lp; l += 10) { const [px, pz] = puntoSu(s, l); messi.push({ x: px, z: pz, lx: s.largo + 4, lz: s.largo + 4, ry: 0, fittizio: true }) }
    const cerca = (s, sd, F, Dp, l0) => { const marg = F / 2 + 14; for (let k = 0; k < 90; k++) { const l = l0 + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 6; if (l < marg || l > s.Lp - marg) continue
        if (s.fronti[sd].some(([a, b]) => l + F / 2 > a - 3 && l - F / 2 < b + 3)) continue
        const [px, pz, ux, uz] = puntoSu(s, l), nx = sd ? -uz : uz, nz = sd ? ux : -ux, off = s.largo / 2 + STRISCIA + Dp / 2
        const L = { x: px + nx * off, z: pz + nz * off, lx: F, lz: Dp, ry: Math.atan2(-nx, -nz), w: 1, h: 1 }
        if (!messi.vicini(L).every(M2 => separati(L, M2))) continue
        return { L, l, px, pz } } return null }
    const affaccia = (id, tipo, cands, F, Dp, verso) => {
      for (const s of cands) { for (const sd of [latoDa(s, verso), 1 - latoDa(s, verso)]) { const q = cerca(s, sd, F, Dp, s.Lp / 2); if (!q) continue
          const L = Object.assign(q.L, { id, tipo, r: Math.min(F, Dp) / 2, porta: { p: [q.px, q.pz], s, l: q.l, nodi: [s.n, s.m] } }); s.fronti[sd].push([q.l - F / 2, q.l + F / 2]); messi.push(L); URB.lotti.set(id, L); return L } }
      const L = { id, tipo, x: verso[0], z: verso[1], lx: F, lz: Dp, ry: 0, w: 1, h: 1, r: Math.min(F, Dp) / 2, porta: { p: NODI[nC], nodi: [nC] } }; messi.push(L); URB.lotti.set(id, L); return L }
    const misure = l => { if (l.tipo === 'fontana') return [52, 52]; if (l.tipo === 'giardino') return [74, 62]; if (l.tipo === 'piazza') return [40, 36]; const S = stanzaDi(l); return S ? [S.W + 4, S.H + 4] : [44, 40] }
    const settore = (x, z) => { const a = Math.atan2(x - cx0, z - cz0); let best = 0, bd = Infinity; for (let k = 0; k < N; k++) { const d = Math.abs(Math.atan2(Math.sin(a - ang(k)), Math.cos(a - ang(k)))); if (d < bd) { bd = d; best = k } } return best }
    const vicini = k => Array.from({ length: N }, (_, i) => i).sort((p, q) => Math.min(Math.abs(p - k), N - Math.abs(p - k)) - Math.min(Math.abs(q - k), N - Math.abs(q - k)))
    // le sale: in fondo al loro viale, oltre l'anello esterno, l'ingresso verso il centro
    caps.forEach(({ c }, k) => { const [x, z] = polare(RS + 48, ang(k)), ry = Math.atan2(cx0 - x, cz0 - z), L = { id: 'capsula:' + c.id, tipo: 'sala', x, z, lx: 118, lz: 96, ry, w: 1, h: 1, r: 48 }
      const [px, pz] = NODI[nB[k]], np = nodo(...polare(RS - 4, ang(k))); strada(nB[k], np, [NODI[nB[k]], NODI[np]], 'via', 10, 30)
      L.porta = { p: NODI[np], nodi: [np] }; messi.push(L); URB.lotti.set(L.id, L); URB.lotti.set('sala:' + c.q, L) })
    // i luoghi comuni sull'anello vicino alla piazza, nell'ordine dei loro punti nella memoria
    const anelloA = strade.filter(s => s.tipo === 'anelloA'), anelloM = strade.filter(s => s.tipo === 'anelloM')
    const pressoA = (x, z, lista) => lista.slice().sort((p, q) => { const d = s => { const m = s.pts[Math.floor(s.pts.length / 2)]; return Math.hypot(m[0] - x, m[1] - z) }; return d(p) - d(q) })
    for (const l of luoghi.filter(l => ['mensa', 'biblioteca', 'bottega', 'officina', 'osservatorio', 'archivio', 'assemblea', 'guardaroba', 'fontana', 'giardino'].includes(l.tipo))) { const [x, z] = WP(l), [F, Dp] = misure(l); affaccia(l.id, l.tipo, pressoA(x, z, anelloA), F, Dp, [cx0 + (x - cx0) * 9, cz0 + (z - cz0) * 9]) }
    for (const l of per('sala')) if (!URB.lotti.has(l.id)) { const [x, z] = WP(l), [F, Dp] = [118, 96]; affaccia(l.id, 'sala', pressoA(x, z, anelloM), F, Dp, [x, z]) }
    for (const l of [...per('confine'), ...per('piazza').filter(l => l.id !== 'piazza')]) { const [x, z] = WP(l), [F, Dp] = misure(l); affaccia(l.id, l.tipo === 'piazza' ? 'piazzetta' : l.tipo, pressoA(x, z, anelloM), F, Dp, [cx0, cz0]) }
    // le case: sui viali del loro quartiere (il più vicino al loro punto), ai due lati; se è pieno, sui viali accanto
    const viale = k => URB.lati.get(latoK(nM[k], nB[k])), viaPrinc = k => nA[k] != null ? URB.lati.get(latoK(nA[k], nM[k])) : null
    for (const l of per('casa')) { const [x, z] = WP(l), [F, Dp] = misure(l), k0 = settore(x, z), cands = []; for (const k of vicini(k0).slice(0, 7)) { cands.push(viale(k)); const p = viaPrinc(k); if (p) cands.push(p) } affaccia(l.id, 'casa', cands.filter(Boolean), F, Dp, [x, z]) }
    // le parole: ognuna nel quartiere che le è più vicino nel senso, scritte per terra lungo il suo viale
    const KPu = D.costruito?.parole ?? {}, PW = Object.entries(KPu).map(([w, q]) => ({ w, x: X(q.x), z: Z(q.y), q, peso: (q.vett ?? []).reduce((a, b) => a + b, 0) })).sort((a, b) => b.peso - a.peso)
    URB.parole = new Map(); URB.relazioni = []; const perViale = new Map()
    for (const P of PW) { const k = settore(P.x, P.z), i = perViale.get(k) ?? 0; perViale.set(k, i + 1); const s = viale(k), [px, pz] = puntoSu(s, Math.min(s.Lp - 20, 30 + i * 46)); P.n = nodo(px, pz); P.k = k; P.viale = s; URB.parole.set(P.w, P) }
    URB.nomiViali = new Map(); for (const P of PW) if (!URB.nomiViali.has(P.k)) URB.nomiViali.set(P.k, P.w)
    // i passi
    const dijkstra = (da, a, costo) => { const dist = new Map(), prev = new Map(), mete = new Set(a), H = []; const push = (n, d) => { H.push([d, n]); let i = H.length - 1; while (i > 0) { const p = (i - 1) >> 1; if (H[p][0] <= H[i][0]) break; [H[p], H[i]] = [H[i], H[p]]; i = p } }
      const pop = () => { const t = H[0], e = H.pop(); if (H.length) { H[0] = e; let i = 0; for (;;) { const l = 2 * i + 1, r = l + 1; let m = i; if (l < H.length && H[l][0] < H[m][0]) m = l; if (r < H.length && H[r][0] < H[m][0]) m = r; if (m === i) break; [H[m], H[i]] = [H[i], H[m]]; i = m } } return t }
      for (const n of da) { dist.set(n, 0); push(n, 0) }
      while (H.length) { const [d, n] = pop(); if (d > dist.get(n)) continue; if (mete.has(n)) { const via = [n]; let k = n; while (prev.has(k)) { k = prev.get(k); via.push(k) } return via.reverse() }
        for (const m of adj.get(n) ?? []) { const c = costo(n, m); if (!isFinite(c)) continue; const nd = d + c; if (nd < (dist.get(m) ?? Infinity)) { dist.set(m, nd); prev.set(m, n); push(m, nd) } } }
      return null }
    const costoPiedi = (n, m) => { const S0 = URB.lati.get(latoK(n, m)); return S0 ? S0.Lp : Infinity }
    const lungo = via => { const out = []; for (let k = 1; k < via.length; k++) { const S0 = URB.lati.get(latoK(via[k - 1], via[k])); if (!S0) continue; const p = S0.n === via[k - 1] ? S0.pts : S0.pts.slice().reverse(); out.push(...(out.length ? p.slice(1) : p)) } return out }
    const tratto = (s, l, n) => { if (!s) return []; const out = []; if (n === s.n) { for (let i = s.pts.length - 1; i >= 0; i--) if (s.cumP[i] < l) out.push(s.pts[i]) } else { for (let i = 0; i < s.pts.length; i++) if (s.cumP[i] > l) out.push(s.pts[i]) } return out }
    const rete = new Set(); for (const s of URB.strade) { rete.add(s.n); rete.add(s.m) }
    URB.nodoXZ = n => NODI[n]; URB.latoK = latoK; URB.inRete = rete
    URB.nodoVicino = (x, z) => { let best = null, bd = Infinity; for (const n of rete) { const d = Math.hypot(NODI[n][0] - x, NODI[n][1] - z); if (d < bd) { bd = d; best = n } } return best }
    URB.traNodi = (a, b) => { const via = dijkstra([a], [b], costoPiedi); return via ? lungo(via) : [NODI[b]] }
    URB.percorso = (A, B) => { const k = A.id + '>' + B.id; if (URB.percorsi.has(k)) return URB.percorsi.get(k); let pts
      if (A === B) pts = [A.porta.p]
      else if (A.porta.s && A.porta.s === B.porta.s) pts = [A.porta.p, B.porta.p]
      else { const via = dijkstra(A.porta.nodi, B.porta.nodi, costoPiedi); pts = via ? [A.porta.p, ...tratto(A.porta.s, A.porta.l, via[0]), ...lungo(via), ...tratto(B.porta.s, B.porta.l, via[via.length - 1]).reverse(), B.porta.p] : [A.porta.p, B.porta.p] }
      URB.percorsi.set(k, pts); return pts }
    piazzaL.porta = { p: NODI[nC], nodi: [nC] }
    for (const l of per('strada')) { const [x, z] = WP(l), s = viale(settore(x, z)), q = puntoSu(s, s.Lp * 0.6); URB.lotti.set(l.id, { id: l.id, tipo: 'strada', x: q[0], z: q[1], lx: 20, lz: 20, r: 10, w: 0, h: 0, porta: { p: [q[0], q[1]], s, l: s.Lp * 0.6, nodi: [s.n, s.m] } }) }
    URB.forma = 'radiale'; URB.stese = true
  }
  // ── la città come un cervello: ogni parola del pensiero comune è un luogo (una piazzetta col suo nome scritto per terra),
  // nel punto dove sta nello spazio dei concetti; le relazioni tra le parole sono le strade, larghe quanto pesano. I concetti
  // legati si attirano, gli altri si scostano: si formano i lobi, i quartieri del pensiero. Attorno ai concetti, affacciati
  // sulle loro strade, i luoghi della vita (mensa, biblioteca, case, sale). Gli abitanti curano le parole ogni giorno: la
  // forma della città cambia con il loro pensiero. ─────────────────────────────────────────────────────────────────────────
  function cittaCervello() {
    const VIu = D.vita, luoghi = VIu?.luoghi ?? [], per = t => luoghi.filter(l => l.tipo === t), WP = l => [X(l.x), Z(l.y)]
    const NODI = [], latoK = (n, m) => n < m ? n + '-' + m : m + '-' + n, adj = new Map()
    const nodo = (x, z) => { NODI.push([x, z]); return NODI.length - 1 }
    const cx0 = PZ.x, cz0 = PZ.z, RP = 105
    const strada = (n, m, pts, rango, largo, uso) => { const cum = [0]; for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]))
      const S0 = { k: latoK(n, m), n, m, pts, vis: pts, cumP: cum, Lp: cum[cum.length - 1], a: pts[0], b: pts[pts.length - 1], uso, rango, largo, lati: [[], []], fronti: [[], []] }
      URB.lati.set(S0.k, S0); URB.strade.push(S0); for (const [a, b] of [[n, m], [m, n]]) { if (!adj.has(a)) adj.set(a, []); adj.get(a).push(b) } return S0 }
    // le parole e le loro relazioni
    const KPu = D.costruito?.parole ?? {}, PW = Object.entries(KPu).map(([w, q]) => ({ w, x: X(q.x), z: Z(q.y), x0: X(q.x), z0: Z(q.y), q, peso: (q.vett ?? []).reduce((a, b) => a + b, 0) })).sort((a, b) => b.peso - a.peso)
    const perW = new Map(PW.map(P => [P.w, P])), rel = [], visti = new Set()
    for (const P of PW) for (const v of P.q.vicini ?? []) { const Q = perW.get(v); if (!Q) continue; const k = [P.w, Q.w].sort().join('|'); if (visti.has(k)) continue; visti.add(k); rel.push([P, Q]) }
    // i lobi: un poco di fisica (le parole legate si attirano, tutte si scostano, ognuna resta vicina al suo punto)
    const mx = PW.reduce((a, P) => a + P.x, 0) / (PW.length || 1), mz = PW.reduce((a, P) => a + P.z, 0) / (PW.length || 1)
    for (const P of PW) { P.x = cx0 + (P.x - mx) * 4; P.z = cz0 + (P.z - mz) * 4; P.x0 = P.x; P.z0 = P.z }
    for (let it = 0; it < 260; it++) { const f = 1 - it / 300
      for (let i = 0; i < PW.length; i++) for (let j = i + 1; j < PW.length; j++) { const A = PW[i], B = PW[j], dx = B.x - A.x, dz = B.z - A.z, d = Math.hypot(dx, dz) || 1, m = 250; if (d < m) { const k = (m - d) / d * 0.5 * f; A.x -= dx * k; A.z -= dz * k; B.x += dx * k; B.z += dz * k } }
      for (const [A, B] of rel) { const dx = B.x - A.x, dz = B.z - A.z, d = Math.hypot(dx, dz) || 1, k = (d - 300) / d * 0.04 * f; A.x += dx * k; A.z += dz * k; B.x -= dx * k; B.z -= dz * k }
      for (const P of PW) { P.x += (P.x0 - P.x) * 0.01; P.z += (P.z0 - P.z) * 0.01; const dx = P.x - cx0, dz = P.z - cz0, d = Math.hypot(dx, dz) || 1; if (d < RP + 120) { P.x = cx0 + dx / d * (RP + 120); P.z = cz0 + dz / d * (RP + 120) } } }
    const nC = nodo(cx0, cz0); URB.parole = new Map(); URB.relazioni = []
    for (const P of PW) { P.n = nodo(P.x, P.z); URB.parole.set(P.w, P) }
    const curva = (n, m, piega = 0.12) => { const A = NODI[n], B = NODI[m], ex = B[0] - A[0], ez = B[1] - A[1], len = Math.hypot(ex, ez) || 1, h = ((n * 73856093) ^ (m * 19349663)) >>> 0, pg = (((h % 1000) / 1000) - 0.5) * 2 * piega * len
      const cx = (A[0] + B[0]) / 2 - ez / len * pg, cz = (A[1] + B[1]) / 2 + ex / len * pg, pts = [], passi = Math.max(6, Math.ceil(len / 16)); for (let i = 0; i <= passi; i++) { const t = i / passi; pts.push([(1 - t) ** 2 * A[0] + 2 * (1 - t) * t * cx + t * t * B[0], (1 - t) ** 2 * A[1] + 2 * (1 - t) * t * cz + t * t * B[1]]) } return pts }
    // le strade: le relazioni (le più pesanti sono corsi), i raggi dalla piazza alle parole più pesanti, e quanto serve perché tutto sia raggiungibile
    const pesi = rel.map(([A, B]) => A.peso + B.peso).sort((a, b) => b - a), sC = pesi[Math.floor(pesi.length * 0.25)] ?? 0, sV = pesi[Math.floor(pesi.length * 0.6)] ?? 0
    for (const [A, B] of rel) { const w = A.peso + B.peso, rango = w >= sC ? 'corso' : w >= sV ? 'via' : 'sentiero', S0 = strada(A.n, B.n, curva(A.n, B.n), rango, { corso: 14, via: 10, sentiero: 6 }[rango], w); S0.tipo = 'rel'; URB.relazioni.push({ A: A.w, B: B.w, via: [A.n, B.n], peso: w }) }
    for (const P of PW.slice(0, 6)) { const S0 = strada(nC, P.n, curva(nC, P.n, 0.06), 'corso', 14, 999); S0.tipo = 'raggio' }
    { const dentro = new Set([nC, ...PW.slice(0, 6).map(P => P.n)]); const trova = n => { const s = [n], v = new Set([n]); while (s.length) { const a = s.pop(); for (const b of adj.get(a) ?? []) if (!v.has(b)) { v.add(b); s.push(b) } } return v }
      for (let giro = 0; giro < 200; giro++) { const comp = trova(nC); const fuori = PW.filter(P => !comp.has(P.n)); if (!fuori.length) break; let best = null
        for (const P of fuori) for (const n of comp) { const d = Math.hypot(NODI[n][0] - P.x, NODI[n][1] - P.z); if (!best || d < best[0]) best = [d, P.n, n] }
        const S0 = strada(best[1], best[2], curva(best[1], best[2]), 'sentiero', 6, 1); S0.tipo = 'rel' } }
    // ── i lotti: ognuno affacciato su un lato di una strada, a filo coi vicini, girato verso la strada
    const STRISCIA = 20 // il marciapiede dove stanno stese le tavole
    const CS = 120, griglia = new Map(), kc = (i, j) => i + ',' + j
    const messi = { push(L) { const i = Math.floor(L.x / CS), j = Math.floor(L.z / CS); if (!griglia.has(kc(i, j))) griglia.set(kc(i, j), []); griglia.get(kc(i, j)).push(L) }, vicini(L) { const i = Math.floor(L.x / CS), j = Math.floor(L.z / CS), out = []; for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) out.push(...(griglia.get(kc(i + a, j + b)) ?? [])); return out } }
    const angoli = L => { const c = Math.cos(L.ry), s = Math.sin(L.ry), hx = L.lx / 2, hz = L.lz / 2; return [[-hx, -hz], [hx, -hz], [hx, hz], [-hx, hz]].map(([a, b]) => [L.x + a * c + b * s, L.z - a * s + b * c]) }
    const separati = (A, B) => { if (Math.hypot(A.x - B.x, A.z - B.z) > (Math.hypot(A.lx, A.lz) + Math.hypot(B.lx, B.lz)) / 2 + 2) return true; const pa = angoli(A), pb = angoli(B)
      for (const P of [pa, pb]) for (let i = 0; i < 4; i++) { const [x1_, z1_] = P[i], [x2_, z2_] = P[(i + 1) % 4], nx = -(z2_ - z1_), nz = x2_ - x1_, ln = Math.hypot(nx, nz) || 1; const pr = Q => Q.map(([x, z]) => x * nx + z * nz), A1 = pr(pa), B1 = pr(pb); if (Math.max(...A1) + 4 * ln <= Math.min(...B1) || Math.max(...B1) + 4 * ln <= Math.min(...A1)) return true } return false }
    const puntoSu = (s, l) => { let i = 1; while (i < s.pts.length - 1 && s.cumP[i] < l) i++; const a = s.pts[i - 1], b = s.pts[i], seg = (s.cumP[i] - s.cumP[i - 1]) || 1, t = (l - s.cumP[i - 1]) / seg; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, (b[0] - a[0]) / seg, (b[1] - a[1]) / seg] }
    const strade = URB.strade.slice(), latoDa = (s, verso) => { const [px, pz, ux, uz] = puntoSu(s, s.Lp / 2); return ((-uz) * (verso[0] - px) + ux * (verso[1] - pz)) > 0 ? 1 : 0 }
    // la piazza e le strade stesse sono già «occupate» (dischi lungo le strade, perché nessun lotto ci finisca sopra)
    const piazzaL = { id: 'piazza', tipo: 'piazza', x: cx0, z: cz0, lx: RP * 2, lz: RP * 2, r: RP, ry: 0, w: 1, h: 1 }; URB.lotti.set('piazza', piazzaL); messi.push(piazzaL)
    for (const P of PW) { const r0 = 22 + 16 * (1 - PW.indexOf(P) / PW.length); P.r = r0; messi.push({ x: P.x, z: P.z, lx: r0 * 2, lz: r0 * 2, ry: 0, fittizio: true }) } // le piazzette delle parole
    for (const s of strade) for (let l = 0; l <= s.Lp; l += 10) { const [px, pz] = puntoSu(s, l); messi.push({ x: px, z: pz, lx: s.largo + 4, lz: s.largo + 4, ry: 0, fittizio: true }) }
    const cerca = (s, sd, F, Dp, l0) => { const marg = F / 2 + 14; for (let k = 0; k < 90; k++) { const l = l0 + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 6; if (l < marg || l > s.Lp - marg) continue
        if (s.fronti[sd].some(([a, b]) => l + F / 2 > a - 3 && l - F / 2 < b + 3)) continue
        const [px, pz, ux, uz] = puntoSu(s, l), nx = sd ? -uz : uz, nz = sd ? ux : -ux, off = s.largo / 2 + STRISCIA + Dp / 2
        const L = { x: px + nx * off, z: pz + nz * off, lx: F, lz: Dp, ry: Math.atan2(-nx, -nz), w: 1, h: 1 }
        if (!messi.vicini(L).every(M2 => separati(L, M2))) continue
        return { L, l, px, pz } } return null }
    const affaccia = (id, tipo, cands, F, Dp, verso) => {
      for (const s of cands) { for (const sd of [latoDa(s, verso), 1 - latoDa(s, verso)]) { const q = cerca(s, sd, F, Dp, s.Lp / 2); if (!q) continue
          const L = Object.assign(q.L, { id, tipo, r: Math.min(F, Dp) / 2, porta: { p: [q.px, q.pz], s, l: q.l, nodi: [s.n, s.m] } }); s.fronti[sd].push([q.l - F / 2, q.l + F / 2]); messi.push(L); URB.lotti.set(id, L); return L } }
      const L = { id, tipo, x: verso[0], z: verso[1], lx: F, lz: Dp, ry: 0, w: 1, h: 1, r: Math.min(F, Dp) / 2, porta: { p: NODI[nC], nodi: [nC] } }; messi.push(L); URB.lotti.set(id, L); return L }
    const misure = l => { if (l.tipo === 'fontana') return [52, 52]; if (l.tipo === 'giardino') return [74, 62]; if (l.tipo === 'piazza') return [40, 36]; const S = stanzaDi(l); return S ? [S.W + 4, S.H + 4] : [44, 40] }
    const settore = (x, z) => { const a = Math.atan2(x - cx0, z - cz0); let best = 0, bd = Infinity; for (let k = 0; k < N; k++) { const d = Math.abs(Math.atan2(Math.sin(a - ang(k)), Math.cos(a - ang(k)))); if (d < bd) { bd = d; best = k } } return best }
    const vicini = k => Array.from({ length: N }, (_, i) => i).sort((p, q) => Math.min(Math.abs(p - k), N - Math.abs(p - k)) - Math.min(Math.abs(q - k), N - Math.abs(q - k)))
    const pressoA = (x, z, lista) => lista.map(s => { let d = Infinity; for (const q of s.pts) d = Math.min(d, Math.hypot(q[0] - x, q[1] - z)); return [d, s] }).sort((a, b) => a[0] - b[0]).map(a => a[1])
    const tutte = () => URB.strade.filter(s => s.Lp > 60)
    // le sale vicino al loro tema; i luoghi comuni vicino alla piazza; le case e il resto vicino al loro punto della memoria
    for (const c of costr.filter(c => c.tipo === 'capsula' && c.pos?.x != null)) { const x = cx0 + (X(c.pos.x) - mx) * 1.6, z = cz0 + (Z(c.pos.y) - mz) * 1.6, L = affaccia('capsula:' + c.id, 'sala', pressoA(x, z, tutte()), 118, 96, [x, z]); URB.lotti.set('sala:' + c.q, L) }
    for (const l of luoghi.filter(l => ['mensa', 'biblioteca', 'bottega', 'officina', 'osservatorio', 'archivio', 'assemblea', 'guardaroba', 'fontana', 'giardino'].includes(l.tipo))) { const [F, Dp] = misure(l), [x, z] = WP(l), dx = x - mx, dz = z - mz, d = Math.hypot(dx, dz) || 1, px = cx0 + dx / d * 260, pz = cz0 + dz / d * 260; affaccia(l.id, l.tipo, pressoA(px, pz, tutte()), F, Dp, [px, pz]) }
    for (const l of [...per('sala').filter(l => !URB.lotti.has(l.id)), ...per('confine'), ...per('piazza').filter(l => l.id !== 'piazza'), ...per('casa')]) { const [F, Dp] = l.tipo === 'sala' ? [118, 96] : misure(l), [x0, z0] = WP(l), x = cx0 + (x0 - mx) * 1.6, z = cz0 + (z0 - mz) * 1.6; affaccia(l.id, l.tipo === 'piazza' ? 'piazzetta' : l.tipo, pressoA(x, z, tutte()), F, Dp, [x, z]) }
    // i passi
    const dijkstra = (da, a, costo) => { const dist = new Map(), prev = new Map(), mete = new Set(a), H = []; const push = (n, d) => { H.push([d, n]); let i = H.length - 1; while (i > 0) { const p = (i - 1) >> 1; if (H[p][0] <= H[i][0]) break; [H[p], H[i]] = [H[i], H[p]]; i = p } }
      const pop = () => { const t = H[0], e = H.pop(); if (H.length) { H[0] = e; let i = 0; for (;;) { const l = 2 * i + 1, r = l + 1; let m = i; if (l < H.length && H[l][0] < H[m][0]) m = l; if (r < H.length && H[r][0] < H[m][0]) m = r; if (m === i) break; [H[m], H[i]] = [H[i], H[m]]; i = m } } return t }
      for (const n of da) { dist.set(n, 0); push(n, 0) }
      while (H.length) { const [d, n] = pop(); if (d > dist.get(n)) continue; if (mete.has(n)) { const via = [n]; let k = n; while (prev.has(k)) { k = prev.get(k); via.push(k) } return via.reverse() }
        for (const m of adj.get(n) ?? []) { const c = costo(n, m); if (!isFinite(c)) continue; const nd = d + c; if (nd < (dist.get(m) ?? Infinity)) { dist.set(m, nd); prev.set(m, n); push(m, nd) } } }
      return null }
    const costoPiedi = (n, m) => { const S0 = URB.lati.get(latoK(n, m)); return S0 ? S0.Lp : Infinity }
    const lungo = via => { const out = []; for (let k = 1; k < via.length; k++) { const S0 = URB.lati.get(latoK(via[k - 1], via[k])); if (!S0) continue; const p = S0.n === via[k - 1] ? S0.pts : S0.pts.slice().reverse(); out.push(...(out.length ? p.slice(1) : p)) } return out }
    const tratto = (s, l, n) => { if (!s) return []; const out = []; if (n === s.n) { for (let i = s.pts.length - 1; i >= 0; i--) if (s.cumP[i] < l) out.push(s.pts[i]) } else { for (let i = 0; i < s.pts.length; i++) if (s.cumP[i] > l) out.push(s.pts[i]) } return out }
    const rete = new Set(); for (const s of URB.strade) { rete.add(s.n); rete.add(s.m) }
    URB.nodoXZ = n => NODI[n]; URB.latoK = latoK; URB.inRete = rete
    URB.nodoVicino = (x, z) => { let best = null, bd = Infinity; for (const n of rete) { const d = Math.hypot(NODI[n][0] - x, NODI[n][1] - z); if (d < bd) { bd = d; best = n } } return best }
    URB.traNodi = (a, b) => { const via = dijkstra([a], [b], costoPiedi); return via ? lungo(via) : [NODI[b]] }
    URB.percorso = (A, B) => { const k = A.id + '>' + B.id; if (URB.percorsi.has(k)) return URB.percorsi.get(k); let pts
      if (A === B) pts = [A.porta.p]
      else if (A.porta.s && A.porta.s === B.porta.s) pts = [A.porta.p, B.porta.p]
      else { const via = dijkstra(A.porta.nodi, B.porta.nodi, costoPiedi); pts = via ? [A.porta.p, ...tratto(A.porta.s, A.porta.l, via[0]), ...lungo(via), ...tratto(B.porta.s, B.porta.l, via[via.length - 1]).reverse(), B.porta.p] : [A.porta.p, B.porta.p] }
      URB.percorsi.set(k, pts); return pts }
    piazzaL.porta = { p: NODI[nC], nodi: [nC] }
    for (const l of per('strada')) { const [x, z] = WP(l), s = pressoA(x, z, URB.strade.filter(q => q.tipo === 'rel'))[0] ?? URB.strade[0], q = puntoSu(s, s.Lp * 0.6); URB.lotti.set(l.id, { id: l.id, tipo: 'strada', x: q[0], z: q[1], lx: 20, lz: 20, r: 10, w: 0, h: 0, porta: { p: [q[0], q[1]], s, l: s.Lp * 0.6, nodi: [s.n, s.m] } }) }
    URB.forma = 'cervello'; URB.stese = true; URB.pile = true
  }
  // ── la città viva: niente forma imposta. Ogni luogo sta dove la vita dei cittadini l'ha messo (il territorio della
  // memoria), le strade sono i sentieri che i loro passi hanno consumato: ogni andata e ritorno (le «vie» della vita,
  // pesate da quante volte sono state fatte) cerca il cammino più comodo, e il comodo è dove altri sono già passati.
  // Così i sentieri si raccolgono in vie e le vie in corsi, si piegano attorno alle case, e cambiano ogni giorno con loro. ──
  function cittaViva() {
    const VIu = D.vita, luoghi = VIu?.luoghi ?? [], F = REGIA.scala, t0 = performance.now()
    const ax = D.piazza.x, ay = D.piazza.y, W = (x, y) => [PZ.x + (X(x) - X(ax)) * F, PZ.z + (Z(y) - Z(ay)) * F]; URB.W = W
    const NODI = [], latoK = (n, m) => n < m ? n + '-' + m : m + '-' + n, adj = new Map()
    const strada = (n, m, pts, rango, largo, uso) => { const cum = [0]; for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]))
      const S0 = { k: latoK(n, m), n, m, pts, vis: pts, cumP: cum, Lp: cum[cum.length - 1], a: pts[0], b: pts[pts.length - 1], uso, rango, largo, lati: [[], []], fronti: [[], []], tipo: 'rel' }
      const prima = URB.lati.get(S0.k); if (!prima || prima.Lp > S0.Lp) URB.lati.set(S0.k, S0); URB.strade.push(S0); for (const [a, b] of [[n, m], [m, n]]) { if (!adj.has(a)) adj.set(a, new Set()); adj.get(a).add(b) } return S0 }
    // 1. i luoghi, ognuno al suo posto
    const misure = l => { if (l.tipo === 'fontana') return [52, 52]; if (l.tipo === 'giardino') return [74, 62]; if (l.tipo === 'piazza') return [40, 36]; if (l.tipo === 'confine') return [36, 30]; const S = stanzaDi(l); return S ? [S.W + 4, S.H + 4] : [44, 40] }
    const RP = 105, piazzaL = { id: 'piazza', tipo: 'piazza', x: PZ.x, z: PZ.z, lx: RP * 2, lz: RP * 2, r: RP, ry: 0, w: 1, h: 1, fisso: true, radura: true }; URB.lotti.set('piazza', piazzaL)
    const LOT = [], PUNTI = new Map()
    // le sale non sono edifici: sono radure lastricate al centro del campo delle loro tavole
    const SALE_R = []; for (const c of costr.filter(c => c.tipo === 'capsula' && c.pos?.x != null)) { const [x, z] = W(c.pos.x, c.pos.y), L = { id: 'capsula:' + c.id, tipo: 'sala', x, z, lx: 70, lz: 70, ry: 0, w: 0, h: 0, r: 35, radura: true, q: c.q }; SALE_R.push(L); URB.lotti.set(L.id, L); URB.lotti.set('sala:' + c.q, L) }
    for (const l of luoghi) { if (l.id === 'piazza' || URB.lotti.has(l.id)) continue; const [x, z] = W(l.x, l.y)
      if (l.tipo === 'strada') { PUNTI.set(l.id, { id: l.id, x, z, radura: true, r: 4 }); continue }
      const [lx, lz] = l.tipo === 'sala' ? [118, 96] : misure(l), L = { id: l.id, tipo: l.tipo === 'piazza' ? 'piazzetta' : l.tipo, x, z, lx, lz, ry: 0, w: 1, h: 1, r: Math.min(lx, lz) / 2 }; LOT.push(L); URB.lotti.set(l.id, L) }
    const KPu = D.costruito?.parole ?? {}, PW = Object.entries(KPu).map(([w, q]) => { const [x, z] = W(q.x, q.y); return { w, x, z, q, peso: (q.vett ?? []).reduce((a, b) => a + b, 0), radura: true } }).sort((a, b) => b.peso - a.peso)
    PW.forEach((P, i) => { P.r = 20 + 14 * (1 - i / PW.length) }); const perW = new Map(PW.map(P => [P.w, P]))
    // ogni parola sta in mezzo alle tavole che la nominano: lì la gente la pensa, lì la si trova (così la rete dei concetti
    // si intreccia con la città invece di starle accanto)
    for (const P of PW) { const r = radiceP(P.w); let x = 0, z = 0, n = 0; for (const p of D.punti) if ((p.t ?? '').toLowerCase().includes(r)) { const q = W(p.x, p.y); x += q[0]; z += q[1]; n++ }
      if (n >= 2) { const f = Math.min(1, n / 8); P.x = P.x * (1 - f) + (x / n) * f; P.z = P.z * (1 - f) + (z / n) * f } }
    // i campi delle tavole: dove sono nate tante tavole il terreno si allarga per tenerle tutte stese per terra
    const CAMPI = [], perB = new Map(), AREA = 31 * 36 * REGIA.respiro
    for (const p of D.punti) { const k = Math.round(p.x / 40) + ',' + Math.round(p.y / 40); if (!perB.has(k)) perB.set(k, []); perB.get(k).push(p) }
    for (const ps of perB.values()) { let x = 0, y = 0; for (const p of ps) { x += p.x; y += p.y } const [cx, cz] = W(x / ps.length, y / ps.length); CAMPI.push({ x: cx, z: cz, ps, r: Math.sqrt(ps.length * AREA / Math.PI) + 6, campo: true }) }
    URB.campi = CAMPI
    // i quartieri: le famiglie di parole (propagazione delle etichette sui legami). Ogni campo appartiene alla famiglia
    // della parola che le sue tavole nominano di più; ogni famiglia ha il suo concetto cardine (la parola più pesante)
    { const fam = new Map(PW.map(P => [P.w, P.w])); for (let it = 0; it < 14; it++) for (const P of PW) { const c = new Map(); const conta = Q => c.set(fam.get(Q.w), (c.get(fam.get(Q.w)) ?? 0) + 1 + Q.peso); for (const v of P.q.vicini ?? []) { const Q = perW.get(v); if (Q) conta(Q) } for (const Q of PW) if ((Q.q.vicini ?? []).includes(P.w)) conta(Q); let b = fam.get(P.w), bv = 0; for (const [k, v] of c) if (v > bv) { bv = v; b = k } fam.set(P.w, b) }
      const FAM = new Map(); for (const P of PW) { const f = fam.get(P.w); if (!FAM.has(f)) FAM.set(f, { parole: [], campi: [] }); FAM.get(f).parole.push(P); P.fam = FAM.get(f) }
      for (const F of FAM.values()) { F.parole.sort((a, b) => b.peso - a.peso); F.capo = F.parole[0]; F.capo.capo = true; F.capo.r = Math.max(F.capo.r, 38) }
      const RAD = PW.map(P => ({ P, r: radiceP(P.w) }))
      for (const C of CAMPI) { const c = new Map(); for (const p of C.ps) { const t = (p.t ?? '').toLowerCase(); for (const { P, r } of RAD) if (t.includes(r)) c.set(P.fam, (c.get(P.fam) ?? 0) + 1) } const f = [...c].sort((a, b) => b[1] - a[1])[0]?.[0]; if (f) { C.fam = f; f.campi.push(C) } }
      URB.quartieri = [...FAM.values()].filter(F => F.campi.length || F.parole.length > 1)
      // il colore di ogni parola: la tinta della sua famiglia, più profonda per le parole che pesano di più
      const fams = [...FAM.values()].sort((a, b) => b.parole.length - a.parole.length); const TONI = [0.0, 0.58, 0.08, 0.75, 0.52, 0.9, 0.13, 0.66, 0.03, 0.82]; fams.forEach((F, i) => { F.tono = TONI[i % TONI.length]; F.parole.forEach((P, k) => { P.colore = '#' + new THREE.Color().setHSL(F.tono, 0.55 + 0.2 * (1 - k / Math.max(1, F.parole.length)), 0.4 + 0.14 * (k / Math.max(1, F.parole.length))).getHexString() }) })
      URB.coloreParola = P => P?.colore ?? '#8a8078' }
    // si fanno spazio a vicenda, senza allontanarsi troppo da dove sono nati
    const CORPI = [piazzaL, ...LOT, ...SALE_R, ...PW, ...CAMPI], raggio = C => C.campo ? C.r + 8 : C.radura ? C.r + 16 : Math.hypot(C.lx, C.lz) / 2 + 18
    for (const C of CORPI) { C.x0 = C.x; C.z0 = C.z }
    const CG = 330, cellaC = new Map(); for (let it = 0; it < 120; it++) { cellaC.clear(); CORPI.forEach((C, i) => { const k = Math.floor(C.x / CG) + ',' + Math.floor(C.z / CG); if (!cellaC.has(k)) cellaC.set(k, []); cellaC.get(k).push(i) })
      for (let i = 0; i < CORPI.length; i++) { const Ci = CORPI[i], gi = Math.floor(Ci.x / CG), gj = Math.floor(Ci.z / CG); for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) for (const j of cellaC.get((gi + a) + ',' + (gj + b)) ?? []) { if (j <= i) continue; const A = CORPI[i], B = CORPI[j], dx = B.x - A.x, dz = B.z - A.z, d = Math.hypot(dx, dz) || 0.1, m = raggio(A) + raggio(B)
      if (d < m) { const k = (m - d) / d * 0.5, fa = A.fisso ? 0 : B.fisso ? 2 : 1, fb = B.fisso ? 0 : A.fisso ? 2 : 1; A.x -= dx * k * fa; A.z -= dz * k * fa; B.x += dx * k * fb; B.z += dz * k * fb } } }
      for (const C of CAMPI) { C.x += (C.x0 - C.x) * 0.01; C.z += (C.z0 - C.z) * 0.01 }
      // ogni famiglia si raccoglie: campi e parole tirati verso il centro del loro quartiere
      if (REGIA.quartieri > 0) for (const F of URB.quartieri) { const M = [...F.campi, ...F.parole]; if (M.length < 2) continue; let x = 0, z = 0; for (const C of M) { x += C.x; z += C.z } x /= M.length; z /= M.length; for (const C of M) { C.x += (x - C.x) * REGIA.quartieri; C.z += (z - C.z) * REGIA.quartieri } } }
    // dopo che i campi si sono fatti spazio, ogni parola torna in mezzo ai campi delle tavole che la nominano
    { const campoDi = new Map(); for (const C of CAMPI) for (const p of C.ps) campoDi.set(p.id, C)
      for (const P of PW) { const r = radiceP(P.w); let x = 0, z = 0, n = 0; for (const p of D.punti) if ((p.t ?? '').toLowerCase().includes(r)) { const C = campoDi.get(p.id); if (C) { x += C.x; z += C.z; n++ } } let xs = 0, zs = 0, ws = 0; (P.q.vett ?? []).forEach((v, k) => { const L = URB.lotti.get('sala:' + D.quartieri[k]?.id); if (L && v > 0) { const w = v * v; xs += L.x * w; zs += L.z * w; ws += w } }) // dove la pensano le sale
        if (n >= 2 && ws) { const f = Math.min(0.7, n / 10); P.x = (x / n) * f + (xs / ws) * (1 - f); P.z = (z / n) * f + (zs / ws) * (1 - f) } else if (ws) { P.x = xs / ws; P.z = zs / ws } else if (n >= 2) { P.x = x / n; P.z = z / n } }
      const fermi = [piazzaL, ...LOT, ...SALE_R]; for (let it = 0; it < 60; it++) for (const P of PW) { for (const C of fermi) { const dx = P.x - C.x, dz = P.z - C.z, d = Math.hypot(dx, dz) || 0.1, m = raggio(C) + P.r + 10; if (d < m) { P.x += dx / d * (m - d); P.z += dz / d * (m - d) } }
        for (const Q of PW) { if (Q === P) continue; const dx = P.x - Q.x, dz = P.z - Q.z, d = Math.hypot(dx, dz) || 0.1, m = P.r + Q.r + 24; if (d < m) { P.x += dx / d * (m - d) * 0.5; P.z += dz / d * (m - d) * 0.5 } } } }
    for (const F of URB.quartieri) { if (!F.campi.length) continue; const P = F.capo; let x = 0, z = 0; for (const C of F.campi) { x += C.x; z += C.z } P.x = P.x * 0.4 + x / F.campi.length * 0.6; P.z = P.z * 0.4 + z / F.campi.length * 0.6 }
    // 2. i viaggi: le vie della vita, le parole che si chiamano, le parole e la sala che le pensa
    // un punto di strada non è una meta: chi ci va, va al luogo vero più vicino (così non nascono strade che finiscono nel nulla)
    const METE = [piazzaL, ...LOT, ...SALE_R, ...PW], piuVicino = Pt => { let b = null, bd = Infinity; for (const C of METE) { const d = Math.hypot(C.x - Pt.x, C.z - Pt.z); if (d < bd) { bd = d; b = C } } return b }
    const corpo = id => URB.lotti.get(id) ?? (PUNTI.has(id) ? piuVicino(PUNTI.get(id)) : null), VIAGGI = []
    { const somma = new Map(); for (const [a, b, n] of VIu?.vie ?? []) { const A = corpo(a), B = corpo(b); if (!A || !B || A === B) continue; const k = [METE.indexOf(A), METE.indexOf(B)].sort().join('|'); const V = somma.get(k); if (V) V.w = Math.sqrt(V.w ** 2 + n); else somma.set(k, { A, B, w: Math.sqrt(n) }) } VIAGGI.push(...somma.values()) }
    const vis = new Set(); for (const P of PW) for (const v of P.q.vicini ?? []) { const Q = perW.get(v); if (!Q) continue; const k = [P.w, Q.w].sort().join('|'); if (vis.has(k)) continue; vis.add(k); VIAGGI.push({ A: P, B: Q, w: 2 + 3 * (P.peso + Q.peso), parole: true }) }
    for (const q of D.quartieri) { const L = URB.lotti.get('sala:' + q.id); if (L) for (const w of q.concetti ?? []) { const P = perW.get(w); if (P) VIAGGI.push({ A: L, B: P, w: 3 }) } }
    // chi è rimasto isolato si lega a quello che ha più vicino, finché la città è una sola
    { const tutti = [piazzaL, ...LOT, ...SALE_R, ...PW], idx = new Map(tutti.map((C, i) => [C, i])), pa = tutti.map((_, i) => i), su = i => pa[i] === i ? i : (pa[i] = su(pa[i]))
      for (const V of VIAGGI) pa[su(idx.get(V.A))] = su(idx.get(V.B))
      for (let giro = 0; giro < 400; giro++) { const r0 = su(0), fuori = tutti.filter((_, i) => su(i) !== r0); if (!fuori.length) break; const dentro = tutti.filter((_, i) => su(i) === r0); let best = null
        for (const A of fuori) for (const B of dentro) { const d = Math.hypot(A.x - B.x, A.z - B.z); if (!best || d < best[0]) best = [d, A, B] }
        VIAGGI.push({ A: best[1], B: best[2], w: 1 }); pa[su(idx.get(best[1]))] = su(idx.get(best[2])) } }
    // ogni casa guarda verso chi la frequenta: lì apre la porta
    for (const L of LOT) { let fx = 0, fz = 0; for (const V of VIAGGI) { const O = V.A === L ? V.B : V.B === L ? V.A : null; if (!O) continue; const dx = O.x - L.x, dz = O.z - L.z, d = Math.hypot(dx, dz) || 1; fx += dx / d * V.w; fz += dz / d * V.w }
      if (Math.hypot(fx, fz) < 1e-6) { fx = PZ.x - L.x; fz = PZ.z - L.z } const d = Math.hypot(fx, fz) || 1; fx /= d; fz /= d; L.ry = Math.atan2(fx, fz); L.porta = { p: [L.x + fx * (L.lz / 2 + 10), L.z + fz * (L.lz / 2 + 10)] } }
    const portaDi = C => C.porta?.p ?? [C.x, C.z]
    // 3. il terreno a celle, le case sono ostacoli
    let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity; for (const C of [...CORPI, ...PUNTI.values()]) { const r = C.campo ? C.r : 0; x0 = Math.min(x0, C.x - r); x1 = Math.max(x1, C.x + r); z0 = Math.min(z0, C.z - r); z1 = Math.max(z1, C.z + r) }
    const CE = 15, M = 260; x0 -= M; z0 -= M; x1 += M; z1 += M; const NX = Math.ceil((x1 - x0) / CE), NZ = Math.ceil((z1 - z0) / CE), NN = NX * NZ
    const cella = (x, z) => Math.max(0, Math.min(NZ - 1, Math.floor((z - z0) / CE))) * NX + Math.max(0, Math.min(NX - 1, Math.floor((x - x0) / CE))), centro = c => [x0 + (c % NX + 0.5) * CE, z0 + (Math.floor(c / NX) + 0.5) * CE]
    const muro = new Uint8Array(NN); URB.muro = (x, z) => x >= x0 && z >= z0 && x < x1 && z < z1 && muro[cella(x, z)] === 1
    for (const L of LOT) { const c = Math.cos(L.ry), s = Math.sin(L.ry), R0 = Math.hypot(L.lx, L.lz) / 2 + CE; for (let z = L.z - R0; z <= L.z + R0; z += CE / 2) for (let x = L.x - R0; x <= L.x + R0; x += CE / 2) { const dx = x - L.x, dz = z - L.z, a = dx * c - dz * s, b = dx * s + dz * c; if (Math.abs(a) < L.lx / 2 + 4 && Math.abs(b) < L.lz / 2 + 4) muro[cella(x, z)] = 1 } }
    for (const V of VIAGGI) for (const C of [V.A, V.B]) muro[cella(...portaDi(C))] = 0
    // nei campi di tavole si cammina male: i sentieri ci girano attorno
    const pena = new Float32Array(NN).fill(1); for (const C of CAMPI) { const R0 = C.r - 4; for (let z = C.z - R0; z <= C.z + R0; z += CE) for (let x = C.x - R0; x <= C.x + R0; x += CE) if (Math.hypot(x - C.x, z - C.z) < R0) pena[cella(x, z)] = 8 }
    // 4. i passi: ognuno cerca il cammino più comodo, e consuma il terreno dove passa
    const usura = new Float32Array(NN), traffico = new Float32Array(NN), gg = new Float32Array(NN), da = new Int32Array(NN), timbro = new Int32Array(NN), chiusa = new Int32Array(NN); let T = 0
    const ws = VIAGGI.map(V => V.w).sort((a, b) => a - b), KU = (ws[Math.floor(ws.length / 2)] ?? 1) * 3
    const costo = c => Math.max(0.2, 1 / (1 + usura[c] / KU)) * pena[c]
    const DIR = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, Math.SQRT2], [1, -1, Math.SQRT2], [-1, 1, Math.SQRT2], [-1, -1, Math.SQRT2]]
    const H = [], push = (f, c) => { H.push([f, c]); let i = H.length - 1; while (i > 0) { const p = (i - 1) >> 1; if (H[p][0] <= H[i][0]) break; [H[p], H[i]] = [H[i], H[p]]; i = p } }
    const pop = () => { const t = H[0], e = H.pop(); if (H.length) { H[0] = e; let i = 0; for (;;) { const l = 2 * i + 1, r = l + 1; let m = i; if (l < H.length && H[l][0] < H[m][0]) m = l; if (r < H.length && H[r][0] < H[m][0]) m = r; if (m === i) break; [H[m], H[i]] = [H[i], H[m]]; i = m } } return t }
    const cammina = (a, b) => { T++; H.length = 0; const [bx, bz] = [b % NX, Math.floor(b / NX)], hh = c => Math.hypot(c % NX - bx, Math.floor(c / NX) - bz) * 0.42
      timbro[a] = T; gg[a] = 0; da[a] = -1; push(hh(a), a)
      while (H.length) { const [, c] = pop(); if (chiusa[c] === T) continue; chiusa[c] = T; if (c === b) break; const cx = c % NX, cz = Math.floor(c / NX)
        for (const [dx, dz, l] of DIR) { const nx = cx + dx, nz = cz + dz; if (nx < 0 || nz < 0 || nx >= NX || nz >= NZ) continue; const n = nz * NX + nx; if (muro[n] && n !== b) continue
          if (dx && dz && (muro[cz * NX + nx] || muro[nz * NX + cx])) continue
          const g = gg[c] + l * (costo(c) + costo(n)) / 2; if (timbro[n] !== T || g < gg[n]) { timbro[n] = T; gg[n] = g; da[n] = c; push(g + hh(n), n) } } }
      if (timbro[b] !== T) return null; const via = [b]; let k = b; while (da[k] >= 0) { k = da[k]; via.push(k) } return via.reverse() }
    VIAGGI.sort((a, b) => b.w - a.w)
    for (let giro = 0; giro < 2; giro++) { if (giro) for (let i = 0; i < NN; i++) usura[i] *= 0.5
      for (const V of VIAGGI) { const via = cammina(cella(...portaDi(V.A)), cella(...portaDi(V.B))); if (!via) continue; V.via = via
        for (const c of via) { usura[c] += V.w; const cx = c % NX, cz = Math.floor(c / NX); for (const [dx, dz] of DIR.slice(0, 4)) { const n = (cz + dz) * NX + cx + dx; if (n >= 0 && n < NN) usura[n] += V.w * 0.25 } } } }
    for (const V of VIAGGI) if (V.via) for (const c of V.via) traffico[c] += V.w
    // 5. dai passi alle strade: dove i sentieri si incontrano c'è un incrocio, tra due incroci una strada
    // le celle fini si raccolgono in celle tre volte più larghe: i sentieri paralleli e vicini diventano una strada sola;
    // ogni incrocio sta nel baricentro dei passi che ci sono passati (niente griglia)
    const G3 = 4, NX3 = Math.ceil(NX / G3), grossa = c => Math.floor(Math.floor(c / NX) / G3) * NX3 + Math.floor((c % NX) / G3)
    const bar = new Map(); for (let c = 0; c < NN; c++) if (traffico[c] > 0) { const g = grossa(c), [x, z] = centro(c), w = traffico[c], B = bar.get(g) ?? [0, 0, 0]; B[0] += x * w; B[1] += z * w; B[2] += w; bar.set(g, B) }
    const centroG = g => { const B = bar.get(g); return B ? [B[0] / B[2], B[1] / B[2]] : [0, 0] }, trafG = new Map(); for (const [g, B] of bar) trafG.set(g, B[2])
    const vicine = new Map(), lega = (a, b) => { if (a === b) return; if (!vicine.has(a)) vicine.set(a, new Set()); if (!vicine.has(b)) vicine.set(b, new Set()); vicine.get(a).add(b); vicine.get(b).add(a) }
    // ogni passo tra due celle grosse pesa quanto i viaggi che l'hanno fatto; poi si tiene l'ossatura (l'albero dei passi
    // più battuti, che tiene insieme tutto) e le scorciatoie solo dove fanno davvero risparmiare strada
    const capi = new Set(), pesoE = new Map(), ekG = (a, b) => a < b ? a + ':' + b : b + ':' + a
    for (const V of VIAGGI) if (V.via) { const gv = []; for (const c of V.via) { const g = grossa(c); if (gv[gv.length - 1] !== g) gv.push(g) } capi.add(gv[0]); capi.add(gv[gv.length - 1]); for (let i = 1; i < gv.length; i++) { const k = ekG(gv[i - 1], gv[i]); pesoE.set(k, (pesoE.get(k) ?? 0) + V.w) } }
    const archi = [...pesoE].map(([k, w]) => { const [a, b] = k.split(':').map(Number), [ax_, az_] = centroG(a), [bx_, bz_] = centroG(b); return { a, b, w, l: Math.hypot(ax_ - bx_, az_ - bz_) } }).sort((p, q) => q.w - p.w)
    { const pa = new Map(), su = i => { let r = i; while (pa.has(r) && pa.get(r) !== r) r = pa.get(r); return r }, resto = []
      for (const E of archi) { const ra = su(E.a), rb = su(E.b); if (ra !== rb) { pa.set(ra, rb); if (!pa.has(rb)) pa.set(rb, rb); lega(E.a, E.b) } else resto.push(E) }
      const wMin = (archi[Math.floor(archi.length * 0.3)]?.w ?? 0)
      const giro = (a, b, lim) => { const dist = new Map([[a, 0]]), Hq = [[0, a]]; while (Hq.length) { Hq.sort((p, q) => q[0] - p[0]); const [d, n] = Hq.pop(); if (n === b) return d; if (d > dist.get(n) || d > lim) continue; for (const m of vicine.get(n) ?? []) { const [nx_, nz_] = centroG(n), [mx_, mz_] = centroG(m), nd = d + Math.hypot(nx_ - mx_, nz_ - mz_); if (nd < (dist.get(m) ?? Infinity)) { dist.set(m, nd); Hq.push([nd, m]) } } } return Infinity }
      for (const E of resto) { if (E.w < wMin) continue; if (giro(E.a, E.b, E.l * 3.2) > E.l * 3) lega(E.a, E.b) } }
    // i triangoli si sciolgono: se due celle legate hanno anche un vicino comune, il lato più lungo se ne va
    for (let giro = 0; giro < 3; giro++) for (const [a, S] of vicine) for (const b of [...S]) { if (a > b || !S.has(b)) continue; const [ax_, az_] = centroG(a), [bx_, bz_] = centroG(b), dab = Math.hypot(ax_ - bx_, az_ - bz_)
      for (const c of S) if (c !== b && vicine.get(b)?.has(c)) { const [cx_, cz_] = centroG(c); if (dab > Math.hypot(ax_ - cx_, az_ - cz_) && dab > Math.hypot(bx_ - cx_, bz_ - cz_)) { S.delete(b); vicine.get(b).delete(a); break } } }
    // i rami morti (che non portano a nessuno) seccano
    for (let cambiato = true; cambiato;) { cambiato = false; for (const [c, S] of vicine) if (S.size <= 1 && !capi.has(c)) { for (const n of S) vicine.get(n)?.delete(c); vicine.delete(c); cambiato = true } }
    const nodoDi = new Map(), nodo = g => { if (!nodoDi.has(g)) { nodoDi.set(g, NODI.length); NODI.push(centroG(g)) } return nodoDi.get(g) }
    const eNodo = c => capi.has(c) || (vicine.get(c)?.size ?? 0) !== 2
    const fatti = new Set(), ek = (a, b) => a < b ? a + ':' + b : b + ':' + a, catene = []
    for (const [c] of vicine) if (eNodo(c)) for (const n of vicine.get(c)) { if (fatti.has(ek(c, n))) continue; const ch = [c]; let p = c, q = n; fatti.add(ek(p, q))
      while (!eNodo(q)) { ch.push(q); const nx = [...vicine.get(q)].find(r => r !== p); if (nx == null || fatti.has(ek(q, nx))) break; fatti.add(ek(q, nx)); p = q; q = nx } ch.push(q); catene.push(ch) }
    for (const [c] of vicine) for (const n of vicine.get(c)) if (!fatti.has(ek(c, n))) { capi.add(c); const ch = [c]; let p = c, q = n; fatti.add(ek(p, q)); while (q !== c && !capi.has(q)) { ch.push(q); const nx = [...vicine.get(q)].find(r => r !== p && !fatti.has(ek(q, r))); if (nx == null) break; fatti.add(ek(q, nx)); p = q; q = nx } ch.push(q); catene.push(ch) }
    const dritta = (P, eps = 14) => { if (P.length < 3) return P; const [a, b] = [P[0], P[P.length - 1]], dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz) || 1; let im = 0, dm = 0
      for (let i = 1; i < P.length - 1; i++) { const d = Math.abs((P[i][0] - a[0]) * dz - (P[i][1] - a[1]) * dx) / L; if (d > dm) { dm = d; im = i } } return dm < eps ? [a, b] : [...dritta(P.slice(0, im + 1), eps).slice(0, -1), ...dritta(P.slice(im), eps)] }
    const morbida = pts0 => { let P = dritta(pts0); if (P.length === 2) { const [a, b] = P; P = [a, [(a[0] * 2 + b[0]) / 3, (a[1] * 2 + b[1]) / 3], [(a[0] + b[0] * 2) / 3, (a[1] + b[1] * 2) / 3], b] } for (let k = 0; k < 3; k++) { if (P.length < 3) break; const Q = [P[0]]; for (let i = 0; i < P.length - 1; i++) { const a = P[i], b = P[i + 1]; Q.push([a[0] * 0.75 + b[0] * 0.25, a[1] * 0.75 + b[1] * 0.25], [a[0] * 0.25 + b[0] * 0.75, a[1] * 0.25 + b[1] * 0.75]) } Q.push(P[P.length - 1]); P = Q } return P }
    const tr = catene.map(ch => ch.reduce((a, c) => a + (trafG.get(c) ?? 0), 0) / ch.length / G3), ord = tr.slice().sort((a, b) => a - b), q85 = ord[Math.floor(ord.length * 0.85)] ?? 0, q55 = ord[Math.floor(ord.length * 0.55)] ?? 0, tmax = ord[ord.length - 1] || 1
    catene.forEach((ch, i) => { const t = tr[i], rango = t >= q85 ? 'corso' : t >= q55 ? 'via' : 'sentiero', largo = (rango === 'sentiero' ? 4.5 + 2 * Math.sqrt(t / tmax) : 6 + 7 * Math.sqrt(t / tmax)) * REGIA.strade
      strada(nodo(ch[0]), nodo(ch[ch.length - 1]), morbida(ch.map(centroG)), rango, largo, t) })
    // 6. porte, parole, piazza agganciate ai loro incroci
    const rete = new Set(); for (const s of URB.strade) { rete.add(s.n); rete.add(s.m) }
    const aggancia = C => { const c = grossa(cella(...portaDi(C))); return nodoDi.has(c) ? nodoDi.get(c) : null }
    URB.nodoXZ = n => NODI[n]; URB.latoK = latoK; URB.inRete = rete
    URB.nodoVicino = (x, z) => { let best = null, bd = Infinity; for (const n of rete) { const d = Math.hypot(NODI[n][0] - x, NODI[n][1] - z); if (d < bd) { bd = d; best = n } } return best }
    // ogni porta ha il suo vialetto fino alla strada più vicina, e la strada continua fino al primo incrocio: si entra davvero
    const STR0 = URB.strade.slice(), vialetto = (da, verso) => { let best = null
      for (const S0 of STR0) for (let i = 0; i < S0.pts.length; i++) { const q = S0.pts[i], d = Math.hypot(q[0] - verso[0], q[1] - verso[1]); if (!best || d < best.d) best = { d, S0, i } }
      if (!best) return null; const { S0, i } = best, verso0 = S0.cumP[i] < S0.Lp / 2, coda = verso0 ? S0.pts.slice(0, i + 1).reverse() : S0.pts.slice(i), nFine = verso0 ? S0.n : S0.m
      const n0 = NODI.length; NODI.push(da[0]); const pts = [...da, ...coda]; const S1 = strada(n0, nFine, pts, 'sentiero', 5, 0); S1.tipo = 'vialetto'; rete.add(n0); return n0 }
    for (const L of [piazzaL, ...LOT, ...SALE_R]) { let n
      if (L.radura) n = vialetto([[L.x, L.z]], [L.x, L.z]) ?? URB.nodoVicino(L.x, L.z)
      else { const fx = Math.sin(L.ry), fz = Math.cos(L.ry), soglia = [L.x + fx * (L.lz / 2 - 2), L.z + fz * (L.lz / 2 - 2)], fuori = portaDi(L); n = vialetto([soglia, fuori], fuori) ?? URB.nodoVicino(...fuori); L.porta = { p: soglia, nodi: [n] }; continue }
      L.porta = { p: [L.x, L.z], nodi: [n] } }
    URB.parole = new Map(); for (const P of PW) { P.n = vialetto([[P.x, P.z]], [P.x, P.z]) ?? URB.nodoVicino(P.x, P.z); URB.parole.set(P.w, P) }
    // i tratti che non portano a nessuna porta seccano (niente vicoli ciechi senza ragione)
    { const porte = new Set([...[piazzaL, ...LOT, ...SALE_R].flatMap(L => L.porta?.nodi ?? []), ...PW.map(P => P.n)])
      for (let cambiato = true; cambiato;) { cambiato = false; const deg = new Map(); for (const S0 of URB.strade) { deg.set(S0.n, (deg.get(S0.n) ?? 0) + 1); deg.set(S0.m, (deg.get(S0.m) ?? 0) + 1) }
        const resta = URB.strade.filter(S0 => !((deg.get(S0.n) === 1 && !porte.has(S0.n)) || (deg.get(S0.m) === 1 && !porte.has(S0.m)))); if (resta.length < URB.strade.length) { cambiato = true; URB.strade.length = 0; URB.strade.push(...resta) } }
      URB.lati.clear(); adj.clear(); rete.clear(); for (const S0 of URB.strade) { const pr = URB.lati.get(S0.k); if (!pr || pr.Lp > S0.Lp) URB.lati.set(S0.k, S0); for (const [a, b] of [[S0.n, S0.m], [S0.m, S0.n]]) { if (!adj.has(a)) adj.set(a, new Set()); adj.get(a).add(b) } rete.add(S0.n); rete.add(S0.m) } }
    for (const [id, Pt] of PUNTI) { const n = aggancia(Pt) ?? URB.nodoVicino(Pt.x, Pt.z); URB.lotti.set(id, { id, tipo: 'strada', x: NODI[n][0], z: NODI[n][1], lx: 20, lz: 20, r: 10, w: 0, h: 0, porta: { p: NODI[n], nodi: [n] } }) }
    // i cammini degli abitanti, sulla rete che hanno consumato
    const dijkstra = (daN, aN, cst) => { const dist = new Map(), prev = new Map(), mete = new Set(aN), Hq = []; const pu = (n, d) => { Hq.push([d, n]); let i = Hq.length - 1; while (i > 0) { const p = (i - 1) >> 1; if (Hq[p][0] <= Hq[i][0]) break; [Hq[p], Hq[i]] = [Hq[i], Hq[p]]; i = p } }
      const po = () => { const t = Hq[0], e = Hq.pop(); if (Hq.length) { Hq[0] = e; let i = 0; for (;;) { const l = 2 * i + 1, r = l + 1; let m = i; if (l < Hq.length && Hq[l][0] < Hq[m][0]) m = l; if (r < Hq.length && Hq[r][0] < Hq[m][0]) m = r; if (m === i) break; [Hq[m], Hq[i]] = [Hq[i], Hq[m]]; i = m } } return t }
      for (const n of daN) { dist.set(n, 0); pu(n, 0) }
      while (Hq.length) { const [d, n] = po(); if (d > dist.get(n)) continue; if (mete.has(n)) { const via = [n]; let k = n; while (prev.has(k)) { k = prev.get(k); via.push(k) } return via.reverse() }
        for (const m of adj.get(n) ?? []) { const c = cst(n, m); if (!isFinite(c)) continue; const nd = d + c; if (nd < (dist.get(m) ?? Infinity)) { dist.set(m, nd); prev.set(m, n); pu(m, nd) } } }
      return null }
    const costoPiedi = (n, m) => { const S0 = URB.lati.get(latoK(n, m)); return S0 ? S0.Lp : Infinity }
    const lungo = via => { const out = []; for (let k = 1; k < via.length; k++) { const S0 = URB.lati.get(latoK(via[k - 1], via[k])); if (!S0) continue; const p = S0.n === via[k - 1] ? S0.pts : S0.pts.slice().reverse(); out.push(...(out.length ? p.slice(1) : p)) } return out }
    URB.traNodi = (a, b) => { const via = dijkstra([a], [b], costoPiedi); return via ? lungo(via) : [NODI[b]] }
    URB.percorso = (A, B) => { const k = A.id + '>' + B.id; if (URB.percorsi.has(k)) return URB.percorsi.get(k); let pts
      if (A === B) pts = [A.porta.p]; else { const via = dijkstra(A.porta.nodi, B.porta.nodi, costoPiedi); pts = via ? [A.porta.p, ...lungo(via), B.porta.p] : [A.porta.p, B.porta.p] }
      URB.percorsi.set(k, pts); return pts }
    URB.relazioni = VIAGGI.filter(V => V.parole).map(V => ({ A: V.A.w, B: V.B.w, via: dijkstra([V.A.n], [V.B.n], costoPiedi) ?? [V.A.n, V.B.n], peso: V.w }))
    URB.forma = 'viva'; URB.stese = true; URB.pile = true
    console.log('[viva]', LOT.length, 'luoghi', VIAGGI.length, 'viaggi', URB.strade.length, 'strade', NX + '×' + NZ, Math.round(performance.now() - t0) + 'ms')
  }
  // ── la città come un'unica tavola: una gabbia a colonne, come una pagina. Ogni famiglia di concetti è una sezione
  // (il titolo, le case e le sale di chi ci pensa, un filetto, le tavole in file sotto le loro parole); in testa la
  // testata con la piazza e i luoghi di tutti. Le strade sono i margini bianchi tra le sezioni. La gabbia la tiene il
  // redattore, ma cosa sta in ogni sezione, quanto è grande e chi sta vicino a chi lo decidono ogni giorno gli abitanti. ──
  function cittaPagina() {
    const VIu = D.vita, luoghi = VIu?.luoghi ?? [], t0 = performance.now()
    const KPu = D.costruito?.parole ?? {}, PW = Object.entries(KPu).map(([w, q]) => ({ w, q, peso: (q.vett ?? []).reduce((a, b) => a + b, 0), r: 0 })).sort((a, b) => b.peso - a.peso), perW = new Map(PW.map(P => [P.w, P]))
    // le famiglie di parole (propagazione delle etichette sui legami)
    const fam = new Map(PW.map(P => [P.w, P.w])); for (let it = 0; it < 14; it++) for (const P of PW) { const c = new Map(); for (const v of P.q.vicini ?? []) { const Q = perW.get(v); if (Q) c.set(fam.get(v), (c.get(fam.get(v)) ?? 0) + 1 + Q.peso) } for (const Q of PW) if ((Q.q.vicini ?? []).includes(P.w)) c.set(fam.get(Q.w), (c.get(fam.get(Q.w)) ?? 0) + 1 + Q.peso); let b = fam.get(P.w), bv = 0; for (const [k, v] of c) if (v > bv) { bv = v; b = k } fam.set(P.w, b) }
    const FAM = new Map(); for (const P of PW) { const f = fam.get(P.w); if (!FAM.has(f)) FAM.set(f, { parole: [], tavole: new Map(), luoghi: [], legami: new Map() }); FAM.get(f).parole.push(P) }
    for (const F of FAM.values()) { F.parole.sort((a, b) => b.peso - a.peso); F.capo = F.parole[0]; F.peso = F.parole.reduce((a, P) => a + P.peso, 0) }
    // le tavole: sotto la parola più pesante che nominano; le altre sotto la sala del loro quartiere
    const PAR = PW.map(P => ({ P, r: radiceP(P.w) })), parolaQ = new Map(); for (const q of D.quartieri) { let b = null; for (const w of q.concetti ?? []) { const P = perW.get(w); if (P && (!b || P.peso > b.peso)) b = P } parolaQ.set(q.id, b) }
    const famDiP = p => { const t = (p.t ?? '').toLowerCase(), m = PAR.filter(x => t.includes(x.r)).sort((a, b) => b.P.peso - a.P.peso)[0]?.P ?? parolaQ.get(p.q) ?? PW[0]; return m }
    for (const p of D.punti) { const P = famDiP(p), F = FAM.get(fam.get(P.w)); if (!F.tavole.has(P.w)) F.tavole.set(P.w, []); F.tavole.get(P.w).push(p) }
    // i luoghi: le sale nella famiglia dei loro concetti, le case dove abita il loro pensiero (la sala che frequentano di più), i confini con la prima sala
    const famDiLuogo = new Map(), salaFam = q => { const P = parolaQ.get(q); return P ? fam.get(P.w) : null }
    for (const l of luoghi) if (l.tipo === 'sala') famDiLuogo.set(l.id, salaFam(+l.id.split(':')[1]))
    const freq = new Map(); for (const [a, b, n] of VIu?.vie ?? []) for (const [x, y] of [[a, b], [b, a]]) { if (!famDiLuogo.has(y)) continue; const k = freq.get(x) ?? new Map(); k.set(famDiLuogo.get(y), (k.get(famDiLuogo.get(y)) ?? 0) + n); freq.set(x, k) }
    const COMUNI = new Set(['piazza', 'mensa', 'biblioteca', 'bottega', 'officina', 'osservatorio', 'archivio', 'assemblea', 'guardaroba', 'fontana', 'giardino']), testata = []
    for (const l of luoghi) { if (l.tipo === 'strada') continue; if (COMUNI.has(l.tipo) || (l.tipo === 'piazza')) { testata.push(l); continue }
      let f = famDiLuogo.get(l.id); if (!f && l.tipo === 'confine') f = salaFam(+String(l.id).split(':')[1]?.split('|')[0])
      if (!f) { const k = freq.get(l.id); if (k) f = [...k].sort((a, b) => b[1] - a[1])[0]?.[0] }
      if (!f) f = [...FAM.keys()][hashN0(l.id) % FAM.size]; const F = FAM.get(f) ?? [...FAM.values()][0]; F.luoghi.push(l) }
    // i legami tra famiglie (per metterle vicine)
    for (const P of PW) for (const v of P.q.vicini ?? []) { const a = fam.get(P.w), b = fam.get(v); if (b && a !== b) { FAM.get(a).legami.set(b, (FAM.get(a).legami.get(b) ?? 0) + 1); FAM.get(b).legami.set(a, (FAM.get(b).legami.get(a) ?? 0) + 1) } }
    // ── la gabbia
    const C = 230, G = 56, TW = 20, TH = 25, GX = 6, GZ = 8, TITOLO = 70
    const misure = l => { if (l.tipo === 'fontana') return [52, 52]; if (l.tipo === 'giardino') return [74, 62]; if (l.tipo === 'piazza') return [40, 36]; if (l.tipo === 'confine') return [36, 30]; const S = stanzaDi(l); return S ? [S.W + 4, S.H + 4] : [44, 40] }
    const sezioni = [...FAM.entries()].map(([k, F]) => { const n = [...F.tavole.values()].reduce((a, L) => a + L.length, 0); return { k, F, n } }).filter(S0 => S0.n || S0.F.luoghi.length)
    for (const S0 of sezioni) { S0.span = S0.n > 220 ? 4 : S0.n > 110 ? 3 : S0.n > 36 ? 2 : 1; S0.W = S0.span * C + (S0.span - 1) * G
      // le case in fila (si va a capo), poi le tavole in file per parola
      let x = 0, z = TITOLO, hRiga = 0; S0.posti = []
      for (const l of S0.F.luoghi.slice().sort((a, b) => (a.tipo === 'sala' ? 0 : 1) - (b.tipo === 'sala' ? 0 : 1))) { const [lx, lz] = misure(l); if (x && x + lx > S0.W) { x = 0; z += hRiga + 14; hRiga = 0 } S0.posti.push({ l, x: x + lx / 2, z: z + lz / 2, lx, lz }); x += lx + 12; hRiga = Math.max(hRiga, lz) }
      z += hRiga + (hRiga ? 26 : 0); S0.filetto = z - 13; S0.tav = []; S0.sotto = []
      const perRiga = Math.max(1, Math.floor((S0.W + GX) / (TW + GX)))
      for (const [w, ps] of [...S0.F.tavole.entries()].sort((a, b) => (perW.get(b[0])?.peso ?? 0) - (perW.get(a[0])?.peso ?? 0))) { ps.sort((a, b) => (b.i ?? 0) - (a.i ?? 0)); S0.sotto.push({ w, x: 0, z, n: ps.length }); z += 12
        ps.forEach((p, i) => S0.tav.push({ p, x: (i % perRiga) * (TW + GX) + TW / 2, z: z + Math.floor(i / perRiga) * (TH + GZ) + TH / 2 })); z += Math.ceil(ps.length / perRiga) * (TH + GZ) + 10 }
      S0.H = z + 10 }
    // l'ordine: dalla famiglia più grande, ogni volta quella più legata alle già messe
    const ordine = [], resto = sezioni.slice().sort((a, b) => b.n - a.n); ordine.push(resto.shift()); while (resto.length) { let bi = 0, bv = -1; resto.forEach((S0, i) => { let v = 0; for (const O2 of ordine) v += S0.F.legami.get(O2.k) ?? 0; v = v * 1000 + S0.n; if (v > bv) { bv = v; bi = i } }); ordine.push(resto.splice(bi, 1)[0]) }
    const area = sezioni.reduce((a, S0) => a + (S0.W + G) * (S0.H + G), 0), NC = Math.max(4, Math.round(Math.sqrt(area * 1.25) / (C + G)))
    // la testata, larga quanto la pagina: il nome, la piazza in mezzo, i luoghi di tutti ai lati
    const LARGA = NC * C + (NC - 1) * G, RP = 105, posTest = []; { const altri = testata.filter(l => l.id !== 'piazza'), lim = Math.min(LARGA / 2 - RP - 50, 2 * C + G)
      for (const [lista, verso] of [[altri.filter((_, i) => i % 2 === 0), 1], [altri.filter((_, i) => i % 2 === 1), -1]]) { let x = 0, z = 40, hR = 0
        for (const l of lista) { const [lx, lz] = misure(l); if (x && x + lx > lim) { x = 0; z += hR + 16; hR = 0 } posTest.push({ l, x: verso > 0 ? LARGA / 2 + RP + 40 + x + lx / 2 : LARGA / 2 - RP - 40 - x - lx / 2, z: z + lz / 2, lx, lz }); x += lx + 16; hR = Math.max(hR, lz) } } }
    const HT = Math.max(2 * RP + 120, ...posTest.map(P0 => P0.z + P0.lz / 2 + 20))
    const colH = new Array(NC).fill(HT + G)
    for (const S0 of ordine) { const k = Math.min(S0.span, NC); let bj = 0, by = Infinity; for (let j = 0; j + k <= NC; j++) { const y = Math.max(...colH.slice(j, j + k)); if (y < by - 1) { by = y; bj = j } } S0.x0 = bj * (C + G); S0.z0 = by; for (let j = bj; j < bj + k; j++) colH[j] = by + S0.H + G; if (k < S0.span) { S0.W = k * C + (k - 1) * G } }
    const ALTA = Math.max(...colH) - G, ox = -LARGA / 2, oz = -ALTA / 2
    // ── i lotti
    const LOT = [], mettiLotto = (l, x, z, lx, lz, ry) => { const L = { id: l.id, tipo: l.tipo === 'piazza' ? 'piazzetta' : l.tipo, x: x + ox, z: z + oz, lx, lz, ry, w: 1, h: 1, r: Math.min(lx, lz) / 2 }; LOT.push(L); URB.lotti.set(L.id, L); return L }
    const piazzaL = { id: 'piazza', tipo: 'piazza', x: ox + LARGA / 2, z: oz + RP + 60, lx: RP * 2, lz: RP * 2, r: RP, ry: 0, w: 1, h: 1, radura: true }; URB.lotti.set('piazza', piazzaL)
    for (const P0 of posTest) mettiLotto(P0.l, P0.x, P0.z, P0.lx, P0.lz, Math.PI)
    const caps = new Map(costr.filter(c => c.tipo === 'capsula').map(c => [c.q, c]))
    for (const S0 of ordine) for (const P0 of S0.posti) { const L = mettiLotto(P0.l, S0.x0 + P0.x, S0.z0 + P0.z, P0.lx, P0.lz, Math.PI); if (P0.l.tipo === 'sala') { const q = +P0.l.id.split(':')[1], c = caps.get(q); URB.lotti.set('sala:' + q, L); if (c) URB.lotti.set('capsula:' + c.id, L) } }
    // le tavole, i titoli, i fondi delle sezioni
    URB.tavPosti = new Map(); URB.titoli = []; URB.sezioni = []
    for (const S0 of ordine) { for (const T of S0.tav) URB.tavPosti.set(T.p.id, { x: S0.x0 + T.x + ox, z: S0.z0 + T.z + oz, ry: 0 })
      URB.titoli.push({ testo: S0.F.capo.w, x: S0.x0 + ox, z: S0.z0 + oz + 30, alto: 34, peso: 700, sx: true, sotto: `${S0.F.parole.length} parole · ${S0.n} tavole` })
      for (const s of S0.sotto) URB.titoli.push({ testo: s.w + ' · ' + s.n, x: S0.x0 + ox, z: S0.z0 + s.z + oz + 6, alto: 6, peso: 600, sx: true })
      URB.sezioni.push({ x0: S0.x0 + ox, z0: S0.z0 + oz, x1: S0.x0 + S0.W + ox, z1: S0.z0 + S0.H + oz, filetto: S0.z0 + S0.filetto + oz, F: S0.F }) }
    URB.titoli.push({ testo: D.nome ?? 'La città', x: ox, z: oz + 40, alto: 40, peso: 800, sx: true, sotto: `giornata ${D.giorno ?? ''} · ${D.punti.length} tavole · ${D.abitanti.length} abitanti` })
    // le parole: il loro posto è il titolo (o la riga) che le nomina
    URB.parole = new Map(); for (const S0 of ordine) for (const P of S0.F.parole) { const s = S0.sotto.find(x => x.w === P.w); P.x = S0.x0 + ox + (s ? 40 : 60); P.z = S0.z0 + oz + (s ? s.z : 30); P.n = null; URB.parole.set(P.w, P) }
    // ── le strade: i margini attorno a ogni sezione e alla testata, uniti in una rete
    const rett = [[0, 0, LARGA, HT], ...ordine.map(S0 => [S0.x0, S0.z0, S0.x0 + S0.W, S0.z0 + S0.H])], g2 = G / 2
    const vert = new Map(), oriz = new Map(), segno = (M, k, a, b) => { const kk = Math.round(k); if (!M.has(kk)) M.set(kk, []); M.get(kk).push([Math.min(a, b), Math.max(a, b)]) }
    for (const [a, b, c, d] of rett) { segno(vert, a - g2, b - g2, d + g2); segno(vert, c + g2, b - g2, d + g2); segno(oriz, b - g2, a - g2, c + g2); segno(oriz, d + g2, a - g2, c + g2) }
    const unisci = M => { for (const [k, L] of M) { L.sort((p, q) => p[0] - q[0]); const out = []; for (const I of L) { const u = out[out.length - 1]; if (u && I[0] <= u[1] + 1) u[1] = Math.max(u[1], I[1]); else out.push([...I]) } M.set(k, out) } }; unisci(vert); unisci(oriz)
    const NODI = [], chiave = new Map(), nodo = (x, z) => { const k = Math.round(x) + ',' + Math.round(z); if (!chiave.has(k)) { chiave.set(k, NODI.length); NODI.push([x + ox, z + oz]) } return chiave.get(k) }
    const punti = new Map() // per ogni linea, i punti dove si spezza
    const su = (M, k, I) => { const key = M === vert ? 'v' + k + ':' + I[0] : 'o' + k + ':' + I[0]; if (!punti.has(key)) punti.set(key, { M, k, I, t: new Set([I[0], I[1]]) }); return punti.get(key) }
    for (const [x, Lv] of vert) for (const Iv of Lv) for (const [z, Lo] of oriz) for (const Io of Lo) if (x >= Io[0] - 1 && x <= Io[1] + 1 && z >= Iv[0] - 1 && z <= Iv[1] + 1) { su(vert, x, Iv).t.add(z); su(oriz, z, Io).t.add(x) }
    for (const [x, Lv] of vert) for (const Iv of Lv) su(vert, x, Iv); for (const [z, Lo] of oriz) for (const Io of Lo) su(oriz, z, Io)
    const ARCHI = []; for (const { M, k, t } of punti.values()) { const v = [...t].sort((a, b) => a - b); for (let i = 1; i < v.length; i++) { if (v[i] - v[i - 1] < 1) continue; const A = M === vert ? nodo(k, v[i - 1]) : nodo(v[i - 1], k), B = M === vert ? nodo(k, v[i]) : nodo(v[i], k); ARCHI.push([A, B]) } }
    // i vialetti: dalla porta dritti al margine più vicino (spezzando quel tratto di strada)
    const proietta = (x, z) => { let b = null; ARCHI.forEach((E, i) => { const [ax, az] = NODI[E[0]], [bx, bz] = NODI[E[1]], dx = bx - ax, dz = bz - az, L2 = dx * dx + dz * dz || 1, t = Math.max(0.02, Math.min(0.98, ((x - ax) * dx + (z - az) * dz) / L2)), px = ax + dx * t, pz = az + dz * t, d = Math.hypot(px - x, pz - z); if (!b || d < b.d) b = { d, i, px, pz } }); return b }
    const aggancia = (x, z, vial) => { const b = proietta(x, z); if (!b) return null; const [A, B] = ARCHI[b.i], P = NODI.length; NODI.push([b.px, b.pz]); ARCHI.splice(b.i, 1, [A, P], [P, B]); if (vial) { const D0 = NODI.length; NODI.push([x, z]); ARCHI.push([D0, P, 'vialetto']); return D0 } return P }
    for (const L of [piazzaL, ...LOT]) { const fx = Math.sin(L.ry), fz = Math.cos(L.ry), d = L.lz / 2 + 2, porta = [L.x + fx * d, L.z + fz * d], n = L === piazzaL ? aggancia(L.x, L.z - RP, false) : aggancia(porta[0], porta[1], true); L.porta = { p: L === piazzaL ? [L.x, L.z] : [L.x + fx * (L.lz / 2 - 2), L.z + fz * (L.lz / 2 - 2)], nodi: [n] } }
    for (const P of PW) if (URB.parole.has(P.w)) P.n = aggancia(P.x, P.z, false)
    for (const l of luoghi.filter(l => l.tipo === 'strada')) { const n = piazzaL.porta.nodi[0]; URB.lotti.set(l.id, { id: l.id, tipo: 'strada', x: NODI[n][0], z: NODI[n][1], lx: 20, lz: 20, r: 10, w: 0, h: 0, porta: { p: NODI[n], nodi: [n] } }) }
    // dalle linee alle strade (quelle della testata e del bordo più larghe)
    const latoK = (n, m) => n < m ? n + '-' + m : m + '-' + n, adj = new Map()
    for (const [a, b, tipo] of ARCHI) { const pts = [NODI[a], NODI[b]], L = Math.hypot(pts[1][0] - pts[0][0], pts[1][1] - pts[0][1]); if (L < 0.5) continue; const S0 = { k: latoK(a, b), n: a, m: b, pts, vis: pts, cumP: [0, L], Lp: L, a: pts[0], b: pts[1], uso: 1, rango: tipo ? 'sentiero' : 'via', largo: tipo ? 4.5 : 11, lati: [[], []], fronti: [[], []], tipo: tipo ?? 'rel' }
      URB.strade.push(S0); const pr = URB.lati.get(S0.k); if (!pr || pr.Lp > L) URB.lati.set(S0.k, S0); for (const [x, y] of [[a, b], [b, a]]) { if (!adj.has(x)) adj.set(x, new Set()); adj.get(x).add(y) } }
    const rete = new Set(); for (const S0 of URB.strade) { rete.add(S0.n); rete.add(S0.m) }
    const dijkstra = (daN, aN) => { const dist = new Map(), prev = new Map(), mete = new Set(aN), H = []; const pu = (n, d) => { H.push([d, n]); H.sort((a, b) => b[0] - a[0]) }
      for (const n of daN) { dist.set(n, 0); pu(n, 0) } while (H.length) { const [d, n] = H.pop(); if (d > dist.get(n)) continue; if (mete.has(n)) { const via = [n]; let k = n; while (prev.has(k)) { k = prev.get(k); via.push(k) } return via.reverse() }
        for (const m of adj.get(n) ?? []) { const S0 = URB.lati.get(latoK(n, m)), nd = d + (S0 ? S0.Lp : 1e9); if (nd < (dist.get(m) ?? Infinity)) { dist.set(m, nd); prev.set(m, n); pu(m, nd) } } } return null }
    const lungo = via => { const out = []; for (let k = 1; k < via.length; k++) { const S0 = URB.lati.get(latoK(via[k - 1], via[k])); if (!S0) continue; const p = S0.n === via[k - 1] ? S0.pts : S0.pts.slice().reverse(); out.push(...(out.length ? p.slice(1) : p)) } return out }
    URB.nodoXZ = n => NODI[n]; URB.latoK = latoK; URB.inRete = rete
    URB.nodoVicino = (x, z) => { let best = null, bd = Infinity; for (const n of rete) { const d = Math.hypot(NODI[n][0] - x, NODI[n][1] - z); if (d < bd) { bd = d; best = n } } return best }
    URB.traNodi = (a, b) => { const via = dijkstra([a], [b]); return via ? lungo(via) : [NODI[b]] }
    URB.percorso = (A, B) => { const k = A.id + '>' + B.id; if (URB.percorsi.has(k)) return URB.percorsi.get(k); let pts; if (A === B) pts = [A.porta.p]; else { const via = dijkstra(A.porta.nodi, B.porta.nodi); pts = via ? [A.porta.p, ...lungo(via), B.porta.p] : [A.porta.p, B.porta.p] } URB.percorsi.set(k, pts); return pts }
    URB.relazioni = []; for (const P of PW) for (const v of P.q.vicini ?? []) if (URB.parole.has(v) && P.w < v) URB.relazioni.push({ A: P.w, B: v, via: [P.n, URB.parole.get(v).n], peso: 1 })
    // dove vanno i gesti fatti nel territorio: vicino alla tavola più vicina a dove sono stati fatti
    { const idx = new Map(); for (const p of D.punti) { const k = Math.round(p.x / 20) + ',' + Math.round(p.y / 20); if (!idx.has(k)) idx.set(k, []); idx.get(k).push(p) }
      URB.W = (x, y) => { let b = null, bd = Infinity; for (let r = 0; r < 6 && !b; r++) for (let a = -r; a <= r; a++) for (let c = -r; c <= r; c++) for (const p of idx.get((Math.round(x / 20) + a) + ',' + (Math.round(y / 20) + c)) ?? []) { const d = Math.hypot(p.x - x, p.y - y); if (d < bd) { bd = d; b = p } } const q = b && URB.tavPosti.get(b.id); return q ? [q.x + (x - b.x) * 0.6, q.z + (y - b.y) * 0.6] : [piazzaL.x, piazzaL.z] } }
    URB.giro = Math.max(LARGA, ALTA) * 0.62; URB.campi = []; URB.forma = 'viva'; URB.pagina = true; URB.stese = true; URB.pile = true
    console.log('[pagina]', ordine.length, 'sezioni', NC, 'colonne', LOT.length, 'luoghi', URB.strade.length, 'strade', Math.round(performance.now() - t0) + 'ms')
  }
  if (FORMA_C === 'griglia') cittaGriglia(); else if (FORMA_C === 'muffa') cittaMuffa(); else if (FORMA_C === 'una') cittaUna(); else if (FORMA_C === 'radiale') cittaRadiale(); else if (FORMA_C === 'cervello') cittaCervello(); else if (FORMA_C === 'viva') cittaViva(); else cittaPagina()
  { const L = URB.lotti.get('piazza'); if (L) PZ.set(L.x, 0, L.z) }
  // ── i disegni resi 3d dal motore: una tavola diventa rilievo, la luce dell'immagine diventa altezza ──────────
  function rilievo(id, w, h, alto) {
    const geo = new THREE.PlaneGeometry(w, h, 96, 120), mat = new THREE.MeshStandardMaterial({ color: 0x777777, roughness: 0.8, side: THREE.DoubleSide }), m = new THREE.Mesh(geo, mat)
    const im = new Image(); im.onload = () => {
      const cv = document.createElement('canvas'); cv.width = 97; cv.height = 121; const g = cv.getContext('2d'); g.filter = 'blur(1px)'; g.drawImage(im, 0, 0, 97, 121); const px = g.getImageData(0, 0, 97, 121).data, pos = geo.attributes.position
      for (let i = 0; i < pos.count; i++) { const k = i * 4, l = (px[k] * 0.3 + px[k + 1] * 0.59 + px[k + 2] * 0.11) / 255; pos.setZ(i, l * alto) }
      pos.needsUpdate = true; geo.computeVertexNormals(); const t = new THREE.Texture(im); t.encoding = THREE.sRGBEncoding; t.needsUpdate = true; mat.map = t; mat.color.set(0xffffff); mat.needsUpdate = true
    }; im.src = `img/${id}.jpg`
    m.castShadow = true; m.receiveShadow = true; return m
  }

  // ── le sale: il museo di ogni curatore. Le tavole formano una stanza in cui si entra (un'abside, un corridoio,
  // un recinto, una pianta da percorrere, strati sospesi), rivolte verso chi entra e l'una verso l'altra. Il curatore
  // mette la tavola più amata al posto d'onore e accosta le altre seguendo i fili che le legano. ──────────────────
  const carica = new THREE.TextureLoader(), cliccabili = [], etichette = [], strato = document.getElementById('etichette')
  const etichetta = (html, p, lontano, cls = '') => { const el = document.createElement('div'); el.className = 'et ' + cls; el.innerHTML = html; strato.appendChild(el); const e = { el, p, lontano }; etichette.push(e); return e }
  const texDi = new Map(), texture = id => { if (!texDi.has(id)) texDi.set(id, new Promise(ok => carica.load(`img/${id}.jpg`, t => { t.encoding = THREE.sRGBEncoding; t.anisotropy = R.capabilities.getMaxAnisotropy(); ok(t) }, undefined, () => ok(null)))); return texDi.get(id) }
  const tavolaMatDa = url => { const m = new THREE.MeshBasicMaterial({ color: 0x333333, side: THREE.DoubleSide }); carica.load(url, t => { t.encoding = THREE.sRGBEncoding; t.anisotropy = R.capabilities.getMaxAnisotropy(); m.map = t; m.color.set(0xffffff); m.needsUpdate = true }); return m }
  const tavolaMat = (id, taglio) => { const m = new THREE.MeshBasicMaterial({ color: 0x333333, side: THREE.DoubleSide }); m.userData.tavola = true; texture(id).then(t0 => { if (!t0) return; const t = taglio ? t0.clone() : t0; if (taglio) { t.offset.set(taglio[0], taglio[1]); t.repeat.set(taglio[2], taglio[3]); t.needsUpdate = true } m.map = t; m.color.set(0xffffff); m.needsUpdate = true }); return m }
  const materialeRiflesso = (id, alto, H) => { if (true) return new THREE.MeshBasicMaterial({ visible: false }); const mat = new THREE.ShaderMaterial({ uniforms: { mappa: { value: null } }, transparent: true, depthWrite: false,
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `uniform sampler2D mappa; varying vec2 vUv; void main(){ vec3 c = vec3(0.); for (int i=-2;i<=2;i++) for (int j=-2;j<=2;j++) c += texture2D(mappa, vUv + vec2(float(i),float(j))*.012).rgb; c /= 25.; float f = smoothstep(0., 1., vUv.y) * ${(0.7 * Math.max(0.25, 1 - alto / 140)).toFixed(3)}; gl_FragColor = vec4(c, f); }` })
    texture(id).then(t => { mat.uniforms.mappa.value = t }); return mat }
  const perQ = new Map(); for (const p of D.punti.filter(p => p.img)) { if (!perQ.has(p.q)) perQ.set(p.q, []); perQ.get(p.q).push(p) }
  const quart = new Map(D.quartieri.map(q => [q.id, q]))
  const idxDi = new Map(D.punti.map((p, i) => [p.id, i])), filiDi = new Map(); for (const [a, b, w] of D.fili ?? []) { for (const [x, y] of [[a, b], [b, a]]) { if (!filiDi.has(x)) filiDi.set(x, new Map()); filiDi.get(x).set(y, w) } }
  const legame = (p, q) => filiDi.get(idxDi.get(p.id))?.get(idxDi.get(q.id)) ?? 0
  const sale = [], meshDi = new Map()
  const capsule = costr.filter(c => c.tipo === 'capsula' && c.pos?.x != null)
  // l'urbanista scosta le sale finché ci si cammina in mezzo
  const posSala = new Map()
  { const P = capsule.map(c => ({ c, x: X(c.pos.x), z: Z(c.pos.y), r: 40 + Math.sqrt(Math.min(12, (quart.get(c.q)?.sala?.quante ?? 8) + (c.moduli ?? 1))) * 12 }))
    for (let it = 0; it < 80; it++) for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) { const a = P[i], b = P[j], dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz) || 1, m = a.r + b.r + 10; if (d < m) { const k = (m - d) / 2 / d; a.x -= dx * k; a.z -= dz * k; b.x += dx * k; b.z += dz * k } }
    for (const p of P) posSala.set(p.c.id, p) }
  const FORMA = { griglia: 'abside', arco: 'abside', parete: 'corridoio', colonna: 'abside', pavimento: 'pianta', sospese: 'strati' }
  const smussato = (L, P, alto, r) => { const s = new THREE.Shape(), x = -L / 2, y = -P / 2; r = Math.min(r, L / 2, P / 2); s.moveTo(x + r, y); s.lineTo(x + L - r, y); s.quadraticCurveTo(x + L, y, x + L, y + r); s.lineTo(x + L, y + P - r); s.quadraticCurveTo(x + L, y + P, x + L - r, y + P); s.lineTo(x + r, y + P); s.quadraticCurveTo(x, y + P, x, y + P - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); const g = new THREE.ExtrudeGeometry(s, { depth: alto, bevelEnabled: true, bevelThickness: alto * 0.6, bevelSize: alto * 0.6, bevelSegments: 4, curveSegments: 10 }); g.rotateX(-Math.PI / 2); return g }
  for (const c of capsule) {
    const q = quart.get(c.q), sala = q?.sala ?? { disposizione: 'griglia', quante: 8 }, rovina = c.stato === 'rovina'
    const LS = URB.lotti.get('capsula:' + c.id), cx = LS?.x ?? posSala.get(c.id).x, cz = LS?.z ?? posSala.get(c.id).z, cy = altezza(cx, cz), centro = new THREE.Vector3(cx, cy, cz)
    const ax = LS?.ry ?? 0 // l'ingresso sulla strada più battuta che tocca il suo isolato
    const scelte = (perQ.get(c.q) ?? []).sort((a, b) => b.i - a.i).slice(0, Math.min(12, Math.max(4, (sala.quante ?? 8) + (c.moduli ?? 1) - 1)))
    // l'ordine del curatore: la più amata prima, poi ogni volta quella più legata all'ultima messa
    const ord = scelte.length ? [scelte[0]] : [], resto = scelte.slice(1)
    while (resto.length) { const ult = ord[ord.length - 1]; resto.sort((a, b) => legame(ult, b) - legame(ult, a) || b.i - a.i); ord.push(resto.shift()) }
    const n = ord.length, h = 22, w = 17.6, gap = 4, st = w + gap, forma = FORMA[sala.disposizione] ?? 'abside'
    const cs = Math.cos(ax), sn = Math.sin(ax), aMondo = (lx, lz) => [cx + lx * cs + lz * sn, cz - lx * sn + lz * cs], verso = (dx, dz) => Math.atan2(dx * cs + dz * sn, -dx * sn + dz * cs)
    // l'allestimento a nuvola (come in un salone): il curatore appende le tavole su pareti invisibili, grandi quanto
    // le ama, la più amata al centro e più in alto, le altre attorno senza toccarsi; ogni tavola è una lightbox
    const imax = Math.max(1e-6, ...ord.map(p => p.i)), imin = Math.min(...ord.map(p => p.i))
    const scala = p => 0.65 + 0.9 * ((p.i - imin) / (imax - imin || 1)) ** 1.3
    // l'allestimento scritto dagli abitanti (dove sta ogni tavola, quanto è grande, quanto è girata): se c'è, si disegna quello
    const ALL = K.allestimenti?.[c.id], formaS = ALL?.forma ?? forma
    const pareti = formaS === 'corridoio' ? [{ o: [-16, 0], d: [1, 0], lungo: [0, 1] }, { o: [16, 0], d: [-1, 0], lungo: [0, 1] }]
      : formaS === 'abside' ? [{ o: [0, -26], d: [0, 1], lungo: [1, 0] }, { o: [-34, 6], d: [1, 0], lungo: [0, 1] }, { o: [34, 6], d: [-1, 0], lungo: [0, 1] }]
      : [{ o: [0, 0], d: [0, 1], lungo: [1, 0] }]
    const quote = formaS === 'corridoio' ? [1, 1] : formaS === 'abside' ? [2, 1, 1] : [1]
    const perParete = pareti.map(() => []); if (ALL) { const riserva = (perQ.get(c.q) ?? []).filter(p => !ALL.voci.some(v => v.id === p.id)).sort((a, b) => b.i - a.i); for (const vo of ALL.voci) { let p = posDi.get(vo.id); if (!p?.img) p = riserva.shift() /* la tavola scelta non ha immagine sul sito: al suo posto la più amata tra quelle che ce l'hanno */; if (p?.img && perParete[vo.parete]) perParete[vo.parete].push({ ...p, voce: vo }) } } else { let k = 0; const tot = quote.reduce((a, b) => a + b, 0); ord.forEach((p, i) => { const slot = i === 0 ? 0 : (() => { let acc = 0, x = (k++ * 0.618) % 1 * tot; for (let j = 0; j < quote.length; j++) { acc += quote[j]; if (x < acc) return j } return 0 })(); perParete[slot].push(p) }) }
    const piano = [80, 60]
    // nella città viva le tavole della sala stanno stese sul suo pavimento, in file ordinate come una mostra vista dall'alto:
    // la più amata in testa e più grande, nessuna in piedi, nessuna sopra l'altra
    if (URB.campi) perParete.length = 0
    else if (URB.stese) { const tutte = perParete.flat().sort((a, b) => b.i - a.i), n0 = tutte.length, LX = (LS?.lx ?? 118) - 12, LZ = (LS?.lz ?? 96) - 12
      if (n0) { const col = Math.max(1, Math.round(Math.sqrt(n0 * LX / LZ * (h / w)))), righe = Math.ceil(n0 / col), cw = LX / col, ch = LZ / righe, sc = Math.min(cw / (w + 7), ch / (h + 7))
        tutte.forEach((p, i) => { const W = w * sc, H = h * sc, cc = i % col, rr2 = Math.floor(i / col), lx = -LX / 2 + cw * (cc + 0.5), lz = LZ / 2 - ch * (rr2 + 0.5), [x, z] = aMondo(lx, lz)
          const m = new THREE.Mesh(new THREE.PlaneGeometry(W, H), tavolaMat(p.id)); m.rotation.set(-Math.PI / 2, ax, 0, 'YXZ'); m.position.set(x, cy + 0.5, z)
          const cornice = new THREE.Mesh(new THREE.PlaneGeometry(W + 1.6, H + 1.6), new THREE.MeshBasicMaterial({ color: 0xf2ece0 })); cornice.rotation.copy(m.rotation); cornice.position.set(x, cy + 0.42, z); scena.add(cornice)
          scena.add(m); m.userData = { tipo: 'tavola', p }; cliccabili.push(m); meshDi.set(p.id, { m, w: W, h: H, aTerra: true, cornice }) }) }
      perParete.length = 0; piano[0] = LX + 12; piano[1] = LZ + 12 }
    perParete.forEach((lista, pi) => {
      const P = pareti[pi], messe = []
      lista.forEach((p, i) => {
        const sc = p.voce ? p.voce.s : scala(p) * (i === 0 && pi === 0 ? 1.35 : 1), W = w * sc, H = h * sc
        // la spirale: dal centro della parete verso fuori, il primo posto libero (con un margine attorno)
        let u = 0, v = 0
        if (p.voce) { u = p.voce.u; v = p.voce.v } else for (let t = 0; t < 400; t++) { const a = t * 0.55, r = t * 0.9; u = Math.cos(a) * r * 1.4; v = Math.sin(a) * r * 0.8; if (!messe.some(m => Math.abs(m.u - u) < (m.W + W) / 2 + 3 && Math.abs(m.v - v) < (m.H + H) / 2 + 3)) break }
        messe.push({ u, v, W, H })
        const lx = P.o[0] + P.lungo[0] * u, lz = P.o[1] + P.lungo[1] * u, [x, z] = aMondo(lx, lz), y = cy + 18 + v
        const m = new THREE.Mesh(new THREE.PlaneGeometry(W, H), tavolaMat(p.id)); m.rotation.y = verso(P.d[0], P.d[1]) + (p.voce?.gira ?? 0); m.position.set(x, y, z)
        // la lightbox: una cornice bianca che fa luce, e dietro il buio
        const cornice = new THREE.Mesh(new THREE.PlaneGeometry(W + 1.4, H + 1.4), new THREE.MeshBasicMaterial({ color: 0xc9ccd6 })); cornice.position.copy(m.position); cornice.rotation.copy(m.rotation); cornice.translateZ(-0.12); scena.add(cornice)
        const retro = new THREE.Mesh(new THREE.PlaneGeometry(W + 1.4, H + 1.4), new THREE.MeshBasicMaterial({ color: 0x101114 })); retro.position.copy(m.position); retro.rotation.copy(m.rotation); retro.translateZ(-0.25); retro.rotateY(Math.PI); scena.add(retro)
        // il riflesso sul pavimento lucido: la tavola capovolta sotto terra, sfocata e che svanisce
        const rif = new THREE.Mesh(new THREE.PlaneGeometry(W + 1.4, H + 1.4), materialeRiflesso(p.id, y - cy, H)); rif.position.set(x, cy - (y - cy), z); rif.rotation.copy(m.rotation); rif.scale.y = -1; rif.renderOrder = -1; scena.add(rif)
        if (rovina) m.rotation.z += (caso() - 0.5) * 0.12
        scena.add(m); m.userData = { tipo: 'tavola', p }; cliccabili.push(m); meshDi.set(p.id, { m, w: W, h: H, aTerra: false, cornice })
      })
      piano[0] = Math.max(piano[0], ...messe.map(m => Math.abs(m.u) * 2 + m.W)); piano[1] = Math.max(piano[1], ...messe.map(m => m.v + m.H / 2 + 18))
    })
    const nomeCur = sala.curatore ? nomeDi(sala.curatore) : null
    const e = etichetta(`<div class="t">${esc(c.nome)}</div><div class="s">${q ? `${q.n} tavole` : ''}${rovina ? ' · abbandonata' : ''}${nomeCur ? ` · curata ${esc(da(nomeCur))}` : ''}</div>`, centro.clone().add(new THREE.Vector3(0, piano[1] + 10, 0)), 700, 'sala')
    const rec = { c, q, sala, centro, verso: ax, n, forma, aMondo, piano }
    e.el.onclick = () => vaiA(rec)
    sale.push(rec)
  }

  // ── i territori sono stanze enormi: tutto quello che Copibolo ha fatto ci sta, finché qualcuno non lo cancella.
  // Ogni tavola resta nel suo punto del territorio (dove i suoi legami l'hanno messa), sospesa più in alto quanto più conta,
  // grande quanto conta; le più amate sono quelle che il curatore ha già appeso al centro. Chi ha un'immagine la mostra
  // (grande se recente, piccola per sempre); chi non ce l'ha più mostra il suo titolo, come un cartellino. ─────────
  {
    const fronte = 0 // tutte rivolte allo stesso verso, come le pagine di un atlante aperto
    const resto = D.punti.filter(p => !meshDi.has(p.id))
    // lungo le strade: le tavole fanno le facciate della città. Una tavola che nomina due parole legate sta sul corso che le
    // unisce; se ne nomina una sola, sulle strade che partono dal suo incrocio, il più vicino possibile; le altre sul tratto
    // più vicino al loro punto del territorio. Rivolte verso chi passa, in file, una sopra l'altra quando il ciglio è pieno.
    const dSeg = (x, z, a, b) => { const ex = b[0] - a[0], ez = b[1] - a[1], L2 = ex * ex + ez * ez || 1, t = Math.max(0, Math.min(1, ((x - a[0]) * ex + (z - a[1]) * ez) / L2)); return Math.hypot(x - a[0] - ex * t, z - a[1] - ez * t) }
    const MARG = 16, PASSO = 1.6, FILE = URB.stese ? 1 : 3, CAP = FILE * (CELLA - 2 * MARG)
    const PAR = [...URB.parole.values()].map(P => ({ P, r: radiceP(P.w) }))
    const lista = resto.map(p => { const con = !!(p.img || p.mini), k = 0.35 + (p.i ?? 0.3), W = URB.stese ? (con ? 9 + 4 * k : 5.2) : (con ? 9 + 9 * k : 5), t = (p.t ?? '').toLowerCase(); return { p, con, W, H: W * 1.25, x: X(p.x), z: Z(p.y), parole: PAR.filter(q => t.includes(q.r)).map(q => q.P) } })
      .sort((a, b) => (b.con - a.con) || (b.parole.length - a.parole.length) || ((b.p.i ?? 0) - (a.p.i ?? 0)))
    // una strada è una linea spezzata (dritta nella griglia, curva nella muffa): lunghezza, punto e normale a una data distanza
    for (const s of URB.strade) { s.cum = [0]; for (let i = 1; i < s.vis.length; i++) s.cum.push(s.cum[i - 1] + Math.hypot(s.vis[i][0] - s.vis[i - 1][0], s.vis[i][1] - s.vis[i - 1][1])); s.L = s.cum[s.cum.length - 1]
      const c = s.pedu || s.L < 2 * MARG + 8 ? 0 : FILE * (s.L - 2 * MARG); s.cap = [c, c] }
    const vicinoSu = (s, x, z) => { let best = [Infinity, 0, 0]; for (let i = 1; i < s.vis.length; i++) { const a = s.vis[i - 1], b = s.vis[i], ex = b[0] - a[0], ez = b[1] - a[1], L2 = ex * ex + ez * ez || 1, t = Math.max(0, Math.min(1, ((x - a[0]) * ex + (z - a[1]) * ez) / L2)), d = Math.hypot(a[0] + ex * t - x, a[1] + ez * t - z)
        if (d < best[0]) best = [d, s.cum[i - 1] + t * Math.sqrt(L2), (ex * (z - a[1]) - ez * (x - a[0])) > 0 ? 1 : 0] } return best } // [distanza, a che punto, da che lato]
    const puntoSu = (s, l) => { let i = 1; while (i < s.vis.length - 1 && s.cum[i] < l) i++; const a = s.vis[i - 1], b = s.vis[i], seg = (s.cum[i] - s.cum[i - 1]) || 1, t = (l - s.cum[i - 1]) / seg; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, (b[0] - a[0]) / seg, (b[1] - a[1]) / seg] }
    const latoDi = (n, m) => URB.lati.get(URB.latoK(n, m)), perRel = new Map(URB.relazioni.map(R => [[R.A, R.B].sort().join('|'), R]))
    // le strade attorno a un incrocio, a due passi al massimo, dalla più vicina
    const attorno = n => { const out = [], visti = new Set([n]); let fronte = [n]; for (let d = 0; d < 3 && fronte.length; d++) { const nuovo = []; for (const a of fronte) for (const s of URB.strade) { if (s.n !== a && s.m !== a) continue; if (!out.includes(s)) out.push(s); const b = s.n === a ? s.m : s.n; if (!visti.has(b)) { visti.add(b); nuovo.push(b) } } fronte = nuovo } return out }
    const metti = (t, cands) => { for (const s of cands) { const [, lungoT, lato] = vicinoSu(s, t.x, t.z); t.l = lungoT; for (const sd of [lato, 1 - lato]) if (s.cap[sd] >= t.W + PASSO) { s.cap[sd] -= t.W + PASSO; s.lati[sd].push(t); t.s = s; return true } } return false }
    if (!URB.pile) for (const t of lista) {
      let fatto = false
      if (t.parole.length >= 2) for (let i = 0; i < t.parole.length && !fatto; i++) for (let j = i + 1; j < t.parole.length && !fatto; j++) { const R = perRel.get([t.parole[i].w, t.parole[j].w].sort().join('|')); if (!R) continue
        const tratti = []; for (let k = 1; k < R.via.length; k++) { const s = latoDi(R.via[k - 1], R.via[k]); if (s) tratti.push(s) } tratti.sort((a, b) => (b.cap[0] + b.cap[1]) - (a.cap[0] + a.cap[1])); fatto = metti(t, tratti); if (fatto) t.rel = R }
      if (!fatto && t.parole.length) fatto = metti(t, attorno(t.parole[0].n))
      if (!fatto) fatto = metti(t, URB.strade.filter(s => !s.pedu).map(s => [dSeg(t.x, t.z, s.a, s.b), s]).sort((a, b) => a[0] - b[0]).slice(0, 24).map(x => x[1]))
    }
    for (const s of URB.strade) for (const sd of [0, 1]) { const L = s.lati[sd]; if (!L.length) continue
      const off = s.largo / 2 + 2.6
      L.sort((p, q) => (q.con - p.con) || ((p.l ?? 0) - (q.l ?? 0)))
      let c = MARG, alto = 0, rigaH = 0
      for (const t of L) { if (c + t.W > s.L - MARG) { c = MARG; alto += rigaH + 1.2; rigaH = 0 } const lungo = c + t.W / 2; c += t.W + PASSO; rigaH = Math.max(rigaH, t.H)
        const [px, pz, ux, uz] = puntoSu(s, lungo), nx = sd ? -uz : uz, nz = sd ? ux : -ux
        if (URB.stese) { const o2 = s.largo / 2 + 2 + t.H / 2; t.wx = px + nx * o2; t.wz = pz + nz * o2; t.wy = 0.22; t.ry = Math.atan2(-nx, -nz); t.stesa = true; continue } // stesa sul marciapiede, la testa verso le case
        t.wx = px + nx * off; t.wz = pz + nz * off; t.wy = 1.4 + alto + t.H / 2; t.ry = Math.atan2(-nx, -nz) } }
    window.__tavPosate = lista.filter(t => t.wx != null).length + '/' + lista.length + ' (con immagine ' + lista.filter(t => t.con && t.wx != null).length + '/' + lista.filter(t => t.con).length + ')'
    // le tavole con l'immagine: un piano e la sua cornice chiara
    for (const t of lista) { if (t.wx == null || !t.con || SENZA.includes('tavole')) continue; const { p, W, H } = t, x = t.wx, z = t.wz, y = t.wy, fronte = t.ry
      const m = new THREE.Mesh(new THREE.PlaneGeometry(W, H), tavolaMatDa(p.img ? `img/${p.id}.jpg` : `mini/${p.id}.jpg`)); m.position.set(x, y, z); m.rotation.y = fronte
      const cornice = new THREE.Mesh(new THREE.PlaneGeometry(W + 0.7, H + 0.7), new THREE.MeshBasicMaterial({ color: 0xd9dbe6 })); cornice.position.copy(m.position); cornice.rotation.y = fronte
      if (t.stesa) { for (const q of [m, cornice]) { q.rotation.order = 'YXZ'; q.rotation.set(-Math.PI / 2, fronte, 0) } cornice.position.y = 0.16; m.position.y = 0.24 } else cornice.translateZ(-0.08)
      scena.add(cornice); scena.add(m); m.userData = { tipo: 'tavola', p, nota: t.rel ? `Sta sul corso tra «${t.rel.A}» e «${t.rel.B}».` : '' }; cliccabili.push(m); meshDi.set(p.id, { m, w: W, h: H, aTerra: false, cornice })
    }
    // le tavole che hanno solo il titolo: cartellini di carta col titolo stampato, su poche tele grandi (192 per tela)
    const senza = lista.filter(t => t.wx != null && !t.con), CW = 128, CH = 160, PER = 16 * 12
    for (let tt = 0; tt * PER < senza.length; tt++) {
      const parte = senza.slice(tt * PER, (tt + 1) * PER), cv = document.createElement('canvas'), mezza = LEGGERA ? 0.5 : 1; cv.width = 2048 * mezza; cv.height = 1920 * mezza; const g = cv.getContext('2d'); g.scale(mezza, mezza) // a metà risoluzione: 13 tele da 4 MB invece che da 16
      const pos = [], uv = [], ind = []
      parte.forEach((t, i) => { const p = t.p
        const cx = (i % 16) * CW, cy = Math.floor(i / 16) * CH
        g.fillStyle = '#d6ccb8'; g.fillRect(cx + 2, cy + 2, CW - 4, CH - 4); g.fillStyle = '#16121b'; g.fillRect(cx + 9, cy + 10, 30, 3)
        g.font = '600 15px Inter, sans-serif'; const parole = (p.t || 'senza titolo').split(/\s+/); let riga = '', yy = cy + 32
        for (const w of parole) { if (g.measureText(riga + ' ' + w).width > CW - 18) { g.fillText(riga, cx + 9, yy); riga = w; yy += 18; if (yy > cy + CH - 30) break } else riga = riga ? riga + ' ' + w : w }
        if (yy <= cy + CH - 30) g.fillText(riga, cx + 9, yy)
        g.fillStyle = 'rgba(22,18,27,.55)'; g.font = '11px JetBrains Mono, monospace'; g.fillText(`giorno ${p.g}`, cx + 9, cy + CH - 12)
        const W = t.W, H = t.H, c = Math.cos(t.ry), sn = Math.sin(t.ry), dx = c * W / 2, dz = -sn * W / 2, b = pos.length / 3 // il piano girato verso la strada
        if (t.stesa) { const ux = -sn * H / 2, uz = -c * H / 2, y = 0.2; pos.push(t.wx - dx - ux, y, t.wz - dz - uz, t.wx + dx - ux, y, t.wz + dz - uz, t.wx + dx + ux, y, t.wz + dz + uz, t.wx - dx + ux, y, t.wz - dz + uz) } // stesa per terra
        else pos.push(t.wx - dx, t.wy - H / 2, t.wz - dz, t.wx + dx, t.wy - H / 2, t.wz + dz, t.wx + dx, t.wy + H / 2, t.wz + dz, t.wx - dx, t.wy + H / 2, t.wz - dz)
        const u0 = cx / 2048, u1 = (cx + CW) / 2048, v0 = 1 - (cy + CH) / 1920, v1 = 1 - cy / 1920
        uv.push(u0, v0, u1, v0, u1, v1, u0, v1); ind.push(b, b + 1, b + 2, b, b + 2, b + 3)
      })
      const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(ind)
      const tx = new THREE.CanvasTexture(cv); tx.encoding = THREE.sRGBEncoding; tx.anisotropy = R.capabilities.getMaxAnisotropy(); LIBERABILI.add(tx)
      scena.add(new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: tx, side: THREE.DoubleSide })))
    }
  }

  // ── gli interventi dei cittadini: lavorano sui piani delle tavole, che sono muri invisibili. Rilievi, parole,
  // ritagli da altre aree, ologrammi: la sala diventa un pezzo di un'architettura-collage. ──────────────────────
  const scritta = (testo, alto, colore = '#121212', peso = 700) => {
    const cv = document.createElement('canvas'), g = cv.getContext('2d'), fs = 96; g.font = `${peso} ${fs}px ${D.stile?.titoli ?? 'Inter'}, Inter, sans-serif`
    const lw = Math.ceil(g.measureText(testo).width) + 16; cv.width = lw; cv.height = fs * 1.3; g.font = `${peso} ${fs}px ${D.stile?.titoli ?? 'Inter'}, Inter, sans-serif`; g.fillStyle = colore; g.textBaseline = 'middle'; g.shadowColor = 'rgba(0,0,0,.85)'; g.shadowBlur = 10; g.fillText(testo, 8, cv.height / 2)
    const t = new THREE.CanvasTexture(cv); t.encoding = THREE.sRGBEncoding; t.anisotropy = 8
    const m = new THREE.Mesh(new THREE.PlaneGeometry(alto * cv.width / cv.height, alto), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, side: THREE.DoubleSide })); m.userData.largo = alto * cv.width / cv.height; return m
  }
  const ologrammi = []
  // i gesti per terra: ognuno col suo strumento (la mano del generatore) e il suo filtro, steso sul prato
  const gestoTela = d => {
    const cv = document.createElement('canvas'); cv.width = cv.height = 192; const g = cv.getContext('2d'); let h = 0; for (const ch of (d.gesto ?? '') + d.strumento) h = (h * 31 + ch.charCodeAt(0)) >>> 0
    const rr = () => ((h = (h * 1664525 + 1013904223) >>> 0) / 4294967296), col = d.colore ?? '#e3361b', due = ['#1b1b1b', '#e8e2d6', '#ff8fa8', '#3b6fd8'][h % 4]
    g.translate(96, 96); const st = d.strumento ?? 'materia'
    if (/albero|semina|acanto|spirale/.test(st)) { g.strokeStyle = col; const ramo = (x, y, a, l, n) => { const x2 = x + Math.cos(a) * l, y2 = y + Math.sin(a) * l; g.lineWidth = n; g.beginPath(); g.moveTo(x, y); g.lineTo(x2, y2); g.stroke(); if (n > 1) { ramo(x2, y2, a - 0.4 - rr() * 0.4, l * 0.72, n - 1); ramo(x2, y2, a + 0.4 + rr() * 0.4, l * 0.72, n - 1) } }; for (let k = 0; k < 5; k++) ramo(0, 0, k * 1.256, 26, 6) }
    else if (/muffa|cristallo|reazione|voronoi/.test(st)) { for (let k = 0; k < 160; k++) { const a = rr() * 6.28, d0 = Math.sqrt(rr()) * 86; g.fillStyle = k % 3 ? col : due; g.globalAlpha = 0.7; if (/cristallo/.test(st)) { g.save(); g.translate(Math.cos(a) * d0, Math.sin(a) * d0); g.rotate(a); g.fillRect(-3, -9, 6, 18); g.restore() } else { g.beginPath(); g.arc(Math.cos(a) * d0, Math.sin(a) * d0, 2 + rr() * 7, 0, 7); g.fill() } } }
    else if (/acqua|universo|fotocosmo|shader|metashader|marmor|frattale/.test(st)) { const gr = g.createRadialGradient(0, 0, 4, 0, 0, 92); gr.addColorStop(0, col); gr.addColorStop(0.6, due); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, 92, 0, 7); g.fill(); g.fillStyle = '#fff'; for (let k = 0; k < 60; k++) g.fillRect((rr() - 0.5) * 150, (rr() - 0.5) * 150, 1.5, 1.5) }
    else if (/pattern|ripeti|grana|ricetta|intreccio|arabesco|damasco|pied|moir/.test(st)) { g.fillStyle = col; for (let y = -90; y < 90; y += 10) for (let x = -90; x < 90; x += 10) if (Math.hypot(x, y) < 88) { g.beginPath(); g.arc(x, y, 1 + 3.5 * (0.5 + 0.5 * Math.sin(x * 0.07 + y * 0.05)), 0, 7); g.fill() } }
    else if (/geometria|taglia|togli|schiaccia|meandro|guilloch|rosone|cosmat|labirinto/.test(st)) { g.strokeStyle = col; g.lineWidth = 5; for (let k = 1; k < 7; k++) { g.rotate(0.12); g.strokeRect(-k * 13, -k * 13, k * 26, k * 26) } }
    else if (/traccia|scrivi|xilograf/.test(st) || !d.strumento) { g.fillStyle = col; g.font = '700 30px Inter, sans-serif'; g.textAlign = 'center'; g.fillText(d.parola ?? '', 0, 10); g.strokeStyle = due; g.lineWidth = 3; g.beginPath(); for (let k = 0; k < 40; k++) g.lineTo(Math.cos(k * 0.5) * (40 + k), Math.sin(k * 0.5) * (40 + k) * 0.6); g.stroke() }
    else { for (let k = 0; k < 9; k++) { g.fillStyle = k % 2 ? col : due; g.globalAlpha = 0.8; g.beginPath(); g.ellipse((rr() - 0.5) * 100, (rr() - 0.5) * 100, 14 + rr() * 40, 10 + rr() * 26, rr() * 3, 0, 7); g.fill() } }
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1
    // il filtro, a modo suo
    const f = d.filtro ?? ''
    if (/Risograph|Halftone|Dither/.test(f)) { const im = g.getImageData(0, 0, 192, 192); for (let y = 0; y < 192; y++) for (let x = 0; x < 192; x++) { const i = (y * 192 + x) * 4; if (((x >> 2) + (y >> 2)) % 2) im.data[i + 3] *= 0.45 } g.putImageData(im, 0, 0) }
    else if (/Glitch|VHS|Wavy|Liquid/.test(f)) { for (let k = 0; k < 14; k++) { const y = Math.floor(rr() * 180), hh = 2 + rr() * 8; g.drawImage(cv, 0, y, 192, hh, (rr() - 0.5) * 24, y, 192, hh) } }
    else if (/Pixelate|ASCII|Posterize/.test(f)) { const t = document.createElement('canvas'); t.width = t.height = 24; t.getContext('2d').drawImage(cv, 0, 0, 24, 24); g.clearRect(0, 0, 192, 192); g.imageSmoothingEnabled = false; g.drawImage(t, 0, 0, 192, 192) }
    else if (/Neon|Bloom|Holographic|Prism/.test(f)) { g.globalCompositeOperation = 'lighter'; g.filter = 'blur(6px)'; g.drawImage(cv, 0, 0); g.filter = 'none'; g.globalCompositeOperation = 'source-over' }
    const tx = new THREE.CanvasTexture(cv); tx.encoding = THREE.sRGBEncoding; return tx }
  if (URB.forma !== 'viva') for (const c of costr.filter(c => c.tipo === 'intervento' && c.nome === 'suolo' && c.stato !== 'tolto' && c.pos?.x != null).slice(-120)) {
    // il segno per terra sta nel lotto più vicino a dove è stato fatto, sul suo pavimento nero (mai in mezzo alla strada)
    const d = c.dati ?? {}, [x0, z0] = URB.W ? URB.W(c.pos.x, c.pos.y) : [X(c.pos.x), Z(c.pos.y)]; let Lg = null, bd = Infinity; for (const L of URB.lotti.values()) { if (L.tipo === 'strada' || L.tipo === 'sala') continue; const dd = Math.hypot(L.x - x0, L.z - z0); if (dd < bd) { bd = dd; Lg = L } }
    if (!Lg) continue; const nG = (Lg.segni = (Lg.segni ?? 0) + 1) - 1, aG = nG * 2.39996 + 0.4, rG = Math.min(Lg.lx, Lg.lz) * (0.18 + 0.05 * (nG % 4)), x = Lg.x + Math.cos(aG) * rG, z = Lg.z + Math.sin(aG) * rG, lato = 9 + (c.id.length % 4) * 2
    const m = new THREE.Mesh(toppa(x - lato / 2, z - lato / 2, lato, lato, 0.35, 16), new THREE.MeshBasicMaterial({ map: gestoTela(d), transparent: true, depthWrite: false }))
    m.geometry.attributes.uv && m.geometry.computeBoundingBox(); m.renderOrder = 2; scena.add(m)
  }
  for (const c of costr.filter(c => c.tipo === 'intervento' && c.nome !== 'suolo' && c.stato !== 'tolto')) {
    const R = sale.find(s => s.c.id === c.a), d = c.dati ?? {}; if (!R) continue
    const base = meshDi.get(d.su ?? d.tavola), chi = nomeDi(c.chi)
    if (d.tipo === 'rilievo') { const p = posDi.get(d.tavola); if (!p?.img) continue; const m = rilievo(p.id, 22, 27.5, 6); m.rotation.x = -Math.PI / 2; m.rotation.z = R.verso; const [x, z] = R.aMondo(0, R.piano[1] / 2 + 22); m.position.set(x, altezza(x, z) + 1.5, z); scena.add(m); m.userData = { tipo: 'tavola', p, nota: `Sollevata in rilievo da ${chi}.` }; cliccabili.push(m) }
    else if (d.tipo === 'parola' && base) { const m = scritta(d.parola ?? '', 5); m.position.copy(base.m.position); m.rotation.copy(base.m.rotation); m.translateX(base.w / 2 + m.userData.largo / 2 + 2); m.translateY(base.aTerra ? 0 : -base.h / 2 + 3); m.translateZ(base.aTerra ? 0.3 : 0.1); scena.add(m) }
    else if (d.tipo === 'ritaglio' && base && !URB.stese) { const p = posDi.get(d.tavola); if (!p?.img) continue; const t = d.taglio ?? [0.25, 0.25, 0.5, 0.5], m = new THREE.Mesh(new THREE.PlaneGeometry(base.w * t[2] * 1.2, base.h * t[3] * 1.2), tavolaMat(p.id, t)); m.position.copy(base.m.position); m.rotation.copy(base.m.rotation); m.translateX(-(base.w / 2 + base.w * t[2] * 0.6 + 2)); m.translateY(base.h * 0.18); m.translateZ(0.2); scena.add(m); m.userData = { tipo: 'tavola', p, nota: `Ritaglio incollato qui da ${chi}: viene da un'altra area.` }; cliccabili.push(m) }
    else if (d.tipo === 'ologramma' && base && !URB.stese) {
      const p = posDi.get(d.tavola); if (!p?.img) continue
      const mat = new THREE.ShaderMaterial({ uniforms: { mappa: { value: null }, t: { value: 0 } }, transparent: true, depthWrite: false, side: THREE.DoubleSide,
        vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
        fragmentShader: 'uniform sampler2D mappa; uniform float t; varying vec2 vUv; void main(){ vec3 c = texture2D(mappa, vUv).rgb; float l = dot(c, vec3(.3,.59,.11)); float riga = .6 + .4*step(.5, fract(vUv.y*90. - t*.6)); vec3 col = mix(vec3(.55,.75,.95), c, .45); gl_FragColor = vec4(col*riga, (.18 + .45*l) * (.75 + .25*sin(t*1.3 + vUv.y*6.))); }' })
      texture(p.id).then(tx => { mat.uniforms.mappa.value = tx })
      const m = new THREE.Mesh(new THREE.PlaneGeometry(base.w, base.h), mat)
      if (base.aTerra) { m.position.copy(base.m.position); m.position.y += base.h / 2 + 3; m.rotation.y = R.verso } // la tavola stesa: l'ologramma si alza in piedi sopra di lei
      else { m.position.copy(base.m.position); m.rotation.copy(base.m.rotation); m.position.y += base.h + 3 }
      scena.add(m); ologrammi.push(mat)
    }
  }

  // ── i piani: livelli trasparenti che gli abitanti mettono nello spazio (velari, soglie, fondali, tavole sospese)
  // e il colore che danno alle cornici. Ogni piano ha il suo autore e la sua ragione, nella scheda della sala. ──────
  const pianoSmussato = (L, H, r) => { const s = new THREE.Shape(), x = -L / 2, y = -H / 2; s.moveTo(x + r, y); s.lineTo(x + L - r, y); s.quadraticCurveTo(x + L, y, x + L, y + r); s.lineTo(x + L, y + H - r); s.quadraticCurveTo(x + L, y + H, x + L - r, y + H); s.lineTo(x + r, y + H); s.quadraticCurveTo(x, y + H, x, y + H - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y)
    const g = new THREE.ShapeGeometry(s, 12), p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) + L / 2) / L, (p.getY(i) + H / 2) / H); return g }
  const motivo = codice => {
    let corpo = codice.replace(/#version[^\n]*\n/g, '').replace(/\bgl_FragCoord\b/g, 'vec4(vU*u_resolution,0.,1.)').replace(/void\s+main\s*\(\s*\)/, 'void fondo_main()')
    const frag = `uniform float u_time; uniform vec2 u_resolution; uniform float u_seed; uniform float opacita; varying vec2 vU;\n${corpo}\nvoid main(){ fondo_main(); gl_FragColor.a = opacita; }`
    const cv = (window.__glProva ??= document.createElement('canvas').getContext('webgl')); if (cv) { /* un solo contesto di prova per tutti */ const sh = cv.createShader(cv.FRAGMENT_SHADER); cv.shaderSource(sh, 'precision highp float;\n' + frag); cv.compileShader(sh); if (!cv.getShaderParameter(sh, cv.COMPILE_STATUS)) return null }
    const mat = new THREE.ShaderMaterial({ uniforms: { u_time: { value: 0 }, u_resolution: { value: new THREE.Vector2(512, 512) }, u_seed: { value: 3.1 }, opacita: { value: 0.4 } }, transparent: true, depthWrite: false, side: THREE.DoubleSide,
      vertexShader: 'varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: frag })
    fondiVivi.push(mat); return mat
  }
  // una macchia di colore con l'orlo irregolare, come pigmento soffiato: mai un rettangolo
  const macchiaTx = (col, seme) => { const cv = document.createElement('canvas'); cv.width = cv.height = 128; const g = cv.getContext('2d'); let h = 0; for (const ch of String(seme)) h = (h * 31 + ch.charCodeAt(0)) >>> 0; const rr = () => ((h = (h * 1664525 + 1013904223) >>> 0) / 4294967296)
    for (let k = 0; k < 22; k++) { const x = 64 + (rr() - 0.5) * 70, y = 64 + (rr() - 0.5) * 70, rad = 14 + rr() * 30, gr = g.createRadialGradient(x, y, 0, x, y, rad); gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.globalAlpha = 0.35; g.fillStyle = gr; g.beginPath(); g.arc(x, y, rad, 0, 7); g.fill() }
    const tx = new THREE.CanvasTexture(cv); tx.encoding = THREE.sRGBEncoding; return tx }
  for (const c of costr.filter(c => c.tipo === 'piano' && c.stato !== 'tolto')) {
    const R = sale.find(s => s.c.id === c.a), d = c.dati ?? {}; if (!R || URB.campi) continue
    if (d.contenuto === 'cornici') { for (const id of d.tavole ?? []) { const t = meshDi.get(id); if (t?.cornice) t.cornice.material = new THREE.MeshBasicMaterial({ color: new THREE.Color(d.colore ?? '#e3361b') }) } continue }
    if (URB.stese && d.contenuto === 'tavola') continue
    const lz = URB.stese ? 0 : d.avanti === 1 ? R.piano[1] * 0.5 + 6 : d.avanti === -1 ? -R.piano[1] * 0.5 - 6 : 0, [x, z] = R.aMondo(0, lz), y = URB.stese ? R.centro.y + 0.25 : R.centro.y + (d.quota ?? 30)
    const LSo = URB.lotti.get('capsula:' + R.c.id), L = URB.stese ? (LSo?.lx ?? 118) - 4 : d.largo ?? 60, H = URB.stese ? (LSo?.lz ?? 96) - 4 : d.alto ?? 40, g = new THREE.PlaneGeometry(L, H)
    let mat
    // niente lastre di vetro: il piano è solo il gesto che ci sta sopra (uno strumento, una macchia di colore, una parola, una tavola)
    if (d.contenuto === 'parola') { if (!d.parola) continue; const sc = scritta(d.parola, 7, '#f1ece2', 600), o2 = new THREE.Group(); o2.position.set(x, y, z); o2.rotation.y = R.verso; o2.add(sc); scena.add(o2); continue }
    if (d.strumento && (d.contenuto === 'colore' || d.contenuto === 'motivo')) { mat = new THREE.MeshBasicMaterial({ map: gestoTela(d), transparent: true, side: THREE.DoubleSide, depthWrite: false }) }
    else if (d.contenuto === 'colore') { mat = new THREE.MeshBasicMaterial({ map: macchiaTx(d.colore ?? '#ff8fa8', c.id), transparent: true, opacity: 0.85, side: THREE.DoubleSide, depthWrite: false }) }
    if (d.contenuto === 'motivo' && d.tessuto) { mat = tavolaMatDa(`tessuti/${d.tessuto}.jpg`); mat.transparent = true; mat.opacity = Math.max(0.55, d.opacita ?? 0.4); mat.depthWrite = false } // tessuto con un generatore vero
    else if (d.contenuto === 'motivo') { mat = R.q?.sala?.suolo?.codice ? motivo(R.q.sala.suolo.codice) : null; if (mat) mat.uniforms.opacita.value = d.opacita ?? 0.4 }
    else if (d.contenuto === 'tavola') { const p = posDi.get(d.tavola); if (p?.img) { mat = tavolaMat(p.id); mat.transparent = true; mat.opacity = d.opacita ?? 0.6; mat.depthWrite = false } }
    if (!mat) mat = new THREE.MeshBasicMaterial({ map: macchiaTx(d.colore ?? '#ff8fa8', c.id), transparent: true, opacity: 0.8, side: THREE.DoubleSide, depthWrite: false })
    const m = new THREE.Mesh(g, mat), ordine = new THREE.Group(); ordine.position.set(x, y, z)
    if (d.verso === 'orizzontale' || URB.stese) { m.rotation.x = -Math.PI / 2; ordine.rotation.y = R.verso } else ordine.rotation.y = R.verso
    ordine.add(m)
    m.renderOrder = 3; scena.add(ordine)
    if (d.contenuto === 'tavola') { m.userData = { tipo: 'tavola', p: posDi.get(d.tavola), nota: `Sospesa su un piano da ${nomeDi(c.chi)}.` }; cliccabili.push(m) }
  }

  // ── le parole: un database vettoriale nello spazio. Ogni concetto è un punto alla sua posizione (dove stanno le tavole
  // che lo nominano, più in alto quanto più lega aree diverse), dentro il suo riquadro con le coordinate, come un oggetto
  // tracciato; una rete di frecce sottili lo lega ai vicini più simili. ─────────────────────────────────────────────
  const scritte = []
  {
    const KP = K.parole && Object.keys(K.parole).length ? K.parole : null
    const lista = KP ? Object.entries(KP).map(([w, q]) => { const base = parole.get(w) ?? { dist: new Float32Array(NQ), tot: 0 }; return { w, dist: base.dist, tot: base.tot, x: q.x, y: q.y, generale: q.z, vicini: q.vicini ?? [], chi: q.chi, peso: (q.vett ?? []).reduce((a, b) => a + b, 0) } }).sort((a, b) => b.peso - a.peso) : [...parole.values()].sort((a, b) => b.tot - a.tot).slice(0, 48)
    const etichettaVett = (P, imp) => {
      const cv = document.createElement('canvas'), g = cv.getContext('2d'), fs = 26; cv.width = 420; cv.height = 92
      g.strokeStyle = 'rgba(240,244,250,.95)'; g.lineWidth = 2; const box = 22 + imp * 20; g.strokeRect(4, 46 - box / 2, box, box)
      g.fillStyle = '#fff'; g.beginPath(); g.arc(4 + box / 2, 46, 3.5, 0, 7); g.fill()
      g.font = `500 ${fs}px JetBrains Mono, monospace`; g.fillStyle = 'rgba(240,244,250,.95)'; g.textBaseline = 'alphabetic'
      g.fillText(P.w, box + 14, 40); g.font = `400 ${fs * 0.7}px JetBrains Mono, monospace`; g.fillStyle = 'rgba(240,244,250,.6)'
      const t = new THREE.CanvasTexture(cv); t.encoding = THREE.sRGBEncoding; t.anisotropy = 4
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false })); sp.center.set((4 + box / 2) / 420, 0.5)
      const k = 0.11 + 0.1 * imp; sp.scale.set(420 * k, 92 * k, 1); return sp }
    // ogni parola è scritta per terra sul suo incrocio, grande quanto pesa: i corsi che ne partono sono le sue relazioni
    lista.forEach((P, i) => {
      const imp = 1 - i / lista.length, U = URB.parole.get(P.w); if (!U || URB.pagina) return
      const [x, z] = URB.forma === 'viva' ? [U.x, U.z + 14 + imp * 6] : URB.nodoXZ(U.n), sc = scritta(P.w, 5 + imp * 7, URB.forma === 'viva' ? (U.colore ?? '#3a3036') : '#f1ece2', 600); sc.rotation.set(-Math.PI / 2, 0, 0); sc.position.set(x, 0.3, z); sc.renderOrder = 4; scena.add(sc)
      const anello = new THREE.Mesh(new THREE.RingGeometry(9 + imp * 4, 9.8 + imp * 4, 48), new THREE.MeshBasicMaterial({ color: 0xf1ece2, transparent: true, opacity: 0.5, depthWrite: false })); anello.rotation.x = -Math.PI / 2; anello.position.set(x, 0.25, z); if (URB.forma !== 'viva') scena.add(anello)
      sc.userData = { tipo: 'parola', P }; cliccabili.push(sc); P.mesh = sc; P.base = new THREE.Vector3(x, 0, z)
    })
    // ── lo strato dei concetti: la rete delle parole non sta per terra a tagliare le strade, galleggia sopra la città come un
    // secondo piano (un database vettoriale: griglia luminosa, riquadri, archi). Ogni parola sta sopra il suo posto in città,
    // legata giù da un filo tratteggiato; i concetti principali stanno più in alto. Da lontano si vede la rete (e solo i legami
    // più forti), avvicinandosi la rete si dissolve e resta la città. Cliccando un concetto si accendono i suoi legami e,
    // per terra, le tavole che lo nominano.
    if (URB.forma === 'viva') {
      const H0 = 300, PRIMI = Math.max(6, Math.round(lista.length * 0.18)), NODI_C = [], idx = new Map()
      lista.forEach((P, i) => { const U = URB.parole.get(P.w); if (!U) return; const imp = 1 - i / lista.length; idx.set(P.w, NODI_C.length); NODI_C.push({ P, U, i, imp, prin: i < PRIMI, p: new THREE.Vector3(U.x, H0 + 170 * imp ** 1.6, U.z), tav: D.punti.filter(p => (p.t ?? '').toLowerCase().includes(radiceP(P.w))) }) })
      const U_ = { uWpp: { value: 1 }, uA: { value: 1 }, uFuoco: { value: -1 } }
      // sul piano alto i concetti si dispongono per affinità, non per dove stanno in città: i legati si avvicinano, tutti si
      // scostano, ognuno resta un poco tirato verso il suo posto. Poi le famiglie (comunità di parole legate) si raccolgono
      // e ciascuna ha un alone e il nome della sua parola più forte. I fili tratteggiati scendono al posto vero in città.
      { const cx = NODI_C.reduce((a, N) => a + N.U.x, 0) / NODI_C.length, cz = NODI_C.reduce((a, N) => a + N.U.z, 0) / NODI_C.length, Rm = Math.max(...NODI_C.map(N => Math.hypot(N.U.x - cx, N.U.z - cz))) || 1
        const Q = NODI_C.map(N => ({ x: N.U.x, z: N.U.z, ax: N.U.x, az: N.U.z })), lega = []
        for (const N of NODI_C) for (const v of N.P.vicini ?? []) { const j = idx.get(v); if (j != null) lega.push([idx.get(N.P.w), j]) }
        const RIP = Math.max(90, Rm * 0.16), MOLLA = Math.max(120, Rm * 0.22)
        for (let it = 0; it < 300; it++) { const f = 1 - it / 340
          for (let i = 0; i < Q.length; i++) for (let j = i + 1; j < Q.length; j++) { const A = Q[i], B = Q[j], dx = B.x - A.x, dz = B.z - A.z, d = Math.hypot(dx, dz) || 0.1; if (d < RIP * 2) { const k = (RIP * 2 - d) / d * 0.04 * f; A.x -= dx * k; A.z -= dz * k; B.x += dx * k; B.z += dz * k } }
          for (const [i, j] of lega) { const A = Q[i], B = Q[j], dx = B.x - A.x, dz = B.z - A.z, d = Math.hypot(dx, dz) || 0.1, k = (d - MOLLA) / d * 0.03 * f; A.x += dx * k; A.z += dz * k; B.x -= dx * k; B.z -= dz * k }
          for (const A of Q) { A.x += (A.ax - A.x) * 0.006 + (cx - A.x) * 0.002; A.z += (A.az - A.z) * 0.006 + (cz - A.z) * 0.002 } }
        NODI_C.forEach((N, i) => { N.p.x = Q[i].x; N.p.z = Q[i].z })
        // le famiglie: propagazione delle etichette sui legami
        const fam = NODI_C.map((_, i) => i), vic = NODI_C.map(() => []); for (const [i, j] of lega) { vic[i].push(j); vic[j].push(i) }
        for (let it = 0; it < 12; it++) for (const i of NODI_C.map((_, i) => i).sort((a, b) => ((a * 7919 + it * 31) % 97) - ((b * 7919 + it * 31) % 97))) { const c = new Map(); for (const j of vic[i]) c.set(fam[j], (c.get(fam[j]) ?? 0) + 1 + NODI_C[j].imp); let b = fam[i], bv = -1; for (const [k, v] of c) if (v > bv || (v === bv && k < b)) { bv = v; b = k } fam[i] = b }
        URB.famiglie = new Map(); NODI_C.forEach((N, i) => { N.fam = fam[i]; if (!URB.famiglie.has(fam[i])) URB.famiglie.set(fam[i], []); URB.famiglie.get(fam[i]).push(N) }) }
      // gli archi: ogni legame sale da una parola e scende sull'altra (l'arco toglie gli incroci all'occhio); prima i più forti
      const archi = [], vist = new Set()
      for (const N of NODI_C) for (const v of N.P.vicini ?? []) { const j = idx.get(v); if (j == null) continue; const M = NODI_C[j], k = [N.P.w, v].sort().join('|'); if (vist.has(k)) continue; vist.add(k); archi.push({ A: N, B: M, forza: N.imp + M.imp }) }
      archi.sort((a, b) => b.forza - a.forza); { const pa = NODI_C.map((_, i) => i), su = i => pa[i] === i ? i : (pa[i] = su(pa[i])); for (const E of archi) { const a = su(idx.get(E.A.P.w)), b = su(idx.get(E.B.P.w)); E.ossatura = a !== b; if (a !== b) pa[a] = b } }
      const nastri = (larghezza, colore, alfa0) => { const pos = [], lato = [], dir = [], larg = [], liv = [], ab = []
        for (const E of archi) { const a = E.A.p, b = E.B.p, L = Math.hypot(b.x - a.x, b.z - a.z), mid = new THREE.Vector3((a.x + b.x) / 2, Math.max(a.y, b.y) + L * 0.22, (a.z + b.z) / 2), P = new THREE.QuadraticBezierCurve3(a, mid, b).getPoints(28)
          const w = larghezza * (E.A.prin && E.B.prin ? 1.6 : E.A.prin || E.B.prin ? 1.15 : 0.8), lv = E.ossatura ? (E.A.prin || E.B.prin ? 0 : 1) : 2 // 0 si vede da lontano, 1 a metà, 2 solo da vicino
          for (let i = 0; i < P.length - 1; i++) { const p0 = P[i], p1 = P[i + 1], ex = p1.x - p0.x, ez = p1.z - p0.z, l = Math.hypot(ex, ez) || 1, ux = -ez / l, uz = ex / l
            for (const [q, s] of [[p0, -1], [p0, 1], [p1, -1], [p0, 1], [p1, 1], [p1, -1]]) { pos.push(q.x, q.y, q.z); lato.push(s); dir.push(ux, uz); larg.push(w); liv.push(lv); ab.push(idx.get(E.A.P.w), idx.get(E.B.P.w)) } } }
        const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('lato', new THREE.Float32BufferAttribute(lato, 1)); g.setAttribute('dir', new THREE.Float32BufferAttribute(dir, 2)); g.setAttribute('larg', new THREE.Float32BufferAttribute(larg, 1)); g.setAttribute('liv', new THREE.Float32BufferAttribute(liv, 1)); g.setAttribute('ab', new THREE.Float32BufferAttribute(ab, 2))
        const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: { ...U_, uCol: { value: new THREE.Color(colore) }, uA0: { value: alfa0 } }, transparent: true, depthWrite: false, depthTest: false,
          vertexShader: `attribute float lato; attribute vec2 dir; attribute float larg; attribute float liv; attribute vec2 ab; uniform float uWpp; uniform float uA; uniform float uFuoco; varying float vA;
            void main(){ float soglia = uA > .75 ? 0. : uA > .4 ? 1. : 2.; float vis = liv <= soglia ? 1. : 0.;
              float f = uFuoco < 0. ? 1. : (abs(ab.x - uFuoco) < .5 || abs(ab.y - uFuoco) < .5 ? 1.8 : .12); if (uFuoco >= 0. && f > 1.) vis = 1.;
              vA = vis * min(1., f); vec3 p = position + vec3(dir.x, 0., dir.y) * lato * larg * max(1., f * .8) * uWpp * .5; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.); }`,
          fragmentShader: 'uniform vec3 uCol; uniform float uA0; uniform float uA; varying float vA; void main(){ if (vA < .01) discard; gl_FragColor = vec4(uCol, uA0 * uA * vA); }' }))
        m.frustumCulled = false; return m }
      const alone = nastri(4.5, 0x05080c, 0.55), luce = nastri(1.6, 0x8ff3ff, 0.95); alone.renderOrder = 20; luce.renderOrder = 21; scena.add(alone); scena.add(luce)
      // i fili tratteggiati che legano ogni parola al suo posto in città
      const fp = []; for (const N of NODI_C) fp.push(N.p.x, N.p.y, N.p.z, N.U.x, 0.5, N.U.z)
      const gf = new THREE.BufferGeometry(); gf.setAttribute('position', new THREE.Float32BufferAttribute(fp, 3)); const fili = new THREE.LineSegments(gf, new THREE.LineDashedMaterial({ color: 0x8ff3ff, dashSize: 6, gapSize: 7, transparent: true, opacity: 0.45, depthWrite: false })); fili.computeLineDistances(); fili.renderOrder = 19; scena.add(fili)
      // i riquadri (un mirino in un quadrato) e la griglia del piano, appena accennata
      const mirino = (() => { const cv = document.createElement('canvas'); cv.width = cv.height = 64; const g = cv.getContext('2d'); g.fillStyle = 'rgba(5,8,12,.75)'; g.fillRect(8, 8, 48, 48); g.strokeStyle = '#8ff3ff'; g.lineWidth = 3; g.strokeRect(10, 10, 44, 44); g.beginPath(); g.moveTo(32, 18); g.lineTo(32, 46); g.moveTo(18, 32); g.lineTo(46, 32); g.stroke(); return new THREE.CanvasTexture(cv) })()
      const punti = []; for (const [quali, px] of [[NODI_C.filter(N => N.prin), 16], [NODI_C.filter(N => !N.prin), 9]]) { const pp = []; for (const N of quali) pp.push(N.p.x, N.p.y, N.p.z); const gp = new THREE.BufferGeometry(); gp.setAttribute('position', new THREE.Float32BufferAttribute(pp, 3)); const pt = new THREE.Points(gp, new THREE.PointsMaterial({ map: mirino, size: px, sizeAttenuation: false, transparent: true, depthWrite: false, depthTest: false })); pt.renderOrder = 22; scena.add(pt); punti.push(pt) }
      let gx0 = Infinity, gx1 = -Infinity, gz0 = Infinity, gz1 = -Infinity; for (const N of NODI_C) { gx0 = Math.min(gx0, N.p.x); gx1 = Math.max(gx1, N.p.x); gz0 = Math.min(gz0, N.p.z); gz1 = Math.max(gz1, N.p.z) }
      const GM = 400, griglia = new THREE.Mesh(new THREE.PlaneGeometry(gx1 - gx0 + GM * 2, gz1 - gz0 + GM * 2), new THREE.ShaderMaterial({ uniforms: { uA: U_.uA }, transparent: true, depthWrite: false, depthTest: false,
        vertexShader: 'varying vec2 vP; varying vec2 vU; void main(){ vU = uv; vP = (modelMatrix * vec4(position,1.)).xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
        fragmentShader: 'uniform float uA; varying vec2 vP; varying vec2 vU; void main(){ vec2 g = abs(fract(vP / 160.) - .5); float l = 1. - smoothstep(.0, .012, min(g.x, g.y) - .488); float bordo = smoothstep(0., .12, min(min(vU.x, 1.-vU.x), min(vU.y, 1.-vU.y))); gl_FragColor = vec4(vec3(.56,.95,1.), l * .16 * bordo * uA); }' }))
      griglia.rotation.x = -Math.PI / 2; griglia.position.set((gx0 + gx1) / 2, H0 - 10, (gz0 + gz1) / 2); griglia.renderOrder = 18; scena.add(griglia)
      // gli aloni delle famiglie: una macchia morbida sotto ogni gruppo, e il nome della famiglia (la sua parola più forte)
      const aloni = []; { const cvA = document.createElement('canvas'); cvA.width = cvA.height = 128; const gA = cvA.getContext('2d'), gr = gA.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(143,243,255,.22)'); gr.addColorStop(0.7, 'rgba(143,243,255,.08)'); gr.addColorStop(1, 'rgba(143,243,255,0)'); gA.fillStyle = gr; gA.fillRect(0, 0, 128, 128); const txA = new THREE.CanvasTexture(cvA)
        for (const membri of URB.famiglie.values()) { if (membri.length < 3) continue; const x = membri.reduce((a, N) => a + N.p.x, 0) / membri.length, z = membri.reduce((a, N) => a + N.p.z, 0) / membri.length, r = Math.max(...membri.map(N => Math.hypot(N.p.x - x, N.p.z - z))) + 90
          const m = new THREE.Mesh(new THREE.PlaneGeometry(r * 2.2, r * 2.2), new THREE.MeshBasicMaterial({ map: txA, transparent: true, depthWrite: false, depthTest: false })); m.rotation.x = -Math.PI / 2; m.position.set(x, H0 - 5, z); m.renderOrder = 18; scena.add(m); aloni.push(m)
          const capo = membri.slice().sort((a, b) => b.imp - a.imp)[0], e = etichetta(`<div style="font:500 11px 'JetBrains Mono',monospace;letter-spacing:.3em;text-transform:uppercase;color:#05080c;background:rgba(143,243,255,.75);padding:2px 8px">famiglia «${esc(capo.P.w)}» · ${membri.length}</div>`, new THREE.Vector3(x, H0 - 5, z + r * 0.9), 0); aloni.push({ e }) } }
      // i nomi: maiuscoletto monospazio su una targhetta scura, i principali con il numero delle tavole
      const nomi = NODI_C.map((N, k) => { const e = etichetta(`<div style="font:${N.prin ? 600 : 500} ${N.prin ? 13 : 10}px 'JetBrains Mono',monospace;letter-spacing:.14em;text-transform:uppercase;color:#bff8ff;background:rgba(5,8,12,.78);border:1px solid rgba(143,243,255,.45);padding:${N.prin ? '3px 7px' : '2px 5px'};white-space:nowrap;cursor:pointer">${esc(N.P.w)}${N.prin ? `<span style="opacity:.55;font-weight:400"> · ${N.tav.length}</span>` : ''}</div>`, N.p, 0, 'concetto')
        e.el.style.pointerEvents = 'auto'; e.el.onclick = ev => { ev.stopPropagation(); fuoco(k) }; return { e, N } })
      // il fuoco: un concetto e i suoi legami accesi, le sue tavole segnate per terra
      let segni = null
      const fuoco = k => { U_.uFuoco.value = k; if (segni) { scena.remove(segni); segni.geometry.dispose(); segni = null } if (k < 0) return
        const N = NODI_C[k], T = (URB.tavVicine ? URB.tavVicine(N.U.x, N.U.z, 1e5) : []).filter(T => N.tav.includes(T.p)), cv = document.createElement('canvas'); cv.width = cv.height = 64; const g = cv.getContext('2d'); g.strokeStyle = '#8ff3ff'; g.lineWidth = 6; g.strokeRect(3, 3, 58, 58)
        segni = new THREE.InstancedMesh(new THREE.PlaneGeometry(24, 29), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(cv), transparent: true, depthWrite: false }), Math.max(1, T.length)); const m4 = new THREE.Matrix4(), q = new THREE.Quaternion()
        T.forEach((t, i) => { q.setFromEuler(new THREE.Euler(-Math.PI / 2, t.ry, 0, 'YXZ')); m4.compose(new THREE.Vector3(t.x, 0.42, t.z), q, new THREE.Vector3(1, 1, 1)); segni.setMatrixAt(i, m4) }); segni.count = T.length; segni.renderOrder = 5; scena.add(segni)
        scheda(schedaParola(N.P)) }
      URB.fuocoVia = () => fuoco(-1)
      // quando si vede lo strato: da sé (si dissolve avvicinandosi), sempre, o mai — col bottone
      let modo = URB.pagina ? 'spenti' : 'da sé'; const bt = document.createElement('button'); bt.style.cssText = "position:fixed;left:50%;bottom:44px;transform:translateX(130px);height:38px;padding:0 12px;border:1px solid rgba(143,243,255,.5);background:rgba(5,8,12,.8);color:#bff8ff;font:500 10px 'JetBrains Mono',monospace;letter-spacing:.14em;text-transform:uppercase;cursor:pointer;z-index:6"
      const scrivi = () => { bt.textContent = 'concetti: ' + modo }; scrivi(); bt.onclick = () => { modo = modo === 'da sé' ? 'sempre' : modo === 'sempre' ? 'spenti' : 'da sé'; scrivi() }; document.body.appendChild(bt)
      URB.aggiornaGrafo = () => { U_.uWpp.value = (cam.top - cam.bottom) / cam.zoom / Math.max(1, R.domElement.clientHeight)
        const a = modo === 'sempre' ? 1 : modo === 'spenti' ? 0 : Math.max(0, Math.min(0.7, (O.dist - 520) / 900)); U_.uA.value = a
        alone.visible = luce.visible = fili.visible = griglia.visible = a > 0.02; for (const o of aloni) { if (o.e) o.e.lontano = a > 0.6 ? 1e6 : 0; else { o.visible = a > 0.02; o.material.opacity = a } } for (const pt of punti) { pt.visible = a > 0.02; pt.material.opacity = a } fili.material.opacity = 0.45 * a
        for (const { e, N } of nomi) e.lontano = a < 0.25 ? 0 : N.prin ? 1e6 : a > 0.4 && U_.uFuoco.value < 0 ? 0 : 1e6 }
    }
    // i nomi delle strade: le relazioni più forti tra le parole danno il nome al tratto più lungo della strada che le unisce,
    // scritto per terra lungo la strada (corso «arte» e «opera»)
    if (URB.forma === 'viva' && URB.relazioni && REGIA.nomiVie) { const usati = new Set()
      for (const Rl of URB.relazioni.slice().sort((a, b) => b.peso - a.peso).slice(0, 18)) { let best = null
        for (let k = 1; k < (Rl.via?.length ?? 0); k++) { const S0 = URB.lati.get(URB.latoK(Rl.via[k - 1], Rl.via[k])); if (S0 && !usati.has(S0) && S0.Lp > 70 && (!best || S0.Lp > best.Lp)) best = S0 }
        if (!best) continue; usati.add(best); const nome = `${best.largo > 9 ? 'corso' : 'via'} «${Rl.A}» e «${Rl.B}»`, i = Math.floor(best.pts.length / 2), a = best.pts[Math.max(0, i - 1)], b = best.pts[Math.min(best.pts.length - 1, i + 1)]
        let ang = Math.atan2(-(b[1] - a[1]), b[0] - a[0]); if (Math.cos(ang) < 0) ang += Math.PI
        const sc = scritta(nome, Math.max(3, best.largo * 0.42), '#4a4038', 600); sc.rotation.set(-Math.PI / 2, 0, ang, 'XYZ'); sc.rotation.order = 'YXZ'; sc.rotation.set(-Math.PI / 2, ang, 0); sc.position.set((a[0] + b[0]) / 2, 0.34, (a[1] + b[1]) / 2); sc.renderOrder = 4; if ((sc.userData.largo ?? 0) < best.Lp * 0.9) scena.add(sc) } }
    // la pagina: i fondi delle sezioni, i filetti, i titoli composti per terra
    if (URB.pagina) { const inch = '#1a1620'
      for (const S0 of URB.sezioni) { const W0 = S0.x1 - S0.x0 + 16, H0 = S0.z1 - S0.z0 + 16, fo = new THREE.Mesh(new THREE.PlaneGeometry(W0, H0), new THREE.MeshStandardMaterial({ color: 0xf7f3ea, roughness: 1 })); fo.rotation.x = -Math.PI / 2; fo.position.set((S0.x0 + S0.x1) / 2, 0.12, (S0.z0 + S0.z1) / 2); fo.receiveShadow = true; scena.add(fo)
        const fl = new THREE.Mesh(new THREE.PlaneGeometry(S0.x1 - S0.x0, 0.9), new THREE.MeshBasicMaterial({ color: 0x1a1620 })); fl.rotation.x = -Math.PI / 2; fl.position.set((S0.x0 + S0.x1) / 2, 0.2, S0.filetto); scena.add(fl)
        const fl2 = fl.clone(); fl2.scale.y = 2.2; fl2.position.z = S0.z0 + 4; scena.add(fl2) }
      for (const T of URB.titoli) { const sc = scritta(T.testo, T.alto, inch, T.peso); sc.rotation.set(-Math.PI / 2, 0, 0); sc.position.set(T.x + (sc.userData.largo ?? 0) / 2, 0.3, T.z); sc.renderOrder = 4; scena.add(sc)
        if (T.sotto) { const s2 = scritta(T.sotto, T.alto * 0.28, '#6b6470', 500); s2.rotation.set(-Math.PI / 2, 0, 0); s2.position.set(T.x + (s2.userData.largo ?? 0) / 2, 0.3, T.z + T.alto * 0.55); scena.add(s2) } } }
    // i nomi dei viali: la parola che pesa di più nel quartiere
    if (URB.nomiViali) for (const [k, w] of URB.nomiViali) { const sv = URB.strade.find(s => s.tipo === 'viale' && URB.parole.get(w)?.viale === s); if (!sv) continue; const q = sv.pts[1], a = sv.pts[0]; etichetta(`<div class="s" style="font-style:italic;opacity:.85">viale «${esc(w)}»</div>`, new THREE.Vector3((a[0] * 0.3 + q[0] * 0.7), 3, (a[1] * 0.3 + q[1] * 0.7)), 1400) }
    // i nomi dei corsi: le due parole che legano
    if (URB.forma !== 'viva') for (const R of URB.relazioni.slice().sort((a, b) => b.peso - a.peso)) { const n = R.via[Math.floor(R.via.length / 2)], m = R.via[Math.floor(R.via.length / 2) - 1] ?? n, [ax, az] = URB.nodoXZ(n), [bx, bz] = URB.nodoXZ(m)
      etichetta(`<div class="s" style="font-style:italic;opacity:.8">corso «${esc(R.A)}» e «${esc(R.B)}»</div>`, new THREE.Vector3((ax + bx) / 2, 3, (az + bz) / 2), 520) }
  }

  // ── i legami tra le tavole: scie sottili di luce, e lucine che ci corrono sopra (azzurre e ambra) ─────────────────
  const corse = []
  {
    const glow = (() => { const cv = document.createElement('canvas'); cv.width = cv.height = 64; const g = cv.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.25, 'rgba(255,255,255,.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(cv) })()
    const coppie = (D.fili ?? []).filter(([a, b]) => meshDi.has(D.punti[a]?.id) && meshDi.has(D.punti[b]?.id)).sort((x, y) => y[2] - x[2]).slice(0, 60)
    const lin = [], col = [], COL = [new THREE.Color(0x8fd0ff), new THREE.Color(0xffb46a)]
    for (const [a, b, w] of coppie) {
      const A = meshDi.get(D.punti[a].id).m.position, B = meshDi.get(D.punti[b].id).m.position, M = A.clone().lerp(B, 0.5); M.y = Math.min(A.y, B.y) - 6 - A.distanceTo(B) * 0.08
      const pts = new THREE.QuadraticBezierCurve3(A.clone(), M, B.clone()).getPoints(24), c = COL[(a + b) % 2]
      for (let k = 0; k < pts.length - 1; k++) { lin.push(pts[k].x, pts[k].y, pts[k].z, pts[k + 1].x, pts[k + 1].y, pts[k + 1].z); col.push(c.r, c.g, c.b, c.r, c.g, c.b) }
      corse.push({ pts, t: Math.random(), v: 0.05 + Math.random() * 0.08, c })
    }
    const gl = new THREE.BufferGeometry(); gl.setAttribute('position', new THREE.Float32BufferAttribute(lin, 3)); gl.setAttribute('color', new THREE.Float32BufferAttribute(col, 3))
    scena.add(new THREE.LineSegments(gl, new THREE.LineBasicMaterial({ visible: false, vertexColors: true, transparent: true, opacity: 0.18, blending: THREE.AdditiveBlending, depthWrite: false }))) // i legami ora sono le strade
    const pos = new Float32Array(corse.length * 3), cc = new Float32Array(corse.length * 3); corse.forEach((q, i) => cc.set([q.c.r, q.c.g, q.c.b], i * 3))
    const gp = new THREE.BufferGeometry(); gp.setAttribute('position', new THREE.BufferAttribute(pos, 3)); gp.setAttribute('color', new THREE.BufferAttribute(cc, 3))
    var lucine = new THREE.Points(gp, new THREE.PointsMaterial({ visible: false, size: 14, map: glow, vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, sizeAttenuation: false })); scena.add(lucine)
    var muoviLucine = dt => { const P = lucine.geometry.attributes.position; corse.forEach((q, i) => { q.t = (q.t + q.v * dt) % 1; const f = q.t * (q.pts.length - 1), k = Math.floor(f), u = f - k, A = q.pts[k], B = q.pts[Math.min(k + 1, q.pts.length - 1)]; P.setXYZ(i, A.x + (B.x - A.x) * u, A.y + (B.y - A.y) * u, A.z + (B.z - A.z) * u) }); P.needsUpdate = true }
  }

  // ── le tavole colorano il prato sotto di sé: la loro luce cade per terra, morbida ───────────────────────────────
  const macchieSotto = []
  {
    const cv = document.createElement('canvas'); cv.width = cv.height = 64; const g = cv.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, '#fff'); gr.addColorStop(1, '#000'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); const alfa = new THREE.CanvasTexture(cv)
    for (const [, o] of meshDi) { if (!o.m.material?.isMeshBasicMaterial) continue
      const W = (o.w ?? 10) * 1.9, x = o.m.position.x, z = o.m.position.z
      const mm = new THREE.MeshBasicMaterial({ alphaMap: alfa, transparent: true, opacity: 0.6, blending: THREE.AdditiveBlending, depthWrite: false, color: 0x000000 })
      mm.userData.pieno = true; const d = new THREE.Mesh(toppa(x - W / 2, z - W / 2, W, W, 0.3, 6), mm); d.visible = false; d.renderOrder = 2; scena.add(d); macchieSotto.push({ d, src: o.m.material }) }
  }

  // i graffiti: una tavola di un altro quartiere stesa di notte vicino alla sala, appena storta
  for (const c of costr.filter(c => c.tipo === 'graffito')) {
    const A = sale.find(s => s.c.id === c.a), p = posDi.get(c.dati?.tavola); if (!A || !p?.img || URB.campi) continue
    let x, z, y, m
    if (URB.stese) { // nella città viva il graffito sta per terra, in fila lungo il bordo della sala (dietro, lontano dalla porta)
      const LA = URB.lotti.get('capsula:' + A.c.id), k = (A.graffiti = (A.graffiti ?? 0) + 1) - 1, lato = (LA?.lx ?? 118), per = Math.max(1, Math.floor(lato / 13)), fila = Math.floor(k / per), col = k % per
      ;[x, z] = A.aMondo(-lato / 2 + 6.5 + col * 13, -(LA?.lz ?? 96) / 2 - 10 - fila * 15); y = altezza(x, z)
      m = new THREE.Mesh(new THREE.PlaneGeometry(10, 12.5), tavolaMat(p.id)); m.position.set(x, y + 0.45, z); m.rotation.set(-Math.PI / 2, A.verso, 0, 'YXZ'); scena.add(m) }
    else { x = A.centro.x + (caso() - 0.5) * 50; z = A.centro.z + (caso() - 0.5) * 50; y = altezza(x, z)
      m = new THREE.Mesh(new THREE.PlaneGeometry(10, 12.5), tavolaMat(p.id)); m.position.set(x, y + 16, z); m.rotation.set(0, Math.floor(caso() * 2) * Math.PI / 2, (caso() - 0.5) * 0.15); scena.add(m) }
    m.userData = { tipo: 'tavola', p, graffito: nomeDi(c.chi) }; cliccabili.push(m)
  }
  // il monumento: la tavola più amata, stesa in piazza e sollevata in rilievo
  for (const c of costr.filter(c => c.tipo === 'monumento' && c.dati?.tavola)) { const p = posDi.get(c.dati.tavola); if (!p?.img) continue; const m = rilievo(p.id, 40, 50, 9); m.rotation.x = -Math.PI / 2; m.position.set(PZ.x, PZ.y + 1.5, PZ.z); scena.add(m); m.userData = { tipo: 'tavola', p, monumento: true }; cliccabili.push(m) }
  // i mondi scoperti dall'osservatorio: solo un nome sul suolo, ai margini
  for (const c of costr.filter(c => c.tipo === 'torre')) { const a = c.pos?.angolo ?? caso() * 6.28, x = Math.max(-LX / 2 + 15, Math.min(LX / 2 - 15, PZ.x + Math.cos(a) * LX * 0.45)), z = Math.max(-LZ / 2 + 15, Math.min(LZ / 2 - 15, PZ.z + Math.sin(a) * LZ * 0.45)), y = altezza(x, z); etichetta(`<div class="s">un mondo scoperto</div><div class="t" style="font-size:12px">${esc(c.nome)}</div>`, new THREE.Vector3(x, y + 16, z), 700) }
  // il guardaroba: un posto in piazza dove si va a cambiarsi (un cerchio a terra e un appendiabiti)
  const GUARD = new THREE.Vector3(PZ.x - 40, 0, PZ.z + 34); GUARD.y = altezza(GUARD.x, GUARD.z)
  if (!D.vita) etichetta('<div class="t" style="font-size:13px">il guardaroba</div><div class="s">qui ci si cambia</div>', GUARD.clone().add(new THREE.Vector3(0, 18, 0)), 600)
  etichetta(`<div class="t">${esc(D.nome ?? 'La città senza nome')}</div><div class="s">la piazza · giorno ${D.giorno}</div>`, PZ.clone().add(new THREE.Vector3(0, 75, 0)), 4000)
  // ── le strade: tratti tra gli angoli degli isolati. I corsi larghi lastricati col cordolo, le vie, i sentieri di terra
  // battuta; la piazza tutta lastricata. Sotto, il pavimento nero con la griglia degli isolati appena accennata. ─────────
  {
    // il suolo, ovunque: terra battuta calda, e le strade dipinte sopra come una sola forma morbida (una maschera disegnata
    // a pennello tondo lungo le strade: niente pezzi dritti e palle). I sentieri restano terra più chiara, le vie e i corsi
    // sono sampietrini, i corsi più battuti hanno al centro le lastre. Ai margini la terra sfuma nel buio.
    {
      let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity
      for (const L of URB.lotti.values()) { const r = (L.r ?? Math.max(L.lx, L.lz) / 2); x0 = Math.min(x0, L.x - r); x1 = Math.max(x1, L.x + r); z0 = Math.min(z0, L.z - r); z1 = Math.max(z1, L.z + r) }
      for (const s of URB.strade) for (const [x, z] of s.pts) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z) }
      const cxS = (x0 + x1) / 2, czS = (z0 + z1) / 2, LS = Math.max(x1 - x0, z1 - z0) + 700, N = LEGGERA ? 1536 : 2560, k = N / LS
      const cv = document.createElement('canvas'); cv.width = cv.height = N; const g = cv.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, N, N)
      const P = ([x, z]) => [(x - cxS + LS / 2) * k, (z - czS + LS / 2) * k]
      const traccia = (pts, w, col) => { g.strokeStyle = col; g.lineWidth = Math.max(1.5, w * k); g.beginPath(); const p0 = P(pts[0]); g.moveTo(...p0)
        if (pts.length === 2) g.lineTo(...P(pts[1])); else { for (let i = 1; i < pts.length - 1; i++) { const a = P(pts[i]), b = P(pts[i + 1]); g.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2) } g.lineTo(...P(pts[pts.length - 1])) } g.stroke() }
      g.lineJoin = 'round'; g.lineCap = URB.forma === 'muffa' ? 'round' : 'square'; g.globalCompositeOperation = 'lighter'
      const ORD = { sentiero: 0, via: 1, corso: 2 }
      for (const s of URB.strade.slice().sort((a, b) => ORD[a.rango] - ORD[b.rango])) {
        if (URB.forma === 'viva') { traccia(s.pts, s.largo, 'rgb(255,0,0)'); if (s.rango !== 'sentiero') traccia(s.pts, Math.max(3.2, s.largo * 0.34), 'rgb(0,255,0)'); continue } // una sola pietra per tutte le strade: cambia solo quanto sono larghe
        traccia(s.pts, s.largo, s.rango === 'sentiero' ? 'rgb(110,0,0)' : 'rgb(255,0,0)')
        if (s.rango === 'corso') traccia(s.pts, s.largo * 0.45, 'rgb(0,255,0)') }
      // sotto ogni lotto una piazzola di terra battuta che si lega ai sentieri; le piazzette delle parole e la piazza lastricate
      g.globalCompositeOperation = 'lighter'
      if (URB.forma === 'viva') { g.globalCompositeOperation = 'source-over'; g.fillStyle = 'rgb(255,0,255)'; const slargo = (x, z, r, seme) => { // uno slargo, non un cerchio: la strada si allarga dove la gente si ferma, con l'orlo mosso
          const [qx, qz] = P([x, z]); let h = hashN0(String(seme)); const rr = () => ((h = (Math.imul(h, 1664525) + 1013904223) >>> 0) / 4294967296), sala = String(seme).startsWith('capsula:'), lobi = 2 + Math.floor(rr() * 3), f1 = rr() * 6.28, f2 = rr() * 6.28, st = sala ? 1 : 0.75 + rr() * 0.5, amp = sala ? 0.05 : 1
          g.beginPath(); for (let i = 0; i <= 48; i++) { const a = i / 48 * 6.283, rad = r * k * (1 + amp * (0.22 * Math.sin(a * lobi + f1) + 0.1 * Math.sin(a * (lobi + 3) + f2))); g.lineTo(qx + Math.cos(a) * rad * st, qz + Math.sin(a) * rad / st) } g.fill() }
        for (const L of new Set(URB.lotti.values())) if (L.radura) slargo(L.x, L.z, L.r, L.id); for (const Pw of URB.parole?.values() ?? []) slargo(Pw.x, Pw.z, Pw.r * 0.8, Pw.w) }
      else for (const L of new Set(URB.lotti.values())) { if (L.tipo === 'strada' || L.id === 'piazza') continue; const [qx, qz] = P([L.x, L.z]); g.save(); g.translate(qx, qz); g.rotate(-(L.ry ?? 0)); g.fillStyle = 'rgb(105,0,0)'; const w = (L.lx + 14) * k, h = (L.lz + 14) * k; g.beginPath(); g.roundRect ? g.roundRect(-w / 2, -h / 2, w, h, 6 * k) : g.rect(-w / 2, -h / 2, w, h); g.fill(); g.restore() }
      if (URB.forma !== 'viva') g.fillStyle = 'rgb(0,0,255)'; if (URB.forma !== 'viva') for (const Pw of URB.parole?.values() ?? []) { if (!Pw.r) continue; const [qx, qz] = P(URB.nodoXZ(Pw.n)); g.beginPath(); g.arc(qx, qz, Pw.r * k, 0, 7); g.fill() }
      const cv2 = document.createElement('canvas'); cv2.width = cv2.height = N; const g2 = cv2.getContext('2d'); g2.filter = 'blur(1.2px)'; g2.drawImage(cv, 0, 0); cv.width = cv.height = 1
      if (URB.forma === 'viva') { const NP = LEGGERA ? 2048 : 4096, cvP = document.createElement('canvas'); cvP.width = cvP.height = NP; const kP = NP / LS, txP = new THREE.CanvasTexture(cvP); txP.flipY = false; txP.minFilter = THREE.LinearMipmapLinearFilter; txP.anisotropy = 4
        URB.pittura = { g: cvP.getContext('2d'), tx: txP, k: kP, px: (x, z) => [(x - cxS + LS / 2) * kP, (z - czS + LS / 2) * kP], sporca: false } }
      const maschera = new THREE.CanvasTexture(cv2); maschera.minFilter = THREE.LinearFilter; maschera.generateMipmaps = false; maschera.flipY = false; // la riga 0 della tela è il nord, come nel mondo LIBERABILI.add(maschera)
      const mat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.96 })
      mat.onBeforeCompile = sh => {
        sh.uniforms.uPittura = { value: URB.pittura?.tx ?? maschera }; sh.uniforms.uDipinto = { value: URB.pittura ? 1 : 0 }; sh.uniforms.uPlastico = { value: PLASTICO ? 1 : 0 }; sh.uniforms.uSobrio = { value: URB.forma === 'viva' && REGIA.zen ? 0 : REGIA.sobrio }; sh.uniforms.uZen = { value: URB.forma === 'viva' && REGIA.zen ? 1 : 0 }; sh.uniforms.uTono = { value: TONO_CITTA }; sh.uniforms.uMask = { value: maschera }; sh.uniforms.uNebbia = { value: nebbia }; sh.uniforms.uB = { value: new THREE.Vector4(cxS - LS / 2, czS - LS / 2, LS, LS) }; sh.uniforms.uR = { value: new THREE.Vector4(cxS, czS, (LS - 700) * 0.62, LS * 1.6) }
        sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vMondo;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvMondo = (modelMatrix*vec4(position,1.)).xyz;')
        sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vMondo; uniform sampler2D uPittura; uniform float uDipinto; uniform float uPlastico; uniform float uSobrio; uniform vec3 uTono; uniform float uZen; uniform sampler2D uMask; uniform vec4 uB; uniform vec4 uR;
float h21(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float n21(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h21(i), h21(i+vec2(1.,0.)), f.x), mix(h21(i+vec2(0.,1.)), h21(i+1.), f.x), f.y); }
float fbm(vec2 p){ return n21(p)*.55 + n21(p*2.1+7.)*.28 + n21(p*4.3+13.)*.17; }
uniform vec3 uNebbia;
// il prato di Porto Vecchio (render.js, prato9): fili, ciuffi, fughe fredde, punte calde, chiazze secche
vec3 prato9(vec3 base, vec2 p){
  vec2 fw = fwidth(p); float mpp = max(fw.x, fw.y);
  float aa = 1. - smoothstep(.025, .07, mpp), aa2 = 1. - smoothstep(.04, .12, mpp);
  float cl = n21(p * 1.9) * .6 + n21(p * 4.6 + 3.) * .4, zo = n21(p * .21 + 11.), dryN = n21(p * .55 + 31.);
  vec2 a = mat2(.96, .28, -.28, .96) * p, b = mat2(.93, -.37, .37, .93) * p;
  float s1 = n21(a * vec2(19., 4.2)), s2 = n21(b * vec2(29., 6.) + 5.), s3 = n21(p * vec2(9., 2.4) + 17.);
  float bl = smoothstep(.55, .9, max(s1, s2 * .97)), gap = smoothstep(.32, .06, min(s1, s2));
  float tuft = smoothstep(.6, .85, s3) * smoothstep(.45, .7, cl);
  float k = .86 + (cl - .5) * .42 + (zo - .5) * .3;
  vec3 c = base * (k + (bl * .5 - gap * .38) * aa + tuft * .22 * aa2);
  c = mix(c, c * vec3(1.1, 1.07, .78), clamp(bl * aa * .55 + tuft * aa2 * .3, 0., 1.));
  c = mix(c, c * vec3(.8, .94, 1.12), gap * aa * .6);
  float dry = smoothstep(.7, .88, dryN) * (1. - tuft);
  c = mix(c, vec3(dot(c, vec3(.3, .59, .11))) * vec3(1.2, 1.15, .8), dry * .25);
  return c; }`).replace('#include <color_fragment>', `#include <color_fragment>
        vec4 mk = texture2D(uMask, vec2((vMondo.x - uB.x)/uB.z, (vMondo.z - uB.y)/uB.w));
        float strada = smoothstep(.30, .62, mk.r), sentiero = smoothstep(.14, .36, mk.r) * (1. - strada), corso = smoothstep(.35, .7, mk.g);
        // il prato di Porto Vecchio dappertutto: verde morbido con riflessi giallini e rosati, la sua grana di fili e ciuffi
        float a1 = fbm(vMondo.xz*.012), a2 = fbm(vMondo.xz*.09 + 4.), a3 = n21(vMondo.xz*.9);
        float m1 = fbm(vMondo.xz * .010), m2 = fbm(vMondo.xz * .023 + 9.), m3 = fbm(vMondo.xz * .006 + 21.);
        vec3 verde = vec3(.36,.66,.32);
        verde = mix(verde, vec3(.70,.78,.42), smoothstep(.52, .78, m1) * .5);
        verde = mix(verde, vec3(.76,.64,.60), smoothstep(.55, .82, m2) * .28);
        verde = mix(verde, vec3(.24,.56,.40), smoothstep(.6, .85, m3) * .4);
        vec3 terra = mix(prato9(verde, vMondo.xz * .45), verde, .35);
        terra = mix(terra, vec3(dot(terra, vec3(.3,.59,.11))), .18);   // un poco più pastello
        vec3 battuta = mix(vec3(.62,.52,.40), vec3(.72,.61,.47), a2) * (.92 + .12*a3);
        // i sampietrini: file sfalsate di cubetti, ognuno della sua tinta, le fughe scure
        vec2 q = vMondo.xz / 2.3; q.x += .5*mod(floor(q.y), 2.); vec2 f = fract(q) - .5, id = floor(q); float hh = h21(id);
        float fuga = smoothstep(.36, .48, max(abs(f.x), abs(f.y)));
        vec3 pietra = mix(vec3(.46,.43,.40), vec3(.60,.55,.49), hh) * (1. - .55*fuga) * (.93 + .1*a3);
        // le lastre del corso: grandi, posate a correre
        vec2 l = vMondo.xz / vec2(6.5, 4.2); l.x += .5*mod(floor(l.y), 2.); vec2 fl = fract(l) - .5; float hl = h21(floor(l));
        float fugaL = smoothstep(.45, .49, max(abs(fl.x), abs(fl.y)));
        vec3 lastra = mix(vec3(.62,.58,.52), vec3(.72,.67,.60), hl) * (1. - .45*fugaL);
        vec3 c = mix(terra, battuta, sentiero);
        float piazzola = smoothstep(.35, .7, mk.b); vec3 lastr = mix(vec3(.66,.62,.56), vec3(.76,.71,.64), hl) * (1. - .35*fugaL); // le piazzette delle parole
        c = mix(c, pietra, strada); c = mix(c, lastra, corso * strada); c = mix(c, lastr, piazzola);
        float orlo = smoothstep(.18, .32, mk.r) * (1. - smoothstep(.32, .5, mk.r)); c *= 1. - .35*orlo;   // il bordo della strada, un poco in ombra
        if (uDipinto > .5) { vec4 pt = texture2D(uPittura, vec2((vMondo.x - uB.x)/uB.z, (vMondo.z - uB.y)/uB.w)); c = mix(c, pt.rgb * mix(1., .55 + .45*(1. - fuga), strada), pt.a * mix(.96, .6, strada)); } // la pittura degli abitanti: sul prato piena, sulle pietre come gesso
        if (uPlastico > .5) { // il plastico: cartoncino caldo, le strade appena incise, la pittura come acquerello leggero
          vec3 carta = vec3(.93, .905, .86) * (.97 + .05 * fbm(vMondo.xz * .02)) * (.985 + .02 * a3);
          vec3 inciso = vec3(.86, .83, .78);
          float bordo = smoothstep(.2, .3, mk.r) * (1. - smoothstep(.3, .42, mk.r));
          c = mix(carta, inciso, strada * .9 + sentiero * .5); c *= 1. - .16 * bordo;
          if (uDipinto > .5) { vec4 pt = texture2D(uPittura, vec2((vMondo.x - uB.x)/uB.z, (vMondo.z - uB.y)/uB.w)); c = mix(c, mix(c, pt.rgb, .55), pt.a * .55); } }
        { float l = dot(c, vec3(.3,.59,.11)); c = mix(c, mix(vec3(l), uTono * (l / max(.01, dot(uTono, vec3(.3,.59,.11)))), .35), uSobrio); c = mix(c, vec3(.5 + (l - .5) * .7), uSobrio * .35); } // il fondo si ritira (la terza voce: tono su tono, nei colori della città)
        if (uZen > .5) { // il giardino: muschio quieto, sabbia e ghiaietto dove si cammina (il sentiero si scava nella terra), pietre posate dove si passa di più, sabbia rastrellata negli slarghi
          float m1 = fbm(vMondo.xz * .008), m2 = fbm(vMondo.xz * .05 + 3.), m3 = n21(vMondo.xz * 1.7);
          vec3 muschio = mix(vec3(.36,.45,.29), vec3(.47,.55,.35), m1) * (.93 + .1 * m2) * (.97 + .05 * m3);
          muschio = mix(muschio, vec3(.55,.53,.42), smoothstep(.62, .8, fbm(vMondo.xz * .015 + 7.)) * .35);   // chiazze più secche
          vec2 gq = vMondo.xz * 3.2; float gr = h21(floor(gq)), gp = length(fract(gq) - .5);
          vec3 sabbia = mix(vec3(.78,.73,.64), vec3(.85,.81,.73), n21(vMondo.xz * .3)) * (.96 + .06 * n21(vMondo.xz * 9.));
          sabbia *= 1. - .16 * step(.86, gr) * smoothstep(.32, .18, gp); sabbia *= 1. + .08 * step(gr, .06) * smoothstep(.32, .18, gp);   // il ghiaietto, sassolini chiari e scuri
          float scavo = smoothstep(.12, .55, mk.r), bordoS = smoothstep(.08, .25, mk.r) * (1. - smoothstep(.25, .5, mk.r));
          vec3 cz = mix(muschio, vec3(.46,.38,.29), smoothstep(.04, .2, mk.r) * .8);   // la terra smossa ai lati
          cz = mix(cz, sabbia, scavo); cz *= 1. - .22 * bordoS;   // l'orlo un poco in ombra: il sentiero è più basso
          // le pietre posate: una ogni passo, di forma e tinta sua, con la sua ombra
          vec2 sp = vMondo.xz / 6.2, si = floor(sp); float best = 9., hb = 0.; for (int a = -1; a <= 1; a++) for (int b = -1; b <= 1; b++) { vec2 c2 = si + vec2(float(a), float(b)), o = vec2(h21(c2), h21(c2 + 7.)) * .7 + .15; float d = length((sp - c2 - o) * vec2(1., 1.15 + .4 * h21(c2 + 3.))) * (1. + .25 * n21((sp - c2) * 4. + c2)); if (d < best) { best = d; hb = h21(c2 + 11.); } }
          float pietraK = smoothstep(.36, .32, best) * smoothstep(.45, .7, mk.g) * step(.25, hb), ombraP = smoothstep(.44, .36, best) * smoothstep(.45, .7, mk.g) * step(.25, hb) * (1. - pietraK);
          vec3 sasso = mix(vec3(.50,.49,.47), vec3(.66,.64,.60), hb) * (.9 + .14 * n21(vMondo.xz * 2.2)) * (1. - .1 * smoothstep(.2, .34, best));
          cz *= 1. - .3 * ombraP; cz = mix(cz, sasso, pietraK);
          // la sabbia rastrellata negli slarghi: righe parallele, piegate appena
          float sl = smoothstep(.35, .7, mk.b), rig = .5 + .5 * sin((vMondo.x * .6 + vMondo.z * .35) * 2.2 + n21(vMondo.xz * .05) * 6.);
          cz = mix(cz, mix(sabbia * .9, sabbia * 1.06, smoothstep(.2, .8, rig)), sl);
          if (uDipinto > .5) { vec4 pt = texture2D(uPittura, vec2((vMondo.x - uB.x)/uB.z, (vMondo.z - uB.y)/uB.w)); cz = mix(cz, pt.rgb, pt.a * mix(.92, .45, scavo)); }
          c = cz; }
        diffuseColor.rgb = pow(c, vec3(2.2));`).replace('#include <fog_fragment>', `#include <fog_fragment>
        gl_FragColor.rgb = mix(gl_FragColor.rgb, uNebbia, smoothstep(uR.z, uR.w, length(vMondo.xz - uR.xy)));   // ai margini il prato sfuma nella foschia del cielo`)
      }
      // gli alberi del prato (pini a ombrello, cipressi, ulivi), a boschetti, solo dove non ci sono strade, lotti o tavole
      const datiS = g2.getImageData(0, 0, N, N).data; URB.suoloLibero = (x, z) => { const i = Math.floor((x - cxS + LS / 2) * k), j = Math.floor((z - czS + LS / 2) * k); if (i < 0 || j < 0 || i >= N || j >= N) return false; const o = (j * N + i) * 4; return datiS[o] < 6 && datiS[o + 2] < 6 }
      URB.alberi = () => { try { const dati = datiS, libero0 = (x, z) => { const i = Math.floor((x - cxS + LS / 2) * k), j = Math.floor((z - czS + LS / 2) * k); if (i < 0 || j < 0 || i >= N || j >= N) return false; const o = (j * N + i) * 4; return dati[o] < 6 && dati[o + 2] < 6 }, libero = (x, z) => libero0(x, z) && !URB.muro?.(x, z) && !URB.pileOcc?.(x, z) && !URB.pileOcc?.(x + 15, z + 18) && !URB.pileOcc?.(x - 15, z - 18)
        const pos = [[], [], []], hs0 = s0 => { let h = s0 >>> 0; return () => ((h = Math.imul(h ^ (h >>> 15), 2246822507) ^ Math.imul(h ^ (h >>> 13), 3266489909)) >>> 0) / 4294967296 }, rr = hs0(4242)
        const R0 = (LS - 700) * 0.62
        for (let t = 0; t < 9000 && pos[0].length + pos[1].length + pos[2].length < REGIA.alberi; t++) { const a = rr() * 6.283, d = Math.sqrt(rr()) * R0, x = cxS + Math.cos(a) * d, z = czS + Math.sin(a) * d
          const bosco = Math.sin(x * 0.011 + 1.3) * Math.sin(z * 0.009 - 0.7) + Math.sin((x + z) * 0.004) * 0.6; if (bosco < 0.35) continue
          if (![[0, 0], [26, 0], [-26, 0], [0, 26], [0, -26]].every(([a2, b2]) => libero(x + a2, z + b2))) continue
          pos[rr() < 0.55 ? 0 : rr() < 0.6 ? 2 : 1].push([x, z, 0.8 + rr() * 0.5, rr() * 6.28]) }
        const MB = c => new THREE.MeshStandardMaterial({ color: PLASTICO ? new THREE.Color(c).lerp(new THREE.Color(0xf1ede6), 0.82) : new THREE.Color(c).lerp(TONO_CITTA, REGIA.sobrio * 0.5), roughness: 0.95 })
        // i bonsai: tronco piegato, rami che escono di lato, le chiome a nuvole piatte a più piani; e qualche sasso col muschio
        const unisciG = gs => { const pos = [], nor = []; for (const g0 of gs) { const g = g0.index ? g0.toNonIndexed() : g0; g.computeVertexNormals(); pos.push(...g.attributes.position.array); nor.push(...g.attributes.normal.array) } const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); G.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); return G }
        const bonsai = seme => { let h = seme; const r = () => ((h = (Math.imul(h, 1664525) + 1013904223) >>> 0) / 4294967296), tronco = [], chiome = []
          const P = [new THREE.Vector3(0, 0, 0)]; let x = 0, z = 0; for (let i = 1; i <= 5; i++) { x += (r() - 0.5) * 6 + (i === 2 ? 4 : 0); z += (r() - 0.5) * 6; P.push(new THREE.Vector3(x, i * 4.4, z)) }
          const curva = new THREE.CatmullRomCurve3(P); tronco.push(new THREE.TubeGeometry(curva, 20, 1.5, 7))
          tronco.push(new THREE.CylinderGeometry(1.6, 3.4, 2.2, 8).translate(0, 1.1, 0))   // il colletto delle radici
          const piani = 3 + Math.floor(r() * 2); for (let k = 0; k < piani; k++) { const t = 0.45 + k * 0.5 / piani, p0 = curva.getPoint(Math.min(1, t)), a = r() * 6.28, L = 5 + r() * 6, e2 = new THREE.Vector3(p0.x + Math.cos(a) * L, p0.y + 1 + r() * 2, p0.z + Math.sin(a) * L)
            tronco.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([p0, p0.clone().lerp(e2, 0.5).add(new THREE.Vector3(0, -1, 0)), e2]), 8, 0.6, 5))
            for (let n = 0; n < 3; n++) chiome.push(new THREE.IcosahedronGeometry(3.2 + r() * 2.2, 1).scale(1.5, 0.48, 1.3).translate(e2.x + (r() - 0.5) * 4, e2.y + 0.6 + (r() - 0.5) * 0.6, e2.z + (r() - 0.5) * 4)) }
          const cima = curva.getPoint(1); for (let n = 0; n < 4; n++) chiome.push(new THREE.IcosahedronGeometry(4 + r() * 2, 1).scale(1.4, 0.5, 1.3).translate(cima.x + (r() - 0.5) * 5, cima.y + 1 + n * 0.5, cima.z + (r() - 0.5) * 5))
          return [unisciG(tronco), unisciG(chiome)] }
        const MBz = (c, rough = 0.9) => new THREE.MeshStandardMaterial({ color: c, roughness: rough, flatShading: true })
        const zen = URB.forma === 'viva' && REGIA.zen
        const formeZ = zen ? [0, 1, 2].map(i => { const [t, c] = bonsai(7919 * (i + 3)); return [t, MBz(0x5b4636), c, MBz([0x3f5a38, 0x4c6640, 0x56603a][i])] }) : null
        const forme = formeZ ?? [ // pino a ombrello, cipresso, ulivo
          [new THREE.CylinderGeometry(1.1, 1.6, 26, 6).translate(0, 13, 0), MB(0x7a5a44), new THREE.SphereGeometry(16, 12, 8).scale(1, 0.42, 1).translate(0, 30, 0), MB(0x4f7a4a)],
          [new THREE.CylinderGeometry(0.9, 1.2, 6, 6).translate(0, 3, 0), MB(0x6d5340), new THREE.ConeGeometry(5.5, 34, 10).translate(0, 22, 0), MB(0x3e6646)],
          [new THREE.CylinderGeometry(1.4, 2, 9, 6).translate(0, 4.5, 0), MB(0x8a7766), new THREE.SphereGeometry(10, 12, 8).scale(1, 0.75, 1).translate(0, 15, 0), MB(0x8fa37a)]]
        if (zen) { // i sassi: in gruppi di tre, mezzi affondati, col muschio ai piedi
          const sassoG = (() => { const g = new THREE.DodecahedronGeometry(3, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const v = new THREE.Vector3().fromBufferAttribute(p, i), k = 1 + 0.18 * Math.sin(v.x * 1.3) * Math.cos(v.z * 1.7); p.setXYZ(i, v.x * k * 1.3, v.y * k * 0.7, v.z * k) } g.computeVertexNormals(); return g })()
          const L = []; for (const T of [...pos[0], ...pos[1], ...pos[2]].filter((_, i) => i % 3 === 0)) for (let n = 0; n < 3; n++) { const a = rr() * 6.28, d = 14 + rr() * 8; if (libero(T[0] + Math.cos(a) * d, T[1] + Math.sin(a) * d)) L.push([T[0] + Math.cos(a) * d, T[1] + Math.sin(a) * d, 0.6 + rr() * 0.9 * (n ? 0.6 : 1), rr() * 6.28]) }
          const im = new THREE.InstancedMesh(sassoG, MBz(0x8b8782, 0.95), L.length); im.castShadow = im.receiveShadow = true; const m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion()
          L.forEach(([x, z, s0, r0], i) => { m4.compose(new THREE.Vector3(x, 0.3, z), q4.setFromEuler(new THREE.Euler(0, r0, 0)), new THREE.Vector3(s0, s0, s0)); im.setMatrixAt(i, m4); im.setColorAt(i, new THREE.Color(0x8b8782).multiplyScalar(0.85 + ((i * 53) % 30) / 100)) }); scena.add(im) }
        const mtx = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), sc = new THREE.Vector3(), pp = new THREE.Vector3(), col = new THREE.Color()
        forme.forEach(([gT, mT, gC, mC], ti) => { const L = pos[ti]; if (!L.length) return; for (const [gg, mm, chioma] of [[gT, mT, false], [gC, mC, true]]) { const im = new THREE.InstancedMesh(gg, mm, L.length); im.castShadow = true; im.receiveShadow = true
            L.forEach(([x, z, s0, r0], i) => { q.setFromEuler(e.set(0, r0, 0)); mtx.compose(pp.set(x, 0, z), q, sc.set(s0, s0 * (0.9 + (i % 5) * 0.05), s0)); im.setMatrixAt(i, mtx); if (chioma) im.setColorAt(i, col.set(mm.color).multiplyScalar(0.85 + ((i * 37) % 30) / 100)) })
            scena.add(im) } }) } catch (e) { console.warn('[alberi]', e) } }
      if (!URB.pile) URB.alberi()
      const suolo = new THREE.Mesh(new THREE.CircleGeometry(LS * 2.2, 128), mat); suolo.rotation.x = -Math.PI / 2; suolo.position.set(cxS, -0.05, czS); suolo.receiveShadow = true; scena.add(suolo)
      scena.background = cieloTx // il cielo di Porto Vecchio, che cambia con l'ora (non più il buio)
    }
    // la piazza: un lastricato a riquadri
    const LP = URB.lotti.get('piazza'); if (LP && URB.forma !== 'viva') { const cv = document.createElement('canvas'); cv.width = cv.height = 512; const g = cv.getContext('2d'); g.fillStyle = '#4b4741'; g.fillRect(0, 0, 512, 512)
      for (let y = 0; y < 512; y += 16) for (let x = (y / 16) % 2 ? 8 : 0; x < 512; x += 24) { g.fillStyle = `rgba(${200 + (x * 7 + y * 3) % 40},${190 + (x * 5) % 30},${170 + (y * 11) % 30},${0.05 + ((x * 13 + y * 7) % 9) / 90})`; g.fillRect(x + 1, y + 1, 22, 14) }
      g.strokeStyle = 'rgba(230,222,206,.22)'; g.lineWidth = 3; g.strokeRect(24, 24, 464, 464); g.beginPath(); g.arc(256, 256, 120, 0, 7); g.stroke()
      const tx = new THREE.CanvasTexture(cv); tx.encoding = THREE.sRGBEncoding; const m = new THREE.Mesh(URB.forma !== 'griglia' ? new THREE.CircleGeometry(LP.r, 64) : new THREE.PlaneGeometry(LP.lx - 4, LP.lz - 4), new THREE.MeshStandardMaterial({ map: tx, roughness: 0.9 })); m.rotation.x = -Math.PI / 2; m.position.set(LP.x, 0.12, LP.z); m.receiveShadow = true; scena.add(m) }
    // (i nomi dei corsi sono le relazioni tra le parole, scritti più sotto)
  }


  // ── le tavole stese per terra, a pile: le tavole analoghe (che nominano la stessa parola, o dello stesso quartiere) si
  // impilano una sull'altra, la più recente sopra; le pile si posano in file ordinate nei prati attorno alla loro parola,
  // dove non ci sono strade né lotti. Dall'alto si leggono come stampe sul pavimento; cliccando una pila si sfoglia. ─────────
  // ── i campi di tavole: ogni tavola stesa per terra da sola, vicino a dove è nata; il terreno si è allargato per tenerle
  // (vedi cittaViva). Da lontano si disegnano tutte insieme su poche tele (un mosaico di miniature); da vicino ognuna
  // prende la sua immagine vera. Cliccandone una si sfogliano quelle che parlano della stessa parola. ────────────────
  if (URB.campi && URB.suoloLibero) {
    const TW = 20, TH = 25, HC = 40, hash = new Map(), hk = (i, j) => i + ',' + j, TAV = []
    const vicino = (x, z, d) => { const i = Math.floor(x / HC), j = Math.floor(z / HC); for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (const T of hash.get(hk(i + a, j + b)) ?? []) if (Math.hypot(T.x - x, T.z - z) < d) return true; return false }
    URB.pileOcc = (x, z) => vicino(x, z, 22)
    const libera = (x, z, c, s) => { if (vicino(x, z, REGIA.passo * 3.05)) return false; for (const [a, b] of [[0, 0], [-11, -13], [11, -13], [-11, 13], [11, 13]]) { const px = x + a * c + b * s, pz = z - a * s + b * c; if (!URB.suoloLibero(px, pz) || URB.muro?.(px, pz)) return false } return true }
    // il gruppo di ogni tavola: la parola più pesante che nomina (per sfogliare le simili)
    const PAR = [...URB.parole.values()].map(P => ({ P, r: radiceP(P.w) })), gruppi = new Map()
    // se il titolo non nomina nessuna parola, la tavola va alla parola più vicina tra quelle che la sua sala pensa (o la più vicina in assoluto)
    const conQ = new Map((D.quartieri ?? []).map(q => [q.id, (q.concetti ?? []).map(w => URB.parole.get(w)).filter(Boolean)]))
    const vicinaP = p => { const [x, z] = URB.W ? URB.W(p.x, p.y) : [X(p.x), Z(p.y)], L = conQ.get(p.q)?.length ? conQ.get(p.q) : [...URB.parole.values()]; let b = null, bd = Infinity; for (const P of L) { const d = Math.hypot(P.x - x, P.z - z); if (d < bd) { bd = d; b = P } } return b }
    for (const p of D.punti) { const t = (p.t ?? '').toLowerCase(), m = PAR.filter(q => t.includes(q.r)).sort((a, b) => b.P.peso - a.P.peso)[0]?.P ?? vicinaP(p), k = m ? 'w:' + m.w : 'q:' + p.q; if (!gruppi.has(k)) gruppi.set(k, { P: m, q: p.q, pila: [] }); gruppi.get(k).pila.push(p) }
    const gruppoDi = new Map(); for (const G of gruppi.values()) { G.pila.sort((a, b) => b.g - a.g); G.G = G; for (const p of G.pila) gruppoDi.set(p.id, G) }
    if (URB.tavPosti) for (const p of D.punti) { const q = URB.tavPosti.get(p.id); if (!q) continue; const T = { x: q.x, z: q.z, ry: q.ry, p, i: TAV.length }; TAV.push(T); const kk = hk(Math.floor(T.x / HC), Math.floor(T.z / HC)); if (!hash.has(kk)) hash.set(kk, []); hash.get(kk).push(T) }
    // ── l'ossatura: una maglia irregolare (come in Townscaper): un reticolo esagonale, i triangoli uniti a caso in
    // quadrilateri, tutto suddiviso in quadrilateri e rilassato finché ogni cella è quasi un quadrato. Le tavole stanno
    // nelle celle, girate col lato della loro cella: così si allineano con le vicine senza una griglia rigida. Le regole di
    // vicinato vengono dalla rete: le tavole della stessa parola stanno attaccate, due parole legate possono toccarsi,
    // tra due parole che non si conoscono resta sempre una cella vuota (un vialetto). ─────────────────────────────────
    const maglia = (bx0, bz0, bx1, bz1, S, seme) => { let h = seme >>> 0; const rr = () => ((h = (Math.imul(h, 1664525) + 1013904223) >>> 0) / 4294967296)
      const H = S * Math.sqrt(3) / 2, nx = Math.ceil((bx1 - bx0) / S) + 2, nz = Math.ceil((bz1 - bz0) / H) + 2, V = [], vk = new Map(), vid = (x, z) => { const k = Math.round(x * 10) + ',' + Math.round(z * 10); if (!vk.has(k)) { vk.set(k, V.length); V.push([x, z]) } return vk.get(k) }
      const righe = []; for (let j = 0; j < nz; j++) { const r = []; for (let i = 0; i < nx + (j % 2 ? 0 : 0); i++) r.push(vid(bx0 + i * S + (j % 2) * S / 2, bz0 + j * H)); righe.push(r) }
      const T = []; for (let j = 0; j < nz - 1; j++) { const A = righe[j], B = righe[j + 1]; let a = 0, b = 0; while (a < A.length - 1 || b < B.length - 1) { const pa = a < A.length - 1 ? V[A[a + 1]][0] : Infinity, pb = b < B.length - 1 ? V[B[b + 1]][0] : Infinity; if (pa <= pb) { T.push([A[a], A[a + 1], B[b]]); a++ } else { T.push([A[a], B[b + 1], B[b]]); b++ } } }
      const ccw = t => { const [a, b, c] = t.map(i => V[i]); return (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) > 0 ? t : [t[0], t[2], t[1]] }
      const tri = T.map(ccw), ek = (a, b) => a < b ? a + ':' + b : b + ':' + a, perE = new Map(); tri.forEach((t, i) => { for (let k = 0; k < 3; k++) { const e = ek(t[k], t[(k + 1) % 3]); if (!perE.has(e)) perE.set(e, []); perE.get(e).push(i) } })
      const usato = new Uint8Array(tri.length), facce = [], ord = tri.map((_, i) => i).sort(() => rr() - 0.5)
      for (const i of ord) { if (usato[i]) continue; const t = tri[i], vic = []; for (let k = 0; k < 3; k++) for (const j of perE.get(ek(t[k], t[(k + 1) % 3]))) if (j !== i && !usato[j]) vic.push([j, k])
        if (vic.length && rr() < 0.85) { const [j, k] = vic[Math.floor(rr() * vic.length)], a = t[k], b = t[(k + 1) % 3], c = t[(k + 2) % 3], d = tri[j].find(x => x !== a && x !== b); facce.push([a, d, b, c]); usato[j] = 1 } else facce.push(t); usato[i] = 1 }
      const mid = new Map(), mezzo = (a, b) => { const k = ek(a, b); if (!mid.has(k)) { mid.set(k, V.length); V.push([(V[a][0] + V[b][0]) / 2, (V[a][1] + V[b][1]) / 2]) } return mid.get(k) }
      const Q = []; for (const f of facce) { let cx = 0, cz = 0; for (const i of f) { cx += V[i][0]; cz += V[i][1] } const c = V.length; V.push([cx / f.length, cz / f.length]); const n = f.length; for (let k = 0; k < n; k++) Q.push([f[k], mezzo(f[k], f[(k + 1) % n]), c, mezzo(f[(k + n - 1) % n], f[k])]) }
      const conta = new Map(); for (const q of Q) for (let k = 0; k < 4; k++) { const e = ek(q[k], q[(k + 1) % 4]); conta.set(e, (conta.get(e) ?? 0) + 1) }
      const bordo = new Uint8Array(V.length); for (const [e, n] of conta) if (n === 1) for (const i of e.split(':')) bordo[+i] = 1
      for (let it = 0; it < 24; it++) { const F = new Float32Array(V.length * 2), N = new Float32Array(V.length)
        for (const q of Q) { let cx = 0, cz = 0; for (const i of q) { cx += V[i][0]; cz += V[i][1] } cx /= 4; cz /= 4; let vx = 0, vz = 0, sz = 0
          q.forEach((i, k) => { const dx = V[i][0] - cx, dz = V[i][1] - cz, a = -k * Math.PI / 2, c = Math.cos(a), s = Math.sin(a); vx += dx * c - dz * s; vz += dx * s + dz * c; sz += Math.hypot(dx, dz) })
          const L = Math.hypot(vx, vz) || 1; vx = vx / L * sz / 4; vz = vz / L * sz / 4
          q.forEach((i, k) => { const a = k * Math.PI / 2, c = Math.cos(a), s = Math.sin(a); F[i * 2] += cx + vx * c - vz * s - V[i][0]; F[i * 2 + 1] += cz + vx * s + vz * c - V[i][1]; N[i]++ }) }
        for (let i = 0; i < V.length; i++) if (!bordo[i] && N[i]) { V[i][0] += F[i * 2] / N[i] * 0.4; V[i][1] += F[i * 2 + 1] / N[i] * 0.4 } }
      const celle = Q.map((q, i) => { const P = q.map(k => V[k]); return { i, q, P, x: P.reduce((a, p) => a + p[0], 0) / 4, z: P.reduce((a, p) => a + p[1], 0) / 4, vic: [] } })
      const perE2 = new Map(); celle.forEach(C => { for (let k = 0; k < 4; k++) { const e = ek(C.q[k], C.q[(k + 1) % 4]); if (!perE2.has(e)) perE2.set(e, []); perE2.get(e).push(C.i) } })
      for (const L of perE2.values()) if (L.length === 2) { celle[L[0]].vic.push(L[1]); celle[L[1]].vic.push(L[0]) }
      return celle }
    if (!URB.tavPosti && REGIA.maglia > 0) {
      let bx0 = Infinity, bz0 = Infinity, bx1 = -Infinity, bz1 = -Infinity; for (const C of URB.campi) { bx0 = Math.min(bx0, C.x - C.r * 1.6); bz0 = Math.min(bz0, C.z - C.r * 1.6); bx1 = Math.max(bx1, C.x + C.r * 1.6); bz1 = Math.max(bz1, C.z + C.r * 1.6) }
      const t0 = performance.now(), CEL = maglia(bx0, bz0, bx1, bz1, REGIA.maglia * 2, hashN0(D.nome ?? 'citta') + (D.giorno ?? 0) * 0), libera = CEL.map(C => C.P.every(([x, z]) => URB.suoloLibero(x, z) && !URB.muro?.(x, z)) && URB.suoloLibero(C.x, C.z))
      const G2 = 120, griglia = new Map(); CEL.forEach(C => { const k = Math.floor(C.x / G2) + ',' + Math.floor(C.z / G2); if (!griglia.has(k)) griglia.set(k, []); griglia.get(k).push(C.i) })
      const piuVicina = (x, z) => { let b = -1, bd = Infinity; for (let r = 0; r < 12 && b < 0; r++) for (let a = -r; a <= r; a++) for (let c = -r; c <= r; c++) for (const i of griglia.get((Math.floor(x / G2) + a) + ',' + (Math.floor(z / G2) + c)) ?? []) { if (!libera[i] || occ[i] >= 0) continue; const d = Math.hypot(CEL[i].x - x, CEL[i].z - z); if (d < bd) { bd = d; b = i } } return b }
      const occ = new Int32Array(CEL.length).fill(-1), gruppoCella = new Array(CEL.length).fill(null)
      const legate = (a, b) => a === b || !a || !b || (a.P && b.P && ((a.P.q?.vicini ?? []).includes(b.P.w) || (b.P.q?.vicini ?? []).includes(a.P.w)))
      const puo = (i, G) => libera[i] && occ[i] < 0 && CEL[i].vic.every(j => occ[j] < 0 || legate(gruppoCella[j], G))
      // ogni campo cresce a macchia d'olio dalla cella più vicina al suo centro, una parola alla volta
      for (const Cm of URB.campi.slice().sort((a, b) => b.ps.length - a.ps.length)) {
        const perG = new Map(); for (const p of Cm.ps) { const G = gruppoDi.get(p.id); if (!perG.has(G)) perG.set(G, []); perG.get(G).push(p) }
        let seme = piuVicina(Cm.x, Cm.z)
        for (const [G, ps] of [...perG].sort((a, b) => b[1].length - a[1].length)) { ps.sort((a, b) => (b.i ?? 0) - (a.i ?? 0)); let fronte = [], visti = new Set(), messi = 0
          const parti = s0 => { if (s0 < 0) return; fronte = [s0]; visti = new Set([s0]) }
          parti(seme >= 0 && puo(seme, G) ? seme : piuVicina(Cm.x, Cm.z))
          for (const p of ps) { let cella = -1
            while (fronte.length && cella < 0) { fronte.sort((a, b) => Math.hypot(CEL[b].x - Cm.x, CEL[b].z - Cm.z) - Math.hypot(CEL[a].x - Cm.x, CEL[a].z - Cm.z)); const i = fronte.pop(); if (puo(i, G)) cella = i; for (const j of CEL[i].vic) if (!visti.has(j) && libera[j]) { visti.add(j); fronte.push(j) } }
            if (cella < 0) { const s1 = piuVicina(Cm.x + (Math.random() - 0.5) * Cm.r, Cm.z + (Math.random() - 0.5) * Cm.r); if (s1 < 0 || !puo(s1, G)) continue; cella = s1; parti(s1); fronte.pop() }
            occ[cella] = TAV.length; gruppoCella[cella] = G; messi++
            const C = CEL[cella], [p0, p1, p2, p3] = C.P, ex = (p1[0] - p0[0] + p2[0] - p3[0]) / 2, ez = (p1[1] - p0[1] + p2[1] - p3[1]) / 2, fx = (p3[0] - p0[0] + p2[0] - p1[0]) / 2, fz = (p3[1] - p0[1] + p2[1] - p1[1]) / 2
            const la = Math.hypot(ex, ez), lb = Math.hypot(fx, fz), ruota = lb > la * 1.05, w0 = ruota ? lb : la, h0 = ruota ? la : lb, dir = ruota ? [fx, fz] : [ex, ez], s = Math.min(w0 / 20, h0 / 25) * 0.84
            const T = { x: C.x, z: C.z, ry: Math.atan2(-dir[1], dir[0]), w: 20 * s, h: 25 * s, p, i: TAV.length, cellaM: cella }; TAV.push(T); const kk = hk(Math.floor(T.x / HC), Math.floor(T.z / HC)); if (!hash.has(kk)) hash.set(kk, []); hash.get(kk).push(T) }
          seme = fronte.length ? fronte[fronte.length - 1] : seme } }
      URB.celle = CEL; URB.cellaOcc = occ
      console.log('[maglia]', CEL.length, 'celle', TAV.length, 'tavole', Math.round(performance.now() - t0) + 'ms')
    }
    if (!URB.celle) for (const C of URB.campi.slice().sort((a, b) => b.ps.length - a.ps.length)) {
      const hc = hashN0(String(C.ps[0].id)), ry = ((hc % 1000) / 1000 - 0.5) * REGIA.storto, c = Math.cos(ry), s = Math.sin(ry)
      const ps = C.ps.slice().sort((a, b) => (b.i ?? 0) - (a.i ?? 0) || b.g - a.g); let k = 0
      for (const p of ps) { let posto = null
        for (; k < 9000 && !posto; k++) { const a = k * 2.39996, r = REGIA.passo * Math.sqrt(k), x = C.x + Math.cos(a) * r, z = C.z + Math.sin(a) * r; if (libera(x, z, c, s)) posto = [x, z] }
        if (!posto) { k = 0; continue } k = Math.max(0, k - 40)
        const T = { x: posto[0], z: posto[1], ry, p, i: TAV.length }; TAV.push(T); const kk = hk(Math.floor(T.x / HC), Math.floor(T.z / HC)); if (!hash.has(kk)) hash.set(kk, []); hash.get(kk).push(T) } }
    // il mosaico: poche tele grandi, una cella per tavola (il titolo stampato, poi la miniatura quando arriva)
    const CWc = LEGGERA ? 32 : 64, CHc = LEGGERA ? 40 : 80, AW = LEGGERA ? 1024 : 2048, COLS = AW / CWc, ROWS = 25, AH = ROWS * CHc, PER = COLS * ROWS, TELE = []
    // la fascetta della parola: sul piede di ogni tavola il colore della parola a cui appartiene (si legge da lontano di chi è)
    const banda = (g, T) => { const P = gruppoDi.get(T.p.id)?.P; if (!P) return; g.fillStyle = URB.coloreParola(P); g.fillRect(T.cella[0] + 1, T.cella[1] + CHc - 1 - Math.max(2, CHc * 0.1), CWc - 2, Math.max(2, CHc * 0.1)) }
    const cartolina = (g, p, x, y, w, h) => { g.fillStyle = '#f2ece0'; g.fillRect(x, y, w, h); g.fillStyle = '#16121b'; g.fillRect(x + w * 0.1, y + h * 0.1, w * 0.25, Math.max(1, h * 0.02)); g.font = `600 ${Math.max(4, w * 0.11)}px Inter, sans-serif`; let riga = '', yy = y + h * 0.25, lh = w * 0.13
      for (const parola of (p.t || 'senza titolo').split(/\s+/)) { if (g.measureText(riga + ' ' + parola).width > w * 0.8) { g.fillText(riga, x + w * 0.1, yy); riga = parola; yy += lh; if (yy > y + h * 0.85) return } else riga = riga ? riga + ' ' + parola : parola } g.fillText(riga, x + w * 0.1, yy) }
    for (let a = 0; a * PER < TAV.length; a++) { const parte = TAV.slice(a * PER, (a + 1) * PER), cv = document.createElement('canvas'); cv.width = AW; cv.height = AH; const g = cv.getContext('2d'); g.fillStyle = '#f2ece0'; g.fillRect(0, 0, AW, AH)
      const pos = [], uv = [], ind = []
      parte.forEach((T, j) => { const cx = (j % COLS) * CWc, cy = Math.floor(j / COLS) * CHc; T.tela = a; T.cella = [cx, cy]; cartolina(g, T.p, cx + 1, cy + 1, CWc - 2, CHc - 2); banda(g, T)
        const b = pos.length / 3, c = Math.cos(T.ry), s = Math.sin(T.ry), y = 0.3; const tw = T.w ?? TW, th = T.h ?? TH; for (const [u, v] of [[-tw / 2, th / 2], [tw / 2, th / 2], [tw / 2, -th / 2], [-tw / 2, -th / 2]]) pos.push(T.x + u * c + v * s, y, T.z - u * s + v * c)
        const u0 = (cx + 1) / AW, u1 = (cx + CWc - 1) / AW, v0 = 1 - (cy + CHc - 1) / AH, v1 = 1 - (cy + 1) / AH; uv.push(u0, v0, u1, v0, u1, v1, u0, v1); ind.push(b, b + 1, b + 2, b, b + 2, b + 3) })
      const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(ind)
      const tx = new THREE.CanvasTexture(cv); tx.encoding = THREE.sRGBEncoding; tx.anisotropy = R.capabilities.getMaxAnisotropy()
      { const op = [], oi = []; parte.forEach((T, j) => { const c = Math.cos(T.ry), s2 = Math.sin(T.ry), tw = (T.w ?? TW) + 1.6, th = (T.h ?? TH) + 1.6, b = op.length / 3; for (const [u, v] of [[-tw / 2, th / 2], [tw / 2, th / 2], [tw / 2, -th / 2], [-tw / 2, -th / 2]]) op.push(T.x + 0.9 + u * c + v * s2, 0.27, T.z + 0.9 - u * s2 + v * c); oi.push(b, b + 1, b + 2, b, b + 2, b + 3) })
        const og = new THREE.BufferGeometry(); og.setAttribute('position', new THREE.Float32BufferAttribute(op, 3)); og.setIndex(oi); const om = new THREE.Mesh(og, new THREE.MeshBasicMaterial({ color: 0x1a140f, transparent: true, opacity: 0.22, depthWrite: false })); om.renderOrder = 2; scena.add(om)
        // il passe-partout: sotto ogni tavola un margine sottile nel colore della sua parola; le tavole vicine della stessa parola fanno un'isola sola
        const mp = [], mc = [], mi = []; parte.forEach(T => { const P = gruppoDi.get(T.p.id)?.P; if (!P) return; const col = new THREE.Color(URB.coloreParola(P)), c = Math.cos(T.ry), s2 = Math.sin(T.ry), tw = (T.w ?? TW) + 6.5, th = (T.h ?? TH) + 6.5, b = mp.length / 3; for (const [u, v] of [[-tw / 2, th / 2], [tw / 2, th / 2], [tw / 2, -th / 2], [-tw / 2, -th / 2]]) { mp.push(T.x + u * c + v * s2, 0.25, T.z - u * s2 + v * c); mc.push(col.r, col.g, col.b) } mi.push(b, b + 1, b + 2, b, b + 2, b + 3) })
        if (mp.length) { const mg = new THREE.BufferGeometry(); mg.setAttribute('position', new THREE.Float32BufferAttribute(mp, 3)); mg.setAttribute('color', new THREE.Float32BufferAttribute(mc, 3)); mg.setIndex(mi); const mm = new THREE.Mesh(mg, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.72, depthWrite: false })); mm.renderOrder = 1; scena.add(mm) } } // l'ombra della tavola: la figura sta davanti
      const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: tx })); m.userData = { tipo: 'campo', lista: parte }; cliccabili.push(m); scena.add(m); TELE.push({ g, tx, sporca: false }) }
    // le miniature arrivano piano piano, poche alla volta
    { const coda = TAV.filter(T => T.p.mini || T.p.img); let vivi = 0
      const prossima = () => { while (vivi < 8 && coda.length) { const T = coda.shift(), im = new Image(); vivi++
        im.onload = () => { const Tl = TELE[T.tela]; Tl.g.drawImage(im, T.cella[0] + 1, T.cella[1] + 1, CWc - 2, CHc - 2); banda(Tl.g, T); Tl.sporca = true; vivi--; prossima() }
        im.onerror = () => { vivi--; prossima() }; im.src = T.p.mini ? `mini/${T.p.id}.jpg` : `img/${T.p.id}.jpg` } }
      prossima(); setInterval(() => { for (const Tl of TELE) if (Tl.sporca) { Tl.sporca = false; Tl.tx.needsUpdate = true } }, 600) }
    // da vicino: le tavole intorno allo sguardo prendono l'immagine vera (o il titolo leggibile)
    const VICINE = new Map(), carica2 = new THREE.TextureLoader(); let fotogramma = 0
    const titoloTx = p => { const cv = document.createElement('canvas'); cv.width = 256; cv.height = 320; const g = cv.getContext('2d'); cartolina(g, p, 0, 0, 256, 320); g.fillStyle = 'rgba(22,18,27,.55)'; g.font = '14px JetBrains Mono, monospace'; g.fillText('giorno ' + p.g, 26, 300); const t = new THREE.CanvasTexture(cv); t.encoding = THREE.sRGBEncoding; t.anisotropy = R.capabilities.getMaxAnisotropy(); return t }
    URB.dettaglio = () => { if (++fotogramma % 12) return
      const via = T => { const m = VICINE.get(T); m.material.map?.dispose(); m.material.dispose(); m.geometry.dispose(); scena.remove(m); const i = cliccabili.indexOf(m); if (i >= 0) cliccabili.splice(i, 1); VICINE.delete(T) }
      if (O.dist > 560) { for (const T of [...VICINE.keys()]) via(T); return }
      const Rr = O.dist * 1.15, qui = [], i0 = Math.floor((O.t.x - Rr) / HC), i1 = Math.floor((O.t.x + Rr) / HC), j0 = Math.floor((O.t.z - Rr) / HC), j1 = Math.floor((O.t.z + Rr) / HC)
      for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) for (const T of hash.get(hk(i, j)) ?? []) { const d = Math.hypot(T.x - O.t.x, T.z - O.t.z); if (d < Rr) qui.push([d, T]) }
      qui.sort((a, b) => a[0] - b[0]); const tieni = new Set(qui.slice(0, LEGGERA ? 60 : 160).map(a => a[1]))
      for (const T of [...VICINE.keys()]) if (!tieni.has(T)) via(T)
      for (const T of tieni) { if (VICINE.has(T)) continue
        const mat = new THREE.MeshBasicMaterial({ visible: false }), m = new THREE.Mesh(new THREE.PlaneGeometry(T.w ?? TW, T.h ?? TH), mat); m.rotation.set(-Math.PI / 2, T.ry, 0, 'YXZ'); m.position.set(T.x, 0.36, T.z); m.userData = { tipo: 'tav', T }
        if (T.p.img || T.p.mini) carica2.load(T.p.img ? `img/${T.p.id}.jpg` : `mini/${T.p.id}.jpg`, t => { if (!VICINE.has(T)) { t.dispose(); return } t.encoding = THREE.sRGBEncoding; t.anisotropy = R.capabilities.getMaxAnisotropy(); mat.map = t; mat.visible = true; mat.needsUpdate = true })
        else { mat.map = titoloTx(T.p); mat.visible = true }
        VICINE.set(T, m); scena.add(m); cliccabili.push(m) } }
    // i fili: da ogni parola parte un filo sottile del suo colore verso ogni gruppo delle sue tavole (dove sono nate), così si legge
    // dove una parola tiene le sue tavole anche quando sono lontane; i fili si piegano appena, come fili posati per terra
    { const fp = [], fc = [], fi = [], perW2 = new Map(); for (const T of TAV) { const G = gruppoDi.get(T.p.id); if (!G?.P) continue; if (!perW2.has(G.P)) perW2.set(G.P, []); perW2.get(G.P).push(T) }
      for (const [P, L] of perW2) { const U = URB.parole.get(P.w); if (!U) continue; const cl = new Map(); for (const T of L) { const k = Math.round(T.x / 110) + ',' + Math.round(T.z / 110); if (!cl.has(k)) cl.set(k, []); cl.get(k).push(T) }
        const col = new THREE.Color(URB.coloreParola(P))
        for (const g of cl.values()) { if (g.length < 3) continue; const x1 = g.reduce((a, T) => a + T.x, 0) / g.length, z1 = g.reduce((a, T) => a + T.z, 0) / g.length, dx = x1 - U.x, dz = z1 - U.z, L0 = Math.hypot(dx, dz); if (L0 < (U.r ?? 20) + 20 || L0 > 1400) continue
          const nx = -dz / L0, nz = dx / L0, curv = ((hashN0(P.w + g.length) % 100) / 100 - 0.5) * 0.25 * L0, w = 1.4 + Math.min(3, g.length * 0.12), pts = []
          for (let i = 0; i <= 24; i++) { const t = i / 24, b = 4 * t * (1 - t); pts.push([U.x + dx * t + nx * curv * b, U.z + dz * t + nz * curv * b]) }
          const st = (U.r ?? 20) / L0, en = 1 - 14 / L0
          for (let i = 0; i < pts.length - 1; i++) { const t = i / 24; if (t < st || t > en) continue; const [ax, az] = pts[i], [bx, bz] = pts[i + 1], ex = bx - ax, ez = bz - az, l = Math.hypot(ex, ez) || 1, ux = -ez / l * w / 2, uz = ex / l * w / 2, b0 = fp.length / 3
            fp.push(ax - ux, 0.3, az - uz, ax + ux, 0.3, az + uz, bx + ux, 0.3, bz + uz, bx - ux, 0.3, bz - uz); for (let k = 0; k < 4; k++) fc.push(col.r, col.g, col.b); fi.push(b0, b0 + 1, b0 + 2, b0, b0 + 2, b0 + 3) } } }
      if (fp.length) { const g2 = new THREE.BufferGeometry(); g2.setAttribute('position', new THREE.Float32BufferAttribute(fp, 3)); g2.setAttribute('color', new THREE.Float32BufferAttribute(fc, 3)); g2.setIndex(fi); const fm = new THREE.Mesh(g2, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.85, depthWrite: false })); fm.renderOrder = 3; scena.add(fm) } }
    URB.tavVicine = (x, z, r) => { const out = [], i0 = Math.floor((x - r) / HC), i1 = Math.floor((x + r) / HC), j0 = Math.floor((z - r) / HC), j1 = Math.floor((z + r) / HC); for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) for (const T of hash.get(hk(i, j)) ?? []) if (Math.hypot(T.x - x, T.z - z) < r) out.push(T); return out }
    URB.sfogliaT = T => { const G = gruppoDi.get(T.p.id); sfoglia(G, Math.max(0, G.pila.indexOf(T.p))) }
    window.__pile = TAV.length; if (!URB.pagina) URB.giro = Math.min(4800, Math.max(1700, 2.3 * Math.max(...TAV.map(T => Math.hypot(T.x - PZ.x, T.z - PZ.z)))))
  }
  // ── i gesti per terra della città viva: ogni strumento è un piccolo generatore vero (come quelli che fanno le tavole),
  // con il colore di chi l'ha fatto e la parola a cui pensava. Niente spirali e ovali uguali: ogni segno è diverso. ────
  const gestoVero = (d, seme, libero) => {
    const N = 256, cv = document.createElement('canvas'); cv.width = cv.height = N; const g = cv.getContext('2d'); let h = 2166136261 >>> 0; for (const ch of seme) h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0
    const rr = () => ((h = (Math.imul(h, 1664525) + 1013904223) >>> 0) / 4294967296), col = d.colore ?? '#e3361b'
    const C0 = new THREE.Color(col), hsl = {}; C0.getHSL(hsl); const tinta = (dh, s, l, a = 1) => `hsla(${((hsl.h + dh) % 1 + 1) % 1 * 360},${Math.round(s * 100)}%,${Math.round(l * 100)}%,${a})`
    const pal = [col, tinta(0.08, 0.6, 0.55), tinta(-0.1, 0.5, 0.3), tinta(0.5, 0.35, 0.8), '#16121b', '#f2ece0']
    const vn = (() => { const P = Array.from({ length: 256 }, () => rr()); const f = (x, y) => P[((x & 15) + (y & 15) * 16) & 255]; return (x, y) => { const xi = Math.floor(x), yi = Math.floor(y), u = x - xi, v = y - yi, s = t => t * t * (3 - 2 * t); return (f(xi, yi) * (1 - s(u)) + f(xi + 1, yi) * s(u)) * (1 - s(v)) + (f(xi, yi + 1) * (1 - s(u)) + f(xi + 1, yi + 1) * s(u)) * s(v) } })()
    const fbm = (x, y) => vn(x, y) * 0.5 + vn(x * 2.03, y * 2.03) * 0.3 + vn(x * 4.1, y * 4.1) * 0.2
    const st = (d.strumento ?? '').toLowerCase(), pix = (fn) => { const im = g.createImageData(N, N); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const [r, gg, b, a] = fn(x / N, y / N), i = (y * N + x) * 4; im.data[i] = r; im.data[i + 1] = gg; im.data[i + 2] = b; im.data[i + 3] = a } g.putImageData(im, 0, 0) }
    const rgb = c => { const t = new THREE.Color(c); return [t.r * 255, t.g * 255, t.b * 255] }, A = rgb(pal[0]), B = rgb(pal[2]), Cc = rgb(pal[3])
    const bordo = (x, y) => { if (libero) return 1; const dx = x - 0.5, dy = y - 0.5, r = Math.hypot(dx, dy), a = Math.atan2(dy, dx); return 1 - Math.max(0, Math.min(1, (r - 0.36 - 0.08 * vn(Math.cos(a) * 3 + 9, Math.sin(a) * 3 + 9)) / 0.06)) } // un orlo irregolare, come pigmento a terra
    if (/reazione/.test(st)) { const M = 96; let U = new Float32Array(M * M).fill(1), V = new Float32Array(M * M); for (let k = 0; k < 14; k++) { const cx = Math.floor(rr() * M), cy = Math.floor(rr() * M); for (let a = -3; a <= 3; a++) for (let b = -3; b <= 3; b++) V[((cy + a + M) % M) * M + (cx + b + M) % M] = 1 }
      const Fk = 0.034 + rr() * 0.02, Kk = 0.06 + rr() * 0.004; let U2 = new Float32Array(M * M), V2 = new Float32Array(M * M); for (let it = 0; it < 900; it++) { for (let y = 0; y < M; y++) for (let x = 0; x < M; x++) { const i = y * M + x, l = (dx, dy) => ((y + dy + M) % M) * M + (x + dx + M) % M, lu = U[l(1, 0)] + U[l(-1, 0)] + U[l(0, 1)] + U[l(0, -1)] - 4 * U[i], lv = V[l(1, 0)] + V[l(-1, 0)] + V[l(0, 1)] + V[l(0, -1)] - 4 * V[i], uvv = U[i] * V[i] * V[i]; U2[i] = U[i] + 0.2 * lu - uvv + Fk * (1 - U[i]); V2[i] = V[i] + 0.1 * lv + uvv - (Fk + Kk) * V[i] } [U, U2] = [U2, U]; [V, V2] = [V2, V] }
      pix((x, y) => { const v = V[Math.floor(y * M) * M + Math.floor(x * M)], t = Math.min(1, v * 3); return [A[0] * t + Cc[0] * (1 - t), A[1] * t + Cc[1] * (1 - t), A[2] * t + Cc[2] * (1 - t), 235 * bordo(x, y)] }) }
    else if (/voronoi|cristallo|muffa/.test(st)) { const S = Array.from({ length: 26 + Math.floor(rr() * 30) }, () => [rr(), rr(), Math.floor(rr() * 4)]), cri = /cristallo/.test(st)
      pix((x, y) => { let d1 = 9, d2 = 9, k = 0; for (const [sx, sy, c] of S) { const dd = cri ? Math.max(Math.abs(x - sx), Math.abs(y - sy) * 0.8 + Math.abs(x - sx) * 0.5) : Math.hypot(x - sx, y - sy); if (dd < d1) { d2 = d1; d1 = dd; k = c } else if (dd < d2) d2 = dd } const e = d2 - d1 < 0.008 ? 0.25 : 1, c = rgb(pal[k]); return [c[0] * e, c[1] * e, c[2] * e, 235 * bordo(x, y)] }) }
    else if (/moir|guilloch|rosone/.test(st)) { g.globalAlpha = 0.85; for (let s = 0; s < 3; s++) { const ox = 128 + (rr() - 0.5) * 60, oy = 128 + (rr() - 0.5) * 60; g.strokeStyle = pal[s]; g.lineWidth = 1.6; for (let r = 4; r < 120; r += 5) { g.beginPath(); for (let a = 0; a <= 6.3; a += 0.05) { const rr2 = r + Math.sin(a * (3 + s * 2) + r * 0.08) * (/rosone|guilloch/.test(st) ? 6 : 0); g.lineTo(ox + Math.cos(a) * rr2, oy + Math.sin(a) * rr2) } g.stroke() } } }
    else if (/albero|acanto|semina/.test(st)) { if (/semina/.test(st)) { for (let k = 0; k < 520; k++) { const a = k * 2.39996, r = 5.2 * Math.sqrt(k); g.fillStyle = pal[k % 3]; g.beginPath(); g.arc(128 + Math.cos(a) * r, 128 + Math.sin(a) * r, 1.5 + 2.5 * (1 - k / 520), 0, 7); g.fill() } }
      else { const ramo = (x, y, a, l, n) => { if (n === 0 || l < 2) { g.fillStyle = pal[1]; g.beginPath(); g.arc(x, y, 2.2, 0, 7); g.fill(); return } const x2 = x + Math.cos(a) * l, y2 = y + Math.sin(a) * l; g.strokeStyle = n > 3 ? pal[2] : pal[0]; g.lineWidth = n * 0.9; g.beginPath(); g.moveTo(x, y); g.lineTo(x2, y2); g.stroke(); const k = 2 + (rr() < 0.3 ? 1 : 0); for (let i = 0; i < k; i++) ramo(x2, y2, a + (rr() - 0.5) * 1.3, l * (0.66 + rr() * 0.12), n - 1) }
        for (let k = 0; k < 3; k++) ramo(128, 128, k * 2.09 + rr(), 30, 7) } }
    else if (/universo|fotocosmo|luce|osserv/.test(st)) { const gr = g.createRadialGradient(128, 128, 0, 128, 128, 120); gr.addColorStop(0, tinta(0, 0.4, 0.75, 0.9)); gr.addColorStop(0.5, tinta(0.6, 0.5, 0.2, 0.7)); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, N, N)
      const br = 2 + Math.floor(rr() * 3); for (let k = 0; k < 2600; k++) { const b = Math.floor(rr() * br), t = Math.pow(rr(), 0.6), a = b * 6.283 / br + t * 4.2 + (rr() - 0.5) * 0.5, r = t * 110; g.fillStyle = k % 9 ? 'rgba(255,250,235,.8)' : pal[k % 3]; g.fillRect(128 + Math.cos(a) * r, 128 + Math.sin(a) * r, k % 23 ? 1.2 : 2.6, k % 23 ? 1.2 : 2.6) } }
    else if (/materia|marmo|acqua|shader|grana/.test(st)) { const sc = 2 + rr() * 3; pix((x, y) => { const w = fbm(x * sc + 3, y * sc + 7), v = fbm(x * sc + w * 2.4, y * sc + w * 2.4 + 5), t = 0.5 + 0.5 * Math.sin(v * 14), gr = /grana/.test(st) ? (rr() < v * 0.6 ? 1 : 0) : t; return [A[0] * gr + Cc[0] * (1 - gr), A[1] * gr + Cc[1] * (1 - gr), A[2] * gr + Cc[2] * (1 - gr), 235 * bordo(x, y)] }) }
    else if (/pattern|ripeti|intreccio|labirinto|meandro|cosmat|damasco|arabesco|pied/.test(st)) { const T = 16 + Math.floor(rr() * 3) * 8; g.lineWidth = T * 0.22; g.lineCap = 'round'
      for (let y = 0; y < N; y += T) for (let x = 0; x < N; x += T) { if (bordo((x + T / 2) / N, (y + T / 2) / N) < 0.5) continue; g.strokeStyle = pal[(x / T + y / T) % 2 ? 0 : 2]; g.beginPath(); if (rr() < 0.5) { g.arc(x, y, T / 2, 0, Math.PI / 2); g.moveTo(x + T, y + T / 2); g.arc(x + T, y + T, T / 2, -Math.PI / 2, Math.PI, true) } else { g.arc(x + T, y, T / 2, Math.PI / 2, Math.PI); g.moveTo(x + T / 2, y + T); g.arc(x, y + T, T / 2, -Math.PI / 2, 0) } g.stroke() } }
    else if (/taglia|togli|schiaccia|geometria|ritaglio/.test(st)) { for (let k = 0; k < 18; k++) { g.save(); g.translate(128 + (rr() - 0.5) * 140, 128 + (rr() - 0.5) * 140); g.rotate(rr() * 6.28); g.fillStyle = pal[k % 4]; g.globalAlpha = 0.9; g.beginPath(); const n = 3 + Math.floor(rr() * 3), r = 14 + rr() * 34; for (let i = 0; i < n; i++) g.lineTo(Math.cos(i * 6.28 / n) * r * (0.7 + rr() * 0.5), Math.sin(i * 6.28 / n) * r * (0.7 + rr() * 0.5)); g.fill(); g.restore() } }
    else { // traccia, scrivi e il gesto senza strumento: un campo di linee che scorrono, e la parola composta in mezzo
      g.lineWidth = 1.3; for (let k = 0; k < 160; k++) { let x = rr() * N, y = rr() * N; g.strokeStyle = pal[k % 3]; g.globalAlpha = 0.75; g.beginPath(); g.moveTo(x, y); for (let s = 0; s < 60; s++) { const a = fbm(x / 70, y / 70) * 9; x += Math.cos(a) * 2.4; y += Math.sin(a) * 2.4; if (bordo(x / N, y / N) < 0.5) break; g.lineTo(x, y) } g.stroke() }
      g.globalAlpha = 1; if (d.parola && d.strumento === 'scrivi' && !libero) { g.fillStyle = '#16121b'; g.font = `italic 600 ${Math.min(44, 300 / Math.max(4, d.parola.length))}px Georgia, serif`; g.textAlign = 'center'; g.fillText(d.parola, 128, 140) } }
    const tx = new THREE.CanvasTexture(cv); tx.encoding = THREE.sRGBEncoding; tx.anisotropy = R.capabilities.getMaxAnisotropy(); return tx }
  if (URB.forma === 'viva' && URB.pittura && URB.quartieri) { // il colore dei quartieri: ogni famiglia di parole tinge appena la terra dei suoi campi
    const PT = URB.pittura, TINTE = ['#c98f6e', '#7f9fc4', '#b7a35a', '#9c7fb8', '#6fa58c', '#c47f8f', '#8a8f6a', '#5f8fa0']
    URB.quartieri.forEach((F, i) => { if (!F.campi.length) return; const col = TINTE[(hashN0(F.capo.w)) % TINTE.length]; PT.g.save(); PT.g.globalAlpha = 0.16; PT.g.fillStyle = col; PT.g.filter = `blur(${Math.round(18 * PT.k)}px)`
      for (const C of F.campi) { const [px, pz] = PT.px(C.x, C.z); PT.g.beginPath(); PT.g.arc(px, pz, (C.r + 26) * PT.k, 0, 7); PT.g.fill() } PT.g.restore(); F.tinta = col }); PT.sporca = true }
  if (URB.forma === 'viva' && URB.pittura) { const PT = URB.pittura, PARg = [...URB.parole.values()].map(P => ({ P, r: radiceP(P.w) }))
    // la pittura del suolo: tutto quello che gli abitanti fanno per terra si posa su una sola grande tela stesa sotto la
    // città (prato, strade, sotto le tavole). Ogni gesto resta: con i giorni il colore si allarga un poco e sbiadisce, e i
    // gesti nuovi si posano sopra i vecchi. Col tempo il pavimento diventa quasi tutto colorato.
    const smin = (ds, k) => { let s = 0; for (const d of ds) s += Math.exp(-d / k); return -k * Math.log(s || 1e-9) }
    const dPoli = (x, z, P) => { let d = Infinity, dentro = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [ax, az] = P[j], [bx, bz] = P[i], ex = bx - ax, ez = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * ex + (z - az) * ez) / (ex * ex + ez * ez || 1))); d = Math.min(d, Math.hypot(x - ax - ex * t, z - az - ez * t)); if ((az > z) !== (bz > z) && x < ax + (z - az) / (bz - az) * ex) dentro = !dentro } return dentro ? -d : d }
    const dRett = (x, z, T) => { if (T.cellaM != null && URB.celle) return dPoli(x, z, URB.celle[T.cellaM].P); const c = Math.cos(T.ry), s = Math.sin(T.ry), dx = x - T.x, dz = z - T.z, u = Math.abs(dx * c - dz * s) - (T.w ?? 20) / 2, v = Math.abs(dx * s + dz * c) - (T.h ?? 25) / 2; return Math.hypot(Math.max(u, 0), Math.max(v, 0)) + Math.min(Math.max(u, v), 0) }
    const rumore = (() => { const P = Array.from({ length: 512 }, (_, i) => ((Math.sin(i * 127.1) * 43758.5453) % 1 + 1) % 1); const f = (x, y) => P[((x & 31) + (y & 15) * 32) & 511]; return (x, y) => { const xi = Math.floor(x), yi = Math.floor(y), u = x - xi, v = y - yi, s = t => t * t * (3 - 2 * t); return (f(xi, yi) * (1 - s(u)) + f(xi + 1, yi) * s(u)) * (1 - s(v)) + (f(xi, yi + 1) * (1 - s(u)) + f(xi + 1, yi + 1) * s(u)) * s(v) } })()
    const forma = (seme, x0, z0, scala, parola, preferisci) => { let h = hashN0(seme); const rr = () => ((h = (Math.imul(h, 1664525) + 1013904223) >>> 0) / 4294967296), tipo = preferisci ?? rr()
      if (tipo < 0.42 && URB.tavVicine) { const radice = parola ? radiceP(parola) : null, vic = URB.tavVicine(x0, z0, 220 * scala), giuste = radice ? vic.filter(T => (T.p.t ?? '').toLowerCase().includes(radice)) : []
        const base = (giuste.length >= 2 ? giuste : vic).sort((a, b) => Math.hypot(a.x - x0, a.z - z0) - Math.hypot(b.x - x0, b.z - z0)), n = Math.min(base.length, Math.round((2 + rr() * 5) * scala))
        if (n >= 1) { const T0 = base[0], sc = base.slice(0, 16).sort((a, b) => Math.hypot(a.x - T0.x, a.z - T0.z) - Math.hypot(b.x - T0.x, b.z - T0.z)).slice(0, n), marg = (4 + rr() * 10) * scala, k = 6 + rr() * 8
          return { bb: [Math.min(...sc.map(T => T.x)) - 30 - marg * 2, Math.min(...sc.map(T => T.z)) - 30 - marg * 2, Math.max(...sc.map(T => T.x)) + 30 + marg * 2, Math.max(...sc.map(T => T.z)) + 30 + marg * 2], d: (x, z) => smin(sc.map(T => dRett(x, z, T)), k) - marg } } }
      const R0 = (12 + rr() * 46) * scala, cx0 = x0 + (rr() - 0.5) * 40, cz0 = z0 + (rr() - 0.5) * 40
      if (tipo < 0.7) { const st = 0.55 + rr() * 0.9, rot = rr() * 6.28, lobi = 2 + Math.floor(rr() * 4), fase = rr() * 6.28, cr = Math.cos(rot), sr = Math.sin(rot)
        return { bb: [cx0 - R0 * 2.3, cz0 - R0 * 2.3, cx0 + R0 * 2.3, cz0 + R0 * 2.3], d: (x, z) => { const dx = x - cx0, dz = z - cz0, u = (dx * cr - dz * sr) / st, v = (dx * sr + dz * cr) * st, a = Math.atan2(v, u), r = R0 * (1 + 0.28 * Math.sin(a * lobi + fase) + 0.25 * (rumore(Math.cos(a) * 2 + 5, Math.sin(a) * 2 + 5) - 0.5)); return Math.hypot(u, v) - r } } }
      if (tipo < 0.9) { const pts = [[cx0, cz0]]; let a = rr() * 6.28; const L = (50 + rr() * 150) * scala, larg = (3 + rr() * 9) * Math.sqrt(scala); for (let s = 0; s < L; s += 6) { a += (rumore(pts.length * 0.15 + h % 97, 3) - 0.5) * 0.9; const q = pts[pts.length - 1]; pts.push([q[0] + Math.cos(a) * 6, q[1] + Math.sin(a) * 6]) }
        const xs = pts.map(q => q[0]), zs = pts.map(q => q[1]); return { bb: [Math.min(...xs) - larg - 8, Math.min(...zs) - larg - 8, Math.max(...xs) + larg + 8, Math.max(...zs) + larg + 8], d: (x, z) => { let m = Infinity, im = 0; for (let i = 0; i < pts.length; i++) { const dd = Math.hypot(x - pts[i][0], z - pts[i][1]); if (dd < m) { m = dd; im = i } } return m - larg * Math.sin(Math.PI * Math.min(1, (im / pts.length) * 1.1 + 0.05)) } } }
      const gocce = Array.from({ length: 6 + Math.floor(rr() * 14) }, () => [cx0 + (rr() - 0.5) * R0 * 3, cz0 + (rr() - 0.5) * R0 * 3, (2 + rr() * 8) * Math.sqrt(scala)])
      return { bb: [cx0 - R0 * 2.2, cz0 - R0 * 2.2, cx0 + R0 * 2.2, cz0 + R0 * 2.2], d: (x, z) => smin(gocce.map(([gx, gz, r]) => Math.hypot(x - gx, z - gz) - r), 2.5) } }
    // tutti i gesti di sempre, dal più vecchio al più nuovo
    const oggi = D.giorno ?? 0, GESTI = [], arteDi = new Map(), arte = (d, seme) => { const k = (d.strumento ?? '-') + '|' + (d.colore ?? '-'); if (!arteDi.has(k)) { const t0 = performance.now(); arteDi.set(k, gestoVero(d, seme, true).image); tArte += performance.now() - t0 } return arteDi.get(k) }
    for (const c of costr.filter(c => c.tipo === 'intervento' && c.nome === 'suolo' && c.stato !== 'tolto' && c.pos?.x != null)) { const [x, z] = URB.W(c.pos.x, c.pos.y), d = c.dati ?? {}; GESTI.push({ c, d, x, z, g: c.giorno ?? oggi, scala: (d.affresco ? 3.2 : d.immagine ? 1.4 : 1) * REGIA.gesti, pref: d.affresco ? 0.55 : null, img: d.immagine ? `gesti/${d.immagine}.jpg` : null, vero: !!d.immagine }) }
    for (const c of costr.filter(c => c.tipo === 'piano' && c.stato !== 'tolto' && c.dati?.contenuto !== 'cornici')) { const L = URB.lotti.get('capsula:' + c.a); if (!L) continue; GESTI.push({ c, d: c.dati ?? {}, x: L.x, z: L.z, g: c.giorno ?? oggi, scala: 1.3, pref: 0.2 }) }
    for (const c of costr.filter(c => c.tipo === 'graffito')) { const L = URB.lotti.get('capsula:' + c.a), p = posDi.get(c.dati?.tavola); if (!L) continue; GESTI.push({ c, d: { ...(c.dati ?? {}), strumento: 'scrivi' }, x: L.x, z: L.z, g: c.giorno ?? oggi, scala: 0.7, img: p && (p.img || p.mini) ? `${p.img ? 'img' : 'mini'}/${p.id}.jpg` : null }) }
    const STR_T = { opera: 'materia', macchia: 'materia', sentiero: 'traccia', incontro: 'semina', scavo: 'voronoi', pianta: 'albero', scritta: 'scrivi', festa: 'semina', stampa: 'pattern', cosmo: 'universo', restauro: 'taglia' }
    for (const t of D.vita?.tracce ?? []) { const [x, z] = URB.W(t.x, t.y), chi = t.chi?.[0] ?? '', h = hashN0(t.id); GESTI.push({ c: { id: t.id, chi, giorno: t.ultimo, traccia: t }, d: { strumento: STR_T[t.tipo] ?? 'materia', colore: t.colore ?? ['#e3361b', '#3b6fd8', '#f2b705', '#2f9e6b', '#ff8fa8', '#6b4fd8'][h % 6], parola: t.parola, gesto: `${t.tipo}, ${t.volte ?? 1} volte (giorni ${t.dal}–${t.ultimo})` }, x, z, g: t.ultimo ?? oggi, scala: Math.min(1.8, 0.45 + Math.sqrt(t.volte ?? 1) * 0.18), pref: t.tipo === 'incontro' || t.tipo === 'festa' ? 0.95 : t.tipo === 'sentiero' ? 0.8 : null }) }
    GESTI.sort((a, b) => a.g - b.g)
    const tP0 = performance.now(); let tArte = 0
    const posa = (G, F, pat, alfa) => { const [bx0, bz0, bx1, bz1] = F.bb, [px0, pz0] = PT.px(bx0, bz0), [px1, pz1] = PT.px(bx1, bz1), W = Math.max(1, Math.ceil(px1 - px0)), H = Math.max(1, Math.ceil(pz1 - pz0)); if (W > 900 || H > 900) return
      const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d')
      if (G.vero) { const k0 = Math.max(W / pat.width, H / pat.height); g.drawImage(pat, (W - pat.width * k0) / 2, (H - pat.height * k0) / 2, pat.width * k0, pat.height * k0) } // il gesto vero: l'immagine intera, nella sua forma
      else { const sc = G.tile * PT.k / pat.width; g.save(); g.translate(-(px0 % 1), -(pz0 % 1)); g.scale(sc, sc); g.rotate(G.rot); g.fillStyle = g.createPattern(pat, 'repeat'); g.fillRect(-W / sc * 2, -H / sc * 2, W / sc * 4, H / sc * 4); g.restore() }
      const Q = 3, mw = Math.ceil(W / Q) + 1, mh = Math.ceil(H / Q) + 1, mc = document.createElement('canvas'); mc.width = mw; mc.height = mh; const mg = mc.getContext('2d'), im = mg.createImageData(mw, mh), pas = Q / PT.k
      for (let j = 0; j < mh; j++) for (let i = 0; i < mw; i++) { const x = bx0 + i * pas, z = bz0 + j * pas, dd = F.d(x, z) + (rumore(x * 0.09, z * 0.09) - 0.5) * 5; im.data[(j * mw + i) * 4 + 3] = 255 * Math.max(0, Math.min(1, -dd / (1.2 * pas))) } mg.putImageData(im, 0, 0)
      g.globalCompositeOperation = 'destination-in'; g.imageSmoothingEnabled = true; g.drawImage(mc, 0, 0, mw * Q, mh * Q); g.globalCompositeOperation = 'source-over'
      PT.g.globalAlpha = alfa; PT.g.drawImage(cv, Math.floor(px0), Math.floor(pz0)); PT.g.globalAlpha = 1; PT.sporca = true }
    URB.gesti = []
    const veroMesh = (G, F, alfa) => { const im = new Image(); im.onload = () => { // il gesto fatto con gli strumenti veri: nitido, su una tela sua, nella forma che ha preso
          const [bx0, bz0, bx1, bz1] = F.bb, Wm = bx1 - bx0, Hm = bz1 - bz0, k0 = Math.min(LEGGERA ? 384 : 768, Math.max(Wm, Hm) * 4) / Math.max(Wm, Hm), cw = Math.ceil(Wm * k0), ch = Math.ceil(Hm * k0), cv = document.createElement('canvas'); cv.width = cw; cv.height = ch; const g = cv.getContext('2d'), kk = Math.max(cw / im.width, ch / im.height)
          g.drawImage(im, (cw - im.width * kk) / 2, (ch - im.height * kk) / 2, im.width * kk, im.height * kk); const Q = 2, mw = Math.ceil(cw / Q) + 1, mh = Math.ceil(ch / Q) + 1, mc = document.createElement('canvas'); mc.width = mw; mc.height = mh; const mg = mc.getContext('2d'), id = mg.createImageData(mw, mh)
          for (let j = 0; j < mh; j++) for (let i = 0; i < mw; i++) { const x = bx0 + i * Q / k0, z = bz0 + j * Q / k0, dd = F.d(x, z) + (rumore(x * 0.09, z * 0.09) - 0.5) * 4; id.data[(j * mw + i) * 4 + 3] = 255 * Math.max(0, Math.min(1, -dd / 1.2)) * Math.max(0.8, alfa) } mg.putImageData(id, 0, 0)
          g.globalCompositeOperation = 'destination-in'; g.drawImage(mc, 0, 0, mw * Q, mh * Q); const tx = new THREE.CanvasTexture(cv); tx.encoding = THREE.sRGBEncoding; tx.anisotropy = R.capabilities.getMaxAnisotropy()
          const m = new THREE.Mesh(new THREE.PlaneGeometry(Wm, Hm), new THREE.MeshBasicMaterial({ map: tx, transparent: true, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.set((bx0 + bx1) / 2, 0.22 + (G.g % 50) * 0.001, (bz0 + bz1) / 2); m.renderOrder = 1; m.userData = { tipo: 'gestoVero', G }; scena.add(m); (window.__veri ??= []).push(m.position.clone()) }; im.onerror = () => posa(G, F, arte(G.d, G.c.id), alfa); im.src = G.img }
    for (const G of GESTI.filter(G => G.vero)) { const eta = Math.max(0, oggi - G.g), F = forma(G.c.id, G.x, G.z, G.scala * (1 + Math.min(0.8, eta / 60)), G.d.parola, G.pref); if (F) { G.F = F; URB.gesti.push(G); veroMesh(G, F, Math.max(0.42, 0.9 - eta / 120)) } } GESTI.splice(0, GESTI.length, ...GESTI.filter(G => !G.vero))
    let iG = 0; const lotto = () => { const t0 = performance.now(); while (iG < GESTI.length && performance.now() - t0 < 30) { const G = GESTI[iG++]; const eta = Math.max(0, oggi - G.g), cresce = 1 + Math.min(0.8, eta / 60), F = forma(G.c.id, G.x, G.z, G.scala * cresce, G.d.parola, G.pref); if (!F) continue
      let h = hashN0(G.c.id + 'p'); G.rot = (h % 628) / 100; G.tile = 30 + (h >> 8) % 60; const alfa = Math.min(1, Math.max(0.42, 0.9 - eta / 120) * REGIA.pittura); G.F = F; URB.gesti.push(G)
      if (G.vero) veroMesh(G, F, alfa)
      else if (G.img) { const im = new Image(); im.onload = () => { G.tile = 26; posa(G, F, im, alfa) }; im.onerror = () => posa(G, F, arte(G.d, G.c.id), alfa); im.src = G.img } else posa(G, F, arte(G.d, G.c.id), alfa * 0.45) } if (iG < GESTI.length) setTimeout(lotto, 0); else PT.tx.needsUpdate = true }; setTimeout(lotto, 300)
    PT.tx.needsUpdate = true; setInterval(() => { if (PT.sporca) { PT.sporca = false; PT.tx.needsUpdate = true } }, 800)
    // cliccando per terra: l'ultimo gesto che copre quel punto
    URB.gestoA = (x, z) => { for (let i = URB.gesti.length - 1; i >= 0; i--) { const G = URB.gesti[i], [a, b, c2, d2] = G.F.bb; if (x > a && x < c2 && z > b && z < d2 && G.F.d(x, z) < 0) return G } return null } }
  // ── l'allestimento della città, con la stessa cura delle tavole ma a un'altra scala ───────────────────────────────
  // Ogni sala impagina per terra la sua pagina (gabbia a colonne, margini, testata, fregio, un modulo grande col motivo
  // generato dal suo curatore o la sua tavola più amata, le note degli abitanti in colonna, il piede); sopra la pagina un
  // ologramma che il curatore costruisce con lo strumento che usa di più. Lungo i corsi più battuti i fregi: una fascia
  // ripetuta secondo uno dei sette gruppi del fregio, a filo della strada, con i filetti. ──────────────────────────────
  if (URB.forma === 'viva') {
    const caricaImg = src => new Promise(ok => { const im = new Image(); im.onload = () => ok(im); im.onerror = () => ok(null); im.src = src })
    const GRUPPI_F = ['p111', 'p1m1', 'pm11', 'p112', 'p1a1', 'pma2', 'pmm2']
    // una striscia di fregio: N celle del motivo secondo il gruppo, con i filetti sopra e sotto; si ripete lungo x
    const striscia = (motivo, gruppo, col, fondo, celle = 4) => { const H = 96, Wc = 96, cv = document.createElement('canvas'); cv.width = Wc * celle; cv.height = H; const g = cv.getContext('2d')
      if (fondo) { g.fillStyle = fondo; g.fillRect(0, 0, cv.width, H) }
      const m = 10, h = H - m * 2, met = gruppo === 'p1m1' || gruppo === 'pmm2'
      for (let i = 0; i < celle; i++) { const pari = i % 2 === 0, cell = (sx, sy, rot, y0, hh) => { g.save(); g.translate(i * Wc + Wc / 2, y0 + hh / 2); g.rotate(rot); g.scale(sx, sy); g.drawImage(motivo, -Wc / 2 + 2, -hh / 2, Wc - 4, hh); g.restore() }
        let sx = 1, sy = 1, rot = 0
        if (gruppo === 'pm11' || gruppo === 'pma2') sx = pari ? 1 : -1
        if (gruppo === 'p112') rot = pari ? 0 : Math.PI
        if (gruppo === 'p1a1' || gruppo === 'pma2') sy = pari ? 1 : -1
        if (gruppo === 'pmm2') sx = pari ? 1 : -1
        if (met) { cell(sx, 1, rot, m, h / 2); cell(sx, -1, rot, m + h / 2, h / 2) } else cell(sx, sy, rot, m, h) }
      g.fillStyle = col; g.fillRect(0, 3, cv.width, 2.5); g.fillRect(0, H - 5.5, cv.width, 2.5)
      const t = new THREE.CanvasTexture(cv); t.encoding = THREE.sRGBEncoding; t.wrapS = THREE.RepeatWrapping; t.anisotropy = R.capabilities.getMaxAnisotropy(); return t }
    // il motivo di un fregio: un ritaglio quadrato dell'arte di uno strumento
    const motivoDi = (d, seme) => { const a = gestoVero(d, seme, true).image, cv = document.createElement('canvas'); cv.width = cv.height = 96; const g = cv.getContext('2d'); let h = hashN0(seme); const o = (h % 100) / 100 * 120; g.drawImage(a, o, o * 0.7, 120, 120, 0, 0, 96, 96); return cv }
    const SUOLO = costr.filter(c => c.tipo === 'intervento' && c.nome === 'suolo' && c.pos?.x != null).map(c => { const [x, z] = URB.W(c.pos.x, c.pos.y); return { x, z, d: c.dati ?? {}, id: c.id } })
    const gestoVicino = (x, z) => { let b = null, bd = Infinity; for (const G of SUOLO) { const dd = Math.hypot(G.x - x, G.z - z); if (dd < bd) { bd = dd; b = G } } return b }
    // ── i fregi lungo i corsi
    if (REGIA.fregi) { const corsi = URB.strade.filter(S0 => S0.rango === 'corso' && S0.Lp > 90).sort((a, b) => b.uso - a.uso).slice(0, 40)
      for (const S0 of corsi) { const mid = S0.pts[Math.floor(S0.pts.length / 2)], G = gestoVicino(mid[0], mid[1]); if (!G) continue
        const gruppo = GRUPPI_F[hashN0(S0.k) % 7], col = G.d.colore ?? '#1c1626', tx = striscia(motivoDi({ ...G.d, strumento: ['pattern', 'moiré', 'albero', 'cristallo', 'taglia', 'semina', 'reazione', 'voronoi'][hashN0(S0.k + 's') % 8] }, G.id), gruppo, '#1c1626', 'rgba(242,236,224,.55)'), alto = 7, passo = alto * 4
        for (const lato of [-1, 1]) { const pos = [], uv = [], ind = []; let acc = 0
          for (let i = 0; i < S0.pts.length; i++) { const a = S0.pts[Math.max(0, i - 1)], b = S0.pts[Math.min(S0.pts.length - 1, i + 1)], dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz) || 1, nx = -dz / L * lato, nz = dx / L * lato, off = S0.largo / 2 + 1.5, p = S0.pts[i]
            if (i) acc += Math.hypot(p[0] - S0.pts[i - 1][0], p[1] - S0.pts[i - 1][1])
            pos.push(p[0] + nx * off, 0.32, p[1] + nz * off, p[0] + nx * (off + alto), 0.32, p[1] + nz * (off + alto)); uv.push(acc / passo, lato > 0 ? 0 : 1, acc / passo, lato > 0 ? 1 : 0)
            if (i) { const k = i * 2; ind.push(k - 2, k - 1, k, k - 1, k + 1, k) } }
          const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(ind)
          const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: tx, transparent: true, depthWrite: false, side: THREE.DoubleSide })); m.renderOrder = 3; scena.add(m) } } }
    // ── le pagine delle sale
    const FONT_T = ["700 64px Georgia, serif", "800 60px Inter, sans-serif", "italic 600 62px Georgia, serif", "600 46px 'JetBrains Mono', monospace"]
    const MODELLI = ['albero', 'cristallo', 'universo', 'nodo', 'torre', 'geode']
    const ologrammi3 = []
    for (const q of (URB.paginePerTerra ? D.quartieri : [])) { const L = URB.lotti.get('sala:' + q.id); if (!L) continue
      const sala = q.sala ?? {}, pal = sala.suolo?.colori ?? ['#e8e2d6', '#16121b', '#e3361b'], h0 = hashN0('pagina' + q.id), PW_ = 168, PH_ = 118, S_ = 10, cv = document.createElement('canvas'); cv.width = PW_ * S_; cv.height = PH_ * S_; const g = cv.getContext('2d')
      const chiaro = sala.fondo === 'nero' ? false : true, carta = chiaro ? '#f2ece0' : '#141118', inchiostro = chiaro ? '#16121b' : '#ece6da', acc = pal.find(c => c !== carta) ?? '#e3361b'
      g.fillStyle = carta; g.fillRect(0, 0, cv.width, cv.height)
      // la gabbia: 12 colonne, margini
      const M = 6 * S_, C = (cv.width - M * 2) / 12, col = n => M + n * C, modello = h0 % 4 // 0 manifesto, 1 colonne, 2 tappeto, 3 indice
      // la testata e il suo fregio
      const tavQ = D.punti.filter(p => p.q === q.id && (p.img || p.mini)).sort((a, b) => b.i - a.i), note = D.annotazioni.filter(a => tavQ.some(p => p.id === a.tavola) || D.punti.find(p => p.id === a.tavola)?.q === q.id).slice(0, 4)
      g.fillStyle = inchiostro; g.font = FONT_T[h0 % FONT_T.length]; g.textBaseline = 'alphabetic'; const titolo = q.nome ?? 'sala', tx0 = modello === 3 ? col(4) : col(0)
      let fs = parseInt(g.font.match(/(\d+)px/)[1]); while (g.measureText(titolo).width > (modello === 3 ? C * 8 : C * 12) && fs > 20) { fs -= 2; g.font = g.font.replace(/\d+px/, fs + 'px') } g.fillText(titolo, tx0, M + fs)
      g.font = "500 15px 'JetBrains Mono', monospace"; g.fillStyle = acc; g.fillText(`SALA ${String(q.id).padStart(2, '0')} · ${q.n ?? tavQ.length} TAVOLE · ${(sala.disposizione ?? '').toUpperCase()} · LUCE ${(sala.luce ?? '').toUpperCase()}`, tx0, M + fs + 26)
      const yF = M + fs + 42, art = gestoVero({ strumento: ['pattern', 'moiré', 'albero', 'cristallo', 'materia', 'taglia', 'semina', 'reazione'][h0 % 8], colore: acc }, 'fr' + q.id, true).image
      { const mot = document.createElement('canvas'); mot.width = mot.height = 96; mot.getContext('2d').drawImage(art, 40, 40, 140, 140, 0, 0, 96, 96); const st = striscia(mot, GRUPPI_F[(h0 >> 3) % 7], inchiostro, null, 8).image, hF = 34; for (let x = M; x < cv.width - M; x += st.width * hF / st.height) g.drawImage(st, x, yF, Math.min(st.width * hF / st.height, cv.width - M - x), hF) }
      const y0 = yF + 52, y1 = cv.height - M - 30
      // il modulo grande: il motivo del curatore (il suo generatore, in grande) o la tavola più amata; le note in colonna
      const quadri = modello === 0 ? [[0, 8], [8, 4]] : modello === 1 ? [[0, 5], [5, 7]] : modello === 2 ? [[0, 12], null] : [[4, 8], [0, 4]]
      const [qa, qb] = quadri, xA = col(qa[0]), wA = C * qa[1] - (qb ? 14 : 0), hA = y1 - y0
      const fondoArte = gestoVero({ strumento: sala.suolo?.motivo === 'onde' ? 'moiré' : sala.suolo?.motivo === 'macchie' ? 'materia' : ['reazione', 'voronoi', 'cristallo', 'universo', 'pattern', 'albero'][h0 % 6], colore: acc }, 'mod' + q.id, true).image
      g.save(); g.beginPath(); g.rect(xA, y0, wA, hA); g.clip(); const scP = 1.8 + (h0 % 5) * 0.5; g.translate(xA, y0); g.scale(scP, scP); const pat = g.createPattern(fondoArte, 'repeat'); g.fillStyle = pat; g.fillRect(0, 0, wA / scP, hA / scP); g.restore()
      if (qb) { const xB = col(qb[0]), wB = C * qb[1] - (qb[0] === 0 ? 14 : 0); let y = y0
        g.fillStyle = inchiostro; g.font = "600 13px 'JetBrains Mono', monospace"; g.fillText('DAGLI APPUNTI', xB, y + 12); y += 30
        for (const n of note) { g.font = 'italic 19px Georgia, serif'; let riga = '', righe = 0; for (const w of ('«' + n.testo + '»').split(/\s+/)) { if (g.measureText(riga + ' ' + w).width > wB) { g.fillText(riga, xB, y); y += 24; riga = w; if (++righe > 4) break } else riga = riga ? riga + ' ' + w : w } g.fillText(riga, xB, y); y += 20
          g.font = "12px 'JetBrains Mono', monospace"; g.fillStyle = acc; g.fillText('— ' + (nomeDi(n.chi) ?? '') + ', giorno ' + n.giorno, xB, y); g.fillStyle = inchiostro; y += 30; if (y > y1 - 60) break }
        if (!note.length) { g.font = 'italic 19px Georgia, serif'; g.fillText(sala.perche ? '«' + sala.perche + '»' : '', xB, y) } }
      // il piede
      g.fillStyle = inchiostro; g.fillRect(M, cv.height - M - 18, cv.width - M * 2, 2); g.font = "13px 'JetBrains Mono', monospace"; g.fillText(`a cura di ${nomeDi(sala.curatore) ?? '—'} · giorno ${sala.giorno ?? D.giorno}`, M, cv.height - M + 2)
      const tx = new THREE.CanvasTexture(cv); tx.encoding = THREE.sRGBEncoding; tx.anisotropy = R.capabilities.getMaxAnisotropy()
      const pagina = new THREE.Mesh(new THREE.PlaneGeometry(PW_, PH_), new THREE.MeshBasicMaterial({ map: tx })); pagina.rotation.set(-Math.PI / 2, Math.PI / 4, 0, 'YXZ'); pagina.position.set(L.x, 0.5, L.z); pagina.renderOrder = 3; scena.add(pagina)
      const ombra = new THREE.Mesh(new THREE.PlaneGeometry(PW_ + 3, PH_ + 3), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.25, depthWrite: false })); ombra.rotation.copy(pagina.rotation); ombra.position.set(L.x + 1.2, 0.45, L.z + 1.2); scena.add(ombra)
      pagina.userData = { tipo: 'pagina', q }; cliccabili.push(pagina)
      // la tavola più amata, incollata nel modulo come in un'impaginazione (se c'è)
      if (tavQ[0] && modello !== 2) caricaImg(tavQ[0].img ? `img/${tavQ[0].id}.jpg` : `mini/${tavQ[0].id}.jpg`).then(im => { if (!im) return; const w = Math.min(wA * 0.62, hA * 0.8 * im.width / im.height), h = w * im.height / im.width, x = xA + (wA - w) / 2, y = y0 + (hA - h) / 2; g.fillStyle = carta; g.fillRect(x - 8, y - 8, w + 16, h + 16); g.drawImage(im, x, y, w, h); tx.needsUpdate = true })
      // l'ologramma
      ologrammi3.push({ L, tipo: MODELLI[(h0 >> 5) % MODELLI.length], seme: h0, col: acc }) }
    // ── gli ologrammi: modelli 3d costruiti dagli strumenti, luce azzurra che gira lenta sopra la pagina
    const matO = new THREE.ShaderMaterial({ uniforms: { t: { value: 0 }, col: { value: new THREE.Color(0x8ff3ff) } }, transparent: true, depthWrite: false, side: THREE.DoubleSide,
      vertexShader: 'varying vec3 vN; varying vec3 vW; void main(){ vN = normalize(normalMatrix * normal); vec4 w = modelMatrix * vec4(position,1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
      fragmentShader: 'uniform float t; uniform vec3 col; varying vec3 vN; varying vec3 vW; void main(){ float fr = pow(1. - abs(vN.z), 1.6); float riga = .55 + .45 * step(.5, fract(vW.y * .5 - t * .8)); gl_FragColor = vec4(mix(vec3(.05,.35,.45), col, fr) * (.7 + .3 * riga), (.35 + .55 * fr) * (.6 + .4 * riga)); }' })
    ologrammi.push(matO)
    const rr0 = s => { let h = s >>> 0; return () => ((h = (Math.imul(h, 1664525) + 1013904223) >>> 0) / 4294967296) }
    for (const O3 of ologrammi3) { const rr = rr0(O3.seme), gr = new THREE.Group(); let geo
      if (O3.tipo === 'cristallo') { geo = new THREE.IcosahedronGeometry(9, 0); const p = geo.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) * (1.4 + rr() * 0.8)); geo.computeVertexNormals(); for (let k = 0; k < 5; k++) { const m = new THREE.Mesh(new THREE.OctahedronGeometry(2 + rr() * 4, 0), matO); m.position.set((rr() - 0.5) * 20, (rr() - 0.5) * 16, (rr() - 0.5) * 20); m.scale.y = 1.8; gr.add(m) } }
      else if (O3.tipo === 'nodo') geo = new THREE.TorusKnotGeometry(8, 1.6, 160, 12, 2 + Math.floor(rr() * 3), 3 + Math.floor(rr() * 4))
      else if (O3.tipo === 'torre') { geo = new THREE.CylinderGeometry(3, 9, 30, 6, 8, true); for (let k = 0; k < 6; k++) { const m = new THREE.Mesh(new THREE.TorusGeometry(10 - k, 0.4, 6, 40), matO); m.rotation.x = Math.PI / 2; m.position.y = -12 + k * 5; gr.add(m) } }
      else if (O3.tipo === 'albero') { const ramo = (p, dir, l, n) => { const fine = p.clone().addScaledVector(dir, l), c = new THREE.Mesh(new THREE.CylinderGeometry(n * 0.12, n * 0.18, l, 5), matO); c.position.copy(p).lerp(fine, 0.5); c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir); gr.add(c); if (n > 1) for (let k = 0; k < 2 + (rr() < 0.4 ? 1 : 0); k++) { const d2 = dir.clone().add(new THREE.Vector3((rr() - 0.5) * 1.3, rr() * 0.3, (rr() - 0.5) * 1.3)).normalize(); ramo(fine, d2, l * 0.72, n - 1) } }; ramo(new THREE.Vector3(0, -14, 0), new THREE.Vector3(0, 1, 0), 10, 6) }
      else if (O3.tipo === 'universo') { const pp = []; for (let k = 0; k < 2500; k++) { const b = k % 3, t = Math.pow(rr(), 0.6), a = b * 2.09 + t * 4.5 + (rr() - 0.5) * 0.4, r = t * 16; pp.push(Math.cos(a) * r, (rr() - 0.5) * 1.5 * (1 - t), Math.sin(a) * r) } const gp = new THREE.BufferGeometry(); gp.setAttribute('position', new THREE.Float32BufferAttribute(pp, 3)); gr.add(new THREE.Points(gp, new THREE.PointsMaterial({ color: 0x1fb8d0, size: 1.8, transparent: true, opacity: 0.9, depthWrite: false }))); gr.rotation.x = 0.5 }
      else { for (let k = 0; k < 40; k++) { const m = new THREE.Mesh(new THREE.TetrahedronGeometry(1 + rr() * 1.5), matO); const a = rr() * 6.28, r = 4 + rr() * 12; m.position.set(Math.cos(a) * r, (rr() - 0.5) * 18, Math.sin(a) * r); gr.add(m) } }
      if (O3.tipo === 'geode') { geo = new THREE.IcosahedronGeometry(11, 2); const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const v = new THREE.Vector3().fromBufferAttribute(p, i), k = 1 + 0.25 * Math.sin(v.x * 0.5 + O3.seme) * Math.cos(v.y * 0.4); p.setXYZ(i, v.x * k, v.y * k, v.z * k) } geo.computeVertexNormals() }
      if (geo) gr.add(new THREE.Mesh(geo, matO))
      { const linee = new THREE.LineBasicMaterial({ color: 0x2fd4ea, transparent: true, opacity: 0.85, depthWrite: false }); for (const m of [...gr.children]) if (m.isMesh) { const e = new THREE.LineSegments(new THREE.EdgesGeometry(m.geometry, 18), linee); e.position.copy(m.position); e.rotation.copy(m.rotation); e.quaternion.copy(m.quaternion); e.scale.copy(m.scale); gr.add(e) } }
      const base = new THREE.Mesh(new THREE.RingGeometry(11, 13, 48), new THREE.MeshBasicMaterial({ color: 0x8ff3ff, transparent: true, opacity: 0.6, blending: THREE.AdditiveBlending, depthWrite: false })); base.rotation.x = -Math.PI / 2; base.position.set(O3.L.x + 96 * 0.7071, 0.7, O3.L.z - 96 * 0.7071); scena.add(base)
      const cono = new THREE.Mesh(new THREE.CylinderGeometry(12, 4, 18, 32, 1, true), new THREE.MeshBasicMaterial({ color: 0x8ff3ff, transparent: true, opacity: 0.07, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })); cono.position.set(base.position.x, 9, base.position.z); scena.add(cono)
      gr.scale.setScalar(2.1); gr.position.set(base.position.x, 52, base.position.z); gr.userData.gira = 0.15 + rr() * 0.2; scena.add(gr); URB.ologrammi3 = (URB.ologrammi3 ?? []).concat(gr) }
  }
  const PILE = []
  if (URB.pile && URB.suoloLibero && !URB.campi) {
    const sciolte = D.punti.filter(p => !meshDi.has(p.id)), PAR = [...URB.parole.values()].map(P => ({ P, r: radiceP(P.w) }))
    const gruppi = new Map()
    for (const p of sciolte) { const t = (p.t ?? '').toLowerCase(), m = PAR.filter(q => t.includes(q.r)).sort((a, b) => b.P.peso - a.P.peso)[0], k = (m ? 'w:' + m.P.w : 'q:' + p.q) + (URB.W ? '@' + Math.round(p.x / 70) + ',' + Math.round(p.y / 70) : '')
      if (!gruppi.has(k)) gruppi.set(k, { k, P: m?.P, q: p.q, ps: [] }); gruppi.get(k).ps.push(p) }
    const QUANTE = 3, HC = 40, hash = new Map(), hk = (i, j) => i + ',' + j
    const vicino = (x, z, d) => { const i = Math.floor(x / HC), j = Math.floor(z / HC); for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (const Q of hash.get(hk(i + a, j + b)) ?? []) if (Math.hypot(Q.x - x, Q.z - z) < d) return true; return false }
    URB.pileOcc = (x, z) => vicino(x, z, 24)
    const libera = (x, z) => { if (vicino(x, z, 36)) return false; if (Math.hypot(x - PZ.x, z - PZ.z) < 130) return false; for (const [a, b] of [[0, 0], [-14, -17], [14, -17], [-14, 17], [14, 17], [0, -21], [0, 21], [-15, 0], [15, 0]]) if (!URB.suoloLibero(x + a, z + b)) return false; return true }
    const gruppiOrd = [...gruppi.values()].sort((a, b) => b.ps.length - a.ps.length)
    for (const G of gruppiOrd) {
      G.ps.sort((a, b) => ((b.img || b.mini ? 1 : 0) - (a.img || a.mini ? 1 : 0)) || (b.g - a.g))
      // le tavole stanno dove sono nate (il loro punto nel territorio); senza territorio, attorno alla loro parola
      const anc = URB.W ? (() => { let x = 0, z = 0; for (const p of G.ps) { const q = URB.W(p.x, p.y); x += q[0]; z += q[1] } return [x / G.ps.length, z / G.ps.length] })() : G.P ? URB.nodoXZ(G.P.n) : (() => { const L = URB.lotti.get('sala:' + G.q); return L ? [L.x, L.z] : [PZ.x, PZ.z] })()
      for (let s = 0; s < G.ps.length; s += QUANTE) { const pila = G.ps.slice(s, s + QUANTE); let posto = null
        for (let k = 0; k < 6000 && !posto; k++) { const a = k * 2.39996, r = 7 * Math.sqrt(k), x = anc[0] + Math.cos(a) * r, z = anc[1] + Math.sin(a) * r; if (libera(x, z)) posto = [x, z] }
        if (!posto) continue; const h = hashN0(pila[0].id), Q = { x: posto[0], z: posto[1], ry: ((h % 1000) / 1000 - 0.5) * 0.7, pila, G }; PILE.push(Q)
        const kk = hk(Math.floor(Q.x / HC), Math.floor(Q.z / HC)); if (!hash.has(kk)) hash.set(kk, []); hash.get(kk).push(Q) } }
    // la carta delle pile: una sola geometria ripetuta (spessore secondo quante tavole ha)
    const carta = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0), new THREE.MeshStandardMaterial({ color: 0xece6d8, roughness: 0.9 }), PILE.length), mtx = new THREE.Matrix4()
    const W = 24, H = 30
    PILE.forEach((Q, i) => { Q.h = 0.5 + 0.55 * Q.pila.length; mtx.compose(new THREE.Vector3(Q.x, 0, Q.z), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Q.ry), new THREE.Vector3(W + 0.8, Q.h, H + 0.8)); carta.setMatrixAt(i, mtx) }); carta.castShadow = true; carta.receiveShadow = true; scena.add(carta)
    // sotto la prima, un paio di fogli storti che sporgono (si vede che è una pila)
    { const pos = []; for (const Q of PILE) if (Q.pila.length > 1) for (const [rot, dx, dz] of [[0.07, 1.6, -1.2], [-0.05, -1.4, 1.5]]) { const c = Math.cos(rot + Q.ry), s = Math.sin(rot + Q.ry), y = Q.h * 0.55; for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) { const lx = a * W / 2, lz = b * H / 2; pos.push(Q.x + dx + lx * c + lz * s, y, Q.z + dz - lx * s + lz * c) } }
      const gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); gg.computeVertexNormals(); scena.add(new THREE.Mesh(gg, new THREE.MeshStandardMaterial({ color: 0xd9d2c2, roughness: 0.9, side: THREE.DoubleSide }))) }
    // la tavola di sopra: l'immagine se c'è, se no il titolo stampato (su poche tele grandi)
    const senzaImm = []
    for (const Q of PILE) { const p = Q.pila[0], y = Q.h + 0.06
      const m = new THREE.Mesh(new THREE.PlaneGeometry(W, H), p.img || p.mini ? tavolaMatDa(p.img ? `img/${p.id}.jpg` : `mini/${p.id}.jpg`) : new THREE.MeshBasicMaterial({ visible: false })); m.rotation.set(-Math.PI / 2, Q.ry, 0, 'YXZ'); m.position.set(Q.x, y, Q.z)
      m.userData = { tipo: 'pila', Q }; cliccabili.push(m); scena.add(m); if (!(p.img || p.mini)) senzaImm.push(Q) }
    const CW = 128, CH = 160, PER = 16 * 12
    for (let tt = 0; tt * PER < senzaImm.length; tt++) { const parte = senzaImm.slice(tt * PER, (tt + 1) * PER), cv = document.createElement('canvas'), mz = LEGGERA ? 0.5 : 1; cv.width = 2048 * mz; cv.height = 1920 * mz; const g = cv.getContext('2d'); g.scale(mz, mz)
      const pos = [], uv = [], ind = []
      parte.forEach((Q, i) => { const p = Q.pila[0], cx = (i % 16) * CW, cy = Math.floor(i / 16) * CH
        g.fillStyle = '#f2ece0'; g.fillRect(cx + 2, cy + 2, CW - 4, CH - 4); g.fillStyle = '#16121b'; g.fillRect(cx + 10, cy + 12, 26, 3)
        g.font = '600 15px Inter, sans-serif'; let riga = '', yy = cy + 34
        for (const w of (p.t || 'senza titolo').split(/\s+/)) { if (g.measureText(riga + ' ' + w).width > CW - 20) { g.fillText(riga, cx + 10, yy); riga = w; yy += 18; if (yy > cy + CH - 30) break } else riga = riga ? riga + ' ' + w : w }
        if (yy <= cy + CH - 30) g.fillText(riga, cx + 10, yy)
        g.fillStyle = 'rgba(22,18,27,.55)'; g.font = '11px JetBrains Mono, monospace'; g.fillText(`giorno ${p.g}${Q.pila.length > 1 ? ' · ' + Q.pila.length + ' tavole' : ''}`, cx + 10, cy + CH - 12)
        const b = pos.length / 3, y = Q.h + 0.07; const c = Math.cos(Q.ry), sn = Math.sin(Q.ry); for (const [a, bb] of [[-W / 2, H / 2], [W / 2, H / 2], [W / 2, -H / 2], [-W / 2, -H / 2]]) pos.push(Q.x + a * c + bb * sn, y, Q.z - a * sn + bb * c)
        const u0 = cx / 2048, u1 = (cx + CW) / 2048, v0 = 1 - (cy + CH) / 1920, v1 = 1 - cy / 1920; uv.push(u0, v0, u1, v0, u1, v1, u0, v1); ind.push(b, b + 1, b + 2, b, b + 2, b + 3) })
      const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(ind)
      const tx = new THREE.CanvasTexture(cv); tx.encoding = THREE.sRGBEncoding; tx.anisotropy = R.capabilities.getMaxAnisotropy(); LIBERABILI.add(tx); scena.add(new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: tx }))) }
    window.__pile = PILE.length; URB.giro = Math.min(4800, Math.max(1700, 2.3 * Math.max(...PILE.map(Q => Math.hypot(Q.x - PZ.x, Q.z - PZ.z)))))
  }
  if (!URB.pagina) URB.alberi?.()
  // ── gli abitanti: le figure di Porto Vecchio, vestite coi capi del guardaroba, che camminano per le strade ────
  const gente = []
  // ── la vita: i luoghi dove vivono (piazza, mensa, biblioteca, bottega, officina, osservatorio, archivio, assemblea,
  // guardaroba, fontana, orto, le case, i confini, le strade), ognuno sul suo lotto, e quello che lasciano.
  const VI = D.vita, LG = new Map(), W = l => { const x = X(l.x), z = Z(l.y); return new THREE.Vector3(x, 0, z) }
  const LUOGHI = {}, POSTI = new Map()
  if (VI) for (const l of VI.luoghi) { const L = URB.lotti.get(l.id), v = L ? new THREE.Vector3(L.x, 0, L.z) : W(l); LG.set(l.id, { l, v, L }); LUOGHI[l.id] = v
    if (!['casa', 'strada', 'sala'].includes(l.tipo)) etichetta(`<div class="s" style="letter-spacing:.12em;text-transform:uppercase;opacity:.7">${esc(l.nome)}</div>`, v.clone().add(new THREE.Vector3(0, 14, 0)), l.tipo === 'confine' || l.tipo === 'piazza' && l.id !== 'piazza' ? 420 : 900, 'luogo') }
  else Object.assign(LUOGHI, { piazza: PZ.clone() })
  // ── gli arredi: gli interni veri di Porto Vecchio (interiors.js li compone come nel gioco: lo stesso programma, gli stessi
  // gruppi, gli stessi mobili), senza pareti né tetto, posati sul lotto e girati verso la loro strada. Le cose appese ai
  // muri che non ci sono restano nel gioco. Ogni luogo tiene i suoi posti: le sedie, i banchi da lavoro, i punti liberi. ─────
  if (VI) {
    const MB = new THREE.MeshStandardMaterial({ color: 0xe9e4da, roughness: 0.75 }), MS = new THREE.MeshStandardMaterial({ color: 0x2b2b30, roughness: 0.6 })
    const scatola = (g, w, h, d, x, y, z, m = MB) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y + h / 2, z); o.castShadow = true; g.add(o); return o }
    const cil = (g, r, h, x, y, z, m = MB) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 16), m); o.position.set(x, y + h / 2, z); g.add(o); return o }
    const griglia = (g, lx, lz) => { const pts = []; for (let t = -lx / 2; t <= lx / 2 + 0.01; t += 4.5) pts.push(t, 0.03, -lz / 2, t, 0.03, lz / 2); for (let t = -lz / 2; t <= lz / 2 + 0.01; t += 4.5) pts.push(-lx / 2, 0.03, t, lx / 2, 0.03, t); const gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3)); g.add(new THREE.LineSegments(gg, new THREE.LineBasicMaterial({ color: 0xe9e4da, transparent: true, opacity: 0.07, depthWrite: false }))) }
    const vasca = (g, x, z) => { const r0 = new THREE.Mesh(new THREE.TorusGeometry(9, 1.1, 10, 40), MB); r0.rotation.x = -Math.PI / 2; r0.position.set(x, 1.2, z); g.add(r0); const w = new THREE.Mesh(new THREE.CircleGeometry(8.5, 40), new THREE.MeshStandardMaterial({ color: 0x9ec3d6, roughness: 0.15, metalness: 0.2 })); w.rotation.x = -Math.PI / 2; w.position.set(x, 0.9, z); g.add(w); cil(g, 1, 7, x, 0, z) }
    const pergola = (g, x, z) => { for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) scatola(g, 0.7, 13, 0.7, x + a * 12, 0, z + b * 8, MS); for (let k = -4; k <= 4; k++) scatola(g, 0.5, 0.5, 17, x + k * 2.8, 13, z, MS)
      for (let k = 0; k < 4; k++) for (let j = 0; j < 3; j++) { const o = new THREE.Mesh(new THREE.BoxGeometry(5, 0.5, 9), new THREE.MeshStandardMaterial({ color: 0x5e8a4e, roughness: 1 })); o.position.set(x - 21 + k * 14, 0.25, z + 22 + j * 0); g.add(o) } }
    const M = 4.5, PVI = window.Interior
    // il programma di Porto Vecchio per ogni luogo: che edificio è e quali stanze se ne tengono (bagni, ripostigli e corridoi no)
    const USI = { mensa: ['trattoria', ['sala_trattoria', 'cucina_trattoria']], biblioteca: ['biblioteca', ['lettura', 'scaffali', 'archivio']], bottega: ['tipografia', ['tipografia', 'ufficio']], officina: ['officina', ['officina']],
      osservatorio: ['cinema', ['sala_cinema']], archivio: ['biblioteca', ['scaffali', 'archivio']], assemblea: ['cultura', ['salone_cultura']], guardaroba: ['sartoria', ['sartoria', 'prova']], piazza: ['bar', ['sala_bar']], casa: ['casa', [], [/^camera/, /stanza_fam/, /cameretta/, /stanza_ospiti|salotto|soggiorno/, /cucina/]], confine: ['bottega', ['bottega', 'retro']] }
    const SEDILE = /^(chair|chairCushion|chairDesk|rc_seat|stoolBar|bench|ia_sgabello|ia_poltrona|ia_divano|loungeSofa|ia_panca|ia_sedia)/, BANCO = /banco|tavolo|table|desk|scrivania|ciclostile|macchina|torchio|pv_ponte|cavalletto|leggio|bancone|tipograf|fx_machine|rc_screen|telaio/
    const hashN = s => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7)
    const fatti = new Set(), attese = [], daUnire = [], bordi = []
    // i pavimenti di Porto Vecchio (interni_arte.js li dipinge: cementine, cotto, graniglia, palladiana, parquet, linoleum…)
    let PAVI = null; const ALIAS = { cementine: 'piastrelle', esagonette: 'cotto', seminato: 'graniglia', palladiana: 'marmo', ceramica70: 'piastrelle_b', quadrotte: 'parquet', mosaico: 'piastrelle', moquette: 'moquette_r', moquette_b: 'moquette_b' }, MATP = new Map()
    const pavimento = nome => { if (!PAVI) { PAVI = new Map(); try { for (const q of window.InterniArte?.materiali?.() ?? []) if (q.gruppo === 'Pavimenti') PAVI.set(q.nome, q) } catch (e) { console.warn('[pavimenti]', e) } }
      const n0 = (nome ?? 'cemento').split('|')[0], k = PAVI.has(n0) ? n0 : ALIAS[n0] ?? (/moquette/.test(n0) ? 'moquette_r' : 'cemento'), q = PAVI.get(k) ?? PAVI.get('cemento'); if (!q) return null
      if (!MATP.has(k)) { const t = new THREE.CanvasTexture(q.c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.encoding = THREE.sRGBEncoding; t.anisotropy = 4; MATP.set(k, { mat: new THREE.MeshStandardMaterial({ map: t, roughness: 0.82 }), k: q.ppm / q.c.width }); LIBERABILI.add(t) } return MATP.get(k) }
    // tutti i mobili diventano poche geometrie, una per materiale: centinaia di stanze con migliaia di pezzi restano leggere
    // due tinte quasi uguali, due trame quasi uguali (le venature del legno di due sedie) diventano una: così si uniscono davvero
    const colQ = c => c ? [c.r, c.g, c.b].map(v => Math.round(v * 24)).join(',') : '', FIRME = new Map(), tela4 = document.createElement('canvas'); tela4.width = tela4.height = 4
    const firma = t => { if (!t) return ''; if (FIRME.has(t.uuid)) return FIRME.get(t.uuid); let f = t.uuid; const im = t.image
      if (im && (im.tagName === 'CANVAS' || im.width)) try { const g = tela4.getContext('2d', { willReadFrequently: true }); g.clearRect(0, 0, 4, 4); g.drawImage(im, 0, 0, 4, 4); const d = g.getImageData(0, 0, 4, 4).data; let q = ''; for (let i = 0; i < d.length; i += 4) q += (d[i] >> 5) + '' + (d[i + 1] >> 5) + (d[i + 2] >> 5) + (d[i + 3] >> 6); f = (im.width + 'x' + im.height) + ':' + q + ':' + t.repeat.x.toFixed(2) + ',' + t.repeat.y.toFixed(2) } catch (_) {}
      FIRME.set(t.uuid, f); return f }
    const unisci = radici => {
      const per = new Map(), via = []
      for (const r of radici) { r.updateWorldMatrix(true, true); r.traverse(o => { if (!o.isMesh || Array.isArray(o.material) || o.isSkinnedMesh || !o.geometry?.attributes?.position) return; const m = o.material
        const k = [m.type, colQ(m.color), firma(m.map), m.transparent ? m.opacity : 1, m.emissive?.getHexString() ?? '', m.emissiveIntensity ?? '', m.side, m.vertexColors ? 1 : 0, m.roughness ?? '', m.metalness ?? ''].join('|')
        if (!per.has(k)) per.set(k, { m, pezzi: [] }); per.get(k).pezzi.push([o.geometry, o.matrixWorld.clone()]); via.push(o) }) }
      for (const o of via) o.parent?.remove(o)
      const hsl = {}
      for (const { m, pezzi } of per.values()) {
        if (m.color && !m.map) { m.color.getHSL(hsl); if (hsl.s > 0.35) m.color.setHSL(hsl.h, 0.35 + (hsl.s - 0.35) * 0.3, hsl.l) } // i mobili pastello: il colore pieno resta alle persone e alle opere
        // unione con gli indici (i vertici condivisi restano condivisi) e direttamente in array tipizzati: molta meno memoria
        const conUv = !!m.map, conCol = !!m.vertexColors, pz = pezzi.map(([g0, mw]) => { const g1 = g0.clone(); g1.applyMatrix4(mw); if (!g1.attributes.normal) g1.computeVertexNormals(); return g1 })
        let nv = 0, ni = 0; for (const g1 of pz) { nv += g1.attributes.position.count; ni += g1.index ? g1.index.count : g1.attributes.position.count }
        const P = new Float32Array(nv * 3), N = new Float32Array(nv * 3), U = conUv ? new Float32Array(nv * 2) : null, C = conCol ? new Float32Array(nv * 3).fill(1) : null, I = new Uint32Array(ni)
        let ov = 0, oi = 0
        for (const g1 of pz) { const n = g1.attributes.position.count, pa = g1.attributes.position, na = g1.attributes.normal
          for (let i = 0; i < n; i++) { P[(ov + i) * 3] = pa.getX(i); P[(ov + i) * 3 + 1] = pa.getY(i); P[(ov + i) * 3 + 2] = pa.getZ(i); N[(ov + i) * 3] = na.getX(i); N[(ov + i) * 3 + 1] = na.getY(i); N[(ov + i) * 3 + 2] = na.getZ(i) }
          if (U && g1.attributes.uv) { const ua = g1.attributes.uv; for (let i = 0; i < n; i++) { U[(ov + i) * 2] = ua.getX(i); U[(ov + i) * 2 + 1] = ua.getY(i) } }
          if (C && g1.attributes.color?.itemSize >= 3) { const ca = g1.attributes.color; for (let i = 0; i < n; i++) { C[(ov + i) * 3] = ca.getX(i); C[(ov + i) * 3 + 1] = ca.getY(i); C[(ov + i) * 3 + 2] = ca.getZ(i) } }
          if (g1.index) { const ix = g1.index; for (let i = 0; i < ix.count; i++) I[oi + i] = ix.getX(i) + ov; oi += ix.count } else { for (let i = 0; i < n; i++) I[oi + i] = ov + i; oi += n }
          ov += n; g1.dispose() }
        const gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.BufferAttribute(P, 3)); gg.setAttribute('normal', new THREE.BufferAttribute(N, 3)); if (U) gg.setAttribute('uv', new THREE.BufferAttribute(U, 2)); if (C) gg.setAttribute('color', new THREE.BufferAttribute(C, 3)); gg.setIndex(new THREE.BufferAttribute(I, 1))
        if (m.map) LIBERABILI.add(m.map)
        gg.computeBoundingSphere(); gg.computeBoundingBox(); for (const a of [...Object.values(gg.attributes), gg.index]) a.onUpload(function () { this.array = null }) // caricati sulla scheda, i numeri non servono più qui
        const mesh = new THREE.Mesh(gg, m); mesh.castShadow = !m.transparent; mesh.receiveShadow = true; scena.add(mesh) } }
    CARTELLO.passo('arredo le stanze…'); await new Promise(r => setTimeout(r, 30))
    for (const [id, { l, L }] of LG) { if (SENZA.includes('arredi')) break
      if (!L || L.tipo === 'strada' || L.tipo === 'sala' || fatti.has(L)) continue; fatti.add(L)
      const g = new THREE.Group(); g.position.set(L.x, 0, L.z); g.rotation.y = L.ry ?? 0; scena.add(g)
      const posti = { sedie: [], banchi: [], liberi: [], L }; POSTI.set(l.id, posti)
      const loc = (x, z) => { const c = Math.cos(L.ry ?? 0), s = Math.sin(L.ry ?? 0); return [L.x + x * c + z * s, L.z - x * s + z * c] }
      const u = USI[l.tipo === 'piazza' && l.id === 'piazza' ? 'piazza' : l.tipo]
      if (u && PVI && window.Models?.furniture) {
        const SZ = stanzaDi(l), f = SZ?.f
        if (f) {
          const idx = SZ.idx, rs = SZ.rs
          if (rs.length) {
            const { x0, x1, y0, y1, cx, cy } = SZ, h = hashN(l.id)
            const sub = new THREE.Group(); sub.scale.setScalar(M); g.add(sub); daUnire.push(sub)
            // il pavimento vero di ogni stanza (quello che Porto Vecchio le ha dato), col bordo d'inchiostro: un'isola sul suolo
            { const pm = pavimento(SZ.fondo); if (pm) { const r = { x: x0, y: y0, w: x1 - x0, h: y1 - y0 }, gq = new THREE.PlaneGeometry(r.w, r.h), uv = gq.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * r.w * pm.k, uv.getY(i) * r.h * pm.k)
              const fm = new THREE.Mesh(gq, pm.mat); fm.rotation.x = -Math.PI / 2; fm.position.set(0, 0.012, 0); sub.add(fm) } } // sotto tutto il lotto, il pavimento di servizio: il lotto è pieno
            for (const r of rs) { const pm = pavimento(r.floor); if (!pm) continue; const gq = new THREE.PlaneGeometry(r.w, r.h), uv = gq.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * r.w * pm.k, uv.getY(i) * r.h * pm.k)
              const fm = new THREE.Mesh(gq, pm.mat); fm.rotation.x = -Math.PI / 2; fm.position.set(r.x + r.w / 2 - cx, 0.025, r.y + r.h / 2 - cy); sub.add(fm)
              const c4 = [[r.x, r.y], [r.x + r.w, r.y], [r.x + r.w, r.y + r.h], [r.x, r.y + r.h]].map(([a, b]) => loc((a - cx) * M, (b - cy) * M)); for (let i = 0; i < 4; i++) bordi.push(c4[i][0], 0.12, c4[i][1], c4[(i + 1) % 4][0], 0.12, c4[(i + 1) % 4][1]) }
            // le file infinite di poltrone (teatro, cinema) si riducono alle più vicine al palco o allo schermo
            const palco = f.furn.find(o => idx.includes(o.room) && /rc_screen|ia_palco/.test(o.id)), poltrone = f.furn.filter(o => idx.includes(o.room) && o.id === 'rc_seat')
            const tieni = new Set(palco && poltrone.length > 24 ? poltrone.sort((a, b) => Math.hypot(a.x - palco.x, a.y - palco.y) - Math.hypot(b.x - palco.x, b.y - palco.y)).slice(0, 24) : poltrone)
            for (const o of f.furn) { if (o.id === 'rc_seat' && !tieni.has(o)) continue
              if (!idx.includes(o.room) || o.decor || o.taken || /^st_(?!stufa)/.test(o.id)) continue
              if (LEGGERA && (o.onTop || (l.tipo === 'casa' && !/bed|letto|table|tavol|chair|sedia|tappeto|rug/i.test(o.id)))) continue // sul telefono: niente minuterie, le case col minimo
              const px = (o.x - cx) * M, pz = (o.y - cy) * M
              if (SEDILE.test(o.id)) { const [wx, wz] = loc(px, pz); posti.sedie.push({ x: wx, z: wz, yaw: (o.ry || 0) + (L.ry ?? 0), by: null }) }
              else if (BANCO.test(o.id) && !o.onTop && !(o.h > 0.3)) { const fx = Math.sin(o.ry || 0), fz = Math.cos(o.ry || 0), d = 0.9 * M, [wx, wz] = loc(px + fx * d, pz + fz * d); posti.banchi.push({ x: wx, z: wz, yaw: (o.ry || 0) + Math.PI + (L.ry ?? 0), by: null }) }
              attese.push(Models.furniture(o.id).then(m => { if (!m) return; m.position.set(o.x - cx, o.h || 0, o.y - cy); m.rotation.y = o.ry || 0; if (o.tilt) m.rotation.z = o.tilt; if (o.s) m.scale.multiplyScalar(o.s); sub.add(m) }).catch(() => {}))
            }
            const W0 = (x1 - x0) * M, H0 = (y1 - y0) * M
            for (let k = 0; k < 14; k++) { const r = ((h * (k + 3) * 2654435761) >>> 0) / 4294967296, r2 = ((h * (k + 7) * 40503) >>> 0) % 1000 / 1000, [wx, wz] = loc((r - 0.5) * W0 * 0.7, (r2 - 0.5) * H0 * 0.7); posti.liberi.push({ x: wx, z: wz, yaw: r * 6.28, by: null }) }
          }
        }
      }
      if (l.tipo === 'fontana') { vasca(g, 0, 0); for (const a of [0, 1.57, 3.14, 4.71]) { const [wx, wz] = loc(Math.sin(a) * 15, Math.cos(a) * 15); posti.liberi.push({ x: wx, z: wz, yaw: a + Math.PI, by: null }) } griglia(g, 50, 50) }
      if (l.tipo === 'giardino') { pergola(g, 0, -6); for (let k = 0; k < 8; k++) { const [wx, wz] = loc(-21 + (k % 4) * 14, 16 + Math.floor(k / 4) * 12); posti.liberi.push({ x: wx, z: wz, yaw: 0, by: null }) } griglia(g, 70, 70) }
      if (l.tipo === 'piazza' && l.id !== 'piazza' && window.Models?.furniture) { // la piazzetta: due panche che si guardano, una pianta
        for (const [x, z, ry] of [[-9, 0, Math.PI / 2], [9, 0, -Math.PI / 2]]) { attese.push(Models.furniture('bench').then(m => { if (!m) return; m.scale.setScalar(M); m.position.set(x, 0, z); m.rotation.y = ry; g.add(m); daUnire.push(m) }).catch(() => {})); const [wx, wz] = loc(x, z); posti.sedie.push({ x: wx, z: wz, yaw: ry + (L.ry ?? 0), by: null }) }
        attese.push(Models.furniture('pottedPlant').then(m => { if (!m) return; m.scale.setScalar(M * 1.4); m.position.set(0, 0, -10); g.add(m); daUnire.push(m) }).catch(() => {})); griglia(g, 40, 40) }
      if (!posti.liberi.length) for (let k = 0; k < 8; k++) { const a = k * 2.4, [wx, wz] = loc(Math.cos(a) * 12, Math.sin(a) * 12); posti.liberi.push({ x: wx, z: wz, yaw: a, by: null }) }
    }
    { const gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.Float32BufferAttribute(bordi, 3)); scena.add(new THREE.LineSegments(gg, new THREE.LineBasicMaterial({ color: 0x16121b }))) }
    await Promise.all(attese); try { unisci(daUnire) } catch (e) { console.warn('[arredi uniti]', e) }
  }
  if (VI) {
    // le cose lasciate: ognuna nel suo modo, grande quanto è stata ripetuta
    const hash = str => { let h = 2166136261; for (const ch of str) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); return () => ((h = Math.imul(h ^ (h >>> 13), 1274126177)) >>> 0) / 4294967296 }
    const tela = (t, w, h) => { // una piccola composizione: il gesto di chi l'ha fatta, coi suoi colori, sempre diversa
      const cv = document.createElement('canvas'); cv.width = 128; cv.height = 160; const g = cv.getContext('2d'), rr = hash(t.id)
      g.fillStyle = '#e8e2d6'; g.fillRect(0, 0, 128, 160); g.fillStyle = t.colore ?? '#e3361b'
      const modo = ({ stampa: 'retino', scritta: 'segno', opera: 'collage', macchia: 'macchia', festa: 'righe' })[t.tipo] ?? 'collage'
      if (modo === 'retino') { for (let y = 6; y < 160; y += 8) for (let x = 6; x < 128; x += 8) { const r0 = 3.4 * (0.5 + 0.5 * Math.sin(x * 0.05 + y * 0.03 + rr() * 6)); g.beginPath(); g.arc(x, y, r0, 0, 7); g.fill() } }
      else if (modo === 'segno') { g.lineWidth = 6; g.strokeStyle = t.colore; g.beginPath(); let x = 10, y = 30 + rr() * 30; g.moveTo(x, y); for (let k = 0; k < 9; k++) { x += 12; y += (rr() - 0.5) * 50; g.lineTo(x, Math.max(10, Math.min(150, y))) } g.stroke() }
      else if (modo === 'righe') { for (let k = 0; k < 8; k++) { g.fillStyle = k % 2 ? t.colore : '#1b1b1b'; g.fillRect(0, k * 20, 128, 10) } }
      else for (let k = 0; k < 3 + t.volte % 5; k++) { g.fillStyle = k % 2 ? t.colore : ['#1b1b1b', '#3b6fd8', '#e8c547'][k % 3]; g.globalAlpha = 0.85; g.fillRect(rr() * 90, rr() * 120, 20 + rr() * 60, 14 + rr() * 50) }
      g.globalAlpha = 1; g.fillStyle = '#1b1b1b'; g.font = '600 11px Inter, sans-serif'; g.fillText((t.nome ?? '').slice(0, 20), 6, 152)
      const tx = new THREE.CanvasTexture(cv); tx.encoding = THREE.sRGBEncoding; return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tx, side: THREE.DoubleSide })) }
    const albero = (P, alto, col) => { // un alberello che cresce con le cure: rami che si dividono
      const lin = [], rr = hash(P.x.toFixed(1)), ramo = (a, dir, len, d) => { const b = a.clone().addScaledVector(dir, len); lin.push(a.x, a.y, a.z, b.x, b.y, b.z); if (d <= 0) return; for (let k = 0; k < 2 + (rr() < 0.3 ? 1 : 0); k++) { const nd = dir.clone().add(new THREE.Vector3((rr() - 0.5) * 1.2, 0.3 + rr() * 0.4, (rr() - 0.5) * 1.2)).normalize(); ramo(b, nd, len * 0.7, d - 1) } }
      ramo(P.clone(), new THREE.Vector3(0, 1, 0), alto * 0.35, Math.min(5, 2 + Math.floor(alto / 6)))
      const gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.Float32BufferAttribute(lin, 3)); scena.add(new THREE.LineSegments(gg, new THREE.LineBasicMaterial({ color: col, transparent: true, opacity: 0.85 }))) }
    // di ogni luogo restano in vista le cose più riprese e le più recenti (le altre restano nella storia), disposte attorno
    const perLuogo = new Map(), oggiG = D.giorno ?? 0
    const vive = VI.tracce.filter(t => t.volte >= 2 || oggiG - t.ultimo < 6).sort((a, b) => b.volte - a.volte).filter(t => { const n = perLuogo.get(t.luogo + t.tipo) ?? 0; perLuogo.set(t.luogo + t.tipo, n + 1); return n < (['opera', 'stampa', 'scritta'].includes(t.tipo) ? 6 : 3) })
    const giro = new Map()
    for (const t of vive) {
      // ogni cosa lasciata sta nel lotto del suo luogo, attorno al centro (a spirale), mai in mezzo alla strada
      const Lt = LG.get(t.luogo)?.L; if (!Lt || Lt.tipo === 'strada') continue
      const n = giro.get(Lt) ?? 0; giro.set(Lt, n + 1); const an = n * 2.39996 + 0.7, R = Math.min(Lt.lx, Lt.lz) / 2 - 8, dd = Math.min(R, 14 + 5 * Math.sqrt(n))
      const x = Lt.x + Math.cos(an) * dd, z = Lt.z + Math.sin(an) * dd, y = 0, k = Math.min(1, Math.log(1 + t.volte) / Math.log(30))
      if (t.tipo === 'pianta') albero(new THREE.Vector3(x, y, z), 4 + 16 * k, t.nome ? 0x9fd3a7 : 0x6fa37a)
      else if (t.tipo === 'macchia' || t.tipo === 'scavo') { const m = new THREE.Mesh(new THREE.CircleGeometry(2 + 7 * k, 24), new THREE.MeshBasicMaterial({ color: t.tipo === 'scavo' ? 0x3a3128 : t.colore, transparent: true, opacity: 0.55, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.set(x, y + 0.2, z); scena.add(m) }
      else if (t.tipo === 'incontro') { const m = new THREE.Mesh(new THREE.RingGeometry(2 + 6 * k, 2.6 + 6 * k, 32), new THREE.MeshBasicMaterial({ color: 0xe8e2d6, transparent: true, opacity: 0.25, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.set(x, y + 0.25, z); scena.add(m)
        const b = new THREE.Mesh(new THREE.BoxGeometry(4, 0.6, 1.2), new THREE.MeshStandardMaterial({ color: 0x8a7258 })); b.position.set(x, y + 0.9, z); scena.add(b) }
      else if (['opera', 'stampa', 'scritta', 'festa'].includes(t.tipo)) { // in piedi, appoggiate o appese: ognuna come l'ha voluta chi l'ha fatta
        const rr = hash(t.id), w = 2.5 + 3.5 * k, m = tela(t, w, w * 1.25); m.position.set(x, y + w * 0.62 + (t.tipo === 'festa' ? 8 : 0), z); m.rotation.y = rr() * Math.PI * 2; m.rotation.z = (rr() - 0.5) * 0.25
        if (t.tipo === 'opera' && rr() < 0.3) { m.rotation.x = -Math.PI / 2 + 0.2; m.position.y = y + 0.4 } // a terra, come un tappeto
        scena.add(m); m.userData = { tipo: 'traccia', t }; cliccabili.push(m) }
      else { const m = new THREE.Mesh(new THREE.SphereGeometry(0.6 + 1.2 * k, 10, 8), new THREE.MeshBasicMaterial({ color: t.colore ?? 0xe8e2d6 })); m.position.set(x, y + 3 + 2 * k, z); scena.add(m) }
    }
  }
  // l'orologio della città: un giorno intero ogni ora, perché ogni cosa abbia il suo tempo; ognuno va dove la
  // sua giornata lo porta a quell'ora, a piedi, per le strade, e quando arriva si siede, lavora, legge, poi si rialza e va
  const OR = { el: document.createElement('div'), giorno: 3600 }
  OR.el.style.cssText = 'position:fixed;top:18px;right:18px;font:12px/1.4 JetBrains Mono,monospace;color:#e8e2d6;opacity:.75;z-index:5;letter-spacing:.08em'; document.body.appendChild(OR.el)
  const oraFissa = +new URLSearchParams(location.search).get('ora') || null
  const oraInizio = +new URLSearchParams(location.search).get('da') || 10, t0Citta = performance.now()
  const oraCitta = () => oraFissa ?? (oraInizio + ((performance.now() - t0Citta) / 1000) / OR.giorno * 24) % 24 // si arriva sempre di mattina, alle dieci
  // che cosa fa il corpo: dalla frase della giornata alla posa di Porto Vecchio
  const POSA = fa => /dorme/.test(fa) ? 'dorme' : /mangia|pranza|cena|colazione|beve|caff/.test(fa) ? 'tavola' : /legge|studia|scrive|annota|ascolta|consulta/.test(fa) ? 'legge'
    : /dipinge|disegna|graffit/.test(fa) ? 'disegna' : /scava|cura|coltiva|semina|innaffia|orto|pianta/.test(fa) ? 'zappa' : /guarda|osserva|cielo|telescop/.test(fa) ? 'osserva'
    : /passeggia|cammina|segue|gira/.test(fa) ? 'gira' : /^sta |parla|discute|chiacchier|aspetta|assemblea|ascolta/.test(fa) ? 'parla' : 'lavora'
  const caso2 = s => { let h = 2166136261; for (const ch of s) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); return () => ((h = Math.imul(h ^ (h >>> 13), 1274126177)) >>> 0) / 4294967296 }
  // il posto dove mettersi in un luogo per fare una cosa: una sedia libera, un banco, un punto libero
  const prendiPosto = (p, luogo, posa) => {
    const P = POSTI.get(luogo); if (!P) { const v = LUOGHI[luogo]; return v ? { x: v.x + (p.rr() - 0.5) * 16, z: v.z + (p.rr() - 0.5) * 16, yaw: p.rr() * 6.28, tipo: 'libero' } : null }
    const vuole = posa === 'tavola' || posa === 'legge' ? ['sedie', 'liberi'] : posa === 'parla' ? (p.rr() < 0.6 ? ['sedie', 'liberi'] : ['liberi', 'sedie']) : posa === 'lavora' ? ['banchi', 'sedie', 'liberi'] : ['liberi', 'sedie']
    for (const k of vuole) { const liberi = P[k].filter(q => !q.by); if (!liberi.length) continue; const q = liberi[Math.floor(p.rr() * liberi.length)]; if (k !== 'liberi') q.by = p.a.id; return Object.assign({ q, tipo: k }, { x: q.x + (k === 'liberi' ? (p.rr() - 0.5) * 6 : 0), z: q.z + (k === 'liberi' ? (p.rr() - 0.5) * 6 : 0), yaw: q.yaw }) }
    return { x: P.L.x + (p.rr() - 0.5) * 20, z: P.L.z + (p.rr() - 0.5) * 20, yaw: p.rr() * 6.28, tipo: 'libero' } }
  const lascia = p => { if (p.posto?.q && p.posto.q.by === p.a.id) p.posto.q.by = null; p.posto = null }
  // la strada da dove si è al luogo: fuori dalla porta, per le vie, dentro dall'altra porta, fino al posto
  const strada = (p, luogo, posto) => {
    const A = URB.lotti.get(p.dove), B = URB.lotti.get(luogo), pts = []
    if (A?.porta && B?.porta) pts.push(...URB.percorso(A, B).map((q, i, v) => i > 0 && i < v.length - 1 ? [q[0] + p.corsia, q[1] + p.corsia] : q))
    else if (B?.porta) { const n = URB.nodoVicino(p.g.position.x, p.g.position.z); if (n != null) pts.push(URB.nodoXZ(n)); pts.push(B.porta.p) }
    pts.push([posto.x, posto.z]); return pts }
  // a spasso: da un angolo all'altro della rete lì vicino
  const spasso = p => { const ang = [...URB.inRete].filter(n => { const [x, z] = URB.nodoXZ(n); return Math.hypot(x - p.g.position.x, z - p.g.position.z) < 320 }); const n = ang[Math.floor(p.rr() * ang.length)], n0 = URB.nodoVicino(p.g.position.x, p.g.position.z); return n == null ? null : (n0 != null && URB.traNodi ? URB.traNodi(n0, n) : [URB.nodoXZ(n)]) }
  try {
    await Promise.all(['Casual', 'Casual_2', 'Casual_Hoodie', 'Formal', 'Worker'].map(f => Models.loadChar(f)))
    CARTELLO.passo('arrivano gli abitanti…')
    for (const a of D.abitanti) { if (SENZA.includes('figure')) break
      const Dp = Personaggi.descrittore({ fem: !!a.fem }, null, { id: a.id }, a.vesti?.length ? a.vesti : undefined)
      const g = Personaggi.figura(Dp, null); if (!g) continue
      g.scale.setScalar(4.5); g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true } }); scena.add(g)
      const ore = VI?.ab?.[a.id]?.oggi ?? [], rr = caso2(a.id)
      const presa = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.4, 2.6, 8), new THREE.MeshBasicMaterial({ visible: false })); presa.position.y = 0.9; g.add(presa); presa.userData = { tipo: 'abitante', a }; cliccabili.push(presa)
      // ognuno ha il suo passo (2,6–3,1 m/s: più svelto del vero, perché la giornata è corta) e la sua corsia sulla strada e il suo ritardo sull'ora
      const p = { fr: gente.length, g, a, ore, rr, vel: (2.6 + rr() * 0.5) * 4.5, ritardo: rr() * 0.2, corsia: (rr() - 0.5) * 5, via: null, k: 0, dove: null, meta: null, posto: null, posa: null, attesa: 0 }
      const o = p.ore[Math.floor(oraCitta() - p.ritardo + 24) % 24]
      const luogo = o?.luogo && (POSTI.has(o.luogo) || LUOGHI[o.luogo]) ? o.luogo : 'piazza', posa = POSA(o?.fa ?? 'sta')
      p.posto = prendiPosto(p, luogo, posa) ?? { x: PZ.x, z: PZ.z, yaw: 0 }; p.dove = luogo; p.meta = luogo; p.posa = posa
      g.position.set(p.posto.x, 0, p.posto.z); g.rotation.y = p.posto.yaw
      gente.push(p)
    }
  } catch (e) { console.warn('figure di Porto Vecchio non caricate:', e) }
  // ogni fotogramma: chi deve andare altrove si alza e parte; chi cammina segue la sua strada; chi è arrivato fa la sua cosa
  const muoviGente = (h, dt) => {
    for (const p of gente) {
      const o = p.ore[Math.floor(h - p.ritardo + 24) % 24], fa = o?.fa ?? 'sta', posa = POSA(fa)
      let luogo = o?.luogo && (POSTI.has(o.luogo) || LUOGHI[o.luogo] || URB.lotti.has(o.luogo)) ? o.luogo : p.meta
      if (posa === 'gira' && !p.via && (p.attesa -= dt) <= 0) { const v = spasso(p); if (v) { lascia(p); p.via = v; p.k = 0; p.dove = null; p.meta = 'giro'; p.attesa = 6 + p.rr() * 10 } }
      else if (posa !== 'gira' && luogo !== p.meta) { lascia(p); p.posto = prendiPosto(p, luogo, posa); if (p.posto) { p.via = strada(p, luogo, p.posto); p.k = 0; p.meta = luogo; p.dove = null } }
      else if (posa !== p.posa && !p.via && p.dove === luogo) { lascia(p); p.posto = prendiPosto(p, luogo, posa); if (p.posto) { p.via = [[p.posto.x, p.posto.z]]; p.k = 0 } } // nello stesso luogo, un'altra cosa: si sposta di posto
      p.posa = posa
      let speed = 0, anim = null
      if (p.via && !p.via[p.k]) { p.via = p.via.filter(Boolean); if (!p.via.length || p.k >= p.via.length) { p.via = null; if (p.meta !== 'giro') p.dove = p.meta } }
      if (p.via) {
        const [tx, tz] = p.via[p.k], dx = tx - p.g.position.x, dz = tz - p.g.position.z, d = Math.hypot(dx, dz), passo = p.vel * dt
        if (d <= passo + 0.05) { p.g.position.x = tx; p.g.position.z = tz; if (++p.k >= p.via.length) { p.via = null; if (p.meta !== 'giro') p.dove = p.meta } }
        else { p.g.position.x += dx / d * passo; p.g.position.z += dz / d * passo; const ry = Math.atan2(dx, dz); let dr = ry - p.g.rotation.y; dr = Math.atan2(Math.sin(dr), Math.cos(dr)); p.g.rotation.y += dr * Math.min(1, dt * 8) }
        speed = p.vel / 4.5
      } else if (p.posto) {
        let dr = p.posto.yaw - p.g.rotation.y; dr = Math.atan2(Math.sin(dr), Math.cos(dr)); p.g.rotation.y += dr * Math.min(1, dt * 4)
        const seduto = p.posto.tipo === 'sedie', parla = (o?.con?.length ?? 0) > 0 || performance.now() - (p.parlaOra ?? -1e9) < 600
        anim = posa === 'tavola' ? (seduto ? { act: 'tavola' } : { upper: 'beve', talk: parla }) : posa === 'legge' ? (seduto ? { act: 'siede', upper: 'legge' } : { upper: 'legge' })
          : posa === 'parla' ? (seduto ? { act: 'siede', upper: 'parla', talk: true } : { upper: parla ? 'discute' : 'parla', talk: true }) : posa === 'lavora' ? (seduto ? { act: 'tavola' } : { act: 'lavora' })
          : posa === 'disegna' ? { act: 'disegna' } : posa === 'zappa' ? { act: 'zappa' } : posa === 'osserva' ? { act: 'osserva' } : null
      }
      p.g.visible = !(posa === 'dorme' && !p.via && p.dove === p.meta) // chi dorme è in casa
      // con 200 persone: da lontano le pose si aggiornano a turno (una figura su tre per fotogramma), da vicino tutte
      const turno = O.dist > 500 ? 3 : O.dist > 280 ? 2 : 1; p.acc = (p.acc ?? 0) + dt
      if (p.g.visible && (++p.fr) % turno === 0) { try { Models.animPerson(p.g, { speed, anim }, p.acc) } catch (_) { /* resta ferma */ } p.acc = 0 }
    }
  }

  // le voci: le conversazioni vere della giornata (vita.conversazioni), recitate all'ora in cui sono avvenute, nel posto dove
  // sono avvenute. Chi parla ha un fumetto sopra la testa; gli altri del gruppo si girano verso di lui. Un pannello «voci»
  // tiene il filo di tutto quello che si è detto oggi, ora per ora.
  const CONV = (() => { const l = D.vita?.conversazioni ?? []; const g = Math.max(-1, ...l.map(c => c.g)); return l.filter(c => c.g === g) })()
  const perId = new Map(gente.map(p => [p.a.id, p])), nomeV = id => { const a = perId.get(id)?.a ?? D.abitanti.find(x => x.id === id); return a ? String(a.nome).replace(/^(il|la|lo|l')\s*/i, '') : id.replace(/^c\d+-/, '') }
  const FUM = [], strFum = document.createElement('div'); strFum.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:4'; document.body.appendChild(strFum)
  const stFum = document.createElement('style'); stFum.textContent = `.fum{position:absolute;max-width:230px;padding:7px 10px 8px;background:#f3ecdf;color:#1d1a16;font:12.5px/1.32 'Iowan Old Style',Georgia,serif;border-radius:3px;box-shadow:2px 3px 0 rgba(0,0,0,.35);transform:translate(-50%,-100%);transition:opacity .35s}
.fum b{display:block;font:500 9.5px 'JetBrains Mono',monospace;letter-spacing:.12em;text-transform:uppercase;opacity:.55;margin-bottom:2px}
.fum s{display:block;text-decoration:none;font:9px/1.3 'JetBrains Mono',monospace;opacity:.5;margin-top:4px}.fum u{display:block;text-decoration:none;font:9.5px 'JetBrains Mono',monospace;color:#8a5a00;margin-top:3px}.fum:after{content:'';position:absolute;left:50%;bottom:-7px;margin-left:-6px;border:7px solid transparent;border-top-color:#f3ecdf;border-bottom:0}
.fum.contro,.fum.contesta,.fum.insiste{background:#f1d9cc}.fum.aggiunge,.fum.concede{background:#dfe8d8}.fum.chiede,.fum.ammette{background:#dde3ec}
#voci{position:fixed;right:18px;top:52px;bottom:18px;width:330px;overflow:auto;background:rgba(14,13,12,.86);color:#e8e2d6;font:12.5px/1.45 Georgia,serif;padding:14px 16px;z-index:6;display:none;border:1px solid #3a352e}
#voci h3{font:500 10px 'JetBrains Mono',monospace;letter-spacing:.2em;text-transform:uppercase;opacity:.6;margin:16px 0 6px}#voci .c{margin:0 0 12px;padding-left:10px;border-left:2px solid #5a5248}#voci .c.ora{border-color:#e9c46a}
#voci .t{opacity:.6;font:10px 'JetBrains Mono',monospace;margin-bottom:3px}#voci .e{opacity:.6;font-style:italic;margin-top:3px}#voci .p{font:9.5px/1.3 'JetBrains Mono',monospace;opacity:.45;margin:1px 0 4px 10px}#voci .k{color:#e9c46a;font:10px 'JetBrains Mono',monospace;margin:1px 0 4px 10px}#voci i{font-style:normal;opacity:.55;font:10px 'JetBrains Mono',monospace;text-transform:uppercase;letter-spacing:.06em}`
  document.head.appendChild(stFum)
  const VOCI = document.createElement('div'); VOCI.id = 'voci'; document.body.appendChild(VOCI)
  if (CONV.length) { const b = document.createElement('button'); b.textContent = `voci · ${CONV.length}`; b.style.cssText = 'position:fixed;top:14px;right:120px;z-index:7;background:#1d1a16;color:#e8e2d6;border:1px solid #5a5248;font:11px JetBrains Mono,monospace;letter-spacing:.1em;padding:5px 10px;cursor:pointer'; b.onclick = () => { VOCI.style.display = VOCI.style.display === 'block' ? 'none' : 'block'; disegnaVoci(Math.floor(oraCitta())) }; document.body.appendChild(b) }
  const LUOGO_NOME = id => D.vita?.luoghi?.find(l => l.id === id)?.nome ?? (id.startsWith('strada') ? 'per strada' : id)
  let vociOra = -1
  const disegnaVoci = h => { if (VOCI.style.display !== 'block') return; vociOra = h
    VOCI.innerHTML = `<div style="font:500 10px JetBrains Mono,monospace;letter-spacing:.2em;text-transform:uppercase;opacity:.6">cosa si dicono · giorno ${D.giorno}</div>` + CONV.slice().sort((a, b) => a.h - b.h).map(c => `<div class="c${c.h === h ? ' ora' : ''}"><div class="t">${String(c.h).padStart(2, '0')}:00 · ${esc(LUOGO_NOME(c.luogo))} · ${esc(c.tema)}</div>${c.turni.map(t => `<div><b>${esc(nomeV(t.chi))}</b> <i>${esc(t.atto)}</i> ${esc(t.testo)}${t.pensa ? `<div class="p">⟜ ${esc(t.pensa)}</div>` : ''}${t.cambia ? `<div class="k">↻ ${esc(t.cambia)}</div>` : ''}</div>`).join('')}<div class="e">→ ${esc(c.esito)}</div></div>`).join('')
    VOCI.querySelector('.ora')?.scrollIntoView({ block: 'center' }) }
  // dentro l'ora, i turni si susseguono; ogni battuta resta quanto serve a leggerla (2,2 s + 55 ms a lettera)
  const durata = t => 2.2 + t.testo.length * 0.055
  const vfum = new THREE.Vector3()
  const voci = h => {
    const ore = Math.floor(h), now = performance.now() / 1000, attivi = new Set()
    if (ore !== vociOra && VOCI.style.display === 'block') disegnaVoci(ore)
    for (const c of CONV) { if (c.h !== ore) continue
      // per tutta la sua ora la conversazione gira: le battute una dopo l'altra, poi una pausa, poi daccapo (ognuna con la sua fase)
      const giro = c.turni.reduce((a, t) => a + durata(t) + 0.4, 0) + 5, x = (now + caso2(c.luogo + c.h + c.chi[0])() * giro) % giro; let t0 = 0
      for (const [i, t] of c.turni.entries()) { const d = durata(t); if (x >= t0 && x < t0 + d) attivi.add(c.luogo + c.h + ':' + i + '|' + JSON.stringify([c.chi, t])); t0 += d + 0.4 } }
    // i fumetti: si riusano gli elementi
    let k = 0; const posti = []
    for (const key of attivi) { const [c, t] = JSON.parse(key.slice(key.indexOf('|') + 1)), p = perId.get(t.chi); if (!p || !p.g.visible) continue
      vfum.copy(p.g.position); vfum.y += 11; vfum.project(cam)
      if (Math.abs(vfum.x) > 1.05 || Math.abs(vfum.y) > 1.05 || O.dist > 900) continue
      const el = FUM[k] ?? (FUM[k] = Object.assign(document.createElement('div'), { className: 'fum' })); if (!el.parentNode) strFum.appendChild(el); k++
      el.className = 'fum ' + t.atto; const html = `<b>${esc(nomeV(t.chi))}${t.a ? ' → ' + esc(nomeV(t.a)) : ''}</b>${esc(t.testo)}${t.pensa && O.dist < 450 ? `<s>⟜ ${esc(t.pensa)}</s>` : ''}${t.cambia ? `<u>↻ ${esc(t.cambia)}</u>` : ''}`; if (el.__h !== html) { el.innerHTML = html; el.__h = html }
      let fx = (vfum.x * 0.5 + 0.5) * innerWidth, fy = (-vfum.y * 0.5 + 0.5) * innerHeight
      // due fumetti nello stesso punto: quello nuovo sale sopra l'altro
      for (const q of posti) if (Math.abs(q[0] - fx) < 240 && Math.abs(q[1] - fy) < q[2] + 8) fy = q[1] - q[2] - 12
      posti.push([fx, fy, el.offsetHeight || 60])
      el.style.left = fx + 'px'; el.style.top = fy + 'px'; el.style.opacity = O.dist > 600 ? '0.55' : '1'
      el.style.fontSize = O.dist > 450 ? '11px' : '12.5px'
      // chi ascolta si gira verso chi parla
      for (const id of c) { const q = perId.get(id); if (!q || q === p || q.via) continue; const ry = Math.atan2(p.g.position.x - q.g.position.x, p.g.position.z - q.g.position.z); if (q.posto && Math.hypot(p.g.position.x - q.g.position.x, p.g.position.z - q.g.position.z) < 40) q.posto.yaw = ry }
      p.parlaOra = performance.now() }
    for (let j = k; j < FUM.length; j++) FUM[j].remove()
  }
  window.__voci = () => CONV

  // ── indice e schede ──────────────────────────────────────────────────────────────────────────────────────
  const ind = document.getElementById('indice'), sc = document.getElementById('scheda')
  const recs = sale.slice().sort((a, b) => (b.q?.n ?? 0) - (a.q?.n ?? 0))
  ind.innerHTML = `<h3>la città</h3><button data-k="piazza">${esc(D.nome ?? 'La città senza nome')}<small>la piazza · ${D.abitanti.length} abitanti</small></button><button data-k="cantiere">Come è cresciuta<small>${costr.length} cose fatte dagli abitanti · ${(K.coltivato ?? []).length} campi coltivati</small></button>
  <h3>le sale</h3>${recs.map(r => `<button data-c="${esc(r.c.id)}">${esc(r.c.nome)}<small>${r.q?.n ?? 0} tavole · ${esc(r.sala?.disposizione ?? '')}${r.c.stato === 'rovina' ? ' · abbandonata' : ''}</small></button>`).join('')}
  ${D.osservatorio ? `<h3>l'osservatorio</h3><button data-k="oss">La biblioteca degli universi<small>${D.osservatorio.campioni} mondi misurati</small></button>` : ''}`
  ind.onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.c) vaiA(sale.find(s => s.c.id === b.dataset.c)); else if (b.dataset.k === 'piazza') { vola(PZ.clone(), 240, 0.615); scheda(schedaPiazza()) } else if (b.dataset.k === 'cantiere') { vola(new THREE.Vector3(0, 0, 0), Math.max(LX, LZ) * 1.1, 0.615); scheda(schedaCantiere()) } else if (b.dataset.k === 'oss') scheda(schedaOss()) }
  // sfogliare una pila: l'immagine grande (o il titolo), avanti e indietro tra le tavole analoghe
  function sfoglia(Q, i) { const n = Q.pila.length, p = Q.pila[(i + n) % n], k = (i + n) % n, tema = Q.G.P ? `«${esc(Q.G.P.w)}»` : `la sala «${esc(D.quartieri.find(q => q.id === Q.G.q)?.nome ?? '')}»`
    const im = p.img ? `img/${p.id}.jpg` : p.mini ? `mini/${p.id}.jpg` : null
    scheda(`${im ? `<img src="${im}" alt="" style="width:100%">` : `<div style="background:#f2ece0;color:#16121b;padding:40px 24px;font:600 20px/1.3 Inter,sans-serif">${esc(p.t || 'senza titolo')}</div>`}<div class="meta">${k + 1} di ${n} tavole su ${tema} · giorno ${p.g}</div><h2>${esc(p.t ?? '')}</h2>${D.tavole?.[p.id]?.testo ? `<p>${esc(D.tavole[p.id].testo)}…</p>` : ''}${n > 1 ? `<div style="display:flex;gap:8px;margin-top:12px"><button class="pila-prec" style="flex:1;padding:8px;background:none;border:1px solid rgba(232,226,214,.4);color:inherit;cursor:pointer">‹ precedente</button><button class="pila-succ" style="flex:1;padding:8px;background:none;border:1px solid rgba(232,226,214,.4);color:inherit;cursor:pointer">successiva ›</button></div>` : ''}`)
    sc.querySelector('.pila-prec')?.addEventListener('click', () => sfoglia(Q, k - 1)); sc.querySelector('.pila-succ')?.addEventListener('click', () => sfoglia(Q, k + 1)) }
  window.__sfoglia = (n, i) => sfoglia(window.__scena.children.filter(o => o.userData?.tipo === 'pila')[n].userData.Q, i)
  function scheda(html) { sc.innerHTML = `<button class="chiudi" aria-label="chiudi">×</button>${html}`; sc.style.display = 'block'; sc.querySelector('.chiudi').onclick = () => { sc.style.display = 'none' } }
  function schedaParola(P) {
    const aree = [...P.dist].map((v, k) => [QS[k], v / P.tot]).filter(x => x[1] > 0.04).sort((a, b) => b[1] - a[1])
    const r = radiceP(P.w), tav = D.punti.filter(p => (p.t ?? '').toLowerCase().includes(r)).sort((a, b) => b.i - a.i).slice(0, 8)
    const note = D.annotazioni.filter(n => n.testo.toLowerCase().includes(r)).slice(0, 4)
    return `<div class="meta">parola · ${P.tot} tavole la nominano</div><h2>${esc(P.w)}</h2>${P.vicini?.length ? `<p>Vicini nello spazio (i più simili): ${P.vicini.map(w => `«${esc(w)}»`).join(', ')}.${P.chi ? ` L'ultimo a ritoccare la disposizione: ${esc(nomeDi(P.chi))}.` : ''}</p>` : ''}<p>${aree.length > 1 ? `Sta tra ${aree.slice(0, 3).map(([q, s]) => `«${esc(q.nome)}» (${Math.round(s * 100)}%)`).join(', ')}: per questo è ${P.generale > 0.5 ? 'alta, sopra più aree' : 'sul loro confine'}.` : `È di «${esc(aree[0]?.[0]?.nome ?? '')}».`}</p>${note.length ? `<div class="meta" style="margin-top:14px">cosa ne dicono</div>${note.map(n => `<div class="riga"><b>${esc(nomeDi(n.chi))}</b> ${esc(n.testo)}</div>`).join('')}` : ''}<div class="meta" style="margin-top:14px">le tavole</div>${tav.map(p => `<div class="riga"><a href="giorni/${p.g}.html#${p.id}">${esc(p.t || 'tavola')}</a> <span style="opacity:.5">giorno ${p.g}</span></div>`).join('')}`
  }
  function schedaTavola(p, extra = '') { const note = D.annotazioni.filter(a => a.tavola === p.id); return `<img src="img/${p.id}.jpg" alt=""><div class="meta">giorno ${p.g} · interesse ${Math.round((p.i ?? 0) * 100)}%</div><h2>${esc(p.t)}</h2>${D.tavole?.[p.id]?.testo ? `<p>${esc(D.tavole[p.id].testo)}…</p>` : ''}${extra}${note.length ? `<div class="meta" style="margin-top:16px">le note degli abitanti</div>${note.map(n => `<div class="riga"><b>${esc(nomeDi(n.chi))}</b> ${esc(n.testo)}</div>`).join('')}` : ''}<p><a href="giorni/${p.g}.html#${p.id}">la giornata in cui è nata →</a></p>` }
  function schedaSala(r) { const nomeCur = r.sala?.curatore ? nomeDi(r.sala.curatore) : null; const vie = strade.filter(s => s.c.a === r.c.id || s.c.b === r.c.id).map(s => K.nomiVie?.[s.c.id]).filter(Boolean); return `<div class="meta">sala · ${r.q?.n ?? 0} tavole</div><h2>${esc(r.c.nome)}</h2>${r.q ? `<p>Le tavole che parlano di ${esc((r.q.concetti ?? []).join(', '))}.</p>` : ''}${nomeCur ? `<p>La cura ${esc(nomeCur)}: ${esc(r.sala.perche || r.sala.disposizione)}.</p>` : ''}${vie.length ? `<p style="opacity:.7">Ci passano ${vie.map(esc).join(', ')}.</p>` : ''}<div class="meta" style="margin-top:14px">la sua storia</div>${(r.c.storia ?? []).map(h => `<div class="riga">giorno ${h.giorno} · ${esc(nomeDi(h.chi))} ${esc(h.cosa)}</div>`).join('')}<div class="meta" style="margin-top:14px">in sala</div>${(perQ.get(r.c.q) ?? []).sort((a, b) => b.i - a.i).slice(0, 12).map(p => `<div class="riga"><a href="giorni/${p.g}.html#${p.id}">${esc(p.t || 'tavola')}</a> <span style="opacity:.5">giorno ${p.g}</span></div>`).join('')}` }
  function schedaCantiere() { return `<div class="meta">come è cresciuta</div><h2>Nessuno ha il disegno intero</h2><p>Le colline sono dove le tavole si accumulano. Il giardino avanza ogni giorno verso le zone più fitte, come una muffa. Le strade nascono tra le sale più legate. Tutto quello che vedi l'hanno fatto gli abitanti, un pezzo alla volta.</p>${costr.slice().reverse().slice(0, 40).map(c => `<div class="riga"><b>${esc(c.tipo === 'capsula' ? 'sala' : c.tipo)}</b> ${esc(c.nome ?? K.nomiVie?.[c.id] ?? '')} <span style="opacity:.55">${esc((c.storia ?? []).map(h => `g.${h.giorno} ${nomeDi(h.chi)} ${h.cosa}`).join(' · '))}</span></div>`).join('')}` }
  function schedaPiazza() { const G = D.giornate[0]; let h = `<div class="meta">la piazza · giornata ${G?.cittaGiorno ?? ''}</div><h2>${esc(D.nome ?? 'La città senza nome')}</h2><p>Al centro la tavola più amata, stesa a terra e sollevata in rilievo dalla sua stessa luce. Qui si discute, si vota, si decide.</p>`; { const cariche = new Map(); for (const a of D.abitanti) { const k = a.carica || a.tipo; if (!cariche.has(k)) cariche.set(k, []); cariche.get(k).push(a.nome) } h += `<div class="meta">chi abita la città · ${D.abitanti.length}</div>${[...cariche].map(([k, l]) => `<div class="riga"><b>${esc(k)}</b> ${l.map(esc).join(', ')}</div>`).join('')}` } if (D.decisioni.length) h += `<div class="meta">decisioni</div>${D.decisioni.slice(0, 6).map(d => `<div class="riga">${esc(d.cosa)} <span style="opacity:.5">${esc(d.stato)}${d.esito ? ` · ${esc(d.esito)}` : ''}</span></div>`).join('')}`; if (D.cantieri.length) h += `<div class="meta" style="margin-top:14px">cantieri</div>${D.cantieri.map(c => `<div class="riga">${esc(c.cosa)}<br><span style="opacity:.55">${c.passi.map(p => `${esc(p.testo)} (${esc(p.dove)}, ${esc(p.stato)})`).join(' · ')}</span></div>`).join('')}`; if (D.officina.length) h += `<div class="meta" style="margin-top:14px">l'officina</div>${D.officina.map(o => `<div class="riga">${esc(o.nome)} <span style="opacity:.5">di ${esc(o.autore)}</span><br><span class="mono" style="font-size:11px;opacity:.6">${esc(o.testo)}</span></div>`).join('')}`; return h }
  function schedaOss() { const Os = D.osservatorio; if (!Os) return ''; return `<div class="meta">l'osservatorio · ${Os.campioni} mondi misurati</div><h2>La biblioteca degli universi</h2><p>La chimica, l'astronoma, l'astrofisico e la filosofa della scienza sfogliano il simulatore di universi: misurano mondi, mettono alla prova ipotesi, portano in piazza le scoperte. Ai margini, il nome di ogni mondo che somiglia al nostro.</p><div class="meta" style="margin-top:14px">scoperte</div>${Os.scoperte.map(s => `<div class="riga"><b>mondo ${s.n}</b> <span style="opacity:.55">(${esc(nomeDi(s.chi))})</span><br>${esc(s.testo)}</div>`).join('')}${Os.ipotesi.length ? `<div class="meta" style="margin-top:14px">ipotesi messe alla prova</div>${Os.ipotesi.map(h => `<div class="riga">${h.stato === 'regge' ? 'regge' : 'cade'} · ${esc(h.testo)} <span style="opacity:.5">fiducia ${Math.round(h.fiducia * 100)}%</span></div>`).join('')}` : ''}` }
  function schedaVerbale() { const G = D.giornate[0]; if (!G) return '<p>La città è appena nata.</p>'; let h = `<div class="meta">il verbale · giornata ${G.cittaGiorno}</div><h2>Cosa si sono detti oggi</h2>`, fase = ''; for (const b of G.verbale) { if (b.fase !== fase) { fase = b.fase; h += `<div class="meta" style="margin-top:14px">${esc(fase)}</div>` } h += `<div class="riga"><b>${esc(nomeDi(b.chi))}</b> ${esc(b.testo)}</div>` }; return h }
  function schedaAbitante0(a) { return `<div class="meta">${esc(a.carica)}</div><h2>${esc(a.nome)}</h2><p>${a.n ? `${a.n} tavole nel suo insieme.` : 'Abita la piazza.'}</p>${a.vesti?.length ? `<div class="meta">addosso</div><p>${a.vesti.map(v => esc(v.id.replace(/_/g, ' '))).join(', ')}</p>` : ''}` }
  function schedaAbitante(a) {
    const v = D.vita?.ab?.[a.id]; if (!v) return schedaAbitante0(a)
    const barra = (k, x) => `<div style="display:flex;gap:8px;align-items:center;font-size:12px"><span style="width:86px;opacity:.7">${k}</span><div style="flex:1;height:4px;background:rgba(232,226,214,.12)"><div style="height:4px;width:${Math.round(x * 100)}%;background:${x > 0.8 ? '#e3361b' : '#e8e2d6'}"></div></div></div>`
    const h = Math.floor(oraCitta()), ora = v.oggi?.[h]
    return schedaAbitante0(a) + `<div class="meta" style="margin-top:14px">adesso, ore ${h}</div><p>${esc(ora ? ora.fa : '')}${ora?.con?.length ? `, con ${ora.con.map(nomeDi).map(esc).join(', ')}` : ''}.</p>`
      + (v.pensiero ? `<p style="opacity:.8"><i>${esc(v.pensiero)}</i></p>` : '')
      + `<div class="meta">i bisogni</div>${Object.entries(v.bisogni).map(([k, x]) => barra(k, x)).join('')}`
      + (v.saperi ? `<div class="meta" style="margin-top:12px">cosa sa</div>${Object.entries(v.saperi).map(([k, x]) => barra(k, x)).join('')}` : '')
      + `<div class="meta" style="margin-top:12px">gli piacciono</div><p>${v.interessi.map(esc).join(', ')}</p>`
      + (v.amici.length ? `<div class="meta">amici</div><p>${v.amici.map(nomeDi).map(esc).join(', ')}</p>` : '') + (v.rivali.length ? `<div class="meta">non si prendono</div><p>${v.rivali.map(nomeDi).map(esc).join(', ')}</p>` : '')
      + (v.progetti.length ? `<div class="meta">progetti</div>${v.progetti.map(p => `<div class="riga">${esc(p.label)} <span style="opacity:.5">${esc(p.stato)} · ${p.passo}</span></div>`).join('')}` : '')
      + `<div class="meta" style="margin-top:12px">la sua giornata</div>${(v.oggi ?? []).filter((o, i, l) => !i || o.fa !== l[i - 1].fa).map(o => `<div class="riga"><span style="opacity:.5">${String(o.h).padStart(2, '0')}</span> ${esc(o.fa)}</div>`).join('')}`
      + (v.diario?.length ? `<div class="meta" style="margin-top:12px">il diario</div>${v.diario.map(d => `<div class="riga">${esc(d)}</div>`).join('')}` : '')
  }
  document.getElementById('apri').onclick = () => scheda(schedaVerbale())

  // ── volare e toccare ──────────────────────────────────────────────────────────────────────────────────
  function vola(t, dist, pitch, yaw) { volo = { t0: performance.now(), da: { t: O.t.clone(), dist: O.dist, pitch: O.pitch, yaw: O.yaw }, a: { t, dist, pitch, yaw: yaw ?? O.yaw } }; O.auto = false; O.distT = O.yawT = null; O.v.x = O.v.z = 0 }
  function vaiA(r) {
    let dy = r.verso - O.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy))
    // la radura si apre verso la piazza: ci si mette dalla parte della piazza, un po' a destra perché la scheda copre la destra
    vola(r.centro.clone(), 110 + r.n * 5, 0.615, O.yaw)
    scheda(schedaSala(r)); for (const b of ind.querySelectorAll('button')) b.classList.toggle('qui', b.dataset.c === r.c.id)
  }
  const ray = new THREE.Raycaster(), mouse = new THREE.Vector2()
  cv.addEventListener('click', e => {
    if (tira?.mosso > 6) return
    mouse.set(e.clientX / innerWidth * 2 - 1, -(e.clientY / innerHeight) * 2 + 1); ray.setFromCamera(mouse, cam)
    const hit = ray.intersectObjects(cliccabili, false)[0], o = hit?.object
    if (!o) { URB.fuocoVia?.(); if (URB.gestoA) { const q = new THREE.Vector3(); if (ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), q)) { const G = URB.gestoA(q.x, q.z); if (G) { const d = G.d, c = G.c; scheda(`<div class="meta">per terra · giorno ${G.g}${d.strumento ? ' · ' + esc(d.strumento) : ''}</div><h2>${esc(d.parola ? '«' + d.parola + '»' : c.traccia ? c.traccia.tipo : 'un gesto')}</h2><p>${esc(d.gesto ?? '')}</p><p style="opacity:.6">${esc(nomeDi(c.chi) ?? '')}</p>`) } } } return }
    const u = o.userData
    if (u.tipo === 'campo') { const T = u.lista[Math.floor(hit.faceIndex / 2)]; if (T) URB.sfogliaT(T); return }
    if (u.tipo === 'tav') { URB.sfogliaT(u.T); return }
    if (u.tipo === 'pagina') { const r = sale.find(x => x.q?.id === u.q.id); if (r) { scheda(schedaSala(r)) } else scheda(`<h2>${esc(u.q.nome ?? '')}</h2>`); return }
    if (u.tipo === 'gesto') { const c = u.c, d = c.dati ?? {}; scheda(`<div class="meta">un gesto per terra · giorno ${c.giorno ?? ''}${d.strumento ? ' · ' + esc(d.strumento) : ''}</div><h2>${esc(d.parola ? '«' + d.parola + '»' : 'un segno')}</h2><p>${esc(d.gesto ?? '')}</p><p style="opacity:.6">${esc(nomeDi(c.chi) ?? '')}</p>`); return }
    if (u.tipo === 'parola') { scheda(schedaParola(u.P)); return }
    if (u.tipo === 'pila') { sfoglia(u.Q, 0); return }
    if (u.tipo === 'traccia') { const t = u.t, L = D.vita.luoghi.find(l => l.id === t.luogo), NOMI = { opera: "un'opera", stampa: 'una stampa', scritta: 'una scritta', festa: 'una festa' }; scheda(`<div class="meta">${NOMI[t.tipo] ?? t.tipo} · dal giorno ${t.dal}</div><h2>${esc(t.nome ?? (NOMI[t.tipo] ?? t.tipo))}</h2><p>${esc(L?.nome ?? '')}. Di ${t.chi.map(nomeDi).map(esc).join(', ')}. Ripresa ${t.volte} volte, l'ultima il giorno ${t.ultimo}.</p>`); return }
    if (u.tipo === 'tavola' && u.nota) { scheda(schedaTavola(u.p, `<p style="opacity:.6">${esc(u.nota)}</p>`)); return }
    if (u.tipo === 'tavola') scheda(schedaTavola(u.p, u.graffito ? `<p style="opacity:.6">Lasciata di notte da ${esc(u.graffito)} in una radura che non era sua.</p>` : u.monumento ? '<p style="opacity:.6">Il monumento della città: la tavola più amata.</p>' : ''))
    else if (u.a) scheda(schedaAbitante(u.a))
  })

  // ── il tempo ──────────────────────────────────────────────────────────────────────────────────────────
  // ── la redazione e il calendario: il discorso che la città sta preparando per fuori (una barra che si riempie:
  // prima il concetto, poi la grafica, poi pronto) e quando tocca a ogni forma uscire ─────────────────────────
  {
    const R = D.redazione ?? {}, P = R.attuale, cal = D.calendario, el = document.createElement('div'); el.id = 'redazione'
    el.style.cssText = 'position:fixed;bottom:76px;right:18px;width:290px;background:rgba(12,13,16,.86);border:1px solid rgba(232,226,214,.18);padding:14px 16px;font:12px/1.45 Inter,sans-serif;color:#e8e2d6;z-index:5'
    const barra = (k, col = '#e8e2d6') => `<div style="height:5px;background:rgba(232,226,214,.12);margin:5px 0 9px"><div style="height:5px;width:${Math.round(Math.min(1, k) * 100)}%;background:${col}"></div></div>`
    const FASI = { concetto: 'il concetto', grafica: 'la grafica', pronto: 'pronto, aspetta l\'ora', uscito: 'uscito', lasciato: 'lasciato nel cassetto' }
    let h = `<div style="letter-spacing:.14em;text-transform:uppercase;opacity:.6;font-size:10px">la redazione</div>`
    if (P) h += `<div style="font-size:16px;margin-top:4px">«${esc(P.argomento)}»</div><div style="opacity:.7">${esc(FASI[P.stato] ?? P.stato ?? '')} · racconta ${esc(P.narratore?.nome ?? '')}</div>${barra(P.progresso ?? 0, P.stato === 'pronto' ? '#e3361b' : '#e8e2d6')}<div style="opacity:.75">${(P.tappe ?? []).map(t => `${t.voce ? '●' : '○'} ${esc(t.nome)}`).join('<br>')}</div>`
    else h += `<div style="opacity:.6;margin-top:4px">nessun discorso in preparazione</div>`
    if (cal?.ritardo) h += `<div style="letter-spacing:.14em;text-transform:uppercase;opacity:.6;font-size:10px;margin-top:12px">il calendario</div>` + Object.entries(cal.ritardo).map(([f, k]) => `<div style="display:flex;justify-content:space-between;margin-top:5px"><span>${f}</span><span style="opacity:.6">${k >= 1 ? 'tocca a lui' : Math.round(k * 100) + '%'}</span></div>${barra(k, k >= 1 ? '#e3361b' : '#9aa0aa')}`).join('')
    if (R.storico?.length) h += `<div style="letter-spacing:.14em;text-transform:uppercase;opacity:.6;font-size:10px;margin-top:8px">usciti e lasciati</div>${R.storico.slice(0, 4).map(x => `<div style="opacity:.7">${x.stato === 'lasciato' ? '○' : '●'} ${esc(x.argomento)}</div>`).join('')}`
    el.innerHTML = h; el.style.cursor = 'pointer'; document.body.appendChild(el)
    el.onclick = () => { if (!P) return; scheda(`<div class="meta">la redazione · dal giorno ${P.dal ?? P.giorno}</div><h2>«${esc(P.argomento)}»</h2><p>${esc(P.perche ?? '')}. Racconta ${esc(P.narratore?.nome ?? '')}.</p>${(P.tappe ?? []).map(t => `<div class="riga"><b>${esc(t.nome)}</b> ${t.voce ? `${esc(t.voce.nome)}: ${esc(t.voce.testo)}` : '<span style="opacity:.5">manca ancora una voce</span>'}</div>`).join('')}<div class="meta" style="margin-top:14px">come sta andando</div>${(P.diario ?? []).slice().reverse().map(d => `<div class="riga"><span style="opacity:.5">giorno ${d.giorno}</span> ${esc(d.testo)}</div>`).join('')}`) }
  }

  // ── chi c'è rende il mondo: attorno a ogni abitante (quanto più è all'opera, tanto più largo) le cose si vedono piene;
  // fuori, la città resta un ologramma, una nuvola di punti della stessa luce. Tutti i materiali passano di qui.
  const MAXO = 32, OCCHI = { value: Array.from({ length: MAXO }, () => new THREE.Vector4(0, 0, 0, 0)) }, NOCCHI = { value: 0 }
  const OLO_TESTA = `varying vec3 vMondoG; uniform vec4 uOcchi[${MAXO}]; uniform int uNOcchi;`
  const OLO_FINE = `{
      float vic = 0.;
      for (int i = 0; i < ${MAXO}; i++) { if (i >= uNOcchi) break; vec4 o = uOcchi[i]; float d = length(vMondoG.xz - o.xy); vic = max(vic, 1. - smoothstep(o.z * .55, o.z, d)); }
      if (uNOcchi > 0) { gl_FragColor.rgb *= mix(.05, 1., vic); gl_FragColor.a *= mix(.3, 1., vic); }
    }`
  const ologrammizza = m => {
    if (!m || m.userData.__olo || m.userData.tavola || m.userData.pieno || m.isSpriteMaterial || m.isRawShaderMaterial || m.isLineBasicMaterial || m.isPointsMaterial) return
    if (m.isShaderMaterial) { // i nostri shader (fondi, motivi): stessa regola, cucita a mano
      if (!/void main\s*\(\s*\)\s*\{/.test(m.fragmentShader) || !/void main\s*\(\s*\)\s*\{/.test(m.vertexShader)) return
      m.userData.__olo = true; m.uniforms.uOcchi = OCCHI; m.uniforms.uNOcchi = NOCCHI
      m.vertexShader = OLO_TESTA + '\n' + m.vertexShader.replace(/void main\s*\(\s*\)\s*\{/, 'void main(){ vMondoG = (modelMatrix * vec4(position, 1.)).xyz;')
      const f = m.fragmentShader, i = f.lastIndexOf('}'); m.fragmentShader = f.replace(/(precision [a-z]+ float;\n)?/, x => x + OLO_TESTA + '\n').slice(0, i + OLO_TESTA.length + 1) + OLO_FINE + '\n}'
      m.needsUpdate = true; return }
    m.userData.__olo = true; const prima = m.onBeforeCompile
    m.onBeforeCompile = (sh, ren) => {
      if (prima) prima.call(m, sh, ren)
      sh.uniforms.uOcchi = OCCHI; sh.uniforms.uNOcchi = NOCCHI
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\n' + OLO_TESTA).replace('#include <project_vertex>', '#include <project_vertex>\nvMondoG = (modelMatrix * vec4(transformed, 1.)).xyz;')
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\n' + OLO_TESTA).replace('#include <dithering_fragment>', '#include <dithering_fragment>\n' + OLO_FINE)
    }
    const k = m.customProgramCacheKey?.bind(m); m.customProgramCacheKey = () => (k ? k() : '') + '|olo'; m.needsUpdate = true
  }
  // la nuvola di punti (alla Gather): il prato campionato in punti veri sulla superficie, col suo colore, che derivano piano;
  // si vede dove nessuno sta rendendo il mondo, e sparisce nelle bolle degli abitanti
  let NUVOLA = null
  {
    const ph = (x, y) => { const v = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return v - Math.floor(v) }
    const pn = (x, y) => { const i = Math.floor(x), j = Math.floor(y); let f = x - i, g = y - j; f = f * f * (3 - 2 * f); g = g * g * (3 - 2 * g); const a = ph(i, j), b = ph(i + 1, j), c = ph(i, j + 1), d = ph(i + 1, j + 1); return (a + (b - a) * f) + ((c + (d - c) * f) - (a + (b - a) * f)) * g }
    const fbm = (x, y) => pn(x, y) * .55 + pn(x * 2.1 + 7, y * 2.1 + 7) * .28 + pn(x * 4.3 + 13, y * 4.3 + 13) * .17
    const R0 = Math.max(LX, LZ) * 0.9, passo = Math.max(1.6, R0 * 2 / 620), riga = passo * 1.7, pos = [], col = [], seme = []
    for (let z = -R0; z < R0; z += riga) { const ond = (pn(z * 0.05, 3.1) - 0.5) * riga * 2; for (let x = -R0; x < R0; x += passo * (0.7 + ph(x, z) * 0.6)) {
      const jx = x + (ph(x, z) - 0.5) * passo * 0.5, jz = z + ond + (pn(x * 0.04, z * 0.04) - 0.5) * riga * 1.2 + (ph(z, x) - 0.5) * riga * 0.25, d = Math.hypot(jx, jz); if (d > R0 || ph(jx * 1.3, jz * 0.7) < 0.12) continue
      const y = altezza(jx, jz); pos.push(jx, y + 0.6, jz)
      const m1 = fbm(jx * .010, jz * .010), m2 = fbm(jx * .023 + 9, jz * .023 + 9), t = Math.min(1, Math.max(0, (y - 1) / 21))
      let r = .30 + .22 * t, g = .62 + .16 * t, b = .30 + .06 * t
      if (m1 > .52) { const k = Math.min(1, (m1 - .52) / .26) * .55; r += (.72 - r) * k; g += (.80 - g) * k; b += (.42 - b) * k }
      if (m2 > .55) { const k = Math.min(1, (m2 - .55) / .27) * .35; r += (.78 - r) * k; g += (.62 - g) * k; b += (.62 - b) * k }
      const n = fbm(jx * .009 + 3, jz * .009 + 3); if (n > .66 && y < 20) { const k = Math.min(1, (n - .66) / .14); r += (.95 - r) * k; g += (.72 - g) * k; b += (.64 - b) * k }
      const fuori = 1 - Math.min(1, Math.max(0, (d - R0 * 0.55) / (R0 * 0.45))), lu = 0.75 + 0.5 * ph(jx * 2.7, jz * 1.9); col.push(r * fuori * lu, g * fuori * lu, b * fuori * lu); seme.push(ph(jz * 3, jx * 7))
    } }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); geo.setAttribute('seme', new THREE.Float32BufferAttribute(seme, 1))
    NUVOLA = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uOcchi: OCCHI, uNOcchi: NOCCHI, uT: { value: 0 }, uPx: { value: R.getPixelRatio() } },
      vertexShader: `attribute float seme; varying vec3 vC; varying float vA; uniform vec4 uOcchi[${MAXO}]; uniform int uNOcchi; uniform float uT; uniform float uPx;
        void main(){ vec3 p = position; float t = uT * .35 + seme * 6.283;
          p += vec3(sin(t) * .35, (sin(t * 1.3 + seme * 9.) * .5 + .5) * .5, cos(t * .8) * .35);       // la deriva, appena
          float vic = 0.; for (int i = 0; i < ${MAXO}; i++) { if (i >= uNOcchi) break; vec4 o = uOcchi[i]; float d = length(p.xz - o.xy); vic = max(vic, 1. - smoothstep(o.z * .45, o.z * .95, d)); }
          vC = color; vA = 1. - vic; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.); gl_PointSize = (.9 + seme * .9) * uPx; }`,
      fragmentShader: `varying vec3 vC; varying float vA; void main(){ vec2 c = gl_PointCoord - .5; float r = length(c); if (r > .5) discard; gl_FragColor = vec4(vC * 1.35, vA * .9); }`,
      vertexColors: true })
    NUVOLA = null // la nuvola di punti è stata provata e messa da parte: rendeva la città illeggibile
  }
  const figure = new Set(gente.map(p => p.g)); for (const [, o] of meshDi) if (o.cornice?.material) o.cornice.material.userData.pieno = true
  // (l'ologramma fuori dalle bolle è spento: la città resta tutta piena)
  const aggiornaOcchi = () => { NOCCHI.value = 0 } // niente pozze di luce: gli abitanti si vedono per quello che sono

  // ── l'inchiostro: la scena si disegna su una tela, poi un passaggio a schermo intero traccia i contorni dove la profondità
  // salta (i mobili, le figure, le tavole contro il suolo), scurisce appena gli angoli e aggiunge un filo di grana ───────────
  const POST = LEGGERA || new URLSearchParams(location.search).get('post') === '0' ? null : (() => {
    try {
      const pr = R.getPixelRatio(), RT = new THREE.WebGLRenderTarget(innerWidth * pr, innerHeight * pr, { depthBuffer: true, encoding: THREE.sRGBEncoding })
      RT.isXRRenderTarget = true // così ogni materiale fa da sé tono e colore come quando disegna sullo schermo (le figure restano coi loro colori)
      RT.depthTexture = new THREE.DepthTexture(innerWidth * pr, innerHeight * pr); RT.depthTexture.type = THREE.UnsignedIntType
      const mat = new THREE.ShaderMaterial({ uniforms: { tC: { value: RT.texture }, tD: { value: RT.depthTexture }, px: { value: new THREE.Vector2(1 / (innerWidth * pr), 1 / (innerHeight * pr)) }, scala: { value: 12000 }, soglia: { value: 2 }, forza: { value: 0.85 }, t: { value: 0 }, spessore: { value: pr > 1.4 ? 1.5 : 1 } },
        vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }',
        fragmentShader: `uniform sampler2D tC; uniform sampler2D tD; uniform vec2 px; uniform float scala; uniform float soglia; uniform float forza; uniform float t; uniform float spessore; varying vec2 vUv;
          float D(vec2 u){ return texture2D(tD, u).x * scala; }
          float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
          void main(){
            vec3 c = texture2D(tC, vUv).rgb; float d = D(vUv), e = 0.;
            vec2 o = px * spessore;
            e = max(e, abs(D(vUv + vec2(o.x, 0.)) - d)); e = max(e, abs(D(vUv - vec2(o.x, 0.)) - d));
            e = max(e, abs(D(vUv + vec2(0., o.y)) - d)); e = max(e, abs(D(vUv - vec2(0., o.y)) - d));
            float ink = smoothstep(soglia, soglia * 2.5, e) * step(d, scala * .9999);
            // il tono di Porto Vecchio: valore deciso, ombre colorate (verde-blu, mai grigie), luci calde, pastelli pieni ma non acidi
            { vec3 LW = vec3(.299, .587, .114); float l = dot(c, LW), l2 = max((l - .38) * 1.12 + .38, l * .55); c *= l2 / max(l, 1e-4);
              float shd = 1. - smoothstep(.04, .46, l2), hil = smoothstep(.32, .82, l2);
              c *= mix(vec3(1.), vec3(.84, .97, 1.1), shd * .9); c *= mix(vec3(1.), vec3(1.045, 1.015, .95), hil);
              float lu = dot(c, LW), mx0 = max(max(c.r, c.g), c.b), cr = (mx0 - min(min(c.r, c.g), c.b)) / max(mx0, .05);
              c = mix(vec3(lu), c, mix(.9, 1.02, smoothstep(.05, .2, cr))); float over = max(cr - .52, 0.); c = mix(c, vec3(lu), clamp(over / max(cr, .05), 0., 1.));
              c += vec3(.012, .016, .022) * (1. - smoothstep(0., .25, lu)); }   // un filo d'aria fredda nei neri
            // l'inchiostro è lo stesso colore, molto più scuro e un po' viola (niente nero piatto); segni leggeri dove il colore salta
            { vec3 LW = vec3(.299, .587, .114); vec3 inkC = c * vec3(.2, .16, .26) + vec3(.004, .003, .007);
              vec3 cn = texture2D(tC, vUv - vec2(0., px.y)).rgb, cs = texture2D(tC, vUv + vec2(0., px.y)).rgb, cw = texture2D(tC, vUv - vec2(px.x, 0.)).rgb, ce = texture2D(tC, vUv + vec2(px.x, 0.)).rgb;
              float l = dot(c, LW), gl = max(abs(dot(cn - cs, LW)), abs(dot(cw - ce, LW)));
              c = mix(c, inkC, ink * forza);
              c = mix(c, inkC, smoothstep(.1, .28, gl) * .26 * (1. - smoothstep(.75, .95, l)) * smoothstep(.04, .14, l));
              // il retino a 45° nelle ombre fonde, appena (come nei fumetti stampati)
              vec2 hp = gl_FragCoord.xy * .7071; hp = vec2(hp.x + hp.y, hp.y - hp.x) * .42; float dot0 = length(fract(hp) - .5), rr = smoothstep(.03, .1, l) * (1. - smoothstep(.12, .34, l)) * .44;
              c *= 1. - (1. - smoothstep(rr - .08, rr + .08, dot0)) * .3;
              // colore pieno, luci in tre gradini morbidi
              float l3 = dot(c, LW), qz = floor(l3 * 4. + .5) / 4., lq = mix(l3, qz, .3); vec3 sat = mix(vec3(l3), c, 1.08); c = mix(c, max(sat * (lq / max(l3, 1e-3)), 0.), .35); }
            vec2 q = vUv - .5; c *= 1. - .22 * smoothstep(.25, .85, dot(q, q) * 1.6);   // la vignettatura
            c += (h(vUv * 917. + t) - .5) * .012;                                        // la grana
            gl_FragColor = vec4(c, 1.); // la tela ha già i colori dello schermo: non si ricodifica
          }`, depthTest: false, depthWrite: false, toneMapped: false })
      const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat), sc = new THREE.Scene(), oc = new THREE.Camera(); quad.frustumCulled = false; sc.add(quad)
      const misura = () => { const pr2 = R.getPixelRatio(); RT.setSize(innerWidth * pr2, innerHeight * pr2); mat.uniforms.px.value.set(1 / (innerWidth * pr2), 1 / (innerHeight * pr2)) }
      addEventListener('resize', misura)
      return { disegna: () => {
        // la soglia in unità del mondo: proporzionale a quanto mondo copre un pixel (così da lontano non si annerisce tutto)
        mat.uniforms.soglia.value = Math.max(0.6, (O.dist / innerHeight) * 5.5); mat.uniforms.forza.value = Math.max(0.35, Math.min(0.85, 1.1 - O.dist / 1400)); mat.uniforms.t.value = (performance.now() / 1000) % 10
        R.setRenderTarget(RT); R.render(scena, cam); R.setRenderTarget(null); R.render(sc, oc) } }
    } catch (e) { console.warn('[inchiostro]', e); return null }
  })()
  const v3 = new THREE.Vector3(); let prima = performance.now()
  O.t.set(0, 0, 0); O.dist = Math.max(LX, LZ) * 0.95
  if (URB.pagina) { O.dist = URB.giro; O.pitch = 1.05; O.yaw = 0 }
  if (new URLSearchParams(location.search).get('vista') === 'insieme') { O.t.set(PZ.x, 0, PZ.z); O.dist = (URB.giro ?? 1700) * 0.55; O.pitch = 1.15 }
  function giro2() {
    const ora = performance.now(), dt = Math.min(0.05, (ora - prima) / 1000); prima = ora
    if (volo) { const k = Math.min(1, (ora - volo.t0) / 1500), e = k * k * (3 - 2 * k); O.t.lerpVectors(volo.da.t, volo.a.t, e); O.dist = volo.da.dist + (volo.a.dist - volo.da.dist) * e; O.pitch = volo.da.pitch + (volo.a.pitch - volo.da.pitch) * e; O.yaw = volo.da.yaw + (volo.a.yaw - volo.da.yaw) * e; if (k >= 1) volo = null }
    metti(); URB.dettaglio?.(); URB.aggiornaGrafo?.(); for (const gr of URB.ologrammi3 ?? []) gr.rotation.y += gr.userData.gira * dt
    aggiornaOcchi(); if (NUVOLA) NUVOLA.uniforms.uT.value = ora / 1000; /* le lucine sui fili sono spente: sembravano gente che corre */
    for (const q of macchieSotto) if (!q.d.material.map && q.src.map) { q.d.material.map = q.src.map; q.d.material.color.set(0x9a9a9a); q.d.material.needsUpdate = true }
    { const h = oraCitta(); luce(h); sole.position.add(O.t); sole.target.position.copy(O.t); { const e = Math.min(1500, Math.max(160, O.dist * 0.8)), sc0 = sole.shadow.camera; if (Math.abs(sc0.right - e) > 1) { sc0.left = -e; sc0.right = e; sc0.top = e; sc0.bottom = -e; sc0.updateProjectionMatrix() } } OR.el.textContent = `ore ${String(Math.floor(h)).padStart(2, '0')}:${String(Math.floor((h % 1) * 60)).padStart(2, '0')} · giornata ${D.giorno ?? ''}`
      muoviGente(h, dt); voci(h) }
    { const vic = Math.max(0, Math.min(1, 1 - (O.dist - 150) / 350)); for (const m of cartMat) m.opacity = 0.9 * vic } // i cartellini si leggono solo da vicino
    const tt = ora / 1000; for (const m of fondiVivi) m.uniforms.u_time.value = tt; for (const m of ologrammi) m.uniforms.t.value = tt
    { const ry = Math.round((O.yaw - Math.PI / 4) / (Math.PI / 2)) * (Math.PI / 2); for (const m of scritte) m.rotation.y = ry }
    if (POST) POST.disegna(); else R.render(scena, cam)
    const occ = [], ord = etichette.map(e => [e, O.dist * 1.6 + e.p.distanceTo(O.t) * 0.3]).sort((a, b) => a[1] - b[1])
    for (const [e, d] of ord) {
      v3.copy(e.p); v3.project(cam)
      let vis = Math.abs(v3.z) < 1 && d < e.lontano && Math.abs(v3.x) < 1.1 && Math.abs(v3.y) < 1.1
      if (vis) { const x = (v3.x * 0.5 + 0.5) * innerWidth, y = (-v3.y * 0.5 + 0.5) * innerHeight, w = e.el.offsetWidth || 160, h = e.el.offsetHeight || 34, r = [x - w / 2, y - h, x + w / 2, y]; if (r[0] < 270 || occ.some(o => r[0] < o[2] && r[2] > o[0] && r[1] < o[3] && r[3] > o[1])) vis = false; else { occ.push(r); e.el.style.transform = `translate(${x}px,${y}px) translate(-50%,-100%)` } }
      e.el.style.opacity = vis ? String(Math.min(1, (e.lontano - d) / (e.lontano * 0.3))) : '0'
      e.el.style.pointerEvents = vis && (e.el.classList.contains('sala') || e.el.classList.contains('concetto')) ? 'auto' : 'none'
    }
    requestAnimationFrame(giro2)
  }
  giro2()
  window.__dbg = id => { const L = URB.lotti.get(id), P = POSTI.get(id); return JSON.stringify({ L: L && { x: L.x, z: L.z, tipo: L.tipo, ry: L.ry, lx: L.lx, lz: L.lz, st: L.porta?.s?.tipo, PZ: [PZ.x, PZ.z], vic: URB.strade.map(s => { let d = Infinity; for (let i = 1; i < s.pts.length; i++) { const A = s.pts[i - 1], B = s.pts[i], ex = B[0] - A[0], ez = B[1] - A[1], L2 = ex * ex + ez * ez || 1, t = Math.max(0, Math.min(1, ((L.x - A[0]) * ex + (L.z - A[1]) * ez) / L2)); d = Math.min(d, Math.hypot(A[0] + ex * t - L.x, A[1] + ez * t - L.z)) } return [Math.round(d), s.tipo, s.k] }).sort((a, b) => a[0] - b[0]).slice(0, 3) }, posti: P && { s: P.sedie.length, b: P.banchi.length, l: P.liberi.length }, qui: gente.filter(p => p.meta === id).map(p => [p.a.id, p.posa, Math.round(p.g.position.x), Math.round(p.g.position.z), p.g.visible, !!p.via]) }) }
  window.__muovi = muoviGente
  window.__tav = () => ({ punti: D.punti.length, meshDi: meshDi.size })
  window.__vai = (id, d = 260) => { if (id.startsWith('vero')) { const v = (window.__veri ?? [])[+id.slice(4) || 0]; if (v) vola(v.clone(), d, 0.615); return } if (id === 'centro') { vola(new THREE.Vector3(0, 0, 0), d, 1.05, 0); return } if (id.startsWith('gesto')) { const ms = []; scena.traverse(o => { if (o.userData?.tipo === 'gesto') ms.push(o) }); const m = ms[+id.slice(5) || 0]; if (m) vola(m.position.clone(), d, 0.615); return } const L = URB.lotti.get(id); if (L) vola(new THREE.Vector3(L.x, 0, L.z), d, 0.615) }; window.__gente = () => gente.map(p => [p.a.id, p.meta, p.posa, !!p.via, p.posto?.tipo])
  // tutte le trame vanno sulla scheda grafica subito; poi le tele che non cambieranno più si svuotano (centinaia di MB in meno:
  // sul telefono e nel browser di Instagram è la differenza tra una pagina che si apre e una che si chiude da sola)
  try { const tutte = new Set(); scena.traverse(o => { for (const m of [].concat(o.material ?? [])) for (const k of ['map', 'emissiveMap', 'alphaMap']) if (m?.[k]?.isTexture) tutte.add(m[k]) })
    for (const t of tutte) R.initTexture(t)
    for (const t of LIBERABILI) { const c = t.image; if (c && c.tagName === 'CANVAS' && tutte.has(t)) { c.width = c.height = 1 } } } catch (e) { console.warn('[memoria]', e) }
  window.__R = R; window.__scena = scena; window.__citta = true; CARTELLO.via()
})().catch(e => { console.error(e); window.__cittaErrore = String(e) + " @ " + String(e.stack).split("\n")[1]; CARTELLO.errore(e) })
