/* Tehtud skriptiga rpg/inglise/tolge.js failist demo/rpg/loot2-eri.js. Ära muuda käsitsi. */
'use strict';
/* Taevaraud, teise saare esemete eriväed: 20 nimega eset (loot2.js), Uustalu pulmarong ja Õhtu toojad. Abid tulevad ühe reana failist loot-eri.js (L.eriabi), konksud on kirjas faili sim.js alguses.
   Paariline on loot-eri.js: see fail ainult lisab kirjeid tabelisse R.eri ega muuda olemasolevaid (rpg/MAAILM2.md, rpg/saar2/JUHIS.md).
   Iga vägi teeb täpselt seda, mida tema lause kaardil ütleb; lause iga poolt kontrollib f6-loot.js, osa „vaed2“. Vari ja langenu tõusmine on failis sim-vari.js (R.vari, S.rist). */
(function (G) {
const R = G.RPG = G.RPG || {}, L = R.loot = R.loot || {}, E = R.eri = R.eri || {}; if (!L.eriabi) return;
const { F, jrk, sona, sek, kord, m, rk, oma, boom, otse, vagi, iga, paigal, lahimad } = L.eriabi, H = Math.hypot, num = v => (typeof v === 'number' && isFinite(v) ? v : 0), KULD = '#ffd27a', VANAD = new Set(Object.keys(E));
/* Olendite nimed osastavas (L.teguTekst: „Tapa 6 kuldkägu“) */
if (L.OSASTAV) Object.assign(L.OSASTAV, { unetu: 'sleepless', pulmaline: 'wedding guests', tuhahoidja: 'ash keepers', kuldkagu: 'golden cuckoos', peremeheta: 'masterless shadows', linnuparv: 'bird flocks', kirstuvalvaja: 'coffin watchers', kasukakoi: 'fur moths', uneskondija: 'sleepwalkers', kullatu: 'gilded ones', laternakratt: 'lantern kratts', kannulkaija: 'heel-walkers', harmatanu: 'rimed ones' });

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
/* ================= 7. peatükk ================= */
/* Tuluke, mis käib ainult selle mängija pildil: ei taba kedagi ega lähe võrku */
const tuluke = (S, v, varv) => { const K = S.koos; S.koos = null; const l = S.lase(Object.assign({ k: 'hing', suund: 0, kiirus: .01, elu: 1e9, lab: 1, eiTaba: 1, osk: 'eri' }, v)); S.koos = K; if (l) { l.varv = varv; l.valgus = null; } return l; };
/* Kaar loeb pausi kahe löögi vahel: aega eelmise löögi lõpust järgmise alguseni */
E.lopetamatakaar = { kirjeldus: p => 'A blow within ' + F(p[0]) + ' s of the last one is wider, longer and ' + p[1] + '% stronger than it, up to ' + sona(p[2]) + ' times.',
  lyok(S, p, c) {
    const q = m(S, 'lopetamatakaar'), n = q.n = S.aeg <= num(q.kuni) ? Math.min(p[2], num(q.n) + 1) : 0; q.kuni = S.aeg + 1 / Math.max(.2, S.A.kiirus * S._aegl(S.me)) + p[0]; if (!n) return; c.nurk *= 1 + .07 * n; c.r *= 1 + .03 * n; c.korda *= 1 + p[1] * n / 100;
    S.puhver('lopetamatakaar', q.kuni - S.aeg, [], { max: p[2], sea: n, nimi: 'One More Swath' }); if (n === p[2]) vagi(S, 'lopetamatakaar');
  }, lopp(S) { S.puhver('lopetamatakaar', 0); m(S, 'lopetamatakaar').kuni = 0; } };
/* Köis seob korraga ühe paari ja peab vastu p[0] sekundit; kolmas tabatu seda ära ei võta. Köies liigub edasi iga hoop ja oskus, aga mitte väe enda kahju ega põlemine: muidu käiks sama hoop köit mööda edasi-tagasi */
const koies = (S, q) => { if (q.a && (q.a.surnud || q.b.surnud || S.aeg >= q.kuni)) q.a = q.b = null; return q.a; };
E.koiemeheamb = { kirjeldus: p => 'Two enemies hit one after the other are tied to one rope for ' + sek(p[0]) + ': ' + p[1] + '% of the damage to one is also dealt to the other.',
  tabas(S, o, info, p) {
    if (oma(info)) return; const q = m(S, 'koiemeheamb'), x = q.viim; q.viim = o; if (koies(S, q)) { const z = o === q.a ? q.b : o === q.b ? q.a : null; if (z) { q.hele = S.aeg + .15; otse(S, z, info.n * p[1] / 100, info.liik); } return; }
    if (!x || x === o || x.surnud || x.kaob || o.surnud || !(o.elu > 0) || H(x.x - o.x, x.y - o.y) > 16) return; q.a = x; q.b = o; q.kuni = S.aeg + p[0]; q.t = 1; vagi(S, 'koiemeheamb');
  },
  samm(S, dt) { const q = m(S, 'koiemeheamb'); if (!koies(S, q) || !iga(S, q, dt, .1)) return; const a = q.a, b = q.b; S.fx({ k: 'kiir', x: a.x, y: a.y, z: .8 * (a.m || 1), x2: b.x, y2: b.y, z2: .8 * (b.m || 1), w: .09, t: .2, varv: q.hele > S.aeg ? '#e8c98c' : '#8a6d45' }); },
  lopp(S) { const q = m(S, 'koiemeheamb'); q.a = q.b = q.viim = null; } };
/* Liblikad tiirlevad ümber pea (aeglaselt: kiirema hinge järel venib mootoris lai loor, mis kataks kangelase) ja lendavad ise ette, kui kellegi lask on kohe pihta minemas */
const liblikad = (S, q) => { q.l = (q.l || []).filter(l => !l.surnud && S.lasud.includes(l)); while (q.l.length > q.n) q.l.pop().surnud = 1; while (q.l.length < q.n) { const l = tuluke(S, { x: S.me.x, y: S.me.y, z: 1.5, r: .08, andmed: { a: q.l.length * 2.4 }, samm: (T, z) => { const a = z.andmed.a + T.aeg * .45, w = .95 + .08 * Math.sin(T.aeg * 1.7 + z.andmed.a * 3); z.x = T.me.x + Math.cos(a) * w; z.y = T.me.y + Math.sin(a) * w; z.z = 1.45 + .22 * Math.sin(T.aeg * 5 + z.andmed.a * 2); } }, '#cfe0ff'); if (!l) break; q.l.push(l); } };
const uni = (S, q, p) => { if (q.n) S.puhver('unesirp', 1e9, [['kahjup', p[1]]], { max: p[0], sea: q.n, nimi: 'Butterflies of Sleep' }); else S.puhver('unesirp', 0); liblikad(S, q); };
E.unesirp = { kirjeldus: p => 'When a slowed, held or frozen enemy dies, it releases a butterfly, up to ' + sona(p[0]) + '. Each butterfly gives +' + F(p[1]) + '% damage and catches one shot that would have hit you.',
  tappis(S, o, info, p) { const q = m(S, 'unesirp'), s = o.st || {}; if (!(s.aegl > 0 || s.kinni > 0 || s.jaat > 0)) return; S.fx({ k: 'uinub', x: o.x, y: o.y }); if (num(q.n) >= p[0]) return; q.n = num(q.n) + 1; uni(S, q, p); },
  samm(S, dt, p) {
    const q = m(S, 'unesirp'), me = S.me; if (!q.n) return; if (me.surnud) { q.n = 0; uni(S, q, p); return; }
    for (const l of S.lasud) { if (!l.kuri || l.surnud || l.eiTaba || l.tabatud.includes(me.id)) continue; const dx = me.x - l.x, dy = me.y - l.y, d = H(dx, dy), e = Math.cos(l.suund) * dx + Math.sin(l.suund) * dy; if (d > Math.max(1.3, l.kiirus * .12) || e < 0 || Math.abs(Math.cos(l.suund) * dy - Math.sin(l.suund) * dx) > me.r + l.r + .1) continue; l.surnud = 1; l.tabatud.push(me.id); q.n--; S.fx({ k: 'uinub', x: l.x, y: l.y }); vagi(S, 'unesirp'); uni(S, q, p); if (!q.n) break; }
    if (q.n && iga(S, q, dt, .5)) liblikad(S, q);
  }, lopp(S) { const q = m(S, 'unesirp'); q.n = 0; S.puhver('unesirp', 0); for (const l of q.l || []) l.surnud = 1; q.l = []; } };
/* Kestev oskus ei saa rusika jõudu kuni lõpuni hoida: pärast esimest sekundit jätkub ta tavalise jõuga. Ainult kaitsvad oskused (ryndab: 0) rusikat lahti ei tee */
E.rusikas = { kirjeldus: p => 'Hits you take gather in the fist, up to ' + sona(p[0]) + '. For each hit your next attacking skill deals ' + F(p[1]) + '% more damage (a lasting skill for its first second) and gives back ' + F(p[2]) + '% of your life.',
  sai(S, kes, info, p) { if (info.dot || !(info.n > 0)) return; const q = m(S, 'rusikas'); q.n = Math.min(p[0], num(q.n) + 1); S.puhver('rusikas', 1e9, [], { max: p[0], sea: q.n, nimi: 'Fist' }); },
  loits(S, osk, p, c) {
    const q = m(S, 'rusikas'), n = num(q.n), o = R.oskused && R.oskused[osk], me = S.me; if (!n || !c || (o && o.ryndab === 0)) return; q.n = 0; S.puhver('rusikas', 0); const k = 1 + n * p[1] / 100; c.korda = num(c.korda || 1) * k; S.ravi(me.eluMax * n * p[2] / 100);
    if (o && o.kanal) S.hiljem(1, () => { const t = S.me.tegu; if (t && t === c.tegu && t.q) t.q.kk /= k; }); S.fx({ k: 'tolm', x: me.x + Math.cos(me.suund) * .5, y: me.y + Math.sin(me.suund) * .5, z: 1, r: .25 + n * .05 }); S.fx({ k: 'sade', x: me.x, y: me.y, z: 1.2, n: 3 + n, v: 2.4, suund: me.suund, varv: '#c8a070' }); vagi(S, 'rusikas');
  }, lopp(S) { m(S, 'rusikas').n = 0; S.puhver('rusikas', 0); } };
/* Lõng on kangelase teekond viimase 6 sekundi jooksul (punkt iga .35 m järel). Kui uus lõik ristub vanaga, on ring koos: sees olijad jäävad kinni ja lõng algab ristumiskohast otsast. Tühi ring ei tee midagi ja lõng jookseb edasi. */
const LONG = 6, SAMM = .35, ristub = (a, b, c, d) => { const x = b.x - a.x, y = b.y - a.y, X = d.x - c.x, Y = d.y - c.y, D = x * Y - y * X; if (Math.abs(D) < 1e-6) return null; const t = ((c.x - a.x) * Y - (c.y - a.y) * X) / D, u = ((c.x - a.x) * y - (c.y - a.y) * x) / D; return t >= 0 && t <= 1 && u >= 0 && u <= 1 ? { x: a.x + x * t, y: a.y + y * t } : null; };
const sees = (P, o) => { let on = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const a = P[i], b = P[j]; if ((a.y > o.y) !== (b.y > o.y) && o.x < (b.x - a.x) * (o.y - a.y) / (b.y - a.y) + a.x) on = !on; } return on; };
const longas = (S, o, p) => {
  o.longT = S.aeg + p[0]; o.longK = 1 + p[1] / 100; S.staatus(o, 'kinni', p[0], 1, S.me); if (o.nukk || o.longaga) return; o.longaga = 1; const d = o.def; o.def = Object.create(d, { kaitseb: { value: (...a) => (d.kaitseb ? d.kaitseb(...a) : 1) * (o.longT > S.aeg ? o.longK : 1) } });
};
/* Lõng maas: õhukesed kiire jupid, iga nelja punkti kohta üks. w on igal jupil natuke erinev, sest sama laiusega lähedased jupid sulataks mootor üheks kiireks. Joon on ainult selle mängija pildil (otse S.synd): sõbra võrku ta ei koorma */
const joonista = (S, q) => { const P = q.p; for (let i = 0; i < P.length - 1; i++) { const a = P[i]; if (a.nr % 4 && i) continue; const b = P[Math.min(P.length - 1, i + 4 - a.nr % 4)]; S.synd.push({ k: 'fx', fx: { k: 'kiir', x: a.x, y: a.y, z: .07, x2: b.x, y2: b.y, z2: .07, w: .081 + (Math.floor(a.nr / 4) % 40) * .0007, t: .5, varv: '#6f5f4a' } }); } };
E.lopmatulong = { kirjeldus: p => 'A thread runs behind you along the last six seconds of your path. When it closes in a ring with enemies inside, they are held for ' + sek(p[0]) + ' and take ' + p[1] + '% more damage.',
  samm(S, dt, p) {
    const q = m(S, 'lopmatulong'), me = S.me, P = q.p || (q.p = []); if (me.surnud || S.kaart.rahulik) { P.length = 0; return; } while (P.length && S.aeg - P[0].t > LONG) P.shift();
    const v = P[P.length - 1], d = v ? H(me.x - v.x, me.y - v.y) : 1; if (d > 3) P.length = 0; if (d >= SAMM) {
      const u = { x: me.x, y: me.y, t: S.aeg, nr: q.nr = num(q.nr) + 1 }; if (v && d <= 3) for (let i = P.length - 5; i > 0; i--) {
        const r = ristub(v, u, P[i - 1], P[i]); if (!r) continue; const ring = [r].concat(P.slice(i)), vang = S.kurjad.filter(o => !o.surnud && !o.peidus && !(o.puutumatu > 0) && sees(ring, o)); if (!vang.length) break; for (const o of vang) { longas(S, o, p); if (!o.arkvel) S.arata(o, me); S.fx({ k: 'juured', x: o.x, y: o.y, r: .55, t: .9 }); }
        const n = Math.min(9, ring.length), K = [...Array(n).keys()].map(j => ring[Math.floor(j * ring.length / n)]); K.forEach((a, j) => { const b = K[(j + 1) % n]; S.fx({ k: 'kiir', x: a.x, y: a.y, z: .25, x2: b.x, y2: b.y, z2: .25, w: .09 + j * .002, t: .55, varv: '#e8c98c' }); }); vagi(S, 'lopmatulong'); P.length = 0; break;
      } P.push(u);
    }
    if (P.length > 5 && iga(S, q, dt, .3)) joonista(S, q);
  },
  tabas(S, o, info, p) { if (o.nukk && !oma(info) && o.longT > S.aeg) otse(S, o, info.n * p[1] / 100, info.liik); },      // teise mängija seadme koletis: kaitseb-kordajat arvutab ainult omanik
  lopp(S) { m(S, 'lopmatulong').p = []; } };
/* Matab korraga ühe. Arv elab ainult selle ala simulatsioonis: uues alas algab see nullist. Maetu ei tõuse enam (vari ei jõudnud, muld jõudis) */
E.kirstunael = { kirjeldus: p => 'Stand still beside a slain enemy for ' + (p[0] === 1 ? 'a second' : sek(p[0])) + ' and you bury it: it never rises again, and your damage in that place is +' + p[1] + '%, up to ' + sona(p[2]) + ' times. When you go elsewhere, the count starts from zero.',
  tappis(S, o) { const q = m(S, 'kirstunael'); (q.l || (q.l = [])).push(o); if (q.l.length > 40) q.l.shift(); },
  samm(S, dt, p) {
    const q = m(S, 'kirstunael'), me = S.me; if (me.surnud) { q.paus = 0; return; } const t = paigal(S, q, dt); if (!(t > 0) || !q.l || !q.l.length || num(q.n) >= p[2]) { q.kes = null; return; }
    let o = q.kes; if (!o || !o.surnud || o.maetud) { o = null; let d = 1.9; q.l = q.l.filter(z => z.surnud && !z.kaob && !z.maetud && z.surnud < 28); for (const z of q.l) { const e = H(z.x - me.x, z.y - me.y); if (e < d) { d = e; o = z; } } q.kes = o; q.paus = 0; return; }
    if (q.paus < p[0]) return; q.paus = 0; q.kes = null; o.maetud = 1; if (S.rist) S.rist(o); q.n = num(q.n) + 1; S.puhver('kirstunael', 1e9, [['kahjup', p[1]]], { max: p[2], sea: q.n, nimi: 'Buried Here' }); S.fx({ k: 'tolm', x: o.x, y: o.y, z: .1, r: .7 }); S.fx({ k: 'laine', x: o.x, y: o.y, r: 1.1, varv: '#8d6a3c', t: .5 }); vagi(S, 'kirstunael');
  }, lopp(S) { S.puhver('kirstunael', 0); m(S, 'kirstunael').n = 0; } };
/* ================= 8. peatükk ================= */
/* Luuk läheb kinni, kui jalad on sekundi paigal (löömine luuki lahti ei tee), ja lahti kohe, kui astud */
E.aknaluuk = { kirjeldus: p => 'Stand still for a second and the shutter closes: shots deal ' + p[0] + '% less damage, you block ' + p[1] + '% more often and a blocked attacker is slowed. Your first step opens the shutter.',
  samm(S, dt, p) {
    const q = m(S, 'aknaluuk'), me = S.me; q.paus = me.surnud || me.syst || H(num(me.kx), num(me.ky)) > .35 ? 0 : num(q.paus) + dt; const kinni = q.paus >= 1; if (kinni === !!q.kinni) return; q.kinni = kinni;
    if (kinni) { S.puhver('aknaluuk', 1e9, [['blokk', p[1]]], { nimi: 'The shutter is closed' }); S.fx({ k: 'kilp', id: me.id, t: .4, varv: '#c8a070' }); } else S.puhver('aknaluuk', 0);
  },
  sai(S, kes, info, p) { const q = m(S, 'aknaluuk'); if (!q.kinni || info.dot) return; if (info.torje && kes && kes.kes === 'kuri') S.staatus(kes, 'aegl', 2.5, .4, S.me); if (!info.kaugelt) { if (info.torje) vagi(S, 'aknaluuk'); return; } info.n *= 1 - p[0] / 100; if (info.n < S.me.elu) info.surmav = 0; vagi(S, 'aknaluuk'); },
  lopp(S) { S.puhver('aknaluuk', 0); m(S, 'aknaluuk').kinni = false; } };
/* Laeng koguneb, kuni midagi ei lasta: loeb iga löök ja oskus. Uinunule (o.unes, sim-lahing.js) on järgmine löök kindel täppislöök; boss uinuma ei jää, vaid kaotab tasakaalu nagu uimastamisest */
const VAIT = 4, laadis = S => { const q = m(S, 'ohtupauk'); if (num(q.t) >= VAIT) { q.pauk = 1; S.puhver('ohtupauk', 0); } q.t = 0; };
E.ohtupauk = { kirjeldus: p => 'When the gun has been silent for ' + VAIT + ' seconds, the next hit puts everyone within ' + F(p[0]) + ' m to sleep for ' + F(p[1]) + ' seconds. A blow to a sleeper is a certain critical hit.',
  samm(S, dt) { const q = m(S, 'ohtupauk'), enne = num(q.t); if (S.me.tegu || S.me.surnud) return; q.t = enne + dt; if (enne < VAIT && q.t >= VAIT) S.puhver('ohtupauk', 1e9, [], { nimi: 'The Evening Gun is loaded' }); },
  lyok: laadis, loits(S, osk) { const o = R.oskused && R.oskused[osk]; if (!o || o.ryndab !== 0) laadis(S); },
  tabas(S, o, info, p) {
    const q = m(S, 'ohtupauk'); if (oma(info) || !q.pauk) return; q.pauk = 0; S.fx({ k: 'laine', x: o.x, y: o.y, r: p[0], varv: '#8fa6e8', t: .5 }); for (const z of S.lahedal(o.x, o.y, p[0], 'kuri')) if (S.staatus(z, 'uim', p[1], 1, S.me) && !z.boss) { z.unes = S.aeg + p[1]; S.fx({ k: 'uinub', x: z.x, y: z.y }); } vagi(S, 'ohtupauk');
  }, lopp(S) { S.puhver('ohtupauk', 0); const q = m(S, 'ohtupauk'); q.t = q.pauk = 0; } };
/* Luuk on kinni 3 s pärast viimast oskust. Tavaline löök seda lahti ei tee. Langenu, kes on siis 5 m sees, jääb magama nagu varjus (ainult seal, kus varju reegel kehtib, ja ainult enda seadme koletised) */
const LUUK = 3, PIME = 5;
E.pimelatern = { kirjeldus: p => 'If you use no skill for ' + LUUK + ' seconds, the shutter closes and it is night within ' + PIME + ' m: enemies there are ' + p[0] + '% slower. The next attack skill deals ' + p[1] + '% more damage and opens the shutter.',
  samm(S, dt, p) {
    const q = m(S, 'pimelatern'), me = S.me; if (me.surnud || S.kaart.rahulik) { q.t = 0; if (q.on) { q.on = 0; S.puhver('pimelatern', 0); } return; } if (!me.tegu || q.on) q.t = num(q.t) + dt; if (!(q.t >= LUUK)) return; if (!q.on) { q.on = 1; S.puhver('pimelatern', 1e9, [], { nimi: 'A little dark' }); }
    if (!iga(S, q, dt, .25)) return; for (const o of S.lahedal(me.x, me.y, PIME, 'kuri')) if (!o.peidus && (o.arkvel || o.boss)) S.staatus(o, 'aegl', .6, p[0] / 100, me); if (!(q.fx > S.aeg)) { q.fx = S.aeg + 1; S.fx({ k: 'udu', x: me.x, y: me.y, r: PIME, t: 1.2, varv: '#1c2447' }); } if (S.pime) S.pime(me.x, me.y, PIME);
  },
  loits(S, osk, p, c) { const q = m(S, 'pimelatern'), o = R.oskused && R.oskused[osk]; if (o && o.ryndab === 0) return; q.t = 0; if (!q.on) return; q.on = 0; S.puhver('pimelatern', 0); if (!c) return; const k = 1 + p[1] / 100; c.korda = num(c.korda || 1) * k; if (o && o.kanal) S.hiljem(1, () => { const t = S.me.tegu; if (t && t === c.tegu && t.q) t.q.kk /= k; }); vagi(S, 'pimelatern'); },
  lopp(S) { S.puhver('pimelatern', 0); const q = m(S, 'pimelatern'); q.on = q.t = 0; } };
/* Lähim ärkvel vastane 12 m sees ütleb, kus on ees ja kus taga. Edasi mineku jõud jääb sekundiks alles, sest löögi ajal jalad seisavad */
E.seisjasaapad = { kirjeldus: p => 'Moving towards the nearest enemy, and for a second after, you take ' + p[0] + '% less damage and deal ' + p[1] + '% more. Backing away you are ' + p[2] + '% slower.',
  samm(S, dt, p) {
    const q = m(S, 'seisjasaapad'), me = S.me; let v = 0, l = 12; if (!me.surnud && !me.syst) for (const o of S.kurjad) if (o.arkvel && !o.surnud && !o.peidus) { const d = S.d(o, me); if (d < l) { l = d; const kx = num(me.kx), ky = num(me.ky), k = H(kx, ky); v = k < .35 ? 0 : ((o.x - me.x) * kx + (o.y - me.y) * ky) / (k * (H(o.x - me.x, o.y - me.y) || 1)); } }
    if (v > .4) q.kuni = S.aeg + 1; const uus = v > .4 || (q.kuni > S.aeg && v > -.4) ? 1 : v < -.4 ? -1 : 0; if (v < -.4) q.kuni = 0; if (uus === num(q.n)) return; q.n = uus; if (uus > 0) { S.puhver('seisjasaapad', 1e9, [['kahjup', p[1]]], { nimi: 'Half a step on' }); vagi(S, 'seisjasaapad'); } else if (uus < 0) S.puhver('seisjasaapad', 1e9, [['liik', -p[2]]], { nimi: 'The heel won’t lift' }); else S.puhver('seisjasaapad', 0);
  },
  sai(S, kes, info, p) { if (m(S, 'seisjasaapad').n > 0 && !info.dot) { info.n *= 1 - p[0] / 100; if (info.n < S.me.elu) info.surmav = 0; } },
  lopp(S) { S.puhver('seisjasaapad', 0); m(S, 'seisjasaapad').n = 0; } };
/* ================= Pärand ================= */
/* Pikem vari kehtib ka varju reeglis: sim-vari.js loeb välja variK, sõbra seadmesse läheb see sõnumiga. Kus reeglit ei ole (Loojasaar), langeb sama suur vari ikka, aga seal annab see ainult kahju */
E.par_vari = { kirjeldus: p => 'Your shadow is ' + (p[0] === 50 ? 'poole' : p[0] + '%') + ' longer and wider. Enemies in your shadow take ' + p[1] + '% more damage from your blows. This works on Loojasaar too.',
  algus(S, p) { if (R.vari && R.vari.suurus) R.vari.suurus(S, 1 + p[0] / 100); },
  samm(S, dt, p) { const q = m(S, 'par_vari'); if (S.koos && R.vari && R.vari.suurus && iga(S, q, dt, 5)) R.vari.suurus(S, 1 + p[0] / 100); },      // kes hiljem mängu tuleb, saab ka teada
  tabas(S, o, info, p) { if (oma(info) || !(info.n > 0) || !R.vari || !R.vari.alla || !R.vari.alla(S, o)) return; otse(S, o, info.n * p[1] / 100, info.liik); S.fx({ k: 'suits', x: o.x, y: o.y, z: .2, r: .5 }); vagi(S, 'par_vari'); },
  lopp(S) { if (R.vari && R.vari.suurus) R.vari.suurus(S, 1); } };
E.par_tants = { kirjeldus: p => 'As long as you do not stand still, every second gives +' + p[0] + '% damage and +' + p[1] + '% movement speed, up to twelve times.',
  samm(S, dt, p) {
    const q = m(S, 'par_tants'), me = S.me; if (me.surnud || (H(num(me.kx), num(me.ky)) < .5 && !me.syst)) { q.paus = num(q.paus) + dt; if (q.paus > .5 && q.n) { q.n = q.t = 0; S.puhver('par_tants', 0); } return; }
    q.paus = 0; q.t = num(q.t) + dt; let uus = 0; if (q.t >= 1) { q.t -= 1; q.n = Math.min(p[2], num(q.n) + 1); uus = 1; } if (uus || (q.n && iga(S, q, dt, .25))) S.puhver('par_tants', 1.2, [['kahjup', p[0]], ['liik', p[1]]], { max: p[2], sea: q.n, nimi: 'A Little Longer' });
  }, lopp(S) { S.puhver('par_tants', 0); m(S, 'par_tants').n = 0; } };

for (const id in E) if (!VANAD.has(id)) { const f = E[id].kirjeldus; E[id].kirjeldus = p => R.yksus(f(p)); }

if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(typeof window !== 'undefined' ? window : globalThis);
