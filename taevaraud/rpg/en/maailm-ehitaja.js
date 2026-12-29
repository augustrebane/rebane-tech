/* Tehtud skriptiga rpg/inglise/tolge.js failist demo/rpg/maailm-ehitaja.js. Ära muuda käsitsi. */
'use strict';
/* Taevaraud: ala ehitaja. Ruudustik, mida lõigatakse lahti (lagendikud, teed, toad), asjade paigutus koos põrgetega, piirid
   (taga kõrge mets, ees madal võsa, et midagi ei jääks puude varju), kambad, valgused ja kontroll, et kõikjale pääseb.
   Kõik on ühest seemnest: sama seeme annab sama ala. Suunad: ekraanil üles on (−x, +y), paremale (+x, +y), vaataja poole (+x, −y). */
(function (G) {
const R = G.RPG = G.RPG || {};
const M = R.maailm = R.maailm || {};
const F = Math.floor, H = Math.hypot, P01 = (v, a, b) => (v < a ? a : v > b ? b : v);
const N4 = [[1, 0], [0, 1], [-1, 0], [0, -1]], N8 = N4.concat([[1, 1], [-1, 1], [-1, -1], [1, -1]]);

/* Pehme müra 0–1 (keskmine 0,5); f = sagedus, k = kanal */
const teeMyra = rnd => {
  const t = new Float32Array(4096); for (let i = 0; i < 4096; i++) t[i] = rnd();
  const n1 = (x, y) => { const ix = F(x), iy = F(y), fx = x - ix, fy = y - iy, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy), r0 = (iy & 63) << 6, r1 = ((iy + 1) & 63) << 6, a = t[r0 | (ix & 63)], b = t[r0 | ((ix + 1) & 63)], c = t[r1 | (ix & 63)], d = t[r1 | ((ix + 1) & 63)]; return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; };
  return (x, y, f, k) => { f = f || .1; const o = (k || 0) * 17.31; return n1(x * f + o, y * f + o * 1.7) * .66 + n1(x * f * 2.3 + o + 9.1, y * f * 2.3 + 3.7) * .34; };
};
/* Sujuv joon punktidest: nurgad lõigatakse maha, siis ühtlane samm */
const siledaks = (P, k) => { for (let q = 0; q < k; q++) { const V = [P[0]]; for (let i = 0; i < P.length - 1; i++) { const a = P[i], b = P[i + 1]; if (i > 0) V.push([a[0] * .75 + b[0] * .25, a[1] * .75 + b[1] * .25]); if (i < P.length - 2) V.push([a[0] * .25 + b[0] * .75, a[1] * .25 + b[1] * .75]); } V.push(P[P.length - 1]); P = V; } return P; };
const tihedaks = (P, samm) => { const V = [P[0].slice()]; let jaak = 0; for (let i = 0; i < P.length - 1; i++) { const a = P[i], b = P[i + 1], l = H(b[0] - a[0], b[1] - a[1]); if (l < 1e-6) continue; let s = samm - jaak; while (s <= l) { V.push([a[0] + (b[0] - a[0]) * s / l, a[1] + (b[1] - a[1]) * s / l]); s += samm; } jaak = l - (s - samm); } const e = P[P.length - 1], v = V[V.length - 1]; if (H(e[0] - v[0], e[1] - v[1]) > samm * .3) V.push(e.slice()); return V; };
M._abi = { teeMyra, siledaks, tihedaks, N4, N8 };

const POLE_BLOKK = .15;                                                 // peenemast asjast (rist, tõrvik, teeviit) saab läbi käia
/* Asja mõõdud maailmas: s 'y' ja peegel vahetavad küljed */
const moot = (p, o) => { const d = R.ASJAD[p]; if (!d) throw new Error('asja ei ole: ' + p); const m = (o && o.m) || 1; if (d.a) { const v = (o && o.s === 'y') !== !!(o && o.peegel); return { hx: (v ? d.a[1] : d.a[0]) * m / 2, hy: (v ? d.a[0] : d.a[1]) * m / 2 }; } return { r: d.r * m }; };
M.moot = moot;
const raster = (v, l) => (Math.max(1, Math.round(l)) % 2 ? F(v) + .5 : Math.round(v));

class Ehitaja {
  constructor(id, w, h, rnd, o) {
    const n = w * h; if (o && o.talv) id = o.talv; this.id = id; this.def = M.alad[id] || {};      // o.talv: sama kaart lumisena (maailm3.js)
    this.w = w; this.h = h; this.n = n; this.rnd = rnd; this.o = o || {};
    this.pind = new Uint8Array(n); this.tokk = new Uint8Array(n); this.sein = new Uint8Array(n);
    this.lahti = new Uint8Array(n);                                     // 1 = kavandatud käidav ruum
    this.tee = new Uint8Array(n);                                       // 1 = tee, siia takistusi ei panda
    this.hoitud = new Uint8Array(n);                                    // 1 = seadeldise maa, juhuslikku kraami siia ei tule
    this.vesi = new Uint8Array(n); this.uks = new Uint8Array(n); this.omanik = new Int32Array(n); this.teeK = new Float32Array(n).fill(99);
    this.pinnad = []; this.seinad = []; this.asjad = []; this.obj = []; this.olendid = []; this.npc = []; this.valgused = []; this.valjad = []; this.paastikud = [];
    this.kohad = {}; this.kambakohad = []; this.teed = []; this.toad = []; this.saladused = []; this.eemaldatud = 0; this.nr = 0; this.grupp = 0;
    this.myra = teeMyra(rnd);
  }
  i(x, y) { const ix = F(x), iy = F(y); return ix < 0 || iy < 0 || ix >= this.w || iy >= this.h ? -1 : iy * this.w + ix; }
  /* Pinna ja seina number ala oma loendis (pindu kuni 8) */
  P(n) { let i = this.pinnad.indexOf(n); if (i < 0) { if (!R.PINNAD[n]) throw new Error('pinda ei ole: ' + n); i = this.pinnad.push(n) - 1; if (i > 7) throw new Error('liiga palju pindu: ' + this.id + ' ' + n); } return i; }
  S(n) { let i = this.seinad.indexOf(n); if (i < 0) { if (!R.SEINAD[n]) throw new Error('seina ei ole: ' + n); i = this.seinad.push(n) - 1; } return i + 1; }
  /* Käib läbi ruudud kastis */
  kast(x0, y0, x1, y1, f) { const a = Math.max(0, F(x0)), b = Math.max(0, F(y0)), c = Math.min(this.w, Math.ceil(x1)), d = Math.min(this.h, Math.ceil(y1)); for (let y = b; y < d; y++) for (let x = a; x < c; x++) f(y * this.w + x, x, y); }
  taida(pind) { this.pind.fill(this.P(pind)); }

  /* ---------- Lõikamine ---------- */
  /* Ebaühtlase servaga laik. kare = kui rahutu serv; f(i, d, x, y), d = 0 keskel, 1 serval */
  laik(x, y, rx, ry, kare, f) {
    ry = ry || rx; kare = kare === undefined ? .35 : kare; const m = 1 + kare, k = (x * 3 + y * 7) % 11;
    this.kast(x - rx * m, y - ry * m, x + rx * m + 1, y + ry * m + 1, (i, cx, cy) => { const u = (cx + .5 - x) / rx, v = (cy + .5 - y) / ry, d = Math.sqrt(u * u + v * v) + (this.myra(cx, cy, .19, k) - .5) * 2 * kare; if (d < 1) f(i, d < 0 ? 0 : d, cx, cy); });
  }
  lagend(x, y, rx, ry, o) { o = o || {}; const p = o.pind ? this.P(o.pind) : -1; this.laik(x, y, rx, ry, o.kare, (i, d) => { if (this.vesi[i]) { if (o.vesi) return; this.vesi[i] = 0; if (p < 0) this.pind[i] = this.kallas === undefined ? this.pind[i] : this.kallas; } this.lahti[i] = 1; if (o.hoia) this.hoitud[i] = 1; if (p >= 0 && !this.tee[i]) this.pind[i] = p; }); }
  varvi(x, y, rx, ry, pind, o) { o = o || {}; const p = this.P(pind); this.laik(x, y, rx, ry, o.kare, (i, d) => { if ((o.teel || !this.tee[i]) && !this.vesi[i] && !(o.hore && this.rnd() < o.hore * d)) this.pind[i] = p; }); }
  nelinurk(x0, y0, x1, y1, o) { o = o || {}; const p = o.pind ? this.P(o.pind) : -1; this.kast(x0, y0, x1, y1, i => { if (o.lahti !== 0) this.lahti[i] = 1; if (o.hoia) this.hoitud[i] = 1; if (p >= 0 && (o.teel || !this.tee[i])) this.pind[i] = p; }); }
  veega(x, y, rx, ry, pind, o) { o = o || {}; const p = this.P(pind); this.laik(x, y, rx, ry, o.kare, i => { if (this.tee[i] || this.hoitud[i] || (o.hoia_lahti && this.lahti[i])) return; this.vesi[i] = 1; this.lahti[i] = 0; this.pind[i] = p; }); }
  /* Laudtee: sirged lõigud piki telgi, kaks ruutu lai. o.enne = 'x' või 'y': kumba pidi enne minnakse */
  laudtee(P, o) {
    o = Object.assign({ pind: 'laudtee', lai: 2 }, o || {}); const p = this.P(o.pind), V = [], L = o.lai, ruut = (x, y) => { for (let a = 0; a < L; a++) for (let b = 0; b < L; b++) { const i = this.i(x + a - (L >> 1), y + b - (L >> 1)); if (i < 0) continue; this.lahti[i] = 1; this.vesi[i] = 0; this.tee[i] = 1; this.pind[i] = p; this.teeK[i] = 0; } V.push([x, y]); };
    for (let k = 0; k < P.length - 1; k++) { let x = Math.round(P[k][0]), y = Math.round(P[k][1]); const X = Math.round(P[k + 1][0]), Y = Math.round(P[k + 1][1]), e = P[k + 1][2] || o.enne || (this.rnd() < .5 ? 'x' : 'y'); ruut(x, y); if (e === 'x') while (x !== X) { x += Math.sign(X - x); ruut(x, y); } while (y !== Y) { y += Math.sign(Y - y); ruut(x, y); } while (x !== X) { x += Math.sign(X - x); ruut(x, y); } }
    this.teed.push({ P: V, pea: o.pea ? 1 : 0, nimi: o.nimi || 'laudtee' }); return V;
  }
  /* Tee läbi punktide. laius = tee ise, lahti = kogu käidav laius, pind ja serv = pinnad, looge = kui palju lookleb. Tagastab punktid. */
  rada(P, o) {
    o = Object.assign({ laius: 2.4, lahti: 7.5, pind: 'tee', serv: 'kulu', looge: 1.6, kare: 2.2, sile: 3 }, o || {});
    let V = tihedaks(siledaks(P.map(q => q.slice(0, 2)), o.sile), .5); const n = V.length, k = 5 + this.teed.length * 3;
    if (o.looge) V = V.map((q, i) => { const a = V[Math.max(0, i - 2)], b = V[Math.min(n - 1, i + 2)], l = H(b[0] - a[0], b[1] - a[1]) || 1, w = Math.min(1, i / 10, (n - 1 - i) / 10), s = (this.myra(q[0], q[1], .11, k) - .5) * 4 * o.looge * w; return [q[0] - (b[1] - a[1]) / l * s, q[1] + (b[0] - a[0]) / l * s]; });
    const d = new Float32Array(this.n).fill(9999), RR = Math.max(o.lahti, o.laius) / 2 + o.kare + 1, W = this.w, hh = this.h;
    for (const q of V) { const qx = q[0] - .5, qy = q[1] - .5, x0 = Math.max(0, F(q[0] - RR)), x1 = Math.min(W, Math.ceil(q[0] + RR + 1)), y1 = Math.min(hh, Math.ceil(q[1] + RR + 1)); for (let y = Math.max(0, F(q[1] - RR)); y < y1; y++) { const b = (y - qy) * (y - qy); for (let x = x0, i = y * W + x0; x < x1; x++, i++) { const e = (x - qx) * (x - qx) + b; if (e < d[i]) d[i] = e; } } }
    for (let i = 0; i < this.n; i++) d[i] = d[i] > 9000 ? 99 : Math.sqrt(d[i]);
    const pp = o.pind ? this.P(o.pind) : -1, ps = o.serv ? this.P(o.serv) : -1;
    for (let i = 0; i < this.n; i++) {
      if (d[i] > 90) continue; const x = i % W, y = (i - x) / W, m = this.myra(x, y, .23, k) - .5;
      if (d[i] < o.lahti / 2 + m * o.kare * 1.6) { this.lahti[i] = 1; if (this.vesi[i] && !o.vesi) this.vesi[i] = 0; }
      if (d[i] < o.laius / 2 + .25 + m * .7) { this.lahti[i] = 1; this.vesi[i] = 0; if (!o.pehme) this.tee[i] = 1; if (pp >= 0) this.pind[i] = pp; }
      else if (ps >= 0 && !this.tee[i] && !this.hoitud[i] && !this.vesi[i] && d[i] < o.laius / 2 + .9 + m * 2.6) this.pind[i] = ps;
      if (d[i] < this.teeK[i]) this.teeK[i] = d[i];
    }
    this.teed.push({ P: V, pea: o.pea ? 1 : 0, nimi: o.nimi || '' }); return V;
  }

  /* ---------- Asjad ---------- */
  /* Ruudud, mida asi katab: vähemalt kolmandik ruudust või pool asjast */
  jalg(p, x, y, o) {
    const q = moot(p, o), v = []; if (q.r !== undefined && q.r <= .5) { const i = this.i(x, y); if (i >= 0) v.push(i); return v; }
    const hx = q.r || q.hx, hy = q.r || q.hy, pi = q.r ? Math.PI * q.r * q.r : 4 * hx * hy;
    for (let iy = F(y - hy); iy <= F(y + hy); iy++) for (let ix = F(x - hx); ix <= F(x + hx); ix++) {
      let s; if (q.r) { s = 0; for (let a = 0; a < 5; a++) for (let b = 0; b < 5; b++) { const u = ix + .1 + a * .2 - x, w = iy + .1 + b * .2 - y; if (u * u + w * w < q.r * q.r) s += .04; } }
      else s = Math.max(0, Math.min(ix + 1, x + hx) - Math.max(ix, x - hx)) * Math.max(0, Math.min(iy + 1, y + hy) - Math.max(iy, y - hy));
      if (s >= .28 || s >= pi * .5) v.push(ix < 0 || iy < 0 || ix >= this.w || iy >= this.h ? -1 : iy * this.w + ix);
    }
    return v;
  }
  /* Kas ruut on takistuse jaoks vaba */
  vaba(i, o) { return i >= 0 && !this.omanik[i] && !(this.vesi[i] && !(o && o.vette)) && !this.sein[i] && (this.lahti[i] || (o && (o.metsa || o.vette))) && !(this.tee[i] && !(o && o.teel)); }
  /* Paneb asja. Tagastab kirje või null, kui ei mahu. o: v variant, s 'x'|'y', olek, m suurus, peegel, teel (tohib teel olla), metsa (tohib piiris olla), tapne (ära nihuta ruudustikku), jouga (ära kontrolli) */
  asi(p, x, y, o) {
    o = o || {}; const d = R.ASJAD[p]; if (!d) throw new Error('asja ei ole: ' + p + ' (' + this.id + ')');
    if (this.toad && !o.toas && !o.jouga && this.toad[this.i(x, y)]) return null;      // tuppa läheb ainult see, mis sinna meelega pannakse
    const lai = d.a || d.r > 0, q = moot(p, o); if (d.a && d.a[0] * d.a[1] > 9 && !this.def.sees && o.metsa === undefined) o = Object.assign({ metsa: 1 }, o);
    if (!o.tapne && lai) { if (q.r !== undefined) { if (q.r <= .6) { const j = Math.min(.16, Math.max(0, .5 - q.r)); x = F(x) + .5 + (this.rnd() - .5) * 2 * j * (o.sirge ? 0 : 1); y = F(y) + .5 + (this.rnd() - .5) * 2 * j * (o.sirge ? 0 : 1); } else { x = raster(x, q.r * 2); y = raster(y, q.r * 2); } } else { x = raster(x, q.hx * 2); y = raster(y, q.hy * 2); } }
    let rr = null;
    if (lai && !d.m) { rr = this.jalg(p, x, y, o); if (!rr.length) return null; if (!o.jouga) for (const i of rr) if (!this.vaba(i, o)) return null; if (o.jouga) rr = rr.filter(i => i >= 0); }
    else { const i = this.i(x, y); if (i < 0) return null; if (!o.jouga && (this.sein[i] || (this.omanik[i] && !d.m && !o.peal) || (this.vesi[i] && !o.vette) || (!this.lahti[i] && !o.metsa && !o.vette))) return null; }
    const a = { p, x: Math.round(x * 100) / 100, y: Math.round(y * 100) / 100 }; if (d.v > 1) a.v = o.v || this.rnd.t(1, d.v); if (d.s) a.s = o.s || 'x'; if (d.o) a.olek = o.olek || d.o[0]; if (o.m && o.m !== 1) a.m = Math.round(o.m * 100) / 100; if (o.peegel) a.peegel = 1; if (o.tunnus) a._t = o.tunnus; if (o.toas) a.toas = o.toas; if (o.z) a.z = o.z;
    this.asjad.push(a); this.nr++; a._nr = this.nr;
    if (rr) { a._r = rr; const kinni = !(d.r > 0 && d.r * (o.m || 1) < POLE_BLOKK) && !o.labi; a._k = kinni ? 1 : 0; for (const i of rr) { this.omanik[i] = this.nr; if (kinni) this.tokk[i] = d.b ? 1 : 2; } }
    return a;
  }
  /* Maja, kuhu saab sisse. (x, y) on keskpunkt; põrand on 2X × 2Y meetrit ja peab langema tervetele ruutudele (poole pikkus täisarv → keskpunkt täisarvul, muidu poolel), uks on esiseinas (−y) ühe ruudu laiune, selle keskkoht on x + o.uks.
     o: { kate: pilt väljast (katusega), sees: [tagasein, esisein], v: nende variant, X, Y, uks, pind: põranda pind, lavi: läve pind }. Katus on ees, kuni kangelane on väljas; mootor võtab selle eest, kui ta lävele astub (ala.majad).
     Tagastab toa raami: R.asi(nimi, u, v, o), R.laual(nimi, u, v, z, o), R.valgus(u, v, o); u ja v on meetrid maja keskpunktist. */
  maja(id, x, y, o) {
    const kate = this.asi(o.kate, x, y, { tapne: 1, teel: o.teel }); if (!kate) return null; kate.katus = id; const X = o.X, Y = o.Y, x0 = x - X, y0 = y - Y, x1 = x + X, y1 = y + Y, ux = x + o.uks, P = this.P(o.pind || 'laudtee'), L = this.P(o.lavi || 'paas'), S = .36; if (!this.toad) this.toad = new Uint8Array(this.n);
    this.kast(x0, y0, x1, y1, i => { this.toad[i] = 1; this.tokk[i] = 0; this.omanik[i] = 0; this.lahti[i] = 1; this.hoitud[i] = 1; this.pind[i] = P; });
    for (let b = F(y0) - 1; b >= F(y0) - 3; b--) { const i = this.i(ux, b + .5); if (i < 0) continue; if (this.omanik[i] === kate._nr) { this.omanik[i] = 0; this.tokk[i] = 0; } this.lahti[i] = 1; this.hoitud[i] = 1; this.toad[i] = 1; if (b > F(y0) - 3) this.pind[i] = L; }      // ukseava ja lävi: sinna midagi ette ei panda
    for (const [k, p] of o.sees.entries()) this.asjad.push(Object.assign({ p, x, y, toas: id }, o.v ? { v: o.v } : null, k ? null : { taga: 1 }));
    const M1 = { id, x0, y0, x1, y1, uks: { x: ux, y: y0 }, seinad: [[x0 - S, y1, x1 + S, y1 + S], [x0 - S, y0, x0, y1], [x1, y0, x1 + S, y1], [x0 - S, y0 - S, ux - .5, y0], [ux + .5, y0 - S, x1 + S, y0]] }; (this.majad = this.majad || []).push(M1);
    const E = this, toas = id; return { x, y, id, kinni: (u0, v0, u1, v1) => E.kast(x + u0, y + v0, x + u1, y + v1, i => { E.tokk[i] = 2; E.omanik[i] = E.omanik[i] || -1; }), asi: (p, u, v, q) => E.asi(p, x + u, y + v, Object.assign({ toas, tapne: 1, metsa: 1 }, q)), laual: (p, u, v, z, q) => { const t = .7; E.asjad.push(Object.assign({ p, x: x + u + t, y: y + v - t, z: Math.round((z + t * 2 * 16 / 39.1918) * 100) / 100, toas }, q)); }, valgus: (u, v, q) => { E.valgus(x + u, y + v, q); E.valgused[E.valgused.length - 1].toas = toas; } };
  }
  /* Proovib mitut kohta ringis r ümber punkti */
  proovi(p, x, y, o, r, n) { let a = this.asi(p, x, y, o); n = n || 10; for (let k = 0; k < n && !a; k++) { const s = (r || 1.5) * Math.sqrt((k + 1) / n), b = this.rnd() * R.TAU; a = this.asi(p, x + Math.cos(b) * s, y + Math.sin(b) * s, o); } return a; }
  eemalda(a) { const k = this.asjad.indexOf(a); if (k >= 0) this.asjad.splice(k, 1); if (a._r) for (const i of a._r) if (this.omanik[i] === a._nr) { this.omanik[i] = 0; if (a._k) this.tokk[i] = 0; } this.eemaldatud++; }
  /* Aed ruudust ruutu piki telge. o: p 'kiviaed'|'aed', lagu = tõenäosus, et lüli on puudu, vahe = [[x, y, raadius], …] kohad, kuhu aeda ei tule */
  aed(x0, y0, x1, y1, o) {
    o = Object.assign({ p: 'kiviaed', lagu: .06 }, o || {}); x0 = F(x0); y0 = F(y0); x1 = F(x1); y1 = F(y1); const s = Math.abs(x1 - x0) >= Math.abs(y1 - y0) ? 'x' : 'y', n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)), dx = Math.sign(x1 - x0), dy = Math.sign(y1 - y0); let kokku = 0, auk = 0;
    for (let k = 0; k <= n; k++) {
      const x = x0 + (s === 'x' ? dx * k : 0), y = y0 + (s === 'y' ? dy * k : 0), i = this.i(x, y); if (i < 0 || this.omanik[i] || this.vesi[i] || this.sein[i] || this.tee[i]) continue; if (o.vahe && o.vahe.some(v => H(x + .5 - v[0], y + .5 - v[1]) < v[2])) continue; if (!this.lahti[i] && !o.metsa) continue;
      if (auk > 0) auk--; else if (this.rnd() < o.lagu) auk = this.rnd.t(0, 1); else { const a = this.asi(o.p, x + .5, y + .5, { s, tapne: 1, metsa: 1, jouga: 1 }); if (a) { a._aed = 1; kokku++; } continue; }
      if (o.p === 'kiviaed' && this.rnd() < .6) this.asi('kivi', x + .5, y + .5, { metsa: 1, m: .8 });
    }
    return kokku;
  }
  valgus(x, y, o) { o = Object.assign({ r: 5, v: [1, .62, .28], h: 1.2, vir: .15 }, o || {}); this.valgused.push({ x, y, h: o.h, r: o.r, v: o.v, vir: o.vir }); }

  /* ---------- Asustus ---------- */
  objekt(o) { const q = Object.assign({ id: o.p + '_' + (this.obj.length + 1) }, o); if (this.obj.some(z => z.id === q.id)) q.id += '_' + this.obj.length; this.obj.push(q); return q; }
  /* Asi, mida saab kasutada: põrge ruudustikus, kirje loendis obj (mitte asjad). Tagastab obj või null. */
  kasutatav(p, x, y, o) {
    o = o || {}; const a = this.proovi(p, x, y, Object.assign({ teel: 0 }, o), o.otsi || 1.6, o.otsi === 0 ? 1 : 12); if (!a) return null; this.asjad.splice(this.asjad.indexOf(a), 1);
    const q = this.objekt({ id: o.id || p + '_' + (this.obj.length + 1), p, x: a.x, y: a.y, olek: a.olek || o.olek || '', tegu: o.tegu || 'ava', silt: o.silt || '' }); for (const k of ['v', 's', 'm', 'peegel', 'toas']) if (a[k]) q[k] = a[k]; if (o.andmed) q.andmed = o.andmed; if (o.lukk) q.lukk = o.lukk; if (o.teade) q.teade = o.teade; if (o.annab) q.annab = o.annab; if (o.kiri) q.kiri = o.kiri; if (o.vesi) q.vesi = 1;
    if (a._r && a._k) q.ruudud = a._r.slice(); q._nr = a._nr; return q;
  }
  kirst(x, y, o) { o = o || {}; const suur = o.suur; return this.kasutatav(suur ? 'kirst_suur' : 'kirst', x, y, Object.assign({ silt: suur ? 'Patterned chest' : 'Chest', andmed: { kirst: suur ? 'kirst_suur' : 'kirst' } }, o)); }
  /* Purustatavad: tünnid, kastid, kotid, korvid, urnid. pilk = [nimi, nimi, …] */
  kraam(x, y, pilk, r) { let n = 0; pilk.forEach((p, k) => { const a = k ? this.rnd() * R.TAU : 0, d = k ? (r || 1.4) * (.6 + this.rnd() * .5) : 0; if (this.kasutatav(p, x + Math.cos(a) * d, y + Math.sin(a) * d, { silt: { tynn: 'Barrel', kast: 'Crate', kotid: 'Sacks', korv: 'Basket', urnid: 'Urns' }[p] || '', andmed: { vaike: 1 }, otsi: 1.2 })) n++; }); return n; }
  koht(id, x, y, r) { const LK = R.lugu && R.lugu.kohad && R.lugu.kohad[this.id], t = (LK && LK[id]) || (M.kohad[this.id] || {})[id]; this.kohad[id] = { x, y, r: r || 5 }; if (t) { this.kohad[id].n = t.n; this.kohad[id].t = t.t; if (((M.kohad[this.id] || {})[id] || t).saladus) this.kohad[id].saladus = 1; } return this.kohad[id]; }
  valja(id, x, y, o) { const q = Object.assign({ id, x, y, r: 1.6, ala: id, koht: this.id, silt: (M.alad[o && o.ala || id] || {}).nimi || '' }, o || {}); this.valjad.push(q); return q; }
  /* Koht, kuhu sobib kamp: l = lubatud liigid (või null), meel, n [vähim, suurim], kaal, valve = keda valvab [x, y] */
  kambakoht(x, y, o) { this.kambakohad.push(Object.assign({ x, y, r: 3, kaal: 1 }, o || {})); }

  /* ---------- Piirid ---------- */
  /* Kaugus lähimast ruudust, kus f(i) on tõsi (kuni max) */
  kaugus(f, max) {
    const w = this.w, h = this.h, d = new Uint8Array(this.n).fill(255), Q = new Int32Array(this.n); let a = 0, b = 0; for (let i = 0; i < this.n; i++) if (f(i)) { d[i] = 0; Q[b++] = i; }
    while (a < b) { const i = Q[a++], c = d[i] + 1; if (c > max) continue; const x = i % w, y = (i - x) / w, x0 = x > 0 ? x - 1 : 0, x1 = x < w - 1 ? x + 1 : x, y1 = y < h - 1 ? y + 1 : y; for (let Y = y > 0 ? y - 1 : 0; Y <= y1; Y++) for (let j = Y * w + x0, e = Y * w + x1; j <= e; j++) if (d[j] > c) { d[j] = c; Q[b++] = j; } }
    return d;
  }
  /* Kui kaugel vaataja pool eespool ruut avatud maast on: seal seisev puu varjaks seda. 99 = ei varja midagi. */
  ees() {
    const w = this.w, h = this.h, e = new Uint8Array(this.n).fill(99), o = new Uint8Array(this.n);
    for (let y = h - 2; y >= 0; y--) for (let x = 1; x < w; x++) { const j = (y + 1) * w + x - 1, i = y * w + x; e[i] = this.lahti[j] ? 1 : Math.min(99, e[j] + 1); }
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let m = e[y * w + x]; for (const u of [-2, -1, 1, 2]) { const X = x + u, Y = y + u; if (X >= 0 && Y >= 0 && X < w && Y < h) { const v = e[Y * w + X]; if (v < m) m = v; } } o[y * w + x] = m; }
    return o;
  }
  /* Täidab piiri taimestikuga. T = { korge, kesk, madal, alus } – igaüks [[kaal, asi, m0, m1], …]; tihedus; pind; vaba(x, y) → true, kui siia ei tohi panna */
  aar(T) {
    const D = this.kaugus(i => this.lahti[i] === 1, 20), E = this.ees(), w = this.w, rnd = this.rnd, jrk = []; const pp = T.pind ? this.P(T.pind) : -1, t = T.tihedus || 1;
    const vali = (L, x, y) => { const m = this.myra(x, y, .07, 21); let s = 0; const K = L.map((q, k) => { const v = q[0] * (L.length > 1 ? Math.max(.12, 1.6 - Math.abs(m - (.28 + .44 * k / (L.length - 1))) * 5) : 1); s += v; return v; }); let k = rnd() * s; for (let q = 0; q < L.length; q++) { k -= K[q]; if (k < 0) return L[q]; } return L[L.length - 1]; };
    const pane = (L, x, y, lisa) => { const q = vali(L, x, y); return this.asi(q[1], x + rnd(), y + rnd(), Object.assign({ metsa: 1, m: rnd.v(q[2] || .85, q[3] || 1.15), peegel: rnd() < .5 && !R.ASJAD[q[1]].a ? 1 : 0 }, lisa || {})); };
    for (let i = 0; i < this.n; i++) if (!this.lahti[i] && !this.vesi[i] && !this.omanik[i]) { if (T.vaba && T.vaba(i % w, F(i / w))) continue; if (pp >= 0 && D[i] > 0 && !this.hoitud[i]) this.pind[i] = pp; jrk.push(i); }
    // pügatud serv: hekk joonena ümber lahtise maa, vaataja pool madal, taga täies kõrguses (T.joon = { ees, taga: asjad, tihe })
    if (T.joon) for (const i of jrk) if (D[i] === 1 && rnd() < T.joon.tihe) { const x = i % w, y = (i - x) / w; let n = 0; for (const [u, v] of N4) { const j = this.i(x + u, y + v); if (j >= 0 && this.lahti[j]) n++; } if (n) this.asi(E[i] > 5 ? T.joon.taga : T.joon.ees, x + .5, y + .5, { metsa: 1, tapne: 1, m: rnd.v(1, 1.03) }); }
    rnd.sega(jrk);
    const korge = new Uint8Array(this.n), onKorge = i => { const x = i % w, y = (i - x) / w; for (const [u, v] of N8) { const j = this.i(x + u, y + v); if (j >= 0 && korge[j]) return true; } return false; };
    for (const i of jrk) {
      if (this.omanik[i]) continue; const x = i % w, y = (i - x) / w, d = D[i], e = E[i];
      const m = this.myra(x, y, .16, 9); let a = null;
      if (d > 9) { if (rnd() < (e > 8 ? .10 : .05) * t && !onKorge(i)) a = pane(T.korge, x, y); if (a) korge[i] = 1; }
      else if (e > 8 || (e > 5 && rnd() < .08)) { if (rnd() < (d <= 2 ? .50 : d <= 5 ? .32 : .17) * (.55 + m * .9) * t && !onKorge(i)) { a = pane(T.korge, x, y); if (a) korge[i] = 1; } }
      else if (e > 3) { if (rnd() < (d <= 4 ? .24 : .12) * (.4 + m * 1.2) * t) a = pane(T.kesk, x, y); else if (rnd() < (d <= 4 ? .16 : .05)) a = pane(T.madal, x, y); }
      else if (d <= 3) { if (rnd() < (d === 1 ? .58 : d === 2 ? .5 : .3) * t) a = pane(T.madal, x, y); }
      else if (rnd() < .12) a = pane(T.madal, x, y);
      // esimene rida peab olema silmaga näha tihe
      if (!a && d <= 2 && rnd() < (d === 1 ? .8 : .4)) { if (rnd() < (T.alusTihe || .34)) pane(T.madal, x, y); else pane(T.alus, x, y); }
      else if (d <= 4 && rnd() < .14) pane(T.alus, x, y);
    }
    // piir ise: kõrge mets varjab vaadet, madal mitte; tühi ruut serval jääb käidavaks, sügavamal on kinni
    for (let i = 0; i < this.n; i++) if (!this.lahti[i] && !this.vesi[i] && !this.tokk[i]) { if (T.vaba && T.vaba(i % w, F(i / w))) continue; if (D[i] === 1 && !this.omanik[i] && T.sakid !== 0) continue; this.tokk[i] = D[i] >= 3 && E[i] > 8 ? 1 : 2; }
  }

  /* ---------- Kontroll ja parandused ---------- */
  /* Kuhu pääseb ruudust alates (neli naabrit; kangelase raadius on alla poole ruudu). ka = lubatud väärtused */
  ulatus(x, y, ka, kinni) {
    const u = this.uks, r = new Uint8Array(this.n), s = this.i(x, y), w = this.w; if (s < 0) return r; const ok = ka || [0], lub = new Uint8Array(8); for (const k of ok) lub[k] = 1; const Q = new Int32Array(this.n); let a = 0, b = 0; r[s] = 1; Q[b++] = s;
    const t = this.tokk, n = this.n, vota = j => { if (!r[j] && (lub[t[j]] || (u[j] && !kinni))) { r[j] = 1; Q[b++] = j; } }; while (a < b) { const i = Q[a++], X = i % w; if (X < w - 1) vota(i + 1); if (i + w < n) vota(i + w); if (X > 0) vota(i - 1); if (i >= w) vota(i - w); }
    return r;
  }
  /* Kas koha kõrvale (kuni d ruutu) pääseb */
  juures(U, x, y, d) { d = d === undefined ? 1 : d; const X = F(x), Y = F(y); for (let v = -d; v <= d; v++) for (let u = -d; u <= d; u++) { const i = this.i(X + u, Y + v); if (i >= 0 && U[i]) return true; } return false; }
  /* Teeb tee koha juurde lahti: odavaim rada läbi eemaldatavate asjade ja võsa (seinu ei lõhuta) */
  ava(U, x, y) {
    const w = this.w, s = this.i(x, y); if (s < 0) return false; const C = new Float32Array(this.n).fill(1e9), T = new Int32Array(this.n).fill(-1), K = Array.from({ length: 64 }, () => []); C[s] = 0; K[0].push(s); let jaab = 1, e = -1;
    const hind = i => { if (this.sein[i]) return 1e9; if (this.vesi[i]) return 1e9; if (!this.tokk[i]) return 1; const o = this.omanik[i]; if (!o) return this.sees ? 1e9 : 6; return this.kindel && this.kindel[o] ? 1e9 : 8; };
    for (let c = 0; jaab > 0 && c < 4000 && e < 0; c++) { const b = K[c & 63]; while (b.length) { const i = b.pop(); jaab--; if (C[i] !== c) continue; if (U[i]) { e = i; break; } const X = i % w, Y = (i - X) / w; for (const [u, v] of N4) { const j = this.i(X + u, Y + v); if (j < 0) continue; const q = c + hind(j); if (q < 1e8 && q < C[j]) { C[j] = q; T[j] = i; K[q & 63].push(j); jaab++; } } } }
    if (e < 0) return false; const asi = {}; for (const a of this.asjad) if (a._r) asi[a._nr] = a;
    for (let i = e; i >= 0; i = T[i]) { const o = this.omanik[i]; if (o && this.tokk[i] && asi[o]) this.eemalda(asi[o]); if (this.tokk[i] && !this.sein[i] && !this.omanik[i]) this.tokk[i] = 0; this.lahti[i] = 1; }
    return true;
  }
  /* Vaba ruut koha lähedal: r0 … r1 m, ei ole tee peal; eelistab tagapoolset (ekraanil kõrgemat) kohta. U = ulatus */
  leia(x, y, r0, r1, U, o) {
    o = o || {}; let b = null, bs = 1e9; this.kast(x - r1, y - r1, x + r1 + 1, y + r1 + 1, (i, X, Y) => { if (this.tokk[i] || this.omanik[i] || this.sein[i] || this.vesi[i] || (!o.teel && this.tee[i]) || (U && !U[i])) return; const d = H(X + .5 - x, Y + .5 - y); if (d < r0 || d > r1) return; let v = 0; for (const [u, q] of N8) { const j = this.i(X + u, Y + q); if (j < 0 || this.tokk[j]) v++; } if (v > (o.kitsas ? 7 : 4)) return; const s = Math.abs(d - (o.r || r0)) + v * .25 + ((X - x) - (Y - y)) * .12 + this.rnd() * .4; if (s < bs) { bs = s; b = { x: X + .5, y: Y + .5 }; } }); return b;
  }
}
M.Ehitaja = Ehitaja;

