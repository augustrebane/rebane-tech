/* Tehtud skriptiga rpg/inglise/tolge.js failist demo/rpg/sim.js. Ära muuda käsitsi. */
'use strict';
/* Taevaraud: simulatsioon. Puhas loogika, töötab Node'is ilma pildi ja helita.
   Laadimise järjekord: alus, asjad, reeglid, oskused, koletised, koletised-bossid, sim-ruum, sim-lahing, sim-meel, sim (omavahel suvaline, aga alus ja asjad enne).

   S = R.sim.loo({ K, ala, seeme, raskus, algus: { x, y }, needus: { elu, kahju, kiirus } }) · S.samm(dt)
   SISEND  S.sisend = { vx, vy, siht: {x, y}|null, lyo, osk: -1…7, poige, jook }. lyo ja osk on all hoitavad; poige ja jook on ühekordsed (simulatsioon nullib need ise).
           Keerutamine (Rehering), Eluimu ja Läbinool kestavad nii kaua, kui osk on all.
   TEGU    S.mine(x, y) · S.peatu() · S.kasuta(id) (asi või külaelanik; kõnnib kohale) · S.korja(maasId) (samuti) · S.valju(id) (kõnnib väljapääsu juurde; kohal vahetub maailm) · S.hyya(nimi) → { ok } · S.arka() (pärast surma ala algusesse; vööl on siis vähemalt kolm elujooki) · S.kohal(x, y) (juhtkood tõstis kangelase mujale)
           S.uuenda() pärast varustuse, oskuste või punktide muutust · S.kutsu('jupp', x, y, { kes: 'kaaslane' }) toob krati
   SEIS    S.me { elu, eluMax, vagi, vagiMax, poiked (mitu põiget varuks), taast: { oskus: sekundeid }, muundus, varjus } · S.A näitajad · S.boss (käiv bossivõitlus või null) · S.aeg
           S.nupud() → 8 × { id, aste, hind, taast, taastMax, valmis, miks } · S.joogid() → { elu: { n, taast, taastMax }, vagi } · S.poige() → { n, max, osa }
           S.puhvrid = [{ id, nimi, n, max, t, kestus, modid }] · S.ohud = [{ kuju, x, y, r, r0, suund, nurk, l, w, t }] (kõik tulemas löögid)
   SÜNDMUSED S.synd = [{ k, … }]. Efekt on { k: 'fx', fx: { k: 'ring', … } }. Lisaks lepingule: 'peatus' { t } (löögipeatus: juhtkood jätab sammud t sekundiks vahele), 'murdus' { id } (boss või eliit kaotas tasakaalu),
           'paastik' { id, lipp }, 'vagiOtsas' {}, 'boss' { id, jark } (1…3 järgud, −1 võidetud), 'korjas' { ese|taaler|jook|mark|tooraine, n } (märgid ja tooraine lisab profiili juhtkood),
           'objekt' { id, tegu, olek, p, andmed } (tegu 'purunes', 'lukus' {lukk} või asja enda tegu), 'surm' lisaks { nid, boss, xp }.
   KONKSUD R.eri[id]: arvuta(A, K, p), algus(S, p), lopp(S, p) (ese võeti ära), samm(S, dt, p), lyok(S, p, c), tabas|krit|tappis(S, siht, info, p), sai(S, kes, info, p) (enne elu mahavõtmist; info.n on muudetav; info.surmav, info.torje),
           loits(S, osk, p, c), poige(S, p), jook(S, liik, p), korjas(S, asi, p); lisaks ravi(S, n, yle, p) (yle = üle läinud ravi) ja staatus(S, id, kestus, tugevus, kes, p) → false hoiab halva mõju ära.
           c tavalisel löögil: { korda, nurk (rad), r, lask, krit, labi, nr, relv }; c oskusel: { x, y, suund, siht, vagi, korda }. info: { n, liik, krit, osk (null = tavaline löök), enne, kaugus, lask, dot, ala }.
           Teine laeng ja vaba tegu: S.me.tegu = null laseb kohe uuesti lüüa; S.me.taast[id] = 0 taastab oskuse; S.me.varjus = sekundid nähtamatult; S.me.puutumatu = sekundid puutumatult; S.me.eiMarka = { koolnu: 1 } (liik ei ärka enne lööki).
   REEGLID Korraga lööb lähedalt kuni kolm ja kaugelt kuni kaks tavalist vastast (raskus lisab ühe); eliit 2–3 ja boss ei oota järjekorda. Kattuvad sama liiki lombid teevad kahju ainult ühe eest.
           S.me.tegu.vahem (0…1) vähendab kahju tegevuse ajal. Olendi väli oluline = 1: tähtis siht (näiteks poeg, kelle boss muidu ära sööb). */
