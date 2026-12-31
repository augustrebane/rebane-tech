// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Sada kodu ja mitu inimest igaühes elab. Fail yksi.json (tooriistad/avaandmed/rahvas.py), rida on [aasta, [kodusid sajast: 1, 2, 3, 4, 5 või rohkem inimest], ühe inimese kodusid, kodusid kokku (tuhat)]
let R, RAHVAS, j, ryhm = 0, L, riba;
const NIMED = ['1 person', '2 people', '3 people', '4 people', '5 or more'], VARV = ['#ff9a5c', '#8ea3e6', '#7385cf', '#5f70b8', '#4f5ea3'], MITMES = ['', '', 'two', 'three', 'four', 'five', 'six'];
function naita() {
  const [y, p, n1, n] = R[j], [y0, [e0]] = R[0], viim = j === R.length - 1, mitmes = MITMES[Math.round(RAHVAS / 1000 / n1)];
  $('pealkiri').textContent = `${Math.round(p[0])} homes in a hundred have just one person`;
  $('alapealkiri').textContent = `In ${y} there were ${nf(n * 1000)} households in Estonia, and ${nf(n1 * 1000)} of them had just one person. ${j ? `In ${y0} that was ${Math.round(e0)} homes in a hundred. ` : ''}Each table stands for one home in a hundred and each chair for one person${ryhm === null ? '' : `; the bright tables are homes with ${ryhm === 4 ? '5 or more people' : NIMED[ryhm].replace(' ', '\u00a0')}`}.${viim && mitmes ? ` About one person in ${mitmes} lives alone.` : ''}`;
  sisuks(`<h2>How many people live in a home? <small>Homes out of a hundred</small></h2>${tulbaread(sajaks(p).map((v, i) => [v, `<em style="--c:${VARV[i]}"></em>${NIMED[i]}`, v, i]), 'r', ryhm)}`);
  L?.nimi(`A hundred dining tables seen from above. ${$('pealkiri').textContent}.`); L?.uuesti();
}
/** Laudade koht: arvutis kuni kakskümmend, telefonis kümme lauda reas. */
const ruudud = () => { const r = vaba(), n = r.w > r.h * 1.9 ? 20 : 10, q = 100 / n, s = Math.min(r.w / n, r.h / q), x0 = r.x + (r.w - s * n) / 2, y0 = r.y + (r.h - s * q) / 2; return { s, koht: i => [x0 + s * (SADA[i] % n + .5), y0 + s * ((SADA[i] / n | 0) + .5)] }; };
const kodud = () => sajaks(R[j][1]).flatMap((n, i) => Array(n).fill(i));
function joonista() {
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#10163f'); g.addColorStop(1, '#28245f'); c.fillStyle = g; c.fillRect(0, 0, W, H); if (!R) return; const { s, koht } = ruudud(), T = kodud(), on = i => ryhm === null || ryhm === i;
  T.forEach((i, k) => { const [x, y] = koht(k); kast(x - s * .46, y - s * .46, s * .92, s * .92, s * .14, on(i) ? i ? '#4a5ab4' : '#8d4f4c' : '#29316d'); });
  T.forEach((i, k) => { if (on(i)) hele(...koht(k), s * .5, i ? '#c3cfff' : '#ffc487', .4); });
  // Laud ja toolid ülalt: toole on sama palju kui inimesi
  T.forEach((i, k) => {
    const [x, y] = koht(k), n = i + 1, q = on(i), a = s * (.225 + n * .007), nurk = z => i ? z * 6.283 / n - 1.57 + k % 2 * .5 : k * 2.4 % 6.28;
    for (let z = 0; z < n; z++) { c.save(); c.translate(x + Math.cos(nurk(z)) * (a + s * .09), y + Math.sin(nurk(z)) * (a + s * .09)); c.rotate(nurk(z)); kast(-s * .06, -s * .115, s * .15, s * .23, s * .05, q ? i ? '#dfe6ff' : '#ffb27c' : '#7480c9'); c.restore(); }
    ketas(x, y, a, q ? i ? '#fff' : '#fff3dd' : '#8f9be0'); if (s > 40) for (let z = 0; z < n; z++) ketas(x + Math.cos(nurk(z)) * a * .6, y + Math.sin(nurk(z)) * a * .6, a * .22, q ? i ? '#6f80cf' : '#c2703a' : '#5a66b0');
  });
}
(async () => {
  $('info').innerHTML = '<p class="ootab">Loading …</p>'; let d; try { d = await andmed('yksi'); } catch (e) { return viga($('info'), e); }
  R = d.read; RAHVAS = d.rahvas; const A0 = R[0][0], A1 = R.at(-1)[0]; j = R.length - 1;
  L = lava(joonista, { elav: false, klops: (x, y) => { const { s, koht } = ruudud(), T = kodud(), k = T.findIndex((_, i) => { const [a, b] = koht(i); return Math.abs(a - x) < s / 2 && Math.abs(b - y) < s / 2; }); ryhm = k < 0 || T[k] === ryhm ? null : T[k]; naita(); } });
  riba = ajariba({ min: A0, max: A1, v: A1, nimi: 'Year', tekst: v => `${v}`, margid: [A0, 2010, 2020, A1].map(v => [v, `${v}`]), mangi: 4, muutus: v => { j = v - A0; naita(); } });
  $('info').onclick = e => { const b = e.target.closest('[data-r]'); if (b) { ryhm = ryhm === +b.dataset.r ? null : +b.dataset.r; naita(); } }; naita();
})();
