// Kodu ümbrus: ülevaade ja kümme teemat (filtrid). Kohad ja sõiduplaan `kant`, hinnad `hind`, maja ja ehitused otse registritest
let V, O, H, K, W, T, L, A, D, S, P, m, siin, margid = [], jrk = 0, jagu = 'ulevaade', nyyd = {};
Object.assign(IKOON, {
  koik: '<path d="M4 4h7v7H4zm9 0h7v7h-7zM4 13h7v7H4zm9 0h7v7h-7z"/>',
  buss: '<path fill-rule="evenodd" d="M6 3h12a2 2 0 0 1 2 2v12a2 2 0 0 1-1 1.7V20a1 1 0 0 1-1 1h-1.500a1 1 0 0 1-1-1v-1h-7v1a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1v-1.300A2 2 0 0 1 4 17V5a2 2 0 0 1 2-2zm.5 3v6h11V6zm1 8a1.300 1.300 0 1 0 0 2.600 1.300 1.300 0 0 0 0-2.600zm9 0a1.300 1.300 0 1 0 0 2.600 1.300 1.300 0 0 0 0-2.600z"/>',
  rong: '<path fill-rule="evenodd" d="M8 2.5h8a3 3 0 0 1 3 3V15a3 3 0 0 1-2.500 3l2 3.500H16L14.500 19h-5L8 21.500H5.500l2-3.500A3 3 0 0 1 5 15V5.500a3 3 0 0 1 3-3zM7.500 6v5h9V6zM12 13a1.500 1.500 0 1 0 0 3 1.500 1.500 0 0 0 0-3z"/>',
  pood: '<path d="M2 3h3.300l.8 3H21l-2 8.500H8.200L8.700 17H19v2H7L4 5H2zM8.500 20a1.500 1.500 0 1 1 0 3 1.500 1.500 0 0 1 0-3zm8.500 0a1.500 1.500 0 1 1 0 3 1.500 1.500 0 0 1 0-3z"/>',
  sook: '<path d="M5 2h1.600v6h1.200V2h1.600v6H10.600V2h1.600v7.500a3 3 0 0 1-2.200 2.900V22H7.200v-9.600A3 3 0 0 1 5 9.500zm12.500 0c1.600 1.300 2.500 4 2.500 7.500 0 2.200-.6 3.700-1.500 4.300V22H16V2z"/>',
  ooelu: '<path fill-rule="evenodd" d="M3 3h18l-7.700 9.600V19H17v2.200H7V19h3.700v-6.400zm4.700 2.200L9.500 7.500h5l1.800-2.300z"/>',
  laps: '<path fill-rule="evenodd" d="M12 3a9 9 0 1 1 0 18 9 9 0 0 1 0-18zM8.700 9a1.400 1.400 0 1 0 0 2.800 1.400 1.400 0 0 0 0-2.800zm6.600 0a1.400 1.400 0 1 0 0 2.800 1.400 1.400 0 0 0 0-2.800zM7 14a5.300 5.300 0 0 0 10 0z"/>',
  mang: '<path d="M11 3h2v2.200L20.500 21h-2.400L13 10v7h-2v-7L5.900 21H3.500L11 5.200zM9 17h6v2H9z"/>',
  apteek: '<path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6z"/>', arst: '<path fill-rule="evenodd" d="M12 21C5 15.500 2.500 12 2.500 8.500A5 5 0 0 1 12 6a5 5 0 0 1 9.500 2.500C21.500 12 19 15.500 12 21zM11 8v2.500H8.500v2H11V15h2v-2.500h2.500v-2H13V8z"/>',
  pakk: '<path d="M12 2l9 4.300-3.600 1.800L8.500 3.700zM6.500 4.700l8.900 4.400L12 10.700 3 6.300zM2.500 8l8.500 4.200V22l-8.500-4.300zm19 0v9.700L13 22v-9.800z"/>', raha: '<path fill-rule="evenodd" d="M2 5h20v14H2zm10 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM4 7v2.500A2.500 2.500 0 0 0 6.500 7zm16 0h-2.500A2.500 2.500 0 0 0 20 9.500zM4 17h2.500A2.500 2.500 0 0 0 4 14.500zm16 0v-2.500a2.500 2.500 0 0 0-2.500 2.500z"/>',
  raamat: '<path d="M11 6C9 4.5 6 4 2.5 4v14c3.5 0 6.500.5 8.500 2zm2 0c2-1.500 5-2 8.500-2v14c-3.500 0-6.500.5-8.500 2z"/>', sport: '<path d="M1.500 10.500h2V7H7v4h10V7h3.500v3.500h2v3h-2V17H17v-4H7v4H3.500v-3.500h-2z"/>', kultuur: '<path fill-rule="evenodd" d="M3 5h18v4.500a2.500 2.500 0 0 0 0 5V19H3v-4.500a2.500 2.500 0 0 0 0-5zm9 2.500l-1.300 3h-3l2.300 2-.9 3.200L12 14l2.900 1.700-.9-3.200 2.300-2h-3z"/>',
  kraana: '<path fill-rule="evenodd" d="M10 2h2v3h9v3h-3v4h-2V8h-4v11h2v3H6v-3h4V8H7v2H3V5h7z"/>', plaan: '<path fill-rule="evenodd" d="M4 3h11l5 5v13H4zm3 4v2h5V7zm0 5v2h10v-2zm0 4.500v2h10v-2z"/>', euro: '<path d="M18.500 5.300l-1.700 2.200A5 5 0 0 0 9.700 9.500H15l-.8 2H9v1h4.900l-.8 2H9.700a5 5 0 0 0 7.100 2l1.700 2.200A8 8 0 0 1 6.700 14.500H4l.8-2h1.400v-1H4l.8-2h1.900a8 8 0 0 1 11.800-4.200z"/>', kirves: '<path d="M12 2l6 8h-3l4.500 6H13v6h-2v-6H4.500L9 10H6z"/>',
});
/* Teemad: võti, nimi nupul, ikoon ja värv, mis on ka märkidel */
const JAOD = [['ulevaade', 'Ülevaade', 'koik', '#2f3f8f'], ['maja', 'Maja', 'kodu', '#6a4fa0'], ['transport', 'Transport', 'buss', '#0a66a8'], ['poed', 'Poed', 'pood', '#1f7a3d'], ['sook', 'Söök', 'sook', '#b04a12'], ['ooelu', 'Ööelu', 'ooelu', '#8a2f8f'], ['lapsed', 'Lapsed', 'laps', '#0a4fa8'], ['teenused', 'Teenused', 'apteek', '#b3263f'], ['vaba', 'Vaba aeg', 'sport', '#0f6f6a'], ['turva', 'Turvalisus', 'lukk', '#a63a2b'], ['tulevik', 'Tulevik', 'kraana', '#9a4a12']];
const JAGU = Object.fromEntries(JAOD.map(j => [j[0], { nimi: j[1], ikoon: j[2], varv: j[3] }]));
/* Kohaliigid: ikoon, nimi ainsuses */
const LIIK = { pood: ['pood', 'Toidupood'], sook: ['sook', 'Söögikoht'], ooelu: ['ooelu', 'Baar või klubi'], lasteaed: ['laps', 'Lasteaed'], mang: ['mang', 'Mänguväljak'], kool: ['kool', 'Kool'], apteek: ['apteek', 'Apteek'], arst: ['arst', 'Arst või haigla'], pakk: ['pakk', 'Pakiautomaat või postkontor'], raha: ['raha', 'Pank või sularahaautomaat'], raamat: ['raamat', 'Raamatukogu'], sport: ['sport', 'Sport'], kultuur: ['kultuur', 'Kultuur'], suplus: ['suplus', 'Supluskoht'], tankla: ['auto', 'Tankla'], peatus: ['buss', 'Peatus'], rong: ['rong', 'Rongipeatus'], laadija: ['laadija', 'Elektriauto laadija'], vari: ['vari', 'Varjumiskoht'] };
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
/** Sama liiki kohad kauguse järgi. Samanimelised lähestikku (kaks sissepääsu, hoone ja punkt) loeme üheks. */
function leia(liik, a, r = Infinity) {
  const R = (S[liik] || []).map(z => ({ liik, x: z[0], y: z[1], n: z[2] || LIIK[liik][1], nimeta: !z[2], muu: z[3], d: Math.hypot(z[0] - a.x, z[1] - a.y) })).filter(z => z.d <= r).sort((p, q) => p.d - q.d); if (r === Infinity) R.length = Math.min(R.length, 60);
  return R.filter((z, i) => z.nimeta && liik === 'mang' ? !R.slice(0, i).some(q => Math.hypot(q.x - z.x, q.y - z.y) < 30) : !R.slice(0, i).some(q => q.n === z.n && Math.hypot(q.x - z.x, q.y - z.y) < 120));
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
/** Korteri ruutmeetri hind võimalikult lähedalt: asum või küla, siis linnaosa, siis linn või vald. */
function hinnad(a) {
  if (!D) return null; const u = asumOn(a), R = [[u && (D.asum[u.kood] || D.kov[u.kood]), u?.nimi], [D.koht[`${a.asula}|${a.kov}`], a.asula], [D.kov[a.asula], a.asula], [D.kov[a.kov], a.kov]].filter(r => r[0]);
  const korter = R.find(r => r[0][1]), eramu = R.find(r => r[0][3]), kov = D.kov[a.kov], g = R.find(r => r[0][6]); return { lugu: g && { n: g[0][0], h: g[0][1], a: g[0][5], ette: g[0][6], koht: g[1] }, korter: korter && { n: korter[0][0], h: korter[0][1], v: korter[0][2], koht: korter[1] }, eramu: eramu && { h: eramu[0][3], n: eramu[0][4], koht: eramu[1] }, kov: kov?.[1] && korter?.[1] !== a.kov ? kov[1] : 0 };
}
const vanus = y => [1939, 1970, 1990, 2000, 2010, 2015, 2020, 2025].findIndex(x => y <= x), AJANIMI = ['enne 1940', '1940–1970', '1971–1990', '1991–2000', '2001–2010', '2011–2015', '2016–2020', '2021–2025'];
/* ---- Hinna käik ja prognoos ---- */
const muutus = (uus, vana) => { const p = Math.round((uus / vana - 1) * 100); return `${p > 0 ? '+' : p < 0 ? '−' : ''}${Math.abs(p)}%`; };
/** Aastate read: [aasta, hind], viimane on viimased 12 kuud. */
const kaik = g => [...g.a.map((h, i) => [D.lugu_alates + i, h]), [+D.kuni.slice(0, 4), g.h]].filter(r => r[1]);
const HV = 54;      // vasak äär hinnasiltide jaoks
function hinnaPilt(g) {
  const L = kaik(g), viimane = L.at(-1), E = g.ette, W = Math.max(250, Math.min(420, $('info').clientWidth || 350)), H = 190, a0 = L[0][0], a1 = viimane[0] + 3, max = Math.max(...L.map(r => r[1]), E[2][2]) * 1.06, x = a => HV + (a - a0) / (a1 - a0) * (W - HV - 8), y = h => H - 24 - h / max * (H - 40), samm = [250, 500, 1000, 2000, 4000].find(s => max / s <= 5), T = Array.from({ length: Math.floor(max / samm) }, (_, i) => (i + 1) * samm);
  const p = R => R.map(([a, h]) => `${x(a).toFixed(1)} ${y(h).toFixed(1)}`).join('L'), v = viimane[0];
  return `<div class="hinnapilt" id="hinnapilt" tabindex="0" role="img" aria-label="Korteri ruutmeetri hind ${L[0][0]}. aastal ${nf(L[0][1])} €, praegu ${nf(g.h)} €, kolme aasta pärast umbes ${nf(E[2][1])} €"><p aria-live="polite"></p><svg viewBox="0 0 ${W} ${H}" width="100%" aria-hidden="true">${T.map(h => `<path class="vork" d="M${HV} ${y(h)}H${W - 4}"/><text x="${HV - 7}" y="${y(h) + 4}" text-anchor="end">${nf(h)}\u00a0€</text>`).join('')}
    <path class="vahemik" d="M${p([viimane, ...E.map((e, i) => [v + 1 + i, e[2]]), ...E.map((e, i) => [v + 1 + i, e[0]]).reverse()])}Z"/><path class="joon" d="M${p(L)}"/><path class="joon ette" d="M${p([viimane, ...E.map((e, i) => [v + 1 + i, e[1]])])}"/><circle cx="${x(v)}" cy="${y(g.h)}" r="4.5"/>
    ${[a0, a0 + Math.round((v - a0) / 2), v, a1].map((a, i) => `<text x="${[x(a0), x(a), Math.min(x(v) + 14, W - 40), W - 4][i]}" y="${H - 6}" text-anchor="${['start', 'middle', 'end', 'end'][i]}">${a}</text>`).join('')}<g class="osuti" hidden><path d="M0 8V${H - 24}"/><circle r="5"/></g></svg></div>`;
}
/** Sõrme või hiire all oleva aasta hind. */
function hinnaOsuti(g) {
  const e = $('hinnapilt'); if (!e) return; const L = [...kaik(g).map(r => [r[0], [r[1]]]), ...g.ette.map((q, i) => [+D.kuni.slice(0, 4) + 1 + i, q])], o = e.querySelector('.osuti'), svg = e.querySelector('svg'), W = svg.viewBox.baseVal.width, a0 = L[0][0], a1 = L.at(-1)[0], max = Math.max(...L.map(r => Math.max(...r[1]))) * 1.06; let i = L.findIndex(r => r[1].length === 3) - 1;
  const naita = k => { i = Math.max(0, Math.min(L.length - 1, k)); const [a, h] = L[i], u = h[1] || h[0]; o.hidden = false; o.removeAttribute('hidden'); o.setAttribute('transform', `translate(${HV + (a - a0) / (a1 - a0) * (W - HV - 8)} 0)`); o.lastChild.setAttribute('cy', 190 - 24 - u / max * 150); e.firstChild.innerHTML = h[1] ? `<b>${a}</b> umbes ${nf(u)}\u00a0€, vahemik ${nf(h[0])}–${nf(h[2])}\u00a0€` : `<b>${a === +D.kuni.slice(0, 4) ? 'Viimased 12 kuud' : a}</b> ${nf(u)}\u00a0€`; };
  const kust = v => { const b = svg.getBoundingClientRect(), a = a0 + ((v.clientX - b.left) / b.width * W - HV) / (W - HV - 8) * (a1 - a0); naita(L.reduce((m, r, j) => Math.abs(r[0] - a) < Math.abs(L[m][0] - a) ? j : m, 0)); };
  svg.addEventListener('pointermove', kust); svg.addEventListener('pointerdown', kust); e.addEventListener('keydown', v => { const s = { ArrowLeft: -1, ArrowRight: 1 }[v.key]; if (s) { v.preventDefault(); naita(i + s); } }); naita(i);
}
/** Mis võib siin hinda mõjutada: ainult asjad, mis andmetes päriselt olemas on. */
function mojud(r) {
  const E = r.ehitus, U = LEST.xy(24.799, 59.4225), d = Math.hypot(U[0] - r.a.x, U[1] - r.a.y), L = []; if (d < 2500) L.push(['yles', `Ülemistele tuleb Rail Baltica jaam, sinna on ${vm(d)}. Parem ühendus teeb kandi tavaliselt hinnatumaks.`]);
  if (E && !E.viga) { const K = E.pooleli.filter(z => /Kortermaja|korteriga/.test(z.s)); if (K.length) L.push(['alla', `Kilomeetri raadiuses on pooleli ${mitu(K.length, 'kortermaja', 'kortermaja')}. Rohkem valikut võib hinnatõusu pidurdada.`]); const uued = E.plaanid.filter(z => z.aeg >= PLAANE_ALATES).length; if (uued) L.push(['kahe', `Lähedal kehtib ${mitu(uued, 'planeering', 'planeeringut')} aastast 2015 või hiljem. Kant võib muutuda ilusamaks või tihedamaks, ehituse ajal on müra.`]); if (E.raie) L.push(['alla', `Lähedal on lubatud ${mitu(E.raie, 'raie', 'raiet')}. Metsavaade võib kaduda.`]); }
  const N = { yles: '<path d="M12 19V5M6 11l6-6 6 6"/>', alla: '<path d="M12 5v14M6 13l6 6 6-6"/>', kahe: '<path d="M7 8l5-5 5 5M7 16l5 5 5-5M12 3v18"/>' }, S = { yles: 'Võib tõsta', alla: 'Võib pidurdada', kahe: 'Võib mõjuda mõlemat pidi' };
  return L.length ? `<h2>Mis võib siin hinda mõjutada</h2><ul class="mojud">${L.map(([k, t]) => `<li class="${k}"><svg viewBox="0 0 24 24" role="img" aria-label="${S[k]}">${N[k]}</svg><span>${t}</span></li>`).join('')}</ul><p class="mut">Neid projekte arvutus rahasse ei pane, sest nende täpset mõju ei saa andmetest välja lugeda.</p>` : '';
}
function hinnaOsa(r) {
  const g = r.hind?.lugu; if (!g) return ''; const L = kaik(g), a = +D.kuni.slice(0, 4), v = n => L.find(q => q[0] === a - n)?.[1], e = g.ette[2];
  return `<h2>${r.ehr?.tyyp === 'eramu' ? 'Korterite hind enne ja edaspidi' : 'Hind enne ja edaspidi'}</h2><p>${esc(g.koht)}: ${[[5, 'viie'], [10, 'kümne']].filter(q => v(q[0])).map(([n, t]) => `${t} aastaga <b>${muutus(g.h, v(n))}</b>`).join(', ')}. Kolme aasta pärast võiks korteri ruutmeeter maksta umbes <b>${nf(e[1])}\u00a0€</b> (${muutus(e[1], g.h)}), tõenäoliselt ${nf(e[0])}–${nf(e[2])}\u00a0€.${g.n < 60 ? ' Tehinguid on siin vähe, seega kõigub hind aastati palju.' : ''}</p>${hinnaPilt(g)}<p class="mut">See on arvutus, mitte lubadus ega ostusoovitus. Võtsime siinse hinna ja Eesti hinnatõusu alates 2005. aastast. Heleda ala laius näitab, kui palju sama arvutus on varem eksinud. Kriisi see ette ei näe: aastatel 2008–2009 langesid hinnad umbes poole võrra.</p>`;
}
/** Kõik, mis selle koha kohta kohe teada on; aeglasemad osad (maja, ehitused) lisanduvad hiljem. */
function arvuta(a) {
  const o = O.read.filter(p => p[2] > O.aasta - 5 && Math.hypot(p[0] - a.x, p[1] - a.y) <= 500), r = { a, v: vargused(a.x, a.y), o, oj: o.filter(p => p[4] & 3).length, h: lahimad(H, a, 2)[0], w: veed(a), hind: hinnad(a) };
  r.kool = lahimad(K, a, 3).slice(0, 5).map(k => ({ ...k, liik: 'kool' })); r.suplus = L.map(s => ({ liik: 'suplus', n: s.n, x: s.xy[0], y: s.xy[1], d: Math.hypot(s.xy[0] - a.x, s.xy[1] - a.y) })).sort((p, q) => p.d - q.d).slice(0, 3);
  for (const k of ['pood', 'sook', 'ooelu', 'lasteaed', 'mang', 'apteek', 'arst', 'pakk', 'raha', 'raamat', 'sport', 'kultuur', 'tankla']) r[k] = leia(k, a);
  r.peatus = peatused(a, 1000); if (!r.peatus.length) r.peatus = peatused(a, 12000).slice(0, 3); r.rong = peatused(a, 40000, true).slice(0, 2);
  r.laadija = A.read.map(q => ({ liik: 'laadija', q, n: q.v || 'Laadija', x: q.xy[0], y: q.xy[1], d: Math.hypot(q.xy[0] - a.x, q.xy[1] - a.y) })).sort((p, q) => p.d - q.d).slice(0, 4); return r;
}
const kilomeetris = R => R.filter(z => z.d <= 1000).length;
/* ---- Paneeli osad ---- */
const LOETELU = [], liiginimi = z => z.nimeta ? '' : LIIK[z.liik][1];
/** Loendi rida: vajutus näitab kohta kaardil. */
const kirje = (z, lisa = '', paremal = '') => { const i = LOETELU.push(z) - 1; return `<li><button type="button" data-i="${i}"><b>${esc(z.n)}</b><small>${vm(z.d)}${jalgsi(z.d)}${lisa ? `<br>${lisa}` : ''}</small>${paremal ? `<u>${paremal}</u>` : ''}</button></li>`; };
/** Koht, mille hüpikaken on kaardil lahti; paneelis on sama koha rida esile tõstetud. Kaardikihi objekt viitab kohale numbriga `o`. */
let esil = null; const KOHAD = [], kohaViit = z => z.viit ??= KOHAD.push(z) - 1, esilega = (L, R) => esil && R.includes(esil) && !L.includes(esil) ? [...L, esil] : L;
const TEEMA = { peatus: 'transport', pood: 'poed', kool: 'lapsed', lasteaed: 'lapsed', apteek: 'teenused', arst: 'teenused', suplus: 'vaba' };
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
const vastus = (suur, vaike = '') => `<p class="suur">${suur}${vaike ? `<small>${vaike}</small>` : ''}</p>`;
const lingid = L => `<div class="lingid">${siia(siin, L)}</div>`;
/** Raamatukogudest on kaardil ainult osa, seega kaugest ei räägi. */
const raamatud = r => r.raamat.filter(z => z.d <= 2000);
const lah = (R, tekst) => R[0] ? `${tekst} ${vm(R[0].d)}` : '';
/** Ülevaate rida: teema tähtsaim teadmine, vajutus avab teema. */
const rida = (k, suur, vaike, klass = '') => `<li><button type="button" data-jagu="${k}" style="--v:${JAGU[k].varv}"><i><svg viewBox="0 0 24 24" aria-hidden="true">${IKOON[JAGU[k].ikoon]}</svg></i><span><b class="${klass}">${suur}</b><small>${vaike}</small></span><svg class="edasi" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button></li>`;
const loetle = (...L) => { const t = L.filter(Boolean).join(', '); return t && t[0].toUpperCase() + t.slice(1) + '.'; };
/** Korteri hinna muutus viie aastaga; vähese müügi puhul seda ülevaates ei näita, sest hind kõigub palju. */
const viisTekst = h => { const v = h?.lugu && kaik(h.lugu).find(q => q[0] === +D.kuni.slice(0, 4) - 5); return v && h.lugu.n >= 60 && `hind viie aastaga ${muutus(h.lugu.h, v[1])}`; };
/** Hind käib maja järgi: kortermajas korteri ja eramus kogu maja hind. Kui maja liiki ei tea või see ei ole selge (näiteks paarismaja), sobivad mõlemad. */
const majaLiik = t => /üksikelamu|^eramu|suvila/i.test(t) ? 'eramu' : /kolme või enama korteriga|^korter|ühiselamu/i.test(t) ? 'korter' : /elamu/i.test(t) || !t ? '' : 'muu';
const hindTekst = (h, tyyp) => { const maja = h?.eramu && tyyp !== 'korter' && `Maja hind umbes ${nf(h.eramu.h)} €`, korter = h?.korter && `Korteri ruutmeeter ${nf(h.korter.h)} €`; return (tyyp === 'eramu' ? maja || korter : korter || maja) || ''; };
const varguseHinnang = r => { const t = V.tavaline[r.a.kov]?.[r.v.k === 500 ? 0 : 2]; return { t, palju: t != null && r.v.kokku > Math.max(3, t * 1.5) }; };
const OSA = {
  ulevaade(r) {
    const e = r.ehr, b = r.peatus[0], t = varguseHinnang(r), E = r.ehitus, soogid = kilomeetris(r.sook), baarid = kilomeetris(r.ooelu);
    return `<ul class="read">${rida('maja', e?.aasta ? `Maja aastast ${e.aasta}` : hindTekst(r.hind, e?.tyyp) || 'Maja ja hind', `${loetle(e?.algus)} ${loetle(e?.aasta && hindTekst(r.hind, e.tyyp), e?.tyyp !== 'eramu' && viisTekst(r.hind))}`.trim() || 'Maja andmed ja kandi hinnad.')}
    ${rida('transport', b ? `Peatus ${vm(b.d)}` : 'Peatust lähedal ei ole', b ? `${esc(b.n)}, tööpäeval ${mitu(b.v, 'väljumine', 'väljumist')}.` : lah(r.rong, 'Rongipeatuseni') + '.')}
    ${rida('poed', `Toidupood ${vm(r.pood[0].d)}`, `${r.pood[0].nimeta ? '' : esc(r.pood[0].n) + '. '}Kilomeetri raadiuses ${mitu(kilomeetris(r.pood), 'toidupood', 'toidupoodi')}.`)}
    ${rida('sook', soogid ? mitu(soogid, 'söögikoht', 'söögikohta') : `Söögikoht ${vm(r.sook[0].d)}`, `${soogid ? 'Kilomeetri raadiuses. ' : ''}Lähim on ${esc(r.sook[0].n)}.`)}
    ${rida('ooelu', baarid ? mitu(baarid, 'baar või klubi', 'baari ja klubi') : `Baar ${vm(r.ooelu[0].d)}`, `${baarid ? 'Kilomeetri raadiuses. ' : ''}Lähim on ${esc(r.ooelu[0].n)}.`)}
    ${rida('lapsed', `Kool ${vm(r.kool[0].d)}`, loetle(lah(r.lasteaed, 'Lasteaed'), lah(r.mang, 'mänguväljak')))}
    ${rida('teenused', `Apteek ${vm(r.apteek[0].d)}`, loetle(lah(r.arst, 'Arst'), lah(r.pakk, 'pakiautomaat')))}
    ${rida('vaba', `Supluskoht ${vm(r.suplus[0].d)}`, loetle(lah(r.sport, 'Sport'), lah(raamatud(r), 'raamatukogu')))}
    ${rida('turva', mitu(r.v.kokku, 'vargus', 'vargust'), `Kahe aastaga ${r.v.k === 500 ? '500 × 500 m' : '1 × 1 km'} ruudus${t.t != null ? `, mujal tavaliselt ${nf(t.t)}` : ''}. ${mitu(r.o.length, 'liiklusõnnetus', 'liiklusõnnetust')} viie aastaga.`, t.palju ? 'palju' : '')}
    ${rida('tulevik', E ? E.viga ? 'Mis siia tuleb?' : E.pooleli.length ? `${mitu(E.pooleli.length, 'ehitus', 'ehitust')} pooleli` : 'Pooleli ehitusi ei ole' : 'Vaatan ehitusi …', E && !E.viga ? `Kilomeetri raadiuses. ${loetle(E.plaanis.length && `Plaanis on ${mitu(E.plaanis.length, 'maja', 'maja')}`, `planeeringuid ${nf(E.plaanid.length)}`)}` : 'Ehitusregister ja planeeringud.')}</ul>
    <button type="button" id="lisa" class="nupp vaikne vordle">${vordlus.some(sama(siin)) ? 'Võrdluses' : 'Lisa võrdlusse'}</button><div id="vordlus"></div><h2 class="veel">Veel selle koha kohta</h2>${lingid(['vanad', 'fotod', 'majad', 'paike', 'maasees', 'maapind', 'vaade', 'loomad', 'parand', 'oo', 'virmalised', 'saared'])}`;
  },
  maja(r) {
    const h = r.hind, k = h?.korter, e = r.ehr, i = e?.aasta ? vanus(e.aasta) : -1, sama = k && i >= 0 ? k.v[i] : 0, max = k ? Math.max(...k.v) : 0, paha = r.w.filter(x => Object.values(x.a).some(q => !q[3])), a = r.a, M = h?.eramu, eramu = M && e?.tyyp === 'eramu', laeb = r.ehr === undefined && a.maja;
    return (eramu ? vastus(`${nf(M.h)} €`, `Selle hinnaga müüdi viimase aasta jooksul tavaliselt eramu koos maaga: ${esc(M.koht)}, ${mitu(M.n, 'tehing', 'tehingut')}.${k ? ` Korteri ruutmeeter maksab siinkandis ${nf(k.h)} €.` : ''}`) : k ? vastus(`${nf(k.h)} € ruutmeetri eest`, `Selle hinnaga müüdi viimase aasta jooksul tavaliselt korter: ${esc(k.koht)}, ${mitu(k.n, 'tehing', 'tehingut')}.${h.kov ? ` ${esc(a.kov)}: ${nf(h.kov)} €.` : ''}${sama ? ` Sama vanades majades (${AJANIMI[i]}) ${nf(sama)} €.` : ''}`) : D ? vastus('Korterite hinda ei ole', 'Siinkandis müüdi aasta jooksul alla viie korteri, nii vähese puhul amet hinda ei avalda.') : '')
      + (k && k.v.filter(Boolean).length > 1 ? `<h2>${eramu ? 'Korteri ruutmeetri hind maja vanuse järgi' : 'Hind maja vanuse järgi'}</h2><table class="hinnaread ajajargud"><tbody>${k.v.map((v, j) => v ? `<tr${j === i ? ' class="see"' : ''}><th scope="row">${AJANIMI[j]}</th><td><s style="--w:${v / max};background:${ajaVarv(j)}"></s></td><td>${nf(v)} €</td></tr>` : '').join('')}</tbody></table><p class="mut">Samad värvid on majadel kaardil. Vajuta majale, siis näed selle aastat.</p>` : '')
      + ehitusOsa(r) + hinnaOsa(r) + mojud(r) + (M && !laeb && (!e?.tyyp || e.tyyp === 'muu' && !k) ? fakt('kula', '#51407a', `${nf(M.h)} €`, `maksis tavaliselt eramu koos maaga: ${esc(M.koht)}, ${mitu(M.n, 'tehing', 'tehingut')} aastaga.`) : '')
      + (e ? fakt('kodu', '#6a4fa0', e.aasta || 'See maja', `${e.aasta ? 'on aasta, mil maja esimest korda kasutusele võeti. ' : ''}${esc(e.algus)}.${e.read.length ? ' ' + esc(e.read.join(' ')) : ''}`) : r.ehr === undefined && a.maja ? '<p class="mut">Küsin maja andmeid ehitisregistrist …</p>' : '')
      + fakt('tilk', '#0b6e84', !r.w.length ? 'Oma kaev?' : paha.length ? 'Vees oli viga' : 'Kraanivesi korras', r.w.length ? `${esc((paha[0] || r.w[0]).n)}: ${paha.length ? 'mõne näitaja viimane proov ei vastanud nõuetele' : 'viimased proovid vastasid nõuetele'}. <a href="../vesi/#${encodeURIComponent([a.asula, a.kov, a.mk].join('|'))}">Vaata proove</a>` : 'Selle asula ühisveevärgi proove andmetes ei ole.')
      + (a.asula && !a.asula.endsWith('linnaosa') ? fakt('kula', '#2c5a3f', esc(a.asula), `<a href="../kula/#${encodeURIComponent(a.asula + '|' + a.kov)}">Kust see nimi tuli?</a>`) : '') + (D ? `<p class="mut">Hind on piirkonna tehingute mediaan, mitte selle maja hind. Tehingud ${kp(D.alates)}–${kp(D.kuni)}.</p>` : '') + lingid(['majad', 'paike', 'vanad', 'maasees']);
  },
  transport(r) {
    if (liinOn(r)) return liiniVaade(r);
    const b = r.peatus, k = new Set(b.flatMap(z => [...z.l])).size, hinnaga = z => { const h = laadijaHind(A.hinnad, z.q), s = x => nf(x * 100, 1), w = kwOn(z.q); return kirje(z, loetle(w && `${w} kW`, esc(z.q.a)).replace(/\.$/, ''), h ? `<strong>${!h.b ? s(h.a) : h.a === h.b ? s(h.a) : `${s(h.a)}–${s(h.b)}`}</strong>senti kWh` : 'hind äpis'); };
    const soit = z => kirje(z, `${[...z.t].map(t => SOIDUK[t]).join(', ')}${z.l.size ? ` ${esc([...z.l].slice(0, 9).join(', '))}${z.l.size > 9 ? ' …' : ''}` : ''}`, `<strong>${nf(z.v)}</strong>väljumist`);
    return vastus(b[0] ? `Peatus ${vm(b[0].d)}` : 'Peatust ei ole', b[0] ? b[0].d <= 1000 ? `${esc(b[0].n)}. Kilomeetri raadiuses peatub ${mitu(k, 'liin', 'liini')}.` : 'Kilomeetri raadiuses peatust ei ole.' : 'Kaheteistkümne kilomeetri raadiuses ei ole ühtegi peatust.')
      + liinideOsa(r) + loend('Peatused', b, 4, 'Lähedal peatusi ei ole.', soit) + loend('Rong', r.rong, 2, '40 km raadiuses rongipeatust ei ole.', soit) + loend('Elektriauto laadimine', r.laadija, 3, '', hinnaga) + loend('Tankla', r.tankla, 2, '') + `<p class="mut">Väljumised on tavalise tööpäeva sõiduplaanist, ${kp(T.paev)}, mõlemad suunad kokku.</p>${lingid(['laadimine'])}`;
  },
  poed: r => vastus(`Toidupood ${vm(r.pood[0].d)}`, `Kilomeetri raadiuses on ${mitu(kilomeetris(r.pood), 'toidupood', 'toidupoodi')}.`) + loend('Lähimad toidupoed', r.pood, 8, ''),
  sook: r => { const n = kilomeetris(r.sook); return vastus(n ? mitu(n, 'söögikoht', 'söögikohta') : `Söögikoht ${vm(r.sook[0].d)}`, n ? 'Nii palju kohvikuid, restorane ja kiirtoidukohti on kilomeetri raadiuses.' : 'Kilomeetri raadiuses söögikohti ei ole.') + loend('Lähimad', r.sook, 10, ''); },
  ooelu: r => { const n = kilomeetris(r.ooelu); return vastus(n ? mitu(n, 'baar või klubi', 'baari ja klubi') : `Baar ${vm(r.ooelu[0].d)}`, n ? `Nii palju on neid kilomeetri raadiuses.${r.ooelu[0].d < 150 ? ' Lähim on päris kõrval, õhtul võib olla lärmakas.' : ''}` : 'Kilomeetri raadiuses baare ega klubisid ei ole, ööd on ilmselt vaiksed.') + loend('Lähimad', r.ooelu, 10, ''); },
  lapsed: r => vastus(`Kool ${vm(r.kool[0].d)}`, loetle(lah(r.lasteaed, 'Lasteaed'), lah(r.mang, 'mänguväljak'))) + loend('Koolid', r.kool, 3, '') + lingid(['koolitee']) + loend('Lasteaiad', r.lasteaed, 5, '') + loend('Mänguväljakud', r.mang, 3, ''),
  teenused: r => vastus(`Apteek ${vm(r.apteek[0].d)}`, loetle(lah(r.arst, 'Arst'), lah(r.pakk, 'pakiautomaat'), lah(r.raha, 'pank või sularaha'))) + loend('Apteegid', r.apteek, 3, '') + loend('Arstid ja haiglad', r.arst, 3, '') + loend('Pakid ja post', r.pakk, 4, '') + loend('Pank ja sularaha', r.raha, 3, '') + '<p class="mut">Kõiki perearste kaardil veel ei ole.</p>',
  vaba: r => vastus(`Supluskoht ${vm(r.suplus[0].d)}`, loetle(lah(r.sport, 'Sport'), lah(raamatud(r), 'raamatukogu'), lah(r.kultuur, 'kultuur'))) + loend('Suplus', r.suplus, 2, '') + loend('Sport', r.sport, 4, '') + loend('Kino, teater ja kultuurimaja', r.kultuur, 4, '') + (raamatud(r).length ? loend('Raamatukogud', raamatud(r), 2, '') : '') + lingid(['matk', 'suplus', 'loomad', 'parand']),
  turva(r) {
    const v = r.v, { t, palju } = varguseHinnang(r);
    return vastus(`<span class="${palju ? 'palju' : ''}">${mitu(v.kokku, 'vargus', 'vargust')}</span>`, `Selles ${v.k === 500 ? '500 × 500 m' : '1 × 1 km'} ruudus kahe aastaga.${t != null ? ` ${esc(r.a.kov)}: elamutega ruudus on neid tavaliselt ${nf(t)}.` : ''}`) + (v.kokku ? `<div class="kolm"><div><b>${nf(v.kodu)}</b>kodust, keldrist või trepikojast</div><div><b>${nf(v.ratas)}</b>jalgratast või mopeedi</div><div><b>${nf(v.muu)}</b>mujalt</div></div>` : '')
      + fakt('auto', '#c8102e', nf(r.o.length), `${r.o.length === 1 ? 'inimkannatanuga liiklusõnnetus' : 'inimkannatanuga liiklusõnnetust'} 500 m raadiuses viie aastaga${r.o.length ? `. Neist ${nf(r.oj)} jalakäija või ratturiga (punased punktid), ülejäänud on hallid` : ''}.`) + fakt('vari', '#3c5c46', vm(r.h.d), `lähima avaliku varjumiskohani: ${esc(r.h.n)}, ${esc(aadress(r.h.a))}.`);
  },
  tulevik(r) {
    const E = r.ehitus; if (!E) return '<p class="mut">Vaatan ehitusregistrit ja planeeringuid …</p>'; if (E.viga) return `${vastus('Register praegu ei vasta', 'Ehituste andmed tulevad otse Maa- ja Ruumiametilt.')}<button type="button" class="nupp" id="uuesti">Proovi uuesti</button>`;
    const R = E.pooleli, maja = z => kirje(z, ehitusRida(z));
    return vastus(R.length ? `${mitu(R.length, 'ehitus', 'ehitust')} pooleli` : 'Pooleli ehitusi ei ole', `Kilomeetri raadiuses. ${loetle(E.plaanis.length && `Plaanis on ${mitu(E.plaanis.length, 'maja', 'maja')}`, `planeeringuid ${nf(E.plaanid.length)}`, E.raie && `lubatud raieid ${nf(E.raie)}`)}`) + (R.length ? loend('Pooleli', R, 5, '', maja) : '') + (E.plaanis.length ? loend('Plaanis', E.plaanis, 5, '', maja) : '') + (E.men.length ? loend('Planeeringud, mis on tegemisel', E.men, 4, '', z => kirje(z, esc(z.s))) : '') + (E.plaanid.length ? loend('Kehtivad planeeringud', E.plaanid, 4, '', z => kirje(z, esc(z.s))) : '') + '<p class="mut">Näitame ainult ehitusi, mida ehitisregister kinnitab: ehitus algas viimase kolme aasta jooksul või ehitusluba anti või taotleti viimase kahe aasta jooksul ja kasutusluba veel ei ole. Andmed küsime registrist siis, kui avad lehe.</p>' + (E.vaikib ? '<p class="mut">Register ei vastanud kõigi ehituste kohta. Osa võib siit puududa.</p>' : '') + '<p class="mut">Enne 2015. aastat tehtud planeeringu toome välja siis, kui selle alal on mõni maja veel pooleli või plaanis.</p>' + lingid(['tulevik']);
  },
};
/* ---- Kaart: iga teema näitab oma kohti ---- */
const KAARDIL = { ulevaade: r => ({ mark: [r.peatus[0], r.pood[0], r.kool[0], r.lasteaed[0], r.apteek[0], r.arst[0], r.suplus[0].d < 3000 && r.suplus[0]].filter(z => z && z.d < 6000) }), maja: () => ({ mark: [] }), transport: r => ({ mark: liinOn(r) ? [] : [...r.peatus.slice(0, 4), ...r.rong.slice(0, 1).filter(z => z.d < 5000), ...r.laadija.slice(0, 2).filter(z => z.d < 5000), ...r.tankla.slice(0, 1).filter(z => z.d < 5000)] }),
  poed: r => ({ mark: r.pood.slice(0, 5), tapid: r.pood.slice(5) }), sook: r => ({ mark: r.sook.slice(0, 5), tapid: r.sook.slice(5) }), ooelu: r => ({ mark: r.ooelu.slice(0, 5), tapid: r.ooelu.slice(5) }), lapsed: r => ({ mark: [...r.kool.slice(0, 3), ...r.lasteaed.slice(0, 4), ...r.mang.slice(0, 3)] }), teenused: r => ({ mark: [...r.apteek.slice(0, 2), ...r.arst.slice(0, 2), ...r.pakk.slice(0, 3), ...r.raha.slice(0, 2)] }), vaba: r => ({ mark: [...r.suplus.slice(0, 2), ...r.sport.slice(0, 3), ...r.kultuur.slice(0, 3), ...raamatud(r).slice(0, 2)] }), turva: r => ({ mark: [{ ...r.h, liik: 'vari' }], ruut: true }), tulevik: r => ({ mark: [], alad: r.ehitus && !r.ehitus.viga }) };
const LIIGIVARV = { peatus: '#0a66a8', rong: '#3c4a9a', laadija: '#4d6b10', tankla: '#5f676d', pood: '#1f7a3d', sook: '#b04a12', ooelu: '#8a2f8f', kool: '#0a4fa8', lasteaed: '#b0610a', mang: '#0f6f6a', apteek: '#b3263f', arst: '#8a2f8f', pakk: '#6b5a12', raha: '#1f7a3d', suplus: '#0b6e84', sport: '#0f6f6a', kultuur: '#8a2f8f', raamat: '#6b4a2a', vari: '#3c5c46' };
const margiNimi = z => z.liik === 'vari' ? 'Varjumiskoht: ' + z.n : z.nimeta ? z.n : `${LIIK[z.liik][1]}: ${z.n}`;
function vaatle(z) { if (!m) return; hypikaken(m, LEST.ll(z.x, z.y), z.a && z.g ? majaTekst(z, nyyd) : z.liik ? margiNimi(z) : z.G ? ehitusTekst(z) : z.n); if (!lai.matches) leheKoht(1); esile(z); m.easeTo({ center: LEST.ll(z.x, z.y), zoom: Math.max(m.getZoom(), Math.min(15.5, 15.5 - Math.log2(Math.max(1, z.d / 2500)))), padding: varu(20), duration: rahulik.matches ? 0 : 700 }); }
function kaart(lend) {
  if (!m || !siin) return; const r = nyyd, a = siin, k = KAARDIL[jagu](r), v = r.v, R = jagu === 'turva' ? 500 : 1000; hypik?.remove(); margid.forEach(z => z.remove());
  allikas(m, 'ruut', k.ruut ? ruut(v.x, v.y, v.k) : FC([])); allikas(m, 'ring', ring(a.x, a.y, R)); allikas(m, 'valjas', valjas(a.x, a.y, R)); const ylal = a.y - v.y < v.k / 2; // silt ruudu sellel serval, kust kodu on kaugemal; ringi silt vastasküljel
  allikas(m, 'sildid', FC([k.ruut && punkt(v.x + v.k / 2, v.y + (ylal ? v.k : 0), { t: mitu(v.kokku, 'vargus', 'vargust'), v: '#8f2f22' }), punkt(a.x, a.y + (k.ruut && ylal ? -R : R), { t: R === 500 ? '500 m' : '1 km', v: '#2b3566' })].filter(Boolean)));
  allikas(m, 'onn', FC(k.ruut ? [...r.o].sort((p, q) => (p[4] & 3 ? 1 : 0) - (q[4] & 3 ? 1 : 0)).map(p => punkt(p[0], p[1], { j: p[4] & 3 ? 1 : 0, t: `${p[4] & 3 ? 'Jalakäija või ratturiga õnnetus' : 'Liiklusõnnetus'}, ${p[2]}${p[5] ? ', hukkunuga' : ''}` })) : []));
  const E = k.alad && r.ehitus; allikas(m, 'tapid', FC(E ? [...E.plaanis, ...E.pooleli].map(z => punkt(z.x, z.y, { o: kohaViit(z), t: ehitusTekst(z), v: z.pool ? '#d1490f' : '#2f5fc4' })) : (k.tapid || []).map(z => punkt(z.x, z.y, { o: kohaViit(z), t: margiNimi(z), v: LIIGIVARV[z.liik] })))); allikas(m, 'alad', FC(E ? [...E.alad, ...E.majad] : []));
  margid = [...k.mark.map(z => mark(m, z.x, z.y, { ikoon: LIIK[z.liik][0], varv: LIIGIVARV[z.liik], nimi: margiNimi(z), vajuta: () => vaatle(z) })), mark(m, a.x, a.y, { ikoon: 'kodu', varv: '#f2701c', nimi: a.t, valitud: true })];
  majadKaardile(r); liinidKaardile(r); const liigid = [...new Set(k.mark.map(z => z.liik))], maja = jagu === 'maja', EM = maja && r.ehitus && !r.ehitus.viga && r.ehitus, soidukid = jagu !== 'transport' || !r.liinid ? [] : liinOn(r) ? [liinOn(r).liik] : [...new Set(r.liinid.slice(0, liine).map(g => g.liik))];
  legend(m, [['kodu', '#f2701c', 'Valitud koht'], ['ring', '#2b3566', R === 500 ? '500 m ring, siit loeme õnnetused' : 'Ring raadiusega 1 km'], k.ruut && ['ruut', '#a63a2b', `Varguste ruut, ${v.k === 500 ? '500 × 500 m' : '1 × 1 km'}`], k.ruut && r.oj && ['punkt', '#c8102e', 'Õnnetus jalakäija või ratturiga'], k.ruut && r.o.length > r.oj && ['punkt', '#5f676d', 'Muu liiklusõnnetus'], ...liigid.map(l => [LIIK[l][0], LIIGIVARV[l], LIIK[l][1]]), E && E.pooleli.length && ['punkt', '#d1490f', 'Ehitus pooleli'], E && E.plaanis.length && ['punkt', '#2f5fc4', 'Uus maja plaanis'], E && E.plaanid.length && ['ruut', '#7a4fb0', 'Planeering kehtib'], E && E.men.length && ['ruut kriips', '#0b7f8c', 'Planeering on tegemisel'],
    ...(maja && r.majad?.length ? AJAD.filter(q => r.majad.some(z => z.j >= q[0] && z.j <= q[1]) || EM && EM.plaanis.some(z => z.praegu?.a && praeguVarv(z.praegu) === q[3])).map(q => ['ruut taus', q[3], q[2]]) : []), EM && EM.pooleli.length && ['ruut taus', '#12a86b', 'Ehitus pooleli'], EM && EM.plaanis.length && ['ruut kriips tyhi', '#0a7a4e', 'Uus maja plaanis'], EM && EM.men.length && ['ruut kriips', '#0b7f8c', 'Planeering on tegemisel'], ...soidukid.map(l => ['joon', LIINID[l][1], LIINID[l][0]])]);
  if (!lend) return; const Q = [[a.x - R * 1.04, a.y - R * 1.04], [a.x + R * 1.04, a.y + R * 1.04], ...k.mark.slice(0, 3).filter(z => z.d < 6000).map(z => [z.x, z.y])], X = Q.map(q => q[0]), Y = Q.map(q => q[1]); m.fitBounds([LEST.ll(Math.min(...X), Math.min(...Y)), LEST.ll(Math.max(...X), Math.max(...Y))], { padding: varu(lai.matches ? 20 : 6, true), maxZoom: 15, duration: rahulik.matches ? 0 : 700 });
}
function joonista(keri = false) {
  LOETELU.length = 0; const s = document.querySelector('.sisu'), y = s.scrollTop; if (jagu === 'transport') liinid(nyyd); if (jagu === 'maja') vanused(nyyd); $('info').innerHTML = OSA[jagu](nyyd); if (jagu === 'maja' && esil?.g && esil.a && !LOETELU.includes(esil)) $('info').insertAdjacentHTML('afterbegin', `<div id="valitudmaja"><h2>Valitud maja</h2><ul class="kohad">${kirje(esil, esc(esil.liik) + (esil.k > 1 ? `, ${mitu(esil.k, 'korrus', 'korrust')}` : ''), `<strong>${esil.a}</strong>`)}</ul></div>`); margista(); s.scrollTop = keri ? 0 : y; if (jagu === 'maja' && nyyd.hind?.lugu) hinnaOsuti(nyyd.hind.lugu); if (jagu === 'ulevaade') { tabel(); $('lisa').onclick = lisa; } const u = $('uuesti'); if (u) u.onclick = () => { delete nyyd.ehitus; joonista(); ehitused(siin, jrk); };
  for (const b of $('jaod').children) { const see = b.dataset.jagu === jagu; b.setAttribute('aria-pressed', see); if (see && keri) $('jaod').scrollTo({ left: b.offsetLeft - $('jaod').firstChild.offsetLeft, behavior: rahulik.matches ? 'auto' : 'smooth' }); }
}
function vali(k) { esil = liin = null; liine = 8; jagu = k; jata('jagu', k); joonista(true); leheKoht(1); kaart(true); }
function naita(a, lend = true) {
  siin = a; const nr = ++jrk; nyyd = arvuta(a); esil = liin = null; liine = 8; $('jaod').hidden = false; $('pealkiri').textContent = a.t; const u = asumOn(a); $('alapealkiri').textContent = [...new Set([u?.nimi, a.kov !== a.asula && a.t.includes(a.asula) ? a.kov : '', a.mk])].filter(Boolean).join(', ');
  joonista(true); kaart(lend); maja(a, nr); ehitused(a, nr);
}
const lisa = () => { const r = nyyd, a = siin; if (!vordlus.some(sama(a))) vordlus = [...vordlus, { t: a.t, x: a.x, v: r.v.kokku, k: r.v.k, o: r.o.length, kool: r.kool[0].d, h: r.h.d, hind: r.hind?.korter?.h || 0, bus: r.peatus[0]?.d, pood: r.pood[0].d }].slice(-4); jata('vordlus', JSON.stringify(vordlus)); $('lisa').textContent = 'Võrdluses'; tabel(); leheKoht(2); $('vordlus').scrollIntoView({ block: 'nearest', behavior: rahulik.matches ? 'auto' : 'smooth' }); };
/** Maja andmed ehitisregistrist. Kui register ei vasta või maja seal ei ole, jääb rida lihtsalt ära. */
async function maja(a, nr) {
  if (!a.maja) return; let e = null;
  try {
    const kood = a.ehr || (await inads({ x: Math.round(a.x), y: Math.round(a.y), results: 1, nearest: 1, features: 'EHITISHOONE' })).filter(h => +h.kaugus <= 15)[0]?.tunnus; if (nr !== jrk) return; if (!kood) throw 0;
    const E = (await hangi('https://livekluster.ehr.ee/api/building/v3/buildingData?ehr_code=' + encodeURIComponent(kood), 12000)).ehitis, M = E.ehitiseAndmed, F = E.ehitisePohiandmed;
    const N = k => ehrNait(E, k), mark = ehrMark(E);
    const m2 = +F.suletud_netopind, k = +F.maxKorrusteArv, aasta = /^\d{4}$/.test(M.esmaneKasutus) && +M.esmaneKasutus, liik = (M.kaosIdTxt || M.nimetus || '').replace(/^Muu kolme või enama korteriga elamu$/, 'Kortermaja');
    const read = [N('KONS_KKONSTR') && `Kandev osa: ${N('KONS_KKONSTR')}.`, N('KONS_KATUS') && `Katus: ${N('KONS_KATUS')}.`, N('TEHNO_SOOJUSA') && `Küte: ${N('TEHNO_SOOJUSA')}.`, mark && `Energiamärgis ${mark}.`, /mälestis/.test(N('EHITIS_MALESTIS')) && 'Maja on kultuurimälestis.'].filter(Boolean);
    const algus = [liik, k > 0 && `${k} ${k === 1 ? 'korrus' : 'korrust'}`, m2 > 0 && `${nf(m2)} m²`].filter(Boolean).join(', '); if (algus || aasta) e = { aasta, algus, read, tyyp: majaLiik((M.kaosIdTxt || M.nimetus || '').trim()) };
  } catch { /* lisainfo, leht töötab ka ilma */ }
  if (nr !== jrk) return; nyyd.ehr = e; if (jagu === 'maja' || jagu === 'ulevaade') joonista();
}
const PLAANE_ALATES = '2015'      /* sama aasta mis lehel „Mis tulevik toob“ */;
/** Pooleli ja plaanis hooned, planeeringud ja raied kilomeetri raadiuses. Kõigepealt kiire hoonete kiht, siis lisab Ehitisregister need majad, mida kaardile veel joonistatud ei ole. */
async function ehitused(a, nr) {
  const R = 1000, b = [...LEST.ll(a.x - R, a.y - R), ...LEST.ll(a.x + R, a.y + R)], kast = `BBOX(shape,${b.map(v => v.toFixed(5)).join()},'EPSG:4326')`, tana = new Date().toISOString().slice(0, 10);
  const kysi = (kiht, tingimus, n) => hangi(WFS + new URLSearchParams({ service: 'WFS', version: '2.0.0', request: 'GetFeature', outputFormat: 'application/json', srsName: 'EPSG:4326', typeNames: kiht, count: n, cql_filter: kast + tingimus }), 20000).then(d => d.features);
  const kese = g => { const Q = (g.type === 'MultiPolygon' ? g.coordinates.flat() : g.coordinates)[0], [x, y] = LEST.xy(Q.reduce((s, q) => s + q[0], 0) / Q.length, Q.reduce((s, q) => s + q[1], 0) / Q.length); return { x, y, d: Math.hypot(x - a.x, y - a.y) }; };
  const naita = E => { if (nr !== jrk) return; nyyd.ehitus = E; if (!['ulevaade', 'maja', 'tulevik'].includes(jagu)) return; joonista(); if (jagu !== 'ulevaade') kaart(false); };
  const J = new Map(); let Pl = [], raie = 0, men = [], menViga = false; const lisa = (kood, z) => { const v = J.get(kood); if (v) v.G.push(...z.G); else J.set(kood, { kood, ...z }); }, sisu = (liik, m2, k) => [liik, k > 1 && mitu(k, 'korrus', 'korrust'), m2 > 0 && `${nf(m2)} m²`].filter(Boolean).join(', ');
  let vaikib = 0; const kinnita = () => Promise.all([...J.values()].filter(z => z.d <= R && !z.abi && z.kinnitus === undefined).map(z => ehrKinnitus(z.kood, z.pool).then(k => { z.kinnitus = k; }, () => { z.kinnitus = null; vaikib++; }))); // kinnituseta ehitust ei näita
  const E = (veel = false) => { // paneeli ja kaardi andmed sellest, mis praeguseks käes on
    const M = [...J.values()].filter(z => z.d <= R && !z.abi && z.kinnitus).sort((p, q) => q.m2 - p.m2 || p.d - q.d), alad = Pl.filter(f => f.geometry && !/^Planeering või selle osa on kehtetuks/.test(f.properties.planseis_vaste || '')).map(f => ({ g: f.geometry, aeg: (f.properties.kehtestkp || '').slice(0, 10), n: planNimi(f.properties.plannim), e: f.properties.planeesm, u: viide(f.properties.plank_url) || viide(f.properties.planviide) || '', s: `Kehtestatud ${kp((f.properties.kehtestkp || '').slice(0, 10) || '–')}`, ...kese(f.geometry) })).filter(z => z.d <= R && (z.aeg >= PLAANE_ALATES || M.some(q => alaSees(z.g, q.x, q.y)))).sort((p, q) => q.aeg.localeCompare(p.aeg));
    return { veel, vaikib, menViga, pooleli: M.filter(z => z.pool), plaanis: M.filter(z => !z.pool), plaanid: alad, men, raie, majad: M.flatMap(z => z.G.map(g => ({ type: 'Feature', geometry: g, properties: { o: kohaViit(z), l: z.pool ? 1 : 0, t: ehitusTekst(z) } }))), alad: [...alad.map(z => ({ type: 'Feature', geometry: z.g, properties: { o: kohaViit(z), l: 2, t: z.n } })), ...men.map(z => ({ type: 'Feature', geometry: z.g, properties: { o: kohaViit(z), l: 3, t: `Planeering on tegemisel: ${z.n}` } }))] };
  };
  try {
    const [M, P2, Ra, T] = await Promise.all([kysi(HOONED, " AND seisund IN ('Püstitamisel','Kavandatav')", 900), kysi('planeeringud:detail_plan_ala', '', 400), kysi('metsaregister:teatis', " AND otsus='JAH'", 200).catch(() => []), tallinnas(b) ? hangi(TPR(b), 20000).then(d => d.features, () => { menViga = true; return []; }) : []]);
    for (const f of await osadOigeks(M)) { const p = f.properties, kood = parseInt(p.ehr_gid), m2 = Math.round(+p.suletud_netopind) || 0; if (kood >= UUS && f.geometry && /^(Püstit|Kavand)/.test(p.seisund)) lisa(kood, { G: [f.geometry], pool: p.seisund === 'Püstitamisel', m2, abi: ABIHOONE.test(p.kaos_kood_peamine || ''), n: p.ads_lahiaadress || 'Aadress puudub', s: sisu(liigiNimi(p.kaos_nimetus_peamine || p.nimetus), m2, +p.max_korruste_arv), ...kese(f.geometry) }); }
    Pl = P2; raie = new Set(Ra.filter(f => (f.properties.kehtiv_kuni || '9').slice(0, 10) >= tana && kese(f.geometry).d <= R).map(f => f.properties.teatise_nr)).size;
    men = T.filter(f => f.geometry).map(f => { const p = f.properties, aeg = t => t ? new Date(t).toISOString().slice(0, 10) : '', av = p.avliik_nimi && aeg(p.lopetamiseaeg || p.alustamiseaeg) >= tana; return { g: f.geometry, av, n: planNimi(p.nimetus), e: p.eesmark, u: viide(p.link_sum_andmetele) || '', s: av ? `${p.avliik_nimi}: ${kp(aeg(p.alustamiseaeg))}` : p.seisundi_nimi || 'Tegemisel', ...kese(f.geometry) }; }).filter(z => z.d <= R).sort((p, q) => q.av - p.av || p.d - q.d);
  } catch (e) { console.warn(e); return naita({ viga: true }); }
  await kinnita(); if (nr !== jrk) return; naita(E(true)); let T = []; try { T = await ehrTulemas(a.x - R, a.y - R, a.x + R, a.y + R, k => J.has(k)); } catch (e) { console.warn(e); /* kiire kiht on juba ees */ } if (nr !== jrk) return;
  for (const t of T) lisa(t.kood, { G: t.kujud.map(k => ({ type: k.type, coordinates: k.coordinates })), pool: t.pool, m2: t.m2, abi: t.abi, n: t.t, s: sisu(t.n, t.m2, t.k), praegu: t.praegu, x: t.kujud[0].kese[0], y: t.kujud[0].kese[1], d: Math.min(...t.kujud.map(k => Math.hypot(k.kese[0] - a.x, k.kese[1] - a.y))) }); await kinnita(); naita(E());
}
function tabel() {
  if (!vordlus.length) { $('vordlus').innerHTML = ''; return; }
  const rida = (n, f) => `<tr><th scope="row">${n}</th>${vordlus.map(z => `<td>${f(z)}</td>`).join('')}</tr>`;
  $('vordlus').innerHTML = `<div class="rohk keri"><table><tr><td></td>${vordlus.map((z, i) => `<th scope="col">${esc(z.t)}<br><button type="button" class="eemalda" data-e="${i}">Eemalda</button></th>`).join('')}</tr>${rida('Korteri m²', z => z.hind ? nf(z.hind) + ' €' : '–')}${rida('Peatuseni', z => z.bus ? vm(z.bus) : '–')}${rida('Poeni', z => z.pood ? vm(z.pood) : '–')}${rida('Koolini', z => vm(z.kool))}${rida('Vargusi', z => `${nf(z.v)}<small>${z.k === 500 ? '500 m' : '1 km'} ruut</small>`)}${rida('Õnnetusi', z => nf(z.o))}</table></div>`;
  $('vordlus').onclick = e => { const i = e.target.dataset.e; if (i !== undefined) { vordlus.splice(i, 1); jata('vordlus', JSON.stringify(vordlus)); $('lisa').textContent = vordlus.some(sama(siin)) ? 'Võrdluses' : 'Lisa võrdlusse'; tabel(); } };
}
(async () => {
  $('info').innerHTML = '<p>Laen andmeid …</p>'; let vesi, varju, kool, kant, suplus;
  try { [V, O, varju, kool, vesi, kant, suplus, A, P, D] = await Promise.all([...['vargus', 'onnetus', 'varju', 'kool', 'vesi', 'kant', 'suplus', 'laadimine'].map(andmed), hangi('asumid.json'), andmed('hind').catch(() => null)]); } catch (e) { return viga($('info'), e); }
  H = varju.read; K = kool.read; W = vesi.read; L = suplus.read; T = lahti(kant.peatused, 6); T.paev = kant.paev; S = Object.fromEntries(Object.entries(kant.kohad).map(([k, v]) => [k, lahti(v, 3)])); V.k = new Map(V.read.map(r => [r.slice(0, 3).join(), r.slice(3)])); O.aasta = +O.kuni.slice(0, 4);
  $('seis').textContent = `Vargused ${kp(V.alates)}–${kp(V.kuni)}, õnnetused kuni ${kp(O.kuni)}, vesi kuni ${kp(vesi.kuni)}, poed ja teenused ${kp(kant.seis)}. ${nf(V.ruuduta, 1)}% vargustest on andmetes ilma kohata ja neid siin ei ole.`;
  $('jaod').innerHTML = JAOD.map(([k, n, i, v]) => `<button type="button" data-jagu="${k}" style="--v:${v}" aria-pressed="false"><svg viewBox="0 0 24 24" aria-hidden="true">${IKOON[i]}</svg>${n}</button>`).join('');
  $('jaod').addEventListener('click', e => { const b = e.target.closest('[data-jagu]'); if (b) vali(b.dataset.jagu); }); $('jaod').addEventListener('wheel', e => { if ($('jaod').scrollWidth > $('jaod').clientWidth && Math.abs(e.deltaY) > Math.abs(e.deltaX)) { e.preventDefault(); $('jaod').scrollLeft += e.deltaY; } }, { passive: false }); $('jaod').addEventListener('scroll', e => { const j = e.currentTarget; j.classList.toggle('lopus', j.scrollLeft > 8 && j.scrollLeft + j.clientWidth >= j.scrollWidth - 8); }, { passive: true });
  $('info').addEventListener('click', e => { const b = e.target.closest('button'), D = b?.dataset; if (!b) return; if (D.jagu) vali(D.jagu); else if (D.i) vaatle(LOETELU[+D.i]); else if (D.liin) avaLiin(D.liin); else if ('liinid' in D) avaLiin(null); else if (D.siht) avaLiin(liin.k, +D.siht); else if ('liine' in D) { liine += 30; joonista(); kaart(false); } else if ('koikpeatused' in D) { liin.koik = true; joonista(); } });
  const kirjuta = otsing($('otsi'), $('vasted'), aadressid, k => { leheKoht(1); naita(k); });
  const siit = (lon, lat) => kaardilt(lon, lat, k => { kirjuta(k.t); naita(k); });
  $('info').innerHTML = `<div class="rohk"><p>Mõtled kodu ostmisele või tahad oma kanti paremini tunda? Näitame ühe aadressi kohta korraga hindu, ühistransporti, poode, koole, teenuseid, turvalisust ja seda, mida ümbruses ehitatakse.</p><p style="margin-bottom:6px">Proovi näiteks:</p><div class="kiibid" style="margin:0"><button type="button">Telliskivi tn 35, Tallinn</button><button type="button">Riia 24, Tartu</button><button type="button">Käsmu küla</button></div></div>`;
  // Teistelt lehtedelt tulles on koht aadressiribal: nimi|x|y
  const [t0, x0, y0] = (() => { try { return decodeURIComponent(location.hash.slice(1)).split('|'); } catch { return []; } })();
  if (+x0 && +y0) { const k = (await aadressid(t0).catch(() => [])).find(z => Math.hypot(z.x - x0, z.y - y0) < 200) || await kohal(...LEST.ll(+x0, +y0)).catch(() => null); if (k && !siin) { kirjuta(k.t); jataKoht(k, loendil); naita(k); } }
  meenuta(k => { kirjuta(k.t); naita(k); });
  if (!siin) $('info').querySelector('.kiibid').onclick = async e => { if (!e.target.matches('button')) return; try { const k = (await aadressid(e.target.textContent))[0]; kirjuta(k.t); jataKoht(k); naita(k); } catch { teade('Aadressiotsing praegu ei vasta.'); } };
  m = await avaKaart({ asukoht: siit });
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
  if (siin) kaart(true); else m.fitBounds([[21.8, 57.5], [28.2, 59.7]], { padding: varu(10), duration: 0 });
})();
