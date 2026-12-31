// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Eriti peened osakesed (PM2,5) õhus riigi seirejaamades, viimased 24 tundi. Fail ohk.json tuleb iga tund (tooriistad/avaandmed/tervishoid.py)
let J, KUNI, jaam = 'Tartu', L;
const KUS = { 'Tallinn, Õismäe': 'in Õismäe', 'Tallinn, Liivalaia': 'in central Tallinn', Tartu: 'in Tartu', Narva: 'in Narva', 'Kohtla-Järve': 'in Kohtla-Järve', Lahemaa: 'in Lahemaa', Vilsandi: 'on Vilsandi', 'Saarejärve': 'at Saarejärve' };
// Piirid on samad mis ohuseire.ee lehel, mikrogrammi kuupmeetris
const HINNE = [[10, 'very good', 'under 10', '#5fd39a'], [15, 'good', '10–15', '#b5d95c'], [25, 'fair', '15–25', '#ffd166'], [50, 'poor', '25–50', '#ff9a5c'], [1 / 0, 'very poor', '50 or more', '#ff5a5a']], hinne = v => HINNE.find(h => v < h[0]);
const viimane = V => V.findLastIndex(v => v !== null), tund = i => new Date(new Date(KUNI + ':00Z') - (23 - i) * 36e5), kell = d => `${d.getUTCHours()}:00`, paev = d => kp(d.toISOString().slice(0, 10)), yhik = v => `${komaga(v)} µg/m³`;
function naita() {
  const V = J[jaam], i = viimane(V), n = V[i], O = V.filter(v => v !== null), aeg = tund(i), vana = Date.now() - new Date(KUNI) > 432e5;
  $('pealkiri').textContent = `Air quality ${KUS[jaam]} is ${hinne(n)[1]}`; $('alapealkiri').textContent = `There are ${komaga(n)} micrograms of fine particles in a cubic metre of air. As of ${paev(aeg)}, ${kell(aeg)}.${vana ? ' We have not received anything newer.' : ''}`;
  sisuks(`<h2>Pick a place <small>Fine particles in the air, micrograms per cubic metre (µg/m³)</small></h2>${tulbaread(Object.entries(J).map(([k, W]) => [W[viimane(W)], k, komaga(W[viimane(W)]), k]).sort((a, b) => b[0] - a[0]), 'j', jaam)}<h2>Last 24 hours ${KUS[jaam]}</h2><div id="graafik"></div>${faktid([['24-hour average', yhik(O.reduce((a, b) => a + b, 0) / O.length)], ['Highest hourly average', yhik(Math.max(...O))]])}<h2>What does the rating mean? <small>Amount of particles, µg/m³</small></h2>${faktid(HINNE.map(([, t, p, v]) => [`<i style="--v:${v}"></i>${t[0].toUpperCase() + t.slice(1)}`, p]))}`);
  aastagraaf($('graafik'), { V, sildid: V.map((_, k) => `${paev(tund(k)).replace(/ \d{4}$/, '')}, ${kell(tund(k))}`), esile: i, nimi: 'Particles in the air by hour', loe: yhik }); L?.nimi(`Lungs with particles floating around them. ${jaam}: ${yhik(n)}, the air is ${hinne(n)[1]}.`); L?.uuesti();
}
function kops(X, Y, k) {
  c.beginPath(); c.moveTo(X(k * .17), Y(-.5)); c.bezierCurveTo(X(k * .3), Y(-.86), X(k * .56), Y(-.62), X(k * .7), Y(-.18)); c.bezierCurveTo(X(k * .84), Y(.22), X(k * .9), Y(.62), X(k * .8), Y(.8)); c.bezierCurveTo(X(k * .7), Y(.9), X(k * .42), Y(.56), X(k * .2), Y(.6)); c.bezierCurveTo(X(k * .08), Y(.6), X(k * (k < 0 ? .12 : .2)), Y(.2), X(k * (k < 0 ? .1 : .18)), Y(.02)); c.bezierCurveTo(X(k * .1), Y(-.16), X(k * .12), Y(-.32), X(k * .17), Y(-.5)); c.closePath();
}
const seis = {};
function joonista(t) {
  const G0 = c.createLinearGradient(0, 0, 0, H); G0.addColorStop(0, '#0d1a44'); G0.addColorStop(1, '#123a52'); c.fillStyle = G0; c.fillRect(0, 0, W, H); if (!J) return;
  const r = vaba(), h = Math.min(r.h * .98, r.w * 1.05), cx = r.x + r.w / 2, cy = r.y + r.h / 2 + h * .06, s = h * .5 * (1 + .028 * Math.sin(t / 1500)), X = x => cx + x * s, Y = y => cy + y * s; hele(cx, cy, h * .85, '#3aa0c8', .32);
  const oks = (x, y, a, l, d, w) => { if (d < 0) return; const x2 = x + Math.cos(a) * l, y2 = y + Math.sin(a) * l; c.lineWidth = Math.max(.8, w * s); c.beginPath(); c.moveTo(X(x), Y(y)); c.lineTo(X(x2), Y(y2)); c.stroke(); oks(x2, y2, a - .42, l * .76, d - 1, w * .68); oks(x2, y2, a + .46, l * .72, d - 1, w * .68); };
  c.lineCap = 'round'; for (const k of [-1, 1]) {
    const G = c.createLinearGradient(0, Y(-.8), 0, Y(.9)); G.addColorStop(0, '#ff9fa8'); G.addColorStop(1, '#b8527f'); kops(X, Y, k); c.fillStyle = G; c.globalAlpha = .88; c.fill(); c.globalAlpha = 1; c.save(); kops(X, Y, k); c.clip();
    c.strokeStyle = 'rgba(255,236,232,.62)'; c.lineWidth = .06 * s; c.beginPath(); c.moveTo(X(0), Y(-.36)); c.lineTo(X(k * .26), Y(-.14)); c.stroke(); oks(k * .26, -.14, k > 0 ? .95 : Math.PI - .95, .27, 6, .045); oks(k * .26, -.14, k > 0 ? -.75 : Math.PI + .75, .2, 5, .036); c.restore(); kops(X, Y, k); c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 2; c.stroke();
  }
  c.strokeStyle = '#ffd9d6'; c.lineWidth = .11 * s; c.beginPath(); c.moveTo(X(0), Y(-1.12)); c.lineTo(X(0), Y(-.42)); c.stroke(); c.lineWidth = .075 * s; c.beginPath(); c.moveTo(X(-.2), Y(-.2)); c.lineTo(X(0), Y(-.4)); c.lineTo(X(.2), Y(-.2)); c.stroke();
  c.strokeStyle = 'rgba(150,60,90,.45)'; c.lineWidth = 1.5; for (let i = 0; i < 8; i++) { c.beginPath(); c.moveTo(X(-.045), Y(-1.06 + i * .08)); c.lineTo(X(.045), Y(-1.06 + i * .08)); c.stroke(); }
  const n = Math.min(TERAD.length, Math.round(lahene(seis, 'n', J[jaam][viimane(J[jaam])] * 10))); c.fillStyle = '#ffe2a0'; for (let i = 0; i < n; i++) { const [a, q, z] = TERAD[i], k = t / 9000 * (.5 + z); c.globalAlpha = .6 + .4 * z; c.beginPath(); c.arc(r.x + (a + k * .35) % 1 * r.w, r.y + (q + Math.sin(k * 3 + i) * .03 + k * .12 + 1) % 1 * r.h, (MOB() ? 1.7 : 2.5) + z * 1.6, 0, 7); c.fill(); } c.globalAlpha = 1;
}
(async () => {
  $('info').innerHTML = '<p class="ootab">Loading air data …</p>'; let a; try { a = await andmed('ohk'); } catch (e) { return viga($('info'), e); }
  J = Object.fromEntries(a.read.filter(([k, V]) => KUS[k] && viimane(V) >= 0)); KUNI = a.kuni; if (!J[jaam]) jaam = Object.keys(J)[0]; L = lava(joonista); naita();
  $('info').onclick = e => { const b = e.target.closest('[data-j]'); if (b) { jaam = b.dataset.j; naita(); } };
})();
