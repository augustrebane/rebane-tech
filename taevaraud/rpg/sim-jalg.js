'use strict';
/* Taevaraud, jäljed lumes (rpg/MAAILM3.md, „Uus võte"). Osa simulatsioonist, laetakse enne faili sim.js.
   REEGEL kehtib alal, millel on väli ilm.lumi. Iga kõndija jätab lumme jälje iga J.VAHE meetri järel; jälg püsib J.ELU sekundit, tuisus J.TUISUS; seisja jala all olev jälg ei kao.
     Põige, hüpe ja iga muu lend jälge ei jäta: rada katkeb.
     Koletis, kellel on väli def.jalgne, on nähtamatu ja pime. Ta ei näe kangelast, ta käib tema jälgedes vanemast uuema poole. Näha on ainult tema enda jäljed.
     Kui järgmine jälg on kaugemal kui J.KATKE, on rada otsas: ta jääb J.OTSIB sekundiks seisma, on nähtav ja saab rohkem kahju (o.eksinud). Siis otsib ta lähima värskema jälje, iga sekundiga 3 m kaugemalt.
     Nähtavaks teevad ka haav, tema enda löök, põlemine, uim ja jää (o.paljas, sekundid). Kes ei ole nähtav, seda sihtimine ise ei vali (o.eiSihi), aga löök tabab teda ikka.
     KUJU (def.kuju, härmatanu): magab lumekujuna ega näe kedagi. Iga samm, mis temast J.KUJU_R meetri sees tehakse, murrab temas jääd (o.murdub), J.KUJU_N. äratab. Põige ja hüpe samme ei tee. Haav äratab ta kohe.
     Koletis väljaga def.rajaga (boss) jätab lumme raja, mis püsib nii mitu sekundit ka tuisus (p.vana = 1). Tuisu võib teha ka boss: o.ai.tuisk = mitu sekundit veel, def.tuisk = kogu kestus.
   Ilma väljata ilm.lumi ei muutu midagi: ka jälitaja on siis tavaline nähtav vaenlane.
   R.jalg.kehtib(S) · R.jalg.rada(S, h) → selle kangelase jäljed, vanem ees: [{ x, y, a, t, nr }] · R.jalg.jargi(S, o, h, ulatus, kiiruse kordaja) → 'kohal' | 'kaib' | 'eksis' · R.jalg.paljasta(S, o, sek)
   S.jaljed = kõik jäljed maas mootorile: [{ x, y, a (suund), t (sündis), oma (1 kangelase oma), pysiv }] · S.tuisk = 0…1
   KOOS MÄNGIDES loeb iga seade kõigi kangelaste jälgi ise; jälitajat juhib tema omanik ning nähtavus ja sihtimise keeld lähevad teistele nagu ikka (koos.js: labip, eiSihi). */
