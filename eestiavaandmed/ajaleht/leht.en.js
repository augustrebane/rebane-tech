// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Päev ajalehes: Rahvusraamatukogu ajaleheküljed Europeana kaudu (vaba kasutus), sündmused Vikipeediast (tooriistad/avaandmed/ajalugu.py)
const KUUD = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'], NADAL = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], VANIM = 1852, UUSIM = 1946, SADA = () => Math.min(UUSIM, tana.getFullYear() - 100);
const tana = new Date(), taida = (el, L, v) => { el.innerHTML = L.map(([a, t]) => `<option value="${a}">${t}</option>`).join(''); el.value = v; }, loe = id => +$(id).value, kpv = ([a, k, p]) => `${p} ${KUUD[k - 1]} ${a}`, aastat = n => n === 1 ? '1 year' : `${n} years`;
let jrk = 0, LEHED = [], ainult = null, puudu = 0; const kuuFail = {}, aastaFail = {}, lahti = {};
/* Kuupäev on see, mis seisab ajalehe peal: kuni 31. jaanuarini 1918 kehtis Eestis vana kalender. */
const vanaAeg = ([a, k]) => a < 1918 || a === 1918 && k === 1, paevi = (k, a) => k === 2 && a < 1918 && a % 4 === 0 ? 29 : new Date(Date.UTC(a, k, 0)).getUTCDate();
const uus = ([a, k, p]) => { const t = Date.UTC(a, k - 1, p) + (vanaAeg([a, k]) ? (a > 1900 || a === 1900 && k > 2 ? 13 : 12) * 864e5 : 0), d = new Date(t); return [d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate(), d.getUTCDay()]; };
const jarg = ([a, k, p]) => a * 372 + k * 31 + p, sama = (x, y) => x.join() === y.join(), valitud = () => [loe('aasta'), loe('kuu'), loe('paev')];
const meelde = (M, k, f) => M[k] ??= hangi(f).catch(e => { delete M[k]; throw e; }), aasta = a => a < VANIM || a > UUSIM ? Promise.resolve({}) : meelde(aastaFail, a, `aastad/${a}.json`);
/** Aasta päevad, mille kohta on lehti; valitud ajalehe puhul ainult tema omad. */
const paevad = (a, A) => Object.keys(A).filter(k => ainult === null || A[k].some(n => n[0] === ainult)).map(k => [a, ...k.split('-').map(Number)]);
/** Lähim ajalehega päev; suund 1 või −1 otsib ainult sinnapoole ja päeva ennast ei arvesta. */
async function lahim(d, suund = 0) {
  const j = jarg(d); let parim = null; const vota = L => { for (const x of L) { const v = jarg(x) - j; if (suund ? v * suund > 0 : true) if (!parim || Math.abs(v) < Math.abs(jarg(parim) - j)) parim = x; } };
  for (let n = 0; n <= UUSIM - VANIM; n++) { const Y = (suund ? [d[0] + n * suund] : n ? [d[0] - n, d[0] + n] : [d[0]]).filter(a => a >= VANIM && a <= UUSIM); if (!Y.length && suund) break; (await Promise.all(Y.map(async a => paevad(a, await aasta(a))))).forEach(vota); if (parim && Math.abs(jarg(parim) - j) < (n + (suund ? 0 : .5)) * 372) break; if (parim && suund) break; }
  return parim;
}
function sea() { const n = paevi(loe('kuu'), loe('aasta')), v = Math.min(loe('paev') || 1, n); if ($('paev').options.length !== n) taida($('paev'), Array.from({ length: n }, (_, i) => [i + 1, i + 1]), v); }

