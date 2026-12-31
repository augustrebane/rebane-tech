/* Tehtud skriptiga rpg/inglise/tolge.js failist demo/rpg/koletised5.js. Ära muuda käsitsi. */
'use strict';
/* Taevaraud, 11. peatüki (Peotäis vaske, mander) vastased. Paariline on koletised.js: see fail ainult lisab kirjeid. Reegel on failis sim-kell.js, kavand failis rpg/MAAILM5.md.
   Nimega vastased: kolmeaugu (maaalune) ja hilineja (kellalooja); nende erand on liigi enda kirjes tingimusega o.nid. Boss Kellavalaja on faili lõpus. */
(function (G) {
const TAU = Math.PI * 2, R = G.RPG = G.RPG || {}, OSAD = R.simOsad = R.simOsad || {}, KO = R.koletised = R.koletised || {}, K = R.kell = R.kell || {}, H = Math.hypot;
const kol = (id, v) => { KO[id] = Object.assign({ id, kunst: id, saar: 5, r: .34, m: 1, elu: 1, kahju: 1, kaitse: .5, kiirus: 2, kaal: 1, kindel: 1, xp: 1, vastu: {} }, v); };

/* ==================== MAA-ALUNE: pime, läheb sinna, kust heli tuli ==================== */
/* Lööb kohta, mitte kangelast: S.lyok saab sihiks heli koha. Kui heli on kaugemal kui KAUGEL, läheb ta maa alt (o.peidus) ja tõuseb heli kohal üles (kerkib, ring maas ees). Kes hetkeks vait on, selle kaotab ta ära ja jääb kuulatama. */
/* KOLME AUGU PEREMEES läheb iga AUGUST s järel maa alla ja tõuseb kolmest kohast korraga. Kahes on ainult kaja (o.kaja): üks löök ja teda ei ole. Päris on seal, kus KOPS s jooksul on näha ja kuulda kopsimist (väikesed heledad ringid). Kes teda kohe pärast tõusmist lööb (LAHTI s), lööb LAHTI_K korda tugevamini. */
const KAUGEL = 4.5, ALL = 1.5, ALL_MAX = 5, YLEVAL = 3, AUGUST = 6.5, KOPS = 1.7, LAHTI = 2.6, LAHTI_K = 1.5, AUGURING = 3.1, KAJA = .3, kolm = o => o.nid === 'kolmeaugu';
const maa = (S, o, on) => { o.peidus = on ? 1 : 0; if (on) { o.st = {}; o.stt = {}; } S.fx({ k: 'tolm', x: o.x, y: o.y, z: .1, r: .7 }); };
kol('maaalune', { n: 'Underlander', liik: 'olend', pime: 1, elu: 1.1, kahju: 1.85, kiirus: 3.1, m: .82, r: .32, kaitse: .5, vaade: 2.6, xp: 1.3, vastu: { myrk: 40, hing: -15 }, vihje: 'Cannot see you, but hears you. Ring the bell and step away.',
  lyogid: {
    kraabib: { eel: .5, kestus: 1, kuju: 'koonus', r: 2, nurk: 95, kahju: 1, cd: .8 },
    kerkib: { n: 'eri', eel: .8, kestus: 1.3, kuju: 'ring', r: 1.7, hoiatus: 1, kahju: 1.2, touge: 4, keskelt: 1, staatus: [['nork', 3, .2]], cd: 4 }
  },
  loo(S, o) { if (kolm(o)) { o.ai.auk = null; o.ai.ylal = AUGUST * .5; o.ai.lahti = 0; S._kajad(o); } },
  surm(S, o) { if (kolm(o)) S._kajad(o); },
  kaitseb: (S, o) => K.kordaja(S, o) * (o.ai.lahti > S.aeg ? LAHTI_K : 1),
  sai(S, o, kes, i) { if (o.kaja) { S.kaob(o); return; } if (!i.dot) K.valus(S, o, kes); },
  mote(S, o, dt, s) {
    const a = o.ai, q = K.kuhu(S, o, s); if (kolm(o) && S._kolmAuku(o, dt, q || s)) return;
    if (o.peidus) {
      a.all = (a.all || 0) + dt; const d = q ? H(q.x - o.x, q.y - o.y) : 0; if (q && d > .7 && a.all < ALL_MAX) { S._kohale(o, q.x, q.y, ALL); if ((a.tolm = (a.tolm || 0) + dt) > .2) { a.tolm = 0; S.fx({ k: 'tolm', x: o.x, y: o.y, z: .05, r: .4 }); } return; }
      maa(S, o, 0); S.ruum.vabasta(o); a.all = 0; a.yleval = YLEVAL; if (q) q.kaidud = 1; S.lyok(o, 'kerkib', { siht: q || s, x: o.x, y: o.y }); return;
    }
    if (a.yleval > 0) a.yleval -= dt; if (!q) { o.lx = o.ly = o.kp = 0; o.suund += Math.sin(S.aeg * 1.7 + o.id) * .5 * dt; return; }      // kuulatab
    const d = H(q.x - o.x, q.y - o.y); if (d > KAUGEL && !(a.yleval > 0) && !o.cd.kerkib && !o.eliit && !o.kaja) { a.all = 0; maa(S, o, 1); return; }
    if (d < 1.5) { if (o.cd.kraabib || !S.kord(o)) { S.vaata(o, q.x, q.y, 8); return; } q.kaidud = 1; S.lyok(o, 'kraabib', { siht: q }); } else S._kohale(o, q.x, q.y, 1);
  } });

OSAD.augud = {
  _kajad(o) { for (const k of this.kurjad.slice()) if (k.kaja && k.isa === o.id && !k.surnud) this.kaob(k); },
  /* Tagastab, kas selle sammu otsustas auk: maa all (a.auk) või maa alla minek */
  _kolmAuku(o, dt, q) {
    const a = o.ai, g = a.auk; if (!g) { if ((a.ylal -= dt) > 0 || o.tegu) return false; this._kajad(o); maa(this, o, 1); a.auk = { t: .7 }; return true; }
    g.t -= dt; if (!g.kohad) {
      if (g.t > 0) return true; const a0 = this.rnd() * TAU; g.kohad = [0, 1, 2].map(i => this.ruum.lahivaba(q.x + Math.cos(a0 + i * TAU / 3) * AUGURING, q.y + Math.sin(a0 + i * TAU / 3) * AUGURING, 30, 4) || { x: o.x, y: o.y }); g.t = KOPS; g.k = 0; o.x = g.kohad[0].x; o.y = g.kohad[0].y; o.wt = 0;
      for (const k of g.kohad) this.hoog(o, { kuju: 'ring', x: k.x, y: k.y, r: 1.6, t: KOPS, varv: '#c98a6a' }, 1.1, 'raud', { touge: 4, keskelt: 1 }); return true;
    }
    if ((g.k -= dt) <= 0) { g.k = .34; for (const k of g.kohad) this.fx({ k: 'tolm', x: k.x, y: k.y, z: .05, r: .45 }); const k = g.kohad[0]; this.fx({ k: 'laine', x: k.x, y: k.y, r: 1, t: .4, varv: '#f2ecd8' }); this.teata({ k: 'kops', x: k.x, y: k.y }); }
    if (g.t > 0) return true; maa(this, o, 0); this.ruum.vabasta(o); a.auk = null; a.ylal = AUGUST; a.lahti = this.aeg + LAHTI; o.kuulis = null;
    for (let i = 1; i < 3; i++) { const k = this.kutsu('maaalune', g.kohad[i].x, g.kohad[i].y, { kes: 'kuri', isa: o.id, tase: o.tase, nimi: o.nimi, korda: .02, kestus: AUGUST }); if (k) { k.kaja = 1; k.isa = o.id; k.kutsutud = 1; k.kahju *= KAJA; k.m = o.m; k.suund = o.suund; } } return true;
  }
};

/* ==================== KELLALÖÖJA: näeb sind ja ütleb pimedatele ==================== */
/* Hoiab teiste taha ja lööb käsikella: vaenlase ring. Kes teda käe tõstmise ajal lööb, sellel kukub kell maha ja heliseb kangelase kasuks tema enda jalge ees (uimastab KUKUB m, mitte K.LIGI); siis on ta KELLATA s ilma. */
/* POOLLÖÖGI HINRIK on löögi võrra hiljaks jäänud: käsi langeb õigel ajal, aga kell heliseb HILJA s hiljem. Tõstetud kätt lüüa ei aita, tema kell kukub ainult selle vahe ajal. Ka tema hoop tuleb kaks korda: teine samasse kohta, hiljem. */
const KELLATA = 8, TEMA_RING = 11, KUKUB = 8, HILJA = 1.15, hiljaks = o => o.nid === 'hilineja';
kol('kellalooja', { n: 'Bell-ringer', liik: 'surnu', elu: 1.05, kahju: 2.2, kiirus: 2.9, kaitse: .5, laseb: 9, vaade: 11, xp: 1.6, vastu: { hing: 20 }, vihje: 'Tells the blind where you are. Hit him while his arm is raised.',
  lyogid: {
    helistab: { n: 'eri', eel: 1.15, kestus: 1.7, zet: 0, cd: 6.5, alg(S, o) { o.oluline = 1; }, f(S, o) {
      if (!hiljaks(o)) { o.oluline = 0; S.heliRing(o.x, o.y, TEMA_RING, o); return; } o.ai.vahe = S.aeg + HILJA;
      S.hiljem(HILJA, () => { o.oluline = 0; if (!o.surnud && o.ai.vahe > 0) { o.ai.vahe = 0; S.heliRing(o.x, o.y, TEMA_RING, o); } }, o); }, katkes(S, o) { if (!(o.ai.vahe > S.aeg)) o.oluline = 0; } },
    kolks: { eel: .55, kestus: 1.1, kuju: 'koonus', r: 1.9, nurk: 80, kahju: 1, touge: 4, cd: 1.4, parast(S, o, t) { const h = t.oht; if (h && hiljaks(o)) S.hoog(o, { kuju: 'koonus', x: h.x, y: h.y, r: h.r + .5, suund: h.suund, nurk: h.nurk, t: .8, varv: '#c98a6a' }, .9, 'raud', { touge: 5 }); } }
  },
  /* Hoop võib ta vankuma lüüa enne, kui sai() kutsutakse: tõstetud käsi loetakse siin. Kaaslase hoop ja maas olev lõks ei loe: see peab olema mängija enda löök */
  kaitseb(S, o, kes, k, i) { const t = o.tegu; if (kes && kes.kes !== 'kaaslane' && !i.dot && !i.ala && (hiljaks(o) ? o.ai.vahe > S.aeg : t && !t.tehtud && t.L === o.def.lyogid.helistab)) o.ai.kasi = S.aeg; return K.kordaja(S, o); },
  sai(S, o, kes, i) {
    if (i.dot || !kes || !K.kehtib(S) || o.ai.kasi !== S.aeg) return; o.ai.kasi = -1; o.ai.vahe = o.oluline = 0; S._katkesta(o); o.cd.helistab = KELLATA; S.heliRing(o.x, o.y, KUKUB, S.me, null, KUKUB);
  },
  mote(S, o, dt, s) {
    const d = S.d(o, s), on = K.kehtib(S); if (on && !o.cd.helistab && d < 10 && S.naeb(o, s)) { S.lyok(o, 'helistab'); return; }
    if (d < 2.2 && !o.cd.kolks && S.kord(o)) { S.lyok(o, 'kolks'); return; }
    if (on && S.kurjad.some(k => k !== o && k.arkvel && !k.surnud && k.def.pime)) { S.laskekoht(o, s, 4.5, 8.5, .8, false, 1); return; }      // üksi jäädes tuleb ta ise kallale
    if (S.kallale(o, s, 1.6, !o.cd.kolks, 2.4, .8, .25)) S.lyok(o, 'kolks');
  } });
/* ==================== SAVIVORM: kest, mille saab maha ainult kell ==================== */
/* o.kest 2 terve (hoop loeb KEST2), 1 pragu (KEST1), 0 katki (PALJAS): iga kangelase ring võtab ühe. Katkisena on ta kiirem ja seest tuline. */
const KEST = [1.35, .75, .4];
kol('savivorm', { n: 'Clay Mould', liik: 'olend', elu: 1.7, kahju: 3, kiirus: 1.9, r: .46, m: 1.1, kaal: 4, kindel: 3, kaitse: .8, vaade: 9, xp: 1.8, vastu: { tuli: 45, kylm: -15, veri: 60 }, vihje: 'Clay hardly feels a blow. Ring a bell beside it.',
  lyogid: {
    vajub: { eel: 1, kestus: 1.7, kuju: 'ring', r: 1.9, nihe: 1.1, hoiatus: 1, kahju: 1.15, touge: 6, keskelt: 1, cd: 1.6 },
    aur: { n: 'eri', eel: .85, kestus: 1.4, kuju: 'koonus', r: 3.8, nurk: 48, hoiatus: 1, kahju: .75, liik: 'tuli', varv: '#ff9a4a', cd: 5 }
  },
  loo(S, o) { S._kestaks(o, K.kehtib(S) ? 2 : 0); },
  kaitseb: (S, o) => K.kordaja(S, o) * KEST[o.kest || 0],
  heliseb(S, o) { if (o.kest > 0) { S._kestaks(o, o.kest - 1); if (R.vari) R.vari.saada(S, 'k', o.vid, 1, o.kest); } },
  sonum(S, o, mis, x) { if (mis === 1) S._kestaks(o, Math.min(2, x | 0)); },
  mote(S, o, dt, s) { const d = S.d(o, s) - s.r * .6; if (d < 3.4 && d > 1.2 && !o.cd.aur && S.naeb(o, s) && S.kord(o)) S.lyok(o, 'aur'); else if (S.kallale(o, s, 1.7, !o.cd.vajub, 2.5, .8, .1)) S.lyok(o, 'vajub'); }
});
OSAD.savi = {
  _kestaks(o, n) { const enne = o.kest; o.kest = n; o.hoog = n ? 1 : 1.5; o.kuma = n < 2 ? '#ff8a3a' : null; if (!(enne > n) || o.surnud) return; this.fx({ k: 'sade', x: o.x, y: o.y, z: .9, n: 14, v: 3 }); this.fx({ k: 'tolm', x: o.x, y: o.y, z: .7, r: n ? .7 : 1.2 }); this.teata({ k: 'kest', id: o.id, n, x: o.x, y: o.y }); }
};

/* ==================== KELLAVALAJA: 11. peatüki boss ==================== */
/* Ta teeb tööd ja sina oled ees. Iga VALAB s järel valab ta uue kella ühte kindlasse kohta (KOHAD, m tema kohast): b.uus = 1, kuum ja veel kellegi oma. Uus kell on selle oma, kes teda ESIMESENA lööb.
     Sina: ring praotab tema põlle, POLL s kahju POLL_K korda. Tema (alates 2. järgust, OOTAB s pärast valamist): kui tema ring sinuni jõuab, tulevad seintest kaks savivormi. Põige läbi ringi: ei tule.
     KAKS RINGI korraga (K.VAHE) panevad ta kuulama: SEIS s seisab ta paigal ja saab SEIS_K korda kahju; pärast seda SEIS_CD s uuesti ei saa.
   JÄRK 1 Valab: kella keegi teine ei taha. JÄRK 2 Kumb enne: ta läheb ise uue kella juurde. JÄRK 3 Hääl ei ole õige: valab kaks kella kõrvuti ja lööb nad VANAKS s pärast ise puruks, killud lendavad.
   LÕPP: elu on otsas, ta ei löö enam (o.ai.ase) ja läheb ahju ette. Kes tema kõrvale tuleb, paneb leivakannika maha; SONA_T s seistes ütleb ta sõna. Muidu KANNATAB s pärast TAGASI osa elust tagasi, kõige rohkem kaks korda.
   KOOS MÄNGIDES valab ja lõhub kelli bossi omanik, teised saavad koha numbri (sonum 1–3). Iga ring jookseb kõigis seadmetes (sim-kell.js); kelle oma uus kell on, otsustab omanik. Kelleni tema ring jõudis, see ütleb omanikule teatega 'g' (def.leidis). */
const B2 = R.koletised2 && R.koletised2.bossiabi;
if (B2) {
const { boss, vali, loob, utleb, LG, lubatud } = B2, V = R.vari, VALAB = 12, POLL = 5, POLL_K = 1.75, SEIS = 5, SEIS_K = 2.2, SEIS_CD = 6, OOTAB = 3.4, VANAKS = 6.5, SONA_T = 3, KANNATAB = 30, TAGASI = .15, KORDI = 2, VORME = 3, TULI = { raud: .5, tuli: .5 }, VASK = '#ffb060';
const KOHAD = [[-8.5, -4], [-3, -8], [4.5, -7.5], [9, -2.5], [7, 1.5], [-10, 1.5], [0, -4], [-4, -1]], KORVAL = [2.4, .3], VASTUS = 'He does not raise his eyes. His ear is against the mould.', SONA = '“We ate it,” you say.';
boss('kellavalaja', { n: 'The Bell-founder', saar: 5, liik: 'olend', elu: 22, kahju: 4.3, kiirus: 3.6, r: .62, m: 1.36, kaitse: .9, vastu: { tuli: 40, kylm: -15 }, nimed: [], sonaT: SONA_T, tasakaal: 44, vihje: 'Strike the new bell before he does. Two rings at once make him stop. At the end, stand beside him by the furnace.',
  lyogid: {
    haamer: { eel: .75, kestus: 1.15, kuju: 'koonus', r: 3.3, nurk: 115, hoiatus: 1, kahju: 1, touge: 6, cd: 1, zet: 0, paus: .05 },
    kulp: { n: 'eri', eel: .9, kestus: 1.4, kuju: 'riba', l: 9, w: 1.7, hoiatus: 1, kaugelt: 1, kahju: .9, liik: TULI, varv: VASK, cd: 3.2, zet: 0, paus: .1, parast(S, o, t) { const h = t.oht; if (h) for (let i = 1; i < 5; i++) S.ala({ k: 'tuli', x: h.x + Math.cos(h.suund) * i * 2, y: h.y + Math.sin(h.suund) * i * 2, r: .85, kestus: 2.6, kes: o, samm: .5, viivis: .25, kahju: () => S.kolKahju(o, .12, 'tuli') }); } },
    vorm: { n: 'eri2', eel: 1, kestus: 1.5, kuju: 'ring', r: 2.5, sihil: 1, hoiatus: 1, kaugelt: 1, kahju: .95, touge: 9, keskelt: 1, cd: 4.2, zet: 0, paus: .1 },
    porutab: { n: 'eri2', eel: .95, kestus: 1.4, kuju: 'ring', r: 3.5, hoiatus: 1, kahju: 1, touge: 9, keskelt: 1, torjumatu: 1, cd: 5, zet: 0, paus: .1 },
    /* Killud, mis on üles visatud, kukuvad sinna, kus sa oled ja kuhu sa jõuad */
    killud: { n: 'eri', eel: .4, kestus: 1.4, cd: 2.8, zet: 0, kord: .8, paus: .1, f(S, o, t) { const s = t.siht, n = o.jark > 1 ? 4 : 3; for (let i = 0; i < n; i++) S.hiljem(i * .34, () => { const p = i % 2 ? S.ennusta(s, .6) : s; S.hoog(o, { kuju: 'ring', x: p.x, y: p.y, r: 1.45, t: .9, varv: VASK }, this.kord * t.korda, 'raud'); }, o); } },
    valab: { n: 'eri', eel: .8, kestus: 1.5, zet: 0, paus: .2, kindel: 1, f(S, o, t) { S._valab(o, t.siht); } },
    helistab: { n: 'eri2', eel: .8, kestus: 1.3, zet: 0, paus: .2, f(S, o, t) { const b = t.andmed; if (b && b.uus && S.obj.includes(b)) S.kellLoo(b, o); } },
    lohub: { n: 'eri2', eel: .85, kestus: 1.3, zet: 0, paus: .1, f(S, o, t) { const b = t.andmed; if (b && S.obj.includes(b)) { S._kellKatki(o, b); S.hoog(o, { kuju: 'ring', x: b.x, y: b.y, r: 3.2, t: .55, varv: VASK }, .85, 'raud', { touge: 6, keskelt: 1 }); } } }
  },
  loo(S, o) { o.ai = { paus: 1, vt: VALAB * .75, poll: 0, seis: 0, scd: 0, ara: 0, kordi: 0 }; o.lyokHoog = 1; o.hyytud = o.kutsutud1 = o.lopeb = o.eiTouse = o.jaab = o.viga = 0; S._ahjuAra(o); if (!o.nukk) { S._vormidAra(o); S._uusKell(o, 1); } },
  leidis(S, o, kes) { S._vormid(o, kes); },
  jark(S, o) { o.ai.kohe = 'valab'; o.ai.seis = 0; },
  kaitseb(S, o) { const a = o.ai; return a.ara > 2 ? .1 : a.seis > 0 ? SEIS_K : a.poll > 0 ? POLL_K : 1; },
  heliseb(S, o, w, topelt) { const a = o.ai; if (o.nukk || a.ase || o.jaab || o.puutumatu > .5) return; if (topelt && !(a.seis > 0) && !(a.scd > 0)) { S._kuulab(o, SEIS); V.saada(S, 'k', o.vid, 5, SEIS); } else if (w.uus && !(a.seis > 0)) { S._pollPragu(o); V.saada(S, 'k', o.vid, 4, 0); } },
  igal(S, o, dt) {
    if (o.surnud || !o.arkvel) return; const a = o.ai; if (a.poll > 0) a.poll -= dt; if (a.seis > 0) { if ((a.seis -= dt) <= 0) a.scd = SEIS_CD; } else if (a.scd > 0) a.scd -= dt;
    if (a.ase && !o.jaab) { const k = S._ahjuEes(o); if ((a.ase.v = (a.ase.v || 0) - dt) <= 0) { a.ase.v = 1.7; S.fx({ k: 'laine', x: k.x, y: k.y, r: 2.2, t: 1.5, varv: '#ffe0a0' }); } if (!S.me.surnud && S.me.x !== undefined && H(S.me.x - k.x, S.me.y - k.y) < 2.2) S._leib(o); } if (!o.nukk) S._kellavalaja(o, dt);
  },
  sonum(S, o, mis, x) { const a = o.ai; if (mis === 1) S._uusKell(o, x | 0); else if (mis === 2 || mis === 3) { const b = S._kellKohal(o, x | 0); if (b) { if (mis === 3) S._kellKatki(o, b); else { b.uus = 0; b.vaikib = S.aeg + K.VAIB; } } } else if (mis === 4) S._pollPragu(o); else if (mis === 5) S._kuulab(o, x); else if (mis === 6) { a.ase = { t: 0, vork: 1 }; S._kelladAra(o); } else if (mis === 7) { a.ase = null; if (!o.jaab && !o.surnud) S.fx({ k: 'touseb', id: o.id, x: o.x, y: o.y }); } },
  mote(S, o, dt, s) {
    const a = o.ai, j = o.jark; if (a.ase) { const k = S._ahjuEes(o); if (H(k.bx - o.x, k.by - o.y) > .5) S._kohale(o, k.bx, k.by, .6); else S.vaata(o, k.x, k.y - 4, 3); return; } if (a.seis > 0) return;
    if (a.kohe) { if ((a.paus -= dt) > 0) { S.vaata(o, s.x, s.y, 5); return; } const n = a.kohe; a.kohe = null; a.vt = VALAB; loob(S, o, n); return; }
    if (a.vt <= 0 && !(a.paus > .3)) { a.vt = VALAB; loob(S, o, 'valab'); return; }
    const b = S._tahabKella(o); if (b) { if (H(b.x - o.x, b.y - o.y) < 1.9) loob(S, o, j > 2 ? 'lohub' : 'helistab', { suund: Math.atan2(b.y - o.y, b.x - o.x), andmed: b }); else S._kohale(o, b.x, b.y, 1.15); return; }
    const n = vali(S, o, dt, s, [['haamer', 7, d => d < 2.9], ['porutab', 5, d => d < 3.1], ['kulp', 6, d => d > 1.6 && d < 8.4 && S.naeb(o, s)], ['vorm', 5, d => d > 2.4 && d < 12 && S.naeb(o, s)], ['killud', S.d(o, s) > 5 ? 7 : 3, d => d > 2.6 && d < 15]]); if (n) { loob(S, o, n); return; }
    if (S.d(o, s) > 2.2) S.astu(o, s.x, s.y); else S.vaata(o, s.x, s.y, 4);
  },
  enneSurma(S, o, kes, inf) {
    const a = o.ai; if (o.lopeb || o.eiTouse || (a.kordi || 0) >= KORDI || !K.kehtib(S)) { S._kelladAra(o); S._vormidAra(o); a.ase = null; return true; } o.elu = 1; if (a.ase) return false; o._tapja = kes || null; o._tapinf = inf || null; S._katkesta(o, 1); Object.assign(a, { ase: { t: 0 }, seis: 0, poll: 0, kohe: null }); o.st = {}; o.stt = {}; o.murtud = 0; o.puutumatu = 1; o.viga = 1.1; S._anim(o, 'viga', 0, 1.1); o.jark = 3; S._kelladAra(o); S._vormidAra(o);
    S.fx({ k: 'koitlaheb', id: o.id, x: o.x, y: o.y }); if (lubatud(S, o)) S.teata({ k: 'opetus', id: o.t, oid: o.id }); V.saada(S, 'k', o.vid, 6, 0); return false;
  },
  sonaAeg: (S, o) => !!o.ai.ase && (!!o.ai.ase.vork || o.ai.ase.t > 1.2),
  sonaKoht(S, o, h) { const k = S._ahjuEes(o); return H(h.x - k.x, h.y - k.y) < 2.2 && H(o.x - k.bx, o.y - k.by) < 1.5; },
  sona(S, o) { const a = o.ai, on = lubatud(S, o); o.eiTouse = 1; a.ase = null; S._katkesta(o); o.puutumatu = o.viga = 2.8; o.jaab = .001; S._leib(o); S.nimiMurrab(o, 2.6); if (on) { this.oeldud(S, o); V.saada(S, 's', o.vid); } V.saada(S, 'k', o.vid, 7, 0); S.hiljem(2.4, () => { if (o.surnud) return; o.lopeb = 1; o.puutumatu = o.viga = 0; o.elu = 0; S._sure(o, S.me, null); }); },
  oeldud(S, o) { o.jaab = o.jaab || .001; const q = LG(o.t).sona; S.teata({ k: 'sona', id: o.t, oid: o.id }); if (!(q && R.lugu.sona)) utleb(S, o, (q && q.tekst) || SONA, 'sona', 'mina', S.K.nimi || '', S.me.id); },
  hyya(S, o) { if (!o.kutsutud1) { this.vastab(S, o); V.saada(S, 'h', o.vid); } return false; },
  vastab(S, o) { o.kutsutud1 = 1; utleb(S, o, LG(o.t).tekstHyyd || VASTUS, 'hyyd'); }
});

OSAD.kellavalaja = {
  _bossiKellad(o) { return this.obj.filter(b => b.kell && b.bossi === o.t); },
  _kellKohal(o, nr) { return this._bossiKellad(o).find(b => b.nr === nr); },
  /* Koht nr 0–7, selle kõrval nr + 8 (paariline 3. järgus) */
  _kellaKoht(o, nr) { const k = KOHAD[nr & 7], p = nr > 7 ? 1 : 0; return { x: o.kodu.x + k[0] + KORVAL[0] * p, y: o.kodu.y + k[1] + KORVAL[1] * p }; },
  _uusKell(o, nr) {
    nr = nr & 15; if (this._kellKohal(o, nr)) return; const q = this._kellaKoht(o, nr), b = { id: 'kv_' + nr, nr, p: 'valukell', v: 1, kell: 1, uus: 1, tegu: '', silt: '', olek: '', x: q.x, y: q.y, r: .5, bossi: o.t, synd: this.aeg, peegel: nr & 1 };
    /* Uus kell läheb sellele, kes ta esimesena heliseb: w.uus praotab põlle, tema ring toob vormid sellele, kelleni ta jõuab */
    b.heliseb = (S, w, kes) => { if (!b.uus) return; b.uus = 0; w.uus = 1; if (!o.nukk) V.saada(S, 'k', o.vid, 2, b.nr); if (kes === o) w.leidis = () => S._vormid(o); };
    this.obj.push(b); if (K.kehtib(this)) this._kellaks(b); this.fx({ k: 'sade', x: b.x, y: b.y, z: .7, n: 12, v: 2.5 }); if (!o.nukk) V.saada(this, 'k', o.vid, 1, nr);
  },
  _kellAra(b) { const i = this.obj.indexOf(b); if (i >= 0) this.obj.splice(i, 1); this._purus = this.obj.filter(q => q.elu > 0); },
  _kellKatki(o, b) { this._kellAra(b); this.fx({ k: 'sade', x: b.x, y: b.y, z: .8, n: 18, v: 4 }); this.fx({ k: 'tolm', x: b.x, y: b.y, z: .3, r: .9 }); this.teata({ k: 'kellkatki', x: b.x, y: b.y }); const L = this.obj.filter(q => q.kild === o.t); if (L.length > 9) this._kellAra(L[0]); this.obj.push({ id: 'kild' + this._id++, p: 'killud', v: 1 + b.nr % 2, x: b.x, y: b.y, r: .1, kild: o.t }); if (!o.nukk) V.saada(this, 'k', o.vid, 3, b.nr); },
  _kelladAra(o) { for (const b of this._bossiKellad(o)) this._kellAra(b); },
  _vormidAra(o) { for (const k of this.kurjad.slice()) if (k.isa === o.id && !k.surnud && !k.nukk) this.kaob(k); },
  _ahjuAra(o) { this._kelladAra(o); for (const b of this.obj.slice()) if (b.id === 'kv_leib' || b.kild === o.t) this._kellAra(b); },
  /* Kuhu valada: vaba koht, mis on kangelasest paraja jooksu kaugusel. 3. järgus kaks kella kõrvuti. Ülearune kõige vanem läheb katki. */
  _valab(o, s) {
    const paar = o.jark > 2 ? 1 : 0, max = paar ? 4 : 3, L = this._bossiKellad(o).sort((a, b) => a.synd - b.synd), on = new Set(L.map(b => b.nr & 7)); while (L.length > max - 1 - paar) this._kellKatki(o, L.shift());
    let b = -1, bq = 1e9; for (let i = 0; i < 8; i++) { if (on.has(i)) continue; const q = this._kellaKoht(o, i), v = Math.abs(H(q.x - s.x, q.y - s.y) - 6) + (H(q.x - o.x, q.y - o.y) < 2.5 ? 4 : 0) + this.rnd() * 3; if (v < bq) { bq = v; b = i; } } if (b < 0) return;
    for (let i = 0; i <= paar; i++) { const nr = b + i * 8, q = this._kellaKoht(o, nr); this.hoog(o, { kuju: 'ring', x: q.x, y: q.y, r: 1.3, t: 1.1, varv: VASK }, .6, 'tuli', { touge: 4, keskelt: 1, parast: S => { if (!o.surnud && !o.ai.ase) S._uusKell(o, nr); } }); }
  },
  /* Milline kell teda praegu huvitab: 2. järgus uus, 3. järgus iga kell, mis on oma aja ära oodanud */
  _tahabKella(o) { if (o.jark < 2) return null; const vana = o.jark > 2 ? VANAKS : OOTAB; let b = null, bd = 1e9; for (const q of this._bossiKellad(o)) { if (this.aeg - q.synd < vana || (o.jark < 3 && !q.uus)) continue; const d = H(q.x - o.x, q.y - o.y); if (d < bd) { bd = d; b = q; } } return b; },
  _vormid(o, kes) { if (o.surnud) return; if (o.nukk) { V.saada(this, 'g', o.vid); return; } if (o.ai.ase || this.aeg - (o.ai.vormT || -9) < 1.5) return; o.ai.vormT = this.aeg; let n = this.kurjad.filter(k => k.isa === o.id && !k.surnud).length; const me = kes || this.me; for (let i = 0; i < 2 && n < VORME; i++, n++) { const p = [[-12, -1], [12, 3]][i], k = this.kutsu('savivorm', o.kodu.x + p[0], o.kodu.y + p[1], { kes: 'kuri', tase: o.tase, korda: .45, grupp: o.grupp }); if (k) { k.isa = o.id; k.kutsutud = 1; k.siht = me; this.fx({ k: 'tolm', x: k.x, y: k.y, z: .4, r: 1.2 }); } } },
  _kellavalaja(o, dt) { const a = o.ai; if (o.jaab) return; if (a.ase) { a.ase.t += dt; o.puutumatu = Math.max(o.puutumatu, .3); if (a.ase.t > KANNATAB) this._valajaLaheb(o); return; } this._kaugel(o, dt); if (!(a.seis > 0)) a.vt -= dt; },
  _pollPragu(o) { o.ai.poll = POLL; this.fx({ k: 'sade', x: o.x, y: o.y, z: 1, n: 14, v: 3 }); this.fx({ k: 'kuldvoru', id: o.id, t: POLL }); this.teata({ k: 'poll', id: o.id, x: o.x, y: o.y }); },
  _kuulab(o, t) { const a = o.ai; a.seis = t; a.poll = 0; if (!o.nukk) { this._katkesta(o); o.kx = o.ky = 0; const lopp = (S, q) => { q.ai.paus = .3; if (q.ai.seis > 0) { q.ai.seis = 0; q.ai.scd = SEIS_CD; } }; this.alusta(o, 'seis', .2, t, null, { kindel: 1, zet: 0, lopp, katkes: lopp }); } this.fx({ k: 'raputus', v: .3 }); this.fx({ k: 'kuldvoru', id: o.id, t }); this.teata({ k: 'kuulab', id: o.id, x: o.x, y: o.y }); },
  /* Lõpp: leib on ahju ees punktis x, y, tema ise seisab kohas bx, by */
  _ahjuEes(o) { if (!o._ahi) { const q = this.obj.concat(this.kaart.asjad || []).find(b => b.p === 'valuahi'), x = q ? q.x : o.kodu.x, y = q ? q.y - 4.2 : o.kodu.y + 1; o._ahi = { x, y, bx: x - 1.5, by: y + .5 }; } return o._ahi; },
  _leib(o) { if (this.obj.some(b => b.id === 'kv_leib')) return; const k = this._ahjuEes(o); this.obj.push({ id: 'kv_leib', p: 'pyhaleib', v: 2, x: k.x, y: k.y + .6, r: .3 }); this.fx({ k: 'kirstmaha', mis: 'kuju', x: k.x, y: k.y + .6 }); },
  _valajaLaheb(o) { const a = o.ai; a.ase = null; a.kordi++; o.elu = Math.max(1, o.eluMax * TAGASI); o.puutumatu = .6; o.viga = 0; a.paus = 1.2; a.kohe = 'valab'; o.jark = 3; this.fx({ k: 'touseb', id: o.id, x: o.x, y: o.y }); V.saada(this, 'k', o.vid, 7, 0); }
};
}
if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(typeof window !== 'undefined' ? window : globalThis);
