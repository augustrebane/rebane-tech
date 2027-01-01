// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Toidu hinnad läbi aja: poeriiul kaheteistkümne toidu ja hinnasiltidega. Fail toiduhinnad.json (tooriistad/avaandmed/raha.py)
let D, T, A0, A1, aasta, valitud = '', mida = 'hind', riba, L, KOHAD = [];
const KROON = 15.6466, TUNDE = 168, KORV = 'korv';
// Kood → [nimi, kogus, mis maksis]
const TOIT = { leib: ['Rye bread', '1 kg', 'A kilo of rye bread'], sai: ['White bread', '1 kg', 'A kilo of white bread'], piim: ['Milk', '1 l', 'A litre of milk'], voi: ['Butter', '1 kg', 'A kilo of butter'], juust: ['Cheese', '1 kg', 'A kilo of cheese'], munad: ['Eggs', '10', 'Ten eggs'], kana: ['Chicken', '1 kg', 'A kilo of chicken'], siga: ['Pork', '1 kg', 'A kilo of pork'], kartul: ['Potatoes', '1 kg', 'A kilo of potatoes'], oun: ['Apples', '1 kg', 'A kilo of apples'], jahu: ['Flour', '1 kg', 'A kilo of flour'], suhkur: ['Sugar', '1 kg', 'A kilo of sugar'] };
const KOOD = Object.keys(TOIT), hind = (k, a = aasta) => k === KORV ? KOOD.reduce((s, q) => s + T[q][a - A0], 0) : T[k][a - A0], minutid = (k, a = aasta) => Math.round(hind(k, a) / (D.palk[a - A0] / TUNDE) * 60), arvutus = (a = aasta) => D.arvutatud.includes(a), kroonis = (a = aasta) => a < 2011;
const eur = v => Number(v).toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 }), kr = v => { v *= KROON; return v >= 10 ? nf(Math.round(v)) : Number(v).toLocaleString('en-GB', { minimumFractionDigits: 1, maximumFractionDigits: 1 }); };
const umbes = a => arvutus(a) ? '≈ ' : '', raha = (k, a = aasta) => kroonis(a) ? `${kr(hind(k, a))} kr` : `${eur(hind(k, a))} €`, rahaga = (k, a) => umbes(a) + raha(k, a) + (kroonis(a) ? ` (${eur(hind(k, a))} €)` : ''), sonaga = (k, a = aasta) => kroonis(a) ? `${kr(hind(k, a))} kroons` : `${eur(hind(k, a))} euros`;
const aeg = m => m < 60 ? `${m} min` : `${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60} min` : ''}`, ajaks = m => { const t = Math.floor(m / 60), r = m % 60; return [t && `${t}\u00a0${t === 1 ? 'hour' : 'hours'}`, r && `${r}\u00a0${r === 1 ? 'minute' : 'minutes'}`].filter(Boolean).join(' and '); };
const silditekst = k => umbes() + (mida === 'aeg' ? aeg(minutid(k)) : raha(k));
function naita() {
  const k = valitud || KORV, mis = valitud ? `${TOIT[valitud][2]} cost` : 'These 12 foods cost', n = valitud ? TOIT[valitud][0] : 'All 12 foods', lyhi = minutid(k, A1), pikk = minutid(k, A0), V = T && (valitud ? T[valitud] : D.palk.map((_, i) => hind(KORV, A0 + i)));
  $('pealkiri').textContent = `${mis} ${arvutus() ? 'about ' : ''}${sonaga(k)} in\u00a0${aasta}`; $('alapealkiri').textContent = `Someone on average pay had to work ${ajaks(minutid(k))} for it.`;
  sisuks(`<h2>What should the price tag show?</h2>${valik('m', [['hind', 'Price'], ['aeg', 'Working time']], mida, 'What the price tag shows')}
