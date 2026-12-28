// Tagasiside vormi ja halduse andmebaas: { databaseURL }. See ei ole salajane: õigusi kontrollivad andmebaasi reeglid (haldus/database.rules.json).
// Kui siin on null, ei näita ükski leht tagasiside nuppu ega omaniku teadet ja haldus ütleb, et andmebaas on ühendamata.
window.TAGASISIDE_SEADED ??= { databaseURL: 'https://rebane-projektid-default-rtdb.europe-west1.firebasedatabase.app' };
if (window.TAGASISIDE_SEADED && !document.querySelector('meta[name=haldus]')) document.head.append(Object.assign(document.createElement('script'), { src: '/tagasiside/nupp.js' }), Object.assign(document.createElement('script'), { src: '/tagasiside/juhtimine.js' }));
