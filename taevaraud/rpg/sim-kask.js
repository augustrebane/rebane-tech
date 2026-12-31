'use strict';
/* Taevaraud, käsk maas (rpg/MAAILM6.md, „Uus võte"). Osa simulatsioonist, laetakse enne faili sim.js.
   REEGEL kehtib alal, millel on väli kasud: 1. Käsk on tindiring maas: S.kasud = [{ id, mis, x, y, r, t, mark, kestus, kes, saal }]. Kuni t < mark, on tint märg ja käsk ei kehti; siis kehtib ta kestus sekundit.
     mis: 'seisa' (kes ringis üle Z.LIIKUS s liigub, eksib; üks põige viib ringist välja karistuseta) · 'kai' (kes ringis üle Z.SEISIS s paigal on, eksib) · 'aralyo' (kes ringis hoobi, lasu või loitsu teele saadab, eksib).
     Käsk kehtib KÕIGILE, kes ringi sees seisavad. Vastased lugeda ei oska. Loeb see, kus lööja seisab, mitte see, keda ta lööb.
     Eksinud vastane saab Z.LAKS hoobi jagu sinu relva kahju ja on Z.UIM s uimane, uuesti Z.VAHE s pärast; boss uimaseks ei jää (def.eksis(S, o, q) ütleb, mis temaga juhtub). Eksinud kangelane kaotab Z.MINA osa elust, uuesti Z.MINA_VAHE s pärast; surma see ei vii.
     Uimane, külmunud ja kinni hoitud vastane ei liigu ega löö ise: tema kell seisab.
   saal: 1 käib kogu ala kohta (raadiust ei loeta).
   Ilma väljata kasud ei muutu midagi.
   R.kask.kehtib(S) · S.kirjuta(x, y, mis, { r, mark, kestus, kes, saal }) → käsk · R.kask.siin(S, x, y) → käsud, mis selles kohas kehtivad või kohe hakkavad · S.kustuta(q)
   Teated: { k: 'kask', mis, x, y } kirjutati; { k: 'kaskkehtib', mis, x, y } liiv läks peale; { k: 'eksis', id, mis, x, y, minule }
   KOOS MÄNGIDES kirjutab käsu see seade, kelle koletis kirjutas; teised saavad teate 'c' (V.saada) ja iga seade vaatab ise oma kangelast ja oma koletisi. */
