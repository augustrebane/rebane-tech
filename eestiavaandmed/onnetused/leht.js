// Liiklusõnnetused, kus keegi sai viga või hukkus, ruutkilomeetrite kaupa. Fail onnetused.json (tooriistad/avaandmed/liiklus.py); üksikute õnnetuste andmeid lehel ei ole
let m, D, R, ryhm = 'k', siin, koduM, kirjuta = () => {};
// [tunnus, nupp, milliseid õnnetusi loeme]
const RYHMAD = [['k', 'Kõik', 'Õnnetusi, kus keegi sai viga või hukkus'], ['j', 'Jalakäija', 'Õnnetusi, milles osales jalakäija'], ['r', 'Jalgrattur', 'Õnnetusi, milles osales jalgrattur'], ['m', 'Mootorratas', 'Õnnetusi, milles osales mootorrattur'], ['t', 'Kergliikur', 'Õnnetusi, milles osales kergliikuri juht']];
const VARV = ['#5a63c9', '#9a6ce0', '#f0784e', '#ffa35c', '#ffe0a0'], LAHI = 5000, veerg = () => 2 + RYHMAD.findIndex(r => r[0] === ryhm), ules = () => { document.querySelector('.sisu').scrollTop = 0; };
const mitu = n => n < 3 ? 'alla 3' : nf(n), lahedal = (k, v) => R.reduce((s, q) => s + (Math.hypot(q[0] - k.x, q[1] - k.y) <= LAHI ? q[v] : 0), 0), vahemik = d => `${d.algus}–${D.kuni}`;
const TUNNID = Array.from({ length: 24 }, (_, h) => `kell ${h}–${h + 1}`), onnetust = n => n === 1 ? '1 õnnetus' : `${nf(n)} õnnetust`, inimest = n => n === 1 ? '1 inimene' : `${nf(n)} inimest`;
function naita(raami) {
  const d = D.ryhm[ryhm], [, , mida] = RYHMAD.find(r => r[0] === ryhm), nupud = valik('r', RYHMAD, ryhm, 'Kes õnnetuses osales'), kerg = ryhm === 't' ? '<p class="mut">Kergliikur on näiteks elektritõukeratas. Neid loetakse eraldi alates 2021. aastast.</p>' : '';
  if (siin) {
    const n = lahedal(siin, veerg()); $('pealkiri').textContent = n < 3 ? 'Siin lähedal juhtus alla 3 õnnetuse' : `Siin lähedal juhtus ${onnetust(n)}`; $('alapealkiri').textContent = `${siin.t}. ${mida}, kuni 5 km kaugusel aastatel ${vahemik(d)}.`;
    sisuks(`${tagasiNool('Kogu Eesti')}${nupud}${kerg}<h2>Kes siin õnnetustes osales? <small>Õnnetuste arv</small></h2>${faktid(RYHMAD.map(([, t], i) => [i ? t : 'Õnnetusi kokku', mitu(lahedal(siin, i + 2))]))}<p class="mut">Ühes õnnetuses võib osaleda mitu liiklejat ja kõiki liiklejaid siin eraldi ei ole.</p><h2 class="veel">Veel selle koha kohta</h2><div class="lingid">${siia(siin, ['kodu', 'koolitee', 'emo', 'bussiga'])}</div>`);
  } else {
    const [koht, n] = d.o[0], s = Math.round(n / d.n * 100), mt = d.h.indexOf(Math.max(...d.h)), aasta = d.y.at(-1); $('pealkiri').textContent = koht === 'Tallinn' ? `Tallinnas juhtus ${s} ${ryhm === 'k' ? 'liiklusõnnetust' : 'sellist õnnetust'} sajast` : `Kõige rohkem liiklusõnnetusi: ${koht}, ${s} sajast`; $('alapealkiri').textContent = `${mida}, oli Eestis aastatel ${vahemik(d)} kokku ${nf(d.n)}.`;
    sisuks(`${nupud}${kerg}<h2>Mis kell õnnetused juhtuvad?</h2><div id="tunnid"></div><h2>Õnnetused aastate kaupa</h2><div id="aastad"></div><h2>${D.kuni}. aasta arvudes</h2>${faktid([['Õnnetusi', nf(aasta)], ['Viga sai', inimest(d.viga)], ['Hukkus', inimest(d.hukk)]])}${ryhm !== 'k' ? '<p class="mut">Siin on kõik neis õnnetustes viga saanud ja hukkunud, ka teised liiklejad.</p>' : ''}<h2>Kus juhtub kõige rohkem õnnetusi? <small>Õnnetuste arv linnas või vallas aastatel ${vahemik(d)}</small></h2>${seisuread(d.o.map(([k, v]) => [v, k, nf(v)]))}`);
    aastagraaf($('tunnid'), { V: d.h, sildid: TUNNID, esile: mt, nimi: 'Õnnetusi igal kellatunnil', loe: onnetust }); aastagraaf($('aastad'), { algus: d.algus, V: d.y, nimi: 'Õnnetusi igal aastal', loe: onnetust });
  }
  kaardile(raami);
}
/* ---- Kaart ---- */
function kaardile(raami) {
  if (!m) return; const v = veerg(), mx = Math.log(1 + [0, 0, 90, 30, 18, 12, 14][v]); allikas(m, 'ruudud', FC(R.filter(q => q[v]).map(q => punkt(q[0], q[1], { u: Math.min(1, Math.log(1 + q[v]) / mx) }))));
  koduM?.remove(); koduM = siin ? mark(m, siin.x, siin.y, { ikoon: 'kodu', varv: '#f2701c', nimi: siin.t, valitud: true }) : null; allikas(m, 'lahi', FC(siin ? [ring(siin.x, siin.y, LAHI)] : []));
  if (raami && siin) mahutaKohad(m, [[siin.x - LAHI, siin.y - LAHI], [siin.x + LAHI, siin.y + LAHI]], { padding: varu(16) });
}
function joonista() {
  reljeef(m, '../yhis/reljeef-oo.webp', { kuni: [9.5, 11.5] }); const N = nimedeAlla(m), z = (...a) => ['interpolate', ['linear'], ['zoom'], ...a], u = (a, b) => ['+', a, ['*', b, ['get', 'u']]], varv = ['interpolate', ['linear'], ['get', 'u'], ...VARV.flatMap((v, i) => [.12 + i * .22, v])]; allikas(m, 'ruudud', FC([])); allikas(m, 'lahi', FC([]));
  m.addLayer({ id: 'kuma', type: 'circle', source: 'ruudud', filter: ['>', ['get', 'u'], .4], paint: { 'circle-radius': z(6, u(2, 9), 9, u(8, 22), 12, u(40, 60)), 'circle-color': varv, 'circle-blur': 1, 'circle-opacity': z(6, .4, 10, .3, 13, .12) } }, N);
  m.addLayer({ id: 'ruudud', type: 'circle', source: 'ruudud', layout: { 'circle-sort-key': ['get', 'u'] }, paint: { 'circle-radius': z(6, u(1, 2), 8, u(2.4, 3), 10, u(8, 5), 12, u(34, 14), 14, u(130, 50)), 'circle-color': varv, 'circle-opacity': z(6, .8, 10, .7, 12, .34, 14, .16) } }, N);
  m.addLayer({ id: 'lahi', type: 'line', source: 'lahi', paint: { 'line-color': '#fff', 'line-width': 2.5, 'line-opacity': .9 } }); legend(m, [['punkt', VARV[4], 'Kõige rohkem õnnetusi'], ['punkt', VARV[2], 'Mitu õnnetust'], ['punkt', VARV[0], 'Üksikud õnnetused']]);
}
function vali(k) { siin = k; ajalukku(kohaAadress(k)); leheKoht(1); naita(true); ules(); }
(async () => {
  let siitOk; const valmis = new Promise(r => { siitOk = r; }), kaartP = avaKaart({ oo: true, asukoht: (...c) => valmis.then(() => siit(...c)) }); kaartP.catch(() => {});
  $('info').innerHTML = '<p class="ootab">Laen andmeid …</p>'; try { D = await andmed('onnetused'); } catch (e) { return viga($('info'), e); }
  R = D.read.map(q => [q[0] * 1000 + 500, q[1] * 1000 + 500, ...q.slice(2)]); const siit = (lon, lat) => kaardilt(lon, lat, k => { kirjuta(k.t); vali(k); }), algusesse = () => { siin = null; naita(); ules(); m?.fitBounds([[21.8, 57.5], [28.2, 59.7]], { padding: varu(10), duration: rahulik.matches ? 0 : 700 }); };
  kirjuta = otsing($('otsi'), $('vasted'), aadressid, vali, algusesse);
  $('info').onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.classList.contains('tagasi')) { kirjuta(''); ajalukku(location.pathname); algusesse(); } else if (b.dataset.r) { ryhm = b.dataset.r; naita(); } };
  const link = lingiKoht(); if (link) { kirjuta(link.t); onKoht(link); siin = link; naita(); } else { naita(); meenuta(k => { kirjuta(k.t); vali(k); }); }
  m = await kaartP; siitOk(); joonista(); if (!siin) m.fitBounds([[21.8, 57.5], [28.2, 59.7]], { padding: varu(10), duration: 0 }); kaardile(true); m.on('click', e => siit(e.lngLat.lng, e.lngLat.lat));
})();
