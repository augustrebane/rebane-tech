// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Sõnaotsing vanades ajalehtedes. Sõnaloend on meie lehel (sonad/, tegi tooriistad/avaandmed/lehetekst.py), sõna täpse koha ja lõigu pildi annab Europeana.
const SONAD = {}, salv = (k, f) => SONAD[k] ??= f().catch(e => { delete SONAD[k]; throw e; }), lihtne = s => s.toLowerCase().replaceAll('w', 'v').replaceAll('ſ', 's');
const kahend = n => salv(n, async () => { const r = await fetch(`sonad/${n}.bin`, { signal: AbortSignal.timeout(20000) }); if (!r.ok) throw Error(n); return new Uint8Array(await r.arrayBuffer()); });
const loend = () => salv('loend', async () => { const d = await hangi('sonad/numbrid.json', 20000); let v = 0; return { a: d.algused.split(' '), p: d.p.map(x => { v += x; const r = v % 372; return [Math.floor(v / 372), Math.floor(r / 31) + 1, r % 31 + 1]; }), l: d.l, k: d.k.split(' ') }; });
const rasi = s => { let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 0x01000193) >>> 0; return h; };
const arv = (b, c) => { let n = 0, s = 1, x; do { x = b[c.i++]; n += (x & 127) * s; s *= 128; } while (x > 127); return n; };
/** Pakitud numbrid: vahe jagatis on ühtedena, jääk k bitiga. */
function lahti2(b, i) { const c = { i }, n = arv(b, c), k = b[c.i++], O = new Array(n); let p = c.i * 8, d = -1; const bitt = () => b[p >> 3] >> 7 - (p++ & 7) & 1; for (let j = 0; j < n; j++) { let q = 0, r = 0; while (bitt()) q++; for (let x = 0; x < k; x++) r = r * 2 + bitt(); d += q * 2 ** k + r + 1; O[j] = d; } return O; }
// Käänete lõpud: „kadriorg“ leiab ka „kadriorgu“ ja „kadriorgi“
const LOPP = /^[aeiou]{0,2}(?:[dtslk]|lt|le|st|sse|ks|ni|na|ta|ga|te|de|tel|tele|telt|test|tesse|teks|tega|del|dele|delt|dest|desse|deks|dega)?$/;
async function sonaks(w) {
  const L = await loend(), koik = w.endsWith('*'), s = koik ? w.slice(0, -1) : w, koht = x => { let a = 0, b = L.a.length; while (b - a > 1) { const m = a + b >> 1; if (L.a[m] <= x) a = m; else b = m; } return a; }, i = koht(s), n = Math.min(koht(s + '\uffff') - i, 7) + 1, M = new Map(), D = new TextDecoder();
  for (const b of await Promise.all(Array.from({ length: n }, (_, j) => kahend(`s/${i + j}`)))) { const c = { i: 0 }; let t = ''; while (c.i < b.length) { const u = b[c.i++], v = b[c.i++]; t = t.slice(0, u) + D.decode(b.subarray(c.i, c.i += v)); const m = arv(b, c); if (t === s || t.startsWith(s) && (koik || s.length > 3 && LOPP.test(t.slice(s.length)))) for (const d of lahti2(b, c.i)) M.has(d) ? M.get(d).push(t) : M.set(d, [t]); c.i += m; } }
  return M;
}
/** Numbrid, kus kaks suure algustähega sõna on kõrvuti: „Jaan Tamm“. Teine sõna võib olla ka käändes. */
async function korvuti(a, b, B) {
  const F = await kahend(`p/${rasi(a) % 512}`), otse = rasi(`${a} ${b}`) >>> 8, X = new Set([otse]), T = new Set(), c = { i: 0 }; for (const L of B.values()) for (const t of L) X.add(rasi(`${a} ${t}`) >>> 8); let h = 0;
  while (c.i < F.length) { h += arv(F, c); let n = arv(F, c), d = 0; const sees = X.has(h); while (n--) { d += arv(F, c); if (sees && (h === otse || B.has(d))) T.add(d); } } return T;
}

