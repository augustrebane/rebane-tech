'use strict';
/* Taevaraud, heli on näha (rpg/MAAILM5.md, „Uus võte"). Osa simulatsioonist, laetakse enne faili sim.js.
   REEGEL kehtib alal, millel on väli helid: 1. Asi väljaga kell: 1 (ala.obj) on kell: teda saab lüüa iga löögi, lasu ja oskusega, katki ta ei lähe.
     Löödud kellast läheb mööda maad RING (K.V m/s, kuni K.R m). Kuni K.LIGI m uimastab ta vaenlase K.UIM sekundiks, kaugemal kutsub pimedaid enda juurde ja äratab magajad. Seejärel võngub kell K.VAIB s ja häält ei tee.
     KAKS RINGI, mis lähevad vaenlasest üle K.VAHE s jooksul, löövad topelt: uim K.TOPELT korda pikem ja K.PRAGU_T s kahju K.PRAGU korda (o.pragu). Bossi ring ei uimasta, aga topelt ring praotab ka teda.
     VAENLASE RING (kes ≠ kangelane) ei uimasta: kui ta jõuab kangelaseni, teavad pimedad K.TEAB s, kus ta on (Z.teab), käivad K.KIIR ja löövad K.KIIRE korda kiiremini ning K.VALJU korda tugevamini. Kes parajasti põikab, seda ring ei leia.
     PIME (def.pime) ei näe. Ta teab ainult viimast heli: o.kuulis = { x, y, t, kell }. Kangelase löök kostab K.HOOP m, põige K.POIGE m, samm K.SAMM m. Kella heli on K.KUTSE s tugevam kui kangelase oma, aga löök talle endale pöörab ta kohe lööja poole.
       Vaikuses ta kuulatab (o.kuulatab = mitu sekundit): kahju K.KUULATAB korda ja ta kuuleb iga sekundiga K.KASV m kaugemale, seisjat poole vähem. Nii ei jää võitlus kunagi seisma.
   Ilma väljata helid ei muutu midagi: pime vaenlane on siis tavaline nägija.
   R.kell.kehtib(S) · S.kellLoo(b, kes) lööb kella b · S.heliRing(x, y, r, kes, asi, ligi) (ligi: kui kaugele ta uimastab, muidu K.LIGI) · S.heli(x, y, r, kell) paneb pimedad seda kuulma · R.kell.kuhu(S, o, s) → koht, mida pime sihib, või null · S.helid = teel olevad ringid mootorile: [{ x, y, r (praegu), max, kuri }]
   Teade { k: 'kell', id, x, y, kuri } iga kella hääle kohta. Kell võib ise vastata: b.heliseb(S, w, kes) kohe pärast lööki; w.leidis() siis, kui vaenlase ring kangelaseni jõuab.
   KOOS MÄNGIDES jookseb iga ring kõigis seadmetes: kes ta alustas, saadab teate 'e' (V.saada) ja teised kutsuvad S._koosRing. Oma koletisi uimastab, praotab ja kutsub iga seade ise. Vaenlase ring otsib igas seadmes selle seadme kangelast;
     kelleni ta jõudis, ütleb teistele teatega 'd' (sõber.teabT), sest pimedad võivad olla teise seadme omad. Kui kaks mängijat löövad sama kella YKS s jooksul, jääb kumbki oma ringi juurde. Sõbra löök ja põige kostavad sama kaugele nagu enda omad. */
