/* Tehtud skriptiga rpg/inglise/tolge.js failist demo/rpg/loot5-eri.js. Ära muuda käsitsi. */
'use strict';
/* Taevaraud, 11. peatüki nelja nimega eseme eriväed (esemed: loot5.js). Abid tulevad failist loot-eri.js (L.eriabi), konksud on kirjas faili sim.js alguses.
   Paariline on loot-eri.js: see fail ainult lisab kirjeid. Iga vägi teeb täpselt seda, mida tema lause ütleb; lause iga poolt kontrollib f6-loot.js, osa „kellad“. */
(function (G) {
const R = G.RPG = G.RPG || {}, L = R.loot = R.loot || {}, E = R.eri = R.eri || {}; if (!L.eriabi) return;
const { m, oma, otse, boom, vagi } = L.eriabi, num = v => (typeof v === 'number' && isFinite(v) ? v : 0), VASK = '#ffd9a0';
/* Olendite nimed osastavas (L.teguTekst: „Tapa 12 savivormi“) */
if (L.OSASTAV) Object.assign(L.OSASTAV, { maaalune: 'Underlanders', kellalooja: 'bell-ringers', savivorm: 'Clay Moulds' });

/* Vanaema tila: kuues tabamus on kell. Seal, kus heli on näha (sim-kell.js), on see päris kella ring: kutsub pimedaid ja praotab savi, uimastab aga ainult tila ise */
const TILA = { iga: 6, r: 4, uim: 1 };
E.vanaematila = { kirjeldus: p => 'Every sixth hit rings like a bell: everyone within 4 m of the target takes ' + p[0] + '% of weapon damage and is stunned for 1 second. Underlanders and Clay Moulds hear it.',
  tabas(S, o, info, p) { if (oma(info)) return; const q = m(S, 'vanaematila'); q.n = num(q.n) + 1; if (q.n < TILA.iga) { S.puhver('vanaematila', 1e9, [], { max: TILA.iga - 1, sea: q.n, nimi: 'Clapper' }); return; } q.n = 0; S.puhver('vanaematila', 0); const { x, y } = o;
    S.hiljem(0, () => { const L = S.lahedal(x, y, TILA.r, 'kuri'); boom(S, x, y, TILA.r, p[0], 'raud', { touge: 1, varv: VASK }); for (const z of L) if (!z.surnud) S.staatus(z, 'uim', TILA.uim, undefined, S.me); if (R.kell && R.kell.kehtib && R.kell.kehtib(S)) S.heliRing(x, y, R.kell.R, S.me, null, .01); else S.fx({ k: 'laine', x, y, r: TILA.r, varv: VASK, t: .5 }); vagi(S, 'vanaematila'); }); },
  lopp(S) { S.puhver('vanaematila', 0); m(S, 'vanaematila').n = 0; } };

/* Kõrvataguse müts: kes enne tabamust ei teadnud, et sa siin oled. Magajad ja need pimedad, kes parajasti kuulatavad (sim-kell.js) */
const kurt = (S, o) => !o.surnud && (!o.arkvel || (o.def.pime && o.kuulatab > 0 && !!(R.kell && R.kell.kehtib && R.kell.kehtib(S))));
E.korvatagusemyts = { kirjeldus: p => 'Anyone who has not noticed you yet takes ' + p[0] + '% more damage from the first hit.',
  samm(S) { const q = m(S, 'korvatagusemyts'), H = q.h || (q.h = new Set()); H.clear(); for (const o of S.kurjad) if (kurt(S, o)) H.add(o.id); },
  tabas(S, o, info, p) { if (oma(info)) return; const q = m(S, 'korvatagusemyts'); if (!q.h || !q.h.delete(o.id)) return; otse(S, o, info.n * p[0] / 100, info.liik); vagi(S, 'korvatagusemyts'); },
  lopp(S) { const q = m(S, 'korvatagusemyts'); if (q.h) q.h.clear(); } };

/* Köstri käsikell: heliseb kaaslaste juures ise. A.kaasUim loeb sim-lahing.js (kahjusta) */
const KASI = { r: 3, uim: 1.5, cd: 6 };
E.kostrikell = { kirjeldus: p => 'While an enemy is within 3 m of one of your companions, a bell rings every 6 seconds: enemies within 3 m of you and your companions are stunned for 1.5 seconds. Companions hit stunned enemies ' + p[0] + '% harder.',
  arvuta(A, K, p) { A.kaasUim = num(A.kaasUim) + p[0]; },
  samm(S) {
    const q = m(S, 'kostrikell'); if (S.aeg < num(q.t) || S.me.surnud) return; q.t = S.aeg + .25; const T = new Set(), K = S.sobrad.filter(k => !k.surnud); let kaasas = 0; if (K.length < 2) return;
    for (const k of K) for (const o of S.lahedal(k.x, k.y, KASI.r, 'kuri')) if (o.arkvel && !o.peidus) { T.add(o); if (k !== S.me) kaasas = 1; } if (!kaasas) return;
    q.t = S.aeg + KASI.cd; for (const k of K) S.fx({ k: 'laine', x: k.x, y: k.y, r: KASI.r, varv: VASK, t: .4 }); for (const o of T) S.staatus(o, 'uim', KASI.uim, undefined, S.me); S.teata({ k: 'kell', id: null, x: S.me.x, y: S.me.y, kuri: 0 }); vagi(S, 'kostrikell');
  } };

/* Kahe leiva põll: teine leib tuleb 6 s hiljem. Kes vahepeal langeb või põlle seljast võtab, jääb sellest ilma */
const LEIB = { hiljem: 6, t: 1.2 };
E.kaheleivapoll = { kirjeldus: p => 'A life draught heals a second time 6 seconds later: ' + p[0] + '% of the first.',
  jook(S, liik, p) { if (liik !== 'elu') return; const q = m(S, 'kaheleivapoll'), j = S.me.joob; (q.l = q.l || []).push({ t: S.aeg + LEIB.hiljem, n: num(j.elu) * num(j.eluN) * p[0] / 100, on: LEIB.t }); S.puhver('kaheleivapoll', LEIB.hiljem, [], { nimi: 'Second Loaf' }); },
  samm(S, dt) {
    const q = m(S, 'kaheleivapoll'); if (!q.l || !q.l.length) return; if (S.me.surnud) { q.l.length = 0; return; }
    for (const z of q.l) { if (z.t > S.aeg) continue; if (z.on === LEIB.t) { S.fx({ k: 'sammas', x: S.me.x, y: S.me.y, h: 2, t: .6, varv: VASK }); vagi(S, 'kaheleivapoll'); } const a = Math.min(dt, z.on); z.on -= a; S.ravi(z.n * a / LEIB.t, 1); }
    q.l = q.l.filter(z => z.on > 1e-6);
  }, lopp(S) { m(S, 'kaheleivapoll').l = []; S.puhver('kaheleivapoll', 0); } };

if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(typeof window !== 'undefined' ? window : globalThis);
