// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Börsihind 15 minuti kaupa: €/MWh, näitame sente kilovatt-tunni eest. Graafikul on tunni keskmised.
const KM = 1.24, VEERAND = 900, SVG = (n, a = {}) => { const e = document.createElementNS('http://www.w3.org/2000/svg', n); for (const k in a) e.setAttribute(k, a[k]); return e; };
let D, P, paev, tunde = 2; const kell = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Tallinn', hour: '2-digit', minute: '2-digit' }), kellaaeg = t => kell.format(t * 1000), kuup = t => new Date(t * 1000).toLocaleDateString('sv-SE', { timeZone: 'Europe/Tallinn' });
const nyyd = () => Math.floor(Date.now() / 1000), sent = v => v / 10 * ($('km').checked ? KM : 1), s1 = v => { const x = sent(v), n = Math.abs(x) < 10 ? 2 : 1; return x.toLocaleString('en-GB', { minimumFractionDigits: n, maximumFractionDigits: n }).replace(/^[-−](0\.0+)$/, '$1'); }, kesk = L => L.reduce((a, b) => a + b, 0) / L.length;
const vahe = (d, n) => { const x = new Date(d + 'T12:00Z'); x.setUTCDate(x.getUTCDate() + n); return x.toISOString().slice(0, 10); }, tana = () => kuup(nyyd());
const paevaNimi = d => ({ [vahe(tana(), -1)]: 'Yesterday', [tana()]: 'Today', [vahe(tana(), 1)]: 'Tomorrow' })[d] || kp(d);
/** Kõik teadaolevad veerandtunnid reas: [algus, hind]. */
const read = () => D.flatMap(([, t0, v]) => v.map((h, i) => [t0 + i * VEERAND, h]));
const tavaline = () => kesk(D.filter(r => r[0] < tana()).slice(-30).flatMap(r => r[2]));
const tunnid = r => { const T = []; for (let i = 0; i < r[2].length; i += 4) T.push({ t: r[1] + i * VEERAND, v: r[2].slice(i, i + 4), h: kesk(r[2].slice(i, i + 4)) }); return T; };

