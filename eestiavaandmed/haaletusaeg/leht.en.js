// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Millal Riigikogu valimistel hääletatakse: liivakell, kus iga tera on üks hääletaja sajast. Fail haaletusaeg.json (tooriistad/avaandmed/valimine.py), rida on [aasta, hääletajaid, internetis, enne valimispäeva jaoskonnas, valimispäeval]; paevad = viimaste valimiste hääletajad kuuel eelhääletamise päeval ja valimispäeval
let D, R, i, L, riba; const nait = {}, PAEVAD = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Election day'], INTERNET = '#ff8a47', VAREM = '#8fb0ff', PAEVAL = '#f4e7cc';
/** Sada hääletajat: [valimispäeval, internetis, varem jaoskonnas]. */
const sada = (j = i) => { const [, , e, v, p] = R[j]; return sajaks([p, e, v]); }, tekstid = j => { const [p] = sada(j); return [`${100 - p} in 100 voted before election day`, `That was in the ${R[j][0]} parliamentary election. ${p} in 100 voted on election day.`]; };
function naita() {
  const [y, kokku, e, v, p] = R[i], [P, E, V] = sada(), viimane = R.at(-1)[0], J = sajaks(D.paevad); [$('pealkiri').textContent, $('alapealkiri').textContent] = tekstid(i);
  sisuks(`<p class="mut varvid"><span><em style="--c:${INTERNET}"></em>online ${E}</span><span><em style="--c:${VAREM}"></em>at a polling station before election day ${V}</span><span><em style="--c:${PAEVAL}"></em>on election day ${P}</span></p><h2>People who voted in ${y}</h2>${faktid([['Total', nf(kokku)], ['Online before election day', e ? nf(e) : 'not yet possible'], ['At a polling station before election day', nf(v)], ['On election day in Estonia, and on paper abroad', nf(p)]])}
    <h2>Seven days in ${viimane} <small>How many in 100 voted on each day</small></h2>${seisuread(PAEVAD.map((n, j) => [J[j], n, String(J[j]), j === 6]))}${D.esialgne ? `<p class="mut">The ${viimane} figures are provisional until the election result is confirmed.</p>` : ''}`);
  L?.nimi(`An hourglass with 100 grains: those below voted before election day, those above on election day. ${$('pealkiri').textContent}.`); L?.uuesti();
}

