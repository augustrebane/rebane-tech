// Tagasiside vormi ja halduse Firebase'i seaded. Need ei ole salajased: õigusi kontrollivad andmebaasi reeglid (haldus/firestore.rules).
// Kuni siin on null, ei näita ükski leht tagasiside nuppu ja haldus ütleb, et andmebaas on ühendamata.
window.TAGASISIDE_SEADED ??= null;
if (window.TAGASISIDE_SEADED && !document.querySelector('meta[name=haldus]')) document.head.append(Object.assign(document.createElement('script'), { src: '/tagasiside/nupp.js' }));