function praegu() {
  const t = nyyd(), r = P.find(([a]) => a <= t && t < a + VEERAND), k = tavaline(); if (!r) { $('praegu').innerHTML = `There is no current price. The latest data is from ${kp(D.at(-1)[0])}.`; return; }
  const suhe = r[1] / k, m = suhe < .7 ? 'cheaper than usual' : suhe > 1.3 ? 'more expensive than usual' : 'about the same as usual';
  $('praegu').innerHTML = `<b>${s1(r[1])} <small>cents</small></b>is the price of one kilowatt-hour now. That is ${m}.`;
}
function graafik() {
  const r = D.find(x => x[0] === paev), T = tunnid(r), f = $('graafik'), W = Math.max(280, Math.min(1200, f.clientWidth)), H = W < 600 ? 250 : 330, V = 34, A = 26, U = 14, k = sent(tavaline()), X = T.map(x => sent(x.h)), max = Math.max(...X, 2) * 1.06, min = Math.min(0, ...X);
  const samm = [.1, .2, .5, 1, 2, 5, 10, 20, 50, 100].find(s => (max - min) / s <= 5) || 200, y = v => U + (max - v) / (max - min || 1) * (H - U - A), w = (W - V) / T.length, t = nyyd(), g = SVG('svg', { viewBox: `0 0 ${W} ${H}`, role: 'group', 'aria-label': `Electricity price, ${paevaNimi(paev)}, by the hour` });
  for (let v = Math.ceil(min / samm) * samm; v <= max; v += samm) { g.append(SVG('line', { x1: V, x2: W, y1: y(v), y2: y(v), class: Math.abs(v) < 1e-9 ? 'null' : 'vork' })); const s = SVG('text', { x: V - 8, y: y(v) + 4, 'text-anchor': 'end' }); s.textContent = nf(Math.abs(v) < 1e-9 ? 0 : v, 1); g.append(s); }
  T.forEach((x, i) => {
    const h = X[i], on = x.t <= t && t < x.t + 3600, laius = Math.max(3, Math.min(24, w - 2)), x0 = V + i * w + (w - laius) / 2, y0 = y(0), y1 = y(h), k = Math.max(1.5, Math.abs(y1 - y0)), n = Math.min(4, laius / 2, k), s = h >= 0 ? -1 : 1, e = SVG('g', { tabindex: 0, role: 'img', 'aria-label': `${kellaaeg(x.t)}–${kellaaeg(x.t + 3600)}: ${s1(x.h)} cents` }); if (on) e.classList.add('nyyd');
    e.append(SVG('rect', { class: 'pind', x: V + i * w, y: U, width: w, height: H - U - A, fill: 'transparent' }), SVG('path', { class: 'tulp', d: `M${x0} ${y0}v${s * (k - n)}q0 ${s * n} ${n} ${s * n}h${laius - 2 * n}q${n} 0 ${n} ${-s * n}v${-s * (k - n)}z` })); g.append(e);
    const naita = () => silt(i, V + (i + .5) * w, x, e); e.addEventListener('pointerenter', naita); e.addEventListener('focus', naita); e.addEventListener('click', naita); e.addEventListener('pointerleave', ev => ev.pointerType === 'mouse' && peida()); e.addEventListener('blur', peida);
    if (i % (W < 600 ? 6 : 3) === 0) { const s = SVG('text', { x: V + i * w + w / 2, y: H - 6, 'text-anchor': 'middle' }); s.textContent = kellaaeg(x.t).slice(0, 2); g.append(s); }
  });
  const mahub = k <= max; if (mahub) g.append(SVG('line', { x1: V, x2: W, y1: y(k), y2: y(k), class: 'kesk', 'pointer-events': 'none' }));
  f.replaceChildren(g); const mi = T.reduce((a, b) => b.h < a.h ? b : a), ma = T.reduce((a, b) => b.h > a.h ? b : a);
  $('kokkuv').innerHTML = `${T.some(x => x.t <= t && t < x.t + 3600) ? '<i></i>The current hour. ' : ''}${mahub ? 'The dashed line is the average of the last 30 days,' : 'The average of the last 30 days is'} ${s1(tavaline())} cents. ${paevaNimi(paev)}: the cheapest hour is ${kellaaeg(mi.t)}–${kellaaeg(mi.t + 3600)} and the most expensive is ${kellaaeg(ma.t)}–${kellaaeg(ma.t + 3600)}.`;
}
const peida = () => { $('graafik').querySelector('.silt')?.remove(); $('graafik').querySelector('.sees')?.classList.remove('sees'); };
function silt(i, x, r, e) {
  peida(); e.classList.add('sees'); const f = $('graafik'), d = document.createElement('div'), b = document.createElement('b'), s = f.querySelector('svg'), k = s.clientWidth / s.viewBox.baseVal.width; d.className = 'silt'; b.textContent = `${s1(r.h)} cents`; d.append(b, `${kellaaeg(r.t)}–${kellaaeg(r.t + 3600)}`); f.append(d);
  const p = d.offsetWidth / 2; d.style.left = Math.max(p, Math.min(f.clientWidth - p, x * k)) + 'px'; d.style.top = -d.offsetHeight + 6 + 'px';
}
/** Odavaim järjestikune aeg alates praegusest veerandtunnist. */
function odavaim() {
  const t = nyyd(), L = P.filter(([a]) => a + VEERAND > t), n = tunde * 4; if (L.length < n) { $('odavaim').innerHTML = '<p>Prices are not known that far ahead yet. Tomorrow\'s prices usually arrive in the afternoon.</p>'; return; }
  let s = L.slice(0, n).reduce((a, r) => a + r[1], 0), hea = [s, 0], halb = [s, 0]; for (let i = n; i < L.length; i++) { s += L[i][1] - L[i - n][1]; if (s < hea[0] - 1e-6) hea = [s, i - n + 1]; if (s > halb[0] + 1e-6) halb = [s, i - n + 1]; }
  const aeg = i => { const a = L[i][0], l = a + tunde * 3600, p = paevaNimi(kuup(a)); return `${p} ${kellaaeg(Math.max(a, 0))}–${kellaaeg(l)}`; }, euro = v => (sent(v / n) / 10).toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).replace('-0.00', '0.00');
  const O = $('odavaim'); O.innerHTML = `<b>${aeg(hea[1])}</b><p>A kilowatt-hour then costs on average ${s1(hea[0] / n)} cents. The most expensive is ${aeg(halb[1]).replace(/^[TY]/, c => c.toLowerCase())}: then it is ${s1(halb[0] / n)} cents.</p><p class="mut">10 kilowatt-hours would cost ${euro(hea[0])} € at the cheapest time and ${euro(halb[0])} € at the most expensive time.</p>`;
}
function tabel() { const L = D.filter(r => r[0] >= tana()).slice(0, 2), N = L.length ? L : [D.at(-1)], T = N.map(tunnid), n = Math.max(...T.map(t => t.length)); $('tabel').querySelector('div').innerHTML = `<table><thead><tr><th scope="col">Hour</th>${N.map(r => `<th scope="col">${paevaNimi(r[0])}, cents</th>`).join('')}</tr></thead><tbody>${Array.from({ length: n }, (_, i) => `<tr><th scope="row">${kellaaeg((T.find(t => t[i]) || T[0])[i].t)}</th>${T.map(t => `<td>${t[i] ? s1(t[i].h) : ''}</td>`).join('')}</tr>`).join('')}</tbody></table>`; }
function paevad() {
  const V = [-1, 0, 1].map(n => vahe(tana(), n)).filter(d => D.some(r => r[0] === d)), O = V.length ? V : [D.at(-1)[0]]; if (!O.includes(paev)) paev = O.includes(tana()) ? tana() : O.at(-1);
  $('paevad').innerHTML = O.map(d => `<button type="button" data-d="${d}" aria-pressed="${d === paev}">${paevaNimi(d)}</button>`).join('') + (O.includes(tana()) && !O.includes(vahe(tana(), 1)) ? '<button type="button" disabled>Tomorrow: comes in the afternoon</button>' : '');
}
function koik() { paevad(); praegu(); graafik(); odavaim(); tabel(); }
(async () => {
  let a; try { a = await andmed('elekter'); } catch (e) { return viga($('praegu'), e); } D = a.read; P = read(); $('seis').textContent = `Updated ${kp(a.seis)}.`;
  $('paevad').onclick = e => { if (e.target.dataset.d) { paev = e.target.dataset.d; paevad(); graafik(); } };
  $('kestus').innerHTML = [1, 2, 3, 4, 6, 8].map(n => `<button type="button" data-n="${n}" aria-pressed="${n === tunde}">${n} ${n === 1 ? 'hour' : 'hours'}</button>`).join(''); $('kestus').onclick = e => { if (!e.target.dataset.n) return; tunde = +e.target.dataset.n; for (const b of $('kestus').children) b.setAttribute('aria-pressed', b === e.target); odavaim(); };
  $('km').onchange = koik; koik(); let l = innerWidth; addEventListener('resize', () => { if (innerWidth !== l) { l = innerWidth; graafik(); } }); document.addEventListener('pointerdown', e => { if (!$('graafik').contains(e.target)) peida(); });
  let v = Math.floor(nyyd() / VEERAND); setInterval(() => { const n = Math.floor(nyyd() / VEERAND); if (n !== v) { v = n; koik(); } }, 20000);
})();
