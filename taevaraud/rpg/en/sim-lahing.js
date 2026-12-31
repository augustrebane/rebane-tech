/* Tehtud skriptiga rpg/inglise/tolge.js failist demo/rpg/sim-lahing.js. Ära muuda käsitsi. */
'use strict';
/* Taevaraud: lahingu reeglid (osa simulatsioonist, vt sim.js). Kahju, kaitse, täppislöök, tasakaal, staatused, puhvrid, lasud, alad, hoiatused. */
(function (G) {
const R = G.RPG = G.RPG || {}, Q = R.reeglid = R.reeglid || {};
const OSAD = R.simOsad = R.simOsad || {};
const VS = { koolnu: 'vsKoolnu', loom: 'vsLoom', olend: 'vsOlend', raud: 'vsRaud', nimetu: 'vsNimetu', unetu: 'vsUnetu' }, PI = Math.PI, TAU = PI * 2, H = Math.hypot;
const vahe = (a, b) => { let d = (b - a) % TAU; if (d > PI) d -= TAU; if (d < -PI) d += TAU; return d; };
/* Staatuste reeglid mängijale (liidese vihjetekstid) */
Q.STAATUSED = {
  uim: 'Cannot move or strike. A boss cannot be stunned, but it loses balance.', aegl: 'Moves and strikes more slowly.', jaat: 'Can do nothing and takes 20% more damage.', polet: 'Takes fire damage. Lights tar.',
  veri: 'Takes iron damage that armour does not reduce. Stacks up to five times.', myrk: 'Takes poison damage, and healing works 40% less. Stacks up to eight times.', hirm: 'Runs away and does not strike.', nork: 'Deals less damage and takes 10% more.', kinni: 'Cannot move. A dodge tears you free.'
};
const DOT = { polet: 'tuli', veri: 'raud', myrk: 'myrk' }, KUHI = { polet: 1, veri: 5, myrk: 8 };
const PROC = [['uim', 'uim', .7], ['aegl', 'aegl', 2.5], ['jaat', 'jaat', 1.2], ['polet', 'polet', 4], ['veri', 'veri', 4], ['myrgi', 'myrk', 5]];
const LASUVALGUS = { tulekera: { r: 4, v: [1, .55, .2], h: 1 }, jaanool: { r: 2.5, v: [.45, .75, 1], h: 1 }, pikne: { r: 3, v: [1, .9, .5], h: 1 }, hing: { r: 2.5, v: [.7, .6, 1], h: 1 }, myrk: { r: 2, v: [.5, .9, .3], h: 1 }, kild: { r: 2, v: [1, .4, .2], h: 1 } };

OSAD.lahing = {
  /* ---------- Kujud: { kuju: 'ring'|'koonus'|'riba', x, y, r, r0 (rõnga auk), suund, nurk, l, w }. Nurgad radiaanides. ---------- */
  sees(h, x, y, r) {
    const dx = x - h.x, dy = y - h.y; r *= .6;
    if (h.kuju === 'riba') { const c = Math.cos(h.suund), s = Math.sin(h.suund), u = dx * c + dy * s, v = dy * c - dx * s; return u > -r && u < h.l + r && Math.abs(v) < h.w / 2 + r; }
    const d = Math.sqrt(dx * dx + dy * dy); if (d > h.r + r) return false; if (h.r0 && d < h.r0 - r) return false; if (h.augud) for (const a of h.augud) if (H(x - a.x, y - a.y) < a.r) return false;
    if (h.kuju === 'koonus') { if (d < .35) return true; return Math.abs(vahe(h.suund, Math.atan2(dy, dx))) <= h.nurk / 2 + Math.asin(Math.min(1, r / d)); }
    return true;
  },
  /* Hoiatus: kuju, mis lööb t sekundi pärast. vaike = 1: maas märki ei ole, ainult löögi eelaeg. Tagastab ohu, mida saab tühistada. */
  oht(h) {
    h.id = this._id++; h.kogu = h.t; this.ohud.push(h);
    if (!h.vaike) { const f = { k: h.kuju, id: h.id, x: h.x, y: h.y, t: h.t, varv: h.varv || (h.kes && h.kes.kes === 'kuri' ? '#ff5a3c' : '#ffd27a') }; if (h.kuju === 'riba') { f.suund = h.suund; f.l = h.l; f.w = h.w; } else { f.r = h.r; if (h.r0) f.r0 = h.r0; if (h.augud) f.augud = h.augud; if (h.kuju === 'koonus') { f.suund = h.suund; f.nurk = h.nurk; } } this.fx(f); }
    return h;
  },
  tyhistaOht(h) { if (!h) return; const i = this.ohud.indexOf(h); if (i >= 0) { this.ohud.splice(i, 1); if (!h.vaike) this.fx({ k: 'stopp', id: h.id, x: h.x, y: h.y }); } },
  /* Kõik kes vastased, kes on kujus sees */
  sihidKujus(kes, h) {
    const v = [], ulatus = h.kuju === 'riba' ? h.l : h.r;
    if (kes && kes.kes === 'kuri') { for (const o of this.sobrad) if (!o.surnud && !o.eiTaba && this.sees(h, o.x, o.y, o.r)) v.push(o); }
    else for (const o of this.lahedal(h.x, h.y, ulatus + .5, 'kuri')) if (this.sees(h, o.x, o.y, o.r / .6)) v.push(o);
    return v;
  },
  /* Lööb kõiki kujus. kahju: arvud liigi kaupa või funktsioon(olend). Tagastab tabatud olendid. */
  lyoKuju(kes, h, kahju, info) {
    const v = this.sihidKujus(kes, h), t = []; info = info || {}; if (this.koos) this.koos.look(kes, h, kahju, info);
    for (const o of v) {
      if (!info.labiSeina && !this.ruum.naeb(h.x, h.y, o.x, o.y) && !(kes && this.ruum.naeb(kes.x, kes.y, o.x, o.y))) continue;
      const n = kahju ? this.kahjusta(kes, o, typeof kahju === 'function' ? kahju(o) : kahju, Object.assign({}, info)) : 0; if (!(n > 0) && !info.alati && kahju) continue; t.push(o); if (!(o.elu > 0)) continue;
      if (info.touge && !(info.tuul && o.kannab)) { const a = h.kuju === 'ring' || info.keskelt || h.suund === undefined ? Math.atan2(o.y - h.y, o.x - h.x) : h.suund; this.touka(o, Math.cos(a), Math.sin(a), info.touge); }
      if (info.staatus) for (const s of info.staatus) this.staatus(o, s[0], s[1], s[2], kes);
    }
    if (kahju && !(kes && kes.kes === 'kuri')) for (const b of this.purus()) if (!b.peidus && this.sees(h, b.x, b.y, (b.r || .5) / .6)) { if (b.kuju) { this._kujuLook(b, typeof kahju === 'function' ? kahju(b) : kahju); continue; } this.lyoObj(b, typeof kahju === 'function' ? kahju(b) : kahju, info); t.push(b); }
    return t;
  },
  /* ---------- Kahju ---------- */
  veereta(d) { return d[0] + (d[1] - d[0]) * this.rnd(); },
  /* Juhuslik relvalöögi kahju liigi kaupa */
  relvakahju(korda) { const A = this.A, v = {}; korda = korda === undefined ? 1 : korda; for (const l in A.kahju) v[l] = this.veereta(A.kahju[l]) * korda; return v; },
  /* Oskuse kahju: protsent relva kahjust sekundis; q on Q.oskP tulemus */
  oskKahju(q, protsent) {
    const A = this.A, p = protsent / 100 * q.kk, v = {}; if (q.liik === 'raud') { for (const l in A.oalus) v[l] = this.veereta(A.oalus[l]) * A.kord[l] * p; return v; }
    let s = 0; for (const l in A.oalus) s += this.veereta(A.oalus[l]); v[q.liik] = s * A.kord[q.liik] * p; return v;
  },
  /* Koletise kahju: kordaja löögi kohta, liik on nimi või jaotus { raud: .5, tuli: .5 } */
  kolKahju(o, korda, liik) { const n = o.kahju * korda * (.92 + .16 * this.rnd()) * (this.hulk > 1 ? R.reeglid.hulgaKahju(this.hulk) : 1); if (!liik || typeof liik === 'string') return { [liik || 'raud']: n }; const v = {}; for (const l in liik) v[l] = n * liik[l]; return v; },
  /* kes → siht. info: { osk, krit (true = kindel täppislöök, false = ei ole), korda, dot, pk (tabamuse kaal 0–1 lisamõjude jaoks), vap, kaugus, lask, kritL, kaugelt } */
  kahjusta(kes, siht, kahju, info) {
    if (!siht || siht.surnud || !(siht.elu > 0) || siht.kes === 'npc' || !kahju) return 0; info = info || {};
    if (siht === this.me) return this._saan(kes, kahju, info); if (siht.kes === 'sober') return this.koos ? this.koos.sobrale(kes, kahju, info, siht) : 0;
    if (siht.puutumatu > 0 || siht.peidus) { if (!info.dot) this.teata({ k: 'mooda', x: siht.x, y: siht.y, z: 1.2, siht: siht.id }); return 0; }
    const me = this.me, A = this.A, m = A.m, P = this.P, minult = kes === me, oma = minult || !!(kes && kes.kes === 'kaaslane'), st = siht.st, d = siht.def || {}, otse = !info.dot;
    let k = info.korda === undefined ? 1 : info.korda, krit = false;
    if (minult && siht.kes === 'kuri') {
      let v = m[VS[siht.liik]] || 0; if (siht.boss) v += m.vsBoss; else if (siht.eliit) v += m.vsEliit; if (P.jaljekytt && (siht.boss || siht.eliit)) v += P.jaljekytt.k; k *= 1 + v / 100;
      if (P.kannatlik && (st.kinni > 0 || st.uim > 0 || st.jaat > 0)) k *= 1 + P.kannatlik.k / 100;
      if (P.kylmveri && (st.aegl > 0 || st.jaat > 0)) k *= 1 + P.kylmveri.k / 100;
      if (P.kitsasvarav) k *= 1 + Math.min(6, this.umber(4.5)) * P.kitsasvarav.l / 100;
      if (P.verejanu) k *= 1 + P.verejanu.k / 100 * R.piira((1 - me.elu / me.eluMax) / .75, 0, 1);
      if (otse && siht.unes > this.aeg && info.osk !== 'eri') { siht.unes = 0; krit = true; k *= A.kritk / 100; }      // Õhtupaugu uinutatu
      else if (otse && (info.krit === true || info.krit === 1 || (info.krit !== false && this.rnd() * 100 < A.krit + (info.kritL || 0)))) { krit = true; k *= A.kritk / 100; }
    } else if (oma && !minult) { k *= 1 + m.kaaslK / 100; if (A.kaasUim > 0 && st.uim > 0) k *= 1 + A.kaasUim / 100; }      // Köstri käsikell
    if (oma && siht.mark) k *= 1 + siht.mark.v / 100;
    if (st.jaat > 0) k *= 1.2; if (st.nork > 0) k *= 1.1; if (siht.murtud > 0) k *= 1.3;
    if (kes && kes.st && kes.st.nork > 0) k *= 1 - (kes.stt.nork ? kes.stt.nork.v : .25);
    const nukk = siht.nukk; if (!nukk) { if (d.kaitseb) k *= d.kaitseb(this, siht, kes, kahju, info); for (const l of siht.lisa) if (l.kaitseb) k *= l.kaitseb(this, siht, kes, kahju, info); }
    if (siht.lendT > this.aeg) k *= R.tuul.HOOL; if (siht.kaitstud > 0) k *= .5; if (this._piirS) { if (oma) k *= me.piirM; else if (otse && kes && kes.piirD) k *= kes.piirD; }      // õnnetus ja piir (sim-piir.js)
    // kaitse ja vastupanu
    let n = 0, liik = 'raud', sv = -1, toor = 'raud', tv = -1; const C = Q.KOVER.C(kes && kes.tase ? kes.tase : this.tase), kv = Math.max(0, siht.kaitse * (1 - (siht.lahti ? siht.lahti.v : 0)));
    for (const l in kahju) { let v = kahju[l]; if (!(v > 0)) continue; v *= k; if (v > tv) { tv = v; toor = l; } if (l === 'raud') { if (info.dot !== 'veri') v *= 1 - kv / (kv + C); } else v *= 1 - (siht.vastu[l] || 0) / 100; if (v > sv) { sv = v; liik = l; } n += v; }
    if (!(n > 0) || !isFinite(n)) return 0;
    if (siht.surematu && siht.elu - n < 1) n = Math.max(0, siht.elu - 1);
    const enne = siht.elu; siht.elu -= n; if (nukk) { this.koos.loin(siht, n, liik, krit, info); if (siht.elu < .5) siht.elu = .5; } siht.saiT = this.aeg; if (siht.kes === 'kuri' && !siht.arkvel) this.arata(siht, kes);
    this.teata({ k: 'tabas', x: siht.x, y: siht.y, z: siht.z + 1.3 * siht.m, n, krit, liik, toor, kes: kes ? kes.id : 0, siht: siht.id, minule: false, dot: info.dot ? 1 : 0, osk: info.osk || null });
    const pk = info.pk === undefined ? 1 : info.pk, inf = { n, liik, krit: krit ? 1 : 0, osk: info.osk || null, enne, kaugus: info.kaugus || 0, lask: info.lask || 0, dot: info.dot || 0, ala: info.ala || 0, lyok: info.lyok || 0 };
    if (otse) {
      if (kahju.kylm > 0 && oma && siht.elu > 0 && !(st.jaat > 0)) this.staatus(siht, 'aegl', 1.5, .2, kes);
      if (minult) {
        if (m.eluI) this.ravi(Math.min(me.eluMax * .04, n * m.eluI / 100), 1); if (m.eluL) this.ravi(m.eluL * pk, 1); if (m.vagiL) this.vagi(m.vagiL * pk);
        if (siht.elu > 0) for (const q of PROC) if (m[q[0]] > 0 && this.rnd() * 100 < m[q[0]] * pk) this.staatus(siht, q[1], q[2], q[1] === 'aegl' ? .35 : DOT[q[1]] ? this.dotKahju(q[1], .3) : undefined, me);
      }
      if (siht.elu > 0) this._vap(siht, (info.vap === undefined ? 1 : info.vap) * (kahju.pikne > 0 ? 1.4 : 1), kes);
      if (!nukk) { if (siht.elu > 0 && d.sai) d.sai(this, siht, kes, inf); for (const l of siht.lisa) if (siht.elu > 0 && l.sai) l.sai(this, siht, kes, inf); }
      if (minult && siht.kes === 'kuri') { this.konks('tabas', siht, inf); if (krit) this.konks('krit', siht, inf); }
    }
    if (minult && P.kuhilas && (siht.eliit || siht.boss)) { const osa = Math.floor(enne / siht.eluMax * 10) - Math.floor(Math.max(0, siht.elu) / siht.eluMax * 10); if (osa > 0 && siht.elu > 0) this.vihk(osa); }
    if (siht.elu <= 0 && !siht.surnud) this._sure(siht, kes, inf);
    return n;
  },
  /* Kahju kangelasele */
  _saan(kes, kahju, info) {
    const me = this.me, A = this.A, m = A.m, P = this.P, otse = !info.dot; if (me.surnud || this.jumal) return 0;
    if (me.puutumatu > 0 && !info.alati) {
      if (otse) { const t = me.poikeT > 0 && !me.tapne; this.teata({ k: 'mooda', x: me.x, y: me.y, z: 1.6, siht: me.id, minule: true, tapne: t ? 1 : 0 }); if (t) { me.tapne = 1; this.puhver('tapne', 2.5, [['kahjup', 30], ['krit', 15]]); this.vagi(8); this.ripost(); this.fx({ k: 'laine', x: me.x, y: me.y, r: 1.4, varv: '#ffe9a8', t: .3 }); } }
      return 0;
    }
    let k = (info.korda === undefined ? 1 : info.korda) * (this.leebe || 1) * Q.algaja(this.K), torje = 0;      // leebe: seade „Võitlus" (mang.js)
    if (otse && !info.alati) {
      if (this.rnd() * 100 < A.vaist || (kes && kes.moodub > 0 && this.rnd() < kes.moodub)) { this.teata({ k: 'mooda', x: me.x, y: me.y, z: 1.6, siht: me.id, minule: true, tapne: 0 }); return 0; }
      if (!info.torjumatu && this.rnd() * 100 < A.blokk) { torje = 1; k *= .25; }
    }
    if (kes && kes.st && kes.st.nork > 0) k *= 1 - (kes.stt.nork ? kes.stt.nork.v : .25);
    if (me.st.nork > 0) k *= 1.1; if (me.st.jaat > 0) k *= 1.2; if (otse && kes && kes.piirD) k *= kes.piirD; if (me.lendT > this.aeg) k *= R.tuul.HOOL_MINA;      // iil kandis (sim-tuul.js)
    if (P.kitsasvarav) k *= 1 - Math.min(6, this.umber(4.5)) * P.kitsasvarav.k / 100;
    if (me.tegu) { if (me.tegu.vahem) k *= 1 - me.tegu.vahem; if (P.raskekasi && A.kasi === 2) k *= 1 - P.raskekasi.v / 100; } if (kes && kes !== me) { if (P.teravsilm && otse && (kes.x - me.x) * (kes.x - me.x) + (kes.y - me.y) * (kes.y - me.y) > 20) k *= 1 - P.teravsilm.v / 100; if (P.hooguvsyda && kes.st && kes.st.polet > 0) k *= 1 - P.hooguvsyda.v / 100; }
    k *= 1 - A.vahem / 100; if (me.haavatav > 0) k *= 1 + me.haavatav / 100;
    let n = 0, liik = 'raud', sv = -1; const C = Q.KOVER.C(kes && kes.tase ? kes.tase : this.tase);
    for (const l in kahju) { let v = kahju[l]; if (!(v > 0)) continue; v *= k; if (l === 'raud') { if (info.dot !== 'veri') v *= 1 - Math.min(.75, A.kaitse / (A.kaitse + C)); } else v *= 1 - (A.vastu[l] || 0) / 100; if (v > sv) { sv = v; liik = l; } n += v; }
    if (!(n > 0) || !isFinite(n)) return 0;
    // kaitsekestad
    if (me.kest) { const q = me.kest, a = Math.min(q.n, n); q.n -= a; n -= a; me.saiT = this.aeg; if (q.n <= 0) { me.kest = null; if (q.purunes) q.purunes(this); } }
    if (me.peegel && n > 0) { const q = me.peegel, v = Math.min(n * q.osa, me.vagi * q.suhe); me.vagi -= v / q.suhe; n -= v; q.n = (q.n || 0) + v; if (me.vagi < 1 || q.n >= q.max) { me.peegel = null; if (q.purunes) q.purunes(this); } }
    const inf = { n, liik, torje, surmav: n >= me.elu ? 1 : 0, dot: info.dot || 0, osk: info.osk || null, kaugelt: info.kaugelt || 0 }; if (n > 0) this.konks('sai', kes, inf); n = inf.n; if (torje) this._torje(kes); if (!(n > 0)) return 0;
    if (n >= me.elu && P.viimnejoud && !(me.cd.viimnejoud > 0)) { me.cd.viimnejoud = 60; n = Math.max(0, me.elu - 1); me.puutumatu = Math.max(me.puutumatu, 2); this.hiljem(0, () => this.ravi(me.eluMax * P.viimnejoud.k / 100)); this.teata({ k: 'teade', tekst: 'Last strength!' }); this.fx({ k: 'kilp', id: me.id, t: 2, varv: '#ffd27a' }); this.fx({ k: 'valge', v: .4 }); }
    me.elu -= n; me.saiT = this.aeg; this.saadud += n;
    this.teata({ k: 'tabas', x: me.x, y: me.y, z: 1.5, n, krit: false, liik, kes: kes ? kes.id : 0, siht: me.id, minule: true, dot: info.dot ? 1 : 0, torje });
    if (otse) {
      if (kes && kes.kes === 'kuri' && kes.elu > 0) {
        if (!info.kaugelt) { const o = m.okas * (me.okkad ? me.okkad.kord : 1) + (me.okkad ? me.okkad.n : 0); if (o > 0) this.kahjusta(me, kes, { raud: o }, { osk: 'okas', krit: false, pk: 0, vap: 0 }); }
        for (const l of kes.lisa) if (l.tabas) l.tabas(this, kes, me, inf); if (kes.def && kes.def.tabas) kes.def.tabas(this, kes, me, inf);
      }
      const osa = n / me.eluMax; if (osa > .12) this.fx({ k: 'raputus', v: Math.min(1, osa * 1.6) }); if (me.kannab && osa > R.piir.HOOP) this.paneKuju(me, kes ? Math.atan2(me.y - kes.y, me.x - kes.x) : me.suund, .9);
      if (osa > .22 && !(me.kindel > 0) && !me.kest && this.aeg > me.vigaT) { me.vigaT = this.aeg + 1.4; if (me.tegu && !me.tegu.tehtud && !me.tegu.kindel) this._katkesta(me); me.viga = .22; if (!me.tegu) this._anim(me, 'viga', 0, .22); }
    }
    if (me.elu <= 0) { me.elu = 0; this._mSurm(kes); }
    return n;
  },
  /* Mitu vastast on ümberringi (boss loeb kolme, eliit kahe eest) */
  umber(r) { const me = this.me; let n = 0; for (const o of this.kurjad) if (!o.surnud && o.arkvel && !o.peidus && (o.x - me.x) * (o.x - me.x) + (o.y - me.y) * (o.y - me.y) < (r + o.r) * (r + o.r)) n += o.boss ? 3 : o.eliit ? 2 : 1; return n; },
  _torje(kes) { const me = this.me; this.teata({ k: 'torje', x: me.x, y: me.y, z: 1.3, id: me.id, kes: kes ? kes.id : 0 }); this.fx({ k: 'sade', x: me.x + Math.cos(me.suund) * .4, y: me.y + Math.sin(me.suund) * .4, z: 1.2, n: 8, v: 3 }); this.ripost(); },
  /* Pärast põiget või tõrjet: mõõga vastulöök */
  ripost() { this.me.ripost = 1.8; },
  /* Tasakaal: tavalise vastase paneb piisavalt raske löök võpatama ja katkestab tema löögi; bossil ja eliidil koguneb tasakaalutus kuni murdumiseni. */
  _vap(o, v, kes) {
    if (!(v > 0) || !o.def) return; if (o.nukk) { this.koos.vap(o, v); return; } const d = o.def;
    if (o.vapMax) {
      if (o.murtud > 0) return; o.vap += v; o.vapT = this.aeg; if (o.vap < o.vapMax) return;
      o.vap = 0; o.vapMax *= 1.3; this.murra(o, o.boss ? 3 : 2); return;
    }
    if (v >= (d.kindel || 1) && this.aeg > o.vigaT) { o.vigaT = this.aeg + 1.25; o.viga = .24; if (o.tegu && !(o.tegu.kindel && !o.tegu.tehtud)) this._katkesta(o); if (!o.tegu) this._anim(o, 'viga', 0, .24); }
  },
  /* Boss või eliit kaotab tasakaalu: ei saa midagi teha ja saab 30% rohkem kahju */
  murra(o, kestus) { if (o.nukk) return; o.murtud = kestus; o.st.uim = kestus; o.stt.uim = { v: 1, n: 1 }; this._katkesta(o, 1); this.teata({ k: 'murdus', id: o.id, x: o.x, y: o.y }); this.teata({ k: 'st', siht: o.id, st: 'uim' }); this.fx({ k: 'laine', x: o.x, y: o.y, r: 2.6, varv: '#ffe08a', t: .5 }); this.fx({ k: 'raputus', v: .5 }); if (o.def.murdus) o.def.murdus(this, o); },
  /* ---------- Staatused. o.st[id] = kestab veel sekundeid, o.stt[id] = { v: tugevus või kahju sekundis, n: kuhjumine } ---------- */
  dotKahju(id, osa) { const A = this.A, l = DOT[id] || id; let s = 0; for (const x in A.oalus) s += (A.oalus[x][0] + A.oalus[x][1]) / 2; return s * A.kord[l] * osa; },
  staatus(siht, id, kestus, tugevus, kes) {
    if (!siht || !siht.st || siht.surnud || !(siht.elu > 0) || !(kestus > 0) || !R.STAATUSED[id]) return false; const mina = siht === this.me, st = siht.st, stt = siht.stt;
    if ((siht.puutumatu > 0 || siht.peidus) && !(DOT[id] && !mina)) return false; if (siht.immuun && siht.immuun[id]) return false; if (mina && this.jumal) return false;
    if (kes === this.me) kestus *= R.piira(1 + this.A.m.kestus / 100, .3, 3); if (siht.nukk) return this.koos.staatus(siht, id, kestus, tugevus, kes);
    if (mina) {
      if (this.konks('staatus', id, kestus, tugevus, kes) === false) return false;
      if (id === 'uim' || id === 'jaat' || id === 'hirm') { if (this.aeg < siht.ccT || siht.kindel > 0 || (siht.kest && siht.kest.kindel)) return false; kestus = Math.min(kestus, 1.4); siht.ccT = this.aeg + kestus + 2.2; } if (id === 'kinni' && siht.kindel > 0) return false;
    } else if (siht.boss) {
      if (id === 'uim') { this._vap(siht, kestus * 4, kes); return true; } if (id === 'hirm') { this._vap(siht, 2, kes); return true; }
      if (id === 'jaat') { this._vap(siht, kestus * 2, kes); id = 'aegl'; tugevus = .3; } else if (id === 'kinni') { this._vap(siht, kestus * 1.5, kes); id = 'aegl'; tugevus = .25; } else if (id === 'aegl') tugevus = Math.min(.3, tugevus || .3);
    } else if (id === 'uim' || id === 'jaat' || id === 'kinni' || id === 'hirm') {
      if (siht.def && siht.def.paigal && id === 'kinni') return false; if (siht.eliit) kestus *= siht.eliit > 1 ? .6 : .8; if (this.aeg > siht.ccT) siht.ccN = 0; kestus *= Math.max(.35, 1 - siht.ccN * .22); siht.ccN++; siht.ccT = this.aeg + kestus + 7;
    }
    if (DOT[id]) {
      const s = stt[id], v = tugevus > 0 ? tugevus : siht.eluMax * .02;
      if (!(st[id] > 0) || !s) stt[id] = { v, n: 1, a: 0, kes }; else { if (KUHI[id] > s.n) { s.n++; s.v += v; } else s.v = Math.max(s.v, v * s.n); s.kes = kes; }
    } else { const v = tugevus === undefined || tugevus === null ? { aegl: .35, nork: .25 }[id] || 1 : tugevus; if (st[id] > 0 && stt[id]) stt[id].v = Math.max(stt[id].v, v); else stt[id] = { v, n: 1, kes }; }
    const uus = !(st[id] > 0); st[id] = Math.max(st[id] || 0, kestus); if (uus) this.teata({ k: 'st', siht: siht.id, st: id });
    if ((id === 'uim' || id === 'jaat' || id === 'hirm') && siht.tegu && !siht.tegu.kindel) this._katkesta(siht);
    return true;
  },
  _staatused(o, dt) {
    const st = o.st, stt = o.stt;
    for (const id in st) {
      if (!(st[id] > 0)) { delete st[id]; delete stt[id]; continue; } st[id] -= dt;
      const l = DOT[id], s = stt[id]; if (l && s) { s.a = (s.a || 0) + dt; if (s.a >= .5 || st[id] <= 0) { const a = Math.min(.5, s.a); s.a = 0; this.kahjusta(s.kes && s.kes.kes === 'kaaslane' ? this.me : s.kes, o, { [l]: s.v * a }, { dot: id, krit: false, torjumatu: 1 }); if (o.surnud) return; } }
      if (!(st[id] > 0)) { delete st[id]; delete stt[id]; }
    }
  },
  /* Liikumise ja löögi kiirus staatuste järgi */
  _aegl(o) { return o.st.aegl > 0 ? 1 - R.piira(o.stt.aegl ? o.stt.aegl.v : .35, 0, .8) : 1; },
  vabane(o, id) { delete o.st[id]; delete o.stt[id]; },
  /* Tõuge: jõud on algkiirus m/s (8 lükkab umbes meetri), raskem olend liigub vähem */
  touka(o, dx, dy, joud) {
    if (!o || o.surnud || !isFinite(dx) || !isFinite(dy) || !isFinite(joud) || o.boss || (o.def && o.def.paigal)) return; if (o.nukk) { this.koos.touge(o, dx, dy, joud); return; } const d = Math.hypot(dx, dy); if (!(d > 1e-6)) return;
    if (o === this.me && (o.kindel > 0 || (o.kest && o.kest.kindel) || (this.A.m && this.A.m.tuulekindel > 0))) return; const k = joud / (o.kaal || 1); o.vx += dx / d * k; o.vy += dy / d * k; const v = Math.hypot(o.vx, o.vy); if (v > 26) { o.vx *= 26 / v; o.vy *= 26 / v; }
  },
  /* ---------- Elu, vägi, puhvrid ---------- */
  ravi(n, vaikne) {
    const me = this.me; if (me.surnud || !(n > 0)) return 0; if (me.st.myrk > 0) n *= .6; const a = Math.min(n, Math.max(0, me.eluMax - me.elu)), yle = n - a; me.elu += a; this.ravitud += a;
    if (!vaikne && a >= 1) this.teata({ k: 'ravi', n: a, x: me.x, y: me.y }); if (yle > 0) this.konks('ravi', a, yle); return a;
  },
  vagi(n) { const me = this.me; if (me.surnud || !isFinite(n)) return 0; const e = me.vagi; me.vagi = R.piira(me.vagi + n, 0, me.vagiMax); return me.vagi - e; },
  /* Puhver: ajutised omadused. o: { n: mitu kihti lisada, max, sea: täpne kihtide arv, lopp(S), nimi }. kestus 0 võtab puhvri maha. */
  puhver(id, kestus, modid, o) {
    o = o || {}; let p = null; for (const q of this.puhvrid) if (q.id === id) p = q;
    if (!(kestus > 0)) { if (p) { this.puhvrid.splice(this.puhvrid.indexOf(p), 1); this._vaja = 1; } return null; }
    const max = o.max || 1; if (!p) { p = { id, t: kestus, kestus, n: 0, max, modid: modid || [], lopp: null, nimi: o.nimi || (Q.PUHVRID[id] || {}).n || '' }; this.puhvrid.push(p); this._vaja = 1; }
    const n = R.piira(o.sea !== undefined ? o.sea : p.n + (o.n || 1), 1, max); if (n !== p.n || (modid && modid !== p.modid && String(modid) !== String(p.modid))) this._vaja = 1;
    p.n = n; p.max = max; p.t = kestus; p.kestus = kestus; if (modid) p.modid = modid; if (o.lopp) p.lopp = o.lopp; return p;
  },
  puhvriN(id) { for (const q of this.puhvrid) if (q.id === id) return q.n; return 0; },
  _puhvrid(dt) { for (let i = this.puhvrid.length - 1; i >= 0; i--) { const p = this.puhvrid[i]; if (!p) continue; p.t -= dt; if (p.t <= 0) { this.puhvrid.splice(i, 1); this._vaja = 1; if (p.lopp) p.lopp(this); } } },
  /* ---------- Lasud ----------
     v: { k, x, y, z, suund, kiirus, kahju (arvud või funktsioon(las, siht)), labi, r, elu (sekundeid), ulatus (m), kes, osk, info, tabas(S, siht, las) → false = lendab edasi, lopp(S, las, põhjus), otsib (rad/s), samm(S, las, dt), lab (läbi seina) } */
  lase(v) {
    if (!v || !isFinite(v.x) || !isFinite(v.y) || !isFinite(v.suund)) return null; if (this.lasud.length > 400) this.lasud[0].surnud = 1; const k = v.kiirus > 0 ? v.kiirus : 14;
    const l = { id: this._id++, asi: v.asi || (v.k === 'puusark' ? 'puusark' : v.k === 'veskikivi' ? 'veerekivi' : null), k: v.k || 'nool', x: v.x, y: v.y, z: v.z === undefined ? .95 : v.z, vx: Math.cos(v.suund) * k, vy: Math.sin(v.suund) * k, vz: 0, suund: v.suund, r: v.r || .16, kes: v.kes || this.me, valgus: v.valgus || LASUVALGUS[v.k] || null, osk: v.osk || null, kiirus: k, kahju: v.kahju || null, labi: v.labi || 0, elu: v.elu || (v.ulatus || 16) / k, info: v.info || null, tabas: v.tabas || null, lopp: v.lopp || null, samm: v.samm || null, otsib: v.otsib || 0, lab: v.lab || 0, lend: 0, tabatud: [], siht: v.siht || null, kuri: 0, surnud: 0, eiTaba: v.eiTaba || 0, rida: v.rida || 0, andmed: v.andmed };
    l.kuri = l.kes && l.kes.kes === 'kuri' ? 1 : 0; l.pilt = v.pilt || 0; this.lasud.push(l); if (this.koos) this.koos.lask(l, v); if (v.jalg) this.fx({ k: 'jalg', id: l.id, varv: v.jalg }); return l;
  },
  _lasud(dt) {
    const L = this.lasud; let n = 0;
    for (let i = 0; i < L.length; i++) {
      const l = L[i]; let otsas = l.surnud ? 1 : 0;
      if (!otsas) {
        l.elu -= dt; if (l.samm) l.samm(this, l, dt);
        if (l.otsib) { let s = l.siht; if (!s || s.surnud) { s = l.kuri ? (this.me.surnud ? null : this.me) : this.lahim(l.x, l.y, 7, 'kuri', l.tabatud); l.siht = s; } if (s) { const a = Math.atan2(s.y - l.y, s.x - l.x), dd = vahe(l.suund, a); l.suund += R.piira(dd, -l.otsib * dt, l.otsib * dt); } }
        l.vx = Math.cos(l.suund) * l.kiirus; l.vy = Math.sin(l.suund) * l.kiirus;
        const x0 = l.x, y0 = l.y; let x1 = x0 + l.vx * dt, y1 = y0 + l.vy * dt;
        if (!l.lab && !this.ruum.kiir(x0, y0, x1, y1, 2)) { const d = this.ruum.pikkus(x0, y0, l.suund, l.kiirus * dt + .2, 2); x1 = x0 + Math.cos(l.suund) * d; y1 = y0 + Math.sin(l.suund) * d; otsas = 2; }
        l.z += l.vz * dt; l.lend += l.kiirus * dt; l.x = x1; l.y = y1;
        if (this._lasuTabamus(l, x0, y0, x1, y1)) otsas = 3; else if (l.elu <= 0 || l.surnud) otsas = otsas || 1;
        if (otsas) { l.surnud = 1; if (l.lopp) l.lopp(this, l, otsas === 2 ? 'sein' : otsas === 3 ? 'tabas' : 'aeg'); else if (otsas === 2) this.fx({ k: 'sade', x: l.x, y: l.y, z: l.z, n: 4, v: 2 }); }
      }
      if (!otsas) L[n++] = l;
    }
    L.length = n;
  },
  _lasuTabamus(l, x0, y0, x1, y1) {
    if (l.eiTaba) return false; if (l.pilt) { for (const o of this.lahedal((x0 + x1) / 2, (y0 + y1) / 2, l.r + H(x1 - x0, y1 - y0) / 2, 'kuri')) if (!o.peidus && !l.tabatud.includes(o.id)) { l.tabatud.push(o.id); if (--l.labi < 0) return true; } return false; }      // sõbra lask: siin ainult pilt
    const dx = x1 - x0, dy = y1 - y0, q = dx * dx + dy * dy; let nimekiri;
    if (l.kuri) nimekiri = this.sobrad; else { nimekiri = this.lahedal((x0 + x1) / 2, (y0 + y1) / 2, Math.sqrt(q) / 2 + l.r + .2, 'kuri'); if (nimekiri.length > 1) nimekiri.sort((a, b) => (a.x - b.x) * dx + (a.y - b.y) * dy); }
    for (const o of nimekiri) {
      if (o.surnud || o.peidus || o.eiTaba || l.tabatud.includes(o.id) || (l.rida && o._rida === l.rida)) continue; let t = q > 0 ? ((o.x - x0) * dx + (o.y - y0) * dy) / q : 0; t = t < 0 ? 0 : t > 1 ? 1 : t; const ex = o.x - x0 - dx * t, ey = o.y - y0 - dy * t, rr = l.r + o.r * (l.kuri ? .75 : 1.05); if (ex * ex + ey * ey > rr * rr) continue;
      if (!l.kuri && o.def && o.def.peegeldab && o.def.peegeldab(this, o, l)) return false;
      l.tabatud.push(o.id); l.x = x0 + dx * t; l.y = y0 + dy * t; if (l.rida) o._rida = l.rida;               // ühest lehvikust tabab üks
      if (l.tabas) { if (l.tabas(this, o, l) === false) continue; }
      else if (l.kahju) { const info = Object.assign({ osk: l.osk, kaugus: l.lend, lask: l.id, kaugelt: 1 }, l.info); this.kahjusta(l.kes, o, typeof l.kahju === 'function' ? l.kahju(l, o) : l.kahju, info); if (o.elu > 0) { if (info.touge) this.touka(o, l.vx, l.vy, info.touge); if (info.staatus) for (const s of info.staatus) this.staatus(o, s[0], s[1], s[2], l.kes); } }
      if (!l.kuri) for (const b of this.purus()) if (b.plahvatab && H(b.x - l.x, b.y - l.y) < 1.1) { this.lyoObj(b, { tuli: 1 }, {}); break; }
      if (l.surnud) return true; if (l.labi > 0) { l.labi--; l.x = x1; l.y = y1; continue; } return true;
    }
    if (!l.kuri) for (const b of this.purus()) if (!b.peidus && !l.tabatud.includes(b.id)) { const ex = b.x - l.x, ey = b.y - l.y, rr = l.r + (b.r || .5) + .15; if (ex * ex + ey * ey < rr * rr) { l.tabatud.push(b.id); if (b.kuju) { this._kujuLook(b, l.kahju ? (typeof l.kahju === 'function' ? l.kahju(l, b) : l.kahju) : this.relvakahju(1)); continue; } this.lyoObj(b, l.kahju ? (typeof l.kahju === 'function' ? l.kahju(l, b) : l.kahju) : this.relvakahju(1), l.info || {}, l); if (l.labi > 0) { l.labi--; continue; } return true; } }
    return false;
  },
  /* ---------- Alad maas ----------
     v: { k, x, y, r, kestus, kahju, samm (s), kes, osk, jalgib (olend), staatus: [[id, kestus, tugevus]], tabas(S, siht, ala), igal(S, ala), lopp(S, ala), viivis, syttib(S, ala, kes) } */
  ala(v) {
    if (!v || !isFinite(v.x) || !isFinite(v.y)) return null; if (this.alad.length > 90) { const q = this.alad.find(z => z.kuri && !z.otsas) || this.alad[0]; q.otsas = 1; }
    const a = { id: this._id++, k: v.k || 'tuli', x: v.x, y: v.y, r: v.r || 1.5, t: 0, kestus: v.kestus || 3, kuri: v.kes && v.kes.kes === 'kuri' ? 1 : 0, kes: v.kes || this.me, kahju: v.kahju || null, samm: v.samm || .5, a: v.viivis === undefined ? 0 : -v.viivis, osk: v.osk || null, jalgib: v.jalgib || null, staatus: v.staatus || null, tabas: v.tabas || null, igal: v.igal || null, lopp: v.lopp || null, syttib: v.syttib || null, pk: v.pk === undefined ? .25 : v.pk, suund: v.suund, andmed: v.andmed || null, olek: v.olek || null, otsas: 0 };
    this.alad.push(a); if (this.koos) this.koos.ala(a, v); return a;
  },
  /* Ala ei ulatu läbi seina ega tühjuse kõrvaltuppa. Sama arvutus on pildil (toas(), mootor-fx.js): kus tuld ei ole näha, seal ta ka ei põleta. Sammas, kirst ja puu ala ei peata; keskkoha ümber jääb 0,75 m vahele, sest ala võib tekkida otse seina vastas */
  alaKatab(a, x, y) {
    const K = this.kaart, W = K.sein, dx = x - a.x, dy = y - a.y, l = H(dx, dy); if (l <= .75 || !(W || (K.sees && K.tokk))) return true;
    for (let i = 0; i < 12; i++) { const f = (.75 + (l - .75) * (i + .5) / 12) / l, X = Math.floor(a.x + dx * f), Y = Math.floor(a.y + dy * f), j = Y * K.w + X; if (X < 0 || Y < 0 || X >= K.w || Y >= K.h) continue; if ((W && W[j]) || (K.sees && K.tokk && K.tokk[j] === 4)) return false; } return true;
  },
  _alad(dt) {
    const L = this.alad; let n = 0;
    for (let i = 0; i < L.length; i++) {
      const a = L[i]; a.t += dt; if (a.jalgib) { if (a.jalgib.surnud) a.otsas = 1; a.x = a.jalgib.x; a.y = a.jalgib.y; } a.a += dt;
      if (a.a >= a.samm && !a.otsas) {
        a.a = Math.min(a.a - a.samm, a.samm); if (a.igal) a.igal(this, a);
        if (a.kahju || a.staatus || a.tabas) {
          const S = a.kuri ? this.sobrad.filter(o => !o.surnud && !o.eiTaba && this.sees({ kuju: 'ring', x: a.x, y: a.y, r: a.r }, o.x, o.y, o.r)) : this.lahedal(a.x, a.y, a.r, 'kuri');
          for (const o of S) { if (o.peidus || o.surnud || !this.alaKatab(a, o.x, o.y)) continue; if (a.tabas && a.tabas(this, o, a) === false) break; if (a.kuri && a.kahju) { const T = o.alaT || (o.alaT = {}); if (this.aeg - (T[a.k] || -9) < a.samm * .8) continue; T[a.k] = this.aeg; }       // kattuvad lombid ei liitu
            if (a.kahju && o.elu > 0) this.kahjusta(a.kes, o, typeof a.kahju === 'function' ? a.kahju(a, o) : a.kahju, { osk: a.osk, ala: 1, pk: a.pk, vap: 0, kaugelt: 1, torjumatu: 1, krit: a.kuri ? false : undefined }); if (a.staatus && o.elu > 0) for (const s of a.staatus) this.staatus(o, s[0], s[1], s[2], a.kes); }
          if (a.kahju && !a.kuri) for (const b of this.purus()) if (!b.peidus && !b.oma && H(b.x - a.x, b.y - a.y) < a.r + (b.r || .5) && this.alaKatab(a, b.x, b.y)) this.lyoObj(b, typeof a.kahju === 'function' ? a.kahju(a, b) : a.kahju, {});
        }
      }
      if (a.t >= a.kestus || a.otsas) { if (this.koos && a.t < a.kestus - .1) this.koos.alaOtsas(a); if (a.lopp && !a.otsas) { a.otsas = 1; a.lopp(this, a); } } else L[n++] = a;
    }
    L.length = n;
  },
  /* Plahvatus ringis. o: { k: liik efekti jaoks, kes, osk, touge, staatus, info, varv }. Tagastab tabatud. */
  plahvatus(x, y, r, kahju, o) {
    o = o || {}; const kes = o.kes || this.me, k = o.k || 'tuli', info = Object.assign({ osk: o.osk || null, touge: o.touge === undefined ? 3 : o.touge, keskelt: 1, staatus: o.staatus, kaugelt: 1 }, o.info);
    if (k === 'tuli') { this.fx({ k: 'leek', x, y, z: .4, r }); this.fx({ k: 'plekk', x, y, r: r * .8, l: 'polenud' }); } else if (k === 'kylm' || k === 'jaa') this.fx({ k: 'jaa', x, y, r, n: 14 }); else if (k === 'hing') this.fx({ k: 'hing', x, y, z: .4, r }); else if (k === 'myrk') this.fx({ k: 'udu', x, y, r, t: .8 }); else this.fx({ k: 'tolm', x, y, z: .2, r });
    this.fx({ k: 'laine', x, y, r, varv: o.varv || (R.KAHJU[k] || R.KAHJU.raud).varv, t: .35 }); if (r >= 2) this.fx({ k: 'raputus', v: Math.min(.7, r * .12) });
    const t = this.lyoKuju(kes, { kuju: 'ring', x, y, r }, kahju, info); if (k === 'tuli') this.syyta(x, y, r, kes); return t;
  },
  /* Tuli maas: süütab tõrva ja püssirohu */
  syyta(x, y, r, kes) {
    for (const a of this.alad) if (a.syttib && !a.olek && !a.otsas && Math.hypot(a.x - x, a.y - y) < a.r + r * .8) { a.olek = 'poleb'; a.syttib(this, a, kes); }
    for (const b of this.purus()) if (b.plahvatab && Math.hypot(b.x - x, b.y - y) < r + .5) this.lyoObj(b, { tuli: 1 }, {});
  },
  /* Purustatavad asjad (tahvel, haud, tünn): väljad elu, eluMax, r, sai(S, b, kahju), purunes(S, b) */
  purus() { return this._purus; },
  lisaObj(b) { b.id = b.id || 'o' + this._id++; if (b.elu > 0) b.eluMax = b.eluMax || b.elu; this.obj.push(b); this._purus = this.obj.filter(q => q.elu > 0); if (this.koos) this.koos.asi(b); return b; },
  votaObj(b) { const i = this.obj.indexOf(b); if (i >= 0) this.obj.splice(i, 1); this._purus = this.obj.filter(q => q.elu > 0); if (this.koos) this.koos.asiOtsas(b); },
  lyoObj(b, kahju, info, las) {
    if (!(b.elu > 0) || !kahju) return 0; if (b.kuju) return this._kujuLook(b, kahju); let n = 0; for (const l in kahju) n += kahju[l] > 0 ? kahju[l] * (info && info.korda || 1) : 0; if (b.sai) { const v = b.sai(this, b, n, info, las); if (typeof v === 'number') n = v; } if (!(n > 0)) return 0; b.elu -= n;
    this.teata({ k: 'tabas', x: b.x, y: b.y, z: 1.1, n, krit: false, liik: 'raud', kes: this.me.id, siht: b.id, minule: false, asi: 1 }); this.fx({ k: 'sade', x: b.x, y: b.y, z: .9, n: 5, v: 2 });
    if (b.elu <= 0) { b.elu = 0; b.olek = b.katki || 'katki'; this._purus = this.obj.filter(q => q.elu > 0); if (b.ruudud) this.avaRuudud(b); this.teata({ k: 'objekt', id: b.id, tegu: 'purunes', olek: b.olek, p: b.p }); if (b.purunes) b.purunes(this, b); }
    return n;
  }
};
/* Puhvrite nimed ja selgitused liidesele */
Q.PUHVRID = Object.assign(Q.PUHVRID || {}, {
  tapne: { n: 'Perfect dodge', tekst: '+30% damage and +15% critical hit chance.' }, vihk: { n: 'Sheaves', tekst: 'The tenth sheaf makes the next skill explode.' }, viha: { n: 'Rage', tekst: 'You are faster and stronger but take more damage.' }, pinge: { n: 'Tension', tekst: 'Spells in a row raise critical hit chance.' },
  tuulejalg: { n: 'Windfoot', tekst: 'Moving speeds up shooting and helps you dodge.' }, tulering: { n: 'Hot air', tekst: 'You take less damage.' }, kivinahk: { n: 'Stone skin', tekst: 'Absorbs damage but slows you down.' }, okastara: { n: 'Thorn fence', tekst: 'Attackers hurt themselves.' }, karjatus: { n: 'Bellow', tekst: 'Your armour is higher.' }, varjumine: { n: 'Hidden', tekst: 'You are not seen. The next attack is a critical hit.' },
  kouehaal: { n: 'Voice of thunder', tekst: 'Lightning strikes around you.' }, veepeegel: { n: 'Water mirror', tekst: 'Damage is paid with power.' }, esivanemad: { n: 'Ring of ancestors', tekst: 'Souls circle around you.' }, saak: { n: 'Thrill of the hunt', tekst: 'You move faster.' }
});
if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(typeof window !== 'undefined' ? window : globalThis);
