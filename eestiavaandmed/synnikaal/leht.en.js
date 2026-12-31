// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Vastsündinute kaal: mitu last sündis igas kaalurühmas. Fail synnikaal.json tuleb sünniregistrist (tooriistad/avaandmed/tervishoid.py)
let R, A0, A1, aasta, kg = 3.6, L;
const RYHMAD = ['under 2.5', '2.5–3', '3–3.5', '3.5–4', '4–4.5', '4.5–5', '5 or more'], ryhm = () => kg < 2.5 ? 0 : kg >= 5 ? 6 : 1 + Math.floor((kg - 2.5) * 2 + 1e-9), pr = v => `${komaga(v)}%`, g = v => `${nf(v)} g`;
function naita() {
  const r = ryhm(), [, V, P, T, KOKKU] = R[aasta], n = V[r], kerg = V.slice(0, r).reduce((a, b) => a + b, 0), rask = V.slice(r + 1).reduce((a, b) => a + b, 0);
  $('pealkiri').textContent = `${pr(n / KOKKU * 100)} of babies were in the same weight group as you`; $('alapealkiri').textContent = `In ${aasta}, ${nf(n)} babies weighed ${RYHMAD[r]} kg. Your weight is ${komaga(kg)} kg.`;
  $('info').innerHTML = `<label class="aastavalik">Your year of birth<select id="aasta">${Object.keys(R).reverse().map(a => `<option${+a === aasta ? ' selected' : ''}>${a}</option>`).join('')}</select></label>${faktid([['Babies lighter than your group', pr(kerg / KOKKU * 100)], ['Babies heavier than your group', pr(rask / KOKKU * 100)], ['Average weight of boys', g(P)], ['Average weight of girls', g(T)], [`Babies born in ${aasta}`, nf(KOKKU)]])}<h2>How many babies in 100 weighed at least 4 kg at birth?</h2><div id="graafik"></div>`;
  aastagraaf($('graafik'), { algus: A0, V: Object.values(R).map(q => q[1].slice(4).reduce((a, b) => a + b, 0) / q[4] * 100), nimi: 'Babies in 100 weighing at least 4 kg', loe: v => `${komaga(v)} in a hundred`, esile: aasta, vali: a => { aasta = a; naita(); } });
  $('aasta').onchange = e => { aasta = +e.target.value; naita(); $('aasta').focus({ preventScroll: true }); }; L?.nimi(`Babies born in ${aasta} by weight: ${V.map((v, i) => `${RYHMAD[i]} kg ${nf(v)}`).join(', ')}`); L?.uuesti();
}
function joonista(t) {
  const G = c.createLinearGradient(0, 0, 0, H); G.addColorStop(0, '#2b1f55'); G.addColorStop(.55, '#7a4a86'); G.addColorStop(1, '#e08a72'); c.fillStyle = G; c.fillRect(0, 0, W, H); if (!R) return;
  const r = vaba(), mob = MOB(), V = R[aasta][1], sel = ryhm(), ko = r.w / 7, N = V.map(v => Math.max(1, Math.round(v / 20))), alla = mob ? 24 : 56, suurim = Math.max(...N), nagu = q => Math.min(ko * .92 / q, (r.h - alla - (mob ? 22 : 46)) / Math.ceil(suurim / q)), reas = [4, 5, 6, 7, 8, 9, 10].reduce((a, b) => nagu(b) > nagu(a) ? b : a), d = nagu(reas), pohi = r.y + r.h - alla;
  kast(r.x - 6, pohi, r.w + 12, 3, 2, 'rgba(40,20,60,.28)');
  N.forEach((k, j) => {
    const x0 = r.x + ko * (j + .5) - d * (reas - 1) / 2, y0 = pohi - d * .62, on = j === sel;
    for (let i = 0; i < k; i++) {
      const rida = i / reas | 0, vr = Math.min(reas, k - rida * reas), x = x0 + (i % reas + (reas - vr) / 2) * d, y = y0 - rida * d - (on ? Math.abs(Math.sin(t / 900 + i * .7)) * 1.6 : 0), s = d * .45; c.fillStyle = on ? '#ffd9b8' : 'rgba(255,226,205,.5)'; c.beginPath(); c.arc(x, y, s, 0, 7); c.fill(); if (s < 3.4) continue;
      c.fillStyle = c.strokeStyle = on ? '#6b2a1c' : 'rgba(80,40,70,.55)'; c.beginPath(); c.arc(x - s * .33, y, s * .1, 0, 7); c.arc(x + s * .33, y, s * .1, 0, 7); c.fill(); c.lineWidth = s * .12; c.beginPath(); c.arc(x, y + s * .18, s * .28, .3, 2.84); c.stroke(); if (on) { c.strokeStyle = '#c84f0f'; c.lineWidth = s * .16; c.beginPath(); c.arc(x, y - s * .98, s * .2, .4, 5); c.stroke(); }
    }
    silt(nf(V[j]), r.x + ko * (j + .5), y0 - Math.ceil(k / reas) * d - (mob ? 2 : 6), { k: mob ? 12 : 18, p: 800, s: 'rgba(60,30,80,.6)', v: on ? '#fff' : '#f6dfe6' }); silt(RYHMAD[j], r.x + ko * (j + .5), pohi + (mob ? 18 : 28), { k: mob ? Math.min(12, ko * .26) : 16, p: on ? 800 : 600, s: 'rgba(60,30,80,.45)', l: 3 });
  }); if (!mob) silt('birth weight in kilograms', r.x + r.w / 2, r.y + r.h - 4, { k: 14, p: 600, s: 'rgba(60,30,80,.3)', l: 2 });
}
(async () => {
  $('info').innerHTML = '<p class="ootab">Loading …</p>'; let a; try { a = await andmed('synnikaal'); } catch (e) { return viga($('info'), e); }
  R = Object.fromEntries(a.read.map(q => [q[0], q])); A0 = a.read[0][0]; A1 = aasta = a.read.at(-1)[0];
  const riba = ajariba({ min: 1.5, max: 5.5, samm: .1, v: kg, nimi: 'Birth weight in kilograms', tekst: v => `${komaga(v)} kg`, margid: [2, 3, 4, 5].map(v => [v, `${v} kg`]), muutus: v => { kg = v; naita(); } });
  L = lava(joonista, { klops: x => { const r = vaba(), j = piir(0, 6, Math.floor((x - r.x) / (r.w / 7))); riba.sea([2, 2.7, 3.2, 3.7, 4.2, 4.7, 5.2][j]); } }); L.osutab(true); naita();
})();
