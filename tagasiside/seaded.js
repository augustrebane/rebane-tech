// Tagasiside vormi ja halduse andmebaas: { databaseURL }. See ei ole salajane: õigusi kontrollivad andmebaasi reeglid (haldus/database.rules.json).
// Kui siin on null, ei näita ükski leht tagasiside nuppu ega omaniku teadet ja haldus ütleb, et andmebaas on ühendamata.
window.TAGASISIDE_SEADED ??= { databaseURL: 'https://rebane-projektid-default-rtdb.europe-west1.firebasedatabase.app' };
// Haldus ei vaja siit midagi; mäng (meta tagasiside = vead) saadab ainult vead ega küsi andmebaasist lehe avamisel midagi.
if (window.TAGASISIDE_SEADED && !document.querySelector('meta[name=haldus]')) for (const f of document.querySelector('meta[name=tagasiside][content=vead]') ? ['vead'] : ['vead', 'nupp', 'juhtimine']) document.head.append(Object.assign(document.createElement('script'), { src: `/tagasiside/${f}.js`, async: false }));
