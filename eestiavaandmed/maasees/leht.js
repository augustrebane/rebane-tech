// Mis on su kodu all: puurkaevude läbilõiked Keskkonnaagentuuri andmetest. Üldvaade ja lähima kaevu leidmine failist puur.json, kihid otse allikast, tõlge lihtsasse keelde failis kihid.js
const RYHM = [['#7d8590', 'Kaev lõpeb liivas või savis'], ['#c2582a', 'Liivakivi, 380–395 miljonit aastat vana'], ['#2f8f7a', 'Lubjakivi, 420–443 miljonit aastat vana'], ['#3f6fc0', 'Lubjakivi, 443–487 miljonit aastat vana'], ['#a87d10', 'Sinisavi ja vana liivakivi, üle 500 miljoni aasta vana']], KIVIKS = ['kivimini ei jõua', 'esimene kivim on liivakivi', 'esimene kivim on lubjakivi', 'esimene kivim on lubjakivi', 'esimene kivim on sinisavi või liivakivi'];
const NAIDE = [544267, 6587820], OLEVISTE = 124;
/* Iga ajastu lugu ühe lausega ja pilt, mis elas siis siin */
const LUGU = {
  Q: 'Liiva, savi ja kive tõi siia mandrijää. Eestist sulas see umbes 13 000 aastat tagasi.', D: 'Siin oli soe madal rand, kuhu jõed kandsid liiva. Vees ujusid rüükalad.', S: 'Siin oli soe madal meri, kus kasvasid korallid.', O: 'Siin oli madal meri, mis läks aina soojemaks. Põhjas roomasid trilobiidid.',
  C: 'Siin oli külm madal meri. Maa peal ei kasvanud veel ühtegi taime.', V: 'Kalu ja taimi ei olnud veel olemas. Meres elasid esimesed pehme kehaga olendid.', A: 'Need on kunagiste mägede juured. Mäed ise on ammu maha kulunud.',
};
const OSA = { sini: 'Nii pehme, et seda saab käes voolida, kuigi see on üle 500 miljoni aasta vana.', must: 'Selles kivis on uraani. Põhja-Eestis tuleb siit osa radoonist.', polev: 'Sellest tehakse Ida-Virumaal elektrit ja õli.', lubjapolev: 'Paekivi vahel on õhukesed põlevkivi kihid.', roheline: 'Rohelise värvi annab mineraal glaukoniit, mis tekib ainult meres.', dsavi: 'Punase värvi annab raud.', tuhk: 'Tuhka tõi siia kauge vulkaani purse.', moreen: 'Moreen on savi, liiva ja kivide segu.', turvas: 'Vana soo.', rahk: 'Jää lõhutud paekivi tükid.' };
/* Kihi välimus: [põhi, muster, mustri värv] */
const VALIMUS = {
  muld: ['#6a4a38', 'muld', '#3f2a1f'], turvas: ['#4d372a', 'muld', '#2b1d15'], tais: ['#a79c8d', 'kruus', '#7f7566'], moreen: ['#c3a67f', 'moreen', '#8d7150'], segu: ['#d6bd90', 'liiv', '#a28555'], liiv: ['#efdca6', 'liiv', '#c09a4e'], peenliiv: ['#eadaae', 'liiv', '#bda066'], kruus: ['#d8c7a4', 'kruus', '#9f8a63'], savi: ['#c4a98f', 'savi', '#95765a'], rahk: ['#d5cdb9', 'moreen', '#a1977f'],
  liivakivi: ['#e6d3a3', 'liivakivi', '#b1955a'], liivakiviD: ['#e0935f', 'liivakivi', '#a4532a'], liivakiviV: ['#d9b48f', 'liivakivi', '#9b7049'], peen: ['#dfcba2', 'savi', '#a98f5f'], peenD: ['#e3a679', 'savi', '#a9633a'], dsavi: ['#c9694a', 'savi', '#8f3d25'], mergel: ['#b9c4ad', 'mergel', '#808f74'], dolo: ['#dfcfa9', 'dolo', '#a8925f'],
  lubja: ['#b7cbdd', 'paas', '#7593b3'], lubjaS: ['#b4d2c4', 'paas', '#6d9d88'], lubjaD: ['#e2c9a5', 'paas', '#a98a5c'], lubjapolev: ['#bfb39d', 'polev', '#6d5437'], polev: ['#71513b', 'savi', '#452d1d'], must: ['#33303f', 'savi', '#69637c'], roheline: ['#9fbd83', 'liivakivi', '#577a3c'], sini: ['#86a9c2', 'sini', '#4f7894'], ksavi: ['#a9b3a4', 'savi', '#75826f'], pohja: ['#d8a09f', 'graniit', '#8f4f56'], tuhk: ['#d3ced8', 'liiv', '#9a92a6'], pyriit: ['#cdb968', 'graniit', '#857225'], bret: ['#cdb7a2', 'moreen', '#8d745d'], tyhi: ['#2a2f58', '', ''], auk: ['#d9d9de', 'auk', '#a9aab6'], muu: ['#cfc9bf', 'liiv', '#9b9488'],
};
const valimus = k => VALIMUS[k.t + (k.v?.a || '')] || VALIMUS[k.t] || VALIMUS.muu, hele = v => { const [r, g, b] = [1, 3, 5].map(i => (parseInt(v.slice(i, i + 2), 16) / 255) ** 2.2); return .2126 * r + .7152 * g + .0722 * b; };
const meeter = d => nf(d, d < 10 ? 1 : 0) + '\u00a0m';

