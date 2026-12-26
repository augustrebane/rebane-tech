/* Tehtud skriptiga rpg/inglise/tolge.js failist demo/rpg/loot2-eri.js. Ära muuda käsitsi. */
'use strict';
/* Taevaraud, teise saare esemete eriväed: 10 nimega eset (loot2.js) ja Uustalu pulmarong. Abid tulevad ühe reana failist loot-eri.js (L.eriabi), konksud on kirjas faili sim.js alguses.
   Paariline on loot-eri.js: see fail ainult lisab kirjeid tabelisse R.eri ega muuda olemasolevaid (rpg/MAAILM2.md, rpg/saar2/JUHIS.md).
   Iga vägi teeb täpselt seda, mida tema lause kaardil ütleb; lause iga poolt kontrollib f6-loot.js, osa „vaed2“. Vari ja langenu tõusmine on failis sim-vari.js (R.vari, S.rist). */
(function (G) {
const R = G.RPG = G.RPG || {}, L = R.loot = R.loot || {}, E = R.eri = R.eri || {}; if (!L.eriabi) return;
const { F, jrk, sek, kord, m, rk, oma, boom, otse, vagi, iga, lahimad } = L.eriabi, H = Math.hypot, num = v => (typeof v === 'number' && isFinite(v) ? v : 0), KULD = '#ffd27a', VANAD = new Set(Object.keys(E));
/* Olendite nimed osastavas (L.teguTekst: „Tapa 6 kuldkägu“) */
if (L.OSASTAV) Object.assign(L.OSASTAV, { unetu: 'sleepless', pulmaline: 'wedding guests', tuhahoidja: 'ash keepers', kuldkagu: 'golden cuckoos', peremeheta: 'masterless shadows' });

/* ================= Relvad ================= */
/* Rist: kõik, kes seda vastast löövad, teevad rohkem kahju (tema kirjeldus saab uue kaitseb-kordaja, muu jääb samaks) ja langedes ta ei tõuse. Bossi rist maha ei pane: tema viimane sõna peab tulema kelleltki, kes seda seni ei julgenud. */
const rist = (S, o, p) => {
  const d = o.def, k = 1 + p[0] / 100; o.rist = 1; o.def = Object.create(d, { kaitseb: { value: (...a) => (d.kaitseb ? d.kaitseb(...a) : 1) * k } }); if (S.rist) S.rist(o); else if (!o.boss) o.eiTouse = 1; if (!o.kuma) o.kuma = [.42, .33, .16];
  const x = o.x, y = o.y, z = 1.15 * (o.m || 1), joon = (dx, z1, z2) => S.fx({ k: 'kiir', x: x - dx, y: y - dx, z: z + z1, x2: x + dx, y2: y + dx, z2: z + z2, w: .07, t: .55, varv: '#ffe9b8' }); joon(0, -.75, .75); joon(.32, .28, .28); vagi(S, 'isamehemook');
};
E.isamehemook = { kirjeldus: p => 'The second hit cuts a cross on the enemy: it takes ' + p[0] + '% more damage and does not rise again (a boss still does). When it dies, the cross passes to the nearest enemy.',
  tabas(S, o, info, p) { if (oma(info)) return; if (o.rist) { if (o.nukk) otse(S, o, info.n * p[0] / 100, info.liik); return; } o.ristiN = num(o.ristiN) + 1; if (o.ristiN > 1) rist(S, o, p); },      // nukk on teise mängija seadme koletis: kaitseb-kordajat arvutab ainult omanik
  tappis(S, o, info, p) { if (!o.rist) return; const z = lahimad(S, o.x, o.y, 14, 99, [o.id]).find(q => !q.rist && !(q.puutumatu > 0)); if (!z) return; S.fx({ k: 'kiir', x: o.x, y: o.y, z: .8, x2: z.x, y2: z.y, z2: 1.2, w: .06, t: .35, varv: '#ffe9b8' }); rist(S, z, p); } };
E.tuhakirves = { kirjeldus: p => 'Every kill leaves a glowing ember, up to five. A blow beside an ember fans it into flame: ' + p[0] + '% of weapon damage as fire within ' + F(p[1]) + ' m.',
  tappis(S, o) { const q = m(S, 'tuhakirves'); q.s = (q.s || []).filter(a => !a.otsas && S.alad.includes(a)); if (q.s.length > 4) q.s.shift().otsas = 1; const a = S.ala({ k: 'tuli', x: o.x, y: o.y, r: .5, kestus: 120, samm: 999, osk: 'eri' }); if (a) q.s.push(a); },
  lyok(S, p, c) {
    const q = m(S, 'tuhakirves'), me = S.me; let a = null, d = 2.4; for (const z of q.s || []) if (!z.otsas && !z.puhub) { const e = H(z.x - me.x, z.y - me.y); if (e < d) { d = e; a = z; } } if (!a) return; a.puhub = 1;
    S.hiljem(((R.RELVAD && R.RELVAD[c.relv]) || { eel: .4 }).eel / Math.max(.3, S.A.kiirus), () => { a.otsas = 1; if (me.surnud) return; boom(S, a.x, a.y, p[1], p[0], 'tuli', { touge: 5, info: { vap: 2 } }); vagi(S, 'tuhakirves'); });
  } };
/* Nool, mis tagasi tuleb, teeb täpselt sama, mis minnes (ka oskuse nool), ainult nõrgemalt: tema tabamus käib läbi simulatsiooni koopia, kus kahju on korrutatud ning väge, tõuget ja löögipeatust ei tule. */
const pooraNool = (S, l) => {
  const me = S.me, v = S._eri.find(e => e.id === 'randlind'); if (!v || me.surnud || H(l.x - me.x, l.y - me.y) < 1) return; const k = v.p[0] / 100, T = Object.create(S), ei = () => 0;
  T.kahjusta = (kes, o, kahju, info) => S.kahjusta(kes, o, kahju, Object.assign({}, info, { korda: (info && info.korda !== undefined ? info.korda : 1) * k, osk: 'eri', lyok: 0, pk: .25, vap: .3 })); T.touka = T.vagi = ei; T.teata = e => { if (e.k !== 'peatus') S.teata(e); };
  S.lase({ k: l.k, x: l.x, y: l.y, z: l.z, suund: Math.atan2(me.y - l.y, me.x - l.x), kiirus: Math.max(17, l.kiirus), elu: 3, labi: 1e6, r: l.r, otsib: 16, siht: me, osk: 'eri', jalg: '#cfd6e6', tabas: (Z, o, n) => { l.tabas(T, o, n); }, samm: (Z, n) => { if (H(n.x - me.x, n.y - me.y) < .7 || me.surnud) n.surnud = 1; } });
};
E.randlind = { kirjeldus: p => 'At the end of its flight the arrow turns round and comes back to you through everyone: ' + p[0] + '% of the damage.',
  algus(S) { if (S._linnud) return; S._linnud = 1; const alus = S.lase; S.lase = function (v) { const l = alus.call(this, v); if (l && l.k === 'nool' && l.tabas && !l.kuri && !l.pilt && l.osk !== 'eri') { const vana = l.lopp; l.lopp = (Z, n, miks) => { if (vana) vana(Z, n, miks); pooraNool(S, n); }; } return l; }; },
  lopp(S) { delete S.lase; S._linnud = 0; } };
E.varjunuga = { kirjeldus: p => 'A dodge leaves your shadow behind for ' + F(p[0]) + ' seconds. It strikes along with every hit of yours (' + p[1] + '% as soul damage) and puts the fallen to sleep like a real shadow.',
  poige(S, p) { const q = m(S, 'varjunuga'), me = S.me; q.x = me.x; q.y = me.y; q.kuni = S.aeg + p[0]; if (R.vari && R.vari.lisa) R.vari.lisa(S, { x: me.x, y: me.y, kestus: p[0] }); S.fx({ k: 'udu', x: me.x, y: me.y, r: .8, t: p[0], varv: '#33406e' }); vagi(S, 'varjunuga'); },
  tabas(S, o, info, p) { const q = m(S, 'varjunuga'); if (oma(info) || !(q.kuni > S.aeg)) return; otse(S, o, info.n * p[1] / 100, 'hing'); S.fx({ k: 'kiir', x: q.x, y: q.y, z: .15, x2: o.x, y2: o.y, z2: .9, w: .08, t: .18, varv: '#6d86d8' }); } };
E.sirvilaud = { kirjeldus: p => 'Every ' + jrk(p[0]) + ' skill ends the day: all skills are ready again at once and ' + p[1] + '% of your power comes back.',
  loits(S, osk, p) { const q = m(S, 'sirvilaud'), me = S.me; q.n = num(q.n) + 1; if (q.n < p[0]) return; q.n = 0; me.taast = {}; S.vagi(me.vagiMax * p[1] / 100); S.fx({ k: 'laine', x: me.x, y: me.y, r: 2.4, varv: '#f0e2b0', t: .6 }); vagi(S, 'sirvilaud'); } };
/* Põleb surmani: kui miski kustutab (bossi uus järk, teise mängija seade, kes staatusi lühendab), süttib ta uuesti */
const suuta = (S, o) => { o.igiT = S.aeg; return S.staatus(o, 'polet', 3600, S.dotKahju('polet', .3), S.me); };
const igipolevad = (S, q) => (q.l = (q.l || []).filter(o => { if (o.surnud || o.kaob) { o.igi = 0; return false; } if (!(o.st.polet > 0) || S.aeg - o.igiT > 20) suuta(S, o); return true; }));
E.igihalg = { kirjeldus: p => 'Every ' + jrk(p[0]) + ' hit sets an enemy on fire, and it burns for as long as it lives. Up to three burn at a time, and each gives you +' + p[1] + '% fire damage.',
  tabas(S, o, info, p) { if (oma(info)) return; const q = m(S, 'igihalg'); q.n = num(q.n) + 1; if (q.n < p[0] || !(o.elu > 0) || o.igi || igipolevad(S, q).length > 2 || !suuta(S, o)) return; q.n = 0; o.igi = 1; q.l.push(o); vagi(S, 'igihalg'); },
  samm(S, dt, p) { const q = m(S, 'igihalg'); if (!iga(S, q, dt, .2)) return; const n = igipolevad(S, q).length; if (!n) S.puhver('igihalg', 0); else S.puhver('igihalg', 1, [['tulip', p[1]]], { max: 3, sea: n, nimi: 'Burns and is never done' }); },
  lopp(S) { S.puhver('igihalg', 0); } };
/* ================= Peakate, rüü, ehted ================= */
E.panematatanu = { kirjeldus: p => 'A blow that would take over 20% of your life takes only half. You are invisible for ' + sek(p[0]) + ' and run ' + p[1] + '% faster. ' + kord(p[2]),
  sai(S, kes, info, p) { const q = m(S, 'panematatanu'), me = S.me; if (info.dot || !(info.n > me.eluMax * .2) || S.aeg < num(q.t)) return; q.t = S.aeg + p[2]; info.n /= 2; if (info.n < me.elu) info.surmav = 0; me.varjus = Math.max(num(me.varjus), p[0]); S.puhver('panematatanu', p[0], [['liik', p[1]]], { nimi: 'Out for a Moment' }); S.fx({ k: 'suits', x: me.x, y: me.y, z: .8, r: 1 }); S.fx({ k: 'kilp', id: me.id, t: .5, varv: '#fff3e0' }); vagi(S, 'panematatanu'); }, lopp(S) { S.puhver('panematatanu', 0); } };
E.kaosolg = { kirjeldus: p => 'Every kill is one cuckoo call, up to twelve. When you drink, they are counted off: for each call you cannot die for ' + (p[1] === .5 ? 'half a second' : '' + F(p[1]) + ' seconds') + '.',
  tappis(S, o, info, p) { const q = m(S, 'kaosolg'); q.n = Math.min(p[0], num(q.n) + 1); S.puhver('kaosolg', 1e9, [], { max: p[0], sea: q.n, nimi: 'Cuckoo Calls' }); },
  jook(S, liik, p) { const q = m(S, 'kaosolg'), me = S.me; if (!q.n) return; const t = q.n * p[1]; q.kuni = S.aeg + t; q.n = 0; S.puhver('kaosolg', 0); S.puhver('kaosolg_elu', t, [], { nimi: 'The cuckoo is counting years' }); S.fx({ k: 'kilp', id: me.id, t, varv: KULD }); vagi(S, 'kaosolg'); },
  sai(S, kes, info) { const q = m(S, 'kaosolg'); if (!info.surmav || !(q.kuni > S.aeg)) return; info.n = Math.max(0, S.me.elu - 1); info.surmav = 0; }, lopp(S) { S.puhver('kaosolg', 0); S.puhver('kaosolg_elu', 0); m(S, 'kaosolg').kuni = 0; } };
/* Tõuge on umbes 1,2 m: tugevam hoiaks lähivõitlejad kogu aeg eemal, sest tagasi tulles oleks uus sekund juba täis */
E.peiukuub = { kirjeldus: p => 'Every second with no enemy within 2 m gives +' + p[0] + '% damage, up to five times. Whoever steps in is thrown back, and the count starts again.',
  samm(S, dt, p) {
    const q = m(S, 'peiukuub'), me = S.me; if (me.surnud || S.kaart.rahulik) return; const v = S.lahedal(me.x, me.y, 2, 'kuri').filter(o => !o.peidus);
    if (v.length) { if (q.n) { for (const o of v) { if (!o.arkvel) S.arata(o, me); S.touka(o, o.x - me.x, o.y - me.y, 10); } S.fx({ k: 'laine', x: me.x, y: me.y, r: 2.2, varv: '#a9c6ff', t: .35 }); S.puhver('peiukuub', 0); vagi(S, 'peiukuub'); } q.n = q.t = 0; return; }
    q.t = num(q.t) + dt; let uus = 0; if (q.t >= 1 && num(q.n) < p[1]) { q.t -= 1; q.n = num(q.n) + 1; uus = 1; } if (uus || (q.n && iga(S, q, dt, .25))) S.puhver('peiukuub', 1, [['kahjup', p[0]]], { max: p[1], sea: q.n, nimi: 'Empty Space' });
  }, lopp(S) { S.puhver('peiukuub', 0); m(S, 'peiukuub').n = 0; } };
/* Takt: pill kõlab iga p[0] sekundi järel ja löök või oskus on taktis, kui see algab kuni ENNE sekundit enne või JARELE sekundit pärast seda. Ühe kõla kohta loeb üks tegu.
   Sündmus 'takt' { t } on märk helile ja liidesele (kõla hetk ja vahe järgmiseni); ilma nendeta näitab takti valguslaine kangelase jalge all. */
const ENNE = .15, JARELE = .45, taktis = (S, q, p) => { const a = num(q.t) % p[0], nr = Math.floor((num(q.t) + ENNE) / p[0]); if (!(nr > 0) || (a > JARELE && a < p[0] - ENNE) || q.nr === nr) return false; q.nr = nr; const me = S.me; S.fx({ k: 'sade', x: me.x, y: me.y, z: 1.4, n: 7, v: 3, varv: KULD }); vagi(S, 'pillimehemynt'); return true; };
E.pillimehemynt = { kirjeldus: p => 'Every ' + p[0] + ' seconds the pipes sound. A blow or skill on the beat deals ' + p[1] + '% more damage.',
  samm(S, dt, p) { const q = m(S, 'pillimehemynt'), me = S.me, e = Math.floor(num(q.t) / p[0]); q.t = num(q.t) + dt; if (Math.floor(q.t / p[0]) === e || me.surnud || !S.kurjad.some(o => o.arkvel && !o.surnud && S.d(o, me) < 16)) return; S.teata({ k: 'takt', t: p[0] }); S.fx({ k: 'laine', x: me.x, y: me.y, r: 1.5, varv: KULD, t: .4 }); },
  lyok(S, p, c) { if (taktis(S, m(S, 'pillimehemynt'), p)) c.korda *= 1 + p[1] / 100; },
  loits(S, osk, p, c) { if (!c || !taktis(S, m(S, 'pillimehemynt'), p)) return; const k = 1 + p[1] / 100, o = R.oskused && R.oskused[osk]; c.korda = num(c.korda || 1) * k; if (o && o.kanal) S.hiljem(.5, () => { const t = S.me.tegu; if (t && t === c.tegu && t.q) t.q.kk /= k; }); } };      // kestev oskus on taktis ainult kõla ajal
/* ================= Pärand ================= */
E.par_tants = { kirjeldus: p => 'As long as you do not stand still, every second gives +' + p[0] + '% damage and +' + p[1] + '% movement speed, up to twelve times.',
  samm(S, dt, p) {
    const q = m(S, 'par_tants'), me = S.me; if (me.surnud || (H(num(me.kx), num(me.ky)) < .5 && !me.syst)) { q.paus = num(q.paus) + dt; if (q.paus > .5 && q.n) { q.n = q.t = 0; S.puhver('par_tants', 0); } return; }
    q.paus = 0; q.t = num(q.t) + dt; let uus = 0; if (q.t >= 1) { q.t -= 1; q.n = Math.min(p[2], num(q.n) + 1); uus = 1; } if (uus || (q.n && iga(S, q, dt, .25))) S.puhver('par_tants', 1.2, [['kahjup', p[0]], ['liik', p[1]]], { max: p[2], sea: q.n, nimi: 'A Little Longer' });
  }, lopp(S) { S.puhver('par_tants', 0); m(S, 'par_tants').n = 0; } };

for (const id in E) if (!VANAD.has(id)) { const f = E[id].kirjeldus; E[id].kirjeldus = p => R.yksus(f(p)); }

if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(typeof window !== 'undefined' ? window : globalThis);