/* Joonis */
/** Klaasi laius: 0 on kael, 1 on alus. */
const klaas = u => .075 + .925 * Math.sin(piir(0, 1, u) * Math.PI / 2) ** .72;
/** Terade kohad ülemises ja alumises pooles; tera suurus on nii suur, et mõlemasse mahub sada. */
const TERA = (() => {
  const lao = g => { const s = g * 1.76, rida = (y, m) => { const w = klaas(y / 1.3) * .62 - g * 1.12, k = Math.floor(w * 2 / (g * 2.02)) + 1; return w < 0 ? [] : Array.from({ length: k }, (_, j) => [(j - (k - 1) / 2) * g * 2.02, m * y]).sort((p, q) => Math.abs(p[0]) - Math.abs(q[0])); }, a = [], b = []; for (let y = g * 1.5; y < 1.3 - g; y += s) a.push(...rida(y, -1)); for (let y = 1.3 - g * 1.05; y > g * 2; y -= s) b.push(...rida(y, 1)); return [a, b]; };
  for (let g = .12; ; g -= .0005) { const [a, b] = lao(g); if (a.length >= 104 && b.length >= 108) return { g, a, b }; }
})();
let TERAD_NYYD;      // iga tera praegune koht: uue aasta juurde voolab ta läbi kaela
function joonista(t) {
  const m = MOB(), r = vaba(), [P, E] = sada(), all = 100 - P; taevas(t, ['#0b0f2d', '#1d2157', '#47396f']); const S = Math.min(r.h / 2.98, r.w / (m ? 1.72 : 2.3)), x = m ? r.x + r.w * .56 : Math.min(r.x + r.w / 2 - Math.min(120, r.w * .12), r.x + r.w - .8 * S - 244), y = r.y + r.h / 2, g = TERA.g * S, w = .62 * S, h = 1.3 * S; hele(x, y, S * 1.7, '#ffcf9a', .14);
  const kuju = () => { c.beginPath(); for (let j = 0; j <= 81; j++) { const k = j > 40 ? 81 - j : j, u = 1 - k / 20, q = klaas(Math.abs(u)) * w; c.lineTo(x + (j > 40 ? q : -q), y - u * h); } c.closePath(); };
  for (const s of [-1, 1]) kast(x + s * w * 1.13 - S * .028, y - h, S * .056, h * 2, S * .02, '#7a4a34'); kuju(); c.fillStyle = 'rgba(190,212,255,.12)'; c.fill();
  const koht = j => j < all ? TERA.b[j] : TERA.a[j - all]; TERAD_NYYD ??= Array.from({ length: 100 }, (_, j) => [...koht(j)]); const f = rahulik.matches ? 1 : .16; let liigub = false;
  for (let j = 0; j < 100; j++) { const q = TERAD_NYYD[j], [a0, b0] = koht(j); let a = a0, b = b0; if (f < 1 && q[1] < -.02 !== b < 0) { if (Math.abs(q[0]) + Math.abs(q[1]) > .09) { a = 0; b = q[1] < 0 ? -.03 : .03; } else q[1] = b < 0 ? -.03 : .03; liigub = true; } q[0] += (a - q[0]) * f; q[1] += (b - q[1]) * f; if (Math.abs(q[0] - a0) + Math.abs(q[1] - b0) > .004) liigub = true; const v = j < E ? INTERNET : j < all ? VAREM : PAEVAL; ketas(x + q[0] * S, y + q[1] * S, g * .97, segu(v, '#1a1f52', .28)); ketas(x + q[0] * S - g * .08, y + q[1] * S - g * .08, g * .84, v); ketas(x + q[0] * S - g * .3, y + q[1] * S - g * .32, g * .2, 'rgba(255,255,255,.55)'); } if (liigub) L.uuesti();
  kuju(); c.strokeStyle = 'rgba(225,236,255,.75)'; c.lineWidth = m ? 2 : 3.2; c.stroke(); kriips('rgba(255,255,255,.35)', m ? 3 : 6, () => { for (let j = 0; j <= 8; j++) { const u = .42 + j * .05; c.lineTo(x - klaas(u) * w * .88, y - u * h); } });
  for (const s of [-1, 1]) { const b = y + s * h - (s < 0 ? S * .13 : 0); kast(x - w * 1.28, b, w * 2.56, S * .13, S * .035, '#9a6040'); kast(x - w * 1.28, b, w * 2.56, S * .04, S * .02, '#c4865c'); }
  if (m) { const v = (x - w * 1.28) / 2 + 4, kiht = (n, T, b, s) => { silt(String(n), v, b, { k: 30, p: 800, v: s }); T.forEach((q, j) => silt(q, v, b + 17 + j * 14, { k: 12.5, p: 600 })); }; kiht(P, ['on', 'election', 'day'], y - h * .52, PAEVAL); kiht(all, ['before', 'election', 'day'], y + h * .62, '#ffb98a'); }
  else { const v = x + w * 1.28 + 44; silt(String(P), v, y - h * .5, { k: 64, p: 800, v: PAEVAL, j: 'left' }); silt('on election day', v, y - h * .5 + 34, { k: 22, p: 600, j: 'left' }); silt(String(all), v, y + h * .55, { k: 64, p: 800, v: '#ffb98a', j: 'left' }); silt('before election day', v, y + h * .55 + 34, { k: 22, p: 600, j: 'left' }); }
}
(async () => {
  $('info').innerHTML = '<p class="ootab">Loading …</p>'; try { D = await andmed('haaletusaeg'); } catch (e) { return viga($('info'), e); }
  R = D.read; i = R.length - 1; L = lava(joonista); riba = ajariba({ min: 0, max: i, v: i, nimi: 'Election year', tekst: v => String(R[v][0]), margid: R.map((q, j) => [j, String(q[0])]), mangi: .7, muutus: v => { i = v; naita(); } }); naita(); pysikorgus(() => R.map((_, j) => tekstid(j)));
})();
