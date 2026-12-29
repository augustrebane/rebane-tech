'use strict';
/* Teiste asutuste teenused, millest lehed sõltuvad: kas nad sinu seadmest vastavad. Iga päring on väike ja küsib alati sama kohta (Tartu, Nooruse 9 või avalik näidishoone).
   Seis: j = vastab, a = aeglane või päringute piir täis, v = ei vasta. Viga loeb alles siis, kui kolm katset järjest ei õnnestu. */
const TEENUSED = [
  ['Kaardi põhi', 'kõik kaardid', 'https://tiles.openfreemap.org/styles/positron'],
  ['Aadressiotsing', 'kõik lehed, kus saab aadressi otsida', 'https://inaadress.maaamet.ee/inaadress/gazetteer?address=Nooruse%209%20Tartu&results=1'],
  ['Õhufotod', 'Fotod õhust ja Maapind', 'https://tiles.maaamet.ee/tm/tms/1.0.0/foto@GMC/7/73/88.jpg'],
  ['Vanad kaardid', 'Vanad kaardid', 'https://kaart.maaamet.ee/wms/ajalooline?service=WMS&version=1.1.1&request=GetMap&layers=nltopo_uuem_25T&styles=&srs=EPSG:3301&bbox=657000,6472000,658000,6473000&width=16&height=16&format=image/png'],
  ['Kõrgused', 'Päike ja varjud, Keera merd, Vaade tornist', 'https://tiles.mapterhorn.com/6/36/19.webp'],
  ['Puude kõrgus', 'Päike ja varjud', 'https://teenus.maaamet.ee/ows/wcs-dsm?service=WCS&version=2.0.1&request=GetCoverage&coverageid=ndsm-5&format=image/tiff&subset=x(659000,659050)&subset=y(6474000,6474050)'],
  ['Ehitisregister', 'Kodu ümbrus ja planeeringud', 'https://livekluster.ehr.ee/api/building/v3/buildingData?ehr_code=104020080'],
  ['Tallinna planeeringud', 'Ehitused ja planeeringud', 'https://gis.tallinn.ee/arcgis/rest/services/detailplaneeringud/Detailplaneeringute_alad_TPR/FeatureServer/0?f=json'],
  ['Loodusregister', 'Eesti saared ja Maapind', 'https://gsavalik.envir.ee/geoserver/eelis/ows?service=WFS&version=2.0.0&request=GetFeature&typeNames=eelis:saared&outputFormat=application/json&count=1&propertyName=kr_kood'],
  ['Ilma ajalugu ja puurkaevud', 'Sünnipäeva ilm ja Maapõu', 'https://keskkonnaandmed.envir.ee/f_kliima_paev?limit=1'],
  ['Pilvede prognoos', 'Valgusreostus ja Virmalised', 'https://api.open-meteo.com/v1/forecast?latitude=58.4&longitude=26.7&hourly=cloud_cover&forecast_days=1'],
  ['Virmaliste andmed', 'Virmalised', 'https://services.swpc.noaa.gov/products/noaa-scales.json'],
  ['Äikese andmed', 'Äike', () => { const t = m => new Date(Date.now() - m * 6e4).toISOString().slice(0, 19) + 'Z'; return `https://opendata.fmi.fi/wfs?service=WFS&version=2.0.0&request=getFeature&storedquery_id=fmi::observations::lightning::multipointcoverage&bbox=24,58,25,59&starttime=${t(60)}&endtime=${t(55)}`; }],
  ['Laevade asukohad', 'Laevad', 'https://meri.digitraffic.fi/api/ais/v1/locations?latitude=59.45&longitude=24.75&radius=5'],
  ['Loomade vaatlused', 'Loomad ja linnud', 'https://api.gbif.org/v1/occurrence/search?country=EE&limit=0'],
  // Mängu andmebaasid keelduvad võõrale vastamast (401 või 403): see tähendab, et nad töötavad ja on lukus.
  ['Mängu kontod', 'Taevaraud: salvestamine kontole', 'https://firestore.googleapis.com/v1/projects/taevaraud/databases/(default)/documents/kasutajad/x', [403]],
  ['Koos mängimine', 'Taevaraud: mäng sõpradega', 'https://taevaraud-default-rtdb.europe-west1.firebasedatabase.app/toad.json', [401]],
];
let koikTeenused = false;
const kontrolliTeenuseid = ainult => Promise.all(TEENUSED.filter(t => !ainult || ainult.includes(t[0])).map(async ([nimi, kus, u, lukus = []]) => {
  const proov = async () => { const t = performance.now(); try { const r = await fetch(typeof u === 'function' ? u() : u, { cache: 'no-store', credentials: 'omit', referrerPolicy: 'no-referrer', signal: AbortSignal.timeout?.(15000) }), b = await r.blob(), ms = performance.now() - t, xml = /xml/.test(b.type) && /ExceptionReport/.test((await b.slice(0, 300).text())); return r.status === 429 ? { s: 'a', j: 'päringute piir on ajutiselt täis' } : (r.ok || lukus.includes(r.status)) && b.size && !xml ? { s: ms > 8000 ? 'a' : 'j', j: ms < 1000 ? 'vastas kohe' : `vastas ${(ms / 1000).toFixed(1).replace('.', ',')} sekundiga` } : { s: 'v', j: `andis vea ${r.status}` }; } catch { return { s: 'v', j: 'ei vasta' }; } };
  let r = await proov(); for (const oota of [2500, 9000]) if (r.s === 'v') { await new Promise(ok => setTimeout(ok, oota)); r = await proov(); } return { nimi, kus, ...r };
}));
/** Teenus võib korraks vait jääda. Kui mõni ei vasta, küsime ainult seda iga minut uuesti, kuni see jälle töötab. */
let kordusAeg; function kontrolliUuesti() {
  clearTimeout(kordusAeg); kordusAeg = 0; const halvad = (avalik.teenused || []).filter(t => t.s === 'v').map(t => t.nimi); if (!halvad.length) return;
  kordusAeg = setTimeout(async () => { if (document.hidden) return kontrolliUuesti(); const R = await kontrolliTeenuseid(halvad); if (avalik.teenused) { avalik.teenused = avalik.teenused.map(t => R.find(r => r.nimi === t.nimi) || t); talletaSeis(); if (R.some(r => r.s !== 'v')) naita(); } kontrolliUuesti(); }, 6e4);
}
function teenuseKaart() {
  const T = [...avalik.teenused || []].sort((a, b) => 'vaj'.indexOf(a.s) - 'vaj'.indexOf(b.s)), halvad = T.filter(t => t.s !== 'j').length, naha = koikTeenused ? T : T.slice(0, Math.max(3, halvad));
  return `${pais('Teiste teenused', T.length - halvad, T.length)}<p class="mut">Siit tulevad kaardid ja andmed otse. Kui mõni ei vasta, on viga seal, mitte sinu lehel.</p>${T.length ? naha.map(t => `<div class="r"><div><b>${t.nimi}</b><small>${esc(t.kus[0].toUpperCase() + t.kus.slice(1))}. ${esc(t.j[0].toUpperCase() + t.j.slice(1))}</small></div>${t.s === 'v' ? markus('vig', 'Ei vasta') : t.s === 'a' ? markus('hil', 'Aeglane') : markus('ok', 'Korras')}</div>`).join('') + (T.length > Math.max(3, halvad) ? `<div class="teod"><button type="button" class="nupp lai" data-s="teenused">${koikTeenused ? 'Näita vähem' : `Näita kõiki ${T.length}`}</button></div>` : '') : `<p class="jutt">${avalik.aeg ? 'Kontroll ei õnnestunud.' : 'Kontrollin …'}</p>`}`;
}