<h2>${n} then and now <small>${valitud ? TOIT[valitud][1] : 'Together'}</small></h2>${faktid([[`Price in ${A0}`, rahaga(k, A0)], [`Price in ${A1}`, rahaga(k, A1)], [`Working time in ${A0}`, aeg(pikk)], [`Working time in ${A1}`, aeg(lyhi)]])}
<h2>${mida === 'aeg' ? 'How long did you have to work?' : 'Price in euros'} <small>${n}, by year</small></h2><div id="graaf"></div>${valitud ? `<div class="kiibid"><button type="button" data-k="">Show all 12 foods together</button></div>` : ''}
<h2>All the foods <small>In ${aasta}</small></h2><p class="mut">Choose a food here or on the shelf.</p>${tulbaread(KOOD.map(q => [mida === 'aeg' ? minutid(q) : hind(q), `${TOIT[q][0]}, ${TOIT[q][1]}`, silditekst(q), q]).sort((a, b) => b[0] - a[0]), 'k', valitud)}`);
  aastagraaf($('graaf'), { algus: A0, V: mida === 'aeg' ? V.map((_, i) => minutid(k, A0 + i)) : V, nimi: mida === 'aeg' ? 'Working time by year' : 'Price by year', loe: v => mida === 'aeg' ? aeg(v) : `${eur(v)} €`, esile: aasta, vali: a => riba.sea(a) });
  L?.nimi(`A shop shelf with price tags, ${aasta}. ${KOOD.map(q => `${TOIT[q][0]}, ${TOIT[q][1]}: ${silditekst(q)}`).join('; ')}`); L?.uuesti();
}
const heledus = {};
function joonista() {
  const m = MOB(), r = vaba(), G = c.createLinearGradient(0, 0, 0, H); G.addColorStop(0, '#1d3a46'); G.addColorStop(1, '#2c5a55'); c.fillStyle = G; c.fillRect(0, 0, W, H); hele(r.x + r.w / 2, r.y + r.h * .2, r.w * .75, '#ffe2a8', .2);
  const nx = r.w / r.h > 2.1 ? 6 : 4, ny = 12 / nx, lai1 = Math.min(r.w, r.h * (nx === 6 ? 2.6 : 1.75)), x0 = r.x + (r.w - lai1) / 2, w = lai1 / nx, hh = r.h / ny, sk = Math.min(m ? 15 : 25, w * .17, hh * .15), sh = sk * 2.3, ux = m ? 6 : 16; let liigub = false; KOHAD = [];
  kast(x0 - ux, r.y - 6, lai1 + 2 * ux, r.h + 12, m ? 12 : 20, 'rgba(8,24,34,.5)');
  const R = KOOD.map((k, i) => {
    const X = i % nx, Y = i / nx | 0, cx = x0 + w * (X + .5), y0 = r.y + hh * Y, laud = y0 + hh - sh - 3, on = +(!valitud || valitud === k), h = lahene(heledus, k, on, .2); if (Math.abs(h - on) > .01) liigub = true; else heledus[k] = on; KOHAD.push([k, x0 + w * X, y0, w, hh]);
    if (!X) { kast(x0 - ux, laud, lai1 + 2 * ux, sh * .5, 3, '#b58a5f'); kast(x0 - ux, laud, lai1 + 2 * ux, 3, 2, '#dcb487'); kast(x0 - ux, laud + sh * .5, lai1 + 2 * ux, 5, 0, 'rgba(0,0,0,.25)'); } return { k, cx, y0, laud, h, s: Math.min(w * .36, (laud - y0) * .43) };
  }), koos = KOOD.every(k => laius(`${TOIT[k][0]}, ${TOIT[k][1]}`, sk * .8, 600) < w - sk * 1.1 - 4), ese = ({ k, cx, laud, s }) => { c.save(); ovaal(cx, laud + 1, s * .95, s * .1, 'rgba(0,0,0,.35)'); c.translate(cx, laud + 1 - s); c.scale(s, s); PILT[k](); c.restore(); };
  for (const q of R) { ese(q); if (q.h < .99) { c.globalAlpha = .62 * (1 - q.h); kast(q.cx - w / 2 - .5, q.y0 - 2, w + 1, q.laud - q.y0 + 2, 0, '#1a3038'); c.globalAlpha = 1; } }
  const v = R.find(q => q.k === valitud); if (v) { hele(v.cx, v.laud - v.s, v.s * 1.9, '#ffe9b8', .55 * v.h); ese(v); }
  // Hinnasilt: kroonide ajal kollakas paber, arvutatud hinnal katkendlik äär
  for (const { k, cx, laud, h } of R) {
    const nimi = TOIT[k][0] + (koos ? `, ${TOIT[k][1]}` : ''), t = silditekst(k), tw = Math.min(w - 6, Math.max(laius(t, sk, 800), laius(nimi, sk * .8, 600)) + sk * 1.1), ty = laud + 2; c.globalAlpha = .55 + .45 * h; kast(cx - tw / 2, ty, tw, sh, 5, kroonis() ? '#fff0c2' : '#fff'); c.strokeStyle = valitud === k ? '#ff9a5c' : arvutus() ? '#7d6a3a' : 'rgba(20,30,50,.25)'; c.lineWidth = valitud === k ? 3 : 1.5; c.setLineDash(arvutus() && valitud !== k ? [4, 3] : []); c.beginPath(); c.roundRect(cx - tw / 2, ty, tw, sh, 5); c.stroke(); c.setLineDash([]);
    silt(nimi, cx, ty + sk * .92, { k: sk * .8, p: 600, v: '#46506e', l: 0 }); silt(t, cx, ty + sk * 1.98, { k: Math.min(sk, sk * (tw - 8) / laius(t, sk, 800)), p: 800, v: '#1b2350', l: 0 }); c.globalAlpha = 1;
  }
  if (liigub) L.uuesti();
}
const kus = (x, y) => KOHAD.find(([, a, b, w, h]) => x >= a && x < a + w && y >= b && y < b + h)?.[0], vali = k => { valitud = k === valitud ? '' : k; naita(); };
(async () => {
  $('info').innerHTML = '<p class="ootab">Loading …</p>'; try { D = await andmed('toiduhinnad'); } catch (e) { return viga($('info'), e); }
  T = Object.fromEntries(D.read); A0 = D.algus; A1 = A0 + D.palk.length - 1; aasta = A0;
  L = lava(joonista, { elav: false, klops: (x, y) => { const k = kus(x, y); if (k) vali(k); } }); L.C.addEventListener('pointermove', e => { const q = L.C.getBoundingClientRect(); L.osutab(!!kus(e.clientX - q.left, e.clientY - q.top)); });
  riba = ajariba({ min: A0, max: A1, v: aasta, nimi: 'Year', tekst: v => `${v}`, margid: [A0, 2004, 2011, 2018, A1].map(v => [v, `${v}`]), mangi: 2, muutus: v => { aasta = v; naita(); } }); naita();
  ajalugu.lisa.t = [() => valitud, v => { valitud = TOIT[v] ? v : ''; naita(); }];
  $('info').onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.m) { mida = b.dataset.m; naita(); } else if ('k' in b.dataset) { if (b.dataset.k) vali(b.dataset.k); else vali(valitud); } };
})();
