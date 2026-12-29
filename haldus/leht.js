'use strict';
/* Haldus: kõik, mis lehel rebane.tech toimub, ühes kohas. Andmed tulevad pärast omaniku sisselogimist, siin failides neid ei ole.
   Realtime Database projektis rebane-projektid: teated, pildid, loendur, uudised, juhtimine, statistika, vead/<päev>/<id> {v, leht, seade, n, aeg}, vigu/<päev> (õigused: database.rules.json).
   Firestore samas projektis (töölaud /projektid/): siit ainult loeme ligipääsutaotlusi ja agentide seisu.
   Vaated on failides teated.js, tervis.js, seo.js (graafikud seo-vaated.js), juhtimine.js, nadal.js ja mang.js; siin on vaade „Täna“, menüü ja sisselogimine. */
const REEGLID = { ajal: 90, kinni: 365, vead: 30 }; // otsustatud teade kustub 90, iga teade 365 ja lehe viga 30 päeva pärast (nii lubab ka privaatsuse leht)
const MENYY = [['tana', 'Täna'], ['teated', 'Teated'], ['tervis', 'Tervis'], ['seo', 'SEO'], ['juhtimine', 'Juhtimine']];
let taotlused = [], agendid = [], lahkud = [], koikMuudatused = false, koikOotel = false;

