// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Avalikud varjumiskohad öisel kaardil: iga tuli on üks koht. Fail varju.json (tooriistad/avaandmed/uuenda.py), rida on [nimi, aadress, x, y]. Esikohal on Päästeameti juhis
let K, SEIS, siin = null, LAHI = [], olukord = 'kodus', vaade = 'eesti', L, kirjuta, algus = true;
const NAIDIS = { t: 'Tartu', x: 659300, y: 6474000 }, RAADIUS = 1000, kohti = n => `${n} ${n === 1 ? 'shelter' : 'shelters'}`, paik = () => siin || NAIDIS;
$('kaarditeade') || $('kaart').insertAdjacentHTML('afterend', '<p id="kaarditeade" class="kaarditeade" role="status" hidden></p>');
/** Olukord: [nupu tekst, juhis]. Jutumärkides on Päästeameti enda sõnad. */
const OLUKORD = {
  kodus: ['At home or work', 'Stay in the building. If it has a shelter, go there at once. If not, choose a room “on as low a floor as possible”, “behind as many solid walls as possible” and “as far as possible” from windows. A basement, corridor or stairwell will do.'],
  tanaval: ['In the street', '“Move to the nearest indoor space.” A public shelter is a good choice if it is very close. If you cannot get inside anywhere, lie down behind a solid wall or in a ditch and protect your head and neck.'],
  bussis: ['In a bus or car', 'When the vehicle stops, get out and “take cover in the nearest indoor space”. If you cannot get out, crouch as low as possible, below the windows, and protect your head and neck.'],
  looduses: ['In the countryside', '“Move to the nearest indoor space.” If there is no building nearby, lie down in a ditch or behind a bank or wall and protect your head and neck.']
};
const valdOn = k => { const [a, b] = yhikuks(k.x, k.y); return VALD.find(v => ringeSees(v.K, a, b)); }, vallas = v => K.filter(a => a.v === v.n).length, kui = d => d < 30 ? 'right here' : vm(d);
function naita() {
  const v = valdOn(paik()), n = v && vallas(v), [d] = LAHI[0] || [];
  $('pealkiri').textContent = !siin ? `Estonia has ${K.length} public shelters` : !LAHI.length ? 'There is no public shelter nearby' : d < 30 ? 'A public shelter is right here' : `The nearest public shelter is ${vm(d)} away`;
  $('alapealkiri').textContent = 'Rescue Board: “Take cover where you are!” If there is danger, stay inside if you are at home or at work. A public shelter is for people who are outdoors near it at that moment.';
  sisuks(`${siin ? tagasiNool('Back to start') : ''}<h2>Where to take cover if you are …</h2>${valik('g', Object.entries(OLUKORD).map(([k, q]) => [k, q[0]]), olukord, 'Where you are')}<p>${OLUKORD[olukord][1]}</p>
    ${v ? `<h2>${v.n}: ${n ? kohti(n) : 'no public shelters'}</h2>` : ''}${siin ? '' : '<p>Tartu is an example. Type your address or tap the map.</p>'}${LAHI.length ? `<p class="mut">Up to 1 km away as the crow flies:</p>${faktid(LAHI.map(([d, a]) => [esc(a.n), kui(d)]))}` : '<p>There is no public shelter within 1 km. The best place is the nearest indoor space: on a low floor, behind several solid walls and far from windows.</p>'}${siin?.umbes ? `<p class="mut umbkaudne">Your location is approximate, off by up to ${vm(siin.umbes)}.</p>` : ''}
    <h2>Shelters on the map</h2>${valik('p', [['eesti', 'All of Estonia'], ['lahi', 'Close-up']], vaade, 'Map view')}${faktid([['In Tallinn', kohti(K.filter(a => a.v === 'Tallinn').length)], ['In all of Estonia', kohti(K.length)]])}
    <h2>Are they open now?</h2><p>In peacetime the shelters may be closed. They “are opened in an emergency by decision of the Government”.</p>${siin ? `<h2 class="veel">More about this place</h2><div class="lingid">${siia(siin, ['kodu', 'emo', 'apteegid'])}</div>` : ''}<p class="mut">Each light on the map is one public shelter. The list is as of ${kp(SEIS)}.</p>`);
  L?.nimi(`Map of Estonia where each light is one public shelter. ${$('pealkiri').textContent}.`); L?.uuesti();
}
const otsiLahimad = () => { const k = paik(); LAHI = K.map(a => [Math.hypot(a.x - k.x, a.y - k.y), a]).filter(q => q[0] <= RAADIUS).sort((a, b) => a[0] - b[0]).slice(0, 4); };
function naitaKohta(k) { siin = k; vaade = 'lahi'; otsiLahimad(); naita(); document.querySelector('.sisu').scrollTop = 0; }
function algusesse() { siin = null; vaade = 'eesti'; otsiLahimad(); naita(); }

