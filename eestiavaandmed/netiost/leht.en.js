// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Pakiautomaat: sada kappi, iga kapp on üks inimene sajast. Fail netiost.json (tooriistad/avaandmed/pood.py)
let D, T, A0, A1, aasta, asi = 'riided', riba, L;
// Pakid ruudus -1..1, alumine serv on y = 1
const PILT = {
  riided() { hulk('#5fa8ef', [-.98, -.5], [-.5, -.88], [.5, -.88], [.98, -.5], [.74, -.08], [.56, -.22], [.56, 1], [-.56, 1], [-.56, -.22], [-.74, -.08]); ovaal(0, -.88, .24, .16, '#2f63b0'); },
  piletid() { c.save(); c.translate(0, .3); c.rotate(-.18); rk(-.95, -.48, 1.9, .96, .12, '#e2567c'); for (const x of [-.95, .95]) ovaal(x, 0, .16, .16, '#3a2c3c'); for (let y = -.38; y < .4; y += .2) rk(.34, y, .06, .1, .02, '#ffd9e4'); rk(-.6, -.18, .74, .12, .04, '#ffd9e4'); rk(-.6, .1, .5, .1, .04, '#ffd9e4'); c.restore(); },
  toidutellimus() { hulk('#e9c48a', [-.98, .5], [.98, .5], [.98, 1], [-.98, 1]); hulk('#f6dcae', [-.98, .5], [-.7, -.1], [.7, -.1], [.98, .5]); hulk('#f0b53a', [-.5, .4], [0, -.9], [.62, .3]); viiv('#c98a3b', .16, [0, -.84], [.6, .28]); for (const [x, y] of [[0, -.4], [-.16, .1], [.24, .06]]) ovaal(x, y, .12, .12, '#d9483f'); },
  ilu() { rk(-.5, -.2, 1, 1.2, .16, '#f3a7b8'); rk(-.24, -.62, .48, .44, .04, '#e6ecfa'); rk(-.3, -.98, .6, .38, .08, '#e2b64f'); rk(-.32, .18, .64, .44, .04, '#fff'); ovaal(0, .4, .14, .14, '#e2567c'); },
  ravim,
  toit() { rk(-.72, -.14, 1.44, 1.14, .08, '#c99a63'); for (const [x, v, h] of [[-.42, '#e0574c', .5], [.42, '#f0b53a', .44]]) ovaal(x, -.2, .28, h * .6, v); rk(-.12, -.98, .26, .9, .1, '#d9a05c'); hulk('#58a05a', [-.3, -.2], [-.16, -.8], [0, -.2]); rk(-.72, .26, 1.44, .18, 0, '#b58450'); },
  kodu: tool,
  arvuti() { rk(-.76, -.66, 1.52, 1.16, .08, '#30384f'); rk(-.66, -.56, 1.32, .94, .03, '#6fb4f2'); hulk('rgba(255,255,255,.35)', [-.5, .36], [0, -.54], [.3, -.54], [-.2, .36]); hulk('#aab6d0', [-.76, .52], [.76, .52], [.98, .9], [-.98, .9]); },
  masin() { rk(-.6, -.98, 1.2, 1.98, .1, '#dfe7f7'); rk(-.6, -.98, 1.2, .36, [.1, .1, 0, 0], '#b9c5de'); ovaal(0, .22, .44, .44, '#8b97b6'); ovaal(0, .22, .34, .34, '#4f8fe0'); ovaal(.3, -.8, .09, .09, '#e0702c'); },
  puhastus() { rk(-.44, -.3, .88, 1.3, .18, '#4fb0a5'); rk(-.2, -.66, .4, .4, .05, '#3a8a81'); hulk('#e0702c', [-.5, -.98], [.3, -.98], [.3, -.66], [-.24, -.66], [-.24, -.8], [-.5, -.8]); rk(-.3, .1, .6, .5, .06, '#fff'); ovaal(0, .36, .16, .16, '#4fb0a5'); },
  manguasi() { for (const s of [-1, 1]) { ovaal(s * .38, -.76, .2, .2, '#a8734a'); ovaal(s * .56, .28, .2, .32, '#a8734a'); ovaal(s * .34, .84, .28, .18, '#a8734a'); } ovaal(0, .42, .54, .52, '#b98254'); ovaal(0, .48, .32, .32, '#e3bd90'); ovaal(0, -.42, .5, .46, '#b98254'); ovaal(0, -.28, .22, .17, '#e3bd90'); ovaal(-.17, -.5, .06, .07, '#2a1c18'); ovaal(.17, -.5, .06, .07, '#2a1c18'); ovaal(0, -.35, .08, .06, '#2a1c18'); },
  raamat() { hulk('#a8324b', [-.8, -.7], [.5, -.92], [.78, .7], [-.5, .96]); hulk('#f6efdd', [-.5, .96], [.78, .7], [.84, .84], [-.42, 1]); hulk('rgba(255,255,255,.85)', [-.44, -.46], [.32, -.58], [.38, -.3], [-.38, -.16]); viiv('#7a1f35', .1, [-.8, -.68], [-.5, .94]); },
  sport() { ovaal(0, .08, .9, .9, '#f4f7ff'); hulk('#2b3350', [0, -.3], [.34, -.04], [.2, .36], [-.2, .36], [-.34, -.04]); for (let i = 0; i < 5; i++) { const a = i * 1.257 - Math.PI / 2, x = Math.cos(a), y = Math.sin(a); viiv('#2b3350', .05, [x * .36, .06 + y * .36], [x * .7, .08 + y * .7]); ovaal(x * .84, .08 + y * .84, .13, .13, '#2b3350'); } },
  auto() { ovaal(0, .08, .92, .92, '#232a3e'); ovaal(0, .08, .56, .56, '#c9d2e6'); for (let i = 0; i < 5; i++) { c.save(); c.translate(0, .08); c.rotate(i * 1.2566); rk(-.07, -.5, .14, .5, .04, '#7d8aab'); c.restore(); } ovaal(0, .08, .15, .15, '#49536f'); }
};
// Kood → [nimi, mida osteti]
const ASI = { riided: ['Clothes and shoes', 'clothes or shoes'], piletid: ['Event tickets', 'event tickets'], toidutellimus: ['Food deliveries', 'ready-made food'], ilu: ['Beauty products', 'beauty products'], ravim: ['Medicines and vitamins', 'medicines or vitamins'], toit: ['Groceries', 'groceries'], kodu: ['Furniture and home goods', 'furniture or home goods'], arvuti: ['Computers and phones', 'computers, phones or accessories'], masin: ['Appliances and electronics', 'appliances or electronics'], puhastus: ['Washing and cleaning products', 'washing or cleaning products'], manguasi: ['Toys and children’s goods', 'toys or children’s goods'], raamat: ['Books and newspapers', 'books, newspapers or magazines'], sport: ['Sports goods', 'sports goods'], auto: ['Cars, bicycles and their parts', 'cars, bicycles or their parts'] };
const mitu = (k, a = aasta) => T[k]?.[a - A0], inimest = v => `${nf(Math.round(v))} ${Math.round(v) === 1 ? 'person' : 'people'}`;
function naita() {
  const [nimi, mida] = ASI[asi], v = mitu(asi), K = Object.keys(ASI).filter(k => T[k] && mitu(k) !== null);
  $('pealkiri').textContent = `${inimest(v)} out of 100 bought ${mida} online`; $('alapealkiri').textContent = `This is what people aged 16–74 said in ${aasta} about the last three months.`;
  sisuks(`<h2>What was bought? <small>People out of 100, ${aasta}</small></h2><p class="mut">Choose what is behind the doors.</p>${tulbaread(K.map(k => [mitu(k), ASI[k][0], nf(Math.round(mitu(k))), k]).sort((a, b) => b[0] - a[0]), 'k', asi)}
<h2>${nimi} <small>People out of 100, by year</small></h2><div id="graaf"></div>
<h2>How many people bought online at all? <small>${aasta}</small></h2>${faktid([['Bought something in the last three months', `${nf(Math.round(D.ostjaid[aasta - A0]))} out of 100`], ['Bought nothing', `${100 - Math.round(D.ostjaid[aasta - A0])} out of 100`]])}`);
  aastagraaf($('graaf'), { algus: A0, V: T[asi], nimi: 'People out of 100 by year', loe: v => `${nf(Math.round(v))} out of 100`, esile: aasta, vali: a => riba.sea(a) });
  L?.nimi(`A parcel locker with a hundred doors. Open doors: ${nf(Math.round(v))}. That many people out of 100 bought ${mida} online, ${aasta}`); L?.uuesti();
}
const lahti = [];
function joonista(t) {
  const m = MOB(), r = vaba(), G = c.createLinearGradient(0, 0, 0, H); G.addColorStop(0, '#101a44'); G.addColorStop(.7, '#2c3a72'); G.addColorStop(1, '#55618f'); c.fillStyle = G; c.fillRect(0, 0, W, H);
  const n = Math.round(mitu(asi)), lai1 = Math.min(r.w, r.h * 1.45), x0 = r.x + (r.w - lai1) / 2, pea = Math.max(m ? 27 : 46, r.h * .085), jalg = m ? 8 : 18, w = (lai1 - 12) / 10, h = (r.h - pea - jalg - 8) / 10; let liigub = false;
  laik('#e9effb', () => { c.moveTo(0, H); c.lineTo(0, r.y + r.h - jalg); c.quadraticCurveTo(W / 2, r.y + r.h - jalg - 14, W, r.y + r.h - jalg); c.lineTo(W, H); });
  hele(r.x + r.w / 2, r.y + r.h * .4, lai1 * .8, '#ffc27d', .2); kast(x0 - 3, r.y, lai1 + 6, r.h - jalg + 4, 8, '#1a2140'); kast(x0, r.y + 3, lai1, r.h - jalg - 2, 6, '#e0702c');
  const k0 = Math.min(m ? 15 : 24, pea * .56), t0 = `${ASI[asi][0]}: ${n} out of 100`, kk = Math.min(k0, k0 * (lai1 - 24) / laius(t0, k0, 800)); kast(x0 + 6, r.y + 6, lai1 - 12, pea - 5, 4, '#1a2140'); silt(t0, x0 + lai1 / 2, r.y + 4 + pea / 2 + kk * .35, { k: kk, p: 800, v: '#ffdba8', l: 0 });
  for (let i = 0; i < 100; i++) {
    const x = x0 + 6 + (i % 10) * w, y = r.y + pea + 5 + (i / 10 | 0) * h, siht = i < n ? 1 : 0, vana = lahti[i] ?? 0, v = rahulik.matches ? siht : vana + Math.sign(siht - vana) * Math.min(Math.abs(siht - vana), .09); lahti[i] = v; if (v !== siht) liigub = true;
    kast(x + 1, y + 1, w - 2, h - 2, 2, '#20283f'); if (v > .02) { const Q = c.createLinearGradient(0, y, 0, y + h); Q.addColorStop(0, '#ffe7b8'); Q.addColorStop(1, '#c98d4a'); c.fillStyle = Q; c.globalAlpha = Math.min(1, v * 1.6); c.fillRect(x + 2, y + 2, w - 4, h - 4); c.globalAlpha = 1; ovaal(x + w * .56, y + h - 3.5, w * .25, 1.8, 'rgba(60,30,10,.35)'); ese(PILT[asi], x + w * .56, y + h - 3, Math.min(h * .4, w * .36) * Math.min(1, v * 1.3)); }
    const lk = (w - 2) * (1 - .84 * v), u = h * .1 * v; hulk(v > .5 ? '#c9d3e8' : segu('#f3f6ff', '#c9d3e8', v), [x + 1, y + 1], [x + 1 + lk, y + 1 + u * .5], [x + 1 + lk, y + h - 1 - u * .5], [x + 1, y + h - 1]); if (v < .4) { ovaal(x + lk - 3.5, y + h / 2, Math.max(1.3, h * .05), Math.max(1.3, h * .05), '#8b97b6'); viiv('rgba(40,54,96,.16)', 1, [x + 4, y + h * .28], [x + lk * .5, y + h * .28]); }
  }
  for (let i = 0; i < 40; i++) { const [u, q, s] = TAHED[i], y = ((q + t / 15e3 * (.6 + s * .3)) % 1) * H; ovaal(((u + Math.sin(t / 2600 + i) * .01 + 1) % 1) * W, y, s * 1.5, s * 1.5, 'rgba(255,255,255,.7)'); }
  if (liigub) L.uuesti();
}
(async () => {
  $('info').innerHTML = '<p class="ootab">Loading …</p>'; try { D = await andmed('netiost'); } catch (e) { return viga($('info'), e); }
  T = Object.fromEntries(D.read); A0 = D.algus; A1 = aasta = A0 + D.ostjaid.length - 1; L = lava(joonista, {});
  riba = ajariba({ min: A0, max: A1, v: aasta, nimi: 'Year', tekst: v => `${v}`, margid: Array.from({ length: A1 - A0 + 1 }, (_, i) => [A0 + i, `${A0 + i}`]), mangi: 1, muutus: v => { aasta = v; naita(); } }); naita(); ajalugu.lisa.t = [() => asi === 'riided' ? '' : asi, v => { asi = T[v] && ASI[v] ? v : 'riided'; naita(); }];
  $('info').onclick = e => { const b = e.target.closest('button[data-k]'); if (b) { asi = b.dataset.k; naita(); } };
})();
