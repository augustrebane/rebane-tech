// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Ametite keskmine brutotunnitasu, iga latern on üks amet. Fail ametid.json (tooriistad/avaandmed/raha.py)
let T, KUNI, i = 0, riba, L; const TUNDE = 168;
const lyhike = n => n.replace('Cleaners and helpers in offices, hotels and other establishments', 'Cleaners').replace(/ not elsewhere classified$/, ' (other)').replace(/^Nursing professionals$/, 'Nurses').replace('Information and communications technology', 'IT'), nimi = q => lyhike(q[5]);
const TUNTUD = { 'Gümnaasiumiõpetajad': 'Teacher', 'Õenduse tippspetsialistid': 'Nurse', Veoautojuhid: 'Lorry driver', 'Poemüüjad': 'Shop assistant', Kokad: 'Cook', Politseinikud: 'Police officer' }, euro = v => Number(v).toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
function naita() {
  const q = T[i], n = T.length, a = piir(0, n - 5, i - 2); $('pealkiri').textContent = `${nimi(q)}: ${euro(q[1])} euros an hour`; $('alapealkiri').textContent = `Average hourly pay before taxes in October ${KUNI}. ${i} occupations earned less and ${n - 1 - i} earned more.`;
  sisuks(`<label class="ametivalik">Find an occupation<select id="amet">${VALIK}</select></label>${valik('a', Object.keys(TUNTUD).map(k => [T.findIndex(q => q[0] === k), TUNTUD[k]]).filter(q => q[0] >= 0), i, 'Well-known occupations')}<h2>${nimi(q)}</h2>${faktid([...(q[2] ? [['Men', `${euro(q[2])} € an hour`]] : []), ...(q[3] ? [['Women', `${euro(q[3])} € an hour`]] : []), ...(q[4] ? [['Employees in Estonia', nf(q[4])]] : []), [`For ${TUNDE} hours of work (our calculation)`, `${nf(Math.round(q[1] * TUNDE))} €`]])}<h2>Almost the same hourly pay</h2>${tulbaread(T.slice(a, a + 5).map((q, j) => [q[1], nimi(q), `${euro(q[1])} €`, a + j]).reverse(), 'a', i)}`);
  $('amet').value = i; L?.nimi(`${n} lanterns, each lantern is one occupation. ${nimi(q)}: ${euro(q[1])} euros an hour.`); L?.uuesti();
}
let VALIK, PILT, B, eelmine; const S = {};
/** Latern (x, y) ümber, kõrgus 2R. */
function latern(x, y, R, a, b, serv) { const G = c.createLinearGradient(0, y - R, 0, y + R); G.addColorStop(0, a); G.addColorStop(1, b); c.fillStyle = G; c.beginPath(); c.moveTo(x - R * .5, y + R); c.lineTo(x + R * .5, y + R); c.quadraticCurveTo(x + R * 1.15, y - R * .1, x + R * .62, y - R * .86); c.quadraticCurveTo(x, y - R * 1.2, x - R * .62, y - R * .86); c.quadraticCurveTo(x - R * 1.15, y - R * .1, x - R * .5, y + R); c.fill(); if (serv) { c.strokeStyle = '#fff'; c.lineWidth = serv; c.stroke(); } }
/** Üks latern koos kumaga valmis pildina: neid on lõuendil sadu. */
function pilt() { const p = document.createElement('canvas'), vana = c; p.width = p.height = 184; c = p.getContext('2d'); hele(92, 92, 92, '#ff9d4a', .32); latern(92, 92, 40, '#e8803a', '#ffdf9a'); c = vana; return p; }
const LO = Math.log(4.9), LI = () => Math.log(Math.max(34, T.at(-1)[1] * 1.06)), korgus = (v, r) => r.y + r.h * (1 - (Math.log(v) - LO) / (LI() - LO) * .95 - .03);
/** Laternate kohad: kõrgus on tunnitasu, kõrvuti nii, et need ei kattu. Suuremad saavad koha enne. */
function paiguta(r) {
  const m = MOB(), sz = m ? Math.min(1.1, r.h / 320) : piir(.8, 1.5, r.h / 752), s0 = (m ? 1.8 : 4.6) * sz, cx = r.x + r.w / 2 + (m ? 10 : 16), P = [], pos = [];
  for (const j of T.map((_, j) => j).sort((a, b) => (T[b][4] || 0) - (T[a][4] || 0))) {
    const R = s0 + Math.sqrt(T[j][4] || 60) * (m ? .05 : .12) * sz, y = korgus(T[j][1], r), vahe = (m ? .9 : 3.6) * sz, lahedal = pos.filter(p => Math.abs(p[1] - y) < p[2] + R + vahe); let b = cx;
    for (let k = 0; k < 400; k++) { const x = cx + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * (m ? 1.8 : 4.4) * sz + ((j * 37) % 9 - 4) * (m ? .7 : 3) * sz; if (x - R > r.x && x + R < r.x + r.w && !lahedal.some(p => (p[0] - x) ** 2 + (p[1] - y) ** 2 < (p[2] + R + vahe) ** 2)) { b = x; break; } }
    pos.push(P[j] = [b, y, R]);
  }
  return P;
}
function joonista(t) {
  const m = MOB(), r = vaba(); taevas(t, ['#070b26', '#1a1d4d', '#4a3a72']); if (!T) return;
  // paneeli lohistamise ajal ainult venitame, uued kohad arvutame siis, kui suurus enam ei muutu
  const votme = [W, H, r.x, r.y, r.w, r.h].map(Math.round).join(); if (!B || B.k !== votme && votme === eelmine) B = { k: votme, r, P: paiguta(r) }; else if (B.k !== votme) L.uuesti(); eelmine = votme;
  const X = x => r.x + (x - B.r.x) / B.r.w * r.w, Y = y => r.y + (y - B.r.y) / B.r.h * r.h, uu = rahulik.matches ? 0 : 1, yb = korgus(4.9, r) + (m ? 6 : 20); B.X = X; B.Y = Y;
  c.fillStyle = '#12163a'; c.beginPath(); c.moveTo(0, H); for (let x = 0; x <= W + 20; x += 20) c.lineTo(x, yb + Math.sin(x / 170) * (m ? 3 : 9) + Math.sin(x / 61) * (m ? 1 : 3)); c.lineTo(W, H); c.fill();
  for (const v of [5, 7, 10, 15, 20, 30]) { const y = korgus(v, r); c.strokeStyle = 'rgba(223,230,245,.13)'; c.lineWidth = 1; c.beginPath(); c.moveTo(r.x + (m ? 34 : 62), y); c.lineTo(r.x + r.w, y); c.stroke(); silt(`${v} €`, r.x + (m ? 0 : 4), y + 4, { k: m ? 13 : 16, p: 600, j: 'left', v: '#cdd6f5', s: '#141842', l: 3 }); }
  PILT ||= pilt(); B.P.forEach((p, j) => { if (j === i) return; const x = X(p[0]) + uu * Math.sin(t / 2600 + j) * (m ? .4 : 1), y = Y(p[1]) + uu * Math.sin(t / 2100 + j * 1.7) * (m ? .5 : 1.3), d = p[2] * 2.3; c.drawImage(PILT, x - d, y - d, 2 * d, 2 * d); });
  const p = B.P[i], x = lahene(S, 'x', X(p[0]), .18), y = lahene(S, 'y', Y(p[1]), .18), R = Math.max(p[2] * 1.25, m ? 8 : 16); hele(x, y, R * 4.2, '#ffc27a', .95); latern(x, y, R, '#ffb06a', '#fff6d8', m ? 1.6 : 2.6);
  let n = nimi(T[i]); const k = m ? 16 : 24; while (laius(n, k, 800) > r.w - (m ? 30 : 80) && n.length > 12) n = n.slice(0, -2).replace(/[ ,.…]+$/, '') + '…'; const w = laius(n, k, 800) / 2 + 6, ul = y - R * 1.4 - k * 1.4 > r.y;
  silt(n, piir(r.x + w + (m ? 34 : 60), r.x + r.w - w, x), ul ? y - R * 1.4 - (m ? 4 : 8) : y + R * 1.5 + k, { k, p: 800, s: '#2a1c40', l: m ? 5 : 7 });
}
(async () => {
  $('info').innerHTML = '<p class="ootab">Loading …</p>'; let a; try { a = await andmed('ametid'); } catch (e) { return viga($('info'), e); }
  T = a.read; KUNI = a.kuni; i = Math.max(0, T.findIndex(q => q[0] === Object.keys(TUNTUD)[0])); VALIK = T.map((q, j) => [nimi(q), j]).sort((a, b) => a[0].localeCompare(b[0], 'en')).map(([n, j]) => `<option value="${j}">${n}</option>`).join('');
  $('seis').textContent = `The latest survey is from ${KUNI}, so pay is different now.`;
  const mis = (x, y) => { let b = 900, k = -1; B?.P.forEach((p, j) => { const d = (B.X(p[0]) - x) ** 2 + (B.Y(p[1]) - y) ** 2; if (d < b) { b = d; k = j; } }); return k; };
  L = lava(joonista, { klops: (x, y) => { const k = mis(x, y); if (k >= 0) riba.sea(k); } }); L.C.addEventListener('pointermove', e => L.osutab(mis(e.clientX, e.clientY) >= 0));
  riba = ajariba({ min: 0, max: T.length - 1, v: i, nimi: 'Occupation by hourly pay', tekst: v => nimi(T[v]), margid: [[0, Math.round(T[0][1])], ...[8, 10, 15].map(v => [T.findIndex(q => q[1] >= v), v])].map(([j, v]) => [j, `${v} €`]), mangi: 22, muutus: v => { i = v; naita(); } }); naita();
  $('info').onclick = e => { const b = e.target.closest('[data-a]'); if (b) riba.sea(+b.dataset.a); }; $('info').onchange = e => { if (e.target.id === 'amet') riba.sea(+e.target.value); };
})();
