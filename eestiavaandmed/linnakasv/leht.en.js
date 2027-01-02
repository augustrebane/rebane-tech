// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Kuidas linn kasvas: iga maja ilmub kaardile aastal, mil ta valmis sai. Andmed: <linn>.bin (tooriistad/avaandmed/kodukaardid.py), tänavad kaustast ../tanavad/
(async () => {
  const info = $('info'); info.innerHTML = '<p class="ootab">Loading houses …</p>'; let LINNAD; try { LINNAD = await hangi('linnad.json'); } catch (e) { return viga(info, e); }
  /* maja: 6 baiti: x (2), y (2), aasta − 1800 (255 = aasta teadmata), küljepikkus meetrites */
  const VARU = new Map(), ALG = 1850, LOPP = 2026, VANUS = [[1900, '#ffe9c4', 'Before 1900'], [1940, '#ffae4a', '1900–1939'], [1970, '#ff6a4d', '1940–1969'], [1992, '#cf63d6', '1970–1991'], [2100, '#6cc6ff', '1992 and later']], ruhm = y => VANUS.findIndex(v => y < v[0]);
  const lae = l => { if (!VARU.has(l.id)) VARU.set(l.id, Promise.all([fetch(`${l.id}.bin`).then(r => { if (!r.ok) throw Error('majad'); return r.arrayBuffer(); }), hangi(`../tanavad/${l.id}.json`).catch(() => null)]).then(([b, T]) => {
    const B = new Uint8Array(b), M = []; for (let i = 0; i < B.length; i += 6) { const x = l.x + B[i] * 256 + B[i + 1], y = l.y + B[i + 2] * 256 + B[i + 3], a = B[i + 4]; M.push({ u: yhikuks(x, y), a: a === 255 ? 0 : a + 1800, s: B[i + 5] }); }
    const P = new Path2D(), S = new Path2D(), T2 = new Path2D(); for (const q of l.piir) { let x = 0, y = 0; for (let i = 0; i < q.length; i += 2) { const p = yhikuks(l.x + (x += q[i]) * 10, l.y + (y += q[i + 1]) * 10); i ? P.lineTo(...p) : P.moveTo(...p); } P.closePath(); } for (const q of T ? T.L : []) { let x = 0, y = 0; const t = q[0] ? S : T2; for (let i = 1; i < q.length; i += 2) { const p = yhikuks(T.x + (x += q[i]) * 5, T.y + (y += q[i + 1]) * 5); i > 1 ? t.lineTo(...p) : t.moveTo(...p); } }
    const A = M.filter(m => m.a), K = new Uint32Array(LOPP + 1); for (const m of A) K[Math.min(LOPP, m.a)]++; for (let i = 1; i <= LOPP; i++) K[i] += K[i - 1]; return { l, M, A, T: M.filter(m => !m.a), K, P, S, T2 };
  }).catch(e => { VARU.delete(l.id); throw e; })); return VARU.get(l.id); };
  let linn = LINNAD.find(l => l.id === 'tallinn'), D, aasta = 1960, siin = null, A0, kord = 0, hetk = -1e9; try { D = await lae(linn); } catch (e) { return viga(info, e); }
  const raamiks = () => { const [x0, y0, x1, y1] = linn.raam, [a, b] = [yhikuks(x0, y0), yhikuks(x1, y1)]; PIND.raam = [a[0], a[1], b[0], b[1]]; }; PIND.tervik = 'The whole town'; raamiks();
  const osa = y => D.K[y] / D.K[LOPP] * 100, kumnend = () => { const R = []; for (let y = 1850; y < LOPP; y += 10) R.push([y, D.K[Math.min(LOPP, y + 9)] - D.K[y - 1]]); return R; }, nimiOm = n => n;
  const tekst = y => { const p = osa(y); return [`${linn.n} in ${y}`, y >= LOPP ? 'The map shows every building standing today.' : `Of the buildings with a known year, ${p < 1 ? 'under 1' : nf(Math.round(p))}% were finished by then.`]; };
  function paiguta() {
    const r = vaba(), R = PIND.raam, s0 = Math.min((r.w - 16) / (R[2] - R[0]), (r.h - 16) / Math.abs(R[3] - R[1])), x0 = r.x + r.w / 2 - (R[0] + R[2]) / 2 * s0, y0 = r.y + r.h / 2 - (R[1] + R[3]) / 2 * s0; PIND.s = s0 * SUUM.z; PIND.x = x0 * SUUM.z + SUUM.x; PIND.y = y0 * SUUM.z + SUUM.y;
  }
  function joonista() {
    const m = MOB(), sara = rahulik.matches ? 0 : piir(0, 1, 1 - (performance.now() - hetk) / 900); paiguta(); if (sara > 0) A0?.L.uuesti();
    c.fillStyle = '#0d1236'; c.fillRect(0, 0, W, H); const mm = PIND.s * (yhikuks(linn.raam[0] + 1000, linn.raam[1])[0] - yhikuks(linn.raam[0], linn.raam[1])[0]) / 1000;
    kaardil(() => { c.fillStyle = '#171d4a'; c.fill(D.P); c.strokeStyle = 'rgba(160,174,230,.35)'; c.lineWidth = px(1); c.stroke(D.P); c.lineCap = c.lineJoin = 'round'; c.strokeStyle = 'rgba(140,154,214,.2)'; c.lineWidth = px(Math.max(.6, Math.min(3, mm * 6))); c.stroke(D.T2); c.strokeStyle = 'rgba(160,174,230,.34)'; c.lineWidth = px(Math.max(1, Math.min(5, mm * 10))); c.stroke(D.S); });
    const ruut2 = (L, v, suur = 1) => { c.fillStyle = v; c.beginPath(); for (const q of L) { const x = q.u[0] * PIND.s + PIND.x, y = q.u[1] * PIND.s + PIND.y; if (x < -20 || y < -20 || x > W + 20 || y > H + 20) continue; const k = Math.max(m ? 1.3 : 1.7, q.s * mm) * suur; c.rect(x - k / 2, y - k / 2, k, k); } c.fill(); };
    ruut2(D.T, 'rgba(128,140,196,.3)'); const G = VANUS.map(() => []), uued = []; for (const q of D.A) { if (q.a > aasta) break; G[ruhm(q.a)].push(q); if (q.a === aasta && aasta < LOPP) uued.push(q); } G.forEach((L, i) => ruut2(L, VANUS[i][1])); if (sara > 0) { ruut2(uued, `rgba(255,255,255,${sara * .32})`, 2.8); ruut2(uued, `rgba(255,255,255,${sara})`, 1.2); }
    KATE = []; if (siin) { const [x, y] = lestis(siin.x, siin.y); c.strokeStyle = '#fff'; c.lineWidth = 3; c.beginPath(); c.arc(x, y, m ? 9 : 12, 0, 7); c.stroke(); c.fillStyle = '#ff7f2f'; c.beginPath(); c.arc(x, y, m ? 5 : 7, 0, 7); c.fill(); }
  }
  A0 = ajalava({ min: ALG, max: LOPP, v: aasta, puhkab: ALG, nimi: 'Year', nupp: 'Watch the town grow', mangi: 11, tekst, silt: String, margid: [[1850, '1850'], [1900, '1900'], [1950, '1950'], [2000, '2000']], joonista, suum: true, muutus: y => { aasta = y; hetk = performance.now(); }, koht: k => {
    siin = null; if (!k) return null; const l = LINNAD.find(q => k.x > q.raam[0] - 1500 && k.x < q.raam[2] + 1500 && k.y > q.raam[1] - 1500 && k.y < q.raam[3] + 1500); if (!l) return ['This place is not in one of these towns', 'Choose a town from the list below.'];
    siin = k; if (l !== linn) { vaheta(l); return null; } return omamaja();
  } });
  $('alapealkiri').insertAdjacentHTML('afterend', `<select id="linnavalik" class="lehevalik" aria-label="Choose a town">${LINNAD.map(l => `<option value="${l.id}"${l === linn ? ' selected' : ''}>${l.n}</option>`).join('')}</select>`);
  /** Maja valitud aadressil: kui selle aasta on teada, ütleme selle ja läheme kaardil lähemale. */
  function omamaja() {
    if (!siin) return null; paiguta(); const [x, y] = lestis(siin.x, siin.y); if (SUUM.z < 2) SUUM.mine(3, x, y); const u = yhikuks(siin.x, siin.y), mm = (yhikuks(siin.x + 1000, siin.y)[0] - u[0]) / 1000; let b = null, d = 30; for (const q of D.M) { const e = Math.hypot(q.u[0] - u[0], q.u[1] - u[1]) / mm - q.s * .5; if (e < d) { d = e; b = q; } }
    return b?.a ? [b.a > 1800 ? `This building was finished in ${b.a}` : 'This building is over 200 years old', 'Drag the year and see what was already around it.'] : ['The year of this building is not known', 'Drag the year and watch the area grow.'];
  }
  async function vaheta(l) { const n = ++kord; try { const d = await lae(l); if (n !== kord) return; linn = l; D = d; raamiks(); if (siin) { SUUM.z = 1; SUUM.x = SUUM.y = 0; } else SUUM.mine(1); $('linnavalik').value = l.id; naita(); A0.ytle(siin ? omamaja() : null); A0.L.uuesti(); } catch (e) { if (n === kord) A0.ytle(['The buildings of this town could not be loaded', 'Check your internet connection and try again.']); } }
  function naita() {
    const K = kumnend(), suurim = Math.max(...K.map(k => k[1])), parim = K.find(k => k[1] === suurim), teada = Math.round(linn.teada / linn.maju * 100);
    info.innerHTML = `<h2>Colours</h2><ul class="varvivoti">${VANUS.map(v => `<li><i style="background:${v[1]}"></i>${v[2]}</li>`).join('')}<li><i style="background:#5d6796"></i>Year not known</li></ul>
<h2>When was most built?</h2><p class="selgus">Of the buildings in ${nimiOm(linn.n)} with a known year, most were finished in ${parim[0]}–${Math.min(LOPP, parim[0] + 9)}: ${nf(parim[1])}.</p>${seisuread([...K].filter(k => k[0] >= 1900).map(k => [k[1], `${k[0]}–${Math.min(LOPP, k[0] + 9)}`, nf(k[1]), k === parim]))}<p class="mut">The year is known for ${teada}% of the buildings. The others are grey on the map and not in these numbers.</p>`;
  }
  ajalugu.lisa.l = [() => linn.id === 'tallinn' ? '' : linn.id, v => { const l = LINNAD.find(q => q.id === (v || 'tallinn')); if (l && l !== linn) vaheta(l); }];
  $('linnavalik').addEventListener('change', e => { if (siin) A0.tyhjaks(); siin = null; vaheta(LINNAD.find(q => q.id === e.target.value)); });
  naita();
})();
