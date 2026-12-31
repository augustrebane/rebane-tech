// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Nimede statistika: Statistikaameti rahvastikuregistri andmed 1. jaanuari 2026 seisuga, failid nime esitähe järgi (tooriistad/avaandmed/ajalugu.py)
const MK = ['Harju', 'Hiiu', 'Ida-Viru', 'Jõgeva', 'Järva', 'Lääne', 'Lääne-Viru', 'Põlva', 'Pärnu', 'Rapla', 'Saare', 'Tartu', 'Valga', 'Viljandi', 'Võru'], VAN = ['0–4', '5–9', '10–14', '15–19', '20–24', '25–29', '30–34', '35–39', '40–44', '45–49', '50–54', '55–59', '60–64', '65–69', '70–74', '75–79', '80–84', '85+'], KUUL = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const lahti = {}, voti = s => s.toLocaleUpperCase('et').normalize('NFC'), kirje = (n, L) => { const v = voti(n); for (const k in L) if (voti(k) === v) return [k, L[k]]; };
/** Nimede fail tuleb esitähe järgi, seega ei lähe kirjutatud nimi kuhugi. */
const taht = n => { const k = voti(n).codePointAt(0).toString(16); return lahti[k] ??= hangi(`andmed/${k}.json`).catch(e => { delete lahti[k]; if (/andmed/.test(e.message)) return { e: {}, p: {} }; throw e; }); };
const inimest = (m, n) => [m > 0 && `${nf(m)} ${m === 1 ? 'man' : 'men'}`, n > 0 && `${nf(n)} ${n === 1 ? 'woman' : 'women'}`].filter(Boolean).join(' and '), kohal = (m, n, a, b, e) => [m > 0 && a && `no. ${nf(a)} ${e ? 'among men’s names' : 'among men'}`, n > 0 && b && `no. ${nf(b)} ${e ? 'among women’s names' : 'among women'}`].filter(Boolean).join(' and ');
const mitu = r => Math.max(r[0], 0) + Math.max(r[1], 0), PRAEGU = 2026;
/** Edetabelid ja maakondade kaart tulevad ühe korra; tuntud inimesed kahe esimese tähe järgi (tooriistad/avaandmed/nimed.py). */
let E, KAART; const alus = Promise.all([hangi('edetabel.json'), hangi('maakonnad.json')]).then(([a, b]) => { E = a; KAART = b; });
const tuttav = {}, tuntud = n => { const k = [...voti(n)].slice(0, 2).map(c => c.codePointAt(0).toString(16)).join('-'); return tuttav[k] ??= hangi(`tuntud/${k}.json`).catch(() => ({ e: {}, p: {} })); };
const tulbad = (L, silt) => { const max = Math.max(...L.map(l => l[1])); return `<ul class="nimeread" aria-label="${silt}">${L.map(([n, v]) => `<li><span>${n}</span><i style="--p:${(v / max * 100).toFixed(1)}%"></i><b>${nf(v, 1)}</b></li>`).join('')}</ul>`; };
const numbrid = (L, silt) => `<details class="numbrid"><summary>All numbers</summary>${tulbad(L, silt)}</details>`;
const synnid = i => i === 17 ? `before ${PRAEGU - 85}` : `in ${PRAEGU - 5 - 5 * i}–${PRAEGU - 1 - 5 * i}`;
const liigipilt = (n, klass) => E.fotod[n] ? `<img src="pildid/${E.fotod[n][0]}.webp" alt="" width="480" height="360"${klass ? '' : ' loading="lazy"'}>` : '';
const RYHM = { loomad: ['Animals', 'Where this animal has been seen'], linnud: ['Birds', 'Where this bird has been seen'], kalad: ['Fish', 'Where this fish has been seen'], puud: ['Trees'], ametid: ['Trades'], maastik: ['Landscape'], ilm: ['Weather and time'] };

