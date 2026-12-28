// Tagasiside vormi ja halduse andmebaas: { databaseURL }. See ei ole salajane: õigusi kontrollivad andmebaasi reeglid (haldus/database.rules.json).
// Kui siin on null, ei näita ükski leht tagasiside nuppu ega omaniku teadet ja haldus ütleb, et andmebaas on ühendamata.
window.TAGASISIDE_SEADED ??= { databaseURL: 'https://rebane-projektid-default-rtdb.europe-west1.firebasedatabase.app' };
/** Viga, mille tekitas külastaja brauseri lisa (krüptorahakott, tõlkija, reklaamitõke), mitte meie leht. s on vea jälg, kui see on teada. */
window.VOORAS_VIGA = (t, s) => /metamask|ethereum|web3|phantom|tronlink|solana|coinbase|wallet|extension/i.test(t) || typeof s === 'string' && /(https?|[\w-]+-extension|webkit-masked-url|user-script):\/\//.test(s) && !s.includes(location.origin);
// Haldus ei vaja siit midagi; mäng (meta tagasiside = vead) saadab ainult vead ega küsi andmebaasist lehe avamisel midagi.
if (window.TAGASISIDE_SEADED && !document.querySelector('meta[name=haldus]')) for (const f of document.querySelector('meta[name=tagasiside][content=vead]') ? ['vead'] : ['vead', 'nupp', 'juhtimine']) document.head.append(Object.assign(document.createElement('script'), { src: `/tagasiside/${f}.js${document.currentScript?.src.match(/\?v=\w+$/)?.[0] || ''}`, async: false }));