/* Ajalehe leheküljed: loend tuleb Europeanast siis, kui kaart on nähtaval. */
const kyljed = id => lahti[id] ??= hangi(`https://iiif.europeana.eu/presentation/9200356/BibliographicResource_${parseInt(id, 36)}/manifest`, 15000).then(d => { const C = (d.sequences?.[0]?.canvases || []).filter(c => c.images?.[0]?.resource?.service?.['@id']), L = C.map(c => c.images[0].resource.service['@id'].replace(/^http:/, 'https:')); if (!L.length) throw Error('leheküljed'); return L; }).catch(e => { delete lahti[id]; throw e; });
const kaanevaht = new IntersectionObserver(E => E.forEach(async e => { if (!e.isIntersecting) return; const b = e.target; kaanevaht.unobserve(b); const s = b.querySelector('span'); try { const [u] = await kyljed(b.dataset.id), i = new Image(); i.alt = ''; i.src = `${u}/full/500,/0/default.jpg`; await i.decode(); s.replaceChildren(i); } catch { s.classList.add('puudu'); s.textContent = 'The picture could not be loaded'; } }), { rootMargin: '0px 200px' });
const lk = n => n === 1 ? '1 page' : `${n} pages`;
const kaas = ([i, id, n]) => { const l = LEHED[i]; return `<button type="button" class="leheke" data-id="${id}" data-l="${i}"><span></span><b>${esc(l[0])}</b><small>${esc([l[4] ? (l[4][0] === 'v' ? 'in Russian and German' : 'in German') : l[1], lk(n)].filter(Boolean).join(', '))}</small></button>`; };
const kylgpilt = (u, i, nimi, d) => ({ url: `${u}/full/1000,/0/default.jpg`, osa: (k, w) => `${u}/pct:${k.join()}/${w},/0/default.jpg`, alt: `${nimi}, page ${i + 1}`, silt: d, all: 'Tap the page to zoom in.' });
async function ava(b) {
  if (b.disabled) return; b.disabled = true; b.classList.add('ootab'); const l = LEHED[+b.dataset.l], d = b.dataset.p;
  try { const L = await kyljed(b.dataset.id); vaata(L.map((u, i) => kylgpilt(u, i, l[0], d)), 0, l[0]); } catch { b.querySelector('span').textContent = 'The paper could not be opened. Please try again soon.'; } finally { b.disabled = false; b.classList.remove('ootab'); }
}