let leid = null, otsib = 0;
const pakk = n => n.toLocaleString('en-GB'), numbrit = n => n === 1 ? '1 newspaper issue' : `${pakk(n)} newspaper issues`, KORRAGA = 12;
const nahtav = () => { const L = leid.koik ? leid.eraldi : leid.D; return leid.a === null ? L : L.filter(d => Math.floor(leid.L.p[d][0] / 10) * 10 === leid.a); };
const leiukaart = (d, X = leid) => `<button type="button" class="leid" data-n="${d}" data-q="${esc(X.q)}"><span></span><b>${esc(LEHED[X.L.l[d]][0])}</b><small>${kpv(X.L.p[d])}</small></button>`;
/** Otsib numbrid: { D: leitud numbrid kuupäeva järgi, eraldi: ka need, kus sõnad ei ole kõrvuti, paar: kõrvuti leitud }. */
const sonadeks = q => (lihtne(q).match(/\p{L}+\*?/gu) || []).filter(s => s.replace('*', '').length > 2).slice(0, 4);
const LEITUD = {};
async function otsiNumbrid(q) {
  const S = sonadeks(q), [L, ...M] = await Promise.all([loend(), ...S.map(sonaks), LEHED.length || hangi('lehed.json').then(l => { LEHED = l; })]); M.length = S.length;
  const eraldi = [...M[0].keys()].filter(d => M.every(m => m.has(d))).sort((a, b) => a - b); let D = eraldi, paar = null;
  if (S.length > 1 && !q.includes('*')) { const P = await Promise.all(S.slice(1).map(async (b, i) => { const [x, y] = await Promise.all([korvuti(S[i], b, M[i + 1]), S.length === 2 ? korvuti(b, S[i], M[i]) : new Set()]); return new Set([...x, ...y]); })); paar = P[0]; for (const p of P.slice(1)) paar = new Set([...paar].filter(d => p.has(d))); if (paar.size) D = [...paar].sort((a, b) => a - b); else paar = null; }
  return LEITUD[q] = { q, S, M, L, D, eraldi: paar ? [...new Set([...paar, ...eraldi])].sort((a, b) => a - b) : eraldi, paar };
}
async function leia(q) {
  const nr = ++otsib, K = $('leiud');
  if (!document.body.classList.contains('otsib')) history.pushState(null, '', '#'); history.replaceState(null, '', `#otsi=${encodeURIComponent(q)}`); document.body.classList.add('otsib'); kirjuta(q);
  const teade = t => { K.innerHTML = `${kiri(q)}<p role="status">${t}</p>`; }; if (!sonadeks(q).length) return teade('Type at least three letters.'); teade('Searching …');
  try { const X = await otsiNumbrid(q); if (nr !== otsib) return; leid = { ...X, a: null, koik: false, mitu: KORRAGA }; joonistaLeiud(); } catch (e) { console.warn(e); if (nr === otsib) teade('Search is not responding. Please try again soon.'); }
}
const kiri = q => `<button type="button" class="ainult" data-o="kinni">${esc(q)}<i aria-hidden="true">✕</i><span class="peidus">Close search</span></button>`;
function joonistaLeiud() {
  const K = $('leiud'), { q, D, eraldi, paar, L, S } = leid, X = leid.koik ? eraldi : D, A = {}, mitu = nahtav();
  if (!X.length) { K.innerHTML = `${kiri(q)}<p role="status"><b>Ei leidnud.</b> The newspapers are in Estonian, and old spelling may differ. Try a shorter Estonian word or add an asterisk: ${esc(S[0].slice(0, 6))}*</p>${selgitus()}`; return; }
  for (const d of X) { const a = Math.floor(L.p[d][0] / 10) * 10; A[a] = (A[a] || 0) + 1; } const suurim = Math.max(...Object.values(A));
  K.innerHTML = `${kiri(q)}<p role="status">Found in <b>${numbrit(X.length)}</b>.${paar && !leid.koik ? ' The words are next to each other there.' : S.length > 1 ? ' The words may be in different places on the page.' : ''}</p>
<div class="kymnendid" role="group" aria-label="Choose a decade">${Array.from({ length: 10 }, (_, i) => 1850 + i * 10).map(a => `<button type="button" data-a="${a}" aria-pressed="${leid.a === a}"${A[a] ? '' : ' disabled'} aria-label="${a}. aastad: ${A[a] || 0}"><small>${A[a] ? pakk(A[a]) : ''}</small><i style="height:${A[a] ? Math.max(4, A[a] / suurim * 64).toFixed(0) : 1}px"></i><b>${a}</b></button>`).join('')}</div>
<div class="leiud">${mitu.slice(0, leid.mitu).map(d => leiukaart(d)).join('')}</div>${mitu.length > leid.mitu ? `<button type="button" class="rohkem" data-o="rohkem">Show more</button>` : ''}${paar && !leid.koik && eraldi.length > D.length ? `<button type="button" class="rohkem" data-o="koik">Also show papers where the words are apart (${pakk(eraldi.length)})</button>` : ''}${selgitus()}`;
  K.querySelectorAll('.leid').forEach(b => leiuvaht.observe(b));
}
const selgitus = () => '<p class="vaike">We search 28,128 newspaper issues, mostly from 1880–1945. The text was read by a machine that sometimes misread the old type, so the search does not find everything.</p>';

