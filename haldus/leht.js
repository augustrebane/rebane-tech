'use strict';
/* Haldus: kõik, mis lehel rebane.tech toimub, ühes kohas. Andmed tulevad pärast omaniku sisselogimist, siin failides neid ei ole.
   Realtime Database projektis rebane-projektid: teated, pildid, loendur, uudised, juhtimine, statistika, vead/<päev>/<id> {v, leht, seade, n, aeg}, vigu/<päev> (õigused: database.rules.json).
   Firestore samas projektis (töölaud /projektid/): siit ainult loeme ligipääsutaotlusi ja agentide seisu.
   Vaated on failides teated.js, tervis.js, seo.js (graafikud seo-vaated.js), juhtimine.js, nadal.js ja mang.js; siin on vaade „Täna“, menüü ja sisselogimine. */
const REEGLID = { ajal: 90, kinni: 365, vead: 30 }; // otsustatud teade kustub 90, iga teade 365 ja lehe viga 30 päeva pärast (nii lubab ka privaatsuse leht)
const MENYY = [['tana', 'Täna'], ['teated', 'Teated'], ['tervis', 'Tervis'], ['seo', 'SEO'], ['juhtimine', 'Juhtimine']];
const nf = n => Number(n).toLocaleString('et-EE');
let taotlused = [], agendid = [], lahkud = [], koikMuudatused = false;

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
  for (const a of [...G].sort((a, b) => b.t - a.t).slice(0, 5)) R.push(['/projektid/', 'hoia', 'sin', `${a.nimi || a.repo || 'Nimeta vestlus'}: vestlus ootab vastust`, `Küsis ${vanus(a.t)}, vasta seal vestluses`]);
  if (H.length) R.push(['tervis', 'tervis', 'kol', H.length === 1 ? `${H[0].nimi}: ${H[0].viga ? 'allikas ei vasta' : 'andmed hilinevad'}` : `${H.length} andmeosa hilineb`, H.length === 1 ? H[0].jutt : H.slice(0, 3).map(h => h.nimi).join(', ')]);
  if (stat && Date.now() - stat.aeg > 2 * PAEV) R.push(['seo', 'seo', 'kol', 'SEO arvud hilinevad', `Viimati uuenesid ${vanus(stat.aeg)}`]);
  if (kinni.length) R.push(['juhtimine', 'juhtimine', 'kol', `${kinni.slice(0, 2).map(nimi).join(', ')}${kinni.length > 2 ? ` ja veel ${kinni.length - 2}` : ''}: kinni`, 'Külastajad seda praegu ei näe']);
  if (teadeSees()) R.push(['juhtimine', 'teade', 'kol', 'Teade külastajatele on väljas', juht.teade.et]); return R;
}
/** Lehe tervise viis osa: [ok | kol | pun | hall, tekst]. */
function tervised() {
  const L = avalik.lehed, A = andmeteSeis(), a = A.filter(x => x.viga || x.vana).length, T = avalik.teenused, x = T?.filter(t => t.s === 'v').length, V = vearead().filter(v => v.t > Date.now() - PAEV).length, W = avalik.avaldus, ei = t => ['hall', avalik.aeg ? t : 'Kontrollin …'];
  return [L ? L.katki.length ? ['pun', `${mitu(L.katki.length, 'leht', 'lehte')} ei avane`] : ['ok', `${L.n} lehte avaneb`] : ei('Lehti ei saanud kontrollida'), A.length ? a ? ['kol', `${mitu(a, 'andmeosa', 'andmeosa')} hilineb`] : ['ok', 'Andmed on värsked'] : ei('Andmete seis on teadmata'),
    T ? x ? ['pun', `${mitu(x, 'teenus', 'teenust')} ei vasta`] : ['ok', 'Teenused vastavad'] : ei('Teenuste seis on teadmata'), V ? ['pun', `${mitu(V, 'viga', 'viga')} külastajatel`] : ['ok', 'Külastajatel vigu ei ole'], W ? W.kaib ? ['ok', 'Avaldamine käib'] : W.ok === 'success' ? ['ok', 'Avaldamine töötab'] : ['pun', 'Avaldamine ei õnnestunud'] : ei('Avaldamise seis on teadmata')];
}
/** Külastuste kast: tänane joon ja selle taga eilne päev. */
function kylastusKast(Q) {
  if (!Q) return `<a class="kaart r1" href="#seo"><h2>Külastused täna</h2><p class="jutt">${statLaetud ? 'Tänaseid arve veel ei ole.' : 'Laen …'}</p></a>`;
  const { pere, eile } = Q, sum = R => R.reduce((a, b) => a + b, 0), mx = Math.max(4, ...pere, ...(eile || [])) * 1.12, x = i => (i + .5) * 10, y = v => 100 - v / mx * 96;
  const joon = V => V.reduce((d, v, i) => d + (i ? `C${i * 10} ${y(V[i - 1])} ${i * 10} ${y(v)} ${x(i)} ${y(v)}` : `M0 ${y(v)}H5`), ''), A = joon(pere), n = sum(pere), e = eile && sum(eile.slice(0, pere.length));
  return `<a class="kaart r1" href="#seo"><div class="pr"><h2>Külastused täna</h2><small>seis kell ${kell(stat.aeg)}</small></div><p class="suur">${nf(n)}${eile ? `<small>eile samal ajal ${nf(e)}</small>` : ''}</p><svg viewBox="0 0 240 100" preserveAspectRatio="none" aria-hidden="true">${eile ? `<path class="eile" d="${joon(eile)}H240V100H0z"/>` : ''}<path class="pind" d="${A}V100H0z"/><path class="joon" d="${A}" vector-effect="non-scaling-stroke"/></svg><div class="kellad" aria-hidden="true"><span>06</span><span>12</span><span>18</span></div></a>`;
}
const lehtRibad = (R, tyhi) => { const mx = R[0]?.[1]; return R.map(([n, v]) => `<div class="rb"><p><span>${esc(n)}</span><b>${nf(v)}</b></p><i style="width:${v / mx * 100}%"></i></div>`).join('') || `<p class="jutt">${tyhi}</p>`; };
VAATED.tana = () => {
  const R = ootel(), W = avalik.ootel || [], n = R.length + W.length, algus = new Date().setHours(0, 0, 0, 0), M = avalik.muudatused || [], tana = M.filter(m => m.t >= algus), koik = tana.length ? tana : M, nahtud = koik.slice(0, koikMuudatused ? 40 : 4), samaPaev = t => new Date(t).toDateString() === new Date().toDateString(), Q = stat?.tunnid && samaPaev(stat.tunnid.aeg || stat.aeg) && seoVaated.valmis(stat.tunnid) ? seoVaated.tana() : null, H = tervised(), halbu = H.filter(h => h[0] === 'pun' || h[0] === 'kol').length, teada = H.every(h => h[0] !== 'hall'), G = stat?.otsing, toos = agendid.filter(a => a.seis === 'toos' && Date.now() - a.t < 6e5).length;
  const kaar = i => { const p = g => `${(60 + 50 * Math.sin(g * Math.PI / 180)).toFixed(1)} ${(60 - 50 * Math.cos(g * Math.PI / 180)).toFixed(1)}`; return `<path class="${H[i][0]}" d="M${p(i * 72 + 9)}A50 50 0 0 1 ${p(i * 72 + 63)}"/>`; }, ei = statLaetud ? 'Täna veel ei ole.' : 'Laen …';
  return { pealkiri: 'Täna', jutt: `${new Date().toLocaleDateString('et-EE', { timeZone: 'Europe/Tallinn', weekday: 'long', day: 'numeric', month: 'long' }).replace(/^./, c => c.toUpperCase())}. ${n ? `${mitu(n, 'asi ootab', 'asja ootab')} sind.` : avalik.aeg ? 'Kõik on korras.' : 'Kontrollin …'}`, html: `<div class="ruudud${n ? ' ootab' : ''}">${kylastusKast(Q)}
    <a class="kaart r2" href="#tervis"><h2>Lehe tervis</h2><div class="rong"><svg viewBox="0 0 120 120" aria-hidden="true">${H.map((h, i) => kaar(i)).join('')}${halbu ? `<text x="60" y="76" text-anchor="middle">${halbu}</text>` : teada ? '<path class="linnuke" d="m42 62 12 12 25-27"/>' : ''}</svg><ul>${H.map(([k, t]) => `<li class="${k}">${t}</li>`).join('')}</ul></div></a>
    <section class="kaart r3"><h2>Ootab sind</h2>${n ? W.map(w => `<div class="r"><span class="ring sin">${ik('hoia')}</span><div><b class="kolmrida">${esc(w.m)}</b><small>Ootab kinnitust: ${mitu(w.n, 'fail', 'faili')} harul ${esc(w.h)}, ${vanus(w.t)}</small></div><button type="button" class="nupp" data-kinnitan="${esc(w.id)}" aria-label="Kopeeri kinnitus: ${esc(w.m)}">Kopeeri</button></div>`).join('') + R.map(([k, i, v, p, s]) => `<a class="r" href="${k[0] === '/' ? k : '#' + k}"><span class="ring ${v}">${ik(i)}</span><div><b>${esc(p)}</b><small>${esc(s)}</small></div>${ik('nool', 18)}</a>`).join('') : `<p class="jutt">${avalik.aeg ? 'Praegu ei oota sind midagi.' : 'Kontrollin …'}</p>`}</section>
    <a class="kaart r4" href="#seo"><div class="pr"><h2>Enim vaadatud</h2><small>täna</small></div>${lehtRibad(Q?.lehed || [], ei)}</a>
    ${G ? `<a class="kaart r5" href="#seo"><div class="pr"><h2>Google’ist</h2><small>28 päeva</small></div><p class="suur v">${nf(G.nyyd[0])}<small>${G.nyyd[0] === 1 ? 'klikk' : 'klikki'}</small></p><div class="tb" aria-hidden="true">${(mx => G.paevad.map(([, v]) => `<i style="height:${Math.max(4, v / mx * 100)}%"></i>`).join(''))(Math.max(1, ...G.paevad.map(p => p[1])))}</div></a>` : `<a class="kaart r5" href="#seo"><div class="pr"><h2>Kust tullakse</h2><small>täna</small></div>${lehtRibad(Q?.allikad || [], ei)}</a>`}
    <section class="kaart r6"><div class="pr"><h2>${tana.length || !M.length ? 'Täna avaldatud' : 'Viimati avaldatud'}</h2><small>${tana.length ? mitu(tana.length, 'muudatus', 'muudatust') : ''}</small></div>${nahtud.length ? `<ul class="th">${nahtud.map(m => `<li><time>${m.t >= algus ? kell(m.t) : kpv(m.t)}</time><span>${esc(m.m)}</span></li>`).join('')}</ul>` : `<p class="jutt">${avalik.aeg ? 'GitHub praegu ei vasta.' : 'Laen …'}</p>`}${koik.length > 4 ? `<button type="button" class="veelgi" data-k="muudatused">${koikMuudatused ? 'Näita vähem' : `Veel ${Math.min(40, koik.length) - 4}`}</button>` : ''}</section>
    <section class="kaart r7"><h2>Mujal</h2><div class="mujal">${[['#nadal', 'Nädala kokkuvõte', 'ja valmis Facebooki tekst'], ['#mang', 'Taevaraud', 'versioon, vead ja mängijad'], ['/projektid/', 'Projektide töölaud', toos ? `${mitu(toos, 'agent', 'agenti')} töötab praegu` : 'projektid ja agendid'], ['#juhtimine', 'Kogu rebane.tech', `${KOIK.length} lehte, sulgemine ja teade`]].map(([h, p, s]) => `<a class="r" href="${h}"><div><b>${p}</b><small>${s}</small></div>${ik('nool', 18)}</a>`).join('')}</div></section></div>` };
};
TEOD.tana = b => { const { k, kinnitan } = b.dataset; if (kinnitan) { const w = avalik.ootel?.find(x => x.id === kinnitan); return w && kopeeri(`Kinnitan: avalda rebane.tech-is muudatus „${w.m}“ (haru ${w.h}, ${w.id.slice(0, 7)}).`, 'Kopeeritud. Kleebi see vestlusse, kus luba küsiti.'); } if (k === 'muudatused') { koikMuudatused = !koikMuudatused; naita(); } };

