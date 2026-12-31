// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Eesti kutseliste kalurite saak: iga kala pildil on 1% saagist. Fail kala.json (tooriistad/avaandmed/pold.py)
let T, A0, A1, aasta, veekogu = 'meri', riba, L, OSA = [];
// Liik failis: [mida püütakse, värv, pikkus, kõrgus, kuju (1 triibuline, 2 krevett, 3 kalmaar)]
const LIIK = { 'Räim': ['Baltic herring', '#bcd0f4', 1, .23], Kilu: ['sprat', '#7fdcd2', .74, .27], Ahven: ['perch', '#a9c65c', .84, .36, 1], Koha: ['pikeperch', '#ecc768', 1.05, .24], Latikas: ['bream', '#d99c62', .9, .52], Haug: ['pike', '#7dbb6e', 1.16, .19], 'Nurg / Särg': ['silver bream and roach', '#ef9f9f', .78, .36], Tint: ['smelt', '#e3ecff', .7, .19], Tursk: ['cod', '#c7a272', 1.02, .3], Angerjas: ['eel', '#a08fe0', 1.2, .09],
  Lest: ['flounder', '#cfa988', .8, .56], Tuulehaug: ['garfish', '#8fe0b0', 1.15, .1], Krevett: ['shrimp', '#ff9c86', .8, .4, 2], 'Atlandi tursk': ['Atlantic cod', '#c7a272', 1.02, .3], 'Harilik karelest': ['American plaice', '#cfa988', .8, .56], 'Meriahven': ['redfish', '#ff6f55', .84, .38], 'Süvalest': ['Greenland halibut', '#a98cc0', .8, .5], 'Põhja-pikksaba': ['roughhead grenadier', '#8fb5c9', 1.15, .16], Kalmaar: ['squid', '#d7a6e0', .9, .26, 3], Rai: ['skate', '#b8a58c', .8, .55],
  'Rääbis': ['vendace', '#cfe0ff', .72, .24], Stauriid: ['horse mackerel', '#8fc6d8', .9, .26], Putassuu: ['blue whiting', '#a9b8d8', .9, .22], Sardinell: ['sardinella', '#c3d6e6', .72, .26], Sardiin: ['sardine', '#b3d6ee', .7, .24], Luts: ['burbot', '#a08a66', 1.1, .16], 'Peipsi siig': ['Peipus whitefish', '#cfd8f2', .95, .26], Makrell: ['mackerel', '#7fb5e0', .95, .24], Kaheksajalgsed: ['octopus', '#e0a0c0', .8, .34, 3], 'Kalju-tömppeakala': ['roundnose grenadier', '#9aa9c4', 1.1, .2],
  'Hõbeheik': ['silver hake', '#d5dbe6', .95, .24], 'Ruske-soomuslest': ['yellowtail flounder', '#c9905f', .8, .52], 'Muu kala': ['other fish', '#6f80c8', .8, .3] };
