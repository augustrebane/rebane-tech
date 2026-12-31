/* Tehtud skriptiga rpg/inglise/tolge.js failist demo/rpg/koletised6.js. Ära muuda käsitsi. */
'use strict';
/* Taevaraud, 12. peatüki (Peotäis liiva, mander) vastased. Paariline on koletised.js: see fail ainult lisab kirjeid. Reegel on failis sim-kask.js, kavand failis rpg/MAAILM6.md. */
(function (G) {
const TAU = Math.PI * 2, R = G.RPG = G.RPG || {}, OSAD = R.simOsad = R.simOsad || {}, KO = R.koletised = R.koletised || {}, Z = R.kask = R.kask || {}, H = Math.hypot;
const kol = (id, v) => { KO[id] = Object.assign({ id, kunst: id, saar: 5, r: .34, m: 1, elu: 1, kahju: 1, kaitse: .5, kiirus: 2, kaal: 1, kindel: 1, xp: 1, vastu: {} }, v); }, TINT = '#6f86b8';

/* Nimega vastased: poolpertel (kirjutaja) ja kolmepitseri (pitser); nende erand on liigi enda kirjes tingimusega o.nid. Boss Revident on faili lõpus.
   POOL-PERTEL kirjutab kahe käega: SEISA ja KÄI kõrvuti, POOL_V m kummalegi poole sihist. Kahele korraga kuuletuda ei saa, ka ta ise mitte: löödud käe all jäävad mõlemad read tema enda alla.
   KOLME PITSERI KAREL jätab ühe hüppega RIDA jälge ritta, RIDA_V m vahega sinnapoole, kuhu ta hüppas. Otse eest ära jooksja jääb kinni, külje peale astuja mitte. */
const POOL_R = 2, POOL_V = 2.15, RIDA = 3, RIDA_V = 2.7, RIDA_T = .3, pertel = o => o.nid === 'poolpertel', karel = o => o.nid === 'kolmepitseri';
/* ==================== KIRJUTAJA: hoiab eemale, viskab sulgi ja kirjutab sinu alla käsu ==================== */
/* Kirjutamine võtab eelaja; siis on käsk sinu jalge all, tint märg. Kes teda selle ajal lööb, sellel läheb rida viltu: käsk jääb tema enda alla ja hakkab kohe kehtima. */
const VILTU = .15;
kol('kirjutaja', { n: 'Clerk', liik: 'surnu', elu: .95, kahju: 2.1, kiirus: 2.7, m: 1.05, kaitse: .4, laseb: 10, vaade: 12, xp: 1.5, vastu: { hing: 20, tuli: -15 }, vihje: 'What is written holds for everyone. Step out and leave the others in the ring. Struck while writing, he writes it crooked.',
  lyogid: {
    kirjutab: { n: 'eri', eel: 1.1, kestus: 1.6, zet: 0, cd: 5, alg(S, o, t) { o.oluline = 1; t.andmed = { mis: Z.LIIGID[Math.floor(S.rnd() * 3)] }; }, f(S, o, t) { o.oluline = 0; const p = S.ennusta(t.siht, .3); if (pertel(o)) S._kaksRida(o, p.x, p.y, POOL_V, 1); else S.kirjuta(p.x, p.y, t.andmed.mis, { kes: o }); }, katkes(S, o) { o.oluline = 0; } },
    sulg: { eel: .6, kestus: 1, kaugelt: 1, cd: 2.3, f(S, o, t) { for (const n of [-.16, 0, .16]) S.kolLask(o, { k: 'nool', suund: t.suund + n, kiirus: 10, ulatus: 13, r: .16, korda: .55, liik: 'raud', varv: TINT }); S.vahetab(o); } }
  },
  /* Käsk, mida ta parajasti kirjutab, loetakse enne hoopi: hoop ise võib teo juba katkestada */
  kaitseb(S, o, kes, k, i) { const t = o.tegu; if (kes && kes.kes !== 'kaaslane' && !i.dot && i.osk !== 'kask' && t && !t.tehtud && t.L === o.def.lyogid.kirjutab) { o.ai.viltu = S.aeg; o.ai.mis = t.andmed.mis; } return 1; },
  sai(S, o, kes, i) { if (i.dot || !kes || !Z.kehtib(S) || o.ai.viltu !== S.aeg) return; o.ai.viltu = -1; o.oluline = 0; S._katkesta(o); if (pertel(o)) S._kaksRida(o, o.x, o.y, POOL_V / 2, VILTU); else S.kirjuta(o.x, o.y, o.ai.mis, { kes: o, mark: VILTU }); },
  mote(S, o, dt, s) {
    const d = S.d(o, s); if (Z.kehtib(S) && !o.cd.kirjutab && d < 10 && S.naeb(o, s) && !Z.siin(S, s.x, s.y).length) { S.lyok(o, 'kirjutab'); return; }
    if (S.laskekoht(o, s, 5, 9.5, .8, !o.cd.sulg)) if (S.kord(o, 1)) S.lyok(o, 'sulg');
  } });

/* ==================== TINDIPLEKK: väike, hüppab, jääb hüppe järel paigale ==================== */
kol('tindiplekk', { n: 'Ink Blot', liik: 'olend', elu: .42, kahju: 1.35, kiirus: 3.6, m: .6, r: .28, kaitse: .2, kaal: .6, vaade: 10, xp: .5, vastu: { kylm: -20, myrk: 50 }, vihje: 'No order ever sticks in their heads. Any ring will do.',
  lyogid: { karge: { eel: .42, kestus: .75, kuju: 'ring', r: 1.05, hoiatus: 1, zet: 1, cd: 1.7, f(S, o, t) { const h = t.oht, d = Math.max(0, H(h.x - o.x, h.y - o.y) - .3), T = .24; S.syst(o, { suund: Math.atan2(h.y - o.y, h.x - o.x), kiirus: d / T, t: T, z: .9, labi: 1, lopp: () => { S.fx({ k: 'plekk', x: h.x, y: h.y, r: .6, varv: '#1d2436' }); S.lyoKuju(o, h, () => S.kolKahju(o, 1, 'myrk'), {}); } }); } } },
  mote(S, o, dt, s) { const d = S.d(o, s); if (o.ai.puhkab > S.aeg) { S.vaata(o, s.x, s.y, 6); return; } if (d < 3.4 && !o.cd.karge && S.naeb(o, s) && S.kord(o)) { const a = Math.atan2(s.y - o.y, s.x - o.x), l = Math.min(d, 3); S.lyok(o, 'karge', { x: o.x + Math.cos(a) * l, y: o.y + Math.sin(a) * l }); o.ai.puhkab = S.aeg + 1.35; return; } S.kallale(o, s, 2.6, !o.cd.karge, 3, .9, .3); } });
/* ==================== PITSER: raske, hüppab suure kaarega; kuhu maandub, sinna jääb käsk SEISA ==================== */
/* Hüppe järel seisab ta oma jälje sees paigal ja see on lubatud. Kes seisab ka, saab teda lüüa; kes eemale läheb, selle järele peab ta hüppama ja eksib ise (_loeb: hüpe loeb vastasel topelt). */
const JALG = { r: 1.95, mark: .55, kestus: 7 };
kol('pitser', { n: 'Seal', liik: 'olend', elu: 1.9, kahju: 2.9, kiirus: 1.5, m: 1.15, r: .46, kaal: 4, kindel: 2, kaitse: .8, vaade: 10, xp: 1.8, vastu: { tuli: -35, kylm: 30, veri: 60 }, vihje: 'Its print orders you to stand still. Walk away: it has to hop after you and breaks its own order.',
  lyogid: {
    hype: { eel: .8, kestus: 1.35, kuju: 'ring', r: 1.5, hoiatus: 1, zet: 1, cd: 2.6, f(S, o, t) { const h = t.oht, d = Math.max(.1, H(h.x - o.x, h.y - o.y)), T = .5; S.syst(o, { suund: Math.atan2(h.y - o.y, h.x - o.x), kiirus: d / T, t: T, z: 1.5, labi: 1, lopp: () => { if (o.surnud || o.st.uim > 0) return; S.lyoKuju(o, h, () => S.kolKahju(o, 1, 'raud'), { touge: 5, keskelt: 1 }); S.kirjuta(o.x, o.y, 'seisa', { r: JALG.r, mark: JALG.mark, kestus: JALG.kestus, kes: o }); if (karel(o)) S._jaljerida(o, t.suund); } }); } },
    kallab: { n: 'eri', eel: .75, kestus: 1.4, kuju: 'koonus', r: 2.6, nurk: 80, hoiatus: 1, zet: 0, cd: 2.4, kahju: .8, liik: 'tuli', varv: '#d8483a' }
  },
  mote(S, o, dt, s) {
    const d = S.d(o, s) - s.r; if (d < 1.9 && !o.cd.kallab && S.naeb(o, s) && S.kord(o)) { S.lyok(o, 'kallab'); return; }
    if (d > 1.7 && d < 7.5 && !o.cd.hype && S.naeb(o, s) && S.kord(o)) { const p = S.ennusta(s, .25), a = Math.atan2(p.y - o.y, p.x - o.x), l = Math.min(4.6, H(p.x - o.x, p.y - o.y)); S.lyok(o, 'hype', { x: o.x + Math.cos(a) * l, y: o.y + Math.sin(a) * l }); return; }
    if (Z.kehtib(S) && Z.siin(S, o.x, o.y).some(q => q.mis === 'seisa')) { S.vaata(o, s.x, s.y, 5); return; }
    S.kallale(o, s, 2, 0, 2.5, .8, .1);
  } });
OSAD.kaherida = {
  _kaksRida(o, x, y, v, mark) { const a = Math.atan2(y - o.y, x - o.x) + Math.PI / 2, c = Math.cos(a) * v, n = Math.sin(a) * v, k = this.rnd() < .5 ? 0 : 1; for (let i = 0; i < 2; i++) this.kirjuta(x + (i ? c : -c), y + (i ? n : -n), Z.LIIGID[i ^ k], { r: POOL_R, mark, kes: o }); },
  _jaljerida(o, a) { const x = o.x, y = o.y; for (let i = 1; i < RIDA; i++) { const p = { x: x + Math.cos(a) * RIDA_V * i, y: y + Math.sin(a) * RIDA_V * i }; if (!this.ruum.vaba(p.x, p.y, 20)) break; this.hiljem(i * RIDA_T, () => { this.fx({ k: 'tolm', x: p.x, y: p.y, z: .05, r: .6 }); this.kirjuta(p.x, p.y, 'seisa', { r: JALG.r, mark: JALG.mark, kestus: JALG.kestus, kes: o }); }, o); } }
};

/* ==================== REVIDENT: 12. peatüki boss ==================== */
/* Ta loeb ja kirjutab ja ei näe, et ise seisab rea sees. Iga KIRJUTAB s järel tuleb käsk sihi alla.
     Kui ta ise mõnes reas eksib (kõnnib läbi SEISA, lööb või seisab vales kohas), on tal käsi krampis: KRAMP s saab ta KRAMP_K korda kahju; uuesti KRAMP_CD s pärast. Liivahoop (Z.LAKS) teda ei puuduta.
   JÄRK 1 Kirjutab: üks rida. JÄRK 2 Kaks rida: kaks eri käsku, teine sinna, kuhu sa jooksed; kui sina reas eksid, tulevad kaks pitserit.
   JÄRK 3 Terve raamat: iga RAAMAT s järel üks käsk kogu saalile (SAAL_M s hoiatust, kehtib SAAL_T s). Tema löögid sobivad käsuga: SEISA ajal kukuvad lehed su ümber, KÄI ajal sinna, kus sa oled, ÄRA LÖÖ ajal tuleb ta ise. Kui keegi selle ajal ei eksi, parandab ta vea: PARANDAB s paigal, kahju PARANDAB_K korda.
   LÕPP: elu on otsas, ta ei löö enam (o.ai.ase) ja istub raamatu taha. Kes tema kõrval SONA_T s seisab, ütleb sõna. Muidu tuleb KANNATAB s pärast TAGASI osa elust tagasi, kõige rohkem KORDI korda.
   KOOS MÄNGIDES kirjutab käsud bossi omanik (teade 'c'); sõbra eksimuse ütleb omanikule teade 'g' (def.leidis); kramp, parandamine ja lõpp lähevad teistele teatega 'k' (sonum 1–4). */
const B2 = R.koletised2 && R.koletised2.bossiabi;
if (B2) {
const { boss, vali, loob, utleb, LG, lubatud } = B2, V = R.vari, KIRJUTAB = 7.5, RIDA_R = 2.8, RIDA_K = 6.5, KRAMP = 5, KRAMP_K = 1.75, KRAMP_CD = 7, RAAMAT = 14, SAAL_M = 1.6, SAAL_T = 3, PARANDAB = 4, PARANDAB_K = 2.2, PITSEREID = 2, SONA_T = 3, KANNATAB = 30, TAGASI = .15, KORDI = 2, PABER = '#e8dcc0';
const VASTUS = 'He writes a name down, holds it up to the light and strikes it out.', SONA = '“We do live here,” you say.', ring = (S, o, x, y, r, t, korda) => S.hoog(o, { kuju: 'ring', x, y, r, t, varv: PABER }, korda, 'raud', { touge: 3 }, { k: 'plekk', r: r * .5, varv: '#1d2436' });
boss('revident', { n: 'The Assessor', saar: 5, liik: 'surnu', elu: 19.5, kahju: 2.9, kiirus: 3.5, r: .55, m: 1.38, kaitse: .9, vastu: { hing: 20, tuli: -20 }, nimed: [], sonaT: SONA_T, tasakaal: 44, vihje: 'Keep the line between you and him: he will step in himself. When the book commands everyone, obey. At the end, go and stand beside him.',
  lyogid: {
    joonlaud: { eel: .72, kestus: 1.1, kuju: 'koonus', r: 3.3, nurk: 110, hoiatus: 1, kahju: 1, touge: 5, cd: 1, zet: 0, paus: .05 },
    maha: { n: 'eri', eel: .9, kestus: 1.35, kuju: 'riba', l: 10, w: 1.6, hoiatus: 1, kaugelt: 1, kahju: .95, varv: TINT, cd: 3, zet: 0, paus: .1, parast(S, o, t) { const h = t.oht; if (h) for (let i = 1; i < 6; i++) S.fx({ k: 'plekk', x: h.x + Math.cos(h.suund) * i * 1.8, y: h.y + Math.sin(h.suund) * i * 1.8, r: .45, varv: '#1d2436' }); } },
    tint: { n: 'eri2', eel: 1, kestus: 1.45, kuju: 'ring', r: 2.4, sihil: 1, hoiatus: 1, kaugelt: 1, kahju: .9, liik: { raud: .5, myrk: .5 }, varv: TINT, staatus: [['aegl', 1.2, .25]], cd: 4.2, zet: 0, paus: .1 },
    plaks: { n: 'eri2', eel: .95, kestus: 1.4, kuju: 'ring', r: 3.5, hoiatus: 1, kahju: 1, touge: 9, keskelt: 1, torjumatu: 1, cd: 5, zet: 0, paus: .1 },
    /* Loeb üle: üks, kaks, kolm. Lehed kukuvad sinna, kus sa oled ja kuhu sa jõuad */
    loeb: { n: 'eri', eel: .4, kestus: 1.4, cd: 2.8, zet: 0, kord: .8, paus: .1, f(S, o, t) { const s = t.siht, n = o.jark > 1 ? 4 : 3; for (let i = 0; i < n; i++) S.hiljem(i * .35, () => { const p = i % 2 ? S.ennusta(s, .6) : s; ring(S, o, p.x, p.y, 1.45, .9, this.kord * t.korda); }, o); } },
    kirjutab: { n: 'eri', eel: .7, kestus: 1.3, zet: 0, paus: .15, kindel: 1, f(S, o, t) { S._read(o, t.siht); } },
    raamat: { n: 'eri2', eel: .5, kestus: 1.2, zet: 0, paus: .1, kindel: 1, f(S, o) { S._saal(o); } },
    /* Saali käsu ajal: löök, mis sobib käsuga */
    lehed: { n: 'eri', eel: .3, kestus: .8, zet: 0, cd: .9, kord: .7, paus: 0, f(S, o, t) { const s = t.siht, mis = o.ai.saal && o.ai.saal.mis; if (mis === 'seisa') { const a = S.rnd() * TAU; for (let i = 0; i < 4; i++) { const u = a + i * TAU / 4; ring(S, o, s.x + Math.cos(u) * 2.7, s.y + Math.sin(u) * 2.7, 1.5, .85, this.kord * t.korda); } } else ring(S, o, s.x, s.y, 1.5, .85, this.kord * t.korda); } }
  },
  loo(S, o) { o.ai = { paus: 1, kt: KIRJUTAB * .35, rt: 4, kramp: 0, kcd: 0, par: 0, saal: null, ara: 0, kordi: 0 }; o.lyokHoog = 1; o.hyytud = o.kutsutud1 = o.lopeb = o.eiTouse = o.jaab = o.viga = 0; if (!o.nukk) S._pitseridAra(o); S._readAra(o); },
  jark(S, o) { const a = o.ai; a.kramp = 0; a.kohe = o.jark > 2 ? 'raamat' : 'kirjutab'; a.rt = RAAMAT; },
  kaitseb(S, o) { const a = o.ai; return a.ara > 2 ? .1 : a.par > 0 ? PARANDAB_K : a.kramp > 0 ? KRAMP_K : 1; },
  /* Ta ise eksis reas */
  eksis(S, o, q) { const a = o.ai; if (q.saal || a.ase || o.jaab || o.nukk || a.par > 0 || a.kramp > 0 || a.kcd > 0 || o.puutumatu > .5) return false; S._kramp(o); V.saada(S, 'k', o.vid, 1, 0); return false; },
  eksiti(S, o) { if (o.nukk) V.saada(S, 'g', o.vid); else S._viga(o, S.me); },
  leidis(S, o, kes) { S._viga(o, kes); },
  igal(S, o, dt) {
    if (o.surnud || !o.arkvel) return; const a = o.ai; if (a.par > 0) a.par -= dt; if (a.kramp > 0) { if ((a.kramp -= dt) <= 0) a.kcd = KRAMP_CD; } else if (a.kcd > 0) a.kcd -= dt;
    if (a.ase && !o.jaab) { const k = S._raamatuEes(o); if ((a.ase.v = (a.ase.v || 0) - dt) <= 0) { a.ase.v = 1.7; S.fx({ k: 'laine', x: k.x, y: k.y, r: 2.2, t: 1.5, varv: '#ffe0a0' }); } } if (!o.nukk) S._revident(o, dt);
  },
  sonum(S, o, mis) { const a = o.ai; if (mis === 1) S._kramp(o); else if (mis === 2) S._parandab(o); else if (mis === 3) { a.ase = { t: 0, vork: 1 }; S._readAra(o); } else if (mis === 4) { a.ase = null; if (!o.jaab && !o.surnud) S.fx({ k: 'touseb', id: o.id, x: o.x, y: o.y }); } },
  mote(S, o, dt, s) {
    const a = o.ai; if (a.ase) { const k = S._raamatuEes(o); if (H(k.bx - o.x, k.by - o.y) > .5) S._kohale(o, k.bx, k.by, .6); else S.vaata(o, k.x, k.y + 4, 3); return; } if (a.par > 0) return;
    if (a.kohe) { if ((a.paus -= dt) > 0) { S.vaata(o, s.x, s.y, 5); return; } const n = a.kohe; a.kohe = null; if (n === 'raamat') a.rt = RAAMAT; else a.kt = KIRJUTAB; loob(S, o, n); return; }
    if (a.saal) { if (a.saal.t < SAAL_M - .5) { S.vaata(o, s.x, s.y, 4); return; } if (a.saal.mis === 'aralyo') { if (S.d(o, s) < 2.9 && !o.cd.joonlaud) loob(S, o, 'joonlaud'); else if (S.d(o, s) > 2.2) S.astu(o, s.x, s.y); return; } if (a.saal.t < SAAL_M + SAAL_T - .9 && !o.cd.lehed) loob(S, o, 'lehed'); else S.vaata(o, s.x, s.y, 4); return; }
    if (!(a.paus > .3)) { if (o.jark > 2 && a.rt <= 0) { a.rt = RAAMAT; loob(S, o, 'raamat'); return; } if (a.kt <= 0) { a.kt = KIRJUTAB; loob(S, o, 'kirjutab'); return; } }
    const n = vali(S, o, dt, s, [['joonlaud', 7, d => d < 2.9], ['plaks', 5, d => d < 3.1], ['maha', 6, d => d > 1.6 && d < 9.2 && S.naeb(o, s)], ['tint', 5, d => d > 2.4 && d < 12 && S.naeb(o, s)], ['loeb', S.d(o, s) > 5 ? 7 : 3, d => d > 2.6 && d < 15]]); if (n) { loob(S, o, n); return; }
    if (S.d(o, s) > 2.2) S.astu(o, s.x, s.y); else S.vaata(o, s.x, s.y, 4);
  },
  enneSurma(S, o, kes, inf) {
    const a = o.ai; if (o.lopeb || o.eiTouse || (a.kordi || 0) >= KORDI || !Z.kehtib(S)) { S._pitseridAra(o); S._readAra(o); a.ase = null; return true; } o.elu = 1; if (a.ase) return false; o._tapja = kes || null; o._tapinf = inf || null; S._katkesta(o, 1); Object.assign(a, { ase: { t: 0 }, kramp: 0, par: 0, kohe: null, saal: null }); o.st = {}; o.stt = {}; o.murtud = 0; o.puutumatu = 1; o.viga = 1.1; S._anim(o, 'viga', 0, 1.1); o.jark = 3; S._pitseridAra(o); S._readAra(o);
    S.fx({ k: 'koitlaheb', id: o.id, x: o.x, y: o.y }); if (lubatud(S, o)) S.teata({ k: 'opetus', id: o.t, oid: o.id }); V.saada(S, 'k', o.vid, 3, 0); return false;
  },
  sonaAeg: (S, o) => !!o.ai.ase && (!!o.ai.ase.vork || o.ai.ase.t > 1.2),
  sonaKoht(S, o, h) { const k = S._raamatuEes(o); return H(h.x - k.x, h.y - k.y) < 2.2 && H(o.x - k.bx, o.y - k.by) < 1.5; },
  sona(S, o) { const a = o.ai, on = lubatud(S, o); o.eiTouse = 1; a.ase = null; S._katkesta(o); o.puutumatu = o.viga = 2.8; o.jaab = .001; S.nimiMurrab(o, 2.6); if (on) { this.oeldud(S, o); V.saada(S, 's', o.vid); } V.saada(S, 'k', o.vid, 4, 0); S.hiljem(2.4, () => { if (o.surnud) return; o.lopeb = 1; o.puutumatu = o.viga = 0; o.elu = 0; S._sure(o, S.me, null); }); },
  oeldud(S, o) { o.jaab = o.jaab || .001; const q = LG(o.t).sona; S.teata({ k: 'sona', id: o.t, oid: o.id }); if (!(q && R.lugu.sona)) utleb(S, o, (q && q.tekst) || SONA, 'sona', 'mina', S.K.nimi || '', S.me.id); },
  hyya(S, o) { if (!o.kutsutud1) { this.vastab(S, o); V.saada(S, 'h', o.vid); } return false; },
  vastab(S, o) { o.kutsutud1 = 1; utleb(S, o, LG(o.t).tekstHyyd || VASTUS, 'hyyd'); }
});

OSAD.revident = {
  _readAra(o) { for (const q of this.kasud || []) if (q.kes === o || !q.kes) q.kaob = 1; },
  _pitseridAra(o) { for (const k of this.kurjad.slice()) if (k.isa === o.id && !k.surnud && !k.nukk) this.kaob(k); },
  /* Rida sihi alla; alates 2. järgust teine, eri käsuga, sinnapoole, kuhu siht jookseb (seisjal tema ja saali keskkoha vahele) */
  _read(o, s) {
    const p = this.ennusta(s, .3), i = Math.floor(this.rnd() * 3); this.kirjuta(p.x, p.y, Z.LIIGID[i], { r: RIDA_R, mark: 1.1, kestus: RIDA_K, kes: o }); if (o.jark < 2) return;
    const q = this.ennusta(s, 1.2), l = H(q.x - s.x, q.y - s.y), a = l > .8 ? Math.atan2(q.y - s.y, q.x - s.x) : Math.atan2(o.kodu.y - s.y, o.kodu.x - s.x); this.kirjuta(p.x + Math.cos(a) * 4.4, p.y + Math.sin(a) * 4.4, Z.LIIGID[(i + 1 + Math.floor(this.rnd() * 2)) % 3], { r: 2.3, mark: 1.1, kestus: RIDA_K, kes: o });
  },
  /* Sama käsk ei tule kaks korda järjest */
  _saal(o) { const a = o.ai, i = a.viimMis === undefined ? Math.floor(this.rnd() * 3) : (a.viimMis + 1 + Math.floor(this.rnd() * 2)) % 3; a.viimMis = i; for (const q of this.kasud || []) q.kaob = 1; a.saal = { mis: Z.LIIGID[i], t: 0, viga: 0 }; this.kirjuta(o.kodu.x, o.kodu.y, Z.LIIGID[i], { saal: 1, r: 9, mark: SAAL_M, kestus: SAAL_T, kes: o }); this.fx({ k: 'raputus', v: .25 }); },
  /* Kangelane eksis reas või saali käsu ajal */
  _viga(o, kes) {
    const a = o.ai; if (o.surnud || a.ase || o.jaab) return; if (a.saal) { a.saal.viga = 1; return; } if (o.jark < 2 || this.aeg - (a.pitsT || -9) < 1.5) return; a.pitsT = this.aeg; let n = this.kurjad.filter(k => k.isa === o.id && !k.surnud).length;
    for (let i = 0; i < 2 && n < PITSEREID; i++, n++) { const k = this.kutsu('pitser', o.kodu.x + [-12, 12][i], o.kodu.y + [-1, 3][i], { kes: 'kuri', tase: o.tase, korda: .4, grupp: o.grupp }); if (k) { k.isa = o.id; k.kutsutud = 1; k.siht = kes || this.me; this.fx({ k: 'tolm', x: k.x, y: k.y, z: .4, r: 1.1 }); } }
  },
  _kramp(o) { o.ai.kramp = KRAMP; this.fx({ k: 'sade', x: o.x, y: o.y, z: 1.3, n: 16, v: 3, varv: TINT }); this.fx({ k: 'kuldvoru', id: o.id, t: KRAMP }); this.teata({ k: 'kramp', id: o.id, x: o.x, y: o.y }); },
  _parandab(o) { const a = o.ai; a.par = PARANDAB; a.kramp = 0; if (!o.nukk) { this._katkesta(o); o.kx = o.ky = 0; const lopp = (S, q) => { q.ai.paus = .3; q.ai.par = Math.min(q.ai.par, 0); }; this.alusta(o, 'seis', .2, PARANDAB, null, { kindel: 1, zet: 0, lopp, katkes: lopp }); } this.fx({ k: 'raputus', v: .3 }); this.fx({ k: 'kuldvoru', id: o.id, t: PARANDAB }); this.teata({ k: 'parandab', id: o.id, x: o.x, y: o.y }); },
  _revident(o, dt) {
    const a = o.ai; if (o.jaab) return; if (a.ase) { a.ase.t += dt; o.puutumatu = Math.max(o.puutumatu, .3); if (a.ase.t > KANNATAB) this._revLaheb(o); return; } this._kaugel(o, dt); if (!(a.par > 0)) { a.kt -= dt; if (o.jark > 2) a.rt -= dt; }
    /* .35 s lisaks: sõbra eksimuse teade jõuab kohale */
    const q = a.saal; if (q && (q.t += dt) > SAAL_M + SAAL_T + .35) { a.saal = null; a.kt = Math.max(a.kt, 3); if (!q.viga) { this._parandab(o); V.saada(this, 'k', o.vid, 2, 0); } }
  },
  /* Lõpp: ta istub raamatu taha kohta bx, by; kangelane seisab kohas x, y */
  _raamatuEes(o) { if (!o._raamat) { const q = this.obj.concat(this.kaart.asjad || []).find(b => b.p === 'suurraamat'), x = q ? q.x : o.kodu.x, y = q ? q.y - 2.2 : o.kodu.y + 1; o._raamat = { x, y, bx: x - 1.5, by: y + .3 }; } return o._raamat; },
  _revLaheb(o) { const a = o.ai; a.ase = null; a.kordi++; o.elu = Math.max(1, o.eluMax * TAGASI); o.puutumatu = .6; o.viga = 0; a.paus = 1.2; a.kohe = 'kirjutab'; o.jark = 3; this.fx({ k: 'touseb', id: o.id, x: o.x, y: o.y }); V.saada(this, 'k', o.vid, 4, 0); }
};
}
if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(typeof window !== 'undefined' ? window : globalThis);
