// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Börsihind 15 minuti kaupa: €/MWh, näitame sente kilovatt-tunni eest. Graafikul on tunni keskmised.
const { KM, VEERAND, kellaaeg, kuup, nyyd, kesk, vahe, tana, paevaNimi } = Hind, SVG = (n, a = {}) => { const e = document.createElementNS('http://www.w3.org/2000/svg', n); for (const k in a) e.setAttribute(k, a[k]); return e; };
let D, P, paev, tunde = 2; const sent = v => v / 10 * ($('km').checked ? KM : 1), s1 = v => Hind.arv(sent(v)), tavaline = () => Hind.tavaline(D);
const tunnid = r => { const T = []; for (let i = 0; i < r[2].length; i += 4) T.push({ t: r[1] + i * VEERAND, v: r[2].slice(i, i + 4), h: kesk(r[2].slice(i, i + 4)) }); return T; };

function praegu() {
  const r = Hind.praegune(P); if (!r) { $('praegu').innerHTML = `<p>There is no current price. The latest data are from ${kp(D.at(-1)[0])}.</p>`; return; }
  const [m, nool] = Hind.tase(r[1], tavaline());
  $('praegu').innerHTML = `<b>${s1(r[1])} <small>cents</small></b><span class="tase"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="${nool}"/></svg>${m}</span><p>That is the price of one kilowatt-hour now.</p>`;
}
function graafik() {
  const r = D.find(x => x[0] === paev), T = tunnid(r), f = $('graafik'), W = Math.max(240, Math.min(1200, f.clientWidth)), H = W < 600 ? 240 : 330, V = 26, A = 26, U = 22, k = sent(tavaline()), X = T.map(x => sent(x.h)), max = Math.max(...X, 2) * 1.06, min = Math.min(0, ...X) * 1.12;
  const samm = [.1, .2, .5, 1, 2, 5, 10, 20, 50, 100].find(s => (max - min) / s <= 5) || 200, y = v => U + (max - v) / (max - min || 1) * (H - U - A), w = (W - V) / T.length, t = nyyd(), g = SVG('svg', { viewBox: `0 0 ${W} ${H}`, role: 'group', 'aria-label': `Electricity price, ${paevaNimi(paev)}, by the hour` });
  const kirjuta = (x, yy, tekst, a = {}) => { const s = SVG('text', { x, y: yy, ...a }); s.textContent = tekst; return s; };
  for (let v = Math.ceil(min / samm) * samm; v <= max; v += samm) g.append(SVG('line', { x1: V, x2: W, y1: y(v), y2: y(v), class: Math.abs(v) < 1e-9 ? 'null' : 'vork' }), kirjuta(V - 8, y(v) + 4, nf(Math.abs(v) < 1e-9 ? 0 : v, 1), { 'text-anchor': 'end' }));
  const mahub = k <= max; if (mahub) g.append(SVG('line', { x1: V, x2: W, y1: y(k), y2: y(k), class: 'kesk' }));
  const mi = T.reduce((a, b) => b.h < a.h ? b : a), ma = T.reduce((a, b) => b.h > a.h ? b : a), onTana = T.some(x => x.t <= t && t < x.t + 3600), aeg = x => `${kellaaeg(x.t)}–${kellaaeg(x.t + 3600)}`;
  T.forEach((x, i) => {
    const h = X[i], laius = Math.max(3, Math.min(24, w - 2)), x0 = V + i * w + (w - laius) / 2, y0 = y(0), y1 = y(h), k = Math.max(1.5, Math.abs(y1 - y0)), n = Math.min(4, laius / 2, k), s = h >= 0 ? -1 : 1, e = SVG('g', { tabindex: i ? -1 : 0, role: 'img', 'aria-label': `${aeg(x)}: ${s1(x.h)} cents` }); if (onTana && x.t + 3600 <= t) e.classList.add('moodas'); else if (x.t <= t && t < x.t + 3600) e.classList.add('nyyd');
    e.append(SVG('rect', { class: 'pind', x: V + i * w, y: U, width: w, height: H - U - A, fill: 'transparent' }), SVG('path', { class: 'tulp', d: `M${x0} ${y0}v${s * (k - n)}q0 ${s * n} ${n} ${s * n}h${laius - 2 * n}q${n} 0 ${n} ${-s * n}v${-s * (k - n)}z` })); e.vali = () => silt(V + (i + .5) * w, x, e); g.append(e);
    if (W >= 600 && (x === mi || x === ma)) g.append(kirjuta(Math.max(V + 14, Math.min(W - 14, V + (i + .5) * w)), h >= 0 ? y1 - 7 : y1 + 15, s1(x.h), { class: 'arv', 'text-anchor': 'middle' }));
    if (i % (W < 600 ? 6 : 3) === 0) g.append(kirjuta(V + i * w + w / 2, H - 6, kellaaeg(x.t).split(':')[0], { 'text-anchor': 'middle' }));
  });
  f.replaceChildren(g); libista(g, e => e ? e.vali() : peida()); $('nyydmark').hidden = !onTana;
  const arv = (nimi, v, all) => `<div><dt>${nimi}</dt><dd><b>${s1(v)}</b> cents</dd><dd>${all}</dd></div>`;
  $('kokkuv').innerHTML = arv('Cheapest', mi.h, aeg(mi)) + arv('Priciest', ma.h, aeg(ma)) + arv('Average', tavaline(), `${mahub ? '<i></i>' : ''}last 30 days`);
}
const peida = () => { $('graafik').querySelector('.silt')?.remove(); $('graafik').querySelector('.sees')?.classList.remove('sees'); $('graafikukast').classList.remove('loeb'); };
function silt(x, r, e) {
  peida(); e.classList.add('sees'); $('graafikukast').classList.add('loeb'); const f = $('graafik'), d = document.createElement('div'), b = document.createElement('b'), s = f.querySelector('svg'), k = s.clientWidth / s.viewBox.baseVal.width; d.className = 'silt'; b.textContent = `${s1(r.h)} cents`; d.append(b, `${kellaaeg(r.t)}–${kellaaeg(r.t + 3600)}`); f.append(d);
  const p = d.offsetWidth / 2; d.style.left = Math.max(p, Math.min(f.clientWidth - p, x * k)) + 'px'; d.style.top = 6 - d.offsetHeight + 'px';
}
/** Odavaim järjestikune aeg alates praegusest veerandtunnist. */
function odavaim() {
  const r = Hind.ajad(P, tunde); if (!r) { $('odavaim').innerHTML = '<p>Prices are not known that far ahead yet. Tomorrow’s prices usually arrive in the afternoon.</p>'; return; }
  const { aeg } = Hind, { hea, halb } = r, euro = o => (sent(o.h) / 10).toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).replace('-0.00', '0.00').replace(/^-?/, s => s + '€');
  const O = $('odavaim'); O.innerHTML = `<b>${aeg(hea)}</b><p>A kilowatt-hour then costs on average ${s1(hea.h)} cents. The most expensive is ${aeg(halb).replace(/^[TY]/, c => c.toLowerCase())}: then it is ${s1(halb.h)} cents.</p><p class="mut">10 kilowatt-hours would cost ${euro(hea)} at the cheapest time and ${euro(halb)} at the most expensive time.</p>`;
}
/** Tavaliste tegevuste hind praegu ja odavaimal ajal: [tegevus, kilovatt-tunde, mitu tundi, ikoon]. */
const TEOD = [['Electric sauna', 12, 2, 'M12 21c-4 0-7-2.600-7-6.500C5 10 9 8.500 9 3c4 1.500 5 4.500 5 7 1-.500 1.500-1.500 1.500-2.500C18 9.500 19 12 19 14.500c0 3.900-3 6.500-7 6.500zm0-2.500c1.700 0 3-1.200 3-2.900 0-1.600-1.500-2.300-2-4.100-1.700 1-4 2.300-4 4.300 0 1.600 1.300 2.700 3 2.700z'], ['Electric car, 100\u00a0km', 18, 2, 'M5 11l1.600-4.600A2 2 0 0 1 8.500 5h7a2 2 0 0 1 1.900 1.400L19 11a2 2 0 0 1 2 2v5h-3v2h-2.500v-2h-7v2H6v-2H3v-5a2 2 0 0 1 2-2zm2.300 0h9.400l-1.200-3.500H8.500zM7 13.500a1.200 1.200 0 1 0 0 2.400 1.200 1.200 0 0 0 0-2.400zm10 0a1.200 1.200 0 1 0 0 2.400 1.200 1.200 0 0 0 0-2.400z'], ['A tank of hot water', 6, 3, 'M12 2.500s6.500 7 6.500 12a6.500 6.500 0 0 1-13 0c0-5 6.500-12 6.500-12z'], ['Tumble dryer', 2, 1, 'M5 3h14a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zm7 5.500a5 5 0 1 0 0 10 5 5 0 0 0 0-10zm0 2.300a2.700 2.700 0 1 1 0 5.400 2.700 2.700 0 0 1 0-5.400zM6.500 5v1.800h3V5z'], ['Washing machine', 1, 2, 'M5 3h14a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zm7 5a5.200 5.200 0 1 0 0 10.400A5.200 5.200 0 0 0 12 8zM6.500 5v1.800h3V5zM8.500 13.500c1.200-.900 2.300-.900 3.500 0s2.300.900 3.500 0a3.500 3.500 0 0 1-7 0z'], ['A kettle of water for tea', .15, 1, 'M7 4h9l1 3h2.500A1.500 1.500 0 0 1 21 8.500V14a1.500 1.500 0 0 1-1.500 1.500H18l.500 4.500H5.500L7 9 3.500 6zm10.600 5.200.500 4.300h.800V9.200z']];
function maksab() {
  const L = P.filter(([a]) => a + VEERAND > nyyd()), K = $('maksab'); K.closest('section').hidden = !L.length; if (!L.length) return; const nyydHind = n => kesk(L.slice(0, n * 4).map(r => r[1])), raha = (h, kwh) => { const e = sent(h) * kwh; return Math.abs(e) < 9.5 ? `${nf(Math.abs(e) < .05 ? 0 : e, 1)} cents` : `${(e / 100).toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).replace(/^-?/, s => s + '€')}`; };
  K.innerHTML = `<table class="teod"><thead><tr><th scope="col"><span class="peidus">Activity</span></th><th scope="col">Now</th><th scope="col">Cheapest</th></tr></thead><tbody>${TEOD.map(([t, kwh, n, j]) => { const o = Hind.ajad(P, n); return `<tr><th scope="row"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill-rule="evenodd" d="${j}"/></svg><span>${t}<small>${nf(kwh, 2)} kWh</small></span></th><td>${raha(nyydHind(n), kwh)}</td><td>${o ? `<b>${raha(o.hea.h, kwh)}</b><small>${paevaNimi(kuup(o.hea.a)).toLocaleLowerCase('et')} ${kellaaeg(o.hea.a)}</small>` : '–'}</td></tr>`; }).join('')}</tbody></table>`;
}
/** Päevade keskmised hinnad ja see, mis kell on viimase kuu jooksul olnud odav ja kallis. */
function kuu() {
  const R = D.filter(r => r[0] <= tana()).slice(-30).map(r => ({ d: r[0], h: kesk(r[2]) })), f = $('kuu'), W = Math.max(240, Math.min(620, f.clientWidth)), H = 150, X = R.map(r => sent(r.h)), max = Math.max(...X, 1), min = Math.min(0, ...X), y = v => 8 + (max - v) / (max - min) * (H - 34), w = W / R.length, g = SVG('svg', { viewBox: `0 0 ${W} ${H}`, role: 'group', 'aria-label': 'Average daily price, last 30 days' });
  const paevake = d => new Date(d + 'T12:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' }), ma = R.reduce((a, b) => b.h > a.h ? b : a), mi = R.reduce((a, b) => b.h < a.h ? b : a), algul = `The most expensive day was ${paevake(ma.d)} (<b>${s1(ma.h)} cents</b> on average) and the cheapest was ${paevake(mi.d)} (<b>${s1(mi.h)} cents</b>).`;
  R.forEach((r, i) => { const l = Math.max(3, Math.min(16, w - 2)), a = y(Math.max(0, X[i])), b = y(Math.min(0, X[i])), e = SVG('g', { tabindex: i ? -1 : 0, role: 'img', 'aria-label': `${paevake(r.d)}: ${s1(r.h)} cents` }); if (r === R.at(-1) && r.d === tana()) e.classList.add('nyyd'); e.append(SVG('rect', { class: 'pind', x: i * w, y: 0, width: w, height: H - 26, fill: 'transparent' }), SVG('rect', { class: 'tulp', x: i * w + (w - l) / 2, y: a, width: l, height: Math.max(2, b - a), rx: Math.min(3, l / 2) })); e.vali = () => { $('kuulause').innerHTML = `${paevake(r.d)}: the average price was <b>${s1(r.h)} cents</b>.`; e.classList.add('sees'); }; g.append(e); });
  g.append(SVG('line', { x1: 0, x2: W, y1: y(0), y2: y(0), class: 'null' })); for (const [i, x, k] of [[0, 0, 'start'], [Math.floor(R.length / 2), W / 2, 'middle'], [R.length - 1, W, 'end']]) { const t = SVG('text', { x, y: H - 6, 'text-anchor': k }); t.textContent = paevake(R[i].d); g.append(t); }
  f.replaceChildren(g); $('kuulause').innerHTML = algul; libista(g, e => { f.querySelector('.sees')?.classList.remove('sees'); if (e) e.vali(); else $('kuulause').innerHTML = algul; });
  const T = Array.from({ length: 24 }, (_, h) => [h, kesk(D.filter(r => r[0] < tana()).slice(-30).map(r => kesk(r[2].slice(h * 4, h * 4 + 4))))]).sort((a, b) => a[1] - b[1]), kl = h => `${h}:00–${h + 1}:00`; $('kellalause').textContent = `On average over the month, the cheapest hour was ${kl(T[0][0])} (${s1(T[0][1])} cents) and the most expensive ${kl(T.at(-1)[0])} (${s1(T.at(-1)[1])} cents).`;
}
/** Tabelis on iga hinna kõrval riba, sama mõõduga mõlemal päeval. */
function tabel() {
  const L = D.filter(r => r[0] >= tana()).slice(0, 2), N = L.length ? L : [D.at(-1)], T = N.map(tunnid), n = Math.max(...T.map(t => t.length)), t = nyyd(), max = Math.max(...T.flat().map(x => x.h), 1), aar = T.map(R => [R.reduce((a, b) => b.h < a.h ? b : a), R.reduce((a, b) => b.h > a.h ? b : a)]);
  const lahter = (x, k) => { if (!x) return '<td></td>'; const l = x.t + 3600 <= t ? 'moodas' : x.t <= t ? 'nyyd' : '', m = x === aar[k][0] ? ['↓', 'cheapest hour'] : x === aar[k][1] ? ['↑', 'priciest hour'] : null; return `<td class="${l}"><div><i style="--p:${Math.max(0, x.h / max * 100).toFixed(1)}%"></i><b>${m ? `<small role="img" aria-label="${m[1]}">${m[0]}</small>` : ''}${s1(x.h)}</b></div></td>`; };
  $('tabel').querySelector('div').innerHTML = `<p class="mut">${$('km').checked ? 'Cents per kilowatt-hour, with VAT.' : 'Cents per kilowatt-hour, without VAT.'}<span><small>↓</small> cheapest hour</span><span><small>↑</small> priciest hour</span></p><table aria-label="Electricity price by hour"><thead><tr><th scope="col">Hour</th>${N.map(r => `<th scope="col">${r[0] < tana() ? kp(r[0]) : `${paevaNimi(r[0])} <small>${kp(r[0]).replace(/[. ]\d{4}$/, '')}</small>`}</th>`).join('')}</tr></thead><tbody>${Array.from({ length: n }, (_, i) => { const x = (T.find(t => t[i]) || T[0])[i]; return `<tr${T[0][i] && T[0][i].t <= t && t < T[0][i].t + 3600 ? ' class="praegune"' : ''}><th scope="row">${kellaaeg(x.t)}</th>${T.map((R, k) => lahter(R[i], k)).join('')}</tr>`; }).join('')}</tbody></table>`;
}
function paevad() {
  const V = [-1, 0, 1].map(n => vahe(tana(), n)).filter(d => D.some(r => r[0] === d)), O = V.length ? V : [D.at(-1)[0]]; if (!O.includes(paev)) paev = O.includes(tana()) ? tana() : O.at(-1);
  $('paevad').innerHTML = O.map(d => `<button type="button" data-d="${d}" aria-pressed="${d === paev}">${paevaNimi(d)}</button>`).join('') + (O.includes(tana()) && !O.includes(vahe(tana(), 1)) ? '<button type="button" disabled>Tomorrow: due in the afternoon</button>' : '');
}
function koik() { paevad(); praegu(); graafik(); odavaim(); maksab(); kuu(); tabel(); }
(async () => {
  let a; try { a = await andmed('elekter'); } catch (e) { for (const x of document.querySelectorAll('.rida, .kast')) x.hidden = true; return viga($('praegu'), e); } D = a.read; P = Hind.read(D); $('seis').textContent = `Data as of ${kp(a.kuni || a.seis)}.`;
  $('paevad').onclick = e => { if (e.target.dataset.d) { paev = e.target.dataset.d; paevad(); graafik(); } };
  $('kestus').innerHTML = [1, 2, 3, 4, 6, 8].map(n => `<button type="button" data-n="${n}" aria-label="${n} ${n === 1 ? 'hour' : 'hours'}" aria-pressed="${n === tunde}">${n}</button>`).join(''); $('kestus').onclick = e => { if (!e.target.dataset.n) return; tunde = +e.target.dataset.n; for (const b of $('kestus').children) b.setAttribute('aria-pressed', b === e.target); odavaim(); };
  $('km').onchange = koik; if (matchMedia('(min-width: 900px)').matches) $('tabel').open = true; koik(); let l = innerWidth; addEventListener('resize', () => { if (innerWidth !== l) { l = innerWidth; graafik(); kuu(); } }); document.addEventListener('pointerdown', e => { if (!$('graafik').contains(e.target)) peida(); });
  let v = Math.floor(nyyd() / VEERAND); setInterval(() => { const n = Math.floor(nyyd() / VEERAND); if (n !== v) { v = n; koik(); } }, 20000);
})();
