// Tervishoiutöötajate arv vanuse järgi. Fail arstid.json (tooriistad/avaandmed/tervishoid.py)
let T, KUNI, VANUS, amet = 'Arstid', L;
const AMET = { Arstid: ['Arstid', 'arstidest', 'arsti'], Perearst: ['Perearstid', 'perearstidest', 'perearsti'], Hambaarstid: ['Hambaarstid', 'hambaarstidest', 'hambaarsti'], 'Õed': ['Õed', 'õdedest', 'õde'], 'Ämmaemandad': ['Ämmaemandad', 'ämmaemandatest', 'ämmaemandat'], Hooldajad: ['Hooldajad', 'hooldajatest', 'hooldajat'] };
const vanad = q => q.V.at(-1) / q.kokku * 100, pros = v => `${komaga(v)}%`, yhik = q => [1, 2, 5, 10, 20, 25, 50, 75, 100].find(u => q.kokku / u <= 200) || 200;
function naita() {
  const q = T[amet], u = yhik(q), [, kellest, keda] = AMET[amet]; $('pealkiri').textContent = `${pros(vanad(q))} ${kellest} on vähemalt 65-aastased`; $('alapealkiri').textContent = `${KUNI}. aastal töötas Eesti tervishoiuasutustes ${nf(q.kokku)} ${keda}. Nende keskmine vanus oli ${komaga(q.keskmine)} aastat.`;
  sisuks(`<h2>Kui paljud on vähemalt 65-aastased? <small>${KUNI}. aastal</small></h2><p class="mut">Vali amet.</p>${tulbaread(Object.keys(T).map(k => [vanad(T[k]), AMET[k][0], pros(vanad(T[k])), k]).sort((a, b) => b[0] - a[0]), 'a', amet)}<h2>${AMET[amet][0]} vanuse järgi <small>Inimeste arv</small></h2><p class="mut">Pildil on iga kuju ${u === 1 ? 'üks inimene' : `${u} inimest`}.</p>${seisuread(q.V.map((v, i) => [v, VANUS[i], nf(v), i === q.V.length - 1]))}`);
  L?.nimi(`${AMET[amet][0]} vanuse järgi, iga kuju on ${u === 1 ? 'üks inimene' : `${u} inimest`}. ${q.V.map((v, i) => `${VANUS[i]}: ${nf(v)}`).join(', ')}.`); L?.uuesti();
}
const JUUKS = ['#5b3a24', '#2b2320', '#8a5a30', '#3c2a22', '#a9743c'], NAHK = ['#f2c9a4', '#e8b58c', '#f6d5b6'];
function kuju(x, y, z, id, hall) {
  c.fillStyle = '#f6fafc'; c.beginPath(); c.moveTo(x - z * .82, y); c.quadraticCurveTo(x - z * .8, y - z * .82, x - z * .3, y - z * .9); c.lineTo(x + z * .3, y - z * .9); c.quadraticCurveTo(x + z * .8, y - z * .82, x + z * .82, y); c.fill(); c.strokeStyle = 'rgba(60,110,140,.45)'; c.lineWidth = Math.max(.6, z * .05); c.stroke(); c.fillStyle = '#7fc4cf'; c.beginPath(); c.moveTo(x - z * .22, y - z * .9); c.lineTo(x + z * .22, y - z * .9); c.lineTo(x, y - z * .42); c.fill();
  const r = z * .42, py = y - z * 1.2; c.fillStyle = segu(JUUKS[id % 5], '#e6e8ee', hall); c.beginPath(); c.arc(x, py - r * .1, r * 1.14, 0, 7); c.fill(); if (id * .754 % 1 > .38) { c.beginPath(); c.roundRect(x - r * 1.14, py - r * .1, r * 2.28, r * 1.25, r * .4); c.fill(); } c.fillStyle = NAHK[id % 3]; c.beginPath(); c.ellipse(x, py + r * .12, r * .8, r * .92, 0, 0, 7); c.fill();
  if (z > 12) { c.fillStyle = '#3a2c2c'; for (const e of [-1, 1]) { c.beginPath(); c.arc(x + e * r * .3, py + r * .1, r * .09, 0, 7); c.fill(); } c.strokeStyle = '#8a4a42'; c.lineWidth = r * .1; c.beginPath(); c.arc(x, py + r * .3, r * .28, .4, 2.74); c.stroke(); }
}
function joonista(t) {
  const m = MOB(), r = vaba(), G = c.createLinearGradient(0, 0, 0, H); G.addColorStop(0, '#1c3f66'); G.addColorStop(.7, '#2f6b86'); G.addColorStop(1, '#1b3a5c'); c.fillStyle = G; c.fillRect(0, 0, W, H); hele(r.x + r.w * .5, r.y + r.h * .35, r.w * .55, '#bfe8f2', .28); if (!T) return;
  // Leiame, mitu kuju mahub ühte ritta, et tulbad mahuksid pildile
  const q = T[amet], u = yhik(q), V = q.V, n = V.length, yp = m ? r.y + r.h - Math.max(44, r.h * .14) : r.y + r.h * .9, w = r.w / n, mx = Math.max(...V) / u; let per = 1, s, dy; for (; ; per++) { s = w * .92 / (per * .86 + .14); dy = Math.min(s * .62, (yp - r.y - (m ? 26 : 54) - s) / Math.max(1, Math.ceil(mx / per) - 1)); if (dy >= s * .4 || per === 4) break; }
  c.fillStyle = '#24506e'; c.beginPath(); c.ellipse(r.x + r.w / 2, yp + 4, r.w * .56, m ? 12 : 30, 0, 0, 7); c.fill(); c.fillStyle = 'rgba(16,34,66,.4)'; c.fillRect(0, yp + (m ? 8 : 20), W, H);
  V.forEach((v, i) => {
    const cx = r.x + w * (i + .5), mitu = Math.max(Math.round(v / u), v ? 1 : 0), ridu = Math.ceil(mitu / per), on = i === n - 1; if (on) hele(cx, yp - ridu * dy / 2, w * 1.5, '#ffcf9e', .5);
    for (let k = ridu - 1; k >= 0; k--) { const reas = Math.min(per, mitu - k * per); for (let j = 0; j < reas; j++) { const id = i * 97 + k * 7 + j * 3; kuju(cx + (j - (reas - 1) / 2) * s * .86 + (k % 2 ? s * .1 : -s * .1) * (per > 1 ? 1 : .4), yp - k * dy + Math.sin(t / 900 + id) * s * .012, s * .5, id, piir(0, 1, (i - 4) / 4.2 - id * .618 % 1 * .45)); } }
    if (v) silt(nf(v), cx, yp - (Math.max(1, ridu) - 1) * dy - s * .95 - (m ? 3 : 8), { k: on ? m ? 16 : 24 : m ? 12 : 17, p: 800, v: on ? '#ffe0c4' : '#fff', s: '#1c3f66' }); silt(i && !m ? VANUS[i] : i ? VANUS[i].replace(/–.*/, '') : '–24', cx, yp + (m ? 19 : 36), { k: m ? 13 : 16, p: on ? 800 : 600, v: on ? '#ffcfae' : '#d8ecf3', s: '#1b3a5c', l: 3 });
  });
  silt(m ? 'vanus, viie aasta kaupa' : 'vanus aastates', r.x + r.w / 2, yp + (m ? 37 : 60), { k: m ? 12 : 14, p: 600, v: '#c5dbe6', s: '#1b3a5c', l: 3 });
}
(async () => {
  $('info').innerHTML = '<p class="ootab">Laen andmeid …</p>'; let a; try { a = await andmed('arstid'); } catch (e) { return viga($('info'), e); }
  // Kaks nooremat rühma koos: kuni 19-aastaseid on väga vähe
  KUNI = a.kuni; $('kuu').textContent = KUNI; VANUS = a.vanused.slice(1).map((v, i, S) => i === S.length - 1 ? '65+' : i ? v.replace('-', '–') : 'kuni 24'); T = Object.fromEntries(a.read.filter(q => AMET[q[0]]).map(([k, kokku, keskmine, V]) => [k, { kokku, keskmine, V: [V[0] + V[1], ...V.slice(2)] }]));
  L = lava(joonista); naita(); $('info').onclick = e => { const b = e.target.closest('[data-a]'); if (b) { amet = b.dataset.a; naita(); } };
})();
