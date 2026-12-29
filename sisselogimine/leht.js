'use strict';
/* Omaniku sisselogimine. Omaniku tunneb ära andmebaas: võõra kontoga ei saa sealt ühtegi rida lugeda. Aadress ?leht=haldus viib pärast sisselogimist otse haldusse. */
const $ = i => document.getElementById(i), S = window.TAGASISIDE_SEADED && { ...window.TOOLAUA_SEADED, ...window.TAGASISIDE_SEADED }, SDK = 'https://www.gstatic.com/firebasejs/13.5.1/firebase-';
const EDASI = { haldus: '/haldus/', projektid: '/projektid/' }, soov = new URLSearchParams(location.search).get('leht'), siht = Object.hasOwn(EDASI, soov) ? EDASI[soov] : null; let A, auth, kontroll = 0;
const naita = ({ p = 'Logi sisse', jutt, vale = '', nupp = '', valik = false }) => { $('pealkiri').textContent = p; $('jutt').textContent = jutt; $('vale').hidden = !vale; $('vale').textContent = vale; $('sisse').hidden = !nupp; $('sisse').disabled = false; $('sisse').querySelector('span').textContent = nupp; $('valik').hidden = !valik; };
const JUTT = 'Siit pääseb lehe rebane.tech haldusse ja projektide juurde. Need avanevad ainult omanikule.', NUPP = 'Logi sisse Google’iga';
/** true: omanik, false: võõras. Muu vastus on viga. */
async function omanik(k) { const u = new URL(S.databaseURL); u.pathname = '/teated.json'; for (const [n, v] of [['orderBy', '"$key"'], ['limitToFirst', 1], ['auth', await k.getIdToken()]]) u.searchParams.set(n, v); const r = await fetch(u, { cache: 'no-store', credentials: 'omit' }); if (r.ok) return true; if (r.status === 401 || r.status === 403) return false; throw Error('andmebaas ' + r.status); }
async function seis(k) {
  const nr = ++kontroll; if (!k) return naita({ jutt: JUTT, nupp: NUPP }); naita({ jutt: 'Kontrollin kontot …' });
  let o; try { o = await omanik(k); } catch (e) { console.warn(e); if (nr === kontroll) naita({ jutt: JUTT, vale: 'Andmebaas praegu ei vasta. Värskenda lehte ja proovi uuesti.' }); return; } if (nr !== kontroll) return;
  if (!o) return naita({ jutt: JUTT, vale: 'Sellel kontol ei ole siia ligipääsu.', nupp: 'Vali teine konto' });
  if (siht) return location.replace(siht); naita({ p: 'Tere!', jutt: 'Oled sisse logitud. Kuhu lähme?', valik: true });
}
$('sisse').onclick = () => {
  const p = new A.GoogleAuthProvider(); p.setCustomParameters({ prompt: 'select_account' }); $('sisse').disabled = true; $('vale').hidden = true;
  A.signInWithPopup(auth, p).catch(e => { if (/popup-closed|cancelled-popup/.test(e.code)) return; console.warn(e); $('vale').hidden = false; $('vale').textContent = /popup-blocked/.test(e.code) ? 'Brauser ei lubanud Google’i akent avada. Luba hüpikaknad ja proovi uuesti.' : 'Sisselogimine ei õnnestunud. Proovi uuesti.'; }).finally(() => { $('sisse').disabled = false; });
};
$('valja').onclick = () => A.signOut(auth).catch(console.warn);
(async () => {
  if (!S?.databaseURL) return naita({ jutt: 'Andmebaas ei ole veel ühendatud.' });
  try { const { emulaator, ...s } = S, [app, a] = await Promise.all(['app', 'auth'].map(n => import(SDK + n + '.js'))); A = a; auth = A.getAuth(app.initializeApp(s)); auth.languageCode = 'et'; if (emulaator) { A.connectAuthEmulator(auth, 'http://127.0.0.1:' + emulaator.auth, { disableWarnings: true }); window.__t = { A, auth }; } }
  catch (e) { console.warn(e); return naita({ jutt: JUTT, vale: 'Sisselogimine ei laadinud. Värskenda lehte.' }); }
  A.onAuthStateChanged(auth, seis);
})();
