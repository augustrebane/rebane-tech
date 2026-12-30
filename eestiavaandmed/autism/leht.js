// Kolm suurt uuringut leetrite, mumpsi ja punetiste vaktsiini ning autismi kohta ja 1998. aasta väide. Uuringud ei uuene, arvud on siin PubMedi kokkuvõtetest (30831578, 12421889, 25898051, 9500320)
// tunnus: [nimi, lapsi, kes, [[rühm, risk võrreldes vaktsineerimata lastega (nende risk on 1), võimalik vahemik alates, kuni]]]
const T = {
  a: ['Taani 2019', 657461, 'Lapsed sündisid Taanis aastatel 1999–2010. Võrreldi neid, kes olid saanud leetrite, mumpsi ja punetiste vaktsiini, ja neid, kes ei olnud.', [['Vaktsineeritud', .93, .85, 1.02]]],
  b: ['Taani 2002', 537303, 'Lapsed sündisid Taanis aastatel 1991–1998. Võrreldi neid, kes olid saanud leetrite, mumpsi ja punetiste vaktsiini, ja neid, kes ei olnud.', [['Vaktsineeritud', .92, .68, 1.24]]],
  u: ['USA 2015', 95727, 'Uuriti leetrite, mumpsi ja punetiste vaktsiini ja USA lapsi aastatel 2001–2012. Kõigil oli vanem õde või vend ja eraldi vaadati neid, kelle õel või vennal on autism.', [['Õel või vennal autismi ei ole', 1.12, .78, 1.59], ['Õel või vennal on autism', .56, .31, 1.01]]],
};
const VAIDE = 'e', LAPSI = 12; let uuring = 'a', L, kohad = []; const saja = v => Math.round(v * 100);
function naita() {
  const q = T[uuring]; $('pealkiri').textContent = q ? `${nf(q[1])} lapse uuring: vaktsiin autismi riski ei suurendanud` : `Väide sai alguse ${LAPSI} lapse uuringust`; $('alapealkiri').textContent = q ? q[2] : `1998. aastal kirjeldasid Londoni arstid ${LAPSI} last. Kaheksa lapse vanemad seostasid muutusi lapse käitumises leetrite, mumpsi ja punetiste vaktsiiniga.`;
  const nupud = valik('u', [...Object.entries(T).map(([k, r]) => [k, r[0]]), [VAIDE, 'Esimene väide 1998']], uuring, 'Uuring');
  const sisu = !q ? '<h2>Mis edasi sai?</h2><p>Vaktsineerimata lapsi selles uuringus võrdluseks ei olnud. Ajakiri The Lancet võttis artikli 2010. aastal tagasi, sest osa selle väiteid osutus valeks. Seost otsiti hiljem palju suuremates uuringutes: vali ülalt mõni neist.</p>' : `<h2>Autismi risk võrreldes vaktsineerimata lastega</h2>${q[3].length > 1 ? '<p>Vaktsineeritud lapsed on kahes rühmas. Kumbagi võrreldi sama rühma vaktsineerimata lastega. Arvud on viieaastaste kohta, kes olid saanud kaks vaktsiinidoosi.</p>' : ''}${seisuread([[100, 'Vaktsineerimata', '100'], ...q[3].map(r => [saja(r[1]), r[0], String(saja(r[1])), 1])])}${faktid(q[3].map((r, i) => [q[3].length > 1 ? r[0] + ': tegelik arv on tõenäoliselt' : 'Tegelik arv on tõenäoliselt', `${saja(r[2])}–${saja(r[3])}`]))}<p>Vaktsineerimata laste risk on siin märgitud arvuga 100. ${q[3].length > 1 ? 'Mõlemas vahemikus on' : 'Vahemikus on'} ka 100, seega vaktsineeritud ja vaktsineerimata laste vahel kindlat vahet ei leitud.</p>`;
  sisuks(`${nupud}${sisu}<h2>Laste arv uuringutes</h2>${faktid([['Esimene väide 1998', LAPSI], ['Kolm hilisemat uuringut kokku', nf(Object.values(T).reduce((s, r) => s + r[1], 0))]])}<p class="mut">Iga täpp pildil on sada last.</p>`); L?.nimi(`Täppidest kettad, iga täpp on sada last. ${Object.values(T).map(r => `${r[0]}: ${nf(r[1])}`).join(', ')}. Esimene väide 1998: ${LAPSI} last.`); L?.uuesti();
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
  silt(`${LAPSI} last`, x + (m ? 14 : 22), y + 2, { k: m ? 14 : 24, p: 800, j: 'left', s: '#12163f' }); silt('1998', x + (m ? 14 : 22), y + (m ? 16 : 26), { k: m ? 11 : 16, p: 600, j: 'left', v: '#dfe6fb', s: '#12163f' });
}
const mis = (x, y) => { const [k, d] = kohad.map(q => [q[0], Math.hypot(q[1] - x, q[2] - y) - q[3]]).reduce((a, b) => b[1] < a[1] ? b : a, [null, 24]); return d < 24 ? k : null; }, vali = k => { if (k) { uuring = k; naita(); } };
L = lava(joonista, { klops: (x, y) => vali(mis(x, y)) }); L.C.addEventListener('pointermove', e => L.osutab(!!mis(e.clientX, e.clientY))); naita();
$('info').onclick = e => vali(e.target.closest('[data-u]')?.dataset.u);
