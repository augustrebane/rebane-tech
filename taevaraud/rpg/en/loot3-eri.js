/* Tehtud skriptiga rpg/inglise/tolge.js failist demo/rpg/loot3-eri.js. Ära muuda käsitsi. */
'use strict';
/* Taevaraud, 9. peatüki nelja nimega eseme eriväed (esemed: loot3.js). Abid tulevad failist loot-eri.js (L.eriabi), konksud on kirjas faili sim.js alguses.
   Paariline on loot-eri.js: see fail ainult lisab kirjeid. Iga vägi teeb täpselt seda, mida tema lause ütleb; lause iga poolt kontrollib f6-loot.js, osa „lumi“. */
(function (G) {
const R = G.RPG = G.RPG || {}, L = R.loot = R.loot || {}, E = R.eri = R.eri || {}; if (!L.eriabi) return;
const { m, rk, oma, lyo, boom, vagi, iga } = L.eriabi, H = Math.hypot, num = v => (typeof v === 'number' && isFinite(v) ? v : 0), JAA = '#cfe6ff';
const jaata = (S, x, y, r, t) => { for (const o of S.lahedal(x, y, r, 'kuri')) if (!o.surnud) S.staatus(o, 'jaat', t, 1, S.me); };

/* Uksepuu: sama, mida teeb härmatanu, ainult sinu kasuks. Lüüa tohib, kõndida mitte; saadud kihid jäävad ka kõndides alles */
const harm = (S, q) => S.puhver('uksepuu', q.n ? 1e9 : 0, [], { max: 3, sea: q.n, nimi: 'Rime' });
E.uksepuu = { kirjeldus: p => 'While you are not walking, rime covers you: one layer a second, up to three. A blow breaks one layer and deals ' + p[0] + '% less damage. Every third broken layer freezes everything within 3 m for 1.2 seconds and deals ' + p[1] + '% of weapon damage as cold.',
  samm(S, dt) { const q = m(S, 'uksepuu'), me = S.me; if (me.surnud) { if (q.n) { q.n = 0; harm(S, q); } q.t = q.murd = 0; return; } if (num(q.n) > 2 || me.syst || H(num(me.kx), num(me.ky)) > .35) { q.t = 0; return; } q.t = num(q.t) + dt; if (q.t < 1) return; q.t = 0; q.n = num(q.n) + 1; harm(S, q); },
  sai(S, kes, info, p) {
    const q = m(S, 'uksepuu'), me = S.me; if (info.dot || !(info.n > 0) || !q.n) return; info.n *= 1 - p[0] / 100; if (info.n < me.elu) info.surmav = 0; q.n--; harm(S, q); S.fx({ k: 'sade', x: me.x, y: me.y, z: 1, n: 6, v: 2.4, varv: JAA }); q.murd = num(q.murd) + 1; if (q.murd < 3) return; q.murd = 0;
    S.hiljem(0, () => { if (me.surnud) return; boom(S, me.x, me.y, 3, p[1], 'kylm'); jaata(S, me.x, me.y, 3, 1.2); vagi(S, 'uksepuu'); });
  }, lopp(S) { S.puhver('uksepuu', 0); const q = m(S, 'uksepuu'); q.n = q.t = q.murd = 0; } };

/* Raja lõpp: põige katkestab sinu raja, aga tabatute omad jäävad. Vägi läheb ühelt teisele lähima kaupa */
E.rajalopp = { kirjeldus: p => 'An enemy you hit leaves a track for 6 seconds. After a dodge your next hit runs on along the tracks: up to four enemies take ' + p[1] + '% of weapon damage.',
  poige(S) { m(S, 'rajalopp').kuni = S.aeg + 4; S.puhver('rajalopp', 4, [], { nimi: 'On the trail' }); },
  tabas(S, o, info, p) {
    if (oma(info)) return; const q = m(S, 'rajalopp'); q.l = (q.l || []).filter(z => z.o !== o && !z.o.surnud && !z.o.kaob && S.aeg - z.t < 6); q.l.push({ o, t: S.aeg }); if (!(q.kuni > S.aeg)) return; q.kuni = 0; S.puhver('rajalopp', 0);
    const jarg = [], V = q.l.map(z => z.o).filter(z => H(z.x - S.me.x, z.y - S.me.y) < 16); let e = o; while (V.length && jarg.length < p[0]) { V.sort((a, b) => H(a.x - e.x, a.y - e.y) - H(b.x - e.x, b.y - e.y)); e = V.shift(); jarg.push(e); }
    S.hiljem(0, () => { let a = S.me; for (const z of jarg) { if (z.surnud) continue; S.fx({ k: 'kiir', x: a.x, y: a.y, z: .25, x2: z.x, y2: z.y, z2: .25, w: .07, t: .4, varv: JAA }); lyo(S, z, rk(S, p[1])); a = z; } }); vagi(S, 'rajalopp');
  }, lopp(S) { S.puhver('rajalopp', 0); const q = m(S, 'rajalopp'); q.l = []; q.kuni = 0; } };

/* Sälgukepp: sälgud jäävad alles, kuni kepp on käes. Üks loits, mis tabab mitut, lõikab iga tabatu eest ühe */
const SALKE = 17;
E.salgukepp = { kirjeldus: p => 'Every hit cuts a notch in the staff. The seventeenth knocks a hole in the ice: ' + p[0] + '% of weapon damage as cold within 3.5 m, and enemies freeze for 1.5 seconds.',
  tabas(S, o, info, p) { if (oma(info)) return; const q = m(S, 'salgukepp'); q.n = num(q.n) + 1; if (q.n < SALKE) { S.puhver('salgukepp', 1e9, [], { max: SALKE, sea: q.n, nimi: 'Notches' }); return; } q.n = 0; S.puhver('salgukepp', 0); const { x, y } = o; S.hiljem(0, () => { boom(S, x, y, 3.5, p[0], 'kylm'); jaata(S, x, y, 3.5, 1.5); vagi(S, 'salgukepp'); }); },
  lopp(S) { S.puhver('salgukepp', 0); m(S, 'salgukepp').n = 0; } };

/* Elli sall: uks jääb sinna, kus see lahti läks. Kes valgusest välja astub, jääb ukse taha */
E.ellisall = { kirjeldus: p => 'When your life falls below 35%, a door opens beside you for 5 seconds. In its light, within 3 m, you take ' + p[0] + '% less damage and regain ' + p[1] + '% of your life every second. Once every 45 seconds.',
  samm(S, dt, p) {
    const q = m(S, 'ellisall'), me = S.me; if (me.surnud) { if (q.uks) { q.uks.otsas = 1; q.uks = null; } return; }
    if (!q.uks && me.elu < me.eluMax * .35 && S.aeg >= num(q.t) && !S.kaart.rahulik) { q.t = S.aeg + 45; q.kuni = S.aeg + 5; q.x = me.x; q.y = me.y; q.uks = S.ala({ k: 'pyha', x: me.x, y: me.y, r: 3, kestus: 5, samm: 99, osk: 'eri' }) || {}; S.fx({ k: 'laine', x: me.x, y: me.y, r: 3, varv: '#ffd9a0', t: .6 }); vagi(S, 'ellisall'); }
    if (!q.uks) return; if (S.aeg >= q.kuni) { q.uks = null; S.puhver('ellisall', 0); return; } const sees = H(me.x - q.x, me.y - q.y) < 3; if (!sees) { if (q.sees) S.puhver('ellisall', 0); q.sees = 0; return; } q.sees = 1; S.puhver('ellisall', 1, [['vahem', p[0]]], { nimi: 'The door is open' }); if (iga(S, q, dt, .5)) S.ravi(me.eluMax * p[1] / 200);
  }, lopp(S) { S.puhver('ellisall', 0); const q = m(S, 'ellisall'); if (q.uks) q.uks.otsas = 1; q.uks = null; q.sees = 0; } };

if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(typeof window !== 'undefined' ? window : globalThis);
