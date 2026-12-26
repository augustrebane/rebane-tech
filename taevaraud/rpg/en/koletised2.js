/* Tehtud skriptiga rpg/inglise/tolge.js failist demo/rpg/koletised2.js. Ära muuda käsitsi. */
'use strict';
/* Taevaraud, teise saare koletised: unetu, pulmaline, tuhahoidja, kuldkägu ja peremeheta vari ning nende nimega sugulased (andrus, isamees, evert, pesatu, kolmkymmendyks; o.nid).
   Paariline on koletised.js (väljade seletus on seal): see fail ainult lisab kirjeid tema tabelitesse ega muuda olemasolevaid (rpg/MAAILM2.md, rpg/saar2/JUHIS.md). Varju reegel on failis sim-vari.js.
   Uued väljad: saar 2; varjus(S, o, dt) kutsutakse igal sammul seal, kus kehtib varju reegel (ka magavale); tantsib 1: käib tantsuringis (S.tantsuring); hanerida 1: rännakul käiakse üksteise järel mööda rada.
   R.koletised2: tabelite read teistele failidele (KAMBAD → maailm-asustus.js, HOLJUB → mootor.js, LIIGIOS → loot.js, INIMESED → lugu.js). */
(function (G) {
const R = G.RPG = G.RPG || {}, KO = R.koletised = R.koletised || {}, V = R.vari = R.vari || {}, OSAD = R.simOsad = R.simOsad || {};
const PI = Math.PI, TAU = PI * 2, H = Math.hypot, KAIB = 30, LENDAB = 2;
const vahe = (a, b) => { let d = (b - a) % TAU; if (d > PI) d -= TAU; if (d < -PI) d += TAU; return d; };
const kol = (id, v) => { KO[id] = Object.assign({ id, kunst: id, saar: 2, r: .34, m: 1, elu: 1, kahju: 1, kaitse: .5, kiirus: 2, kaal: 1, kindel: 1, xp: 1, vastu: {} }, v); };
const D = (S, o, s) => S.d(o, s) - s.r * .6;
const suund = (o, s) => Math.atan2(s.y - o.y, s.x - o.x);
/* Koht sihi suhtes varju suunas: [piki varju, risti sellega] */
const varjus = (q, s, o) => { const c = Math.cos(q.suund), n = Math.sin(q.suund), dx = o.x - s.x, dy = o.y - s.y; return [dx * c + dy * n, dy * c - dx * n, c, n]; };
/* Kangelase vari langeb peale: ka see, kes teda ei märganud, ärkab. Tagastab, kas ta on ärkvel. */
const arkabVarjus = (S, o) => { if (o.arkvel) return true; const h = V.kelle(S, o); if (h) S.arata(o, h); return !!o.arkvel; };

R.koletised2 = {
  KAMBAD: {
    unetu: { n: [4, 7], meel: ['seisab', 'seisab', 'rändab'] }, pulmaline: { n: [5, 7], meel: ['seisab', 'rändab'] }, tuhahoidja: { n: [1, 1], kaasa: [['unetu', .5, [2, 3]]], meel: ['magab'] },
    kuldkagu: { n: [1, 1], kaasa: [['unetu', 1, [3, 5]]], meel: ['seisab'] }, peremeheta: { n: [2, 4], meel: ['varitseb'] }
  },
  HOLJUB: { kuldkagu: 2 }, LIIGIOS: { unetu: 'unetut' }, INIMESED: ['unetu', 'pulmaline', 'tuhahoidja']
};

/* ==================== UNETU: tahab su varju ==================== */
/* Varjus on kolm kohta (1,35 m, 2,6 m ja 3,85 m kangelasest). Kellel koht on, see ei löö: kui kangelane 3 s seisab ega saa pihta, jääb ta ise magama. Kes kohta ei saanud, hoiab kinni ja lööb.
   Kui kangelane lööb ühte, vihastavad kõik kuue meetri sees ja lähevad talle kallale.
   Kannatus on lühike: kes on kaheksa sekundit varju taga käinud ega ole magama saanud, haarab samuti. */
kol('unetu', { n: 'Sleepless', liik: 'unetu', elu: .9, kahju: 2.1, kiirus: 2.4, kindel: .9, kaitse: .3, hingeline: 1, taip: 0, xp: .9, vastu: { hing: 20 }, vihje: 'Wants your shadow. Against up to three, stand still: they fall asleep by themselves. A fourth will grab you.',
  lyogid: {
    haare: { n: 'eri', eel: .7, kestus: 1.35, kuju: 'koonus', r: 1.9, nurk: 70, kahju: .5, lukk: .62, liigub: .9, staatus: [['kinni', 1.1]], cd: 4.6, parast(S, o, t) { if (t.tabas.includes(S.me)) o.cd.kasi = Math.min(o.cd.kasi || 0, .15); } },
    kasi: { eel: .62, kestus: 1.2, kuju: 'koonus', r: 1.7, nurk: 80, kahju: .95, cd: .7 },
    kaar: { eel: .74, kestus: 1.06, kuju: 'koonus', r: 3, nurk: 160, hoiatus: 1, kahju: .8, parast(S, o) { const a = o.ai; a.kaari = (a.kaari || 0) + 1; if (a.kaari < 3) S.jatkub(o); else { a.kaari = 0; a.veel = S.aeg + .55; } } },
    veel: { eel: 1.05, kestus: 1.6, kuju: 'ring', r: 3.5, hoiatus: 1, kindel: 1, kahju: 1.4, touge: 7, keskelt: 1, parast(S, o) { o.ai.puhkab = 2.1; } }
  },
  seisab: (S, o) => (o.ai.uni > .4 ? 'uni' : 'seis'),      // varjus vajub ta püsti seistes unne
  loo(S, o) { o.varjukoht = V.kehtib(S) ? { x: o.kodu.x, y: o.kodu.y, suund: V.suund(S) } : null; },
  kaitseb: (S, o) => (o.ai.puhkab > 0 ? 1.35 : 1),
  sai(S, o, kes, i) { if (!i.dot) for (const k of S.kurjad) if (k.t === 'unetu' && k.arkvel && !k.surnud && (k === o || S.d(k, o) < 6)) { k.ai.tige = S.aeg + 2.5; k.ai.uni = 0; } },      // kui üht lüüakse, ei maga ükski
  varjus(S, o, dt) {
    if (!arkabVarjus(S, o) || o.surnud) return; const a = o.ai, i = S._varjukoht(o); if (i < 0 || o.tegu || o.syst || !V.katab(S, o, S.me)) { a.uni = 0; return; }
    a.uni = S.rahus > .1 ? (a.uni || 0) + dt : 0; if (a.uni >= 3) { a.uni = 0; o.elu = 0; S._sure(o, S.me, null); }
  },
  mote(S, o, dt, s) {
    const a = o.ai, T = S.aeg, k = o.varjukoht; o.hoog = k && H(o.x - k.x, o.y - k.y) > 8 ? .65 : 1;      // omaenda varjust ta kaugele ei saa
    const i = S._varjukoht(o); if (i >= 0) {
      if (!a.kohaT) a.kohaT = T; else if (T - a.kohaT > 8 && !(a.uni > 0)) { a.tige = T + 4; a.kohaT = 0; return; }
      const [u, v, c, n] = varjus(S._varjukohad.riba, s, o), x = 1.35 + i * 1.25; if (Math.abs(u - x) < .5 && Math.abs(v) < .55) { S.vaata(o, s.x, s.y, 4); return; }
      if (u < .5) { const p = a.pool2 || (a.pool2 = v < 0 ? -1 : 1); S.astu(o, s.x + c * .8 - n * p * 1.9, s.y + n * .8 + c * p * 1.9); } else { a.pool2 = 0; S.astu(o, s.x + c * x, s.y + n * x); } return;
    }
    a.kohaT = 0; if (o.nid === 'andrus') { niitja(S, o, dt, s); return; }
    const d = D(S, o, s); if (d < 1.9 && !o.cd.haare && !(s.st.kinni > 0) && S.naeb(o, s) && S.kord(o)) S.lyok(o, 'haare'); else if (S.kallale(o, s, 1.45, !o.cd.kasi, 2.2, .8, .2)) S.lyok(o, 'kasi');
  } });
/* Niitja Andrus: kolm kaart, hetk vaikust ja siis „veel üks". Alles pärast seda puhkab ta ja on pehme. */
const niitja = (S, o, dt, s) => { const a = o.ai; if (a.puhkab > 0) { a.puhkab -= dt; return; } if (a.veel) { if (S.aeg < a.veel) { S.vaata(o, s.x, s.y, 5); return; } a.veel = 0; S.lyok(o, 'veel'); return; } if (S.kallale(o, s, 2.3, true, 2.8, .8, .15)) S.lyok(o, 'kaar'); };
OSAD.unetu = {
  /* Mitmes koht varjus on sellel unetul (0–2), −1 = kohta ei ole. Kohad jagatakse viis korda sekundis: lähemal olija saab enne ja hoiab oma kohta, kuni ta vihastab, langeb või maha jääb. */
  _varjukoht(o) {
    const K = this._varjukohad || (this._varjukohad = { t: -1, id: [0, 0, 0], riba: null }), me = this.me, T = this.aeg; if (T >= K.t || K.t > T + 1) {
      K.t = T + .2; const q = K.riba = V.riba(this, me), I = K.id, sobib = k => k.t === 'unetu' && !k.surnud && k.arkvel && !k.nukk && k.siht === me && !(k.eliit && k.elu > k.eluMax * .3) && !(k.ai.tige > T) && this.d(k, me) < 13;
      const vaba = [0, 0, 0], L = []; for (let i = 0; i < 3; i++) { const u = 1.35 + i * 1.25; vaba[i] = q && q.l > u + .3 && this.ruum.vaba(me.x + Math.cos(q.suund) * u, me.y + Math.sin(q.suund) * u, KAIB) ? 1 : 0; }
      for (const k of this.kurjad) if (k.t === 'unetu' && k.arkvel) { const i = I.indexOf(k.id); if (!sobib(k)) { if (i >= 0) I[i] = 0; } else if (i < 0) L.push(k); else if (!vaba[i]) { I[i] = 0; L.push(k); } }
      for (let i = 0; i < 3; i++) if (I[i] && !this.kurjad.some(k => k.id === I[i] && !k.surnud)) I[i] = 0; if (L.length) { L.sort((a, b) => this.d(a, me) - this.d(b, me) || a.id - b.id); for (const k of L) { const i = [0, 1, 2].find(j => vaba[j] && !I[j]); if (i === undefined) break; I[i] = k.id; } }
    }
    return K.riba && o.siht === me ? K.id.indexOf(o.id) : -1;
  }
};

/* ==================== PULMALINE: ring ümber sinu ==================== */
kol('pulmaline', { n: 'Wedding guest', liik: 'unetu', elu: 1, kahju: 2.2, kiirus: 3.2, kindel: 1, kaitse: .35, hingeline: 1, taip: 1, tantsib: 1, hanerida: 1, xp: 1.1, vastu: { hing: 20 }, vihje: 'They join hands and make a ring around you. Knock one out of the ring: the others then sit down for a moment.',
  lyogid: {
    jalg: { eel: .58, kestus: 1.05, kuju: 'koonus', r: 1.9, nurk: 95, kahju: .95, touge: 3, cd: .6 },
    kone: { n: 'eri', eel: .9, kestus: 4.4, cd: 9, zet: 0, f(S, o) { o.ai.koneE = o.elu; S.fx({ k: 'laine', x: o.x, y: o.y, r: 9, t: .5, varv: '#ffcf5a' }); }, samm(S, o, t, dt) { if (!t.tehtud) return; const a = o.ai; if (o.elu < a.koneE - o.eluMax * .1) { S._katkesta(o); o.viga = 1.2; S._anim(o, 'viga', 0, 1.2); return; } if ((a.koneT = (a.koneT || 0) - dt) > 0) return; a.koneT = .4; for (const k of S.lahedal(o.x, o.y, 9, 'kuri')) if (k !== o && k.arkvel && !k.nukk) ergutab(S, k); } }
  },
  mote(S, o, dt, s) {
    const a = o.ai; if (o.nid === 'isamees') { if (!o.cd.kone && S.lahedal(o.x, o.y, 9, 'kuri').some(k => k !== o && k.arkvel)) { S.lyok(o, 'kone'); return; } }
    else if (!o.isa && S._ringi(o)) return; if (S.tantsuring && s === S.me && !(D(S, o, s) < 1.6)) { S.oota(o, s, 6.4, .8, .3); return; }      // ringi ei mahtunud: ootab eemal
    if (S.kallale(o, s, 1.6, !o.cd.jalg, 2.4, .85, .35)) S.lyok(o, 'jalg');
  } });
/* Isamees räägib: kuni ta räägib, on teised kiiremad (nagu kubjal). Mõju kustub poole sekundiga pärast viimast sõna. */
const ergutab = (S, k) => { k.hoog = Math.max(k.hoog, 1.3); k.lyokHoog = 1.3; k.kuma = k.kuma || [1, .7, .25]; const m = k.ai.erg = (k.ai.erg || 0) + 1; S.hiljem(.6, () => { if (k.ai.erg !== m) return; k.hoog = 1; k.lyokHoog = 1; k.kuma = k.def.kuma || null; }, k); };
/* Tantsuring S.tantsuring = { x, y, r, t, jark, L: [tantsijad], nurk, pool }. Jargud: 0 kogunevad ringi (5 m), 1 ring sulgub kuue sekundiga (1,7 m), käte alt läbi saab ainult põikega, 2 keerutavad kangelast 2,2 s ja viskavad ta välja.
   Kui üks tantsija langeb, uimastatakse või kaotab ringi ajal kaks viiendikku elust, istuvad teised 1,5 s maas. */
const R0 = 5, R1 = 1.7, SULGUB = 6, KEERUTAB = 2.2;
OSAD.tants = {
  _ringi(o) {
    const me = this.me, T = this.aeg; if (this.tantsuring || this._ringT > T || o.siht !== me || me.surnud || me.syst) return false; this._ringT = T + .5;
    const L = this.kurjad.filter(k => k.def.tantsib && k.nid !== 'isamees' && !k.isa && k.arkvel && !k.surnud && !k.nukk && k.siht === me && !k.tegu && !k.syst && !(k.viga > 0) && !(k.ootab > 0) && !(k.st.uim > 0 || k.st.jaat > 0 || k.st.hirm > 0 || k.st.kinni > 0) && this.d(k, me) < 8.5 && this.naeb(k, me)).sort((a, b) => this.d(a, me) - this.d(b, me)).slice(0, 7); if (L.length < 3) return false;
    { let koik = 0; for (const k of this.kurjad) if (k.def.tantsib && k.nid !== 'isamees' && !k.isa && k.arkvel && !k.surnud && !k.nukk && k.siht === me && this.d(k, me) < 16) koik++; if (L.length < Math.min(5, koik) && !(o.ai.ringiT > 0 && T - o.ai.ringiT > 5)) { if (!o.ai.ringiT) o.ai.ringiT = T; this._ringT = T + .3; return false; } o.ai.ringiT = 0; }      // ootab, kuni ka teised kohale jõuavad (kuni viis sekundit)
    let vabu = 0; for (let i = 0; i < 12; i++) { const a = i * TAU / 12; if (this.ruum.kiir(me.x, me.y, me.x + Math.cos(a) * 4.4, me.y + Math.sin(a) * 4.4, KAIB)) vabu++; } if (vabu < 9) { this._ringT = T + 2.5; return false; }      // kitsas kohas ei tantsita
    const g = this.tantsuring = { x: me.x, y: me.y, r: R0, t: 0, jark: 0, L: [], nurk: Math.atan2(o.y - me.y, o.x - me.x), pool: this.rnd() < .5 ? 1 : -1, valjas: 0, fxT: 0, tiks: 0, algus: T, juht: o };
    L.sort((a, b) => vahe(g.nurk, Math.atan2(a.y - me.y, a.x - me.x)) - vahe(g.nurk, Math.atan2(b.y - me.y, b.x - me.x))); g.L = L; for (const k of L) { k.ai.ringE = k.elu; ringi(this, k, g); } return true;
  },
  /* Iga samm (sim-vari.js, _vari) */
  _tants(dt) {
    const g = this.tantsuring, me = this.me, T = this.aeg; g.t += dt; let langes = null; for (const k of g.L) if (k.surnud || k.nukk || !k.tegu || k.tegu.ring !== g || k.st.uim > 0 || k.st.jaat > 0 || k.st.hirm > 0 || k.elu < k.ai.ringE - k.eluMax * .4) { langes = k; break; }
    if (langes) { if (g.jark) this._ringKatki(g, langes); else { g.L = g.L.filter(k => k !== langes); this._laheRingist(langes, g); if (g.L.length < 3) this._ringLopp(g, 3); } return; } if (me.surnud) { this._ringLopp(g, 1); return; }
    const n = g.L.length; let kohal = 0; g.nurk += g.pool * 2.1 / Math.max(1.6, g.r) * dt * (g.jark === 0 ? .25 : g.jark === 2 ? 1.6 : 1); g.L.forEach((k, i) => { const a = g.nurk + i * TAU / n; k.ai.tx = g.x + Math.cos(a) * g.r; k.ai.ty = g.y + Math.sin(a) * g.r; if (H(k.x - k.ai.tx, k.y - k.ai.ty) < 1) kohal++; });
    const dx = me.x - g.x, dy = me.y - g.y, d = H(dx, dy); if (g.jark < 2 && d > .05) { const v = Math.min(d, (g.jark ? 1.1 : 2.6) * dt); g.x += dx / d * v; g.y += dy / d * v; }      // ring käib kangelasega aeglaselt kaasa
    if (g.jark === 0) { if (kohal === n) { g.jark = 1; g.t = 0; } else if (g.t > 2.6) { const L = g.L.filter(k => H(k.x - k.ai.tx, k.y - k.ai.ty) < 1.6); for (const k of g.L) if (!L.includes(k)) this._laheRingist(k, g); g.L = L; if (L.length < 3) { this._ringLopp(g, 3); return; } g.jark = 1; g.t = 0; } if (g.jark) this._tantsuring(g.x, g.y, g.r, SULGUB, 1); return; }
    if (g.jark === 1) {
      g.r = R0 + (R1 - R0) * Math.min(1, g.t / SULGUB); if (d > g.r + .7) { if ((g.valjas += dt) > .5) { this._ringLopp(g, 4); return; } } else { g.valjas = 0; const lagi = g.r - .45; if (d > lagi && !me.syst && !(me.puutumatu > 0) && kohal > n * .6) { const v = Math.min(d - lagi, 7 * dt); this.ruum.liiguta(me, -dx / d * v, -dy / d * v); } }
      if ((g.fxT -= dt) <= 0) { g.fxT = .5; this._tantsuring(g.x, g.y, g.r, .6); } if (!g.oht && g.t > SULGUB - 1.1) g.oht = this.oht({ kuju: 'ring', x: g.x, y: g.y, r: R1 + .5, t: 1.1, kes: g.L[0] }); if (g.oht) { g.oht.x = g.x; g.oht.y = g.y; } if (g.t < SULGUB) return; g.jark = 2; g.t = 0; g.tiks = .25; g.oht = null;
    }
    // keerutavad: kangelane käib ringiga kaasa ja saab iga poole sekundi järel jalast
    if (d > R1 + 1) { this._ringLopp(g, 4); return; } if (!me.syst && !(me.puutumatu > 0) && !(me.kindel > 0)) { const w = g.pool * 3.4 * dt, c = Math.cos(w), s = Math.sin(w), k = d > .7 ? .7 / d : 1, x = g.x + (dx * c - dy * s) * k, y = g.y + (dx * s + dy * c) * k; this.ruum.liiguta(me, x - me.x, y - me.y); me.suund += w; }
    if ((g.tiks -= dt) <= 0) { g.tiks = .5; const k = g.L[0]; this.kahjusta(k, me, this.kolKahju(k, .42), { kaugelt: 1 }); this.fx({ k: 'tolm', x: me.x, y: me.y, z: .1, r: .7 }); }
    if (g.t > KEERUTAB) { const a = this.rnd() * TAU; this.touka(me, Math.cos(a), Math.sin(a), 11); this.staatus(me, 'aegl', 1.4, .35, g.L[0]); this._ringLopp(g, 7); }
  },
  _tantsuring(x, y, r, t, koik) { this.fx({ k: 'tantsuring', x, y, r, t }); if (koik) V.saada(this, 'r', Math.round(x * 100) / 100, Math.round(y * 100) / 100, r, t); },
  _laheRingist(k, g) { if (k.tegu && k.tegu.ring === g) { k.tegu = null; if (!k.surnud) this._anim(k, 'seis'); } },
  _ringLopp(g, paus) { for (const k of g.L) this._laheRingist(k, g); if (g.oht) this.tyhistaOht(g.oht); if (this.tantsuring === g) this.tantsuring = null; this._ringT = this.aeg + paus; this.fx({ k: 'tantsuring', x: g.x, y: g.y, r: g.r, t: 0 }); },
  /* Üks löödi välja: teised kukuvad istuli */
  _ringKatki(g, langes) { this._ringLopp(g, 6); for (const k of g.L) if (!k.surnud && !k.nukk) { this._katkesta(k); k.viga = k === langes ? 1.9 : 1.5; this._anim(k, 'viga', 0, k.viga); } this.fx({ k: 'laine', x: g.x, y: g.y, r: g.r + .6, t: .4, varv: '#ffe9c8' }); this.fx({ k: 'raputus', v: .25 }); }
};
/* Tantsija läheb oma kohale ringis: kuni pooleteistkordse kiirusega, nägu keskele */
const tantsija = (S, o, t, dt) => { const g = t.ring; if (S.tantsuring !== g && S.bossiring !== g) return false; if (o.anim.t > o.anim.kestus) o.anim.t = 0; const x = o.ai.tx, y = o.ai.ty; if (x === undefined) return true; const dx = x - o.x, dy = y - o.y, d = H(dx, dy); if (d > .03 && !(o.st.kinni > 0)) { const v = Math.min(d, o.kiirus * 1.5 * S._aegl(o) * dt) / d; S.ruum.liiguta(o, dx * v, dy * v); } S._dt = dt; S.vaata(o, g.x, g.y, 9); return true; };
/* Paneb pulmalise ringi g. Tegu ei saa enne lõppu „tehtud": nii ei löö iga hoop teda ringist välja (vt _vap). */
const ringi = R.koletised2.ringi = (S, k, g) => { S.alusta(k, 'eri', 999, 999, null, { kindel: 1, zet: 0, omaAnim: 1, samm: tantsija, ring: g }); k.anim.eel = .1; k.anim.kestus = 1.1; };

/* ==================== TUHAHOIDJA: ei lähe koldest kaugele ==================== */
const KOLDEST = 7;
kol('tuhahoidja', { n: 'Ash keeper', liik: 'unetu', elu: 2.6, kahju: 2.8, kiirus: 2.2, r: .46, kaal: 5, kindel: 9, kaitse: .8, hingeline: 1, xp: 2.6, vaade: 7.5, vastu: { hing: 20, tuli: 30 }, vihje: 'Does not go far from the hearth. Lure him into striking: the axe sticks in the ground, and then it is your turn.',
  lyogid: {
    kirves: { eel: 1.12, kestus: 2.74, kuju: 'ring', r: 2.6, nihe: 1.1, hoiatus: 1, kindel: 1, kahju: 1.4, touge: 5, keskelt: 1, cd: 1, fx: { k: 'plekk', l: 'muda' } },
    tukk: { n: 'lyo', eel: 1.05, kestus: 1.7, kuju: 'ring', r: 1.6, sihil: 1, hoiatus: 1, kahju: .95, liik: { raud: .5, tuli: .5 }, kaugelt: 1, cd: 3.4, zet: -1, staatus: o => [['polet', 2.5, o.kahju * .1]], fx: { k: 'leek', z: .3 } },
    tuleraud: { n: 'eri', eel: 1.3, kestus: 3.5, kuju: 'ring', r: 4.3, hoiatus: 1, kindel: 1, kahju: 1.7, liik: 'tuli', torjumatu: 1, touge: 6, keskelt: 1, cd: 5.5, varv: '#ff8b3d', staatus: o => [['polet', 4, o.kahju * .16]], fx: { k: 'leek', z: .4 } }
  },
  seisab: (S, o) => (o.arkvel ? 'liigu' : 'seis'),      // „seis" on istumine, kirves põlvedel
  arkas(S, o) { o.ai.touseb = 1; },
  /* Kirves (ja tuleraud) on kinni: ei saa liikuda ega lüüa ja saab poole rohkem kahju */
  kaitseb: (S, o) => (o.tegu && o.tegu.tehtud && o.tegu.L && (o.tegu.L === KO.tuhahoidja.lyogid.kirves || o.tegu.L === KO.tuhahoidja.lyogid.tuleraud) ? 1.5 : 1),
  /* Tulevaht Evert ootab pimedat: kui su vari temani jõuab, lööb ta tule üles */
  varjus(S, o, dt) { if (o.nid !== 'evert' || !o.arkvel) return; const a = o.ai; a.pime = V.katab(S, o) ? (a.pime || 0) + dt : 0; },
  mote(S, o, dt, s) {
    const a = o.ai, k = o.kodu, d = D(S, o, s), dk = H(s.x - k.x, s.y - k.y); if (a.touseb) { a.touseb = 0; S.alusta(o, 'eri', .5, .85, null, { kindel: 1, zet: 0 }); return; }
    if (a.pime > .35 && !o.cd.tuleraud) { S.lyok(o, 'tuleraud'); return; } const n = S.naeb(o, s);
    if (dk > KOLDEST + 2.4 || (d > 4.5 && dk > KOLDEST)) {      // sinna ta ei lähe: viskab tuki või ootab piiri peal
      if (n && d < 13 && !o.cd.tukk && S.kord(o, 1)) { S.lyok(o, 'tukk'); return; } const u = Math.min(1, (KOLDEST - .6) / Math.max(.1, dk)); if (n && dk < 15) S.astu(o, k.x + (s.x - k.x) * u, k.y + (s.y - k.y) * u, .8); else if (H(o.x - k.x, o.y - k.y) > .8) S.astu(o, k.x, k.y, .7); else S.vaata(o, s.x, s.y, 3); return;
    }
    if (d > 5 && d < 12 && n && !o.cd.tukk && S.kord(o, 1)) { S.lyok(o, 'tukk'); return; } if (S.kallale(o, s, 2.35, !o.cd.kirves, 2.7, .8, .15)) S.lyok(o, 'kirves');
  } });

/* ==================== KULDKÄGU: paneb teistele kuldse võru ==================== */
const PUU = /^(kadakas|oisounapuu|ounapuu|kask|mand|rabamand|kuivpuu|lepp|lindipuu|leinakask|kaskpost)\d*$/, VORUGA = 12, KUULDEL = 11;
kol('kuldkagu', { n: 'Golden cuckoo', liik: 'olend', elu: .5, kahju: 1.7, kiirus: 6, r: .34, kaal: .5, kindel: 9, kaitse: 0, paigal: 1, lend: 2.4, xp: 1.6, vaade: 12, vastu: { raud: 0, tuli: -20 }, kuma: [.5, .36, .12], vihje: 'With every call it puts a golden hoop on someone. Your shadow cannot cover the fallen who wear one, so the cuckoo first.',
  lyogid: { kuku: { n: 'eri', eel: .4, kestus: 1, cd: 4.5, zet: 0, f(S, o) { S._kukub(o); } } },
  loo(S, o) { S._puuotsa(o, 3); o.cd.kuku = 1.2 + S.rnd() * 1.5; },
  sai(S, o, kes, i) { if (!i.dot && !o.syst && !(o.ai.lendT > S.aeg)) S._lendab(o); },
  mote(S, o, dt, s) { S.vaata(o, s.x, s.y, 3); if (!o.cd.kuku) S.lyok(o, 'kuku'); },
  surm(S, o) { for (const k of S.kurjad) if (k.voru && k.ai.voruKes === o.id) S.voru(k, 0); if (S._langenud) for (const k of S._langenud) if (k.voru && k.ai.voruKes === o.id) S.voru(k, 0); } });
OSAD.kagu = {
  _puud() { return this._puuL || (this._puuL = (this.kaart.asjad || []).filter(q => PUU.test(String(q.p || '')) && this.ruum.vaba(q.x, q.y, LENDAB)).map(q => ({ x: q.x, y: q.y }))); },
  /* Kas puud saab ümberringi kätte: vähemalt neljast kohast kaheteistkümnest on ta kahe meetri pealt näha ja seal saab seista. Padriku nurgas oleks ta puutumatu. */
  _lahtine(p) { if (p.n === undefined) { p.n = 0; for (let i = 0; i < 12; i++) { const a = i * TAU / 12, x = p.x + Math.cos(a) * 2.1, y = p.y + Math.sin(a) * 2.1; if (this.ruum.vaba(x, y, KAIB) && this.ruum.naeb(x, y, p.x, p.y)) p.n++; } } return p.n > 3; },
  /* Lähim puu kuni r meetri kaugusel: istub sinna. Kui puud ei ole, jääb paigale. */
  _puuotsa(o, r) { let b = null, bd = r; for (const p of this._puud()) { const d = H(p.x - o.x, p.y - o.y); if (d < bd && this._lahtine(p)) { bd = d; b = p; } } if (b) { o.x = b.x; o.y = b.y; } },
  /* Tabatult lendab teise puu otsa: 3–12 m kaugusele, kuhu ka lähivõitleja juurde pääseb, ja mitte kodust kaugele. Kui puid ei ole, siis lihtsalt mujale. */
  _lendab(o) {
    const me = this.me, L = [], a = o.ai; for (const p of this._puud()) { const d = H(p.x - o.x, p.y - o.y); if (d > 3 && d < 12 && H(p.x - o.kodu.x, p.y - o.kodu.y) < 16) L.push({ p, x: p.x, y: p.y, k: Math.abs(d - 6) + this.rnd() * 3 }); }
    L.sort((x, y) => x.k - y.k); let b = null, n = 0; for (const p of L) { if (!this._lahtine(p.p)) continue; if (++n > 4) break; const t = this.ruum.tee(me.x, me.y, p.x, p.y, KAIB, .3, 2400), z = t && t[t.length - 1]; if (z && H(z.x - p.x, z.y - p.y) < 1.8) { b = p; break; } }
    if (!b) for (let i = 0; i < 8 && !b; i++) { const n = this.rnd() * TAU, r = 3.5 + this.rnd() * 3, x = o.kodu.x + Math.cos(n) * r, y = o.kodu.y + Math.sin(n) * r; if (this.ruum.vaba(x, y, KAIB) && this.ruum.naeb(o.x, o.y, x, y)) b = { x, y }; } a.lendT = this.aeg + 1.1; if (!b) return;
    const d = H(b.x - o.x, b.y - o.y), t = Math.max(.35, d / 8); if (o.tegu) { if (!o.tegu.tehtud) o.cd.kuku = t + .5; this._katkesta(o); } this._anim(o, 'liigu'); this.syst(o, { suund: Math.atan2(b.y - o.y, b.x - o.x), kiirus: d / t, t, labi: 1, alati: 1, lopp: (S, q) => { if (S.ruum.vaba(b.x, b.y, LENDAB)) { q.x = b.x; q.y = b.y; } S._anim(q, 'seis'); } }); a.lendT = this.aeg + t + 2; this.fx({ k: 'tolm', x: o.x, y: o.y, z: 2.2, r: .5 });
  },
  /* „Kuku": kõigepealt langenu, kes veel hõõgub, siis see ärkvel vastane, kellel on kõige vähem elu */
  _kukub(o) {
    const L = []; if (this._langenud) for (const k of this._langenud) if (k.surnud && k.argeb > .15 && !k.voru && !k.magab && this.d(k, o) < KUULDEL) L.push([k.argeb, k]); for (const k of this.kurjad) if (k !== o && !k.surnud && !k.nukk && k.arkvel && !k.voru && !k.kutsutud && !k.boss && !k.def.paigal && this.d(k, o) < KUULDEL) L.push([10 + k.elu / k.eluMax, k]);
    L.sort((a, b) => a[0] - b[0] || a[1].id - b[1].id); const n = o.nid === 'pesatu' ? 2 : 1; for (const [, k] of L.slice(0, n)) { k.ai.voruKes = o.id; this.voru(k, VORUGA); }
    if (o.nid !== 'pesatu') return; const s = o.siht, a = o.ai; a.aastaid = (a.aastaid || 0) + 1; o.cd.kuku = 3.2; if (a.aastaid % 2 || !s || s.surnud || this.d(o, s) > 13) return;      // Pesatu loeb aastaid ette: iga teine kukkumine lööb seal, kus sa seisad
    const v = Math.min(5, 2 + Math.floor(a.aastaid / 4)); for (let i = 0; i < v; i++) this.hiljem(i * .42, () => { const p = i ? this.ennusta(s, .45) : s; this.hoog(o, { kuju: 'ring', x: p.x, y: p.y, r: 1.5, t: 1, varv: '#ffcf5a' }, .95, 'hing', { kaugelt: 1 }); }, o);
  }
};

/* ==================== PEREMEHETA VARI: libiseb maas ==================== */
/* Maas on ta lapik (o.lapik, alati koos väljaga peidus): lüüa ei saa. Tõuseb jalge ees, kägistab ja läheb jälle maha. Sinu vari 0,6 s peal: kaob, saak jääb. Sinu varjust hoiab ta eemale ja tuleb valguse poolt. */
const PEAL = .6, PEALIK = [1, .36, .24, .15];
kol('peremeheta', { n: 'Masterless shadow', kunst: 'unetu', liik: 'olend', elu: .8, kahju: 1.8, kiirus: 3.4, kindel: 1.3, kaitse: 1.7, hingeline: 1, varitseb: 1, xp: 1.3, vaade: 6, varv: [.05, .05, .08], vastu: { hing: -20, kylm: 20, myrk: 60 }, vihje: 'Slides along the ground and rises at your feet. Don’t strike: turn so that your own shadow falls on it.',
  lyogid: {
    tous: { n: 'eri', eel: .84, kestus: 1.3, kuju: 'ring', r: 1.4, hoiatus: 1, kindel: 1, kahju: .8, keskelt: 1, liik: { raud: .5, hing: .5 }, staatus: [['kinni', .9]], parast(S, o) { o.ai.maha = S.aeg + 3.6; o.labip = 1; } },
    kagi: { eel: .56, kestus: 1.1, kuju: 'koonus', r: 1.8, nurk: 80, kahju: 1, liik: { raud: .5, hing: .5 }, lukk: .6, staatus: [['aegl', 1.6, .3]], cd: .9 }
  },
  loo(S, o) { if (!Object.getOwnPropertyDescriptor(o, 'lapik')) Object.defineProperty(o, 'lapik', { get() { return this.peidus ? 1 : 0; }, enumerable: true, configurable: true }); o.peidus = 1; o.labip = 1; },
  arkas(S, o) { o.ai.all = S.rnd() * .4; },
  varjus(S, o, dt) {
    if (!arkabVarjus(S, o) || o.surnud) return; const a = o.ai; if (!V.katab(S, o)) { o.hoog = 1; a.peal = Math.max(0, (a.peal || 0) - dt * .7); return; } o.hoog = .6; if (o.puutumatu > 0 && !o.tegu) return; a.peal = (a.peal || 0) + dt; if (a.peal < PEAL) return; a.peal = 0;      // varjus liigub ta aeglaselt
    const osa = o.koopia ? 1 : PEALIK[o.eliit] || 1; S.fx({ k: 'suits', x: o.x, y: o.y, z: .4, r: .9 }); S._katkesta(o); o.peidus = 0; o.labip = 1; o.puutumatu = 0; if (osa >= 1 || o.elu <= o.eluMax * osa) { o.elu = 0; S._sure(o, S.me, null); return; }
    o.elu -= o.eluMax * osa; o.saiT = S.aeg; S.teata({ k: 'tabas', x: o.x, y: o.y, z: 1.2, n: o.eluMax * osa, krit: true, liik: 'hing', kes: S.me.id, siht: o.id, minule: false, dot: 0, osk: null }); a.maha = S.aeg + 2.6; o.viga = 1.1; S._anim(o, 'viga', 0, 1.1);      // pealik kaotab tüki ja jääb hetkeks püsti
  },
  mote(S, o, dt, s) {
    const a = o.ai, d = D(S, o, s); if (o.koopia && (o.koopia.surnud || (a.eaT = (a.eaT || 0) + dt) > 9)) { S.kaob(o); return; }
    if (o.peidus) {
      a.all = (a.all || 0) + dt; if (!(d > (a.ld || 99) - .5)) { a.ld = d; a.lt = 0; } else if ((a.lt = (a.lt || 0) + dt) > 4 && d > 1.5) { a.lt = a.all = 0; a.ld = 99; a.maha = S.aeg + 2.4; a.vasis = 1; o.peidus = 0; return; }      // kohale ei pääse: tõuseb hetkeks püsti
      const q = V.riba(S, s); let x = s.x, y = s.y; if (q) { const [u, v, c, n] = varjus(q, s, o); if (a.pool2 ? u > -.2 : u > .2 && u < 9 && Math.abs(v) < 2.3) { const p = a.pool2 || (a.pool2 = v < 0 ? -1 : 1), w = Math.abs(v) < 1.6 ? u : -.7; x = s.x + c * w - n * p * 2.5; y = s.y + n * w + c * p * 2.5; } else { a.pool2 = 0; x = s.x - c * .5; y = s.y - n * .5; } } S.astu(o, x, y, 1.05);
      if (a.all > .7 && d < 1.15 && S.kord(o)) { const p = S.ennusta(s, .2), g = q ? .75 : 0; o.x = p.x - (q ? Math.cos(q.suund) : 0) * g; o.y = p.y - (q ? Math.sin(q.suund) : 0) * g; S.ruum.vabasta(o); a.all = 0; o.peidus = 0; o.puutumatu = .5; S.lyok(o, 'tous', { x: o.x, y: o.y }); } return;
    }
    if (!a.maha) a.maha = S.aeg + 1; if (S.aeg > a.maha || (d > 4.6 && !a.vasis)) { a.maha = a.all = a.vasis = a.lt = 0; a.ld = 99; o.peidus = 1; o.st = {}; o.stt = {}; if (o.nid === 'kolmkymmendyks') teised(S, o); return; }
    { const q = V.riba(S, s); if (q) { const [u, v, c, n] = varjus(q, s, o); if (a.pool3 ? u > -.25 : u > -.1 && u < 8.6 && Math.abs(v) < 1.45) { const p = a.pool3 || (a.pool3 = v < 0 ? -1 : 1), w = Math.abs(v) < 1.5 && u > .9 ? u : -.7, z = w < 0 ? 1.8 : 2.4; S.astu(o, s.x + c * w - n * p * z, s.y + n * w + c * p * z); return; } a.pool3 = 0; } }      // su varjust astub ta kõrvale
    if (S.kallale(o, s, 1.55, !o.cd.kagi, 2.2, .7, .3)) S.lyok(o, 'kagi');
  },
  surm(S, o) { if (o.nid === 'kolmkymmendyks') for (const k of S.kurjad) if (k.koopia === o) S.hiljem(.1, () => S.kaob(k)); } });
/* Kolmekümne esimene ei taha, et teda loetakse: iga kord, kui ta maha läheb, libiseb temaga kaks varju, kes ei ole keegi. Sinu varjus kaovad need kohe. */
const teised = (S, o) => { let n = 0; for (const k of S.kurjad) if (k.koopia === o && !k.surnud) n++; for (; n < 2; n++) { const a = S.rnd() * TAU, k = S.loo('peremeheta', o.x + Math.cos(a) * 1.2, o.y + Math.sin(a) * 1.2, { arkvel: true, grupp: o.grupp, tase: o.tase }); if (!k) return; k.kutsutud = 1; k.koopia = o; k.elu = k.eluMax = Math.max(1, o.eluMax * .04); k.kahju = o.kahju * .4; k.ootab = .1; k.lisa = []; k.vapMax = 0; } };

if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(typeof window !== 'undefined' ? window : globalThis);
