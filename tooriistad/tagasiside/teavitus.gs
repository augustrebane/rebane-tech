/* Kiri omanikule, kui keegi saadab tagasisidet. Töötab omaniku enda Google Apps Scriptis (script.google.com), võtmeid siin ei ole.
   Kiri läheb sellele kontole, kellele skript kuulub. Kirjas on ainult teadete arv, liik ja leht; teksti ja e-posti näeb halduses.
   Käivita üks kord funktsioon „kaivita“. Edasi vaatab skript iga 10 minuti järel, kas on uusi teateid. */
const BAAS = 'https://rebane-projektid-default-rtdb.europe-west1.firebasedatabase.app', HALDUS = 'https://rebane.tech/haldus/';

function kaivita() {
  loe(Date.now()); // kui andmebaas ei luba lugeda, jääb töö siin veaga seisma
  for (const t of ScriptApp.getProjectTriggers()) ScriptApp.deleteTrigger(t);
  ScriptApp.newTrigger('kontrolli').timeBased().everyMinutes(10).create();
  PropertiesService.getScriptProperties().setProperty('viimati', String(Date.now()));
  kiri('Teavitus töötab', 'Kui keegi saadab lehel rebane.tech tagasisidet, tuleb siia kiri umbes 10 minuti jooksul.');
}

function kontrolli() {
  const P = PropertiesService.getScriptProperties(), viimati = Number(P.getProperty('viimati')) || Date.now() - 6e5, uued = loe(viimati + 1);
  if (!uued.length) return;
  const n = uued.length;
  kiri(n === 1 ? 'Uus teade' : n + ' uut teadet', uued.map(t => (t.liik === 'mote' ? 'Mõte' : 'Mure') + ', leht ' + t.leht).join('\n'));
  P.setProperty('viimati', String(Math.max(...uued.map(t => t.aeg))));
}

function loe(alates) {
  const r = UrlFetchApp.fetch(BAAS + '/teated.json?orderBy=%22aeg%22&startAt=' + alates, { headers: { Authorization: 'Bearer ' + ScriptApp.getOAuthToken() }, muteHttpExceptions: true });
  if (r.getResponseCode() !== 200) throw new Error('Andmebaas vastas ' + r.getResponseCode() + ': ' + r.getContentText().slice(0, 200));
  return Object.values(JSON.parse(r.getContentText()) || {}).sort((a, b) => a.aeg - b.aeg);
}

function kiri(teema, sisu) {
  MailApp.sendEmail(Session.getEffectiveUser().getEmail(), 'rebane.tech: ' + teema, sisu + '\n\nAva haldus: ' + HALDUS);
}
