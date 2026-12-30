'use strict';
/* Taevaraud: koos mängimise juhtkood (kutse, liitumine, alade vahetus, külaliste lugu). Ühise maailma reeglid on failis koos.js, aknad failis liides-koos.js.

   k = R.koos.loo(mang, { claude, kell, leht, seade })        testid annavad oma claude, kella, lehe ja brauseri märgi
   k.olek    'ei' | 'avab' (otsib ühendust) | 'ootab' (võõrustaja ootab sõpru) | 'otsib' (külaline otsib võõrustajat) | 'laeb' | 'koos' | 'katkes' (teised on vait)
   k.roll    '' | 'v' võõrustaja | 'k' külaline · k.kaib: ühendus mõne sõbraga on olemas, maailm ei seisa ka siis, kui aken on lahti · k.kylas: mängija on teise maailmas
   k.kood    kutse kood; kutse on lahti kogu mängu aja, kuni Z.MAX mängijat on koos · k.sobrad [{ id, nimi, klass, tase, olek: 'laeb' | 'koos' }] · k.sober neist esimene
   k.miks    viimase lõpu põhjus: 'pole' (ühendust siin ei ole), 'karm', 'eiLeia', 'tais', 'sama' (sama kangelane kahes seadmes), 'aken' (mitu akent samas brauseris), 'versioon', 'lahkus', 'kadus', 'luba', 'demo' (võõrustaja on teisel saarel, siin on DEMO), 'viga', 'ise'
             Kui sõber kaob sõnagi ütlemata (leht laeti uuesti, aku sai tühjaks), jääb kutse lahti ja sama koodiga saab tagasi tulla; kui kedagi enam ei ole, on olek jälle 'ootab', miks 'kadus'
   k.kutsu() · k.liitu(kood, kangelase nr) · k.lopeta() · k.touse() pärast surma lähima sõbra kõrvale · k.saabTousta() → { saab, oota (s), molemad (kõik on maas), kelle }
   k.lahkub(ala) ja k.saabus() kutsub mang.mine · k.katki() enne avalehele minekut või sulgemist: külalise lugu on kohe tagasi · k.samm(dt) iga kaader
   Liides kuulab L.koosMuutus(uus olek, vana olek) ja L.koosTeade(mis, andmed).

   SELTSKOND (1.44). Kutse kood viib kokku seltskonna, aga maailm on igaühel oma: igaüks on kas oma maailmas (roll 'v', sõber võib tulla) või sõbra juures külas (roll 'k'). Rolli saab vahetada, ilma et seltskond laguneks:
   k.selts [{ o, nimi, klass, tase, ala, kylas (kelle juures, nimi), siin }] kõik teised, ka teistel kaartidel · k.juurde(o) sõbra juurde · k.omasse() külast tagasi oma maailma · k.kaasa() läksin võõrustajaga järgmisse paika kaasa
   k.valik { ala, kes } võõrustaja läks edasi ja mängija ei ole veel valinud: seni on ta vanas paigas üksi (seltskond ja kood jäävad). k.kaasas = true: läheb alati ise kaasa (profiil.seaded.kaasas).
   Kohalolekus on s (seanss, uus iga rollivahetusega), o (mängija märk seltskonnas, ei muutu) ja külalisel w (kelle seansi juures). Nimi, tase ja paik käivad pakis { q } iga Z.INFO ms järel.

   KES MIDA OTSUSTAB. Võõrustaja võtab vastu, annab tähed, valib paiga ja loo. Külaline räägib algul ainult temaga; teistest külalistest teatab võõrustaja sõnumiga „liige" ja siis räägivad kõik kõigiga otse.
   UUS TULIJA keset mängu: tere → maailm → (laadib) → valmis → algseis. Enne algseisu ootab võõrustaja, kuni teised külalised on kinnitanud, et peavad uue tulija jaoks sõnumeid alles („alus"): siis
   ei jää ükski surm ega koletis kahe silma vahele (algseis ütleb, kuhu maani teiste sõnumid on selles juba arvestatud). */
