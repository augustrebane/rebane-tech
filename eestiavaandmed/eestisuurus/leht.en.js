// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Eesti ja teine riik samas mõõdus, Eestit saab sõrmega lohistada. Pindalad failist eestisuurus.json (tooriistad/avaandmed/maailm.py), kujud failist kujud.json
let R, P = {}, K, EA, i, dx = 0, dy = 0, liik = false, suurus, L, riba, sulab = {};      // R: [riik, km²] väikesest suureni ilma Eestita; K: kood → [km ühikus, laius, kõrgus, kujud]; dx, dy: Eesti nihe kilomeetrites
const korda = v => v >= 20 ? nf(v) : k1(v), MITMUS = new Set(['US']);

function naita() {
  const [k, a] = R[i], q = a / EA, s = q >= 1 ? q : 1 / q, nimi = RIIGID[k], n = /^(Netherlands|United)/.test(nimi) ? `the ${nimi}` : nimi, N = n[0].toUpperCase() + n.slice(1), kui = s < 1.25 ? `${Math.round(s * 100 - 100)}% larger than` : `${korda(s)} times the size of`;
  $('pealkiri').textContent = q >= 1 ? `${N} is ${kui} Estonia` : `Estonia is ${kui} ${n}`;
  $('alapealkiri').textContent = 'Both are drawn at the same scale. Drag the orange Estonia wherever you like and pick another country with the slider.';
  sisuks(`<h2>Area</h2>${faktid([[N, `${nf(a)} km²`], ['Estonia', `${nf(EA)} km²`], q >= 1 ? ['Estonias that would fit', korda(q)] : ['Share of Estonia’s area', `${Math.round(q * 100)}%`], ['Longest distance within Estonia', 'about 390 km']])}`);
  L.nimi(`${N} and Estonia at the same scale. ${$('pealkiri').textContent}.`); L.uuesti();
}