const KOHT = { meri: ['Baltic', 'the Baltic Sea'], peipsi: ['Peipus', 'Lake Peipus'], vorts: ['Võrtsjärv', 'Lake Võrtsjärv'], ookean: ['Ocean', 'the ocean'] }, MUU = 'Muu k\u0061la';
/** Sajaks tükiks: suurim liik on tavaline ümardus (sama arv pealkirjas ja pildil), ülejäänud jagavad selle, mis sajast üle jääb. Viimane rida on „Muu kala“. */
function sajakstukiks(V) {
  const S = V.reduce((a, b) => a + b, 0), k = V.indexOf(Math.max(...V.slice(0, -1))), t = Math.round(V[k] / S * 100), q = V.map((v, i) => i === k ? t : v / Math.max(1e-9, S - V[k]) * (100 - t)), n = q.map(Math.floor); let j = 100 - n.reduce((a, b) => a + b, 0);
  q.map((v, i) => [v - n[i], i]).sort((a, b) => b[0] - a[0]).forEach(([, i]) => { if (j-- > 0) n[i]++; }); return n;
}
/** Kuni seitse liiki, mida on vähemalt 1%, ja muu kala kokku: [liik, protsenti, tonni]. */
function osad() {
  const { kokku, liigid } = T[veekogu][aasta], R = Object.entries(liigid).filter(([k, v]) => LIIK[k] && k !== MUU && v / kokku >= .01).sort((a, b) => b[1] - a[1]).slice(0, 7); R.push([MUU, Math.max(0, kokku - R.reduce((s, r) => s + r[1], 0))]);
  const n = sajakstukiks(R.map(r => r[1])); return R.map((r, i) => [r[0], n[i], r[1]]);
}
function naita() {
  OSA = osad(); const e = OSA[0], { kokku, liigid } = T[veekogu][aasta], liigita = liigid[MUU] || 0, mitu = liigita >= e[2], B = T[veekogu], AASTAD = Object.keys(B).map(Number), parim = AASTAD.reduce((a, b) => B[b].kokku > B[a].kokku ? b : a), kust = KOHT[veekogu][1];
  const nimi = k => k === MUU && veekogu === 'ookean' ? 'Other catch' : LIIK[k][0][0].toUpperCase() + LIIK[k][0].slice(1);
  $('pealkiri').textContent = `${e[1]}% of the catch from ${kust} is ${LIIK[e[0]][0]}`; $('alapealkiri').textContent = `In ${aasta}, Estonian fishers caught ${nf(kokku, 0)} tonnes in ${kust}. Each fish in the picture is 1% of the catch.${mitu ? ` For ${Math.round(liigita / kokku * 100)}% of the catch, no species is recorded.` : ''}`;
  sisuks(`${valik('kust', Object.entries(KOHT).map(([k, v]) => [k, v[0]]), veekogu, 'Where from', 1)}<h2>What was caught? <small>Share of the catch in ${aasta}</small></h2>${faktid(OSA.filter(r => r[1]).map(([k, n]) => [`<i style="--v:${LIIK[k][1]}"></i>${nimi(k)}`, `${n}%`]))}<h2>How much was caught each year?</h2><div id="aastad"></div>${faktid([[`Largest catch, in ${parim}`, nf(B[parim].kokku, 0) + ' tonnes']])}`);
  aastagraaf($('aastad'), { algus: A0, V: AASTAD.map(a => B[a].kokku), nimi: 'Catch by year, tonnes', loe: v => nf(v, 0) + ' tonnes', esile: aasta, vali: a => riba.sea(a) });
  L?.nimi(`A hundred fish in the water, each is 1% of the catch. ${$('pealkiri').textContent}.`); L?.uuesti();
}
/* ---- Pilt ---- */
const ketas = (x, y, r, v) => { c.fillStyle = v; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }, kuju = (v, f) => { c.fillStyle = v; c.beginPath(); f(); c.fill(); }, triip = (v, l, f) => { c.strokeStyle = v; c.lineWidth = l; c.lineCap = c.lineJoin = 'round'; c.beginPath(); f(); c.stroke(); };
/** Ühe liigi pilt joonistatakse korra ja jäetakse meelde; `l` on kala pikkus. */
const PILDID = new Map(); function kalapilt(k, l) {
  const D = c.canvas.width / W, voti = [k, l.toFixed(1), D].join(); let P = PILDID.get(voti); if (P) return P; P = document.createElement('canvas'); P.width = Math.ceil(l * 1.5 * D); P.height = Math.ceil(l * .8 * D); const vana = c; c = P.getContext('2d'); c.scale(D, D); c.translate(l * .72, l * .4);
  const [, v, a, b, m] = LIIK[k], x = l * a, h = x * b, t = segu(v, '#0b2350', .42), silm = (p, q, r) => ketas(p, q, Math.max(.9, r), '#10204a');
  if (m === 2) {
    triip(v, h * .62, () => c.arc(0, h * .2, x * .3, Math.PI * 1.02, Math.PI * 1.98)); for (let i = 0; i < 5; i++) triip(t, 1, () => { const u = Math.PI * (1.15 + i * .17); c.moveTo(Math.cos(u) * x * .2, h * .2 + Math.sin(u) * x * .2); c.lineTo(Math.cos(u) * x * .42, h * .2 + Math.sin(u) * x * .42); }); for (let i = 0; i < 4; i++) triip(v, 1, () => { c.moveTo(-x * .12 + i * x * .09, -h * .05); c.lineTo(-x * .14 + i * x * .09, h * .4); });
    triip(v, 1, () => { c.moveTo(x * .3, h * .1); c.quadraticCurveTo(x * .5, -h * .5, x * .62, -h * .2); }); kuju(v, () => { c.moveTo(-x * .3, h * .1); c.lineTo(-x * .46, h * .5); c.lineTo(-x * .2, h * .46); c.closePath(); }); silm(x * .3, h * .02, l * .022);
  } else if (m === 3) {
    for (const u of [-.8, -.4, 0, .4, .8]) triip(t, Math.max(1, h * .13), () => { c.moveTo(x * .12, u * h * .3); c.quadraticCurveTo(x * .3, u * h * .9, x * .5, u * h * .55); }); kuju(v, () => { c.moveTo(-x * .5, 0); c.quadraticCurveTo(-x * .2, -h * .62, x * .14, -h * .36); c.quadraticCurveTo(x * .24, 0, x * .14, h * .36); c.quadraticCurveTo(-x * .2, h * .62, -x * .5, 0); c.closePath(); });
    kuju(t, () => { c.moveTo(-x * .5, 0); c.lineTo(-x * .38, -h * .62); c.lineTo(-x * .26, -h * .3); c.lineTo(-x * .26, h * .3); c.lineTo(-x * .38, h * .62); c.closePath(); }); silm(x * .1, -h * .1, l * .026);
  } else {
    kuju(t, () => { c.moveTo(-x * .4, 0); c.lineTo(-x * .56, -h * .62 - 1); c.quadraticCurveTo(-x * .5, 0, -x * .56, h * .62 + 1); c.closePath(); }); kuju(t, () => { c.moveTo(-x * .12, -h * .4); c.lineTo(x * .02, -h * .82); c.lineTo(x * .16, -h * .4); c.closePath(); });
    const f = () => { c.moveTo(-x * .46, 0); c.bezierCurveTo(-x * .2, -h * .72, x * .26, -h * .72, x * .5, 0); c.bezierCurveTo(x * .26, h * .72, -x * .2, h * .72, -x * .46, 0); c.closePath(); }; kuju(v, f); c.save(); c.beginPath(); f(); c.clip(); c.fillStyle = 'rgba(255,255,255,.32)'; c.fillRect(-x, h * .12, x * 2, h); if (m === 1) for (let i = 0; i < 5; i++) { c.fillStyle = 'rgba(30,50,20,.4)'; c.fillRect(-x * .28 + i * x * .12, -h, x * .045, h * 1.25); } c.restore(); silm(x * .35, -h * .1, l * .026);
  }
  c = vana; if (PILDID.size > 200) PILDID.clear(); PILDID.set(voti, P); return P;
}
function joonista(t) {
  const m = MOB(), r = vaba(), s = t / 1000, x0 = m ? 0 : leht.getBoundingClientRect().right - 12, w = W - x0, vesi = r.y + r.h * (m ? .12 : .13), kx = x0 + w * (m ? .78 : .66); let G = c.createLinearGradient(0, 0, 0, vesi); G.addColorStop(0, '#0b0f2d'); G.addColorStop(1, '#3b3a72'); c.fillStyle = G; c.fillRect(0, 0, W, H); hele(kx, r.y + (m ? 8 : 16), m ? 46 : 110, '#ffe9b8', .55); ketas(kx, r.y + (m ? 10 : 22), m ? 10 : 22, '#fff3d2');
  const laine = (y, v, k, a) => kuju(v, () => { c.moveTo(0, H); c.lineTo(0, y); for (let x = 0; x <= W + 16; x += 16) c.lineTo(x, y + Math.sin(x / k + s * a) * (m ? 2 : 4) + Math.sin(x / k * 2.3 + s * a * 1.4) * (m ? 1 : 1.8)); c.lineTo(W, H); c.closePath(); }); laine(vesi - (m ? 3 : 6), '#2a4f8f', 58, .7);
  c.save(); c.translate(x0 + w * .3, vesi + Math.sin(s * .9) * (m ? 1 : 2)); c.scale(m ? .5 : 1, m ? .5 : 1); c.rotate(Math.sin(s * .8) * .03); kuju('#e0621c', () => { c.moveTo(-52, -16); c.lineTo(58, -20); c.lineTo(40, 8); c.lineTo(-40, 8); c.closePath(); }); kast(-24, -40, 34, 24, 4, '#f3ead8'); kast(-18, -35, 10, 10, 2, '#ffd98a'); kast(-4, -35, 10, 10, 2, '#ffd98a'); triip('#f3ead8', 3, () => { c.moveTo(22, -18); c.lineTo(22, -62); }); hele(22, -64, 16, '#ffe08a', .9); ketas(22, -64, 3.4, '#fff6d8'); c.restore();
  G = c.createLinearGradient(0, vesi, 0, H); G.addColorStop(0, '#1f5aa0'); G.addColorStop(.35, '#173f82'); G.addColorStop(1, '#0c1c4c'); laine(vesi + (m ? 2 : 4), G, 74, 1); for (let i = 0; i < 5; i++) kuju('rgba(190,220,255,.045)', () => { const a = x0 + w * (.1 + i * .2) + Math.sin(s * .3 + i) * 12; c.moveTo(a, vesi + 6); c.lineTo(a + 34, vesi + 6); c.lineTo(a - 60, H); c.lineTo(a - 150, H); c.closePath(); });
  if (!OSA.length) return; const REAS = 10, samm = w / REAS, y0 = vesi + (m ? 10 : 24), rida = (r.y + r.h + (m ? 6 : 14) - y0) / 10, l = Math.min(samm * .92, rida * (m ? 1.75 : 1.5)); let k = 0, eel = 0; c.save(); c.beginPath(); c.rect(x0, vesi, w, H); c.clip();
  for (let i = 0; i < 100; i++) {
    while (k < OSA.length - 1 && i >= eel + OSA[k][1]) eel += OSA[k++][1]; const j = i / REAS | 0, suund = j % 2 ? -1 : 1, x = x0 + (((i % REAS + .5) * samm + suund * s * (5 + (j * 7) % 5) * (m ? .7 : 1.4) + (j * 31 % 17) / 17 * samm) % w + w) % w, y = y0 + rida * (j + .5) + Math.sin(s * 1.2 + i * 1.7) * (m ? 1.2 : 2.4), P = kalapilt(OSA[k][0], l);
    for (const d of x > W - l ? [0, -w] : x < x0 + l ? [0, w] : [0]) { c.save(); c.translate(x + d, y); c.scale(suund, 1); c.drawImage(P, -l * .72, -l * .4, l * 1.5, l * .8); c.restore(); }
  }
  c.restore(); if (!m) silt(aasta, W - 34, r.y + 34, { k: 40, p: 800, j: 'right', l: 7 });
}
(async () => {
  $('info').innerHTML = '<p class="ootab">Loading …</p>'; let a; try { a = await andmed('kala'); } catch (e) { return viga($('info'), e); }
  T = {}; for (const [k, y, kokku, liigid] of a.read) (T[k] ??= {})[y] = { kokku, liigid }; A0 = a.algus; A1 = aasta = +a.kuni; L = lava(joonista);
  riba = ajariba({ min: A0, max: A1, v: aasta, nimi: 'Year', tekst: v => `${v}`, margid: [A0, 2005, 2015, A1].map(v => [v, v]), mangi: 2.4, muutus: v => { aasta = v; naita(); } }); naita();
  $('info').onclick = e => { const b = e.target.closest('[data-kust]'); if (b) { veekogu = b.dataset.kust; naita(); } };
})();
