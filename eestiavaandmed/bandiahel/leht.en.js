// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Kaks muusikut ja lühim tee nende vahel: kõrvuti on need, kes on mänginud samas bändis. Andmed: ../muusikud/bandid.json (tooriistad/avaandmed/muusika.py)
(async () => {
  const info = $('info'); info.innerHTML = '<p class="ootab">Loading …</p>'; let I, B, P0; try { ({ i: I, b: B, p: P0 } = await hangi('../muusikud/bandid.json')); } catch (e) { return viga(info, e); }
  const KUS = I.map(() => []); B.forEach((b, i) => b[4].forEach(m => KUS[m[0]].push(i))); const OMA = new Map(I.map((r, i) => [r[0], i]).filter(q => KUS[q[1]].length)), TUNTUS = i => KUS[i].length * 2 + I[i][1].length, KOIK = [...OMA.values()].sort((a, b) => TUNTUS(b) - TUNTUS(a));
  /** Laiutiotsing muusikust `a`: iga muusiku juures, kelle ja mis bändi kaudu temani jõuti. */
  function teed(a) { const E = new Map([[a, null]]), K = new Map([[a, 0]]), nahtud = new Set(); let L = [a]; while (L.length) { const U = []; for (const i of L) for (const b of KUS[i]) { if (nahtud.has(b)) continue; nahtud.add(b); for (const [j] of B[b][4]) if (!E.has(j)) { E.set(j, [i, b]); K.set(j, K.get(i) + 1); U.push(j); } } L = U; } return [E, K]; }
  // Juhusliku paari jaoks: muusikud, kes on suures võrgus ja kellel on ka oma plaat või mitu bändi
  const SUUR = (() => { let p = []; for (const a of KOIK.slice(0, 5)) { const L = [...teed(a)[1].keys()]; if (L.length > p.length) p = L; } return p; })(), HEAD = SUUR.filter(i => KUS[i].length > 1 && I[i][1].length || I[i][1].length > 2), VAIKIMISI = ['Tõnis Mägi', 'Jaagup Kreem'].map(n => OMA.get(n));
  let [a, b] = VAIKIMISI, RADA = [], hetk = 0, L, kirjuta2, mine;
  const ots = document.createElement('div'); ots.innerHTML = '<label class="silt2" for="teine">Second musician</label><div class="otsi kohaotsi" role="search"><input id="teine" type="text" placeholder="Search for the second musician" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="search" data-koht="ei" role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="vasted2"><ul id="vasted2" class="vasted" role="listbox" aria-label="Results" hidden></ul></div><div class="kiibid"><button type="button" data-t="juhu">Random pair</button></div>'; info.before(ots);
  const otsi = q => leiaNimed(q, OTSI, k => k.t).map(k => ({ t: k.t, pikk: k.a })), OTSI = KOIK.map(i => ({ t: I[i][0], a: KUS[i].slice(0, 3).map(k => B[k][0]).join(', ') }));
  /** Ahel: [['i', muusik], ['b', bänd], ['i', muusik] …] */
  function otsiRada() { const [E] = teed(a), R = []; if (!E.has(b)) return []; let n = b; while (n !== a) { const [e, s] = E.get(n); R.unshift(['b', s], ['i', n]); n = e; } return [['i', a], ...R]; }
  const nimi = ([k, n]) => k === 'b' ? B[n][0] : I[n][0], link = ([k, n]) => `<a href="../muusikud/en.html#${encodeURIComponent(nimi([k, n]))}">${esc(nimi([k, n]))}</a>`;
  // Muusiku pill: see, mis on tal kõige rohkemates bändides
  const pill = i => { const C = {}; for (const b of KUS[i]) for (const m of B[b][4]) if (m[0] === i) for (const p of m[1]) C[P0[p]] = (C[P0[p]] || 0) + 1; return Object.entries(C).sort((x, y) => y[1] - x[1])[0]?.[0]; };
  /** Bänd laval: ümbris, mille tagant tuleb pöörlev plaat välja. u 0–1: kui palju on plaat väljas */
  function plaat(q, x, y, s, t, u) { const b = B[q[1]], k = b[3].at(-1), v = ymbris(b[0]); vinyyl(x + s * .62 * u, y, s * .86, t / 1500, v[0], v[2]); kandja('v', x - s * (.86 + .3 * u), y - s * .86, s * 1.72, k ? k[1] : b[0], k ? b[0] : '', t); }
  function joonista(t) {
    const m = MOB(), r = vaba(), q0 = rahulik.matches; saal(t); const katki = !RADA.length, N = katki ? [['i', a], ['i', b]] : RADA, n = N.length, vr = Math.min(n, m ? n <= 3 ? 3 : n <= 8 ? 4 : 5 : n <= 7 ? n : n <= 12 ? 4 : 5), ridu = Math.ceil(n / vr), yla = m ? 0 : r.h * .06, all = m ? 0 : r.h * .14, rw = r.w / vr, rh = Math.min((r.h - yla - all) / ridu, m ? 140 : 380), y0 = r.y + yla + (r.h - yla - all - rh * ridu) / 2, k = m ? vr > 4 ? 11.5 : 12.5 : piir(16, 23, rw / 9), R = Math.min(rw * (m ? .31 : .34), (rh - k * 2.6) * .44, m ? 38 : 104);
    if (!m) publik(t, H - 8, piir(26, 42, W / 42));
    const laine = (i, t) => q0 || m ? 0 : Math.sin(t / 1100 + i * 1.7) * 7, P = N.map((q, i) => { const e = Math.floor(i / vr), j = e % 2 ? vr - 1 - i % vr : i % vr, reas = e === ridu - 1 && !e ? n : vr; return [r.x + (r.w - reas * rw) / 2 + (j + .5) * rw, y0 + e * rh + R + (rh - R * 2 - k * 2.4) / 2 + (ridu === 1 && n > 3 ? (i % 2 ? -1 : 1) * Math.min(rh * .1, m ? 10 : 46) : 0) + laine(i, t), q]; }), f = q0 ? n : (performance.now() - hetk) / 330;
    // Ühendus on pillikeel: see võngub, kui helendav punkt sellest üle käib
    const samm = !katki && f > n && !q0 ? (t / 620) % (n - 1) : -1; c.lineCap = 'round';
    for (let i = 0; i < n - 1; i++) {
      const u = piir(0, 1, f - i - .4); if (!u) break; const [x1, y1] = P[i], [x2, y2] = P[i + 1], d = Math.hypot(x2 - x1, y2 - y1) || 1, nx = -(y2 - y1) / d, ny = (x2 - x1) / d; if (katki) { c.strokeStyle = 'rgba(255,255,255,.3)'; c.lineWidth = m ? 3 : 5; c.setLineDash([2, 12]); c.beginPath(); c.moveTo(x1, y1); c.lineTo(x1 + (x2 - x1) * u, y1 + (y2 - y1) * u); c.stroke(); c.setLineDash([]); continue; }
      const hoog = samm < 0 ? 0 : Math.max(0, 1 - ((samm - i + n - 1) % (n - 1)) / 1.9), v = Math.sin(t / 26) * hoog * (m ? 3 : 8); for (const [o, w, l] of [[0, '#ffd9a0', m ? 2.4 : 4], [1, 'rgba(255,181,107,.5)', m ? 1.4 : 2.2], [-1, 'rgba(255,181,107,.5)', m ? 1.4 : 2.2]]) { const D = o * (m ? 5 : 11); c.strokeStyle = w; c.lineWidth = l; c.beginPath(); c.moveTo(x1 + nx * D, y1 + ny * D); const xe = x1 + (x2 - x1) * u, ye = y1 + (y2 - y1) * u; c.quadraticCurveTo((x1 + xe) / 2 + nx * (D + v * (o ? -2 : 2)), (y1 + ye) / 2 + ny * (D + v * (o ? -2 : 2)), xe + nx * D, ye + ny * D); c.stroke(); }
    }
    P.forEach(([x, y, q], i) => {
      const u = piir(0, 1, f - i + .4), e = 1 - (1 - u) ** 3, on = !i || i === n - 1, lyyk = samm < 0 ? 0 : Math.max(0, 1 - Math.abs(samm - i) * 2.4), s = R * (.5 + .5 * e) * (1 + lyyk * .07); if (!u) return; c.globalAlpha = e; hele(x, y, s * (on ? 2.1 : 1.7), on ? '#ffcf8a' : '#c79bff', (on ? .36 : .14) * e + lyyk * .25); c.globalAlpha = e;
      if (q[0] === 'b') plaat(q, x, y, s * .84, q0 ? 0 : t + i * 900, e); else { if (on) { c.strokeStyle = '#ffd9a0'; c.lineWidth = m ? 2 : 4; c.beginPath(); c.arc(x, y, s + (m ? 3 : 7), 0, 7); c.stroke(); } pillimark(pill(q[1]), x, y, s * (on ? .96 : .86), q0 ? 0 : t + i * 300); }
      mahutaRead(nimi(q), rw - (m ? 6 : 16), k, 800, 2).forEach((l, j) => silt(l, x, y + R + k * (1.3 + j * 1.04), { k, p: 800, v: on ? '#ffe3ae' : '#fff', s: '#1b0f33', l: m ? 4 : 5 })); c.globalAlpha = 1;
    });
    if (samm >= 0) { const i = Math.floor(samm), u = samm - i, [x1, y1] = P[i], [x2, y2] = P[i + 1]; hele(x1 + (x2 - x1) * u, y1 + (y2 - y1) * u, R * .5, '#fff0c9', .7 * Math.sin(u * Math.PI)); }
    if (f < n + 1) L?.uuesti();
  }
  function naita() {
    RADA = otsiRada(); hetk = performance.now(); const n = (RADA.length - 1) / 2, samm = i => B[RADA[i * 2 + 1][1]]; kirjuta2(I[b][0]);
    $('pealkiri').textContent = `${I[a][0]} and ${I[b][0]}`; $('alapealkiri').textContent = a === b ? 'This is the same musician. Pick another one.' : !RADA.length ? 'According to the data, no band connects them.' : n === 1 ? `They have played in the same band: ${nimi(RADA[1])}.` : `They are linked through ${n} bands, with ${n - 1} ${n === 2 ? 'musician' : 'musicians'} in between.`;
    const K = teed(a)[1], J = []; for (const d of K.values()) J[d] = (J[d] || 0) + 1;
    sisuks(`${RADA.length > 1 ? `<h2>How are they connected?</h2><ol class="loorida ahel">${Array.from({ length: n }, (_, i) => `<li>${link(RADA[i * 2])} and ${link(RADA[i * 2 + 2])} have both played in ${link(RADA[i * 2 + 1])}.</li>`).join('')}</ol><p class="mut">They may not have been in the band at the same time.</p>` : ''}${J.length > 2 ? `<h2>How far are the other musicians?</h2><p>Bands connect ${esc(I[a][0])} to ${nf(K.size - 1)} musicians.</p>${tulbaread(J.slice(1).map((v, i) => [v, i ? `Through ${i + 1} bands` : 'In the same band', nf(v), `${i}`]), 'x')}` : ''}<div class="lingid"><a href="../muusikud/en.html#${encodeURIComponent(I[a][0])}">Which bands has ${esc(I[a][0])} played in?</a></div>`); L?.nimi(`${$('pealkiri').textContent}. ${$('alapealkiri').textContent}`); L?.uuesti();
  }
  const ava = v => { const [x, y] = v.split('|').map(n => OMA.get(n)); if (x === undefined) return false; a = x; if (y !== undefined) b = y; if (b === a) b = VAIKIMISI.find(i => i !== a); naita(); return I[a][0]; }, seo = () => mine(`${I[a][0]}|${I[b][0]}`), juhu = () => { for (let i = 0; i < 60; i++) { const x = HEAD[Math.random() * HEAD.length | 0], y = HEAD[Math.random() * HEAD.length | 0], d = teed(x)[1].get(y); if (x !== y && d > 1 && d < 7) { a = x; b = y; break; } } seo(); };
  L = lava(joonista, {}); kirjuta2 = otsing($('teine'), $('vasted2'), otsi, k => { const n = OMA.get(k.t); if (n === a) a = b; b = n; seo(); }); mine = nimeotsing({ otsi: q => otsi(q).map(k => ({ ...k, v: `${k.t}|${k.t === I[b][0] ? I[a][0] : I[b][0]}` })), ava, algus: () => { [a, b] = VAIKIMISI; naita(); } });
  ots.addEventListener('click', e => { if (e.target.closest('[data-t]')) juhu(); });
})();
