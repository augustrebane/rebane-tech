// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Kui paljud on gripi vastu vaktsineeritud: vanuserühmad maakondade kaupa. Fail gripp.json tuleb iga päev (Tervise ja Heaolu Infosüsteemide Keskus; tooriistad/avaandmed/tervishoid.py)
let m, G, kuni, hooaeg, mullu, kihid, vanus = 'K\u00f5ik', siin = -1, kirjuta = () => {};
const VANUSED = [['K\u00f5ik', 'All', 'people'], ['Kuni 9', 'Under 10', 'children under 10'], ['10–19', '10–19', 'people aged 10–19'], ['20–39', '20–39', 'people aged 20–39'], ['40–64', '40–64', 'people aged 40–64'], ['65+', '65+', 'people aged 65 and over']], VARV = ['#26306e', '#2f6f9c', '#46b5a5', '#bff0b8'];
const osa = ([a, b]) => a / b * 100, pr = v => `${komaga(v)}%`, kes = () => VANUSED.find(v => v[0] === vanus)[2], mkOsa = i => osa(G[MKD.mk[i]][vanus]);
function naita(raami) {
  const E = G.Eesti[vanus], M = siin >= 0 && G[MKD.mk[siin]][vanus], L = MKD.mk.map((n, i) => [mkOsa(i), MAAKOND[n], pr(mkOsa(i)), i]).sort((a, b) => b[0] - a[0]), koht = M && L.findIndex(r => r[3] === siin) + 1;
  $('pealkiri').textContent = M ? `${pr(osa(M))} vaccinated in ${MAAKOND[MKD.mk[siin]]}` : 'How many people have had a flu vaccine?';
  $('alapealkiri').textContent = M ? `This is the share of ${kes()} who have had a flu vaccine this winter. Across Estonia it is ${pr(osa(E))}.` : `${pr(osa(E))} of ${kes()} have been vaccinated this winter: ${nf(E[0])} people.`;
  $('info').innerHTML = `${M ? tagasiNool('All of Estonia') : ''}<h2>Pick an age</h2><div class="kiibid tihe" role="group" aria-label="Age">${VANUSED.map(([v, t]) => `<button type="button" data-v="${v}" aria-pressed="${v === vanus}">${t}</button>`).join('')}</div>${faktid([...(M ? [['People vaccinated', nf(M[0])], ['Rank among counties', `${koht} of 15`]] : []), [`All of Estonia, ${kp(kuni)}`, pr(osa(E))], [`Same time last year, ${kp(mullu[0])}`, pr(osa(mullu[1][vanus]))]])}${kuni < '2027-07' ? '<p class="mut">This year vaccination started about a month later than last year.</p>' : ''}<h2>Share vaccinated, by county</h2>${tulbaread(L, 'i', siin)}`;
  if (kihid) { const V = MKD.mk.map((_, i) => mkOsa(i)), a = Math.min(...V), b = Math.max(...V); kihid.varv(V.map(v => [aste(VARV, (v - a) / (b - a || 1)), pr(v)])); kihid.on(siin); if (raami) { const [x, y] = siin >= 0 ? mkKoht(siin) : []; if (siin >= 0) mahutaKohad(m, [[x - 75000, y - 55000], [x + 75000, y + 55000]], { maxZoom: 8 }); else m.fitBounds([[21.8, 57.5], [28.2, 59.7]], { padding: varu(10), duration: rahulik.matches ? 0 : 700 }); } }
}
const ules = () => { document.querySelector('.sisu').scrollTop = 0; }, maakonnale = i => { siin = i; leheKoht(1); naita(true); ules(); };
function vali(k) { ajalukku(kohaAadress(k)); maakonnale(mkNumber(k)); }
(async () => {
  let siitOk; const valmis = new Promise(r => { siitOk = r; }), siit = (lon, lat) => { const [x, y] = LEST.xy(lon, lat); kirjuta(''); maakonnale(mkNumber({ x, y })); }, kaartP = avaKaart({ oo: true, asukoht: (...c) => valmis.then(() => siit(...c)) }); kaartP.catch(() => {});
  $('info').innerHTML = '<p class="ootab">Loading …</p>'; let a; try { [a] = await Promise.all([andmed('gripp'), laeMaakonnad()]); } catch (e) { return viga($('info'), e); }
  G = Object.fromEntries(a.read); kuni = a.kuni; hooaeg = a.hooaeg; mullu = a.mullu; $('hooaeg').textContent = hooaeg; $('seis').textContent = kp(kuni);
  const algusesse = () => { siin = -1; naita(true); ules(); }; kirjuta = otsing($('otsi'), $('vasted'), aadressid, vali, algusesse);
  $('info').onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.classList.contains('tagasi')) { kirjuta(''); ajalukku(location.pathname); algusesse(); } else if (b.dataset.v) { vanus = b.dataset.v; naita(); $('info').querySelector(`[data-v="${vanus}"]`).focus({ preventScroll: true }); } else if (b.dataset.i) { kirjuta(''); maakonnale(+b.dataset.i); } };
  const link = lingiKoht(); if (link) { kirjuta(link.t); onKoht(link); siin = mkNumber(link); naita(); } else { naita(); meenuta(k => { kirjuta(k.t); vali(k); }); }
  m = await kaartP; siitOk(); reljeef(m, '../yhis/reljeef-oo.webp', { kuni: [9.5, 11.5] }); kihid = maakonnakaart(m); m.fitBounds([[21.8, 57.5], [28.2, 59.7]], { padding: varu(10), duration: 0 }); naita(siin >= 0);
  legend(m, [['ruut', VARV[3], 'More people vaccinated'], ['ruut', VARV[0], 'Fewer people vaccinated']]); m.on('click', e => { const f = m.queryRenderedFeatures(e.point, { layers: ['mk'] })[0]; if (f) { kirjuta(''); maakonnale(f.properties.i); } });
})();
