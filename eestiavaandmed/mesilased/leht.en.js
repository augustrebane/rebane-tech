// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Mesilased: Eesti kärjekaart. Mida heledam kann, seda rohkem mesilaid; mesilased tiirlevad valitud koha ringi ümber
// Andmefailis on ainult 3 km laiuste kärgede arvud. Kus on üks või kaks mesilat, seal on ainult märge „alla 3", seega on ringi arv alati ligikaudne
const TARTU = { t: 'Tartu', x: 660000, y: 6473200, naide: true }, KANN = 3000, SAMM = 1e4;
/** Linnad kaardil: nimi, L-EST x, y ja kas nimi on näha ka kogu Eesti vaates telefonis (2), ainult arvutis (1) või ainult lähedalt (0). */
const LINNAD = [['Tallinn', 542400, 6588900, 2], ['Tartu', 660000, 6473200, 2], ['Pärnu', 529700, 6470900, 2], ['Narva', 736400, 6586700, 2], ['Kuressaare', 411400, 6457000, 2], ['Viljandi', 593800, 6470100, 1], ['Võru', 678500, 6415200, 1], ['Rakvere', 634700, 6580200, 1], ['Haapsalu', 473600, 6533900, 0], ['Kärdla', 428200, 6540800, 0], ['Paide', 589800, 6528200, 0], ['Rapla', 545600, 6541000, 0], ['Jõgeva', 638500, 6514100, 0], ['Põlva', 681000, 6439000, 0], ['Valga', 621700, 6405700, 0], ['Jõhvi', 694800, 6584500, 0]];
let D, L, riba, siin = TARTU, raadius = 5, lahedal = false; const PAKID = new Map(), KANNUD = []; let R0, PUNKTID;
/** Mitu mesilat on ringis: servale jäävast kärjest loeb see osa, mis jääb ringi sisse. */
function mesilaid(x, y, R) {
  let s = 0; const d0 = R + R0; for (let i = Math.floor((x - d0) / SAMM); i <= Math.floor((x + d0) / SAMM); i++) for (let j = Math.floor((y - d0) / SAMM); j <= Math.floor((y + d0) / SAMM); j++) for (const [a, b, n] of PAKID.get(`${i},${j}`) || []) {
    const d = Math.hypot(a - x, b - y); if (d < R - R0) s += n; else if (d < d0) s += n * PUNKTID.filter(([p, q]) => (a + p - x) ** 2 + (b + q - y) ** 2 < R * R).length / PUNKTID.length;
  } return s;
}
/** Aadressi puhul maja, kaardil valitud koha puhul küla või linn. */
const kohanimi = () => siin.t.startsWith('Place on the map, ') ? siin.t.split(', ').at(-1) : siin.t.split(',')[0];
const umbes = s => s < 30 ? Math.round(s) : s < 100 ? Math.round(s / 5) * 5 : Math.round(s / 10) * 10;
function naita() {
  const s = mesilaid(siin.x, siin.y, raadius * 1000), n = umbes(s), mitu = s < .05 ? 'no apiaries' : n < 3 ? 'fewer than 3 apiaries' : `about ${nf(n)} apiaries`, M = D.mesi, [y, pered, , kokku, soob] = M.at(-1);
  $('pealkiri').textContent = `${kohanimi()}: ${mitu} within ${raadius}\u00a0km`; $('alapealkiri').textContent = `An apiary is a place where beehives stand. The Estonian register lists ${nf(D.kokku)} of them. ${siin.naide ? 'Tartu is shown as an example. ' : ''}Tap the map and choose your own place.`;
  if (!$('mesi')) { $('info').innerHTML = `<div class="kiibid"><button type="button" id="eesti">Show all of Estonia</button></div><h2>How much honey does one colony give? <small>Per year</small></h2><div id="mesi"></div><h2>Estonian honey in ${y}</h2>${faktid([['Bee colonies', nf(pered * 1000)], ['Honey in all', `${nf(kokku)} tonnes`], ['One person ate on average', `${nf(soob, 2)} kg`]])}`; aastagraaf($('mesi'), { V: M.map(r => r[2]), sildid: M.map(r => r[0]), esile: M.length - 1, nimi: 'Honey from one colony by year', loe: v => `${nf(v)} kg` }); $('eesti').onclick = () => kaugelt(true); }
  $('eesti').parentNode.hidden = !lahedal; L?.nimi(`Honeycomb map of apiaries in Estonia. ${$('pealkiri').textContent}.`); L?.uuesti();
}
/** Lähivaade: ring ja selle ümbrus; `kaugelt(true)` näitab jälle kogu Eestit. */
function kaugelt(on) { lahedal = !on; SUUM.mine(1); sihi(on ? undefined : ymbrus(siin.x, siin.y, Math.max(32000, raadius * 2300))); naita(); }
/* ---- Joonis ---- */
/** Kärjekannud kaardi ühikutes: kuus nurka ja mesilate arv. Kann on 3 km raadiusega, umbes 5 km lai. */
function laoKannud() {
  const w = KANN * Math.sqrt(3), h = KANN * 1.5; for (let j = 0; j < 62; j++) for (let i = 0; i < 75; i++) {
    const x = 366000 + w * (i + j % 2 / 2), y = 6634100 - h * j, n = mesilaid(x, y, KANN * .91); if (n <= .3) { const [a, b] = yhikuks(x, y); if (!VALD.some(v => ringeSees(v.K, a, b))) continue; }
    KANNUD.push([Array.from({ length: 6 }, (_, k) => { const a = Math.PI / 3 * k + Math.PI / 6; return yhikuks(x + Math.cos(a) * KANN * .93, y + Math.sin(a) * KANN * .93); }), n > .3 ? n : 0, yhikuks(x, y)]);
  }
}
const MESI = ['#4a2c22', '#a85a12', '#f09a1c', '#ffd257', '#fff3bd'], ell = (x, y, a, b, n, v) => { c.fillStyle = v; c.beginPath(); c.ellipse(x, y, a, b, n, 0, 7); c.fill(); };
function karjed() {
  c.fillStyle = 'rgba(11,15,45,.42)'; c.fillRect(0, 0, W, H); const R = 3 * kilomeeter();
  kaardil(() => { for (const [P, n] of KANNUD) { c.beginPath(); for (const p of P) c.lineTo(...p); c.closePath(); c.globalAlpha = n ? .94 : 1; c.fillStyle = n ? aste(MESI, Math.sqrt(Math.min(1, n / 14))) : 'rgba(120,80,40,.2)'; c.fill(); } }); c.globalAlpha = 1;
  if (R > 4) for (const [, n, [a, b]] of KANNUD) if (n) ell(PIND.x + a * PIND.s - R * .24, PIND.y + b * PIND.s - R * .3, R * .36, R * .2, -.5, 'rgba(255,255,255,.16)');
}
function mesilane(x, y, s, a) {
  c.save(); c.translate(x, y); if (Math.cos(a) < 0) c.scale(-1, 1); ell(-s * .1, -s * .55, s * .32, s * .5, -.5, 'rgba(235,245,255,.75)'); ell(s * .18, -s * .55, s * .28, s * .46, .4, 'rgba(235,245,255,.75)'); ell(0, 0, s * .72, s * .46, 0, '#ffb52e');
  c.fillStyle = '#2a1c10'; for (const b of [-.32, .02, .34]) c.fillRect(b * s, -s * .42, s * .15, s * .84); ell(s * .6, -s * .04, s * .27, s * .27, 0, '#2a1c10'); c.restore();
}
function joonista(t) {
  const T = t / 1000, m = MOB(), liigu = liigub(); joonistaPind(); if (liigu) { L.uuesti(); karjed(); } else vahele('karjed', '', karjed);
  const [x, y] = lestis(siin.x, siin.y), km = kilomeeter(), r = raadius * km, lahe = km > 3; KATE = []; const nimi = kohanimi(); hoia(siin.x + '|' + siin.y, x, y); mahub(x, y + r + 6, r * 2 + (m ? 20 : 44), r * 2 + (m ? 20 : 44));
  for (const [n, a, b, tase] of LINNAD) if (tase >= (lahe ? 0 : m ? 2 : 1)) { const [p, q] = lestis(a, b); if (p < vasakult() + 4 || p > W - 4 || q < 70 || q > H - 10) continue; const k = m ? 12 : 14, w = laius(n, k), px = servas(p, w / 2 + 6); if (pisisilt(n, px, q - 8, { k, s: '#1a1226' })) ell(p, q, 2.6, 2.6, 0, '#fff'); }
  c.beginPath(); c.arc(x, y, r, 0, 7); c.lineWidth = 5; c.strokeStyle = 'rgba(20,10,30,.6)'; c.stroke(); c.lineWidth = 2.4; c.strokeStyle = '#fff'; c.stroke(); ell(x, y, lahe ? 5 : 3.2, lahe ? 5 : 3.2, 0, '#ff6a2c');
  const s = m && !lahe ? 6 : 8; for (let i = 0; i < 7; i++) { const a = T * (.5 + i * .07) * (i % 2 ? 1 : -1) + i * .9, d = r + s * 2.1 + Math.sin(T * 1.7 + i * 2) * s * .8; mesilane(x + Math.cos(a) * d, y + Math.sin(a) * d * .86, s, a + (i % 2 ? 1.57 : -1.57)); }
  silt(nimi, servas(x, 40), y - r * .97 - s * 4.6, { k: m ? 13 : 16, p: 800, s: '#1a1226' });
}
(async () => {
  if (!$('kaarditeade')) document.body.insertAdjacentHTML('beforeend', '<p id="kaarditeade" class="kaarditeade" role="status" hidden></p>');
  $('info').innerHTML = '<p class="ootab">Loading …</p>'; try { [D] = await Promise.all([andmed('mesilased'), laeVallad()]); } catch (e) { return viga($('info'), e); }
  const [X0, Y0, lai3] = D.alus; R0 = lai3 / Math.sqrt(3); PUNKTID = [[0, 0]]; for (const a of [.36, .76]) for (let i = 0; i < 12; i++) PUNKTID.push([Math.cos(i * Math.PI / 6) * R0 * a, Math.sin(i * Math.PI / 6) * R0 * a]);
  for (const [q, r, n] of D.read) { const x = X0 + lai3 * (q + r / 2), y = Y0 - R0 * 1.5 * r, k = `${Math.floor(x / SAMM)},${Math.floor(y / SAMM)}`; if (!PAKID.has(k)) PAKID.set(k, []); PAKID.get(k).push([x, y, n < 3 ? D.alla3 : n]); }
  laoKannud(); $('seis').textContent = kp(D.kuni); let kirjuta; const vali = k => { siin = k; kaugelt(false); ajalukku(kohaAadress(k)); }, siit = (lon, lat) => kaardilt(lon, lat, k => { kirjuta(k.t); vali(k); });
  L = lava(joonista, { klops: (x, y) => siit(...LEST.ll(...maapunkt(x, y))) }); L.osutab(true); laePind(() => L.uuesti());
  riba = ajariba({ min: 3, max: 20, v: raadius, nimi: 'Distance', tekst: v => `${v} km`, margid: [3, 10, 15, 20].map(v => [v, `${v} km`]), muutus: v => { raadius = v; if (lahedal) kaugelt(false); else naita(); } });
  kirjuta = otsing($('otsi'), $('vasted'), aadressid, vali, () => { siin = TARTU; kaugelt(true); }); const link = lingiKoht(); naita(); if (link) { kirjuta(link.t); onKoht(link); siin = link; kaugelt(false); } else meenuta(k => { kirjuta(k.t); vali(k); });
  alusta(siit, Promise.resolve());
})();