async function naita() {
  sea(); if (document.body.classList.contains('otsib')) otsingKinni(); const nr = ++jrk, d = valitud(), g = uus(d); history.replaceState(null, '', `#${d.join('-')}`);
  const taisi = tana.getFullYear() - g[0] - (tana.getMonth() + 1 < g[1] || tana.getMonth() + 1 === g[1] && tana.getDate() < g[2] ? 1 : 0), tapselt = tana.getMonth() + 1 === g[1] && tana.getDate() === g[2];
  document.querySelectorAll('#valik .nool').forEach(b => { b.disabled = false; });
  $('vastus').innerHTML = `${puudu ? `<p><b>There are no papers from ${puudu} here. Showing the same day in ${d[0]}.</b></p>` : ''}<p>${NADAL[g[3]]}. ${tapselt ? `Exactly ${aastat(taisi)} ago.` : `More than ${aastat(taisi)} ago.`}${vanaAeg(d) ? ` The old calendar was in use then; by today’s calendar it was ${kpv(g)}.` : ''}</p>`;
  puudu = 0; $('ainult').innerHTML = ainult === null ? '' : `<button type="button" class="ainult">Only ${esc(LEHED[ainult][0])}<i aria-hidden="true">✕</i><span class="peidus">Show all newspapers</span></button>`;
  lahedalHiljem(); const lubadus = Promise.all([aasta(d[0]), LEHED.length || meelde(lahti, 'loend', 'lehed.json').then(L => { LEHED = L; })]);
  meelde(kuuFail, g[1], `${g[1]}.json`).then(S => { if (nr === jrk) juhtus(S[g[2]] || [], g[0]); }, () => { if (nr === jrk) $('juhtus').innerHTML = '<p>Events could not be loaded. Please try again soon.</p>'; });
  try {
    const [A] = await lubadus, siin = d.slice(1).join('-'); let p = d, X = A[siin]?.filter(n => ainult === null || n[0] === ainult);
    if (!X?.length) { p = await lahim(d); if (nr !== jrk) return; X = p ? (await aasta(p[0]))[p.slice(1).join('-')].filter(n => ainult === null || n[0] === ainult) : []; }
    if (nr !== jrk) return; const L = $('lehed'); if (!X.length) { L.innerHTML = '<p>There are no papers from this time here. Try another year.</p>'; return; }
    L.innerHTML = `${sama(p, d) ? '' : `<p class="lahim">There is no paper from this day here. The nearest is from <b>${kpv(p)}</b>.</p>`}${rada(X.map(kaas), 'Newspapers from this day', X.length === 1 ? 'lehed yks' : 'lehed')}`;
    L.querySelectorAll('.leheke').forEach(b => { b.dataset.p = kpv(p); kaanevaht.observe(b); });
  } catch (e) { console.warn(e); if (nr === jrk) $('lehed').innerHTML = '<p>Newspapers could not be loaded. Please try again soon.</p>'; }
}
/** Sama päev läbi ajaloo: kõigepealt valitud aasta, siis Eesti sündmused ja siis maailm. */
function juhtus(P, a) {
  const sel = P.filter(s => s[0] === a), ule = P.filter(s => s[0] !== a), ring = X => X.sort((x, y) => Math.abs(x[0] - a) - Math.abs(y[0] - a)), read = X => `<ul class="aastad" lang="et">${X.sort((x, y) => x[0] - y[0]).map(([y, x]) => `<li><b>${y}</b><span>${esc(x)}</span></li>`).join('')}</ul>`, E = ring(ule.filter(s => s[2])), M = ring(ule.filter(s => !s[2]));
  if (!P.length) { $('juhtus').innerHTML = ''; return; }
  const osa = X => read(X.slice(0, 6)) + (X.length > 6 ? `<details class="veel"><summary>Show more (${X.length - 6})</summary>${read(X.slice(6))}</details>` : '');
  $('juhtus').innerHTML = `${sel.length ? `<h2>What happened on this day</h2><p class="mut">These texts are in Estonian.</p>${read(sel)}` : ''}<h2>On this date in other years</h2>${sel.length ? '' : '<p class="mut">These texts are in Estonian.</p>'}<div class="kaks">${E.length ? `<div><h3>In Estonia</h3>${osa(E)}</div>` : ''}${M.length ? `<div><h3>Elsewhere in the world</h3>${osa(M)}</div>` : ''}</div>`;
}
const vali = ([a, k, p]) => { $('aasta').value = a; $('kuu').value = k; sea(); $('paev').value = p; return naita(); };

