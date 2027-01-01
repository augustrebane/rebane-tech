// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Võrdlus: kaks valda, maakonda, riiki, erakonda, saadikut või kandidaati kõrvuti. Pildil on mõlemad ühes mõõdus, paneelil samad arvud vasakul ja paremal.
// Uusi andmeid leht ei kogu: arvud on failidest rahvastik, vallaraha, osalus, riigid, erakonnad, riigikogu ja kandidaadinimed.json, kujud failidest rahvastik/piirid.json, yhis/maakonnad.json ja kujud.json (riigid, tooriistad/avaandmed/riigikujud.py).
// Neutraalne: võitjat, punkte ega paremusjärjekorda ei ole. Erakonna, saadiku ja kandidaadi esimene paar on juhuslik ning seda valikut leht aadressi ei kirjuta.
let liik = 'vald', paar = [0, 1], otsib = -1, kord = 0, L, T, PAIK = [];      // T: praeguse liigi andmed { O: [valikud], … }; otsib: kumba parajasti valitakse; PAIK: kujude vajutuskohad
let paljas = false; window.pildiks = () => { paljas = true; L.uuesti(); };      // avaandmete esilehe plaadi pilt: ainult kujud, ilma kirjadeta
const nait = {}, VALMIS = {}, VARV = ['#ff9a5c', '#8fb4ff'], suur = t => t[0].toUpperCase() + t.slice(1), summa = V => V.reduce((a, b) => a + b, 0);
const pr = v => `${kymnendik(v)}%`, eur = v => `€${nf(v)}`, muutus = v => `${v > 0 ? '+' : v < 0 ? '−' : ''}${kymnendik(Math.abs(v))}%`, raha = v => v >= 1e6 ? `€${kymnendik(v / 1e6)}m` : v >= 1e4 ? `€${nf(v / 1e3)}k` : `€${nf(v)}`;
const kus = n => n;

/* ---- Read: [nimi, selgitus, arv vasakul, arv paremal, kuidas arvu kirjutada, kummal arvul on tärn] ---- */
/** Kaks riba kasvavad keskelt välja, pikem on suurem arv. Kui arvu ei ole, siis on kriips. */
function ribad(R) {
  return `<ul class="vorread">${R.map(([n, s, a, b, f = nf, tarn = []]) => { const mx = Math.max(Math.abs(a ?? 0), Math.abs(b ?? 0)) || 1, r = v => `${Math.abs(v ?? 0) / mx * 100}%`, t = v => v == null ? '–' : f(v); return `<li><p>${n}${s ? ` <small>${s}</small>` : ''}</p><b>${t(a)}${tarn[0] ? '*' : ''}</b><b>${t(b)}${tarn[1] ? '*' : ''}</b><i style="--a:${r(a)};--b:${r(b)}"${a < 0 || b < 0 ? ` class="${a < 0 ? 'av' : ''}${b < 0 ? ' bv' : ''}"` : ''}></i></li>`; }).join('')}</ul>`;
}
/** Pealkiri ja read; read, kus kummalgi arvu ei ole, jäävad välja. */
const plokk = (h, R) => { const Q = R.filter(q => q[2] != null || q[3] != null); return Q.length ? `<h2>${h}</h2>${ribad(Q)}` : ''; };
/** Sama rida ilma ribata: nimed ja sõnad. */
const sonad = R => `<ul class="vorread">${R.map(([n, a, b]) => `<li class="sona"><p>${n}</p><b>${a}</b><b>${b}</b></li>`).join('')}</ul>`;
/** Mitu korda või protsenti on elanikke rohkem. */
function elanikest(a, b) {
  const [x, y] = a.in >= b.in ? [a, b] : [b, a], q = x.in / y.in; if (q < 1.03) return `${suur(a.kus)} and ${b.kus} have about the same number of people`;
  return `${suur(x.kus)} has ${q < 1.95 ? `${Math.round(q * 100 - 100)}% more people than` : `${q >= 20 ? nf(Math.round(q)) : k1(q)} times as many people as`} ${y.kus}`;
}

