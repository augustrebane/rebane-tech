// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Selle öö taevas: tähed ja tähtkujud failist tahed.json (tooriistad/avaandmed/loodusandmed.py), planeedid ja Kuu arvutame siin. Arvutus on ligikaudne: kohad on kümnendiku kraadi täpsusega (võrreldud programmi PyEphem arvudega)
const RA = Math.PI / 180, mod = (a, b) => (a % b + b) % b, sn = a => Math.sin(a * RA), cs = a => Math.cos(a * RA), KRAAD = (y, x) => Math.atan2(y, x) / RA;
// Orbiidid (NASA JPL, ligikaudsed Kepleri elemendid 1800–2050): poolpikktelg, ekstsentrilisus, kalle, keskmine pikkus, periheeli pikkus, tõususõlme pikkus ja nende muutus sajandis
const ORBIIT = {
  Merkuur: [.38709927, .20563593, 7.00497902, 252.2503235, 77.45779628, 48.33076593, .00000037, .00001906, -.00594749, 149472.67411175, .16047689, -.12534081], Veenus: [.72333566, .00677672, 3.39467605, 181.9790995, 131.60246718, 76.67984255, .0000039, -.00004107, -.0007889, 58517.81538729, .00268329, -.27769418],
  Maa: [1.00000261, .01671123, -.00001531, 100.46457166, 102.93768193, 0, .00000562, -.00004392, -.01294668, 35999.37244981, .32327364, 0], Marss: [1.52371034, .0933941, 1.84969142, -4.55343205, -23.94362959, 49.55953891, .00001847, .00007882, -.00813131, 19140.30268499, .44441088, -.29257343],
  Jupiter: [5.202887, .04838624, 1.30439695, 34.39644051, 14.72847983, 100.47390909, -.00011607, -.00013253, -.00183714, 3034.74612775, .21252668, .20469106], Saturn: [9.53667594, .05386179, 2.48599187, 49.95424423, 92.59887831, 113.66242448, -.0012506, -.00050991, .00193609, 1222.49362201, -.41897216, -.28867794]
};
/** Planeedi koht Päikese suhtes; T on sajandeid aastast 2000. */
function orbiidil(n, T) {
  const p = ORBIIT[n], [a, e, i, l, w, o] = [0, 1, 2, 3, 4, 5].map(k => p[k] + p[k + 6] * T), M = mod(l - w + 180, 360) - 180, u = w - o; let E = M + e / RA * sn(M); for (let k = 0; k < 6; k++) E += (M - (E - e / RA * sn(E))) / (1 - e * cs(E));
  const x = a * (cs(E) - e), y = a * Math.sqrt(1 - e * e) * sn(E); return [(cs(u) * cs(o) - sn(u) * sn(o) * cs(i)) * x + (-sn(u) * cs(o) - cs(u) * sn(o) * cs(i)) * y, (cs(u) * sn(o) + sn(u) * cs(o) * cs(i)) * x + (-sn(u) * sn(o) + cs(u) * cs(o) * cs(i)) * y, sn(u) * sn(i) * x + cs(u) * sn(i) * y];
}
/** Otsetõus ja kääne: `kalle` pöörab ekliptikast taevaekvaatorile. */
const taevasse = (x, y, z) => { const k = 23.43928, u = y * cs(k) - z * sn(k), v = y * sn(k) + z * cs(k); return [mod(KRAAD(u, x), 360), KRAAD(v, Math.hypot(x, u))]; };
/** Tähekaardid kehtivad aasta 2000 kohta. Maa telg pöördub aeglaselt, seepärast nihutame kohad tänasesse päeva. */
const nihkega = ([a, d], jd) => { const y = (jd - 2451545) / 365.25 / 3600; return [a + (46.1 + 20.04 * sn(a) * Math.tan(d * RA)) * y, d + 20.04 * cs(a) * y]; };
function planeet(n, jd) { const T = (jd - 2451545) / 36525, m = orbiidil('Ma\u0061', T); let q = [0, 0, 0]; if (n !== 'paike') { q = orbiidil(n, T); const d = Math.hypot(q[0] - m[0], q[1] - m[1], q[2] - m[2]); q = orbiidil(n, T - d * .0057755 / 36525); } return nihkega(taevasse(q[0] - m[0], q[1] - m[1], q[2] - m[2]), jd); }
/** Kuu koht, faas (0 noorkuu, 180 täiskuu) ja parallaks. */
function kuuKoht(jd) {
  const T = (jd - 2451545) / 36525, D = 297.8502 + 445267.1115 * T, M = 357.5291 + 35999.0503 * T, N = 134.9634 + 477198.8676 * T, F = 93.2721 + 483202.0175 * T;
  const l = 218.3165 + 481267.8813 * T + 6.2888 * sn(N) + 1.274 * sn(2 * D - N) + .6583 * sn(2 * D) + .2136 * sn(2 * N) - .1851 * sn(M) - .1143 * sn(2 * F) + .0588 * sn(2 * D - 2 * N) + .0572 * sn(2 * D - M - N) + .0533 * sn(2 * D + N) + .0459 * sn(2 * D - M) + .041 * sn(N - M) - .0347 * sn(D) - .0305 * sn(M + N);
  const b = 5.1282 * sn(F) + .2806 * sn(N + F) + .2777 * sn(N - F) + .1732 * sn(2 * D - F) + .0554 * sn(2 * D + F - N) + .0463 * sn(2 * D - F - N) + .0326 * sn(2 * D + F), r = 385001 - 20905 * cs(N) - 3699 * cs(2 * D - N) - 2956 * cs(2 * D);
  return { koht: taevasse(cs(b) * cs(l), cs(b) * sn(l), sn(b)), faas: mod(l - (280.4665 + 36000.7698 * T + 1.9146 * sn(M) + .02 * sn(2 * M)), 360), par: Math.asin(6378 / r) / RA };
}
// Vaatekoht on Tartu, kuni külastaja valib oma koha
const TARTU = { t: 'Tartu', la: 58.38, lo: 26.72 }; let siin = TARTU, LAIUS = TARTU.la, PIKKUS = TARTU.lo;
const silmapiiril = ([a, d], jd) => { const h = mod(280.46061837 + 360.98564736629 * (jd - 2451545) + PIKKUS, 360) - a; return [mod(KRAAD(-cs(d) * sn(h), sn(d) * cs(LAIUS) - cs(d) * cs(h) * sn(LAIUS)), 360), Math.asin(sn(LAIUS) * sn(d) + cs(LAIUS) * cs(d) * cs(h)) / RA]; };
const JD = ms => ms / 864e5 + 2440587.5, kuuKorgus = jd => { const k = kuuKoht(jd), [a, h] = silmapiiril(k.koht, jd); return [a, h - k.par * cs(h), k]; };
/** Eesti kella nihe tundides, olenemata sellest, kus külastaja on. */
const nihe = ms => { const y = new Date(ms).getUTCFullYear(), puhap = m => { const d = new Date(Date.UTC(y, m + 1, 0, 1)); d.setUTCDate(d.getUTCDate() - d.getUTCDay()); return +d; }; return ms >= puhap(2) && ms < puhap(9) ? 3 : 2; }, eesti = ms => new Date(ms + nihe(ms) * 36e5);
const VASTU = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'], kell = ms => { const e = eesti(Math.round(ms / 3e5) * 3e5); return `${e.getUTCHours()}:${String(e.getUTCMinutes()).padStart(2, '0')}`; };
// Öö algab päeval keskpäeval: enne keskpäeva näitame veel käesolevat ööd. Liugur käib loojangust tõusuni, h on tunde keskpäevast
// Kui palju tähti siin päriselt näeb: linnade valgus (oo/heledus.bin) ja pilved (Open-Meteo). `paris`: pilt arvestab neid. Vaikimisi on pildil selge ja pime taevas, päris olud saab nupuga sisse lülitada ja valik jääb meelde
const OLUD = 'taeva-olud'; let paris = (() => { try { return localStorage.getItem(OLUD) === '1'; } catch { return false; } })(), valgus = 0, ILMA, nr = 0, katte = 0, piirM = 9;
const pilv = (t = ajal(h)) => ILMA ? pilvAjal(ILMA, 0, t) : null, udu = (t = ajal(h)) => ILMA ? pilvAjal(ILMA, 0, t, ILMA.N) : null, kinni = t => { const p = pilv(t), n = udu(t); return p !== null && (p >= 75 || n !== null && n < 1000); };
async function laeOlud() {
  const oma = ++nr; ILMA = undefined; const [x, y] = siin.x ? [siin.x, siin.y] : LEST.xy(siin.lo, siin.la);
  const tuled = async () => { if (!HEL) { const r = await fetch('../oo/heledus.bin', { signal: AbortSignal.timeout(20000) }); if (!r.ok) throw Error('heledus'); HEL = new Uint8Array(await r.arrayBuffer()); } if (oma === nr) valgus = heledus(x, y); };
  await Promise.all([tuled().catch(e => console.warn(e.message)), pilved([[LAIUS, PIKKUS]]).then(w => { if (oma === nr) ILMA = w; }, e => { if (oma === nr) ILMA = null; console.warn(e.message); })]); if (oma === nr) naita();
}
/** Öö selgeim aeg: pikim järjestikune aeg, mil on pime ja pilvi alla 40%. */
function selgeAeg() {
  let A = null, B = null; for (let x = LOOJANG; x <= TOUS; x += .5) { const t = ajal(x), p = pilv(t), on = p !== null && p < 40 && !kinni(t) && paike(x)[1] < -8 && t > Date.now() - 18e5; if (on) { A ??= [x, x]; A[1] = x; if (!B || A[1] - A[0] > B[1] - B[0]) B = [...A]; } else A = null; }
  return !B ? 'There will be no clear hour tonight.' : B[1] === B[0] ? `The clearest time is ${kell(ajal(B[0]))}.` : `The clearest time is ${kell(ajal(B[0]))}–${kell(ajal(B[1]))}.`;
}
function olud() {
  const nupud = '<h2>Can you see stars here tonight?</h2>';
  if (ILMA === undefined) return `${nupud}<p class="vaike">Loading the weather forecast …</p>`; const p = pilv(), n = udu(), R = []; if (p !== null) R.push([`Clouds at ${kell(ajal(h))}`, `${Math.round(p / 5) * 5}% of the sky`]); if (n !== null) R.push(['Visibility', n < 1000 ? 'fog, under 1 km' : n >= 2e4 ? 'over 20 km' : `${Math.round(n / 1000)} km`]);
  if (HEL) R.push(['Sky without clouds', KLASS[klass(valgus)].slice(0, 2).join(', ').replace(/, (No|The)/, m => m.toLowerCase())]); return `${nupud}${faktid(R)}<p class="vaike">${ILMA === null ? 'The weather forecast cannot be loaded right now.' : selgeAeg()}${paris ? '' : ' The picture shows a clear sky without city light. Switch on tonight’s real conditions on the picture.'}</p>`;
}
const T0 = (() => { const n = Date.now(), e = eesti(n); if (e.getUTCHours() < 12) e.setUTCDate(e.getUTCDate() - 1); const k = Date.UTC(e.getUTCFullYear(), e.getUTCMonth(), e.getUTCDate(), 12); return k - nihe(k) * 36e5; })(), ajal = h => T0 + h * 36e5, paike = h => silmapiiril(planeet('paike', JD(ajal(h))), JD(ajal(h)));
const SAMMUD = Array.from({ length: 97 }, (_, i) => i / 4); let LOOJANG, TOUS;
const OO = (() => { const a = eesti(T0), b = eesti(T0 + 864e5), f = d => `${d.getUTCDate()} ${VASTU[d.getUTCMonth()]}`; return a.getUTCMonth() === b.getUTCMonth() ? `${a.getUTCDate()}–${f(b)}` : `${f(a)} – ${f(b)}`; })();
const ILMAD = ['North', 'North-east', 'East', 'South-east', 'South', 'South-west', 'West', 'North-west'], KUS = ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west'], kus = a => KUS[Math.round(a / 45) % 8], rusikat = h => { const r = Math.max(1, Math.round(h / 10)); return r === 1 ? '1 fist' : `${r} fists`; };
const ILME = { Veenus: ['#fff6dc', 5.2, 'Venus'], Jupiter: ['#ffe7c2', 4.8, 'Jupiter'], Marss: ['#ff9a70', 4, 'Mars'], Saturn: ['#ffe0a0', 3.8, 'Saturn'], Merkuur: ['#e8dcd0', 3.2, 'Mercury'] }, KEEL = +(document.documentElement.lang === 'en'), TAHEVARV = ['#cddcff', '#ffffff', '#fff0d2', '#ffc797'];
let D, riba, L, h, az, siht = null, hoog = 0, moot = 500, P = {}; // az: ilmakaar vaate keskel kraadides; siht: kuhu vaade pöördub
/** Kõigi taevakehade koht sel kellaajal. */
function arvuta() { const jd = JD(ajal(h)), f = q => silmapiiril(q, jd), t = q => f(nihkega(q, jd)), k = kuuKorgus(jd); P = { paike: paike(h)[1], suund: f(planeet('paike', jd)), tahed: D.read.map(t), kujud: D.kujud.map(q => [q[KEEL], q[2].map(l => l.map(t))]), linnutee: LINNUTEE.map(q => [...t(q), q[2]]), kuu: k, pl: Object.keys(ILME).map(n => [n, ...f(planeet(n, jd))]) }; }
let kuuOosel; const kuuAjad = () => { const f = x => kuuKorgus(JD(ajal(x)))[1] > -.833, hetk = x => { let a = x - 1 / 6, b = x; const u = f(b); for (let i = 0; i < 7; i++) { const z = (a + b) / 2; if (f(z) === u) b = z; else a = z; } return ajal(b); }; let e = null; for (let i = LOOJANG * 6; i <= TOUS * 6; i++) { const u = f(i / 6); if (e === false && u) return ['rises at', hetk(i / 6)]; if (e && !u) return ['sets at', hetk(i / 6)]; e = u; } return e ? ['up all night'] : ['not visible tonight']; };
/** Uus vaatekoht: loojang, tõus ja Kuu ajad arvutame uuesti. */
function kohaks(k) { siin = k; if (k.x) [PIKKUS, LAIUS] = LEST.ll(k.x, k.y); else { LAIUS = k.la; PIKKUS = k.lo; } LOOJANG = Math.floor(SAMMUD.find(h => paike(h)[1] < -.8)); TOUS = Math.ceil(SAMMUD.findLast(h => paike(h)[1] < -.8)); kuuOosel = kuuAjad(); }
const nahtavad = () => P.pl.filter(([n, , k]) => k > (n === 'Merkuur' ? 5 : 3) && P.paike < (n === 'Veenus' || n === 'Jupiter' ? -5 : -8)).map(p => p[0]);
function naita() {
  arvuta(); const f = P.kuu[2].faas, kuju = f < 9 || f > 351 ? 'new moon' : Math.abs(f - 90) < 7 ? 'first quarter' : Math.abs(f - 180) < 9 ? 'full moon' : Math.abs(f - 270) < 7 ? 'last quarter' : f < 180 ? 'waxing moon' : 'waning moon', N = nahtavad(), NN = N.map(n => ILME[n][2]), hele_ = P.paike > -5, aeg = kell(ajal(h));
  if (az === undefined) { const p = P.pl.find(q => q[0] === N[0])?.[1] ?? 140; az = p < 180 ? Math.min(150, p + 25) : Math.max(200, p - 25); }
  $('pealkiri').textContent = hele_ ? h < 12 ? `The sky is still too bright at ${aeg}` : `The sky is already too bright at ${aeg}` : N.length > 1 ? `${NN.slice(0, -1).join(', ')} and ${NN.at(-1)} are up at ${aeg}` : N.length ? `${NN[0]} is up at ${aeg}` : `No planets in sight at ${aeg}`; $('alapealkiri').textContent = paris ? `${siin.t}, night of ${OO}.` : `${siin.t}, ${OO}. This is the sky in clear weather.`; if (paris && !hele_ && kinni()) $('pealkiri').textContent = pilv() >= 75 ? `Clouds cover the sky at ${aeg}` : `Fog hides the sky at ${aeg}`;
  const R = P.pl.filter(p => N.includes(p[0])).map(([n, a, k]) => [`${ILME[n][2]}, ${kus(a)}`, rusikat(k)]); if (P.kuu[1] > 0) R.push([`Moon, ${kus(P.kuu[0])}`, rusikat(P.kuu[1])]);
  sisuks(`${valik('i', [[90, 'East'], [180, 'South'], [270, 'West'], [0, 'North']], siht ?? (Math.abs(az % 90) < 1 ? Math.round(az / 90) % 4 * 90 : -1), 'Direction', 1)}${olud()}<h2>Moon</h2>${faktid([['Phase', kuju], ['Lit part', `${Math.round((1 - cs(f)) * 50)}%`], ['Tonight', kuuOosel[1] ? `${kuuOosel[0]} ${kell(kuuOosel[1])}` : kuuOosel[0]]])}${R.length ? `<h2>How high are they? <small>Stretch out your arm and count fists up from the horizon</small></h2>${faktid(R)}` : ''}`);
  L?.nimi(`The night sky, ${siin.t}. ${$('pealkiri').textContent}.`); L?.uuesti();
}
/* ---- Täisekraan: ringivaade failist yhis/ringi.js ---- */
const tais = document.createElement('button'), oluNupp = document.createElement('button'); let kiik = 0, tous = 0;   // kiik: 0 tavaline vaade, 1 täisekraan; tous: vaate kõrgus kraadides
function ringi() {
  const n = (Date.now() - T0) / 36e5, oo = n >= LOOJANG && n <= TOUS; siht = null; hoog = 0;
  Ringi.ava({ az, tous: 20, koht: [PIKKUS, LAIUS], C: L.C, uuesti: L.uuesti, silt: () => `${ILMAD[Math.round(Ringi.az / 45) % 8]}, ${kell(ajal(h))}`, algus: liigub => { if (liigub && oo) { riba.sea(Math.round(n * 4) / 4); setTimeout(() => { if (Ringi.lahti) { h = n; naita(); Ringi.uuenda(); } }, 500); } }, sulgus: () => { az = Ringi.az; tous = Ringi.tous; riba.sea(Math.round(piir(LOOJANG, TOUS, h) * 4) / 4); naita(); $('tais').focus({ preventScroll: true }); } });
}
const LAIK = (() => { const s = document.createElement('canvas'); s.width = s.height = 128; const k = s.getContext('2d'), g = k.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(190,205,255,.5)'); g.addColorStop(1, 'rgba(190,205,255,0)'); k.fillStyle = g; k.fillRect(0, 0, 128, 128); return s; })();
// Linnutee keskjoon galaktika ekvaatori järgi: otsetõus, kääne, laius joonisel
const LINNUTEE = Array.from({ length: 180 }, (_, i) => { const l = i * 2, b = 3 * sn(l * 5), d = Math.asin(sn(27.13) * sn(b) + cs(27.13) * cs(b) * cs(122.93 - l)) / RA; return [mod(192.86 + KRAAD(cs(b) * sn(122.93 - l), cs(27.13) * sn(b) - sn(27.13) * cs(b) * cs(122.93 - l)), 360), d, .7 + .5 * cs(l)]; });
function joonista(t) {
  const m = MOB(), r = vaba(); if (!P.tahed) return taevas(t, ['#060a22', '#141a48', '#3a3568'], false);
  if (siht !== null) { const d = mod(siht - az + 180, 360) - 180; az = mod(az + (rahulik.matches ? d : d * .1), 360); if (Math.abs(d) < .05) { az = siht; siht = null; } L.uuesti(); } else if (hoog) { az = mod(az - hoog, 360); hoog *= .94; if (Math.abs(hoog) < .01) hoog = 0; L.uuesti(); }
  const lahti = +Ringi.lahti, aeglane = rahulik.matches ? 1 : .14; if (Math.abs(lahti - kiik) > .002) { kiik += (lahti - kiik) * aeglane; L.uuesti(); } else kiik = lahti; if (Ringi.lahti) { az = Ringi.az; tous += (Ringi.tous - tous) * aeglane; if (Math.abs(Ringi.tous - tous) > .02) L.uuesti(); else tous = Ringi.tous; } else if (tous) { tous = Math.abs(tous) < .1 ? 0 : tous * (1 - aeglane); L.uuesti(); } const B = Ringi.kaib ? Ringi.kaamera() : Ringi.vaade(az, tous);
  const u = piir(0, 1, (P.paike + 15) / 15), d = piir(0, 1, (P.paike + 1) / 8), y0 = r.y + r.h * (m ? .93 : .92), cx = r.x + r.w / 2 + (W / 2 - r.x - r.w / 2) * kiik, cy = y0 + (H / 2 - y0) * kiik, s0 = (y0 - r.y) / (m ? 1.25 : 1.42), s = moot = Ringi.moot = s0 + (Math.max(W, H) / (m ? 1.2 : 1.5) - s0) * kiik, R0 = Ringi.raam(W, H, s, cx, cy, B), { alla, hx, hy } = R0, G = c.createLinearGradient(hx - alla[0] * y0, hy - alla[1] * y0, hx, hy), v3 = (a, b, e) => segu(segu(a, b, u), e, d); G.addColorStop(0, v3('#060a22', '#1d3a78', '#5b8fcf')); G.addColorStop(.62, v3('#141a48', '#3f5fa0', '#8db6e2')); G.addColorStop(1, v3('#3a3568', '#e79a72', '#cfe2f2')); c.fillStyle = G; c.fillRect(0, 0, W, H);
  const pildile = R0.P, pime = Math.pow(1 - u, 1.4); KATE = (Ringi.lahti ? [oluNupp] : [tais, oluNupp]).map(q => [q.offsetLeft - 4, q.offsetTop - 4, q.offsetLeft + q.offsetWidth + 4, q.offsetTop + q.offsetHeight + 4]); { const p = paris && P.paike < 8 ? Math.max(pilv() ?? 0, (udu() ?? 9e9) < 1000 ? 100 : 0) / 100 : 0, z = paris ? piirsuurus(valgus) : 9, q = rahulik.matches ? 1 : .08; if (Math.abs(p - katte) > .003 || Math.abs(z - piirM) > .02) { katte += (p - katte) * q; piirM += (z - piirM) * q; L.uuesti(); } } const linn = paris ? piir(0, 1, Math.log10(1 + valgus) / 1.4) * pime : 0, tuhm = 1 - .78 * katte ** 2;
  Ringi.kuma(c, R0, linn);   // linnade valguskuma
  if (pime > .02) {
    c.globalAlpha = pime * (m ? .13 : .15) * tuhm / (paris ? 1 + 3.2 * valgus : 1); for (const [a, k, w] of P.linnutee) { const q = k > -8 && pildile(a, k); if (!q) continue; const R = s * .34 * w; c.drawImage(LAIK, q[0] - R, q[1] - R, 2 * R, 2 * R); }
    c.lineWidth = 1; c.strokeStyle = '#8ea3e6'; c.globalAlpha = pime * .42; c.beginPath(); for (const [, J] of P.kujud) for (const l of J) { let e = null; for (const [a, k] of l) { const q = k > -3 && pildile(a, k); if (q && e) { c.moveTo(...e); c.lineTo(...q); } e = q; } } c.stroke();
    P.tahed.forEach(([a, k], i) => { const q = k > -1 && pildile(a, k); if (!q || q[0] < -4 || q[0] > W + 4 || q[1] < -4) return; const M = D.read[i][2] / 10, naha = tuhm * piir(0, 1, (piirM - M - .2 / Math.max(.05, sn(k))) / .8); if (naha <= 0) return; const R = Math.max(m ? .6 : .85, (5.5 - M) * (m ? .45 : .6)) * (1 + .5 * kiik * +m); if (M < 1.3) { c.globalAlpha = pime * .5 * naha; c.drawImage(LAIK, q[0] - R * 4, q[1] - R * 4, R * 8, R * 8); } c.globalAlpha = pime * naha * piir(.45, 1, (6.4 - M) / 3.2) * (M < 2.6 ? .86 + .14 * Math.sin(t / 300 + i * 7) : 1); c.fillStyle = TAHEVARV[D.read[i][3]]; c.beginPath(); c.arc(q[0], q[1], R, 0, 7); c.fill(); }); c.globalAlpha = 1;
  }
  // Pilved: pehmed laigud taevavõlvil, mida rohkem pilvi, seda rohkem laike. Tähtede nimed jäävad näha, et teaksid, kus need pilvede taga on
  Ringi.pilved(c, R0, katte, segu(segu('#3d456e', '#8d7c86', .7 * linn), '#dfe7f2', d), rahulik.matches ? 0 : t / 9000);
  // Kuu: valge pool on Päikese poole
  if (P.kuu[1] > -2) { const q = pildile(P.kuu[0], P.kuu[1]); if (q) {
    const R = m ? 13 : 21;
    hele(q[0], q[1], R * 3.6, '#dfe6ff', .34 * (1 - d * .6)); Ringi.kuu(c, R0, q, P.kuu, P.suund, (1 - cs(P.kuu[2].faas)) / 2, R, segu('#2a3263', '#7fa6d8', d));
    mahub(q[0], q[1] + R, R * 2 + 8, R * 2); const o = { k: m ? 14 : 17, p: 800 }; if (!pisisilt('Moon', q[0] + (m ? 28 : 44), q[1] + 5, o)) pisisilt('Moon', q[0], q[1] - R - 8, o); } }
  if (pime > .12) for (const [n, a, k] of P.pl) { const q = k > 0 && pildile(a, k); if (!q) continue; const [v, R0, nimi] = ILME[n], R = R0 * (m ? .85 : 1.15), o = { k: m ? 14 : 18, p: 800, v: '#ffd9b8' }; hele(q[0], q[1], R * 4.5, v, .55); c.fillStyle = v; c.beginPath(); c.arc(q[0], q[1], R, 0, 7); c.fill(); if (n === 'Saturn') { c.strokeStyle = v; c.lineWidth = 1.4; c.beginPath(); c.ellipse(q[0], q[1], R * 2, R * .6, -.35, 0, 7); c.stroke(); } pisisilt(nimi, q[0], q[1] - R - 9, o) || pisisilt(nimi, q[0], q[1] + R + (m ? 17 : 22), o) || pisisilt(nimi, q[0] + (m ? 38 : 50), q[1] + 5, o); }
  if (pime > .3) { const yla = Ringi.lahti ? 8 : r.y;
    for (const T of D.nimed) { const n = T[KEEL], [a, k] = P.tahed[T[2]], q = k > 4 && pildile(a, k); if (!q || q[1] <= yla) continue; const z = pildile(a, 0), maast = z ? Math.hypot(q[0] - z[0], q[1] - z[1]) : 999, puu = m ? 28 : 46; if (maast > puu) pisisilt(n, q[0], q[1] + (maast < puu + 22 ? m ? -9 : -12 : m ? 16 : 20), { k: m ? 12 : 14, p: 600, v: '#e6ecff', l: 3 }); }   // puude taha jäävat nime ei kirjuta
    for (const [n, J] of P.kujud) { let x = 0, y = 0, k = 0; for (const l of J) for (const [a, b] of l) { const q = b > 2 && pildile(a, b); if (!q) { k = -1e9; break; } x += q[0]; y += q[1]; k++; } if (k < 1 || y / k < yla + 10) continue; const o = { k: m ? 12 : 14, p: 500, v: '#9fb0ee', l: 3 }; pisisilt(n, x / k, y / k, o) || pisisilt(n, x / k, y / k + 26, o) || pisisilt(n, x / k, y / k - 26, o); }
  }
  // Mets silmapiiril
  Ringi.mets(c, R0, segu('#050818', '#22324f', d), az);
  ILMAD.forEach((n, i) => { const q = pildile(i * 45, 0), k = m ? 13 : 16, w = laius(n, k, 800) / 2; if (!q) return; const o = m ? 15 : 26, x = q[0] + alla[0] * o, y = q[1] + alla[1] * o; if (x - w > vasakult() + 4 && x + w < W - 4) silt(n, x, y + (1 - alla[1]) * 5, { k, p: i % 2 ? 600 : 800, v: i % 2 ? '#a9b6e4' : '#ffcfae', s: '#050818' }); });
}
(async () => {
  $('info').innerHTML = '<p class="ootab">Loading …</p>'; try { D = await andmed('tahed'); } catch (e) { return viga($('info'), e); }
  // Öösel alustame praegusest kellaajast, päeval kella üheksast õhtul või suvel esimesest tunnist, mil on piisavalt pime
  const nyyd = Math.round((Date.now() - T0) / 9e5) / 4, algus = () => { h = nyyd >= LOOJANG && nyyd <= TOUS && paike(nyyd)[1] < -8 ? nyyd : SAMMUD.find(x => x >= 9 && x >= LOOJANG && paike(x)[1] < -8) ?? SAMMUD.reduce((a, b) => paike(b)[1] < paike(a)[1] ? b : a); }; const link = lingiKoht(); if (link) onKoht(link); kohaks(link || TARTU); algus(); L = lava(joonista, { suum: false }); L.C.style.touchAction = 'none'; L.C.style.cursor = 'grab';
  Object.assign(tais, { type: 'button', className: 'tervik', id: 'tais', innerHTML: `${Ringi.LAIENDA}Full screen` }); tais.onclick = ringi; Object.assign(oluNupp, { type: 'button', className: 'tervik olunupp', id: 'olunupp', innerHTML: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 18.500a4.200 4.200 0 0 1-.4-8.400 5.600 5.600 0 0 1 10.900 1.200A3.700 3.700 0 0 1 17 18.500z"/></svg>Clouds and city light<s></s>' }); oluNupp.setAttribute('role', 'switch'); oluNupp.setAttribute('aria-checked', paris); oluNupp.onclick = () => { paris = !paris; oluNupp.setAttribute('aria-checked', paris); try { localStorage.setItem(OLUD, +paris); } catch { /* brauser ei luba meelde jätta */ } if (paris && !ILMA) laeOlud(); naita(); }; L.C.after(tais, oluNupp); const sea = () => { const r = vaba(); tais.style.top = `${r.y}px`; oluNupp.style.top = `${r.y + 54}px`; }; sea(); addEventListener('resize', sea);
  let x0 = null, viimane = 0; L.C.addEventListener('pointerdown', e => { if (!e.isPrimary || Ringi.lahti) return; x0 = e.clientX; hoog = 0; siht = null; L.C.setPointerCapture(e.pointerId); L.C.style.cursor = 'grabbing'; });
  L.C.addEventListener('pointermove', e => { if (x0 === null || !e.isPrimary) return; const v = (e.clientX - x0) / moot / RA * .9; az = mod(az - v, 360); hoog = v; viimane = e.timeStamp; x0 = e.clientX; L.uuesti(); });
  for (const n of ['pointerup', 'pointercancel']) L.C.addEventListener(n, e => { if (x0 === null) return; x0 = null; L.C.style.cursor = 'grab'; if (rahulik.matches || e.timeStamp - viimane > 60) hoog = 0; naita(); });
  const tekst = v => `${kell(ajal(v))}`, liugur = () => { const vahe = TOUS - LOOJANG > 13 ? 6 : TOUS - LOOJANG > 8 ? 3 : 2; riba?.peata(); h = piir(LOOJANG, TOUS, h); riba = ajariba({ min: LOOJANG, max: TOUS, samm: .25, v: h, nimi: 'Time', tekst, margid: Array.from({ length: 36 }, (_, i) => i).filter(i => i > LOOJANG && i < TOUS && i % vahe === 0).map(i => [i, kell(ajal(i))]), mangi: 1.6, muutus: v => { h = v; naita(); } }); naita(); }; liugur();
  $('info').onclick = e => { const b = e.target.closest('[data-i]'); if (b) { siht = +b.dataset.i; hoog = 0; naita(); } };
  const vali = k => { onKoht(k); ajalukku(kohaAadress(k)); kohaks(k); laeOlud(); liugur(); }, siit = (lon, lat) => kaardilt(lon, lat, k => { kirjuta(k.t); vali(k); });
  const kirjuta = otsing($('otsi'), $('vasted'), aadressid, vali, () => { onKoht(null); ajalukku(location.pathname); kohaks(TARTU); laeOlud(); liugur(); }); if (link) { kirjuta(link.t); laeOlud(); naita(); } else { meenuta(k => { kirjuta(k.t); vali(k); }); if (siin === TARTU) laeOlud(); } alusta(siit, Promise.resolve());
})();
