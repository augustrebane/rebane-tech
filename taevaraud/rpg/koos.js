'use strict';
/* Taevaraud: kahekesi koos mängimine. Leping: rpg/LEPING.md, jaotis 16.

   PÕHIMÕTE. Kummalgi on oma seade, oma kangelane ja oma simulatsioon samast alast (sama seeme annab samad koletised, sama koletis on mõlemal sama
   numbriga o.vid). Iga koletis kuulub korraga ühele seadmele: sellele, kelle kangelast ta ründab. See seade arvutab ta täpselt nii nagu üksi mängides,
   seega põige ja löök ei hiline kummalgi. Teises seadmes on ta nukk (o.nukk = 1): koht, elu ja liigutus tulevad võrgust.
     Koletis valib sihiks teise mängija       → omanik annab ta üle („anna").
     Mängija lööb nukku                       → kahju arvutab lööja oma varustusega ja saadab omanikule („loo"); elu ja surma otsustab omanik.
     Koletise löök, lask või ala maas          → läheb kujuna ka teise seadmesse ja seal hinnatakse, kas sealne kangelane sai pihta.
     Koletis sureb                            → kogemuse ja saagi arvutab kumbki seade ise, oma kangelasele.
   KÜLASKÄIK. Võõrustaja maailm ja lugu, külalise kangelane. Külalise enda lugu (K.edu) on külaskäigu ajaks kõrvale pandud ja K.toJSON annab salvestamisel
   alati selle päris loo: tase, esemed ja raha jäävad külaskäigust alles, lugu ja asukoht ei muutu. Ühe eluga kangelane külla ei saa.
   ÜHENDUS. window.claude.use('room'): Claude'i lehel on kõigil üks ühine tuba ja paarid eraldab kutse märk (Z.tuppa failis koos-mang.js); oma kontodega lehel annab sama liidese
   lehe enda kood (rpg/koos/) ja tuba on omaette: join(nimi) → { emit, on, presence, peers, onPeers, leave }.
   Sõnumid võivad kaduda ja tulla hilinenult, sellepärast on tähtsad sündmused nummerdatud ja saadetakse uuesti, kuni teine pool on need kinnitanud.
   Kõik, mis võrgust tuleb, on võõras: arvud piiratakse, nimed käivad ainult tekstina, tundmatut ei täideta.

   R.koos.Side(tuba, mina, teine, o)   kahe seadme side: teata(liik, …) kindlalt, margi(liik, …) kaduda võiv, suur(liik, v) tükkidena, samm(kiire)
   R.koos.Seos(S, side, voor, o)       ühe ala ühine seis: simulatsiooni S haagid (S.koos), nukud, omanikud
   R.koos.loo(mang, o)                 kutse, liitumine, alade vahetus, külalise lugu; liides kuulab L.koosMuutus()
   Test: node demo/test/suur/f6-koos.js */
