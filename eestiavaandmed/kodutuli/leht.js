// Millest läheb kodu põlema: maja läbilõige, leek on seal, kust tuli algab. Fail kodutuli.json (tooriistad/avaandmed/turva.py), iga aasta kohta kaheksa põhjuse rühma
let D, A1, aasta, on = 0, vaade = 'tuli', riba, L, RAAM; const nait = {}, VIIS = 5;
/** Põhjus: [nimi, millest tuli algas, koht pildil]. Viimast rühma pildil ei ole. */
const POHJUS = [['Elekter', 'elektrist', 285, 170], ['Suitsetamine', 'suitsetamisest', 92, 238], ['Ahi, pliit, korsten', 'ahjust, pliidist või korstnast', 196, 238], ['Küünal, lõke, muu lahtine tuli', 'lahtisest tulest', 150, 214], ['Süütamine', 'süütamisest', 362, 246], ['Toidu tegemine', 'toidu tegemisest', 272, 206], ['Lapsed ja tuli', 'laste mängust tulega', 112, 170], ['Muu või teadmata']];
/** Viimane täis aasta: alanud aastat viie aasta summasse ei võta. */
const lopp = () => D.kuni.slice(5, 7) === '12' ? A1 : Math.min(A1, +D.kuni.slice(0, 4) - 1);
const viimased = V => V.slice(0, lopp() - D.algus + 1).slice(-VIIS).reduce((a, b) => a.map((v, i) => v + b[i])), arvud = () => vaade === 'tuli' ? D.read[aasta - D.algus] : viimased(D.hukkunud), osa = (a, b) => Math.round(a / b * 100);
function naita() {
  const V = arvud(), S = summa(V), surm = vaade === 'surm', J = V.map((v, i) => [v, i]).filter(q => q[1] < 7).sort((a, b) => b[0] - a[0]), [n, e] = J[0], F = viimased(D.read), aeg = `${lopp() - VIIS + 1}–${lopp()}`; $('ajad').hidden = surm;
  $('pealkiri').textContent = surm ? `Aastatel ${aeg} hukkus kodutules ${S} inimest, neist ${V[1]} suitsetamisest alanud tules` : `${aasta}. aastal läks kodu põlema kõige sagedamini ${POHJUS[e][1]}`;
  $('alapealkiri').textContent = surm ? `Suitsetamisest sai alguse ${osa(F[1], summa(F))}% kodude tulekahjudest, aga ${osa(V[1], S)}% hukkunutest suri just neis.` : `${nf(n)} tulekahju ${nf(S)}-st ehk ${osa(n, S)}%. Mida suurem leek, seda rohkem tulekahjusid seal algab.`;
  sisuks(`${valik('p', [['tuli', 'Tulekahjud'], ['surm', 'Hukkunud']], vaade, 'Mida pilt näitab')}<h2>${surm ? `Millest alanud tules hukkuti? <small>Hukkunute arv aastatel ${aeg}</small>` : `Miks kodu põlema läks? <small>Tulekahjude arv ${aasta}. aastal</small>`}</h2>${tulbaread([...J, [V[7], 7]].map(([v, i]) => [v, POHJUS[i][0], nf(v), i]), 'g', on)}${surm ? '' : '<h2>Kodude tulekahjud aastate kaupa</h2><div id="aastad"></div>'}<h2>Päästeamet ütleb</h2><p>„Igas kodus peab olema vähemalt üks töökorras suitsuandur.“ Tulekahju korral helista 112.</p>${!surm && aasta === A1 ? `<p class="mut">${A1}. aasta arvud on seisuga ${kp(D.kuni)}.</p>` : ''}`);
  if (!surm) aastagraaf($('aastad'), { algus: D.algus, V: D.read.map(summa), esile: aasta, nimi: 'Kodude tulekahjud aastate kaupa', loe: v => `${nf(v)} tulekahju`, vali: y => riba.sea(y) });
  L?.nimi(`Maja läbilõige, kus leegid näitavad, kust tuli algab. ${$('pealkiri').textContent}.`); L?.uuesti();
}
const korgus = v => v ? 9 + 40 * Math.sqrt(v / (vaade === 'surm' ? 95 : 170)) : 0;
/** Maja koos mööbliga, 400 × 268 ühikut. */
function maja() {
  nelik(-900, 246, 2200, 900, '#1b2a3a'); kuju('#223349', () => c.ellipse(200, 248, 300, 9, 0, 0, 7)); nelik(186, 34, 20, 40, '#7a4a3e'); nelik(183, 30, 26, 6, '#93594a');
  for (const [v, a, b, y] of [['#7c3b34', 38, 354, 108], ['#2a2f5c', 66, 326, 106]]) kuju(v, () => { c.moveTo(a, y); c.lineTo(196, a === 38 ? 38 : 49); c.lineTo(b, y); c.closePath(); });
  nelik(56, 106, 280, 140, '#e9dcc4'); for (const x of [62, 200]) { nelik(x, 110, 130, 62, '#3c4378'); nelik(x, 178, 130, 64, '#4a3f6e'); nelik(x, 240, 130, 3, '#8a6a4a'); nelik(x, 170, 130, 3, '#8a6a4a'); }
  // Truup ja ahi
  nelik(188, 60, 16, 120, '#a0604f'); kast(178, 184, 36, 59, 4, '#c67a5e'); nelik(178, 196, 36, 2, '#a5614a'); nelik(178, 210, 36, 2, '#a5614a'); kast(184, 216, 24, 20, 3, '#2b1712');
  for (const [x, y] of [[76, 120], [300, 120], [74, 186]]) { kast(x, y, 22, 24, 2, '#93a7e6'); nelik(x + 10, y, 2, 24, '#e9dcc4'); nelik(x, y + 11, 22, 2, '#e9dcc4'); }
  // Lastetuba: voodi ja klotsid
  kast(128, 152, 54, 14, 3, '#8ea3e6'); kast(128, 144, 6, 26, 2, '#c9b18a'); kast(136, 147, 16, 8, 3, '#fff'); kast(86, 162, 8, 8, 1.5, '#5fc3a8'); kast(94, 162, 8, 8, 1.5, '#ffd76a'); kast(90, 154, 8, 8, 1.5, '#e98fb0');
  // Töötuba: laud, ekraan ja juhe pistikusse
  nelik(212, 146, 46, 4, '#c9b18a'); nelik(215, 150, 3, 20, '#c9b18a'); nelik(252, 150, 3, 20, '#c9b18a'); kast(222, 124, 28, 19, 2, '#11152f'); kast(224, 126, 24, 15, 1, '#8ea3e6'); nelik(234, 143, 4, 4, '#11152f'); triip('#11152f', 2, () => { c.moveTo(250, 146); c.quadraticCurveTo(268, 176, 282, 160); }); kast(278, 152, 14, 16, 3, '#f3f6ff'); ketas(282, 160, 1.4, '#11152f'); ketas(288, 160, 1.4, '#11152f');
  // Elutuba: tugitool ja laud küünlaga
  kast(76, 206, 34, 34, 7, '#3f8f86'); kast(70, 218, 10, 22, 5, '#4fa69c'); kast(106, 218, 10, 22, 5, '#4fa69c'); kast(80, 222, 26, 10, 4, '#5cb8ad'); nelik(136, 222, 30, 4, '#c9b18a'); nelik(140, 226, 3, 14, '#c9b18a'); nelik(159, 226, 3, 14, '#c9b18a'); kast(148, 212, 4, 10, 1, '#f3f6ff');
  // Köök: pliit panniga ja külmkapp; väljas seina ääres kanister
  kast(256, 212, 32, 29, 2, '#dfe5f5'); kast(261, 221, 22, 14, 2, '#11152f'); nelik(255, 209, 34, 4, '#6d7690'); kast(262, 203, 20, 6, 2, '#30364f'); triip('#30364f', 2.6, () => { c.moveTo(282, 205); c.lineTo(294, 202); }); nelik(300, 194, 24, 46, '#c3cdea'); nelik(300, 214, 24, 1.5, '#8b95b8'); kast(348, 234, 10, 12, 2, '#c0392b');
}
function joonista(t) {
  const m = MOB(); taevas(t, ['#0b0f2d', '#1c2254', '#3a3468']); if (!D) return; const V = arvud();
  let N; RAAM = stseen(400, 268, () => {
    maja(); N = V.slice(0, 7).map((v, i) => { const n = lahene(nait, i, v); if (Math.abs(n - v) > .5) L.uuesti(); return n; });
    N.forEach((n, i) => { const [, , x, y] = POHJUS[i], h = korgus(n); if (n < .4) return; hele(x, y - h * .4, h * (i === on ? 1.7 : 1.2), '#ff9a5c', i === on ? .75 : .35); leek(x, y, h, t / 1000, i === on ? 1 : .82); });
  });
  // Arvud, mis valitud leegi sildi alla jääksid, jätame ära
  const [a, b, s] = RAAM, q = POHJUS[on], k = Math.max(12, 12.5 * s), Q = on < 7 && arvusilt(q[0], nf(V[on]), a + q[2] * s, b + (q[3] - (korgus(V[on]) || 8)) * s + (m ? 4 : 6));
  N.forEach((n, i) => { const v = Math.round(n), X = a + POHJUS[i][2] * s, Y = b + (POHJUS[i][3] - Math.max(korgus(v) + 4, 12)) * s, w = laius(nf(v), k, 800) / 2; if (i !== on && !(Q && X + w > Q[0] && X - w < Q[2] && Y > Q[1] && Y - k * .8 < Q[3])) silt(nf(v), X, Y, { k, p: 800, s: '#11152f' }); });
}
(async () => {
  $('info').innerHTML = '<p class="ootab">Laen andmeid …</p>'; let a; try { a = await andmed('kodutuli'); } catch (e) { return viga($('info'), e); }
  D = a; A1 = a.algus + a.read.length - 1; aasta = summa(a.read[a.read.length - 1]) < 300 ? A1 - 1 : A1; const kes = (x, y) => { const [d, i] = POHJUS.slice(0, 7).map((q, i) => [Math.hypot((x - RAAM[0]) / RAAM[2] - q[2], (y - RAAM[1]) / RAAM[2] - q[3] + 14), i]).sort((a, b) => a[0] - b[0])[0]; return d < 48 ? i : -1; };
  L = lava(joonista, { klops: (x, y) => { const i = kes(x, y); if (i >= 0) { on = i; naita(); } } }); L.C.addEventListener('pointermove', e => { if (RAAM && e.pointerType === 'mouse') L.osutab(kes(e.clientX, e.clientY) >= 0); });
  riba = ajariba({ min: D.algus, max: A1, v: aasta, nimi: 'Aasta', tekst: v => `${v}. aasta`, margid: [D.algus, D.algus + 4, D.algus + 8, A1].map(v => [v, `${v}`]), mangi: 1.2, muutus: v => { aasta = v; naita(); } });
  $('info').onclick = e => { const b = e.target.closest('[data-p], [data-g]'); if (!b) return; if (b.dataset.g) on = +b.dataset.g; else { vaade = b.dataset.p; riba.peata(); if (vaade === 'surm') on = 1; } naita(); }; naita();
})();