/* ---------- Täna ---------- */
/** Asjad, mis vajavad omanikku: [vaade või aadress, ikoon, värv, pealkiri, selgitus]. */
function ootel() {
  const R = [], T = taotlused.filter(t => t.seis === 'ootab'), G = agendid.filter(a => a.seis === 'ootab' && Date.now() - a.t < 2 * PAEV), U = pead().filter(t => t.seis === 'uus'), P = teated.filter(ootabVastust), H = andmeteSeis().filter(a => a.viga || a.vana), V = vearead().filter(v => v.t > Date.now() - PAEV), L = avalik.lehed?.katki || [], X = (avalik.teenused || []).filter(t => t.s === 'v'), kinni = Object.keys(juht.kinni || {}), nimi = k => KOIK.find(x => x[0] === k)?.[1] || k;
  if (L.length) R.push(['tervis', 'rist', 'pun', L.length === 1 ? `${lehenimi(L[0])} ei avane` : `${L.length} lehte ei avane`, L.length === 1 ? 'Kontrollitud ' + vanus(avalik.aeg) : L.slice(0, 3).map(lehenimi).join(', ')]);
  if (avalik.avaldus && !avalik.avaldus.kaib && avalik.avaldus.ok !== 'success') R.push(['tervis', 'rist', 'pun', 'Viimane avaldamine ei õnnestunud', vanus(avalik.avaldus.t)]);
  if (V.length) R.push(['tervis', 'rist', 'pun', V.length === 1 ? veanimi(V[0].v) : `${V.length} viga külastajatel`, `${[...V[0].lehed].slice(0, 2).join(', ')}, viimati ${vanus(V[0].t)}`]);
  if (X.length) R.push(['tervis', 'rist', 'pun', X.length === 1 ? `${X[0].nimi}: teenus ei vasta` : `${X.length} teenust ei vasta`, X.length === 1 ? X[0].kus : X.slice(0, 3).map(x => x.nimi).join(', ')]);
  if (T.length) R.push(['/projektid/', 'inimene', 'sin', `${mitu(T.length, 'inimene soovib', 'inimest soovib')} ligipääsu`, 'Luba või keeldu projektide töölaual']);
  if (U.length) R.push(['teated', 'teated', '', mitu(U.length, 'teade ootab', 'teadet ootab'), `Vanim saabus ${vanus(Math.min(...U.map(t => t.t)))}`]);
  if (P.length) R.push(['teated', 'kiri', '', mitu(P.length, 'inimene ootab vastust', 'inimest ootab vastust'), P.slice(0, 2).map(t => lehenimi(t.leht)).join(', ')]);
  if (G.length) R.push(['/projektid/', 'hoia', 'sin', mitu(G.length, 'agent ootab sind', 'agenti ootab sind'), G.slice(0, 2).map(a => a.nimi || a.repo || 'Nimeta vestlus').join(', ')]);
  if (H.length) R.push(['tervis', 'tervis', 'kol', H.length === 1 ? `${H[0].nimi}: ${H[0].viga ? 'allikas ei vasta' : 'andmed hilinevad'}` : `${H.length} andmeosa hilineb`, H.length === 1 ? H[0].jutt : H.slice(0, 3).map(h => h.nimi).join(', ')]);
  if (stat && Date.now() - stat.aeg > 2 * PAEV) R.push(['seo', 'seo', 'kol', 'SEO arvud hilinevad', `Viimati uuenesid ${vanus(stat.aeg)}`]);
  if (kinni.length) R.push(['juhtimine', 'juhtimine', 'kol', `${kinni.slice(0, 2).map(nimi).join(', ')}${kinni.length > 2 ? ` ja veel ${kinni.length - 2}` : ''}: kinni`, 'Külastajad seda praegu ei näe']);
  if (teadeSees()) R.push(['juhtimine', 'teade', 'kol', 'Teade külastajatele on väljas', juht.teade.et]); return R;
}
VAATED.tana = () => {
  const R = ootel(), O = [], W = avalik.ootel || [], A = andmeteSeis(), algus = new Date().setHours(0, 0, 0, 0), M = avalik.muudatused || [], tana = M.filter(m => m.t >= algus), nahtud = (tana.length ? tana : M).slice(0, koikMuudatused ? 40 : 5);
  const halvad = A.filter(a => a.viga || a.vana).length; if (A.length) O.push(['Andmed', `${A.filter(a => a.korras).length} osa ${A.length}-st on värsked`, !halvad]);
  if (avalik.lehed) O.push(['Lehed', `${avalik.lehed.n - avalik.lehed.katki.length} lehte ${avalik.lehed.n}-st avaneb`, !avalik.lehed.katki.length]); if (avalik.avaldus) O.push(['Avaldamine', avalik.avaldus.kaib ? 'käib praegu' : `viimati ${vanus(avalik.avaldus.t)}`, avalik.avaldus.kaib || avalik.avaldus.ok === 'success']);
  const T = agendid.filter(a => a.seis === 'toos' && Date.now() - a.t < 6e5); if (agendid.length) O.push(['Agendid', T.length ? `${T.length} töötab praegu` : 'praegu keegi ei tööta', true]); O.push(['Teated', `täna ${teated.filter(t => t.t >= algus).length}, kokku ${teated.length}`, !pead().some(t => t.seis === 'uus')]);
  return { pealkiri: 'Täna', jutt: R.length ? `${mitu(R.length, 'asi ootab', 'asja ootab')} sind.` : avalik.aeg ? 'Kõik on korras.' : 'Kontrollin …', html: `<div class="veerud"><div>
    ${R.length ? `<section class="kaart"><h2>Vaata üle</h2>${R.map(([k, i, v, p, s]) => `<a class="r" href="${k[0] === '/' ? k : '#' + k}"><span class="ring ${v}">${ik(i)}</span><div><b>${esc(p)}</b><small>${esc(s)}</small></div>${ik('nool', 18)}</a>`).join('')}</section>` : avalik.aeg ? tyhi('Midagi ei oota sind.') : ''}
    <section class="kaart"><h2>Ülevaade</h2>${O.map(([n, j, ok]) => `<div class="r"><div><b>${n}</b><small>${esc(j)}</small></div>${markus(ok ? 'ok' : 'hil', ok ? 'Korras' : 'Vaata üle')}</div>`).join('')}</section></div><div>
    ${W.length ? `<section class="kaart"><div class="pr"><h2>Ootab kinnitust</h2><small>${mitu(W.length, 'muudatus', 'muudatust')}</small></div><p class="mut">Valmis, aga lehel veel ei ole. Kopeeri lause ja saada see vestlusesse, kus muudatus tehti.</p>${W.slice(0, koikOotel ? 40 : 4).map(w => `<div class="r"><div><b>${esc(w.m)}</b><small>haru ${esc(w.h)}, ${vanus(w.t)}</small></div><button type="button" class="nupp" data-kinnitan="${esc(w.id)}" aria-label="Kopeeri kinnitus: ${esc(w.m)}">Kopeeri</button></div>`).join('')}${W.length > 4 ? `<div class="teod"><button type="button" class="nupp lai" data-k="ootel">${koikOotel ? 'Näita vähem' : 'Näita kõiki'}</button></div>` : ''}</section>` : ''}
    <section class="kaart"><div class="pr"><h2>${tana.length || !M.length ? 'Täna avaldatud' : 'Viimati avaldatud'}</h2><small>${tana.length ? mitu(tana.length, 'muudatus', 'muudatust') : ''}</small></div>${nahtud.map(m => `<div class="r"><div><b>${esc(m.m)}</b><small>${m.t >= algus ? 'kell ' + kell(m.t) : kpv(m.t)}</small></div></div>`).join('') || `<p class="jutt">${avalik.aeg ? 'GitHub praegu ei vasta.' : 'Laen …'}</p>`}${(tana.length || M.length) > 5 ? `<div class="teod"><button type="button" class="nupp lai" data-k="muudatused">${koikMuudatused ? 'Näita vähem' : 'Näita kõiki'}</button></div>` : ''}</section>
    <section class="kaart"><h2>Mujal</h2><a class="r" href="#nadal"><div><b>Nädala kokkuvõte</b><small>mis muutus ja valmis Facebooki tekst</small></div>${ik('nool', 18)}</a><a class="r" href="#mang"><div><b>Taevaraud</b><small>mängu versioon, vead ja mängijad</small></div>${ik('nool', 18)}</a><a class="r" href="/projektid/"><div><b>Projektide töölaud</b><small>projektid, agendid ja lukus lehtede ligipääs</small></div>${ik('nool', 18)}</a><a class="r" href="#juhtimine"><div><b>Kogu rebane.tech</b><small>kõik ${KOIK.length} lehte, sulgemine ja teade külastajatele</small></div>${ik('nool', 18)}</a></section></div></div>` };
};
TEOD.tana = b => { const { k, kinnitan } = b.dataset; if (kinnitan) { const w = avalik.ootel?.find(x => x.id === kinnitan); return w && kopeeri(`Kinnitan: avalda rebane.tech-is muudatus „${w.m}“ (haru ${w.h}, ${w.id.slice(0, 7)}).`); } if (k === 'ootel') { koikOotel = !koikOotel; return naita(); } if (b.dataset.k === 'muudatused') { koikMuudatused = !koikMuudatused; naita(); } };

