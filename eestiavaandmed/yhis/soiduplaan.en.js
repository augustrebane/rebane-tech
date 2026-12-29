// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Terve Eesti sõiduplaan ühe tööpäeva kohta (andmed/liinid.json): lehed „Kui kaugele jõuad bussi ja rongiga?" ja „Kuidas Eesti liigub?"
const LIIK = { b: 'Bus', t: 'Tram', k: 'Trolleybus', r: 'Train', l: 'Ferry' }, kell = m => `${Math.floor(m / 60) % 24}:${String(Math.floor(m % 60)).padStart(2, '0')}`, liita = v => { let s = 0; return v.map(d => s += d); };
/** Kõik peatused `P` [x, y, nimi] ja liinid `L` {nr, liik, siht, v: väljumised minutites, p: peatused, m: minutid algusest}. Lennukeid siin ei ole. */
async function laePlaan() {
  const d = await andmed('liinid'), P = []; d.nimed = d.nimed.map(n => n.length > 3 && n === n.toUpperCase() ? n[0] + n.slice(1).toLowerCase() : n); for (let i = 0; i < d.peatused.length; i += 3) P.push([d.peatused[i], d.peatused[i + 1], d.nimed[d.peatused[i + 2]]]);
  return { paev: d.paev, P, L: d.liinid.filter(r => !/^AIR/.test(r[0])).map(([nr, liik, siht, v, p, mm]) => ({ nr, liik, siht, v: liita(v), p: liita(p), m: liita(mm) })) };
}
