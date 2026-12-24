'use strict';
/* Taevaraud: kahekesi koos mängimise juhtkood (kutse, liitumine, alade vahetus, külalise lugu). Ühise maailma reeglid on failis koos.js, aknad failis liides-koos.js.

   k = R.koos.loo(mang, { claude, kell, leht, seade })        testid annavad oma claude, kella, lehe ja brauseri märgi
   k.olek    'ei' | 'avab' (otsib ühendust) | 'ootab' (võõrustaja ootab sõpra) | 'otsib' (külaline otsib võõrustajat) | 'laeb' | 'koos' | 'katkes' (sõber on vait)
   k.roll    '' | 'v' võõrustaja | 'k' külaline · k.kaib: ühendus sõbraga on olemas, maailm ei seisa ka siis, kui aken on lahti · k.kylas: mängija on teise maailmas
   k.kood    kutse kood · k.sober { nimi, klass, tase } · k.miks viimase lõpu põhjus: 'pole' (ühendust siin ei ole), 'karm', 'eiLeia', 'tais', 'sama' (sama kangelane kahes seadmes), 'aken' (mõlemad aknad samas brauseris), 'versioon', 'lahkus', 'kadus', 'luba', 'viga', 'ise'
             Kui sõber kaob sõnagi ütlemata (leht laeti uuesti, aku sai tühjaks), jääb võõrustaja kutse lahti: olek on jälle 'ootab', miks 'kadus', ja sama koodiga saab tagasi tulla
   k.kutsu() · k.liitu(kood, kangelase nr) · k.lopeta() · k.touse() pärast surma sõbra kõrvale · k.saabTousta() → { saab, oota (s), molemad }
   k.lahkub(ala) ja k.saabus() kutsub mang.mine · k.katki() enne avalehele minekut või sulgemist: külalise lugu on kohe tagasi · k.samm(dt) iga kaader
   Liides kuulab L.koosMuutus(uus olek, vana olek) ja L.koosTeade(mis, andmed). */
