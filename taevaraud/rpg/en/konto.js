/* Tehtud skriptiga rpg/inglise/tolge.js failist demo/rpg/konto.js. Ära muuda käsitsi. */
'use strict';
/* Taevaraud: salvestus mängija Claude'i kontole. Leping: rpg/LEPING.md, jaotis „Konto".

   Seade jääb esmaseks: iga salvestus läheb kohe seadmesse ja mäng töötab ka ilma kontota. Konto on teine koht, kust teine seade
   sama kangelase leiab. Kontol on üks dokument data/users/<id>/taevaraud, mida näeb ja muudab ainult mängija ise.

   VERSIOONID. Igal kangelasel ja ühisel osal ('*': aidakast, märgid, tooraine, lood) on versioon { h, aj }: h on sisu räsi, aj varasemad
   versioonitunnused, uusim lõpus (nagu git'i ajalugu). Iga muudatus saab uue tunnuse: mängukorra märk (6 tähte), järjekord ja kangelase mänguaeg.
   Vanemast ajaloost jäävad alles iga mängukorra viimased tunnused, sest just neist jätkab teine seade.
     sama tunnus või sama sisu               → sama seis
     konto tunnus on minu ajaloos            → siinne on uuem, saadan
     minu tunnus on konto ajaloos            → kontol on uuem, võtan
     muidu                                   → lahknenud: ühine osa liidetakse, kangelase kohta otsustab mängija
   Kaks seadet võivad kirjutada peaaegu korraga ja viimane kirjutaja jääb peale. Ka siis ei lähe midagi vaikides kaotsi, sest ülekirjutatud
   versiooni tunnust ei ole uue ajaloos ja see seade, kus ta tehti, märkab seda.
   ALUS: viimased konto seisud, mis on siinsesse seisu juba sisse arvatud. Selle järgi teab liitmine, mis on ühisest osast lisatud ja mis ära võetud.
   Kustutatud kangelasest jääb märge (kadunud), muidu tooks teine seade ta tagasi.

   Üldosa (T.liida jt) on puhas ja töötab ka Node'is; T.loo ühendab selle mänguga. Test: node demo/test/suur/f6-konto.js */
(function (G) {
const R = G.RPG = G.RPG || {}, T = R.konto = R.konto || {};
T.V = 10;                       // dokumendi kuju. Kui vana leht uut seisu enam ei mõistaks (uus klass, uued esemed, teine kuju), tõsta: vana leht siis ei loe ega kirjuta kontot ja palub lehe uuesti laadida. 2: Päevasaar (versioon 1.29), 3: 7. peatükk (1.30), 4: 8. peatükk (1.35), 5: 9. peatükk, 6: oda, nui, sarv ja vanarahva asjad (1.46), 7: 10. peatükk ja tase 60, 8: 11. peatükk, 9: 12. peatükk, 10: 13. peatükk
T.DOK = 'taevaraud'; T.MAHT = 230000;                                    // dokument võib olla kuni 256 KiB
T.UUED = 24; T.SABA = 3; T.AJALUGU = 150;                                // ajalugu: uusimad kõik, vanematest iga mängukorra kolm viimast, kokku kuni 150
T.KOHTI = 24;                                                            // KOHTI: nii palju kangelasi mahub seisu, kui mitme seadme omad kokku saavad (luua saab kuni 6)
T.PAUS = 45000; T.VAHE = 8000; T.OOTA = 10000; T.VARSKE = 20000;         // mängu ajal kontrollib iga PAUS järel, kas on midagi saata; kahe kirjutamise vahe; kui kaua kontot otsitakse; nii värske konto seis kõlbab kirjutamiseks üle küsimata
const onObj = v => !!v && typeof v === 'object' && !Array.isArray(v), num = v => (typeof v === 'number' && isFinite(v) ? v : 0), koopia = o => JSON.parse(JSON.stringify(o)), viimane = v => v[v.length - 1], obj = v => (onObj(v) ? v : {}), VOITLUS = ['leebe', 'tava', 'karm'];

/* ---------- Räsi: sama sisu annab sama räsi ka siis, kui väljade järjekord erineb ---------- */
const kindel = T.kindel = v => (Array.isArray(v) ? '[' + v.map(kindel).join() + ']' : onObj(v) ? '{' + Object.keys(v).filter(k => v[k] !== undefined).sort().map(k => JSON.stringify(k) + ':' + kindel(v[k])).join() + '}' : JSON.stringify(v === undefined ? null : v));
const rasi = T.rasi = s => {
  let a = 0xdeadbeef, b = 0x41c6ce57; for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); }
  a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909); b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909); return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36);
};
const eRasi = e => R.rasi(kindel(e)).toString(36);
/* Mänguaeg ja viimase mängukorra aeg ei ole sisu: paigal seismine ei tee uut versiooni */
T.kRasi = K => { const q = Object.assign({}, K.toJSON ? K.toJSON() : K); delete q.aeg; delete q.viimati; return rasi(kindel(q)); };
T.yhis = P => ({ aidakast: P.aidakast || [], ootel: P.ootel || [], marked: P.marked || {}, tooraine: P.tooraine || {}, koodeks: P.koodeks || {}, malestussein: P.malestussein || [], voitlus: VOITLUS.includes(obj(P.seaded).voitlus) ? P.seaded.voitlus : 'tava' });
T.yRasi = P => rasi(kindel(T.yhis(P)));

