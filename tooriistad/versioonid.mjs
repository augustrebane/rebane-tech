/* Paneb igal lehel koodi- ja stiilifaili aadressi lõppu faili sisu tunnuse (?v=…). Kui fail muutub, muutub ka aadress.
   Ilma selleta kasutab brauser pärast avaldamist kuni 10 minutit osa vanu ja osa uusi faile ning leht läheb katki („ajalugu is not defined“).
   Kasutus: node tooriistad/versioonid.mjs   (tee.mjs käivitab selle ise; eraldi on vaja pärast halduse, projektide või moot.js muutmist)
   node tooriistad/versioonid.mjs --kontrolli   ütleb, kas kõik tunnused on õiged, ja ei muuda midagi */
import fs from 'node:fs'; import path from 'node:path'; import { createHash } from 'node:crypto'; import { fileURLToPath } from 'node:url';
const JUUR = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), ainult = process.argv.includes('--kontrolli');
/** Failid, mida laadib teine kood oma tunnusega: nende muutus peab muutma ka laadija tunnust. */
const AVA = 'eestiavaandmed/', tanas = k => [...fs.readFileSync(path.join(JUUR, `${AVA}tana${k}.js`), 'utf8').matchAll(/laeKood\('([^']+)'(, true)?\)/g)].map(m => `${AVA}${m[1]}${m[2] ? k : ''}.js`);
const LAEB = {
  'moot.js': ['tagasiside/seaded.js'], 'tagasiside/seaded.js': ['tagasiside/vead.js', 'tagasiside/nupp.js', 'tagasiside/juhtimine.js'],
  [AVA + 'vaade/arvuta.js']: [AVA + 'yhis/maastik.js'],
  ...Object.fromEntries(['', '.en'].flatMap(k => [[`${AVA}yhis/alus${k}.js`, [`${AVA}yhis/jaga${k}.js`]], [`${AVA}tana${k}.js`, tanas(k)]])),
};
const teada = new Map(), lugemata = new Set();
function sisu(f) { const s = [fs.readFileSync(path.join(JUUR, f))]; for (const x of LAEB[f] || []) s.push(sisu(x)); return Buffer.concat(s); }
const tunnus = f => { if (!teada.has(f)) teada.set(f, createHash('sha256').update(sisu(f)).digest('hex').slice(0, 8)); return teada.get(f); };
const EI = new Set(['taevaraud', 'maastik', 'pootsman', 'koostoo', 'tooriistad', 'node_modules', '.git']); // mängul ja lukus lehtedel on oma kord
const lehed = (d = '') => fs.readdirSync(path.join(JUUR, d), { withFileTypes: true }).flatMap(e => e.isDirectory() ? (!d && EI.has(e.name) ? [] : lehed(path.posix.join(d, e.name))) : /\.html$/.test(e.name) ? [path.posix.join(d, e.name)] : []);
let muutus = 0, viiteid = 0;
for (const l of lehed()) {
  const tee = path.join(JUUR, l), vana = fs.readFileSync(tee, 'utf8');
  const uus = vana.replace(/(<(?:script|link)\b[^>]*?\b(?:src|href)=")([^"?#:]+\.(?:js|css))(?:\?v=[0-9a-f]+)?"/g, (m, a, u) => {
    const f = u[0] === '/' ? u.slice(1) : path.posix.join(path.posix.dirname(l), u); if (!fs.existsSync(path.join(JUUR, f))) { lugemata.add(`${l}: ${u}`); return m; } viiteid++; return `${a}${u}?v=${tunnus(f)}"`; });
  if (uus !== vana) { muutus++; if (!ainult) fs.writeFileSync(tee, uus); }
}
if (lugemata.size) { console.log('PUUDUB\n' + [...lugemata].join('\n')); process.exitCode = 1; }
if (ainult && muutus) { console.log(`${muutus} lehel on vana tunnus: käivita node tooriistad/versioonid.mjs`); process.exitCode = 1; } else console.log(`Tunnused: ${viiteid} viidet, muudetud ${muutus} lehte.`);
