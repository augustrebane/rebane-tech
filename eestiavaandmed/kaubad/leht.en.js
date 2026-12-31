// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Eesti eksport kaubalaeval: 100 konteinerit, iga konteiner on 1% rahast. Andmed failist kaubad.json (tooriistad/avaandmed/maailm.py)
let R, AASTA, riik = '*', ryhm, KOHAD = [], L;      // R: [riik, miljonit eurot, {rühm: miljonit eurot}], esimene rida `*` on kogu eksport
const RYHM = { elek: ['Electronics and electrical goods', 'electronics and electrical goods'], masin: ['Machinery', 'machinery'], puit: ['Wood and paper', 'wood and paper'], moob: ['Furniture and prefabricated houses', 'furniture and prefabricated houses'], toit: ['Food and drink', 'food and drink'], auto: ['Vehicles', 'vehicles'], kytus: ['Fuels and electricity', 'fuels and electricity'], metall: ['Metal', 'metal'], keemia: ['Chemicals and plastic', 'chemicals and plastic'], muu: ['Other goods', 'other goods'] };
const MARK = { elek: 'M7 7h10v10H7zM9 3v4M12 3v4M15 3v4M9 17v4M12 17v4M15 17v4M3 9h4M3 12h4M3 15h4M17 9h4M17 12h4M17 15h4', masin: 'M12 8a4 4 0 100 8 4 4 0 000-8M12 2v4M12 18v4M2 12h4M18 12h4M5 5l3 3M16 16l3 3M19 5l-3 3M8 16l-3 3', puit: 'M12 2l6 8h-3l4 6H5l4-6H6zM12 16v6', moob: 'M7 3v18M7 12h10v9M7 12V5', toit: 'M8 3h8M9 3v4l-3 4v10h12V11l-3-4V3M6 14h12', auto: 'M3 16v-4l3-5h12l3 5v4zM3 12h18M7 16v3M17 16v3', kytus: 'M12 3c4 5 6 8 6 11a6 6 0 01-12 0c0-3 2-6 6-11', metall: 'M4 7h16v4h-5v6h5v3H4v-3h5v-6H4z', keemia: 'M9 3h6M10 3v6l-6 11h16L14 9V3M7 15h10', muu: 'M4 8l8-4 8 4v9l-8 4-8-4zM4 8l8 4 8-4M12 12v9' }, MARGID = Object.fromEntries(Object.entries(MARK).map(([k, d]) => [k, new Path2D(d)]));
const raha = v => v >= 1000 ? `${k1(v / 1000)} billion` : `${nf(v)} million`, rida = () => R.find(r => r[0] === riik);
/** Rühmad joonise järjekorras: g, e miljonit eurot, n konteinerit (kokku alati 100). */
const osad = () => { const d = rida()[2], K = Object.keys(RYHM), P = sajaks(K.map(g => d[g] || 0)); return K.map((g, i) => ({ g, e: d[g] || 0, n: P[i] })); };

function naita() {
  const o = osad(), [, kokku] = rida(), J = [...o].sort((a, b) => (a.g === 'muu') - (b.g === 'muu') || b.e - a.e), top = J[0].g; ryhm ??= top; const q = o.find(a => a.g === ryhm), koht = R.indexOf(rida()), kellele = RIIGILE[riik], on = $('pealkiri');
  on.textContent = ryhm === top ? `Estonia’s largest export${kellele ? ` ${kellele}` : ''}: ${RYHM[top][1]}` : `${RYHM[ryhm][0]}: ${q.n || 'under 1'}% of ${kellele ? `what Estonia sells ${kellele}` : 'everything Estonia sells abroad'}`;
  $('alapealkiri').textContent = `${kellele ? `In ${AASTA} Estonia sold goods worth ${raha(kokku)} euros ${kellele}, ${Math.round(100 * kokku / R[0][1])}% of all exports.` : `In ${AASTA} Estonia sold goods worth ${raha(kokku)} euros to other countries.`} The ship carries 100 containers; each container is 1% of the value.`;
  sisuks(`${valik('k', R.map(([k]) => [k, k === '*' ? 'All countries' : RIIGID[k]]), riik, 'To whom')}<h2>What is on the ship?</h2>${tulbaread(J.map(a => [a.e, RYHM[a.g][0], a.e && !a.n ? 'under 1%' : `${a.n}%`, a.g]), 'g', ryhm)}${faktid([[RYHM[ryhm][0], `€${nf(Math.round(q.e))} million`], ...koht ? [['Rank among Estonia’s export markets', `${koht}`]] : []])}`);
  L.nimi(`A cargo ship with 100 containers. ${on.textContent}.`); L.uuesti();
}