(function (G) {
const R = G.RPG = G.RPG || {}, Z = R.koos = R.koos || {};
Z.V = 1;                                                                 // sõnumite kuju; kui see muutub, ei saa eri versiooniga lehed kokku mängida
Z.LAGI = 3900; Z.KIIRE = 100; Z.RAHU = 330; Z.VAHE = 45; Z.KORDUS = 420;  // pakk baitides (toa piir on 4096), pakkide vahe võitluses ja rahus, väikseim vahe, kordamise aeg (ms)
Z.VIIVE = 130;                                                           // nukke näidatakse nii palju minevikus (ms): kahe pildi vahel liiguvad nad ühtlaselt ka siis, kui pakid tulevad kõikudes
Z.KADU = 2500; Z.LOPP = 120000;                                          // nii kaua vaikust: koletised võtab üle see, kes alles on; külaskäik lõpeb (telefon võib vahepeal teist rakendust näidata)
const H = Math.hypot, PI = Math.PI, TAU = PI * 2, onObj = v => !!v && typeof v === 'object' && !Array.isArray(v), num = (v, d) => (typeof v === 'number' && isFinite(v) ? v : d || 0), piira = (v, a, b) => (v < a ? a : v > b ? b : v);
const r1 = v => Math.round(v * 10) / 10, r2 = v => Math.round(v * 100) / 100, vahe = (a, b) => { let d = (b - a) % TAU; if (d > PI) d -= TAU; if (d < -PI) d += TAU; return d; };
const KELL = () => (typeof performance !== 'undefined' && performance.now ? performance.now() : Date.now());
/* Pikkus baitides (UTF-8), nagu tuba seda loeb */
const maht = Z.maht = v => { const s = JSON.stringify(v); if (s === undefined) return 0; let n = 0; for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); n += c < 128 ? 1 : c < 2048 ? 2 : 3; } return n; };
const tekst = (v, n) => (typeof v === 'string' ? v.replace(/[\u0000-\u001f\u007f<>&"\\]/g, '').slice(0, n) : '');      // nimi teisest seadmest: ainult tavaline tekst
const tunnus = v => (typeof v === 'string' && /^[A-Za-z0-9_]{1,40}$/.test(v) ? v : ''), on = (o, k) => Object.prototype.hasOwnProperty.call(o, k);

/* ==================== SIDE ====================
   mina, teine: osaliste tunnused toas. o.minuS, o.teineS: seansi märgid; sama leht võib lahkuda ja tagasi tulla, siis on tal uus seanss ja vana seansi hilinenud pakk ei loe. */
class Side {
  constructor(tuba, mina, teine, o) {
    Object.assign(this, { tuba, mina, teine, minuS: o.minuS || mina, teineS: o.teineS || teine, saab: o.saab, pilt: o.pilt || null, vigane: o.viga || null, kell: o.kell || KELL, nr: 0, valja: [], margid: [], sees: 0, hilja: new Map(), tykid: null, suuri: 0, ilma: 0, saadetud: -1e9, elus: true, viga: '' });
    this.kuuldud = this.kell(); this.arv = { pakke: 0, baite: 0, suurim: 0, korduseid: 0 }; this._lahti = tuba.on('p', m => this._vastu(m), e => { this.viga = (e && e.code) || 'viga'; });
  }
  lahti() { this.elus = false; try { if (this._lahti) this._lahti(); } catch (e) { /* tuba on juba kinni */ } }
  /* Kindel sõnum: jõuab kohale täpselt üks kord ja õiges järjekorras. Tagastab kirje, mida saab kuni saatmiseni täiendada. */
  teata(...d) { const q = { n: ++this.nr, t: this.kell(), s: -1e9, d, b: maht(d) + 12 }; if (!this.elus) return q; if (this.valja.length > 4000) { this.viga = 'ummistus'; return q; } this.valja.push(q); return q; }
  margi(...d) { if (this.elus && this.margid.length < 160) this.margid.push({ t: this.kell(), d, b: maht(d) + 1 }); }
  suur(liik, v) {
    const j = JSON.stringify(v), T = []; for (let a = 0; a < j.length;) { let b = Math.min(j.length, a + 2800); while (maht(j.slice(a, b)) > 3200) b -= 150; T.push(j.slice(a, b)); a = b; }
    const id = ++this.suuri; T.forEach((t, i) => this.teata('tykk', liik, id, i, T.length, t)); return T.length;
  }
  vaikus() { return this.kell() - this.kuuldud; }
  /* Viimane sõna väljaspool järjekorda: teine pool saab selle ka siis, kui varasem sõnum on kinnitamata */
  hyvasti(miks) { try { const r = this.tuba.emit('p', { k: this.teineS, i: this.minuS, x: miks }); if (r && r.catch) r.catch(() => {}); } catch (e) { /* tuba on kinni */ } }
  samm(kiire) {
    if (!this.elus) return false; const t = this.kell(), v = t - this.saadetud; if (v < Z.VAHE) return false; const uusi = this.valja.some(q => q.s < 0), aeg = v >= (kiire ? Z.KIIRE : Z.RAHU); if (!aeg && !uusi) return false;
    const p = { k: this.teineS, i: this.minuS, a: this.sees, t: Math.round(t) % 1e7 }; let b = 100 + String(this.teineS + this.minuS).length; const ootab = this.valja.filter(q => t - q.s >= Z.KORDUS), s = this.pilt && (aeg || this.ilma) ? this.pilt() : null, sb = s ? maht(s) + 5 : 0;
    if (s && (!ootab.length || b + sb + ootab[0].b <= Z.LAGI || this.ilma >= 3)) { p.s = s; b += sb; this.ilma = 0; } else if (s) this.ilma++;
    const e = []; for (const q of ootab) { if (b + q.b > Z.LAGI) break; if (q.s >= 0) this.arv.korduseid++; e.push([q.n, Math.min(9999, Math.round((t - q.t) / 10))].concat(q.d)); q.s = t; b += q.b + 8; } if (e.length) p.e = e;
    const f = []; let i = 0; for (; i < this.margid.length; i++) { const q = this.margid[i]; if (t - q.t > 600) continue; if (b + q.b > Z.LAGI) break; f.push(q.d); b += q.b; } this.margid.splice(0, i); if (f.length) p.f = f;
    this.saadetud = t; const m = maht(p); this.arv.pakke++; this.arv.baite += m; if (m > this.arv.suurim) this.arv.suurim = m;
    try { const r = this.tuba.emit('p', p); if (r && r.catch) r.catch(x => { const c = (x && x.code) || 'viga'; if (c !== 'upstream_error' && c !== 'rate_limited') this.viga = c; }); } catch (x) { this.viga = 'viga'; } return true;
  }
  _vastu(m) {
    if (!this.elus || !m || m.peer !== this.teine) return; const p = m.data; if (!onObj(p) || p.k !== this.minuS || p.i !== this.teineS) return; this.kuuldud = this.kell(); if (typeof p.x === 'string') { this._anna('lopp', [p.x], 0); return; }
    if (Number.isInteger(p.a)) while (this.valja.length && this.valja[0].n <= p.a && this.valja[0].s >= 0) this.valja.shift();
    if (Array.isArray(p.e)) for (const q of p.e) {
      if (!Array.isArray(q) || !Number.isInteger(q[0]) || typeof q[2] !== 'string' || q[0] <= this.sees) continue; if (q[0] > this.sees + 1) { if (this.hilja.size < 900) this.hilja.set(q[0], q); continue; }
      this._tee(q); for (let z; (z = this.hilja.get(this.sees + 1));) { this.hilja.delete(z[0]); this._tee(z); }
    }
    if (!this.elus) return; if (Array.isArray(p.s)) this._anna('pilt', [p.s, num(p.a), num(p.t)], 0); if (Array.isArray(p.f)) for (const q of p.f) if (Array.isArray(q) && typeof q[0] === 'string') this._anna(q[0], q.slice(1), 0);
  }
  _tee(q) {
    this.sees = q[0]; if (q[2] !== 'tykk') { this._anna(q[2], q.slice(3), num(q[1]) / 100); return; }
    const [liik, id, i, n, t] = q.slice(3); if (typeof t !== 'string' || !(n > 0 && n < 200)) return; if (!this.tykid || this.tykid.id !== id) this.tykid = { id, T: [] }; this.tykid.T[i] = t; if (i !== n - 1) return;
    const j = this.tykid.T.join(''); this.tykid = null; let v; try { v = JSON.parse(j); } catch (e) { return; } this._anna(liik, [v], num(q[1]) / 100);
  }
  _anna(liik, a, vanus) { try { this.saab(liik, a, vanus); } catch (e) { if (this.vigane) this.vigane(liik, e); } }
}
Z.Side = Side;

/* ==================== SEOS: ühe ala ühine seis ==================== */
const ANIM = ['seis', 'liigu', 'jooks', 'lyo', 'lyo2', 'eri', 'eri2', 'loits', 'poige', 'viga', 'surm', 'ark', 'loige', 'valve', 'siht', 'taak', 'raagib', 'too'], STAAT = ['uim', 'aegl', 'jaat', 'polet', 'veri', 'myrk', 'hirm', 'nork', 'kinni'], KUJU = ['ring', 'koonus', 'riba'];
const bitid = st => { let b = 0; for (let i = 0; i < STAAT.length; i++) if (st[STAAT[i]] > 0) b |= 1 << i; return b; }, KRD = 50, kh = v => Math.round(v * KRD), nk = a => ((Math.round(a / TAU * 64) % 64) + 64) % 64;
/* Saatja ajatempel käib ringi (1e7 ms): vahe a − b märgiga */
const AEG = (a, b) => ((a - b + 1.5e7) % 1e7) - 5e6;
const lyhike = v => { let n = v.length; while (n > 5 && !v[n - 1]) n--; v.length = n; return v; };
/* Efektid, mida teine näeb: kõik, mis on maas või õhus. Veri, sädemed ja kaamera värin jäävad enda omaks. */
const FXID = new Set(['kaar', 'laine', 'leek', 'jaa', 'valk', 'kiir', 'sammas', 'ring', 'koonus', 'riba', 'stopp', 'juured', 'kilp', 'jalg', 'udu', 'plekk', 'suits', 'hing']), HOIATUS = new Set(['ring', 'koonus', 'riba', 'stopp']);
const FXV = ['r', 'r0', 'suund', 'nurk', 'l', 'w', 't', 'z', 'x2', 'y2', 'z2', 'n', 'v', 'h'];
const kerge = f => { const q = {}; for (const k in f) { const v = f[k]; if (typeof v === 'number') { if (isFinite(v)) q[k] = r2(v); } else if (typeof v === 'string') q[k] = v; else if (Array.isArray(v) && v.length < 5 && v.every(z => typeof z === 'number')) q[k] = v.map(r2); } return q; };
const kahjuks = v => { const q = {}; if (onObj(v)) for (const l of R.reeglid.LIIGID) if (v[l] > 0 && isFinite(v[l])) q[l] = r1(Math.min(v[l], 1e6)); return q; };
const staatusteks = L => (Array.isArray(L) ? L.slice(0, 4).filter(s => Array.isArray(s) && STAAT.includes(s[0]) && s[1] > 0).map(s => [s[0], r2(piira(num(s[1]), 0, 12)), r2(num(s[2], 0))]) : []);
const infoks = i => { const q = {}; if (!onObj(i)) return q; if (i.touge) q.touge = r1(piira(num(i.touge), -30, 30)); for (const k of ['kaugelt', 'torjumatu', 'keskelt', 'labiSeina', 'dot', 'ala']) if (i[k]) q[k] = 1; const s = staatusteks(i.staatus); if (s.length) q.staatus = s; return q; };
const kujuks = h => (Array.isArray(h) && KUJU[h[0]] ? { kuju: KUJU[h[0]], x: num(h[1]), y: num(h[2]), suund: num(h[3]), r: piira(num(h[4]), 0, 40), r0: num(h[5]), nurk: num(h[6]), l: piira(num(h[7]), 0, 60), w: piira(num(h[8]), 0, 12) } : null);
const varviks = v => (Array.isArray(v) && v.length === 3 && v.every(q => typeof q === 'number' && isFinite(q)) ? v.map(q => piira(q, 0, 4)) : null), valguseks = v => (onObj(v) && varviks(v.v) ? { r: piira(num(v.r), 0, 14), v: varviks(v.v), h: piira(num(v.h, 1), 0, 6) } : null);
const algus = p => String(p || '').replace(/\d+$/, '').replace(/_[xy]$/, ''), SAAGIGA = { tynn: 1, kast: 1, kotid: 1, korv: 1, urnid: 1, kirst: 1, kirst_suur: 1, puusark: 1 };      // neid avab kumbki enda jaoks; uksed on ühised

/* Kangelase välimus teise seadmesse ja tagasi */
Z.valimus = S => { const me = S.me, r = me.ryy; return { kunst: me.muundus ? me.muundus.kunst : me.kunst, kihid: me.muundus ? [] : me.kihid || [], ryy: r && !me.muundus ? { v: r.v, osad: r.osad } : null, tase: S.K.tase, valgus: me.valgus ? { r: r1(me.valgus.r), v: me.valgus.v, h: me.valgus.h } : null }; };
const valimuseks = q => {
  q = onObj(q) ? q : {}; let ryy = null; if (onObj(q.ryy) && onObj(q.ryy.osad)) { ryy = { v: 'sober|' + tekst(q.ryy.v, 160), osad: {} }; for (let i = 0; i < 16; i++) { const o = q.ryy.osad[i]; if (onObj(o) && varviks(o.v)) ryy.osad[i] = { v: varviks(o.v), t: piira(num(o.t), 0, 2), a: piira(num(o.a), 0, 2), l: piira(num(o.l), 0, 2), ls: piira(num(o.ls), 0, 3), k: varviks(o.k) }; } }
  const kunst = tunnus(q.kunst); return { kunst: /^(k_|a_|[a-z]+$)/.test(kunst) ? kunst : 'k_kytt_1', kihid: (Array.isArray(q.kihid) ? q.kihid : []).map(tunnus).filter(k => /^[rp]_/.test(k)).slice(0, 3), ryy, tase: piira(Math.round(num(q.tase, 1)), 1, 99), valgus: valguseks(q.valgus) };
};
Z.valimuseks = valimuseks;

class Seos {
  /* voor: kas see seade on võõrustaja (algul kuuluvad kõik koletised talle). o: { nimi, klass, valimus } sõbra kohta, x, y tema algne koht, tegu(liik, …) juhtkoodile */
  constructor(S, side, voor, o) {
    Object.assign(this, { S, side, voor, o, mark: voor ? 'v' : 'k', loendur: 0, vid: new Map(), uued: [], vait: 0, viim: null, eemal: false, valmis: !!voor, nihe: null, kaasT: new Map(), aladT: new Map(), asjadT: new Map(), valT: 0, valS: '', loobunud: 0 });
    if (!voor) S.olendid = S.olendid.filter(q => q.kes !== 'kuri' || typeof q.vid === 'number');      // peale ala enda koletiste tulevad kõik teised võõrustajalt
    for (const q of S.olendid) if (q.kes === 'kuri') { if (typeof q.vid !== 'number') q.vid = this.mark + ++this.loendur; if (q.boss || q.arkvel) q._vv = {}; q.ep = 1; q.nukk = voor ? 0 : 1; if (q.nukk) this._nukuks(q); this.vid.set(q.vid, q); }
    for (const q of S.olendid) q._kn = null; for (const b of S.obj) b._vn = null; if (!voor) S.hilised.length = 0;      // eliidi kaksiku ja muu sellise teeb võõrustaja seade
    this._sober(o); S.koos = this;
  }
  _sober(o) {
    const S = this.S, v = o.valimus, p = S.ruum.lahivaba(num(o.x, S.me.x), num(o.y, S.me.y), 30, 12) || S.me, s = S._olend({ kes: 'sober', t: on(R.KLASSID, o.klass) ? o.klass : 'kytt', kunst: v.kunst, kihid: v.kihid, x: p.x, y: p.y, r: .33, tase: v.tase, kaal: 1.6, nimi: tekst(o.nimi, 20) });
    s.nukk = 1; s.eluMax = s.elu = 1000; s.ryy = v.ryy; s.valgus = v.valgus; s.arkvel = 1; s.kiirus = 4; S.sober = s; return s;
  }
  /* Külaskäik lõppes, sõber kadus või ala vahetub: kõik koletised jäävad siia */
  lahti() {
    const S = this.S; this.vota(); S.olendid = S.olendid.filter(o => o.kes !== 'sobrake' && o !== S.sober); for (const o of S.olendid) o.nukk = 0; for (const b of this.asjadT.values()) { const i = S.obj.indexOf(b); if (i >= 0) S.obj.splice(i, 1); } S._purus = S.obj.filter(q => q.elu > 0);
    for (const a of S.alad) if (a.vork) a.otsas = 1; S.lasud = S.lasud.filter(l => !l.pilt); for (const q of S.kurjad) if (q.siht === S.sober) q.siht = null; S.koos = S.sober = null; if (S._valmis) S._nimekirjad();
  }

  /* ---------- Omanikud ---------- */
  _nukuks(o) { const S = this.S; if (o.tegu || o.syst) S._katkesta(o, 1); o.siht = null; o.lx = o.ly = 0; o.nv = null; o.loogid = []; o.ai = {}; }
  _omaks(o) { o.nukk = 0; o.nv = null; o.loogid = null; o.siht = null; o.sihtT = 0; o.tegu = null; o.wt = 0; o.ai = o.boss ? { paus: 1 } : {}; o.cd = {}; o.eiSihi = 0; if (o.anim.n !== 'seis') this.S._anim(o, 'seis'); if (!o.boss && o.def.loo) o.def.loo(this.S, o); if (o.peidus) { o.peidus = 0; this.S.ruum.vabasta(o); } o.ootab = Math.max(o.ootab || 0, .12); }
  /* Koletis o valis sihiks sõbra: tema seade arvutab edasi. Boss läheb üle ainult siis, kui siinne kangelane on langenud. */
  anna(o) {
    const S = this.S; if (!S.teine() || this.eemal || !this.valmis || o.nukk || o.koopia || (o.boss && !S.me.surnud)) return false; if (o.tegu || o.syst) return false;
    this._annaYle(o); return true;
  }
  _annaYle(o) {
    if (this.uued.includes(o)) this._teataUus(o); const st = []; for (const id in o.st) if (o.st[id] > 0 && STAAT.includes(id)) { const q = o.stt[id] || {}; st.push([STAAT.indexOf(id), r2(o.st[id]), Math.round(num(q.v) * 1000) / 1000, num(q.n, 1), q.kes === this.S.sober ? 1 : 0]); }
    const f = {}; for (const k of ['tousnud', 'tostetud', 'hyytud', 'jark']) if (o[k]) f[k] = o[k]; o.ep++; this.side.teata('anna', o.vid, o.ep, r1(o.elu), kh(o.x), kh(o.y), nk(o.suund), st, r1(o.vap), r1(o.vapMax), f); this._nukuks(o); o.nukk = 1;
  }
  /* Sõber on eemal (leht peidus või side kadunud): tema koletised võtab siinne seade. Suurem järk (ep) jääb peale, kui ta tagasi tuleb. */
  vota() { for (const o of this.vid.values()) if (o.nukk && !o.surnud) { o.ep += 2; this._omaks(o); } }
  /* See seade läheb eemale: kõik annab ära */
  ara() { for (const o of this.vid.values()) if (!o.nukk && !o.surnud) this._annaYle(o); this.side.teata('ara'); }

  /* ---------- Haagid, mida simulatsioon kutsub ---------- */
  lahedal(x, y, r) { const s = this.S.sober; return !!s && H(x - s.x, y - s.y) < r; }
  uus(o) { if (this.vait || o.kes !== 'kuri' || o.vid !== undefined) return; o.vid = this.mark + ++this.loendur; o.ep = 1; o.nukk = 0; this.vid.set(o.vid, o); this.uued.push(o); }
  arata(o) { if (this.S.aeg < num(o._arT)) return; o._arT = this.S.aeg + .5; this.side.teata('arka', o.vid); }
  /* Minu löök nuku pihta. Sama hetke lisamõjud (tasakaal, tõuge, staatused) lähevad sama sõnumiga. */
  _look(o) { const v = this.viim; if (v && v.o === o && v.aeg === this.S.aeg && v.q.s < 0) return v.q; const q = this.side.teata('loo', o.vid, 0, 0, 0, 0, 0, 0, [], 0); q.b += 40; this.viim = { o, q, aeg: this.S.aeg }; return q; }
  loin(o, n, liik, krit, info) { info = info || {}; this.viim = null; const q = this._look(o); q.d[2] = r1(n); q.d[3] = Math.max(0, R.reeglid.LIIGID.indexOf(liik)); q.d[4] = (krit ? 1 : 0) | (info.dot ? 2 : 0) | (info.kaugelt ? 4 : 0) | (info.ala ? 8 : 0); (o.loogid || (o.loogid = [])).push([q.n, n]); if (o.loogid.length > 60) o.loogid.shift(); }
  vap(o, v) { const q = this._look(o); q.d[5] = r1(q.d[5] + v); }
  touge(o, dx, dy, j) { const d = H(dx, dy); if (!(d > 1e-6)) return; dx *= j / d; dy *= j / d; if (o === this.S.sober) { this.side.teata('stouge', r1(dx), r1(dy)); return; } const q = this._look(o); q.d[6] = r1(q.d[6] + dx); q.d[7] = r1(q.d[7] + dy); }
  staatus(o, id, kestus, tugevus, kes) {
    const i = STAAT.indexOf(id), v = tugevus === undefined || tugevus === null ? 0 : Math.round(tugevus * 1000) / 1000; if (i < 0) return false; if (o === this.S.sober) { if (kes && kes.vid !== undefined) this.side.teata('sst', kes.vid, i, r2(kestus), v); return true; }
    const q = this._look(o); if (q.d[8].length < 8) q.d[8].push([i, r2(kestus), v]); if (!(o.st[id] > 0)) { o.st[id] = Math.min(.6, kestus); o.stt[id] = { v: v || 1, n: 1 }; } return true;
  }
  /* Koletis tabas sõpra otse (sööst, kiir): seal arvutatakse kaitse ja põige */
  sobrale(kes, kahju, info) { if (!kes || kes.vid === undefined || kes.nukk) return 0; const k = kahjuks(kahju); let n = 0; for (const l in k) n += k[l]; if (n > 0) this.side.teata('sai', kes.vid, k, infoks(info)); return n; }
  /* Koletise löök kujuga: teine seade hindab ise, kas tema kangelane on sees */
  look(kes, h, kahju, info) {
    if (this.vait || !kes || kes.kes !== 'kuri' || kes.nukk || kes.vid === undefined || !kahju) return; const s = this.S.sober; if (!s || s.surnud || !this.lahedal(h.x, h.y, (h.kuju === 'riba' ? h.l : h.r) + 5)) return;
    this.side.teata('look', kes.vid, [KUJU.indexOf(h.kuju), r2(h.x), r2(h.y), r2(num(h.suund)), r2(num(h.r)), r2(num(h.r0)), r2(num(h.nurk)), r2(num(h.l)), r2(num(h.w))], kahjuks(typeof kahju === 'function' ? kahju(s) : kahju), infoks(info));
  }
  lask(l, v) {
    if (this.vait || !this.S.sober || !this.lahedal(l.x, l.y, 30)) return; const kes = l.kes; if (l.kuri && (kes.nukk || kes.vid === undefined)) return;
    const q = { k: l.k, x: r2(l.x), y: r2(l.y), z: r2(l.z), s: r2(l.suund), v: r1(l.kiirus), e: r2(l.elu), r: r2(l.r) }; if (l.labi) q.l = Math.min(9, l.labi); if (l.lab) q.b = 1; if (typeof v.jalg === 'string') q.j = v.jalg; if (l.rida) q.d = l.rida; if (l.eiTaba) q.t = 1;
    if (l.kuri) this.side.teata('lask', kes.vid, q, kahjuks(typeof l.kahju === 'function' ? l.kahju(l, this.S.sober) : l.kahju), infoks(Object.assign({ kaugelt: 1 }, l.info))); else this.side.margi('nool', q);
  }
  ala(a, v) {
    if (this.vait || !this.S.sober || !this.lahedal(a.x, a.y, 34) || (a.kuri && (a.kes.nukk || a.kes.vid === undefined))) return; const j = a.jalgib, q = { n: a.id, k: a.k, x: r2(a.x), y: r2(a.y), r: r2(a.r), t: r2(a.kestus), m: r2(a.samm), a: r2(-a.a) }; if (a.suund !== undefined) q.s = r2(a.suund); if (j) { if (j === this.S.me) q.j = 'm'; else if (j.vid !== undefined) q.j = j.vid; }
    if (a.kuri) this.side.teata('ala', a.kes.vid, q, kahjuks(typeof a.kahju === 'function' ? a.kahju(a, this.S.sober) : a.kahju), staatusteks(a.staatus)); else this.side.teata('alap', q); a._saadetud = 1;
  }
  alaOtsas(a) { if (!a.vork && a._saadetud) this.side.teata('alaots', a.id); }
  _idks(id) { const S = this.S; if (id === S.me.id) return 'm'; for (const o of S.kurjad) if (o.id === id) return o.vid; return null; }
  syndmus(e) {
    if (this.vait || !this.S.sober) return; const S = this.S, k = e.k;
    if (k === 'fx') { const f = e.fx; if (!f || !FXID.has(f.k) || (typeof f.x === 'number' && !this.lahedal(f.x, f.y, 26))) return; const q = kerge(f); if (f.k === 'kilp' || f.k === 'jalg') { const id = this._idks(f.id); if (id === null) return; q.id = id; } else if (f.id !== undefined) q.id = 'h' + f.id; if (HOIATUS.has(f.k)) this.side.teata('fx', q); else this.side.margi('fx', q); return; }
    if (k === 'boss') { if (e.lopp) return; const b = S.kurjad.find(o => o.boss && o.t === e.id && !o.nukk); if (b) this.side.teata('boss', b.vid, num(e.jark, 1)); return; }
    if ((k === 'lyok' || k === 'loits') && this.lahedal(e.x, e.y, 22)) { this.side.margi('syn', k, k === 'lyok' ? e.relv : e.osk, r1(e.x), r1(e.y), r2(num(e.suund))); return; }
    if (k === 'objekt' && (e.tegu === 'ava' || e.tegu === 'purunes')) { const q = S.obj.find(b => b.id === e.id); if (!q) return; if (q._vn) { this.side.teata('asiots', q._vn, 1); return; } if (!SAAGIGA[algus(q.p)]) this.side.teata('uks', q.id, 0); else if (q.andmed && Array.isArray(q.andmed.valja) && q.andmed.valja.length) this.side.teata('uks', q.id, 1); }
  }
  surm(o, kes, inf) { if (this.vait || o.kes !== 'kuri' || o.nukk || o.vid === undefined) return; if (this.uued.includes(o)) { this._teataUus(o); } this.side.teata('surm', o.vid, o.ep, kes && kes === this.S.sober ? 1 : 0, inf && inf.krit ? 1 : 0, inf ? Math.max(0, R.reeglid.LIIGID.indexOf(inf.liik)) : 0); }
  tous(o, osa) { if (this.vait || o.vid === undefined) return; o.nukk = 0; o.nv = null; o.loogid = null; o.ep++; this.side.teata('tous', o.vid, o.ep, r2(osa), this._kirjeldus(o)); }
  koju(o) { if (this.vait || o.nukk || o.vid === undefined) return; this.side.teata('koju', o.vid); }
  kadus(o) { if (this.vait || o.nukk || o.kes !== 'kuri' || o.vid === undefined) return; const i = this.uued.indexOf(o); if (i >= 0) this.uued.splice(i, 1); else this.side.teata('kadus', o.vid); }
  asi(b) { if (this.vait) return; b._vn = this.mark + ++this.loendur; this.side.teata('asi', b._vn, { p: b.p, x: r2(b.x), y: r2(b.y), r: r2(num(b.r, .5)), e: r1(num(b.elu)), s: b.silt || '', o: b.oluline ? 1 : 0, l: b.olek || '' }); }
  asiOtsas(b) { if (!this.vait && b._vn) this.side.teata('asiots', b._vn, 0); }
  hyya(nimi) { this.side.teata('hyya', nimi.slice(0, 24)); }

  /* ---------- Pilt: mida teine seade iga paki juurde vajab ---------- */
  _liigutus(o) {
    const a = o.anim; if (a.n !== o._an || a.t < o._at - 1e-6) { o._as = (num(o._as) + 1) % 100; o._an = a.n; } o._at = a.t; const i = ANIM.indexOf(a.n), n = i < 0 ? a.n : i;
    return a.kestus > 0 || n > 2 || typeof n === 'string' ? [n, o._as, Math.min(999, Math.round(a.t * 100)), Math.min(999, Math.round(num(a.eel) * 100)), Math.min(999, Math.round(num(a.kestus) * 100))] : [n, 0, 0, 0, 0];
  }
  _kirjeldus(o) { const q = { t: o.t, x: kh(o.x), y: kh(o.y), e: o.eliit, m: r2(o.m), r: r2(o.r), E: r1(o.eluMax), u: Math.ceil(o.elu / o.eluMax * 1000), T: o.tase, n: o.nimi || '', f: (o.kutsutud ? 1 : 0) | (o.koopia ? 2 : 0) | (o.arkvel ? 4 : 0) | (o.kaob ? 8 : 0) }; if (o.lisa.length) q.l = o.lisa.map(l => l.id).filter(Boolean); if (o.varv) q.v = o.varv.map(r2); if (o.kuma) q.k = o.kuma.map(r2); if (o.labip !== 1) q.b = r2(o.labip); if (o.grupp !== null) q.g = o.grupp; return q; }
  _teataUus(o) { const i = this.uued.indexOf(o); if (i >= 0) this.uued.splice(i, 1); this.side.teata('uus', o.vid, o.ep, this._kirjeldus(o)); }
  pilt() {
    const S = this.S, me = S.me, s = S.sober, nr = num(this.o.nr); if (!s) return null; for (const o of this.uued.slice()) this._teataUus(o); this._muutused();
    const mina = [kh(me.x), kh(me.y), nk(me.suund), me.surnud ? 0 : Math.max(1, Math.round(me.elu / me.eluMax * 1000))].concat(this._liigutus(me), [bitid(me.st), (me.puutumatu > 0 ? 1 : 0) | (me.varjus > 0 ? 2 : 0) | (me.kindel > 0 ? 4 : 0) | (this.eemal ? 8 : 0), Math.round(me.z * 20)]);
    const L = []; for (const o of S.kurjad) { if (o.nukk || o.surnud) continue; const liikus = o._sx === undefined || Math.abs(o.x - o._sx) + Math.abs(o.y - o._sy) > .15; if (!o.arkvel && !(liikus && o._sx !== undefined)) { if (o._sx === undefined) { o._sx = o.x; o._sy = o.y; } continue; } L.push(o); }
    if (L.length > 34) L.sort((a, b) => H(a.x - s.x, a.y - s.y) - H(b.x - s.x, b.y - s.y)).length = 34;
    const K = L.map(o => { o._sx = o.x; o._sy = o.y; return lyhike([o.vid, o.ep, kh(o.x), kh(o.y), nk(o.suund), Math.max(1, Math.ceil(o.elu / o.eluMax * 1000))].concat(this._liigutus(o), [bitid(o.st), (o.peidus ? 1 : 0) | (o.murtud > 0 ? 2 : 0) | (o.puutumatu > 0 ? 4 : 0) | (o.eiSihi ? 8 : 0) | (o.arkvel ? 0 : 16), Math.round(o.z * 20), 20 - Math.round(o.labip * 20)])); });
    const kaas = []; for (const o of S.sobrad) if (o !== me && !o.surnud && kaas.length < 8) { if (!o._kn) { o._kn = this.mark + ++this.loendur; this.side.teata('kaas', o._kn, { t: o.t, k: o.kunst, m: r2(o.m), v: o.varv ? o.varv.map(r2) : null, u: o.kuma ? o.kuma.map(r2) : null, b: r2(o.labip) }); } kaas.push(lyhike([o._kn, kh(o.x), kh(o.y), nk(o.suund), Math.max(1, Math.round(o.elu / o.eluMax * 1000))].concat(this._liigutus(o), [Math.round(o.z * 20)]))); }
    return [nr, lyhike(mina), K, kaas];
  }
  /* Välimuse muutused: oma kangelane (varustus, muundumine) ja bossi kujud */
  _muutused() {
    const S = this.S; for (const o of S.kurjad) { if (o.nukk) continue; const v = o._vv; if (v && v.k === o.kunst && v.u === o.kuma && v.v === o.varv && v.m === o.m && v.h === o.kihid && v.e === o.eluMax) continue; o._vv = { k: o.kunst, u: o.kuma, v: o.varv, m: o.m, h: o.kihid, e: o.eluMax }; if (v) this.side.teata('valim', o.vid, { k: o.kunst, u: o.kuma, v: o.varv, m: r2(o.m), h: o.kihid || [], e: r1(o.eluMax) }); }
    if (S.aeg < this.valT) return; this.valT = S.aeg + .5; const q = Z.valimus(S), s = JSON.stringify([q.kunst, q.kihid, q.ryy && q.ryy.v, q.tase]); if (s !== this.valS) { if (this.valS) this.side.teata('mina', q); this.valS = s; }
  }
  /* Kas käib midagi, mille pärast peab pilt sageli minema */
  kiire() { const S = this.S, me = S.me; if (me.tegu || me.syst || H(me.kx, me.ky) > .3) return true; for (const o of S.kurjad) if (o.arkvel && !o.nukk && !o.surnud) return true; return S.lasud.length > 0; }

  /* ---------- Alguse seis: külaline tuli alles siis, kui siin oli juba mängitud ---------- */
  algseis() {
    const S = this.S, elus = new Set(S.kurjad.map(o => o.vid)), surnud = [], el = [], seis = []; for (let i = 0; i < (S.kaart.olendid || []).length; i++) if (!elus.has(i)) surnud.push(i);
    for (const o of S.kurjad) { if (typeof o.vid !== 'number') continue; if (o.eliit && !o.boss) el.push([o.vid, r1(o.eluMax), o.lisa.map(l => l.id).filter(Boolean), o.nimi || '']); if (o.arkvel || o.elu < o.eluMax || H(o.x - o.kodu.x, o.y - o.kodu.y) > .5) seis.push([o.vid, kh(o.x), kh(o.y), nk(o.suund), Math.ceil(o.elu / o.eluMax * 1000), o.arkvel ? 1 : 0, num(o.jark)]); }
    this.uued.length = 0; return { nr: num(this.o.nr), koht: [kh(S.me.x), kh(S.me.y)], surnud, el, seis, uued: S.kurjad.filter(o => typeof o.vid === 'string').map(o => [o.vid, o.ep, this._kirjeldus(o)]), uksed: S.obj.filter(b => (b.olek === 'lahti' || b.olek === 'katki') && b.tegu === 'ava' && !SAAGIGA[algus(b.p)]).map(b => b.id), boss: S.boss && !S.boss.surnud ? S.boss.vid : null };
  }
  votaAlgseis(q) {
    const S = this.S; this.vait++; try {
      for (const v of Array.isArray(q.surnud) ? q.surnud : []) { const o = this.vid.get(v); if (o) { o.elu = 0; o.surnud = 40; o.kaob = 1; } } S._korista();
      for (const e of Array.isArray(q.el) ? q.el : []) { const o = Array.isArray(e) && this.vid.get(e[0]); if (!o) continue; if (e[1] > 0) o.eluMax = o.elu = num(e[1], o.eluMax); o.lisa = (Array.isArray(e[2]) ? e[2] : []).filter(id => typeof id === 'string' && on(R.eliidid, id)).map(id => R.eliidid[id]); o.nimi = tekst(e[3], 60) || o.nimi; }
      for (const e of Array.isArray(q.uued) ? q.uued.slice(0, 80) : []) if (Array.isArray(e)) this._looUus(e[0], num(e[1], 1), e[2]);
      for (const e of Array.isArray(q.seis) ? q.seis : []) { const o = Array.isArray(e) && this.vid.get(e[0]); if (!o || o.surnud) continue; this._pane(o, num(e[1]) / KRD, num(e[2]) / KRD); o.suund = num(e[3]) / 64 * TAU; o.elu = Math.max(1, num(e[4], 1000) / 1000 * o.eluMax); o.arkvel = e[5] ? 1 : 0; if (e[6]) o.jark = piira(num(e[6]), 0, 3); }
      for (const id of Array.isArray(q.uksed) ? q.uksed : []) this._uks(id); const b = q.boss !== null && this.vid.get(q.boss); if (b && b.boss) { S.boss = b; b.arkvel = 1; }
      S._nimekirjad(); if (Array.isArray(q.koht)) { const x = num(q.koht[0]) / KRD, y = num(q.koht[1]) / KRD; this._pane(S.sober, x, y); if (H(S.me.x - x, S.me.y - y) > 9) S.kohal(x, y); } this.valmis = true;
    } finally { this.vait--; }
  }
  _pane(o, x, y) { const R1 = this.S.ruum; o.x = piira(x, .2, R1.w - .2); o.y = piira(y, .2, R1.h - .2); o.nv = null; }
  _uks(id) { const S = this.S, q = S.obj.find(b => b.id === id); if (!q || q.olek === 'lahti' || q.olek === 'katki') return; q.olek = 'lahti'; if (q.elu > 0) { q.elu = 0; S._purus = S.obj.filter(z => z.elu > 0); } S.avaRuudud(q); }
  _looUus(vid, ep, d, oma) {
    const S = this.S; if (typeof vid !== 'string' || (vid[0] === this.mark && !oma) || !/^[vk]\d{1,6}$/.test(vid) || !onObj(d) || !on(R.koletised, d.t) || this.vid.size > 500) return null; let o = this.vid.get(vid); if (o && S.olendid.includes(o) && !o.surnud) return o;
    this.vait++; try { o = S.loo(d.t, num(d.x) / KRD, num(d.y) / KRD, { tase: piira(num(d.T, 1), 1, 99), nimi: tekst(d.n, 60) }); } finally { this.vait--; } if (!o) return null; const f = num(d.f);
    Object.assign(o, { vid, ep, nukk: 1, loogid: [], eliit: o.boss ? 3 : piira(Math.round(num(d.e)), 0, 3), m: piira(num(d.m, 1), .3, 4), r: piira(num(d.r, .35), .1, 2), eluMax: piira(num(d.E, 1), 1, 1e8), kutsutud: f & 1 ? 1 : 0, koopia: f & 2 ? 1 : 0, arkvel: f & 4 ? 1 : 0, varv: varviks(d.v) || o.varv, kuma: varviks(d.k) || o.kuma, labip: d.b === undefined ? 1 : piira(num(d.b, 1), .1, 1), grupp: typeof d.g === 'number' ? d.g : null }); o.elu = Math.max(1, o.eluMax * num(d.u, 1000) / 1000);
    o.lisa = (Array.isArray(d.l) ? d.l : []).filter(id => typeof id === 'string' && on(R.eliidid, id)).slice(0, 5).map(id => R.eliidid[id]); this._nukuks(o); this._pane(o, num(d.x) / KRD, num(d.y) / KRD); this.vid.set(vid, o); return o;
  }

  /* ---------- Sõnumid teisest seadmest ---------- */
  saab(liik, a, vanus) { const f = on(VASTU, liik) ? VASTU[liik] : null; if (f) f.call(this, ...a, vanus); return !!f; }
  leia(vid) { const o = this.vid.get(vid); return o && this.S.olendid.includes(o) ? o : null; }
  /* Võrgust tulnud koht jääb ritta; näitame seda VIIVE võrra hiljem saatja kella järgi (nihe = väikseim teel oldud aeg) */
  _siht(o, x, y, s, t) {
    x /= KRD; y /= KRD; const q = o.nv || (o.nv = { L: [], ex: 0, ey: 0, uus: 1, hype: 0 }), L = q.L, v = L[L.length - 1]; if (v && (t === v.t || AEG(t, v.t) < 0)) return; if (v && H(x - v.x, y - v.y) > 5) { L.length = 0; q.hype = 1; } L.push({ t, x, y, s }); if (L.length > 7) L.shift();
  }
  _nyyd() { return (this.side.kell() - num(this.nihe) - Z.VIIVE + 1e9) % 1e7; }
  _liiguta(o, dt) {
    const S = this.S, q = o.nv, L = q.L, T = this._nyyd(); let i = L.length - 1; while (i > 0 && AEG(L[i].t, T) > 0) i--; const a = L[i], b = L[i + 1], u = AEG(T, a.t); let x = a.x, y = a.y, s = a.s;
    if (b && u > 0) { const k = Math.min(1, u / Math.max(1, AEG(b.t, a.t))); x += (b.x - a.x) * k; y += (b.y - a.y) * k; s += vahe(a.s, b.s) * k; } else if (!b && u > 0 && i > 0) { const c = L[i - 1], d = AEG(a.t, c.t); if (d > 20 && d < 450) { const k = Math.min(u, 220) / d; x += (a.x - c.x) * k; y += (a.y - c.y) * k; } }      // järgmine pilt hilineb: jätkab hetke samas suunas
    if (q.uus || q.hype) { const lahedal = !q.hype && H(o.x - x, o.y - y) < 4; q.ex = lahedal ? o.x - x : 0; q.ey = lahedal ? o.y - y : 0; q.uus = q.hype = 0; } const k = Math.exp(-dt * 9); q.ex *= k; q.ey *= k;
    o.x = piira(x + q.ex, .1, S.ruum.w - .1); o.y = piira(y + q.ey, .1, S.ruum.h - .1); o.suund = S._poora(o.suund, s, dt * 15);
  }
  _nukuAnim(o, n, seq, t, eel, kestus) {
    const a = o.anim; n = typeof n === 'number' ? ANIM[n] : tunnus(n); if (!n) return; kestus = num(kestus) / 100; seq = num(seq); if (kestus > 0) { if (a.n === n && o._ns === seq) return; o._ns = seq; this.S._anim(o, n, num(eel) / 100, kestus); a.t = Math.min(num(t) / 100, kestus); }
    else if (a.n !== n || a.kestus) { o._ns = seq; this.S._anim(o, n); a.kestus = a.eel = 0; if (n !== 'seis' && n !== 'liigu' && n !== 'jooks') a.t = num(t) / 100; }
  }
  _bitid(o, b) { b = num(b); for (let i = 0; i < STAAT.length; i++) if (b & (1 << i)) { const id = STAAT[i]; o.st[id] = Math.max(o.st[id] || 0, .5); if (!o.stt[id]) o.stt[id] = { v: 1, n: 1 }; } }
  _vastuPilt(s, ack, t) {
    const S = this.S, sob = S.sober; if (!sob || s[0] !== num(this.o.nr)) return; const [, m, K, kaas] = s, teel = AEG(this.side.kell() % 1e7, t); this.nihe = this.nihe === null || teel < this.nihe ? teel : this.nihe + Math.min(3, (teel - this.nihe) * .03);
    if (Array.isArray(m) && m.length >= 5) {
      const elu = num(m[3]), lip = num(m[10]); this._siht(sob, num(m[0]), num(m[1]), num(m[2]) / 64 * TAU, t); if (elu <= 0 && !sob.surnud) { sob.elu = 0; sob.surnud = 1e-4; S._anim(sob, 'surm', 0, 1); if (this.o.tegu) this.o.tegu('langes'); } else if (elu > 0) { if (sob.surnud) { sob.surnud = 0; sob.nv = null; this._pane(sob, num(m[0]) / KRD, num(m[1]) / KRD); S._anim(sob, 'seis'); if (this.o.tegu) this.o.tegu('tousis'); } sob.elu = elu; this._nukuAnim(sob, m[4], m[5], m[6], m[7], m[8]); }
      this._bitid(sob, m[9]); sob.puutumatu = lip & 1 ? .3 : 0; sob.varjus = lip & 2 ? .4 : 0; sob.kindel = lip & 4 ? .3 : 0; sob.eemal = lip & 8 ? 1 : 0; sob.z = piira(num(m[11]) / 20, 0, 4); sob.labip = sob.eemal ? .4 : lip & 2 ? .5 : 1;
    }
    if (Array.isArray(K)) for (const q of K.slice(0, 60)) {
      if (!Array.isArray(q) || q.length < 5) continue; const o = this.leia(q[0]); if (!o || o.surnud) continue; const ep = num(q[1]);
      if (!o.nukk) { if (ep > o.ep || (ep === o.ep && !this.voor)) { this._nukuks(o); o.nukk = 1; this.loobunud++; } else continue; } if (ep < o.ep) continue; o.ep = ep; const ark = num(q[12]) & 16 ? 0 : 1; if (ark && !o.arkvel) S._voogUus = 1; o.arkvel = ark;
      this._siht(o, num(q[2]), num(q[3]), num(q[4]) / 64 * TAU, t); let v = 0; o.loogid = (o.loogid || []).filter(z => z[0] > ack); for (const z of o.loogid) v += z[1]; o.elu = Math.max(.5, piira(num(q[5], 1000) / 1000, 0, 1) * o.eluMax - v);
      this._nukuAnim(o, q[6] === undefined ? 0 : q[6], q[7], q[8], q[9], q[10]); this._bitid(o, q[11]); const lip = num(q[12]); o.peidus = lip & 1 ? 1 : 0; o.murtud = lip & 2 ? .5 : 0; o.puutumatu = lip & 4 ? .3 : 0; o.eiSihi = lip & 8 ? 1 : 0; o.z = piira(num(q[13]) / 20, 0, 9); o.labip = piira(1 - num(q[14]) / 20, .05, 1);
    }
    const alles = new Set(); if (Array.isArray(kaas)) for (const q of kaas.slice(0, 8)) { if (!Array.isArray(q)) continue; const z = this.kaasT.get(q[0]); if (!z) continue; alles.add(q[0]); this._siht(z.o, num(q[1]), num(q[2]), num(q[3]) / 64 * TAU, t); z.o.elu = num(q[4], 1000); this._nukuAnim(z.o, q[5] === undefined ? 0 : q[5], q[6], q[7], q[8], q[9]); z.o.z = piira(num(q[10]) / 20, 0, 6); z.n = S.aeg; }
    for (const [id, z] of this.kaasT) if (!alles.has(id) && S.aeg - z.n > .7) { this.kaasT.delete(id); const i = S.olendid.indexOf(z.o); if (i >= 0) S.olendid.splice(i, 1); }
  }
  /* Nuku samm: sujuvalt võrgust tulnud koha poole, liigutus jookseb siin edasi */
  nukusamm(o, dt) {
    const S = this.S, a = o.anim, q = o.nv, x0 = o.x, y0 = o.y; if (o.mark && (o.mark.t -= dt) <= 0) o.mark = null; if (o.lahti && (o.lahti.t -= dt) <= 0) o.lahti = null; if (o.murtud > 0) o.murtud -= dt; if (o.puutumatu > 0) o.puutumatu -= dt; if (o.varjus > 0) o.varjus -= dt; o.kaug = S.d(o, S.me);
    for (const id in o.st) if ((o.st[id] -= dt) <= 0) { delete o.st[id]; delete o.stt[id]; }
    if (q && q.L.length) this._liiguta(o, dt); else if (o.kes === 'kuri' && !o.arkvel) { a.t += dt; o.kx = o.ky = 0; return; }
    o.kx = (o.x - x0) / dt; o.ky = (o.y - y0) / dt; const v = H(o.kx, o.ky); if (a.kestus > 0) { a.t += dt; if (a.t > a.kestus + .25) { S._anim(o, 'seis'); a.kestus = a.eel = 0; } } else a.t += a.n === 'liigu' || a.n === 'jooks' ? dt * piira(v / Math.max(.6, o.kes === 'sober' ? 4.6 : (o.def && o.def.kiirus) || 2), .4, 1.7) : dt;
  }
  /* Kaks kangelast ei seisa teineteise sees: kumbki seade nihutab oma kangelast */
  samm(dt) {
    const S = this.S, s = S.sober, me = S.me; if (!s || s.surnud || me.surnud || me.syst || s.eemal) return; let dx = me.x - s.x, dy = me.y - s.y; const d = H(dx, dy), j = (.75 - d) * Math.min(1, dt * 3.5); if (j <= 0) return;
    if (d < .02) { dx = this.voor ? 1 : -1; dy = 0; } const l = H(dx, dy); S.ruum.liiguta(me, dx / l * j, dy / l * j);
  }
}
const VASTU = {
  pilt(s, ack, t) { this._vastuPilt(s, ack, t); },
  arka(vid) { const o = this.leia(vid); if (o && !o.nukk && !o.surnud) this.S.arata(o, this.S.sober); },
  loo(vid, n, liik, lip, vap, tx, ty, st, hype) {
    const S = this.S, s = S.sober, o = this.leia(vid); if (!o || o.surnud || !s) return; if (o.nukk) { if (num(hype) < 3) this.side.teata('loo', vid, n, liik, lip, vap, tx, ty, st, num(hype) + 1); return; }
    const L = R.reeglid.LIIGID[liik] || 'raud', dot = !!(lip & 2), d = o.def || {}, info = { osk: 'sober', krit: false, vap: num(vap), dot: dot ? 'polet' : 0, kaugelt: lip & 4 ? 1 : 0, ala: lip & 8 ? 1 : 0 }; if (o.puutumatu > 0 || o.peidus) return; n = piira(num(n), 0, o.eluMax * 4);
    if (n > 0) {
      let k = 1; if (d.kaitseb) k *= d.kaitseb(S, o, s, { [L]: n }, info); for (const l of o.lisa) if (l.kaitseb) k *= l.kaitseb(S, o, s, { [L]: n }, info); if (o.kaitstud > 0) k *= .5; n *= k; if (o.surematu && o.elu - n < 1) n = Math.max(0, o.elu - 1); const enne = o.elu; o.elu -= n; o.saiT = S.aeg; if (!o.arkvel) S.arata(o, s);
      const inf = { n, liik: L, krit: lip & 1 ? 1 : 0, osk: 'sober', enne, kaugus: 0, lask: 0, dot: info.dot, ala: info.ala, lyok: 0 }; this.vait++; S.teata({ k: 'tabas', x: o.x, y: o.y, z: o.z + 1.3 * o.m, n, krit: !!(lip & 1), liik: L, kes: s.id, siht: o.id, minule: false, dot: dot ? 1 : 0, osk: null, sober: 1 }); this.vait--;
      if (!dot) { if (o.elu > 0) S._vap(o, num(vap), s); if (o.elu > 0 && d.sai) d.sai(S, o, s, inf); for (const l of o.lisa) if (o.elu > 0 && l.sai) l.sai(S, o, s, inf); } if (o.elu <= 0 && !o.surnud) { S._sure(o, s, inf); return; }
    } else if (vap > 0) S._vap(o, num(vap), s);
    if (o.surnud) return; const j = H(num(tx), num(ty)); if (j > 0) S.touka(o, tx, ty, Math.min(40, j)); if (Array.isArray(st)) for (const q of st.slice(0, 8)) if (Array.isArray(q) && STAAT[q[0]]) S.staatus(o, STAAT[q[0]], piira(num(q[1]), 0, 30), q[2] ? num(q[2]) : undefined, s);
  },
  anna(vid, ep, elu, x, y, su, st, vap, vapMax, f) {
    const S = this.S, o = this.leia(vid); if (!o || o.surnud || !(ep > o.ep)) return; o.ep = ep; x = num(x) / KRD; y = num(y) / KRD; if (H(o.x - x, o.y - y) > .7) this._pane(o, x, y); o.suund = num(su) / 64 * TAU; f = onObj(f) ? f : {}; this._omaks(o); o.elu = piira(num(elu, 1), .5, o.eluMax); o.arkvel = 1; o.siht = S.me; o.sihtT = .4; o.vap = num(vap); if (vapMax > 0) o.vapMax = num(vapMax);
    o.st = {}; o.stt = {}; for (const q of Array.isArray(st) ? st.slice(0, 9) : []) if (Array.isArray(q) && STAAT[q[0]] && q[1] > 0) { o.st[STAAT[q[0]]] = num(q[1]); o.stt[STAAT[q[0]]] = { v: num(q[2]), n: num(q[3], 1), a: 0, kes: q[4] ? S.me : S.sober }; } for (const k of ['tousnud', 'tostetud', 'hyytud']) if (f[k]) o[k] = num(f[k], 1); if (o.boss) { o.jark = piira(num(f.jark, 1), 1, 3); o.lyokHoog = 1; S.boss = o; }
  },
  surm(vid, ep, minu, krit, liik) { const S = this.S, o = this.leia(vid); if (!o || o.surnud) return; o.nukk = 1; o.ep = Math.max(o.ep, num(ep)); S._sure(o, minu ? S.me : S.sober, { n: 0, liik: R.reeglid.LIIGID[liik] || 'raud', krit: krit ? 1 : 0, osk: null, enne: 0, kaugus: 0, lask: 0, dot: 0, ala: 0, lyok: 0 }); },
  uus(vid, ep, d) { this._looUus(vid, num(ep, 1), d); this.S._nimekirjad(); },
  kadus(vid) { const o = this.leia(vid); if (!o || o.surnud) return; this.vait++; this.S.kaob(o); this.vait--; },
  koju(vid) { const S = this.S, o = this.leia(vid); if (!o || o.surnud) return; if (S.boss === o) S.boss = null; this.vait++; S._koju(o); this.vait--; this._nukuks(o); },
  tous(vid, ep, osa, d) { const S = this.S; let o = this.leia(vid); this.vait++; try { if (o && o.surnud) S.elusta(o, piira(num(osa, .5), .05, 1)); } finally { this.vait--; } if (!o && onObj(d)) { if (typeof vid === 'number') { this.vait++; try { if (on(R.koletised, d.t)) { o = S.loo(d.t, num(d.x) / KRD, num(d.y) / KRD, { tase: piira(num(d.T, 1), 1, 99) }); if (o) { o.vid = vid; o.eluMax = piira(num(d.E, 1), 1, 1e8); o.elu = o.eluMax * piira(num(osa, .5), .05, 1); o.kutsutud = 1; o.arkvel = 1; this.vid.set(vid, o); } } } finally { this.vait--; } } else o = this._looUus(vid, num(ep, 1), d, 1); } if (o) { o.ep = num(ep, 1); this._nukuks(o); o.nukk = 1; S._nimekirjad(); } },
  valim(vid, q) { const o = this.leia(vid); if (!o || !o.nukk || !onObj(q)) return; const k = tunnus(q.k); if (k) o.kunst = k; o.kuma = varviks(q.u); o.varv = varviks(q.v); o.m = piira(num(q.m, 1), .3, 4); const h = (Array.isArray(q.h) ? q.h : []).map(tunnus).filter(Boolean).slice(0, 3); o.kihid = h.length ? h : null; if (q.e > 0) { const osa = o.elu / o.eluMax; o.eluMax = piira(num(q.e), 1, 1e8); o.elu = o.eluMax * osa; } },
  look(vid, h, kahju, info, vanus) { const kes = this.leia(vid), q = kujuks(h); if (!kes || !q || vanus > .8 || !this.valmis) return; this.vait++; this.S.lyoKuju(kes, q, kahjuks(kahju), infoks(info)); this.vait--; },
  sai(vid, kahju, info, vanus) { const S = this.S, kes = this.leia(vid); if (!kes || vanus > .8 || S.d(kes, S.me) > 14) return; this.vait++; const i = infoks(info), n = S.kahjusta(kes, S.me, kahjuks(kahju), i); this.vait--; if (n > 0 && i.staatus) for (const q of i.staatus) S.staatus(S.me, q[0], q[1], q[2], kes); },
  sst(vid, i, kestus, tugevus, vanus) { const kes = this.leia(vid); if (kes && STAAT[i] && vanus < .8) this.S.staatus(this.S.me, STAAT[i], piira(num(kestus), 0, 12), tugevus ? num(tugevus) : undefined, kes); },
  stouge(dx, dy, vanus) { const j = H(num(dx), num(dy)); if (j > 0 && vanus < .8) this.S.touka(this.S.me, dx, dy, Math.min(26, j)); },
  lask(vid, q, kahju, info, vanus) { const kes = this.leia(vid); if (!kes || !onObj(q) || vanus > 1.2) return; const k = kahjuks(kahju); this.vait++; const l = this.S.lase({ k: tunnus(q.k) || 'nool', x: num(q.x), y: num(q.y), z: num(q.z, .9), suund: num(q.s), kiirus: piira(num(q.v, 8), .5, 60), elu: piira(num(q.e, 1), .02, 8), r: piira(num(q.r, .15), .02, 2), labi: piira(num(q.l), 0, 99), lab: q.b ? 1 : 0, rida: num(q.d), jalg: typeof q.j === 'string' ? tekst(q.j, 9) : null, eiTaba: q.t ? 1 : 0, kes, kahju: () => k, info: infoks(info) }); this.vait--; if (l) this._joua(l, vanus); },
  nool(q) { if (!onObj(q) || !this.S.sober) return; this.vait++; this.S.lase({ k: tunnus(q.k) || 'nool', x: num(q.x), y: num(q.y), z: num(q.z, .9), suund: num(q.s), kiirus: piira(num(q.v, 14), .5, 60), elu: piira(num(q.e, 1), .02, 8), r: piira(num(q.r, .15), .02, 2), labi: piira(num(q.l), 0, 9), lab: q.b ? 1 : 0, jalg: typeof q.j === 'string' ? tekst(q.j, 9) : null, eiTaba: q.t ? 1 : 0, pilt: 1, kes: this.S.sober }); this.vait--; },
  ala(vid, q, kahju, st, vanus) { const kes = this.leia(vid); if (!kes || !onObj(q)) return; const k = kahjuks(kahju), s = staatusteks(st); this._ala(q, vanus, { kes, kahju: Object.keys(k).length ? () => k : null, staatus: s.length ? s : null }); },
  alap(q, vanus) { if (onObj(q) && this.S.sober) this._ala(q, vanus, { kes: this.S.sober }); },
  alaots(n) { const a = this.aladT.get(n); if (a) { a.otsas = 1; a.lopp = null; this.aladT.delete(n); } },
  fx(f) { if (!onObj(f) || !FXID.has(f.k)) return; const S = this.S, q = { k: f.k, x: num(f.x), y: num(f.y) }; for (const k of FXV) if (typeof f[k] === 'number' && isFinite(f[k])) q[k] = piira(f[k], -200, 200); if (typeof f.varv === 'string') q.varv = tekst(f.varv, 9); else if (varviks(f.varv)) q.varv = varviks(f.varv); if (typeof f.l === 'string') q.l = tunnus(f.l); if (f.k === 'kilp' || f.k === 'jalg') { const o = f.id === 'm' ? S.sober : this.leia(f.id); if (!o) return; q.id = o.id; } else if (typeof f.id === 'string') q.id = 's' + f.id.slice(0, 12); this.vait++; S.teata({ k: 'fx', fx: q, sober: 1 }); this.vait--; },
  syn(k, mis, x, y, suund) { mis = tunnus(mis); if (!mis) return; const e = { k: k === 'loits' ? 'loits' : 'lyok', x: num(x), y: num(y), suund: num(suund), sober: 1 }; if (k === 'loits') { if (!on(R.oskused, mis)) return; e.osk = mis; } else { if (!on(R.RELVAD, mis)) return; e.relv = mis; } this.vait++; this.S.teata(e); this.vait--; },
  boss(vid, jark) { const S = this.S, o = this.leia(vid); if (!o || !o.boss || o.surnud) return; S.boss = o; o.arkvel = 1; o.jark = piira(num(jark, 1), 1, 3); this.vait++; S.teata({ k: 'boss', id: o.t, jark: o.jark, x: o.x, y: o.y }); this.vait--; },
  uks(id, valja) { const S = this.S, q = S.obj.find(b => b.id === id); if (!q) return; if (valja) { if (q.andmed) q.andmed.valja = null; return; } this._uks(id); },
  kaas(id, q) { const S = this.S; if (!/^[vk]\d{1,6}$/.test(String(id)) || !onObj(q) || this.kaasT.size > 12 || this.kaasT.has(id) || !S.sober) return; const k = tunnus(q.k); if (!k) return; const o = S._olend({ kes: 'sobrake', t: tunnus(q.t) || 'koer', kunst: k, x: S.sober.x, y: S.sober.y, r: .3, m: piira(num(q.m, 1), .3, 3), elu: 1000 }); o.nukk = 1; o.varv = varviks(q.v); o.kuma = varviks(q.u); o.labip = piira(num(q.b, 1), .1, 1); this.kaasT.set(id, { o, n: S.aeg }); },
  asi(id, q) { const S = this.S; if (!onObj(q) || !on(R.ASJAD, String(q.p)) && !on(R.ASJAD, algus(q.p)) || this.asjadT.size > 40) return; const side = this.side; this.vait++; const b = S.lisaObj({ id: 'n' + tunnus(id), p: String(q.p), x: num(q.x), y: num(q.y), r: piira(num(q.r, .5), .1, 3), elu: Math.max(0, num(q.e)), silt: tekst(q.s, 60) || undefined, oluline: q.o ? 1 : 0, olek: tunnus(q.l) || null, tegu: q.e > 0 ? 'kasuta' : null, nukk: 1, sai(S2, o, n) { if (n > 0) { side.teata('asiloo', id, r1(n)); S2.teata({ k: 'tabas', x: o.x, y: o.y, z: 1.1, n, krit: false, liik: 'raud', kes: S2.me.id, siht: o.id, minule: false, asi: 1 }); } return 0; } }); this.vait--; this.asjadT.set(id, b); },
  asiloo(id, n) { const b = this.S.obj.find(q => q._vn === id); if (b && b.elu > 0) this.S.lyoObj(b, { raud: Math.max(0, num(n)) }, {}); },
  asiots(id, katki) { const S = this.S, b = this.asjadT.get(id); if (!b) return; if (katki) { b.elu = 0; b.olek = 'katki'; S._purus = S.obj.filter(q => q.elu > 0); this.vait++; S.teata({ k: 'objekt', id: b.id, tegu: 'purunes', olek: 'katki', p: b.p }); this.vait--; } else { this.vait++; S.votaObj(b); this.vait--; this.asjadT.delete(id); } },
  hyya(nimi) { const S = this.S, b = S.boss, n = tekst(nimi, 24).trim().toLowerCase(); if (!n || !b || b.nukk || b.surnud || !b.def.hyya) return; const ok = !!b.def.hyya(S, b, n); this.side.teata('hyyti', tekst(nimi, 24), ok ? 1 : 0); this.vait++; S.teata({ k: 'hyyti', nimi: tekst(nimi, 24), ok }); this.vait--; },
  hyyti(nimi, ok) { this.vait++; this.S.teata({ k: 'hyyti', nimi: tekst(nimi, 24), ok: !!ok }); this.vait--; },
  mina(q) { const s = this.S.sober, v = valimuseks(q); if (!s) return; s.kunst = v.kunst; s.kihid = v.kihid; s.ryy = v.ryy; s.valgus = v.valgus; if (v.tase > s.tase && this.o.tegu) this.o.tegu('tase', v.tase); s.tase = v.tase; },
  ara() { const s = this.S.sober; if (s) s.eemal = 1; this.vota(); },
  tagasi() { const s = this.S.sober; if (s) s.eemal = 0; }
};
Seos.prototype._joua = function (l, vanus) { const t = Math.min(.5, vanus); if (t > .03) { l.x += l.vx * t; l.y += l.vy * t; l.elu -= t; } };      // hilinenud lask on juba teel
Seos.prototype._ala = function (q, vanus, v) { const S = this.S, j = q.j === undefined ? null : q.j === 'm' ? S.sober : this.leia(q.j); this.vait++; const a = S.ala(Object.assign({ k: tunnus(q.k) || 'tuli', x: num(q.x), y: num(q.y), r: piira(num(q.r, 1), .1, 12), kestus: piira(num(q.t, 1) - vanus, .1, 60), samm: piira(num(q.m, .5), .05, 10), viivis: piira(num(q.a) - vanus, 0, 5), suund: q.s === undefined ? undefined : num(q.s), jalgib: j }, v)); this.vait--; if (a) { a.vork = 1; this.aladT.set(q.n, a); if (this.aladT.size > 200) this.aladT.delete(this.aladT.keys().next().value); } };
Z.Seos = Seos;
if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(typeof window !== 'undefined' ? window : globalThis);
