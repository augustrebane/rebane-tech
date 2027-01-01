// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Teema „Metsa minek" joonistatud lehtede ühised osad: RMK kohtade nimed, lingid kaardilehtedele, kuused, telgid, lõke ja väike Eesti kaart. Vajab alus.js, kaart.js, lava.js ja tervis.js
const METS_EN = document.documentElement.lang === 'en', METSSININE = '#8ea3e6', METSORANZ = '#ff9a5c';
let metsNimed = new Map();
/** Andmefailid ja inglise lehel ka RMK inglise nimed. */
const metsaandmed = async (...F) => { const [en, ...D] = await Promise.all([METS_EN ? andmed('rmk_en').catch(() => null) : null, ...F.map(f => andmed(f))]); metsNimed = new Map(en?.read); return D; };
const metsanimi = (nr, n) => (metsNimed.get(nr)?.n || n).replace('lõkkekoht', 'campfire site').replace('matkarada', 'hiking trail').replace('õpperada', 'study trail');
const jagu = (n, yks, mitu) => n === 1 ? yks : mitu, rajakm = k => `${nf(k, k < 1 ? 2 : 1)}\u00a0km`, ilmakaar = s => ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west'][Math.round(s / 45) % 8];
/** RMK kohtade numbrid, mis on praegu teate järgi suletud (andmed/metsateated.json). Kui teateid ei saa, siis tühi. */
const metsasuletud = async () => { const t = new Date(Date.now() - new Date().getTimezoneOffset() * 6e4).toISOString().slice(0, 10); try { return new Set((await andmed('metsateated')).read.filter(r => r[1] === 0 && r[4] >= t).flatMap(r => r[5])); } catch { return new Set(); } };
/** Link lehele, mis avab selle koha kaardil. Koha liik on number failist rmk.json: 0 ja 1 rajad, 4 ja 5 lõkkekohad ja telkimisalad, 6 ja 7 metsaonnid ja majad. */
const metsalink = (leht, koht, tekst) => `<a class="lisaks" href="../${leht}/${METS_EN ? 'en.html' : ''}#${encodeURIComponent(koht)}"><span>${tekst}</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></a>`;
const kohalink = (liik, x, y, nimi) => liik < 2 ? metsalink('matk', `|||${nimi}`, 'See the trail on the map') : metsalink(liik < 6 ? 'lokkekohad' : 'metsaoo', `${x}.${y}`, 'See the place on the map');
/** Rippmenüü paneelis: [väärtus, nimi]. */
const metsavalik = (silt, L, on) => `<label class="ametivalik">${silt}<select id="metsavalik">${L.map(([v, n]) => `<option value="${v}"${String(v) === String(on) ? ' selected' : ''}>${esc(n)}</option>`).join('')}</select></label>`;
/** Juhuslikud arvud 0–1, sama algusega alati samad: pilt ei muutu kaadrist kaadrisse. */
const seeme = s => () => (s = s * 16807 % 2147483647) / 2147483647;