/** Lehekülje laius ja kõrgus kümnendikmillimeetrites: nendega saab Europeana antud kohad protsentideks. */
const moodud = async (d, s) => { const M = (await salv(`m${d >> 9}`, () => hangi(`sonad/m/${d >> 9}.json`, 15000)))[d & 511], i = Math.max(0, s.match(/(\d+)$/)?.[1] - 1) * 2; if (!M[i]) throw Error('lehe mõõt'); return [M[i], M[i + 1]]; };

/** Kus sõna lehel on: [{ s: pildi aadress, k: [x, y, w, h] protsentides, r: lehe kõrguse ja laiuse suhe }]. */
const kohad = (d, X) => salv(`k${X.q}|${d}`, async () => {
  const { S, M, L, paar } = X, V = S.map((_, i) => (M[i].get(d) || [S[i].replace('*', '')]).slice(0, 5)), vana = t => t.includes('v') ? [t, t.replaceAll('v', 'w')] : [t], fraas = paar?.has(d) ? [[0, 1], [1, 0]].flatMap(([a, b]) => V[a].slice(0, 2).flatMap(x => V[b].slice(0, 3).flatMap(y => x.includes('v') || y.includes('v') ? [`${x} ${y}`, `${x} ${y}`.replaceAll('v', 'w')] : [`${x} ${y}`]))).slice(0, 12) : [];
  const kysi = async T => { const r = await hangi(`https://iiif.europeana.eu/presentation/9200356/BibliographicResource_${parseInt(L.k[d], 36)}/search?pageSize=60&query=${encodeURIComponent(T.join(' '))}`, 15000), A = Object.fromEntries((r.resources || []).map(x => [x['@id'], x.on?.[0]])); return (r.hits || []).map(h => ({ t: lihtne(h.selectors?.[0]?.exact || ''), lause: ['prefix', 'exact', 'suffix'].map(n => h.selectors?.[0]?.[n] || ''), suur: /^\p{Lu}/u.test(h.selectors?.[0]?.exact || ''), on: A[h.annotations?.[0]] })).filter(h => /#xywh=\d/.test(h.on)); };
  let H = []; if (fraas.length) H = (await kysi(fraas.map(f => `"${f}"`))).filter(h => /\s/.test(h.t)); if (!H.length) { const W = V.flat(); H = (await kysi(W.flatMap(vana))).filter(h => W.some(w => h.t.includes(w))); }
  const n = new Set(); return Promise.all(H.filter(h => !n.has(h.on) && n.add(h.on)).map(async h => { const [u, k] = h.on.split('/full/full/0/default.jpg#xywh='), s = u.replace(/^http:/, 'https:'), [w, v] = await moodud(d, s); return { s, suur: h.suur, lause: h.lause, r: v / w, k: k.split(',').map((x, i) => x / (i % 2 ? v : w) * 100) }; }));
});
const leiuvaht = new IntersectionObserver(E => E.forEach(async e => {
  if (!e.isIntersecting) return; const b = e.target, X = LEITUD[b.dataset.q], s = b.querySelector('span'), d = +b.dataset.n; leiuvaht.unobserve(b);
  try {
    const [h] = await kohad(d, X), lae = async u => { for (let k = 0; ; k++) { const i = new Image(); i.alt = ''; i.src = u; try { await i.decode(); return i; } catch (e) { if (k > 1) throw e; await new Promise(r => setTimeout(r, 900 * (k + 1))); } } }; if (!b.isConnected) return;
    if (!h) { const [u] = await kyljed(X.L.k[d]); s.replaceChildren(await lae(`${u}/pct:0,0,100,32/600,/0/default.jpg`)); return; }
    const [x, y, w, k] = h.k, W = Math.min(100, Math.max(w * 1.08, k * h.r * 13)), H = W / 2.1 / h.r, x0 = Math.min(100 - W, Math.max(0, x - (W - w) / 2)), Y = Math.min(100 - H, Math.max(0, y + k / 2 - H / 2)), i = await lae(`${h.s}/pct:${[x0, Y, W, H].map(v => v.toFixed(3)).join()}/600,/0/default.jpg`);
    const m = document.createElement('i'); m.style.cssText = `left:${(x - x0) / W * 100}%;top:${(y - Y) / H * 100}%;width:${w / W * 100}%;height:${k / H * 100}%`; s.replaceChildren(i, m);
  } catch (err) { console.warn(err); const [h] = await kohad(d, X).catch(() => []); s.classList.add('puudu'); s.innerHTML = h?.lause?.[1] ? `<q>… ${esc(h.lause[0])}<mark>${esc(h.lause[1])}</mark>${esc(h.lause[2].replace(/\.{3}$/, ''))} …</q>` : 'The clipping could not be loaded right now. Tap to open the page.'; }
}), { rootMargin: '200px 0px' });
async function avaLeid(b) {
  if (b.disabled) return; b.disabled = true; b.classList.add('ootab'); const X = LEITUD[b.dataset.q], d = +b.dataset.n, l = LEHED[X.L.l[d]], p = kpv(X.L.p[d]);
  try { const [L, H] = await Promise.all([kyljed(X.L.k[d]), kohad(d, X).catch(() => [])]), algus = Math.max(0, L.indexOf(H[0]?.s)); vaata(L.map((u, i) => { const G = H.filter(h => h.s === u).map(h => h.k); return { ...kylgpilt(u, i, l[0], p), margid: G, all: G.length ? 'The place you searched for is yellow.' : 'Tap the page to zoom in.' }; }), algus, l[0]); }
  catch (e) { console.warn(e); const s = b.querySelector('span'); s.classList.add('puudu'); s.textContent = 'The paper could not be opened. Please try again soon.'; } finally { b.disabled = false; b.classList.remove('ootab'); }
}
const otsingKinni = () => { ++otsib; leid = null; document.body.classList.remove('otsib'); $('leiud').innerHTML = ''; };
$('leiud').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; if (b.classList.contains('leid')) return avaLeid(b); const o = b.dataset.o;
  if (o === 'kinni') { kirjuta(''); naita(); } else if (o === 'rohkem') { const n = leid.mitu; leid.mitu += KORRAGA; const uued = nahtav().slice(n, leid.mitu); $('leiud').querySelector('.leiud').insertAdjacentHTML('beforeend', uued.map(d => leiukaart(d)).join('')); [...$('leiud').querySelectorAll('.leid')].slice(n).forEach((k, i) => { leiuvaht.observe(k); if (!i) k.focus({ preventScroll: true }); }); if (nahtav().length <= leid.mitu) b.remove(); }
  else if (o === 'koik') { leid.koik = true; leid.a = null; leid.mitu = KORRAGA; joonistaLeiud(); } else if (b.dataset.a) { const a = +b.dataset.a; leid.a = leid.a === a ? null : a; leid.mitu = KORRAGA; joonistaLeiud(); $('leiud').querySelector(`[data-a="${a}"]`).focus({ preventScroll: true }); }
});

