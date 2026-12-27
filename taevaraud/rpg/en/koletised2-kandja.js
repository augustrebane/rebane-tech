/* Tehtud skriptiga rpg/inglise/tolge.js failist demo/rpg/koletised2-kandja.js. Ära muuda käsitsi. */
'use strict';
/* Taevaraud, teise saare 7. peatüki boss: Kirstukandja (vana Aadam). Kavand: rpg/MAAILM2.md, „Kirstukandja“.
   Paariline on koletised-bossid.js: see fail ainult lisab kirjeid tema tabelitesse ega muuda olemasolevaid. Põlvitamine, tõus ja viimane sõna on failis sim-vari.js, Pillimees ja ühised abid (R.koletised2.bossiabi) failis koletised2-bossid.js.
   RÜTM: kolm sammu (iga samm on hoiatusega ring), siis puhkab ta 1,4 s ja eest on kahju ×1,35. Ta ei jookse kunagi. Kirst katab selja: hoop selja tagant teeb ×.15 ja ajab ta raevu.
   VARI: kui kangelase vari on 0,5 s tema peal, paneb ta kirstu maha (o.ai.kirst = 'maas', liigutus eri): kahju ×1,5 igalt poolt ja ainult siis saab tulla sõna. Muidu on o.ai.kirst = 'seljas'.
   Haud väljaku keskel (kaardil asi villuhaud) on takistus ja tema tee keskpunkt: kaugemale kui KETT ta sellest ei lähe. Ilma hauata on keskpunkt tema enda koht. */
