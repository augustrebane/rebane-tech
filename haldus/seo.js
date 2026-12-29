'use strict';
/* SEO töölaud: kuus vaadet külastustest (seo-vaated.js), Google'i otsing ja lehtede kontroll. Kõik on näha siin, Google'i aknaid ei ava.
   Arvud toob taustal tooriistad/statistika/saada.mjs andmebaasi harusse statistika {aeg, vead, kylastused, tunnid, otsing}, mida saab lugeda ainult omanik.
   Lehtede kontroll käib siinsamas brauseris: loeb iga avaliku lehe ja vaatab, kas otsimootor saab kõik vajaliku kätte. */
const TEENUSKONTO = 'statistika@rebane-projektid.iam.gserviceaccount.com', KASK = `gcloud config set project rebane-projektid && gcloud services enable analyticsdata.googleapis.com searchconsole.googleapis.com && gcloud iam service-accounts create statistika && sleep 10 && gcloud projects add-iam-policy-binding rebane-projektid --member=serviceAccount:${TEENUSKONTO} --role=roles/firebasedatabase.admin --condition=None >/dev/null && gcloud iam service-accounts keys create voti.json --iam-account=${TEENUSKONTO} && clear && cat voti.json && rm voti.json`;
let stat = null, statLaetud = false, kyla = null, seoRead = null, seoKaib = false, koikSonad = false, koikVead = false;
const liida = (R, f) => { const M = new Map(); for (const [k, n] of R || []) M.set(f(k), (M.get(f(k)) || 0) + n); return [...M].sort((a, b) => b[1] - a[1]); };
/** Uus seis andmebaasist. kyla kuju kasutab ka nädala kokkuvõte. */
function votaStat(v) {
  statLaetud = v !== null; stat = v?.aeg ? v : null; const k = stat?.kylastused; kyla = k && { ...k, lehed: liida(k.lehed, l => lehenimi(l).replace(/ \(EN\)$/, '')) };
}

/* ---------- Lehtede kontroll ---------- */
const AVALIKUD = LEHED.filter(g => g.kinni || g.nimi === 'Mäng').flatMap(g => g.r).flatMap(([k, , a]) => k === 'taevaraud' ? [a] : [a, a + 'en.html']);
/** Ühe lehe puudused lihtsas keeles. H = lehe tekst, kaart = sitemap.xml aadressid. */
function lehePuudused(a, H, kaart) {
  const d = new DOMParser().parseFromString(H, 'text/html'), P = [], sisu = s => d.querySelector(s)?.content?.trim() || '', nimi = d.title.trim(), kir = sisu('meta[name=description]'), oma = 'https://rebane.tech' + a, keeled = [...d.querySelectorAll('link[rel=alternate][hreflang]')].map(l => l.hreflang);
  if (!nimi) P.push('pealkiri puudub'); else if (nimi.length > 65) P.push(`pealkiri on pikk (${nimi.length} märki), Google lõikab selle ära`); else if (nimi.length < 20) P.push('pealkiri on liiga lühike');
  if (!kir) P.push('kirjeldus puudub'); else if (kir.length > 165) P.push(`kirjeldus on pikk (${kir.length} märki)`); else if (kir.length < 60) P.push('kirjeldus on liiga lühike');
  const h = d.querySelectorAll('h1').length; if (h !== 1) P.push(h ? `suuri pealkirju on ${h}, peab olema üks` : 'suur pealkiri puudub');
  if (/noindex/i.test(sisu('meta[name=robots]'))) P.push('leht on otsingu eest peidus'); if (d.querySelector('link[rel=canonical]')?.getAttribute('href') !== oma) P.push('põhiaadress puudub või on vale');
  if (kaart && !kaart.has(oma)) P.push('puudub failist sitemap.xml'); if (a !== '/taevaraud/' && !(keeled.includes('et') && keeled.includes('en'))) P.push('viide teisele keelele puudub');
  if (!sisu('meta[property="og:image"]')) P.push('jagamispilt puudub'); const l = d.querySelector('script[type="application/ld+json"]'); try { if (!l) P.push('masinloetav kirjeldus puudub'); else JSON.parse(l.textContent); } catch { P.push('masinloetav kirjeldus on vigane'); }
  return { a, nimi, kir, pilt: sisu('meta[property="og:image"]'), P };
}
async function seoKontroll() {
  if (seoKaib) return; seoKaib = true; naita(); const tekst = u => fetch(u, { cache: 'no-cache' }).then(r => r.ok ? r.text() : Promise.reject(Error(r.status))), kaart = await tekst('/sitemap.xml').then(t => new Set([...t.matchAll(/<loc>(.*?)<\/loc>/g)].map(m => m[1])), () => null), R = []; let i = 0;
  await Promise.all(Array.from({ length: 8 }, async () => { while (i < AVALIKUD.length) { const a = AVALIKUD[i++]; R.push(await tekst(a).then(H => lehePuudused(a, H, kaart), () => ({ a, P: ['leht ei avane'] }))); } }));
  for (const [v, n] of [['nimi', 'pealkiri'], ['kir', 'kirjeldus']]) { const M = Map.groupBy ? Map.groupBy(R, r => r[v]) : R.reduce((m, r) => m.set(r[v], [...(m.get(r[v]) || []), r]), new Map()); for (const [k, L] of M) if (k && L.length > 1) L.forEach(r => r.P.push(`sama ${n} on ka lehel ${lehenimi(L.find(x => x !== r).a)}`)); }
  await Promise.all(R.filter(r => r.pilt).map(r => fetch(new URL(r.pilt).pathname, { method: 'HEAD' }).then(x => { if (!x.ok) r.P.push('jagamispilt ei avane'); }, () => {})));
  seoRead = { t: Date.now(), n: R.length, kaart: !!kaart, halvad: R.filter(r => r.P.length).sort((a, b) => b.P.length - a.P.length) }; seoKaib = false; naita();
}

