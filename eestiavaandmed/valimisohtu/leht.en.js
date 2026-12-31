// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Kuidas osalus valimiste ajal kasvab: igal maakonnal on latern, mis tõuseb koos osalusega. Fail valimisohtu.json (tooriistad/avaandmed/valimine.py), rida on [aasta, { maakond, Tallinn, Tartu linn, FOREIGN, TOTAL: [[hääletanuid, % valijatest], …] }]; seisud on kuue eelhääletamise päeva õhtud ning valimispäev kell 12, 16 ja 20.
// 2027. aasta hääletamise ajal: praegu = [kellaaeg, hääletanuid, neist internetis, %], loetud = [loetud jaoskondi, jaoskondi kokku, kas e-hääled on loetud]
let D, aasta, S, i, kes = '', L, riba, moodu; const nait = {}, KOKKU = 'TOTAL', KOHAD = ['Harju maakond', 'Hiiu maakond', 'Ida-Viru maakond', 'Jõgeva maakond', 'Järva maakond', 'Lääne maakond', 'Lääne-Viru maakond', 'Põlva maakond', 'Pärnu maakond', 'Rapla maakond', 'Saare maakond', 'Tallinn', 'Tartu linn', 'Tartu maakond', 'Valga maakond', 'Viljandi maakond', 'Võru maakond'].map(k => [k, MAAKOND[k.replace(' maakond', '')] || (k === 'Tartu linn' ? 'Tartu city' : k)]).sort((a, b) => a[1].localeCompare(b[1], 'et'));
const SEISUD = ['Start of voting', 'Monday evening', 'Tuesday evening', 'Wednesday evening', 'Thursday evening', 'Friday evening', 'Saturday evening', 'Election day, 12:00', 'Election day, 16:00', 'Election day, 20:00'], tais = n => n === 'Harju County' ? 'Harju County without Tallinn' : n === 'Tartu County' ? 'Tartu County without Tartu city' : n;
const kell = t => { const [a, b] = new Date(t).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Tallinn' }).split(':'); return INGLISE ? `${a}:${b}` : `${+a}.${b}`; }, KAIB = () => Date.now() > Date.UTC(2027, 1, 28, 22) && Date.now() < Date.UTC(2027, 2, 9);
/** Kuni esimese õhtu seisu veel ei ole, on 2027. aasta kohta ainult koguarv. */
const taienda = d => { if (d.praegu && d.read[0][0] !== 2027) d.read.unshift([2027, Object.fromEntries([...KOHAD.map(q => q[0]), 'FOREIGN', KOKKU].map(k => [k, []]))]); return d; };
/** Seisud valitud aasta kohta: S.osa(k, j) on [hääletanuid, %]. Kui hääletamine käib, on lõpus ka praegune koguarv. */
function sea(y) { aasta = y; const A = D.read.find(q => q[0] === y)[1], n = A[KOKKU].length, lisa = y === 2027 && D.praegu && D.praegu[1] > (A[KOKKU].at(-1)?.[0] || 0) && n < 9; S = { kokku: n, n: n + (lisa ? 1 : 0), lisa, osa: (k, j) => lisa && j === n + 1 ? k === KOKKU ? [D.praegu[1], D.praegu[3]] : A[k]?.[n - 1] || [0, 0] : j ? A[k][j - 1] : [0, 0], nimi: j => lisa && j === n + 1 ? `Now, at ${kell(D.praegu[0])}` : SEISUD[j] }; i = S.n; }
const tekstid = j => { const [h, p] = S.osa(kes || KOKKU, j), n = kes && KOHAD.find(q => q[0] === kes)[1]; return [`${kymnendik(p)}% of voters ${aasta === 2027 ? 'have' : 'had'} voted`, `${n ? tais(n) : 'All of Estonia'}, ${aasta} Riigikogu election. ${S.nimi(j)}: ${nf(h)} people.`]; };
function naita() {
  [$('pealkiri').textContent, $('alapealkiri').textContent] = tekstid(i); const F = S.osa('FOREIGN', i), P = D.praegu, X = D.loetud;
  sisuks(`${D.read.length > 1 ? valik('y', D.read.map(q => [q[0], q[0]]), aasta, 'Election year') : ''}${aasta === 2027 ? `${P ? `<h2>Latest update <small>${INGLISE ? new Date(P[0]).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', timeZone: 'Europe/Tallinn' }) : new Date(P[0]).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', timeZone: 'Europe/Tallinn' })}, ${kell(P[0])}</small></h2>${faktid([['Voted', nf(P[1])], ['Of these, online', nf(P[2])], ...(X ? [['Polling stations where votes have been counted', `${nf(X[0])} / ${nf(X[1])}`], ['Online votes', X[2] ? 'counted' : 'not yet counted']] : [])])}` : ''}` : '<p><b>On 1–7 March 2027</b> you can watch turnout grow here. The figures will then update by themselves.</p>'}
    <h2>Turnout by county <small>${S.lisa && i === S.n ? S.nimi(S.kokku) : S.nimi(i)}. Share of eligible voters who have voted</small></h2>${tulbaread(KOHAD.map(([k, n]) => [S.osa(k, i)[1], tais(n), `${kymnendik(S.osa(k, i)[1])}%`, k]), 'k', kes, 100)}${i ? `<p class="mut">Among voters living abroad, ${kymnendik(F[1])}% had voted.</p>` : ''}`);
  L?.nimi(`Lanterns above the counties: the more people have voted, the higher the lantern. ${S.nimi(i)}. ${$('pealkiri').textContent}.`); L?.uuesti();
}

/* Joonis */
const mootmed = r => { const a = MOB() ? 30 : 56; return { a, s: (r.w - a) / KOHAD.length }; };
function joonista(t) {
  const m = MOB(), r = vaba(), { a, s } = mootmed(r), b = r.y + r.h - (m ? 6 : 16), lagi = 90, h = b - r.y - (m ? 40 : 76), y = v => b - h * v / lagi, x0 = r.x + a, l = Math.min(s * .74, m ? 17 : 42), k = l * 1.28; taevas(t, ['#080c26', '#1a1f55', '#5a3f6b']);
  for (const v of [0, 20, 40, 60, 80]) { c.strokeStyle = v ? 'rgba(223,232,255,.17)' : 'rgba(223,232,255,.5)'; c.lineWidth = 1; c.beginPath(); c.moveTo(x0, y(v)); c.lineTo(r.x + r.w, y(v)); c.stroke(); silt(`${v}%`, x0 - (m ? 4 : 10), y(v) + 4, { k: m ? 11.5 : 16, v: '#c3cdea', p: 600, j: 'right', l: 0 }); }
  const osa = q => { const siht = S.osa(q, i)[1], v = lahene(nait, q, siht, .12); if (Math.abs(v - siht) > .05) L.uuesti(); return v; }, T = osa(KOKKU); c.strokeStyle = 'rgba(255,255,255,.7)'; c.setLineDash([4, 5]); c.lineWidth = m ? 1.3 : 2; c.beginPath(); c.moveTo(x0, y(T)); c.lineTo(r.x + r.w, y(T)); c.stroke(); c.setLineDash([]);
  KOHAD.forEach(([q, n], j) => {
    const v = osa(q), x = x0 + s * (j + .5), on = q === kes, kaigub = Math.sin(t / 900 + j * 1.7) * (m ? 1 : 2.4), X = x + kaigub, Y = y(v) - k * .1; c.strokeStyle = on ? '#ff9a5c' : 'rgba(255,217,138,.45)'; c.lineWidth = on ? 2 : 1.1; c.beginPath(); c.moveTo(x, b); c.quadraticCurveTo(x - kaigub * 2, (b + Y) / 2, X, Y); c.stroke();
    hele(X, Y - k * .4, l * (on ? 2 : 1.5), on ? '#ff8a47' : '#ffc27a', on ? .6 : .35); const g = c.createLinearGradient(0, Y - k, 0, Y); g.addColorStop(0, on ? '#ff9a5c' : '#f7b45c'); g.addColorStop(1, on ? '#ffd0a6' : '#ffe9b8'); taida(g, () => { c.moveTo(X - l * .32, Y); c.quadraticCurveTo(X - l * .62, Y - k * .75, X - l * .3, Y - k); c.quadraticCurveTo(X, Y - k * 1.16, X + l * .3, Y - k); c.quadraticCurveTo(X + l * .62, Y - k * .75, X + l * .32, Y); }); kast(X - l * .32, Y - 1.5, l * .64, m ? 2.5 : 5, 1, '#7a4a34');
    // Nimi on nööri all; kui latern on veel madalal, siis laterna kohal
    const z = m ? 11.5 : 17; c.save(); c.translate(x + z * .36, y(v) > b - (m ? 92 : 140) ? Y - k - (m ? 8 : 14) : b - (m ? 7 : 12)); c.rotate(-Math.PI / 2); silt(n.replace(/ County$/, ''), 0, 0, { k: z, p: on ? 800 : 600, v: on ? '#ffc7a0' : '#fff', j: 'left', s: '#1c2055', l: m ? 3 : 4.5 }); c.restore();
  });
  silt(`${S.nimi(i)}, Estonia ${kymnendik(S.osa(KOKKU, i)[1])}%`, r.x + r.w / 2, r.y + (m ? 14 : 22), { k: m ? 14 : 22, p: 800 });
}
function liugur() {
  riba?.peata(); const e = document.createElement('div'); e.id = 'ajad'; e.className = ', times free'; $('ajad').replaceWith(e); const M = [[0, 'Start'], [6, 'Saturday'], [9, 'Sunday 20:00']].filter(q => q[0] <= S.kokku); if (S.n > M.at(-1)[0]) M.push([S.n, S.lisa ? 'Now' : ['', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', '', '12:00', '16:00'][S.n]]);
  riba = ajariba({ min: 0, max: S.n, v: i, nimi: 'Time', tekst: S.nimi, silt: () => '', margid: M, mangi: 1.1, muutus: v => { i = v; naita(); } });
}
(async () => {
  $('info').innerHTML = '<p class="ootab">Loading …</p>'; try { D = await andmed('valimisohtu'); } catch (e) { return viga($('info'), e); }
  sea(taienda(D).read[0][0]); const vali = k => { kes = k === kes ? '' : k; moodu(); naita(); };
  L = lava(joonista, { klops: (x, y) => { const r = vaba(), { a, s } = mootmed(r), j = Math.floor((x - r.x - a) / s); if (j >= 0 && j < KOHAD.length && y > r.y && y < r.y + r.h + 6) vali(KOHAD[j][0]); } }); L.osutab(true);
  $('info').onclick = e => { const b = e.target.closest('[data-k], [data-y]'); if (!b) return; if (b.dataset.k) return vali(b.dataset.k); if (+b.dataset.y !== aasta) { sea(+b.dataset.y); liugur(); moodu(); naita(); } }; liugur(); naita(); moodu = pysikorgus(() => Array.from({ length: S.n + 1 }, (_, j) => tekstid(j)));
  // Hääletamise ajal küsib avatud leht uued arvud ise, iga kolme minuti järel
  const uuenda = async () => { if (document.hidden || !KAIB()) return; delete malu.valimisohtu; let N; try { N = await andmed('valimisohtu'); } catch { return; } if (N.aeg === D.aeg && String(N.loetud) === String(D.loetud)) return; const lopus = i === S.n, koht = i; D = taienda(N); sea(D.read.some(q => q[0] === aasta) ? aasta : D.read[0][0]); if (!lopus) i = Math.min(koht, S.n); liugur(); moodu(); naita(); }; setInterval(uuenda, 18e4); document.addEventListener('visibilitychange', uuenda);
})();
