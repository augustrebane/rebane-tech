/* Halduse SEO töölaua arvud: loeb Google Analyticsi ja Search Console'i ning kirjutab need omaniku andmebaasi (statistika), mida näeb ainult omanik.
   Käib koos andmete uuendusega (.github/workflows/avaandmed.yml). Võti on GitHubi saladuses REBANE_ANALYTICS; ilma selleta ei tee skript midagi.
   Repo ja selle logid on avalikud: ära trüki siin ühtegi arvu, otsisõna ega vastust. */
import { createSign } from 'node:crypto';
const { STATISTIKA_VOTI: VOTI, STATISTIKA_JUUR: JUUR = '' } = process.env, VARA = '571784902', ANDMEBAAS = process.env.STATISTIKA_BAAS || 'https://rebane-projektid-default-rtdb.europe-west1.firebasedatabase.app';
if (!VOTI) { console.log('Võtit ei ole, statistikat ei uuenda.'); process.exit(0); }
const LEHT = 'https://rebane.tech/', KONTO = 'statistika@rebane-projektid.iam.gserviceaccount.com'; // sama nimi mis failis haldus/seo.js; ei ole salajane
const koht = u => JUUR ? JUUR + '/' + u.replace(/^https:\/\//, '') : u; // proovimiseks teine server
const b64 = x => Buffer.from(x).toString('base64url'), kp = n => new Date(Date.now() - n * 864e5).toLocaleDateString('sv-SE', { timeZone: 'Europe/Tallinn' });
/** Vaja on salajast osa; konto nimi on teada ka ilma. Otsime need tekstist üles ka siis, kui kopeerimisel läks sulg kaduma, sisse jäid reavahetused või fail on base64-kujul. Teade ütleb ainult, mis on puudu. */
function loeVoti(t) {
  if (!/BEGIN PRIVATE KEY/.test(t) && /^[\w+/=\s-]{200,}$/.test(t)) t = Buffer.from(t, 'base64').toString();
  t = t.replace(/[\r\n]+/g, '').replace(/\\n/g, ''); const nimi = t.match(/[\w.-]+@[\w-]+\.iam\.gserviceaccount\.com/)?.[0] || KONTO, m = t.match(/-----BEGIN PRIVATE KEY-----(.*?)-----END PRIVATE KEY-----/), sisu = m?.[1].replace(/\s+/g, '');
  const puudu = [!m ? 'salajane osa (private_key)' : !/^[\w+/=]{400,}$/.test(sisu) && 'osa salajasest võtmest (private_key)'].filter(Boolean); if (puudu.length) throw Error('puudu on ' + puudu[0]);
  return { client_email: nimi, private_key: `-----BEGIN PRIVATE KEY-----\n${sisu.match(/.{1,64}/g).join('\n')}\n-----END PRIVATE KEY-----\n` };
}
let V; try { V = loeVoti(VOTI); } catch (e) { console.log('::error::Saladus REBANE_ANALYTICS ei ole terve võtmefail: ' + e.message + '.'); process.exit(1); }

async function luba(...oigused) {
  const t = Math.floor(Date.now() / 1000), sisu = b64('{"alg":"RS256","typ":"JWT"}') + '.' + b64(JSON.stringify({ iss: V.client_email, aud: 'https://oauth2.googleapis.com/token', iat: t, exp: t + 3000, scope: oigused.map(s => 'https://www.googleapis.com/auth/' + s).join(' ') }));
  const r = await fetch(koht('https://oauth2.googleapis.com/token'), { method: 'POST', body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: sisu + '.' + createSign('RSA-SHA256').update(sisu).sign(V.private_key, 'base64url') }) });
  if (!r.ok) throw Error('Google ei võtnud võtit vastu: ' + r.status); return (await r.json()).access_token;
}
const paasja = await luba('analytics.readonly', 'webmasters.readonly', 'firebase.database', 'userinfo.email');
/** Vea liik haldusele: api = teenus on sisse lülitamata, oigus = kontole ei ole ligipääsu antud, muu = Google ei vasta. */
async function kysi(u, keha, votmega = paasja, method = keha ? 'POST' : 'GET') {
  const r = await fetch(koht(u), { method, headers: { Authorization: 'Bearer ' + votmega, 'Content-Type': 'application/json' }, ...(keha ? { body: JSON.stringify(keha) } : {}), signal: AbortSignal.timeout(30000) }), d = await r.json().catch(() => ({}));
  if (!r.ok) throw Object.assign(Error('vastus ' + r.status), { liik: /SERVICE_DISABLED|has not been used|is disabled/.test(JSON.stringify(d)) ? 'api' : r.status === 403 ? 'oigus' : 'muu' }); return d;
}
async function kylastused() {
  const vahemik = (a, b = 'today') => [{ startDate: a, endDate: b }], m = (...a) => a.map(name => ({ name })), jarjest = n => [{ metric: { metricName: n }, desc: true }];
  const { reports } = await kysi(`https://analyticsdata.googleapis.com/v1beta/properties/${VARA}:batchRunReports`, { requests: [
    { dateRanges: vahemik('13daysAgo'), dimensions: m('date'), metrics: m('activeUsers') },
    { dateRanges: vahemik('6daysAgo'), metrics: m('activeUsers', 'userEngagementDuration', 'screenPageViews') },
    { dateRanges: vahemik('13daysAgo', '7daysAgo'), metrics: m('activeUsers') },
    { dateRanges: vahemik('6daysAgo'), dimensions: m('pagePath'), metrics: m('screenPageViews'), orderBys: jarjest('screenPageViews'), limit: 100 },
    { dateRanges: vahemik('6daysAgo'), dimensions: m('sessionSource'), metrics: m('sessions'), orderBys: jarjest('sessions'), limit: 50 }] });
  const read = i => (reports[i].rows || []).map(x => [x.dimensionValues?.[0]?.value ?? '', ...x.metricValues.map(v => +v.value)]), P = new Map(read(0)), [, inimesi = 0, aeg = 0, vaatamisi = 0] = read(1)[0] || [];
  return { paevad: Array.from({ length: 14 }, (_, i) => kp(13 - i)).map(p => [p, P.get(p.replace(/-/g, '')) || 0]), inimesi, enne: read(2)[0]?.[1] || 0, vaatamisi, kestus: inimesi ? Math.round(aeg / inimesi) : 0, lehed: read(3).map(([l, n]) => [l.slice(0, 200), n]), allikad: read(4).map(([a, n]) => [a.slice(0, 80), n]) };
}
/** Kuni 90 päeva tunni kaupa: nendest arvudest joonistab haldus kõik graafikud (haldus/seo-vaated.js). Tund loeb päeva `alates` algusest Eesti aja järgi, leht ja koht on numbrid nimekirjades, read eraldab „;“.
   vaated: tund,allikas,leht,seade,arv; kylastused: tund,allikas,arv; kohalt: tund,koht,arv; kohalehed: päev,koht,leht,arv. Allikas: 0 Google, 1 otse, 2 mujalt, 3 Facebook. Seade: 0 telefon, 1 arvuti, 2 tahvel. Koht: „EE|Tartu“ või „FI|“. */
