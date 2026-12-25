'use strict';
/* Taevaraud: olendite mõistuse alus (osa simulatsioonist, vt sim.js). Ärkamine kamba kaupa, sihi valik, liikumine vooväljas, ringiratast käimine,
   löögijärjekord (korraga lööb ainult mõni), löögid eelajaga, kaaslased. Iga koletise enda käitumine on failis koletised.js. */
(function (G) {
const R = G.RPG = G.RPG || {}, Q = R.reeglid = R.reeglid || {}, OSAD = R.simOsad = R.simOsad || {};
const PI = Math.PI, TAU = PI * 2, H = Math.hypot, KRAAD = PI / 180, KAIB = 30, LENDAB = 2;
const vahe = (a, b) => { let d = (b - a) % TAU; if (d > PI) d -= TAU; if (d < -PI) d += TAU; return d; };

OSAD.meel = {
  _olendSamm(o, dt) {
    if (o.surnud) { o.surnud += dt; o.anim.t += dt; if (o.vx || o.vy) this._hoogu(o, dt); return; }
    if (o.kes === 'npc') { o.anim.t += dt; return; }
    if (o.nukk) { if (this.koos) this.koos.nukusamm(o, dt); return; }      // selle liikumise ja löögid arvutab teine seade (koos.js)
    if (o.kestab > 0 && (o.kestab -= dt) <= 0) { this.kaob(o); return; }
    if (o.kes === 'kuri' && !o.arkvel) { this._uni(o, dt); return; }
    this._dt = dt; for (const id in o.cd) if ((o.cd[id] -= dt) <= 0) delete o.cd[id];
    if (o.puutumatu > 0) o.puutumatu -= dt; if (o.murtud > 0) o.murtud -= dt; if (o.kaitstud > 0) o.kaitstud -= dt; if (o.mark && (o.mark.t -= dt) <= 0) o.mark = null; if (o.lahti && (o.lahti.t -= dt) <= 0) o.lahti = null; if (o.vap > 0 && this.aeg - o.vapT > 4) o.vap = Math.max(0, o.vap - dt * 1.5); if (o.udus > 0 && (o.udus -= dt) <= 0) o.moodub = 0;
    this._staatused(o, dt); if (o.surnud) return; for (const l of o.lisa) if (l.samm) { l.samm(this, o, dt); if (o.surnud) return; }
    const st = o.st, me = this.me; o.lx = o.ly = 0; o.kaug = this.d(o, me); o.wt -= dt; o.sihtT -= dt;
    if (o.syst) { o.anim.t += dt; this._syst(o, dt); }
    else if (st.uim > 0 || st.jaat > 0) { if (o.tegu && !o.tegu.kindel) this._katkesta(o); if (o.anim.n !== 'viga') this._anim(o, 'viga'); }
    else if (o.ootab > 0) { o.ootab -= dt; if (o.siht) this.vaata(o, o.siht.x, o.siht.y, 5); }
    else if (o.tegu) this._tegu(o, dt);
    else if (o.viga > 0) { o.viga -= dt; o.anim.t += dt; }
    else if (st.hirm > 0 && !o.def.paigal) this.eemale(o, me.x, me.y, 1.1);
    else if (o.kaas) this._kaaslane(o, dt);
    else if (o.def.mote) { if (this._sihtV(o)) o.def.mote(this, o, dt, o.siht); else this._otsib(o, dt); this._kett(o, dt); }
    if (o.surnud) return; const x0 = o.x, y0 = o.y; if (o.def.lend && st.kinni > 0) o.z += (.3 - o.z) * Math.min(1, dt * 9);        // võrk tõmbab lendaja alla
    if ((o.lx || o.ly) && !(st.kinni > 0)) { const k = this._aegl(o) * o.hoog * dt; this.ruum.liiguta(o, o.lx * k, o.ly * k); }
    o.kx = (o.x - x0) / dt; o.ky = (o.y - y0) / dt; this._hoogu(o, dt); if (this.kinniTokk(o)) { const p = this.ruum.lahivaba(o.x, o.y, o.mask, 10); if (p) { o.x = p.x; o.y = p.y; } }
    if (!o.tegu && !o.syst && !(o.viga > 0) && !(st.uim > 0 || st.jaat > 0)) { const v = H(o.kx, o.ky); if (v > .25) { this._anim(o, o.def.kaib || 'liigu'); o.anim.t += dt * R.piira(v / Math.max(.6, o.def.kiirus || o.kiirus || 2), .5, 1.8); } else { this._anim(o, o.def.seisab ? o.def.seisab(this, o) : 'seis'); o.anim.t += dt; } }
  },
  kinniTokk(o) { return !o.syst && this.ruum.kinni(Math.floor(o.x), Math.floor(o.y), o.mask); },
  /* Kaob ära ilma saagita (kutsutud olendi aeg sai täis) */
  kaob(o) { if (o.surnud) return; if (this.koos) this.koos.kadus(o); this.fx({ k: o.kes === 'kaaslane' ? 'hing' : 'tolm', x: o.x, y: o.y, z: .5, r: .7 }); o.elu = 0; o.surnud = 40; o.kaob = 1; o.tegu = null; this._korista(); },
  /* Magab või valvab: märkab kangelast nägemise ja kauguse järgi */
  _uni(o, dt) {
    const me = this.me, d = this.d(o, me); o.kaug = d; if (o.st.polet || o.st.veri || o.st.myrk) this._staatused(o, dt); if (o.surnud || o.arkvel) return; if (o.vx || o.vy) this._hoogu(o, dt);
    if (o.rada && d < 34 && !me.surnud) { const p = o.rada[o.ai.r || 0], x = Array.isArray(p) ? p[0] : p.x, y = Array.isArray(p) ? p[1] : p.y, dd = H(x - o.x, y - o.y); if (dd < .6 || (o.ai.rt = (o.ai.rt || 0) + dt) > 14) { o.ai.r = ((o.ai.r || 0) + 1) % o.rada.length; o.ai.rt = 0; } else { this._dt = dt; const k = Math.min(1.5, o.kiirus * .5) * dt, x0 = o.x, y0 = o.y; this.ruum.liiguta(o, (x - o.x) / dd * k, (y - o.y) / dd * k); this.vaata(o, x, y, 4); o.kx = (o.x - x0) / dt; o.ky = (o.y - y0) / dt; this._anim(o, 'liigu'); o.anim.t += dt * .6; } }
    else { o.anim.t += dt; o.kx = o.ky = 0; if (o.anim.n !== 'seis') this._anim(o, 'seis'); if (d < 22 && !o.meel && this.rnd() < dt * .12) o.suund += (this.rnd() - .5) * 1.6; }
    if ((o.id + this.samme) & 7 || (me.surnud && !this.teine())) return; let v = o.def.vaade || 10; if (o.meel === 'magab') v *= .5; else if (o.meel === 'sööb') v *= .65; else if (o.meel === 'varitseb' || o.def.varitseb) v = Math.min(v, 5.5); const v0 = v; if (me.varjus > 0) v = 1.6; if (me.eiMarka && me.eiMarka[o.liik]) v = 0;
    const q = this.teised.length ? this.teised.find(z => !z.surnud && !z.eemal && !(z.varjus > 0) && this.d(o, z) < v0 && this.naeb(o, z)) : null; if (d < v && !me.surnud && this.naeb(o, me)) this.arata(o); else if (q) this.arata(o, q); else if (this.sobrad.length > 1) for (const s of this.sobrad) if (s !== me && !s.eiTaba && this.d(o, s) < v * .6 && this.naeb(o, s)) { this.arata(o); break; }
  },
  /* Äratab olendi ja tema kamba */
  arata(o, kes) {
    if (o.arkvel || o.surnud || o.kes !== 'kuri') return; if (o.nukk) { if (this.koos) this.koos.arata(o); return; } const kamp = o.grupp !== null && o.grupp !== undefined; for (const k of this.kurjad) { if (k.arkvel || k.surnud || k.nukk || (k !== o && !(kamp ? k.grupp === o.grupp : this.d(k, o) < 5 && this.naeb(k, o)))) continue; k.arkvel = 1; k.siht = kes && (kes.kes === 'kaaslane' || kes.kes === 'sober') ? kes : this.me; k.sihtT = 1; k.ootab = k === o ? .1 : .12 + this.rnd() * .5; if (k.def.arkas) k.def.arkas(this, k); if (k.boss && this.boss !== k) { this.boss = k; k.jark = 1; this.teata({ k: 'boss', id: k.t, jark: 1, x: k.x, y: k.y }); } }
    this._voogUus = 1;
  },
  /* Lärm äratab ka seina taga */
  lara(x, y, r) { for (const o of this.kurjad) if (!o.arkvel && !o.boss && H(o.x - x, o.y - y) < r) this.arata(o); },
  /* Kui kangelane on kaugel, läheb koju tagasi. Sõber, kes jäi lihtsalt vaikseks (q.eemal ilma q.ara-ta), võitleb tõenäoliselt edasi seal, kus teda viimati nähti. */
  _kett(o, dt) {
    const me = this.me; if (o.kutsutud || o.kes !== 'kuri') return; const kaugel = (me.surnud || o.kaug > (o.boss ? 34 : 30)) && !this.teised.some(q => !q.surnud && !(q.eemal && q.ara) && this.d(o, q) < 30); if (!kaugel) { o.ai.kaugel = 0; return; } o.ai.kaugel = (o.ai.kaugel || 0) + dt; if (o.ai.kaugel > (me.surnud ? 6 : 4) && this.aeg - o.saiT > 4) { if (o.boss) this._bossTagasi(o); else if (!me.surnud || o.kaug > 14) this._koju(o); }
  },
  /* Kelle kallale minna. Varjus kangelast ei nähta. */
  _sihtV(o) { const s = this._sihtE(o); return s && s.kes === 'sober' && this.koos && this.koos.anna(o, s) ? (o.siht = null) : s; },      // ründab sõpra: edasi arvutab teda sõbra seade
  _sihtE(o) {
    const me = this.me; if (o.tonn && o.tonn.t > this.aeg && !me.surnud) return (o.siht = me); if (o.siht && o.sihtT > 0 && !o.siht.surnud && !(o.siht === me && me.varjus > 0)) return o.siht; o.sihtT = .5 + this.rnd() * .3; let b = null, bd = 1e9;
    for (const s of this.sobrad) { if (s.surnud || s.eiTaba) continue; const d = this.d(o, s); if (s === me && me.varjus > 0 && !(d < 1 || (o.def.haistab && d < o.def.haistab))) continue; if (s !== me && d > 12) continue; let q = s === me ? d : o.boss ? d * 1.2 + 7 : d * 1.3 + 2; if (s.peibutab) q -= 4; if (s === o.siht) q -= 1; if (q < bd) { bd = q; b = s; } }
    for (const s of this.teised) if (!s.surnud && !s.eemal && !(s.varjus > 0)) { const d = this.d(o, s), q = o.boss ? d * 1.2 + 4 : d * 1.25 + 1.5; if (d < 32 && q < bd) { bd = q; b = s; } }
    if (b === me && me.varjus > 0) this._ilmub(); if (b) { o.ai.nx = b.x; o.ai.ny = b.y; } return (o.siht = b);
  },
  _ilmub() { this.me.varjus = 0; this.puhver('varjumine', 0); this.me.varjuLask = 0; },
  _otsib(o, dt) { const a = o.ai; if (a.nx === undefined || o.def.paigal) return; if (H(a.nx - o.x, a.ny - o.y) < .8 || (a.ot = (a.ot || 0) + dt) > 2.5) { a.ot = 0; const p = this.ruum.lahivaba(o.x + (this.rnd() - .5) * 7, o.y + (this.rnd() - .5) * 7, o.mask, 4); if (p) { a.nx = p.x; a.ny = p.y; } } this.astu(o, a.nx, a.ny, .55); },
  /* ---------- Liikumine ---------- */
  vaata(o, x, y, kiirus) { const a = Math.atan2(y - o.y, x - o.x); o.suund = this._poora(o.suund, a, (kiirus || 8) * this._dt); return Math.abs(vahe(o.suund, a)); },
  /* Kõnnib punkti poole: otse, kui saab, muidu voovälja järgi */
  astu(o, x, y, kord) {
    if (o.wt <= 0) { o.wt = .13 + this.rnd() * .1; o.wo = this.ruum.otse(o.x, o.y, x, y, o.rk * .85, o.mask) ? 1 : 0; if (!o.wo) { const p = this.ruum.vooSamm(o); if (p) { o.wx = p.x; o.wy = p.y; } else o.wo = 1; } }
    if (o.wo) { o.wx = x; o.wy = y; } const dx = o.wx - o.x, dy = o.wy - o.y, d = H(dx, dy); if (d < .05) return false; const v = Math.min(o.kiirus * (kord === undefined ? 1 : kord), d / this._dt); o.lx = dx / d * v; o.ly = dy / d * v; this.vaata(o, o.wx, o.wy, 9); return true;
  },
  /* Taganeb punktist sinna, kus on ruumi */
  eemale(o, x, y, kord, naoga) {
    if (!(o.ai.et > this.aeg)) { o.ai.et = this.aeg + .25; const a0 = Math.atan2(o.y - y, o.x - x); let b = a0, bp = -1; for (const n of [0, .6, -.6, 1.2, -1.2, 1.7, -1.7]) { const p = Math.min(4, this.ruum.pikkus(o.x, o.y, a0 + n, 4, o.mask)) - Math.abs(n) * .9; if (p > bp) { bp = p; b = a0 + n; } } o.ai.ea = b; }
    const a = o.ai.ea, v = o.kiirus * (kord || 1); o.lx = Math.cos(a) * v; o.ly = Math.sin(a) * v; if (naoga) this.vaata(o, x, y, 8); else this.vaata(o, o.x + o.lx, o.y + o.ly, 9);
  },
  /* Tiirleb sihi ümber raadiusel r */
  tiirle(o, s, r, kord) {
    const a = o.ai; if (!a.pool) a.pool = o.id & 1 ? 1 : -1; if (this.rnd() < this._dt * .25) a.pool = -a.pool; const n = Math.atan2(o.y - s.y, o.x - s.x) + a.pool * .55, x = s.x + Math.cos(n) * r, y = s.y + Math.sin(n) * r; if (o.wt <= 0 && !this.ruum.vaba(x, y, o.mask)) a.pool = -a.pool; this.astu(o, x, y, kord || .7); this.vaata(o, s.x, s.y, 9);
  },
  /* Laskja: hoiab vahemaad min–max ja näeb sihti. Tagastab true, kui võib lasta. */
  hoia(o, s, min, max, kord) {
    const d = this.d(o, s), n = this.naeb(o, s); if (d < min) { this.eemale(o, s.x, s.y, kord || 1, 1); return n && d > min * .6; } if (d > max || !n) { this.astu(o, s.x, s.y, kord || 1); return false; } if (o.ai.kylg) this.tiirle(o, s, d, .45); else this.vaata(o, s.x, s.y, 7); return true;
  },
  /* Läheb löögikaugusele. Tagastab true, kui kohal. */
  lahene(o, s, ulatus, kord) { const d = this.d(o, s) - s.r * .6; if (d <= ulatus && this.naeb(o, s)) { this.vaata(o, s.x, s.y, 8); return true; } this.astu(o, s.x, s.y, kord); return false; },
  /* Kas on tema kord lüüa: korraga ründab lähedalt kuni kolm (esimestel aladel kaks) ja kaugelt kuni kaks tavalist vastast; raskemal astmel rohkem. Nii jääb kamba võitlus loetavaks. */
  kord(o, kaug) { if (o.boss || o.eliit > 1) return true; return kaug ? this._zetK < 2 + this.RA.zet : this._zet < (this.tase < Q.ALGUS.kaks ? 2 : 3) + this.RA.zet; },
  /* ---------- Löök ----------
     L: { n, eel, kestus, cd, kuju, r, r0, nurk (kraadides), l, w, nihe (ring ettepoole), sihil: 1 (ring sihi alla), hoiatus: 1 (märk maas, suund lukus kohe), lukk (osa eelajast, mil sihib), kahju, liik, staatus, touge, liigub, kindel, kaugelt, zet, f(S, o, t) oma tegu tabamuse hetkel, alg(S, o, t), fx } */
  lyok(o, L, v) {
    let voti = null; if (typeof L === 'string') { voti = L; L = o.def.lyogid[L]; } if (!L) return null; v = v || {}; const s = v.siht || o.siht || this.me, a = v.suund !== undefined ? v.suund : Math.atan2(s.y - o.y, s.x - o.x), tempo = o.tempo * (o.lyokHoog || 1) * (1 - (1 - this._aegl(o)) * .6), eel = L.eel / tempo, kestus = (L.kestus || L.eel + .45) / tempo; o.suund = a;
    if (voti && L.cd) o.cd[voti] = L.cd * (.85 + this.rnd() * .3); let h = null;
    if (L.kuju) { h = { kuju: L.kuju, x: o.x, y: o.y, suund: a, t: eel, kes: o, vaike: L.hoiatus ? 0 : 1, varv: L.varv }; if (L.kuju === 'riba') { h.l = v.l || L.l; h.w = L.w; } else { h.r = L.r * (L.kuju === 'ring' ? 1 : o.m > 1 ? 1 + (o.m - 1) * .5 : 1); if (L.r0) h.r0 = L.r0; if (L.kuju === 'koonus') h.nurk = L.nurk * KRAAD; else if (L.sihil) { h.x = s.x; h.y = s.y; } else if (L.nihe) { h.x += Math.cos(a) * L.nihe; h.y += Math.sin(a) * L.nihe; } } if (v.x !== undefined) { h.x = v.x; h.y = v.y; } this.oht(h); }
    const zet = L.zet === undefined ? (L.kaugelt ? -1 : 1) : L.zet, t = this.alusta(o, L.n || 'lyo', eel, kestus, (S, q, z) => S._kolLook(q, z), { oht: h, L, siht: s, zet: zet, kindel: L.kindel || 0, lukk: L.hoiatus ? 0 : (L.lukk === undefined ? .6 : L.lukk) * eel, suund: a, korda: v.korda || 1, andmed: v.andmed, katkes: L.katkes || null, lopp: L.lopp || null }); if (zet > 0) this._zet += zet; else if (zet < 0) this._zetK++; if (L.aeel) o.anim.eel = L.aeel / tempo;      // aeel: millal pildis löök käib, kui see on muu aeg kui löögi algus
    t.samm = (S, q, z, dt) => { S._dt = dt; if (!z.tehtud) { if (z.t < z.lukk && !z.siht.surnud && !(z.siht === S.me && S.me.varjus > 0)) { S.vaata(q, z.siht.x, z.siht.y, L.poore || 5); if (h && !L.sihil) { h.suund = q.suund; if (L.nihe) { h.x = q.x + Math.cos(q.suund) * L.nihe; h.y = q.y + Math.sin(q.suund) * L.nihe; } } z.suund = q.suund; } if (L.liigub && !(q.st.kinni > 0)) { const k = q.kiirus * L.liigub * dt; S.ruum.liiguta(q, Math.cos(q.suund) * k, Math.sin(q.suund) * k); } if (h && !L.hoiatus && !L.sihil && !L.nihe) { h.x = q.x; h.y = q.y; } } if (L.samm) return L.samm(S, q, z, dt); };
    if (L.alg) L.alg(this, o, t); return t;
  },
  _kolLook(o, t) {
    const L = t.L, h = t.oht; if (h) { const i = this.ohud.indexOf(h); if (i >= 0) this.ohud.splice(i, 1); } if (L.f) { L.f(this, o, t); return; } if (!h) return;
    if (L.kuju === 'koonus') this.fx({ k: 'kaar', x: h.x, y: h.y, suund: h.suund, r: h.r, nurk: h.nurk, varv: L.varvKaar || '#c9b9a0' }); else if (L.kuju === 'ring') { this.fx({ k: 'laine', x: h.x, y: h.y, r: h.r, t: .3, varv: L.liik && R.KAHJU[L.liik] ? R.KAHJU[L.liik].varv : '#c9b9a0' }); this.fx({ k: 'tolm', x: h.x, y: h.y, z: .1, r: h.r * .7 }); if (h.r > 1.8) this.fx({ k: 'raputus', v: Math.min(.5, h.r * .12) }); } else if (L.w > .9) this.fx({ k: 'tolm', x: h.x + Math.cos(h.suund) * h.l * .6, y: h.y + Math.sin(h.suund) * h.l * .6, z: .1, r: L.w });
    if (L.fx) this.fx(Object.assign({ x: h.x, y: h.y, suund: h.suund, r: h.r }, L.fx)); t.tabas = this.lyoKuju(o, h, () => this.kolKahju(o, (L.kahju === undefined ? 1 : L.kahju) * t.korda, L.liik), { staatus: typeof L.staatus === 'function' ? L.staatus(o) : L.staatus, touge: L.touge, kaugelt: L.kaugelt || 0, torjumatu: L.torjumatu || 0, keskelt: L.keskelt || 0 }); if (L.parast) L.parast(this, o, t);
  },
  /* Koletise lask. v nagu S.lase, kahju: kordaja ja liik */
  kolLask(o, v) { const korda = v.korda === undefined ? 1 : v.korda, liik = v.liik; return this.lase(Object.assign({ x: o.x + Math.cos(v.suund) * (o.r + .1), y: o.y + Math.sin(v.suund) * (o.r + .1), z: o.z + .9, kes: o, kahju: () => this.kolKahju(o, korda, liik), kiirus: 8, ulatus: 13 }, v)); },
  /* Kangelase tulevane koht: kui ta jookseb edasi sama suunda */
  ennusta(s, t) { const p = { x: s.x + (s.kx || 0) * t, y: s.y + (s.ky || 0) * t }; return this.ruum.naeb(s.x, s.y, p.x, p.y) ? p : { x: s.x, y: s.y }; },
  /* ---------- Olendid ei seisa üksteise sees ---------- */
  _lahuta(dt) {
    const me = this.me, P = this._pea, J = this._jarg, N = this._gn, w = this._gw, h = this._gh, labi = me.surnud || (me.syst && me.syst.labi) || me.muutlik;
    for (const o of this.kurjad) {
      if (!o.arkvel || o.surnud || o.peidus || o.syst) continue; const cx = o.x >> 1, cy = o.y >> 1; let lykatud = false;
      for (let j = cy - 1; j <= cy + 1; j++) for (let i = cx - 1; i <= cx + 1; i++) { if (i < 0 || j < 0 || i >= w || j >= h) continue; for (let k = P[j * w + i]; k >= 0; k = J[k]) { const b = N[k]; if (b.id <= o.id || b.surnud || b.peidus || b.syst) continue; const lend = (o.mask === LENDAB) !== (b.mask === LENDAB); if (lend) continue; let dx = b.x - o.x, dy = b.y - o.y; const m = (o.r + b.r) * .95, q = dx * dx + dy * dy; if (q >= m * m) continue; let d = Math.sqrt(q); if (d < 1e-3) { dx = Math.cos(o.id); dy = Math.sin(o.id); d = 1; } const ko = (o.nukk ? 1e6 : o.def.paigal || o.boss ? 50 : o.kaal) * (o.tegu ? 2.5 : 1), kb = (b.nukk ? 1e6 : b.def.paigal || b.boss ? 50 : b.kaal) * (b.tegu ? 2.5 : 1), p = o.nukk && b.nukk ? 0 : (m - Math.sqrt(q)) * .5, so = kb / (ko + kb); o.x -= dx / d * p * so; o.y -= dy / d * p * so; b.x += dx / d * p * (1 - so); b.y += dy / d * p * (1 - so); this.ruum.vabasta(b); lykatud = true; } }
      if (!labi) { const dx = me.x - o.x, dy = me.y - o.y, m = me.r + o.r * .85, q = dx * dx + dy * dy; if (q < m * m && q > 1e-6 && !(o.mask === LENDAB && !o.boss)) { const d = Math.sqrt(q), ko = o.nukk ? 1e6 : o.def.paigal || o.boss ? 60 : o.kaal * (o.tegu ? 2 : 1), so = me.kaal / (ko + me.kaal), p = (m - d) * .6; o.x -= dx / d * p * so; o.y -= dy / d * p * so; me.x += dx / d * p * (1 - so); me.y += dy / d * p * (1 - so); this.ruum.vabasta(me); lykatud = true; } }
      if (lykatud) this.ruum.vabasta(o);
    }
    if (!labi) for (const n of this.olendid) if (n.kes === 'npc' && !n.peidus) { const dx = me.x - n.x, dy = me.y - n.y, d = H(dx, dy), m = me.r + n.r; if (d < m && d > 1e-4) { me.x += dx / d * (m - d); me.y += dy / d * (m - d); this.ruum.vabasta(me); } }
    const S = this.sobrad; for (let i = 1; i < S.length; i++) for (let j = i + 1; j < S.length; j++) { const a = S[i], b = S[j], dx = b.x - a.x, dy = b.y - a.y, d = H(dx, dy), m = (a.r + b.r) * .9; if (d < m && d > 1e-3) { const p = (m - d) * .3; a.x -= dx / d * p; a.y -= dy / d * p; b.x += dx / d * p; b.y += dy / d * p; this.ruum.vabasta(a); this.ruum.vabasta(b); } }
  },
  /* ---------- Kaaslased ---------- */
  _kaaslane(o, dt) {
    const k = o.kaas, me = this.me, dm = o.kaug, D = o.def; if (D.kaasMote && D.kaasMote(this, o, dt) === true) return;
    if (dm > 20 || (dm > 11 && !this.naeb(o, me) && (o.ai.kadus = (o.ai.kadus || 0) + dt) > 2.5)) { const p = this.ruum.lahivaba(me.x + this.rnd() * 2 - 1, me.y + this.rnd() * 2 - 1, o.mask, 5); if (p) { o.x = p.x; o.y = p.y; o.ai.kadus = 0; this.fx({ k: 'tolm', x: o.x, y: o.y, z: .2, r: .5 }); } return; } if (dm < 9) o.ai.kadus = 0;
    if (!o.siht || o.siht.surnud || o.siht.kes !== 'kuri' || o.siht.peidus || o.sihtT <= 0) { o.sihtT = .6; let b = null; const v = this._viimane; if (v && v.def && !v.surnud && v.arkvel && !v.peidus && this.d(v, me) < 11) b = v; else { let bd = 1e9; for (const q of this.lahedal(me.x, me.y, 9, 'kuri')) { if (!q.arkvel || q.peidus || q.eiSihi) continue; const d = this.d(q, o) + this.d(q, me) * .4 - (q.mark ? 4 : 0); if (d < bd && this.naeb(o, q)) { bd = d; b = q; } } } o.siht = b; }
    const s = o.siht; if (s && dm < 15) {
      const d = this.d(o, s) - s.r - o.r * .5, kaugelt = !!k.las; if (d < k.ulatus && this.naeb(o, s)) { this.vaata(o, s.x, s.y, 12); if (!(o.cd.lyok > 0)) { o.cd.lyok = k.lyok * (.9 + this.rnd() * .2); this.alusta(o, D.anim && D.anim.lyo || 'lyo', Math.min(.3, k.lyok * .35), Math.min(.6, k.lyok * .7), S => { if (s.surnud) return; if (kaugelt) { S.lase({ k: k.las, x: o.x, y: o.y, z: o.z + .8, suund: Math.atan2(s.y - o.y, s.x - o.x), kiirus: k.lk || 12, otsib: 4, siht: s, ulatus: k.ulatus + 4, kes: o, tabas: (S2, q) => { S2._kaasTabas(o, q); } }); } else if (S.d(o, s) - s.r - o.r < k.ulatus + .7) S._kaasTabas(o, s); }); } else if (k.tants) this.tiirle(o, s, k.ulatus * .8 + s.r + o.r, .5); } else this.astu(o, s.x, s.y, 1); return;
    }
    const a = (o.id % 7) / 7 * TAU, r = 1.7 + (o.id % 3) * .4; if (dm > 3) this.astu(o, me.x, me.y, dm > 6 ? 1.25 : 1); else { const x = me.x + Math.cos(a) * r, y = me.y + Math.sin(a) * r; if (H(x - o.x, y - o.y) > .7 && this.ruum.vaba(x, y, o.mask)) this.astu(o, x, y, .6); }
  },
  _kaasTabas(o, s) { const k = o.kaas, n = this.kahjusta(o, s, this.kaasKahju(o), Object.assign({ osk: k.osk || null, vap: k.vap || .6 }, k.info)); if (n > 0 && k.tabas) k.tabas(this, o, s, n); if (n > 0 && s.elu > 0 && !s.boss && s.siht === this.me && this.rnd() < (k.peibutab || .25)) { s.siht = o; s.sihtT = 2; } if (n > 0) this.konks('kaaslane', o, { siht: s, n }); return n; },
  /* ---------- Hundiraud: hoiab kinni esimese, kes peale astub ---------- */
  paneRaud(x, y, v) {
    const P = this.P, me = this.me, max = 3 + (P.kannatlik ? P.kannatlik.lisa : 0), omad = this.alad.filter(a => a.k === 'raud' && !a.kuri && !a.otsas && a.olek !== 'kinni'); while (omad.length >= max) omad.shift().otsas = 1; const p = this.ruum.lahivaba(x, y, KAIB, 4); if (!p) return null; const q = v.q || { liik: 'raud', kk: 1, kest: 1 };
    return this.ala({ k: 'raud', x: p.x, y: p.y, r: .7, kestus: (v.elu || 20) * (q.kest || 1), samm: .08, viivis: v.viivis === undefined ? .35 : v.viivis, osk: v.osk, tabas: (S, o, a) => { if (o.def && o.def.lend) return; a.olek = 'kinni'; a.tabas = null; a.kestus = a.t + v.aeg * q.kest; S.fx({ k: 'sade', x: a.x, y: a.y, z: .2, n: 10, v: 3 }); const n = S.kahjusta(me, o, S.oskKahju(q, v.k * (P.rebasekaval ? 1 + P.rebasekaval.r / 100 : 1)), { osk: v.osk, vap: 3 }); for (const w of S.lahedal(a.x, a.y, 1.7, 'kuri')) if (w !== o && !w.peidus) S.kahjusta(me, w, S.oskKahju(q, v.k * .5), { osk: v.osk, vap: 1.5, pk: .4 }); if (o.elu > 0) { S.staatus(o, 'kinni', v.aeg * (q.kestO || 1), 1, me); if (n > 0) S.staatus(o, 'veri', 4, S.dotKahju('veri', .25) * q.kk, me); } return false; } });
  },
  /* Märgitud saak suri: märk läheb edasi järgmisele */
  _markSurm(o) { const m = o.mark; o.mark = null; this.puhver('saak', 3, [['liik', 20]]); if (m.osk) delete this.me.taast[m.osk]; if (m.pauk) { const x = o.x, y = o.y; this.hiljem(.05, () => m.pauk(this, x, y)); } if (!(m.hyppeid > 0)) return; let b = null, bd = 9; for (const k of this.lahedal(o.x, o.y, 8, 'kuri')) if (!k.surnud && !k.mark && k !== o) { const d = this.d(k, o) - (k.eliit || k.boss ? 5 : 0); if (d < bd) { bd = d; b = k; } } if (b) { b.mark = { v: m.v, t: Math.max(4, m.t), osk: m.osk, hyppeid: m.hyppeid - 1, pauk: m.pauk }; this.fx({ k: 'ring', x: b.x, y: b.y, r: b.r + .4, t: .5, varv: '#ffcf5a' }); } }
};
if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(typeof window !== 'undefined' ? window : globalThis);