(function (G) {
const R = G.RPG = G.RPG || {}, OSAD = R.simOsad = R.simOsad || {}, J = R.jalg = R.jalg || {}, H = Math.hypot;
Object.assign(J, { VAHE: .6, ELU: 16, TUISUS: 2.5, KATKE: 1.5, OTSIB: 2.4, LEIAB: 7, PALJAS: 1.8, KAHJU: 1.35, NAHTAV: 26, MAX: 700, PEIDUS: .05, KUJU_R: 2, KUJU_N: 3 });

J.kehtib = S => !!(S.kaart.ilm && S.kaart.ilm.lumi);
/* Pind, millele jälg jääb. Jääl, laudadel ja kivil rada katkeb: sealt pääseb jälitajast lahti */
J.JALATA = { jaa: 1, laudtee: 1, meri: 1, rabavesi: 1, paas: 1 };
J.lumi = (S, x, y) => { const a = S.kaart, i = Math.floor(y) * a.w + Math.floor(x); return !(a.pinnad && a.pind && J.JALATA[a.pinnad[a.pind[i]]]) && !(a.majad && a.majad.some(m => x > m.x0 && x < m.x1 && y > m.y0 && y < m.y1)); };
const TYHI = [], seis = S => S._jalgS || (S._jalgS = { rajad: new Map(), kohad: new WeakMap(), nr: 0 });
J.rada = (S, h) => (S._jalgS && S._jalgS.rajad.get(h)) || TYHI;
J.paljasta = (S, o, t) => { if (o.def.jalgne && !(o.paljas > t)) o.paljas = t; };
J.elu = S => (S.tuisk > .5 ? J.TUISUS : J.ELU);

/* Lähim jälg, mis on uuem kui nr, kuni r meetri kaugusel ja otse kättesaadav */
const lahim = (S, o, L, nr, r) => { let b = null, bd = r; for (const p of L) { if (p.nr <= nr) continue; const d = H(p.x - o.x, p.y - o.y); if (d < bd && S.ruum.otse(o.x, o.y, p.x, p.y, o.rk * .85, o.mask)) { bd = d; b = p; } } return b; };
/* Samm mööda rada. Kohal: viimane jälg on käes ja kangelane käeulatuses. */
J.jargi = (S, o, h, ulatus, kord) => {
  const a = o.ai, L = J.rada(S, h); if (S.d(o, h) < ulatus && S.naeb(o, h)) return 'kohal'; if (o.eksinud > 0) return 'eksis';
  if (a.jh !== h) { a.jh = h; a.jnr = -1; a.jp = null; } let p = a.jp; if (p && L.indexOf(p) < 0) p = null;      // tuisk kattis jälje kinni
  if (!p) { p = lahim(S, o, L, a.jnr, J.LEIAB + 3 * (a.jo || 0)); if (!p) { a.jo = (a.jo || 0) + S._dt; if (a.jnr >= 0 && !a.jkadus) { a.jkadus = 1; eksi(S, o); } return 'eksis'; } a.jp = p; a.jo = a.jkadus = 0; }      // mida kauem ta kuulatab, seda kaugemalt jälje leiab: seisma ei jää võitlus kunagi
  const n = o.nihe || 0; let x = p.x, y = p.y; if (n) { x -= Math.sin(p.a) * n; y += Math.cos(p.a) * n; if (!S.ruum.vaba(x, y, o.mask)) { x = p.x; y = p.y; } }      // käib raja kõrval (Kolmekordne)
  if (H(x - o.x, y - o.y) < .4 || (n && H(p.x - o.x, p.y - o.y) < .4)) {
    a.jnr = p.nr; let q = null; const i = L.indexOf(p); if (i + 1 < L.length) { q = L[i + 1]; if (H(q.x - p.x, q.y - p.y) > J.KATKE) { a.jp = null; eksi(S, o); return 'eksis'; } } else if (S.d(o, h) > J.KATKE + .4) { a.jp = null; eksi(S, o); return 'eksis'; }      // rada on otsas, aga kangelast siin ei ole
    if (!q) return 'kaib'; a.jp = p = q; x = p.x; y = p.y;
  }
  S.astu(o, x, y, kord); return 'kaib';
};
const eksi = (S, o) => { const t = o.def.otsib || J.OTSIB; o.eksinud = t; J.paljasta(S, o, t); o.lx = o.ly = 0; S.fx({ k: 'tolm', x: o.x, y: o.y, z: .3, r: .6 }); };

OSAD.jalg = {
  /* Iga samm (sim.js, _samm). Kus reeglit ei ole, on see üks võrdlus. */
  _jalg(dt) {
    if (!J.kehtib(this)) return; const Z = seis(this), T = this.aeg, me = this.me, L = this.jaljed || (this.jaljed = []), v = this.kaart.ilm.lumi.tuisk;
    if (v) { const u = T % (v.vahe + v.kestus) - v.vahe; this.tuisk = u > 0 ? Math.min(1, u, v.kestus - u) : 0; } else { const b = this.boss, u = b && b.def.tuisk && !b.surnud ? b.ai.tuisk || 0 : 0; this.tuisk = u > 0 ? Math.min(1, u, b.def.tuisk - u) : 0; }
    this._astus(Z, L, me, 1); for (const s of this.teised) if (!s.eemal) this._astus(Z, L, s, 1);
    for (const o of this.kurjad) { if (o.def.jalgne && (!o.nukk || (o.surnud && o.eiTouse))) this._peitu(o, dt); if (o.arkvel && !o.surnud && !o.def.lend && !o.def.paigal && this.d(o, me) < J.NAHTAV) this._astus(Z, L, o, 0); }
    if (this.samme % 6) return; const e = J.elu(this), alles = p => p.pysiv || T - p.t < (p.elu || e); let n = 0, yle = L.length - J.MAX; for (const p of L) if (alles(p) && yle-- <= 0) L[n++] = p; L.length = n;
    for (const [h, X] of Z.rajad) { let k = 0; while (k < X.length && !alles(X[k])) k++; if (k) X.splice(0, k); if (!X.length && h !== me && !this.teised.includes(h)) Z.rajad.delete(h); }
  },
  /* Kas ta astus viimasest jäljest piisavalt kaugele. Lennul olija jälge ei jäta. */
  _astus(Z, L, o, oma) {
    if (o.surnud || o.syst || o.peidus || o.z > .15) return; const k = Z.kohad.get(o), dx = k ? o.x - k.x : 0, dy = k ? o.y - k.y : 0, d = H(dx, dy); if (k && d < J.VAHE) { if (oma && k.p) k.p.t = this.aeg; return; }      // jälg seisja jala all ei kao
    if (oma && k && d < 1.4) this._raputab(o);
    if (!J.lumi(this, o.x, o.y)) { if (k) { k.x = o.x; k.y = o.y; k.p = null; } else Z.kohad.set(o, { x: o.x, y: o.y, p: null }); return; }
    const p = { x: o.x, y: o.y, a: k ? Math.atan2(dy, dx) : o.suund, t: this.aeg, nr: ++Z.nr, oma, pysiv: 0, j: k && k.p ? 1 - k.p.j : 0, elu: o.def && o.def.rajaga || 0, vana: o.def && o.def.rajaga ? 1 : 0, kes: o.def && o.def.rajaga ? o.id : 0, m: Math.min(1.7, Math.max(.6, (o.r || .35) * (o.m || 1) / .35)) }; if (k) { k.x = o.x; k.y = o.y; k.p = p; } else Z.kohad.set(o, { x: o.x, y: o.y, p }); L.push(p); if (oma) { let X = Z.rajad.get(o); if (!X) Z.rajad.set(o, X = []); X.push(p); }
  },
  /* Samm lumekuju juures: jää praguneb. Loeb see seade, mis koletist juhib, kõigi kangelaste samme. */
  _raputab(h) {
    for (const k of this.kurjad) { if (!k.def.kuju || k.surnud || k.nukk || (k.arkvel && !k.ai.jaas) || this.d(k, h) > J.KUJU_R + (k.r || 0)) continue; k.murdub = (k.murdub || 0) + 1; this.fx({ k: 'jaa', x: k.x, y: k.y, r: .5 + k.murdub * .25 }); if (k.murdub < J.KUJU_N) continue; if (k.arkvel) k.def.lahti(this, k); else this.arata(k, h === this.me ? undefined : h); }
  },
  /* Jälitaja nähtavus */
  _peitu(o, dt) {
    if (o.sisse) { o.sisse += dt; o.eiSihi = 1; if (o.sisse > 1.5) o.labip = Math.max(J.PEIDUS, o.labip - dt * 2.4); return; }      // boss astub lahtisest uksest sisse ja hääbub
    if (o.eksinud > 0) o.eksinud -= dt; if (o.paljas > 0) o.paljas -= dt; const st = o.st, on = o.surnud || o.paljas > 0 || !!o.tegu || o.viga > 0 || st.polet > 0 || st.uim > 0 || st.jaat > 0;
    o.eiSihi = on ? 0 : 1; o.labip = on ? Math.min(1, o.labip + dt * 7) : Math.max(J.PEIDUS, o.labip - dt * 2.5);
  }
};
})(typeof window !== 'undefined' ? window : globalThis);