/** Nimi, selle kandjate arv ja kõige tähtsam lühidalt. Loomanime juures on looma pilt. */
function esikaart(n, r, e) {
  const [m, w, km, kw, kesk, , , , kuud, pv] = r, s = mitu(r), kuu = kuud.length ? kuud.indexOf(Math.max(...kuud)) : -1, f = !e && E.fotod[n], koht = kohal(m, w, km, kw, e);
  const F = [kesk && ['Average age', `${kesk}`], kuu >= 0 && ['Most birthdays', KUUL[kuu]], pv && ['Name day', pv.replace(/^(\d+)\. (\S+)/, (x, a, b) => a + ' ' + ({ jaanuar: 'January', veebruar: 'February', märts: 'March', aprill: 'April', mai: 'May', juuni: 'June', juuli: 'July', oktoober: 'October', november: 'November', detsember: 'December', august: 'August', september: 'September' }[b] || b))]].filter(Boolean);
  return `<section class="kast nimi${f ? ' pildiga' : ''}"><div><p class="mut">${e ? 'First name' : 'Surname'}</p><h2>${esc(n)}</h2><p class="suur"><b>${nf(s)}</b> ${m > 0 && w > 0 ? 'people' : m > 0 ? 'men' : 'women'}</p>
<p>${s > 1 ? `One in ${nf(Math.round((E.rahvas[0] + E.rahvas[1]) / s))} people in Estonia is called ${esc(n)}. ${s > 100 ? `Together they would fill ${nf(Math.ceil(s / 50))} buses.` : s > 50 ? 'Together they would fit in two buses.' : 'Together they would fit in one bus.'}` : ''}</p>
<p class="mut">${m > 0 && w > 0 ? inimest(m, w) + '. ' : ''}${koht ? `By popularity: ${koht}.` : ''}</p>${F.length ? `<dl class="naitajad">${F.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>` : ''}</div>${f ? `<figure>${liigipilt(n, 1)}<figcaption>Photo: <a href="${esc(f[2])}" target="_blank" rel="noopener">${esc(f[1])}</a></figcaption>${f[4] ? `<a class="nupp" href="../loomad/en.html#${f[4]}">${RYHM[f[3]][1]}</a>` : ''}</figure>` : ''}</section>`;
}
const kelle = (n, uks) => uks ? '' : `: ${esc(n)}`;
function tuntudKast(n, t, e, uks) {
  if (!t) return ''; const [arv, L, muud = []] = t; for (const x of L) INIMESED.set(x[0], x);
  return `<section class="kast tuntud"><h2>${L.length === 1 && arv === 1 ? 'A well-known namesake' : 'Well-known namesakes'}${kelle(n, uks)}</h2><p class="mut">Estonian Wikipedia has articles on ${arv === 1 ? 'one person' : `${nf(arv)} people`} whose ${e ? 'first name' : 'surname'} is ${esc(n)}.</p>${rada(L.map(inimesekaart), 'Well-known namesakes', 'kaardid portreed')}${muud.length ? `<details class="numbrid"><summary>Show all</summary><div class="kiibid">${muud.map(w => `<button type="button" data-w="${esc(w)}">${esc(nimeosa([w]))}</button>`).join('')}</div></details>` : ''}</section>`;
}
/** Eesti kaart: mida tumedam maakond, seda rohkem on seal selle nimega inimesi 10 000 elaniku kohta. */
function kuskast(n, r, uks) {
  const mk = MK.map((_, i) => r[7][i] || 0), max = Math.max(...mk), top = mk.indexOf(max); if (!max) return '';
  return `<section class="kast kus"><h2>${uks ? 'Where do they live?' : `Where do people named ${esc(n)} live?`}</h2><p class="seletus2" aria-live="polite">Most common in ${MK[top]} County: <b>${nf(max, 1)}</b> people per 10,000 residents.</p><svg viewBox="-2 -2 ${KAART.w + 4} ${KAART.h + 4}" role="img" aria-label="Map of Estonia: ${esc(n)} by county">${KAART.k.map(([k, d], i) => `<path d="${d}" data-m="${i}" data-v="${mk[i]}" style="--o:${mk[i] ? (.14 + .86 * mk[i] / max).toFixed(2) : .04}"${i === top ? ' class="sees"' : ''}/>`).join('')}</svg><p class="kaardiskaala"><span>fewer</span><i></i><span>more</span></p>${numbrid(MK.map((k, i) => [k + ' County', mk[i]]).filter(k => k[1]).sort((a, b) => b[1] - a[1]), 'Counties')}</section>`;
}
/** Sünniaastad vanemast nooremani; tulp näitab, mitu inimest iga 10 000 samal ajal sündinu seas seda nime kannab. */
function synnikast(n, r, e, uks) {
  const v = VAN.map((_, i) => r[6][i] || 0), max = Math.max(...v), top = v.indexOf(max); if (!max) return '';
  return `<section class="kast synnid"><h2>${uks ? e ? 'When was this name in fashion?' : 'When were they born?' : e ? `When was the name ${esc(n)} in fashion?` : `When were people named ${esc(n)} born?`}</h2><p class="seletus2" aria-live="polite">Most common among people born ${synnid(top)}: <b>${nf(max, 1)}</b> in every 10,000.</p><div class="aastatulbad" role="img" aria-label="Birth years: ${esc(n)}">${v.map((x, i) => `<i data-a="${i}" data-v="${x}" style="--p:${(x / max * 100).toFixed(1)}%"${i === top ? ' class="sees"' : ''}></i>`).reverse().join('')}</div><p class="aastateljed" aria-hidden="true"><span>1940</span><span>1960</span><span>1980</span><span>2000</span><span>2020</span></p>${numbrid(VAN.map((k, i) => [k, v[i]]), 'Ages')}</section>`;
}
let jrk = 0;
const T = $('tulemus'), V = $('vastus');
function algusesse() { ++jrk; T.innerHTML = ''; V.innerHTML = '<p>Type a first name, a surname or both.</p>'; document.body.classList.remove('nimega'); if (T.getBoundingClientRect().top < 0) scrollTo({ top: 0 }); }
async function naita(t) {
  const S = t.trim().replace(/\s+/g, ' ').split(' ').filter(Boolean).slice(0, 4), nr = ++jrk; if (!S.length) { V.innerHTML = '<p>Type a name first.</p>'; T.innerHTML = ''; return; }
  V.innerHTML = '<p>Searching …</p>'; let O, U; try { [O, U] = await Promise.all([Promise.all(S.map(taht)), Promise.all(S.map(tuntud)), alus]); } catch { if (nr === jrk) V.innerHTML = '<p>The names could not be loaded right now. Please try again soon.</p>'; return; } if (nr !== jrk) return;
  // Mitme sõna puhul on viimane perekonnanimi ja ülejäänud eesnimed; ühe sõna puhul näitame mõlemat
  const L = [], puudu = []; S.forEach((s, i) => { const lisa = (k, e) => k && [...k, e, kirje(s, U[i][e ? 'e' : 'p'])?.[1]], e = lisa(kirje(s, O[i].e), 1), p = lisa(kirje(s, O[i].p), 0), viimane = S.length > 1 && i === S.length - 1, H = (S.length === 1 ? [e, p] : viimane ? [p || e] : [e || p]).filter(Boolean); if (H.length) L.push(...H); else puudu.push([s, viimane]); });
  if (S.length === 1) L.sort((a, b) => mitu(b[1]) - mitu(a[1]));
  // Kellel on just see täisnimi
  const taisnimi = voti(S.join(' ')), kaimud = S.length > 1 ? [...new Map(U.flatMap(u => [...Object.values(u.e), ...Object.values(u.p)]).flatMap(([, A, B = []]) => [...A, ...B.map(w => [w, '', '', ''])]).filter(x => voti(nimeosa(x)) === taisnimi).map(x => [x[0], x]).sort((a, b) => a[1].length - b[1].length)).values()] : [];
  kaimud.forEach(x => INIMESED.set(x[0], x)); document.body.classList.add('nimega');
  V.innerHTML = (L.length ? `<p class="peidus">${L.map(([n, r, e]) => `${esc(n)} is the ${e ? 'first name' : 'surname'} of ${nf(mitu(r))} people.`).join(' ')}</p>` : '') + puudu.map(([s, p]) => `<p>“${esc(s)}” is not on our list. It may be rare. <a href="https://www.stat.ee/nimed/${p ? 'pere/' : ''}${encodeURIComponent(voti(s))}" target="_blank" rel="noopener">Look it up at Statistics Estonia</a></p>`).join('');
  const kaks = H => H.length > 1 ? `<div class="kaks">${H.join('')}</div>` : H.join(''), uks = L.length === 1, lehed = `<a class="kast viide" href="../ajaleht/en.html#otsi=${encodeURIComponent(S.join(' '))}"><b>Search old newspapers</b><span>See whether ${esc(S.join(' '))} made the papers a hundred years ago.</span></a>`;
  T.innerHTML = kaks(L.map(([n, r, e]) => esikaart(n, r, e))) + (kaimud.length ? `<section class="kast tuntud"><h2>Well known: ${esc(S.join(' '))}</h2>${rada(kaimud.map(inimesekaart), 'Well-known namesakes', 'kaardid portreed')}</section>` : '') + L.map(([n, , e, u]) => tuntudKast(n, u, e, uks)).join('') + (uks ? kaks([kuskast(L[0][0], L[0][1], 1), synnikast(...L[0].slice(0, 3), 1)].filter(Boolean)) : kaks(L.map(l => kuskast(l[0], l[1])).filter(Boolean)) + kaks(L.map(l => synnikast(...l.slice(0, 3))).filter(Boolean))) + (L.length ? lehed : '');
  ajalukku('#' + encodeURIComponent(S.join(' '))); if (V.getBoundingClientRect().top < 70) document.querySelector('.pais').scrollIntoView({ block: 'start', behavior: sujuv() });
}
/** Hiir või sõrm kaardil ja tulpadel: lause ütleb selle koha või aja arvu. */
function osuta(e) {
  const x = e.target.closest?.('[data-m], [data-a]'); if (!x) return; const k = x.closest('.kast'), v = +x.dataset.v; k.querySelector('.sees')?.classList.remove('sees'); x.classList.add('sees');
  k.querySelector('.seletus2').innerHTML = x.dataset.m ? `${MK[x.dataset.m]} County: ${v ? `<b>${nf(v, 1)}</b> people per 10,000 residents.` : 'too few to publish.'}` : `Born ${synnid(+x.dataset.a)}: ${v ? `<b>${nf(v, 1)}</b> in every 10,000.` : 'too few to publish.'}`;
}
T.addEventListener('pointerover', osuta); T.addEventListener('click', osuta);

/* Lehe algus: mäng, nimed rühmade kaupa, moes nimed sünniaja järgi ja tagasi tulnud nimed */
const A = $('avasta');
let paar = [], jarjest = 0, vastatud = false;
function uusPaar() {
  const R = Object.values(E.ryhmad), L = R[Math.floor(Math.random() * 4)].filter(x => E.fotod[x[0]]), a = L[Math.floor(Math.random() * L.length)], S = L.filter(x => E.fotod[x[0]][0] !== E.fotod[a[0]][0] && Math.max(x[1], a[1]) / Math.min(x[1], a[1]) > 1.12), b = S[Math.floor(Math.random() * S.length)];
  paar = Math.random() < .5 ? [a, b] : [b, a]; vastatud = false;
  A.querySelector('.paar').innerHTML = paar.map(([n], i) => `<button type="button" data-p="${i}"><span>${liigipilt(n, 1)}</span><b>${esc(n)}</b><small></small></button>`).join(''); A.querySelector('.tulemus').innerHTML = 'Tap the name you think more people have.'; A.querySelector('[data-uus]').hidden = true;
}
function vasta(i) {
  if (vastatud) { const n = paar[i][0]; kirjuta(n); return naita(n); }
  vastatud = true; const oige = paar[i][1] > paar[1 - i][1]; jarjest = oige ? jarjest + 1 : 0;
  A.querySelectorAll('[data-p]').forEach((b, k) => { b.classList.add(paar[k][1] > paar[1 - k][1] ? 'oige' : 'vale'); b.querySelector('small').textContent = `${nf(paar[k][1])} people`; });
  A.querySelector('.tulemus').innerHTML = `<b>${oige ? 'Correct!' : 'Not this time.'}</b> ${oige && jarjest > 1 ? `${jarjest} right in a row.` : 'Tap a name to see its story.'}`; A.querySelector('[data-uus]').hidden = false;
}
function ryhm(k) {
  A.querySelectorAll('[data-r]').forEach(b => b.setAttribute('aria-pressed', b.dataset.r === k)); const L = E.ryhmad[k], P = L.filter(x => E.fotod[x[0]]), M = P.length > 5 ? L.filter(x => !E.fotod[x[0]]) : L, max = L[0][1];
  A.querySelector('#ryhm').innerHTML = (P.length > 5 ? rada(P.map(([n, v]) => `<button type="button" class="pildikaart" data-n="${esc(n)}"><span>${liigipilt(n)}</span><b>${esc(n)}</b><small>${nf(v)} people</small></button>`), RYHM[k][0], 'kaardid') + (M.length ? `<div class="kiibid">${M.map(([n, v]) => `<button type="button" data-n="${esc(n)}"><b>${esc(n)}</b> ${nf(v)}</button>`).join('')}</div>` : '') : `<ul class="nimeread nupuga">${M.slice(0, 12).map(([n, v]) => `<li><button type="button" data-n="${esc(n)}"><span>${esc(n)}</span><i style="--p:${(v / max * 100).toFixed(1)}%"></i><b>${nf(v)}</b></button></li>`).join('')}</ul>`);
}
function moes(i) {
  const [N, M] = E.ajad[i], L = (a, silt) => `<div><h3>${silt}</h3><ol class="moenimed">${a.map(([n]) => `<li><button type="button" data-n="${esc(n)}">${esc(n)}</button></li>`).join('')}</ol></div>`;
  A.querySelector('#moeaeg').textContent = i === 17 ? `before ${PRAEGU - 85}` : `${PRAEGU - 5 - 5 * i}–${PRAEGU - 1 - 5 * i}`; A.querySelector('#moes').innerHTML = L(N, 'Women') + L(M, 'Men');
}
alus.then(() => {
  A.innerHTML = `<section class="kast mang"><div><h2>Which is more common?</h2><p class="mut">Which surname do more people in Estonia have?</p></div><div class="paar"></div><div><p class="tulemus" role="status"></p><button type="button" class="nupp" data-uus hidden>Next pair</button></div></section>
<section class="kast"><h2>Who and what is hiding in surnames?</h2><div class="kiibid" role="group" aria-label="Group">${Object.keys(E.ryhmad).map(k => `<button type="button" data-r="${k}">${RYHM[k][0]}</button>`).join('')}</div><div id="ryhm"></div></section>
<div class="kaks"><section class="kast moekast"><h2>Which names were in fashion when you were born?</h2><label class="moeaeg"><span>Born <output id="moeaeg"></output></span><input type="range" min="0" max="17" step="1" value="9" aria-label="Birth years"></label><div id="moes"></div><p class="mut">The ten most common names among people living today.</p></section>
<section class="kast tagasikast"><h2>Grandparents’ names are back</h2><p class="mut">Mostly older people and small children have these names; few babies were given them in between. The bars show birth years: older on the left, younger on the right.</p><ul class="tagasinimed">${E.tagasi.map(([n, m, v]) => { const x = Math.max(...v); return `<li><button type="button" data-n="${esc(n)}"><b>${esc(n)}</b><span aria-hidden="true">${[...v].reverse().map(a => `<i style="--p:${Math.max(3, a / x * 100).toFixed(0)}%"></i>`).join('')}</span><small>${nf(m)} people</small></button></li>`; }).join('')}</ul></section></div>`;
  uusPaar(); ryhm('loomad'); const s = A.querySelector('input[type=range]'), sea = () => { moes(17 - s.value); s.setAttribute('aria-valuetext', $('moeaeg').textContent); }; s.addEventListener('input', sea); sea();
}).catch(() => { A.hidden = true; });
document.addEventListener('click', e => { const b = e.target.closest('[data-n], [data-w], [data-r], [data-p], [data-uus]'); if (!b) return; const D = b.dataset; if (D.n) { kirjuta(D.n); naita(D.n); } else if (D.w) inimeseLugu(D.w); else if (D.r) ryhm(D.r); else if (D.p) vasta(+D.p); else { uusPaar(); A.querySelector('.paar button').focus({ preventScroll: true }); } });
/** Otsing pakub nimesid esitähe järgi, levinumad ees; kirjutatud nimi läheb ka siis läbi, kui seda loendis ei ole. */
async function otsi(q) {
  const S = q.trim().replace(/\s+/g, ' ').split(' ').slice(0, 4), viim = S.at(-1), ees = S.slice(0, -1).join(' '), n = voti(viim), O = await taht(viim), M = new Map();
  for (const [o, e] of [['e', 1], ['p', 0]]) for (const [k, r] of Object.entries(O[o] || {})) if (voti(k).startsWith(n)) { const v = M.get(k) || [0, 0, 0]; v[e ? 0 : 1] = v[2] = mitu(r); v[2] = v[0] + v[1]; M.set(k, v); }
  const R = [...M].sort((a, b) => (voti(b[0]) === n) - (voti(a[0]) === n) || (ees ? (b[1][1] - a[1][1]) : 0) || b[1][2] - a[1][2]).slice(0, 7).map(([k, [e, p]]) => ({ t: (ees ? ees + ' ' : '') + k, pikk: [e && `first name ${nf(e)}`, p && `surname ${nf(p)}`].filter(Boolean).join(', ') }));
  return R.length ? R : [{ t: S.join(' '), pikk: 'Look up this name' }];
}
const kirjuta = otsing($('otsi'), $('vasted'), otsi, x => naita(x.t), algusesse);
document.querySelector('.pais .kiibid').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { kirjuta(b.textContent); naita(b.textContent); } });
const lingist = () => { let h = ''; try { h = decodeURIComponent(location.hash.slice(1)); } catch { /* vigane link */ } return h.length < 60 ? h : ''; };
ajalugu.taasta = h => { if (h && h.length < 60) { kirjuta(h); naita(h); } else { kirjuta(''); algusesse(); } return true; };
addEventListener('hashchange', () => { if (!ajalugu.on) ajalugu.taasta(lingist()); });
const alguses = lingist(); if (alguses) { kirjuta(alguses); naita(alguses); }
