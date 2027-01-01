// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Mitu Eesti palka saab keskmise palga teenija mujal Euroopas kätte. Palgad failist euroopapalk.json (tooriistad/avaandmed/maailm.py), riikide piirid failist ../eurovisioon/kaart.json
let P, A, VIGASED, BRUTO, MAAD, j, vaade = 'EUR', riik = 'FI', V = {}, L, riba;      // P: {EUR, PPS} → {riik: [palk aastas iga aasta kohta A]}, puuduv arv on null
const TOONID = [[.75, '#3a55b5'], [.95, '#6d8ade'], [1.05, '#dfe6ff'], [1.4, '#ffd5a8'], [1.8, '#ffa766'], [Infinity, '#e8702a']], varv = q => TOONID.find(a => q < a[0])[1], suhe = k => P[vaade][k]?.[j] && P[vaade][k][j] / P[vaade].EE[j];
const eurot = v => `€${nf(Math.round(v / 120) * 10)}`, suur = t => t[0].toUpperCase() + t.slice(1), SKAALA = `linear-gradient(90deg, ${TOONID.map((q, i) => `${q[1]} ${i / 6 * 100}% ${(i + 1) / 6 * 100}%`).join(', ')})`;

function naita() {
  const y = A[j], q = suhe(riik), os = vaade === 'PPS', kus = suur(RIIGIS[riik]), saab = os ? 'average take-home pay buys' : 'average take-home pay is', J = Object.keys(P[vaade]).filter(k => k !== 'EE' && suhe(k)).sort((a, b) => suhe(b) - suhe(a)), N = new Set([J[0], 'NO', 'DE', 'SE', 'FI', 'PL', 'LT', 'LV', J.at(-1), riik]);
  $('pealkiri').textContent = !q ? os && VIGASED.includes(riik) ? `${RIIGID[riik]}: the purchasing power figure is wrong in the source` : `${RIIGID[riik]}: no pay data for ${y}` : Math.abs(q - 1) < .05 ? `${kus} ${saab} about the same as in Estonia` : q > 1 ? `${kus} ${saab} ${k1(q)} times as much as in Estonia` : `${kus} ${saab} ${Math.round(100 - q * 100)}% less than in Estonia`;
  $('alapealkiri').textContent = os ? 'Prices are taken into account here. The number on the map shows how many times as much the pay buys as in Estonia.' : `In ${y} people on average pay took home about ${q ? `${eurot(P.EUR[riik][j])} a month ${RIIGIS[riik]} and about ` : ''}${eurot(P.EUR.EE[j])} a month in Estonia. The number on the map shows how many Estonian salaries that is.`;
  sisuks(`${valik('v', [['EUR', 'In euros'], ['PPS', 'What it buys']], vaade, 'What to compare')}<p class="kaardiskaala">less than in Estonia <i style="background:${SKAALA}"></i> more than in Estonia</p><h2>${os ? 'How much does average pay buy?' : 'How many Estonian salaries is average pay elsewhere?'} <small>In ${y}; 1 means the same as in Estonia</small></h2>${tulbaread(J.filter(k => N.has(k)).map(k => [suhe(k), `<em style="--c:${varv(suhe(k))}"></em>${RIIGID[k]}`, komakohaga(suhe(k), 2), k]), 'k', riik)}${vordleNupp(`riik=EE,${riik}`, `Estonia and ${RIIGID[riik]} side by side`)}<p class="mut">Eurostat works out average pay differently from Statistics Estonia: in ${A.at(-1)} Eurostat’s figure for Estonia was €${nf(BRUTO[0])} a month before tax and Statistics Estonia’s €${nf(BRUTO[1])}. That is why the pay here does not match other pages.${y < 2024 ? ' The method changed in 2024, so earlier years cannot be compared exactly with later ones.' : ''}${os && VIGASED.length ? ` We left Bulgaria out because its figure in the table appears to be wrong.` : ''} There is no data for the grey countries.</p>`);
  L.nimi(`Map of Europe: average pay after tax, ${y}. ${$('pealkiri').textContent}.`); L.uuesti();
}

