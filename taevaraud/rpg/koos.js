'use strict';
/* Taevaraud: koos mängimine (kuni Z.MAX mängijat). Leping: rpg/LEPING.md, jaotis 16.

   PÕHIMÕTE. Igaühel on oma seade, oma kangelane ja oma simulatsioon samast alast (sama seeme annab samad koletised, sama koletis on kõigil sama
   numbriga o.vid). Iga koletis kuulub korraga ühele seadmele (o.om): sellele, kelle kangelast ta ründab. See seade arvutab ta täpselt nii nagu üksi mängides,
   seega põige ja löök ei hiline kellelgi. Teistes seadmetes on ta nukk (o.nukk = 1): koht, elu ja liigutus tulevad võrgust.
     Koletis valib sihiks teise mängija       → omanik annab ta üle („anna").
     Mängija lööb nukku                       → kahju arvutab lööja oma varustusega ja saadab omanikule („loo"); elu ja surma otsustab omanik.
     Koletise löök, lask või ala maas          → läheb kujuna ka teistesse seadmetesse ja seal hinnatakse, kas sealne kangelane sai pihta.
     Koletis sureb                            → kogemuse ja saagi arvutab iga seade ise, oma kangelasele.
   KES ON KES. Võõrustaja tunnus on 'v', külalised saavad temalt tähe järjest ('a', 'b' …). Sama tähega algavad ka asjad, mille see seade maailma lisas (o.vid 'a12').
   KÕIK RÄÄGIVAD KÕIGIGA. Iga seade saadab ühe paki, mida loevad kõik teised: seega ei maksa teine või kolmas sõber saatjale midagi ja külaliste vahel ei ole viivitust.
   NÕUE (o.ep, o.om) ütleb, kelle oma koletis on. Nõude teeb ainult see, kes koletise endale võtab, või senine omanik teda ära andes, ja see läheb kindla sõnumina kõigile. Peale jääb suurem järk (ep),
     võrdse järgu korral see, kes tuli varem (v < a < b): nii jõuavad kõik sama omanikuni, ükskõik mis järjekorras sõnumid tulevad. Kui keegi kaob, nõuab tema koletised endale esimene, kes alles on.
     Kes jääb üksi (KÕIK teised on korraga vait), on ise võrgust väljas: ta arvutab võõraid koletisi ainult ajutiselt (o.aj) ja annab need tagasi. Kes koletise ära annab, ütleb, kui palju elu tal siin oli:
     peale jääb väiksem, sest kellegi kadumine ei tohi bossi ravida.
   SURM jääb peale elule: iga seade peab meeles, kes suri ja mitmendat korda ta elas (o.elud, tõusjatel üks rohkem), ja ütleb seda igaühele, kes tema kohta küsib. Nii saab ka hiljaks jäänu oma kogemuse, aga ainult ühe korra.
   KONTROLLSUMMA. Kahe sekundi tagant paneb iga seade pildile juurde, mitu koletist on tema omad ja mis järguga. Kui see kellelegi teisele ei klapi, küsib ta nimekirja ja viib oma seisu õigeks.
   KÜLASKÄIK. Võõrustaja maailm ja lugu, külalise kangelane. Külalise enda lugu (K.edu) on külaskäigu ajaks kõrvale pandud ja K.toJSON annab salvestamisel
   alati selle päris loo: tase, esemed ja raha jäävad külaskäigust alles, asukoht ei muutu. Ühe eluga kangelane külla ei saa.
   ÜHENDUS. window.claude.use('room'): Claude'i lehel on kõigil üks ühine tuba ja seltskonnad eraldab kutse märk (Z.tuppa failis koos-mang.js); oma kontodega lehel annab sama liidese
   lehe enda kood (rpg/koos/) ja tuba on omaette: join(nimi) → { emit, on, presence, peers, onPeers, leave }.
   Sõnumid võivad kaduda ja tulla hilinenult, sellepärast on tähtsad sündmused nummerdatud ja saadetakse uuesti, kuni kõik on need kinnitanud.
   Kõik, mis võrgust tuleb, on võõras: arvud piiratakse, nimed käivad ainult tekstina, tundmatut ei täideta. Löök ei saa olla kõvem, kui see koletis üldse lüüa oskab, juurde tulnud koletis ei ole tugevam kui selle ala omad
   ja sõnumeid loetakse ainult nii palju, kui aus leht neid saata jõuab.

   R.koos.Side(tuba, mina, o)      ühe seadme side kõigi teistega: lisa(peer, seanss, id), teata(liik, …) kõigile, utle(kellele, liik, …), margi(liik, …) kaduda võiv, suur(kellele, liik, v) tükkidena, samm(kiire)
   R.koos.Seos(S, side, mina, o)   ühe ala ühine seis: simulatsiooni S haagid (S.koos), sõprade kangelased (S.teised), nukud, omanikud
   R.koos.loo(mang, o)             kutse, liitumine, alade vahetus, külalise lugu; liides kuulab L.koosMuutus()
   Test: node demo/test/suur/f6-koos.js; katki tegemise katsed: f6-koos-kiusaja.js */