/* Sinu lähedal: lõigud, kus samal ajal kirjutati inimese enda külast või linnast. Koht on see, mille ta on avaandmete lehel valinud. */
const paljas = s => (s || '').replace(/ (küla|alevik|alev|linn|vald|linnaosa|asum)$/, ''), kohaNimed = k => [...new Set([k.asula?.endsWith('linnaosa') ? '' : paljas(k.asula), paljas(k.kov)].filter(n => sonadeks(n).length))];
// Kohanimi on suure algustähega (muidu on „metsa“ lihtsalt mets) ja ei ole lehe päises, kus on alati väljaandmise linn
const hea = h => h.suur && h.k[1] > 14 && h.k[3] < 2;
let lahedalNr = 0;
async function lahedal(d) {
  const nr = ++lahedalNr, K = $('lahedal'), k = omaKoht(); if (!k) { K.innerHTML = ''; $('kohavalik').hidden = false; $('lahedalpais').innerHTML = '<h2>What happened near you?</h2><p>Type your address to see what was written about your area at that time.</p>'; return; }
  $('kohavalik').hidden = true; const N = kohaNimed(k), pais = n => { $('lahedalpais').innerHTML = `<h2>What was written about your area: ${esc(n)}</h2><button type="button" class="muuda">Change place</button>`; }; pais(N[0] || k.t); K.innerHTML = '<p class="mut">Looking for clippings …</p>';
  let vigu = 0; try {
    for (const n of N) {
      const X = await otsiNumbrid(n); if (nr !== lahedalNr) return; const j = jarg(d), L = X.D.map(x => [Math.abs(jarg(X.L.p[x]) - j), x]).sort((a, b) => a[0] - b[0]).slice(0, 9), sobib = [];
      for (let i = 0; i < L.length && sobib.length < 3; i += 3) { const H = await Promise.all(L.slice(i, i + 3).map(([, x]) => kohad(x, X).then(h => h.some(hea) && (h.sort((a, b) => hea(b) - hea(a)), x), () => { vigu++; return null; }))); if (nr !== lahedalNr) return; sobib.push(...H.filter(x => x !== null && x !== false)); }
      if (!sobib.length) continue; pais(n); K.innerHTML = `<div class="leiud">${sobib.slice(0, 3).map(x => leiukaart(x, X)).join('')}</div><button type="button" class="rohkem" data-otsi="${esc(n)}">See all clippings: ${esc(n)}</button>`; K.querySelectorAll('.leid').forEach(b => leiuvaht.observe(b)); return;
    }
    if (vigu) throw Error('lõigud'); K.innerHTML = '<p>We did not find this place name in these papers. Try a larger place nearby.</p>';
  } catch (e) { console.warn(e); if (nr === lahedalNr) K.innerHTML = '<p>The clippings could not be loaded right now. Try again soon.</p>'; }
}
/* Lõigud laeme alles siis, kui inimene jaotiseni jõuab. */
const lahedalvaht = new IntersectionObserver(E => { if (E.some(e => e.isIntersecting)) { lahedalvaht.disconnect(); lahedal(valitud()); } }, { rootMargin: '150px' }), lahedalHiljem = () => { ++lahedalNr; lahedalvaht.disconnect(); if (!$('lahedalpais').innerHTML) $('lahedalpais').innerHTML = '<h2>What was written about your area?</h2>'; lahedalvaht.observe($('lahedalkast')); };
otsing($('kohaotsi'), $('kohavasted'), aadressid, k => { jataKoht(k, true); lahedal(valitud()); });
$('lahedalkast').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.classList.contains('leid')) avaLeid(b); else if (b.classList.contains('muuda')) { $('kohavalik').hidden = false; $('kohaotsi').focus(); } else if (b.dataset.otsi) { leia(b.dataset.otsi); scrollTo({ top: 0, behavior: sujuv() }); } });
