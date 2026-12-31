// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Hääletamine välismaal: öine maakera, tuled põlevad seal, kus Eesti saatkonnas või konsulaadis saab hääletada. Fail valismaal.json (tooriistad/avaandmed/valimine.py), rida on [linn, riigi kood, laiuskraad, pikkuskraad, [[kuu ja päev, algus, lõpp], …]]; haaletajad = [aasta, paberil, internetis]; riikide kujud ../otse/maailm.json
let D, E, on = -1, vaade = 'maailm', L, ILM, silm = { lo: 18, la: 42, z: 1 }, siht = null, veab = null, lohises = false; const RAD = Math.PI / 180, UUS = () => D.aasta === 2027;
/** Linnad: kus? ja nimi inglise keeles. */
const LINN = { Ateena: [0, 'Athens'], Berliin: [0, 'Berlin'], 'Brüssel': [0, 'Brussels'], Bukarest: [0, 'Bucharest'], Haag: [0, 'The Hague'], Helsingi: [0, 'Helsinki'], Kairo: [0, 'Cairo'], Kiiev: [0, 'Kyiv'], Kopenhaagen: [0, 'Copenhagen'], Lissabon: [0, 'Lisbon'], Moskva: [0, 'Moscow'], Pariis: [0, 'Paris'], Peking: [0, 'Beijing'], Praha: [0, 'Prague'], Riia: [0, 'Riga'], Rooma: [0, 'Rome'], Singapur: [0, 'Singapore'], Soul: [0, 'Seoul'], Thbilisi: [0, 'Tbilisi'], Varssavi: [0, 'Warsaw'], Viin: [0, 'Vienna'] };
const linn = n => INGLISE ? LINN[n]?.[1] || n : n, linnas = linn, PAEVAL = ['', 'on one day', 'on two days', 'on three days', 'on four days', 'on five days', 'on six days'], KUUD = ['January', 'February', 'March'], paev = s => `${INGLISE ? +s.slice(2) : `${+s.slice(2)}.`}\u00a0${KUUD[+s.slice(0, 2) - 1]}`;
function naita() {
  const q = E[on], H = D.haaletajad, v = H.at(-1), sai = UUS() ? 'can' : 'could';
  $('pealkiri').textContent = q ? `You ${sai} vote in ${linnas(q[0])} ${PAEVAL[q[4].length]}` : `You ${sai} vote in ${E.length} cities`; $('alapealkiri').textContent = q ? `${q[1] === 'SG' ? '' : `${RIIGID[q[1]]}. `}Opening hours are in local time${UUS() ? '' : ' and are from the 2023 Riigikogu election'}.` : `Each light is an Estonian embassy or consulate where you ${sai} vote in the ${D.aasta} Riigikogu election. Turn the globe and tap a light.`;
  sisuks(`${valik('v', [['maailm', 'World'], ['euroopa', 'Europe close up']], vaade, 'Globe')}<label class="ametivalik">City<select id="linn"><option value="-1">All cities</option>${E.map((q, j) => `<option value="${j}"${j === on ? ' selected' : ''}>${linn(q[0])}${linn(q[0]) === RIIGID[q[1]] ? '' : `, ${RIIGID[q[1]]}`}</option>`).join('')}</select></label>
    ${q ? `<h2>${linn(q[0])} <small>Voting hours, ${D.aasta}</small></h2>${faktid(q[4].map(([d, a, b]) => [paev(d), `${a.replace('.', ':')}–${b.replace('.', ':')}`]))}` : ''}${UUS() ? '<p>You can vote online anywhere in the world on 1–6 March 2027.</p>' : '<h2>The 2027 election</h2><p>You can vote at embassies and consulates on 20–25 February, on at least two days at each. The exact places and times are not known yet. You can vote online anywhere in the world on 1–6 March.</p>'}
    <h2>Voters abroad <small>Voters living abroad who voted in Riigikogu elections</small></h2>${seisuread(H.map(([y, p, e], j) => [p + e, String(y), nf(p + e), j === H.length - 1]))}<p class="mut">In ${v[0]}, ${nf(v[2])} of them voted online and ${nf(v[1])} on paper. Online voting was first possible in the 2007 Riigikogu election.</p>`);
  L?.nimi(`A globe at night with lights in ${E.length} cities. ${$('pealkiri').textContent}.`); L?.uuesti();
}
/** Pöörab maakera valitud linna, Euroopa või kogu maailma poole. */
const poora = () => { const q = E[on]; siht = q ? [q[3], piir(-50, 60, q[2] - (vaade === 'euroopa' ? 0 : 8))] : vaade === 'euroopa' ? [14, 51] : [18, 42]; L?.uuesti(); };

