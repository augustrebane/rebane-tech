/* Tehtud skriptiga rpg/inglise/tolge.js failist demo/rpg/sim-vari.js. Ära muuda käsitsi. */
'use strict';
/* Taevaraud, sinu vari on saare ainus õhtu (rpg/MAAILM2.md, „Uus võte"; rpg/saar2/JUHIS.md, jaotis 4). Osa simulatsioonist, laetakse enne faili sim.js.
   REEGEL kehtib alal, millel on väli ilm.vari. Langenud vastane hõõgub 3 s (o.argeb). Kui mõne kangelase vari selle ajaga peale jõuab, jääb ta magama ja suust lendab liblikas (4% elu, 6 väge);
     muidu tõuseb ta 40% eluga, ühe korra. Kogemus, saak ja loendurid tulevad ainult esimesel langemisel. Tavalise vastase elu on seal ×.85. Ilma väljata ilm.vari (Loojasaar, maa all) ei muutu midagi.
     Ei tõuse: kutsutud (kaob liblikata), juba korra tõusnu, o.eiTouse (risti löödud, uinub kohe) ja see, kelle hinge nõid ära võttis. Kuldse võruga (o.voru) langenut vari ei kata.
   Vari on riba 8 × 2 m kangelasest valguse vastassuunas (ilm.suund). Suures varjus (kaart.suurvari) kangelasel oma varju ei ole ja läbi seina see ei lange.
   R.vari.kehtib(S) · R.vari.on(S, o) → kas olend on praegu mõne varju sees (reeglita alal alati tõene) · R.vari.katab(S, o, h) → sama, aga ainult seal, kus reegel kehtib; h: ainult selle kangelase vari
   R.vari.kelle(S, o) → kelle vari ta peal on või null · R.vari.suund(S) → varju suund radiaanides
   R.vari.riba(S, h) → { x, y, suund, l, w } või null · R.vari.lisa(S, { x, y, kestus, suund, l, w }) → ajutine vari (S.lisavarjud) · R.vari.enneSurma(S, o, kes, inf): bossi põlvitamine (def.enneSurma)
   S.paigal: mitu sekundit on kangelane järjest paigal seisnud (loeb ainult juhtimist: kiskumine ja tõuge ei sega) · S.rahus: sama, aga pihta saamine alustab otsast
   S.sona = { id, osa 0…1 }: bossi viimane sõna. Tingimus on koletise def.sonaAeg(S, o), täitudes kutsutakse def.sona(S, o, h). Tavaliselt peab boss olema kangelase varjus 2 s; def.sonaKoht(S, o, h) ja def.sonaT annavad oma koha ja aja (Koit).
   VALGUSVIHK (laternakratt, def.viht = { r, nurk kraadides }): kes on ärkvel latern-olendi vihus, sellel ei ole varju, ja mis on vihus, seda vari ei kata. S._vihud = praegused vihud, h._valge = kangelane on vihus.
   LATERN (S.varn = { x, y } või null, seab Koit): valgus tuleb ajutiselt sellest kohast, mitte ilmast, ja iga kangelase vari langeb sealt eemale.
   Kui reegel hakkab kehtima keset mängu (ülesõidul läheb päeva serv üle paadi), hõõguvad ja tõusevad ka need, kes enne seda langesid.
   KOOS MÄNGIDES otsustab see seade, mis koletist juhib, kõigi kangelaste varjude järgi. Surm ja tõus lähevad teistele nagu vanasti; uinumine, võru, rist, koopalatern ja bossi põlvitamine sõnumiga „vari" (_variSonum). */
