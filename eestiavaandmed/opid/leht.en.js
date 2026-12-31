// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Operatsioonil käimised rühmade järgi (sama inimene võib aastas olla arvus mitu korda). Fail opid.json (tooriistad/avaandmed/tervishoid.py)
let O, KUNI, KOKKU, ABORT, on = 0, L; const EEL = 2005, korda = v => `${nf(v)} times`;
// Rühma nimi andmetes: [nimi lehel, mida opereeriti, põhilise operatsiooni nimi, koht kehal (keskelt, ülevalt), kummal pool on silt]
const RYHM = {
  'Silmaoperatsioonid': ['Eyes', 'eye', 'Cataract surgery', .02, .066, 1], 'Seedetrakti ja põrna operatsioonid': ['Abdomen and digestion', 'abdominal', 'Hernia surgery', -.012, .345, -1], 'Luu- ja lihaskoe operatsioonid': ['Bones and joints', 'bone or joint', 'Joint replacement', .052, .735, 1],
  'Naha ja nahaaluskoe operatsioonid': ['Skin', 'skin', '', -.138, .33, -1], 'Naissuguorganite operatsioonid': ['Female genital organs', 'gynaecological', 'Uterus surgery', .018, .445, 1], 'Sünnitusabi operatsioonid': ['Childbirth', '', 'Caesarean section', -.03, .425, -1],
  'Hammaste, lõualuude, suu ja neelu operatsioonid': ['Mouth and throat', 'mouth or throat', 'Tonsil removal', -.006, .103, -1], 'Südame ja suurte torakaalveresoonte operatsioonid': ['Heart', 'heart', 'Coronary artery surgery', .03, .24, 1], 'Urotrakti, meessuguorganite ja retroperitoneaalruumi operatsioonid': ['Urinary tract and male genital organs', 'urinary tract or male genital', '', .004, .492, -1],
  'Kõrva-nina-kõrioperatsioonid': ['Ear, nose and larynx', 'ear, nose or larynx', 'Nose surgery', .047, .078, 1], 'Närvisüsteemi operatsioonid': ['Nerves and spine', 'nerve or spine', 'Brain and spinal cord surgery', 0, .165, -1], 'Perifeersete veresoonte ja lümfisüsteemi operatsioonid': ['Blood vessels', 'blood vessel', 'Vein surgery', -.052, .83, -1],
};
function naita() {
  const q = O[on]; $('pealkiri').textContent = q.mida ? `${q.mida[0].toUpperCase() + q.mida.slice(1)} surgery was done ${nf(q.v)} times` : `Surgery in childbirth was done ${nf(q.v)} times`; $('alapealkiri').textContent = `This is how many times people in Estonia had this kind of surgery in ${KUNI}. In ${EEL} it was ${nf(q.e)}.`;
  sisuks(`${q.osa ? `<h2>${q.osa[0]}</h2>${faktid([[`In ${KUNI}`, korda(q.osa[1])], [`In ${EEL}`, korda(q.osa[2])]])}${q.osa[0] === 'Uterus surgery' ? `<p class="mut">This includes abortions: ${nf(ABORT[1])} in ${EEL} and ${nf(ABORT[0])} in ${KUNI}.</p>` : ''}` : ''}<h2>Which kinds of surgery were most common? <small>Number of visits for surgery in ${KUNI}</small></h2><p class="mut">Pick a body part. In total, people had surgery ${nf(KOKKU[0])} times; in ${EEL} it was ${nf(KOKKU[1])}. The list shows ${O.length} groups; the total includes the rest.</p>${tulbaread(O.map((p, i) => [p.v, p.n, nf(p.v), i]), 'i', on)}`);
  L?.nimi(`A human body with ${O.length} circles. ${O.map(p => `${p.n}: ${nf(p.v)}`).join(', ')}.`); L?.uuesti();
}
const KEHA = [[0, .128], [.026, .128], [.026, .15], [.06, .168], [.108, .185], [.128, .225], [.137, .3], [.148, .37], [.158, .44], [.168, .485], [.16, .52], [.146, .515], [.138, .47], [.122, .4], [.108, .33], [.099, .262], [.093, .3], [.083, .37], [.09, .43], [.1, .49], [.099, .57], [.083, .68], [.074, .74], [.078, .8], [.063, .88], [.052, .945], [.066, .975], [.04, .985], [.026, .965], [.026, .9], [.022, .81], [.024, .735], [.014, .62], [.004, .52], [0, .515]];
let SILDID = [];
function kohad() { const r = vaba(), h = r.h * (MOB() ? 1 : .98), cx = r.x + r.w / 2, y = r.y + (r.h - h) / 2; return { r, h, cx, y, K: O.map((q, i) => ({ q, i, x: cx + q.x * h, y: y + q.y * h, r: Math.sqrt(q.v / O[0].v) * h * (MOB() ? .05 : .045) })) }; }
/** Mis rühm on selles kohas: sildid ees, siis lähim ring. */
function leia(x, y) { const s = SILDID.find(s => x > s[0] && x < s[2] && y > s[1] && y < s[3]); if (s) return s[4]; const [d, i] = kohad().K.map(k => [Math.hypot(k.x - x, k.y - y) - k.r, k.i]).sort((a, b) => a[0] - b[0])[0]; return d < 26 ? i : -1; }
function joonista(t) {
  const m = MOB(), G = c.createRadialGradient(W * .64, H * .45, 30, W * .64, H * .45, Math.max(W, H) * .7); G.addColorStop(0, '#15406b'); G.addColorStop(.6, '#0f2350'); G.addColorStop(1, '#0b0f2d'); c.fillStyle = G; c.fillRect(0, 0, W, H); if (!O) return; const { r, h, cx, y, K } = kohad(); hele(cx, y + h * .4, h * .6, '#4fb3ff', .22);
  const Z = [...KEHA, ...KEHA.slice(1, -1).reverse().map(([a, b]) => [-a, b])].map(([a, b]) => [cx + a * h, y + b * h]), keha = () => { c.beginPath(); Z.forEach((a, i) => { const b = Z[(i + 1) % Z.length], X = (a[0] + b[0]) / 2, Y = (a[1] + b[1]) / 2; if (i) c.quadraticCurveTo(a[0], a[1], X, Y); else c.moveTo(X, Y); }); c.quadraticCurveTo(Z[0][0], Z[0][1], (Z[0][0] + Z[1][0]) / 2, (Z[0][1] + Z[1][1]) / 2); c.closePath(); };
  const F = c.createLinearGradient(0, y, 0, y + h); F.addColorStop(0, 'rgba(150,214,255,.5)'); F.addColorStop(1, 'rgba(90,140,230,.28)'); for (const f of [() => { c.beginPath(); c.ellipse(cx, y + h * .072, h * .05, h * .064, 0, 0, 7); }, keha]) { f(); c.fillStyle = F; c.fill(); c.strokeStyle = 'rgba(190,232,255,.8)'; c.lineWidth = m ? 1.4 : 2.2; c.stroke(); }
  // Selgroog ja roided
  c.strokeStyle = 'rgba(214,240,255,.3)'; c.lineCap = 'round'; c.lineWidth = h * .008; for (let i = 0; i < 15; i++) { const yy = y + h * (.15 + i * .021); c.beginPath(); c.moveTo(cx - h * .009, yy); c.lineTo(cx + h * .009, yy); c.stroke(); } c.lineWidth = h * .0045; for (let i = 0; i < 6; i++) for (const k of [-1, 1]) { c.beginPath(); c.moveTo(cx + k * h * .012, y + h * (.195 + i * .022)); c.quadraticCurveTo(cx + k * h * .085, y + h * (.18 + i * .022), cx + k * h * (.072 - i * .002), y + h * (.225 + i * .024)); c.stroke(); }
  for (const l of [...K].sort((a, b) => (a.i === on) - (b.i === on))) { const v = l.i === on, R = l.r * (v ? 1 + .06 * Math.sin(t / 380) : 1); hele(l.x, l.y, R * (v ? 2.4 : 1.5), v ? '#ff9a5c' : '#8ecbff', v ? .95 : .55); c.fillStyle = v ? '#ffb27d' : 'rgba(142,203,255,.5)'; c.beginPath(); c.arc(l.x, l.y, R * (v ? .72 : .6), 0, 7); c.fill(); c.strokeStyle = v ? '#fff' : 'rgba(220,242,255,.75)'; c.lineWidth = v ? 2.5 : 1.2; c.stroke(); }
  // Telefonis on silt ainult valitud rühmal, arvutis kõigil
  SILDID = []; if (m) {
    const l = K[on], k = l.q.k, xx = cx + k * h * .2, j = k > 0 ? 'left' : 'right', S = []; c.strokeStyle = '#ffcfae'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(l.x + k * l.r * .8, l.y); c.lineTo(xx - k * 4, l.y); c.stroke(); silt(nf(l.q.v), xx, l.y + 4, { k: 22, p: 800, v: '#ffcfae', j, s: '#0f2350' });
    const lai2 = k > 0 ? r.x + r.w - xx : xx - r.x; for (const s of l.q.n.split(' ')) { const e = S.at(-1); if (e && laius(`${e} ${s}`, 13) < lai2) S[S.length - 1] = `${e} ${s}`; else S.push(s); } S.forEach((s, i) => silt(s, xx, l.y + 22 + i * 15, { k: 13, j, s: '#0f2350' })); return;
  }
  for (const k of [-1, 1]) {
    const S = K.filter(l => l.q.k === k).sort((a, b) => a.y - b.y), vahe = piir(46, 74, h / S.length * .86), xx = cx + k * Math.min(h * .31, r.w * .24); let Y = S.map(l => l.y); for (let j = 0; j < 60; j++) { for (let i = 1; i < S.length; i++) { const d = vahe - (Y[i] - Y[i - 1]); if (d > 0) { Y[i] += d / 2; Y[i - 1] -= d / 2; } } Y = Y.map(v => piir(y + 24, y + h - 30, v)); }
    S.forEach((l, i) => { const v = l.i === on, yy = Y[i], j = k > 0 ? 'left' : 'right'; c.strokeStyle = v ? '#ffb27d' : 'rgba(180,220,255,.38)'; c.lineWidth = v ? 2 : 1.2; c.beginPath(); c.moveTo(l.x + k * l.r * .6, l.y); c.lineTo(xx - k * 34, yy); c.lineTo(xx - k * 8, yy); c.stroke(); silt(nf(l.q.v), xx, yy + 3, { k: v ? 28 : 21, p: 800, v: v ? '#ffcfae' : '#fff', j, s: '#0f2350' }); silt(l.q.n, xx, yy + 22, { k: 15, p: v ? 700 : 600, v: v ? '#ffe4d0' : '#c9def5', j, s: '#0f2350', l: 3 }); SILDID.push(k > 0 ? [xx - 6, yy - 24, xx + 230, yy + 28, l.i] : [xx - 230, yy - 24, xx + 6, yy + 28, l.i]); });
  }
}
(async () => {
  $('info').innerHTML = '<p class="ootab">Loading …</p>'; let a; try { a = await andmed('opid'); } catch (e) { return viga($('info'), e); }
  KUNI = a.kuni; KOKKU = a.kokku; ABORT = a.abort; O = a.read.filter(q => RYHM[q[0]]).map(([r, v, e, o, ov, oe]) => { const [n, mida, osa, x, y, k] = RYHM[r]; return { n, mida, v, e, osa: o && osa && [osa, ov, oe], x, y, k }; }).sort((a, b) => b.v - a.v);
  L = lava(joonista, { klops: (x, y) => { const i = leia(x, y); if (i >= 0) { on = i; naita(); } } }); L.C.addEventListener('pointermove', e => L.osutab(leia(e.clientX, e.clientY) >= 0)); naita();
  $('info').onclick = e => { const b = e.target.closest('[data-i]'); if (b) { on = +b.dataset.i; naita(); document.querySelector('.sisu').scrollTop = 0; } };
})();
