// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Muusikastiilid ajas: iga stiil on oma laine, korgus on osa selle aja plaatidest. Andmed: stiilid.json {a: esimene aasta, s: [stiilid], n: [[plaate stiili kaupa] aasta kohta]} (tooriistad/avaandmed/muusika.py)
(async () => {
  const info = $('info'); info.innerHTML = '<p class="ootab">Loading …</p>'; let D; try { D = await hangi('stiilid.json'); } catch (e) { return viga(info, e); }
  const NIMI = { k: 'Classical', e: 'Light music', o: 'Choral', r: 'Folk', v: 'Sacred', l: 'Children’s songs', j: 'Jazz and blues', p: 'Pop', t: 'Rock and metal', d: 'Electronic', h: 'Hip-hop' }, VARV = { k: '#c9b8f5', e: '#f2a98a', o: '#9fc0f2', r: '#9fd6a0', v: '#dcd3ea', l: '#f5dc86', j: '#7fcfd0', p: '#f29ac0', t: '#ef8a6a', d: '#b394ff', h: '#f5b95c' }, JRK = [...'keorvljptdh'], A0 = D.a, A1 = A0 + D.n.length - 1;
  // Viie aasta osakaal: aasta ise ja kaks aastat kummalgi pool. Stiil on märgitud ainult osal plaatidel, seega loeme ainult neid
  const SUM = D.n.map((_, i) => { const r = D.s.map(() => 0); for (let j = Math.max(0, i - 2); j <= Math.min(D.n.length - 1, i + 2); j++) D.n[j].forEach((v, k) => { r[k] += v; }); return r; }), KOKKU = SUM.map(r => r.reduce((a, b) => a + b, 0)), OSA = {}; for (const s of JRK) { const k = D.s.indexOf(s); OSA[s] = SUM.map((r, i) => KOKKU[i] >= 12 ? r[k] / KOKKU[i] * 100 : null); }
  const TIPP = {}; for (const s of JRK) { let m = 0; OSA[s].forEach((v, i) => { if (v !== null && v > OSA[s][m] && KOKKU[i] >= 40) m = i; }); TIPP[s] = m; }
  let y0 = A1, on = null, AV, READ = []; const sile = JRK.map(s => OSA[s].map((o, i, V) => { if (o === null) return null; let a = 0, w = 0; for (let j = -2; j <= 2; j++) if ((V[i + j] ?? null) !== null) { const q = 3 - Math.abs(j); a += V[i + j] * q; w += q; } return a / w; }));
  // Ajad, mil plaate on piisavalt: [algus, lõpp] aastate järjekorranumbritena. Vahepeal laine katkeb
  const LOIGUD = []; KOKKU.forEach((_, i) => { if (OSA[JRK[0]][i] === null) return; const l = LOIGUD.at(-1); if (l && l[1] === i - 1) l[1] = i; else LOIGUD.push([i, i]); });
  const aeg = y => `${Math.max(A0, y - 2)}–${Math.min(A1, y + 2)}`, TOP = y => JRK.map(s => [OSA[s][y - A0], s]).filter(q => q[0] !== null && q[0] >= .5).sort((a, b) => b[0] - a[0]), vaike = s => NIMI[s][0].toLowerCase() + NIMI[s].slice(1);
  const tekst = y => { const T = TOP(y); return [`Around ${y}`, T.length ? `Out of 100 albums, ${Math.round(T[0][0])} were ${vaike(T[0][1])}${T[1] ? ` and ${Math.round(T[1][0])} ${vaike(T[1][1])}` : ''}.` : 'There is too little data from this time to say anything.']; };
  function joonista(t) {
    const m = MOB(), r = vaba(); saal(t, undefined, false); const k = piir(8.5, m ? 12.5 : 17, (r.h - 40) / 12.7 * 1.05), lw = Math.max(...JRK.map(s => laius(NIMI[s], k, 700))) + (m ? 8 : 20), x0 = r.x + lw, w = r.w - lw - (m ? 4 : 20), yl = r.y + (m ? 20 : 40), h = r.y + r.h - yl - (m ? 20 : 40), samm = h / (JRK.length + 1.7), X = y => x0 + (y - A0) / (A1 - A0) * w, mx = Math.max(...sile.flat()), korg = samm * 2.6; READ = [];
    let eel = -99; for (let y = 1920; y <= 2020; y += 20) { c.strokeStyle = 'rgba(255,255,255,.08)'; c.lineWidth = 1; c.beginPath(); c.moveTo(X(y), yl - 6); c.lineTo(X(y), yl + h); c.stroke(); const aw = laius(`${y}`, m ? 11.5 : 15, 600) / 2; if (X(y) - aw < eel + 7) continue; eel = X(y) + aw; silt(`${y}`, X(y), yl + h + (m ? 15 : 24), { k: m ? 11.5 : 15, p: 600, v: '#dccdea', s: '#1b0f33', l: 3 }); }
    JRK.forEach((s, i) => {
      const b = yl + samm * (i + 2.6), V = sile[i], valitud = !on || on === s, laine = j => b - Math.sqrt(V[j] / mx) * korg * (rahulik.matches ? 1 : 1 + .025 * Math.sin(t / 700 + j * .5 + i)) * Math.min(1, V[j] / 1.5 + .05); READ.push([b - samm * .9, samm, s]);
      const g = c.createLinearGradient(0, b - korg, 0, b); g.addColorStop(0, VARV[s]); g.addColorStop(1, segu(VARV[s], '#2a1645', .75));
      for (const [p, l] of LOIGUD) {
        c.beginPath(); c.moveTo(X(A0 + p), b); for (let j = p; j <= l; j++) c.lineTo(X(A0 + j), laine(j)); c.lineTo(X(A0 + l), b); c.closePath(); c.globalAlpha = valitud ? .95 : .22; c.fillStyle = g; c.fill(); c.globalAlpha = valitud ? 1 : .3; c.strokeStyle = '#1a0e30'; c.lineWidth = m ? 1.6 : 2.2; c.stroke();
        c.beginPath(); for (let j = p; j <= l; j++) c[j > p ? 'lineTo' : 'moveTo'](X(A0 + j), laine(j)); c.strokeStyle = segu(VARV[s], '#ffffff', .35); c.lineWidth = m ? 1.2 : 1.8; c.stroke();
      }
      silt(NIMI[s], x0 - (m ? 7 : 16), b - 1, { k, p: on === s ? 800 : 700, j: 'right', v: VARV[s], s: '#1b0f33', l: 3 }); c.globalAlpha = 1;
    });
    c.strokeStyle = '#ffb56b'; c.lineWidth = m ? 2 : 3; c.beginPath(); c.moveTo(X(y0), yl - 8); c.lineTo(X(y0), yl + h); c.stroke(); silt(`${y0}`, piir(x0 + 14, r.x + r.w - 16, X(y0)), yl - (m ? 11 : 15), { k: m ? 15 : 22, p: 800, v: '#ffd9a8', s: '#1b0f33' });
    JRK.forEach((s, i) => { if (on && on !== s) return; const v = sile[i][y0 - A0]; if (!(v >= .3)) return; c.fillStyle = '#fff'; c.beginPath(); c.arc(X(y0), yl + samm * (i + 2.6) - Math.sqrt(v / mx) * korg * Math.min(1, v / 1.5 + .05), m ? 2.6 : 4, 0, 7); c.fill(); });
  }
  const klops = (x, y) => { const q = READ.find(z => y > z[0] && y < z[0] + z[1]); if (q) vali(q[2]); }, vali = s => { on = on === s ? null : s; paneel(); AV.L.uuesti(); };
  function paneel() {
    const T = TOP(y0); sisuks(T.length ? `<h2>Albums by style, ${aeg(y0)}</h2>${tulbaread(T.map(([v, s]) => [v, NIMI[s], `${nf(v, v < 9.5 ? 1 : 0)}%`, s]), 's', on)}<p class="mut">Counted: ${nf(KOKKU[y0 - A0])} albums whose style is known.</p>${on ? `<p>${NIMI[on]}: the peak was around ${A0 + TIPP[on]}, with ${nf(OSA[on][TIPP[on]])}% of albums.</p>` : '<p class="mut">Press a style to see only its wave.</p>'}` : '');
  }
  AV = ajalava({ min: A0, max: A1, v: A1, nimi: 'Year', tekst, silt: y => `${y}`, margid: [A0, 1930, 1960, 1990, A1].map(y => [y, `${y}`]), mangi: 7, muutus: y => { y0 = y; paneel(); }, joonista, klops, aadress: false }); paneel();
  info.addEventListener('click', e => { const b = e.target.closest('[data-s]'); if (b) vali(b.dataset.s); }); ajalugu.lisa.s = [() => on, k => { if (k && NIMI[k]) { on = k; paneel(); AV.L.uuesti(); } }];
})();
