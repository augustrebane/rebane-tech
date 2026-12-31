'use strict';
/* Taevaraud, iil ja tuulevari (rpg/MAAILM7.md, „Uus võte"). Osa simulatsioonist, laetakse enne faili sim.js.
   REEGEL kehtib alal, millel on väli tuul: 1 või { a (algne suund), vahe [s, s], joud (m/s), vaikne: 1 (ise ei puhu, ainult S.iil) }.
     S.tuul = { a: suund, KUHU puhub, faas: 0 vaikus · 1 hoiatus · 2 iil, t: aeg selles faasis, hoi, kestus, joud, kese: null või { x, y } (puhub sealt väljapoole), jrg: s järgmise iilini, nr }.
     Iili ajal lükkab tuul allatuult kõiki, kes ei ole TUULEVARJUS: kõrge takistus (sein, kuhi, tuulik) on ülatuult kuni T.VARI m kaugusel. kaart.varjud = [{ x, y, r }] on kohad, mille vari joonistatakse maha ja mis varjab ka siis, kui asi ise lasku ei peata.
     Keda iil kannab, see on TASAKAALUST VÄLJAS (o.lendT) iili ajal ja T.TASA s pärast seda: vastane saab T.HOOL korda, kangelane T.HOOL_MINA korda kahju. Kes ootab tuulevarjus, lööb siis, kui teised lendavad.
     Vastane, kes lendab vähemalt T.LEND m ja põrkab vastu takistust, saab T.LAKS hoobi jagu (teise vastase vastu T.VASTU korda vähem) sinu relva kahju ja on T.UIM s uimane, üks kord iili kohta. Kangelane kaotab T.MINA osa elust; surma see ei vii. Põige ja kindel olek (o.kindel) hoiavad paigal.
     Kui tugevasti lükkab, sõltub kaalust. def.tuules: kordaja (0 ei lükka); def.iil(S, o, t) iili alguses; def.paiskus(S, o, mille) → false jätab tavalise hoobi ära (boss ei saa seda kunagi).
     Tuuliku saba (asi teoga „saba"): iga kasutus keerab tuuliku veerandi võrra (q.nurk, 0…3) ja järgmine iil tuleb kohe sinnapoole.
   Ilma väljata tuul ei muutu midagi.
   R.tuul.kehtib(S) · R.tuul.varjus(S, x, y) → kas seal ollakse praeguse suuna puhul tuulevarjus · R.tuul.suund(S, x, y) → kuhu seal puhub · S.iil(a, { hoi, kestus, joud, kese }) → uus iil kohe
   Teated: { k: 'iil', faas: 1 | 2 | 0, a, kese } · { k: 'paiskus', id, x, y, minule }
   KOOS MÄNGIDES alustab iili esimene kohalolija või see, kelle boss puhus või kes saba keeras; teised saavad teate 'i' (V.saada). Igaüks lükkab ise oma kangelast ja oma koletisi. */
