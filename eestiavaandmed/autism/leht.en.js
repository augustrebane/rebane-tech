// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Kolm suurt uuringut leetrite, mumpsi ja punetiste vaktsiini ning autismi kohta ja 1998. aasta väide. Uuringud ei uuene, arvud on siin PubMedi kokkuvõtetest (30831578, 12421889, 25898051, 9500320)
// tunnus: [nimi, lapsi, kes, [[rühm, risk võrreldes vaktsineerimata lastega (nende risk on 1), võimalik vahemik alates, kuni]]]
const T = {
  a: ['Denmark 2019', 657461, 'The children were born in Denmark in 1999–2010. Those who had received the measles, mumps and rubella vaccine were compared with those who had not.', [['Vaccinated', .93, .85, 1.02]]],
  b: ['Denmark 2002', 537303, 'The children were born in Denmark in 1991–1998. Those who had received the measles, mumps and rubella vaccine were compared with those who had not.', [['Vaccinated', .92, .68, 1.24]]],
  u: ['USA 2015', 95727, 'This study looked at the measles, mumps and rubella vaccine and US children in 2001–2012. All had an older brother or sister, and those whose brother or sister has autism were looked at separately.', [['Sibling does not have autism', 1.12, .78, 1.59], ['Sibling has autism', .56, .31, 1.01]]],
};
const VAIDE = 'e', LAPSI = 12; let uuring = 'a', L, kohad = []; const saja = v => Math.round(v * 100);
function naita() {
  const q = T[uuring]; $('pealkiri').textContent = q ? `Study of ${nf(q[1])} children: the vaccine did not increase the risk of autism` : `The claim began with a study of ${LAPSI} children`; $('alapealkiri').textContent = q ? q[2] : `In 1998, doctors in London described ${LAPSI} children. The parents of eight of them linked changes in the child’s behaviour to the measles, mumps and rubella vaccine.`;
  const nupud = valik('u', [...Object.entries(T).map(([k, r]) => [k, r[0]]), [VAIDE, 'First claim 1998']], uuring, 'Study');
  const sisu = !q ? '<h2>What happened next?</h2><p>The study had no unvaccinated children to compare with. The journal The Lancet retracted the article in 2010 because some of its claims proved to be false. Much larger studies later looked for a link: choose one of them above.</p>' : `<h2>Autism risk compared with unvaccinated children</h2>${q[3].length > 1 ? '<p>Vaccinated children are in two groups. Each was compared with unvaccinated children in the same group. The numbers are for five-year-olds who had received two doses.</p>' : ''}${seisuread([[100, 'Unvaccinated', '100'], ...q[3].map(r => [saja(r[1]), r[0], String(saja(r[1])), 1])])}${faktid(q[3].map((r, i) => [q[3].length > 1 ? r[0] + ': the true number is probably' : 'The true number is probably', `${saja(r[2])}–${saja(r[3])}`]))}<p>The risk for unvaccinated children is set at 100 here. ${q[3].length > 1 ? 'Both ranges include' : 'The range includes'} 100, so no clear difference was found between vaccinated and unvaccinated children.</p>`;
  sisuks(`${nupud}${sisu}<h2>Number of children in the studies</h2>${faktid([['First claim 1998', LAPSI], ['Three later studies together', nf(Object.values(T).reduce((s, r) => s + r[1], 0))]])}<p class="mut">Each dot in the picture stands for a hundred children.</p>`); L?.nimi(`Discs made of dots, each dot is a hundred children. ${Object.values(T).map(r => `${r[0]}: ${nf(r[1])}`).join(', ')}. First claim 1998: ${LAPSI} children.`); L?.uuesti();
}
/* Tähti taevas ei ole, sest iga täpp on siin sada last */
function joonista(t) {
  taevas(t, ['#0b0f2d', '#232356', '#51407a'], false); const m = MOB(), r = vaba(), V = Object.keys(T), tk = k => Math.round(T[k][1] / 100), a = V.map(k => Math.sqrt(tk(k)) * .564 + 1), vahe = m ? 6 : 20, p = Math.min((r.w - vahe) / (2 * (a[0] + a[1])), (r.h - (m ? 8 : 30)) / (a[0] * 2 + a[2] * 1.75)), [A, B, U] = a.map(v => v * p), w = 2 * (A + B) + vahe, x0 = r.x + (r.w - w) / 2, h = A * 2 + U * 1.75, y0 = r.y + (r.h - h) / 2;
  kohad = [[V[0], x0 + A, y0 + A, A], [V[1], x0 + w - B, y0 + A, B], [V[2], x0 + A * 1.92 + vahe / 2, y0 + A * 1.72 + U * 1.02, U]];
  kohad.forEach(([k, x, y, R], i) => {
    const on = k === uuring, Q = p * (Math.sqrt(tk(k)) * .564 + 1), C = tapiketas(k, tk(k), p, Q, on ? SOE : KYLM), kr = R < 28, s = i === 2 ? m ? 13 : 21 : m ? 17 : 30, sx = kr ? x + R + 7 : x, j = kr ? 'left' : 'center'; hele(x, y, R * 1.2, on ? '#ff8a4a' : '#6377c9', on ? .3 : .14); c.save(); c.translate(x, y); c.rotate((i % 2 ? -1 : 1) * t / 70000); c.drawImage(C, -Q, -Q, Q * 2, Q * 2); c.restore(); hele(x, y, R * .62, '#12163f', .8);
    silt(nf(T[k][1]), sx, y + s * .15, { k: s, p: 800, s: '#12163f', l: m ? 5 : 7, j }); silt(T[k][0], sx, y + s * .15 + (m ? 15 : 24), { k: m ? 11 : 16, p: 600, v: '#dfe6fb', s: '#12163f', l: m ? 4 : 6, j });
  });
  const on = uuring === VAIDE, x = x0 + (m ? 18 : 60), y = y0 + h - (m ? 16 : 46); kohad.push([VAIDE, x, y, m ? 22 : 30]); hele(x, y, m ? 16 : 26, on ? '#ff9a5c' : '#8ea3e6', .6); c.strokeStyle = on ? '#ffb46b' : 'rgba(195,205,234,.7)'; c.lineWidth = 1.4; c.beginPath(); c.arc(x, y, m ? 8 : 12, 0, 7); c.stroke(); c.fillStyle = on ? '#ffe3ad' : '#dfe6fb'; c.beginPath(); c.arc(x, y, Math.max(1.3, p * .37), 0, 7); c.fill();
  silt(`${LAPSI} children`, x + (m ? 14 : 22), y + 2, { k: m ? 14 : 24, p: 800, j: 'left', s: '#12163f' }); silt('1998', x + (m ? 14 : 22), y + (m ? 16 : 26), { k: m ? 11 : 16, p: 600, j: 'left', v: '#dfe6fb', s: '#12163f' });
}
const mis = (x, y) => { const [k, d] = kohad.map(q => [q[0], Math.hypot(q[1] - x, q[2] - y) - q[3]]).reduce((a, b) => b[1] < a[1] ? b : a, [null, 24]); return d < 24 ? k : null; }, vali = k => { if (k) { uuring = k; naita(); } };
L = lava(joonista, { klops: (x, y) => vali(mis(x, y)) }); L.C.addEventListener('pointermove', e => L.osutab(!!mis(e.clientX, e.clientY))); naita();
$('info').onclick = e => vali(e.target.closest('[data-u]')?.dataset.u);
