// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Kus on põlevkivi maa alt välja kaevatud. Kujundid: alad.json (20 m samm, y kasvab lõuna poole; vorts on Võrtsjärve kuju samas sammus), aasta kogused: polevkivi.json (tooriistad/avaandmed/energia.py), rida on [aasta, tuhat tonni]
$('kaarditeade') || $('kaart').insertAdjacentHTML('afterend', '<p id="kaarditeade" class="kaarditeade" role="status" hidden></p>');
let R, A, ALA, VORTS, L, siin = null, liik_ = null, vaade = 'kaart', kirjuta = () => {}; const nait = {};
const LIIK = [['v', 'Ground allowed to sink', '#d4553b'], ['k', 'Roof held up by pillars', '#ffb04f'], ['t', 'Tunnels and edges', '#8a6f9e']], VAADE = [635200, 6554100, 713200, 6598100], VAADE_TEL = [634200, 6551100, 713200, 6601100];
const KOHAD = [['Kohtla-Järve', 682700, 6588600, 1], ['Jõhvi', 693200, 6584400, 1], ['Kiviõli', 668600, 6583300, 1], ['Narva', 733900, 6586000, 1], ['Sillamäe', 712500, 6590500, 1], ['Rakvere', 634400, 6580900, 1], ['Kunda', 644900, 6597300, 1], ['Püssi', 673100, 6584100], ['Ahtme', 695500, 6581100], ['Kohtla-Nõmme', 681400, 6584100], ['Sonda', 661100, 6582500], ['Toila', 699500, 6592300], ['Iisaku', 689600, 6555700]];
/** Mis kihis koht on: v, k, t või tühi. */
const mis = k => { const [x, y] = yhikuks(k.x, k.y); return LIIK.find(q => ringeSees(ALA[q[0]].K, x, y))?.[0] || ''; };
const kohanimi = k => k.t.split(', ').pop().replace(/ (linn|alev|alevik)$/, ''), vallas = n => n, miljonit = v => `${k1(v / 1000)} million tonnes`;
function naita() {
  const S = A.km[0] + A.km[1] + A.km[2], v = R.at(-1), enim = R.reduce((a, b) => b[1] > a[1] ? b : a);
  if (siin) {
    const n = kohanimi(siin), q = mis(siin), kus = siin.kov && siin.kov !== 'Tallinn' && siin.kov.split(' ')[0] !== n.split(' ')[0] ? `${esc(n)} is in ${esc(vallas(siin.kov))}. ` : '';
    $('pealkiri').textContent = `${n}: ${q === 't' ? 'this is the edge of an oil shale mine' : q ? 'oil shale has been mined underground here' : 'the map shows no oil shale mine here'}`;
    $('alapealkiri').textContent = `${kus}${q === 'v' ? 'Oil shale was dug out here and the ground was allowed to sink.' : q === 'k' ? 'There are empty rooms underground here, with the roof held up by pillars of rock.' : q ? 'Here there are mine tunnels, the edges of a mine, or oil shale that was left in place.' : 'That does not mean nothing has been mined here: the map is from 2015 and leaves out newer mines and open-cast mines. For a definite answer, ask the Land and Spatial Development Board or the Geological Survey of Estonia.'}`;
  } else { $('pealkiri').textContent = `Oil shale has been mined under at least ${nf(S)} square kilometres of Virumaa`; $('alapealkiri').textContent = 'That is about the size of Lake Võrtsjärv. Tap the map to see whether there is an old mine under your place.'; }
  sisuks(`${valik('vaade', [['kaart', 'Mines'], ['vorts', 'Compare with Lake Võrtsjärv']], vaade, 'View')}<h2>Area mined underground</h2>${tulbaread(LIIK.map(([k, n, v], i) => [A.km[i], tapiga(v, n), `${A.km[i]} km²`, k]), 'g', liik_)}<h2>How much oil shale is mined each year?</h2><div id="aastad"></div>${faktid([[`Most mined since ${R[0][0]}, in ${enim[0]}`, miljonit(enim[1])], [`${v[0]}`, miljonit(v[1])]])}<p class="mut">The map is from 2015 and does not show newer mining.</p>`);
  aastagraaf($('aastad'), { algus: R[0][0], V: R.map(r => r[1]), nimi: 'Oil shale per year', loe: miljonit });
  const B = MOB() ? VAADE_TEL : VAADE, sees = !siin || siin.x > B[0] && siin.x < B[2] && siin.y > B[1] && siin.y < B[3]; sihi(sees ? [...LEST.ll(B[0], B[1]), ...LEST.ll(B[2], B[3])] : undefined);
  L?.nimi(`Map of Virumaa: where oil shale has been mined underground. ${$('pealkiri').textContent}.`); L?.uuesti();
}
function joonista() {
  const g = liigub(); joonistaPind(); if (!A) return; const m = MOB(), r = vaba(); KATE = [];
  vahele('alad', liik_, () => {
    c.fillStyle = 'rgba(11,15,45,.42)'; c.fillRect(0, 0, W, H); kaardil(() => {
      c.lineWidth = px(1); c.strokeStyle = 'rgba(223,230,245,.22)'; for (const v of VALD) c.stroke(v.tee); const a = k => liik_ === null || liik_ === k ? 1 : .16;
      c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = 14; c.fillStyle = liik_ === 't' ? LIIK[2][2] : '#5d4a72'; c.fill(ALA.t.tee, 'evenodd'); c.shadowBlur = 0; for (const [k, , v] of [LIIK[1], LIIK[0]]) { c.globalAlpha = a(k); c.fillStyle = v; c.fill(ALA[k].tee, 'evenodd'); } c.globalAlpha = 1;
    });
  });
  const o = lahene(nait, 'o', vaade === 'vorts' ? 1 : 0, .16); if (Math.abs(o - (vaade === 'vorts')) > .005) L.uuesti();
  if (siin && vaade === 'kaart') {
    const [x, y] = lestis(siin.x, siin.y), v = LIIK.find(q => q[0] === mis(siin))?.[2] || '#c3cdea', t = kohanimi(siin), k = m ? 14 : 18, w = laius(t, k, 800) / 2 + 6; mahub(x, y, 24, 36); hele(x, y, 26, v, .5); kuj('#fff', () => { c.moveTo(x, y); c.bezierCurveTo(x - 5, y - 10, x - 11, y - 15, x - 11, y - 22); c.arc(x, y - 22, 11, Math.PI, 0); c.bezierCurveTo(x + 11, y - 15, x + 5, y - 10, x, y); }); ketas(x, y - 22, 6.5, v); mahub(servas(x, w), y - 40, w * 2, k); silt(t, servas(x, w), y - 40, { k, p: 800, s: '#0b0f2d' });
  }
  if (o > .02) { // Võrtsjärv samas mõõdus kaevanduste peal
    const s = kilomeeter() / 50, [x, y] = lestis(656000, 6565000); c.save(); c.globalAlpha = o; c.translate(x - (1 - o) * 80, y); c.rotate(-1.32); c.scale(s, s); c.fillStyle = 'rgba(110,190,255,.42)'; c.fill(VORTS); c.lineWidth = 2.4 / s; c.strokeStyle = '#d8f0ff'; c.stroke(VORTS); c.restore(); const k = m ? 15 : 22, t = 'Lake Võrtsjärv, 270 km²', w = laius(t, k, 800); mahub(servas(x, w / 2 + 6), y + 5, w, k); c.globalAlpha = o; silt(t, servas(x, w / 2 + 6), y + 5, { k, p: 800, v: '#e6f6ff', s: '#0d3358', l: 5 }); c.globalAlpha = 1;
  }
  for (const [n, a, b, suur] of KOHAD) { if (m && !suur && SUUM.z < 1.6) continue; const [x, y] = lestis(a, b), k = m ? 12 : 15; if (y > r.y + 14 && x > vasakult() + 12 && x < W - 12 && pisisilt(n, servas(x, laius(n, k) / 2 + 5), y - 8, { k, s: '#0b0f2d', l: 5 })) ketas(x, y, 3, '#fff'); }
  if (g) L.uuesti();
}
function vali(k) { siin = k; vaade = 'kaart'; SUUM.mine(1); ajalukku(kohaAadress(k)); leheKoht(1); naita(); }
(async () => {
  $('info').innerHTML = '<p class="ootab">Loading …</p>'; let a, b; try { [a, b] = await Promise.all([andmed('polevkivi'), hangi('alad.json'), laeVallad()]); } catch (e) { return viga($('info'), e); }
  const kuju = q => { let x = 0, y = 0; const o = []; for (let i = 0; i < q.length; i += 2) o.push(yhikuks(b.algus[0] + (x += q[i]) * b.samm, b.algus[1] - (y += q[i + 1]) * b.samm)); return o; };
  ALA = Object.fromEntries(['v', 'k', 't'].map(k => { const K = b[k].map(kuju); return [k, { K, tee: kujundiks(K) }]; })); VORTS = new Path2D(); for (let i = 0; i < b.vorts.length; i += 2) i ? VORTS.lineTo(b.vorts[i], b.vorts[i + 1]) : VORTS.moveTo(b.vorts[0], b.vorts[1]); VORTS.closePath(); R = a.read; A = b;
  L = lava(joonista, { elav: false, klops: (x, y) => { const [E, N] = maapunkt(x, y); kaardilt(...LEST.ll(E, N), k => { kirjuta(k.t); siin = k; vaade = 'kaart'; ajalukku(kohaAadress(k)); naita(); }); } }); L.osutab(true); laePind(L.uuesti); lai.addEventListener('change', naita);
  kirjuta = otsing($('otsi'), $('vasted'), aadressid, vali, () => { siin = null; SUUM.mine(1); naita(); });
  $('info').onclick = e => { const b = e.target.closest('[data-vaade], [data-g]'); if (!b) return; if (b.dataset.vaade) { vaade = b.dataset.vaade; SUUM.mine(1); } else liik_ = liik_ === b.dataset.g ? null : b.dataset.g; naita(); };
  // Meelde jäänud kohta näitame ise ainult siis, kui see on Virumaa kaardi sees
  const link = lingiKoht(); if (link) { kirjuta(link.t); onKoht(link); siin = link; } else meenuta(k => { if (k.x < VAADE[0] || k.x > VAADE[2] || k.y < VAADE[1] || k.y > VAADE[3]) return false; kirjuta(k.t); siin = k; onKoht(k); });
  alusta((lon, lat) => kaardilt(lon, lat, k => { kirjuta(k.t); vali(k); }), Promise.resolve()); naita(); PIND.eesti = [...SIHT];
})();
