/* Tehtud skriptiga rpg/inglise/tolge.js failist demo/rpg/koletised3.js. Ära muuda käsitsi. */
'use strict';
/* Taevaraud, 9. peatüki (Suur külm) vastased ja boss. Paariline on koletised.js: see fail ainult lisab kirjeid. Reegel on failis sim-jalg.js, kavand failis rpg/MAAILM3.md.
   Pildid teeb rpg/kunst/saar3_kujud.py; härmatanu animatsioon „uni“ on lumekuju, mis ei hinga. Bossi ühised abid: R.koletised2.bossiabi (koletised2-bossid.js), viimane sõna: sim-vari.js. */
(function (G) {
const R = G.RPG = G.RPG || {}, KO = R.koletised = R.koletised || {}, J = R.jalg = R.jalg || {}, OSAD = R.simOsad = R.simOsad || {}, PI = Math.PI, H = Math.hypot, JAA = '#a9dcff';
const kol = (id, v) => { KO[id] = Object.assign({ id, kunst: id, saar: 3, r: .34, m: 1, elu: 1, kahju: 1, kaitse: .5, kiirus: 2, kaal: 1, kindel: 1, xp: 1, vastu: {} }, v); };

/* ==================== KANNULKÄIJA: käib sinu jälgedes ==================== */
/* Pime ja nähtamatu. Tuleb alati mööda sinu rada, seega on teada, kust ta tuleb. Põige katkestab raja: ta jääb selle lõppu seisma ja on 2,4 s nähtav. Pärast lööki on ta samuti hetke nähtav. */
kol('kannulkaija', { n: 'Heel-walker', liik: 'surnu', jalgne: 1, elu: 1.05, kahju: 2.6, kiirus: 4.1, kindel: 1, kaitse: .3, hingeline: 1, taip: 0, vaade: 9, xp: 1.2, vastu: { kylm: 60, tuli: -30 }, vihje: 'Walks in your footprints. Dodge aside: the trail breaks and he is left in plain sight.',
  lyogid: {
    haare: { n: 'eri', eel: .55, kestus: 1.05, kuju: 'koonus', r: 2.1, nurk: 100, kahju: .8, lukk: .7, liigub: .6, staatus: [['kinni', .9]], cd: 5, parast(S, o) { J.paljasta(S, o, J.PALJAS); } },      // haarab jalast: seisjale jõuavad teised järele
    kasi: { eel: .5, kestus: 1, kuju: 'koonus', r: 1.8, nurk: 90, kahju: 1, cd: .8, parast(S, o) { J.paljasta(S, o, J.PALJAS); } }
  },
  /* Magab raja lõpus: seitse vana jälge viivad tema juurde ja lõpevad seal */
  loo(S, o) {
    if (!J.kehtib(S)) return; if (o.arkvel || o.kutsutud) return; o.labip = J.PEIDUS; o.eiSihi = 1; const L = S.jaljed || (S.jaljed = []); let a = o.suund + Math.PI, x = o.x, y = o.y, n = 0;
    for (let i = 0; i < 7; i++) { if (!S.ruum.vaba(x, y, o.mask)) break; if (J.lumi(S, x, y)) { L.push({ x, y, a: a + Math.PI, t: S.aeg, nr: 0, oma: 0, pysiv: 1, kes: o.id }); n++; } a += Math.sin(o.id + i) * .22; x += Math.cos(a) * J.VAHE; y += Math.sin(a) * J.VAHE; }
    if (n < 3) { o.paljas = 1e9; o.labip = 1; o.eiSihi = 0; }      // jääl jälge ei ole: siis on magaja ise näha
  },
  arkas(S, o) { if (o.nid === 'viimanereis' && !o.nukk) S._kolmrada(o); if (o.paljas > 1e6) o.paljas = J.PALJAS; if (S.jaljed) for (const p of S.jaljed) if (p.kes === o.id && p.pysiv) { p.pysiv = 0; p.t = S.aeg; } },
  kaitseb: (S, o) => (o.eksinud > 0 || o.paljas > 0 ? J.KAHJU : 1),
  sai(S, o, kes, i) { if (!i.dot) J.paljasta(S, o, 1.2); },
  surm(S, o) { if (o.nid === 'viimanereis') for (const k of S.kurjad) if (k.isa === o.id && !k.surnud) { k.hukub = 1; if (!k.nukk) S.hukuta(k); } },
  mote(S, o, dt, s) {
    if (o.nid === 'viimanereis' && !(o.cd.rada > 0)) S._kolmrada(o);
    if (!J.kehtib(S) || s.kes === 'kaaslane') { if (S.kallale(o, s, 1.5, !o.cd.kasi, 2.2, .8, .2)) S.lyok(o, o.cd.haare ? 'kasi' : 'haare'); return; }
    const k = J.jargi(S, o, s, 1.6); if (k !== 'kohal') return; o.eksinud = 0; S.vaata(o, s.x, s.y, 7); if (!S.kord(o)) return; if (!o.cd.haare && !(s.st && s.st.kinni > 0)) S.lyok(o, 'haare'); else if (!o.cd.kasi) S.lyok(o, 'kasi');
  } });

/* Kolmekordne (nimega kannulkäija, lumerand:vrakk) tuleb kolme rajana korraga: keskmine on tema ise, kõrvalrajad on ainult mälestus. Nõks: põige katkestab kõik kolm; päris on suurem ja tema jälg sügavam. Kadunud rada tuleb RADA_T sekundi pärast tagasi. */
const RADA_T = 9, RAJAD = [-1.15, 1.15];
OSAD.kolmrada = {
  _kolmrada(o) {
    o.cd.rada = RADA_T; const on = this.kurjad.filter(k => k.isa === o.id && !k.surnud).map(k => k.nihe); for (const n of RAJAD) { if (on.includes(n)) continue; const x = o.x - Math.sin(o.suund) * n, y = o.y + Math.cos(o.suund) * n, k = this.loo('kannulkaija', x, y, { arkvel: true, tase: o.tase, grupp: o.grupp }); if (!k) continue; k.kutsutud = 1; k.isa = o.id; k.nihe = n; k.elu = k.eluMax *= .4; k.kahju *= .5; k.paljas = J.PALJAS; this.fx({ k: 'tolm', x: k.x, y: k.y, z: .3, r: .7 }); }
  }
};

/* ==================== HÄRMATANU: lumekuju, kelle äratavad sammud ==================== */
/* Magab püsti. Kolmas samm tema juures äratab ta ja hall pudeneb ringina laiali: sealt tuleb ära astuda. Põigates saab temast mööda. Tulega sulatatu ärkab ilma ringita, lööb nõrgemalt ja saab rohkem kahju. Ärkvel on ta aeglane ja raske.
   TALU UKSELUKK (nid ukselukk) külmub võitluse ajal kaks korda uuesti kujuks (o.ai.jaas): kahju läheb temast peaaegu mööda ja ta paraneb. Nüüd on vaja sama asja, mida enne pidi vältima: kolm sammu tema juures või tuli. */
const SULA = 1.3, JAAS = .12, JAAS_T = 11, LUKK = [.68, .36];
kol('harmatanu', { n: 'The Rimed', liik: 'koolnu', kuju: 1, elu: 2.1, kahju: 3.4, kiirus: 1.7, r: .38, kaal: 2, kindel: 2, kaitse: .9, xp: 1.5, vastu: { kylm: 75, tuli: -35 }, vihje: 'Stands still until three steps are taken beside it. Keep away, or thaw it with fire.',
  lyogid: {
    pudeneb: { n: 'eri', eel: .85, kestus: 1.35, kuju: 'ring', r: 2.7, hoiatus: 1, kindel: 1, keskelt: 1, torjumatu: 1, kahju: 1.15, liik: 'kylm', touge: 5, staatus: [['aegl', 2.2, .4]], varv: JAA, cd: 2.4 },
    kaisutab: { eel: .85, kestus: 1.5, kuju: 'koonus', r: 2.1, nurk: 95, kahju: 1.1, liik: { raud: .6, kylm: .4 }, staatus: [['kinni', .7]], cd: 3.2 },
    hingus: { n: 'eri', eel: .95, kestus: 1.6, kuju: 'koonus', r: 4.4, nurk: 58, hoiatus: 1, kahju: .8, liik: 'kylm', staatus: [['aegl', 2.2, .35]], varv: JAA, varvKaar: JAA, cd: 5.5 }
  },
  seisab: (S, o) => (!o.arkvel || o.ai.jaas > 0 ? 'uni' : 'seis'),      // lumekuju ei hinga ega liigu
  loo(S, o) { if (o.arkvel) return; S._anim(o, 'uni'); o.murdub = o.sula = 0; o.ai.lukk = 0; },
  arkas(S, o) { if (o.nukk) return; S.fx({ k: 'jaa', x: o.x, y: o.y, r: 1.4 }); if (o.sula) { o.kahju *= .75; o.viga = .9; S._anim(o, 'viga', 0, .9); } else o.ai.kohe = 1; },
  kaitseb(S, o, kes, kahju) { const tuli = !!(kahju && kahju.tuli > 0); if (!o.arkvel) { if (tuli) o.sula = 1; return 1; } if (o.ai.jaas) { if (!tuli) return JAAS; this.lahti(S, o); } return o.sula ? SULA : 1; },
  lahti(S, o) { o.ai.jaas = 0; o.murdub = 0; o.kuma = null; o.viga = 1.6; S._katkesta(o); S._anim(o, 'viga', 0, 1.6); S.fx({ k: 'jaa', x: o.x, y: o.y, r: 1.6 }); },
  sai(S, o) { if (o.nid !== 'ukselukk' || o.ai.jaas || !(o.elu / o.eluMax < LUKK[o.ai.lukk || 0])) return; o.ai.lukk = (o.ai.lukk || 0) + 1; o.ai.jaas = JAAS_T; o.murdub = 0; o.sula = 0; o.kuma = [.25, .5, .85]; S._katkesta(o); S.fx({ k: 'jaa', x: o.x, y: o.y, r: 1.5 }); },
  mote(S, o, dt, s) {
    const a = o.ai; if (a.kohe) { a.kohe = 0; S.lyok(o, 'pudeneb', { siht: s }); return; }
    if (a.jaas > 0) { if ((a.jaas -= dt) <= 0) { this.lahti(S, o); return; } o.elu = Math.min(o.eluMax, o.elu + o.eluMax * .008 * dt); if (!o.cd.pudeneb && S.d(o, s) < 6) S.lyok(o, 'pudeneb', { siht: s }); return; }
    if (S.d(o, s) < 4 && S.naeb(o, s) && !o.cd.hingus && S.kord(o)) { S.lyok(o, 'hingus'); return; } if (S.kallale(o, s, 1.6, !o.cd.kaisutab, 2.4, .8, .12)) S.lyok(o, 'kaisutab');
  } });

/* ==================== UKSE TAHA JÄÄNU: 9. peatüki boss ==================== */
/* Ta ei näe sind: ta käib sinu jälgedes nagu kannulkäija, ja tema enda rada jääb lumme (def.rajaga). UKS on kaart.uksel (maailm3.js), ilma selleta arvutatakse see tema enda kohast.
   JÄRK 1 Rada: nähtamatu, kuni lööb või eksib. Põige katkestab raja: siis on ta 4 s nähtav ja kahju on ×1,35.
   JÄRK 2 Tuisk: iga TUISU_VAHE järel tuiskab TUISK sekundit. Tuisus sinu jälgi ei ole; ta käib ringi ümber sinu ja kui tuisk vaibub, puruneb see ring samas järjekorras, milles ta käis.
   JÄRK 3 Vana rada: kui ta satub omaenda vanale rajale, jääb ta SEISAB sekundiks seda vaatama (kahju ×1,5). Vii ta sinna: tee ring ja mine üle oma jälgede.
   LÕPP: kui elu on otsas, ei löö ta enam, vaid tuleb aeglaselt sinu jälgedes (o.ai.kaib). Seisa lahtise ukse all, kuni ta on järel: SONA_T sekundi pärast ütled talle, et ta sisse tuleks. Kes seda ei tee, selle juurest läheb ta KANNATAB sekundi pärast järgmise ukse juurde: TAGASI osa elust tagasi, kõige rohkem kaks korda. */
const B2 = R.koletised2 && R.koletised2.bossiabi;
if (B2) {
const { boss, vali, loob, utleb, LG, lubatud, D } = B2, V = R.vari, TUISK = 5, TUISU_VAHE = 14, SEISAB = 5, ERK = 7, VANA = 5, RAJA_ELU = 24, SONA_T = 3, KANNATAB = 30, TAGASI = .15, KORDI = 2;
const VASTUS = 'He does not look round. He does not know that it means him.', SONA = '“Come in,” you say.', naita = f => (S, o, t) => { J.paljasta(S, o, .55); if (f) f(S, o, t); };
boss('ukseta', { n: 'The One Left Outside', saar: 3, liik: 'surnu', hingeline: 1, jalgne: 1, rajaga: RAJA_ELU, otsib: 4, tuisk: TUISK, elu: 24, kahju: 6, kiirus: 4.6, r: .42, m: 1.12, kaitse: .9, vastu: { kylm: 60, tuli: -10 }, nimed: [], sonaLipp: 'uks_ell_lahti', sonaT: SONA_T, tasakaal: 42,
  vihje: 'Reads your footprints. Break the trail with a dodge. Later, lead him across his own old trail. At the end, stand in the open doorway.',
  lyogid: {
    hingus: { n: 'eri', eel: .72, kestus: 1.25, kuju: 'koonus', r: 4.6, nurk: 80, hoiatus: 1, kahju: 1.05, liik: 'kylm', staatus: [['aegl', 1.6, .3]], varv: JAA, varvKaar: JAA, cd: 1.6, zet: 0, paus: .6, parast: naita() },
    /* Käsi hange alt: ring sinna, kus sa oled, ja kohe teine sinna, kuhu sa jõuad */
    kasi: { n: 'kobab', eel: .35, kestus: 1.1, cd: 2.6, zet: 0, kord: 1, paus: .7, f: naita((S, o, t) => S._kaed(o, t.siht, o.jark > 1 ? 3 : 2, t.korda)) },
    /* Tõukab hange: lai riba, mis lükkab */
    hang: { n: 'lyo', eel: .95, kestus: 1.5, kuju: 'riba', l: 9, w: 2.6, hoiatus: 1, kahju: 1.05, liik: { raud: .5, kylm: .5 }, touge: 11, torjumatu: 1, cd: 4, zet: 0, paus: .7, parast: naita((S, o, t) => { const h = t.oht; for (let i = 1; i < 6; i++) S.fx({ k: 'tolm', x: h.x + Math.cos(h.suund) * i * 1.6, y: h.y + Math.sin(h.suund) * i * 1.6, z: .2, r: .9 }); }) },
    /* Koputab jääd: kolm rõngast järjest seest väljapoole; nende vahele saab astuda */
    koputab: { n: 'koputab', eel: .5, kestus: 2.3, cd: 9, zet: 0, kord: 1.05, paus: .6, f: naita((S, o, t) => { for (let i = 0; i < 3; i++) S.hiljem(i * .55, () => { J.paljasta(S, o, 1); S.hoog(o, { kuju: 'ring', x: o.x, y: o.y, r0: i ? i * 2.4 : 0, r: (i + 1) * 2.4, t: .85, varv: JAA }, 1.05 * t.korda, 'kylm', { torjumatu: 1 }); }, o); }) }
  },
  loo(S, o) { o.ai = { paus: 1.2, tuisk: 0, tt: 3, vcd: 3, vaatab: 0, kordi: 0, ara: 0 }; o.lyokHoog = 1; o.hyytud = o.kutsutud1 = o.lopeb = o.eiTouse = o.sisse = o.viga = o.eksinud = 0; o.paljas = 1e9; },      // enne võitlust seisab ta laeva ees ja on näha
  arkas(S, o) { o.paljas = 2.2; },
  jark(S, o, j) { const a = o.ai; a.tuisk = 0; a.tt = j === 2 ? 1.5 : TUISU_VAHE * .7; a.vaatab = 0; a.vcd = 2; o.eksinud = 0; J.paljasta(S, o, 1.6); },
  sai: (S, o) => S._ukseJark(o),
  kaitseb(S, o) { const a = o.ai; return a.ara > 2 ? .1 : a.vaatab ? 1.5 : o.eksinud > 0 ? J.KAHJU : 1; },
  /* Tuisu kell käib igas seadmes; edasi mõtleb ainult see seade, mis teda juhib */
  igal(S, o, dt) { const a = o.ai; if (o.surnud || !o.arkvel) { a.tuisk = 0; return; } if (a.tuisk > 0) a.tuisk = Math.max(0, a.tuisk - dt); if (!o.nukk) S._ukseta(o, dt); },
  sonum(S, o, mis, x) { const a = o.ai; if (mis === 1) a.tuisk = Math.min(TUISK, x || TUISK); else if (mis === 3) { a.kaib = { t: 0, vork: 1 }; a.tuisk = 0; } else if (mis === 4) { a.kaib = null; if (!o.sisse && !o.surnud) S.fx({ k: 'touseb', id: o.id, x: o.x, y: o.y }); } },
  mote(S, o, dt, s) {
    const a = o.ai, j = o.jark; if (a.kaib) { S._ukseKaib(o, dt); return; } if (a.tuisk > 0) { S._tuisus(o, dt, s); return; }
    if (!J.kehtib(S)) o.paljas = 1; if (!(o.eksinud > 0)) a.kobas = 0; else if (!a.kobas && o.eksinud < 2.4) { a.kobas = 1; const x = s.x + (S.rnd() - .5) * 4, y = s.y + (S.rnd() - .5) * 4; S._kaed(o, { x, y, kx: 0, ky: 0 }, 1, .9); }      // eksinuna kobab ta hange alt, umbes sinna, kus sa võiksid olla
    if (!(o.eksinud > 0)) { const n = vali(S, o, dt, s, [['hingus', 8, d => d < 3.8 && S.naeb(o, s)], ['kasi', 6, d => d > 2 && d < 15], ['hang', 5, d => d > 1.5 && d < 7.5 && S.naeb(o, s)], ['koputab', j > 1 ? 7 : 0, d => d < 6.5]]); if (n) { loob(S, o, n); if (S.d(o, s) < 3 && (a.jarjest = (a.jarjest || 0) + 1) >= 3) { a.jarjest = 0; a.eemal = 1.5; } return; } }
    if (a.eemal > 0) { a.eemal -= dt; if (!(o.eksinud > 0)) { S.eemale(o, s.x, s.y, 1.25, 0); return; } }      // kolme löögi järel astub ta sinu juurest ära ja kaob; siis tuleb ta uuesti rada mööda
    if (j === 3 && S._vanalRajal(o)) return; const k = J.kehtib(S) ? J.jargi(S, o, s, 2, 1) : 'kohal'; if (k === 'kohal') { o.eksinud = 0; S.vaata(o, s.x, s.y, 4); if (S.d(o, s) > 2) S.astu(o, s.x, s.y); } else if (k === 'eksis' && !(o.eksinud > 0) && a.jo > 1.5) S.astu(o, s.x, s.y, .8);      // jääl seisja jälge ei jäta: siis tuleb ta kuulmise järgi, aeglasemalt
  },
  enneSurma(S, o, kes, inf) {
    const a = o.ai; if (o.lopeb || o.eiTouse || (a.kordi || 0) >= KORDI) { a.kaib = null; a.tuisk = 0; return true; } o.elu = 1; if (a.kaib) return false; o._tapja = kes || null; o._tapinf = inf || null; S._katkesta(o); Object.assign(a, { kaib: { t: 0 }, tuisk: 0, vaatab: 0 }); o.st = {}; o.stt = {}; o.murtud = o.eksinud = 0; o.peidus = 0; o.puutumatu = 1; o.viga = 1.1; S._anim(o, 'viga', 0, 1.1); o.paljas = 1e9; o.jark = 3;
    S.fx({ k: 'koitlaheb', id: o.id, x: o.x, y: o.y }); if (lubatud(S, o)) S.teata({ k: 'opetus', id: o.t, oid: o.id }); V.saada(S, 'k', o.vid, 3, 0); return false;
  },
  sonaAeg: (S, o) => !!o.ai.kaib && (!!o.ai.kaib.vork || o.ai.kaib.t > 1.2),
  sonaKoht: (S, o, h) => S._uksel(o, h),
  sona(S, o) { const a = o.ai, on = lubatud(S, o); o.eiTouse = 1; a.kaib = null; S._katkesta(o); o.puutumatu = o.viga = 2.6; o.sisse = .001; S.nimiMurrab(o, 2.4); if (on) { this.oeldud(S, o); V.saada(S, 's', o.vid); } V.saada(S, 'k', o.vid, 4, 0); S.hiljem(2.2, () => { if (o.surnud) return; o.lopeb = 1; o.puutumatu = o.viga = 0; o.elu = 0; S._sure(o, S.me, null); }); },
  oeldud(S, o) { o.sisse = o.sisse || .001; const q = LG(o.t).sona; S.teata({ k: 'sona', id: o.t, oid: o.id }); if (!(q && R.lugu.sona)) utleb(S, o, (q && q.tekst) || SONA, 'sona', 'mina', S.K.nimi || '', S.me.id); },
  hyya(S, o) { if (!o.kutsutud1) { this.vastab(S, o); V.saada(S, 'h', o.vid); } return false; },
  vastab(S, o) { o.kutsutud1 = 1; utleb(S, o, LG(o.t).tekstHyyd || VASTUS, 'hyyd'); }
});

OSAD.ukseta = {
  _lahtiuks(o) { if (o._uks) return o._uks; const u = this.kaart.uksel; return (o._uks = u ? { x: u.x, y: u.y } : { x: o.kodu.x, y: o.kodu.y + 6 }); },
  /* Kas h seisab lahtise ukse all ja boss on talle järele jõudnud */
  _uksel(o, h) { const u = this._lahtiuks(o); return H(h.x - u.x, h.y - u.y) < 1.7 && this.d(o, h) < 5; },
  _ukseJark(o) { const L = o.def.jargud, a = o.ai; if (o.surnud || o.nukk || a.kaib || a.jt > this.aeg || o.jark - 1 >= L.length || !(o.elu / o.eluMax < L[o.jark - 1])) return; o.jark++; this.uusJark(o); a.jt = this.aeg + 1.5; },
  /* Kellad: tuisk, vaatamine, uksest sisse astumine */
  _ukseta(o, dt) {
    const a = o.ai; if (a.kordi === undefined) Object.assign(a, { kordi: 0, tuisk: 0, tt: 6, vcd: 3, vaatab: 0, ara: 0 });      // seade sai ta just enda juhtida
    if (o.sisse) { const u = this._lahtiuks(o), c = u.x - o.x, n = u.y + 1.1 - o.y, l = H(c, n) || 1; o.suund = this._poora(o.suund, Math.atan2(n, c), 5 * dt); if (l > .3) { this.ruum.liiguta(o, c / l * 1.7 * dt, n / l * 1.7 * dt); if (o.anim.n !== 'liigu') this._anim(o, 'liigu'); else o.anim.t += dt; } return; }
    if (a.kaib) { a.kaib.t += dt; o.puutumatu = Math.max(o.puutumatu, .3); if (a.kaib.t > KANNATAB) this._ukseLaheb(o); return; } this._kaugel(o, dt); this._ukseJark(o); if (a.vcd > 0) a.vcd -= dt; if (o.jark !== 2 || a.tuisk > 0) return;
    if ((a.tt -= dt) <= 0 && !o.tegu && !a.vaatab && !(o.viga > 0 || o.murtud > 0 || o.puutumatu > 0)) { a.tuisk = TUISK; a.tt = TUISU_VAHE - TUISK; a.t0 = this.aeg; a.kx = this.me.x; a.ky = this.me.y; a.kn = Math.atan2(o.y - this.me.y, o.x - this.me.x); a.purunes = 0; a.kcd = 1; o.eksinud = 0; V.saada(this, 'k', o.vid, 1, TUISK); this.fx({ k: 'laine', x: o.x, y: o.y, r: 9, t: .9, varv: '#dfeeff' }); }
  },
  /* Tuisus: käib ringi ümber kangelase ja sirutab hange alt käsi; lõpus puruneb tema rada */
  _tuisus(o, dt, s) {
    const a = o.ai; a.kx += (s.x - a.kx) * dt * .3; a.ky += (s.y - a.ky) * dt * .3; if (a.tuisk < 1.1) { if (!a.purunes) { a.purunes = 1; this._rajaPurunemine(o); } return; }
    if ((a.kcd -= dt) <= 0) { a.kcd = 1.5; this._kaed(o, s, 1, 1); } let i = 0; do { const x = a.kx + Math.cos(a.kn) * 4.6, y = a.ky + Math.sin(a.kn) * 4.6; if (H(x - o.x, y - o.y) > 1.1 && this.ruum.vaba(x, y, o.mask)) { this.astu(o, x, y, 1.5); return; } a.kn += .3; } while (++i < 12);
  },
  _rajaPurunemine(o) { const a = o.ai, L = (this.jaljed || []).filter(p => p.kes === o.id && p.t >= a.t0); let v = null, i = 0; for (const p of L) { if (v && H(p.x - v.x, p.y - v.y) < 1.25) continue; v = p; this.hiljem(i++ * .1, () => this.hoog(o, { kuju: 'ring', x: p.x, y: p.y, r: 1.35, t: .95, varv: JAA }, 1, 'kylm', { torjumatu: 1 }, { k: 'jaa', r: 1 }), o); } },
  _kaed(o, s, n, korda) { for (let i = 0; i < n; i++) this.hiljem(i * .4, () => { const p = i % 2 ? this.ennusta(s, .6) : s; this.hoog(o, { kuju: 'ring', x: p.x, y: p.y, r: 1.45, t: .95, varv: JAA }, korda, 'kylm', { staatus: [['aegl', 1.2, .3]] }, { k: 'jaa', r: .8 }); }, o); },
  /* Järk 3: kas ta seisab omaenda vanal rajal */
  _vanalRajal(o) {
    const a = o.ai; if (a.vcd > 0 || a.vaatab || o.murtud > 0 || o.puutumatu > 0 || !this.jaljed) return false; const T = this.aeg, p = this.jaljed.find(p => p.kes === o.id && T - p.t > VANA && H(p.x - o.x, p.y - o.y) < .7); if (!p) return false;
    a.vaatab = 1; a.vcd = SEISAB + ERK; o.eksinud = 0; o.suund = p.a; J.paljasta(this, o, SEISAB + .4); const lopp = (S, q) => { q.ai.vaatab = 0; q.ai.paus = .15; }; this.alusta(o, 'seis', .2, SEISAB, null, { kindel: 1, zet: 0, lopp, katkes: lopp }); this.fx({ k: 'tukub', id: o.id, x: o.x, y: o.y, t: SEISAB }); return true;
  },
  /* Lõpp: tuleb aeglaselt selle kangelase jälgedes, kes on uksele lähemal */
  _ukseKaib(o, dt) { const u = this._lahtiuks(o), L = [this.me].concat(this.teised).filter(h => !h.surnud && !h.eemal).sort((a, b) => H(a.x - u.x, a.y - u.y) - H(b.x - u.x, b.y - u.y)), h = L[0]; o.paljas = 1e9; if (o.eksinud > 1.5) o.eksinud = 1.5; if (!h) return; if (!J.kehtib(this)) { if (this.d(o, h) > 1.6) this.astu(o, h.x, h.y, .5); return; } if (J.jargi(this, o, h, 1.7, .55) === 'kohal') this.vaata(o, h.x, h.y, 4); else if (!(o.eksinud > 0) && o.ai.jo > .8) this.astu(o, h.x, h.y, .55); },
  _ukseLaheb(o) { const a = o.ai; a.kaib = null; a.kordi++; o.elu = Math.max(1, o.eluMax * TAGASI); o.puutumatu = .6; o.viga = 0; o.paljas = 1; a.paus = 1.2; a.jt = this.aeg + 2; o.jark = 3; this.fx({ k: 'touseb', id: o.id, x: o.x, y: o.y }); V.saada(this, 'k', o.vid, 4, 0); }
};
}
if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(typeof window !== 'undefined' ? window : globalThis);
