// Mitu küberjuhtumit on Eestis kuus: õngekonksud meres, üks konks on üks juhtum päevas. Fail kyber.json (tooriistad/avaandmed/riik.py): read on kuude arvud järjest alates kuust `algus`
let D, K, i, L, riba; const nait = {}, KUUS = ['jaanuaris', 'veebruaris', 'märtsis', 'aprillis', 'mais', 'juunis', 'juulis', 'augustis', 'septembris', 'oktoobris', 'novembris', 'detsembris'], KUU = ['jaanuar', 'veebruar', 'märts', 'aprill', 'mai', 'juuni', 'juuli', 'august', 'september', 'oktoober', 'november', 'detsember'];      // K: [aasta, kuu 0–11, juhtumeid]
const paevas = ([y, k, n]) => n / new Date(y, k + 1, 0).getDate(), kuul = ([y, k]) => `${y}. aasta ${KUUS[k]}`, kuu = ([y, k]) => `${KUU[k]} ${y}`;
function naita() {
  const q = K[i], p = paevas(q), tipp = K.reduce((a, b) => b[2] > a[2] ? b : a), viimane = K.at(-1), kuid = viimane[1] + 1, summa = y => K.reduce((s, a) => s + (a[0] === y ? a[2] : 0), 0), A = [...new Set(K.map(a => a[0]))].filter(y => K.filter(a => a[0] === y).length === 12 || y === viimane[0]);
  $('pealkiri').textContent = `Eestis oli ${kuul(q)} ${nf(q[2])} küberjuhtumit`; $('alapealkiri').textContent = `Arvus on ainult juhtumid, mis midagi päriselt häirisid. Neid oli umbes ${p < 10 ? k1(p) : Math.round(p)} päevas. Kõige rohkem oli neid ${kuul(tipp)}: ${nf(tipp[2])}.`;
  sisuks(`<h2>Küberjuhtumid aastate kaupa</h2>${tulbaread(A.map(y => [summa(y), y === viimane[0] && kuid < 12 ? `${y} (${kuid} kuud)` : `${y}`, nf(summa(y)), y]), 'y', q[0])}<p class="mut">„Häiris” tähendab, et juhtum segas mõnda teenust või ohustas andmeid. ${suurelt(kuul(viimane))} olid üle poole juhtumitest võltslehed, millega püütakse paroole ja pangaandmeid: ${nf(D.votlehti)} juhtumit ${nf(viimane[2])}-st. Juhtumite arv ei näita, kui suur oli kahju.</p>
    <p class="mut">Aasta arv on kuude arvud kokku. Riigi Infosüsteemi Amet täpsustab arve hiljem: ${D.aastaarv.map(([y, n]) => `${y}. aasta kohta ${nf(n)}`).reverse().join(', ')}.</p>`);
  L?.nimi(`Õngekonksud meres, iga konks on üks küberjuhtum päevas. ${$('pealkiri').textContent}.`); L?.uuesti();
}
const suurelt = s => s[0].toUpperCase() + s.slice(1);
/* Joonis */
const KONKSE = 52, KOHAD = (() => { const f = juhus(9191); return Array.from({ length: KONKSE }, (_, i) => [i * .61803398 % 1, .08 + .7 * ((i * .37 + f() * .3) % 1)]); })();
function konks(x, y, s, a) {
  c.save(); c.translate(x, y); c.rotate(a); c.strokeStyle = '#e4ebff'; c.lineWidth = 2 * s; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, 15 * s); c.arc(-6 * s, 15 * s, 6 * s, 0, Math.PI * .95); c.stroke(); c.beginPath(); c.moveTo(-12 * s, 15 * s); c.lineTo(-9 * s, 12.5 * s); c.stroke();
  kast(-13 * s, 17 * s, 17 * s, 11.5 * s, 2 * s, '#ffb27c'); c.strokeStyle = '#8f4312'; c.lineWidth = 1.1 * s; c.beginPath(); c.moveTo(-13 * s, 17.5 * s); c.lineTo(-4.5 * s, 24 * s); c.lineTo(4 * s, 17.5 * s); c.stroke(); c.restore();
}
function joonista(t) {
  const m = MOB(), r = vaba(), e = t ? t / 1000 : 5.2, py = r.y + Math.max(r.h * .2, m ? 54 : 0), yks = (x, y, a, b, V) => { const g = c.createLinearGradient(0, a, 0, b); V.forEach((v, k) => g.addColorStop([[0, 1], [0, .45, 1]][V.length - 2][k], v)); c.fillStyle = g; c.fillRect(x, y, W, H - y); };
  taevas(t, ['#0b0f2d', '#2a2760', '#4a3f80']); yks(0, py, py, H, ['#1d4a7d', '#12295c', '#080c26']); c.globalAlpha = .07; for (let k = 0; k < 5; k++) { const x = r.x + r.w * (.1 + .2 * k) + Math.sin(e * .2 + k) * 10; taida('#bfe3ff', () => { c.moveTo(x, py); c.lineTo(x + r.w * .05, py); c.lineTo(x + r.w * (.13 - .02 * k), H); c.lineTo(x - r.w * .02 * (k + 1), H); }); } c.globalAlpha = 1; if (!K) return;
  const n = Math.round(paevas(K[i])), nyyd = lahene(nait, 'n', n, .14), a0 = r.x + (m ? 8 : 24), w = r.w - (m ? 16 : 48), yb = r.y + r.h - (m ? 34 : 60), s = m ? .62 : 1.15; if (Math.abs(nyyd - n) > .01) L.uuesti();
  for (let j = KONKSE - 1; j >= 0; j--) { const u = piir(0, 1, nyyd - j); if (u <= 0) continue; const [a, b] = KOHAD[j], x0 = a0 + a * w, x = x0 + Math.sin(e * .6 + j) * 3 * s, y = py + (yb - py) * b * u; c.strokeStyle = 'rgba(223,235,255,.42)'; c.lineWidth = m ? .7 : 1; c.beginPath(); c.moveTo(x0, py - 2); c.quadraticCurveTo(x0 + Math.sin(e * .5 + j) * 4, (py + y) / 2, x, y); c.stroke(); ketas(x0, py, m ? 1.8 : 3, '#ff9a5c'); konks(x, y, s, Math.sin(e * .8 + j * 1.7) * .12); }
  c.save(); c.translate(a0 + w * (.5 + .32 * Math.sin(e * .17)), py + (yb - py) * .95 + Math.sin(e * .4) * 4); const f = m ? .8 : 1.5; c.scale(Math.cos(e * .17) > 0 ? f : -f, f); c.fillStyle = '#7fd0ff'; c.beginPath(); c.ellipse(0, 0, 17, 9, 0, 0, 7); c.fill(); taida('#7fd0ff', () => { const q = Math.sin(e * 5) * 2; c.moveTo(-14, 0); c.lineTo(-26, -9 + q); c.lineTo(-26, 9 + q); }); ketas(9, -2.5, 2.1, '#0b0f2d'); c.restore();
  c.strokeStyle = 'rgba(190,225,255,.55)'; c.lineWidth = 1.6; c.beginPath(); for (let x = 0; x <= W + 8; x += 8) c.lineTo(x, py + Math.sin(x * .03 + e) * 2); c.stroke(); const x = r.x + r.w / 2; kiri(kuu(K[i]), x, py - (m ? 34 : 58), m ? 14 : 20, '#dfe6f5', 600); kiri(n === 1 ? '1 juhtum päevas' : `${n} juhtumit päevas`, x, py - (m ? 10 : 20), m ? 24 : 42, '#fff', 800);
  silt('1 konks = 1 juhtum päevas', r.x + (m ? 4 : 16), r.y + r.h - (m ? 0 : 4), { k: m ? 12 : 15, p: 600, v: '#dfe6f5', j: 'left', s: '#0a1030' });
}
(async () => {
  $('info').innerHTML = '<p class="ootab">Laen andmeid …</p>'; try { D = await andmed('kyber'); } catch (e) { return viga($('info'), e); }
  const [y0, k0] = D.algus; K = D.read.map((n, j) => [y0 + Math.floor((k0 - 1 + j) / 12), (k0 - 1 + j) % 12, n]); i = K.length - 1; L = lava(joonista); const jaanuar = y => K.findIndex(q => q[0] === y && !q[1]);
  riba = ajariba({ min: 0, max: i, v: i, nimi: 'Kuu', tekst: v => kuu(K[v]), margid: [[0, `${y0}`], ...[2021, 2024].map(y => [jaanuar(y), `${y}`]), [i, `${K[i][0]}`]], mangi: 8, muutus: v => { i = v; naita(); } });
  $('info').onclick = e => { const b = e.target.closest('[data-y]'); if (b) riba.sea(K.findLastIndex(q => q[0] === +b.dataset.y)); }; naita();
})();