(function (G) {
const R = G.RPG = G.RPG || {}, OSAD = R.simOsad = R.simOsad || {}, Z = R.kask = R.kask || {}, H = Math.hypot;
const LIIGID = Z.LIIGID = ['seisa', 'kai', 'aralyo'];
Object.assign(Z, { R: 2.6, MARK: 1, KESTUS: 9, LIIKUS: .35, SEISIS: .7, LAKS: 4, UIM: 1.1, VAHE: 2.2, MINA: .12, MINA_VAHE: 1.2, MAX: 14, KIIR: .35 });

Z.kehtib = S => !!S.kaart.kasud;
const sees = (q, o) => !!q.saal || H(o.x - q.x, o.y - q.y) < q.r;
Z.siin = (S, x, y) => (S.kasud || []).filter(q => sees(q, { x, y }));
const saada = (S, ...a) => { if (R.vari && R.vari.saada) R.vari.saada(S, ...a); }, r2 = v => Math.round(v * 100) / 100, TINT = '#3b4a6b', LIIV = '#e8d9a0';

OSAD.kask = {
  /* Iga samm (sim.js, _samm). Kus reeglit ei ole, on see üks võrdlus. */
  _kask(dt) {
    if (!Z.kehtib(this)) return; const L = this.kasud, me = this.me; if (!L || !L.length) return; let n = 0;
    for (const q of L) {
      const enne = q.t; q.t += dt; if (enne < q.mark && q.t >= q.mark) { this.teata({ k: 'kaskkehtib', mis: q.mis, x: q.x, y: q.y, saal: q.saal ? 1 : 0 }); if (!q.saal) this.fx({ k: 'laine', x: q.x, y: q.y, r: q.r, t: .35, varv: LIIV }); }
      if (q.t >= q.mark + q.kestus || q.kaob) continue; L[n++] = q; if (q.t < q.mark) continue;
      if (!me.surnud && sees(q, me)) this._loeb(q, me, dt, 1); for (const o of this.kurjad) if (!o.nukk && !o.surnud && !o.peidus && o.arkvel && sees(q, o)) this._loeb(q, o, dt, 0);
    }
    L.length = n;
  },
  /* Üks olend ühe kehtiva käsu sees. o._ks: { t (millal viimati eksis), m: iga käsu liigi kohta eraldi { v (kaua on praegu valesti olnud), tegu } }: kattuvad SEISA ja KÄI ei tohi teineteist kustutada */
  _loeb(q, o, dt, mina) {
    const T = this.aeg, k = o._ks || (o._ks = { t: -9, m: {} }), s = k.m[q.mis] || (k.m[q.mis] = { v: 0, q: 0, tegu: null, nr: 0 }), st = o.st; if (s.q !== q.id && s.nr < this.samme - 1) { s.q = q.id; s.v = 0; s.tegu = o.tegu; } s.nr = this.samme; if (st.uim > 0 || st.jaat > 0 || o.viga > 0 || (o.puutumatu > .5 && !mina)) { s.v = 0; s.tegu = o.tegu; return; }
    const kinni = st.kinni > 0, liigub = !!o.syst || (o.kx * o.kx + o.ky * o.ky > Z.KIIR * Z.KIIR && !kinni); let viga = 0;
    if (q.mis === 'aralyo') { const t = o.tegu; if (t && t !== s.tegu && t.tehtud) { s.tegu = t; viga = 1; } else if (t && !t.tehtud) s.tegu = null; }
    else { const vale = q.mis === 'seisa' ? liigub : !liigub && !kinni; s.v = vale ? s.v + dt * (o.syst && !mina ? 2 : 1) : Math.max(0, s.v - dt * 2); if (s.v >= (q.mis === 'seisa' ? Z.LIIKUS : Z.SEISIS)) viga = 1; }
    if (!viga || T - k.t < (mina ? Z.MINA_VAHE : Z.VAHE)) return; k.t = T; s.v = 0; this._eksis(q, o, mina);
  },
  _eksis(q, o, mina) {
    this.teata({ k: 'eksis', id: o.id, mis: q.mis, x: o.x, y: o.y, minule: mina ? 1 : 0 }); this.fx({ k: 'sade', x: o.x, y: o.y, z: 1, n: 12, v: 3.2, varv: TINT }); this.fx({ k: 'laine', x: o.x, y: o.y, r: 1.2, t: .3, varv: TINT });
    if (mina) { if (this.jumal || o.puutumatu > 0) return; const n = Math.min(o.eluMax * Z.MINA, o.elu - 1); if (n > 0) { o.elu -= n; o.saiT = this.aeg; this.teata({ k: 'tabas', x: o.x, y: o.y, z: 1.4, n, krit: false, liik: 'myrk', kes: null, siht: o.id, minule: true, dot: 0, osk: null }); } if (q.kes && !q.kes.surnud && q.kes.def && q.kes.def.eksiti) q.kes.def.eksiti(this, q.kes, q, o); return; }
    if (o.def.eksis && o.def.eksis(this, o, q) === false) return; if (!o.boss) { this._katkesta(o); this.staatus(o, 'uim', Z.UIM, undefined, this.me); } this.kahjusta(this.me, o, this.relvakahju(Z.LAKS), { osk: 'kask', krit: false, vap: 1, pk: 0, kaugelt: 1, ala: 1 });
  },
  kirjuta(x, y, mis, v) {
    if (!Z.kehtib(this) || !LIIGID.includes(mis)) return null; v = v || {}; const q = this._kirjuta(x, y, mis, v); saada(this, 'c', r2(x), r2(y), LIIGID.indexOf(mis), r2(q.r), r2(q.mark), r2(q.kestus), q.saal, v.kes && v.kes.vid !== undefined ? v.kes.vid : ''); return q;
  },
  _kirjuta(x, y, mis, v) {
    const L = this.kasud || (this.kasud = []), r = v.r || Z.R; if (v.saal) { for (const q of L) if (q.saal) q.kaob = 1; } else for (const q of L) if (!q.saal && H(q.x - x, q.y - y) < (q.r + r) * .45) q.kaob = 1;      // uus rida kirjutatakse vana peale
    while (L.length >= Z.MAX) L.shift(); const q = { id: this._id++, x, y, mis, r, t: 0, mark: v.mark === undefined ? Z.MARK : v.mark, kestus: v.kestus || Z.KESTUS, kes: v.kes || null, saal: v.saal ? 1 : 0, kaob: 0 }; L.push(q); this.teata({ k: 'kask', mis, x, y, saal: q.saal }); return q;
  },
  _koosKask(o, x, y, liik, r, mark, kestus, saal) { if (Z.kehtib(this)) this._kirjuta(x, y, LIIGID[liik] || 'seisa', { r, mark, kestus, saal, kes: o }); },
  kustuta(q) { if (q) q.kaob = 1; }
};
})(typeof window !== 'undefined' ? window : globalThis);
