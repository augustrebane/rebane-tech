'use strict';
/* Taevaraud: graafikamootor (WebGL2). Leping: rpg/LEPING.md, jaotis 9.
   Laadi enne: alus.js, asjad.js, mootor-sheiderid.js, mootor-tekstuurid.js, mootor-fx.js.

   Kaader: valguskaart (maailma ruum, värv ja suund) → udusõda → peegeldus vees → maapind (tükid vahemälus), jäljed ja varjud → seinad →
   sprite'id sügavuse järjekorras → efektid → õitseng ja toonimine.
   Valgus loetakse valguskaardist, seega hind ei sõltu sprite'ide ja valgusallikate korrutisest. Kaadri jooksul objekte ei looda: andmed on tüübitud massiivides.

   Lisaks lepingule:
   R.mootor.loo(kont, { kvaliteet, veri, varin })   veri ja varin on mängija seaded (vaikimisi sees)
   M.seade('veri' | 'varin', true | false | 0…1)    vereta jääb tabamusest tolm; värin 0 = kaamera seisab
   M.siht = { t, id } | null    esiletõst; kui seda ei panda, tõstab mootor esile selle, mille M.vali viimati leidis
   M.kvaliteet('auto' | 'korge' | 'madal')          Promise; seni on maailm pime
   M.ala(ala)                   Promise; seni on maailm pime. Muutunud ala.tokk ja ala.sein loetakse ise (uks avanes, sein kadus)
   M.kadunud()                  mitu sekundit on WebGL-i kontekst kadunud olnud (0 = korras); M.lihtne() = kas maapind käib varušeideriga (vt mark)
   M.udusoda = false            kogu kaart näha (testid); M.info: ms, sprite, valgusi, laineid (valguslained), jalgi (kujundid maas), res, malu (baitides)
   ala.nahtud, ilm.saritus, ilm.oitseng, ilm.margus, ilm.tuul, ilm.saduN, udu.korgus, udu.laik: valikulised */
