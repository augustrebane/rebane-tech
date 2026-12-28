'use strict';
/* Külastused Google Analyticsist. Luba küsib Google omanikult endalt nupuvajutusega; võti püsib ainult lehe mälus umbes tunni.
   Vara number ei ole salajane: ilma omaniku Google'i kontota ei saa selle järgi midagi lugeda. */
const VARA = '571784902', LUGEMINE = 'https://www.googleapis.com/auth/analytics.readonly', LUBA = 'https://console.cloud.google.com/apis/library/analyticsdata.googleapis.com?project=rebane-projektid';
let gvoti = '', kyla = null, kylaViga = '', kylaKaib = false;
const ALLIKAD = s => /facebook|^fb|instagram/i.test(s) ? 'Facebook' : /google/i.test(s) ? 'Google' : /^\(direct\)$/.test(s) ? 'Otse' : /bing|duckduckgo|yahoo|ecosia/i.test(s) ? 'Muu otsing' : /^\((not set|data not available)\)$/.test(s) ? 'Teadmata' : s;
async function loeKylastused() {
  const paevad = [{ startDate: '13daysAgo', endDate: 'today' }], nadal = [{ startDate: '6daysAgo', endDate: 'today' }], m = (...a) => a.map(name => ({ name }));
  const r = await fetch(`https://analyticsdata.googleapis.com/v1beta/properties/${window.TEST_VARA || VARA}:batchRunReports`, { method: 'POST', headers: { Authorization: 'Bearer ' + gvoti, 'Content-Type': 'application/json' }, signal: AbortSignal.timeout?.(20000), body: JSON.stringify({ requests: [
    { dateRanges: paevad, dimensions: m('date'), metrics: m('activeUsers'), keepEmptyRows: true, orderBys: [{ dimension: { dimensionName: 'date' } }] },
    { dateRanges: nadal, metrics: m('activeUsers', 'userEngagementDuration', 'screenPageViews') },
    { dateRanges: nadal, dimensions: m('pagePath'), metrics: m('screenPageViews'), orderBys: [{ metric: { metricName: 'screenPageViews' }, desc: true }], limit: 100 },
    { dateRanges: nadal, dimensions: m('sessionSource'), metrics: m('sessions'), orderBys: [{ metric: { metricName: 'sessions' }, desc: true }], limit: 50 }] }) });
  const d = await r.json().catch(() => ({})); if (!r.ok) throw Object.assign(Error(d.error?.message || r.status), { kood: r.status, pohjus: JSON.stringify(d.error || '') });
  const read = i => (d.reports[i].rows || []).map(x => [x.dimensionValues?.[0]?.value, ...x.metricValues.map(v => +v.value)]), liida = (R, f) => { const M = new Map(); for (const [k, n] of R) M.set(f(k), (M.get(f(k)) || 0) + n); return [...M].sort((a, b) => b[1] - a[1]); };
  const P = new Map(read(0)), [, inimesi = 0, aeg = 0, vaatamisi = 0] = read(1)[0] || [], vork = Array.from({ length: 14 }, (_, i) => { const t = new Date(); t.setHours(12); t.setDate(t.getDate() - 13 + i); const k = `${t.getFullYear()}${String(t.getMonth() + 1).padStart(2, '0')}${String(t.getDate()).padStart(2, '0')}`; return [+t, P.get(k) || 0]; });
  kyla = { t: Date.now(), vork, inimesi, vaatamisi, kestus: inimesi ? aeg / inimesi : 0, lehed: liida(read(2), l => lehenimi(l).replace(/ \(EN\)$/, '')), allikad: liida(read(3), ALLIKAD) };
}
async function kylastused(uuesti) {
  if (kylaKaib) return; kylaKaib = true; kylaViga = '';
  try {
    if (!gvoti || uuesti) { const p = new A.GoogleAuthProvider(); p.addScope(LUGEMINE); p.setCustomParameters({ login_hint: auth.currentUser.email }); const r = await A.reauthenticateWithPopup(auth.currentUser, p); gvoti = A.GoogleAuthProvider.credentialFromResult(r)?.accessToken || ''; }
    naita(); await loeKylastused();
  } catch (e) {
    console.warn(e.code || e.kood || '', e.message); const p = e.pohjus || ''; if (e.kood === 401) gvoti = '';
    kylaViga = /popup-closed|cancelled/.test(e.code) ? 'Google’i aken suleti enne, kui luba sai antud.' : /popup-blocked/.test(e.code) ? 'Brauser ei lubanud Google’i akent avada. Luba hüpikaknad ja proovi uuesti.' : /user-mismatch/.test(e.code) ? 'Vali Google’i aknas sama konto, millega oled haldusesse sisse loginud.' : /SERVICE_DISABLED|has not been used|is disabled/.test(p) ? 'seadista' : /SCOPE_INSUFFICIENT|insufficient authentication scopes/i.test(p) ? (gvoti = '', 'Google’i aknas jäi linnuke panemata. Proovi uuesti ja luba lugeda Analyticsi andmeid.') : e.kood === 403 ? 'Sellel kontol ei ole õigust neid andmeid lugeda.' : e.kood === 401 ? 'Google’i luba aegus. Vajuta uuesti.' : 'Google Analytics praegu ei vasta. Proovi uuesti.';
  }
  kylaKaib = false; if (vaade === 'kylastused') naita();
}
const kestus = s => s < 60 ? `${Math.round(s)} s` : `${Math.round(s / 60)} min`, ribad = (R, max, yhik = '') => R.map(([n, v]) => `<div class="rb"><p><span>${esc(n)}</span><span>${v}${yhik}</span></p><u style="width:${Math.max(1, v / max * 100).toFixed(1)}%"></u></div>`).join('') || '<p class="jutt">Andmeid veel ei ole.</p>';
VAATED.kylastused = () => {
  const link = '<a class="nupp" href="https://analytics.google.com/" target="_blank" rel="noopener">Ava Analytics</a>', jutt = 'Ainult need, kes lubasid end lugeda.';
  if (!kyla) return { pealkiri: 'Külastused', jutt, html: `<section class="kaart kitsas"><h2>Näita külastusi siin</h2>${kylaViga === 'seadista' ? `<p class="jutt">Google’is on lugemine veel sisse lülitamata. Seda on vaja teha üks kord:</p><ol><li>Ava allolev leht ja vajuta „Enable“ või „Luba“.</li><li>Oota paar minutit ja tule siia tagasi.</li></ol><div class="teod"><a class="nupp pea-nupp" href="${LUBA}" target="_blank" rel="noopener">Ava seadistus</a><button type="button" class="nupp" data-g="uuesti">Proovi uuesti</button></div>` : `<p class="jutt">Google küsib sinult luba Analyticsi andmeid lugeda. Muuta haldus seal midagi ei saa ja luba ei jää kuhugi salvestatuks.</p>${kylaViga ? `<p class="halb" role="alert">${kylaViga}</p>` : ''}<div class="teod"><button type="button" class="nupp pea-nupp" data-g="ava" ${kylaKaib ? 'disabled' : ''}>${kylaKaib ? 'Laen …' : 'Näita külastusi'}</button>${link}</div>`}</section>` };
  const { vork, lehed, allikad } = kyla, max = Math.max(1, ...vork.map(v => v[1])), kokku = allikad.reduce((s, a) => s + a[1], 0) || 1, tipp = vork.reduce((a, b) => b[1] > a[1] ? b : a);
  return { pealkiri: 'Külastused', jutt, arvud: [[vork[13][1], 'täna'], [kyla.inimesi, '7 päeva'], [kestus(kyla.kestus), 'lehel oldi']], html: `<div class="veerud"><div><section class="kaart"><div class="pr"><h2>Külastajad päevas</h2><small id="paevaarv">${paevake(tipp[0])}: ${tipp[1]}</small></div><div class="tulbad">${vork.map(([t, n], i) => `<button type="button" data-g="paev:${i}" aria-label="${paevake(t)}: ${n}"><i class="${i === 13 ? 't' : ''}" style="height:${(n / max * 100).toFixed(1)}%"></i></button>`).join('')}</div><div class="telg" aria-hidden="true"><span>${paevake(vork[0][0])}</span><span>täna</span></div><p class="mut">Tänane arv kasvab veel, Google lisab andmeid mõne tunni jooksul.</p></section></div>
    <div><section class="kaart"><div class="pr"><h2>Enim vaadatud</h2><small>${kyla.vaatamisi} vaatamist</small></div>${ribad(lehed.slice(0, 8), lehed[0]?.[1] || 1)}</section><section class="kaart"><h2>Kust tuldi</h2>${ribad(allikad.slice(0, 6).map(([n, v]) => [n, Math.round(v / kokku * 100)]), 100, '%')}</section></div></div><div class="teod keskel">${link}<button type="button" class="nupp" data-g="uuenda" ${kylaKaib ? 'disabled' : ''}>Uuenda</button></div>${kylaViga ? `<p class="halb" role="alert">${kylaViga === 'seadista' ? 'Google’is on lugemine välja lülitatud.' : kylaViga}</p>` : ''}` };
};
const paevaarv = b => { const [t, n] = kyla.vork[+b.dataset.g.split(':')[1]]; $('paevaarv').textContent = `${paevake(t)}: ${n}`; };
TEOD.kylastused = b => { const g = b.dataset.g; if (!g) return; if (g.startsWith('paev')) return paevaarv(b); kylastused(); };
for (const e of ['pointerover', 'focusin']) document.addEventListener(e, x => { const b = x.target.closest?.('[data-g^="paev"]'); if (b && kyla) paevaarv(b); });
