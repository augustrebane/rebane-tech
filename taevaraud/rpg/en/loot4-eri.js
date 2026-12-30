/* Tehtud skriptiga rpg/inglise/tolge.js failist demo/rpg/loot4-eri.js. Ära muuda käsitsi. */
'use strict';
/* Taevaraud, 10. peatüki nelja nimega eseme eriväed (esemed: loot4.js). Abid tulevad failist loot-eri.js (L.eriabi), konksud on kirjas faili sim.js alguses.
   Paariline on loot-eri.js: see fail ainult lisab kirjeid. Iga vägi teeb täpselt seda, mida tema lause ütleb; lause iga poolt kontrollib f6-loot.js, osa „mander“. */
(function (G) {
const R = G.RPG = G.RPG || {}, L = R.loot = R.loot || {}, E = R.eri = R.eri || {}; if (!L.eriabi) return;
const { m, oma, otse, boom, vagi } = L.eriabi, H = Math.hypot, num = v => (typeof v === 'number' && isFinite(v) ? v : 0), OLG = '#e8d9a0';
/* Olendite nimed osastavas (L.teguTekst: „Tapa 12 hüüpi“) */
if (L.OSASTAV) Object.assign(L.OSASTAV, { olesant: 'straw-beggars', piirihoidja: 'boundary-keepers', hyyp: 'bitterns' });
/* Ring maas: ainult pilt. Otsas on see siis, kui aeg läbi saab või ese ära võetakse */
const ring = (S, x, y, r, t) => { S.fx({ k: 'laine', x, y, r, varv: OLG, t: .5 }); return S.ala({ k: 'pyha', x, y, r, kestus: t, samm: 99, osk: 'eri', varv: OLG }) || {}; };

/* Piirikivi: kes löögi ajal ringis on, jääb ringi. Hoop ega lükkamine teda välja ei vii; boss läheb, kuhu tahab */
const PIIR = { r: 2.5, t: 3, cd: 5 };
E.piirikivi = { kirjeldus: p => 'A blow sets a boundary around the enemy: a 2.5 m ring he cannot leave for 3 seconds. Whoever is inside takes ' + p[0] + '% more damage from you. The ring does not hold bosses. Once every 5 seconds.',
  tabas(S, o, info, p) {
    if (oma(info)) return; const q = m(S, 'piirikivi'); if (!q.ring && S.aeg >= num(q.t)) { q.t = S.aeg + PIIR.cd; q.kuni = S.aeg + PIIR.t; q.x = o.x; q.y = o.y; q.sees = new Map(); q.ring = ring(S, o.x, o.y, PIIR.r, PIIR.t); vagi(S, 'piirikivi'); return; }
    if (q.ring && H(o.x - q.x, o.y - q.y) < PIIR.r) otse(S, o, info.n * p[0] / 100, info.liik);
  },
  samm(S) {
    const q = m(S, 'piirikivi'); if (!q.ring) return; if (S.aeg >= q.kuni || S.me.surnud) { E.piirikivi.lopp(S); return; }
    for (const o of S.lahedal(q.x, q.y, PIIR.r + 3, 'kuri')) {
      if (o.surnud || o.boss || (o.def && o.def.boss)) continue; const z = q.sees.get(o.id); if (H(o.x - q.x, o.y - q.y) < PIIR.r) { if (z) { z[0] = o.x; z[1] = o.y; } else q.sees.set(o.id, [o.x, o.y]); continue; }
      if (!z) continue; if (o.nukk) S.staatus(o, 'kinni', .5, 1, S.me); else { o.x = z[0]; o.y = z[1]; o.vx = o.vy = o.kx = o.ky = 0; }      // sõbra maailmas liigutab vastast tema seade: seal jääb ta ringi serval kinni
    }
  }, lopp(S) { const q = m(S, 'piirikivi'); if (q.ring) q.ring.otsas = 1; q.ring = q.sees = null; } };

/* Hüübi huige: kaheksas tabamus lükkab ka tabatu enda eemale */
const HUIGE = 8;
E.hyybihuige = { kirjeldus: p => 'Every eighth hit booms: everyone within 3.5 m of the target takes ' + p[0] + '% of weapon damage and is thrown back.',
  tabas(S, o, info, p) { if (oma(info)) return; const q = m(S, 'hyybihuige'); q.n = num(q.n) + 1; if (q.n < HUIGE) { S.puhver('hyybihuige', 1e9, [], { max: HUIGE - 1, sea: q.n, nimi: 'Boom' }); return; } q.n = 0; S.puhver('hyybihuige', 0); const { x, y } = o, a = Math.atan2(y - S.me.y, x - S.me.x);
    S.hiljem(0, () => { boom(S, x - Math.cos(a) * .3, y - Math.sin(a) * .3, 3.5, p[0], 'raud', { touge: 9, varv: '#cfe0d8' }); S.fx({ k: 'laine', x, y, r: 3.5, varv: '#cfe0d8', t: .5 }); vagi(S, 'hyybihuige'); }); },
  lopp(S) { S.puhver('hyybihuige', 0); m(S, 'hyybihuige').n = 0; } };

/* Õlepärg: kattuvad ringid ei liitu */
const PARG = { kaugel: 8, r: 2.5, t: 6, max: 3 };
E.oleparg = { kirjeldus: p => 'Whoever falls within 8 m of you leaves misfortune behind: a 2.5 m ring for 6 seconds. Enemies in it take ' + p[0] + '% more damage from you. Up to three rings at a time.',
  tappis(S, o) { const q = m(S, 'oleparg'); q.l = q.l || []; if (H(o.x - S.me.x, o.y - S.me.y) > PARG.kaugel) return; if (q.l.length >= PARG.max) q.l.shift().ring.otsas = 1; q.l.push({ x: o.x, y: o.y, kuni: S.aeg + PARG.t, ring: ring(S, o.x, o.y, PARG.r, PARG.t) }); vagi(S, 'oleparg'); },
  samm(S) { const q = m(S, 'oleparg'); if (q.l && q.l.length && q.l[0].kuni <= S.aeg) q.l.shift(); },
  tabas(S, o, info, p) { if (oma(info)) return; const q = m(S, 'oleparg'); if ((q.l || []).some(z => z.kuni > S.aeg && H(o.x - z.x, o.y - z.y) < PARG.r)) otse(S, o, info.n * p[0] / 100, info.liik); },
  lopp(S) { const q = m(S, 'oleparg'); for (const z of q.l || []) z.ring.otsas = 1; q.l = []; } };

/* Seitsmes kuub: kuued jäävad meelde ka siis, kui kuub vahepeal seljast võetakse (muidu saaks uued kohe, kui see uuesti selga panna) */
const KUUBI = 7, SUUR = 12, KASVAB = 12, kuued = (S, q) => S.puhver('seitsmeskuub', q.n ? 1e9 : 0, [], { max: KUUBI, sea: q.n, nimi: 'Coats' });
E.seitsmeskuub = { kirjeldus: p => 'You wear seven coats. A blow that would take over 12% of your life takes one coat instead and deals ' + p[0] + '% less damage. One coat grows back every 12 seconds.',
  algus(S) { const q = m(S, 'seitsmeskuub'); if (q.n === undefined) q.n = KUUBI; q.t = 0; kuued(S, q); },
  samm(S, dt) { const q = m(S, 'seitsmeskuub'); if (!(q.n < KUUBI)) { q.t = 0; return; } q.t = num(q.t) + dt; if (q.t < KASVAB) return; q.t = 0; q.n++; kuued(S, q); },
  sai(S, kes, info, p) { const q = m(S, 'seitsmeskuub'), me = S.me; if (info.dot || !(q.n > 0) || !(info.n > me.eluMax * SUUR / 100)) return; info.n *= 1 - p[0] / 100; if (info.n < me.elu) info.surmav = 0; q.n--; kuued(S, q); S.fx({ k: 'sade', x: me.x, y: me.y, z: 1, n: 7, v: 2, varv: OLG }); vagi(S, 'seitsmeskuub'); },
  lopp(S) { S.puhver('seitsmeskuub', 0); } };

if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(typeof window !== 'undefined' ? window : globalThis);
