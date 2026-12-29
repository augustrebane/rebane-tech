// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Kodu ümbrus: ülevaade ja teemad (filtrid). Peatused ja ametlike allikate kohad `kodu`, hinnad `hinnad`, maja ja ehitused otse registritest
let V, O, H, W, T, L, D, S, P, m, siin, margid = [], jrk = 0, jagu = 'ulevaade', nyyd = {};
Object.assign(IKOON, {
  koik: '<path d="M4 4h7v7H4zm9 0h7v7h-7zM4 13h7v7H4zm9 0h7v7h-7z"/>',
  buss: '<path fill-rule="evenodd" d="M6 3h12a2 2 0 0 1 2 2v12a2 2 0 0 1-1 1.7V20a1 1 0 0 1-1 1h-1.500a1 1 0 0 1-1-1v-1h-7v1a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1v-1.300A2 2 0 0 1 4 17V5a2 2 0 0 1 2-2zm.5 3v6h11V6zm1 8a1.300 1.300 0 1 0 0 2.600 1.300 1.300 0 0 0 0-2.600zm9 0a1.300 1.300 0 1 0 0 2.600 1.300 1.300 0 0 0 0-2.600z"/>',
  rong: '<path fill-rule="evenodd" d="M8 2.5h8a3 3 0 0 1 3 3V15a3 3 0 0 1-2.500 3l2 3.500H16L14.500 19h-5L8 21.500H5.500l2-3.500A3 3 0 0 1 5 15V5.500a3 3 0 0 1 3-3zM7.500 6v5h9V6zM12 13a1.500 1.500 0 1 0 0 3 1.500 1.500 0 0 0 0-3z"/>',
  pood: '<path d="M2 3h3.300l.8 3H21l-2 8.500H8.200L8.700 17H19v2H7L4 5H2zM8.500 20a1.500 1.500 0 1 1 0 3 1.500 1.500 0 0 1 0-3zm8.500 0a1.500 1.500 0 1 1 0 3 1.500 1.500 0 0 1 0-3z"/>',
  laps: '<path fill-rule="evenodd" d="M12 3a9 9 0 1 1 0 18 9 9 0 0 1 0-18zM8.700 9a1.400 1.400 0 1 0 0 2.800 1.400 1.400 0 0 0 0-2.800zm6.600 0a1.400 1.400 0 1 0 0 2.800 1.400 1.400 0 0 0 0-2.800zM7 14a5.300 5.300 0 0 0 10 0z"/>',
  apteek: '<path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6z"/>', arst: '<path fill-rule="evenodd" d="M12 21C5 15.500 2.500 12 2.500 8.500A5 5 0 0 1 12 6a5 5 0 0 1 9.500 2.500C21.500 12 19 15.500 12 21zM11 8v2.500H8.500v2H11V15h2v-2.500h2.500v-2H13V8z"/>',
  pakk: '<path d="M12 2l9 4.300-3.600 1.800L8.500 3.700zM6.500 4.700l8.900 4.400L12 10.700 3 6.300zM2.500 8l8.500 4.200V22l-8.500-4.300zm19 0v9.700L13 22v-9.800z"/>',
  mang: '<path d="M11 3h2v2.200L20.500 21h-2.400L13 10v7h-2v-7L5.900 21H3.500L11 5.200zM9 17h6v2H9z"/>', raamat: '<path d="M11 6C9 4.500 6 4 2.500 4v14c3.500 0 6.500.5 8.500 2zm2 0c2-1.500 5-2 8.500-2v14c-3.500 0-6.500.5-8.500 2z"/>', sport: '<path d="M1.500 10.500h2V7H7v4h10V7h3.500v3.500h2v3h-2V17H17v-4H7v4H3.500v-3.500h-2z"/>', kultuur: '<path fill-rule="evenodd" d="M3 5h18v4.500a2.500 2.500 0 0 0 0 5V19H3v-4.500a2.500 2.500 0 0 0 0-5zm9 2.500l-1.300 3h-3l2.300 2-.9 3.200L12 14l2.900 1.700-.9-3.200 2.300-2h-3z"/>',
  kraana: '<path fill-rule="evenodd" d="M10 2h2v3h9v3h-3v4h-2V8h-4v11h2v3H6v-3h4V8H7v2H3V5h7z"/>', plaan: '<path fill-rule="evenodd" d="M4 3h11l5 5v13H4zm3 4v2h5V7zm0 5v2h10v-2zm0 4.500v2h10v-2z"/>', euro: '<path d="M18.500 5.300l-1.700 2.200A5 5 0 0 0 9.700 9.500H15l-.8 2H9v1h4.900l-.8 2H9.700a5 5 0 0 0 7.100 2l1.700 2.200A8 8 0 0 1 6.700 14.500H4l.8-2h1.400v-1H4l.8-2h1.900a8 8 0 0 1 11.800-4.200z"/>', kirves: '<path d="M12 2l6 8h-3l4.500 6H13v6h-2v-6H4.500L9 10H6z"/>',
});
/* Teemad: võti, nimi nupul, ikoon ja värv, mis on ka märkidel */
const JAOD = [['ulevaade', 'Overview', 'koik', '#2f3f8f'], ['maja', 'Housing', 'kodu', '#6a4fa0'], ['transport', 'Transport', 'buss', '#0a66a8'], ['poed', 'Shops', 'pood', '#1f7a3d'], ['lapsed', 'Children', 'laps', '#0a4fa8'], ['teenused', 'Services', 'apteek', '#b3263f'], ['vaba', 'Leisure', 'sport', '#0f6f6a'], ['turva', 'Safety', 'lukk', '#a63a2b'], ['tulevik', 'Future', 'kraana', '#9a4a12']];
const JAGU = Object.fromEntries(JAOD.map(j => [j[0], { nimi: j[1], ikoon: j[2], varv: j[3] }]));
/* Kohaliigid: ikoon, nimi ainsuses */
const LIIK = { pood: ['pood', 'Grocery shop'], lasteaed: ['laps', 'Nursery school'], kool: ['kool', 'School'], gymnaasium: ['kool', 'Upper secondary school'], apteek: ['apteek', 'Pharmacy'], arst: ['arst', 'Family doctor'], pakk: ['pakk', 'Parcel locker'], mang: ['mang', 'Playground'], sport: ['sport', 'Sports place'], raamat: ['raamat', 'Library'], kultuur: ['kultuur', 'Cultural centre'], suplus: ['suplus', 'Bathing place'], peatus: ['buss', 'Stop'], rong: ['rong', 'Railway station'], vari: ['vari', 'Shelter'] };
const SOIDUK = { b: 'bus', t: 'tram', r: 'train', l: 'ship' };
let vordlus = []; try { vordlus = JSON.parse(sessionStorage.getItem('vordlus')) || []; jagu = JAGU[sessionStorage.getItem('jagu')] ? sessionStorage.getItem('jagu') : jagu; } catch { /* salvestus keelatud */ }
const sama = a => z => z.t === a.t && (z.x === undefined || z.x === a.x);
const jata = (k, v) => { try { sessionStorage.setItem(k, v); } catch { /* salvestus keelatud */ } };
const SONA = { ehitus: ['building site', 'building sites'], planeering: ['plan', 'plans'], maja: ['house', 'houses'], raie: ['felling', 'fellings'], kortermaja: ['block of flats', 'blocks of flats'], tehing: ['sale', 'sales'], liin: ['line', 'lines'], toidupood: ['grocery shop', 'grocery shops'], vargus: ['theft', 'thefts'] };
const mitu = (n, uks, palju) => `${nf(n)} ${n === 1 ? (SONA[uks] || [uks])[0] : (SONA[uks] || [0, palju])[1]}`;
/** Tänavaid mööda on tee umbes kolmandiku pikem kui linnulennult; kõndides läbib minutis umbes 80 m. */
const jalgsi = d => d <= 2500 ? `, about ${Math.max(1, Math.round(d * 1.3 / 80))} min walk` : '';
/** Failis on x vahena eelmisest reast: nii on see poole väiksem. */
const lahti = (v, n) => { const R = []; for (let i = 0, x = 0; i < v.length; i += n) { x += v[i]; R.push([x, ...v.slice(i + 1, i + n)]); } return R; };
/** Politsei ruut, kuhu koht jääb: 500 m, hõredamas kohas 1 km. */
function vargused(x, y) {
  const km = V.k.get(`1000,${Math.floor(x / 1000)},${Math.floor(y / 1000)}`), k = km ? 1000 : 500, r = km || V.k.get(`500,${Math.floor(x / 500)},${Math.floor(y / 500)}`) || [0, 0, 0];
  return { k, x: Math.floor(x / k) * k, y: Math.floor(y / k) * k, ratas: r[0], kodu: r[1], muu: r[2], kokku: r[0] + r[1] + r[2] };
}
/** „Tartu maakond, Tartu linn, Tartu linn, Vanemuise tn 35" -> „Vanemuise tn 35, Tartu linn". */
const aadress = s => [...new Set(s.split(', '))].filter(o => !o.endsWith(' maakond')).reverse().join(', ');
/** Sama liiki kohad kauguse järgi. Samanimelised lähestikku (hoone ja punkt) loeme üheks. */
function leia(liik, a) {
  const R = (S[liik] || []).map(z => ({ liik, x: z[0], y: z[1], n: z[2].replace(/^Perearst, /, 'Family doctor, ').replace(/^Lasteaed(?=, |$)/, 'Nursery school'), d: Math.hypot(z[0] - a.x, z[1] - a.y) })).sort((p, q) => p.d - q.d).slice(0, 60);
  return R.filter((z, i) => !R.slice(0, i).some(q => q.n === z.n && Math.hypot(q.x - z.x, q.y - z.y) < 120));
}
/** Peatused nime ja liigi järgi koos: mõlema suuna väljumised kokku. */
function peatused(a, r, rong) {
  const G = new Map(); for (const [x, y, n, t, v, l] of T) { const d = Math.hypot(x - a.x, y - a.y); if (d > r || t.includes('r') !== !!rong) continue; const k = n + '|' + (rong ? 'r' : ''), g = G.get(k); if (!g || Math.hypot(g.x - x, g.y - y) > 600 && d < g.d) { G.set(k, { liik: rong ? 'rong' : 'peatus', x, y, n, d, v, t: new Set(t), l: new Set(l.split(' ').filter(Boolean)) }); continue; } g.v += v; for (const q of t) g.t.add(q); for (const q of l.split(' ')) if (q) g.l.add(q); if (d < g.d) Object.assign(g, { x, y, d }); }
  return [...G.values()].sort((p, q) => p.d - q.d);
}
const lahimad = (R, a, xi) => R.map(z => ({ n: z[0], a: z[1], x: z[xi], y: z[xi + 1], d: Math.hypot(z[xi] - a.x, z[xi + 1] - a.y) })).sort((p, q) => p.d - q.d);
function veed(a) { const n = [norm(a.asula || ''), norm(a.kov || '')]; return W.filter(x => x.p.some(p => { const q = p.split(',').map(norm); return q[0] === n[0] && (!q[1] || q[1] === n[1]) || q[0] === n[1] || !n[0] && q[1] === n[1]; })).sort((x, y) => y.t - x.t); }
/** Tallinna asum või Tartu linnaosa, kuhu koht jääb. */
function asumOn(a) {
  const [, nimi, kood] = P.reduce((b, [n, k, v]) => { if (b) return b; let x = 0, y = 0, sees = false; const Q = []; for (let i = 0; i < v.length; i += 2) Q.push([x += v[i], y += v[i + 1]]); for (let i = 0, j = Q.length - 1; i < Q.length; j = i++) if (Q[i][1] > a.y !== Q[j][1] > a.y && a.x < (Q[j][0] - Q[i][0]) * (a.y - Q[i][1]) / (Q[j][1] - Q[i][1]) + Q[i][0]) sees = !sees; return sees ? [1, n, k] : null; }, null) || []; return nimi && { nimi, kood };
}
/** Hind võimalikult lähedalt: asum või küla, siis linnaosa, siis linn või vald. Maja hinnal on enne valda vahel veel sama küla kolm aastat (D.maja3): terve valla hind võib küla omast mitu korda erineda.
    `lai` ütleb, et hind käib terve linna või valla kohta; siis ei näita me seda selle koha hinnana. */
