// Vigade ajalugu haldusele (vaade „Lehe tervis“). Töö „Avaandmed“ kutsub seda iga tunni uuendusel: node valve.mjs <andmete kaust>
// tervis.json: algus (mitmes tund aastast 1970) ja iga asja kohta üks täht tunnis:
//   j korras, h hilineb või aeglane, v viga, . ei mõõdetud. Tunni kohta jääb alles halvim. Alles hoiame 90 päeva.
// Võtmed: u: uuendus ise, l: lehed, a: meie andmeosad (seis.json), t: teiste asutuste teenused (haldus/teenused.js).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const JUUR = path.join(path.dirname(fileURLToPath(import.meta.url)), '../..'), VALJA = process.argv[2] || '.', FAIL = path.join(VALJA, 'tervis.json'), KOKKU = 90 * 24, HALBUS = '.jhv', TUND = 36e5;
const loe = (f, muidu) => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch { return muidu; } }, oota = ms => new Promise(ok => setTimeout(ok, ms));

/** Teenuste nimekiri ja andmeosade lubatud vanus on halduse enda failides, siin neid teist korda ei ole. */
const haldusest = (fail, nimi) => { const s = fs.readFileSync(path.join(JUUR, 'haldus', fail), 'utf8'), i = s.indexOf(`const ${nimi} = `); return new Function(`const TUND = ${TUND}; ${s.slice(i, s.indexOf('\n', s.slice(i).startsWith(`const ${nimi} = [\n`) ? s.indexOf('\n];', i) + 1 : i))}; return ${nimi};`)(); };

async function teenus([, , aadress, lukus = []]) {
  let s = 'v'; for (const vahe of [0, 2500, 9000]) {
    await oota(vahe); const algus = Date.now(); try {
      const r = await fetch(typeof aadress === 'function' ? aadress() : aadress, { signal: AbortSignal.timeout(15000), cache: 'no-store' }), b = await r.arrayBuffer(), algab = new TextDecoder().decode(b.slice(0, 300));
      if (r.status === 429) return 'h'; if ((r.ok || lukus.includes(r.status)) && b.byteLength && !/ExceptionReport/.test(algab)) return Date.now() - algus > 8000 ? 'h' : 'j';
    } catch { s = 'v'; }
  } return s;
}
/** Kõik lehed, mis on sitemap.xml-is: kas server annab need kätte. */
async function lehed() {
  const L = [...fs.readFileSync(path.join(JUUR, 'sitemap.xml'), 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]); let i = 0, katki = 0;
  await Promise.all(Array.from({ length: 6 }, async () => { while (i < L.length) { const u = L[i++], proov = () => fetch(u, { method: 'HEAD', signal: AbortSignal.timeout(15000) }).then(r => r.ok, () => false); if (!await proov()) { await oota(3000); if (!await proov()) katki++; } } })); return katki ? 'v' : 'j';
}
function andmed() {
  const read = loe(path.join(VALJA, 'seis.json'), {}).read || {}, SAGEDUS = haldusest('tervis.js', 'SAGEDUS'), V = {};
  for (const [k, , s] of haldusest('tervis.js', 'ANDMED')) { const x = read[k]; if (x) V['a:' + k] = x.viga ? 'v' : !x.aeg || Date.now() - x.aeg * 1000 > SAGEDUS[s][0] ? 'h' : 'j'; } return V;
}
/** Lisab praeguse tunni. Vahele jäänud tunnid jäävad punktiks. */
export function lisa(T, tund, uus) {
  const algus = Math.max(T.algus || tund, tund - KOKKU + 1), n = tund - algus, read = {};
  for (const k of new Set([...Object.keys(T.read || {}), ...Object.keys(uus)])) { const vana = (T.read?.[k] || '').slice(algus - (T.algus || tund)).padEnd(n + 1, '.').slice(0, n + 1), s = [vana[n], uus[k] || '.'].sort((a, b) => HALBUS.indexOf(b) - HALBUS.indexOf(a))[0], rida = vana.slice(0, n) + s; if (/[jhv]/.test(rida)) read[k] = rida; }
  return { algus, read };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const TEENUSED = haldusest('teenused.js', 'TEENUSED'), uus = { 'u:': process.env.UUENDUS === 'failure' ? 'v' : 'j', ...andmed() };
  const [l, ...R] = await Promise.all([lehed(), ...TEENUSED.map(teenus)]); uus['l:'] = l; TEENUSED.forEach((t, i) => { uus['t:' + t[0]] = R[i]; });
  fs.writeFileSync(FAIL, JSON.stringify(lisa(loe(FAIL, {}), Math.floor(Date.now() / TUND), uus)));
  const halvad = Object.entries(uus).filter(([, s]) => s !== 'j'); console.log(`Kontrollitud ${Object.keys(uus).length}, korras ${Object.keys(uus).length - halvad.length}. ${halvad.map(([k, s]) => k + '=' + s).join(', ')}`);
}