(function (G) {
const R = G.RPG = G.RPG || {}, OSAD = R.simOsad = R.simOsad || {}, K = R.kell = R.kell || {}, H = Math.hypot;
Object.assign(K, { V: 11, R: 13, LIGI: 5, UIM: 1.4, VAIB: 5, VAHE: 1, TOPELT: 1.6, PRAGU: 1.4, PRAGU_T: 3, KUTSE: 3.5, TEAB: 6, HOOP: 6, POIGE: 3.5, SAMM: 2.2, KASV: 2.5, YKS: 1, KUULATAB: 1.3, KIIR: 1.3, KIIRE: 1.5, VALJU: 1.25, MAX: 24 });

K.kehtib = S => !!S.kaart.helid;
/* Kordaja kahjule: praguga ja kuulatav vaenlane */
K.kordaja = (S, o) => (o.pragu > S.aeg ? K.PRAGU : 1) * (o.kuulatab > .35 && !o.peidus ? K.KUULATAB : 1);
/* Kuhu pime läheb ja lööb. Käik: värske heli, siis kuulatamine. Tagastab { x, y, r } nagu siht või null (kuulatab). */
K.kuhu = (S, o, s) => {
  if (!K.kehtib(S)) return s; const T = S.aeg, Z = S._kellS; if (!(o.kuulis && o.kuulis.kell && T - o.kuulis.t < K.KUTSE)) { const m = teatud(S, o, Z, T); if (m) kuule(o, m.x, m.y, T, 0); }
  const q = o.kuulis; if (q && !q.kaidud) { o.kuulatab = 0; return q; }
  o.kuulatab = (o.kuulatab || 0) + S._dt; const d = S.d(o, s), r = K.SAMM + K.KASV * o.kuulatab; if (d < (H(s.kx || 0, s.ky || 0) > .8 ? r : r / 2)) { kuule(o, s.x, s.y, T, 0); o.kuulatab = 0; return o.kuulis; } return null;
};
const kuule = (o, x, y, t, kell) => { o.kuulis = { x, y, t, kell: kell ? 1 : 0, r: .3, kx: 0, ky: 0, kaidud: 0 }; };
/* Lähim kangelane, kelle kohta vaenlase ring on pimedatele öelnud, kus ta on */
const teatud = (S, o, Z, T) => { let m = Z && Z.teab > T && !S.me.surnud ? S.me : null, d = m ? S.d(o, m) : 1e9; for (const s of S.teised) if (s.teabT > T && !s.surnud && !s.eemal) { const q = S.d(o, s); if (q < d) { d = q; m = s; } } return m; };
const lahim = (S, o) => { let m = S.me, d = m.surnud ? 1e9 : S.d(o, m); for (const s of S.teised) if (!s.surnud && !s.eemal) { const q = S.d(o, s); if (q < d) { d = q; m = s; } } return m; };
const VAIKNE = { viga: 1, surm: 1, seis: 1, jooks: 1, liigu: 1 }, saada = (S, ...a) => { if (R.vari && R.vari.saada) R.vari.saada(S, ...a); }, r2 = v => Math.round(v * 100) / 100;
const jarg = S => S._kellS || (S._kellS = { teab: 0, tegu: null, syst: null, kellad: 0 });

OSAD.kell = {
  /* Asjast saab kell, mida saab lüüa */
  _kellaks(b, mitu) { b.onKell = 1; b.elu = b.eluMax = 1; b.vaikib = 0; b.sai = (S, q) => { S.kellLoo(q, S.me); return 0; }; if (!mitu) this._purus = this.obj.filter(q => q.elu > 0); },
  /* Iga samm (sim.js, _samm). Kus reeglit ei ole, on see üks võrdlus. */
  _kell(dt) {
    if (!K.kehtib(this)) return; const Z = jarg(this), me = this.me, T = this.aeg; if (!(this.samme % 15) || !Z.kellad) { Z.kellad = 1; let uus = 0; for (const b of this.obj) if (b.kell && !b.onKell) { uus = 1; this._kellaks(b, 1); } if (uus) this._purus = this.obj.filter(b => b.elu > 0); }
    if (!me.surnud) { if (me.tegu && me.tegu !== Z.tegu) this.heli(me.x, me.y, K.HOOP); if (me.syst && me.syst !== Z.syst) this.heli(me.x, me.y, K.POIGE); } Z.tegu = me.tegu; Z.syst = me.syst;
    let on = Z.teab > T ? 1 : 0; for (const s of this.teised) { if (s.surnud || s.eemal) continue; if (s.teabT > T) on = 1; const a = s.anim, teeb = a.kestus > 0 && !VAIKNE[a.n] ? a.n + s._ns : ''; if (teeb && teeb !== s._teeb) this.heli(s.x, s.y, a.n === 'poige' ? K.POIGE : K.HOOP); s._teeb = teeb; } if (on !== Z.on || on) { Z.on = on; for (const o of this.kurjad) if (o.def.pime && !o.nukk && !o.surnud && (o.kiirustab || 0) !== on) { o.kiirustab = on; o.piirK = on ? K.KIIR : 1; o.lyokHoog = on ? K.KIIRE : 1; if (on) { o.kahju0 = o.kahju; o.kahju *= K.VALJU; } else o.kahju = o.kahju0; } }
    const L = this.helid; if (!L || !L.length) return; let n = 0;
    for (const w of L) { const r0 = w.r; w.r = Math.min(w.max, r0 + K.V * dt); this._ringile_heli(w, r0); if (w.r < w.max) L[n++] = w; } L.length = n;
  },
  /* Ring liikus kauguselt r0 kauguseni w.r: keda ta sel sammul puudutas. Sein heli kinni ei pea. */
  _ringile_heli(w, r0) {
    const T = this.aeg, me = this.me, sees = o => { const d = H(o.x - w.x, o.y - w.y); return d >= r0 && d < w.r || (r0 === 0 && d === 0); };
    if (w.kuri) { if (!me.surnud && sees(me) && !(me.poikeT > 0 || me.syst)) { this._kellS.teab = T + K.TEAB; if (w.leidis) w.leidis(); saada(this, 'd', 1); this.teata({ k: 'kuuldud', x: me.x, y: me.y }); } }
    for (const o of this.kurjad) {
      if (o.surnud || !sees(o)) continue; if (!o.arkvel) { if (!o.boss && !o.def.kuju) this.arata(o); } if (o.def.pime) { const m = w.kuri ? lahim(this, o) : w; kuule(o, m.x, m.y, T, !w.kuri); } if (w.kuri || o.nukk) continue;
      const topelt = o.helinT > T - K.VAHE && o.helinNr !== w.nr; o.helinT = T; o.helinNr = w.nr; if (o.def.heliseb) o.def.heliseb(this, o, w, topelt);
      if (topelt) { o.pragu = T + K.PRAGU_T; this.fx({ k: 'sade', x: o.x, y: o.y, z: 1, n: 10, v: 3 }); } if (H(o.x - w.x, o.y - w.y) <= w.ligi && !o.boss && !o.peidus) { const t = K.UIM * (topelt ? K.TOPELT : 1); this._katkesta(o); this.staatus(o, 'uim', t, undefined, w.kes); }
    }
  },
  /* Kella löömine. Võnkuv kell häält ei tee. */
  kellLoo(b, kes) {
    if (!K.kehtib(this) || !b || b.vaikib > this.aeg) return false; b.vaikib = this.aeg + K.VAIB; b.loodT = this.aeg; const w = this.heliRing(b.x, b.y, K.R, kes, b); if (b.heliseb) b.heliseb(this, w, kes); return true;
  },
  heliRing(x, y, r, kes, b, ligi) {
    const kuri = kes && kes.kes === 'kuri' ? 1 : 0; saada(this, 'e', r2(x), r2(y), r, r2(ligi || K.LIGI), kuri, b && b.id ? b.id : kuri ? kes.vid : ''); return this._ring(x, y, r, kes, b, ligi, kuri);
  },
  /* Teises seadmes alanud ring. id: mis kell seda tegi (või ringi teinud koletise number) */
  _koosRing(s, x, y, r, ligi, kuri, id) {
    if (!K.kehtib(this)) return; const T = this.aeg, b = typeof id === 'string' && id ? this.obj.find(q => q.kell && q.id === id) : null; if (b && T - (b.loodT === undefined ? -9 : b.loodT) < K.YKS) return;
    const kes = kuri ? b && b.bossi ? this.kurjad.find(o => o.boss && o.t === b.bossi) || null : null : s; if (b) { x = b.x; y = b.y; b.vaikib = T + K.VAIB; b.loodT = T; } const w = this._ring(x, y, r, kes, b, ligi, kuri, 1); if (b && b.heliseb) b.heliseb(this, w, kes);
  },
  _ring(x, y, r, kes, b, ligi, kuri, vork) {
    const L = this.helid || (this.helid = []), k = this.koos; if (L.length >= K.MAX) L.shift(); const w = { x, y, r: 0, max: r, ligi: ligi || K.LIGI, kes, kuri, nr: this._id++ }; L.push(w); jarg(this);
    if (k) k.vait++; this.fx({ k: 'laine', x, y, r, t: r / K.V, varv: kuri ? '#c98a6a' : '#f2ecd8' }); if (k) k.vait--; this.teata({ k: 'kell', id: b ? b.id : null, x, y, kuri, sober: vork ? 1 : 0 }); return w;
  },
  /* Vaiksem heli kangelase tegevusest: pime pöördub sinna, kui kell teda just ei kutsu */
  heli(x, y, r, kell) {
    const T = this.aeg; for (const o of this.kurjad) { if (!o.def.pime || o.surnud || o.nukk || H(o.x - x, o.y - y) > r) continue; if (!o.arkvel) { this.arata(o); } const q = o.kuulis; if (!kell && q && q.kell && T - q.t < K.KUTSE) continue; kuule(o, x, y, T, kell); }
  }
};
/* Löök talle endale: nüüd teab ta, kus lööja on, ka siis, kui kell kutsus */
K.valus = (S, o, kes) => { if (K.kehtib(S) && kes && kes.x !== undefined) kuule(o, kes.x, kes.y, S.aeg, 0); };
})(typeof window !== 'undefined' ? window : globalThis);