/* ---------- Raam ---------- */
const ALAM = { nadal: 'tana', mang: 'tana' }; // vaated, mis avanevad vaatest „Täna“
function naita() {
  if ($('laud').hidden) return; const v = VAATED[vaade](), uued = pead().filter(t => t.seis === 'uus').length;
  $('pealkiri').textContent = v.pealkiri; $('kokkuv').textContent = v.jutt; document.title = `${v.pealkiri} | Haldus`; $('arvud').hidden = !v.arvud; $('arvud').innerHTML = (v.arvud || []).map(([n, s]) => `<div><b>${esc(n)}</b><span>${esc(s)}</span></div>`).join('');
  $('menyy').innerHTML = MENYY.map(([k, n]) => `<a href="#${k}" ${k === (ALAM[vaade] || vaade) ? 'aria-current="page"' : ''}>${ik(k)}${n}${k === 'teated' && uued ? `<i aria-label="${uued} ootab">${uued}</i>` : ''}</a>`).join('');
  document.documentElement.classList.toggle('oo', vaade === 'seo'); if (vaade !== 'seo') seoVaated.peata();
  if (v.paiga) v.paiga($('sisu')); else if (vaade === 'teated' && document.activeElement?.id === 'otsi') $('loend').innerHTML = loend(); else if (vaade !== 'nadal' || document.activeElement?.id !== 'postitus') $('sisu').innerHTML = v.html; // otsides ja teksti muutes jääb klaviatuur lahti
}
const vali = () => { const k = location.hash.slice(1), uus = VAATED[k] ? k : 'tana'; if (uus !== vaade) { vaade = uus; scrollTo(0, 0); } naita(); if (!$('laud').hidden) varskenda(); };
addEventListener('hashchange', vali); $('sisu').addEventListener('click', e => { const b = e.target.closest('button'); if (b) TEOD[vaade]?.(b); });
setInterval(() => { if (!document.hidden && !$('laud').hidden) varskenda(); }, 6e4); document.addEventListener('visibilitychange', () => { if (!document.hidden && !$('laud').hidden) varskenda(); });

const koristatud = new Set();
function korista() {
  const p = Date.now(); for (const t of teated) if (!koristatud.has(t.id) && (t.t < p - REEGLID.kinni * PAEV || t.o && !LAHTI.includes(t.seis) && t.o < p - REEGLID.ajal * PAEV)) { koristatud.add(t.id); kustuta(t).catch(console.warn); }
  const V = Object.keys(autovead).filter(d => +d < p / PAEV - REEGLID.vead && !koristatud.has('v' + d)); if (V.length) { V.forEach(d => koristatud.add('v' + d)); D.update(D.ref(rtdb), Object.fromEntries(V.flatMap(d => [['vead/' + d, null], ['vigu/' + d, null]]))).catch(console.warn); }
}