async function tunnid() {
  const q = (metric, ...d) => ({ dateRanges: [{ startDate: '89daysAgo', endDate: 'today' }], dimensions: d.map(name => ({ name })), metrics: [{ name: metric }], limit: 100000 });
  const { reports } = await kysi(`https://analyticsdata.googleapis.com/v1beta/properties/${VARA}:batchRunReports`, { requests: [q('screenPageViews', 'dateHour', 'sessionSource', 'pagePath', 'deviceCategory'), q('sessions', 'dateHour', 'sessionSource'), q('sessions', 'dateHour', 'countryId', 'city'), q('screenPageViews', 'date', 'countryId', 'city', 'pagePath')] });
  const kellaaeg = z => Date.parse(new Date().toLocaleString('sv-SE', { timeZone: z }).replace(' ', 'T') + 'Z'), nihe = Math.round((kellaaeg('Europe/Tallinn') - kellaaeg(reports[0].metadata?.timeZone || 'Europe/Tallinn')) / 36e5);
  const read = i => (reports[i].rows || []).map(x => [...x.dimensionValues.map(d => d.value), +x.metricValues[0].value]).filter(x => /^\d{8,10}$/.test(x[0])), tund = t => Date.UTC(+t.slice(0, 4), t.slice(4, 6) - 1, +t.slice(6, 8), +t.slice(8)) / 36e5 + (t.length > 8 ? nihe : 0);
  const V = read(0), K = read(1); if (!V.length || !K.length) throw Object.assign(Error('veel tühi'), { liik: 'tyhi' }); const alates = Math.floor([...V, ...K].reduce((m, x) => Math.min(m, tund(x[0])), Infinity) / 24) * 24;
  const allikas = a => /facebook|^fb|instagram/i.test(a) ? 3 : /google/i.test(a) ? 0 : a === '(direct)' ? 1 : 2, seade = d => d === 'mobile' ? 0 : d === 'tablet' ? 2 : 1, nimekiri = () => { const M = new Map(); return { M, nr: x => (M.has(x) || M.set(x, M.size), M.get(x)) }; }, lehed = nimekiri(), kohad = nimekiri();
  const leht = l => lehed.nr(l.replace(/(index|en)\.html$/, '').slice(0, 120)), koht = (r, l) => kohad.nr(r === 'EE' ? 'EE|' + (/^\(/.test(l) ? '' : l.slice(0, 60)) : (/^[A-Z]{2}$/.test(r) ? r : '') + '|');
  const kokku = R => { const M = new Map(); for (const [k, n] of R) M.set(k, (M.get(k) || 0) + n); return [...M].map(([k, n]) => k + ',' + n).join(';'); }, t = x => tund(x) - alates;
  const S = { vaated: kokku(V.map(([h, a, l, d, n]) => [[t(h), allikas(a), leht(l), seade(d)].join(), n])), kylastused: kokku(K.map(([h, a, n]) => [[t(h), allikas(a)].join(), n])), kohalt: kokku(read(2).map(([h, r, l, n]) => [[t(h), koht(r, l)].join(), n])), kohalehed: kokku(read(3).map(([d, r, l, p, n]) => [[Math.max(0, t(d) / 24), koht(r, l), leht(p)].join(), n])) };
  return { alates: new Date(alates * 36e5).toISOString().slice(0, 10), lehed: [...lehed.M.keys()], kohad: [...kohad.M.keys()], ...S, ...(reports.some(r => r.metadata?.subjectToThresholding) ? { peidetud: true } : {}) };
}
/** Google ei lase uut robotkontot Search Console'is käsitsi lisada („email not found“, viga aprillist 2026). Seepärast kinnitab konto end ise: fail google….html lehe juurkaustas näitab Google'ile, et lehe omanik on nõus.
   Faili nimi ei ole salajane. Fail peab alles jääma: kui see kustutada, kaob ka kontolt õigus. Kirjutamisõigust küsime ainult siin, et leht konto nimekirja lisada; kõik muu käib lugemisõigusega. */
async function kinnita() {
  const site = { type: 'SITE', identifier: LEHT }, alus = 'https://www.googleapis.com/siteVerification/v1/', p = await luba('siteverification.verify_only');
  const { token } = await kysi(alus + 'token', { verificationMethod: 'FILE', site }, p); if (!/^google\w+\.html$/.test(token)) throw Error('tundmatu vastus');
  const r = await fetch(koht(LEHT + token)); if (!r.ok || !(await r.text()).includes(token)) { console.log('kinnitamine: lehel ei ole veel faili ' + token); return false; }
  await kysi(alus + 'webResource?verificationMethod=FILE', { site }, p); await kysi('https://www.googleapis.com/webmasters/v3/sites/' + encodeURIComponent(LEHT), null, await luba('webmasters'), 'PUT'); console.log('kinnitamine: korras'); return true;
}
/** Search Console: 28 viimast päeva, mille andmed on valmis (Google hilineb kaks kuni kolm päeva), ja võrdluseks eelmised 28. */
async function otsing() {
  const otsi = async () => { const L = (await kysi('https://www.googleapis.com/webmasters/v3/sites')).siteEntry || []; return ['sc-domain:rebane.tech', LEHT].find(s => L.some(l => l.siteUrl === s && l.permissionLevel !== 'siteUnverifiedUser')); };
  const leht = await otsi() || (await kinnita() && await otsi()); if (!leht) throw Object.assign(Error('leht puudub'), { liik: 'oigus' });
  const alus = 'https://www.googleapis.com/webmasters/v3/sites/' + encodeURIComponent(leht), q = async (a, b, dimensions, rowLimit = 1) => (await kysi(alus + '/searchAnalytics/query', { startDate: kp(a), endDate: kp(b), dimensions, rowLimit })).rows || [], arv = r => [r?.clicks || 0, r?.impressions || 0, Math.round((r?.position || 0) * 10) / 10];
  const [paevad, nyyd, enne, sonad, vanad, L, kaart] = await Promise.all([q(30, 3, ['date'], 40), q(30, 3, []), q(58, 31, []), q(30, 3, ['query'], 50), q(58, 31, ['query'], 500), q(30, 3, ['page'], 50), kysi(alus + '/sitemaps').then(d => d.sitemap || [], () => [])]), P = new Map(paevad.map(r => [r.keys[0], r.clicks])), E = new Map(vanad.map(r => [r.keys[0], arv(r)[2]])), s = kaart.find(k => /sitemap\.xml$/.test(k.path));
  return { paevad: Array.from({ length: 28 }, (_, i) => kp(30 - i)).map(p => [p, P.get(p) || 0]), nyyd: arv(nyyd[0]), enne: arv(enne[0]), sonad: sonad.map(r => [r.keys[0].slice(0, 120), ...arv(r), E.get(r.keys[0]) || 0]), lehed: L.map(r => [new URL(r.keys[0]).pathname.slice(0, 200), ...arv(r)]), ...(s ? { kaart: { vigu: +s.errors || 0, hoiatusi: +s.warnings || 0, lehti: (s.contents || []).reduce((n, c) => n + (+c.submitted || 0), 0) } } : {}) };
}
const R = { aeg: Date.now(), vead: {} }; let halb = 0;
for (const [k, f] of [['kylastused', kylastused], ['tunnid', tunnid], ['otsing', otsing]]) try { R[k] = await f(); console.log(k, 'korras'); } catch (e) { R.vead[k] = e.liik || 'muu'; console.log(`${k}: ${e.liik || e.name}`); }
// kui üks allikas korraks ei vasta, jäävad selle viimased arvud alles
const keha = { 'statistika/aeg': R.aeg, 'statistika/vead': R.vead }; for (const k of ['kylastused', 'tunnid', 'otsing']) if (R[k]) keha[`statistika/${k}`] = { ...R[k], aeg: R.aeg };
const r = await fetch(koht(ANDMEBAAS + '/.json') + (process.env.STATISTIKA_NS ? '?ns=' + process.env.STATISTIKA_NS : ''), { method: 'PATCH', headers: { Authorization: 'Bearer ' + (process.env.STATISTIKA_PROOV || paasja) }, body: JSON.stringify(keha) }); if (!r.ok) { console.log('::error::Andmebaasi ei saanud kirjutada: ' + r.status); halb = 1; }
process.exit(halb);
