/* Tehtud skriptiga rpg/inglise/tolge.js failist demo/rpg/koletised7.js. Ära muuda käsitsi. */
'use strict';
/* Taevaraud, 13. peatüki (Peotäis tuult, mander) vastased. Paariline on koletised.js: see fail ainult lisab kirjeid. Reegel on failis sim-tuul.js, kavand failis rpg/MAAILM7.md. */
(function (G) {
const R = G.RPG = G.RPG || {}, OSAD = R.simOsad = R.simOsad || {}, KO = R.koletised = R.koletised || {}, T = R.tuul = R.tuul || {}, H = Math.hypot, PI = Math.PI;
const kol = (id, v) => { KO[id] = Object.assign({ id, kunst: id, saar: 6, r: .34, m: 1, elu: 1, kahju: 1, kaitse: .5, kiirus: 2, kaal: 1, kindel: 1, xp: 1, vastu: {} }, v); }, KOTT = '#c9b58c';

/* ==================== JUTUKOTT: väike kott jalgadel, tuleb karjas; iil puhub ta täis ==================== */
/* Tühi kott hüppab ja näksab. Kui iil temast üle käib ja ta varjus ei ole, on ta TAIS s täis: siis tuleb ta aeglasemalt ja lõhkeb su juures. Kes täis koti vastu seina või teise vastu paiskab, sellel lõhkeb ta kohe ja teeb haiget teistele vastastele, mitte sulle. */
const TAIS = 9, PAUK = { r: 2.3, hoope: 2.6 }, SUUR = 5, siim = o => o.nid === 'suursuu';
kol('jutukott', { n: 'Talebag', liik: 'olend', elu: .4, kahju: 1.4, kiirus: 3.5, m: .62, r: .28, kaitse: .2, kaal: .55, vaade: 10, xp: .5, vastu: { raud: -15, myrk: 40 }, vihje: 'A gust blows it full. A full bag bursts wherever it lands.',
  lyogid: {
    naksab: { n: 'karge', eel: .42, kestus: .75, kuju: 'ring', r: 1.05, hoiatus: 1, zet: 1, cd: 1.8, f(S, o, t) { const h = t.oht, d = Math.max(0, H(h.x - o.x, h.y - o.y) - .3), A = .24; S.syst(o, { suund: Math.atan2(h.y - o.y, h.x - o.x), kiirus: d / A, t: A, z: .8, labi: 1, lopp: () => S.lyoKuju(o, h, () => S.kolKahju(o, 1, 'raud'), {}) }); } },
    lohkeb: { n: 'eri', eel: 1.05, kestus: 1.2, kuju: 'ring', r: PAUK.r, hoiatus: 1, zet: 1, cd: 2, varv: KOTT, f(S, o, t) { S.lyoKuju(o, t.oht, () => S.kolKahju(o, 1.25, 'raud'), { touge: 6, keskelt: 1 }); if (siim(o)) S._siimSylitab(o); else S._kottLohki(o, 0); } },
    neelab: { n: 'karge', eel: .7, kestus: 1.1, cd: 3.4, zet: 0, f(S, o) { const k = S._siimuSuu(o); if (k) S._siimNeelab(o, k); } }
  },
  iil(S, o) { if (!T.varjus(S, o.x, o.y)) S._taispuhub(o); },
  paiskus(S, o) { if (siim(o)) return S._siimSylitab(o); if (!(o.tais > 0)) return; S._kottLohki(o, 1); return false; },
  loo(S, o) { if (siim(o)) { o._m0 = o.m; o.ai.koht = 0; o.cd.neelab = 2.5; } },
  mote(S, o, dt, s) {
    const d = S.d(o, s); if (siim(o)) { if ((o.ai.koht || 0) < SUUR && !o.cd.neelab && !(o.tais > 0) && S._siimuSuu(o)) { S.lyok(o, 'neelab'); return; } } if (o.tais > 0 && (o.tais -= dt) <= 0) { o.tais = 0; S.fx({ k: 'tolm', x: o.x, y: o.y, z: .4, r: .5 }); } if (o.ai.puhkab > S.aeg) { S.vaata(o, s.x, s.y, 6); return; }
    if (o.tais > 0) { if (d < 1.7 && !o.cd.lohkeb && S.naeb(o, s) && S.kord(o)) { S.lyok(o, 'lohkeb', { x: o.x, y: o.y }); return; } S.kallale(o, s, 1.4, 0, 2.3, .8, .2); return; }
    if (d < 3.2 && !o.cd.naksab && S.naeb(o, s) && S.kord(o)) { const a = Math.atan2(s.y - o.y, s.x - o.x), l = Math.min(d, 2.8); S.lyok(o, 'naksab', { x: o.x + Math.cos(a) * l, y: o.y + Math.sin(a) * l }); o.ai.puhkab = S.aeg + 1.2; return; } S.kallale(o, s, 2.4, !o.cd.naksab, 3, .9, .3);
  } });
/* ==================== KOODIMEES: peksab pika koodiga; löök lennutab allatuult ==================== */
kol('koodimees', { n: 'Flail Man', liik: 'surnu', elu: 1.35, kahju: 2.5, kiirus: 2.5, m: 1.08, r: .38, kaal: 1.7, kindel: 1.4, kaitse: .6, vaade: 11, xp: 1.4, vastu: { tuli: -20, hing: 15 }, vihje: 'He knocks you the way the wind blows. Keep open ground behind you.',
  lyogid: {
    laiali: { n: 'lyo', eel: .78, kestus: 1.35, kuju: 'koonus', r: 2.9, nurk: 150, hoiatus: 1, zet: 1, cd: 2.2, f(S, o, t) { S.lyoKuju(o, t.oht, () => S.kolKahju(o, .9, 'raud'), {}); const a = T.kehtib(S) && S.tuul ? T.suund(S, o.x, o.y) : o.suund; for (const q of S.sobrad) if (!q.surnud && !(q.puutumatu > 0) && S.sees(t.oht, q.x, q.y, q.r)) S.touka(q, Math.cos(a), Math.sin(a), 11); S.fx({ k: 'tolm', x: o.x + Math.cos(o.suund) * 1.8, y: o.y + Math.sin(o.suund) * 1.8, z: .05, r: .9 }); } },
    ylalt: { n: 'eri', eel: .95, kestus: 1.55, kuju: 'riba', l: 3.6, w: 1.1, hoiatus: 1, zet: 0, cd: 4, kahju: 1.35, liik: 'raud', touge: 3 }
  },
  mote(S, o, dt, s) { const d = S.d(o, s) - s.r; if (d < 3 && !o.cd.ylalt && S.naeb(o, s) && S.kord(o)) { S.lyok(o, 'ylalt'); return; } if (d < 2.3 && !o.cd.laiali && S.naeb(o, s) && S.kord(o)) { S.lyok(o, 'laiali'); return; } S.kallale(o, s, 2.1, !o.cd.laiali, 2.5, .9, .15); }
});
OSAD.kotid7 = {
  _taispuhub(o) { if (o.surnud) return; o.tais = TAIS; this.fx({ k: 'taispuhub', id: o.id, x: o.x, y: o.y }); this.teata({ k: 'kotttais', id: o.id, x: o.x, y: o.y }); if (!o.nukk && R.vari) R.vari.saada(this, 'k', o.vid, 1, 0); },
  /* sinu: paiskas iil (kahju teistele vastastele); muidu lõhkes ta ise */
  _kottLohki(o, sinu) {
    if (o.surnud) return; const x = o.x, y = o.y; o.tais = 0; this.fx({ k: 'plahvatus', x, y, r: PAUK.r, varv: KOTT }); this.fx({ k: 'tolm', x, y, z: .4, r: 1.4 }); this.teata({ k: 'kottlohki', id: o.id, x, y }); if (sinu) for (const q of this.lahedal(x, y, PAUK.r, 'kuri')) if (q !== o && !q.surnud) this.kahjusta(this.me, q, this.relvakahju(PAUK.hoope), { osk: 'tuul', krit: false, vap: 1, pk: 0, kaugelt: 1, ala: 1 });
    this.kahjusta(this.me, o, { raud: o.eluMax * 9 }, { osk: 'tuul', krit: false, pk: 0, kaugelt: 1, alati: 1 });
  }
};
KO.jutukott.sonum = (S, o, n, k) => { if (n === 1) S._taispuhub(o); else if (n === 2) { S._siimuSuurus(o, k); if (!k) o.tais = 0; } };

/* SUURE SUU SIIM neelab teisi kotte (kuni SUUR tükki): iga neelatud kott teeb ta suuremaks, tugevamaks ja annab elu tagasi. Kui ta kuhugi vastu lendab või lõhkeb, sülitab ta kõik välja ja jääb jälle väikeseks. */
OSAD.siim7 = {
  _siimuSuu(o) { let b = null, bd = 6; for (const k of this.kurjad) if (k.t === 'jutukott' && k !== o && !k.surnud && !k.nukk && !k.nid && k.arkvel) { const d = H(k.x - o.x, k.y - o.y); if (d < bd) { bd = d; b = k; } } return b; },
  _siimuSuurus(o, n) { o.ai.koht = n; o.m = (o._m0 || (o._m0 = o.m)) * (1 + n * .13); o.kahju = (o._k0 || (o._k0 = o.kahju)) * (1 + n * .1); },
  _siimNeelab(o, k) { this.fx({ k: 'taispuhub', id: o.id, x: o.x, y: o.y }); this.fx({ k: 'tolm', x: k.x, y: k.y, z: .4, r: .7 }); this.kaob(k); this._siimuSuurus(o, (o.ai.koht || 0) + 1); o.elu = Math.min(o.eluMax, o.elu + o.eluMax * .07); if (R.vari) R.vari.saada(this, 'k', o.vid, 2, o.ai.koht); },
  _siimSylitab(o) {
    const n = o.ai.koht || 0; o.tais = 0; this.fx({ k: 'plahvatus', x: o.x, y: o.y, r: PAUK.r, varv: KOTT }); this.teata({ k: 'kottlohki', id: o.id, x: o.x, y: o.y }); this._katkesta(o); this.staatus(o, 'uim', 1.4 + n * .3, undefined, this.me); this.kahjusta(this.me, o, this.relvakahju(T.LAKS + n), { osk: 'tuul', krit: false, vap: 1, pk: 0, kaugelt: 1, alati: 1 }); if (n) { this._siimuSuurus(o, 0); o.cd.neelab = 6; if (R.vari) R.vari.saada(this, 'k', o.vid, 2, 0); } return false;
  }
};

/* ==================== LABAHULL: kannab tuulikulaba enda ees; iil keerab ta koos labaga ära ==================== */
/* Eest (LABA rad kummalegi poole) läheb läbi ainult LABI osa hoobist. Lahti on ta kolmel korral: iil keeras ta selja vastutuult, laba on löögi järel maas, või sa oled tema külje peal või selja taga.
   TIIVA-JÜRIL on teine laba selja peal: lahti on küljed. */
const LABA = 1.05, LABI = .3, KEERATUD = 2.6, jyri = o => o.nid === 'tiivajyri', nihe = (a, b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));
kol('labahull', { n: 'Sail-Hulk', liik: 'olend', elu: 1.6, kahju: 1.7, kiirus: 1.9, m: 1.12, r: .44, kaal: 3.2, kindel: 2, kaitse: .8, vaade: 11, xp: 2, tuules: .6, vastu: { tuli: -25, raud: 15 }, vihje: 'He cannot be hit from the front. A gust swings the sail round and leaves his back open.',
  lyogid: {
    pyhib: { n: 'lyo', eel: .85, kestus: 1.5, kuju: 'koonus', r: 2.9, nurk: 140, hoiatus: 1, zet: 1, cd: 2.4, touge: 7, parast(S, o) { o.ai.maas = S.aeg + 1.2; } },
    surub: { n: 'eri', eel: .95, kestus: 1.6, kuju: 'riba', l: 6, w: 1.5, hoiatus: 1, zet: 1, cd: 5.5, f(S, o, t) { R.rynnak(S, o, { suund: t.oht ? t.oht.suund : o.suund, kiirus: 13, t: .42, r: .95, kahju: 1.1, touge: 8 }); o.ai.maas = S.aeg + 1.6; } }
  },
  loo(S, o) { if (jyri(o)) o.kunst = 'tiivajyri'; },
  iil(S, o, w) { if (T.varjus(S, o.x, o.y)) return; o.ai.keeras = S.aeg + KEERATUD; o.ai.ka = T.suund(S, o.x, o.y); S._katkesta(o); S.fx({ k: 'tolm', x: o.x, y: o.y, z: .8, r: .7 }); void w; },
  kaitseb(S, o, kes, k, i) {
    if (!kes || i.dot || i.osk === 'tuul' || i.osk === 'kask' || o.st.uim > 0 || o.st.jaat > 0 || o.murtud > 0 || o.ai.maas > S.aeg) return 1; const a = nihe(Math.atan2(kes.y - o.y, kes.x - o.x), o.suund), kinni = a < LABA || (jyri(o) && a > Math.PI - LABA); if (!kinni) return a > 2 ? 1.35 : 1.15;
    if (S.aeg > (o._kt || 0)) { o._kt = S.aeg + .25; const u = a < LABA ? 1 : -1; S.teata({ k: 'torje', x: o.x, y: o.y, z: 1.3, id: o.id }); S.fx({ k: 'sade', x: o.x + Math.cos(o.suund) * .6 * u, y: o.y + Math.sin(o.suund) * .6 * u, z: 1.2, n: 5, v: 3, varv: '#b99a6a' }); } return LABI;
  },
  mote(S, o, dt, s) {
    const a = o.ai; if (a.keeras > S.aeg) { S.vaata(o, o.x + Math.cos(a.ka) * 4, o.y + Math.sin(a.ka) * 4, 9); return; } const d = S.d(o, s), n = S.vaata(o, s.x, s.y, 1.5);
    if (d < 2.7 && n < .6 && !o.cd.pyhib && S.kord(o)) { S.lyok(o, 'pyhib', { suund: o.suund }); return; } if (d > 2.2 && d < 6 && n < .4 && !o.cd.surub && S.naeb(o, s) && S.kord(o)) { S.lyok(o, 'surub', { suund: o.suund }); return; }
    const x = o.suund; if (d > 4.5 || !S.naeb(o, s)) S.astu(o, s.x, s.y); else S.oota(o, s, R.piira(d, 1.7, 2.6), .8, .1); o.suund = x;
  } });

/* ==================== MÖLDER: 13. peatüki boss ==================== */
/* JÄRK 1 Veskikivi: veereb ja põrkab tõkkest tagasi. Umbes iga 10 s järel iil. Kui iil paiskab ta vastu tõket, on kott lõhki: LOHKI s saab ta LOHKI_K korda kahju; uuesti LOHKI_CD s pärast.
   JÄRK 2 Pöörab tuulikut: iga POORAB s järel iil uude suunda, sinnapoole, kus sa varjus ei ole; tuules lendavad ka kotid (KOTTE).
   JÄRK 3 Kõik tuuled: iga TUULED s järel läheb ta platsi keskele ja puhub sealt igasse suunda. Kes on tõkke taga, seda ei puutu. Ise hingeldab ta pärast HINGELDAB s, kahju HINGELDAB_K korda.
   LÕPP: elu on otsas, ta istub tuuliku trepile (o.ai.ase) ja tuul puhub iilidena temast eemale. Kes jõuab tema juurde ja seisab SONA_T s, vastab talle. Muidu tuleb KANNATAB s pärast TAGASI osa elust tagasi, kõige rohkem KORDI korda.
   KOOS MÄNGIDES puhub iili bossi omanik (teade 'i'); kott, hingeldamine ja lõpp lähevad teistele teatega 'k' (sonum 1–4). */
const B2 = R.koletised2 && R.koletised2.bossiabi;
if (B2) {
const { boss, vali, loob, utleb, LG, lubatud } = B2, V = R.vari, LOHKI = 5, LOHKI_K = 2, LOHKI_CD = 7, POORAB = 9, KOTTE = 4, TUULED = 15, HINGELDAB = 4, HINGELDAB_K = 2.2, SONA_T = 3, KANNATAB = 25, TAGASI = .15, KORDI = 2, JAHU = '#efe6d2', TAU = PI * 2;
const VASTUS = 'He listens to the name go by on the wind and shakes his head.', SONA = '“I said it,” you say.';
/* Veskikivi veereb, kuni seinad seda n korda tagasi põrgatavad. Iga veeremine on uus lask, nii näevad seda ka teised mängijad. */
const kivi = (S, o, x, y, suund, n, korda) => S.lase({ k: 'veskikivi', x, y, z: .5, suund, kiirus: 8.2, elu: 2.6, r: .55, labi: 99, kes: o, kahju: () => S.kolKahju(o, korda, 'raud'), info: { touge: 7 }, lopp: (Z, l, miks) => {
  Z.fx({ k: 'tolm', x: l.x, y: l.y, z: .3, r: .9 }); Z.fx({ k: 'sade', x: l.x, y: l.y, z: .5, n: 8, v: 3, varv: '#b8ad98' }); if (miks !== 'sein' || n < 1 || o.surnud || o.ai.ase) return; const e = .5, vaba = (u, v) => Z.ruum.vaba(l.x + u, l.y + v, 2), c = Math.cos(suund), s = Math.sin(suund), kx = !vaba(Math.sign(c) * e, 0), ky = !vaba(0, Math.sign(s) * e); const a = Math.atan2(ky || !kx ? -s : s, kx || !ky ? -c : c); kivi(Z, o, l.x + Math.cos(a) * .35, l.y + Math.sin(a) * .35, a, n - 1, korda);
} });
boss('molder', { n: 'The Miller', saar: 6, liik: 'surnu', elu: 17.5, kahju: 3.2, kiirus: 3.9, r: .6, m: 1.45, kaitse: .9, tuules: 8.5, vastu: { raud: 10, tuli: -20 }, nimed: [], sonaT: SONA_T, tasakaal: 44, vihje: 'Stand behind a wall with him on the other side of it. At the end, go to him.',
  lyogid: {
    virutab: { eel: .72, kestus: 1.12, kuju: 'koonus', r: 3.3, nurk: 120, hoiatus: 1, kahju: 1, touge: 6, cd: 1, zet: 0, paus: .05 },
    kivi: { n: 'eri', eel: .85, kestus: 1.3, kuju: 'riba', l: 9, w: 1.2, hoiatus: 1, kaugelt: 1, cd: 4.5, zet: 0, paus: .15, f(S, o, t) { const a = t.oht ? t.oht.suund : o.suund, n = o.jark > 1 ? 3 : 2; kivi(S, o, o.x + Math.cos(a) * .8, o.y + Math.sin(a) * .8, a, n, .72); } },
    jahu: { n: 'eri2', eel: .95, kestus: 1.4, kuju: 'ring', r: 2.3, sihil: 1, hoiatus: 1, kaugelt: 1, kahju: .9, varv: JAHU, staatus: [['aegl', 1.4, .25]], cd: 3.8, zet: 0, paus: .1, parast(S, o, t) { const h = t.oht; if (h) S.fx({ k: 'tolm', x: h.x, y: h.y, z: .5, r: 2 }); } },
    tambib: { n: 'eri2', eel: .95, kestus: 1.4, kuju: 'ring', r: 3.5, hoiatus: 1, kahju: 1, touge: 9, keskelt: 1, torjumatu: 1, cd: 5, zet: 0, paus: .1 },
    /* Peotäis agana: lai koonus kaugele */
    aganad: { n: 'eri', eel: .85, kestus: 1.3, kuju: 'koonus', r: 7, nurk: 46, hoiatus: 1, kaugelt: 1, kahju: .8, varv: '#d9c48a', cd: 3.2, zet: 0, paus: .05 },
    poorab: { n: 'eri2', eel: .7, kestus: 1.2, zet: 0, paus: .1, kindel: 1, f(S, o, t) { S._poorab(o, t.siht); } },
    tuuled: { n: 'eri2', eel: .5, kestus: 1.2, zet: 0, paus: .1, kindel: 1, f(S, o) { S._koikTuuled(o); } }
  },
  loo(S, o) { o.ai = { paus: 1, lohki: 0, lcd: 0, hing: 0, pt: POORAB * .5, tt: 5, puhub: 0, ara: 0, kordi: 0 }; o.lyokHoog = 1; o.hyytud = o.kutsutud1 = o.lopeb = o.eiTouse = o.jaab = o.viga = 0; if (!o.nukk) S._kotidAra(o); S.tuulesilm = null; },
  jark(S, o) { const a = o.ai; a.lohki = 0; a.kohe = o.jark > 2 ? 'tuuled' : 'poorab'; a.pt = POORAB; a.tt = TUULED; },
  kaitseb(S, o) { const a = o.ai; return a.ara > 2 ? .1 : a.hing > 0 ? HINGELDAB_K : a.lohki > 0 ? LOHKI_K : 1; },
  paiskus(S, o, mille) { const a = o.ai; if (mille !== 'sein' || a.ase || o.jaab || o.nukk || a.hing > 0 || a.lohki > 0 || a.lcd > 0) return false; S._kottLahti(o); V.saada(S, 'k', o.vid, 1, 0); return false; },
  igal(S, o, dt) {
    if (o.surnud || !o.arkvel) return; const a = o.ai; if (a.hing > 0) a.hing -= dt; if (a.lohki > 0) { if ((a.lohki -= dt) <= 0) a.lcd = LOHKI_CD; } else if (a.lcd > 0) a.lcd -= dt;
    if (a.ase && !o.jaab) { const k = S._trepp(o); if ((a.ase.v = (a.ase.v || 0) - dt) <= 0) { a.ase.v = 1.7; S.fx({ k: 'laine', x: k.x, y: k.y, r: 2.2, t: 1.5, varv: '#ffe0a0' }); } } if (!o.nukk) S._molder(o, dt);
  },
  sonum(S, o, mis) { const a = o.ai; if (mis === 1) S._kottLahti(o); else if (mis === 2) S._hingeldab(o); else if (mis === 3) S._istub(o, 1); else if (mis === 4) { a.ase = null; S.tuulesilm = null; if (!o.jaab && !o.surnud) S.fx({ k: 'touseb', id: o.id, x: o.x, y: o.y }); } },
  mote(S, o, dt, s) {
    const a = o.ai; if (a.ase) { const k = S._trepp(o); if (H(k.bx - o.x, k.by - o.y) > .5) S._kohale(o, k.bx, k.by, .9); else S.vaata(o, k.x, k.y - 4, 3); return; } if (a.hing > 0) return;
    if (a.puhub > 0) { S.vaata(o, s.x, s.y, 2); return; }
    if (a.kohe) { const n = a.kohe; if (n === 'tuuled' && H(o.x - o.kodu.x, o.y - o.kodu.y) > 1 && (a.kt = (a.kt || 0) + dt) < 4) { S._kohale(o, o.kodu.x, o.kodu.y, 1.5); return; } if ((a.paus -= dt) > 0 || (S.tuul && S.tuul.faas)) { S.vaata(o, s.x, s.y, 5); return; } a.kohe = null; a.kt = 0; if (n === 'tuuled') a.tt = TUULED; a.pt = POORAB; loob(S, o, n); return; }
    if (!(a.paus > .3) && !(S.tuul && S.tuul.faas)) { if (o.jark > 2 && a.tt <= 0) { a.kohe = 'tuuled'; return; } if (o.jark > 1 && a.pt <= 0) { a.kohe = 'poorab'; return; } }
    const n = vali(S, o, dt, s, [['virutab', 7, d => d < 2.9], ['tambib', 5, d => d < 3.1], ['kivi', 6, d => d > 2 && d < 13 && S.naeb(o, s)], ['aganad', 6, d => d > 1.5 && d < 6.6 && S.naeb(o, s)], ['jahu', S.naeb(o, s) ? 5 : 8, d => d > 2.4 && d < 13]]); if (n) { loob(S, o, n); return; }
    if (S.d(o, s) > 2.2) S.astu(o, s.x, s.y); else S.vaata(o, s.x, s.y, 4);
  },
  enneSurma(S, o, kes, inf) {
    const a = o.ai; if (o.lopeb || o.eiTouse || (a.kordi || 0) >= KORDI || !T.kehtib(S)) { S._kotidAra(o); a.ase = null; S.tuulesilm = null; return true; } o.elu = 1; if (a.ase) return false; o._tapja = kes || null; o._tapinf = inf || null; S._katkesta(o, 1); Object.assign(a, { lohki: 0, hing: 0, kohe: null, puhub: 0 }); o.st = {}; o.stt = {}; o.murtud = 0; o.puutumatu = 1; o.viga = 1.1; S._anim(o, 'viga', 0, 1.1); o.jark = 3; S._kotidAra(o); S._istub(o);
    S.fx({ k: 'koitlaheb', id: o.id, x: o.x, y: o.y }); if (lubatud(S, o)) S.teata({ k: 'opetus', id: o.t, oid: o.id }); V.saada(S, 'k', o.vid, 3, 0); return false;
  },
  sonaAeg: (S, o) => !!o.ai.ase && (!!o.ai.ase.vork || o.ai.ase.t > 1.2),
  sonaKoht(S, o, h) { const k = S._trepp(o); return H(h.x - k.x, h.y - k.y) < 2.2 && H(o.x - k.bx, o.y - k.by) < 1.5; },
  sona(S, o) { const a = o.ai, on = lubatud(S, o); o.eiTouse = 1; a.ase = null; S._katkesta(o); o.puutumatu = o.viga = 2.8; o.jaab = .001; S.nimiMurrab(o, 2.6); if (on) { this.oeldud(S, o); V.saada(S, 's', o.vid); } V.saada(S, 'k', o.vid, 4, 0); S.hiljem(2.4, () => { S.tuulesilm = null; if (o.surnud) return; o.lopeb = 1; o.puutumatu = o.viga = 0; o.elu = 0; S._sure(o, S.me, null); }); },
  oeldud(S, o) { o.jaab = o.jaab || .001; const q = LG(o.t).sona; S.teata({ k: 'sona', id: o.t, oid: o.id }); if (!(q && R.lugu.sona)) utleb(S, o, (q && q.tekst) || SONA, 'sona', 'mina', S.K.nimi || '', S.me.id); },
  hyya(S, o) { if (!o.kutsutud1) { this.vastab(S, o); V.saada(S, 'h', o.vid); } return false; },
  vastab(S, o) { o.kutsutud1 = 1; utleb(S, o, LG(o.t).tekstHyyd || VASTUS, 'hyyd'); }
});

OSAD.molder = {
  _kotidAra(o) { for (const k of this.kurjad.slice()) if (k.isa === o.id && !k.surnud && !k.nukk) this.kaob(k); },
  _kottLahti(o) { o.ai.lohki = LOHKI; if (!o.nukk) this._katkesta(o); this.fx({ k: 'plahvatus', x: o.x, y: o.y, r: 2, varv: JAHU }); this.fx({ k: 'tolm', x: o.x, y: o.y, z: 1, r: 2 }); this.fx({ k: 'kuldvoru', id: o.id, t: LOHKI }); this.teata({ k: 'lohki', id: o.id, x: o.x, y: o.y }); },
  _hingeldab(o) { const a = o.ai; a.hing = HINGELDAB; a.lohki = 0; if (!o.nukk) { this._katkesta(o); o.kx = o.ky = 0; const lopp = (S, q) => { q.ai.paus = .3; q.ai.hing = Math.min(q.ai.hing, 0); }; this.alusta(o, 'seis', .2, HINGELDAB, null, { kindel: 1, zet: 0, lopp, katkes: lopp }); } this.fx({ k: 'kuldvoru', id: o.id, t: HINGELDAB }); this.teata({ k: 'hingeldab', id: o.id, x: o.x, y: o.y }); },
  /* Uus suund on see kolmest, kus sihil on kõige vähem varju; tuuliku saba keerab ta kaasa */
  _poorab(o, s) {
    const w = this.tuul, a0 = w ? w.a : 0; let b = a0, bv = -1; for (let i = 1; i < 4; i++) { const a = a0 + i * PI / 2, v = this.ruum.pikkus(s.x, s.y, a + PI, 6, 2) + this.rnd() * 2; if (v > bv) { bv = v; b = a; } } const n = ((Math.round(b / (PI / 2)) % 4) + 4) & 3, q = this.obj.find(z => z.tegu === 'saba'); this.fx({ k: 'raputus', v: .2 });
    if (q) { q.nurk = n; if (q.olek) q.olek = 's' + n; this.teata({ k: 'saba', id: q.id, nurk: n, x: q.x, y: q.y }); } this.iil(n * PI / 2, { hoi: 1.5, saba: q });
    let k = this.kurjad.filter(z => z.isa === o.id && !z.surnud).length; for (let i = 0; i < 2 && k < KOTTE; i++, k++) { const z = this.kutsu('jutukott', o.x + [-2.4, 2.4][i], o.y - 1, { kes: 'kuri', tase: o.tase, korda: .6, grupp: o.grupp }); if (z) { z.isa = o.id; z.kutsutud = 1; z.siht = s; this.fx({ k: 'tolm', x: z.x, y: z.y, z: .4, r: 1 }); } }
  },
  _koikTuuled(o) { o.ai.puhub = 1.6 + 3 + .2; this.fx({ k: 'raputus', v: .3 }); this.iil(this.tuul ? this.tuul.a : 0, { hoi: 1.6, kestus: 3, kese: { x: o.x, y: o.y } }); },
  /* Trepp: ta istub kohas bx, by, kangelane seisab kohas x, y; seal on tuulevaikus (T.varjus) */
  _trepp(o) { if (!o._trepp) { const q = (this.kaart.kohad || {}).trepp || { x: o.kodu.x, y: o.kodu.y + 6 }; o._trepp = { x: q.x, y: q.y - 1.6, bx: q.x, by: q.y }; } return o._trepp; },
  _istub(o, vork) { o.ai.ase = vork ? { t: 0, vork: 1 } : { t: 0 }; const k = this._trepp(o); this.tuulesilm = { x: k.x, y: k.y, r: 2.3 }; },
  _molder(o, dt) {
    const a = o.ai; if (o.jaab) return; if (a.pt === undefined) { a.pt = POORAB; a.tt = TUULED; if (this.tuulesilm) { if (o.elu <= o.eluMax * .02) this._istub(o); else this.tuulesilm = null; } }      // boss sai teise seadme omaks: ajad algavad uuesti, istuja jääb istuma
    if (a.ase) { a.ase.t += dt; a.kaugel = 0; o.puutumatu = Math.max(o.puutumatu, .3); const k = this._trepp(o); if (a.ase.t > 1.5 && this.tuul && !this.tuul.faas) this.iil(this.tuul.a, { hoi: 1.5, kestus: 1.8, kese: { x: k.bx, y: k.by } }); if (a.ase.t > KANNATAB) this._molLaheb(o); return; }
    if (a.hing > 0 || a.puhub > 0) a.ara = 0; else this._kaugel(o, dt); if (!(a.hing > 0)) { if (o.jark > 1) a.pt -= dt; if (o.jark > 2) a.tt -= dt; } if (a.puhub > 0 && (a.puhub -= dt) <= 0) { this._hingeldab(o); V.saada(this, 'k', o.vid, 2, 0); a.pt = Math.max(a.pt, 5); }
  },
  _molLaheb(o) { const a = o.ai; a.ase = null; this.tuulesilm = null; a.kordi++; o.elu = Math.max(1, o.eluMax * TAGASI); o.puutumatu = .6; o.viga = 0; a.paus = 1.2; a.kohe = 'poorab'; a.tt = TUULED; o.jark = 3; this.fx({ k: 'touseb', id: o.id, x: o.x, y: o.y }); V.saada(this, 'k', o.vid, 4, 0); }
};
}
if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(typeof window !== 'undefined' ? window : globalThis);
