// Kui paljud on gripi vastu vaktsineeritud: vanuserühmad maakondade kaupa. Fail gripp.json tuleb iga päev (Tervise ja Heaolu Infosüsteemide Keskus; tooriistad/avaandmed/tervishoid.py)
let m, G, kuni, hooaeg, mullu, kihid, vanus = 'Kõik', siin = -1, kirjuta = () => {};
const VANUSED = [['Kõik', 'Kõik', 'elanikest'], ['Kuni 9', 'Kuni 9', 'kuni 9-aastastest lastest'], ['10–19', '10–19', '10–19-aastastest'], ['20–39', '20–39', '20–39-aastastest'], ['40–64', '40–64', '40–64-aastastest'], ['65+', '65+', '65-aastastest ja vanematest']], VARV = ['#26306e', '#2f6f9c', '#46b5a5', '#bff0b8'];
const osa = ([a, b]) => a / b * 100, pr = v => `${komaga(v)}%`, kes = () => VANUSED.find(v => v[0] === vanus)[2], mkOsa = i => osa(G[MKD.mk[i]][vanus]);
function naita(raami) {
  const E = G.Eesti[vanus], M = siin >= 0 && G[MKD.mk[siin]][vanus], L = MKD.mk.map((n, i) => [mkOsa(i), MAAKOND[n], pr(mkOsa(i)), i]).sort((a, b) => b[0] - a[0]), koht = M && L.findIndex(r => r[3] === siin) + 1;
  $('pealkiri').textContent = M ? `${MAAKOND[MKD.mk[siin]]}l on vaktsineeritud ${pr(osa(M))}` : 'Kui paljud on gripi vastu vaktsineeritud?';
  $('alapealkiri').textContent = M ? `Nii suur osa ${kes()} on sel talvel gripi vastu vaktsineeritud. Eestis kokku ${pr(osa(E))}.` : `${vanus === VANUSED[0][0] ? 'Eesti elanikest' : kes()[0].toUpperCase() + kes().slice(1)} on sel talvel vaktsineeritud ${pr(osa(E))}, kokku ${nf(E[0])} inimest.`;
  $('info').innerHTML = `${M ? tagasiNool('Kogu Eesti') : ''}<h2>Vali vanus</h2><div class="kiibid tihe" role="group" aria-label="Vanus">${VANUSED.map(([v, t]) => `<button type="button" data-v="${v}" aria-pressed="${v === vanus}">${t}</button>`).join('')}</div>${faktid([...(M ? [['Vaktsineeritud inimesi', nf(M[0])], ['Maakondade seas', `${koht}. koht 15-st`]] : []), [`Eestis kokku, ${kp(kuni)}`, pr(osa(E))], [`Aasta varem, ${kp(mullu[0])}`, pr(osa(mullu[1][vanus]))]])}${kuni < '2027-07' ? '<p class="mut">Sel hooajal algas vaktsineerimine umbes kuu aega hiljem kui eelmisel hooajal.</p>' : ''}<h2>Vaktsineeritute osa maakondades</h2>${tulbaread(L, 'i', siin)}`;
  if (kihid) { const V = MKD.mk.map((_, i) => mkOsa(i)), a = Math.min(...V), b = Math.max(...V); kihid.varv(V.map(v => [aste(VARV, (v - a) / (b - a || 1)), pr(v)])); kihid.on(siin); if (raami) { const [x, y] = siin >= 0 ? mkKoht(siin) : []; if (siin >= 0) mahutaKohad(m, [[x - 75000, y - 55000], [x + 75000, y + 55000]], { maxZoom: 8 }); else m.fitBounds([[21.8, 57.5], [28.2, 59.7]], { padding: varu(10), duration: rahulik.matches ? 0 : 700 }); } }
}
const ules = () => { document.querySelector('.sisu').scrollTop = 0; }, maakonnale = i => { siin = i; leheKoht(1); naita(true); ules(); };
function vali(k) { ajalukku(kohaAadress(k)); maakonnale(mkNumber(k)); }
(async () => {
  let siitOk; const valmis = new Promise(r => { siitOk = r; }), siit = (lon, lat) => { const [x, y] = LEST.xy(lon, lat); kirjuta(''); maakonnale(mkNumber({ x, y })); }, kaartP = avaKaart({ oo: true, asukoht: (...c) => valmis.then(() => siit(...c)) }); kaartP.catch(() => {});
  $('info').innerHTML = '<p class="ootab">Laen andmeid …</p>'; let a; try { [a] = await Promise.all([andmed('gripp'), laeMaakonnad()]); } catch (e) { return viga($('info'), e); }
  G = Object.fromEntries(a.read); kuni = a.kuni; hooaeg = a.hooaeg; mullu = a.mullu; $('hooaeg').textContent = hooaeg; $('seis').textContent = kp(kuni);
  const algusesse = () => { siin = -1; naita(true); ules(); }; kirjuta = otsing($('otsi'), $('vasted'), aadressid, vali, algusesse);
  $('info').onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.classList.contains('tagasi')) { kirjuta(''); ajalukku(location.pathname); algusesse(); } else if (b.dataset.v) { vanus = b.dataset.v; naita(); $('info').querySelector(`[data-v="${vanus}"]`).focus({ preventScroll: true }); } else if (b.dataset.i) { kirjuta(''); maakonnale(+b.dataset.i); } };
  const link = lingiKoht(); if (link) { kirjuta(link.t); onKoht(link); siin = mkNumber(link); naita(); } else { naita(); meenuta(k => { kirjuta(k.t); vali(k); }); }
  m = await kaartP; siitOk(); reljeef(m, '../yhis/reljeef-oo.webp', { kuni: [9.5, 11.5] }); kihid = maakonnakaart(m); m.fitBounds([[21.8, 57.5], [28.2, 59.7]], { padding: varu(10), duration: 0 }); naita(siin >= 0);
  legend(m, [['ruut', VARV[3], 'Rohkem vaktsineerituid'], ['ruut', VARV[0], 'Vähem vaktsineerituid']]); m.on('click', e => { const f = m.queryRenderedFeatures(e.point, { layers: ['mk'] })[0]; if (f) { kirjuta(''); maakonnale(f.properties.i); } });
})();