(function (G) {
const R = G.RPG = G.RPG || {}, KO = R.koletised = R.koletised || {}, V = R.vari = R.vari || {}, OSAD = R.simOsad = R.simOsad || {};
const { boss, vali, loob, utleb, LG, lubatud, ilmub, D } = R.koletised2.bossiabi, PI = Math.PI, TAU = PI * 2, H = Math.hypot, KAIB = 30, LASK = 2;
const vahe = (a, b) => { let d = (b - a) % TAU; if (d > PI) d -= TAU; if (d < -PI) d += TAU; return d; };
/* SAMM: sammu pikkus · PUHKAB: puhkus pärast kolmandat sammu · PEAL: nii kaua peab vari peal olema · MAAS: nii kaua on kirst maas · UUESTI: millal ta selle järgmine kord maha paneb (järkude kaupa) · RAEV: kui kaua ta pärast hoopi selga vihane on
   LAI: kirsturadade vahe · RADU: radu reas, neist VABU vabad · HOIATUS: radade hoiatus · LIUG: kirstu kiirus · TOMBAB: köie kiirus · POORE: kui kiiresti ta ennast koos kirstuga keerab (rad/s): kes ümber tema jookseb, lööb vastu kirstu */
const SAMM = 1.6, PUHKAB = 1.4, PEAL = .5, MAAS = 3.5, UUESTI = [12, 12, 9], RAEV = 8, KETT = 11.5, LAI = 1.9, RADU = 5, HOIATUS = 1.1, LIUG = 13, TOMBAB = 9, POORE = 3;
const VASTUS = '“Yes, in a moment,” says the Coffin Bearer and walks on.', SONA = 'Ott gets his shoulder under the other end of the coffin. “Let me,” he says. The old man does not look round. He feels it grow lighter.';
const KIRST = 'puusark';      // lasu nimi: selle järgi joonistab mootor libiseva kirstu
/* Kas hoop tuleb selja tagant (tagumine pool, 180°) */
const seljast = (o, kes) => !!kes && Math.abs(vahe(o.suund, Math.atan2(kes.y - o.y, kes.x - o.x))) > PI / 2;

boss('kandja', { n: 'The Coffin Bearer', liik: 'unetu', hingeline: 1, elu: 26, kahju: 4.8, kiirus: 1.7, r: .6, m: 1.2, kaitse: 1, vastu: { hing: 20 }, nimed: ['aadam'], arkanim: 'eri2', sonaLipp: 'kreet_teab', tasakaal: 40,
  vihje: 'Three steps, then he rests. Strike from the front while he rests: the coffin covers his back. In your shadow he sets the coffin down.',
  lyogid: {
    samm: { eel: .72, kestus: .74, kuju: 'ring', r: 2.2, hoiatus: 1, kahju: 1.25, touge: 5, keskelt: 1, torjumatu: 1, zet: 0, paus: 0, samm(S, o, t, dt) { const q = t.andmed; if (t.tehtud || !q) return; const p = Math.min(1, Math.max(0, t.t / t.eel - .15) / .85), e = p * p * (3 - 2 * p), u = q.e < 1 ? (e - q.e) / (1 - q.e) : 0; if (u > 0) { S.ruum.liiguta(o, (q.x - o.x) * u, (q.y - o.y) * u); q.e = e; } o.suund = S._poora(o.suund, q.a, POORE * dt); }, parast(S, o, t) { S.fx({ k: 'kolmsammu', x: t.oht.x, y: t.oht.y, r: t.oht.r }); } },
    /* Pöörab end ringi, kirst käib kaasa. Vaba on ainult kitsas kiil teisel pool teda. */
    poore: { n: 'eri2', eel: 1, kestus: 1.4, kuju: 'koonus', nurk: 270, r: 2.91, hoiatus: 1, kahju: 1.5, touge: 9, keskelt: 1, torjumatu: 1, zet: 0, cd: 5, paus: .2 },
    kutsub: { n: 'eri2', eel: .8, kestus: 1.3, cd: 30, zet: 0, paus: .2, f(S, o) { S._kirstuvalvajad(o); } },
    /* Kirstud libisevad ridamisi läbi väljaku: viiest rajast kaks on vabad */
    read: { n: 'seis', eel: .5, kestus: 2, cd: 10, zet: 0, kord: 1.5, paus: .2, f(S, o, t) { const a = V.suund(S) + Math.floor(S.rnd() * 4) * PI / 2, k = t.korda; for (let i = 0; i < 2; i++) S.hiljem(i * 1.15, () => S._kirsturida(o, t.siht, a, this.kord * k), o); } },
    /* Köis: kes ringi sisse jääb, selle tõmbab ta ligi (S._koisVeab), siis lööb kirst maha */
    kois: { n: 'eri2', eel: .5, kestus: 1.55, cd: 9, zet: 0, paus: .05, f(S, o, t) { const s = t.siht; S.hoog(o, { kuju: 'ring', x: s.x, y: s.y, r: 1.6, t: 1 }, .5 * t.korda, 'raud', { torjumatu: 1, staatus: [['kinni', .9]], parast: (S2, h) => S2._kois(o, h.x, h.y, .5) }); o.ai.kohe = 'maha'; } },
    maha: { eel: 1.3, kestus: 1.35, kuju: 'ring', r: 4.6, hoiatus: 1, kahju: 1.75, touge: 11, keskelt: 1, torjumatu: 1, zet: 0, cd: 6, paus: 0, parast(S, o) { S._kirstMaha(o, 2); } }
  },
  loo(S, o) {
    o.ai = { paus: 1, kirst: 'seljas', kt: 0, kcd: 0, peal: 0, raev: 0, sammud: 3, ara: 0 }; o.lyokHoog = 1; o.hyytud = o.kutsutud1 = o.polvili = o.argeb = o.tousnud = o.lopeb = o.eiTouse = o.viga = 0;
    for (const k of S.kurjad) if (k.isa === o.id && !k.surnud && !k.nukk) S.kaob(k); for (const n of S.olendid) if (n.npc === 'ott' && n.ilmus === o.id) n.peidus = 1;
  },
  jark(S, o, j) { const a = o.ai; a.kirst = 'seljas'; a.kt = 0; a.sammud = 0; a.puhkus = 0; a.kohe = j === 2 ? 'kutsub' : 'kois'; },
  sai: (S, o) => S._kandjaJark(o),
  murdus(S, o) { o.ai.sammud = o.ai.puhkus = 0; o.ai.kohe = null; },
  kaitseb(S, o, kes, kahju, info) {
    const a = o.ai, ots = !(info && info.dot); let k = 1; if (a.kirst === 'maas') k = 1.5; else if (!(o.murtud > 0) && ots && seljast(o, kes)) { k = .15; if (kes === S.me || kes.kes === 'sober') S._raev(o); } else if (a.puhkab) k = 1.35;
    return a.ara > 2 ? Math.min(k, .1) : k;
  },
  /* Iga samm igas seadmes: kes bossi ei juhi, loeb kirstu seisu liigutusest */
  igal(S, o, dt) { const a = o.ai; if (o.nukk) { const k = o.anim.n === 'eri' ? 'maas' : 'seljas'; if (k === 'maas' && a.kirst === 'seljas') S.fx({ k: 'kirstmaha', id: o.id, x: o.x, y: o.y, t: Math.max(.5, (o.anim.kestus || 2.3) - .3) }); a.kirst = k; } else S._kandja(o, dt); S._koisVeab(o, dt); S._ottKannab(o, dt); },
  /* Kutsutakse iga sammuga ainult selles seadmes, mis teda juhib */
  varjus(S, o, dt) {
    const a = o.ai; if (a.kirst === 'maas') { a.peal = 0; return; } a.peal = V.katab(S, o) ? (a.peal || 0) + dt : Math.max(0, (a.peal || 0) - dt * 2);
    if (a.peal < PEAL || a.kcd > 0 || o.polvili > 0 || o.murtud > 0 || o.viga > 0 || o.puutumatu > 0 || o.st.uim > 0 || o.ootab > 0) return; a.kcd = UUESTI[(o.jark || 1) - 1]; a.kordi = (a.kordi || 0) + 1; S._kirstMaha(o, MAAS); if (a.kordi % 2 && !o.eiTouse && lubatud(S, o)) S.teata({ k: 'opetus', id: o.t, oid: o.id });      // iga teine kord hüüab Ott, mida teha (R.lugu.bossid.kandja.opetus)
  },
  mote(S, o, dt, s) {
    const a = o.ai, j = o.jark, d = D(S, o, s); if (a.paus > 0) { a.paus -= dt; S.vaata(o, s.x, s.y, 2.5); return; }
    if (a.kohe) { const n = a.kohe; a.kohe = null; S._lyob(o, n); return; }
    if (a.sammud > 0) { a.sammud--; if (!a.sammud) a.puhkus = 1; S._astub(o, s); return; }
    if (a.puhkus) { a.puhkus = 0; a.puhkab = 1; S.alusta(o, 'seis', 0, PUHKAB, null, { kindel: 1, zet: 0, samm: (S2, q) => { S2.vaata(q, s.x, s.y, 1.5); }, lopp: (S2, q) => { q.ai.puhkab = 0; }, katkes: (S2, q) => { q.ai.puhkab = 0; } }); return; }
    const n = d < 14 ? vali(S, o, dt, s, [['poore', seljast(o, s) ? 20 : 7, d => d < 3.3], ['read', j > 1 ? 9 : 0, d => d > 1.5], ['kois', j > 2 ? 12 : 0, d => S.naeb(o, s)], ['maha', j > 2 ? 5 : 0, d => d < 3.6], ['kutsub', j === 2 && !S.kurjad.some(k => k.isa === o.id && !k.surnud) ? 8 : 0], ['edasi', 6]]) : 'edasi'; a.sammud = 3; if (n && n !== 'edasi') S._lyob(o, n);
  },
  sonaAeg: (S, o) => (o.nukk ? o.anim.n === 'eri' : o.ai.kirst === 'maas') && lubatud(S, o),
  sona(S, o) { o.eiTouse = 1; S.nimiMurrab(o, 8); o.ai.kirst = 'maas'; o.ai.kt = 8; o.ai.puhkab = 0; for (const k of S.kurjad) if (k.isa === o.id && !k.surnud && !k.nukk) { S._katkesta(k); k.viga = 3; S._anim(k, 'viga', 0, 3); } this.oeldud(S, o); V.saada(S, 's', o.vid); },
  oeldud(S, o) { const n = S._ottTuleb(o), q = LG(o.t).sona; S.teata({ k: 'sona', id: o.t, oid: o.id }); if (!(q && R.lugu.sona)) utleb(S, o, (q && q.tekst) || SONA, 'sona', 'ott', 'Ott', n && n.id); },      // R.lugu.sona: siis ütleb selle yl.js
  tousis(S, o) { if (o.nukk) return; const a = o.ai; a.kirst = 'seljas'; a.kt = 0; a.puhkab = a.puhkus = 0; a.sammud = 3; a.paus = .9; a.kohe = null; },
  hyya(S, o) { if (!o.kutsutud1) { this.vastab(S, o); V.saada(S, 'h', o.vid); } return false; },
  vastab(S, o) { o.kutsutud1 = 1; utleb(S, o, LG(o.t).tekstHyyd || VASTUS, 'hyyd'); }
});

OSAD.kandja = {
  /* Kellad: raev, kirst maas, millal ta selle jälle maha paneb */
  _kandja(o, dt) {
    const a = o.ai; if (o.surnud || !o.arkvel) return; if (!a.kirst) Object.assign(a, { kirst: 'seljas', kt: 0, kcd: 4, sammud: 3 }); this._kaugel(o, dt);      // seade sai ta just enda juhtida: alustab sammudest
    this._kandjaJark(o);
    if (a.kcd > 0) a.kcd -= dt; if (a.raev > 0 && (a.raev -= dt) <= 0) o.lyokHoog = 1; if (a.kirst === 'maas' && !(o.polvili > 0) && (a.kt -= dt) <= 0) { a.kirst = 'seljas'; if (o.tegu && o.tegu.kirst) o.tegu = null; a.sammud = 3; a.paus = .25; a.kohe = null; }
  },
  /* Järk vahetub elu järgi, üks korraga. Viimase sõna kaheksa sekundit see ei katkesta: siis alles pärast seda. */
  _kandjaJark(o) { const J = o.def.jargud, a = o.ai; if (o.surnud || o.nukk || o.polvili > 0 || (o.eiTouse && o.murtud > 0) || a.jt > this.aeg || o.jark - 1 >= J.length || !(o.elu / o.eluMax < J[o.jark - 1])) return; o.jark++; this.uusJark(o); a.jt = this.aeg + 1.5; },
  _lyob(o, n, v) { const s = o.suund, t = loob(this, o, n, Object.assign({ korda: o.ai.raev > 0 ? 1.25 : 1 }, v)); o.suund = s; if (t && n !== 'samm') { const vana = t.samm; t.samm = (S, q, z, dt) => { q.suund = S._poora(q.suund, z.suund, POORE * dt); return vana(S, q, z, dt); }; } return t; },      // keerab ennast aeglaselt, mitte hetkega
  /* Hoop vastu kirstu ajab ta 8 s raevu: lööb kõvemini ja astub kiiremini */
  _raev(o) { const a = o.ai; if (!(a.raev > 0)) { o.lyokHoog = 1.25; this.fx({ k: 'laine', x: o.x, y: o.y, r: 2.4, t: .4, varv: '#ff5a3c' }); this.fx({ k: 'raputus', v: .25 }); } a.raev = RAEV; },
  /* Väljaku keskpunkt: haud, mille ümber ta käib */
  _haud(o) { if (o._haud) return o._haud; let b = null, bd = 14; for (const L of [this.kaart.asjad, this.obj]) for (const q of L || []) if (/^villuhaud/.test(q.p || '')) { const d = H(q.x - o.kodu.x, q.y - o.kodu.y); if (d < bd) { bd = d; b = q; } } return (o._haud = b ? { x: b.x, y: b.y } : { x: o.kodu.x, y: o.kodu.y }); },
  /* Üks samm: sihi poole ümber haua. Kes on ketist väljas, selle poole ta ei lähe, vaid käib oma ringi edasi. */
  _astub(o, s) {
    const h = this._haud(o), r = this.ruum; let x = s.x, y = s.y, l = SAMM; const k = H(x - h.x, y - h.y); if (k > KETT + 2.5) { const a = Math.atan2(o.y - h.y, o.x - h.x) + .9; x = h.x + Math.cos(a) * 4.5; y = h.y + Math.sin(a) * 4.5; } else { if (k > KETT) { x = h.x + (x - h.x) * KETT / k; y = h.y + (y - h.y) * KETT / k; } l = Math.min(l, Math.max(0, this.d(o, s) - 1)); }
    if (!r.otse(o.x, o.y, x, y, .5, KAIB)) { const T = r.tee(o.x, o.y, x, y, KAIB, .5), p = T && T.find(q => H(q.x - o.x, q.y - o.y) > .5); if (p) { x = p.x; y = p.y; } }
    const a = Math.atan2(y - o.y, x - o.x), v = Math.max(0, Math.min(l, H(x - o.x, y - o.y), r.pikkus(o.x, o.y, a, l + .6, KAIB) - .6)), q = { x: o.x + Math.cos(a) * v, y: o.y + Math.sin(a) * v, a, e: 0 }; this._lyob(o, 'samm', { suund: a, x: q.x, y: q.y, andmed: q });
  },
  /* Paneb kirstu maha t sekundiks */
  _kirstMaha(o, t) { const a = o.ai; this._katkesta(o); a.kirst = 'maas'; a.kt = t; a.peal = 0; a.puhkab = a.puhkus = a.sammud = 0; a.kohe = null; this.alusta(o, 'eri', .3, t + .3, null, { kindel: 1, zet: 0, kirst: 1 }); this.fx({ k: 'kirstmaha', id: o.id, x: o.x, y: o.y, t }); },
  _kois(o, x, y, t) { this.fx({ k: 'kiir', x: o.x, y: o.y, z: 1.1, x2: x, y2: y, z2: .7, w: .12, t, varv: '#c9b083' }); },
  /* Köis veab: igas seadmes ainult selle oma kangelast. Põige rebib lahti (nagu iga kinnijäämise). */
  _koisVeab(o, dt) {
    const me = this.me, k = me.stt.kinni; if (!(me.st.kinni > 0) || !k || k.kes !== o || me.surnud || me.syst || me.puutumatu > 0) return; const d = this.d(o, me); if (d > 14 || d < 2.2 || !this.naeb(o, me)) return;
    const v = Math.min(TOMBAB * dt, d - 2.2) / d; this.ruum.liiguta(me, (o.x - me.x) * v, (o.y - me.y) * v); if (!(this._koisT > this.aeg)) { this._koisT = this.aeg + .12; this._kois(o, me.x, me.y, .16); }
  },
  /* Üks rida: viis rada sihi ümber suunas a, kaks on vabad (keskmine ei ole). Hoiatus on maas üle sekundi, siis libisevad kirstud läbi. Üks rida tabab ühe korra. */
  _kirsturida(o, s, a, korda) {
    const c = Math.cos(a), n = Math.sin(a), vabad = [0, 1, 3, 4]; vabad.splice(Math.floor(this.rnd() * 4), 1); vabad.splice(Math.floor(this.rnd() * 3), 1); const rida = this._id++;      // kaks jääb kinni, keskmine lisaks
    for (const i of vabad.concat(2)) {
      const x0 = s.x - n * (i - 2) * LAI, y0 = s.y + c * (i - 2) * LAI; if (!this.ruum.vaba(x0, y0, LASK)) continue; const t = Math.max(0, this.ruum.pikkus(x0, y0, a + PI, 9, LASK) - .7), x = x0 - c * t, y = y0 - n * t, l = t + this.ruum.pikkus(x0, y0, a, 8, LASK); if (l < 3) continue;
      this.hoog(o, { kuju: 'riba', x, y, suund: a, l, w: 1.4, t: HOIATUS }, 0, null, { parast: () => this.lase({ k: KIRST, x, y, z: .35, suund: a, r: .6, kiirus: LIUG, ulatus: l, labi: 99, rida, kes: o, kahju: () => this.kolKahju(o, korda, 'raud'), info: { touge: 9, torjumatu: 1, kaugelt: 1 } }) });
    }
  },
  /* Kaks valvajat tulevad appi, kumbki oma kirstu juurest */
  _kirstuvalvajad(o) {
    const t = ['kirstuvalvaja', 'sulevaht', 'unetu'].find(q => KO[q]), L = this.kurjad.filter(k => k.isa === o.id && !k.surnud), n = 2 + (this.hulk > 2 ? 1 : 0), h = this._haud(o), a0 = Math.atan2(o.y - h.y, o.x - h.x);
    for (let i = L.length; i < n; i++) { const a = a0 + (i % 2 ? -1 : 1) * (1.1 + (i >> 1)); let p = null; for (const r of [5.5, 4, 2.5]) if (!p) { const q = this.ruum.lahivaba(h.x + Math.cos(a) * r, h.y + Math.sin(a) * r, KAIB, 4); if (q && this.ruum.naeb(o.x, o.y, q.x, q.y)) p = q; } if (!p) continue; const k = this.loo(t, p.x, p.y, { arkvel: true, tase: o.tase }); if (!k) continue; k.kutsutud = 1; k.isa = o.id; k.elu = k.eluMax *= .7; k.kahju *= .8; this.fx({ k: 'tolm', x: p.x, y: p.y, z: .3, r: 1 }); }
  },
  /* Ott ilmub kirstu teise otsa juurde ja läheb siis selle alla: edasi käib ta kandja taga */
  _ottTuleb(o) { return (this._ott = ilmub(this, o, 'ott', 'Ott', () => ({ x: o.x - Math.cos(o.suund) * 2.6, y: o.y - Math.sin(o.suund) * 2.6 }))); },
  _ottKannab(o, dt) {
    const n = this._ott; if (!n || !o.eiTouse || n.peidus) return; const x = o.x - Math.cos(o.suund) * 1.35 - n.x, y = o.y - Math.sin(o.suund) * 1.35 - n.y, d = H(x, y), v = Math.min(d, 3 * dt), k = d > .12; if (k) { n.x += x / d * v; n.y += y / d * v; } n.suund = this._poora(n.suund, Math.atan2(o.y - n.y, o.x - n.x), 6 * dt); if ((n.anim.n === 'liigu') !== k) this._anim(n, k ? 'liigu' : 'seis');
  }
};
if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(typeof window !== 'undefined' ? window : globalThis);