/** Otsing: kuupäev mitmel kujul, ajalehe nimi või sõna, mida otsida lehtede tekstist (otsing.js). */
async function otsi(q) {
  const n = lame(q); let m, d = null; const kuu = s => KUUD.findIndex(k => lame(k).startsWith(s.slice(0, Math.max(3, s.length)))) + 1;
  if ((m = q.trim().match(/^(\d{1,2})[.\/\s-]+(\d{1,2})[.\/\s-]+(\d{4})\.?$/))) d = [+m[3], +m[2], +m[1]]; else if ((m = n.match(/^(\d{1,2})\s*([a-z]{3,})\s*(\d{4})$/))) d = [+m[3], kuu(m[2]), +m[1]]; else if ((m = n.match(/^([a-z]{3,})\s*(\d{4})$/)) && kuu(m[1])) d = [+m[2], kuu(m[1]), 1]; else if ((m = n.match(/^(\d{4})( a.*)?$/))) d = [+m[1], loe('kuu'), loe('paev')];
  if (d) {
    d[2] = Math.min(d[2], d[1] >= 1 && d[1] <= 12 ? paevi(d[1], d[0]) : 0); if (d[2] < 1) return Object.assign([], { teade: 'There is no such date.' });
    if (d[0] < VANIM || d[0] > UUSIM) { const e = [d[0] < VANIM ? VANIM : SADA(), d[1], d[2]]; return [{ t: kpv(e), pikk: `No papers from ${d[0]} here, only ${VANIM}–${UUSIM}. See the same day in this year.`, d: e, puudu: d[0] }]; } return [{ t: kpv(d), pikk: 'Show papers from this day', d }];
  }
  if (!LEHED.length) LEHED = await hangi('lehed.json'); const R = LEHED.map((l, i) => ({ t: l[0], pikk: [l[1], l[2] === l[3] ? l[2] : `${l[2]}–${l[3]}`].filter(Boolean).join(', '), i, k: lame(l[0]).indexOf(n) })).filter(x => x.k >= 0).sort((a, b) => (a.k > 0) - (b.k > 0) || a.i - b.i).slice(0, 6);
  if ((q.match(/\p{L}/gu) || []).length > 2) { const x = { t: q.trim(), pikk: 'Search the newspaper text', q: q.trim() }; R[0] && lame(R[0].t) === n ? R.splice(1, 0, x) : R.unshift(x); }
  return R.length ? R : Object.assign([], { teade: 'Type a word, the name of a newspaper or a date, for example 28.12.1926.' });
}
const kirjuta = otsing($('otsi'), $('vasted'), otsi, async x => { if (x.q) return leia(x.q); if (x.d) { ainult = null; puudu = x.puudu || 0; return vali(x.d); } ainult = x.i; const l = LEHED[x.i], [a, k, p] = valitud(), d = await lahim([Math.max(l[2], Math.min(l[3], a)), k, p]); vali(d || [l[2], 1, 1]); });

taida($('kuu'), KUUD.map((k, i) => [i + 1, k]), tana.getMonth() + 1); taida($('aasta'), Array.from({ length: UUSIM - VANIM + 1 }, (_, i) => [UUSIM - i, UUSIM - i]), SADA()); sea(); $('paev').value = tana.getDate();
$('valik').addEventListener('change', naita); $('valik').addEventListener('click', async e => { const b = e.target.closest('[data-s]'); if (!b) return; b.disabled = true; let d; try { d = await lahim(valitud(), +b.dataset.s); if (d) await vali(d); } catch { d = 1; $('lehed').innerHTML = '<p>Newspapers could not be loaded. Please try again soon.</p>'; } finally { b.disabled = !d; } });
$('lehed').addEventListener('click', e => { const b = e.target.closest('.leheke'); if (b) ava(b); }); $('ainult').addEventListener('click', e => { if (e.target.closest('button')) { ainult = null; kirjuta(''); naita(); } });
document.querySelector('.kiibid').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.q) return leia(b.dataset.q); ainult = null; kirjuta(''); const D = b.dataset.d; if (D === 'juhu') vali([1890 + Math.floor(Math.random() * 51), 1 + Math.floor(Math.random() * 12), 1 + Math.floor(Math.random() * 28)]); else if (D) vali(D.split('-').map(Number)); else vali([SADA(), tana.getMonth() + 1, Math.min(tana.getDate(), paevi(tana.getMonth() + 1, SADA()))]); });
const algus = () => { const o = location.hash.match(/^#otsi=(.+)/); if (o) { try { leia(decodeURIComponent(o[1]).slice(0, 80)); return 1; } catch { /* vigane aadress: näitame kuupäeva */ } } const m = location.hash.match(/^#(\d{4})-(\d{1,2})-(\d{1,2})$/)?.slice(1).map(Number); if (m && m[0] >= VANIM && m[0] <= UUSIM && m[1] >= 1 && m[1] <= 12 && m[2] >= 1 && m[2] <= paevi(m[1], m[0])) return vali(m), 1; };
algus() || naita(); addEventListener('hashchange', () => { if (!algus() && document.body.classList.contains('otsib')) { kirjuta(''); naita(); } });
