// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Mitu telki mahub: lagendikul on täpselt nii palju telke, kui valid. Fail metsafaktid.json (tooriistad/avaandmed/metsalehed.py), telkide arv RMK kirjeldustest
let K, a = 7, on = 0, riba, L; const ARV = [1, 2, 3, 4, 5, 6, 8, 10, 15, 20, 30, 50, 100, 150], VARV = ['#d9652b', '#7f95dc', '#c96a3a', '#8ea3e6'], telke = n => `${n} ${jagu(n, 'tent', 'tents')}`;
function naita() {
  const n = ARV[a], P = K.filter(q => q.t >= n); if (on >= P.length) on = 0; const q = P[on]; $('pealkiri').textContent = `${P.length} ${jagu(P.length, 'place has', 'places have')} room for ${telke(n)}`; $('alapealkiri').textContent = `We count four-person tents. That sleeps up to ${nf(n * 4)} people.`;
  sisuks(`<h2>${esc(q.n)}</h2>${faktid([['How many tents fit at once?', telke(q.t)], ['Where is it?', esc(q.kus)]])}${q.l === 11 ? '<p class="mut">Big events are held here. You may camp only if you have agreed it with RMK (State Forest) in writing beforehand.</p>' : kohalink(q.l, q.x, q.y, q.pn)}<h2>${P.length > 12 ? 'Largest places' : 'You all fit here'}</h2>${tulbaread(P.slice(0, 12).map((u, j) => [u.t, esc(u.n), telke(u.t), j]), 'i', on, K[0].t)}`);
  L?.nimi(`A forest clearing with a campfire and ${telke(n)}.`); L?.uuesti();
}
function joonista(t) {
  const m = MOB(), r = vaba(), n = ARV[a], hy = r.y + r.h * .36, mw = m ? 104 : 240, P = K.filter(q => q.t >= n); taevas(t, ['#0b0f2d', '#232356', '#51407a']); metsariba(hy + 4, m ? 46 : 120, '#151c4a', 23, c, 0, W, .36); const g = c.createLinearGradient(0, hy, 0, H); g.addColorStop(0, '#26365e'); g.addColorStop(1, '#16204a'); c.fillStyle = g; c.fillRect(0, hy, W, H - hy);
  // Telgid on lagendikul ringis ümber lõkke; suurema arvu puhul tihedas ruudustikus keskelt serva poole
  const cx = r.x + r.w / 2, cy = hy + (r.y + r.h - hy) * .52, A = r.w * .47, B = (r.y + r.h - hy) * .46, s = Math.min(m ? 30 : 74, Math.sqrt(A * B * Math.PI / n) * (n < 4 ? .3 : .47)), T = [];
  if (n <= 8) for (let i = 0; i < n; i++) { const u = -Math.PI / 2 + (i + .5) / n * Math.PI * 2; T.push([cx + Math.cos(u) * A * .66, cy + Math.sin(u) * B * .62 + s * .3]); }
  else { const e = Math.sqrt(A * B * 4 / n) * .86, Q = []; let rida = 0; for (let y = -B; y <= B; y += e * .62, rida++) for (let x = -A; x <= A; x += e * 1.18) { const X = x + (rida % 2 ? e * .59 : 0), d = Math.hypot(X / A, y / B); if (d < 1.06 && Math.hypot(X, y * 1.5) > s * 1.3 + (m ? 12 : 28)) Q.push([d, X, y]); } Q.sort((p, q) => p[0] - q[0]); for (const [, x, y] of Q.slice(0, n)) T.push([cx + x, cy + y + s * .35]); }
  T.sort((p, q) => p[1] - q[1]); let tuli = false; const loke = () => { tuli = true; leegike(cx, cy + 4, m ? 12 : 28, t); }; T.forEach(([x, y], i) => { if (!tuli && y > cy) loke(); telgike(x, y, s, VARV[(i * 7 + (x | 0) % 3) % 4], n > 30 ? 0 : .5); }); if (!tuli) loke();
  ruutkast(r.x - 2, r.y - 2, mw + (m ? 8 : 20), mw * .69 + (m ? 8 : 18), m ? 10 : 16, 'rgba(11,15,45,.8)'); const q = P[on] || P[0]; minikaart(r.x + 2, r.y + 2, mw, [...P.map(u => [u.x, u.y, METSSININE, m ? 1.9 : 3.6]), [q.x, q.y, METSORANZ, m ? 4 : 8]]); silt(telke(n), r.x + r.w - 4, r.y + (m ? 18 : 34), { k: m ? 19 : 34, p: 800, v: '#ffd0a6', j: 'right' });
}
metsaleht(async () => { const [D] = await Promise.all([metsaandmed('metsafaktid'), laeMaakonnad()]); return D[0]; }, D => {
  K = D.telgid.map(([nr, n, t, x, y, kus, l]) => ({ nr, pn: n, n: metsanimi(nr, n), t, x, y, kus, l })); L = lava(joonista, {});
  riba = ajariba({ min: 0, max: ARV.length - 1, v: a, nimi: 'How many tents do you have?', tekst: v => telke(ARV[v]), silt: v => telke(ARV[v]), margid: [[0, '1'], [5, '6'], [7, '10'], [10, '30'], [13, '150']], mangi: 1, muutus: v => { a = v; on = 0; naita(); } }); naita();
}, { nupp: d => { if (d.i) { on = +d.i; naita(); } } });
