// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Mitu last tuhandest elas esimese sünnipäevani. Fail imikud.json (tooriistad/avaandmed/toimib.py)
let T, A0, A1, aasta, riba, L; const aastaseks = y => 1000 - Math.round(T[y][0]);
function naita() {
  const q = T[aasta], teine = aasta === A1 ? A0 : A1; $('pealkiri').textContent = q ? `In ${aasta}, ${aastaseks(aasta)} children in a thousand reached their first birthday` : `There are no data for ${aasta}`; $('alapealkiri').textContent = `${q ? `That year ${nf(q[2])} children were born to residents of Estonia and ${nf(q[1])} died before their first birthday. ` : ''}In ${teine}, ${aastaseks(teine)} in a thousand reached their first birthday.`;
  const V = Array.from({ length: A1 - A0 + 1 }, (_, i) => T[A0 + i]?.[0] ?? null), laps = v => `${komaga(v)} in a thousand`;
  sisuks(`<h2>How many children died before their first birthday?</h2><div id="graafik"></div>${faktid([1924, 1950, 1975, 2000, A1].map(y => [`${y}`, laps(T[y][0])]))}<h2>Why do fewer children die now?</h2><p>According to the US Centers for Disease Control, clean water, better food, a better standard of living and medical care, including vaccines, helped in America. These statistics do not say what helped the most in Estonia.</p>`);
  aastagraaf($('graafik'), { algus: A0, V, esile: aasta, nimi: 'Deaths before the first birthday per thousand births, by year', loe: laps, vali: a => riba.sea(a) }); L?.nimi(q ? `A thousand children. In ${aasta}, ${aastaseks(aasta)} reached their first birthday; ${1000 - aastaseks(aasta)} places are empty.` : `There are no data for ${aasta}`); L?.uuesti();
}
const JRK = segamini(1000), seis = {}; let pildid, suur;
/** Magav beebi teki sees, ruudus küljega `s`. */
function beebid(s) {
  const D = Math.min(2, devicePixelRatio || 1); if (suur === s) return pildid; suur = s;
  return pildid = ['#8ea3e6', '#a5b5ef'].map(v => {
    const C = document.createElement('canvas'), g = (C.width = C.height = Math.ceil(s * D), C.getContext('2d')), u = s * .98; g.scale(D, D); g.translate(s / 2, s / 2); g.fillStyle = v; g.beginPath(); g.roundRect(-u * .3, -u * .42, u * .6, u * .88, u * .3); g.fill();
    g.fillStyle = 'rgba(16,22,58,.22)'; g.beginPath(); g.moveTo(-u * .3, u * .02); g.lineTo(u * .3, u * .2); g.lineTo(u * .3, u * .28); g.lineTo(-u * .3, u * .1); g.fill(); g.fillStyle = '#ffe6cf'; g.beginPath(); g.arc(0, -u * .18, u * .205, 0, 7); g.fill();
    if (s > 17) { g.strokeStyle = '#5a3a4a'; g.lineWidth = Math.max(.8, u * .035); g.lineCap = 'round'; for (const e of [-1, 1]) { g.beginPath(); g.arc(e * u * .085, -u * .19, u * .045, .2, 2.94); g.stroke(); } } return C;
  });
}
function joonista(t) {
  taevas(t, ['#0b0f2d', '#232356', '#51407a']); if (!T) return; const q = T[aasta], r = vaba(), kadu = Math.round(q ? lahene(seis, 'v', q[0], .16) : seis.v ?? 0), [s, nx] = [20, 25, 40, 50].map(k => [Math.min(r.w / k / .7, r.h / (1000 / k) / .98), k]).reduce((a, b) => b[0] > a[0] ? b : a), ny = 1000 / nx, w = Math.min(r.w / nx, s * .86), h = Math.min(r.h / ny, s * 1.14), x0 = r.x + (r.w - w * nx) / 2, y0 = r.y + (r.h - h * ny) / 2, B = beebid(s);
  c.strokeStyle = '#ff9a5c'; c.lineWidth = s < 26 ? 1 : 1.6; if (!q) c.globalAlpha = .22; c.beginPath();
  for (let i = 0; i < 1000; i++) { const x = x0 + (i % nx + .5) * w - s / 2, y = y0 + ((i / nx | 0) + .5) * h - s / 2; if (q && JRK[i] < kadu) c.roundRect(x + s * .24, y + s * .12, s * .52, s * .78, s * .26); else c.drawImage(B[(i + (i / nx | 0)) % 2], x, y, s, s); } c.stroke(); c.globalAlpha = 1;
}
(async () => {
  $('info').innerHTML = '<p class="ootab">Loading …</p>'; let a; try { a = await andmed('imikud'); } catch (e) { return viga($('info'), e); }
  T = Object.fromEntries(a.read.map(([y, ...q]) => [y, q])); aasta = A0 = a.read[0][0]; A1 = a.read.at(-1)[0]; L = lava(joonista);
  riba = ajariba({ min: A0, max: A1, v: aasta, nimi: 'Year', tekst: v => `${v}`, margid: [A0, 1950, 1975, 2000, A1].map(v => [v, `${v}`]), mangi: 12, puhkab: A0, muutus: v => { aasta = v; naita(); } }); naita();
})();