(function (G) {
const R = G.RPG = G.RPG || {}, Z = R.koos = R.koos || {};
const onObj = v => !!v && typeof v === 'object' && !Array.isArray(v), num = (v, d) => (typeof v === 'number' && isFinite(v) ? v : d || 0), KELL = () => (typeof performance !== 'undefined' && performance.now ? performance.now() : Date.now());
Z.OTSIB = 20000; Z.LUGU = 1500; Z.LAKS = 15000;              // kui kaua võõrustajat otsitakse (ms); kui tihti vaadatakse, kas võõrustaja lugu läks edasi (ms); toast lahkunut oodatakse nii kaua (ms)
Z.INFO = 2500; Z.TAGASI = 8000; Z.ALUS = 3000;                                          // nii kaua vaikinud sõbra koha saab uus tulija, kui kõik kohad on täis (ms): enamasti on see sama sõber, kelle leht laeti uuesti; nii kaua ootab uus tulija teiste kinnitust (ms)

/* Kas leht üldse pakub tube? Claude'i lehel selgub see alles ühendust küsides. Oma kontodega leht (window.Konto) ütleb seda väljaga Konto.tuba; kuni seda ei ole, nuppu ei näidata. */
Z.olemas = () => !(G.Konto && !G.Konto.tuba);

/* ---------- Kutse kood: 8 märki, mida ei saa segi ajada (ei ole 0, O, 1, I, L) ---------- */
const TAHED = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
Z.uusKood = () => { const c = G.crypto, v = new Uint32Array(8); if (c && c.getRandomValues) c.getRandomValues(v); else for (let i = 0; i < 8; i++) v[i] = Math.random() * 4294967296; let s = ''; for (const q of v) s += TAHED[q % TAHED.length]; return s; };
Z.koodiks = s => { const q = String(s || '').toUpperCase().replace(/[\s-]/g, ''); return q.length === 8 && [...q].every(c => TAHED.includes(c)) ? q : ''; };
Z.koodina = s => s.slice(0, 4) + '-' + s.slice(4);
/* Lingi lõpus olev kood (#koos-ABCDEFGH): { kood } või null. Koodi jätab meelde demo/js/f6-taevaraud.js (RPG_KUTSE). */
Z.lingist = () => { const kood = Z.koodiks(G.RPG_KUTSE || ''); return kood ? { kood } : null; };
Z.link = kood => { try { return G.top === G.self && /^https?:$/.test(G.location.protocol) ? G.location.href.split('#')[0] + '#koos-' + kood : ''; } catch (e) { return ''; } };      // raamis olev leht oma avalikku aadressi ei tea

/* ---------- Tuba ----------
   Claude'i lehel on kõigil vaatajatel üks ühine tuba. Omaette tube (join) seal igale lehele ei lubata: vaaturi koopia vastas 24.12.2026 „named rooms are not available to this page".
   Sellepärast käib mäng seal alati ühises toas: kohalolek ja iga pakk kannavad kutse märki (arvutatud koodist, kood ise välja ei paista) ja kõik muu jäetakse tähele panemata.
   Teise lehe adapter (rpg/koos/tuba-firebase.js) annab ainult join-i, seal on tuba päriselt omaette. */
const KOHAL = new WeakMap();                                             // ruum → milline tulek hoiab praegu lehe kohalolekut: vana lahkumine (see tuleb hilinemisega) ei tohi uue tuleku märki kustutada, ka siis, kui kood on sama
Z.tuppa = async (r, nimi) => {
  if (typeof r.emit !== 'function' || typeof r.onPeers !== 'function') return r.join(nimi);
  const z = R.rasi(nimi).toString(36) + '.' + R.rasi('tuba|' + nimi).toString(36), lahti = [], oma = v => onObj(v) && v.z === z, hoia = f => { lahti.push(f); return f; }, minu = L => (L || []).filter(p => p.sameTab || oma(p.presence)); let kinni = false;
  return {
    name: nimi, emit: (teema, d) => (kinni ? Promise.reject({ code: 'invalid_argument', message: 'left' }) : r.emit(teema, Object.assign({ z }, d))), peers: () => minu(r.peers && r.peers()),
    on: (teema, f, ei) => hoia(r.on(teema, m => { if (!kinni && m && oma(m.data)) f(m); }, ei)), onPeers: (f, ei) => hoia(r.onPeers(q => { if (!kinni) f({ peers: minu(q && q.peers) }); }, ei)),
    presence: p => { KOHAL.set(r, lahti); return r.presence(Object.assign({ z }, p)); },
    leave: async () => { if (kinni) return; kinni = true; for (const f of lahti) if (typeof f === 'function') f(); if (KOHAL.get(r) === lahti) { KOHAL.delete(r); await r.presence({ z: null, m: null, r: null, v: null, s: null }); } }
  };
};
/* Kell peidus akna jaoks: seal ekraanikaadreid ei tule ja lehe enda taimer käib kord sekundis, hiljem kord minutis. Töötaja (Worker) taimer ei aeglustu; kui seda teha ei lasta, jääb kord sekundis.
   Telefonis peatab süsteem peidus lehe ikkagi täielikult: siis kehtib see, mis enne (sõber võtab koletised üle). */
Z.taust = f => {
  let w = null, t = 0, url = ''; const lihtne = () => { if (!t) t = setInterval(f, 1000); }; try { url = G.URL.createObjectURL(new G.Blob(['setInterval(function(){postMessage(0)},100)'], { type: 'text/javascript' })); w = new G.Worker(url); w.onmessage = () => f(); w.onerror = lihtne; } catch (e) { w = null; lihtne(); }
  return () => { if (w) w.terminate(); if (t) clearInterval(t); if (url) try { G.URL.revokeObjectURL(url); } catch (e) { /* ei sega */ } w = null; t = 0; };
};
/* Brauseri märk. Ühe brauseri kaks akent hoiavad sama salvestust ja kirjutaksid teineteise kangelase seisu üle: koos mängida nad ei saa. */
Z.seade = () => { try { const v = 'taevaraud-seade'; let q = G.localStorage.getItem(v); if (!q) { q = Z.uusKood(); G.localStorage.setItem(v, q); q = G.localStorage.getItem(v) || ''; } return q; } catch (e) { return ''; } };

/* ---------- Külalise lugu ----------
   Külas kehtib võõrustaja lugu (koopia). Päris lugu on kõrval ja kõik, mis kangelast kirjutab (seade, konto), saab K.toJSON kaudu selle. */
Z.ISIKLIK = ['leitud', 'malestused', 'jaht', 'onn', 'sidemed', 'taevad', 'myydud', 'myyk', 'pood_rein', 'pood_laas', 'pood_hilja', 'pood_ott', 'surmad', 'jalgi'];      // kangelase enda asjad, mitte lugu (leitud esemed, leiuõnn, poe kaup): need lähevad ka külas kohe tema enda salvestusse
/* Mida võõrustaja loost saadetakse: isiklikke välju külaline niikuinii ei loe. Jalg ütleb, kas midagi olulist muutus: tapetute arv üksi ei ole põhjus saata (külalise lahtine aken joonistataks iga surma järel uuesti) */
Z.looks = E => { const q = Object.assign({}, E); for (const f of Z.ISIKLIK) delete q[f]; return q; }; Z.looJalg = E => { const q = Z.looks(E); delete q.tapetud; return JSON.stringify(q); };
Z.kylalugu = (K, edu) => {
  const oma = K.edu, obj = v => (onObj(v) ? v : {}), pane = q => { const vana = K.edu, E = K.edu = R.koopia(obj(q)); try { if (R.yl && R.yl.paranda) R.yl.paranda(K); } catch (e) { K.edu = vana; throw e; } for (const f of ['lipud', 'yl', 'tapetud', 'bossid', 'kaidud']) E[f] = obj(E[f]); for (const f of ['teekivid', 'nimed', 'loetud']) E[f] = Array.isArray(E[f]) ? E[f].filter(z => typeof z === 'string') : []; delete E.nael; for (const f of Z.ISIKLIK) Object.defineProperty(E, f, { configurable: true, enumerable: true, get: () => oma[f], set: v => { oma[f] = v; } }); return E; };
  pane(edu); Object.defineProperty(K, 'toJSON', { configurable: true, enumerable: false, writable: true, value() { return Object.assign({}, this, { edu: oma }); } }); if (R.yl) R.yl.kylas = true;      // enne lugu, siis haak: vigase loo korral jääb kangelasele tema oma
  return { K, oma, uuenda: pane, lopp() { delete K.toJSON; K.edu = oma; if (R.yl) R.yl.kylas = false; } };
};

/* Külalise maailm: vastased ja nende kohad ütleb võõrustaja, bossi oma taseme (teine saar) arvutab külaline ise samast loost (E.saabus2) ja raskusest. Võõrustajalt taset ei võeta. */
Z.vastased = (ala, ol) => { const oma = ala.olendid.filter(q => q.tase); ala.olendid = ol; for (const q of oma) { const z = ol.find(e => e.t === q.t && !!e.boss === !!q.boss && !e.tase); if (z) z.tase = q.tase; } return ala; };

/* ---------- Mängu külge ---------- */
Z.loo = (mang, o) => {
  o = o || {}; const kell = o.kell || KELL, seade = o.seade || Z.seade, d = o.leht || (typeof document !== 'undefined' ? document : null), k = { olek: 'ei', roll: '', kood: '', miks: '' };
  /* liikmed: teised mängijad, täht → { id, peer, s (seanss), nimi, klass, tase, valimus, isik, seade, olek, x, y, alused, nr (ala, kus ta on), hoitud, labi, lahkusT } */
  let ruumP = null, tuba = null, mina = '', side = null, seos = null, nr = 0, kord = 0, lugu = null, ootel = null, laeb = false, algus = 0, luguT = 0, luguA = 0, luguS = '', valitud = null, oeldud = new Map(), lahtiF = [], vastusT = -1e9, uuestiT = 0, minuS = '', tahti = 0, minuO = '', siht = '', kutsuja = false, sees = false, infoT = -1e9, infoJ = '', ootelW = null; const liikmed = new Map(), info = new Map();      // siht: kelle seansi juurde lähen; sees: olen seltskonnas juba kellegagi kokku saanud; info: seanss → mida ta endast ütles
  k.valik = null;
  const L = () => mang.L || {}, liides = (f, ...a) => { try { if (L()[f]) L()[f](...a); } catch (e) { if (o.viga) o.viga('koos liides', e); } }, sea = (olek, miks) => { const vana = k.olek; k.olek = olek; if (miks !== undefined) k.miks = miks; if (vana !== olek || miks) liides('koosMuutus', olek, vana); }, muutus = () => liides('koosMuutus', k.olek, k.olek);
  const tuntud = () => [...liikmed.values()].filter(q => q.valimus), kohalolijad = () => tuntud().filter(q => q.olek === 'koos');
  Object.defineProperties(k, { kaib: { get: () => !!side && (k.olek === 'koos' || k.olek === 'katkes' || (k.olek === 'laeb' && !!seos)) }, kylas: { get: () => !!lugu }, seos: { get: () => seos }, side: { get: () => side }, sobrad: { get: tuntud }, sober: { get: () => tuntud()[0] || null }, voorustaja: { get: () => (k.roll === 'k' ? liikmed.get('v') || null : null) } });
  const vigane = (kus, e) => { if (o.viga) o.viga('koos ' + kus, e); };
  /* Külalise enda lugu läheb kaasa, kui tal on käsil sama samm: koos-lugu.js */
  const omalugu = Z.omalugu ? Z.omalugu({ mang, kell, viga: vigane, teade: (mis, a) => liides('koosTeade', mis, a), lugu: () => lugu, nr: () => nr, voor: () => k.roll === 'v' && !!side && tuntud().length > 0, teata: (...a) => side.teata('loos', ...a), sober: () => ((mang.S && mang.S.teised) || []).find(q => q.pid === 'v') || null }) : null;
  k.raagib = npc => { if (omalugu) omalugu.raagib(npc); };

  /* ---------- Ühendus ---------- */
  const ruum = () => ruumP || (ruumP = (async () => { const c = o.claude || G.claude; if (!c || !c.use) return null; let r = null; try { r = await Promise.race([c.use('room'), new Promise(f => setTimeout(() => f(null), 15000))]); } catch (e) { r = null; } if (!r) ruumP = null; return r; })());
  k.saab = async () => !!(await ruum());
  async function astu(minuKord) {
    const r = await ruum(); if (minuKord !== kord) return false; if (!r || !r.join) { lopeta('pole'); return false; }
    try { const t = await Z.tuppa(r, 'tr-' + k.kood.toLowerCase()); if (minuKord !== kord) { if (t.leave) t.leave(); return false; } tuba = t; } catch (e) { if (minuKord === kord) lopeta(e && (e.code === 'not_granted' || e.code === 'not_permitted' || e.code === 'revoked') ? 'pole' : 'viga'); return false; }
    const t1 = tuba; mina = ''; minuO = Z.uusKood(); info.clear(); uusSeanss(); lahtiF = [t1.onPeers(q => { if (tuba === t1) kohal(q.peers || []); }, e => { if (tuba === t1) lopeta(e && e.code === 'not_granted' ? 'pole' : 'viga'); }), t1.on('p', m => { if (tuba === t1) vooras(m); })]; return true;
  }
  /* Iga tulek ja iga rollivahetus on uus seanss, ka samal lehel: vana seansi hilinenud pakk ei loe. Kohalolekut näeb igaüks, kellel leht lahti on: kangelase nime seal ei ole. */
  let jrkNr = 0, otsisT = 0;
  const kohalolek = () => { if (tuba) tuba.presence({ m: 'taevaraud', r: k.roll, v: versioon(), s: minuS, o: minuO, w: k.roll === 'k' ? siht : null, e: kutsuja ? 1 : null, j: k.roll === 'k' && !sees ? ++jrkNr : null }).catch(() => {}); };
  const uusSeanss = () => { oeldud = new Map(); minuS = Z.uusKood(); infoT = -1e9; kohalolek(); };
  const versioon = () => ((R.versioon || {}).nr || '0') + '/' + Z.V;
  const seanss = p => (onObj(p.presence) && typeof p.presence.s === 'string' ? p.presence.s : ''), voti = p => p.peer + '|' + seanss(p), liikmeks = v => { for (const q of liikmed.values()) if (q.peer + '|' + q.s === v) return q; return null; }, loend = () => { try { return (tuba && tuba.peers && tuba.peers()) || []; } catch (e) { return []; } };
  /* viimane sõna sellele, kes liige ei ole (seltskonna märk g on võõrustaja seanss: külaline tunneb seda tema kohalolekust) */
  const saada = (kellele, x) => { try { const r = tuba.emit('p', { g: k.roll === 'v' ? minuS : '', i: minuS, x, y: kellele }); if (r && r.catch) r.catch(() => {}); } catch (e) { /* tuba on kinni */ } };
  function kohal(L1) {
    const ise = L1.find(p => p.sameTab); if (ise) mina = ise.peer; if (!mina) return; const kes = new Set(L1.map(voti)); for (const q of liikmed.values()) if (kes.has(q.peer + '|' + q.s)) q.lahkusT = 0; else if (!q.lahkusT) q.lahkusT = kell();
    seltsist(L1); if (k.roll === 'k' && !side && !sees && siht && !L1.some(p => seanss(p) === siht)) siht = ''; if (k.roll === 'k' && !side && !siht && !valiSiht(L1)) return;
    for (const p of L1) {
      const q = p.presence, v = voti(p); if (p.peer === mina || p.kind === 'agent' || !onObj(q) || q.m !== 'taevaraud' || q.r !== (k.roll === 'v' ? 'k' : 'v') || !seanss(p) || liikmeks(v) || oeldud.has(v)) continue;
      if (k.roll === 'k' ? q.s !== siht : q.w && q.w !== minuS) continue;      // teise maailma külaline ei puutu minusse
      if (q.v !== versioon()) { oeldud.set(v, 'versioon'); if (k.roll === 'k') { lopeta('versioon'); return; } saada(seanss(p), 'versioon'); liides('koosTeade', 'versioon', {}); continue; }
      if (k.roll === 'k') { if (!side) yhenda(p); continue; } if (!q.w) continue;      // ta alles valib, kelle juurde läheb
      /* Kõik kohad on täis. Kui keegi on just vait jäänud (tema leht laetakse uuesti?), siis tulija ootab hetke: kas vaikija räägib jälle (siis on koht täis) või vabaneb tema koht. */
      const vana = [...liikmed.values()].find(z => z.peer === p.peer); if (vana) eemalda(vana.id, 'uus');      // sama sõber uue lehega
      if (liikmed.size >= Z.MAX - 1) { const vait = [...liikmed.values()].filter(z => side.vaikus(z.id) > Z.KADU && (z.lahkusT || side.vaikus(z.id) > Z.TAGASI)).sort((a, b) => side.vaikus(b.id) - side.vaikus(a.id))[0]; if (!vait) { if ([...liikmed.values()].some(z => z.lahkusT || side.vaikus(z.id) > Z.KADU / 2)) { uuestiT = kell() + 250; continue; } oeldud.set(v, 'tais'); saada(seanss(p), 'tais'); continue; } eemalda(vait.id, 'kadus'); }
      /* Seltskonnas on kuni neli mängijat ka siis, kui nad on eri maailmades; kes juba kuulub siia, võib alati tulla. Kui keegi on just vait jäänud, siis tulija ootab nagu eespool. */
      if (!teada(q.o)) { const T = seltsklased().filter(z => z.o !== q.o && ![...liikmed.values()].some(y => y.peer === z.peer)); if (T.length && liikmed.size + T.length >= Z.MAX - 1) { if (T.some(z => kell() - z.t > Z.INFO * 1.4) || [...liikmed.values()].some(z => z.lahkusT || side.vaikus(z.id) > Z.KADU / 2)) { uuestiT = kell() + 250; continue; } oeldud.set(v, 'tais'); saada(seanss(p), 'tais'); continue; } }
      yhenda(p);
    }
  }
  /* Pakk kelleltki, kes ei ole praegune kaaslane. Külalisele: koht on täis. Võõrustajale: sõber, kelle koht juba vabaks sai, ärkas uuesti; tema vana side enam ei kehti. */
  function vooras(m) {
    const q = m && m.data; if (onObj(q) && onObj(q.q) && m.peer !== mina) { infoks(m.peer, q); return; } if (!onObj(q) || m.peer === mina || liikmeks(m.peer + '|' + q.i)) return; if (typeof q.x === 'string') { if (!side && k.roll === 'k' && q.y === minuS && (q.x === 'tais' || q.x === 'versioon')) lopeta(q.x); return; }
    if (k.roll !== 'v' || q.g !== minuS) return; const x = oeldud.get(m.peer + '|' + q.i), t = kell(); if (x && t - vastusT > 300) { vastusT = t; saada(q.i, x); }
  }
  /* ---------- Seltskond: kes on kaasas ja mis kaardil ---------- */
  const infoTolend = s => R.rasi('selts|' + k.kood + '|' + s), nimeks = v => String(v || '').replace(/[\u0000-\u001f<>&"\\]/g, '').slice(0, 20), oma1 = (o, a) => Object.prototype.hasOwnProperty.call(o || {}, a);
  /* x: sõber lõpetas koos mängimise. Tähendab sama mis side viimane sõna „lopp“, kumb iganes enne kohale jõuab. */
  const infoks = (peer, d1) => {
    const q = d1.q, s = d1.i; if (typeof s !== 'string' || s.length > 40 || q.p !== infoTolend(s) || typeof q.o !== 'string' || !/^[A-Z0-9]{8}$/.test(q.o) || q.o === minuO) return;
    const z0 = seltsklased().find(z => z.o === q.o); for (const [v, z] of info) if (z.o === q.o || z.peer === peer) { if (z.x && z.o === q.o && !q.x) return; info.delete(v); } if (q.x) { info.set(s, { x: 1, o: q.o, peer, t: kell() }); const y = [...liikmed.values()].find(z => z.peer === peer && z.valimus); if (y && k.roll === 'v') eemalda(y.id, 'lahkus'); else if (y && y.id === 'v') kylaLopp('lahkus'); else seltsMuutus(z0 || {}); return; } if (info.size > 12) return;
    info.set(s, { s, peer, o: q.o, nimi: nimeks(q.n), klass: oma1(R.KLASSID, q.k) ? q.k : 'kytt', tase: Math.min(99, Math.max(1, Math.round(num(q.t, 1)))), ala: oma1(R.maailm.alad, q.a) ? q.a : '', w: typeof q.w === 'string' ? q.w.slice(0, 8) : '', t: kell() }); seltsMuutus(false);
  };
  let seltsJ = ''; const seltsklased = () => [...info.values()].filter(z => !z.x).sort((a, b) => (a.o < b.o ? -1 : a.o > b.o ? 1 : 0)), teada = o1 => seltsklased().some(z => z.o === o1);
  /* Kes toast läks, see seltskonda enam ei kuulu: hetke ootame, sest rollivahetus annab uue seansi */
  const seltsist = L1 => { const kes = new Set(L1.filter(p => onObj(p.presence)).map(p => p.presence.o)); for (const [s, z] of [...info]) if (kes.has(z.o)) z.kadunud = 0; else if (!z.kadunud) z.kadunud = kell(); else if (kell() - z.kadunud > (z.x ? 2000 : Z.LAKS)) { info.delete(s); seltsMuutus(false); } };
  const seltsMuutus = lahkus => {
    const j = seltsklased().map(z => [z.o, z.nimi, z.tase, z.ala, z.w].join('|')).join(); if (j !== seltsJ) { seltsJ = j; muutus(); }
    if (lahkus && sees && k.roll === 'v' && k.olek === 'ootab' && !seltsklased().length) lopeta('lahkus', false, lahkus.nimi ? lahkus : null);      // viimane sõber lõpetas ise, teisel kaardil olles
  };
  const seltsInfo = x => { const K = valitud || mang.K; if (!tuba || !K) return; const q = x ? { p: infoTolend(minuS), o: minuO, x: 1 } : { p: infoTolend(minuS), o: minuO, n: K.nimi || '', k: K.klass, t: K.tase, a: (mang.ala && mang.ala.id) || '', w: k.roll === 'k' && lugu ? kelle() : '' }; try { const r = tuba.emit('p', { g: '', i: minuS, q }); if (r && r.catch) r.catch(() => {}); } catch (e) { /* tuba on kinni */ } };
  const kelle = () => { const p = loend().find(z => seanss(z) === siht); return (p && onObj(p.presence) && typeof p.presence.o === 'string' && p.presence.o) || ''; };
  Object.defineProperty(k, 'selts', { get: () => { const minu = k.roll === 'k' && lugu ? kelle() : minuO, T = seltsklased(); return T.map(z => ({ o: z.o, nimi: z.nimi, klass: z.klass, tase: z.tase, ala: z.ala, kylas: z.w ? (z.w === minuO ? 'sina' : (T.find(y => y.o === z.w) || {}).nimi || '') : '', siin: (z.w || z.o) === minu, vait: kell() - z.t > Z.INFO * 4 })); } });
  /* Uus tulija läheb sinna, kus on kõige rohkem rahvast */
  const valiSiht = L1 => {
    const V = L1.filter(p => p.peer !== mina && p.kind !== 'agent' && onObj(p.presence) && p.presence.m === 'taevaraud' && seanss(p)), v = V.filter(p => p.presence.r === 'v'); if (!v.length) return false;
    const b = v.slice().sort((a, c) => V.filter(p => p.presence.w === seanss(c)).length - V.filter(p => p.presence.w === seanss(a)).length || num(c.presence.e) - num(a.presence.e) || (seanss(a) < seanss(c) ? -1 : 1))[0]; siht = seanss(b); kohalolek(); return true;
  };

  /* Uus kaaslane: võõrustaja annab talle tähe, külaline teeb side võõrustaja seltskonda */
  function yhenda(p) {
    const s = seanss(p); if (!side) side = new Z.Side(tuba, mina, { id: k.roll === 'v' ? 'v' : '', grupp: k.roll === 'v' ? minuS : s, minuS, kell, viga: vigane, pilt: () => (seos ? seos.pilt() : null), saab, ummik: id => eemalda(id, 'kadus') });
    let id = 'v'; if (k.roll === 'v') do id = Z.TAHED[tahti++ % Z.TAHED.length]; while (liikmed.has(id)); liikmed.set(id, { id, peer: p.peer, s, nimi: '', klass: '', tase: 0, valimus: null, olek: 'laeb', alused: new Set(), nr: -1, hoitud: [], labi: 0, lahkusT: 0 }); side.lisa(p.peer, s, id); side.utle(id, 'tere', tutvustus()); if (k.roll === 'v' && !kohalolijad().length) sea('laeb');
  }
  const tutvustus = () => { const K = valitud || mang.K, q = R.reeglid.kunst(K); return { v: versioon(), p: R.rasi('tere|' + k.kood + '|' + minuS), i: R.rasi(String(K.id)), d: R.rasi('seade|' + (seade() || Math.random())), n: K.nimi || '', k: K.klass, w: { kunst: q.kunst, kihid: q.kihid || [], ryy: q.ryy ? { v: q.ryy.v, osad: q.ryy.osad } : null, tase: K.tase, valgus: null } }; };
  const kirja = (z, q) => { const v = Z.valimuseks(q.w); Object.assign(z, { nimi: String(q.n || '').replace(/[\u0000-\u001f<>&"\\]/g, '').slice(0, 20), klass: Object.prototype.hasOwnProperty.call(R.KLASSID, q.k) ? q.k : 'kytt', tase: v.tase, valimus: v, isik: q.i, seade: q.d }); return z; };
  /* Liige läheb ära. miks: 'lahkus' (ütles ise), 'kadus' (jäi vait), 'uus' (tuli uue lehega: temast teistele ei räägi) */
  function eemalda(id, miks) {
    const z = liikmed.get(id); if (!z) return; liikmed.delete(id); if (miks !== 'omasse' && miks !== 'demo') for (const [s, q] of [...info]) if (q.peer === z.peer) { if (k.roll === 'v' && miks === 'lahkus') info.set(s, { x: 1, o: q.o, peer: q.peer, t: kell() }); else info.delete(s); }      // kes lõpetas ise, selle hilinenud pakk ei tohi kohta uuesti kinni panna
    oeldud.set(z.peer + '|' + z.s, 'kadus'); if (side) side.eemalda(id); if (seos) seos.eemalda(id); if (k.roll !== 'v') { muutus(); return; }
    if (side) side.teata('lahkus', id, miks === 'omasse' ? 'lahkus' : miks); const oma2 = miks === 'omasse'; if (oma2 && z.valimus) liides('koosTeade', 'laksoma', { nimi: z.nimi, klass: z.klass, tase: z.tase }); for (const q of liikmed.values()) q.alused.delete(id); if (liikmed.size) { if (z.valimus && miks === 'demo') liides('koosTeade', 'demo1', z); else if (z.valimus && miks !== 'uus' && !oma2) liides('koosTeade', 'lahkus1', { nimi: z.nimi, klass: z.klass, tase: z.tase, miks }); if (!kohalolijad().length && k.olek !== 'laeb') sea('laeb'); else muutus(); proovi(); return; }
    /* viimane sõber läks: kutse jääb lahti ainult siis, kui ta ise ei lõpetanud */
    if (miks === 'lahkus' && !seltsklased().length) { lopeta('lahkus', false, z); return; } if (miks === 'lahkus' && z.valimus) liides('koosTeade', 'lahkus1', { nimi: z.nimi, klass: z.klass, tase: z.tase, miks }); seosLahti(); if (side) { side.lahti(); side = null; } if (miks === 'demo' && z.valimus) liides('koosTeade', 'demo1', z); if (miks === 'uus' || miks === 'demo' || oma2 || miks === 'lahkus' || !z.valimus) { sea('ootab'); if (miks === 'demo') kohal(loend()); return; } sea('ootab', 'kadus'); liides('koosTeade', 'lopp', { miks: 'kadus', sober: z, ootab: 1 }); kohal(loend());
  }
  k.kutsu = async () => { if (k.olek !== 'ei' || !mang.K) return false; if (mang.K.karm) { sea('ei', 'karm'); return false; } const minu = ++kord; k.roll = 'v'; k.kood = Z.uusKood(); k.miks = ''; valitud = null; tahti = 0; siht = ''; kutsuja = true; sees = true; sea('avab'); if (!(await astu(minu))) return false; if (k.olek === 'avab') sea('ootab'); return true; };
  k.liitu = async (kood, i) => {
    kood = Z.koodiks(kood); const K = mang.K || mang.profiil.kangelased[i || 0]; if (k.olek !== 'ei' || !kood || !K) return false; if (K.karm) { sea('ei', 'karm'); return false; }
    if (!mang.K && mang.konto && mang.konto.enneMangu && mang.konto.enneMangu(K.id, () => k.liitu(kood, mang.profiil.kangelased.findIndex(q => q.id === K.id)))) return false;
    const minu = ++kord; k.roll = 'k'; k.kood = kood; k.miks = ''; valitud = K; siht = ''; kutsuja = false; sees = false; algus = kell(); sea('avab'); if (!(await astu(minu))) return false; algus = kell(); if (k.olek === 'avab') sea('otsib'); return true;
  };

  /* ---------- Sõnumid ---------- */
  function saab(liik, a, vanus, id) {
    const q = a[0], z = liikmed.get(id), voor = k.roll === 'v'; if (!z) return;
    if (liik === 'lopp') { if (voor) eemalda(id, !z.valimus ? 'uus' : q === 'kadus' || q === 'eiLeia' ? 'kadus' : q === 'demo' ? 'demo' : q === 'omasse' ? 'omasse' : 'lahkus'); else if (id === 'v') kylaLopp(q === 'omasse' ? 'laks' : ['versioon', 'sama', 'aken', 'tais', 'kadus'].includes(q) ? q : 'lahkus'); return; }
    if (liik === 'tere') {
      if (z.valimus || (!voor && id !== 'v')) return; const keela = miks => { if (voor) { side.hyvasti(miks, z.s); eemalda(id, 'uus'); oeldud.set(z.peer + '|' + z.s, miks); } else kylaLopp(miks); }; if (!onObj(q) || q.v !== versioon()) { keela('versioon'); return; } if (q.p !== R.rasi('tere|' + k.kood + '|' + z.s)) { keela('eiLeia'); return; }      // tõend, et ta teab koodi: kutse märk on toas kõigile näha
      if (voor) for (const y of tuntud()) if ((y.isik === q.i || y.seade === q.d) && side.vaikus(y.id) > (y.lahkusT ? 500 : Math.min(Z.KADU, 1500))) eemalda(y.id, 'uus');      // leht laeti uuesti: vana on juba vait ja tema koht läheb uuele
      if (q.i === R.rasi(String((valitud || mang.K).id)) || tuntud().some(y => y !== z && y.isik === q.i)) { keela('sama'); return; }      // sama kangelane kahes seadmes: tema seis läheks lahku
      const s = seade(); if ((s && q.d === R.rasi('seade|' + s)) || tuntud().some(y => y !== z && y.seade === q.d)) { keela('aken'); return; }
      kirja(z, q); if (voor) { for (const y of tuntud()) if (y !== z) { side.utle(y.id, 'liige', liikmeKiri(z)); side.utle(id, 'liige', liikmeKiri(y)); } saadaMaailm(id); } else sea('laeb'); liides('koosTeade', 'leitud', z); muutus(); return;
    }
    if (!z.valimus) return;
    if (id === 'v') {      // võõrustaja sõnad külalisele
      if (liik === 'liige') { if (onObj(q) && /^[a-u]$|^[w-z]$/.test(q.id) && q.id !== side.id && typeof q.p === 'string' && typeof q.s === 'string' && !liikmed.has(q.id) && liikmed.size < Z.MAX - 1) { const y = kirja({ id: q.id, peer: q.p.slice(0, 80), s: q.s.slice(0, 40), olek: 'laeb', alused: new Set(), nr: -1, hoitud: [], labi: 0, lahkusT: 0 }, q); liikmed.set(q.id, y); side.lisa(y.peer, y.s, q.id); side.utle('v', 'alus', q.id); if (seos) { side.utle(q.id, 'valmis', nr, Z.valimus(mang.S), Math.round(mang.S.me.x * 100) / 100, Math.round(mang.S.me.y * 100) / 100); liides('koosTeade', 'leitud', y); } muutus(); } return; }
      if (liik === 'lahkus') { const y = liikmed.get(q); if (y && q !== 'v') { eemalda(q); if (a[1] !== 'uus') liides('koosTeade', 'lahkus1', { nimi: y.nimi, klass: y.klass, tase: y.tase, miks: a[1] === 'lahkus' || a[1] === 'demo' ? 'lahkus' : 'kadus' }); } return; }
      if (liik === 'maailm') { const W = maailmaks(q); if (W && k.valik) { ootelW = W; k.valik.ala = W.id; muutus(); } else if (W) laeMaailm(W).catch(e => { vigane('maailm', e); lopeta('viga'); }); else kylaLopp(G.RPG_DEMO && onObj(q) && !Object.prototype.hasOwnProperty.call(R.maailm.alad, q.id) ? 'demo' : 'viga'); return; }
      if (liik === 'algseis') { if (seos && onObj(q) && q.nr === nr) { seos.votaAlgseis(q); const n = onObj(q.n) ? q.n : {}; for (const y of liikmed.values()) { if (y.id === 'v') { y.olek = 'koos'; continue; } if (Object.prototype.hasOwnProperty.call(n, y.id)) { y.labi = num(n[y.id]); if (y.nr < nr) y.nr = nr; y.olek = 'koos'; } const H = y.hoitud; y.hoitud = []; for (const e of H) if (e.nr === nr && e.n > y.labi && seos) seos.saab(e.liik, e.a, (kell() - e.t) / 1000 + e.vanus, y.id); } G.RPG_KUTSE = ''; sees = true; sea('koos'); } return; }
      if (liik === 'loos') { if (omalugu) omalugu.saab(a); return; }
      if (liik === 'lugu') { if (lugu && onObj(q)) { lugu.uuenda(q); try { if (R.yl && R.yl.uuenda) R.yl.uuenda(mang.K, mang); } catch (e) { vigane('lugu', e); } liides('uuenda'); } return; }
      if (liik === 'lahkun') {      // võõrustaja läks edasi. Kaasa minnakse omal soovil; langenu tõuseb võõrustaja kõrval, seega läheb alati
        const S = mang.S, valib = !!lugu && !!S && mang.olek === 'mang' && !(S.me && S.me.surnud) && !k.kaasas; seosLahti(); for (const y of liikmed.values()) y.olek = 'laeb'; if (valib) { ootelW = null; k.valik = { ala: typeof q === 'string' && Object.prototype.hasOwnProperty.call(R.maailm.alad, q) ? q : '', kes: z }; } sea('laeb'); liides('koosTeade', valib ? 'valik' : 'vahetub', z); return;
      }
      if (seos && (seos.valmis || liik === 'pilt')) seos.saab(liik, a, vanus, 'v'); return;      // enne algseisu öeldu on algseisus juba sees
    }
    if (liik === 'valmis') { z.nr = num(q); z.olek = z.nr === nr ? 'koos' : 'laeb'; if (voor && z.nr === nr && mang.S && mang.olek !== 'laeb') { z.valimus = Z.valimuseks(a[1]); z.tase = z.valimus.tase; z.x = num(a[2], mang.S.me.x); z.y = num(a[3], mang.S.me.y); z.olek = 'laeb'; z.ootab = kell(); proovi(); } return; }
    if (voor && liik === 'alus') { const y = liikmed.get(q); if (y) { y.alused.add(id); proovi(); } return; }
    if (liik === 'pilt') { if (seos && Array.isArray(q) && q[0] === nr && (voor ? z.olek === 'koos' : seos.valmis && z.nr === nr)) seos.saab(liik, a, vanus, id); return; }
    if (z.nr !== nr) { if (!voor && z.nr > nr && z.hoitud.length < 3000) z.hoitud.push({ liik, a, vanus, nr: z.nr, n: num((side.osaline(id) || {}).sees), t: kell() }); return; }      // vana ala jutt ei loe; kes jõudis uude alasse enne mind, selle jutt ootab
    if (voor) { if (seos && z.olek === 'koos') seos.saab(liik, a, vanus, id); return; } if (seos && seos.valmis) { if (num((side.osaline(id) || {}).sees) > z.labi) seos.saab(liik, a, vanus, id); } else if (z.hoitud.length < 3000) z.hoitud.push({ liik, a, vanus, nr: z.nr, n: num((side.osaline(id) || {}).sees), t: kell() });
  }
  const liikmeKiri = z => ({ id: z.id, p: z.peer, s: z.s, n: z.nimi, k: z.klass, w: z.valimus, i: z.isik, d: z.seade });
  const andmed = () => ({ nr, andmed: id => { const z = liikmed.get(id); return z && z.valimus ? { nimi: z.nimi, klass: z.klass, valimus: z.valimus, x: z.x, y: z.y } : null; }, tegu: (mis, id, v) => { const z = liikmed.get(id); if (!z) return; if (mis === 'tase') z.tase = v; liides('koosTeade', mis, mis === 'ese' ? { sober: z, ese: v } : z); } });
  const seosLahti = () => { const s = seos; seos = null; if (s) try { s.lahti(); } catch (e) { vigane('lahti', e); } };
  /* Võõrustaja: kes on laadinud ja kelle jaoks teised juba sõnumeid hoiavad, see saab algseisu ja on kohal */
  function proovi() {
    if (k.roll !== 'v' || !side || !mang.S || mang.olek === 'laeb') return; for (const z of liikmed.values()) {
      if (!z.ootab || z.nr !== nr) continue; if (kell() - z.ootab < Z.ALUS && [...liikmed.values()].some(y => y !== z && y.valimus && y.nr === nr && !z.alused.has(y.id) && side.vaikus(y.id) < Z.KADU)) continue; z.ootab = 0; z.olek = 'koos';
      if (!seos) seos = new Z.Seos(mang.S, side, 'v', andmed()); seos.lisa(z.id, { nimi: z.nimi, klass: z.klass, valimus: z.valimus, x: z.x, y: z.y }); side.suur(z.id, 'algseis', seos.algseis(z.id)); seos.tutvusta(z.id); sea('koos', ''); muutus(); liides('koosTeade', 'saabus', z);
    }
  }

  /* ---------- Maailm võõrustajalt külalistele ---------- */
  function saadaMaailm(kellele) {
    const S = mang.S, a = mang.ala, K = mang.K; if (!side || !tuntud().length || !S || !a || !K || mang.olek === 'laeb') return; if (!kellele) { seosLahti(); nr++; for (const z of liikmed.values()) { z.olek = 'laeb'; z.ootab = 0; } } else if (!nr) nr = 1;
    if (!kellele || !seos) luguS = Z.looJalg(K.edu); side.suur(kellele || '', 'maailm', { nr, id: a.id, seeme: a.seeme, raskus: S.raskus, kord: num(a._kord), sim: S.seeme, soit: S._soit ? Math.round(S._soit.t * 10) / 10 : 0, koht: { x: Math.round(S.me.x * 100) / 100, y: Math.round(S.me.y * 100) / 100 }, hulk: a.hulk || 1, edu: Z.looks(K.edu), ol: a.olendid }); if (!kohalolijad().length) sea('laeb');
  }
  const maailmaks = q => { if (!onObj(q) || !Object.prototype.hasOwnProperty.call(R.maailm.alad, q.id) || !Array.isArray(q.ol) || q.ol.length > 400 || !onObj(q.koht)) return null; return { nr: num(q.nr), id: q.id, seeme: num(q.seeme), raskus: Math.min(2, Math.max(0, Math.round(num(q.raskus)))), kord: num(q.kord), sim: num(q.sim), soit: Math.min(70, Math.max(0, num(q.soit))), saadud: kell(), koht: { x: num(q.koht.x), y: num(q.koht.y) }, hulk: Math.min(4, Math.max(1, Math.round(num(q.hulk, 1)))), edu: q.edu, ol: q.ol.filter(z => onObj(z) && Object.prototype.hasOwnProperty.call(R.koletised, z.t)).map(olendiks) }; };
  /* Võõrustaja koletise kirjest võtame ainult need väljad, mis ausas maailmas on, ja õiget liiki: taset ega tugevust ta ise öelda ei saa */
  const sonaks = v => (typeof v === 'string' ? v.replace(/[\u0000-\u001f<>&"\\]/g, '').slice(0, 60) : undefined), olendiks = z => ({ t: z.t, kari: num(z.kari) > 1 ? Math.min(4, num(z.kari)) : undefined, hulk: num(z.hulk) > 1 ? Math.min(2, num(z.hulk)) : undefined, x: num(z.x), y: num(z.y), suund: num(z.suund), eliit: num(z.eliit), grupp: typeof z.grupp === 'number' ? z.grupp : undefined, boss: z.boss ? 1 : undefined, nimi: sonaks(z.nimi) || '', meel: sonaks(z.meel), nid: sonaks(z.nid), annab: sonaks(z.annab), rada: Array.isArray(z.rada) ? z.rada.slice(0, 40).filter(p => Array.isArray(p) && isFinite(p[0]) && isFinite(p[1])).map(p => [num(p[0]), num(p[1])]) : undefined });
  async function laeMaailm(W) {
    ootel = W; if (laeb) return; laeb = true; const minu = kord;
    try {
      while (ootel && minu === kord) {
        if (mang.olek === 'lopp') { await new Promise(f => setTimeout(f, 250)); continue; }      // külaline loeb oma lõppu: uus paik ootab, kuni ta valmis saab
        W = ootel; ootel = null; nr = W.nr; seosLahti(); if (!mang.K) { const P = mang.profiil, i = P.kangelased.findIndex(q => q.id === valitud.id), K = P.kangelased[i]; if (!K || K.karm) { lopeta('viga'); return; } valitud = K; if (i > 0) { P.kangelased.splice(i, 1); P.kangelased.unshift(K); } K.viimati = Date.now(); mang.K = K; }      // profiilist id järgi: konto võis ootamise ajal kõik kangelased uutega asendada, siis läheks vanaga mängitu kaduma
        if (!lugu) { mang.salvesta(true); lugu = Z.kylalugu(mang.K, W.edu); } else lugu.uuenda(W.edu); sea('laeb'); let ok = false; for (let i = 0; i < 40 && !ok && minu === kord && !ootel; i++) { ok = await mang.mine(W.id, W.koht, { koos: W }); if (!ok) await new Promise(f => setTimeout(f, 250)); }
        if (minu !== kord) return; if (ootel) continue; if (!ok) { lopeta('viga'); return; } const v = liikmed.get('v'); if (!v) return;
        mang.S._soitAlgus = W.soit + (kell() - W.saadud) / 1000; if (R.yl && R.yl.uuenda) R.yl.uuenda(mang.K, mang); seos = new Z.Seos(mang.S, side, side.id, andmed()); seos.lisa('v', { nimi: v.nimi, klass: v.klass, valimus: v.valimus, x: W.koht.x, y: W.koht.y }); side.teata('valmis', W.nr, Z.valimus(mang.S), Math.round(mang.S.me.x * 100) / 100, Math.round(mang.S.me.y * 100) / 100);
      }
    } finally { laeb = false; if (ootel && minu !== kord) laeMaailm(ootel).catch(e => { vigane('maailm', e); lopeta('viga'); }); }      // vahepeal lõpetati ja liituti uuesti: uus maailm ootas selle laadimise lõppu
  }
  /* mang.mine kutsub: võõrustaja läheb teise paika ja sõbrad tulevad järele */
  k.lahkub = id => { if (k.roll !== 'v') return; if (side && tuntud().length) { side.teata('lahkun', String(id || '')); side.samm(true); for (const z of liikmed.values()) { z.olek = 'laeb'; z.ootab = 0; } } seosLahti(); };
  k.saabus = () => { infoT = -1e9; if (k.roll === 'v' && side) saadaMaailm(); };
  /* Kaasa minek ja külaskäigud. kaasas: mängija tahab alati ise kaasa minna */
  Object.defineProperty(k, 'kaasas', { get: () => !!((mang.profiil || {}).seaded || {}).kaasas, set: v => { const s = mang.profiil.seaded || (mang.profiil.seaded = {}); if (v) s.kaasas = 1; else delete s.kaasas; mang.salvesta(true); if (v && k.valik) k.kaasa(); muutus(); } });
  k.kaasa = () => { if (!k.valik) return false; const W = ootelW; k.valik = null; ootelW = null; muutus(); if (W) laeMaailm(W).catch(e => { vigane('maailm', e); lopeta('viga'); }); return true; };      // kui võõrustaja alles laadib, tuleb tema maailm kohe, kui see valmis on
  k.omasse = ala => { if (!lugu) return false; kylaLopp('ise', ala); return true; };
  /* Seltsilise juurde: tema maailma või sinna, kus ta ise külas on. Oma maailm jääb ette, kuni sealt vastatakse. */
  k.juurde = o1 => {
    const z = seltsklased().find(q => q.o === o1), koht = z && (z.w || z.o); if (!z || !mang.K || koht === minuO || (lugu && koht === kelle()) || laeb || (k.olek !== 'ootab' && k.olek !== 'koos' && k.olek !== 'katkes' && !(k.olek === 'laeb' && (seos || k.valik)))) return false;
    const p = loend().find(q => onObj(q.presence) && q.presence.o === koht && q.presence.r === 'v'); if (!p) return false; const s = seanss(p);
    if (lugu) { minek = o1; kylaLopp('ise'); return true; } lahti('omasse'); k.roll = 'k'; siht = s; valitud = mang.K; algus = kell(); uusSeanss(); sea('otsib', ''); kohal(loend()); return true;
  };

  /* ---------- Lõpp ---------- */
  let minek = '';      // külast teise sõbra juurde (tema märk): vahepeal käiakse korraks oma maailmas, et võõras paik ei jääks enda loo alla
  /* Maailm, kus praegu koos olin, läheb lahti: side, sõbrad ja võõra loo koopia. Seltskond (tuba, kood, info) jääb. Tagastab, kas olin külas. */
  function lahti(utle) {
    if (omalugu) omalugu.kohe(); const kylas = !!lugu, s = side; kord++; seosLahti(); side = null; if (s) { s.lahti(); if (utle) for (const ms of [0, 140, 320]) setTimeout(() => s.hyvasti(utle), ms); }
    ootel = ootelW = null; k.valik = null; nr = 0; liikmed.clear(); if (kylas) { const S = mang.S; if (S && S.synd.length && mang.jaga) mang.jaga(S.synd.splice(0)); lugu.lopp(); lugu = null; } return kylas;      // ootel sündmused enne, kui oma lugu on jälle ees: sõbra maailma boss ei tohi sinna jõuda
  }
  /* Külaskäik lõppes. Kes on seltskonnas juba sees ja kellega on veel keegi, see jääb seltskonda ja on nüüd ise oma maailma võõrustaja; muidu on koos mängimine läbi. */
  function kylaLopp(miks, ala) {
    const v = liikmed.get('v'), o1 = kelle(); if (miks === 'lahkus' || miks === 'kadus') for (const [s, z] of [...info]) if (z.o === o1 || (v && z.peer === v.peer)) info.delete(s);
    if (!tuba || !sees || !mang.K || miks === 'versioon' || miks === 'viga' || !seltsklased().length) { lopeta(miks === 'laks' ? 'lahkus' : miks); return; }
    const sober = v || k.sober, edasi = minek; minek = ''; const kylas = lahti(miks === 'laks' || miks === 'lahkus' ? '' : miks === 'kadus' ? 'kadus' : 'omasse'); valitud = null;
    k.roll = 'v'; siht = ''; tahti = 0; uusSeanss(); sea('ootab', miks === 'ise' || miks === 'laks' ? '' : miks); liides('koosTeade', 'omasse', { miks, sober, kylas }); if (kylas) koju(ala, edasi); mang.salvesta(true);
  }
  function lopeta(miks, vaikselt, kes) {
    const oli = k.olek; if (oli === 'ei' && !side && !tuba) { kord++; return; } const t = tuba, sober = kes || k.sober, mitu = tuntud().length; if (t && sees && miks !== 'kadus') seltsInfo(1); const kylas = lahti(['ise', 'versioon', 'sama', 'aken', 'kadus', 'viga', 'eiLeia', 'demo'].includes(miks) ? miks : ''); tuba = null; for (const f of lahtiF) try { f(); } catch (e) { /* juba kinni */ } lahtiF = []; info.clear(); seltsJ = ''; siht = minek = ''; sees = kutsuja = false; if (t) setTimeout(() => { try { const r = t.leave(); if (r && r.catch) r.catch(() => {}); } catch (e) { /* tuba on juba läinud */ } }, 520);
    const kood = k.roll === 'k' ? k.kood : ''; k.roll = ''; k.kood = ''; valitud = null;
    sea('ei', miks); if (!vaikselt) liides('koosTeade', 'lopp', { miks, sober, mitu, kylas, kood });
    if (kylas && !vaikselt) koju(); mang.salvesta(true);
  }
  function koju(ala, edasi) {      // külaline läheb tagasi oma maailma: kivi juurde, mille ta on ise üles leidnud, või sinna, kus ta viimati oli
    if (mang.K) { const K = mang.K, E = K.edu, kivi = !!ala && Array.isArray(E.teekivid) && E.teekivid.includes(ala), kuhu = kivi ? ala : R.maailm.jatkab(K); const proovi1 = n => { if (mang.K !== K || lugu) return; if (laeb) { setTimeout(() => proovi1(n), 250); return; } if (mang.olek === 'lopp') return;      /* loeb oma lõppu: sealt viib koju mang.parastLoppu */ mang.mine(kuhu, kivi ? 'teekivi' : null).then(ok => { if (!ok && n < 40) setTimeout(() => proovi1(n + 1), 250); else if (ok && edasi) k.juurde(edasi); }).catch(e => vigane('koju', e)); }; proovi1(0); }
  }
  k.omas = f => (lugu && R.yl && R.yl.omas ? R.yl.omas(lugu.K, lugu.oma, mang.ala ? mang.ala.id : '', f) : f());
  k.lopeta = () => lopeta('ise');
  k.katki = () => { if (k.olek !== 'ei') lopeta('ise', true); };

  /* ---------- Surm: tõused lähima sõbra kõrval ----------
     Kes on eemal (tema aken on teise all) või kelle ühendus just katkes, seisab maailmas edasi: kui kedagi lähemat ei ole, tõused seal, kus tema viimati oli. Muidu jääks langenu nupp lukku. */
  const lahim = () => { const S = mang.S; let b = null, bd = 1e9; if (S) for (const s of S.teised || []) { const d1 = Math.hypot(s.x - S.me.x, s.y - S.me.y) + (s.eemal ? 1e6 : 0); if (!s.surnud && d1 < bd) { bd = d1; b = s; } } return b; };
  /* Langemine maksab: iga järgmine kord sama võitluse ajal ootab kauem (Q.LANGEB). Kui sõber seisab langenu juures, läheb aeg kiiremini. Arvab langenu enda seade: teistele uut sõnumit vaja ei ole. */
  const langus = { n: 0, oota: 4, aeg: 0, t0: 0, tousis: -1e9, kaib: 0, abi: 0 };
  const languseSamm = () => {
    const S = mang.S, G = R.reeglid.LANGEB, t = kell(); if (!S || !(S.me.surnud > 0)) { if (langus.kaib) { langus.kaib = 0; langus.tousis = t; } return; }
    if (!langus.kaib) { langus.kaib = 1; langus.n = t - langus.tousis < G.vahe * 1000 ? langus.n + 1 : 1; langus.oota = G.oota(langus.n); langus.aeg = 0; langus.t0 = t; }
    langus.abi = (S.teised || []).some(s => !s.surnud && !s.eemal && Math.hypot(s.x - S.me.x, s.y - S.me.y) < G.ligi) ? 1 : 0; langus.aeg += Math.min(1, Math.max(0, t - langus.t0) / 1000) * (langus.abi ? G.abi : 1); langus.t0 = t;
  };
  k.saabTousta = () => { languseSamm(); const S = mang.S, s = k.olek === 'koos' || k.olek === 'katkes' ? lahim() : null, oota = Math.max(0, langus.oota - langus.aeg), z = s && liikmed.get(s.pid); return { saab: !!s && oota <= 0, oota: s ? oota : 0, molemad: !s, eemal: !!(s && s.eemal), kelle: z || null, abi: langus.abi, kord: langus.n }; };
  k.touse = () => {
    const S = mang.S, K = mang.K, q = k.saabTousta(); if (!S || !K || !S.me.surnud || !q.saab) return false; const s = lahim(), me = S.me, J = K.joogid || (K.joogid = {}); K.taaler = Math.max(0, K.taaler - Math.floor(K.taaler * .05)); J.elu = Math.max(num(J.elu), 3); J.vagi = Math.max(num(J.vagi), 1);
    Object.assign(me, { surnud: 0, st: {}, stt: {}, taast: {}, tegu: null, syst: null, vx: 0, vy: 0, poiked: S.A.poikeid, elu: me.eluMax * .6 }); me.vagi = Math.max(me.vagi, me.vagiMax * .5); S._anim(me, 'seis'); S.kohal(s.x + 1, s.y + .6); me.puutumatu = 2.5; S.fx({ k: 'sammas', x: me.x, y: me.y, h: 4, t: 1.1, varv: '#ffd27a' }); S._vaja = 1; mang.olek = 'mang'; mang.salvesta(true); return true;
  };

  /* ---------- Kaader ---------- */
  let sammuT = 0;
  k.samm = () => {
    if (omalugu) omalugu.samm(); languseSamm();
    /* mängu ei leitud: ka siis, kui võõrustaja leht on toas näha, aga ei vasta (telefon magab) */
    if (!tuba && !side) return; const t = kell(); if (k.roll === 'k' && !tuntud().length && (k.olek === 'otsib' || k.olek === 'avab') && t - algus > Z.OTSIB) { if (sees) kylaLopp('eiLeia'); else lopeta('eiLeia'); return; }
    /* võõrustaja ei vasta: ütle uuesti, kelle juurde tuled. Teade võis kaduda või jõuda kohale enne vanemat teadet, siis ei tea ta tulijast midagi */
    if (tuba && k.roll === 'k' && siht && !tuntud().length && k.olek === 'otsib') { if (!otsisT) otsisT = t; else if (t - otsisT > 1500) { otsisT = t; kohalolek(); } } else otsisT = 0;
    if (tuba && (sees || k.roll === 'v')) { const j = [mang.ala && mang.ala.id, mang.K && mang.K.tase, k.roll, !!lugu].join(); if (j !== infoJ || t - infoT > Z.INFO) { infoJ = j; infoT = t; seltsInfo(); seltsist(loend()); } if (uuestiT && t > uuestiT && !side && k.roll === 'v') { uuestiT = 0; kohal(loend()); } } if (!side) return;
    /* oma lehe seisak (pikk töö, telefoni hetk) ei ole teiste vaikus: muidu võtaksin kõik koletised endale ja mu vana seis jääks peale */
    if (sammuT && t - sammuT > 700) for (const q of side.osalised.values()) q.kuuldud = Math.min(t, q.kuuldud + t - sammuT - 700); sammuT = t;
    side.samm(seos ? seos.kiire() : true); if (side.viga) { lopeta(side.viga === 'not_permitted' ? 'luba' : 'viga'); return; } let kuuldav = 0, vait = 0;
    for (const z of [...liikmed.values()]) {
      const v = side ? side.vaikus(z.id) : 0; if (v > Z.LOPP || (k.roll === 'v' && !z.valimus && v > Z.TAGASI) || (v > Z.KADU && z.lahkusT && t - z.lahkusT > Z.LAKS)) { if (k.roll === 'v') eemalda(z.id, 'kadus'); else if (z.id === 'v') { kylaLopp('kadus'); return; } if (!side) return; continue; }
      if (v > Z.KADU) { vait++; if (seos && seos.valmis) seos.seaEemal(z.id, true); z.vait = 1; } else { if (v < 700 && z.vait) { z.vait = 0; if (seos) seos.seaEemal(z.id, false); } if (!z.vait) kuuldav++; }
    }
    if (seos && k.olek === 'koos' && !kuuldav) sea('katkes'); else if (seos && k.olek === 'katkes' && kuuldav) sea('koos'); if (k.roll === 'v') { proovi(); if (uuestiT && t > uuestiT) { uuestiT = 0; kohal(loend()); if (!side) return; } }
    if (k.roll === 'v' && seos && mang.K && t - luguT > Z.LUGU) { luguT = t; const s = Z.looJalg(mang.K.edu); if (!luguS) luguS = s; else if (s !== luguS && side.valja.filter(q => q.s < 0).length < 12 && (side.valja.length < 12 || t - luguA > 10000)) { luguS = s; luguA = t; side.suur('', 'lugu', Z.looks(mang.K.edu)); }      // magava sõbra kinnitamata sõnumid ei hoia lugu teiste eest kinni; talle ei kuhju neid üle ühe kümne sekundi kohta
    }
    if (lugu && mang.K && mang.K !== lugu.K) { const e = lugu.K.edu; lugu.lopp(); lugu = Z.kylalugu(mang.K, e); }      // konto vahetas kangelase objekti: külalise lugu peab ka seal kõrval olema
  };
  /* Leht läks peitu (teine rakendus, teine kaart, aken teise all): brauser peatab mängu. Koletised läheksid tardu, sellepärast saavad sõbrad need kohe endale. */
  const peidus = () => !!(d && d.hidden), peida = () => { if (seos && side && !seos.eemal) { seos.ara(); seos.eemal = true; side.saadetud = -1e9; side.samm(true); } };
  /* Maailm selles aknas seisab, aga side käib edasi: teised näevad, et mängija on eemal, külaline saab liituda ka siis, kui võõrustaja aken on teise all, ja külaskäik ei lõpe vaikuse pärast. */
  let taust = null; const taustLahti = () => { if (taust) { taust(); taust = null; } }, taustas = () => { if (!peidus() || k.olek === 'ei') { taustLahti(); return; } try { k.samm(0); peida(); } catch (e) { vigane('taust', e); } };
  const nahtavus = () => { if (peidus()) { peida(); if (!taust && k.olek !== 'ei') taust = (o.taust || Z.taust)(taustas); } else { taustLahti(); if (seos && side && seos.eemal) { seos.eemal = false; for (const q of side.osalised.values()) q.kuuldud = kell(); side.teata('tagasi'); } } }; if (d && d.addEventListener) d.addEventListener('visibilitychange', nahtavus);
  k.havita = () => { taustLahti(); if (d && d.removeEventListener) d.removeEventListener('visibilitychange', nahtavus); k.katki(); if (omalugu) omalugu.havita(); };
  k._dbg = () => ({ info, siht, minuO, tuba, side, seos, nr, lugu, laeb, liikmed });
  return k;
};
if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(typeof window !== 'undefined' ? window : globalThis);
