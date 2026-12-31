// Nimede statistika: Statistikaameti rahvastikuregistri andmed 1. jaanuari 2026 seisuga, failid nime esitähe järgi (tooriistad/avaandmed/ajalugu.py)
const MK = ['Harju', 'Hiiu', 'Ida-Viru', 'Jõgeva', 'Järva', 'Lääne', 'Lääne-Viru', 'Põlva', 'Pärnu', 'Rapla', 'Saare', 'Tartu', 'Valga', 'Viljandi', 'Võru'], VAN = ['0–4', '5–9', '10–14', '15–19', '20–24', '25–29', '30–34', '35–39', '40–44', '45–49', '50–54', '55–59', '60–64', '65–69', '70–74', '75–79', '80–84', '85+'], KUUL = ['jaanuaris', 'veebruaris', 'märtsis', 'aprillis', 'mais', 'juunis', 'juulis', 'augustis', 'septembris', 'oktoobris', 'novembris', 'detsembris'];
const lahti = {}, voti = s => s.toLocaleUpperCase('et').normalize('NFC'), kirje = (n, L) => { const v = voti(n); for (const k in L) if (voti(k) === v) return [k, L[k]]; };
/** Nimede fail tuleb esitähe järgi, seega ei lähe kirjutatud nimi kuhugi. */
const taht = n => { const k = voti(n).codePointAt(0).toString(16); return lahti[k] ??= hangi(`andmed/${k}.json`).catch(e => { delete lahti[k]; if (/andmed/.test(e.message)) return { e: {}, p: {} }; throw e; }); };
const inimest = (m, n) => [m > 0 && `${nf(m)} ${m === 1 ? 'mees' : 'meest'}`, n > 0 && `${nf(n)} ${n === 1 ? 'naine' : 'naist'}`].filter(Boolean).join(' ja '), kohal = (m, n, a, b, e) => [m > 0 && a && `${nf(a)}. ${e ? 'mehenimi' : 'kohal meestel'}`, n > 0 && b && `${nf(b)}. ${e ? 'naisenimi' : 'kohal naistel'}`].filter(Boolean).join(' ja ');
const mitu = r => Math.max(r[0], 0) + Math.max(r[1], 0), PRAEGU = 2026;
/** Edetabelid ja maakondade kaart tulevad ühe korra; tuntud inimesed kahe esimese tähe järgi (tooriistad/avaandmed/nimed.py). */
let E, KAART; const alus = Promise.all([hangi('edetabel.json'), hangi('maakonnad.json')]).then(([a, b]) => { E = a; KAART = b; });
const tuttav = {}, tuntud = n => { const k = [...voti(n)].slice(0, 2).map(c => c.codePointAt(0).toString(16)).join('-'); return tuttav[k] ??= hangi(`tuntud/${k}.json`).catch(() => ({ e: {}, p: {} })); };
const tulbad = (L, silt) => { const max = Math.max(...L.map(l => l[1])); return `<ul class="nimeread" aria-label="${silt}">${L.map(([n, v]) => `<li><span>${n}</span><i style="--p:${(v / max * 100).toFixed(1)}%"></i><b>${nf(v, 1)}</b></li>`).join('')}</ul>`; };
const numbrid = (L, silt) => `<details class="numbrid"><summary>Kõik arvud</summary>${tulbad(L, silt)}</details>`;
const synnid = i => i === 17 ? `enne ${PRAEGU - 85}. aastat` : `aastatel ${PRAEGU - 5 - 5 * i}–${PRAEGU - 1 - 5 * i}`;
const liigipilt = (n, klass) => E.fotod[n] ? `<img src="pildid/${E.fotod[n][0]}.webp" alt="" width="480" height="360"${klass ? '' : ' loading="lazy"'}>` : '';
const RYHM = { loomad: ['Loomad', 'Kus seda looma on nähtud'], linnud: ['Linnud', 'Kus seda lindu on nähtud'], kalad: ['Kalad', 'Kus seda kala on nähtud'], puud: ['Puud'], ametid: ['Ametid'], maastik: ['Maastik'], ilm: ['Ilm ja aeg'] };

