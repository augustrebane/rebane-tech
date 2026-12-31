// Puukborrelioos ja puukentsefaliit: juhud aastate ja maakondade kaupa. Fail puugid.json tuleb nakkushaiguste registrist (Tervise Arengu Instituut; tooriistad/avaandmed/tervishoid.py)
let m, D, haigus = 'b', siin = -1, kihid, KESK, ALGUS, KUNI, kirjuta = () => {};
const NIMI = { b: ['Borrelioos', 'puukborrelioosi', 'Seda ravitakse antibiootikumiga. Sageli on esimene märk nahal laienev punane laik.'], e: ['Entsefaliit', 'puukentsefaliiti', 'See on viirushaigus, mis võib põhjustada ajupõletiku. Selle vastu saab end vaktsineerida.'] }, VARV = ['#dfeab8', '#f0c768', '#e0732f', '#a3252f'];
const arv = v => v < 100 ? komaga(v) : nf(v);
function naita(raami) {
  const [riik, V] = D[haigus], n = riik.at(-1), L = MKD.mk.map((k, i) => [V[i], MAAKOND[k], arv(V[i]), i]).sort((a, b) => b[0] - a[0]), mx = Math.max(...riik);
  $('pealkiri').textContent = siin >= 0 ? `${MAAKOND[MKD.mk[siin]]}l jäi aastas haigeks ${arv(V[siin])} inimest 100 000-st` : 'Kus haigestutakse puugihaigustesse?';
  $('alapealkiri').textContent = siin >= 0 ? `Nii oli see ${NIMI[haigus][1]} puhul keskmiselt aastatel ${KESK[0]}–${KESK[1]}.` : `${KUNI}. aastal jäi Eestis ${NIMI[haigus][1]} ${nf(n)} inimest. Alates ${ALGUS}. aastast on neid kõige rohkem olnud ${ALGUS + riik.indexOf(mx)}. aastal.`;
  $('info').innerHTML = `${siin >= 0 ? tagasiNool('Kogu Eesti') : ''}<h2>Vali haigus</h2><div class="kiibid" role="group" aria-label="Haigus">${Object.keys(NIMI).map(k => `<button type="button" data-v="${k}" aria-pressed="${k === haigus}">${NIMI[k][0]}</button>`).join('')}</div><p>${NIMI[haigus][2]}</p><h2>Haigestunute arv Eestis aastate kaupa</h2><div id="graafik"></div><h2>Haigestunud maakondades <small>Aastas 100 000 elaniku kohta, ${KESK[0]}–${KESK[1]} keskmine</small></h2>${tulbaread(L, 'i', siin)}`;
  aastagraaf($('graafik'), { algus: ALGUS, V: riik, nimi: 'Haigestunute arv Eestis aastate kaupa', loe: v => `${nf(v)} inimest` });
  if (kihid) { const b = Math.max(...V); kihid.varv(V.map(v => [aste(VARV, Math.sqrt(v / b)), arv(v)])); kihid.on(siin); if (raami) { const [x, y] = siin >= 0 ? mkKoht(siin) : []; if (siin >= 0) mahutaKohad(m, [[x - 75000, y - 55000], [x + 75000, y + 55000]], { maxZoom: 8 }); else m.fitBounds([[21.8, 57.5], [28.2, 59.7]], { padding: varu(10), duration: rahulik.matches ? 0 : 700 }); } }
}
const ules = () => { document.querySelector('.sisu').scrollTop = 0; }, maakonnale = i => { siin = i; leheKoht(1); naita(true); ules(); };
function vali(k) { ajalukku(kohaAadress(k)); maakonnale(mkNumber(k)); }
(async () => {
  let siitOk; const valmis = new Promise(r => { siitOk = r; }), siit = (lon, lat) => { const [x, y] = LEST.xy(lon, lat); kirjuta(''); maakonnale(mkNumber({ x, y })); }, kaartP = avaKaart({ asukoht: (...c) => valmis.then(() => siit(...c)) }); kaartP.catch(() => {});
  $('info').innerHTML = '<p class="ootab">Laen andmeid …</p>'; let a; try { [a] = await Promise.all([andmed('puugid'), laeMaakonnad()]); } catch (e) { return viga($('info'), e); }
  KESK = a.keskmine; ALGUS = a.algus; KUNI = a.kuni; D = Object.fromEntries(a.read.map(([k, riik, V]) => [k, [riik, MKD.mk.map(n => V[a.maakonnad.indexOf(n)])]]));
  const algusesse = () => { siin = -1; naita(true); ules(); }; kirjuta = otsing($('otsi'), $('vasted'), aadressid, vali, algusesse);
  $('info').onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.classList.contains('tagasi')) { kirjuta(''); ajalukku(location.pathname); algusesse(); } else if (b.dataset.v) { haigus = b.dataset.v; naita(); $('info').querySelector(`[data-v="${haigus}"]`).focus({ preventScroll: true }); } else if (b.dataset.i) { kirjuta(''); maakonnale(+b.dataset.i); } };
  const link = lingiKoht(); if (link) { kirjuta(link.t); onKoht(link); siin = mkNumber(link); naita(); } else { naita(); meenuta(k => { kirjuta(k.t); vali(k); }); }
  m = await kaartP; siitOk(); reljeef(m, '../joulud/muru.webp', { id: 'muru', kuni: [9, 10.8] }); kihid = maakonnakaart(m, { tekst: '#2b1a10', aar: 'rgba(255,250,235,.92)', serv: 'rgba(70,40,20,.55)', valitud: '#17204a', kate: .74 }); m.fitBounds([[21.8, 57.5], [28.2, 59.7]], { padding: varu(10), duration: 0 }); naita(siin >= 0);
  legend(m, [['ruut', VARV[3], 'Rohkem haigestunuid'], ['ruut', VARV[0], 'Vähem haigestunuid']]); m.on('click', e => { const f = m.queryRenderedFeatures(e.point, { layers: ['mk'] })[0]; if (f) { kirjuta(''); maakonnale(f.properties.i); } });
})();
