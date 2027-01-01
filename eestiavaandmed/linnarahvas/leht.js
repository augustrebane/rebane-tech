// Kui suured olid linnad vanasti: majadegrupid kaardil, mida rohkem maju, seda suurem linn. Fail linnarahvas.json (tooriistad/avaandmed/rahvas.py), rida on [linn, x, y, [elanikke igal loendusel]]; 0: arvu ei ole
let R, A, MK, i = 10, valitud, naide = true, L, riba;      // i: loenduse number
/** Tärniga arv: 1959–1989 on nende linnade arvus ka linnale allunud väiksemad kohad. */
const tarn = (n, i) => i > 3 && i < 8 && ['Kohtla-Järve', 'Narva', 'Pärnu', 'Tallinn'].includes(n), arv = (q, i) => nf(q[3][i]) + (tarn(q[0], i) ? '*' : '');
/** Kus? Enamik linnu saab lõppu -s; siin on need, mille lõpp on -l või muu. */
const L_LOPP = new Set(['Abja-Paluoja', 'Jõgeva', 'Kallaste', 'Kilingi-Nõmme', 'Kohtla-Järve', 'Loksa', 'Otepää', 'Põltsamaa', 'Saue', 'Sillamäe', 'Tapa', 'Türi']), linnas = n => n === 'Tallinn' ? 'Tallinnas' : n + (L_LOPP.has(n) ? 'l' : 's');
function naita() {
  const [n, , , E] = valitud, y = A[i], v = E[i], u = E[10], viim = `${A[10]}. aastal oli elanikke ${nf(u)}`, e = E.findIndex(Boolean), S = R.filter(q => q[3][i]).sort((a, b) => b[3][i] - a[3][i]).slice(0, 6);
  const lugu = !v ? `Koht ei olnud siis linn või jäi loenduse tabelist välja. Esimene arv on ${A[e]}. aastast.` : tarn(n, i) ? `Arvus on ka linnale allunud väiksemad kohad, seepärast ei saa seda ${A[10]}. aasta arvuga (${nf(u)}) täpselt võrrelda.` : i === 10 ? e < 8 && !tarn(n, e) ? `${A[e]}. aastal oli elanikke ${nf(E[e])} ja 2000. aastal ${nf(E[8])}.` : `2000. aastal oli elanikke ${nf(E[8])}.`
    : v / u >= 1.05 ? `${viim}, see on ${nf((1 - u / v) * 100)}% vähem.` : u / v >= 1.95 ? `${viim}, see on ${k1(u / v)} korda rohkem.` : u / v >= 1.05 ? `${viim}, see on ${nf((u / v - 1) * 100)}% rohkem.` : `${viim}, peaaegu sama palju.`;
  $('pealkiri').textContent = v ? `${y}. aastal elas ${linnas(n)} ${nf(v)} inimest` : `${n === 'Tallinn' ? 'Tallinna' : n} kohta ${y}. aasta arvu ei ole`;
  $('alapealkiri').textContent = `${lugu} ${naide ? 'Vajuta kaardil oma linnale.' : 'Vajuta kaardil mõnele teisele linnale.'}`;
  sisuks(`<h2>${n === 'Tallinn' ? 'Tallinna' : n} elanike arv</h2>${faktid(A.map((z, k) => [z, E[k] ? arv(valitud, k) : 0]).filter(z => z[1]))}<h2>Suurimad linnad <small>Elanike arv ${y}. aastal</small></h2>${tulbaread(S.map(q => [q[3][i], q[0], arv(q, i), R.indexOf(q)]), 'n', R.indexOf(valitud))}<p class="mut">Mida rohkem maju pildil, seda suurem linn.</p>`);
  L?.nimi(`Eesti kaart, iga linn on majadegrupp. ${$('pealkiri').textContent}.`); L?.uuesti();
}
/** Majadegrupp: laius käib elanike arvu järgi, uuemal ajal on suures linnas ka kortermajad ja igas suuremas kohas torn. */
function linnake(x, y, v, nr, on, m, suum) {
  const z0 = (m ? 1 : piir(1, 1.6, kilomeeter() / SUUM.z / 2.4)) * suum, w = z0 * Math.max(m ? 6 : 9, Math.sqrt(v) * (m ? .135 : .2)), hh = (m ? 8 : 12) * z0, u = juhus(nr * 7919 + 31), uus = A[i] >= 1959 && v > 9000, korrus = Math.min(1 + v / 90000, 3.2), ridu = v > 60000 ? 3 : v > 12000 ? 2 : 1, n = Math.max(1, Math.round(w / (hh * .72)));
  for (let q = ridu - 1; q >= 0; q--) { const reas = Math.max(1, Math.round(n * (1 - q * .2) / Math.sqrt(ridu) * 1.15)); for (let j = 0; j < reas; j++) {
    const a = x + (j - (reas - 1) / 2) * hh * .8, b = y - q * hh * .62, e = u(), plokk = uus && e > .45, h = hh * (plokk ? 1.1 + e * korrus * .75 : .62 + e * .25) * (q ? 1.15 : 1), bw = hh * .72, z = bw * .2; kast(a - bw / 2, b - h, bw, h, plokk ? .6 : .4, on ? plokk ? '#ffe3c2' : '#fff0da' : plokk ? '#a9b4ec' : '#d6dcfa');
    if (!plokk) taida(on ? '#ff8a48' : '#7a68c4', () => { c.moveTo(a - bw * .62, b - h); c.lineTo(a, b - h - hh * .46); c.lineTo(a + bw * .62, b - h); }); c.fillStyle = on ? '#c2571b' : '#3a4390'; for (let g = 0; g * z * 2.1 < h - z * 2; g++) for (const f of [-.24, .08]) c.fillRect(a + bw * f, b - h + z * .9 + g * z * 2.1, z, z);
  } }
  if (v > 4000) { const k = hh * .62, a = x - w * .18; kast(a - k * .36, y - hh * 1.5, k * .72, hh * 1.5, .4, on ? '#fff7ea' : '#eceffd'); taida(on ? '#e0621c' : '#5f50ad', () => { c.moveTo(a - k * .44, y - hh * 1.5); c.lineTo(a, y - hh * (2.3 + Math.min(1, v / 2e5))); c.lineTo(a + k * .44, y - hh * 1.5); }); }
}
function joonista() {
  joonistaPind(); if (!R) return; const m = MOB(), r = vaba(), suum = Math.min(1.8, Math.sqrt(SUUM.z)); vahele('maakonnad', 0, () => { c.fillStyle = 'rgba(11,15,45,.2)'; c.fillRect(0, 0, W, H); kaardil(() => { for (const k of MK) { c.fillStyle = 'rgba(62,72,140,.5)'; c.fill(k); c.lineWidth = px(1); c.strokeStyle = 'rgba(223,230,245,.14)'; c.stroke(k); } }); });
  const T = R.map((q, nr) => { const [x, y] = lestis(q[1], q[2]); return { q, nr, x, y: y + 4, v: q[3][i] }; }).sort((a, b) => a.y - b.y), V = T.find(q => q.q === valitud), k = m ? 15 : 22, w = laius(valitud[0], k, 800) / 2 + 4; hoia(V.nr, V.x, V.y);
  for (const q of T) if (q.v && q.x > -40 && q.x < W + 40) linnake(q.x, q.y, q.v, q.nr, q === V, m, suum); if (!V.v) ketas(V.x, V.y - 3, m ? 3 : 5, '#ff9a5c');
  const X = servas(V.x, w), y = V.y + k + (m ? 1 : 4), b = m ? 14 : 20; KATE = [[X - w, y - k, X + w, y + 4]]; if (SUUM.z > 1) KATE.push([W - 185, r.y - 4, W, r.y + 50]); silt(valitud[0], X, y, { k, p: 800, v: '#ffd0a6', s: '#0b0f2d' }); if (V.v) { silt(arv(valitud, i), X, y + (m ? 15 : 22), { k: b, p: 800, s: '#0b0f2d' }); KATE.push([X - 34, y, X + 34, y + (m ? 19 : 27)]); }
  const s = m ? 11.5 : 15; for (const q of T.filter(q => q.v && q !== V).sort((a, b) => b.v - a.v).slice(0, (m ? 12 : 22) * SUUM.z)) pisisilt(q.q[0], servas(q.x, laius(q.q[0], s, 650) / 2 + 5), q.y + s + (m ? 1 : 4), { k: s, p: 650, v: '#d9defa', s: '#0b0f2d' });
  if (SUUM.z === 1) silt(A[i], r.x + (m ? 4 : 10), r.y + (m ? 22 : 44), { k: m ? 24 : 46, p: 800, j: 'left', s: '#0b0f2d' });
}
(async () => {
  $('info').innerHTML = '<p class="ootab">Laen andmeid …</p>'; let d; try { [d] = await Promise.all([andmed('linnarahvas'), laeMaakonnad()]); } catch (e) { return viga($('info'), e); }
  R = d.read; A = d.aastad; MK = MKD.k.map(K => kujundiks(K.map(lahtikujund))); valitud = R.find(q => q[0] === 'Tartu'); const vali = q => { valitud = q; naide = false; naita(); };
  L = lava(joonista, { elav: false, klops: (x, y) => { const [k, q] = R.filter(q => q[3][i] || q[3][10]).map(q => { const [a, b] = lestis(q[1], q[2]); return [Math.hypot(a - x, b - y), q]; }).reduce((a, b) => b[0] < a[0] ? b : a); if (k < 60) vali(q); } }); L.osutab(true); laePind(L.uuesti);
  riba = ajariba({ min: 0, max: A.length - 1, v: i, nimi: 'Loenduse aasta', tekst: v => `${A[v]}. aasta`, margid: [0, 4, 8, 10].map(v => [v, `${A[v]}`]), mangi: 1, muutus: v => { i = v; naita(); } });
  ajalugu.lisa.n = [() => valitud?.[0], n => { const q = R.find(q => q[0] === n); if (q) vali(q); }]; $('info').onclick = e => { const b = e.target.closest('[data-n]'); if (b) vali(R[+b.dataset.n]); }; naita();
})();