/* Joonis */
const pall = () => { const r = vaba(), G = Math.min(r.w, r.h) / 2 - (MOB() ? 8 : 24); return { x: r.x + r.w / 2, y: r.y + r.h / 2, G: G * silm.z, r }; };
/** Koht maakeral: [x, y, sügavus], kui raadius on 1. */
const pinnal = (la, lo) => { const a = silm.lo * RAD, b = silm.la * RAD, p = la * RAD, l = lo * RAD, x = Math.cos(p) * Math.cos(l), y = Math.cos(p) * Math.sin(l), z = Math.sin(p), u = Math.cos(a) * x + Math.sin(a) * y; return [-Math.sin(a) * x + Math.cos(a) * y, Math.cos(b) * z - Math.sin(b) * u, Math.cos(b) * u + Math.sin(b) * z]; };
function joonista(t) {
  const m = MOB(); if (siht) { const [a, b] = siht, f = rahulik.matches ? 1 : .12, d = (a - silm.lo + 540) % 360 - 180; silm.lo += d * f; silm.la += (b - silm.la) * f; if (Math.abs(d) + Math.abs(b - silm.la) < .05) siht = null; L.uuesti(); } const z = vaade === 'euroopa' ? 3.1 : 1; lahene(silm, 'z', z); if (Math.abs(silm.z - z) > .002) L.uuesti();
  const { x, y, G, r } = pall(), a = silm.lo * RAD, b = silm.la * RAD, ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b); taevas(t, ['#070a20', '#10153f', '#1c2358']); hele(x, y, G * 1.3, '#7fa0ff', .3); const g = c.createRadialGradient(x - G * .35, y - G * .4, G * .1, x, y, G); g.addColorStop(0, '#24478c'); g.addColorStop(.7, '#17306d'); g.addColorStop(1, '#0f1f50'); ketas(x, y, G, g); c.save(); c.beginPath(); c.arc(x, y, G, 0, 7); c.clip();
  for (const [k, K] of ILM) {
    c.beginPath(); let n = 0; for (const f of K) { const N = f.length; let ees = false; for (let i = 0; i < N && !ees; i += 3) ees = cb * (ca * f[i] + sa * f[i + 1]) + sb * f[i + 2] > 0; if (!ees) continue; n++; for (let i = 0; i < N; i += 3) { const u = ca * f[i] + sa * f[i + 1]; let p = -sa * f[i] + ca * f[i + 1], q = cb * f[i + 2] - sb * u; if (cb * u + sb * f[i + 2] < 0) { const h = Math.hypot(p, q) || 1; p /= h; q /= h; } if (i) c.lineTo(x + p * G, y - q * G); else c.moveTo(x + p * G, y - q * G); } c.closePath(); }
    if (!n) continue; c.fillStyle = k === 'EE' ? '#ff8a47' : '#4b5ca6'; c.fill(); c.lineWidth = .7; c.strokeStyle = 'rgba(16,26,76,.8)'; c.stroke();
  }
  const v = c.createRadialGradient(x - G * .3, y - G * .35, G * .5, x, y, G); v.addColorStop(0, 'rgba(6,9,32,0)'); v.addColorStop(1, 'rgba(6,9,32,.55)'); ketas(x, y, G, v); c.restore();
  const K = E.map((q, i) => { const [p, s, z] = pinnal(q[2], q[3]); return [x + p * G, y - s * G, i, z]; }).filter(q => q[3] > .03); for (const [p, q, i] of K) { const see = i === on; hele(p, q, see ? m ? 26 : 44 : m ? 11 : 20, see ? '#ff9a5c' : '#ffd98a', see ? .85 : .55 + .12 * Math.sin(t / 800 + i)); ketas(p, q, see ? m ? 6 : 9 : m ? 3 : 4.6, see ? '#fff' : '#ffe6b0'); if (see) ketas(p, q, m ? 4 : 6, '#ff7a30'); }
  // Nimed ainult seal, kus mahub
  const P = [], q = K.find(q => q[2] === on); if (q) { const s = linn(E[on][0]), k = m ? 19 : 30, w = laius(s, k, 800) / 2, X = piir(r.x + w, r.x + r.w - w, q[0]), Y = q[1] - (m ? 14 : 20); silt(s, X, Y, { k, p: 800, s: '#0b1240', l: 5 }); P.push([X - w, Y - k, X + w, q[1] + 8]); }
  for (const [p, h, i, z] of K.sort((a, b) => b[3] - a[3])) { if (i === on || z < .3) continue; const s = linn(E[i][0]), k = m ? 12 : 15, w = laius(s, k, 600) / 2, o = [p - w, h - k - 7, p + w, h - 5]; if (o[0] < r.x || o[2] > r.x + r.w || o[1] < r.y || o[3] > r.y + r.h + 8 || !vabaKoht(P, o, 4) || K.some(e => e[2] !== i && e[0] > o[0] - 3 && e[0] < o[2] + 3 && e[1] > o[1] - 3 && e[1] < o[3])) continue; P.push(o); silt(s, p, h - 8, { k, p: 600, v: '#e8edff', s: '#0b1240' }); }
}
const lahim = (x, y) => { const p = pall(); let b = 30, j = -1; E.forEach((q, i) => { const [u, v, z] = pinnal(q[2], q[3]), d = Math.hypot(p.x + u * p.G - x, p.y - v * p.G - y); if (z > .05 && d < b) { b = d; j = i; } }); return j; };
/** Maakera keeramine sõrme või hiirega. */
function keeramine(C) {
  C.style.touchAction = 'none'; C.addEventListener('pointerdown', e => { if (e.button || veab) return; veab = [e.pointerId, e.clientX, e.clientY, silm.lo, silm.la]; lohises = false; });
  C.addEventListener('pointermove', e => { if (!veab) { if (e.pointerType === 'mouse') { const r = C.getBoundingClientRect(); L.osutab(lahim(e.clientX - r.left, e.clientY - r.top) >= 0); } return; } if (veab[0] !== e.pointerId) return; const x = e.clientX - veab[1], y = e.clientY - veab[2]; if (!lohises) { if (Math.hypot(x, y) < 6) return; lohises = true; C.setPointerCapture(e.pointerId); } siht = null; const k = 57 / pall().G; silm.lo = veab[3] - x * k; silm.la = piir(-70, 75, veab[4] + y * k); L.uuesti(); });
  for (const n of ['pointerup', 'pointercancel']) C.addEventListener(n, e => { if (veab?.[0] === e.pointerId) veab = null; }); C.addEventListener('click', e => { if (lohises) { lohises = false; e.stopImmediatePropagation(); } }, true);
}
(async () => {
  $('info').innerHTML = '<p class="ootab">Loading …</p>'; let w; try { [D, w] = await Promise.all([andmed('valismaal'), hangi('../otse/maailm.json')]); } catch (e) { return viga($('info'), e); }
  E = D.read.sort((a, b) => linn(a[0]).localeCompare(linn(b[0]), INGLISE ? 'en' : 'et')); ILM = Object.entries(w).map(([k, K]) => [k, lahti(K).map(q => { const f = new Float32Array(q.length * 3); q.forEach(([l, b], i) => { l *= RAD / 10; b *= RAD / 10; f[i * 3] = Math.cos(b) * Math.cos(l); f[i * 3 + 1] = Math.cos(b) * Math.sin(l); f[i * 3 + 2] = Math.sin(b); }); return f; })]);
  L = lava(joonista, { suum: false, klops: (x, y) => { const j = lahim(x, y); if (j < 0) return; on = j === on ? -1 : j; siht = null; naita(); } }); keeramine(L.C);
  $('info').onclick = e => { const b = e.target.closest('[data-v]'); if (b) { vaade = b.dataset.v; poora(); naita(); } }; $('info').addEventListener('change', e => { if (e.target.id === 'linn') { on = +e.target.value; poora(); naita(); } }); naita();
})();