function hinnad(a) {
  if (!D) return null; const u = asumOn(a), R = [[u && (D.asum[u.kood] || D.kov[u.kood]), u?.nimi], [D.koht[`${a.asula}|${a.kov}`], a.asula], [D.kov[a.asula], a.asula], [D.kov[a.kov], a.kov]].filter(r => r[0]);
  const korter = R.find(r => r[0][1]), kov = D.kov[a.kov], lai = koht => koht === a.kov && !!a.asula && a.asula !== a.kov, voti = `${a.asula}|${a.kov}`,
    eramu = [[u && D.asum[u.kood], u?.nimi, u && D.maja3?.asum[u.kood]], [D.koht[voti], a.asula, D.maja3?.koht[voti]], [u && D.kov[u.kood], u?.nimi], [D.kov[a.asula], a.asula], [kov, a.kov]].map(([r, koht, kolm]) => r?.[3] ? { h: r[3], n: r[4], koht, aastaid: 1 } : kolm && { h: kolm[0], n: kolm[1], koht, aastaid: 3 }).find(Boolean), g = R.find(r => r[0][5]); return { lugu: g && { h: g[0][1], a: g[0][5], koht: g[1] }, korter: korter && { n: korter[0][0], h: korter[0][1], v: korter[0][2], koht: korter[1], lai: lai(korter[1]) }, eramu: eramu && { ...eramu, lai: lai(eramu.koht) }, kov: kov?.[1] && korter?.[1] !== a.kov ? kov[1] : 0 };
}
const vanus = y => [1939, 1970, 1990, 2000, 2010, 2015, 2020, 2025].findIndex(x => y <= x), AJANIMI = ['before 1940', '1940–1970', '1971–1990', '1991–2000', '2001–2010', '2011–2015', '2016–2020', '2021–2025'];
/* ---- Hinna käik ---- */
const muutus = (uus, vana) => { const p = Math.round((uus / vana - 1) * 100); return `${p > 0 ? '+' : p < 0 ? '−' : ''}${Math.abs(p)}%`; };
/** Aastate read: [aasta, hind], viimane on viimased 12 kuud. Aastat, kus tehinguid oli alla 20, siin ei ole. */
const kaik = g => [...g.a.map((h, i) => [D.lugu_alates + i, h]), [+D.kuni.slice(0, 4), g.h]].filter(r => r[1]);
const HV = 54;      // vasak äär hinnasiltide jaoks
function hinnaPilt(g) {
  const L = kaik(g), W = Math.max(250, Math.min(420, $('info').clientWidth || 350)), H = 190, a0 = L[0][0], a1 = L.at(-1)[0], max = Math.max(...L.map(r => r[1])) * 1.06, x = a => HV + (a - a0) / (a1 - a0) * (W - HV - 8), y = h => H - 24 - h / max * (H - 40), samm = [250, 500, 1000, 2000, 4000].find(s => max / s <= 5), T = Array.from({ length: Math.floor(max / samm) }, (_, i) => (i + 1) * samm), keskel = a0 + Math.round((a1 - a0) / 2);
  return `<div class="hinnapilt" id="hinnapilt" tabindex="0" role="img" aria-label="Price of a flat per square metre: ${L[0][0]}: ${nf(L[0][1])} €, now ${nf(g.h)} €"><p aria-live="polite"></p><svg viewBox="0 0 ${W} ${H}" width="100%" aria-hidden="true">${T.map(h => `<path class="vork" d="M${HV} ${y(h)}H${W - 4}"/><text x="${HV - 7}" y="${y(h) + 4}" text-anchor="end">${nf(h)}\u00a0€</text>`).join('')}
    <path class="joon" d="M${L.map(([a, h]) => `${x(a).toFixed(1)} ${y(h).toFixed(1)}`).join('L')}"/><circle cx="${x(a1)}" cy="${y(g.h)}" r="4.5"/>
    ${[[a0, x(a0), 'start'], a1 - a0 > 5 && [keskel, x(keskel), 'middle'], [a1, W - 4, 'end']].filter(Boolean).map(([a, k, s]) => `<text x="${k}" y="${H - 6}" text-anchor="${s}">${a}</text>`).join('')}<g class="osuti" hidden><path d="M0 8V${H - 24}"/><circle r="5"/></g></svg></div>`;
}
/** Sõrme või hiire all oleva aasta hind. */
function hinnaOsuti(g) {
  const e = $('hinnapilt'); if (!e) return; const L = kaik(g), o = e.querySelector('.osuti'), svg = e.querySelector('svg'), W = svg.viewBox.baseVal.width, a0 = L[0][0], a1 = L.at(-1)[0], max = Math.max(...L.map(r => r[1])) * 1.06; let i = L.length - 1;
  const naita = k => { i = Math.max(0, Math.min(L.length - 1, k)); const [a, h] = L[i]; o.hidden = false; o.removeAttribute('hidden'); o.setAttribute('transform', `translate(${HV + (a - a0) / (a1 - a0) * (W - HV - 8)} 0)`); o.lastChild.setAttribute('cy', 190 - 24 - h / max * 150); e.firstChild.innerHTML = `<b>${i === L.length - 1 ? 'Last 12 months' : a}</b> ${nf(h)}\u00a0€`; };
  const kust = v => { const b = svg.getBoundingClientRect(), a = a0 + ((v.clientX - b.left) / b.width * W - HV) / (W - HV - 8) * (a1 - a0); naita(L.reduce((m, r, j) => Math.abs(r[0] - a) < Math.abs(L[m][0] - a) ? j : m, 0)); };
  svg.addEventListener('pointermove', kust); svg.addEventListener('pointerdown', kust); e.addEventListener('keydown', v => { const s = { ArrowLeft: -1, ArrowRight: 1 }[v.key]; if (s) { v.preventDefault(); naita(i + s); } }); naita(i);
}
function hinnaOsa(r) {
  const g = r.hind?.lugu; if (!g) return ''; const L = kaik(g), a = +D.kuni.slice(0, 4), M = [[5, 'five'], [10, 'ten']].map(([n, t]) => { const v = L.find(q => q[0] === a - n); return v && `<b>${muutus(g.h, v[1])}</b> in ${t} years`; }).filter(Boolean);
  return `<h2>${r.ehr?.tyyp === 'eramu' ? 'Flat prices by year' : 'Price by year'}</h2><p>${esc(g.koht)}${M.length ? ': ' + M.join(', ') : ''}.</p>${hinnaPilt(g)}<p class="mut">The price is the median of sales. We only show years with at least 20 sales.</p>`;
}
/* ---- Kraanivesi ---- */
const NAITAJA = { 'Escherichia coli': 'E. coli', 'Soole enterokokid': 'intestinal enterococci', 'Coli-laadsed bakterid': 'coliform bacteria', Raud: 'iron', Mangaan: 'manganese', Nitraat: 'nitrate', Nitrit: 'nitrite', Ammoonium: 'ammonium', Fluoriid: 'fluoride', Kloriid: 'chloride', Sulfaat: 'sulphate', Naatrium: 'sodium', Plii: 'lead' };
/** Asula veevärgid viimase aasta proovide järgi. Vanema proovi põhjal ei ütle, kas vesi on praegu korras. */
function veeOsa(r) {
  const a = r.a, vana = new Date(Date.now() - 365 * 864e5).toISOString().slice(0, 10), viide = ` <a href="../vesi/en.html#${encodeURIComponent([a.asula, a.kov, a.mk].join('|'))}">See the tests</a>`; if (!r.w.length) return fakt('tilk', '#0b6e84', 'Tap water', 'The data has no public water supply tests for this settlement.');
  const paha = r.w.map(x => ({ x, N: Object.entries(x.a).filter(([, q]) => !q[3] && q[0] >= vana) })).filter(z => z.N.length), varske = r.w.filter(x => x.l >= vana), mitmes = r.w.length > 1 ? ` This settlement has ${r.w.length} water supplies and we do not know which one serves this house.` : '';
  if (paha.length) { const { x, N } = paha[0]; return fakt('tilk', '#0b6e84', 'A sample did not meet the requirements', `${esc(x.n)}: did not meet the requirements for ${esc(N.map(([n, q]) => `${NAITAJA[n] || n} (${kp(q[0])})`).join(', '))}.${mitmes}${viide}`); }
  if (varske.length === r.w.length) return fakt('tilk', '#0b6e84', 'Samples met the requirements', `${esc(r.w[0].n)}: last sample ${kp(r.w[0].l)}.${mitmes}${viide}`);
  return fakt('tilk', '#0b6e84', 'No recent sample', `${esc((r.w.find(x => x.l < vana)).n)}: the last sample is from ${kp(r.w.find(x => x.l < vana).l)}. A sample this old cannot tell whether the water is fine now.${mitmes}${viide}`);
}
/** Kõik, mis selle koha kohta kohe teada on; aeglasemad osad (maja, ehitused) lisanduvad hiljem. */
function arvuta(a) {
  const o = O.read.filter(p => p[2] > O.aasta - 5 && Math.hypot(p[0] - a.x, p[1] - a.y) <= 500), r = { a, v: vargused(a.x, a.y), o, oj: o.filter(p => p[4] & 3).length, h: lahimad(H, a, 2)[0], w: veed(a), hind: hinnad(a) };

  r.suplus = L.map(s => ({ liik: 'suplus', n: s.n, x: s.xy[0], y: s.xy[1], d: Math.hypot(s.xy[0] - a.x, s.xy[1] - a.y) })).sort((p, q) => p.d - q.d).slice(0, 5);
  for (const k of ['pood', 'kool', 'gymnaasium', 'lasteaed', 'apteek', 'arst', 'pakk', 'sport', 'raamat', 'kultuur', 'mang']) r[k] = leia(k, a); r.mang = r.mang.filter(z => z.d <= 5000); r.gymnaasium = r.gymnaasium.filter(z => z.d <= 10000);
  r.peatus = peatused(a, 1000); if (!r.peatus.length) r.peatus = peatused(a, 12000).slice(0, 3); r.rong = peatused(a, 40000, true).slice(0, 2);
  return r;
}
const kilomeetris = R => R.filter(z => z.d <= 1000).length;
/* ---- Paneeli osad ---- */
const LOETELU = [];
/** Loendi rida: vajutus näitab kohta kaardil. */
const kirje = (z, lisa = '', paremal = '') => { const i = LOETELU.push(z) - 1; return `<li><button type="button" data-i="${i}"><b>${esc(z.n)}</b><small>${z.d < 15 ? 'right here' : vm(z.d) + jalgsi(z.d)}${lisa ? `<br>${lisa}` : ''}</small>${paremal ? `<u>${paremal}</u>` : ''}</button></li>`; };
/** Koht, mille hüpikaken on kaardil lahti; paneelis on sama koha rida esile tõstetud. Kaardikihi objekt viitab kohale numbriga `o`. */
let esil = null; const KOHAD = [], kohaViit = z => z.viit ??= KOHAD.push(z) - 1, esilega = (L, R) => esil && R.includes(esil) && !L.includes(esil) ? [...L, esil] : L;
const TEEMA = { peatus: 'transport', pood: 'poed', kool: 'lapsed', gymnaasium: 'lapsed', lasteaed: 'lapsed', apteek: 'teenused', arst: 'teenused', suplus: 'vaba', sport: 'vaba', raamat: 'vaba', kultuur: 'vaba', mang: 'lapsed' };
/** Esil oleva koha rida: ülevaates teema rida, liini vaates peatus, turvalisuse all õnnetuste või varjumiskoha lõik, mujal loendi rida. */
const esilRida = () => { const q = v => $('info').querySelector(v); if (!esil) return null; if (esil.peatusNr >= 0) return q(`[data-p="${esil.peatusNr}"]`); if (jagu === 'ulevaade') return q(`[data-jagu="${TEEMA[esil.liik]}"]`); if (jagu === 'turva') return [...$('info').querySelectorAll('.fakt')].at(esil.liik === 'vari' ? -1 : 0); const i = LOETELU.indexOf(esil); return i < 0 ? null : q(`[data-i="${i}"]`); };
function margista(keri) {
  $('info').querySelector('[aria-current]')?.removeAttribute('aria-current'); $('info').querySelector('.lahemalt')?.remove(); if (!esil) { $('valitudmaja')?.remove(); return; } const e = esilRida(); if (!e) return; e.setAttribute('aria-current', 'true');
  if (e.dataset.i && (esil.kood || esil.u !== undefined)) { e.insertAdjacentHTML('afterend', `<div class="lahemalt" aria-live="polite">${esil.lugu || '<p class="mut">Asking the register for more …</p>'}</div>`); if (!esil.lugu) lahemalt(esil); } if (!keri) return;
  const s = document.querySelector('.sisu'), S = s.getBoundingClientRect(), b = (e.dataset.i ? e.parentNode : e).getBoundingClientRect(), y = b.top - S.top, h = lai.matches ? S.height : Math.min(S.height, parseFloat(document.documentElement.style.getPropertyValue('--h')) - (S.top - $('leht').getBoundingClientRect().top)); // telefonis võib leht alles liikuda, loeb lõplik kõrgus
  if (y < 14 || y + b.height > h - 34) s.scrollTo({ top: Math.max(0, s.scrollTop + y - Math.max(18, Math.min(56, h - 34 - b.height))), behavior: rahulik.matches ? 'auto' : 'smooth' });
}
/** Kutsu kohe pärast hüpikakna avamist. Kui kohta paneelis veel ei ole, joonistab paneeli koos sellega; akna sulgemisel kaob ka märgistus. */
function esile(z) { if (!z) return; esil = z; hypik.on('close', () => { if (esil === z) { esil = null; margista(); } }); if (!esilRida()) joonista(); margista(true); }
/** Kaugemaid kui 10 km näitab ainult siis, kui lähemal on alla kolme. */
const loend = (pea, R, n, tyhi, f = kirje) => `<h2>${pea}</h2>${R.length ? `<ul class="kohad">${esilega(R.filter((z, i) => i < 3 || z.d <= 10000).slice(0, n), R).map(z => f(z)).join('')}</ul>` : `<p class="mut">${tyhi}</p>`}`;
/** Kui kooli või lasteaia kohal ehitatakse uut koolimaja, on kool selle aja tihti asenduspinnal. */
const oppekoht = (r, z) => kirje(z, r.ehitus?.pooleli?.some(p => /kool|lasteaed|õppe|school|teaching/i.test(p.s) && Math.hypot(p.x - z.x, p.y - z.y) < 60) ? 'A new building is under construction here, so it may be somewhere else for now' : '');
/** Osa, mida ei näita, kui kohti ei ole. */
const kohaOsa = (pea, R, n) => R.length ? loend(pea, R, n, '') : '';
const vastus = (suur, vaike = '') => `<p class="suur">${suur}${vaike ? `<small>${vaike}</small>` : ''}</p>`;
const lingid = L => `<div class="lingid">${siia(siin, L)}</div>`;
/** Väikseid poode kontrollitud nimekirjades ei ole, seega on poode vähemalt nii palju. */
const poode = r => { const n = kilomeetris(r.pood); return n ? `Within 1 km there are at least ${mitu(n, 'toidupood', 'toidupoodi')}.` : 'There is no large chain shop within 1 km.'; };
const lah = (R, tekst) => R[0] ? `${tekst} ${vm(R[0].d)}` : '';
/** Ülevaate rida: teema tähtsaim teadmine, vajutus avab teema. */
const rida = (k, suur, vaike, klass = '') => `<li><button type="button" data-jagu="${k}" style="--v:${JAGU[k].varv}"><i><svg viewBox="0 0 24 24" aria-hidden="true">${IKOON[JAGU[k].ikoon]}</svg></i><span><b class="${klass}">${suur}</b><small>${vaike}</small></span><svg class="edasi" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button></li>`;
/** Vaba aja lühikokkuvõte: lähim spordikoht ees, siis muu. */
const vabaPea = r => r.sport[0] ? [`Sports place ${vm(r.sport[0].d)}`, loetle(lah(r.raamat, 'Library'), lah(r.kultuur, 'cultural centre'), lah(r.suplus, 'bathing place'))] : [`Bathing place ${vm(r.suplus[0].d)}`, esc(r.suplus[0].n) + '.'];
const loetle = (...L) => { const t = L.filter(Boolean).join(', '); return t && t[0].toUpperCase() + t.slice(1) + '.'; };
/** Korteri hinna muutus viie aastaga; vähese müügi puhul seda ülevaates ei näita, sest hind kõigub palju. */
const viisTekst = h => { const v = h?.lugu && kaik(h.lugu).find(q => q[0] === +D.kuni.slice(0, 4) - 5); return v && h.lugu.n >= 60 && `price in five years ${muutus(h.lugu.h, v[1])}`; };
/** Hind käib maja järgi: kortermajas korteri ja eramus kogu maja hind. Kui maja liiki ei tea või see ei ole selge (näiteks paarismaja), sobivad mõlemad. */
const majaLiik = t => /üksikelamu|^eramu|suvila/i.test(t) ? 'eramu' : /kolme või enama korteriga|^korter|ühiselamu/i.test(t) ? 'korter' : /elamu/i.test(t) || !t ? '' : 'muu';
const linnOn = n => /linn$/i.test(n), majaEnne = h => !!h?.eramu && !h.eramu.lai && (!h.korter || h.korter.lai); // maja liiki ei tea: ees on see hind, mis on selle koha oma
/** Maja hind lausena. Kui külas endas müüdi alla viie maja, ütleme selle otse välja ega pane terve valla hinda selle koha hinnaks. */
const majaHind = (M, a) => M.lai ? vastus('No house price for this place', `${esc(a.asula)}: fewer than five private houses were sold in three years, and the agency does not publish a price for so few. ${linnOn(M.koht) ? 'In the whole city,' : 'In the whole municipality,'} a private house with land usually cost ${nf(M.h)} € (${esc(M.koht)}, ${mitu(M.n, 'tehing', 'tehingut')} in a year), but prices differ several times from place to place.`) : vastus(`${nf(M.h)} €`, `${M.aastaid === 3 ? 'This is the usual price of a private house with land sold over the past three years:' : 'This is the usual price of a private house with land sold over the past year:'} ${esc(M.koht)}, ${mitu(M.n, 'tehing', 'tehingut')}.`);
const korteriHind = (k, a) => k.lai ? vastus('No flat price for this place', `${esc(a.asula)}: fewer than five flats were sold in a year, and the agency does not publish a price for so few. ${linnOn(k.koht) ? 'In the whole city,' : 'In the whole municipality,'} a square metre of flat usually cost ${nf(k.h)} € (${esc(k.koht)}, ${mitu(k.n, 'tehing', 'tehingut')} in a year), but prices differ several times from place to place.`) : '';
const hindTekst = (h, tyyp) => { const maja = h?.eramu && tyyp !== 'korter' && (h.eramu.lai ? `${linnOn(h.eramu.koht) ? 'In the whole city,' : 'In the whole municipality,'} a house usually costs ${nf(h.eramu.h)} €` : `House price about ${nf(h.eramu.h)} €`), korter = h?.korter && (h.korter.lai ? `${linnOn(h.korter.koht) ? 'In the whole city,' : 'In the whole municipality,'} a square metre of flat costs ${nf(h.korter.h)} €` : `Flat per square metre: ${nf(h.korter.h)} €`); return (tyyp === 'eramu' || !tyyp && majaEnne(h) ? maja || korter : korter || maja) || ''; };
const varguseHinnang = r => { const t = V.tavaline[r.a.kov]?.[r.v.k === 500 ? 0 : 2]; const n = r.v.kokku, palju = t != null && n > Math.max(3, t * 1.5), linn = linnOn(r.a.kov); return { t, palju, lause: t == null ? '' : palju || n * 1.5 < t ? `${palju ? linn ? 'More than elsewhere in the city:' : 'More than elsewhere in the municipality:' : linn ? 'Fewer than elsewhere in the city:' : 'Fewer than elsewhere in the municipality:'} a residential area of the same size usually has ${nf(t)}.` : `${linn ? 'Elsewhere in the city, a residential area of the same size usually has' : 'Elsewhere in the municipality, a residential area of the same size usually has'} ${nf(t)}.` }; };
const OSA = {
  ulevaade(r) {
    const e = r.ehr, b = r.peatus[0], t = varguseHinnang(r), E = r.ehitus;
    return `<ul class="read">${rida('maja', e?.aasta ? `In the register: from ${e.aasta}` : e?.reg ? 'Year of the house unknown' : hindTekst(r.hind, e?.tyyp) || 'House and price', `${esc(loetle(e?.algus))} ${loetle((e?.aasta || e?.reg) && hindTekst(r.hind, e.tyyp), e?.tyyp !== 'eramu' && viisTekst(r.hind))}`.trim() || 'Data about the house and local prices.')}
    ${rida('transport', b ? `Stop ${vm(b.d)}` : 'No stop nearby', b ? `${esc(b.n)}, on a working day ${mitu(b.v, 'departure', 'departures')}.` : lah(r.rong, 'To the railway station:') + '.')}
    ${rida('poed', `Grocery shop ${vm(r.pood[0].d)}`, `${esc(r.pood[0].n)}. ${poode(r)}`)}
    ${rida('lapsed', `School ${vm(r.kool[0].d)}`, loetle(lah(r.lasteaed, 'Nursery school')))}
    ${rida('teenused', `Pharmacy ${vm(r.apteek[0].d)}`, loetle(lah(r.arst, 'Family doctor'), lah(r.pakk, 'parcel locker')))}
    ${rida('vaba', ...vabaPea(r))}
    ${rida('turva', `${mitu(r.v.kokku, 'vargus', 'thefts')} in two years`, `${t.lause} ${r.o.length ? `Traffic accidents in five years: ${nf(r.o.length)}.` : 'There were no traffic accidents in five years.'}`.trim(), t.palju ? 'palju' : '')}
    ${rida('tulevik', E ? E.viga ? 'What is coming here?' : E.veel ? 'Checking construction …' : E.pooleli.length ? mitu(E.pooleli.length, 'ehitus', 'ehitust') : 'Nothing under construction' : 'Checking construction …', E && !E.viga && !E.veel ? `Within 1 km. ${loetle(E.plaanis.length && `Also planned: ${mitu(E.plaanis.length, 'maja', 'maja')}`, !E.menViga && `${mitu(E.plaanid.length, 'planeering', '')} in force`)}` : 'Building Register and plans.')}</ul>
    <button type="button" id="lisa" class="nupp vaikne vordle">${vordlus.some(sama(siin)) ? 'In comparison' : 'Add to comparison'}</button><div id="vordlus"></div><h2 class="veel">More about this place</h2>${lingid(['vanad', 'fotod', 'majad', 'paike', 'maasees', 'maapind', 'vaade', 'loomad', 'parand', 'oo', 'virmalised', 'saared'])}`;
  },
  maja(r) {
    const h = r.hind, k = h?.korter, e = r.ehr, i = e?.aasta ? vanus(e.aasta) : -1, sama = k && i >= 0 ? k.v[i] : 0, max = k ? Math.max(...k.v) : 0, a = r.a, M = h?.eramu, eramu = M && (e?.tyyp === 'eramu' || !e?.tyyp && majaEnne(h)), laeb = r.ehr === undefined && a.maja;
    return (eramu ? majaHind(M, a) + (k ? `<p>A square metre of flat costs ${k.lai ? linnOn(k.koht) ? 'in the whole city' : 'in the whole municipality' : 'around here'} ${nf(k.h)} €.</p>` : '') : k?.lai ? korteriHind(k, a) : k ? vastus(`${nf(k.h)} € per square metre`, `This is the usual price of flats sold over the past year: ${esc(k.koht)}, ${mitu(k.n, 'tehing', 'tehingut')}.${h.kov ? ` ${esc(a.kov)}: ${nf(h.kov)} €.` : ''}${sama ? ` In houses of the same age (${AJANIMI[i]}) ${nf(sama)} €.` : ''}`) : D ? vastus('No price for flats', 'Fewer than five flats were sold in this area over the year. With so few sales the Board does not publish a price.') : '')
      + (k && !k.lai && k.v.filter(Boolean).length > 1 ? `<h2>${eramu ? 'Flat price per square metre by age of house' : 'Price by age of house'}</h2><table class="hinnaread ajajargud"><tbody>${k.v.map((v, j) => v ? `<tr${j === i ? ' class="see"' : ''}><th scope="row">${AJANIMI[j]}</th><td><s style="--w:${v / max};background:${ajaVarv(j)}"></s></td><td>${nf(v)} €</td></tr>` : '').join('')}</tbody></table><p class="mut">The houses on the map have the same colours. Tap a house to see its year in the building register.</p>` : '')
      + ehitusOsa(r) + hinnaOsa(r) + (M && !eramu && !laeb && (!e?.tyyp || e.tyyp === 'muu' && !k) ? fakt('kula', '#51407a', `${nf(M.h)} €`, `was the usual price of a private house with land: ${esc(M.koht)}, ${mitu(M.n, 'tehing', 'tehingut')} ${M.aastaid === 3 ? 'over the past three years' : 'over the past year'}.${M.lai ? ` The price is for ${linnOn(M.koht) ? 'the whole city' : 'the whole municipality'} and the price here may be quite different.` : ''}`) : '')
      + (e ? fakt('kodu', '#6a4fa0', e.aasta || (e.reg ? 'Year unknown' : 'This house'), `${e.aasta ? 'is the year of first use in the building register. For an old house it may be approximate or the year of a later restoration. ' : e.reg ? `The register says ${e.reg}, but very many neighbours have the same year there. The real age is probably different. ` : ''}${esc(e.algus)}.${e.read.length ? ' ' + esc(e.read.join(' ')) : ''}`) : r.ehr === undefined && a.maja ? '<p class="mut">Loading data from the Building Register …</p>' : '')
      + veeOsa(r)
      + (a.asula && !a.asula.endsWith('linnaosa') ? fakt('kula', '#2c5a3f', esc(a.asula), `<a href="../kula/en.html#${encodeURIComponent(a.asula + '|' + a.kov)}">Where does this name come from?</a>`) : '') + (D ? `<p class="mut">The price is the median of sales in the area, not the price of this house. Old homes in need of repair are counted too. Sales ${kp(D.alates)}–${kp(D.kuni)}.</p>` : '') + lingid(['majad', 'paike', 'vanad', 'maasees']);
  },
  transport(r) {
    if (liinOn(r)) return liiniVaade(r);
    const b = r.peatus, k = new Set(b.flatMap(z => [...z.l])).size;
    const soit = z => kirje(z, `${[...z.t].map(t => SOIDUK[t]).join(', ')}${z.l.size ? ` ${esc([...z.l].slice(0, 9).join(', '))}${z.l.size > 9 ? ' …' : ''}` : ''}`, `<strong>${nf(z.v)}</strong>departures`);
    return vastus(b[0] ? `Stop ${vm(b[0].d)}` : 'No stop', b[0] ? b[0].d <= 1000 ? `${esc(b[0].n)}. Lines stopping within 1 km: ${mitu(k, 'liin', 'liini')}.` : 'There is no stop within 1 km.' : 'There is no stop within 12 km.')
      + liinideOsa(r) + loend('Stops', b, 4, 'No stops nearby.', soit) + loend('Train', r.rong, 2, 'No railway station within 40 km.', soit) + `<p class="mut">Departures are from the timetable of an ordinary working day, ${kp(T.paev)}, both directions together.</p>`;
  },
  poed: r => vastus(`Grocery shop ${vm(r.pood[0].d)}`, poode(r)) + loend('Nearest grocery shops', r.pood, 8, '') + '<p class="mut">We show Coop, Grossi, Lidl, Maxima, Rimi and Selver shops. Smaller shops are not here because we could not verify their data.</p>',
  lapsed: r => vastus(`School ${vm(r.kool[0].d)}`, loetle(lah(r.lasteaed, 'Nursery school'))) + loend('Schools', r.kool, 3, '', z => oppekoht(r, z)) + kohaOsa('Upper secondary schools, grades 10–12', r.gymnaasium, 2) + lingid(['koolitee']) + loend('Nursery schools', r.lasteaed, 5, '', z => oppekoht(r, z)) + kohaOsa('Playgrounds', r.mang, 4) + `<p class="mut">${r.mang.length ? 'Playground data comes from the City of Tartu.' : 'For now we show playgrounds only in Tartu, because we could not get up-to-date data for other places.'}</p>` + '<p class="mut">The city or municipality decides which school a child gets, and it may not be the nearest one.</p><p class="mut">We show schools and nursery schools whose location is confirmed by the education or building register. Some may therefore be missing.</p>',
  teenused: r => vastus(`Pharmacy ${vm(r.apteek[0].d)}`, loetle(lah(r.arst, 'Family doctor'), lah(r.pakk, 'parcel locker'))) + loend('Pharmacies', r.apteek, 3, '') + loend('Family doctors', r.arst, 3, '') + loend('Parcel lockers', r.pakk, 4, '') + '<p class="mut">We show Omniva, Smartpost and Venipak (including uDrop) parcel lockers. We could not confirm the DPD data.</p>',
  vaba: r => vastus(...vabaPea(r)) + kohaOsa('Sport', r.sport, 6) + kohaOsa('Libraries', r.raamat, 3) + kohaOsa('Cultural and village centres', r.kultuur, 3) + loend('Swimming', r.suplus, 3, '')
    + (S.seisud?.raamat ? `<p class="mut">Sports places come from the Estonian Sports Register: those updated since ${kp(S.seisud.sport)}. A school hall or stadium may not be open to everyone.</p><p class="mut">Libraries and cultural centres come from the Estonian Land and Spatial Development Board, as of ${kp(S.seisud.raamat)}.</p>` : '') + lingid(['suplus', 'matk', 'loomad', 'parand']),
  turva(r) {
    const v = r.v, { palju, lause } = varguseHinnang(r), n = r.o.length;
    return vastus(`<span class="${palju ? 'palju' : ''}">${mitu(v.kokku, 'vargus', 'thefts')} in two years</span>`, `That is how many there were in the square marked on the map, with sides of ${v.k === 500 ? '500 m' : '1 km'}. ${lause}`) + (v.kokku ? `<div class="kolm"><div><b>${nf(v.kodu)}</b>from homes, cellars or stairwells</div><div><b>${nf(v.ratas)}</b>bicycles or mopeds</div><div><b>${nf(v.muu)}</b>from elsewhere</div></div>` : '')
      + fakt('auto', '#c8102e', `${mitu(n, 'traffic accident', 'traffic accidents')} in five years`, `Within 500 m. We count those in which someone was injured or killed.${n ? ` Red dot: with a pedestrian or cyclist (${nf(r.oj)}). Grey dot: other accident (${nf(n - r.oj)}).` : ''}`, 'sonaga') + fakt('vari', '#3c5c46', vm(r.h.d), `to the nearest public shelter: ${esc(r.h.n)}, ${esc(aadress(r.h.a))}.`);
  },
  tulevik(r) {
    const E = r.ehitus; if (!E) return '<p class="mut">Checking the Building Register and plans …</p>'; if (E.viga) return `${vastus('The register is not responding', 'Construction data comes straight from the Land and Spatial Development Board.')}<button type="button" class="nupp" id="uuesti">Try again</button>`;
    const R = E.pooleli, maja = z => kirje(z, ehitusRida(z));
    return vastus(E.veel ? 'Looking for construction …' : R.length ? mitu(R.length, 'ehitus', 'ehitust') : 'Nothing under construction', E.veel ? 'The first ones are already here. The building register may add more.' : `Within 1 km. ${loetle(E.plaanis.length && `Planned: ${mitu(E.plaanis.length, 'maja', 'maja')}`, !E.menViga && mitu(E.plaanid.length, 'planeering', ''), E.raie && `logging permits ${nf(E.raie)}`)}`) + (R.length ? loend('Under construction', R, 5, '', maja) : '') + (E.plaanis.length ? loend('Planned', E.plaanis, 5, '', maja) : '') + (E.men.length ? loend('Plans in progress', E.men, 4, '', z => kirje(z, esc(z.s))) : '') + (E.plaanid.length ? loend('Plans in force', E.plaanid, 4, '', z => kirje(z, esc(z.s))) : '') + '<p class="mut">We only show work that the Building Register confirms: it started in the last three years, or a building permit was granted or requested in the last two years, and there is no occupancy permit yet. We ask the register when you open the page.</p>' + (E.vaikib ? '<p class="mut">The register did not answer about every building. Some may be missing here.</p>' : '') + (E.menViga ? '<p class="mut">The Tallinn planning register did not respond, so some plans may be missing here.</p>' : '') + '<p class="mut">We show plans made before 2015 when a building in their area is still under construction or planned.</p>' + lingid(['tulevik']);
  },
};
/* ---- Andmete selgitus lehe lõpus: iga teema juures ainult see, mis käib selle teema kohta ---- */
let SEIS;
const KAUGUS = () => ['How do we measure distance?', 'Distances are in a straight line. Walking time is an estimate.'], KUST = n => [n, `We only show places whose data come from an authority or the operator, or have been checked against them. As of ${kp(SEIS.kohad)}.`];
const SELGITUS = {
  ulevaade: () => [['How fresh are the data?', `<span>Shops, schools and services<b>${kp(SEIS.kohad)}</b></span><span>Thefts<b>${kp(SEIS.vargused)}</b></span><span>Traffic accidents<b>${kp(SEIS.onnetused)}</b></span><span>Bathing water<b>${kp(SEIS.vesi)}</b></span>`], KAUGUS()],
  maja: () => [], tulevik: () => [], transport: () => [KAUGUS()], poed: () => [KUST('Which shops are shown here?'), KAUGUS()], lapsed: () => [KAUGUS()], teenused: () => [KUST('Which services are shown here?'), KAUGUS()], vaba: () => [['Where do the bathing water data come from?', `From Health Board samples, the latest taken on ${kp(SEIS.vesi)}.`], KAUGUS()],
  turva: () => [['Where do the theft data come from?', `From the police, ${kp(V.alates)}–${kp(V.kuni)}. The police do not publish the exact place, only a square with sides of 500 m or 1 km. That is why it is not possible to say in which building something happened.`], ['Which thefts are not counted?', `Thefts from shops, service businesses and petrol stations. Also missing are ${nf(V.ruuduta, 1)}% of thefts, because the police data do not give their location.`], ['Where do the accident data come from?', `From the Transport Administration, the last five years until ${kp(SEIS.onnetused)}.`]],
};
const selgita = () => { const L = SELGITUS[jagu]().map(([k, t]) => `<div><dt>${k}</dt><dd>${t}</dd></div>`).join(''); if ($('selgitus').dataset.jagu !== jagu) { $('selgitus').dataset.jagu = jagu; $('selgitus').innerHTML = L; $('selgitus').hidden = !L; } };
/* ---- Kaart: iga teema näitab oma kohti ---- */
const KAARDIL = { ulevaade: r => ({ mark: [r.peatus[0], r.pood[0], r.kool[0], r.lasteaed[0], r.apteek[0], r.arst[0], r.suplus[0].d < 3000 && r.suplus[0]].filter(z => z && z.d < 6000) }), maja: () => ({ mark: [] }), transport: r => ({ mark: liinOn(r) ? [] : [...r.peatus.slice(0, 4), ...r.rong.slice(0, 1).filter(z => z.d < 5000)] }),
  poed: r => ({ mark: r.pood.slice(0, 5), tapid: r.pood.slice(5) }), lapsed: r => ({ mark: [...r.kool.slice(0, 3), ...r.gymnaasium.slice(0, 2), ...r.lasteaed.slice(0, 4), ...r.mang.slice(0, 3)] }), teenused: r => ({ mark: [...r.apteek.slice(0, 2), ...r.arst.slice(0, 2), ...r.pakk.slice(0, 3)] }), vaba: r => ({ mark: [...r.sport.slice(0, 4), ...r.raamat.slice(0, 2), ...r.kultuur.slice(0, 2), ...r.suplus.slice(0, 2)], tapid: r.sport.slice(4, 25) }), turva: r => ({ mark: [{ ...r.h, liik: 'vari' }], ruut: true }), tulevik: r => ({ mark: [], alad: r.ehitus && !r.ehitus.viga }) };