/* ---------- Versioonid ---------- */
const mark = n => { let t = ''; while (t.length < n) t += Math.random().toString(36).slice(2); return t.slice(0, n); }, tunnused = v => (Array.isArray(v) ? v.filter(q => typeof q === 'string') : []);
const harvenda = aj => { const n = aj.length - T.UUED, v = []; if (n <= 0) return aj; for (let i = aj.length - 1, samu = 0; i >= 0; i--) { samu = i < aj.length - 1 && aj[i].slice(0, 6) === aj[i + 1].slice(0, 6) ? samu + 1 : 1; if (i >= n || samu <= T.SABA) v.push(aj[i]); } return v.reverse().slice(-T.AJALUGU); };
const VER = v => { v = obj(v); return { h: String(v.h || ''), aj: tunnused(v.aj).slice(-T.AJALUGU) }; };
/* Kahe lahknenud ajaloo ühend: enne ühine osa, siis kumbagi oma; uue viimane tunnus jääb lõppu */
const pikenda = (vana, uus) => { const a = new Set(vana.aj), b = new Set(uus.aj), p = viimane(uus.aj), aj = uus.aj.filter(q => a.has(q)).concat(vana.aj.filter(q => !b.has(q)), uus.aj.filter(q => !a.has(q))).filter(q => q !== p); if (p) aj.push(p); return { h: uus.h, aj: harvenda(aj) }; };
const uusVer = (P, v, h, aeg) => ({ h, aj: harvenda(v.aj.concat(P.konto.s + (++P.konto.nr).toString(36) + (aeg === undefined ? '' : '.' + Math.round(num(aeg)).toString(36)))) });
/* Kas tunnus p on versiooni b ajaloos? Harvendatud ajaloost võib ta ise puududa, aga siis on seal sama mängukorra hilisem tunnus: ühe mängukorra versioonid on üksteise järglased. */
const sees = (p, b) => { if (!p) return false; if (b.aj.includes(p)) return true; const nr = q => parseInt(q.slice(6), 36), m = p.slice(0, 6), n = nr(p); return b.aj.some(q => q.slice(0, 6) === m && nr(q) > n); };
/* Mänguaeg viimases versioonis, mis on mõlemas ajaloos; undefined, kui ühist ei ole */
const uhineAeg = (a, b) => { const s = new Set(b.aj); for (let i = a.aj.length - 1; i >= 0; i--) if (s.has(a.aj[i])) { const p = a.aj[i].indexOf('.'); return p < 0 ? undefined : parseInt(a.aj[i].slice(p + 1), 36); } return undefined; };

T.paranda = q => {
  q = obj(q); const ver = {}, kadunud = {}; for (const id in obj(q.ver)) ver[id] = VER(q.ver[id]); for (const id in obj(q.kadunud)) kadunud[id] = VER(q.kadunud[id]);
  return { id: typeof q.id === 'string' ? q.id : '', s: mark(6), nr: 0, ver, kadunud, alus: (Array.isArray(q.alus) ? q.alus : []).filter(onObj).slice(0, 4).map(A => ({ p: obj(A.p), a: obj(A.a), m: obj(A.m), t: obj(A.t), vo: typeof A.vo === 'string' ? A.vo : 'tava', s: A.s ? 1 : 0 })) };      // s: iga lugemine on uus mängukord
};
/* Lugemisel tehtud parandus (uus mänguversioon, puuduv väli) ei ole mängija muudatus: kui toores sisu oli puhas, jääb ka parandatu puhtaks. */
T.rasid = q => { const v = {}; try { if (!onObj(q) || !onObj(q.konto)) return v; for (const K of Array.isArray(q.kangelased) ? q.kangelased : []) if (onObj(K) && K.id) v[K.id] = T.kRasi(K); v['*'] = T.yRasi(q); } catch (e) { /* vigane seis loetakse muudetuks */ } return v; };
T.parast = (P, enne) => { const V = P.konto.ver; for (const K of P.kangelased) if (V[K.id] && enne[K.id] && V[K.id].h === enne[K.id]) V[K.id].h = T.kRasi(K); if (V['*'] && enne['*'] && V['*'].h === enne['*']) V['*'].h = T.yRasi(P); };
/* Muudetud osad saavad uue versiooni. ainult = käsil olev kangelane: mängu ajal teised ei muutu. */
T.tembelda = (P, ainult) => {
  const V = P.konto.ver, yks = (id, h, aeg) => { const v = V[id] || (V[id] = VER()); if (v.h !== h || !v.aj.length) V[id] = uusVer(P, v, h, aeg); };
  for (const K of P.kangelased) if (!ainult || K === ainult || !V[K.id]) yks(K.id, T.kRasi(K), K.aeg); yks('*', T.yRasi(P));
};
/* Mängija kustutas kangelase või langes ühe eluga kangelane */
T.kadus = (P, id) => { const v = P.konto.ver[id], D = P.konto.kadunud; delete P.konto.ver[id]; if (!v || !v.aj.length) return; D[id] = { h: '', aj: v.aj.slice(-40) }; const k = Object.keys(D); for (let i = 0; i < k.length - 20; i++) delete D[k[i]]; };