(function (G) {
const R = G.RPG = G.RPG || {}, OSAD = R.simOsad = R.simOsad || {}, T = R.tuul = R.tuul || {}, H = Math.hypot, PI = Math.PI, KAIB = 30, LASK = 2;
Object.assign(T, { VAHE: [6.5, 9], HOI: 1.4, KESTUS: 1.6, JOUD: 6, VARI: 3.4, LEND: .8, LAKS: 5, VASTU: .35, UIM: 1.4, HOOL: 1.5, HOOL_MINA: 1.35, TASA: 1.6, KRUUS: .4, KRUUS_MINA: .021, KRUUS_LAKS: .45, MINA: .08, MINA_K: .8, SABA_CD: 5, SABA_HOI: .9 });
const saada = (S, ...a) => { if (R.vari && R.vari.saada) R.vari.saada(S, ...a); }, r2 = v => Math.round(v * 100) / 100, AGAN = '#d9c48a';

T.kehtib = S => !!S.kaart.tuul;
T.suund = (S, x, y) => { const w = S.tuul; return !w ? 0 : w.kese ? Math.atan2(y - w.kese.y, x - w.kese.x) : w.a; };
/* Vari on takistuse taga: vaatame vastutuult */
T.varjus = (S, x, y) => {
  if (!S.tuul) return false; const v0 = S.tuulesilm; if (v0 && H(x - v0.x, y - v0.y) < v0.r) return true; const a = T.suund(S, x, y), c = Math.cos(a), s = Math.sin(a), L = S.kaart.varjud; if (S.ruum.pikkus(x, y, a + PI, T.VARI, LASK) < T.VARI - .3) return true;
  if (L) for (const v of L) { if (v.kaob) continue; const dx = x - v.x, dy = y - v.y, u = dx * c + dy * s; if (u > -.1 && u < v.r + T.VARI && Math.abs(dy * c - dx * s) < v.r + .15) return true; } return false;
};
const uus = S => { const q = S.kaart.tuul, a = typeof q.a === 'number' ? q.a : Math.floor(S.rnd() * 4) * PI / 2; return { a, faas: 0, t: 0, hoi: T.HOI, kestus: T.KESTUS, joud: q.joud || T.JOUD, kese: null, jrg: 2.5 + S.rnd() * 2, nr: 0 }; };
/* Sujuv tõus ja langus, et miski ei hüppaks */
const kuju = w => { const u = w.t / w.kestus; return u <= 0 || u >= 1 ? 0 : Math.min(1, u / .22, (1 - u) / .3); };
T.praegu = S => (S.tuul && S.tuul.faas === 2 ? kuju(S.tuul) : 0);

OSAD.tuul = {
  /* Iga samm (sim.js, _samm). Kus reeglit ei ole, on see üks võrdlus. */
  _tuul(dt) {
    if (!T.kehtib(this)) return; const w = this.tuul || (this.tuul = uus(this)), q = this.kaart.tuul; if (this.teised.length) for (const o of this.kurjad) if (o.nukk && o.tais > 0) o.tais -= dt;      // sõbra seadme täis kott: pilt vajub siin ise kokku
    if (w.faas === 0) { w.t += dt; if (!q.vaikne && (w.jrg -= dt) <= 0 && this._tuulejuht()) { if (this._tuuleta()) w.jrg = 2; else this.iil((Math.floor(this.rnd() * 3) + 1) * PI / 2 + w.a); } return; }
    w.t += dt; if (w.faas === 1) { if (w.t >= w.hoi) { w.faas = 2; w.t = 0; this.teata({ k: 'iil', faas: 2, a: w.a, kese: w.kese }); for (const o of this.kurjad) if (o.def.iil && !o.surnud && !o.nukk && o.arkvel) o.def.iil(this, o, w); } return; }
    const k = kuju(w), me = this.me; if (k > 0) { if (!me.surnud) this._puhub(me, w, k * T.MINA_K, dt); for (const o of this.kurjad) if (!o.nukk && !o.surnud && !o.peidus && o.arkvel) this._puhub(o, w, k, dt); }
    if (w.t >= w.kestus) { w.faas = 0; w.t = 0; w.kese = null; this.teata({ k: 'iil', faas: 0, a: w.a, kese: null }); }
  },
  /* Kui kedagi ärkvel ei ole, siis tuul puhkab: muidu lükkaks see jalutajat */
  _tuuleta() { const me = this.me; for (const o of this.kurjad) if (o.arkvel && !o.surnud && H(o.x - me.x, o.y - me.y) < 26) return false; return !this.teised.length; },
  _tuulejuht() { const k = this.koos; return !k || !k._esimene || !this.teised.length || k._esimene() === k.mina; },
  _puhub(o, w, k, dt) {
    if (o._tn !== w.nr) { o._tn = w.nr; o._tl = 0; o._tp = 0; } const mina = o === this.me; if (mina ? o.syst || o.kindel > 0 || (o.kest && o.kest.kindel) || (this.A.m && this.A.m.tuulekindel > 0) : (o.syst && o.syst.z) || o.def.paigal || o.def.tuules === 0 || (w.kese && o.boss)) return;
    if (((this.samme + o.id) & 3) === 0 || o._tv === undefined || o._tl === 0) o._tv = T.varjus(this, o.x, o.y) ? 1 : 0; if (o._tv) { o._tl = 0; return; } if (k > .3) { o.lendT = this.aeg + T.TASA; if (!(o._tk > this.aeg)) { o._tk = this.aeg + T.KRUUS; this._kruus(o, mina); if (o.surnud) return; } }
    const a = T.suund(this, o.x, o.y), v = w.joud * k * (mina ? 1 : (o.def.tuules || 1) / Math.sqrt(Math.max(.5, o.kaal || 1))), dx = Math.cos(a) * v * dt, dy = Math.sin(a) * v * dt, x = o.x, y = o.y, p = this.ruum.liiguta(o, dx, dy), l = (o.x - x) * Math.cos(a) + (o.y - y) * Math.sin(a); o._tl += Math.max(0, l);
    if (o._tp || o._tl < T.LEND || k < .35) return; if (p && l < v * dt * .5) { this._paiskus(o, 'sein'); return; }
    if (!mina) for (const b of this.kurjad) { if (b === o || b.surnud || b.peidus || b._tp && b._tn === w.nr && b._tkes === o) continue; const ex = b.x - o.x, ey = b.y - o.y, d = H(ex, ey); if (d > o.r + b.r + .12 || d < 1e-6 || (ex * Math.cos(a) + ey * Math.sin(a)) / d < .5) continue; if (b._tn === w.nr && !b._tv && !b.boss && (b.kaal || 1) < (o.kaal || 1) * 1.6 + .2 && !b._tp) continue; o._tkes = b; this._paiskus(o, 'keegi'); if (!b.nukk && !(b._tn === w.nr && b._tp)) { b._tn = w.nr; b._tkes = o; this._paiskus(b, 'keegi'); } return; }
  },
  /* Iil kannab kive ja aganaid: iga T.KRUUS s järel saab lagedal olija natuke haiget, kangelane T.KRUUS_MINA osa elust, vastane T.KRUUS_LAKS hoopi. Boss ja surm: ei puutu. */
  _kruus(o, mina) {
    if (!mina) { if (!o.boss && !(o.puutumatu > 0)) this.kahjusta(this.me, o, this.relvakahju(T.KRUUS_LAKS), { osk: 'tuul', krit: false, vap: .2, pk: 0, kaugelt: 1, ala: 1, dot: 'tuul' }); return; }
    if (this.jumal || o.puutumatu > 0 || this.tuulesilm) return; const n = Math.min(o.eluMax * T.KRUUS_MINA * (this.kaart.tuul.kruus || 1), o.elu - 1); if (n > 0) { o.elu -= n; o.saiT = this.aeg; this.teata({ k: 'tabas', x: o.x, y: o.y, z: 1.4, n, krit: false, liik: 'raud', kes: null, siht: o.id, minule: true, dot: 1, osk: null }); }
  },
  _paiskus(o, mille) {
    o._tp = 1; const mina = o === this.me; this.teata({ k: 'paiskus', id: o.id, x: o.x, y: o.y, minule: mina ? 1 : 0 }); this.fx({ k: 'tolm', x: o.x, y: o.y, z: .5, r: .8 }); this.fx({ k: 'sade', x: o.x, y: o.y, z: 1, n: 10, v: 3, varv: AGAN });
    if (mina) { if (this.jumal || o.puutumatu > 0) return; const n = Math.min(o.eluMax * T.MINA, o.elu - 1); if (n > 0) { o.elu -= n; o.saiT = this.aeg; this.teata({ k: 'tabas', x: o.x, y: o.y, z: 1.4, n, krit: false, liik: 'raud', kes: null, siht: o.id, minule: true, dot: 0, osk: null }); } return; }
    if (o.def.paiskus && o.def.paiskus(this, o, mille) === false) return; if (o.boss || o.puutumatu > 0) return; this._katkesta(o); const j = mille === 'sein' ? 1 : T.VASTU; this.staatus(o, 'uim', T.UIM * (j < 1 ? .5 : 1), undefined, this.me); this.kahjusta(this.me, o, this.relvakahju(T.LAKS * j), { osk: 'tuul', krit: false, vap: 1, pk: 0, kaugelt: 1, ala: 1 });
  },
  iil(a, v) {
    if (!T.kehtib(this) || !isFinite(a)) return null; v = v || {}; const w = this._iil(a, v); saada(this, 'i', r2(w.a), r2(w.hoi), r2(w.kestus), r2(w.joud), w.kese ? r2(w.kese.x) : -1, w.kese ? r2(w.kese.y) : -1, v.saba ? v.saba.id : 0, v.saba ? v.saba.nurk : 0); return w;
  },
  _iil(a, v) {
    const w = this.tuul || (this.tuul = uus(this)), q = this.kaart.tuul, H2 = q.vahe || T.VAHE; w.a = Math.atan2(Math.sin(a), Math.cos(a)); w.faas = 1; w.t = 0; w.hoi = v.hoi || T.HOI; w.kestus = v.kestus || T.KESTUS; w.joud = v.joud || q.joud || T.JOUD; w.kese = v.kese ? { x: v.kese.x, y: v.kese.y } : null; w.nr++; w.jrg = H2[0] + this.rnd() * (H2[1] - H2[0]); this.teata({ k: 'iil', faas: 1, a: w.a, kese: w.kese }); return w;
  },
  _koosIil(a, hoi, kestus, joud, x, y, id, nurk) { if (!T.kehtib(this)) return; if (id) { const q = this.obj.find(b => b.id === id && b.tegu === 'saba'); if (q) { q.nurk = nurk & 3; if (q.olek) q.olek = 's' + q.nurk; q.kcd = this.aeg + T.SABA_CD; this.teata({ k: 'saba', id: q.id, nurk: q.nurk, x: q.x, y: q.y }); } } this._iil(a, { hoi, kestus, joud, kese: x < 0 ? null : { x, y } }); },
  /* Tuuliku saba: veerand pööret päripäeva ja iil kohe sinnapoole */
  _keerab(q) {
    if (!T.kehtib(this)) return true; if (q.kcd > this.aeg || (this.tuul && this.tuul.faas === 2)) return false; q.nurk = ((q.nurk || 0) + 1) & 3; if (q.olek) q.olek = 's' + q.nurk; q.kcd = this.aeg + T.SABA_CD; this.teata({ k: 'saba', id: q.id, nurk: q.nurk, x: q.x, y: q.y }); this.teata({ k: 'objekt', id: q.id, tegu: 'saba', olek: q.olek || null, p: q.p, silt: q.silt }); this.iil(q.nurk * PI / 2, { hoi: T.SABA_HOI, saba: q }); return true;
  }
};
})(typeof window !== 'undefined' ? window : globalThis);