(function (G) {
const R = G.RPG = G.RPG || {};
const PX = 32, PY = 16, PZ = 39.1918, J2 = Math.SQRT2, TK = 256, SF = 32;
const piira = (v, a, b) => (v < a ? a : v > b ? b : v), sega = (a, b, t) => a + (b - a) * t, sile = (a, b, v) => { v = piira((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); };
const srgbLin = v => { v /= 255; return v <= .04045 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); };
const KV = {
  korge: { dpr: 2, res0: 1, resMin: 1, valgusi: 44, samme: 18, ringe: 10, lm: 150000, osakesi: 4096, oits: 6, pool: false },
  auto:  { dpr: 2, res0: 1, resMin: .55, valgusi: 34, samme: 14, ringe: 8, lm: 100000, osakesi: 3072, oits: 5, pool: false },
  madal: { dpr: 1.5, res0: .9, resMin: .5, valgusi: 24, samme: 10, ringe: 6, lm: 60000, osakesi: 1536, oits: 5, pool: true }
};
/* Pindade iseloom: kova = inimese tehtud, sirge serv; lauad = pööra risti teega; vaod = muster on ühes suunas, ei pöörata; eelis = kõrgus üleminekul; vah = suur värvivaheldus; laik = lisaläige; rohi = kõrsi ruutmeetril, rv = kõrte värvid (sRGB), rk = kõrte kõrgus m */
const OMAD = {
  muru: { eelis: .05, vah: .9, rohi: 26, rv: [[74, 82, 40], [122, 108, 58]], rk: .13 }, kulu: { eelis: .06, vah: .8, rohi: 30, rv: [[150, 130, 82], [112, 98, 60]], rk: .17 }, muda: { eelis: -.10, vah: .6, laik: .22 }, tee: { eelis: -.06, vah: .7 }, munakivi: { eelis: .16, vah: .5, laik: .06 }, pold: { vaod: 1, eelis: 0, vah: .7, rohi: 2, rv: [[128, 112, 70], [96, 84, 52]], rk: .12 },
  liiv: { eelis: 0, vah: .5 }, adru: { eelis: .08, vah: .5, laik: .15 }, meri: { eelis: -.22, vah: .3 }, sammal: { eelis: .08, vah: .9, rohi: 12, rv: [[78, 92, 42], [104, 104, 56]], rk: .08 }, turvas: { eelis: -.02, vah: .8, laik: .14, rohi: 4, rv: [[92, 78, 48], [70, 72, 42]], rk: .16 }, rabavesi: { eelis: -.22, vah: .3 },
  laudtee: { kova: 1, lauad: 1, vah: .3, laik: .10 }, mets: { eelis: 0, vah: .9, rohi: 5, rv: [[84, 78, 44], [66, 72, 38]], rk: .12 }, lehed: { eelis: .10, vah: .8 }, muld: { eelis: 0, vah: .7 }, kiriku: { kova: 1, vah: .4, laik: .05 }, krypt: { kova: 1, vah: .5, laik: .10 }, koobas: { eelis: .05, vah: .7, laik: .18 }, juurepind: { eelis: .06, vah: .8 },
  parkett: { kova: 1, vah: .3, laik: .16 }, vaip: { kova: 1, vah: .15 }, ruudud: { kova: 1, vah: .2, laik: .22 }, tellis: { kova: 1, vah: .5 }, raudplaat: { kova: 1, vah: .5, laik: .2 }, tuhk: { eelis: 0, vah: .8 }, kruus: { eelis: .08, vah: .7 }, taevapind: { eelis: .05, vah: .3, laik: .25 }, klaas: { eelis: .08, vah: .4, laik: .45 }, hall: { eelis: .05, vah: .6, laik: .10, rohi: 22, rv: [[176, 186, 186], [140, 150, 148]], rk: .13 },
  paas: { eelis: .12, vah: .45 }, valgerohi: { eelis: .06, vah: .7, rohi: 26, rv: [[206, 192, 142], [168, 150, 100]], rk: .12 }, klibu: { eelis: .07, vah: .5 }, savi: { eelis: -.03, vah: .6 }, jaa: { eelis: -.14, vah: .25, laik: .30 }      // Päevasaar
};
/* Kui kergesti lumi pinnale jääb (ala.ilm.talv): 1 = katab täiesti, 0 = üldse mitte. Mida siin ei ole, on 1 */
const LUMEL = { tee: .56, munakivi: .60, laudtee: .50, tuhk: .22, muld: .70, muda: .72, pold: .74, jaa: .30, paas: .7, klaas: .2 };
/* Piirkonna värvitoon: varjud (liidetakse tumedasse), heledad (korrutaja), kontrast, küllastus, vinjett, säritus */
const TOONID = {
  vaikimisi: [[.003, .006, .014], [1.08, 1, .92], .36, 1.12, .58, 1.05],
  kyla: [[.005, .006, .014], [1.12, 1, .86], .34, 1.16, .52, 1.12], rand: [[.001, .008, .016], [1.02, 1, 1], .36, 1.06, .58, 1.08], talud: [[.003, .006, .016], [1.12, 1, .86], .40, 1.18, .60, 1.15],
  katkumagi: [[.002, .008, .009], [1.02, 1.02, .92], .40, .92, .64, 1.08], krypt: [[.002, .005, .013], [1.10, 1, .88], .40, 1.08, .62, 1.08], raba: [[.002, .010, .010], [1, 1.03, .94], .32, 1, .58, 1.08], uppunud: [[0, .008, .016], [.98, 1.02, 1.04], .36, .98, .62, 1.05], ussipesa: [[.001, .010, .005], [1.04, 1.04, .86], .38, 1.14, .64, 1.08],
  mets: [[.002, .006, .010], [1.08, 1.01, .88], .38, 1.10, .60, 1.10], hiis: [[.004, .006, .014], [1.08, 1.02, .92], .32, 1.06, .56, 1.10], juured: [[.007, .004, .004], [1.12, 1, .80], .38, 1.14, .64, 1.08], park: [[.003, .006, .016], [1.03, 1, 1.02], .38, 1.02, .60, 1.08], mois: [[.004, .003, .010], [1.12, 1, .84], .40, 1.10, .64, 1.08],
  rauakoda: [[.007, .003, .004], [1.14, .98, .80], .44, 1.14, .66, 1.05], kaevandus: [[.003, .004, .011], [1.12, .98, .86], .44, 1.08, .68, 1.08], sulg: [[.003, .004, .012], [1.08, 1, .92], .40, 1, .64, 1.08], haud: [[.009, .002, .006], [1.16, .95, .82], .44, 1.16, .68, 1.05], talv: [[.006, .010, .022], [.96, 1, 1.08], .26, .90, .42, 1.06], kaev: [[.004, .003, .011], [1.08, .98, .92], .44, 1.08, .66, 1.08], hommik: [[.016, .010, .016], [1.10, 1, .88], .20, 1.12, .35, 1.2],
  paev: [[.018, .013, .006], [1.06, 1, .90], .22, .96, .22, 1.18], sadam: [[.008, .009, .014], [1.04, 1, .92], .30, .96, .42, 1.18], oo: [[.002, .006, .018], [.92, 1, 1.16], .36, .96, .60, 1.10], leitse: [[.018, .012, .005], [1.10, 1.02, .84], .27, .86, .20, 1.17]      // Päevasaar
};
const OOKOOBAS = [[.001, .003, .010], [.95, 1, 1.15], .22, 1, .46, 1.52];      // toon oo maa all: sama külm sinine, aga heledam ja lamedam, et kangelane, tee ja vastased paistaksid telefonis välja (ülesõidu öö jääb endiseks)
TOONID.katku = TOONID.katkumagi; TOONID.koidu = TOONID.kyla; TOONID.kirik = TOONID.kabel = TOONID.krypt;
/* Päevasaar (rpg/MAAILM2.md): alal on päevane pilt, kui seal on kangelase pikk vari (ilm.vari), suur vari (ala.suurvari) või päevane toon. Ainult siis tõlgib mootor päevased šeiderid (mootor-sheiderid.js, p_<nimi>). */
const PAEVANE = { paev: 1, sadam: 1, leitse: 1 }, paevaneAla = a => !!(a && (a.suurvari || (a.ilm && (a.ilm.vari || [].concat(a.ilm.toon).some(t => PAEVANE[t])))));
const LUMI = v => v[0] * .2126 + v[1] * .7152 + v[2] * .0722;
/* Leegiga asjad [leegi kõrgus maast m, suurus m, liik] ja kumaga asjad [kõrgus, suurus] */
const LEEGID = { torvik: [1.52, .42, 0], lokkease: [.12, .95, 1], tulekauss: [.98, .80, 1] };
const KUMAD = { latern: [1.62, .55], parklatern: [2.6, .6], kaevurilamp: [1.55, .45], kyynlajalg: [1.45, .6], seinakyynal: [1.62, .5], virvakas: [.62, .5], lyhter: [.7, .9], teekivi: [1.0, .7], vaik: [.45, .7], kristall: [.6, .9], kuma_seen: [.3, .5], kamin: [.55, 1.1], sepikoda: [1.0, 1.0], sulatusahi: [.9, 1.5], valguskott: [.62, 1.1], koopalatern: [1.40, .8], mytsikirst: [1.02, .42] };
const EI_SEINAL = { aed: 1, varav: 1, kiviaed: 1, roobas: 1, tugipost: 1, reeling: 1, koisredel: 1 };

let tugi = null, tugiTeade = '';
const keeles = (et, en) => (R.keel === 'en' ? en : et);      // mootoril ei ole ingliskeelset paari: siin on ainult mõni tehniline teade, mis jõuab abiekraanile
/* Kas brauser annab WebGL2. uuesti = true küsib brauserilt uuesti (nupp „Proovi uuesti"); keeldumise põhjus on siis R.mootor.teade(). */
function toetatud(uuesti) {
  if (tugi !== null && !uuesti) return tugi; tugi = false; tugiTeade = '';
  try {
    const c = document.createElement('canvas'); c.addEventListener('webglcontextcreationerror', e => { tugiTeade = String(e.statusMessage || ''); }); const g = c.getContext('webgl2');
    if (g) { tugi = true; const e = g.getExtension('WEBGL_lose_context'); if (e) e.loseContext(); } else if (!tugiTeade) tugiTeade = document.createElement('canvas').getContext('webgl') ? keeles('WebGL1 on, WebGL2 puudub', 'WebGL1 works, WebGL2 is missing') : keeles('WebGL puudub', 'WebGL is missing');
  } catch (e) { tugi = false; tugiTeade = String(e && e.message || e); }
  return tugi;
}
/* Varugraafika märk seadmes. Šeiderite tõlkimine võib graafikakaardi draiveri kokku jooksutada (vt mootor-sheiderid.js) ja siis ei avaneks mäng kunagi. Seepärast: n = mitu käivitust jäi tõlkimise ajal pooleli,
   katki = graafika kadus tõlkimise ajal, p = mitu korda jäid pooleli päevased šeiderid (p ≥ 2: neid enam ei proovita, kangelase vari joonistatakse tavalise varjuna). Kui katki või n ≥ 2, võtab mootor lihtsama maapinna. Märk kehtib ainult samade šeideritega (v) ja kaks nädalat (t), siis proovib jälle täit. */
const MARK = 'taevaraud-graafika'; let markV = '';
const mark = {
  v() { if (!markV) { const S = R.mootorSheiderid, F = R.mootorFx && R.mootorFx.F || {}; let h = 5381; for (const q of [S.F, S.V, F]) for (const n in q) for (let i = 0; i < q[n].length; i++) h = (h * 33 ^ q[n].charCodeAt(i)) >>> 0; markV = h.toString(36); } return markV; },
  loe() { try { const m = JSON.parse(G.localStorage.getItem(MARK)); if (m && m.v === mark.v() && !(Date.now() - m.t > 12096e5)) return { v: m.v, n: m.n | 0, katki: m.katki ? 1 : 0, p: m.p | 0 }; } catch (e) { /* märki ei ole */ } return { v: mark.v(), n: 0, katki: 0, p: 0 }; },
  pane(m) { try { if (m) G.localStorage.setItem(MARK, JSON.stringify(Object.assign({ t: Date.now() }, m))); else G.localStorage.removeItem(MARK); } catch (e) { /* seade ei luba */ } }
};
/* Asja kirjeldus nime järgi; nimi võib olla ka variandiga („tynn1") */
function asjaDef(p) { const d = R.ASJAD && R.ASJAD[p]; if (d) return [d, p, 0]; const m = /^(.*?)(\d+)$/.exec(p); if (m && R.ASJAD && R.ASJAD[m[1]]) return [R.ASJAD[m[1]], m[1], +m[2]]; return [{ r: .3, h: 1, v: 1 }, p, 0]; }

/* Kui kergesti jääb vesi maa peale seisma (1 = lomp pea igal pool, 0 = mitte kunagi) */
const LOMP = { tee: .47, muda: .66, munakivi: .46, laudtee: .28, kruus: .30, turvas: .36, muld: .34, liiv: .16, adru: .20, pold: .26, tuhk: .30 };
function lombid(a, K) {
  const W = a.w * K, H = a.h * K, v = new Uint8Array(W * H), S = (a.seeme | 0) ^ 0x5bd1e995, M = a.pinnad.map(q => LOMP[q] || 0), raas = (x, y) => { let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + S | 0; n = Math.imul(n ^ n >>> 13, 1274126177); return ((n ^ n >>> 16) >>> 0) / 4294967295; };
  const myra = (x, y) => { const X = Math.floor(x), Y = Math.floor(y); let u = x - X, t = y - Y; u = u * u * (3 - 2 * u); t = t * t * (3 - 2 * t); return (raas(X, Y) * (1 - u) + raas(X + 1, Y) * u) * (1 - t) + (raas(X, Y + 1) * (1 - u) + raas(X + 1, Y + 1) * u) * t; };
  const m = new Float32Array(a.w * a.h), marg = (x, y) => (x < 0 || y < 0 || x >= a.w || y >= a.h ? 0 : a.tokk[y * a.w + x] === 1 ? 0 : M[a.pind[y * a.w + x]] || 0); for (let y = 0; y < a.h; y++) for (let x = 0; x < a.w; x++) m[y * a.w + x] = (marg(x, y) * 4 + marg(x - 1, y) + marg(x + 1, y) + marg(x, y - 1) + marg(x, y + 1)) / 8;      // tee serval on lompe vähem kui keskel
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const x = (i + .5) / K, y = (j + .5) / K, q = m[Math.floor(y) * a.w + Math.floor(x)]; if (q < .06) continue; const n = myra(x * .43, y * .43) * .58 + myra(x * 1.05 + 40, y * 1.05) * .42; v[j * W + i] = Math.max(0, Math.min(255, 255 * (.5 + (n - 1.06 + q * .92) * 1.5) * Math.min(1, q * 5))); }
  return v;
}

/* ================= Olendi keha pildil =================
   Simulatsioon ütleb koha, vaate suuna ja tegevuse; siin saab sellest pilt, mis liigub nagu päris keha. Ainult pilt: koht, löögid ja hoiatused jäävad täpselt samaks.
   Suund: pilte on ainult kaheksa, seepärast käib suur pööre läbi vahepealsete ja kahe pildi piiril (7,5° varu) suund ei vilgu. Kõndides vaatab keha sinna, kuhu ta läheb (külg ees ei libise), aeglaselt taandudes astub tagurpidi.
   Samm: läheb edasi täpselt nii palju, kui keha maas liigub; kõnd algab ja lõpeb kaadril, kus jalad on koos, ja ühe kaadri pikkune peatus ei katkesta seda.
   q on mootori seis olendi kohta (vis), W = { n, m, k }: kõnni kaadreid, meetreid ringi kohta, jalad koos; liug: 1 = lendab (selg ees ei lenda), 2 = hõljub ilma jalgadeta (vaatab, kuhu simulatsioon käsib); test: f6-mootor.js, osa „liikumine". */
const NELJANDIK = Math.PI / 4, RING = Math.PI * 2, nurgaVahe = (a, b) => { const d = (b - a) % RING; return d > Math.PI ? d - RING : d < -Math.PI ? d + RING : d; };
const KEHA = { piir: .5 + 7.5 / 45, algab: .4, lopeb: .2, ootab: .1, samm: .06, taandub: 2.6 };
function kehaUus(q, o) { q.vx = q.vy = q.hx = q.hy = q.kylg = q.kylgA = 0; q.ps = o.suund || 0; q.s8 = ((Math.round(q.ps / NELJANDIK) % 8) + 8) % 8; q.suund = q.s8 * NELJANDIK; q.kond = q.taga = q.lopp = q.sP = q.veel = 0; q.kaibT = q.sT = -9; q.kaibN = 'liigu'; q.seisN = 'seis'; q.eD = q.eT = 0; }
function kehaSamm(q, o, dx, dy, dt, aeg, W, liug) {
  const an = o.anim, n = an ? an.n : o.surnud ? 'surm' : 'seis', kaib = n === 'liigu' || n === 'jooks', l = Math.sqrt(dx * dx + dy * dy); if (l >= 2) kehaUus(q, o);      // hüpe teise kohta: ei jookse sinna
  else { const e = Math.exp(-dt / .08), u = dt > 1e-5 ? (1 - e) / dt : 12.5; q.vx = q.vx * e + dx * u; q.vy = q.vy * e + dy * u; const g = Math.exp(-dt / .08), oma = o.kx !== undefined; q.hx = q.hx * g + (oma ? o.kx * dt : dx) * (dt > 1e-5 ? (1 - g) / dt : 12.5); q.hy = q.hy * g + (oma ? o.ky * dt : dy) * (dt > 1e-5 ? (1 - g) / dt : 12.5); }      // v: kuidas koht muutub; h: kuhu ta ise tahab (ilma teiste tõugeteta)
  const v = Math.sqrt(q.vx * q.vx + q.vy * q.vy), mina = o.kes === 'mina' || o.kes === 'sober', kindel = n === 'surm' || n === 'viga', tegu = kindel || (an && an.kestus > 0); if (kaib) { q.kaibT = aeg; q.kaibN = n; } else if (!tegu) q.seisN = n;
  let pilt = n; if (tegu) { q.kond = 0; if (kaib && l < 2) q.tee += l; } else {
    const f = W ? (((q.tee / W.m * W.n) % W.n) + W.n) % W.n : 0, pool = W ? W.n / 2 : 1;
    if (aeg - q.kaibT < KEHA.ootab && v > (q.kond === 1 ? KEHA.lopeb : KEHA.algab)) { if (!q.kond && W) q.tee += ((((W.k + .02 - f) % pool) + pool) % pool) * W.m / W.n; q.kond = 1; } else if (q.kond === 1) { q.kond = W && ((((q.taga ? f - W.k : W.k - f) % pool) + pool) % pool) < 2.2 ? 2 : 0; q.lopp = .2; }      // kui jalad olid just koos, jääb kohe seisma, muidu astub sammu lõpuni
    if (q.kond === 1) q.tee += (q.taga ? -v : v) * dt;      // silutud kiirus: kokku täpselt läbitud maa, aga ilma nõksudeta
    else if (q.kond === 2) { q.lopp -= dt; if (!W || q.lopp <= 0 || Math.floor(f) % pool === W.k % pool) q.kond = 0; else q.tee += (q.taga ? -1 : 1) * W.m / W.n * dt / (mina ? .042 : KEHA.samm); }      // viimane samm lõpuni
    pilt = q.kond ? q.kaibN : q.seisN; }
  let siht = q.ps; const kiire = tegu || mina; if (kindel) siht = q.ps;      // võpataja ja laip ei pöördu
  else if (q.kond !== 2) {
    let b = 0; const h = Math.sqrt(q.hx * q.hx + q.hy * q.hy); if (q.kond === 1 && h > .3 && liug !== 2) { const mu = Math.atan2(q.hy, q.hx), a = nurgaVahe(o.suund || 0, mu); q.taga = !liug && h < KEHA.taandub && Math.abs(a) > (q.taga ? 1.9 : 2.35) ? 1 : 0; q.kylgA = q.taga ? nurgaVahe(o.suund || 0, mu + Math.PI) : a; b = sile(.35, .9, Math.abs(q.kylgA)) * sile(.6, 1.5, h); } else q.taga = 0;
    q.kylg = tegu ? 0 : q.kylg + (b - q.kylg) * (1 - Math.exp(-dt * 5)); siht = (o.suund || 0) + q.kylg * q.kylgA; }      // küljega liikuja pöörab keha käigu poole; silutud on ainult see, kui palju (0–1), siis ei pööra keha üle ja lühike nihe ei keera teda
  const d = nurgaVahe(q.ps, siht), a = Math.abs(d), w = mina ? (tegu ? Math.max(40 * dt, a * (1 - Math.exp(-dt / .02))) : Math.max(5 * dt, a * (1 - Math.exp(-dt / .04)))) : kiire ? Math.max(18 * dt, a * (1 - Math.exp(-dt / .05))) : Math.max((7 + 2 * v) * dt, a * (1 - Math.exp(-dt / .1))); q.ps += d < -w ? -w : d > w ? w : d; q.veel = dt > 1e-4 ? Math.max(a - w, Math.min(a, w) / dt * .06) : 0;      // kangelast pöörab simulatsioon ise; pilt jõuab talle pehmelt järele (kuni 0,1 s), löögi eel kohe
  const k = q.ps / NELJANDIK, j = (((k - q.s8) % 8) + 12) % 8 - 4; if (Math.abs(j) > KEHA.piir + (!kiire && j * q.sP < 0 ? .7 * Math.max(0, 1 - (aeg - q.sT) / .7) : 0)) { q.s8 = ((Math.round(k) % 8) + 8) % 8; q.sP = j; q.sT = aeg; } q.suund = q.s8 * NELJANDIK; return pilt;      // äsja tehtud pööret ei võeta kohe tagasi
}
/* Kõnni kaader, kus jalad on kõige rohkem koos: kuju piirdekast on seisu omale kõige lähemal. Seal kõnd algab ja lõpeb. */
function sammuAlgus(p, a, s) {
  const f = p.f; let b = 0, bv = 1e9; if (!f || !s) return 0; const D = Math.min(a.d > 1 ? a.d : 1, s.d > 1 ? s.d : 1); for (let k = 0; k < a.n; k++) { let v = 0; for (let r = 0; r < D; r++) { const i = (a.i + r * a.n + k) * 7; let m = 1e9; for (let j = 0; j < s.n; j++) { const e = (s.i + r * s.n + j) * 7, x = f[i + 5] - f[e + 5], y = f[i + 6] - f[e + 6]; m = Math.min(m, Math.abs(x) + Math.abs(x + f[i + 3] - f[e + 3]) + Math.abs(y + f[i + 4] - f[e + 4]) + Math.abs(y) * .5); } v += m; } if (v < bv) { bv = v; b = k; } } return b;
}

function loo(konteiner, opt) {
  opt = opt || {}; const T = R.mootorTekstuurid, SH = R.mootorSheiderid; let kvNimi = KV[opt.kvaliteet] ? opt.kvaliteet : 'auto'; const puude = !!(G.matchMedia && G.matchMedia('(pointer: coarse)').matches), kvSeaded = n => Object.assign({}, KV[n], n === 'auto' && puude ? { res0: .85 } : null, opt.seaded || {}), kv = kvSeaded(kvNimi);
  const louend = document.createElement('canvas'); louend.className = 'rpg-maailm'; louend.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none;-webkit-user-select:none;user-select:none';
  konteiner.appendChild(louend);
  const M = { kaamera: { x: 0, y: 0, suum: 1 }, nahtud: new Uint8Array(1), louend, siht: null, udusoda: true, seaded: kv, info: { ms: 0, joonistusi: 0, sprite: 0, valgusi: 0, laineid: 0, osakesi: 0, jalgi: 0, res: 1, malu: 0 } };
  let gl = null, kadunud = false, kadusAeg = 0, lihtne = false, maailmAlates = 0, labi = false, aeg = 0, kaadreid = 0, Pb = {}, Pp = null, P = Pb, tx = {}, fb = {}, bf = {}, vo = {}, fx = null;
  let lompPeegel = true, W = 1, H = 1, cw = 1, ch = 1, dpr = 1, res = 1, rw = 1, rh = 1, pxs = 1, suum = 1, CX = 0, CY = 0, ix0 = 0, iy0 = 0, ix1 = 0, iy1 = 0;
  const yld = new Float32Array(14 * 4), pvY = new Float32Array(12 * 4), pakid = new Map(), ootel = new Set(); let A = null;      // A = ehitatud ala
  let yhisValge = 0, varin = 0; const sea = { veri: 1, varin: 1 };

  /* ================= GL-i abilised ================= */
  const PESA = { uV0: 0, uV1: 1, uV2: 2, uV3: 3, uN0: 4, uN1: 5, uN2: 6, uN3: 7, uL0: 8, uL1: 9, uL2: 10, uNah: 11, uKuuvari: 12, uMyra: 13, uSdf: 14, uAtlas: 15, uHV: 17, uDV: 18, uMA: 0, uMB: 1, uPeegel: 2, uVesiN: 3, uSV: 0, uSN: 1, uPV: 0, uPN: 1, uPind: 2, uVesiS: 3, uV: 0, uN: 1, uK: 2, uOits: 1, uRingid: 0, uTeada: 1, uLomp: 16 };
  const seo = (u, t, liik) => { gl.activeTexture(gl.TEXTURE0 + u); gl.bindTexture(liik || gl.TEXTURE_2D, t); };
  function sheider(liik, tekst) { const s = gl.createShader(liik); gl.shaderSource(s, tekst.replace(/SAMME/g, String(kv.samme))); gl.compileShader(s); return s; }
  const tolgi = (V, F) => {      // alustab tõlkimist, ei oota
    const uued = []; for (const n in V) { const p = gl.createProgram(), a = sheider(gl.VERTEX_SHADER, V[n]), b = sheider(gl.FRAGMENT_SHADER, F[n]); gl.attachShader(p, a); gl.attachShader(p, b); gl.linkProgram(p); uued.push([n, p, a, b]); } return uued;
  };
  function programmid(V, F, uued) {
    uued = uued || tolgi(V, F);
    for (const [n, p, a, b] of uued) {
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { if (gl.isContextLost()) return; if (SH.L && SH.L[n] && F[n] !== SH.L[n]) { console.warn('Taevaraud: lihtsam šeider ' + n + ': ' + (gl.getShaderInfoLog(b) || gl.getProgramInfoLog(p) || '')); lihtne = true; programmid({ [n]: V[n] }, { [n]: SH.L[n] }); continue; } throw new Error(keeles('mootori šeider ', 'engine shader ') + n + ': ' + (gl.getShaderInfoLog(a) || '') + (gl.getShaderInfoLog(b) || '') + (gl.getProgramInfoLog(p) || '')); }
      gl.deleteShader(a); gl.deleteShader(b); const q = { p, u: {} }; gl.useProgram(p);
      for (let i = 0, k = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < k; i++) { const x = gl.getActiveUniform(p, i), m = x.name.replace(/\[0\]$/, ''), l = gl.getUniformLocation(p, x.name); if (l) { q.u[m] = l; if (m in PESA) gl.uniform1i(l, PESA[m]); } }
      const bi = gl.getUniformBlockIndex(p, 'Yld'); if (bi !== gl.INVALID_INDEX) gl.uniformBlockBinding(p, bi, 0); const bj = gl.getUniformBlockIndex(p, 'Paev'); if (bj !== gl.INVALID_INDEX) gl.uniformBlockBinding(p, bj, 1); P[n] = q;
    }
  }
  /* Šeiderite tabel ilma päevasteta või ainult päevased (nimi algab p_) */
  const osa = (o, paev) => { const r = {}; for (const n in o) if (n.startsWith('p_') === paev) r[n] = o[n]; return r; };
  /* Eeltõlge: M.ette() paneb päevased šeiderid taustal tõlkima, et esimene päevane ala ei peaks laadimisel ootama (Windowsis mitu sekundit). Töötab ainult siis, kui brauser oskab öelda, kas töö on valmis; muidu tõlgitakse nad ala avamisel. */
  let ees = null; const eesOota = () => { if (!ees || labi) return; if (kadunud) { ees = null; return; } if ([...ees[0], ...ees[1]].every(q => gl.getProgramParameter(q[1], 0x91B1))) paevased(); else setTimeout(eesOota, 150); };      // 0x91B1: COMPLETION_STATUS_KHR
  M.ette = () => { if (Pp || ees || kadunud || labi || !gl || gl.isContextLost() || !gl.getExtension('KHR_parallel_shader_compile')) return false; const m = mark.loe(); if (m.p >= 2) return false; mark.pane({ v: m.v, n: m.n, katki: m.katki, p: m.p + 1 }); ees = [tolgi(osa(SH.V, true), SH.F), R.mootorFx ? tolgi(osa(R.mootorFx.V, true), R.mootorFx.F) : []]; setTimeout(eesOota, 150); return true; };
  /* Päevased šeiderid tõlgitakse siis, kui avatakse esimene päevane ala. P on kogu aeg see komplekt, millega praegu joonistatakse: päevane pärib puuduva tavalisest (Pb). */
  function paevased() {
    if (Pp || kadunud || !gl) return; const m = mark.loe(), e = ees; if (e) { ees = null; m.p = Math.max(0, m.p - 1); } if (m.p >= 2) return; mark.pane({ v: m.v, n: m.n, katki: m.katki, p: m.p + 1 }); const vana = P, Q = P = Object.create(Pb);
    try { programmid(osa(SH.V, true), osa(SH.F, true), e && e[0]); if (R.mootorFx) programmid(osa(R.mootorFx.V, true), osa(R.mootorFx.F, true), e && e[1]); for (const n of Object.keys(Q)) Q[n.slice(2)] = Q[n]; if (gl.isContextLost()) return; Pp = Q; } catch (e) { console.warn('Taevaraud: päevased šeiderid ei tõlgi: ' + e.message); } finally { P = vana; }
    if (Pp || !gl.isContextLost()) mark.pane(lihtne ? { v: m.v, n: 0, katki: 1, p: Pp ? 0 : 2 } : Pp ? null : { v: m.v, n: 0, katki: 0, p: 2 });
  }
  const valiP = () => { P = A && A.paev && Pp ? Pp : Pb; };
  function tekstuur(sis, w, h, o) {
    o = o || {}; const t = gl.createTexture(), s = o.kihte ? gl.TEXTURE_2D_ARRAY : gl.TEXTURE_2D; gl.activeTexture(gl.TEXTURE0); gl.bindTexture(s, t); const tasemeid = o.mip ? Math.floor(Math.log2(Math.max(w, h))) + 1 : 1;
    if (o.kihte) gl.texStorage3D(s, tasemeid, sis, w, h, o.kihte); else gl.texStorage2D(s, tasemeid, sis, w, h);
    const f = o.lahim ? gl.NEAREST : gl.LINEAR, wr = o.korda ? gl.REPEAT : gl.CLAMP_TO_EDGE; gl.texParameteri(s, gl.TEXTURE_MIN_FILTER, o.mip ? gl.LINEAR_MIPMAP_LINEAR : f); gl.texParameteri(s, gl.TEXTURE_MAG_FILTER, f); gl.texParameteri(s, gl.TEXTURE_WRAP_S, wr); gl.texParameteri(s, gl.TEXTURE_WRAP_T, wr);
    if (o.mip && tx.aniso) gl.texParameterf(s, tx.aniso.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(4, tx.anisoMax)); t.w = w; t.h = h; return t;
  }
  function puhver(...tekst) { const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); tekst.forEach((t, i) => gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0 + i, gl.TEXTURE_2D, t, 0)); if (tekst.length > 1) gl.drawBuffers(tekst.map((_, i) => gl.COLOR_ATTACHMENT0 + i)); return f; }
  const baidid = (w, h, o, korda, mip) => { const t = tekstuur(gl.RGBA8, w, h, { korda, mip }); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, o); if (mip) gl.generateMipmap(gl.TEXTURE_2D); return t; };
  const kustuta = (...t) => { for (const x of t) if (x && !kadunud) gl.deleteTexture(x); };
  /* Eksemplaride VAO: osad = ujukomaarve atribuudi kohta */
  function massiiv(osad) { const v = gl.createVertexArray(), b = gl.createBuffer(); let s = 0, k = 0; for (const o of osad) s += o; gl.bindVertexArray(v); gl.bindBuffer(gl.ARRAY_BUFFER, b); osad.forEach((o, i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, o, gl.FLOAT, false, s * 4, k * 4); gl.vertexAttribDivisor(i, 1); k += o; }); gl.bindVertexArray(null); return { v, b, osad, s }; }
  function laadi(m, a, n) { gl.bindBuffer(gl.ARRAY_BUFFER, m.b); gl.bufferData(gl.ARRAY_BUFFER, a, gl.DYNAMIC_DRAW, 0, n * m.s); }
  function nihe(m, i) { gl.bindBuffer(gl.ARRAY_BUFFER, m.b); let k = i * m.s; for (let j = 0; j < m.osad.length; j++) { gl.vertexAttribPointer(j, m.osad[j], gl.FLOAT, false, m.s * 4, k * 4); k += m.osad[j]; } }
  const tais = () => { gl.bindVertexArray(vo.tyhi); gl.drawArrays(gl.TRIANGLES, 0, 3); M.info.joonistusi++; };
  const kopeeri = n => { gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, n); M.info.joonistusi++; };

  const katki = () => { lihtne = true; mark.pane({ v: mark.v(), n: 0, katki: 1 }); };
  function looGL() {
    const soov = { alpha: false, antialias: false, depth: false, stencil: false, preserveDrawingBuffer: !!opt.sailita }; gl = louend.getContext('webgl2', Object.assign({ powerPreference: 'high-performance' }, soov)) || louend.getContext('webgl2', soov); if (!gl) throw new Error(keeles('WebGL2 puudub', 'WebGL2 is missing'));
    P = Pb = {}; Pp = ees = null; tx = {}; fb = {}; bf = {}; vo = {};
    tx.hf = !!(gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float')); tx.aniso = gl.getExtension('EXT_texture_filter_anisotropic'); tx.anisoMax = tx.aniso ? gl.getParameter(tx.aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT) : 1;
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
    const m = mark.loe(); if (m.katki || m.n >= 2) lihtne = true; mark.pane({ v: m.v, n: m.n + 1, katki: m.katki, p: m.p });      // kui leht või graafika tõlkimise ajal sureb, näeb järgmine käivitus seda märki
    try { programmid(osa(SH.V, false), lihtne && SH.L ? Object.assign({}, SH.F, SH.L) : SH.F); } catch (e) { katki(); throw e; }      // graafika võib olla surnud ka siis, kui brauser seda veel ei tea: siis ebaõnnestub esimene ettejuhtuv šeider
    if (gl.isContextLost()) { katki(); kadunud = true; kadusAeg = performance.now(); return; } mark.pane(lihtne || m.p ? { v: m.v, n: 0, katki: lihtne ? 1 : 0, p: m.p } : null);
    bf.paev = gl.createBuffer(); gl.bindBuffer(gl.UNIFORM_BUFFER, bf.paev); gl.bufferData(gl.UNIFORM_BUFFER, pvY.byteLength, gl.DYNAMIC_DRAW); gl.bindBufferBase(gl.UNIFORM_BUFFER, 1, bf.paev);
    bf.yld = gl.createBuffer(); gl.bindBuffer(gl.UNIFORM_BUFFER, bf.yld); gl.bufferData(gl.UNIFORM_BUFFER, yld.byteLength, gl.DYNAMIC_DRAW); gl.bindBufferBase(gl.UNIFORM_BUFFER, 0, bf.yld);
    vo.tyhi = gl.createVertexArray(); vo.spr = massiiv([4, 4, 4, 4, 4, 4, 4, 4]); vo.sein = massiiv([4, 4]); vo.maa = massiiv([4]); vo.valgus = massiiv([4, 4, 4]); vo.vari = massiiv([4, 4, 4, 4]); vo.kast = massiiv([4]); vo.rohi = massiiv([4, 4, 4]); vo.jalg = massiiv([4, 4]);
    let q = T.yldmyra(); tx.myra = baidid(q.N, q.N, q.o, true, true); q = T.vesi(); tx.vesi = baidid(q.N, q.N, q.o, true, true);
    tx.must = tekstuur(gl.RGBA8, 1, 1); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 0]));
    tx.ringid = tekstuur(gl.RGBA32F, 16, 64, { lahim: true }); fb.leht = gl.createFramebuffer(); fb.kiht = gl.createFramebuffer();
    if (R.mootorFx) { if (fx) fx.taasta(); else fx = R.mootorFx.loo(api); }
  }

  /* ================= Pildid ja pakid ================= */
  const uri2blob = u => { const k = u.indexOf(','), b = atob(u.slice(k + 1)), n = b.length, a = new Uint8Array(n); for (let i = 0; i < n; i++) a[i] = b.charCodeAt(i); return new Blob([a], { type: u.slice(5, u.indexOf(';')) }); };
  async function pilt(u) {
    if (!u) return null; if (typeof u !== 'string') return u;            // lõuend (testid)
    if (teeB === null) await (katse || (katse = katseta())); if (teeB) { try { return await createImageBitmap(uri2blob(u), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }); } catch (e) { /* tavaline pilt */ } } return tavapilt(u);
  }
  /* Kas brauser annab värvi ilma alfaga läbi korrutamata? Proovipilt on (200, 100, 50) alfaga 128. Vanem Safari ei pruugi ImageBitmap-i valikuid arvestada. */
  let teeB = null, eel = 0, katse = null; const PROOVIPILT = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAIAAAACCAYAAABytg0kAAAAFElEQVR42mM8kWLUwMDAwMDEAAUAHawB4g2qk5MAAAAASUVORK5CYII=';
  async function katseta() {
    const loe = p => { const t = ajutine(p), f = puhver(t), o = new Uint8Array(4); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, o); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.deleteFramebuffer(f); gl.deleteTexture(t); return o[0]; };
    try { if (typeof createImageBitmap === 'function') { const b = await createImageBitmap(uri2blob(PROOVIPILT), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }); if (labi || kadunud) return; if (loe(b) > 160) { teeB = true; return; } } } catch (e) { /* proovime tavalist pilti */ }
    teeB = false; try { const i = await tavapilt(PROOVIPILT); if (!labi && !kadunud) eel = loe(i) > 160 ? 0 : 1; } catch (e) { eel = 0; }
  }
  const tavapilt = u => new Promise((ok, ei) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ei(new Error(keeles('pilt ei avanenud', 'an image did not open'))); i.src = u; });
  const pm = p => [p.naturalWidth || p.width, p.naturalHeight || p.height];
  function ajutine(p) { const t = gl.createTexture(), s = gl.TEXTURE_2D; gl.activeTexture(gl.TEXTURE0); gl.bindTexture(s, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.texImage2D(s, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, p); for (const x of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(s, x, gl.LINEAR); for (const x of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(s, x, gl.CLAMP_TO_EDGE); return t; }
  /* Paki leht kaheks tekstuuriks: värv (sRGB, alfaga läbi) ja normaal (alfas kuma) */
  function leheks(v, n, k, jaga, o) {
    o = o || {}; const [vw, vh] = pm(v), [nw, nh] = n ? pm(n) : [4, 4], w = Math.max(1, Math.round(vw / jaga)), h = Math.max(1, Math.round(vh / jaga)), w2 = Math.max(1, Math.round(nw / jaga)), h2 = Math.max(1, Math.round(nh / jaga)), tv = ajutine(v), tn = n ? ajutine(n) : null, tk = k ? ajutine(k) : null, V = tekstuur(gl.SRGB8_ALPHA8, w, h, o), N = tekstuur(gl.RGBA8, w2, h2, o), u = P.leht.u, ni = jaga > 1 ? .25 : 0;
    gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST); gl.useProgram(P.leht.p); gl.bindFramebuffer(gl.FRAMEBUFFER, fb.leht); seo(0, tv); seo(1, tn || tx.must); seo(2, tk || tx.must);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, V, 0); gl.viewport(0, 0, w, h); gl.uniform4f(u.uSee, 0, o.osad ? 2 : k ? 1 : 0, ni / w, ni / h); gl.uniform1f(u.uEel, !v.close && !v.getContext ? eel : 0); tais();
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, N, 0); gl.viewport(0, 0, w2, h2); if (n) { gl.uniform4f(u.uSee, 1, o.osad ? 2 : k ? 1 : 0, ni / w2, ni / h2); tais(); } else { gl.clearColor(.5, .72, .04, 0); gl.clear(gl.COLOR_BUFFER_BIT); }
    kustuta(tv, tn, tk); if (o.mip) { seo(0, V); gl.generateMipmap(gl.TEXTURE_2D); seo(0, N); gl.generateMipmap(gl.TEXTURE_2D); }
    const malu = (w * h + w2 * h2) * 4 * (o.mip ? 1.33 : 1); M.info.malu += malu; return { V, N, w: vw, h: vh, malu, id: 0 };
  }
  const lehed = [null], uusLeht = l => { let i = 1; while (i < lehed.length && lehed[i]) i++; lehed[i] = l; l.id = i; return l; }, vabastaLeht = l => { if (!l) return; kustuta(l.V, l.N); if (l.id) lehed[l.id] = null; M.info.malu -= l.malu; };
  const dprSuur = () => Math.min(kv.dpr, G.devicePixelRatio || 1) >= 1.5;
  async function votaPakk(p, jaga) {
    const q = { p, lehed: [] }, kinni = (...b) => { for (const x of b) if (x && x.close) x.close(); };
    try { for (const l of p.lehed || []) { const [v, n, k] = await Promise.all([pilt(l.v), pilt(l.n), pilt(l.m || l.k)]); if (labi || kadunud) return null; const x = uusLeht(leheks(v, n, k, jaga, { mip: !dprSuur(), osad: !!l.m })); x.osad = !!l.m; q.lehed.push(x); kinni(v, n, k); } } catch (e) { q.lehed.forEach(vabastaLeht); throw e; }
    return q;
  }
  /* Videomälu eelarve: kui pakid ei mahu, vähendame suuremaid enne; kangelane, tema peakate ja relv (k_, p_, r_) jäävad kõige kauem teravaks. Tagastab iga paki jagaja (1 … 2). */
  const paku = p => { const k = p.ns || 1; let m = 0; for (const l of p.lehed || []) m += (l.w || 0) * (l.h || 0) * 4 * (1 + k * k); return m * (dprSuur() ? 1 : 1.33); };
  function mahuta(ids) {
    const piir = kvNimi === 'korge' ? 620e6 : puude ? 190e6 : 420e6, Q = ids.map(id => ({ id, m: paku(R.pakid[id]), j: kv.pool ? 2 : 1, k: /^(S_)?[krp]_/.test(id) ? 5 : 1 })), suurus = q => q.m / (q.j * q.j); let s = M.info.malu; for (const q of Q) s += suurus(q);
    while (s > piir) { let v = null; for (const q of Q) if (q.j < 2 && (!v || suurus(q) / q.k > suurus(v) / v.k)) v = q; if (!v) break; s -= suurus(v); v.j = Math.min(2, v.j * 1.19); s += suurus(v); } return new Map(Q.map(q => [q.id, q.j]));
  }
  /* Pinna- ja seinapakid laeb mootor ise: 1 ja 2 kohe, teise saare 3 alles siis, kui teise saare ala küsib nime, mida seni laetud pakkides ei ole. Loojasaarel seda ei juhtu, nii et seal kulu ei kasva.
     Kui pakki või nime veel ei ole, joonistab mootor asenduspinna (mootor-tekstuurid.js). */
  const PINNAD0 = ['pinnad1', 'pinnad2', 'seinad1', 'seinad2'], pinnaTood = {}, laePinnapakk = id => pinnaTood[id] || (pinnaTood[id] = R.pakid[id] ? Promise.resolve() : R.lae([(R.kunstiTee || 'rpg/kunst/') + id + '.js']).catch(() => 0)), laePinnad = () => Promise.all(PINNAD0.map(laePinnapakk));
  const talvine = a => (a.pinnad || []).includes('jaa') && !pinnaPakk('pinnad', 'jaa') && laePinnapakk('pinnad5'), teineSaar = a => (a.saar || (R.maailm && R.maailm.saar ? R.maailm.saar(a.id) : 1)) === 2 || paevaneAla(a), laeSaarePinnad = async a => { await talvine(a); if (teineSaar(a)) for (const liik of ['pinnad', 'seinad']) for (const nr of [3, 4]) if ((a[liik] || []).some(n => n && !pinnaPakk(liik, n))) await laePinnapakk(liik + nr); };
  const pinnaPakk = (liik, nimi) => { let r = null; for (const id in R.pakid) { const q = R.pakid[id][liik]; if (q && q[nimi]) r = q[nimi]; } return r; };
  async function avaPinnad(ala) {
    const o = { pinnad: {}, seinad: {} }; await laePinnad(); await laeSaarePinnad(ala); await Promise.all(['pinnad', 'seinad'].map(liik => Promise.all((ala[liik] || []).map(async nimi => { const e = pinnaPakk(liik, nimi); if (!e) return; try { const [v, n, k] = await Promise.all([pilt(e.v), pilt(e.n), pilt(e.k)]); o[liik][nimi] = [v, n, k]; } catch (x) { console.warn('Taevaraud: pind ' + nimi + ' ei avanenud'); } })))); return o;
  }
  /* Pakk videomällu; sama pakki ei avata kaks korda korraga. Kui pakk vahepeal vabastati, visatakse pildid ära. */
  const tood = new Map();
  function avaPakk(id, jaga) {
    let t = tood.get(id); if (!t) { t = (async () => { try { const q = await votaPakk(R.pakid[id], jaga); if (q) q.id = id; if (q && ootel.has(id) && !pakid.has(id)) pakid.set(id, q); else if (q) q.lehed.forEach(vabastaLeht); return true; } catch (e) { console.warn('Taevaraud: pakk ' + id + ' ei avanenud: ' + e.message); return false; } finally { tood.delete(id); } })(); tood.set(id, t); } return t;
  }
  const laadib = new Set(); M.asendatud = {};      // laadib: pakid, mis on alles teel (neid ei joonista); asendatud: nimed, millele pilti ei leidunud (testid vaatavad)
  M.lae = async (ids, edeneb) => {
    const koik = (ids || []).filter((x, i, m) => m.indexOf(x) === i); let n = 0, uusi = false; const anna = () => { if (edeneb) edeneb(koik.length ? n / (koik.length * 2) : 1); }; for (const id of koik) { ootel.add(id); laadib.add(id); } anna();
    const rida = tegu => { const j = koik.slice(), t = async () => { while (j.length && !labi) { await tegu(j.shift()); n++; anna(); } }; return Promise.all([t(), t(), t()]); };
    try {
      await Promise.all([laePinnad(), rida(async id => { if (!R.pakid[id]) { try { await R.lae([(R.kunstiTee || 'rpg/kunst/') + id + '.js']); } catch (e) { /* pakki ei ole: joonistame asenduse */ } } })]); if (labi) return;
      const J = mahuta(koik.filter(id => R.pakid[id] && !pakid.has(id)));
      await rida(async id => { for (let k = 0; k < 2 && R.pakid[id] && !pakid.has(id) && !labi && !kadunud; k++) if (!await avaPakk(id, J.get(id) || 1)) break; if (J.has(id) && pakid.has(id) && R.pakid[id].nimed) uusi = true; });
    } finally { for (const id of koik) laadib.delete(id); }
    if (uusi) uuedPildid();
  };
  /* Asjade pildid muutusid: nimede vahemälu tühjaks ja ala uuesti kokku. Tegelaste ja relvade pakid seda ei vaja. */
  const uuedPildid = () => { for (const r of kaadrimalu.values()) if (r && r.asendus && r.l) { vabastaLeht(r.l); r.l = null; } kaadrimalu.clear(); if (A) A.uuenda = true; };
  M.vabasta = ids => { let n = 0; for (const id of ids || []) { ootel.delete(id); const q = pakid.get(id); if (!q) continue; q.lehed.forEach(vabastaLeht); pakid.delete(id); if (q.p.nimed) n++; } if (n) uuedPildid(); };

  /* ================= Kaadrid ================= */
  const kaadrimalu = new Map(), ajutK = { l: null, w: 0, h: 0, ox: 0, oy: 0, u0: 0, v0: 0, u1: 0, v1: 0 };
  function votaKaader(q, i, siia) { const f = q.p.f, o = i * 7, l = q.lehed[f[o]], s = 1 / (q.p.s || 2), a = siia || ajutK; if (!l) return null; a.l = l; a.w = f[o + 3] * s; a.h = f[o + 4] * s; a.ox = f[o + 5] * s; a.oy = f[o + 6] * s; a.u0 = f[o + 1] / l.w; a.v0 = f[o + 2] / l.h; a.u1 = (f[o + 1] + f[o + 3]) / l.w; a.v1 = (f[o + 2] + f[o + 4]) / l.h; return a; }
  function pakist(q, nimed) { if (q && q.p.nimed && q.lehed.length) for (const n of nimed) { const a = q.p.nimed[n]; if (a) { const r = votaKaader(q, a.i, {}); if (!r) continue; r.n = a.n || 1; r.kps = a.kps || 8; r.i = a.i; r.q = q; r.leegid = a.leegid || null; r.kuma = Array.isArray(a.kuma) && a.kuma.length > 2 ? a.kuma : null; return r; } } return null; }
  function otsi(nimed, eelis) { const e = pakist(pakid.get(eelis), nimed); if (e) return e; for (const q of pakid.values()) { const r = pakist(q, nimed); if (r) return r; } return null; }
  function asendus(nimi, d) { const k = '?' + nimi; let r = kaadrimalu.get(k); if (!r) { M.asendatud[nimi] = 1; const a = T.asenduskuju(nimi, d); r = { l: uusLeht(leheks(a.v, a.n, null, 1)), w: a.w, h: a.h, ox: a.ox, oy: a.oy, u0: 0, v0: 0, u1: 1, v1: 1, n: 1, kps: 1, i: 0, q: null, asendus: true }; kaadrimalu.set(k, r); } return r; }
  /* Maas lebav leid: eseme ikoon või arvutatud pilt */
  function leiuKaader(o) {
    let n = o.taaler ? 'taaler' + (o.taaler > 150 ? 3 : o.taaler > 30 ? 2 : 1) : o.jook ? 'jook_' + o.jook : ''; if (!n && o.ese && R.loot && R.loot.ikoon) { try { n = R.loot.ikoon(o.ese) || ''; } catch (e) { n = ''; } } const k = '*' + (n || 'pamp'); if (kaadrimalu.has(k)) return kaadrimalu.get(k); let r = n ? (n === 'jook_elu' && otsi(['ollekapp'], 'ikoonid6')) || otsi([n], 'ikoonid') : null;
    if (!r) { const kk2 = '*?' + (o.taaler || o.jook ? n : 'pamp'); r = kaadrimalu.get(kk2); if (!r) { const a = T.leid(o.taaler || o.jook ? n : 'pamp'); r = { l: uusLeht(leheks(a.v, a.n, null, 1)), w: a.w, h: a.h, ox: a.ox, oy: a.oy, u0: 0, v0: 0, u1: 1, v1: 1, n: 1, kps: 1, i: 0, q: null, asendus: true }; kaadrimalu.set(kk2, r); } } kaadrimalu.set(k, r); return r;
  }
  /* Asja pilt nime, variandi, suuna ja oleku järgi. Katkise asja pilt võib puududa: siis null (ei joonistata). */
  function asjaKaader(a) {
    const [d, alus, nr] = asjaDef(a.p), v = nr || (d.v > 1 ? piira(a.v | 0 || 1, 1, d.v) : a.v || 1), s = a.s || (d.s ? 'x' : ''), o = a.olek || (d.o ? d.o[0] : ''), k = alus + '|' + v + '|' + s + '|' + o; if (kaadrimalu.has(k)) return kaadrimalu.get(k);
    const n = [], b = [alus + v, alus], c = []; if (s && o) c.push('_' + s + '_' + o, '_' + o + '_' + s); if (o) c.push('_' + o); if (o === 'katki' && !(d.o && d.o.includes('katki'))) { for (const y of c) for (const x of b) n.push(x + y); const r0 = otsi(n, d.pakk); kaadrimalu.set(k, r0); return r0; } if (s) c.push('_' + s); c.push(''); for (const y of c) for (const x of b) n.push(x + y);
    const r = otsi(n, d.pakk) || asendus(alus + (d.v > 1 ? v : '') + (s ? '_' + s : ''), s === 'y' && d.a ? Object.assign({}, d, { a: [d.a[1], d.a[0]] }) : d); kaadrimalu.set(k, r); return r;
  }

  /* ================= Ala ================= */
  /* Kaugus lähima varjajani (m), 4 mõõtu meetri kohta; seina sees negatiivne. Sellest tulevad pehmed varjud, vaatejoon ja nurkade tumenemine. */
  function sdfiks(w, h, blokk, ringid, kastid) {
    const S = 4, W2 = w * S, H2 = h * S, LOP = 1e9, v = new Float32Array(W2 * H2), sees = new Float32Array(W2 * H2), n = Math.max(W2, H2), f = new Float32Array(n), d = new Float32Array(n), a = new Int32Array(n), z = new Float32Array(n + 1);
    const rida = m => { let k = 0; a[0] = 0; z[0] = -LOP; z[1] = LOP; for (let q = 1; q < m; q++) { let s; do { const r = a[k]; s = (f[q] + q * q - f[r] - r * r) / (2 * q - 2 * r); } while (s <= z[k] && --k > -1); k++; a[k] = q; z[k] = s; z[k + 1] = LOP; } k = 0; for (let q = 0; q < m; q++) { while (z[k + 1] < q) k++; d[q] = (q - a[k]) * (q - a[k]) + f[a[k]]; } };
    const teisenda = g => { for (let x = 0; x < W2; x++) { for (let y = 0; y < H2; y++) f[y] = g[y * W2 + x]; rida(H2); for (let y = 0; y < H2; y++) g[y * W2 + x] = d[y]; } for (let y = 0; y < H2; y++) { for (let x = 0; x < W2; x++) f[x] = g[y * W2 + x]; rida(W2); for (let x = 0; x < W2; x++) g[y * W2 + x] = d[x]; } };
    for (let y = 0; y < H2; y++) for (let x = 0; x < W2; x++) { const b = blokk[(y >> 2) * w + (x >> 2)]; v[y * W2 + x] = b ? 0 : 1e6; sees[y * W2 + x] = b ? 1e6 : 0; }
    teisenda(v); teisenda(sees); for (let i = 0; i < v.length; i++) v[i] = piira((v[i] > 0 ? Math.sqrt(v[i]) - .5 : -(Math.sqrt(sees[i]) - .5)) / S, -2, 6);
    const lahedal = (x, y, r, g) => { const x0 = Math.max(0, Math.floor((x - r) * S)), x1 = Math.min(W2 - 1, Math.ceil((x + r) * S)), y0 = Math.max(0, Math.floor((y - r) * S)), y1 = Math.min(H2 - 1, Math.ceil((y + r) * S)); for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) { const q = g((i + .5) / S - x, (j + .5) / S - y), o = j * W2 + i; if (q < v[o]) v[o] = q; } };
    for (const c of ringid) lahedal(c[0], c[1], c[2] + 5, (dx, dy) => Math.hypot(dx, dy) - c[2]);
    for (const c of kastid) lahedal(c[0], c[1], Math.max(c[2], c[3]) + 5, (dx, dy) => { const p = Math.abs(dx) - c[2], q = Math.abs(dy) - c[3]; return Math.hypot(Math.max(p, 0), Math.max(q, 0)) + Math.min(Math.max(p, q), 0); });
    return { v, W: W2, H: H2 };
  }
  /* Kaugus veepiirist (vees +); laudteel ja veeta alal −9 */
  const kaldaAt = (x, y) => { const q = A.kallas; if (!q || q.W < 2) return -9; const i = (piira((y * 4) | 0, 0, q.H - 1) * q.W + piira((x * 4) | 0, 0, q.W - 1)) * 2; return q.v[i + 1] ? -9 : q.v[i]; };
  const sdfAt = (x, y) => { const q = A.sdf, i = piira((x * 4) | 0, 0, q.W - 1), j = piira((y * 4) | 0, 0, q.H - 1); return q.v[j * q.W + i]; };
  /* Mis on ruudul mootori jaoks: sein, kinnine ruut, tühjus, vesi või vaba. Lõhutud tünn (madal takistus) maailma ei muuda, avatud uks muudab.
     Tagastab muutunud ruutude piirid või nulli. */
  function muutused() {
    const t = A.ala.tokk, q = A.ala.sein, k = A.klass, w = A.w; let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1; for (let i = 0; i < A.n; i++) { const c = q && q[i] ? 10 + q[i] : t[i] === 1 ? 1 : t[i] === 4 ? 2 : t[i] === 3 ? 3 : 0; if (c === k[i]) continue; k[i] = c; const x = i % w, y = (i / w) | 0; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } return x1 < 0 ? null : [x0, y0, x1 + 1, y1 + 1];
  }

  M.ala = ala => {
    if (labi) return Promise.resolve(false); vabastaAla(true); const w = ala.w, h = ala.h, n = w * h; A = { ala, w, h, n, klass: new Uint8Array(n), spr: [], uuenda: false, vaadeldud: -1, esimene: true };
    A.valge = !!(ala.ilm && ala.ilm.toon === 'paev' && !ala.sees); M.nahtud = ala.nahtud && ala.nahtud.length === n ? ala.nahtud : new Uint8Array(n); A.teada = new Uint8Array(n); for (let i = 0; i < n; i++) A.teada[i] = M.nahtud[i] ? 255 : 0;
    A.paev = paevaneAla(ala); A.suur = null; pv.k = -1; pv.toon = null; pv.vx = pv.vy = pv.ux = pv.uy = 0; for (const q of pv.koht) q.id = 0;
    A.praegu = new Int32Array(n).fill(-1); A.ajaN = new Float32Array(n).fill(-99); A.silmX = A.silmY = -99; A.jarg = 0; A.seinH = new Float32Array(n); A.seinS = new Float32Array(n); A.seinKoht = ala.seinaH || 2.6; vis.clear(); olL.length = 0; if (fx) fx.puhasta(); pime = 1; return valmista(A);
  };
  /* Avab ala pinnad ja ehitab siis maailma. Kuni see kestab, on pilt must; pärast hajub pimedus. */
  async function valmista(B) { let o = null; try { o = await avaPinnad(B.ala); } catch (e) { o = { pinnad: {}, seinad: {} }; } if (labi || kadunud || A !== B) return false; if (B.paev) paevased(); valiP(); if (fx && fx.alaks) fx.alaks(B.ala); if (!B.paev && teineSaar(B.ala)) { if (fx && fx.voruks) fx.voruks(); M.ette(); } if (kadunud) return false; B.pildid = o; ehitaAla(); for (const l of [o.pinnad, o.seinad]) for (const n in l) for (const b of l[n]) if (b && b.close) b.close(); B.pildid = null; B.valmis = true; return true; }
  let pime = 0, laeb = 0;
  function vabastaAla(koik) { if (!A || kadunud) return; kustuta(A.tPind, A.tTeada, A.tSdf, A.tKuu, A.tVesi, A.tLomp); A.tLomp = null; A.suur = null; A.tPind = null; if (koik) { kustuta(A.tPV, A.tPN, A.tSV, A.tSN); A.tPV = null; } }
  /* Pinnad või seinad ühte massiivtekstuuri; puuduv pind arvutatakse */
  function kihid(nimed, liik, W0, H0) {
    const n = Math.max(1, nimed.length), j = kv.pool ? 2 : 1, w = W0 / j | 0, h = H0 / j | 0, o = { kihte: n, mip: true, korda: true }, V = tekstuur(gl.SRGB8_ALPHA8, w, h, o), N = tekstuur(gl.RGBA8, w, h, o); gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST);
    for (let i = 0; i < n; i++) {
      let s = null, oma = false; const im = A.pildid && A.pildid[liik][nimed[i]]; if (im && im[0]) s = leheks(im[0], im[1], im[2], 1); else { const a = T.asenduspind(nimed[i] || 'muld', liik === 'seinad'); s = { V: baidid(a.W, a.H, a.v), N: baidid(a.W, a.H, a.n) }; oma = true; }
      gl.useProgram(P.kopeeri.p); gl.bindFramebuffer(gl.FRAMEBUFFER, fb.kiht); gl.viewport(0, 0, w, h); seo(0, s.V); seo(1, s.N);
      gl.framebufferTextureLayer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, V, 0, i); gl.uniform1f(P.kopeeri.u.uSee, oma ? 2 : 0); tais(); gl.framebufferTextureLayer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, N, 0, i); gl.uniform1f(P.kopeeri.u.uSee, 1); tais(); kustuta(s.V, s.N); if (!oma) M.info.malu -= s.malu;
    }
    for (const t of [V, N]) { seo(0, t, gl.TEXTURE_2D_ARRAY); gl.generateMipmap(gl.TEXTURE_2D_ARRAY); } return [V, N];
  }
  /* Tühjuse ja seinte all põrandat ei ole: muidu paistaks see avastamata seina kohalt läbi */
  function pindTyhjata(a) {
    const p = new Uint8Array(a.pind), { w, h, n } = A, laud = i => A.omad[a.pind[i] * 4 + 3] > .5;
    // laudade suund (bitt 8): kitsal laudteel on lauad risti käiguga, laial platsil ja toas jooksevad kõik ühtepidi
    if (!a.sees) { const L = new Uint8Array(n), K = new Uint8Array(n), jupid = (V, m, k, S, T) => { for (let j = 0; j < k; j++) for (let i = 0; i < m;) { if (!laud(j * T + i * S)) { i++; continue; } let e = i; while (e < m && laud(j * T + e * S)) e++; for (let q = i; q < e; q++) V[j * T + q * S] = Math.min(255, e - i); i = e; } }; jupid(L, w, h, 1, w); jupid(K, h, w, w, 1); for (let i = 0; i < n; i++) if (Math.min(L[i], K[i]) <= 3 && K[i] > L[i]) p[i] |= 8; }
    for (let i = 0; i < n; i++) if ((a.sees && a.tokk[i] === 4) || (a.sein && a.sein[i])) p[i] = 255; return p;
  }
  /* Kaldajoon: kaugus veepiirist meetrites (vees +, kuival −), neli näitu ruudu kohta. Ruutude trepp silutakse sujuvaks jooneks;
     seina ja vee kohal seisva laudtee all jätkub see, mis on kõrval. ala.uputus: vesi on tulnud põrandale, lauad on siis kallas ise. */
  function kaldajoon(a) {
    const { w, h, n } = A, Q = 4, W2 = w * Q, H2 = h * Q, m = W2 * H2, M0 = new Int8Array(n), J = new Int32Array(n); let a0 = 0, a1 = 0;
    for (let i = 0; i < n; i++) { const o = a.pind[i] * 4; M0[i] = (a.sein && a.sein[i]) || (a.sees && a.tokk[i] === 4) || (!a.uputus && A.omad[o + 3] > .5) ? -1 : A.omad[o + 2] > .5 ? 1 : 0; if (M0[i] >= 0) J[a1++] = i; }
    const jargmine = (j, v) => { if (M0[j] < 0) { M0[j] = v; J[a1++] = j; } }; while (a0 < a1) { const i = J[a0++], x = i % w, v = M0[i]; if (x) jargmine(i - 1, v); if (x < w - 1) jargmine(i + 1, v); if (i >= w) jargmine(i - w, v); if (i + w < n) jargmine(i + w, v); }
    const R0 = 5, s = a.uputus ? 2.2 : 1.7, G2 = new Float32Array(R0 * 2 + 1), u = new Float32Array(m), v = new Float32Array(m), d = new Float32Array(m); let g = 0; for (let k = -R0; k <= R0; k++) g += G2[k + R0] = Math.exp(-k * k / (2 * s * s)); for (let k = 0; k < G2.length; k++) G2[k] /= g;
    const rida = new Float32Array(W2); for (let y = 0; y < h; y++) { for (let x = 0; x < W2; x++) { let q = 0; for (let k = -R0; k <= R0; k++) q += G2[k + R0] * (M0[y * w + (piira(x + k, 0, W2 - 1) >> 2)] > 0 ? 1 : 0); rida[x] = q; } for (let j = 0; j < Q; j++) u.set(rida, (y * Q + j) * W2); }
    for (let y = 0; y < H2; y++) for (let k = -R0; k <= R0; k++) { const j = piira(y + k, 0, H2 - 1) * W2, q = G2[k + R0], i = y * W2; for (let x = 0; x < W2; x++) v[i + x] += q * u[j + x]; }
    // kaugus: serva kõrval silutud pildi kallaku järgi, kaugemal samm-sammult edasi
    for (let y = 0; y < H2; y++) for (let x = 0; x < W2; x++) { const i = y * W2 + x, q = v[i] - .5, l = v[x ? i - 1 : i], r = v[x < W2 - 1 ? i + 1 : i], t = v[y ? i - W2 : i], b = v[y < H2 - 1 ? i + W2 : i]; d[i] = (l - .5) * q <= 0 || (r - .5) * q <= 0 || (t - .5) * q <= 0 || (b - .5) * q <= 0 ? Math.min(1, Math.abs(q) / Math.max(.02, Math.hypot(r - l, b - t) * .5)) : 1e3; }
    for (let y = 0; y < H2; y++) for (let x = 0; x < W2; x++) { const i = y * W2 + x; let q = d[i]; if (x) q = Math.min(q, d[i - 1] + 1); if (y) { q = Math.min(q, d[i - W2] + 1); if (x) q = Math.min(q, d[i - W2 - 1] + J2); if (x < W2 - 1) q = Math.min(q, d[i - W2 + 1] + J2); } d[i] = q; }
    for (let y = H2 - 1; y >= 0; y--) for (let x = W2 - 1; x >= 0; x--) { const i = y * W2 + x; let q = d[i]; if (x < W2 - 1) q = Math.min(q, d[i + 1] + 1); if (y < H2 - 1) { q = Math.min(q, d[i + W2] + 1); if (x) q = Math.min(q, d[i + W2 - 1] + J2); if (x < W2 - 1) q = Math.min(q, d[i + W2 + 1] + J2); } d[i] = q; }
    for (let i = 0; i < m; i++) d[i] = v[i] > .5 ? Math.min(6, d[i] / Q) : -Math.min(3, d[i] / Q); const o = new Float32Array(m * 2); for (let i = 0; i < m; i++) { o[i * 2] = d[i]; const j = ((i / W2) >> 2) * w + ((i % W2) >> 2); o[i * 2 + 1] = !a.uputus && A.omad[a.pind[j] * 4 + 3] > .5 ? 1 : 0; } return { v: o, W: W2, H: H2 };
  }
  function r8(w, h, a) { const t = tekstuur(gl.R8, w, h); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, w, h, gl.RED, gl.UNSIGNED_BYTE, a); return t; }
  function ehitaAla(koht) {
    const a = A.ala, { w, h, n } = A; A.uuenda = false; if (!koht) muutused(); if (A.tPind) vabastaAla();
    A.omad = new Float32Array(32); A.omad2 = new Float32Array(32); A.vesi = -1; A.kuma = 0; A.jalad = a.jaljed && a.jaljed.length ? a.jaljed : null; A.talv = (!a.sees && a.ilm && a.ilm.talv) || 0; A.lumi = new Float32Array(8).fill(1); A.serv = new Float32Array([-1, -1, a.sees ? 1 : 0, A.talv && a.ilm.lumi ? 1 : 0]);
    a.pinnad.forEach((nimi, i) => { if (i > 7) return; if (nimi in LUMEL) A.lumi[i] = LUMEL[nimi]; const o = OMAD[nimi] || {}, p = R.PINNAD && R.PINNAD[nimi], v = p && p.vesi ? 1 : 0; A.omad.set([o.kova ? 1 : 0, o.laik || 0, v, o.lauad ? 1 : 0], i * 4); A.omad2.set([o.rohi || 0, o.eelis || 0, o.vah == null ? .7 : o.vah, o.vaod ? 1 : 0], i * 4); if (v) { A.vesi = nimi === 'rabavesi' ? 1 : Math.max(A.vesi, 0); if (A.serv[1] < 0) A.serv[1] = i; } if (o.lauad && a.uputus && A.serv[0] < 0) A.serv[0] = i; if (nimi === 'taevapind') A.kuma = 1; }); if (A.vesi >= 0) A.kuma = 0;
    A.tPind = tekstuur(gl.R8UI, w, h, { lahim: true }); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, w, h, gl.RED_INTEGER, gl.UNSIGNED_BYTE, pindTyhjata(a)); A.tTeada = r8(w, h, A.teada);
    if (A.pildid || !A.tPV) { kustuta(A.tPV, A.tPN, A.tSV, A.tSN); [A.tPV, A.tPN] = kihid(a.pinnad, 'pinnad', 512, 512); [A.tSV, A.tSN] = kihid(a.seinad && a.seinad.length ? a.seinad : ['kryptsein'], 'seinad', 512, 332); }
    // kaugus kaldajoonest annab vee sügavuse, märja ääre ja vahu
    if (!koht || !A.kallas) { A.kallas = A.vesi >= 0 ? kaldajoon(a) : { v: new Float32Array([-9, 0]), W: 1, H: 1 }; A.vesiRuut = new Uint8Array(n); if (A.vesi >= 0) for (let i = 0; i < n; i++) A.vesiRuut[i] = A.omad[a.pind[i] * 4 + 2] > .5 ? 1 : 0; } { const q = A.kallas; A.tVesi = tekstuur(gl.RG16F, q.W, q.H); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, q.W, q.H, gl.RG, gl.FLOAT, q.v); }
    // vihmas: lompide kaart, kaks pikslit meetri kohta. Vesi koguneb teele ja paljale maale, muru neelab selle ära
    A.lompe = !!(a.ilm && a.ilm.sadu === 'vihm' && !a.sees); if (A.lompe) { const K = 2, W = w * K, H = h * K; if (!A.lompV) A.lompV = lombid(a, K); A.tLomp = tekstuur(gl.R8, W, H); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, W, H, gl.RED, gl.UNSIGNED_BYTE, A.lompV); }
    if (!koht) ehitaAsjad();
    // varjajad: seinad, majad ja jämedad tüved
    const blokk = A.blokk = new Uint8Array(n), valgusV = new Uint8Array(n), ringid = [], kastid = []; for (let i = 0; i < n; i++) if (a.tokk[i] === 1 && (a.sees || (a.sein && a.sein[i]))) blokk[i] = valgusV[i] = 1;
    if (!a.sees) for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; if (a.tokk[i] !== 1 || blokk[i]) continue; let sygav = 1; for (let q = 0; q < 4; q++) { const X = x + (q === 0) - (q === 1), Y = y + (q === 2) - (q === 3); if (X >= 0 && Y >= 0 && X < w && Y < h && a.tokk[Y * w + X] !== 1) sygav = 0; } if (sygav) blokk[i] = valgusV[i] = 1; }      // tiheda metsa või maja sisemus
    for (const h of a.majad || []) for (const [x0, y0, x1, y1] of h.seinad) { kastid.push([(x0 + x1) / 2, (y0 + y1) / 2, (x1 - x0) / 2, (y1 - y0) / 2]); for (let y = Math.floor(y0 + .3); y < y1 - .3; y++) for (let x = Math.floor(x0 + .3); x < x1 - .3; x++) if (x >= 0 && y >= 0 && x < w && y < A.h) blokk[y * w + x] = 1; }
    for (const s of A.spr) if (s.d.b && !s.toas && !s.katus) { if (s.a) { const q = s.a; kastid.push([s.x, s.y, q[0] / 2, q[1] / 2]); for (let y = Math.ceil(s.y - q[1] / 2 - .1); y < Math.floor(s.y + q[1] / 2 + .1); y++) for (let x = Math.ceil(s.x - q[0] / 2 - .1); x < Math.floor(s.x + q[0] / 2 + .1); x++) if (x >= 0 && y >= 0 && x < w && y < h) { blokk[y * w + x] = 1; if (!(a.sein && a.sein[y * w + x])) valgusV[y * w + x] = 0; } } else { ringid.push([s.x, s.y, s.r * s.m]); const i = Math.floor(s.y) * w + Math.floor(s.x); if (!(a.sein && a.sein[i])) blokk[i] = valgusV[i] = 0; } }
    const q = sdfiks(w, h, valgusV, ringid, kastid); A.sdf = q; A.tSdf = tekstuur(gl.R16F, q.W, q.H); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, q.W, q.H, gl.RED, gl.FLOAT, q.v);
    // seinaruudud, mida üldse näha võib: põrand on kuni nelja ruudu kaugusel
    A.seinad = new Uint8Array(n); const lahti = i => !(a.sein && a.sein[i]); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; if (lahti(i)) continue; let on = 0; for (let j = -4; j <= 4 && !on; j++) for (let k = -4; k <= 4; k++) { const X = x + k, Y = y + j; if (X >= 0 && Y >= 0 && X < w && Y < h && lahti(Y * w + X)) { on = 1; break; } } A.seinad[i] = on; }
    ehitaTornid(); ehitaKuuvari(); ehitaValgused(); A.silmX = -99; A.seinUus = true;
    // maapinna tükid: ukse avanemisel teeme uuesti ainult need, mis on selle lähedal
    if (!koht) { tykid.kaart.clear(); tykid.voti.fill(-1); tykid.kasutatud.fill(0); } else { const [x0, y0, x1, y1] = koht, V = 90, X0 = (x0 + y0) * PX - V, X1 = (x1 + y1) * PX + V, Y0 = (x0 - y1) * PY - V, Y1 = (x1 - y0) * PY + V; for (let k = 0; k < tykid.n; k++) { const v = tykid.voti[k]; if (v < 0) continue; const i = (v % 4096) * TK, j = (Math.floor(v / 4096) - 512) * TK; if (i < X1 && i + TK > X0 && j < Y1 && j + TK > Y0) { tykid.kaart.delete(v); tykid.voti[k] = -1; tykid.kasutatud[k] = 0; } } }
  }

  /* ---------- Liikumatud asjad: iga asja kohta valmis eksemplarid (suurel majal veeruribad) ---------- */
  function eksemplarid(k, x, y, z, m, peegel, a, d) {
    const X = (x + y) * PX, Y = (x - y) * PY - z * PZ, w = k.w * m, h = k.h * m, x0 = X + (peegel ? -(k.ox + k.w) : k.ox) * m, y0 = Y + k.oy * m, u0 = peegel ? k.u1 : k.u0, u1 = peegel ? k.u0 : k.u1, D = x - y, suur = a && a[0] + a[1] > 1.7, o = [], seeme = (((x * 7.13 + y * 3.71) % 1) + 1) % 1;
    const r = a ? 0 : (d.r || 0) * m, ln = suur ? .55 : (d.b ? r + .28 : Math.min(.3, r * .5 + .06)) * J2, sn = d.m ? -.3 : suur ? .12 : .6, tl = d.t ? (d.h > 2 ? 1 : .55) : 0;
    const aar = tl && !suur ? 4 : 0, ax = aar * k.w * m / ((k.u1 - k.u0) * k.l.w), ay = aar * k.h * m / ((k.v1 - k.v0) * k.l.h), au = aar / k.l.w * (peegel ? -1 : 1), av = aar / k.l.h, uus = (p, q, up, uq, dl, dr, lw) => { const e = new Float32Array(SF); e.set([p - ax, y0 - ay, q - p + ax * 2, h + ay * 2, up - au, k.v0 - av, uq + au, k.v1 + av, dl, dr, peegel ? 8 : 0, tl, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, seeme, ln, sn, lw, 1, 0, 0, aar, 0]); o.push(e); };
    if (!suur) { uus(x0, x0 + w, u0, u1, D, D, d.h > 2.2 && !a ? .4 : .55); return o; }
    // suur jalgealune: sügavus on igal veerul oma („telk", mille tipp on vaatajapoolne nurk)
    const minX = x - a[0] / 2, maxX = x + a[0] / 2, minY = y - a[1] / 2, maxY = y + a[1] / 2, sl = minX + minY, sk = maxX + minY, sr = maxX + maxY, telk = q => { q = piira(q, sl, sr); return Math.min(q - 2 * minY, 2 * maxX - q); }, L = [x0]; for (const q of [sl, sk, sr]) { const v = q * PX; if (v > x0 + 6 && v < x0 + w - 6) L.push(v); } L.push(x0 + w);
    const J = d.joon, joonel = J && (q => { for (let i = 1; i < J.length; i++) { const p = J[i - 1], r = J[i], s0 = x + y + p[0] + p[1], s1 = x + y + r[0] + r[1]; if (q > s1 && i < J.length - 1) continue; const f = piira((q - s0) / Math.max(.01, s1 - s0), 0, 1); return x - y + sega(p[0] - p[1], r[0] - r[1], f); } });
    const jaotus = [L[0]]; for (let i = 1; i < L.length; i++) { const t = Math.max(1, Math.round((L[i] - L[i - 1]) / 42)); for (let j = 1; j <= t; j++) jaotus.push(sega(L[i - 1], L[i], j / t)); }
    for (let i = 1; i < jaotus.length; i++) { const p = jaotus[i - 1], q = jaotus[i]; uus(p, q, sega(u0, u1, (p - x0) / w), sega(u0, u1, (q - x0) / w), (joonel || telk)(p / PX), (joonel || telk)(q / PX), 1); } if (d.veest) for (const e of o) e[10] += 64; return o;
  }
  const telgi = (s, q) => { const a = s.a, x = s.x + a[0] / 2, y = s.y - a[1] / 2; q = piira(q, x - a[0] + y, x + y + a[1]); return Math.min(q - 2 * y, 2 * x - q); };
  function asjast(o, liik) {
    const [d, alus] = asjaDef(o.p), m = o.m || 1, k = asjaKaader(o); if (!k) return null; const ay = d.a && (o.s === 'y') !== !!o.peegel ? [d.a[1], d.a[0]] : d.a, a = ay ? [ay[0] * m, ay[1] * m] : null, peegel = o.peegel ? 1 : 0, z = o.z || 0, suur = !!(a && a[0] + a[1] > 1.7), X = (o.x + o.y) * PX, Y = (o.x - o.y) * PY - z * PZ;
    const s = { o, d, alus, x: o.x, y: o.y, z, m, a, r: d.r || 0, k, peegel, plokid: eksemplarid(k, o.x, o.y, z, m, peegel, a, d), lame: !!d.m, labS: 0, sein: -1, liik, valge: 0, suur, esile: false, olek: '', nahtus: 0, korge: (d.h || 1) * m > 2.2 && !d.m, key: suur ? (o.x + a[0] / 2) - (o.y - a[1] / 2) : o.x - o.y };
    s.bx0 = X + (peegel ? -(k.ox + k.w) : k.ox) * m; s.bx1 = s.bx0 + k.w * m; s.by0 = Y + k.oy * m; s.by1 = s.by0 + k.h * m;
    // seina küljes või ääres: kaob, kui sein tema taga madalaks läheb
    if (d.s && !EI_SEINAL[alus] && A.ala.sein) { const px = Math.floor(o.s === 'y' ? o.x - (a ? a[0] / 2 : 0) - .45 : o.x), py = Math.floor(o.s === 'y' ? o.y : o.y + (a ? a[1] / 2 : 0) + .45), i = py * A.w + px; if (px >= 0 && py >= 0 && px < A.w && py < A.h && A.ala.sein[i]) s.sein = i; }
    s.toas = o.toas || ''; s.katus = o.katus || ''; if (d.taga) s.key = o.x - a[0] / 2 - o.y - a[1] / 2; else if (s.katus) s.key += .002;      // tagasein on kõige taga; katus joonistatakse pärast kõike, mis on toas
    s.katab = !s.lame && (d.h || 1) * m > 1.5 && s.sein < 0 && (d.r > 0 || !!a) && !s.toas; return s;
  }
  /* Väike asi suure maja kõrval: kui ta on maja ees, joonista ta pärast maja */
  function parandaJrk(x, y, key, bx0, bx1) { const d = x - y, q = x + y, S = A.suured; let r = key; for (let i = 0; i < S.length; i++) { const b = S[i]; if (b.key <= r || bx1 < b.bx0 || bx0 > b.bx1) continue; if (d + .05 >= telgi(b, q)) r = b.key + .001 + (d + 300) * 1e-6; } return r; }
  function ehitaAsjad() {
    A.spr = []; A.lamedad = []; A.objS = new Map(); A.valgusM = -1; for (const o of A.ala.asjad || []) { const s = asjast(o, 0); if (!s) continue; if (s.lame) A.lamedad.push(s); else A.spr.push(s); }
    A.suured = A.spr.filter(s => s.suur && !s.d.taga); for (const s of A.spr) if (!s.suur) s.key = parandaJrk(s.x, s.y, s.key, s.bx0, s.bx1); A.spr.sort((a, b) => a.key - b.key);
  }
  /* S.obj: olek, elu ja asukoht võivad muutuda; ehitame uuesti ainult muutuse korral */
  /* Kantav õlgkuju (sim-piir.js): süles liigub ta kandja nähtava kehaga kaasa, maha pannes ei välgu. Kandja ees on ta pildil siis, kui kandja vaatab vaataja poole */
  const SYLES = { p: '', x: 0, y: 0, z: 0, m: 1, v: 1, olek: 'syles', peegel: 0 };
  function kujuSpr(o) {
    let s = A.objS.get(o); const k = o.kandja, q = k && vis.get(k.id), T = SYLES; T.p = o.p; T.v = o.v || 1; T.m = o.m || 1; T.olek = k || o.lend ? 'syles' : 'seisab'; T.x = o.x; T.y = o.y; T.z = o.lend ? .35 : 0; T.peegel = o.peegel || 0; let ette = 0;
    if (q) { const a = q.suund || 0, C = Math.cos(a), D = Math.sin(a); ette = C - D > -.3 ? 1 : -1; const e = ette > 0 ? .16 : -.12; T.x = q.x + C * .12 + e; T.y = q.y + D * .12 - e; T.z = q.z + (ette > 0 ? .90 : .78); T.peegel = C + D < 0 ? 1 : 0; }
    if (s && s.x === T.x && s.y === T.y && s.z === T.z && s.olek === T.olek && s.peegel === T.peegel) return s; const e = s && s.esile; s = asjast(Object.assign({}, T), 1); if (s) { s.o = o; s.olek = T.olek; s.esile = e; if (q) s.katab = false; s.key = q ? q.x - q.y + ette * .3 : parandaJrk(s.x, s.y, s.key, s.bx0, s.bx1); if (q) s.key = Math.max(s.key, parandaJrk(q.x, q.y, q.x - q.y, s.bx0, s.bx1) + ette * .0005); } A.objS.set(o, s); return s;
  }
  function objSpr(o) { if (o.kuju || o.kantav) return kujuSpr(o); let s = A.objS.get(o); const ol = o.olek || ''; if (s && (o.ujub || o.libiseb) && s.olek === ol && (s.x !== o.x || s.y !== o.y)) { const ux = o.x - s.x, uy = o.y - s.y; if (o.ujub && Math.abs(ux) + Math.abs(uy) < 1) { pv.ux = ux; pv.uy = uy; } s = asjast(o, 1); if (s) { s.olek = ol; s.key = parandaJrk(s.x, s.y, s.key, s.bx0, s.bx1); } A.objS.set(o, s); return s; }      // ujuv asi (ülesõit) ja libisev piir (libiseb, koletised4.js) liiguvad iga kaadriga: ei välgu ega ehita valgusallikaid uuesti
    if (s === undefined || (s && (s.olek !== ol || s.x !== o.x || s.y !== o.y)) || (s === null && ol !== 'katki')) { const vana = s; s = asjast(o, 1); if (s) { s.olek = ol; s.key = parandaJrk(s.x, s.y, s.key, s.bx0, s.bx1); if (vana) s.valge = .5; } A.objS.set(o, s); A.valgusM = -1; } return s; }

  /* ---------- Taevavalguse varjud: siluetid maas, ehitatakse üks kord ---------- */
  const kuu = { kx: 0, ky: 0, kz: 1, hx: 0, hy: 0, cot: 1 };
  function kuusuund() { let [x, y, z] = (A.ala.ilm && A.ala.ilm.suund) || [-.5, .6, .6]; if (z < 0) { x = -x; y = -y; z = -z; } const l = Math.hypot(x, y, z) || 1; x /= l; y /= l; z = Math.max(.2, z / l); const hl = Math.hypot(x, y) || 1e-3; kuu.kx = .7071 * (x + y); kuu.ky = -.35355 * (x - y) + .86603 * z; kuu.kz = .61237 * (x - y) + .5 * z; kuu.hx = x / hl; kuu.hy = y / hl; kuu.cot = Math.min(2.2, hl / z); }
  function ehitaKuuvari() {
    yld[48] = A.talv; yld[52] = 1 / A.w; yld[53] = 1 / A.h; yld[54] = A.kuma; yld[55] = Math.max(0, A.vesi); saadaYld();      // maapinna tükid pannakse kokku enne kaadri ühiseid väärtusi: ka siseruumis peab ala mõõt õige olema
    const D = A.paev && P !== Pb;      // päeval on varjud pildi peategelased: kaart on kaks korda teravam ja selle teine kanal on suur vari
    kuusuund(); const { w, h } = A, ilm = A.ala.ilm || {}, K = D ? Math.min(16, 2048 / Math.max(w, h)) : Math.min(8, 1024 / Math.max(w, h)), on = (A.paev || !A.ala.sees) && (ilm.tugevus == null ? 1 : ilm.tugevus) > .02, W2 = on ? Math.ceil(w * K) : 1, H2 = on ? Math.ceil(h * K) : 1; A.kuuOn = on ? 1 : 0;
    A.tKuu = tekstuur(D ? gl.RG8 : gl.R8, W2, H2); const f = puhver(A.tKuu); gl.viewport(0, 0, W2, H2); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); if (!on) { gl.deleteFramebuffer(f); return; }
    if (A.ala.suurvari) suurVari(D); gl.enable(gl.BLEND); gl.blendEquation(gl.MAX); gl.blendFunc(gl.ONE, gl.ONE); gl.disable(gl.DEPTH_TEST); if (D) gl.colorMask(true, false, false, false);
    const kastid = []; for (let i = 0; i < A.n; i++) if (A.seinad[i]) kastid.push(i % w, (i / w) | 0, 1, 1); for (const q of A.ala.majad || []) kastid.push(q.x0 - .4, q.y0 - .4, q.x1 - q.x0 + .8, q.y1 - q.y0 + .8); if (kastid.length) { const a = new Float32Array(kastid), n = a.length / 4; gl.useProgram(P.kuukast.p); gl.bindVertexArray(vo.kast.v); laadi(vo.kast, a, n); const samme = D ? piira(Math.ceil(A.seinKoht * kuu.cot / .5), 12, 48) : 12; for (let j = 0; j < samme; j++) { const t = j / (samme - 1) * A.seinKoht * kuu.cot; gl.uniform4f(P.kuukast.u.uNihe, -kuu.hx * t, -kuu.hy * t, 1, 0); kopeeri(n); } }
    gl.useProgram(P.kuuasi.p); gl.bindVertexArray(vo.tyhi); const u = P.kuuasi.u; let rx = -kuu.hy, ry = kuu.hx; if (rx + ry < 0) { rx = -rx; ry = -ry; }
    for (const s of A.spr) { if ((s.d.h || 1) * s.m < .5 || s.toas) continue; const k = s.k, M1 = s.m / 45.2548, l = (s.peegel ? -(k.ox + k.w) : k.ox) * M1, yl = -k.oy * s.m / PZ * kuu.cot; seo(0, k.l.V); gl.uniform4f(u.uP, s.x, s.y, rx, ry); gl.uniform4f(u.uQ, -kuu.hx * yl, -kuu.hy * yl, l, l + k.w * M1); gl.uniform4f(u.uU, s.peegel ? k.u1 : k.u0, k.v0, s.peegel ? k.u0 : k.u1, k.v1); gl.uniform1f(u.uTug, s.d.t ? .82 : .95); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
    if (D) { siluetid(u, rx, ry); gl.colorMask(true, true, true, true); }
    gl.blendEquation(gl.FUNC_ADD); gl.disable(gl.BLEND); const t2 = tekstuur(gl.R8, W2, H2), f2 = puhver(t2); gl.useProgram(P.hagu.p); for (const [f3, t3, dx, dy] of [[f2, A.tKuu, 1, 0], [f, t2, 0, 1]]) { gl.bindFramebuffer(gl.FRAMEBUFFER, f3); seo(0, t3); if (D) gl.colorMask(true, false, false, false); gl.uniform2f(P.hagu.u.uSamm, dx * (D ? .48 : 1.1) / W2, dy * (D ? .48 : 1.1) / H2); tais(); } gl.colorMask(true, true, true, true); gl.deleteFramebuffer(f);      // D: teine kanal (suur vari) peab alles jääma gl.deleteFramebuffer(f2); kustuta(t2);
  }

  /* Suur vari (ala.suurvari: panga, torni ja rehe vari ruutude kaupa) silutakse ja läheb varjukaardi põhjaks. Sama silutud kaart ütleb suurAt() kaudu, kas kangelane seisab ise varjus: seal tal oma varju ei ole. */
  function suurVari(D) {
    const { w, h, n } = A, a = A.ala.suurvari, Q = 4, W2 = w * Q, H2 = h * Q, R0 = 7, s = 2.9, G2 = new Float32Array(R0 * 2 + 1), v = new Float32Array(W2 * H2), u = new Float32Array(W2 * H2), rida = new Float32Array(W2); let g = 0; for (let k = -R0; k <= R0; k++) g += G2[k + R0] = Math.exp(-k * k / (2 * s * s)); for (let k = 0; k < G2.length; k++) G2[k] /= g;
    for (let y = 0; y < h; y++) { for (let x = 0; x < W2; x++) { let q = 0; for (let k = -R0; k <= R0; k++) if (a[y * w + (piira(x + k, 0, W2 - 1) >> 2)]) q += G2[k + R0]; rida[x] = q; } for (let j = 0; j < Q; j++) u.set(rida, (y * Q + j) * W2); }
    for (let y = 0; y < H2; y++) for (let k = -R0; k <= R0; k++) { const j = piira(y + k, 0, H2 - 1) * W2, q = G2[k + R0], i = y * W2; for (let x = 0; x < W2; x++) v[i + x] += q * u[j + x]; }
    const o = new Uint8Array(W2 * H2); for (let i = 0; i < o.length; i++) o[i] = D ? v[i] * 255 + .5 : sile(.36, .64, v[i]) * 255; A.suur = { v, W: W2, H: H2, alg: a.slice ? a.slice(0, n) : Uint8Array.from(a) }; const t = r8(W2, H2, o); gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST);
    if (D) { gl.useProgram(P.suur.p); seo(0, t); } else { gl.useProgram(P.kopeeri.p); gl.uniform1f(P.kopeeri.u.uSee, 1); seo(1, t); } tais(); kustuta(t);
  }
  const suurAt = (x, y) => { const q = A.suur; if (!q) return 0; const X = piira(x * 4 - .5, 0, q.W - 1.001), Y = piira(y * 4 - .5, 0, q.H - 1.001), i = X | 0, j = Y | 0, f = X - i, g = Y - j, k = j * q.W + i; return sile(.36, .64, (q.v[k] * (1 - f) + q.v[k + 1] * f) * (1 - g) + (q.v[k + q.W] * (1 - f) + q.v[k + q.W + 1] * f) * g); };
  const suurMuutus = () => { const q = A.suur, a = A.ala.suurvari; if (!a !== !q) return true; if (!a) return false; for (let i = 0; i < A.n; i++) if (!a[i] !== !q.alg[i]) return true; return false; };
  /* ala.varjud: peremeheta siluetid maas, mis kunagi ei liigu: [{ kunst, x, y, suund, anim, kaader, m, tug }]. Lähevad varjukaardile ega maksa mängu ajal midagi. */
  function siluetid(u, rx, ry) {
    for (const o of A.ala.varjud || []) { const p = pakid.get(o.kunst); if (!p || !p.p.anim || !p.lehed.length) continue; const f = animKaader(p, o.anim || 'seis', o.suund || 0, o.kaader || 0); if (!f) continue; const pe = kPeegel, m = o.m || 1, M1 = m / 45.2548, l = (pe ? -(f.ox + f.w) : f.ox) * M1, yl = -f.oy * m / PZ * kuu.cot; seo(0, f.l.V); gl.uniform4f(u.uP, o.x, o.y, rx, ry); gl.uniform4f(u.uQ, -kuu.hx * yl, -kuu.hy * yl, l, l + f.w * M1); gl.uniform4f(u.uU, pe ? f.u1 : f.u0, f.v0, pe ? f.u0 : f.u1, f.v1); gl.uniform1f(u.uTug, o.tug || .92); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
  }

  /* ---------- Valgusallikad: ala.valgused ja asjad, millel on R.ASJAD-is väli l ---------- */
  function ehitaValgused() {
    const L = A.valgused = [], on = (x, y) => L.some(q => Math.hypot(q.x - x, q.y - y) < .8), sm = (x, y) => (((x * 3.7 + y * 5.3) % 10) + 10) % 10, lisa = (x, y, h, r, v, vir, oma, s) => L.push({ x, y, h, r, v, vir: vir || 0, oma, seeme: sm(x, y), toas: s && s.toas || '', katus: s && s.katus || '' });
    for (const q of A.ala.valgused || []) lisa(q.x, q.y, q.h || 1.2, q.r || 5, q.v || [1, .7, .4], q.vir, q.oma || .15, q); A.leegid = []; A.kumad = [];
    const vaata = s => {
      const n = s.alus, l = s.d.l, ol = s.o.olek; if (!l || ol === 'kustus' || ol === 'katki' || (!ol && s.d.o && s.d.o[0] === 'kustus')) return; let x = s.x, y = s.y, oma = Math.max(.15, s.r * s.m + .05);
      if (s.sein >= 0) { if (s.o.s === 'y') x += (s.a ? s.a[0] / 2 : 0) + .4; else y -= (s.a ? s.a[1] / 2 : 0) + .4; } else if (s.a && s.d.b) { if (s.a[0] >= s.a[1]) y -= s.a[1] / 2 + .45; else x += s.a[0] / 2 + .45; } else if (s.d.b) oma = s.r * s.m + .3;
      if (!on(x, y) && !on(s.x, s.y)) lisa(x, y, l.h * s.m, l.r, l.v, l.vir, oma, s);
      const kl = s.k.leegid; if (kl) for (const p of kl) A.leegid.push({ x: s.x + (s.peegel ? -p[1] : p[0]) * s.m, y: s.y + (s.peegel ? -p[0] : p[1]) * s.m, z: s.z + p[2] * s.m, m: .15 * s.m, liik: 13, seeme: sm(s.x + p[0] * 9, s.y + p[1] * 7), v: l.v, sein: s.sein, d: s.x - s.y, toas: s.toas });
      if (n === 'koldeahi') A.leegid.push({ x: s.x, y: s.y - .16 * s.m, z: s.z + .20, m: .58 * s.m, liik: 1, seeme: sm(s.x, s.y), v: l.v, sein: -1, d: s.x - s.y, toas: s.toas, nihe: 1.35 });
      if (LEEGID[n]) A.leegid.push({ x: s.x, y: s.y, z: s.z + LEEGID[n][0] * s.m, m: LEEGID[n][1] * s.m, liik: LEEGID[n][2], seeme: sm(s.x, s.y), v: l.v, sein: -1, d: s.x - s.y, toas: s.toas }); else if (KUMAD[n]) { const ku = s.k.kuma;   /* pakk ütleb täpse koha (laterna klaas, ääs), muidu asja keskelt */
        A.kumad.push({ x: s.x + (ku ? (s.peegel ? -ku[1] : ku[0]) * s.m : 0), y: s.y + (ku ? (s.peegel ? -ku[0] : ku[1]) * s.m : 0), z: s.z + (ku ? ku[2] : KUMAD[n][0]) * s.m, m: KUMAD[n][1] * s.m, v: l.v, seeme: sm(s.x, s.y), vir: l.vir || 0, sein: s.sein, toas: s.toas, ette: s.suur ? (s.a[0] + s.a[1]) / 2 + .2 : 1.2 }); }
    };
    for (const s of A.spr) vaata(s); for (const s of A.objS.values()) if (s) vaata(s); A.valgusM = A.objS.size;
    // varju heitvad väiksemad asjad
    A.ruudustik = new Map(); const ring = (x, y, r, h) => { const k = (y >> 2) * 4096 + (x >> 2); if (!A.ruudustik.has(k)) A.ruudustik.set(k, []); A.ruudustik.get(k).push(x, y, r, h); };
    for (const s of A.spr) { const h = (s.d.h || 1) * s.m; if (s.d.b || s.lame || h < .45 || LEEGID[s.alus] || s.sein >= 0) continue; if (s.a) { const p = Math.max(s.a[0], s.a[1]), v = Math.min(s.a[0], s.a[1]), t = piira(Math.round(p / Math.max(v, .3)), 1, 4), px = s.a[0] >= s.a[1]; for (let i = 0; i < t; i++) { const q = ((i + .5) / t - .5) * p; ring(s.x + (px ? q : 0), s.y + (px ? 0 : q), Math.max(.12, v * .5), h); } } else if (s.r > .08) ring(s.x, s.y, s.r * s.m, h); }
  }

  /* ================= Maapinna tükid ================= */
  const tykid = { n: 0, S: 0, px: 0, voti: new Int32Array(0), kasutatud: new Int32Array(0), kaart: new Map(), jrk: 0, maa: new Float32Array(0) }, rohud = new Float32Array(12 * 9000);
  function looTykid() {
    const S = dpr * suum <= 1.05 ? 1 : dpr * suum <= 1.55 ? 1.5 : 2, px = TK * S + 2, n = Math.min(110, (Math.ceil(W / suum / TK) + 2) * (Math.ceil(H / suum / TK) + 2) + 3); if (tykid.S === S && tykid.n >= n && tx.tA) return; if (tx.tA) { kustuta(tx.tA, tx.tB); gl.deleteFramebuffer(fb.tykk); }
    tx.tA = tekstuur(gl.SRGB8_ALPHA8, px, px, { kihte: n }); tx.tB = tekstuur(gl.RGBA8, px, px, { kihte: n }); fb.tykk = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fb.tykk); gl.framebufferTextureLayer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, tx.tA, 0, 0); gl.framebufferTextureLayer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT1, tx.tB, 0, 0); gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1]);
    Object.assign(tykid, { S, px, n, voti: new Int32Array(n).fill(-1), kasutatud: new Int32Array(n), maa: new Float32Array(n * 4) }); tykid.kaart.clear();
  }
  function koosta(kiht, ti, tj) {
    const S = tykid.S, x0 = ti * TK, y0 = tj * TK, p = P.maakoost, a = A.ala; gl.bindFramebuffer(gl.FRAMEBUFFER, fb.tykk); gl.framebufferTextureLayer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, tx.tA, 0, kiht); gl.framebufferTextureLayer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT1, tx.tB, 0, kiht); gl.viewport(0, 0, tykid.px, tykid.px); gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST);
    gl.useProgram(p.p); gl.uniform4f(p.u.uTykk, x0, y0, 1 / S, 1); gl.uniform2i(p.u.uMoot, A.w, A.h); gl.uniform4fv(p.u.uOmad, A.omad); gl.uniform4fv(p.u.uOmad2, A.omad2); gl.uniform4fv(p.u.uServ, A.serv); if (p.u.uLumi) gl.uniform1fv(p.u.uLumi, A.lumi); if (p.u.uToad) { const T = A.talv ? (A.ala.majad || []).slice(0, 8) : []; gl.uniform1i(p.u.uToaN, T.length); if (T.length) gl.uniform4fv(p.u.uToad, new Float32Array(T.flatMap(q => [q.x0, q.y0, q.x1, q.y1]))); } gl.uniform1f(p.u.uVNihe, A.ala.uputus ? .25 : .62); seo(0, A.tPV, gl.TEXTURE_2D_ARRAY); seo(1, A.tPN, gl.TEXTURE_2D_ARRAY); seo(2, A.tPind); seo(3, A.tVesi); seo(13, tx.myra); seo(14, A.tSdf); tais();
    // rohukõrred: joonistame tükki sisse, mängu ajal ei maksa midagi
    let n = 0; const s0 = x0 / PX - .3, s1 = (x0 + TK) / PX + .3, d0 = y0 / PY - .3, d1 = (y0 + TK) / PY + 1.4;
    for (let d = Math.floor(d0) - 1; d <= d1; d++) for (let s = Math.floor(s0) - 1; s <= s1; s++) {
      if ((s + d) & 1) continue; const x = (s + d) / 2, y = (s - d) / 2; if (x < 0 || y < 0 || x >= A.w || y >= A.h) continue; const o = OMAD[a.pinnad[a.pind[y * A.w + x]]]; if (!o || !o.rohi) continue;
      const rnd = R.juhus(y * 7919 + x * 104729 + 13), km = piira(1 + .9 * Math.sin(x * .37 + 1.3) * Math.sin(y * .31 + .7), .25, 1.8), ki = a.pind[y * A.w + x];
      for (let i = 0, k = Math.round(o.rohi * km / 3 * (1 - .8 * A.talv * A.lumi[ki])); i < k; i++) {            // tutt: 4–8 kõrt ühest juurest
        const gx = x + rnd() * 1.1 - .05, gy = y + rnd() * 1.1 - .05, b0 = .55 + rnd() * .5, mm = .6 + rnd() * .8, m = 4 + (rnd() * 5 | 0), q = o.rv[rnd() < .6 ? 0 : 1]; for (let j = 0; j < m; j++) {
          const jx = gx + (rnd() - .5) * .10, jy = gy + (rnd() - .5) * .10, S2 = jx + jy, D = jx - jy, b = b0 * (.75 + rnd() * .5), hh = (o.rk || .12) * mm * (.6 + rnd() * .7) * PZ, kl = (j / (m - 1) - .5) * 1.7 + (rnd() - .5) * .5, la = .38 + rnd() * .42, sg = .35 + rnd() * .4;
          if (S2 < s0 || S2 > s1 || D < d0 || D > d1 || n >= 9000 || sdfAt(jx, jy) < .05) continue; const e = n++ * 12; rohud[e] = S2 * PX; rohud[e + 1] = D * PY; rohud[e + 2] = hh; rohud[e + 3] = la; rohud[e + 4] = srgbLin(q[0]) * b; rohud[e + 5] = srgbLin(q[1]) * b; rohud[e + 6] = srgbLin(q[2]) * b; rohud[e + 7] = kl; rohud[e + 8] = jx; rohud[e + 9] = jy; rohud[e + 10] = ki; rohud[e + 11] = sg; } }
    }
    gl.enable(gl.BLEND); gl.blendFuncSeparate(gl.ONE, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE);
    if (n) { gl.useProgram(P.rohi.p); gl.uniform4f(P.rohi.u.uTykk, x0, y0, 1 / S, 1); gl.uniform1f(P.rohi.u.uTykkPx, tykid.px); gl.bindVertexArray(vo.rohi.v); laadi(vo.rohi, rohud, n); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 8, n); }
    if (A.jalad) jaljedMaha(A.jalad, x0, y0, S);
    // maas lebavad asjad (m: 1)
    gl.useProgram(P.maaasi.p); gl.bindVertexArray(vo.tyhi); const u = P.maaasi.u; gl.uniform4f(u.uTykk, x0, y0, 1 / S, 1); gl.uniform1f(u.uTykkPx, tykid.px);
    for (const s of A.lamedad) { if (s.bx1 < x0 || s.bx0 > x0 + TK || s.by1 < y0 || s.by0 > y0 + TK) continue; const k = s.k; seo(0, k.l.V); seo(4, k.l.N); gl.uniform4f(u.uR, s.bx0, s.by0, s.bx1 - s.bx0, s.by1 - s.by0); gl.uniform4f(u.uU, s.peegel ? k.u1 : k.u0, k.v0, s.peegel ? k.u0 : k.u1, k.v1); gl.uniform1f(u.uNx, s.peegel ? -1 : 1); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      if (s.d.kuiv) { gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.NONE]); gl.blendFuncSeparate(gl.ZERO, gl.ONE, gl.ZERO, gl.ONE_MINUS_SRC_ALPHA); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1]); gl.blendFuncSeparate(gl.ONE, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE); }      // kuiv: 1 = pildi all vett ei ole (paat vee peal)
    } gl.disable(gl.BLEND);
  }
  function kontrolliTykke() {
    const i0 = Math.floor(ix0 / TK), i1 = Math.floor(ix1 / TK), j0 = Math.floor(iy0 / TK), j1 = Math.floor(iy1 / TK), t = tykid, koik = t.kaart.size === 0, X1 = Math.floor((A.w + A.h) * PX / TK), Y0 = Math.floor(-A.h * PY / TK), Y1 = Math.floor(A.w * PY / TK); let n = 0, tehtud = 0; t.jrk++;
    for (let laius = 0; laius < 2; laius++) for (let j = j0 - laius; j <= j1 + laius; j++) for (let i = i0 - laius; i <= i1 + laius; i++) {
      if ((laius && j >= j0 && j <= j1 && i >= i0 && i <= i1) || i < 0 || i > X1 || j < Y0 || j > Y1) continue; const v = (j + 512) * 4096 + i; let k = t.kaart.get(v);
      if (k === undefined) { if (laius && (tehtud > 0 || koik)) continue; let par = -1, vv = t.jrk; for (let q = 0; q < t.n; q++) if (t.kasutatud[q] < vv) { vv = t.kasutatud[q]; par = q; } if (par < 0) continue; if (t.voti[par] >= 0) t.kaart.delete(t.voti[par]); k = par; t.voti[k] = v; t.kaart.set(v, k); koosta(k, i, j); tehtud++; }
      t.kasutatud[k] = t.jrk; if (!laius) { const e = n++ * 4; t.maa[e] = i * TK; t.maa[e + 1] = j * TK; t.maa[e + 2] = TK; t.maa[e + 3] = k; }
    }
    return n;
  }

  /* ---------- Jäljed lumes (sim-jalg.js) ----------
     ala.jaljed [[x, y, suund, tugevus, pool, suurus], …]: jäljed, mis olid seal enne sind; lähevad maapinna tükki ja ei maksa mängu ajal midagi. S.jaljed: värsked, hääbuvad reegli järgi. */
  const jalaV = new Float32Array(8 * 800);
  const pane8 = (e, x, y, a, t, k, m, v) => { jalaV[e] = x; jalaV[e + 1] = y; jalaV[e + 2] = a; jalaV[e + 3] = t; jalaV[e + 4] = k; jalaV[e + 5] = m; jalaV[e + 6] = v || 0; jalaV[e + 7] = 0; };      // v: 1 = jäätunud jälg (bossi vana rada)
  function jalaPilt(n, x0, y0, S) { gl.useProgram(P.jalg.p); gl.uniform1f(P.jalg.u.uTykkPx, S ? tykid.px : 0); if (S) gl.uniform4f(P.jalg.u.uTykk, x0, y0, 1 / S, 1); gl.bindVertexArray(vo.jalg.v); laadi(vo.jalg, jalaV, n); gl.blendFunc(gl.DST_COLOR, gl.SRC_COLOR); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, n); }
  function jaljedMaha(L, x0, y0, S) {
    let n = 0; for (const q of L) { const X = (q[0] + q[1]) * PX, Y = (q[0] - q[1]) * PY; if (X < x0 - 20 || X > x0 + TK + 20 || Y < y0 - 14 || Y > y0 + TK + 14 || n >= 800) continue; pane8(n++ * 8, q[0], q[1], q[2], q[3], q[4], q[5] || 1); }
    if (n) { gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.NONE]); jalaPilt(n, x0, y0, S); gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1]); gl.blendFuncSeparate(gl.ONE, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE); }
  }
  function jaljed(S) {
    const L = S && S.jaljed; if (!L || !L.length || !R.jalg) return; const elu = R.jalg.elu(S); let n = 0;
    for (const p of L) { const X = (p.x + p.y) * PX, Y = (p.x - p.y) * PY; if (X < ix0 - 20 || X > ix1 + 20 || Y < iy0 - 14 || Y > iy1 + 14 || n >= 800) continue; const u = p.pysiv ? 0 : (S.aeg - p.t) / (p.elu || elu); if (u >= 1) continue; pane8(n++ * 8, p.x, p.y, p.a, .92 * Math.min(1, (1 - u) * 2.2), p.j ? 1 : -1, p.m || 1, p.vana ? Math.min(1, Math.max(0, (S.aeg - p.t - 1) / 3)) : 0); }
    if (n) { jalaPilt(n); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); }
  }

  /* ================= Mõõdud ja sihtpuhvrid ================= */
  const lk = { W: 1, H: 1, q: .1, s0: 0, d0: 0 };            // valguskaart (s, d) ruumis: q = ruudu külg
  M.suurus = () => {
    if (labi || kadunud) return; const w = Math.max(1, konteiner.clientWidth || 1), h = Math.max(1, konteiner.clientHeight || 1), d = Math.min(kv.dpr, G.devicePixelRatio || 1) * (w * h > 2.2e6 ? .75 : 1), a = Math.max(2, Math.round(w * d)), b = Math.max(2, Math.round(h * d)); W = w; H = h; dpr = d;
    if (a !== cw || b !== ch || !tx.hdr) { cw = a; ch = b; louend.width = cw; louend.height = ch; sihid(); } suum = piira(M.kaamera.suum || 1, .3, 4); if (kaadreid === 0) res = kv.res0; res = piira(res, kv.resMin, 1); looTykid();
  };
  function sihid() {
    kustuta(tx.hdr, tx.pg, tx.L0, tx.L1, tx.L2, tx.nah, ...(tx.oits || [])); for (const f of [fb.hdr, fb.pg, fb.L, fb.nah, ...(fb.oits || [])]) if (f) gl.deleteFramebuffer(f); if (bf.syg) gl.deleteRenderbuffer(bf.syg); if (bf.syg2) gl.deleteRenderbuffer(bf.syg2);
    const syg = (w, h) => { const r = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, r); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, w, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, r); return r; };
    let F = tx.hf ? gl.RGBA16F : gl.RGBA8; tx.hdr = tekstuur(F, cw, ch); fb.hdr = puhver(tx.hdr); bf.syg = syg(cw, ch); if (tx.hf && gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE && !gl.isContextLost()) { tx.hf = false; tx.hdr = null; return sihid(); }
    const pw = Math.max(2, cw >> 1), ph = Math.max(2, ch >> 1); tx.pg = tekstuur(F, pw, ph); fb.pg = puhver(tx.pg); bf.syg2 = syg(pw, ph);
    tx.oits = []; fb.oits = []; let w = pw, h = ph; for (let i = 0; i < kv.oits; i++) { w = Math.max(2, w >> 1); h = Math.max(2, h >> 1); const t = tekstuur(F, w, h); tx.oits.push(t); fb.oits.push(puhver(t)); }
    const sl = W / PX + 2.4, dl = H / PY + 15, q = Math.max(.11, Math.sqrt(sl * dl / kv.lm)); lk.W = Math.ceil(sl / q) + 2; lk.H = Math.ceil(dl / q) + 2; tx.L0 = tekstuur(F, lk.W, lk.H); tx.L1 = tekstuur(F, lk.W, lk.H); tx.L2 = tekstuur(F, lk.W, lk.H); fb.L = puhver(tx.L0, tx.L1, tx.L2); tx.nah = tekstuur(gl.RG8, lk.W, lk.H); fb.nah = puhver(tx.nah); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  }

  /* ================= Kaadri osad ================= */
  function saadaYld() { gl.bindBuffer(gl.UNIFORM_BUFFER, bf.yld); gl.bufferSubData(gl.UNIFORM_BUFFER, 0, yld); }
  function vaade(dt) {
    const s = piira(M.kaamera.suum || 1, .3, 4); if (Math.abs(s - suum) > 1e-4) { suum = s; if (Math.abs(dpr * suum - tykid.S) > .6) looTykid(); }
    rw = Math.max(2, Math.round(cw * res)); rh = Math.max(2, Math.round(ch * res)); pxs = rw / W * suum; varin = Math.max(0, varin - dt * 2.6); const v = varin * varin * 22, t = aeg * 31, vx = Math.sin(t) * v + Math.sin(t * 1.7 + 1) * v * .5, vy = Math.cos(t * 1.3) * v * .8;
    const x = (M.kaamera.x + M.kaamera.y) * PX + vx, y = (M.kaamera.x - M.kaamera.y) * PY + vy; CX = (Math.round(x * pxs - rw / 2) + rw / 2) / pxs; CY = (Math.round(y * pxs - rh / 2) + rh / 2) / pxs; const lx = rw / 2 / pxs, ly = rh / 2 / pxs; ix0 = CX - lx; ix1 = CX + lx; iy0 = CY - ly; iy1 = CY + ly;
    lk.q = Math.max(((ix1 - ix0) / PX + 2.4) / (lk.W - 2), ((iy1 - iy0) / PY + 15) / (lk.H - 2)); lk.s0 = Math.floor((ix0 / PX - 1.2) / lk.q) * lk.q; lk.d0 = Math.floor((iy0 / PY - 2) / lk.q) * lk.q;
  }
  let ye = 0; const y4 = (a, b, c, d) => { yld[ye++] = a; yld[ye++] = b; yld[ye++] = c; yld[ye++] = d; };
  const HT = 1.5, HTS = 2.15, HK = 1.9;             // ala.ilm-i hämaruse (väljas, sees) ja taevavalguse mõõt: kunsti põhivärvid on tumedad (0,02–0,3), telefonis peab ka tubades midagi näha olema
  const TYHI = {}, TA = [.06, .08, .12], KV0 = [.3, .4, .62], UV0 = [.4, .46, .5];
  function yldised(S) {
    const a = A.ala, ilm = a.ilm || TYHI, ta = ilm.taust || TA, kv2 = ilm.varv || KV0, tu = ilm.tugevus == null ? 1 : ilm.tugevus, ud = ilm.udu || TYHI, uv = ud.v || UV0, me = S && S.me, tk1 = 1 - .26 * (A.toasK || 0), tk2 = 1 - .42 * (A.toasK || 0), k1 = 2 * pxs / rw, k2 = -2 * pxs / rh, vihm = ilm.sadu === 'vihm', ht = a.sees ? HTS : HT; ye = 0; if (a.lapid) { const h = S && S._piirS && S._piirS.olek === 'halb' ? 1 : 0; A.onnetus = A.onnetus === undefined ? h : A.onnetus + (h - A.onnetus) * .035; } const on = 1 - .15 * (A.onnetus || 0);      // õnnetuse lapil on pilt veidi tuhmim ja sinisem; muutub sujuvalt
    y4(k1, k2, -CX * k1, -CY * k2); y4(CY / PY, 1 / 140, aeg % 7200, pxs); y4(1 / (lk.q * lk.W), 1 / (lk.q * lk.H), -lk.s0 / (lk.q * lk.W), -lk.d0 / (lk.q * lk.H)); y4(ta[0] * ht * tk1 * on, ta[1] * ht * tk1 * on, ta[2] * ht * tk1 * (on + (1 - on) * .4), a.sees ? 1 : 0); y4(kv2[0] * tu * HK * tk2 * on, kv2[1] * tu * HK * tk2 * on, kv2[2] * tu * HK * tk2 * (on + (1 - on) * .4), 0); y4(kuu.kx, kuu.ky, kuu.kz, A.kuuOn); y4(1 / A.w, 1 / A.h, kuu.hx, kuu.hy);
    y4(uv[0], uv[1], uv[2], ud.tihedus || 0); y4(aeg * .010, aeg * .004, ud.korgus || (a.sees ? .55 : .8), ud.laik == null ? .75 : ud.laik); y4(me ? (me.x + me.y) * PX : 1e6, me ? (me.x - me.y) * PY - 32 : 1e6, 74, me ? me.x - me.y : 0);
    y4(vihm ? .8 : ilm.margus || 0, a.sees ? .12 : ilm.tuul == null ? 1 : ilm.tuul, a.sees ? 0 : .05, vihm ? 1 : 0); y4(1 / cw, 1 / ch, rw / cw, rh / ch); y4(A.talv, 0, 0, 0); y4(1 / A.w, 1 / A.h, A.kuma, Math.max(0, A.vesi)); saadaYld();
  }

  /* ---------- Vaatejoon (ruudustikul, kaardi ja olendite jaoks; pildil teeb pehme serva šeider) ---------- */
  let kiirX = 0, kiirY = 0, kiirR = 0; const OKT = [[1, 0, 0, 1], [0, 1, 1, 0], [0, -1, 1, 0], [-1, 0, 0, 1], [-1, 0, 0, -1], [0, -1, -1, 0], [0, 1, -1, 0], [1, 0, 0, -1]];
  function marki(x, y) { if (x < 0 || y < 0 || x >= A.w || y >= A.h) return; const i = y * A.w + x; A.praegu[i] = A.jarg; A.ajaN[i] = aeg; if (M.nahtud[i]) return; M.nahtud[i] = 1; if (A.valge && A.seinad[i]) for (let v = -1; v <= 1; v++) for (let u = -1; u <= 1; u++) { const a = x + u, b = y + v, j = b * A.w + a; if (a >= 0 && b >= 0 && a < A.w && b < A.h && A.seinad[j]) M.nahtud[j] = 1; } }      // päevase välja paks paesein: näha on ka seina teine rida, muidu on müüri sees udu
  function kiir(rida, algus, lopp, o) {
    if (algus < lopp) return; let uus = algus; for (let j = rida; j <= kiirR; j++) { let kinni = false; for (let dx = -j, dy = -j; dx <= 0; dx++) {
      const l = (dx - .5) / (dy + .5), r = (dx + .5) / (dy - .5); if (algus < r) continue; if (lopp > l) break; const X = kiirX + dx * o[0] + dy * o[1], Y = kiirY + dx * o[2] + dy * o[3]; if (dx * dx + dy * dy < kiirR * kiirR) marki(X, Y); const b = X < 0 || Y < 0 || X >= A.w || Y >= A.h || A.blokk[Y * A.w + X];
      if (kinni) { if (b) uus = r; else { kinni = false; algus = uus; } } else if (b && j < kiirR) { kinni = true; kiir(j + 1, algus, l, o); uus = r; } } if (kinni) break; }
  }
  /* Kas punktist (x, y) kangelaseni on vaba joon: 0 sein ees … 1 vaba. Sama arvutus mis šeideris nah, seega on vaenlane näha täpselt seal, kus põrand tema all on valge. */
  function vabaJoon(x, y, me) {
    const vx = me.x - x, vy = me.y - y, D = Math.sqrt(vx * vx + vy * vy) || 1e-3; if (D > (A.ala.sees ? 13 : 16)) return 0; let n = 1, t = .06; while (t < D - .45) { const h = sdfAt(x + vx / D * t, y + vy / D * t); n = Math.min(n, .5 + .5 * (h + .06) * D / (.55 * t + .05)); if (n <= 0) return 0; t += piira(h * .95, .12, 2.2); } return n * n * (3 - 2 * n);      // käib alati kangelaseni välja: seina ääres on sammud lühikesed ja kindel arv samme lõppeks enne järgmist seina (siis paistaks vaenlane läbi seina)
  }
  const VABA_JOON = .35, NAHA_JAAB = .35;      // nii vaba peab joon olema, et olend on näha; nii mitu sekundit pärast silmist kadumist hakkab ta hajuma (nurgal astuja muidu vilgub)
  /* Kas kangelane näeb praegu punkti (x, y): ruut on vaates või joon temani on vaba */
  const naebKoht = (x, y, me) => { const X = Math.floor(x), Y = Math.floor(y); return !M.udusoda || !me || !A || !A.sdf || (X >= 0 && Y >= 0 && X < A.w && Y < A.h && A.praegu[Y * A.w + X] === A.jarg) || vabaJoon(x, y, me) > VABA_JOON; };
  /* Ruudustiku vaade arvutatakse kangelase ruudu keskelt: seina ääres seisjale jääks nurga taga osa põrandast mustaks, kuigi ta ise sinna näeb ja vaenlane sealt teda laseb. Lisame ruudud, mille keskpunktini on vaba joon, ja nende seinad. */
  function vaatleNurka(me) {
    const w = A.w, x1 = Math.min(w - 1, kiirX + kiirR), y1 = Math.min(A.h - 1, kiirY + kiirR); for (let y = Math.max(0, kiirY - kiirR); y <= y1; y++) for (let x = Math.max(0, kiirX - kiirR); x <= x1; x++) {
      const i = y * w + x; if (A.praegu[i] === A.jarg || A.blokk[i] || vabaJoon(x + .5, y + .5, me) < .5) continue; marki(x, y); for (let q = 0; q < 9; q++) { const X = x + q % 3 - 1, Y = y + (q / 3 | 0) - 1; if (X >= 0 && Y >= 0 && X < w && Y < A.h && A.blokk[Y * w + X]) marki(X, Y); } }
  }
  function vaatle(me, dt) {
    if (me && (Math.abs(me.x - A.silmX) + Math.abs(me.y - A.silmY) > .2 || aeg - A.vaadeldud > .5)) { A.silmX = me.x; A.silmY = me.y; A.vaadeldud = aeg; A.jarg++; kiirX = Math.floor(me.x); kiirY = Math.floor(me.y); kiirR = A.ala.sees ? 13 : 16; marki(kiirX, kiirY); for (let i = 0; i < 8; i++) kiir(1, 1, 0, OKT[i]); vaatleNurka(me); A.seinUus = true; }
    let muutus = false; const k = Math.min(255, dt * 900 + 1), T2 = A.teada, N2 = M.nahtud; for (let i = 0; i < A.n; i++) if (N2[i] && T2[i] < 255) { T2[i] = Math.min(255, T2[i] + k); muutus = true; } if (muutus) { seo(1, A.tTeada); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, A.w, A.h, gl.RED, gl.UNSIGNED_BYTE, T2); }
  }
  /* ---------- Seinte kõrgus: sein, mille taga (−x või +y pool) on nähtav põrand, läheb madalaks ---------- */
  const TAGA = [1, 0, 0, 1, 1, 1, 2, 1, 1, 2, 2, 2, 3, 2, 2, 3, 3, 3], seinad = new Float32Array(2400 * 8);
  const seinKoht = (X, Y) => { if (X < 0 || Y < 0 || X >= A.w || Y >= A.h) return 0; const j = Y * A.w + X; return A.ala.sein[j] ? A.seinH[j] || A.seinKoht : 0; };
  /* ala.tornid [{ x0, y0, x1, y1 }]: müürist kokku pandud torn läheb madalaks ühe tükina ja ainult siis, kui kangelane ise on tema taga (toa seinte reegliga vajuksid tornil nurgad tükkhaaval). Mis on torni tipus (z > 1), kaob koos temaga. */
  function ehitaTornid() {
    A.tornid = null; const L = A.ala.tornid; if (!L || !L.length || !A.ala.sein) return; const m = new Uint8Array(A.n); L.forEach((t, k) => { for (let y = Math.max(0, t.y0); y < Math.min(A.h, t.y1); y++) for (let x = Math.max(0, t.x0); x < Math.min(A.w, t.x1); x++) if (A.ala.sein[y * A.w + x]) m[y * A.w + x] = k + 1; });
    A.tornid = { L, m, taga: L.map(() => false) }; for (const s of A.spr) if (s.z > 1) { const i = Math.floor(s.y) * A.w + Math.floor(s.x); if (m[i]) s.sein = i; }
  }
  function tornideTaga(me) {
    A.tornid.L.forEach((t, k) => { if (!me) { A.tornid.taga[k] = false; return; } const q = me.x + me.y, d = me.x - me.y, v = A.tornid.taga[k] ? 1.1 : .5;      // vana seis hoiab veidi kinni: torn ei hüple, kui kangelane kõnnib täpselt tema serva joonel
      A.tornid.taga[k] = q > t.x0 + t.y0 - v && q < t.x1 + t.y1 + v && d < Math.min(q - 2 * t.y0, 2 * t.x1 - q) - .2 && d > Math.max(2 * t.x0 - q, q - 2 * t.y1) - A.seinKoht * PZ / PY - v; });
  }
  function seinakorgused(me, dt) {
    A.seinN = 0; if (!A.ala.sein) return; const { w, h } = A, H0 = A.seinKoht, MAD = Math.min(.45, H0), s0 = Math.floor(ix0 / PX) - 1, s1 = ix1 / PX + 1, d0 = Math.floor(iy0 / PY) - 1, d1 = Math.floor(iy1 / PY + 1 + H0 * 2.45), uus = A.seinUus || aeg - (A.seinAeg || -9) > .25 || A.esimene, ulatus = H0 * 1.23 + .3, o = seinad, sein = A.ala.sein, tokk = A.ala.tokk; let n = 0; if (uus) { A.seinAeg = aeg; A.seinUus = false; if (A.tornid) tornideTaga(me); }
    for (let d = d1; d >= d0; d--) for (let s = s0 + ((s0 + d) & 1); s <= s1; s += 2) {
      const x = (s + d) / 2, y = (s - d) / 2; if (x < 0 || y < 0 || x >= w || y >= h) continue; const i = y * w + x; if (!A.seinad[i]) continue;
      if (uus) { let mad = false; for (let q = 0; q < 18 && !mad; q += 2) { const a = TAGA[q], b = TAGA[q + 1]; if ((a + b) / 2 > ulatus) break; const X = x - a, Y = y + b; if (X < 0 || Y >= h) continue; const j = Y * w + X; if (!sein[j] && tokk[j] !== 4 && (me ? aeg - A.ajaN[j] < 1.4 : true)) mad = true; } if (A.tornid && A.tornid.m[i]) mad = A.tornid.taga[A.tornid.m[i] - 1]; A.seinS[i] = mad ? MAD : H0; }
      let q = A.seinH[i]; const t = A.seinS[i] || H0; if (A.esimene || !q) q = t; else if (q > t) q = Math.max(t, q - dt * 7 * (q - t + .3)); else if (q < t) q = Math.min(t, q + dt * 3 * (t - q + .3)); A.seinH[i] = q;
    }
    A.esimene = false;
    for (let d = d1; d >= d0; d--) for (let s = s0 + ((s0 + d) & 1); s <= s1; s += 2) {
      const x = (s + d) / 2, y = (s - d) / 2; if (x < 0 || y < 0 || x >= w || y >= h || n >= 2400) continue; const i = y * w + x; if (!A.seinad[i] || (me && !A.teada[i])) continue; const q = A.seinH[i], a = seinKoht(x, y - 1), b = seinKoht(x + 1, y), c = seinKoht(x, y + 1), e = seinKoht(x - 1, y), k = n++ * 8;
      o[k] = x; o[k + 1] = y; o[k + 2] = q; o[k + 3] = sein[i] - 1; o[k + 4] = a; o[k + 5] = b; o[k + 6] = (a < q - .05 ? 1 : 0) + (b < q - .05 ? 2 : 0) + (c < q - .05 ? 4 : 0) + (e < q - .05 ? 8 : 0) + (seinKoht(x - 1, y + 1) < q - .05 ? 16 : 0); o[k + 7] = 0;
    }
    A.seinN = n;
  }

  /* ---------- Olendid: mootori enda seis (nähtavus, samm, välge, hajumine) ---------- */
  const LAPIK = .32;      // nii mitu sekundit tõuseb peremeheta vari maast püsti või vajub tagasi
  const vis = new Map(), olL = [], VABA = [];
  const ANIMID = { jooks: ['liigu', 'seis'], liigu: ['jooks', 'seis'], lyo2: ['lyo', 'eri'], torge: ['lyo2', 'lyo'], eri: ['lyo', 'loits'], loits: ['eri', 'lyo'], poige: ['jooks', 'liigu'], raagib: ['seis'], too: ['seis'], lyo: ['lyo2', 'eri', 'seis'], viga: ['seis'], surm: ['viga', 'seis'], ark: ['eri2', 'eri', 'loits', 'lyo'], eri2: ['eri', 'lyo'], loige: ['lyo', 'eri'], valve: ['eri', 'seis'], siht: ['lyo', 'seis'], taak: ['lyo', 'eri'] };
  const torkega = q => { if (q.p.anim && q.p.anim.torge) return q; const t = pakid.get(q.id + '_t'); return t && t.lehed.length ? t : q; };      // oda torge on lisapakis (Q.pakid)
  function animiks(p, n) { const t = p.anim; if (!t) return null; if (t[n]) return t[n]; const v = ANIMID[n]; if (v) for (let i = 0; i < v.length; i++) if (t[v[i]]) return t[v[i]]; for (const k in t) return t[k]; return null; }
  function kaadriNr(a, o, q, n) {
    const N = a.n; if (N <= 1) return 0; const t = o.t || 0; if (n === 'surm') return Math.min(N - 1, Math.floor(t * a.kps)); if (n === 'too' && o.kestus > 0) return piira(Math.floor(t / o.kestus * N), 0, N - 1); if (n === 'seis' || n === 'raagib' || n === 'too') return Math.floor(q.hing * a.kps + q.seeme * N * 7) % N; if (n === 'liigu' || n === 'jooks') return a.m ? ((Math.floor(q.tee / (a.m * q.m) * N) % N) + N) % N : Math.floor(t * a.kps) % N;
    if (o.eel > 0 && o.kestus > o.eel && a.tabab != null) return piira(Math.floor((t < o.eel ? t / o.eel * a.tabab : a.tabab + (t - o.eel) / (o.kestus - o.eel) * (N - a.tabab)) + 1e-4), 0, N - 1); if (o.kestus > 0) return piira(Math.floor(t / o.kestus * N), 0, N - 1); return a.silmus === 0 ? Math.min(N - 1, Math.floor(t * a.kps)) : Math.floor(t * a.kps) % N;
  }
  /* Bossi järgmise kuju pakk (nimi2, nimi3) võib puududa: siis jääb esimene kuju */
  const kujuPakk = k => { if (pakid.has(k) || !/\d$/.test(k)) return k; const p = k.replace(/\d$/, ''); return pakid.has(p) ? p : k; };
  /* Kuju kõrgus meetrites seisu kaadrite järgi: sildid ja eluriba lähevad pea kohale */
  const pakiKorgus = pk => { if (pk.korgus) return pk.korgus; const p = pk.p, a = p && p.anim && p.f ? animiks(p, 'seis') : null; let s = 0, n = 0; if (a) for (let i = a.i, e = a.i + a.n * (a.d > 1 ? a.d : 1); i < e && i * 7 + 6 < p.f.length; i++) { s -= p.f[i * 7 + 6]; n++; } return (pk.korgus = n ? piira(s / n / ((p.s || 2) * PZ) - (p.lend || 0), .3, 6) : 1.75); };      // lend: lennukõrgus on lendajate piltides juba sees
  function uusVis(o) { const q = VABA.pop() || {}; q.id = o.id; q.x = o.x; q.y = o.y; q.z = 0; q.tee = q.alfa = q.valge = q.haju = 0; q.valgeT = -9; q.seeme = ((((o.id | 0) || R.rasi(o.id)) * 2654435761 >>> 0) % 1000) / 1000; q.kunst = ''; q.kihid = null; q.anim = 'seis'; q.kn = 0; q.suund = 0; q.m = 1; q.r = .3; q.surnud = 0; q.kes = o.kes; q.tempel = 0; q.uus = true; q.labip = 1; q.labS = 0; q.eliit = 0; q.kiirus = 0; q.st = q.tv = q.kuma = null; q.nahtav = false; q.peidus = 0; q.t = o.t; kehaUus(q, o); q.tee = q.seeme * 5; q.vA = ''; q.vS = q.vK = 0; q.vT = -9; q.vP = ''; q.eA = ''; q.eS = q.eK = 0; q.touseb = q.tousT = q.jalg = q.hing = 0; q.ark = o.arkvel ? 1 : 0; q.arkT = q.lookT = -9; q.kalle = q.kalK = q.hoog = q.venib = 0; q.nahT = -9; q.vk = null; q.lap = q.argeb = q.voru = 0; return q; }
  /* Kõnni andmed kehaSamm-ile (üks objekt kõigile, et prügi ei tekiks) */
  const KONNIK = { n: 8, m: 1, k: 0 }, HOLJUB = { virvatuli: 2, kild: 2, tuulispask: 2, leinaja: 2, peegelneid: 2, nakk: 2, linnuparv: 2, kasukakoi: 2 }; let simAeg;      // hõljujatel ei ole jalgu, mis libiseksid: nemad vaatavad sihile otsa
  function konniks(pk, m) { const a = pk && pk.p.anim && (pk.p.anim.liigu || pk.p.anim.jooks); if (!a || !a.m) return null; if (pk.astub === undefined) pk.astub = sammuAlgus(pk.p, a, pk.p.anim.seis); KONNIK.n = a.n; KONNIK.m = a.m * m; KONNIK.k = pk.astub; return KONNIK; }
  /* Kalle: jalad jäävad paigale ja pea nihkub (šeider: aX.w). Hoogu võttes ettepoole, pidurdades tahapoole, löögi saanu löögist eemale; raskem kõigub vähem. Vedru, mis rahuneb veerand sekundiga. */
  const kergus = q => 2 / (1 + q.r * q.m / .35);
  function kallutab(q, dt) {
    if (q.surnud || q.anim === 'surm') { q.kalle *= Math.exp(-dt * 12); q.kalK = 0; return; } const X = (q.vx + q.vy) * .7071; q.hoog += (X - q.hoog) * (1 - Math.exp(-dt / .2)); const siht = piira((X - q.hoog) * .022 * kergus(q), -.06, .06), n = Math.max(1, Math.ceil(dt * 120 - .01)), h = dt / n;
    for (let i = 0; i < n; i++) { q.kalK += (324 * (siht - q.kalle) - 25 * q.kalK) * h; q.kalle += q.kalK * h; } q.kalle = piira(q.kalle, -.14, .14); if (Math.abs(q.kalle) < 2e-4 && Math.abs(q.kalK) < 2e-3 && !siht) q.kalle = q.kalK = 0;
  }
  function voppub(q, e, S) {
    const a = vis.get(e.kes) || (S && S.me), dx = a ? q.x - a.x : 0, dy = a ? q.y - a.y : 0, l = Math.hypot(dx, dy), p = l > .05 ? (dx + dy) / l * .7071 : q.seeme < .5 ? -.4 : .4, vahe = Math.min(1, (aeg - q.lookT) / .3); q.lookT = aeg;      // kiire relv ei tohi olendit värisema panna: tihe löök annab väiksema tõuke
    q.kalK += (p < 0 ? -1 : 1) * (.3 + .7 * Math.abs(p)) * (e.krit ? 2.6 : 2) * (e.minule ? .7 : 1) * kergus(q) * vahe;
  }
  /* Ärkaja ajab end hetkeks sirgu: on näha, et ta märkas */
  function arkab(q, o) { const on = o.arkvel ? 1 : 0; if (on && !q.ark && o.kes === 'kuri' && !q.surnud) q.arkT = aeg; q.ark = on; const u = (aeg - q.arkT) / .45; q.venib = u >= 0 && u < 1 ? .05 * Math.sin(Math.PI * Math.sqrt(u)) * kergus(q) : 0; }
  /* Jalg puudutab maad: sama tolm või pritsmed mis kangelasel (sündmus „samm"); raske loom tõstab rohkem tolmu. Hõljuja, lendaja ja väike loom jälge ei jäta. */
  const SAMMUJALG = { k: 'samm', x: 0, y: 0, pind: null }, SAMMUTOLM = { k: 'tolm', x: 0, y: 0, z: .04, r: .2 };
  function astub(q, pk, W) {
    if (!fx || !W || q.kond !== 1 || q.taga || HOLJUB[q.kunst] || pk.p.lend || q.r * q.m < .3 || q.kes === 'mina' || q.kes === 'sober' || q.peidus || q.alfa < .5) return; const p = Math.floor((q.tee / W.m - W.k / W.n) * 2 + .5); if (p === q.jalg) return; q.jalg = p; if (!q.nahtav) return;
    const a = A.ala, i = Math.floor(q.y) * A.w + Math.floor(q.x), pind = a.pinnad && a.pind ? a.pinnad[a.pind[i]] : null; SAMMUJALG.x = SAMMUTOLM.x = q.x; SAMMUJALG.y = SAMMUTOLM.y = q.y; SAMMUJALG.pind = pind; fx.syndmus(SAMMUJALG, false); if (q.r * q.m >= .58 && pind !== 'rabavesi' && pind !== 'meri' && pind !== 'vaip') fx.syndmus(SAMMUTOLM, true);
  }
  /* Surnust tõusja (S.elusta annab talle 0,7 s): surma pildid tagurpidi, muidu hüppaks laip ühe kaadriga püsti. Löök, haav ja kõnd katkestavad. */
  function touseb(q, pk, an) { const a = pk && pk.p.anim && pk.p.anim.surm, u = (aeg - q.tousT) / q.touseb; if (!a || q.surnud || q.kond || u >= 1 || (an && an.kestus > 0 && an.n !== 'viga')) { q.touseb = 0; return; } q.anim = 'surm'; q.kn = piira(a.n - 1 - Math.floor(u * a.n), 0, a.n - 1); }
  /* Pildi vahetus sulab: vana jääb alla, uus ilmub peale ja siis kaob vana serv (keha ei ole hetkekski läbipaistev). Seisja hingamine sulab pikalt, aeglane löök ja samm lühidalt, kiire kõnni ja kiire pöörde kaadrid jäävad teravaks (kangelasel ja sõpradel sulab ka pööre: nad pöörduvad kogu aeg ja 45-kraadised hüpped paistaksid välja); madala kvaliteediga sulab ainult liigutuse vahetus. */
  function sulab(q, dt, l) {
    const P = aeg - q.vT, sama = q.vA === q.anim && q.vS === q.s8; if (q.eD > 0 && (q.eT += dt) >= q.eD) q.eD = 0; if (sama && q.vK === q.kn && q.vP === q.kunst) return;
    const oma = q.kes === 'mina' || q.kes === 'sober', T = q.vP !== q.kunst || l >= 2 || !q.vA ? 0 : !sama ? q.kes === 'npc' && (q.anim === 'too' || q.vA === 'too') ? .24 : oma && q.vA === q.anim ? .055 : q.veel > .5 ? 0 : !q.kond && q.anim !== q.seisN ? .05 : .07 : P > .105 && kv.osakesi >= 2000 ? q.anim === q.seisN || q.anim === 'too' ? Math.min(.2, P * .75) : q.kond ? P > .2 ? .14 : .06 : .05 : 0; if (!(q.eD > 0 && q.eT < q.eD * .3 && T > 0)) { q.eA = q.vA; q.eS = q.vS; q.eK = q.vK; } q.eD = T; q.eT = Math.min(dt, T * .3); q.vA = q.anim; q.vS = q.s8; q.vK = q.kn; q.vP = q.kunst; q.vT = aeg;
  }
  function olendid(S, dt) {
    const L = S && S.olendid, me = S && S.me, seisak = !!S && S.aeg !== undefined && S.aeg === simAeg; if (S) simAeg = S.aeg;      // aken lahti: maailm seisab, keegi ei jää sammu pealt seisma
    if (L) for (let i = 0; i < L.length; i++) {
      const o = L[i]; let q = vis.get(o.id); if (!q) { q = uusVis(o); vis.set(o.id, q); olL.push(q); } const mina = o === me || o.kes === 'mina', dx = o.x - q.x, dy = o.y - q.y, l = Math.sqrt(dx * dx + dy * dy), mu = o.muundus, an2 = o.anim; q.kiirus = sega(q.kiirus, l / Math.max(dt, 1e-3), Math.min(1, dt * 10));
      q.x = o.x; q.y = o.y; q.z = o.z || 0; q.tempel = kaadreid; q.kes = o.kes; q.kunst = kujuPakk((mu && mu.kunst) || o.kunst || o.t); q.kihid = mu ? null : o.kihid; q.m = o.m || 1; q.r = o.r || .35; if (q.surnud && !o.surnud) { q.touseb = l < 2 && !mina ? .62 : 0; q.tousT = aeg; } q.surnud = o.surnud || 0; q.labip = o.labip == null ? 1 : o.labip; q.variK = o.variK || 1; q.valgeV = o._valge || false; q.eliit = o.eliit || 0; q.st = o.st; q.tv = o.varv; q.kuma = o.kuma; q.peidus = o.peidus && !o.lapik ? 1 : 0; q.liik = o.liik; q.sein = 0; q.pesa = o.pesa || 0; q.vk = o.varjukoht || null; q.argeb = o.argeb > 0 ? o.argeb : 0; q.voru = o.voru ? 1 : 0; q.lap = q.uus ? (o.lapik ? 1 : 0) : piira(q.lap + (o.lapik ? dt : -dt) / LAPIK, 0, 1);
      const pk = pakid.get(q.kunst), madu = pk && pk.p.sula, W = konniks(pk, q.m); if (madu) { q.anim = an2 ? an2.n : q.surnud ? 'surm' : 'seis'; if (l < 2) q.tee += l; q.suund = o.suund || 0; q.kond = q.taga = q.touseb = 0; } else if (!seisak) { q.anim = kehaSamm(q, o, dx, dy, dt, aeg, W, HOLJUB[q.kunst] || q.kunst === 'sulevaht' ? 2 : pk && pk.p.lend ? 1 : 0); astub(q, pk, W); }      // pitserivaht (sulevaht): pilt näitab täpselt, kus on kilp ja kus selg
      if (pk && !madu && pk.p.anim) { const po = o.tais > 0 ? 'tais' : o.ai && o.ai.ase || o.poos ? 'istub' : ''; if (po && pk.p.anim[po] && (q.anim === 'seis' || q.anim === 'raagib' || (po === 'tais' && (q.anim === 'liigu' || q.anim === 'jooks')))) q.anim = po; }      // 13. ptk: iil puhus koti täis; Mölder istub trepile
      const a = pk && animiks((q.anim === 'torge' ? torkega(pk) : pk).p, q.anim); q.hing += q.ark && q.kes === 'kuri' ? dt * 1.35 : dt;      // ärkvel vastane hingab rahutumalt kui valvur
      if (pk && pk.p.lend) q.z = Math.max(0, q.z - pk.p.lend * q.m); if (pk && o.korgusK !== q.kunst) { o.korgusK = q.kunst; o.korgus = pakiKorgus(pk); } q.kn = a ? kaadriNr(a, an2 || q, q, q.anim) : 0; if (madu) { sujuv(q, pk, o, dt); q.eD = q.kalle = q.venib = 0; q.vA = ''; } else { q.sjO = q.helk = null; q.sula = 0; if (q.touseb) touseb(q, pk, an2); sulab(q, dt, l); if (!seisak) { kallutab(q, dt); arkab(q, o); } }      // maol on oma üleminek (sujuv), teistel ühine (sulab)
      let siht = 1; if (!mina && me && M.udusoda) { if (naebKoht(o.x, o.y, me)) q.nahT = aeg; else if (l >= 2) q.nahT = -9; siht = aeg - q.nahT < NAHA_JAAB ? 1 : 0; } if (q.uus) { q.alfa = mina ? 1 : siht * .5; q.uus = false; } q.alfa += (siht - q.alfa) * Math.min(1, dt * 9); q.valge = Math.max(0, q.valge - dt * 7); if (q.haju > 0) q.haju = Math.max(0, q.haju - dt * 2);
    }
    for (const q of olL) if (q.helk && q.tempel !== kaadreid) lahkub(q, dt);
    for (let i = olL.length - 1; i >= 0; i--) { const q = olL[i]; if (q.tempel === kaadreid) continue; if (q.surnud || q.anim === 'surm') q.haju += dt / 1.1; else q.alfa -= dt * 5; if (q.haju >= 1 || q.alfa <= 0) { vis.delete(q.id); olL[i] = olL[olL.length - 1]; olL.pop(); q.kihid = q.st = q.tv = q.kuma = null; VABA.push(q); } }
  }

  /* ---------- Sujuv keha: pakk, millel on väli sula (krooni rästik) ----------
     Uus asend on kohe täies jõus ja eelmine hajub selle peal (vanaPilt), seega ei hüppa kaader ega pööre. Seisu ja roomamise vahel käib animatsioon 'yle' edasi (kera keerdub lahti) või tagasi.
     Kaaslane tõuseb kuldsest udust ('tous') ja vajub lahkudes sinna tagasi; keha ilmub ja kaob sama hajumisega mis surnud (haju), udu teeb mootor-fx.js (udust). */
  const TOUS = .66, KERRA = .34, LAHTI = .46, LAHTIM = 1.45, JARJEST = { seis: 1, yle: 1, tous: 1 };      // sekundit; LAHTIM: nii mitme meetriga on keha kerast väljas (kera ise seisab sel ajal maailmas paigal)
  const kvant = (a, samm, n, vana, lai) => { const t = a / samm; let d = (t - vana) % n; if (d > n / 2) d -= n; else if (d < -n / 2) d += n; return vana < 0 || Math.abs(d) > (lai || .62) ? ((Math.round(t) % n) + n) % n : vana; };      // suund vahetub alles siis, kui pööre on kindel: piiri peal ei võbele
  const tekib = (q, ootab) => { q.tous = 1 + ootab; q.haju = 1; if (!ootab && fx) fx.udust(q, 0); };
  function sujuv(q, pk, o, dt) {
    const A = pk.p.anim, oma = q.kes === 'kaaslane' || q.kes === 'sobrake', tee = q.sjO === o ? Math.hypot(o.x - q.sjX, o.y - q.sjY) : 0; let an = q.anim, kn = q.kn;
    if (q.sjO !== o) { q.sjO = o; q.sI = q.sJ = -1; q.sula = 0; q.sulaT = 1; q.pA = q.sA = ''; q.pS = q.sS = q.pK = q.sK = 0; q.yle = an === 'liigu' ? 1 : 0; q.kesk = A.yle ? q.yle : 1; q.lapik = an === 'liigu' ? 1 : 0; q.nx = q.ny = 0; q.tous = q.laheb = 0; q.helk = pk.p.helk || null; if (oma && A.tous && !q.surnud) tekib(q, q.kes === 'sobrake' ? .25 : 0); }      // sõbra kaaslase õige koht tuleb alles järgmise pakiga
    else if (oma && q.tous <= 1 && tee > 2.5) tekib(q, 0);      // maha jäänud kaaslane tuuakse kangelase juurde
    q.sjX = o.x; q.sjY = o.y; if (q.tous > 0) { const enne = q.tous; q.tous = Math.max(0, enne - dt / TOUS); if (enne > 1 && q.tous <= 1 && fx) fx.udust(q, 0); q.haju = piira((q.tous - .16) / .72, 0, 1); if (an === 'seis') { an = 'tous'; kn = piira(Math.floor((1 - q.tous) * A.tous.n), 0, A.tous.n - 1); } }
    if (A.yle && (an === 'liigu' || an === 'seis')) {
      const enne = q.yle; q.yle = an === 'liigu' ? Math.min(1, enne + Math.max(dt / LAHTI, tee / LAHTIM)) : Math.max(0, enne - dt / KERRA);
      if (q.yle > 0 && q.yle < 1) { an = 'yle'; kn = Math.min(A.yle.n - 1, Math.floor(q.yle * A.yle.n)); } else if (q.yle === 1 && enne < 1) { kn = peegelS(q.pS) ? A.liigu.n / 2 : 0; q.tee = kn / A.liigu.n * A.liigu.m * q.m; }      // roomamine algab kaadrist, milleni kera lahti keerdus
    } else q.yle = 0;
    const a = A[an], e = an === 'lyo' && o.kes === 'kaaslane' && o.siht, su = e && !e.surnud ? Math.atan2(e.y - o.y, e.x - o.x) : o.suund || 0, s = a && a.d === 9 ? (q.sJ = kvant(su, Math.PI / 8, 16, q.sJ)) * Math.PI / 8 : (q.sI = kvant(su, Math.PI / 4, 8, an === 'yle' && q.pA === 'liigu' ? -1 : q.sI, an === 'yle' ? .95 : 0)) * Math.PI / 4;      // hammustab sinna, kus vastane on, ka siis, kui pööre jäi pooleli; lahti keerdudes jääb ühe pildi juurde, pöörab lamab
    if (an === 'liigu' && peegelS(s)) kn = (kn + a.n / 2) % a.n;      // peegelpildil on laine poole ringi võrra nihkes: nii jätkub sama laine ka üle peegelduse piiri
    q.kesk = an === 'liigu' || !A.yle ? Math.min(1, q.kesk + dt / .5) : Math.max(0, q.kesk - dt / KERRA); q.lapik += ((an === 'liigu' ? 1 : an === 'yle' ? q.yle : 0) - q.lapik) * Math.min(1, dt * 9);      // lapik: maas roomav keha ei heida pikka kuuvarju (kõrval näis see teise ussina)
    q.sula = Math.max(1e-3, q.sula - dt / q.sulaT);      // päris nulli ei lähe: vanaPilt pöörab ka uue pildi
    if (q.pA && a) {
      const muu = an !== q.pA || s !== q.pS, t = s !== q.pS || (an !== q.pA && !JARJEST[q.pA]) || (an !== q.pA && !JARJEST[an] && an !== 'liigu') ? pk.p.sula : an !== q.pA ? .05 : kn === q.pK || an === 'liigu' || (an === 'lyo' && kn <= a.tabab) ? 0 : an === 'seis' ? 1 / a.kps : .05;      // roomamine ja löök ise on kiired: seal näeks kahte pilti korraga
      if (t > 0 && (muu || q.sula < .3)) { q.sA = q.pA; q.sS = q.pS; q.sK = q.pK; q.sula = 1; q.sulaT = t; }
    }
    if (an === q.sA && s !== q.sS && (an === 'liigu' || an === 'yle')) q.sK = an === 'yle' || peegelS(q.sS) === peegelS(s) ? kn : (kn + a.n / 2) % a.n;      // hajuv eelmine suund roomab samas taktis edasi
    q.pA = an; q.pS = s; q.pK = kn; q.anim = an; q.kn = kn; q.suund = s; q.paris = su;
  }
  /* Kaaslane läks ära: vajub kerra ja hajub kuldseks tolmuks */
  function lahkub(q, dt) {
    const pk = pakid.get(q.kunst), a = pk && pk.p.anim.tous; if (!q.laheb) { q.laheb = 1; q.surnud = Math.max(q.surnud, .01); if (fx && q.nahtav) fx.udust(q, 1); q.sA = q.anim; q.sS = q.suund; q.sK = q.kn; q.sula = 1; q.sulaT = .14; }
    q.sula = Math.max(0, q.sula - dt / q.sulaT); if (!a || q.anim === 'surm') return; const kn = Math.floor(piira(1 - q.haju * 1.45, 0, .999) * a.n); if (q.anim === 'tous' && kn !== q.kn && q.sula < .3) { q.sA = 'tous'; q.sS = q.suund; q.sK = q.kn; q.sula = 1; q.sulaT = .08; } q.anim = 'tous'; q.kn = kn;
  }

  /* ---------- Sprite'ide nimekiri: kirjutame lattu, sorteerime sügavuse järgi, jagame tekstuuripesadesse ---------- */
  const LAO = 1800, ladu = new Float32Array(LAO * SF), laduL = new Int32Array(LAO), valmis = new Float32Array(LAO * SF), votmed = new Float32Array(LAO), esim = new Int32Array(LAO), mitu = new Int32Array(LAO), lipud = new Uint8Array(LAO), jrk = new Int32Array(LAO), partiid = []; let ln = 0, an = 0, pn = 0; for (let i = 0; i < 160; i++) partiid.push({ i: 0, n: 0, l: [0, 0, 0, 0], k: 0, lipp: 0 });
  const alusta = (key, lipp) => { if (an >= LAO) return false; votmed[an] = key; esim[an] = ln; mitu[an] = 0; lipud[an] = lipp; return true; }, lopeta = () => { mitu[an] = ln - esim[an]; if (mitu[an]) an++; };
  const RIDA5 = [1, 2, 3, 4, 3, 2, 1, 0], PEEGEL5 = [0, 0, 0, 0, 1, 1, 1, 0], tt = [1, 1, 1], kk = [0, 0, 0]; let kPeegel = 0;
  /* d = 9: 16 suunda (madu), read 7, 7,5, 0, 0,5 … 3, ülejäänud seitse peegeldatakse */
  const RIDA9 = [2, 3, 4, 5, 6, 7, 8, 7, 6, 5, 4, 3, 2, 1, 0, 1], s16 = a => ((Math.round(a / (Math.PI / 8)) % 16) + 16) % 16;
  function animKaader(q, anim, suund, kn) { if (anim === 'torge') q = torkega(q); const a = animiks(q.p, anim); if (!a) return null; const s8 = ((Math.round(suund / (Math.PI / 4)) % 8) + 8) % 8; let k = a.i + Math.min(kn, a.n - 1); kPeegel = 0; if (a.d === 5) { kPeegel = PEEGEL5[s8]; k += RIDA5[s8] * a.n; } else if (a.d === 9) { const s = s16(suund); kPeegel = s > 6 && s < 14 ? 1 : 0; k += RIDA9[s] * a.n; } else if (a.d === 8) k += s8 * a.n; else if (a.d > 8) k += ((Math.round(suund / (2 * Math.PI) * a.d) % a.d) + a.d) % a.d * a.n; else kPeegel = s8 >= 3 && s8 <= 5 ? 1 : 0; return votaKaader(q, k); }
  function lisaAsi(s, al) {
    if (ln + s.plokid.length > LAO || !alusta(s.key, s.labS > .02 || al < .99 ? 1 : 0)) return; const k = s.k; let f = null; if (k.n > 1) f = votaKaader(k.q, k.i + Math.floor(aeg * k.kps + s.x * 3 + 60) % k.n); const l = f ? f.l.id : k.l.id, L = ladu;
    for (let i = 0; i < s.plokid.length; i++) { const p = s.plokid[i], e = ln * SF; for (let j = 0; j < SF; j++) L[e + j] = p[j]; if (f) { L[e] = (s.x + s.y) * PX + (s.peegel ? -(f.ox + f.w) : f.ox) * s.m; L[e + 1] = (s.x - s.y) * PY - s.z * PZ + f.oy * s.m; L[e + 2] = f.w * s.m; L[e + 3] = f.h * s.m; L[e + 4] = s.peegel ? f.u1 : f.u0; L[e + 5] = f.v0; L[e + 6] = s.peegel ? f.u0 : f.u1; L[e + 7] = f.v1; } L[e + 15] = al; L[e + 16] = s.valge * .5; L[e + 18] = s.labS; if (s.esile) { L[e + 19] = 1; L[e + 20] = .72; L[e + 21] = .56; L[e + 22] = .30; if (!s.suur && !L[e + 30]) laiendaE(e, k.l, L[e + 2], L[e + 3]); } L[e + 28] = s.nahtus; if (A.talv && !s.d.lumeta && !s.toas) L[e + 10] += 128; laduL[ln++] = l; } lopeta();
  }
  /* Esiletõst joonistab ääre kuju ümber: laiendame nelinurka 4 tekstuuri piksli võrra */
  function laiendaE(e, l, w, h) { const L = ladu, du = 4 / l.w * Math.sign(L[e + 6] - L[e + 4]), dv = 4 / l.h, dx = 4 * w / (Math.abs(L[e + 6] - L[e + 4]) * l.w), dy = 4 * h / ((L[e + 7] - L[e + 5]) * l.h); L[e] -= dx; L[e + 1] -= dy; L[e + 2] += dx * 2; L[e + 3] += dy * 2; L[e + 4] -= du; L[e + 5] -= dv; L[e + 6] += du; L[e + 7] += dv; if (L[e + 26] < 0) L[e + 26] -= dx; L[e + 30] += 4; }
  /* Langenu, kes kohe tõuseb: hõõgub kuldselt, mida lähemal tõusmisele, seda eredamalt */
  function kuldne(q) { const e = Math.max(0, 1 - q.argeb / 3), f = (.30 + .70 * e) * (.86 + .14 * Math.sin(aeg * (3 + 5 * e) + q.seeme * 9)), v = q.tv; tt[0] = (v ? v[0] : 1) * (1 + .22 * f); tt[1] = (v ? v[1] : 1) * (1 + .08 * f); tt[2] = v ? v[2] : 1; kk[0] = .62 * f; kk[1] = .34 * f; kk[2] = .07 * f; }
  const EL1 = [.05, .11, .22], EL2 = [.24, .15, .03], EL3 = [.30, .17, .05], EL4 = [.16, .07, .34];
  /* Valged ja väikesed kujud (linnuparv, koi) võtavad tugeva vastase värvi täie jõuga vastu ja lähevad kirevaks: neile läheb ainult osa */
  const HELEKUJU = { linnuparv: .38, kasukakoi: .5 };
  function seisundivarv(q) {
    if (q.argeb > 0) { kuldne(q); return; } const s = q.st, v = q.tv, k = q.kuma; tt[0] = v ? v[0] : 1; tt[1] = v ? v[1] : 1; tt[2] = v ? v[2] : 1; kk[0] = k ? k[0] : 0; kk[1] = k ? k[1] : 0; kk[2] = k ? k[2] : 0; if (q.kes === 'kuri' && !k && !q.surnud) { const e = q.t === 'vari' ? EL4 : q.eliit >= 3 ? EL3 : q.eliit === 2 ? EL2 : q.eliit ? EL1 : null; if (e) { kk[0] += e[0]; kk[1] += e[1]; kk[2] += e[2]; } } { const h = HELEKUJU[q.kunst]; if (h) for (let i = 0; i < 3; i++) { tt[i] = 1 + (tt[i] - 1) * h; kk[i] *= h; } } if (!s || q.surnud) return;
    if (s.jaat > 0) { tt[0] *= .62; tt[1] *= .92; tt[2] *= 1.42; kk[0] += .10; kk[1] += .26; kk[2] += .46; } else if (s.aegl > 0) { tt[0] *= .78; tt[1] *= .93; tt[2] *= 1.15; } if (s.myrk > 0) { tt[0] *= .78; tt[1] *= 1.05; tt[2] *= .6; kk[1] += .06; } if (s.polet > 0) { const f = (.7 + .3 * Math.sin(aeg * 17 + q.seeme * 9)) * (q.r * q.m >= .7 ? .35 : 1);      // suur kogu jääb leekides loetavaks
      kk[0] += .75 * f; kk[1] += .24 * f; kk[2] += .04; } if (s.nork > 0) { tt[0] *= .85; tt[1] *= .78; tt[2] *= .95; }
  }
  /* Hajuv laip: äär ja kuma liigi värvi, tõuseb sujuvalt; oma kumaga (võimas) vastane hajub oma värvis */
  function hajuvarv(q) { const c = fx && fx.hajuv && (fx.hajuv[q.liik] || fx.hajuv.olend); if (!c || q.kuma) return; const e = Math.min(1, q.haju * 5) * .55; kk[0] += c[0] * e; kk[1] += c[1] * e; kk[2] += c[2] * e; }
  const INIM = { inimene: 1, h: 1.75 };
  function lisaOlend(q) {
    q.nahtav = false; const pk = pakid.get(q.kunst), al = piira(q.alfa, 0, 1) * q.labip * (q.lap ? 1 - sile(.55, .95, q.lap) : 1); if (al < .01 || q.peidus) return; const X = (q.x + q.y) * PX, Y0 = (q.x - q.y) * PY, Y = Y0 - q.z * PZ, D = q.x - q.y, mina = q.kes === 'mina', hele = mina || q.kes === 'sober' ? 1.12 : 1; if (X < ix0 - 260 || X > ix1 + 260 || Y0 < iy0 - 60 || Y0 > iy1 + 420) return; q.nahtav = true; seisundivarv(q);
    const laip = q.anim === 'surm' && (q.surnud > .5 || q.haju > 0), key = parandaJrk(q.x, q.y, D, X - 34, X + 34) - (laip ? .35 : 0), kihte = 1 + (q.kihid ? Math.min(3, q.kihid.length) : 0), sh = esil, esile = sh && sh.t === 'olend' && sh.id === q.id && !laip;
    if (q.haju > 0) hajuvarv(q);
    // suur koletis kangelase ees: tema kohal on aken, muidu kaoks kangelane bossi taha
    if (!mina && q.r * q.m >= .7) { const v = naha, t = v.me && !laip && D > v.d + .05 && Math.abs(v.x - X) < q.r * q.m * 52 + 12 && v.y > Y0 - ((pk && pk.korgus) || 1.75) * q.m * PZ && v.y < Y0 + 4 ? .85 : 0; q.labS += (t - q.labS) * v.k; if (q.labS < .01) q.labS = 0; }
    const KI = q.kihid, np = KI && KI.length && KI[0][0] === 'p' ? 1 : 0;      // peakate (p_…) käib kohe keha peale, enne relvi
    const su = q.eD > 0 && al > .97 && !q.haju ? q.eT / q.eD : 1, ise = P !== Pb && (mina || q.kes === 'sober'), tous = q.lap ? 1 - q.lap * .92 : 1;      // tous: lapikust varjust tõuseb keha maast üles
    if (ln + 9 > LAO || !alusta(key, (q.labS > .02 ? 1 : 0) | (pk && pk.p.pesad ? (q.kes === 'sober' ? 6 + (q.pesa << 2) : 2) : 0))) return;
    // kaugemas käes olev ese joonistub enne: suundades 0–3 vasak ese all ja relv peal, muidu vastupidi
    // sulades enne mõlemad kehad, siis vana ja uus müts ning relvad: muidu paistaksid uue keha juuksed iga vahetuse ajal läbi mütsi (müts väreles)
    for (let ring = su < 1 ? 0 : 3; ring < 4; ring++) { const w = ring & 1, j0 = su < 1 && ring > 1 ? 1 : 0, j1 = ring < 2 ? 1 : kihte, s8 = w ? q.s8 : q.eS, vA = w ? q.anim : q.eA, vK = w ? q.kn : q.eK, vS = w ? q.suund : s8 * NELJANDIK, ak = al * (w ? Math.min(1, su * 2) : Math.min(1, 2 - su * 2)), tagurpidi = kihte > 2 + np && s8 <= 3; if (ak < .02) continue;
    for (let j = j0; j < j1; j++) {
      const p = !j ? pk : pakid.get(KI[j <= np ? 0 : tagurpidi ? kihte - 1 - j + np : j - 1]); let f = null, pe = 0; if (p && p.lehed.length && p.p.anim) { f = animKaader(p, vA, vS, vK); pe = kPeegel; } if (!f) { if (j || laadib.has(q.kunst)) continue; f = asendus(q.kunst || '?', INIM); pe = 0; }
      const m = q.m, e = ln * SF, L = ladu; L[e] = X + (pe ? -(f.ox + f.w) : f.ox) * m; L[e + 1] = Y + f.oy * m * (1 + q.venib) * tous; L[e + 2] = f.w * m; L[e + 3] = f.h * m * (1 + q.venib) * tous; L[e + 4] = pe ? f.u1 : f.u0; L[e + 5] = f.v0; L[e + 6] = pe ? f.u0 : f.u1; L[e + 7] = f.v1; L[e + 8] = L[e + 9] = D; L[e + 10] = (pe ? 8 : 0) + (f.l.osad ? 16 : 0) + (ise ? 32 : 0); L[e + 11] = 0; L[e + 12] = tt[0] * hele; L[e + 13] = tt[1] * hele; L[e + 14] = tt[2] * hele; L[e + 15] = ak; L[e + 16] = mina ? -q.valge * .55 : q.valge * .6; L[e + 17] = q.helk ? -q.haju : q.haju; L[e + 18] = q.labS; L[e + 19] = 0;
      L[e + 20] = kk[0]; L[e + 21] = kk[1]; L[e + 22] = kk[2]; L[e + 23] = q.seeme; L[e + 24] = 0; L[e + 25] = laip ? .15 : (w || j) && su < 1 ? .604 : .6; L[e + 26] = -Math.max(1, X - L[e]); L[e + 27] = 1; L[e + 28] = mina ? 1 : 0; L[e + 29] = mina ? .16 : q.kes === 'kuri' ? .035 : .07; L[e + 30] = 0; L[e + 31] = q.kalle; if (esile && !j) { L[e + 19] = 1; if (kk[0] + kk[1] + kk[2] < .1) { const v = q.kes === 'kuri'; L[e + 20] = v ? .78 : .60; L[e + 21] = v ? .20 : .56; L[e + 22] = v ? .11 : .38; } laiendaE(e, f.l, L[e + 2], L[e + 3]); } laduL[ln++] = f.l.id;
    } } if (q.sula > 0 && pk) vanaPilt(q, pk, X, Y); lopeta();
  }
  /* Maas roomava keha pilt. Keha voolab kerast välja küljelt, seepärast on roomamise pildid kohast kõrval (paki väli kylg, meetrites vasakule): esimese poole sekundiga (kesk) nihkub ta oma koha peale.
     Seejärel pöörab šeider (aD.w) ta maapinna tasandis pildi suunast tema päris suunda. Nii on pööre pidev ja kõrvuti suundade pildid langevad kokku. Püstist pead ei pöörata, see läheks viltu. */
  const VANA = {}, peegelS = s => s > 2.5 && s < 5.3;      // selle suuna pilt on peegeldatud (RIDA9 ja PEEGEL5)
  function lamab(o, q, pk, an, s, e, X, Y) {
    const k = an === 'liigu' ? 1 : an === 'yle' ? Math.min(1, q.yle * 1.5) : 0, L = ladu; o.nx = o.ny = 0; if (!k) return;
    const d = q.paris - s, b = piira(Math.atan2(Math.sin(d), Math.cos(d)), -1, 1) * k, n = (pk.p.kylg || 0) * q.m * q.kesk * (peegelS(s) ? -1 : 1), C = Math.cos(b), S = Math.sin(b); o.nx = Math.sin(s) * n; o.ny = -Math.cos(s) * n;
    const x = L[e] - X + (o.nx + o.ny) * PX, y = L[e + 1] - Y + (o.nx - o.ny) * PY; L[e] = X + x * C + y * S * PX / PY; L[e + 1] = Y + y * C - x * S * PY / PX; L[e + 11] = b - 8; L[e + 26] = -Math.max(1, X - L[e]);
  }
  /* Eelmine asend hajub uue peal: sama rida mis äsja kirjutatud pildil, ainult kaader ja tugevus on teised. Pöördel kaob vana kiiresti, et kahte ussi näha ei oleks; paigal hingates läheb kaader kaadriks ühtlaselt */
  function vanaPilt(q, pk, X, Y) {
    const e = ln * SF, L = ladu; lamab(q, q, pk, q.anim, q.suund, e - SF, X, Y); if (q.sula < .01) return;
    const f = animKaader(pk, q.sA, q.sS, q.sK), pe = kPeegel, m = q.m; if (!f || ln >= LAO) return; for (let j = 0; j < SF; j++) L[e + j] = L[e - SF + j]; L[e + 11] = 0;
    L[e] = X + (pe ? -(f.ox + f.w) : f.ox) * m; L[e + 1] = Y + f.oy * m; L[e + 2] = f.w * m; L[e + 3] = f.h * m; L[e + 4] = pe ? f.u1 : f.u0; L[e + 5] = f.v0; L[e + 6] = pe ? f.u0 : f.u1; L[e + 7] = f.v1; L[e + 10] = pe ? 8 : 0; L[e + 15] *= q.anim === 'seis' && q.sA === 'seis' ? q.sula : q.sula * q.sula; L[e + 19] = 0; L[e + 26] = -Math.max(1, X - L[e]); L[e + 30] = 0; lamab(VANA, q, pk, q.sA, q.sS, e, X, Y); laduL[ln++] = f.l.id;
  }
  function lisaLeid(o) {
    const X = (o.x + o.y) * PX, D = o.x - o.y, Y = D * PY - (o.z || 0) * PZ; if (X < ix0 - 40 || X > ix1 + 40 || Y < iy0 - 40 || Y > iy1 + 60 || !teadaKoht(o.x, o.y)) return; const k = leiuKaader(o), oma = k.asendus, sm = oma ? 1 : Math.min(1.2, (k.w > k.h * 1.6 || k.h > k.w * 1.6 ? 46 : 32) / Math.max(k.w, k.h)), w = k.w * sm, h = k.h * sm * (oma ? 1 : .80), e = ln * SF, L = ladu, sh = esil, es = sh && sh.t === 'maas' && sh.id === o.id; if (ln >= LAO || !alusta(D - .2, 0)) return;
    L[e] = X - w / 2; L[e + 1] = oma ? Y + k.oy : Y - h * .72; L[e + 2] = w; L[e + 3] = h; L[e + 4] = k.u0; L[e + 5] = k.v0; L[e + 6] = k.u1; L[e + 7] = k.v1; L[e + 8] = L[e + 9] = D; L[e + 10] = L[e + 11] = 0; L[e + 12] = L[e + 13] = L[e + 14] = 1.35; L[e + 15] = 1; for (let j = 16; j < 24; j++) L[e + j] = 0; L[e + 24] = 0; L[e + 25] = .4; L[e + 26] = 0; L[e + 27] = 1; L[e + 28] = 0; L[e + 29] = .10; L[e + 30] = L[e + 31] = 0; if (es) { L[e + 19] = 1; L[e + 20] = .75; L[e + 21] = .66; L[e + 22] = .44; laiendaE(e, k.l, w, h); } laduL[ln++] = k.l.id; lopeta();
  }
  /* Esiletõst: M.siht või see, mille M.vali viimati leidis (hiir asja kohal, sõrme koputus) */
  const valik = { t: '', id: 0, aeg: -9 }; let esil = null;
  const naha = { me: null, x: 0, y: 0, d: 0, q: 0, k: 0 }, ekraanil = s => s.bx1 > ix0 - 8 && s.bx0 < ix1 + 8 && s.by1 > iy0 - 8 && s.by0 < iy1 + 8;
  const teadaKoht = (x, y) => { const X = Math.floor(x), Y = Math.floor(y); return X < 0 || Y < 0 || X >= A.w || Y >= A.h ? 0 : M.udusoda ? A.teada[Y * A.w + X] : 255; };
  const YMB = [0, 0, 2, 0, -2, 0, 0, 2, 0, -2];
  /* Majad, kuhu saab sisse (ala.majad): kui kangelane astub lävele või tuppa, kaob katus koos esiseinaga kolmandiku sekundiga eest. Toa asjad, inimesed, tuled ja leegid on näha ainult siis.
     A.toasK (0–1) = kui palju kangelane on toas: õues läheb hämaramaks ning vihm ja lehed ei lange tuppa */
  const majaK = id => { if (kaardil) return 0; const h = A.majad && A.majad.get(id); return h ? h.a : 0; }, majaAt = (x, y) => { if (A.majad) for (const h of A.majad.values()) { const q = h.q; if (x > q.x0 - .5 && x < q.x1 + .5 && y > q.y0 - .5 && y < q.y1 + .5) return h; } return null; };
  const majasSees = (q, x, y) => x > q.x0 - .15 && x < q.x1 + .15 && y > q.y0 - .15 && y < q.y1 + .15 || Math.abs(x - q.uks.x) < .95 && y > q.uks.y - 1.7 && y <= q.y0;
  function majad(dt, me) {
    const L = A.ala.majad; if (!L || !L.length) { A.toasK = 0; return; } if (!A.majad) A.majad = new Map(L.map(q => [q.id, { q, k: me && majasSees(q, me.x, me.y) ? 1 : 0, a: 0 }])); let t = 0;
    for (const h of A.majad.values()) { const siht = me && majasSees(h.q, me.x, me.y) ? 1 : 0; h.k += piira(siht - h.k, -dt / .34, dt / .34); h.a = sile(0, 1, h.k); t = Math.max(t, h.a); } A.toasK = t;
  }
  function yksAsi(s) {
    let al = 1; const v = naha; if (s.toas) { if (majaK(s.toas) < .004 || kaardil) return; } else if (s.katus) { al = 1 - majaK(s.katus); if (al < .004) return; } if (s.sein >= 0) { al = sile(.55, .95, (A.seinH[s.sein] - .45) / Math.max(.1, A.seinKoht - .45)); if (al < .01) return; }
    if (s.korge) { let t = 0; if (v.me && M.udusoda) { const X = Math.floor(s.x), Y = Math.floor(s.y); for (let q = 0; q < 10; q += 2) { const a = X + YMB[q], b = Y + YMB[q + 1]; if (a >= 0 && b >= 0 && a < A.w && b < A.h) t = Math.max(t, A.teada[b * A.w + a]); } t /= 255; } s.nahtus = t * .8; }
    if (s.katab && al > .99) { let t = 0; if (v.me && s.bx0 < v.x + 12 && s.bx1 > v.x - 12 && s.by0 < v.y - 14 && s.by1 > v.y - 52 && (s.suur ? telgi(s, v.q) : s.x - s.y) > v.d + .05) t = 1; s.labS += (t - s.labS) * v.k; if (s.labS < .01) s.labS = 0; } lisaAsi(s, al);
  }
  /* Lask, mille pilt on asi (l.asi, näiteks 'puusark'): libiseb mööda maad; pikem külg on liikumise suunas, kui l.s ('x' või 'y') ei ütle teisiti */
  const lasuA = new Map();
  function lasuAsi(l) {
    let q = lasuA.get(l.id); if (!q || q.o.p !== l.asi) { if (lasuA.size > 60) lasuA.clear(); const s = l.s || (Math.abs(l.vy || 0) > Math.abs(l.vx || 0) ? 'y' : 'x'); lasuA.set(l.id, q = { o: { p: l.asi, x: l.x, y: l.y, olek: l.olek || '', m: l.m || 1, peegel: s === 'y' ? 1 : 0 }, s: null }); }
    if (!q.s || q.o.x !== l.x || q.o.y !== l.y) { if (l.asi === 'veerekivi') { q.tee = (q.tee || 0) + (l.x - q.o.x) + (l.y - q.o.y); q.o.olek = 'k' + (((Math.floor(-q.tee / .25) % 4) + 4) & 3); } q.o.x = l.x; q.o.y = l.y; q.s = asjast(q.o, 1); if (q.s) q.s.key = parandaJrk(q.s.x, q.s.y, q.s.key, q.s.bx0, q.s.bx1); } if (q.s && ekraanil(q.s) && (!naha.me || teadaKoht(l.x, l.y))) yksAsi(q.s);
  }
  /* Möldri suur tuulik (d.labad kaadrit veerandi pöörde kohta): labad käivad ringi, iili ajal kiiremini. Kiirus muutub sujuvalt */
  function labadeks(s, dt, S) {
    const n = s.d.labad, w = S && S.tuul, siht = w && w.faas === 2 ? 1.15 : w && w.faas === 1 ? .8 : S && S.kaart && S.kaart.tuul ? .55 : .3; if (s.lv === undefined) { s.lv = siht; s.lf = 0; s.lk = []; for (let i = 0; i < n; i++) { const o = Object.assign({}, s.o, { olek: 'k' + i }); s.lk.push(asjast(o, s.liik)); } }
    s.lv += (siht - s.lv) * Math.min(1, dt * .9); s.lf = (s.lf + dt * s.lv) % 1; const q = s.lk[Math.floor(s.lf * n) % n]; if (q && q.k !== s.k) { s.k = q.k; s.plokid = q.plokid; s.bx0 = q.bx0; s.bx1 = q.bx1; s.by0 = q.by0; s.by1 = q.by1; }
  }
  function kogu(S, dt) {
    ln = an = 0; esil = M.siht || (aeg - valik.aeg < .16 ? valik : null); const me = S && S.me, sp = A.spr, v = naha; v.me = me; majad(dt, me); v.k = Math.min(1, dt * 7); if (me) { v.x = (me.x + me.y) * PX; v.y = (me.x - me.y) * PY; v.d = me.x - me.y; v.q = me.x + me.y; }
    for (let i = 0; i < sp.length; i++) if (ekraanil(sp[i])) { if (sp[i].d.labad) labadeks(sp[i], dt, S); yksAsi(sp[i]); }
    const O = (S && S.obj) || A.ala.obj, sh = esil; if (O) for (let i = 0; i < O.length; i++) { const o = O[i]; if (!o.p || o.peidus) continue; const s = objSpr(o); if (!s || !ekraanil(s) || (me && !teadaKoht(s.x, s.y))) continue; s.esile = !!(sh && sh.t === 'obj' && sh.id === o.id); s.valge = Math.max(0, s.valge - dt * 3); yksAsi(s); }
    if (S && S.lasud) for (let i = 0; i < S.lasud.length; i++) if (S.lasud[i].asi) lasuAsi(S.lasud[i]);
    const m = S && S.maas; if (m) for (let i = 0; i < m.length; i++) lisaLeid(m[i]);
    for (let i = 0; i < olL.length; i++) { const q = olL[i], h = A.majad && majaAt(q.x, q.y); if (h && h.a < .004) { q.nahtav = false; continue; } lisaOlend(q); }      // kinnise maja sees ei paista kedagi, ka mitte läbi poolläbipaistva katuse
  }
  function jarjesta() {
    for (let i = 0; i < an; i++) jrk[i] = i; for (let v = 121; v > 0; v = (v / 3) | 0) for (let i = v; i < an; i++) { const t = jrk[i], k = votmed[t]; let j = i; for (; j >= v && votmed[jrk[j - v]] > k; j -= v) jrk[j] = jrk[j - v]; jrk[j] = t; }
    let n = 0, b = null; pn = 0; for (let q = 0; q < an; q++) { const a = jrk[q], lp = lipud[a]; for (let i = esim[a], z = i + mitu[a]; i < z; i++) {
      const l = laduL[i]; let p = -1; if (b && b.lipp === lp) for (let j = 0; j < b.k; j++) if (b.l[j] === l) p = j; if (p < 0) { if (b && b.lipp === lp && b.k < 4) { p = b.k; b.l[b.k++] = l; } else { if (pn >= partiid.length) return n; b = partiid[pn++]; b.i = n; b.n = 0; b.k = 1; b.l[0] = l; b.lipp = lp; p = 0; } }
      const e = i * SF, d = n * SF; for (let j = 0; j < SF; j++) valmis[d + j] = ladu[e + j]; valmis[d + 10] += p; b.n++; n++; } } return n;
  }

  /* ---------- Valgused ---------- */
  const VM = 64, TUG = 2.75, vaL = new Float32Array(VM * 12), rgL = new Float32Array(16 * 64 * 4), kandid = []; for (let i = 0; i < 260; i++) kandid.push({ x: 0, y: 0, h: 0, r: 0, cr: 0, cg: 0, cb: 0, oma: 0, id: 0, w: 0, s: .2, ring: 0 }); let kn = 0, ladS = 0, ladC = 1, rm = 0;
  function pakuValgus(x, y, h, r, cr, cg, cb, oma, id, s, ring) { if (kn >= kandid.length || r <= .05 || cr + cg + cb <= .004) return; const X = (x + y) * PX, Y = (x - y) * PY, q = r * 46; if (X + q < ix0 || X - q > ix1 || Y + q * .6 < iy0 || Y - q * .6 > iy1 + 60) return; const k = kandid[kn++], cx = (X - CX) / 420, cy = (Y - CY) / 420; k.x = x; k.y = y; k.h = h; k.r = r; k.cr = cr; k.cg = cg; k.cb = cb; k.oma = oma; k.id = id; k.s = s || .22; k.ring = ring || 0; k.w = (cr + cg + cb) * r / (1 + cx * cx + cy * cy); }
  const virve = (s, v) => { if (!v) return 1; const t = aeg * 7 + s * 13.7, a = Math.sin(t) * .35 + Math.sin(t * 2.3 + s) * .3 + Math.sin(t * 5.1 + s * 2) * .2 + Math.sin(t * .63 + s * 5) * .35; return 1 - v * (.42 - .42 * a); };
  /* Varju heitev ring selle valguse ritta; kui koht on täis, jääb lähem */
  function varjaja(k, e, x, y, rr, hh) { const dx = x - k.x, dy = y - k.y, d = dx * dx + dy * dy; if (d > k.r * k.r || d < .02) return; let o = -1; if (rm < kv.ringe) o = rm++; else { let vd = d; for (let j = 0; j < rm; j++) { const q = e + j * 4, ax = rgL[q] - k.x, ay = rgL[q + 1] - k.y, D = ax * ax + ay * ay; if (D > vd) { vd = D; o = j; } } if (o < 0) return; } const q = e + o * 4; rgL[q] = x; rgL[q + 1] = y; rgL[q + 2] = rr; rgL[q + 3] = hh; }
  function valgused(S, dt) {
    kn = 0; const me = S && S.me, O = S && S.olendid; if (A.valgusM !== A.objS.size) ehitaValgused();
    for (let i = 0; i < A.valgused.length; i++) { const q = A.valgused[i], tk = (me ? teadaKoht(q.x, q.y) / 255 : 1) * (q.toas ? majaK(q.toas) : q.katus ? 1 - majaK(q.katus) : 1); if (tk < .004) continue; const f = virve(q.seeme, q.vir) * TUG * tk * tk, j = q.vir * .05;      // tk: äsja avastatud lambi valgus tuleb sama sujuvalt kui koht ise, mitte ühe kaadriga (ruudus, sest silm näeb pimedas ka kuueteistkümnendikku valgusest hüppena)
      pakuValgus(q.x + Math.sin(aeg * 5.3 + q.seeme) * j, q.y + Math.cos(aeg * 4.1 + q.seeme * 2) * j, q.h, q.r, q.v[0] * f, q.v[1] * f, q.v[2] * f, q.oma, 0, .22); }
    if (O) for (let i = 0; i < O.length; i++) { const o = O[i], v = o.valgus || (o.eliit >= 3 && o.kes === 'kuri' ? BOSSIV : null); if (!v || o.surnud || o === me || o.peidus) continue; const q = vis.get(o.id), f = TUG * .9 * (q ? q.alfa * (1 - q.haju) : 1) * virve(q ? q.seeme : 0, .12), c = v.v || KV0; pakuValgus(o.x, o.y, (v.h || 1) + (o.z || 0), v.r || 4, c[0] * f, c[1] * f, c[2] * f, .1, o.id, .2); }
    if (me) { const v = me.valgus, c = (v && v.v) || VAIKE, k = Math.min(1, dt * 9); ladC += (Math.cos(me.suund || 0) - ladC) * k; ladS += (Math.sin(me.suund || 0) - ladS) * k; const f = TUG * (v ? .78 : .5) * (A.ala.sees ? 1.45 : 1.15) * virve(.37, .10) * (A.paev ? 1 - pv.leitse * (.93 - .30 * suurAt(me.x, me.y)) : 1); pakuValgus(me.x + ladC * .22 - ladS * .36, me.y + ladS * .22 + ladC * .36, (v && v.h) || 1.25, ((v && v.r) || 6) * (A.ala.sees ? 1.2 : 1), c[0] * f, c[1] * f, c[2] * f, .1, me.id, .24); }
    if (fx) fx.valgused(pakuValgus, S);
    let lained = 0; for (let i = 0; i < kn; i++) if (kandid[i].ring) lained++; M.info.laineid = lained; const n = Math.min(kn, kv.valgusi + lained, VM); for (let i = 0; i < n; i++) { let b = i; for (let j = i + 1; j < kn; j++) if (kandid[j].w > kandid[b].w) b = j; const t = kandid[i]; kandid[i] = kandid[b]; kandid[b] = t; }      // tähtsamad ette
    for (let i = 0; i < n; i++) {
      const k = kandid[i], e = i * 64, r = k.r, d = i * 12; rm = 0; if (!k.ring) for (let j = 0; j < olL.length; j++) { const q = olL[j]; if (q.nahtav && q.id !== k.id && q.alfa > .3 && q.surnud < .6 && q.z < 1) varjaja(k, e, q.x, q.y, Math.min(.34, q.r * .72) * Math.min(1.6, q.m), 1.75 * q.m); }
      if (!k.ring) for (let gy = Math.max(0, k.y - r) >> 2, gz = (k.y + r) >> 2; gy <= gz; gy++) for (let gx = Math.max(0, k.x - r) >> 2, gw = (k.x + r) >> 2; gx <= gw; gx++) { const g = A.ruudustik.get(gy * 4096 + gx); if (g) for (let j = 0; j < g.length; j += 4) varjaja(k, e, g[j], g[j + 1], g[j + 2], g[j + 3]); }
      vaL[d] = k.x; vaL[d + 1] = k.y; vaL[d + 2] = k.h; vaL[d + 3] = r; vaL[d + 4] = k.cr; vaL[d + 5] = k.cg; vaL[d + 6] = k.cb; vaL[d + 7] = k.ring ? Math.max(k.s, lk.q * 1.6) : k.s; vaL[d + 8] = k.oma; vaL[d + 9] = i; vaL[d + 10] = rm; vaL[d + 11] = k.ring;      // laine ei tohi olla valguskaardi ruudust kitsam, muidu ta väreleb
    }
    return n;
  }
  const VAIKE = [1, .74, .46], BOSSIV = { r: 6.5, h: 3, v: [.62, .50, .38] };      // boss peab ka pimedas saalis välja paistma

  /* ---------- Tegelaste varjud taevavalguses: siluett maas ---------- */
  const vaV = new Float32Array(120 * 16), vaP = []; let vaN = 0; for (let i = 0; i < 40; i++) vaP.push({ i: 0, n: 0, l: [0, 0, 0, 0], k: 0 });
  function varjud() {
    vaN = 0; if (!A.kuuOn) return 0; let n = 0, b = null, rx = -kuu.hy, ry = kuu.hx; if (rx + ry < 0) { rx = -rx; ry = -ry; } const tg = piira((A.ala.ilm && A.ala.ilm.tugevus != null ? A.ala.ilm.tugevus : 1) * 1.1, 0, 1);
    for (let i = 0; i < olL.length; i++) { const q = olL[i]; if (!q.nahtav || q.alfa < .1) continue; const kihte = 1 + (q.kihid ? Math.min(3, q.kihid.length) : 0); for (let j = 0; j < kihte && n < 118; j++) {
      const p = pakid.get(j ? q.kihid[j - 1] : q.kunst); if (!p || !p.lehed.length || !p.p.anim) continue; const f = animKaader(p, q.anim, q.suund, q.kn); if (!f) continue; const pe = kPeegel; let s = -1; if (b) for (let z = 0; z < b.k; z++) if (b.l[z] === f.l.id) s = z; if (s < 0) { if (b && b.k < 4) { s = b.k; b.l[b.k++] = f.l.id; } else { if (vaN >= vaP.length) return n; b = vaP[vaN++]; b.i = n; b.n = 0; b.k = 1; b.l[0] = f.l.id; s = 0; } }
      const M1 = q.m / 45.2548, l = (pe ? -(f.ox + f.w) : f.ox) * M1, yl = -f.oy * q.m / PZ * kuu.cot * (q.anim === 'surm' ? .4 : 1) * (A.paev && (q.kes === 'mina' || q.kes === 'sober') ? sega(1, HV.pikk, Math.max(0, pv.k)) : 1), e = n * 16, zn = q.z * kuu.cot, a = vaV; a[e] = q.x - kuu.hx * zn + (q.sjO ? q.nx : 0); a[e + 1] = q.y - kuu.hy * zn + (q.sjO ? q.ny : 0); a[e + 2] = rx; a[e + 3] = ry; a[e + 4] = -kuu.hx * yl; a[e + 5] = -kuu.hy * yl; a[e + 6] = l; a[e + 7] = l + f.w * M1; a[e + 8] = pe ? f.u1 : f.u0; a[e + 9] = f.v0; a[e + 10] = pe ? f.u0 : f.u1; a[e + 11] = f.v1; a[e + 12] = s; a[e + 13] = .52 * tg * q.alfa * q.labip * (1 - q.haju) * (q.sjO ? 1 - .92 * q.lapik : 1); a[e + 14] = 1; a[e + 15] = 0; n++; b.n++; } } return n;
  }

  /* ================= Päevasaar: kangelase sinine vari, teiste pruunid varjud, leitse =================
     Kangelase vari on osa valgusest, mitte maha joonistatud plekk: kiht kihi haaval (keha, peakate, relv) tehakse temast varjupilt (tx.hv, üks veerg kangelase kohta) ja maapinna, seina ning sprite'i šeider küsivad sealt igas punktis, kas see on varjus (PAEVV, paevas).
     Nii langeb vari ka üle kivide ja kehade, on vee peal sama sinine ja kattub teiste varjudega ilma topelt tumenemata. Seina taha ta ei ulatu: loik ütleb 25 kohas risti varjuga, mitu meetrit on seinani.
     Teiste varjud lähevad ekraani ruumis puhvrisse tx.dv (gl.MAX) ja sealt samasse valemisse: vari võtab ära otsese valguse ja alles jääb taevavalgus, mis on pruunikas, kangelase varjus aga sinine. */
  const HV = { N: 6, W: 128, H: 448, lai: 3, ots: 8.7, pikk: 2.1 };      // varjupilt: veerge, veeru mõõt pikslites; mitu meetrit see katab (risti, piki); mitu korda on kangelase vari pikem kui teistel
  const SINI = [.52, .80, 1.38], JAHE = [.56, .92, 1.50], pv = { k: -1, kasv: 0, leitse: 0, n: 0, toon: null, tooni: '', koht: [], ux: 0, uy: 0, vx: 0, vy: 0 }; for (let i = 0; i < HV.N; i++) pv.koht.push({ id: 0, x: 0, y: 0, tug: 0, q: null, lisa: null, uus: false, loik: new Float32Array(25), lx: 1e9, ly: 0, hx: 0, hy: 0, lh: 9, a: null, s: 1, va: 1 });
  let kaardil = false;
  /* Mitu meetrit saab vari kohast (x, y) valgusest eemale minna, enne kui sein või maja ette tuleb: 25 rida üle varjupildi laiuse */
  function loikab(z) {
    if (!fx || !fx.seinani || Math.abs(z.x - z.lx) + Math.abs(z.y - z.ly) + Math.abs(z.hx + z.hy * 2 + z.s - z.lh) < .02) return; z.lx = z.x; z.ly = z.y; z.lh = z.hx + z.hy * 2 + z.s; let rx = -z.hy, ry = z.hx; if (rx + ry < 0) { rx = -rx; ry = -ry; } for (let j = 0; j < 25; j++) { const u = (j / 24 - .5) * HV.lai * z.s, s = u < 0 ? -1 : 1, a = Math.abs(u); z.loik[j] = a > .01 && fx.seinani(z.x, z.y, rx * s, ry * s, a) < a - .01 ? 0 : fx.seinani(z.x + rx * u, z.y + ry * u, -z.hx, -z.hy, (HV.ots + 1) * z.s) / z.s; }
  }
  /* Kust valgus sellele varjule paistab. Tavaliselt päikese poolt; kui põleb Koidu latern (S.varn), siis laternast, ja vari pöördub umbes veerand sekundiga ümber (sim-vari.js: kelleSuund) */
  function varjusuund(z, q, S, dt) {
    const v = q && S && S.varn, k0 = Math.atan2(kuu.hy, kuu.hx); z.s = q ? 1 + Math.round(piira((q.variK || 1) - 1, 0, .5) * 20) / 20 : 1; if (!v && z.a === null) { z.hx = kuu.hx; z.hy = kuu.hy; return; }
    const siht = v && Math.hypot(v.x - q.x, v.y - q.y) > .15 ? Math.atan2(v.y - q.y, v.x - q.x) : k0; if (z.a === null) z.a = k0; let d = (siht - z.a) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; z.a += d * Math.min(1, dt * 11); if (!v && Math.abs(d) < .02) { z.a = null; z.hx = kuu.hx; z.hy = kuu.hy; } else { z.hx = Math.cos(z.a); z.hy = Math.sin(z.a); }
  }
  /* Kelle varjud on praegu maas ja kui tugevalt. ilm.vari 0 … 1: kui see läheb nullist üheks (ülesõit), kukub vari jalgadest maha pooleteise sekundiga */
  function paevaKohad(S, dt) {
    const ilm = A.ala.ilm || TYHI, siht = A.kuuOn ? piira(+ilm.vari || 0, 0, 1) : 0; pv.k = pv.k < 0 ? siht : siht > pv.k ? Math.min(siht, pv.k + dt / 1.5) : Math.max(siht, pv.k - dt / .8); pv.kasv = 1 - Math.pow(1 - pv.k, 2.4); for (const z of pv.koht) { z.q = null; z.tug = 0; } if (pv.k < .01 || !S) { for (const z of pv.koht) z.lisa = null; return; }
    for (const q of olL) { const mina = q.kes === 'mina'; if (!mina && q.kes !== 'sober') continue; const z = pv.koht[mina ? 0 : 1 + q.pesa % 3]; z.lisa = null; z.q = q; varjusuund(z, q, S, dt); z.x = q.x - z.hx * q.z * kuu.cot; z.y = q.y - z.hy * q.z * kuu.cot; z.va = sega(z.va, q.valgeV ? 0 : 1, Math.min(1, dt * 9)); z.tug = z.va * Math.min(1, pv.k * 3) * piira(q.alfa, 0, 1) * q.labip * (1 - q.haju) * (1 - suurAt(q.x, q.y)); if (z.tug > .004) loikab(z); }
    // S.lisavarjud (Varjulõikaja): maha jäetud vari on kangelase siluett sel hetkel, kui ta tekkis; pilti rohkem ei uuendata, lõpus vajub ta pooles sekundis maasse
    const LV = S.lisavarjud; for (const z of pv.koht) if (z.lisa && !(LV && LV.includes(z.lisa))) z.lisa = null; if (!LV) return;
    for (let i = LV.length - 1; i >= 0; i--) {
      const l = LV[i]; let z = null, vaba = null; for (let j = HV.N - 1; j > 0; j--) { const k = pv.koht[j]; if (k.lisa === l) z = k; else if (!k.lisa && !k.q && !vaba) vaba = k; }
      if (!z) { if (!vaba) continue; let b = null, bd = 9; for (const q of olL) if (q.kes === 'mina' || q.kes === 'sober') { const d = Math.hypot(q.x - l.x, q.y - l.y); if (!b || d < bd) { b = q; bd = d; } } if (!b) continue; z = vaba; z.lisa = l; z.uus = true; z.x = l.x; z.y = l.y; z.oma = b; z.a = null; varjusuund(z, null, S, dt); loikab(z); }
      z.tug = Math.min(1, pv.k * 3) * piira(l.t / .5, 0, 1);
    }
  }
  function paevaVarjud() {
    if (!tx.hv) { tx.hv = tekstuur(gl.RG8, HV.W * HV.N, HV.H); fb.hv = puhver(tx.hv); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); } const pw = Math.max(2, cw >> 1), ph = Math.max(2, ch >> 1); if (!tx.dv || tx.dv.w !== pw || tx.dv.h !== ph) { kustuta(tx.dv); if (fb.dv) gl.deleteFramebuffer(fb.dv); tx.dv = tekstuur(gl.RG8, pw, ph); fb.dv = puhver(tx.dv); }
    gl.disable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendEquation(gl.MAX); gl.blendFunc(gl.ONE, gl.ONE); gl.clearColor(0, 0, 0, 0);
    if (pv.n) {
      const p = P.hvari, u = p.u; gl.bindFramebuffer(gl.FRAMEBUFFER, fb.hv); gl.useProgram(p.p); gl.bindVertexArray(vo.tyhi); gl.uniform4f(u.uQ, 0, 0, 1, 1); gl.uniform4f(u.uT, 1.25, 1.95, .008, .024);
      for (let j = 0; j < HV.N; j++) {
        const z = pv.koht[j], q = z.lisa ? z.uus && z.oma : z.q; if (!q || z.tug < .004) continue; z.uus = false; z.oma = null; gl.enable(gl.SCISSOR_TEST); gl.scissor(j * HV.W, 0, HV.W, HV.H); gl.clear(gl.COLOR_BUFFER_BIT); gl.disable(gl.SCISSOR_TEST); gl.viewport(j * HV.W, 0, HV.W, HV.H); gl.uniform1f(u.uMis, 0);
        for (let i = 0, kihte = 1 + (q.kihid ? Math.min(3, q.kihid.length) : 0); i < kihte; i++) { const k = pakid.get(i ? q.kihid[i - 1] : q.kunst); if (!k || !k.lehed.length || !k.p.anim) continue; const f = animKaader(k, q.anim, q.suund, q.kn); if (!f) continue; const pe = kPeegel, M1 = q.m / 45.2548; seo(0, f.l.V); gl.uniform4f(u.uU, pe ? f.u1 : f.u0, f.v0, pe ? f.u0 : f.u1, f.v1); gl.uniform4f(u.uS, (pe ? -(f.ox + f.w) : f.ox) * M1, f.w * M1, Math.max(.05, -f.oy * q.m / PZ * kuu.cot * sega(.12, HV.pikk, pv.kasv) * (q.anim === 'surm' ? .4 : 1)), 1); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
        gl.uniform1f(u.uMis, 1); gl.uniform1fv(u.uLoik, z.loik); gl.colorMask(false, true, false, false); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.colorMask(true, true, true, true);
      }
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb.dv); gl.viewport(0, 0, Math.max(1, rw >> 1), Math.max(1, rh >> 1)); gl.clear(gl.COLOR_BUFFER_BIT); seo(11, tx.nah); const n = kujudMaas(); if (n) { gl.useProgram(P.dvari.p); gl.bindVertexArray(vo.vari.v); laadi(vo.vari, vaV, n); for (let i = 0; i < vaN; i++) { const b = vaP[i], l0 = seoLehed(b, false); if (!l0) continue; gl.uniform2fv(P.dvari.u.uTx, txA); nihe(vo.vari, b.i); kopeeri(b.n); } }
    gl.blendEquation(gl.FUNC_ADD); gl.disable(gl.BLEND);
  }
  const varjune = q => !!q.tv && q.tv[0] + q.tv[1] + q.tv[2] < .21;      // must toon (o.varv) = olend ise on vari
  /* Teiste olendite siluetid maas. varjukoht: vari lamab paigal mujal kui olend ise; lapik (peremeheta vari): keha ei ole, ainult vari, ja see on teistest tumedam */
  function kujudMaas() {
    vaN = 0; if (!A.kuuOn) return 0; let n = 0, b = null, rx = -kuu.hy, ry = kuu.hx; if (rx + ry < 0) { rx = -rx; ry = -ry; } const tg = piira((A.ala.ilm && A.ala.ilm.tugevus != null ? A.ala.ilm.tugevus : 1) * 1.1, 0, 1);
    for (let i = 0; i < olL.length; i++) {
      const q = olL[i], k = q.vk; if (q.kes === 'mina' || q.kes === 'sober') continue; const must = !k && varjune(q), al = (k ? 1 : q.peidus ? 0 : q.alfa * (must ? q.lap : q.labip)) * (1 - q.haju); if (al < .05) continue; const x = k ? k.x : q.x, y = k ? k.y : q.y, X = (x + y) * PX, Y = (x - y) * PY; if (X < ix0 - 240 || X > ix1 + 240 || Y < iy0 - 220 || Y > iy1 + 60) continue; const kihte = 1 + (q.kihid ? Math.min(3, q.kihid.length) : 0);      // püsti tõusnud vari (must) ei heida ise varju
      for (let j = 0; j < kihte && n < 118; j++) {
        const p = pakid.get(j ? q.kihid[j - 1] : q.kunst); if (!p || !p.lehed.length || !p.p.anim) continue; const f = k ? animKaader(p, 'seis', k.suund || 0, 0) : animKaader(p, q.anim, q.suund, q.kn); if (!f) continue; const pe = kPeegel; let s = -1; if (b) for (let z = 0; z < b.k; z++) if (b.l[z] === f.l.id) s = z; if (s < 0) { if (b && b.k < 4) { s = b.k; b.l[b.k++] = f.l.id; } else { if (vaN >= vaP.length) return n; b = vaP[vaN++]; b.i = n; b.n = 0; b.k = 1; b.l[0] = f.l.id; s = 0; } }
        const M1 = q.m / 45.2548, l = (pe ? -(f.ox + f.w) : f.ox) * M1, yl = -f.oy * q.m / PZ * kuu.cot * (!k && q.anim === 'surm' ? .4 : 1) * (must ? .25 + .75 * q.lap : 1), e = n * 16, zn = k ? 0 : q.z * kuu.cot, a = vaV; a[e] = x - kuu.hx * zn + (!k && q.sjO ? q.nx : 0); a[e + 1] = y - kuu.hy * zn + (!k && q.sjO ? q.ny : 0); a[e + 2] = rx; a[e + 3] = ry; a[e + 4] = -kuu.hx * yl; a[e + 5] = -kuu.hy * yl; a[e + 6] = l; a[e + 7] = l + f.w * M1; a[e + 8] = pe ? f.u1 : f.u0; a[e + 9] = f.v0; a[e + 10] = pe ? f.u0 : f.u1; a[e + 11] = f.v1; a[e + 12] = s; a[e + 13] = tg * al * (q.sjO && !k ? 1 - .92 * q.lapik : 1); a[e + 14] = 1 + (k ? 0 : q.lap); a[e + 15] = k ? 1 : 0; n++; b.n++; }
    } return n;
  }
  /* Kaadri ühised väärtused päevasele pildile. Leitse (0 … 1) tuleb valgusest endast: kui ala.lavastus teeb ööst päeva, läheb ka pilt sujuvalt kaasa; ilm.leitse sunnib selle peale. */
  function paevaYld(ilm) {
    const ta = ilm.taust || TA, kv2 = ilm.varv || KV0, tu = ilm.tugevus == null ? 1 : ilm.tugevus, ud = ilm.udu || TYHI, uv = ud.v || UV0, t0 = LUMI(ta) * HT, L = t0 + LUMI(kv2) * tu * HK * .52, le = pv.leitse = kaardil ? 0 : ilm.leitse != null ? piira(ilm.leitse, 0, 1) : sile(.72, 1.30, L), y = pvY, sv = ilm.serv; let i = 0; const p4 = (a, b, c, d) => { y[i++] = a; y[i++] = b; y[i++] = c; y[i++] = d; };
    let n = 0; if (!kaardil) for (let j = 0; j < HV.N; j++) { const z = pv.koht[j]; if (z.tug < .004) continue; const e = 20 + n++ * 4; y[e] = z.x; y[e + 1] = z.y; y[e + 2] = Math.min(.998, z.tug) + Math.round((z.s - 1) * 20); y[e + 3] = j + (z.a === null ? 0 : 8 * (1 + Math.round(((z.a / (Math.PI * 2)) % 1 + 1) % 1 * 4095))); } pv.n = n; const sk = L * .235, jk = kaardil ? 0 : 1;
    p4(le, n, HV.ots, HV.lai); p4(SINI[0] * sk, SINI[1] * sk, SINI[2] * sk, Math.max(.05, kuu.cot * HV.pikk * pv.kasv)); p4(sega(ta[0] * HT, JAHE[0] * t0, jk), sega(ta[1] * HT, JAHE[1] * t0, jk), sega(ta[2] * HT, JAHE[2] * t0, jk), .30);
    const h = sega(uv[0] * .3 + uv[1] * .6 + uv[2] * .1, 1, 0) * .28; p4((uv[0] * .72 + h) * L * .66, (uv[1] * .72 + h) * L * .66, (uv[2] * .72 + h) * L * .66, le * Math.min(.9, .50 + (ud.tihedus || 0) * 2)); if (sv && !kaardil) { const c = Math.cos(sv.suund || 0), s = Math.sin(sv.suund || 0); p4(c, s, sv.x * c + sv.y * s, 1); } else p4(0, 0, 0, 0);
    if (!kaardil) { pv.vx += pv.ux; pv.vy += pv.uy; pv.ux = pv.uy = 0; } y[44] = pv.vx; y[45] = pv.vy;      // vesi voolab sama kiiresti kui asjad, mis temas ujuvad (o.ujub)
    gl.bindBuffer(gl.UNIFORM_BUFFER, bf.paev); gl.bufferSubData(gl.UNIFORM_BUFFER, 0, pvY);
  }
  /* Värvitoon päevasel alal: ilm.toon on nimi või kahe nime segu ['oo', 'paev', 0 … 1]. Kui nimi vahetub mängu ajal, läheb pilt uude tooni kuue sekundiga. */
  function paevaToon(ilm, dt) {
    const lame = n => { const t = TOONID[n] || TOONID[A.ala.id] || TOONID.vaikimisi; return [...t[0], ...t[1], t[2], t[3], t[4], t[5]]; }, q = ilm.toon, kaks = Array.isArray(q), tv = kaks ? lame(q[1]).map((v, i) => sega(lame(q[0])[i], v, piira(q[2] || 0, 0, 1))) : lame(q), nimi = kaks ? '' : String(q); if (!pv.toon || kaks) { pv.toon = tv; pv.tooni = nimi; pv.toonA = tv; pv.toonT = 1; } else if (nimi !== pv.tooni) { pv.tooni = nimi; pv.toonA = pv.toon; pv.toonT = 0; }
    if (pv.toonT < 1) { pv.toonT = Math.min(1, pv.toonT + dt / 6); const k = sile(0, 1, pv.toonT); pv.toon = pv.toonA.map((v, i) => sega(v, tv[i], k)); } else pv.toon = tv; const t = pv.toon; return [[t[0], t[1], t[2]], [t[3], t[4], t[5]], t[6], t[7], t[8], t[9]];
  }

  /* ================= Joonistamine ================= */
  function seoValgus() { if (P !== Pb) { seo(17, tx.hv || tx.must); seo(18, (!kaardil && tx.dv) || tx.must); } seo(8, tx.L0); seo(9, tx.L1); seo(10, tx.L2); seo(11, tx.nah); seo(12, A.tKuu); seo(13, tx.myra); seo(14, A.tSdf); }
  const txA = new Float32Array(8);
  function seoLehed(b, normaal) { let l0 = null; for (let j = 0; j < 4; j++) { const l = (j < b.k && lehed[b.l[j]]) || l0; if (!l) continue; if (!l0) l0 = l; txA[j * 2] = 1 / l.w; txA[j * 2 + 1] = 1 / l.h; seo(j, l.V); if (normaal) seo(4 + j, l.N); } return l0; }
  /* Kangelase riided: osade värvid (R.valimus) ja pakkide keskmised toonid šeideri massiivideks */
  const riided = () => ({ v: '', A: new Float32Array(64), B: new Float32Array(64), C: new Float32Array(64), M: new Float32Array(64) }), riietus = [riided(), null, null, null];      // 0 = mina, 1 + o.pesa = sõber samas maailmas (koos.js); sõbra oma tehakse alles siis, kui ta kohale jõuab
  function arvutaRiided(q, ryy, ids) {
    let v = ryy ? ryy.v : '-'; for (const id of ids) v += '|' + id + (pakid.has(id) ? 1 : 0); if (v === q.v) return q; q.v = v; q.A.fill(0); q.C.fill(0); for (let i = 0; i < 16; i++) { q.B[i * 4] = 2; q.B[i * 4 + 1] = q.B[i * 4 + 2] = q.B[i * 4 + 3] = 0; q.M[i * 4] = q.M[i * 4 + 1] = q.M[i * 4 + 2] = 1; }
    for (const id of ids) { const p = pakid.get(id), k = p && p.p.pesad; if (k) for (const n in k) { const m = k[n], i = n * 4, l = Math.max(.004, m[0] * .2126 + m[1] * .7152 + m[2] * .0722); q.B[i] = 1 / l; q.M[i] = m[0] / l; q.M[i + 1] = m[1] / l; q.M[i + 2] = m[2] / l; } }
    if (ryy) for (const n in ryy.osad) { const o = ryy.osad[n], i = n * 4; q.A.set(o.v, i); q.A[i + 3] = o.t; q.B[i + 1] = o.a; q.B[i + 2] = o.l; q.B[i + 3] = o.ls; if (o.k) q.C.set(o.k, i); } return q;
  }
  const saadaRiided = (u, q) => { gl.uniform4fv(u.uRa, q.A); gl.uniform4fv(u.uRb, q.B); gl.uniform4fv(u.uRc, q.C); gl.uniform4fv(u.uRm, q.M); };
  function joonistaSpr(peegelda) {
    let p = null, r0 = null; gl.bindVertexArray(vo.spr.v); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); const mip = !dprSuur();
    for (let i = 0; i < pn; i++) {
      const b = partiid[i], l0 = seoLehed(b, true), pp = b.lipp & 2 ? P.sprK : P.spr; if (!l0) continue; if (pp !== p) { p = pp; gl.useProgram(p.p); gl.uniform1f(p.u.uPeegelda, peegelda ? 1 : 0); r0 = null; } if (b.lipp & 2) { const r = riietus[b.lipp >> 2] || riietus[0]; if (r !== r0) saadaRiided(p.u, r0 = r); }
      gl.depthMask(!(b.lipp & 1)); gl.uniform1f(p.u.uLod, mip ? Math.max(0, Math.log2(2 * l0.V.w / l0.w / (pxs * (peegelda ? .5 : 1))) - .35) : 0); gl.uniform2fv(p.u.uTx, txA); nihe(vo.spr, b.i); kopeeri(b.n);
    } gl.depthMask(true);
  }
  function vettNaha() { const s0 = Math.floor(ix0 / PX), s1 = ix1 / PX, d0 = Math.floor(iy0 / PY), d1 = iy1 / PY; for (let d = d0; d <= d1; d++) for (let s = s0 + ((s0 + d) & 1); s <= s1; s += 2) { const x = (s + d) / 2, y = (s - d) / 2; if (x >= 0 && y >= 0 && x < A.w && y < A.h && A.vesiRuut[y * A.w + x]) return true; } return false; }
  const pix = new Uint8Array(4), pixF = new Float32Array(4); let mt = 0; const moot = n => { const q = M.moot; if (!q) return; const uj = gl.getParameter(gl.IMPLEMENTATION_COLOR_READ_TYPE) !== gl.UNSIGNED_BYTE; gl.readPixels(0, 0, 1, 1, gl.RGBA, uj ? gl.FLOAT : gl.UNSIGNED_BYTE, uj ? pixF : pix); const t = performance.now(); if (n) q[n] = (q[n] || 0) + t - mt; mt = t; };
  M.kaader = (dt, S) => {
    if (labi || kadunud || !gl || gl.isContextLost()) return; dt = piira(dt || 0, 0, .1); const t0 = performance.now(); aeg += dt; kaadreid++; M.info.joonistusi = 0; if (!tx.hdr || (kaadreid % 30 === 0 && (konteiner.clientWidth !== W || konteiner.clientHeight !== H))) M.suurus();
    vaade(dt); if (!A || !A.valmis || laeb) { gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, cw, ch); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT); return; }
    if (!maailmAlates) maailmAlates = performance.now();
    if (A.uuenda || !A.tPind) { A.esimene = true; ehitaAla(); } pime = Math.max(0, pime - dt * 2.2); if (kaadreid % 20 === 0) { const k = muutused(); if (k) ehitaAla(k); else if (A.paev && suurMuutus()) { kustuta(A.tKuu); A.suur = null; ehitaKuuvari(); } }      // uks läks lahti või sein kadus
    yhisValge = yhisValge < .004 ? 0 : yhisValge * Math.exp(-dt * 8);      // välgatus kustub päris aja järgi ja sujuvalt, umbes 0,3 s
    const me = (S && S.me) || null; if (!me) S = null; vaatle(me, dt); seinakorgused(me, dt); olendid(S, dt); if (me && me.kunst) arvutaRiided(riietus[0], me.ryy, [me.kunst].concat(me.kihid || [])); if (S && S.teised) for (const q of S.teised) if (q.kunst && q.pesa < 3) arvutaRiided(riietus[1 + q.pesa] || (riietus[1 + q.pesa] = riided()), q.ryy, [q.kunst].concat(q.kihid || [])); kogu(S, dt); const sn = jarjesta(); if (fx) fx.samm(dt, S); if (A.paev) paevaKohad(S, dt); const vn = valgused(S, dt), maaN = kontrolliTykke(); yldised(S); if (P !== Pb) paevaYld(A.ala.ilm || TYHI); moot();
    // 1. valguskaart
    gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.bindFramebuffer(gl.FRAMEBUFFER, fb.L); gl.viewport(0, 0, lk.W, lk.H); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    if (vn) { seo(0, tx.ringid); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 16, vn, gl.RGBA, gl.FLOAT, rgL); seo(14, A.tSdf); gl.useProgram(P.valgus.p); gl.bindVertexArray(vo.valgus.v); laadi(vo.valgus, vaL, vn); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); kopeeri(vn); gl.disable(gl.BLEND); } moot('valgus');
    if (fx) fx.valguskaart();      // teejuhi tuuleiil on päris valgus maapinnal
    // 2. udusõda
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb.nah); tyhista(gl.COLOR_ATTACHMENT0); gl.useProgram(P.nah.p); seo(1, A.tTeada); seo(13, tx.myra); seo(14, A.tSdf); gl.uniform4f(P.nah.u.uSilm, me ? me.x : 0, me ? me.y : 0, A.ala.sees ? 14 : 19, me && M.udusoda ? 1 : 0); tais(); moot('udusoda'); if (P !== Pb) { paevaVarjud(); moot('varjud'); } seoValgus(); laadi(vo.spr, valmis, sn);
    // 3. peegeldus vees (pool mõõtu)
    if (A.lompe && res < .7) lompPeegel = false; const vesi = (A.vesi >= 0 && vettNaha()) || (A.lompe && lompPeegel && kv.osakesi >= 2000); if (vesi) {      // lombis peegelduvad asjad maksavad kaadri ajast umbes viiendiku: nõrgas seadmes jätame need ära
      gl.bindFramebuffer(gl.FRAMEBUFFER, fb.pg); gl.viewport(0, 0, Math.max(1, rw >> 1), Math.max(1, rh >> 1)); gl.clearDepth(1); gl.depthMask(true); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); joonistaSpr(true); if (fx) fx.peegeldus(); moot('peegeldus'); }
    // 4. maapind
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb.hdr); gl.viewport(0, 0, rw, rh); gl.clearColor(0, 0, 0, 1); gl.clearDepth(1); gl.depthMask(true); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST);
    gl.useProgram(P.maa.p); seo(0, tx.tA, gl.TEXTURE_2D_ARRAY); seo(1, tx.tB, gl.TEXTURE_2D_ARRAY); seo(2, vesi ? tx.pg : tx.must); seo(3, tx.vesi); seo(16, A.tLomp || tx.must); gl.uniform1f(P.maa.u.uPeeg, vesi ? 1 : 0); if (fx) fx.keeb(P.maa.u); gl.uniform2f(P.maa.u.uMot, 1 / tykid.px, (tykid.px - 2) / tykid.px); gl.bindVertexArray(vo.maa.v); laadi(vo.maa, tykid.maa, maaN); if (maaN) kopeeri(maaN); moot('maa');
    // 5. jäljed, hoiatused ja varjud maas
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); jaljed(S); if (fx) fx.maas(); const va = P === Pb ? varjud() : 0; if (va) { gl.useProgram(P.vari.p); gl.bindVertexArray(vo.vari.v); laadi(vo.vari, vaV, va); for (let i = 0; i < vaN; i++) { const b = vaP[i], l0 = seoLehed(b, false); if (!l0) continue; gl.uniform2fv(P.vari.u.uTx, txA); nihe(vo.vari, b.i); kopeeri(b.n); } } moot('maafx');
    // 6. seinad
    gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); if (A.seinN) { gl.disable(gl.BLEND); gl.useProgram(P.sein.p); seo(0, A.tSV, gl.TEXTURE_2D_ARRAY); seo(1, A.tSN, gl.TEXTURE_2D_ARRAY); gl.uniform1f(P.sein.u.uPeegelda, 0); gl.bindVertexArray(vo.sein.v); laadi(vo.sein, seinad, A.seinN); gl.drawArraysInstanced(gl.TRIANGLES, 0, 18, A.seinN); M.info.joonistusi++; } moot('seinad');
    // 7. sprite'id, 8. efektid
    joonistaSpr(false); moot('spraidid'); gl.depthMask(false); if (fx) fx.peal(); gl.depthMask(true); gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND); moot('efektid');
    tyhista(gl.DEPTH_ATTACHMENT); jarel(dt); moot('jarel'); gl.bindVertexArray(null); const q = M.info; q.sprite = sn; q.valgusi = vn; q.res = res; q.ms = performance.now() - t0; lahutus();
  };
  /* Ütleb telefoni graafikakiibile, et puhvri vana sisu ei ole vaja (ei laadita ega kirjutata mällu) */
  const tyA = [0], tyhista = a => { tyA[0] = a; gl.invalidateFramebuffer(gl.FRAMEBUFFER, tyA); };
  function jarel(dt) {
    const p = P.alla, o = tx.oits, n = o.length; gl.useProgram(p.p); let src = tx.hdr, sw = cw, sh = ch, zx = rw / cw, zy = rh / ch;
    for (let i = 0; i < n; i++) { gl.bindFramebuffer(gl.FRAMEBUFFER, fb.oits[i]); tyhista(gl.COLOR_ATTACHMENT0); gl.viewport(0, 0, o[i].w, o[i].h); seo(0, src); const l = i ? 1 : 1.6; gl.uniform4f(p.u.uSamm, l / sw, l / sh, zx, zy); gl.uniform1f(p.u.uLavi, i ? 0 : P !== Pb ? .85 + pv.leitse * .75 : .85); tais(); src = o[i]; sw = o[i].w; sh = o[i].h; zx = zy = 1; }
    const q = P.yles; gl.useProgram(q.p); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); for (let i = n - 1; i > 0; i--) { gl.bindFramebuffer(gl.FRAMEBUFFER, fb.oits[i - 1]); gl.viewport(0, 0, o[i - 1].w, o[i - 1].h); seo(0, o[i]); gl.uniform4f(q.u.uSamm, 1 / o[i].w, 1 / o[i].h, 0, 0); gl.uniform1f(q.u.uTug, .85); tais(); } gl.disable(gl.BLEND);
    const l = P.lopp, ilm = A.ala.ilm || TYHI, t = A.paev ? paevaToon(ilm, dt) : A.ala.sees && ilm.toon === 'oo' ? OOKOOBAS : TOONID[ilm.toon] || TOONID[A.ala.id] || TOONID.vaikimisi; gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, cw, ch); gl.useProgram(l.p); seo(0, tx.hdr); seo(1, o[0]); gl.uniform4f(l.u.uVarjud, t[0][0], t[0][1], t[0][2], .125 * (ilm.oitseng == null ? 1 : ilm.oitseng)); gl.uniform4f(l.u.uHeledad, t[1][0], t[1][1], t[1][2], t[5] * (ilm.saritus || 1) * (A.ala.sees ? 1.16 : 1)); gl.uniform4f(l.u.uToon, t[2], t[3], t[4], res < .95 ? .5 : dpr < 1.5 ? .30 : 0); gl.uniform4f(l.u.uValge, 1, .97, .9, Math.min(.85, yhisValge)); gl.uniform4f(l.u.uTera, (kaadreid * 7.31) % 97, .012, pime, dpr < 1.5 ? 1 : 0); tais();
  }
  /* ================= Kohaliku kaardi maal =================
     M.maal() → töö { cv, k, y0, osa: 0…1, valmis, katki, samm(), seinH, korged, katted }: kogu ala ühe pildina, samade piltide, pindade ja varjudega nagu mängus, aga ühtlases kaardivalguses, ilma udusõja, ilma, olendite ja maas lebava saagita.
     Iga samm() joonistab ühe ruudu (umbes ühe kaadri hind) ja ütleb, kas pilt on valmis (null: praegu ei saa); millal järgmine samm tuleb, otsustab kutsuja. Mängu pilt, maapinna tükid ja seinte kõrgused jäävad puutumata.
     Maailma punkt (x, y) on pildil kohas [(x + y) · k, (x − y) · k / 2 − y0]; mida mängija veel näinud ei ole, selle katab liides (liides-paik.js). Selleks on töös ka seinH (seinte kõrgused pildil, m)
     ja korged: kõrged asjad kujul [x0, y0, x1, y1 (ruudud, millest on teada, et asi seal on), vasak, ülemine, parem, alumine (pildil, ühikutes x + y)];
     katted: kõrgete asjade siluett poole väiksemalt (ainult alfa), et avastatud ala serval seisev puu paistaks tervenisti, aga maa tema taga mitte. */
  const MAAL = { k: 12, pxs: .75, lisa: 224, ilm: { taust: [.235, .235, .265], varv: [1, .90, .72], tugevus: .62, udu: { v: [0, 0, 0], tihedus: 0 }, tuul: 0 }, toon: [[.004, .006, .011], [1.03, 1, .95], .30, 1.02, 0, 1.0] };
  M.maal = () => {
    if (labi || kadunud || !gl || gl.isContextLost() || !A || !A.valmis || !A.tPind || !tx.hdr) return null; const B = A, a = B.ala, k = kv.pool ? 8 : MAAL.k, m = k / PX, W0 = (B.w + B.h) * PX, Y0 = Math.floor((-B.h * PY - MAAL.lisa) / 8) * 8, H0 = B.w * PY + 16 - Y0, T = piira(Math.floor(Math.min(cw, ch) / (TK * MAAL.pxs)), 1, 4) * TK, v = Math.round(T * m), J0 = Math.floor(Y0 / TK) * TK, vaja = new Set(), cv = document.createElement('canvas'), c = cv.getContext('2d'); cv.width = Math.ceil(W0 * m); cv.height = Math.ceil(H0 * m); if (!c) return null;
    for (let y = 0; y < B.h; y++) for (let x = 0; x < B.w; x++) { const i = y * B.w + x; if (a.sees && a.tokk[i] === 4 && !(a.sein && a.sein[i])) continue; const X = (x + y + 1) * PX, Y = (x - y) * PY; for (const dy of [16, -16, -120, -230]) vaja.add(Math.floor((Y + dy - J0) / T) * 4096 + Math.floor(X / T)); }
    const ruudud = [...vaja].filter(q => q >= 0).sort((p, q) => p - q).map(q => [(q % 4096) * T, Math.floor(q / 4096) * T + J0]), kokku = ruudud.length || 1, n = (T / TK) * (T / TK) + 2, px = TK + 2, oma = { n, S: 1, px, voti: new Int32Array(n), kasutatud: new Int32Array(n), kaart: new Map(), jrk: 0, maa: new Float32Array(n * 4) }, H = new Float32Array(B.n), Sk = new Float32Array(B.n), id = new ImageData(v, v), pix2 = new Uint8Array(v * v * 4), v2 = v >> 1, id2 = new ImageData(v2, v2), pix3 = new Uint8Array(v2 * v2 * 4), kt = document.createElement('canvas'), kc = kt.getContext('2d'); kt.width = Math.ceil(cv.width / 2); kt.height = Math.ceil(cv.height / 2); let g = null;
    const vabasta = () => { if (!g) return; if (!kadunud && !gl.isContextLost()) { gl.deleteFramebuffer(g.f); gl.deleteFramebuffer(g.f2); gl.deleteFramebuffer(g.ft); kustuta(g.t, g.t2, g.tA, g.tB); } g = null; }, valmista = () => { g = { t: tekstuur(gl.RGBA8, v, v), t2: tekstuur(gl.RGBA8, v2, v2), tA: tekstuur(gl.SRGB8_ALPHA8, px, px, { kihte: n }), tB: tekstuur(gl.RGBA8, px, px, { kihte: n }) }; g.f = puhver(g.t); g.f2 = puhver(g.t2); g.ft = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, g.ft); gl.framebufferTextureLayer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, g.tA, 0, 0); gl.framebufferTextureLayer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT1, g.tB, 0, 0); gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1]); };
    const korged = B.spr.filter(s => s.korge).map(s => { const p = (s.a ? s.a[0] / 2 : 0) + 1.2, r = (s.a ? s.a[1] / 2 : 0) + 1.2; return [Math.floor(s.x - p), Math.floor(s.y - r), Math.floor(s.x + p), Math.floor(s.y + r), s.bx0 / PX, s.by0 / PX, s.bx1 / PX, s.by1 / PX]; });
    const t = { cv, k, y0: Y0 * m, osa: 0, valmis: false, katki: false, seinH: H, korged, katted: kt, samm() {
      if (t.valmis || t.katki) return true; if (labi || A !== B) { t.katki = true; vabasta(); return true; } if (kadunud || gl.isContextLost()) { g = null; return null; } if (laeb || !B.valmis || !B.tPind || B.uuenda || !tx.hdr || Math.min(cw, ch) < T * MAAL.pxs) return null;
      if (!g) valmista(); const [X, Y] = ruudud.shift(); const kat = maaliRuut(X, Y, T, v, { g, oma, H, Sk, pix: pix2, pix2: pix3, v2 }); for (let r = 0; r < v; r++) id.data.set(pix2.subarray((v - 1 - r) * v * 4, (v - r) * v * 4), r * v * 4); c.putImageData(id, X * m, (Y - Y0) * m);
      if (kat) { for (let r = 0; r < v2; r++) for (let q = 0; q < v2; q++) id2.data[(r * v2 + q) * 4 + 3] = pix3[((v2 - 1 - r) * v2 + q) * 4 + 3]; kc.putImageData(id2, X * m / 2, (Y - Y0) * m / 2); }
      t.osa = 1 - ruudud.length / kokku; if (!ruudud.length) { t.valmis = true; vabasta(); } return t.valmis; } }; return t;
  };
  /* Üks ruut (T maailma pikslit) puhvrisse g.f ja sealt mällu. Laenab mängu vaate, valguskaardi ja tegelaste loendi ning paneb kõik tagasi. */
  function maaliRuut(X, Y, T, v, q) {
    const a = A.ala, E = [rw, rh, pxs, CX, CY, ix0, ix1, iy0, iy1, lk.q, lk.s0, lk.d0, a.ilm, A.seinH, A.seinS, A.esimene, A.seinUus, A.seinAeg, M.udusoda, M.siht, valik.aeg, fx, tx.tA, tx.tB, fb.tykk, Object.assign({}, tykid), M.info.sprite], ol = olL.splice(0);
    try {
      rw = rh = Math.round(T * MAAL.pxs); pxs = MAAL.pxs; CX = X + T / 2; CY = Y + T / 2; ix0 = X; ix1 = X + T - .01; iy0 = Y; iy1 = Y + T - .01; lk.q = Math.max((T / PX + 2.4) / (lk.W - 2), (T / PY + 15) / (lk.H - 2)); lk.s0 = Math.floor((ix0 / PX - 1.2) / lk.q) * lk.q; lk.d0 = Math.floor((iy0 / PY - 2) / lk.q) * lk.q;
      a.ilm = Object.assign({ suund: (E[12] || {}).suund }, MAAL.ilm); A.seinH = q.H; A.seinS = q.Sk; A.esimene = true; M.udusoda = false; M.siht = null; valik.aeg = -9; fx = null; q.oma.kaart.clear(); q.oma.voti.fill(-1); q.oma.kasutatud.fill(0); Object.assign(tykid, q.oma); tx.tA = q.g.tA; tx.tB = q.g.tB; fb.tykk = q.g.ft;
      kaardil = true; seinakorgused(null, 0); kogu(null, 0); const sn = jarjesta(), vn = valgused(null, 0), maaN = kontrolliTykke(); yldised(null); if (P !== Pb) paevaYld(a.ilm);
      gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.bindFramebuffer(gl.FRAMEBUFFER, fb.L); gl.viewport(0, 0, lk.W, lk.H); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); if (vn) { seo(0, tx.ringid); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 16, vn, gl.RGBA, gl.FLOAT, rgL); seo(14, A.tSdf); gl.useProgram(P.valgus.p); gl.bindVertexArray(vo.valgus.v); laadi(vo.valgus, vaL, vn); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); kopeeri(vn); gl.disable(gl.BLEND); }
      gl.bindFramebuffer(gl.FRAMEBUFFER, fb.nah); gl.useProgram(P.nah.p); seo(1, A.tTeada); seo(13, tx.myra); seo(14, A.tSdf); gl.uniform4f(P.nah.u.uSilm, 0, 0, 1, 0); tais(); seoValgus(); laadi(vo.spr, valmis, sn);
      const vesi = A.vesi >= 0 && vettNaha(); gl.clearDepth(1); gl.depthMask(true); if (vesi) { gl.bindFramebuffer(gl.FRAMEBUFFER, fb.pg); gl.viewport(0, 0, Math.max(1, rw >> 1), Math.max(1, rh >> 1)); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); joonistaSpr(true); }
      gl.bindFramebuffer(gl.FRAMEBUFFER, fb.hdr); gl.viewport(0, 0, rw, rh); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST);
      gl.useProgram(P.maa.p); seo(0, tx.tA, gl.TEXTURE_2D_ARRAY); seo(1, tx.tB, gl.TEXTURE_2D_ARRAY); seo(2, vesi ? tx.pg : tx.must); seo(3, tx.vesi); seo(16, tx.must); gl.uniform1f(P.maa.u.uPeeg, vesi ? 1 : 0); if (P.maa.u.uKeebN) gl.uniform1i(P.maa.u.uKeebN, 0); gl.uniform2f(P.maa.u.uMot, 1 / tykid.px, (tykid.px - 2) / tykid.px); gl.bindVertexArray(vo.maa.v); laadi(vo.maa, tykid.maa, maaN); if (maaN) kopeeri(maaN);
      gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); if (A.seinN) { gl.useProgram(P.sein.p); seo(0, A.tSV, gl.TEXTURE_2D_ARRAY); seo(1, A.tSN, gl.TEXTURE_2D_ARRAY); gl.uniform1f(P.sein.u.uPeegelda, 0); gl.bindVertexArray(vo.sein.v); laadi(vo.sein, seinad, A.seinN); gl.drawArraysInstanced(gl.TRIANGLES, 0, 18, A.seinN); }
      joonistaSpr(false); gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND);
      const l = P.lopp, t = MAAL.toon; gl.bindFramebuffer(gl.FRAMEBUFFER, q.g.f); gl.viewport(0, 0, v, v); gl.useProgram(l.p); seo(0, tx.hdr); seo(1, tx.must); gl.uniform4f(l.u.uVarjud, t[0][0], t[0][1], t[0][2], 0); gl.uniform4f(l.u.uHeledad, t[1][0], t[1][1], t[1][2], t[5] * (a.sees ? 1.16 : 1)); gl.uniform4f(l.u.uToon, t[2], t[3], 0, 0); gl.uniform4f(l.u.uValge, 1, 1, 1, 0); gl.uniform4f(l.u.uTera, 0, 0, 0, 0); tais(); gl.readPixels(0, 0, v, v, gl.RGBA, gl.UNSIGNED_BYTE, q.pix);
      /* kõrgete asjade siluett: samad pildid veel kord, ainult alfa loeb */
      ln = an = 0; let on = false; for (const s of A.spr) if (s.korge && ekraanil(s)) { yksAsi(s); on = true; } if (on) { laadi(vo.spr, valmis, jarjesta()); gl.bindFramebuffer(gl.FRAMEBUFFER, q.g.f2); gl.viewport(0, 0, q.v2, q.v2); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); joonistaSpr(false); gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.readPixels(0, 0, q.v2, q.v2, gl.RGBA, gl.UNSIGNED_BYTE, q.pix2); } return on;
    } finally {
      kaardil = false; Object.assign(q.oma, tykid); Object.assign(tykid, E[25]); [rw, rh, pxs, CX, CY, ix0, ix1, iy0, iy1, lk.q, lk.s0, lk.d0, a.ilm, A.seinH, A.seinS, A.esimene, A.seinUus, A.seinAeg, M.udusoda, M.siht, valik.aeg, fx, tx.tA, tx.tB, fb.tykk, , M.info.sprite] = E; olL.push(...ol); gl.bindVertexArray(null); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    }
  }
  /* Dünaamiline lahutus: kui kaadrid venivad, joonistame väiksemalt; kui aega jääb üle, proovime tagasi suuremaks.
     Mõõdame aega joonistatud kaadrist järgmise ekraanikaadrini ja ainult siis, kui joonistatakse igal ekraanikaadril (avatud paneeli all joonistab mäng harva).
     Kui väiksem lahutus ei aita (telefoni säästurežiim lubab 30 kaadrit või piirab protsessor), läheb pilt tagasi teravaks ja jääb rahule. */
  const lt = { viim: 0, oodatud: -1e9, jarjest: 0, tellitud: false, kesk: 16.7, hea: 0, halb: 0, lagi: 1, lagiT: 0, rahu: 0, enne: 0, alg: 0, puhkus: 45e3, tousT: -1e9, vahe: 45e3 };
  const kaadriAeg = () => { const t = document.timeline && document.timeline.currentTime; return typeof t === 'number' ? t : performance.now(); };
  const takt = t => { const q = lt, d = t - q.viim; q.tellitud = false; q.oodatud = t; if (!labi && q.jarjest > 3 && d > 0 && d < 400) hinda(d, t); };
  function lahutus() { if (kv.resMin >= 1) return; const q = lt, t = kaadriAeg(); if (t !== q.viim) q.jarjest = Math.abs(t - q.oodatud) < 5 ? q.jarjest + 1 : 0; q.viim = t; if (!q.tellitud) { q.tellitud = true; requestAnimationFrame(takt); } }
  function hinda(d, t) {
    const q = lt; if (t < q.rahu) { q.kesk = 16.7; q.hea = q.halb = 0; return; } q.kesk += (Math.min(d, 120) - q.kesk) * .07; if (q.kesk > 19.6) { q.halb++; q.hea = 0; } else { q.halb = 0; if (q.kesk < 17.9) q.hea++; }
    if (q.halb > 26) {
      q.halb = 0; if (!q.alg) { q.alg = res; q.enne = q.kesk; }
      if (res > kv.resMin + .005) { if (t - q.tousT < 8e3) q.vahe *= 2; q.lagi = Math.max(kv.resMin, res - .03); q.lagiT = t; res = Math.max(kv.resMin, res * (q.kesk > 28 ? .8 : .9)); q.rahu = t + 200; }
      else if (q.kesk > q.enne * .92) { res = q.alg; q.alg = 0; q.lagi = 1; q.rahu = t + q.puhkus; q.puhkus *= 5; }      // ei aidanud: asi ei ole pildi suuruses
    } else if (q.hea > 240) { q.hea = 0; q.alg = 0; if (t - q.lagiT > q.vahe) { q.lagi = Math.min(1, q.lagi + .1); q.lagiT = t; } if (res < q.lagi) { res = Math.min(q.lagi, res + .08); q.tousT = t; } }
  }

  /* ================= Sündmused, valimine, abilised ================= */
  /* Mängija seaded: 'veri' (true/false) ja 'varin' (true/false või 0…1) */
  M.seade = (k, v) => { if (k in sea) sea[k] = v == null || v === true ? 1 : piira(+v || 0, 0, 1); }; for (const k in sea) if (opt[k] != null) M.seade(k, opt[k]);
  M.syndmus = (e, S) => {
    if (!e || labi) return; const f = e.k === 'fx' ? e.fx || e : e; if (f.k === 'raputus') { varin = Math.min(1, varin + (f.v == null ? .5 : f.v) * sea.varin); return; } if (f.k === 'valge') { yhisValge = Math.min(1, f.v == null ? .5 : f.v); return; }
    // tabamuse välge: kiire relv ei tohi vastast üleni valgeks värvida
    if (e.k === 'tabas') { const q = vis.get(e.siht && e.siht.id != null ? e.siht.id : e.siht); if (q && !e.dot) { const suur = !!(S && S.boss && S.boss.id === q.id), kohe = e.krit && !suur; if (kohe || !(aeg - q.valgeT < (suur ? .34 : .16))) { q.valgeT = aeg; q.valge = Math.max(q.valge, suur ? .34 : e.minule ? .8 : kohe ? .85 : .6); } if (!q.surnud) voppub(q, e, S); } } if (fx) fx.syndmus(e.k === 'fx' ? f : e, e.k === 'fx');
  };
  M.ekraanil = (x, y, z) => { const k = M.kaamera, s = k.suum || 1; return [((x + y) - (k.x + k.y)) * PX * s + W / 2, ((x - y) - (k.x - k.y)) * PY * s - (z || 0) * PZ * s + H / 2]; };
  M.maailma = (px, py) => { const k = M.kaamera, s = k.suum || 1, X = (px - W / 2) / s + (k.x + k.y) * PX, Y = (py - H / 2) / s + (k.x - k.y) * PY; return [X / 64 + Y / 32, X / 64 - Y / 32]; };
  /* Kui hästi on olendit praegu näha (0…1): eluriba ja nimi ei tohi paista seal, kus teda ennast ei ole (seina taga, pimeduses, varitseja rohus) */
  /* Maja, mille sees punkt on: { id, uks: { x, y }, k: 0 kinni … 1 katus eest ära } (liides paneb toas oleva inimese nime ukse kohale) */
  M.maja = (x, y) => { const h = A && majaAt(x, y); return h ? { id: h.q.id, uks: h.q.uks, k: h.a } : null; };
  M.naha = id => { const q = A && vis.get(id); return !q || q.peidus || q.lap > .5 ? 0 : piira(q.alfa, 0, 1) * piira((q.labip - .15) / .35, 0, 1) * Math.min(1, teadaKoht(q.x, q.y) / 200); };
  M.vali = (px, py, S) => {
    if (!A || !S) return null; const k = M.kaamera, s = k.suum || 1, X = (px - W / 2) / s + (k.x + k.y) * PX, Y = (py - H / 2) / s + (k.x - k.y) * PY; let par = null, pd = 1e9; const vaata = (t, id, x, y, w, h, z, kaal) => { const dx = Math.max(0, Math.abs(X - (x + y) * PX) - w), yy = (x - y) * PY - (z || 0) * PZ, dy = Y > yy + 8 ? Y - yy - 8 : Y < yy - h ? yy - h - Y : 0, d = Math.hypot(dx, dy) * kaal + (kaal - 1) * 3; if (d < 20 && d < pd) { pd = d; par = { t, id }; } };
    if (S.olendid) for (const o of S.olendid) { if (o === S.me || o.kes === 'mina' || o.kes === 'kaaslane' || o.kes === 'sober' || o.kes === 'sobrake' || o.surnud || o.peidus || o.lapik) continue; const q = vis.get(o.id); if (q && q.alfa < .3) continue; vaata('olend', o.id, o.x, o.y, 15 * (o.m || 1), 66 * (o.m || 1), o.z, 1); }
    if (S.maas) for (const o of S.maas) vaata('maas', o.id, o.x, o.y, 14, 20, 0, 1.05); if (S.obj) for (const o of S.obj) { if ((!o.tegu && !o.silt && !(o.elu > 0)) || o.peidus || o.olek === 'katki') continue; const d = asjaDef(o.p || '')[0]; vaata('obj', o.id, o.x, o.y, Math.max(14, d.a ? (d.a[0] + d.a[1]) * 14 : (d.r || .3) * 45), Math.max(18, (d.h || .5) * 36), 0, 1.1); } if (par) { valik.t = par.t; valik.id = par.id; valik.aeg = aeg; } return par;
  };
  /* Tegelase pilt liidesele: keha ja kihid eest, soe valgus vasakult. (ax, ay) = jalgade koht lõuendil, s = piksleid ühe spraidi CSS-piksli kohta. Peakate joonistub enne relvi, nagu maailmas. */
  let kujuB = null;
  function kujuks(c, id, kh, ryy, ax, ay, s, suund, kn, hing) {
    const w = c.width, h = c.height; if (!tx.kuju || tx.kuju.w !== w || tx.kuju.h !== h) { kustuta(tx.kuju); if (fb.kuju) gl.deleteFramebuffer(fb.kuju); tx.kuju = tekstuur(gl.RGBA8, w, h); fb.kuju = puhver(tx.kuju); kujuB = new Uint8Array(w * h * 4); } gl.bindFramebuffer(gl.FRAMEBUFFER, fb.kuju);
    const p = pakid.get(id), rq = p.p.pesad ? arvutaRiided(riided(), ryy, [id].concat(kh)) : null, np = kh.length && kh[0] && /^(S_)?p_/.test(kh[0]) ? 1 : 0, rel = kh.slice(np), s8 = ((Math.round(suund / (Math.PI / 4)) % 8) + 8) % 8, jrk = [id].concat(kh.slice(0, np), rel.length > 1 && s8 <= 3 ? rel.reverse() : rel);
    gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.disable(gl.DEPTH_TEST); gl.bindVertexArray(vo.tyhi);
    for (const q of jrk) { const k = pakid.get(q); if (!k || !k.p.anim) continue; const a = animKaader(k, 'seis', suund, kn); if (!a) continue; const pr = a.l.osad ? P.portreeK : P.portree, u = pr.u; gl.useProgram(pr.p); if (a.l.osad && rq) saadaRiided(u, rq); seo(0, a.l.V); seo(4, a.l.N); gl.uniform4f(u.uR, (ax + a.ox * s) / w, (ay + a.oy * s) / h, a.w * s / w, a.h * s / h); gl.uniform4f(u.uU, kPeegel ? a.u1 : a.u0, a.v0, kPeegel ? a.u0 : a.u1, a.v1); gl.uniform1f(u.uNx, kPeegel ? -1 : 1); gl.uniform4f(u.uSuur, hing == null ? 0 : 1, hing || 0, ay, 80 * s); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
    const o = kujuB; gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, o); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.disable(gl.BLEND); const g = c.getContext('2d'), im = g.createImageData(w, h), d = im.data; for (let i = 0; i < o.length; i += 4) { const a = o[i + 3], k = a ? 255 / a : 0; d[i] = o[i] * k; d[i + 1] = o[i + 1] * k; d[i + 2] = o[i + 2] * k; d[i + 3] = a; } g.putImageData(im, 0, 0); return c;
  }
  const saabKuju = id => { const p = pakid.get(id); return !labi && !kadunud && gl && p && p.p.anim && p.lehed.length ? p : null; };
  /* Ruudukujuline pilt: keha täidab ruudu. pakk = nimi või { kunst, kihid } */
  M.portree = (pakk, moot, kihid, ryy) => {
    const c = document.createElement('canvas'), n = Math.max(8, Math.round(moot || 96)); c.width = c.height = n; if (labi || !pakk) return c; const id = typeof pakk === 'string' ? pakk : pakk.kunst || pakk.id, kh = kihid || pakk.kihid || [], p = saabKuju(id); if (!p) { const a = T.asenduskuju(id || '?', INIM), s = n / Math.max(a.w, a.h); c.getContext('2d').drawImage(a.v, (n - a.w * s) / 2, (n - a.h * s) / 2, a.w * s, a.h * s); return c; }
    const a0 = Object.assign({}, animKaader(p, 'seis', -Math.PI / 4, 0)), k = kh[0] && kh[0][0] === 'p' && saabKuju(kh[0]), b = k && animKaader(k, 'seis', -Math.PI / 4, 0); if (b) { const y1 = Math.max(a0.oy + a0.h, b.oy + b.h), x1 = Math.max(a0.ox + a0.w, b.ox + b.w); a0.ox = Math.min(a0.ox, b.ox); a0.oy = Math.min(a0.oy, b.oy); a0.w = x1 - a0.ox; a0.h = y1 - a0.oy; }      // peakate peab ka ära mahtuma
    const s = Math.min(n * .94 / a0.h, n * .94 / a0.w); return kujuks(c, id, kh, ryy, n / 2 - (a0.ox + a0.w / 2) * s, n / 2 - (a0.oy + a0.h / 2) * s, s, -Math.PI / 4, 0);
  };
  /* Kangelane laval: q = { kunst, kihid, ryy }, c = lõuend (taaskasutatav), s = lõuendi piksleid ühe spraidi CSS-piksli kohta (kuju on umbes 80), suund kraadides, aeg sekundites.
     Kui suured pöördkujud (pakid S_…, 36 suunda, vt rpg/kunst/tegelased_suur.py) on laetud, joonistab nendega ja tagastab 2 (peakate või relv, mille pilt on alles teel, ilmub siis, kui see kohale jõuab); mängupiltidega tagastab 1; 0, kui pilte veel ei ole. */
  M.suured = q => [q.kunst].concat(q.kihid || []).map(id => 'S_' + id);
  M.kuju = (q, c, s, suund, t) => {
    const S = M.suured(q), rad = suund * Math.PI / 180; if (saabKuju(S[0])) { kujuks(c, S[0], S.slice(1), q.ryy, c.width / 2, c.height * .935, s, rad, 0, Math.sin((t || 0) * 1.7) * .9 * s * .45); return 2; }
    const p = saabKuju(q.kunst); if (!p) return 0; const a = p.p.anim.seis; kujuks(c, q.kunst, q.kihid || [], q.ryy, c.width / 2, c.height * .90, s, rad, Math.floor((t || 0) * (a.kps || 6)) % a.n); return 1;
  };
  /* Kvaliteedi vahetus mängu ajal: tekstuurid laetakse uuesti, seni on maailm pime */
  M.kvaliteet = async nimi => { if (nimi === 'korge') mark.pane(null); if (!KV[nimi] || nimi === kvNimi || labi) return; kvNimi = nimi; Object.assign(kv, kvSeaded(nimi)); res = kv.res0; lt.lagi = 1; lt.alg = 0; if (!kadunud) { const ids = [...ootel]; M.vabasta(ids); sihid(); tykid.n = 0; M.suurus(); laeb++; try { await M.lae(ids); } finally { laeb--; pime = 1; } } };

  /* Magaja suu maailmas [x, y, z]: pakk võib öelda selle ise (väli suu: [x, y] viie rea kohta, sprite'i pikslites ankru suhtes, laiba viimane kaader), siin on piltidelt loetud kohad pakkidele, kus seda ei ole; muidu keha keskkoht */
  const SUUD = { unetu: [[52, -6], [55, -27], [20, -40], [-32, -40], [-57, -22]], pulmaline: [[-55, -5], [-25, 5], [18, 15], [48, -2], [57, -25]], tuhahoidja: [[55, -10], [50, -30], [18, -40], [-33, -48], [-57, -25]], nimetu: [[68, -8], [53, -34], [10, -50], [-50, -35], [-70, -12]] };
  function suu(id) {
    const q = vis.get(id), pk = q && pakid.get(q.kunst), t = pk && (pk.p.suu || SUUD[q.kunst]); if (!q) return null; if (!t) { const l = lebab(id); return l ? [l[0], l[1], .22] : [q.x, q.y, q.z + .22]; } const s8 = ((Math.round(q.suund / NELJANDIK) % 8) + 8) % 8, v = t[t.length > 1 ? RIDA5[s8] : 0]; if (!v) return [q.x, q.y, q.z + .22];
    const k = q.m / (pk.p.s || 2), X = v[0] * k * (t.length > 1 && PEEGEL5[s8] ? -1 : 1), z = .16 * q.m, Y = v[1] * k + z * PZ; return [q.x + X / 64 + Y / 32, q.y + X / 64 - Y / 32, q.z + z];
  }
  /* Kus maas lamaja keha keskkoht on (viimane surma kaader, 0,16 m kõrgusel): ring käib ümber keha, mitte ümber koha, kus olid jalad. [x, y, pool pikkust] või null, kui ta ei lama */
  function lebab(id) {
    const q = vis.get(id), pk = q && pakid.get(q.kunst), a = pk && q.surnud && pk.lehed.length && pk.p.anim && pk.p.anim.surm; if (!a) return null; const f = animKaader(pk, 'surm', q.suund, a.n - 1); if (!f) return null;
    const X = (kPeegel ? -1 : 1) * (f.ox + f.w / 2) * q.m, Y = (f.oy + f.h / 2) * q.m + .16 * q.m * PZ; return [q.x + X / 64 + Y / 32, q.y + X / 64 - Y / 32, Math.max(f.w, f.h * 1.6) * q.m / 90.5];
  }
  /* ---------- Mida efektid mootorilt vajavad ---------- */
  const api = { M, kv, programmid, osa, pv, suurAt, kuu, suu, lebab, seo, massiiv, laadi, kopeeri, tekstuur, baidid, otsi, votaKaader, animKaader, teadaKoht, naebKoht, majaK, virve, sdfAt, kaldaAt, vis, olL, pakid, srgbLin, OMAD, TUG, seoLehed, get gl() { return gl; }, get paevane() { return P !== Pb; }, get tyhi() { return vo.tyhi; }, get A() { return A; }, get aeg() { return aeg; }, get P() { return P; }, get tx() { return tx; }, get ix0() { return ix0; }, get ix1() { return ix1; }, get iy0() { return iy0; }, get iy1() { return iy1; }, get pxs() { return pxs; }, get kaadreid() { return kaadreid; }, sea, raputa: v => { varin = Math.min(1, varin + v * sea.varin); }, valgusta: v => { yhisValge = Math.max(yhisValge, v); } };

  /* ---------- Konteksti kadumine ja taastumine: kõik tehakse uuesti pakkide andmetest ---------- */
  const kadus = e => { e.preventDefault(); kadunud = true; if (!kadusAeg) kadusAeg = performance.now(); if (maailmAlates && performance.now() - maailmAlates < 6000) katki(); };      // osa draivereid tõlgib šeideri alles esimesel joonistamisel
  const tuli = async () => {
    try { kadunud = false; kadusAeg = 0; maailmAlates = 0; const ids = [...ootel], a = A; A = null; pakid.clear(); kaadrimalu.clear(); lehed.length = 1; M.info.malu = 0; Object.assign(tykid, { n: 0, S: 0 }); tykid.kaart.clear(); looGL(); if (gl.isContextLost()) { A = a; return; } M.suurus(); await M.lae(ids); if (labi || kadunud) { A = A || a; return; } if (a && !A) { for (const t of ['tPind', 'tTeada', 'tSdf', 'tKuu', 'tVesi', 'tPV', 'tPN', 'tSV', 'tSN']) a[t] = null; a.valmis = false; A = a; await valmista(a); } } catch (x) { console.warn('Taevaraud: konteksti ei saanud taastada: ' + x.message); }
  };
  louend.addEventListener('webglcontextlost', kadus); louend.addEventListener('webglcontextrestored', tuli);
  M.havita = () => { if (labi) return; labi = true; if (ees) { ees = null; const m = mark.loe(); mark.pane(m.n || m.katki || m.p > 1 ? { v: m.v, n: m.n, katki: m.katki, p: Math.max(0, m.p - 1) } : null); } louend.removeEventListener('webglcontextlost', kadus); louend.removeEventListener('webglcontextrestored', tuli); const e = gl && gl.getExtension('WEBGL_lose_context'); if (e && !gl.isContextLost()) e.loseContext(); if (louend.parentNode) louend.parentNode.removeChild(louend); pakid.clear(); kaadrimalu.clear(); vis.clear(); olL.length = 0; A = null; };
  M._dbg = () => ({ lt, valmis, SF, sea, hinda, mahuta, muutused, gl, A, tx, P, lk, vis, olL, partiid, pn, an, ln, fx, tykid, kandid, kn, votmed, pakid, res, setRes: v => { res = v; }, pv, suurAt, paevane: P !== Pb, paevasedOn: !!Pp });
  /* Mitu sekundit on graafika kadunud olnud (0 = kõik on korras). Mäng näitab pika kao korral abiekraani. */
  M.kadunud = () => { if (labi || !gl || !gl.isContextLost()) return 0; if (!kadusAeg) kadusAeg = performance.now(); return Math.max(.001, (performance.now() - kadusAeg) / 1000); };
  M.lihtne = () => lihtne;
  looGL(); M.suurus(); return M;
}
R.mootor = { keha: { uus: kehaUus, samm: kehaSamm, sammuAlgus, KEHA }, toetatud, teade: () => tugiTeade, mark, loo, KV, OMAD, TOONID, failid: ['rpg/mootor-sheiderid.js', 'rpg/mootor-tekstuurid.js', 'rpg/mootor-fx.js', 'rpg/mootor.js'] };
if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(typeof window !== 'undefined' ? window : globalThis);