/* ---------- Dokument ---------- */
T.pakk = (P, seade) => {
  const V = P.konto.ver, ver = {}; for (const id of P.kangelased.map(K => K.id).concat('*')) if (V[id]) ver[id] = { h: V[id].h, aj: V[id].aj };
  const j = JSON.stringify(Object.assign({ kangelased: P.kangelased }, T.yhis(P), { ver, kadunud: P.konto.kadunud })); return { v: T.V, m: mark(10), n: j.length, seade: String(seade || ''), aeg: Date.now(), j };
};
/* Tagastab { C } või { viga: 'uuem' | 'katki' }. C = { P, ver, kadunud, seade, aeg, m }; loeProfiil parandab sisu samamoodi nagu seadmest lugedes. */
T.loe = (dok, loeProfiil) => {
  if (!onObj(dok)) return { viga: 'katki' }; if (num(dok.v) > T.V) return { viga: 'uuem' }; if (typeof dok.j !== 'string' || dok.n !== dok.j.length) return { viga: 'katki' };
  let q = null; try { q = JSON.parse(dok.j); } catch (e) { return { viga: 'katki' }; } if (!onObj(q)) return { viga: 'katki' }; const oli = Array.isArray(q.kangelased) ? q.kangelased.length : 0;
  const P = loeProfiil({ v: 1, kangelased: q.kangelased || [], aidakast: q.aidakast || [], ootel: q.ootel || [], marked: q.marked || {}, tooraine: q.tooraine || {}, koodeks: q.koodeks || {}, malestussein: q.malestussein || [], seaded: { voitlus: q.voitlus }, pood: {} });
  if (P.kangelased.length < oli) return { viga: 'uuem' };                // kangelane, keda see mänguversioon ei tunne: ära kirjuta temast üle
  const k = T.paranda({ ver: q.ver, kadunud: q.kadunud }), ver = {}; for (const K of P.kangelased) { ver[K.id] = k.ver[K.id] || VER(); ver[K.id].h = T.kRasi(K); } ver['*'] = k.ver['*'] || VER(); ver['*'].h = T.yRasi(P);
  return { C: { P, ver, kadunud: k.kadunud, seade: typeof dok.seade === 'string' ? dok.seade.slice(0, 20) : '', aeg: num(dok.aeg), m: String(dok.m || '') } };
};
/* Suur seis (üle 230 kB) läheb kontole kokku pakitult: j asemel on z */
T.maht = dok => (typeof TextEncoder !== 'undefined' ? new TextEncoder().encode(JSON.stringify(dok)).length : JSON.stringify(dok).length * 2);
T.kokku = async dok => {
  if (T.maht(dok) <= T.MAHT) return dok; if (typeof CompressionStream === 'undefined') return null;
  const u = new Uint8Array(await new Response(new Blob([dok.j]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer()); let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode.apply(null, u.subarray(i, i + 32768));
  const z = Object.assign({}, dok, { z: btoa(s) }); delete z.j; return T.maht(z) <= T.MAHT ? z : null;
};
T.lahti = async dok => {
  if (!onObj(dok) || typeof dok.z !== 'string') return dok; if (typeof DecompressionStream === 'undefined') return { v: T.V + 1 };        // vana brauser: loe nagu uuemat seisu
  try { const b = atob(dok.z), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return Object.assign({}, dok, { j: await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).text() }); } catch (e) { return dok; }
};

/* ---------- Liitmine ---------- */
T.alus = (C, saadetud) => {
  const A = { p: {}, a: {}, m: Object.assign({}, C.P.marked), t: Object.assign({}, C.P.tooraine), vo: T.yhis(C.P).voitlus, s: saadetud ? 1 : 0 }; for (const id in C.ver) if (C.ver[id].aj.length) A.p[id] = viimane(C.ver[id].aj);
  for (const e of (C.P.aidakast || []).map(q => q.e).concat(C.P.ootel || [])) A.a[e.id] = eRasi(e); return A;
};
/* s = 1: saadetud, aga kinnitust ei ole. Sellist hoiame ühte; kas see kohale jõudis, näitab konto ajalugu. */
const lisaAlus = T.lisaAlus = (B, A) => { const p = kindel(A.p); if (A.s && B.some(q => !q.s && kindel(q.p) === p)) return B; return [A].concat(B.filter(q => !(A.s && q.s) && kindel(q.p) !== p)).slice(0, 4); };
/* Teadmised ainult kasvavad: arvudest suurem, lippudest kumbki */
const teadmised = T.teadmised = (a, b) => {
  if (a === undefined || a === null) return b; if (b === undefined || b === null) return a; if (typeof a === 'number' && typeof b === 'number') return Math.max(a, b);
  if (Array.isArray(a) && Array.isArray(b)) { const n = new Set(a.map(kindel)); return a.concat(b.filter(q => !n.has(kindel(q)))); } if (onObj(a) && onObj(b)) { const v = Object.assign({}, a); for (const k in b) v[k] = teadmised(a[k], b[k]); return v; } return a || b;
};
/* Ühine osa kolmepoolselt: a siin, b kontol, A ühine alus. A = null: ühist alust ei ole. esmakordne: kaks eri seisu saavad esimest korda kokku,
   arvud liidetakse; muidu on alus ainult teadmata, siis jääb suurem arv ja midagi ei võeta ära. */
T.kolm = (a, b, A, esmakordne) => {
  const kast = y => new Map(y.aidakast.concat(y.ootel.map(e => ({ e, x: -1, y: -1 }))).map(q => [q.e.id, q])), va = kast(a), vb = kast(b), B = A ? A.a : {}, list = [];
  const arvud = (x, y, z) => { const v = {}; for (const k of new Set(Object.keys(x).concat(Object.keys(y)))) v[k] = z || esmakordne ? Math.max(0, num(x[k]) + num(y[k]) - num(z && z[k])) : Math.max(num(x[k]), num(y[k])); return v; };
  for (const [id, q] of vb) { const p = va.get(id), hb = eRasi(q.e); if (p) { const ha = eRasi(p.e); list.push(ha === hb || B[id] === ha ? q : { e: p.e, x: q.x, y: q.y }); } else if (B[id] !== hb) list.push(q); }
  for (const [id, p] of va) if (!vb.has(id) && B[id] !== eRasi(p.e)) list.push(p);
  return { aidakast: list, ootel: [], marked: arvud(a.marked, b.marked, A && A.m), tooraine: arvud(a.tooraine, b.tooraine, A && A.t), koodeks: teadmised(a.koodeks, b.koodeks) || {}, malestussein: teadmised(a.malestussein, b.malestussein).slice(0, 40), voitlus: a.voitlus !== (A ? A.vo : 'tava') ? a.voitlus : b.voitlus };
};
const esemed = K => Object.values(obj(K.varustus)).concat((K.kott || []).map(q => q && q.e)).filter(Boolean);
/* Kas kangelase K lisandus alates ühisest alusest on tühine: alla pooleteise minuti mängu, ei taset, ei haruldast leidu, ei bossi */
T.tyhine = (K, teine, aeg0, tuntud) => typeof aeg0 === 'number' && num(K.aeg) - aeg0 <= 90 && num(teine.aeg) >= num(K.aeg) && num(teine.tase) >= num(K.tase) && !esemed(K).some(e => num(e.h) >= 3 && !tuntud.has(e.id)) && !Object.keys(obj(obj(K.edu).bossid)).some(b => !obj(obj(teine.edu).bossid)[b]);
/* P on tembeldatud siinne profiil, C konto seis (T.loe), valik { kangelase id: 'siin' | 'seal' }, ees = käsil oleva kangelase id: tema on nimekirjas
   esimene ja kahekordne ese jääb alati temale, sest tema esemeid mängu ajal ei muudeta.
   Tagastab { list, yhis, ver, kadunud, lahku: [{ id, siin, seal }], voetud: [id], kustus: [id], otsused: [{ id, kumb, kaotaja }], muutus }. Profiili kohapeal ei muuda (peale mänguaja). */
T.liida = (P, C, valik, ees) => {
  const B = P.konto.alus, V = P.konto.ver, D = P.konto.kadunud, r = { list: [], yhis: null, ver: {}, kadunud: {}, lahku: [], voetud: [], kustus: [], otsused: [], muutus: false }, siin = new Map(P.kangelased.map(K => [K.id, K])), seal = new Map(C.P.kangelased.map(K => [K.id, K]));
  const sama = (a, b) => a.h === b.h || (a.aj.length > 0 && viimane(a.aj) === viimane(b.aj)), suhe = (a, b) => (sama(a, b) ? 'sama' : sees(viimane(b.aj), a) ? 'siin' : sees(viimane(a.aj), b) ? 'seal' : 'lahku');
  /* Sama tunnus, aga siin on esemeid puudu: siinset seisu luges vahepeal vana leht ja viskas tundmatud asjad ära. Terve seis on kontol */
  const vaesem = (x, y) => { const s = new Set(x.map(e => e.id)); return y.some(e => !s.has(e.id)); }, kastis0 = y => y.aidakast.map(q => q.e).concat(y.ootel);
  const nimekiri = X => { const s = new Set(); for (const K of X.kangelased) for (const e of esemed(K)) s.add(e.id); for (const Y of [C.P, P]) for (const q of Y.aidakast || []) s.add(q.e.id); return s; }, onSiin = nimekiri(P), onSeal = nimekiri(C.P);
  for (const id of new Set([...siin.keys(), ...seal.keys()])) {
    const a = siin.get(id), b = seal.get(id), va = V[id] || VER(), vb = C.ver[id] || VER();
    if (a && b) {
      let s = suhe(va, vb), otsus = false; if (s === 'sama' && va.h !== vb.h && vaesem(esemed(a), esemed(b))) s = 'seal'; if (s === 'lahku') { const k0 = uhineAeg(va, vb), v = (valik && valik[id]) || (T.tyhine(a, b, k0, onSeal) ? 'seal' : T.tyhine(b, a, k0, onSiin) ? 'siin' : null); if (v) { s = v; otsus = true; r.otsused.push({ id, kumb: v, kaotaja: v === 'siin' ? b : a }); } }
      if (s === 'sama') { if (num(b.aeg) > num(a.aeg)) a.aeg = b.aeg; r.list.push(a); r.ver[id] = Object.assign(pikenda(va, vb), { h: va.h }); }
      else if (s === 'siin') { r.list.push(a); r.ver[id] = otsus ? uusVer(P, pikenda(vb, va), va.h, a.aeg) : va; }
      else if (s === 'seal') { r.list.push(b); r.ver[id] = otsus ? pikenda(va, vb) : vb; r.voetud.push(id); }
      else { r.list.push(a); r.ver[id] = va; r.lahku.push({ id, siin: a, seal: b }); }
    } else if (a) {                                                      // kontol ei ole: seal kustutatud, uus või kaotsi läinud
      const t = C.kadunud[id]; if (t && sees(viimane(va.aj), t)) { r.kustus.push(id); r.kadunud[id] = t; } else { r.list.push(a); r.ver[id] = t ? pikenda(t, va) : va; }
    } else {                                                             // siin ei ole: siin kustutatud või teises seadmes tehtud
      const t = D[id]; if (t && sees(viimane(vb.aj), t)) r.kadunud[id] = t; else { r.list.push(b); r.ver[id] = t ? pikenda(t, vb) : vb; r.voetud.push(id); }
    }
  }
  for (const id in Object.assign({}, C.kadunud, D)) if (!r.ver[id] && !r.kadunud[id]) r.kadunud[id] = D[id] || C.kadunud[id];
  const ya = T.yhis(P), yb = T.yhis(C.P), va = V['*'] || VER(), vb = C.ver['*'] || VER(), s0 = suhe(va, vb), s = s0 === 'sama' && va.h !== vb.h && (vaesem(kastis0(ya), kastis0(yb)) || Object.keys(yb.marked).some(m => !(ya.marked[m] > 0))) ? 'seal' : s0;
  if (s === 'seal') { r.yhis = yb; r.ver['*'] = vb; } else if (s === 'lahku') { r.yhis = T.kolm(ya, yb, B.find(A => sees(A.p['*'], vb)) || null, !B.some(A => !A.s)); const h = rasi(kindel(r.yhis)); r.ver['*'] = h === vb.h ? pikenda(va, vb) : uusVer(P, pikenda(vb, va), h); } else { r.yhis = ya; r.ver['*'] = s === 'sama' ? Object.assign(pikenda(va, vb), { h: va.h }) : va; }
  /* Kõrvale jäänud seisus oli ese aidakastist kangelase kätte võetud: valitud seisus on see ikka aidakastis */
  const kastis = new Set(r.yhis.aidakast.map(q => q.e.id).concat(r.yhis.ootel.map(e => e.id))), tagasi = []; for (const q of r.otsused) { const kast = new Map((q.kumb === 'siin' ? ya : yb).aidakast.map(z => [z.e.id, z])); for (const e of esemed(q.kaotaja)) if (kast.has(e.id) && !kastis.has(e.id)) { kastis.add(e.id); tagasi.push(kast.get(e.id)); } } if (tagasi.length) r.yhis = Object.assign({}, r.yhis, { aidakast: r.yhis.aidakast.concat(tagasi) });
  r.muutus = !!(r.voetud.length || r.kustus.length || tagasi.length || r.ver['*'].h !== va.h); const t = K => (ees && K.id === ees ? Infinity : num(K.viimati)); r.list = r.list.map((K, i) => [K, i]).sort((x, y) => (t(y[0]) === t(x[0]) ? x[1] - y[1] : t(y[0]) > t(x[0]) ? 1 : -1)).map(q => q[0]); return r;
};
/* Kas kontole on vaja midagi saata */
T.erineb = (P, C) => {
  const V = P.konto.ver; if (!C) return P.kangelased.length > 0; const sama = id => !!(V[id] && C.ver[id]) && viimane(V[id].aj) === viimane(C.ver[id].aj);
  if (!sama('*') || P.kangelased.some(K => !sama(K.id))) return true; const on = new Set(P.kangelased.map(K => K.id)); return Object.keys(C.ver).some(id => id !== '*' && !on.has(id));
};
/* Seaded on seadme omad ja jäävad ka siis, kui kangelased tulevad kontolt. Vana mängija märk (DEMO, vt mang.js loeProfiil) peab aga kontolt tulnud kangelasega seadmesse jõudma. */
T.seadmeSeaded = (n, seaded) => { n.seaded = seaded; if (n.kangelased.some(K => K.edu && K.edu.vana)) seaded.vana = 1; return n; };
/* Liitmise tulemus uueks profiiliks: sisu käib läbi sama kontrolli nagu seadmest lugedes (korduvad esemed kaovad, aidakasti mittemahtuvad jäävad ootele) */
T.profiiliks = (P, r, C, loeProfiil) => {
  const y = r.yhis, n = loeProfiil(koopia({ v: 1, kangelased: r.list, aidakast: y.aidakast, ootel: y.ootel, marked: y.marked, tooraine: y.tooraine, koodeks: y.koodeks, malestussein: y.malestussein, seaded: {}, pood: {} }));
  T.seadmeSeaded(n, P.seaded); n.seaded.voitlus = y.voitlus; n.pood = P.pood; n.konto = { id: P.konto.id, s: P.konto.s, nr: P.konto.nr, ver: koopia(r.ver), kadunud: koopia(r.kadunud), alus: lisaAlus(P.konto.alus, T.alus(C)) }; return n;
};

/* ---------- Mängu külge ----------
   mang: vt mang.js. o: { loeProfiil, disk, salvesta() kirjutab profiili kohe seadmesse; testidele ka claude, seade ja leht (document) }
   konto.olek    'otsin' | 'tyhi' (kontol ei ole veel midagi) | 'korras' | 'seade' (ainult seadmes) | 'viga' (ühendust ei ole, proovib ise uuesti) | 'tais' | 'uuem' (leht on vana) | 'lahku' (mängija peab valima)
   konto.varsti(ms) midagi olulist juhtus, saada peagi · konto.kohe() leht peidetakse · konto.enne() enne seadmesse salvestamist · konto.kadus(id) kangelane kustutati või langes
   konto.vali(id, 'siin' | 'seal') mängija otsus · konto.enneMangu(id, edasi) → true, kui enne mängima asumist tuleb oodata või valida · konto.havita()
   Liides pakub: kontoMuutus(uued), kontoKysib(andmed, fn), kontoOotab(fn, katki) → sulgeja, kontoUuem(andmed), kontoUudis() avalehel tuli uuem seis. */
const LOPLIKUD = ['invalid_argument', 'transform_error', 'not_granted', 'capability_disabled', 'capability_removed', 'revoked'];      // siin ei tohi või ei saa kirjutada: jääb seade
T.loo = (mang, o) => {
  const k = { olek: 'otsin', viimati: 0, lahku: [], saadetud: 0 }, d = o.leht || (typeof document !== 'undefined' ? document : null), algus = Date.now(), omad = new Map(), L = () => mang.L || {}, nyyd = () => Date.now();
  let ref = null;                // dokument kontol
  let C = null, teada = false;   // viimane teadaolev konto seis; teada = konto on lõplikult vastanud
  let tulija, vooraid = 0;       // seis, mis saabus kirjutamise ajal; mitu teise seadme seisu on saabunud
  let ootel = false;             // konto seis on käes, aga mäng ei ole kohas, kus seda võtta (laeb, surm, paneel lahti)
  let kirjutab = false, uuesti = false, keelatud = false, lopp = false, vigu = 0, plaan = Infinity, varaseim = 0, katse = nyyd();
  let lahti = null, kahtlane = true, kinnitatud = 0;                     // kahtlane = konto seis võib olla vana (leht oli peidus, kuulaja katkes, ammu ei ole midagi kuulda): enne kirjutamist küsi üle
  let esimene = true;                                                    // esimene kord vaatame üle kõik kangelased: eelmine mängukord võis katkeda enne, kui muudatus versiooni sai
  let peidus = 0, kid = '', kontrollib = null, ootajad = [], loetud = '', teineKonto = false; const valikud = {};
  const hoiata = (...a) => { if (G.console && G.console.warn) G.console.warn('Taevaraud, konto:', ...a); };
  const ajaga = (p, ms) => new Promise((ok, ei) => { const t = setTimeout(() => ei({ code: 'unavailable', message: 'vastust ei tulnud' }), ms); Promise.resolve(p).then(v => { clearTimeout(t); ok(v); }, e => { clearTimeout(t); ei(e); }); });
  const liides = (f, ...a) => { if (lopp || typeof L()[f] !== 'function') return undefined; try { return L()[f](...a); } catch (e) { hoiata(f, e); return undefined; } };
  const vabasta = () => { const v = ootajad; ootajad = []; for (const f of v) f(); }, sea = olek => { if (k.olek === olek) return; k.olek = olek; if (olek !== 'otsin') vabasta(); liides('kontoMuutus', false); };
  const seade = o.seade !== undefined ? o.seade : (() => { try { return !matchMedia('(pointer: coarse)').matches ? 'arvuti' : Math.min(screen.width, screen.height) < 600 ? 'telefon' : 'tahvel'; } catch (e) { return ''; } })();

  const tembelda = koik => { T.tembelda(mang.profiil, koik || esimene ? null : mang.K); esimene = false; };

  /* Konto seis on käes: võta uuem, saada siinne või küsi. Käsil olevat kangelast ei vahetata kunagi mängija teadmata. */
  function kooskolla() {
    if (lopp || !ref || !teada) return; if (kirjutab) { ootel = true; return; } let P = mang.profiil, K = mang.K;
    if (!C || C.meie) { ootel = false; if (k.lahku.length) { k.lahku = []; sea('korras'); } tembelda(); if (T.erineb(P, C)) k.varsti(1200); return; } if (K && (mang.olek !== 'mang' || L().hetk)) { ootel = true; return; }      // laadimine, surm, lõpp või peatükikaart: hiljem
    tembelda(true); const r = T.liida(P, C, valikud, K && K.id), kadunud = !!K && r.kustus.includes(K.id), oma = !!K && (kadunud || r.voetud.includes(K.id)), kysi = r.lahku.find(q => !K || q.id === K.id); k.lahku = r.lahku;
    if (kysi) { ootel = false; sea('lahku'); k.kysi(kysi.id); return; }
    if (r.lahku.length) { ootel = false; sea('lahku'); if (oma) { mang.avalehele(); kooskolla(); } return; }              // lahknes kangelane, kellega praegu ei mängita: küsime avalehel
    if (K && !oma && r.muutus && L().avatud) { ootel = true; return; } ootel = false; const kes = oma ? { id: K.id, nimi: K.nimi, kadunud } : null; if (oma) { mang.avalehele(); K = null; }
    const n = T.profiiliks(P, r, C, o.loeProfiil); if (K) { P.kangelased = [K].concat(n.kangelased.filter(q => q.id !== K.id)); for (const f of ['aidakast', 'ootel', 'marked', 'tooraine', 'koodeks', 'malestussein', 'konto']) P[f] = n[f]; } else P = mang.profiil = n;
    for (const id in valikud) delete valikud[id]; T.tembelda(P, null); o.salvesta(); const saata = T.erineb(P, C); sea('korras'); vabasta(); liides('kontoMuutus', r.muutus); if (saata) k.varsti(600);
    if (kes) liides('kontoUuem', kes); else if (!K && r.voetud.length) liides('kontoUudis');
    if (r.muutus && n.ootel.length) liides('teade', 'The stash is full: ' + (n.ootel.length === 1 ? 'one item is waiting' : n.ootel.length + ' items are waiting') + ' until you make room.', { kestus: 6000 });
  }
  k.kysi = id => { const q = k.lahku.find(z => z.id === id) || k.lahku[0]; if (!q || !C) return; liides('kontoKysib', { id: q.id, siin: q.siin, seal: q.seal, seade: C.seade, aeg: C.aeg, mangus: !!mang.K }, kumb => k.vali(q.id, kumb)); };
  k.vali = (id, kumb) => { valikud[id] = kumb; kooskolla(); };

  async function uusDok(dok) {
    if (lopp) return; if (kirjutab) { tulija = dok; return; } kahtlane = !lahti; kinnitatud = nyyd(); const m = dok && dok.m; 
    if (m && (omad.has(m) || m === loetud)) { const oma = omad.get(m); if (oma) { oma.A.s = 0; if (!ootel) C = oma.pilt; } teada = true; if (['otsin', 'viga', 'seade'].includes(k.olek)) sea('korras'); return; }      // minu enda kirjutis jõudis kohale
    if (!dok) { C = null; loetud = ''; teada = true; vabasta(); if (!mang.profiil.kangelased.length) sea('tyhi'); kooskolla(); return; }
    const nr = ++vooraid, x = await T.lahti(dok); if (lopp || nr !== vooraid) return; const q = T.loe(x, o.loeProfiil); if (q.viga === 'uuem') { teada = false; keelatud = true; k.lahku = []; sea('uuem'); return; }
    if (q.viga) {                                                        // katkist seisu ei saa lugeda: hoiame selle kõrval alles ja kirjutame terve asemele
      hoiata('kontol olev seis on katki'); try { await ajaga(ref.korval('-katki').set({ aeg: nyyd(), dok: JSON.stringify(dok).slice(0, 200000) }), 15000); } catch (e) { hoiata(e && e.code); } if (lopp) return; C = null; loetud = m || ''; teada = true; vabasta(); if (!mang.profiil.kangelased.length) sea('tyhi'); kooskolla(); return;
    }
    if (kirjutab) { tulija = dok; return; } C = q.C; loetud = m; teada = true; kooskolla();
  }
  const kontrolli = () => kontrollib || (kontrollib = ajaga(ref.get(), 15000).then(s => { if (s.metadata && s.metadata.fromCache) throw { code: 'unavailable', message: 'vastus tuli vahemälust' }; return uusDok(s.exists ? s.data() : null); }).finally(() => { kontrollib = null; }));

  /* ---------- Saatmine: üks korraga ja ainult siis, kui midagi on muutunud. kohe = leht peidetakse, vastust ei jõua ära oodata ---------- */
  async function saada(kohe) {
    if (!ref || !teada || keelatud || k.lahku.length || (lopp && !kohe)) return; if (kirjutab) { uuesti = true; return; } if (ootel) return;
    if (kahtlane || nyyd() - kinnitatud > T.VARSKE) { if (kohe && kahtlane) return; if (!kohe) { plaan = Infinity; katse = nyyd(); try { await kontrolli(); } catch (e) { tagasi(torge(e)); return; } if (kirjutab || ootel || keelatud || lopp || k.lahku.length) return; } }
    const P = mang.profiil; tembelda(); katse = nyyd(); plaan = Infinity; if (!T.erineb(P, C)) { if (['otsin', 'viga'].includes(k.olek)) sea('korras'); return; }
    kirjutab = true; varaseim = nyyd() + T.VAHE; let hiljem = 0;
    try {
      const dok = T.pakk(P, seade), pilt = { meie: 1, ver: koopia(P.konto.ver), kadunud: koopia(P.konto.kadunud), P: { aidakast: P.aidakast, ootel: P.ootel, marked: P.marked, tooraine: P.tooraine, seaded: P.seaded } }, A = T.alus(pilt, true); omad.set(dok.m, { pilt, A }); if (omad.size > 8) omad.delete(omad.keys().next().value); P.konto.alus = lisaAlus(P.konto.alus, A); if (!lopp) o.salvesta();
      const x = dok.j.length < 60000 ? dok : await T.kokku(dok); if (!x) throw { code: 'suur', message: 'seis on kontole liiga suur' }; await ajaga(ref.set(x), 25000);
      C = pilt; k.viimati = kinnitatud = nyyd(); k.saadetud++; vigu = 0; A.s = 0; if (!lopp) { o.salvesta(); sea('korras'); liides('kontoMuutus', false); }
    } catch (e) { hiljem = torge(e); } finally { kirjutab = false; }
    if (hiljem) { tagasi(hiljem); } if (tulija !== undefined) { const t = tulija; tulija = undefined; await uusDok(t); } if (ootel) kooskolla();
    if (uuesti) { uuesti = false; if (!lopp) k.varsti(1500); else if (!hiljem) await saada(true); }                  // leht suleti kirjutamise ajal: saada veel viimane seis
  }
  const tagasi = ms => { if (!ms) return; varaseim = nyyd() + ms; plaan = varaseim; };
  /* tagastab, mitme millisekundi pärast uuesti proovida (0 = selle külastuse ajal enam mitte) */
  function torge(e) {
    const c = (e && e.code) || 'unavailable'; hoiata(c, (e && e.message) || ''); vigu++; if (LOPLIKUD.includes(c)) { keelatud = true; sea('seade'); return 0; } if (c === 'quota_exceeded' || c === 'suur') { sea('tais'); return 600000; }
    if (c === 'resource_exhausted') return Math.min(600000, 60000 * vigu); kahtlane = true; if (vigu > 1) sea('viga'); return vigu === 1 ? 1500 + Math.random() * 2500 : Math.min(300000, 15000 * vigu);
  }

  /* ---------- Ühendus ---------- */
  function kuula() {
    if (lopp || lahti || keelatud) return; lahti = ref.onSnapshot(s => { if (s.metadata && (s.metadata.fromCache || s.metadata.hasPendingWrites)) return; uusDok(s.exists ? s.data() : null).catch(e => hoiata(e)); }, e => {
      lahti = null; kahtlane = true; const c = (e && e.code) || ''; hoiata('kuulamine katkes', c); if (LOPLIKUD.includes(c)) { keelatud = true; sea('seade'); return; } if (!teada) sea('viga'); setTimeout(kuula, c === 'resource_exhausted' ? 120000 : 30000);
    });
  }
  /* Kui sama seadet kasutab teine konto, on kummalgi seadmes oma seis. Tagastab false, kui mäng juba käib: siis vahetame avalehel. */
  function kontoks() {
    const P = mang.profiil; if (P.konto.id && P.konto.id !== kid) { if (mang.K) return false; o.disk.save(koopia(P), P.konto.id); const n = o.loeProfiil(o.disk.load(kid)); T.seadmeSeaded(n, P.seaded); mang.profiil = n; esimene = true; liides('kontoMuutus', true); }
    mang.profiil.konto.id = kid; o.salvesta(); return true;
  }
  (async () => {
    const c = o.claude !== undefined ? o.claude : G.claude; if (!c || typeof c.use !== 'function') { sea('seade'); return; } setTimeout(() => { if (k.olek === 'otsin') sea(ref ? 'viga' : 'seade'); }, T.OOTA);
    let db = null, id = null; try { const v = await Promise.all([c.use('db'), c.use('user')]); db = v[0]; id = v[0] && v[1] ? await v[1].id() : null; } catch (e) { hoiata(e); } if (lopp) return; if (!db || !id) { sea('seade'); return; }
    kid = rasi('taevaraud:' + id).slice(0, 10); try { const dok = lisa => db.doc('data/users/' + id + '/' + T.DOK + lisa), q = dok(''); ref = { get: () => q.get(), set: v => q.set(v), onSnapshot: (a, b) => q.onSnapshot(a, b), korval: dok }; } catch (e) { hoiata(e); sea('seade'); return; }
    try { if (kontoks()) kuula(); else { teineKonto = true; sea('seade'); } } catch (e) { hoiata(e); keelatud = true; sea('seade'); }
  })();

  const kell = setInterval(() => {
    if (lopp || !ref) return; const t = nyyd(), peidetud = !!(d && d.hidden); if (teineKonto) { if (mang.K || !kontoks()) return; teineKonto = false; sea('otsin'); kuula(); } if (kirjutab) return; if (ootel && !(mang.K && (mang.olek !== 'mang' || L().avatud))) kooskolla();
    if (t >= plaan && t >= varaseim) saada(); else if (mang.K && mang.olek === 'mang' && !peidetud && t - katse > T.PAUS && t >= varaseim) saada();
  }, 500);
  const nahtavus = () => { if (d.hidden) { peidus = nyyd(); return; } if (ref && !keelatud && !teineKonto && peidus && nyyd() - peidus > 4000) { kahtlane = true; kontrolli().catch(e => hoiata((e && e.code) || e)); } peidus = 0; }, vork = () => { if (ref && !keelatud && vigu) { kahtlane = true; varaseim = 0; plaan = nyyd() + 500; } };
  if (d) { d.addEventListener('visibilitychange', nahtavus); if (G.addEventListener) G.addEventListener('online', vork); }

  k.varsti = ms => { if (!lopp) plaan = Math.min(plaan, nyyd() + (ms === undefined ? 1500 : ms)); }; k.kohe = () => { saada(true).catch(e => hoiata(e)); }; k.enne = () => { if (ref && !keelatud && !teineKonto) tembelda(); }; k.kadus = id => T.kadus(mang.profiil, id);
  k.ootan = () => !teada && k.olek === 'otsin' && !!mang.profiil.konto.id && nyyd() - algus < T.OOTA;
  k.enneMangu = (id, edasi) => { if (k.lahku.length) { k.kysi(id); return true; } if (!k.ootan() || !L().kontoOotab) return false; let tehtud = false, kinni = null; const lase = () => { if (tehtud) return; tehtud = true; if (kinni) kinni(); if (!lopp && !k.lahku.length) edasi(); }; kinni = liides('kontoOotab', lase, () => { tehtud = true; }); ootajad.push(lase); return true; };
  k.havita = () => { if (lopp) return; lopp = true; clearInterval(kell); if (lahti) try { lahti(); } catch (e) { /* ei sega */ } lahti = null; if (d) { d.removeEventListener('visibilitychange', nahtavus); if (G.removeEventListener) G.removeEventListener('online', vork); } ootajad = []; };
  return k;
};
if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(typeof window !== 'undefined' ? window : globalThis);