/* Joonis */
function joonista() {
  const m = MOB(), r = vaba(); taevas(0, ['#0b1136', '#16205a', '#22307a']); if (!P) return;
  const [a, b, d, e] = m ? [-330, -700, 330, -70] : [-385, -735, 365, -55], s = m ? Math.max(r.w / (d - a), (r.h + 26) / (e - b)) : Math.min(r.w / (d - a), (H - 10) / (e - b)); V = { s, x: r.x + r.w / 2 - (a + d) / 2 * s, y: (m ? r.y + r.h / 2 + 6 : H / 2) - (b + e) / 2 * s };
  kihis([vaade, j, riik, W, H, V.x.toFixed(1), V.y.toFixed(1), s.toFixed(3)].join(), () => {
    c.save(); c.translate(V.x, V.y); c.scale(s, s); c.lineJoin = 'round'; for (const k in MAAD) { const q = suhe(k); c.fillStyle = k === 'EE' ? '#fff' : q ? varv(q) : '#333d78'; c.fill(MAAD[k].tee); c.lineWidth = .9 / s; c.strokeStyle = '#131a4b'; c.stroke(MAAD[k].tee); }
    for (const [k, v, l] of [['EE', '#e0621c', m ? 2.2 : 3], [riik, '#0b0f2d', m ? 4 : 6], [riik, '#fff', m ? 2 : 3]]) { c.lineWidth = l / s; c.strokeStyle = v; c.stroke(MAAD[k].tee); } c.restore();
    const X = k => V.x + MAAD[k].x * s, Y = k => V.y + MAAD[k].y * s, R = k => MAAD[k].r * s, kk = m ? 14 : 19;
    const lipik = (T, x, y) => { const w = laius(T, kk, 800) / 2 + 8; x = piir(r.x + w, r.x + r.w - w, x); y = Math.max(r.y + kk + (m ? 4 : 10), y); return { T, x, y, w, b: [x - w, y - kk * 1.02, x + w, y + kk * .42] }; };
    const ee = lipik('Estonia 1', X('EE') + R('EE') * .9 + laius('Estonia 1', kk, 800) / 2 + 8, Y('EE') + kk * .3), T = `${RIIGID[riik]} ${suhe(riik) ? komakohaga(suhe(riik), 2) : 'no data'}`, g = [[0, R(riik) > kk * 2.6 ? kk * .35 : -R(riik) * .55 - kk * .7], [-laius(T, kk, 800) / 2 - R(riik) - 10, kk * .4], [0, R(riik) * .6 + kk * 1.4]].map(([x, y]) => lipik(T, X(riik) + x, Y(riik) + y)).find((q, i) => i === 2 || vabaKoht([ee.b], q.b)), S = [ee.b, g.b], k = m ? 12 : 15;
    for (const n of Object.keys(P[vaade]).filter(n => n !== 'EE' && n !== riik && suhe(n)).sort((a, b) => MAAD[b].r - MAAD[a].r)) { const T = komakohaga(suhe(n)), w = laius(T, k, 800), x = X(n), y = Y(n), q = [x - w / 2 - 1, y - k * .5, x + w / 2 + 1, y + k * .5]; if (!mahub(n, x, y, w * (m ? .54 : .4), k * (m ? .42 : .3)) || x < r.x || m && y > r.y + r.h || !vabaKoht(S, q, 1)) continue; S.push(q); kiri(T, x, y + k * .36, k, suhe(n) < .75 ? '#fff' : '#141a45', 800); }
    for (const [q, v, f] of [[ee, '#e0621c', '#fff'], [g, '#fff', '#141a45']]) { kast(q.b[0], q.b[1], q.w * 2, kk * 1.44, kk * .5, v); kiri(q.T, q.x, q.y, kk, f, 800); }
  });
  silt(`${A[j]}`, m ? r.x + 4 : r.x + 20, r.y + (m ? 20 : 40), { k: m ? 20 : 34, j: 'left', p: 800, s: '#0b1136' });
}
/** Kas kast keskkohaga (x, y) on tervenisti riigi sees; w ja h on pool laiust ja kõrgust. */
const mahub = (k, x, y, w, h) => [[-1, -1], [0, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [0, 1], [1, 1]].every(([a, b]) => kujuSees(MAAD[k].K, (x + a * w - V.x) / V.s, (y + b * h - V.y) / V.s));
const kellel = (x, y) => Object.keys(P.EUR).find(k => k !== 'EE' && kujuSees(MAAD[k].K, (x - V.x) / V.s, (y - V.y) / V.s));
(async () => {
  $('info').innerHTML = '<p class="ootab">Loading …</p>'; let a, K; try { [a, K] = await Promise.all([andmed('euroopapalk'), hangi('../eurovisioon/kaart.json')]); } catch (e) { return viga($('info'), e); }
  MAAD = Object.fromEntries(K.map(([k, x, y, R]) => { const K = lahti(R), ala = q => Math.abs(q.reduce((s, p, i) => { const n = q[(i + 1) % q.length]; return s + p[0] * n[1] - n[0] * p[1]; }, 0)) / 2; return [{ EL: 'GR', UK: 'GB' }[k] || k, { x, y, K, tee: rada(K), r: Math.sqrt(Math.max(...K.map(ala))) * .85 }]; }));
  A = a.aastad; VIGASED = a.valja; BRUTO = a.bruto; j = A.length - 1; P = { EUR: {}, PPS: {} }; for (const [k, e, p] of a.read) { P.EUR[k] = e; P.PPS[k] = p; } const vali = k => { riik = k; naita(); };
  L = lava(joonista, { elav: false, suum: true, klops: (x, y) => { const k = kellel(x, y); if (k) vali(k); } }); L.C.addEventListener('pointermove', e => L.osutab(!!kellel(e.clientX, e.clientY)));
  riba = ajariba({ min: 0, max: j, v: j, nimi: 'Year', tekst: v => `${A[v]}`, margid: [[0, `${A[0]}`], [j, `${A[j]}`]], mangi: 1.4, muutus: v => { j = v; naita(); } }); naita();
  ajalugu.lisa.k = [() => riik, k => vali(k)]; $('info').onclick = e => { const b = e.target.closest('[data-v], [data-k]'); if (!b) return; if (b.dataset.k) return vali(b.dataset.k); vaade = b.dataset.v; naita(); };
})();
