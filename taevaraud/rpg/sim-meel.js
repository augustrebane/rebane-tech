'use strict';
/* Taevaraud: olendite mõistuse alus (osa simulatsioonist, vt sim.js). Ärkamine kamba kaupa, sihi valik, liikumine vooväljas, ringiratast käimine,
   löögijärjekord (korraga lööb ainult mõni), löögid eelajaga, kaaslased. Iga koletise enda käitumine on failis koletised.js. */
(function (G) {
const R = G.RPG = G.RPG || {}, Q = R.reeglid = R.reeglid || {}, OSAD = R.simOsad = R.simOsad || {};
const PI = Math.PI, TAU = PI * 2, H = Math.hypot, KRAAD = PI / 180, KAIB = 30, LENDAB = 2;
const GX = new Float64Array(1024), GY = new Float64Array(1024), GR = new Float64Array(1024), GK = new Float64Array(1024), GL = new Uint8Array(1024);      // kes kus on, ainult funktsiooni _lahuta sees
const EEMALE = [0, .45, -.45, .9, -.9, 1.35, -1.35, 1.8, -1.8];
const HINGE = .2;      // pärast lööki on lööja koht veel hetke kinni: järgmine seisab juba valmis, ilma selle vaheta lööks kamp tihedamalt kui enne järjekorda
const vahe = (a, b) => { let d = b - a; if (d > PI || d < -PI) { d %= TAU; if (d > PI) d -= TAU; else if (d < -PI) d += TAU; } return d; };

/* Ühe olendi taktika seis (o.ai.tk): tekib esimesel vajadusel ja kaob koos väljaga ai (kodus, omaniku vahetudes). Kõik väljad on kohe olemas, siis on lugemine kiire (mb, nl, nx ja ny algavad murdarvuga: kui harva kasutatav väli muutuks murdarvuks alles hiljem, läheks kogu samm kolmandiku aeglasemaks).
   kord: lt millal viimati lõi, kk millal viimati korda küsis (ki 1 lähedalt, 2 kaugelt), kg mis ajast kord käes, kj järgmine järjekorras, jk löögijada kestab kuni, jl koht on pärast lööki kinni kuni, lg lk tuleb ligi · samm: pt millal uuesti otsustada, vm kas löök oli taastunud (kui just taastus, otsustab kohe), pv px py kuhu (1 ringis sihi suhtes, 2 jälitab, 3 kindel koht), pk kui kiiresti, ps sihi suund, pn 1 kõnnib nägu käigu poole (pu millal viimati otsustas), lx ly viimati otsustatud kiirus · ring: rt millal nurk uuesti valida, rn nurk, rv 1 on, −1 ruumi ei ole, rm mitu teist on ümber sihi, rl mitmes rida, ra praegune nurk, st millal astub ligemale, mb läheb teiste tagant ringiga kuni (mk 1 leidis vaba nurga)
   laskekoht: kT kH millal uus, kv kx ky koht, kb mis ajast joon kinni, nl nx ny mis ajast nurka surutud, jT jv joone kontroll · varjumine: vari kuni, vx vy koht, vt vn vs · otsimine: of järk, ox oy koht, ot ov os */
class Taktika { constructor() { this.lt = -1e9; this.kk = -9; this.ki = 0; this.kg = 0; this.kj = 0; this.jk = 0; this.jl = 0; this.lg = 0; this.lk = .75; this.pt = 0; this.vm = 0; this.pv = 0; this.px = 0; this.py = 0; this.pk = 1; this.pn = 0; this.pu = 0; this.ps = 0; this.lx = 0; this.ly = 0; this.rt = 0; this.rn = 0; this.rv = 0; this.rm = 0; this.rl = 0; this.ra = 99; this.st = -9; this.mb = -.5; this.mk = 0; this.kT = 0; this.kH = 0; this.kv = 0; this.kx = 0; this.ky = 0; this.kb = 0; this.nl = -.5; this.nx = -.5; this.ny = -.5; this.jT = 0; this.jv = 0; this.vari = 0; this.vx = 0; this.vy = 0; this.vt = 0; this.vn = 0; this.vs = 0; this.of = 0; this.ox = 0; this.oy = 0; this.ot = 0; this.ov = 0; this.os = 0; } }
const tk = o => o.ai.tk || (o.ai.tk = new Taktika());
/* Käiguiseloom liigi kaupa: kaalu tunne ja oma äratuntav samm. Kiirus ise (m/s) on koletise juures; rütmi ja looklemise keskmine on null, nii et kohale jõuab igaüks sama kiiresti kui sirgelt minnes.
   hoog, pidur: mitme sekundiga täiskiirusele ja seisma · poore: kui kiiresti keha pöörab (rad/s; 0 = pöörab mõte ise, väike arv = raske loom, kelle selja taha jõuab joosta) · kaar: kui viltu kehast tohib astuda (rad): väike arv = suur loom, kes teeb kaare
   rT, rA, rK: kiiruse rütm (periood s, osa kiirusest, kuju: 1 pehme laine, 2 jalga järele vedav, 3 hooti sibav) · lT, lA: tee lookleb külgedele (periood s, nurk rad) · ring: läheneb kaarega (rad)
   taga: kui kiiresti taganeb nägu ees (osa kiirusest) · nagu: ringis joostes 1 = nägu sihi poole (inimese moodi, astub külg ees), 0 = nina käigu suunas (loom, lind); aeglasel sammul ja seistes vaatab igaüks sihile otsa · holjub: jalgu ei ole, vaatab ka kohta vahetades sihile otsa */
const KAIK = {
  kodukaija: { hoog: .36, pidur: .2, poore: 6, kaar: 1.1, rT: 1.05, rA: .42, rK: 2, lT: 2.6, lA: .13 }, kondine: { hoog: .13, pidur: .1, poore: 11, rT: .46, rA: .13, rK: 1 }, leinaja: { hoog: .38, pidur: .34, poore: 5.5, lT: 3.2, lA: .16, holjub: 1 }, uppunu: { hoog: .42, pidur: .26, poore: 5, kaar: 1, rT: 1.7, rA: .36, rK: 2, lT: 3.4, lA: .2 },
  laskur: { hoog: .17, pidur: .13, poore: 8, rT: .62, rA: .08, rK: 1 }, kubjas: { hoog: .27, pidur: .2, poore: 6.5, kaar: 1, rT: .9, rA: .15, rK: 2 },
  rott: { hoog: .1, pidur: .08, poore: 16, rT: 1.15, rA: .8, rK: 3, nagu: .4 }, kaaren: { hoog: .28, pidur: .34, poore: 7.5, rT: 1.9, rA: .12, rK: 1, nagu: 0 }, marukoer: { hoog: .19, pidur: .15, poore: 10, ring: .5, nagu: .35 }, rastik: { hoog: .15, pidur: .12, poore: 10, lT: .66, lA: .4, nagu: .5, taga: .75 },
  libahunt: { hoog: .19, pidur: .14, poore: 10, rT: 1.3, rA: .2, rK: 2, ring: .22, nagu: .6 }, mesikapp: { hoog: .4, pidur: .26, poore: 3.8, kaar: .65, rT: 1, rA: .16, rK: 2, nagu: .7 },
  nakk: { hoog: .38, pidur: .3, poore: 5, lT: 2.4, lA: .2, holjub: 1 }, virvatuli: { hoog: .3, pidur: .36, poore: 6, holjub: 1 }, mudakoll: { hoog: .46, pidur: .22, poore: 2.8, kaar: .65, rT: 1.25, rA: .42, rK: 2 }, luupainaja: { hoog: .2, pidur: .18, poore: 8, rT: 2.1, rA: .24, rK: 1 }, tuulispask: { hoog: .32, pidur: .36, poore: 9, holjub: 1 },
  koerakoon: { hoog: .15, pidur: .11, poore: 11 }, peegelneid: { hoog: .28, pidur: .26, poore: 6, lT: 2.8, lA: .12, holjub: 1 },
  raudkratt: { hoog: .19, pidur: .11, poore: 6, kaar: 1, rT: .72, rA: .3, rK: 2 }, soekoll: { hoog: .2, pidur: .16, poore: 6, kaar: 1, rT: .8, rA: .2, rK: 2 }, rauauss: { hoog: .24, pidur: .24, poore: 6, lT: 1.1, lA: .3 }, kild: { hoog: .4, pidur: .4, poore: 5, holjub: 1 },
  nimetu: { hoog: .46, pidur: .36, poore: 4.6, rT: 2.7, rA: .36, rK: 1, lT: 3.7, lA: .2 }, sulevaht: { hoog: .38, pidur: .18, poore: 0, rT: .95, rA: .24, rK: 2 },
  labidamees: { hoog: .24, pidur: .16, poore: 6 }, ussikuningas: { hoog: .24, pidur: .2, poore: 6, lT: 1.3, lA: .25 }, tuhaparun: { hoog: .16, pidur: .11, poore: 10 }, vanapaike: { hoog: .4, pidur: .25, poore: 4 }, vari: { hoog: .09, pidur: .07, poore: 14 },
  koer: { hoog: .16, pidur: .13, poore: 12, nagu: .4 },
  // teine saar (koletised2.js): unetu tuigub, pulmaline astub tantsusammu, tuhahoidja on raske, peremeheta vari looklevalt
  unetu: { hoog: .3, pidur: .2, poore: 6.5, kaar: 1.1, rT: 1.25, rA: .3, rK: 2, lT: 2.9, lA: .15 }, pulmaline: { hoog: .2, pidur: .15, poore: 9, rT: .62, rA: .16, rK: 1 }, tuhahoidja: { hoog: .38, pidur: .22, poore: 3.6, kaar: .75, rT: 1.15, rA: .28, rK: 2 }, kuldkagu: { hoog: .2, pidur: .2, poore: 6, holjub: 1 }, peremeheta: { hoog: .2, pidur: .2, poore: 9, lT: 1.5, lA: .22 }, pillimees: { hoog: .24, pidur: .16, poore: 5 },
  linnuparv: { hoog: .3, pidur: .34, poore: 7, holjub: 1 }, kirstuvalvaja: { hoog: .36, pidur: .18, poore: 0, rT: 1.05, rA: .22, rK: 2 }, kasukakoi: { hoog: .24, pidur: .28, poore: 9, rT: .9, rA: .3, rK: 1, lT: 1.1, lA: .3, holjub: 1 }, uneskondija: { hoog: .4, pidur: .3, poore: 4.5, rT: 1.5, rA: .3, rK: 1, lT: 3.1, lA: .22 },
  kullatu: { hoog: .34, pidur: .14, poore: 4, kaar: .8, rT: 1.3, rA: .45, rK: 2 }, laternakratt: { hoog: .22, pidur: .16, poore: 0, rT: .8, rA: .25, rK: 2 }, koit: { hoog: .3, pidur: .2, poore: 5, rT: 1.6, rA: .2, rK: 2 }
};
R.kaigud = KAIK;
/* Kellel oma rida ei ole (uus koletis, kutsutud), käib kaalu järgi: kerge kohe, raske aegamisi */
const kaik = o => { if (o.kaik) return o.kaik; const d = o.def || KAIK; return o.kaik = d._kaik || (d._kaik = Object.assign({ hoog: Math.min(.4, .1 + .045 * Math.sqrt(o.kaal || 1)), pidur: Math.min(.3, .08 + .035 * Math.sqrt(o.kaal || 1)), poore: 9, kaar: 1.25, rT: 0, rA: 0, rK: 0, lT: 0, lA: 0, ring: 0, nagu: 1, taga: 1 }, KAIK[o.t])); };
const REAVAHE = 1.35;      // hanereas käijate vahe (m)
/* Laine −1…1, periood 1, keskmine null: siinuse kujuga, aga odavam (iga kõndija kutsub igal sammul) */
const laine = t => { t -= Math.floor(t); return t < .5 ? 16 * t * (.5 - t) : -16 * (t - .5) * (1 - t); };

/* Külaelanike tööliigutused (animatsioon 'too' pakis): [ühe ringi kestus s, ringe järjest, alasi]. Sepp taob ainult alasi juures (matusel ja rannas mitte), peielauas ei tööta keegi.
   Ingel ei ole nimekirjas: tema tööpoos on seisust nii kaugel, et üleminekul oleks korraks näha kaks pead. Vana Aadam teeb seda ise (maailm2-pank.js, leinab). Kellaaeg tuleb tunnusest, mitte juhusest: muidu läheks kogu ala käik teiseks. */
const TOO = R.TOO = { n_ell: [.9, 4], n_laas: [.75, 5, 1], n_ott: [.75, 5, 1], n_aadu: [.75, 5, 1], n_hilja: [.9, 4], n_kreet: [1, 5], n_charlotte: [1, 3], n_ebba: [1.9, 1], n_uku: [3.6, 1], n_truuta: [3.6, 1], n_jupp: [1.2, 1] };
const TOOL = 3.6;      // nii lähedal peab sepale alasi olema (m)

OSAD.meel = {
  _tootab(o, w) {
    const T = this.aeg, a = o.anim; if (a.n !== 'too') { if (a.n !== 'seis') { o.tooT = T + 3; return; } if (o.tooT === undefined) { o.tooT = T + 1.5 + (o.id * 7 % 5); o.tooN = 0; } if (T < o.tooT) return; o.tooT = T + 6 + ((o.id + ++o.tooN) * 5 % 7); if (this.d(o, this.me) > 24 || !this._tookoht(o, w)) return; o.tooR = w[1]; this._anim(o, 'too', 0, w[0]); return; }
    if (a.t < w[0]) return; if (--o.tooR > 0) this._anim(o, 'too', 0, w[0]); else { this._anim(o, 'seis'); o.tooT = T + 4 + ((o.id + o.tooN) * 5 % 6); }
  },
  _tookoht(o, w) { if (this.K && R.maailm && R.maailm.kehtib && R.maailm.kehtib({ yl: 'muld', etapp: 'peied' }, this.K)) return false; if (!w[2]) return true; if (o.tooX !== o.x) { o.tooX = o.x; o.tooA = (this.kaart.asjad || []).some(b => b.p === 'alasi' && H(b.x - o.x, b.y - o.y) < TOOL); } return o.tooA; },
  _olendSamm(o, dt) {
    if (o.surnud) { if (o.kx || o.ky) { if (!o.nukk) { o.vx += o.kx * .6; o.vy += o.ky * .6; } o.kx = o.ky = 0; } o.surnud += dt; o.anim.t += dt; if (o.z > 0 && !(o.def && o.def.lend)) o.z = Math.max(0, o.z - dt * (1 + o.surnud * 16)); if (o.vx || o.vy) this._hoogu(o, dt); return; }      // jooksu pealt langenu variseb hooga edasi, hüppe pealt langenu kukub maha (lendaja kukkumine on pildis)
    if (o.kes === 'npc') { o.anim.t += dt; const w = TOO[o.kunst]; if (w && !o.peidus && !o.vait) this._tootab(o, w); return; }
    if (o.nukk) { if (this.koos) this.koos.nukusamm(o, dt); return; }      // selle liikumise ja löögid arvutab teine seade (koos.js)
    if (o.kestab > 0 && (o.kestab -= dt) <= 0) { this.kaob(o); return; }
    if (o.kes === 'kuri' && !o.arkvel) { this._uni(o, dt); return; }
    this._dt = dt; o.cv = 9; for (const id in o.cd) { const v = o.cd[id] -= dt; if (v <= 0) delete o.cd[id]; else if (v < o.cv) o.cv = v; }      // cv: millal taastub järgmine löök
    if (o.puutumatu > 0) o.puutumatu -= dt; if (o.murtud > 0) o.murtud -= dt; if (o.kaitstud > 0) o.kaitstud -= dt; if (o.mark && (o.mark.t -= dt) <= 0) o.mark = null; if (o.lahti && (o.lahti.t -= dt) <= 0) o.lahti = null; if (o.vap > 0 && this.aeg - o.vapT > 4) o.vap = Math.max(0, o.vap - dt * 1.5); if (o.udus > 0 && (o.udus -= dt) <= 0) o.moodub = 0;
    if (o.labip < 1 && o.def.ilmub) o.labip = Math.min(1, o.labip + dt * o.def.ilmub);      // varitseja saab ärgates nähtavaks iga tegevuse ajal, ka hüppel ja löögi ajal
    this._staatused(o, dt); if (o.surnud) return; for (const l of o.lisa) if (l.samm) { l.samm(this, o, dt); if (o.surnud) return; }
    const st = o.st, me = this.me; o.lx = o.ly = o.kp = 0; o.kaug = this.d(o, me); o.wt -= dt; o.sihtT -= dt;
    if (o.syst) { o.anim.t += dt; this._systSamm(o, dt); }
    else if (st.uim > 0 || st.jaat > 0) { if (o.tegu && !o.tegu.kindel) this._katkesta(o); if (o.anim.n !== 'viga') this._anim(o, 'viga'); }
    else if (o.ootab > 0) { o.ootab -= dt; if (o.siht) this.vaata(o, o.siht.x, o.siht.y, 5); }
    else if (o.tegu) this._teguSamm(o, dt);
    else if (o.viga > 0) { o.viga -= dt; o.anim.t += dt; }
    else if (st.hirm > 0 && !o.def.paigal) this.eemale(o, me.x, me.y, 1.1);
    else if (o.kaas) this._kaaslane(o, dt);
    else if (o.def.mote) { if (this._sihtV(o)) o.def.mote(this, o, dt, o.siht); else this._otsib(o, dt); this._kett(o, dt); }
    if (o.surnud) return; if (o.def.lend && st.kinni > 0) o.z += (.3 - o.z) * Math.min(1, dt * 9);        // võrk tõmbab lendaja alla
    this._kaik(o, dt); this._hoogu(o, dt); if (this.kinniTokk(o)) { const p = this.ruum.lahivaba(o.x, o.y, o.mask, 10); if (p) { o.x = p.x; o.y = p.y; } }
    if (!o.tegu && !o.syst && !(o.viga > 0) && !(st.uim > 0 || st.jaat > 0)) this._kaiguAnim(o, dt);
  },
  kinniTokk(o) { return !o.syst && this.ruum.kinni(Math.floor(o.x), Math.floor(o.y), o.mask); },
  /* Kaob ära ilma saagita (kutsutud olendi aeg sai täis) */
  kaob(o) { if (o.surnud) return; if (this.koos) this.koos.kadus(o); if (!(o.kaas && o.def.tous)) this.fx({ k: o.kes === 'kaaslane' ? 'hing' : 'tolm', x: o.x, y: o.y, z: .5, r: .7 }); o.elu = 0; o.surnud = 40; o.kaob = 1; o.tegu = null; this._korista(); },
  /* Magab või valvab: märkab kangelast nägemise ja kauguse järgi */
  _uni(o, dt) {
    const me = this.me, d = this.d(o, me); o.kaug = d; if (o.st.polet || o.st.veri || o.st.myrk) this._staatused(o, dt); if (o.surnud || o.arkvel) return; if (o.vx || o.vy) this._hoogu(o, dt);
    if (o.def.kuju) { o.kx = o.ky = 0; o.anim.t = 0; if (((o.id + this.samme) & 15) === 0) o.eiSihi = this.kurjad.some(k => k !== o && k.arkvel && !k.surnud && this.d(k, o) < 12) ? 1 : 0; return; }      // lumekuju ei näe; äratavad sammud (sim-jalg.js) või haav. Keset võitlust ei vali sihtimine teda ise
    if (o.rada && d < 34 && !me.surnud) this._randab(o, dt); else { o.anim.t += dt; o.kx = o.ky = 0; if (o.anim.n !== 'seis') this._anim(o, 'seis'); if (d < 22) this._ringivaade(o, dt); }
    if ((o.id + this.samme) & 7 || (me.surnud && !this.teine())) return; let v = o.def.vaade || 10; if (o.meel === 'magab') v *= .5; else if (o.meel === 'sööb') v *= .65; else if (o.meel === 'varitseb' || o.def.varitseb) v = Math.min(v, 5.5); else if (o.meel === 'tantsib') v *= .6; const v0 = v; if (me.varjus > 0) v = 1.6; if (me.eiMarka && me.eiMarka[o.liik]) v = 0;
    const q = this.teised.length ? this.teised.find(z => !z.surnud && !z.eemal && !(z.varjus > 0) && this.d(o, z) < v0 && this.naeb(o, z)) : null; if (d < v && !me.surnud && this.naeb(o, me)) this.arata(o); else if (q) this.arata(o, q); else if (this.sobrad.length > 1) for (const s of this.sobrad) if (s !== me && !s.eiTaba && this.d(o, s) < v * .6 && this.naeb(o, s)) { this.arata(o); break; }
  },
  /* Rännakul kamp: juht käib punktist punkti ja peatub vahel, teised hoiavad tema ümber oma koha. Nii ei käi keegi teise sees ega jää nurga taha. Hanereas (def.hanerida) käib igaüks eelmise kannul. */
  _randab(o, dt) {
    const a = o.ai, T = this.aeg, aste = Math.min(1.5, o.kiirus * .5) / o.kiirus; let j = a.juht; this._dt = dt; o.wt -= dt; o.lx = o.ly = o.kp = 0;
    if (!j || j.surnud || j.arkvel || !(a.jt > T)) { a.jt = T + 3; j = o; let nr = 0, e = null; for (const k of this.kurjad) if (k.rada === o.rada && k.grupp === o.grupp && !k.arkvel) { if (k.id < j.id) j = k; if (k.id < o.id) { nr++; if (!e || k.id > e.id) e = k; } } a.juht = j; a.ees = e; const n = nr * 2.4, r = (o.r + j.r + .45) * Math.sqrt(nr); a.jx = Math.cos(n) * r; a.jy = Math.sin(n) * r; }
    if (j === o) {
      if (a.rp > 0) { a.rp -= dt; this._ringivaade(o, dt); } else { const p = o.rada[(a.r || 0) % o.rada.length], x = Array.isArray(p) ? p[0] : p.x, y = Array.isArray(p) ? p[1] : p.y; a.rt = (a.rt || 0) + dt; if (H(x - o.x, y - o.y) < .7 || a.rt > 16) { a.r = ((a.r || 0) + 1) % o.rada.length; a.rt = 0; a.rp = 1.2 + this.rnd() * 2.4; a.vs0 = undefined; } else this._kohale(o, x, y, aste); }
    } else if (o.def.hanerida && a.ees && !a.ees.surnud && !a.ees.arkvel) {
      const e = a.ees, x = o.x - e.x, y = o.y - e.y, l = H(x, y) || 1, v = l - REAVAHE; if (v > (a.rk ? .06 : .3)) { a.rk = 1; a.vs0 = undefined; this._kohale(o, e.x + x / l * REAVAHE, e.y + y / l * REAVAHE, aste * Math.min(1.6, .55 + v)); } else { a.rk = 0; this._ringivaade(o, dt); }
    } else {
      let x = j.x + a.jx, y = j.y + a.jy; if (!this.ruum.vaba(x, y, o.mask)) { const l = H(o.x - j.x, o.y - j.y) || 1, r = o.r + j.r + .4; x = j.x + (o.x - j.x) / l * r; y = j.y + (o.y - j.y) / l * r; } const v = H(x - o.x, y - o.y); if (v > (a.rk ? .2 : .6)) { a.rk = 1; a.vs0 = undefined; this._kohale(o, x, y, aste * Math.min(1.45, .5 + v * .7)); } else { a.rk = 0; this._ringivaade(o, dt); }
    }
    this._kaik(o, dt); this._kaiguAnim(o, dt);
  },
  /* Valvur vaatab aeg-ajalt ringi: pöörab sujuvalt, mitte ühe hüppega. Magaja, sööja ja varitseja on paigal. */
  _ringivaade(o, dt) {
    if (o.def.paigal || o.def.varitseb || o.meel === 'magab' || o.meel === 'sööb' || o.meel === 'varitseb') return; const a = o.ai, T = this.aeg; if (a.vs0 === undefined) { a.vs0 = a.vs = o.suund; a.vt = T + 1 + this.rnd() * 5; } if (T > a.vt) { a.vt = T + 2.5 + this.rnd() * 6; a.vs = a.vs0 + (this.rnd() - .5) * (o.meel === 'valvab' ? 1.1 : 1.9); }
    o.suund = this._poora(o.suund, a.vs, Math.min(1.6, Math.abs(vahe(o.suund, a.vs)) * 4) * dt);
  },
  /* Äratab olendi ja tema kamba. Teade levib lainena: kes on märkajale lähemal, pöörab ja reageerib enne. */
  arata(o, kes) {
    if (o.arkvel || o.surnud || o.kes !== 'kuri') return; if (o.nukk) { if (this.koos) this.koos.arata(o); return; } const kamp = o.grupp !== null && o.grupp !== undefined; for (const k of this.kurjad) { if (k.arkvel || k.surnud || k.nukk || (k !== o && (o.def.kuju || k.def.kuju || !(kamp ? k.grupp === o.grupp : this.d(k, o) < 5 && this.naeb(k, o))))) continue; k.arkvel = 1; if (k.eiSihi && k.def.kuju) k.eiSihi = 0; k.siht = kes && (kes.kes === 'kaaslane' || kes.kes === 'sober') ? kes : this.me; k.sihtT = 1; k.ootab = k === o ? .1 : Math.min(.95, .14 + this.d(k, o) * .08 + this.rnd() * .14); if (k.def.arkas) k.def.arkas(this, k); if (k.boss && this.boss !== k) { this.boss = k; k.jark = 1; this.teata({ k: 'boss', id: k.t, jark: 1, x: k.x, y: k.y }); } }
    this._jaga(o); this._voogUus = 1;
  },
  /* Koos mängides ei lähe kogu kamp ühe kallale: iga teine vastane läheb selle sõbra poole, kelle kallal on praegu kõige vähem (kuni 16 m kaugusel). Nii jätkub tegevust ka tagumisele. */
  _jaga(o) {
    if (!this.koos || !this.teised.length || o.boss || o.def.kuju) return; const L = [this.me].concat(this.teised).filter(s => !s.surnud && !s.eemal && !(s.varjus > 0) && this.d(o, s) < 16); if (L.length < 2) return;
    const n = new Map(L.map(s => [s, 0])); for (const k of this.kurjad) if (k.arkvel && !k.surnud) { const s = k.nukk ? L.find(z => z.pid && z.pid === k.om) : k.siht || this.me; if (n.has(s)) n.set(s, n.get(s) + 1); }
    let i = 0; for (const k of this.kurjad) { if (!k.arkvel || k.surnud || k.nukk || k.aj || k.kutsutud || k.boss || (k !== o && k.grupp !== o.grupp) || (o.grupp === null && k !== o) || !(i++ & 1)) continue; let b = null; for (const s of L) if (!b || n.get(s) < n.get(b)) b = s; if (!b || b === k.siht || n.get(b) + 1 >= n.get(k.siht || this.me)) continue; n.set(b, n.get(b) + 1); n.set(k.siht || this.me, n.get(k.siht || this.me) - 1); k.siht = b; k.sihtT = 2.5; }
  },
  /* Lärm äratab ka seina taga */
  lara(x, y, r) { for (const o of this.kurjad) if (!o.arkvel && !o.boss && !o.def.kuju && H(o.x - x, o.y - y) < r) this.arata(o); },
  /* Kui kangelane on kaugel, on kohe kodus tagasi (seda ei ole näha). Boss mõõdab ka oma kodust: kui ta ise läks saali teise otsa (Mölder trepile) ja kangelane on alles saalis, käib võitlus edasi. Langenud kangelase juurest kõnnib ta ise koju (_otsib). Sõber, kes jäi lihtsalt vaikseks (q.eemal ilma q.ara-ta), võitleb tõenäoliselt edasi seal, kus teda viimati nähti. */
  _kett(o, dt) {
    const me = this.me; if ((o.kutsutud && !o.langenud) || o.kes !== 'kuri') return; const kaugel = (me.surnud || (o.boss ? o.kaug > 34 && H(me.x - o.kodu.x, me.y - o.kodu.y) > 26 : o.kaug > 30)) && !this._sobraga(o); if (!kaugel) { o.ai.kaugel = 0; return; } o.ai.kaugel = (o.ai.kaugel || 0) + dt; if (o.ai.kaugel > 4 && this.aeg - o.saiT > 4 && !(me.surnud && o.kaug < 20 && o.ai.kaugel < 60)) { if (o.boss) this._bossTagasi(o); else this._koju(o); }
  },
  _sobraga(o) { return this.teised.some(q => !q.surnud && !(q.eemal && q.ara) && this.d(o, q) < 30); },      // sõber on veel tema juures (ka see, kes jäi vait): siis koju ei minda, seal paraneks ta kõigile
  /* Kelle kallale minna. Varjus kangelast ei nähta. */
  _sihtV(o) { const s = this._sihtE(o); if (s && s.kes === 'sober' && this.koos && this.koos.anna(o, s)) return (o.siht = null); if (s === null) return null; const a = o.ai.tk; if (a && a.of) a.of = 0; return o.def.taip && this._varjub(o, s) ? null : s; },      // ründab sõpra: edasi arvutab teda sõbra seade
  _sihtE(o) {
    const me = this.me; if (o.tonn && o.tonn.t > this.aeg && !me.surnud) return (o.siht = me); if (o.siht && o.sihtT > 0 && !o.siht.surnud && !(o.siht === me && me.varjus > 0)) return o.siht; o.sihtT = .5 + this.rnd() * .3; let b = null, bd = 1e9;
    for (const s of this.sobrad) { if (s.surnud || s.eiTaba) continue; const d = this.d(o, s); if (s === me && me.varjus > 0) { if (d < 1 || (o.def.haistab && d < o.def.haistab)) this._leiT = this.aeg; else if (!(d < 3 && this.aeg - this._leiT < 1.5)) continue; } if (s === me && o.ai.tk && o.ai.tk.of && !o.boss && this.aeg - o.saiT > 1 && !(d < 12 && this.naeb(o, s))) continue; if (s !== me && d > 12) continue; let q = s === me ? d : o.boss ? d * 1.2 + 7 : d * 1.3 + 2; if (s.peibutab) q -= 4; if (s === o.siht) q -= 1; if (q < bd) { bd = q; b = s; } }
    for (const s of this.teised) if (!s.surnud && !s.eemal && !(s.varjus > 0)) { const d = this.d(o, s), q = o.boss ? d * 1.2 + 4 : d * 1.25 + 1.5; if (d < 32 && q < bd) { bd = q; b = s; } }
    if (b === me && me.varjus > 0) this._ilmub(); if (b) { o.ai.nx = b.x; o.ai.ny = b.y; if (H(b.kx || 0, b.ky || 0) > 1) o.ai.nk = Math.atan2(b.ky, b.kx); } return (o.siht = b);
  },
  /* _leiT: millal keegi varjus kangelase viimati üles leidis. Ese, mis paigal seisjat peidab (Hirmutis), peidaks ta kohe jälle ja vaenlane kaotaks ta silmist igal sammul: poolteist sekundit näevad teda kõik ligidal. */
  _ilmub() { this.me.varjus = 0; this.puhver('varjumine', 0); this.me.varjuLask = 0; },
  /* Siht kadus (varjus, langes): läheb sinna, kus teda viimati nähti, vaatab ringi, proovib paar kohta sealpool, kuhu ta liikus, ja läheb siis koju (kui omal kohal magab juba keegi, jääb kõrvale). Kes otsib, märkab uuesti ainult nähes või haava saades (_sihtE). */
  _otsib(o, dt) {
    const a = tk(o), q = o.ai, t = this.aeg; if (a.vari > t) { if (this._konni(o, a.vx, a.vy, 1.1)) { this.vaata(o, this.me.x, this.me.y, 5); if (t - o.saiT < .5 && this.naeb(o, this.me)) a.vari = 0; } return; } if (o.def.paigal) return; if (q.nx === undefined) { if ((a.ot += dt) > 6 && !o.boss && !(o.kutsutud && !o.langenud) && !this._sobraga(o)) this._koju(o); return; }
    if (!a.of) { a.of = 1; const n = Math.atan2(o.y - q.ny, o.x - q.nx) + ((o.id % 5) - 2) * .55, r = Math.max(0, this.ruum.pikkus(q.nx, q.ny, n, 2.2 + (o.id % 3) * .25, o.mask) - .4); a.ox = q.nx + Math.cos(n) * r; a.oy = q.ny + Math.sin(n) * r; a.ov = 0; a.ot = t + 7; }      // igaüks oma küljelt, paar sammu enne kohta: muidu tuleksid kõik ühte punkti kokku ja astuksid paigal seisjale (Hirmutis) otsa
    if (a.of > 3) { if ((o.kutsutud && !o.langenud) || (o.boss && !this.me.surnud) || this._sobraga(o)) a.of = 2; else { if (!a.ov && H(o.kodu.x - o.x, o.kodu.y - o.y) < 2.5) a.ov = t; if (this._konni(o, o.kodu.x, o.kodu.y, .55) || (a.ov && t > a.ov + 4)) { if (o.boss) this._bossTagasi(o); else this._koju(o); } return; } }
    if (!a.ov && !this._konni(o, a.ox, a.oy, a.of > 1 ? .6 : .85) && t < a.ot) return; if (!a.ov) { a.ov = t + .8 + this.rnd() * .7; a.os = this.rnd() < .5 ? 1.5 : -1.5; } o.suund += a.os * Math.sin((a.ov - t) * 4) * dt; if (t < a.ov) return;
    a.ov = 0; a.of++; a.ot = t + 5; if (a.of > 3) return; const n = (q.nk === undefined ? Math.atan2(o.y - q.ny, o.x - q.nx) + this.rnd() - .5 : q.nk) + ((o.id % 5) - 2) * .5 + (a.of > 2 ? 1.6 : 0), r = this.ruum.pikkus(q.nx, q.ny, n, 3 + this.rnd() * 2.5, o.mask); a.ox = q.nx + Math.cos(n) * Math.max(0, r - .4); a.oy = q.ny + Math.sin(n) * Math.max(0, r - .4);
  },
  /* Kõnnib punkti, mis ei ole siht: otse või oma teed mööda (vooväli viib ainult kangelase juurde). Tagastab true, kui on kohal või teed ei ole. */
  _konni(o, x, y, k) {
    const a = o.ai; if (H(x - o.x, y - o.y) < .45) { a.tee = null; return true; } a.oma = this.aeg + 1; this._kohale(o, x, y, k); const t = a.tee; if (!t || t.length > 1 || (t.length && H(t[0].x - o.x, t[0].y - o.y) > .3)) return false; a.tee = null; return true;
  },
  /* Lastakse kaugelt ja teed sihini ei ole (vesi, aed) või kulub ringi minekuks üle 12 sekundi: tark (def.taip) läheb nurga taha ja ootab seal, rumal tuleb ikka otse. Tagastab true, kui on varjus. */
  _varjub(o, s) {
    const a = tk(o), t = this.aeg; if (a.vari > t) { if (this.d(o, s) > 3 || !this.naeb(o, s)) return true; a.vari = 0; a.vt = t + 3; return false; }
    if (o.boss || s !== this.me || (t - o.saiT > .6 && !(a.vs > t)) || a.vt > t || o.mask === LENDAB || o.kutsutud) return false; a.vt = t + .4; const d = this.d(o, s); if (d < Math.max(4, (o.def.laseb || 0) + 1) || this._teePikk(o) < Math.max(16, o.kiirus * 12)) { a.vn = 0; return false; } a.vn++; if (a.vn < 2 && !(a.vs > t)) return false;
    a.vt = t + 2; let b = 1e9; for (let i = 0; i < 16; i++) for (let r = 2; r < 14; r += 2.4) { const n = i * TAU / 16, x = o.x + Math.cos(n) * r, y = o.y + Math.sin(n) * r, c = H(x - s.x, y - s.y), q = r + (this.ruum.naeb(s.x, s.y, x, y) ? 50 - c * 2 - r : 0); if (q < b && this.ruum.vaba(x, y, o.mask) && this.ruum.otse(o.x, o.y, x, y, o.rk * .85, o.mask)) { b = q; a.vx = x; a.vy = y; } }
    if (b > 48 - d * 2) return false; a.vari = t + 5 + this.rnd() * 3; a.vn = 0; for (const k of this.kurjad) if (k !== o && k.arkvel && k.grupp === o.grupp && o.grupp !== null) tk(k).vs = t + 1.5; return true;      // kaaslased saavad aru ja tulevad kaasa
  },
  /* Kui pikk on tee kangelaseni vooväljas (m); kui teed ei ole või see läheb väljast välja, siis väga pikk */
  _teePikk(o) { const r = this.ruum; if (r.ootel) r.voog(r.px, r.py, r.prad); const x = Math.floor(o.x), y = Math.floor(o.y), i = y * r.w + x; return x >= 0 && y >= 0 && x < r.w && y < r.h && r.g[i] === r.gen ? r.d[i] / 10 : 999; },
  /* ---------- Liikumine ----------
     Mõte (koletised.js) ütleb ainult soovi: o.lx, o.ly on soovitud kiirus m/s. Funktsioon _kaik teeb sellest käigu: läheb hoogu ja pidurdab oma kaalu järgi, pöörab keha, möödub teistest ja astub oma moodi.
     o.kx, o.ky on tegelik käigukiirus, sellest algab järgmine samm. o.kp: 1 = keha pöörab käigu järgi, 2 = tiirutab (o.ka on nurk sihi poole), 0 = suuna määrab mõte ise. */
  vaata(o, x, y, kiirus) { const a = Math.atan2(y - o.y, x - o.x); o.suund = this._poora(o.suund, a, (kiirus || 8) * this._dt); return Math.abs(vahe(o.suund, a)); },
  _kaik(o, dt) {
    const st = o.st; let ux = o.kx, uy = o.ky, w = o.lx || o.ly ? Math.sqrt(o.lx * o.lx + o.ly * o.ly) : 0; o.ll = 0; if (o.syst || o.def.paigal || st.kinni > 0 || st.jaat > 0) { o.kx = o.ky = 0; return; }
    const K = kaik(o); if (!w && !ux && !uy) { o.tx = o.ty = o.tb = 0; if (o.kp === 2 && K.poore) this._keha(o, o.ka, K.poore, dt); this._seisis(o, dt); return; }
    const T = this.aeg, vm = Math.max(.4, o.kiirus * o.hoog), u0 = Math.sqrt(ux * ux + uy * uy); let wx = 0, wy = 0, sx = 0, sy = 0, ls = 0;
    if (w) {
      let ex = o.lx / w, ey = o.ly / w, lc = 1; const samas = ex * o.ex + ey * o.ey > .9; w *= this._aegl(o) * o.hoog * (o.piirK || 1); o.seis = 0; o.ll = w; o.ex = ex; o.ey = ey; o.kv = .35 + u0 * .16;
      if (K.rA) { const f = T / K.rT + o.id * .097; if (K.rK === 3) { const c = (1 + laine(f + .25)) / 2, c2 = c * c; w *= 1 + K.rA * (.29 - c2 * c2); } else w *= 1 + K.rA * laine(K.rK === 1 ? f : f + .11 * laine(f)); }
      if (K.lA && o.kp === 1 && o.wo && o.wd > .8) { const n = K.lA * laine(T / K.lT + o.id * .059) * Math.min(1, (o.wd - .8) * .6), x = ex; lc = 1 - n * n / 2; ls = n - n * n * n / 6; ex = x * lc - ey * ls; ey = x * ls + ey * lc; }
      wx = ex * w; wy = ey * w; if (this._kdt !== dt) { this._kdt = dt; this._kq = 1 - Math.exp(-9 * dt); } const q = this._kq; o.tx += (o.rx - o.tx) * q; o.ty += (o.ry - o.ty) * q; o.tb += (o.rb - o.tb) * q;
      if (o.tb > .02 || o.tx > .02 || o.tx < -.02 || o.ty > .02 || o.ty < -.02) { const k = 1 - .6 * o.tb, s = Math.max(w, vm * .3); wx = wx * k + o.tx * s; wy = wy * k + o.ty * s; const l = Math.sqrt(wx * wx + wy * wy), lm = w * 1.12; if (l > lm) { wx *= lm / l; wy *= lm / l; w = lm; } else w = l; }      // eesolijast ümber juba enne kokkupõrget
      sx = wx * lc + wy * ls; sy = wy * lc - wx * ls;      // looklemine kallutab teed, mitte keha: muidu vänderdaks keha iga lookega
      if (o.kp === 1 && K.poore && !(samas && o.vilt < K.kaar * .7)) { const v = vahe(o.suund, Math.atan2(sy, sx)), q = Math.abs(v) - K.kaar; if (q > 0) { const a = o.suund + (v > 0 ? K.kaar : -K.kaar); w *= Math.max(.2, 1 - q * .7); wx = Math.cos(a) * w; wy = Math.sin(a) * w; } }      // külg ees ei kõnni: enne pöörab keha, suur loom teeb kaare
    }
    const dx = wx - ux, dy = wy - uy, l = Math.sqrt(dx * dx + dy * dy); if (l > 1e-6) { const s = Math.min(1, Math.max(vm * .35, w, u0) / (ux * dx + uy * dy < 0 ? K.pidur : K.hoog) * (o.tegu || st.uim > 0 ? 1.7 : T - o.saiT < 1.2 ? 2.2 : 1) * dt / l); ux += dx * s; uy += dy * s; }      // haavatu saab hoo kiiremini tagasi, muidu seisaks lastu iga võpatuse järel
    const x0 = o.x, y0 = o.y; if (ux || uy) this.ruum.liiguta(o, ux * dt, uy * dt); ux = (o.x - x0) / dt; uy = (o.y - y0) / dt; let u = Math.sqrt(ux * ux + uy * uy); if (u > vm * 2) { ux *= vm * 2 / u; uy *= vm * 2 / u; u = vm * 2; } o.kx = ux; o.ky = uy;
    if (o.kp && K.poore) {
      let a = o.ka; const n = o.kp === 1 ? 0 : K.nagu < 1 ? 1 - (1 - K.nagu) * Math.min(1, Math.max(0, u / vm * 2.5 - .25)) : 1;      // kui palju vaatab sihile otsa: loom ainult aeglasel sammul
      if (n < 1 && w > .01) { a = !ls && u > vm * .3 && (o.kp === 2 || ux * sx + uy * sy > .7 * u * Math.sqrt(sx * sx + sy * sy)) ? Math.atan2(uy, ux) : Math.atan2(sy, sx); if (w < o.ll * .5) a = this._tahab(o, w, a); if (n) a += vahe(a, o.ka) * n; } else if (o.kp === 1) a = o.suund;
      this._keha(o, a, K.poore, dt);
    }
    if (w > .01) { if (w > .4 && u < w * .25 && o.kp === 1 && o.tb < .3) { if ((o.kt += dt) > .6) { o.kt = 0; o.ai.oma = T + 3; o.ai.tee = null; o.wt = 0; } } else if (o.kt > 0) o.kt = Math.max(0, o.kt - dt * 2); } else this._seisis(o, dt);      // tahab minna, aga ei saa: otsib oma tee
    if (o.ll > .5 && u < o.ll * .25) o.selg += dt; else if (o.selg > 0) o.selg = Math.max(0, o.selg - dt * 2);      // seisab teise selja taga: soov ja naabrite mõju on tasakaalus (vt _mahub)
  },
  /* Seisab teise selja taga: naabrid on soovi peaaegu ära söönud, jääk on juhuslik suund ja keha võbeleks selle järgi. Vaatab sinna, kuhu tahab minna. (Omaette funktsioon: _kaik sees teeks see kogu sammu kolmandiku aeglasemaks.) */
  _tahab(o, w, a) { const b = Math.atan2(o.ey, o.ex); return b + vahe(b, a) * Math.max(0, w / o.ll * 2.9 - .45); },
  /* Keha pöörab: mida viltu, seda kiiremini, lõpus pehmelt. Pildi kaheksast suunast valib mootor (kehaSamm failis mootor.js), seal on ka vilkumise kaitse. */
  _keha(o, a, maks, dt) { const d = vahe(o.suund, a), v = o.vilt = d < 0 ? -d : d, k = Math.min(maks, v * (v < .2 ? 3 : 9)) * dt; o.suund += v <= k ? d : d < 0 ? -k : k; },
  /* Kui kaua on omal tahtel seisnud ja kui kaugel siht siis oli: selle järgi ei hakka piiri peal edasi-tagasi tammuma (vt astu) */
  _seisis(o, dt) { if (o.tegu || o.viga > 0 || o.ootab > 0 || !o.siht) { o.seis = 0; return; } o.seis += dt; o.seisD = this.d(o, o.siht); },
  /* Sööst: lõpus jääb natuke hoogu sisse, olend ei peatu ühe kaadriga */
  _systSamm(o, dt) { const s = o.syst; this._syst(o, dt); if (!o.syst && !o.surnud && !s.z && !o.tegu) { const v = Math.min(s.kiirus, o.kiirus) * .7; o.kx = Math.cos(s.suund) * v; o.ky = Math.sin(s.suund) * v; } },
  /* Mõni löök kannab keha edasi (liigub, keeris). Kui see lõpeb, jääb hoog käigu sisse ja pidurdab, keha ei peatu ühe kaadriga. */
  _teguSamm(o, dt) {
    if (!o.tegu.t) o.ax = o.ay = 0; const x = o.x, y = o.y, z = o.tegu.zet; this._tegu(o, dt); if (!o.tegu && z > 0 && o.ai.tk) o.ai.tk.jl = this.aeg + HINGE; if (o.syst || o.surnud) { o.ax = o.ay = 0; return; } let ux = (o.x - x) / dt, uy = (o.y - y) / dt; if (H(ux, uy) > 9) ux = uy = 0; if (!o.tegu) { if (ux || uy) { o.x = x; o.y = y; o.ax = ux; o.ay = uy; } o.kx += o.ax; o.ky += o.ay; ux = uy = 0; } else if (H(ux, uy) < H(o.ax, o.ay) - .4) { o.kx += o.ax - ux; o.ky += o.ay - uy; } o.ax = ux; o.ay = uy;
  },
  /* Käib või seisab: eri lävi mõlemas suunas, muidu vilguks pilt aeglasel sammul kahe liigutuse vahel */
  _kaiguAnim(o, dt) {
    const a = o.anim, v = Math.sqrt(o.kx * o.kx + o.ky * o.ky), n = o.def.kaib || 'liigu', m = Math.max(.6, o.def.kiirus || o.kiirus || 2); if (a.n === n ? v > .1 + m * .03 || (v > .02 && a.t < .12) : v > .16 + m * .1 && (a.t > .18 || v > m * .45)) { this._anim(o, n); a.t += dt * R.piira(v / m, .3, 1.8); } else { this._anim(o, o.def.seisab ? o.def.seisab(this, o) : 'seis'); a.t += dt; }
  },
  /* Kõnnib punkti poole: otse, kui saab, muidu teed mööda. Kes just seisis, ei astu iga sentimeetri pärast. */
  astu(o, x, y, kord) {
    const s = o.siht; if (o.seis > .12 && s && this.d(o, s) < o.seisD + .3 && H(x - s.x, y - s.y) < 2.5 && (o.seisA += this._dt) < .28) { const p = kaik(o).poore; if (p) this.vaata(o, x, y, Math.min(7, p)); return true; }
    o.seisA = 0; return this._kohale(o, x, y, kord);
  },
  _kohale(o, x, y, kord) {
    if (o.wt <= 0) { o.wt = .13 + this.rnd() * .1; this._teeots(o, x, y); } if (o.wo) { o.wx = x; o.wy = y; } let dx = o.wx - o.x, dy = o.wy - o.y; const d = o.wd = Math.sqrt(dx * dx + dy * dy); if (d < .05) return false; const K = kaik(o); let v = Math.min(o.kiirus * (kord === undefined ? 1 : kord), d / this._dt) / d;
    if (o.wo) { if (d < 1) v = Math.min(v, Math.sqrt(1.7 * d * o.kiirus / K.pidur) / d); else if (K.ring && o.siht && d > 2.5) { const n = -(o.ai.pool || (o.ai.pool = o.id & 1 ? 1 : -1)) * K.ring * Math.min(1, (d - 2.5) / 4), c = Math.cos(n), s = Math.sin(n), q = dx; dx = q * c - dy * s; dy = q * s + dy * c; } }      // läheneb kaarega, samale poole, kuhu hakkab tiirutama
    o.lx = dx * v; o.ly = dy * v; o.kp = 1; return true;
  },
  /* Kuhu järgmiseks: otse sihile (o.wo), voo järgi kangelase juurde või oma teed mööda mujale (kaaslane, sõber, kodu, viimati nähtud koht; ka see, kes jäi kinni) */
  _teeots(o, x, y) {
    const r = this.ruum, me = this.me, a = o.ai; if (r.otse(o.x, o.y, x, y, o.rk * .85, o.mask)) { o.wo = 1; a.tee = null; return; } o.wo = 0; const h = H(x - me.x, y - me.y);
    let p = o.arkvel && !(a.oma > this.aeg) && (h < .1 || (h < 4 && r.naeb(me.x, me.y, x, y))) ? r.vooSamm(o) : null; if (!p) { p = this._omaTee(o, x, y); if (!p) { if (!a.tee) { o.wt = .02; p = o; } else if (o.siht) p = r.vooSamm(o); } } if (p) { o.wx = p.x; o.wy = p.y; } else o.wo = 1;
  },
  /* Olendi enda tee (A*), hoitakse alles kuni poolteist sekundit; ühe sammuga otsib tee kuni kaks olendit. Kes sihti ei jälita (läheb koju, otsib), sellel on koht paigal: tee kehtib kauem ja otsitakse kaugemalt. */
  _omaTee(o, x, y) {
    const a = o.ai, T = this.aeg, r = this.ruum; let t = a.tee; if (!t || T > a.teeT || H(a.teeX - x, a.teeY - y) > 1.6) { if (this._teeS !== this.samme) { this._teeS = this.samme; this._teeN = 0; } if (this._teeN < 2) { const kaugelt = !o.siht && o.arkvel; this._teeN += kaugelt ? 2 : 1; t = a.tee = r.tee(o.x, o.y, x, y, o.mask, o.rk * .85, kaugelt ? 12000 : 2600) || []; a.teeT = T + (kaugelt ? 4 : 1 + this.rnd() * .5); a.teeX = x; a.teeY = y; } }
    if (!t || !t.length) return null; while (t.length > 1 && (H(t[0].x - o.x, t[0].y - o.y) < .4 || r.otse(o.x, o.y, t[1].x, t[1].y, o.rk * .85, o.mask))) t.shift(); return t[0];
  },
  /* Taganeb punktist sinna, kus on ruumi. Hoiab valitud poolt ja pöörab sujuvalt; nurka surutud jääb näoga vastu (tagastab false). */
  eemale(o, x, y, kord, naoga) {
    const a = o.ai, T = this.aeg; if (!(a.et > T)) { const uus = !(a.ev > T - .3), a0 = Math.atan2(o.y - y, o.x - x); let b = a0, bp = -1e9, bl = 0; for (const n of EEMALE) { const l = Math.min(4, this.ruum.pikkus(o.x, o.y, a0 + n, 4, o.mask)), p = l - Math.abs(n) * .9 - (uus ? 0 : Math.abs(vahe(a.ea, a0 + n)) * .5); if (p > bp) { bp = p; b = a0 + n; bl = l; } } a.et = T + .2; a.eb = b; a.el = bl; if (uus) a.ea = b; }
    a.ev = T; if (a.el < .45) { this.vaata(o, x, y, 8); return false; } a.ea = this._poora(a.ea, a.eb, 7 * this._dt); const v = o.kiirus * (kord || 1) * (naoga ? kaik(o).taga : 1); o.lx = Math.cos(a.ea) * v; o.ly = Math.sin(a.ea) * v; o.wd = 0; if (naoga) this.vaata(o, x, y, 8); else o.kp = 1; return true;
  },
  /* Tiirleb sihi ümber raadiusel r (boss; kamp jagab kohad funktsiooniga oota). Seina ees pöörab teisele poole; kui mõlemal pool on sein, ootab näoga sihi poole. */
  tiirle(o, s, r, kord) {
    const a = o.ai, T = this.aeg; if (!a.pool) a.pool = o.id & 1 ? 1 : -1; if (!(a.pt > T)) { a.pt = T + 3 + this.rnd() * 4; if (this.rnd() < .4) a.pool = -a.pool; }
    let n = Math.atan2(o.y - s.y, o.x - s.x) + a.pool * .55, x = s.x + Math.cos(n) * r, y = s.y + Math.sin(n) * r;
    if (o.wt <= 0) { const kinni = !this.ruum.vaba(x, y, o.mask); if (kinni && !(a.pk2 > T)) { a.pool = -a.pool; a.pk2 = T + 1.5; a.pt = T + 3; n += a.pool * 1.1; x = s.x + Math.cos(n) * r; y = s.y + Math.sin(n) * r; a.pk = 0; } else a.pk = kinni ? 1 : 0; }
    if (a.pk) { if (o.wt <= 0) o.wt = .2; } else this._kohale(o, x, y, kord || .7); o.kp = 2; o.ka = Math.atan2(s.y - o.y, s.x - o.x);
  },
  /* Laskja, kes hoiab vahemaad min–max ja näeb sihti (boss; kamba laskja valib koha funktsiooniga laskekoht). Tagastab true, kui võib lasta. Kes hakkas taganema või lähenema, teeb kohe paar sammu: piiri peal ei tammu. */
  hoia(o, s, min, max, kord) {
    const a = o.ai, d = this.d(o, s), n = this.naeb(o, s); if (!n || d > max) a.hs = 1; else if (d < min) a.hs = -1; else if (a.hs < 0 ? d > min + .7 : d < max - .7) a.hs = 0;
    if (a.hs < 0) { this.eemale(o, s.x, s.y, kord || 1, d > min * .6 ? 1 : 0); return d > min * .6; } if (a.hs > 0) { this.astu(o, s.x, s.y, kord || 1); return n && d <= max; } if (a.kylg) this.tiirle(o, s, d, .45); else this.vaata(o, s.x, s.y, 7); return true;
  },
  /* Kas on tema kord lüüa: korraga ründab lähedalt kuni kolm (esimestel aladel kaks) ja kaugelt kuni kaks tavalist vastast; raskemal astmel rohkem. Nii jääb kamba võitlus loetavaks. */
  kord(o, kaug) {
    if (o.boss || o.eliit > 1) return true; const a = tk(o), t = this.aeg, i = kaug ? 2 : 1, max = kaug ? 2 + this.RA.zet : this._kohti(), jada = a.jk > t; let on = kaug ? this._zetK : jada || a.jl > t ? this._zet - (o.def.zet || 1) : this._zet;
    if (t - a.kk > .3) { if (a.kg) a.lt = t; a.kg = 0; } a.kk = t; a.ki = i; const J = this._jrk(i); a.kj = J.n && J.id[0] === o.id ? 1 : 0; if (on >= max) { a.kg = 0; return false; }      // kj: järgmine, astub juba ette
    if (!jada) { const minu = this._ootas(o, a); for (let j = 0; j < J.n && J.p[j] > minu; j++) if (J.id[j] !== o.id && (on += J.z[j]) >= max) { a.kg = 0; return false; } }
    if (!a.kg) a.kg = t; return true;
  },
  /* Löögijada (kolmik) jätkub: lööja koht jääb talle, teine ei võta seda kahe löögi vahel ära ja ta ise ei tagane */
  jatkub(o) { tk(o).jk = this.aeg + .8; },
  /* Kes äsja korda küsisid, kõige kauem oodanud ees. Loetakse kokku kuni 20 korda sekundis; kellel oli kord käes, aga löögini ei jõudnud, see teisi enam ei hoia. */
  _jrk(i) {
    const Q0 = this._jq || (this._jq = [null, { t: -1, n: 0, id: new Int32Array(17), p: new Float64Array(17), z: new Float32Array(17) }, { t: -1, n: 0, id: new Int32Array(17), p: new Float64Array(17), z: new Float32Array(17) }]), J = Q0[i], t = this.aeg; if (t - J.t < .05 && t >= J.t) return J; J.t = t; let n = 0;
    for (const k of this.kurjad) { const b = k.ai.tk; if (b === undefined || b.ki !== i || t - b.kk > .22 || k.tegu || k.surnud || (b.kg && t - b.kg > 1.4)) continue; const p = this._ootas(k, b); if (n === 16 && p <= J.p[15]) continue; let j = n < 16 ? n++ : 15; while (j > 0 && J.p[j - 1] < p) { J.p[j] = J.p[j - 1]; J.id[j] = J.id[j - 1]; J.z[j] = J.z[j - 1]; j--; } J.p[j] = p; J.id[j] = k.id; J.z[j] = k.def.zet || 1; }
    J.n = n; return J;
  },
  _kohti() { return (this.tase < Q.ALGUS.kaks ? 2 : 3) + this.RA.zet; },
  /* Kui kaua on ta löömata olnud; lähem on eespool. Vaba koht läheb sellele, kellel see on suurim, mitte sellele, kes juhtub loendis ees olema. */
  _ootas(o, a) { if (a.lt < -1e8) a.lt = this.aeg - 1; return this.aeg - a.lt - o.kaug * .4; },
  /* ---------- Koht sihi ümber ----------
     Ootab oma korda: võtab ringis (raadius r sihi keskpunktist) oma nurga, naabritest võrdselt kaugele, õõtsub ja astub vahel korraks ligemale. k kiirus kohal olles, w tiirlemine (rad/s), sama kamp samas suunas; ligi: juba löögikaugusel, siis ainult õõtsub. Kelle ja sihi vahel on sein, see tuleb kõigepealt välja. */
  oota(o, s, r, k, w, ligi) {
    const a = tk(o), t = this.aeg; if (a.pt > t && a.pv < 3) { this._edasi(o, s, a); return; } if (a.rt <= t) { if (!this.naeb(o, s)) { this._jalita(o, s, 99, a); return; } a.rt = t + .5 + this.rnd() * .35; this._ringis(o, s, r, a); if (a.st < t - 1) a.st = t + .8 + this.rnd() * 2.6; }
    if (a.rl) r += a.rl * (o.r * 2.2 + .2); let x = Math.sin(t * 1.9 + o.id * 1.7) * .2 + Math.sin(t * 1.2 + o.id * 2.9) * .16; x = ligi ? r + x * .4 : r + x; if (t > a.st && !ligi) { const q = (t - a.st) / .9, e = q < 1 ? Math.sin(q * PI) : 0; if (q < 1) x -= .8 * e * e; else a.st = t + 1.6 + this.rnd() * 3; }
    if (a.rv < 0) x = Math.max(x, Math.min(this.d(o, s), r + 1.6)); else if (w) a.rn += w * .12 * ((t * .037 + (o.grupp || 0) * .37) % 1 < .5 ? 1 : -1); this._ringile(o, s, x, k, a);
  },
  /* Liigub oma nurga (rn) poole raadiusel x. Koht arvutatakse umbes kümme korda sekundis, vahepeal kõnnitakse selle poole edasi (_edasi). */
  _ringile(o, s, x, k, a) {
    const dx = o.x - s.x, dy = o.y - s.y, d = Math.sqrt(dx * dx + dy * dy), n = a.ra = Math.atan2(dy, dx); let u = n; a.ps = n + PI; if (a.rv > 0) { const v = vahe(n, a.rn), m = d < x - .5 ? .2 : .6; u += v > m ? m : v < -m ? -m : v; } a.px = Math.cos(u) * x; a.py = Math.sin(u) * x; a.pk = d > x + 1 ? 1 : k; a.pv = 1; a.pt = this.aeg + .1; this._edasi(o, s, a, 1);      // löömast tulija taandub kõigepealt otse, nägu ees, ja läheb alles siis ringi
  },
  /* Läheb valitud koha poole, koha lähedal aeglustub sujuvalt. Otsuste vahel (0,1 s) hoiab sama kiirust; jälitaja (pv 2) arvutab suuna igal sammul. Kellel on kohani maad, see pöörab end sinnapoole ja kõnnib; koha lähedal ja paar sammu taandudes vaatab sihile otsa (a.pn: keha käigu järgi; kes juba pööras, kõnnib nii kohani välja). */
  _edasi(o, s, a, uus) {
    if (a.pv === 2) { this.astu(o, s.x + a.px, s.y + a.py); return; }
    if (uus) { const px = a.pv === 1 ? s.x + a.px : a.px, py = a.pv === 1 ? s.y + a.py : a.py, ex = px - o.x, ey = py - o.y, e = Math.sqrt(ex * ex + ey * ey); o.lx = o.ly = 0; this._kohale(o, px, py, Math.min(a.pk, e * (a.pk < 1 ? 2.1 : 2.8) / o.kiirus)); a.lx = o.lx; a.ly = o.ly; a.pn = kaik(o).holjub ? 0 : a.pn && this.aeg - a.pu < .3 ? (e > .8 ? 1 : 0) : uus < 2 && e > 1.5 && (e > 3.2 || (!a.vm && o.cv > .45 && ex * Math.cos(a.ps) + ey * Math.sin(a.ps) > -.1 * e)) ? 1 : 0; a.pu = this.aeg; } else { o.lx = a.lx; o.ly = a.ly; }
    o.kp = a.pn ? 1 : 2; o.ka = a.ps;
  },
  /* Pärast lööki läheb sihist mööda teisele poole, mitte sama teed tagasi: nii käib kari sihi ümber ringi */
  _moodub(o, s) { const a = tk(o); a.rn = Math.atan2(o.y - s.y, o.x - s.x) + (o.id & 1 ? 1 : -1) * (.8 + this.rnd() * .8); a.rv = 1; a.rt = this.aeg + .9; a.pt = 0; },
  /* Valib nurga: naabrite vahelt (samas reas) kõige vabama, kuhu saab sihi juurest otse. Väikse vahe pärast kohta ei vaheta. rv −1: siin (koridor, uks) ringis ruumi ei ole; rl: mitmes rida, kui esimene ring on täis. */
  _ringis(o, s, r, a) {
    const ox = o.x - s.x, oy = o.y - s.y, n = Math.atan2(oy, ox), z = (r + 1.1) * (r + 1.1), z0 = r > 1.5 ? (r - 1.5) * (r - 1.5) : 0, oma = ox * ox + oy * oy; let p = TAU, v = TAU, m = 0, ees = 0, naabreid = 0;
    for (const k of this.kurjad) { if (k.siht !== s || k === o || !k.arkvel || k.surnud || k.peidus || k.mask !== o.mask) continue; const dx = k.x - s.x, dy = k.y - s.y, q = dx * dx + dy * dy; if (q > 30) continue; m++; if (q > z || q < z0) continue; naabreid++; if (q < oma) ees++; const b = k.ai.tk, w = vahe(n, b === undefined || b.ra > 50 || k.tegu ? Math.atan2(dy, dx) : b.ra); if (w >= 0) { if (w < p) p = w; if (TAU - w < v) v = TAU - w; } else { if (-w < v) v = -w; if (TAU + w < p) p = TAU + w; } }
    a.rm = m; a.rl = Math.min(3, Math.floor(ees / Math.max(4, r * 2.7 / o.r))); const e = naabreid ? R.piira((p - v) / 2, -1.4, 1.4) : 0; if (a.rv > 0 && Math.abs(e) < .24 && Math.abs(vahe(n, a.rn)) < .7 && this.ruum.kiir(s.x, s.y, s.x + Math.cos(a.rn) * r, s.y + Math.sin(a.rn) * r, o.mask)) return; a.rv = -1; for (let i = 0; i < 7; i++) { const u = n + (i === 0 ? e : i === 1 ? e * .5 : i === 2 ? 0 : (i & 1 ? 1 : -1) * (i > 4 ? 1.3 : .65)), x = s.x + Math.cos(u) * r, y = s.y + Math.sin(u) * r; if (this.ruum.kiir(s.x, s.y, x, y, o.mask)) { a.rn = u; a.rv = 1; return; } }
  },
  /* Lähivõitleja ühine alus: tuleb ligi, küsib korda ja lööb (tagastab true), muidu ootab ringis. u löögi ulatus, valmis kas löök on taastunud, r ring, k kiirus oodates, w tiirlemine. Kui kohti jagub kõigile, ei astu ta tagasi, vaid ootab seal, kus on. */
  kallale(o, s, u, valmis, r, k, w) {
    const a = tk(o), t = this.aeg, uus = valmis && !a.vm, jada = a.jk > t; a.vm = valmis ? 1 : 0; if (a.pt > t && !uus) { this._edasi(o, s, a); return false; } const dx = o.x - s.x, dy = o.y - s.y, d = Math.sqrt(dx * dx + dy * dy) - s.r * .6; if (d > 6.5 || !this.naeb(o, s)) { this._jalita(o, s, d, a); return false; }
    if (valmis && d < r + 1.5) { if (this.kord(o)) { if (d < u) { a.lt = t; a.lg = a.pt = 0; this.vaata(o, s.x, s.y, kaik(o).poore || 9); return true; } a.lg = t + .4; a.lk = .75; } else if (a.kj && a.lg <= t) { a.lg = t + .4; a.lk = .92; } } else if (jada) { a.lg = t + .2; a.lk = .85; }      // lg: tuleb ligi (vähemalt 0,4 s, et ta edasi-tagasi ei tõmbleks); järgmine järjekorras tuleb juba löögikaugusele
    if (a.lg > t) { let x = u * a.lk + s.r * .6; if (o.selg > .3 && a.mb < t) { a.mk = this._mahub(o, s, x, a) ? 1 : 0; a.mb = t + (a.mk ? 2.5 : .8); } if (a.mk && a.mb > t && Math.abs(vahe(Math.atan2(dy, dx), a.rn)) > .4) x += o.r * 2 + .15; this._ringile(o, s, x, a.lk < .9 ? 1 : k, a); } else if (a.rm < this._kohti()) this.oota(o, s, Math.min(r, R.piira(d, u * .55, u * .92) + s.r * .6), k, w, 1); else this.oota(o, s, r, k, w); return false;
  },
  /* Kord on käes, aga teised on ees: otsib sihi ümber lähima nurga, kuhu ta löögikaugusel mahub, ja läheb sinna teiste tagant ringiga (kui sein on ees, siis sealtpoolt ei saa). Muidu tõukaks ta neid selga ja seisaks seal, kuni eesolija liigub. */
  _mahub(o, s, x, a) {
    const n = Math.atan2(o.y - s.y, o.x - s.x), p = o.id & 1 ? 1 : -1, tee = x + o.r * 2 + .15; let kinni = 0; for (let i = 1; i < 17; i++) {
      const pool = i & 1, u = n + (pool ? p : -p) * ((i + 1) >> 1) * .36, cu = Math.cos(u), su = Math.sin(u), px = s.x + cu * x, py = s.y + su * x; if (kinni & (1 << pool)) continue; if (!this.ruum.kiir(s.x, s.y, s.x + cu * tee, s.y + su * tee, o.mask)) { kinni |= 1 << pool; continue; } let ok = true;
      for (const k of this.kurjad) { const dx = k.x - px, dy = k.y - py, m = o.r + k.r; if (dx < m && dx > -m && dy < m && dy > -m && dx * dx + dy * dy < m * m && k !== o && k.arkvel && !k.surnud && !k.peidus && (k.mask === LENDAB) === (o.mask === LENDAB)) { ok = false; break; } } if (ok) { a.rn = u; a.rv = 1; a.rt = this.aeg + 2; return true; }
    } return false;
  },
  /* Jälitab: taibukas lõikab nurka (läheb sinna, kuhu siht jookseb) ja kamp hajub laiali; rumal tuleb otse järele */
  _jalita(o, s, d, a) {
    let x = 0, y = 0; if (o.def.taip && d < 16) { const vx = s.kx || 0, vy = s.ky || 0, e = vx * vx + vy * vy > 1 ? Math.min(1, d * .1) : 0, u = Math.atan2(s.y - o.y, s.x - o.x) + PI / 2, w = ((o.id % 5) - 2) * Math.min(1.1, d * .09); x = vx * e + Math.cos(u) * w; y = vy * e + Math.sin(u) * w; if (!this.ruum.kiir(s.x, s.y, s.x + x, s.y + y, o.mask)) x = y = 0; } a.px = x; a.py = y; a.pv = 2; a.pt = this.aeg + .2; this._edasi(o, s, a);
  },
  /* Laskja koht: sihist min–max kaugusel, vaba joonega (ei seina ega teise vastase taga), teistest eemal. Uue valib pärast lasku (a.kT = 0), kui siht tuleb ligi või joon jääb kinni. valmis: kas lask on taastunud; taga = 1: toetaja, hoiab teiste taha. Tagastab true, kui siit võib kohe lasta (kinnise joonega alles siis, kui vaba kohta kahe sekundiga ei leidunud). */
  laskekoht(o, s, min, max, k, valmis, taga) {
    const a = tk(o), t = this.aeg, uus = valmis && !a.vm; a.vm = valmis ? 1 : 0; if (a.pt > t && !uus) { this._edasi(o, s, a); return false; } const d = this.d(o, s), n = this.naeb(o, s); if (d > max + 2 || (!n && d > min)) { a.kv = 0; a.px = a.py = 0; a.pv = 2; a.pt = t + .12; this._edasi(o, s, a); return false; } if (!taga && a.jT <= t) { a.jT = t + .2; a.jv = n && this._joonVaba(o, o.x, o.y, s) ? 1 : 0; }
    if (a.kH <= t && ((a.kT <= t && (valmis || o.cv > .5)) || d < min || (!a.jv && !taga && (!a.kv || H(a.kx - o.x, a.ky - o.y) < .5 || !this._joonVaba(o, a.kx, a.ky, s))))) { a.kT = t + 2.2 + this.rnd() * 1.6; a.kH = t + .7; this._valiKoht(o, s, min, max, taga, a); }
    if (a.jv || !valmis) a.kb = 0; else if (!a.kb) a.kb = t; if (d > min * .6) a.nl = -.5; else if (a.nl < 0 || (o.x - a.nx) * (o.x - a.nx) + (o.y - a.ny) * (o.y - a.ny) > .36) { a.nl = t; a.nx = o.x; a.ny = o.y; } const lase = !!valmis && n && d < max && (d > min * .6 || t - a.nl > 1) && !!(taga || a.jv || t - a.kb > 2);      // nl: mis ajast on siht liiga ligidal ja taganeda ei saa (nurgas): siis laseb ikka
    if (a.kv) { const w = d > min ? Math.sin(t * 1.15 + o.id * 2.1) * .42 / d : 0; a.px = a.kx - (s.y - a.ky) * w; a.py = a.ky + (s.x - a.kx) * w; a.pk = d < min ? 1 : k; a.pv = 3; a.ps = Math.atan2(s.y - o.y, s.x - o.x); a.pt = lase ? 0 : t + .1; this._edasi(o, s, a, valmis || o.cv < .5 ? 2 : 1); } else if (!n) { a.px = a.py = 0; a.pv = 2; a.pt = t + .3; this._edasi(o, s, a); } else { if (d < min) this.eemale(o, s.x, s.y, 1, 1); this.vaata(o, s.x, s.y, kaik(o).poore || 9); } return lase;      // kes sihti ei näe ega leia vaba joonega kohta, tuleb nurga tagant välja: muidu seisaks ta ukse taga lõputult
  },
  /* Lask läks teele: valib järgmiseks uue koha */
  vahetab(o) { tk(o).kT = 0; },
  /* Kas punktist (x, y) sihini on joon teistest vastastest vaba */
  _joonVaba(o, x, y, s) { const dx = s.x - x, dy = s.y - y, d = Math.sqrt(dx * dx + dy * dy) || 1; for (const k of this.kurjad) { if (!k.arkvel || k === o || k.surnud) continue; const ax = k.x - x, ay = k.y - y, u = (ax * dx + ay * dy) / d; if (u > .4 && u < d - .5 && Math.abs(ax * dy - ay * dx) < (k.r + .15) * d && !k.peidus && !k.def.lend) return false; } return true; },
  /* Proovib 14 kohta sihi ümber: lähedal, teised ei ole ees (toetajal vastupidi), otse mindav, kellestki teisest eemal */
  _valiKoht(o, s, min, max, taga, a) {
    const L = this._lahi || (this._lahi = []), n0 = Math.atan2(o.y - s.y, o.x - s.x), pool = this.rnd() < .5 ? 1 : -1; L.length = 0; for (const k of this.kurjad) if (k.arkvel && k !== o && !k.surnud && !k.peidus && Math.abs(k.x - s.x) < max && Math.abs(k.y - s.y) < max) L.push(k); let b = -1e9; a.kv = 0;
    for (let i = 0; i < 7; i++) { const w = n0 + (i & 1 ? pool : -pool) * ((i + 1) >> 1) * .42, cw = Math.cos(w), sw = Math.sin(w); for (let j = 0; j < 2; j++) {
      const r = min + (max - min) * (j ? .72 : .3), x = s.x + cw * r, y = s.y + sw * r, e = H(x - o.x, y - o.y); let p = -e * .4 - (e < .9 ? 1 : 0), vaba = true; if (p <= b || !this.ruum.vaba(x, y, o.mask) || !this.ruum.naeb(s.x, s.y, x, y)) continue;
      for (const k of L) { const ax = k.x - x, ay = k.y - y; if (ax < 1.4 && ax > -1.4 && ay < 1.4 && ay > -1.4) p -= 1; const u = -ax * cw - ay * sw; if (vaba && u > .4 && u < r - .5 && Math.abs(ay * cw - ax * sw) < k.r + .15 && !k.def.lend) vaba = false; } if (vaba !== !taga) p -= 2.6; if (p <= b) continue; if (!this.ruum.otse(o.x, o.y, x, y, o.rk * .85, o.mask)) p -= 2; if (p > b) { b = p; a.kx = x; a.ky = y; a.kv = 1; }
    } }
  },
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
  /* Naaber b on suunas (nx, ny), vahe g meetrit. Kes kõnnib, möödub temast juba enne kokkupõrget ja hoiab ühte poolt; kui ei mahu, siis aeglustab, mitte ei lükka tagant. Mõju (o.rx, o.ry, o.rb) arvutatakse 20 korda sekundis ja läheb silutult (o.tx, o.ty, o.tb) järgmiste sammude soovi sisse. */
  _mooda(o, b, nx, ny, g, so) {
    const ex = o.ex, ey = o.ey, ees = nx * ex + ny * ey; if (g < .3) { const f = (.3 - (g > -.15 ? g : -.15)) * 2.6 * so; o.rx -= nx * f; o.ry -= ny * f; } if (ees < .3 || g > o.kv) return;
    const l = o.ll, laheneb = (o.kx - b.kx) * nx + (o.ky - b.ky) * ny; if (laheneb < l * .3) return; const f = (1 - (g > 0 ? g / o.kv : 0)) * (ees - .3) * 1.43 * Math.min(1, laheneb / l * 2 - .6), T = this.aeg; if (o.mt < T) { const k = ex * ny - ey * nx; o.mp = k > .1 ? -1 : k < -.1 ? 1 : o.id & 1 ? 1 : -1; } o.mt = T + .6;
    const z = f * o.mp * (o.kp === 2 ? .35 : o.wo ? 1 : .55); o.rx -= ey * z; o.ry += ex * z; if (f > o.rb) o.rb = f < 1 ? f : 1;      // tiirutaja hoiab vahet, kitsas käigus oodatakse järjekorras
  },
  /* Kaks ligidast: i on ärkvel. Kõndija hoiab vahet (_mooda), kattuvus kaob sujuvalt (asend ei hüppa); raske, lööja ja magaja nihkuvad vähem. */
  _paar(i, k, dx, dy, d, m, dt, N) {
    const o = N[i], b = N[k], g = d - m, so = GK[k] / (GK[i] + GK[k]); if (d < 1e-3) { dx = Math.cos(o.id); dy = Math.sin(o.id); d = 1; } dx /= d; dy /= d;
    if (GL[i] & 8) this._mooda(o, b, dx, dy, g, so); if (GL[k] & 8) this._mooda(b, o, -dx, -dy, g, 1 - so); if (g > -.02 || (o.nukk && b.nukk)) return;
    const p = Math.min((-.02 - g) * (1 - Math.exp(-(16 - g / m * 40) * dt)), 3 * dt); o.x -= dx * p * so; o.y -= dy * p * so; b.x += dx * p * (1 - so); b.y += dy * p * (1 - so); this.ruum.vabasta(o); this.ruum.vabasta(b); GX[i] = o.x; GY[i] = o.y; GX[k] = b.x; GY[k] = b.y;
  },
  /* ---------- Olendid ei seisa üksteise sees ----------
     Kambas on sadu paare ja enamik neist on kaugel: kaugust võrreldakse arvude loendites (GX, GY koht, GR raadius, GK kaal, GL märgid: 1 vahele, 2 ärkvel, 4 lendab, 8 kõnnib), olendi enda välju loetakse alles siis, kui teine on ligidal.
     Iga paar tuleb ette üks kord: oma ruudus järgmised ja neli ruutu edasi. */
  _lahuta(dt) {
    const me = this.me, P = this._pea, J = this._jarg, N = this._gn, C = this._gc, n = N.length, w = this._gw, koik = P.length, labi = me.surnud || (me.syst && me.syst.labi) || me.muutlik, ees = (this._eesT = (this._eesT || 0) - dt) <= 0; if (ees) this._eesT = Math.max(0, this._eesT + .05);
    for (let i = 0; i < n; i++) { const o = N[i], v = o.arkvel, u = v && o.nukk; if (ees) o.rx = o.ry = o.rb = 0; GX[i] = o.x; GY[i] = o.y; GR[i] = o.r * .95; GK[i] = u || o.nukk ? 1e6 : (o.def.paigal || o.boss ? 50 : o.kaal) * (!v ? 6 : o.tegu ? 2.5 : 1); GL[i] = (o.surnud || o.peidus || o.syst ? 1 : 0) | (v ? 2 : 0) | (o.mask === LENDAB ? 4 : 0) | (ees && v && !u && o.ll ? 8 : 0); }
    for (let i = 0; i < n; i++) {
      const fi = GL[i]; if (fi & 1) continue; const c = C[i], cx = c % w, r = GR[i]; let x = GX[i], y = GY[i];
      for (let z = 0; z < 5; z++) {
        let k; if (!z) k = J[i]; else { const q = z === 1 ? c + 1 : c + w + z - 3; if (q >= koik || (z === 2 ? !cx : z !== 3 && cx === w - 1)) continue; k = P[q]; }
        for (; k >= 0; k = J[k]) {
          const fk = GL[k], f = fi | fk; if (fk & 1 || !(f & 2) || (fi ^ fk) & 4) continue; const dx = GX[k] - x, dy = GY[k] - y, m = r + GR[k], q = dx * dx + dy * dy, piir = f & 8 ? m + .95 : m; if (q >= piir * piir) continue;
          if (fi & 2) this._paar(i, k, dx, dy, Math.sqrt(q), m, dt, N); else this._paar(k, i, -dx, -dy, Math.sqrt(q), m, dt, N); x = GX[i]; y = GY[i];
        }
      }
    }
    if (!labi) for (const o of this.kurjad) { if (!o.arkvel || o.surnud || o.peidus || o.syst || (o.mask === LENDAB && !o.boss)) continue; const dx = me.x - o.x, dy = me.y - o.y, m = me.r + o.r * .85, q = dx * dx + dy * dy; if (q >= m * m || o.labip < .05) continue; if (q < 1e-6) { o.x -= Math.cos(o.id) * .01; o.y -= Math.sin(o.id) * .01; continue; } const d = Math.sqrt(q), ko = o.nukk ? 1e6 : o.def.paigal || o.boss ? 60 : o.kaal * (o.tegu ? 2 : 1), so = me.kaal / (ko + me.kaal), p = (m - d) * (1 - Math.exp(-42 * dt)); o.x -= dx / d * p * so; o.y -= dy / d * p * so; me.x += dx / d * p * (1 - so); me.y += dy / d * p * (1 - so); this.ruum.vabasta(me); this.ruum.vabasta(o); }
    if (!labi) for (const n of this.olendid) if (n.kes === 'npc' && !n.peidus) { const dx = me.x - n.x, dy = me.y - n.y, d = H(dx, dy), m = me.r + n.r; if (d < m && d > 1e-4) { me.x += dx / d * (m - d); me.y += dy / d * (m - d); this.ruum.vabasta(me); } }
    const S = this.sobrad; for (let i = 1; i < S.length; i++) for (let j = i + 1; j < S.length; j++) { const a = S[i], b = S[j], dx = b.x - a.x, dy = b.y - a.y, d = H(dx, dy), m = (a.r + b.r) * .9; if (d < m && d > 1e-3) { const p = (m - d) * .3; a.x -= dx / d * p; a.y -= dy / d * p; b.x += dx / d * p; b.y += dy / d * p; this.ruum.vabasta(a); this.ruum.vabasta(b); } }
  },
  /* ---------- Kaaslased ---------- */
  _kaaslane(o, dt) {
    const k = o.kaas, me = this.me, dm = o.kaug, D = o.def; if (D.kaasMote && D.kaasMote(this, o, dt) === true) return;
    /* Käsil võitlus jääb pooleli alles siis, kui kangelane on päris kaugel: ta võib ise eemale taanduda ja abilised aitavad edasi (ka sõpra) */
    const s0 = o.siht, voitleb = !!(s0 && !s0.surnud && s0.kes === 'kuri' && s0.arkvel && !s0.peidus && this.d(s0, o) < 12 && dm < 26);
    if (dm > (voitleb ? 26 : 20) || (!voitleb && dm > 11 && !this.naeb(o, me) && (o.ai.kadus = (o.ai.kadus || 0) + dt) > 2.5)) { const p = this.ruum.lahivaba(me.x + this.rnd() * 2 - 1, me.y + this.rnd() * 2 - 1, o.mask, 5); if (p) { o.x = p.x; o.y = p.y; o.ai.kadus = 0; this.fx({ k: 'tolm', x: o.x, y: o.y, z: .2, r: .5 }); } return; } if (dm < 9) o.ai.kadus = 0;
    if (!o.siht || o.siht.surnud || o.siht.kes !== 'kuri' || o.siht.peidus || o.sihtT <= 0) { o.sihtT = .6; let b = null; const v = this._viimane; if (v && v.def && !v.surnud && v.arkvel && !v.peidus && this.d(v, me) < 11) b = v; else if (voitleb && dm > 9) b = s0; else { let bd = 1e9; for (const q of this.lahedal(me.x, me.y, 9, 'kuri')) { if (!q.arkvel || q.peidus || q.eiSihi) continue; const d = this.d(q, o) + this.d(q, me) * .4 - (q.mark ? 4 : 0); if (d < bd && this.naeb(o, q)) { bd = d; b = q; } } if (!b && dm > 6) for (const w of this.sobrad) if (w.kes === 'sober' && !w.surnud && !w.maas && this.d(w, o) < 12) { for (const q of this.lahedal(w.x, w.y, 8, 'kuri')) { if (!q.arkvel || q.peidus || q.eiSihi) continue; const d = this.d(q, o); if (d < bd && this.naeb(o, q)) { bd = d; b = q; } } } } o.siht = b; }
    const s = o.siht; if (s && dm < 26) {
      const d = this.d(o, s) - s.r - o.r * .5, kaugelt = !!k.las; if (d < k.ulatus && this.naeb(o, s)) { this.vaata(o, s.x, s.y, 12); if (!(o.cd.lyok > 0)) { o.cd.lyok = k.lyok * (.9 + this.rnd() * .2); this.alusta(o, D.anim && D.anim.lyo || 'lyo', Math.min(.3, k.lyok * .35), Math.min(.6, k.lyok * .7), S => { if (s.surnud) return; if (kaugelt) { S.lase({ k: k.las, x: o.x, y: o.y, z: o.z + .8, suund: Math.atan2(s.y - o.y, s.x - o.x), kiirus: k.lk || 12, otsib: 4, siht: s, ulatus: k.ulatus + 4, kes: o, tabas: (S2, q) => { S2._kaasTabas(o, q); } }); } else if (S.d(o, s) - s.r - o.r < k.ulatus + .7) S._kaasTabas(o, s); }); } else if (k.tants) this.tiirle(o, s, k.ulatus * .8 + s.r + o.r, .5); } else this.astu(o, s.x, s.y, 1); return;
    }
    const a = (o.id % 7) / 7 * TAU, r = 1.7 + (o.id % 3) * .4; if (dm > 3) this.astu(o, me.x, me.y, dm > 6 ? 1.25 : 1); else { const x = me.x + Math.cos(a) * r, y = me.y + Math.sin(a) * r; if (H(x - o.x, y - o.y) > .7 && this.ruum.vaba(x, y, o.mask)) this.astu(o, x, y, .6); }
  },
  /* Nõia tavalöök juhatab: hinged lähevad kohe tabatu kallale ja löövad teda 4 s jooksul 30% tugevamini (kütil teeb sama „Jäljemärk") */
  _juhata(q) {
    if (!q || !q.def || !(q.elu > 0) || q.kes !== 'kuri') return; const omad = this.sobrad.filter(o => o.kaas && !o.surnud); if (!omad.length) return;
    if (!(q.juhatus > this.aeg)) this.fx({ k: 'ring', x: q.x, y: q.y, r: q.r + .35, t: .45, varv: '#caa4ff' }); q.juhatus = this.aeg + 4; for (const o of omad) { o.siht = q; o.sihtT = 4; }
  },
  _kaasTabas(o, s) { const k = o.kaas, n = this.kahjusta(o, s, this.kaasKahju(o, s.juhatus > this.aeg ? 1.3 : 1), Object.assign({ osk: k.osk || null, vap: k.vap || .6 }, k.info)); if (n > 0 && k.tabas) k.tabas(this, o, s, n); if (n > 0 && s.elu > 0 && !s.boss && s.siht === this.me && this.rnd() < (k.peibutab || .25)) { s.siht = o; s.sihtT = 2; } if (n > 0) this.konks('kaaslane', o, { siht: s, n }); return n; },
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