/** Varjumiskoha märk lähivaates: maja tumedas ruudus, lähim on hele. */
function mark(x, y, s, on) {
  kast(x - s * 1.35, y - s * 1.35, s * 2.7, s * 2.7, s * .6, on ? '#ffd76a' : '#0b0f2d'); c.lineWidth = 1.2; c.strokeStyle = on ? '#0b0f2d' : 'rgba(255,215,106,.7)'; c.stroke();
  kuju(on ? '#0b0f2d' : '#ffd76a', () => { for (const [i, [a, b]] of [[0, -1], [1, -.1], [.72, -.1], [.72, .85], [-.72, .85], [-.72, -.1], [-1, -.1]].entries()) c[i ? 'lineTo' : 'moveTo'](x + a * s, y + b * s); c.closePath(); });
}
function joonista() {
  const k = paik(), m = MOB(), lahi = vaade === 'lahi'; if (K) sihi(lahi ? ymbrus(k.x, k.y, LAHI.length ? 1900 : 4300) : KOGU_EESTI); if (algus && K) { PIND.eesti = [...SIHT]; algus = false; } if (liigub()) L.uuesti(); joonistaPind(); if (!K) return;
  const on = VALD.length && valdOn(k), km = kilomeeter(), P = K.map(a => [...lestis(a.x, a.y), a]).filter(([x, y]) => x > -40 && x < W + 40 && y > -40 && y < H + 40), tuled = km < 14;
  vahele('kohad', [on?.n, K.length, VALD.length].join(), () => {
    c.fillStyle = 'rgba(11,15,45,.42)'; c.fillRect(0, 0, W, H); kaardil(() => { c.fillStyle = 'rgba(110,126,200,.16)'; for (const g of MKUJU) c.fill(g.tee); c.strokeStyle = 'rgba(223,230,245,.16)'; c.lineWidth = px(m ? .6 : 1); for (const v of VALD) c.stroke(v.tee); if (on) { c.fillStyle = 'rgba(255,255,255,.1)'; c.fill(on.tee); c.strokeStyle = '#fff'; c.lineJoin = 'round'; c.lineWidth = px(m ? 1.6 : 2.2); c.stroke(on.tee); } });
    if (tuled) { const q = (m ? 2.3 : 3.8) * piir(1, 1.8, SUUM.z ** .4); for (const [x, y] of P) hele(x, y, q * 3.2, '#ffd76a', .4); for (const [x, y] of P) ketas(x, y, q, '#ffe08a'); }
  });
  KATE = []; hoia([k.t, vaade].join(), 0, 0, true); const [x, y] = lestis(k.x, k.y), [d, a] = LAHI[0] || [], R = Math.abs(lestis(k.x + RAADIUS, k.y)[0] - x);
  if (!lahi) { if (on) arvusilt(on.n, vallas(on) ? kohti(vallas(on)) : 'no shelters', PIND.x + on.x * PIND.s, PIND.y + on.y * PIND.s - (m ? 6 : 12)); if (siin) { ketas(x, y, m ? 5 : 7, '#0b0f2d'); ketas(x, y, m ? 3.6 : 5, '#ff9a5c'); } linnad(on?.n); if (tuled) { vallanimed(on?.n, 1.5); return; } }
  else { c.fillStyle = 'rgba(255,215,106,.09)'; c.beginPath(); c.arc(x, y, R, 0, 7); c.fill(); c.setLineDash([5, 5]); triip('rgba(255,215,106,.6)', 1.3, () => c.arc(x, y, R, 0, 7)); c.setLineDash([]); }
  const s = (m ? 7 : 11) * piir(.7, 1.4, Math.sqrt(km / 40)); for (const [x, y, b] of P) if (b !== a) mark(x, y, s); if (a) mark(...lestis(a.x, a.y), s, true);
  if (!lahi) return; ketas(x, y, m ? 6 : 8, '#0b0f2d'); ketas(x, y, m ? 4.4 : 6, '#ff9a5c'); arvusilt(a ? a.n : k.t, a ? kui(d) : 'none nearby', x, y - R);
  pisisilt('1 km', x, y + R + (m ? 13 : 19), { k: m ? 12 : 15, v: '#ffe08a', s: '#0b0f2d' }); for (const [, b] of LAHI) { const [p, q] = lestis(b.x, b.y); KATE.push([p - s * 1.4, q - s * 1.4, p + s * 1.4, q + s * 1.4]); }
  for (const [, b] of LAHI.slice(1)) { const [p, q] = lestis(b.x, b.y), z = m ? 12 : 14; pisisilt(b.n, servas(p, laius(b.n, z) / 2 + 6), q + s * 1.4 + z + 5, { k: z, s: '#0b0f2d', v: '#ffe9b0' }); }
}
(async () => {
  $('info').innerHTML = '<p class="ootab">Loading shelters …</p>'; let a; try { a = await andmed('varju'); } catch (e) { return viga($('info'), e); }
  SEIS = a.kuni; K = a.read.map(([n, t, x, y]) => ({ n: n.replace(/\s+/g, ' ').trim(), v: t.split(', ')[1], x, y })); otsiLahimad();
  const vali = k => { ajalukku(kohaAadress(k)); leheKoht(1); naitaKohta(k); }, siit = (lon, lat) => kaardilt(lon, lat, k => { kirjuta(k.t); vali(k); });
  L = lava(joonista, { elav: false, klops: (x, y) => { const p = maapunkt(x, y); if (p[0] > 36e4 && p[0] < 75e4 && p[1] > 637e4 && p[1] < 664e4) siit(...LEST.ll(...p)); else teade('This place is outside Estonia.'); } }); L.osutab(true);
  kirjuta = otsing($('otsi'), $('vasted'), aadressid, k => { SUUM.mine(1); vali(k); }, algusesse); ajalugu.taasta = h => { const k = h && (ajalugu.kohad.get(h) || lingiKoht()); if (h && !k) return false; kirjuta(k ? k.t : ''); if (k) naitaKohta(k); else algusesse(); return true; };
  $('info').onclick = e => { const b = e.target.closest('[data-g], [data-p], .tagasi'); if (!b) return; if (b.dataset.g) olukord = b.dataset.g; else if (b.dataset.p) { vaade = b.dataset.p; SUUM.mine(1); } else { kirjuta(''); ajalukku(location.pathname); return algusesse(); } naita(); };
  const link = lingiKoht(); if (link) { kirjuta(link.t); onKoht(link); naitaKohta(link); } else { naita(); meenuta(k => { kirjuta(k.t); vali(k); }); }
  alusta(siit, Promise.resolve()); laePind(() => L.uuesti()); laeVallad().then(naita, () => {});
})();
