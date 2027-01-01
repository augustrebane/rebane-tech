// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Eesti tehased: kaksteist tootmisliini, mille kiirus tuleb aasta toodangust. Fail tehased.json (tooriistad/avaandmed/pood.py)
let D, T, valitud = '', aeg = 'paev', L, KOHAD = [];
const olle = (v, x = 0, s = 1) => { rk(x - .13 * s, -.98 * s + (1 - s), .26 * s, .7 * s, .05, v); laik(v, () => { c.moveTo(x - .13 * s, 1 - 1.5 * s); c.bezierCurveTo(x - .14 * s, 1 - 1.1 * s, x - .32 * s, 1 - 1.15 * s, x - .32 * s, 1 - .85 * s); c.lineTo(x - .32 * s, 1); c.lineTo(x + .32 * s, 1); c.lineTo(x + .32 * s, 1 - .85 * s); c.bezierCurveTo(x + .32 * s, 1 - 1.15 * s, x + .14 * s, 1 - 1.1 * s, x + .13 * s, 1 - 1.5 * s); }); rk(x - .15 * s, 1 - 2 * s, .3 * s, .14 * s, .03, '#f0c04a'); rk(x - .32 * s, 1 - .7 * s, .64 * s, .42 * s, 0, '#f7efd8'); };
// Tooted ruudus -1..1, alumine serv on y = 1
const PILT = {
  olu() { for (const x of [-.58, 0, .58]) olle('#8a5a24', x, .86); rk(-.98, .2, 1.96, .8, .08, '#d9a12e'); rk(-.98, .2, 1.96, .14, .05, '#f0c04a'); rk(-.3, .48, .6, .2, .1, '#8a5f12'); },
  rostsai() { rk(-.9, -.3, 1.8, 1.3, .12, '#f3e6c6'); for (let x = -.78; x < .8; x += .26) rk(x, -.44, .22, .5, .08, '#c98a4b'); rk(-.9, .1, 1.8, .6, 0, '#3f7fd0'); rk(-.5, .26, 1, .12, .05, '#fff'); rk(-.3, .46, .6, .1, .05, '#cfe0fb'); },
  hapukoor() { hulk('#f5f8ff', [-.7, -.5], [.7, -.5], [.54, 1], [-.54, 1]); rk(-.8, -.66, 1.6, .2, .06, '#4f8fe0'); hulk('#4f8fe0', [-.66, -.1], [.66, -.1], [.58, .6], [-.58, .6]); ovaal(0, .25, .3, .24, '#f5f8ff'); },
  leib() { rk(-.95, -.5, 1.9, 1.5, [.6, .6, .14, .14], '#5f3820'); rk(-.82, -.38, 1.64, .6, [.5, .5, .1, .1], '#7a4a2b'); for (const x of [-.45, 0, .45]) { c.save(); c.translate(x, -.08); c.rotate(.5); rk(-.06, -.26, .12, .5, .06, '#b98452'); c.restore(); } },
  kyynal() { rk(-.34, -.36, .68, 1.36, .08, '#f2e4c4'); rk(-.34, .2, .68, .8, [0, 0, .08, .08], '#e8d3a4'); viiv('#4a3a2c', .07, [0, -.36], [0, -.56]); laik('#ffb13d', () => { c.moveTo(0, -1); c.bezierCurveTo(.3, -.7, .22, -.48, 0, -.48); c.bezierCurveTo(-.22, -.48, -.3, -.7, 0, -1); }); ovaal(0, -.62, .09, .13, '#fff2c0'); },
  viiner() { for (const [x, y, n] of [[-.3, .66, .1], [.28, .62, -.1], [0, .2, .05]]) { c.save(); c.translate(x, y); c.rotate(n); rk(-.72, -.2, 1.44, .42, .21, '#c9553d'); rk(-.56, -.13, 1.0, .1, .05, '#e88a6c'); c.restore(); } },
  kassitoit() { rk(-.72, -.36, 1.44, 1.3, .12, '#7a5bb8'); ovaal(0, -.36, .72, .18, '#cfd6e6'); ovaal(0, -.38, .58, .12, '#a9b3c9'); ovaal(0, .94, .72, .1, '#5f459a'); ovaal(0, .34, .34, .3, '#ffe2b0'); hulk('#ffe2b0', [-.32, .28], [-.28, -.1], [-.04, .1]); hulk('#ffe2b0', [.32, .28], [.28, -.1], [.04, .1]); ovaal(-.12, .32, .05, .06, '#4a3a2c'); ovaal(.12, .32, .05, .06, '#4a3a2c'); },
  verivorst() { c.strokeStyle = '#4a2226'; c.lineWidth = .46; c.lineCap = 'round'; c.beginPath(); c.arc(0, -.1, .66, .35, 2.8); c.stroke(); c.strokeStyle = '#7d4246'; c.lineWidth = .1; c.beginPath(); c.arc(0, -.1, .56, .7, 2.1); c.stroke(); viiv('#d9c49a', .07, [-.72, .12], [-.9, -.2]); viiv('#d9c49a', .07, [.72, .12], [.9, -.2]); ovaal(0, .96, .8, .08, 'rgba(0,0,0,.25)'); },
  rinnahoidja() { for (const s of [-1, 1]) { viiv('#e2567c', .09, [s * .46, .1], [s * .5, -.9]); laik('#f07a9a', () => { c.moveTo(s * .04, .3); c.bezierCurveTo(s * .1, -.1, s * .5, -.3, s * .6, -.1); c.lineTo(s * .96, .36); c.lineTo(s * .94, .6); c.bezierCurveTo(s * .6, 1.02, s * .1, .95, s * .04, .6); }); } rk(-.96, .36, 1.92, .1, .04, '#d1486d'); },
  sokid() { for (const [x, v] of [[.16, '#3f78c9'], [-.3, '#5b97ea']]) { laik(v, () => { c.moveTo(x - .28, -1); c.lineTo(x + .2, -1); c.lineTo(x + .2, .2); c.bezierCurveTo(x + .2, .5, x + .7, .5, x + .7, .8); c.bezierCurveTo(x + .7, 1, x + .4, 1, x + .2, .96); c.bezierCurveTo(x - .2, .86, x - .28, .5, x - .28, .2); }); rk(x - .28, -1, .48, .18, .03, '#f3f6ff'); rk(x - .28, -.62, .48, .12, 0, '#f3f6ff'); } },
  aken() { rk(-.86, -1, 1.72, 2, .05, '#c58a52'); rk(-.7, -.84, .64, 1.68, .02, '#a9d6f5'); rk(.06, -.84, .64, 1.68, .02, '#a9d6f5'); hulk('rgba(255,255,255,.5)', [-.6, .2], [-.2, -.6], [-.06, -.6], [-.5, .5]); hulk('rgba(255,255,255,.5)', [.16, .2], [.56, -.6], [.7, -.6], [.26, .5]); rk(-.7, -.06, 1.4, .1, 0, '#c58a52'); },
  graanul() { laik('#e9dcc0', () => { c.moveTo(-.7, 1); c.bezierCurveTo(-.95, .4, -.8, -.3, -.6, -.56); c.lineTo(-.72, -.94); c.lineTo(.72, -.94); c.lineTo(.6, -.56); c.bezierCurveTo(.8, -.3, .95, .4, .7, 1); }); rk(-.62, -.62, 1.24, .1, .03, '#b98a4a'); rk(-.46, -.16, .92, .74, .08, '#4f8f55'); for (const [x, y, n] of [[-.2, .1, .4], [.14, .02, -.3], [-.04, .36, .1], [.24, .34, .6]]) { c.save(); c.translate(x, y); c.rotate(n); rk(-.13, -.05, .26, .1, .05, '#f0d9a4'); c.restore(); } }
};
// Kood → [nimi, ühik loenduris, mida valmis, mitu ühikut on üks pilt]
const TOODE = { olu: ['Beer', 'l', 'litres of beer', 10], rostsai: ['Toast bread', 'kg', 'kilos of toast bread', 1], hapukoor: ['Sour cream', 'kg', 'kilos of sour cream', 1], leib: ['Rye bread', 'kg', 'kilos of rye bread', 1], kyynal: ['Candles', 'kg', 'kilos of candles', 1], viiner: ['Frankfurters', 'kg', 'kilos of frankfurters', 1], kassitoit: ['Pet food', 'kg', 'kilos of pet food', 1], verivorst: ['Black pudding', 'kg', 'kilos of black pudding', 1], sokid: ['Socks', 'pairs', 'pairs of socks', 1], rinnahoidja: ['Bras', 'items', 'bras', 1], aken: ['Wooden windows', 'items', 'wooden windows', 1], graanul: ['Wood pellets', 'kg', 'kilos of wood pellets', 100] };
const AEG = { minut: ['Per minute', 60], tund: ['Per hour', 3600], paev: ['Per day', 86400], aasta: ['Per year', 31536000] }, KOOD = Object.keys(TOODE), sek = k => T[k] / 31536000;
const suur = v => v >= 1e9 ? `${nf(Math.round(v / 1e8) / 10, 1)} miljardit` : v >= 1e6 ? `${nf(Math.round(v / 1e5) / 10, 1)} miljonit` : v >= 1e4 ? `${nf(Math.round(v / 1000))},000` : v >= 100 ? nf(Math.round(v / 10) * 10) : v >= 10 ? nf(Math.round(v)) : komaga(v), yhik = (k, v) => `${v >= 1e9 ? `${nf(Math.round(v / 1e8) / 10, 1)} billion` : v >= 1e6 ? `${nf(Math.round(v / 1e5) / 10, 1)} million` : suur(v)} ${TOODE[k][1]}`;
function naita() {
  const k = valitud || 'leib', [nimi, , mida] = TOODE[k], [sona, s] = AEG[aeg], v = sek(k) * s;
  $('pealkiri').textContent = `Estonian factories make ${suur(v)} ${mida} ${sona.toLowerCase()}`; $('alapealkiri').textContent = 'The number above the belt shows how much has been made since you opened the page.';
  sisuks(`<h2>For how long?</h2>${valik('a', Object.entries(AEG).map(([q, z]) => [q, z[0]]), aeg, 'For how long')}
<h2>All the products <small>${sona}</small></h2><p class="mut">Choose a product here or on the belt.</p>${tulbaread(KOOD.map(q => [0, TOODE[q][0], yhik(q, sek(q) * s), q]), 'k', k)}
<h2>${nimi} <small>${D.kuni}</small></h2>${faktid([['Total in a year', yhik(k, T[k])], ['Per resident of Estonia', yhik(k, T[k] / D.rahvas)], [`One picture on the belt`, `${TOODE[k][3]} ${TOODE[k][1]}`.replace('1 pairs', '1 pair')], ['A new picture comes', kestus(TOODE[k][3] / sek(k))]])}`);
  L?.nimi(`Twelve production lines. ${KOOD.map(q => `${TOODE[q][0]}: ${yhik(q, sek(q) * 3600)} an hour`).join('; ')}`); L?.uuesti();
}
const kestus = s => s < 1 ? 'several times a second' : `every ${s < 9.5 ? komaga(s) : nf(Math.round(s))} seconds`, heledus = {}; let avatud;
function joonista(t) {
  const m = MOB(), r = vaba(), s0 = rahulik.matches ? 0 : (performance.now() - avatud) / 1000, G = c.createLinearGradient(0, 0, 0, H); G.addColorStop(0, '#1b2540'); G.addColorStop(1, '#2f3f5c'); c.fillStyle = G; c.fillRect(0, 0, W, H);
  for (let x = -20; x < W; x += m ? 92 : 150) { kast(x, 0, m ? 60 : 100, H, 0, 'rgba(255,255,255,.022)'); } hele(r.x + r.w / 2, r.y, r.w * .7, '#ffd9a0', .16);
  const nx = r.w / r.h > 1.75 ? 3 : 2, ny = 12 / nx, vahe = m ? 10 : 26, w = (r.w - vahe * (nx - 1)) / nx, hh = r.h / ny, sk = Math.min(m ? 12.5 : 18, hh * .25, w / 13); let liigub = false; KOHAD = [];
  KOOD.forEach((k, i) => {
    const x = r.x + (i % nx) * (w + vahe), y = r.y + (i / nx | 0) * hh, [h, e] = esileTosta(heledus, k, valitud), [nimi, yh, , tk] = TOODE[k], paksus = Math.max(7, hh * .12), lint = y + hh - paksus - (m ? 5 : 12), masin = Math.min(w * .13, 44), s = Math.min((lint - y - sk * 1.25) / 2, w * .09), samm = tk / sek(k), KIIRUS = s * 1.7; if (e) liigub = true; KOHAD.push([k, x, y, w, hh]); c.globalAlpha = .4 + .6 * h;
    if (valitud === k) { c.strokeStyle = '#ff9a5c'; c.lineWidth = 2; c.beginPath(); c.roundRect(x - 4, y - 1, w + 8, hh - (m ? 1 : 5), 9); c.stroke(); }
    // Lint rullidega
    kast(x, lint, w, paksus, paksus / 2, '#101828'); kast(x + 2, lint, w - 4, 2.5, 1, '#8ea0c0'); for (let j = 0, n = Math.round(w / (paksus * 2)); j < n; j++) { const X = x + paksus * .7 + j * (w - paksus * 1.4) / (n - 1), a = s0 * KIIRUS / (paksus * .33); ovaal(X, lint + paksus * .58, paksus * .3, paksus * .3, '#5c6f92'); viiv('#22304c', 1.2, [X - Math.cos(a) * paksus * .22, lint + paksus * .58 - Math.sin(a) * paksus * .22], [X + Math.cos(a) * paksus * .22, lint + paksus * .58 + Math.sin(a) * paksus * .22]); }
    // Tooted: number 1 valmis esimesena pärast lehe avamist, 0 ja väiksemad olid juba lindil
    c.save(); c.beginPath(); c.rect(x + masin - 2, y - 4, w - masin + 2, hh); c.clip(); const viim = Math.floor(s0 / samm); for (let j = viim; j > viim - 60; j--) { const X = x + masin + (s0 - j * samm) * KIIRUS - s; if (X > x + w + s) break; ese(PILT[k], X, lint + .5, s); } c.restore();
    // Masin
    const mh = lint - y - sk * 1.15; kast(x, lint - mh, masin, mh + 2, [6, 6, 2, 2], '#6f83a8'); kast(x, lint - mh, masin, mh * .24, [6, 6, 0, 0], '#8ca0c6'); kast(x + masin * .55, lint - mh * .62, masin * .45, mh * .62, 2, '#1a2338'); ovaal(x + masin * .26, lint - mh * .46, masin * .11, masin * .11, rahulik.matches || (t / 600 + i) % 2 < 1 ? '#7fe0a0' : '#ffb35c');
    const n = rahulik.matches ? `${yhik(k, sek(k) * 3600)} an hour` : tk === 1 && (s0 < samm) ? `new in ${Math.ceil(samm - s0)} s` : `${nf(tk === 1 ? viim : Math.floor(s0 * sek(k)))} ${viim === 1 && yh === 'pairs' ? 'pair' : yh}`, nk = Math.min(sk, sk * (w * .97 - laius(n, sk, 800) - 8) / laius(nimi, sk, 700));
    silt(nimi, x + 2, y + sk * .95, { k: nk, j: 'left', l: 3 }); silt(n, x + w - 2, y + sk * .95, { k: sk, p: 800, j: 'right', v: '#ffd79a', l: 3 }); c.globalAlpha = 1;
  });
  if (liigub) L.uuesti();
}
const vali = k => { valitud = k === valitud ? '' : k; naita(); };
(async () => {
  $('info').innerHTML = '<p class="ootab">Loading …</p>'; try { D = await andmed('tehased'); } catch (e) { return viga($('info'), e); }
  T = Object.fromEntries(D.read); for (const k of [...KOOD]) if (!T[k]) KOOD.splice(KOOD.indexOf(k), 1); avatud = performance.now(); L = puutlava(joonista, (x, y) => kastis(KOHAD, x, y), vali, { elav: true }); naita(); ajalugu.lisa.t = [() => valitud, v => { valitud = T[v] ? v : ''; naita(); }];
  $('info').onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.a) { aeg = b.dataset.a; naita(); } else if (b.dataset.k) { valitud = b.dataset.k; naita(); } };
})();
