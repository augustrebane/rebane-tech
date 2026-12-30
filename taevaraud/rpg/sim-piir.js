'use strict';
/* Taevaraud, õnnetus ja piir (rpg/MAAILM4.md, „Uus võte"). Osa simulatsioonist, laetakse enne faili sim.js.
   REEGEL kehtib alal, millel on väli lapid: { ruut: Uint8Array(w * h) }, ruudu väärtus on lapi number 1, 2, … (0 = piirist väljas, sinna kuju ei jää). Asi väljaga kuju: 1 (ala.obj) on õlgkuju.
     Kus kuju on, sellel lapil on ÕNNETUS: vaenlane lööb P.KAHJU ja liigub P.KIIRUS korda, sina teed P.MINA korda kahju. Loeb see, kus lööja ise seisab.
     KANDMINE: „Kasuta" võtab sülle ja paneb maha. Kandja liigub P.KANNAB korda, lüüa ega oskusi kasutada ei saa, lähedal olijad (P.NAEB m) tulevad tema kallale.
     PÕIGE paiskab kuju P.VISE m edasi, kangelane ise astub ainult sammu. Tugev hoop (üle P.HOOP elust) lööb kuju käest.
     ÜLE PIIRI: õnnetus kolib kohe kuju lapile. Lapp, millelt ta lahkus, on P.KERGE_T s kerge: seal teed sina P.KERGE korda kahju. Kerge on lapp ainult siis, kui õnnetus oli seal enne vähemalt P.ISTUB s (muidu tasuks kuju edasi-tagasi loopida).
     TULI teeb maas seisva kuju P.KUUM s hõõguvaks: õnnetus on siis kõigil lappidel. Kuju ära ei põle.
     Koletis väljaga def.omalapp ei astu omalt lapilt ise kunagi välja; hoop võib ta välja lüüa (o.ai.vooras).
     KODU: kujul võib olla oma maa (asja väli kodu = lapi number). Kui ta seal maha pannakse, on ta kodus (q.kodus): õnnetust ta enam ei tee, üles ei võta teda keegi ja teele läheb sündmus { k: 'kuju', id }.
   Ilma väljata lapid ei muutu midagi.
   R.piir.kehtib(S) · lapp(S, x, y) → number · olek(S, lapp) → 'halb' | 'kerge' | '' · S.kujud = kujud (asjad): { x, y, kandja, kuum, lapp, lend, tuli (lapp, millelt kangelane ta viimati üles võttis) }
   S.votaKuju(o, q) · S.paneKuju(o, a, m) (a, m: kukub m meetri kaugusele suunas a) · S.syytaKuju(q) · olendi väljad: o.kannab, o.piirK (kiiruse kordaja), o.piirD (löögi kordaja)
   Teade { k: 'piir', olek } tuleb siis, kui kangelase lapi olek muutub.
   KOOS MÄNGIDES on kuju ühine: kandja seisu (süles, maas, lendab, kodus) ütleb see seade, kes teda kannab või viimati puudutas (koos.js, jaotis „Õlgkuju“). Lapid ja õnnetuse arvutab igaüks ise. */