(function (G) {
const R = G.RPG = G.RPG || {}, Z = R.koos = R.koos || {};
Z.V = 6; Z.MAX = 4;                                                      // sõnumite kuju (kui see muutub, ei saa eri versiooniga lehed kokku mängida); mitu mängijat kokku
Z.LAGI = 3900; Z.YKS = 3400; Z.KIIRE = 100; Z.RAHU = 330; Z.VAHE = 45; Z.KORDUS = 420;  // pakk baitides (toa piir on 4096), suurim sõnum ühes tükis, pakkide vahe võitluses ja rahus, väikseim vahe, kordamise aeg (ms)
Z.VIIVE = 130;                                                           // nukke näidatakse nii palju minevikus (ms): kahe pildi vahel liiguvad nad ühtlaselt ka siis, kui pakid tulevad kõikudes
Z.KADU = 2500; Z.LOPP = 120000;                                          // nii kaua vaikust: koletised võtab üle see, kes alles on; külaskäik lõpeb (telefon võib vahepeal teist rakendust näidata)
const H = Math.hypot, PI = Math.PI, TAU = PI * 2, onObj = v => !!v && typeof v === 'object' && !Array.isArray(v), num = (v, d) => (typeof v === 'number' && isFinite(v) ? v : d || 0), piira = (v, a, b) => (v < a ? a : v > b ? b : v);
const r1 = v => Math.round(v * 10) / 10, r2 = v => Math.round(v * 100) / 100, vahe = (a, b) => { let d = (b - a) % TAU; if (d > PI) d -= TAU; if (d < -PI) d += TAU; return d; };
const KELL = () => (typeof performance !== 'undefined' && performance.now ? performance.now() : Date.now());
/* Pikkus baitides (UTF-8), nagu tuba seda loeb */
const maht = Z.maht = v => { const s = JSON.stringify(v); if (s === undefined) return 0; let n = 0; for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); n += c < 128 ? 1 : c < 2048 ? 2 : 3; } return n; };
const tekst = (v, n) => (typeof v === 'string' ? v.replace(/[\u0000-\u001f\u007f<>&"\\]/g, '').slice(0, n) : '');      // nimi teisest seadmest: ainult tavaline tekst
const PROTO = {}, tunnus = v => (typeof v === 'string' && /^[A-Za-z0-9_]{1,40}$/.test(v) && !(v in PROTO) ? v : ''), on = (o, k) => Object.prototype.hasOwnProperty.call(o, k);      // „constructor" ja teised prototüübi nimed ei ole kunagi pildi ega lasu nimi
/* Ämber: kuni maht korda järjest, edasi kiirus korda ajaühikus. Nii ei saa vigane või vaenulik leht teist sõnumitega üle külvata. */
const tohib = (o, voti, maht1, kiirus, t) => { const q = o[voti] || (o[voti] = { n: maht1, t }); q.n = Math.min(maht1, q.n + Math.max(0, t - q.t) * kiirus); q.t = t; if (q.n < 1) return false; q.n--; return true; };
/* Külaliste tähed järjest (v on võõrustaja). JRK: kes on eespool, kui kaks tahavad sama. */
Z.TAHED = 'abcdefghijklmnopqrstuwxyz'; const TAHT = /^[a-z]$/, VID = /^[a-z]\d{1,6}$/, JRK = Z.jrk = id => (id === 'v' ? 0 : typeof id === 'string' && id ? id.charCodeAt(0) : 999);

/* ==================== SIDE ====================
   mina: selle seadme tunnus toas. o.minuS: selle seansi märk (sama leht võib lahkuda ja tagasi tulla, siis on tal uus seanss ja vana seansi hilinenud pakk ei loe), o.grupp: seltskonna märk
   (võõrustaja seanss), o.id: minu täht; külaline saab selle võõrustaja esimesest pakist.
   Osaline { peer, s, id, alates, kinnitas, sees, kuuldud }: tema jaoks algab minu sündmuste rida numbrist alates + 1, kinnitas = kuhu maani ta on minu omad kätte saanud, sees = kuhu maani mina tema omad.
   Pakk { g: grupp, i: seanss, t: kell, a: [[täht, mis on käes], …], b: [[seanss, täht, algus], …], e: [[nr, vanus, kellele, liik, …], …], s: pilt, f: [märgid], x: viimane sõna, y: kellele }
   Suur sõnum läheb tükkidena: ['tykk', liik, tüki rida, mitmes, mitu, tekst]; liik '*' tähendab, et tekstis on kogu sõnum [liik, …]. */
class Side {
  constructor(tuba, mina, o) {
    Object.assign(this, { tuba, mina, id: o.id || '', minuS: o.minuS || mina, grupp: o.grupp || '', saab: o.saab, pilt: o.pilt || null, vigane: o.viga || null, ummik: o.ummik || null, kell: o.kell || KELL, nr: 0, valja: [], margid: [], osalised: new Map(), suuri: 0, ilma: 0, saadetud: -1e9, elus: true, viga: '' });
    this.arv = { pakke: 0, baite: 0, suurim: 0, korduseid: 0 }; this._lahti = tuba.on('p', m => this._vastu(m), e => { this.viga = (e && e.code) || 'viga'; });
  }
  lahti() { this.elus = false; try { if (this._lahti) this._lahti(); } catch (e) { /* tuba on juba kinni */ } }
  /* Uus osaline: teda huvitab kõik alates sellest hetkest */
  lisa(peer, s, id) { const o = { peer, s, id, alates: this.nr, kinnitas: this.nr, teab: false, sees: null, hilja: new Map(), tykid: null, kuuldud: this.kell() }; this.osalised.set(id, o); return o; }
  eemalda(id) { const o = this.osalised.get(id); if (o) { this.osalised.delete(id); this._puhasta(); } return o || null; }
  osaline(id) { return this.osalised.get(id) || null; }
  vaikus(id) { const o = this.osalised.get(id); return o ? this.kell() - o.kuuldud : Infinity; }
  /* Kindel sõnum: jõuab kohale täpselt üks kord ja õiges järjekorras. kellele: tähed järjest, '' = kõigile. Tagastab kirje, mida saab kuni saatmiseni täiendada. */
  utle(kellele, ...d) {
    d.unshift(kellele); const b = maht(d) + 12; if (b > Z.YKS && d[1] !== 'tykk') { this.suur(kellele, '*', d.slice(1)); return { d, b, s: 0 }; }      // ühte pakki ei mahu: tükkidena, muidu jääks kogu järjekord selle taha kinni
    const q = { n: ++this.nr, t: this.kell(), s: -1e9, d, b }; if (!this.elus) return q; this.valja.push(q); if (this.valja.length > 4000) this._ummik(); return q;
  }
  teata(...d) { return this.utle('', ...d); }
  margi(...d) { if (this.elus && this.margid.length < 160) this.margid.push({ t: this.kell(), d, b: maht(d) + 1 }); }
  suur(kellele, liik, v) {
    const j = JSON.stringify(v), T = []; for (let a = 0; a < j.length;) { let b = Math.min(j.length, a + 2800); while (maht(j.slice(a, b)) > 3200) b -= 150; T.push(j.slice(a, b)); a = b; }
    const id = ++this.suuri; T.forEach((t, i) => this.utle(kellele, 'tykk', liik, id, i, T.length, t)); return T.length;
  }
  /* Keegi on nii kaua vait, et ootel on tuhandeid sõnumeid: tema jääb maha, teised mängivad edasi */
  _ummik() { let o = null; for (const q of this.osalised.values()) if (!o || q.kinnitas < o.kinnitas) o = q; if (o && this.ummik) { const id = o.id; this.eemalda(id); this.ummik(id); } else this.viga = 'ummistus'; }
  _puhasta() { let n = this.nr; for (const o of this.osalised.values()) n = Math.min(n, o.kinnitas); while (this.valja.length && this.valja[0].n <= n && this.valja[0].s >= 0) this.valja.shift(); }
  /* Viimane sõna väljaspool järjekorda: teised saavad selle ka siis, kui varasem sõnum on kinnitamata. s: ühe osalise seanss, tühi = kõigile */
  hyvasti(miks, s) { try { const r = this.tuba.emit('p', { g: this.grupp, i: this.minuS, x: miks, y: s || '' }); if (r && r.catch) r.catch(() => {}); } catch (e) { /* tuba on kinni */ } }
  samm(kiire) {
    if (!this.elus || !this.osalised.size) return false; const t = this.kell(), v = t - this.saadetud; if (v < Z.VAHE) return false; const aeg = v >= (kiire ? Z.KIIRE : Z.RAHU); if (!aeg && !this.valja.some(q => q.s < 0)) return false;
    const s = this.pilt && (aeg || this.ilma) ? this.pilt() : null, sb = s ? maht(s) + 5 : 0;      // enne järjekorda: pilt lisab sinna ise uued koletised ja kuju muutused
    const p = { g: this.grupp, i: this.minuS, t: Math.round(t) % 1e7, a: [] }, B = []; let b = 78 + this.grupp.length + this.minuS.length, kuuleb = Infinity;
    for (const o of this.osalised.values()) { if (o.sees !== null) { p.a.push([o.id, o.sees]); b += 16; } if (!o.teab) { B.push([o.s, o.id, o.alates]); b += o.s.length + 22; } if (t - o.kuuldud < Z.KADU) kuuleb = Math.min(kuuleb, o.kinnitas); } if (B.length) p.b = B;
    /* uued sõnumid kõigepealt, siis need, mida mõni kuulaja ei ole kinnitanud; kes on vait, sellele ei korda */
    const uued = [], vanad = []; for (const q of this.valja) if (q.s < 0) uued.push(q); else if (q.n > kuuleb && t - q.s >= Z.KORDUS) vanad.push(q); const esimene = uued[0] || vanad[0];
    if (s && (!esimene || b + sb + esimene.b <= Z.LAGI || this.ilma >= 3)) { p.s = s; b += sb; this.ilma = 0; } else if (s) this.ilma++;
    const e = []; for (const q of uued.concat(vanad)) { if (b + q.b > Z.LAGI) { if (q.s < 0) break; continue; } if (q.s >= 0) this.arv.korduseid++; e.push([q.n, Math.min(9999, Math.round((t - q.t) / 10))].concat(q.d)); q.s = t; b += q.b + 8; } if (e.length) p.e = e;
    const f = []; let i = 0; for (; i < this.margid.length; i++) { const q = this.margid[i]; if (t - q.t > 600) continue; if (b + q.b > Z.LAGI) break; f.push(q.d); b += q.b; } this.margid.splice(0, i); if (f.length) p.f = f;
    this.saadetud = t; const m = maht(p); this.arv.pakke++; this.arv.baite += m; if (m > this.arv.suurim) this.arv.suurim = m;
    try { const r = this.tuba.emit('p', p); if (r && r.catch) r.catch(x => { const c = (x && x.code) || 'viga'; if (c !== 'upstream_error' && c !== 'rate_limited') this.viga = c; }); } catch (x) { this.viga = 'viga'; } return true;
  }
  _vastu(m) {
    if (!this.elus || !m || m.peer === this.mina) return; const p = m.data; if (!onObj(p) || p.g !== this.grupp) return; let o = null; for (const q of this.osalised.values()) if (q.peer === m.peer && q.s === p.i) o = q; if (!o) return; const alles = () => this.elus && this.osalised.get(o.id) === o;
    o.kuuldud = this.kell(); if (!tohib(o, 'pakke', 300, .045, o.kuuldud)) return; if (typeof p.x === 'string') { if (!p.y || p.y === this.minuS) this._anna(o, 'lopp', [p.x], 0); return; }
    if (Array.isArray(p.b)) for (const q of p.b) if (Array.isArray(q) && q[0] === this.minuS && Number.isInteger(q[2]) && q[2] >= 0) { if (!this.id && o.id === 'v' && TAHT.test(q[1])) this.id = q[1]; if (o.sees === null) o.sees = q[2]; }
    if (this.id && Array.isArray(p.a)) for (const q of p.a) if (Array.isArray(q) && q[0] === this.id && Number.isInteger(q[1]) && q[1] >= o.kinnitas && q[1] <= this.nr) { o.kinnitas = q[1]; o.teab = true; }
    this._puhasta(); if (o.sees === null) return;
    if (Array.isArray(p.e)) for (const q of p.e) {
      if (!Array.isArray(q) || !Number.isInteger(q[0]) || typeof q[2] !== 'string' || typeof q[3] !== 'string' || q[0] <= o.sees) continue; if (q[0] > o.sees + 1) { if (o.hilja.size < 900) o.hilja.set(q[0], q); continue; }
      this._tee(o, q); if (!alles()) return; for (let z; (z = o.hilja.get(o.sees + 1));) { o.hilja.delete(z[0]); this._tee(o, z); if (!alles()) return; }
    }
    if (Array.isArray(p.s)) { let ack = 0; if (Array.isArray(p.a)) for (const q of p.a) if (Array.isArray(q) && q[0] === this.id) ack = num(q[1]); this._anna(o, 'pilt', [p.s, ack, num(p.t)], 0); } if (Array.isArray(p.f)) for (const q of p.f) if (alles() && Array.isArray(q) && typeof q[0] === 'string') this._anna(o, q[0], q.slice(1), 0);
  }
  _tee(o, q) {
    o.sees = q[0]; if (q[2] && !(this.id && q[2].includes(this.id))) return; if (q[3] !== 'tykk') { this._anna(o, q[3], q.slice(4), num(q[1]) / 100); return; }
    const [liik, id, i, n, t] = q.slice(4); if (typeof liik !== 'string' || typeof t !== 'string' || !Number.isInteger(n) || !(n > 0 && n < 200)) return; if (i === 0) o.tykid = { id, T: [] }; const T = o.tykid; if (!T || T.id !== id || i !== T.T.length) { o.tykid = null; return; }      // tükid tulevad järjest
    T.T.push(t); if (i !== n - 1) return; o.tykid = null; let v; try { v = JSON.parse(T.T.join('')); } catch (e) { return; }
    if (liik !== '*') this._anna(o, liik, [v], num(q[1]) / 100); else if (Array.isArray(v) && typeof v[0] === 'string' && v[0] !== '*') this._anna(o, v[0], v.slice(1), num(q[1]) / 100);
  }
  _anna(o, liik, a, vanus) { try { this.saab(liik, a, vanus, o.id); } catch (e) { if (this.vigane) this.vigane(liik, e); } }
}
Z.Side = Side;

/* ==================== SEOS: ühe ala ühine seis ==================== */
const ANIM = ['seis', 'liigu', 'jooks', 'lyo', 'lyo2', 'eri', 'eri2', 'loits', 'poige', 'viga', 'surm', 'ark', 'loige', 'valve', 'siht', 'taak', 'raagib', 'too', 'torge'], STAAT = ['uim', 'aegl', 'jaat', 'polet', 'veri', 'myrk', 'hirm', 'nork', 'kinni'], KUJU = ['ring', 'koonus', 'riba'];
const bitid = st => { let b = 0; for (let i = 0; i < STAAT.length; i++) if (st[STAAT[i]] > 0) b |= 1 << i; return b; }, KRD = 50, kh = v => Math.round(v * KRD), nk = a => ((Math.round(a / TAU * 64) % 64) + 64) % 64;
/* Saatja ajatempel käib ringi (1e7 ms): vahe a − b märgiga */
const AEG = (a, b) => ((a - b + 1.5e7) % 1e7) - 5e6;
const lyhike = v => { let n = v.length; while (n > 5 && !v[n - 1]) n--; v.length = n; return v; };
/* Efektid, mida teised näevad: kõik, mis on maas või õhus. Veri, sädemed ja kaamera värin jäävad enda omaks. */
const FXID = new Set(['kaar', 'torge', 'laine', 'leek', 'jaa', 'valk', 'kiir', 'sammas', 'ring', 'koonus', 'riba', 'stopp', 'juured', 'kilp', 'jalg', 'udu', 'plekk', 'suits', 'hing', 'kolmsammu', 'parv', 'koitolm', 'tukub', 'koitlaheb']), HOIATUS = new Set(['ring', 'koonus', 'riba', 'stopp']);
const OLENDIL = new Set(['kilp', 'jalg', 'tukub', 'koitlaheb']);      // efekt, mis on ühe olendi oma: id läheb teise seadme keelde
const FXV = ['r', 'r0', 'suund', 'nurk', 'l', 'w', 't', 'z', 'x2', 'y2', 'z2', 'n', 'v', 'h', 'valgus'];
const kerge = f => { const q = {}; for (const k in f) { const v = f[k]; if (typeof v === 'number') { if (isFinite(v)) q[k] = r2(v); } else if (typeof v === 'string') q[k] = v; else if (Array.isArray(v) && v.length < 5 && v.every(z => typeof z === 'number')) q[k] = v.map(r2); } return q; };
const kahjuks = v => { const q = {}; if (onObj(v)) for (const l of R.reeglid.LIIGID) if (v[l] > 0 && isFinite(v[l])) q[l] = r1(Math.min(v[l], 1e6)); return q; };
const staatusteks = L => (Array.isArray(L) ? L.slice(0, 4).filter(s => Array.isArray(s) && STAAT.includes(s[0]) && s[1] > 0).map(s => [s[0], r2(piira(num(s[1]), 0, 12)), r2(num(s[2], 0))]) : []);
const infoks = i => { const q = {}; if (!onObj(i)) return q; if (i.touge) q.touge = r1(piira(num(i.touge), -30, 30)); for (const k of ['kaugelt', 'torjumatu', 'keskelt', 'labiSeina', 'dot', 'ala', 'tuul']) if (i[k]) q[k] = 1; const s = staatusteks(i.staatus); if (s.length) q.staatus = s; return q; };
const surmaks = (liik, krit) => ({ n: 0, liik: R.reeglid.LIIGID[liik] || 'raud', krit: krit ? 1 : 0, osk: null, enne: 0, kaugus: 0, lask: 0, dot: 0, ala: 0, lyok: 0 });
/* Võrgust tulnud löök ja mõju: mitte kõvem, kui koletis kes lüüa oskab (kõige raskem löök on 2,8 korda tema kahju, neljakesi veel veerand juurde) */
const loogiks = (kes, v) => { const q = kahjuks(v), lagi = kes.kahju * 4.5; let n = 0; for (const l in q) n += q[l]; if (n > lagi) for (const l in q) q[l] *= lagi / n; return q; }, MOJU = { polet: .35, veri: .35, myrk: .35, aegl: 0, nork: 0 }, tugevuseks = (kes, id, v) => (v > 0 ? Math.min(v, MOJU[id] ? kes.kahju * MOJU[id] : id === 'aegl' ? .8 : .5) : undefined);
const mojuks = (kes, L) => staatusteks(L).map(q => [q[0], Math.min(6, q[1]), tugevuseks(kes, q[0], q[2])]), looginfoks = (kes, i) => { const q = infoks(i); if (q.staatus) q.staatus = mojuks(kes, i.staatus); return q; };
const kujuks = h => (Array.isArray(h) && KUJU[h[0]] ? { kuju: KUJU[h[0]], x: num(h[1]), y: num(h[2]), suund: num(h[3]), r: piira(num(h[4]), 0, 40), r0: num(h[5]), nurk: num(h[6]), l: piira(num(h[7]), 0, 60), w: piira(num(h[8]), 0, 12), augud: Array.isArray(h[9]) && h[9].length ? h[9].slice(0, 6).filter(Array.isArray).map(a => ({ x: num(a[0]), y: num(a[1]), r: piira(num(a[2]), 0, 8) })) : null } : null);      // augud: ohutud kohad löögi sees (Vana Päikese valgus)
const varviks = v => (Array.isArray(v) && v.length === 3 && v.every(q => typeof q === 'number' && isFinite(q)) ? v.map(q => piira(q, 0, 4)) : null), valguseks = v => (onObj(v) && varviks(v.v) ? { r: piira(num(v.r), 0, 14), v: varviks(v.v), h: piira(num(v.h, 1), 0, 6) } : null);
const algus = p => String(p || '').replace(/\d+$/, '').replace(/_[xy]$/, ''), SAAGIGA = { tynn: 1, kast: 1, kotid: 1, korv: 1, urnid: 1, kirst: 1, kirst_suur: 1, puusark: 1 };      // neid avab igaüks enda jaoks; uksed on ühised

/* Kangelase välimus teise seadmesse ja tagasi */
Z.valimus = S => { const me = S.me, r = me.ryy; return { kunst: me.muundus ? me.muundus.kunst : me.kunst, kihid: me.muundus ? [] : me.kihid || [], ryy: r && !me.muundus ? { v: r.v, osad: r.osad } : null, tase: S.K.tase, valgus: me.valgus ? { r: r1(me.valgus.r), v: me.valgus.v, h: me.valgus.h } : null }; };
const valimuseks = q => {
  q = onObj(q) ? q : {}; let ryy = null; if (onObj(q.ryy) && onObj(q.ryy.osad)) { ryy = { v: 'sober|' + tekst(q.ryy.v, 160), osad: {} }; for (let i = 0; i < 16; i++) { const o = q.ryy.osad[i]; if (onObj(o) && varviks(o.v)) ryy.osad[i] = { v: varviks(o.v), t: piira(num(o.t), 0, 2), a: piira(num(o.a), 0, 2), l: piira(num(o.l), 0, 2), ls: piira(num(o.ls), 0, 3), k: varviks(o.k) }; } }
  const kunst = tunnus(q.kunst); return { kunst: /^(k_|a_|[a-z]+$)/.test(kunst) ? kunst : 'k_kytt_1', kihid: (Array.isArray(q.kihid) ? q.kihid : []).map(tunnus).filter(k => /^[rp]_/.test(k)).slice(0, 3), ryy, tase: piira(Math.round(num(q.tase, 1)), 1, 99), valgus: valguseks(q.valgus) };
};
Z.valimuseks = valimuseks;

const KUJUSID = 40, MKUJU = /^mk_\d$/;      // õlgkujusid alal kõige rohkem; bossi kujud (koletised4.js)
class Seos {
  /* mina: minu täht ('v' = võõrustaja: algul kuuluvad kõik koletised talle). o: { nr: ala järjenumber, andmed(id) → { nimi, klass, valimus, x, y } või null sõbra kohta, tegu(liik, id, väärtus) juhtkoodile } */
  constructor(S, side, mina, o) {
    const voor = mina === 'v'; Object.assign(this, { S, side, mina, voor, o, loendur: 0, vid: new Map(), uued: [], vait: 0, viim: null, eemal: false, valmis: voor, sobrad: new Map(), kaasT: new Map(), aladT: new Map(), asjadT: new Map(), jagatud: new Map(), esedT: new Map(), surmad: new Map(), tasutud: new Set(), varased: new Map(), valT: 0, valS: '', loobunud: 0, orbT: 0, prahiT: 0, summaT: 0, kiireT: 0, kujudT: new Map(), kvait: 0, yksiT: -9, s: null, kelt: '' });
    S.teised = []; if (!voor) S.olendid = S.olendid.filter(q => q.kes !== 'kuri' || typeof q.vid === 'number');      // peale ala enda koletiste tulevad kõik teised võõrustajalt
    for (const q of S.olendid) if (q.kes === 'kuri') { if (typeof q.vid !== 'number') q.vid = mina + ++this.loendur; if (q.boss || q.arkvel) q._vv = {}; q.ep = 1; q.om = 'v'; q.aj = q.elud = 0; q.nukk = voor ? 0 : 1; if (q.nukk) this._nukuks(q); this.vid.set(q.vid, q); }
    /* juurde tulnud koletise suurim tase ja mitu neist võib kogemust anda (kirstudes varitsejad): rohkemat aus leht ei saada */
    this.lagiT = 2 + S.olendid.reduce((a, q) => (q.kes === 'kuri' ? Math.max(a, q.tase) : a), S.tase); this.tasulisi = (S.kaart.obj || []).reduce((a, b) => a + (b && b.andmed && Array.isArray(b.andmed.valja) ? b.andmed.valja.length : 0), 0);
    for (const q of S.olendid) q._kn = null; for (const b of S.obj) b._vn = null; if (!voor) S.hilised.length = 0;      // pealiku kaksiku ja muu sellise teeb võõrustaja seade
    S.koos = this; if (voor) for (const q of S.obj) if (q.kuju) this.kujudT.set(q.id, { ep: 1, om: 'v', s: this._kujuSeis(q) });
  }

  /* ---------- Sõbrad ---------- */
  /* Sõbra kangelane sellesse maailma. a: { nimi, klass, valimus, x, y } */
  lisa(id, a) {
    if (this.sobrad.has(id) || id === this.mina || this.sobrad.size >= Z.MAX - 1) return this.sobrad.get(id) || null; const S = this.S, v = a.valimus, p = S.ruum.lahivaba(num(a.x, S.me.x), num(a.y, S.me.y), 30, 12) || S.me, s = S._olend({ kes: 'sober', t: on(R.KLASSID, a.klass) ? a.klass : 'kytt', kunst: v.kunst, kihid: v.kihid, x: p.x, y: p.y, r: .33, tase: v.tase, kaal: 1.6, nimi: tekst(a.nimi, 20) }); let pesa = 0; while (S.teised.some(q => q.pesa === pesa)) pesa++;
    Object.assign(s, { pid: id, pesa, ara: 0, nukk: 1, eluMax: 1000, elu: 1000, ryy: v.ryy, valgus: v.valgus, arkvel: 1, kiirus: 4, nihe: null }); this.sobrad.set(id, s); S.teised = S.teised.concat(s).sort((x, y) => JRK(x.pid) - JRK(y.pid)); if (S.seaHulk) S.seaHulk(1 + S.teised.length); return s;
  }
  /* Sõber lahkus: tema koletised võtab üle esimene, kes alles on; tema kaaslased, lasud, alad ja asjad kaovad (tema bossi hauda ei saaks enam keegi kinni lüüa) */
  eemalda(id) {
    const S = this.S, s = this.sobrad.get(id); if (!s) return; s.eemal = 1; this.sobrad.delete(id); S.teised = S.teised.filter(q => q !== s); this._kujuMaha(s); this.vota(); for (const [k, b] of this.asjadT) if (k[0] === id) { this.asjadT.delete(k); S.votaObj(b); } for (const [k, m] of this.esedT) if (k[0] === id) this._eseAra(k, m); const ara = new Set([s]); for (const [k, z] of this.kaasT) if (z.s === s) { ara.add(z.o); this.kaasT.delete(k); } S.olendid = S.olendid.filter(o => !ara.has(o));
    S.lasud = S.lasud.filter(l => !(l.pilt && l.kes === s)); for (const a of S.alad) if (a.vork && a.kes === s) a.otsas = 1; for (const q of S.kurjad) { if (q.siht === s) q.siht = null; for (const k in q.stt) if (q.stt[k].kes === s) q.stt[k].kes = null; } if (S.seaHulk) S.seaHulk(1 + S.teised.length); if (S._valmis) S._nimekirjad();
  }
  /* Külaskäik lõppes või ala vahetub: kõik koletised jäävad siia */
  lahti() {
    const S = this.S; for (const [k, m] of this.esedT) this._eseAra(k, m); for (const m of this.jagatud.values()) m.jagan = null; this.jagatud.clear(); for (const o of this.vid.values()) { if (o.nukk && !o.surnud) this._omaks(o); o.aj = 0; } S.olendid = S.olendid.filter(o => o.kes !== 'sobrake' && o.kes !== 'sober'); for (const o of S.olendid) o.nukk = 0; for (const b of this.asjadT.values()) { const i = S.obj.indexOf(b); if (i >= 0) S.obj.splice(i, 1); } S._purus = S.obj.filter(q => q.elu > 0);
    for (const a of S.alad) if (a.vork) a.otsas = 1; S.lasud = S.lasud.filter(l => !l.pilt); for (const q of S.kurjad) { if (q.siht && q.siht.kes === 'sober') q.siht = null; for (const k in q.stt) if (q.stt[k].kes && q.stt[k].kes.kes === 'sober') q.stt[k].kes = null; } for (const s of S.teised) this._kujuMaha(s); S.koos = null; S.teised = []; this.sobrad.clear(); if (S.seaHulk) S.seaHulk(1); if (S._valmis) S._nimekirjad();
  }
  /* Kelle tunnus: minu kangelane, sõber või mitte keegi; ja vastupidi */
  _tunnus(o) { return o === this.S.me ? this.mina : (o && o.pid) || ''; }
  olend(id) { return id === this.mina ? this.S.me : this.sobrad.get(id) || null; }
  /* Esimene, kes on kohal (mina kaasa arvatud): tema võtab üle kadunute koletised */
  _esimene() { let b = this.eemal ? '' : this.mina; for (const [id, s] of this.sobrad) if (!s.eemal && (!b || JRK(id) < JRK(b))) b = id; return b; }
  /* ise: ta ütles seda ise (leht läks peitu, s.ara), muidu jäi ta lihtsalt vait. Kes oli vait ja on jälle kuulda, saab oma koletised kohe tagasi. */
  seaEemal(id, on1, ise) { const s = this.sobrad.get(id); if (!s) return; if (ise || !on1) s.ara = on1 ? 1 : 0; if (!!s.eemal === !!on1) return; s.eemal = on1 ? 1 : 0; if (on1) this.vota(); else for (const o of this.vid.values()) if (o.aj && o.om === id) this._loobu(o); }
  /* Kõik teised jäid korraga vait: enamasti on siis võrk kadunud minul, mitte neil */
  _yksi() { let vait = false; for (const s of this.sobrad.values()) { if (!s.eemal && this.side.vaikus(s.pid) < 1200) return false; if (!s.ara) vait = true; } return vait; }

  /* ---------- Omanikud ---------- */
  _nukuks(o) { const S = this.S; if (o.tegu || o.syst) S._katkesta(o, 1); o.siht = null; o.lx = o.ly = o.vx = o.vy = o.ootab = 0; o.nv = null; o.loogid = []; o.ai = {}; o.kuulT = S.aeg; if (o.boss) for (const b of S.obj.slice()) if (b.bossi === o.id) S.votaObj(b); }      // bossi hauad ja vaigusüdamed teeb uus omanik ise
  _omaks(o) { o.nukk = 0; o.aj = 0; o.om = this.mina; o.nv = null; o.loogid = null; o.siht = null; o.sihtT = 0; o.tegu = null; o.wt = 0; o.ai = o.boss ? { paus: 1 } : {}; o.cd = {}; o.eiSihi = 0; if (o.anim.n !== 'seis') this.S._anim(o, 'seis'); if (o.kannab) o.ai.kt = 6; if (!o.boss && o.def.loo) o.def.loo(this.S, o); if (o.peidus) { o.peidus = 0; this.S.ruum.vabasta(o); } o.ootab = Math.max(o.ootab || 0, .12); if (o.lisa.some(l => l.id === 'kutsuja')) { const osa = o.elu / o.eluMax; o._kn = Math.max(num(o._kn), osa < .34 ? 2 : osa < .67 ? 1 : 0); } if (o.hukub) this.S.hukuta(o); }      // „Kutsuja" on sellise elu juures oma abi juba kutsunud (o._kn)
  /* Kes jääb peale: suurem järk; võrdse järgu korral see, kes tuli varem */
  _tugevam(ep, kes, o) { return ep > o.ep || (ep === o.ep && JRK(kes) < JRK(o.om)); }
  /* Nõue: koletis o on kellegi oma järguga ep. Tagastab, kas see jäi siin peale. Ka surnu omanikku peame meeles: ta võib tõusta. */
  _noue(o, ep, kes) {
    if (!Number.isInteger(ep) || ep < 1 || ep > o.ep + 1e6 || !TAHT.test(kes) || !this._tugevam(ep, kes, o)) return false; const vana = o.om; o.ep = ep; o.om = kes; o.kuulT = this.S.aeg;
    if (kes === this.mina) { o.aj = 0; if (o.nukk) { if (o.surnud) o.nukk = 0; else this._omaks(o); } } else if (!o.nukk) this._loobu(o); else if (vana !== kes) o.nv = null; return true;
  }
  /* Koletis läheb teise seadme kätte (o.om on juba uus omanik) */
  _loobu(o) { const osa = o.elu / o.eluMax; o.aj = 0; this._nukuks(o); o.nukk = 1; this.loobunud++; if (!o.surnud && osa < .999) this.side.utle(o.om, 'alla', o.vid, Math.round(osa * 1e4)); }
  _teataOmad(L) { for (let i = 0; i < L.length; i += 240) this.side.teata('omad', L.slice(i, i + 240)); }
  /* Koletis o valis sihiks sõbra s: tema seade arvutab edasi. Boss läheb üle ainult siis, kui siinne kangelane on langenud. */
  anna(o, s) {
    const S = this.S; if (!s || !s.pid || s.surnud || s.eemal || this.eemal || !this.valmis || o.nukk || o.aj || o.koopia || (o.boss && !S.me.surnud)) return false; if (o.tegu || o.syst) return false;
    this._annaYle(o, s.pid); return true;
  }
  _annaYle(o, kellele) {
    if (this.uued.includes(o)) this._teataUus(o); else this._teataVorm(o); const st = []; for (const id in o.st) if (o.st[id] > 0 && STAAT.includes(id)) { const q = o.stt[id] || {}; st.push([STAAT.indexOf(id), r2(o.st[id]), Math.round(num(q.v) * 1000) / 1000, num(q.n, 1), this._tunnus(q.kes)]); }
    const f = {}, k = o.hk || 1; for (const z of ['tousnud', 'tostetud', 'hyytud', 'langenud', 'jark', '_kn']) if (o[z]) f[z] = o[z]; if (!o.arkvel) f.m = 1; if (o.hukub) f.h = 1; if (o.ai.kartis) f.k = 1; o.ep++; this.side.teata('anna', o.vid, o.ep, kellele, Math.round(o.elu / o.eluMax * 1e4), kh(o.x), kh(o.y), nk(o.suund), st, r1(o.vap / k), r1(o.vapMax / k), f); this._nukuks(o); o.nukk = 1; o.om = kellele;
  }
  /* Kelle omanik on eemal (leht peidus, side kadunud, lahkus), selle nõuab endale esimene kohalolija ja ütleb seda kõigile; teised ootavad tema sõna. Kes jäi üksi, võtab nad ainult ajutiselt (o.aj):
     muidu käiks boss, kelle kallal teised edasi on, tema seadmes kodus ja paraneks kõigile. Pärast üksi olemist ootame hetke, kuni kõik on jälle kuulda. */
  vota() {
    if (!this.valmis || this._esimene() !== this.mina) return; const aeg = this.S.aeg, yksi = this._yksi(), L = []; if (yksi) this.yksiT = aeg; else if (aeg - this.yksiT < 1.5) return;
    for (const o of this.vid.values()) { if (o.surnud || o.om === this.mina) continue; const om = o.om, s = this.sobrad.get(om); if (s && !s.eemal) continue; if (yksi) { if (!o.aj) { this._omaks(o); o.om = om; o.aj = 1; } continue; } o.ep += 2; if (o.nukk) this._omaks(o); o.om = this.mina; o.aj = 0; L.push(o.vid, o.ep); }
    this._teataOmad(L);
  }
  /* See seade läheb eemale: kõik annab ära */
  ara() { let b = ''; for (const [id, s] of this.sobrad) if (!s.eemal && (!b || JRK(id) < JRK(b))) b = id; if (b) for (const o of this.vid.values()) if (!o.nukk && !o.surnud) { if (o.aj) this._loobu(o); else this._annaYle(o, b); } this.side.teata('ara'); }
  /* Ärkvel nukk, kellest ei ole kolm sekundit midagi kuulda: küsime omanikult (kui ta on eemal, siis esimeselt kohalolijalt) järele. Kui keegi ei vasta, võtab ta endale esimene kohalolija. */
  _orvud() {
    const S = this.S, t = S.aeg, esi = this._esimene(), L = []; for (const o of S.kurjad.slice()) {
      if (!o.nukk || o.surnud) continue; if (o.poleT && t > o.poleT) { o.poleT = 0; this._unusta(o); continue; } const v = t - num(o.kuulT, t); if (!o.arkvel || v < 3) continue;
      if (v > 8 && esi === this.mina) { o.ep += 2; this._omaks(o); o.kuulT = t; L.push(o.vid, o.ep); continue; } const s = this.sobrad.get(o.om), k = s && !s.eemal ? o.om : esi; if (k && k !== this.mina && !(o.kysT > t)) { o.kysT = t + 1.4; this.side.utle(k, 'kuson', o.vid); }
    } this._teataOmad(L);
  }
  /* Kellegi teise koletis kaob siit ilma surmata: teda ei tunne enam keegi. Kui ta surmast siiski veel kuuleme, saab kogemuse kätte (o jääb meelde). */
  _unusta(o) { this.vait++; this.S.kaob(o); this.vait--; this._kirja(o.vid, { l: num(o.elud), ep: o.ep, p: 1, o }); }
  _kirja(vid, q) { this.surmad.delete(vid); this.surmad.set(vid, q); }
  /* Aeg-ajalt: kes on ammu surnud ja siit koristatud, neid ei ole vaja meeles pidada (surmade kiri jääb) */
  _prahi() { const on1 = new Set(this.S.olendid); for (const [k, o] of this.vid) if (!on1.has(o)) this.vid.delete(k); for (const [M, n] of [[this.surmad, 1200], [this.tasutud, 1500]]) { let ara = M.size - n; for (const k of M.keys()) { if (ara-- <= 0) break; M.delete(k); } } }
  /* Mitu elus koletist on (minu teada) kelle omad; summa ei sõltu järjekorrast */
  _summa(kes) { let n = 0, h = 0; for (const o of this.S.kurjad) if (!o.surnud && o.om === kes && (kes !== this.mina || !o.nukk)) { n++; h = (h + R.rasi(o.vid + ':' + o.ep + ':' + num(o.elud))) >>> 0; } return [n, h]; }
  /* Omaniku summa ei klapi sellega, mida siin tema kohta teatakse, ja nii jääb: küsime nimekirja. Võrdleme ainult siis, kui kõik tema sõnumid on käes (q[2] = tema viimase sõnumi number). */
  _vordle(kes, q) {
    const S = this.S, s = this.sobrad.get(kes), k = this.side.osaline(kes); if (!s || !k || !this.valmis || q[2] !== k.sees) return; const m = this._summa(kes); if (m[0] === q[0] && m[1] === q[1]) { s.eriT = 0; return; }
    if (!s.eriT) s.eriT = S.aeg; else if (S.aeg - s.eriT > 1.5 && !(s.loeT > S.aeg)) { s.eriT = 0; s.loeT = S.aeg + 5; this.side.utle(kes, 'nimed'); }
  }
  /* Vastus teisele: mida mina tean. _ytle: kelle oma ta on; _ytleSurm: kuidas ta siin suri (või et teda siin ei tunta) */
  _vasta(...d) { if (!this.s || tohib(this.s, 'vastab', 80, 40, this.S.aeg)) this.side.utle(this.kelt, ...d); }
  _ytle(o) { if (o.om === this.mina) this._vasta('oma', o.vid, o.ep, o.arkvel ? 1 : 0, kh(o.x), kh(o.y), Math.ceil(o.elu / o.eluMax * 1000)); else this._vasta('omanik', o.vid, o.ep, o.om); }
  _ytleSurm(vid) { if (typeof vid !== 'number' && !VID.test(vid)) return; const q = this.surmad.get(vid); if (!q || q.p) this._vasta('pole', vid); else if (q.k) this._vasta('kadus', vid, q.ep, q.l); else this._vasta('surm', vid, q.ep, q.t || '', q.kr || 0, q.li || 0, q.l); }
  /* Sõnum koletise kohta, keda siin veel ei ole (tema sünd on kolmanda seadme käest alles teel): ootab sündi */
  _ootab(vid, liik, a) { if (typeof vid !== 'string' || !VID.test(vid) || vid[0] === this.mina || this.surmad.has(vid)) return; let L = this.varased.get(vid); if (!L) { if (this.varased.size >= 60) this.varased.delete(this.varased.keys().next().value); this.varased.set(vid, L = []); } if (L.length < 4) L.push([this.kelt, liik, a]); }

  /* ---------- Haagid, mida simulatsioon kutsub ---------- */
  lahedal(x, y, r) { for (const s of this.S.teised) if (H(x - s.x, y - s.y) < r) return true; return false; }
  _lahim(x, y) { let b = null, bd = 1e9; for (const s of this.S.teised) { const d = H(x - s.x, y - s.y) + (s.surnud ? 500 : 0); if (d < bd) { bd = d; b = s; } } return b; }
  uus(o) { if (this.vait || o.kes !== 'kuri' || o.vid !== undefined) return; o.vid = this.mina + ++this.loendur; o.ep = 1; o.nukk = o.aj = o.elud = 0; o.om = this.mina; this.vid.set(o.vid, o); this.uued.push(o); }
  arata(o) { if (this.S.aeg < num(o._arT)) return; o._arT = this.S.aeg + .5; this.side.utle(this._kellele(o), 'arka', o.vid); }
  /* Kes koletise o eest praegu vastab: omanik või, kui ta on eemal, esimene kohalolija (tema nõuab ta kohe endale) */
  _kellele(o) { const s = this.sobrad.get(o.om), e = s && !s.eemal ? o.om : this._esimene(); return e && e !== this.mina ? e : o.om; }
  /* Minu löök nuku pihta. Sama hetke lisamõjud (tasakaal, tõuge, staatused) lähevad sama sõnumiga. */
  _look(o) { const v = this.viim; if (v && v.o === o && v.aeg === this.S.aeg && v.q.s < 0) return v.q; const q = this.side.utle(this._kellele(o), 'loo', o.vid, 0, 0, 0, 0, 0, 0, [], 0, ''); q.b += 40; this.viim = { o, q, aeg: this.S.aeg }; return q; }
  loin(o, n, liik, krit, info) { info = info || {}; this.viim = null; const q = this._look(o); q.d[3] = r1(n); q.d[4] = Math.max(0, R.reeglid.LIIGID.indexOf(liik)); q.d[5] = (krit ? 1 : 0) | (info.dot ? 2 : 0) | (info.kaugelt ? 4 : 0) | (info.ala ? 8 : 0); (o.loogid || (o.loogid = [])).push([q.n, n]); if (o.loogid.length > 60) o.loogid.shift(); }
  vap(o, v) { const q = this._look(o); q.d[6] = r1(q.d[6] + v); }
  touge(o, dx, dy, j) { const d = H(dx, dy); if (!(d > 1e-6)) return; dx *= j / d; dy *= j / d; if (o.pid) { this.side.utle(o.pid, 'stouge', r1(dx), r1(dy)); return; } const q = this._look(o); q.d[7] = r1(q.d[7] + dx); q.d[8] = r1(q.d[8] + dy); }
  staatus(o, id, kestus, tugevus, kes) {
    const i = STAAT.indexOf(id), v = tugevus === undefined || tugevus === null ? 0 : Math.round(tugevus * 1000) / 1000; if (i < 0) return false; if (o.pid) { if (kes && kes.vid !== undefined && !kes.aj) this.side.utle(o.pid, 'sst', kes.vid, i, r2(kestus), v); return true; }
    const q = this._look(o); if (q.d[9].length < 8) q.d[9].push([i, r2(kestus), v]); if (!(o.st[id] > 0)) { o.st[id] = Math.min(.6, kestus); o.stt[id] = { v: v || 1, n: 1 }; } return true;
  }
  /* Koletis tabas sõpra s otse (sööst, kiir): seal arvutatakse kaitse ja põige */
  sobrale(kes, kahju, info, s) { if (!kes || kes.vid === undefined || kes.nukk || kes.aj || !s) return 0; const k = kahjuks(kahju); let n = 0; for (const l in k) n += k[l]; if (n > 0) this.side.utle(s.pid, 'sai', kes.vid, k, infoks(info)); return n; }
  /* Koletise löök kujuga: iga seade hindab ise, kas tema kangelane on sees */
  look(kes, h, kahju, info) {
    if (this.vait || !kes || kes.kes !== 'kuri' || kes.nukk || kes.aj || kes.vid === undefined || !kahju) return; const s = this._lahim(h.x, h.y); if (!s || s.surnud || !this.lahedal(h.x, h.y, (h.kuju === 'riba' ? h.l : h.r) + 5)) return;
    const q = [KUJU.indexOf(h.kuju), r2(h.x), r2(h.y), r2(num(h.suund)), r2(num(h.r)), r2(num(h.r0)), r2(num(h.nurk)), r2(num(h.l)), r2(num(h.w))]; if (h.augud) q.push(h.augud.map(a => [r2(a.x), r2(a.y), r2(a.r)])); this.side.teata('look', kes.vid, q, kahjuks(typeof kahju === 'function' ? kahju(s) : kahju), infoks(info));
  }
  lask(l, v) {
    if (this.vait || !this.S.teised.length || !this.lahedal(l.x, l.y, 30)) return; const kes = l.kes; if (l.kuri && (kes.nukk || kes.aj || kes.vid === undefined)) return;
    const q = { k: l.k, x: r2(l.x), y: r2(l.y), z: r2(l.z), s: r2(l.suund), v: r1(l.kiirus), e: r2(l.elu), r: r2(l.r) }; if (l.labi) q.l = Math.min(9, l.labi); if (l.lab) q.b = 1; if (typeof v.jalg === 'string') q.j = v.jalg; if (l.rida) q.d = l.rida; if (l.eiTaba) q.t = 1;
    if (l.kuri) this.side.teata('lask', kes.vid, q, kahjuks(typeof l.kahju === 'function' ? l.kahju(l, this._lahim(l.x, l.y)) : l.kahju), infoks(Object.assign({ kaugelt: 1 }, l.info))); else this.side.margi('nool', q);
  }
  ala(a, v) {
    if (this.vait || !this.S.teised.length || !this.lahedal(a.x, a.y, 34) || (a.kuri && (a.kes.nukk || a.kes.aj || a.kes.vid === undefined))) return; const j = a.jalgib, q = { n: a.id, k: a.k, x: r2(a.x), y: r2(a.y), r: r2(a.r), t: r2(a.kestus), m: r2(a.samm), a: r2(-a.a) }; if (a.suund !== undefined) q.s = r2(a.suund); if (j) { const t = this._tunnus(j); if (t) q.j = '@' + t; else if (j.vid !== undefined) q.j = j.vid; }
    if (a.kuri) this.side.teata('ala', a.kes.vid, q, kahjuks(typeof a.kahju === 'function' ? a.kahju(a, this._lahim(a.x, a.y)) : a.kahju), staatusteks(a.staatus)); else this.side.teata('alap', q); a._saadetud = 1;
  }
  alaOtsas(a) { if (!a.vork && a._saadetud) this.side.teata('alaots', a.id); }
  _idks(id) { const S = this.S; if (id === S.me.id) return '@' + this.mina; for (const o of S.kurjad) if (o.id === id) return o.vid; for (const s of S.teised) if (s.id === id) return '@' + s.pid; return null; }
  syndmus(e) {
    if (this.vait || !this.S.teised.length) return; const S = this.S, k = e.k;
    if (k === 'fx') { const f = e.fx; if (!f || !FXID.has(f.k) || (typeof f.x === 'number' && !this.lahedal(f.x, f.y, 26))) return; const q = kerge(f); if (OLENDIL.has(f.k)) { const id = this._idks(f.id); if (id === null) return; q.id = id; } else if (f.id !== undefined) q.id = 'h' + f.id; if (HOIATUS.has(f.k) || f.k === 'tukub' || f.k === 'koitlaheb') this.side.teata('fx', q); else this.side.margi('fx', q); return; }
    if (k === 'boss') { if (e.lopp) return; const b = S.kurjad.find(o => o.boss && o.t === e.id && !o.nukk); if (b && !b.aj) this.side.teata('boss', b.vid, num(e.jark, 1), b.ep); return; }
    if ((k === 'lyok' || k === 'loits') && this.lahedal(e.x, e.y, 22)) { this.side.margi('syn', k, k === 'lyok' ? e.relv : e.osk, r1(e.x), r1(e.y), r2(num(e.suund))); return; }
    if (k === 'objekt' && (e.tegu === 'ava' || e.tegu === 'purunes')) { const q = S.obj.find(b => b.id === e.id); if (!q) return; if (q._vn) { this.side.teata('asiots', q._vn, 1); return; } if (!SAAGIGA[algus(q.p)]) this.side.teata('uks', q.id, 0); else if (q.andmed && Array.isArray(q.andmed.valja) && q.andmed.valja.length) this.side.teata('uks', q.id, 1); }
  }
  /* Iga surm siinses seadmes, ka teiste koletiste oma, läheb kirja; oma koletise surmast räägime kõigile */
  surm(o, kes, inf) {
    if (o.kes !== 'kuri' || o.vid === undefined) return; if (!o.kutsutud) this.tasutud.add(o.vid); if (this.uued.includes(o)) this._teataUus(o); const q = { l: num(o.elud), ep: o.ep, t: (kes && kes.pid) || this.mina, kr: inf && inf.krit ? 1 : 0, li: inf ? Math.max(0, R.reeglid.LIIGID.indexOf(inf.liik)) : 0 };
    this._kirja(o.vid, q); if (!this.vait && !o.nukk) this.side.teata('surm', o.vid, q.ep, q.t, q.kr, q.li, q.l);
  }
  tous(o, osa) { if (this.vait || o.vid === undefined) return; o.nukk = o.aj = 0; o.om = this.mina; o.nv = null; o.loogid = null; o.ep++; o.elud = num(o.elud) + 1; this.surmad.delete(o.vid); this.side.teata('tous', o.vid, o.ep, r2(osa), this._kirjeldus(o), o.elud); }
  koju(o) { if (this.vait || o.nukk || o.aj || o.vid === undefined) return; this.side.teata('koju', o.vid, o.ep); }
  /* Ajutiselt minu käes olnud koletise kadumine (o.aj) ei loe: omanikul on ta alles */
  kadus(o) { if (o.kes !== 'kuri' || o.vid === undefined || o.aj) return; const i = this.uued.indexOf(o); if (i >= 0) { this.uued.splice(i, 1); return; } this._kirja(o.vid, { l: num(o.elud), ep: o.ep, k: 1 }); if (!this.vait && !o.nukk) this.side.teata('kadus', o.vid, o.ep, num(o.elud)); }
  _asjaks(b) { return { p: b.p, x: r2(b.x), y: r2(b.y), r: r2(num(b.r, .5)), e: r1(num(b.elu)), s: b.silt || '', o: b.oluline ? 1 : 0, l: b.olek || '' }; }
  asi(b) { if (this.vait) return; b._vn = this.mina + ++this.loendur; this.side.teata('asi', b._vn, this._asjaks(b)); }
  asiOtsas(b) { if (!this.vait && b._vn) this.side.teata('asiots', b._vn, 0); }
  /* Maha pandud ese on kõigile ühine. Päris ese on ainult selle seadmes, kes ta maha pani (m.jagan, this.jagatud); teistel on maas pilt temast (m.vork, this.esedT). Kes korjab, küsib („esepalu“),
     ja omanik annab eseme ühele: võtab ta enne maast ära ja alles siis ütleb „eseanna“. Nii ei saa üks ese kahe mängija kotti, ka siis mitte, kui kõik korjavad samal hetkel. */
  jaga(m) { if (this.vait || !m || !m.ese || m.vork || m.jagan || Z.maht(m.ese) > 3000) return; m.jagan = this.mina + ++this.loendur; this.jagatud.set(m.jagan, m); this.side.teata('ese', m.jagan, m.ese, r2(m.x), r2(m.y), 1); }
  eseOtsas(m) { const id = m.jagan; if (!id) return; m.jagan = null; this.jagatud.delete(id); this.side.teata('eseots', id); }
  palu(m) { if (m.ootab > this.S.aeg) return; m.ootab = this.S.aeg + 2; this.side.utle(m.vork[0], 'esepalu', m.vork); }
  _eseAra(id, m) { this.esedT.delete(id); const i = this.S.maas.indexOf(m); if (i >= 0) this.S.maas.splice(i, 1); }
  hyya(o, nimi) { this.side.utle(o.om, 'hyya', nimi.slice(0, 24)); }

  /* ---------- Pilt: mida teised seadmed iga paki juurde vajavad ---------- */
  _liigutus(o) {
    const a = o.anim; if (a.n !== o._an || a.t < o._at - 1e-6) { o._as = (num(o._as) + 1) % 100; o._an = a.n; } o._at = a.t; const i = ANIM.indexOf(a.n), n = i < 0 ? a.n : i;
    return a.kestus > 0 || n > 2 || typeof n === 'string' ? [n, o._as, Math.min(999, Math.round(a.t * 100)), Math.min(999, Math.round(num(a.eel) * 100)), Math.min(999, Math.round(num(a.kestus) * 100))] : [n, 0, 0, 0, 0];
  }
  /* E on elu ühe mängija jaoks: mitme mängijaga maailmas kasvatab iga seade selle ise samaks (S.seaHulk) */
  _kirjeldus(o) { const q = { s: this._arvud(o), t: o.t, x: kh(o.x), y: kh(o.y), e: o.eliit, m: r2(o.m), r: r2(o.r), E: r1(o.eluMax / (o.hk || 1)), u: Math.ceil(o.elu / o.eluMax * 1000), T: o.tase, n: o.nimi || '', f: (o.kutsutud ? 1 : 0) | (o.koopia ? 2 : 0) | (o.arkvel ? 4 : 0) | (o.kaob ? 8 : 0) | (o.langenud ? 16 : 0) }; if (o.lisa.length) q.l = o.lisa.map(l => l.id).filter(Boolean); if (o.varv) q.v = o.varv.map(r2); if (o.kuma) q.k = o.kuma.map(r2); if (o.labip !== 1) q.b = r2(o.labip); if (o.grupp !== null) q.g = o.grupp; return q; }
  _teataUus(o) { const i = this.uued.indexOf(o); if (i >= 0) this.uued.splice(i, 1); this.side.teata('uus', o.vid, o.ep, this._kirjeldus(o), num(o.elud)); }
  /* Koletise tugevus kordajatena tema liigi ja taseme tavaliste arvude suhtes (need on igas seadmes samad): kutsutud on nõrgemad, pealikud tugevamad, boss muutub igas järgus */
  _alus(d, T) { const Q = R.reeglid, RA = Q.RASKUSED[this.S.raskus]; return [(d.kiirus || 2) * RA.kiirus, Q.koletiseKahju(T) * (d.kahju || 1) * RA.kahju, Q.KOVER.C(T) * .35, RA.kiirus]; }
  _arvud(o) { const A = this._alus(o.def, o.tase); return [o.kiirus, o.kahju, o.kaitse, o.tempo].map((v, i) => Math.round(v / A[i] * 1000) / 1000).concat(r2(o.vapMax / (o.hk || 1)), (o.koorik ? 1 : 0) | (o.hyytud ? 2 : 0)); }
  _arvudeks(o, v) { if (!Array.isArray(v)) return; const A = this._alus(o.def, o.tase); o.kiirus = A[0] * piira(num(v[0], 1), .2, 4); o.kahju = A[1] * piira(num(v[1], 1), .02, 3); o.kaitse = A[2] * piira(num(v[2]), 0, 14); o.tempo = A[3] * piira(num(v[3], 1), .3, 3); o.vapMax = piira(num(v[4]), 0, 1e6) * (o.hk || 1); if (o.boss) { o.koorik = num(v[5]) & 1 ? 1 : 0; o.hyytud = num(v[5]) & 2 ? 1 : 0; } }
  pilt() {
    const S = this.S, me = S.me, nr = num(this.o.nr), T = S.teised; if (!T.length) return null; for (const o of this.uued.slice()) this._teataUus(o); this._muutused(); let summa = null; if (this.valmis && S.aeg >= this.summaT) { this.summaT = S.aeg + 2; summa = this._summa(this.mina).concat(this.side.nr); }
    const mina = [kh(me.x), kh(me.y), nk(me.suund), me.surnud ? 0 : Math.max(1, Math.round(me.elu / me.eluMax * 1000))].concat(this._liigutus(me), [bitid(me.st), (me.puutumatu > 0 ? 1 : 0) | (me.varjus > 0 ? 2 : 0) | (me.kindel > 0 ? 4 : 0) | (this.eemal ? 8 : 0), Math.round(me.z * 20)]);
    const L = []; for (const o of S.kurjad) { if (o.nukk || o.aj || o.surnud) continue; const liikus = o._sx === undefined || Math.abs(o.x - o._sx) + Math.abs(o.y - o._sy) > .15; if (!o.arkvel && !(liikus && o._sx !== undefined)) { if (o._sx === undefined) { o._sx = o.x; o._sy = o.y; } continue; } L.push(o); }
    if (L.length > 34) { for (const o of L) { o._kg = 1e9; for (const s of T) o._kg = Math.min(o._kg, H(o.x - s.x, o.y - s.y)); } L.sort((a, b) => a._kg - b._kg).length = 34; }
    const K = L.map(o => { o._sx = o.x; o._sy = o.y; return lyhike([o.vid, o.ep, kh(o.x), kh(o.y), nk(o.suund), Math.max(1, Math.ceil(o.elu / o.eluMax * 1000))].concat(this._liigutus(o), [bitid(o.st), (o.peidus ? 1 : 0) | (o.murtud > 0 ? 2 : 0) | (o.puutumatu > 0 ? 4 : 0) | (o.eiSihi ? 8 : 0) | (o.arkvel ? 0 : 16), Math.round(o.z * 20), 20 - Math.round(o.labip * 20)])); });
    const kaas = []; for (const o of S.sobrad) if (o !== me && !o.surnud && kaas.length < 8) { if (!o._kn) { o._kn = this.mina + ++this.loendur; this.side.teata('kaas', o._kn, this._kaaslaseks(o)); } kaas.push(lyhike([o._kn, kh(o.x), kh(o.y), nk(o.suund), Math.max(1, Math.round(o.elu / o.eluMax * 1000))].concat(this._liigutus(o), [Math.round(o.z * 20)]))); }
    return summa ? [nr, lyhike(mina), K, kaas, summa] : [nr, lyhike(mina), K, kaas];
  }
  _kaaslaseks(o) { return { t: o.t, k: o.kunst, m: r2(o.m), v: o.varv ? o.varv.map(r2) : null, u: o.kuma ? o.kuma.map(r2) : null, b: r2(o.labip) }; }
  /* Kes just tuli, ei ole minu kaaslastest ja maailma lisatud asjadest midagi kuulnud: räägime need uuesti */
  tutvusta(kellele) { const S = this.S; for (const o of S.sobrad) if (o !== S.me && !o.surnud && o._kn) this.side.utle(kellele, 'kaas', o._kn, this._kaaslaseks(o)); for (const b of S.obj) if (b._vn) this.side.utle(kellele, 'asi', b._vn, this._asjaks(b)); for (const [id, m] of this.jagatud) this.side.utle(kellele, 'ese', id, m.ese, r2(m.x), r2(m.y), 0); this.side.utle(kellele, 'mina', Z.valimus(S)); }
  /* Välimuse muutused: oma kangelane (varustus, muundumine) ja bossi kujud */
  _muutused() {
    const S = this.S; for (const o of S.kurjad) if (!o.nukk && !o.aj && !o.surnud) this._teataVorm(o);
    if (S.aeg < this.valT) return; this.valT = S.aeg + .5; const q = Z.valimus(S), s = JSON.stringify([q.kunst, q.kihid, q.ryy && q.ryy.v, q.tase]); if (s !== this.valS) { if (this.valS) this.side.teata('mina', q); this.valS = s; }
  }
  /* Koletise kuju ja tugevus muutusid (bossi järk, hüütud nimi, murdunud tasakaal): läheb kõigile, et uus omanik jätkaks täpselt sama koletisega. o._vv = viimati öeldu, o._vs = algsest erinev (seda peab teadma ka hiline tulija). */
  _vorm(o) { return { k: o.kunst, u: o.kuma, v: o.varv, m: r2(o.m), h: o.kihid || [], e: r1(o.eluMax / (o.hk || 1)), s: this._arvud(o) }; }
  _teataVorm(o) {
    const v = o._vv, E = r1(o.eluMax / (o.hk || 1)), V = r2(o.vapMax / (o.hk || 1)); if (v && v.k === o.kunst && v.u === o.kuma && v.v === o.varv && v.m === o.m && v.h === o.kihid && v.e === E && v.V === V && v.a === o.kiirus && v.b === o.kahju && v.c === o.kaitse && v.d === o.tempo && v.f === o.koorik && v.g === o.hyytud) return;
    o._vv = { k: o.kunst, u: o.kuma, v: o.varv, m: o.m, h: o.kihid, e: E, V, a: o.kiirus, b: o.kahju, c: o.kaitse, d: o.tempo, f: o.koorik, g: o.hyytud }; if (v) { o._vs = 1; this.side.teata('valim', o.vid, this._vorm(o), o.ep); }
  }
  /* Kas käib midagi, mille pärast peab pilt sageli minema. Kes on kõigist sõpradest kaugel, seda ei ole nende ekraanil: talle piisab rahulikust sammust (sündmused lähevad ikka kohe teele). */
  kiire() {
    const S = this.S, me = S.me, L = S.teised.filter(s => !s.eemal), naha = o => L.some(s => H(o.x - s.x, o.y - s.y) < 36), mina = naha(me); if (mina && (me.tegu || me.syst || H(me.kx, me.ky) > .3 || S.lasud.length > 0)) { this.kiireT = S.aeg + .35; return true; }
    for (const o of S.kurjad) if (o.arkvel && !o.nukk && !o.surnud && (mina || naha(o))) { this.kiireT = S.aeg + .35; return true; } return S.aeg < this.kiireT;      // ka peatumine peab kohe kohale jõudma: muidu libiseks pilt teistel meetri üle ja hüppaks tagasi
  }

  /* ---------- Alguse seis: külaline tuli alles siis, kui siin oli juba mängitud ----------
     Annab võõrustaja. n: kuhu maani on võõrustaja teiste külaliste sõnumeid selles seisus juba arvestanud; kohal: kes neist on siin alal */
  algseis(kellele) {
    const S = this.S, elus = new Set(S.kurjad.map(o => o.vid)), surnud = [], el = [], seis = [], n = {}; for (let i = 0; i < (S.kaart.olendid || []).length; i++) if (!elus.has(i)) surnud.push(i); for (const [id] of this.sobrad) { const o = id !== kellele && this.side.osaline(id); if (o) n[id] = num(o.sees); }
    for (const o of S.kurjad) { if (typeof o.vid !== 'number') continue; const k = o.hk || 1; if (o.eliit && !o.boss) el.push([o.vid, r1(o.eluMax / k), o.lisa.map(l => l.id).filter(Boolean), o.nimi || '']); if (o.arkvel || o.ep !== 1 || o.om !== 'v' || o.elu < o.eluMax || H(o.x - o.kodu.x, o.y - o.kodu.y) > .5) seis.push([o.vid, kh(o.x), kh(o.y), nk(o.suund), Math.ceil(o.elu / o.eluMax * 1000), o.arkvel ? 1 : 0, num(o.jark), o.ep, o.om, num(o.elud), o.langenud ? 1 : 0]); }
    for (const o of this.uued.slice()) if (o.vid !== undefined) this._teataUus(o); return { nr: num(this.o.nr), koht: [kh(S.me.x), kh(S.me.y)], surnud, el, seis, n, vorm: S.kurjad.filter(o => o._vs).map(o => [o.vid, this._vorm(o)]), uued: S.kurjad.filter(o => typeof o.vid === 'string').map(o => [o.vid, o.ep, this._kirjeldus(o), o.om, num(o.elud)]), uksed: S.obj.filter(b => (b.olek === 'lahti' || b.olek === 'katki') && b.tegu === 'ava' && !SAAGIGA[algus(b.p)]).map(b => b.id), kujud: [...this.kujudT].map(([id, r]) => [id, r.ep, r.om].concat(r.s)), rist: this._ristKoht(), boss: S.boss && !S.boss.surnud ? S.boss.vid : null };
  }
  votaAlgseis(q) {
    const S = this.S; this.vait++; try {
      for (const v of Array.isArray(q.surnud) ? q.surnud : []) { const o = this.vid.get(v); if (o) { o.elu = 0; o.surnud = 40; o.kaob = 1; this._kirja(v, { l: 0, ep: 1, k: 1 }); } } S._korista();
      for (const e of Array.isArray(q.el) ? q.el : []) { const o = Array.isArray(e) && this.vid.get(e[0]); if (!o) continue; if (e[1] > 0) o.eluMax = o.elu = num(e[1], o.eluMax) * (o.hk || 1); o.lisa = (Array.isArray(e[2]) ? e[2] : []).filter(id => typeof id === 'string' && on(R.eliidid, id)).map(id => R.eliidid[id]); o.nimi = tekst(e[3], 60) || o.nimi; }
      for (const e of Array.isArray(q.uued) ? q.uued.slice(0, 80) : []) if (Array.isArray(e)) this._looUus(e[0], num(e[1], 1), e[2], TAHT.test(e[3]) && e[3] !== this.mina ? e[3] : 'v', e[4], 1);
      for (const e of Array.isArray(q.seis) ? q.seis : []) { const o = Array.isArray(e) && this.vid.get(e[0]); if (!o || o.surnud) continue; this._pane(o, num(e[1]) / KRD, num(e[2]) / KRD); o.suund = num(e[3]) / 64 * TAU; o.elu = Math.max(1, num(e[4], 1000) / 1000 * o.eluMax); o.arkvel = e[5] ? 1 : 0; if (e[6]) o.jark = piira(num(e[6]), 0, 3); o.ep = piira(Math.round(num(e[7], 1)), 1, 1e9); if (TAHT.test(e[8]) && e[8] !== this.mina) o.om = e[8]; o.elud = piira(Math.round(num(e[9])), 0, 99); if (o.elud) o.kutsutud = 1; if (e[10]) o.langenud = 1; o.kuulT = S.aeg; }
      for (const e of Array.isArray(q.vorm) ? q.vorm : []) { const o = Array.isArray(e) && this.vid.get(e[0]); if (o && !o.surnud) this._vormi(o, e[1]); }
      for (const id of Array.isArray(q.uksed) ? q.uksed : []) this._uks(id); const b = q.boss !== null && this.vid.get(q.boss); if (b && b.boss && !b.surnud) { S.boss = b; b.arkvel = 1; if (b.def.arkas) b.def.arkas(S, b); }
      this._ristKohale(q.rist); for (const e of Array.isArray(q.kujud) ? q.kujud.slice(0, KUJUSID) : []) if (Array.isArray(e) && TAHT.test(e[2])) this._kujuKiri(e[0], e[1], e[2], ...e.slice(3, 8));
      S._nimekirjad(); if (Array.isArray(q.koht)) { const x = num(q.koht[0]) / KRD, y = num(q.koht[1]) / KRD, v = this.sobrad.get('v'); if (v) this._pane(v, x, y); if (H(S.me.x - x, S.me.y - y) > 9) S.kohal(x, y); } this.valmis = true;
    } finally { this.vait--; }
  }
  _pane(o, x, y) { const R1 = this.S.ruum; o.x = piira(x, .2, R1.w - .2); o.y = piira(y, .2, R1.h - .2); o.nv = null; }
  _uks(id) { const S = this.S, q = S.obj.find(b => b.id === id); if (!q || q.olek === 'lahti' || q.olek === 'katki') return; q.olek = 'lahti'; if (q.elu > 0) { q.elu = 0; S._purus = S.obj.filter(z => z.elu > 0); } S.avaRuudud(q); }
  /* Kuju ja tugevus, mille omanik teatas */
  _vormi(o, q) {
    if (!onObj(q)) return; const k = tunnus(q.k); if (k) o.kunst = k; o.kuma = varviks(q.u); o.varv = varviks(q.v); o.m = piira(num(q.m, 1), .3, 4); const h = (Array.isArray(q.h) ? q.h : []).map(tunnus).filter(Boolean).slice(0, 3); o.kihid = h.length ? h : null;
    if (q.e > 0) { const osa = o.elu / o.eluMax; o.eluMax = piira(num(q.e, 1), 1, 1e8) * (o.hk || 1); o.elu = o.eluMax * osa; } this._arvudeks(o, q.s); o._vs = 1;
  }
  /* Koletis, mille lõi mõni teine seade. om: kelle oma ta on, l: mitmendat korda ta elab. taas: ta oli siit kadunud või tõusis surnuist, siis võib ta olla ka ala enda koletis (number) või minu märgiga.
     Boss saab olla ainult see, kes on alal algusest peale; kogemust annavad ainult kirstudes varitsejad ja igaüks ühe korra. */
  _looUus(vid, ep, d, om, l, taas) {
    const S = this.S, nr = typeof vid === 'number', K0 = nr && (S.kaart.olendid || [])[vid]; if (!onObj(d) || typeof d.t !== 'string' || !on(R.koletised, d.t) || !Number.isInteger(ep) || ep < 1 || ep > 1e9 || !TAHT.test(om)) return null;
    if (nr ? !taas || !K0 || K0.t !== d.t : typeof vid !== 'string' || !VID.test(vid) || R.koletised[d.t].boss || (vid[0] === this.mina && !taas)) return null; let o = this.leia(vid); if (o && !o.surnud) { this._noue(o, ep, om); return o; }
    const q = this.surmad.get(vid), f = num(d.f), hilja = q && !q.k && !q.p ? q : null; if ((q && !taas && !(hilja && hilja.m && !(f & 1))) || S.kurjad.length > 300) return null; this.vait++; try { o = S.loo(d.t, num(d.x) / KRD, num(d.y) / KRD, { tase: piira(Math.round(num(d.T, 1)), 1, this.lagiT), nimi: tekst(d.n, 60), kari: nr ? K0.kari : 0, hulk: nr ? K0.hulk : 0 }); } finally { this.vait--; } if (!o) return null;
    const tasuta = f & 1 || this.tasutud.has(vid) || (!nr && !(this.tasulisi-- > 0)) ? 1 : 0, eliit = Math.round(num(d.e));
    Object.assign(o, { vid, ep, om, elud: piira(Math.round(num(l)), 0, 99), nukk: 1, aj: 0, loogid: [], eliit: o.boss ? 3 : piira(eliit, 0, nr ? num(K0.eliit) : tasuta ? 3 : 0), m: piira(num(d.m, 1), .3, 4), r: piira(num(d.r, .35), .1, 2), eluMax: piira(num(d.E, 1), 1, 1e8) * (o.hk || 1), kutsutud: tasuta, langenud: f & 16 ? 1 : 0, koopia: f & 2 ? 1 : 0, arkvel: f & 4 ? 1 : 0, varv: varviks(d.v) || o.varv, kuma: varviks(d.k) || o.kuma, labip: d.b === undefined ? 1 : piira(num(d.b, 1), .1, 1), grupp: typeof d.g === 'number' ? d.g : null }); o.elu = Math.max(1, o.eluMax * piira(num(d.u, 1000) / 1000, 0, 1));
    o.lisa = (Array.isArray(d.l) ? d.l : []).filter(id => typeof id === 'string' && on(R.eliidid, id)).slice(0, 5).map(id => R.eliidid[id]); this._arvudeks(o, d.s); Object.assign(o.alg, { kiirus: o.kiirus, kahju: o.kahju, kaitse: o.kaitse, tempo: o.tempo, kuma: o.kuma, vapMax: o.vapMax, labip: o.labip }); this._nukuks(o); this._pane(o, num(d.x) / KRD, num(d.y) / KRD); this.vid.set(vid, o); this.surmad.delete(vid); S._nimekirjad();
    const v = this.varased.get(vid); if (v) { this.varased.delete(vid); for (const [kes, liik, a] of v) this.saab(liik, a, 0, kes); } if (hilja && !taas && !o.surnud) S._sure(o, this.olend(hilja.t), surmaks(hilja.li, hilja.kr)); return o;      // ta oli juba surnud, kui tema sünnist kuulsime: kogemus tuleb ikka
  }

  /* ---------- Õlgkuju (sim-piir.js, 10. peatükk) ----------
     Iga kuju kohta on üks kirje { ep, om, s: [liik, x, y, …] }: 's' seisab (kui kaua koletised teda veel ei puutu), 'k' süles (kelle: '@täht' või koletise number), 'l' lendab (suund, meetreid), 'h' kodus, 'x' kadunud (bossi kuub).
     Kes kuju puudutab, teeb uue kirje ühe võrra suurema järguga ja ütleb selle kõigile. Peale jääb suurem järk, võrdse korral see, kes tuli varem (nagu koletise nõue): kui kaks haaravad korraga, on kuju kõigis seadmetes samal ja teine jääb tühja kätega.
     Kes viimati puudutas, see otsustab ka, kuhu kuju kukkus ja kas ta on kodus. „Kodus“ on lõplik. Kui kandja kaob või jääb vait, paneb kuju maha esimene kohalolija. */
  kujuMinu(q) { const k = q.kandja; if (k) return k === this.S.me || (k.kes === 'kuri' && !k.nukk); const r = this.kujudT.get(q.id); return (r ? r.om : 'v') === this.mina; }
  _kujuSeis(q) { const x = r2(q.x), y = r2(q.y), k = q.kandja; return q.kodus ? ['h', x, y] : k ? ['k', x, y, this._idks(k.id)] : q.lend ? ['l', x, y, r2(q.lend.a), r2(q.lend.m)] : ['s', x, y, r1(Math.max(0, num(q.vaba) - this.S.aeg))]; }
  _kujuUtle(id, s) { const r = this.kujudT.get(id), ep = (r ? r.ep : 0) + 1; this.kujudT.set(id, { ep, om: this.mina, s }); this.side.teata('kuju', id, ep, ...s); }
  kuju(q) { if (!this.kvait) this._kujuUtle(q.id, this._kujuSeis(q)); }
  kujuKadus(q) { if (!this.kvait) this._kujuUtle(q.id, ['x', r2(q.x), r2(q.y)]); }
  kujuUus(q) { this._kujuSisse(q); }
  /* Sõber läks ära: tema süles olnud kuju jääb sinna, kus ta seisis; kirja paneb selle _kujuKell */
  _kujuMaha(s) { if (!s.kannab) return; this.kvait++; try { this.S._lahti(s.kannab); } finally { this.kvait--; } }
  _kujuKiri(id, ep, om, liik, x, y, a, m) {
    const r = this.kujudT.get(id = tunnus(id)), S = this.S; if (!id || !Number.isInteger(ep) || ep < 1 || !['s', 'k', 'l', 'h', 'x'].includes(liik) || (!r && this.kujudT.size >= KUJUSID)) return; const mk = MKUJU.test(id); if (liik === 'x' && !mk) return;
    if (r && r.s[0] === 'h' && !mk) return; if (r && (liik === 'h' && !mk ? false : !(ep > r.ep ? ep < r.ep + 1e4 : ep === r.ep && JRK(om) < JRK(r.om)))) return; if (!r && ep > 1e4) return;
    const s = [liik, piira(num(x), .3, S.ruum.w - .3), piira(num(y), .3, S.ruum.h - .3)]; if (liik === 'k') { const o = typeof a === 'string' && a[0] === '@' ? null : this.leia(a); if (typeof a === 'string' && a[0] === '@' ? !TAHT.test(a.slice(1)) : o ? !o.nukk && !o.aj : typeof a !== 'number' && !VID.test(a)) return; s.push(a); } else if (liik !== 'x') s.push(num(a), piira(num(m), 0, 20));
    this.kujudT.set(id, { ep, om, s, ootab: 1 }); const q = S.obj.find(b => b.id === id && b.kuju); if (q) this._kujuSisse(q); else this._kujuLoo(id);
  }
  /* Bossi seljast visatud kuub, mida siin veel ei ole */
  _kujuLoo(id) { const S = this.S, r = this.kujudT.get(id), b = MKUJU.test(id) && r.s[0] !== 'x' && S._uusKuju && S.kurjad.find(o => o.boss && o.t === 'maakuningas'); if (!b) return; this.kvait++; try { S._uusKuju(b, r.s[1], r.s[2], +id.slice(3)); } finally { this.kvait--; } }
  /* Kirje kujule külge. Enne esimest sammu ei ole simulatsioonil kujusid: siis kutsub ta kujuUus() */
  _kujuSisse(q) {
    const S = this.S, r = this.kujudT.get(q.id); if (!r || !r.ootab || !S._piirS || q.kodus) return; const [l, x0, y0, a, m] = r.s, P = R.piir; this.kvait++; try {
      if (l === 'x') { r.ootab = 0; S._kujuAra(q); return; } const kes = l !== 'k' ? null : typeof a === 'string' && a[0] === '@' ? this.olend(a.slice(1)) : this.leia(a); if (q.kandja && q.kandja !== kes) S._lahti(q);
      if (l === 'k') { q.lend = null; if (kes && kes !== S.me && !kes.surnud && q.kandja !== kes) { if (kes.kannab) S._lahti(kes.kannab); if (S.votaKuju(kes, q) && kes.pid) q.tuli = P.lapp(S, x0, y0); } if (q.kandja) r.ootab = 0; else { q.x = x0; q.y = y0; } return; }
      r.ootab = 0; const p = S.ruum.vaba(x0, y0, 30) ? { x: x0, y: y0 } : S.ruum.lahivaba(x0, y0, 30, 6) || q, koju = l === 'h' && ((q.kodu && P.lapp(S, p.x, p.y) === q.kodu) || q.ase);
      if (q.lend && l !== 'l') { const d = H(p.x - q.x, p.y - q.y); q.lend = { a: Math.atan2(p.y - q.y, p.x - q.x), m: Math.max(.01, d), lopp: [p.x, p.y], koju: koju ? 1 : 0 }; q.vaba = S.aeg + P.VABA; return; }      // lendab siin alles: lõpetab lennu õiges kohas
      q.x = p.x; q.y = p.y; q.lapp = P.lapp(S, q.x, q.y) || q.lapp; if (l === 'l') { q.vaba = S.aeg + P.VABA; q.lend = m > 0 ? { a, m } : null; } else if (koju) S._kujuKoju(q, 1); else q.vaba = S.aeg + piira(num(a), 0, 12);
    } finally { this.kvait--; }
  }
  /* Kaks korda sekundis: kelle kandja on nüüd kohal, see saab kuju sülle; kelle kandja on kadunud või kes seisab kodus, aga keegi ei ütle seda, selle eest vastab kahe sekundi pärast esimene kohalolija */
  _kujuKell() {
    const S = this.S, esi = this._esimene() === this.mina; for (const [id, r] of this.kujudT) {
      const q = S.obj.find(b => b.id === id && b.kuju); if (!q) { this._kujuLoo(id); continue; } if (r.ootab) this._kujuSisse(q); if (!S._piirS || q.kodus) continue; const k = q.kandja, minu = this.kujuMinu(q);
      if (!(k ? !minu && (k.surnud || k.eemal || !S.olendid.includes(k)) : r.s[0] === 'k' || (!minu && !q.lend && q.kodu && q.lapp === q.kodu))) { r.paha = 0; continue; } if (!esi || (r.paha = num(r.paha) + 1) < 4) continue; r.paha = 0; if (k) S._lahti(q); else this.kuju(q);
    }
  }
  /* Küüni rist (boss tõstab piire): kus ta hiljem tulijale seisab */
  _ristKoht() { const K = this.S.kaart.lapid && this.S.kaart.lapid.rist, b = K && (K.teel ? K.teel.b : [K.cx, K.cy]); return b ? b.map(r2) : null; }
  _ristKohale(v) { const S = this.S, K = S.kaart.lapid && S.kaart.lapid.rist; if (!K || !S._rist || !Array.isArray(v) || K.ox === undefined) return; const w = (K.x1 - K.x0) * .17, h = (K.y1 - K.y0) * .17; K.teel = null; S._rist(K, piira(num(v[0], K.ox), K.ox - w, K.ox + w), piira(num(v[1], K.oy), K.oy - h, K.oy + h)); }

  /* ---------- Sõnumid teistest seadmetest ---------- */
  saab(liik, a, vanus, kes) {
    const f = on(VASTU, liik) ? VASTU[liik] : null; if (!f) return false; let s = this.sobrad.get(kes); if (!s) { const q = this.o.andmed && this.o.andmed(kes); if (!q || !(s = this.lisa(kes, this._kohaga(q, liik, a)))) return false; this.tutvusta(kes); } const v = [this.s, this.kelt, this.vait]; this.s = s; this.kelt = kes; try { f.call(this, ...a, vanus); } finally { [this.s, this.kelt, this.vait] = v; } return true;      // vait: ka siis, kui vigane sõnum töötleja katkestas, räägib see seade edasi
  }
  /* Uus sõber kohe õigesse kohta: kus ta oma pildi järgi on; kui pilti veel ei ole, siis võõrustaja juurde, sest sealt alustavad kõik. Muidu seisaks ta hetke minu enda kangelase sees. */
  _kohaga(q, liik, a) { if (typeof q.x === 'number') return q; const m = liik === 'pilt' && Array.isArray(a[0]) ? a[0][1] : null, v = this.sobrad.get('v') || this.S.me; return Object.assign({}, q, Array.isArray(m) && m.length > 1 ? { x: num(m[0]) / KRD, y: num(m[1]) / KRD } : { x: v.x, y: v.y }); }
  leia(vid) { const o = this.vid.get(vid); return o && this.S.olendid.includes(o) ? o : null; }
  /* Võrgust tulnud koht jääb ritta; näitame seda VIIVE võrra hiljem saatja kella järgi (nihe = väikseim teel oldud aeg) */
  _siht(o, x, y, s, t) {
    x /= KRD; y /= KRD; let q = o.nv; if (!q || q.s !== this.s) q = o.nv = { s: this.s, L: [], ex: 0, ey: 0, vx: 0, vy: 0, uus: 1, hype: 0, ees: 0 }; const L = q.L, v = L[L.length - 1]; if (v && (t === v.t || AEG(t, v.t) < 0)) return; if (v && H(x - v.x, y - v.y) > 5) { L.length = 0; q.hype = 1; } L.push({ t, x, y, s }); if (L.length > 7) L.shift();
  }
  _nyyd(s) { return (this.side.kell() - num(s.nihe) - Z.VIIVE + 1e9) % 1e7; }
  /* Kahe pildi vahel käib kõver, mitte sirge: iga pildi juures on kiirus see, millega sinna jõuti, seega ei muutu see ühe kaadriga (pilte tuleb kümme sekundis). Söösti ja ilmumise kiirus (üle 8 m/s) edasi ei kandu, muidu libiseks pilt üle. */
  _liiguta(o, dt) {
    const S = this.S, q = o.nv, L = q.L, T = this._nyyd(q.s); let i = L.length - 1; while (i > 0 && AEG(L[i].t, T) > 0) i--; const a = L[i], b = L[i + 1], c = L[i - 1], u = AEG(T, a.t); let x = a.x, y = a.y, s = a.s, vx = 0, vy = 0;
    if (b && u > 0) {
      const d = Math.max(1, AEG(b.t, a.t)), k = Math.min(1, u / d), dx = b.x - a.x, dy = b.y - a.y, m = Math.min(1, 160 / d) * d; if (b.vx === undefined) { const z = Math.min(1 / d, .008 / (H(dx, dy) || 1)); b.vx = dx * z; b.vy = dy * z; } if (a.vx === undefined) { a.vx = b.vx; a.vy = b.vy; }
      const h = k * k * (3 - 2 * k), g = k * (1 - k) * (1 - k) * m, j = k * k * (k - 1) * m; x += dx * h + a.vx * g + b.vx * j; y += dy * h + a.vy * g + b.vy * j; s += vahe(a.s, b.s) * k; vx = dx / d * 1000; vy = dy / d * 1000; if (q.ees) { q.ees = 0; q.uus = 1; }
    } else if (c && !b && u > 0) { const d = AEG(a.t, c.t); if (d > 20 && d < 450) { const dx = a.x - c.x, dy = a.y - c.y, z = Math.min(1 / d, .008 / (H(dx, dy) || 1)), k = Math.min(u, 220) * z; x += dx * k; y += dy * k; q.ees = 1; if (u < 220) { vx = dx * z * 1000; vy = dy * z * 1000; } } }      // järgmine pilt hilineb: jätkab hetke samas suunas
    if (q.uus || q.hype) { const l = !q.hype && H(o.x - x, o.y - y) < 4 ? 1 : 0; q.ex = l * (o.x - x + vx * dt); q.ey = l * (o.y - y + vy * dt); q.vx = l * ((o.kx || 0) - vx); q.vy = l * ((o.ky || 0) - vy); q.uus = q.hype = 0; }      // vahe senise pildiga kaob vedruna: ka kiirus ei muutu ühe kaadriga
    const W = 9, k = Math.exp(-dt * W), ax = (q.vx + q.ex * W) * dt, ay = (q.vy + q.ey * W) * dt; q.ex = (q.ex + ax) * k; q.ey = (q.ey + ay) * k; q.vx = (q.vx - ax * W) * k; q.vy = (q.vy - ay * W) * k;
    o.x = piira(x + q.ex, .1, S.ruum.w - .1); o.y = piira(y + q.ey, .1, S.ruum.h - .1); o.suund = S._poora(o.suund, s, dt * 15);
  }
  _nukuAnim(o, n, seq, t, eel, kestus) {
    const a = o.anim; n = typeof n === 'number' ? ANIM[n] : tunnus(n); if (!n) return; kestus = num(kestus) / 100; seq = num(seq); if (kestus > 0) { if (a.n === n && o._ns === seq) return; o._ns = seq; this.S._anim(o, n, num(eel) / 100, kestus); a.t = Math.min(num(t) / 100, kestus); }
    else if (a.n !== n || a.kestus) { o._ns = seq; this.S._anim(o, n); a.kestus = a.eel = 0; if (n !== 'seis' && n !== 'liigu' && n !== 'jooks') a.t = num(t) / 100; }
  }
  _bitid(o, b) { b = num(b); for (let i = 0; i < STAAT.length; i++) if (b & (1 << i)) { const id = STAAT[i]; o.st[id] = Math.max(o.st[id] || 0, .5); if (!o.stt[id]) o.stt[id] = { v: 1, n: 1 }; } }
  _vastuPilt(s, ack, t) {
    const S = this.S, sob = this.s, kes = this.kelt; if (!sob || !Array.isArray(s) || s[0] !== num(this.o.nr)) return; const [, m, K, kaas, summa] = s, teel = AEG(this.side.kell() % 1e7, t); sob.nihe = sob.nihe === null || teel < sob.nihe ? teel : sob.nihe + Math.min(3, (teel - sob.nihe) * .03);
    if (sob.pildiT !== undefined && AEG(t, sob.pildiT) <= 0) return; sob.pildiT = t;      // vanem pilt jõudis uuemast hiljem: ainult kella jaoks
    if (Array.isArray(m) && m.length >= 5) {
      const elu = num(m[3]), lip = num(m[10]); this._siht(sob, num(m[0]), num(m[1]), num(m[2]) / 64 * TAU, t); if (elu <= 0 && !sob.surnud) { sob.elu = 0; sob.surnud = 1e-4; S._anim(sob, 'surm', 0, 1); if (this.o.tegu) this.o.tegu('langes', kes); } else if (elu > 0) { if (sob.surnud) { sob.surnud = 0; sob.nv = null; this._pane(sob, num(m[0]) / KRD, num(m[1]) / KRD); S._anim(sob, 'seis'); if (this.o.tegu) this.o.tegu('tousis', kes); } sob.elu = elu; this._nukuAnim(sob, m[4], m[5], m[6], m[7], m[8]); }
      this._bitid(sob, m[9]); sob.puutumatu = lip & 1 ? .3 : 0; sob.varjus = lip & 2 ? .4 : 0; sob.kindel = lip & 4 ? .3 : 0; this.seaEemal(kes, !!(lip & 8), 1); sob.z = piira(num(m[11]) / 20, 0, 4); sob.labip = sob.eemal ? .4 : lip & 2 ? .5 : 1;
    }
    if (Array.isArray(K)) for (const q of K.slice(0, 60)) {
      if (!Array.isArray(q) || q.length < 5) continue; const o = this.leia(q[0]); if (!o || o.surnud) continue; const ep = q[1];      // surnud ja puuduvad: seda märkab kontrollsumma
      if (o.om !== kes || ep > o.ep) { if (!this._noue(o, ep, kes)) { if (o.om !== kes && !(o.parT > S.aeg)) { o.parT = S.aeg + 1; this._ytle(o); } continue; } } else if (!(ep >= o.ep)) continue; if (o.aj) this._loobu(o); o.kuulT = S.aeg; o.poleT = 0; const ark = num(q[12]) & 16 ? 0 : 1; if (ark && !o.arkvel) S._voogUus = 1; o.arkvel = ark; if (o.boss && ark && !S.boss) S.boss = o;
      this._siht(o, num(q[2]), num(q[3]), num(q[4]) / 64 * TAU, t); let v = 0; o.loogid = (o.loogid || []).filter(z => z[0] > ack); for (const z of o.loogid) v += z[1]; o.elu = Math.max(.5, piira(num(q[5], 1000) / 1000, 0, 1) * o.eluMax - v);
      this._nukuAnim(o, q[6] === undefined ? 0 : q[6], q[7], q[8], q[9], q[10]); this._bitid(o, q[11]); const lip = num(q[12]); o.peidus = lip & 1 ? 1 : 0; o.murtud = lip & 2 ? .5 : 0; o.puutumatu = lip & 4 ? .3 : 0; o.eiSihi = lip & 8 ? 1 : 0; o.z = piira(num(q[13]) / 20, 0, 9); o.labip = piira(1 - num(q[14]) / 20, .05, 1);
    }
    if (Array.isArray(summa)) this._vordle(kes, summa); const alles = new Set(); if (Array.isArray(kaas)) for (const q of kaas.slice(0, 8)) { if (!Array.isArray(q)) continue; const z = this.kaasT.get(q[0]); if (!z || z.s !== sob) continue; alles.add(q[0]); this._siht(z.o, num(q[1]), num(q[2]), num(q[3]) / 64 * TAU, t); z.o.elu = num(q[4], 1000); this._nukuAnim(z.o, q[5] === undefined ? 0 : q[5], q[6], q[7], q[8], q[9]); z.o.z = piira(num(q[10]) / 20, 0, 6); z.n = S.aeg; }
    for (const [id, z] of this.kaasT) if (z.s === sob && !alles.has(id) && S.aeg - z.n > .7) { this.kaasT.delete(id); const i = S.olendid.indexOf(z.o); if (i >= 0) S.olendid.splice(i, 1); }
  }
  /* Omanik vahetus ja uuelt omanikult ei ole veel ühtegi pilti (umbes kolmandik sekundit): ei jää jooksu pealt seisma nagu puuklots, vaid pidurdab ja pöörab uue sihi poole */
  _ootel(o, dt) { const S = this.S, k = Math.exp(-dt * 9), s = this.sobrad.get(o.om); if (!(o.anim.kestus > 0)) { S.ruum.liiguta(o, o.kx * k * dt, o.ky * k * dt); if (s && !s.eemal) o.suund = S._poora(o.suund, Math.atan2(s.y - o.y, s.x - o.x), dt * 5); } }
  /* Nuku samm: sujuvalt võrgust tulnud koha poole, liigutus jookseb siin edasi */
  nukusamm(o, dt) {
    const S = this.S, a = o.anim, q = o.nv, x0 = o.x, y0 = o.y; if (o.mark && (o.mark.t -= dt) <= 0) o.mark = null; if (o.lahti && (o.lahti.t -= dt) <= 0) o.lahti = null; if (o.murtud > 0) o.murtud -= dt; if (o.kaitstud > 0) o.kaitstud -= dt; if (o.udus > 0 && (o.udus -= dt) <= 0) o.moodub = 0; if (o.puutumatu > 0) o.puutumatu -= dt; if (o.varjus > 0) o.varjus -= dt; o.kaug = S.d(o, S.me);
    for (const id in o.st) if ((o.st[id] -= dt) <= 0) { delete o.st[id]; delete o.stt[id]; }
    if (q && q.L.length) this._liiguta(o, dt); else if (o.kes === 'kuri') { if (!o.arkvel) { a.t += dt; o.kx = o.ky = 0; return; } this._ootel(o, dt); }
    o.kx = (o.x - x0) / dt; o.ky = (o.y - y0) / dt; const v = H(o.kx, o.ky); if (a.kestus > 0) { a.t += dt; if (a.t > a.kestus + .25) { S._anim(o, 'seis'); a.kestus = a.eel = 0; } } else a.t += a.n === 'liigu' || a.n === 'jooks' ? dt * piira(v / Math.max(.6, o.kes === 'sober' ? 4.6 : (o.def && o.def.kiirus) || 2), .4, 1.7) : dt;
  }
  /* Kangelased ei seisa üksteise sees: iga seade nihutab oma kangelast */
  samm(dt) {
    const S = this.S, me = S.me; if (S.aeg > this.orbT) { this.orbT = S.aeg + .5; if (!this.eemal) { this.vota(); if (this.valmis) { this._orvud(); this._kujuKell(); } } if (S.aeg > this.prahiT) { this.prahiT = S.aeg + 5; this._prahi(); } } if (me.surnud || me.syst) return;
    for (const s of S.teised) { if (s.surnud || s.eemal) continue; let dx = me.x - s.x, dy = me.y - s.y; const d = H(dx, dy), j = (.75 - d) * Math.min(1, dt * 3.5); if (j <= 0) continue; if (d < .02) { const a = JRK(this.mina) * 2.4; dx = Math.cos(a); dy = Math.sin(a); } const l = H(dx, dy); S.ruum.liiguta(me, dx / l * j, dy / l * j); }
  }
}
const VASTU = {
  pilt(s, ack, t) { this._vastuPilt(s, ack, t); },
  arka(vid) { const o = this.leia(vid); if (!o || o.surnud) this._ytleSurm(vid); else if (o.nukk) this._ytle(o); else this.S.arata(o, this.s); },
  /* algne: kelle löök see on, kui koletis oli vahepeal omanikku vahetanud ja sõnum saadeti edasi */
  loo(vid, n, liik, lip, vap, tx, ty, st, hype, algne) {
    const S = this.S, kelt = TAHT.test(algne) ? algne : this.kelt, s = this.olend(kelt), o = this.leia(vid); if (!o || o.surnud) { this._ytleSurm(vid); return; } if (!s) return; if (o.nukk) { const k = this._kellele(o); if (num(hype) < 3 && this.sobrad.has(k)) this.side.utle(k, 'loo', vid, n, liik, lip, vap, tx, ty, st, num(hype) + 1, kelt); return; }
    const L = R.reeglid.LIIGID[liik] || 'raud', dot = !!(lip & 2), d = o.def || {}, info = { osk: 'sober', krit: false, vap: num(vap), dot: dot ? 'polet' : 0, kaugelt: lip & 4 ? 1 : 0, ala: lip & 8 ? 1 : 0 }; if (o.puutumatu > 0 || o.peidus) return; n = piira(num(n), 0, o.eluMax * 4);
    if (n > 0) {
      let k = 1; if (d.kaitseb) k *= d.kaitseb(S, o, s, { [L]: n }, info); for (const l of o.lisa) if (l.kaitseb) k *= l.kaitseb(S, o, s, { [L]: n }, info); if (o.kaitstud > 0) k *= .5; n *= k; if (o.surematu && o.elu - n < 1) n = Math.max(0, o.elu - 1); const enne = o.elu; o.elu -= n; o.saiT = S.aeg; if (!o.arkvel) S.arata(o, s);
      const inf = { n, liik: L, krit: lip & 1 ? 1 : 0, osk: 'sober', enne, kaugus: 0, lask: 0, dot: info.dot, ala: info.ala, lyok: 0 }; this.vait++; S.teata({ k: 'tabas', x: o.x, y: o.y, z: o.z + 1.3 * o.m, n, krit: !!(lip & 1), liik: L, kes: s.id, siht: o.id, minule: false, dot: dot ? 1 : 0, osk: null, sober: 1 }); this.vait--;
      if (!dot) { if (o.elu > 0) S._vap(o, num(vap), s); if (o.elu > 0 && d.sai) d.sai(S, o, s, inf); for (const l of o.lisa) if (o.elu > 0 && l.sai) l.sai(S, o, s, inf); } if (o.elu <= 0 && !o.surnud) { S._sure(o, s, inf); return; }
    } else if (vap > 0) S._vap(o, num(vap), s);
    if (o.surnud) return; const j = H(num(tx), num(ty)); if (j > 0) S.touka(o, tx, ty, Math.min(40, j)); if (Array.isArray(st)) for (const q of st.slice(0, 8)) if (Array.isArray(q) && STAAT[q[0]]) S.staatus(o, STAAT[q[0]], piira(num(q[1]), 0, 30), q[2] ? num(q[2]) : undefined, s);
  },
  anna(vid, ep, kellele, elu, x, y, su, st, vap, vapMax, f) {
    if (!TAHT.test(kellele)) return; const S = this.S, o = this.leia(vid), oli = !!o && !o.nukk; if (!o || o.surnud) { if (o) this._noue(o, ep, kellele); if (this.surmad.has(vid)) { if (kellele === this.mina) this._ytleSurm(vid); } else this._ootab(vid, 'anna', [vid, ep, kellele, elu, x, y, su, st, vap, vapMax, f]); return; }
    if (!this._noue(o, ep, kellele) || kellele !== this.mina) return; x = num(x) / KRD; y = num(y) / KRD; const d = H(o.x - x, o.y - y); if (d > 3 || (d > .7 && !S.ruum.otse(o.x, o.y, x, y, o.rk * .85, o.mask))) this._pane(o, x, y); o.suund = num(su) / 64 * TAU; f = onObj(f) ? f : {}; const k = o.hk || 1, e = piira(num(elu, 1) / 1e4 * o.eluMax, .5, o.eluMax); o.elu = oli ? Math.min(o.elu, e) : e; o.arkvel = f.m ? 0 : 1; o.siht = f.m ? null : S.me; o.sihtT = 2.5; o.vap = piira(num(vap), 0, 1e6) * k; if (vapMax > 0) o.vapMax = Math.min(num(vapMax), 1e6) * k;
    o.st = {}; o.stt = {}; for (const q of Array.isArray(st) ? st.slice(0, 9) : []) if (Array.isArray(q) && STAAT[q[0]] && q[1] > 0) { o.st[STAAT[q[0]]] = piira(num(q[1]), 0, 60); o.stt[STAAT[q[0]]] = { v: num(q[2]), n: num(q[3], 1), a: 0, kes: this.olend(q[4]) }; } for (const z of ['tousnud', 'tostetud', 'hyytud', 'langenud']) if (f[z]) o[z] = num(f[z], 1); o._kn = piira(num(f._kn), 0, 2); if (f.k) o.ai.kartis = 1; if (o.boss) { o.jark = o.arkvel ? piira(num(f.jark, 1), 1, 3) : 0; o.lyokHoog = 1; S.boss = o.arkvel ? o : S.boss === o ? null : S.boss; } if (f.h && o.kutsutud && !o.hukub) { o.hukub = 1; S.hukuta(o); }
  },
  /* Surm jääb alati peale, välja arvatud siis, kui koletis on pärast seda juba tõusnud (l = mitmes elu lõppes) */
  surm(vid, ep, tapja, krit, liik, l) {
    const S = this.S; l = piira(Math.round(num(l)), 0, 99); let o = this.leia(vid); const q = this.surmad.get(vid); if (q && q.p && q.o && (!o || o.surnud) && l >= q.l) { o = q.o; o.surnud = o.kaob = 0; o.elu = 1; if (!S.olendid.includes(o)) S.olendid.push(o); this.vid.set(vid, o); }      // tema pilt võeti juba ära, aga surmast kuuleme alles nüüd
    if (!o || o.surnud) { if (o && l > num(o.elud)) o.elud = l; if (q) q.l = Math.max(q.l, l); else if (typeof vid === 'number' ? (S.kaart.olendid || [])[vid] : VID.test(vid)) this._kirja(vid, { l, ep: num(ep, 1), m: 1, t: TAHT.test(tapja) ? tapja : '', kr: krit ? 1 : 0, li: num(liik) }); return; }
    if (l < num(o.elud)) return; o.elud = l; o.nukk = 1; o.aj = 0; if (Number.isInteger(ep) && ep < o.ep + 1e6) o.ep = Math.max(o.ep, ep); S._sure(o, this.olend(tapja) || this.s, surmaks(liik, krit));
  },
  uus(vid, ep, d, l) { this._looUus(vid, ep, d, this.kelt, l); },
  /* Kadus ilma surmata (kutsutud olendi aeg sai täis, boss sõi ta ära). Kui siin teatakse hilisemat omanikku, siis on ta tema juures alles. */
  kadus(vid, ep, l) { const o = this.leia(vid); l = piira(Math.round(num(l)), 0, 99); if (!o || o.surnud) { if (!this.surmad.has(vid) && VID.test(vid)) this._kirja(vid, { l, ep: num(ep, 1), k: 1 }); return; } if (l < num(o.elud) || !(num(ep) >= o.ep)) { this._ytle(o); return; } o.aj = 0; this.vait++; this.S.kaob(o); this.vait--; },
  /* Küsitud koletist küsitud seadmes ei tunta. Võib-olla on teade temast alles teel: ootame hetke, siis kaob pilt ära. */
  pole(vid) { const o = this.leia(vid); if (o && o.nukk && !o.surnud && !o.poleT) o.poleT = this.S.aeg + 1.6; },
  /* Omaniku enda sõna: koletis on tema oma; ark, x, y, elu = kuidas tal läheb (magajatest pildis juttu ei ole) */
  oma(vid, ep, ark, x, y, elu) {
    const S = this.S, o = this.leia(vid); if (!o || o.surnud) { if (o) this._noue(o, ep, this.kelt); if (this.surmad.has(vid)) this._ytleSurm(vid); else this._ootab(vid, 'oma', [vid, ep]); return; }
    if (o.om !== this.kelt || ep !== o.ep) { if (!this._noue(o, ep, this.kelt)) { this._ytle(o); return; } } if (o.aj) this._loobu(o); o.kuulT = S.aeg; o.poleT = 0; if (typeof elu !== 'number' || (ark && o.arkvel)) return; o.arkvel = ark ? 1 : 0; this._pane(o, num(x) / KRD, num(y) / KRD); o.elu = Math.max(.5, piira(num(elu, 1000) / 1000, 0, 1) * o.eluMax);
  },
  omad(L) { if (Array.isArray(L)) for (let i = 0; i + 1 < Math.min(L.length, 240); i += 2) VASTU.oma.call(this, L[i], L[i + 1]); },
  /* Kes koletise ära andis, oli teda vahepeal rohkem löönud kui uus omanik. Magaja ärkab: haavatud magajat ei ole olemas. */
  alla(vid, osa, hype) { const S = this.S, o = this.leia(vid); if (!o || o.surnud) return; if (o.nukk) { const k = this._kellele(o); if (num(hype) < 3 && this.sobrad.has(k)) this.side.utle(k, 'alla', vid, osa, num(hype) + 1); return; } const e = Math.max(1, piira(num(osa, 1e4) / 1e4, 0, 1) * o.eluMax); if (!(e < o.elu)) return; if (!o.arkvel) S.arata(o, this.s); o.elu = e; if (o.boss && o.def.sai) o.def.sai(S, o, this.s, surmaks(0, 0)); },
  /* Kontrollsumma ei klappinud: teine küsib, mis koletised on minu omad */
  nimed() { const L = []; for (const o of this.S.kurjad) if (!o.nukk && !o.aj && !o.surnud) L.push(o.vid, o.ep, num(o.elud)); for (let i = 0; i === 0 || i < L.length; i += 240) this.side.utle(this.kelt, 'nimekiri', L.slice(i, i + 240), i === 0 ? 1 : 0, i + 240 >= L.length ? 1 : 0); },
  nimekiri(L, algus1, lopp) {
    const s = this.s, S = this.S; if (algus1) s.nimed = new Map(); if (!Array.isArray(L) || !s.nimed) return; for (let i = 0; i + 2 < Math.min(L.length, 240) && s.nimed.size < 600; i += 3) s.nimed.set(L[i], [L[i + 1], num(L[i + 2])]); if (!lopp) return; const M = s.nimed; s.nimed = null; let n = 0;
    for (const [vid, [ep, l]] of M) { const o = this.leia(vid), q = this.surmad.get(vid); if (n > 60) break; if (!o || o.surnud) { n++; if (q && !q.k && !q.p && q.l >= l) this._ytleSurm(vid); else if (typeof vid === 'number' || VID.test(vid)) this.side.utle(this.kelt, 'mis', vid); } else if ((o.om !== this.kelt || o.ep !== ep) && !this._noue(o, ep, this.kelt)) { n++; this._ytle(o); } }
    for (const o of S.kurjad) if (o.nukk && !o.surnud && o.om === this.kelt && !M.has(o.vid) && n++ < 90) this.side.utle(this.kelt, 'kuson', o.vid);
  },
  mis(vid) { const o = this.leia(vid); if (!o || o.surnud) this._ytleSurm(vid); else if (o.nukk) this._ytle(o); else this._vasta('taas', vid, o.ep, this._kirjeldus(o), num(o.elud)); },
  taas(vid, ep, d, l) { const q = this.surmad.get(vid); if (q && !q.k && !q.p && q.l >= num(l)) this._ytleSurm(vid); else this._looUus(vid, ep, d, this.kelt, l, 1); },
  /* Sinu koletisest ei ole ammu midagi kuulda: kas ta on alles? */
  kuson(vid) { const o = this.leia(vid); if (!o || o.surnud) this._ytleSurm(vid); else this._ytle(o); },
  omanik(vid, ep, om) { const o = this.leia(vid); if (!TAHT.test(om)) return; if (!o || o.surnud) { if (this.surmad.has(vid)) this._ytleSurm(vid); return; } if (o.om === om && o.ep === ep) { o.kuulT = this.S.aeg; o.poleT = 0; } else if (!this._noue(o, ep, om)) this._ytle(o); },
  koju(vid, ep) { const S = this.S, o = this.leia(vid); if (!o || o.surnud || !this._kehtib(o, ep)) return; if (o.aj) this._loobu(o); if (S.boss === o) S.boss = null; this.vait++; S._koju(o); this.vait--; this._nukuks(o); },
  /* Tõusis surnuist. l = mitmes elu nüüd algab. Kui siin tema surmast veel ei teata (see tuleb teise seadme käest), siis sureb ta kõigepealt siin: muidu jääks kogemus saamata ja hiline surm tapaks tõusnu. */
  tous(vid, ep, osa, d, l) {
    const S = this.S; l = piira(Math.round(num(l, 1)), 1, 99); let o = this.leia(vid); const q = this.surmad.get(vid); if (!Number.isInteger(ep) || ep < 1 || ep > 1e9) return; if (o ? num(o.elud) >= l : q && !q.k && !q.p && q.l >= l) { if (o) this._noue(o, ep, this.kelt); return; }
    if (o && !o.surnud) { o.nukk = 1; o.aj = 0; S._sure(o, this.s, surmaks(0, 0)); } this.vait++; try { if (o && (o.kaob || !S.elusta(o, piira(num(osa, .5), .05, 1)))) o = null; } finally { this.vait--; }
    if (o) { this.surmad.delete(vid); o.elud = l; if (onObj(d) && num(d.f) & 16) o.langenud = 1; if (!this._noue(o, ep, this.kelt)) { if (o.om === this.mina) { o.nukk = 1; this._omaks(o); } else this._ytle(o); } if (o.om !== this.mina) { this._nukuks(o); o.nukk = 1; } } else if ((o = this._looUus(vid, ep, d, this.kelt, l, 1))) { o.kutsutud = 1; o.elu = Math.max(1, o.eluMax * piira(num(osa, .5), .05, 1)); } S._nimekirjad();
  },
  valim(vid, q, ep) { const o = this.leia(vid); if (o && this._kehtib(o, ep)) this._vormi(o, q); },
  look(vid, h, kahju, info, vanus) { const kes = this._loob(vid), q = kujuks(h); if (!kes || !q || vanus > .8 || !this.valmis) return; this.vait++; this.S.lyoKuju(kes, q, loogiks(kes, kahju), looginfoks(kes, info)); this.vait--; },
  sai(vid, kahju, info, vanus) { const S = this.S, kes = this._loob(vid); if (!kes || vanus > .8 || S.d(kes, S.me) > 14) return; this.vait++; const i = looginfoks(kes, info), n = S.kahjusta(kes, S.me, loogiks(kes, kahju), i); this.vait--; if (n > 0 && i.staatus) for (const q of i.staatus) S.staatus(S.me, q[0], q[1], q[2], kes); },
  sst(vid, i, kestus, tugevus, vanus) { const kes = this.leia(vid); if (kes && kes.nukk && STAAT[i] && vanus < .8) this.S.staatus(this.S.me, STAAT[i], piira(num(kestus), 0, 6), tugevuseks(kes, STAAT[i], num(tugevus)), kes); },
  stouge(dx, dy, vanus) { const j = H(num(dx), num(dy)); if (j > 0 && vanus < .8 && tohib(this.s, 'toukeid', 8, 6, this.S.aeg)) this.S.touka(this.S.me, dx, dy, Math.min(16, j)); },
  lask(vid, q, kahju, info, vanus) { const kes = this.leia(vid); if (!kes || !kes.nukk || !onObj(q) || vanus > 1.2 || this.S.lasud.length > 380) return; const k = loogiks(kes, kahju); this.vait++; const l = this.S.lase({ k: tunnus(q.k) || 'nool', x: num(q.x), y: num(q.y), z: num(q.z, .9), suund: num(q.s), kiirus: piira(num(q.v, 8), .5, 60), elu: piira(num(q.e, 1), .02, 8), r: piira(num(q.r, .15), .02, 2), labi: piira(num(q.l), 0, 99), lab: q.b ? 1 : 0, rida: num(q.d), jalg: typeof q.j === 'string' ? tekst(q.j, 9) : null, eiTaba: q.t ? 1 : 0, kes, kahju: () => k, info: looginfoks(kes, info) }); this.vait--; if (l) this._joua(l, vanus); },
  nool(q) { if (!onObj(q) || this.S.lasud.length > 240) return; this.vait++; this.S.lase({ k: tunnus(q.k) || 'nool', x: num(q.x), y: num(q.y), z: num(q.z, .9), suund: num(q.s), kiirus: piira(num(q.v, 14), .5, 60), elu: piira(num(q.e, 1), .02, 8), r: piira(num(q.r, .15), .02, 2), labi: piira(num(q.l), 0, 9), lab: q.b ? 1 : 0, jalg: typeof q.j === 'string' ? tekst(q.j, 9) : null, eiTaba: q.t ? 1 : 0, pilt: 1, kes: this.s }); this.vait--; },
  ala(vid, q, kahju, st, vanus) { const kes = this.leia(vid); if (!kes || !kes.nukk || !onObj(q)) return; const k = loogiks(kes, kahju), s = mojuks(kes, st); this._ala(q, vanus, { kes, kahju: Object.keys(k).length ? () => k : null, staatus: s.length ? s : null }); },
  alap(q, vanus) { if (onObj(q)) this._ala(q, vanus, { kes: this.s }); },
  alaots(n) { const k = this.kelt + n, a = this.aladT.get(k); if (a) { a.otsas = 1; a.lopp = null; this.aladT.delete(k); } },
  fx(f) { if (!onObj(f) || !FXID.has(f.k)) return; const S = this.S, q = { k: f.k, x: num(f.x), y: num(f.y) }; for (const k of FXV) if (typeof f[k] === 'number' && isFinite(f[k])) q[k] = piira(f[k], -200, k === 'n' ? 40 : k === 't' ? 20 : 200); if (typeof f.varv === 'string') q.varv = tekst(f.varv, 9); else if (varviks(f.varv)) q.varv = varviks(f.varv); if (typeof f.l === 'string') q.l = tunnus(f.l); if (OLENDIL.has(f.k)) { const o = this._kelle(f.id); if (!o) return; q.id = o.id; } else if (typeof f.id === 'string') q.id = 's' + this.kelt + f.id.slice(0, 12); this.vait++; S.teata({ k: 'fx', fx: q, sober: 1 }); this.vait--; },
  syn(k, mis, x, y, suund) { mis = tunnus(mis); if (!mis) return; const e = { k: k === 'loits' ? 'loits' : 'lyok', x: num(x), y: num(y), suund: num(suund), sober: 1 }; if (k === 'loits') { if (!on(R.oskused, mis)) return; e.osk = mis; } else { if (!on(R.RELVAD, mis)) return; e.relv = mis; } this.vait++; this.S.teata(e); this.vait--; },
  boss(vid, jark, ep) { const S = this.S, o = this.leia(vid); if (!o || !o.boss || o.surnud || !this._kehtib(o, ep)) return; S.boss = o; o.arkvel = 1; o.kuulT = S.aeg; o.jark = piira(num(jark, 1), 1, 3); this.vait++; if (o.jark === 1 && o.def.arkas) o.def.arkas(S, o); S.teata({ k: 'boss', id: o.t, jark: o.jark, x: o.x, y: o.y }); this.vait--; },
  kuju(id, ep, liik, x, y, a, m) { if (!Array.isArray(id) && tohib(this.s, 'kujusid', 60, 8, this.S.aeg)) this._kujuKiri(id, ep, this.kelt, liik, x, y, liik === 'k' && typeof a === 'string' && a[0] === '@' ? '@' + this.kelt : a, m); },      // sülle saab igaüks võtta ainult iseendale
  kujutuli(id) { const q = (this.S.kujud || []).find(b => b.id === id); if (q) this.S.syytaKuju(q, 1); },
  uks(id, valja) { const S = this.S, q = S.obj.find(b => b.id === id); if (!q) return; if (valja) { if (q.andmed) q.andmed.valja = null; return; } this._uks(id); },
  kaas(id, q) { const S = this.S, s = this.s; if (!VID.test(String(id)) || !onObj(q) || this.kaasT.has(id)) return; let n = 0; for (const z of this.kaasT.values()) if (z.s === s) n++; const k = tunnus(q.k); if (!k || n > 12) return; const o = S._olend({ kes: 'sobrake', t: tunnus(q.t) || 'koer', kunst: k, x: s.x, y: s.y, r: .3, m: piira(num(q.m, 1), .3, 3), elu: 1000 }); o.nukk = 1; o.varv = varviks(q.v); o.kuma = varviks(q.u); o.labip = piira(num(q.b, 1), .1, 1); const d = on(R.kaaslased || {}, o.t) && R.kaaslased[o.t]; if (d && d.kunst === k) { o.r = d.r; if (d.valgus) o.valgus = Object.assign({}, d.valgus); } this.kaasT.set(id, { o, s, n: S.aeg }); },      // mõõt ja valgus on igas seadmes samad: sõber näeb minu kaaslast nii nagu mina
  asi(id, q) { const S = this.S; if (!VID.test(String(id)) || !onObj(q) || typeof q.p !== 'string' || !/^[a-z_]{2,20}\d{0,2}$/.test(q.p) || !on(R.ASJAD, q.p) && !on(R.ASJAD, algus(q.p)) || this.asjadT.size > 60 || this.asjadT.has(id)) return; const side = this.side, kelle = String(id)[0]; this.vait++; const b = S.lisaObj({ id: 'n' + tunnus(id), p: q.p, x: num(q.x), y: num(q.y), r: piira(num(q.r, .5), .1, 3), elu: Math.max(0, num(q.e)), silt: tekst(q.s, 60) || undefined, oluline: q.o ? 1 : 0, olek: tunnus(q.l) || null, tegu: q.e > 0 ? 'kasuta' : null, nukk: 1, sai(S2, o, n) { if (n > 0) { side.utle(kelle, 'asiloo', id, r1(n)); S2.teata({ k: 'tabas', x: o.x, y: o.y, z: 1.1, n, krit: false, liik: 'raud', kes: S2.me.id, siht: o.id, minule: false, asi: 1 }); } return 0; } }); this.vait--; this.asjadT.set(id, b); },
  asiloo(id, n) { const b = this.S.obj.find(q => q._vn === id); if (b && b.elu > 0) this.S.lyoObj(b, { raud: Math.max(0, num(n)) }, {}); },
  asiots(id, katki) { const S = this.S, b = this.asjadT.get(id); if (!b) return; if (katki) { b.elu = 0; b.olek = 'katki'; S._purus = S.obj.filter(q => q.elu > 0); this.vait++; S.teata({ k: 'objekt', id: b.id, tegu: 'purunes', olek: 'katki', p: b.p }); this.vait--; } else { this.vait++; S.votaObj(b); this.vait--; this.asjadT.delete(id); } },
  /* Võõras ese käib läbi sama kontrolli mis salvestus (ükski arv ei ole suurem, kui ausalt leida saab) ja saab siin uue tunnuse: võrgust tulnu ei asenda ühtegi minu eset */
  ese(id, e, x, y, uus) {
    const S = this.S, kes = this.kelt; if (!VID.test(String(id)) || id[0] !== kes || this.esedT.has(id) || !onObj(e) || !R.loot || !tohib(this.s, 'esemeid', 60, 4, S.aeg)) return; let n = 0; for (const k of this.esedT.keys()) if (k[0] === kes) n++; if (n >= 60) return;
    const q = R.loot.kontrolli(Object.assign({}, e, { id: null, lukus: 0, algne: 0 })), p = q && S.ruum.lahivaba(piira(num(x), .2, S.ruum.w - .2), piira(num(y), .2, S.ruum.h - .2), 30, 6); if (!p) return; this.vait++; const m = S.maha(q, p.x, p.y); this.vait--; if (!m) return; m.vork = id; this.esedT.set(id, m); if (uus && this.o.tegu) this.o.tegu('ese', kes, q);
  },
  esepalu(id) { const m = this.jagatud.get(id), i = m ? this.S.maas.indexOf(m) : -1; if (i < 0) { this._vasta('eseots', String(id).slice(0, 12)); return; } this.S.maas.splice(i, 1); m.jagan = null; this.jagatud.delete(id); this.side.utle(this.kelt, 'eseanna', id); this.side.teata('eseots', id); },
  eseanna(id) { const S = this.S, m = this.esedT.get(id); if (!m || !m.ootab || id[0] !== this.kelt) return; this.esedT.delete(id); m.vork = null; m.ootab = 0; if (!S._korja(m)) this.jaga(m); },      // kott sai vahepeal täis: ese jääb maha ja on nüüd minu anda
  eseots(id) { const m = this.esedT.get(id); if (m && id[0] === this.kelt) this._eseAra(id, m); },
  hyya(nimi) { const S = this.S, b = S.boss, n = tekst(nimi, 24).trim().toLowerCase(); if (!n || !b || b.surnud || !b.def.hyya) return; if (b.nukk) { if (b.om !== this.kelt && this.sobrad.has(b.om)) this.side.utle(b.om, 'hyya', tekst(nimi, 24)); return; } const ok = !!b.def.hyya(S, b, n); this.side.teata('hyyti', tekst(nimi, 24), ok ? 1 : 0); this.vait++; S.teata({ k: 'hyyti', nimi: tekst(nimi, 24), ok }); this.vait--; },
  hyyti(nimi, ok) { this.vait++; this.S.teata({ k: 'hyyti', nimi: tekst(nimi, 24), ok: !!ok }); this.vait--; },
  mina(q) { const s = this.s, v = valimuseks(q); s.kunst = v.kunst; s.kihid = v.kihid; s.ryy = v.ryy; s.valgus = v.valgus; if (v.tase > s.tase && this.o.tegu) this.o.tegu('tase', this.kelt, v.tase); s.tase = v.tase; },
  ara() { this.seaEemal(this.kelt, true, 1); },
  tagasi() { this.seaEemal(this.kelt, false, 1); }
};
/* Kas saatja võib koletise o kohta midagi muuta: ta on (või sai just) tema omanik */
Seos.prototype._kehtib = function (o, ep) { return !!(o.nukk || o.aj) && (o.om === this.kelt ? !(num(ep, o.ep) < o.ep) : num(ep) > o.ep && num(ep) < o.ep + 1e6); };
/* Koletis, kes lööb teise seadme käest: mitte minu enda oma ja mitte tihemini, kui ta lüüa jõuab (mõni rünnak teeb viis kuju korraga) */
Seos.prototype._loob = function (vid) { const o = this.leia(vid); return o && o.nukk && tohib(o, 'loobT', 14, 10, this.S.aeg) ? o : null; };      // ka surnu võib veel lüüa: virvatuli plahvatab pärast surma
Seos.prototype._kelle = function (id) { return typeof id === 'string' && id[0] === '@' ? this.olend(id.slice(1)) : this.leia(id); };
Seos.prototype._joua = function (l, vanus) { const t = Math.min(.5, vanus); if (t > .03) { l.x += l.vx * t; l.y += l.vy * t; l.elu -= t; } };      // hilinenud lask on juba teel
Seos.prototype._ala = function (q, vanus, v) { const S = this.S, j = q.j === undefined ? null : this._kelle(q.j); this.vait++; const a = S.ala(Object.assign({ k: tunnus(q.k) || 'tuli', x: num(q.x), y: num(q.y), r: piira(num(q.r, 1), .1, 12), kestus: piira(num(q.t, 1) - vanus, .1, 60), samm: piira(num(q.m, .5), .05, 10), viivis: piira(num(q.a) - vanus, 0, 5), suund: q.s === undefined ? undefined : num(q.s), jalgib: j }, v)); this.vait--; if (a) { a.vork = 1; this.aladT.set(this.kelt + q.n, a); if (this.aladT.size > 200) this.aladT.delete(this.aladT.keys().next().value); } };
Z.Seos = Seos;
if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(typeof window !== 'undefined' ? window : globalThis);