/* ---------- Kohalik raam seadeldise jaoks ----------
   Seadeldis kirjutatakse nii, nagu vaataja oleks suunas (+u, −v). m = 1 peegeldab selle ekraanil vasak–parem. */
class Raam {
  constructor(E, x, y, m) { this.E = E; this.x = x; this.y = y; this.m = m ? 1 : 0; this.rnd = E.rnd; }
  k(u, v) { return this.m ? [this.x - v, this.y - u] : [this.x + u, this.y + v]; }
  o(o) { o = Object.assign({}, o || {}); if (this.m) { if (o.s) o.s = o.s === 'x' ? 'y' : 'x'; else o.peegel = o.peegel ? 0 : 1; } return o; }
  oo(p, o) { o = Object.assign({}, o || {}); const d = R.ASJAD[p]; if (d && d.s && !o.s) o.s = 'x'; o = this.o(o); if (d && d.s) delete o.peegel; return o; }
  suund(k) { return k === undefined ? undefined : this.m ? (14 - k) % 8 : k; }
  asi(p, u, v, o) { const [x, y] = this.k(u, v), q = this.oo(p, o); return q.otsi === 0 ? this.E.asi(p, x, y, q) : this.E.proovi(p, x, y, q, q.otsi || 1.2, 8); }
  /* mitu ühesugust: L = [[u, v], …] */
  asju(p, L, o) { return L.map(q => this.asi(p, q[0], q[1], o)); }
  hajuta(p, u, v, r, n, o) { for (let k = 0; k < n; k++) { const a = this.rnd() * R.TAU, d = r * Math.sqrt(this.rnd()), [x, y] = this.k(u + Math.cos(a) * d, v + Math.sin(a) * d); this.E.asi(p, x, y, this.oo(p, o)); } }
  aed(u0, v0, u1, v1, o) { const a = this.k(u0 + .5, v0 + .5), b = this.k(u1 + .5, v1 + .5); return this.E.aed(a[0], a[1], b[0], b[1], o); }
  laik(u, v, ru, rv, pind, o) { const [x, y] = this.k(u, v); this.E.varvi(x, y, this.m ? rv : ru, this.m ? ru : rv, pind, o); }
  lagend(u, v, ru, rv, o) { const [x, y] = this.k(u, v); this.E.lagend(x, y, this.m ? rv : ru, this.m ? ru : rv, o); }
  nelinurk(u0, v0, u1, v1, o) { const a = this.k(u0, v0), b = this.k(u1, v1); this.E.nelinurk(Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[0], b[0]), Math.max(a[1], b[1]), o); }
  valgus(u, v, o) { const [x, y] = this.k(u, v); this.E.valgus(x, y, o); }
  kirst(u, v, o) { const [x, y] = this.k(u, v); return this.E.kirst(x, y, this.oo('kirst', o)); }
  kasutatav(p, u, v, o) { const [x, y] = this.k(u, v); return this.E.kasutatav(p, x, y, this.oo(p, o)); }
  kraam(u, v, L, r) { const [x, y] = this.k(u, v); return this.E.kraam(x, y, L, r); }
  koht(id, u, v, r) { const [x, y] = this.k(u, v); return this.E.koht(id, x, y, r); }
  kamp(u, v, o) { const [x, y] = this.k(u, v); o = Object.assign({}, o || {}); if (o.valve) o.valve = this.k(o.valve[0], o.valve[1]); this.E.kambakoht(x, y, o); }
}
M.Raam = Raam;
Ehitaja.prototype.raam = function (x, y, m) { return new Raam(this, x, y, m === undefined ? (this.rnd() < .5 ? 1 : 0) : m); };

if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(typeof window !== 'undefined' ? window : globalThis);