/* ---------- Sisselogimine ---------- */
const uks = (jutt, v = '') => { $('laud').hidden = $('arvud').hidden = $('valja').hidden = $('menyy').hidden = true; $('pealkiri').textContent = 'Haldus'; $('kokkuv').textContent = ''; $('uks').hidden = false; $('uksejutt').textContent = jutt; $('vale').hidden = !v; $('vale').textContent = v; };
const LOGI = '/sisselogimine/'; // sisse logitakse eraldi lehel; võõra kontoga ilma ?leht=haldus, et lehed teineteist ringi ei suunaks
/** Kas see konto on omanik, ütleb andmebaas: võõras ei saa ühtegi rida lugeda. */
async function sees(k) {
  for (const f of lahkud) f(); lahkud = []; teated = []; uudised = []; taotlused = []; agendid = []; autovead = {}; juht = {}; otsi = ''; votaStat(null); koristatud.clear(); naidatud.clear(); for (const i in pildid) delete pildid[i]; $('sisu').replaceChildren(); $('arvud').replaceChildren(); if ($('aken').open) sulge(); $('aken').replaceChildren(); if (!k) return location.replace(LOGI + '?leht=haldus');
  uks('Avan …'); const minu = f => (...a) => { if (auth.currentUser?.uid === k.uid) f(...a); }, Q = n => D.query(D.ref(rtdb, 'teated'), D.orderByChild('aeg'), D.limitToLast(n)), keeld = e => /permission.denied/i.test(e.code + ' ' + e.message);
  try { await D.get(Q(1)).catch(async e => { if (!keeld(e)) throw e; await new Promise(r => setTimeout(r, 700)); return D.get(Q(1)); }); } catch (e) { if (auth.currentUser?.uid !== k.uid) return; if (keeld(e)) return location.replace(LOGI); console.warn(e); return uks('', 'Andmebaas praegu ei vasta. Värskenda lehte ja proovi uuesti.'); }
  if (auth.currentUser?.uid !== k.uid) return; $('uks').hidden = true; $('laud').hidden = $('valja').hidden = $('menyy').hidden = false; vali(); const ei = e => { console.warn(e); if (auth.currentUser) teata('Ühendus andmebaasiga katkes.'); }, kuula = (r, f) => D.onValue(r, minu(s => { f(s.val() || {}); naita(); korista(); }), ei);
  lahkud = [kuula(Q(500), v => { teated = Object.entries(v).map(([id, x]) => ({ ...x, id, t: x.aeg || 0, o: x.otsus || 0 })); }), kuula(D.ref(rtdb, 'uudised'), v => { uudised = Object.entries(v).map(([id, u]) => ({ id, ...u })).sort((a, b) => b.aeg - a.aeg); }), kuula(D.query(D.ref(rtdb, 'vead'), D.orderByKey(), D.limitToLast(60)), v => { autovead = v; }), kuula(D.ref(rtdb, 'juhtimine'), v => { juht = v; }), kuula(D.ref(rtdb, 'statistika'), votaStat)];
  tooLaud(minu).catch(e => console.warn('töölaud', e)); // ilma selleta töötab haldus edasi
}
/** Töölaua Firestore'ist ainult lugemine: kes ootab ligipääsu ja mis agendid teevad. */
async function tooLaud(minu) {
  if (S.emulaator) return; const F = await import(SDK + 'firestore.js'), db = F.getFirestore(), kuula = (n, f) => F.onSnapshot(F.collection(db, n), minu(s => { f(s.docs.map(d => { const x = d.data({ serverTimestamps: 'estimate' }); return { ...x, t: x.aeg?.toMillis?.() || 0 }; })); naita(); }), e => console.warn(n, e.code));
  if (!auth.currentUser) return; lahkud.push(kuula('taotlused', r => { taotlused = r; }), kuula('agendid', r => { agendid = r; }));
}
$('valja').onclick = () => A.signOut(auth).catch(viga);
(async () => {
  if (!S) return uks('Haldus ei ole veel andmebaasiga ühendatud.');
  try { const { emulaator, ...s } = S, [app, a, d] = await Promise.all(['app', 'auth', 'database'].map(n => import(SDK + n + '.js'))); A = a; D = d; const p = app.initializeApp(s);
    auth = A.getAuth(p); auth.languageCode = 'et'; rtdb = D.getDatabase(p); if (emulaator) { A.connectAuthEmulator(auth, 'http://127.0.0.1:' + emulaator.auth, { disableWarnings: true }); D.connectDatabaseEmulator(rtdb, '127.0.0.1', emulaator.database); window.__t = { A, auth }; } }
  catch (e) { console.warn(e); return uks('', 'Haldus ei laadinud. Värskenda lehte.'); }
  A.onAuthStateChanged(auth, sees);
})();