(function (G) {
const R = G.RPG = G.RPG || {}, OSAD = R.simOsad = R.simOsad || {}, V = R.vari = R.vari || {};
const H = Math.hypot, num = v => (typeof v === 'number' && isFinite(v) ? v : 0);
Object.assign(V, { L: 8, W: 2, TOUS: 3, OSA: .4, ELU: .85, SONA: 2, LIBLIKAS: .04, VAGI: 6, POLVILI: 3, POLVEOSA: .15 });
/* Laused mängijale (rpg/MAAILM2.md): esimese ja kolmanda tõusnu järel */
V.LAUSE = 'Cover a fallen enemy with your shadow, or it rises again after three seconds.';
V.NOUANNE = 'Keep the light behind you: your shadow falls to the lower left.';
V.NATUKE = '“A little longer.”';

/* Varju suund ühikvektorina. Ülesõidul muutub ilm võitluse ajal, sellepärast võrreldakse väärtusi, mitte objekti. */
const suund = S => { const v = S.kaart.ilm && S.kaart.ilm.suund, x = v ? num(v[0]) : -.38, y = v ? num(v[1]) : .92, q = S._vs || (S._vs = { x: 9, y: 9, c: 1, s: 0, a: 0 }); if (q.x !== x || q.y !== y) { const l = H(x, y) || 1; q.x = x; q.y = y; q.c = -x / l; q.s = -y / l; q.a = Math.atan2(q.s, q.c); } return q; };
/* Kelle vari: kui põleb Koidu latern (S.varn), siis langeb see laternast eemale, muidu nagu ilm ütleb */
const LQ = { x: 0, y: 0, c: 1, s: 0, a: 0 };
const kelleSuund = (S, h) => { const v = S.varn; if (!v || !h) return suund(S); const dx = h.x - v.x, dy = h.y - v.y, d = H(dx, dy); if (d < .15) return suund(S); LQ.c = dx / d; LQ.s = dy / d; LQ.a = Math.atan2(dy, dx); return LQ; };
const suures = (a, x, y) => !!a.suurvari && a.suurvari[Math.floor(y) * a.w + Math.floor(x)] > 0;
const sees = (S, c, s, x, y, l, w, o) => { const dx = o.x - x, dy = o.y - y, r = o.r * .6, u = dx * c + dy * s; if (!(u > -r && u < l + r)) return false; const v = dy * c - dx * s; return v < w / 2 + r && v > -w / 2 - r && S.ruum.naeb(x, y, o.x, o.y); };
/* Kas punkt on mõne laternakrati valgusvihus. Vihk käib keha suunas (o.suund), nii on see igas seadmes sama. */
const vihus = (S, x, y) => { const L = S._vihud; if (!L || !L.length) return false; for (const k of L) { const v = k.def.viht, dx = x - k.x, dy = y - k.y, d = H(dx, dy); if (d > v.r || d < .6) continue; let a = Math.abs(Math.atan2(dy, dx) - k.suund) % (Math.PI * 2); if (a > Math.PI) a = Math.PI * 2 - a; if (a < v.nurk * Math.PI / 360 && S.ruum.naeb(k.x, k.y, x, y)) return true; } return false; };
V.vihus = vihus;
const varjutab = (S, q, h, o) => !h.surnud && !h.eemal && !h._valge && !suures(S.kaart, h.x, h.y) && sees(S, (q = S.varn ? kelleSuund(S, h) : q).c, q.s, h.x, h.y, V.L * (h.variK || 1), V.W * (h.variK || 1), o);

V.kehtib = S => !!(S.kaart.ilm && S.kaart.ilm.vari);
V.suund = (S, h) => kelleSuund(S, h).a;
V.elu = (S, d) => (S.kaart.ilm && S.kaart.ilm.vari && !d.boss ? V.ELU : 1);
V.katab = (S, o, h) => {
  if (!V.kehtib(S) || !o || vihus(S, o.x, o.y)) return false; const q = suund(S); if (h) return varjutab(S, q, h, o); if (varjutab(S, q, S.me, o)) return true; for (const s of S.teised) if (varjutab(S, q, s, o)) return true;
  if (S.lisavarjud) for (const z of S.lisavarjud) if (sees(S, z.c, z.s, z.x, z.y, z.l, z.w, o)) return true; return false;
};
V.on = (S, o) => !V.kehtib(S) || V.katab(S, o);
/* Kas ta on kangelase enda varjus, ka seal, kus varju reegel ei kehti (Õhtu toojad, loot2-eri.js). Varju suurus (1…1,5) käib kangelasega kaasas ja läheb sõnumiga „m" teistele. */
V.alla = (S, o) => (V.kehtib(S) ? V.katab(S, o, S.me) : varjutab(S, suund(S), S.me, o));
V.suurus = (S, k) => { S.me.variK = Math.max(1, Math.min(1.5, num(k) || 1)); saada(S, 'm', S.me.variK); };
/* Kelle vari ta peal on (kangelane või sõber); null, kui kellegi oma ei ole */
V.kelle = (S, o) => { if (V.katab(S, o, S.me)) return S.me; for (const s of S.teised) if (V.katab(S, o, s)) return s; return null; };
V.riba = (S, h) => { if (!V.kehtib(S) || !h || h.surnud || h.eemal || h._valge || suures(S.kaart, h.x, h.y)) return null; const q = kelleSuund(S, h); return { x: h.x, y: h.y, suund: q.a, l: S.ruum.pikkus(h.x, h.y, q.a, V.L * (h.variK || 1), 2), w: V.W * (h.variK || 1) }; };
V.lisa = (S, v) => {
  if (!V.kehtib(S) || !v || !isFinite(v.x) || !isFinite(v.y) || suures(S.kaart, v.x, v.y)) return null; const q = suund(S), a = v.suund === undefined ? q.a : num(v.suund), t = num(v.kestus) || 3, z = { x: v.x, y: v.y, suund: a, c: Math.cos(a), s: Math.sin(a), l: num(v.l) || V.L, w: num(v.w) || V.W, t, kestus: t };
  (S.lisavarjud || (S.lisavarjud = [])).push(z); if (S.lisavarjud.length > 12) S.lisavarjud.shift(); if (!v.vork) saada(S, 'l', r2(z.x), r2(z.y), r2(a), r2(z.l), r2(z.w), r2(t)); return z;
};
/* Boss ei jää kohe maha: 3 s on ta põlvili ja kui vari peale ei jõua, tõuseb korra 15% eluga. Kellele viimane sõna on öeldud (o.eiTouse) või kes on juba tõusnud, see langeb kohe. */
V.enneSurma = (S, o, kes, inf) => { if (!V.kehtib(S) || o.eiTouse || o.tousnud || o.lopeb) { o.polvili = 0; return true; } o.polvili = o.argeb = V.POLVILI; o._tapja = kes || null; o._tapinf = inf || null; o.elu = 1; o.st = {}; o.stt = {}; o.murtud = 0; o.peidus = 0; o.puutumatu = o.viga = V.POLVILI + .2; S._anim(o, 'viga', 0, V.POLVILI + .2); polvitab(S, o); saada(S, 'p', o.vid, V.POLVILI); return false; };
const polvitab = (S, o) => S.fx({ k: 'argeb', id: o.id, x: o.x, y: o.y, t: V.POLVILI });

/* ---------- Sõnum „vari" teistele seadmetele (koos.js): kindel nagu surm ja tõus. koos.js seda liiki ei tunne, seega võtab selle vastu siinne funktsioon. ---------- */
const r2 = v => Math.round(v * 100) / 100, saada = (S, mis, ...a) => { const k = S.koos; if (k && k.side && !k.vait && a[0] !== undefined && S.teised.length) k.side.teata('vari', mis, ...a); };
V.saada = saada;
const kuulab = S => {
  const P = S.koos && Object.getPrototypeOf(S.koos); if (!P || !P.saab || P._variKuulab) return; P._variKuulab = 1; const vana = P.saab;
  P.saab = function (liik, a, vanus, kes) { if (liik !== 'vari' || !Array.isArray(a)) return vana.call(this, liik, a, vanus, kes); const s = this.sobrad.get(kes); if (s && this.S._variSonum) this.S._variSonum(this, s, a); return true; };
};

OSAD.vari = {
  /* Iga samm (sim.js, _samm). Kus reeglit ei ole ja keegi ei hõõgu, on see paar võrdlust. */
  _vari(dt) {
    const me = this.me; this.paigal = me.surnud || me.syst || me.tegu || me.kx * me.kx + me.ky * me.ky > .1225 ? 0 : (this.paigal || 0) + dt; this.rahus = this.aeg - num(me.saiT) < .1 ? 0 : Math.min(this.paigal, (this.rahus || 0) + dt);
    { const L = this._vihud || (this._vihud = []); L.length = 0; for (const o of this.kurjad) if (o.def.viht && o.arkvel && !o.surnud && !o.peidus && o.anim.n !== 'viga' && !(o.st.jaat > 0)) L.push(o); me._valge = L.length && !me.surnud ? vihus(this, me.x, me.y) : false; for (const s of this.teised) s._valge = L.length && !s.surnud ? vihus(this, s.x, s.y) : false; }
    if (this.koos) kuulab(this); const on = V.kehtib(this); if (on && this._oliOo) for (const o of this.olendid) if (o.kes === 'kuri' && o.surnud && o.surnud < 28 && !o.kutsutudHing) this._langes(o); this._oliOo = !on;      // päev jõudis kohale (ülesõit): ka need, kes öösel langesid ja veel maas on, hakkavad hõõguma
    if (on) for (const o of this.kurjad) if (o.def.varjus !== undefined && !o.surnud && !o.nukk) o.def.varjus(this, o, dt); const L = this._langenud; if (L && L.length) { let n = 0; for (let i = 0; i < L.length; i++) if (this._langenu(L[i], dt)) L[n++] = L[i]; L.length = n; }
    const Z = this.lisavarjud; if (Z && Z.length) { let n = 0; for (const z of Z) if ((z.t -= dt) > 0) Z[n++] = z; Z.length = n; } const Y = this._voruga; if (Y && Y.length) { let n = 0; for (const o of Y) { if (o.voruT < this.aeg) o.voru = 0; if (o.voru && !o.kaob) Y[n++] = o; } Y.length = n; }
    if (this.tantsuring) this._tants(dt); const b = this.boss; if (b && b.def.igal) b.def.igal(this, b, dt); else if (this.varn) this.varn = null; if (b && b.polvili > 0) this._polvitab(b, dt); if (b && b.def.sona) this._sona(b, dt); else if (this.sona) this.sona = null;
  },
  /* Vastane langes (sim.js, _sure): kas ta hõõgub ja tõuseb */
  _langes(o) {
    if (o.kutsutud || o.kaob || o.boss || o.langenud || !V.kehtib(this)) { const L = this._langenud, i = L ? L.indexOf(o) : -1; if (i >= 0) { L.splice(i, 1); o.argeb = 0; } return; }      // võrgus võivad tõus ja teine surm tulla ühe pakiga: siis oli ta veel esimese langemise järjekorras ja jäi siin ekslikult magama
    o.langenud = 1; o.magab = 0; if (o.t === 'kodukaija') this.hilised = this.hilised.filter(h => h.kes !== o || h.silt !== 'jaab');      // tema oma tõus (koletised.js) siin ei kehti: muidu tõuseks ta ka varjust
    if (o.eiTouse) { this._uinub(o); return; } o.argeb = V.TOUS; o._kaetud = o._ootab = 0; if (o.voruT < this.aeg) o.voru = 0; (this._langenud || (this._langenud = [])).push(o);
    if (o.voru || !V.katab(this, o)) this.fx({ k: 'argeb', id: o.id, x: o.x, y: o.y, t: V.TOUS });
  },
  /* Tagastab, kas ta hõõgub edasi. Võõra seadme koletise (nukk) saatuse otsustab omanik: siin ainult pilt. Kui omanikust ei ole sekundi jooksul pärast tähtaega midagi kuulda, siis ta magab. */
  _langenu(o, dt) {
    if (!o.surnud) { if (o.nukk || o.argeb > 0) this._tousis(o); o.argeb = 0; return false; } if (o.kaob || o.kutsutudHing) { o.argeb = 0; return false; }      // tõusis (teate tõi võrk), kadus või võeti temalt hing
    const kaetud = o.eiTouse || !o.voru && V.on(this, o); if (o.nukk) { o._kaetud = kaetud ? o._kaetud + dt : 0; o.argeb = o.magab ? 0 : Math.max(.001, o.argeb - dt); o._ootab = (o._ootab || 0) + dt; if (!o.magab && (o._kaetud > .3 || o._ootab > V.TOUS + 1.2)) this._uinub(o); return o._ootab < V.TOUS + 2; }
    if (kaetud) { this._uinub(o); return false; } if ((o.argeb -= dt) > 0) return true; o.argeb = 0; if (this.elusta(o, V.OSA)) this._tousis(o); return false;
  },
  /* Jääb magama: ring kustub, suust lendab liblikas. Igaüks, kes on lähedal, saab natuke elu ja väge. */
  _uinub(o) {
    if (o.magab) return; o.magab = 1; o.argeb = o.voru = 0; this.fx({ k: 'uinub', id: o.id, x: o.x, y: o.y }); if (!o.nukk) saada(this, 'u', o.vid); const me = this.me; if (!me.surnud && this.d(o, me) < 18) { this.ravi(me.eluMax * V.LIBLIKAS, 1); this.vagi(V.VAGI); }
  },
  _tousis(o) {
    const utleb = o.liik === 'unetu' && !(this._natukeT > this.aeg) ? 1 : 0; o.magab = o.argeb = o.voru = o._ootab = 0; this.fx({ k: 'touseb', id: o.id, x: o.x, y: o.y, utleb }); if (this.d(o, this.me) > 18) return;
    if (utleb) { this._natukeT = this.aeg + 2.6; this.teata({ k: 'utlus', oid: o.id, kes: o.t, nimi: '', tekst: V.NATUKE, laad: 'natuke' }); }      // inimesed, korraga üks; loomad ja varjud tõusevad vaikides
    const l = this.K.edu && (this.K.edu.lipud || (this.K.edu.lipud = {})); if (!l || l.vari_opitud >= 3) return; l.vari_opitud = num(l.vari_opitud) + 1; if (l.vari_opitud !== 2) this.teata({ k: 'teade', tekst: l.vari_opitud === 1 ? V.LAUSE : V.NOUANNE });
  },
  /* Põlvili boss: vari paneb ta magama, muidu tõuseb ta korra */
  _polvitab(o, dt) {
    if (o.surnud) { o.polvili = o.argeb = 0; return; } if (o.nukk) { o.polvili = Math.max(0, o.polvili - dt); o.argeb = o.polvili; return; }
    if (V.katab(this, o)) { o.polvili = o.argeb = 0; o.lopeb = 1; o.puutumatu = o.viga = 0; this.fx({ k: 'uinub', id: o.id, x: o.x, y: o.y }); saada(this, 'u', o.vid); const kes = o._tapja; o._tapja = null; this._sure(o, kes || this.me, o._tapinf); return; }
    o.puutumatu = Math.max(o.puutumatu, .2); o.argeb = o.polvili -= dt; if (o.polvili > 0) return; o.polvili = o.argeb = 0; o.tousnud = 1; o.elu = Math.max(1, o.eluMax * V.POLVEOSA); o.viga = 0; o.puutumatu = .5; o.ai.paus = 1; this.fx({ k: 'touseb', id: o.id, x: o.x, y: o.y }); saada(this, 't', o.vid); if (o.def.tousis) o.def.tousis(this, o);
  },
  /* Bossi viimane sõna: boss on kangelase varjus ja see kangelane seisab. Igaüks loeb ainult ennast (kas ta ise seisab või veab teda kott, seda teab ainult tema oma seade); kes bossi ei juhi, saadab täis ringi omanikule. */
  _sona(o, dt) {
    if (o.surnud || !o.arkvel || o.eiTouse || o.polvili > 0 || !o.def.sonaAeg(this, o)) { if (this.sona) this.sona = null; o._sonaT0 = 0; return; } o._sonaT = this.aeg;
    const v = o._sonaT0 = this.paigal > 0 && (o.def.sonaKoht ? o.def.sonaKoht(this, o, this.me) : V.katab(this, o, this.me)) ? (o._sonaT0 || 0) + dt / (o.def.sonaT || V.SONA) : 0; this.sona = v > 0 ? { id: o.id, osa: Math.min(1, v) } : null; if (v < 1) return;
    this.sona = null; o._sonaT0 = 0; if (o.nukk) saada(this, 'q', o.vid); else o.def.sona(this, o, this.me);
  },
  /* Sõnum teisest seadmest. a: [mis, koletise number, …]. Kõik arvud on võõrad: piiratakse. */
  _variSonum(E, s, a) {
    const [mis, vid, x, y, z, w, u] = a, v = (q, p, d) => Math.max(p, Math.min(d, num(q))); if (mis === 'l') { if (!((s._lisaN = Math.min(6, num(s._lisaN) + (this.aeg - num(s._lisaT)) * 2)) >= 1)) return; s._lisaN--; s._lisaT = this.aeg; V.lisa(this, { x: v(vid, 0, 999), y: v(x, 0, 999), suund: v(y, -7, 7), l: v(z, .5, 12), w: v(w, .5, 4), kestus: v(u, .1, 6), vork: 1 }); return; } if (mis === 'm') { s.variK = v(vid, 1, 1.5); return; }
    if (mis === 'c') {      // käsk maas (sim-kask.js): kirjutas teise seadme koletis
      if (!this._koosKask || !((s._kaskN = Math.min(8, num(s._kaskN === undefined ? 8 : s._kaskN) + (this.aeg - num(s._kaskT)) * 2)) >= 1)) return; s._kaskN--; s._kaskT = this.aeg; const k = E.leia(a[8]); this._koosKask(k && k.kes === 'kuri' ? k : null, v(vid, 0, 999), v(x, 0, 999), v(y, 0, 2) | 0, v(z, .5, 9), v(w, .1, 3), v(u, .5, 14), a[7] === 1 ? 1 : 0); return;
    }
    if (mis === 'i') {      // iil (sim-tuul.js): algas teises seadmes
      if (!this._koosIil || !((s._iilN = Math.min(4, num(s._iilN === undefined ? 4 : s._iilN) + (this.aeg - num(s._iilT)) * .5)) >= 1)) return; s._iilN--; s._iilT = this.aeg; this._koosIil(v(vid, -7, 7), v(x, .2, 3), v(y, .3, 4), v(z, 1, 12), v(w, -1, 999), v(u, -1, 999), a[7], v(a[8], 0, 3) | 0); return;
    }
    if (mis === 'e' || mis === 'd') {      // helin (sim-kell.js): ring algas teises seadmes; vaenlase ring jõudis sõbrani
      if (!this._koosRing || !((s._heliN = Math.min(12, num(s._heliN === undefined ? 12 : s._heliN) + (this.aeg - num(s._heliT)) * 4)) >= 1)) return; s._heliN--; s._heliT = this.aeg; if (mis === 'd') s.teabT = this.aeg + R.kell.TEAB; else this._koosRing(s, v(vid, 0, 999), v(x, 0, 999), v(y, .5, 16), v(z, .01, 9), w === 1 ? 1 : 0, u); return;
    }
    if (mis === 'r') { this._tantsuring(v(vid, 0, 999), v(x, 0, 999), v(y, 0, 9), v(z, 0, 9)); return; } if (mis === 'y') { if (this.syytaLatern) this.syytaLatern(this.obj.find(b => b.id === vid), 1); return; } const o = E.leia(vid); if (!o || o.kes !== 'kuri') return; const omanik = o.nukk && o.om === s.pid;
    if (mis === 'q') { if (!o.nukk && o.boss && o.def.sona && !o.surnud && !o.eiTouse && !(o.polvili > 0) && o.def.sonaAeg && this.aeg - num(o._sonaT) < .9 && this.d(o, s) < V.L * 1.5 + 2) o.def.sona(this, o, s); } else if (mis === 'x') { if (!o.boss) o.eiTouse = 1; } else if (mis === 'v') this.voru(o, v(x, 0, 30), 1); else if (mis === 'g') { if (!o.nukk && !o.surnud && o.def.leidis) o.def.leidis(this, o, s); }
    else if (!omanik) return; else if (mis === 'k') { if (o.def.sonum) o.def.sonum(this, o, v(x, 0, 9) | 0, v(y, 0, 30)); } else if (mis === 'u') { if (o.surnud) this._uinub(o); else if (o.boss) { o.polvili = o.argeb = 0; this.fx({ k: 'uinub', id: o.id, x: o.x, y: o.y }); } } else if (mis === 'p') { o.polvili = o.argeb = v(x, 0, 5); polvitab(this, o); } else if (mis === 't') { o.polvili = o.argeb = 0; this.fx({ k: 'touseb', id: o.id, x: o.x, y: o.y }); if (o.def.tousis) o.def.tousis(this, o); } else if (mis === 's' && o.def.oeldud) { o.eiTouse = 1; o.def.oeldud(this, o); } else if (mis === 'h' && o.def.vastab) o.def.vastab(this, o);
  },
  /* Pimelatern: langenud, kes on r meetri sees, jäävad magama nagu varjus (kuldne võru hoiab neid ikka üleval) */
  pime(x, y, r) { const L = this._langenud; if (L) for (const o of L) if (!o.nukk && !o.voru && !o.magab && o.argeb > 0 && H(o.x - x, o.y - y) < r) o.eiTouse = 1; },
  /* Kuldne võru: t sekundit ei kata vari seda, kes langeb (0 = võru kaob). Kehtib ka langenule, kes veel hõõgub. */
  voru(o, t, vork) { if (!vork) saada(this, 'v', o.vid, r2(t)); if (!(t > 0)) { o.voru = 0; return; } if (o.magab || (o.surnud && !(o.argeb > 0))) return; o.voru = 1; o.voruT = this.aeg + t; const L = this._voruga || (this._voruga = []); if (!L.includes(o)) L.push(o); this.fx({ k: 'kuldvoru', id: o.id, t }); },
  /* Rist (mõõk): see vastane enam ei tõuse. Koos mängides teab seda ka koletise omanik. */
  rist(o) { if (!o || o.eiTouse || o.boss) return; o.eiTouse = 1; if (o.nukk) saada(this, 'x', o.vid); }
};
if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(typeof window !== 'undefined' ? window : globalThis);
