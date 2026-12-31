// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Puukborrelioos ja puukentsefaliit: juhud aastate ja maakondade kaupa. Fail puugid.json tuleb nakkushaiguste registrist (Tervise Arengu Instituut; tooriistad/avaandmed/tervishoid.py)
let m, D, haigus = 'b', siin = -1, kihid, KESK, ALGUS, KUNI, kirjuta = () => {};
const NIMI = { b: ['Lyme disease', 'Lyme disease', 'It is treated with antibiotics. The first sign is often a red patch on the skin that keeps growing.'], e: ['Encephalitis', 'tick-borne encephalitis', 'A viral disease that can cause inflammation of the brain. There is a vaccine against it.'] }, VARV = ['#dfeab8', '#f0c768', '#e0732f', '#a3252f'];
const arv = v => v < 100 ? komaga(v) : nf(v);
function naita(raami) {
  const [riik, V] = D[haigus], n = riik.at(-1), L = MKD.mk.map((k, i) => [V[i], MAAKOND[k], arv(V[i]), i]).sort((a, b) => b[0] - a[0]), mx = Math.max(...riik);
  $('pealkiri').textContent = siin >= 0 ? `${MAAKOND[MKD.mk[siin]]}: ${arv(V[siin])} cases per 100,000 residents a year` : 'Where do people catch tick-borne diseases?';
  $('alapealkiri').textContent = siin >= 0 ? `This is the average for ${NIMI[haigus][1]} in ${KESK[0]}–${KESK[1]}.` : `In ${KUNI}, ${nf(n)} people in Estonia fell ill with ${NIMI[haigus][1]}. Of all years since ${ALGUS}, the number was highest in ${ALGUS + riik.indexOf(mx)}.`;
  $('info').innerHTML = `${siin >= 0 ? tagasiNool('All of Estonia') : ''}<h2>Pick a disease</h2><div class="kiibid" role="group" aria-label="Disease">${Object.keys(NIMI).map(k => `<button type="button" data-v="${k}" aria-pressed="${k === haigus}">${NIMI[k][0]}</button>`).join('')}</div><p>${NIMI[haigus][2]}</p><h2>Cases in Estonia per year</h2><div id="graafik"></div><h2>Cases by county <small>Per 100,000 residents a year, average for ${KESK[0]}–${KESK[1]}</small></h2>${tulbaread(L, 'i', siin)}`;
  aastagraaf($('graafik'), { algus: ALGUS, V: riik, nimi: 'Cases in Estonia per year', loe: v => `${nf(v)} people` });
  if (kihid) { const b = Math.max(...V); kihid.varv(V.map(v => [aste(VARV, Math.sqrt(v / b)), arv(v)])); kihid.on(siin); if (raami) { const [x, y] = siin >= 0 ? mkKoht(siin) : []; if (siin >= 0) mahutaKohad(m, [[x - 75000, y - 55000], [x + 75000, y + 55000]], { maxZoom: 8 }); else m.fitBounds([[21.8, 57.5], [28.2, 59.7]], { padding: varu(10), duration: rahulik.matches ? 0 : 700 }); } }
}
const ules = () => { document.querySelector('.sisu').scrollTop = 0; }, maakonnale = i => { siin = i; leheKoht(1); naita(true); ules(); };
function vali(k) { ajalukku(kohaAadress(k)); maakonnale(mkNumber(k)); }
(async () => {
  let siitOk; const valmis = new Promise(r => { siitOk = r; }), siit = (lon, lat) => { const [x, y] = LEST.xy(lon, lat); kirjuta(''); maakonnale(mkNumber({ x, y })); }, kaartP = avaKaart({ asukoht: (...c) => valmis.then(() => siit(...c)) }); kaartP.catch(() => {});
  $('info').innerHTML = '<p class="ootab">Loading …</p>'; let a; try { [a] = await Promise.all([andmed('puugid'), laeMaakonnad()]); } catch (e) { return viga($('info'), e); }
  KESK = a.keskmine; ALGUS = a.algus; KUNI = a.kuni; D = Object.fromEntries(a.read.map(([k, riik, V]) => [k, [riik, MKD.mk.map(n => V[a.maakonnad.indexOf(n)])]]));
  const algusesse = () => { siin = -1; naita(true); ules(); }; kirjuta = otsing($('otsi'), $('vasted'), aadressid, vali, algusesse);
  $('info').onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.classList.contains('tagasi')) { kirjuta(''); ajalukku(location.pathname); algusesse(); } else if (b.dataset.v) { haigus = b.dataset.v; naita(); $('info').querySelector(`[data-v="${haigus}"]`).focus({ preventScroll: true }); } else if (b.dataset.i) { kirjuta(''); maakonnale(+b.dataset.i); } };
  const link = lingiKoht(); if (link) { kirjuta(link.t); onKoht(link); siin = mkNumber(link); naita(); } else { naita(); meenuta(k => { kirjuta(k.t); vali(k); }); }
  m = await kaartP; siitOk(); reljeef(m, '../joulud/muru.webp', { id: 'muru', kuni: [9, 10.8] }); kihid = maakonnakaart(m, { tekst: '#2b1a10', aar: 'rgba(255,250,235,.92)', serv: 'rgba(70,40,20,.55)', valitud: '#17204a', kate: .74 }); m.fitBounds([[21.8, 57.5], [28.2, 59.7]], { padding: varu(10), duration: 0 }); naita(siin >= 0);
  legend(m, [['ruut', VARV[3], 'More cases'], ['ruut', VARV[0], 'Fewer cases']]); m.on('click', e => { const f = m.queryRenderedFeatures(e.point, { layers: ['mk'] })[0]; if (f) { kirjuta(''); maakonnale(f.properties.i); } });
})();