/** Nimi, selle kandjate arv ja kõige tähtsam lühidalt. Loomanime juures on looma pilt. */
function esikaart(n, r, e) {
  const [m, w, km, kw, kesk, , , , kuud, pv] = r, s = mitu(r), kuu = kuud.length ? kuud.indexOf(Math.max(...kuud)) : -1, f = !e && E.fotod[n], koht = kohal(m, w, km, kw, e);
  const F = [kesk && ['Keskmine vanus', `${kesk} aastat`], kuu >= 0 && ['Kõige rohkem sünnipäevi', KUUL[kuu]], pv && ['Nimepäev', pv]].filter(Boolean);
  return `<section class="kast nimi${f ? ' pildiga' : ''}"><div><p class="mut">${e ? 'Eesnimi' : 'Perekonnanimi'}</p><h2>${esc(n)}</h2><p class="suur"><b>${nf(s)}</b> ${m > 0 && w > 0 ? 'inimest' : m > 0 ? 'meest' : 'naist'}</p>
<p>${s > 1 ? `${esc(n)} on iga ${nf(Math.round((E.rahvas[0] + E.rahvas[1]) / s))}. inimene Eestis. ${s > 100 ? `Kõik koos täidaksid nad ${nf(Math.ceil(s / 50))} bussi.` : s > 50 ? 'Kõik koos mahuksid nad kahte bussi.' : 'Kõik koos mahuksid nad ühte bussi.'}` : ''}</p>
<p class="mut">${m > 0 && w > 0 ? inimest(m, w) + '. ' : ''}${koht ? `Levikult ${koht}.` : ''}</p>${F.length ? `<dl class="naitajad">${F.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>` : ''}</div>${f ? `<figure>${liigipilt(n, 1)}<figcaption>Foto: <a href="${esc(f[2])}" target="_blank" rel="noopener">${esc(f[1])}</a></figcaption>${f[4] ? `<a class="nupp" href="../loomad/#${f[4]}">${RYHM[f[3]][1]}</a>` : ''}</figure>` : ''}</section>`;
}
const kelle = (n, uks) => uks ? '' : `: ${esc(n)}`;
function tuntudKast(n, t, e, uks) {
  if (!t) return ''; const [arv, L, muud = []] = t; for (const x of L) INIMESED.set(x[0], x);
  return `<section class="kast tuntud"><h2>${L.length === 1 && arv === 1 ? 'Tuntud nimekaim' : 'Tuntud nimekaimud'}${kelle(n, uks)}</h2><p class="mut">Vikipeedias on artikkel ${arv === 1 ? 'ühest inimesest' : `${nf(arv)} inimesest`}, kelle ${e ? 'eesnimi' : 'perekonnanimi'} on ${esc(n)}.</p>${rada(L.map(inimesekaart), 'Tuntud nimekaimud', 'kaardid portreed')}${muud.length ? `<details class="numbrid"><summary>Näita kõiki</summary><div class="kiibid">${muud.map(w => `<button type="button" data-w="${esc(w)}">${esc(nimeosa([w]))}</button>`).join('')}</div></details>` : ''}</section>`;
}
/** Eesti kaart: mida tumedam maakond, seda rohkem on seal selle nimega inimesi 10 000 elaniku kohta. */
function kuskast(n, r, uks) {
  const mk = MK.map((_, i) => r[7][i] || 0), max = Math.max(...mk), top = mk.indexOf(max); if (!max) return '';
  return `<section class="kast kus"><h2>${uks ? 'Kus nad elavad?' : `Kus elavad inimesed nimega ${esc(n)}?`}</h2><p class="seletus2" aria-live="polite">Kõige tihedamalt ${MK[top]}maal: <b>${nf(max, 1)}</b> inimest 10\u00a0000 elaniku kohta.</p><svg viewBox="-2 -2 ${KAART.w + 4} ${KAART.h + 4}" role="img" aria-label="Eesti kaart: ${esc(n)} maakondade kaupa">${KAART.k.map(([k, d], i) => `<path d="${d}" data-m="${i}" data-v="${mk[i]}" style="--o:${mk[i] ? (.14 + .86 * mk[i] / max).toFixed(2) : .04}"${i === top ? ' class="sees"' : ''}/>`).join('')}</svg><p class="kaardiskaala"><span>vähem</span><i></i><span>rohkem</span></p>${numbrid(MK.map((k, i) => [k + 'maa', mk[i]]).filter(k => k[1]).sort((a, b) => b[1] - a[1]), 'Maakonnad')}</section>`;
}
/** Sünniaastad vanemast nooremani; tulp näitab, mitu inimest iga 10 000 samal ajal sündinu seas seda nime kannab. */
function synnikast(n, r, e, uks) {
  const v = VAN.map((_, i) => r[6][i] || 0), max = Math.max(...v), top = v.indexOf(max); if (!max) return '';
  return `<section class="kast synnid"><h2>${uks ? e ? 'Millal see nimi moes oli?' : 'Millal nad on sündinud?' : e ? `Millal oli nimi ${esc(n)} moes?` : `Millal on sündinud inimesed nimega ${esc(n)}?`}</h2><p class="seletus2" aria-live="polite">Kõige levinum ${synnid(top)} sündinute seas: <b>${nf(max, 1)}</b> inimest iga 10\u00a0000 kohta.</p><div class="aastatulbad" role="img" aria-label="Sünniaastad: ${esc(n)}">${v.map((x, i) => `<i data-a="${i}" data-v="${x}" style="--p:${(x / max * 100).toFixed(1)}%"${i === top ? ' class="sees"' : ''}></i>`).reverse().join('')}</div><p class="aastateljed" aria-hidden="true"><span>1940</span><span>1960</span><span>1980</span><span>2000</span><span>2020</span></p>${numbrid(VAN.map((k, i) => [k, v[i]]), 'Vanused')}</section>`;
}
let jrk = 0;
const T = $('tulemus'), V = $('vastus');
function algusesse() { ++jrk; T.innerHTML = ''; V.innerHTML = '<p>Kirjuta eesnimi, perekonnanimi või mõlemad.</p>'; document.body.classList.remove('nimega'); if (T.getBoundingClientRect().top < 0) scrollTo({ top: 0 }); }
async function naita(t) {
  const S = t.trim().replace(/\s+/g, ' ').split(' ').filter(Boolean).slice(0, 4), nr = ++jrk; if (!S.length) { V.innerHTML = '<p>Kirjuta kõigepealt nimi.</p>'; T.innerHTML = ''; return; }
  V.innerHTML = '<p>Otsin …</p>'; let O, U; try { [O, U] = await Promise.all([Promise.all(S.map(taht)), Promise.all(S.map(tuntud)), alus]); } catch { if (nr === jrk) V.innerHTML = '<p>Nimesid ei saanud praegu laadida. Proovi varsti uuesti.</p>'; return; } if (nr !== jrk) return;
  // Mitme sõna puhul on viimane perekonnanimi ja ülejäänud eesnimed; ühe sõna puhul näitame mõlemat
  const L = [], puudu = []; S.forEach((s, i) => { const lisa = (k, e) => k && [...k, e, kirje(s, U[i][e ? 'e' : 'p'])?.[1]], e = lisa(kirje(s, O[i].e), 1), p = lisa(kirje(s, O[i].p), 0), viimane = S.length > 1 && i === S.length - 1, H = (S.length === 1 ? [e, p] : viimane ? [p || e] : [e || p]).filter(Boolean); if (H.length) L.push(...H); else puudu.push([s, viimane]); });
  if (S.length === 1) L.sort((a, b) => mitu(b[1]) - mitu(a[1]));
  // Kellel on just see täisnimi
  const taisnimi = voti(S.join(' ')), kaimud = S.length > 1 ? [...new Map(U.flatMap(u => [...Object.values(u.e), ...Object.values(u.p)]).flatMap(([, A, B = []]) => [...A, ...B.map(w => [w, '', '', ''])]).filter(x => voti(nimeosa(x)) === taisnimi).map(x => [x[0], x]).sort((a, b) => a[1].length - b[1].length)).values()] : [];
  kaimud.forEach(x => INIMESED.set(x[0], x)); document.body.classList.add('nimega');
  V.innerHTML = (L.length ? `<p class="peidus">${L.map(([n, r, e]) => `${esc(n)} on ${e ? 'eesnimi' : 'perekonnanimi'} ${nf(mitu(r))} inimesel.`).join(' ')}</p>` : '') + puudu.map(([s, p]) => `<p>Nime „${esc(s)}” meie loendis ei ole. See võib olla haruldane. <a href="https://www.stat.ee/nimed/${p ? 'pere/' : ''}${encodeURIComponent(voti(s))}" target="_blank" rel="noopener">Vaata Statistikaameti lehelt</a></p>`).join('');
  const kaks = H => H.length > 1 ? `<div class="kaks">${H.join('')}</div>` : H.join(''), uks = L.length === 1, lehed = `<a class="kast viide" href="../ajaleht/#otsi=${encodeURIComponent(S.join(' '))}"><b>Otsi vanadest ajalehtedest</b><span>Vaata, kas ${esc(S.join(' '))} jõudis sada aastat tagasi lehte.</span></a>`;
  T.innerHTML = kaks(L.map(([n, r, e]) => esikaart(n, r, e))) + (kaimud.length ? `<section class="kast tuntud"><h2>Tuntud ${esc(S.join(' '))}</h2>${rada(kaimud.map(inimesekaart), 'Tuntud nimekaimud', 'kaardid portreed')}</section>` : '') + L.map(([n, , e, u]) => tuntudKast(n, u, e, uks)).join('') + (uks ? kaks([kuskast(L[0][0], L[0][1], 1), synnikast(...L[0].slice(0, 3), 1)].filter(Boolean)) : kaks(L.map(l => kuskast(l[0], l[1])).filter(Boolean)) + kaks(L.map(l => synnikast(...l.slice(0, 3))).filter(Boolean))) + (L.length ? lehed : '');
  ajalukku('#' + encodeURIComponent(S.join(' '))); if (V.getBoundingClientRect().top < 70) document.querySelector('.pais').scrollIntoView({ block: 'start', behavior: sujuv() });
}
/** Hiir või sõrm kaardil ja tulpadel: lause ütleb selle koha või aja arvu. */
function osuta(e) {
  const x = e.target.closest?.('[data-m], [data-a]'); if (!x) return; const k = x.closest('.kast'), v = +x.dataset.v; k.querySelector('.sees')?.classList.remove('sees'); x.classList.add('sees');
  k.querySelector('.seletus2').innerHTML = x.dataset.m ? `${MK[x.dataset.m]}maa: ${v ? `<b>${nf(v, 1)}</b> inimest 10\u00a0000 elaniku kohta.` : 'nii vähe, et arvu ei avaldata.'}` : `Sündinud ${synnid(+x.dataset.a)}: ${v ? `<b>${nf(v, 1)}</b> inimest iga 10\u00a0000 kohta.` : 'nii vähe, et arvu ei avaldata.'}`;
}
T.addEventListener('pointerover', osuta); T.addEventListener('click', osuta);

/* Lehe algus: mäng, nimed rühmade kaupa, moes nimed sünniaja järgi ja tagasi tulnud nimed */
const A = $('avasta');
let paar = [], jarjest = 0, vastatud = false;
function uusPaar() {
  const R = Object.values(E.ryhmad), L = R[Math.floor(Math.random() * 4)].filter(x => E.fotod[x[0]]), a = L[Math.floor(Math.random() * L.length)], S = L.filter(x => E.fotod[x[0]][0] !== E.fotod[a[0]][0] && Math.max(x[1], a[1]) / Math.min(x[1], a[1]) > 1.12), b = S[Math.floor(Math.random() * S.length)];
  paar = Math.random() < .5 ? [a, b] : [b, a]; vastatud = false;
  A.querySelector('.paar').innerHTML = paar.map(([n], i) => `<button type="button" data-p="${i}"><span>${liigipilt(n, 1)}</span><b>${esc(n)}</b><small></small></button>`).join(''); A.querySelector('.tulemus').innerHTML = 'Vajuta nimele, mida kannab sinu arvates rohkem inimesi.'; A.querySelector('[data-uus]').hidden = true;
}
function vasta(i) {
  if (vastatud) { const n = paar[i][0]; kirjuta(n); return naita(n); }
  vastatud = true; const oige = paar[i][1] > paar[1 - i][1]; jarjest = oige ? jarjest + 1 : 0;
  A.querySelectorAll('[data-p]').forEach((b, k) => { b.classList.add(paar[k][1] > paar[1 - k][1] ? 'oige' : 'vale'); b.querySelector('small').textContent = `${nf(paar[k][1])} inimest`; });
  A.querySelector('.tulemus').innerHTML = `<b>${oige ? 'Õige!' : 'Seekord mitte.'}</b> ${oige && jarjest > 1 ? `${jarjest} õiget järjest.` : 'Vajuta nimele, et näha selle lugu.'}`; A.querySelector('[data-uus]').hidden = false;
}
function ryhm(k) {
  A.querySelectorAll('[data-r]').forEach(b => b.setAttribute('aria-pressed', b.dataset.r === k)); const L = E.ryhmad[k], P = L.filter(x => E.fotod[x[0]]), M = P.length > 5 ? L.filter(x => !E.fotod[x[0]]) : L, max = L[0][1];
  A.querySelector('#ryhm').innerHTML = (P.length > 5 ? rada(P.map(([n, v]) => `<button type="button" class="pildikaart" data-n="${esc(n)}"><span>${liigipilt(n)}</span><b>${esc(n)}</b><small>${nf(v)} inimest</small></button>`), RYHM[k][0], 'kaardid') + (M.length ? `<div class="kiibid">${M.map(([n, v]) => `<button type="button" data-n="${esc(n)}"><b>${esc(n)}</b> ${nf(v)}</button>`).join('')}</div>` : '') : `<ul class="nimeread nupuga">${M.slice(0, 12).map(([n, v]) => `<li><button type="button" data-n="${esc(n)}"><span>${esc(n)}</span><i style="--p:${(v / max * 100).toFixed(1)}%"></i><b>${nf(v)}</b></button></li>`).join('')}</ul>`);
}
function moes(i) {
  const [N, M] = E.ajad[i], L = (a, silt) => `<div><h3>${silt}</h3><ol class="moenimed">${a.map(([n]) => `<li><button type="button" data-n="${esc(n)}">${esc(n)}</button></li>`).join('')}</ol></div>`;
  A.querySelector('#moeaeg').textContent = i === 17 ? `enne ${PRAEGU - 85}. aastat` : `${PRAEGU - 5 - 5 * i}–${PRAEGU - 1 - 5 * i}`; A.querySelector('#moes').innerHTML = L(N, 'Naised') + L(M, 'Mehed');
}
alus.then(() => {
  A.innerHTML = `<section class="kast mang"><div><h2>Kumba on rohkem?</h2><p class="mut">Kumb perekonnanimi on Eestis levinum?</p></div><div class="paar"></div><div><p class="tulemus" role="status"></p><button type="button" class="nupp" data-uus hidden>Järgmine paar</button></div></section>
<section class="kast"><h2>Kes ja mis on perekonnanimedes peidus?</h2><div class="kiibid" role="group" aria-label="Rühm">${Object.keys(E.ryhmad).map(k => `<button type="button" data-r="${k}">${RYHM[k][0]}</button>`).join('')}</div><div id="ryhm"></div></section>
<div class="kaks"><section class="kast moekast"><h2>Mis nimed olid moes, kui sina sündisid?</h2><label class="moeaeg"><span>Sündinud <output id="moeaeg"></output></span><input type="range" min="0" max="17" step="1" value="9" aria-label="Sünniaeg"></label><div id="moes"></div><p class="mut">Kümme kõige levinumat nime praegu elavate inimeste seas.</p></section>
<section class="kast tagasikast"><h2>Vanavanemate nimed on tagasi</h2><p class="mut">Neid nimesid kannavad eakad ja väikesed lapsed, vahepeal pandi neid harva. Tulbad näitavad sünniaega: vasakul vanemad, paremal nooremad.</p><ul class="tagasinimed">${E.tagasi.map(([n, m, v]) => { const x = Math.max(...v); return `<li><button type="button" data-n="${esc(n)}"><b>${esc(n)}</b><span aria-hidden="true">${[...v].reverse().map(a => `<i style="--p:${Math.max(3, a / x * 100).toFixed(0)}%"></i>`).join('')}</span><small>${nf(m)} inimest</small></button></li>`; }).join('')}</ul></section></div>`;
  uusPaar(); ryhm('loomad'); const s = A.querySelector('input[type=range]'), sea = () => { moes(17 - s.value); s.setAttribute('aria-valuetext', $('moeaeg').textContent); }; s.addEventListener('input', sea); sea();
}).catch(() => { A.hidden = true; });
document.addEventListener('click', e => { const b = e.target.closest('[data-n], [data-w], [data-r], [data-p], [data-uus]'); if (!b) return; const D = b.dataset; if (D.n) { kirjuta(D.n); naita(D.n); } else if (D.w) inimeseLugu(D.w); else if (D.r) ryhm(D.r); else if (D.p) vasta(+D.p); else { uusPaar(); A.querySelector('.paar button').focus({ preventScroll: true }); } });
/** Otsing pakub nimesid esitähe järgi, levinumad ees; kirjutatud nimi läheb ka siis läbi, kui seda loendis ei ole. */
async function otsi(q) {
  const S = q.trim().replace(/\s+/g, ' ').split(' ').slice(0, 4), viim = S.at(-1), ees = S.slice(0, -1).join(' '), n = voti(viim), O = await taht(viim), M = new Map();
  for (const [o, e] of [['e', 1], ['p', 0]]) for (const [k, r] of Object.entries(O[o] || {})) if (voti(k).startsWith(n)) { const v = M.get(k) || [0, 0, 0]; v[e ? 0 : 1] = v[2] = mitu(r); v[2] = v[0] + v[1]; M.set(k, v); }
  const R = [...M].sort((a, b) => (voti(b[0]) === n) - (voti(a[0]) === n) || (ees ? (b[1][1] - a[1][1]) : 0) || b[1][2] - a[1][2]).slice(0, 7).map(([k, [e, p]]) => ({ t: (ees ? ees + ' ' : '') + k, pikk: [e && `eesnimi ${nf(e)}`, p && `perekonnanimi ${nf(p)}`].filter(Boolean).join(', ') }));
  return R.length ? R : [{ t: S.join(' '), pikk: 'Otsi seda nime' }];
}
const kirjuta = otsing($('otsi'), $('vasted'), otsi, x => naita(x.t), algusesse);
document.querySelector('.pais .kiibid').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { kirjuta(b.textContent); naita(b.textContent); } });
const lingist = () => { let h = ''; try { h = decodeURIComponent(location.hash.slice(1)); } catch { /* vigane link */ } return h.length < 60 ? h : ''; };
ajalugu.taasta = h => { if (h && h.length < 60) { kirjuta(h); naita(h); } else { kirjuta(''); algusesse(); } return true; };
addEventListener('hashchange', () => { if (!ajalugu.on) ajalugu.taasta(lingist()); });
const alguses = lingist(); if (alguses) { kirjuta(alguses); naita(alguses); }