/* ---------- Vaade ---------- */
const kestus = s => s < 60 ? `${Math.round(s)} sekundit` : mitu(Math.round(s / 60), 'minut', 'minutit'), koma = n => String(n).replace('.', ','), arv = n => String(n).replace(/\B(?=(\d{3})+$)/g, '\u00a0');
const muutus = (a, b) => !b ? '' : a === b ? 'sama palju kui enne' : `${Math.abs(Math.round((a - b) / b * 100))}% ${a > b ? 'rohkem' : 'vähem'} kui enne`;
/** Read riba ja arvuga. R = [[nimi, arv]]. */
const ribad = (R, max) => R.map(([n, v]) => `<div class="rb"><p><span>${esc(n)}</span><span>${arv(v)}</span></p><u style="width:${Math.max(1, v / max * 100).toFixed(1)}%"></u></div>`).join('');
/** Päevade tulbad: arv on ainult suurimal, teiste arv ilmub üles, kui tulbale vajutada. */
const tulbad = (V, id) => { if (!V.length) return ''; const max = Math.max(1, ...V.map(v => v[1])), suurim = V.findIndex(v => v[1] === max); return `<div class="tulbad tihe" style="grid-template-columns:repeat(${V.length},minmax(0,1fr))">${V.map(([t, n], i) => `<button type="button" data-paev="${id}" aria-label="${paevake(t)}: ${arv(n)}"><span class="post"><b>${i === suurim ? arv(n) : ''}</b><i style="height:${(n / max * 100).toFixed(1)}%"></i></span></button>`).join('')}</div><div class="telg" aria-hidden="true"><span>${paevake(V[0][0])}</span><span>${paevake(V.at(-1)[0])}</span></div>`; };
const TAKISTUS = { api: 'Google’is on see teenus sisse lülitamata. Tee läbi samm 1.', muu: 'Google viimati ei vastanud. Järgmine katse tuleb umbes tunni pärast.' };
const samm = (n, p, j, nupud) => `<div class="r samm"><span class="ring sin">${n}</span><div><b>${p}</b><small>${j}</small>${nupud ? `<div class="teod">${nupud}</div>` : ''}</div></div>`, viide = (u, t) => `<a class="nupp" href="${u}" target="_blank" rel="noopener">${t}</a>`, konto = '<button type="button" class="nupp" data-g="konto">Kopeeri konto nimi</button>';
const SAMMUD = {
  voti: () => samm(1, 'Tee Google’is lugemise konto', 'Kopeeri käsk, ava Google’i käsurida, kleebi ja vajuta Enter. Lõpus ilmub võti, mis algab märgiga {. Kopeeri see tervenisti.', `<button type="button" class="nupp" data-g="kask">Kopeeri käsk</button>${viide('https://shell.cloud.google.com/?project=rebane-projektid&show=terminal', 'Ava käsurida')}`) + samm(2, 'Pane võti GitHubi', 'Nimeks kirjuta REBANE_ANALYTICS ja sisuks kleebi võti. Ära saada võtit vestlusesse.', `<button type="button" class="nupp" data-g="saladus">Kopeeri nimi</button>${viide('https://github.com/augustrebane/rebane-tech/settings/secrets/actions/new', 'Ava GitHub')}`),
  kylastused: n => samm(n, 'Luba kontol näha külastusi', 'Analyticsis: Admin, Property access management, pluss, lisa konto nimi, roll Viewer.', konto + viide('https://analytics.google.com/analytics/web/#/a/p571784902/admin/suiteusermanagement/property', 'Ava Analytics')),
  otsing: () => samm(1, 'Kopeeri konto nimi', 'See konto loeb arvud siia. Muuta ta midagi ei saa.', konto) + samm(2, 'Ava Search Console', 'Vali Settings, siis Users and permissions ja Add user.', viide('https://search.google.com/search-console', 'Ava Google')) + samm(3, 'Kleebi nimi ja vajuta Add', 'Õiguseks vali Restricted. Kui Google vastab „email not found“, proovi järgmisel päeval uuesti: uut kontot ei tunne ta kohe ära.', ''),
};
/** Google'i otsing 28 päevaga: arvud, klikid päevas, võimalused ja lehed. Otsisõnad ise on esimeses vaates (seo-vaated.js). */
function otsinguKaart() {
  const o = stat?.otsing; if (!o) return ''; const [k, n, p] = o.nyyd, e = o.enne || [0, 0, 0], V = voimalused(), G = liida(o.lehed, lehenimi);
  return `<section class="kaart"><div class="pr"><h2>Google’i otsing</h2><small id="klikipaev" aria-live="polite">28 päeva</small></div><div class="kolm"><div><b>${arv(k)}</b><span>klikki</span><small>${muutus(k, e[0])}</small></div><div><b>${arv(n)}</b><span>korda näidati</span><small>${muutus(n, e[1])}</small></div><div><b>${n ? koma(p) : '–'}</b><span>keskmine koht</span><small>${e[2] && n ? `enne ${koma(e[2])}` : ''}</small></div></div>${tulbad((o.paevad || []).map(([d, x]) => [Date.parse(d + 'T12:00'), x]), 'klikipaev')}<p class="mut">Klikid päevas. Google annab need arvud kaks kuni kolm päeva hiljem.${o.kaart ? o.kaart.vigu ? ` Failis sitemap.xml on ${mitu(o.kaart.vigu, 'viga', 'viga')}.` : ' Lehtede nimekiri (sitemap.xml) on Google’il korras.' : ' Lehtede nimekirja (sitemap.xml) ei ole Google’ile antud.'}</p></section>
    ${V.length || G.length ? `<div class="veerud">${V.length ? `<section class="kaart"><h2>Siit saab juurde</h2><p class="mut">Neid otsitakse, aga rebane.tech ei ole veel esimeste seas.</p>${V.map(([s, , n, p]) => `<div class="r"><div><b>${esc(s)}</b><small>näidati ${mitu(n, 'kord', 'korda')}, koht ${koma(p)}</small></div></div>`).join('')}<div class="teod"><button type="button" class="nupp lai" data-g="voimalus">Kopeeri Claude’ile</button></div></section>` : ''}${G.length ? `<section class="kaart"><div class="pr"><h2>Lehed otsingus</h2><small>klikid, 28 päeva</small></div>${ribad(G.slice(0, 6), Math.max(1, G[0][1]))}</section>` : ''}</div>` : ''}`;
}
/** Otsisõnad, kus leht on teise poole või teise lehe peal: väike parandus toob siin kõige rohkem juurde. */
const voimalused = () => (stat?.otsing?.sonad || []).filter(([, , n, p]) => p > 3.5 && p <= 20 && n >= 10).sort((a, b) => b[2] - a[2]).slice(0, 4);
function kontrolliKaart() {
  const H = seoRead?.halvad || [], nupp = `<button type="button" class="nupp" data-g="kontroll" ${seoKaib ? 'disabled' : ''}>${seoKaib ? 'Kontrollin …' : 'Kontrolli uuesti'}</button>`;
  if (!seoRead) return '<section class="kaart"><h2>Lehtede kontroll</h2><p class="jutt">Loen lehti …</p></section>';
  if (!H.length) return `<section class="kaart rida"><span class="ring roh">${ik('ok', 22)}</span><div><b>Kõik ${seoRead.n} lehte on otsingu jaoks korras</b><small>Kontrollisin pealkirju, kirjeldusi, aadresse, keeli ja jagamispilte ${vanus(seoRead.t).replace('praegu', 'just praegu')}.</small></div>${nupp}</section>`;
  return `<section class="kaart"><div class="pr"><h2>${mitu(H.length, 'leht vajab', 'lehte vajab')} parandamist</h2><small>${vanus(seoRead.t)}</small></div>${H.slice(0, koikVead ? 99 : 5).map(r => `<div class="r"><div><b>${esc(lehenimi(r.a))}</b><small>${esc(r.P.join('; '))}</small></div>${markus('hil', 'Paranda')}</div>`).join('')}<div class="teod">${H.length > 5 ? `<button type="button" class="nupp" data-g="vead">${koikVead ? 'Näita vähem' : `Näita kõiki ${H.length}`}</button>` : ''}<button type="button" class="nupp" data-g="puudused">Kopeeri Claude’ile</button>${nupp}</div></section>`;
}
VAATED.seo = () => ({ pealkiri: 'SEO töölaud', jutt: !statLaetud ? 'Laen arve …' : stat ? `Arvud uuenesid ${vanus(stat.aeg)}.` : 'Kuidas lehte leitakse ja mida parandada.', paiga: seoLeht });
/** Haldus joonistab end iga minut uuesti; siin muutub ainult see osa, mille arvud muutusid, et graafikud ei hakkaks otsast peale. */
function seoLeht(e) {
  if (!seoRead && !seoKaib) setTimeout(seoKontroll); const T = stat?.tunnid, viga = stat?.vead?.tunnid; let ala = $('seokast');
  if (!ala) { e.innerHTML = '<div id="seokast"></div><div id="seokontroll"></div>'; ala = $('seokast'); }
  if (seoVaated.valmis(T)) { if (ala.dataset.olek !== 'vaated') { ala.innerHTML = ''; ala.dataset.olek = 'vaated'; } seoVaated.naita(ala, [stat.aeg, T.aeg, stat.vead?.otsing].join()); const L = $('seolisa'), H = otsinguKaart() + kontrolliKaart(); if (L.dataset.h !== H) { L.innerHTML = H; L.dataset.h = H; } $('seokontroll').innerHTML = ''; return; }
  seoVaated.peata(); ala.dataset.olek = 'ootan'; ala.innerHTML = !statLaetud ? '' : !stat ? `<section class="kaart"><h2>Pane arvud siia käima</h2><p class="mut">Seda on vaja teha üks kord. Edaspidi uuenevad arvud siin ise.</p>${SAMMUD.voti()}${SAMMUD.kylastused(3)}</section>` : viga === 'oigus' ? `<section class="kaart"><h2>Pane arvud siia käima</h2>${SAMMUD.kylastused(1)}</section>` : `<section class="kaart"><h2>Graafikud on kohe valmis</h2><p class="mut">${TAKISTUS[viga] || (T ? 'Loetud on alles esimesed külastused. Graafikud ilmuvad siia, kui arve on kahe päeva jagu.' : 'Arvud tulevad järgmise uuendusega, umbes tunni pärast.')}</p>${kyla ? `<p class="jutt">Viimase 7 päevaga: ${mitu(arv(kyla.inimesi), 'külastaja', 'külastajat')} ja ${mitu(arv(kyla.vaatamisi), 'vaatamine', 'vaatamist')}.</p>` : ''}</section>`;
  $('seokontroll').innerHTML = kontrolliKaart();
}
const paevaarv = b => { const e = $(b.dataset.paev); if (e) e.textContent = b.getAttribute('aria-label'); };
TEOD.seo = b => {
  if (b.dataset.paev) return paevaarv(b);
  switch (b.dataset.g) {
    case 'kask': return kopeeri(KASK); case 'saladus': return kopeeri('REBANE_ANALYTICS'); case 'konto': return kopeeri(TEENUSKONTO); case 'kontroll': return seoKontroll();
    case 'sonad': koikSonad = !koikSonad; return seoVaated.sonad(); case 'vead': koikVead = !koikVead; return naita();
    case 'puudused': return kopeeri(`rebane.tech: paranda nende lehtede leitavust Google’is. Näita muudatusi enne avaldamist.\n\n${seoRead.halvad.map(r => `${r.a}: ${r.P.join('; ')}`).join('\n')}`);
    case 'voimalus': return kopeeri(`rebane.tech: neid sõnu otsitakse Google’is, aga leht ei ole esimeste seas. Paku iga sõna kohta, millist lehte ja mida seal muuta. Näita enne avaldamist.\n\n${voimalused().map(([s, k, n, p]) => `${s}: ${k} klikki, näidati ${n} korda, koht ${koma(p)}`).join('\n')}`);
  }
};
for (const e of ['pointerover', 'focusin']) document.addEventListener(e, x => { const b = x.target.closest?.('[data-paev]'); if (b) paevaarv(b); });