/* Joonis: riigi nimi on alati üleval ja mõõtkava all, kujud mahuvad nende vahele. Uue riigi valikul sulab vana kuju uueks, mõlemad on kogu aeg samas mõõtkavas */
function kuju(k, x, y, v, serv, l, a = 1, s = a) { const z = suurus * K[k][0]; c.save(); c.translate(x, y); c.scale(z, z); c.globalAlpha *= a; c.fillStyle = v; c.fill(P[k]); c.globalAlpha *= s / a; c.lineWidth = l / z; c.strokeStyle = serv; c.lineJoin = 'round'; c.stroke(P[k]); c.restore(); }
function joonista(t) {
  const m = MOB(), r = vaba(); taevas(t, ['#0b0f2d', '#1a2358', '#2c3a7c']); if (!R) return;
  const [k, a] = R[i], q = K[k], e = K.EE, vaike = a < EA, kk = m ? 17 : 26, ek = m ? 13 : 17, nool = liik ? 0 : m ? 12 : 17, yla = r.y + kk + (m ? 10 : 20) + (vaike ? nool : 0), alla = r.y + r.h - (m ? 26 : 38) - (vaike ? ek + 6 : 0);
  const siht = Math.log(Math.min((r.w - (m ? 24 : 80) - (vaike ? 2 * nool : 0)) / Math.max(q[1], e[1]), (alla - yla) / Math.max(q[2], e[2]))); suurus = Math.exp(lahene(naita, 'z', siht, .16)); if (Math.abs(naita.z - siht) > .002) L.uuesti(); else naita.z = siht;
  if (sulab.k !== k) sulab = { k, enne: sulab.k, algus: rahulik.matches || !sulab.k ? -1e9 : t }; const p = piir(0, 1, (t - sulab.algus) / 380), uus = p * p * (3 - 2 * p); if (p < 1) L.uuesti();
  const z = suurus, x = r.x + r.w / 2, y = (yla + alla) / 2, X = x + dx * z, Y = y + dy * z, ew = e[1] * z, eh = e[2] * z; hele(x, y, Math.max(r.w, r.h) * .55, '#6f86e0', .16);
  const eest = () => { c.save(); c.shadowColor = 'rgba(255,154,92,.7)'; c.shadowBlur = m ? 14 : 26; kuju('EE', X, Y, '#ff8a47', '#fff4ea', m ? 1.2 : 1.8); c.restore(); };
  const teine = (n, o) => { if (!n || o < .01) return; const v = R.find(w => w[0] === n)[1] < EA; c.save(); c.globalAlpha = o; kuju(n, x, y, v ? '#aebcf5' : '#6474cf', '#dfe6ff', m ? 1 : 1.5, v ? .88 : 1, 1); c.restore(); };
  if (vaike) eest(); if (p < 1) teine(sulab.enne, 1 - uus); teine(k, uus); if (!vaike) eest();
  silt(RIIGID[k], x, r.y + kk + (m ? 0 : 6), { k: kk, p: 800, s: '#141a45', v: '#dfe6ff', l: m ? 4 : 6 });
  // Eesti nimi: suurel Eestil kuju peal, väiksel ja teise riigi all oleval Eestil kuju all
  if (!vaike && ew > (m ? 120 : 170)) { const s = piir(ek, m ? 20 : 34, ew * .16); silt(RIIGID.EE, X + ew * .14, Y + s * .3, { k: s, p: 800, s: '#b4480f' }); } else silt(RIIGID.EE, piir(r.x + 24, r.x + r.w - 24, X), Math.min(Y + eh / 2 + ek + 3, r.y + r.h - 4), { k: ek, p: 800, s: '#141a45', v: '#ffc39a' });
  // Nooled Eesti ümber, kuni seda ei ole veel lohistatud
  if (!liik) { const u = m ? 6 : 9, a = ew / 2 + u, b = eh / 2 + u, n = m ? 4.5 : 6; c.fillStyle = 'rgba(255,255,255,.9)'; for (const [p, o, s] of [[a, 0, 0], [-a, 0, Math.PI], [0, -b, -Math.PI / 2]]) { c.save(); c.translate(X + p, Y + o); c.rotate(s); c.beginPath(); c.moveTo(n, 0); c.lineTo(-n * .5, -n); c.lineTo(-n * .5, n); c.closePath(); c.fill(); c.restore(); } }
  const km = [10, 20, 50, 100, 200, 500, 1000, 2000].filter(v => v * z < r.w * (m ? .3 : .22)).pop() || 10, bx = r.x + (m ? 6 : 0), by = r.y + r.h - (m ? 4 : 8); c.fillStyle = 'rgba(223,230,245,.8)'; c.fillRect(bx, by, km * z, 2); c.fillRect(bx, by - 5, 2, 7); c.fillRect(bx + km * z - 2, by - 5, 2, 7); kiri(`${nf(km)} km`, bx + km * z / 2, by - 7, m ? 12 : 14, '#dfe6ff', 600);
}
function lohista(C) {
  let koht; C.style.cursor = 'grab'; C.addEventListener('pointerdown', e => { if (e.button) return; koht = [e.clientX, e.clientY]; C.setPointerCapture(e.pointerId); C.style.cursor = 'grabbing'; });
  C.addEventListener('pointermove', e => { if (!koht) return; const q = K[R[i][0]], m = Math.max(q[1], K.EE[1]) / 2, n = Math.max(q[2], K.EE[2]) / 2; dx = piir(-m, m, dx + (e.clientX - koht[0]) / suurus); dy = piir(-n, n, dy + (e.clientY - koht[1]) / suurus); koht = [e.clientX, e.clientY]; liik = true; L.uuesti(); });
  for (const n of ['pointerup', 'pointercancel']) C.addEventListener(n, () => { koht = null; C.style.cursor = 'grab'; });
}
(async () => {
  $('info').innerHTML = '<p class="ootab">Loading …</p>'; let a, k; try { [a, k] = await Promise.all([andmed('eestisuurus'), hangi('kujud.json')]); } catch (e) { return viga($('info'), e); }
  K = k; for (const n in K) P[n] = rada(lahti(K[n][3])); EA = a.read.find(r => r[0] === 'EE')[1]; R = a.read.filter(r => r[0] !== 'EE' && K[r[0]]); i = R.findIndex(r => r[0] === 'FI');
  L = lava(joonista, { elav: false, suum: false }); lohista(L.C);
  riba = ajariba({ min: 0, max: R.length - 1, v: i, nimi: 'Country, from small to large', tekst: v => RIIGID[R[v][0]], margid: [[0, 'small country'], [R.length - 1, 'large country']], mangi: .9, muutus: v => { if (v !== i) dx = dy = 0; i = v; naita(); } }); naita();
})();
