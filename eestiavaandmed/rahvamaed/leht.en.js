// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Kuhu mahub pool Eesti rahvast: rahvaloenduse ruutkilomeetrid mägedena. Andmed: ruudud.json (tooriistad/avaandmed/kodukaardid.py)
(async () => {
  const info = $('info'); info.innerHTML = '<p class="ootab">Loading …</p>'; let D, S; try { [D, S] = await Promise.all([hangi('ruudud.json'), hangi('../yhis/eestimaa.json')]); } catch (e) { return viga(info, e); }
  /* Ruudustik: N[veerg * w + rida] = inimesi; A viib veeru ja rea riigi koordinaatideks. */
  const { w, h, A } = D, N = new Int32Array(w * h), R = []; for (let i = 0, k = 0; k < D.P.length; k += 2) { i += D.P[k]; N[i] = D.P[k + 1]; R.push(D.P[k + 1]); } R.sort((a, b) => b - a); const KOKKU = R.reduce((s, n) => s + n, 0), SUURIM = R[0], PINDALA = 45336;
  const det = A[0] * A[3] - A[1] * A[2], ruuduks = (x, y) => { const p = x - A[4], q = y - A[5]; return [(p * A[3] - q * A[2]) / det, (q * A[0] - p * A[1]) / det]; }, inimesi = (x, y) => { const [i, j] = ruuduks(x, y).map(Math.round); return i < 0 || j < 0 || i >= w || j >= h ? 0 : N[j * w + i]; };
  /* Maismaa mask samas ruudustikus */
  const mk = document.createElement('canvas'); mk.width = w; mk.height = h; const mq = mk.getContext('2d', { willReadFrequently: true }); mq.beginPath(); for (const q of S) { let x = 0, y = 0; for (let i = 0; i < q.length; i += 2) { const [X, Y] = LEST.xy((x += q[i]) / 500, (y += q[i + 1]) / 500), [a, b] = ruuduks(X, Y); i ? mq.lineTo(a + .5, b + .5) : mq.moveTo(a + .5, b + .5); } mq.closePath(); } mq.fill('evenodd'); const MA = mq.getImageData(0, 0, w, h).data, MAA = new Uint8Array(w * h); for (let i = 0; i < MAA.length; i++) MAA[i] = MA[i * 4 + 3] > 90 || N[i] ? 1 : 0;
  /** Kui mitmele kõige tihedamale ruudule mahub `p` protsenti inimestest ja mitu inimest on viimasel neist. */
  const mahub2 = p => { let s = 0, i = 0; const siht = KOKKU * p / 100 - .5; while (i < R.length && s < siht) s += R[i++]; return [i, R[i - 1]]; }, OSA = new Map(); for (let p = 5; p <= 100; p += 5) OSA.set(p, mahub2(p));
  const rahvast = p => p === 50 ? 'Half of Estonia’s people' : p === 100 ? 'All of Estonia’s people' : p === 25 ? 'A quarter of Estonia’s people' : p === 75 ? 'Three quarters of Estonia’s people' : `${p}% of Estonia’s people`, LINN = [['Tallinn', 542400, 6588900], ['Tartu', 659300, 6474000], ['Narva', 737500, 6588800], ['Pärnu', 529800, 6471600], ['Viljandi', 592700, 6470300], ['Rakvere', 633800, 6581000], ['Kuressaare', 411000, 6457600], ['Haapsalu', 473500, 6533500], ['Võru', 677800, 6414500], ['Valga', 620800, 6405300], ['Paide', 588300, 6528000], ['Kohtla-Järve', 681000, 6588500], ['Kärdla', 437800, 6540600], ['Jõgeva', 642500, 6514000], ['Põlva', 680500, 6438700], ['Rapla', 545500, 6540600]];
  let osa = 50, nurk = -.32, kalle = .78, veab = null, puututud = 0, siin = null, hoog = 0, eelmine = 0;
  const tekst = p => { const [k] = OSA.get(p), m = k / PINDALA * 100; return [`${rahvast(p)} fit on ${nf(k)} square kilometres`, p === 100 ? `Nobody lives on the other ${Math.round(100 - m)}% of Estonia’s land.` : `That is ${nf(m, m < 10 ? 1 : 0)}% of Estonia’s land. The orange peaks are where these people live.`]; };
  const KE = [556, 6512];
  function joonista(t) {
    const m = MOB(), r = vaba(), dt = Math.min(60, t - eelmine || 16); eelmine = t; taevas(t, ['#0b0f2d', '#171d4f', '#2b2a63']); if (!veab) { nurk += hoog * dt; hoog *= Math.exp(-dt / 350); if (!puututud && !rahulik.matches) nurk = -.32 + Math.sin(t / 7000) * .34; }
    const si = Math.sin(kalle), co = Math.cos(nurk), sn = Math.sin(nurk), lai2 = 372 * Math.abs(co) + 262 * Math.abs(sn), sug = 372 * Math.abs(sn) + 262 * Math.abs(co), s = Math.min((r.w - (m ? 14 : 60)) / lai2, (r.h - (m ? 14 : 50)) / (sug * si * .88 + 62)), cx = r.x + r.w / 2, cy = r.y + r.h / 2 + 26 * s, KORGUS = 92 * s, kor = n => Math.sqrt(n / SUURIM) * KORGUS, samm = Math.max(1, (m ? 3 : 4.2) / (s * si)), alam = Math.ceil(samm), lavi = OSA.get(osa)[1];
    const koht = (x, y) => { const p = x / 1000 - KE[0], q = y / 1000 - KE[1]; return [cx + (p * co + q * sn) * s, cy - (-p * sn + q * co) * si * s]; }; joonista.koht = koht; c.lineJoin = 'round'; const n = Math.ceil(lai2 / 2) + 2, ALUS = '#151c4f', JOON = 'rgba(132,150,224,.5)';
    for (let d = Math.ceil(sug / 2 / samm) * samm; d > -sug / 2 - samm; d -= samm) {
      const y0 = cy - d * si * s; let P = null; const lopp = () => {
        if (!P) return; if (P.length > 1) { c.beginPath(); c.moveTo(P[0][0], y0 + samm * si * s * .5); for (const q of P) c.lineTo(q[0], q[1]); c.lineTo(P.at(-1)[0], y0 + samm * si * s * .5); c.closePath(); c.fillStyle = ALUS; c.fill(); c.beginPath(); P.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.strokeStyle = JOON; c.lineWidth = m ? .8 : 1; c.stroke();
          for (let i = 0; i < P.length; i++) { if (!P[i][2]) continue; let j = i; while (j + 1 < P.length && P[j + 1][2]) j++; const a = Math.max(0, i - 1), b = Math.min(P.length - 1, j + 1); c.beginPath(); c.moveTo(P[a][0], y0); for (let k = a; k <= b; k++) c.lineTo(P[k][0], P[k][1]); c.lineTo(P[b][0], y0); c.closePath(); c.fillStyle = 'rgba(224,98,28,.62)'; c.fill(); c.beginPath(); for (let k = a; k <= b; k++) k > a ? c.lineTo(P[k][0], P[k][1]) : c.moveTo(P[k][0], P[k][1]); c.strokeStyle = '#ffc08f'; c.lineWidth = m ? 1.1 : 1.6; c.stroke(); i = j; } }
        P = null;
      };
      for (let a = -n; a <= n; a++) {
        let g = 0, maa = false; for (let e = 0; e < alam; e++) { const u = d + (e - (alam - 1) / 2) * samm / alam, X = (KE[0] + a * co - u * sn) * 1000 - A[4], Y = (KE[1] + a * sn + u * co) * 1000 - A[5], i = Math.round((X * A[3] - Y * A[2]) / det), j = Math.round((Y * A[0] - X * A[1]) / det); if (i < 0 || j < 0 || i >= w || j >= h) continue; const k = j * w + i; if (MAA[k]) maa = true; if (N[k] > g) g = N[k]; }
        if (!maa) { lopp(); continue; } (P ||= []).push([cx + a * s, y0 - (g ? kor(g) : 0), g >= lavi && g > 0]);
      } lopp();
    }
    KATE = []; const k = m ? 12 : 16, tipp = (x, y, r) => { let g = 0; for (let i = -r; i <= r; i++) for (let j = -r; j <= r; j++) g = Math.max(g, inimesi(x + i * 1000, y + j * 1000)); return kor(g); };
    if (siin) { const [x, y] = koht(siin.x, siin.y), g = y - kor(inimesi(siin.x, siin.y)) - (m ? 20 : 30); c.lineCap = 'round'; c.strokeStyle = '#fff'; c.lineWidth = m ? 2 : 3; c.beginPath(); c.moveTo(x, y); c.lineTo(x, g); c.stroke(); c.fillStyle = '#6fe0ff'; c.beginPath(); c.arc(x, g, m ? 6 : 8, 0, 7); c.fill(); c.lineWidth = 2; c.stroke(); KATE.push([x - 9, g - 9, x + 9, g + 9]); }
    for (const [n, X, Y] of LINN) { const [x, y] = koht(X, Y); pisisilt(n, x, y - tipp(X, Y, n === 'Tallinn' ? 7 : 2) - 7, { k, p: 750, s: '#0b0f2d', l: m ? 4 : 5 }); }
  }
  const L = ajalava({ min: 5, max: 100, samm: 5, v: 50, puhkab: 5, nimi: 'Share of Estonia’s people', nupp: 'See where everyone lives', mangi: .9, tekst, silt: p => `${p}%`, margid: [[5, '5%'], [50, 'Half'], [100, 'All']], joonista, suum: false, muutus: p => { osa = p; naita(); }, koht: k => {
    siin = k; naita(); if (!k) return null; const n = inimesi(k.x, k.y), ees = R.findIndex(v => v <= n); return n ? [n < 10 ? 'Fewer than 10 people live in your square kilometre' : `${nf(n)} people live in your square kilometre`, ees > 0 ? `Estonia has ${nf(ees)} square kilometres with even more people.` : 'No other square kilometre has more people.'] : ['Nobody lives here', 'This square had no residents at the time of the census.'];
  } });
  const C = L.L.C; C.style.cursor = 'grab'; C.addEventListener('pointerdown', e => { if (e.button) return; C.setPointerCapture(e.pointerId); veab = [e.clientX, e.clientY, e.timeStamp]; puututud = 1; hoog = 0; C.style.cursor = 'grabbing'; });
  C.addEventListener('pointermove', e => { if (!veab) return; const d = (e.clientX - veab[0]) / 220, dt = Math.max(8, e.timeStamp - veab[2]); nurk += d; hoog = piir(-.004, .004, d / dt); kalle = piir(.38, 1.35, kalle + (e.clientY - veab[1]) / 300); veab = [e.clientX, e.clientY, e.timeStamp]; L.L.uuesti(); }); for (const n of ['pointerup', 'pointercancel']) C.addEventListener(n, () => { veab = null; C.style.cursor = 'grab'; });
  function naita() {
    info.innerHTML = `${siin ? `<section class="sinukant">${tagasiNool('All of Estonia')}</section>` : ''}<h2>How many square kilometres does it take?</h2>${seisuread([25, 50, 75, 90, 100].map(p => [OSA.get(p)[0], (p === 100 ? 'Everyone' : rahvast(p).replace(' of Estonia’s people', '')), `${nf(OSA.get(p)[0])} km²`, p === osa]))}<h2>The most crowded square kilometre</h2><p class="selgus">Up to ${nf(SUURIM)} people live in one square kilometre.</p>`;
  }
  naita();
})();
