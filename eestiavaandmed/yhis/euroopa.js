// Riikide kujud ja sildid joonistatud lehtedel (yhis/lava.js). Teksti siin ei ole, nimed on failis riigid.js.
/** Kujud on failis suhteliste täisarvudena: [x, y, dx, dy, …]. Annab [[x, y], …]. */
const lahti = L => L.map(q => { let x = 0, y = 0; const r = []; for (let i = 0; i < q.length; i += 2) r.push([x += q[i], y += q[i + 1]]); return r; });
/** Joonistatav kuju; `f` viib punkti soovi korral kaardi mõõtu. */
const rada = (R, f) => { const p = new Path2D; for (const r of R) { r.forEach((q, i) => { const [x, y] = f ? f(q) : q; if (i) p.lineTo(x, y); else p.moveTo(x, y); }); p.closePath(); } return p; };
const kujuSees = (R, x, y) => { let s = false; for (const q of R) for (let i = 0, j = q.length - 1; i < q.length; j = i++) if (q[i][1] > y !== q[j][1] > y && x < (q[j][0] - q[i][0]) * (y - q[i][1]) / (q[j][1] - q[i][1]) + q[i][0]) s = !s; return s; };
const ketas = (x, y, r, v) => { c.fillStyle = v; c.beginPath(); c.arc(x, y, Math.max(0, r), 0, 7); c.fill(); };
/** Tekst ilma ääreta. */
const kiri = (t, x, y, k, v = '#fff', p = 700, j = 'center') => silt(t, x, y, { k, v, p, j, l: 0 });
/** Arv alati ühepikkuse komakohaga: „24,0“. */
const komakohaga = (v, d = 1) => v.toFixed(d).replace('.', nf(.5, 1)[1]).replace('-', '−');
/** Kas kast [x0, y0, x1, y1] mahub nii, et ükski juba pandud kast ei jää alla. */
const vabaKoht = (R, q, v = 3) => !R.some(r => q[0] < r[2] + v && q[2] > r[0] - v && q[1] < r[3] + v && q[3] > r[1] - v);
/** Raske osa joonisest: joonistame korra eraldi lõuendile ja kasutame seni, kuni `voti`, suurus või suurendus muutub. */
const kihis = (() => { const E = document.createElement('canvas'); let on = ''; return (voti, f) => { const T = c.getTransform(), k = [voti, c.canvas.width, c.canvas.height, T.a.toFixed(4), T.e.toFixed(1), T.f.toFixed(1)].join('|'); if (k !== on) { on = k; E.width = c.canvas.width; E.height = c.canvas.height; const oma = c; c = E.getContext('2d'); c.setTransform(T); f(); c = oma; } c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(E, 0, 0); c.restore(); }; })();
