/* Tehtud skriptiga rpg/inglise/tolge.js failist demo/rpg/loot7-eri.js. Ära muuda käsitsi. */
'use strict';
/* Taevaraud, 13. peatüki nelja nimega eseme eriväed (esemed: loot7.js). Abid tulevad failist loot-eri.js (L.eriabi), konksud on kirjas faili sim.js alguses.
   Paariline on loot-eri.js: see fail ainult lisab kirjeid. Iga vägi teeb täpselt seda, mida tema lause ütleb; lause iga poolt kontrollib f6-loot.js, osa „tuuled“. */
(function (G) {
const R = G.RPG = G.RPG || {}, L = R.loot = R.loot || {}, E = R.eri = R.eri || {}, T = R.tuul = R.tuul || {}; if (!L.eriabi) return;
const { m, oma, otse, lyo, rk, vagi } = L.eriabi, H = Math.hypot, num = v => (typeof v === 'number' && isFinite(v) ? v : 0), AGAN = '#d9c48a';
/* Olendite nimed osastavas (L.teguTekst: „Tapa 15 koodimeest“) */
if (L.OSASTAV) Object.assign(L.OSASTAV, { jutukott: 'talebags', koodimees: 'flail men', labahull: 'sail-hulks' });
/* Kuhu siin puhub: tuulisel alal allatuult, mujal null */
const tuul = (S, x, y) => (S.tuul && T.suund ? T.suund(S, x, y) : null);

/* Koodivars: hoobid loetakse löökide, mitte tabamuste kaupa. Lendaja jälgitakse LEND s: kui sein või teine vastane tuleb ette, saab ta sama lisa veel korra */
const LEND = .45, TOUGE = 13;
E.koodivars = { kirjeldus: p => 'Every fourth hit deals ' + p[0] + '% more damage and pushes the enemy the way the wind blows (away from you where there is no wind). Whoever flies into something takes the same amount once more.',
  lyok(S) { const q = m(S, 'koodivars'); q.n = num(q.n) + 1; q.nr = S.aeg; q.on = q.n % 4 === 0; if (q.on) vagi(S, 'koodivars'); },
  tabas(S, o, info, p) {
    const q = m(S, 'koodivars'); if (oma(info) || info.osk || !q.on) return; const n = info.n * p[0] / 100; otse(S, o, n, info.liik); if (o.surnud || o.boss || (o.def && o.def.paigal)) return; const t = tuul(S, o.x, o.y), a = t === null ? Math.atan2(o.y - S.me.y, o.x - S.me.x) : t; S.fx({ k: 'sade', x: o.x, y: o.y, z: 1, n: 8, v: 3, varv: AGAN }); (q.l = q.l || []).push({ o, a, n, liik: info.liik, uus: 1, kuni: S.aeg + LEND });
  },
  samm(S) {
    const q = m(S, 'koodivars'); if (!q.l || !q.l.length) return;
    q.l = q.l.filter(z => { const o = z.o; if (o.surnud || S.aeg > z.kuni) return false; const c = Math.cos(z.a), s = Math.sin(z.a); if (z.uus) { z.uus = 0; if (!o.nukk) o.vx = o.vy = 0; S.touka(o, c, s, TOUGE); } let vastu = S.ruum.pikkus(o.x, o.y, z.a, o.r + .3, 2) < o.r + .25; if (!vastu) for (const k of S.lahedal(o.x, o.y, 2, 'kuri')) if (k !== o && !k.surnud) { const ex = k.x - o.x, ey = k.y - o.y, d = H(ex, ey); if (d < o.r + k.r + .12 && ex * c + ey * s > d * .5) { vastu = true; break; } } if (!vastu) return true; otse(S, o, z.n, z.liik); S.fx({ k: 'tolm', x: o.x, y: o.y, z: .5, r: .8 }); return false; });
  },
  lopp(S) { const q = m(S, 'koodivars'); q.l = []; q.n = 0; q.on = false; } };

/* Tuulelipp: tuuleta alal näitab kala sinna, kuhu sa viimati astusid. Suund loetakse lasu lennust, mitte sihist */
const SAMA = Math.cos(50 * Math.PI / 180);
E.tuulelipp = { kirjeldus: p => 'A shot that flies downwind deals ' + p[0] + '% more damage. Where there is no wind, it blows the way you last moved.',
  samm(S) { const me = S.me, q = m(S, 'tuulelipp'), v = H(num(me.kx), num(me.ky)); if (v > 1) { q.x = me.kx / v; q.y = me.ky / v; } },
  tabas(S, o, info, p) { if (oma(info) || !info.lask) return; const q = m(S, 'tuulelipp'), t = tuul(S, S.me.x, S.me.y), x = t === null ? num(q.x) : Math.cos(t), y = t === null ? num(q.y) : Math.sin(t), ex = o.x - S.me.x, ey = o.y - S.me.y, d = H(ex, ey); if (!(d > 0) || (ex * x + ey * y) / d < SAMA) return; otse(S, o, info.n * p[0] / 100, info.liik); if (S.aeg >= num(q.t)) { q.t = S.aeg + 2; vagi(S, 'tuulelipp'); } } };

/* Aganapeotäis */
const PEO = { cd: 9, r: 4, touge: 12, aegl: 1.5 };
E.aganapeotais = { kirjeldus: p => 'Every 9 seconds your next spell blows away the enemies within 4 m: ' + p[0] + '% of spell damage, and they are slowed for 1.5 seconds.',
  loits(S, osk, p) {
    const q = m(S, 'aganapeotais'), me = S.me; if (S.aeg < num(q.t) || me.surnud) return; const L2 = S.lahedal(me.x, me.y, PEO.r, 'kuri').filter(o => !o.surnud && !o.peidus && o.arkvel); if (!L2.length) return; q.t = S.aeg + PEO.cd; S.fx({ k: 'laine', x: me.x, y: me.y, r: PEO.r, varv: AGAN, t: .5 }); S.fx({ k: 'sade', x: me.x, y: me.y, z: 1, n: 24, v: 5, varv: AGAN }); vagi(S, 'aganapeotais');
    for (const o of L2) { lyo(S, o, rk(S, p[0], 'hing')); if (o.surnud) continue; const d = H(o.x - me.x, o.y - me.y) || 1; if (!o.boss) S.touka(o, (o.x - me.x) / d, (o.y - me.y) / d, PEO.touge); S.staatus(o, 'aegl', PEO.aegl, .4, me); }
  } };

/* Möldri põll: A.m.tuulekindel loevad sim-tuul.js (iil) ja S.touka (vastaste tõuked) */
const SUUR = .15, POLL = 3;
E.moldripoll = { kirjeldus: p => 'No hit or gust can push you from where you stand. If a single hit takes at least 15% of your life, you take ' + p[0] + '% less damage for 3 seconds.',
  arvuta(A) { A.m.tuulekindel = 1; },
  sai(S, kes, info, p) { if (!info || info.dot || !(num(info.n) >= S.me.eluMax * SUUR)) return; S.puhver('moldripoll', POLL, [['vahem', p[0]]], { nimi: 'A Puff of Flour' }); S.fx({ k: 'tolm', x: S.me.x, y: S.me.y, z: 1, r: 1.1 }); vagi(S, 'moldripoll'); },
  lopp(S) { S.puhver('moldripoll', 0); } };

if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(typeof window !== 'undefined' ? window : globalThis);
