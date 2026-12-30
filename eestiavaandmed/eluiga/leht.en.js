// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Keskmiselt elada jäänud aastad vanuse ja soo järgi. Fail eluiga.json tuleb Statistikaametist (tooriistad/avaandmed/tervishoid.py)
let T, SYND, A1, A0, sugu = 'k', vanus = 40, L;
const SOOD = [['k', 'All', 'person'], ['n', 'Women', 'woman'], ['m', 'Men', 'man']], EEL = 1994, ees = (s, a) => T[s][a][vanus], aastat = v => `${komaga(v)} years`;
function naita() {
  const n = ees(sugu, A1), v = ees(sugu, EEL), kes = SOOD.find(s => s[0] === sugu)[2];
  $('pealkiri').textContent = vanus ? `${/^(8|11$|18$)/.test(vanus) ? 'An' : 'A'} ${vanus}-year-old ${kes} has ${aastat(n)} ahead on average` : `A newborn lives ${aastat(n)} on average`; $('alapealkiri').textContent = `In ${EEL} it was ${komaga(v)}. Move the slider to pick your age.`;
  $('info').innerHTML = `<div class="kiibid" role="group" aria-label="About whom">${SOOD.map(([k, t]) => `<button type="button" data-s="${k}" aria-pressed="${k === sugu}">${t}</button>`).join('')}</div>${faktid([[vanus ? `A woman aged ${vanus}` : 'A newborn girl', aastat(ees('n', A1))], [vanus ? `A man aged ${vanus}` : 'A newborn boy', aastat(ees('m', A1))], [`Change since ${EEL}`, (n > v ? '+' : '') + aastat(n - v)]])}<h2>Average life span at birth</h2><p class="mut">How long a child born that year would live if death rates stayed the same. Since 1989 it was lowest in ${EEL}.</p><div id="graafik"></div>`;
  aastagraaf($('graafik'), { algus: A0, V: SYND[sugu], nimi: 'Average life span at birth', loe: aastat }); L?.nimi(`A path of a hundred lights. At age ${vanus} there are ${aastat(n)} ahead on average; in ${EEL} it was ${aastat(v)}.`); L?.uuesti();
}
const tee = u => { const r = vaba(), t = MOB(); return [r.x + r.w * (.05 + .9 * u), r.y + r.h * .8 - r.h * .5 * u - Math.sin(u * Math.PI * 3) * r.h * (t ? .1 : .085)]; };
function joonista(t) {
  taevas(t, ['#0b0f2d', '#2a2a63', '#6a4a86']); const r = vaba(), mob = MOB(); for (const [k, v, h] of [[.9, '#2c2c66', .3], [1.4, '#232356', .18], [2.1, '#191c48', .06]]) { c.fillStyle = v; c.beginPath(); c.moveTo(0, H); for (let x = 0; x <= W + 20; x += 16) c.lineTo(x, r.y + r.h * (1 - h) - Math.sin(x / W * 3.1 * k + k * 2) * r.h * .09 - x / W * r.h * (mob ? .12 : .2) * (1.6 - k * .5)); c.lineTo(W, H); c.fill(); }
  if (!T) return; const n = ees(sugu, A1), v = ees(sugu, EEL), z = mob ? .72 : 1.25, p = i => tee(Math.min(100, i) / 100); c.strokeStyle = 'rgba(223,230,245,.25)'; c.lineWidth = 2; c.beginPath(); for (let i = 0; i <= 100; i++) c[i ? 'lineTo' : 'moveTo'](...p(i)); c.stroke();
  for (let i = 100; i >= 0; i--) { const [x, y] = p(i), on = i > vanus && i <= vanus + n, uus = on && i > vanus + v; if (on) hele(x, y, 13 * z, uus ? '#7fe3a8' : '#ffb347', .75 + .2 * Math.sin(t / 700 + i)); c.fillStyle = on ? uus ? '#c9ffe0' : '#ffe2b0' : i <= vanus ? '#8ea3e6' : 'rgba(223,230,245,.3)'; c.beginPath(); c.arc(x, y, (on ? 4.2 : 3) * z, 0, 7); c.fill(); }
  // Kolm silti: praegune vanus ja uus keskmine raja kohal, vana keskmine raja all. Kui kaks ülemist ei mahu kõrvuti, läheb „Sina“ rajast vasakule ja keskmine selle kohale
  const k = mob ? 13 : 17, sildid = (i, s, l, v2, h) => { const [x, y] = p(i), w = Math.max(laius(s, k + 2, 800), laius(l, k - 2, 600)) / 2 + 8; return { x, y, w, xx: piir(r.x + w - 8, r.x + r.w - w + 8, x), s, l, v: v2, h, j: 'center' }; };
  const A = sildid(vanus, 'You', `aged ${vanus}`, '#fff', (mob ? 34 : 60) + Math.max(0, 12 - vanus) * (mob ? 3 : 4.5)), B = sildid(Math.round(vanus + n), aastat(vanus + n), `average, ${A1}`, '#9df0c0', mob ? 30 : 56);
  if (Math.abs(A.xx - B.xx) < A.w + B.w) { A.h = 22; A.j = 'right'; A.xx = A.x - 14; B.h = B.y - Math.min(A.y, B.y) + 34 + k * 2.6; }
  for (const { x, y, xx, s, l, v: v2, h, j } of [A, B]) { c.strokeStyle = v2; c.lineWidth = 2; c.beginPath(); c.moveTo(x, y - 8); c.lineTo(x, y - h - (j === 'right' ? k * .8 : 0)); if (j === 'right') c.lineTo(x - 9, y - h - k * .8); c.stroke(); silt(s, xx, y - h - k * 1.25 - 6, { k: k + 2, p: 800, v: v2, j }); silt(l, xx, y - h - 6, { k: k - 2, p: 600, v: '#dfe6ff', j }); }
  if (n - v > .5) { const [x, y] = p(Math.round(vanus + v)), LP = laius(`average, ${EEL}`, mob ? 12 : 15, 600) + 22, par = x + LP < r.x + r.w, a1 = par ? 1 : -1; c.strokeStyle = '#ffcf8a'; c.lineWidth = 2; c.beginPath(); c.moveTo(x, y + 8); c.lineTo(x, y + (mob ? 24 : 40)); c.lineTo(x + a1 * 14, y + (mob ? 24 : 40)); c.stroke(); silt(aastat(vanus + v), x + a1 * 20, y + (mob ? 28 : 46), { k: mob ? 15 : 19, p: 800, v: '#ffcf8a', j: par ? 'left' : 'right' }); silt(`average, ${EEL}`, x + a1 * 20, y + (mob ? 43 : 66), { k: mob ? 12 : 15, p: 600, v: '#dfe6ff', j: par ? 'left' : 'right' }); }
}
(async () => {
  $('info').innerHTML = '<p class="ootab">Loading …</p>'; let a; try { a = await andmed('eluiga'); } catch (e) { return viga($('info'), e); }
  A1 = Math.max(...a.read.map(r => r[1])); A0 = a.aastad[0]; SYND = a.synnil; T = {}; for (const [s, y, V] of a.read) (T[s] ??= {})[y] = V;
  ajariba({ min: 0, max: 100, v: vanus, nimi: 'Your age', tekst: v => `${v} aastat`, margid: [0, 20, 40, 60, 80, 100].map(v => [v, `${v}`]), muutus: v => { vanus = v; naita(); } }); L = lava(joonista); naita();
  $('info').onclick = e => { const b = e.target.closest('[data-s]'); if (b) { sugu = b.dataset.s; naita(); $('info').querySelector(`[data-s="${sugu}"]`).focus({ preventScroll: true }); } };
})();
