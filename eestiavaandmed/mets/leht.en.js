// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Metsa pindala puuliigi ja vanuse järgi, riiklik metsainventuur. Fail mets.json (tooriistad/avaandmed/loodusandmed.py)
let T, A0, A1, aasta, vanus = 100, liik = -1, riba, L; const NAHTAV = [];
// [liik, puistu seestütlevas, värv, kõrguse kordaja]; järjekord on sama mis failis
const LIIK = [['Pine', 'pine forest', '#5fa37a', 1.06], ['Birch', 'birch forest', '#a9cf7c', .94], ['Spruce', 'spruce forest', '#2f7a63', 1.1], ['Grey alder', 'grey alder forest', '#7fae8a', .68], ['Aspen', 'aspen forest', '#d6c25e', .98], ['Black alder', 'black alder forest', '#5b9a6a', .86], ['Other', 'other forest', '#9a9fc4', .76]], KORGUS = [.2, .36, .5, .6, .68, .75, .81, .86, .9, .93, .96, .98, 1, 1.02, 1.05];
const summa = V => V.reduce((a, b) => a + b, 0), pros = v => v > 0 && v < .5 ? 'under 1%' : `${nf(v, v < 10 ? 1 : 0)}%`, vanad = (a, l = liik, v = vanus) => { const M = l < 0 ? T[a].M : [T[a].M[l]]; return summa(M.map(q => summa(q.slice(v / 10)))) / summa(M.map(summa)) * 100; };
function naita() {
  const M = T[aasta].M, kokku = summa(M.map(summa)), mis = liik < 0 ? 'Estonian forest' : LIIK[liik][1], OSA = LIIK.map(([n, , v], i) => [n, v, i, summa(M[i]) / kokku * 100]).sort((a, b) => (a[2] === 6) - (b[2] === 6) || b[3] - a[3]);
  $('pealkiri').textContent = vanus ? `${pros(vanad(aasta))} of ${mis} is over ${vanus} years old` : liik < 0 ? 'This is all of Estonia’s forest' : `The bright trees are ${pros(summa(M[liik]) / kokku * 100)} of Estonian forest`; $('alapealkiri').textContent = `Estimate for ${aasta}. Each tree is one per cent of the forest area. Bright trees are older than the chosen age.`;
  sisuks(`${valik('a', [A0, 2012, A1].map(v => [v, v]), aasta, 'Year', 1)}<h2>Which trees grow in the forest? <small>Share of the forest area</small></h2>${tulbaread(OSA.map(([n, v, i, p]) => [p, `<em style="--c:${v}"></em>${n}`, pros(p), i]), 'l', liik)}<p class="mut">Tap the name of a tree to see only that species.</p>${vanus ? `<h2>How much ${mis} is over ${vanus} years old?</h2>${faktid([A0, 2012, A1].map(a => [`In ${a}`, pros(vanad(a))]))}` : ''}<p class="mut">There were ${nf(kokku / 1000, 2)} million hectares of forest in ${aasta}.</p>`);
  L?.nimi(`A hundred trees, the bright ones over ${vanus} years old. ${$('pealkiri').textContent}.`); L?.uuesti();
}
/** Üks puu, jalg nullpunktis. `ere`: valitud puu oma värviga; `u`: kui lähedal see on (0–1). */
function puu(h, l, v, ere, u) {
  const tume = segu('#2b3368', '#18204a', u), tuvi = ere ? l === 1 ? '#f2efe8' : '#8a6a52' : segu(tume, '#0b0f2d', .25), a = ere ? LIIK[l][2] : tume, b = ere ? segu(a, '#ffffff', .16) : segu(tume, '#6f7cc0', .13), tyvi = (k, w) => { c.fillStyle = tuvi; c.fillRect(-h * w / 2, -h * k, h * w, h * k); }, ring = (x, y, p, q) => { c.beginPath(); c.ellipse(x * h, -y * h, p * h, q * h, 0, 0, 7); c.fill(); };
  if (l === 2) { tyvi(.2, .045); for (let i = 0; i < 4; i++) { const q = -h * (.1 + i * .2), w = h * .285 * (1 - .19 * i); c.fillStyle = i % 2 ? b : a; c.beginPath(); c.moveTo(-w, q); c.lineTo(0, q - h * (i === 3 ? .32 : .36)); c.lineTo(w, q); c.closePath(); c.fill(); } }
  else if (l === 0) { const noor = v < 2; tyvi(noor ? .4 : .72, .04); c.fillStyle = a; for (const [x, y, r] of noor ? [[0, .6, .24], [0, .8, .17]] : [[-.12, .72, .13], [.13, .76, .13], [0, .88, .15], [-.02, .76, .14]]) ring(x, y, r * 1.15, r * .72); c.fillStyle = b; ring(-.03, .9, .1, .06); }
  else { tyvi(.5, l === 1 ? .034 : .042); if (l === 1 && ere && h > 26) { c.fillStyle = '#3a3550'; for (let i = 1; i < 4; i++) c.fillRect(-h * .017, -h * .1 * i, h * .02, Math.max(1, h * .012)); } const [p, q] = { 4: [.2, .36], 1: [.19, .34], 3: [.25, .33] }[l] || [.23, .35]; c.fillStyle = a; ring(0, .62, p, q); c.fillStyle = b; ring(-p * .28, .72, p * .5, q * .45); }
}
function joonista(t) {
  const m = MOB(), r = vaba(); taevas(t, ['#0b0f2d', '#232356', '#5a4580']); hele(r.x + r.w * .78, r.y + r.h * .16, m ? 60 : 130, '#ffe2b8', .35); c.fillStyle = '#fbeed2'; c.beginPath(); c.arc(r.x + r.w * .78, r.y + r.h * .16, m ? 14 : 30, 0, 7); c.fill(); if (!T) return;
  const RIDU = 5, REAS = 20, y0 = r.y + r.h * (m ? .42 : .44), y1 = r.y + r.h * (m ? .98 : .95), xa = m ? -6 : leht.getBoundingClientRect().right + 12, xb = W + (m ? 6 : -10), kyngas = (x, q) => Math.sin(x / (m ? 60 : 150) + q * 2) * (m ? 3 : 7);
  for (let q = 0; q < RIDU; q++) {
    const u = q / (RIDU - 1), y = y0 + (y1 - y0) * Math.pow(u, .9), S = (.62 + .5 * u) * r.h * (m ? .36 : .34), G = c.createLinearGradient(0, y - 10, 0, y + 90); G.addColorStop(0, segu('#3d4f7a', '#1f3a4a', u)); G.addColorStop(1, segu('#2a3560', '#12263a', u)); c.fillStyle = G; c.beginPath(); c.moveTo(0, H); for (let x = 0; x <= W + 20; x += 20) c.lineTo(x, y + kyngas(x, q) - 2); c.lineTo(W + 20, H); c.fill();
    for (let j = 0; j < REAS; j++) {
      const i = q * REAS + j, [l, v] = T[aasta].puud[i], e = lahene(NAHTAV, i, v >= vanus / 10 && (liik < 0 || l === liik) ? 1 : 0, .14), x = xa + (j + .5 + (q % 2 * .5 - .25) + (i * .618 % 1 - .5) * .4) * (xb - xa) / REAS, h = S * KORGUS[v] * LIIK[l][3];
      c.save(); c.translate(x, y + kyngas(x, q) + 2); c.rotate(Math.sin(t / 1600 + i) * .012); if (e < .98) puu(h, l, v, false, u); if (e > .02) { if (e > .5 && vanus >= 80 && v >= 8) hele(0, -h * .6, h * .55, '#ffd9a0', .22 * e); c.globalAlpha = e; puu(h, l, v, true, u); c.globalAlpha = 1; } c.restore();
    }
  }
  if (!m) silt(aasta, W - 34, r.y + 34, { k: 40, p: 800, j: 'right', l: 7 });
}
(async () => {
  $('info').innerHTML = '<p class="ootab">Loading …</p>'; let a; try { a = await andmed('mets'); } catch (e) { return viga($('info'), e); }
  // Sada puud igal aastal: iga liigi ja vanuse osakaal täisprotsentides, segamini
  T = Object.fromEntries(a.read.map(([y, M]) => { const P = sajaks(M.flat()).flatMap((n, i) => Array(n).fill([i / 15 | 0, i % 15])); return [y, { M, puud: SADA.map(i => P[i]) }]; })); A0 = a.read[0][0]; aasta = A1 = +a.kuni; L = lava(joonista);
  riba = ajariba({ min: 0, max: 140, samm: 10, v: vanus, nimi: 'Forest age', silt: v => v ? `over ${v} years` : 'all', tekst: v => `over ${v} years`, margid: [0, 40, 80, 120].map(v => [v, v ? `${v} y` : 'all']), mangi: 16, muutus: v => { vanus = v; naita(); } }); naita();
  $('info').onclick = e => { const b = e.target.closest('[data-a], [data-l]'); if (!b) return; if (b.dataset.a) aasta = +b.dataset.a; else liik = liik === +b.dataset.l ? -1 : +b.dataset.l; naita(); };
})();