(function (G) {
const R = G.RPG = G.RPG || {}, OSAD = R.simOsad = R.simOsad || {}, P = R.piir = R.piir || {}, H = Math.hypot, KAIB = 30;
Object.assign(P, { KAHJU: 1.3, KIIRUS: 1.15, MINA: .75, KANNAB: .75, NAEB: 9, VISE: 3, HOOP: .12, KERGE: 1.15, KERGE_T: 10, ISTUB: 4, KUUM: 6, LENDAB: 10, VABA: 4, HIRM: 10 });

P.kehtib = S => !!(S.kaart.lapid && S.kaart.lapid.ruut);
P.lapp = (S, x, y) => { const a = S.kaart, L = a.lapid; return L && x >= 0 && y >= 0 && x < a.w && y < a.h ? L.ruut[Math.floor(y) * a.w + Math.floor(x)] || 0 : 0; };
P.olek = (S, l) => { const Z = S._piirS; if (!Z || !l) return ''; return Z.koik || Z.halb.has(l) ? 'halb' : Z.kerge.get(l) > S.aeg ? 'kerge' : ''; };

OSAD.piir = {
  /* Iga samm (sim.js, _samm). Kus reeglit ei ole, on see üks võrdlus. */
  _piir(dt) {
    if (!P.kehtib(this)) return; const Z = this._piirS || this._piiriAlgus(), me = this.me, T = this.aeg; let koik = 0; if (!(this.samme % 15)) for (const b of this.obj) if (b.kuju && !b.peidus && !this.kujud.includes(b)) { this.kujud.push(b); this._kujuks(b); }      // kuju, mille lugu teeb kantavaks alles siin olles
    for (const q of this.kujud) {
      const o = q.kandja, minu = !this.koos || this.koos.kujuMinu(q); if (o) { if (minu && (o.surnud || o.kannab !== q || (o.kes === 'kuri' && !o.arkvel) || H(o.x - q.kx, o.y - q.ky) > 2.5)) this._lahti(q); else { q.kx = o.x; q.ky = o.y; q.x = o.x; q.y = o.y; } }      // kes langeb, läheb koju või kutsutakse mujale, jätab kuju sinna, kus see viimati oli
      if (q.lend) this._kujuLend(q, dt, minu); if (q.kuum > 0) { q.kuum -= dt; koik = 1; } const l = P.lapp(this, q.x, q.y); if (l) q.lapp = l; if (q.kodu && !q.kodus && q.lapp === q.kodu && !q.kandja && !q.lend && minu) this._kujuKoju(q);
    }
    Z.koik = koik; const uus = new Set(); for (const q of this.kujud) if (q.lapp && !q.kodus) uus.add(q.lapp);
    for (const l of Z.halb.keys()) if (!uus.has(l)) { if (T - Z.halb.get(l) >= P.ISTUB) Z.kerge.set(l, T + P.KERGE_T); Z.halb.delete(l); } for (const l of uus) if (!Z.halb.has(l)) { Z.halb.set(l, T); Z.kerge.delete(l); }
    for (const o of this.kurjad) { if (o.surnud) continue; if (o.def.omalapp && !o.nukk) this._omalapp(o); const h = P.olek(this, P.lapp(this, o.x, o.y)) === 'halb'; o.piirK = h ? P.KIIRUS : 1; o.piirD = h ? P.KAHJU : 1; }
    if (this.koos) this._ringid(); const s = P.olek(this, P.lapp(this, me.x, me.y)); me.piirM = s === 'halb' ? P.MINA : s ? P.KERGE : 1; if (s !== Z.olek) { Z.olek = s; this.teata({ k: 'piir', olek: s }); }
    if (!(this.samme % 6)) { if (me.kannab) this._peibutab(me); if (this.koos) for (const s of this.teised) if (s.kannab && !s.surnud && !s.eemal) this._peibutab(s); }
  },
  /* Alguses on kuju oma kohal juba ammu seisnud: esimene äraviimine teeb lapi kohe kergeks */
  _piiriAlgus() { this.kujud = this.obj.filter(b => b.kuju && !b.peidus); for (const q of this.kujud) this._kujuks(q); return (this._piirS = { halb: new Map(this.kujud.filter(q => q.lapp && !q.kodus).map(q => [q.lapp, -P.ISTUB])), kerge: new Map(), koik: 0, olek: '' }); },
  _kujuKoju(q, vork) { q.kodus = 1; q.kuum = 0; q.tegu = ''; q.silt = ''; this.fx({ k: 'laine', x: q.x, y: q.y, r: 4, t: .8, varv: '#e8d9a0' }); this.teata({ k: 'kuju', id: q.id }); if (!vork) this._kujuTeata(q); },
  /* Kuju seis muutus siin seadmes: koos mängides peavad teised seda teadma */
  _kujuTeata(q) { if (this.koos) this.koos.kuju(q); },
  /* Asi, mida löök puudutab (tuli!), aga mis katki ei lähe ja mida sihtimine ise ei vali */
  _kujuks(q) { q.elu = q.eluMax = 1; q.eiSihi = 1; q.tegu = q.kodus ? '' : 'kuju'; q.kandja = q.lend = null; q.kuum = q.vaba = 0; q.lapp = P.lapp(this, q.x, q.y); this._purus = this.obj.filter(b => b.elu > 0); if (this.koos) this.koos.kujuUus(q); },
  /* Kes kuju kannab, selle poole tulevad kõik */
  _peibutab(me) { for (const o of this.kurjad) { if (o.surnud || o.nukk || o.boss || this.d(o, me) > P.NAEB || o.def.kuju) continue; if (!o.arkvel) { if (this.naeb(o, me)) this.arata(o, me); } else if (o.siht !== me && !(o.siht && o.siht.kannab) && !(me.varjus > 0)) { o.siht = me; o.sihtT = 1; } } },
  /* „Kasuta" kuju juures: sülle või maha. Maha pannakse enda ette, mitte jalgade peale; üle piiri ta nii ei lähe */
  _kujuKasuta(q) {
    const me = this.me; if (q.kandja === me) { const x = me.x + Math.cos(me.suund) * .75, y = me.y + Math.sin(me.suund) * .75, ees = this.ruum.otse(me.x, me.y, x, y, .3, KAIB) && P.lapp(this, x, y) === P.lapp(this, me.x, me.y); this.paneKuju(me); if (ees) { q.x = x; q.y = y; this._kujuTeata(q); } return true; } if (q.kandja || q.lend || me.kannab || me.syst) return false; return this.votaKuju(me, q);
  },
  votaKuju(o, q) {
    if (!q || q.kodus || q.kandja || q.lend || o.kannab || o.surnud) return false; q.kandja = o; o.kannab = q; q.olek = 'syles'; q.kx = q.x = o.x; q.ky = q.y = o.y; q.tuli = o.kes === 'kuri' ? undefined : P.lapp(this, o.x, o.y); if (o === this.me) { this._katkesta(o); o.puhverOsk = null; } else o.oluline = 1;
    this.fx({ k: 'tolm', x: o.x, y: o.y, z: .4, r: .5 }); this.teata({ k: 'objekt', id: q.id, tegu: 'sylle', p: q.p, olek: null }); this._kujuTeata(q); return true;
  },
  _lahti(q) { const o = q.kandja; q.kandja = null; q.olek = 'seisab'; if (o) { if (o.kannab === q) o.kannab = null; if (o !== this.me) o.oluline = 0; } q.vaba = this.aeg + P.VABA; this.teata({ k: 'objekt', id: q.id, tegu: 'maha', p: q.p, olek: null }); this._kujuTeata(q); },
  paneKuju(o, a, m) { const q = o.kannab; if (!q) return null; q.x = o.x; q.y = o.y; this._lahti(q); if (m > 0) { q.lend = { a, m }; this._kujuTeata(q); } else this.fx({ k: 'tolm', x: q.x, y: q.y, z: .1, r: .5 }); return q; },
  /* Lendab mööda maad kuni seina või piirist väljani */
  _kujuLend(q, dt, minu) {
    const l = q.lend, s = Math.min(l.m, P.LENDAB * dt), x = q.x + Math.cos(l.a) * s, y = q.y + Math.sin(l.a) * s; l.m -= s; const ok = this.ruum.otse(q.x, q.y, x, y, .3, KAIB) && this.ruum.vaba(x, y, KAIB) && P.lapp(this, x, y) || l.lopp; if (ok) { q.x = x; q.y = y; }
    if (!ok || l.m <= 1e-6) { q.lend = null; if (l.lopp) { q.x = l.lopp[0]; q.y = l.lopp[1]; } this.fx({ k: 'tolm', x: q.x, y: q.y, z: .1, r: .7 }); if (minu) this._kujuTeata(q); if (l.koju) this._kujuKoju(q, 1); }      // lopp: koht, kuhu ta viskaja seadmes kukkus
  },
  syytaKuju(q, vork) { if (q.kodus || q.kandja || q.lend) return; if (this.koos && !vork && !(q.kuum > P.KUUM - 1)) this.koos.side.teata('kujutuli', q.id); if (!(q.kuum > 0)) this.fx({ k: 'laine', x: q.x, y: q.y, r: 3, t: .5, varv: '#ff9a4a' }); q.kuum = P.KUUM; },
  /* Löök puudutas kuju: ainult tuli teeb midagi (vähemalt pool löögist) */
  _kujuLook(q, kahju) { let n = 0; for (const l in kahju) n += kahju[l] > 0 ? kahju[l] : 0; if (n > 0 && kahju.tuli >= n / 2) this.syytaKuju(q); return 0; },
  /* Oma lapi vaht: ise ta üle piiri ei lähe, hoobiga saab välja lüüa */
  _omalapp(o) {
    const a = o.ai; if (!a.lapp || !o.arkvel) return; if (P.lapp(this, o.x, o.y) === a.lapp) { a.hx = o.x; a.hy = o.y; if (a.vooras) { a.vooras = 0; if (o.def.kodus) o.def.kodus(this, o); } return; }
    if (a.vooras || a.hx === undefined) return; if (H(o.vx, o.vy) > .8 || o.syst) { a.vooras = 1; if (o.def.valjas) o.def.valjas(this, o); } else { o.x = a.hx; o.y = a.hy; o.kx = o.ky = 0; }
  }
};
/* Soovitud samm ei vii üle piiri: libiseb mööda piiri või jääb seisma näoga sihi poole. Kutsub koletise mote pärast liikumise valimist. */
P.hoia = (S, o, s) => {
  const l = H(o.lx, o.ly), L = o.ai.lapp; if (l < .01) return; const e = Math.max(.45, o.kiirus * o.hoog * .28), on = (x, y) => P.lapp(S, x, y) === L; if (on(o.x + o.lx / l * e, o.y + o.ly / l * e)) return;
  const sx = Math.sign(o.lx) * e, sy = Math.sign(o.ly) * e; if (Math.abs(o.lx) > l * .4 && on(o.x + sx, o.y)) o.ly = 0; else if (Math.abs(o.ly) > l * .4 && on(o.x, o.y + sy)) o.lx = 0; else { o.lx = o.ly = o.kp = 0; S.vaata(o, s.x, s.y, 7); }
};
})(typeof window !== 'undefined' ? window : globalThis);
