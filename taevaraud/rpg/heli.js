'use strict';
/* Taevaraud: heli. Helid, taustad ja pillid on päris salvestused failides rpg/heli/*.js (allikad ja litsentsid: rpg/heli/ALLIKAD.md); muusika pannakse neist kokku siin. Kui fail ei tule kohale, sünteesib sama heli siinne retsept. Leping: rpg/LEPING.md, jaotis 12.

   H = R.heli.loo({ sees })          ärkab kohe, kui lehte on juba puudutatud, muidu esimese puudutuse või klahviga; AudioContextita on kõik kutsed vaiksed, vigu ei viska
   H.syndmus(e, S)                   simulatsiooni või juhtkoodi sündmus (S on siis vaja, kui heli tuleb kohast)
   H.muusika(nimi, pinge 0–1)        sama nimi igas kaadris on lubatud; uus nimi vahetab teema sujuvalt. 'boss' valib teema käiva bossi ja järgu järgi
   H.taust(nimi) · H.ui(nimi) · H.samm(dt, S) · H.havita()
   H.sees(bool)                      seade „Heli": löögid, sammud, taust, liides · H.muusikaSees(bool) seade „Muusika"; loo({ sees: false }) vaigistab mõlemad, kuni midagi sisse lülitatakse
   H.tugevus('efekt' | 'muusika' | 'taust', 0–1) · H.seis() (testidele) · R.heli.nimed() (kõigi helide loend)
   Liidese helid: klops, ava, sulge, riie, raud, ehe, taaler, ei, leid1 … leid5; lisaks sepikoja töö ('sepp_' + töö id: sulata, taienda, koo, avaPesa, paneMark, votaMark, votaKiri, paneKiri),
   karastuse tulemus ('karast_' + taevaraud | vaikus | needus), 'aratund' (Ell loeb lõnga) ja 'side' (kaks märki leiavad teineteise)

   Osad: 1 abi · 2 riba (heli joonistatakse kiht kihi haaval) · 3 pillid · 4 efektid · 5 koletised · 6 leid ja liides · 7 taustad · 7½ salvestused · 8 teemad · 9 kett ja hääled · 10 muusika mängija · 11 sündmused · 12 loo()
   Igal helil on retsept (funktsioon, mis täidab Riba). Retsept arvutatakse üks kord, tasandatakse sihttugevusele ja jääb mällu; mängimine on ainult puhvri esitamine,
   seega on helide hulk telefonile odav. Hüüdemotiiv (HYYD) on kaks kutset, kummaski kaks nooti; lahenduse saab see ainult teemas 'lopp_ytle'. */
(function (G) {
const R = G.RPG = G.RPG || {};
const TAU = Math.PI * 2, PI = Math.PI, HZ = 32000, MADAL = 24000;
const piira = (v, a, b) => (v < a ? a : v > b ? b : v), num = (v, d) => (typeof v === 'number' && isFinite(v) ? v : d || 0), dB = v => Math.pow(10, v / 20);

/* ==================== 1. ABI ==================== */
/* Oma juhuslikkus, et sama nimi annaks alati sama heli ja test oleks korratav */
const rasi = s => { let h = 2166136261; s = String(s); for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
const juhus = seeme => { let a = (typeof seeme === 'number' ? seeme : rasi(seeme)) >>> 0; const f = () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; f.v = (x, y) => x + (y - x) * f(); f.vali = m => m[Math.floor(f() * m.length)]; return f; };
/* Valge müra tabel: kiirem kui iga näidise jaoks juhusliku arvu tegemine */
let MYRA = null; const myratabel = () => { if (!MYRA) { MYRA = new Float32Array(1 << 17); const r = juhus('myra'); for (let i = 0; i < MYRA.length; i++) MYRA[i] = r() * 2 - 1; } return MYRA; };
/* Kõver [[t, v], …] kohal t. geo = 1 sagedustele: logaritmiline ja sujuv (murdepunktides ei ole nurki, muidu kõlab hääl masinana) */
const kover = (K, t, geo) => {
  if (typeof K === 'number') return K; const n = K.length; if (n < 2 || t <= K[0][0]) return K[0][1]; if (t >= K[n - 1][0]) return K[n - 1][1]; let i = 1; while (t >= K[i][0]) i++; const a = K[i - 1], b = K[i], d = b[0] - a[0], u = (t - a[0]) / d; if (!geo || !(a[1] > 0 && b[1] > 0)) return a[1] + (b[1] - a[1]) * u; if (n === 2) return a[1] * Math.pow(b[1] / a[1], u);
  const y = Math.log(b[1] / a[1]), s = y / d, p = i > 1 ? K[i - 2] : null, q = i < n - 1 ? K[i + 1] : null; let ma = s, mb = s; if (p) { const s0 = Math.log(a[1] / p[1]) / (a[0] - p[0]); ma = s0 * s <= 0 ? 0 : 2 * s0 * s / (s0 + s); } if (q) { const s1 = Math.log(q[1] / b[1]) / (q[0] - b[0]); mb = s1 * s <= 0 ? 0 : 2 * s1 * s / (s1 + s); }
  const u2 = u * u, u3 = u2 * u; return a[1] * Math.exp((u3 - 2 * u2 + u) * d * ma + (3 * u2 - 2 * u3) * y + (u3 - u2) * d * mb);
};
/* Kiire Fourier' pööre (2^p punkti) õmbluseta silmuste jaoks: vaibad ja mürad */
function* fft(re, im) {
  const n = re.length; for (let i = 1, j = 0; i < n; i++) { let b = n >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; } } yield;
  for (let l = 2; l <= n; l <<= 1) { const h = l >> 1, c0 = Math.cos(TAU / l), s0 = Math.sin(TAU / l); let c = 1, s = 0; for (let k = 0; k < h; k++) { for (let i = k; i < n; i += l) { const j = i + h, x = re[j] * c - im[j] * s, y = re[j] * s + im[j] * c; re[j] = re[i] - x; im[j] = im[i] - y; re[i] += x; im[i] += y; } const t = c * c0 - s * s0; s = s * c0 + c * s0; c = t; } yield; }
}

/* ==================== 2. RIBA ====================
   Kihi ühised väljad: t algus s, d kestus s, g tugevus, ümbrik: a tõus s, p hoid s, k vaibumine s (−60 dB), või e: [[t, v], …] (sirgjooneline). */
let YMB = new Float32Array(1);
/* Täishääliku formandid (mehe hääl) ja nende tugevused */
const HAALIK = { a: [680, 1080, 2550, 3400], e: [440, 1880, 2550, 3450], i: [290, 2150, 2900, 3500], o: [430, 790, 2450, 3300], u: [320, 640, 2300, 3250], y: [290, 1750, 2250, 3300], A: [720, 1550, 2450, 3400], O: [440, 1330, 2280, 3300], Y: [420, 1120, 2350, 3300], m: [260, 900, 2050, 3000] };
const FG = { a: [1, .75, .35, .2], e: [1, .5, .4, .22], i: [1, .3, .35, .2], o: [1, .7, .16, .1], u: [1, .5, .08, .05], y: [1, .3, .25, .1], A: [1, .65, .4, .2], O: [1, .5, .3, .15], Y: [1, .6, .22, .12], m: [1, .12, .06, .03] };

class Riba {
  constructor(d, hz, rnd) { this.hz = hz || HZ; this.n = Math.max(16, Math.ceil(d * this.hz)); this.b = new Float32Array(this.n); this.rnd = rnd || juhus(1); }
  _ymb(o) {
    const hz = this.hz, i0 = Math.max(0, Math.round((o.t || 0) * hz)), n = Math.min(this.n - i0, Math.round((o.d === undefined ? this.n / hz - (o.t || 0) : o.d) * hz)); if (n <= 2) return null; if (YMB.length < n) YMB = new Float32Array(n + 4096); const e = YMB, g = o.g === undefined ? 1 : o.g;
    if (o.e) { const K = o.e; let j = 0; for (let i = 0; i < n; i++) { const t = i / hz; while (j < K.length - 2 && t >= K[j + 1][0]) j++; const a = K[j], b = K[Math.min(K.length - 1, j + 1)], u = b[0] > a[0] ? piira((t - a[0]) / (b[0] - a[0]), 0, 1) : 1; e[i] = g * (a[1] + (b[1] - a[1]) * u * u * (3 - 2 * u)); } }
    else { const na = Math.max(1, Math.round((o.a === undefined ? .0015 : o.a) * hz)), np = Math.round((o.p || 0) * hz), T = o.k === undefined ? Math.max(.005, (n - na - np) / hz) : o.k, q = Math.pow(10, -3 / (T * hz)); let v = 1; for (let i = 0; i < n; i++) { if (i < na) e[i] = g * (.5 - .5 * Math.cos(PI * i / na)); else if (i < na + np) e[i] = g; else { e[i] = g * v; v *= q; } } }
    const nl = Math.min(n >> 2, Math.round(.004 * hz)); for (let i = 0; i < nl; i++) e[n - 1 - i] *= i / nl; return { i0, n, e };
  }
  /* Toon. f: arv, kõver või algus; f2 + fk: langeb eksponendiga kohale f2 ajateguriga fk; h: ülemhelid [1, .5, …]; vib: [Hz, pooltooni] */
  siin(o) {
    const y = this._ymb(o); if (!y) return this; const { i0, n, e } = y, b = this.b, hz = this.hz, h = o.h || null, K = Array.isArray(o.f) ? o.f : null, vib = o.vib; let ph = o.faas || 0;
    for (let i = 0; i < n;) { const t = i / hz; let f = K ? kover(K, t, 1) : o.f2 !== undefined ? o.f2 + (o.f - o.f2) * Math.exp(-t / (o.fk || .03)) : o.f; if (vib) f *= Math.pow(2, vib[1] / 12 * Math.sin(TAU * vib[0] * t) * Math.min(1, t * 4)); const w = TAU * f / hz, m = Math.min(n, i + 12); if (h) for (; i < m; i++) { let s = 0; for (let j = 0; j < h.length; j++) if (h[j] && f * (j + 1) < hz * .46) s += h[j] * Math.sin(ph * (j + 1)); b[i0 + i] += s * e[i]; ph += w; } else for (; i < m; i++) { b[i0 + i] += Math.sin(ph) * e[i]; ph += w; } if (ph > 6283) ph -= TAU * 1000; }
    return this;
  }
  /* Müra läbi muutuva filtri. f: arv või kõver, f2: lõppsagedus; l: 'bp' | 'lp' | 'hp' | 'k' (kogu riba); q; am: [Hz, sügavus] võbelus */
  myra(o) {
    const y = this._ymb(o); if (!y) return this; const { i0, n, e } = y, b = this.b, hz = this.hz, M = myratabel(), mm = M.length - 1, l = o.l || 'bp', q = o.q || 1, k = 1 / q, K = Array.isArray(o.f) ? o.f : o.f2 ? [[0, o.f], [n / hz, o.f2]] : null, am = o.am; let j = Math.floor(this.rnd() * mm), s1 = 0, s2 = 0, A1 = 0, A2 = 0, A3 = 0, v = 1; const af = this.rnd() * 6;
    if (l === 'k') { for (let i = 0; i < n; i++) b[i0 + i] += M[(j + i) & mm] * e[i]; return this; }
    for (let i = 0; i < n;) {
      const t = i / hz, f = piira(K ? kover(K, t, 1) : o.f, 20, hz * .47), g = Math.tan(PI * f / hz), m = Math.min(n, i + 16); A1 = 1 / (1 + g * (g + k)); A2 = g * A1; A3 = g * A2; v = l === 'bp' ? k * Math.min(9, Math.sqrt(hz / PI * q / f)) : l === 'lp' ? Math.min(6, Math.sqrt(hz / 2 / f) * .8) : 1; if (am) v *= 1 - am[1] * (.5 + .5 * Math.sin(TAU * am[0] * t + af));
      for (; i < m; i++) { const x = M[(j + i) & mm], v3 = x - s2, v1 = A1 * s1 + A2 * v3, v2 = s2 + A2 * s1 + A3 * v3; s1 = 2 * v1 - s1; s2 = 2 * v2 - s2; b[i0 + i] += (l === 'bp' ? v1 : l === 'lp' ? v2 : x - k * v1 - v2) * v * e[i]; }
    }
    return this;
  }
  /* Summutatud võnkumised (kell, raud, puu, luu). L = [[f, g, T60, vahe Hz], …]; o.tc löögi pehmus s (pehme haamer jätab kõrged välja), o.m sageduste kordaja, o.kT vaibumise kordaja */
  moodid(L, o) {
    o = o || {}; const hz = this.hz, i0 = Math.round((o.t || 0) * hz), G0 = o.g === undefined ? 1 : o.g, m = o.m || 1, kT = o.kT || 1, tc = o.tc || 0, na = Math.max(1, Math.round((o.a || .0004) * hz)); if (i0 >= this.n) return this;
    for (const q of L) for (let pool = 0; pool < (q[3] ? 2 : 1); pool++) {
      const f = q[0] * m + (q[3] ? (pool ? .5 : -.5) * q[3] : 0), T = q[2] * kT; if (f > hz * .46 || T <= 0) continue; let g = q[1] * G0 * (q[3] ? .5 : 1); if (tc) { const u = 2 * f * tc; g *= Math.abs(1 - u * u) < .02 ? PI / 4 : Math.abs(Math.cos(PI * f * tc) / (1 - u * u)); }
      const n = Math.min(this.n - i0, Math.round(T * hz * 1.1)), r = Math.pow(10, -3 / (T * hz)), w = TAU * f / hz, c = 2 * r * Math.cos(w), r2 = r * r, fa = (o.faas ? this.rnd() * TAU : 0); let y1 = g * Math.sin(fa - w) / r, y2 = g * Math.sin(fa - 2 * w) / r2; const b = this.b; for (let i = 0; i < n; i++) { const y = c * y1 - r2 * y2; y2 = y1; y1 = y; b[i0 + i] += i < na ? y * i / na : y; }
    }
    return this;
  }
  /* Terad: palju pisikesi lööke (killud, sädemed, kett, mündid, mullid). n tükki ajas d; j: 'exp' (alguses tihedamalt) | 'yht'; f, k: [vähim, suurim]; m: ülemvõnked; tous: mulli kõrguse kasv; ring: silmus */
  terad(o) {
    const r = this.rnd, hz = this.hz, b = this.b, N = this.n, F = o.f, K = o.k, m = o.m || [1], M = myratabel(); for (let q = 0; q < o.n; q++) {
      const u = r(), t = (o.t || 0) + (o.j === 'exp' ? -Math.log(1 - u * .95) / 3 : o.j === 'rida' ? (q + r() * .35) / o.n : u) * o.d, f = F[0] * Math.pow(F[1] / F[0], r()), T = K[0] + (K[1] - K[0]) * r(), g = (o.g === undefined ? 1 : o.g) * (.25 + .75 * r() * r()) * (o.j === 'exp' ? Math.exp(-2 * t / (o.d + .01)) + .15 : 1), i0 = Math.round(t * hz), n = Math.round(T * hz), z = Math.pow(10, -3 / (T * hz)), na = Math.max(2, Math.round((o.a || .0004) * hz)), j = Math.floor(r() * 90000); let e = g;
      if (o.myra) { let s = 0; const c = 1 - Math.exp(-TAU * f / hz); for (let i = 0; i < n; i++) { const p = o.ring ? (i0 + i) % N : i0 + i; if (p >= N) break; const x = M[(j + i) & 131071]; s += (x - s) * c; b[p] += (x - s) * e * (i < na ? i / na : 1); e *= z; } continue; }
      for (let h = 0; h < m.length; h++) { const f1 = f * m[h]; if (f1 > hz * .45) continue; let ph = 0; e = g / (1 + h * .7); const w = TAU * f1 / hz, dw = o.tous ? w * o.tous / n : 0; for (let i = 0; i < n; i++) { const p = o.ring ? (i0 + i) % N : i0 + i; if (p >= N) break; b[p] += Math.sin(ph) * e * (i < na ? i / na : 1); ph += w + dw * i; e *= z; } }
    }
    return this;
  }
  /* Näpitud keel (Karplus–Strong): f, T vaibumine s, hele 0–1, koht (näppimise koht 0–.5), peh (näpu pehmus Hz), lahti (teise keele erinevus sentides) */
  keel(o) {
    const hz = this.hz, i0 = Math.round((o.t || 0) * hz), n = Math.min(this.n - i0, Math.round((o.d || 99) * hz)), b = this.b, r = juhus('keel' + (o.seeme || 0)), g0 = o.g === undefined ? 1 : o.g; if (n <= 0) return this;
    const teha = (f, g) => {
      const s = .5 * (1 - (o.hele === undefined ? .7 : o.hele)), per = hz / f, L = Math.max(4, Math.floor(per - s - .35)), fr = per - s - L, C = (1 - fr) / (1 + fr), gl = Math.pow(10, -3 / (f * (o.T || 2))), D = new Float32Array(L), E = new Float32Array(L), c = 1 - Math.exp(-TAU * (o.peh || 5000) / hz); let x = 0;
      for (let k = 0; k < 2; k++) for (let i = 0; i < L; i++) { const u = i / L, w = (r() * 2 - 1) * .55 + (u < .12 ? 2.4 * Math.sin(PI * u / .12) : 0); x += (w - x) * c; E[i] = x; } const h = Math.max(1, Math.round((o.koht || .14) * L)); let ka = 0, ru = 0; for (let i = 0; i < L; i++) { D[i] = E[i] - E[(i + L - h) % L]; ka += D[i]; } ka /= L; for (let i = 0; i < L; i++) { D[i] -= ka; ru += D[i] * D[i]; } ru = .3 / Math.sqrt(ru / L + 1e-9) * g;
      let p = 0, x1 = 0, ax = 0, ay = 0; for (let i = 0; i < n; i++) { const v = D[p]; b[i0 + i] += v * ru; const w = ((1 - s) * v + s * x1) * gl; x1 = v; const y = C * w + ax - C * ay; ax = w; ay = y; D[p] = y; if (++p === L) p = 0; }
    };
    if (o.lahti) { teha(o.f * Math.pow(2, o.lahti / 2400), g0 * .55); teha(o.f * Math.pow(2, -o.lahti / 2400), g0 * .5); } else teha(o.f, g0); return this;
  }
  /* Hääl: häälepaelad (saag + ohk) läbi formantide. f: kõver Hz; v: täht või [[t, täht], …]; koor: formantide kordaja (väike olend > 1); kare 0–1 urin; ohk 0–1 hingeõhk; vib: [Hz, pooltooni]; toon: heleduse piir Hz; terav: formantide kitsus */
  haal(o) {
    const y = this._ymb(o); if (!y) return this; const { i0, n, e } = y, b = this.b, hz = this.hz, r = this.rnd, M = myratabel(), V = typeof o.v === 'string' ? [[0, o.v]] : o.v, kf = o.koor || 1, kare = o.kare || 0, ohk = o.ohk === undefined ? .12 : o.ohk, hv = o.haalt === undefined ? 1 : o.haalt, c = 1 - Math.exp(-TAU * (o.toon || 2600) / hz), Z = new Float32Array(16), B = new Float32Array(20), tq = o.terav || 1; let ph = r(), am = 1, dj = 0, s = 0, s0 = 0, tsykkel = 0, mj = Math.floor(r() * 90000), x1 = 0, x2 = 0;
    for (let i = 0; i < n;) {
      const t = i / hz; let f = kover(o.f, t, 1); if (o.vib) f *= Math.pow(2, o.vib[1] / 12 * Math.sin(TAU * o.vib[0] * t) * Math.min(1, t * 3)); const m = Math.min(n, i + 48);
      let a = V[0], z = V[0], u = 0; for (let j = 1; j < V.length; j++) { if (t < V[j][0]) { z = V[j]; u = (t - a[0]) / (z[0] - a[0]); break; } a = z = V[j]; } const Fa = HAALIK[a[1]], Fb = HAALIK[z[1]], ga = FG[a[1]], gb = FG[z[1]];
      for (let j = 0; j < 4; j++) { const F = Math.min(hz * .44, (Fa[j] + (Fb[j] - Fa[j]) * u) * kf), w = TAU * F / hz, bw = (60 + F * .055) / tq, al = Math.sin(w) / (2 * F / bw), a0 = 1 + al; B[j * 4] = al / a0 * (ga[j] + (gb[j] - ga[j]) * u) * 3; B[j * 4 + 1] = -2 * Math.cos(w) / a0; B[j * 4 + 2] = (1 - al) / a0; }
      for (; i < m; i++) {
        const w = f * (1 + dj) / hz; ph += w; if (ph >= 1) { ph -= 1; tsykkel ^= 1; am = 1 - kare * (.75 * r() * r() + (tsykkel ? .42 : 0)); dj = (r() - .5) * (.012 + kare * .1); }
        let x = 2 * ph - 1; if (ph < w) { const q = ph / w; x -= q + q - q * q - 1; } else if (ph > 1 - w) { const q = (ph - 1) / w; x -= q * q + q + q + 1; } s0 += (x * am - s0) * c; s += (s0 - s) * Math.min(1, c * 1.6); const x0 = s * hv + M[(mj + i) & 131071] * ohk * (.45 + .55 * (1 - ph)); let v = 0;
        for (let j = 0; j < 4; j++) { const p = j * 4, q = B[p] * (x0 - x2) - B[p + 1] * Z[p] - B[p + 2] * Z[p + 1]; Z[p + 1] = Z[p]; Z[p] = q; v += q; } x2 = x1; x1 = x0; b[i0 + i] += (v + x0 * .04) * e[i];
      }
    }
    return this;
  }
  /* Saag või impulss läbi filtri: poogen, sarv, parmupill. f; lp: kõver Hz; q; liik: 'saag' | 'nelinurk' | 'tukse'; varin: kõrguse ebakindlus; roos: poogna kraapimine */
  saag(o) {
    const y = this._ymb(o); if (!y) return this; const { i0, n, e } = y, b = this.b, hz = this.hz, r = this.rnd, M = myratabel(), q = o.q || .8, k = 1 / q, l = o.liik || 'saag', va = o.varin || 0, ro = o.roos || 0; let ph = r(), s1 = 0, s2 = 0, dv = 0, sv = 0, am = 1, mj = Math.floor(r() * 90000);
    for (let i = 0; i < n;) {
      const t = i / hz; let f = kover(o.f, t, 1); if (i % 512 === 0) sv = (r() - .5) * va; dv += (sv - dv) * .04; f *= 1 + dv; if (o.vib) f *= Math.pow(2, o.vib[1] / 12 * Math.sin(TAU * o.vib[0] * t) * Math.min(1, t * 2)); const g = Math.tan(PI * piira(kover(o.lp, t, 1), 30, hz * .45) / hz), A1 = 1 / (1 + g * (g + k)), A2 = g * A1, A3 = g * A2, m = Math.min(n, i + 16), w = f / hz;
      for (; i < m; i++) { ph += w; if (ph >= 1) { ph -= 1; am = 1 - ro * r(); } let x; if (l === 'tukse') { x = ph < w * 2 ? 6 * (1 - ph / (w * 2)) : -w * 6; } else { x = 2 * ph - 1; if (ph < w) { const z = ph / w; x -= z + z - z * z - 1; } else if (ph > 1 - w) { const z = (ph - 1) / w; x -= z * z + z + z + 1; } if (l === 'nelinurk') { let p2 = ph + .5; if (p2 >= 1) p2 -= 1; let x3 = 2 * p2 - 1; if (p2 < w) { const z = p2 / w; x3 -= z + z - z * z - 1; } else if (p2 > 1 - w) { const z = (p2 - 1) / w; x3 -= z * z + z + z + 1; } x -= x3; } } x = x * am + (ro ? M[(mj + i) & 131071] * ro * .5 : 0); const v3 = x - s2, v1 = A1 * s1 + A2 * v3, v2 = s2 + A2 * s1 + A3 * v3; s1 = 2 * v1 - s1; s2 = 2 * v2 - s2; b[i0 + i] += (o.bp ? v1 * k : v2) * e[i]; }
    }
    return this;
  }
  /* Kriuks: kinni-lahti hõõrdumine. f: tuksete sagedus (15–120 Hz) kõverana; L: [[f, g, q], …] kere kõlad */
  kriuks(o) {
    const y = this._ymb(o); if (!y) return this; const { i0, n, e } = y, b = this.b, hz = this.hz, r = this.rnd; let ph = 0, imp = 0, j = 1; const Z = o.L.map(q => { const w = TAU * q[0] / hz, al = Math.sin(w) / (2 * (q[2] || 10)); return { b: al / (1 + al) * q[1] * 6, a1: -2 * Math.cos(w) / (1 + al), a2: (1 - al) / (1 + al), y1: 0, y2: 0 }; }); let x1 = 0, x2 = 0;
    for (let i = 0; i < n; i++) { if ((i & 31) === 0) j = kover(o.f, i / hz, 1); ph += j / hz; if (ph >= 1) { ph -= 1 + (r() - .5) * .5; imp = .4 + .6 * r(); } const x0 = imp; imp *= .55; let s = 0; for (const z of Z) { const v = z.b * (x0 - x2) - z.a1 * z.y1 - z.a2 * z.y2; z.y2 = z.y1; z.y1 = v; s += v; } x2 = x1; x1 = x0; b[i0 + i] += s * e[i]; } return this;
  }
  /* Teise riba lisamine. o: { t, g, kiirus } */
  lisa(q, o) { o = o || {}; const i0 = Math.round((o.t || 0) * this.hz), v = (o.kiirus || 1) * q.hz / this.hz, g = o.g === undefined ? 1 : o.g, S = q.b, n = Math.min(this.n - i0, Math.floor((S.length - 2) / v)); for (let i = Math.max(0, -i0); i < n; i++) { const p = i * v, j = Math.floor(p), u = p - j; this.b[i0 + i] += (S[j] + (S[j + 1] - S[j]) * u) * g; } return this; }
  /* Filter kogu ribale: l 'lp' | 'hp' | 'bp' | 'tipp' (tõstab), f arv või kõver, q, g (tipp) */
  filter(l, f, q, g0) { const b = this.b, hz = this.hz, k = 1 / (q || .707); let s1 = 0, s2 = 0; for (let i = 0; i < this.n;) { const g = Math.tan(PI * piira(kover(f, i / hz, 1), 15, hz * .47) / hz), A1 = 1 / (1 + g * (g + k)), A2 = g * A1, A3 = g * A2, m = Math.min(this.n, i + 32); for (; i < m; i++) { const x = b[i], v3 = x - s2, v1 = A1 * s1 + A2 * v3, v2 = s2 + A2 * s1 + A3 * v3; s1 = 2 * v1 - s1; s2 = 2 * v2 - s2; b[i] = l === 'lp' ? v2 : l === 'hp' ? x - k * v1 - v2 : l === 'bp' ? v1 * k : x + v1 * k * (g0 || 1); } } return this; }
  /* Küllastus: teeb madalad löögid ka telefoni kõlaris kuuldavaks (lisab ülemhelisid) */
  kyllasta(k) { const b = this.b, z = 1 / Math.tanh(k); let m = 1e-6; for (let i = 0; i < this.n; i++) m = Math.max(m, Math.abs(b[i])); for (let i = 0; i < this.n; i++) b[i] = Math.tanh(b[i] / m * k) * z; return this; }
  /* Kajad: [[viive s, tugevus, heleduse piir Hz], …] */
  kaja(L) { const a = this.b.slice(), hz = this.hz; for (const [t, g, f] of L) { const i0 = Math.round(t * hz), c = 1 - Math.exp(-TAU * f / hz); let s = 0; for (let i = i0; i < this.n; i++) { s += (a[i - i0] - s) * c; this.b[i] += s * g; } } return this; }
  /* Tihe lühike hajus kaja (ruum heli sees) */
  haju(d, g, f) { const r = this.rnd, L = []; for (let i = 0; i < 14; i++) { const u = (i + r()) / 14; L.push([.007 + u * d, g * Math.pow(10, -2 * u) * (r() < .5 ? -1 : 1) * .5, (f || 4000) * (1 - .6 * u)]); } return this.kaja(L); }
  /* Võbelus: korrutab kihte lainega */
  vobele(f, s, kuju) { const b = this.b, hz = this.hz; let ph = this.rnd() * TAU; for (let i = 0; i < this.n; i++) { if ((i & 15) === 0) { ph += TAU * kover(f, i / hz) / hz * 16; } b[i] *= 1 - s * (kuju ? Math.pow(.5 + .5 * Math.sin(ph), kuju) : .5 + .5 * Math.sin(ph)); } return this; }
  tagurpidi() { const b = this.b; let n = this.n; while (n > 16 && Math.abs(b[n - 1]) < 1e-5) n--; b.subarray(0, n).reverse(); return this; }
  tase(e) { const b = this.b, hz = this.hz; for (let i = 0; i < this.n; i++) b[i] *= kover(e, i / hz); return this; }
}
const noot = m => 440 * Math.pow(2, (m - 69) / 12);

/* Valjus kõrva järgi: madalad maha, kõrged veidi juurde, 100 ms jooksul koguv mõõtja. Tagastab suurima taseme dB. */
const valjus = (b, hz) => { const c1 = 1 - Math.exp(-TAU * 130 / hz), c2 = 1 - Math.exp(-TAU * 1500 / hz), c3 = 1 - Math.exp(-1 / (.1 * hz)); let l1 = 0, l2 = 0, l3 = 0, m = 0, e = 0; for (let i = 0; i < b.length; i++) { const x = b[i]; l1 += (x - l1) * c1; const a = x - l1; l2 += (a - l2) * c1; const h = a - l2; l3 += (h - l3) * c2; const y = h + (h - l3) * .6; e += (y * y - e) * c3; if (e > m) m = e; } return 10 * Math.log10(m + 1e-12); };
/* Lõpptöötlus: alalisvool ja kuuldamatu bass maha, siht-valjus, tipud pehmelt alla .9 */
const valmis = (r, siht, ring) => {
  const b = r.b, hz = r.hz, n = b.length, q = Math.exp(-TAU * 38 / hz); let x1 = 0, y1 = 0; if (ring) { let ka = 0; for (let i = 0; i < n; i++) ka += b[i]; ka /= n; for (let i = 0; i < n; i++) b[i] -= ka; } else for (let i = 0; i < n; i++) { const x = b[i], y = x - x1 + q * y1; x1 = x; y1 = y; b[i] = y; }
  const g = dB(siht - valjus(b, hz)); for (let i = 0; i < n; i++) { let v = b[i] * g; const a = Math.abs(v); if (a > .55) { v = Math.sign(v) * (.55 + .35 * Math.tanh((a - .55) / .35)); } b[i] = v; }
  if (!ring) { const f = Math.min(n >> 2, Math.round(.004 * hz)); for (let i = 0; i < f; i++) b[n - 1 - i] *= i / f; const a = Math.min(n >> 3, Math.round(.0006 * hz)); for (let i = 0; i < a; i++) b[i] *= i / a; } return r;
};

/* Vaip: õmbluseta silmus ülemhelidest, mida on „laiali määritud" (kooriks, orelitooniks, udukohinaks). o: { p (2^p näidist), hz, f, amp(f, nr) → tugevus, bw sentides, n ülemheli, kasv, myra: f → tugevus }. Kaks sõltumatut kanalit. */
function* vaip(o) {
  const N = 1 << (o.p || 17), hz = o.hz || MADAL, re = new Float64Array(N), im = new Float64Array(N), r = juhus('vaip' + (o.seeme || '')), A = new Float32Array(N / 2), bin = hz / N;
  if (o.f) for (let h = 1; h <= (o.n || 40); h++) { const fh = o.f * h * (1 + (o.inharm || 0) * h * h), a = o.amp(fh, h); if (fh > hz * .46 || a < 1e-5) continue; const bw = Math.max(bin * .6, (Math.pow(2, o.bw / 1200) - 1) * o.f * Math.pow(h, o.kasv || 1)) / 2, k0 = Math.round(fh / bin), w = Math.ceil(bw * 3.2 / bin); for (let k = Math.max(1, k0 - w); k <= Math.min(N / 2 - 1, k0 + w); k++) { const u = (k * bin - fh) / bw; A[k] += a * Math.exp(-u * u) * Math.sqrt(bin / bw); } }
  if (o.myra) for (let k = 1; k < N / 2; k++) A[k] += o.myra(k * bin) * Math.sqrt(bin);
  for (let k = 1; k < N / 2; k++) { if (!A[k]) continue; const g = A[k] * (.6 + .8 * r()), p1 = r() * TAU, p2 = r() * TAU; re[k] = g * Math.cos(p1); im[k] = g * Math.sin(p1); re[N - k] = g * Math.cos(p2); im[N - k] = g * Math.sin(p2); }
  yield; yield* fft(re, im); const L = new Riba(N / hz, hz, r), P = new Riba(N / hz, hz, r); for (let i = 0; i < N; i++) { L.b[i] = re[i]; P.b[i] = im[i]; } return [L, P];
}
/* Aeglane õmbluseta kõikumine silmusele: jarjed = mitu laineharja mahub silmusesse */
const lainetus = (L, jarjed, syg, r) => { const N = L[0].n, S = 64, f = jarjed.map(k => [k, r() * TAU, .5 + .5 * r()]); let s = 0; for (const q of f) s += q[2]; const V = new Float32Array(N / S + 1); for (let i = 0; i <= N / S; i++) { let v = 0; for (const q of f) v += q[2] * Math.sin(TAU * q[0] * i * S / N + q[1]); V[i] = 1 - syg * (.5 + .5 * v / s); } for (const c of L) for (let i = 0; i < N; i++) { const p = i / S, a = p | 0; c.b[i] *= V[a] + (V[a + 1] - V[a]) * (p - a); } return L; };

/* ==================== 3. PILLID ====================
   Iga pill on tabelis noodi kaupa (MIDI); vahepealsed noodid saab esituskiirusega. Kõik on tasandatud ühele valjusele. */
const PILL = {};
const pill = (n, noodid, siht, d, tee, o) => { PILL[n] = Object.assign({ nimi: n, noodid, siht, d, tee, hz: HZ }, o); };
const rida = (a, b, s) => { const L = []; for (let m = a; m <= b; m += s) L.push(m); return L; };
/* Kannel: metallkeeled puukastil. Kaks keelt kõrvuti annavad aeglase õõtsumise. */
const kannel = (r, m, o) => { o = o || {}; const f = noot(m), s = piira(.30 * 146 / f, .035, .42); r.keel({ t: o.t, f, g: (o.g || 1), T: o.T || piira(4.4 - (m - 45) * .065, 1.7, 4.4), hele: 1 - 2 * s, koht: o.koht || .135, peh: o.peh || 5200, lahti: 2.6, seeme: 'k', d: o.d }); r.myra({ t: o.t, f: 420, q: .8, k: .03, d: .06, g: .035 * (o.g || 1) }); return r; };
const kast = r => r.filter('tipp', 235, 4, .55).filter('tipp', 520, 5, .4).filter('tipp', 1180, 5, .3).filter('hp', 70, .7);
pill('kannel', rida(43, 82, 3), -20, m => piira(3.4 - (m - 45) * .04, 1.6, 3.4), (r, m) => kast(kannel(r, m)));
/* Flažolett: klaasjas kannel, ainult ülemheli */
pill('flaz', rida(66, 90, 4), -22, () => 3.4, (r, m) => { const f = noot(m); r.moodid([[f, 1, 3.4, .5], [f * 2.003, .22, 1.9, .7], [f * 3.01, .09, 1.1], [f * 4.03, .04, .6]], { tc: .0006, a: .003 }).myra({ f: 2400, q: 1, k: .02, d: .04, g: .02 }); });
/* Klavessiin: terav näppimine, kaks keelt (teine oktav kõrgemal) */
pill('klavessiin', rida(35, 83, 4), -21, m => piira(2.6 - (m - 41) * .035, 1, 2.6), (r, m) => { const f = noot(m), s = piira(.10 * 200 / f, .012, .2); r.keel({ f, T: piira(3 - (m - 41) * .035, 1.2, 3), hele: 1 - 2 * s, koht: .085, peh: 11000, seeme: 'c' }).keel({ t: .002, f: f * 2.002, g: .42, T: 1.3, hele: 1 - s, koht: .11, peh: 11000, seeme: 'c4' }).myra({ l: 'hp', f: 3200, k: .008, d: .02, g: .09 }).filter('tipp', 900, 3, .35).filter('tipp', 2300, 3, .3).filter('hp', 110, .7); });
/* Hiiu kannel (poogen): jõhvkeeled, kare ja kitsas */
const poogen = (r, m, d, a, o) => { const f = noot(m); o = o || {}; r.saag({ f: [[0, f * .982], [a * .8 + .02, f], [d, f]], lp: [[0, 700], [a + .03, o.lp || 2700], [d, (o.lp || 2700) * .72]], q: .9, varin: .007, roos: .16, e: [[0, 0], [a, .92], [a + .2 * d, 1], [d * .8, .82], [d, 0]] }).saag({ f: f * 1.0017, lp: 1500, q: .8, varin: .009, roos: .1, g: .5, e: [[0, 0], [a * 1.6, .8], [d * .8, .8], [d, 0]] }).myra({ f: 2500, q: .9, g: .012, e: [[0, 0], [a * .5, 1.6], [a + .1, .8], [d, 0]] }); return r.filter('tipp', 310, 5, .8).filter('tipp', 590, 6, .7).filter('tipp', 1190, 7, .8).filter('tipp', 2450, 5, .5).filter('hp', 90, .8).filter('lp', 5200, .7); };
pill('poogen', rida(38, 71, 3), -21, () => 3.2, (r, m) => poogen(r, m, 3.2, .13), { hz: MADAL });
pill('poognal', rida(38, 71, 3), -21, () => .52, (r, m) => poogen(r, m, .52, .028, { lp: 3400 }), { hz: MADAL });
/* Karjasarv: kaugele kostev, heledus kasvab hingega */
pill('sarv', rida(48, 76, 4), -21, () => 2.5, (r, m) => { const f = noot(m), d = 2.5; r.saag({ f: [[0, f * .95], [.09, f * 1.004], [.3, f], [2, f], [d, f * .985]], lp: [[0, 260], [.12, 1500], [.4, 1150], [1.8, 950], [d, 350]], q: 1.1, varin: .005, roos: .03, vib: [4.6, .09], e: [[0, 0], [.09, .9], [.3, .8], [1.7, .85], [d, 0]] }).myra({ f: 900, q: .8, g: .02, e: [[0, 0], [.05, 2], [.2, .8], [2, .6], [d, 0]] }).filter('tipp', 540, 4, .9).filter('tipp', 1250, 4, .5).filter('hp', 120, .7); }, { hz: MADAL });
/* Parmupill: üks madal toon, suu teeb sellest vokaalid. Kolm eri liigutust. */
const parm = (r, m, S, d) => { const f = noot(m); r.saag({ liik: 'tukse', f, lp: S, q: 11, bp: 1, g: 1, a: .003, k: d * 1.15 }).saag({ liik: 'tukse', f, lp: S.map(q => [q[0], q[1] * 2.35 + 300]), q: 9, bp: 1, g: .4, a: .003, k: d * .8 }).saag({ liik: 'tukse', f, lp: 700, q: .7, g: .16, a: .002, k: d }).myra({ l: 'hp', f: 2600, k: .02, d: .05, g: .02 }); };
pill('parm1', [38, 43], -21, () => 1.1, (r, m) => parm(r, m, [[0, 420], [.22, 1650], [.6, 760], [1.1, 520]], 1.1), { hz: MADAL }); pill('parm2', [38, 43], -21, () => 1.1, (r, m) => parm(r, m, [[0, 1900], [.3, 640], [1.1, 480]], 1.1), { hz: MADAL }); pill('parm3', [38, 43], -21, () => .7, (r, m) => parm(r, m, [[0, 900], [.12, 1100], [.7, 820]], .7), { hz: MADAL });
/* Ümin: üksik naisehääl suu kinni, hällilaulu jaoks */
pill('ymin', rida(60, 78, 3), -22, () => 1.7, (r, m) => { const f = noot(m), d = 1.7; r.haal({ f: [[0, f * .97], [.12, f], [1.2, f], [d, f * .98]], v: [[0, 'm'], [.5, 'u'], [d, 'm']], koor: 1.16, ohk: .05, vib: [5.1, .22], toon: 1600, e: [[0, 0], [.14, .9], [1, .8], [d, 0]] }); }, { hz: MADAL });
/* Sõrmiline (torupilli viisitoru): roopill, terav ja püsiv */
pill('roog', rida(55, 79, 3), -21, () => 1.5, (r, m) => { const f = noot(m), d = 1.5; r.saag({ liik: 'nelinurk', f: [[0, f * 1.06], [.03, f], [d, f]], lp: 4200, q: .9, varin: .004, a: .012, p: d - .09, k: .06 }).saag({ f, lp: 5200, q: .8, varin: .004, g: .5, a: .012, p: d - .09, k: .06 }).filter('tipp', 1050, 5, 1.1).filter('tipp', 2700, 5, .9).filter('hp', 260, .7); }, { hz: MADAL });
/* Kellad. Kirikukell väikese tertsiga; kivikell on häälestatud kiviplaat. */
const KELL = [[.5, .55, 6.5, .35], [1, .9, 5, .5], [1.19, .8, 3.8, .6], [1.5, .45, 2.8], [2, 1, 3.2, .9], [2.52, .3, 1.7], [2.67, .28, 1.5], [3.01, .4, 1.7, 1.4], [4.12, .3, 1.1], [5.35, .2, .7], [6.7, .12, .5]];
const kell = (r, f, o) => r.moodid(KELL.map(q => [q[0] * f, q[1], q[2], q[3]]), Object.assign({ tc: .0011, faas: 0 }, o)).myra({ t: (o && o.t) || 0, f: 2600, q: .7, k: .03, d: .06, g: .05 * ((o && o.g) || 1) });
pill('kell', [45, 52, 59, 66, 73, 80], -20, () => 5, (r, m) => kell(r, noot(m)), { hz: MADAL });
pill('kivikell', rida(50, 80, 5), -21, () => 1.5, (r, m) => { const f = noot(m); r.moodid([[f, 1, 1.3, .4], [f * 2.76, .34, .55], [f * 5.4, .16, .22], [f * .5, .16, .5]], { tc: .0007 }).myra({ f: 1700, q: .8, k: .02, d: .05, g: .06 }); });
/* Löökpillid (üks kõrgus) */
const nahk = (r, f, k, o) => { o = o || {}; r.siin({ f: f * 2.1, f2: f, fk: .022, k, g: 1, h: [1, .46, .26, .12] }).moodid([[f * 1.59, .3, k * .5], [f * 2.14, .22, k * .4], [f * 2.65, .14, k * .3]], { tc: .002 }).myra({ f: o.l || 900, q: .6, k: .03, d: .07, g: .22 }); return r.kyllasta(o.ky || 1.5); };
pill('suurtrumm', [0], -17, () => .75, r => nahk(r, 74, .6)); pill('trumm', [0], -19, () => .5, r => nahk(r, 122, .36, { l: 1300 })); pill('serv', [0], -23, () => .16, r => r.moodid([[820, 1, .05], [1430, .7, .04], [2480, .5, .03]], { tc: .0006 }).myra({ f: 2600, q: .8, k: .02, d: .05, g: .3 }));
pill('puit', [0], -22, () => .3, r => r.moodid([[232, 1, .13], [505, .8, .1], [860, .5, .07], [1410, .3, .045]], { tc: .0012 }).myra({ f: 700, q: .7, k: .02, d: .05, g: .2 })); pill('puit2', [0], -23, () => .26, r => r.moodid([[348, 1, .11], [742, .7, .08], [1220, .5, .06], [1960, .3, .04]], { tc: .0009 }).myra({ f: 1200, q: .7, k: .016, d: .04, g: .2 }));
pill('alasi', [0], -21, () => 1.3, r => r.moodid([[1184, 1, 1.1, 1.5], [2310, .7, .9, 2], [3725, .6, .7], [5170, .4, .5], [6890, .25, .35], [610, .3, .4]], { tc: .0002 }).myra({ l: 'hp', f: 4200, k: .012, d: .03, g: .3 })); pill('kett', [0], -25, () => .3, r => r.terad({ n: 14, d: .16, j: 'exp', f: [2100, 5600], k: [.02, .07], m: [1, 1.46, 2.09], g: .5 })); pill('seeme', [0], -27, () => .16, r => r.terad({ n: 60, d: .1, f: [4200, 9000], k: [.004, .012], myra: 1, g: .5 }).tase([[0, .2], [.05, 1], [.16, 0]]));
pill('syda', [0], -21, () => .62, r => { r.siin({ f: 88, f2: 54, fk: .02, k: .16, h: [1, .55, .3, .12], g: 1 }).siin({ t: .23, f: 104, f2: 64, fk: .02, k: .13, h: [1, .5, .25], g: .62 }); r.myra({ l: 'lp', f: 260, k: .07, d: .12, g: .2 }).myra({ t: .23, l: 'lp', f: 300, k: .06, d: .1, g: .13 }).kyllasta(1.6); }, { hz: MADAL });
/* Vaibad: õmbluseta silmused (stereo). f = põhisagedus, millest teised noodid saab kiirusega. */
const vokaal = (n, k) => (f => { const F = HAALIK[n], g = FG[n]; let s = .02; for (let i = 0; i < 4; i++) { const u = (f - F[i] * k) / (55 + F[i] * .07); s += g[i] / (1 + u * u); } return s; });
const VAIP = {
  burdoon: { m: 45, n: 32, bw: 2.6, siht: -25, amp: (f, h) => Math.pow(h, -.5) * (h % 2 ? 1 : .62) * (.35 + 1.5 * Math.exp(-Math.pow((f - 820) / 380, 2)) + .9 * Math.exp(-Math.pow((f - 2150) / 620, 2))) },
  koor: { m: 43, n: 42, bw: 22, siht: -25, amp: (f, h) => Math.pow(h, -.75) * vokaal('o', .97)(f) }, kooraa: { m: 43, n: 48, bw: 22, siht: -25, amp: (f, h) => Math.pow(h, -.6) * vokaal('a', .97)(f) }, koor2: { m: 57, n: 30, bw: 17, siht: -25, amp: (f, h) => Math.pow(h, -.7) * vokaal('o', 1.08)(f) }, kooruu: { m: 50, n: 30, bw: 19, siht: -27, amp: (f, h) => Math.pow(h, -.9) * vokaal('u', 1.05)(f) },
  udu: { m: 45, n: 16, bw: 23, siht: -27, amp: (f, h) => Math.pow(h, -1.35) }, orel: { m: 45, n: 8, bw: 3, siht: -26, amp: (f, h) => [0, 1, .7, .42, .4, .1, .22, .05, .16][h] || 0 },
  raud: { m: 45, bw: 7, siht: -26, osad: [[1, 1], [1.504, .5], [1.98, .8], [2.76, .5], [3.51, .34], [4.22, .3], [5.41, .2], [6.93, .12], [8.8, .07]] }, klaas: { m: 69, bw: 9, siht: -30, osad: [[1, 1], [2.71, .3], [5.15, .12]] }
};
/* Vaiba tegemine on jagatud juppideks (generaator), et see kaadrit kinni ei hoiaks */
function* teeVaip(n) {
  const v = VAIP[n], f = noot(v.m); if (!v.osad) return tasandaVaip(yield* vaip({ seeme: n, f, n: v.n, bw: v.bw, amp: v.amp }), v.siht);
  const bin = MADAL / (1 << 17), A = v.osad.map(([k, a]) => [f * k, a, Math.max(bin, f * k * (Math.pow(2, v.bw / 1200) - 1))]);
  return tasandaVaip(yield* vaip({ seeme: n, myra: q => { let s = 0; for (const [c, a, bw] of A) { const u = (q - c) / bw; if (u > -4 && u < 4) s += a * Math.exp(-u * u) / Math.sqrt(bw); } return s; } }), v.siht);
}
/* Kahe kanali tasandamine ühise kordajaga */
const tasandaVaip = (L, siht) => { let m = -99; for (const c of L) { let ka = 0; for (const x of c.b) ka += x; ka /= c.n; for (let i = 0; i < c.n; i++) c.b[i] -= ka; m = Math.max(m, valjus(c.b, c.hz)); } const g = dB(siht - m); for (const c of L) for (let i = 0; i < c.n; i++) c.b[i] *= g; return L; };
/* Hüüdemotiiv: kaks kutset. HYYD[0] = 5 → 7, HYYD[1] = 5 → 4 (jääb õhku). Kaks silpi, vahel ainult hingeõhk. */
const HYYD = [[7, 10], [7, 5]];
const hyyatus = (r, m, kumb, o) => {
  o = o || {}; const f = i => noot(m + HYYD[kumb][i]), d = 2.6, V = [[0, 'e'], [.42, 'e'], [.62, 'a'], [2.6, 'a']], F = k => [[0, f(0) * .985 * k], [.1, f(0) * k], [.46, f(0) * k], [.58, f(1) * k], [1.7, f(1) * k], [d, f(1) * .975 * k]], ee = [[0, 0], [.1, .8], [.38, .7], [.5, .12], [.64, 1], [1.3, .72], [d, 0]];
  for (const [k, g, koor] of o.hulk || [[1, 1, 1.05], [1.006, .7, .96], [.994, .7, 1.12], [.5, .55, .92]]) r.haal({ f: F(k), v: V, koor, ohk: .2, vib: [4.4 + koor, .16], toon: 2100, g, e: ee }); r.myra({ f: [[0, 900], [.5, 1500], [.62, 1100], [d, 800]], q: 1.1, g: .05, e: [[0, 0], [.08, .5], [.42, .4], [.5, 1.5], [.62, .6], [1.6, .3], [d, 0]] }); return r;
};

/* ==================== 4. EFEKTID ====================
   ef(nimi, kestus, siht dB, retsept, { v variante, r rühm (test võrdleb rühma sees), kaja 0 kuiv | 1 lähedal | 2 kaugem | 3 kõlisev, kiirus: kõrguse kõikumine }) */
const E = {};
let RYHM = 'muu'; const ef = (n, d, siht, tee, o) => { E[n] = Object.assign({ nimi: n, d, siht, tee, v: 1, hz: HZ, kaja: 1, r: RYHM, vaheldus: .05 }, o); };
const RAUD = [[523, .5, .42, 1.1], [1187, .8, .4, 1.7], [1764, .7, .34], [2391, .6, .28, 2.2], [3318, .5, .22], [4270, .4, .17], [5630, .3, .12], [7440, .16, .08]];
const PUU = [[212, .9, .12], [455, 1, .1], [780, .7, .07], [1230, .5, .05], [1890, .35, .035]];
const LUU = [[830, 1, .05], [1540, .8, .04], [2730, .6, .03], [4100, .4, .02]];
const ketid = (r, t, d, n, g) => r.terad({ t, d, n, j: 'yht', f: [1900, 5200], k: [.025, .08], m: [1, 1.48, 2.17], g: g || .3 });
const vihin = (r, t, d, F, q, g) => r.myra({ t, d, f: [[0, F[0]], [d * .45, F[1]], [d, F[2]]], q, g, e: [[0, 0], [d * .42, 1], [d * .6, .55], [d, 0]] });
const myts = (r, t, f, f2, k, g) => r.siin({ t, f, f2, fk: .028, k, d: k * 1.15, h: [1, .3, .12], g });

/* ---------- Relvade hoog ja lask ---------- */
RYHM = 'hoog';
ef('lyok_koot', .5, -27, r => { ketid(r, .02, .26, 14, .6); vihin(r, .05, .36, [150, 520, 230], 1.1, .9); vihin(r, .09, .28, [650, 1500, 620], 1.3, .4); ketid(r, .28, .12, 8, .8); }, { v: 2 });
ef('lyok_koot_maha', .62, -24, r => { ketid(r, .02, .32, 18, .75); vihin(r, .08, .42, [130, 620, 180], 1, 1.1); vihin(r, .14, .34, [560, 1700, 500], 1.2, .5); });
ef('maa_koot', .7, -17, r => { myts(r, 0, 205, 47, .34, 1.1); r.moodid(PUU, { g: .42, tc: .001 }).myra({ f: 340, f2: 170, q: .7, k: .16, g: .7 }).myra({ l: 'hp', f: 2400, k: .02, d: .05, g: .3 }); ketid(r, .015, .2, 12, .3); r.terad({ t: .03, d: .4, n: 18, j: 'exp', f: [700, 2600], k: [.006, .016], g: .22 }).kyllasta(1.8); }, { v: 2 });
ef('lyok_vikat', .62, -26, r => { vihin(r, .06, .46, [900, 3500, 1500], 6, .8); vihin(r, .08, .44, [2500, 6400, 2900], 4, .5); vihin(r, .04, .5, [260, 620, 300], 1.2, .5); r.moodid([[2140, .5, .5, 2], [3390, .35, .42], [4710, .22, .3]], { t: .22, g: .1, a: .05 }); }, { v: 2 });
ef('lyok_kirves', .44, -26, r => { vihin(r, .03, .36, [190, 640, 230], 1.4, 1.1); vihin(r, .08, .26, [620, 1450, 640], 1.6, .3); }, { v: 2 });
ef('lyok_mook', .46, -26, r => { vihin(r, .02, .3, [950, 3500, 1400], 5, .85); vihin(r, .03, .28, [420, 1000, 480], 1.4, .25); r.moodid([[2960, .5, .4, 3], [4420, .4, .3], [6180, .2, .2]], { t: .08, g: .16, a: .02 }); }, { v: 2 });
ef('lyok_nuga', .22, -28, r => { vihin(r, .005, .14, [2000, 5200, 2600], 3, .8); vihin(r, .01, .12, [800, 1700, 900], 1.6, .35); }, { v: 2 });
ef('lyok_sirp', .34, -27, r => { vihin(r, 0, .13, [1400, 5400, 4200], 3.6, .8); vihin(r, .115, .15, [5200, 3000, 1300], 3.6, .75); vihin(r, .02, .2, [700, 1500, 800], 1.5, .3); }, { v: 2 });
ef('lyok_kasi', .28, -30, r => { vihin(r, .01, .2, [300, 900, 400], 1.4, .8); }, { v: 2 });
/* Vibu: nöör vingub, siis plaksatab; amb klõpsatab raskelt; püss kõmab ja mets vastab */
ef('pinge_vibu', .42, -31, r => { r.kriuks({ d: .34, f: [[0, 34], [.34, 92]], L: [[620, 1, 9], [1130, .7, 9], [1900, .4, 8]], g: .5, e: [[0, 0], [.08, .7], [.3, 1], [.34, 0]] }).saag({ f: [[0, 96], [.34, 171]], lp: 900, g: .09, e: [[0, 0], [.2, .7], [.34, 0]] }); });
ef('lask_vibu', .46, -21, r => { r.keel({ f: 148, T: .3, hele: .25, koht: .3, peh: 3200, g: 1 }).keel({ t: .002, f: 311, T: .12, hele: .3, peh: 4200, g: .5 }); myts(r, 0, 320, 120, .06, .5); r.moodid(PUU, { g: .28, tc: .0008, m: 1.4 }).myra({ t: .01, d: .3, f: [[0, 3600], [.3, 1100]], q: 2.2, g: .5, e: [[0, .2], [.03, 1], [.3, 0]], am: [46, .5] }); }, { v: 2 });
ef('lask_amb', .5, -19, r => { r.moodid(PUU, { g: .7, tc: .0005, m: 1.05 }).moodid(RAUD, { g: .6, tc: .0002, kT: .55, m: 1.15 }).keel({ f: 73, T: .14, hele: .3, koht: .35, peh: 2600, g: 1 }); myts(r, 0, 230, 58, .15, 1.2); r.myra({ t: .008, d: .14, f: [[0, 5200], [.14, 2400]], q: 2, g: .4, e: [[0, .4], [.02, 1], [.14, 0]] }).kyllasta(1.7).moodid(RAUD, { t: .085, g: .12, tc: .0002, kT: .3, m: 1.9 }); }, { v: 2 });
ef('lae_amb', .4, -31, r => { for (let i = 0; i < 4; i++) r.moodid([[1650, 1, .03], [2900, .6, .025], [640, .7, .04]], { t: .02 + i * .085, g: .5, tc: .0003 }); r.kriuks({ d: .36, f: [[0, 40], [.36, 70]], L: [[480, 1, 8], [980, .6, 8]], g: .22 }); });
ef('kukk', .24, -28, r => { r.moodid(RAUD, { g: .5, tc: .0002, kT: .22, m: 1.3 }).moodid(RAUD, { t: .07, g: .8, tc: .0002, kT: .3, m: 1.7 }).myra({ t: .07, l: 'hp', f: 3500, k: .02, d: .05, g: .2 }); }, { vaheldus: .03 });
const pauk = (r, k) => { r.myra({ l: 'lp', f: [[0, 12500], [.05, 5200], [.3, 900], [.9, 300]], k: .5 * k, g: 1.2 }).myra({ l: 'k', k: .02, d: .05, g: .9 }); myts(r, 0, 210, 41, .42 * k, 1.5); r.kyllasta(3.2).kaja([[.23, .12, 900], [.41, .09, 700]]).haju(.5, .5, 1500).myra({ t: .06, l: 'lp', f: [[0, 1100], [1.5, 260]], g: .13, e: [[0, 0], [.16, 1], [.34, .5], [.5, .75], [.8, .32], [1.05, .4], [1.55, 0]] }); };
ef('lask_pyss', 1.7, -13, r => pauk(r, 1), { kaja: 2, v: 2, vaheldus: .03 });
ef('lae_pyss', .7, -32, r => { r.terad({ d: .2, n: 30, f: [2500, 6000], k: [.003, .01], myra: 1, g: .35 }); r.moodid(PUU, { t: .3, g: .4, m: 1.8, tc: .0006 }).myra({ t: .31, d: .16, f: 1700, f2: 2600, q: 2, g: .3 }).moodid(RAUD, { t: .52, g: .5, kT: .2, m: 1.4, tc: .0002 }); });
ef('lask_sau', .6, -23, r => { vihin(r, 0, .42, [420, 1500, 560], 2.6, .9); r.haal({ d: .46, f: [[0, 262], [.12, 392], [.46, 330]], v: [[0, 'u'], [.2, 'a'], [.46, 'o']], ohk: .5, haalt: .5, koor: 1.2, g: .7, e: [[0, 0], [.05, 1], [.46, 0]] }).siin({ d: .4, f: [[0, 520], [.4, 940]], vib: [13, .5], g: .13, e: [[0, 0], [.06, 1], [.4, 0]] }); }, { v: 2, kaja: 2 });

/* ---------- Tabamus: relva puude ---------- */
RYHM = 'tabamus';
ef('tab_koot', .36, -19, r => { myts(r, 0, 210, 62, .17, 1.1); r.myra({ f: 430, f2: 250, q: .9, k: .08, g: .85 }).myra({ f: 1900, q: .8, k: .025, g: .4 }).moodid(PUU, { g: .3, tc: .0011 }); ketid(r, .02, .14, 9, .22); r.kyllasta(1.8); }, { v: 3 });
/* Vikat rebib (pikk sahin alla, kiud katkevad üksteise järel), mõõk jääb helisema, nuga torkab ja imeb välja, sirp tõmbab konksuga ülespoole ja naksatab */
ef('tab_vikat', .5, -20, r => { r.myra({ d: .34, f: [[0, 5600], [.1, 2900], [.34, 900]], q: 1.3, g: .95, e: [[0, 0], [.012, 1], [.16, .7], [.34, 0]], am: [52, .55] }).terad({ t: .02, d: .28, n: 20, f: [1500, 4200], k: [.004, .012], g: .5 }); myts(r, .07, 165, 70, .13, .8); }, { v: 3 });
ef('tab_kirves', .32, -19, r => { r.moodid(PUU, { g: .85, tc: .0006, m: 1.1 }).myra({ l: 'hp', f: 2300, k: .012, d: .03, g: .7 }).myra({ f: 620, f2: 360, q: 1, k: .08, g: .7 }); myts(r, 0, 240, 72, .12, .9); r.terad({ t: .012, d: .12, n: 9, j: 'exp', f: [1300, 4300], k: [.005, .014], g: .5 }).kyllasta(1.7); }, { v: 3 });
ef('tab_mook', .62, -20, r => { r.myra({ l: 'hp', f: 3600, k: .014, d: .04, g: .7 }).myra({ t: .006, f: 800, f2: 460, q: 1.2, k: .05, g: .5 }).moodid([[1720, .8, .5, 2.2], [2960, .9, .42, 3], [4420, .6, .3, 4], [6180, .3, .2]], { g: .62, tc: .0002 }); myts(r, 0, 200, 96, .06, .6); }, { v: 3 });
ef('tab_nuga', .24, -22, r => { r.myra({ l: 'hp', f: 2800, k: .007, d: .02, g: .8 }); myts(r, 0, 290, 150, .04, .9); r.myra({ t: .075, d: .09, f: [[0, 620], [.09, 1900]], q: 2.4, g: .75, e: [[0, 0], [.06, 1], [.09, 0]] }); }, { v: 3 });
ef('tab_sirp', .34, -21, r => { r.myra({ d: .13, f: [[0, 900], [.13, 5200]], q: 2.2, g: .9, e: [[0, 0], [.09, 1], [.13, 0]] }).moodid(LUU, { t: .115, g: .6, m: 1.25, tc: .0002 }).moodid([[3520, .5, .2, 4], [5290, .3, .15]], { t: .115, g: .3 }); myts(r, .11, 230, 120, .05, .7); }, { v: 3 });
ef('tab_kasi', .16, -23, r => { r.myra({ f: 1350, f2: 760, q: .8, k: .018, g: 1 }); myts(r, 0, 165, 104, .055, .8); }, { v: 2 });
/* Nool jääb värisema; ambi polt lööb raudplaadi luusse; püssikuul rebib ja killud lendavad kaua */
ef('tab_nool', .34, -20, r => { const k = r.rnd.v(.9, 1.12); r.myra({ l: 'hp', f: 2400, k: .01, d: .03, g: .6 }).moodid(PUU, { g: .9, tc: .0005, m: 1.5 }); myts(r, 0, 260, 120, .06, .8); for (let i = 0; i < 6; i++) r.moodid([[392 * k, .8, .03], [588 * k, .6, .026], [1010 * k, .35, .02]], { t: .028 + i * .031 + i * i * .0007, g: .3 * Math.pow(.68, i), tc: .0006 }); }, { v: 3 });
ef('tab_polt', .4, -19, r => { r.myra({ l: 'k', k: .006, d: .02, g: .6 }).moodid(RAUD, { g: .8, m: 1.12, kT: .6, tc: .0002 }).moodid(PUU, { g: .7, m: .8, tc: .0006 }); myts(r, 0, 230, 72, .12, 1.2); r.myra({ t: .004, f: 620, f2: 340, q: .9, k: .06, g: .7 }).kyllasta(1.5); }, { v: 2 });
ef('tab_kuul', .52, -18, r => { r.myra({ l: 'k', k: .006, d: .02, g: 1.2 }).myra({ l: 'hp', f: 1500, k: .045, d: .12, g: .8 }).myra({ f: 700, f2: 220, q: .7, k: .12, g: .9 }); myts(r, 0, 250, 44, .26, 1.5); r.terad({ t: .05, d: .4, n: 22, j: 'exp', f: [1400, 5600], k: [.006, .02], g: .5 }).kyllasta(2.2); }, { v: 2 });
ef('tab_hing', .5, -22, r => { r.myra({ f: [[0, 2600], [.35, 700]], q: 2.6, k: .3, a: .006, g: .7 }).siin({ f: [[0, 740], [.4, 392]], k: .36, a: .004, g: .3, vib: [9, .4] }).siin({ f: [[0, 784], [.4, 415]], k: .36, a: .004, g: .22 }); myts(r, 0, 170, 90, .1, .5); }, { v: 2, kaja: 2 });
/* ---------- Tabamus: millest vastane tehtud on ---------- */
ef('m_liha', .24, -22, r => { r.myra({ f: 720, f2: 370, q: 1.2, k: .1, g: .9 }).terad({ d: .1, n: 12, j: 'exp', f: [420, 1500], k: [.008, .02], g: .5, tous: .5 }); myts(r, 0, 150, 78, .08, .5); }, { v: 4 });
ef('m_luu', .26, -22, r => { r.moodid(LUU, { g: 1, tc: .0003, m: r.rnd.v(.86, 1.18) }).terad({ t: .008, d: .12, n: 9, j: 'exp', f: [1100, 4300], k: [.006, .016], g: .8 }).myra({ f: 1500, q: .7, k: .03, g: .3 }); }, { v: 4 });
ef('m_puu', .3, -22, r => { r.moodid(PUU, { g: 1, tc: .0009, m: r.rnd.v(.84, 1.2) }).myra({ f: 2400, q: .7, k: .022, g: .4 }).terad({ t: .01, d: .14, n: 12, j: 'exp', f: [1700, 5200], k: [.004, .012], g: .5 }); }, { v: 3 });
ef('m_raud', .5, -21, r => { r.moodid(RAUD, { g: 1, tc: .00018, m: r.rnd.v(.8, 1.16) }).myra({ l: 'hp', f: 4200, k: .01, d: .03, g: .4 }).moodid([[212, .5, .1], [340, .4, .09]], { g: .5 }); }, { v: 4 });
ef('m_kivi', .34, -21, r => { myts(r, 0, 200, 92, .08, .6); r.myra({ f: 1500, q: .6, k: .045, g: .9 }).moodid([[640, .6, .04], [1120, .5, .03], [2050, .4, .022]], { tc: .0004 }).terad({ t: .02, d: .26, n: 20, j: 'exp', f: [900, 4200], k: [.005, .014], g: .5 }); }, { v: 3 });
ef('m_vaim', .42, -23, r => { r.haal({ d: .36, f: [[0, 330], [.36, 208]], v: [[0, 'e'], [.36, 'u']], ohk: 1.1, haalt: .22, koor: 1.25, g: 1, e: [[0, 0], [.02, 1], [.36, 0]] }).myra({ f: 1500, f2: 620, q: 3, k: .22, a: .008, g: .4 }); }, { v: 3, kaja: 2 });
ef('m_klaas', .6, -21, r => { r.myra({ l: 'hp', f: 3000, k: .025, d: .06, g: .5 }).terad({ d: .34, n: 24, j: 'exp', f: [2300, 9200], k: [.04, .26], m: [1, 1.57], g: .6 }).moodid([[2637, .5, .3], [4186, .4, .24], [6644, .25, .16]], { g: .5 }); }, { v: 3 });
ef('m_muda', .4, -21, r => { r.myra({ l: 'lp', f: [[0, 1700], [.2, 420]], k: .15, g: 1 }).terad({ t: .02, d: .26, n: 14, f: [240, 900], k: [.02, .05], tous: 1.4, g: .5 }); myts(r, 0, 150, 60, .14, .7); }, { v: 3 });
ef('m_savi', .5, -21, r => { r.myra({ f: 2600, q: .7, k: .03, g: .6 }).terad({ d: .32, n: 22, j: 'exp', f: [900, 4800], k: [.01, .05], m: [1, 1.72], g: .7 }).moodid([[540, .7, .06], [1190, .6, .05]], { tc: .0003 }); }, { v: 2 });
/* ---------- Tabamus: kahju liik ---------- */
ef('k_tuli', .5, -22, r => { r.myra({ l: 'lp', f: [[0, 900], [.08, 2600], [.45, 500]], g: .9, e: [[0, 0], [.03, 1], [.45, 0]], am: [23, .4] }).terad({ d: .4, n: 26, j: 'exp', f: [1500, 6000], k: [.003, .01], g: .6 }).myra({ f: 260, q: .8, k: .2, g: .5 }); }, { v: 3 });
ef('k_kylm', .55, -23, r => { r.terad({ d: .3, n: 30, j: 'exp', f: [2600, 9800], k: [.02, .12], g: .6 }).myra({ l: 'hp', f: 5200, k: .16, a: .004, g: .28 }).moodid([[1975, .4, .3], [3136, .4, .26], [4699, .3, .2]], { g: .45, a: .004 }); myts(r, 0, 300, 150, .04, .3); }, { v: 3 });
ef('k_pikne', .4, -21, r => { r.myra({ l: 'hp', f: 1500, d: .26, g: .9, e: [[0, 1], [.03, .7], [.26, 0]], am: [97, .96] }).terad({ d: .24, n: 34, j: 'exp', f: [1800, 9000], k: [.002, .007], g: 1, myra: 1 }).saag({ liik: 'nelinurk', d: .16, f: [[0, 190], [.16, 96]], lp: 3600, g: .25, k: .13 }); }, { v: 3 });
ef('k_myrk', .55, -24, r => { r.terad({ d: .4, n: 22, f: [380, 1500], k: [.02, .05], tous: 1.8, g: .7 }).myra({ l: 'hp', f: 3800, d: .42, g: .3, e: [[0, .2], [.06, 1], [.42, 0]], am: [31, .5] }); }, { v: 3 });
ef('k_hing', .7, -24, r => { r.haal({ d: .6, f: [[0, 440], [.6, 262]], v: [[0, 'i'], [.3, 'e'], [.6, 'u']], ohk: .9, haalt: .35, koor: 1.3, g: 1, e: [[0, 0], [.05, 1], [.6, 0]] }).siin({ f: [[0, 988], [.6, 587]], k: .5, a: .02, vib: [7, .5], g: .12 }); }, { v: 3, kaja: 2 });
/* ---------- Täppislöök, tõrje, mööda, mina ---------- */
ef('krit', 1, -17, r => { myts(r, 0, 340, 46, .36, 1.3); r.myra({ l: 'hp', f: 2100, k: .016, d: .04, g: .9 }).moodid(LUU, { g: .5, tc: .0002, m: 1.2 }).myra({ f: 420, f2: 180, q: .8, k: .15, g: .6 }).kyllasta(1.7).moodid([[2794, .8, .9, 3], [4186, .5, .7, 4], [5587, .35, .5], [7030, .2, .34]], { t: .012, g: .34, tc: .0001 }); }, { v: 2 });
ef('torje', .75, -18, r => { r.moodid(RAUD, { g: .9, tc: .0002, m: .86, kT: 1.5 }).moodid(PUU, { g: .7, tc: .0009, m: .8 }).myra({ l: 'hp', f: 3600, k: .012, d: .03, g: .5 }); myts(r, 0, 180, 86, .1, .8); r.terad({ t: .01, d: .16, n: 10, j: 'exp', f: [3500, 8500], k: [.004, .012], g: .4 }); }, { v: 3 });
ef('torje_vaenlane', .6, -21, r => { r.moodid(RAUD, { g: 1, tc: .00015, m: 1.22 }).myra({ l: 'hp', f: 4500, k: .01, d: .03, g: .4 }).terad({ t: .01, d: .2, n: 12, j: 'exp', f: [4000, 9000], k: [.004, .012], g: .4 }); }, { v: 3 });
ef('mooda', .3, -30, r => { vihin(r, 0, .24, [500, 1500, 600], 1.7, .9); }, { v: 3 });
ef('mooda_tapne', .75, -23, r => { r.myra({ d: .34, f: [[0, 700], [.3, 4200]], q: 2.4, g: .7, e: [[0, 0], [.26, 1], [.34, 0]] }).moodid([[1568, .6, .6, 2], [2349, .5, .5, 2], [3136, .25, .4]], { t: .27, g: .5, tc: .0004, a: .004 }); });
/* Sina said pihta: tuhm mats ja välja löödud hingetõmme, mitte terav raks, et see enda löökidest eristuks. Raske löök jätab kõrva helisema */
ef('mina_tabas', .5, -18, r => { myts(r, 0, 150, 64, .16, 1.2); r.myra({ l: 'lp', f: 620, k: .07, d: .2, g: .8 }).haal({ t: .025, d: .28, f: 140, v: [[0, 'o'], [.28, 'u']], haalt: .06, ohk: 1.5, g: .9, e: [[0, 0], [.025, 1], [.12, .45], [.28, 0]] }).kyllasta(1.6); }, { v: 3 });
ef('mina_raske', 1.3, -15, r => { myts(r, 0, 170, 40, .42, 1.6); r.myra({ l: 'lp', f: [[0, 1200], [.3, 240]], k: .22, g: 1 }).moodid(LUU, { g: .4, tc: .0003, m: .62 }).haal({ t: .04, d: .4, f: 130, v: [[0, 'a'], [.4, 'u']], haalt: .08, ohk: 1.6, g: .8, e: [[0, 0], [.03, 1], [.2, .5], [.4, 0]] }).kyllasta(2.1).moodid([[2870, 1, 1.1], [2894, .6, .9]], { t: .04, g: .055, a: .12 }); }, { v: 2 });
const oie = (r, f, koor, kare, v) => r.haal({ d: .3, f: [[0, f * 1.15], [.05, f * 1.3], [.3, f * .78]], v: [[0, v], [.3, 'O']], koor, kare, ohk: .35, g: 1, e: [[0, 0], [.02, 1], [.12, .7], [.3, 0]] });
ef('oie_sulane', .34, -23, r => oie(r, r.rnd.v(118, 138), .95, .35, 'a'), { v: 4 }); ef('oie_kytt', .3, -24, r => oie(r, r.rnd.v(228, 262), 1.16, .2, 'A'), { v: 4 }); ef('oie_noid', .34, -24, r => oie(r, r.rnd.v(146, 170), 1.02, .55, 'e'), { v: 4 });
ef('murdus', 1.1, -15, r => { myts(r, 0, 260, 38, .5, 1.4); r.moodid(PUU, { g: .8, tc: .0005, m: .7, kT: 1.6 }).terad({ t: .01, d: .3, n: 26, j: 'exp', f: [700, 4200], k: [.008, .03], g: .8 }).moodid(RAUD, { g: .35, m: .5, kT: 2, tc: .0004 }).myra({ f: 900, f2: 200, q: .7, k: .3, g: .8 }).kyllasta(2); }, { kaja: 2 });

/* ==================== OSKUSED ====================
   Harude käekiri: Rehepeks puit ja kett · Kivimüür kivi ja raud · Raev hääl ja veri · Vibu nöör ja õhk · Püünised raud ja vedru · Jälg vile ja vaikus · Tuli ja pikne leek ja sädemed · Vesi ja udu jää ja vesi · Hinged hingeõhk ja koor */
RYHM = 'oskus';
ef('o_koodilook', .5, -20, r => { vihin(r, 0, .26, [260, 1100, 380], 1.2, .9); vihin(r, .01, .24, [900, 2600, 1000], 1.6, .4); ketid(r, .03, .18, 12, .3); r.moodid(PUU, { t: .1, g: .4, tc: .001 }); myts(r, .1, 190, 76, .14, .8); }, { v: 2 });
ef('o_rehering', .44, -23, r => { vihin(r, 0, .4, [190, 760, 240], 1.1, 1); vihin(r, .02, .36, [700, 1900, 760], 1.5, .45); ketid(r, .02, .34, 13, .22); }, { v: 3 });
ef('o_viljapeks', .7, -17, r => { ketid(r, 0, .1, 6, .25); myts(r, .02, 220, 50, .32, 1.2); r.moodid(PUU, { t: .02, g: .6, tc: .001, m: .9 }).myra({ t: .02, f: 400, f2: 170, q: .7, k: .16, g: .8 }).terad({ t: .04, d: .4, n: 26, j: 'exp', f: [1800, 5200], k: [.003, .01], myra: 1, g: .3 }); ketid(r, .05, .2, 9, .25); r.kyllasta(1.7); }, { v: 3 });
/* Tuulamine: koodid tiirlevad, iga tiir lööb õhku ja viskab aganad lendu */
ef('o_tuulamine', 1.15, -19, r => { for (let i = 0; i < 4; i++) { const t = i * .2, g = [.7, 1, .85, .55][i]; vihin(r, t, .32, [240, 1100 - i * 90, 280], 1.3, g); vihin(r, t + .03, .26, [900, 2700 - i * 200, 1000], 2.4, g * .45); } ketid(r, .04, .8, 22, .2); r.terad({ t: .16, d: .9, n: 70, f: [2600, 7000], k: [.003, .012], myra: 1, g: .24 }); });
ef('o_kilbilook', .7, -17, r => { myts(r, .02, 230, 60, .22, 1.2); r.moodid(PUU, { t: .02, g: .9, tc: .001, m: .74, kT: 1.3 }).moodid(RAUD, { t: .02, g: .6, tc: .0002, m: .62, kT: 1.5 }).myra({ t: .02, f: 700, q: .7, k: .06, g: .8 }); vihin(r, 0, .07, [400, 1200, 700], 1.2, .3); r.kyllasta(1.6); });
ef('o_okastara', .9, -20, r => { r.kriuks({ d: .6, f: [[0, 24], [.6, 88]], L: [[330, 1, 8], [690, .8, 9], [1280, .6, 9], [2350, .3, 8]], g: .9, e: [[0, 0], [.1, 1], [.5, .8], [.6, 0]] }); for (let i = 0; i < 7; i++) r.moodid(PUU, { t: .08 + i * .07, g: .4, m: 1.4 + i * .12, tc: .0005 }); myts(r, .02, 150, 62, .3, .7); });
ef('o_kivinahk', 1, -19, r => { r.myra({ f: [[0, 160], [.6, 340]], q: .8, g: .9, e: [[0, 0], [.2, 1], [.6, 0]], am: [27, .7] }).terad({ d: .6, n: 46, f: [500, 2200], k: [.006, .02], g: .45 }); myts(r, .5, 170, 52, .34, 1.2); r.moodid([[318, .8, .16], [612, .6, .12], [1040, .4, .08]], { t: .5, tc: .0008 }); r.kyllasta(1.4); });
ef('o_karjatus', 1.2, -15, r => { for (const [k, g] of [[1, 1], [1.013, .7], [.5, .5]]) r.haal({ d: 1, f: [[0, 150 * k], [.12, 262 * k], [.5, 236 * k], [1, 128 * k]], v: [[0, 'o'], [.12, 'a'], [.7, 'a'], [1, 'o']], koor: .96, kare: .5, ohk: .35, g, toon: 3600, e: [[0, 0], [.05, 1], [.55, .85], [1, 0]] }); myts(r, .02, 120, 48, .4, .7); r.kyllasta(1.6); }, { kaja: 2 });
ef('o_soost', .62, -18, r => { vihin(r, 0, .42, [180, 900, 260], 1, 1); r.myra({ d: .4, f: [[0, 600], [.3, 2100]], q: 1.8, g: .5, e: [[0, 0], [.26, 1], [.4, 0]] }); for (let i = 0; i < 4; i++) myts(r, .02 + i * .085, 150, 66, .08, .7); r.haal({ d: .36, f: [[0, 130], [.3, 190]], v: 'a', kare: .7, ohk: .5, g: .5, e: [[0, 0], [.1, 1], [.36, 0]] }); });
ef('o_verevihm', .8, -18, r => { vihin(r, 0, .34, [900, 4200, 1300], 3, .8); vihin(r, .02, .32, [260, 900, 330], 1.2, .7); r.myra({ t: .14, f: [[0, 5000], [.16, 1200]], q: 1.4, k: .16, g: .7 }).terad({ t: .16, d: .5, n: 38, j: 'exp', f: [420, 1900], k: [.008, .024], tous: .7, g: .5 }); myts(r, .15, 170, 70, .12, .7); }, { v: 2 });
ef('o_harjahype', 1.1, -14, r => { r.haal({ d: .3, f: [[0, 120], [.12, 200], [.3, 150]], v: 'o', kare: .6, ohk: .5, g: .5, e: [[0, 0], [.06, 1], [.3, 0]] }); vihin(r, .02, .36, [200, 900, 160], 1, .6); }, {});
ef('maandus', 1, -14, r => { myts(r, 0, 210, 36, .5, 1.7); r.myra({ f: 360, f2: 130, q: .7, k: .26, g: 1 }).myra({ l: 'hp', f: 1900, k: .024, d: .06, g: .5 }).terad({ t: .03, d: .6, n: 34, j: 'exp', f: [500, 2700], k: [.007, .02], g: .5 }).moodid([[240, .6, .2], [410, .5, .14]], { tc: .001 }).kyllasta(2.4); }, { v: 2, kaja: 2 });
ef('o_viha', 1.1, -18, r => { for (const [k, g] of [[1, 1], [1.5, .3]]) r.haal({ d: .95, f: [[0, 84 * k], [.4, 128 * k], [.95, 92 * k]], v: [[0, 'o'], [.35, 'A'], [.95, 'O']], koor: .92, kare: .85, ohk: .5, g, toon: 3200, e: [[0, 0], [.22, 1], [.6, .8], [.95, 0]] }); myts(r, .06, 100, 50, .2, .8); myts(r, .36, 110, 52, .24, .9); r.kyllasta(1.7); });
ef('o_kaksiknool', .5, -19, r => { for (const [t, m] of [[0, 1], [.05, 1.12]]) { r.keel({ t, f: 152 * m, T: .26, hele: .25, koht: .3, peh: 3400, g: 1 }); myts(r, t, 320, 125, .05, .5); r.myra({ t: t + .008, d: .3, f: [[0, 3900 * m], [.3, 1200]], q: 2.4, g: .5, e: [[0, .2], [.03, 1], [.3, 0]], am: [48, .5] }); } }, { v: 2 });
ef('o_labinool', .95, -16, r => { r.keel({ f: 118, T: .4, hele: .3, koht: .3, peh: 4200, g: 1.2 }); myts(r, 0, 380, 72, .16, 1.2); r.myra({ d: .8, f: [[0, 6500], [.2, 2600], [.8, 700]], q: 1.6, g: .9, e: [[0, .4], [.03, 1], [.25, .5], [.8, 0]] }).myra({ l: 'hp', f: 2600, k: .02, d: .05, g: .7 }).siin({ d: .5, f: [[0, 1900], [.5, 620]], g: .13, k: .4 }).kyllasta(1.4); }, { kaja: 2 });
ef('o_tulinool', .7, -18, r => { r.keel({ f: 150, T: .28, hele: .25, koht: .3, peh: 3400, g: .9 }); myts(r, 0, 320, 120, .06, .5); r.myra({ d: .6, l: 'lp', f: [[0, 1200], [.12, 3200], [.6, 700]], g: .8, e: [[0, .1], [.09, 1], [.6, 0]], am: [27, .5] }).terad({ t: .03, d: .5, n: 24, f: [1600, 6000], k: [.003, .01], g: .5 }); });
ef('o_noolevihm', 1.5, -18, r => { r.keel({ f: 134, T: .3, hele: .25, koht: .3, peh: 3400, g: .8 }); for (let i = 0; i < 9; i++) { const t = .34 + i * .11 + r.rnd() * .06; r.myra({ t: t - .1 < 0 ? 0 : t - .1, d: .13, f: [[0, 4200], [.13, 1900]], q: 3, g: .4, e: [[0, 0], [.1, 1], [.13, 0]] }); myts(r, t, 260, 100, .06, .5); r.moodid(PUU, { t, g: .3, m: 1.5 + r.rnd() * .5, tc: .0007 }); } });
ef('o_hundirauad', .7, -20, r => { r.kriuks({ d: .24, f: [[0, 60], [.24, 130]], L: [[1250, 1, 14], [2380, .8, 14], [3700, .5, 12]], g: .5 }).moodid(RAUD, { t: .26, g: 1, tc: .0002, m: .78 }).moodid(RAUD, { t: .3, g: .5, tc: .0002, m: 1.05, kT: .6 }); myts(r, .26, 200, 90, .08, .7); });
ef('raud_kinni', .7, -16, r => { r.moodid(RAUD, { g: 1, tc: .00012, m: .7, kT: 1.3 }).moodid(RAUD, { t: .018, g: .7, tc: .00012, m: .94 }).myra({ l: 'hp', f: 3400, k: .014, d: .03, g: .7 }); myts(r, 0, 220, 80, .1, .9); r.moodid(LUU, { t: .01, g: .5, tc: .0003 }); }, { v: 2 });
ef('o_torvapada', .9, -20, r => { vihin(r, 0, .28, [260, 700, 300], 1.2, .5); r.terad({ t: .26, d: .2, n: 12, j: 'exp', f: [800, 3600], k: [.01, .04], m: [1, 1.7], g: .7 }).myra({ t: .26, l: 'lp', f: [[0, 1500], [.4, 300]], k: .3, g: .9 }).terad({ t: .34, d: .5, n: 16, f: [140, 460], k: [.04, .09], tous: 1.2, g: .6 }); });
ef('o_pyssirohi', .9, -22, r => { r.moodid(PUU, { t: .1, g: 1, m: .72, tc: .0012 }); myts(r, .1, 150, 70, .12, .7); r.myra({ t: .18, l: 'hp', f: 3300, d: .7, g: .5, e: [[0, 0], [.05, 1], [.6, .8], [.7, 0]], am: [38, .6] }).terad({ t: .2, d: .64, n: 34, f: [2600, 8000], k: [.002, .006], g: .5 }); });
ef('o_vorguheide', .8, -21, r => { vihin(r, 0, .5, [420, 1500, 520], 1.3, .9); vihin(r, .1, .4, [1300, 3400, 1500], 2, .4); r.terad({ t: .42, d: .2, n: 16, j: 'exp', f: [320, 1200], k: [.012, .03], g: .6 }).terad({ t: .1, d: .4, n: 40, f: [1700, 5200], k: [.003, .01], myra: 1, g: .22 }); });
ef('o_jaljemark', .7, -21, r => { r.siin({ d: .3, f: [[0, 1180], [.12, 1760], [.3, 1660]], h: [1, .12, .05], g: .5, e: [[0, 0], [.03, 1], [.2, .8], [.3, 0]] }).myra({ d: .3, f: 1750, q: 5, g: .12, e: [[0, 0], [.04, 1], [.3, 0]] }).moodid([[2093, .6, .5, 2], [3136, .4, .4]], { t: .3, g: .4, tc: .0004 }); myts(r, .3, 130, 70, .14, .5); });
ef('o_jahikoer', .9, -19, r => { r.siin({ d: .34, f: [[0, 1500], [.16, 2350], [.34, 1900]], h: [1, .15], g: .4, e: [[0, 0], [.04, 1], [.24, .8], [.34, 0]] }); for (const [t, f] of [[.44, 340], [.64, 380]]) r.haal({ t, d: .17, f: [[0, f * .8], [.03, f * 1.25], [.17, f * .6]], v: [[0, 'a'], [.17, 'o']], koor: 1.1, kare: .55, ohk: .5, toon: 4200, g: 1.2, e: [[0, 0], [.012, 1], [.08, .8], [.17, 0]] }); });
ef('o_tagasihype', .5, -21, r => { vihin(r, 0, .32, [300, 1300, 380], 1.3, .9); r.keel({ t: .16, f: 156, T: .24, hele: .25, koht: .3, peh: 3400, g: .8 }); myts(r, 0, 170, 80, .08, .6); r.myra({ t: .17, d: .24, f: [[0, 3800], [.24, 1300]], q: 2.4, g: .4, e: [[0, .2], [.03, 1], [.24, 0]] }); });
ef('o_varjumine', 1.1, -25, r => { r.myra({ f: [[0, 3200], [.9, 260]], q: 1.4, g: .8, e: [[0, 0], [.12, 1], [.9, 0]] }).haal({ d: .9, f: 180, v: [[0, 'e'], [.6, 'u']], haalt: 0, ohk: 1, koor: 1.1, g: .5, e: [[0, 0], [.2, 1], [.9, 0]] }).siin({ f: [[0, 294], [.9, 147]], k: .9, a: .1, g: .14 }); }, { kaja: 2 });
ef('o_tulekera', .75, -19, r => { r.myra({ l: 'lp', f: [[0, 500], [.14, 3200], [.7, 600]], g: 1, e: [[0, 0], [.09, 1], [.3, .55], [.7, 0]], am: [21, .45] }).myra({ f: [[0, 180], [.2, 420], [.7, 200]], q: .9, g: .7, e: [[0, 0], [.1, 1], [.7, 0]] }).terad({ t: .05, d: .5, n: 22, f: [1500, 5500], k: [.003, .011], g: .45 }); myts(r, .01, 170, 82, .14, .5); }, { v: 2 });
ef('plahv_tuli', 1.1, -16, r => { r.myra({ l: 'lp', f: [[0, 6500], [.08, 2400], [.9, 260]], k: .7, g: 1.2 }); myts(r, 0, 180, 42, .42, 1.4); r.terad({ t: .04, d: .8, n: 44, j: 'exp', f: [1300, 6000], k: [.003, .013], g: .5 }).myra({ t: .05, f: 420, f2: 160, q: .8, k: .5, g: .7, am: [17, .4] }).kyllasta(2.2); }, { v: 3, kaja: 2 });
ef('plahv_suur', 1.7, -13, r => { r.myra({ l: 'k', k: .02, d: .05, g: .8 }).myra({ l: 'lp', f: [[0, 9000], [.07, 3000], [1.2, 200]], k: 1, g: 1.4 }); myts(r, 0, 170, 33, .7, 1.8); r.terad({ t: .1, d: 1.2, n: 50, j: 'exp', f: [400, 3200], k: [.006, .03], g: .5 }).kyllasta(3).kaja([[.21, .25, 900], [.4, .16, 600], [.7, .09, 450]]); }, { v: 2, kaja: 2 });
ef('o_piksenool', .6, -17, r => { r.myra({ l: 'hp', f: 1100, d: .34, g: 1, e: [[0, 1], [.02, 1], [.08, .5], [.34, 0]], am: [118, .97] }).terad({ d: .4, n: 50, j: 'exp', f: [1700, 9000], k: [.002, .008], myra: 1, g: 1 }).saag({ liik: 'nelinurk', d: .2, f: [[0, 240], [.2, 88]], lp: 4200, g: .3, k: .18 }); myts(r, 0, 260, 70, .1, .6); r.kaja([[.09, .3, 2000], [.2, .2, 1200]]); }, { v: 2, kaja: 2 });
/* Välk ragiseb ebaühtlaselt ja müristab tagantjärele; tuli mühatab */
ef('valk', 1.1, -18, r => { r.myra({ l: 'k', k: .004, d: .02, g: 1.3 }); for (let i = 0, t = 0; i < 9; i++, t += r.rnd.v(.012, .05)) r.myra({ t, l: 'hp', f: r.rnd.v(1100, 3400), k: r.rnd.v(.006, .022), d: .05, g: r.rnd.v(.4, 1.1) }); r.saag({ d: .3, f: [[0, 118], [.3, 96]], lp: 5200, q: 1.4, liik: 'tukse', varin: .25, g: .5, e: [[0, 1], [.12, .5], [.3, 0]] }).myra({ t: .16, d: .9, l: 'lp', f: [[0, 700], [.9, 210]], g: .55, e: [[0, 0], [.09, 1], [.3, .5], [.44, .8], [.9, 0]], am: [9, .5] }); r.kyllasta(1.5); }, { v: 3, kaja: 2 });
ef('o_tulering', 1.2, -17, r => { myts(r, 0, 170, 52, .4, 1.2); r.myra({ l: 'lp', f: [[0, 300], [.12, 5200], [.5, 1500], [1.1, 380]], g: 1.1, e: [[0, 0], [.09, 1], [.4, .6], [1.1, 0]], am: [15, .55] }).terad({ t: .08, d: 1, n: 90, f: [900, 5200], k: [.003, .014], g: .75 }).kyllasta(1.6); });
ef('o_kouehaal', 1.8, -16, r => { r.myra({ l: 'hp', f: 1200, d: .16, g: .9, e: [[0, 1], [.04, .5], [.16, 0]], am: [77, .95] }).myra({ t: .06, l: 'lp', f: [[0, 1500], [.4, 500], [1.6, 160]], g: 1.3, e: [[0, 0], [.08, 1], [.3, .5], [.5, .8], [.8, .4], [1.1, .5], [1.7, 0]] }); myts(r, .05, 110, 38, .7, 1.1); r.kyllasta(2.2); }, { kaja: 2 });
ef('o_jaanool', .6, -20, r => { r.myra({ d: .4, f: [[0, 5200], [.4, 2000]], q: 2.6, g: .8, e: [[0, .1], [.04, 1], [.4, 0]] }).moodid([[1865, .6, .4, 5], [2794, .6, .36, 6], [4435, .4, .28], [5920, .3, .2]], { g: .4, a: .008 }).terad({ d: .3, n: 18, j: 'exp', f: [3200, 9500], k: [.01, .06], g: .5 }); myts(r, 0, 280, 140, .05, .4); }, { v: 2 });
ef('jaa_puruneb', .9, -18, r => { r.myra({ l: 'hp', f: 2800, k: .04, d: .1, g: .7 }).terad({ d: .5, n: 54, j: 'exp', f: [1800, 9800], k: [.015, .16], g: .8 }).moodid([[1244, .5, .3], [1975, .5, .3], [3322, .4, .24], [5274, .3, .18]], { g: .6 }); myts(r, 0, 240, 84, .12, .8); }, { v: 3 });
ef('o_halla', 1.2, -19, r => { r.myra({ f: [[0, 900], [.3, 3800], [1.1, 1700]], q: 1.3, g: .8, e: [[0, 0], [.2, 1], [.6, .6], [1.1, 0]] }).myra({ l: 'hp', f: 6000, d: 1.1, g: .3, e: [[0, 0], [.3, 1], [1.1, 0]] }).terad({ t: .15, d: .8, n: 60, f: [2600, 9800], k: [.01, .07], g: .45 }).moodid([[1480, .4, .7, 4], [2217, .4, .6, 5], [3322, .3, .5]], { t: .2, g: .3, a: .06 }); });
ef('o_udukate', 1.6, -23, r => { r.myra({ l: 'lp', f: [[0, 400], [.5, 1300], [1.6, 350]], g: 1, e: [[0, 0], [.4, 1], [1, .7], [1.6, 0]] }).haal({ d: 1.5, f: 165, v: [[0, 'u'], [.8, 'o'], [1.5, 'u']], haalt: .1, ohk: .9, g: .5, e: [[0, 0], [.5, 1], [1.5, 0]] }).terad({ t: .2, d: 1.1, n: 10, f: [500, 1300], k: [.03, .07], tous: 1.3, g: .25 }); });
ef('o_veepeegel', 1.2, -21, r => { r.terad({ d: .4, n: 14, f: [600, 1700], k: [.03, .08], tous: 1.5, g: .5 }).moodid([[880, .8, 1, .8], [1319, .6, .9, 1.1], [2093, .4, .7, 1.6], [3520, .2, .4]], { t: .08, g: .5, a: .03 }).myra({ f: [[0, 700], [.5, 2300]], q: 2, g: .3, e: [[0, 0], [.3, 1], [.6, 0]], d: .6 }); });
ef('o_hingekutse', 1.4, -20, r => { for (const [k, g, koor] of [[1, 1, 1], [1.498, .6, 1.1], [.5, .6, .95]]) r.haal({ d: 1.3, f: [[0, 138 * k], [.7, 208 * k], [1.3, 185 * k]], v: [[0, 'u'], [.6, 'o'], [1.3, 'a']], koor, ohk: .5, haalt: .8, vib: [5, .2], toon: 1500, g, e: [[0, 0], [.5, 1], [.9, .8], [1.3, 0]] }); r.myra({ d: 1.2, f: [[0, 400], [.8, 1500]], q: 1.8, g: .3, e: [[0, 0], [.7, 1], [1.2, 0]] }); myts(r, .02, 110, 52, .3, .7); }, { kaja: 3 });
ef('o_eluimu', .8, -23, r => { r.siin({ f: [[0, 622], [.7, 233]], a: .06, k: .8, vib: [9, .6], h: [1, .3, .1], g: .4 }).myra({ f: [[0, 2300], [.7, 500]], q: 2.6, g: .6, e: [[0, 0], [.1, 1], [.7, 0]] }); }, { kaja: 2 });
ef('o_needmine', 1.5, -20, r => { for (const [k, g] of [[1, 1], [1.059, .7], [.5, .7]]) r.haal({ d: 1.35, f: [[0, 124 * k], [.4, 117 * k], [1.35, 82 * k]], v: [[0, 'Y'], [.5, 'o'], [1.35, 'u']], koor: .9, kare: .4, ohk: .5, toon: 1700, g, e: [[0, 0], [.18, 1], [.8, .7], [1.35, 0]] }); r.haal({ t: .1, d: .9, f: 200, v: [[0, 'i'], [.2, 'e'], [.4, 'u'], [.6, 'i'], [.9, 'a']], haalt: 0, ohk: 1.4, koor: 1.05, g: .35, e: [[0, 0], [.1, 1], [.3, .2], [.42, 1], [.6, .2], [.7, 1], [.9, 0]] }); }, { kaja: 3 });
ef('o_esivanemad', 1.8, -20, r => { for (const [k, g, koor] of [[1, 1, .95], [1.5, .8, 1.05], [2, .5, 1.15], [1.004, .7, 1], [3, .22, 1.2]]) r.haal({ d: 1.7, f: 110 * k, v: [[0, 'o'], [.8, 'a'], [1.7, 'o']], koor, ohk: .3, vib: [4.7 + k * .3, .14], toon: 1700, g, e: [[0, 0], [.4, 1], [1.1, .8], [1.7, 0]] }); vihin(r, .1, 1.3, [300, 1400, 400], 1.6, .5); }, { kaja: 3 });
/* ---------- Põige, joogid, tase, surm ---------- */
RYHM = 'mina';
ef('poige', .42, -25, r => { vihin(r, .01, .26, [350, 1500, 480], 1.3, .9); r.terad({ t: .02, d: .2, n: 34, f: [1500, 4200], k: [.003, .009], myra: 1, g: .25 }); myts(r, .24, 150, 78, .08, .6); r.myra({ t: .24, f: 900, q: .7, k: .05, d: .1, g: .3 }); }, { v: 3 });
ef('jook_elu', 1, -21, r => { r.moodid([[930, 1, .03], [1700, .6, .025]], { g: .5, tc: .0006 }); for (let i = 0; i < 3; i++) r.siin({ t: .1 + i * .13, d: .11, f: [[0, 230 + i * 26], [.06, 420 + i * 40], [.11, 250]], h: [1, .4, .2], g: .8, e: [[0, 0], [.02, 1], [.07, .8], [.11, 0]] }).terad({ t: .11 + i * .13, d: .07, n: 4, f: [500, 1100], k: [.015, .03], tous: 1.6, g: .4 }); r.keel({ t: .46, f: noot(57), T: 1, hele: .6, g: .4, seeme: 'k' }).keel({ t: .54, f: noot(61), T: 1, hele: .6, g: .4, seeme: 'k' }).keel({ t: .62, f: noot(64), T: 1, hele: .6, g: .42, seeme: 'k' }); });
ef('jook_vagi', 1.1, -21, r => { r.moodid([[1100, 1, .03], [2000, .6, .025]], { g: .5, tc: .0006 }); for (let i = 0; i < 3; i++) r.siin({ t: .1 + i * .13, d: .11, f: [[0, 260 + i * 26], [.06, 470 + i * 40], [.11, 280]], h: [1, .4, .2], g: .8, e: [[0, 0], [.02, 1], [.07, .8], [.11, 0]] }).terad({ t: .11 + i * .13, d: .07, n: 4, f: [500, 1100], k: [.015, .03], tous: 1.6, g: .4 }); r.moodid([[noot(69), .7, .8, .7], [noot(76), .6, .7, .9], [noot(81), .4, .6, 1.2]], { t: .48, g: .4, a: .05 }).myra({ t: .46, d: .5, f: [[0, 900], [.5, 3000]], q: 3, g: .2, e: [[0, 0], [.2, 1], [.5, 0]] }); });
ef('ravi', .9, -27, r => { r.siin({ f: noot(64), a: .12, k: .8, g: .4, h: [1, .2] }).siin({ f: noot(69), a: .16, k: .8, g: .35, h: [1, .2] }).myra({ f: 1200, q: 2, a: .1, k: .5, g: .1 }); });
ef('tase', 3, -16, r => { const N = [50, 57, 62, 66, 69, 74, 78, 81]; N.forEach((m, i) => kannel(r, m, { t: .02 + i * .085, g: .55 + i * .03, T: 2.6 })); [62, 69, 74].forEach(m => kannel(r, m, { t: .86, g: .7, T: 3 })); for (const [k, g] of [[1, 1], [1.5, .7], [2, .5], [2.52, .4]]) r.haal({ t: .7, d: 2.2, f: noot(50) * k, v: [[0, 'o'], [.4, 'a'], [2.2, 'o']], koor: 1, ohk: .15, vib: [4.8, .15], toon: 2200, g: g * .34, e: [[0, 0], [.35, 1], [1.2, .7], [2.2, 0]] }); myts(r, .02, 140, 60, .3, .5); myts(r, .86, 150, 52, .5, .9); kell(r, noot(62), { t: .86, g: .25 }); kast(r); }, { kaja: 3, vaheldus: 0 });
ef('minusurm', 3.2, -15, r => { myts(r, 0, 200, 38, .6, 1.5); r.myra({ f: 420, f2: 160, q: .8, k: .24, d: .4, g: .9 }).haal({ t: .1, d: 1.5, f: [[0, 150], [.3, 128], [1.5, 82]], v: [[0, 'a'], [.7, 'o'], [1.5, 'u']], koor: .98, kare: .3, ohk: .9, haalt: .6, toon: 1500, g: .8, e: [[0, 0], [.08, 1], [.6, .5], [1.5, 0]] }); myts(r, .62, 150, 50, .3, 1); r.terad({ t: .64, d: .3, n: 14, j: 'exp', f: [500, 2000], k: [.008, .02], g: .3 }); kell(r, noot(45), { t: 1, g: .55 }); r.siin({ t: .4, d: 2.6, f: [[0, 147], [2.6, 98]], h: [1, .4, .2], g: .16, e: [[0, 0], [.5, 1], [2.6, 0]] }); }, { kaja: 3, vaheldus: 0 });
ef('vagiOtsas', .4, -26, r => { r.haal({ d: .3, f: 120, v: [[0, 'u'], [.3, 'o']], haalt: .15, ohk: 1.2, g: 1, e: [[0, 0], [.03, 1], [.12, .5], [.3, 0]] }); myts(r, 0, 130, 84, .08, .5); myts(r, .13, 118, 76, .08, .35); }, { kaja: 0 });
ef('syda', .66, -23, r => PILL.syda.tee(r), { hz: MADAL, kaja: 0, vaheldus: .01 });
ef('erivagi', .9, -23, r => { r.moodid([[440 * 1.504, .6, .8, 1.3], [440 * 2.76, .5, .6, 1.9], [440 * 4.22, .35, .45], [220, .7, .7]], { g: .6, a: .01 }).moodid([[2637, .35, .4], [3951, .25, .3]], { t: .04, g: .5, a: .004 }).myra({ f: [[0, 600], [.3, 2600]], q: 2.4, d: .4, g: .2, e: [[0, 0], [.2, 1], [.4, 0]] }); }, { v: 2, kaja: 2 });

/* ==================== 5. KOLETISED ====================
   h_<id> hääl (märkamine ja harv möirgamine), r_<id> rünnak, x_<id> surm; bossidel d_<id> järgu vahetus. Nimetul on ainult hingetõmme. */
RYHM = 'koletis';
const urin = (r, t, d, f, koor, g, v) => r.haal({ t, d, f: [[0, f * .9], [d * .4, f * 1.15], [d, f * .8]], v: v || [[0, 'o'], [d * .4, 'A'], [d, 'o']], koor, kare: .92, ohk: .6, toon: 3000, g: g || 1, e: [[0, 0], [d * .15, 1], [d * .7, .8], [d, 0]] });
const kopsud = (r, t, d, F, q, g, e) => r.myra({ t, d, f: F, q, g, e: e || [[0, 0], [d * .3, 1], [d, 0]] });
/* Kodukäija: ohe, mis ei lõpe kuhugi */
ef('h_kodukaija', 1.7, -26, r => { const f = r.rnd.v(92, 118); r.haal({ d: 1.6, f: [[0, f], [.5, f * 1.12], [1.6, f * .72]], v: [[0, 'Y'], [.6, 'o'], [1.6, 'u']], koor: .96, kare: .4, ohk: .8, toon: 1500, e: [[0, 0], [.35, 1], [1, .6], [1.6, 0]] }); }, { v: 4, kaja: 2 });
ef('r_kodukaija', .8, -24, r => { const f = r.rnd.v(105, 130); r.haal({ d: .7, f: [[0, f], [.2, f * 1.35], [.7, f * .8]], v: [[0, 'o'], [.2, 'a'], [.7, 'o']], koor: .96, kare: .6, ohk: .7, toon: 2200, e: [[0, 0], [.12, 1], [.7, 0]] }); }, { v: 3 });
ef('x_kodukaija', 1.3, -21, r => { r.haal({ d: .9, f: [[0, 128], [.9, 62]], v: [[0, 'a'], [.9, 'u']], koor: .95, kare: .5, ohk: 1, toon: 1700, e: [[0, 0], [.03, 1], [.4, .5], [.9, 0]] }); myts(r, .42, 140, 58, .2, 1); r.myra({ t: .42, f: 500, f2: 240, q: .8, k: .14, g: .7 }).terad({ t: .44, d: .4, n: 18, j: 'exp', f: [600, 2300], k: [.006, .018], g: .3 }); }, { v: 3 });
/* Kondine: hambad ja kondid */
const luuklobin = (r, t, d, n, g) => { for (let i = 0; i < n; i++) r.moodid(LUU, { t: t + d * (i + r.rnd() * .6) / n, g: (g || .7) * r.rnd.v(.35, 1), tc: .0003, m: r.rnd.v(.75, 1.5), kT: .8 }); return r; };
ef('h_kondine', .8, -25, r => { luuklobin(r, 0, .62, 11); kopsud(r, .05, .6, [[0, 1700], [.6, 900]], 1.6, .2); }, { v: 3 });
ef('r_kondine', .5, -25, r => { luuklobin(r, 0, .2, 5, .6); vihin(r, .14, .26, [700, 2200, 900], 2, .6); }, { v: 2 });
ef('x_kondine', 1.1, -20, r => { luuklobin(r, 0, .16, 8, 1); luuklobin(r, .14, .7, 15, .8); myts(r, .1, 140, 70, .1, .5); }, { v: 3 });
/* Leinaja: nutt, ulg ja laul, mis tõstab surnuid */
const nutt = (r, t, d, F, g, k) => { for (const [m, s] of [[1, 1], [1.008, .5]]) r.haal({ t, d, f: F.map(q => [q[0], q[1] * m]), v: [[0, 'u'], [d * .4, 'o'], [d, 'u']], koor: 1.17, ohk: .3, kare: k || .05, vib: [5.6, .5], toon: 2600, g: g * s, e: [[0, 0], [d * .22, 1], [d * .7, .7], [d, 0]] }); return r; };
ef('h_leinaja', 2, -25, r => { const f = r.rnd.v(345, 390); nutt(r, 0, 1.1, [[0, f * .94], [.35, f * 1.19], [1.1, f * .84]], 1); nutt(r, 1.15, .7, [[0, f], [.2, f * 1.06], [.7, f * .75]], .6); }, { v: 3, kaja: 3 });
ef('r_leinaja', 1.7, -16, r => { for (const [m, g] of [[1, 1], [1.012, .7], [1.498, .3]]) r.haal({ d: 1.6, f: [[0, 330 * m], [.55, 620 * m], [1, 760 * m], [1.6, 420 * m]], v: [[0, 'u'], [.6, 'a'], [1, 'A'], [1.6, 'o']], koor: 1.17, kare: .28, ohk: .45, vib: [6.2, .5], toon: 4200, g, e: [[0, 0], [.4, .5], [.95, 1], [1.2, .7], [1.6, 0]] }); }, { kaja: 3 });
ef('t_leinaja', 2.4, -20, r => { for (const [m, g] of [[1, 1], [1.5, .55], [2, .35]]) r.haal({ d: 2.3, f: [[0, 294 * m], [.5, 294 * m], [.6, 330 * m], [1.1, 330 * m], [1.2, 349 * m], [2.3, 349 * m]], v: [[0, 'o'], [.6, 'a'], [1.2, 'u'], [2.3, 'o']], koor: 1.15, ohk: .25, vib: [5.4, .35], toon: 2300, g, e: [[0, 0], [.4, .8], [1.6, 1], [2.3, 0]] }); }, { kaja: 3 });
ef('x_leinaja', 1.8, -19, r => { nutt(r, 0, 1.5, [[0, 700], [.3, 520], [1.5, 190]], 1, .2); kopsud(r, .5, 1.1, [[0, 1500], [1.1, 500]], 2, .4); }, { kaja: 3 });
/* Uppunu: vesi kopsus */
const mulin = (r, t, d, n, g) => r.terad({ t, d, n, f: [230, 950], k: [.03, .085], tous: 1.5, g: g || .6 });
ef('h_uppunu', 1.4, -25, r => { r.haal({ d: 1.2, f: [[0, 82], [.4, 96], [1.2, 66]], v: [[0, 'u'], [.5, 'o'], [1.2, 'u']], koor: .92, kare: .6, ohk: .5, toon: 1200, e: [[0, 0], [.2, 1], [1.2, 0]] }).vobele([[0, 13], [1.2, 19]], .8, 2); mulin(r, .1, 1, 20); }, { v: 3 });
ef('r_uppunu', .8, -23, r => { r.haal({ d: .6, f: [[0, 90], [.2, 126], [.6, 80]], v: 'o', koor: .92, kare: .7, ohk: .6, toon: 1500, e: [[0, 0], [.1, 1], [.6, 0]] }).vobele(17, .7, 2); r.myra({ t: .3, l: 'lp', f: [[0, 2200], [.3, 500]], k: .2, g: .7 }); mulin(r, .3, .3, 10); }, { v: 2 });
ef('x_uppunu', 1.4, -20, r => { r.haal({ d: .8, f: [[0, 110], [.8, 55]], v: [[0, 'o'], [.8, 'u']], koor: .9, kare: .6, ohk: .7, toon: 1300, e: [[0, 0], [.04, 1], [.8, 0]] }).vobele(15, .7, 2); r.myra({ t: .36, l: 'lp', f: [[0, 2600], [.5, 350]], k: .4, g: 1 }); mulin(r, .4, .8, 26, .8); myts(r, .36, 130, 52, .2, .8); }, { v: 2 });
/* Koolnud musketär: kukk, kont ja pauk */
ef('h_laskur', .9, -26, r => { luuklobin(r, 0, .3, 5, .6); r.moodid(RAUD, { t: .36, g: .4, kT: .3, m: 1.4, tc: .0002 }).haal({ t: .2, d: .6, f: [[0, 100], [.6, 78]], v: [[0, 'A'], [.6, 'O']], koor: .95, kare: .8, ohk: .9, haalt: .5, g: .7, toon: 2000 }); }, { v: 2 });
ef('sihib', .5, -22, r => { r.moodid(RAUD, { g: .9, tc: .0002, kT: .25, m: 1.35 }).moodid(RAUD, { t: .13, g: 1, tc: .0002, kT: .35, m: 1.7 }).myra({ t: .13, l: 'hp', f: 3600, k: .02, d: .05, g: .3 }); });
ef('pauk_kaugel', 1.6, -15, r => pauk(r, .9), { v: 2, kaja: 2 });
ef('x_laskur', 1.2, -20, r => { luuklobin(r, 0, .7, 14, .9); r.moodid(RAUD, { t: .3, g: .5, kT: .7, m: .8, tc: .0003 }).moodid(PUU, { t: .32, g: .6, m: 1.1, tc: .0008 }); myts(r, .28, 140, 66, .12, .6); }, { v: 2 });
/* Kubjas: hüüe ja piits */
ef('h_kubjas', .9, -23, r => { r.haal({ d: .75, f: [[0, 128], [.1, 188], [.4, 176], [.75, 110]], v: [[0, 'o'], [.1, 'a'], [.5, 'A'], [.75, 'O']], koor: .92, kare: .55, ohk: .4, toon: 3000, e: [[0, 0], [.05, 1], [.45, .8], [.75, 0]] }); }, { v: 2, kaja: 2 });
ef('piits', .62, -17, r => { vihin(r, 0, .27, [500, 3400, 5200], 2.4, .5); r.myra({ t: .26, l: 'hp', f: 1900, k: .013, d: .03, g: 1.6 }).myra({ t: .26, f: 1300, q: .7, k: .05, g: .9 }).siin({ t: .26, f: 900, f2: 200, fk: .01, k: .05, d: .07, g: .9 }).kaja([[.09, .22, 2600], [.17, .12, 1500]]); }, { v: 2, kaja: 2 });
ef('x_kubjas', 1.4, -20, r => { r.haal({ d: .42, f: [[0, 236], [.06, 262], [.42, 118]], v: [[0, 'a'], [.42, 'o']], koor: .96, kare: .45, ohk: .5, toon: 2600, e: [[0, 0], [.015, 1], [.42, 0]] }).haal({ t: .46, d: .5, f: 80, v: [[0, 'o'], [.5, 'u']], haalt: .12, ohk: 1.3, koor: .92, g: .5, e: [[0, 0], [.08, 1], [.5, 0]] }); myts(r, .56, 130, 46, .26, 1.2); r.myra({ t: .56, f: 420, f2: 200, q: .8, k: .14, g: .8 }).moodid(PUU, { t: .7, g: .7, m: 1.25, tc: .0007 }).moodid(PUU, { t: .84, g: .4, m: 1.35, tc: .0007 }); });
/* Katkurott: kriiks */
const kriiks = (r, t, f, d, g) => r.siin({ t, d, f: [[0, f * .8], [d * .3, f * 1.25], [d, f * .7]], h: [1, .5, .28, .12], g: g || .7, e: [[0, 0], [d * .15, 1], [d * .6, .8], [d, 0]] }).myra({ t, d, f: f * 2, q: 1.4, g: .16 * (g || .7), e: [[0, 0], [d * .2, 1], [d, 0]] });
ef('h_rott', .5, -29, r => { const n = 2 + Math.floor(r.rnd() * 2); for (let i = 0; i < n; i++) kriiks(r, i * .13 + r.rnd() * .03, r.rnd.v(2100, 3100), .09); }, { v: 4 });
ef('r_rott', .26, -26, r => { kriiks(r, 0, r.rnd.v(1900, 2600), .14, .9); r.moodid(LUU, { t: .12, g: .5, m: 1.9, tc: .0002 }); }, { v: 3 });
ef('x_rott', .5, -24, r => { r.siin({ d: .3, f: [[0, 3300], [.08, 3900], [.3, 1500]], h: [1, .6, .35, .15], g: .7, e: [[0, 0], [.02, 1], [.15, .8], [.3, 0]] }).myra({ d: .3, f: 5200, q: 1, g: .15, k: .25 }); myts(r, .16, 180, 95, .07, .6); r.myra({ t: .16, f: 700, q: 1, k: .06, g: .5 }); }, { v: 3 });
/* Raisakaaren: kraaksatus ja tiivad */
const kraa = (r, t, f, d, g) => r.haal({ t, d, f: [[0, f * .85], [d * .2, f * 1.08], [d, f * .82]], v: [[0, 'O'], [d * .3, 'a'], [d, 'A']], koor: 1.62, kare: .8, ohk: .45, toon: 6500, terav: 1.2, g: g || 1, e: [[0, 0], [d * .12, 1], [d * .7, .85], [d, 0]] });
ef('h_kaaren', 1, -24, r => { const f = r.rnd.v(430, 520); kraa(r, 0, f, .3); kraa(r, .44, f * .96, .36, .9); }, { v: 3, kaja: 2 });
ef('r_kaaren', .7, -22, r => { kraa(r, 0, 560, .24); for (let i = 0; i < 3; i++) r.myra({ t: .16 + i * .13, d: .12, f: [[0, 260], [.05, 620], [.12, 240]], q: 1, g: .7, e: [[0, 0], [.05, 1], [.12, 0]] }); vihin(r, .2, .44, [600, 1900, 700], 1.8, .4); }, { v: 2 });
ef('x_kaaren', .8, -21, r => { kraa(r, 0, 610, .34); for (let i = 0; i < 4; i++) r.myra({ t: .14 + i * .08, d: .08, f: 480, q: 1, g: .5, e: [[0, 0], [.03, 1], [.08, 0]] }); myts(r, .46, 160, 80, .1, .8); r.myra({ t: .46, f: 800, q: .8, k: .08, g: .4 }); }, { v: 2 });
/* Marukoer */
const haug = (r, t, f, d, g, koor) => r.haal({ t, d, f: [[0, f * .75], [d * .2, f * 1.22], [d, f * .55]], v: [[0, 'o'], [d * .25, 'a'], [d, 'O']], koor: koor || 1.08, kare: .62, ohk: .6, toon: 4600, g: g || 1, e: [[0, 0], [.012, 1], [d * .5, .8], [d, 0]] });
ef('h_marukoer', 1, -23, r => { urin(r, 0, .55, 82, 1.05, .7); haug(r, .52, 290, .17); haug(r, .76, 300, .16, .9); }, { v: 3, kaja: 2 });
ef('r_marukoer', .5, -22, r => { haug(r, 0, 330, .2); r.moodid(LUU, { t: .2, g: .8, m: 1.3, tc: .0002 }).myra({ t: .2, f: 1500, q: .8, k: .03, d: .06, g: .5 }); }, { v: 3 });
ef('x_marukoer', .9, -21, r => { r.haal({ d: .5, f: [[0, 620], [.12, 880], [.5, 340]], v: [[0, 'i'], [.2, 'A'], [.5, 'O']], koor: 1.2, kare: .25, ohk: .35, toon: 4200, e: [[0, 0], [.02, 1], [.3, .7], [.5, 0]] }); myts(r, .4, 150, 70, .12, .9); r.myra({ t: .4, f: 600, q: .8, k: .1, g: .5 }); }, { v: 2 });
/* Rästik ja Ussikuningas: sisin */
const sisin = (r, t, d, f, g, am) => r.myra({ t, d, f, q: 1.1, g: g || 1, e: [[0, 0], [d * .15, 1], [d * .75, .8], [d, 0]], am: am || [19, .25] }).myra({ t, d, f: f * .52, q: 1.4, g: (g || 1) * .4, e: [[0, 0], [d * .2, 1], [d, 0]] });
ef('h_rastik', 1, -29, r => { sisin(r, 0, .9, r.rnd.v(5600, 6800)); }, { v: 3 });
ef('r_rastik', .5, -25, r => { sisin(r, 0, .26, 6200, 1); r.myra({ t: .24, f: [[0, 1200], [.12, 3200]], q: 2, k: .09, d: .16, g: 1 }).terad({ t: .25, d: .12, n: 7, f: [500, 1500], k: [.012, .03], tous: 1.4, g: .5 }); }, { v: 2 });
ef('x_rastik', .7, -24, r => { r.myra({ d: .5, f: [[0, 7000], [.5, 2300]], q: 1.2, g: 1, e: [[0, 0], [.02, 1], [.5, 0]], am: [27, .5] }).terad({ t: .1, d: .3, n: 12, f: [400, 1300], k: [.01, .03], g: .4 }); myts(r, .2, 170, 90, .07, .5); }, { v: 2 });
/* Libahunt: ulg kasvab kahest häälest */
const ulg = (r, t, d, f, g) => { for (const [m, s] of [[1, 1], [1.011, .45]]) r.haal({ t, d, f: [[0, f * .55 * m], [d * .2, f * m], [d * .55, f * 1.06 * m], [d * .8, f * .94 * m], [d, f * .6 * m]], v: [[0, 'o'], [d * .3, 'u'], [d, 'o']], koor: 1.02, ohk: .12, kare: .06, vib: [4.4, .12], toon: 1500, g: g * s, e: [[0, 0], [d * .14, .9], [d * .6, 1], [d, 0]] }); return r; };
ef('h_libahunt', 1.2, -22, r => { urin(r, 0, 1.1, r.rnd.v(66, 78), .9, 1); }, { v: 3, kaja: 2 });
ef('r_libahunt', .6, -21, r => { urin(r, 0, .4, 96, .92, 1, [[0, 'o'], [.12, 'a'], [.4, 'A']]); vihin(r, .16, .24, [700, 2400, 900], 2, .6); }, { v: 3 });
ef('ulg_hunt', 3.4, -18, r => ulg(r, 0, 3.3, 392, 1), { v: 2, kaja: 3 });
ef('x_libahunt', 1.5, -19, r => { r.haal({ d: 1, f: [[0, 260], [.2, 330], [1, 84]], v: [[0, 'a'], [.5, 'o'], [1, 'u']], koor: .95, kare: .65, ohk: .5, toon: 2800, e: [[0, 0], [.03, 1], [.5, .7], [1, 0]] }); myts(r, .66, 130, 48, .26, 1.2); r.myra({ t: .66, f: 420, q: .8, k: .14, g: .8 }); });
/* Mesikäpp */
ef('h_mesikapp', 1.9, -20, r => { for (const [t, g] of [[0, .8], [.33, 1.1]]) r.haal({ t, d: .27, f: 70, v: [[0, 'o'], [.27, 'u']], haalt: .12, ohk: 1.9, koor: .74, g, e: [[0, 0], [.05, 1], [.27, 0]] }); urin(r, .68, 1.15, 58, .78, 1, [[0, 'u'], [.4, 'o'], [.8, 'A'], [1.15, 'o']]); r.kyllasta(1.4); }, { v: 2, kaja: 2 });
ef('r_mesikapp', .9, -18, r => { urin(r, 0, .7, 92, .8, 1, [[0, 'o'], [.2, 'a'], [.7, 'o']]); vihin(r, .3, .34, [240, 1000, 300], 1.1, 1); r.kyllasta(1.4); }, { v: 2 });
ef('m_moire', 2, -15, r => { for (const [m, g] of [[1, 1], [1.49, .4]]) urin(r, 0, 1.8, 76 * m, .8, g, [[0, 'o'], [.5, 'a'], [1.3, 'A'], [1.8, 'o']]); r.kyllasta(1.8); }, { kaja: 2 });
ef('x_mesikapp', 2.2, -17, r => { urin(r, 0, .52, 98, .76, 1, [[0, 'a'], [.52, 'A']]); r.haal({ t: .48, d: .9, f: [[0, 74], [.9, 42]], v: [[0, 'o'], [.9, 'u']], koor: .74, kare: .5, haalt: .45, ohk: 1.7, toon: 1500, g: .8, e: [[0, 0], [.1, 1], [.9, 0]] }); myts(r, 1.1, 120, 36, .5, 1.6); r.myra({ t: 1.1, f: 320, f2: 140, q: .7, k: .3, g: 1 }).terad({ t: 1.14, d: .5, n: 20, j: 'exp', f: [500, 2000], k: [.007, .02], g: .3 }).kyllasta(1.6); });
/* Näkk: kandlekäik, mis tõmbab ligi (lüüdia, ei jõua koju) */
ef('h_nakk', 2, -25, r => { [74, 78, 81, 80, 78, 85].forEach((m, i) => kannel(r, m, { t: i * .17, g: .8 - i * .05, T: 1.8 })); r.haal({ t: .3, d: 1.5, f: [[0, 587], [.6, 554], [1.5, 415]], v: 'u', koor: 1.2, ohk: .2, vib: [5, .3], toon: 1500, g: .25, e: [[0, 0], [.5, 1], [1.5, 0]] }); kast(r); }, { v: 1, kaja: 3 });
ef('kannel_nakk', 3.2, -18, r => { [62, 69, 74, 78, 81, 80, 78, 74, 76, 78, 85, 83, 81, 78, 80, 86].forEach((m, i) => kannel(r, m, { t: i * .165, g: .7, T: 1.6 })); for (const [k, g] of [[1, 1], [1.5, .5]]) r.haal({ t: .2, d: 2.8, f: [[0, 294 * k], [.8, 370 * k], [1.6, 415 * k], [2.8, 440 * k]], v: [[0, 'u'], [1.2, 'o'], [2.8, 'u']], koor: 1.2, ohk: .22, vib: [5.2, .3], toon: 1700, g: g * .35, e: [[0, 0], [.7, 1], [2, .9], [2.8, 0]] }); kast(r); }, { kaja: 3, vaheldus: .01 });
ef('r_nakk', .8, -21, r => { r.myra({ l: 'lp', f: [[0, 600], [.12, 3200], [.6, 500]], g: 1, e: [[0, 0], [.1, 1], [.6, 0]] }).terad({ t: .08, d: .5, n: 24, f: [420, 1600], k: [.02, .06], tous: 1.4, g: .6 }); myts(r, .1, 160, 66, .14, .7); }, { v: 2 });
ef('x_nakk', 1.8, -20, r => { r.haal({ d: 1.1, f: [[0, 720], [.3, 560], [1.1, 180]], v: [[0, 'A'], [.6, 'u'], [1.1, 'u']], koor: 1.2, kare: .1, ohk: .4, vib: [7, .6], toon: 3000, g: .8, e: [[0, 0], [.03, 1], [1.1, 0]] }); [81, 78, 74, 68, 62].forEach((m, i) => kannel(r, m, { t: .1 + i * .06, g: .6, T: 1.1 })); r.myra({ t: .5, l: 'lp', f: [[0, 2600], [.6, 300]], k: .5, g: .8 }); mulin(r, .6, .9, 22, .6); });
/* Virvatuli */
ef('h_virvatuli', .9, -28, r => { r.myra({ f: 1300, q: 1.4, d: .8, g: .6, e: [[0, 0], [.2, 1], [.8, 0]], am: [15, .7] }); [1175, 1397, 1245].forEach((f, i) => r.siin({ t: .1 + i * .16, d: .14, f: [[0, f], [.05, f * 1.12], [.14, f * .96]], h: [1, .2], g: .35, e: [[0, 0], [.03, 1], [.14, 0]] })); }, { v: 3 });
ef('r_virvatuli', .5, -24, r => { r.myra({ l: 'lp', f: [[0, 800], [.1, 3000], [.45, 700]], g: 1, e: [[0, 0], [.08, 1], [.45, 0]], am: [25, .5] }).siin({ d: .3, f: [[0, 900], [.3, 1500]], g: .2, k: .25, a: .02 }); }, { v: 2 });
ef('x_virvatuli', .9, -21, r => { r.siin({ d: .8, f: [[0, 500], [.75, 2100]], h: [1, .2], vib: [14, .5], g: .3, e: [[0, .2], [.7, 1], [.8, 0]] }).myra({ d: .8, f: [[0, 900], [.75, 3900]], q: 2, g: .7, e: [[0, .1], [.7, 1], [.8, 0]], am: [21, .5] }); });
/* Mudakoll */
ef('h_mudakoll', 1.6, -22, r => { r.siin({ d: 1.2, f: [[0, 74], [.4, 118], [1.2, 58]], h: [1, .7, .5, .3, .2], g: .7, e: [[0, 0], [.2, 1], [1.2, 0]] }).myra({ d: 1.3, l: 'lp', f: [[0, 260], [.5, 620], [1.3, 200]], g: .7, e: [[0, 0], [.3, 1], [1.3, 0]] }).vobele(11, .5, 2); mulin(r, .1, 1.2, 14, .8); }, { v: 2, kaja: 2 });
ef('r_mudakoll', 1.3, -19, r => { r.siin({ d: .9, f: [[0, 60], [.6, 132], [.9, 90]], h: [1, .7, .5, .35, .2], g: .8, e: [[0, 0], [.6, 1], [.9, 0]] }).myra({ d: 1, l: 'lp', f: [[0, 220], [.7, 800], [1, 300]], g: .7, e: [[0, 0], [.7, 1], [1, 0]] }).vobele(13, .4, 2); mulin(r, .2, .9, 14, .7); });
ef('muda_laks', .9, -16, r => { myts(r, 0, 150, 40, .34, 1.5); r.myra({ l: 'lp', f: [[0, 2300], [.4, 260]], k: .32, g: 1.1 }).terad({ t: .03, d: .6, n: 34, j: 'exp', f: [240, 1300], k: [.015, .05], tous: 1.2, g: .6 }).kyllasta(1.8); }, { v: 2 });
ef('x_mudakoll', 2, -18, r => { r.siin({ d: 1.2, f: [[0, 120], [1.2, 40]], h: [1, .7, .5, .3], g: .8, e: [[0, 0], [.05, 1], [1.2, 0]] }); myts(r, .8, 120, 36, .5, 1.5); r.myra({ t: .3, l: 'lp', f: [[0, 1600], [1.4, 200]], g: 1, e: [[0, 0], [.5, 1], [1.5, 0]] }); mulin(r, .4, 1.4, 34, .8); r.kyllasta(1.5); });
/* Luupainaja: sissehingamine tagurpidi ja sosin kukla taga */
const sosin = (r, t, d, V, g, koor) => r.haal({ t, d, f: 190, v: V, haalt: 0, ohk: 1.5, koor: koor || 1.1, g: g || 1, e: [[0, 0], [d * .06, .9], [d * .2, .3], [d * .3, 1], [d * .46, .25], [d * .6, .9], [d * .8, .3], [d, 0]] });
ef('h_luupainaja', 1.1, -28, r => { sosin(r, 0, 1, [[0, 'i'], [.25, 'e'], [.5, 'u'], [.75, 'i'], [1, 'a']], 1); r.tagurpidi(); }, { v: 3, kaja: 2 });
ef('kadu', .8, -23, r => { r.myra({ d: .7, f: [[0, 400], [.6, 3400]], q: 1.8, g: 1, e: [[0, 0], [.62, 1], [.7, 0]] }).siin({ d: .7, f: [[0, 196], [.65, 98]], h: [1, .4], g: .3, e: [[0, 0], [.6, 1], [.7, 0]] }); }, { kaja: 2 });
ef('r_luupainaja', .8, -20, r => { for (const m of [1, 1.06, 1.41]) r.haal({ d: .7, f: [[0, 300 * m], [.12, 720 * m], [.7, 260 * m]], v: [[0, 'u'], [.12, 'A'], [.7, 'O']], koor: 1.15, kare: .5, ohk: 1, haalt: .5, toon: 4200, g: .6, e: [[0, 0], [.06, 1], [.7, 0]] }); });
ef('x_luupainaja', 1.4, -21, r => { r.haal({ d: 1.2, f: [[0, 520], [1.2, 120]], v: [[0, 'A'], [.5, 'e'], [1.2, 'u']], koor: 1.12, kare: .4, ohk: 1.2, haalt: .4, toon: 3000, e: [[0, 0], [.03, 1], [1.2, 0]] }).myra({ d: 1.2, f: [[0, 3000], [1.2, 300]], q: 1.8, g: .5, e: [[0, 0], [.1, 1], [1.2, 0]] }); }, { kaja: 2 });
/* Kännukoll ja Suur Tamm: puit, mis annab järele */
const PUUKERE = [[290, 1, 9], [610, .9, 10], [1080, .8, 11], [1820, .5, 10], [2900, .25, 9]];
const kriuks = (r, t, d, F, m, g) => r.kriuks({ t, d, f: F, L: PUUKERE.map(q => [q[0] * m, q[1], q[2]]), g: g || 1, e: [[0, 0], [d * .12, 1], [d * .8, .8], [d, 0]] });
ef('h_kannukoll', 1.4, -24, r => { kriuks(r, 0, .7, [[0, 18], [.35, 46], [.7, 26]], 1); kriuks(r, .74, .5, [[0, 30], [.5, 72]], 1.15, .7); r.haal({ d: 1.2, f: [[0, 70], [1.2, 56]], v: [[0, 'u'], [.6, 'o'], [1.2, 'u']], koor: .82, kare: .7, ohk: .5, toon: 1000, g: .6, e: [[0, 0], [.4, 1], [1.2, 0]] }); }, { v: 2 });
ef('r_kannukoll', .5, -22, r => { kriuks(r, 0, .3, [[0, 40], [.3, 105]], 1.2, .8); for (let i = 0; i < 3; i++) { r.moodid(PUU, { t: .26 + i * .035, g: .7, m: 1.7, tc: .0005 }); r.myra({ t: .27 + i * .035, d: .14, f: [[0, 4200], [.14, 2000]], q: 3, g: .3, k: .1 }); } }, { v: 2 });
ef('juured_maast', 1, -19, r => { r.myra({ d: .8, l: 'lp', f: [[0, 260], [.3, 900], [.8, 240]], g: 1, e: [[0, 0], [.2, 1], [.8, 0]], am: [23, .5] }); kriuks(r, .04, .6, [[0, 24], [.6, 96]], .9, .9); r.terad({ t: .1, d: .7, n: 34, j: 'exp', f: [600, 2800], k: [.006, .02], g: .5 }); myts(r, .06, 140, 52, .24, 1); }, { v: 3 });
ef('x_kannukoll', 1.3, -19, r => { r.moodid(PUU, { g: 1, m: .7, kT: 1.8, tc: .0006 }).terad({ d: .5, n: 34, j: 'exp', f: [700, 4400], k: [.006, .026], g: .9 }); kriuks(r, .1, .8, [[0, 90], [.8, 14]], .9, .9); myts(r, .62, 130, 50, .24, 1); });
/* Tuulispask */
const keerd = (r, t, d, f, g) => r.myra({ t, d, f: [[0, f * .6], [d * .4, f * 1.4], [d, f * .5]], q: 3.4, g, e: [[0, 0], [d * .3, 1], [d, 0]], am: [6.4, .6] }).myra({ t, d, f: [[0, f * .25], [d * .4, f * .5], [d, f * .22]], q: 1, g: g * .8, e: [[0, 0], [d * .3, 1], [d, 0]], am: [6.4, .4] });
ef('h_tuulispask', 1.4, -25, r => { keerd(r, 0, 1.3, 1100, 1); r.haal({ t: .2, d: .9, f: [[0, 470], [.3, 620], [.9, 390]], v: 'i', koor: 1.15, kare: .4, ohk: .5, toon: 3800, g: .22, e: [[0, 0], [.2, 1], [.9, 0]] }); }, { v: 2, kaja: 2 });
ef('r_tuulispask', 1.1, -21, r => keerd(r, 0, 1, 1500, 1));
ef('keeris', 3.2, -20, r => { keerd(r, 0, 3.1, 1000, 1); keerd(r, .2, 2.6, 1700, .5); r.terad({ t: .3, d: 2.4, n: 70, f: [1300, 4800], k: [.003, .012], myra: 1, g: .3 }); });
ef('x_tuulispask', 1.3, -21, r => { r.myra({ d: 1.2, f: [[0, 2600], [1.2, 160]], q: 2.6, g: 1, e: [[0, .3], [.05, 1], [1.2, 0]], am: [7, .5] }).haal({ d: .8, f: [[0, 700], [.8, 210]], v: [[0, 'A'], [.8, 'u']], koor: 1.15, kare: .4, ohk: .6, toon: 3600, g: .5, e: [[0, 0], [.02, 1], [.8, 0]] }); });
/* Koerakoonlane: koer sõjamundris */
ef('h_koerakoon', 1, -22, r => { urin(r, 0, .5, 92, 1, .8); haug(r, .46, 235, .22, 1, .98); r.moodid(RAUD, { t: .1, g: .3, kT: .4, m: 1.5, tc: .0003 }); }, { v: 2, kaja: 2 });
ef('r_koerakoon', .5, -22, r => { urin(r, 0, .26, 128, 1, .7); vihin(r, .12, .24, [900, 2900, 1300], 3, .8); r.moodid([[2960, .5, .3, 3], [4420, .4, .24]], { t: .16, g: .14, a: .01 }); }, { v: 3 });
ef('valvel', .7, -23, r => { r.myra({ d: .2, f: [[0, 2400], [.2, 5200]], q: 4, g: .5, e: [[0, 0], [.14, 1], [.2, 0]] }).moodid([[2217, .7, .6, 3], [3729, .5, .5, 4], [5588, .3, .3]], { t: .14, g: .7, tc: .0002, a: .004 }); }, { v: 2 });
ef('x_koerakoon', 1.1, -20, r => { r.haal({ d: .6, f: [[0, 420], [.1, 560], [.6, 170]], v: [[0, 'A'], [.6, 'o']], koor: 1.05, kare: .4, ohk: .5, toon: 3600, e: [[0, 0], [.02, 1], [.6, 0]] }); myts(r, .42, 140, 58, .18, 1); r.moodid(RAUD, { t: .46, g: .6, kT: .8, m: .9, tc: .0003 }).moodid(RAUD, { t: .58, g: .3, kT: .6, m: 1.2, tc: .0003 }); });
/* Peegelneid: klaas laulab */
const klaaslaul = (r, t, d, f, g) => r.siin({ t, d, f, g: g * .6, vib: [5.5, .08], e: [[0, 0], [d * .4, 1], [d, 0]] }).siin({ t, d, f: f * 1.003, g: g * .4, e: [[0, 0], [d * .5, 1], [d, 0]] }).siin({ t, d, f: f * 2.71, g: g * .12, e: [[0, 0], [d * .3, 1], [d, 0]] });
ef('h_peegelneid', 1.6, -27, r => { klaaslaul(r, 0, 1.5, 830, 1); klaaslaul(r, .25, 1.2, 988, .7); r.terad({ t: .1, d: 1, n: 7, f: [3000, 8000], k: [.05, .2], g: .35 }); }, { v: 2, kaja: 3 });
ef('r_peegelneid', .7, -22, r => { r.terad({ d: .3, n: 20, f: [2300, 9000], k: [.04, .2], m: [1, 1.57], g: .7 }); vihin(r, .1, .3, [2200, 5600, 2600], 3, .4); }, { v: 2 });
ef('peegel', 1.3, -21, r => { r.moodid([[1318, .8, 1.1, 1.2], [2637, .6, .9, 2], [3568, .45, .7], [5274, .3, .5]], { a: .02, g: 1 }).myra({ f: [[0, 1500], [.3, 5200]], q: 3, d: .4, g: .25, e: [[0, 0], [.3, 1], [.4, 0]] }); }, { kaja: 2 });
ef('x_peegelneid', 1.5, -18, r => { r.myra({ l: 'hp', f: 2500, k: .05, d: .12, g: .8 }).terad({ d: .9, n: 80, j: 'exp', f: [1700, 9800], k: [.03, .28], m: [1, 1.57], g: .8 }); klaaslaul(r, 0, .8, 1245, .5); myts(r, 0, 230, 90, .1, .6); }, { kaja: 2 });
/* Raudkratt, Söekoll, Rauauss, Päikesekild */
ef('h_raudkratt', 1.3, -22, r => { for (let i = 0; i < 6; i++) r.moodid(RAUD, { t: i * .15 + r.rnd() * .05, g: r.rnd.v(.4, 1), m: r.rnd.v(.42, .95), kT: .6, tc: .0003 }); r.kriuks({ t: .3, d: .6, f: [[0, 40], [.6, 90]], L: [[880, 1, 16], [1710, .8, 18], [2960, .6, 16]], g: .4 }).myra({ t: .8, l: 'hp', f: 2400, d: .4, g: .3, e: [[0, 0], [.05, 1], [.4, 0]] }); }, { v: 3, kaja: 2 });
ef('r_raudkratt', .6, -20, r => { r.kriuks({ d: .2, f: [[0, 60], [.2, 140]], L: [[1240, 1, 16], [2300, .8, 16]], g: .4 }); vihin(r, .1, .28, [400, 1800, 600], 2, .8); r.moodid(RAUD, { t: .26, g: .7, m: .7, tc: .0002, kT: .8 }); }, { v: 3 });
ef('aur', 1.5, -16, r => { r.myra({ l: 'hp', f: 1700, d: 1.4, g: 1, e: [[0, 0], [.04, 1], [.5, .8], [1.4, 0]] }).myra({ f: [[0, 700], [.2, 1500], [1.3, 500]], q: 1, d: 1.4, g: 1, e: [[0, 0], [.04, 1], [.6, .6], [1.4, 0]] }).siin({ d: .8, f: [[0, 1500], [.1, 2100], [.8, 1700]], g: .1, h: [1, .3], e: [[0, 0], [.1, 1], [.8, 0]] }); myts(r, 0, 140, 60, .2, .8); }, { kaja: 2 });
ef('x_raudkratt', 1.7, -17, r => { for (let i = 0; i < 9; i++) r.moodid(RAUD, { t: .02 + Math.pow(i / 9, 1.4) * 1.1, g: 1 - i * .07, m: r.rnd.v(.36, 1.1), kT: .9, tc: .0003 }); r.myra({ l: 'hp', f: 1900, d: .7, g: .6, e: [[0, 0], [.03, 1], [.7, 0]] }); myts(r, .3, 150, 52, .24, 1); });
ef('h_soekoll', 1.3, -23, r => { r.haal({ d: 1.1, f: [[0, 64], [.4, 86], [1.1, 52]], v: [[0, 'o'], [.4, 'A'], [1.1, 'u']], koor: .8, kare: .9, ohk: 1.2, haalt: .45, toon: 1700, g: .7, e: [[0, 0], [.2, 1], [1.1, 0]] }).terad({ d: 1.1, n: 80, f: [1600, 7500], k: [.002, .009], g: 1.3 }).myra({ d: 1.2, l: 'hp', f: 3200, g: .22, e: [[0, 0], [.4, 1], [1.2, 0]], am: [18, .7] }); }, { v: 2 });
ef('r_soekoll', .8, -20, r => { r.myra({ l: 'lp', f: [[0, 500], [.3, 2600], [.7, 500]], g: 1, e: [[0, 0], [.3, 1], [.75, 0]], am: [19, .5] }).terad({ d: .7, n: 34, f: [1300, 6000], k: [.002, .01], g: .6 }).haal({ d: .5, f: [[0, 80], [.3, 118], [.5, 90]], v: 'A', koor: .82, kare: .9, ohk: .9, g: .5, e: [[0, 0], [.25, 1], [.5, 0]] }); }, { v: 2 });
ef('x_soekoll', 1.4, -18, r => { r.myra({ l: 'hp', f: 2200, d: 1.1, g: .7, e: [[0, 0], [.04, 1], [.4, .5], [1.1, 0]] }).terad({ d: .9, n: 60, j: 'exp', f: [600, 4200], k: [.006, .03], g: .8 }).myra({ l: 'lp', f: [[0, 2400], [.6, 260]], k: .5, g: .8 }); myts(r, .06, 150, 50, .26, 1); });
const raudkriiks = (r, t, d, F, g) => r.kriuks({ t, d, f: F, L: [[910, 1, 22], [1730, .9, 24], [2620, .8, 20], [4100, .5, 18]], g: g || .7, e: [[0, 0], [d * .15, 1], [d * .8, .8], [d, 0]] });
ef('h_rauauss', 1.2, -23, r => { raudkriiks(r, 0, .9, [[0, 34], [.4, 110], [.9, 48]], 1); r.myra({ d: 1.1, l: 'lp', f: 300, g: .8, e: [[0, 0], [.4, 1], [1.1, 0]], am: [14, .6] }); }, { v: 2 });
ef('r_rauauss', .6, -20, r => { raudkriiks(r, 0, .24, [[0, 70], [.24, 160]], .8); r.moodid(RAUD, { t: .22, g: 1, m: .66, tc: .0002 }).moodid(LUU, { t: .22, g: .6, tc: .0002 }); }, { v: 2 });
ef('kaevub', 1, -20, r => { r.myra({ l: 'lp', f: [[0, 260], [.8, 900]], g: 1.2, e: [[0, .2], [.8, 1], [1, 0]], am: [19, .5] }).terad({ d: .9, n: 40, f: [400, 2400], k: [.006, .02], g: .5 }); raudkriiks(r, .2, .7, [[0, 26], [.7, 70]], .4); }, { v: 2 });
ef('tous', 1.1, -15, r => { myts(r, 0, 170, 44, .4, 1.5); r.myra({ f: 500, f2: 200, q: .7, k: .26, g: 1 }).moodid(RAUD, { t: .03, g: .7, m: .6, kT: 1.2, tc: .0003 }).terad({ t: .02, d: .7, n: 44, j: 'exp', f: [500, 3400], k: [.006, .022], g: .6 }).kyllasta(1.9); });
ef('x_rauauss', 1.6, -18, r => { raudkriiks(r, 0, 1, [[0, 190], [1, 18]], 1); for (let i = 0; i < 5; i++) r.moodid(RAUD, { t: .3 + i * .19, g: .7 - i * .08, m: .55 + i * .08, tc: .0003 }); myts(r, .5, 140, 48, .3, 1); });
const raudkumin = (r, t, d, f, g, e) => { for (const [k, a] of [[1, 1], [1.004, .8], [1.504, .5], [1.98, .6], [2.76, .4], [3.51, .28], [4.22, .24], [5.41, .14]]) r.siin({ t, d, f: Array.isArray(f) ? f.map(q => [q[0], q[1] * k]) : f * k, g: g * a * .4, e, faas: r.rnd() * 6 }); return r; };
ef('h_kild', 1.6, -26, r => { raudkumin(r, 0, 1.5, 233, 1, [[0, 0], [.7, 1], [1.5, 0]]); r.vobele(5.2, .35); }, { v: 2, kaja: 3 });
ef('laeb_kild', 1.2, -22, r => { raudkumin(r, 0, 1.15, [[0, 165], [1.1, 415]], 1, [[0, 0], [1.05, 1], [1.15, 0]]); r.myra({ d: 1.15, f: [[0, 800], [1.1, 4800]], q: 3, g: .3, e: [[0, 0], [1.05, 1], [1.15, 0]] }); });
ef('kiir', .8, -16, r => { r.saag({ d: .6, f: [[0, 415], [.6, 196]], lp: [[0, 6500], [.6, 900]], q: 1.4, g: .6, k: .55 }).saag({ d: .6, f: [[0, 419], [.6, 197]], lp: [[0, 6500], [.6, 900]], q: 1.4, g: .5, k: .55 }).myra({ l: 'hp', f: 2400, d: .5, g: .6, k: .4, am: [66, .7] }); myts(r, 0, 210, 70, .2, 1); r.kyllasta(1.6); }, { v: 2, kaja: 2 });
ef('x_kild', 1.3, -19, r => { r.moodid(KELL.map(q => [q[0] * 466, q[1], q[2] * .22, 3]), { g: .8, tc: .0002 }).terad({ d: .7, n: 40, j: 'exp', f: [1500, 8800], k: [.02, .16], m: [1, 1.504], g: .7 }).myra({ l: 'hp', f: 2600, k: .05, d: .12, g: .6 }); myts(r, 0, 220, 70, .16, .8); }, { kaja: 2 });
/* Nimetu: ainult hingetõmme, mis jääb pooleli */
ef('h_nimetu', 1.1, -29, r => { kopsud(r, 0, .95, [[0, 900], [.9, 1900]], 1.7, 1, [[0, 0], [.8, 1], [.95, 0]]); kopsud(r, 0, .95, [[0, 2400], [.9, 3600]], 2.4, .4, [[0, 0], [.85, 1], [.95, 0]]); }, { v: 4, kaja: 2, vaheldus: .1 });
ef('r_nimetu', .7, -25, r => { kopsud(r, 0, .6, [[0, 700], [.55, 2300]], 1.5, 1, [[0, 0], [.54, 1], [.6, 0]]); }, { v: 3, vaheldus: .1 });
ef('x_nimetu', 1.4, -24, r => { r.haal({ d: 1.3, f: 150, v: [[0, 'a'], [.4, 'o'], [1.3, 'u']], haalt: .06, ohk: 1.2, koor: 1.05, e: [[0, 0], [.1, 1], [1.3, 0]] }).siin({ t: .2, d: 1.1, f: [[0, 392], [1.1, 440]], g: .05, vib: [5, .1], e: [[0, 0], [.5, 1], [1.1, 0]] }); }, { v: 2, kaja: 3 });
/* Sulevaht: kivi, mis liigub vastu tahtmist */
const kivikrigin = (r, t, d, g) => r.myra({ t, d, f: [[0, 240], [d * .6, 420], [d, 220]], q: 1, g: g, e: [[0, 0], [d * .2, 1], [d * .85, .9], [d, 0]], am: [31, .85] }).terad({ t, d, n: Math.round(d * 60), f: [500, 2600], k: [.004, .014], g: g * .6 });
ef('h_sulevaht', 1.4, -23, r => { kivikrigin(r, 0, 1.2, 1); myts(r, 1.1, 120, 52, .2, .9); }, { v: 2 });
ef('r_sulevaht', 1.1, -21, r => { kivikrigin(r, 0, .95, 1); vihin(r, .6, .44, [160, 520, 180], 1, .9); });
ef('kivi_laks', .8, -15, r => { myts(r, 0, 180, 42, .34, 1.5); r.myra({ f: 900, f2: 300, q: .6, k: .1, g: 1 }).moodid([[420, .6, .1], [770, .5, .07], [1340, .4, .05]], { tc: .0005 }).terad({ t: .02, d: .55, n: 40, j: 'exp', f: [600, 3800], k: [.005, .018], g: .6 }).kyllasta(1.9); }, { v: 3 });
ef('x_sulevaht', 2, -17, r => { kivikrigin(r, 0, .7, .8); for (let i = 0; i < 5; i++) { const t = .4 + i * .2 + r.rnd() * .06; myts(r, t, 170, 50, .2, 1.2 - i * .16); r.myra({ t, f: 1100, q: .6, k: .06, g: .6 }); } r.terad({ t: .4, d: 1.3, n: 70, j: 'exp', f: [500, 3600], k: [.005, .02], g: .6 }); });
/* ---------- Bossid ---------- */
RYHM = 'boss';
const labidas = (r, t, g) => r.myra({ t, d: .34, f: [[0, 1500], [.3, 3300]], q: 1.4, g: .8 * g, e: [[0, 0], [.05, 1], [.3, .7], [.34, 0]], am: [57, .4] }).moodid(RAUD, { t: t + .02, g: .3 * g, m: .62, kT: .7, tc: .0003 });
ef('h_labidamees', 2.6, -16, r => { labidas(r, 0, .8); for (const [m, g] of [[1, 1], [.5, .6]]) r.haal({ t: .35, d: 2.1, f: [[0, 104 * m], [.6, 138 * m], [2.1, 70 * m]], v: [[0, 'o'], [.6, 'a'], [1.4, 'o'], [2.1, 'u']], koor: .86, kare: .55, ohk: .5, toon: 1900, g, e: [[0, 0], [.4, 1], [1.2, .8], [2.1, 0]] }); r.kyllasta(1.3); }, { kaja: 3 });
ef('r_labidamees', 1, -18, r => { r.haal({ d: .7, f: [[0, 112], [.3, 156], [.7, 88]], v: [[0, 'o'], [.3, 'a'], [.7, 'O']], koor: .88, kare: .6, ohk: .5, toon: 2400, g: .9, e: [[0, 0], [.2, 1], [.7, 0]] }); vihin(r, .4, .44, [220, 900, 280], 1.2, 1); }, { v: 2 });
ef('kaevab', .9, -20, r => { labidas(r, 0, 1); myts(r, .36, 130, 60, .14, .7); r.terad({ t: .38, d: .4, n: 34, j: 'exp', f: [500, 2400], k: [.006, .02], g: .6 }); }, { v: 2 });
ef('h_ussikuningas', 2.6, -16, r => { sisin(r, 0, 2.3, 3900, 1, [11, .4]); r.myra({ d: 2.3, f: [[0, 700], [.8, 1500], [2.3, 600]], q: 1, g: .8, e: [[0, 0], [.4, 1], [2.3, 0]] }); urin(r, .1, 2, 48, .7, .9, 'o'); r.terad({ t: .2, d: 1.9, n: 90, f: [1700, 4400], k: [.004, .012], g: .5 }).kyllasta(1.3); }, { kaja: 3 });
ef('r_ussikuningas', .9, -17, r => { sisin(r, 0, .6, 4300, 1); urin(r, 0, .7, 68, .74, .8, [[0, 'o'], [.2, 'A'], [.7, 'o']]); vihin(r, .3, .4, [260, 1300, 300], 1.2, .9); }, { v: 2 });
ef('h_suurtamm', 3.2, -16, r => { kriuks(r, 0, 1.5, [[0, 9], [.8, 34], [1.5, 15]], .62, 1); kriuks(r, 1.2, 1.4, [[0, 14], [1.4, 60]], .8, .8); for (const [m, g] of [[1, 1], [1.5, .5]]) r.haal({ t: .3, d: 2.6, f: [[0, 52 * m], [1, 66 * m], [2.6, 44 * m]], v: [[0, 'u'], [1, 'o'], [2.6, 'u']], koor: .72, kare: .6, ohk: .7, toon: 1100, g, e: [[0, 0], [.8, 1], [2.6, 0]] }); r.kyllasta(1.4); }, { kaja: 3 });
ef('r_suurtamm', 1.2, -17, r => { kriuks(r, 0, .8, [[0, 18], [.8, 88]], .7, 1); vihin(r, .4, .6, [150, 620, 170], .9, 1.1); r.terad({ t: .5, d: .5, n: 40, f: [1600, 5200], k: [.003, .012], myra: 1, g: .4 }); }, { v: 2 });
ef('h_tuhaparun', 2.2, -16, r => { for (let i = 0; i < 4; i++) { const t = i * .24, f = 122 - i * 6; r.haal({ t, d: .22, f: [[0, f * 1.12], [.22, f * .86]], v: [[0, 'a'], [.22, 'A']], koor: .94, kare: .3, ohk: .35, toon: 3200, g: 1 - i * .12, e: [[0, 0], [.03, 1], [.12, .7], [.22, 0]] }); } r.vobele(172, .5); r.moodid(RAUD, { t: 1, g: .6, m: .5, kT: 2, tc: .0004 }).haal({ t: 1.05, d: 1, f: [[0, 118], [1, 86]], v: [[0, 'o'], [1, 'u']], koor: .9, kare: .4, ohk: .5, g: .5, toon: 1800, e: [[0, 0], [.1, 1], [1, 0]] }); }, { kaja: 3 });
ef('r_tuhaparun', .8, -18, r => { vihin(r, .1, .3, [1100, 3600, 1600], 3.4, .8); r.moodid([[1864, .6, .6, 3], [2960, .5, .5, 4], [4435, .4, .36]], { t: .14, g: .4, a: .01 }).haal({ d: .3, f: [[0, 130], [.1, 176], [.3, 120]], v: 'a', koor: .94, kare: .4, ohk: .4, toon: 3000, g: .5, e: [[0, 0], [.05, 1], [.3, 0]] }); }, { v: 3 });
ef('h_vanapaike', 4, -15, r => { raudkumin(r, 0, 3.8, [[0, 73], [1.4, 82], [3.8, 65]], 1.3, [[0, 0], [1.1, 1], [2.4, .8], [3.8, 0]]); for (const [m, g, k] of [[1, 1, .8], [2, .5, .9], [1.5, .4, .85]]) r.haal({ t: .3, d: 3.3, f: [[0, 65 * m], [1.2, 82 * m], [3.3, 58 * m]], v: [[0, 'u'], [1.1, 'o'], [2, 'a'], [3.3, 'u']], koor: k, kare: .5, ohk: .6, toon: 1500, g, e: [[0, 0], [1, 1], [2.2, .8], [3.3, 0]] }); r.myra({ d: 3.6, f: [[0, 300], [1.4, 900], [3.6, 240]], q: 1.2, g: .5, e: [[0, 0], [1.2, 1], [3.6, 0]] }).kyllasta(1.5); }, { kaja: 3 });
ef('r_vanapaike', 1.3, -17, r => { raudkumin(r, 0, 1.2, [[0, 98], [.8, 147], [1.2, 110]], 1.2, [[0, 0], [.8, 1], [1.2, 0]]); r.haal({ d: 1.1, f: [[0, 73], [.7, 110], [1.1, 82]], v: [[0, 'u'], [.7, 'a'], [1.1, 'o']], koor: .8, kare: .7, ohk: .7, toon: 1800, g: .8, e: [[0, 0], [.7, 1], [1.1, 0]] }); });
ef('h_vari', 1.6, -20, r => { r.haal({ d: 1.3, f: [[0, 96], [.6, 140], [1.3, 118]], v: [[0, 'u'], [.6, 'a'], [1.3, 'e']], koor: 1, kare: .3, ohk: 1, haalt: .6, toon: 2200, e: [[0, .1], [.9, 1], [1.3, 0]] }); sosin(r, .2, 1.1, [[0, 'a'], [.5, 'i'], [1.1, 'e']], .6); r.tagurpidi(); }, { v: 2, kaja: 3 });
ef('r_vari', .6, -20, r => { vihin(r, .05, .32, [600, 2600, 900], 2.4, .8); r.haal({ d: .4, f: [[0, 110], [.4, 160]], v: 'a', haalt: .4, ohk: 1, g: .6, e: [[0, 0], [.3, 1], [.4, 0]] }); }, { v: 2 });
ef('nimega_algus', 2.4, -17, r => { for (const [t, g] of [[0, 1], [.21, .7], [.42, 1.1]]) myts(r, t, 190, 50, .4, 1.4 * g); r.kyllasta(1.7).saag({ t: .42, d: 1.9, f: [[0, noot(45) * .96], [.12, noot(45)], [1.9, noot(45) * .985]], lp: [[0, 300], [.2, 1500], [1.9, 500]], q: 1.1, g: .5, e: [[0, 0], [.1, 1], [1, .7], [1.9, 0]] }).saag({ t: .42, d: 1.9, f: noot(52), lp: [[0, 300], [.25, 1300], [1.9, 450]], q: 1.1, g: .3, e: [[0, 0], [.14, 1], [1, .7], [1.9, 0]] }).moodid(RAUD, { t: .42, g: .3, m: .5, kT: 2, tc: .0006 }); }, { kaja: 3, vaheldus: 0 });
ef('boss_jark', 2.4, -13, r => { myts(r, 0, 220, 34, .9, 1.8); r.moodid(RAUD, { g: .7, m: .4, kT: 3, tc: .0006 }).myra({ l: 'lp', f: [[0, 5200], [.2, 1400], [1.8, 200]], k: 1.3, g: 1 }).terad({ t: .05, d: 1.5, n: 60, j: 'exp', f: [400, 3200], k: [.006, .03], g: .5 }); for (const [m, g] of [[1, 1], [1.06, .8], [1.414, .6], [2, .4]]) r.haal({ t: .05, d: 2, f: [[0, 98 * m], [2, 87 * m]], v: [[0, 'a'], [2, 'o']], koor: .95, ohk: .2, toon: 2400, g: g * .4, e: [[0, 0], [.08, 1], [1, .6], [2, 0]] }); r.kyllasta(2.2); }, { kaja: 3, vaheldus: .01 });
ef('boss_surm', 5, -13, r => { myts(r, 0, 200, 30, 1.2, 2); r.myra({ l: 'lp', f: [[0, 7000], [.2, 1600], [3, 160]], k: 2.2, g: 1.2 }).terad({ t: .1, d: 2.6, n: 90, j: 'exp', f: [300, 3000], k: [.008, .04], g: .5 }).kyllasta(2.4); kell(r, noot(38), { t: .5, g: .5 }); for (const m of [50, 57, 62, 69]) r.haal({ t: .6, d: 4, f: noot(m), v: [[0, 'o'], [1.4, 'a'], [4, 'o']], koor: 1, ohk: .16, vib: [4.6, .14], toon: 1900, g: .16, e: [[0, 0], [1.2, 1], [2.6, .7], [4, 0]] }); }, { kaja: 3, vaheldus: 0 });
ef('eliit_surm', 2, -17, r => { myts(r, 0, 190, 40, .5, 1.4); r.myra({ l: 'lp', f: [[0, 3600], [.9, 220]], k: .8, g: .8 }).kyllasta(1.8); kell(r, noot(57), { t: .02, g: .45 }); [69, 74, 76].forEach((m, i) => kannel(r, m, { t: .1 + i * .09, g: .45, T: 1.6 })); }, { kaja: 3 });
/* Tõeline nimi: kivi murdub, koor vastab; vale nimi: ainult tühi mütsatus ja vaikus */
ef('nimi_oige', 4.4, -13, r => { myts(r, 0, 230, 36, .8, 1.8); r.moodid(RAUD, { g: .8, m: .5, kT: 3, tc: .0004 }).myra({ l: 'hp', f: 2300, k: .05, d: .12, g: .8 }).terad({ d: 1, n: 60, j: 'exp', f: [900, 6500], k: [.008, .05], g: .6 }).kyllasta(2); kell(r, noot(57), { t: .02, g: .7 }); for (const [m, g] of [[45, 1], [52, .8], [57, .7], [62, .5], [64, .4]]) r.haal({ t: .1, d: 3.6, f: [[0, noot(m)], [3.6, noot(m)]], v: [[0, 'o'], [.6, 'a'], [3.6, 'o']], koor: 1, ohk: .16, vib: [4.7, .15], toon: 2300, g: g * .3, e: [[0, 0], [.4, 1], [2, .7], [3.6, 0]] }); }, { kaja: 3, vaheldus: 0 });
ef('nimi_vale', 1.2, -19, r => { myts(r, 0, 120, 50, .5, 1.3); r.myra({ l: 'lp', f: [[0, 700], [.8, 120]], k: .6, g: .6 }).siin({ d: 1, f: [[0, 110], [1, 103.8]], h: [1, .5, .3, .2], g: .3, k: .9 }).siin({ d: 1, f: [[0, 116.5], [1, 110]], h: [1, .5, .3, .2], g: .3, k: .9 }); }, { kaja: 2, vaheldus: 0 });
/* Keegi hüüab. Kaks poolt; mängija valib kõrguse piirkonna helistiku järgi (alus on noot 50). */
RYHM = 'hyyd';
ef('hyyd1', 2.8, -22, r => hyyatus(r, 50, 0), { kaja: 3, vaheldus: 0, hz: MADAL }); ef('hyyd2', 2.8, -22, r => hyyatus(r, 50, 1), { kaja: 3, vaheldus: 0, hz: MADAL });
ef('hyyd_suur', 3.4, -14, r => { hyyatus(r, 38, 0, { hulk: [[1, 1, .85], [1.01, .8, .9], [2, .8, .98], [2.015, .6, 1.06], [.5, .8, .8], [3, .3, 1.1]] }); raudkumin(r, .4, 2.6, noot(48), .8, [[0, 0], [.3, 1], [2.6, 0]]); r.kyllasta(1.5); }, { kaja: 3, vaheldus: 0 });

/* ==================== 6. LEID JA LIIDES ====================
   Haruldusaste on kuulda silmad kinni: 0 kolksatus · 1 üks keel · 2 kaks keelt üles · 3 karjakell ja kahehäälne kannel · 4 kannel, kelluke ja koor · 5 vaikus, siis kella löök, mis jääb helisema */
RYHM = 'leid';
const kolks = (r, t, g) => { r.moodid(PUU, { t, g: g * .8, m: 1.15, tc: .001 }).moodid(RAUD, { t: t + .004, g: g * .22, m: 1.25, kT: .35, tc: .0004 }); myts(r, t, 170, 86, .08, g * .7); return r; };
ef('kukkus_0', .4, -29, r => { kolks(r, 0, 1); kolks(r, .13, .4); }, { v: 3, vaheldus: .1 });
ef('kukkus_1', 1.5, -25, r => { kolks(r, 0, .7); kannel(r, 74, { t: .05, g: .9, T: 1.8 }); r.moodid([[noot(86), .3, .7, 1]], { t: .055, tc: .0004 }); kast(r); }, { vaheldus: .01, kaja: 2 });
ef('kukkus_2', 1.9, -22.5, r => { kolks(r, 0, .8); kannel(r, 74, { t: .05, g: .8, T: 2 }); kannel(r, 81, { t: .17, g: .9, T: 2 }); r.moodid([[noot(93), .3, .8, 1.5], [noot(86), .25, .8, 1]], { t: .175, tc: .0003 }).terad({ t: .2, d: .7, n: 9, f: [3000, 7000], k: [.08, .22], g: .1 }); kast(r); }, { vaheldus: .01, kaja: 2 });
const karjakell = (r, t, f, g) => r.moodid([[f, 1, .5, 2], [f * 1.48, .8, .42], [f * 2.31, .5, .26], [f * 3.4, .35, .16], [f * 4.9, .2, .1]], { t, g, tc: .0005 }).moodid(PUU, { t, g: g * .2, m: 2, tc: .0005 });
ef('kukkus_3', 2.3, -19.5, r => { kolks(r, 0, .8); karjakell(r, .03, 587, .5); karjakell(r, .21, 587, .28); [[69, .12], [73, .12], [76, .26], [81, .26], [78, .4], [85, .4]].forEach(([m, t]) => kannel(r, m, { t, g: .62, T: 2 })); kast(r); }, { vaheldus: .01, kaja: 2 });
ef('kukkus_4', 3.4, -16.5, r => { kolks(r, 0, 1); myts(r, 0, 170, 60, .3, .8); [57, 64, 69, 73, 76, 81, 85, 88].forEach((m, i) => kannel(r, m, { t: .06 + i * .042, g: .6, T: 2.8 })); kast(r); r.moodid([[noot(81), .5, 1.8, .9], [noot(93), .4, 1.4, 1.6], [noot(97), .25, 1, 2.2], [noot(100), .2, .9]], { t: .42, g: .5, tc: .0003 }).terad({ t: .4, d: 1.4, n: 18, f: [2800, 8000], k: [.1, .3], g: .13 }); for (const [m, g] of [[57, 1], [64, .7], [69, .6], [73, .4]]) r.haal({ t: .3, d: 2.6, f: noot(m), v: [[0, 'u'], [.6, 'o'], [2.6, 'u']], koor: 1.02, ohk: .15, vib: [4.8, .14], toon: 1700, g: g * .2, e: [[0, 0], [.6, 1], [1.5, .7], [2.6, 0]] }); }, { vaheldus: 0, kaja: 3 });
/* Taevaraud: kell on rauast, mitte pronksist, seepärast on ülemhelid laiali ja pikad; motiivi kaks esimest nooti kostavad kella seest */
ef('kukkus_5', 8.5, -13.5, r => { myts(r, 0, 150, 40, .6, 1.3); r.moodid(RAUD, { g: .22, m: .46, kT: 2, tc: .0006 }); const f = noot(50); r.moodid([[f * .5, .5, 8, .3], [f, 1, 7.6, .45], [f * 1.19, .5, 6, .7], [f * 1.504, .55, 5.4, .6], [f * 2, .9, 5, .8], [f * 2.76, .42, 3.6, 1.2], [f * 3.02, .34, 3.2], [f * 3.51, .3, 2.6, 1.6], [f * 4.22, .24, 2.1], [f * 5.41, .16, 1.4], [f * 6.93, .1, .9]], { t: .01, g: .85, tc: .0012 }); r.moodid([[noot(69), .5, 3.4, .5], [noot(81), .2, 2.2, .9]], { t: 1.25, g: .32, a: .03 }).moodid([[noot(72), .5, 4.2, .5], [noot(84), .2, 2.6, .9]], { t: 1.85, g: .34, a: .03 }).terad({ t: .06, d: 3, n: 26, j: 'exp', f: [2400, 7600], k: [.12, .5], g: .1 }); for (const [m, g] of [[38, 1], [50, .7], [57, .5]]) r.haal({ t: .4, d: 5.6, f: noot(m), v: [[0, 'u'], [1.4, 'o'], [5.6, 'u']], koor: .96, ohk: .16, vib: [4.4, .1], toon: 1300, g: g * .2, e: [[0, 0], [1.4, 1], [3, .7], [5.6, 0]] }); }, { vaheldus: 0, kaja: 3 });
/* Taalrid, joogid, märgid, tooraine */
const TAALER = [[2890, 1, .3, 4], [4720, .7, .24, 6], [6930, .5, .17], [8850, .3, .1]];
const taaler = (r, t, g, m) => r.moodid(TAALER, { t, g, m: m || 1, tc: .00008 });
ef('kukkus_taaler', .7, -26, r => { [[0, 1], [.09, .6], [.16, .42], [.21, .3], [.25, .22], [.28, .16]].forEach(([t, g], i) => taaler(r, t, g, r.rnd.v(.9, 1.1))); r.moodid(PUU, { g: .3, m: 1.7, tc: .0006 }); }, { v: 3 });
ef('kukkus_jook', .6, -27, r => { r.moodid([[1980, 1, .16, 5], [3560, .6, .12], [5210, .35, .08]], { g: .8, tc: .0002 }).moodid([[1980, 1, .12], [3560, .6, .1]], { t: .12, g: .35, m: 1.03, tc: .0002 }).terad({ t: .05, d: .3, n: 7, f: [600, 1300], k: [.02, .05], tous: 1.4, g: .35 }); }, { v: 2 });
ef('kukkus_mark', 1.2, -24, r => { r.moodid(PUU, { g: 1, m: 1.7, tc: .0007 }).moodid(PUU, { t: .11, g: .45, m: 1.75, tc: .0007 }); kannel(r, 69, { t: .06, g: .5, T: 1.4 }); kannel(r, 76, { t: .06, g: .4, T: 1.4 }); kast(r); }, { vaheldus: .01, kaja: 2 });
ef('kukkus_tooraine', .6, -28, r => { r.moodid([[640, .8, .07], [1180, .7, .06], [2350, .5, .09, 6], [3990, .3, .08]], { tc: .0003 }).terad({ t: .03, d: .24, n: 10, j: 'exp', f: [1200, 4200], k: [.006, .03], g: .5 }); myts(r, 0, 170, 90, .06, .5); }, { v: 2 });
ef('korjas_taaler', .5, -25, r => { taaler(r, 0, .8, 1.06); taaler(r, .055, .7, 1.2); taaler(r, .1, .5, .96); r.terad({ d: .12, n: 14, f: [2200, 5200], k: [.003, .008], myra: 1, g: .14 }); }, { v: 4 });
ef('korjas_hulk', .9, -22, r => { for (let i = 0; i < 12; i++) taaler(r, i * .042 + r.rnd() * .02, r.rnd.v(.35, 1), r.rnd.v(.84, 1.24)); myts(r, .02, 180, 100, .06, .4); }, { v: 2 });
ef('korjas_jook', .5, -26, r => { r.moodid([[2140, 1, .14, 5], [3860, .6, .1], [5620, .3, .07]], { g: .8, tc: .0002 }).terad({ t: .02, d: .26, n: 8, f: [520, 1200], k: [.02, .05], tous: 1.5, g: .5 }); });
ef('korjas_mark', 1.4, -22, r => { r.moodid(PUU, { g: .6, m: 1.8, tc: .0006 }); [69, 76, 78, 81].forEach((m, i) => kannel(r, m, { t: .03 + i * .07, g: .6, T: 1.6 })); kast(r); }, { vaheldus: 0, kaja: 2 });
ef('korjas_tooraine', .5, -26, r => { r.moodid([[880, .8, .08], [1650, .7, .09], [3120, .5, .12, 7]], { tc: .0002 }).terad({ t: .02, d: .2, n: 9, f: [1500, 5200], k: [.006, .04], g: .5 }); }, { v: 2 });
ef('korjas_voti', 1.2, -22, r => { for (let i = 0; i < 4; i++) r.moodid([[2349, .8, .2, 5], [3951, .6, .16], [5920, .4, .1]], { t: i * .075, g: .8 - i * .12, m: r.rnd.v(.92, 1.1), tc: .0001 }); kannel(r, 62, { t: .34, g: .5, T: 1.4 }); kannel(r, 69, { t: .4, g: .5, T: 1.4 }); kast(r); }, { kaja: 2 });
RYHM = 'liides';
ef('klops', .09, -31, r => { r.moodid([[1240, .8, .025], [2150, .5, .02], [620, .6, .03]], { tc: .0004 }).myra({ f: 1800, q: .8, k: .01, d: .02, g: .2 }); }, { v: 2, kaja: 0, vaheldus: .03 });
ef('ava', .42, -28, r => { r.myra({ d: .22, f: [[0, 700], [.18, 1900]], q: 1.1, g: .6, e: [[0, 0], [.12, 1], [.22, 0]], am: [60, .3] }).moodid(PUU, { t: .16, g: .5, m: 1.5, tc: .0009 }); kannel(r, 62, { t: .17, g: .3, T: .5 }); }, { kaja: 0, vaheldus: .02 });
ef('sulge', .36, -29, r => { r.myra({ d: .2, f: [[0, 1700], [.2, 600]], q: 1.1, g: .6, e: [[0, 0], [.05, 1], [.2, 0]], am: [60, .3] }).moodid(PUU, { t: .14, g: .7, m: 1.2, tc: .0011 }); }, { kaja: 0, vaheldus: .02 });
ef('raud', .55, -26, r => { r.moodid(RAUD, { g: .7, m: 1.12, kT: .8, tc: .00025 }).moodid(RAUD, { t: .07, g: .35, m: 1.34, kT: .6, tc: .00025 }).myra({ d: .1, f: 2600, q: 1, k: .05, g: .2 }); myts(r, 0, 180, 110, .05, .3); }, { v: 2, kaja: 0 });
ef('riie', .34, -29, r => { r.myra({ d: .28, f: [[0, 1100], [.1, 2600], [.28, 1300]], q: .9, g: .8, e: [[0, 0], [.06, 1], [.13, .4], [.19, .9], [.28, 0]], am: [70, .4] }).myra({ d: .26, l: 'lp', f: 500, g: .3, e: [[0, 0], [.1, 1], [.26, 0]] }); }, { v: 3, kaja: 0 });
ef('ehe', .8, -27, r => { r.moodid([[2637, .8, .6, 2.4], [3951, .5, .5, 3], [5274, .35, .34], [7902, .2, .2]], { tc: .0001 }).moodid([[3136, .5, .5, 3], [6272, .2, .26]], { t: .07, g: .7, tc: .0001 }); }, { v: 2, kaja: 0 });
ef('taaler', .55, -26, r => { taaler(r, 0, .8, 1); taaler(r, .06, .7, 1.14); taaler(r, .11, .5, .9); taaler(r, .17, .35, 1.08); }, { v: 3, kaja: 0 });
ef('ei', .3, -26, r => { for (const t of [0, .11]) { myts(r, t, 150, 98, .07, t ? .8 : 1); r.moodid([[208, .8, .08], [311, .5, .06], [420, .4, .04]], { t, tc: .0014, g: t ? .8 : 1 }); } }, { kaja: 0, vaheldus: 0 });
ef('leid1', 1.1, -25, r => { [69, 76].forEach((m, i) => kannel(r, m, { t: i * .085, g: .8, T: 1.4 })); kast(r); }, { kaja: 2, vaheldus: 0 });
ef('leid2', 1.5, -23, r => { [69, 74, 78].forEach((m, i) => kannel(r, m, { t: i * .085, g: .8, T: 1.7 })); r.moodid([[noot(90), .3, .9, 1.4]], { t: .17, tc: .0003, g: .6 }); kast(r); }, { kaja: 2, vaheldus: 0 });
ef('leid3', 2.2, -21, r => { [62, 69, 73, 78, 81].forEach((m, i) => kannel(r, m, { t: i * .08, g: .7, T: 2 })); karjakell(r, .33, 587, .26); r.moodid([[noot(93), .3, 1, 1.6]], { t: .33, tc: .0003, g: .6 }); kast(r); }, { kaja: 2, vaheldus: 0 });
/* leid4: mälestus avaneb. Rauas on hääl: kumin, keeled ja hingetõmme enne esimest sõna */
ef('leid4', 3.6, -19, r => { raudkumin(r, 0, 3.4, noot(50), .7, [[0, 0], [.7, 1], [2, .6], [3.4, 0]]); [62, 69, 74, 77, 81].forEach((m, i) => kannel(r, m, { t: .34 + i * .13, g: .62, T: 2.4 })); r.haal({ t: .1, d: 1, f: 180, v: [[0, 'e'], [1, 'a']], haalt: 0, ohk: 1, g: .16, e: [[0, 0], [.5, 1], [.9, .2], [1, 0]] }); for (const [m, g] of [[50, 1], [57, .7]]) r.haal({ t: .7, d: 2.6, f: noot(m), v: [[0, 'u'], [1, 'o'], [2.6, 'u']], ohk: .18, vib: [4.6, .12], toon: 1500, g: g * .24, e: [[0, 0], [.8, 1], [1.7, .7], [2.6, 0]] }); kast(r); }, { kaja: 3, vaheldus: 0 });
/* leid5: nimi on koos. Hüüdemotiiv tervikuna: kell küsib, koor küsib kaasa, vastust ei tule */
ef('leid5', 5, -17, r => { const N = [[69, .02], [72, .42], [69, 1.2], [67, 1.6]]; for (const [m, t] of N) { kell(r, noot(m), { t, g: .36 }); kannel(r, m - 12, { t, g: .6, T: 2.6 }); kannel(r, m, { t: t + .012, g: .5, T: 2.4 }); } for (const [k, s] of [[0, 0], [1, 1.18]]) for (const [o, g] of [[-12, 1], [-24, .7], [0, .35]]) { const a = noot(N[k * 2][0] + o), b = noot(N[k * 2 + 1][0] + o), d = k ? 3.2 : 1.1; r.haal({ t: s, d, f: [[0, a], [.38, a], [.46, b], [d, b]], v: [[0, 'e'], [.36, 'e'], [.52, 'a'], [d, 'o']], ohk: .18, vib: [4.7, .14], toon: 2100, g: g * .34, e: k ? [[0, 0], [.1, .8], [.36, .6], [.42, .2], [.6, 1], [1.4, .7], [d, 0]] : [[0, 0], [.1, .8], [.36, .6], [.42, .2], [.56, 1], [d, 0]] }); } r.siin({ d: 4.6, f: noot(50), h: [1, .5, .3, .15], g: .1, e: [[0, 0], [.6, 1], [3, .7], [4.6, 0]] }); kast(r); }, { kaja: 3, vaheldus: 0 });

/* Sepikoda ja Ell. Nimed on valmis liidese jaoks: H.ui('karast_' + tulemus), H.ui('sepp_' + töö), H.ui('aratund'), H.ui('side'). */
const susin = (r, t, d, g) => r.myra({ t, l: 'hp', f: 2300, d, g, e: [[0, 0], [.03, 1], [d * .35, .55], [d, 0]] }).myra({ t, d: d * .8, f: [[0, 700], [d * .3, 1700], [d * .8, 600]], q: 1, g: g * .6, e: [[0, 0], [.03, 1], [d * .8, 0]] }).terad({ t: t + .05, d: d * .8, n: 24, f: [320, 1400], k: [.015, .05], tous: 1.4, g: g * .5 });
const sepalook = (r, t, g, m) => { r.moodid([[1184, 1, .6, 1.5], [2310, .7, .5, 2], [3725, .5, .36], [5170, .35, .26]], { t, g, m: m || 1, tc: .00025 }).myra({ t, l: 'hp', f: 3800, k: .012, d: .03, g: g * .4 }).terad({ t, d: .18, n: 8, j: 'exp', f: [3500, 8500], k: [.003, .01], g: g * .4 }); return myts(r, t, 190, 96, .07, g * .7); };
ef('sepp', 1.3, -22, r => { sepalook(r, 0, 1); sepalook(r, .3, .45, 1.03); sepalook(r, .46, .9, .98); }, { v: 2, kaja: 1, vaheldus: .02 });
ef('karast_taevaraud', 4.6, -17, r => { susin(r, 0, 1, .8); const f = noot(50); r.moodid([[f, 1, 4, .5], [f * 1.504, .5, 3, .7], [f * 2, .9, 3, .8], [f * 2.76, .45, 2.2, 1.2], [f * 3.51, .3, 1.7], [f * 4.22, .24, 1.3], [f * 5.41, .16, .9]], { t: .95, g: .8, tc: .0011 }); [62, 69, 74, 78, 81].forEach((m, i) => kannel(r, m, { t: 1.05 + i * .07, g: .4, T: 2.4 })); for (const [m, g] of [[50, 1], [57, .7]]) r.haal({ t: 1.1, d: 3, f: noot(m), v: [[0, 'u'], [.9, 'o'], [3, 'u']], ohk: .16, vib: [4.6, .12], toon: 1600, g: g * .16, e: [[0, 0], [.6, 1], [1.8, .7], [3, 0]] }); }, { kaja: 3, vaheldus: 0 });
ef('karast_vaikus', 1.7, -22, r => { susin(r, 0, 1.1, .8); r.moodid(RAUD, { t: 1.15, g: .5, m: .7, kT: .35, tc: .0006 }); myts(r, 1.15, 150, 70, .1, .9); }, { kaja: 1, vaheldus: 0 });
ef('karast_needus', 3.2, -18, r => { susin(r, 0, 1, .8); for (const [m, g] of [[50, 1], [51, .8], [56, .5]]) r.siin({ t: .9, d: 2.2, f: [[0, noot(m)], [2.2, noot(m) * .84]], h: [1, .6, .4, .25, .15], g: g * .22, e: [[0, 0], [.02, 1], [.9, .5], [2.2, 0]] }); r.moodid(RAUD, { t: .9, g: .5, m: .55, kT: 1.8, tc: .0004 }); r.haal({ t: 1.1, d: 1.6, f: 150, v: [[0, 'u'], [.4, 'i'], [.8, 'a'], [1.6, 'u']], haalt: .1, ohk: 1.3, g: .35, e: [[0, 0], [.5, 1], [.7, .3], [1, 1], [1.6, 0]] }); }, { kaja: 3, vaheldus: 0 });
ef('sepp_sulata', 1.6, -23, r => { r.myra({ l: 'lp', f: [[0, 300], [.5, 1100], [1.4, 350]], g: 1, e: [[0, 0], [.4, 1], [1.4, 0]], am: [9, .4] }).terad({ t: .2, d: 1, n: 30, f: [1400, 5200], k: [.003, .01], g: .6 }); mulin(r, .7, .7, 12, .8); r.moodid(RAUD, { t: .02, g: .4, m: .9, kT: .4, tc: .0004 }); }, { vaheldus: .02 }); ef('sepp_taienda', 1.5, -22, r => { sepalook(r, 0, .8, .9); sepalook(r, .26, .9, .96); sepalook(r, .52, 1, 1.02); r.moodid([[noot(81), .5, .8, 1.2]], { t: .56, g: .3, tc: .0003 }); }, { vaheldus: .01 });
ef('sepp_koo', 1.1, -26, r => { for (let i = 0; i < 7; i++) r.moodid(PUU, { t: i * .11 + (i % 2) * .02, g: .5 + (i % 2) * .3, m: 2.6 + (i % 2) * .3, kT: .5, tc: .0004 }); r.myra({ d: .9, f: [[0, 1500], [.9, 2600]], q: .9, g: .35, e: [[0, 0], [.2, 1], [.9, 0]], am: [9, .7] }); kannel(r, 74, { t: .78, g: .4, T: .9 }); }, { vaheldus: .02 }); ef('sepp_avaPesa', .9, -22, r => { r.moodid(RAUD, { g: .5, m: 1.5, kT: .3, tc: .0002 }); sepalook(r, .2, 1, 1.12); r.moodid([[1760, .7, .5, 3]], { t: .22, g: .4, tc: .0002 }); }, { vaheldus: .02 });
ef('sepp_paneMark', 1.2, -23, r => { r.moodid(PUU, { g: .8, m: 1.8, tc: .0007 }).moodid(RAUD, { t: .1, g: .5, m: 1.1, kT: .5, tc: .0003 }); kannel(r, 69, { t: .14, g: .6, T: 1.3 }); kannel(r, 76, { t: .2, g: .5, T: 1.3 }); }, { vaheldus: 0 }); ef('sepp_votaMark', .7, -25, r => { r.kriuks({ d: .24, f: [[0, 50], [.24, 110]], L: [[900, 1, 14], [1850, .7, 14]], g: .5 }).moodid(PUU, { t: .26, g: .9, m: 1.6, tc: .0008 }); }, { vaheldus: .02 });
ef('sepp_votaKiri', .9, -26, r => { r.myra({ d: .7, f: [[0, 1100], [.7, 3600]], q: 1.4, g: .8, e: [[0, 0], [.2, 1], [.7, 0]], am: [26, .7] }); kannel(r, 71, { t: .56, g: .4, T: .6 }); }, { vaheldus: .02 }); ef('sepp_paneKiri', 1.1, -25, r => { r.myra({ d: .6, f: [[0, 3200], [.6, 1300]], q: 1.4, g: .7, e: [[0, 0], [.15, 1], [.6, 0]], am: [24, .7] }); [71, 74, 78].forEach((m, i) => kannel(r, m, { t: .34 + i * .09, g: .45, T: 1 })); }, { vaheldus: .02 });
/* Ell tunneb ära: lõng jookseb sõrmede vahelt, siis nimi. Side: kaks keelt, kumbki oma kohast, jõuavad samale noodile. */
ef('aratund', 2.2, -21, r => { r.myra({ d: .5, f: [[0, 1300], [.5, 2700]], q: 1, g: .3, e: [[0, 0], [.25, 1], [.5, 0]], am: [22, .6] }); r.haal({ t: .2, d: 1.4, f: [[0, noot(62)], [.3, noot(62)], [.4, noot(66)], [1.4, noot(66)]], v: 'm', koor: 1.1, ohk: .08, vib: [5, .2], toon: 1400, g: .4, e: [[0, 0], [.2, 1], [1, .6], [1.4, 0]] }); [62, 69, 78].forEach((m, i) => kannel(r, m, { t: .3 + i * .14, g: .65, T: 1.8 })); kast(r); }, { kaja: 2, vaheldus: 0 });
ef('side', 3, -20, r => { kannel(r, 62, { t: 0, g: .8, T: 2 }); kannel(r, 81, { t: .12, g: .6, T: 1.8 }); kannel(r, 66, { t: .34, g: .7, T: 2 }); kannel(r, 78, { t: .46, g: .6, T: 1.8 }); for (const m of [62, 74, 74, 86]) kannel(r, m, { t: .72, g: .55, T: 2.6 }); r.moodid([[noot(86), .4, 1.6, 1.1], [noot(93), .25, 1.2, 1.7]], { t: .74, g: .5, tc: .0003 }); r.haal({ t: .7, d: 2.2, f: noot(62), v: [[0, 'u'], [.6, 'o'], [2.2, 'u']], ohk: .16, vib: [4.8, .14], toon: 1700, g: .22, e: [[0, 0], [.5, 1], [1.4, .7], [2.2, 0]] }); kast(r); }, { kaja: 3, vaheldus: 0 });

/* ---------- Asjad maailmas ---------- */
RYHM = 'asi';
ef('kirst_ava', 1, -22, r => { r.moodid(RAUD, { g: .6, m: .9, kT: .4, tc: .0003 }).moodid(PUU, { t: .02, g: .5, m: .9, tc: .001 }); kriuks(r, .12, .6, [[0, 26], [.3, 58], [.6, 40]], 1.1, .8); r.moodid(PUU, { t: .74, g: .8, m: .75, tc: .0013 }); myts(r, .74, 150, 76, .1, .6); }, { v: 2 });
ef('kirst_suur_ava', 1.9, -19, r => { r.moodid(RAUD, { g: .8, m: .6, kT: .8, tc: .0004 }).moodid(RAUD, { t: .14, g: .5, m: .8, kT: .5, tc: .0003 }); kriuks(r, .24, 1, [[0, 14], [.5, 42], [1, 24]], .8, 1); r.moodid(PUU, { t: 1.22, g: 1, m: .55, kT: 1.4, tc: .0015 }); myts(r, 1.22, 150, 54, .2, 1.1); [62, 69, 74, 81].forEach((m, i) => kannel(r, m, { t: 1.2 + i * .05, g: .3, T: 1.2 })); }, { kaja: 2 });
ef('uks_ava', 1.3, -22, r => { r.moodid(RAUD, { g: .5, m: .8, kT: .3, tc: .0003 }); kriuks(r, .06, .95, [[0, 18], [.4, 50], [.95, 30]], .9, 1); r.moodid(PUU, { t: 1.02, g: .9, m: .6, tc: .0014 }); myts(r, 1.02, 140, 62, .14, .9); }, { kaja: 2 });
ef('raudvarav_ava', 1.8, -20, r => { raudkriiks(r, 0, 1.3, [[0, 24], [.5, 70], [1.3, 36]], 1); r.moodid(RAUD, { t: 1.34, g: 1, m: .5, kT: 1.6, tc: .0003 }); myts(r, 1.34, 150, 70, .14, .6); }, { kaja: 2 });
ef('kiviuks', 3, -17, r => { kivikrigin(r, 0, 2.3, 1); r.myra({ d: 2.4, l: 'lp', f: 260, g: 1, e: [[0, 0], [.4, 1], [2, .9], [2.4, 0]] }); myts(r, 2.3, 130, 38, .5, 1.8); r.myra({ t: 2.3, f: 500, f2: 200, q: .7, k: .2, g: .9 }); raudkumin(r, .4, 2.3, noot(45), .6, [[0, 0], [1.6, 1], [2.3, 0]]); r.kyllasta(1.4); }, { kaja: 3 });
ef('lukus', .5, -23, r => { for (const [t, g] of [[0, 1], [.12, .8], [.2, .5]]) r.moodid(RAUD, { t, g, m: .82, kT: .3, tc: .0003 }).moodid(PUU, { t: t + .006, g: g * .7, m: .8, tc: .0011 }); });
ef('puu_puruneb', .8, -18, r => { r.moodid(PUU, { g: 1, m: .85, kT: 1.3, tc: .0005 }).moodid(PUU, { t: .03, g: .7, m: 1.3, tc: .0005 }).myra({ f: 1500, q: .6, k: .06, g: .8 }).terad({ t: .02, d: .5, n: 36, j: 'exp', f: [500, 4200], k: [.008, .04], g: .8 }); myts(r, 0, 190, 70, .13, .9); r.moodid(PUU, { t: .26, g: .35, m: 1.6, tc: .0007 }).moodid(PUU, { t: .4, g: .22, m: 1.9, tc: .0007 }); }, { v: 3 });
ef('savi_puruneb', .8, -20, r => { r.myra({ l: 'hp', f: 1900, k: .025, d: .06, g: .8 }).terad({ d: .55, n: 40, j: 'exp', f: [800, 5200], k: [.012, .07], m: [1, 1.72], g: .8 }).moodid([[470, .7, .08], [980, .6, .06], [1720, .4, .05]], { tc: .0003 }); }, { v: 2 });
ef('kott_puruneb', .6, -24, r => { r.myra({ f: [[0, 3200], [.16, 900]], q: .9, k: .16, g: .8, am: [80, .5] }).terad({ t: .06, d: .44, n: 90, j: 'exp', f: [1500, 5200], k: [.002, .006], myra: 1, g: .4 }); myts(r, .02, 150, 80, .1, .6); }, { v: 2 });
ef('raud_puruneb', 1.4, -16, r => { r.moodid(RAUD, { g: 1, m: .55, kT: 2, tc: .0002 }).moodid(RAUD, { t: .03, g: .7, m: .83, kT: 1.4, tc: .0002 }).terad({ t: .02, d: .7, n: 30, j: 'exp', f: [1500, 7000], k: [.02, .14], m: [1, 1.48], g: .5 }); myts(r, 0, 210, 60, .2, 1.1); [0, 1, 2].forEach(i => r.moodid(RAUD, { t: .4 + i * .16, g: .4 - i * .1, m: .7 + i * .2, tc: .0003 })); r.kyllasta(1.3); }, { kaja: 2 });
ef('kivi_puruneb', 1.1, -17, r => { myts(r, 0, 180, 48, .3, 1.3); r.myra({ f: 1200, f2: 350, q: .6, k: .13, g: 1 }).terad({ d: .8, n: 70, j: 'exp', f: [500, 3900], k: [.005, .022], g: .8 }).kyllasta(1.6); }, { v: 2 });
ef('paber', .7, -28, r => { r.myra({ d: .24, f: [[0, 2200], [.1, 4200], [.24, 2600]], q: .8, g: .8, e: [[0, 0], [.05, 1], [.12, .3], [.17, .9], [.24, 0]], am: [90, .6] }).terad({ t: .02, d: .5, n: 40, f: [2000, 6500], k: [.002, .006], myra: 1, g: .4 }).myra({ t: .3, d: .28, f: [[0, 3600], [.28, 1700]], q: .9, g: .5, e: [[0, 0], [.1, 1], [.28, 0]], am: [85, .6] }); }, { v: 2, kaja: 0 });
/* Koju ja tagasi: nael maasse, Elli hüüd „ko-juu" (langev väike terts, nagu lapsi õhtul tuppa hüütakse), nimetule kolm lööki rauda, raua kumin tagasiteel, kannel koduteel */
ef('koju_nael', .8, -21, r => { [0, .24].forEach((t, i) => { r.moodid(RAUD, { t, g: .75 - i * .1, m: 1.55 - i * .12, kT: .55, tc: .0002 }).myra({ t, f: 900, q: .8, k: .03, d: .07, g: .35 }); myts(r, t, 170, 72, .09, .9); }); }, { v: 2, kaja: 1, vaheldus: .02 });
ef('koju_hyyd', 2.3, -21, r => { const F = k => [[0, 380 * k], [.09, 392 * k], [.42, 390 * k], [.56, 330 * k], [1.5, 329 * k], [2.3, 319 * k]], V = [[0, 'o'], [.42, 'o'], [.58, 'u'], [2.3, 'u']], ee = [[0, 0], [.09, .8], [.36, .74], [.48, .22], [.62, 1], [1.25, .7], [2.2, 0]]; for (const [k, g, koor] of [[1, 1, 1.12], [1.004, .5, 1.05]]) r.haal({ f: F(k), v: V, koor, ohk: .2, vib: [5.1, .2], toon: 2500, g, e: ee }); r.filter('lp', 2600, .7).haju(.3, .5, 1500); }, { hz: MADAL, kaja: 3, vaheldus: .01 });
ef('koju_raud', 2.2, -20, r => { [0, .5, 1].forEach((t, i) => { r.moodid(RAUD, { t, g: .8 + i * .08, m: .62, kT: 2.4, tc: .0003 }); myts(r, t, 210, 110, .05, .35); }); r.filter('lp', 3600, .7).haju(.3, .5, 1800); }, { hz: MADAL, kaja: 3, vaheldus: .01 });
ef('koju_tagasi', 1.9, -20, r => { raudkumin(r, 0, 1.8, [[0, noot(45)], [1.6, noot(46)]], .7, [[0, 0], [1.3, 1], [1.8, 0]]); r.moodid([[noot(57), .7, 1.4, .5], [noot(64), .5, 1.3, .7]], { t: .04, g: .5, a: .3 }).myra({ f: [[0, 500], [1.5, 1700]], q: 1.2, g: .12, d: 1.8, e: [[0, 0], [1.4, 1], [1.8, 0]] }); }, { hz: MADAL, kaja: 2, vaheldus: 0 });
ef('koju_saabus', 1.7, -23, r => { [57, 64, 69].forEach((m, i) => kannel(r, m, { t: i * .13, g: .8, T: 1.6 })); r.moodid(PUU, { g: .35, m: 1.3, tc: .0008 }); }, { hz: MADAL, kaja: 2, vaheldus: 0 });
ef('teekivi', 3.2, -18, r => { raudkumin(r, 0, 3, noot(50), .5, [[0, 0], [.6, 1], [1.8, .7], [3, 0]]); r.moodid([[noot(50), 1, 2.6, .5], [noot(57), .7, 2.4, .7], [noot(62), .6, 2.2, .9], [noot(66), .5, 2, 1.1], [noot(74), .3, 1.6]], { t: .05, g: .7, a: .05 }); myts(r, 0, 130, 56, .3, .9); [62, 69, 74, 78].forEach((m, i) => kannel(r, m, { t: .3 + i * .16, g: .34, T: 2 })); }, { kaja: 3, vaheldus: 0 });
ef('kasuta', .4, -26, r => { r.moodid(PUU, { g: .8, m: 1.2, tc: .001 }).myra({ f: 1300, q: .9, k: .06, g: .3 }); });
ef('sytib', 1, -22, r => { r.myra({ l: 'lp', f: [[0, 600], [.12, 2900], [.9, 700]], g: 1, e: [[0, 0], [.1, 1], [.4, .5], [.95, 0]], am: [19, .4] }).terad({ t: .05, d: .8, n: 20, f: [1500, 5500], k: [.003, .01], g: .5 }); });
/* Külarahva hääled: mõni silp, sõnu ei ole. Miina ei räägi: kuulda on ainult söetükk paberil. */
RYHM = 'jutt';
const silbid = (r, f, koor, kare, ohk, S, tempo) => { let t = 0; for (const [v, m, d] of S) { r.haal({ t, d: d * tempo, f: [[0, f * m * 1.04], [d * tempo, f * m * .94]], v, koor, kare, ohk, toon: 2400, e: [[0, 0], [.025, 1], [d * tempo * .7, .7], [d * tempo, 0]] }); t += d * tempo * .93; } return r; };
ef('jutt_ell', .8, -25, r => silbid(r, 176, 1.12, .3, .3, [['e', 1, .16], ['a', 1.12, .2], ['i', .94, .14], ['u', .8, .24]], 1)); ef('jutt_laas', .8, -25, r => silbid(r, 92, .9, .28, .2, [['o', 1, .22], ['a', .92, .2], ['u', .8, .3]], 1)); ef('jutt_rein', .8, -25, r => silbid(r, 138, 1, .1, .16, [['e', 1, .11], ['i', 1.2, .1], ['a', 1.3, .15], ['o', 1.06, .11], ['e', .92, .18]], 1)); ef('jutt_holst', .9, -25, r => silbid(r, 108, .97, .16, .3, [['a', 1, .24], ['o', .94, .2], ['e', .84, .34]], 1)); ef('jutt_viiu', .8, -25, r => silbid(r, 214, 1.17, .04, .24, [['i', 1, .13], ['A', 1.1, .18], ['e', .95, .16], ['a', .84, .24]], 1)); ef('jutt_jaen', 1, -26, r => silbid(r, 84, .94, .2, .9, [['u', 1, .3], ['o', .92, .36], ['a', .86, .3]], 1)); ef('jutt_tonis', .7, -25, r => silbid(r, 152, 1.02, .1, .2, [['a', 1.1, .13], ['i', 1.2, .11], ['u', .96, .16], ['a', .9, .2]], 1));
ef('jutt_miina', .8, -29, r => { for (const [t, d] of [[0, .2], [.24, .13], [.42, .26]]) r.myra({ t, d, f: [[0, 2100], [d, 3400]], q: 1.2, g: .8, e: [[0, 0], [d * .2, 1], [d * .8, .7], [d, 0]], am: [74, .7] }); }); ef('jutt_jupp', .7, -26, r => { for (let i = 0; i < 5; i++) r.moodid(i % 2 ? PUU : RAUD, { t: i * .09, g: .7, m: r.rnd.v(1.2, 1.9), kT: .4, tc: .0004 }); r.siin({ t: .1, d: .4, f: [[0, 330], [.1, 520], [.2, 300], [.4, 610]], h: [1, .3, .4, .1, .2], g: .14, e: [[0, 0], [.05, 1], [.4, 0]] }); }); ef('jutt_muu', .7, -26, r => silbid(r, 146, 1.04, .1, .3, [['a', 1, .16], ['e', 1.06, .16], ['o', .86, .24]], 1));
/* ---------- Seisundid ---------- */
RYHM = 'seisund';
ef('st_uim', .9, -25, r => { r.siin({ f: [[0, 1245], [.8, 1109]], vib: [8, .9], g: .3, k: .7 }).siin({ f: [[0, 1318], [.8, 1175]], vib: [7, .9], g: .25, k: .7 }); r.moodid(PUU, { g: .3, m: 1.3, tc: .001 }); }, { v: 2 });
ef('st_jaat', .6, -23, r => { r.terad({ d: .36, n: 34, f: [2500, 9500], k: [.01, .08], g: .7 }).myra({ l: 'hp', f: 5000, d: .36, g: .3, e: [[0, 0], [.2, 1], [.36, 0]] }).moodid([[1661, .5, .3], [2489, .4, .26]], { t: .24, g: .6, tc: .0002 }); }, { v: 2 });
ef('st_polet', .6, -24, r => { r.myra({ l: 'lp', f: [[0, 600], [.1, 2600], [.5, 600]], g: 1, e: [[0, 0], [.08, 1], [.55, 0]], am: [22, .5] }).terad({ t: .04, d: .4, n: 14, f: [1600, 5600], k: [.003, .01], g: .5 }); }, { v: 2 });
ef('st_veri', .4, -27, r => { r.terad({ d: .3, n: 14, j: 'exp', f: [420, 1500], k: [.01, .03], tous: .8, g: .8 }).myra({ f: 900, f2: 450, q: 1.2, k: .09, g: .4 }); }, { v: 2 });
ef('st_myrk', .6, -26, r => { r.terad({ d: .5, n: 16, f: [320, 1100], k: [.025, .06], tous: 1.7, g: .8 }).myra({ l: 'hp', f: 4200, d: .4, g: .12, e: [[0, 0], [.1, 1], [.4, 0]] }); }, { v: 2 });
ef('st_hirm', .6, -26, r => { r.haal({ d: .5, f: [[0, 260], [.14, 430], [.5, 330]], v: [[0, 'u'], [.14, 'A'], [.5, 'i']], ohk: 1.2, haalt: .3, koor: 1.1, e: [[0, 0], [.05, 1], [.5, 0]] }); });
ef('st_nork', .7, -26, r => { r.siin({ f: [[0, 330], [.6, 185]], h: [1, .5, .3], g: .5, k: .6, a: .02 }).siin({ f: [[0, 349], [.6, 196]], h: [1, .5, .3], g: .4, k: .6, a: .02 }); });
ef('st_kinni', .5, -23, r => { r.moodid(PUU, { g: .7, m: .9, tc: .0011 }).kriuks({ d: .3, f: [[0, 50], [.3, 110]], L: PUUKERE, g: .8 }); ketid(r, .02, .24, 9, .3); }, { v: 2 });
ef('st_aegl', .5, -29, r => { r.myra({ f: [[0, 900], [.4, 260]], q: 1.6, g: .8, k: .4, a: .02 }); });

/* ---------- Sammud: pinna rühm → neli varianti ---------- */
RYHM = 'samm';
const samm = (n, d, siht, tee) => ef('s_' + n, d, siht, tee, { v: 4, vaheldus: .08 }); const kand = (r, f, g) => myts(r, 0, f, f * .55, .05, g);
samm('muru', .22, -35, r => { kand(r, 120, .6); r.myra({ d: .16, f: [[0, 1500], [.16, 2600]], q: .7, g: .5, e: [[0, 0], [.03, 1], [.16, 0]], am: [55, .5] }); });
samm('muda', .3, -32, r => { r.myra({ l: 'lp', f: [[0, 1300], [.14, 380]], k: .12, g: 1 }).terad({ t: .06, d: .16, n: 6, f: [300, 900], k: [.015, .035], tous: 1.6, g: .7 }); kand(r, 110, .5); });
samm('vesi', .4, -31, r => { r.myra({ f: [[0, 700], [.05, 1900], [.3, 800]], q: .7, g: .9, e: [[0, 0], [.03, 1], [.3, 0]] }).terad({ t: .04, d: .28, n: 12, f: [450, 1800], k: [.012, .04], tous: 1.2, g: .6 }); });
samm('tee', .2, -34, r => { kand(r, 135, .9); r.terad({ d: .1, n: 22, j: 'exp', f: [900, 3600], k: [.003, .009], g: .5 }).myra({ f: 900, q: .7, k: .04, g: .4 }); });
samm('lehed', .3, -32, r => { r.terad({ d: .22, n: 46, f: [1700, 6200], k: [.002, .009], myra: 1, g: .8 }).myra({ d: .2, f: 3200, q: .7, g: .3, e: [[0, 0], [.04, 1], [.2, 0]], am: [48, .7] }); kand(r, 115, .4); });
samm('kivi', .22, -32, r => { r.moodid([[310, .8, .035], [720, .7, .028], [1480, .5, .02]], { tc: .0008, m: r.rnd.v(.92, 1.1) }).myra({ f: 2300, q: .7, k: .018, g: .4 }).terad({ t: .02, d: .08, n: 6, f: [1500, 4200], k: [.003, .008], g: .35 }); kand(r, 140, .5); });
samm('puit', .28, -31, r => { r.moodid(PUU, { g: 1, m: r.rnd.v(.68, .84), tc: .0016 }); kand(r, 125, .7); if (r.rnd() < .5) kriuks(r, .05, .16, [[0, 46], [.16, 88]], 1.3, .16); });
samm('vaip', .18, -37, r => { kand(r, 115, 1); r.myra({ l: 'lp', f: 700, k: .05, g: .5 }); });
samm('liiv', .26, -34, r => { r.terad({ d: .18, n: 80, f: [1800, 6500], k: [.001, .004], myra: 1, g: .7 }).myra({ d: .18, f: [[0, 1200], [.18, 2500]], q: .7, g: .4, e: [[0, 0], [.05, 1], [.18, 0]] }); kand(r, 105, .4); });
samm('kruus', .26, -32, r => { r.terad({ d: .17, n: 34, j: 'exp', f: [900, 4600], k: [.004, .014], g: .8 }).myra({ f: 1700, q: .7, k: .05, g: .4 }); kand(r, 130, .5); });
samm('raud', .5, -31, r => { r.moodid(RAUD, { g: .5, m: r.rnd.v(.4, .5), kT: .8, tc: .0008 }).moodid([[172, 1, .16], [287, .7, .12]], { tc: .0014 }); kand(r, 130, .6); });
samm('klaas', .34, -32, r => { r.terad({ d: .22, n: 24, j: 'exp', f: [2300, 8800], k: [.006, .06], g: .8 }).myra({ l: 'hp', f: 2600, k: .03, d: .06, g: .3 }); kand(r, 120, .4); });

/* ==================== 7. TAUSTAD ====================
   Põhi (PO) on õmbluseta müra- või kuminasilmus; selle peal käivad üksikud hetked (t_…), mille vahe on juhuslik.
   PO: spekter f → tugevus, lisad (r) teradega, laine = aeglane kõikumine silmuse sees. */
const kelluke = (f, c, l) => Math.exp(-Math.pow(Math.log2(f / c) / l, 2));      // kell oktavites
const PO = {
  tuul: { siht: -34, s: f => kelluke(f, 330, 1.1) + .35 * kelluke(f, 760, .5) + .12 * kelluke(f, 1900, .8), laine: [[1, 2, 3, 5], .55] },
  tuul_ohuke: { siht: -36, s: f => .5 * kelluke(f, 520, .9) + .4 * kelluke(f, 1300, .45) + .16 * kelluke(f, 2700, .5), laine: [[1, 2, 4], .6] },
  meri: { siht: -34, s: f => kelluke(f, 210, 1.3) + .3 * kelluke(f, 900, 1.4) + .06 * kelluke(f, 3500, 1), laine: [[1, 2, 3], .4] },
  vihm: { siht: -33, s: f => .5 * kelluke(f, 2600, 1.3) + .5 * kelluke(f, 6200, .8) + .14 * kelluke(f, 420, 1), r: r => r.terad({ ring: 1, n: 420, d: 5.4, f: [900, 5200], k: [.004, .018], g: .9 }).terad({ ring: 1, n: 60, d: 5.4, f: [480, 1100], k: [.015, .04], tous: .8, g: .9 }), rg: .5 },
  raba: { siht: -36, s: f => .55 * kelluke(f, 3300, .9) + .3 * kelluke(f, 1500, .7) + .4 * kelluke(f, 190, .8), laine: [[1, 3, 4, 7], .75] },
  vesi: { siht: -34, s: f => .5 * kelluke(f, 520, .9) + .22 * kelluke(f, 1500, .8) + .3 * kelluke(f, 160, .8), laine: [[2, 3, 5, 7], .7], r: r => r.terad({ ring: 1, n: 90, d: 5.4, f: [360, 1300], k: [.02, .06], tous: 1.3, g: .8 }), rg: .45 },
  mets: { siht: -35, s: f => .7 * kelluke(f, 800, 1) + .35 * kelluke(f, 2300, .8) + .3 * kelluke(f, 240, .8), laine: [[1, 2, 3, 4], .65] },
  vaikus: { siht: -48, s: f => kelluke(f, 180, .9) + .05 * kelluke(f, 3000, 1), laine: [[1, 2], .3] },
  ruum: { siht: -39, s: f => kelluke(f, 170, .7) + .3 * kelluke(f, 420, .5) + .05 * kelluke(f, 1500, 1), laine: [[1, 2, 3], .3] },
  koobas: { siht: -37, s: f => kelluke(f, 150, .7) + .45 * kelluke(f, 310, .4) + .12 * kelluke(f, 720, .5), laine: [[1, 2, 3], .4] },
  ahjud: { siht: -32, s: f => kelluke(f, 170, .9) + .5 * kelluke(f, 480, .8) + .12 * kelluke(f, 1700, 1), laine: [[4, 7, 11, 15], .4], r: r => r.terad({ ring: 1, n: 90, d: 5.4, f: [900, 5000], k: [.002, .012], g: 1 }), rg: .5 },
  sulg: { siht: -36, v: 'raud', s: f => .35 * kelluke(f, 160, .8) },
  haud: { siht: -34, s: f => .5 * kelluke(f, 170, .8) + .2 * kelluke(f, 520, .6), laine: [[1], .5], v: 'raud' },
  /* asjad maailmas: kostavad lähedalt */
  tuli: { siht: -30, s: f => .5 * kelluke(f, 260, .9) + .16 * kelluke(f, 1300, 1), laine: [[5, 9, 13], .5], r: r => r.terad({ ring: 1, n: 76, d: 5.4, f: [1100, 5600], k: [.002, .011], g: 1 }).terad({ ring: 1, n: 12, d: 5.4, f: [500, 1500], k: [.008, .02], g: 1 }), rg: .9, mono: 1 },
  mull: { siht: -31, s: f => .2 * kelluke(f, 380, .8) + .05 * kelluke(f, 5200, .7), r: r => r.terad({ ring: 1, n: 150, d: 5.4, f: [260, 900], k: [.03, .08], tous: 1.6, g: 1 }), rg: 1, mono: 1 },
  ahi: { siht: -27, s: f => kelluke(f, 190, .8) + .5 * kelluke(f, 620, .8) + .1 * kelluke(f, 2500, .8), laine: [[6, 11, 17], .45], r: r => r.terad({ ring: 1, n: 60, d: 5.4, f: [900, 4200], k: [.002, .01], g: 1 }), rg: .5, mono: 1 },
  tyhjus: { siht: -28, v: 'raud', s: f => .4 * kelluke(f, 240, .6), laine: [[8, 13], .6], mono: 1 },
  imeb: { siht: -24, s: f => .5 * kelluke(f, 900, .5) + .3 * kelluke(f, 2100, .4), laine: [[17, 23, 31], .6], v: 'klaas', mono: 1 }
};
function* teePohi(n) {
  const q = PO[n], L = yield* vaip({ seeme: 'po' + n, myra: q.s }), r = juhus('lp' + n), tase = valjus(L[0].b, MADAL); if (q.laine) lainetus(L, q.laine[0], q.laine[1], r); yield;
  if (q.v) { const v = yield* teeVaip(q.v), g = dB(tase - valjus(v[0].b, MADAL) + 1); L.forEach((c, i) => { for (let j = 0; j < c.n; j++) c.b[j] += v[i].b[j] * g; }); yield; }
  if (q.r) { const t = new Riba(L[0].n / MADAL, MADAL, r); q.r(t); yield; const g = dB(tase - valjus(t.b, MADAL)) * (q.rg || .5) * 1.6; for (let i = 0; i < t.n; i++) { L[0].b[i] += t.b[i] * g; L[1].b[i] += t.b[(i + 40000) % t.n] * g; } }
  if (q.mono) L.length = 1; return tasandaVaip(L, q.siht);
}
/* Üksikud hetked */
RYHM = 'taust';
const kauge = (r, f) => r.filter('lp', f || 1800, .7).haju(.35, .8, (f || 1800) * .8);
ef('t_laine', 6.5, -31, r => { r.myra({ f: [[0, 260], [2.2, 900], [3.2, 1500], [6.4, 500]], q: .6, g: 1, e: [[0, 0], [2.4, .8], [3, 1], [4, .5], [6.4, 0]] }).myra({ t: 2.3, f: [[0, 2400], [1, 4600], [4, 2400]], q: .7, g: .5, e: [[0, 0], [.7, 1], [2, .5], [4.1, 0]] }).terad({ t: 2.9, d: 3, n: 170, j: 'exp', f: [1500, 5600], k: [.002, .01], myra: 1, g: .3 }); }, { v: 3, hz: MADAL, vaheldus: .12, kaja: 0 });
ef('t_kajakas', 1.9, -34, r => { for (const [t, f, d] of [[0, 1180, .34], [.42, 1240, .3], [.8, 1100, .5]]) r.haal({ t, d, f: [[0, f * .8], [d * .3, f * 1.16], [d, f * .72]], v: [[0, 'i'], [d * .4, 'A'], [d, 'O']], koor: 1.7, kare: .3, ohk: .25, toon: 6000, e: [[0, 0], [.05, 1], [d * .7, .7], [d, 0]] }); kauge(r, 2600); }, { v: 2, kaja: 3 });
ef('t_kriiks', 1.6, -36, r => { kriuks(r, 0, 1.2, [[0, 12], [.5, 38], [1.2, 19]], .8, 1); kauge(r, 2400); }, { v: 3, kaja: 2, vaheldus: .14 });
ef('t_luuk', 1.1, -35, r => { for (const [t, g] of [[0, 1], [.31, .5], [.52, .7]]) { r.moodid(PUU, { t, g, m: .8, tc: .0013 }); myts(r, t, 140, 74, .09, g * .7); } kauge(r, 1600); }, { v: 2, kaja: 2, vaheldus: .1 });
ef('t_vares', 1.7, -35, r => { const f = r.rnd.v(400, 460); for (let i = 0; i < 3; i++) kraa(r, i * .5, f * (1 - i * .03), .34, 1 - i * .15); kauge(r, 2300); }, { v: 3, kaja: 3 });
ef('t_ronk', 1.1, -34, r => { for (const t of [0, .42]) r.haal({ t, d: .26, f: [[0, 190], [.08, 245], [.26, 170]], v: [[0, 'o'], [.1, 'O'], [.26, 'o']], koor: 1.4, kare: .7, ohk: .3, toon: 3600, e: [[0, 0], [.03, 1], [.2, .8], [.26, 0]] }); kauge(r, 2000); }, { v: 2, kaja: 3 });
ef('t_koer', 1.8, -38, r => { haug(r, 0, 300, .17); haug(r, .34, 290, .17, .8); r.haal({ t: .8, d: .9, f: [[0, 340], [.3, 470], [.9, 330]], v: 'u', koor: 1.05, ohk: .1, toon: 1500, g: .6, e: [[0, 0], [.2, 1], [.9, 0]] }); kauge(r, 1100); }, { v: 2, kaja: 3 });
ef('t_ulg', 3.6, -37, r => { ulg(r, 0, 3.3, 330, 1); kauge(r, 1200); }, { v: 2, kaja: 3, vaheldus: .12 });
ef('t_kou', 3.4, -32, r => { r.myra({ l: 'lp', f: [[0, 500], [1, 240], [3.3, 110]], g: 1.6, e: [[0, 0], [.3, .8], [.6, .4], [1.1, 1], [1.7, .5], [2.2, .6], [3.3, 0]] }); r.kyllasta(1.8); }, { v: 2, hz: MADAL, kaja: 1 });
ef('t_kell_kaugel', 5, -34, r => { kell(r, noot(52), { g: 1, tc: .003 }); r.filter('lp', 1300, .7).haju(.5, .7, 900); }, { hz: MADAL, kaja: 3, vaheldus: .01 });
ef('t_tilk', .7, -33, r => { const f = r.rnd.v(900, 1700); r.siin({ f: f * .8, f2: f * 1.25, fk: .012, k: .09, d: .12, h: [1, .15], g: 1 }).siin({ t: .05, f: f * 1.1, f2: f * 1.5, fk: .02, k: .06, d: .09, g: .35 }).myra({ l: 'hp', f: 3000, k: .004, d: .01, g: .2 }); }, { v: 4, kaja: 3, vaheldus: .15 });
ef('t_seitse', 4.8, -34, r => { const N = [62, 69, 67, 74, 72, 64]; N.forEach((m, i) => { const f = noot(m + 12); r.siin({ t: i * .62, f: f * .96, f2: f, fk: .01, k: .22, d: .3, h: [1, .2], g: 1 }); }); }, { kaja: 3, vaheldus: 0 });
ef('t_kraabe', 1.6, -36, r => { for (const [t, d] of [[0, .5], [.62, .34], [1.02, .5]]) r.myra({ t, d, f: [[0, 700], [d, 1300]], q: 2, g: 1, e: [[0, 0], [d * .2, 1], [d * .85, .8], [d, 0]], am: [41, .8] }); kauge(r, 2200); }, { v: 2, kaja: 3 });
ef('t_kett', 1.3, -36, r => { ketid(r, 0, .4, 14, 1); ketid(r, .6, .5, 10, .7); kauge(r, 3600); }, { v: 2, kaja: 3 });
ef('t_ohe', 2.2, -37, r => { r.haal({ d: 2, f: [[0, 112], [.7, 124], [2, 88]], v: [[0, 'Y'], [.9, 'o'], [2, 'u']], koor: .98, kare: .2, ohk: 1, haalt: .5, toon: 1200, e: [[0, 0], [.6, 1], [2, 0]] }); kauge(r, 1100); }, { v: 3, kaja: 3, vaheldus: .1 });
ef('t_sosin', 1.6, -40, r => { sosin(r, 0, 1.5, [[0, 'a'], [.3, 'i'], [.6, 'e'], [.95, 'u'], [1.5, 'a']], 1); r.filter('hp', 500, .7).haju(.2, .6, 3000); }, { v: 3, kaja: 3, vaheldus: .1 });
ef('t_konn', .8, -36, r => { for (const t of [0, .3]) r.saag({ liik: 'tukse', t, d: .2, f: [[0, 42], [.2, 58]], lp: [[0, 620], [.2, 900]], q: 7, bp: 1, g: 1, e: [[0, 0], [.03, 1], [.17, .8], [.2, 0]] }); r.haju(.15, .4, 1800); }, { v: 3, kaja: 2, vaheldus: .16 });
ef('t_hyyp', 3.2, -33, r => { for (const t of [0, .95, 1.9]) r.siin({ t, d: .7, f: [[0, 128], [.12, 158], [.6, 150], [.7, 132]], h: [1, .35, .2, .08], g: 1, e: [[0, 0], [.16, 1], [.45, .8], [.7, 0]] }).myra({ t: t - .16 < 0 ? 0 : t - .16, d: .2, f: 480, q: 1, g: .08, e: [[0, 0], [.14, 1], [.2, 0]] }); kauge(r, 900); }, { hz: MADAL, kaja: 2, vaheldus: .06 });
ef('t_mull', .8, -35, r => { mulin(r, 0, .6, 9, 1); r.siin({ t: .1, f: 130, f2: 300, fk: .09, k: .16, d: .2, g: .8 }); }, { v: 3, kaja: 2, vaheldus: .14 });
ef('t_korkjad', 1.8, -36, r => { r.myra({ f: [[0, 2200], [.8, 4200], [1.8, 2400]], q: .9, g: 1, e: [[0, 0], [.6, 1], [1, .5], [1.2, .8], [1.8, 0]], am: [11, .6] }); }, { v: 2, kaja: 0, vaheldus: .12 });
ef('t_kellvees', 4.4, -33, r => { kell(r, noot(47), { g: 1, tc: .004 }); r.filter('lp', 620, 1.4).vobele(.8, .3); mulin(r, .3, 2, 12, .06); }, { hz: MADAL, kaja: 3, vaheldus: .02 });
ef('t_hallilaul', 4.6, -35, r => { [[67, 0, .55], [63, .6, .55], [67, 1.2, .55], [63, 1.8, .55], [65, 2.4, .55], [62, 3, .5]].forEach(([m, t, d]) => r.haal({ t, d: d + .1, f: noot(m), v: 'm', koor: 1.18, ohk: .06, vib: [5.2, .2], toon: 1500, e: [[0, 0], [.09, 1], [d, .7], [d + .1, 0]] })); kauge(r, 1500); }, { hz: MADAL, kaja: 3, vaheldus: 0 });
ef('t_kivid', 1.3, -36, r => { for (let i = 0; i < 7; i++) { const t = Math.pow(i / 7, .8) * .9; r.moodid([[520, .8, .04], [1050, .6, .03], [1900, .4, .02]], { t, g: 1 - i * .1, m: r.rnd.v(.7, 1.4), tc: .0005 }); } r.terad({ d: 1, n: 24, j: 'exp', f: [900, 3000], k: [.004, .012], g: .4 }).haju(.2, .4, 1800); }, { v: 3, kaja: 3 });
ef('t_nahkhiir', .7, -40, r => { for (let i = 0; i < 5; i++) r.siin({ t: i * .09 + r.rnd() * .03, d: .03, f: [[0, 8200], [.03, 5200]], g: .8, e: [[0, 0], [.004, 1], [.03, 0]] }); r.haju(.2, .5, 7000); }, { v: 2, kaja: 2 });
ef('t_rahn', 1.4, -37, r => { for (let i = 0; i < 13; i++) r.moodid(PUU, { t: i * .052, g: .5 + .5 * Math.sin(PI * i / 12), m: 2.1, kT: .6, tc: .0006 }); kauge(r, 2400); }, { kaja: 3, vaheldus: .1 });
ef('t_oks', .6, -35, r => { r.moodid(PUU, { g: 1, m: 1.8, tc: .0004 }).terad({ d: .16, n: 14, j: 'exp', f: [1400, 5000], k: [.003, .01], g: .7 }).haju(.12, .4, 2400); }, { v: 3, kaja: 2, vaheldus: .15 });
ef('t_kakk', 2.2, -36, r => { for (const [t, d, f] of [[0, .4, 392], [.75, .22, 385], [1.05, .75, 400]]) r.siin({ t, d, f: [[0, f * .9], [d * .25, f], [d, f * .92]], h: [1, .12, .06], g: 1, vib: [6, d > .5 ? .3 : .05], e: [[0, 0], [d * .2, 1], [d * .7, .8], [d, 0]] }).myra({ t, d, f: 420, q: 3, g: .06, e: [[0, 0], [d * .3, 1], [d, 0]] }); kauge(r, 1300); }, { kaja: 3, vaheldus: .08 });
ef('t_lint', .9, -38, r => { for (const t of [0, .13, .22, .4, .52]) r.myra({ t, d: .1, f: [[0, 700], [.1, 1700]], q: .9, g: r.rnd.v(.4, 1), e: [[0, 0], [.02, 1], [.1, 0]] }); }, { v: 3, kaja: 1, vaheldus: .15 });
ef('t_vesikell', 5, -32, r => { kell(r, noot(59), { g: .9, tc: .002 }); r.filter('lp', 2400, .7).haju(.4, .5, 1500); }, { hz: MADAL, kaja: 3, vaheldus: 0 });
ef('t_tiks', .3, -35, r => { r.moodid([[1320, 1, .04], [2480, .7, .035], [3900, .4, .03], [410, .5, .07]], { tc: .0004 }); }, { kaja: 2, vaheldus: 0 }); ef('t_taks', .3, -35, r => { r.moodid([[1040, 1, .045], [1980, .7, .04], [3200, .4, .03], [340, .6, .08]], { tc: .0005 }); }, { kaja: 2, vaheldus: 0 });
ef('t_klahv', 2.2, -36, r => { PILL.klavessiin.tee(r, r.rnd.vali([60, 63, 67, 68])); r.filter('lp', 3600, .7).haju(.25, .4, 2400); }, { v: 4, kaja: 3, vaheldus: .01 });
ef('t_haamer', 1.6, -28, r => { myts(r, 0, 150, 44, .4, 1.6); r.moodid(RAUD, { g: .6, m: .42, kT: 2, tc: .0007 }).myra({ f: 500, q: .7, k: .1, g: .6 }).kyllasta(1.5); kauge(r, 2200); }, { v: 2, kaja: 3, vaheldus: .02 });
ef('t_aur', 1.4, -35, r => { r.myra({ l: 'hp', f: 2000, d: 1.3, g: 1, e: [[0, 0], [.05, 1], [.5, .6], [1.3, 0]] }).myra({ f: 900, q: 1, d: 1.2, g: .4, e: [[0, 0], [.05, 1], [1.2, 0]] }); r.haju(.2, .4, 3000); }, { v: 2, kaja: 2 });
ef('t_metall', 2.6, -35, r => { raudkumin(r, 0, 2.5, [[0, 98], [1.2, 92], [2.5, 104]], 1, [[0, 0], [.9, 1], [2.5, 0]]); raudkriiks(r, .3, 1.4, [[0, 11], [1.4, 30]], .4); kauge(r, 1800); }, { v: 2, kaja: 3 });
ef('t_kirka', 2.4, -34, r => { for (const [t, g] of [[0, 1], [.62, .9], [1.22, .95]]) { r.moodid([[1480, .8, .22, 3], [2730, .6, .18], [4120, .4, .12], [720, .5, .05]], { t, g, tc: .0003 }).terad({ t: t + .02, d: .2, n: 6, j: 'exp', f: [1000, 3000], k: [.004, .01], g: .3 * g }); } kauge(r, 2600); }, { kaja: 3, vaheldus: .02 });
ef('t_vagonett', 3.2, -36, r => { r.myra({ f: [[0, 260], [1.6, 420], [3.1, 240]], q: 1, g: 1, e: [[0, 0], [1.4, 1], [3.1, 0]], am: [9, .6] }); for (let i = 0; i < 9; i++) r.moodid(RAUD, { t: .2 + i * .31, g: .4 * Math.sin(PI * (i + 1) / 10), m: .7, kT: .5, tc: .0006 }); kauge(r, 1500); }, { kaja: 3 });
ef('t_raudnaks', .8, -36, r => { r.moodid(RAUD, { g: 1, m: 1.3, kT: 1.3, tc: .0003 }); r.haju(.2, .4, 3600); }, { v: 3, kaja: 3, vaheldus: .2 });
ef('t_hingus', 6, -33, r => { r.myra({ f: [[0, 160], [2.4, 420], [6, 140]], q: 1.2, g: 1, e: [[0, 0], [2.2, 1], [3, .4], [3.6, .7], [6, 0]] }); raudkumin(r, .2, 5.4, [[0, 73], [2.4, 78], [5.4, 70]], .8, [[0, 0], [2.2, 1], [5.4, 0]]); }, { hz: MADAL, kaja: 3, vaheldus: .06 });
ef('t_sepp', 1.8, -36, r => { for (const [t, g, m] of [[0, 1, 1], [.4, .5, 1.02], [.56, .45, 1.02], [.98, 1, 1]]) r.moodid([[1184, 1, .5, 1.5], [2310, .7, .4, 2], [3725, .5, .3], [5170, .3, .2]], { t, g, m, tc: .0003 }); kauge(r, 3000); }, { kaja: 2, vaheldus: .02 });
ef('t_kiik', 2.6, -36, r => { kriuks(r, 0, .8, [[0, 16], [.4, 32], [.8, 20]], 1, 1); kriuks(r, 1.3, .8, [[0, 20], [.4, 27], [.8, 15]], .92, .8); r.haju(.12, .3, 2400); }, { v: 2, kaja: 1, vaheldus: .05 });
ef('t_lehmakell', 1.4, -38, r => { karjakell(r, 0, 612, 1); karjakell(r, .3, 612, .5); karjakell(r, .46, 612, .7); kauge(r, 2400); }, { v: 2, kaja: 2, vaheldus: .03 });
ef('t_kaevukook', 1.8, -37, r => { kriuks(r, 0, .9, [[0, 22], [.9, 44]], 1.2, 1); r.moodid(PUU, { t: 1, g: .7, m: .9, tc: .0012 }); mulin(r, 1.2, .4, 6, .4); r.haju(.15, .3, 2200); }, { kaja: 1, vaheldus: .06 });
ef('t_puud', 1.6, -37, r => { for (const t of [0, .85]) { r.moodid(PUU, { t, g: 1, m: 1.1, tc: .0008 }); myts(r, t, 170, 80, .08, .5); r.moodid(PUU, { t: t + .09, g: .3, m: 1.7, tc: .0007 }); } kauge(r, 2000); }, { kaja: 2, vaheldus: .06 });
ef('t_jutt', 2, -40, r => { silbid(r, 118, .95, .12, .3, [['a', 1, .15], ['e', 1.08, .13], ['o', .95, .17], ['a', .86, .24]], 1); r.haal({ t: 1, d: .2, f: [[0, 215], [.2, 236]], v: 'a', koor: 1.16, ohk: .3, toon: 2200, g: .7 }).haal({ t: 1.22, d: .34, f: [[0, 240], [.34, 190]], v: 'e', koor: 1.16, ohk: .3, toon: 2200, g: .7 }); kauge(r, 1000); }, { v: 2, kaja: 2, vaheldus: .05 });
/* Linnulaul kostab ainult külas ja ainult pärast õiget lõppu */
ef('t_lind', 2.4, -35, r => { const n = 9 + Math.floor(r.rnd() * 6); let t = 0; for (let i = 0; i < n; i++) { const f = r.rnd.v(2600, 4600), d = r.rnd.v(.05, .14); r.siin({ t, d, f: [[0, f], [d * .5, f * r.rnd.v(.86, 1.25)], [d, f * r.rnd.v(.85, 1.1)]], h: [1, .12], g: r.rnd.v(.5, 1), e: [[0, 0], [d * .3, 1], [d, 0]] }); t += d + r.rnd.v(.02, .1); if (t > 2.2) break; } r.haju(.18, .4, 4200); }, { v: 4, kaja: 2, vaheldus: .06 });

/* Paigad: p põhjad [nimi, tugevus dB, filtri keskkoht Hz, puhang [q, oktave, dB]], h hetked [nimi, keskmine vahe s, kaugus 0–1], ruum: kaja liik, rytm: korrapärased helid, hyyd: hüüdja sagedus */
const TAUST = {
  kyla: { p: [['mets', -5, 1100, [.8, .9, 4]]], h: [['t_sepp', 24, .7], ['t_kiik', 17, .5], ['t_lehmakell', 26, .7], ['t_kaevukook', 38, .6], ['t_puud', 30, .7], ['t_jutt', 21, .6], ['t_koer', 60, .9]], ruum: 'valjas', hyyd: .35 },
  meri: { p: [['meri', 0, 900, [.6, .6, 3]], ['tuul', -7, 500, [2.4, .9, 5]]], h: [['t_laine', 6.4, .3], ['t_laine', 9.5, .6], ['t_kajakas', 34, .8], ['t_kriiks', 26, .6]], ruum: 'valjas', hyyd: 1 },
  tuul: { p: [['tuul', 0, 520, [3, 1.1, 6]], ['tuul_ohuke', -6, 1300, [5, .8, 7]]], h: [['t_luuk', 19, .6], ['t_kriiks', 22, .6], ['t_vares', 31, .8], ['t_koer', 55, .9], ['t_oks', 34, .5]], ruum: 'valjas', hyyd: 1 },
  vihm: { p: [['vihm', 0, 3200], ['tuul', -8, 420, [2.4, .9, 5]]], h: [['t_kou', 38, .8], ['t_kell_kaugel', 46, .9], ['t_vares', 40, .8], ['t_ohe', 44, .8]], ruum: 'valjas', hyyd: 1 },
  kirik: { p: [['ruum', 0, 500], ['tuul_ohuke', -10, 1000, [6, .7, 8]]], h: [['t_tilk', 15, .6], ['t_kriiks', 27, .6], ['t_sosin', 33, .6], ['t_vesikell', 85, .8], ['t_ohe', 48, .8]], ruum: 'krypt', hyyd: 1 },
  krypt: { p: [['koobas', 0, 420]], h: [['t_tilk', 5.5, .5], ['t_tilk', 9, .8], ['t_kraabe', 27, .7], ['t_kett', 34, .7], ['t_ohe', 29, .7], ['t_sosin', 45, .5]], ruum: 'krypt', hyyd: 1.2 },
  raba: { p: [['raba', 0, 2600, [.8, .8, 6]], ['tuul', -10, 380, [2.4, .9, 6]]], h: [['t_konn', 9, .5], ['t_hyyp', 41, .8], ['t_mull', 8, .4], ['t_korkjad', 11, .4], ['t_ohe', 60, .9]], ruum: 'valjas', hyyd: 1.2 },
  vesi: { p: [['vesi', 0, 900]], h: [['t_mull', 9, .4], ['t_kellvees', 37, .7], ['t_hallilaul', 52, .8], ['t_kriiks', 18, .5], ['t_tilk', 10, .5]], ruum: 'valjas', hyyd: 1.2 },
  koobas: { p: [['koobas', 0, 400]], h: [['t_tilk', 6, .5], ['t_kivid', 19, .6], ['t_nahkhiir', 26, .5], ['t_ohe', 46, .8], ['t_kraabe', 40, .8]], ruum: 'koobas', hyyd: 1 },
  mets: { p: [['mets', 0, 1000, [.8, 1, 5]], ['tuul_ohuke', -11, 900, [5, .8, 7]]], h: [['t_ronk', 23, .7], ['t_vares', 33, .8], ['t_rahn', 36, .8], ['t_oks', 13, .4], ['t_kriiks', 19, .5], ['t_ulg', 48, .9], ['t_kakk', 44, .8]], ruum: 'valjas', hyyd: 1 },
  vaikus: { p: [['vaikus', 0, 600]], h: [['t_lint', 24, .4], ['t_oks', 50, .6], ['t_sosin', 58, .6]], ruum: 'valjas', hyyd: 2, vaikne: 1 },
  park: { p: [['tuul', -4, 460, [2.6, 1, 6]], ['raba', -9, 2400, [.8, .8, 6]]], h: [['t_vares', 28, .8], ['t_kriiks', 24, .7], ['t_kakk', 37, .8], ['t_vesikell', 62, .9], ['t_oks', 20, .5]], ruum: 'valjas', hyyd: 1 },
  maja: { p: [['ruum', 1, 420]], h: [['t_kriiks', 18, .5], ['t_klahv', 21, .7], ['t_sosin', 31, .5], ['t_luuk', 36, .7]], ruum: 'maja', rytm: [['t_tiks', 1, 0], ['t_taks', 1, .5]], hyyd: 1 },
  ahjud: { p: [['ahjud', 0, 600]], h: [['t_aur', 13, .6], ['t_metall', 24, .7], ['t_kett', 21, .6], ['t_raudnaks', 11, .5]], ruum: 'saal', rytm: [['t_haamer', 3.2, 0]], hyyd: .7 },
  kaevandus: { p: [['koobas', 1, 340]], h: [['t_kirka', 23, .8], ['t_kivid', 14, .6], ['t_kriiks', 17, .5], ['t_tilk', 9, .6], ['t_vagonett', 47, .9], ['t_raudnaks', 26, .6]], ruum: 'koobas', hyyd: 1.2 },
  sulg: { p: [['sulg', 0, 500]], h: [['t_seitse', 31, .6], ['t_kivid', 28, .7], ['t_hingus', 40, .8], ['t_sosin', 44, .6]], ruum: 'krypt', hyyd: 1.6 },
  haud: { p: [['haud', 0, 420]], h: [['t_hingus', 13, .5], ['t_raudnaks', 8, .5], ['t_metall', 24, .7]], ruum: 'haud', hyyd: 2.4 },
  avaleht: { p: [['meri', -5, 700], ['tuul', -4, 420, [2.6, 1, 6]]], h: [['t_laine', 9, .6], ['t_kell_kaugel', 58, .9]], ruum: 'krypt', hyyd: .8 }
};
/* Mis asi lähedal kuidas kostab: loop = PO silmus, muidu [hetk, vahe s] */
const ASJAHELI = { lokkease: ['tuli', 0], torvik: ['tuli', -9], tulekauss: ['tuli', -4], kamin: ['tuli', -2], sepikoda: ['tuli', -6], sulatusahi: ['ahi', 0], valuvorm: ['ahi', -8], virvakas: ['tyhjus', -14], tykk: ['tyhjus', -14], ribi: ['tyhjus', -10], syda: ['tyhjus', 0], kapikell: [['t_tiks', 't_taks'], 1], haamer: [['t_haamer'], 2.4], kiik: [['t_kiik'], 7], loots: [['t_aur'], 6] };

/* ==================== 7½. SALVESTUSED ====================
   Päris helid on failides rpg/heli/*.js (teevad skriptid rpg/heli/*.py): RPG.helipakid[pakk] = { nimi: [mp3 base64, valjus dB, algus (näidis, kus tugevus jõuab 0,3 tipuni), silmuse algus s, silmuse pikkus s] }.
   Pakid tulevad kohale pärast mängu avamist. Kuni pakki ei ole või kui see ei tulegi, kõlab sama nimega sünteesitud retsept. Muusikalised efektid on salvestustes noodis a (57). */
const PAKID = { e: ['efektid1', 'efektid2', 'efektid3'], p: ['pillid', 'lahing'], v: ['vaibad'], o: ['taustad'] }, PAKIJRK = ['vaibad', 'pillid', 'taustad', 'efektid1', 'lahing', 'efektid2', 'efektid3'], PAKISEIS = {};
const pakk = id => (R.helipakid && R.helipakid[id]) || null;
/* Helivõtme (e:nimi#variant · p:pill:noot · v:vaip:noot · o:põhi) salvestus või null */
const salvestus = v => { const L = PAKID[v[0]]; if (L) for (const id of L) { const P = pakk(id), q = P && P[v.slice(2)]; if (q) return q; } return null; };
/* Kas selle võtme pakk on alles teel. Aeglase võrgu järel oodatakse kõige rohkem 15 s, siis arvutatakse sünteesitud asendus. */
const teel = v => nyydMs() - PAKISEIS.alg < 15000 && (PAKID[v[0]] || []).some(id => PAKISEIS[id] === 1 && !pakk(id));
/* Pillide ja vaipade noodid pakis: nimi → { m: [noodid], k: kihte (tugevus) × variante } */
const PAKINOODID = {}; const pakinoodid = (l, n) => {
  const voti = l + n, eel = PAKINOODID[voti]; if (eel) return eel; const o = { m: [], k: 0, r: 0 }; for (const id of PAKID[l]) { const P = pakk(id); if (P) for (const q in P) { const i = q.indexOf(':'); if (q.slice(0, i) !== n) continue; const [m, kr] = q.slice(i + 1).split('/'); if (!o.m.includes(+m)) o.m.push(+m); if (kr) { if (kr.length > 1) o.k = Math.max(o.k, +kr[0]); o.r = Math.max(o.r, +kr[kr.length - 1] + (kr.length > 1 ? 0 : 1)); } } }
  if (!o.m.length) return null; o.m.sort((a, b) => a - b); return (PAKINOODID[voti] = o);
};
/* Mitu varianti efektil on */
const mitu = e => { if (e.pv) return e.pv; if (!salvestus('e:' + e.nimi + '#0')) return e.v; let n = 1; while (salvestus('e:' + e.nimi + '#' + n)) n++; return (e.pv = n); };
/* Muusikalise efekti alusnoot: salvestustel a, sünteesitud retseptil oma */
const juur = (n, m) => (salvestus('e:' + n + '#0') ? 57 : m);
const laePakk = id => PAKISEIS['l:' + id] || (PAKISEIS['l:' + id] = new Promise(ok => {
  if (pakk(id)) return ok(true); const D = G.document, s = D && D.head && D.createElement ? D.createElement('script') : null; if (!s) return ok(false); PAKISEIS[id] = 1; const valmis = v => { PAKISEIS[id] = v ? 2 : -1; if (!v) { delete PAKISEIS['l:' + id]; s.remove(); } ok(v); };
  s.src = 'rpg/heli/' + id + '.js'; s.async = true; s.onload = () => valmis(!!pakk(id)); s.onerror = () => valmis(false); D.head.appendChild(s);
}));
/* Pillide sihtvaljus, ulatus (mille sees noot oktavi kaupa hoitakse) ja kui palju varem alustada, et aeglase algusega heli jõuaks löögi peale */
const SALVPILL = {
  kannel: [-20, 40, 86, 0], tsello: [-21, 35, 78, .05], viiul: [-22, 54, 85, .06], koor: [-22, 41, 71, .1], ohh: [-22, 46, 80, .1], orel: [-24, 34, 74, .02], flaz: [-23, 58, 91, 0], klavessiin: [-21, 36, 84, 0], roog: [-23, 53, 82, .02], poognal: [-20, 35, 76, .012], sarv: [-21, 42, 76, .04], tromboon: [-21, 32, 56, .04],
  suurtrumm: [-15, 0, 0, 0], trumm: [-18, 0, 0, 0], taiko: [-15, 0, 0, 0], serv: [-23, 0, 0, 0], puit: [-22, 0, 0, 0], puit2: [-23, 0, 0, 0], kett: [-26, 0, 0, 0], seeme: [-28, 0, 0, 0], syda: [-18, 0, 0, 0], alasi: [-23, 0, 0, 0], timpan: [-17, 36, 47, 0]
};
const SALVVAIP = { koor: ['koor', -28], kooraa: ['koor', -28], koor2: ['koor', -28], kooruu: ['kooruu', -29], burdoon: ['burdoon', -28], keeled: ['keeled', -29], udu: ['udu', -29], orel: ['orel', -29] };
/* Pillid, mida sünteesitud varul ei ole → mis nende asemel mängib */
const VARUPILL = { tsello: 'poogen', viiul: 'poogen', ohh: 'ymin', koor: 'koor2', taiko: 'suurtrumm', timpan: 'suurtrumm', tromboon: 'sarv' };

/* ==================== 8. TEEMAD ====================
   Kõik viisid on oma looming regivärsi reeglite järgi: rida = 8 lööki, kitsas ulatus, eeslaulja (kannel) ja koor või tšello vastab.
   Rida: tühikutega eraldatud löögid. 1–7 aste, ' ülemine ja , alumine oktav, b/# pooltoon, & kooskõla, / kaks nooti löögi sees, _ hoia, . paus, ! rõhk, ? vaikselt.
   Tähed a b c … on käiva akordi helid alt üles (a põhinoot, d = a oktav kõrgemal). Harmoonia on teema väljal ak: üks tekst rea kohta, selles 1, 2 või 4 akordi; akord = aste ja laiend (o lahtine kvint, s kvart, z sekund, muidu kolmkõla).
   Kõik kihid loevad sama ak rida, seega liiguvad saade, bass ja lahing alati koos viisiga.
   Löökpillikihis (p: '*') on tähed: T suur nahktrumm, D suur trumm, d trumm, r serv, P p puit, A a alasi, k kett, s seemned, S süda, x y z parmupill.
   Kiht: p pill, r read järjest, m 'padi' (akordi hääled lähimat teed pidi) või 'bass' (põhinoot), o oktav, g dB, w [lo, hi] pinge vahemik, millal kiht sisse tuleb, q [rahus, pinges] tõenäosus, et fraas kõlab, fr fraasi pikkus ridades, j [järgud] (boss), a mitmendast reast alates, n külg (−1…1),
   x nihe astmetes, hk parmupilli kõrgus, p2/o2/g2 pill igal teisel ringil, vale kõrguse kõikumine sentides, kaob: iga ringiga vähem noote
   Vaip: [nimi, [astmed], dB, [lo, hi], [järgud]]. Teema: t toonika (MIDI, 0 = eelmise teema oma), l laad, lyok löögi pikkus s, takt lööke reas, v rahuliku osa (bossil kogu teema) tugevus dB. */
const LAAD = { d: [0, 2, 3, 5, 7, 9, 10], e: [0, 2, 3, 5, 7, 8, 10], f: [0, 1, 3, 5, 7, 8, 10], m: [0, 2, 4, 5, 7, 9, 10], j: [0, 2, 4, 5, 7, 9, 11], l: [0, 1, 3, 5, 6, 8, 10], h: [0, 2, 3, 5, 7, 8, 11] };
/* Puhas häälestus: püsiva põhihelina kohal kõlavad intervallid rahulikult */
const PUHAS = [1, 16 / 15, 9 / 8, 6 / 5, 5 / 4, 4 / 3, 45 / 32, 3 / 2, 8 / 5, 5 / 3, 9 / 5, 15 / 8];
const TRUMMID = { T: ['taiko', 1], t: ['taiko', .6], D: ['suurtrumm', 1], d: ['trumm', .7], r: ['serv', .7], P: ['puit', 1], p: ['puit2', .7], A: ['alasi', 1], a: ['alasi', .5], k: ['kett', .8], s: ['seeme', .8], S: ['syda', 1], x: ['parm1', 1], y: ['parm2', .9], z: ['parm3', .75] };
const O8 = '. . . . . . . .', O6 = '. . . . . .', O7 = '. . . . . . .', tyhi = (n, r) => Array(n).fill(r || O8);
/* Hüüdemotiiv: 5–7, siis 5–4. Tuleb ainult ridadel, mille akordid seda kannavad ('3 7,' ja '1 4 4 5,') */
const HYYA = ['5 _ 7 _ _ _ . .', '5 _ 4 _ _ _ . .'];
const padi = (p, g, o) => Object.assign({ p, m: 'padi', g }, o), murdub = (r, g, o) => Object.assign({ p: 'kannel', r: [].concat(r), g, o: 0, n: -.25 }, o);
/* Lahing: sama keel igas paigas, aga paiga harmoonia, taktimõõdu ja kiirusega. tk lööke reas, j noote löögi sees (aeglastes teemades 2), o oktav, g tugevus. Löögid on rühmades 3 + 3 + 2. */
const lahing = o => {
  o = Object.assign({ tk: 8, j: 1, g: 0, o: 0 }, o); o.g -= 7; const N = o.tk * o.j, ryhmad = { 6: [3, 3], 7: [3, 2, 2], 8: [3, 3, 2], 12: [3, 3, 3, 3], 14: [3, 3, 3, 3, 2], 16: [3, 3, 3, 3, 2, 2] }[N], A = [0]; for (const r of ryhmad) A.push(A[A.length - 1] + r); A.pop();
  const alg = i => A.includes(i), viim = A[A.length - 1], ryhm = i => A.filter(a => a <= i).length - 1, sona = f => { const S = []; for (let b = 0; b < o.tk; b++) { const T = []; for (let q = 0; q < o.j; q++) T.push(f(b * o.j + q)); S.push(T.join('/')); } return S.join(' '); };
  const kutse = (a, b, c) => { const S = Array(o.tk).fill('_'), k = o.tk === 6 ? 3 : 3; S[0] = a; S[k] = b; if (c) S[o.tk - 2] = c; return S.join(' '); }, tuhi = Array(o.tk).fill('.').join(' '), g = o.g;
  return [
    { p: '*', r: [sona(i => (i === 0 ? 'D!' : alg(i) ? 'D' : '.')), sona(i => (i === 0 ? 'T!' : alg(i) ? 'D' : i === N - 1 ? 'd' : '.'))], g: -12 + g, w: [.12, .4] },
    { p: 'poognal', r: [sona(i => (alg(i) ? (i >= viim ? 'c!' : 'a!') : 'a')), sona(i => (alg(i) ? (i === 0 ? 'a!' : i >= viim ? 'b!' : 'c!') : 'a')), sona(i => (alg(i) ? (i >= viim ? 'c!' : 'a!') : 'a')), sona(i => (i >= N - 3 ? 'bcd'[i - N + 3] + '!' : alg(i) ? 'a!' : 'a'))], o: o.o, g: -2 + g, w: [.28, .56], n: -.3 },
    { p: 'tsello', m: 'bass', o: o.o - 1, g: -7 + g, w: [.2, .5] },
    { p: 'tromboon', m: 'bass', o: o.o - 1, g: -5 + g, w: [.5, .8], n: .1 },
    { p: 'sarv', r: [tuhi, kutse('c', 'd'), tuhi, kutse('d', 'e', 'd')], o: o.o, g: -3 + g, w: [.5, .8], n: .35 },
    { p: 'poognal', r: [sona(i => 'cde'[(i - A[ryhm(i)]) % 3]), sona(i => 'edc'[(i - A[ryhm(i)]) % 3])], o: o.o, g: -6 + g, w: [.55, .85], n: .32 },
    { p: '*', r: [sona(i => (i === 0 ? 'T!' : alg(i) ? 'D' : i % 2 ? 'd' : 'd?')), sona(i => (i === 0 ? 'T!' : i >= N - 2 ? 'D' : alg(i) ? 'D' : 'd'))], g: -13 + g, w: [.66, .92], n: .12 },
    padi('koor', -8 + g, { w: [.7, .95], kesk: 8 }),
    { p: 'timpan', r: ['a! ' + Array(o.tk - 1).fill('.').join(' '), 'a! ' + Array(o.tk - 3).fill('.').join(' ') + ' a a'], g: -12 + g, w: [.6, .86], n: -.12 }
  ];
};
/* Bossil lisanduvad samad kihid järkude, mitte pinge kaupa */
const BOSSIJARK = [[1, 2, 3], [1, 2, 3], [1, 2, 3], [2, 3], [2, 3], [3], [3], [2, 3], [1, 2, 3]];
const bossialus = o => lahing(Object.assign({ g: 3 }, o)).map((k, i) => { const q = Object.assign({}, k, { j: BOSSIJARK[i] }); delete q.w; return q; });

const TEEMA = {
  avaleht: { t: 50, l: 'e', lyok: .66, ak: ['1 3', '1 4 7, 1', '3 7,', '1 3', '7, 1', '1 4 4 5,'], vaibad: [['koor', [1, 5], -9], ['burdoon', [1], -14], ['udu', [1], -10]], kihid: [
    { p: 'kannel', r: ['5 7 5 4 3 4 5 _', '3 5 4 3 2 3 1 _', O8, '5 7 5 4 5 4 3 _', '2 3 4 2 1 _ _ _', O8], o: 1, g: -2, n: .1, p2: 'tsello', o2: 1, g2: -1 }, murdub(['a . c . d . c b', 'a . c . e . d c'], -9), padi('tsello', -15, { a: 2, n: -.1 }), padi('viiul', -18, { a: 12, kesk: 19, n: .3 }), { p: 'sarv', r: [O8, O8, HYYA[0], O8, O8, HYYA[1]], o: 1, g: -14, a: 6, n: .45, fr: 6, q: [.75, 1] }] },
  laadimine: { t: 0, l: 'e', lyok: .9, vaibad: [['koor', [1], -9], ['udu', [1, 5], -9], ['raud', [1], -20]], kihid: [] },
  /* Küla: soe, kahehäälne; motiiv on siin ümin, mitte hüüe */
  kyla: { v: -1, t: 55, l: 'm', lyok: .47, ak: ['1 1 7, 1', '1 1 5, 1', '1 4 4 5,', '1 7, 1 1', '4 1', '1 4 7, 1', '1 4 5, 1', '5,'], vaibad: [['udu', [1, 5], -12], ['burdoon', [1], -18], ['kooruu', [1], -18]], kihid: [
    { p: 'kannel', r: ['1 3 5 3 4 2 3 _', '1 3 5 3 2 2 1 _', '5 5 6 5 4 3 2 _', '3 4 2 3 1 _ _ _', O8, '3 5 6 5 4 5 3 _', '1 3 4 3 2 2 1 _', O8], o: 1, g: -3, n: .12, q: [.92, 1], fr: 4 }, { p: 'kannel', r: ['1 1 3 1 2 7, 1 _', '1 1 3 1 7, 7, 5, _', '3 3 4 3 2 1 7, _', '1 2 7, 1 1 _ _ _', O8, '1 3 4 3 2 3 1 _', '5, 1 2 1 7, 7, 1 _', O8], o: 1, g: -10, n: -.3, q: [.7, 1], fr: 4, a: 4 },
    murdub(['a . c d b . c d', 'a . c d b . d c'], -11), { p: 'tsello', r: [O8, O8, O8, O8, '6 _ _ _ 5 _ 3 _', O8, O8, '2 _ _ _ 7, _ _ _'], o: 0, g: -8, n: -.3, q: [.85, 1] }, padi('tsello', -17, { a: 8, n: .1 }), { p: 'ohh', r: tyhi(7).concat('5 _ 7 _ 5 _ 4 _'), o: 0, g: -11, a: 8, n: .3, q: [.6, 1] }] },
  /* Rand: lained veerevad kuue löögi kaupa */
  rand: { t: 45, l: 'e', lyok: .41, takt: 6, ak: ['1', '6,', '7,', '1', '4', '1', '6, 7,', '1'], vaibad: [['kooruu', [1, 5], -11], ['udu', [1], -11]], kihid: [
    murdub(['a c d e d c', 'a c d e d c', 'a c d e d c', 'a c d f e d'], -9, { o: 1, n: .2 }), { p: 'tsello', r: ['5 _ _ 3 _ _', '1 _ _ 3 _ _', '2 _ _ 4 _ _', '1 _ _ _ _ _', '4 _ _ 6 _ _', '5 _ _ 3 _ _', '3 _ _ 2 _ _', '1 _ _ _ . .'], o: 1, g: -7, n: -.3, q: [.75, .95], fr: 8, a: 4 }, padi('tsello', -15, { n: .05 }), padi('viiul', -19, { a: 16, kesk: 19, n: .3 }),
    { p: 'sarv', r: tyhi(8, O6).concat(['5 _ 7 _ _ _'], tyhi(3, O6), ['5 _ 4 _ _ _'], tyhi(3, O6)), o: 1, g: -14, n: .5, a: 8, q: [.7, 1], fr: 16 }, ...lahing({ tk: 6 })] },
  /* Tühjad talud: eeslaulja laulab, koor vastab, aga koorist on alles üks tšello */
  talud: { t: 50, l: 'd', lyok: .43, ak: ['1 1 4 1', '1 1 4 1', '1 7, 4 1', '1 7, 4 1', '1 7, 4 1', '1 7, 4 1', '3 3 1 1', '3 3 1 1', '3 7,', '1 4 4 5,'], vaibad: [['burdoon', [1], -14], ['koor', [1], -14], ['udu', [5], -14]], kihid: [
    { p: 'kannel', r: ['1 1 3 3 4 3 2 1', O8, '1 3 4 5 4 3 2 1', O8, '5 5 4 5 3 4 2 1', O8, '3 4 5 4 3 2 1 1', O8, O8, O8], o: 1, g: -4, n: .12, q: [.85, 1], fr: 10 }, { p: 'tsello', r: [O8, '1 _ 3 _ 4 3 2 1', O8, '1 _ 4 5 4 _ 2 1', O8, '5 _ 4 _ 3 4 2 1', O8, '3 _ 5 4 3 _ 1 _', O8, O8], o: 1, g: -6, n: -.3, q: [.85, 1], fr: 10 },
    murdub(['a . . . c . . .', 'a . c . d . c .'], -12, { n: 0 }), padi('tsello', -17, { a: 10, n: .15 }), { p: 'sarv', r: tyhi(8).concat(HYYA), o: 1, g: -14, n: .5, a: 10, q: [.6, 1], fr: 10 }, ...lahing()] },
  /* Katkumägi: matuserongkäik, mis ei jõua kuhugi */
  katku: { v: -1, t: 48, l: 'e', lyok: .74, ak: ['1 4 6, 5,', '1 5, 6, 3,', '4 5,', '7, 1', '3 7,', '1 4 4 5,'], vaibad: [['koor', [1, 5], -10], ['burdoon', [1], -14]], kihid: [
    { p: '*', r: ['D? . . . d? . . .', 'D? . . . d? . d? .'], g: -11, q: [1, 1] }, { p: 'tsello', r: ['5 _ 4 _ 3 _ 2 _', '3 _ 2 _ 1 _ 7, _', '1 _ _ _ 2 _ _ _', '7, _ _ _ 1 _ _ _', O8, O8], o: 1, g: -5, n: -.2, q: [.9, 1], fr: 6 }, padi('koor', -13, { a: 1, kesk: 6, n: .1 }), murdub(['a . . . c . . .', 'a . . . d . c .'], -13), { p: 'kell', r: ['1 . . . . . . .'].concat(tyhi(5)), o: 1, g: -7, n: .3 }, { p: 'koor', r: tyhi(10).concat(HYYA), o: 1, g: -11, a: 6, n: .3 }, ...lahing({ j: 2, g: 1 })] },
  /* Kirik: kaks häält liiguvad kvindis nagu vanas kirikulaulus */
  kirik: { v: -1.5, t: 52, l: 'f', lyok: .95, ak: ['1o 2o 1o 7,o', '1o 3o 2o 1o', '4o 3o 1o 2o', '1o', '1o'], vaibad: [['orel', [1], -14], ['kooruu', [1], -13]], kihid: [
    { p: 'koor', r: ['1 _ 2 _ 1 _ 7, _', '1 _ 3 _ 2 _ 1 _', '4 _ 3 _ 1 _ 2 _', '1 _ _ _ _ _ . .', O8], o: 0, g: -7, n: -.2, q: [.85, 1], fr: 5 }, { p: 'koor', r: ['1 _ 2 _ 1 _ 7, _', '1 _ 3 _ 2 _ 1 _', '4 _ 3 _ 1 _ 2 _', '1 _ _ _ _ _ . .', O8], o: 0, x: 4, g: -9, n: .25, q: [.85, 1], fr: 5 }, { p: 'kannel', r: ['1 . . . . . . .', '. . . . 5 . . .', O8, '. . 1 . 5 . . .', O8], o: 0, g: -9, q: [.6, .9] }, ...lahing({ j: 2 })] },
  krypt: { v: 1.5, t: 47, l: 'f', lyok: .98, ak: ['1o', '2o 1o', '1o', '1o', '3 2', '1o', '1o'], vaibad: [['burdoon', [1], -13], ['kooruu', [1, 2], -14], ['raud', [1], -21]], kihid: [
    { p: 'kannel', r: ['1 . . . . . . .', '. . . 2 . . . .', '5 . . . . . 4 .', '. . . . 1 . . .', '. . 3 . 2 . . .', '1 . . . . . 5, .', O8], o: 0, g: -4, q: [.95, 1], n: .1 }, { p: 'tsello', r: ['1 _ _ _ _ _ _ _', '2 _ _ _ 1 _ _ _', O8, O8, '3 _ _ _ 2 _ _ _', '1 _ _ _ _ _ _ _', O8], o: 0, g: -12, q: [.6, 1], n: -.35 }, { p: 'ohh', r: [O8, O8, ...tyhi(5), HYYA[0], '. . . . 5 _ 4 _', ...tyhi(5)], o: 0, g: -14, a: 7, n: .4 }, ...lahing({ j: 2 })] },
  /* Udusoo: parmupill ja üksikud klaasist keeled */
  raba: { v: 3, t: 52, l: 'f', lyok: .38, ak: ['1o', '1o', '1o 2', '1o', '1 1 2 1', '7, 1', '3 7,', '1 4 4 1'], vaibad: [['udu', [1, 5], -8], ['klaas', [5], -16], ['burdoon', [1], -18]], kihid: [
    { p: '*', r: ['x . z z y . z .', 'x . z . y . . .', O8, 'x . . z y . x .', O8, O8, O8, O8], hk: 40, g: -10, q: [.85, .9], n: -.1 }, { p: 'flaz', r: ['5 . . . . . . .', '. . . . 4 . . .', O8, '7 . . . 5 . . .', O8, '. . 2 . . . 1 .', O8, O8], o: 1, g: -10, q: [.75, .8], n: .3 }, { p: 'tsello', r: [O8, O8, O8, O8, '1 _ _ _ 2 _ 1 _', '7, _ _ _ 1 _ _ _', O8, O8], o: 0, g: -9, q: [.8, .9], n: -.4 }, padi('ohh', -18, { a: 8, kesk: 12, n: .2 }), { p: 'ohh', r: tyhi(14).concat('5 _ 7 _ _ _ . .', '5 _ 4 _ _ _ . .'), o: 1, g: -14, a: 8, n: .5 }, ...lahing()] },
  /* Uppunud küla: hällilaul, kus ühe sõna kohal on vaikus */
  uppunud: { v: -1.5, t: 53, l: 'e', lyok: .52, ak: ['1 7,', '6, 5,', '1 7,', '1', '6, 3', '3 7,', '1 4 4 5,', '1'], vaibad: [['kooruu', [1, 5], -13], ['udu', [1], -11]], kihid: [
    { p: 'ohh', r: ['5 3 5 3 4 2 4 2', '3 1 3 1 2 . . .', '5 3 5 3 4 2 4 2', '3 2 1 _ _ . . .', O8, O8, O8, O8], o: 1, g: -6, q: [.92, .9], n: .15, fr: 8 }, murdub(['a . c . d . c .', 'a . c . d . e .'], -8, { n: -.2 }), padi('tsello', -16, { a: 4, n: -.05 }), padi('viiul', -20, { a: 16, kesk: 17, n: .3 }), { p: 'flaz', r: tyhi(13).concat('5 _ 7 _ _ _ . .', '5 _ 4 _ _ _ . .', O8), o: 2, g: -14, a: 8, n: .4 }, ...lahing()] },
  ussipesa: { v: 2, t: 49, l: 'l', lyok: .32, ak: ['1o', '1o 2', '1o', '2 1o', '1o', '2'], vaibad: [['raud', [1], -14], ['udu', [1, 5], -11], ['kooruu', [2], -19]], kihid: [
    { p: '*', r: ['s . s s . s . s', 's . s . . s s .'], g: -14, q: [1, 1], n: .3 }, { p: 'tsello', r: ['1 _ _ _ 2 _ 1 _', '1 _ _ _ 5 _ 4 _', O8, '2 _ _ _ 1 _ _ _', O8, O8], o: 0, g: -7, q: [.8, .9], n: -.2, fr: 6 }, { p: 'kannel', r: [O8, '1 . 2 . 1 . 5 .', O8, O8, '4 . 2 . 1 . . .', O8], o: 1, g: -10, q: [.7, .9], n: .25 }, padi('koor', -19, { a: 6, kesk: 4 }), ...lahing()] },
  mets: { t: 43, l: 'e', lyok: .36, ak: ['1 1 4 1', '1 1 5, 5,', '1 4 6, 4', '6, 5, 1 1', '1', '3 7,', '1 4 4 5,', '1'], vaibad: [['burdoon', [1], -13], ['koor', [1, 5], -14]], kihid: [
    { p: '*', r: ['D? . . d? . . d? .', 'D? . . d? . . . .', 'D? . . d? . d? . .'], g: -12, q: [1, 1] }, { p: '*', r: ['x . . z y . . .', O8, 'x . . z y . z .', O8], hk: 43, g: -13, q: [.75, .8], n: .2 }, { p: 'tsello', r: ['1 _ 3 _ 4 _ 3 _', '1 _ 3 _ 2 _ 7, _', '5 _ 4 _ 3 _ 4 _', '3 _ 2 _ 1 _ _ _', O8, O8, O8, O8], o: 1, g: -6, q: [.8, .95], n: -.25, fr: 8 }, murdub(['a . c . d . c .'], -13, { o: 1, n: .25, a: 4 }), padi('tsello', -17, { a: 8, n: .1 }), { p: 'sarv', r: tyhi(13).concat('5 _ _ 7 _ _ _ _', '5 _ _ 4 _ _ _ _', O8), o: 1, g: -12, a: 8, n: .5 }, ...lahing({ o: 1 })] },
  /* Vaikne hiis: motiiv on noot noodi haaval laiali, igaühe vahel mitu sekundit vaikust */
  hiis: { v: 3, t: 54, l: 'm', lyok: 1.12, ak: ['1z', '1z', '4z', '1z', '5,z', '1z'], vaibad: [['kooruu', [1], -18]], kihid: [
    { p: 'flaz', r: ['5 . . . . . . .', '. . . 7 . . . .', '. . . . . . 5 .', '. . . . . . . .', '. 4 . . . . . .', O8], o: 1, g: -6, n: .15 }, { p: 'kannel', r: [O8, O8, '1 . . . . . . .', O8, O8, O8, O8], o: 0, g: -12, n: -.2, q: [.8, 1] }, padi('ohh', -21, { a: 3, kesk: 9 }), ...lahing({ j: 2 })] },
  juured: { t: 46, l: 'f', lyok: .56, ak: ['1 2', '1 7,', '1 1 4 2', '1', '3 7,', '1 4 4 1'], vaibad: [['koor', [1, 2], -15], ['burdoon', [1], -14], ['udu', [1], -13]], kihid: [
    { p: '*', r: ['P . . p . . p .', 'P . . p . . . .', 'P . p . . . P .'], g: -13, q: [1, 1], n: .15 }, { p: 'tsello', r: ['1 _ _ _ 2 _ _ _', '1 _ _ _ 7, _ _ _', '1 _ _ _ 4 _ 2 _', '1 _ _ _ _ _ _ _', O8, O8], o: 0, g: -5, q: [.9, .95], n: -.25, fr: 6 }, { p: 'kannel', r: [O8, '. . 5 . 4 . 2 .', O8, O8, '. . 3 . 2 . 4 .', O8], o: 1, g: -10, q: [.75, .9], n: .3 }, padi('koor', -17, { a: 6, kesk: 5 }), { p: 'koor', r: tyhi(10).concat(HYYA), o: 1, g: -13, a: 6, n: .3 }, ...lahing({ j: 2, g: -1 })] },
  /* Tuhamõis: klavessiin, millel on keeli puudu ja mida keegi ei ole kolm aastat häälestanud */
  mois: { v: 1, t: 60, l: 'h', lyok: .33, takt: 6, ak: ['1', '4', '1', '5,', '1', '4', '5,', '1', '1', '4', '4', '5,'], vaibad: [['udu', [1], -13], ['kooruu', [1], -19]], kihid: [
    { p: 'klavessiin', r: ["1' _ 5 _ 3 _", '4 _ 5 6 5 _', '3 _ 4 3 2 _', '1 _ 2 _ 5, _', '3 _ 4 5 6 _', '7b _ 6 5 4 _', '3 4 2 _ 5 _', '1 _ _ _ . .', O6, O6, O6, O6], o: 0, g: -5, vale: 11, katki: .06, q: [.95, 1], n: .15, fr: 12 }, { p: 'klavessiin', r: ['1 . 5 . 5 .', "4 . 1' . 1' .", '1 . 5 . 5 .', '5, . 2 . 5 .', '1 . 3 . 5 .', "4 . 6 . 1' .", '5, . 5 . 7, .', '1 . 5, . 1, .', '1 . . . . .', O6, O6, O6], o: -1, g: -9, vale: 9, katki: .05, q: [.95, 1], n: -.15, fr: 12 },
    padi('viiul', -18, { a: 12, kesk: 5, n: .2 }), { p: 'ohh', r: tyhi(20, O6).concat('5 _ 7b _ _ _', O6, '5 _ 4 _ _ _', O6), o: 0, g: -14, n: .4 }, ...lahing({ tk: 6, o: -1 })] },
  rauakoda: { v: -3, t: 38, l: 'f', lyok: .31, ak: ['1 1 2 1', '1 1 4 2', '1 7, 1 1', '1o', '3 7,', '1 4 4 1'], vaibad: [['burdoon', [1], -9], ['raud', [1], -13], ['koor', [1], -15]], kihid: [
    { p: '*', r: ['A . . a . . A .', 'A . . a . . . .', 'A . a . . . A .'], g: -9, q: [1, 1], n: .3 }, { p: '*', r: ['D? . . . D? . d? .', 'D? . . . D? . . .'], g: -8, q: [1, 1] }, { p: '*', r: ['k . k . k . k .', '. . k . . . k .'], g: -11, q: [.9, 1], n: -.4 }, { p: 'sarv', r: ['1 _ 1 _ 2 _ 1 _', '1 _ 1 _ 4 _ 2 _', '1 _ 7, _ 1 _ _ _', O8, O8, O8], o: 1, g: -8, q: [.85, .95], n: -.15, fr: 6 }, padi('koor', -18, { o: 1, a: 6, kesk: 5 }), { p: 'koor', r: tyhi(10).concat(HYYA), o: 1, g: -12, a: 6, n: .35 }, ...lahing({ o: 1 })] },
  kaevandus: { v: 1.5, t: 40, l: 'e', lyok: .62, ak: ['1 4', '6, 1', '5, 5,', '1', '3 7,', '1 4 4 5,'], vaibad: [['koor', [1, 5], -12], ['burdoon', [1], -14], ['raud', [5], -21]], kihid: [
    { p: 'kannel', r: ['1 . . 5 . . 4 .', '. . 3 . . . 1 .', '7, . . . 2 . . .', '1 . . . . . . .', O8, O8], o: 1, g: -4, q: [.9, .95], n: .15, fr: 6 }, { p: '*', r: ['A . . . . . a .', O8, '. . a . . . . .', O8], g: -22, q: [.8, .9], n: -.5 }, { p: 'tsello', r: [O8, O8, O8, '5, _ _ _ 1 _ _ _', '7, _ _ _ _ _ _ _', O8], o: 1, g: -9, q: [.8, .9], n: -.3 }, padi('tsello', -17, { o: 1, a: 6 }), { p: 'koor', r: tyhi(10).concat(HYYA), o: 1, g: -12, a: 6, n: .4 }, ...lahing({ j: 2, o: 1 })] },
  /* Seitsme sulg: seitsmelöögiline ring. Kuus kivi kõlab, seitsmes ei tulnud. */
  sulg: { v: 1.5, t: 45, l: 'd', lyok: .8, takt: 7, ak: ['1', '3', '7,', '1'], vaibad: [['koor', [1, 5], -11], ['kooruu', [1], -15]], kihid: [
    { p: 'kivikell', r: ["1 5 4 1' 7 5 .", "1 5 4 1' 7 3 .", "2 5 4 1' 7 5 .", "1 3 4 5 4 2 ."], o: 1, g: -9, q: [1, 1], n: .1 }, { p: '*', r: ['D? . . . . . .', 'D? . . . d? . .'], g: -11, q: [1, 1] }, padi('koor', -16, { a: 4, kesk: 7 }), { p: 'koor', r: [O7, O7, O7, O7, '5 _ _ 7 _ _ .', O7, '5 _ _ 4 _ _ .', O7], o: 1, g: -11, a: 4, n: .3 }, ...lahing({ tk: 7, j: 2 })] },
  haud: { t: 38, l: 'e', lyok: .9, ak: ['1o', '1o', '1o', '4o', '1o', '7,o', '1o'], vaibad: [['raud', [1], -7], ['kooruu', [1, 5], -13], ['kooraa', [1], -21]], kihid: [
    { p: '*', r: ['S . . . . . . .', 'S . . . . . . .', O8], g: -8, q: [1, 1] }, { p: 'koor', r: ['5 _ _ _ 7 _ _ _', '_ _ _ . . . . .', '5 _ _ _ 4 _ _ _', '_ _ _ . . . . .', O8, O8, O8], o: 1, g: -8, q: [1, 1], n: .1 }, { p: 'kannel', r: [O8, O8, O8, O8, '1 . . . . . . .', '. . . . 5, . . .', O8], o: 1, g: -10, q: [.8, 1], n: -.2 }, padi('tsello', -16, { o: 0, a: 7 }), ...lahing({ j: 2, o: 1 })] },
  /* ---------- Bossid: kihid lisanduvad järkude kaupa (j) ---------- */
  boss_labidamees: { v: -2, t: 48, l: 'e', lyok: .33, boss: 1, ak: ['1 4', '1 5,', '3 4', '6, 1'], vaibad: [['burdoon', [1], -10], ['koor', [1, 5], -13]], kihid: [
    ...bossialus(), { p: '*', r: ['k . . k . . k .'], g: -14, n: .4 }, { p: 'kell', r: ['1 . . . . . . .', O8, O8, O8], o: 0, g: -10 }, { p: 'roog', r: ['5 5 7 5 4 4 5 4', '3 4 5 3 2 2 1 _', "5 7 1' 7 5 5 4 4", '3 4 3 2 1 _ _ _'], o: 1, g: -8, j: [3], n: -.1 }] },
  boss_ussikuningas: { v: -2, t: 49, l: 'l', lyok: .28, takt: 7, boss: 1, ak: ['1o', '2', '1o', '2'], vaibad: [['raud', [1], -9], ['burdoon', [1], -12], ['kooruu', [1, 2], -14]], kihid: [
    ...bossialus({ tk: 7 }), { p: '*', r: ['s s s s s s s'], g: -13, n: .4 }, { p: 'viiul', r: ['5 _ _ _ 4 _ _', '2 _ _ _ 1 _ _', '5 _ _ 6 5 4 _', '2 _ 1 _ _ _ _'], o: 1, g: -8, j: [2, 3], n: .25 }, { p: 'koor', r: ['1 _ _ 2 _ _ _', '5 _ _ 4 _ _ _'], o: 1, g: -8, j: [3], n: 0 }] },
  boss_suurtamm: { v: -2, t: 46, l: 'f', lyok: .41, boss: 1, ak: ['1 2', '4 1', '1 2', '4 7,'], vaibad: [['burdoon', [1], -9], ['koor', [1], -11], ['kooruu', [2], -17]], kihid: [
    ...bossialus(), { p: '*', r: ['. . p P . p P .', '. . p P . p P p'], g: -5, n: .2 }, { p: 'sarv', r: ['1 _ _ _ 2 _ _ _', '4 _ _ 2 1 _ _ _', '1 _ _ _ 2 _ _ _', '4 _ _ _ 2 _ 7, _'], o: 1, g: -5, n: -.2 }, { p: 'roog', r: ['5 _ 3 5 4 _ 2 _', '4 5 4 2 1 _ _ _'], o: 1, g: -9, j: [3], n: -.15 }] },
  boss_tuhaparun: { v: -3.5, t: 48, l: 'h', lyok: .29, takt: 6, boss: 1, ak: ['1', '4', '5,', '1', '1', '4', '5,', '1'], vaibad: [['raud', [1], -13], ['koor', [1], -13]], kihid: [
    ...bossialus({ tk: 6 }), { p: '*', r: ['A . . . a .', '. . A . . .'], g: -14, n: .4 }, { p: 'klavessiin', r: ["1 3 5 1' 5 3", "1 4 6 1' 6 4", '7, 2 5 7 5 2', '1 3 5 3 1 5,', "3 5 1' 3' 1' 5", "4 6 1' 4' 1' 6", '5, 2 5 7 5 4', '3 2 1 7, 1 .'], o: 1, g: -2, n: .2 }, { p: 'klavessiin', r: ['1 . . 5, . .', '4, . . 1 . .', '5, . . 2 . .', '1 . . 1, . .'], o: 0, g: -7, n: -.2 }, { p: 'sarv', r: ['5 _ _ 6 5 4', '4 _ _ 6 5 4', '5 _ _ 7 _ 5', "1' _ _ _ _ _"], o: 0, g: -7, j: [2, 3], n: -.3 }] },
  /* Vana Päike: 1 koorik (raud ja trumm), 2 hüüdja (koor hüüab motiivi), 3 tühi koht (peaaegu mitte midagi) */
  boss_vanapaike: { v: -5, t: 38, l: 'e', lyok: .39, boss: 1, ak: ['3 7,', '1 4 4 5,', '1', '6, 7,'], vaibad: [['raud', [1], -7, null, [1, 2]], ['burdoon', [1], -10, null, [1, 2]], ['kooraa', [1, 5], -12, null, [2]], ['klaas', [1, 5], -13, null, [3]], ['kooruu', [1], -11, null, [3]]], kihid: [
    { p: '*', r: ['T! . . D . . D .', 'T! . . D . D d .'], g: -9, j: [1, 2] }, { p: 'tromboon', r: ['a _ _ _ a _ _ _'], o: 0, g: -3, j: [1, 2], n: .1 }, { p: 'sarv', r: ['3 _ _ _ 7, _ 2 _', '1 _ 4 _ 4 _ 5, _', '1 _ 1 2 1 _ _ _', '1 _ _ _ 2 _ _ _'], o: 1, g: -3, j: [1, 2], n: -.25 }, { p: 'koor', r: ['5 _ 7 _ _ _ _ .', '5 _ 4 _ _ _ _ .'], o: 1, g: -3, j: [1, 2] }, padi('koor', -7, { o: 1, j: [2], kesk: 3 }), { p: 'poognal', r: ['a! a a c! a a b! a', 'a! a a c! a a d! c'], o: 1, g: -4, j: [2], n: .3 }, { p: 'poognal', r: ['c d e c d e d c'], o: 1, g: -8, j: [2], n: -.3 }, { p: '*', r: ['d d? d D d d? D d'], g: -12, j: [2], n: -.25 }, { p: 'timpan', r: ['a! . . . . . a a'], g: -12, j: [1, 2] }, { p: 'kell', r: ['1 . . . . . . .', O8], o: 1, g: -10, j: [1, 2] },
    { p: '*', r: ['S . . . S . . .'], g: -10, j: [3] }, { p: 'flaz', r: ['5 . 7 . . . . .', O8, '5 . 4 . . . . .', O8], o: 3, g: -6, j: [3], n: .2 }, { p: 'poognal', r: ['1/1? 1?/1? 1/1? 1?/1? 1/1? 1?/1? 1/1? 1?/1?', '1/1? 1?/1? 1/1? 1?/1? 1/1? 1?/1? 2/2? 1?/1?'], o: 1, g: -11, j: [3], n: -.3 }, { p: 'ohh', r: [O8, '. . . . 5 _ 4 _', O8, '. . . . 5 _ 7 _'], o: 2, g: -10, j: [3], n: -.2 }] },
  boss_vari: { v: -2, t: 45, l: 'e', lyok: .31, boss: 1, ak: ['1', '4 7,', '1', '3 5,'], vaibad: [['udu', [1], -8], ['kooruu', [1, 5], -12]], kihid: [
    ...bossialus(), { p: 'tagur', r: ['1 . 3 . 5 . 3 .', "4 . 6 . 7 . 4 ."], o: 1, g: -4, n: .3 }, { p: '*', r: ['x . z . y . z z'], hk: 45, g: -10, j: [2, 3], n: .1 }] },
  /* Nimega koletis: sama paiga helistik (t = 0), aga jaht on alanud */
  boss_nimega: { t: 0, l: 'e', lyok: .33, boss: 1, ak: ['1', '1 6,', '1 4', '7, 5,'], vaibad: [['burdoon', [1], -11], ['koor', [1, 5], -14]], kihid: bossialus({ g: 1 }).map(k => Object.assign({}, k, { j: [1, 2, 3] })).filter((k, i) => i !== 5 && i !== 6) },
  /* ---------- Surm ja lõpud ---------- */
  surm: { t: 50, l: 'e', lyok: .8, ak: ['1 4 6, 1', '5, 4 7, 1', '3 7,', '1 4 4 5,', '6,', '1'], vaibad: [['kooruu', [1, 5], -13], ['udu', [1], -13]], kihid: [
    { p: 'kannel', r: ['5 _ 4 _ 3 _ 1 _', '2 _ 1 _ 7, _ 1 _', O8, O8, O8, O8], o: 1, g: -3, n: .1 }, padi('tsello', -11, { n: -.1 }), { p: 'ohh', r: [O8, O8, '5 _ 7 _ _ _ . .', '5 _ 4 _ _ _ . .', O8, O8], o: 1, g: -10, n: .3 }] },
  /* Pärast viimast võitlust: ta ootab. Küsimus kordub, vastust ei tule. */
  lopp: { t: 50, l: 'e', lyok: .95, ak: ['3 7,', '1 4 4 5,', '1o'], vaibad: [['kooruu', [1], -13], ['klaas', [5], -21]], kihid: [
    { p: 'koor', r: ['5 _ 7 _ _ _ . .', '5 _ 4 _ _ _ . .', O8], o: 1, g: -7 }, { p: 'flaz', r: [O8, O8, '. . 1 . . . . .'], o: 2, g: -13, n: .2 }, padi('tsello', -17, { a: 3 }), { p: '*', r: ['S . . . . . . .'], g: -12 }] },
  /* Sulge haud: seitse lööki, siis hall hommik lahtise kvindiga (terts puudub) */
  lopp_sulge: { v: 3, t: 50, l: 'e', lyok: .86, ak: ['1 7, 4 1', '1 1 5, 1', '6, 7,', '1 1 7, 1', '7, 7, 1 1', '4 5,'], vaibad: [['koor', [1, 5], -8], ['orel', [1], -14]], kihid: [
    { p: 'kell', r: ['5 . . . . . . .', '4 . . . . . . .', '3 . . . . . . .', '2 . . . . . . .', '1 . . . . . . .', '7, . . . . . . .', '1 . . . . . . .'], o: 1, g: -4, kuni: 7 }, { p: 'kannel', r: ['5 5 4 3 4 5 5 _', '3 4 5 4 2 2 1 _', O8, '5 4 5 4 2 4 5 _', '4 2 1 7, 1 _ _ _', O8], o: 1, g: -3, a: 12, n: .1 }, murdub(['a . c . d . c .'], -11, { a: 12 }), padi('tsello', -11, { a: 11, n: -.2 }), padi('viiul', -17, { a: 18, kesk: 19, n: .3 })] },
  /* Anna oma nimi: laulja unustab iga ringiga ühe silbi, lõpuks on alles hingetõmme */
  lopp_anna: { t: 50, l: 'e', lyok: .74, ak: ['1 3', '1 4 7, 1'], vaibad: [['kooruu', [1, 5], -14], ['udu', [1], -14]], kihid: [
    { p: 'ohh', r: ['5 7 5 4 3 4 5 _', '3 5 4 3 2 3 1 _'], o: 1, g: -4, kaob: 1, n: .05 }, murdub(['a . c . d . c .'], -8, { kaob: 1, n: -.1 }), padi('tsello', -16, { kuni: 14 }), { p: 'koor', r: tyhi(4).concat('1 _ _ _ _ _ _ _', O8, O8, O8), o: 0, g: -13, a: 8 }] },
  /* Ütle talle tema nimi: ainus koht, kus motiiv saab vastuse (4 → 3 → 1, duur). Ta tõuseb, läheb üle mere ja jätab taeva punaseks. */
  lopp_ytle: { v: -3, t: 45, l: 'j', lyok: .64, ak: ['1', '4', '1', '1', '1 1 6, 1', '4 1', '1 6, 4 1', '4 5, 1 1'], vaibad: [['koor', [1, 5], -10], ['udu', [1, 3], -12], ['orel', [1], -14]], kihid: [
    { p: 'koor', r: ['5 _ 7b _ _ _ . .', '5 _ 4 _ _ _ . .', '3 _ _ _ _ _ _ _', '1 _ _ _ _ _ _ _'], o: 1, g: -2, kuni: 8 }, { p: 'kell', r: ['5 . 7b . . . . .', '5 . 4 . . . . .', '3 . . . . . . .', '1 . . . . . . .'], o: 2, g: -10, kuni: 8 }, padi('koor', -8, { kesk: 7 }), padi('tsello', -10, { n: -.2 }), padi('viiul', -13, { a: 4, kesk: 19, n: .3 }), { p: 'kannel', r: [O8, O8, "1/3 5/1' 3'/5' 1''/_ _ _ _ _", '1 3 5 1\' 3\' _ _ _', '5 1\' 3\' 2\' 1\' 6 5 _', '4 6 1\' 6 5 3 1 _', '3 5 6 1\' 6 5 3 _', '4 3 2 5, 1 _ _ _'], o: 1, g: -3, n: .15 }, murdub(['a . c d e . d c'], -10, { a: 4 }), { p: 'sarv', r: ['5 _ _ _ 3 _ _ _', '4 _ _ _ 5 _ _ _', '5 _ _ _ _ _ _ _', "3 _ 5 _ 1' _ _ _"], o: 1, g: -9, a: 8, n: .4 }, { p: 'timpan', r: ['a . . . . . . .', 'a . . . . . a a'], g: -9, a: 4, kuni: 24 }, { p: '*', r: ['D? . . . d? . . .', 'D? . . . d? . d? .'], g: -9, a: 4, kuni: 24 }] }
};
TEEMA.kaev = TEEMA.krypt;
/* Keerutatud tagurpidi kannel (Sinu vari) */
pill('tagur', rida(52, 76, 4), -21, () => 1.1, (r, m) => { kast(kannel(r, m, { T: 1.6, d: 1.05 })); r.tagurpidi(); });
/* Koorinoodid mängitakse vaiba silmusest (algus juhuslikust kohast), seepärast on need eraldi loendis */
const VAIBAPILL = { koor2: 'koor2', kooraa: 'kooraa', koor: 'koor', kooruu: 'kooruu', orel: 'orel' };

/* Rea lugemine: tagastab [{ i pooliklöökides, n: [pooltooni toonikast | { a: mitmes akordi heli, o: oktav } | trummi täht], l pikkus löökides, v tugevus }] */
const aste = (L, a) => L[(((a - 1) % 7) + 7) % 7] + 12 * Math.floor((a - 1) / 7), oktav = z => (z.match(/'/g) || []).length - (z.match(/,/g) || []).length;
const loeRida = (s, laad, trumm, nihe) => {
  const T = s.trim().split(/\s+/), V = []; let viim = [];
  T.forEach((tk, b) => tk.split('/').forEach((q, h, all) => {
    const i = b * 2 + h * (2 / all.length), pikk = 1 / all.length; if (q === '.') { viim = []; return; } if (q === '_') { for (const e of viim) e.l += pikk; return; }
    let v = 1; if (/!/.test(q)) v = 1.25; if (/\?/.test(q)) v = .6; q = q.replace(/[!?]/g, ''); if (trumm) { viim = [{ i, n: [q], l: pikk, v }]; V.push(viim[0]); return; }
    const L = LAAD[laad], n = q.split('&').map(z => { if (/^[a-g]/.test(z)) return { a: z.charCodeAt(0) - 97, o: oktav(z) }; const a = parseInt(z, 10) + (nihe || 0); return aste(L, a) + 12 * oktav(z) + (/b/.test(z) ? -(L[(a - 1) % 7] === LAAD.e[(a - 1) % 7] ? 0 : 1) : 0) + (/#/.test(z) ? 1 : 0); }); viim = [{ i, n, l: pikk, v }]; V.push(viim[0]);
  })); return V;
};
/* Harmoonia: iga rida → [akord, …], akord = kolm pooltooni toonikast alt üles */
const AKORDID = {}; const teemaAkordid = n => AKORDID[n] || (AKORDID[n] = (TEEMA[n].ak || ['1o']).map(r => r.trim().split(/\s+/).map(z => { const d = parseInt(z, 10), L = LAAD[TEEMA[n].l], o = 12 * oktav(z), K = /o/.test(z) ? [0, 4, 7] : /s/.test(z) ? [0, 3, 4] : /z/.test(z) ? [0, 1, 4] : [0, 2, 4]; return K.map(k => aste(L, d + k) + o); })));
/* Käiv akord: rida ja koht reas (pooliklöökides) */
const akordKoht = (n, rida, i) => { const R = teemaAkordid(n), r = R[rida % R.length], N = (TEEMA[n].takt || 8) * 2; return r[Math.min(r.length - 1, Math.floor(i / N * r.length + 1e-6))]; };
const akordist = (A, s) => (typeof s === 'number' ? s : A[s.a % 3] + 12 * Math.floor(s.a / 3) + 12 * s.o);
/* Padi: akordi hääled liiguvad lähimasse kohta, mitte ei hüppa koos põhinoodiga. kesk = kõrgus toonikast pooltoonides, mille ümber hääled seisavad. Bass: ainult põhinoot. */
const padiread = (n, k) => {
  const takt = TEEMA[n].takt || 8, kesk = k.kesk === undefined ? 6 : k.kesk; let eel = null; const read = teemaAkordid(n).map(r => {
    const V = []; r.forEach((A, j) => { const viim = V[V.length - 1], l = takt / r.length; if (j && r[j].join() === r[j - 1].join()) { viim.l += l; return; } let S; if (k.m === 'bass') S = [A[0]]; else {
      const P = [...new Set(A.map(x => ((x % 12) + 12) % 12))].sort((x, y) => x - y); let pm = 1e9; for (let p = 0; p < P.length; p++) for (const okt of [-24, -12, 0, 12, 24]) { const C = []; for (let h = 0; h < 3; h++) C.push(P[(p + h) % P.length] + okt + 12 * Math.floor((p + h) / P.length)); const ka = (C[0] + C[1] + C[2]) / 3, hind = (eel ? C.reduce((s, x, h) => s + Math.abs(x - eel[h]), 0) : 0) + Math.abs(ka - kesk) * (eel ? .7 : 1); if (hind < pm) { pm = hind; S = C; } } eel = S; }
      V.push({ i: j * l * 2, n: S, l, v: 1 }); }); return V; }); return read;
};

/* ==================== 9. KETT JA HÄÄLED ====================
   efektid, muusika ja taust (igaühel oma tugevus) → kokku → kompressor → pehme piiraja (tipp alla .97) → väljund; kõrval üks ühine kaja, mille ruum vahetub paigaga. */
const RUUM = {                                                         // d kaja pikkus s, tume: heleduse piir Hz, vara: esimesed peegeldused, g kaja tugevus
  valjas: { d: 1.5, tume: 2400, vara: .5, hor: .35, g: .62 }, maja: { d: .75, tume: 3200, vara: .8, hor: .8, g: .7 }, saal: { d: 1.7, tume: 2600, vara: .6, hor: .8, g: .8 },
  krypt: { d: 3, tume: 3400, vara: .5, hor: 1, g: 1 }, koobas: { d: 2.2, tume: 1300, vara: .7, hor: 1, g: 1 }, haud: { d: 3.2, tume: 1000, vara: .3, hor: 1, g: 1.05 }, muusika: { d: 2.7, tume: 3900, vara: .3, hor: 1, g: .95 }
};
/* Kaja impulss: hajus müra, mille kõrged kustuvad enne madalaid, ja mõned varased peegeldused */
function* teeRuum(n) {
  const q = RUUM[n], hz = MADAL, N = Math.ceil(q.d * 1.15 * hz), r = juhus('ruum' + n), L = []; for (let ch = 0; ch < 2; ch++) {
    const b = new Riba(N / hz, hz, r), M = myratabel(), j = Math.floor(r() * 60000), a = 1 - Math.exp(-TAU * q.tume / hz), kl = Math.pow(10, -3 / (q.d * hz)), kh = Math.pow(10, -3 / (q.d * .38 * hz)); let s = 0, el = 1, eh = 1, u = 0; const alg = Math.round(.012 * hz), tous = Math.round(.03 * hz);
    for (let i = 0; i < b.n; i++) { const x = M[(j + i) & 131071]; s += (x - s) * a; u += (s - u) * .02; const k = i < alg ? 0 : Math.min(1, (i - alg) / tous); b.b[i] = ((s - u) * el * 1.6 + (x - s) * eh * .55) * k * q.hor; el *= kl; eh *= kh; }
    for (let i = 0; i < 9; i++) { const t = Math.round((.007 + .055 * Math.pow((i + r()) / 9, 1.2)) * hz), g = q.vara * (1 - i * .08) * (r() < .5 ? -1 : 1) * 2.2; for (let k = 0; k < 14 && t + k < b.n; k++) b.b[t + k] += g * Math.exp(-k * .42) * (k ? 1 : .5); } L.push(b); yield;
  }
  let e = 0; for (const c of L) for (const x of c.b) e += x * x; const g = q.g / Math.sqrt(e / 2); for (const c of L) for (let i = 0; i < c.n; i++) c.b[i] *= g; return L;
}
/* Kaja puhver peab olema sama sagedusega kui kontekst */
const umberHz = (c, hz) => { if (c.hz === hz) return c; const k = c.hz / hz, q = new Riba(c.n / c.hz, hz), S = c.b; for (let i = 0; i < q.n; i++) { const p = i * k, j = p | 0, u = p - j; q.b[i] = ((S[j] || 0) * (1 - u) + (S[j + 1] || 0) * u) * k; } return q; };
/* Retsepti salvestaja: kutsed jäetakse meelde ja tehakse hiljem ühekaupa, kaadri ajast suurt tükki võtmata */
class Salvestaja { constructor(d, hz, rnd) { this.hz = hz; this.n = Math.ceil(d * hz); this.rnd = rnd; this.ops = []; } }
for (const m of Object.getOwnPropertyNames(Riba.prototype)) if (m !== 'constructor' && m[0] !== '_') Salvestaja.prototype[m] = function (...a) { this.ops.push([m, a]); return this; };
function* teeRetsept(q, seeme, arg) { const rnd = juhus(seeme), d = typeof q.d === 'function' ? q.d(arg) : q.d, s = new Salvestaja(d, q.hz, rnd), r = new Riba(d, q.hz, rnd); q.tee(s, arg); for (const [m, a] of s.ops) { r[m](...a); yield; } valmis(r, q.siht); return [r]; }

const MAKS_HAALI = 44, MAKS_NOOTE = 28, MALU = 52e6, KORRAGA = 4;
/* Üks helimasin: puhvrid, kett, hääled ja silmused */
const looMasin = o => {
  const AC = G.AudioContext || G.webkitAudioContext, m = { ctx: o.ctx || null, sees: o.sees !== false, efektid: o.sees !== false, vead: [], puudu: new Set(), viimati: new Map(), haaled: [], silmused: new Map(), ruum: '', mangitud: 0, varastatud: 0, maks: MAKS_HAALI, maksNoote: MAKS_NOOTE, kohe: 0 }, varu = o.varu || new Map(); let K = null, too = null, bait = 0, lahtija = null, laadimas = 0; const jarg = [[], [], [], []], jrk = new Map(), pakib = new Map(), rikkis = new Set(); let hoitud = [], hiljem = [];
  m.viga = e => { if (m.vead.length < 30) m.vead.push(String((e && e.stack) || e)); }; const ohutu = m.ohutu = (f, d) => { try { return f(); } catch (e) { m.viga(e); return d; } };
  /* ---------- Puhvrid. Võti: e:nimi#variant · p:pill:noot · v:vaip · o:põhi · i:ruum ---------- */
  /* ---------- Salvestuse lahti pakkimine (brauser teeb seda kõrvallõimes) ---------- */
  const lahtija1 = () => { if (lahtija) return lahtija; const OC = G.OfflineAudioContext || G.webkitOfflineAudioContext; try { lahtija = new OC(1, 64, HZ); } catch (e) { lahtija = m.ctx; } return lahtija; };
  const lahti = b64 => new Promise((ok, ei) => { const s = atob(b64), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); const c = lahtija1(); if (!c) return ei(new Error('helikonteksti ei ole')); const kell = setTimeout(() => ei(new Error('heli ei pakkinud lahti')), 9000), hea = b => { clearTimeout(kell); ok(b); }, halb = e => { clearTimeout(kell); ei(e || new Error('vigane heli')); }; const p = c.decodeAudioData(u.buffer, hea, halb); if (p && p.then) p.then(hea, halb); });
  const sihtV = v => { const [l, a] = v.split(/[:#]/); return l === 'e' ? E[a] && E[a].siht : l === 'p' ? (SALVPILL[a] || [-22])[0] : l === 'v' ? (Object.values(SALVVAIP).find(q => q[0] === a) || [0, -25])[1] : PO[a] ? PO[a].siht : -34; };
  const paki = v => {
    const q = salvestus(v), p = lahti(q[0]).then(b => { pakib.delete(v); if (m.surnud) return; const ring = v[0] === 'v' || v[0] === 'o', k = b.sampleRate / HZ; let n0 = 0; if (!ring) { const x = b.getChannelData(0), t = q[2] * k, M = Math.min(x.length, Math.round(t + 4000)); let i = 0; while (i < M && Math.abs(x[i]) < .267) i++; n0 = i < M ? piira(i - t, 0, 3200) : 1105 * k; } b.tr = { g: dB(sihtV(v) - q[1]), n0: n0 / b.sampleRate, la: num(q[3]) + n0 / b.sampleRate, ll: q[4] || 0 }; const n = b.length * b.numberOfChannels * 4; bait += n; varu.set(v, { L: null, ab: b, n, t: nyydMs() }); if (bait > MALU && !o.varu) koli(); hilised(v); }, () => { pakib.delete(v); rikkis.add(v); m.telli(v, 1); }); pakib.set(v, p); return p;
  };
  /* Heli, mida oli vaja kohe, aga mis oli veel lahti pakkimata: kõlab siis, kui see jõudis valmis 0,14 s jooksul */
  const hilised = v => { if (!hiljem.length || !m.ctx) return; const t = m.ctx.currentTime, L = hiljem; hiljem = []; for (const h of L) { if (t - h.t > .14) continue; if (v.slice(2).split('#')[0] === h.n) ohutu(() => m.mangi(h.n, h.q)); else hiljem.push(h); } };
  /* Pakk jõudis kohale: sünteesitud asendused lähevad minema, oodanud tellimused jätkuvad */
  const vabasta1 = () => { if (hoitud.length && !hoitud.some(teel)) { const L = hoitud; hoitud = []; for (const v of L) m.telli(v, 3); } };
  m.pakkTuli = id => { const P = pakk(id); if (!P) return; for (const v of [...varu.keys()]) { const q = varu.get(v); if (q.L || !q.ab || !q.ab.tr) { if (salvestus(v)) { bait -= q.n; varu.delete(v); m.telli(v, 3); } } } vabasta1(); };
  /* Pakid laetakse kahekaupa; ebaõnnestunut proovitakse veel kord */
  m.laePakid = () => { if (laadimas || o.ctx) return; laadimas = 1; PAKISEIS.alg = nyydMs(); if (!G.document || !G.document.createElement) return; for (const id of PAKIJRK) if (!pakk(id) && PAKISEIS[id] !== -1) PAKISEIS[id] = PAKISEIS[id] || 1; let i = 0; const yks = async () => { while (i < PAKIJRK.length && !m.surnud) { const id = PAKIJRK[i++]; let hea = await laePakk(id); if (!hea && !m.surnud) { await new Promise(r => setTimeout(r, 3000)); hea = await laePakk(id); } if (hea && !m.surnud) ohutu(() => m.pakkTuli(id)); } }; yks(); yks(); };
  const generaator = v => { const [l, a, b] = v.split(':'); if (l === 'e') { const [n, i] = a.split('#'); return E[n] ? teeRetsept(E[n], n + '#' + i) : null; } if (l === 'p') return PILL[a] ? teeRetsept(PILL[a], v, +b) : null; if (l === 'v') return VAIP[a] ? teeVaip(a) : null; if (l === 'o') return PO[a] ? teePohi(a) : null; if (l === 'i') return RUUM[a] ? teeRuum(a) : null; return null; };
  const hoiule = (v, L) => { let n = 0; for (const c of L) n += c.n * 4; bait += n; varu.set(v, { L, ab: null, n, t: nyydMs() }); if (bait > MALU && !o.varu) koli(); };
  /* Kui mälu on palju, unusta kõige ammem kasutatud (silmused ja vaibad jäävad, viimase poole minuti helid samuti, kuni kokku on alla 70 MB) */
  const koli = () => { const kasutusel = new Set(), piir = nyydMs() - 30000; for (const q of m.silmused.values()) kasutusel.add(q.v); for (const [v, q] of [...varu].sort((a, b) => a[1].t - b[1].t)) { if (bait < MALU * .8 || (q.t > piir && bait < MALU * 1.6)) break; if (kasutusel.has(v) || v[0] === 'i' || v[0] === 'v') continue; bait -= q.n; varu.delete(v); } };
  /* Tellimine tähtsuse järgi: 0 kohe vaja · 1 relv, tabamused, vaibad · 2 rahulik muusika · 3 ülejäänud */
  m.telli = (v, pr) => { if (!m.efektid && (v[0] === 'e' || v[0] === 'o')) return; pr = pr === undefined ? 3 : pr; if (varu.has(v) || pakib.has(v) || (too && too.v === v)) return; const vana = jrk.get(v); if (vana !== undefined) { if (vana <= pr) return; const L = jarg[vana], i = L.indexOf(v); if (i >= 0) L.splice(i, 1); } jrk.set(v, pr); jarg[pr].push(v); };
  m.telliE = (n, pr) => { const e = E[n]; if (!e) { m.puudu.add(n); return; } for (let i = 0; i < mitu(e); i++) m.telli('e:' + n + '#' + i, i ? 3 : pr); }; const jargmine = () => { for (const L of jarg) if (L.length) { const v = L.shift(); jrk.delete(v); return v; } return null; };
  const lopeta = v => { const g = too && too.v === v ? too.g : generaator(v); if (too && too.v === v) too = null; if (!g) return; let s = g.next(); while (!s.done) s = g.next(); hoiule(v, s.value); };
  /* Tee järjekorda kuni ms millisekundit */
  m.tootle = ms => { if (!m.sees && !o.ctx) return; const t0 = nyydMs(); vabasta1(); do { if (!too) { let v = jargmine(); while (v && varu.has(v)) v = jargmine(); if (!v) return; if (salvestus(v) && !rikkis.has(v)) { if (pakib.size >= KORRAGA && !o.ctx) { jrk.set(v, 0); jarg[0].unshift(v); return; } paki(v); continue; } if (teel(v)) { hoitud.push(v); continue; } const g = generaator(v); if (!g) continue; too = { v, g }; } try { const s = too.g.next(); if (s.done) { hoiule(too.v, s.value); too = null; } } catch (e) { m.viga(e); too = null; } } while (nyydMs() - t0 < ms); };
  m.koik = () => { let n = 0; while (m.ootel() && n++ < 1e6) m.tootle(1e9); }; m.ootel = () => jrk.size + pakib.size + (too ? 1 : 0); m.koik = () => { let n = 0; while (jrk.size + (too ? 1 : 0) && (o.ctx || pakib.size < KORRAGA) && n++ < 1e6) m.tootle(1e9); }; m.valmistu = async () => { for (let i = 0; i < 400; i++) { m.koik(); if (!pakib.size) return; await Promise.all(pakib.values()); } };
  const ab = m.ab = (v, kohe) => { let q = varu.get(v); if (!q) { if (!kohe || (salvestus(v) && !rikkis.has(v))) { m.telli(v, 0); return null; } ohutu(() => lopeta(v)); q = varu.get(v); if (!q) return null; } if (!q.ab) { const L = v[0] === 'i' ? q.L.map(c => umberHz(c, m.ctx.sampleRate)) : q.L, b = m.ctx.createBuffer(L.length, L[0].n, L[0].hz); for (let i = 0; i < L.length; i++) if (b.copyToChannel) b.copyToChannel(L[i].b, i); else b.getChannelData(i).set(L[i].b); q.ab = b; q.L = null; } q.t = nyydMs(); return q.ab; };
  m.on = v => varu.has(v);
  /* ---------- Kett ---------- */
  const gain = (v, ...kuhu) => { const g = m.ctx.createGain(); g.gain.value = v; for (const k of kuhu) g.connect(k); return g; };
  const ehita = () => {
    const c = m.ctx; K = m.K = {}; K.valja = gain(m.sees ? 1 : 0, c.destination); const kl = c.createWaveShaper(), C = new Float32Array(4097); for (let i = 0; i < 4097; i++) { const v = (i / 2048 - 1) * 2.5, a = Math.abs(v); C[i] = Math.sign(v) * (a < .6 ? a : .6 + .36 * Math.tanh((a - .6) / .36)); } kl.curve = C; kl.connect(K.valja);
    const el = gain(.4, kl), ko = c.createDynamicsCompressor(); ko.threshold.value = -13; ko.knee.value = 12; ko.ratio.value = 3; ko.attack.value = .005; ko.release.value = .17; K.jarel = gain(dB(-2.2), el); ko.connect(K.jarel); K.kokku = gain(1, ko);      // kompressor lisab ise umbes 2,8 dB; koos sellega jääb vaikne heli muutmata
    K.efekt = gain(1, K.kokku); K.muusika = gain(1, K.kokku); K.taust = gain(1, K.kokku); K.vaibM = gain(1, K.muusika); K.vaibT = gain(1, K.taust);                       // vaib…: hetkeline vaigistus (leid, surm)
    K.kajaF = c.createBiquadFilter(); K.kajaF.type = 'highpass'; K.kajaF.frequency.value = 190; K.kajaF.Q.value = .5; K.kajaS = gain(1, K.kajaF);      // bass kajasse ei lähe, muidu muutub lahing mudaseks
    const siin = (kuhu, kuiv, marg) => { const s = gain(1), a = gain(kuiv, kuhu); s.connect(a); if (marg) s.connect(gain(marg, K.kajaS)); return s; };
    K.e = [siin(K.efekt, 1, 0), siin(K.efekt, 1, .13), siin(K.efekt, .92, .3), siin(K.efekt, .85, .5)]; K.t = [siin(K.vaibT, 1, .1), siin(K.vaibT, .6, .5), siin(K.vaibT, .26, .85)]; K.saal = gain(1); K.m = gain(1, K.vaibM); K.m.connect(gain(.42, K.saal));
  };
  const kajaRuum = n => { if (!RUUM[n]) n = 'valjas'; m.ruumSoov = n; };
  /* Kaja vahetub siis, kui impulss on valmis: vana hääbub, uus tuleb asemele */
  const ruumiks = () => { const n = m.ruumSoov; if (!n || n === m.ruum || !K) return; const b = ab('i:' + n); if (!b) return; const c = m.ctx, t = c.currentTime, k = c.createConvolver(); k.normalize = false; k.buffer = b; const g = gain(0, K.kokku); k.connect(g); K.kajaF.connect(k); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(1, t + .4); const vana = m.kaja; if (vana) { K.kajaF.disconnect(vana.k); vana.g.gain.setTargetAtTime(0, t, .5); vana.lopp = t + 3; (m.vanad = m.vanad || []).push(vana); } m.kaja = { k, g }; m.ruum = n; };
  /* Muusika saal: üks ja sama ruum igas paigas, et pillid kõlaksid koos (efektidel ja taustal on paiga kaja) */
  const saaliks = () => { if (m.saal || !K) return; const b = ab('i:muusika'); if (!b) return; const k = m.ctx.createConvolver(); k.normalize = false; k.buffer = b; K.saal.connect(k); k.connect(K.kokku); m.saal = k; }; m.saaliks = () => ohutu(saaliks);
  /* ---------- Hääled ---------- */
  const onPan = () => typeof m.ctx.createStereoPanner === 'function';
  const vabasta = h => { try { h.s.disconnect(); h.g.disconnect(); if (h.p) h.p.disconnect(); if (h.f) h.f.disconnect(); } catch (e) { /* juba lahti */ } };
  const korista = m.korista = () => { const t = m.ctx.currentTime, L = m.haaled; let n = 0; for (const h of L) { if (h.lopp + .06 < t) vabasta(h); else L[n++] = h; } L.length = n; if (m.vanad && m.vanad.length) m.vanad = m.vanad.filter(v => { if (v.lopp > t) return true; try { v.g.disconnect(); v.k.disconnect(); } catch (e) { /* lahti */ } return false; }); };
  const katkesta = m.katkesta = (h, aeg) => { const t = m.ctx.currentTime, a = aeg || .012; try { const p = h.g.gain; if (p.cancelAndHoldAtTime) p.cancelAndHoldAtTime(t); else { const v = p.value; p.cancelScheduledValues(t); p.setValueAtTime(v, t); } p.setTargetAtTime(0, t, a / 3); h.s.stop(t + a * 2 + .01); } catch (e) { /* ei alanud veel */ } h.lopp = Math.min(h.lopp, t + a * 2 + .01); };
  /* b puhver; q: g tugevus, kiirus, pan, siht (sõlm), t algus, pri tähtsus, noot 1 = muusika, lp Hz, sisse, kestus + valja, alg (silmuse koht), loop */
  const haal = m.haal = (b, q) => {
    const c = m.ctx, L = m.haaled, nyyd = c.currentTime, t = Math.max(nyyd, q.t || 0); let sama = 0, elus = 0; for (const h of L) if (h.lopp > nyyd && !h.varas) { elus++; if (h.noot && h.lopp > t) sama++; }
    if (elus >= m.maks || (q.noot && sama >= m.maksNoote)) { let o1 = null, pm = 1e9; for (const h of L) { if (h.varas || h.lopp <= nyyd || (q.noot && sama >= m.maksNoote && !h.noot)) continue; const p = h.pri * 100 - Math.max(0, nyyd - h.t) * 9 + (h.t > nyyd ? 40 : 0); if (p < pm) { pm = p; o1 = h; } } if (!o1 || (o1.pri > (q.pri || 1) && !q.noot)) return null; o1.varas = 1; m.varastatud++; if (o1.t > nyyd + .02) { try { o1.s.stop(nyyd); } catch (e) { /* */ } o1.lopp = nyyd; } else katkesta(o1); }
    const s = c.createBufferSource(), g = c.createGain(), v = q.kiirus || 1, z = b.tr || null, G0 = Math.max(0, q.g === undefined ? 1 : q.g) * (z ? z.g : 1); s.buffer = b; s.playbackRate.value = v; let ots = s, f = null, p = null; if (q.lp && q.lp < 9000) { f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = q.lp; f.Q.value = .5; ots.connect(f); ots = f; } ots.connect(g); ots = g; if (q.pan && onPan()) { p = c.createStereoPanner(); p.pan.value = piira(q.pan, -1, 1); ots.connect(p); ots = p; } ots.connect(q.siht);
    let kestus = (b.duration - (z ? z.n0 : 0)) / v; if (q.loop) { s.loop = true; if (z && z.ll) { s.loopStart = z.la; s.loopEnd = z.la + z.ll; } kestus = 1e6; } const a = q.sisse || 0; if (a) { g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(G0, t + a); } else g.gain.setValueAtTime(G0, t); if (q.kestus) { const vl = q.valja || .1, lt = t + Math.max(a, q.kestus); if (q.loop || lt - t + vl * 3 < kestus) { g.gain.setValueAtTime(G0, lt); g.gain.setTargetAtTime(0, lt, vl / 2.5); kestus = Math.min(kestus, lt - t + vl * 2.4); } }
    s.start(t, q.alg || (z ? z.n0 : 0)); if (kestus < 1e5) s.stop(t + kestus + .01); const h = { s, g, p, f, t, loodud: nyyd, lopp: t + kestus, pri: q.pri === undefined ? 1 : q.pri, noot: q.noot || 0, silt: q.silt || '', v0: G0 }; s.onended = () => { const i = L.indexOf(h); if (i >= 0) L.splice(i, 1); vabasta(h); }; L.push(h); m.mangitud++; return h;
  };
  /* Efekt nime järgi. q: g dB, pan, kaugus m, t viide s, kiirus, pri, ruum (kaja 0–3), taust 1, vahe s, silt */
  m.mangi = (n, q) => {
    if (!m.valmis() || !m.efektid) return null; const e = E[n]; if (!e) { m.puudu.add(n); return null; } q = q || {}; const t = m.ctx.currentTime + (q.t || 0), eel = m.viimati.get(n), vahe = Math.max(.04, q.vahe || 0); if (eel !== undefined && Math.abs(t - eel) < vahe - 1e-4) return null; const d = q.kaugus || 0; if (d > 26) return null;
    // puuduva heli arvutab kohe ainult siis, kui see on lühike või tähtis, ja kõige rohkem ühe kaadri kohta; muidu jääb see kord vahele
    let b = null; const N = mitu(e), i0 = Math.floor(Math.random() * N), eelmine = N > 1 ? e.viim : -1; let vali = -1; for (let i = 0; i < N; i++) { const j = (i0 + i) % N; if (varu.has('e:' + n + '#' + j) && (vali < 0 || vali === eelmine)) vali = j; } if (vali >= 0) { b = ab('e:' + n + '#' + vali); e.viim = vali; }
    if (!b) { if (salvestus('e:' + n + '#0') && !rikkis.has('e:' + n + '#0')) { m.telliE(n, 0); if (!o.ctx && !q.hilja && hiljem.length < 12) hiljem.push({ n, q: Object.assign({}, q, { hilja: 1 }), t }); return null; } if (!o.ctx && (m.kohe > 0 || e.d * e.hz > 52000) && (q.pri || 1) < 4) { m.telliE(n, 0); return null; } m.kohe++; b = ab('e:' + n + '#0', 1); if (N > 1) m.telliE(n); } else if (N > 1 && !varu.has('e:' + n + '#' + (N - 1))) m.telliE(n); if (!b) return null; m.viimati.set(n, t);
    const du = Math.max(0, d - 2.5) / 5, kg = 1 / (1 + Math.pow(du, 1.5)), lp = d > 7 ? 9000 * Math.exp(-(d - 7) / 8) : 0; let ru = q.ruum === undefined ? e.kaja : q.ruum; if (d > 8 && ru < 3) ru++;
    return haal(b, { g: dB((q.g || 0) + (Math.random() - .5) * 1.6) * kg, kiirus: (q.kiirus || 1) * (1 + (Math.random() - .5) * 2 * e.vaheldus), pan: q.pan || 0, lp: q.lp || lp, siht: q.taust === undefined ? K.e[ru] : K.t[q.taust], t, pri: q.pri === undefined ? 1 : q.pri, silt: q.silt });
  };
  /* Silmus (põhi, tuli, kumin): võti hoiab üht häält, tugevus muutub sujuvalt, 0 = lõpeta. q: siht, kiirus, pan, sisse (aeg), filter { l, f, q } */
  m.silmus = (voti, v, g, q) => {
    if (!m.valmis()) return null; if (!m.efektid) g = 0; let h = m.silmused.get(voti); const t = m.ctx.currentTime; q = q || {}; if (h && h.v !== v) { m.silmusMaha(voti, q.sisse || .5); h = null; }
    if (!h) { if (g < .002) return null; const b = ab(v); if (!b) return null; const c = m.ctx, s = c.createBufferSource(), gn = c.createGain(); s.buffer = b; s.loop = true; s.playbackRate.value = q.kiirus || 1; const z = b.tr || null; if (z) { s.loopStart = z.la; s.loopEnd = z.la + z.ll; } let ots = s, f = null, p = null; if (q.filter) { f = c.createBiquadFilter(); f.type = q.filter.l || 'lowpass'; f.frequency.value = q.filter.f; f.Q.value = q.filter.q || .6; ots.connect(f); ots = f; } ots.connect(gn); ots = gn; if (q.pan !== undefined && onPan()) { p = c.createStereoPanner(); p.pan.value = q.pan; ots.connect(p); ots = p; } ots.connect(q.siht || K.t[0]); gn.gain.setValueAtTime(0, t); s.start(t, z ? z.la + Math.random() * z.ll : Math.random() * b.duration * .9); h = { v, s, g: gn, f, p, tase: 0, pant: q.pan || 0, z: z ? z.g : 1 }; m.silmused.set(voti, h); }
    if (Math.abs(g - h.tase) > .004 * (1 + g) || (g === 0 && h.tase)) { h.g.gain.cancelScheduledValues(t); h.g.gain.setTargetAtTime(g * h.z, t, (q.sisse || .5) / 3); h.tase = g; h.null = g ? 0 : t; } if (h.p && q.pan !== undefined && Math.abs(q.pan - h.pant) > .04) { h.p.pan.setTargetAtTime(q.pan, t, .1); h.pant = q.pan; } if (!g && h.null && t - h.null > (q.sisse || .5) * 1.6) m.silmusMaha(voti, .05); return h;
  };
  m.silmusMaha = (voti, aeg) => { const h = m.silmused.get(voti); if (!h) return; m.silmused.delete(voti); const t = m.ctx.currentTime, a = aeg || .3; try { h.g.gain.cancelScheduledValues(t); h.g.gain.setTargetAtTime(0, t, a / 3); h.s.stop(t + a * 2); h.s.onended = () => vabasta(h); } catch (e) { m.viga(e); } };
  /* Hetkeline vaikus: muusika ja taust alla, siis tagasi */
  m.vaikus = (d, hoia, tagasi) => { if (!m.valmis() || !m.efektid) return; const t = m.ctx.currentTime; for (const g of [K.vaibM.gain, K.vaibT.gain]) { g.cancelScheduledValues(t); g.setTargetAtTime(dB(d), t, .035); g.setTargetAtTime(1, t + hoia, tagasi / 3); } };
  m.tugevus = (n, v, aeg) => { if (!K) return; const p = K[n].gain, t = m.ctx.currentTime; p.cancelScheduledValues(t); p.setTargetAtTime(v, t, (aeg || .25) / 3); };
  /* ---------- Ärkamine. Brauser lubab heli alles pärast puudutust või klahvi. ---------- */
  m.valmis = () => !!(m.ctx && K && m.sees && (o.ctx || m.ctx.state === 'running')); m.kajaRuum = kajaRuum; m.ruumiks = () => ohutu(ruumiks);
  m.arka = () => { if (o.ctx) { if (!K) ohutu(ehita); return; } if (!AC || !m.sees || m.surnud) return; ohutu(() => { if (!m.ctx) { try { m.ctx = new AC({ latencyHint: 'interactive' }); } catch (e) { m.ctx = new AC(); } ehita(); } if (m.ctx.state !== 'running' && m.ctx.state !== 'closed' && !m.peidus) { const s = m.ctx.createBufferSource(); s.buffer = m.ctx.createBuffer(1, 64, 22050); s.connect(m.ctx.destination); s.start(0); const p = m.ctx.resume(); if (p && p.catch) p.catch(() => {}); } }); };
  m.uinu = () => { if (o.ctx || !m.ctx) return; ohutu(() => { if (K) { const t = m.ctx.currentTime; K.valja.gain.cancelScheduledValues(t); K.valja.gain.setTargetAtTime(0, t, .015); } setTimeout(() => { if ((m.peidus || !m.sees) && m.ctx && m.ctx.state === 'running') { const p = m.ctx.suspend(); if (p && p.catch) p.catch(() => {}); } }, 90); }); };
  m.tagasi = () => { m.arka(); if (K && m.sees) ohutu(() => { const t = m.ctx.currentTime; K.valja.gain.cancelScheduledValues(t); K.valja.gain.setTargetAtTime(1, t, .03); }); };
  m.kinni = () => { m.surnud = 1; m.sees = false; for (const L of jarg) L.length = 0; jrk.clear(); too = null; if (m.ctx && !o.ctx) ohutu(() => { for (const h of m.haaled.slice()) { h.s.onended = null; vabasta(h); } for (const h of m.silmused.values()) vabasta(h); m.haaled.length = 0; m.silmused.clear(); const p = m.ctx.close && m.ctx.close(); if (p && p.catch) p.catch(() => {}); }); if (!o.varu) varu.clear(); bait = 0; }; m.bait = () => bait; m.varusid = () => varu.size;
  if (o.ctx) m.arka(); return m;
};
const nyydMs = () => (typeof performance !== 'undefined' && performance.now ? performance.now() : Date.now());

/* ==================== 10. MUUSIKA MÄNGIJA ====================
   Üks teema korraga; vana hääbub, uus tuleb. Noodid pannakse paika pool sekundit ette, kihtide tugevus järgib pinget kohe. */
const loeTeema = {}; const teemaKihid = n => loeTeema[n] || (loeTeema[n] = TEEMA[n].kihid.map(k => ({ k, trumm: k.p === '*', read: k.m ? padiread(n, k) : k.r.map(r => loeRida(r, TEEMA[n].l, k.p === '*', k.x)) })));
/* [sisse, välja] s: salvestustel on oma algus sees, sünteesitud häältel tuleb see siit */
const ATKA = { koor2: [.3, .8], kooraa: [.3, .8], kooruu: [.4, 1], poogen: [0, .22], ymin: [0, .2] }, ATKS = { tsello: [.03, .3], viiul: [.04, .32], koor: [.08, .6], ohh: [.06, .5], orel: [.02, .4], roog: [.01, .09], sarv: [.012, .3], tromboon: [.012, .28], poognal: [0, .12], klavessiin: [0, .14] };
const RINGLEB = { kannel: 1, flaz: 1, kell: 1, kivikell: 1, tagur: 1, klavessiin: 0, timpan: 1 };                                                     // keel jääb helisema ka siis, kui noot on läbi
/* Näpitud keeltel kõlab vaiksem noot ka pehmemalt */
const NAPP = { kannel: 1, klavessiin: 1, flaz: 1 };
const looMuusika = m => {
  const Z = { J: null, vanad: [], soov: '', pinge: 0, siht: 0, toon: 50, sees: true, jark: 1, boss: '', puhkus: 0, puhkA: 60, ette: .5 }, kord = {}; const nool = v => v * v * (3 - 2 * v);
  const kaal = (w, p) => (w ? nool(piira((p - w[0]) / Math.max(.01, w[1] - w[0]), 0, 1)) : 1);
  /* Kihi pill sellel ringil: igal teisel ringil võib viisi võtta teine pill (p2) */
  const kihiPill = (J, q) => { const k = q.k; if (!k.p2 || Math.floor(J.rida / q.read.length) % 2 === 0) return k; return q.teine || (q.teine = Object.assign({}, k, { p: k.p2, o: k.o2 === undefined ? k.o : k.o2, lisa: k.g2 || 0 })); };
  /* Mis noot ja milline puhver sellele kõige lähem on. v0 = tugevus: vali kiht on teine salvestus */
  const sagedus = (J, k, s) => { const st = ((s % 12) + 12) % 12; return noot(J.toon + 12 * (k.o || 0)) * Math.pow(2, Math.floor(s / 12)) * (J.vorde ? Math.pow(2, st / 12) : PUHAS[st]); };
  const koht = (J, k, s, v0, koik) => {
    let f = sagedus(J, k, s), midi = 69 + 12 * Math.log2(f / 440); const S = SALVPILL[k.p], N = S && pakinoodid('p', k.p);
    if (N) { while (midi < S[1] - .5) { midi += 12; f *= 2; } while (midi > S[2] + .5) { midi -= 12; f /= 2; } let b = N.m[0]; for (const q of N.m) if (Math.abs(q - midi) < Math.abs(b - midi)) b = q; const v = 'p:' + k.p + ':' + b; if (koik) return N.r ? Array.from({ length: Math.max(1, N.k) * N.r }, (_, i) => v + '/' + (N.k ? (Math.floor(i / N.r) + 1) + '' + (i % N.r + 1) : i)) : [v]; const r = N.r ? (kord[k.p] = num(kord[k.p]) + 1) % N.r : 0; return { v: N.r ? v + '/' + (N.k ? (v0 > 1.05 ? 2 : 1) + '' + (r + 1) : r) : v, kiirus: f / noot(b), midi: Math.round(midi), p: k.p, eel: S[3] }; }
    const p = VARUPILL[k.p] || k.p; let v, f0; if (VAIBAPILL[p]) { const n = VAIBAPILL[p]; v = 'v:' + n; f0 = noot(VAIP[n].m); } else { const P = PILL[p]; let b = P.noodid[0]; for (const q of P.noodid) if (Math.abs(q - midi) < Math.abs(b - midi)) b = q; v = 'p:' + p + ':' + b; f0 = noot(b); } return koik ? [v] : { v, kiirus: f / f0, midi: Math.round(midi), p, eel: 0 };
  };
  const trummiKoht = (k, c, v0, koik) => {
    const [n, g] = TRUMMID[c], N = pakinoodid('p', n); if (N) { const v = 'p:' + n + ':0'; if (koik) return N.r ? Array.from({ length: N.r }, (_, i) => v + '/' + i) : [v]; const vali = n === 'suurtrumm' ? (v0 > 1.1 ? 2 : (kord[n] = num(kord[n]) + 1) % 2) : N.r ? (kord[n] = num(kord[n]) + 1) % N.r : 0; return { v: N.r ? v + '/' + vali : v, kiirus: 1 + (Math.random() - .5) * .03, g, eel: 0 }; }
    const p = PILL[n] ? n : VARUPILL[n], P = PILL[p]; if (P.noodid[0] > 0) { const b = P.noodid.reduce((a, q) => (Math.abs(q - (k.hk || 40)) < Math.abs(a - (k.hk || 40)) ? q : a)), v = 'p:' + p + ':' + b; return koik ? [v] : { v, kiirus: Math.pow(2, ((k.hk || 40) - b) / 12), g, eel: 0 }; } return koik ? ['p:' + p + ':0'] : { v: 'p:' + p + ':0', kiirus: 1, g, eel: 0 };
  };
  const alus = n => { const T = TEEMA[n]; return T.t || (Z.toon > 53 ? Z.toon - 12 : Z.toon); };
  /* Vaiba hääled: salvestatud vaibal valitakse lähim alusnoot ja sama ring kõlab kahest kohast korraga (vasakul ja paremal) */
  const vaibaHaaled = (J, w) => w[1].map(a => {
    const L = LAAD[J.T.l], st = L[(a - 1) % 7] + 12 * Math.floor((a - 1) / 7); let f = noot(J.toon) * Math.pow(2, Math.floor(st / 12)) * PUHAS[((st % 12) + 12) % 12]; const S = SALVVAIP[w[0]], N = S && pakinoodid('v', S[0]);
    if (N) { if (w[0] === 'burdoon' && f > noot(47.5)) f /= 2; let b = N.m[0], kb = 1, hm = 9; for (const q of N.m) for (const o of [1, .5, 2]) { const h = Math.abs(Math.log2(f * o / noot(q))) + (o === 1 ? 0 : .34); if (h < hm) { hm = h; b = q; kb = f * o / noot(q); } } return { v: 'v:' + S[0] + ':' + b, k: kb, paar: 1 }; }
    const haalne = /^koor/.test(w[0]); let n = VAIP[w[0]] ? w[0] : 'koor', k = f / noot(VAIP[n].m); if (n === 'koor' && k > 1.6) { n = 'koor2'; k = f / noot(VAIP[n].m); } while (k < .55) k *= 2; while (k > (haalne ? 1.8 : 2.4)) k /= 2; return { v: 'v:' + n, k };
  });
  /* Kõik puhvrid, mida teema vajab (pinge 0 osad ees) */
  Z.vajab = n => {
    const T = TEEMA[n], J = { n, T, toon: alus(n), vorde: T.l === 'h', rida: 0 }, A = new Set(), B = new Set(), nr = teemaAkordid(n).length; for (const v of T.vaibad) for (const q of vaibaHaaled(J, v)) A.add(q.v);
    for (const q of teemaKihid(n)) { const S = q.k.w || (q.k.j && !q.k.j.includes(1)) ? B : A, pillid = [q.k].concat(q.k.p2 ? [Object.assign({}, q.k, { p: q.k.p2, o: q.k.o2 === undefined ? q.k.o : q.k.o2 })] : []); q.read.forEach((r, ri) => { for (const e of r) for (const c of e.n) { if (q.trumm) { for (const v of trummiKoht(q.k, c, 1, 1)) S.add(v); continue; } if (typeof c === 'number') { for (const k of pillid) for (const v of koht(J, k, c, 1, 1)) S.add(v); continue; } for (let r2 = 0; r2 < nr; r2++) for (const k of pillid) for (const v of koht(J, k, akordist(akordKoht(n, r2, e.i), c), 1, 1)) S.add(v); } }); }
    for (const v of A) B.delete(v); return { A: [...A], B: [...B] };
  };
  const kasutatav = n => (TEEMA[n] ? n : 'rand'), paris = () => !!(pakk('pillid') && pakk('vaibad'));
  const alusta = (n, o) => {
    o = o || {}; const T = TEEMA[n], c = m.ctx, t = c.currentTime, toon = alus(n), J = { n, T, toon, vorde: T.l === 'h', lyok: T.lyok, takt: T.takt || 8, i: 0, rida: 0, t: 0, alg: t, g: c.createGain(), kihid: [], vaibad: [], paris: paris() }; if (T.t) Z.toon = toon; J.g.gain.setValueAtTime(0, t); J.g.gain.linearRampToValueAtTime(1, t + (o.sisse || 1.6)); J.g.connect(m.K.m);
    for (const q of teemaKihid(n)) { const g = c.createGain(); g.gain.value = 0; let ots = g; if (q.k.n && c.createStereoPanner) { const p = c.createStereoPanner(); p.pan.value = q.k.n; g.connect(p); ots = p; } ots.connect(J.g); J.kihid.push({ q, g, ots, tase: 0, ev: null, luba: true }); }
    T.vaibad.forEach((v, i) => J.vaibad.push({ v, i, h: [] })); const vana = Z.J; if (vana) { vana.g.gain.cancelScheduledValues(t); vana.g.gain.setValueAtTime(vana.g.gain.value, t); vana.g.gain.linearRampToValueAtTime(0, t + (o.valja || 2.2)); vana.lopp = t + (o.valja || 2.2) + .1; Z.vanad.push(vana); } Z.J = J; m.viimaneTeema = n; return J;
  };
  const lahti = J => { try { J.g.disconnect(); for (const q of J.kihid) { q.g.disconnect(); if (q.ots !== q.g) q.ots.disconnect(); } for (const v of J.vaibad) for (const h of v.h) { try { h.s.stop(); } catch (e) { /* */ } h.s.disconnect(); h.g.disconnect(); if (h.p) h.p.disconnect(); } } catch (e) { m.viga(e); } };
  /* Kihtide ja vaipade tugevus pinge järgi */
  const tasemed = J => {
    const t = m.ctx.currentTime, boss = J.T.boss, js = boss ? Z.jark : 1; for (const q of J.kihid) { const k = q.q.k, on = (!k.j || k.j.includes(js)) && !(k.a > J.rida) && !(k.kuni <= J.rida), g = on ? dB(k.g || 0) * (boss ? dB(J.T.v || 0) : k.w ? kaal(k.w, Z.pinge) : dB(J.T.v || 0) * (1 - .7 * nool(piira((Z.pinge - .4) / .4, 0, 1)))) : 0; if (Math.abs(g - q.tase) > .01) { q.g.gain.setTargetAtTime(g, t, g > q.tase ? .35 : .8); q.tase = g; } }
    for (const v of J.vaibad) {
      const w = v.v, on = !w[4] || w[4].includes(js), g = on ? dB(w[2] - 2.5 + (J.T.v || 0)) * kaal(w[3], Z.pinge) * (Z.puhkus ? .3 : 1) * (1 + .32 * Math.sin((t - J.alg) * TAU / (13 + v.i * 4.7) + v.i * 2)) : 0;
      if (g > .002 && !v.h.length) {
        const osad = vaibaHaaled(J, w).map(q => ({ b: m.ab(q.v), k: q.k, paar: q.paar })); if (osad.every(q => q.b)) osad.forEach((q, i) => { for (const kylg of q.paar && m.ctx.createStereoPanner ? [-.65, .65] : [0]) { const s = m.ctx.createBufferSource(), gn = m.ctx.createGain(), z = q.b.tr; s.buffer = q.b; s.loop = true; if (z) { s.loopStart = z.la; s.loopEnd = z.la + z.ll; } s.playbackRate.value = q.k * (1 + kylg * .0011); gn.gain.value = 0; s.connect(gn); let p = null; if (kylg) { p = m.ctx.createStereoPanner(); p.pan.value = kylg; gn.connect(p); p.connect(J.g); } else gn.connect(J.g); s.start(t, z ? z.la + Math.random() * z.ll : Math.random() * q.b.duration * .9); v.h.push({ s, g: gn, p, k: (i ? .72 : 1) * (z ? z.g : 1) * (kylg ? .8 : 1) }); } }); v.tase = 0;
      }
      if (v.h.length && Math.abs(g - (v.tase || 0)) > .003 + .05 * g) { for (const h of v.h) h.g.gain.setTargetAtTime(g * h.k, t, .7); v.tase = g; }
    }
  };
  const klahv = (n, midi) => rasi(n + midi) / 4294967296;                                       // sama klahv on alati ühtmoodi vale või katki
  const mangiNoot = (J, q, e, t, lyok) => {
    const k = kihiPill(J, q.q), tr = q.q.trumm, tase = q.tase; if (tase < .004) return; if (k.kaob) { const alles = J.takt - Math.floor(J.rida / 2) * 1.5; if (e.i / 2 >= alles) return; }
    /* fraasil on kaar: vaikselt sisse, keskel kõige rohkem, lõpp vajub */
    const x = e.i / (J.takt * 2), kaar = tr || k.m ? 1 : .8 + .26 * Math.sin(Math.PI * Math.min(1, x * 1.12 + .08)), N = tr ? e.n : e.n.map(s => akordist(akordKoht(J.n, J.rida, e.i), s)).sort((a, b) => a - b), rull = !tr && N.length > 1 && RINGLEB[k.p] ? .038 : 0;
    N.forEach((s, j) => {
      const v0 = e.v * kaar * (.92 + Math.random() * .16), z = tr ? trummiKoht(k, s, v0) : koht(J, k, s, v0); if (k.katki && klahv('katki', z.midi) < k.katki) return; const b = m.ab(z.v); if (!b) return; const v = z.kiirus * (k.vale ? Math.pow(2, (klahv('vale', z.midi) - .5) * 2 * k.vale / 1200) : 1), S = b.tr, inim = (Math.random() - .5) * (tr ? .007 : k.m ? .03 : .014);
      const padi = k.m === 'padi', A = S ? ATKS[z.p] || [0, .1] : ATKA[z.p] || [0, .1], pikk = e.l * lyok * (k.p === 'poognal' ? .82 : 1), vaip = !S && !tr && VAIBAPILL[z.p], ring = RINGLEB[k.p], g = v0 * (e.i === 0 && !k.m ? 1.05 : 1) * (tr ? z.g : 1) * (vaip ? 1.25 : 1) * dB(k.lisa || 0) * (padi ? .8 : 1);
      m.haal(b, { g, kiirus: S && !tr ? v * Math.pow(2, (Math.random() - .5) * 5 / 1200) : v, lp: S && NAPP[z.p] ? 2600 + 7000 * v0 * v0 : 0, siht: q.g, t: Math.max(m.ctx.currentTime, t + inim + j * rull - num(z.eel)), noot: 1, pri: tr ? 2.2 : vaip || k.m ? 2.6 : 2, loop: vaip || !!(S && S.ll), alg: vaip ? Math.random() * b.duration * .9 : 0, sisse: padi ? Math.min(.55, pikk * .3) : A[0], kestus: tr ? 0 : ring ? (pikk < .24 ? .95 : pikk < .5 ? 1.4 : pikk < .8 ? 2.2 : pikk + 1.8) : pikk, valja: padi ? .9 : ring ? .5 : A[1] });
    });
  };
  /* Pool lööki edasi. Kas fraas kõlab, otsustatakse fraasi alguses (fr rida), mitte iga rea alguses: viis ei jää poole pealt katki. */
  const tikk = (J, t, pool) => {
    if (J.i === 0) for (const q of J.kihid) { const k = q.q.k, fr = k.fr || (k.q ? 2 : 1); if (J.rida % fr === 0 || q.rahus !== !Z.puhkus) { const p = (k.q ? k.q[0] + (k.q[1] - k.q[0]) * Z.pinge : 1) * (!J.T.boss && !k.w && !k.m && Z.pinge > .7 ? .6 : 1); q.luba = Math.random() < p; q.rahus = !Z.puhkus; } q.ev = q.tase > .004 && !Z.puhkus && q.luba ? q.q.read[J.rida % q.q.read.length] : null; }
    else if (J.i % 4 === 0) for (const q of J.kihid) if (!q.ev && q.q.k.w && q.tase > .03) q.ev = q.q.read[J.rida % q.q.read.length];        // lahing algas poole rea pealt: kiht tuleb kohe kaasa
    for (const q of J.kihid) if (q.ev) for (const e of q.ev) if (e.i >= J.i && e.i < J.i + 1 - 1e-6) mangiNoot(J, q, e, t + (e.i - J.i) * pool, pool * 2);
  };
  /* Rahus jääb muusika aeg-ajalt vait: siis on kuulda paika ennast ja mõnikord seda, kes hüüab (vt hyydSamm) */
  const PUHKAB = n => !/^(boss_|lopp|surm|avaleht|laadimine)/.test(n);
  const puhka = (dt, J) => { if (!PUHKAB(J.n) || Z.pinge > .12) { if (Z.puhkus) { Z.puhkus = 0; Z.puhkA = 70 + Math.random() * 50; } return; } if ((Z.puhkA -= dt) > 0) return; Z.puhkus = Z.puhkus ? 0 : 1; Z.puhkA = Z.puhkus ? 15 + Math.random() * 10 : 80 + Math.random() * 60; if (Z.puhkus && Z.vaikib) Z.vaikib(); };
  Z.samm = dt => {
    const t = m.ctx.currentTime; for (let i = Z.vanad.length - 1; i >= 0; i--) if (Z.vanad[i].lopp < t) { lahti(Z.vanad[i]); Z.vanad.splice(i, 1); } Z.pinge += (Z.siht - Z.pinge) * (1 - Math.exp(-dt * (Z.siht > Z.pinge ? 3 : 1.1)));
    const J = Z.J; if (!J || !Z.sees) return; puhka(dt, J); tasemed(J); const boss = J.T.boss; if (!J.t || J.t < t - .3) J.t = t + (J.t ? .05 : boss ? .15 : .5); let n = 0; while (J.t < t + Z.ette && n++ < 400) { const pool = J.lyok / 2 * (boss ? 1 - .06 * (Z.jark - 1) * (J.n === 'boss_vanapaike' && Z.jark === 3 ? -2 : 1) : (1 - .1 * Z.pinge) * (1 + .012 * Math.sin(J.rida * .9))); tikk(J, J.t, pool); J.t += pool; if (++J.i >= J.takt * 2) { J.i = 0; J.rida++; } }
  };
  /* Teema nime järgi. 'boss' → käiva bossi teema. Tagasi rahulikku teemasse minnakse väikese viitega, et piiril edasi-tagasi ei hüppaks. */
  Z.vali = (nimi, pinge, kohe) => {
    Z.siht = piira(num(pinge), 0, 1); let n = nimi === 'boss' ? 'boss_' + (Z.boss && TEEMA['boss_' + Z.boss] ? Z.boss : 'nimega') : nimi; if (!TEEMA[n]) { if (nimi) m.puudu.add('muusika:' + nimi); n = kasutatav(n); } if (n === Z.soov) { Z.lahkus = 0; return; } if (Z.soov.indexOf('boss_') === 0 && n.indexOf('boss_') !== 0 && !/^(surm|laadimine|lopp|avaleht)/.test(n) && !kohe) { if (!Z.lahkus) Z.lahkus = nyydMs(); if (nyydMs() - Z.lahkus < 2600) return; } Z.lahkus = Z.ootab = 0; Z.soov = n; tellib(n);
  };
  const tellib = n => { const V = Z.vajab(n), boss = TEEMA[n].boss; for (const v of V.A) m.telli(v, v[0] === 'v' || boss ? 1 : 2); for (const v of V.B) m.telli(v, boss ? 2 : 3); Z.tellitud = n + paris(); };
  /* Kuni pillide failid on teel, ootab muusika nende järel (kõige rohkem 12 s), mitte ei alusta sünteesitud pillidega */
  const ootaPille = () => { if (paris() || (PAKISEIS.pillid !== 1 && PAKISEIS.vaibad !== 1)) return false; if (!Z.pilliA) Z.pilliA = nyydMs(); return nyydMs() - Z.pilliA < 12000; };
  Z.uuenda = () => {
    if (!Z.sees || !Z.soov || ootaPille()) return; if (Z.tellitud !== Z.soov + paris()) tellib(Z.soov); const sama = Z.J && Z.J.n === Z.soov; if (sama && (Z.J.paris || !paris())) return; const vaja = Z.vajab(Z.soov).A.filter(v => v[0] === 'v' && v !== 'v:koor2'); if (!vaja.every(v => m.on(v))) { for (const v of vaja) m.telli(v, 0); if (!Z.ootab) Z.ootab = nyydMs(); if (nyydMs() - Z.ootab < 2500) return; } Z.ootab = 0;
    const boss = TEEMA[Z.soov].boss, kiire = boss || Z.soov === 'surm'; alusta(Z.soov, { sisse: kiire ? .5 : Z.soov.indexOf('lopp_') === 0 ? 1 : 2.2, valja: kiire ? .9 : 2.4 });
  };
  Z.vait = () => { const J = Z.J; if (J) { const t = m.ctx.currentTime; J.g.gain.cancelScheduledValues(t); J.g.gain.setTargetAtTime(0, t, .15); J.lopp = t + .8; Z.vanad.push(J); Z.J = null; } };
  /* Efekti kõrguse kordaja, et see kõlaks teemaga samas helistikus (retsepti alus on noot a) */
  Z.helistik = a => { let d = ((Z.toon - a) % 12 + 12) % 12; if (d > 6) d -= 12; return Math.pow(2, d / 12); };
  return Z;
};

/* ==================== 11. SÜNDMUSED ==================== */
/* Relv: [hoog, millal hoog kõige kiirem on s, tabamus, lask] */
const RELV = { koot: ['lyok_koot', .17, 'tab_koot'], vikat: ['lyok_vikat', .21, 'tab_vikat'], kirves: ['lyok_kirves', .18, 'tab_kirves'], mook: ['lyok_mook', .15, 'tab_mook'], nuga: ['lyok_nuga', .07, 'tab_nuga'], sirp: ['lyok_sirp', .13, 'tab_sirp'], kasi: ['lyok_kasi', .09, 'tab_kasi'], vibu: ['pinge_vibu', .34, 'tab_nool', 'lask_vibu'], amb: ['kukk', .07, 'tab_polt', 'lask_amb'], pyss: ['kukk', .07, 'tab_kuul', 'lask_pyss'], sau: ['', 0, 'tab_hing', 'lask_sau'] };
/* Millest vastane on (muu: liigi järgi) */
const MATER = { kondine: 'luu', laskur: 'luu', kannukoll: 'puu', suurtamm: 'puu', raudkratt: 'raud', rauauss: 'raud', tuhaparun: 'raud', soekoll: 'kivi', sulevaht: 'kivi', kild: 'klaas', peegelneid: 'klaas', mudakoll: 'muda', uppunu: 'muda', virvatuli: 'vaim', luupainaja: 'vaim', tuulispask: 'vaim', vari: 'vaim', vanapaike: 'raud', koolnu: 'liha', loom: 'liha', olend: 'liha', raud: 'raud', nimetu: 'vaim' };
const ASJAMATER = { tynn: 'puu', kast: 'puu', korv: 'puu', kirst: 'puu', kotid: 'muda', urnid: 'savi', nimetahvel: 'raud', haud: 'muda', vaik: 'klaas', lohkeaine: 'puu', puusark: 'puu' };
/* Kuidas kõlab ringlöök maha: kes lööb → heli */
const LAKS = { mudakoll: 'muda_laks', rauauss: 'tous', kannukoll: 'juured_maast', nakk: 'r_nakk', virvatuli: 'plahv_tuli', labidamees: 'kivi_laks', ussikuningas: 'muda_laks', suurtamm: 'juured_maast', tuhaparun: 'tous', vanapaike: 'kivi_laks' };
/* Vastase rünnakud: nimi → [algus, tabamuse hetk]; '*' = kõik ülejäänud. Ringlöögi mütsatus tuleb efektist 'laine'. { n, tipp }: heli tipp peab langema tabamusele. */
const RYN = {
  kodukaija: { '*': ['r_kodukaija', 'lyok_kasi'] }, kondine: { '*': ['r_kondine'] }, leinaja: { ulg: ['r_leinaja'], tosta: ['t_leinaja'] }, uppunu: { '*': ['r_uppunu', 'lyok_kasi'] }, laskur: { sihib: ['sihib'], lask: [null, 'pauk_kaugel'], taak: ['r_kondine'] }, kubjas: { piits: [{ n: 'piits', tipp: .27 }], ergutab: ['h_kubjas'] },
  rott: { '*': ['r_rott'] }, kaaren: { '*': ['r_kaaren'] }, marukoer: { '*': ['r_marukoer'] }, rastik: { '*': ['r_rastik'] }, libahunt: { hype: ['h_libahunt', 'r_libahunt'], kyynis: ['r_libahunt'], ulg: ['ulg_hunt'] }, mesikapp: { kapp: ['r_mesikapp'], '*': ['m_moire'] },
  nakk: { kannel: [null, 'kannel_nakk'], '*': ['r_nakk'] }, virvatuli: { '*': [null, 'r_virvatuli'] }, mudakoll: { '*': ['r_mudakoll'] }, luupainaja: { kadu: ['kadu'], haare: ['r_luupainaja', 'lyok_nuga'], '*': [null, 'lyok_nuga'] }, kannukoll: { juur: ['h_kannukoll'], '*': ['r_kannukoll'] }, tuulispask: { keeris: ['keeris'], '*': ['r_tuulispask'] },
  koerakoon: { kaitse: ['valvel'], '*': ['r_koerakoon'] }, peegelneid: { killud: ['r_peegelneid'], koopiad: ['h_peegelneid'], peegel: ['peegel'] }, raudkratt: { aur: ['h_raudkratt', 'aur'], '*': ['r_raudkratt'] }, soekoll: { tukk: [null, 'r_virvatuli'], '*': ['r_soekoll'] }, rauauss: { tous: ['kaevub'], '*': ['r_rauauss'] }, kild: { '*': ['laeb_kild', 'kiir'] }, nimetu: { '*': ['r_nimetu'] }, sulevaht: { '*': ['r_sulevaht', 'kivi_laks'] },
  labidamees: { kaar: ['r_labidamees', 'lyok_vikat'], tagu: ['r_labidamees', 'kivi_laks'], muld: ['kaevab'], kaeva: ['kaevab', 'kaevab'], matab: ['kaevab'], lubi: ['h_labidamees'], '*': ['r_labidamees'] }, ussikuningas: { pilk: ['h_ussikuningas'], sukel: ['kaevub'], '*': ['r_ussikuningas'] }, suurtamm: { maha: ['h_suurtamm'], kirves: ['r_suurtamm', 'lyok_kirves'], '*': ['r_suurtamm'] },
  tuhaparun: { valve: ['valvel'], pystol: ['sihib'], lask: [null, 'pauk_kaugel'], nimi: ['h_tuhaparun'], kratid: ['h_tuhaparun'], '*': ['r_tuhaparun'] }, vanapaike: { kiired: ['laeb_kild', 'kiir'], sind: [null], nimetud: ['h_vanapaike'], vaikus: ['kadu'], viirg: ['kadu'], '*': ['r_vanapaike'] }, vari: { nooled: [null, 'lask_vibu'], labi: [null, 'o_labinool'], kera: [null, 'o_tulekera'], kylm: [null, 'o_halla'], joob: ['jook_elu'], '*': ['r_vari'] }
};
/* Oskuse tabamus vastase küljes (null = oskuse enda heli räägib kõik ära) */
const OSKTAB = { koodilook: 'tab_koot', rehering: 'tab_koot', viljapeks: 'tab_koot', kilbilook: 'tab_koot', okastara: 'tab_nuga', okas: 'tab_nuga', kivinahk: 'm_kivi', soost: 'tab_kasi', verevihm: 'tab_vikat', harjahype: 'tab_koot', kaksiknool: 'tab_nool', noolevihm: 'tab_nool', tagasihype: 'tab_nool', labinool: 'tab_polt', tulinool: 'tab_nool', jahikoer: 'tab_nuga', esivanemad: 'tab_hing', hingekutse: 'tab_hing' };
const PIND = { muru: 'muru', kulu: 'muru', hall: 'muru', sammal: 'muru', muda: 'muda', turvas: 'muda', meri: 'vesi', rabavesi: 'vesi', tee: 'tee', pold: 'tee', muld: 'tee', juurepind: 'tee', mets: 'lehed', lehed: 'lehed', munakivi: 'kivi', kiriku: 'kivi', krypt: 'kivi', koobas: 'kivi', ruudud: 'kivi', tellis: 'kivi', laudtee: 'puit', parkett: 'puit', vaip: 'vaip', liiv: 'liiv', adru: 'liiv', tuhk: 'liiv', kruus: 'kruus', raudplaat: 'raud', taevapind: 'raud', klaas: 'klaas' };
const AVA = { kirst: 'kirst_ava', kirst_suur: 'kirst_suur_ava', puusark: 'kirst_ava', sarkofaag: 'kiviuks', raudvarav: 'raudvarav_ava', suleuks: 'kiviuks', riiul: 'uks_ava', kapp: 'uks_ava', luugike: 'uks_ava', varav: 'uks_ava', uks: 'uks_ava', tynn: 'puu_puruneb', kast: 'puu_puruneb', korv: 'puu_puruneb', kotid: 'kott_puruneb', urnid: 'savi_puruneb', lohkeaine: 'o_pyssirohi' };
const KATKI = { nimetahvel: 'raud_puruneb', haud: 'kivi_puruneb', vaik: 'jaa_puruneb', urnid: 'savi_puruneb', kotid: 'kott_puruneb', lohkeaine: 'puu_puruneb' };
const KASUTA = { teekivi: 'teekivi', suleuks: 'kiviuks', raudmees: 'raud', nimetahvel: 'raud', kell: 't_vesikell', vaikell: 't_kellvees', klavessiin: 't_klahv', kapikell: 't_tiks', kiik: 't_kiik', kaev: 't_kaevukook' };
/* Värvi järgi arvab ära, mis liiki lööklaine see on */
const LAINEVARV = { '#ff8b3d': 'tuli', '#6ac8ff': 'tuli', '#ff7a2a': 'tuli', '#8fd2ff': 'kylm', '#bfe6ff': 'kylm', '#ffe66e': 'pikne', '#a5d95c': 'myrk', '#caa4ff': 'hing' };
const LAINEHELI = { tuli: 'plahv_tuli', kylm: 'jaa_puruneb', pikne: 'valk', myrk: 'muda_laks', hing: 'tab_hing' };
const alusnimi = p => String(p || '').replace(/\d+$/, '').replace(/_[xy]$/, '');
/* Sündmused, millele teadlikult ise häält ei anta (heli teeb liides või mõni teine sündmus) */
const VAIKSED = { peatus: 1, teekivi: 1, malestus: 1, yl: 1, koht: 1, utlus: 1, objektiSeis: 1, uus: 1, valmis: 1, etapp: 1, nimi: 1 };
/* Efektid (fx), mille heli tuleb mujalt või mida ei ole vaja kuulda */
const VAIKSED_FX = { sade: 1, veri: 1, suits: 1, tolm: 1, hing: 1, sammas: 1, ring: 1, koonus: 1, riba: 1, kilp: 1, jalg: 1, udu: 1, plekk: 1, raputus: 1, valge: 1, stopp: 1 };

const looSyndmused = (m, Z, X) => {
  const mangi = m.mangi, rnd = Math.random; let tabatud = 0, oieA = 0, viimLoits = '', loitsA = -9, viljaNr = 0, kukub = [], kirstust = 0;
  const nyyd = () => m.ctx.currentTime, kus = (e, S) => { const me = S && S.me; if (!me || typeof e.x !== 'number' || typeof e.y !== 'number') return { kaugus: 0, pan: 0 }; const dx = e.x - me.x, dy = e.y - me.y; return { kaugus: Math.hypot(dx, dy) || 0, pan: piira((dx + dy) / 10, -.85, .85) || 0 }; };
  const Q = (e, S, o) => Object.assign(kus(e, S), o), olend = (S, id) => { if (S && S.olendid) for (const o of S.olendid) if (o.id === id) return o; return null; };
  const F = {
    tabas(e, S) {
      if (e.minule) {
        if (e.dot) { mangi(e.liik === 'myrk' ? 'st_myrk' : e.liik === 'tuli' ? 'st_polet' : 'st_veri', { g: -8, vahe: .9, pri: 1 }); return; } const me = S && S.me, osa = me && me.eluMax ? num(e.n) / me.eluMax : .08; mangi(osa > .2 ? 'mina_raske' : 'mina_tabas', Q(e, S, { kaugus: 0, g: piira(-7 + osa * 45, -7, 2), pri: 4, vahe: .07 })); if (e.liik && e.liik !== 'raud') mangi('k_' + e.liik, { g: -3, pri: 3, vahe: .16 });
        if (osa > .05 && nyyd() > oieA && !e.torje) { oieA = nyyd() + .7 + rnd() * .9; const kl = S && S.K && S.K.klass; mangi('oie_' + (E['oie_' + kl] ? kl : 'sulane'), { g: piira(-6 + osa * 26, -6, 2), t: .03, pri: 3 }); } return;
      }
      if (e.dot) { if (rnd() < .4) mangi(e.liik === 'raud' ? 'st_veri' : 'k_' + (e.liik || 'tuli'), Q(e, S, { g: -11, vahe: .3, pri: 0 })); return; }
      tabatud++; if (tabatud > 7) return; const o = e.asi ? null : olend(S, e.siht), minu = !S || !S.me || e.kes === S.me.id || e.kes === undefined, hulk = tabatud > 2 ? -3.5 : 0, relv = (S && S.A && S.A.relv) || 'kasi'; let t = null; if (e.osk && e.osk !== 'eri') t = OSKTAB[e.osk] || null; else if (!e.osk) t = minu ? (RELV[relv] || RELV.kasi)[2] : 'tab_nuga';
      if (t) mangi(t, Q(e, S, { g: hulk + (minu ? 0 : -8), pri: 2, vahe: .045 })); let ma = 'liha'; if (e.asi) { const b = S && S.obj && S.obj.find(q => q.id === e.siht); ma = ASJAMATER[alusnimi(b && b.p)] || 'puu'; } else if (o) ma = MATER[o.t] || MATER[o.liik] || 'liha'; mangi('m_' + ma, Q(e, S, { g: hulk + (minu ? -1.5 : -8) + (t ? 0 : 2), pri: 2, vahe: .05 }));
      if (e.liik && e.liik !== 'raud') mangi('k_' + e.liik, Q(e, S, { g: hulk + (minu ? -2 : -8), pri: 2, vahe: .1 })); if (e.krit) mangi('krit', Q(e, S, { pri: 3, vahe: .11 }));
    },
    mooda(e, S) { if (e.tapne) mangi('mooda_tapne', { pri: 3, vahe: .2 }); else mangi('mooda', Q(e, S, { vahe: .1, pri: 1 })); },
    torje(e, S) { const mina = S && S.me && e.id === S.me.id; mangi(mina ? 'torje' : 'torje_vaenlane', Q(e, S, { pri: mina ? 4 : 2, vahe: .07 })); },
    surm(e, S) {
      if (e.boss) { m.vaikus(-14, 1.4, 4); mangi('boss_surm', { pri: 6 }); if (E['h_' + e.t]) mangi('h_' + e.t, Q(e, S, { kaugus: 0, kiirus: .8, g: -2, pri: 5 })); return; } if (e.kes === 'kaaslane') { mangi('m_vaim', Q(e, S, { g: -4, vahe: .15 })); return; }
      const n = E['x_' + e.t] ? 'x_' + e.t : 'x_' + ({ koolnu: 'kodukaija', loom: 'marukoer', olend: 'luupainaja', raud: 'raudkratt', nimetu: 'nimetu' }[e.liik] || 'kodukaija'); mangi(n, Q(e, S, { pri: 2 + (e.eliit ? 1 : 0), kiirus: e.eliit > 1 ? .84 : 1, g: e.eliit ? 1.5 : 0, vahe: .06 })); if (e.krit) mangi('m_luu', Q(e, S, { g: 1, vahe: .08, t: .02 })); if (e.eliit > 1) mangi('eliit_surm', Q(e, S, { kaugus: 0, pri: 4, kiirus: Z.helistik(57), t: .05 }));
    },
    minusurm() { m.vaikus(-30, 3, 5); mangi('minusurm', { pri: 6 }); X.surnud = 1; },
    loits(e, S) { const n = e.osk; viimLoits = n; loitsA = nyyd(); viljaNr = 0; if (n === 'rehering' || n === 'viljapeks') return; if (!E['o_' + n]) { m.puudu.add('oskus:' + n); return; } mangi('o_' + n, { pri: 3, vahe: .09 }); },
    lyok(e, S) {
      const W = RELV[e.relv] || RELV.kasi, me = S && S.me, t = me && me.tegu, eel = t && t.eel ? Math.max(.03, t.eel - num(t.t)) : .28; if (!W[0]) return; let n = W[0], tipp = W[1]; if (e.relv === 'koot' && me && me.lyokiNr % 3 === 0) { n = 'lyok_koot_maha'; tipp = .28; } const v = piira(tipp / eel, .8, 1.7);
      if (e.relv === 'vibu') mangi(n, { kiirus: piira(.34 / eel, .8, 2), pri: 1, silt: 'lyok', vahe: .1 }); else mangi(n, { t: Math.max(0, eel - tipp / v), kiirus: v, pri: 1, silt: 'lyok', vahe: .06 });
    },
    samm(e, S) { const p = PIND[e.pind] || (S && S.kaart && S.kaart.sees ? 'kivi' : 'tee'); if (e.pind && !PIND[e.pind]) m.puudu.add('pind:' + e.pind); mangi('s_' + p, { pri: 0, g: X.vaikne ? 5 : 0, vahe: .12, pan: (X.jalg = -(X.jalg || .07)) }); },
    kukkus(e, S) { kukub.push({ e, S }); },
    korjas(e, S) {
      if (e.taaler) mangi(e.taaler >= 25 ? 'korjas_hulk' : 'korjas_taaler', { pri: 2, vahe: .07 }); else if (e.jook) mangi('korjas_jook', { pri: 2 }); else if (e.mark) mangi('korjas_mark', { pri: 4 }); else if (e.tooraine) mangi('korjas_tooraine', { pri: 2 }); else if (e.lipp) mangi('korjas_voti', { pri: 4 });
      else if (e.ese) { let l = ''; try { l = R.loot && R.loot.liik ? R.loot.liik(e.ese) : ''; } catch (er) { l = ''; } mangi(/sormus|solg|mark/.test(l) ? 'ehe' : /ryy|pea|kindad|voo|saapad|raamat|long/.test(l) ? 'riie' : 'raud', { pri: 2, ruum: 1 }); }
    },
    kottTais() { mangi('ei', { pri: 3, vahe: .4 }); mangi('riie', { pri: 1, t: .05 }); },
    tase() { m.vaikus(-9, 1.7, 2.5); mangi('tase', { pri: 5, kiirus: X.lahedal(50) }); },
    ravi(e, S) { const me = S && S.me, osa = me && me.eluMax ? num(e.n) / me.eluMax : .1; if (osa > .03) mangi('ravi', { g: piira(-5 + osa * 22, -5, 3), vahe: .5, pri: 1 }); },
    st(e, S) { const n = 'st_' + e.st; if (!E[n]) { m.puudu.add('seisund:' + e.st); return; } const mina = S && S.me && e.siht === S.me.id, o = mina ? S.me : olend(S, e.siht); if (e.st === 'aegl' && !mina) return; mangi(n, Q(o || {}, S, { g: mina ? 2 : -4, pri: mina ? 3 : 1, vahe: .15 })); },
    objekt(e, S) {
      const b = S && S.obj ? S.obj.find(q => q.id === e.id) : null, p = alusnimi(e.p || (b && b.p)), q = o => Q(b || {}, S, o); if (e.tegu === 'raagi') { const n = 'jutt_' + (e.npc || (e.andmed && e.andmed.npc)); mangi(E[n] ? n : 'jutt_muu', { pri: 3, vahe: .5 }); return; } if (e.tegu === 'lukus') { mangi('lukus', q({ pri: 3, vahe: .3 })); return; }
      if (e.tegu === 'purunes') { mangi(KATKI[p] || 'puu_puruneb', q({ pri: 3, vahe: .06 })); return; } if (e.tegu === 'ava') { if (p.indexOf('kirst') === 0) kirstust = 1; mangi(AVA[p] || 'uks_ava', q({ pri: 3, kiirus: p === 'puusark' ? .8 : 1 })); return; } if (e.tegu === 'loe') { mangi(KASUTA[p] && p !== 'teekivi' ? KASUTA[p] : 'paber', q({ pri: 2, ruum: 1 })); return; } if (e.tegu === 'mine') { mangi('uks_ava', q({ pri: 3 })); return; } mangi(KASUTA[p] || 'kasuta', q({ pri: 3, vahe: .3 }));
    },
    ala(e, S) { const A = (R.maailm && R.maailm.alad) || {}, siin = S && S.kaart && S.kaart.sees, v = e.ala || (e.valja && e.valja.ala); if (siin || (A[v] && A[v].sees)) mangi('uks_ava', { pri: 3, g: -2, vahe: 1 }); else mangi('o_udukate', { pri: 2, g: -8, vahe: 1 }); },
    boss(e, S) { const h = 'h_' + e.id; if (e.jark === -1 || e.lopp) { X.bossOtsas(e.id); return; } if (e.jark > 1) { m.vaikus(-10, .5, 1.5); mangi('boss_jark', { pri: 6 }); if (E[h]) mangi(h, { pri: 5, t: .35 }); } else { m.vaikus(-14, .8, 1.6); if (E[h]) mangi(h, Q(e, S, { kaugus: 0, pri: 6 })); mangi('eliit_surm', { pri: 4, g: -4, t: .1, kiirus: .7 }); } },
    hyyti(e) { if (e.ok) { m.vaikus(-22, 2.2, 4); mangi('nimi_oige', { pri: 6, kiirus: X.lahedal(57) }); } else { m.vaikus(-12, .7, 1.6); mangi('nimi_vale', { pri: 5 }); } },
    murdus(e, S) { mangi('murdus', Q(e, S, { pri: 4, vahe: .2 })); },
    teade(e) { if (e.hyyd) { m.vaikus(-14, 2, 3); mangi('hyyd_suur', { pri: 6 }); } }, paastik(e) { if (String(e.id).indexOf('koht_') === 0 && rnd() < .22) X.hyyaVarsti(1.5); },
    vagiOtsas() { mangi('vagiOtsas', { pri: 2, vahe: .35 }); }, poige() { mangi('poige', { pri: 2, vahe: .12 }); X.katkes = 1; }, jook(e) { mangi(e.liik === 'vagi' ? 'jook_vagi' : 'jook_elu', { pri: 3 }); }, erivagi() { mangi('erivagi', { pri: 2, vahe: .8, g: -2 }); }, maksis() { mangi('korjas_taaler', { g: -5, vahe: .3, pri: 1 }); },
    saabus(e, S) { X.saabus(e, S); },
    /* koju.js: algas (nael maasse või raua kumin), hyyd 1–2, valmis, saabus, katkes */
    koju(e, S) {
      const K = S && S.K, hyyd = !K || K.nimi ? 'koju_hyyd' : 'koju_raud', koju = e.suund === 'koju'; if (e.olek === 'algas') { if (koju) m.telliE(hyyd, 0); mangi(koju ? 'koju_nael' : 'koju_tagasi', { pri: 4 }); }
      else if (e.olek === 'hyyd') { if (koju && (hyyd === 'koju_hyyd' || e.nr === 1)) mangi(hyyd, { pri: 4, g: e.nr > 1 ? 1.5 : -2.5, vahe: .4 }); } else if (e.olek === 'saabus') mangi(koju ? 'koju_saabus' : 'koju_nael', { pri: 4 });
    },
    fx(e, S) { const f = e.fx; if (!f || !f.k) return; const h = FX[f.k]; if (h) h(f, S); else if (VAIKSED_FX[f.k] === undefined) m.puudu.add('fx:' + f.k); }
  };
  const FX = {
    kaar(f, S) { const me = S && S.me; if (!me || !(f.nurk > 6.2) || !me.tegu || me.tegu.osk !== 'rehering') return; X.ring = -(X.ring || 1); mangi('o_rehering', { pri: 2, kiirus: X.ring > 0 ? 1.04 : .94, vahe: .16 }); },
    laine(f, S) {
      const r = num(f.r, 1), v = String(f.varv || '').toLowerCase(); if (num(f.t, .3) > .37 || r < 1.1 || v === '#ffe9a8') return; const q = o => Q(f, S, o), l = LAINEVARV[v];
      if (v === '#e8c98a') { if (viimLoits === 'viljapeks' && nyyd() - loitsA < 3) { viljaNr++; mangi('o_viljapeks', q({ pri: 3, g: Math.min(3, viljaNr - 1), kiirus: 1.06 - viljaNr * .06 })); } else mangi('maandus', q({ pri: 3 })); return; }
      if (l) { mangi(l === 'tuli' && r >= 3 ? 'plahv_suur' : LAINEHELI[l], q({ pri: 2, g: piira((r - 2) * 1.5, -5, 2), kiirus: piira(1.25 - r * .1, .8, 1.15), vahe: .055 })); return; }
      const me = S && S.me; if (me && me.tegu && me.tegu.lyok && S.A && S.A.relv === 'koot') { mangi('maa_koot', q({ pri: 3 })); return; } let n = null; if (S && S.olendid) for (const o of S.olendid) if (o.kes === 'kuri' && !o.surnud && o.tegu && o.tegu.tehtud && LAKS[o.t] && Math.hypot(o.x - f.x, o.y - f.y) < r + 2.5) { n = LAKS[o.t]; break; } if (!n && S && S.boss) n = LAKS[S.boss.t]; mangi(n || 'kivi_laks', q({ pri: 2, g: piira((r - 2) * 1.6, -5, 1.5), kiirus: piira(1.2 - r * .08, .8, 1.12), vahe: .06 }));
    },
    leek(f, S) { const r = num(f.r, .5); if (r < 1) return; mangi('plahv_tuli', Q(f, S, { pri: 1, g: piira((r - 2) * 1.5 - 2, -6, 0), kiirus: piira(1.25 - r * .1, .8, 1.15), vahe: .09 })); },
    valk(f, S) { if (num(f.w, .1) < .09 || (viimLoits === 'piksenool' && nyyd() - loitsA < .3)) return; mangi('valk', Q({ x: f.x2, y: f.y2 }, S, { pri: 2, vahe: .08 })); }, jaa(f, S) { mangi(num(f.n) >= 12 ? 'jaa_puruneb' : 'k_kylm', Q(f, S, { pri: 1, g: -3, vahe: .1 })); },
    juured(f, S) { if (viimLoits === 'okastara' && nyyd() - loitsA < .3) return; mangi('juured_maast', Q(f, S, { pri: 2, vahe: .12, g: -2 })); }, kiir(f, S) { if (num(f.w) >= .25 && num(f.t) >= .3) mangi('kiir', Q(f, S, { pri: 2, vahe: .12 })); }
  };
  /* Kaadri lõpus: leiud kukuvad tähtsuse järjekorras, kõige haruldasem viimasena ja selgelt */
  const kukuta = () => {
    if (!kukub.length) { kirstust = 0; return; } const L = kukub; kukub = []; L.sort((a, b) => num(a.e.h) - num(b.e.h)); let t = kirstust ? .34 : .14, n = 0; kirstust = 0; const suur = num(L[L.length - 1].e.h); for (const { e, S } of L.slice(-6)) { const nimi = e.taaler ? 'kukkus_taaler' : e.jook ? 'kukkus_jook' : e.mark ? 'kukkus_mark' : e.tooraine ? 'kukkus_tooraine' : 'kukkus_' + piira(Math.round(num(e.h)), 0, 5), h = num(e.h); const q = kus(e, S); if (h >= 3) q.kaugus = Math.min(q.kaugus, 4); if (h >= 4 && n) t += .12; mangi(nimi, Object.assign(q, { t, pri: h >= 4 ? 6 : h >= 2 ? 4 : e.mark ? 4 : 2, kiirus: h >= 4 ? X.lahedal(juur('kukkus_' + h, h === 5 ? 50 : 57)) : 1 })); t += .085; n++; }
    if (suur === 5) m.vaikus(-20, 2.6, 6); else if (suur === 4) m.vaikus(-10, 1.2, 3);
  };
  /* Bossi ribad ja koonused: efekti 'laine' neil ei ole, tabamuse hetke näitab ohu kadumine */
  const oht = (h, S) => { const me = S.me, l = LAINEVARV[String(h.varv || '').toLowerCase()], u = h.kuju === 'riba' ? piira((me.x - h.x) * Math.cos(h.suund) + (me.y - h.y) * Math.sin(h.suund), 0, num(h.l, 6)) : 2; mangi(l ? LAINEHELI[l] : LAKS[S.boss && S.boss.t] || 'kivi_laks', Q({ x: h.x + Math.cos(h.suund) * u, y: h.y + Math.sin(h.suund) * u }, S, { pri: 2, vahe: .06, g: -2, kiirus: .95 + rnd() * .12 })); };
  return { F, FX, oht, kaadriLopp() { tabatud = 0; kukuta(); }, olend, kus };
};

/* ==================== 12. LOO ==================== */
/* Mis helid mängu alguses kohe valmis teha (liides ja kõige tavalisemad tabamused) */
const ALGUL = ['klops', 'ava', 'sulge', 'ei', 'leid1', 'riie', 'raud', 'taaler', 'ehe', 'leid2', 'leid3', 'leid4', 'leid5'];
const TIHTI = ['mina_tabas', 'm_liha', 'm_luu', 'mooda', 'poige', 'krit', 'kukkus_0', 'kukkus_taaler', 'korjas_taaler', 'kukkus_jook', 'korjas_jook', 'kukkus_1', 'kukkus_2', 'jook_elu', 'jook_vagi', 'torje', 'kivi_laks', 'mina_raske', 'vagiOtsas', 'ravi', 'st_uim', 'st_veri', 'puu_puruneb', 'kirst_ava', 'kasuta', 'paber', 'kukkus_3', 'kukkus_4', 'kukkus_5', 'kukkus_mark', 'kukkus_tooraine', 'korjas_mark', 'korjas_tooraine', 'syda', 'tase', 'teekivi', 'uks_ava', 'erivagi', 'mooda_tapne', 'eliit_surm', 'minusurm', 'hyyd1', 'hyyd2', 'murdus', 'kott_puruneb', 'savi_puruneb', 'kirst_suur_ava'];
const HARUHELI = { vibu: ['tab_nool'], pyynised: ['raud_kinni', 'plahv_suur', 'sytib'], tulepikne: ['k_tuli', 'k_pikne', 'plahv_tuli', 'valk'], vesiudu: ['k_kylm', 'jaa_puruneb', 'st_jaat'], hinged: ['k_hing', 'm_vaim'], jalitus: ['r_marukoer'], raev: ['maandus'], kivimyyr: ['m_kivi'], rehepeks: ['maa_koot'] };

R.heli = R.heli || {};
R.heli.loo = o => {
  o = o || {}; const m = looMasin(o), Z = looMuusika(m), D = G.document, rnd = Math.random; let elus = true, viimS = null, kaart = null, taust = '', taustT = null, aeg = 0, hetked = [], rytmid = [], filtrid = [], hyydA = 45 + rnd() * 60, hyydV = -1, hyyd2A = -1, sydaA = 0, haalA = 4, seisab = 0, mx = 0, my = 0, alaA = 0, asjad = [], jalgi = new Map(), muTegu = null, muTehtud = 0, ette = 0, laadiA = -1, laadiN = '', lopud = { ootel: 0, enne: null }, rauad = new Set(); const ohud = new Map(); Z.sees = o.muusika !== false;
  const X = { vaikne: 0, surnud: 0, taga: 1, tausta: 1, lahedal: a => { const k = Z.helistik(a); return k > 1.27 || k < .79 ? 1 : k; }, hyyaVarsti: t => { if (hyydV < 0) hyydV = t; }, bossOtsas(id) { Z.boss = ''; if (id === 'vanapaike') { lopud.ootel = 1; lopud.enne = loppNr(); m.vaikus(-30, 3, 5); } }, saabus(e, S) { X.surnud = 0; lopud.ootel = 0; Z.boss = ''; Z.jark = 1; if (e.esimene) X.hyyaVarsti(7); } };
  const SY = looSyndmused(m, Z, X), ohutu = m.ohutu, loppNr = () => { const K = viimS && viimS.K; return (K && K.edu && K.edu.lipud && K.edu.lipud.lopp) || ''; };

  /* ---------- Uus paik: mis helisid siin vaja läheb ---------- */
  const uusMaailm = S => {
    viimS = S; kaart = S.kaart || null; jalgi = new Map(); rauad = new Set(); ohud.clear(); muTegu = null; asjad = []; const L = [], p = n => { if (E[n] && !L.includes(n)) L.push(n); }, A = S.A || {}, W = RELV[A.relv] || RELV.kasi, K = S.K || {};
    [W[0], W[2], W[3]].forEach(n => n && p(n)); if (A.relv === 'koot') { p('lyok_koot_maha'); p('maa_koot'); } if (A.relv === 'pyss') p('lae_pyss'); if (A.relv === 'amb') p('lae_amb'); p('oie_' + (K.klass || 'sulane')); ['mina_tabas', 'm_liha', 'krit', 'poige', 'kukkus_0', 'kukkus_taaler', 'kukkus_1', 'kukkus_2'].forEach(p); for (const id of new Set((K.nupud || []).concat(K.parem, K.suur))) if (id) { p('o_' + id); const q = R.oskused && R.oskused[id]; for (const n of (q && HARUHELI[q.haru]) || []) p(n); if (OSKTAB[id]) p(OSKTAB[id]); }
    if (kaart && kaart.pinnad) for (const n of kaart.pinnad) p('s_' + (PIND[n] || 'tee')); const tahtis = L.length; const liigid = {}; for (const q of S.olendid || []) if (q.kes === 'kuri') liigid[q.t] = q; for (const t in liigid) { p('h_' + t); p('m_' + (MATER[t] || MATER[liigid[t].liik] || 'liha')); const R1 = RYN[t]; if (R1) for (const k in R1) for (const q of R1[k]) if (q) p(q.n || q); p('x_' + t); if (LAKS[t]) p(LAKS[t]); } TIHTI.forEach(p); if (liigid.vanapaike) p('hyyd_suur');
    if (S.olendid && S.olendid.some(q => q.boss)) { p('boss_jark'); p('nimi_oige'); p('nimi_vale'); p('boss_surm'); } for (const q of S.olendid || []) if (q.kes === 'npc') p('jutt_' + q.npc); X.sadu = (kaart && kaart.ilm && kaart.ilm.sadu) || ''; L.forEach((n, i) => m.telli('e:' + n + '#0', i < tahtis ? 1 : 3));          // teised variandid tellitakse esimesel kasutamisel
    if (kaart) for (const q of (kaart.asjad || []).concat(kaart.obj || [])) { const h = ASJAHELI[alusnimi(q.p)]; if (h && asjad.length < 160) asjad.push({ x: q.x, y: q.y, h, a: 0 }); } if (S.boss || (S.olendid || []).some(q => q.boss)) m.telli('o:ahi'); for (const q of asjad) if (typeof q.h[0] === 'string') m.telli('o:' + q.h[0]); else q.h[0].forEach(n => m.telliE(n)); if (S.me) { mx = S.me.x; my = S.me.y; }
  };

  /* ---------- Taust ---------- */
  const taustaks = n => {
    if (n === taust) return; let T = TAUST[n]; if (!T) { if (n) m.puudu.add('taust:' + n); T = TAUST[kaart && kaart.sees ? 'koobas' : 'tuul']; } taust = n; taustT = T; m.kajaRuum(T.ruum); m.telli('i:' + T.ruum, 1); X.vaikne = T.vaikne || 0; hetked = T.h.map(h => ({ n: h[0], iga: h[1], kaug: h[2], a: h[1] * (.12 + rnd() * .8) })); rytmid = (T.rytm || []).map(q => ({ n: q[0], iga: q[1], faas: q[2], t: 0 }));
    for (const p of T.p) m.telli('o:' + p[0], 1); for (const h of T.h) m.telliE(h[0]); for (const q of T.rytm || []) m.telliE(q[0]); filtrid = T.p.map((p, i) => ({ voti: 'taust:' + i + ':' + p[0], p, a: 0, g: dB(p[1]) }));
  };
  const taustaSamm = (dt, S) => {
    if (!taustT) return; const t = m.ctx.currentTime, K = m.K; for (const v of [...m.silmused.keys()]) if (v.slice(0, 6) === 'taust:' && !filtrid.some(f => f.voti === v)) { const h = m.silmused.get(v); m.silmus(v, h.v, 0, { sisse: 2.4 }); }
    for (const f of filtrid) { const q = f.p[3] || [.6, .75, 2.5], h = m.silmus(f.voti, 'o:' + f.p[0], f.g, { siht: K.t[0], sisse: f.uus ? 1.6 : 2.4, filter: { f: f.p[2], q: q[0] } }); f.a -= dt; if (h && h.f && f.a <= 0) { f.a = .9 + rnd() * 2.6; const u = (rnd() * 2 - 1) * q[1]; h.f.frequency.setTargetAtTime(f.p[2] * Math.pow(2, u), t, .7); f.g = dB(f.p[1] + u / q[1] * q[2] + (rnd() - .5) * 1.5); f.uus = 1; } }
    m.silmus('ilm:vihm', 'o:vihm', X.sadu === 'vihm' && taust !== 'vihm' && S ? .42 : 0, { siht: K.t[0], sisse: 2.4 });
    const taga = 1 - .5 * piira((Z.pinge - .25) / .5, 0, 1); if (Math.abs(taga - num(X.taga, 1)) > .04) { X.taga = taga; m.tugevus('taust', taga * X.tausta, 1.2); }          // lahingus jääb taust tahapoole
    const rahu = Z.pinge < .35; for (const h of hetked) { h.a -= dt; if (h.a > 0) continue; h.a = h.iga * (.45 + rnd() * 1.1); if (!rahu) continue; if (h.n === 't_konn' && seisab < 2.5) { h.a = 1.5; continue; } hetk(h.n, h.kaug); } if (X.hommik && rahu && (X.lindA = num(X.lindA) - dt) <= 0) { X.lindA = 1.2 + rnd() * 5; hetk('t_lind', .3 + rnd() * .5); }
    for (const q of rytmid) { if (q.t < t - .2) q.t = t + .1 + q.faas * q.iga; while (q.t < t + .4) { m.mangi(q.n, { taust: 1, t: q.t - t, g: -5, pan: q.n === 't_haamer' ? .3 : -.45, pri: 0 }); q.t += q.iga; } }
  };
  const hetk = (n, kaug, o) => m.mangi(n, Object.assign({ taust: kaug < .4 ? 0 : kaug < .75 ? 1 : 2, g: -kaug * 5, lp: 7000 * (1 - kaug * .7), pan: (rnd() - .5) * 1.7, pri: 0, vahe: .3 }, o));
  /* Keegi hüüab. Kõik muu jääb korraks vaiksemaks; teine pool tuleb ainult mõnikord. */
  const hyyatus = kumb => { const k = X.lahedal(juur('hyyd1', 50)); if (kumb === 0) m.vaikus(-9, 5.5, 5); m.mangi(kumb ? 'hyyd2' : 'hyyd1', { taust: 2, g: 7, kiirus: k, pan: X.hyydP = kumb ? X.hyydP : (rnd() - .5) * 1.4, pri: 3, lp: 3000 }); };
  const hyydSamm = dt => {
    if (hyydV > 0 && (hyydV -= dt) <= 0) { hyydV = -1; if (Z.pinge < .2) { hyyatus(0); hyyd2A = rnd() < .65 ? 3.1 : -1; hyydA = 90 + rnd() * 80; } } if (hyyd2A > 0 && (hyyd2A -= dt) <= 0) { hyyd2A = -1; hyyatus(1); }
    if (!taustT || !taustT.hyyd || Z.pinge > .12 || X.surnud || lopud.ootel || (Z.sees && Z.J && !Z.puhkus)) return; if ((hyydA -= dt * taustT.hyyd) <= 0) { hyydA = 90 + rnd() * 90; X.hyyaVarsti(.01); }
  };
  Z.vaikib = () => { if (taustT && rnd() < .55 * taustT.hyyd) X.hyyaVarsti(5 + rnd() * 5); };

  /* ---------- Vastased: märkamine, rünnakud, harvad hääled ---------- */
  const mango = (q, S, lisa) => { const k = SY.kus(q, S); return Object.assign(k, { kiirus: q.eliit > 1 ? .84 : q.eliit ? .92 : 1 }, lisa); };
  const rynd = (q, t, teine, S) => { const L = q.def && q.def.lyogid; if (!L || !t.L) return; let nimi = ''; for (const k in L) if (L[k] === t.L) { nimi = k; break; } const T = RYN[q.t]; if (!T) return; const P = T[nimi] || T['*'], v = P && P[teine]; if (!v) return; const n = v.n || v; m.mangi(n, mango(q, S, { pri: q.boss || q.eliit > 2 ? 3 : 2, g: q.eliit ? 1 : 0, vahe: .09, t: v.tipp ? Math.max(0, num(t.eel) - num(t.t) - v.tipp) : 0 })); };
  const vastased = (dt, S) => {
    const me = S.me, t = m.ctx.currentTime; let lahim = null, n = 0; haalA -= dt; const soov = haalA <= 0; for (const q of S.olendid) {
      if (q === me || q.surnud) continue; if (q.kes === 'kaaslane') { let j = jalgi.get(q.id); if (!j) jalgi.set(q.id, j = {}); if (q.tegu && q.tegu !== j.tegu && q.t === 'koer') m.mangi('r_marukoer', mango(q, S, { g: -9, pri: 1, vahe: .5, kiirus: 1.12 })); j.tegu = q.tegu; continue; } if (q.kes !== 'kuri') continue;
      let j = jalgi.get(q.id); if (!j) jalgi.set(q.id, j = { ark: q.arkvel, tegu: q.tegu, teh: 1 }); if (q.arkvel && !j.ark && q.eliit === 3 && !q.boss) { m.vaikus(-9, .5, 1.2); m.mangi('nimega_algus', { pri: 5, vahe: 3, kiirus: X.lahedal(45) }); } if (q.arkvel && !j.ark && !q.boss && E['h_' + q.t]) m.mangi('h_' + q.t, mango(q, S, { pri: q.eliit > 1 ? 3 : 1, vahe: .35, g: q.eliit > 1 ? 3 : 1 })); j.ark = q.arkvel;
      if (q.tegu !== j.tegu) { j.tegu = q.tegu; j.teh = 0; if (q.tegu) rynd(q, q.tegu, 0, S); } if (q.tegu && q.tegu.tehtud && !j.teh) { j.teh = 1; rynd(q, q.tegu, 1, S); } if (soov && !q.boss && !q.peidus && E['h_' + q.t]) { const d = Math.hypot(q.x - me.x, q.y - me.y); if (d < 17) { n++; if (rnd() < 1 / n) lahim = q; } }
    }
    if (soov) { haalA = (Z.pinge > .3 ? 2.6 : 4.5) + rnd() * 5; if (lahim) m.mangi('h_' + lahim.t, mango(lahim, S, { pri: 1, g: lahim.arkvel ? -2 : -5, vahe: 1.2, ruum: 2 })); } if (jalgi.size > 400) jalgi = new Map(); if (S.boss && S.boss.t !== Z.boss) { Z.boss = S.boss.t; } if (S.boss) { Z.jark = piira(num(S.boss.jark, 1), 1, 3); for (const h of S.ohud || []) if (h.kes === S.boss && !h.vaike && h.kuju !== 'ring') ohud.set(h.id, h); } else if (Z.boss && !lopud.ootel) Z.boss = '';
  };
  /* Bossi ribalöögid ja pidevad kiired */
  const bossil = S => { if (ohud.size) for (const [id, h] of ohud) if (!(S.ohud || []).includes(h)) { ohud.delete(id); if (h.t < .07 && h.kes && !h.kes.surnud) SY.oht(h, S); } const t = S.boss && S.boss.tegu; m.silmus('boss', 'o:ahi', t && t.tehtud && t.kiired && t.kiired.length ? 1.1 : 0, { siht: m.K.e[2], sisse: .3, kiirus: 1.3 }); };
  /* Kangelase löök jõuab kohale: laskerelvad ja koodihoop */
  const mina = (dt, S) => {
    const me = S.me, t = me.tegu; if (t !== muTegu) { if (muTegu && muTegu.lyok && !muTehtud) for (const h of m.haaled) if (h.silt === 'lyok' && h.loodud < m.ctx.currentTime) m.katkesta(h, .03); muTegu = t; muTehtud = 0; } if (t && t.lyok && t.tehtud && !muTehtud) { muTehtud = 1; const r = S.A && S.A.relv, W = RELV[r]; if (W && W[3]) { m.mangi(W[3], { pri: r === 'pyss' ? 4 : 2, vahe: .07 }); if (r === 'pyss' || r === 'amb') { laadiN = 'lae_' + r; laadiA = r === 'pyss' ? .55 : .3; } } }
    if (laadiA > 0 && (laadiA -= dt) <= 0) m.mangi(laadiN, { pri: 1 }); const osk = t && t.osk; m.silmus('kanal', 'o:imeb', osk === 'eluimu' && t.tehtud ? .9 : 0, { siht: m.K.e[2], sisse: .16 }); if (osk === 'labinool' && t.laeng > 0 && t.laeng < .3) m.mangi('pinge_vibu', { kiirus: .45, vahe: 1, g: 2 });
    if (!!me.muundus !== !!X.muundus) { X.muundus = me.muundus; if (me.muundus) m.mangi('r_libahunt', { pri: 4, g: 3 }); } const osa = me.eluMax ? me.elu / me.eluMax : 1; if (!me.surnud && osa < .32 && (sydaA -= dt) <= 0) { sydaA = .62 + osa * 1.7; m.mangi('syda', { g: -3 + (.32 - osa) * 22, pri: 3, vahe: .4 }); } const lii = Math.hypot(me.x - mx, me.y - my) > .01; mx = me.x; my = me.y; seisab = lii ? 0 : seisab + dt;
  };
  /* Tuli, lombid ja asjad: ainult lähim kostab. Mitu korda sekundis, mitte igas kaadris. */
  const paigad = (dt, S) => {
    if ((alaA -= dt) > 0) return; alaA = .13; const me = S.me, B = {}, pane = (k, x, y, g, ul) => { const d = Math.hypot(x - me.x, y - me.y); if (d > ul) return; const v = dB(g) * Math.pow(1 - d / ul, 1.4); if (!B[k] || v > B[k].v) B[k] = { v, pan: piira((x - me.x + y - me.y) / 9, -.8, .8) }; };
    for (const a of S.alad || []) { if (a.k === 'tuli' || (a.k === 'tork' && a.olek === 'poleb')) { pane('tuli', a.x, a.y, 1, 9); if (a.k === 'tork' && !rauad.has(a.id)) { rauad.add(a.id); m.mangi('sytib', SY.kus(a, S)); } } else if (a.k === 'myrk') pane('mull', a.x, a.y, 0, 7); else if (a.k === 'tyhjus') pane('tyhjus', a.x, a.y, 2, 8); else if (a.k === 'raud' && a.olek === 'kinni' && !rauad.has(a.id)) { rauad.add(a.id); m.mangi('raud_kinni', Object.assign(SY.kus(a, S), { pri: 3 })); } } if (rauad.size > 300) rauad = new Set();
    for (const q of asjad) { if (Math.abs(q.x - me.x) > 11 || Math.abs(q.y - me.y) > 11) continue; if (typeof q.h[0] === 'string') pane(q.h[0], q.x, q.y, q.h[1], 9); else if ((q.a -= .13) <= 0) { const L = q.h[0]; q.nr = (num(q.nr) + 1) % L.length; q.a = q.h[1] * (L[0] === 't_tiks' ? 1 : .8 + rnd() * .4); m.mangi(L[q.nr], Object.assign(SY.kus(q, S), { g: 3, pri: 0, vahe: .3 })); } }
    for (const k of ['tuli', 'mull', 'tyhjus', 'ahi']) { const b = B[k]; m.silmus('koht:' + k, 'o:' + k, b ? b.v : 0, { siht: m.K.t[0], sisse: .4, pan: b ? b.pan : 0 }); }
  };

  /* ---------- Lõpp: valiku teeb mängija liideses, meie märkame seda kangelase lipust ---------- */
  const loppSamm = () => { if (!lopud.ootel) return; const v = loppNr(); if (v && v !== lopud.enne) loppMuusika(v); else if (lopud.ootel === 1) { lopud.ootel = 2; lopud.a = 3; } };
  const loppMuusika = v => { lopud.ootel = 3; lopud.enne = v; Z.vali(TEEMA['lopp_' + v] ? 'lopp_' + v : 'lopp', 0, 1); taustaks({ ytle: 'meri', sulge: 'tuul', anna: 'vaikus' }[v] || taust); X.lindA = 24; X.koit = v === 'ytle' ? 1 : 0; };

  /* Kaks lülitit nagu seadetes: „Heli" ja „Muusika". Masin magab siis, kui mõlemad on väljas või kui kogu leht oli mängu avades vaigistatud (loo({ sees: false })).
     Lehe vaigistus kaob, kui mängija midagi sisse lülitab või kui juhtkood taastab kohe alguses seade „Heli väljas": siis jääb muusika mängima. */
  let leheVaikus = o.sees === false; const lylita = () => { const oli = m.sees; m.sees = !leheVaikus && (m.efektid || Z.sees); if (o.ctx) return; if (!m.sees) m.uinu(); else if (!oli) m.tagasi(); };

  const kuulajad = ['pointerdown', 'pointerup', 'touchend', 'mousedown', 'keydown', 'click'], arka = () => { if (!elus) return; if (m.peidus && !(D && D.hidden)) { m.peidus = false; if (m.sees) m.tagasi(); return; } if (m.ctx && m.ctx.state === 'running') return; m.arka(); };      // kes lehte puudutab, see seda ka näeb: „peidus" võib jääda peale, kui leht ei saanud tagasituleku teadet
  const naha = () => { const p = !!(D && D.hidden); if (p === m.peidus) return; m.peidus = p; if (p) m.uinu(); else if (m.sees) m.tagasi(); }, peida = () => { m.peidus = true; m.uinu(); };
  if (!o.ctx && G.addEventListener) { for (const n of kuulajad) G.addEventListener(n, arka, { capture: true, passive: true }); if (D && D.addEventListener) D.addEventListener('visibilitychange', naha); G.addEventListener('pagehide', peida); G.addEventListener('pageshow', naha);
    // Mäng avaneb nupust „Alusta", seega on lehte juba puudutatud ja heli võib kohe alata. Safari nõuab ikka uut puudutust: siis äratavad kuulajad.
    const ua = G.navigator && G.navigator.userActivation; if (ua && ua.hasBeenActive && !(D && D.hidden)) arka(); }
  m.laeKohe = o.sees !== false; if (m.laeKohe) m.laePakid(); ALGUL.forEach((n, i) => m.telliE(n, i < 4 ? 0 : 3)); m.telli('i:valjas', 1); m.telli('i:muusika', 2);

  const H = {
    syndmus(e, S) { if (!elus || !m.sees || !e || !e.k) return; const f = SY.F[e.k]; if (S && S !== viimS && S.me) ohutu(() => uusMaailm(S)); if (!f) { if (!VAIKSED[e.k]) m.puudu.add('sündmus:' + e.k); return; } if (e.k !== 'saabus' && e.k !== 'boss' && !m.valmis()) return; ohutu(() => f(e, S || viimS)); },
    /* nimi: teema või 'boss'; pinge 0–1 */
    muusika(nimi, pinge) { if (!elus) return; ohutu(() => { if (lopud.ootel === 3 && !/^(laadimine|avaleht|surm)/.test(nimi)) return; if (lopud.ootel && lopud.ootel < 3 && !/^(laadimine|avaleht|surm|lopp)/.test(nimi)) { Z.vali('lopp', 0, 1); return; } if (nimi === 'surm') X.surnud = 1; else if (nimi !== 'laadimine') X.surnud = 0; if (/^(laadimine|avaleht)/.test(nimi)) { lopud.ootel = 0; X.koit = 0; } Z.vali(nimi, pinge); }); },
    taust(nimi) { if (!elus) return; ohutu(() => taustaks(nimi || '')); },
    ui(nimi) { if (!elus || !m.sees) return; ohutu(() => { if (lopud.ootel && nimi === 'leid5') { const v = loppNr(); if (v) loppMuusika(v); } if (!E[nimi]) { m.puudu.add('liides:' + nimi); return; } if (nimi === 'leid5' || nimi === 'karast_taevaraud') m.vaikus(-12, 2.6, 3); else if (nimi === 'leid4' || nimi === 'side' || nimi === 'karast_needus') m.vaikus(-8, 1.8, 2.5); m.mangi(nimi, { pri: 4, kiirus: /^leid[45]/.test(nimi) ? X.lahedal(juur(nimi, nimi === 'leid5' ? 62 : 50)) : 1 }); }); },
    /* „Heli": löögid, sammud, taust ja liides */
    sees(v) { if (!elus) return; v = !!v; const oli = m.efektid; m.efektid = v; if (v || !aeg) leheVaikus = false; if (oli && !v && m.ctx) ohutu(() => { for (const h of m.haaled.slice()) if (!h.noot) m.katkesta(h, .04); for (const q of [...m.silmused.keys()]) m.silmusMaha(q, .15); }); if (v && !oli) ohutu(() => { const n = taust; taust = ''; taustaks(n); ALGUL.forEach(q => m.telliE(q, 3)); if (viimS) uusMaailm(viimS); }); lylita(); },
    muusikaSees(v) { if (!elus) return; v = !!v; if (v) leheVaikus = false; if (v !== Z.sees) { Z.sees = v; if (!v && m.ctx) ohutu(Z.vait); } lylita(); },
    /* tugevused 0–1: 'efekt' | 'muusika' | 'taust' */
    tugevus(n, v) { v = piira(num(v, 1), 0, 1.5); if (n === 'taust') { X.tausta = v; X.taga = -1; return; } if (n === 'efekt' || n === 'muusika') ohutu(() => m.tugevus(n, v)); },
    samm(dt, S) {
      if (!elus) return; dt = piira(num(dt), 0, .25); aeg += dt; if (!m.sees) return; m.laePakid(); if (S && S !== viimS && S.me) ohutu(() => uusMaailm(S)); const mangus = S && S.me; m.tootle(!m.ctx ? 4 : Z.soov === 'laadimine' ? 12 : !mangus ? 8 : Z.pinge < .15 ? 5 : 2.5); if (!mangus && !ette && !m.ootel()) { ette = 1; TIHTI.forEach(n => m.telli('e:' + n + '#0', 3)); } if (!m.valmis()) return;          // avalehel on aega: tavalised helid valmis enne esimest lahingut
      ohutu(() => { m.kohe = 0; m.korista(); m.ruumiks(); m.saaliks(); loppSamm(); Z.uuenda(); Z.samm(dt); X.hommik = (taust === 'kyla' && loppNr() === 'ytle') || (X.koit && lopud.ootel === 3); taustaSamm(dt, S); hyydSamm(dt); if (mangus && !X.surnud) { vastased(dt, S); bossil(S); mina(dt, S); paigad(dt, S); } SY.kaadriLopp(); });
    },
    havita() { if (!elus) return; elus = false; if (!o.ctx && G.removeEventListener) { for (const n of kuulajad) G.removeEventListener(n, arka, { capture: true }); if (D && D.removeEventListener) D.removeEventListener('visibilitychange', naha); G.removeEventListener('pagehide', peida); G.removeEventListener('pageshow', naha); } m.kinni(); },
    /* testidele */
    seis: () => ({ olek: m.ctx ? m.ctx.state : 'puudub', sees: m.sees, efektid: m.efektid, efekte: m.haaled.filter(h => !h.noot).length, haali: m.haaled.length, elus: m.ctx ? m.haaled.filter(h => h.lopp > m.ctx.currentTime && !h.varas).length : 0, silmuseid: m.silmused.size, teema: Z.J ? Z.J.n : '', soov: Z.soov, pinge: Z.pinge, taust, ruum: m.ruum, ootel: m.ootel(), varusid: m.varusid(), bait: m.bait(), mangitud: m.mangitud, varastatud: m.varastatud, vead: m.vead.slice(), puudu: [...m.puudu] }), _m: m, _Z: Z, _X: X
  };
  return H;
};
/* Testidele: kõik nimed ja võimalus üht helisid konteksti kõrval arvutada */
R.heli.nimed = () => ({ efektid: Object.keys(E), ryhmad: Object.keys(E).reduce((A, n) => { (A[E[n].r] = A[E[n].r] || []).push(n); return A; }, {}), sihid: Object.keys(E).reduce((A, n) => { A[n] = { siht: E[n].siht, d: E[n].d, v: E[n].v, kaja: E[n].kaja }; return A; }, {}), taustad: Object.keys(TAUST), teemad: Object.keys(TEEMA), pillid: Object.keys(PILL), vaibad: Object.keys(VAIP), pohjad: Object.keys(PO), ruumid: Object.keys(RUUM), relvad: Object.keys(RELV), pinnad: Object.keys(PIND), vaiksed: Object.keys(VAIKSED), vaiksedFx: Object.keys(VAIKSED_FX), rynnakud: RYN, asjad: AVA });
R.heli.syndmused = () => { const m = { mangi() {}, ctx: {} }, s = looSyndmused(m, {}, {}); return { syndmused: Object.keys(s.F), fx: Object.keys(s.FX) }; };
if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(typeof window !== 'undefined' ? window : globalThis);
