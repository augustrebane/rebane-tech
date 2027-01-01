// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Kodused varud: sahver, kus kanistrid ja purgid kasvavad koos pere suuruse ja päevadega. Nimekiri ja kolm liitrit vett inimese kohta päevas on Päästeameti „Koduste varude meelespeast“
let n = 3, d = 7, valitud = 'vesi', L, RAAM; const olemas = new Set();
/** Asi: [tunnus, nimi, selgitus]. */
const ASJAD = [['vesi', 'Drinking water', 'For drinking and cooking.'], ['toit', 'Food', 'Tinned food, packet soups, crispbread, nuts, dried fruit, biscuits, muesli bars, honey. Baby food if needed. Half of the supplies should not need any preparation.'], ['raadio', 'Radio', 'A battery-powered radio with batteries for several uses, or a radio with a solar panel or a hand crank.'], ['valgus', 'Light', 'A torch and spare batteries, a lantern or lamp, candles and matches.'], ['aku', 'Power bank', 'A charged power bank for your phone.'], ['raha', 'Cash', 'Enough to last your household for one week.'],
  ['ravim', 'Medicines', 'Prescription medicines you need every day for at least one month, over-the-counter medicines for one week: painkillers, fever reducers, medicines for allergies, stomach trouble and colds, a remedy for burns.'], ['abi', 'First-aid kit', 'A set of first-aid supplies.'], ['puhas', 'Hygiene', 'Soap, disinfectant, toilet paper, paper tissues, wet wipes, rubbish bags.'], ['riist', 'Tools and dishes', 'A knife, scissors, adhesive tape, plastic sheeting, a tin opener and disposable dishes.'], ['kyte', 'Fuel', 'Firewood, gas or liquid fuel, for example for a generator.'], ['muu', 'Fire extinguisher and more', 'A fire extinguisher and fire blanket, car fuel, a mask, and pet food if needed.']];
