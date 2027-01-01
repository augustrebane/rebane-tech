// Kodu ümbrus: ülevaade ja teemad (filtrid). Peatused ja ametlike allikate kohad `kodu`, hinnad `hinnad`, maja ja ehitused otse registritest
let V, O, H, W, T, L, D, S, P, m, siin, margid = [], jrk = 0, jagu = 'ulevaade', nyyd = {};
Object.assign(IKOON, {
  koik: '<path d="M4 4h7v7H4zm9 0h7v7h-7zM4 13h7v7H4zm9 0h7v7h-7z"/>',
  rong: '<path fill-rule="evenodd" d="M8 2.5h8a3 3 0 0 1 3 3V15a3 3 0 0 1-2.500 3l2 3.500H16L14.500 19h-5L8 21.500H5.500l2-3.500A3 3 0 0 1 5 15V5.500a3 3 0 0 1 3-3zM7.500 6v5h9V6zM12 13a1.500 1.500 0 1 0 0 3 1.500 1.500 0 0 0 0-3z"/>',
  pood: '<path d="M2 3h3.300l.8 3H21l-2 8.500H8.200L8.700 17H19v2H7L4 5H2zM8.500 20a1.500 1.500 0 1 1 0 3 1.500 1.500 0 0 1 0-3zm8.500 0a1.500 1.500 0 1 1 0 3 1.500 1.500 0 0 1 0-3z"/>',
  laps: '<path fill-rule="evenodd" d="M12 3a9 9 0 1 1 0 18 9 9 0 0 1 0-18zM8.700 9a1.400 1.400 0 1 0 0 2.800 1.400 1.400 0 0 0 0-2.800zm6.600 0a1.400 1.400 0 1 0 0 2.800 1.400 1.400 0 0 0 0-2.800zM7 14a5.300 5.300 0 0 0 10 0z"/>',
  apteek: '<path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6z"/>', arst: '<path fill-rule="evenodd" d="M12 21C5 15.500 2.500 12 2.500 8.500A5 5 0 0 1 12 6a5 5 0 0 1 9.500 2.500C21.500 12 19 15.500 12 21zM11 8v2.500H8.500v2H11V15h2v-2.500h2.500v-2H13V8z"/>',
  pakk: '<path d="M12 2l9 4.300-3.600 1.800L8.500 3.700zM6.500 4.700l8.900 4.400L12 10.700 3 6.300zM2.500 8l8.500 4.200V22l-8.500-4.300zm19 0v9.700L13 22v-9.800z"/>',
  mang: '<path d="M11 3h2v2.200L20.500 21h-2.400L13 10v7h-2v-7L5.900 21H3.500L11 5.200zM9 17h6v2H9z"/>', raamat: '<path d="M11 6C9 4.500 6 4 2.500 4v14c3.500 0 6.500.5 8.500 2zm2 0c2-1.500 5-2 8.500-2v14c-3.500 0-6.500.5-8.500 2z"/>', sport: '<path d="M1.500 10.500h2V7H7v4h10V7h3.500v3.500h2v3h-2V17H17v-4H7v4H3.500v-3.500h-2z"/>', kultuur: '<path fill-rule="evenodd" d="M3 5h18v4.500a2.500 2.500 0 0 0 0 5V19H3v-4.500a2.500 2.500 0 0 0 0-5zm9 2.500l-1.300 3h-3l2.300 2-.9 3.200L12 14l2.900 1.700-.9-3.200 2.300-2h-3z"/>',
  kraana: '<path fill-rule="evenodd" d="M10 2h2v3h9v3h-3v4h-2V8h-4v11h2v3H6v-3h4V8H7v2H3V5h7z"/>', plaan: '<path fill-rule="evenodd" d="M4 3h11l5 5v13H4zm3 4v2h5V7zm0 5v2h10v-2zm0 4.500v2h10v-2z"/>', euro: '<path d="M18.500 5.300l-1.700 2.200A5 5 0 0 0 9.700 9.500H15l-.8 2H9v1h4.900l-.8 2H9.700a5 5 0 0 0 7.100 2l1.700 2.200A8 8 0 0 1 6.700 14.500H4l.8-2h1.400v-1H4l.8-2h1.900a8 8 0 0 1 11.800-4.200z"/>', kirves: '<path d="M12 2l6 8h-3l4.500 6H13v6h-2v-6H4.500L9 10H6z"/>',
});
/* Teemad: võti, nimi nupul, ikoon ja värv, mis on ka märkidel */
const JAOD = [['ulevaade', 'Ülevaade', 'koik', '#2f3f8f'], ['maja', 'Maja', 'kodu', '#6a4fa0'], ['transport', 'Transport', 'buss', '#0a66a8'], ['poed', 'Poed', 'pood', '#1f7a3d'], ['lapsed', 'Lapsed', 'laps', '#0a4fa8'], ['teenused', 'Teenused', 'apteek', '#b3263f'], ['vaba', 'Vaba aeg', 'sport', '#0f6f6a'], ['turva', 'Turvalisus', 'lukk', '#a63a2b'], ['tulevik', 'Tulevik', 'kraana', '#9a4a12']];
// Järgmise rea kirjutab tooriistad/avaandmed/menyy.py
const JAOMARK = { ulevaade: '<rect x="3" y="3" width="8" height="8" rx="2"/><g opacity=".5"><rect x="13" y="3" width="8" height="8" rx="2"/><rect x="3" y="13" width="8" height="8" rx="2"/></g><rect x="13" y="13" width="8" height="8" rx="2"/>', maja: '<g opacity=".5"><path fill-rule="evenodd" d="M11 4.5A1.5 1.5 0 0 1 12.5 3h7A1.5 1.5 0 0 1 21 4.5V21H11zM13.3 5.5v2h2v-2zm3.5 0v2h2v-2zm-3.5 3.7v2h2v-2zm3.5 0v2h2v-2zm0 3.7v2h2v-2zm0 3.7v2h2v-2z"/></g><path fill-rule="evenodd" d="M7 9.2a1.5 1.5 0 0 1 2 0l4.5 4a1.5 1.5 0 0 1 .5 1.1V19.5a1.5 1.5 0 0 1-1.5 1.5h-9A1.5 1.5 0 0 1 2 19.5v-5.2a1.5 1.5 0 0 1 .5-1.1zM5 15v2.2h2.2V15zm3.8 0V21H11v-6z"/>', transport: '<path fill-rule="evenodd" d="M7 2.500h10a3 3 0 0 1 3 3V17a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5.500a3 3 0 0 1 3-3zM6.500 6.700v4.600h11V6.700zM7.800 13.700a1.400 1.400 0 1 0 0 2.800 1.400 1.400 0 0 0 0-2.800zm8.400 0a1.400 1.400 0 1 0 0 2.800 1.400 1.400 0 0 0 0-2.800z"/><g opacity=".5"><rect x="5.7" y="18" width="3.2" height="3.7" rx="1.1"/><rect x="15.1" y="18" width="3.2" height="3.7" rx="1.1"/><rect x="1.6" y="7.5" width="1.7" height="4.5" rx="0.8"/><rect x="20.7" y="7.5" width="1.7" height="4.5" rx="0.8"/></g>', poed: '<path d="M2.300 3.800h1.900a1 1 0 0 1 1 .800L7.700 15.200H18" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/><path fill-rule="evenodd" d="M6.300 6.800h14.200a1 1 0 0 1 1 1.250l-1.300 4.800a1 1 0 0 1-1 .750H8z"/><g opacity=".5"><circle cx="8.9" cy="19.4" r="2"/><circle cx="17" cy="19.4" r="2"/></g>', lapsed: '<g opacity=".5"><circle cx="12" cy="12" r="9.4"/></g><circle cx="8.8" cy="10" r="1.6"/><circle cx="15.2" cy="10" r="1.6"/><path d="M7.600 14.200a5 5 0 0 0 8.800 0" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>', teenused: '<g opacity=".5"><circle cx="12" cy="12" r="10"/></g><path fill-rule="evenodd" d="M10.700 5.500h2.600a1 1 0 0 1 1 1v3.200h3.200a1 1 0 0 1 1 1v2.600a1 1 0 0 1-1 1h-3.200v3.200a1 1 0 0 1-1 1h-2.600a1 1 0 0 1-1-1v-3.200H6.500a1 1 0 0 1-1-1v-2.600a1 1 0 0 1 1-1h3.200V6.500a1 1 0 0 1 1-1z"/>', vaba: '<path d="M8.500 12h7" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><rect x="5.1" y="6.3" width="3.4" height="11.4" rx="1.4"/><rect x="15.5" y="6.3" width="3.4" height="11.4" rx="1.4"/><g opacity=".5"><rect x="1.7" y="8.9" width="2.6" height="6.2" rx="1.1"/><rect x="19.7" y="8.9" width="2.6" height="6.2" rx="1.1"/></g>', turva: '<g opacity=".5"><path d="M7.7 10.5V7.8a4.3 4.3 0 0 1 8.6 0v2.7" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/></g><path fill-rule="evenodd" d="M6.5 9.8h11a2 2 0 0 1 2 2V19a2 2 0 0 1-2 2h-11a2 2 0 0 1-2-2v-7.2a2 2 0 0 1 2-2zM12 13a1.7 1.7 0 0 0-.9 3.1V18h1.8v-1.9A1.7 1.7 0 0 0 12 13z"/>', tulevik: '<g opacity=".5"><path fill-rule="evenodd" d="M12.5 13.5a1 1 0 0 1 1-1H20.5a1 1 0 0 1 1 1V21h-9zM14.5 14.6v1.7h1.8v-1.7zm3.2 0v1.7h1.8v-1.7zm-3.2 3.2v1.7h1.8v-1.7zm3.2 0v1.7h1.8v-1.7z"/></g><path d="M7 21V3.5M3.6 21h6.8M2.8 7h17M7 3.5 13 7M7 3.5 3.6 7" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/><path d="M17 7v3" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>' };
const JAGU = Object.fromEntries(JAOD.map(j => [j[0], { nimi: j[1], ikoon: j[2], varv: j[3] }]));
/* Kohaliigid: ikoon, nimi ainsuses */
const LIIK = { pood: ['pood', 'Toidupood'], lasteaed: ['laps', 'Lasteaed'], kool: ['kool', 'Kool'], gymnaasium: ['kool', 'Gümnaasium'], apteek: ['apteek', 'Apteek'], arst: ['arst', 'Perearst'], pakk: ['pakk', 'Pakiautomaat'], mang: ['mang', 'Mänguväljak'], sport: ['sport', 'Spordikoht'], raamat: ['raamat', 'Raamatukogu'], kultuur: ['kultuur', 'Kultuurimaja'], suplus: ['suplus', 'Supluskoht'], peatus: ['buss', 'Peatus'], rong: ['rong', 'Rongipeatus'], vari: ['vari', 'Varjumiskoht'] };
const SOIDUK = { b: 'buss', t: 'tramm', r: 'rong', l: 'laev' };
let vordlus = []; try { vordlus = JSON.parse(sessionStorage.getItem('vordlus')) || []; jagu = JAGU[sessionStorage.getItem('jagu')] ? sessionStorage.getItem('jagu') : jagu; } catch { /* salvestus keelatud */ }
const sama = a => z => z.t === a.t && (z.x === undefined || z.x === a.x);
const jata = (k, v) => { try { sessionStorage.setItem(k, v); } catch { /* salvestus keelatud */ } };
const mitu = (n, uks, palju) => `${nf(n)} ${n === 1 ? uks : palju}`;
/** Tänavaid mööda on tee umbes kolmandiku pikem kui linnulennult; kõndides läbib minutis umbes 80 m. */
const jalgsi = d => d <= 2500 ? `, umbes ${Math.max(1, Math.round(d * 1.3 / 80))} min jalgsi` : '';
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
  const R = (S[liik] || []).map(z => ({ liik, x: z[0], y: z[1], n: z[2], d: Math.hypot(z[0] - a.x, z[1] - a.y) })).sort((p, q) => p.d - q.d).slice(0, 60);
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
const vanus = y => [1939, 1970, 1990, 2000, 2010, 2015, 2020, 2025, 9999].findIndex(x => y <= x), AJANIMI = ['enne 1940', '1940–1970', '1971–1990', '1991–2000', '2001–2010', '2011–2015', '2016–2020', '2021–2025', '2026 ja uuemad'];
/* ---- Hinna käik ---- */
const muutus = (uus, vana) => { const p = Math.round((uus / vana - 1) * 100); return `${p > 0 ? '+' : p < 0 ? '−' : ''}${Math.abs(p)}%`; };
/** Viimase 12 kuu hind läheb selle aasta kohale, mille kuid on aknas rohkem: jaanuaris lõppev aken on veel eelmise aasta oma. */
const hinnaAasta = () => +D.kuni.slice(0, 4) - (+D.kuni.slice(5, 7) < 7);
/** Aastate read: [aasta, hind], viimane on viimased 12 kuud. Aastat, kus tehinguid oli alla 20, siin ei ole. */
const kaik = g => [...g.a.map((h, i) => [D.lugu_alates + i, h]).filter(r => r[0] < hinnaAasta()), [hinnaAasta(), g.h]].filter(r => r[1]);
const HV = 54;      // vasak äär hinnasiltide jaoks
function hinnaPilt(g) {
  const L = kaik(g), W = Math.max(250, Math.min(420, $('info').clientWidth || 350)), H = 190, a0 = L[0][0], a1 = L.at(-1)[0], max = Math.max(...L.map(r => r[1])) * 1.06, x = a => HV + (a - a0) / (a1 - a0) * (W - HV - 8), y = h => H - 24 - h / max * (H - 40), samm = [250, 500, 1000, 2000, 4000].find(s => max / s <= 5), T = Array.from({ length: Math.floor(max / samm) }, (_, i) => (i + 1) * samm), keskel = a0 + Math.round((a1 - a0) / 2);
  return `<div class="hinnapilt" id="hinnapilt" tabindex="0" role="img" aria-label="Korteri ruutmeetri hind ${L[0][0]}. aastal ${nf(L[0][1])} €, praegu ${nf(g.h)} €"><p aria-live="polite"></p><svg viewBox="0 0 ${W} ${H}" width="100%" aria-hidden="true">${T.map(h => `<path class="vork" d="M${HV} ${y(h)}H${W - 4}"/><text x="${HV - 7}" y="${y(h) + 4}" text-anchor="end">${nf(h)}\u00a0€</text>`).join('')}
    <path class="joon" d="M${L.map(([a, h]) => `${x(a).toFixed(1)} ${y(h).toFixed(1)}`).join('L')}"/><circle cx="${x(a1)}" cy="${y(g.h)}" r="4.5"/>
    ${[[a0, x(a0), 'start'], a1 - a0 > 5 && [keskel, x(keskel), 'middle'], [a1, W - 4, 'end']].filter(Boolean).map(([a, k, s]) => `<text x="${k}" y="${H - 6}" text-anchor="${s}">${a}</text>`).join('')}<g class="osuti" hidden><path d="M0 8V${H - 24}"/><circle r="5"/></g></svg></div>`;
}
/** Sõrme või hiire all oleva aasta hind. */
function hinnaOsuti(g) {
  const e = $('hinnapilt'); if (!e) return; const L = kaik(g), o = e.querySelector('.osuti'), svg = e.querySelector('svg'), W = svg.viewBox.baseVal.width, a0 = L[0][0], a1 = L.at(-1)[0], max = Math.max(...L.map(r => r[1])) * 1.06; let i = L.length - 1;
  const naita = k => { i = Math.max(0, Math.min(L.length - 1, k)); const [a, h] = L[i]; o.hidden = false; o.removeAttribute('hidden'); o.setAttribute('transform', `translate(${HV + (a - a0) / (a1 - a0) * (W - HV - 8)} 0)`); o.lastChild.setAttribute('cy', 190 - 24 - h / max * 150); e.firstChild.innerHTML = `<b>${i === L.length - 1 ? 'Viimased 12 kuud' : a}</b> ${nf(h)}\u00a0€`; };
  const kust = v => { const b = svg.getBoundingClientRect(), a = a0 + ((v.clientX - b.left) / b.width * W - HV) / (W - HV - 8) * (a1 - a0); naita(L.reduce((m, r, j) => Math.abs(r[0] - a) < Math.abs(L[m][0] - a) ? j : m, 0)); };
  svg.addEventListener('pointermove', kust); svg.addEventListener('pointerdown', kust); e.addEventListener('keydown', v => { const s = { ArrowLeft: -1, ArrowRight: 1 }[v.key]; if (s) { v.preventDefault(); naita(i + s); } }); naita(i);
}
function hinnaOsa(r) {
  const g = r.hind?.lugu; if (!g) return ''; const L = kaik(g), a = hinnaAasta(), M = [[5, 'viie'], [10, 'kümne']].map(([n, t]) => { const v = L.find(q => q[0] === a - n); return v && `${t} aastaga <b>${muutus(g.h, v[1])}</b>`; }).filter(Boolean);
  return `<h2>Korteri hind aastate kaupa <small>Ühe ruutmeetri hind</small></h2><p>${esc(g.koht)}${M.length ? ': ' + M.join(', ') : ''}.</p>${hinnaPilt(g)}<p class="mut">Hind on tehingute mediaan: pooltel juhtudel maksti ruutmeetri eest rohkem, pooltel vähem. Näitame ainult aastaid, kus tehinguid oli vähemalt 20.</p>`;
}
/* ---- Kraanivesi ---- */
/** Asula veevärgid ameti andmete viimase aasta proovide järgi. Vanema proovi põhjal ei ütle, kas vesi on praegu korras. Veevärki, millel tarbijaid ei ole, ei näita. */
function veeOsa(r) {
  const a = r.a, w = r.w.some(x => x.t) ? r.w.filter(x => x.t) : r.w, vana = new Date(new Date(SEIS.vesi) - 365 * 864e5).toISOString().slice(0, 10), viide = ` <a href="../vesi/#${encodeURIComponent([a.asula, a.kov, a.mk].join('|'))}">Vaata proove</a>`; if (!w.length) return fakt('tilk', '#0b6e84', 'Kraanivesi', 'Selle asula ühisveevärgi proove andmetes ei ole.');
  const paha = w.map(x => ({ x, N: Object.entries(x.a).filter(([, q]) => !q[3] && q[0] >= vana) })).filter(z => z.N.length), varske = w.filter(x => x.l >= vana), mitmes = w.length > 1 ? ` Selles asulas on ${w.length} veevärki, me ei tea, milline neist selle maja juurde tuleb.` : '';
  if (paha.length) { const { x, N } = paha[0]; return fakt('tilk', '#0b6e84', 'Proov ei vastanud nõuetele', `${esc(x.n)}: nõuetele ei vastanud ${esc(N.map(([n, q]) => `${n.toLowerCase()} (${kp(q[0])})`).join(', '))}.${mitmes}${viide}`); }
  if (varske.length === w.length) return fakt('tilk', '#0b6e84', 'Proovid vastasid nõuetele', `${esc(w[0].n)}: viimane proov ${kp(w[0].l)}.${mitmes}${viide}`);
  return fakt('tilk', '#0b6e84', 'Värsket proovi ei ole', `${esc(w.find(x => x.l < vana).n)}: viimane proov on ${kp(w.find(x => x.l < vana).l)}. Nii vana proovi järgi ei saa öelda, kas vesi on praegu korras.${mitmes}${viide}`);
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
const kirje = (z, lisa = '', paremal = '') => { const i = LOETELU.push(z) - 1; return `<li><button type="button" data-i="${i}"><b>${esc(z.n)}</b><small>${z.d < 15 ? 'siinsamas' : vm(z.d) + jalgsi(z.d)}${lisa ? `<br>${lisa}` : ''}</small>${paremal ? `<u>${paremal}</u>` : ''}</button></li>`; };
/** Koht, mille hüpikaken on kaardil lahti; paneelis on sama koha rida esile tõstetud. Kaardikihi objekt viitab kohale numbriga `o`. */
let esil = null; const KOHAD = [], kohaViit = z => z.viit ??= KOHAD.push(z) - 1, esilega = (L, R) => esil && R.includes(esil) && !L.includes(esil) ? [...L, esil] : L;
const TEEMA = { peatus: 'transport', pood: 'poed', kool: 'lapsed', gymnaasium: 'lapsed', lasteaed: 'lapsed', apteek: 'teenused', arst: 'teenused', suplus: 'vaba', sport: 'vaba', raamat: 'vaba', kultuur: 'vaba', mang: 'lapsed' };
/** Esil oleva koha rida: ülevaates teema rida, liini vaates peatus, turvalisuse all õnnetuste või varjumiskoha lõik, mujal loendi rida. */
const esilRida = () => { const q = v => $('info').querySelector(v); if (!esil) return null; if (esil.peatusNr >= 0) return q(`[data-p="${esil.peatusNr}"]`); if (jagu === 'ulevaade') return q(`[data-jagu="${TEEMA[esil.liik]}"]`); if (jagu === 'turva') return [...$('info').querySelectorAll('.fakt')].at(esil.liik === 'vari' ? -1 : 0); const i = LOETELU.indexOf(esil); return i < 0 ? null : q(`[data-i="${i}"]`); };
function margista(keri) {
  $('info').querySelector('[aria-current]')?.removeAttribute('aria-current'); $('info').querySelector('.lahemalt')?.remove(); if (!esil) { $('valitudmaja')?.remove(); return; } const e = esilRida(); if (!e) return; e.setAttribute('aria-current', 'true');
  if (e.dataset.i && (esil.kood || esil.u !== undefined)) { e.insertAdjacentHTML('afterend', `<div class="lahemalt" aria-live="polite">${esil.lugu || '<p class="mut">Küsin registrist lisa …</p>'}</div>`); if (!esil.lugu) lahemalt(esil); } if (!keri) return;
  const s = document.querySelector('.sisu'), S = s.getBoundingClientRect(), b = (e.dataset.i ? e.parentNode : e).getBoundingClientRect(), y = b.top - S.top, h = lai.matches ? S.height : Math.min(S.height, parseFloat(document.documentElement.style.getPropertyValue('--h')) - (S.top - $('leht').getBoundingClientRect().top)); // telefonis võib leht alles liikuda, loeb lõplik kõrgus
  if (y < 14 || y + b.height > h - 34) s.scrollTo({ top: Math.max(0, s.scrollTop + y - Math.max(18, Math.min(56, h - 34 - b.height))), behavior: rahulik.matches ? 'auto' : 'smooth' });
}
/** Kutsu kohe pärast hüpikakna avamist. Kui kohta paneelis veel ei ole, joonistab paneeli koos sellega; akna sulgemisel kaob ka märgistus. */
function esile(z) { if (!z) return; esil = z; hypik.on('close', () => { if (esil === z) { esil = null; margista(); } }); if (!esilRida()) joonista(); margista(true); }
/** Kaugemaid kui 10 km näitab ainult siis, kui lähemal on alla kolme. */
const loend = (pea, R, n, tyhi, f = kirje) => `<h2>${pea}</h2>${R.length ? `<ul class="kohad">${esilega(R.filter((z, i) => i < 3 || z.d <= 10000).slice(0, n), R).map(z => f(z)).join('')}</ul>` : `<p class="mut">${tyhi}</p>`}`;
/** Kui kooli või lasteaia kohal ehitatakse uut koolimaja, on kool selle aja tihti asenduspinnal. */
const oppekoht = (r, z) => kirje(z, r.ehitus?.pooleli?.some(p => /kool|lasteaed|õppe|school|teaching/i.test(p.s) && Math.hypot(p.x - z.x, p.y - z.y) < 60) ? 'Siin on uue maja ehitus pooleli, seega võib see praegu olla ajutiselt mujal' : '');
/** Osa, mida ei näita, kui kohti ei ole. */
const kohaOsa = (pea, R, n) => R.length ? loend(pea, R, n, '') : '';
const vastus = (suur, vaike = '') => `<p class="suur">${suur}${vaike ? `<small>${vaike}</small>` : ''}</p>`;
const lingid = L => `<div class="lingid">${siia(siin, L)}</div>`;
/** Väikseid poode kontrollitud nimekirjades ei ole, seega on poode vähemalt nii palju. */
const poode = r => { const n = kilomeetris(r.pood); return n ? `Kuni 1 km kaugusel on vähemalt ${mitu(n, 'toidupood', 'toidupoodi')}.` : 'Kuni 1 km kaugusel suure keti poodi ei ole.'; };
const lah = (R, tekst) => R[0] ? `${tekst} ${vm(R[0].d)}` : '';
/** Ülevaate rida: teema tähtsaim teadmine, vajutus avab teema. */
const rida = (k, suur, vaike, klass = '') => `<li><button type="button" data-jagu="${k}" style="--v:${JAGU[k].varv}"><i><svg viewBox="0 0 24 24" aria-hidden="true">${JAOMARK[k]}</svg></i><span><b class="${klass}">${suur}</b><small>${vaike}</small></span><svg class="edasi" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button></li>`;
/** Vaba aja lühikokkuvõte: lähim spordikoht ees, siis muu. */
const vabaPea = r => r.sport[0] ? [`Spordikohani ${vm(r.sport[0].d)}`, loetle(lah(r.raamat, 'Raamatukogu'), lah(r.kultuur, 'kultuurimaja'), lah(r.suplus, 'supluskoht'))] : [`Supluskohani ${vm(r.suplus[0].d)}`, esc(r.suplus[0].n) + '.'];
const loetle = (...L) => { const t = L.filter(Boolean).join(', '); return t && t[0].toUpperCase() + t.slice(1) + '.'; };
/** Korteri hinna muutus viie aastaga; vähese müügi puhul seda ülevaates ei näita, sest hind kõigub palju. */
const viisTekst = h => { const v = h?.lugu && kaik(h.lugu).find(q => q[0] === hinnaAasta() - 5); return v && h.lugu.n >= 60 && `hind viie aastaga ${muutus(h.lugu.h, v[1])}`; };
/** Hind käib maja järgi: kortermajas korteri ja eramus kogu maja hind. Kui maja liiki ei tea või see ei ole selge (näiteks paarismaja), sobivad mõlemad. */
const majaLiik = t => /üksikelamu|^eramu|suvila/i.test(t) ? 'eramu' : /kolme või enama korteriga|^korter|ühiselamu/i.test(t) ? 'korter' : /elamu/i.test(t) || !t ? '' : 'muu';
const linnOn = n => /linn$/i.test(n), majaEnne = h => !!h?.eramu && !h.eramu.lai && (!h.korter || h.korter.lai); // maja liiki ei tea: ees on see hind, mis on selle koha oma
/** Maja hind lausena. Kui külas endas müüdi alla viie maja, ütleme selle otse välja ega pane terve valla hinda selle koha hinnaks. */
const majaHind = (M, a) => M.lai ? vastus('Siinset maja hinda ei ole', `${esc(a.asula)}: kolme aasta jooksul müüdi alla viie eramu, nii vähese puhul amet hinda ei avalda. ${linnOn(M.koht) ? 'Terves linnas' : 'Terves vallas'} maksis eramu koos maaga tavaliselt ${nf(M.h)} € (${esc(M.koht)}, ${mitu(M.n, 'tehing', 'tehingut')} aastaga), aga eri paikades erineb hind mitu korda.`) : vastus(`${nf(M.h)} €`, `${M.aastaid === 3 ? 'Selle hinnaga müüdi viimase kolme aasta jooksul tavaliselt eramu koos maaga:' : 'Selle hinnaga müüdi viimase aasta jooksul tavaliselt eramu koos maaga:'} ${esc(M.koht)}, ${mitu(M.n, 'tehing', 'tehingut')}.`);
const korteriHind = (k, a) => k.lai ? vastus('Siinset korteri hinda ei ole', `${esc(a.asula)}: aasta jooksul müüdi alla viie korteri, nii vähese puhul amet hinda ei avalda. ${linnOn(k.koht) ? 'Terves linnas' : 'Terves vallas'} maksis korteri ruutmeeter tavaliselt ${nf(k.h)} € (${esc(k.koht)}, ${mitu(k.n, 'tehing', 'tehingut')} aastaga), aga eri paikades erineb hind mitu korda.`) : '';
const hindTekst = (h, tyyp) => { const maja = h?.eramu && tyyp !== 'korter' && (h.eramu.lai ? `${linnOn(h.eramu.koht) ? 'Terves linnas' : 'Terves vallas'} maksab maja tavaliselt ${nf(h.eramu.h)} €` : `Maja hind umbes ${nf(h.eramu.h)} €`), korter = h?.korter && (h.korter.lai ? `${linnOn(h.korter.koht) ? 'Terves linnas' : 'Terves vallas'} maksab korteri ruutmeeter ${nf(h.korter.h)} €` : `Korteri ruutmeeter ${nf(h.korter.h)} €`); return (tyyp === 'eramu' || !tyyp && majaEnne(h) ? maja || korter : korter || maja) || ''; };
const varguseHinnang = r => { const t = V.tavaline[r.a.kov]?.[r.v.k === 500 ? 0 : 2]; const n = r.v.kokku, palju = t != null && n > Math.max(3, t * 1.5), linn = linnOn(r.a.kov); return { t, palju, lause: t == null ? '' : palju || n * 1.5 < t ? `${palju ? linn ? 'Rohkem kui mujal linnas:' : 'Rohkem kui mujal vallas:' : linn ? 'Vähem kui mujal linnas:' : 'Vähem kui mujal vallas:'} sama suurel elamualal on neid tavaliselt ${nf(t)}.` : `${linn ? 'Mujal linnas on sama suurel elamualal tavaliselt' : 'Mujal vallas on sama suurel elamualal tavaliselt'} ${nf(t)}.` }; };
const OSA = {
  ulevaade(r) {
    const e = r.ehr, b = r.peatus[0], t = varguseHinnang(r), E = r.ehitus;
    return `<ul class="read">${rida('maja', e?.aasta ? `Maja aastast ${e.aasta}` : e?.reg ? 'Maja vanus teadmata' : hindTekst(r.hind, e?.tyyp) || 'Maja ja hind', `${esc(loetle(e?.algus))} ${loetle((e?.aasta || e?.reg) && hindTekst(r.hind, e.tyyp), e?.tyyp !== 'eramu' && viisTekst(r.hind))}`.trim() || 'Maja andmed ja kandi hinnad.')}
    ${rida('transport', b ? `Peatuseni ${vm(b.d)}` : 'Peatust lähedal ei ole', b ? `${esc(b.n)}, tööpäeval ${mitu(b.v, 'väljumine', 'väljumist')}.` : lah(r.rong, 'Rongipeatuseni') + '.')}
    ${rida('poed', `Toidupoeni ${vm(r.pood[0].d)}`, `${esc(r.pood[0].n)}. ${poode(r)}`)}
    ${rida('lapsed', `Koolini ${vm(r.kool[0].d)}`, loetle(lah(r.lasteaed, 'Lasteaed')))}
    ${rida('teenused', `Apteegini ${vm(r.apteek[0].d)}`, loetle(lah(r.arst, 'Perearst'), lah(r.pakk, 'pakiautomaat')))}
    ${rida('vaba', ...vabaPea(r))}
    ${rida('turva', `${mitu(r.v.kokku, 'vargus', 'vargust')} kahe aastaga`, `${t.lause} ${r.o.length ? `Liiklusõnnetusi oli viie aastaga ${nf(r.o.length)}.` : 'Liiklusõnnetusi viie aastaga ei olnud.'}`.trim(), t.palju ? 'palju' : '')}
    ${rida('tulevik', E ? E.viga ? 'Mis siia tuleb?' : E.veel ? 'Vaatan ehitusi …' : E.pooleli.length ? `${mitu(E.pooleli.length, 'ehitus', 'ehitust')} pooleli` : 'Pooleli ehitusi ei ole' : 'Vaatan ehitusi …', E && !E.viga && !E.veel ? `Kuni 1 km kaugusel. ${loetle(E.plaanis.length && `Plaanis on veel ${mitu(E.plaanis.length, 'maja', 'maja')}`, !E.menViga && `kehtivaid planeeringuid on ${nf(E.plaanid.length)}`)}` : 'Ehitisregister ja planeeringud.')}</ul>
    <p class="mut">Vahemaad on linnulennult. Mööda teed on kaugus pikem.</p>
    <button type="button" id="lisa" class="nupp vaikne vordle">${vordlus.some(sama(siin)) ? 'Võrdluses' : 'Lisa võrdlusse'}</button><div id="vordlus"></div><h2 class="veel">Veel selle koha kohta</h2>${lingid(['vanad', 'fotod', 'majad', 'paike', 'maasees', 'maapind', 'vaade', 'loomad', 'parand', 'oo', 'virmalised', 'saared'])}`;
  },
  maja(r) {
    const h = r.hind, k = h?.korter, e = r.ehr, i = e?.aasta ? vanus(e.aasta) : -1, sama = k && i >= 0 ? k.v[i] : 0, max = k ? Math.max(...k.v) : 0, a = r.a, M = h?.eramu, eramu = M && (e?.tyyp === 'eramu' || !e?.tyyp && majaEnne(h)), laeb = r.ehr === undefined && a.maja;
    return (eramu ? majaHind(M, a) + (k ? `<p>Korteri ruutmeeter maksab ${k.lai ? linnOn(k.koht) ? 'terves linnas' : 'terves vallas' : 'siin kandis'} ${nf(k.h)} €.</p>` : '') : k?.lai ? korteriHind(k, a) : k ? vastus(`${nf(k.h)} € ruutmeetri eest`, `Selle hinnaga müüdi viimase aasta jooksul tavaliselt korter: ${esc(k.koht)}, ${mitu(k.n, 'tehing', 'tehingut')}.${h.kov ? ` ${esc(a.kov)}: ${nf(h.kov)} €.` : ''}${sama ? ` Sama vanades majades (${AJANIMI[i]}) ${nf(sama)} €.` : ''}`) : D ? vastus('Korterite hinda ei ole', 'Siinkandis müüdi aasta jooksul alla viie korteri, nii vähese puhul amet hinda ei avalda.') : '')
      + (k && !k.lai && k.v.filter(Boolean).length > 1 ? `<h2>Korteri hind maja vanuse järgi <small>Ühe ruutmeetri hind</small></h2><table class="hinnaread ajajargud"><tbody>${k.v.map((v, j) => v ? `<tr${j === i ? ' class="see"' : ''}><th scope="row">${AJANIMI[j]}</th><td><s style="--w:${v / max};background:${ajaVarv(j)}"></s></td><td>${nf(v)} €</td></tr>` : '').join('')}</tbody></table><p class="mut">Samad värvid on majadel kaardil. Vajuta majale, siis näed aastat ehitisregistrist.</p>` : '')
      + ehitusOsa(r) + hinnaOsa(r) + (M && !eramu && !laeb && (!e?.tyyp || e.tyyp === 'muu' && !k) ? fakt('kula', '#51407a', `${nf(M.h)} €`, `maksis tavaliselt eramu koos maaga: ${esc(M.koht)}, ${mitu(M.n, 'tehing', 'tehingut')} ${M.aastaid === 3 ? 'viimase kolme aastaga' : 'viimase aastaga'}.${M.lai ? ` Hind käib ${linnOn(M.koht) ? 'terve linna' : 'terve valla'} kohta, siinne hind võib olla hoopis teine.` : ''}`) : '')
      + (e ? fakt('kodu', '#6a4fa0', e.aasta || (e.reg ? 'Aasta teadmata' : 'See maja'), `${e.aasta ? 'on ehitisregistris esmase kasutuse aasta. Vana maja puhul võib see olla ligikaudne või hilisema taastamise aasta. ' : e.reg ? `Registris on aasta ${e.reg}, aga sama aasta on seal väga paljudel naabermajadel. Tegelik vanus on ilmselt teine. ` : ''}${esc(e.algus)}.${e.read.length ? ' ' + esc(e.read.join(' ')) : ''}`) : r.ehr === undefined && a.maja ? '<p class="mut">Küsin maja andmeid ehitisregistrist …</p>' : '')
      + veeOsa(r)
      + (a.asula && !a.asula.endsWith('linnaosa') ? fakt('kula', '#2c5a3f', esc(a.asula), `<a href="../kula/#${encodeURIComponent(a.asula + '|' + a.kov)}">Kust see nimi tuli?</a>`) : '') + (D ? `<p class="mut">See ei ole selle maja hind, vaid piirkonna tehingute mediaan: pooltel juhtudel maksti rohkem, pooltel vähem. Arvesse lähevad ka vanad ja remonti vajavad kodud. Tehingud ${kp(D.alates)}–${kp(D.kuni)}.</p>` : '') + lingid(['majad', 'paike', 'vanad', 'maasees']);
  },
  transport(r) {
    if (liinOn(r)) return liiniVaade(r);
    const b = r.peatus, lahedal = (r.liinid || []).filter(g => g.d <= 1000).length;
    const soit = z => kirje(z, `${[...z.t].map(t => SOIDUK[t]).join(', ')}${z.l.size ? ` ${esc([...z.l].slice(0, 9).join(', '))}${z.l.size > 9 ? ' …' : ''}` : ''}`, `<strong>${nf(z.v)}</strong>väljumist`);
    return vastus(b[0] ? `Peatuseni ${vm(b[0].d)}` : 'Peatust ei ole', b[0] ? b[0].d <= 1000 ? `${esc(b[0].n)}.${lahedal ? ` Kuni 1 km kaugusel peatub ${mitu(lahedal, 'liin', 'liini')}.` : ''}` : 'Kuni 1 km kaugusel peatust ei ole.' : 'Kuni 12 km kaugusel ei ole ühtegi peatust.')
      + liinideOsa(r) + loend('Peatused', b, 4, 'Lähedal peatusi ei ole.', soit) + loend('Rong', r.rong, 2, 'Kuni 40 km kaugusel rongipeatust ei ole.', soit) + `<p class="mut">Väljumised on tavalise tööpäeva sõiduplaanist, ${kp(T.paev)}, mõlemad suunad kokku.</p>`;
  },
  poed: r => vastus(`Toidupoeni ${vm(r.pood[0].d)}`, poode(r)) + loend('Lähimad toidupoed', r.pood, 8, '') + '<p class="mut">Näitame Coopi, Grossi, Lidli, Maxima, Rimi ja Selveri poode. Väiksemaid poode siin ei ole, sest nende andmeid me ei saanud kinnitada.</p>',
  lapsed: r => vastus(`Koolini ${vm(r.kool[0].d)}`, loetle(lah(r.lasteaed, 'Lasteaed'))) + loend('Koolid', r.kool, 3, '', z => oppekoht(r, z)) + kohaOsa('Gümnaasiumid <small>10.–12. klass</small>', r.gymnaasium, 2) + lingid(['koolitee']) + loend('Lasteaiad', r.lasteaed, 5, '', z => oppekoht(r, z)) + kohaOsa('Mänguväljakud', r.mang, 4) + `<p class="mut">${r.mang.length ? 'Mänguväljakute andmed on Tartu linnalt.' : 'Mänguväljakuid näitame praegu ainult Tartus, sest mujal me ajakohaseid andmeid ei saanud.'}</p>` + '<p class="mut">Lapse kooli määrab linn või vald ja see ei pruugi olla lähim kool.</p><p class="mut">Näitame koole ja lasteaedu, mille asukohta kinnitab haridus- või ehitisregister. Mõni kool või lasteaed võib seetõttu puududa.</p>',
  teenused: r => vastus(`Apteegini ${vm(r.apteek[0].d)}`, loetle(lah(r.arst, 'Perearst'), lah(r.pakk, 'pakiautomaat'))) + loend('Apteegid', r.apteek, 3, '') + loend('Perearstid', r.arst, 3, '') + loend('Pakiautomaadid', r.pakk, 4, '') + '<p class="mut">Pakiautomaatidest näitame Omniva, Smartposti ja Venipaki (ka uDrop) omi. DPD andmeid me ei saanud kinnitada.</p>',
  vaba: r => vastus(...vabaPea(r)) + kohaOsa('Sport', r.sport, 6) + kohaOsa('Raamatukogud', r.raamat, 3) + kohaOsa('Kultuuri- ja külamajad', r.kultuur, 3) + loend('Supluskohad', r.suplus, 3, '')
    + (S.seisud?.raamat ? `<p class="mut">Spordikohad on Eesti spordiregistrist: need, mille andmeid on uuendatud alates ${kp(S.seisud.sport)}. Kooli saal või staadion ei pruugi olla kõigile avatud.</p><p class="mut">Raamatukogud ja kultuurimajad on Maa- ja Ruumiametilt, seis ${kp(S.seisud.raamat)}.</p>` : '') + lingid(['suplus', 'matk', 'loomad', 'parand']),
  turva(r) {
    const v = r.v, { palju, lause } = varguseHinnang(r), n = r.o.length;
    return vastus(`<span class="${palju ? 'palju' : ''}">${mitu(v.kokku, 'vargus', 'vargust')} kahe aastaga</span>`, `Nii palju oli neid kaardil märgitud ruudus, mille külg on ${v.k === 500 ? '500 m' : '1 km'}. ${lause}`) + (v.kokku ? `<div class="kolm"><div><b>${nf(v.kodu)}</b>kodust, keldrist või trepikojast</div><div><b>${nf(v.ratas)}</b>${v.ratas === 1 ? 'jalgratas või mopeed' : 'jalgratast või mopeedi'}</div><div><b>${nf(v.muu)}</b>mujalt</div></div>` : '')
      + fakt('auto', '#c8102e', `${mitu(n, 'liiklusõnnetus', 'liiklusõnnetust')} viie aastaga`, `Kuni 500 m kaugusel. Loeme neid, kus keegi sai viga või hukkus.${n ? ` Punane punkt: jalakäija või ratturiga (${nf(r.oj)}). Hall punkt: muu õnnetus (${nf(n - r.oj)}).` : ''}`, 'sonaga') + fakt('vari', '#3c5c46', vm(r.h.d), `lähima avaliku varjumiskohani: ${esc(r.h.n)}, ${esc(aadress(r.h.a))}. ` + 'Kodus või tööl jää ohu korral paigale. Avalik varjumiskoht on neile, kes on sel hetkel tänaval selle lähedal.');
  },
  tulevik(r) {
    const E = r.ehitus; if (!E) return '<p class="mut">Vaatan ehitisregistrit ja planeeringuid …</p>'; if (E.viga) return `${vastus('Register praegu ei vasta', 'Ehituste andmed tulevad otse Maa- ja Ruumiametilt.')}<button type="button" class="nupp" id="uuesti">Proovi uuesti</button>`;
    const R = E.pooleli, maja = z => kirje(z, ehitusRida(z));
    return vastus(E.veel ? 'Otsin ehitusi …' : R.length ? `${mitu(R.length, 'ehitus', 'ehitust')} pooleli` : 'Pooleli ehitusi ei ole', E.veel ? 'Esimesed on juba siin. Ehitisregistrist võib neid juurde tulla.' : `Kuni 1 km kaugusel. ${loetle(E.plaanis.length && `Plaanis on ${mitu(E.plaanis.length, 'maja', 'maja')}`, !E.menViga && `planeeringuid ${nf(E.plaanid.length)}`, E.raie && `lubatud raieid ${nf(E.raie)}`)}`) + (R.length ? loend('Pooleli', R, 5, '', maja) : '') + (E.plaanis.length ? loend('Plaanis', E.plaanis, 5, '', maja) : '') + (E.men.length ? loend('Planeeringud, mis on tegemisel', E.men, 4, '', z => kirje(z, esc(z.s))) : '') + (E.plaanid.length ? loend('Kehtivad planeeringud', E.plaanid, 4, '', z => kirje(z, esc(z.s))) : '') + '<p class="mut">Näitame ainult ehitusi, mida ehitisregister kinnitab: ehitus algas viimase kolme aasta jooksul või ehitusluba anti või taotleti viimase kahe aasta jooksul ja kasutusluba veel ei ole. Andmed küsime registrist siis, kui avad lehe.</p>' + (E.vaikib ? '<p class="mut">Register ei vastanud kõigi ehituste kohta. Osa võib siit puududa.</p>' : '') + (E.menViga ? '<p class="mut">Tallinna planeeringute register ei vastanud, seega võib planeeringuid siit puududa.</p>' : '') + '<p class="mut">Enne 2015. aastat tehtud planeeringu toome välja siis, kui selle alal on mõni maja veel pooleli või plaanis.</p>' + lingid(['tulevik']);
  },
};
/* ---- Andmete selgitus lehe lõpus: iga teema juures ainult see, mis käib selle teema kohta ---- */
let SEIS;
const KAUGUS = () => ['Kuidas kaugust mõõdame?', 'Vahemaa on linnulennult. Kõndimise aeg on hinnang.'], KUST = n => [n, `Näitame ainult kohti, mille andmed tulevad ametilt või koha pidajalt või on nendega võrreldud. Seis ${kp(SEIS.kohad)}.`];
const SELGITUS = {
  ulevaade: () => [['Kui värsked on andmed?', `<span>Poed, koolid ja teenused<b>${kp(SEIS.kohad)}</b></span><span>Vargused<b>${kp(SEIS.vargused)}</b></span><span>Liiklusõnnetused<b>${kp(SEIS.onnetused)}</b></span><span>Suplusvesi<b>${kp(SEIS.vesi)}</b></span>`], KAUGUS()],
  maja: () => [], tulevik: () => [], transport: () => [KAUGUS()], poed: () => [KUST('Millised poed on siin?'), KAUGUS()], lapsed: () => [KAUGUS()], teenused: () => [KUST('Millised teenused on siin?'), KAUGUS()], vaba: () => [['Kust on suplusvee andmed?', `Terviseameti proovidest, viimane on võetud ${kp(SEIS.vesi)}.`], KAUGUS()],
  turva: () => [['Kust on varguste andmed?', `Politseilt, ${kp(V.alates)}–${kp(V.kuni)}. Politsei ei avalda täpset kohta, vaid ruudu, mille külg on 500 m või 1 km. Seepärast ei saa öelda, millises majas midagi juhtus.`], ['Mida me varguste hulka ei loe?', `Poodide, teenindusettevõtete ja tanklate vargusi. Puudu on ka ${nf(V.ruuduta, 1)}% vargustest, sest politsei andmetes ei ole nende asukohta.`], ['Kust on õnnetuste andmed?', `Transpordiametilt, viimased viis aastat kuni ${kp(SEIS.onnetused)}.`]],
};
const selgita = () => { const L = SELGITUS[jagu]().map(([k, t]) => `<div><dt>${k}</dt><dd>${t}</dd></div>`).join(''); if ($('selgitus').dataset.jagu !== jagu) { $('selgitus').dataset.jagu = jagu; $('selgitus').innerHTML = L; seaSelgitused($('selgitus')); $('selgitus').hidden = !L; } };
/* ---- Kaart: iga teema näitab oma kohti ---- */
const KAARDIL = { ulevaade: r => ({ mark: [r.peatus[0], r.pood[0], r.kool[0], r.lasteaed[0], r.apteek[0], r.arst[0], r.suplus[0].d < 3000 && r.suplus[0]].filter(z => z && z.d < 6000) }), maja: () => ({ mark: [] }), transport: r => ({ mark: liinOn(r) ? [] : [...r.peatus.slice(0, 4), ...r.rong.slice(0, 1).filter(z => z.d < 5000)] }),
  poed: r => ({ mark: r.pood.slice(0, 5), tapid: r.pood.slice(5) }), lapsed: r => ({ mark: [...r.kool.slice(0, 3), ...r.gymnaasium.slice(0, 2), ...r.lasteaed.slice(0, 4), ...r.mang.slice(0, 3)] }), teenused: r => ({ mark: [...r.apteek.slice(0, 2), ...r.arst.slice(0, 2), ...r.pakk.slice(0, 3)] }), vaba: r => ({ mark: [...r.sport.slice(0, 4), ...r.raamat.slice(0, 2), ...r.kultuur.slice(0, 2), ...r.suplus.slice(0, 2)], tapid: r.sport.slice(4, 25) }), turva: r => ({ mark: [{ ...r.h, liik: 'vari' }], ruut: true }), tulevik: r => ({ mark: [], alad: r.ehitus && !r.ehitus.viga }) };
const LIIGIVARV = { peatus: '#0a66a8', rong: '#3c4a9a', pood: '#1f7a3d', kool: '#0a4fa8', gymnaasium: '#3c4a9a', lasteaed: '#b0610a', apteek: '#b3263f', arst: '#8a2f8f', pakk: '#6b5a12', mang: '#0f6f6a', sport: '#0f6f6a', raamat: '#6b4a2a', kultuur: '#8a2f8f', suplus: '#0b6e84', vari: '#3c5c46' };
const margiNimi = z => z.liik === 'vari' ? 'Varjumiskoht: ' + z.n : z.n.toLowerCase().includes(LIIK[z.liik][1].toLowerCase()) ? z.n : `${LIIK[z.liik][1]}: ${z.n}`;
function vaatle(z) { if (!m) return; hypikaken(m, LEST.ll(z.x, z.y), z.a && z.g ? majaTekst(z, nyyd) : z.liik ? margiNimi(z) : z.G ? ehitusTekst(z) : z.n); if (!lai.matches) leheKoht(1); esile(z); m.easeTo({ center: LEST.ll(z.x, z.y), zoom: Math.max(m.getZoom(), Math.min(15.5, 15.5 - Math.log2(Math.max(1, z.d / 2500)))), padding: varu(20), duration: rahulik.matches ? 0 : 700 }); }
function kaart(lend) {
  if (!m || !siin) return; const r = nyyd, a = siin, k = KAARDIL[jagu](r), v = r.v, R = jagu === 'turva' ? 500 : 1000; hypik?.remove(); margid.forEach(z => z.remove());
  allikas(m, 'ruut', k.ruut ? ruut(v.x, v.y, v.k) : FC([])); allikas(m, 'ring', ring(a.x, a.y, R)); allikas(m, 'valjas', valjas(a.x, a.y, R)); const ylal = a.y - v.y < v.k / 2; // silt ruudu sellel serval, kust kodu on kaugemal; ringi silt vastasküljel
  const kaetud = Y => k.mark.some(z => Math.abs(z.x - a.x) < R * .28 && Y > z.y - R * .08 && Y < z.y + R * .4), all = k.ruut ? ylal : kaetud(a.y + R) && !kaetud(a.y - R); // ringi silt sinna, kus nööpnõel seda ei kata
  allikas(m, 'sildid', FC([k.ruut && punkt(v.x + v.k / 2, v.y + (ylal ? v.k : 0), { t: mitu(v.kokku, 'vargus', 'vargust'), v: '#8f2f22' }), punkt(a.x, a.y + (all ? -R : R), { t: R === 500 ? '500 m' : '1 km', v: '#2b3566' })].filter(Boolean)));
  allikas(m, 'onn', FC(k.ruut ? [...r.o].sort((p, q) => (p[4] & 3 ? 1 : 0) - (q[4] & 3 ? 1 : 0)).map(p => punkt(p[0], p[1], { j: p[4] & 3 ? 1 : 0, t: `${p[4] & 3 ? 'Jalakäija või ratturiga õnnetus' : 'Liiklusõnnetus'}, ${p[2]}${p[5] ? ', hukkunuga' : ''}` })) : []));
  const E = k.alad && r.ehitus; allikas(m, 'tapid', FC(E ? [...E.plaanis, ...E.pooleli].map(z => punkt(z.x, z.y, { o: kohaViit(z), t: ehitusTekst(z), v: z.pool ? '#d1490f' : '#2f5fc4' })) : (k.tapid || []).map(z => punkt(z.x, z.y, { o: kohaViit(z), t: margiNimi(z), v: LIIGIVARV[z.liik] })))); allikas(m, 'alad', FC(E ? [...E.alad, ...E.majad] : []));
  margid = [...k.mark.map(z => mark(m, z.x, z.y, { ikoon: LIIK[z.liik][0], varv: LIIGIVARV[z.liik], nimi: margiNimi(z), vajuta: () => vaatle(z) })), mark(m, a.x, a.y, { ikoon: 'kodu', varv: '#f2701c', nimi: a.t, valitud: true })];
  kalluta(); majadKaardile(r); liinidKaardile(r); const liigid = [...new Set(k.mark.map(z => z.liik))], maja = jagu === 'maja', EM = maja && r.ehitus && !r.ehitus.viga && r.ehitus, soidukid = jagu !== 'transport' || !r.liinid ? [] : liinOn(r) ? [liinOn(r).liik] : [...new Set(r.liinid.slice(0, liine).map(g => g.liik))];
  legend(m, [['kodu', '#f2701c', 'Valitud koht'], ['ring', '#2b3566', R === 500 ? '500 m ring, siit loeme õnnetused' : 'Ring raadiusega 1 km'], k.ruut && ['ruut', '#a63a2b', `Varguste ruut, ${v.k === 500 ? '500 × 500 m' : '1 × 1 km'}`], k.ruut && r.oj && ['punkt', '#c8102e', 'Õnnetus jalakäija või ratturiga'], k.ruut && r.o.length > r.oj && ['punkt', '#5f676d', 'Muu liiklusõnnetus'], ...liigid.map(l => [LIIK[l][0], LIIGIVARV[l], LIIK[l][1]]), E && E.pooleli.length && ['punkt', '#d1490f', 'Ehitus pooleli'], E && E.plaanis.length && ['punkt', '#2f5fc4', 'Uus maja plaanis'], E && E.plaanid.length && ['ruut', '#7a4fb0', 'Planeering kehtib'], E && E.men.length && ['ruut kriips', '#0b7f8c', 'Planeering on tegemisel'],
    ...(maja && r.majad?.length ? AJAD.filter(q => r.majad.some(z => z.j >= q[0] && z.j <= q[1]) || EM && EM.plaanis.some(z => z.praegu?.a && praeguVarv(z.praegu) === q[3])).map(q => ['ruut taus', q[3], q[2]]) : []), EM && EM.pooleli.length && ['ruut taus', '#12a86b', 'Ehitus pooleli'], EM && EM.plaanis.length && ['ruut kriips tyhi', '#0a7a4e', 'Uus maja plaanis'], EM && EM.men.length && ['ruut kriips', '#0b7f8c', 'Planeering on tegemisel'], ...soidukid.map(l => ['joon', LIINID[l][1], LIINID[l][0]])]);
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
  LOETELU.length = 0; const s = document.querySelector('.sisu'), y = s.scrollTop; if (jagu === 'transport') liinid(nyyd); if (jagu === 'maja') vanused(nyyd); $('info').innerHTML = (siin.umbes ? `<div class="rohk umbkaudne"><p><b>Asukoht on umbkaudne, eksimus kuni ${vm(siin.umbes)}.</b> Koolid, hinnad ja kaugused võivad seepärast olla valed. Kirjuta oma aadress või vajuta kaardil oma majale.</p><button type="button" class="nupp" data-aadress>Kirjuta aadress</button></div>` : '') + OSA[jagu](nyyd); selgita(); if (jagu === 'maja' && esil?.g && esil.a && !LOETELU.includes(esil)) $('info').insertAdjacentHTML('afterbegin', `<div id="valitudmaja"><h2>Valitud maja</h2><ul class="kohad">${kirje(esil, esc(esil.liik) + (esil.k > 1 ? `, ${mitu(esil.k, 'korrus', 'korrust')}` : ''), `<strong>${esil.a}</strong>`)}</ul></div>`); margista(); s.scrollTop = keri ? 0 : y; if (jagu === 'maja' && nyyd.hind?.lugu) hinnaOsuti(nyyd.hind.lugu); if (jagu === 'ulevaade') { tabel(); $('lisa').onclick = lisa; } const u = $('uuesti'); if (u) u.onclick = () => { delete nyyd.ehitus; joonista(); ehitused(siin, jrk); };
  for (const b of $('jaod').children) { const see = b.dataset.jagu === jagu; b.setAttribute('aria-pressed', see); if (see && keri) $('jaod').scrollTo({ left: b.offsetLeft - $('jaod').firstChild.offsetLeft - 30, behavior: rahulik.matches ? 'auto' : 'smooth' }); }
}
function vali(k) { esil = liin = null; liine = 8; jagu = k; jata('jagu', k); joonista(true); leheKoht(1); kaart(true); }
function naita(a, lend = true) {
  siin = a; const nr = ++jrk; onKoht(a); ajalukku(kohaAadress(a)); nyyd = arvuta(a); esil = liin = null; liine = 8; $('jaod').hidden = false; $('pealkiri').textContent = a.t; const u = asumOn(a); $('alapealkiri').textContent = [...new Set([u?.nimi, a.kov !== a.asula && a.t.includes(a.asula) ? a.kov : '', a.mk])].filter(Boolean).join(', ');
  joonista(true); kaart(lend); maja(a, nr); ehitused(a, nr);
}
const lisa = () => { const r = nyyd, a = siin; if (!vordlus.some(sama(a))) vordlus = [...vordlus, { t: a.t, x: a.x, v: r.v.kokku, k: r.v.k, o: r.o.length, kool: r.kool[0].d, h: r.h.d, hind: !r.hind?.korter?.lai && r.hind?.korter?.h || 0, bus: r.peatus[0]?.d, pood: r.pood[0].d }].slice(-4); jata('vordlus', JSON.stringify(vordlus)); $('lisa').textContent = 'Võrdluses'; tabel(); leheKoht(2); $('vordlus').scrollIntoView({ block: 'nearest', behavior: rahulik.matches ? 'auto' : 'smooth' }); };
/** Maja andmed ehitisregistrist. Kui register ei vasta või maja seal ei ole, jääb rida lihtsalt ära. */
async function maja(a, nr) {
  if (!a.maja) return; let e = null;
  try {
    const kood = a.ehr || (await inads({ x: Math.round(a.x), y: Math.round(a.y), results: 1, nearest: 1, features: 'EHITISHOONE' })).filter(h => +h.kaugus <= 15)[0]?.tunnus; if (nr !== jrk) return; if (!kood) throw 0;
    const E = (await hangi('https://livekluster.ehr.ee/api/building/v3/buildingData?ehr_code=' + encodeURIComponent(kood), 12000)).ehitis, M = E.ehitiseAndmed, F = E.ehitisePohiandmed;
    const N = k => ehrNait(E, k), mark = ehrMark(E);
    const m2 = +F.suletud_netopind, k = +F.maxKorrusteArv, aasta = /^\d{4}$/.test(M.esmaneKasutus) && +M.esmaneKasutus, liik = (M.kaosIdTxt || M.nimetus || '').replace(/^Muu kolme või enama korteriga elamu$/, 'Kortermaja');
    const read = [N('KONS_KKONSTR') && `Kandev osa: ${N('KONS_KKONSTR')}.`, N('KONS_KATUS') && `Katus: ${N('KONS_KATUS')}.`, N('TEHNO_SOOJUSA') && `Küte: ${N('TEHNO_SOOJUSA')}.`, mark && `Energiamärgis ${mark}.`, /mälestis/.test(N('EHITIS_MALESTIS')) && 'Maja on kultuurimälestis.'].filter(Boolean);
    const algus = [liik, k > 0 && `${k} ${k === 1 ? 'korrus' : 'korrust'}`, m2 > 0 && `${nf(m2)} m²`].filter(Boolean).join(', '); await laeTaide(); const kahtlane = aasta && taideAasta(aasta, ['', a.kov, a.asula]); // sama aasta väga paljudel naabritel on registris hiljem täidetud, sama kontroll on lehel „Majade vanus"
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
  const J = new Map(); let Pl = [], raie = 0, men = [], menViga = false; const lisa = (kood, z) => { const v = J.get(kood); if (v) v.G.push(...z.G); else J.set(kood, { kood, ...z }); }, sisu = (liik, m2, k) => [liik, k > 1 && mitu(k, 'korrus', 'korrust'), m2 > 0 && `${nf(m2)} m²`].filter(Boolean).join(', ');
  let vaikib = 0; const kinnita = () => Promise.all([...J.values()].filter(z => z.d <= R && !z.abi && z.kinnitus === undefined).map(z => ehrKinnitus(z.kood, z.pool).then(k => { z.kinnitus = k; if (k?.algab) z.pool = false; }, () => { z.kinnitus = null; vaikib++; }))); // kinnituseta ehitust ei näita
  const E = (veel = false) => { // paneeli ja kaardi andmed sellest, mis praeguseks käes on
    const M = [...J.values()].filter(z => z.d <= R && !z.abi && z.kinnitus).sort((p, q) => q.m2 - p.m2 || p.d - q.d), alad = Pl.map(f => ({ g: f.geometry, aeg: (f.properties.kehtestkp || '').slice(0, 10), n: planNimi(f.properties.plannim), e: f.properties.planeesm, u: viide(f.properties.plank_url) || viide(f.properties.planviide) || '', s: [f.properties.kehtestkp ? `Kehtestatud ${kp(f.properties.kehtestkp.slice(0, 10))}` : 'Kehtib', f.properties.osa && 'osa sellest on juba kehtetu'].filter(Boolean).join(', '), ...kese(f.geometry) })).filter(z => z.d <= R && (z.aeg >= PLAANE_ALATES || M.some(q => alaSees(z.g, q.x, q.y)))).sort((p, q) => q.aeg.localeCompare(p.aeg));
    return { veel, vaikib, menViga, pooleli: M.filter(z => z.pool), plaanis: M.filter(z => !z.pool), plaanid: alad, men, raie, majad: M.flatMap(z => z.G.map(g => ({ type: 'Feature', geometry: g, properties: { o: kohaViit(z), l: z.pool ? 1 : 0, t: ehitusTekst(z) } }))), alad: [...alad.map(z => ({ type: 'Feature', geometry: z.g, properties: { o: kohaViit(z), l: 2, t: z.n } })), ...men.map(z => ({ type: 'Feature', geometry: z.g, properties: { o: kohaViit(z), l: 3, t: `Planeering on tegemisel: ${z.n}` } }))] };
  };
  try {
    const [M, P2, Ra, T] = await Promise.all([kysi(HOONED, " AND seisund IN ('Püstitamisel','Kavandatav')", 900), kysi('planeeringud:detail_plan_ala', '', 400).then(F => kehtivadPlaanid(b, F)), kysi('metsaregister:teatis', " AND otsus='JAH'", 200).catch(() => []), tallinnas(b) ? hangi(TPR(b), 20000).then(d => d.features, () => { menViga = true; return []; }) : []]);
    for (const f of await osadOigeks(M)) { const p = f.properties, kood = parseInt(p.ehr_gid), m2 = Math.round(+p.suletud_netopind) || 0; if (kood >= UUS && f.geometry && /^(Püstit|Kavand)/.test(p.seisund)) lisa(kood, { G: [f.geometry], pool: p.seisund === 'Püstitamisel', m2, abi: ABIHOONE.test(p.kaos_kood_peamine || ''), n: p.ads_lahiaadress || 'Aadress puudub', s: sisu(liigiNimi(p.kaos_nimetus_peamine || p.nimetus), m2, +p.max_korruste_arv), ...kese(f.geometry) }); }
    Pl = P2.Pl; menViga ||= !!P2.viga; raie = new Set(Ra.filter(f => (f.properties.kehtiv_kuni || '9').slice(0, 10) >= tana && kese(f.geometry).d <= R).map(f => f.properties.teatise_nr)).size;
    men = T.filter(f => f.geometry).map(f => { const p = f.properties, aeg = t => t ? new Date(t).toISOString().slice(0, 10) : '', av = p.avliik_nimi && aeg(p.lopetamiseaeg || p.alustamiseaeg) >= tana; return { g: f.geometry, av, n: planNimi(p.nimetus), e: p.eesmark, u: viide(p.link_sum_andmetele) || '', s: av ? `${p.avliik_nimi}: ${kp(aeg(p.alustamiseaeg))}` : p.seisundi_nimi || 'Tegemisel', ...kese(f.geometry) }; }).filter(z => z.d <= R).sort((p, q) => q.av - p.av || p.d - q.d);
  } catch (e) { console.warn(e); return naita({ viga: true }); }
  await kinnita(); if (nr !== jrk) return; naita(E(true)); let T = []; try { T = await ehrTulemas(a.x - R, a.y - R, a.x + R, a.y + R, k => J.has(k)); } catch (e) { console.warn(e); /* kiire kiht on juba ees */ } if (nr !== jrk) return;
  for (const t of T) lisa(t.kood, { G: t.kujud.map(k => ({ type: k.type, coordinates: k.coordinates })), pool: t.pool, m2: t.m2, abi: t.abi, n: t.t, s: sisu(t.n, t.m2, t.k), praegu: t.praegu, x: t.kujud[0].kese[0], y: t.kujud[0].kese[1], d: Math.min(...t.kujud.map(k => Math.hypot(k.kese[0] - a.x, k.kese[1] - a.y))) }); await kinnita(); naita(E());
}
function tabel() {
  if (!vordlus.length) { $('vordlus').innerHTML = ''; return; }
  const rida = (n, f) => `<tr><th scope="row">${n}</th>${vordlus.map(z => `<td>${f(z)}</td>`).join('')}</tr>`;
  $('vordlus').innerHTML = `<div class="rohk keri"><table><tr><td></td>${vordlus.map((z, i) => `<th scope="col">${esc(z.t)}<br><button type="button" class="eemalda" data-e="${i}">Eemalda</button></th>`).join('')}</tr>${rida('Korteri ruutmeeter', z => z.hind ? nf(z.hind) + ' €' : '–')}${rida('Peatuseni', z => z.bus ? vm(z.bus) : '–')}${rida('Poeni', z => z.pood ? vm(z.pood) : '–')}${rida('Koolini', z => vm(z.kool))}${rida('Vargusi kahe aastaga', z => `${nf(z.v)}<small>${z.k === 500 ? '500 m' : '1 km'} ruut</small>`)}${rida('Õnnetusi viie aastaga', z => nf(z.o))}</table></div>`;
  $('vordlus').onclick = e => { const i = e.target.dataset.e; if (i !== undefined) { vordlus.splice(i, 1); jata('vordlus', JSON.stringify(vordlus)); $('lisa').textContent = vordlus.some(sama(siin)) ? 'Võrdluses' : 'Lisa võrdlusse'; tabel(); } };
}
(async () => {
  let siitOk; const siitP = new Promise(r => { siitOk = r; }), kaartP = avaKaart({ asukoht: (...c) => siitP.then(f => f(...c)) }); kaartP.catch(() => {}); // kaart ei oota andmeid
  $('info').innerHTML = '<p class="ootab">Laen andmeid …</p>'; let vesi, varju, kodu, suplus;
  try { [V, O, varju, vesi, kodu, suplus, P, D] = await Promise.all([...['vargused', 'onnetus', 'varju', 'vesi', 'kodu', 'suplus'].map(andmed), hangi('asumid.json'), andmed('hinnad').catch(() => null)]); } catch (e) { return viga($('info'), e); }
  H = varju.read; W = vesi.read; L = suplus.read.filter(s => !s.u); T = lahti(kodu.peatused, 6); T.paev = kodu.paev; S = Object.fromEntries(Object.entries(kodu.kohad).map(([k, v]) => [k, lahti(v, 3)])); S.seisud = kodu.seisud; V.k = new Map(V.read.map(r => [r.slice(0, 3).join(), r.slice(3)])); O.aasta = +O.kuni.slice(0, 4) - (+O.kuni.slice(5, 7) < 7);
  SEIS = { vargused: V.kuni, onnetused: O.kuni, vesi: vesi.kuni, kohad: kodu.seis };
  $('jaod').innerHTML = JAOD.map(([k, n, , v]) => `<button type="button" data-jagu="${k}" style="--v:${v}" aria-pressed="false"><i><svg viewBox="0 0 24 24" aria-hidden="true">${JAOMARK[k]}</svg></i>${n}</button>`).join('');
  $('jaod').addEventListener('click', e => { const b = e.target.closest('[data-jagu]'); if (b) vali(b.dataset.jagu); }); $('jaod').addEventListener('wheel', e => { if ($('jaod').scrollWidth > $('jaod').clientWidth && Math.abs(e.deltaY) > Math.abs(e.deltaX)) { e.preventDefault(); $('jaod').scrollLeft += e.deltaY; } }, { passive: false }); const servad = () => { const j = $('jaod'); j.classList.toggle('algus', j.scrollLeft < 8); j.classList.toggle('lopus', j.scrollLeft + j.clientWidth >= j.scrollWidth - 8); }; $('jaod').addEventListener('scroll', servad, { passive: true }); new ResizeObserver(servad).observe($('jaod'));
  $('info').addEventListener('click', e => { const b = e.target.closest('button'), D = b?.dataset; if (!b) return; if ('aadress' in D) { $('otsi').value = ''; $('otsi').focus(); } else if (D.jagu) vali(D.jagu); else if (D.i) vaatle(LOETELU[+D.i]); else if (D.liin) avaLiin(D.liin); else if ('liinid' in D) avaLiin(null); else if (D.siht) avaLiin(liin.k, +D.siht); else if ('liine' in D) { liine += 30; joonista(); kaart(false); } else if ('koikpeatused' in D) { liin.koik = true; joonista(); } });
  const kirjuta = otsing($('otsi'), $('vasted'), aadressid, k => { leheKoht(1); naita(k); });
  const siit = (lon, lat) => kaardilt(lon, lat, k => { kirjuta(k.t); naita(k); });
  $('info').innerHTML = `<div class="rohk"><p>Mõtled kodu ostmisele või tahad oma kanti paremini tunda? Näitame ühe aadressi kohta korraga hindu, ühistransporti, toidupoode, koole, apteeke, perearste, turvalisust ja seda, mida ümbruses ehitatakse.</p><p style="margin-bottom:6px">Proovi näiteks:</p><div class="kiibid" style="margin:0"><button type="button">Telliskivi tn 35, Tallinn</button><button type="button">Riia 24, Tartu</button><button type="button">Käsmu küla</button></div></div>`;
  // Teistelt lehtedelt tulles on koht aadressiribal: nimi|x|y
  const [t0, x0, y0] = (() => { try { return decodeURIComponent(location.hash.slice(1)).split('|'); } catch { return []; } })();
  if (+x0 && +y0) { const k = (await aadressid(t0).catch(() => [])).find(z => Math.hypot(z.x - x0, z.y - y0) < 200) || await kohal(...LEST.ll(+x0, +y0)).catch(() => null); if (k && !siin) { kirjuta(k.t); jataKoht(k, loendil); naita(k); } }
  ajalugu.taasta = () => { const k = lingiKoht(); if (!k || ajalugu.kohad.has(kohaTunnus(location.hash))) return; kohal(...LEST.ll(k.x, k.y)).then(z => { if (z) { kirjuta(k.t); naita({ ...z, t: k.t }); } }, () => location.reload()); return true; };
  meenuta(k => { kirjuta(k.t); naita(k); });
  if (!siin) $('info').querySelector('.kiibid').onclick = async e => { if (!e.target.matches('button')) return; try { const k = (await aadressid(e.target.textContent))[0]; kirjuta(k.t); jataKoht(k); naita(k); } catch { teade('Aadressiotsing praegu ei vasta.'); } };
  siitOk(siit); m = await kaartP;
  for (const i of ['alad', 'ruut', 'ring', 'valjas', 'sildid', 'onn', 'tapid']) allikas(m, i, FC([]));
  const suur = (a, b) => ['interpolate', ['linear'], ['zoom'], 12, a, 16, b];
  // Kaugelt vaadates on kaardil kõik poed, koolid, apteegid ja muud kohad, millest leht räägib; aadressi juures ainult lähimad
  const LIIGID = { sport: '#0f6f6a', kultuur: '#0f6f6a', raamat: '#0f6f6a', pood: '#1f7a3d', lasteaed: '#0a4fa8', kool: '#0a4fa8', gymnaasium: '#0a4fa8', apteek: '#b3263f', arst: '#b3263f' };
  allikas(m, 'koik', FC(Object.entries(LIIGID).flatMap(([k, v]) => S[k].map(q => punkt(q[0], q[1], { v }))))); m.addLayer({ id: 'koik', type: 'circle', source: 'koik', maxzoom: 11, paint: { 'circle-color': ['get', 'v'], 'circle-radius': ['interpolate', ['linear'], ['zoom'], 5.5, 1.7, 8, 2.8, 11, 5], 'circle-opacity': ['interpolate', ['linear'], ['zoom'], 10, .85, 11, 0] } });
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
  if (siin) kaart(true); else legend(m, [['punkt', '#1f7a3d', 'Pood'], ['punkt', '#0a4fa8', 'Kool või lasteaed'], ['punkt', '#b3263f', 'Apteek või arst'], ['punkt', '#0f6f6a', 'Sport, raamatukogu või kultuurimaja']]); if (!siin) m.fitBounds([[21.8, 57.5], [28.2, 59.7]], { padding: varu(10), duration: 0 });
})();