/* Mustrid joonistab leht ise: juhus on alati sama, nii et kivi ei muutu ja ruudu servad lähevad kokku */
const P_L = 260, P_K = 180;
function muster(id, liik, v) {
  let s = 7; for (const c of id) s = (s * 31 + c.charCodeAt(0)) >>> 0; const R = () => ((s = (s * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff), r = (a, b) => a + (b - a) * R(), f = x => x.toFixed(1); let O = '';
  const igal = (x, y, q, tee) => { for (const i of [0, -P_L, P_L]) for (const j of [0, -P_K, P_K]) if (x + i > -q && x + i < P_L + q && y + j > -q && y + j < P_K + q) O += tee(x + i, y + j); };
  const tapid = (n, a, b, l = 1) => { for (let i = 0; i < n; i++) { const q = r(a, b), o = f(l * r(.5, 1)); igal(r(0, P_L), r(0, P_K), q, (x, y) => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(q)}" opacity="${o}"/>`); } };
  const kivid = (n, a, b, taidis) => { for (let i = 0; i < n; i++) { const q = r(a, b), w = r(0, 6.3), m = 7, N = Array.from({ length: m }, (_, i) => { const u = w + i / m * 6.283, d = q * r(.72, 1.1); return [Math.cos(u) * d * 1.25, Math.sin(u) * d * .85]; }); igal(r(0, P_L), r(0, P_K), q * 1.4, (x, y) => { const K = N.map((p, i) => { const z = N[(i + 1) % m]; return [(p[0] + z[0]) / 2 + x, (p[1] + z[1]) / 2 + y, z[0] + x, z[1] + y]; }); return `<path d="M${f(K[0][0])} ${f(K[0][1])}${K.map((p, i) => { const e = K[(i + 1) % m]; return `Q${f(p[2])} ${f(p[3])} ${f(e[0])} ${f(e[1])}`; }).join('')}Z" fill-opacity="${taidis}" stroke="${v}" stroke-width="1.3"/>`; }); } };
  /** Laineline joon, mis ruudu servas iseendaga kokku läheb. */
  const laine = (y, h, x0 = 0, x1 = P_L, w = 1.3, o = .8) => { const a = r(0, 6.3), Y = x => y + h * Math.sin(x / P_L * 6.283 + a) + h * .5 * Math.sin(x / P_L * 12.566 + a * 2); let d = ''; for (let x = x0; x <= x1 + .1; x += 13) d += `${d ? 'L' : 'M'}${f(x)} ${f(Y(x))}`; O += `<path d="${d}" fill="none" stroke="${v}" stroke-width="${w}" stroke-linecap="round" opacity="${f(o)}"/>`; };
  const paas = (samm, kaldu, katki) => { for (let y = 0, n = 0; y < P_K - 1; y += samm, n++) { const o = .85; O += `<path d="M0 ${y}H${P_L}" stroke="${v}" stroke-width="1.5" opacity="${o}" ${katki ? 'stroke-dasharray="17 6 9 6"' : ''}/>`; const m = 4; for (let i = 0; i < m; i++) { const x = (i + (n % 2 ? .5 : 0) + r(-.16, .16)) * P_L / m; for (const q of [0, P_L]) O += `<path d="M${f(x + q + kaldu)} ${y}L${f(x + q - kaldu)} ${y + samm}" stroke="${v}" stroke-width="1.3" opacity="${o}"/>`; } } };
  if (liik === 'liiv') tapid(190, .7, 1.7); if (liik === 'muld') { tapid(60, .8, 2.4, .8); for (let i = 0; i < 16; i++) { const a = r(-7, 7), b = r(8, 20); igal(r(0, P_L), r(0, P_K), 24, (x, y) => `<path d="M${f(x)} ${f(y)}q${f(a)} ${f(b / 2)} ${f(-a / 2)} ${f(b)}" fill="none" stroke="${v}" stroke-width="1.2" stroke-linecap="round" opacity=".7"/>`); } }
  if (liik === 'moreen') { kivid(17, 4, 13, .28); tapid(90, .7, 1.5); } if (liik === 'kruus') kivid(62, 4, 9, .22); if (liik === 'savi') for (let i = 0; i < 20; i++) { const x = r(0, P_L * .6); laine(4.5 + i * 9, 1.2, x, x + r(50, P_L - x), 1.3, r(.5, .95)); }
  if (liik === 'sini') for (let i = 0; i < 18; i++) laine(5 + i * 10, 2.2, 0, P_L, i % 3 ? 1 : 2, r(.45, .9)); if (liik === 'liivakivi') { tapid(130, .7, 1.5); for (let i = 0; i < 4; i++) { laine(12 + i * 45, 2, 0, P_L, 1.2, .8); for (let k = 0; k < 9; k++) { const x = k * P_L / 9; O += `<path d="M${f(x + 26)} ${f(16 + i * 45)}q-8 18 -28 27" fill="none" stroke="${v}" stroke-width=".9" opacity=".55"/>`; } } }
  if (liik === 'paas') { paas(30, 0); for (let i = 0; i < 9; i++) { const q = r(4, 7); igal(r(0, P_L), r(0, P_K), 9, (x, y) => `<path d="M${f(x - q)} ${f(y)}a${f(q)} ${f(q * .8)} 0 0 0 ${f(2 * q)} 0M${f(x - q * .6)} ${f(y)}a${f(q * .6)} ${f(q * .5)} 0 0 0 ${f(q * 1.2)} 0" fill="none" stroke="${v}" stroke-width="1.1" opacity=".75"/>`); } }
  if (liik === 'dolo') paas(30, 5); if (liik === 'mergel') paas(18, 0, 1); if (liik === 'polev') { paas(36, 0); for (let i = 0; i < 5; i++) O += `<rect x="0" y="${i * 36 + 13}" width="${P_L}" height="${f(r(4, 8))}" opacity=".8"/>`; }
  if (liik === 'graniit') { kivid(40, 2.5, 7, .4); tapid(120, .8, 1.9); for (let i = 0; i < 26; i++) { const q = r(3, 6); igal(r(0, P_L), r(0, P_K), 7, (x, y) => `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(q)}" ry="${f(q * .62)}" fill="#fff" opacity=".4"/>`); } } if (liik === 'auk') for (let i = 0; i < 9; i++) O += `<path d="M0 ${i * 20 + 10}H${P_L}" stroke="${v}" stroke-width="2" stroke-dasharray="4 9"/>`;
  return `<pattern id="${id}" width="${P_L}" height="${P_K}" patternUnits="userSpaceOnUse"><g fill="${v}">${O}</g></pattern>`;
}
/* Kes siis siin elas: joonistused 64 × 48 */
const ELU = {
  D: '<path d="M4 25c5-9 15-13 26-12 9 1 16 5 22 9l9-8c-1 6-1 14 1 21l-10-7c-7 5-14 8-23 8C18 36 8 33 4 25z"/><path d="M22 13.500c4 6 4 16 0 22M13 17c6 1 8 1 13-1M12 32c6-2 9-2 14 1M34 14l5-6 5 8M34 36l3 6 6-9"/><circle cx="12" cy="23" r="1.800"/>',
  S: '<path d="M31 46c-1-9-9-10-13-17S14 14 12 8M31 46c0-10 1-15 0-24s-3-11-2-18M31 46c1-9 8-11 12-17s3-13 7-19M18 29c-5-2-8-5-12-6M24 35c1-7-1-12-2-17M31 24c4-5 6-9 7-15M43 29c5-1 8-4 12-6"/><circle cx="12" cy="6" r="2.200"/><circle cx="29" cy="2.500" r="2.200"/><circle cx="51" cy="8" r="2.200"/><circle cx="4.500" cy="22.500" r="2.200"/><circle cx="21.500" cy="16" r="2.200"/><circle cx="38.500" cy="7" r="2.200"/><circle cx="57" cy="22" r="2.200"/>',
  O: '<path d="M14 9C4 14 3 34 14 39c3-4 4-9 4-15s-1-11-4-15z"/><path d="M16 11c10-3 24-1 33 6 5 3 9 5 9 7s-4 4-9 7c-9 7-23 9-33 6"/><path d="M18 19h33M18 29h33M24 10v28M30 10.500v27M36 12v24M42 14v20M47.500 17v14"/><path d="M9 17c2 1 2 4 0 5M9 26c2 1 2 4 0 5M13 9C9 5 5 3 1 3M13 39c-4 4-8 6-12 6"/>',
  C: '<path d="M6 12c14 1 28 5 42 12-14 7-28 11-42 12 3-8 3-16 0-24z"/><path d="M14 13.500c3 7 3 14 0 21M22 15c2.500 6 2.500 12 0 18M30 17.500c2 4 2 9 0 13M37 20c1 3 1 5 0 8"/>',
  V: '<path d="M32 46V7"/><path d="M32 40C20 40 13 34 11 26c9 0 17 4 21 12M32 31C22 31 16 26 14 18c8 0 14 4 18 11M32 22c-8 0-12-4-13-10 6 0 10 3 13 8M32 40c12 0 19-6 21-14-9 0-17 4-21 12M32 31c10 0 16-5 18-13-8 0-14 4-18 11M32 22c8 0 12-4 13-10-6 0-10 3-13 8"/><path d="M24 46h16"/>',
  A: '<path d="M3 43 22 12l9 13 7-10 23 28z"/><path d="M16 22l6 4 5-6M33 22l5 4 5-4"/>',
};
let P = [], m, siin, kaev, jrk = 0, nool, kirjuta = () => {}, naideOn = false; const kaevud = new Map();
const kaugus = (x, y, i) => Math.hypot(P[i][0] - x, P[i][1] - y), hash = t => ajalukku('#' + encodeURIComponent(t.join('|')));
/** Parim kaev koha jaoks: sügav kaev räägib rohkem, aga iga kaks kilomeetrit kaugemal peab olema peaaegu kolm korda sügavam. */
function lahedal(x, y) {
  const L = []; for (let i = 0; i < P.length; i++) { const d = kaugus(x, y, i); if (d < 30000 && P[i][3] > 3) L.push([i, d]); } L.sort((a, b) => a[1] - b[1]); if (!L.length) return null;
  const parim = [...L].sort((a, b) => Math.log(Math.min(500, P[b[0]][3])) - b[1] / 2000 - Math.log(Math.min(500, P[a[0]][3])) + a[1] / 2000).slice(0, 4), sygav = L.filter(r => r[1] < 15000).sort((a, b) => P[b[0]][3] - P[a[0]][3])[0];
  return { parim, teised: [...new Map([L[0], sygav || L[0], parim[0], ...parim.slice(1, 3), L[1], L[2]].filter(Boolean).map(r => [r[0], r])).values()] };
}
/** Kaevu kihid allikast. Valdaja ja puurija nime ei küsi me üldse. */
async function kysi(i) {
  if (kaevud.has(i)) return kaevud.get(i); const [x, y] = P[i];
  const R = await hangi('https://keskkonnaandmed.envir.ee/f_puuraugud?' + ['select=katastri_nr,sygavus,z_abs,puur_aasta,kesk_x,kesk_y,f_puuraugud_labiloige(geol_vanus,kivim_nimetus,lasum,lamam)', `kesk_x=gte.${x - 1}`, `kesk_x=lte.${x + 1}`, `kesk_y=gte.${y - 1}`, `kesk_y=lte.${y + 1}`, 'keht_staatus=eq.Kehtiv', 'order=sygavus.desc.nullslast', 'limit=20'].join('&'), 20000);
  const L = R.map(r => ({ ...r, K: koonda(r.f_puuraugud_labiloige || []) })).filter(r => r.K.length).sort((a, b) => b.K.at(-1).b - a.K.at(-1).b); if (!L.length) return null; const k = { i, x, y, nr: L[0].katastri_nr, z: L[0].z_abs, aasta: L[0].puur_aasta, K: L[0].K, pohi: L[0].K.at(-1).b }; kaevud.set(i, k); return k;
}
/** Vanus sõnadega. Kaevu kirjelduses on kihi vanus ladestu täpsusega, seega on arv umbkaudne. */
function vanuseks(v) { if (!v) return ''; if (v.a === 'Q') return v.noor ? 'alla 12 000 aasta vana' : 'jääajast'; if (v.a === 'A') return '1,6–1,9 miljardit aastat vana'; const [a, b] = v.v; return b - a > 9 ? `${nf(a)}–${nf(b)} miljonit aastat vana` : `umbes ${nf(Math.round((a + b) / 2 / 5) * 5)} miljonit aastat vana`; }
const vordlus = d => d < 4 ? '' : d < 60 ? `${Math.round(d / 3)}-korruseline maja` : d < 116 ? `${Math.round(d / 3)}-korruseline torn` : d < 132 ? 'terve Oleviste kirik' : `${nf(d / OLEVISTE, 1)} Oleviste kirikut`;
/** Vastus ühe lausega: kui paks on pinnas ja mis kivim selle all algab. */
const OM = { Liivakivi: 'liivakivi', 'Peen liivakivi': 'liivakivi', 'Pude liivakivi': 'pude liivakivi' }, pinnas = K => { const n = []; for (const k of K) if (k.v?.a === 'Q' || !k.v) { const s = { moreen: 'moreeni', liiv: 'liiva', peenliiv: 'liiva', segu: 'liiva ja savi', savi: 'savi', kruus: 'kruusa', turvas: 'turvast', muld: 'mulda', tais: 'täitepinnast', rahk: 'paerähka' }[k.t]; if (s) n.push([k.b - k.a, s]); } n.sort((a, b) => b[0] - a[0]); const u = [...new Set(n.map(q => q[1]))].slice(0, 2); return u.includes('liiva ja savi') || u.length < 2 ? u[0] || 'pinnast' : u.join(' ja '); };
function vastus(k) {
  const tundmatu = q => q.t === 'auk' || /puudub|ei ole/.test(q.n), j = k.K.findIndex(q => q.v && q.v.a !== 'Q' && !tundmatu(q)), e = k.K[j], n = e && (OM[e.n] || e.n.toLowerCase()); if (!e) return k.K.some(tundmatu) ? 'Selle kaevu kivimeid ei ole täpselt kirja pandud' : `${meeter(k.pohi)} ${pinnas(k.K)}, kivimini see kaev ei jõua`; if (k.K.slice(0, j).some(tundmatu)) return `${meeter(e.a)} sügavusel algab ${n}`; if (e.a < 1) return `${e.n} algab kohe maapinnal`; return `${meeter(e.a)} ${pinnas(k.K.slice(0, j))}, siis algab ${n}`;
}
const pilt = k => { // taevas, maja ja puurtorn läbilõike peal
  return `<div class="taevas" aria-hidden="true"><svg viewBox="0 0 380 96" preserveAspectRatio="xMidYMax slice"><g fill="#fff"><circle cx="36" cy="20" r="1.2"/><circle cx="92" cy="38" r="1"/><circle cx="150" cy="15" r="1.3"/><circle cx="214" cy="34" r="1"/><circle cx="292" cy="16" r="1.2"/><circle cx="346" cy="40" r="1"/></g><path d="M0 96V80c60-10 130-8 190-3s130 5 190-4v23z" fill="#2c5139"/><path d="M58 79V56l22-17 22 17v23z" fill="#f4e6cf"/><path d="M52 59 80 36l28 23-4 4-24-19-24 19z" fill="#c2452f"/><path d="M74 79V66h12v13z" fill="#7a4b2e"/><path d="M89 60h8v8h-8z" fill="#ffcf6a"/><path d="M120 79V66m-9 0a9 11 0 1 1 18 0 9 7 0 0 1-18 0z" fill="#3f7350" stroke="#3a2a1c" stroke-width="2.500"/><g fill="none" stroke="#dfe6f5" stroke-width="2.200" stroke-linecap="round"><path d="m288 79 14-54 14 54M292 63h20M296 47h12M292 63l16-16M312 63 296 47M302 25v54"/></g></svg></div>`; };
/** Läbilõige: tekst on tavaline leht, kihtide kuju ja muster on selle all üks pilt. */
function loige(k) {
  const D = k.pohi, s = Math.max(3.2, Math.min(12, 900 / D)); let aeg = '', lood = new Set();
  return `<div class="kaeve"><div class="moot"><div><b id="syg">0 m</b><span><strong id="syg-n"></strong><small id="syg-v"></small></span></div><div class="skaala" id="liugur" role="slider" tabindex="0" aria-label="Sügavus" aria-valuemin="0" aria-valuemax="${Math.round(k.pohi)}" aria-valuenow="0"><span>${k.K.map(q => `<i style="flex:${(q.b - q.a).toFixed(2)};background:${valimus(q)[0]}"></i>`).join('')}</span><u id="syg-u"></u></div><p><small id="syg-k"></small><small id="syg-l">${meeter(k.pohi)}</small></p></div>
  <div class="loige">${pilt(k)}<ol id="kihid"><svg class="kivid" aria-hidden="true"></svg>${k.K.map(q => {
    const uus = q.v && q.v.a !== aeg; if (uus) aeg = q.v.a; const A = uus && AJAD[aeg], tume = hele(valimus(q)[0]) < .2, lugu = OSA[q.t] && !lood.has(q.t) ? (lood.add(q.t), OSA[q.t]) : '', van = vanuseks(q.v);
    return `<li class="${tume ? 'tume' : ''}" style="min-height:${Math.round(Math.max(58, (q.b - q.a) * s))}px" data-a="${q.a}" data-b="${q.b}">${A ? `<div class="ajastu">${ELU[aeg] ? `<svg viewBox="-1 0 66 48" aria-hidden="true">${ELU[aeg]}</svg>` : ''}<h2>${A.n}</h2><small>${aeg === 'Q' ? 'viimased 2,6 miljonit aastat' : aeg === 'A' ? '1,6–1,9 miljardit aastat tagasi' : `${A.v[0]}–${A.v[1]} miljonit aastat tagasi`}</small><p>${LUGU[aeg]}</p></div>` : ''}<div class="kiht"><b>${esc(q.n)}</b><small>${meeter(q.b - q.a)} paks${van && !(aeg === 'A' && uus) ? `, ${van}` : ''}</small>${lugu ? `<p>${lugu}</p>` : ''}</div><i class="syg">${meeter(q.b)}</i></li>`; }).join('')}</ol></div></div>`;
}
/** Joonistab kihtide kuju pärast seda, kui teksti kõrgus on teada: piirid on kergelt lainelised. */
function maali(k) {
  const ol = $('kihid'); if (!ol) return; const W = ol.clientWidth, L = [...ol.querySelectorAll('li')], H = ol.clientHeight, tark = L.map(l => l.offsetTop), M = new Map(), serv = (y, i) => { if (!i) return [[0, 0], [W, 0]]; const a = (i * 2.4) % 6.28, h = 3.5, S = []; for (let x = 0; x <= W + 7; x += 8) S.push([x, y + h * Math.sin(x / 46 + a) + h * .6 * Math.sin(x / 19 + a * 3)]); return S; };
  const T = [...tark.map(serv), [[0, H], [W, H]]], tee = i => 'M' + [...T[i], ...[...T[i + 1]].reverse()].map(p => p[0].toFixed(0) + ' ' + p[1].toFixed(1)).join('L') + 'Z'; let a = '', b = '', c = '';
  k.K.forEach((q, i) => { const [v, liik, t] = valimus(q), id = 'k-' + v.slice(1) + liik; if (liik && !M.has(id)) M.set(id, muster(id, liik, t)); a += `<path d="${tee(i)}" fill="${v}" stroke="${v}" stroke-width="1"/>`; if (liik) b += `<path d="${tee(i)}" fill="url(#${id})"/>`; if (i) c += `<path d="M${T[i].map(p => p[0].toFixed(0) + ' ' + p[1].toFixed(1)).join('L')}" fill="none" stroke="rgba(30,18,28,.28)" stroke-width="1.6"/>`; });
  const s = ol.querySelector('svg.kivid'); s.setAttribute('viewBox', `0 0 ${W} ${H}`); s.style.height = H + 'px'; s.innerHTML = `<defs>${[...M.values()].join('')}<linearGradient id="k-hajub"><stop offset=".2" stop-color="#fff" stop-opacity=".1"/><stop offset=".62" stop-color="#fff" stop-opacity=".34"/><stop offset=".86" stop-color="#fff"/></linearGradient><mask id="k-mask" maskUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="${H}"><rect width="${W}" height="${H}" fill="url(#k-hajub)"/></mask></defs>${a}<g mask="url(#k-mask)">${b}</g>${c}`;
  moot();
}
const sisu = document.querySelector('.sisu'); let kaader = 0, kaevab = 0, vaatleja, kasi = null; // kasi: liuguriga valitud sügavus, kehtib kuni järgmise kerimiseni
/** Sügavus selle joone kohal, mis on kohe mõõtja all. */
function moot() {
  kaader = 0; const M = document.querySelector('.moot'), ol = $('kihid'); if (!M || !ol || !kaev) return; const y = M.getBoundingClientRect().bottom + 26, L = [...ol.querySelectorAll('li')]; let i = 0, d = 0;
  const r = ol.getBoundingClientRect(); if (y > r.top) { i = L.findIndex(l => l.getBoundingClientRect().bottom > y); if (i < 0) { i = L.length - 1; d = kaev.pohi; } else { const q = L[i].getBoundingClientRect(); d = +L[i].dataset.a + (y - q.top) / q.height * (L[i].dataset.b - L[i].dataset.a); } }
  if (kasi && Math.abs(sisu.scrollTop - kasi.y) < 2) { d = kasi.d; i = Math.max(0, L.findIndex(l => +l.dataset.b > d)); if (d >= kaev.pohi) i = L.length - 1; } else kasi = null;
  const q = kaev.K[i], v = vordlus(d); $('syg').textContent = `${nf(d)} m`; $('syg-n').textContent = d < .1 ? 'Maapind' : q.n; $('syg-v').textContent = d < .1 ? `Kaev on ${meeter(kaev.pohi)} sügav` : vanuseks(q.v).replace('umbes ', ''); $('syg-k').textContent = v ? `Siia mahuks ${v}` : 'Lohista nuppu või keri alla'; $('syg-u').style.left = `${Math.min(100, d / kaev.pohi * 100)}%`; const g = $('liugur'); g.setAttribute('aria-valuenow', Math.round(d)); g.setAttribute('aria-valuetext', `${nf(d)} m, ${$('syg-n').textContent}`);
}
const varsti = () => { kaader ||= requestAnimationFrame(moot); }; sisu.addEventListener('scroll', varsti, { passive: true });
/** Liugur: viib kihid valitud sügavusele. Mõõtja võib alguses ise kaasa kerida, seepärast mitu sammu. */
function sygavusele(d) {
  d = Math.max(0, Math.min(kaev.pohi, d)); const L = [...$('kihid').querySelectorAll('li')], l = L.find(q => +q.dataset.b > d) || L.at(-1), M = document.querySelector('.moot');
  for (let n = 0; n < 3; n++) { const q = l.getBoundingClientRect(); sisu.scrollTop += q.top + Math.min(1, (d - l.dataset.a) / (l.dataset.b - l.dataset.a)) * q.height - M.getBoundingClientRect().bottom - 26; }
  kasi = { d, y: sisu.scrollTop }; moot();
}
function liugur() {
  const g = $('liugur'), siia = e => { const r = g.getBoundingClientRect(); sygavusele((e.clientX - r.left) / r.width * kaev.pohi); }; let veab = false;
  g.addEventListener('pointerdown', e => { if (e.button) return; veab = true; g.setPointerCapture(e.pointerId); g.classList.add('veab'); siia(e); });
  g.addEventListener('pointermove', e => { if (veab) siia(e); }); for (const n of ['pointerup', 'pointercancel']) g.addEventListener(n, () => { veab = false; g.classList.remove('veab'); });
  g.addEventListener('keydown', e => { const d = +g.getAttribute('aria-valuenow'), s = Math.max(1, Math.round(kaev.pohi / 10)), u = { ArrowRight: d + 1, ArrowDown: d + 1, ArrowLeft: d - 1, ArrowUp: d - 1, PageDown: d + s, PageUp: d - s, Home: 0, End: kaev.pohi }[e.key]; if (u !== undefined) { e.preventDefault(); peata(); sygavusele(u); } });
}
/** Ise allapoole kerimine, kuni inimene ekraani puudutab või kaev otsa saab. */
const peata = () => { if (!kaevab) return; cancelAnimationFrame(kaevab); kaevab = 0; const b = $('kaeva'); if (b) b.textContent = 'Kaeva alla'; };
function kaevama() {
  const b = $('kaeva'), K = document.querySelector('.kaeve'); if (kaevab) return peata(); leheKoht(2); if (rahulik.matches) { K.scrollIntoView(); return; } b.textContent = 'Peatu'; let y = sisu.scrollTop, t0 = performance.now(), hoog = 0; const algus = t0;
  const samm = t => { const dt = Math.min(.05, (t - t0) / 1000), lopp = K.offsetTop + K.offsetHeight - sisu.clientHeight * .45; t0 = t; hoog = Math.min(150, hoog + dt * 160); if (Math.abs(sisu.scrollTop - y) > 3 && t - algus > 700) return peata(); y = Math.min(lopp, y + hoog * dt); sisu.scrollTop = y; if (y >= lopp) return peata(); kaevab = requestAnimationFrame(samm); }; kaevab = requestAnimationFrame(samm);
}
for (const n of ['pointerdown', 'wheel', 'touchstart']) sisu.addEventListener(n, e => { if (!e.target.closest('#kaeva')) peata(); }, { passive: true });
document.addEventListener('visibilitychange', () => { if (document.hidden) peata(); });

const rida = ([i, d]) => `<li><button type="button" data-i="${i}"><b>${meeter(P[i][3])} sügav kaev</b><small>${d < 15 ? 'siinsamas' : `${vm(d)} kaugusel`}, ${KIVIKS[P[i][2]]}</small><u style="--c:${RYHM[P[i][2]][0]}"></u></button></li>`;
/** Näitab kaevu. `k`: koht, mille järgi see valiti; `L`: selle ümbruse kaevud. */
async function ava(jada, k, L, { lend = true } = {}) {
  const nr = ++jrk; peata(); vaatleja?.disconnect(); kaev = null; $('info').innerHTML = '<p class="ootab">Laen kihte …</p>'; kaardile(k, P[jada[0]], lend); let w = null;
  try { for (const i of jada) { w = await kysi(i); if (nr !== jrk) return; if (w) break; } } catch (e) { console.error(e); if (nr !== jrk) return; $('info').innerHTML = `<div class="rohk"><p><b>Kaevu kihte ei saanud laadida.</b> Keskkonnaagentuuri andmekogu praegu ei vasta.</p><button type="button" class="nupp" id="uuesti">Proovi uuesti</button></div>`; $('uuesti').onclick = () => ava(jada, k, L, { lend: false }); return; }
  if (!w) { $('info').innerHTML = '<div class="rohk"><p>Selle kaevu kihte andmetes enam ei ole. Vajuta kaardil mõnele teisele kaevule.</p></div>'; return; } kaev = w; const d = k ? Math.hypot(w.x - k.x, w.y - k.y) : 0, ise = k?.kaev;
  const u = document.querySelector('.umbrus'); if (u) u.hidden = !naideOn; if (naideOn) { $('pealkiri').textContent = 'Mis on su kodu all maa sees?'; $('alapealkiri').textContent = 'Kirjuta aadress. Seni on siin näide Tallinnast.'; } else { $('pealkiri').textContent = k.t; $('alapealkiri').textContent = ise ? `${meeter(w.pohi)} sügav kaev${w.aasta > 1800 && w.aasta <= new Date().getFullYear() ? `, puuritud ${w.aasta}` : ''}.` : `Kaev on ${d < 15 ? 'siinsamas' : vm(d) + ' kaugusel'} ja ${meeter(w.pohi)} sügav.`; }
  const viimane = w.K.at(-1), graniit = viimane.v?.a === 'A';
  $('info').innerHTML = `<p class="suur">${vastus(w)}.<small>${ise || naideOn ? `Nii on ${naideOn ? 'ühes Tallinna puurkaevus' : 'selles puurkaevus'}. ` : `Nii on puurkaevus${d < 15 ? '' : `, mis on su kohast ${vm(d)} kaugusel`}. Täpselt sinu koha all võib olla natuke teisiti${d > 2500 ? ', sest see kaev on kaugel' : ''}. `}Keri alla ja kaeva sügavamale.</small></p><button type="button" class="nupp kaeva" id="kaeva">Kaeva alla</button>${loige(w)}
  <div class="rohk lopp"><p><b>Kaev lõpeb ${meeter(w.pohi)} sügavusel.</b> ${vordlus(w.pohi) ? `Siia mahuks ${vordlus(w.pohi)}. ` : ''}${graniit ? 'Selle kivi all enam uusi kihte ei tule.' : 'Kõige all on igal pool Eestis graniit ja gneiss: põhjarannikul umbes 150 m, Ruhnus ligi 800 m sügavusel.'}</p></div>
  ${L ? `<h2>Teised kaevud lähedal</h2><ul class="kaevud">${L.filter(r => r[0] !== w.i).slice(0, 4).sort((a, b) => a[1] - b[1]).map(rida).join('')}</ul>` : ''}${naideOn || ise ? '' : `<h2 class="veel">Veel selle koha kohta</h2><div class="lingid">${siia(k, ['maapind', 'vaade', 'vanad', 'majad', 'meri', 'matk'])}</div>`}`;
  $('kaeva').onclick = kaevama; kasi = null; liugur(); sisu.scrollTop = 0; vaatleja = new ResizeObserver(() => maali(w)); vaatleja.observe($('kihid')); kaardile(k, w, false);
}
sisu.addEventListener('click', e => { const b = e.target.closest('.kaevud [data-i]'); if (b) valiKaev(+b.dataset.i); });
/** Kaev kaardilt või loendist: jääb seotuks kohaga, kui inimene on aadressi valinud. */
function valiKaev(i) { const [x, y] = P[i]; leheKoht(1); if (siin && kaugus(siin.x, siin.y, i) < 30000) return ava([i], siin, lahedal(siin.x, siin.y).teised); naideOn = false; hash(['Puurkaev', x, y, 'kaev']); ava([i], { t: 'Puurkaev', x, y, kaev: true }, lahedal(x, y).teised); }
function vali(k, valik) {
  siin = k; naideOn = false; hash([k.t, Math.round(k.x), Math.round(k.y)]); const L = lahedal(k.x, k.y); if (!L) { $('pealkiri').textContent = k.t; $('alapealkiri').textContent = 'Lähedal kaeve ei ole.'; $('info').innerHTML = '<div class="rohk"><p>Kuni 30 km kaugusel ei ole ühtegi kirjeldatud kaevu.</p></div>'; jrk++; kaardile(k, null, true); return; }
  ava(L.parim.map(r => r[0]), k, L.teised, valik);
}
function naide() { siin = null; naideOn = true; let i = 0; for (let j = 1; j < P.length; j++) if (kaugus(...NAIDE, j) < kaugus(...NAIDE, i)) i = j; ava([i], null, null, { lend: false }); }
/** Kaardil: valitud koht, kaev ja joon nende vahel. */
function kaardile(k, w, lend) {
  if (!m) return; nool?.remove(); nool = null; const x = w && (w.x ?? w[0]), y = w && (w.y ?? w[1]); if (k && !k.kaev) nool = mark(m, k.x, k.y, { ikoon: 'kodu', varv: '#f2701c', nimi: k.t, valitud: true });
  const d = k && w ? Math.hypot(k.x - x, k.y - y) : 0; allikas(m, 'valik', FC(w ? [punkt(x, y), ...(d > 15 ? [joon([[k.x, k.y], [x, y]])] : [])] : [])); if (!lend || !k) return; if (d < 60) return lenda(m, k.x, k.y, 14.5);
  m.fitBounds([LEST.ll(Math.min(k.x, x), Math.min(k.y, y)), LEST.ll(Math.max(k.x, x), Math.max(k.y, y))], { padding: varu(lai.matches ? 110 : 46, true), maxZoom: 15, duration: rahulik.matches ? 0 : 700 });
}
(async () => {
  $('info').innerHTML = '<p class="ootab">Laen kaeve …</p>'; let koht0 = null; const h = decodeURIComponent(location.hash.slice(1)).split('|'), siit = (lon, lat) => kaardilt(lon, lat, k => { kirjuta(k.t); if (P.length) vali(k); else koht0 = k; });
  kirjuta = otsing($('otsi'), $('vasted'), aadressid, k => { leheKoht(1); if (P.length) vali(k); else koht0 = k; }, () => { if (P.length) naide(); });
  if (+h[1] && +h[2]) { koht0 = { t: h[0] || 'Koht kaardil', x: +h[1], y: +h[2], kaev: h[3] === 'kaev' }; if (!koht0.kaev) kirjuta(koht0.t); } else meenuta(k => { koht0 = k; kirjuta(k.t); });
  const andmed = hangi('puur.json', 30000), kaart = avaKaart({ asukoht: siit, keskel: koht0 ? LEST.ll(koht0.x, koht0.y) : [25.2, 58.75], suum: koht0 ? 12.5 : 6.4 }).catch(() => null);
  try { const A = await andmed; for (let i = 0, x = 0; i < A.length; i += 4) { x += A[i]; P.push([x, A[i + 1] + 6370000, A[i + 2], A[i + 3]]); } } catch (e) { return viga($('info'), e); }
  $('seis').textContent = `Kaardil on ${nf(P.length)} kaevu, mille kihid on kirja pandud.`; const alusta = () => { if (!koht0) return naide(); if (!koht0.kaev) return vali(koht0); let i = 0; for (let j = 1; j < P.length; j++) if (kaugus(koht0.x, koht0.y, j) < kaugus(koht0.x, koht0.y, i)) i = j; if (kaugus(koht0.x, koht0.y, i) > 50) vali({ ...koht0, kaev: false }); else valiKaev(i); }; alusta();
  m = await kaart; if (!m) return; const alla = nimedeAlla(m); if (!koht0) m.fitBounds([[21.8, 57.5], [28.2, 59.7]], { padding: varu(10), duration: 0 });
  allikas(m, 'kaevud', FC(P.map((p, i) => punkt(p[0], p[1], { i, v: p[2], s: p[3] }))), { tolerance: 0, buffer: 32 }); if (!m.getSource('valik')) allikas(m, 'valik', FC([]));
  m.addLayer({ id: 'kaevud', type: 'circle', source: 'kaevud', layout: { 'circle-sort-key': ['get', 's'] }, paint: { 'circle-color': ['match', ['get', 'v'], 1, RYHM[1][0], 2, RYHM[2][0], 3, RYHM[3][0], 4, RYHM[4][0], RYHM[0][0]], 'circle-radius': ['interpolate', ['exponential', 1.4], ['zoom'], 6, 1.7, 10, 3.4, 14, 8], 'circle-opacity': ['interpolate', ['linear'], ['zoom'], 6, .72, 10, .95], 'circle-stroke-color': '#fff', 'circle-stroke-width': ['interpolate', ['linear'], ['zoom'], 8, 0, 11, 1.6] } }, alla);
  m.addLayer({ id: 'valik-joon', type: 'line', source: 'valik', filter: ['==', ['geometry-type'], 'LineString'], layout: { 'line-cap': 'round' }, paint: { 'line-color': '#d65a0c', 'line-width': 3, 'line-dasharray': [.2, 2] } }); m.addLayer({ id: 'valik', type: 'circle', source: 'valik', filter: ['==', ['geometry-type'], 'Point'], paint: { 'circle-radius': 10, 'circle-color': '#f2701c', 'circle-stroke-color': '#fff', 'circle-stroke-width': 3 } });
  m.addLayer({ id: 'kaevud-nimi', type: 'symbol', source: 'kaevud', minzoom: 12.5, layout: { 'text-field': ['concat', ['to-string', ['get', 's']], ' m'], 'text-font': ['Noto Sans Bold'], 'text-size': 12.5, 'text-offset': [0, 1], 'text-anchor': 'top', 'symbol-sort-key': ['-', ['get', 's']] }, paint: { 'text-color': '#33261c', 'text-halo-color': '#fff', 'text-halo-width': 2 } });
  legend(m, [['punkt', RYHM[1][0], RYHM[1][1]], ['punkt', RYHM[2][0], RYHM[2][1]], ['punkt', RYHM[3][0], RYHM[3][1]], ['punkt', RYHM[4][0], RYHM[4][1]], ['punkt vaike', RYHM[0][0], RYHM[0][1]], ['punkt suurus', '#f2701c', 'Kaev, mille kihte näed']]);
  osutab(m, 'kaevud'); m.on('click', e => { const f = vajutatud(m, e.point, ['kaevud']); if (f && m.getZoom() > 9.5) valiKaev(f.properties.i); else siit(e.lngLat.lng, e.lngLat.lat); });
  if (kaev || siin) kaardile(siin || (naideOn ? null : { ...kaev, kaev: true }), kaev || P[lahedal(siin.x, siin.y).parim[0][0]], !naideOn); document.body.classList.add('valmis');
})();