/* ---------- Raam ---------- */
const ALAM = { nadal: 'tana', mang: 'tana' }; // vaated, mis avanevad vaatest „Täna“
function naita() {
  if ($('laud').hidden) return; const v = VAATED[vaade](), uued = pead().filter(t => t.seis === 'uus').length;
  $('pealkiri').textContent = v.pealkiri; $('kokkuv').textContent = v.jutt; document.title = `${v.pealkiri} | Haldus`; $('arvud').hidden = !v.arvud; $('arvud').innerHTML = (v.arvud || []).map(([n, s]) => `<div><b>${esc(n)}</b><span>${esc(s)}</span></div>`).join('');
  $('menyy').innerHTML = MENYY.map(([k, n]) => `<a href="#${k}" ${k === (ALAM[vaade] || vaade) ? 'aria-current="page"' : ''}>${ik(k)}${n}${k === 'teated' && uued ? `<i aria-label="${uued} ootab">${uued}</i>` : ''}</a>`).join('');
  document.documentElement.classList.toggle('oo', vaade === 'seo'); document.documentElement.classList.toggle('lai', vaade === 'tana'); if (vaade !== 'seo') seoVaated.peata();
  if (v.paiga) v.paiga($('sisu')); else if (vaade === 'teated' && document.activeElement?.id === 'otsi') $('loend').innerHTML = loend(); else if (vaade === 'juhtimine' && document.activeElement?.id === 'leheotsi') $('lehed').innerHTML = leheloend(); else if (vaade !== 'nadal' || document.activeElement?.id !== 'postitus') $('sisu').innerHTML = v.html; // otsides ja teksti muutes jääb klaviatuur lahti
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
