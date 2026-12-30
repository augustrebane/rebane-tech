/* Tehtud skriptiga rpg/inglise/tolge.js failist demo/rpg/koletised4.js. Ära muuda käsitsi. */
'use strict';
/* Taevaraud, 10. peatüki (Peotäis õlgi, mander) vastased. Paariline on koletised.js: see fail ainult lisab kirjeid. Reegel on failis sim-piir.js, kavand failis rpg/MAAILM4.md.
   Nimega vastased: seitsekuube (olesant) ja kivinihutaja (piirihoidja); nende erand on liigi enda kirjes tingimusega o.nid. Boss Maakuningas on faili lõpus. */
(function (G) {
const OLG = '#e8d9a0', TAU = Math.PI * 2, SL = t => t * t * (3 - 2 * t);
const R = G.RPG = G.RPG || {}, KO = R.koletised = R.koletised || {}, P = R.piir = R.piir || {}, H = Math.hypot;
const kol = (id, v) => { KO[id] = Object.assign({ id, kunst: id, saar: 4, r: .34, m: 1, elu: 1, kahju: 1, kaitse: .5, kiirus: 2, kaal: 1, kindel: 1, xp: 1, vastu: {} }, v); };

/* ==================== ÕLESANT: toob õnnetuse sinu juurde ==================== */
/* Käib salgas hanereas. Kui kuju ei ole sinu lapil, läheb üks salgast selle järele, võtab sülle ja toob sinu lapile. Iga otsene löök paneb ta kuju maha sinna, kus ta parasjagu seisab, ja siis ei võta seda P.HIRM s keegi. Kandja ise komistab: MAAS s on ta löögile lahti (PALJAS). */
/* SEITSME KUUE SANT: iga kuub on üks elu (o.kuubi). Kui elu saab otsa, viskab ta kuue sulle näkku, jääb kitsamaks ja läheb kiiremaks. */
const KUUBI = 7, KUUE_ELU = 4.4, TOOB = .8, KAUGELT = 16, KANNAB_T = 12, MAAS = 1.3, PALJAS = 1.5;
kol('olesant', { n: 'Straw-beggar', liik: 'olend', elu: 1, kahju: 2.5, kiirus: 3.2, kaitse: .5, hanerida: 1, vaade: 10, xp: 1.2, vastu: { tuli: -30, myrk: 40 }, vihje: 'Brings the bad luck onto your plot. Hit the one who carries.',
  lyogid: {
    kepp: { eel: .5, kestus: 1.05, kuju: 'koonus', r: 2, nurk: 80, kahju: 1, cd: 1.1 },
    tants: { n: 'eri', eel: .8, kestus: 1.3, kuju: 'ring', r: 2.1, hoiatus: 1, kahju: 1.15, touge: 4, keskelt: 1, cd: 6 },
    votab: { n: 'votab', eel: .45, kestus: .6, zet: 0, f(S, o, t) { const q = t.andmed; if (q && !(q.vaba > S.aeg) && H(q.x - o.x, q.y - o.y) < 1.6 && S.votaKuju(o, q)) o.ai.kt = KANNAB_T; } },
    paneb: { n: 'votab', eel: .4, kestus: .7, zet: 0, f(S, o) { S.paneKuju(o); } }
  },
  /* Kui ta läheb koos mängides teise seadme kätte, jäävad kuued ja elu alles: mitu kuube seljas on, ütleb tema suurus */
  loo(S, o) {
    if (o.nid !== 'seitsekuube') return; const hk = o.hk || 1; if (!o._e0) { o._e0 = o.eluMax / hk; o._m0 = o.m; } else if (S.koos && o.arkvel) { o.kuubi = Math.max(1, Math.min(KUUBI, Math.round((o.m / o._m0 - .92) / .037))); o.hoog = 1 + (KUUBI - o.kuubi) * .05; return; }
    o.kuubi = KUUBI; o.elu = o.eluMax = Math.max(1, o._e0 * hk / KUUE_ELU); o.m = o._m0 * 1.18;
  },
  enneSurma(S, o) {
    if (!(o.kuubi > 1)) return true; o.kuubi--; o.elu = o.eluMax; o.puutumatu = .5; o.viga = .45; S._anim(o, 'viga', 0, .45); o.m = o._m0 * (.92 + o.kuubi * .037); o.hoog = 1 + (KUUBI - o.kuubi) * .05; const s = o.siht && !o.siht.surnud ? o.siht : S.me;
    S.fx({ k: 'tolm', x: o.x, y: o.y, z: .9, r: 1 }); S.hoog(o, { kuju: 'ring', x: s.x, y: s.y, r: 1.7, t: .85, varv: OLG }, .75, 'raud', { staatus: [['aegl', 1.4, .35]] }); return false;
  },
  kaitseb: (S, o) => (o.kannab || o.ai.maas > S.aeg ? PALJAS : 1),
  sai(S, o, kes, i) { if (!o.kannab || i.dot) return; const q = S.paneKuju(o); q.vaba = S.aeg + P.HIRM; S._kujuTeata(q); S._katkesta(o); o.ai.maas = S.aeg + MAAS; o.viga = MAAS; S._anim(o, 'viga', 0, MAAS); },
  /* Kuju, mille järele tasub minna: maas, vaba, mitte sihi lapil, ja keegi teine veel ei lähe */
  _otsib(S, o, s) {
    if (!S.kujud || !S._piirS) return null; const L = P.lapp(S, s.x, s.y); if (!L || P.olek(S, L) === 'halb') return null; let b = null, bd = KAUGELT;
    for (const q of S.kujud) { if (q.kodus || q.kandja || q.lend || q.vaba > S.aeg || q.lapp === L) continue; const t = q.tooja; if (t && t !== o && !t.surnud && t.arkvel && q.toojaT > S.aeg) continue; const d = H(q.x - o.x, q.y - o.y); if (d < bd) { bd = d; b = q; } } return b;
  },
  mote(S, o, dt, s) {
    const a = o.ai; if (o.kannab) { a.kt -= dt; if (a.kt <= 0 || (P.lapp(S, o.x, o.y) === P.lapp(S, s.x, s.y) && S.d(o, s) < 6)) S.lyok(o, 'paneb'); else S._kohale(o, s.x, s.y, TOOB); return; }
    const q = this._otsib(S, o, s); if (q) { q.tooja = o; q.toojaT = S.aeg + 1; if (H(q.x - o.x, q.y - o.y) < 1.1) S.lyok(o, 'votab', { siht: q, andmed: q }); else S._kohale(o, q.x, q.y, 1.1); return; }
    if (S.kallale(o, s, 1.6, !o.cd.kepp || !o.cd.tants, 2.4, .8, .25)) S.lyok(o, !o.cd.tants && S.rnd() < .4 ? 'tants' : o.cd.kepp ? 'tants' : 'kepp');
  } });

/* ==================== PIIRIHOIDJA: omal maal tugev, üle piiri ei astu ==================== */
/* Omal lapil kiire. Kes seisab väljaspool, selle löögid ta oma maalt peaaegu ei tunne (VALJAST), ja ta viskab kividega. Kaks nõksu: kui piir on ta selja taga, lükkab hoop ta üle piiri ja seal on ta võõrsil (VOORSIL); või viska kuju tema lapile: õnnetus võtab maalt väe ära, väljast tulev löök loeb täiega ja kive viskab ta poole harvemini. */
/* KIVINIHUTAJA kannab piirikivi süles ja piir liigub temaga: ring raadiusega RINGI on alati tema maa (lapp number OMA). KIVI_SYLES s kannab, siis paneb kivi KIVI_MAAS s maha: siis on ring paigal ja hoop viib ta sealt välja nagu teisegi piirihoidja. */
const VALJAST = .35, VOORSIL = 1.5, NORK = .6, PIIRINI = 1.6, UUESTI = 5, OMA = 9, RINGI = 3.1, KIVI_SYLES = 6, KIVI_MAAS = 7, KIVI_VALJAST = .6, nihutab = o => o.nid === 'kivinihutaja';
kol('piirihoidja', { n: 'Boundary-keeper', liik: 'olend', omalapp: 1, elu: 2.6, kahju: 2.4, kiirus: 3.5, r: .42, m: 1.1, kaal: 3, kindel: 3, kaitse: 1.1, vaade: 11, xp: 2.2, vastu: { raud: 0, hing: 25 }, vihje: 'Never leaves its own land. Knock it across the boundary, or throw the figure onto its plot.',
  lyogid: {
    teivas: { eel: .6, kestus: 1.2, kuju: 'koonus', r: 2.5, nurk: 85, kahju: 1, touge: 4, cd: 1 },
    tallab: { n: 'eri', eel: .9, kestus: 1.4, kuju: 'ring', r: 2.8, hoiatus: 1, kahju: 1.3, touge: 7, keskelt: 1, torjumatu: 1, cd: 6 },
    paneb: { n: 'eri', eel: .5, kestus: .9, kuju: 'ring', r: 2.2, hoiatus: 1, kahju: .8, touge: 3, keskelt: 1, parast(S, o) { S._kiviMaha(o); } },
    kivi: { n: 'viskab', eel: 1.05, kestus: 1.5, kuju: 'ring', r: 1.6, sihil: 1, hoiatus: 1, kaugelt: 1, kahju: .8, touge: 4, keskelt: 1, cd: 3.2 }
  },
  loo(S, o) { const on = P.kehtib(S); if (o._ring) S._ringTagasi(o); o.ai.lapp = on ? P.lapp(S, o.kodu.x, o.kodu.y) : 0; o.ai.vooras = 0; o.hoog = 1; if (on && nihutab(o)) S._kiviSylle(o); },
  surm(S, o) { if (o._ring) S._ringTagasi(o); },
  sonum(S, o, mis) { if (o._ring) { if (mis === 5) S._kiviSylle(o); else if (mis === 6) S._kiviMaha(o); } },
  kaitseb(S, o, kes) { const a = o.ai; if (!a.lapp || !kes) return 1; if (a.vooras) return VOORSIL; return P.olek(S, a.lapp) !== 'halb' && P.lapp(S, kes.x, kes.y) !== a.lapp ? (o._ring ? KIVI_VALJAST : VALJAST) : 1; },
  sai(S, o, kes, i) {
    const a = o.ai; if (i.dot || !kes || !a.lapp || a.vooras || o.nukk || a.lt > S.aeg || a.syles) return; const dx = o.x - kes.x, dy = o.y - kes.y, d = H(dx, dy) || 1, p = S.ruum.pikkus(o.x, o.y, Math.atan2(dy, dx), PIIRINI, o.mask) >= PIIRINI - .05 ? P.lapp(S, o.x + dx / d * PIIRINI, o.y + dy / d * PIIRINI) : a.lapp;
    if (!p || p === a.lapp) return; a.lt = S.aeg + UUESTI; S._katkesta(o); S.touka(o, dx, dy, 15 * o.kaal); S.fx({ k: 'tolm', x: o.x, y: o.y, z: .2, r: .8 });
  },
  valjas(S, o) { S._katkesta(o); o.viga = 1.8; S._anim(o, 'viga', 0, 1.8); o.ai.k0 = o.ai.k0 || o.kahju; o.kahju = o.ai.k0 * NORK; },
  kodus(S, o) { if (o.ai.k0) o.kahju = o.ai.k0; o.ai.lt = S.aeg + UUESTI; },
  mote(S, o, dt, s) {
    const a = o.ai, d = S.d(o, s) - s.r * .6; if (a.vooras) { o.hoog = .5; if (d < 1.9 && !o.cd.teivas) S.lyok(o, 'teivas'); else S._kohale(o, a.hx, a.hy, 1); return; }      // võõrsil: lonkab tagasi sinna, kus viimati oma maal seisis
    if (o._ring && S._kiviKell(o, d)) return; const sees = !a.lapp || P.lapp(S, s.x, s.y) === a.lapp; o.hoog = sees ? 1.2 : 1;
    if (d < 2.5 && !o.cd.tallab && S.kord(o)) S.lyok(o, 'tallab'); else if (!sees && d > 2.2) { if (d < 11 && !o.cd.kivi && S.naeb(o, s) && S.kord(o)) { S.lyok(o, 'kivi'); if (P.olek(S, a.lapp) === 'halb') o.cd.kivi *= 2; return; } S._kohale(o, s.x, s.y, .8); } else if (S.kallale(o, s, 2, !o.cd.teivas, 2.7, .8, .15)) S.lyok(o, 'teivas');
    if (a.lapp && !a.syles) P.hoia(S, o, s);
  } });
/* Koletised kutsuvad: kivi ja tema ring. Ruudud, mis ring enda alla võtab, saavad pärast oma numbri tagasi (o._ring.alles) */
const OSAD = R.simOsad = R.simOsad || {}, V4 = R.vari;
OSAD.kivi = {
  _kiviSylle(o) {
    const g = o._ring || (o._ring = { alles: new Map(), kivi: null, olg: [] }); if (!g.kivi) { g.kivi = { id: 'kn' + o.id, p: 'piirikivi', x: o.x, y: o.y, r: .3, m: .62, v: 1, kantav: 1, olek: 'seisab' }; this.obj.push(g.kivi); for (let i = 0; i < 15; i++) { const b = { id: 'kn' + o.id + '_' + i, p: 'pohk', v: 1 + i % 3, x: o.x, y: o.y, r: .1, m: .5 + (i % 4) * .05, peegel: i & 1, libiseb: 1, a: i / 15 * TAU, l: RINGI + (i % 2 ? .1 : -.1) }; g.olg.push(b); this.obj.push(b); } g.x = o.x; g.y = o.y; this._ringPilt(g); }
    g.kivi.kandja = o; o.ai.lapp = OMA; o.ai.syles = 1; o.ai.kt = this.aeg + KIVI_SYLES; o.ai.hx = o.x; o.ai.hy = o.y; this._kiviRing(o, o.x, o.y); if (!o.nukk) V4.saada(this, 'k', o.vid, 5, 0);
  },
  /* Kivi kannab teise seadme koletis: ring liigub ka siin temaga kaasa */
  _ringid() { for (const o of this.kurjad) if (o._ring) { if (o.surnud) this._ringTagasi(o); else if (o.nukk && o._ring.kivi.kandja && H(o.x - o._ring.x, o.y - o._ring.y) > .12) { this._kiviRing(o, o.x, o.y); this._ringPilt(o._ring); } } },
  _ringPilt(g) { for (const b of g.olg) { b.x = g.x + Math.cos(b.a) * b.l; b.y = g.y + Math.sin(b.a) * b.l; } },
  _kiviRing(o, x, y) {
    const g = o._ring, a = this.kaart, L = a.lapid.ruut, uus = new Set(); g.x = x; g.y = y; for (let j = Math.floor(y - RINGI); j <= y + RINGI; j++) for (let i = Math.floor(x - RINGI); i <= x + RINGI; i++) { if (i < 0 || j < 0 || i >= a.w || j >= a.h || H(i + .5 - x, j + .5 - y) > RINGI) continue; const n = j * a.w + i; uus.add(n); if (!g.alles.has(n)) { g.alles.set(n, L[n]); L[n] = OMA; } }
    for (const [n, v] of g.alles) if (!uus.has(n)) { L[n] = v; g.alles.delete(n); }
  },
  _ringTagasi(o) { const g = o._ring, L = this.kaart.lapid.ruut; for (const [n, v] of g.alles) L[n] = v; g.alles.clear(); g.kivi.kandja = null; for (const b of g.olg.concat(g.kivi)) { const i = this.obj.indexOf(b); if (i >= 0 && b !== g.kivi) this.obj.splice(i, 1); } if (!o.surnud) { const i = this.obj.indexOf(g.kivi); if (i >= 0) this.obj.splice(i, 1); } o._ring = null; o.ai.syles = 0; },
  _kiviMaha(o) { const g = o._ring; if (!g) return; o.ai.syles = 0; o.ai.kt = this.aeg + KIVI_MAAS; g.kivi.kandja = null; g.kivi.x = o.x + Math.cos(o.suund) * .6; g.kivi.y = o.y + Math.sin(o.suund) * .6; this._kiviRing(o, o.x, o.y); this._ringPilt(g); this.fx({ k: 'kirstmaha', mis: 'kivi', x: g.kivi.x, y: g.kivi.y }); if (!o.nukk) V4.saada(this, 'k', o.vid, 6, 0); },
  /* Tagastab, kas selle sammu otsustas kivi (maha panemine või üles võtmine) */
  _kiviKell(o, d) {
    const a = o.ai, g = o._ring, aeg = a.kt <= this.aeg; if (a.syles) { if (H(o.x - g.x, o.y - g.y) > .12) { this._kiviRing(o, o.x, o.y); this._ringPilt(g); } if (aeg && d < 3.4) { this.lyok(o, 'paneb'); return true; } return false; }
    if (!aeg) return false; const k = g.kivi; if (H(k.x - o.x, k.y - o.y) > 1.1) { this._kohale(o, k.x, k.y, 1.1); return true; } this.fx({ k: 'tolm', x: k.x, y: k.y, z: .2, r: .6 }); this._kiviSylle(o); return true;
  }
};

/* ==================== HÜÜP: seisab roostikus, huige lükkab kõik eemale ==================== */
/* Paigalt ta ei liigu ja pöörab end aeglaselt (POORE radiaani sekundis). Eest loeb löök EEST, selja tagant SELJAST. Huike ajal vaatab ta ühes suunas: siis jõuab tema taha. Kes hoiab kuju süles, seda huige ei lükka (sim-lahing.js, väli tuul). */
const POORE = 1.15, EEST = .45, SELJAST = 1.6, KUULEB = 11, HUIGE = 26, nurk = (o, s) => { let a = Math.abs(Math.atan2(s.y - o.y, s.x - o.x) - o.suund) % TAU; return a > Math.PI ? TAU - a : a; };
kol('hyyp', { n: 'Bittern', liik: 'olend', paigal: 1, elu: 2, kahju: 3.6, kiirus: 1, r: .42, m: 1.15, kaal: 9, kindel: 9, kaitse: .8, vaade: 11, xp: 2, vastu: { kylm: 30, tuli: -20 }, vihje: 'Come at it from behind. When it booms, hold a figure in your arms.',
  lyogid: {
    huige: { n: 'eri', eel: 1.15, kestus: 2.3, kuju: 'koonus', r: KUULEB - 1, nurk: 95, hoiatus: 1, kaugelt: 1, cd: 3.4, varv: '#cfe0d8', f(S, o, t) {
      const h = t.oht; S.lyoKuju(o, h, () => S.kolKahju(o, .5 * t.korda), { touge: HUIGE, tuul: 1, kaugelt: 1, staatus: [['aegl', 1, .3]] }); for (const k of S.kurjad) if (k !== o && !k.surnud && k.arkvel && !k.nukk && S.sees(h, k.x, k.y, k.r)) S.touka(k, k.x - o.x, k.y - o.y, HUIGE * .5);
      for (let i = 1; i < 6; i++) S.fx({ k: 'tolm', x: o.x + Math.cos(h.suund) * i * 1.7, y: o.y + Math.sin(h.suund) * i * 1.7, z: .5, r: .5 + i * .22 }); } },
    nokib: { eel: .55, kestus: 1.05, kuju: 'riba', l: 3, w: .9, hoiatus: 1, kahju: 1.15, cd: 1.5 },
    tiib: { n: 'tiib', eel: .85, kestus: 1.35, kuju: 'ring', r: 2.7, hoiatus: 1, kahju: .9, touge: 6, keskelt: 1, cd: 5 }
  },
  kaitseb(S, o, kes) { if (!kes) return 1; const a = nurk(o, kes); return a < 1 ? EEST : a > 2 ? SELJAST : 1; },
  mote(S, o, dt, s) {
    const d = S.d(o, s) - s.r * .6, a = nurk(o, s); S.vaata(o, s.x, s.y, POORE); if (d < 2.8 && a < .4 && !o.cd.nokib && S.kord(o)) S.lyok(o, 'nokib', { suund: o.suund }); else if (d < 2.6 && a > 1.2 && !o.cd.tiib && S.kord(o)) S.lyok(o, 'tiib', { suund: o.suund }); else if (d < KUULEB - 1.5 && a < .55 && !o.cd.huige && S.naeb(o, s) && S.kord(o, 1)) S.lyok(o, 'huige', { suund: o.suund });
  } });

/* ==================== MAAKUNINGAS: 10. peatüki boss ==================== */
/* Küün on ristiga neljaks lapiks jagatud (kaart.lapid.rist = { x0, y0, x1, y1, cx, cy }, maailm4.js). Ta tahab, et õnnetus oleks seal, kus oled sina: võtab kuju sülle ja viskab selle sinu maale.
   NÕKS igas järgus: vii kuju üle piiri sinna, kus seisab tema. Siis on ta RASKE s raske: seisab paigal ja saab RASKE_K korda kahju, ka siis, kui sa ise õnnetuse maal seisad.
   Kui kuju seisab sinu maal üle 20 s järjest, läheb ta tasapisi kiiremaks (kuni HOOGU võrra): kes kuju ei puutu, sellel läheb raskemaks.
   JÄRK 1 Rida: üks kuju. JÄRK 2 Riided: viskab seljast kuue, see jääb teiseks kujuks; ise tõstab ta piire ümber (rist liigub, joont mööda käib löök). JÄRK 3 Kõik on piir: kuju on igal maal; mille sa tühjaks viid, selle täidab ta uuesti.
   LÕPP: kui elu on otsas, ei löö ta enam (o.ai.ase). Kuued kaovad, alles jääb üks kuju ja ta käib selle järel. Pane kuju küüni keskele maha ja seisa SONA_T s selle kõrval. Kes seda ei tee: KANNATAB s pärast saab ta TAGASI osa elust tagasi, kõige rohkem kaks korda. */
const B2 = R.koletised2 && R.koletised2.bossiabi;
if (B2) {
const { boss, vali, loob, utleb, LG, lubatud } = B2, V = R.vari, RASKE = 5, RASKE_K = 2.5, RASKE_CD = 5, TOOJA = 1.25, SONA_T = 3, KANNATAB = 30, TAGASI = .15, KORDI = 2, KESKEL = 2.4, NIHE_T = 1.35, TEINE_T = .55, HOOGU = .4, KYLM = { raud: .5, kylm: .5 }, KUUB = 'Coat', KUJU = 'The Land King’s figure';
const VASTUS = 'The hat turns towards you. There is only straw beneath it.', SONA = '“It stays here,” you say.';
boss('maakuningas', { n: 'The Land King', saar: 4, liik: 'olend', elu: 35, kahju: 3.85, kiirus: 3.9, r: .6, m: 1.42, kaitse: .9, vastu: { tuli: -15, myrk: 40 }, nimed: [], sonaT: SONA_T, tasakaal: 44, vihje: 'Carry a figure across the boundary to the land he stands on: that weighs him down. At the end, set the figure in the middle of the barn and stay beside it.',
  lyogid: {
    varrukas: { eel: .7, kestus: 1.1, kuju: 'koonus', r: 3.4, nurk: 120, hoiatus: 1, kahju: .9, liik: KYLM, touge: 5, cd: 1, zet: 0, paus: .05 },
    pohuhoog: { n: 'eri', eel: .95, kestus: 1.5, kuju: 'koonus', r: 8.5, nurk: 46, hoiatus: 1, kahju: .8, liik: KYLM, touge: 9, staatus: [['aegl', 1.3, .3]], varv: OLG, cd: 3.4, zet: 0, paus: .1, parast(S, o, t) { const h = t.oht; if (h) for (let i = 1; i < 6; i++) S.fx({ k: 'tolm', x: h.x + Math.cos(h.suund) * i * 1.5, y: h.y + Math.sin(h.suund) * i * 1.5, z: .4, r: .5 + i * .2 }); } },
    tallab: { n: 'eri2', eel: .95, kestus: 1.45, kuju: 'ring', r: 3.5, hoiatus: 1, kahju: 1, liik: KYLM, touge: 10, keskelt: 1, torjumatu: 1, cd: 5, zet: 0, paus: .1 },
    /* Põhutuustid kukuvad sinna, kus sa oled ja kuhu sa jõuad */
    tuustid: { n: 'eri', eel: .4, kestus: 1.5, cd: 2.6, zet: 0, kord: .85, paus: .1, f(S, o, t) { const s = t.siht, n = o.jark > 1 ? 4 : 3; for (let i = 0; i < n; i++) S.hiljem(i * .36, () => { const p = i % 2 ? S.ennusta(s, .6) : s; S.hoog(o, { kuju: 'ring', x: p.x, y: p.y, r: 1.5, t: .92, varv: OLG }, this.kord * t.korda, 'raud'); }, o); } },
    votab: { n: 'votab', eel: .35, kestus: .55, zet: 0, paus: 0, f(S, o, t) { const q = t.andmed; if (q && H(q.x - o.x, q.y - o.y) < 2 && S.votaKuju(o, q)) { o.oluline = 0; o.ai.kt = 6; } } },
    viskab: { n: 'eri', eel: .55, kestus: 1.1, zet: 0, paus: .3, f(S, o, t) { const q = o.kannab, s = t.siht; if (q) { S.paneKuju(o); S._viskab(o, q, s.x, s.y, t.korda); o.ai.vcd = o.jark > 2 ? 6 : 8; } } },
    /* Kuub seljast: iga tühi maa saab ühe, sinu oma kõigepealt */
    kuub: { n: 'eri2', eel: .8, kestus: 1.5, zet: 0, paus: .5, kindel: 1, f(S, o, t) { S._kuued(o, t.siht); } },
    /* Tõstab piiri: joon, kuhu piir jõuab, saab löögi */
    piir: { n: 'eri2', eel: .5, kestus: 1.9, cd: 11, zet: 0, paus: 0, f(S, o, t) { S._piirUmber(o, t.siht, t.korda); } }
  },
  loo(S, o) {
    o.ai = { paus: 1, raske: 0, rcd: 0, vcd: 2.5, ara: 0, kordi: 0 }; o.lyokHoog = 1; o.hyytud = o.kutsutud1 = o.lopeb = o.eiTouse = o.jaab = o.viga = 0; const K = S.kaart.lapid && S.kaart.lapid.rist; if (!K) return;
    if (K.ox === undefined) { K.ox = K.cx; K.oy = K.cy; } K.teel = null; S._rist(K, K.ox, K.oy); if (o.nukk) return; for (const b of S.obj.slice()) if (b.bossi === o.t && b.kuju) S._kujuAra(b); S._uusKuju(o, K.cx - 3.6, K.cy - 4.6, 0);
  },
  jark(S, o) { o.ai.kohe = 'kuub'; o.ai.raske = 0; o.cd.piir = 4; },
  kaitseb(S, o, kes) { const a = o.ai; return a.ara > 2 ? .1 : a.raske > 0 ? RASKE_K / (kes === S.me ? Math.min(1, S.me.piirM || 1) : kes && kes.pid && P.olek(S, P.lapp(S, kes.x, kes.y)) === 'halb' ? P.MINA : 1) : o.kannab ? TOOJA : 1; },
  igal(S, o, dt) { if (o.surnud || !o.arkvel) return; S._ristSamm(dt); const a = o.ai; if (a.ase) { a.ase.v = (a.ase.v || 0) - dt; if (a.ase.v <= 0 && !o.jaab) { const k = S._maaKesk(o); a.ase.v = 1.7; S.fx({ k: 'laine', x: k.x, y: k.y, r: KESKEL, t: 1.5, varv: '#ffe0a0' }); } } if (!o.nukk) S._maakuningas(o, dt); },
  sonum(S, o, mis, x) { const a = o.ai; if (mis === 1) S._raske(o, x); else if (mis === 2) S._ristile(x); else if (mis === 3) a.ase = { t: 0, vork: 1 }; else if (mis === 4) { a.ase = null; if (!o.jaab && !o.surnud) S.fx({ k: 'touseb', id: o.id, x: o.x, y: o.y }); } },
  mote(S, o, dt, s) {
    const a = o.ai, j = o.jark; if (a.ase) { S._maaTuleb(o); return; } if (a.raske > 0) return;
    if (a.kohe) { if ((a.paus -= dt) > 0) { S.vaata(o, s.x, s.y, 5); return; } const n = a.kohe; a.kohe = null; if (o.kannab) S.paneKuju(o); loob(S, o, n); return; }
    if (o.kannab) { a.kt -= dt; const d = S.d(o, s); if ((d < 9 && d > 1.4 && S.naeb(o, s)) || a.kt <= 0) loob(S, o, 'viskab'); else if (d >= 9 || !S.naeb(o, s)) S.astu(o, s.x, s.y, 1.05); return; }
    const d = S.d(o, s) - s.r * .6, q = a.vcd > 0 ? null : S._tuua(o, s), n = vali(S, o, dt, s, [['varrukas', 7, d => d < 2.9], ['tallab', 5, d => d < 3.1], ['pohuhoog', 5, d => d > 1.4 && d < 7.6 && S.naeb(o, s)], ['tuustid', d > 5 ? 8 : 3, d => d > 2.5 && d < 15], ['piir', j > 1 && !S._ristLiigub() ? 9 : 0]]); if (n) { loob(S, o, n); return; }
    if (q) { if (H(q.x - o.x, q.y - o.y) < 1.5) loob(S, o, 'votab', { siht: q, andmed: q }); else S._kohale(o, q.x, q.y, 1.25); return; }
    if (S.d(o, s) > 2.2) S.astu(o, s.x, s.y); else S.vaata(o, s.x, s.y, 4);
  },
  enneSurma(S, o, kes, inf) {
    const a = o.ai; if (o.lopeb || o.eiTouse || (a.kordi || 0) >= KORDI || !P.kehtib(S)) { if (!a.ase) S._kuuedAra(o); a.ase = null; return true; } o.elu = 1; if (a.ase) return false; o._tapja = kes || null; o._tapinf = inf || null; S._katkesta(o, 1); if (o.kannab) S.paneKuju(o); Object.assign(a, { ase: { t: 0 }, raske: 0, kohe: null }); o.st = {}; o.stt = {}; o.murtud = 0; o.puutumatu = 1; o.viga = 1.1; S._anim(o, 'viga', 0, 1.1); o.jark = 3; S._kuuedAra(o);
    S.fx({ k: 'koitlaheb', id: o.id, x: o.x, y: o.y }); if (lubatud(S, o)) S.teata({ k: 'opetus', id: o.t, oid: o.id }); V.saada(S, 'k', o.vid, 3, 0); return false;
  },
  sonaAeg: (S, o) => !!o.ai.ase && (!!o.ai.ase.vork || o.ai.ase.t > 1.2),
  sonaKoht(S, o, h) { const q = S._maaKuju(o), k = S._maaKesk(o); return !!q && !q.kandja && !q.lend && H(q.x - k.x, q.y - k.y) < KESKEL && H(h.x - q.x, h.y - q.y) < 2.2 && S.d(o, h) < 6; },
  sona(S, o) { const a = o.ai, on = lubatud(S, o), q = S._maaKuju(o); o.eiTouse = 1; a.ase = null; S._katkesta(o); o.puutumatu = o.viga = 2.8; o.jaab = .001; if (q) S._kujuKoju(q); S.nimiMurrab(o, 2.6); if (on) { this.oeldud(S, o); V.saada(S, 's', o.vid); } V.saada(S, 'k', o.vid, 4, 0); S.hiljem(2.4, () => { if (o.surnud) return; o.lopeb = 1; o.puutumatu = o.viga = 0; o.elu = 0; S._sure(o, S.me, null); }); },
  oeldud(S, o) { o.jaab = o.jaab || .001; const q = LG(o.t).sona; S.teata({ k: 'sona', id: o.t, oid: o.id }); if (!(q && R.lugu.sona)) utleb(S, o, (q && q.tekst) || SONA, 'sona', 'mina', S.K.nimi || '', S.me.id); },
  hyya(S, o) { if (!o.kutsutud1) { this.vastab(S, o); V.saada(S, 'h', o.vid); } return false; },
  vastab(S, o) { o.kutsutud1 = 1; utleb(S, o, LG(o.t).tekstHyyd || VASTUS, 'hyyd'); }
});

OSAD.maakuningas = {
  /* Lapi number küünis; väljas 0 */
  _maa(K, x, y) { return x < K.x0 || x > K.x1 || y < K.y0 || y > K.y1 ? 0 : (x < K.cx ? 1 : 2) + (y < K.cy ? 0 : 2); },
  /* Paneb risti kohale: ruutude numbrid ja õled maas */
  _rist(K, cx, cy) {
    K.cx = cx; K.cy = cy; const a = this.kaart, L = a.lapid.ruut; for (let y = K.y0; y <= K.y1; y++) for (let x = K.x0; x <= K.x1; x++) { const i = y * a.w + x; if (L[i] > 0 && L[i] < 5) L[i] = (x + .5 < cx ? 1 : 2) + (y + .5 < cy ? 0 : 2); }
    if (!K.olg || K.olgS !== this) { K.olgS = this; K.olg = this.obj.filter(b => b.triip); } for (const b of K.olg) if (b.triip === 'x') b.x = cx + b.tj; else b.y = cy + b.tj;
  },
  _ristLiigub() { const K = this.kaart.lapid && this.kaart.lapid.rist; return !K || !!K.teel; },
  _ristSamm(dt) { const K = this.kaart.lapid && this.kaart.lapid.rist, q = K && K.teel; if (!q) return; q.t += dt; const u = t => SL(Math.max(0, Math.min(1, t / NIHE_T))), v = u(q.t), z = u(q.t - TEINE_T); this._rist(K, q.a[0] + (q.b[0] - q.a[0]) * z, q.a[1] + (q.b[1] - q.a[1]) * v); if (q.t >= NIHE_T + TEINE_T) K.teel = null; },
  /* Rist hakkab liikuma kohale nr (0–8: kolm korda kolm kohta küüni keskel) */
  _ristile(nr) { const K = this.kaart.lapid && this.kaart.lapid.rist; if (!K || !(nr >= 0 && nr < 9)) return; nr = Math.floor(nr); K.teel = { t: 0, a: [K.cx, K.cy], b: [K.ox + (Math.floor(nr / 3) - 1) * (K.x1 - K.x0) * .16, K.oy + (nr % 3 - 1) * (K.y1 - K.y0) * .16] }; },
  /* Uus rist valitakse nii, et sina jääksid halvale maale */
  _piirUmber(o, s, korda) {
    const K = this.kaart.lapid && this.kaart.lapid.rist; if (!K) return; const w = K.x1 - K.x0, h = K.y1 - K.y0, V2 = []; for (const u of [-1, 0, 1]) for (const v of [-1, 0, 1]) { const cx = K.ox + u * w * .16, cy = K.oy + v * h * .16, l = H(cx - K.cx, cy - K.cy); if (l < 2) continue; const U = Object.assign({}, K, { cx, cy }), m = this._maa(U, s.x, s.y); V2.push([(this.kujud.some(q => !q.kodus && this._maa(U, q.x, q.y) === m) ? 3 : 0) + this.rnd() * 2, cx, cy, u * 3 + v + 4]); }
    V2.sort((a, b) => b[0] - a[0]); const [, cx, cy, nr] = V2[0]; this._ristile(nr); V.saada(this, 'k', o.vid, 2, nr); const L = { t: NIHE_T, w: 1.7, kuju: 'riba', varv: OLG }, I = { touge: 6, labiSeina: 1 };
    this.hoog(o, Object.assign({ x: K.x0, y: cy, suund: 0, l: w }, L), .8 * korda, 'raud', I, { k: 'tolm', z: .1 }); this.hoog(o, Object.assign({ x: cx, y: K.y0, suund: Math.PI / 2, l: h }, L, { t: NIHE_T + TEINE_T }), .8 * korda, 'raud', I, { k: 'tolm', z: .1 });
  },
  /* Kujud: üks on tema enda (ase), teised on kuued. Koos mängides teeb ja võtab ära bossi omanik, teised seadmed järgi (koos.js, „Õlgkuju“) */
  _uusKuju(o, x, y, nr) {
    const p = this.ruum.lahivaba(x, y, 30, 6) || { x, y }, b = { id: 'mk_' + nr, p: 'olgkuju', kuju: 1, tegu: 'kuju', silt: nr ? KUUB : KUJU, v: nr ? 2 + nr % 2 : 2, x: p.x, y: p.y, r: .34, bossi: o.t, ase: nr ? 0 : 1, peegel: nr & 1, olek: 'seisab' }; this.obj.push(b); if (this._piirS) { this.kujud.push(b); this._kujuks(b); } if (!o.nukk) this._kujuTeata(b); return b;
  },
  _kujuAra(b) { if (b.kandja) { if (b.kandja.kannab === b) b.kandja.kannab = null; b.kandja = null; } let i = this.obj.indexOf(b); if (i >= 0) this.obj.splice(i, 1); i = this.kujud ? this.kujud.indexOf(b) : -1; if (i >= 0) this.kujud.splice(i, 1); this._purus = this.obj.filter(q => q.elu > 0); if (this.koos) this.koos.kujuKadus(b); },
  _maaKujud(o) { return (this.kujud || []).filter(q => q.bossi === o.t); },
  _maaKuju(o) { return (this.kujud || []).find(q => q.bossi === o.t && q.ase); },
  _kuuedAra(o) { for (const q of this._maaKujud(o)) if (!q.ase) { this.fx({ k: 'udu', x: q.x, y: q.y, r: .9, t: 1.2, varv: '#d8c8a0' }); this._kujuAra(q); } },
  _maaKesk(o) { const K = this.kaart.lapid && this.kaart.lapid.rist; return K ? { x: K.ox, y: K.oy } : o.kodu; },
  /* Kuju lendab tema käest punkti (x, y) ja sinna, kuhu see kukub, tuleb löök */
  _viskab(o, q, x, y, korda) { const p = this.ruum.lahivaba(x, y, 30, 4) || { x, y }, d = H(p.x - o.x, p.y - o.y); q.x = o.x; q.y = o.y; q.lend = { a: Math.atan2(p.y - o.y, p.x - o.x), m: Math.max(.1, d) }; q.visatud = 1; this._kujuTeata(q); this.hoog(o, { kuju: 'ring', x: p.x, y: p.y, r: 2.1, t: Math.max(.8, d / P.LENDAB), varv: OLG }, korda, 'raud', { touge: 5, keskelt: 1 }); },
  /* Milliselt maalt puudub õnnetus, mida ta tahab, ja millise kuju ta sinna viib */
  _tuua(o, s) {
    const K = this.kaart.lapid && this.kaart.lapid.rist, L = this._maaKujud(o); if (!K || !L.length || L.some(q => q.kandja || q.lend)) return null; const n = {}; for (const q of L) n[q.lapp] = (n[q.lapp] || 0) + 1; const l = P.lapp(this, s.x, s.y); if (!l || n[l]) return null; let b = null, bd = 99;
    for (const q of L) { if (q.vaba > this.aeg + P.VABA - 1.5) continue; const d = H(q.x - o.x, q.y - o.y) - (n[q.lapp] > 1 ? 8 : 0); if (d < bd) { bd = d; b = q; } } return b;
  },
  _kuued(o, s) {
    const K = this.kaart.lapid && this.kaart.lapid.rist; if (!K) return; const L = this._maaKujud(o), on = new Set(L.map(q => this._maa(K, q.x, q.y))), minu = this._maa(K, s.x, s.y), tyhi = [1, 2, 3, 4].filter(l => !on.has(l)).sort((a, b) => (b === minu) - (a === minu) || a - b), n = Math.min(tyhi.length, Math.max(0, (o.jark > 2 ? 4 : 2) - L.length));
    for (let i = 0; i < n; i++) { const l = tyhi[i], kx = l === minu ? s.x : (l & 1 ? K.x0 + K.cx : K.cx + K.x1) / 2 + (this.rnd() - .5) * 3, ky = l === minu ? s.y : (l < 3 ? K.y0 + K.cy : K.cy + K.y1) / 2 + (this.rnd() - .5) * 2; let nr = 1; while (L.some(q => q.id === 'mk_' + nr)) nr++; const q = this._uusKuju(o, o.x, o.y, nr); L.push(q); this._viskab(o, q, kx, ky, 1); }
    this.fx({ k: 'tolm', x: o.x, y: o.y, z: 1, r: 1.3 });
  },
  /* Kellad: raskus, kannatus, järgud. Raskeks läheb ta siis, kui kangelane tõi kuju teiselt maalt sinna, kus ta ise seisab */
  _maakuningas(o, dt) {
    const a = o.ai; if (a.raske > 0) a.raske -= dt; else if (a.rcd > 0) a.rcd -= dt; if (a.vcd > 0) a.vcd -= dt; if (o.jaab) return; if (a.ase) { a.ase.t += dt; o.puutumatu = Math.max(o.puutumatu, .3); if (a.ase.t > KANNATAB) this._maaLaheb(o); return; }
    this._kaugel(o, dt); const s = o.siht || this.me; if (a.raske > 0 || P.olek(this, P.lapp(this, s.x, s.y)) !== 'halb') a.istub = 0; else a.istub = (a.istub || 0) + dt; o.tempo = o.alg.tempo * (1 + HOOGU * Math.max(0, Math.min(1, (a.istub - 20) / 20)));
    for (const q of this._maaKujud(o)) { if (q.kandja || q.tuli === undefined || q.lend) continue; const l = q.tuli; q.tuli = undefined; if (q.lapp !== l && q.lapp === P.lapp(this, o.x, o.y) && !(a.raske > 0) && !(a.rcd > 0) && !(o.puutumatu > 0)) { this._raske(o, RASKE); V.saada(this, 'k', o.vid, 1, a.raske); } }
  },
  _raske(o, t) { const a = o.ai; a.raske = t; a.rcd = RASKE_CD; if (!o.nukk) { this._katkesta(o); o.kx = o.ky = 0; if (o.kannab) this.paneKuju(o); const lopp = (S, q) => { q.ai.raske = Math.min(q.ai.raske, 0); q.ai.paus = .3; }; this.alusta(o, 'seis', .2, t, null, { kindel: 1, zet: 0, lopp, katkes: lopp }); a.vcd = Math.max(a.vcd, 2); } this.fx({ k: 'kirstmaha', mis: 'kuub', x: o.x, y: o.y }); this.fx({ k: 'raputus', v: .35 }); this.fx({ k: 'kuldvoru', id: o.id, t }); },
  /* Lõpp: läheb kuju juurde ja jääb selle kõrvale; kui keegi kannab, käib järel */
  _maaTuleb(o) { const q = this._maaKuju(o); if (!q) return; const d = H(q.x - o.x, q.y - o.y); if (d > (q.kandja ? 2.2 : 1.5)) this._kohale(o, q.x, q.y, .62); else this.vaata(o, q.x, q.y, 3); },
  _maaLaheb(o) { const a = o.ai; a.ase = null; a.kordi++; o.elu = Math.max(1, o.eluMax * TAGASI); o.puutumatu = .6; o.viga = 0; a.paus = 1.2; a.vcd = 3; a.kohe = 'kuub'; o.jark = 3; this.fx({ k: 'touseb', id: o.id, x: o.x, y: o.y }); V.saada(this, 'k', o.vid, 4, 0); }
};
}
if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(typeof window !== 'undefined' ? window : globalThis);
