// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Vaadatuimad filmid Eesti kinodes, üks koht saalis on 1000 vaatajat. Fail kino.json (tooriistad/avaandmed/kultuur.py), rida on [nimi, aasta, vaatajaid]
let D, mis = 'ee', koht1 = 1, riba, L; const KOHT = 1000, nait = {}, TEINE = { 'Avatar 2': 'Avatar: The Way of Water', 'Jääaeg 3': 'Ice Age: Dawn of the Dinosaurs', 'Jääaeg 4': 'Ice Age: Continental Drift', 'Käsilased': 'Minions' };      // koht1: koht edetabelis; TEINE: filmi nimi mõnes teises keeles
const LK = () => mis === 'ee' ? D.read : D.koik, film = e => TEINE[e[0]] || e[0], KUUD = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const kuu = d => { const [y, k, p] = d.split('-'); return p ? `${+p} ${KUUD[k - 1]} ${y}` : `${KUUD[k - 1]} ${y}`; };
function naita() {
  const V = LK(), e = V[koht1 - 1], eesti = mis === 'ee'; $('pealkiri').textContent = `${koht1 > 1 ? `No. ${koht1}: “${film(e)}”, ` : `The most watched ${eesti ? 'Estonian film' : 'film in Estonian cinemas'} is “${film(e)}”: `}${nf(e[2])} viewers`;
  $('alapealkiri').textContent = `The film was released in ${e[1]}. The ranking starts in the 1990s. One seat in the hall stands for 1,000 viewers; ${nf(e[2] / KOHT)} seats are taken.`;
  sisuks(`${valik('m', [['ee', 'Estonian films'], ['koik', 'All films']], mis, 'Chart')}<h2>${eesti ? 'Most watched Estonian films' : 'Most watched films overall'} <small>Viewers in Estonian cinemas</small></h2>${tulbaread(V.slice(0, 10).map((f, i) => [f[2], esc(film(f)), nf(f[2]), i + 1]), 'k', koht1)}<p class="mut">“Viewers” means tickets sold; one person may have gone several times. Estonian films are listed under their Estonian titles. Chart as of ${kuu(eesti ? D.kuni : D.koikseis)}.</p>
    <h2>How often do people in Estonia go to the cinema? <small>In ${D.aasta}</small></h2>${faktid([['Cinema visits', `${k1(D.kylastusi / 1000)} million`], ['Per resident', `${k1(D.sajale / 100)} visits`], ['Average ticket', `€${Number(D.pilet).toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`], ['Estonian films in cinemas', nf(D.eesti)]])}<p class="mut">The chart covers ${eesti ? 'Estonian films' : 'films shown in Estonian cinemas'} since the 1990s.</p>`);
  L?.nimi(`A cinema hall with ${nf(e[2] / KOHT)} of 300 seats taken. On the screen: ${film(e)}.`); L?.uuesti();
}
/* Saal: 10 rida, reas 30 kohta. TAIS[koht] ütleb, mitmendana see koht täitub: enne keskel, siis servades. */
const READ = 10, REAS = 30, TAIS = []; Array.from({ length: READ * REAS }, (_, i) => [Math.abs(i % REAS - 14.5) * .9 + Math.abs((i / REAS | 0) - 5) * 1.7 + i * 37 % 11 * .35, i]).sort((a, b) => a[0] - b[0]).forEach(([, i], n) => { TAIS[i] = n; });
function joonista() {
  const m = MOB(), r = vaba(), cx = r.x + r.w / 2, g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0d1136'); g.addColorStop(1, '#2a1c44'); c.fillStyle = g; c.fillRect(0, 0, W, H); if (!D) return;
  const e = LK()[koht1 - 1], siht = e[2] / KOHT, n = lahene(nait, 'n', siht, .1); if (Math.abs(n - siht) > .2) L.uuesti();
  // Ekraan, selle valgus ja kardinad
  const ew = Math.min(r.w * (m ? .74 : .62), r.h * 1.05), eh = r.h * (m ? .34 : .33), ex = cx - ew / 2, ey = r.y + (m ? 2 : 6), v = c.createLinearGradient(0, ey + eh, 0, r.y + r.h); v.addColorStop(0, 'rgba(255,214,160,.34)'); v.addColorStop(1, 'rgba(255,214,160,0)');
  c.fillStyle = v; c.beginPath(); c.moveTo(ex, ey + eh); c.lineTo(ex + ew, ey + eh); c.lineTo(r.x + r.w, r.y + r.h); c.lineTo(r.x, r.y + r.h); c.fill(); hele(cx, ey + eh / 2, ew * .8, '#ffcf9a', .32);
  c.fillStyle = '#fff3dd'; c.beginPath(); c.moveTo(ex, ey); c.quadraticCurveTo(cx, ey + eh * .06, ex + ew, ey); c.lineTo(ex + ew, ey + eh); c.quadraticCurveTo(cx, ey + eh * .94, ex, ey + eh); c.fill();
  const nimi = film(e), k = Math.min(m ? 26 : 56, eh * .34) * Math.min(1, ew * .88 / laius(nimi, Math.min(m ? 26 : 56, eh * .34), 800)), k2 = m ? 12 : 19; silt(nimi, cx, ey + eh * .54, { k, p: 800, v: '#22264d', l: 0 }); silt(`${nf(e[2])} viewers, ${e[1]}`, cx, ey + eh * .54 + Math.max(k2 * 1.25, k * .72), { k: k2, v: '#b84408', l: 0 });
  c.fillStyle = '#7a2440'; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(cx + s * ew * .505, ey - 3); c.lineTo(cx + s * ew * (m ? .6 : .58), ey - 3); c.quadraticCurveTo(cx + s * ew * .55, ey + eh * .6, cx + s * ew * (m ? .6 : .585), ey + eh * 1.04); c.lineTo(cx + s * ew * .515, ey + eh * 1.04); c.fill(); }
  // Vaatajad ja tühjad toolid
  const y1 = ey + eh * 1.15, oh = (r.y + r.h - y1) / (READ + .35); for (let i = 0; i < READ; i++) {
    const w = r.w * (.7 + .3 * i / (READ - 1)), s = w / REAS, y0 = y1 + oh * (i + .78), t = Math.min(s * .88, oh * 1.25);
    for (let j = 0; j < REAS; j++) { const x = cx - w / 2 + (j + .5) * s, on = TAIS[i * REAS + j] < n - .5, b = Math.abs(j - 14.5) / 14.5, y = y0 - b * b * oh * .55; if (on) { c.fillStyle = '#ffd9b8'; c.beginPath(); c.arc(x, y - t * .42, t * .3, 0, 7); c.fill(); } kast(x - t / 2, y - t * .18, t, t * .62, t * .2, on ? i % 2 ? '#ff9a5c' : '#f28746' : '#3b3a78'); }
  }
}
(async () => {
  $('info').innerHTML = '<p class="ootab">Loading …</p>'; try { D = await andmed('kino'); } catch (e) { return viga($('info'), e); }
  const liugur = () => { const n = LK().length, uus = $('ajad').cloneNode(false); $('ajad').replaceWith(uus); riba = ajariba({ min: 1, max: n, v: koht1, nimi: 'Place in the chart', tekst: v => `No. ${v}, ${film(LK()[v - 1])}`, margid: [[1, 'No. 1'], [n / 2, `${n / 2}`], [n, `${n}`]], mangi: 1.1, muutus: v => { koht1 = v; naita(); } }); };
  L = lava(joonista, { elav: false }); liugur(); naita();
  $('info').onclick = e => { const b = e.target.closest('[data-m], [data-k]'); if (!b) return; if (b.dataset.k) return riba.sea(+b.dataset.k); if (b.dataset.m === mis) return; riba.peata(); mis = b.dataset.m; koht1 = 1; liugur(); naita(); };
})();
