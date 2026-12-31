/* Tehtud skriptiga rpg/inglise/tolge.js failist demo/rpg/loot6-eri.js. Ära muuda käsitsi. */
'use strict';
/* Taevaraud, 12. peatüki nelja nimega eseme eriväed (esemed: loot6.js). Abid tulevad failist loot-eri.js (L.eriabi), konksud on kirjas faili sim.js alguses.
   Paariline on loot-eri.js: see fail ainult lisab kirjeid. Iga vägi teeb täpselt seda, mida tema lause ütleb; lause iga poolt kontrollib f6-loot.js, osa „liivad“. */
(function (G) {
const R = G.RPG = G.RPG || {}, L = R.loot = R.loot || {}, E = R.eri = R.eri || {}; if (!L.eriabi) return;
const { m, oma, otse, lyo, rk, vagi, paigal } = L.eriabi, H = Math.hypot, num = v => (typeof v === 'number' && isFinite(v) ? v : 0), LIIV = '#e8d9a0', TINT = '#6f86b8';
/* Olendite nimed osastavas (L.teguTekst: „Tapa 12 pitserit“) */
if (L.OSASTAV) Object.assign(L.OSASTAV, { kirjutaja: 'clerks', tindiplekk: 'ink blots', pitser: 'seals' });

/* Kubja kepp: paigal on see, kes hoobi hetkel ei kõnni, ei hüppa ega lenda. Uimane, külmunud ja magaja on ka paigal */
const SEIS = .4, seisab = o => !o.syst && H(num(o.kx), num(o.ky)) < SEIS;
E.kubjakepp = { kirjeldus: p => 'Anyone standing still takes ' + p[0] + '% more damage from you.',
  tabas(S, o, info, p) { if (oma(info) || !seisab(o)) return; otse(S, o, info.n * p[0] / 100, info.liik); const q = m(S, 'kubjakepp'); if (S.aeg >= num(q.t)) { q.t = S.aeg + 2; vagi(S, 'kubjakepp'); } } };

/* Tagaukse kampsun: sama varjumine mis küti oskusel, ainult lühem ja ilma lisakahjuta. Oma löök toob nähtavale; küti Varjumine (varjuLask) lõpetab ennast ise */
const nahtav = S => { const q = m(S, 'tagauksekampsun'); if (q.kuni > S.aeg && !S.me.varjuLask) S.me.varjus = 0; q.kuni = 0; };
E.tagauksekampsun = { kirjeldus: p => 'After a dodge nobody notices you for ' + L.eriabi.sek(p[0]) + '. If you strike, you can be seen again.',
  poige(S, p) { const me = S.me; m(S, 'tagauksekampsun').kuni = S.aeg + p[0]; me.varjus = Math.max(num(me.varjus), p[0]); S.fx({ k: 'suits', x: me.x, y: me.y, z: .6, r: .6 }); vagi(S, 'tagauksekampsun'); },
  lyok(S) { nahtav(S); }, loits(S) { nahtav(S); }, lopp(S) { nahtav(S); } };

/* Mustandi nurk: oma ring maas, sim-kask.js-ist sõltumatu (kehtib kõikjal ja sinu kohta ei käi). Iga löök eksib ühe korra */
const hoop = o => { if (o.nukk) { const a = o.anim; return a.kestus > 0 && a.eel > 0 && /^(lyo|eri)/.test(a.n) ? [num(o._ns), a.t >= a.eel] : null; } const t = o.tegu; return t && t.L ? [t, t.tehtud] : null; };      // [mis löök, kas see on juba tehtud]; sõbra juhitud vastasel (nukk) on ainult pilt
const NURK = { cd: 8, r: 2.5, t: 3, uim: .8 };
E.mustandinurk = { kirjeldus: p => 'Every 8 seconds your next spell writes DO NOT STRIKE under the nearest enemy: a 2.5 m ring for 3 seconds. Whoever strikes there takes ' + p[0] + '% of spell damage and is stunned for 0.8 seconds.',
  loits(S) {
    const q = m(S, 'mustandinurk'); if (S.aeg < num(q.t) || S.me.surnud) return; let o = null, od = 12; for (const k of S.kurjad) { if (k.surnud || k.peidus || !k.arkvel) continue; const d = H(k.x - S.me.x, k.y - S.me.y); if (d < od) { od = d; o = k; } } if (!o) return;
    q.t = S.aeg + NURK.cd; q.x = o.x; q.y = o.y; q.kuni = S.aeg + NURK.t; q.teod = new Map(); if (q.ring) q.ring.otsas = 1; q.ring = S.ala({ k: 'pyha', x: o.x, y: o.y, r: NURK.r, kestus: NURK.t, samm: 99, osk: 'eri', varv: TINT }) || {}; S.fx({ k: 'laine', x: o.x, y: o.y, r: NURK.r, varv: TINT, t: .5 }); vagi(S, 'mustandinurk');
  },
  samm(S, dt, p) {
    const q = m(S, 'mustandinurk'); if (!q.ring) return; if (S.aeg >= q.kuni) { E.mustandinurk.lopp(S); return; }
    for (const o of S.lahedal(q.x, q.y, NURK.r + 1, 'kuri')) { if (o.surnud || H(o.x - q.x, o.y - q.y) >= NURK.r) continue; const t = hoop(o); if (!q.teod.has(o.id)) { q.teod.set(o.id, t && t[1] ? t[0] : 0); continue; } if (!t || !t[1] || q.teod.get(o.id) === t[0]) continue; q.teod.set(o.id, t[0]); S.fx({ k: 'sade', x: o.x, y: o.y, z: 1, n: 10, v: 3, varv: TINT }); lyo(S, o, rk(S, p[0], 'hing')); if (!o.surnud && !o.boss) S.staatus(o, 'uim', NURK.uim, undefined, S.me); }
  },
  lopp(S) { const q = m(S, 'mustandinurk'); if (q.ring) q.ring.otsas = 1; q.ring = null; } };

/* Liivatoos: sekund paigal, siis on järgmine löök või loits kindel. Loeb ka see aeg, mil sa löögi järel seisad */
const TOOS = 1, kulub = (S, p, c) => { const q = m(S, 'liivatoos'); if (!q.on || !c) return; q.on = 0; q.paus = 0; S.puhver('liivatoos', 0); c.korda = num(c.korda || 1) * (1 + p[0] / 100); vagi(S, 'liivatoos'); };
E.liivatoos = { kirjeldus: p => 'If you stand still for 1 second without striking, your next strike or spell deals ' + p[0] + '% more damage.',
  samm(S, dt) { const q = m(S, 'liivatoos'); if (q.on) return; if (paigal(S, q, dt) >= TOOS) { q.on = 1; S.puhver('liivatoos', 1e9, [], { nimi: 'Sanded' }); S.fx({ k: 'laine', x: S.me.x, y: S.me.y, r: 1, varv: LIIV, t: .4 }); } },
  lyok(S, p, c) { kulub(S, p, c); }, loits(S, osk, p, c) { kulub(S, p, c); },
  lopp(S) { const q = m(S, 'liivatoos'); q.on = 0; q.paus = 0; S.puhver('liivatoos', 0); } };

if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(typeof window !== 'undefined' ? window : globalThis);