/** Asja koht riiulil. */
const KOHT = { raadio: [52, 68], valgus: [146, 68], aku: [242, 68], raha: [340, 68], ravim: [52, 130], abi: [146, 130], puhas: [242, 130], riist: [340, 130], toit: [108, 192], kyte: [262, 192], muu: [345, 192], vesi: [200, 256] };
const KELLELE = ['One person needs', 'Two people need', 'Three people need', 'Four people need', 'Five people need', 'Six people need', 'Seven people need', 'Eight people need'], KAUA = { 1: 'one day', 3: 'three days', 7: 'a week' }, asju = () => olemas.size, PAEVI = { 1: 'for 1 day', 3: 'for 3 days', 7: 'for 7 days' };
const vett = () => 3 * n * d, margi = k => { olemas.has(k) ? olemas.delete(k) : olemas.add(k); valitud = k; naita(); };
function naita() {
  $('pealkiri').textContent = `${KELLELE[n - 1]} ${nf(vett())} litres of drinking water for ${KAUA[d]}`;
  $('alapealkiri').textContent = 'That is three litres per person a day. The Rescue Board recommends supplies “for at least one week”.';
  sisuks(`${valik('p', [[1, '1 day'], [3, '3 days'], [7, '1 week']], d, 'For how long', true)}<h2>Tick off what you have <small>You have ${asju()} of ${ASJAD.length} things</small></h2><ul class="maakonnad jaamad tervisread varud">${ASJAD.map(([k, a, t]) => `<li><button type="button" data-k="${k}" aria-pressed="${olemas.has(k)}"><span><em></em>${a}</span><b>${olemas.has(k) ? 'have it' : k === 'vesi' ? `${nf(vett())} l` : k === 'toit' ? PAEVI[d] : ''}</b></button>${k === valitud ? `<p>${t}</p>` : ''}</li>`).join('')}</ul><p class="mut">One canister in the picture is 5 litres, one tin stands for one person’s food for one day. We do not store what you tick.</p><p class="mut">Keep at least one day’s water at home (${3 * n} litres for ${n === 1 ? 'one person' : `${n} people`}) and know where to get more.</p>`);
  L?.nimi(`A pantry with supplies. ${$('pealkiri').textContent}. You have ${olemas.size} of ${ASJAD.length} things.`); L?.uuesti();
}
/** Asjad kolmel ülemisel riiulil: iga joonise alus on punktis (x, y). */
const PILT = {
  raadio(x, y) { triip('#c3cdea', 2, () => { c.moveTo(x + 22, y - 32); c.lineTo(x + 34, y - 54); }); kast(x - 32, y - 33, 64, 34, 5, '#c0563c'); ketas(x - 14, y - 16, 11, '#3a1d18'); for (let i = -2; i < 3; i++) triip('#c0563c', 1, () => { c.moveTo(x - 22, y - 16 + i * 4); c.lineTo(x - 6, y - 16 + i * 4); }); kast(x + 4, y - 27, 22, 9, 2, '#ffe9b0'); ketas(x + 10, y - 9, 4, '#ffe9b0'); ketas(x + 22, y - 9, 4, '#ffe9b0'); },
  valgus(x, y, T) { hele(x - 12, y - 22, 34, '#ffd76a', .6 + (T ? .08 * Math.sin(T * 5) : 0)); kast(x - 24, y - 36, 24, 36, 5, '#5a6377'); kast(x - 21, y - 30, 18, 22, 3, '#ffe9a8'); triip('#5a6377', 2.4, () => c.arc(x - 12, y - 36, 8, Math.PI, 0)); kast(x + 10, y - 20, 8, 20, 1, '#f3f6ff'); kast(x + 22, y - 14, 8, 14, 1, '#f3f6ff'); leek(x + 14, y - 20, 10, T); leek(x + 26, y - 14, 10, T && T + 2); },
  aku(x, y) { kast(x - 13, y - 42, 26, 42, 5, '#3f8f86'); kast(x - 7, y - 36, 14, 24, 2, '#123c38'); for (let i = 0; i < 4; i++) kast(x - 5, y - 17 - i * 5.4, 10, 3.6, 1, '#7fe0b0'); triip('#c3cdea', 2, () => { c.moveTo(x + 13, y - 8); c.bezierCurveTo(x + 34, y - 8, x + 20, y - 36, x + 36, y - 30); }); },
  raha(x, y) { for (let i = 0; i < 3; i++) kast(x - 28 + i * 3, y - 10 - i * 5, 44, 9, 1.5, ['#8fc3a0', '#e7b06c', '#9db4e8'][i]); for (let i = 0; i < 4; i++) { ovaal(x + 26, y - 3 - i * 4, 9, 3.2, 0, '#ffd76a'); triip('#c99a35', .8, () => c.ellipse(x + 26, y - 3 - i * 4, 9, 3.2, 0, 0, 7)); } },
  ravim(x, y) { kast(x - 28, y - 32, 20, 32, 3, '#ff9a5c'); kast(x - 29, y - 38, 22, 8, 2, '#fff'); kast(x - 26, y - 24, 16, 13, 1, '#fff'); kast(x - 2, y - 20, 34, 20, 2, '#dfe5f5'); kast(x + 2, y - 16, 26, 4, 1, '#8ea3e6'); kast(x + 2, y - 9, 16, 3, 1, '#aeb9dc'); },
  abi(x, y) { kast(x - 28, y - 34, 56, 34, 5, '#2e9b6a'); triip('#2e9b6a', 4, () => c.arc(x, y - 34, 9, Math.PI, 0)); kast(x - 4, y - 28, 8, 22, 1, '#fff'); kast(x - 11, y - 21, 22, 8, 1, '#fff'); },
  puhas(x, y) { kast(x - 28, y - 28, 18, 28, 4, '#8ea3e6'); kast(x - 22, y - 38, 6, 11, 1, '#f3f6ff'); kast(x - 22, y - 40, 14, 4, 1, '#f3f6ff'); ketas(x + 12, y - 15, 15, '#f3f6ff'); ketas(x + 12, y - 15, 5, '#b9a58c'); triip('#d5dcef', 1, () => c.arc(x + 12, y - 15, 10, 0, 7)); },
  riist(x, y) { triip('#c3cdea', 3, () => { c.moveTo(x - 26, y - 40); c.lineTo(x - 10, y - 12); c.moveTo(x - 10, y - 40); c.lineTo(x - 26, y - 12); }); triip('#c0563c', 3, () => { c.moveTo(x - 20, y - 6); c.arc(x - 26, y - 6, 6, 0, 7); c.moveTo(x - 4, y - 6); c.arc(x - 10, y - 6, 6, 0, 7); }); ketas(x + 17, y - 15, 15, '#a9b2c9'); ketas(x + 17, y - 15, 7, '#2b2142'); },
  kyte(x, y) { for (const [a, b] of [[-18, -6], [-4, -6], [10, -6], [-11, -17], [3, -17], [-4, -28]]) { ketas(x + a, y + b, 6.6, '#8a5a38'); ketas(x + a, y + b, 4.6, '#e0b98a'); triip('#b98d5e', .8, () => c.arc(x + a, y + b, 2.4, 0, 7)); } },
  muu(x, y) { kast(x - 11, y - 40, 22, 40, 7, '#e2392d'); kast(x - 4, y - 48, 8, 9, 1, '#30364f'); triip('#30364f', 2.6, () => { c.moveTo(x + 3, y - 45); c.quadraticCurveTo(x + 20, y - 44, x + 15, y - 20); }); kast(x - 8, y - 27, 16, 12, 1, '#fff'); },
  // Toit: üks purk on ühe inimese üks päev
  toit(x, y) { for (let i = 0; i < n * d; i++) { const b = i / 17 | 0, X = x - 94 + (i % 17) * 11, Y = y - (b + 1) * 11.6 - b * .4; kast(X, Y, 9.6, 11.2, 1.6, '#cfd6ea'); nelik(X, Y + 2.6, 9.6, 6, i % 2 ? '#d9b48a' : '#c0563c'); } },
  // Vesi: üks kanister on 5 liitrit
  vesi() { const l = vett(), N = Math.ceil(l / 5 - 1e-9), R = 17, w = 21.6, h = N > R ? 29 : 44, z = Math.min(w - 2, h * .74), x0 = 200 - Math.min(N, R) * w / 2; for (let i = 0; i < N; i++) { const x = x0 + (i % R) * w + (w - z) / 2, y = 258 - (i / R | 0) * (h + .6), u = Math.min(1, l / 5 - i); kast(x, y - h + 5, z, h - 5, 4, 'rgba(190,215,255,.35)'); c.save(); c.beginPath(); c.roundRect(x, y - h + 5, z, h - 5, 4); c.clip(); nelik(x, y - (h - 5) * u * .94, z, h, '#4f9df0'); c.restore(); kast(x + z * .3, y - h, z * .4, 6, 1.5, '#f3f6ff'); } },
};
const pool = k => k === 'toit' ? 98 : k === 'vesi' ? 190 : 40;
function joonista(t) {
  taevas(t, ['#1a1f4d', '#2a2550'], false); const m = MOB();
  RAAM = stseen(400, m ? 296 : 288, () => {
    hele(200, 90, 240, '#ffd76a', .1); kast(4, 2, 392, 268, 8, '#3a2c4e'); kast(10, 8, 380, 256, 4, '#2b2142'); for (const y of [70, 132, 194]) { kast(8, y, 384, 6, 2, '#a87b52'); nelik(10, y + 6, 380, 4, 'rgba(0,0,0,.25)'); } kast(8, 258, 384, 7, 2, '#a87b52');
    for (const [k, [x, y]] of Object.entries(KOHT)) PILT[k](x, y, t / 1000);
    // Raam valitud asjal, linnuke asjadel, mis on olemas
    for (const [k, [x, y]] of Object.entries(KOHT)) { const w = pool(k); if (k === valitud) { c.strokeStyle = '#ff9a5c'; c.lineWidth = 2; c.beginPath(); c.roundRect(x - w, y - 58, w * 2, k === 'vesi' ? 60 : 58, 7); c.stroke(); } if (olemas.has(k)) { ketas(x + w - 9, y - 47, 8.5, '#2e9b6a'); triip('#fff', 2.4, () => { c.moveTo(x + w - 13, y - 47); c.lineTo(x + w - 10, y - 44); c.lineTo(x + w - 5, y - 50.5); }); } }
  });
  const [a, b, s] = RAAM; arvusilt(ASJAD.find(q => q[0] === valitud)[1], valitud === 'vesi' ? `${nf(vett())} l` : valitud === 'toit' ? PAEVI[d] : olemas.has(valitud) ? 'have it' : '', a + 200 * s, b + 266 * s, { all: true, vahe: 2 });
}
(() => {
  const kes = (x, y) => { if (!RAAM) return; const X = (x - RAAM[0]) / RAAM[2], Y = (y - RAAM[1]) / RAAM[2]; return Object.keys(KOHT).find(k => Math.abs(X - KOHT[k][0]) < pool(k) + (pool(k) === 40 ? 6 : 0) && Y > KOHT[k][1] - 58 && Y < KOHT[k][1] + 8); };
  L = lava(joonista, { klops: (x, y) => { const k = kes(x, y); if (k) margi(k); } }); L.C.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') L.osutab(!!kes(e.clientX, e.clientY)); });
  ajariba({ min: 1, max: 8, v: n, nimi: 'People in the household', tekst: v => v === 1 ? '1 person' : `${v} people`, margid: [[1, '1'], [8, '8']], muutus: v => { n = v; naita(); } });
  ajalugu.lisa.asi = [() => valitud, k => { valitud = k; naita(); }]; $('info').onclick = e => { const b = e.target.closest('[data-p], [data-k]'); if (!b) return; if (b.dataset.k) return margi(b.dataset.k); d = +b.dataset.p; naita(); }; naita();
})();