/* ---- Joonised: (x, y) on alumise serva keskkoht, h on kõrgus. `k` on lõuend, kuhu joonistame. ---- */
const kera = (x, y, r, v, k = c) => { k.fillStyle = v; k.beginPath(); k.arc(x, y, Math.max(0, r), 0, 7); k.fill(); }, ruutkast = (x, y, w, h, r, v, k = c) => { k.fillStyle = v; k.beginPath(); k.roundRect(x, y, w, h, r); k.fill(); };
function kuusk(x, y, h, v, k = c) {
  const A = [[.15, .66, .07], [.22, .36, .1], [.29, .08, 0]]; k.fillStyle = v; k.beginPath(); k.moveTo(x, y - h); for (const [a, b, d] of A) { k.lineTo(x + h * a, y - h * b); k.lineTo(x + h * d, y - h * b); }
  for (const [a, b] of [[.025, .08], [.025, 0], [-.025, 0], [-.025, .08]]) k.lineTo(x + h * a, y - h * b); for (const [a, b, d] of [...A].reverse()) { k.lineTo(x - h * d, y - h * b); k.lineTo(x - h * a, y - h * b); } k.closePath(); k.fill();
}
/** Metsaserv üle lõuendi: `s` on juhuarvude algus, `tihe` kuuskede vahe kõrguse suhtes. */
function metsariba(y, h, v, s, k = c, x0 = 0, x1 = W, tihe = .34) { const j = seeme(s); k.fillStyle = v; k.fillRect(x0, y - h * .15, x1 - x0, h * .21); for (let x = x0; x < x1; x += h * .17 * (.7 + j() * .6)) kuusk(x, y + h * .06, h * (.34 + j() * .22), v, k); for (let x = x0; x < x1; x += h * tihe * (.6 + j() * .8)) kuusk(x, y + h * .06, h * (.62 + j() * .5), v, k); }
function matkaja(x, y, h, v = '#fff') { kera(x, y - h * .88, h * .115, v); ruutkast(x - h * .13, y - h * .75, h * .26, h * .4, h * .1, v); ruutkast(x - h * .11, y - h * .42, h * .095, h * .42, h * .04, v); ruutkast(x + h * .015, y - h * .42, h * .095, h * .42, h * .04, v); }
/** Telk laiusega umbes 1,5 × `s`; `valgus` 0–1: kui palju telgis tuli põleb. */
function telgike(x, y, s, v, valgus = 0) {
  if (valgus) hele(x, y - s * .3, s * 1.5, '#ffbe6e', .34 * valgus); const t = (f, ...P) => { c.fillStyle = f; c.beginPath(); P.forEach(([a, b], i) => i ? c.lineTo(x + a * s, y + b * s) : c.moveTo(x + a * s, y + b * s)); c.closePath(); c.fill(); };
  t(segu(v, '#0b0f2d', .35), [-.18, -.7], [.3, -.62], [.82, -.05], [.5, 0]); t(v, [-.72, 0], [-.18, -.7], [.5, 0]); t(valgus ? '#ffd89a' : segu(v, '#0b0f2d', .6), [-.3, 0], [-.18, -.56], [.02, 0]);
}
function leegike(x, y, s, t = 0) {
  hele(x, y - s * .3, s * 2.6, METSORANZ, .5); c.lineCap = 'round'; c.strokeStyle = '#6a4630'; c.lineWidth = s * .16; for (const q of [-1, 1]) { c.beginPath(); c.moveTo(x - q * s * .5, y + s * .08); c.lineTo(x + q * s * .5, y - s * .1); c.stroke(); } c.lineCap = 'butt';
  const w = rahulik.matches ? 0 : Math.sin(t / 170) * .08; for (const [a, v] of [[1, '#ff7a30'], [.66, '#ffb05c'], [.36, '#fff0c0']]) { c.fillStyle = v; c.beginPath(); c.moveTo(x + w * s, y - s * 1.15 * a); c.bezierCurveTo(x + s * .55 * a, y - s * .5 * a, x + s * .42 * a, y, x, y); c.bezierCurveTo(x - s * .42 * a, y, x - s * .55 * a, y - s * .5 * a, x + w * s, y - s * 1.15 * a); c.fill(); }
}
/** Raske taust eraldi lõuendil: joonistatakse uuesti ainult siis, kui `voti`, lõuendi suurus või vaba ruum muutub. */
const METSTAUST = {}; function metstaust(voti, f) {
  const D = c.canvas.width / W, r = vaba(), v = [voti, c.canvas.width, c.canvas.height, r.x | 0, r.y | 0, r.h | 0].join(); if (METSTAUST.v !== v) { METSTAUST.v = v; const C = METSTAUST.C ||= document.createElement('canvas'); C.width = c.canvas.width; C.height = c.canvas.height; const k = C.getContext('2d'); k.setTransform(D, 0, 0, D, 0, 0); f(k, r); }
  c.drawImage(METSTAUST.C, 0, 0, W, H);
}
/** Väike Eesti kaart pildi nurgas: `L` on täpid [x, y, värv, raadius] riigi koordinaatides. Enne tuleb oodata laeMaakonnad(). Kõrgus on 0,69 × laius. */
const MINIKAART = {}; function minikaart(x, y, w, L, v = '#33407f') {
  const D = c.canvas.width / W, voti = [w, v, D].join(), s = w / 3760, X = a => (a - 365000) / 100 * s, Y = b => (6634000 - b) / 100 * s + w * .008;
  if (!MINIKAART[voti]) { const C = MINIKAART[voti] = document.createElement('canvas'); C.width = Math.ceil(w * D); C.height = Math.ceil(w * .72 * D); const k = C.getContext('2d'); k.scale(D, D); k.fillStyle = k.strokeStyle = v; k.lineWidth = .8; for (const q of MKD.k.flat()) { let a = 360000, b = 6370000; k.beginPath(); for (let i = 0; i < q.length; i += 2) k.lineTo(X(a += q[i] * 100), Y(b += q[i + 1] * 100)); k.closePath(); k.fill(); k.stroke(); } }
  const C = MINIKAART[voti]; c.drawImage(C, x, y, C.width / D, C.height / D); for (const [a, b, f = METSORANZ, r = MOB() ? 3.4 : 5] of L) kera(x + X(a), y + Y(b), r, f);
}
/** Lehe ühine algus: vastused nuppudele ja rippmenüüle ning ootamise ja vea tekst. `laadi()` tagastab andmed, `algus(D)` teeb lehe. */
async function metsaleht(laadi, algus, { nupp, valik: vali } = {}) {
  $('info').innerHTML = '<p class="ootab">Loading …</p>'; let D; try { D = await laadi(); } catch (e) { return viga($('info'), e); }
  await algus(D); $('info').addEventListener('click', e => { const b = e.target.closest('button'); if (b && nupp) nupp(b.dataset, b); }); $('info').addEventListener('change', e => { if (e.target.id === 'metsavalik') vali?.(e.target.value); });
}