(function (G) {
const R = G.RPG = G.RPG || {}, Q = R.reeglid = R.reeglid || {}, OSAD = R.simOsad = R.simOsad || {};
const PI = Math.PI, TAU = PI * 2, H = Math.hypot, KRAAD = PI / 180, KAIB = 30, LENDAB = 2, VEEL = 22, LAVI = 1.1, OSALEB = 40;
const vahe = (a, b) => { let d = (b - a) % TAU; if (d > PI) d -= TAU; if (d < -PI) d += TAU; return d; };
const num = v => (typeof v === 'number' && isFinite(v) ? v : 0);
R.sim = R.sim || {};

class Sim {
  constructor(v) {
    const K = this.K = v.K, ala = v.ala || {}; this.kaart = ala; this.raskus = R.piira(Math.round(num(v.raskus === undefined ? K.raskus : v.raskus)), 0, 2); this.RA = Q.RASKUSED[this.raskus]; if (v.needus) this.RA = Object.assign({}, this.RA, { elu: this.RA.elu * (v.needus.elu || 1), kahju: this.RA.kahju * (v.needus.kahju || 1), kiirus: this.RA.kiirus * (v.needus.kiirus || 1) });      // Põhjatu kaevu needused (R.kaev)
    this.seeme = v.seeme === undefined ? ala.seeme : v.seeme; this.rnd = R.juhus('sim' + this.seeme); this.koos = null; this.teised = []; this.hulk = 1;      // koos mängimine (koos.js): ühine seis teiste seadmetega, teiste mängijate kangelased, mitu mängijat kokku
    this.aeg = 0; this.samme = 0; this._id = 1; this.tase = Math.max(1, Math.round(num(Array.isArray(ala.tase) ? ala.tase[0] : ala.tase) || K.tase || 1));
    this.sisend = { vx: 0, vy: 0, siht: null, lyo: false, osk: -1, poige: false, jook: null };
    this.olendid = []; this.kurjad = []; this.sobrad = []; this.lasud = []; this.alad = []; this.maas = []; this.obj = []; this._purus = []; this.synd = []; this.ohud = []; this.puhvrid = []; this.hilised = []; this.P = {}; this._eri = []; this._vaja = 0; this.boss = null; this.tapetud = 0; this.saadud = 0; this.ravitud = 0; this.vihud = 0;
    this.ruum = R.ruum.loo({ w: ala.w || 40, h: ala.h || 40, tokk: ala.tokk }); this._gw = Math.ceil(this.ruum.w / 2) + 1; this._gh = Math.ceil(this.ruum.h / 2) + 1; this._pea = new Int32Array(this._gw * this._gh).fill(-1); this._jarg = new Int32Array(1024); this._gc = new Int32Array(1024); this._gn = []; this._kasutatud = []; this._voogT = 0; this._leiT = -9; this._suurR = .5;
    const a = v.algus || ala.algus || { x: this.ruum.w / 2, y: this.ruum.h / 2 }, p = this.ruum.lahivaba(num(a.x), num(a.y), KAIB, 30) || { x: 1.5, y: 1.5 };
    const me = this.me = this._olend({ kes: 'mina', t: K.klass, x: p.x, y: p.y, r: .33, tase: K.tase, kaal: 1.6, nimi: K.nimi }); Object.assign(me, { vagi: 0, vagiMax: 1, poiked: 2, poikeA: 0, poikeT: 0, poigeSoov: 0, taast: {}, cd: {}, tee: null, teeSiht: null, ripost: 0, lyokiNr: 0, lyokT: -9, tapne: 0, kindel: 0, haavatav: 0, kest: null, peegel: null, okkad: null, varjus: 0, muundus: null, joob: { elu: 0, eluN: 0, vagi: 0, vagiN: 0 }, joogiT: { elu: 0, vagi: 0 }, puhverOsk: null, eiMarka: null });
    this.uuenda(); me.elu = me.eluMax; me.vagi = Math.min(me.vagiMax, me.vagiMax * (K.klass === 'sulane' ? .5 : 1));
    for (const o of ala.obj || []) this.lisaObj(this._asi(o));
    for (const n of ala.npc || []) { const o = this._olend({ kes: 'npc', t: n.id, kunst: 'n_' + n.id, x: n.x, y: n.y, r: .35, nimi: n.nimi || (R.lugu && R.lugu.tegelased && R.lugu.tegelased[n.id] || {}).nimi || n.id, suund: num(n.suund) * PI / 4 }); o.npc = n.id; o.peidus = n.peidus ? 1 : 0; if (n.poos) o.poos = n.poos; }
    (ala.olendid || []).forEach((m, i) => { const o = R.koletised && R.koletised[m.t] ? this.loo(m.t, m.x, m.y, m) : null; if (o) o.vid = i; });      // vid: sama koletis on mõlemas seadmes sama numbriga
    this.valjad = (ala.valjad || []).map((q, i) => { const dx = q.sx === undefined ? 0 : q.x - q.sx, dy = q.sx === undefined ? 0 : q.y - q.sy, l = H(dx, dy) || 1; return this._lai(Object.assign({ alg: q, nr: i + 1, t: 0, a: dx / l, b: dy / l }, q)); }); this.paastikud = (ala.paastikud || []).map(q => Object.assign({ tehtud: 0 }, q));
    this._nimekirjad(); this.ruum.voog(me.x, me.y);
  }
  _asi(o) {
    const b = Object.assign({}, o); if (o.andmed) b.andmed = Object.assign({}, o.andmed); const p = String(b.p || '').replace(/\d+$/, '').replace(/_[xy]$/, '');
    if (PURUNEB[p] && b.tegu === 'ava' && !(b.elu > 0) && b.olek !== 'katki') { b.elu = .5; b.katki = 'katki'; b.r = b.r || .4; b.purunes = (S, q) => S._saakKastist(q, 'asi'); } return b;
  }
  /* ---------- Sündmused ---------- */
  teata(e) { if (this.koos) this.koos.syndmus(e); if (this.synd.length > 3000) this.synd.splice(0, 1000); this.synd.push(e); }
  fx(f) { this.teata({ k: 'fx', fx: f }); }
  /* Hiljem tehtav: kui kes sureb või katkestatakse (silt), jääb ära */
  hiljem(t, f, kes, silt) { const h = { t, f, kes: kes || null, silt: silt || null }; this.hilised.push(h); return h; }
  konks(n, a, b, c, d) { let v; if (this._sygav > 3) return v; this._sygav = (this._sygav || 0) + 1; try { for (const e of this._eri) if (e.x[n]) { const r = n === 'staatus' ? e.x[n](this, a, b, c, d, e.p) : e.x[n](this, a, b, e.p); if (r === false) v = false; } } finally { this._sygav--; } return v; }
  /* ---------- Näitajad ---------- */
  uuenda() {
    this._varud = Q.varustuseModid(this.K).slice(); const p = Q.kunst(this.K); this._kunst = p.kunst; this.me.kihid = p.kihid; this.me.kunst = p.kunst; this.me.ryy = p.ryy || null; this._arvuta();
    const uued = []; for (const [id, q] of this.A.eri) { const x = R.eri && R.eri[id]; if (x) uued.push({ id, x, p: q, voti: id + ':' + JSON.stringify(q) }); }
    const enne = this._eri; this._eri = uued; for (const e of enne) if (!uued.some(q => q.id === e.id) && e.x.lopp) e.x.lopp(this, e.p); for (const e of uued) if (!enne.some(q => q.voti === e.voti) && e.x.algus) e.x.algus(this, e.p); if (this._vaja) this._arvuta(); return this.A;
  }
  _arvuta() {
    this._vaja = 0; const lisa = [], me = this.me; for (const p of this.puhvrid) for (const q of p.modid) lisa.push(p.n > 1 && typeof q[1] === 'number' ? [q[0], q[1] * p.n].concat(q.length > 2 ? [typeof q[2] === 'number' ? q[2] * p.n : q[2]] : []) : q);
    if (me.muundus && me.muundus.modid) for (const q of me.muundus.modid) lisa.push(q);
    const A = this.A = Q.arvuta(this.K, lisa, this._varud), P = {}; for (const id in A.osk) { const o = R.oskused[id]; if (o.passiivne) P[id] = Object.assign({ a: A.osk[id] }, o.arvud ? o.arvud(A.osk[id], A) : {}); } this.P = P;
    me.tase = this.K.tase; me.eluMax = A.elu; me.vagiMax = A.vagi; if (me.elu > me.eluMax) me.elu = me.eluMax; if (me.vagi > me.vagiMax) me.vagi = me.vagiMax; me.mask = A.m.vesi > 0 ? VEEL : KAIB; me.valgus = { r: A.valgus, v: [1, .74, .45], h: 1.4 };
    for (const o of this.olendid) if (o.kes === 'kaaslane' && o.kaas) this._kaasTugevus(o);
  }
  /* ---------- Olendid ---------- */
  _olend(v) {
    const o = { id: this._id++, kes: v.kes, t: v.t, kunst: v.kunst || v.t, kihid: v.kihid || null, x: v.x, y: v.y, z: v.z || 0, suund: v.suund || 0, r: v.r || .35, m: v.m || 1, elu: v.elu || 1, eluMax: v.elu || 1, eliit: v.eliit || 0, nimi: v.nimi || '', liik: v.liik || '', anim: { n: 'seis', t: this.rnd() * 2, eel: 0, kestus: 0 }, st: {}, varv: null, kuma: null, labip: 1, valgus: null, surnud: 0,
      // sisemised väljad
      stt: {}, rk: Math.min(v.r || .35, .48), mask: v.mask || KAIB, tase: v.tase || this.tase, def: v.def || null, kaal: v.kaal || 1, kaitse: 0, vastu: {}, kahju: 0, kiirus: v.kiirus || 0, tempo: 1, hoog: 1, tegu: null, syst: null, vx: 0, vy: 0, lx: 0, ly: 0, kx: 0, ky: 0, viga: 0, vigaT: 0, ccT: 0, ccN: 0, puutumatu: 0, peidus: 0, eiTaba: 0, lisa: [], cd: {}, siht: null, sihtT: 0, arkvel: 0, ootab: 0, grupp: null, kodu: { x: v.x, y: v.y }, wx: 0, wy: 0, wt: 0, kaug: 99, boss: 0, vap: 0, vapMax: 0, vapT: 0, murtud: 0, mark: null, lahti: null, kaitstud: 0, moodub: 0, saiT: -99, ai: {}, liigub: 0, kestab: 0, kaas: null };
    o.kp = o.ka = o.ax = o.ay = o.rx = o.ry = o.rb = o.tx = o.ty = o.tb = o.ex = o.ey = o.ll = o.kv = o.mt = o.mp = o.kt = o.selg = o.wd = o.wo = o.vilt = o.seis = o.seisD = o.seisA = 0; o.cv = 9; o.kaik = null;      // käik (sim-meel.js, _kaik): keha pööramine, naabrite mõju, kinnijäämine, seismine
    this.olendid.push(o); return o;
  }
  /* Uus koletis (kui koht on vastu seina, siis kohe seinast eemal: muidu nihkuks ta ärgates hüppega). v: { eliit, nimi, lisa: [lisajõu id], grupp, meel, suund (0–7), rada, tase, arkvel, nid, annab, korda } */
  loo(t, x, y, v) {
    const d = R.koletised[t]; if (!d) return null; v = v || {}; const eliit = d.boss ? 0 : R.piira(Math.round(num(v.eliit)), 0, 3), p = this.ruum.lahivaba(num(x), num(y), d.lend ? LENDAB : KAIB, 8) || { x: num(x), y: num(y) }, E = ELIIT[eliit];
    const o = this._olend({ kes: v.kes || 'kuri', t, kunst: d.kunst || t, x: p.x, y: p.y, r: (d.r || .35) * E.m, m: (d.m || 1) * E.m, liik: d.liik, def: d, eliit, nimi: v.nimi || '', mask: d.lend ? LENDAB : KAIB, kaal: (d.kaal || 1) * E.m, suund: v.suund === undefined ? this.rnd() * TAU : num(v.suund) * PI / 4, tase: Math.max(1, Math.round(num(v.tase) || this.tase + E.tase)) });
    o.x = p.x; o.y = p.y; o.kodu = { x: p.x, y: p.y }; o.grupp = v.grupp === undefined ? null : v.grupp; o.meel = v.meel || null; o.rada = Array.isArray(v.rada) && v.rada.length > 1 && v.rada.every(q => q && isFinite(Array.isArray(q) ? q[0] + q[1] : q.x + q.y)) ? v.rada : null; o.nid = v.nid || null; o.annab = v.annab || null; o.boss = d.boss ? 1 : 0; if (d.lend) o.z = d.lend === true ? 1.2 : d.lend;
    const RA = this.RA, k = (num(v.korda) || 1) * R.vari.elu(this, d), kari = eliit || d.boss ? 1 : R.piira(num(v.kari) || 1, 1, 4); o.rk = Math.min(o.r, o.boss ? .95 : .48); if (this.ruum.vabasta(o)) { o.kodu.x = o.x; o.kodu.y = o.y; } o.elu = o.eluMax = Math.max(1, Q.koletiseElu(o.tase) * Q.leiuElu(o.tase, d.boss || o.boss) * (d.elu || 1) * (1 + (E.elu - 1) * Math.min(1, .5 + o.tase * .06) / Math.max(1, Math.pow(d.elu || 1, .7))) * RA.elu * k * Q.KARI.elu(kari)); if (kari > 1) { o.kari = kari; if (v.hulk > 1) o.hh = R.piira(num(v.hulk), 1, 2); } o.kahju = Q.koletiseKahju(o.tase) * (d.kahju || 1) * (1 + (E.kahju - 1) / Math.max(1, d.kahju || 1)) * RA.kahju * Q.KARI.kahju(kari); o.kaitse = Q.KOVER.C(o.tase) * .35 * (d.kaitse === undefined ? .5 : d.kaitse); o.vastu = {}; for (const l of Q.LIIGID) o.vastu[l] = Math.min(85, (d.vastu && d.vastu[l]) || 0) + (l === 'raud' ? 0 : ((d.vastu && d.vastu[l]) || 0) >= 0 ? RA.vastu : 0); o.kiirus = (d.kiirus || 2) * RA.kiirus * (.94 + this.rnd() * .12); o.tempo = RA.kiirus;
    if (o.boss) o.vapMax = d.tasakaal || 34; else if (eliit) o.vapMax = 12 + eliit * 5;
    if (v.varv || d.varv) o.varv = v.varv || d.varv; if (d.kuma) o.kuma = d.kuma; if (d.valgus) o.valgus = Object.assign({}, d.valgus); if (d.labip !== undefined) o.labip = d.labip;
    if (eliit) { const mitu = Math.min((eliit === 1 ? 1 : eliit) + RA.lisa, 1 + Math.floor(o.tase / 4) + RA.lisa), anna = [];      // esimestel tasemetel on lisajõude vähem
      for (const id of Array.isArray(v.lisa) ? v.lisa : []) if (R.eliidid && R.eliidid[id] && !anna.includes(id)) anna.push(id); const valik = Object.keys(R.eliidid || {}).filter(id => !(R.eliidid[id].ei || []).includes(t) && !anna.includes(id)); while (anna.length < mitu && valik.length) anna.push(valik.splice(Math.floor(this.rnd() * valik.length), 1)[0]); for (const id of anna) this.lisaJoud(o, id); if (!o.nimi && eliit > 1 && o.lisa.length) o.nimi = o.lisa[0].ees + ' ' + d.n.toLowerCase(); }
    if (this.hulk > 1) this._hulgaks(o); o.alg = { kiirus: o.kiirus, kahju: o.kahju, kaitse: o.kaitse, tempo: o.tempo, kuma: o.kuma, valgus: o.valgus, vapMax: o.vapMax, labip: o.labip }; if (d.loo) d.loo(this, o); if (d.boss) o.eliit = 3; if (v.arkvel) { o.arkvel = 1; o.ootab = .2 + this.rnd() * .3; } if (this._valmis) this._nimekirjad(); if (this.koos) this.koos.uus(o); return o;
  }
  /* Mitu mängijat on koos: koletistel on rohkem elu ja tasakaalu (R.reeglid.hulgaElu), löövad nad veidi kõvemini (kolKahju). Muutub kohe, kui keegi tuleb või läheb; elu osa jääb samaks. o.hk = praegune kordaja. */
  seaHulk(n) { n = Math.max(1, Math.round(num(n) || 1)); if (n === this.hulk) return; this.hulk = n; for (const o of this.olendid) if (o.kes === 'kuri') this._hulgaks(o); }
  _hulgaks(o) { const k = Math.max(1, Q.hulgaElu(this.hulk) / (o.hh || 1)), v = k / (o.hk || 1); if (Math.abs(v - 1) < 1e-9) return; o.hk = k; o.eluMax *= v; o.elu *= v; o.vapMax *= v; o.vap *= v; if (o.alg) o.alg.vapMax *= v; }
  lisaJoud(o, id) { const l = R.eliidid && R.eliidid[id]; if (!l || o.lisa.includes(l)) return; o.lisa.push(l); if (l.varv && !o.varv) o.varv = l.varv; if (l.kuma) o.kuma = l.kuma; if (l.loo) l.loo(this, o); }
  /* Kaaslane või koletis juurde. v: { kestus, kes: 'kaaslane'|'kuri', korda, eliit, nimi } */
  kutsu(t, x, y, v) {
    v = v || {}; const kes = v.kes || 'kaaslane'; if (kes !== 'kaaslane') { const o = this.loo(t, x, y, Object.assign({ arkvel: true }, v)); if (o && v.kestus) o.kestab = v.kestus; return o; }
    const k = (R.kaaslased && R.kaaslased[t]) || null, d = k || R.koletised && R.koletised[t]; if (!d) return null; const lend = d.lend ? LENDAB : KAIB, p = this.ruum.lahivaba(num(x), num(y), lend, 8) || { x: this.me.x, y: this.me.y };
    const o = this._olend({ kes: 'kaaslane', t, kunst: d.kunst || t, x: p.x, y: p.y, r: d.r || .35, m: d.m || 1, liik: d.liik || 'olend', def: d, mask: lend, kaal: d.kaal || 1, kiirus: Math.max(d.kiirus || 3, k ? 0 : 3.4), nimi: v.nimi || d.n, suund: this.me.suund, tase: this.K.tase });
    o.rk = Math.min(o.r, .4); o.kaas = Object.assign({ ulatus: 1.2, kahju: 55, lyok: 1, elu: .6, liik: null }, R.kaaslased && R.kaaslased.laenatud, d.kaaslane || {}, k ? k.kaaslane || {} : {}); o.kaas.korda = num(v.korda) || 1; o.kaas.lisa = v.lisa || null; o.kestab = v.kestus || 0; o.arkvel = 1; if (d.lend) o.z = d.lend === true ? 1.2 : d.lend; o.varv = v.varv || (k && k.varv) || (k ? null : [.7, .85, 1]); o.kuma = v.kuma || (k && k.kuma) || null; o.labip = (k && k.labip) || (k ? 1 : .75); if (k && k.valgus) o.valgus = Object.assign({}, k.valgus); if (k && k.eiTaba) o.eiTaba = 1;
    this._kaasTugevus(o); o.elu = o.eluMax; if (d.loo && k) d.loo(this, o); if (k && k.tous) { o.ootab = k.tous; if (o.kestab) o.kestab += k.tous; } else this.fx({ k: 'hing', x: o.x, y: o.y, z: .5, r: .8 }); this._nimekirjad(); return o;
  }
  _kaasTugevus(o) { const m = this.A.m, osa = o.elu / o.eluMax; o.eluMax = Math.max(1, this.A.elu * o.kaas.elu * o.kaas.korda * (1 + m.kaaslE / 100)); o.elu = o.eluMax * (isFinite(osa) ? osa : 1); o.kaitse = this.A.kaitse * .7; o.vastu = Object.assign({}, this.A.vastu); }
  /* Kaaslase löögi kahju: protsent sinu relva kahjust sekundis */
  kaasKahju(o, korda) { const A = this.A, l = o.kaas.liik || 'raud', p = o.kaas.kahju / 100 * o.kaas.korda * (korda || 1); let s = 0; for (const x in A.oalus) s += this.veereta(A.oalus[x]); return { [l]: s * A.kord[l] * p }; }
  _nimekirjad() { const k = this.kurjad, s = this.sobrad; k.length = 0; s.length = 0; s.push(this.me); let r = .5; for (const o of this.olendid) { if (o.surnud || o === this.me) continue; if (o.kes === 'kuri') { k.push(o); if (o.r > r) r = o.r; } else if (o.kes === 'kaaslane') s.push(o); } this._suurR = r; this._vork(); this._valmis = 1; }
  _vork() {
    const P = this._pea, J = this._jarg, C = this._gc, N = this._gn, w = this._gw, h = this._gh; for (const c of this._kasutatud) P[c] = -1; this._kasutatud.length = 0; N.length = 0;
    for (const o of this.kurjad) { const i = N.length; if (i >= 1024) break; N.push(o); let cx = o.x >> 1, cy = o.y >> 1; cx = cx < 0 ? 0 : cx >= w ? w - 1 : cx; cy = cy < 0 ? 0 : cy >= h ? h - 1 : cy; const c = cy * w + cx; if (P[c] < 0) this._kasutatud.push(c); C[i] = c; J[i] = P[c]; P[c] = i; }
  }
  /* Elusad olendid ringis (nende keha serv loeb) */
  lahedal(x, y, r, kes) {
    const v = []; if (!isFinite(x) || !isFinite(y)) return v;
    if (kes === 'kuri' || !kes) { const R2 = r + this._suurR, w = this._gw, h = this._gh, x0 = Math.max(0, (x - R2) >> 1), x1 = Math.min(w - 1, (x + R2) >> 1), y0 = Math.max(0, (y - R2) >> 1), y1 = Math.min(h - 1, (y + R2) >> 1); for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) for (let k = this._pea[j * w + i]; k >= 0; k = this._jarg[k]) { const o = this._gn[k]; if (o.surnud || o.kes !== 'kuri') continue; const dx = o.x - x, dy = o.y - y, q = r + o.r; if (dx * dx + dy * dy <= q * q) v.push(o); } if (kes) return v; }
    for (const o of this.sobrad) { if (o.surnud || (kes && o.kes !== kes)) continue; if (H(o.x - x, o.y - y) <= r + o.r) v.push(o); } return v;
  }
  /* Keda koletis saab lüüa: kangelane, tema kaaslased ja koos mängides sõber */
  get sober() { return this.teised[0] || null; }      // esimene kaaslane; kes vajab kõiki, võtab S.teised
  sihid() { const L = this.teised.length ? this.teised.filter(s => !s.surnud && !s.eemal) : this.teised; return L.length ? this.sobrad.concat(L) : this.sobrad; }
  /* Sõbra kangelane, kui ta on elus ja kohal (leht ei ole peidus), muidu null */
  teine() { for (const s of this.teised) if (!s.surnud && !s.eemal) return s; return null; }
  lahim(x, y, r, kes, valja) { let b = null, bd = 1e9; for (const o of this.lahedal(x, y, r, kes || 'kuri')) { if (o.peidus || (valja && valja.includes(o.id))) continue; const d = H(o.x - x, o.y - y) - o.r; if (d < bd) { bd = d; b = o; } } return b; }
  naeb(a, b) { return this.ruum.naeb(a.x, a.y, b.x, b.y); }
  d(a, b) { const x = a.x - b.x, y = a.y - b.y; return Math.sqrt(x * x + y * y); }

  /* ---------- Tegevused: löök, loits, põige. eel = tabamuseni, kestus = kogu aeg ---------- */
  _anim(o, n, eel, kestus) { const a = o.anim; if (a.n !== n || kestus) { a.n = n; a.t = 0; } a.eel = eel || 0; a.kestus = kestus || 0; }
  alusta(o, n, eel, kestus, f, v) { this._anim(o, n, eel, Math.max(eel, kestus)); return (o.tegu = Object.assign({ n, t: 0, eel, kestus: Math.max(eel, kestus), f, tehtud: false, liigub: 0, kindel: 0, oht: null, samm: null, lopp: null }, v)); }
  _katkesta(o, koik) { const t = o.tegu; if (t) { if (t.oht) for (const h of Array.isArray(t.oht) ? t.oht : [t.oht]) this.tyhistaOht(h); if (t.katkes) t.katkes(this, o, t); } o.tegu = null; if (o.syst && o.syst.katkeb !== 0) this._systLopp(o, 1); if (koik) { for (let i = this.hilised.length - 1; i >= 0; i--) if (this.hilised[i].kes === o && this.hilised[i].silt !== 'jaab') this.hilised.splice(i, 1); for (const h of this.ohud.slice()) if (h.kes === o) this.tyhistaOht(h); } }
  _tegu(o, dt) {
    const t = o.tegu; if (!t) return; if (t.hoia && t.t >= t.eel - .02 && t.hoia(this, o, t, dt)) { o.anim.t = t.eel * .92; return; }
    t.t += dt; if (t.omaAnim) o.anim.t += dt; else o.anim.t = t.t; if (t.samm && t.samm(this, o, t, dt) === false) { if (o.tegu === t) o.tegu = null; if (t.lopp) t.lopp(this, o, t); return; }
    if (!t.tehtud && t.t >= t.eel) { t.tehtud = true; if (t.f) t.f(this, o, t); if (o.tegu !== t || o.surnud) return; }
    if (t.t >= t.kestus) { o.tegu = null; if (t.lopp) t.lopp(this, o, t); }
  }
  /* Kiire liikumine: põige, sööst, hüpe. v: { suund, kiirus, t, z (hüppe kõrgus), labi (läbi vastaste), lend (üle madalate takistuste), igal(S, o, s, dt), lopp(S, o, s), sein(S, o) } */
  syst(o, v) { const s = Object.assign({ t: .3, kogu: v.t || .3, z: 0, labi: 0, lend: 0 }, v); s.kogu = s.t; o.syst = s; if (s.lend) { o._mask = o._mask || o.mask; o.mask = LENDAB; } return s; }
  _systLopp(o, katkes) { const s = o.syst; o.syst = null; if (!s) return; if (s.lend) { o.mask = o.def && o.def.lend ? LENDAB : o === this.me ? (this.A.m.vesi > 0 ? VEEL : KAIB) : KAIB; if (!this.ruum.vaba(o.x, o.y, o.mask)) { const p = this.ruum.lahivaba(o.x, o.y, o.mask, 10); if (p) { o.x = p.x; o.y = p.y; } } } if (s.z) o.z = o.def && o.def.lend ? (o.def.lend === true ? 1.2 : o.def.lend) : 0; if (s.lopp && (!katkes || s.alati)) s.lopp(this, o, s); }
  _syst(o, dt) { const s = o.syst, a = Math.min(dt, s.t); s.t -= dt; const puudub = this.ruum.liiguta(o, Math.cos(s.suund) * s.kiirus * a, Math.sin(s.suund) * s.kiirus * a); if (s.z) { const u = 1 - Math.max(0, s.t) / s.kogu; o.z = 4 * s.z * u * (1 - u); } if (s.igal) s.igal(this, o, s, dt); if (o.surnud) return; if (puudub && s.sein && s.sein(this, o, s) !== false) { s.t = 0; } if (s.t <= 0 && o.syst === s) this._systLopp(o); }

  /* ---------- Samm ---------- */
  samm(dt) {
    dt = +dt; if (!(dt > 0) || !isFinite(dt)) return; dt = Math.min(dt, .25); const n = Math.ceil(dt * 30 - 1e-6); for (let i = 0; i < n; i++) this._samm(dt / n);
  }
  _samm(dt) {
    this.aeg += dt; this.samme++; const me = this.me; this._nimekirjad();
    if (this._vaja) this._arvuta();
    if (!me.surnud) { this._mina(dt); if (this._vaja) this._arvuta(); } else { me.surnud += dt; me.anim.t += dt; }
    this._voogT -= dt; if (this._voogT <= 0 && (Math.floor(me.x) !== this.ruum.vx || Math.floor(me.y) !== this.ruum.vy || this._voogUus)) { this._voogT = .18; this._voogUus = 0; let m = this.sobrad.length > 1 ? 12 : 0; for (const o of this.kurjad) if (o.arkvel) m = Math.max(m, 12, Math.abs(o.x - me.x), Math.abs(o.y - me.y)); if (m) this.ruum.vooKoht(me.x, me.y, Math.min(30, Math.ceil(m) + 8)); else { this.ruum.vx = -1; } }      // väli ulatub kaugeima ärkvel olendini ja natuke üle
    this._zet = 0; this._zetK = 0; for (const o of this.kurjad) if (o.tegu) { if (o.tegu.zet > 0) this._zet += o.tegu.zet; else if (o.tegu.zet) this._zetK++; } else { const q = o.ai.tk; if (q && (q.jk > this.aeg || q.jl > this.aeg)) this._zet += o.def.zet || 1; }      // löögijada vahe ja hetk pärast lööki: koht on kinni
    for (let i = 0; i < this.olendid.length; i++) { const o = this.olendid[i]; if (o !== me) this._olendSamm(o, dt); }
    this._lahuta(dt); this._ohud(dt); this._lasud(dt); this._alad(dt); this._puhvrid(dt); this._hilised(dt); this._maas(dt); this._kohad(dt); this._vari(dt); this._jalg(dt); this._piir(dt); this._kell(dt); this._kask(dt); this._tuul(dt); if (this.kaart.lavastus) this.kaart.lavastus(this, dt); if (this.samme % 30 === 0) this._korista();
    for (const e of this._eri) if (e.x.samm) e.x.samm(this, dt, e.p); if (this.koos) this.koos.samm(dt);
    if (me.muundus) { me.muundus.t -= dt; if (me.muundus.t <= 0) { me.muundus = null; me.kunst = this._kunst; this._vaja = 1; } else if (me.kunst !== me.muundus.kunst) { me.kunst = me.muundus.kunst; this._vaja = 1; } }
  }
  _hilised(dt) { const L = this.hilised; let n = 0; const kohe = []; for (let i = 0; i < L.length; i++) { const h = L[i]; h.t -= dt; if (h.kes && h.kes.surnud && h.silt !== 'jaab') continue; if (h.t <= 0) kohe.push(h); else L[n++] = h; } L.length = n; for (const h of kohe) h.f(this); }
  _ohud(dt) { const L = this.ohud; let n = 0; for (const h of L) { h.t -= dt; if (h.t > -.05) L[n++] = h; } L.length = n; }
  _korista() { const L = this.olendid; let surnuid = 0, n = 0; for (const o of L) if (o.surnud && o !== this.me) surnuid++; for (const o of L) { if (o.surnud && o !== this.me && o.kes !== 'sober' && (o.surnud > 30 || (surnuid > 45 && o.surnud > 3) || o.kes === 'kaaslane' && o.surnud > 2 || o.kaob)) { surnuid--; continue; } L[n++] = o; } L.length = n; }

  /* ---------- Kangelane ---------- */
  _mina(dt) {
    const me = this.me, s = this.sisend, A = this.A, st = me.st;
    for (const id in me.taast) if ((me.taast[id] -= dt) <= 0) delete me.taast[id]; for (const id in me.cd) if ((me.cd[id] -= dt) <= 0) delete me.cd[id];
    if (me.poiked < A.poikeid) { me.poikeA += dt; if (me.poikeA >= A.poikeT) { me.poikeA = 0; me.poiked++; } } else me.poikeA = 0;
    for (const f of ['puutumatu', 'poikeT', 'poigeSoov', 'ripost', 'kindel', 'varjus', 'viga']) if (me[f] > 0) me[f] = Math.max(0, me[f] - dt);
    if (me.varjus > 0) me.labip = .35; else if (me.labip < 1) me.labip = Math.min(1, me.labip + dt * 4);
    for (const l of ['elu', 'vagi']) { if (me.joogiT[l] > 0) me.joogiT[l] -= dt; const j = me.joob; if (j[l] > 0) { const a = Math.min(dt, j[l]); j[l] -= a; if (l === 'elu') this.ravi(j.eluN * a, 1); else this.vagi(j.vagiN * a); } }
    this.ravi(A.eluT * dt, 1); me.vagi = Math.min(me.vagiMax, me.vagi + A.vagiT * dt); this._staatused(me, dt); if (me.surnud) return;
    // sisendi kontroll: katkine arv ei tohi midagi rikkuda
    let vx = num(s.vx), vy = num(s.vy), l = H(vx, vy); if (l > 1) { vx /= l; vy /= l; l = 1; } if (l < .12) { vx = vy = 0; l = 0; } if (s.siht && !(isFinite(s.siht.x) && isFinite(s.siht.y))) s.siht = null;
    this._sx = vx; this._sy = vy;
    if (s.jook) { const j = s.jook; s.jook = null; this.joo(j); }
    if (s.poige) { s.poige = false; me.poigeSoov = .2; }
    const kinni = st.uim > 0 || st.jaat > 0;
    if (me.poigeSoov > 0 && !kinni) this._poige(vx, vy, l);
    if (me.syst) { me.anim.t += dt; this._syst(me, dt); me.kx = me.ky = 0; return; }
    if (kinni) { if (me.tegu) this._katkesta(me); this._hoogu(me, dt); this._anim(me, 'viga'); return; }
    const syles = me.kannab, osk = syles ? -1 : Math.round(num(s.osk)); this._all = osk >= 0 && osk < 8 && s.osk !== null && s.osk !== undefined ? Q.nupul(this.K, osk) : null;
    if (this._all) { if (this._voibAlustada()) { if (!this._oskAlusta(osk)) { if (s.lyo && !me.tegu) this._lyoAlusta(); } } else me.puhverOsk = { i: osk, t: this.aeg + .3 }; }
    else if (me.puhverOsk && this.aeg < me.puhverOsk.t) { if (this._voibAlustada()) { const i = me.puhverOsk.i; me.puhverOsk = null; this._oskAlusta(i); } }
    else if (s.lyo && !syles && !me.tegu && !(me.viga > 0)) this._lyoAlusta();      // kuju süles: käed on kinni (sim-piir.js)
    if (me.tegu) this._tegu(me, dt); if (me.surnud || me.syst) return;
    // liikumine
    let k = A.liik * (syles ? R.piir.KANNAB : 1) * this._aegl(me) * (me.tegu ? me.tegu.liigub : 1) * (me.kest && me.kest.aeglane ? me.kest.aeglane : 1) * (me.viga > 0 ? .3 : 1); if (st.kinni > 0) k = 0;
    if (l > 0) { if (me.tee || me.teeSiht) this.peatu(); } else if (me.tee) { const p = me.tee[0], dx = p.x - me.x, dy = p.y - me.y, d = H(dx, dy); if (d < (me.tee.length > 1 ? .3 : .12) || (me.teeSiht && me.tee.length === 1 && d < .5)) { me.tee.shift(); if (!me.tee.length) { me.tee = null; this._kohal(); } } else { vx = dx / d; vy = dy / d; l = Math.min(1, d / Math.max(1e-6, k * dt)); if (this.aeg > me.teeT + .5) { if (H(me.x - me.teeX, me.y - me.teeY) < .12 && k > .5) { me.teeKinni = (me.teeKinni || 0) + 1; if (me.teeKinni > 2) this.peatu(); else this._teeUuesti(); } else me.teeKinni = 0; me.teeT = this.aeg; me.teeX = me.x; me.teeY = me.y; } } }
    const x0 = me.x, y0 = me.y; if (l > 0 && k > 0) { this.ruum.liiguta(me, vx * k * l * dt, vy * k * l * dt); if (!me.tegu || me.tegu.poora) me.suund = this._poora(me.suund, Math.atan2(vy, vx), dt * 16); }
    me.kx = (me.x - x0) / dt; me.ky = (me.y - y0) / dt; this._hoogu(me, dt); const kaidud = H(me.x - x0, me.y - y0); me.liigub = kaidud > .01 ? this.aeg : me.liigub;
    if (!me.tegu && !(me.viga > 0)) { if (l > 0 && k > .2) { this._anim(me, 'jooks'); me.anim.t += dt * R.piira(k / 5, .5, 1.5); } else { this._anim(me, 'seis'); me.anim.t += dt; } } else if (me.viga > 0) me.anim.t += dt;
    me.sammud = (me.sammud || 0) + kaidud; if (me.sammud > 1.15 && !me.tegu) { me.sammud = 0; const a = this.kaart, i = Math.floor(me.y) * a.w + Math.floor(me.x); this.teata({ k: 'samm', x: me.x, y: me.y, pind: a.pinnad && a.pind ? a.pinnad[a.pind[i]] : null }); }
    if (this.P.tuulejalg) { const q = this.P.tuulejalg; if (kaidud > .02) { me.tj = Math.min(1, (me.tj || 0) + dt / 1.2); } else me.tj = Math.max(0, (me.tj || 0) - dt / 1.6); const n = Math.round(me.tj * 5); if (n !== this.puhvriN('tuulejalg')) this.puhver('tuulejalg', n ? 3 : 0, [['kiirus', q.k / 5], ['vaist', q.v / 5]], { max: 5, sea: n }); else if (n) this.puhver('tuulejalg', 3, null, { max: 5, sea: n }); }
  }
  _poora(a, b, max) { const d = vahe(a, b); return a + R.piira(d, -max, max); }
  _hoogu(o, dt) { if (o.vx || o.vy) { const v = H(o.vx, o.vy); if (v < .15) { o.vx = o.vy = 0; return; } this.ruum.liiguta(o, o.vx * dt, o.vy * dt); const k = Math.exp(-8 * dt); o.vx *= k; o.vy *= k; } }
  _voibAlustada() { const me = this.me, t = me.tegu; if (me.viga > 0) return false; if (!t) return true; return !!(t.lyok && t.tehtud); }
  /* Põige: 0,25 s puutumatust, läbi vastaste; vabastab kinnihoidmisest */
  _poige(vx, vy, l) {
    const me = this.me; if (me.poiked < 1 || me.syst && !me.syst.katkeb || me.surnud) return; const s = this.sisend; let a; if (l > 0) a = Math.atan2(vy, vx); else if (s.siht) a = Math.atan2(s.siht.y - me.y, s.siht.x - me.x); else { const o = this.lahim(me.x, me.y, 5, 'kuri'); a = o ? Math.atan2(me.y - o.y, me.x - o.x) : me.suund; }
    me.poiked--; me.poigeSoov = 0; this._katkesta(me); me.viga = 0; const oli = me.st.kinni > 0; if (oli) this.vabane(me, 'kinni'); me.puutumatu = Math.max(me.puutumatu, .25); me.poikeT = .3; me.tapne = 0; me.suund = a; const x = me.x, y = me.y;
    const syles = me.kannab; if (syles) this.paneKuju(me, a, R.piir.VISE); this.syst(me, { suund: a, kiirus: syles ? 3.5 : oli ? 8 : 12.5, t: .3, labi: 1 }); this._anim(me, 'poige', 0, .3); this.fx({ k: 'tolm', x, y, z: .1, r: .5 }); this.teata({ k: 'poige', x, y, suund: a }); this.ripost(); if (me.tee) this.peatu();
    if (this.P.rebasekaval && !(me.cd.rebane > 0) && R.oskused.hundirauad) { me.cd.rebane = this.P.rebasekaval.taast; this.paneRaud(x, y, { k: this.P.rebasekaval.k, aeg: 1.6, elu: 12, osk: 'rebasekaval' }); }
    for (const e of this._eri) if (e.x.poige) e.x.poige(this, e.p);
  }
  joo(liik) {
    const me = this.me, K = this.K; if ((liik !== 'elu' && liik !== 'vagi') || me.surnud) return false; K.joogid = K.joogid || { elu: 0, vagi: 0 }; if (!(K.joogid[liik] >= 1) || me.joogiT[liik] > 0) return false; if (liik === 'elu' ? me.elu >= me.eluMax - .5 : me.vagi >= me.vagiMax - .5) return false;
    K.joogid[liik]--; me.joogiT[liik] = Q.JOOK.taast; const k = this.A.jook / 100, J = Q.JOOK; if (liik === 'elu') { me.joob.elu = J.eluA; me.joob.eluN = me.eluMax * J.elu * k / J.eluA; } else { me.joob.vagi = J.vagiA; me.joob.vagiN = me.vagiMax * J.vagi * k / J.vagiA; }
    this.teata({ k: 'jook', liik, x: me.x, y: me.y }); this.fx({ k: 'sammas', x: me.x, y: me.y, h: 2, t: .6, varv: liik === 'elu' ? '#ff6a5a' : '#6aa8ff' }); for (const e of this._eri) if (e.x.jook) e.x.jook(this, liik, e.p); return true;
  }
  /* Kuhu sihitakse: hiire koht või lähim vaenlane vaate suunas. Tagastab { o, suund, x, y, d } */
  sihi(ulatus, laius) {
    const me = this.me, s = this.sisend; let o = null, best = 1e9;
    if (s.siht) { const tx = s.siht.x, ty = s.siht.y; for (const k of this.lahedal(tx, ty, 1.1, 'kuri')) { if (k.peidus) continue; const d = H(k.x - tx, k.y - ty) - k.r; if (d < best && this.naeb(me, k)) { best = d; o = k; } } if (!o) for (const b of this.purus()) { const d = H(b.x - tx, b.y - ty) - (b.r || .5); if (!b.peidus && !b.kuju && d < .6 && d < best) { best = d; o = b; } } const x = o ? o.x : tx, y = o ? o.y : ty; return { o, suund: H(x - me.x, y - me.y) > .05 ? Math.atan2(y - me.y, x - me.x) : me.suund, x: tx, y: ty, d: H(x - me.x, y - me.y) }; }
    const a0 = H(this._sx || 0, this._sy || 0) > .2 ? Math.atan2(this._sy, this._sx) : me.suund;
    for (const k of this.lahedal(me.x, me.y, ulatus, 'kuri')) { if (k.peidus || k.eiSihi) continue; const d = H(k.x - me.x, k.y - me.y) - k.r, q = d + Math.abs(vahe(a0, Math.atan2(k.y - me.y, k.x - me.x))) * (laius || 1.5) + (k.arkvel ? 0 : 3) - (k === this._viimane ? 1.2 : 0) - (k.mark ? 1 : 0) - (k.oluline ? 1.5 : 0); if (q < best && this.naeb(me, k)) { best = q; o = k; } }
    if (!o) for (const b of this.purus()) { if (b.eiSihi || b.peidus) continue; const d = H(b.x - me.x, b.y - me.y); if (d < Math.min(ulatus, b.oluline ? 12 : 2.6) && d + (b.oluline ? 0 : 4) < best) { best = d + (b.oluline ? 0 : 4); o = b; } } else for (const b of this.purus()) if (b.oluline && !b.eiSihi && !b.peidus) { const d = H(b.x - me.x, b.y - me.y), q = d + Math.abs(vahe(a0, Math.atan2(b.y - me.y, b.x - me.x))) * 1.5 + 1; if (d < ulatus && q < best) { best = q; o = b; } }
    this._viimane = o; if (o) return { o, suund: Math.atan2(o.y - me.y, o.x - me.x), x: o.x, y: o.y, d: H(o.x - me.x, o.y - me.y) }; const l = Math.min(ulatus, 5); return { o: null, suund: a0, x: me.x + Math.cos(a0) * l, y: me.y + Math.sin(a0) * l, d: l };
  }
  /* Laseb liikuvast sihtmärgist natuke ette */
  _ette(o, kiirus) { const me = this.me, d = H(o.x - me.x, o.y - me.y), t = Math.min(.6, d / kiirus) * .75; return Math.atan2(o.y + num(o.ky) * t - me.y, o.x + num(o.kx) * t - me.x); }
  _lyoAlusta() {
    const me = this.me, A = this.A, W = R.RELVAD[A.relv], kaug = !!W.las, h = this.sihi(kaug ? Math.max(A.ulatus, 13) : A.ulatus + 3.5), or = h.o ? h.o.r || .4 : 0;
    if (!kaug && h.o && h.d > A.ulatus + or - .15 && h.d < 7 && !(this._sx || this._sy)) { if (!(me.st.kinni > 0)) { if (!me.tee || this.aeg > (me.lahT || 0)) { me.lahT = this.aeg + .25; const e = Math.max(0, h.d - A.ulatus * .8 - or); this.mine(me.x + Math.cos(h.suund) * e, me.y + Math.sin(h.suund) * e); } return; } } else if (me.tee && !me.teeSiht) this.peatu();
    const kestus = 1 / (A.kiirus * this._aegl(me)), eel = kestus * W.eel; if (this.aeg - me.lyokT > kestus + .9) me.lyokiNr = 0; me.lyokiNr++; me.lyokT = this.aeg;
    const c = { korda: 1, nurk: W.nurk * KRAAD, r: A.ulatus, lask: 0, krit: 0, labi: W.labi || 0, nr: me.lyokiNr, relv: A.relv }; for (const e of this._eri) if (e.x.lyok) e.x.lyok(this, e.p, c);
    me.suund = h.suund; if (!kaug && h.o && h.d > (W.riba ? A.ulatus - .5 : 1.1) + or && !(me.st.kinni > 0)) { me.vx += Math.cos(h.suund) * 3.4; me.vy += Math.sin(h.suund) * 3.4; }
    this.alusta(me, W.anim, eel, kestus, (S, o, t) => S._lyoTabab(t, c, W), { liigub: W.liigub, lyok: 1, siht: h.o }); this.teata({ k: 'lyok', relv: A.relv, x: me.x, y: me.y, suund: h.suund });
  }
  _lyoTabab(t, c, W) {
    const me = this.me, A = this.A, o = t.siht; if (this.sisend.siht) me.suund = this.sihi(A.ulatus).suund; else if (o && !o.surnud && (o.elu > 0)) { const a = W.las ? this._ette(o, W.lk) : Math.atan2(o.y - me.y, o.x - me.x); if (Math.abs(vahe(me.suund, a)) < 1.3) me.suund = a; }
    const krit = c.krit || me.varjuLask ? true : undefined; if (me.varjuLask) { c.korda *= 1 + me.varjuLask / 100; this._varjust(); } const vagi = A.lyokVagi * 1.3 / W.kiirus * (A.relv === 'sirp' ? 1.3 : 1); this._lyoLopp = 1; const rip = me.ripost > 0 && A.relv === 'mook'; if (rip) { c.korda *= 1.6; me.ripost = 0; }
    if (W.las) {
      const n = 1 + Math.max(0, Math.round(num(c.lask) + A.m.lask)), rida = { antud: 0 }; if (A.relv === 'pyss') { this.lara(me.x, me.y, 14); this.fx({ k: 'suits', x: me.x + Math.cos(me.suund) * .9, y: me.y + Math.sin(me.suund) * .9, z: 1.2, r: .5 }); this.fx({ k: 'raputus', v: .25 }); me.vx -= Math.cos(me.suund) * 4; me.vy -= Math.sin(me.suund) * 4; }
      for (let i = 0; i < n; i++) { const nihe = n > 1 ? (i - (n - 1) / 2) * .13 : 0, osa = i === 0 || n === 1 ? 1 : .6; this.lase({ k: W.las, x: me.x + Math.cos(me.suund) * .45, y: me.y + Math.sin(me.suund) * .45, suund: me.suund + nihe, kiirus: W.lk, ulatus: A.ulatus + 1.5, labi: Math.round(num(c.labi)) + A.m.labi, otsib: A.relv === 'sau' ? 3.4 : 0, siht: A.relv === 'sau' && i === 0 && o && !o.surnud && o.def ? o : null, r: A.relv === 'sau' ? .22 : .15, kahju: () => this.relvakahju(c.korda * osa), tabas: (S, q, las) => { const e = S.kahjusta(S.me, q, S.relvakahju(c.korda * osa), { osk: null, lyok: 1, kaugus: las.lend, lask: las.id, krit, vap: W.vap, kaugelt: 1 }); if (e > 0) { if (A.relv === 'sau') S._juhata(q); if (!rida.antud) { rida.antud = 1; S.vagi(vagi); } if (q.elu > 0 && W.touge) S.touka(q, las.vx, las.vy, W.touge); if (W.vap >= 1.4 && q.elu > 0) S.teata({ k: 'peatus', t: .04 }); } } }); }
      return;
    }
    let h = c.nurk >= 6.2 ? { kuju: 'ring', x: me.x, y: me.y, r: c.r, suund: me.suund } : { kuju: 'koonus', x: me.x, y: me.y, suund: me.suund, r: c.r, nurk: c.nurk }; if (W.riba && h.kuju === 'koonus') h = { kuju: 'riba', x: me.x, y: me.y, suund: me.suund, l: c.r, w: W.riba * Math.max(1, c.nurk / (W.nurk * KRAAD)) }; const hoop = A.relv === 'koot' && c.nr % 3 === 0;
    if (hoop) { h = { kuju: 'ring', x: me.x + Math.cos(me.suund) * 1.2, y: me.y + Math.sin(me.suund) * 1.2, r: Math.max(1.7, c.r * .72), suund: me.suund }; this.fx({ k: 'laine', x: h.x, y: h.y, r: h.r, t: .3 }); this.fx({ k: 'tolm', x: h.x, y: h.y, z: .1, r: h.r * .7 }); this.fx({ k: 'raputus', v: .2 }); } else if (h.kuju === 'riba') this.fx({ k: 'torge', x: me.x, y: me.y, suund: me.suund, r: c.r, w: h.w }); else this.fx({ k: 'kaar', x: me.x, y: me.y, suund: me.suund, r: c.r, nurk: Math.min(TAU, c.nurk) });
    let esimene = null; if (A.relv === 'oda') { let d1 = 1e9; for (const q of this.sihidKujus(me, h)) { const d = H(q.x - me.x, q.y - me.y) - (q.r || 0); if (q.def && q.elu > 0 && d < d1) { d1 = d; esimene = q; } } }
    const tab = this.lyoKuju(me, h, q => { let k = c.korda * (hoop ? 1.25 : 1); if (q.def) { if (A.relv === 'vikat' && H(q.x - me.x, q.y - me.y) - q.r > 1.7 - q.r * .5) k *= 1.35; if (q === esimene) k *= 1.25; if (A.relv === 'nuga' && Math.abs(vahe(q.suund, Math.atan2(q.y - me.y, q.x - me.x))) < 1.1) k *= 1.6; } return this.relvakahju(k); }, { osk: null, lyok: 1, vap: W.vap * (hoop ? 1.6 : 1), touge: W.touge, krit, staatus: hoop && this.rnd() < .35 ? [['uim', .7]] : A.relv === 'sirp' && this.rnd() < .3 ? [['veri', 4, this.dotKahju('veri', .22)]] : null });
    if (A.relv === 'sirp' && tab.length) this._juhata(tab.find(q => q.def && q.elu > 0));
    if (A.relv === 'kirves') for (const q of tab) if (q.def && q.elu > 0) q.lahti = { v: Math.min(.4, (q.lahti ? q.lahti.v : 0) + .08), t: 4 };
    if (tab.length) { this.vagi(vagi + Math.min(3, tab.length - 1)); if (hoop || rip) this.teata({ k: 'peatus', t: .05 }); }
  }
  _varjust() { this.me.varjuLask = 0; this.me.varjus = 0; this.puhver('varjumine', 0); }
  /* ---------- Oskused ---------- */
  _maksab(h) { const me = this.me; if (me.vagi >= h - 1e-6) return true; const p = this.P.hingehind; return !!(p && me.elu > (h - me.vagi) * p.hind * me.eluMax / 100 + 1); }
  _maksa(h) { const me = this.me; if (!(h > 0)) return true; if (!this._maksab(h)) return false; if (me.vagi < h) { const p = this.P.hingehind; me.elu -= (h - me.vagi) * p.hind * me.eluMax / 100; me.vagi = 0; this.fx({ k: 'hing', x: me.x, y: me.y, z: 1, r: .5 }); } else me.vagi -= h; return true; }
  _oskAlusta(i) {
    const me = this.me, A = this.A, id = Q.nupul(this.K, i), o = id && R.oskused[id]; if (!o || o.passiivne || !(A.osk[id] >= 1)) return false; if (me.taast[id] > 0) return false;
    const q = Q.oskP(A, id); if (!this._maksab(o.kanal ? q.hind * .3 : q.hind)) { if (i !== 7 && !(me.cd.teade > 0)) {      /* suur nupp lööb siis tavalise löögi: teadet ei ole vaja */ me.cd.teade = 1.2; this.teata({ k: 'vagiOtsas', osk: id }); } return false; }
    const h = this.sihi(o.ulatus || 11), c = { x: h.x, y: h.y, siht: h.o && h.o.def ? h.o : null, obj: h.o && !h.o.def ? h.o : null, suund: h.suund, d: h.d, id, i, korda: 1, vagi: q.hind }; if (o.saab && o.saab(this, q, c) === false) return false;
    if (me.tegu) this._katkesta(me); me.puhverOsk = null; const k = A.loits * this._aegl(me), eel = (o.eel === undefined ? .22 : o.eel) / k, kestus = (o.kestus === undefined ? .5 : o.kestus) / k; me.suund = h.suund; if (me.tee && !me.teeSiht) this.peatu();
    const v = { liigub: o.liigub === undefined ? .35 : o.liigub, osk: id, kindel: o.kindel || 0, q, c };
    if (o.kanal) { v.poora = o.poora || 0; v.omaAnim = 1; v.samm = (S, m, t, dt) => { if (S._all !== id && t.t > (o.vahim || .3)) return false; if (!S._maksa(q.hind * dt)) { S.teata({ k: 'vagiOtsas', osk: id }); return false; } return o.igal(S, q, c, dt, t); }; v.lopp = (S, m, t) => { if (o.lopp) o.lopp(S, q, c, t); if (q.taast) m.taast[id] = q.taast; }; }
    if (o.lae) { v.laeng = 0; v.hoia = (S, m, t, dt) => { if (S._all !== id || t.laeng >= 1) return false; t.laeng = Math.min(1, t.laeng + dt * k / o.lae); const g = S.sihi(o.ulatus || 11); m.suund = g.o && !S.sisend.siht ? S._ette(g.o, 30) : g.suund; return t.laeng < 1; }; }
    this.alusta(me, o.anim || 'loits', eel, o.kanal ? 1e9 : kestus, (S, m, t) => S._oskTabab(o, q, c, t), v); return true;
  }
  _oskTabab(o, q, c, t) {
    const me = this.me, id = c.id; // siht võis vahepeal liikuda
    if (this.sisend.siht || (c.siht && c.siht.surnud) || o.lae) { const h = this.sihi(o.ulatus || 11); c.x = h.x; c.y = h.y; c.suund = h.suund; c.siht = h.o && h.o.def ? h.o : null; } else if (c.siht) { c.x = c.siht.x; c.y = c.siht.y; c.suund = Math.atan2(c.y - me.y, c.x - me.x); }
    if (c.siht && o.lk && !this.sisend.siht) c.suund = this._ette(c.siht, o.lk); me.suund = c.suund; const d = H(c.x - me.x, c.y - me.y), u = o.ulatus || 11; if (d > u) { c.x = me.x + (c.x - me.x) / d * u; c.y = me.y + (c.y - me.y) / d * u; } c.laeng = t.laeng || 0; c.tegu = t;
    if (!o.kanal) { if (!this._maksa(q.hind)) return; if (q.taast) me.taast[id] = q.taast; }
    for (const e of this._eri) if (e.x.loits) e.x.loits(this, id, e.p, c); q.kk *= num(c.korda) || 1; this.teata({ k: 'loits', osk: id, x: me.x, y: me.y, suund: c.suund, tx: c.x, ty: c.y });
    if (this.vihud >= 10 && this.P.kuhilas) { this.vihud = 0; this.puhver('vihk', 0); const v = this.P.kuhilas, x = c.siht ? c.siht.x : me.x + Math.cos(c.suund) * 1.6, y = c.siht ? c.siht.y : me.y + Math.sin(c.suund) * 1.6; this.hiljem(.12, () => { const r = 3.2 * q.ala; this.plahvatus(x, y, r, () => this.oskKahju({ liik: 'raud', kk: 1 }, v.k), { k: 'raud', osk: 'kuhilas', varv: '#ffd27a', touge: 7, info: { vap: 4 } }); this.fx({ k: 'tolm', x, y, z: .3, r }); this.teata({ k: 'peatus', t: .07 }); }); }
    if (this.P.pinge) this.puhver('pinge', 5, [['krit', this.P.pinge.k]], { max: 8 });
    if (me.varjuLask && o.ryndab !== 0) { q.krit = true; q.kk *= 1 + me.varjuLask / 100; this._varjust(); } if (o.tee) o.tee(this, q, c); if (!o.kanal && q.korda) for (let k = 1; k <= q.korda; k++) this.hiljem(k * .24, () => { if (me.surnud) return; const c2 = Object.assign({}, c, { kordus: k }), h = this.sihi(o.ulatus || 11); if (h.o && h.o.def) { c2.siht = h.o; c2.x = h.x; c2.y = h.y; c2.suund = h.suund; } o.tee(this, Object.assign({}, q, { kk: q.kk * .6 }), c2); });
  }
  /* Kuhilas: iga tapetu on vihk */
  vihk(n) { if (!this.P.kuhilas) return; this.ravi(this.me.eluMax * this.P.kuhilas.h / 100 * n, 1); if (this.vihud >= 10) return; this.vihud = Math.min(10, this.vihud + n); this.puhver('vihk', 60, [], { max: 10, sea: this.vihud }); if (this.vihud >= 10) this.fx({ k: 'kilp', id: this.me.id, t: .8, varv: '#ffd27a' }); }
  nupud() { const A = this.A, me = this.me; return [0, 1, 2, 3, 4, 5, 6, 7].map(i => { const id = Q.nupul(this.K, i), o = id && R.oskused[id]; if (!o || !(A.osk[id] >= 1)) return null; const q = Q.oskP(A, id), t = me.taast[id] || 0, vagi = this._maksab(o.kanal ? q.hind * .3 : q.hind); return { id, aste: A.osk[id], loend: o.loend ? o.loend(this, q) : null, liik: q.k ? q.liik : null, hind: q.hind, taast: t, taastMax: q.taast, valmis: !t && vagi, miks: t ? 'taastub' : vagi ? null : 'vagi' }; }); }
  joogid() { const j = this.K.joogid || {}, t = this.me.joogiT; return { elu: { n: j.elu || 0, max: Q.JOOKE, taast: Math.max(0, t.elu), taastMax: Q.JOOK.taast }, vagi: { n: j.vagi || 0, max: Q.JOOKE, taast: Math.max(0, t.vagi), taastMax: Q.JOOK.taast } }; }
  poige() { return { n: this.me.poiked, max: this.A.poikeid, osa: this.me.poiked >= this.A.poikeid ? 1 : this.me.poikeA / this.A.poikeT, aeg: this.A.poikeT }; }

  /* ---------- Kõndimine, asjad, leiud ---------- */
  mine(x, y) { const me = this.me; if (!isFinite(x) || !isFinite(y) || me.surnud) return false; const l = this._lavel(x, y); if (l) { x = l.x; y = l.y; } const t = this.ruum.tee(me.x, me.y, R.piira(x, .1, this.ruum.w - .1), R.piira(y, .1, this.ruum.h - .1), me.mask, me.rk); me.teeSiht = null; if (!t || !t.length) { me.tee = null; return false; } me.tee = t; me.teeT = this.aeg; me.teeX = me.x; me.teeY = me.y; me.teeKinni = 0; return true; }
  /* Kangelane ei liigu, kuigi tee on: otsib uue. Kui ees seisab inimene (külarahvas seisab vahel tee käänaku peal), läheb temast mööda sealt poolt, kust pääseb. */
  _teeUuesti() {
    const me = this.me, l = me.tee && me.tee[me.tee.length - 1], s = me.teeSiht; if (!l) return; this.mine(l.x, l.y); me.teeSiht = s; me.teeKinni = 1;
    const T = me.tee; if (!T) return; let n = null; const dx = T[0].x - me.x, dy = T[0].y - me.y, d = H(dx, dy) || 1;
    for (const o of this.olendid) { if (o.kes !== 'npc' || o.peidus || (s && s.q === o)) continue; const x = o.x - me.x, y = o.y - me.y, k = H(x, y); if (k < o.r + me.r + .5 && x * dx + y * dy > k * d * .3 && (!n || k < this.d(n, me))) n = o; } if (!n) return;      // ainult see, kes on päriselt ees
    while (T.length > 1 && H(T[0].x - n.x, T[0].y - n.y) < n.r + me.r + .15) T.shift(); const a = Math.atan2(n.y - me.y, n.x - me.x), V = [];
    for (const u of [PI / 2, -PI / 2]) for (const k of [.3, .6]) { const r = n.r + me.r + k, x = n.x + Math.cos(a + u) * r, y = n.y + Math.sin(a + u) * r; if (this.ruum.vaba(x, y, me.mask) && this.ruum.otse(me.x, me.y, x, y, me.rk * .85, me.mask)) V.push([H(x - me.x, y - me.y) + H(T[0].x - x, T[0].y - y), x, y]); }
    V.sort((p, q) => p[0] - q[0]); if (V.length) T.unshift({ x: V[0][1], y: V[0][2] });
  }
  peatu() { this.me.tee = null; this.me.teeSiht = null; }
  _kaugus(q) { const me = this.me, A = R.ASJAD && R.ASJAD[String(q.p || '').replace(/\d+$/, '')] || {}; const a = A.a ? [A.a[0] / 2, A.a[1] / 2] : [q.r || A.r || 0, q.r || A.r || 0]; return H(Math.max(0, Math.abs(q.x - me.x) - a[0]), Math.max(0, Math.abs(q.y - me.y) - a[1])); }
  kasuta(id) {
    const me = this.me, q = this.obj.find(b => b.id === id) || this.olendid.find(o => o.kes === 'npc' && (o.id === id || o.npc === id)); if (!q || q.peidus || q.vait || me.surnud) return false;
    if (this._kaugus(q) < 1.5 + (q.npc ? .3 : 0) && (!q.npc || this.naeb(me, q))) { this.peatu(); return this._kasuta(q); } const a = Math.atan2(me.y - q.y, me.x - q.x), r = (q.r || .6) + .7; let x = q.x + Math.cos(a) * r, y = q.y + Math.sin(a) * r;
    if (q.npc && !this.naeb(me, q)) { let pikk = 1e9; for (let k = 0; k < 8; k++) { const u = q.x + Math.cos(a + k * PI / 4) * r, v = q.y + Math.sin(a + k * PI / 4) * r, t = this.ruum.vaba(u, v, me.mask) && this.ruum.naeb(q.x, q.y, u, v) && this.ruum.tee(me.x, me.y, u, v, me.mask, me.rk); if (!t || !t.length) continue; let l = 0, X = me.x, Y = me.y; for (const z of t) { l += H(z.x - X, z.y - Y); X = z.x; Y = z.y; } if (l < pikk) { pikk = l; x = u; y = v; } } }      // läbi maja seina ei räägita: kangelane läheb uksest sisse ja jääb tema ette sinna, kuhu on kõige lühem tee
    if (!this.mine(x, y)) return false; me.teeSiht = { k: 'kasuta', q }; return true;
  }
  korja(id) { const me = this.me, q = this.maas.find(m => m.id === id); if (!q || me.surnud) return false; if (H(q.x - me.x, q.y - me.y) < 1.4) { this.peatu(); return this._korja(q); } if (!this.mine(q.x, q.y)) return false; me.teeSiht = { k: 'korja', q }; return true; }
  _kohal() { const me = this.me, s = me.teeSiht; me.teeSiht = null; if (!s) return; if (s.k === 'valju') { if (s.q.t >= 0 && this._valjas(s.q)) this._valju(s.q); } else if (s.k === 'kasuta') { if (!s.q.peidus && this._kaugus(s.q) < 2.4 && (!s.q.npc || this.naeb(me, s.q))) this._kasuta(s.q); } else if (this.maas.includes(s.q) && H(s.q.x - me.x, s.q.y - me.y) < 1.8) this._korja(s.q); }
  _kasuta(q) {
    const me = this.me; me.suund = Math.atan2(q.y - me.y, q.x - me.x); if (q.npc) { if (!q.paigal) q.suund = me.suund + PI; this.teata({ k: 'objekt', id: q.id, tegu: 'raagi', npc: q.npc, silt: q.nimi, olek: null }); return true; }
    if (q.tegu === 'saba' && this.kaart.tuul) return this._keerab(q); if (q.kuju && this.kujud) return this._kujuKasuta(q); if (q.elu > 0 && q.tegu !== 'ava') { me.lyoObj = q; this.sisend.siht = null; this._viimane = q; if (!me.tegu) { const W = R.RELVAD[this.A.relv]; this.alusta(me, W.anim, .3, .6, S => { S.lyoObj(q, S.relvakahju(1.5), {}); }, { liigub: 0 }); } return true; }
    if (q.lukk && q.olek === 'kinni' && !(this.K.edu && this.K.edu.lipud && (this.K.edu.lipud['voti_' + q.lukk] || this.K.edu.lipud[q.lukk]))) { this.teata({ k: 'objekt', id: q.id, tegu: 'lukus', olek: q.olek, p: q.p, lukk: q.lukk, silt: q.silt }); return false; }
    if (q.tegu === 'ava') { if (q.olek === 'lahti' || q.olek === 'katki') return false; if (q.elu > 0) { q.elu = 0; this._purus = this.obj.filter(z => z.elu > 0); } const p = String(q.p || '').replace(/\d+$/, '').replace(/_[xy]$/, ''); q.olek = PURUNEB[p] || (q.andmed && q.andmed.kaob) ? 'katki' : 'lahti'; this.avaRuudud(q); if (q.andmed && q.andmed.plahvatab) this.hiljem(.6, () => { this.plahvatus(q.x, q.y, 2.6, () => ({ tuli: Q.koletiseElu(this.tase) * 1.2 }), { k: 'tuli', kes: me, osk: 'eri', touge: 8 }); if (H(me.x - q.x, me.y - q.y) < 2.6 && !(me.puutumatu > 0)) this.kahjusta(null, me, { tuli: me.eluMax * .2 }, { alati: 1 }); }); this.teata({ k: 'objekt', id: q.id, tegu: 'ava', olek: q.olek, p: q.p, silt: q.silt, andmed: q.andmed, kiri: q.kiri }); this._saakKastist(q, p === 'kirst' || p === 'kirst_suur' ? p : PURUNEB[p] || p === 'puusark' ? 'asi' : null); return true; }
    this.teata({ k: 'objekt', id: q.id, tegu: q.tegu || 'kasuta', olek: q.olek || null, p: q.p, silt: q.silt, andmed: q.andmed, kiri: q.kiri, npc: q.npc }); if (q.annab) this._annab(q.annab, q); return true;
  }
  /* Ukse või kasti ruudud vabaks */
  avaRuudud(q) { if (!Array.isArray(q.ruudud)) return; for (const i of q.ruudud) { if (i >= 0 && i < this.ruum.t.length) this.ruum.t[i] = 0; if (this.kaart.tokk && i < this.kaart.tokk.length) this.kaart.tokk[i] = 0; } this._voogUus = 1; }
  _annab(l, q) { const e = this.K.edu; if (!e) return; e.lipud = e.lipud || {}; if (!e.lipud[l]) { e.lipud[l] = 1; this.teata({ k: 'korjas', lipp: l }); this.teata({ k: 'teade', tekst: this.obj.some(z => z.lukk && z.olek === 'kinni' && 'voti_' + z.lukk === l) ? 'You found a key. The door is now on your map.' : 'You found a key.' }); } if (q) q.annab = null; }
  _saakKastist(q, liik) {
    if (q.annab) this._annab(q.annab, q); const v = q.andmed && q.andmed.valja; if (Array.isArray(v)) for (const t of v) { const o = this.loo(t, q.x + this.rnd() - .5, q.y + this.rnd() - .5, { arkvel: true }); if (o) { o.ootab = .7; this.fx({ k: 'tolm', x: o.x, y: o.y, z: .2, r: .8 }); } }
    if (!liik || !R.loot || q.tyhi) return; let s = null; try { if (liik === 'asi') s = this.rnd() < .45 ? (this.rnd() < .7 ? [{ taaler: 1 + Math.floor(this.rnd() * (3 + this.tase * .6)) }] : [{ jook: this.rnd() < .7 ? 'elu' : 'vagi' }]) : []; else if (R.loot.kirst) s = R.loot.kirst({ tase: this.tase, liik, K: this.K, rnd: this.rnd, leid: this.A.leid, raskus: this.raskus }); } catch (e) { Q.viga = e; } if (Array.isArray(s)) this._puista(s, q.x, q.y);
  }
  _puista(s, x, y) { let i = 0; const a0 = this.rnd() * TAU; for (const e of s) { if (!e) continue; const r = .7 + .22 * i, a = a0 + i * 2.4; i++; const p = this.ruum.lahivaba(x + Math.cos(a) * r, y + Math.sin(a) * r, KAIB, 6) || { x, y }; let nah = this.ruum.naeb(x, y, p.x, p.y) ? p : this.ruum.lahivaba(x, y, KAIB, 6) || p; const l = this._lavel(nah.x, nah.y); if (l) nah = this.ruum.lahivaba(l.x - .3 * (i % 3), l.y, KAIB, 6) || l; this.maha(e, nah.x, nah.y, x, y); } }
  /* Asi maha. e: ese või { taaler } või { jook } või { mark } või { tooraine, n } */
  maha(e, x, y, x0, y0) {
    if (!e || !isFinite(x) || !isFinite(y)) return null; const muu = e.taaler !== undefined || e.jook || (e.mark && !e.b) || e.tooraine; if (muu && e.taaler !== undefined && !(e.taaler > 0)) return null; if (this.maas.length > 220) this.maas.splice(this.maas.findIndex(q => q.taaler || q.jook), 1);
    const m = { id: this._id++, x, y, z: 0, t: 0, h: muu ? 0 : e.h || 0, ese: muu ? null : e, vx: 0, vy: 0 }; if (e.taaler) m.taaler = Math.max(1, Math.round(e.taaler)); if (e.jook) m.jook = e.jook; if (muu && e.mark) m.mark = e.mark; if (e.tooraine) { m.tooraine = e.tooraine; m.n = e.n || 1; } this.maas.push(m); this.teata({ k: 'kukkus', id: m.id, h: m.h, ese: m.ese, taaler: m.taaler, jook: m.jook, mark: m.mark, tooraine: m.tooraine, x, y, x0: x0 === undefined ? x : x0, y0: y0 === undefined ? y : y0 }); return m;
  }
  _maas(dt) {
    const me = this.me, r = this.A.korje; for (let i = this.maas.length - 1; i >= 0; i--) { const m = this.maas[i]; if (!m) continue; m.t += dt; if (m.ese || me.surnud || m.t < .45) continue; const dx = me.x - m.x, dy = me.y - m.y, d = H(dx, dy); if (m.jook && (this.K.joogid[m.jook] || 0) >= Q.JOOKE) continue; if (d < .5) this._korja(m); else if (d < r && (m.lendab || this.naeb(me, m))) { m.lendab = 1; const k = Math.min(d, 9 * dt); m.x += dx / d * k; m.y += dy / d * k; } else m.lendab = 0; }
  }
  /* Mängija paneb eseme kotist enda kõrvale maha; koos mängides näevad ja saavad seda korjata ka sõbrad */
  viska(e) { const me = this.me, a = this.rnd() * TAU, x = me.x + Math.cos(a) * 1.1, y = me.y + Math.sin(a) * 1.1, v = this.ruum.lahivaba(x, y, KAIB, 4), p = v && this.ruum.naeb(me.x, me.y, v.x, v.y) ? v : { x: me.x, y: me.y }, m = this.maha(e, p.x, p.y, me.x, me.y); if (m && this.koos) this.koos.jaga(m); return m; }
  _korja(m) {
    const K = this.K; if (!this.maas.includes(m)) return false; if (m.vork) { if (!this.koos) return false; if (!R.loot.mahub(K, m.ese)) { this.teata({ k: 'kottTais', id: m.id }); return false; } this.koos.palu(m); return true; } const e = { k: 'korjas', id: m.id, x: m.x, y: m.y };
    if (m.taaler) { const n = Math.max(1, Math.round(m.taaler * (1 + Math.max(-90, this.A.raha) / 100))); K.taaler = num(K.taaler) + n; e.taaler = n; } else if (m.jook) { if ((K.joogid[m.jook] || 0) >= Q.JOOKE) return false; K.joogid[m.jook] = (K.joogid[m.jook] || 0) + 1; e.jook = m.jook; } else if (m.mark) e.mark = m.mark; else if (m.tooraine) { e.tooraine = m.tooraine; e.n = m.n; }
    else if (m.ese) { let ok = false; if (R.loot && R.loot.kotti) try { ok = !!R.loot.kotti(K, m.ese); } catch (er) { Q.viga = er; } if (!ok) { this.teata({ k: 'kottTais', id: m.id }); return false; } e.ese = m.ese; }
    this.maas.splice(this.maas.indexOf(m), 1); if (m.jagan && this.koos) this.koos.eseOtsas(m); this.teata(e); this.konks('korjas', e, undefined); return true;
  }
  /* Väljapääs on nagu uks: edasi läheb ainult see, kes vajutab (nimi, lävi maas, klahv F või telefoni suur nupp; vt valju). Ainult kõndides ei vahetu maailm kunagi.
     Tee otsas on lävi, LAVI meetrit väljapääsu keskkohast: kaugemale kangelane ei kõnni ega libise (kaart.taga = maa väljapääsu taga). */
  _kohad(dt) {
    const me = this.me; if (me.surnud) return; const q = this._lavel(me.x, me.y); if (q) { me.x = q.x; me.y = q.y; } for (const v of this.valjad) if (v.t < 0) v.t = Math.min(0, v.t + dt);
    const s = me.teeSiht; if (s && s.k === 'valju' && this._valjas(s.q)) { this.peatu(); if (s.q.t >= 0) this._valju(s.q); }
    for (const p of this.paastikud) if (!p.tehtud && H(p.x - me.x, p.y - me.y) < (p.r || 1)) { p.tehtud = 1; this.teata({ k: 'paastik', id: p.id, lipp: p.lipp }); }
  }
  /* Punkt on läve taga: lähim koht lävel, muidu null */
  _lavel(x, y) { const T = this.kaart.taga, w = this.kaart.w, a = Math.floor(x), b = Math.floor(y), v = T && a >= 0 && b >= 0 && a < w && this.valjad.find(q => q.nr === T[b * w + a]); if (!v) return null; const e = (x - v.x) * v.a + (y - v.y) * v.b - LAVI; return e > 1e-4 ? { x: x - v.a * e, y: y - v.b * e } : null; }
  /* Kui lai on tee lävel (kummalegi poole, meetrites): nii pikk on valgus maas ja nii laialt saab sellele vajutada */
  _lai(v) { if (!v.teel) return v; const k = s => { let u = .6; while (u < 3.4 && this.ruum.vaba(v.x + v.a * LAVI + v.b * (u + .4) * s, v.y + v.b * LAVI - v.a * (u + .4) * s, KAIB)) u += .4; return u; }; v.lai = [k(-1), k(1)]; return v; }
  /* Kas maailma punkt on läve peal (klõps ja puudutus) */
  lavi(x, y) { return this.valjad.find(v => { const dx = x - v.x, dy = y - v.y; if (!v.lai) return H(dx, dy) < (v.r || 1) + .3; const e = dx * v.a + dy * v.b - LAVI, u = dx * v.b - dy * v.a; return e > -.35 && e < 1.7 && u > -v.lai[0] && u < v.lai[1]; }) || null; }
  _valju(v) { v.t = -3; this.teata({ k: 'ala', valja: v.alg, ala: v.ala, koht: v.koht }); }
  /* Kangelane läheb ise väljapääsu juurde (liideses: klõps sildil). Kui ta juba seal on, vahetub maailm kohe. */
  valju(id) { const me = this.me, v = this.valjad.find(q => q.id === id); if (!v || me.surnud) return false; if (this._valjas(v)) { this.peatu(); this._valju(v); return true; } if (!this.mine(v.x, v.y)) return false; me.teeSiht = { k: 'valju', q: v }; return true; }
  _valjas(v) { const me = this.me, T = this.kaart.taga; return H(v.x - me.x, v.y - me.y) < (v.r || 1) + .3 || !!(T && T[Math.floor(me.y) * this.kaart.w + Math.floor(me.x)] === v.nr); }
  /* ---------- Surm, kogemus, saak ---------- */
  _sure(o, kes, inf) {
    o.elu = 0; o.surnud = 1e-4; o.syst = null; this._katkesta(o, 1); o.vx *= .5; o.vy *= .5; const kuri = o.kes === 'kuri', me = this.me; let xp = 0;
    const nukk = o.nukk, sober = !!kes && kes.kes === 'sober'; if (!nukk && o.def && o.def.enneSurma && o.def.enneSurma(this, o, kes, inf) === false) { o.surnud = 0; if (!(o.elu > 0)) o.elu = 1; return; } if (this.koos) this.koos.surm(o, kes, inf);
    if (kuri) {
      this.tapetud++; if (!o.kutsutud) { const E = ELIIT[o.eliit], v = Math.max(.05, 1 - Math.max(0, this.K.tase - o.tase - 4) * .12); xp = Q.koletiseXp(o.tase) * (o.def.xp || 1) * (o.boss ? 45 : E.xp * Q.jarele(this.K.tase, o.tase, this.ala, this.koos)) * this.RA.xp * v * (1 + this.A.xp / 100) * Q.KARI.xp(o.kari || 1); }
      if (!me.surnud && !sober) { const m = this.A.m; this.vagi(this.A.tappVagi + m.vagiTap); if (m.eluTap) this.ravi(m.eluTap, 1); if (this.P.kuhilas) this.vihk(1); if (me.viha) for (const p of this.puhvrid) if (p.id === 'viha') p.t = Math.min(p.kestus, p.t + .5); if (o.mark) { this._markSurm(o); } this.konks('tappis', o, inf || {}); }
      if (o.needus && o.needus.t > this.aeg) { const f = o.needus.f; o.needus = null; f(this, o); }
    }
    this.teata({ k: 'surm', x: o.x, y: o.y, t: o.t, liik: o.liik, eliit: o.langenud ? Math.min(o.eliit, 2) : o.eliit, nimi: o.nimi, id: o.id, kes: o.langenud ? 'tousnu' : o.kes, nid: o.nid || null, boss: o.boss, xp, krit: inf ? inf.krit : 0 }); if (!(o.kaas && o.def.tous)) this.fx({ k: o.liik === 'raud' ? 'sade' : o.liik === 'nimetu' || o.def && o.def.hingeline ? 'hing' : 'veri', x: o.x, y: o.y, z: .8, suund: kes ? Math.atan2(o.y - kes.y, o.x - kes.x) : 0, n: 12, r: .8 });
    this._anim(o, 'surm', 0, .9); o.st = {}; o.stt = {}; o.peidus = 0; if (o.valgus && !o.boss) o.valgus = null;
    if (!nukk) { if (o.def && o.def.surm) o.def.surm(this, o, kes); for (const l of o.lisa) if (l.surm) l.surm(this, o, kes); }
    if (kuri) { if (o.annab) this._annab(o.annab, o); if (!o.kutsutud && this.osaline(o)) { this.lisaXp(xp); this._saak(o); } if (o.boss) { this.boss = this.boss === o ? null : this.boss; for (const k of this.kurjad) if (k.kutsutud && !k.surnud) { k.hukub = 1; if (!k.nukk) this.hukuta(k); } for (const a of this.alad) if (a.kuri) a.otsas = 1; this.teata({ k: 'boss', id: o.t, jark: -1, lopp: 1, x: o.x, y: o.y }); } if ((o.eliit > 1 || o.boss)) this.teata({ k: 'peatus', t: o.boss ? .35 : .12 }); this._langes(o); }
  }
  /* Bossi kutsutud sureb kohe pärast teda (k.hukub). Kui ta sel hetkel sõbra kätte läks, teeb seda uus omanik. */
  hukuta(k) { this.hiljem(.2 + this.rnd() * .6, () => { if (!k.surnud && !k.nukk) { k.elu = 0; this._sure(k, null, null); } }); }
  /* Koos mängides saab kogemuse ja saagi see, kes on võitluse lähedal: paiga teises servas seisja ei saa midagi. Boss loeb kogu paigas. */
  osaline(o) { return !this.koos || !!o.boss || R.kaugus(o.x, o.y, this.me.x, this.me.y) <= OSALEB; }
  lisaXp(n) { const t = Q.lisaXp(this.K, n); if (t > 0) { this._arvuta(); this.me.elu = this.me.eluMax; this.me.vagi = this.me.vagiMax; this.teata({ k: 'tase', tase: this.K.tase }); this.fx({ k: 'sammas', x: this.me.x, y: this.me.y, h: 5, t: 1.4, varv: '#ffd27a' }); this.fx({ k: 'laine', x: this.me.x, y: this.me.y, r: 4, varv: '#ffd27a', t: .7 }); } return t; }
  _saak(o) { if (R.loot && R.loot.tasemeleid) { const e = R.loot.tasemeleid(this.K, this.rnd); if (e) this._puista([e], o.x, o.y); }
    if (!R.loot || !R.loot.langetus || (o.kari > 1 && this.rnd() * o.kari > 1)) return; let s = null; try { s = R.loot.langetus({ t: o.t, liik: o.liik, tase: o.tase, eliit: o.eliit, boss: o.boss, nid: o.nid || null, K: this.K, raskus: this.raskus, rnd: this.rnd, leid: this.A.leid }); } catch (e) { Q.viga = e; } if (Array.isArray(s)) this._puista(s, o.x, o.y); }
  _mSurm(kes) { const me = this.me; me.surnud = 1e-4; me.tegu = null; me.syst = null; me.tee = null; me.puhverOsk = null; me.kest = null; me.peegel = null; me.st = {}; me.stt = {}; me.z = 0; me.joob.elu = me.joob.vagi = 0; this.puhvrid.length = 0; this._vaja = 1; this._anim(me, 'surm', 0, 1); this.teata({ k: 'minusurm', kes: kes ? kes.t : null, nimi: kes ? kes.nimi || (kes.def || {}).n : '', x: me.x, y: me.y }); }
  /* Tagasi ellu ala alguses: vastased lähevad koju, boss paraneb */
  arka(koht) {
    const J = this.K.joogid || (this.K.joogid = {}); J.elu = Math.max(num(J.elu), 3); J.vagi = Math.max(num(J.vagi), 1);       // tagasi tulles on vööl alati vähemalt kolm elujooki: muidu jääks vaene kangelane kinni
    const me = this.me, a = koht || this.kaart.algus || me, p = this.ruum.lahivaba(a.x, a.y, KAIB, 30) || me; me.x = p.x; me.y = p.y; me.surnud = 0; me.elu = me.eluMax; me.vagi = me.vagiMax; me.st = {}; me.stt = {}; me.taast = {}; me.poiked = this.A.poikeid; me.puutumatu = 2; me.vx = me.vy = 0; this._anim(me, 'seis'); this.rahune();
  }
  /* Kõik, kes olid ärkvel, lähevad oma kohale magama ja paranevad: pärast surma ja siis, kui kangelane tuleb paika, kust ta vahepeal ära käis */
  rahune() {
    const me = this.me; this.lasud.length = 0; this.ohud.length = 0; for (const q of this.alad) q.otsas = 1; this.hilised = this.hilised.filter(h => !h.kes || h.kes === me);
    for (const o of this.kurjad) { if (o.kutsutud) { o.surnud = 31; o.kaob = 1; continue; } if (o.boss && !o.surnud) this._bossTagasi(o); else if (o.arkvel && !o.surnud) this._koju(o); } this._vaja = 1; this._voogUus = 1;
  }
  _koju(o) { if (this.koos) this.koos.koju(o); this._katkesta(o, 1); o.arkvel = 0; o.siht = null; o.elu = o.eluMax; o.st = {}; o.stt = {}; o.peidus = 0; o.mark = null; o.lahti = null; o.vap = 0; o.murtud = 0; o.puutumatu = 0; Object.assign(o, o.alg); o.hoog = o.lyokHoog = 1; if (H(o.kodu.x - o.x, o.kodu.y - o.y) > 2.6) { const p = this.ruum.lahivaba(o.kodu.x, o.kodu.y, o.mask, 8); if (p) { o.x = p.x; o.y = p.y; } } o.ai = {}; o.cd = {}; if (o.def.loo) o.def.loo(this, o); }
  _bossTagasi(o) { if (this.boss === o) this.boss = null; o.jark = 0; this._koju(o); }
  /* Kangelane tõsteti mujale (juhtkood valis alguskoha): kaaslased tulevad kaasa, sihid ja teekond ununevad */
  kohal(x, y) {
    const me = this.me, p = this.ruum.lahivaba(num(x), num(y), me.mask, 30) || me; me.x = p.x; me.y = p.y; me.vx = me.vy = 0; this.peatu(); this._viimane = null; me.puhverOsk = null; if (me.tegu) this._katkesta(me); if (me.syst) this._systLopp(me, 1); me.puutumatu = Math.max(me.puutumatu, .8);
    for (const o of this.sobrad) if (o !== me && !o.surnud) { const q = this.ruum.lahivaba(me.x + this.rnd() * 2 - 1, me.y + this.rnd() * 2 - 1, o.mask, 6) || me; o.x = q.x; o.y = q.y; o.siht = null; }
    for (const v of this.valjad) v.t = 0; this._nimekirjad(); this.ruum.voog(me.x, me.y);
  }
  /* Bossi tõeline nimi. Vale nimi teeb ta korraks vihaseks. */
  hyya(nimi) {
    const b = this.boss, me = this.me, n = String(nimi === undefined || nimi === null ? '' : nimi).trim().toLowerCase(); if (!n || me.surnud) return { ok: false, miks: 'tühi' }; if (me.cd.hyya > 0) return { ok: false, miks: 'oota' }; me.cd.hyya = 4; let ok = false;
    this.fx({ k: 'laine', x: me.x, y: me.y, r: 7, varv: '#ffe9c8', t: .6 }); if (b && b.nukk) { this.koos.hyya(b, String(nimi).trim()); return { ok: true }; } if (b && !b.surnud && b.arkvel && b.def.hyya) ok = !!b.def.hyya(this, b, n); this.teata({ k: 'hyyti', nimi: String(nimi).trim(), ok }); return { ok };
  }
}
/* Mida saab lõhkuda (tegu 'ava', väike saak) */
const PURUNEB = { tynn: 1, kast: 1, kotid: 1, korv: 1, urnid: 1 };
const ELIIT = [{ elu: 1, kahju: 1, m: 1, xp: 1, tase: 0 }, { elu: 2.2, kahju: 1.15, m: 1.07, xp: 3, tase: 0 }, { elu: 4.4, kahju: 1.25, m: 1.15, xp: 8, tase: 1 }, { elu: 6.8, kahju: 1.3, m: 1.22, xp: 16, tase: 1 }];
R.sim.Sim = Sim; R.sim.ELIIT = ELIIT;
R.sim.loo = v => { if (!Sim._valmis) { for (const k in OSAD) Object.assign(Sim.prototype, OSAD[k]); Sim._valmis = 1; } return new Sim(v); };
if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(typeof window !== 'undefined' ? window : globalThis);
