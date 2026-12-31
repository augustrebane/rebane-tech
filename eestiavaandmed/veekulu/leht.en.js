// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Vann, mille veetase on ühe inimese päevane vesi. Fail veekulu.json (tooriistad/avaandmed/energia.py): read on [aasta, liitrit päevas], mk on [aasta, liitrid maakonniti samas järjekorras mis MAAKOND]
let R, MKV, MKA, i, riba, L, valitud = null; const nait = {}, MKN = Object.values(MAAKOND), AMBER = 10, TAIS = 200;      // AMBER: liitrit ämbris; TAIS: vanni ääreni on 200 liitrit
const arv = () => valitud === null ? R[i][1] : MKV[valitud];
function naita() {
  const l = Math.round(arv()), y = valitud === null ? R[i][0] : MKA, uus = R.at(-1), esi = R[0], enim = R.reduce((a, b) => b[1] > a[1] ? b : a);
  $('pealkiri').textContent = valitud === null ? `Estonia used ${l} litres of water per person per day in ${y}` : `${MKN[valitud]} used ${l} litres of water per person per day in ${y}`;
  $('alapealkiri').textContent = `That is about ${Math.round(l / AMBER)} buckets of water. ${valitud !== null ? `The Estonian average is ${Math.round(R.find(r => r[0] === MKA)[1])} litres.` : y === uus[0] ? `In ${esi[0]} it was ${Math.round(esi[1])} litres${esi[1] > uus[1] * 2 ? ', more than twice as much' : ''}.` : `In ${uus[0]} it was ${Math.round(uus[1])} litres.`}`;
  sisuks(`<h2>Water use by county <small>Litres per person per day in ${MKA}</small></h2>${tulbaread(MKV.map((v, k) => [v, MKN[k], Math.round(v), k]).sort((a, b) => b[0] - a[0]), 'g', valitud ?? -1)}<h2>Water use in Estonia over the years <small>Per person per day</small></h2><div id="aastad"></div>${faktid([[`Highest use, in ${enim[0]}`, `${Math.round(enim[1])} l`]])}<p class="mut">This covers homes, schools, hospitals and shops.</p>`);
  aastagraaf($('aastad'), { algus: esi[0], V: R.map(r => r[1]), esile: y, nimi: 'Water per person per day', loe: v => `${Math.round(v)} l`, vali: y => riba.sea(y) });
  L?.nimi(`A bathtub whose water level shows daily water use, with marks at 50, 100, 150 and 200 litres. ${$('pealkiri').textContent}.`); L?.uuesti();
}
/** Kummipart, keskkoht punktis 0, 0 ja laius umbes `w` × 1,5. */
function part(w) {
  ell(0, -w * .2, w * .55, w * .34, '#ffd23f'); kuj('#ffd23f', () => { c.moveTo(w * .35, -w * .3); c.lineTo(w * .72, -w * .62); c.lineTo(w * .5, -w * .1); }); ketas(-w * .3, -w * .66, w * .27, '#ffd23f'); kuj('#ff8a3c', () => { c.moveTo(-w * .52, -w * .7); c.lineTo(-w * .82, -w * .58); c.lineTo(-w * .52, -w * .5); }); ketas(-w * .37, -w * .73, w * .045, '#2a2440'); ell(w * .05, -w * .24, w * .26, w * .14, '#f3b92b');
}
function joonista(t) {
  const r = ala(), T = sekund(t), m = r.m, y0 = r.b - (m ? 20 : 54), p = m ? 30 : 58;
  // Plaaditud vannituba
  c.fillStyle = yleminek(0, 0, 0, H, '#183a63', '#275a86', '#2f6d95'); c.fillRect(0, 0, W, H); jooneks('rgba(255,255,255,.07)', 1.2, () => { for (let x = r.cx % p - p; x < W + p; x += p) { c.moveTo(x, 0); c.lineTo(x, y0); } for (let y = y0; y > 0; y -= p) { c.moveTo(0, y); c.lineTo(W, y); } }); c.fillStyle = '#17304f'; c.fillRect(0, y0, W, H - y0); c.fillStyle = 'rgba(255,255,255,.12)'; c.fillRect(0, y0, W, 2); if (!R) return;
  const v = lahene(nait, 'v', arv(), .1), w = Math.min(r.w * .86, r.h * (m ? 1.5 : 1.18)), h = w * (m ? .46 : .5), x = r.cx - w / 2, yb = y0 - h * .1, yt = yb - h, korgus = l => yb - h * .06 - l / TAIS * h * .86;
  // Vann on ülevalt laiem; `d` on seina paksus
  const vann = d => { const a = w * .02 + d, b = w * .12 + d * .9, q = h * .32; c.moveTo(x + a, yt + d * .2); c.lineTo(x + b * .72, yb - q); c.quadraticCurveTo(x + b, yb - d, x + b + q, yb - d); c.lineTo(x + w - b - q, yb - d); c.quadraticCurveTo(x + w - b, yb - d, x + w - b * .72, yb - q); c.lineTo(x + w - a, yt + d * .2); c.closePath(); };
  ell(r.cx, y0 + 4, w * .44, h * .05, 'rgba(0,0,0,.35)'); for (const u of [.2, .8]) kast(x + w * u - w * .025, yb - 4, w * .05, h * .13, 6, '#c9b27a');
  c.fillStyle = yleminek(x, yt, x + w, yb, '#ffffff', '#dfe8f3', '#b9c8dc'); c.beginPath(); vann(0); c.fill(); c.save(); c.beginPath(); vann(w * .028); c.clip(); c.fillStyle = '#25486c'; c.fillRect(x, yt - 20, w, h + 40);
  const yv = korgus(v), laine = Array.from({ length: 41 }, (_, k) => [x + w * k / 40, yv + Math.sin(k * .7 + T * 1.8) * h * .007 + Math.sin(k * .31 - T * 1.1) * h * .006]); c.fillStyle = yleminek(0, yv, 0, yb, '#7fd2ff', '#2f8fd8', '#1b5fae'); c.beginPath(); c.moveTo(x, yb + 5); for (const q of laine) c.lineTo(...q); c.lineTo(x + w, yb + 5); c.fill(); jooneks('rgba(255,255,255,.75)', 2, () => laine.forEach((q, k) => k ? c.lineTo(...q) : c.moveTo(...q)));
  const g = juhus(9); for (let k = 0; k < 16; k++) { const a = g(), b = g(), z = (b + T * (.05 + g() * .06)) % 1; c.globalAlpha = .3 * (1 - z * .6); ketas(x + w * (.18 + a * .64) + Math.sin(T + k) * 3, yb - z * (yb - yv), 1.2 + g() * (m ? 2 : 4), '#fff'); } c.globalAlpha = 1;
  for (const l of [50, 100, 150, 200]) { const y = korgus(l), sees = l <= v; jooneks(sees ? 'rgba(255,255,255,.55)' : 'rgba(255,255,255,.3)', 1.4, () => { c.moveTo(x + w * .13, y); c.lineTo(x + w * .2, y); }); silt(`${l} l`, x + w * .215, y + 5, { k: m ? 12 : 16, j: 'left', s: sees ? '#1f6db4' : '#25486c', l: 3, v: '#eaf6ff' }); }
  c.restore(); kast(x - w * .012, yt - h * .035, w * 1.024, h * .075, h * .04, '#f7fbff');
  // Kraan ja tilk
  const kx = x + w * .86, ky = yt - h * (m ? .3 : .34); jooneks('#d6dfea', Math.max(5, w * .016), () => { c.moveTo(kx + w * .07, yt - h * .02); c.lineTo(kx + w * .07, ky + h * .08); c.quadraticCurveTo(kx + w * .07, ky, kx + w * .03, ky); c.quadraticCurveTo(kx, ky, kx, ky + h * .1); }); jooneks('#b9c5d6', Math.max(4, w * .012), () => { c.moveTo(kx + w * .045, ky - h * .045); c.lineTo(kx + w * .095, ky - h * .045); c.moveTo(kx + w * .07, ky - h * .045); c.lineTo(kx + w * .07, ky); });
  const q = T * .8 % 1, ty = ky + h * .12 + (yv - ky - h * .12) * q * q; if (ty < yv) kuj('#bfe8ff', () => { c.moveTo(kx, ty - w * .018); c.quadraticCurveTo(kx + w * .012, ty, kx, ty + w * .004); c.quadraticCurveTo(kx - w * .012, ty, kx, ty - w * .018); });
  c.save(); c.translate(x + w * (.77 + Math.sin(T * .25) * .05), yv + Math.sin(T * 1.5) * h * .01); c.rotate(Math.sin(T * 1.1) * .06); part(w * .075); c.restore();
  const madal = m && r.h < 200, n = valitud === null ? `${R[i][0]}` : `${MKN[valitud]} ${MKA}`; silt(`${Math.round(Math.abs(v - arv()) < .7 ? arv() : v)} litres`, x + w * (madal || w < 290 ? .6 : .5), yv - h * .09 < yt + h * (m ? .3 : .26) ? yv + h * (m ? .3 : .28) : yv - h * .09, { k: madal ? 20 : m ? 24 : 48, p: 800, s: '#16395c', l: 6 }); silt(n, madal ? x - 50 : r.cx - (m ? 0 : w * .04), r.y + (madal ? 12 : m ? 22 : h * .1 + 20), { k: madal ? 14 : m ? 18 : 32, p: 800, s: '#16395c', v: '#e6f4ff' });
}
(async () => {
  $('info').innerHTML = '<p class="ootab">Loading …</p>'; let a; try { a = await andmed('veekulu'); } catch (e) { return viga($('info'), e); }
  R = a.read; [MKA, MKV] = a.mk; i = R.length - 1; const [A0, A1] = [R[0][0], R[i][0]]; L = lava(joonista);
  $('info').onclick = e => { const b = e.target.closest('[data-g]'); if (!b) return; const k = +b.dataset.g; valitud = valitud === k ? null : k; i = MKA - A0; riba.sea(MKA); naita(); };
  riba = ajariba({ min: A0, max: A1, v: A1, nimi: 'Year', tekst: v => `${v}`, margid: [A0, 2000, 2010, 2020, A1].map(y => [y, `${y}`]), mangi: 3, muutus: v => { if (v - A0 !== i) valitud = null; i = v - A0; naita(); } }); naita();
})();