(function (G) {
const R = G.RPG = G.RPG || {}, Z = R.koos = R.koos || {};
const onObj = v => !!v && typeof v === 'object' && !Array.isArray(v), num = (v, d) => (typeof v === 'number' && isFinite(v) ? v : d || 0), KELL = () => (typeof performance !== 'undefined' && performance.now ? performance.now() : Date.now());
Z.OTSIB = 20000; Z.TOUS = 4; Z.LUGU = 1500; Z.LAKS = 15000;              // kui kaua võõrustajat otsitakse (ms); mitu sekundit enne tõusmist; kui tihti vaadatakse, kas võõrustaja lugu läks edasi (ms); toast lahkunut oodatakse nii kaua (ms)
Z.TAGASI = 8000;                                                         // nii kaua vaikinud sõbra koha saab uus tulija (ms): enamasti on see sama sõber, kelle leht laeti uuesti

/* Kas leht üldse pakub tube? Claude'i lehel selgub see alles ühendust küsides. Oma kontodega leht (window.Konto) ütleb seda väljaga Konto.tuba; kuni seda ei ole, nuppu ei näidata. */
Z.olemas = () => !(G.Konto && !G.Konto.tuba);

/* ---------- Kutse kood: 8 märki, mida ei saa segi ajada (ei ole 0, O, 1, I, L) ---------- */
const TAHED = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
Z.uusKood = () => { const c = G.crypto, v = new Uint32Array(8); if (c && c.getRandomValues) c.getRandomValues(v); else for (let i = 0; i < 8; i++) v[i] = Math.random() * 4294967296; let s = ''; for (const q of v) s += TAHED[q % TAHED.length]; return s; };
Z.koodiks = s => { const q = String(s || '').toUpperCase().replace(/[\s-]/g, ''); return q.length === 8 && [...q].every(c => TAHED.includes(c)) ? q : ''; };
Z.koodina = s => s.slice(0, 4) + '-' + s.slice(4);
/* Lingi lõpus olev kood (#koos-ABCDEFGH): { kood } või null */
Z.lingist = () => { try { const m = /koos-([a-z0-9-]{8,9})$/i.exec(G.location.hash || ''), kood = m && Z.koodiks(m[1]); return kood ? { kood } : null; } catch (e) { return null; } };
Z.link = kood => { try { return G.top === G.self && /^https?:$/.test(G.location.protocol) ? G.location.href.split('#')[0] + '#koos-' + kood : ''; } catch (e) { return ''; } };      // raamis olev leht oma avalikku aadressi ei tea

/* ---------- Tuba ----------
   Claude'i lehel on kõigil vaatajatel üks ühine tuba. Omaette tube (join) seal igale lehele ei lubata: vaaturi koopia vastas 24.12.2026 „named rooms are not available to this page".
   Sellepärast käib mäng seal alati ühises toas: kohalolek ja iga pakk kannavad kutse märki (arvutatud koodist, kood ise välja ei paista) ja kõik muu jäetakse tähele panemata.
   Teise lehe adapter (rpg/koos/tuba-firebase.js) annab ainult join-i, seal on tuba päriselt omaette. */
const KOHAL = new WeakMap();                                             // ruum → kelle märk on praegu lehe kohalolekus: vana kutse lahkumine ei tohi uue kutse märki kustutada
Z.tuppa = async (r, nimi) => {
  if (typeof r.emit !== 'function' || typeof r.onPeers !== 'function') return r.join(nimi);
  const z = R.rasi(nimi).toString(36) + '.' + R.rasi('tuba|' + nimi).toString(36), lahti = [], oma = v => onObj(v) && v.z === z, hoia = f => { lahti.push(f); return f; }, minu = L => (L || []).filter(p => p.sameTab || oma(p.presence)); let kinni = false;
  return {
    name: nimi, emit: (teema, d) => (kinni ? Promise.reject({ code: 'invalid_argument', message: 'left' }) : r.emit(teema, Object.assign({ z }, d))), peers: () => minu(r.peers && r.peers()),
    on: (teema, f, ei) => hoia(r.on(teema, m => { if (!kinni && m && oma(m.data)) f(m); }, ei)), onPeers: (f, ei) => hoia(r.onPeers(q => { if (!kinni) f({ peers: minu(q && q.peers) }); }, ei)),
    presence: p => { KOHAL.set(r, z); return r.presence(Object.assign({ z }, p)); },
    leave: async () => { if (kinni) return; kinni = true; for (const f of lahti) if (typeof f === 'function') f(); if (KOHAL.get(r) === z) { KOHAL.delete(r); await r.presence({ z: null, m: null, r: null, v: null, s: null }); } }
  };
};
/* Brauseri märk. Ühe brauseri kaks akent hoiavad sama salvestust ja kirjutaksid teineteise kangelase seisu üle: koos mängida nad ei saa. */
Z.seade = () => { try { const v = 'taevaraud-seade'; let q = G.localStorage.getItem(v); if (!q) { q = Z.uusKood(); G.localStorage.setItem(v, q); q = G.localStorage.getItem(v) || ''; } return q; } catch (e) { return ''; } };

/* ---------- Külalise lugu ----------
   Külas kehtib võõrustaja lugu (koopia). Päris lugu on kõrval ja kõik, mis kangelast kirjutab (seade, konto), saab K.toJSON kaudu selle. */
Z.kylalugu = (K, edu) => {
  const oma = K.edu, obj = v => (onObj(v) ? v : {}), pane = q => { const E = K.edu = R.koopia(obj(q)); if (R.yl && R.yl.paranda) R.yl.paranda(K); for (const f of ['lipud', 'yl', 'tapetud', 'bossid', 'kaidud']) E[f] = obj(E[f]); for (const f of ['teekivid', 'nimed', 'loetud']) E[f] = Array.isArray(E[f]) ? E[f].filter(z => typeof z === 'string') : []; delete E.nael; return E; };
  Object.defineProperty(K, 'toJSON', { configurable: true, enumerable: false, writable: true, value() { return Object.assign({}, this, { edu: oma }); } }); pane(edu); if (R.yl) R.yl.kylas = true;
  return { K, uuenda: pane, lopp() { delete K.toJSON; K.edu = oma; if (R.yl) R.yl.kylas = false; } };
};

/* ---------- Mängu külge ---------- */
Z.loo = (mang, o) => {
  o = o || {}; const kell = o.kell || KELL, seade = o.seade || Z.seade, d = o.leht || (typeof document !== 'undefined' ? document : null), k = { olek: 'ei', roll: '', kood: '', miks: '', sober: null };
  let ruumP = null, tuba = null, mina = '', side = null, seos = null, nr = 0, kord = 0, lugu = null, ootel = null, laeb = false, algus = 0, luguT = 0, luguS = '', valitud = null, oeldud = new Map(), lahtiF = [], lahkusT = 0, sideV = '', vastusT = -1e9, minuS = '';
  const L = () => mang.L || {}, liides = (f, ...a) => { try { if (L()[f]) L()[f](...a); } catch (e) { if (o.viga) o.viga('koos liides', e); } }, sea = (olek, miks) => { const vana = k.olek; k.olek = olek; if (miks !== undefined) k.miks = miks; if (vana !== olek || miks) liides('koosMuutus', olek, vana); };
  Object.defineProperties(k, { kaib: { get: () => !!side && (k.olek === 'koos' || k.olek === 'katkes' || (k.olek === 'laeb' && !!seos)) }, kylas: { get: () => !!lugu }, seos: { get: () => seos }, side: { get: () => side } });
  const vigane = (kus, e) => { if (o.viga) o.viga('koos ' + kus, e); };

  /* ---------- Ühendus ---------- */
  const ruum = () => ruumP || (ruumP = (async () => { const c = o.claude || G.claude; if (!c || !c.use) return null; let r = null; try { r = await Promise.race([c.use('room'), new Promise(f => setTimeout(() => f(null), 15000))]); } catch (e) { r = null; } if (!r) ruumP = null; return r; })());
  k.saab = async () => !!(await ruum());
  async function astu(minuKord) {
    const r = await ruum(); if (minuKord !== kord) return false; if (!r || !r.join) { lopeta('pole'); return false; }
    try { const t = await Z.tuppa(r, 'tr-' + k.kood.toLowerCase()); if (minuKord !== kord) { if (t.leave) t.leave(); return false; } tuba = t; } catch (e) { if (minuKord === kord) lopeta(e && (e.code === 'not_granted' || e.code === 'not_permitted' || e.code === 'revoked') ? 'pole' : 'viga'); return false; }
    /* minuS: iga tulek on uus seanss, ka sama lehe oma */
    oeldud = new Map(); mina = ''; sideV = ''; minuS = Z.uusKood(); lahtiF = [tuba.onPeers(q => { if (minuKord === kord) kohal(q.peers || []); }, e => { if (minuKord === kord) lopeta(e && e.code === 'not_granted' ? 'pole' : 'viga'); }), tuba.on('p', m => { if (minuKord === kord) vooras(m); })];
    tuba.presence({ m: 'taevaraud', r: k.roll, v: versioon(), s: minuS }).catch(() => {}); return true;      // kohalolekut näeb igaüks, kellel leht lahti on: kangelase nime siin ei ole
  }
  const versioon = () => ((R.versioon || {}).nr || '0') + '/' + Z.V;
  const seanss = p => (onObj(p.presence) && typeof p.presence.s === 'string' ? p.presence.s : ''), voti = p => p.peer + '|' + seanss(p), loend = () => { try { return (tuba && tuba.peers && tuba.peers()) || []; } catch (e) { return []; } }, saada = (kellele, x) => { try { const r = tuba.emit('p', { k: kellele, i: minuS, x }); if (r && r.catch) r.catch(() => {}); } catch (e) { /* tuba on kinni */ } };
  function kohal(L1) {
    const ise = L1.find(p => p.sameTab); if (ise) mina = ise.peer; if (!mina) return;
    if (side) { if (L1.some(p => voti(p) === sideV)) lahkusT = 0; else if (!lahkusT) lahkusT = kell(); }
    for (const p of L1) {
      const q = p.presence, v = voti(p); if (p.peer === mina || p.kind === 'agent' || !onObj(q) || q.m !== 'taevaraud' || q.r !== (k.roll === 'v' ? 'k' : 'v') || !seanss(p) || v === sideV || oeldud.has(v)) continue;
      if (q.v !== versioon()) { oeldud.set(v, 'versioon'); if (k.roll === 'k') { lopeta('versioon'); return; } saada(seanss(p), 'versioon'); continue; }
      if (!side) yhenda(p); else if (k.roll !== 'v') continue;
      else if (p.peer === side.teine || (k.olek === 'katkes' && (lahkusT || side.vaikus() > Z.TAGASI))) { vabaks(); yhenda(p); }      // sama sõber uue lehega
      else { oeldud.set(v, 'tais'); saada(seanss(p), 'tais'); }
    }
  }
  /* Pakk kelleltki, kes ei ole praegune kaaslane. Külalisele: koht on täis. Võõrustajale: sõber, kelle koht juba vabaks sai, ärkas uuesti; tema vana side enam ei kehti. */
  function vooras(m) {
    const q = m && m.data; if (!onObj(q) || q.k !== minuS || m.peer === mina || (side && m.peer + '|' + q.i === sideV)) return; if (typeof q.x === 'string') { if (!side && k.roll === 'k' && (q.x === 'tais' || q.x === 'versioon')) lopeta(q.x); return; }
    const x = k.roll === 'v' && oeldud.get(m.peer + '|' + q.i), t = kell(); if (x && t - vastusT > 300) { vastusT = t; saada(q.i, x); }
  }
  /* Kaaslase koht vabaks; ootele: sõber kadus ja võõrustaja kutse jääb lahti */
  function vabaks() { if (sideV) oeldud.set(sideV, 'kadus'); seosLahti(); const s = side; side = null; sideV = ''; if (s) s.lahti(); k.sober = null; lahkusT = 0; }
  function ootele() { const sober = k.sober; vabaks(); sea('ootab', 'kadus'); liides('koosTeade', 'lopp', { miks: 'kadus', sober, ootab: 1 }); kohal(loend()); }
  function yhenda(p) {
    lahkusT = 0; sideV = voti(p); side = new Z.Side(tuba, mina, p.peer, { minuS, teineS: seanss(p), kell, viga: vigane, pilt: () => (seos ? seos.pilt() : null), saab }); const K = valitud || mang.K, q = R.reeglid.kunst(K);
    side.teata('tere', { v: versioon(), i: R.rasi(String(K.id)), d: R.rasi('seade|' + (seade() || Math.random())), n: K.nimi || '', k: K.klass, w: { kunst: q.kunst, kihid: q.kihid || [], ryy: q.ryy ? { v: q.ryy.v, osad: q.ryy.osad } : null, tase: K.tase, valgus: null } }); if (k.roll === 'v') sea('laeb');
  }
  k.kutsu = async () => { if (k.olek !== 'ei' || !mang.K) return false; if (mang.K.karm) { sea('ei', 'karm'); return false; } const minu = ++kord; k.roll = 'v'; k.kood = Z.uusKood(); k.miks = ''; valitud = null; sea('avab'); if (!(await astu(minu))) return false; if (k.olek === 'avab') sea('ootab'); return true; };
  k.liitu = async (kood, i) => {
    kood = Z.koodiks(kood); const K = mang.K || mang.profiil.kangelased[i || 0]; if (k.olek !== 'ei' || !kood || !K) return false; if (K.karm) { sea('ei', 'karm'); return false; }
    if (!mang.K && mang.konto && mang.konto.enneMangu && mang.konto.enneMangu(K.id, () => k.liitu(kood, mang.profiil.kangelased.findIndex(q => q.id === K.id)))) return false;
    const minu = ++kord; k.roll = 'k'; k.kood = kood; k.miks = ''; valitud = K; algus = kell(); sea('avab'); if (!(await astu(minu))) return false; algus = kell(); if (k.olek === 'avab') sea('otsib'); return true;
  };

  /* ---------- Sõnumid ---------- */
  function saab(liik, a, vanus) {
    const q = a[0];
    if (liik === 'tere') {
      if (!onObj(q) || q.v !== versioon()) { lopeta('versioon'); return; } if (q.i === R.rasi(String((valitud || mang.K).id))) { lopeta('sama'); return; }      // sama kangelane kahes seadmes: tema seis läheks lahku
      { const d = seade(); if (d && q.d === R.rasi('seade|' + d)) { lopeta('aken'); return; } }
      const v = Z.valimuseks(q.w); k.sober = { nimi: String(q.n || '').replace(/[\u0000-\u001f<>&"\\]/g, '').slice(0, 20), klass: Object.prototype.hasOwnProperty.call(R.KLASSID, q.k) ? q.k : 'kytt', tase: v.tase, valimus: v }; if (k.roll === 'k') sea('laeb'); else saadaMaailm(); liides('koosTeade', 'leitud', k.sober); return;
    }
    if (liik === 'lopp') { if (q === 'kadus' && k.roll === 'v') ootele(); else lopeta(['versioon', 'sama', 'aken', 'tais', 'kadus'].includes(q) ? q : 'lahkus'); return; } if (!k.sober) return;
    if (liik === 'maailm' && k.roll === 'k') { const W = maailmaks(q); if (W) laeMaailm(W).catch(e => { vigane('maailm', e); lopeta('viga'); }); else lopeta('viga'); return; }
    if (liik === 'valmis' && k.roll === 'v') { if (q !== nr || !mang.S || mang.olek === 'laeb') return; k.sober.valimus = Z.valimuseks(a[1]); seosLahti(); seos = new Z.Seos(mang.S, side, true, andmed(num(a[2], mang.S.me.x), num(a[3], mang.S.me.y))); side.suur('algseis', seos.algseis()); luguS = ''; sea('koos', ''); liides('koosTeade', 'saabus', k.sober); return; }
    if (liik === 'algseis' && k.roll === 'k') { if (seos && onObj(q) && q.nr === nr) { seos.votaAlgseis(q); sea('koos'); } return; }
    if (liik === 'lugu' && k.roll === 'k') { if (lugu && onObj(q)) { lugu.uuenda(q); try { if (R.yl && R.yl.uuenda) R.yl.uuenda(mang.K, mang); } catch (e) { vigane('lugu', e); } liides('uuenda'); } return; }
    if (liik === 'lahkun') { if (k.roll === 'k') { seosLahti(); sea('laeb'); liides('koosTeade', 'vahetub', k.sober); } return; }
    
    if (seos) seos.saab(liik, a, vanus);
  }
  const andmed = (x, y) => ({ nr, nimi: k.sober.nimi, klass: k.sober.klass, valimus: k.sober.valimus, x, y, tegu: (mis, v) => { if (mis === 'tase') k.sober.tase = v; liides('koosTeade', mis, k.sober); } });
  const seosLahti = () => { const s = seos; seos = null; if (s) try { s.lahti(); } catch (e) { vigane('lahti', e); } };

  /* ---------- Maailm võõrustajalt külalisele ---------- */
  function saadaMaailm() { const S = mang.S, a = mang.ala, K = mang.K; if (!side || !k.sober || !S || !a || !K || mang.olek === 'laeb') return; seosLahti(); nr++; side.suur('maailm', { nr, id: a.id, seeme: a.seeme, raskus: S.raskus, kord: num(a._kord), sim: S.seeme, koht: { x: Math.round(S.me.x * 100) / 100, y: Math.round(S.me.y * 100) / 100 }, edu: K.edu, ol: a.olendid }); if (k.olek !== 'koos') sea('laeb'); }
  const maailmaks = q => { if (!onObj(q) || !Object.prototype.hasOwnProperty.call(R.maailm.alad, q.id) || !Array.isArray(q.ol) || q.ol.length > 400 || !onObj(q.koht)) return null; return { nr: num(q.nr), id: q.id, seeme: num(q.seeme), raskus: Math.min(2, Math.max(0, Math.round(num(q.raskus)))), kord: num(q.kord), sim: num(q.sim), koht: { x: num(q.koht.x), y: num(q.koht.y) }, edu: q.edu, ol: q.ol.filter(z => onObj(z) && Object.prototype.hasOwnProperty.call(R.koletised, z.t)) }; };
  async function laeMaailm(W) {
    ootel = W; if (laeb) return; laeb = true; const minu = kord;
    try {
      while (ootel && minu === kord) {
        W = ootel; ootel = null; nr = W.nr; seosLahti(); if (!mang.K) { const K = valitud, P = mang.profiil, i = P.kangelased.indexOf(K); if (i > 0) { P.kangelased.splice(i, 1); P.kangelased.unshift(K); } K.viimati = Date.now(); mang.K = K; }
        if (!lugu) { mang.salvesta(true); lugu = Z.kylalugu(mang.K, W.edu); } else lugu.uuenda(W.edu); sea('laeb'); let ok = false; for (let i = 0; i < 40 && !ok && minu === kord && !ootel; i++) { ok = await mang.mine(W.id, W.koht, { koos: W }); if (!ok) await new Promise(f => setTimeout(f, 250)); }
        if (minu !== kord) return; if (ootel) continue; if (!ok) { lopeta('viga'); return; }
        seos = new Z.Seos(mang.S, side, false, andmed(W.koht.x, W.koht.y)); side.teata('valmis', W.nr, Z.valimus(mang.S), Math.round(mang.S.me.x * 100) / 100, Math.round(mang.S.me.y * 100) / 100);
      }
    } finally { laeb = false; }
  }
  /* mang.mine kutsub: võõrustaja läheb teise paika ja sõber tuleb järele */
  k.lahkub = () => { if (k.roll === 'v' && side && seos) { side.teata('lahkun'); side.samm(true); seosLahti(); } else if (k.roll === 'v') seosLahti(); };
  k.saabus = () => { if (k.roll === 'v' && side) saadaMaailm(); };

  /* ---------- Lõpp ---------- */
  function lopeta(miks, vaikselt) {
    const oli = k.olek, kylas = !!lugu; kord++; if (oli === 'ei' && !side && !tuba) return; seosLahti(); const s = side, t = tuba; side = null; tuba = null; for (const f of lahtiF) try { f(); } catch (e) { /* juba kinni */ } lahtiF = []; sideV = ''; if (s) { s.lahti(); if (['ise', 'versioon', 'sama', 'aken', 'kadus', 'viga'].includes(miks)) for (const ms of [0, 140, 320]) setTimeout(() => s.hyvasti(miks), ms); } if (t) setTimeout(() => { try { const r = t.leave(); if (r && r.catch) r.catch(() => {}); } catch (e) { /* tuba on juba läinud */ } }, 520);
    const kood = k.roll === 'k' ? k.kood : ''; k.roll = ''; k.kood = ''; valitud = null; ootel = null; const sober = k.sober; k.sober = null; if (kylas) { lugu.lopp(); lugu = null; }
    sea('ei', miks); if (!vaikselt) liides('koosTeade', 'lopp', { miks, sober, kylas, kood });
    if (kylas && !vaikselt && mang.K) { const K = mang.K, A = R.maailm.alad, siia = K.edu.ala, kuhu = A[siia] && A[siia].nimi && !A[siia].sees ? siia : K.edu.kaidud && !K.edu.kaidud.kyla ? 'rand' : 'kyla'; const proovi = n => mang.mine(kuhu, null).then(ok => { if (!ok && n < 40 && mang.K === K && !lugu) setTimeout(() => proovi(n + 1), 250); }).catch(e => vigane('koju', e)); proovi(0); }      // külaline läheb tagasi oma maailma
    mang.salvesta(true);
  }
  k.lopeta = () => lopeta('ise');
  k.katki = () => { if (k.olek !== 'ei') lopeta('ise', true); };

  /* ---------- Surm: tõused sõbra kõrval ---------- */
  k.saabTousta = () => { const S = mang.S, s = S && S.sober, elus = !!s && !s.surnud && !s.eemal && k.olek === 'koos', oota = Math.max(0, Z.TOUS - num(S && S.me.surnud)); return { saab: elus && oota <= 0, oota: elus ? oota : 0, molemad: !elus }; };
  k.touse = () => {
    const S = mang.S, K = mang.K, q = k.saabTousta(); if (!S || !K || !S.me.surnud || !q.saab) return false; const s = S.sober, me = S.me, J = K.joogid || (K.joogid = {}); K.taaler = Math.max(0, K.taaler - Math.floor(K.taaler * .05)); J.elu = Math.max(num(J.elu), 3); J.vagi = Math.max(num(J.vagi), 1);
    Object.assign(me, { surnud: 0, st: {}, stt: {}, taast: {}, tegu: null, syst: null, vx: 0, vy: 0, poiked: S.A.poikeid, elu: me.eluMax * .6 }); me.vagi = Math.max(me.vagi, me.vagiMax * .5); S._anim(me, 'seis'); S.kohal(s.x + 1, s.y + .6); me.puutumatu = 2.5; S.fx({ k: 'sammas', x: me.x, y: me.y, h: 4, t: 1.1, varv: '#ffd27a' }); S._vaja = 1; mang.olek = 'mang'; mang.salvesta(true); return true;
  };

  /* ---------- Kaader ---------- */
  k.samm = () => {
    if (!tuba && !side) return; const t = kell(); if (k.roll === 'k' && !side && (k.olek === 'otsib' || k.olek === 'avab') && t - algus > Z.OTSIB) { lopeta('eiLeia'); return; } if (!side) return;
    side.samm(seos ? seos.kiire() : true); const v = side.vaikus(); if (v > Z.LOPP || (v > Z.KADU && lahkusT && t - lahkusT > Z.LAKS)) { if (k.roll === 'v') ootele(); else lopeta('kadus'); return; } if (side.viga) { lopeta(side.viga === 'not_permitted' ? 'luba' : 'viga'); return; }
    if (seos && k.olek === 'koos' && v > Z.KADU) { seos.vota(); const s = mang.S && mang.S.sober; if (s) s.eemal = 1; sea('katkes'); } else if (seos && k.olek === 'katkes' && v < 700) { const s = mang.S && mang.S.sober; if (s) s.eemal = 0; sea('koos'); }
    if (k.roll === 'v' && seos && mang.K && t - luguT > Z.LUGU) { luguT = t; const s = JSON.stringify(mang.K.edu); if (!luguS) luguS = s; else if (s !== luguS && side.valja.length < 12) { luguS = s; side.suur('lugu', mang.K.edu); } }
    if (lugu && mang.K && mang.K !== lugu.K) { const e = lugu.K.edu; lugu.lopp(); lugu = Z.kylalugu(mang.K, e); }      // konto vahetas kangelase objekti: külalise lugu peab ka seal kõrval olema
  };
  /* Leht läks peitu (teine rakendus, teine kaart): brauser peatab mängu. Koletised läheksid tardu, sellepärast saab sõber need kohe endale. */
  const nahtavus = () => { if (!seos || !side) return; if (d.hidden) { if (!seos.eemal) { seos.ara(); seos.eemal = true; side.saadetud = -1e9; side.samm(true); } } else if (seos.eemal) { seos.eemal = false; side.kuuldud = kell(); side.teata('tagasi'); } }; if (d && d.addEventListener) d.addEventListener('visibilitychange', nahtavus);
  k.havita = () => { if (d && d.removeEventListener) d.removeEventListener('visibilitychange', nahtavus); k.katki(); };
  k._dbg = () => ({ tuba, side, seos, nr, lugu, laeb });
  return k;
};
if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(typeof window !== 'undefined' ? window : globalThis);