/* Joonis */
function joonista(t) {
  const m = MOB(), r = vaba(); taevas(t, ['#0c1238', '#2b3480', '#6d5f9e']); if (!R) return; const V = m ? 14 : 16, N = Math.ceil(100 / V), w = Math.min(r.w * (m ? .99 : .95), m ? 430 : 1050), kw = w * (m ? .79 : .8) / V, vesi = r.y + r.h * (m ? .88 : .82), tekk = vesi - (m ? 40 : w * .085), kh = Math.min(kw * (m ? .86 : .8), r.h * (m ? .52 : .5) / N, (r.h * (m ? .88 : .82) - (m ? 40 : w * .085) - (m ? 38 : 60)) / N), cx = r.x + r.w / 2, x0 = cx - w * .345, kiik = Math.sin(t / 1500) * 1.6;
  hele(r.x + r.w * .8, vesi - 20, m ? 120 : 240, '#ffb58a', .35); c.save(); c.translate(0, kiik);
  const g = c.createLinearGradient(0, tekk, 0, vesi + 20); g.addColorStop(0, '#24306f'); g.addColorStop(1, '#111945'); c.fillStyle = g; c.beginPath(); c.moveTo(cx - w / 2, tekk - (m ? 4 : 8)); c.lineTo(cx + w * .44, tekk); c.lineTo(cx + w / 2, tekk - (m ? 12 : 26)); c.quadraticCurveTo(cx + w * .47, vesi - 6, cx + w * .43, vesi + 16); c.lineTo(cx - w * .46, vesi + 16); c.closePath(); c.fill(); c.fillStyle = '#e0621c'; c.fillRect(cx - w * .475, vesi - (m ? 6 : 10), w * .925, m ? 5 : 8);
  const bw = w * .105, bh = Math.min(kh * N * 1.02, r.h * .5), bx = cx - w * .475, s = m ? 14 : 24; kast(bx, tekk - bh, bw, bh, [4, 4, 0, 0], '#e9eeff'); c.fillStyle = '#2b3a8a'; for (let i = 0; i < Math.floor(bh / s); i++) for (let j = 0; j < 3; j++) c.fillRect(bx + bw * (.14 + j * .27), tekk - bh + s / 2 + i * s, bw * .18, m ? 5 : 8); kast(bx + bw * .25, tekk - bh - (m ? 13 : 24), bw * .42, m ? 13 : 24, 2, '#e0621c');
  kiri((riik === '*' ? 'All countries' : RIIGID[riik]).toUpperCase(), cx, vesi - (m ? 11 : 18), m ? 13 : Math.min(24, w * .025), '#dfe6ff', 800);
  KOHAD = []; let i = 0, tx = 0, tn = 0, jk = 0; const o = osad();
  for (const a of o) {
    const on = a.g === ryhm, v = on ? '#ff8a47' : jk++ % 2 ? '#6c7bc8' : '#5f6eba'; for (let j = 0; j < a.n; j++, i++) {
      const x = x0 + Math.floor(i / N) * kw, y = tekk - (i % N + 1) * kh, z = kh * .68 / 24; KOHAD.push([x, y + kiik, a.g]); if (on) { tx += x + kw / 2; tn++; } kast(x + .6, y + .6, kw - 1.2, kh - 1.2, 1.5, v); c.fillStyle = 'rgba(12,18,56,.13)'; for (let u = 1; u < 5; u++) c.fillRect(x + kw * u / 5, y + 2, .8, kh - 4);
      c.save(); c.translate(x + kw / 2 - 12 * z, y + kh / 2 - 12 * z); c.scale(z, z); c.strokeStyle = on ? '#fff' : 'rgba(16,22,66,.5)'; c.lineWidth = 2.6; c.lineJoin = c.lineCap = 'round'; c.stroke(MARGID[a.g]); c.restore();
    }
  }
  KOHAD.mootu = [kw, kh];
  if (tn) { const k = m ? 14 : 20, T = `${RYHM[ryhm][0]} ${tn}%`, w = laius(T, k, 800) / 2 + 9, X = tx / tn, x = piir(r.x + w, r.x + r.w - w, X), y = tekk - N * kh - (m ? 12 : 18), n = piir(x - w + 12, x + w - 12, X); c.fillStyle = '#e0621c'; c.beginPath(); c.moveTo(n - 6, y + k * .3); c.lineTo(n + 6, y + k * .3); c.lineTo(X, y + k * .3 + 8); c.fill(); kast(x - w, y - k * 1.05, w * 2, k * 1.45, k * .5, '#e0621c'); kiri(T, x, y, k, '#fff', 800); }
  c.restore(); ['#24327c', '#1d2a6c', '#17225c', '#121b4c'].forEach((v, j) => { c.fillStyle = v; c.beginPath(); c.moveTo(0, H + 30); const y = vesi + j * (m ? 9 : 20); for (let x = 0; x <= W + 12; x += 12) c.lineTo(x, y + Math.sin(x / (m ? 38 : 70) + j * 1.7 + t / (900 + j * 260)) * (m ? 2.6 : 5)); c.lineTo(W, H + 30); c.fill(); });
}
(async () => {
  $('info').innerHTML = '<p class="ootab">Loading …</p>'; let a; try { a = await andmed('kaubad'); } catch (e) { return viga($('info'), e); }
  R = a.read; AASTA = a.kuni; L = lava(joonista, { klops: (x, y) => { const [w, h] = KOHAD.mootu || [], q = KOHAD.find(p => x >= p[0] && x <= p[0] + w && y >= p[1] && y <= p[1] + h); if (q) { ryhm = q[2]; naita(); } } }); naita();
  $('info').onclick = e => { const b = e.target.closest('[data-k], [data-g]'); if (!b) return; if (b.dataset.g) ryhm = b.dataset.g; else { riik = b.dataset.k; ryhm = null; } naita(); };
})();
