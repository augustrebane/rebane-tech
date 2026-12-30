/* Tehtud skriptiga rpg/inglise/tolge.js failist demo/rpg/reeglid.js. Ära muuda käsitsi. */
'use strict';
/* Taevaraud: kangelase reeglid. Klassid, relvaliigid, kasvukõverad, arvutatud näitajad, tasemed ja punktid.
   Puhas loogika ilma DOM-ita. Oskused on failis oskused.js, koletised failides koletised*.js, simulatsioon failides sim*.js. */
(function (G) {
const R = G.RPG = G.RPG || {};
const Q = R.reeglid = R.reeglid || {};
const F = Q.arv = (v, d) => { const p = Math.pow(10, d || 0); return String(Math.round(v * p) / p).replace('.', '.').replace('-', '−'); };
const vahe = (a, b) => { a = Math.round(a); b = Math.round(b); return a === b ? F(a) : F(a) + '–' + F(b); };
Q.LIIGID = ['raud', 'tuli', 'kylm', 'pikne', 'myrk', 'hing'];
/* Kui hästi seda liiki kahju vastasele mõjub: 1 hästi, 0 tavaliselt, −1 halvasti. Selle järgi on kahjuarv suur või tuhm ja vastase nime all on märgid. Raua puhul loeb kaitse sama taseme kangelase vastu */
Q.moju = (o, liik) => { if (!o) return 0; if (liik === 'raud') { const k = (o.kaitse || 0) * (1 - (o.lahti ? o.lahti.v : 0)); return k / (k + Q.KOVER.C(o.tase || 1)) >= .4 ? -1 : 0; } const v = (o.vastu && o.vastu[liik]) || 0; return v <= -15 ? 1 : v >= 40 ? -1 : 0; };

/* ---------- Kasvukõverad: keskmise (sinise ja kollase) varustuse tugevus tasemel t. Sama skaala on loot'il; koletised on tehtud selle järgi. ---------- */
Q.KOVER = {
  relv: t => 5.5 * Math.pow(1.068, t - 1),        // relva keskmine kahju × löögikiirus; kahe käe relv (koot, vikat, oda) 1,45 korda rohkem
  kaitse: t => 12 + 6.5 * t + .14 * t * t,        // kogu varustuse kaitse kokku
  C: t => 40 + 14 * t,                            // raudkahju väheneb: kaitse / (kaitse + C(ründaja tase)), kuni 75%
  pohi: t => 4 + 1.3 * t,                         // põhiomaduse lisa
  elu: t => 13 + 5.5 * t + .167 * t * t,          // elu lisa
  vastu: t => 1.25 * t, kahjup: t => 13 + 1.9 * t, krit: t => .37 * t, kritk: t => 2.5 * t, kiirus: t => .7 * t, liik: t => .4 * t
};
const kasvab = t => Math.min(1, (t - 1) / Q.ALGUS.kasv);                                              // koletiste lisakasv
Q.koletiseElu = t => 30 * (1 + .16 * (t - 1)) * Math.pow(1.083, t - 1) * (1 + .5 * kasvab(t));
/* Iga taseme kindel leid (1.48) teeb kangelase tugevamaks: esimesel saarel on vastastel selle eest rohkem elu, alates 38. tasemest (teine saar) enam mitte. Boss saab ainult esimesel saarel kolmandiku: bossivõitlus ei tohi pikemaks minna. */
Q.leiuElu = (t, boss) => 1 + Q.ALGUS.leid * R.piira((t - 4) / 12, 0, 1) * (1 - R.piira((t - 30) / 8, 0, 1)) * (boss ? .33 : 1);
/* Raskuse kõver. Koletised on sätitud PÄRIS rännaku järgi (test f6-rada.js: päris alad, leiud, küla), mitte tasemele täpselt vastava varustuse järgi: leiud on kangelasest 3–5 taset maas.
   kahju, kuni: 1. tasemel löövad vastased nii palju nõrgemini ja see kaob tasemeks `kuni` · klass, klassini: lähivõitleja saab alguses vähem kahju · kaks: ala selle tasemeni lööb korraga ainult kaks
   · xp: esimeste tasemete jaoks vajalikud tapmised · kasv: mitme taseme jooksul lisanduvad elu +50% ja kahju +15%
   · leid: iga taseme kindel leid (R.loot.tasemeleid) teeb kangelase tugevamaks, selle võrra on 16. tasemest alates vastastel elu juurde */
Q.ALGUS = { kahju: .5, kuni: 24, klass: { sulane: .35, kytt: .27, noid: .05 }, klassini: 22, kaks: 14, xp: [6, 7], kasv: 30, leid: .5 };
Q.koletiseKahju = t => (8.5 + 2.5 * t * (1 + .008 * t)) * (1 - Q.ALGUS.kahju * R.piira((Q.ALGUS.kuni - t) / (Q.ALGUS.kuni - 1), 0, 1) + .15 * kasvab(t));
Q.algaja = K => 1 - (Q.ALGUS.klass[K.klass] || 0) * R.piira((Q.ALGUS.klassini - K.tase) / (Q.ALGUS.klassini - 1), 0, 1);      // kangelase saadud kahju kordaja
/* Kogemus. K.xp on edenemine praegusel tasemel (0 … xpPiir). */
Q.MAX_TASE = 50;      // 10. peatükiga (lugu4.js) on piir 60. Üle 50 tõusnud kangelase tase on ka väljal edu.ule: leht, mis tunneb ainult 50 taset, kärbib K.tase ära, aga selle välja jätab alles
Q.PIIR0 = 50;
const jataUle = K => { if (K.tase > Q.PIIR0 && K.edu) K.edu.ule = K.tase; };
/* Mitu mängijat on koos (koos.js): koletise elu ja löögi kordaja. Kogemuse ja saagi saab igaüks täies mahus. */
/* Karja kasv: mitu korda on kambad suuremad, kui paika tullakse mitmekesi (nii jätkub vastaseid ka sellele, kes ees ei jookse). Sama võrra on ühel vastasel siis vähem elu juurde ja kogemust vähem. */
Q.hulgaKari = n => 1 + .3 * (Math.max(1, Math.min(4, n)) - 1);
Q.hulgaElu = n => 1 + .6 * (Math.max(1, n) - 1); Q.hulgaKahju = n => 1 + .08 * (Math.max(1, n) - 1);
/* Langemine koos mängides: mitu sekundit enne tõusmist, kui sama võitluse ajal langetakse n-ndat korda; sõber langenu kõrval (kuni 3 m) kiirendab aega nii mitu korda */
Q.LANGEB = { oota: n => 4 * Math.min(3, Math.max(1, n)), vahe: 45, abi: 3, ligi: 3 };
/* Mandri (10. peatükk) alad on kangelasest mitu taset kõrgemad: seal annab endast kõrgem vastane rohkem kogemust, iga taseme kohta 100% juurde. Kui tase on järel, lisa kaob */
Q.jarele = (tase, vastane, ala, koos) => (ala && R.loot && R.loot.mandril && R.loot.mandril(ala.id) ? 1 + R.piira(vastane - tase, 0, 5) : koos ? 1 + .25 * R.piira(vastane - tase - 1, 0, 6) : 1);      // koos: sõbrast maha jäänu saab igaühelt rohkem, kuni on järel
/* Kari (M.KARI, 1.48): vastaseid on k korda rohkem. Mitu korda on siis ühe vastase elu, löök ja kogemus väiksem */
Q.KARI = { elu: k => Math.pow(k, -.05), kahju: k => Math.pow(k, -.15), xp: k => (k > 1 ? 1 / (k * 1.15) : 1) };
Q.koletiseXp = t => 6 * (1 + .25 * (t - 1)) * Math.pow(1.03, t - 1);
/* Mitu tavalist koletist on ühe taseme jaoks vaja. Pärast 38. taset on kõver laugem, sest seal käib teise saare lugu: 38 → 50 on 2026 tavalist. Q.saar2 = 0 annab vana kõvera (3346), seda vajavad ainult testid */
Q.saar2 = Q.saar2 === undefined ? 1 : Q.saar2;
const tapmisi1 = t => (t <= 36 ? Math.min(Q.ALGUS.xp[0] + Q.ALGUS.xp[1] * t, 52 + 1.3 * t) : 98.8 + 24 * (t - 36)), xpPiir1 = t => (t >= Q.MAX_TASE ? Infinity : Math.round(Q.koletiseXp(t) * tapmisi1(t)));
Q.tapmisi = t => (Q.saar2 && t > 38 ? 146.8 + 4 * (t - 38) : tapmisi1(t));
Q.xpPiir = t => (t >= Q.MAX_TASE ? Infinity : Math.round(Q.koletiseXp(t) * Q.tapmisi(t)));
Q.RASKUSED = [
  { n: 'Time of souls', elu: 1, kahju: 1, kiirus: 1, lisa: 0, vastu: 0, zet: 0, xp: 1 },
  { n: 'Time of hunger', elu: 1.35, kahju: 1.2, kiirus: 1.06, lisa: 1, vastu: 10, zet: 1, xp: 1.15 },
  { n: 'Time of plague', elu: 1.8, kahju: 1.42, kiirus: 1.12, lisa: 1, vastu: 20, zet: 2, xp: 1.3 }
];

/* ---------- Relvaliigid: tavaline löök. kiirus = lööki sekundis, eel = tabamuse hetk (osa löögi ajast), ulatus m, nurk kraadides,
   liigub = kui kiiresti saab löögi ajal liikuda, vap = kui hästi see vastase tasakaalust välja lööb, kasi = mitu kätt.
   Kui loot on olemas, tulevad kahju, kiirus ja ulatus temalt (R.loot.relv). ---------- */
R.RELVAD = {
  koot:   { n: 'Flail',   kasi: 2, kiirus: 1.0,  eel: .44, ulatus: 2.5, nurk: 115, liigub: .3,  vap: 1.5, touge: 2.2, anim: 'lyo2', omadus: 'Every third blow slams down: it hits all around and may stun.' },
  vikat:  { n: 'Scythe',  kasi: 2, kiirus: .9,   eel: .46, ulatus: 2.9, nurk: 175, liigub: .3,  vap: 1.2, touge: 1.2, anim: 'lyo2', omadus: 'Wide blow. The sharp tip (further than 1.7 m) deals 35% more damage.' },
  oda:    { n: 'Spear',    kasi: 2, kiirus: .85,  eel: .42, ulatus: 3.5, nurk: 20,  riba: 1.05, liigub: .3, vap: 1.3, touge: 2.4, anim: 'torge', omadus: 'A long thrust goes through everyone standing in line. The first of them takes 25% more damage.' },
  kirves: { n: 'Axe', kasi: 1, kiirus: 1.2,  eel: .42, ulatus: 2.0, nurk: 85,  liigub: .3,  vap: 1.3, touge: 1.5, anim: 'lyo',  omadus: 'Every hit strips armour from the enemy, up to five times.' },
  nui:    { n: 'Club',    kasi: 1, kiirus: 1.1,  eel: .44, ulatus: 2.1, nurk: 105, liigub: .35, vap: 2.1, touge: 2.6, anim: 'lyo',  omadus: 'A heavy smack: pushes back and staggers enemies most easily.' },
  mook:   { n: 'Sword',   kasi: 1, kiirus: 1.45, eel: .36, ulatus: 2.2, nurk: 100, liigub: .4,  vap: .9,  touge: .8,  anim: 'lyo',  omadus: 'After a dodge or a block the next blow deals 60% more damage.' },
  nuga:   { n: 'Knife',   kasi: 1, kiirus: 2.0,  eel: .32, ulatus: 1.8, nurk: 75,  liigub: .55, vap: .5,  touge: .3,  anim: 'lyo',  omadus: '60% more damage from behind.' },
  sirp:   { n: 'Sickle',   kasi: 1, kiirus: 1.6,  eel: .36, ulatus: 1.9, nurk: 95,  liigub: .45, vap: .6,  touge: .4,  anim: 'lyo',  omadus: 'May cause bleeding and gives more power.' },
  vibu:   { n: 'Bow',   kasi: 1, kiirus: 1.3,  eel: .5,  ulatus: 14,  nurk: 0,   liigub: .65,  vap: .7,  touge: .6,  anim: 'lyo',  las: 'nool', lk: 19, omadus: 'You move faster while shooting than with other weapons.' },
  amb:    { n: 'Crossbow',    kasi: 1, kiirus: .95,  eel: .3,  ulatus: 15,  nurk: 0,   liigub: .35, vap: 1.4, touge: 3,   anim: 'lyo2', las: 'polt', lk: 25, labi: 1, omadus: 'Pierces one enemy and knocks back.' },
  pyss:   { n: 'Musket',   kasi: 1, kiirus: .5,   eel: .16, ulatus: 18,  nurk: 0,   liigub: .3,  vap: 3,   touge: 5,   anim: 'lyo2', las: 'kuul', lk: 38, labi: 2, omadus: 'Pierces two enemies and throws them off balance. Slow to load, and the bang wakes everyone near.' },
  sau:    { n: 'Staff',    kasi: 1, kiirus: 1.25, eel: .44, ulatus: 11,  nurk: 0,   liigub: .45, vap: .7,  touge: .5,  anim: 'lyo',  las: 'hing', lk: 14, liik: 'hing', omadus: 'A flying soul strike that turns towards the enemy by itself.' },
  kasi:   { n: 'Bare hands', kasi: 1, kiirus: 1.6, eel: .4, ulatus: 1.5, nurk: 80, liigub: .4, vap: .5, touge: .4, anim: 'lyo', omadus: '' }
};
const VASAK = ['kilp', 'raamat', 'latern', 'sarv', 'nuga'];

Q.KLASS = {
  sulane: { n: 'Farmhand', kelle: 'a farmhand', pohi: 'joud', om: { joud: 20, osav: 12, tark: 8, visa: 18 }, elu0: 50, eluT: 11, eluV: 4.5, vagi0: 100, vagiT: 2.5, lyok: 8, tapp: 4, liik: 4.9,
    relvad: ['koot', 'vikat', 'oda', 'kirves', 'nui', 'mook'], vasak: ['kilp'], harud: ['rehepeks', 'kivimyyr', 'raev'], esimene: 'koot', kirjeldus: 'A broad man who has threshed other people’s grain all his life. Gathers power with blows.' },
  kytt: { n: 'Hunter', kelle: 'a hunter', pohi: 'osav', om: { joud: 12, osav: 20, tark: 12, visa: 14 }, elu0: 54, eluT: 10.3, eluV: 4.4, vagi0: 100, vagiT: 5, lyok: 5, tapp: 3, liik: 5.2,
    relvad: ['vibu', 'amb', 'pyss', 'nuga'], vasak: ['nuga'], harud: ['vibu', 'pyynised', 'jalitus'], esimene: 'vibu', kirjeldus: 'A woman with a bow who knows a trail even in the dark. Moves, shoots and leaves traps behind.' },
  noid: { n: 'Witch', kelle: 'a witch', pohi: 'tark', om: { joud: 8, osav: 12, tark: 22, visa: 12 }, elu0: 53, eluT: 7.5, eluV: 3.6, vagi0: 110, vagiT: 8, lyok: 4, tapp: 2, liik: 4.9,
    relvad: ['sau', 'sirp'], vasak: ['raamat', 'latern', 'sarv'], harud: ['tulepikne', 'vesiudu', 'hinged'], esimene: 'sau', kirjeldus: 'An old man whose words are feared. His power returns fastest by itself.' }
};
const OM = ['joud', 'osav', 'tark', 'visa'];
Q.OMADUSED = { joud: 'Strength', osav: 'Agility', tark: 'Wisdom', visa: 'Grit' };
Q.JOOKE = 6;                                                        // mitu elu- ja mitu väejooki vööle mahub
Q.JOOK = { elu: .36, eluA: 1.2, vagi: .6, vagiA: .8, taast: 7 };     // osa kogusest, mõjumise aeg, joomise vahe

/* ---------- Varustus. Esemeid tõlgendab loot: loot.koik(K) annab kõik mõjud (ka baaskaitse ja tõrje), loot.relv(K) relva arvud.
   Ilma loot'ita (testid, näidisvarustus väljaga naidis) loeb selle fail ise eseme välju liik, d, k ja om. ---------- */
const omaLiik = e => { if (!e) return null; if (e.liik) return e.liik; const b = String(e.b || ''); for (const k in R.RELVAD) if (b.indexOf(k) === 0) return k; for (const k of VASAK) if (b.indexOf(k) === 0) return k; return null; };
const naidis = K => { const v = (K && K.varustus) || {}; for (const p in v) if (v[p] && v[p].naidis) return true; return false; };
Q.relv = K => {
  const e = K && K.varustus && K.varustus.relv;
  if (R.loot && R.loot.relv && !naidis(K)) try { const w = R.loot.relv(K); if (w && R.RELVAD[w.liik] && Array.isArray(w.d)) { const W = R.RELVAD[w.liik]; return { liik: w.liik, d: w.d, kiirus: w.kiirus > 0 ? w.kiirus : W.kiirus, ulatus: w.r > 0 ? w.r : W.ulatus, kasi: w.kaks ? 2 : 1 }; } } catch (er) { Q.viga = er; }
  const l = R.RELVAD[omaLiik(e)] ? omaLiik(e) : 'kasi', W = R.RELVAD[l], t = R.arv(K && K.tase, 1, 99, 1);
  return { liik: l, d: e && Array.isArray(e.d) && l !== 'kasi' ? e.d : [1 + t * .4, 3 + t * .6], kiirus: W.kiirus, ulatus: W.ulatus, kasi: W.kasi };
};
Q.vasakLiik = K => {
  const e = K && K.varustus && K.varustus.vasak; if (!e) return null; let l = null;
  if (R.loot && R.loot.liik && !naidis(K)) try { l = R.loot.liik(e); if (l && typeof l === 'object') l = l.id || l.liik; } catch (er) { Q.viga = er; }
  if (!VASAK.includes(l)) l = omaLiik(e); return VASAK.includes(l) ? l : null;
};
/* Kõik varustuse mõjud ühe loendina: [[mod…], …] */
Q.varustuseModid = K => {
  const v = (K && K.varustus) || {};
  if (R.loot && R.loot.koik && !naidis(K)) try { const m = R.loot.koik(K); if (Array.isArray(m)) return m; } catch (er) { Q.viga = er; }
  const m = []; for (const p in v) { const e = v[p]; if (!e) continue; if (e.k > 0) m.push(['kaitse', e.k]); for (const q of e.om || []) m.push(q); for (const q of e.neetud || []) m.push(q); }
  return m;
};
/* Kangelase pildid: keha rüü raskuse järgi (1 kerge, 2 keskmine, 3 raske), peakate ja relvakihid ning osade värvid (valimus.js). */
Q.kunst = K => {
  const keha = K.varustus && K.varustus.keha; let r = 1;
  if (keha) { const b = R.loot && R.loot.baasid && R.loot.baasid[keha.b], s = keha.t ? Q.KOVER.kaitse(keha.t) : 20; r = keha.raskus || (b && (b.raskus || b.kaal || b.ryy)) || (keha.k > s * .45 ? 3 : keha.k > s * .32 ? 2 : 1); }
  r = R.piira(Math.round(+r) || 1, 1, 3);
  const kuju = p => (R.valimus && R.valimus.kuju && !naidis(K) ? R.valimus.kuju(K.varustus && K.varustus[p]) : ''), kihid = [], w = Q.relv(K), v = Q.vasakLiik(K); if (w.liik !== 'kasi') kihid.push('r_' + K.klass + '_' + w.liik + kuju('relv')); if (v && v !== 'nuga' && w.kasi === 1) kihid.push('r_' + K.klass + '_' + v + kuju('vasak'));
  let ryy = null; if (R.valimus && !naidis(K)) try { const x = R.valimus.tee(K); ryy = x.ryy; if (x.peakate) kihid.unshift('p_' + K.klass + '_' + x.peakate); } catch (er) { Q.viga = er; }      // peakate ja osade värvid
  return { kunst: 'k_' + K.klass + '_' + r, kihid, ryy };
};
/* Oda torge on eraldi väikestes pakkides (…_t): neid laetakse ainult siis, kui oda on käes. */
Q.pakid = (kunst, kihid) => { const v = [kunst].concat(kihid || []).filter(Boolean); return v.some(p => /^r_sulane_oda/.test(p)) ? v.concat(v.filter(p => /^[kp]_sulane_/.test(p)).map(p => p + '_t')) : v; };

/* ---------- Näitajad ---------- */
const FLAT = { raud: 'raudK', tuli: 'tuliK', kylm: 'kylmK', pikne: 'pikneK', myrk: 'myrkK', hing: 'hingK' };
const PROTS = { raud: 'raudp', tuli: 'tulip', kylm: 'kylmp', pikne: 'piknep', myrk: 'myrkp', hing: 'hingp' };
const VASTU = { tuli: 'vtuli', kylm: 'vkylm', pikne: 'vpikne', myrk: 'vmyrk', hing: 'vhing' };
const KAKS = {}; for (const l in FLAT) KAKS[FLAT[l]] = 1;
const num = v => (typeof v === 'number' && isFinite(v) ? v : 0);
Q.arvuta = (K, lisa, varud) => {                                     // varud: varustuseModid(K) vastus, kui see on juba olemas
  const C = Q.KLASS[K.klass] || Q.KLASS.sulane, t = R.arv(K.tase, 1, 99, 1), m = {}, osk = {}, oskm = {}, eri = [], lisaOsk = {}, lisaHaru = {};
  for (const id in R.MOD) m[id] = KAKS[id] ? [0, 0] : 0;
  const pane = q => {
    if (!q) return; const id = q[0];
    if (id === 'eri') { eri.push([q[1], q.slice(2)]); return; }
    if (id === 'oskm') { const o = oskm[q[1]] || (oskm[q[1]] = {}); if (q[2] === 'liik') o.liik = q[3]; else o[q[2]] = (o[q[2]] || 0) + num(q[3]); return; }
    if (id === 'osk') { lisaOsk[q[2]] = (lisaOsk[q[2]] || 0) + num(q[1]); return; }
    if (id === 'haru') { lisaHaru[q[2]] = (lisaHaru[q[2]] || 0) + num(q[1]); return; }
    if (KAKS[id]) { m[id][0] += num(q[1]); m[id][1] += num(q[2] === undefined ? q[1] : q[2]); return; }
    if (m[id] !== undefined) m[id] += num(q[1]);
  };
  for (const q of varud || Q.varustuseModid(K)) pane(q);
  if (lisa) for (const q of lisa) pane(q);
  // oskuste astmed (esemed tugevdavad ainult õpitud oskusi)
  for (const id in K.osk || {}) { const b = num(K.osk[id]), o = R.oskused && R.oskused[id]; if (b < 1 || !o || o.klass !== K.klass) continue; osk[id] = Math.round(R.piira(b + (lisaOsk[id] || 0) + (lisaHaru[o.haru] || 0) + m.oskK, 1, 20)); }
  const w = Q.relv(K), W = R.RELVAD[w.liik], A = { tase: t, klass: K.klass, pohi: C.pohi, m, osk, oskm, eri, relv: w.liik, kasi: w.kasi, ulatus: w.ulatus, vasak: w.kasi === 2 ? null : Q.vasakLiik(K) };
  // passiivsed oskused lisavad samasuguseid omadusi
  for (const id in osk) { const o = R.oskused[id]; if (o.passiivne && o.modid) for (const q of o.modid(osk[id], A)) pane(q); }
  for (const o of OM) A[o] = Math.max(1, Math.round(num(K.om && K.om[o]) + m[o] + m.omad));
  // elu ja vägi
  A.elu = Math.max(1, Math.round((C.elu0 + C.eluT * (t - 1) + C.eluV * A.visa + m.elu) * Math.max(.1, 1 + m.elup / 100)));
  A.vagi = Math.max(10, Math.round((C.vagi0 + A.tark * .5 + m.vagi) * Math.max(.1, 1 + m.vagip / 100)));
  A.eluT = .3 + A.visa * .02 + A.elu * .001 + m.eluT; A.vagiT = C.vagiT + A.tark * .012 + m.vagiT; A.lyokVagi = C.lyok; A.tappVagi = C.tapp;
  // kahju: alus = löögi kahju enne protsente (põhiomadus on sees), oalus = sama oskuste jaoks (relva kahju sekundis), kord = protsendid liigi kaupa
  const om = 1 + A[C.pohi] / 100, rl = W.liik || 'raud', d0 = num(w.d[0]), d1 = Math.max(d0, num(w.d[1]));
  A.alus = {}; A.oalus = {}; A.kord = {}; A.kahju = {}; let kesk = 0;
  for (const l of Q.LIIGID) {
    A.kord[l] = Math.max(.1, 1 + (m.kahjup + m[PROTS[l]]) / 100);
    const f = m[FLAT[l]]; let a = Math.max(0, f[0]), b = Math.max(a, f[1]), oa = a, ob = b;
    if (l === rl) { a += d0; b += d1; oa += d0 * w.kiirus; ob += d1 * w.kiirus; }
    if (b > 0) { A.alus[l] = [a * om, b * om]; A.oalus[l] = [oa * om, ob * om]; A.kahju[l] = [a * om * A.kord[l], b * om * A.kord[l]]; kesk += (A.kahju[l][0] + A.kahju[l][1]) / 2; }
  }
  A.kiirusK = R.piira(1 + m.kiirus / 100, .4, 2.2); A.kiirus = w.kiirus * A.kiirusK; A.loits = R.piira(1 + (m.loitsuk + m.kiirus * .5) / 100, .4, 2.2);
  A.krit = R.piira(5 + A.osav * .04 + m.krit + (A.relv === 'mook' || A.relv === 'nuga' ? 5 : 0), 0, 80); A.kritk = Math.max(100, 150 + m.kritk);
  // kaitse
  A.kaitse = Math.max(0, Math.round((A.joud * .5 + m.kaitse) * Math.max(0, 1 + m.kaitsep / 100)));
  A.vastu = { raud: Math.min(75, A.kaitse / (A.kaitse + Q.KOVER.C(t)) * 100) }; for (const l in VASTU) A.vastu[l] = R.piira(m[VASTU[l]] + m.vkoik + A.tark * .04, -100, 75);
  A.blokk = A.vasak === 'kilp' ? R.piira(5 + m.blokk + A.joud * .03, 0, 60) : R.piira(m.blokk * .5, 0, 30); A.vaist = R.piira(A.osav * .03 + m.vaist, 0, 40); A.vahem = R.piira(m.vahem, -100, 60);
  A.liik = C.liik * R.piira(1 + m.liik / 100, .4, 1.6); A.taast = R.piira(m.taast, -50, 60);
  A.korje = 1.3 + Math.max(0, m.korje); A.valgus = Math.max(3, 6.5 + m.valgus); A.leid = m.leid; A.raha = m.raha; A.xp = m.xp; A.jook = Math.max(10, 100 + m.jook);
  A.poikeid = 2; A.poikeT = 4.2;                                                  // mitu põiget varuks ja mitme sekundiga üks taastub
  // eriväed võivad kõike muuta
  if (R.eri) for (const [id, p] of eri) { const x = R.eri[id]; if (x && x.arvuta) try { x.arvuta(A, K, p); } catch (er) { Q.viga = er; } }
  // ükski arv ei tohi olla katki
  if (!(A.elu >= 1)) A.elu = 1; if (!(A.vagi >= 0)) A.vagi = 0; if (!(A.kiirus > 0)) A.kiirus = 1; if (!(A.liik > 0)) A.liik = 1;
  A.dps = kesk * A.kiirus * (1 + A.krit / 100 * (A.kritk - 100) / 100);
  return A;
};
/* Oskuse arvud praeguste näitajatega: a aste, kk kahju kordaja, ala raadiuse kordaja, lask, korda, kest kestuse kordaja, hind, taast, liik + oskuse enda arvud. */
Q.oskP = (A, id, aste) => {
  const o = R.oskused[id], a = aste || A.osk[id] || 1, x = A.oskm[id] || {}, q = Object.assign({ id, a }, o.arvud ? o.arvud(a, A) : {});
  q.kk = Math.max(.1, 1 + (x.kahju || 0) / 100); q.ala = Math.sqrt(R.piira(1 + (A.m.ala + (x.ala || 0)) / 100, .25, 9)); q.lask = Math.max(0, Math.round((x.lask || 0) + (o.las ? A.m.lask : 0)));
  q.korda = R.piira(Math.round(x.korda || 0), 0, 8); q.kest = R.piira(1 + (A.m.kestus + (x.kestus || 0)) / 100, .2, 5); q.kestO = R.piira(1 + (x.kestus || 0) / 100, .2, 5);   // kestO: staatuste jaoks, sest üldine lisa tuleb S.staatus-e sees
  q.hind = Math.max(0, (typeof o.vagi === 'function' ? o.vagi(a) : o.vagi || 0) * Math.max(0, 1 + (x.hind || 0) / 100));
  q.taast = Math.max(0, (typeof o.taast === 'function' ? o.taast(a) : o.taast || 0) * R.piira(1 - (A.taast + (x.taast || 0)) / 100, .25, 2));
  q.liik = x.liik && R.KAHJU[x.liik] ? x.liik : o.liik || 'raud'; q.muudetud = !!(x.liik && R.KAHJU[x.liik]);
  return q;
};
/* Oskuse kahju [vähim, suurim]; protsent on relva kahjust sekundis. Muu kui raud: kogu kahju muutub sellesse liiki. */
Q.oskKahju = (A, protsent, liik) => {
  let a = 0, b = 0; const p = protsent / 100;
  for (const l in A.oalus) { const k = liik && liik !== 'raud' ? A.kord[liik] : A.kord[l]; a += A.oalus[l][0] * k * p; b += A.oalus[l][1] * k * p; }
  return [a, b];
};
Q.oskKahjuTekst = (A, protsent, liik) => { const [a, b] = Q.oskKahju(A, protsent, liik); return vahe(Math.max(1, a), Math.max(1, b)) + ' ' + R.KAHJU[liik || 'raud'].om; };

/* ---------- Kangelane ---------- */
const TYHI = () => ({ pea: null, keha: null, kasi: null, jalg: null, voo: null, solg: null, sorm1: null, sorm2: null, relv: null, vasak: null });
const EDU = () => ({ ala: 'rand', teekivid: [], lipud: {}, yl: {}, tapetud: {}, bossid: {}, nimed: [], loetud: [], maarad: {}, malestused: {} });
const NIMED = { koot: 'Old flail', vikat: 'Worn scythe', oda: 'Bent fork', kirves: 'Blunt axe', nui: 'Cracked bat', mook: 'Rusty sword', vibu: 'Old bow', amb: 'Old crossbow', pyss: 'Rusty musket', nuga: 'Kitchen knife', sau: 'Crooked stick', sirp: 'Worn sickle', kilp: 'Plank shield', raamat: 'Tattered book', latern: 'Sooty lantern', sarv: 'Chipped horn' };
/* Lihtne ese ilma loot'ita (algvarustus ja testid). */
Q.lihtEse = (liik, tase, o) => {
  o = o || {}; const W = R.RELVAD[liik], e = { id: 'x' + liik + tase + (o.nr || ''), b: liik, liik, h: o.h || 0, t: tase, om: o.om || [], nimi: o.nimi || NIMED[liik] || liik, pesad: [], hind: Math.round(2 + tase * 3) }; if (o.naidis) e.naidis = 1;
  if (W && !o.vasak) { const k = Q.KOVER.relv(tase) * (W.kasi === 2 ? 1.45 : 1) / W.kiirus * (o.tugevus || 1); e.d = [Math.max(1, Math.round(k * 7) / 10), Math.max(2, Math.round(k * 13) / 10)]; }
  if (o.k) e.k = Math.round(o.k);
  return e;
};
Q.uusKangelane = v => {
  v = v || {}; const klass = Q.KLASS[v.klass] ? v.klass : 'sulane', C = Q.KLASS[klass];
  const K = { v: 1, id: 'k' + Date.now().toString(36) + Math.floor(Math.random() * 1e6).toString(36), nimi: String(v.nimi || '').trim().slice(0, 24) || C.n, klass, karm: v.karm ? 1 : 0, tase: 1, xp: 0, omPunkte: 0, oskPunkte: 1,
    om: Object.assign({}, C.om), osk: {}, nupud: [null, null, null, null, null, null], varustus: TYHI(), kott: [], taaler: 0, joogid: { elu: 3, vagi: 1 }, raskus: 0, edu: EDU(), aeg: 0 };
  let relv = null; if (R.loot && R.loot.tee) try { relv = R.loot.tee({ tase: 1, h: 0, liik: C.esimene, klass, rnd: R.juhus(K.id) }); } catch (e) { Q.viga = e; }
  K.varustus.relv = relv && Array.isArray(relv.d) ? relv : Q.lihtEse(C.esimene, 1);
  return K;
};
/* Salvestatud kangelane võib olla vigane: tagastab terve kangelase või null. */
Q.paranda = K => {
  if (!K || typeof K !== 'object' || !Q.KLASS[K.klass]) return null;
  const C = Q.KLASS[K.klass], n = Q.uusKangelane({ nimi: K.nimi, klass: K.klass, karm: K.karm });
  if (typeof K.id === 'string' && K.id) n.id = K.id; n.tase = Math.round(R.arv(K.tase, 1, Q.MAX_TASE, 1)); n.xp = Math.floor(R.arv(K.xp, 0, 1e12, 0)); if (n.xp >= xpPiir1(n.tase)) n.xp = 0; { const u = Math.round(R.arv(K.edu && K.edu.ule, 0, Q.MAX_TASE, 0)); if (n.tase >= Q.PIIR0 && u > n.tase) n.tase = u; }      // vana leht kärpis taseme: võtame tagasi
  while (n.tase < Q.MAX_TASE && n.xp >= Q.xpPiir(n.tase)) { n.xp -= Q.xpPiir(n.tase); if (++n.tase >= Q.MAX_TASE) n.xp = 0; }      // laugem kõver: vana salvestus, mis uue piiri juba ületas, tõuseb (punktid arvutatakse allpool)
  let om = (n.tase - 1) * 5; for (const o of OM) { const x = Math.round(R.piira(R.arv(K.om && K.om[o], 0, 999, C.om[o]) - C.om[o], 0, om)); n.om[o] = C.om[o] + x; om -= x; } n.omPunkte = om;
  const lisa = Math.round(R.arv(K.lisaOsk, 0, 20, 0)); let osk = n.tase + lisa; if (lisa) n.lisaOsk = lisa;                      // lisaOsk = ülesannete eest saadud oskuspunktid
  for (const id in (K.osk && typeof K.osk === 'object' ? K.osk : {})) { const o = R.oskused && R.oskused[id]; if (!o || o.klass !== K.klass) continue; const a = Math.round(R.piira(R.arv(K.osk[id], 0, o.max, 0), 0, osk)); if (a > 0) { n.osk[id] = a; osk -= a; } } n.oskPunkte = osk;
  const nupp = id => (typeof id === 'string' && n.osk[id] > 0 && !R.oskused[id].passiivne ? id : null); n.nupud = [0, 1, 2, 3, 4, 5].map(i => nupp(Array.isArray(K.nupud) ? K.nupud[i] : null));
  if (K.parem === null || nupp(K.parem)) n.parem = K.parem; if (nupp(K.suur)) n.suur = K.suur;      // enne versiooni 1.28 neid ei olnud: parem hiirenupp kasutas esimest nuppu, suur nupp lõi (Q.nupul)
  const ese = e => (e && typeof e === 'object' && typeof e.b === 'string' ? e : null);
  if (K.varustus && typeof K.varustus === 'object') for (const p in n.varustus) n.varustus[p] = ese(K.varustus[p]);
  n.kott = Array.isArray(K.kott) ? K.kott.filter(q => q && ese(q.e) && q.x >= 0 && q.y >= 0) : []; n.taaler = Math.floor(R.arv(K.taaler, 0, 1e9, 0)); n.raskus = Math.round(R.arv(K.raskus, 0, 2, 0)); n.aeg = R.arv(K.aeg, 0, 1e9, 0); if (K.viimati) n.viimati = R.arv(K.viimati, 0, 1e14, 0);
  n.joogid = { elu: Math.round(R.arv(K.joogid && K.joogid.elu, 0, Q.JOOKE, 0)), vagi: Math.round(R.arv(K.joogid && K.joogid.vagi, 0, Q.JOOKE, 0)) };
  const e = EDU(), k = (K.edu && typeof K.edu === 'object') ? K.edu : {}; for (const f in e) if (k[f] !== undefined && k[f] !== null && typeof k[f] === typeof e[f] && Array.isArray(k[f]) === Array.isArray(e[f])) e[f] = k[f]; for (const f in k) if (!(f in e)) e[f] = k[f]; n.edu = e; jataUle(n);
  if (e.lipud && e.lipud.lopp === 'anna' && !e.lipud.nimi_tagasi) n.nimi = '';      // kes oma nime ära andis, on ka pärast lehe avamist nimeta (kuni 1.27 sai ta siin klassi nime)
  if (n.raskus && !(e.lipud && e.lipud.lopp)) n.raskus = 0;      // raskust saab valida alles pärast oma loo lõppu; kuni 1.19 sai seda kogemata muuta sõbra maailmas, kus lugu oli läbi
  return n;
};
/* Kogemus: tagastab, mitu taset tõusti */
Q.lisaXp = (K, n) => {
  let t = 0; n = num(n); if (n <= 0 || K.tase >= Q.MAX_TASE) return 0; K.xp = num(K.xp) + n;
  while (K.tase < Q.MAX_TASE && K.xp >= Q.xpPiir(K.tase)) { K.xp -= Q.xpPiir(K.tase); K.tase++; K.omPunkte += 5; K.oskPunkte++; t++; }
  if (K.tase >= Q.MAX_TASE) K.xp = 0; jataUle(K); return t;
};
Q.panePunkt = (K, om, n) => { if (!OM.includes(om)) return { ok: false, miks: 'There is no such attribute.' }; n = Math.floor(R.arv(n, 1, 1000, 1)); if (!(K.omPunkte >= 1)) return { ok: false, miks: 'No attribute points.' }; n = Math.min(n, K.omPunkte); K.om[om] += n; K.omPunkte -= n; return { ok: true, n }; };
/* Millist taset on vaja, et võtta oskusele antud aste: iga järgmine aste nõuab kaks taset rohkem */
Q.oskTase = (id, aste) => R.oskused[id].tase + Math.max(0, aste - 1) * 2;
Q.saabOppida = (K, id) => {
  const o = R.oskused && R.oskused[id]; if (!o) return { ok: false, miks: 'There is no such skill.' }; const a = num(K.osk[id]);
  if (o.klass !== K.klass) return { ok: false, miks: 'Only a ' + Q.KLASS[o.klass].n.toLowerCase() + ' can learn this skill.' };
  if (a >= o.max) return { ok: false, miks: 'The skill is already at its highest rank.' };
  if (o.eeldus && !(K.osk[o.eeldus] >= 1)) return { ok: false, miks: 'Learn “' + R.oskused[o.eeldus].n + '” first.' };
  const t = Q.oskTase(id, a + 1); if (K.tase < t) return { ok: false, miks: 'You need level ' + t + '.' };
  if (!(K.oskPunkte >= 1)) return { ok: false, miks: 'No skill points.', punkt: 1 };
  return { ok: true };
};
Q.opi = (K, id) => {
  const s = Q.saabOppida(K, id); if (!s.ok) return s; const o = R.oskused[id], a = num(K.osk[id]); K.osk[id] = a + 1; K.oskPunkte--;
  if (!a && !o.passiivne && !K.nupud.includes(id)) { const i = K.nupud.indexOf(null); if (i >= 0) K.nupud[i] = id; }
  return { ok: true, aste: a + 1 };
};
Q.nulliHind = K => (K.tase <= 5 ? 0 : Math.round(8 * Math.pow(K.tase, 1.5) / 10) * 10);
/* Unustamine annab tagasi oskus- ja omaduspunktid (mis = 'osk' või 'om': ainult ühed) */
Q.nulli = (K, mis) => {
  const h = Q.nulliHind(K); if (num(K.taaler) < h) return { ok: false, miks: 'You need ' + h + ' thalers.', hind: h };
  const C = Q.KLASS[K.klass]; K.taaler -= h;
  if (mis !== 'om') { for (const id in K.osk) K.oskPunkte += num(K.osk[id]); K.osk = {}; K.nupud = [null, null, null, null, null, null]; delete K.parem; delete K.suur; }
  if (mis !== 'osk') for (const o of OM) { K.omPunkte += Math.max(0, K.om[o] - C.om[o]); K.om[o] = C.om[o]; }
  return { ok: true, hind: h };
};
/* Mis oskus on nupul. 0–5: klahvid 1–6 ja telefoni kaar · 6: parem hiirenupp (K.parem) · 7: telefoni suur nupp (K.suur; tühjana tavaline löök).
   Kuni paremale nupule ei ole midagi pandud, on seal sama oskus mis esimesel. Kuuel nupul on iga oskus ühe korra, paremal ja suurel võib olla sama oskus mis mõnel neist. */
Q.nupul = (K, i) => (i === 6 ? (K.parem === undefined ? K.nupud[0] : K.parem) : i === 7 ? K.suur : K.nupud[i]) || null;
/* Paneb oskuse nupule (id = null teeb nupu tühjaks). kust: nupp, millelt ta tuli. Siis vahetavad nad kohad; ainult parema ja suure nupuga nii, et kui vahetuseks midagi ei ole (seal oli tavaline löök või sama oskus on juba mujal), jääb oskus ka vanale nupule.
   Nupult nupule tõstes ei jää nii ükski oskus nuputa. */
Q.nupule = (K, i, id, kust) => {
  id = id || null; if (!(i >= 0 && i < 8) || (id && !(K.osk[id] >= 1 && R.oskused[id] && !R.oskused[id].passiivne))) return false;
  if (K.parem === undefined && K.nupud[0]) K.parem = K.nupud[0];      // esimese muutuse järel on parem nupp omaette: numbreid ümber tõstes ta enam ei muutu
  const vana = Q.nupul(K, i), sea = (n, v) => { if (n === 6) K.parem = v; else if (n === 7) K.suur = v; else K.nupud[n] = v; };
  if (i < 6) { const j = id ? K.nupud.indexOf(id) : -1; if (j >= 0) K.nupud[j] = vana; } sea(i, id);
  if (id && kust !== i && (kust > 5 || i > 5) && kust >= 0) { if (vana && vana !== id && !K.nupud.includes(vana)) sea(kust, vana); else if (kust === 7) K.suur = null; }
  return true;
};
/* Oskuse tekst liidesele: read järjekorras */
Q.oskuseTekst = (K, id, A) => {
  const o = R.oskused && R.oskused[id]; if (!o) return []; A = A || Q.arvuta(K); const a = num(K.osk[id]), nyyd = Math.max(a, A.osk[id] || 0), n = Math.max(1, nyyd), q = Q.oskP(A, id, n), read = [];
  read.push(o.tuum || ''); read.push(o.kirjeldus(n, A));
  if (o.passiivne) read.push('Always active.'); else read.push('Cost: ' + (q.hind ? '' + F(q.hind) + ' power' + (o.kanal ? ' per second' : '') : 'free') + (q.taast ? '. Recovers in ' + F(q.taast, 1) + ' seconds' : '') + '.');
  read.push(!a ? 'Not learned.' : nyyd > a ? 'Rank ' + a + ' / ' + o.max + ', with items ' + nyyd + '.' : 'Rank ' + a + ' / ' + o.max + '.');
  if (a && a < o.max) read.push('Next rank: ' + o.kirjeldus(n + 1, A));
  if (o.koos) read.push(o.koos);
  const s = Q.saabOppida(K, id); if (!s.ok && a < o.max && !s.punkt) read.push(s.miks);
  return read.filter(Boolean).map(R.yksus);
};

/* ---------- Näitajate leht ---------- */
/* Kangelase leht rühmadena. voti: peamine arv (dps, elu, kaitse, vagi), vastu: vastupidavus sellele kahjuliigile, om: põhiomadus; nende järgi paigutab liides */
Q.leht = (K, A) => {
  A = A || Q.arvuta(K); const C = Q.KLASS[K.klass], W = R.RELVAD[A.relv], P = v => F(v, 1) + '%', PL = v => (v < 0 ? '' : '+') + P(v), m = A.m;      // PL: lisa märgiga, needuse all võib see olla ka miinusega
  const pohi = o => (C.pohi === o ? 'Each point gives ' + C.kelle + ' 1% damage. ' : '');
  const kah = Object.keys(A.kahju).map(l => vahe(A.kahju[l][0], A.kahju[l][1]).replace('–', '\u2060–\u2060') + '\u00a0' + R.KAHJU[l].om).join(', ');      // vahemik ei murdu kahele reale
  const V = { tuli: 'Fire resistance', kylm: 'Cold resistance', pikne: 'Lightning resistance', myrk: 'Poison resistance', hing: 'Soul resistance' };
  const vs = [['vsKoolnu', 'the dead'], ['vsLoom', 'beasts'], ['vsOlend', 'creatures'], ['vsRaud', 'iron things'], ['vsNimetu', 'the nameless'], ['vsUnetu', 'unetute'], ['vsEliit', 'elites'], ['vsBoss', 'bosses']].filter(q => m[q[0]]);
  const muu = [['eluL', 'Life per hit', 0], ['eluI', 'Life from damage dealt', 1], ['eluTap', 'Life per kill', 0], ['vagiL', 'Power per hit', 0], ['vagiTap', 'Power per kill', 0], ['ala', 'Area', 1], ['kestus', 'Effect duration', 1], ['lask', 'Extra shots', 0], ['labi', 'Shots pierce', 0], ['kaaslK', 'Companion damage', 1], ['kaaslE', 'Companion life', 1]].filter(q => m[q[0]]);
  return [
    { ryhm: 'Attributes', read: [
      { n: 'Strength', v: F(A.joud), om: 'joud', selgitus: '' + pohi('joud') + 'Every two points give 1 armour; with a shield you block more often.' },
      { n: 'Agility', v: F(A.osav), om: 'osav', selgitus: '' + pohi('osav') + 'Raises critical hit and dodge chance.' },
      { n: 'Wisdom', v: F(A.tark), om: 'tark', selgitus: '' + pohi('tark') + 'Gives power, speeds up its return and protects a little against fire, cold, lightning, poison and soul damage.' },
      { n: 'Grit', v: F(A.visa), om: 'visa', selgitus: 'Each point gives ' + C.kelle + ' ' + F(C.eluV, 1) + ' life and speeds up its return.' } ] },
    { ryhm: 'Attack', read: [
      { n: 'Damage per second', voti: 'dps', v: F(A.dps, A.dps < 100 ? 1 : 0), selgitus: 'The average damage of ordinary blows with critical hits, before the enemy’s armour. Skills use weapon damage per second, not that of a single blow.' },
      { n: 'Blow damage', v: kah, selgitus: 'The damage of one ordinary blow. Weapon: ' + W.n.toLowerCase() + '. ' + (W.omadus || '') },
      { n: 'Attack speed', v: F(A.kiirus, 2), selgitus: 'How many ordinary blows you make per second.' },
      { n: 'Casting speed', v: P(A.loits * 100), selgitus: 'How quickly skills come out. Half of your attack speed bonus counts here too.' },
      { n: 'Critical hit chance', v: P(A.krit), selgitus: 'A critical hit deals much more damage.' },
      { n: 'Critical hit damage', v: P(A.kritk), selgitus: 'How big a critical hit is compared with an ordinary one.' },
      { n: 'Skill recovery', v: PL(A.taast), selgitus: 'How much shorter the wait for skills is.' } ].concat(vs.map(q => ({ n: 'Damage to ' + q[1], v: PL(m[q[0]]), selgitus: 'Extra damage only to these enemies.' }))) },
    { ryhm: 'Defence', read: [
      { n: 'Life', voti: 'elu', v: F(A.elu), selgitus: 'When life runs out, it is all over.' },
      { n: 'Armour', voti: 'kaitse', v: F(A.kaitse), selgitus: 'Reduces iron damage from an enemy of your level by ' + F(A.vastu.raud) + '%.' },
      { n: 'Block chance', v: P(A.blokk), selgitus: A.vasak === 'kilp' ? 'Only a quarter of a blocked blow reaches you.' : 'Without a shield, block counts for half.' },
      { n: 'Dodge chance', v: P(A.vaist), selgitus: 'The chance that a blow misses by itself. The dodge button is surer: you cannot be hit during the leap.' } ].concat(Object.keys(V).map(l => ({ n: V[l], vastu: l, v: P(A.vastu[l]), selgitus: 'Reduces this damage. 75% at most.' })), m.vahem ? [{ n: 'Damage reduction', v: P(A.vahem), selgitus: 'Reduces all damage.' }] : [], m.okas ? [{ n: 'Thorns', v: F(m.okas), selgitus: 'Whoever hits you up close takes this much iron damage.' }] : []) },
    { ryhm: 'Power and movement', read: [
      { n: 'Power', voti: 'vagi', v: F(A.vagi), selgitus: 'Skills cost power. An ordinary blow gives ' + A.lyokVagi + ' power per hit.' },
      { n: 'Power per second', v: F(A.vagiT, 1), selgitus: 'This much power returns by itself.' },
      { n: 'Life per second', v: F(A.eluT, 1), selgitus: 'This much life returns by itself.' },
      { n: 'Movement speed', v: P(A.liik / C.liik * 100), selgitus: 'How fast you walk.' } ].concat(muu.map(q => ({ n: q[1], v: q[2] ? PL(m[q[0]]) : F(m[q[0]], 1), selgitus: 'Comes from items and skills.' }))) },
    { ryhm: 'Finds', read: [
      { n: 'Find luck', v: PL(A.leid), selgitus: 'The chance that a found item is rarer.' },
      { n: 'Thalers', v: PL(A.raha), selgitus: 'You find this much more money.' },
      { n: 'Experience', v: PL(A.xp), selgitus: 'You gain levels this much faster.' },
      { n: 'Pickup range', v: F(A.korje, 1) + ' m', selgitus: 'From how far thalers and draughts come to you by themselves.' },
      { n: 'Light', v: F(A.valgus, 1) + ' m', selgitus: 'How far you see in the dark.' } ] }
  ];
};

/* ---------- Keskmine varustus testide ja häälestamise jaoks (päris esemed teeb loot; arvud on samast skaalast) ---------- */
Q.naidisvarustus = (klass, tase, o) => {
  o = o || {}; const C = Q.KLASS[klass], T = Q.KOVER, g = o.tugevus === undefined ? 1 : o.tugevus, hea = 1 + .2 * Math.min(1, (tase - 1) / 12),      // valitud relv on keskmisest parem: nii tuli välja ka päris loodiga läbimängudes
     relv = o.relv || C.esimene, W = R.RELVAD[relv], kaks = W.kasi === 2, kaal = { sulane: 1.15, kytt: 1, noid: .8 }[klass], x = v => Math.round(v * g * 10) / 10,
     paris = Math.min(1, .42 + .022 * tase);      // rüü ja vastupanu jäävad päris rännakul tasemest maha (f6-rada.js mõõdab): 1. tasemel pool, 27. tasemeks järel
  const v = TYHI(), kt = T.kaitse(tase) * kaal * g * paris, E = (liik, k, om, nr) => Q.lihtEse(liik, tase, { naidis: 1, vasak: 1, k: k * kt, om, nr, h: tase < 4 ? 0 : 2 });
  v.relv = Q.lihtEse(relv, tase, { naidis: 1, tugevus: (.6 + .4 * g) * hea, om: tase < 3 ? [] : [[C.pohi, x(T.pohi(tase) * .2)], ['kahjup', x(T.kahjup(tase) * .45)], ['kritk', x(T.kritk(tase) * .5)]] });
  if (!kaks) { const l = o.vasak || C.vasak[0]; v.vasak = E(l, l === 'kilp' ? .25 : .05, l === 'kilp' ? [['blokk', x(12 + tase * .15)], ['elu', x(T.elu(tase) * .15)]] : [['kahjup', x(T.kahjup(tase) * .25)], ['vagiT', x(.5 + tase * .03)]]); }
  v.keha = E('ryy', .4, [['elu', x(T.elu(tase) * .3)], ['vkoik', x(T.vastu(tase) * .35 * paris)]]);
  if (tase >= 2) { v.jalg = E('saapad', .15, [['liik', x(T.liik(tase))], ['elu', x(T.elu(tase) * .15)]]); v.pea = E('pea', .18, [['elu', x(T.elu(tase) * .2)], ['vkoik', x(T.vastu(tase) * .25 * paris)]]); }
  if (tase >= 3) { v.kasi = E('kindad', .12, [['kiirus', x(T.kiirus(tase) * .7)], ['krit', x(T.krit(tase) * .5)], [C.pohi, x(T.pohi(tase) * .2)]]); v.voo = E('voo', .12, [['elu', x(T.elu(tase) * .2)], ['visa', x(tase * .4)]]); }
  if (tase >= 5) { v.sorm1 = E('sormus', 0, [[C.pohi, x(T.pohi(tase) * .2)], ['kahjup', x(T.kahjup(tase) * .15)], ['krit', x(T.krit(tase) * .5)]], 1); v.sorm2 = E('sormus', 0, [[C.pohi, x(T.pohi(tase) * .2)], ['kahjup', x(T.kahjup(tase) * .15)], ['vagiT', x(.5 + tase * .03)]], 2); }
  if (tase >= 7) v.solg = E('solg', 0, [[C.pohi, x(T.pohi(tase) * .2)], ['kritk', x(T.kritk(tase) * .5)], ['vkoik', x(T.vastu(tase) * .4 * paris)]]);
  return v;
};
if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(typeof window !== 'undefined' ? window : globalThis);