/* ---- Kujud ---- */
/** Failides on kujundi esimene punkt ja edasi vahed 100 m ühikutes, y kasvab põhja poole. Annab { R, w, h, tee, pind } nii, et kuju algab nullist. */
function kujuks(Q) {
  let R = Q.map(q => { let x = 0, y = 0; const r = []; for (let i = 0; i < q.length; i += 2) r.push([x += q[i], -(y += q[i + 1])]); return r; });
  const raam = r => [Math.min(...r.map(p => p[0])), Math.min(...r.map(p => p[1])), Math.max(...r.map(p => p[0])), Math.max(...r.map(p => p[1]))];
  const [x, y, X, Y] = raam(R.flat()), tee = new Path2D(); R = R.map(r => r.map(p => [p[0] - x, p[1] - y])); for (const r of R) { r.forEach((p, i) => i ? tee.lineTo(...p) : tee.moveTo(...p)); tee.closePath(); }
  return { R, w: X - x, h: Y - y, tee, pind: Math.abs(summa(R.map(r => r.reduce((s, p, i) => { const q = r[(i + 1) % r.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0)))) / 2 };
}
const sees = (R, x, y) => { let s = false; for (const q of R) for (let i = 0, j = q.length - 1; i < q.length; j = i++) if (q[i][1] > y !== q[j][1] > y && x < (q[j][0] - q[i][0]) * (y - q[i][1]) / (q[j][1] - q[i][1]) + q[i][0]) s = !s; return s; };
/** `n` täppi kuju sees ühtlaselt laiali. */
function tapid(k, n) { if (k.n === n) return k.P; const P = []; for (let i = 1; P.length < n && i < 4e5; i++) { const x = (i * .7548776662) % 1 * k.w, y = (i * .5698402910) % 1 * k.h; if (sees(k.R, x, y)) P.push([x, y]); } k.n = n; return k.P = P; }
/** Kaks kuju samas mõõtkavas kõrvuti, iga täpp on kindel arv inimesi. */
function kujudepilt([a, b], M) {
  const m = MOB(), vahe = m ? 18 : 60, vahim = Math.min(M.w * .3, m ? 104 : 190), K = [a.kuju(), b.kuju()], ruum = s => summa(K.map(k => Math.max(k.w * s, vahim))) + vahe;
  let s = M.h / Math.max(K[0].h, K[1].h); while (ruum(s) > M.w) s *= .985; s = Math.exp(liigu('s', Math.log(s)));
  const lai = K.map(k => Math.max(k.w * s, vahim)), x0 = M.x + (M.w - summa(lai) - vahe) / 2, X = [x0 + lai[0] / 2, x0 + lai[0] + vahe + lai[1] / 2].map((x, i) => liigu('x' + i, x)), yks = [1, 10, 50, 100, 500, 1000, 5000, 1e4, 5e4, 1e5].find(u => Math.max(a.in, b.in) / u <= 1000), N = [a, b].map(q => q.in / yks), y = M.y + M.h / 2, tihe = Math.min(...K.map((k, i) => k.pind * s * s / Math.max(1, N[i]))), r = piir(m ? .9 : 1.2, m ? 3.2 : 5.5, Math.sqrt(tihe) * .27);
  K.forEach((k, i) => {
    const w = k.w * s, h = k.h * s, u = liigu('u' + i, 1), v = VARV[i]; c.save(); c.globalAlpha = u; hele(X[i], y, Math.max(w, h, 30) * .75, v, .2 * u); c.globalAlpha = u; c.translate(X[i] - w / 2, y - h / 2); c.save(); c.scale(s, s); c.fillStyle = i ? '#26397c' : '#4b2f58'; c.fill(k.tee); c.lineWidth = (m ? 1.1 : 1.7) / s; c.lineJoin = 'round'; c.strokeStyle = v; c.stroke(k.tee); c.restore();
    const P = tapid(k, Math.max(1, Math.round(N[i]))), z = N[i] < 1 ? Math.max(.45, Math.sqrt(N[i])) : 1; c.fillStyle = i ? '#dfe8ff' : '#ffe6cd'; c.beginPath(); for (const [px, py] of P) { c.moveTo(px * s + r * z, py * s); c.arc(px * s, py * s, r * z, 0, 7); } c.fill(); c.restore();
    if (Math.max(w, h) < 16) { c.globalAlpha = .8 * u; c.strokeStyle = v; c.lineWidth = m ? 1.4 : 2; c.beginPath(); c.arc(X[i], y, 14, 0, 7); c.stroke(); c.globalAlpha = 1; }      // tilluke saar jääks muidu suure kõrval märkamata
  });
  PAIK = X.map((x, i) => [x, lai[i]]); return { X, seletus: `1 dot is ${yks === 1 ? '1 person' : `${nf(yks)} people`}, both are drawn to the same scale` };
}
/** Kaks täheparve: üks täht on kindel arv liikmeid. */
function parvepilt([a, b], M) {
  const m = MOB(), X = [M.x + M.w * .26, M.x + M.w * .74], N = [a.in / 100, b.in / 100], R = Math.min(M.w * .23, M.h / 2), d = Math.exp(liigu('s', Math.log(Math.min(m ? 26 : 54, R / (.53 * Math.sqrt(Math.max(...N, 1)) + .4)))));
  X.forEach((x, i) => { const u = liigu('u' + i, 1), K = Math.ceil(N[i]), y = M.y + M.h / 2; hele(x, y, Math.max(20, d * .53 * Math.sqrt(K) * 1.9), VARV[i], .34 * u); for (let j = 0; j < K; j++) { const n = j * 2.39996, k = d * .53 * Math.sqrt(j + .35); c.globalAlpha = u * (.8 + .2 * ((j * 7) % 5) / 4); ketas(x + Math.cos(n) * k, y + Math.sin(n) * k, d * (.32 + .08 * ((j * 13) % 7) / 6) * Math.min(1, Math.sqrt(N[i] - j)), i ? ['#dfe8ff', '#a9c4ff', '#c6d8ff'][j % 3] : ['#ffe6cd', '#ffc08a', '#ffd3ab'][j % 3]); } c.globalAlpha = 1; });
  PAIK = X.map(x => [x, M.w * .48]); return { X, seletus: '1 star is 100 members' };
}
/** Kahe saadiku hääled samadel hääletustel; erinevad hääled on heledad. */
function haaltepilt([a, b], M) {
  const m = MOB(), n = HA.R.length, w = M.w * (m ? .47 : .42), X = [M.x + M.w * .25, M.x + M.w * .75]; let s = 0, V = 1; for (let v = 4; v <= n; v++) { const k = Math.min(w / v, M.h / Math.ceil(n / v), m ? 20 : 30); if (k > s) { s = k; V = v; } }
  const y0 = M.y + (M.h - Math.ceil(n / V) * s) / 2; X.forEach((x, i) => { const u = liigu('u' + i, 1), q = [a, b][i].s, t = [b, a][i].s; for (let j = 0; j < n; j++) { const z = haal(q, j), e = haal(t, j), px = x - V * s / 2 + j % V * s, py = y0 + Math.floor(j / V) * s; if (z < 0) { c.globalAlpha = u; ketas(px + s / 2, py + s / 2, s * .1, 'rgba(195,205,234,.45)'); continue; } c.globalAlpha = u * (z < 3 && e >= 0 && e < 3 && z !== e ? 1 : .36); kast(px + s * .08, py + s * .08, s * .84, s * .84, s * .24, z === 4 ? '#39437f' : HAALEVARV[z]); } c.globalAlpha = 1; });
  PAIK = X.map(x => [x, M.w * .48]); return { X, seletus: '1 square is 1 vote; bright squares are votes that differ' };
}
/** Kaks hääletussedelit kandidaadi numbriga. */
function sedelid(N, M) {
  const m = MOB(), X = [M.x + M.w * .26, M.x + M.w * .74], h = Math.min(M.h * .92, M.w * .36 * 1.3), w = h / 1.3; X.forEach((x, i) => { const u = liigu('u' + i, 1); c.save(); c.globalAlpha = u; c.translate(x, M.y + M.h / 2); c.rotate(i ? .045 : -.045); kast(-w / 2 + 3, -h / 2 + 6, w, h, 8, 'rgba(4,6,24,.45)'); kast(-w / 2, -h / 2, w, h, 8, '#f6f3ea'); kast(-w / 2, -h / 2, w, h * .055, [8, 8, 0, 0], VARV[i]); kiri('Candidate number', 0, -h * .2, Math.min(m ? 12 : 18, w * .105), '#46507a', 650); c.strokeStyle = '#1c2450'; c.lineWidth = m ? 1.5 : 2.5; c.beginPath(); c.roundRect(-w * .34, -h * .1, w * .68, h * .3, 5); c.stroke(); kiri(N[i], 0, h * .13, Math.min(h * .2, w * .26), '#1c2450', 800); c.restore(); }); PAIK = X.map(x => [x, M.w * .48]); return { X, seletus: '' };
}

/* ---- Mida saab võrrelda ---- */
const REAL = (t, a, b) => [a.t[t], b.t[t]];
/** Vallad ja maakonnad: samad Statistikaameti arvud, valla kohta on neid rohkem. */
const koharead = (a, b, D, vald) => { const A = D.aeg, v = (n, s, t, f) => [n, s, ...REAL(t, a, b), f]; return `${plokk('People', [['Population', `start of ${A.rahvas}`, a.in, b.in], v('People per square kilometre', '', 'tihedus', q => q < 10 ? k1(q) : nf(q)), v('Change in population', `${A.algus}–${A.rahvas}`, 'muutus', muutus), v('Under 15', 'share of the population', 'lapsed', pr), v('Aged 65 and over', 'share of the population', 'eakad', pr), v('Live alone', 'share of adults, 2021', 'yksi', pr)])}
  ${plokk('Work and money', [v('Monthly income from work', `per recipient, before tax, ${A.tulu}`, 'tulu', eur), v('Unemployment', 'registered unemployed, share of people aged 15–64, last 12 months', 'tootus', pr), v('Graduates', 'share of people aged 25–64, 2021', 'haridus', pr), ...(vald ? [v('Municipal spending', `per resident, ${D.rahaaasta}`, 'kulud', eur)] : [])])}
  ${plokk('Home and life', [...(vald ? [v('Flat price', 'per square metre, last 12 months', 'hind', eur)] : []), v('Live in a detached house', 'share of the population, 2021', 'eramu', pr), v('Voted', `share of eligible voters, local elections ${D.valimised}`, 'osalus', pr), ['Area', 'without Lake Peipus and Lake Võrtsjärv', a.km, b.km, q => `${q < 100 ? k1(q) : nf(q)} km²`]])}`; };
let KOHAD; const laeKohad = () => KOHAD ??= kohad().catch(e => { KOHAD = null; throw e; }); async function kohad() {      // ebaõnnestunud laadimist meelde ei jäta, muidu ei aitaks uuesti vajutamine
  let [D, P, R, O] = await Promise.all([andmed('rahvastik'), hangi('../rahvastik/piirid.json'), andmed('vallaraha'), andmed('osalus'), laeMaakonnad()]); if (!D.maak) D = await hangi('../andmed/rahvastik.json');      // värskes failis ei pruugi maakondi veel olla
  const kulud = Object.fromEntries(R.read.map(q => [q[0], q[1]])), kaimas = Object.fromEntries(O.read.map(q => [q[0], q])), osa = N => { const S = N.map(n => kaimas[n]).filter(Boolean); return S.length ? summa(S.map(q => q[1])) / summa(S.map(q => q[2])) * 100 : null; }, meelde = f => { let k; return () => k ??= f(); }, teemad = f => Object.fromEntries(Object.keys(D.t).map(t => [t, f(D.t[t])]));
  Object.assign(D, { rahaaasta: R.kuni.slice(0, 4), valimised: O.kuni.slice(0, 4) });
  const eesti = { id: 'EE', kokku: true, n: 'All of Estonia', kus: 'Estonia', in: summa(D.in), km: summa(D.km), t: { ...teemad(t => t.e), kulud: kulud['Kogu Eesti'], osalus: osa(D.ov), hind: null }, kuju: meelde(() => kujuks(MKD.k.flat())) };
  return { D, P, vald: [eesti, ...D.ov.map((n, i) => ({ id: n, n, kus: kus(n), lisa: MAAKOND[MKD.mk[D.mk[i]]], in: D.in[i], km: D.km[i], t: { ...teemad(t => t.v[i]), kulud: kulud[n], osalus: osa([n]) }, kuju: meelde(() => kujuks(P.k[n])) })).sort((a, b) => a.n.localeCompare(b.n, 'et'))], mk: [eesti, ...MKD.mk.map((k, i) => ({ id: k, n: MAAKOND[k], kus: kus(MAAKOND[k]), in: D.maak.in[i], km: D.maak.km[i], t: { ...teemad(t => t.k[i]), osalus: osa(D.ov.filter((_, j) => D.mk[j] === i)) }, kuju: meelde(() => kujuks(MKD.k[i])) })).sort((a, b) => a.n.localeCompare(b.n, 'et'))] };
}
const kohapaar = ([a, b]) => [elanikest(a, b), 'Tap a name to choose another place.'], inimesi = q => `${nf(q.in)} people`;
// Riigid, mille pindalas on ka kauged alad; pildil neid alasid ei ole
const KAUGED = { FR: 'including overseas territories', ES: 'including the Canary Islands', PT: 'including the Azores and Madeira', NO: 'including Svalbard' };
const LIIGID = {
  vald: { nupp: 'Municipalities', vali: ['Choose the first municipality', 'Choose the second municipality'], otsi: 'Name of the municipality', aadressis: true, async lae() { const K = await laeKohad(); return { O: K.vald, read: (a, b) => koharead(a, b, K.D, true) }; }, tekst: kohapaar, pilt: kujudepilt, arv: inimesi,
    /** Oma kodu vald, kui aadress on teada, muidu Tallinn; teine on Tartu. */
    async algus(O) { const k = valitudKoht(), { P } = await laeKohad(), x = k && (k.x - 36e4) / 100, y = k && (k.y - 637e4) / 100, n = k && O.findIndex(q => P.k[q.id] && sees(P.k[q.id].map(r => { let a = 0, b = 0; const S = []; for (let i = 0; i < r.length; i += 2) S.push([a += r[i], b += r[i + 1]]); return S; }), x, y)), tln = O.findIndex(q => q.id === 'Tallinn'), trt = O.findIndex(q => q.id === 'Tartu linn'), oma = n > 0 ? n : tln; return [oma, oma === trt ? tln : trt]; } },
  mk: { nupp: 'Counties', vali: ['Choose the first county', 'Choose the second county'], otsi: 'Name of the county', aadressis: true, async lae() { const K = await laeKohad(); return { O: K.mk, read: (a, b) => koharead(a, b, K.D) }; }, tekst: ([a, b]) => [elanikest(a, b), 'Tap a name to choose another county.'], pilt: kujudepilt, arv: inimesi, algus: O => ['Saare', 'Hiiu'].map(k => O.findIndex(q => q.id === k)) },
  riik: { nupp: 'Countries', vali: ['Choose the first country', 'Choose the second country'], otsi: 'Name of the country', aadressis: true,
    async lae() {
      const [D, K] = await Promise.all([andmed('riigid'), hangi('kujud.json')]), Y = Object.fromEntries(D.mis), nr = Object.fromEntries(D.mis.map(([n], i) => [n, i])), kujud = {};
      const O = D.read.map(([k, V]) => ({ id: k, n: RIIGID[k], kus: RIIGID[k], in: V[nr.rahvas], km: V[nr.pind], t: Object.fromEntries(D.mis.map(([n], i) => [n, V[i]])), kuju: () => kujud[k] ??= kujuks(K[k]) })).sort((a, b) => a.n.localeCompare(b.n, document.documentElement.lang));
      return { O, read(a, b) { const tarnid = t => [a, b].map(q => !!D.margid?.[t]?.[q.id]), v = (n, s, t, f) => [n, s ? `${s}, ${Y[t]}` : Y[t], ...REAL(t, a, b), f, tarnid(t)], alad = [a, b].filter(q => KAUGED[q.id]).map(q => `. ${q.n}: ${KAUGED[q.id]}`).join(''); return `${plokk('People', [['Population', `start of ${Y.rahvas}`, a.in, b.in, nf, tarnid('rahvas')], ['People per square kilometre', alad.slice(2), a.in / a.km, b.in / b.km, q => q < 10 ? k1(q) : nf(q)], v('How long people live', 'life expectancy', 'eluiga', q => `${kymnendik(q)} years`), v('Vanuse mediaan', 'half are younger than this', 'vanus', q => `${kymnendik(q)} years`), v('Children per woman', '', 'lapsi', q => nf(q, 2))])}
        ${plokk('Work and money', [v('Monthly pay', 'after tax', a.t.palk == null || b.t.palk == null ? 'palkvana' : 'palk', eur), v('Cost of living', 'European Union average is 100', 'hinnad', nf), v('Unemployment', 'share of the labour force', 'tootus', pr), v('Tertiary education', 'share of people aged 25–64', 'haridus', pr)])}
        ${plokk('Home and life', [v('Live in a home they own', 'share of the population; the rest rent', 'kodu', pr), v('Cars per 1,000 people', '', 'autod', nf), v('Renewable energy', 'share of all energy used', 'taastuv', pr), ['Area', `including lakes${alad}`, a.km, b.km, q => `${nf(q)} km²`]])}${D.mis.some(([t]) => tarnid(t).some(Boolean)) ? '<p class="mut">Asterisk: Eurostat marks this figure as provisional, estimated or based on a different definition.</p>' : ''}`; } };
    }, tekst: ([a, b]) => [elanikest(a, b), 'Tap a name to choose another country.'], pilt: kujudepilt, arv: inimesi, algus: O => ['EE', 'FI'].map(k => O.findIndex(q => q.id === k)) },
  erakond: { nupp: 'Parties', vali: ['Choose the first party', 'Choose the second party'], otsi: 'Name of the party',
    async lae() {
      const D = await andmed('erakonnad'), y = D.kuni.slice(0, 4), h = D.haaled?.[1], O = D.read.map(q => ({ id: q.k.toLowerCase(), n: q.n, in: q.l[0], q })), rahal = D.read.find(q => q.raha)?.raha[0];
      return { O, read({ q: a }, { q: b }) { const v = (n, s, f, k) => [n, s, f(a), f(b), k]; return `${plokk(`Members <small>As of ${kp(D.kuni)}</small>`, [v('Members', '', q => q.l[0]), v('Average age', '', q => q.l[1], q => `${kymnendik(q)} years`), v('New members', `in ${y}`, q => q.l[2])])}
        ${plokk('Parliament', [v('Seats in the parliamentary group', 'now', q => q.f || null), v('Votes', '2023 election', q => q.rk?.[0]), v('Seats', '2023 election', q => q.rk?.[2]), ...(D.read.some(q => q.kand) ? [v('Candidates', '2027 election', q => q.kand)] : []), ...(h ? [v(`Votes${Otse.mark('haaled')}`, D.haaled[0][2] && D.haaled[0][0] >= D.haaled[0][1] ? '2027 election' : `2027, ${nf(D.haaled[0][0])} of ${nf(D.haaled[0][1])} polling stations counted`, q => h[q.k]?.[0])] : [])])}
        ${plokk('Other elections', [v('Votes', 'local elections, 2025', q => q.kov?.[0]), v('Seats on councils', '2025', q => q.kov?.[2]), v('Votes', 'European Parliament, 2024', q => q.ep?.[0])])}
        ${plokk('Money', [v('Total income', `${rahal}, including loans`, q => q.raha?.[1], raha), v('State funding', rahal, q => q.raha?.[2], raha), v('Donations', rahal, q => q.raha?.[3], raha)])}<p class="mut">A dash means that the party has no such figure: it has no parliamentary group or did not run its own list in that election. Votes in local elections are from the party’s own lists only, without electoral alliances.${[a, b].filter(q => q.s === 'L').map(q => ` ${q.n} is being wound up.`).join('')}</p>`; } };
    }, tekst: () => ['Two parties side by side', 'The same figures for both. Tap a name to choose another party.'], pilt: parvepilt, arv: q => `${nf(q.in)} members` },
  saadik: { nupp: 'MPs', vali: ['Choose the first MP', 'Choose the second MP'], otsi: 'MP’s name',
    async lae() {
      await laeHaaled(); const { R, S } = HA, y = HA.D.kuni.slice(0, 4), n = R.length - 1, O = S.filter(s => haal(s, n) >= 0).map(s => ({ id: s.n, n: s.n, s, lisa: suur(liikmeKohta(fraktsioon(viimati(s)))) })), MARK = z => `<em class="haalemark" style="--c:${HAALEVARV[z]}"></em>`;
      return { O, y, read({ s: a, lisa: fa }, { s: b, lisa: fb }) {
        const I = [omad(a), omad(b)], A = [a, b].map((s, i) => { const Z = [0, 0, 0, 0, 0]; I[i].forEach(j => Z[haal(s, j)]++); return Z; }), E = [sama(a), sama(b)].map(([p, q]) => q ? p / q * 100 : null), v = (t, k) => [`${MARK(k)}${t}`, '', A[0][k], A[1][k]];
        return `${sonad([['Parliamentary group now', esc(fa), esc(fb)]])}<h2>Final votes <small>In ${y}, number of times</small></h2>${ribad([['Votes held', 'while they were an MP', I[0].length, I[1].length], v('For', 0), v('Against', 1), v('Abstained', 2), v('Present but did not vote', 3), v('Absent', 4)])}<p class="mut">Not voting can be a deliberate choice. The data do not say why someone was absent: it may be illness or an official trip. Final votes are only part of an MP’s work.</p>
          <h2>With their own group <small>Our calculation</small></h2>${ribad([['Voted like the group majority', 'of votes cast while in a group', E[0], E[1], q => `${nf(Math.round(q))}%`]])}${[a, b].some(s => s.fr.some(([, f]) => fraktsioon(f).muud)) ? '<p class="mut">We do not compare the time when an MP was non-affiliated.</p>' : ''}<div class="lingid"><a href="${saadikuLink(a)}">${esc(a.n)}: all votes</a><a href="${saadikuLink(b)}">${esc(b.n)}: all votes</a></div>`; } };
    }, tekst([{ s: a }, { s: b }]) { const K = HA.R.map((_, i) => [haal(a, i), haal(b, i)]).filter(([x, z]) => x >= 0 && z >= 0 && x < 3 && z < 3), n = K.filter(([x, z]) => x === z).length; return K.length ? [`Same vote ${n} times out of ${K.length}`, `This is how often they voted the same way in ${T.y} when both cast a vote. Our calculation.${K.length < 10 ? ' There are few such votes.' : ''}`] : ['No votes in common', `In ${T.y} there was no final vote in which both cast a vote.`]; }, pilt: haaltepilt, arv: q => q.lisa },
  kandidaat: { nupp: 'Candidates', vali: ['Choose the first candidate', 'Choose the second candidate'], otsi: 'Candidate’s name or number',
    async lae() {
      const K = await andmed('kandidaadid'); if (K.aasta !== 2027) return { O: [] }; const N = await andmed('kandidaadinimed'); const er = q => N.erakonnad[q[2]] || 'Independent candidate', mitu = f => N.read.filter(f).length;
      return { O: N.read.map(q => ({ id: String(q[1]), n: q[0], q, lisa: `No. ${q[1]}, ${er(q)}` })), read: ({ q: a }, { q: b }) => { const p = (n, f) => [n, f(a), f(b)]; return `${sonad([p('Number', q => q[1]), p('Party', q => esc(er(q))), p('District', q => `No. ${q[3]}, ${RINGKOND[q[3] - 1]}`)])}${plokk('Their districts', [['Seats in the Riigikogu', 'the number of MPs the district elects', K.kohti[a[3] - 1], K.kohti[b[3] - 1]], ['Candidates in the district', '', mitu(q => q[3] === a[3]), mitu(q => q[3] === b[3])]])}<p class="mut">The data come from the electoral committee’s official list. We do not show a candidate’s age, education or job here.</p>`; } };
    }, tekst: () => ['Two candidates side by side', 'Parliamentary election 2027. Tap a name to choose another candidate.'], pilt: ([a, b], M) => sedelid([a.q[1], b.q[1]], M), arv: q => q.lisa.replace(/^No\. \d+, /, '') },
};

/* ---- Paneel ---- */
const ALLA = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>', TARING = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.500" y="3.500" width="17" height="17" rx="4.500"/><g><circle cx="8.500" cy="8.500" r="1.500"/><circle cx="15.500" cy="8.500" r="1.500"/><circle cx="12" cy="12" r="1.500"/><circle cx="8.500" cy="15.500" r="1.500"/><circle cx="15.500" cy="15.500" r="1.500"/></g></svg>';
const valitud = () => paar.map(i => T.O[i]), liiginupud = () => `<div class="kiibid tihe vorliik" role="group" aria-label="What to compare">${Object.entries(LIIGID).map(([k, q]) => `<button type="button" data-v="${k}" aria-pressed="${k === liik}">${q.nupp}</button>`).join('')}</div>`;
function naita() {
  const Q = LIIGID[liik], info = $('info'); document.body.classList.toggle('valimas', otsib >= 0); document.body.dataset.link = '';
  if (!T.O.length) { $('pealkiri').textContent = 'You can compare candidates from late January'; $('alapealkiri').textContent = 'The official list will be out by then: names, numbers, parties and districts.'; sisuks(`${liiginupud()}<p>The electoral committee will register the candidates for the 2027 parliamentary election by 26 January at the latest. The names will appear here automatically.</p>`); L.nimi('Two blank ballot papers.'); return L.uuesti(); }
  const [a, b] = valitud(); [$('pealkiri').textContent, $('alapealkiri').textContent] = otsib < 0 ? Q.tekst([a, b]) : [Q.vali[otsib], `Already chosen: ${valitud()[1 - otsib].n}.`]; document.body.dataset.link = `#${liik}=${[a, b].map(q => encodeURIComponent(q.id)).join(',')}`;
  if (otsib >= 0) { sisuks(`${tagasiNool('Back')}<form class="vorotsi"><input id="vorotsi" type="search" enterkeyhint="search" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="${Q.otsi}" aria-label="${Q.otsi}"></form><ul class="vorvali" id="vorvali"></ul>`); loend(''); }
  else sisuks(`${liiginupud()}<div class="vorpaar">${[a, b].map((q, i) => `<button type="button" data-p="${i}" aria-label="${Q.vali[i]}, now ${esc(q.n)}${liik === 'kandidaat' ? `, no. ${q.id}` : ''}"><span${liik === 'mk' || liik === 'riik' ? '' : ' lang="et"'}>${esc(q.n).replace(/(\S)(erakond|demokraadid|liberaalid)/, '$1&shy;$2')}${liik === 'kandidaat' ? ` <small>no. ${q.id}</small>` : ''}</span>${ALLA}</button>`).join('<button type="button" class="taring" data-j="1" title="Random pair" aria-label="Random pair">' + TARING + '</button>')}</div>${T.read(a, b)}`);
  for (const e of document.querySelectorAll('.vorpaar span')) { e.classList.add('terve'); for (const k of [1, .92, .84, .78]) { e.style.fontSize = k + 'em'; if (e.scrollWidth <= e.clientWidth) break; } if (e.scrollWidth > e.clientWidth) e.classList.remove('terve'); }      // liitsõna murdub sõnade vahelt; kui ka see ei mahu, läheb kiri pisut väiksemaks
  L.nimi(`${a.n} and ${b.n} side by side. ${Q.tekst([a, b])[0]}.`); L.uuesti(); info.dataset.liik = liik;
}
/** Valikud, mille nime osad algavad kirjutatud sõnadega; kandidaadi leiab ka numbriga. Pikast nimekirjast näitame algust. */
function leia(t) { const Q = lame(t).split(/[ -]/).filter(Boolean), nr = liik === 'kandidaat' && /^\d+$/.test(t.trim()); const A = T.O.map((q, i) => [q, i]), tapne = nr ? A.filter(([q]) => q.id === t.trim()) : []; return tapne.length ? tapne : A.filter(([q]) => nr ? q.id.startsWith(t.trim()) : Q.every(s => lame(q.n).split(/[ -]/).some(n => n.startsWith(s)))); }
function loend(t) {
  const E = liik === 'erakond', A = E ? Lemmikud.ette(leia(t), ([q]) => q.n) : leia(t), n = 120, teine = paar[1 - otsib]; $('vorvali').innerHTML = A.length ? A.slice(0, n).map(([q, i]) => `<li><button type="button" data-i="${i}"${i === teine ? ' disabled' : ''}${i === paar[otsib] ? ' aria-current="true"' : ''}><span>${esc(q.n)}</span><small>${i === teine ? 'already chosen' : esc(q.lisa || (liik === 'erakond' ? LIIGID.erakond.arv(q) : ''))}</small></button></li>`).join('') + (A.length > n ? `<li class="mut">${nf(A.length - n)} more. Type the start of a name.</li>` : '') : '<li class="mut">There is no such name here. Check the spelling.</li>';
  if (E) Lemmikud.tahed($('vorvali').querySelectorAll('[data-i]'), b => T.O[+b.dataset.i].n);
}

/* ---- Valimine ja aadress ---- */
/** Iga uus paar on brauseri ajaloos eraldi samm. Aadressis on ainult valla, maakonna ja riigi paar. */
function kirja(uus = true) { const a = LIIGID[liik].aadressis && T.O.length ? '#' + `${liik}=${valitud().map(q => encodeURIComponent(q.id)).join(',')}` : location.pathname; history[uus ? 'pushState' : 'replaceState']({ vordle: [liik, ...paar, otsib] }, '', a); }
const uusPilt = (a = true, b = true) => { if (a) nait.u0 = rahulik.matches ? 1 : 0; if (b) nait.u1 = rahulik.matches ? 1 : 0; };
/** Vahetab liiki. `P` on paar: järjekorranumbrid või nimed lingist; ühe nimega avaneb kohe teise valik. Pilt ja tekst vahetuvad alles siis, kui andmed on käes. */
async function liigiks(k, P, uus = true) {
  const nr = ++kord, O = {}; document.querySelector('.vorliik')?.toggleAttribute('aria-busy', !VALMIS[k]); let V, uued = [0, 0], yks = -1;
  try { V = VALMIS[k] ??= await LIIGID[k].lae(); O.on = V.O.length; if (O.on) {
    const I = (P || []).map(id => typeof id === 'number' ? id : V.O.findIndex(q => q.id.toLowerCase() === String(id).toLowerCase())).filter(i => i >= 0 && i < O.on);
    if (I.length === 2 && I[0] !== I[1]) uued = I; else if (I.length === 1 && P.length === 1) uued = [yks = I[0], juhuslik(V.O, I[0])]; else if (V.paar) uued = V.paar; else if (LIIGID[k].algus) uued = await LIIGID[k].algus(V.O); else { const s = k === 'erakond' ? V.O.findIndex(q => Lemmikud.on(q.n)) : -1, a = s >= 0 ? s : juhuslik(V.O); uued = [a, juhuslik(V.O, a)]; }
  } } catch (e) { if (nr !== kord) return; if (!T) return viga($('info'), e); $('alapealkiri').textContent = 'These data could not be loaded. Try again soon.'; document.querySelector('.vorliik')?.removeAttribute('aria-busy'); return; }
  if (nr !== kord) return; liik = k; T = V; paar = T.paar = uued; otsib = yks >= 0 ? 1 : -1; delete nait.s; delete nait.x0; delete nait.x1; uusPilt(); if (uus !== null) kirja(uus); naita(); document.querySelector('.sisu').scrollTop = 0; if (yks >= 0) otsima();
}
const juhuslik = (O, v = -1) => { let i; do i = Math.floor(Math.random() * O.length); while (i === v || O[i].kokku); return i; };
const otsima = () => { window.leheKoht?.(2); if (lai.matches) $('vorotsi').focus({ preventScroll: true }); else fookusesse(); };
/** Avab valiku nimekirja; telefonis läheb paneel üles. */
function ava(i) { otsib = i; kirja(); naita(); document.querySelector('.sisu').scrollTop = 0; otsima(); }
function vali(i) { const k = otsib; paar = paar.map((q, j) => j === k ? i : q); T.paar = paar; otsib = -1; uusPilt(k === 0, k === 1); kirja(false); naita(); document.querySelector('.sisu').scrollTop = 0; window.leheKoht?.(1); $('info').querySelector(`[data-p="${k}"]`)?.focus({ preventScroll: true }); }
const lingist = () => { let h; try { h = location.hash.slice(1).split('='); } catch { return null; } if (!Object.hasOwn(LIIGID, h[0]) || !h[1]) return null; try { return [h[0], h[1].split(',').map(decodeURIComponent)]; } catch { return null; } };

/* ---- Joonis ---- */
const liigu = (k, v) => { const u = lahene(nait, k, v, .16); if (Math.abs(u - v) > .004) L.uuesti(); else nait[k] = v; return nait[k]; };
function joonista() {
  const m = MOB(), r = vaba(); taevas(0, ['#070b24', '#141a4a', '#3a2f63'], false); if (!T) return; const k = m ? 14 : 22, all = paljas ? 80 : m ? 40 : 84, yl = paljas ? 0 : m ? 20 : 40, M = { x: r.x, y: r.y + yl, w: r.w, h: Math.max(60, r.h - all - yl) };
  if (!T.O.length) { nait.u0 = nait.u1 = 1; sedelid(['?', '?'], M); PAIK = []; return; }
  const Q = valitud(), { X, seletus } = LIIGID[liik].pilt(Q, M); if (paljas) return; if (seletus) { let ks = m ? 12.5 : 17; while (laius(seletus, ks, 600) > r.w && ks > 9) ks -= .5; silt(seletus, r.x + r.w / 2, r.y + (m ? 9 : 16), { k: ks, p: 600, v: '#dfe6f5' }); }
  // Nimi ja arv kuju all: tekst ei lähe pildi servast ega teise poole peale
  Q.forEach((q, i) => { const w = r.w / 2 - (m ? 4 : 16), t = LIIGID[liik].arv(q); let kn = k, ka = m ? 12.5 : 19; while (laius(q.n, kn, 800) > w && kn > 8) kn -= .5; while (laius(t, ka, 650) > w && ka > 8) ka -= .5; const p = Math.max(laius(q.n, kn, 800), laius(t, ka, 650)) / 2, kesk = r.x + r.w / 2, x = i ? piir(kesk + p + 4, r.x + r.w - p, X[1]) : piir(r.x + p, kesk - p - 4, X[0]), y = r.y + r.h - (m ? 17 : 38); silt(q.n, x, y, { k: kn, p: 800, v: liik === 'saadik' ? '#f3f6ff' : VARV[i], s: '#0e1238' });      /* saadiku pildil tähendavad värvid häält */  silt(t, x, y + (m ? 15 : 26), { k: ka, p: 650, v: '#f3f6ff', s: '#0e1238' }); });
}
const mis = x => PAIK.findIndex(q => Math.abs(x - q[0]) < q[1] / 2);
(async () => {
  $('info').innerHTML = '<p class="ootab">Loading …</p>'; const vajutus = x => { const i = mis(x); if (i >= 0 && T?.O.length) { if (otsib < 0) ava(i); else { otsib = i; kirja(false); naita(); } } };
  L = lava(joonista, { elav: false, klops: vajutus }); L.C.addEventListener('pointermove', e => L.osutab(mis(e.clientX) >= 0));
  $('info').addEventListener('click', e => { const b = e.target.closest('[data-v], [data-p], [data-j], [data-i], .tagasi'); if (!b) return; const d = b.dataset; if (d.v) { if (d.v !== liik) liigiks(d.v).then(() => loeEtte($('pealkiri').textContent)); } else if (d.p) ava(+d.p); else if (d.i) vali(+d.i); else if (d.j) { const a = juhuslik(T.O); paar = T.paar = [a, juhuslik(T.O, a)]; uusPilt(); kirja(false); naita(); loeEtte($('pealkiri').textContent); $('info').querySelector('.taring')?.focus({ preventScroll: true }); } else history.back(); });
  Lemmikud.kuula(() => { if (liik === 'erakond' && otsib >= 0) loend($('vorotsi').value); }); $('info').addEventListener('input', e => { if (e.target.id === 'vorotsi') loend(e.target.value); }); $('info').addEventListener('submit', e => { e.preventDefault(); const A = leia($('vorotsi').value).filter(([, i]) => i !== paar[1 - otsib]); if ($('vorotsi').value.trim() && A.length === 1) vali(A[0][1]); else $('vorotsi').blur(); });
  $('info').addEventListener('keydown', e => { if (e.key === 'Escape' && otsib >= 0) history.back(); });
  document.querySelector('.sisu').addEventListener('scroll', e => { const v = document.querySelector('.vorpaar'); v?.classList.toggle('kinni', e.target.scrollTop > document.querySelector('.vorliik').offsetHeight + 16); }, { passive: true });
  addEventListener('popstate', async e => { const s = e.state?.vordle, h = lingist(); if (s) { if (s[0] !== liik) await liigiks(s[0], s.slice(1, 3), null); else { const [a, b] = paar; if (T.O.length) paar = T.paar = s.slice(1, 3); uusPilt(a !== paar[0], b !== paar[1]); } const enne = otsib; otsib = s[3]; naita(); if (otsib < 0) { window.leheKoht?.(1); if (enne >= 0) $('info').querySelector(`[data-p="${enne}"]`)?.focus({ preventScroll: true }); } } else if (h) liigiks(...h, false); });
  const s = history.state?.vordle, h = lingist(); if (s) { await liigiks(s[0], s.slice(1, 3), null); if (T?.O.length) { otsib = s[3]; naita(); } } else await liigiks(h?.[0] || 'vald', h?.[1], false);
})();
