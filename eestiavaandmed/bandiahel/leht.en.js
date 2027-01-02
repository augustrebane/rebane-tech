// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Kaks muusikut ja lühim tee nende vahel: kõrvuti on need, kes on mänginud samas bändis. Andmed: ../muusikud/bandid.json (tooriistad/avaandmed/muusika.py)
(async () => {
  const info = $('info'); info.innerHTML = '<p class="ootab">Loading …</p>'; let I, B, P0; try { ({ i: I, b: B, p: P0 } = await hangi('../muusikud/bandid.json')); } catch (e) { return viga(info, e); }
  const KUS = I.map(() => []); B.forEach((b, i) => b[4].forEach(m => KUS[m[0]].push(i))); const OMA = new Map(I.map((r, i) => [r[0], i]).filter(q => KUS[q[1]].length)), TUNTUS = i => KUS[i].length * 2 + I[i][1].length, KOIK = [...OMA.values()].sort((a, b) => TUNTUS(b) - TUNTUS(a));
  /** Laiutiotsing muusikust `a`: mitme bändi kaugusel on iga teine muusik. */
  function teed(a) { const K = new Map([[a, 0]]), nahtud = new Set(); let L = [a]; while (L.length) { const U = []; for (const i of L) for (const b of KUS[i]) { if (nahtud.has(b)) continue; nahtud.add(b); for (const [j] of B[b][4]) if (!K.has(j)) { K.set(j, K.get(i) + 1); U.push(j); } } L = U; } return K; }
  // Juhusliku paari jaoks: suure võrgu kõige tuntumad muusikud
  const SUUR = (() => { let p = []; for (const a of KOIK.slice(0, 5)) { const L = [...teed(a).keys()]; if (L.length > p.length) p = L; } return p; })(), SEES = new Set(SUUR), HEAD = KOIK.filter(i => SEES.has(i)).slice(0, 220), VAIKIMISI = ['Tõnis Mägi', 'Rein Rannap'].map(n => OMA.get(n));
  let [a, b] = VAIKIMISI, RADA = [], TEED = [], KAUGUS = new Map(), valik1 = 0, kaugel = 0, hetk = 0, KOHAD = [], hiir = null;
  const OTSI = KOIK.map(i => ({ t: I[i][0], a: KUS[i].slice(0, 3).map(k => B[k][0]).join(', ') })), otsi = q => leiaNimed(q, OTSI, k => k.t).map(k => ({ t: k.t, pikk: k.a }));
  /** Kõik sama lühikesed teed (kuni 200), tuntumate muusikutega enne. Tee: [['i', muusik], ['b', bänd], ['i', muusik] …] */
  function otsiTeed() {
    KAUGUS = teed(a); if (a === b || !KAUGUS.has(b)) return []; const R = []; let n = 0;
    const samm = (j, tagant) => { if (n > 199) return; if (j === a) { n++; R.push([['i', a], ...tagant]); return; } const E = []; for (const k of KUS[j]) for (const [i] of B[k][4]) if (KAUGUS.get(i) === KAUGUS.get(j) - 1) E.push([i, k]); E.sort((p, q) => TUNTUS(q[0]) - TUNTUS(p[0]) || B[q[1]][3].length - B[p[1]][3].length); for (const [i, k] of E) samm(i, [['b', k], ['i', j], ...tagant]); };
    samm(b, []); const kaal = T => T.reduce((s, [k, x], i) => s + (k === 'b' ? Math.min(12, B[x][3].length) : i && i < T.length - 1 ? Math.min(12, TUNTUS(x)) : 0) + (k === 'b' && koos(T[i - 1][1], x, T[i + 1][1])?.[0] ? 6 : 0), 0); return R.map(T => [kaal(T), T]).sort((p, q) => q[0] - p[0]).map(q => q[1]);
  }
  /** Mis ajal kaks muusikut samas bändis olid: [algus, lõpp] (lõpp puudub, kui mängivad edasi), [] kui eri ajal, null kui aastaid ei ole teada. */
  function koos(i, k, j) {
    const ajad = n => (B[k][4].find(m => m[0] === n)?.[3] || []).filter(q => q[0]), P = ajad(i), Q = ajad(j); if (!P.length || !Q.length) return null; let R = []; const lopp = B[k][2] || 9999;
    for (const [p, q] of P) for (const [x, y] of Q) { const s = Math.max(p, x), e = Math.min(q || lopp, y || lopp); if (e >= s && (!R.length || e - s > R[1] - R[0])) R = [s, e]; } return R;
  }
  const kunas = q => !q ? '' : !q.length ? 'at different times' : q[1] === 9999 ? `together since ${q[0]}` : q[0] === q[1] ? `together in ${q[0]}` : `together ${q[0]}–${q[1]}`;
  const nimi = ([k, n]) => k === 'b' ? B[n][0] : I[n][0], link = ([k, n]) => `<a href="../muusikud/en.html#${encodeURIComponent(nimi([k, n]))}">${esc(nimi([k, n]))}</a>`;
  // Muusiku pill: see, mis on tal kõige rohkemates bändides
  const pill = i => { const C = {}; for (const b of KUS[i]) for (const m of B[b][4]) if (m[0] === i) for (const p of m[1]) C[P0[p]] = (C[P0[p]] || 0) + 1; return Object.entries(C).sort((x, y) => y[1] - x[1])[0]?.[0]; };
  /** Bänd laval: ümbris, mille tagant tuleb pöörlev plaat välja. u 0–1: kui palju on plaat väljas */
  function plaat(q, x, y, s, t, u) { const b = B[q[1]], k = b[3].at(-1), v = ymbris(b[0]); vinyyl(x + s * .62 * u, y, s * .86, t / 1500, v[0], v[2]); kandja('v', x - s * (.86 + .3 * u), y - s * .86, s * 1.72, k ? k[1] : b[0], k ? b[0] : '', t); }
  function joonista(t) {
    const m = MOB(), r = vaba(), q0 = rahulik.matches; saal(t); const katki = !RADA.length, N = katki ? [['i', a], ['i', b]] : RADA, n = N.length, vr = Math.min(n, m && (r.w < 700 || n > 7) ? n <= 6 ? 3 : n <= 8 ? 4 : 5 : n <= 7 ? n : n <= 12 ? 4 : 5), ridu = Math.ceil(n / vr), teised = !m && ridu === 1 && r.h > 560 && !katki;
    const yla = m ? 0 : 74, all = m ? 0 : r.h * .1, rw = r.w / vr, rh = Math.min((r.h - yla - all) / ridu, m ? 150 : 400), k = m ? vr > 4 ? 11.5 : vr > 3 ? 12.5 : 14 : piir(16, 25, rw / 9), R = Math.min(rw * (m ? .3 : .34), (rh - k * 2.9) * .44, m ? 44 : 112), y0 = r.y + yla + (r.h - yla - all - rh * ridu) / 2 + (teised ? Math.min(70, R * .6) : 0);
    if (!m) publik(t, H - 8, piir(26, 42, W / 42)); KOHAD = [];
    const laine = (i, t) => q0 || m ? 0 : Math.sin(t / 1100 + i * 1.7) * 7, P = N.map((q, i) => { const e = Math.floor(i / vr), j = e % 2 ? vr - 1 - i % vr : i % vr; return [r.x + (r.w - (ridu > 1 ? vr : n) * rw) / 2 + (j + .5) * rw, y0 + e * rh + R + (rh - R * 2 - k * 2.6) / 2 + (ridu === 1 && n > 3 ? (i % 2 ? -1 : 1) * Math.min(rh * .1, m ? 10 : 40) : 0) + laine(i, t), q]; }), f = q0 ? n : (performance.now() - hetk) / 330;
    if (!m) { const u = piir(0, 1, f - n + .6); c.globalAlpha = u; const pea = katki ? 'No band links them' : n === 3 ? 'In the same band' : `Through ${(n - 1) / 2} bands`, z = piir(30, 58, r.w / 20); silt(pea, r.x + r.w / 2, r.y + z * .95 + (1 - u) * 12, { k: z, p: 800, v: '#ffe3ae', s: '#1b0f33', l: 7 }); c.globalAlpha = 1; }
    // Samas bändis veel: bändi kohal on kaarena teised liikmed, neid saab vajutada
    if (teised) P.forEach(([x, y, q], i) => {
      if (q[0] !== 'b') return; const u = piir(0, 1, f - n * .7 - i * .3); if (!u) return; const L = B[q[1]][4].map(z => z[0]).filter(z => z !== N[i - 1][1] && z !== N[i + 1][1]).sort((p, q) => TUNTUS(q) - TUNTUS(p)).slice(0, rw > 190 ? 4 : 3), s = piir(13, 24, R * .24), K = piir(11.5, 14.5, R * .15), D = Math.min(rw * .84, R * 2.15);
      L.forEach((z, j) => { const e = 1 - (1 - u) ** 3, nurk = L.length < 2 ? 0 : (j / (L.length - 1) - .5) * (L.length > 2 ? 1.9 : .9), X = x + Math.sin(nurk) * D * e, Y = y - Math.cos(nurk) * D * .86 * e - R * .28 + (q0 ? 0 : Math.sin(t / 900 + j * 2 + i) * 4), on = hiir === z; c.globalAlpha = e * (on ? .8 : .3); c.strokeStyle = '#ffd9a0'; c.lineWidth = on ? 2.4 : 1.4; c.beginPath(); c.moveTo(x, y - R * .6); if (Math.abs(nurk) < .3) c.lineTo(X, Y + s + K * (I[z][0].includes(' ') ? 2.75 : 1.65)); else c.quadraticCurveTo(x + (X - x) * .3, Y + s, X, Y); c.stroke(); c.globalAlpha = e * (on ? 1 : .86); pillimark(pill(z), X, Y, s * (on ? 1.14 : 1), q0 ? 0 : t + j * 400); const O = I[z][0].split(' '), pere = O.length > 1 ? O.pop() : ''; [O.join(' '), pere].filter(Boolean).forEach((l, h) => silt(l, X, Y + s + K * (1.25 + h * 1.08), { k: K, p: 650, v: on ? '#ffe3ae' : '#e9def5', s: '#1b0f33', l: 3 })); KOHAD.push([X, Y + K, s + K * 1.2, 'i', z]); }); c.globalAlpha = 1;
    });
    // Ühendus on pillikeel: see võngub, kui helendav punkt sellest üle käib
    const samm = !katki && f > n && !q0 ? (t / 620) % (n - 1) : -1; c.lineCap = 'round';
    for (let i = 0; i < n - 1; i++) {
      const u = piir(0, 1, f - i - .4); if (!u) break; let [x1, y1] = P[i]; const [x2, y2] = P[i + 1]; if (ridu > 1 && Math.abs(x2 - x1) < 2) y1 = Math.min(y2 - R * 1.15, y1 + R + k * (P[i][2][0] === 'b' ? 3.1 : 2.1)); const d = Math.hypot(x2 - x1, y2 - y1) || 1, nx = -(y2 - y1) / d, ny = (x2 - x1) / d; if (katki) { c.strokeStyle = 'rgba(255,255,255,.3)'; c.lineWidth = m ? 3 : 5; c.setLineDash([2, 12]); c.beginPath(); c.moveTo(x1, y1); c.lineTo(x1 + (x2 - x1) * u, y1 + (y2 - y1) * u); c.stroke(); c.setLineDash([]); continue; }
      const hoog = samm < 0 ? 0 : Math.max(0, 1 - ((samm - i + n - 1) % (n - 1)) / 1.9), v = Math.sin(t / 26) * hoog * (m ? 3 : 8); for (const [o, w, l] of [[0, '#ffd9a0', m ? 2.4 : 4], [1, 'rgba(255,181,107,.5)', m ? 1.4 : 2.2], [-1, 'rgba(255,181,107,.5)', m ? 1.4 : 2.2]]) { const D = o * (m ? 5 : 11); c.strokeStyle = w; c.lineWidth = l; c.beginPath(); c.moveTo(x1 + nx * D, y1 + ny * D); const xe = x1 + (x2 - x1) * u, ye = y1 + (y2 - y1) * u; c.quadraticCurveTo((x1 + xe) / 2 + nx * (D + v * (o ? -2 : 2)), (y1 + ye) / 2 + ny * (D + v * (o ? -2 : 2)), xe + nx * D, ye + ny * D); c.stroke(); }
    }
    P.forEach(([x, y, q], i) => {
      const u = piir(0, 1, f - i + .4), e = 1 - (1 - u) ** 3, ots = !i ? OTS[0] : i === n - 1 ? OTS[1] : null, lyyk = samm < 0 ? 0 : Math.max(0, 1 - Math.abs(samm - i) * 2.4), s = R * (.5 + .5 * e) * (1 + lyyk * .07) * (hiir === `${i}` ? 1.06 : 1); if (!u) return; c.globalAlpha = e; hele(x, y, s * (ots ? 2.1 : 1.7), ots || '#c79bff', (ots ? .36 : .14) * e + lyyk * .25); c.globalAlpha = e; KOHAD.push([x, y, R * 1.1, q[0], q[1], i]);
      if (q[0] === 'b') plaat(q, x, y, s * .84, q0 ? 0 : t + i * 900, e); else { if (ots) { c.strokeStyle = ots; c.lineWidth = m ? 3 : 6; c.beginPath(); c.arc(x, y, s + (m ? 3 : 7), 0, 7); c.stroke(); } pillimark(pill(q[1]), x, y, s * (ots ? .96 : .86), q0 ? 0 : t + i * 300); }
      const L = mahutaRead(nimi(q), rw - (m ? 6 : 16), k, 800, 2); L.forEach((l, j) => silt(l, x, y + R + k * (1.3 + j * 1.04), { k, p: 800, v: ots ? '#ffe9c4' : '#fff', s: '#1b0f33', l: m ? 4 : 5 })); const aeg = q[0] === 'b' && kunas(koos(N[i - 1][1], q[1], N[i + 1][1])); if (aeg) silt(aeg, x, y + R + k * (1.3 + L.length * 1.04) - k * .1, { k: Math.max(11, k * .76), p: 600, v: '#d9c8ee', s: '#1b0f33', l: 3 }); c.globalAlpha = 1;
    });
    if (samm >= 0) { const i = Math.floor(samm), u = samm - i, [x1, y1] = P[i], [x2, y2] = P[i + 1]; hele(x1 + (x2 - x1) * u, y1 + (y2 - y1) * u, R * .5, '#fff0c9', .7 * Math.sin(u * Math.PI)); }
    if (f < n * 1.9 + 2) L?.uuesti();
  }
  const OTS = ['#ff9a5c', '#7cc4ff'], tabab = (x, y) => KOHAD.findLast(q => Math.hypot(x - q[0], y - q[1]) < q[2]);
  /** Pildil: otsa muusik avab oma välja, teine muusik saab teiseks muusikuks, bänd avab oma lehe. */
  function klops(x, y) { const q = tabab(x, y); if (!q) return; if (q[3] === 'b') location.href = `../muusikud/en.html#${encodeURIComponent(B[q[4]][0])}`; else if (q[4] === a || q[4] === b) { leheKoht(1); $(q[4] === a ? 'esimene' : 'teine').focus(); } else vali(a, q[4]); }
  function naita() {
    TEED = otsiTeed(); valik1 = 0; kaugel = TEED.length ? (TEED[0].length - 1) / 2 : 1; kirjuta[0](I[a][0]); kirjuta[1](I[b][0]); tee();
  }
  function tee() { RADA = TEED[valik1] || []; hetk = performance.now(); paneel(); L?.uuesti(); }
  function paneel() {
    const n = (RADA.length - 1) / 2, mitu = TEED.length, J = []; for (const d of KAUGUS.values()) J[d] = (J[d] || 0) + 1;
    const pea = !RADA.length ? 'No band links them' : n === 1 ? 'They have played in the same band' : `They are linked through ${n} bands`, jutt = !RADA.length ? 'This is what the current data shows.' : n === 1 ? '' : n === 2 ? 'There is 1 musician in between.' : `There are ${n - 1} musicians in between.`;
    const lahedal = [...KAUGUS].filter(q => q[1] === kaugel && q[0] !== b).map(q => q[0]).sort((p, q) => TUNTUS(q) - TUNTUS(p)).slice(0, 10);
    sisuks(`<h2>${pea}</h2>${jutt ? `<p>${jutt}</p>` : ''}${RADA.length ? `<ol class="loorida ahel">${Array.from({ length: n }, (_, i) => { const q = koos(RADA[i * 2][1], RADA[i * 2 + 1][1], RADA[i * 2 + 2][1]), aeg = kunas(q); return `<li>${link(RADA[i * 2])} and ${link(RADA[i * 2 + 2])} have both played in ${link(RADA[i * 2 + 1])}.${aeg ? `<small>${aeg[0].toUpperCase()}${aeg.slice(1)}</small>` : ''}</li>`; }).join('')}</ol>` : ''}`
      + (mitu > 1 ? `<div class="teistmoodi"><button type="button" class="nupp vaikne" data-t="tee">${n === 1 ? 'Show another band' : 'Show another way'}</button><span>${mitu > 199 ? 'There are many equally short ways.' : n === 1 ? `They share ${mitu} bands.` : `There are ${mitu} equally short ways.`}</span></div>` : '')
      + (J.length > 2 ? `<h2>How far are the other musicians?</h2><p>Bands connect ${esc(I[a][0])} to ${nf(KAUGUS.size - 1)} musicians. Press a row and choose someone.</p>${tulbaread(J.slice(1).map((v, i) => [v, i ? `Through ${i + 1} bands` : 'In the same band', nf(v), `${i + 1}`]), 'x', `${kaugel}`)}${lahedal.length ? valik('m', lahedal.map(i => [i, esc(I[i][0])]), '', 'Musicians at this distance') : ''}` : '')
      + `<div class="lingid"><a href="../muusikud/en.html#${encodeURIComponent(I[a][0])}">Which bands has ${esc(I[a][0])} played in?</a></div>`); L?.nimi(`${I[a][0]}, ${I[b][0]}. ${pea}. ${jutt}`);
  }
  const vali = (x, y) => { if (x === y) return; a = x; b = y; ajalukku('#' + encodeURIComponent(`${I[a][0]}|${I[b][0]}`)); naita(); document.querySelector('.sisu').scrollTop = 0; }, algus = () => { [a, b] = VAIKIMISI; naita(); };
  const juhu = () => { for (let i = 0; i < 60; i++) { const x = HEAD[Math.random() * HEAD.length | 0], y = HEAD[Math.random() * HEAD.length | 0], d = teed(x).get(y); if (x !== y && d > 1 && d < 7) return vali(x, y); } };
  const vota = i => k => { const n = OMA.get(k.t); if (i) vali(n === a ? b : a, n); else vali(n, n === b ? a : b); }, kirjuta = ['esimene', 'teine'].map((n, i) => otsing($(n), $(`vasted${i + 1}`), otsi, vota(i)));
  // Kui väli jääb tühjaks või nimi pooleli, tuleb valitud muusik tagasi
  ['esimene', 'teine'].forEach((n, i) => $(n).addEventListener('blur', () => setTimeout(() => { if (document.activeElement !== $(n) && ($(`vasted${i + 1}`).hidden || !$(`vasted${i + 1}`).querySelector('[data-i]'))) kirjuta[i](I[i ? b : a][0]); }, 250)));
  const L = lava(joonista, { klops }); L.C.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; const o = L.C.getBoundingClientRect(), q = tabab(e.clientX - o.left, e.clientY - o.top), uus = !q ? null : q.length > 5 ? `${q[5]}` : q[4]; if (uus !== hiir) { hiir = uus; L.osutab(!!q); L.uuesti(); } });
  $('juhupaar').addEventListener('click', juhu); info.addEventListener('click', e => { const q = e.target.closest('[data-t],[data-x],[data-m]')?.dataset; if (!q) return; if (q.t) { valik1 = (valik1 + 1) % TEED.length; tee(); } else if (q.x) { kaugel = +q.x; paneel(); } else vali(a, +q.m); });
  ajalugu.algus = algus; ajalugu.taasta = h => { if (!h) { algus(); return true; } const [x, y] = h.split('|').map(n => OMA.get(n)); if (x === undefined) return false; a = x; b = y !== undefined && y !== a ? y : VAIKIMISI.find(i => i !== a); naita(); return true; };
  const h = kohaTunnus(location.hash); if (!h || !ajalugu.taasta(h)) algus();
})();