const LIIGIVARV = { peatus: '#0a66a8', rong: '#3c4a9a', pood: '#1f7a3d', kool: '#0a4fa8', gymnaasium: '#3c4a9a', lasteaed: '#b0610a', apteek: '#b3263f', arst: '#8a2f8f', pakk: '#6b5a12', mang: '#0f6f6a', sport: '#0f6f6a', raamat: '#6b4a2a', kultuur: '#8a2f8f', suplus: '#0b6e84', vari: '#3c5c46' };
const margiNimi = z => z.liik === 'vari' ? 'Shelter: ' + z.n : z.n.toLowerCase().includes(LIIK[z.liik][1].toLowerCase()) ? z.n : `${LIIK[z.liik][1]}: ${z.n}`;
function vaatle(z) { if (!m) return; hypikaken(m, LEST.ll(z.x, z.y), z.a && z.g ? majaTekst(z, nyyd) : z.liik ? margiNimi(z) : z.G ? ehitusTekst(z) : z.n); if (!lai.matches) leheKoht(1); esile(z); m.easeTo({ center: LEST.ll(z.x, z.y), zoom: Math.max(m.getZoom(), Math.min(15.5, 15.5 - Math.log2(Math.max(1, z.d / 2500)))), padding: varu(20), duration: rahulik.matches ? 0 : 700 }); }
function kaart(lend) {
  if (!m || !siin) return; const r = nyyd, a = siin, k = KAARDIL[jagu](r), v = r.v, R = jagu === 'turva' ? 500 : 1000; hypik?.remove(); margid.forEach(z => z.remove());
  allikas(m, 'ruut', k.ruut ? ruut(v.x, v.y, v.k) : FC([])); allikas(m, 'ring', ring(a.x, a.y, R)); allikas(m, 'valjas', valjas(a.x, a.y, R)); const ylal = a.y - v.y < v.k / 2; // silt ruudu sellel serval, kust kodu on kaugemal; ringi silt vastasküljel
  const kaetud = Y => k.mark.some(z => Math.abs(z.x - a.x) < R * .28 && Y > z.y - R * .08 && Y < z.y + R * .4), all = k.ruut ? ylal : kaetud(a.y + R) && !kaetud(a.y - R); // ringi silt sinna, kus nööpnõel seda ei kata
  allikas(m, 'sildid', FC([k.ruut && punkt(v.x + v.k / 2, v.y + (ylal ? v.k : 0), { t: mitu(v.kokku, 'vargus', 'thefts'), v: '#8f2f22' }), punkt(a.x, a.y + (all ? -R : R), { t: R === 500 ? '500 m' : '1 km', v: '#2b3566' })].filter(Boolean)));
  allikas(m, 'onn', FC(k.ruut ? [...r.o].sort((p, q) => (p[4] & 3 ? 1 : 0) - (q[4] & 3 ? 1 : 0)).map(p => punkt(p[0], p[1], { j: p[4] & 3 ? 1 : 0, t: `${p[4] & 3 ? 'Accident with a pedestrian or cyclist' : 'Traffic accident'}, ${p[2]}${p[5] ? ', fatal' : ''}` })) : []));
  const E = k.alad && r.ehitus; allikas(m, 'tapid', FC(E ? [...E.plaanis, ...E.pooleli].map(z => punkt(z.x, z.y, { o: kohaViit(z), t: ehitusTekst(z), v: z.pool ? '#d1490f' : '#2f5fc4' })) : (k.tapid || []).map(z => punkt(z.x, z.y, { o: kohaViit(z), t: margiNimi(z), v: LIIGIVARV[z.liik] })))); allikas(m, 'alad', FC(E ? [...E.alad, ...E.majad] : []));
  margid = [...k.mark.map(z => mark(m, z.x, z.y, { ikoon: LIIK[z.liik][0], varv: LIIGIVARV[z.liik], nimi: margiNimi(z), vajuta: () => vaatle(z) })), mark(m, a.x, a.y, { ikoon: 'kodu', varv: '#f2701c', nimi: a.t, valitud: true })];
  kalluta(); majadKaardile(r); liinidKaardile(r); const liigid = [...new Set(k.mark.map(z => z.liik))], maja = jagu === 'maja', EM = maja && r.ehitus && !r.ehitus.viga && r.ehitus, soidukid = jagu !== 'transport' || !r.liinid ? [] : liinOn(r) ? [liinOn(r).liik] : [...new Set(r.liinid.slice(0, liine).map(g => g.liik))];
  legend(m, [['kodu', '#f2701c', 'Chosen place'], ['ring', '#2b3566', R === 500 ? '500 m circle where we count accidents' : 'Circle with a radius of 1 km'], k.ruut && ['ruut', '#a63a2b', `Theft square, ${v.k === 500 ? '500 × 500 m' : '1 × 1 km'}`], k.ruut && r.oj && ['punkt', '#c8102e', 'Accident with a pedestrian or cyclist'], k.ruut && r.o.length > r.oj && ['punkt', '#5f676d', 'Other traffic accident'], ...liigid.map(l => [LIIK[l][0], LIIGIVARV[l], LIIK[l][1]]), E && E.pooleli.length && ['punkt', '#d1490f', 'Under construction'], E && E.plaanis.length && ['punkt', '#2f5fc4', 'New building planned'], E && E.plaanid.length && ['ruut', '#7a4fb0', 'Plan in force'], E && E.men.length && ['ruut kriips', '#0b7f8c', 'Plan in progress'],
    ...(maja && r.majad?.length ? AJAD.filter(q => r.majad.some(z => z.j >= q[0] && z.j <= q[1]) || EM && EM.plaanis.some(z => z.praegu?.a && praeguVarv(z.praegu) === q[3])).map(q => ['ruut taus', q[3], q[2]]) : []), EM && EM.pooleli.length && ['ruut taus', '#12a86b', 'Under construction'], EM && EM.plaanis.length && ['ruut kriips tyhi', '#0a7a4e', 'New building planned'], EM && EM.men.length && ['ruut kriips', '#0b7f8c', 'Plan in progress'], ...soidukid.map(l => ['joon', LIINID[l][1], LIINID[l][0]])]);
  if (lend) raami(k, a, R);
}
/** Terve ring ja lähimad kohad vabasse ossa. Kui paneel läheb kokku või lahti, sätime uuesti, aga ainult siis, kui inimene ei ole kaarti ise liigutanud. */
let puutus = false, raam;
function raami(k, a, R) {
  puutus = false; raam = () => raami(k, a, R); const aar = varu(lai.matches ? 20 : 6, true); if (!lai.matches) { aar.left = aar.right = 26; aar.top += .8 * Math.max(0, innerHeight - aar.top - aar.bottom - (innerWidth - 52)); } // telefonis jäävad nupud paremal üleval vabaks
  const Q = [[a.x - R * 1.04, a.y - R * 1.04], [a.x + R * 1.04, a.y + R * 1.04], ...k.mark.filter((z, i) => i < 3 ? z.d < 6000 : z.d < R * 1.3).map(z => [z.x, z.y])], X = Q.map(q => q[0]), Y = Q.map(q => q[1]); m.fitBounds([LEST.ll(Math.min(...X), Math.min(...Y)), LEST.ll(Math.max(...X), Math.max(...Y))], { padding: aar, maxZoom: 15, duration: rahulik.matches ? 0 : 700 });
}
/** Kodu märgi alla jääv nööpnõel kaldub kõrvale, sinna poole, kus on rohkem ruumi: paremale, vasakule või alla. */
function kalluta() {
  if (!m || !siin || !margid.length) return; const p = z => m.project(z.getLngLat()), o = p(margid.at(-1)), all = q => Math.abs(q.x - o.x) < 30 && Math.abs(q.y - o.y) < 34, K = margid.slice(0, -1).map(z => ({ e: z.getElement(), q: p(z) })), pead = K.filter(k => !all(k.q)).map(k => [k.q.x, k.q.y - 27]);
  const POOLED = { paremale: [26, -5], vasakule: [-26, -5], alla: [0, 27] };
  for (const { e, q } of K) {
    let pool = ''; if (all(q)) { const ruum = k => Math.min(46, ...pead.map(h => Math.hypot(h[0] - q.x - POOLED[k][0], h[1] - q.y - POOLED[k][1]))) + (k !== 'alla' && POOLED[k][0] * (q.x - o.x) > 0 ? 4 : 0) - (k === 'alla' ? 6 : 0); pool = Object.keys(POOLED).reduce((a, k) => ruum(k) > ruum(a) ? k : a); pead.push([q.x + POOLED[pool][0], q.y + POOLED[pool][1]]); }
    for (const k in POOLED) e.classList.toggle(k, k === pool);
  }
}
function joonista(keri = false) {
  LOETELU.length = 0; const s = document.querySelector('.sisu'), y = s.scrollTop; if (jagu === 'transport') liinid(nyyd); if (jagu === 'maja') vanused(nyyd); $('info').innerHTML = (siin.umbes ? `<div class="rohk umbkaudne"><p><b>The location is approximate, off by up to ${vm(siin.umbes)}.</b> Schools, prices and distances may therefore be wrong. Type your address or tap your house on the map.</p><button type="button" class="nupp" data-aadress>Type an address</button></div>` : '') + OSA[jagu](nyyd); selgita(); if (jagu === 'maja' && esil?.g && esil.a && !LOETELU.includes(esil)) $('info').insertAdjacentHTML('afterbegin', `<div id="valitudmaja"><h2>Chosen house</h2><ul class="kohad">${kirje(esil, esc(esil.liik) + (esil.k > 1 ? `, ${mitu(esil.k, 'floor', 'floors')}` : ''), `<strong>${esil.a}</strong>`)}</ul></div>`); margista(); s.scrollTop = keri ? 0 : y; if (jagu === 'maja' && nyyd.hind?.lugu) hinnaOsuti(nyyd.hind.lugu); if (jagu === 'ulevaade') { tabel(); $('lisa').onclick = lisa; } const u = $('uuesti'); if (u) u.onclick = () => { delete nyyd.ehitus; joonista(); ehitused(siin, jrk); };
  for (const b of $('jaod').children) { const see = b.dataset.jagu === jagu; b.setAttribute('aria-pressed', see); if (see && keri) $('jaod').scrollTo({ left: b.offsetLeft - $('jaod').firstChild.offsetLeft - 30, behavior: rahulik.matches ? 'auto' : 'smooth' }); }
}
function vali(k) { esil = liin = null; liine = 8; jagu = k; jata('jagu', k); joonista(true); leheKoht(1); kaart(true); }
function naita(a, lend = true) {
  siin = a; const nr = ++jrk; onKoht(a); ajalukku(kohaAadress(a)); nyyd = arvuta(a); esil = liin = null; liine = 8; $('jaod').hidden = false; $('pealkiri').textContent = a.t; const u = asumOn(a); $('alapealkiri').textContent = [...new Set([u?.nimi, a.kov !== a.asula && a.t.includes(a.asula) ? a.kov : '', a.mk])].filter(Boolean).join(', ');
  joonista(true); kaart(lend); maja(a, nr); ehitused(a, nr);
}
const lisa = () => { const r = nyyd, a = siin; if (!vordlus.some(sama(a))) vordlus = [...vordlus, { t: a.t, x: a.x, v: r.v.kokku, k: r.v.k, o: r.o.length, kool: r.kool[0].d, h: r.h.d, hind: !r.hind?.korter?.lai && r.hind?.korter?.h || 0, bus: r.peatus[0]?.d, pood: r.pood[0].d }].slice(-4); jata('vordlus', JSON.stringify(vordlus)); $('lisa').textContent = 'In comparison'; tabel(); leheKoht(2); $('vordlus').scrollIntoView({ block: 'nearest', behavior: rahulik.matches ? 'auto' : 'smooth' }); };
const MAJA = { 'Üksikelamu': 'Detached house', 'Kahe korteriga elamu': 'House with two flats', 'kolme või enama korteriga elamu': 'Block of flats', 'Kortermaja': 'Block of flats', 'Elamu, kooli vms abihoone': 'Outbuilding', 'Laohoone': 'Warehouse', 'laohoone': 'Warehouse', 'garaaž': 'Garage', 'erihoone': 'Special building', 'Ridaelamu või kaksikelamu sektsioon': 'Part of a terraced house', 'lühiajalise majutuse hoone': 'Guest house', 'teenindushoone': 'Service building', 'tööstushoone': 'Industrial building', 'Puidutööstuse hoone': 'Timber industry building', 'Loomakasvatushoone, sealhulgas karuslooma- või linnukasvatus': 'Livestock building', 'Puhkeküla või puhkelaagri majutushoone': 'Holiday village building', 'Hotell, motell, külalistemaja': 'Hotel or guest house', 'Kohvik, baar või söökla': 'Café, bar or canteen', 'Katlamaja, boilerjaam': 'Boiler house', 'Kiosk': 'Kiosk', 'Jäätmekäitluse hoone': 'Waste handling building', 'toitlustushoone': 'Catering building', 'meelelahutushoone': 'Entertainment building', 'kaubandushoone': 'Shop', 'spordihoone': 'Sports building', 'haridus- või teadushoone': 'Education or research building', 'Külmhoone': 'Cold store', 'Loomasööda hoidla': 'Feed store', 'Toiduainete laohoone': 'Food warehouse', 'Reoveepuhasti hoone': 'Sewage treatment building', 'Loomaaia või botaanikaaia hoone': 'Zoo or botanical garden building', 'Kergetööstuse hoone': 'Light industry building', 'Masina- ja seadmetööstuse hoone': 'Machinery industry building', 'Ilu- ja isikuteenuste  hoone': 'Beauty and personal services building', 'Kaevumaja': 'Well house', 'Ehitusmaterjalide ja -toodete tööstuse hoone': 'Building materials factory', 'Energeetikatööstuse hoone': 'Energy industry building', 'Sõidukite teeninduse hoone': 'Vehicle service building', 'Maneež': 'Riding hall', 'Veepuhastusjaama hoone': 'Water treatment building', 'Toiduainetetööstuse hoone': 'Food industry building', 'Sadamahoone': 'Port building', 'Sanatoorium, spaa': 'Spa', 'Teraviljakuivati': 'Grain dryer', 'Restoran': 'Restaurant', 'Haigla': 'Hospital', 'Kaksikelamu': 'Semi-detached house', 'Ridaelamu': 'Terraced house', 'Büroohoone': 'Office building', 'Suvila, aiamaja': 'Summer cottage', 'Garaaž': 'Garage', 'Kaubandushoone': 'Shop', 'Põhikooli või gümnaasiumi õppehoone': 'School', 'Koolieelne lasteasutus': 'Nursery school', 'elamu': 'House' };
/** Maja andmed ehitisregistrist. Kui register ei vasta või maja seal ei ole, jääb rida lihtsalt ära. */
async function maja(a, nr) {
  if (!a.maja) return; let e = null;
  try {
    const kood = a.ehr || (await inads({ x: Math.round(a.x), y: Math.round(a.y), results: 1, nearest: 1, features: 'EHITISHOONE' })).filter(h => +h.kaugus <= 15)[0]?.tunnus; if (nr !== jrk) return; if (!kood) throw 0;
    const E = (await hangi('https://livekluster.ehr.ee/api/building/v3/buildingData?ehr_code=' + encodeURIComponent(kood), 12000)).ehitis, M = E.ehitiseAndmed, F = E.ehitisePohiandmed;
    const N = k => ehrNait(E, k), mark = ehrMark(E);
    const m2 = +F.suletud_netopind, k = +F.maxKorrusteArv, aasta = /^\d{4}$/.test(M.esmaneKasutus) && +M.esmaneKasutus, liik = (M.kaosIdTxt || M.nimetus || '').replace(/^Muu kolme või enama korteriga elamu$/, 'Block of flats');
    const read = [N('KONS_KKONSTR') && `Structure: ${N('KONS_KKONSTR')}.`, N('KONS_KATUS') && `Roof: ${N('KONS_KATUS')}.`, N('TEHNO_SOOJUSA') && `Heating: ${N('TEHNO_SOOJUSA')}.`, mark && `Energy class ${mark}.`, /mälestis/.test(N('EHITIS_MALESTIS')) && 'The house is a listed monument.'].filter(Boolean);
    const algus = [MAJA[liik] || liik, k > 0 && `${k} ${k === 1 ? 'floor' : 'floors'}`, m2 > 0 && `${nf(m2)} m²`].filter(Boolean).join(', '); await laeTaide(); const kahtlane = aasta && taideAasta(aasta, ['', a.kov, a.asula]); // sama aasta väga paljudel naabritel on registris hiljem täidetud, sama kontroll on lehel „Majade vanus"
    if (algus || aasta) e = { aasta: kahtlane ? 0 : aasta, reg: kahtlane ? aasta : 0, algus, read, tyyp: majaLiik((M.kaosIdTxt || M.nimetus || '').trim()) };
  } catch { /* lisainfo, leht töötab ka ilma */ }
  if (nr !== jrk) return; nyyd.ehr = e; if (jagu === 'maja' || jagu === 'ulevaade') joonista();
}
const PLAANE_ALATES = '2015'      /* sama aasta mis lehel „Mis tulevik toob“ */;
/** Pooleli ja plaanis hooned, planeeringud ja raied kilomeetri raadiuses. Kõigepealt kiire hoonete kiht, siis lisab Ehitisregister need majad, mida kaardile veel joonistatud ei ole. */
async function ehitused(a, nr) {
  const R = 1000, b = [...LEST.ll(a.x - R, a.y - R), ...LEST.ll(a.x + R, a.y + R)], kast = `BBOX(shape,${b.map(v => v.toFixed(5)).join()},'EPSG:4326')`, tana = new Date().toISOString().slice(0, 10);
  const kysi = (kiht, tingimus, n) => hangi(WFS + new URLSearchParams({ service: 'WFS', version: '2.0.0', request: 'GetFeature', outputFormat: 'application/json', srsName: 'EPSG:4326', typeNames: kiht, count: n, cql_filter: kast + tingimus }), 20000).then(d => d.features);
  const kese = g => { const Q = (g.type === 'MultiPolygon' ? g.coordinates.flat() : g.coordinates)[0], [x, y] = LEST.xy(Q.reduce((s, q) => s + q[0], 0) / Q.length, Q.reduce((s, q) => s + q[1], 0) / Q.length); return { x, y, d: Math.hypot(x - a.x, y - a.y) }; };
  const naita = E => { if (nr !== jrk) return; nyyd.ehitus = E; if (!['ulevaade', 'maja', 'tulevik', 'lapsed'].includes(jagu)) return; joonista(); if (jagu !== 'ulevaade') kaart(false); };
  const J = new Map(); let Pl = [], raie = 0, men = [], menViga = false; const lisa = (kood, z) => { const v = J.get(kood); if (v) v.G.push(...z.G); else J.set(kood, { kood, ...z }); }, sisu = (liik, m2, k) => [liik, k > 1 && mitu(k, 'floor', 'floors'), m2 > 0 && `${nf(m2)} m²`].filter(Boolean).join(', ');
  let vaikib = 0; const kinnita = () => Promise.all([...J.values()].filter(z => z.d <= R && !z.abi && z.kinnitus === undefined).map(z => ehrKinnitus(z.kood, z.pool).then(k => { z.kinnitus = k; if (k?.algab) z.pool = false; }, () => { z.kinnitus = null; vaikib++; }))); // kinnituseta ehitust ei näita
  const E = (veel = false) => { // paneeli ja kaardi andmed sellest, mis praeguseks käes on
    const M = [...J.values()].filter(z => z.d <= R && !z.abi && z.kinnitus).sort((p, q) => q.m2 - p.m2 || p.d - q.d), alad = Pl.map(f => ({ g: f.geometry, aeg: (f.properties.kehtestkp || '').slice(0, 10), n: planNimi(f.properties.plannim), e: f.properties.planeesm, u: viide(f.properties.plank_url) || viide(f.properties.planviide) || '', s: [f.properties.kehtestkp ? `Adopted ${kp(f.properties.kehtestkp.slice(0, 10))}` : 'Kehtib', f.properties.osa && 'part of it is no longer valid'].filter(Boolean).join(', '), ...kese(f.geometry) })).filter(z => z.d <= R && (z.aeg >= PLAANE_ALATES || M.some(q => alaSees(z.g, q.x, q.y)))).sort((p, q) => q.aeg.localeCompare(p.aeg));
    return { veel, vaikib, menViga, pooleli: M.filter(z => z.pool), plaanis: M.filter(z => !z.pool), plaanid: alad, men, raie, majad: M.flatMap(z => z.G.map(g => ({ type: 'Feature', geometry: g, properties: { o: kohaViit(z), l: z.pool ? 1 : 0, t: ehitusTekst(z) } }))), alad: [...alad.map(z => ({ type: 'Feature', geometry: z.g, properties: { o: kohaViit(z), l: 2, t: z.n } })), ...men.map(z => ({ type: 'Feature', geometry: z.g, properties: { o: kohaViit(z), l: 3, t: `Plan in progress: ${z.n}` } }))] };
  };
  try {
    const [M, P2, Ra, T] = await Promise.all([kysi(HOONED, " AND seisund IN ('Püstitamisel','Kavandatav')", 900), kysi('planeeringud:detail_plan_ala', '', 400).then(F => kehtivadPlaanid(b, F)), kysi('metsaregister:teatis', " AND otsus='JAH'", 200).catch(() => []), tallinnas(b) ? hangi(TPR(b), 20000).then(d => d.features, () => { menViga = true; return []; }) : []]);
    for (const f of await osadOigeks(M)) { const p = f.properties, kood = parseInt(p.ehr_gid), m2 = Math.round(+p.suletud_netopind) || 0; if (kood >= UUS && f.geometry && /^(Püstit|Kavand)/.test(p.seisund)) lisa(kood, { G: [f.geometry], pool: p.seisund === 'Püstitamisel', m2, abi: ABIHOONE.test(p.kaos_kood_peamine || ''), n: p.ads_lahiaadress || 'No address', s: sisu(liigiNimi(p.kaos_nimetus_peamine || p.nimetus), m2, +p.max_korruste_arv), ...kese(f.geometry) }); }
    Pl = P2.Pl; menViga ||= !!P2.viga; raie = new Set(Ra.filter(f => (f.properties.kehtiv_kuni || '9').slice(0, 10) >= tana && kese(f.geometry).d <= R).map(f => f.properties.teatise_nr)).size;
    men = T.filter(f => f.geometry).map(f => { const p = f.properties, aeg = t => t ? new Date(t).toISOString().slice(0, 10) : '', av = p.avliik_nimi && aeg(p.lopetamiseaeg || p.alustamiseaeg) >= tana; return { g: f.geometry, av, n: planNimi(p.nimetus), e: p.eesmark, u: viide(p.link_sum_andmetele) || '', s: av ? `${/arutelu/i.test(p.avliik_nimi) ? 'Public discussion' : 'Public display'}: ${kp(aeg(p.alustamiseaeg))}` : { Algatamisel: 'Being initiated', Koostamisel: 'Being drafted', 'Eskiis avalikustamisel': 'Sketch on public display', Avalikustamisel: 'On public display', Kehtestamisel: 'Being adopted' }[p.seisundi_nimi] || 'In progress', ...kese(f.geometry) }; }).filter(z => z.d <= R).sort((p, q) => q.av - p.av || p.d - q.d);
  } catch (e) { console.warn(e); return naita({ viga: true }); }
  await kinnita(); if (nr !== jrk) return; naita(E(true)); let T = []; try { T = await ehrTulemas(a.x - R, a.y - R, a.x + R, a.y + R, k => J.has(k)); } catch (e) { console.warn(e); /* kiire kiht on juba ees */ } if (nr !== jrk) return;
  for (const t of T) lisa(t.kood, { G: t.kujud.map(k => ({ type: k.type, coordinates: k.coordinates })), pool: t.pool, m2: t.m2, abi: t.abi, n: t.t, s: sisu(t.n, t.m2, t.k), praegu: t.praegu, x: t.kujud[0].kese[0], y: t.kujud[0].kese[1], d: Math.min(...t.kujud.map(k => Math.hypot(k.kese[0] - a.x, k.kese[1] - a.y))) }); await kinnita(); naita(E());
}
function tabel() {
  if (!vordlus.length) { $('vordlus').innerHTML = ''; return; }
  const rida = (n, f) => `<tr><th scope="row">${n}</th>${vordlus.map(z => `<td>${f(z)}</td>`).join('')}</tr>`;
  $('vordlus').innerHTML = `<div class="rohk keri"><table><tr><td></td>${vordlus.map((z, i) => `<th scope="col">${esc(z.t)}<br><button type="button" class="eemalda" data-e="${i}">Remove</button></th>`).join('')}</tr>${rida('Flat, m²', z => z.hind ? nf(z.hind) + ' €' : '–')}${rida('To a stop', z => z.bus ? vm(z.bus) : '–')}${rida('To a shop', z => z.pood ? vm(z.pood) : '–')}${rida('To school', z => vm(z.kool))}${rida('Thefts', z => `${nf(z.v)}<small>${z.k === 500 ? '500 m' : '1 km'} square</small>`)}${rida('Accidents', z => nf(z.o))}</table></div>`;
  $('vordlus').onclick = e => { const i = e.target.dataset.e; if (i !== undefined) { vordlus.splice(i, 1); jata('vordlus', JSON.stringify(vordlus)); $('lisa').textContent = vordlus.some(sama(siin)) ? 'In comparison' : 'Add to comparison'; tabel(); } };
}
(async () => {
  let siitOk; const siitP = new Promise(r => { siitOk = r; }), kaartP = avaKaart({ asukoht: (...c) => siitP.then(f => f(...c)) }); kaartP.catch(() => {}); // kaart ei oota andmeid
  $('info').innerHTML = '<p class="ootab">Loading …</p>'; let vesi, varju, kodu, suplus;
  try { [V, O, varju, vesi, kodu, suplus, P, D] = await Promise.all([...['vargused', 'onnetus', 'varju', 'vesi', 'kodu', 'suplus'].map(andmed), hangi('asumid.json'), andmed('hinnad').catch(() => null)]); } catch (e) { return viga($('info'), e); }
  H = varju.read; W = vesi.read; L = suplus.read.filter(s => !s.u); T = lahti(kodu.peatused, 6); T.paev = kodu.paev; S = Object.fromEntries(Object.entries(kodu.kohad).map(([k, v]) => [k, lahti(v, 3)])); S.seisud = kodu.seisud; V.k = new Map(V.read.map(r => [r.slice(0, 3).join(), r.slice(3)])); O.aasta = +O.kuni.slice(0, 4);
  SEIS = { vargused: V.kuni, onnetused: O.kuni, vesi: vesi.kuni, kohad: kodu.seis };
  $('jaod').innerHTML = JAOD.map(([k, n, i, v]) => `<button type="button" data-jagu="${k}" style="--v:${v}" aria-pressed="false"><svg viewBox="0 0 24 24" aria-hidden="true">${IKOON[i]}</svg>${n}</button>`).join('');
  $('jaod').addEventListener('click', e => { const b = e.target.closest('[data-jagu]'); if (b) vali(b.dataset.jagu); }); $('jaod').addEventListener('wheel', e => { if ($('jaod').scrollWidth > $('jaod').clientWidth && Math.abs(e.deltaY) > Math.abs(e.deltaX)) { e.preventDefault(); $('jaod').scrollLeft += e.deltaY; } }, { passive: false }); const servad = () => { const j = $('jaod'); j.classList.toggle('algus', j.scrollLeft < 8); j.classList.toggle('lopus', j.scrollLeft + j.clientWidth >= j.scrollWidth - 8); }; $('jaod').addEventListener('scroll', servad, { passive: true }); new ResizeObserver(servad).observe($('jaod'));
  $('info').addEventListener('click', e => { const b = e.target.closest('button'), D = b?.dataset; if (!b) return; if ('aadress' in D) { $('otsi').value = ''; $('otsi').focus(); } else if (D.jagu) vali(D.jagu); else if (D.i) vaatle(LOETELU[+D.i]); else if (D.liin) avaLiin(D.liin); else if ('liinid' in D) avaLiin(null); else if (D.siht) avaLiin(liin.k, +D.siht); else if ('liine' in D) { liine += 30; joonista(); kaart(false); } else if ('koikpeatused' in D) { liin.koik = true; joonista(); } });
  const kirjuta = otsing($('otsi'), $('vasted'), aadressid, k => { leheKoht(1); naita(k); });
  const siit = (lon, lat) => kaardilt(lon, lat, k => { kirjuta(k.t); naita(k); });
  $('info').innerHTML = `<div class="rohk"><p>Thinking of buying a home, or want to know your area better? For one address we show prices, public transport, grocery shops, schools, pharmacies, family doctors, safety and what is being built nearby.</p><p style="margin-bottom:6px">Try for example:</p><div class="kiibid" style="margin:0"><button type="button">Telliskivi tn 35, Tallinn</button><button type="button">Riia 24, Tartu</button><button type="button">Käsmu küla</button></div></div>`;
  // Teistelt lehtedelt tulles on koht aadressiribal: nimi|x|y
  const [t0, x0, y0] = (() => { try { return decodeURIComponent(location.hash.slice(1)).split('|'); } catch { return []; } })();
  if (+x0 && +y0) { const k = (await aadressid(t0).catch(() => [])).find(z => Math.hypot(z.x - x0, z.y - y0) < 200) || await kohal(...LEST.ll(+x0, +y0)).catch(() => null); if (k && !siin) { kirjuta(k.t); jataKoht(k, loendil); naita(k); } }
  ajalugu.taasta = () => { const k = lingiKoht(); if (!k || ajalugu.kohad.has(kohaTunnus(location.hash))) return; kohal(...LEST.ll(k.x, k.y)).then(z => { if (z) { kirjuta(k.t); naita({ ...z, t: k.t }); } }, () => location.reload()); return true; };
  meenuta(k => { kirjuta(k.t); naita(k); });
  if (!siin) $('info').querySelector('.kiibid').onclick = async e => { if (!e.target.matches('button')) return; try { const k = (await aadressid(e.target.textContent))[0]; kirjuta(k.t); jataKoht(k); naita(k); } catch { teade('Address search is not responding.'); } };
  siitOk(siit); m = await kaartP;
  for (const i of ['alad', 'ruut', 'ring', 'valjas', 'sildid', 'onn', 'tapid']) allikas(m, i, FC([]));
  const suur = (a, b) => ['interpolate', ['linear'], ['zoom'], 12, a, 16, b];
  m.addLayer({ id: 'valjas', type: 'fill', source: 'valjas', paint: { 'fill-color': '#1b2454', 'fill-antialias': false, 'fill-opacity': ['interpolate', ['linear'], ['zoom'], 11, 0, 13, .13] } });
  m.addLayer({ id: 'alad', type: 'fill', source: 'alad', paint: { 'fill-color': ['match', ['get', 'l'], 1, '#d1490f', 0, '#2f5fc4', 3, '#0b7f8c', '#7a4fb0'], 'fill-opacity': ['match', ['get', 'l'], [2, 3], .16, .85] } }); m.addLayer({ id: 'alad-serv', type: 'line', source: 'alad', paint: { 'line-color': ['match', ['get', 'l'], 1, '#a83605', 0, '#1f479c', 3, '#0b7f8c', '#7a4fb0'], 'line-width': ['match', ['get', 'l'], [2, 3], 1.5, 2] } });
  m.addLayer({ id: 'ruut', type: 'fill', source: 'ruut', paint: { 'fill-color': '#c2452f', 'fill-antialias': false, 'fill-opacity': .13 } }); m.addLayer({ id: 'ruut-serv', type: 'line', source: 'ruut', paint: { 'line-color': '#a63a2b', 'line-width': 1.5, 'line-opacity': .5 } });
  m.addLayer({ id: 'ring', type: 'line', source: 'ring', paint: { 'line-color': '#fff', 'line-width': 3, 'line-opacity': .95 } });
  m.addLayer({ id: 'tapid', type: 'circle', source: 'tapid', paint: { 'circle-radius': suur(5, 8), 'circle-color': ['get', 'v'], 'circle-stroke-color': '#fff', 'circle-stroke-width': 2 } });
  m.addLayer({ id: 'onn', type: 'circle', source: 'onn', paint: { 'circle-radius': ['case', ['==', ['get', 'j'], 1], 7, 5.5], 'circle-color': ['case', ['==', ['get', 'j'], 1], '#c8102e', '#5f676d'], 'circle-stroke-color': '#fff', 'circle-stroke-width': 2 } });
  m.addLayer({ id: 'sildid', type: 'symbol', source: 'sildid', minzoom: 12, layout: { 'text-field': ['get', 't'], 'text-font': ['Noto Sans Bold'], 'text-size': 13, 'text-allow-overlap': true, 'text-ignore-placement': true }, paint: { 'text-color': ['get', 'v'], 'text-halo-color': '#fff', 'text-halo-width': 3 } });
  lisaKihid(m); for (const i of ['onn', 'tapid', 'alad']) osutab(m, i);
  m.on('click', e => { if (kihiVajutus(m, e)) return; const f = vajutatud(m, e.point, ['onn', 'tapid']) || m.queryRenderedFeatures(e.point, { layers: ['alad'] })[0]; if (f) { hypikaken(m, f.geometry.type === 'Point' ? f.geometry.coordinates : e.lngLat, f.properties.t); esile(f.layer.id === 'onn' ? { liik: 'onn' } : KOHAD[f.properties.o]); } else siit(e.lngLat.lng, e.lngLat.lat); });
  m.on('zoom', kalluta); m.on('movestart', e => { if (e.originalEvent) puutus = true; }); $('leht').addEventListener('korgus', () => { if (raam && siin && !puutus && !esil && !liin && $('leht').dataset.koht !== '2') raam(); });
  if (siin) kaart(true); else m.fitBounds([[21.8, 57.5], [28.2, 59.7]], { padding: varu(10), duration: 0 });
})();
