/* Tehtud skriptiga rpg/inglise/tolge.js failist demo/rpg/mang.js. Ära muuda käsitsi. */
'use strict';
/* Taevaraud: juhtkood. Ühendab simulatsiooni, mootori, heli, liidese, loodi, loo ja maailma.
   mang = R.mang.loo(konteiner, env, { lahku }); env.disk hoiab profiili seadmes. Leping: rpg/LEPING.md, jaotis 12.

   mang.samm(dt)       iga kaader
   mang.olek           'laeb' | 'avaleht' | 'mang' | 'surm' | 'lopp'
   mang.lahkumas()     leht peidetakse või mängust minnakse: salvesta
   mang.havita()       kõik kinni
   mang.konto          salvestus Claude'i kontole (konto.js); seade jääb esmaseks
   mang.koos           kahekesi koos mängimine (koos-mang.js); null, kui faili ei ole
   mang.vead           püütud vead (testid nõuavad, et see oleks tühi) */
(function (G) {
const R = G.RPG = G.RPG || {};
const PUUDU = { heli: { ui() {}, sees() {}, syndmus() {}, muusika() {}, taust() {}, samm() {} } };
const PYSIVAD = ['yhis', 'pinnad1', 'pinnad2', 'seinad1', 'seinad2', 'n_jupp'];      // jäävad videomällu ka piirkonna vahetusel

/* ---------- Profiil: vana, vigane või puuduv salvestus ei tee mängu katki ---------- */
const KOOD = 9;      // kes seisu viimati kirjutas: vana leht (kuni 1.28) jätab selle välja ära, 1.29 kirjutab 2, 1.31–1.34 kirjutab 3, 1.35–1.37 kirjutab 4, 1.38–1.46 kirjutab 5, 1.47–1.48 kirjutab 6, 1.49–1.50 kirjutab 7, 1.51 kirjutab 8; siis võtame tema ära visatud asjad varust (L.varust)
function loeProfiil(toores) {
  const P = { v: 1, kangelased: [], aidakast: [], ootel: [], marked: {}, tooraine: { raud: 0, kiri: 0, hing: 0, taevas: 0 }, koodeks: {}, seaded: {}, malestussein: [], pood: {}, konto: {} };
  let q = null; try { q = toores && typeof toores === 'object' && toores.v === 1 ? R.koopia(toores) : null; } catch (e) { q = null; } const enne = q && R.konto ? R.konto.rasid(q) : null;
  if (q) for (const k in P) if (q[k] && typeof q[k] === typeof P[k] && Array.isArray(q[k]) === Array.isArray(P[k])) P[k] = q[k];
  const obj = v => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
  P.kangelased = P.kangelased.filter(K => K && typeof K === 'object' && !Array.isArray(K)).slice(0, R.konto ? R.konto.KOHTI : 6).map(K => {
    try {
      K.edu = obj(K.edu); if (R.reeglid.paranda) K = R.reeglid.paranda(K); if (!K) return null; const E = K.edu = obj(K.edu);      // tundmatu klassiga kangelast ei saa mängida
      if (R.yl && R.yl.paranda) R.yl.paranda(K); if (R.koju) R.koju.paranda(E);
      for (const k of ['lipud', 'yl', 'tapetud', 'bossid', 'kaidud']) E[k] = obj(E[k]); for (const k of ['teekivid', 'nimed', 'loetud']) E[k] = Array.isArray(E[k]) ? E[k].filter(q => typeof q === 'string') : []; if (typeof E.seeme !== 'number') delete E.seeme; return K;
    } catch (e) { return null; }
  }).filter(Boolean);
  let tagasi = 0; const varu = P.seaded.varu, varu3 = P.seaded.varu3, varu4 = P.seaded.varu4, varu5 = P.seaded.varu5, varu6 = P.seaded.varu6, varu7 = P.seaded.varu7, varu8 = P.seaded.varu8, varu9 = P.seaded.varu9; delete P.seaded.varu; delete P.seaded.varu3; delete P.seaded.varu4; delete P.seaded.varu5; delete P.seaded.varu6; delete P.seaded.varu7; delete P.seaded.varu8; delete P.seaded.varu9; try { if (q && q.kood !== KOOD && R.loot && R.loot.varust) { if (varu && !(q.kood >= 2)) tagasi = R.loot.varust(P, varu); if (varu3 && !(q.kood >= 3)) tagasi += R.loot.varust(P, varu3, 2); if (varu4 && !(q.kood >= 4)) tagasi += R.loot.varust(P, varu4, 3); if (varu5 && !(q.kood >= 5)) tagasi += R.loot.varust(P, varu5, 4); if (varu6 && !(q.kood >= 6)) tagasi += R.loot.varust(P, varu6, 5); if (varu7 && !(q.kood >= 7)) tagasi += R.loot.varust(P, varu7, 6); if (varu8 && !(q.kood >= 8)) tagasi += R.loot.varust(P, varu8, 7); if (varu9) tagasi += R.loot.varust(P, varu9, 8); } } catch (e) { /* varu on vigane */ }
  try { if (R.loot && R.loot.kontrolliP) R.loot.kontrolliP(P); } catch (e) { P.aidakast = []; }
  if (G.RPG_TESTIJA) P.seaded.vana = P.seaded.testija = 1;      // testija link (demo/js/f6-taevaraud.js)
  if (G.RPG_VANAD && G.RPG_VANAK) {      // veebi DEMO: kes mängis enne DEMO-t, jääb täisversiooni omanikuks (vt demo/js/f6-taevaraud.js)
    for (const K of P.kangelased) if (G.RPG_VANAK(K)) K.edu.vana = 1; if (P.seaded.vana || P.kangelased.some(K => K.edu.vana)) { P.seaded.vana = 1; for (const K of P.kangelased) K.edu.vana = 1; }
  }
  if (R.konto) { P.konto = R.konto.paranda(P.konto); if (enne && !tagasi) R.konto.parast(P, enne); } return P;      // tagasi pandud asjad on muudatus: konto saab uue versiooni
}

/* ---------- Abiekraan, kui brauser 3D-graafikat ei anna ----------
   o = { teade, katkes, ise, lahku(), uuesti() }. teade = brauseri enda põhjendus: kuvatõmmiselt on siis näha, milles asi. katkes = graafika kadus mängu ajal.
   ise = proovib ka ise uuesti: 1,5 s järel ja siis kolm minutit iga 10 s tagant. Chrome hoiab pärast kokkujooksmist 3D-d kinni kaks minutit või kuni brauseri taaskäivitamiseni. */
function brauser() {
  const u = (G.navigator && G.navigator.userAgent) || '', B = [['Claude', 'Claude'], ['Edg', 'Edge'], ['OPR', 'Opera'], ['SamsungBrowser', 'Samsung'], ['FxiOS', 'Firefox'], ['Firefox', 'Firefox'], ['CriOS', 'Chrome'], ['Chrome', 'Chrome'], ['Version', 'Safari']]; let n = 'unknown browser';
  for (const [k, s] of B) { const m = new RegExp(k + '\\/(\\d+)').exec(u); if (m) { n = s + ' ' + m[1]; break; } } return n + ', ' + (/iPhone|iPad/.test(u) ? 'iOS' : /Android/.test(u) ? 'Android' : /Windows/.test(u) ? 'Windows' : /Mac OS/.test(u) ? 'Mac' : /CrOS/.test(u) ? 'ChromeOS' : 'Linux');
}
function graafikaAbi(kont, o) {
  const tel = !!(G.matchMedia && G.matchMedia('(pointer: coarse)').matches), el = (t, css, sisu) => { const e = document.createElement(t); e.style.cssText = css; if (typeof sisu === 'string') e.textContent = sisu; return e; };
  const alus = el('div', 'position:absolute;inset:0;z-index:999;overflow:auto;touch-action:pan-y;display:flex;padding:24px;background:' + (o.katkes ? 'rgba(7,9,10,.94)' : '#07090a') + ';color:#d9cdb4;font:400 16px/1.5 Georgia,serif'), k = el('div', 'margin:auto;max-width:520px;width:100%'); alus.className = 'rpg-abi'; alus.setAttribute('role', 'alertdialog'); alus.setAttribute('aria-label', '3D graphics do not work');
  k.appendChild(el('h2', 'margin:0 0 8px;font:600 23px/1.25 Georgia,serif;color:#f0e2c0', o.katkes ? '3D graphics stopped' : '3D graphics did not start'));
  k.appendChild(el('p', 'margin:0 0 14px', (o.katkes ? 'The browser took 3D graphics away from the game.' : 'The browser did not give the game 3D graphics (WebGL2).') + ' Your saved heroes are not affected. Press “Try again”. If that does not help:'));
  const l = el('ol', 'margin:0 0 18px;padding-left:22px'); for (const s of tel ? ['Close the browser or app completely and open it again.', 'Update the browser and the phone’s software.', 'Open the game in another browser or on a computer.'] : [/^(Chrome|Edge) /.test(brauser()) ? 'Type ' + (/^Edge/.test(brauser()) ? 'edge' : 'chrome') + '://restart in the address bar and press Enter. The browser restarts and opens the same pages. Save unfinished work on other pages first.' : 'Close all browser windows and open the browser again. If the graphics crashed, the browser keeps them switched off until it restarts.', 'Look for “System” in the browser settings: graphics acceleration must be on.', 'Open the game in another browser: Chrome, Edge or Firefox.']) l.appendChild(el('li', 'margin:0 0 6px;-webkit-user-select:text;user-select:text;overflow-wrap:anywhere', s)); k.appendChild(l);      // aadressi saab kopeerida; lingina ei lase brauser seda lehelt avada
  const r = el('div', 'display:flex;flex-wrap:wrap;gap:10px;margin:0 0 16px'), nupp = (t, pea, f) => { const b = el('button', 'min-height:44px;padding:10px 20px;border-radius:4px;cursor:pointer;font:600 16px/1.2 Georgia,serif;border:1px solid ' + (pea ? '#c89b4a' : '#5b4c33') + ';background:' + (pea ? '#4a3517' : '#1b1711') + ';color:#f0e2c0', t); b.type = 'button'; b.addEventListener('click', f); r.appendChild(b); return b; };
  const olek = el('p', 'margin:0 0 12px;min-height:24px;color:#e0b464', ''); olek.setAttribute('role', 'status'); let aeg = null, kordi = 0; const peata = () => { if (aeg) clearTimeout(aeg); aeg = null; }, proovi = ise => { let ok = false; try { ok = R.mootor.toetatud(true); } catch (e) { /* ei saa */ } if (ok) { peata(); if (o.uuesti) o.uuesti(); } else if (!ise) olek.textContent = 'The browser does not give 3D graphics yet. Follow the first tip.'; return ok; };
  if (o.uuesti) nupp('Try again', 1, () => proovi(false)); if (o.lahku) nupp('Back to the menu', 0, () => o.lahku()); k.appendChild(r); k.appendChild(olek);
  const pohjus = String(o.teade || '').replace(/\s+/g, ' ').trim().slice(0, 260); k.appendChild(el('p', 'margin:0;font:400 13px/1.45 system-ui,sans-serif;color:#9a8f78;-webkit-user-select:text;user-select:text;overflow-wrap:anywhere', 'For troubleshooting: ' + (R.versioon ? 'game version ' + R.versioon.nr + '. ' : '') + brauser() + (pohjus ? '. ' + pohjus : '')));
  alus.appendChild(k); kont.appendChild(alus); const ootan = () => { aeg = setTimeout(() => { aeg = null; if (!proovi(true) && ++kordi < 18) ootan(); }, kordi ? 10000 : 1500); }; if (o.uuesti && o.ise) ootan();
  return { el: alus, kinni() { peata(); alus.remove(); } };
}

let mootorita = 0;                        // mitu korda järjest mootor ei käivitunud
R.mang = R.mang || {};
R.mang.loeProfiil = loeProfiil;
R.mang.loo = (kont, env, o) => {
  if (!R.vari || (!G.RPG_DEMO && (!R.maailm.alad.sadam || !R.maailm.alad.valvemagi)) || !R.loot.baasid.koot5 || !R.loot.nimega.kirstunael || !R.koletised.kandja || !R.loot.nimega.ellisall || !R.loot.nimega.moldripoll || !R.koletised.ukseta) throw new Error('This page is older than the game files.');      // vana avatud leht laeb uued failid oma vana loendi järgi
  o = o || {};
  const disk = env && env.disk || { load: () => null, save() {} };
  const mang = { profiil: loeProfiil(disk.load()), K: null, S: null, ala: null, M: null, H: null, L: null, olek: 'laeb', vead: [], paus: false, kont, aeg: 0, suum: 0 };
  const uusKeel = (mang.profiil.seaded.keel || 'et') !== R.keel; if (uusKeel) mang.profiil.seaded.keel = R.keel;      // seadetes on see keel, milles viimati mängiti
  let elus = true, seis = 0, salvAeg = 0, must = false, vahetus = 0, pinge = 0, kaamX = 0, kaamY = 0, juhtX = 0, juhtY = 0, vaadeK = 0, kaadriJrk = 0, pakidAlal = [];
  const viga = (kus, e) => { mang.vead.push(kus + ': ' + (e && e.message || e)); if (mang.vead.length < 20 && G.console) console.error('Taevaraud, ' + kus, e); };
  const ohutu = (kus, f, d) => { try { return f(); } catch (e) { viga(kus, e); return d; } };

  /* ---------- Osad ---------- */
  /* Heli. Mängul on seadetes oma lülitid. Demolehe helinupp loeb ainult siis, kui mängija neid veel puutunud ei ole, ja siis näitavad seda ka lülitid
     (varem oli mäng vait, kuigi seadetes seisis „Heli: sees", ja heli tuli alles välja ja sisse lülitades). */
  { const s = mang.profiil.seaded; if (env && env.sfx && !env.sfx.get() && typeof s.heli !== 'boolean' && typeof s.muusika !== 'boolean') s.heli = s.muusika = false; }
  const H = mang.H = ohutu('heli', () => (R.heli && R.heli.loo ? R.heli.loo({ sees: mang.profiil.seaded.heli !== false || mang.profiil.seaded.muusika !== false }) : null)) || PUUDU.heli;
  /* Ilma 3D-graafikata (või kui mootor ei käivitu) jääb mängust alles ainult abiekraan. */
  const graafikata = (teade, ise) => { const a = graafikaAbi(kont, { teade, ise, lahku: o.lahku, uuesti: o.uuesti }); mang.samm = () => {}; mang.lahkumas = () => {}; mang.havita = () => a.kinni(); mang.olek = 'toetuseta'; return mang; };
  if (!ohutu('mootor', () => R.mootor && R.mootor.toetatud(true), false)) return graafikata(ohutu('mootor', () => R.mootor.teade(), ''), true);
  let M = null; try { M = mang.M = R.mootor.loo(kont, { kvaliteet: mang.profiil.seaded.kvaliteet || 'auto', veri: mang.profiil.seaded.veri, varin: mang.profiil.seaded.varin }); mootorita = 0; }
  catch (e) { mang.vead.push('mootor: ' + (e && e.message || e)); if (G.console) console.warn('Taevaraud, mootor', e); for (const c of kont.querySelectorAll('canvas.rpg-maailm')) c.remove(); return graafikata(String(e && e.message || e), ++mootorita < 3); }      // ise proovib uuesti kuni kaks korda, edasi ainult nupust
  const seaded = () => mang.profiil.seaded, VOITLUS = { leebe: .67, tava: 1, karm: 1.35 };      // seade „Võitlus": kangelase saadud kahju kordaja

  /* ---------- Salvestus ---------- */
  let konto = null, koos = null;                                          // enne liidest ja ilma failideta konto.js ja koos-mang.js neid ei ole
  mang.salvesta = kohe => { must = true; if (kohe) { kirjuta(); if (konto) konto.varsti(); } };
  function kirjuta() { if (!must) return; must = false; salvAeg = 0; if (mang.K && mang.olek === 'mang') mang.K.viimati = Date.now(); ohutu('salvestus', () => { const q = R.koopia(mang.profiil); q.kood = KOOD; if (R.loot && R.loot.varu) { q.seaded.varu = R.loot.varu(q); q.seaded.varu3 = R.loot.varu(q, 2); q.seaded.varu4 = R.loot.varu(q, 3); q.seaded.varu5 = R.loot.varu(q, 4); q.seaded.varu6 = R.loot.varu(q, 5); q.seaded.varu7 = R.loot.varu(q, 6); q.seaded.varu8 = R.loot.varu(q, 7); q.seaded.varu9 = R.loot.varu(q, 8); } disk.save(q); }); }
  mang.lahkumas = () => { must = true; if (konto) ohutu('konto', () => konto.enne()); kirjuta(); if (konto) ohutu('konto', () => konto.kohe()); };
  if (uusKeel) mang.salvesta(true);                                       // menüüst või lingilt teises keeles avatud: jääb meelde ka siis, kui mäng kohe suletakse
  /* Teine keel: seis salvestatakse, moodulid laetakse uuesti (f6-taevaraud.js) ja mäng algab avalehelt */
  if (o.keelde) mang.keelde = k => { if (k === R.keel || !elus) return; seaded().keel = k; mang.lahkumas(); o.keelde(k); };

  /* ---------- Kaamera ---------- */
  function suumiVaikimisi() {
    const w = kont.clientWidth || 390, h = kont.clientHeight || 712, k = Math.sqrt(w * h) / 560;       // telefonis 1, arvutis kuni 1,6
    return Math.max(.92, Math.min(1.6, k)) * (mang.suum || 1);
  }
  function kaamera(dt, kohe) {
    const S = mang.S; if (!S) return; const me = S.me, s = S.sisend || {}, k = kohe ? 1 : 1 - Math.exp(-dt * 7); let q = kohe ? 1 : 1 - Math.exp(-dt * 2.2);
    let tx = 0, ty = 0; if (s.siht && !mang.L.puude) { tx = (s.siht.x - me.x) * .16; ty = (s.siht.y - me.y) * .16; const d = Math.hypot(tx, ty); if (d > 1.6) { tx *= 1.6 / d; ty *= 1.6 / d; } } else { tx = (s.vx || 0) * 1.1; ty = (s.vy || 0) * 1.1; }
    // bossivõitluses nihkub pilt bossi poole, aga kangelane ei lähe servale liiga lähedale
    const b = S.boss; if (b && !b.surnud && !b.peidus && b.arkvel) { const dx = b.x - me.x, dy = b.y - me.y, su = suumiVaikimisi(), w = (kont.clientWidth || 390) * (mang.L.pysti ? .29 : .17), h = (kont.clientHeight || 712) * (mang.L.pysti ? .2 : .24), pea = Math.max(26, Math.min(84, (b.korgus || 1.75) * (b.m || 1) * 17)); if (dx * dx + dy * dy < 400) { const X = Math.max(-w, Math.min(w, (dx + dy) * (mang.L.pysti ? 20 : 16) * su)) / (32 * su), Y = Math.max(-h, Math.min(h, (dx - dy) * 8 * su - pea * su)) / (16 * su); tx += (X + Y) / 2; ty += (X - Y) / 2; } }
    // vestluse ajal näitab kaamera mõlemat rääkijat akna kohal (mang.vaade: keskpunkt ja osa ekraani kõrgusest ülalt)
    const V = mang.vaade; vaadeK += ((V ? 1 : 0) - vaadeK) * (kohe ? 1 : 1 - Math.exp(-dt * 4)); if (V) { const D = (kont.clientHeight || 712) * (.5 - V.osa) / (32 * suumiVaikimisi()); tx = V.x - me.x + D; ty = V.y - me.y - D; q = 1 - Math.exp(-dt * 4.5); }
    juhtX += (tx - juhtX) * q; juhtY += (ty - juhtY) * q; kaamX += (me.x - kaamX) * k; kaamY += (me.y - kaamY) * k;
    // püstises telefonis on nupud all, seega on kangelane keskkohast veidi kõrgemal
    const puust = mang.L.pysti ? 1.15 : 0; M.kaamera.x = kaamX + juhtX + puust; M.kaamera.y = kaamY + juhtY - puust; M.kaamera.suum = suumiVaikimisi() * (1 + .09 * vaadeK);
  }

  /* ---------- Piirkonna vahetus ---------- */
  /* Kaaslased, keda kantav ese kutsub (R.eri[id].pakid): pildid koos kangelasega, et keegi ei ilmuks nähtamatuna */
  const eriPakid = K => { const v = []; for (const m of ohutu('eri', () => R.loot.koik(K), null) || []) if (m[0] === 'eri') { const x = R.eri && R.eri[m[1]]; if (x && x.pakid) v.push(...x.pakid(m.slice(2))); } return v; };
  const kangelasePakid = K => { const q = ohutu('kunst', () => R.reeglid.kunst && R.reeglid.kunst(K), null), o = K.osk || {}; return (q ? R.reeglid.pakid(q.kunst, q.kihid) : ['k_' + K.klass + '_1']).concat(o.jahikoer ? 'a_koer' : [], o.hingekutse ? 'a_hing' : [], eriPakid(K)); };
  /* Kes tuli mängu pärast laadimist (esemete abilised, kutsutud koletised, hundiks muutumine), selle pildid laeme siis juurde */
  let puuduT = 0, puuduN = 0; const puuduolevad = dt => { const S = mang.S, uued = []; puuduT += dt; if (puuduT < .25 && S.olendid.length === puuduN) return; puuduT = 0; puuduN = S.olendid.length; for (const o of S.olendid) for (const p of [o.muundus && o.muundus.kunst].concat(R.reeglid.pakid(o.kunst || o.t, o.kihid))) if (p && !pakidAlal.includes(p) && !uued.includes(p)) uued.push(p); if (uued.length) { pakidAlal = pakidAlal.concat(uued); M.lae(uued).catch(e => viga('pakk', e)); } };
  const alaTunnus = id => (R.maailm.alad && R.maailm.alad[id]) || {}, MA = R.maailm, kodu = id => MA.kodu(id).id;      // kodu: selle saare küla, kus paik id on
  function alaSeeme(K, id) { const E = K.edu; if (alaTunnus(id).sees || id === 'kaev') return (Math.random() * 4294967295) >>> 0; if (!E.seeme) E.seeme = (R.rasi(String(K.id) + K.nimi) ^ (Math.random() * 4294967295)) >>> 0; return (R.rasi(id) ^ E.seeme) >>> 0; }
  const hetk = () => new Promise(r => setTimeout(r, 0));

  /* Kaardi pilt ja kangelase suured pildid laetakse ette siis, kui mäng juba käib: kaart ja kott avanevad kohe terava pildiga */
  let etteT = 0; const ette = () => { clearTimeout(etteT); etteT = setTimeout(() => { const L = mang.L; if (elus && L) ohutu('liides', () => { if (L.pakid2) L.pakid2(); Promise.resolve(L.kaardiPakk && L.kaardiPakk(mang.ala ? MA.saar(mang.ala.id) : 1)).then(() => L.lai && L.lavaEtte && L.lavaEtte()).catch(() => 0); }); }, 3500); };
  mang.mine = async (id, koht, lisa) => {
    const K = mang.K; if (!K || vahetus || !elus) return false; lisa = lisa || {}; const W = lisa.koos || null; if (koos && koos.kylas && !W) { if (koos.valik && koos.valik.ala === id) koos.kaasa(); else ohutu('liides', () => mang.L.koosTeade('valjub', { ala: id })); return false; }      // külast viib tee oma maailma või võõrustaja järel
    vahetus = 1; if (koos && !W) koos.lahkub(id); let J = lisa.jaetud || null; const Z = R.koju; koju = null; if (K.edu.nael && K.edu.nael.ala === id && !lisa.nael) { delete K.edu.nael; jaetud = null; }      // tuli ise jala tagasi: nael tuleb maast välja
    mang.olek = 'laeb'; const L = mang.L; ohutu('liides', () => { L.sulge(); L.laeb(0, lisa.tekst || (alaTunnus(id).nimi || '') + (id === 'kaev' && K.edu.kaev && K.edu.kaev.korrus > 1 ? ', ' + R.jrk(K.edu.kaev.korrus, 'floor') : ''), { ala: id, vihje: lisa.vihje }); }); ohutu('heli', () => H.muusika('laadimine', 0)); await hetk(); await hetk();
    try {
      if (!W) MA.saabus(K, id);      // enne ala tegemist: sellest sõltuvad teisel saarel tasemed; külas loeb võõrustaja oma
      const raskus = W ? W.raskus : MA.raskus(K, id), eelmine = mang.ala && mang.ala.id, kord = W ? W.kord : (K.edu.kord && K.edu.kord[id]) || 0; if (!W) ohutu('kaev', () => R.kaev.enne(K, id, eelmine));
      const hulk = W ? W.hulk : koos && koos.kaib && mang.S ? mang.S.hulk : 1, vaja = Object.assign({ seeme: W ? W.seeme : alaSeeme(K, id), raskus, kord, kust: eelmine, koht, hulk }, lisa.ala); let ala = J ? J.ala : null, kanda = null;
      const V = J || W || lisa.nael ? null : malu.find(q => q.K === K && q.ala.id === id); if (V && !Z.tyhi(V.S, (Date.now() - V.aeg) / 1000)) {      // siin käidi hiljuti (koju.js, „Viimased paigad jäävad meelde")
        const o = Object.assign({}, V.ala._tee, { raskus, hulk }), uus = R.maailm.tee(id, Object.assign({ K }, o)); uus._tee = o; uus._jalg = Z.jalg(uus); const sihid = ohutu('yl', () => R.yl.aktiivsed(K).map(q => q.etapp.siht), []) || [];
        if (raskus === V.ala._tee.raskus && hulk === V.ala._tee.hulk && !V.S.me.surnud && Z.sama(V.ala._jalg, uus._jalg) && !Z.otsas(V.S, uus, sihid)) { J = V; ala = V.ala; } else { ala = uus; kanda = V; } ala.nahtud = V.nahtud;
      }
      if (!ala) { ala = R.maailm.tee(id, Object.assign({ K }, vaja)); ala._tee = vaja; ala._jalg = Z.jalg(ala); if (W) ala._voor = 1; } if (lisa.jaetud) ala.nahtud = J.nahtud; ala._kord = ala._tee ? ala._tee.kord : kord; if (W) R.koos.vastased(ala, W.ol);
      const pakid = [...new Set(PYSIVAD.concat(ohutu('pakid', () => R.maailm.pakid(id, ala), []) || [], kangelasePakid(K), ala.npc && ala.npc.length ? ala.npc.map(MA.npcPakk) : []))];
      const vanad = pakidAlal.filter(p => !pakid.includes(p)); if (vanad.length) M.vabasta(vanad); pakidAlal = pakid;
      await M.lae(pakid, k => ohutu('liides', () => L.laeb(typeof k === 'number' ? k * .94 : 0))); if (!elus) return false;
      const nahtud0 = M.nahtud; await M.ala(ala); if (!elus) return false; if (W && !(koos && koos.kylas)) { vahetus = 0; return false; }      // külaskäik lõppes laadimise ajal: võõras paik ei tohi enda lukku jõuda
      ohutu('liides', () => L.paigapilt && L.paigapilt.ette(ala));      // paiga kaart maalitakse kohe, kui seade on piisavalt kiire: siis avaneb kaart valmis pildiga
                                // laadimisekraan kaob alles siis, kui maa on joonistatud
      const S = J ? J.S : R.sim.loo({ K, ala, seeme: W ? W.sim : (Math.random() * 4294967295) >>> 0, raskus, needus: id === 'kaev' ? ohutu('kaev', () => R.kaev.sim(K), null) : null }); if (id === 'kaev') ohutu('kaev', () => R.kaev.kangelasele(S, K)); S.leebe = VOITLUS[seaded().voitlus] || 1; if (J) jatka(S, !lisa.jaetud); if (kanda) Z.kanna(S, kanda.S); for (const n of ala.npc || []) if (n.kunst) { const o = S.olendid.find(z => z.npc === n.id); if (o) o.kunst = n.kunst; }      // elanik, kes kasutab koletise pilte
      const p = lisa.nael || leiaKoht(ala, koht, eelmine); if (p) { S.me.x = p.x; S.me.y = p.y; if (S.kohal) S.kohal(p.x, p.y); } if (lisa.nael && !J) { R.koju.puhasta(S, lisa.nael); S.me.puutumatu = 2.5; }
      malu = malu.filter(q => q.K === K && q.ala.id !== id); if (mang.S && mang.S !== S && mang.K === K && eelmine !== id && Z.meelde(mang.ala)) malu.push({ K, ala: mang.ala, S: mang.S, nahtud: nahtud0, aeg: Date.now() }); malu = malu.slice(-Z.MALU);
      mang.ala = ala; mang.S = S; K.edu.ala = id; if (koht === 'teekivi' || !K.edu.teekivid) K.edu.teekivid = K.edu.teekivid || []; seis = 0; juhtX = juhtY = 0; kaamX = S.me.x; kaamY = S.me.y; kaamera(0, true);
      ohutu('liides', () => L.laeb(1)); mang.olek = 'mang'; vahetus = 0;
      jaga([{ k: 'saabus', ala: id, nimi: ala.nimi, kust: eelmine, esimene: !(K.edu.kaidud && K.edu.kaidud[id]) }]); (K.edu.kaidud || (K.edu.kaidud = {}))[id] = 1;
      ohutu('heli', () => { H.taust(ala.taustaheli || ala.muusika || id); H.muusika(ala.muusika || id, 0); }); mang.salvesta(true); mang.kaevKysib = id === 'kaev' && !W; ette(); if (koos && !W) koos.saabus(); return true;
    } catch (e) { vahetus = 0; viga('piirkond ' + id, e); mang.olek = mang.S ? 'mang' : 'avaleht'; ohutu('liides', () => mang.L.teade && mang.L.teade('You cannot go there right now.', { liik: 'ei' })); if (koos && !W && mang.S) ohutu('koos', () => koos.saabus()); if (!mang.S && id !== 'kyla') return mang.mine(id === kodu(id) ? 'kyla' : kodu(id)); return false; }
  };
  /* Naela juurde tagasi: sama simulatsioon läheb edasi. Vahepeal vahetatud varustus, tase ja oskused loetakse uuesti; elu on täis nagu igal pool mujal, kuhu jõutakse. */
  function jatka(S, rahu) { const me = S.me; if (rahu) { S.rahune(); for (let i = S.maas.length - 1; i >= 0; i--) if (S.maas[i].vork) S.maas.splice(i, 1); } Object.assign(S.sisend, { vx: 0, vy: 0, siht: null, lyo: false, osk: -1, poige: false, jook: null }); S.synd.length = 0; S.uuenda(); me.elu = me.eluMax; me.vagi = Math.max(me.vagi, me.vagiMax * (mang.K.klass === 'sulane' ? .5 : 1)); me.puutumatu = Math.max(me.puutumatu || 0, 2.5); }

  /* ---------- Koju ja tagasi (reeglid ja tekstid: koju.js) ---------- */
  let malu = [];      // viimased paigad { K, ala, S, nahtud, aeg }: trepist tagasi tulles on kõik sama (reeglid: koju.js)
  let koju = null, jaetud = null;      // koju = käiv kuulamine { suund, kuhu, t, kestus, x, y, elu, nr }; jaetud = { K, ala, S, nahtud }: ala, kuhu nael jäi, täpselt sellisena nagu see oli
  mang.kojuSeis = () => koju;
  mang.koju = () => {
    const S = mang.S, K = mang.K, L = mang.L; if (!R.koju || !S || !K || mang.olek !== 'mang' || vahetus || S.me.surnud) return false; if (koju) { kojuKatki('ise'); return false; }
    const q = R.koju.seis(mang); if (!q.suund) return false; if (!q.ok) { ohutu('liides', () => { L.heli('ei'); L.teade(q.miks, { liik: 'ei' }); }); return false; }
    const alga = () => { if (mang.S !== S || mang.olek !== 'mang' || vahetus || koju || S.me.surnud || !R.koju.seis(mang).ok) return; S.peatu(); const me = S.me; koju = { suund: q.suund, saar: MA.saar(mang.ala.id), kuhu: q.kuhu, t: 0, kestus: R.koju.KESTUS[q.suund], x: me.x, y: me.y, elu: me.elu, nr: 0 }; jaga([{ k: 'koju', olek: 'algas', suund: q.suund, saar: koju.saar, x: me.x, y: me.y }]); };
    if (q.kysi) L.kysi(q.kysi.nimi, q.kysi.tekst, 'Home', alga); else alga(); return true;
  };
  const kojuKatki = miks => { const k = koju; koju = null; if (!k) return; const t = mang.ala ? R.koju.miks(mang.ala.id, k.suund, miks) : ''; jaga([{ k: 'koju', olek: 'katkes', suund: k.suund, saar: k.saar, miks, x: k.x, y: k.y }]); if (t) ohutu('liides', () => mang.L.teade(t, { liik: 'ei', kestus: 1900 })); };
  function kojuSamm(dt) {
    const S = mang.S, k = koju, me = S.me, miks = R.koju.katkes(k, S) || (k.suund === 'koju' && S.boss && !S.boss.surnud ? 'boss' : ''); if (miks) { kojuKatki(miks); return; }
    k.elu = me.elu; k.t += dt; const nr = k.t > 1.75 ? 2 : k.t > .45 ? 1 : 0; if (nr > k.nr) { k.nr = nr; jaga([{ k: 'koju', olek: 'hyyd', nr, suund: k.suund, saar: k.saar, x: me.x, y: me.y }]); } if (k.t < k.kestus) return;
    koju = null; jaga([{ k: 'koju', olek: 'valmis', suund: k.suund, saar: k.saar, x: me.x, y: me.y }]); (k.suund === 'koju' ? viiKoju() : viiTagasi()).catch(e => viga('koju', e));
  }
  async function viiKoju() {
    const K = mang.K, E = K.edu, S = mang.S, vana = [E.nael, jaetud], n = R.koju.nael(mang.ala, S); if (n) { E.nael = n; jaetud = { K, ala: mang.ala, S, nahtud: M.nahtud }; }      // kaevus nael ei pea: eelmine jääb alles
    if (await mang.mine(kodu(mang.ala.id), 'koju')) jaga([{ k: 'koju', olek: 'saabus', suund: 'koju', kuhu: n ? alaTunnus(n.ala).nimi || '' : '', x: mang.S.me.x, y: mang.S.me.y }]); else if (mang.K === K) { jaetud = vana[1]; if (vana[0]) E.nael = vana[0]; else delete E.nael; }
  }
  async function viiTagasi() {
    const K = mang.K, E = K.edu, n = E.nael; if (!n) return; const uusAsi = J => ((R.lugu && R.lugu.paigutus) || []).some(q => q.hiljem && q.ala === J.ala.id && MA.kehtib(q.kui, K) && !J.ala.obj.some(o => o.id === q.id)); const J = jaetud && jaetud.K === K && jaetud.ala.id === n.ala && !uusAsi(jaetud) ? jaetud : null;
    if (await mang.mine(n.ala, null, { nael: n, jaetud: J, ala: { seeme: n.seeme } }) && mang.K === K) { delete E.nael; jaetud = null; mang.salvesta(true); jaga([{ k: 'koju', olek: 'saabus', suund: 'tagasi', x: mang.S.me.x, y: mang.S.me.y }]); }
  }

  function leiaKoht(ala, koht, kust) {
    if (koht && typeof koht === 'object') return koht;
    if (koht && ala.kohad && ala.kohad[koht]) return ala.kohad[koht];
    if (koht) { const q = (ala.obj || []).concat(ala.valjad || []).find(z => z.id === koht || z.p === koht); if (q) return { x: q.x + (q.tx || .9), y: q.y - (q.ty || .9) }; }
    if (kust) { const v = (ala.valjad || []).find(z => z.ala === kust); if (v && v.sx != null) return { x: v.sx, y: v.sy }; if (v && ala.kohad && ala.kohad['uks_' + kust]) return ala.kohad['uks_' + kust]; }
    return null;                                                       // simulatsioon paneb kangelase ala.algus kohale
  }

  /* ---------- Sündmused: üks ja sama jada läheb kõigile ---------- */
  function jaga(Q) {
    const K = mang.K, S = mang.S, L = mang.L;
    for (const e of Q) {
      if (e.k === 'ala' && K && !(koos && koos.kylas) && ohutu('ala', () => eiLahku(valjapaas(e), K), false)) continue;      // enne kõiki teisi: lukus väljapääs ei tee uksehäält
      if (e.k === 'hyyti' && !e.ok && ohutu('nimi', () => kutsutakse(e.nimi, S), false)) e.jah = 1;
      if (e.k === 'peatus') seis = Math.max(seis, Math.min(.12, e.t || .05));
      ohutu('mootor', () => M.syndmus(e, S)); ohutu('heli', () => H.syndmus(e, S)); if (e.sober) continue; ohutu('liides', () => L.syndmus(e));      // sober: teise mängija tegu, siin ainult pilt ja heli
      if (!K) continue;
      const mal = ohutu('loot', () => R.loot && R.loot.syndmus && R.loot.syndmus(K, e, S)); if (mal && mal.length) { for (const q of mal) ohutu('liides', () => L.syndmus({ k: 'malestus', ese: q.ese, osa: q.osa })); ohutu('sim', () => S && S.uuenda()); mang.salvesta(); }
      const yl = ohutu('ülesanded', () => R.yl && R.yl.syndmus && R.yl.syndmus(K, e, mang)); if (yl && yl.length) { for (const q of yl) ohutu('liides', () => L.syndmus(Object.assign({ k: 'yl' }, q))); mang.salvesta(); }
      const f = TEGU[e.k]; if (f) ohutu('sündmus ' + e.k, () => f(e, K, S, L));
    }
  }
  let teel = null;      // väljapääs, mille juures avanes jutt
  const valjapaas = e => (e.valja && typeof e.valja === 'object' ? e.valja : ((mang.ala && mang.ala.valjad) || []).find(z => z.id === e.valja));
  /* Väljapääs, mis läbi ei lase: lukus (v.lukus on põhjus, avab R.maailm.lahti) või avaneb minemise asemel jutt (esimene kord paati astudes) */
  const eiLahku = (v, K) => { if (!v || !v.ala) return false; if (v.lukus && !MA.lahti(K, v.ala)) { ohutu('liides', () => { mang.L.heli('ei'); mang.L.teade(v.lukus, { liik: 'ei', kestus: 3600 }); }); return true; } const jutt = !!(R.yl && R.yl.lahkub && R.yl.lahkub(K, v, mang)); if (jutt) teel = v; return jutt; };
  /* Bossi nimi, mida kõik teavad (L.bossid[id].kutsutakse): hüüda tohib, aga see ei murra midagi ega tee teda ka vihaseks */
  const kutsutakse = (nimi, S) => { const b = S && S.boss, q = b && R.lugu && R.lugu.bossid && R.lugu.bossid[b.t]; return !!(q && q.kutsutakse) && String(nimi || '').trim().toLowerCase() === String(q.kutsutakse).toLowerCase(); };
  const TEGU = {
    minusurm(e, K, S, L) {
      K.edu.surmad = (+K.edu.surmad || 0) + 1; kirjuta(); if (K.karm) { mang.profiil.malestussein.unshift({ nimi: K.nimi, klass: K.klass, tase: K.tase, kus: mang.ala && mang.ala.nimi, ala: mang.ala && mang.ala.id, kelle: e.nimi || e.t || '' }); mang.profiil.malestussein.length = Math.min(40, mang.profiil.malestussein.length); mang.profiil.kangelased = mang.profiil.kangelased.filter(q => q !== K); if (konto) konto.kadus(K.id); }
      koju = null; mang.olek = 'surm'; ohutu('heli', () => H.muusika('surm', 0)); mang.salvesta(true);
    },
    objekt(e, K, S, L) {
      if (koos && koos.kylas && (e.tegu === 'kasuta' || e.tegu === 'mine' || e.p === 'teekivi' || /^teekivi/.test(e.id || '')) && e.p !== 'aidakast' && !(e.andmed && e.andmed.ava)) return e.tegu === 'kasuta' && e.p !== 'teekivi' ? L.koosTeade('lugu') : L.koosTeade('valjub', { ala: mang.ala.id });
      if (e.tegu === 'raagi') return mang.raagi(e.npc || (e.andmed && e.andmed.npc) || e.id);
      if (e.tegu === 'loe') { const kiri = e.kiri || (e.andmed && e.andmed.kiri); if (kiri) { if (!K.edu.loetud.includes(kiri)) K.edu.loetud.push(kiri); L.ava('kiri', { id: kiri, nimi: e.silt }) || L.ava('raamat', { kiri }); mang.salvesta(); } return; }
      if (e.tegu === 'mine') { const a = e.andmed || {}; if (a.ala) mang.mine(a.ala, a.koht); return; }
      if (e.p === 'teekivi' || e.id === 'teekivi' || /^teekivi/.test(e.id || '')) { const id = mang.ala.id; if (!K.edu.teekivid.includes(id)) { K.edu.teekivid.push(id); jaga([{ k: 'teekivi', ala: id }]); } mang.salvesta(true); if (!e.esimene) L.ava('kaart', { teekivi: 1 }); }
      if (e.p === 'aidakast' || (e.andmed && e.andmed.ava === 'aidakast')) L.ava('aidakast');
    },
    ala(e, K, S) { const v = valjapaas(e); if (v && v.ala) mang.mine(v.ala, v.koht, MA.saar(v.ala) !== MA.saar(mang.ala.id) && R.lugu && R.lugu.paadiLause ? { vihje: R.lugu.paadiLause(K, v.ala) } : undefined); },
    tase() { mang.salvesta(true); }, boss(e) { mang.salvesta(true); if (e.id === 'vanapaike' && (e.jark === -1 || e.surnud)) if (koos && koos.kylas) omaLopp = { K: mang.K, t: 2.6 }; else setTimeout(() => { if (elus && mang.olek === 'mang') { mang.olek = 'lopp'; } }, 2600); },
    korjas(e) { if ((e.mark || e.tooraine) && R.loot && R.loot.korjatud) R.loot.korjatud(mang.profiil, e); mang.salvesta(); if (konto && e.ese && e.ese.h >= 3) konto.varsti(3000); }, hyyti() { mang.salvesta(); }, objektiSeis() { mang.salvesta(); }
  };
  mang.jaga = jaga;
  /* Külaline teeb viimase otsuse ise, oma loos: f töötab ajal, mil K.edu on tema enda oma. Lõpp tuleb, kui tema enda ülesanne seda ootab; kes on parasjagu surnud või laadib, sellel hiljem. */
  mang.tais = o.tais;      // veebi DEMO: laeb täisversiooni, kui kontolt tuli vana mängija kangelane
  mang.omas = f => (koos && koos.kylas ? koos.omas(f) : f()); let omaLopp = null;
  const omaLopuni = dt => { const q = omaLopp; if (q.K !== mang.K) { omaLopp = null; return; } if (mang.olek !== 'mang' || vahetus || (q.t -= dt) > 0) return; omaLopp = null; if (mang.omas(() => R.yl.kehtib(mang.K, { yl: 'paike', etapp: 'otsus', ei: ['lopp'] }))) mang.olek = 'lopp'; };
  /* Tegu mine: 'ala' või 'ala:koht' (vestluse aknast). Kui seda paika ei ole, viib tee sinna, kuhu läks väljapääs, mille juures jutt avanes */
  mang.teele = t => { const [a, k] = String(t || '').split(':'), v = teel; teel = null; return MA.alad[a] && MA.EHITA && MA.EHITA[a] ? mang.mine(a, k) : v ? mang.mine(v.ala, v.koht) : Promise.resolve(false); };

  /* ---------- Liidese soovid ---------- */
  mang.uus = v => {
    if (koos) koos.katki();
    const K = R.reeglid.uusKangelane({ nimi: String(v.nimi || '').trim().slice(0, 20), klass: v.klass, karm: v.karm ? 1 : 0 }); if (v.raskus) K.raskus = v.raskus;
    ohutu('algvarustus', () => { if (R.loot && R.loot.algvarustus) R.loot.algvarustus(K, mang.profiil); else if (R.loot && !K.varustus.relv) { const l = { sulane: 'koot', kytt: 'vibu', noid: 'sau' }[K.klass], e = R.loot.tee({ tase: 1, h: 0, liik: l, klass: K.klass, rnd: R.juhus(K.id + 'a') }); if (e) K.varustus.relv = e; } });
    K.viimati = Date.now(); mang.profiil.kangelased.unshift(K); mang.K = K; ohutu('ülesanded', () => R.yl && R.yl.algus && R.yl.algus(K)); mang.salvesta(true); mang.mine('rand', 'algus'); return K;
  };
  /* Proovilink: valmis kangelane, kelle esimene saar on läbi (rpg/proov.js). Teised kangelased jäävad alles; loetakse sama teed pidi nagu salvestus */
  mang.proov = (klass, nimi, ptk) => {
    if (mang.profiil.kangelased.length >= (R.konto ? R.konto.KOHTI : 6)) return null; if (koos) koos.katki(); const K = R.proov && loeProfiil({ v: 1, kangelased: [R.proov.tee(klass, nimi, undefined, ptk)] }).kangelased[0]; if (!K) return null;
    K.viimati = Date.now(); mang.profiil.kangelased.unshift(K); mang.K = K; mang.salvesta(true); if (ptk >= 7) mang.mine('sadam', 'kai'); else mang.mine('kyla', 'sild'); return K;
  };
  mang.vali = i => { const K = mang.profiil.kangelased[i]; if (koos) koos.katki(); if (!K || (konto && konto.enneMangu(K.id, () => mang.vali(mang.profiil.kangelased.findIndex(q => q.id === K.id))))) return; K.viimati = Date.now(); mang.profiil.kangelased.splice(i, 1); mang.profiil.kangelased.unshift(K); mang.K = K; mang.mine(MA.jatkab(K), null); };
  mang.kustuta = i => { const K = mang.profiil.kangelased[i]; if (!K) return; mang.profiil.kangelased.splice(i, 1); if (konto) konto.kadus(K.id); mang.salvesta(true); };
  mang.raagi = npc => { if (!npc) return; if (koos) koos.raagib(npc); mang.L.ava('dialoog', { npc }); };
  mang.muutus = () => { const S = mang.S; if (S) { ohutu('sim', () => S.uuenda()); const uued = kangelasePakid(mang.K).filter(p => !pakidAlal.includes(p)); if (uued.length) { pakidAlal = pakidAlal.concat(uued); M.lae(uued).catch(e => viga('pakk', e)); } } mang.salvesta(); };
  mang.elusta = () => { const K = mang.K, S = mang.S; if (!K || (koos && koos.kylas)) return; if (K.karm) return mang.avalehele(); K.taaler = Math.max(0, K.taaler - Math.floor(K.taaler * .05)); if (S && S.arka) ohutu('sim', () => S.arka()); mang.mine(kodu(K.edu.ala), null); };
  mang.avalehele = () => { if (koos) koos.katki(); if (konto) ohutu('konto', () => { konto.enne(); konto.varsti(1000); }); must = true; kirjuta(); if (mang.L.kaardidKinni) mang.L.kaardidKinni(true); mang.L.sulge(); koju = null; mang.K = null; mang.S = null; mang.ala = null; mang.olek = 'avaleht'; ohutu('heli', () => { H.taust('avaleht'); H.muusika('avaleht', 0); }); };
  mang.lahku = () => { mang.lahkumas(); if (o.lahku) o.lahku(); };
  mang.hyya = nimi => { const r = mang.S && mang.S.hyya ? mang.S.hyya(nimi) : { ok: false }; return r; };
  mang.seade = (k, v) => {
    if (k === 'heli') { if (env && env.sfx) env.sfx.set(!!v); ohutu('heli', () => H.sees(!!v)); } else if (k === 'muusika') ohutu('heli', () => (H.muusikaSees ? H.muusikaSees(!!v) : 0));
    else if (k === 'voitlus') { if (mang.S) mang.S.leebe = VOITLUS[v] || 1; } else if (k === 'kvaliteet') ohutu('mootor', () => { const p = M.kvaliteet && M.kvaliteet(v); if (p && p.catch) p.catch(e => viga('kvaliteet', e)); }); else if (k === 'veri' || k === 'varin') ohutu('mootor', () => { if (M.seade) M.seade(k, v); else M[k] = v; }); mang.salvesta();
  };
  /* Lõpp: 'sulge' | 'anna' | 'ytle' (nimi mängija kirjutatud). Tagastab { ok, tekst }. saar 2: teise saare lõpp 'mata' | 'jata' | 'kutsu' (sõna on vaja ainult siis, kui kangelane seda esimesel saarel ei öelnud); vastus: 'vale' | 'parast'.
     „kutsu“ annab tagasi nime, mille lõpp „anna“ ära võttis; seda saab valida ka hiljem, pärast „mata“ või „jata“. */
  mang.lopp = (valik, nimi, saar) => mang.omas(() => lopuotsus(valik, nimi, saar));
  const lopuotsus = (valik, nimi, saar) => {
    const K = mang.K, E = K.edu; E.lipud = E.lipud || {};
    if (saar === 2) {
      if (!E.lipud.lopp || !R.lugu.lopud2[valik] || (E.lipud.lopp2 && valik !== 'kutsu')) return { ok: false }; if (valik === 'kutsu' && !E.lipud.lopp_ytle) { const v = R.lugu.nimeVastus2(nimi); if (v !== 'oige') return { ok: false, vastus: v }; }
      if (valik === 'kutsu' && E.lipud.lopp === 'anna' && E.antudNimi) { K.nimi = E.antudNimi; E.lipud.nimi_tagasi = 1; }
      E.lipud.lopp2 = valik; E.lipud['lopp2_' + valik] = 1; mang.profiil.koodeks.lopud = Object.assign({}, mang.profiil.koodeks.lopud, { [valik]: 1 }); ohutu('ülesanded', () => R.yl.tee(K, { lipp: 'lopp2_' + valik }, mang)); mang.salvesta(true); return { ok: true };
    }
    if (valik === 'ytle') { const oige = ohutu('lugu', () => R.lugu && R.lugu.nimeKontroll && R.lugu.nimeKontroll(nimi), false); if (!oige) return { ok: false }; }
    E.lipud.lopp = valik; E.lipud['lopp_' + valik] = 1; mang.profiil.koodeks.lopud = Object.assign({}, mang.profiil.koodeks.lopud, { [valik]: 1 });
    if (valik === 'anna') { E.antudNimi = K.nimi; K.nimi = ''; mang.profiil.koodeks.kellegiMantel = 1; }
    ohutu('ülesanded', () => R.yl && R.yl.tee && R.yl.tee(K, { lipp: 'lopp_' + valik }, mang)); mang.salvesta(true); return { ok: true };
  };
  /* Viimase bossi saak läheb kaasa ka siis, kui mängija seda ise korjata ei jõudnud. */
  mang.parastLoppu = () => { if (mang.S && mang.K) ohutu('loot', () => { const S = mang.S; if (!R.loot.kogu) return; const v = S.maas.filter(q => q.vork); S.maas = S.maas.filter(q => !q.vork); if (S.koos) for (const q of S.maas) if (q.jagan) S.koos.eseOtsas(q); R.loot.kogu(mang.profiil, mang.K, S.maas); S.maas = v; });      /* sõprade maha pandud esemed jäävad neile */ mang.olek = 'mang'; if (koos && koos.kylas) { mang.salvesta(true); return; }      /* külaline jääb sõbra juurde: kui see on juba edasi läinud, tuleb uus paik kohe */ mang.mine(kodu(mang.K ? mang.K.edu.ala : ''), null); };

  /* ---------- Muusika pinge: kui palju vaenlasi on kallal ---------- */
  function muusika(dt) {
    const S = mang.S; if (!S || mang.olek !== 'mang') return; let n = 0, boss = 0; for (const q of S.olendid) if (q.kes === 'kuri' && !q.surnud && q.arkvel !== 0 && Math.abs(q.x - S.me.x) < 12 && Math.abs(q.y - S.me.y) < 12) { n += q.eliit ? 2 : 1; if (q.eliit === 3) boss = 1; }
    const siht = boss ? 1 : Math.min(.85, n / 7); pinge += (siht - pinge) * (1 - Math.exp(-dt * (siht > pinge ? 1.6 : .35))); H.muusika(boss ? 'boss' : mang.ala.muusika || mang.ala.id, pinge);
  }

  /* ---------- Kaader ---------- */
  let abi = null;                       // abiekraan, kui graafika kadus ja ei ole nelja sekundiga tagasi tulnud
  mang.samm = dt => {
    if (!elus) return; dt = Math.min(.05, Math.max(0, dt)); mang.aeg += dt; const S = mang.S, L = mang.L, K = mang.K, kadu = M.kadunud();      // kuni pilti ei ole, seisab ka võitlus
    if (kadu > 4 && !abi) { mang.salvesta(true); abi = graafikaAbi(kont, { katkes: true, ise: !K, lahku: o.lahku, uuesti: o.uuesti }); } else if (!kadu && abi) { abi.kinni(); abi = null; }
    if (koos) ohutu('koos', () => koos.samm(dt)); if (omaLopp) ohutu('oma-lopp', () => omaLopuni(dt)); const yhes = !!koos && koos.kaib;      // koos mängides ei seisa maailm ka siis, kui aken on lahti või kangelane langes
    if (S && K && mang.S === S && (mang.olek === 'mang' || (yhes && mang.olek === 'surm')) && (!L.avatud || yhes) && !mang.paus && !kadu) {
      K.aeg = (K.aeg || 0) + dt;
      if (seis > 0) seis -= dt; else ohutu('simulatsioon', () => { for (let k = 0, n = Math.max(1, Math.ceil(dt * 30 - .001)); k < n; k++) S.samm(dt / n); });
      if (S.synd.length) jaga(S.synd.splice(0)); if (mang.S === S && koju && mang.olek === 'mang') kojuSamm(dt); if (mang.S === S) kaamera(dt);
      salvAeg += dt; if (salvAeg > 20) { must = true; kirjuta(); }
    } else { if (S && S.synd.length) jaga(S.synd.splice(0)); if (S && mang.S === S && mang.vaade && mang.olek === 'mang') kaamera(dt); }
    // Põhjatu kaev küsib mälestust kohe, kui laadimisekraan on kadunud; kuni see on andmata, küsib uuesti
    if (mang.kaevKysib && mang.olek === 'mang' && K && !L.avatud) { const v = ohutu('kaev', () => R.kaev.pakub(K), null); if (v) L.ava('needus', { valikud: v }); else mang.kaevKysib = false; }
    // paneeli all seisab maailm: telefonis joonistame harva, et aku kestaks
    if (S && mang.olek === 'mang') puuduolevad(dt);
    kaadriJrk++; if (mang.olek === 'mang' || mang.olek === 'surm') { const vahe = L.avatud && !L.lai ? (mang.vaade ? 2 : 12) : 1; if (kaadriJrk % vahe === 0) ohutu('mootor', () => M.kaader(L.avatud ? dt * .5 : dt, mang.S)); }
    ohutu('liides', () => L.samm(dt)); ohutu('heli', () => { muusika(dt); H.samm(dt, mang.S); });
  };

  const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => ohutu('mootor', () => M.suurus())) : null; if (ro) ro.observe(kont);
  mang.havita = () => { if (!elus) return; if (koos) ohutu('koos', () => koos.havita()); mang.lahkumas(); elus = false; if (abi) abi.kinni(); if (konto) konto.havita(); if (ro) ro.disconnect(); ohutu('liides', () => mang.L.havita()); ohutu('mootor', () => M.havita()); ohutu('heli', () => H.havita && H.havita()); };

  /* ---------- Algus ---------- */
  mang.L = R.liides.loo(kont, mang); ohutu('heli', () => { if (seaded().muusika === false && H.muusikaSees) H.muusikaSees(false); if (seaded().heli === false) H.sees(false); });      // selles järjekorras: kui mõlemad on väljas, ei ärka helimasin hetkekski
  konto = mang.konto = ohutu('konto', () => (R.konto && R.konto.loo ? R.konto.loo(mang, { loeProfiil, disk, salvesta() { must = true; kirjuta(); } }) : null));
  if (G.RPG_TESTIJA) mang.salvesta(true);      // märk jääb seadmesse ka siis, kui testija lahkub kohe avalehelt
  koos = mang.koos = ohutu('koos', () => (R.koos && R.koos.loo && R.koos.olemas() ? R.koos.loo(mang, { viga }) : null)) || null;
  mang.valmis = (async () => { ohutu('liides', () => mang.L.laeb(0, 'Taevaraud')); await M.lae(['yhis', 'avapilt'], k => ohutu('liides', () => mang.L.laeb(typeof k === 'number' ? k : 0))).catch(e => viga('laadimine', e)); if (elus && mang.L.kaardiPildid) await Promise.race([Promise.resolve().then(() => mang.L.kaardiPildid()).catch(() => null), new Promise(ok => setTimeout(ok, 6000))]);      /* avalehe taust on kaart: aeglase võrguga ilmub see hiljem */ if (elus) { mang.olek = 'avaleht'; ohutu('heli', () => { H.taust('avaleht'); H.muusika('avaleht', 0); }); } })();
  return mang;
};
if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(typeof window !== 'undefined' ? window : globalThis);
