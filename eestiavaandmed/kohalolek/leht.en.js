// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Mitu saadikut on istungi alguses saalis: vaade kõnepuldist, 101 kohta. Fail kohalolek.json (tooriistad/avaandmed/saal.py): read [istungi algus, liik (0 korraline, 1 infotund, 2 muu), kohal]
let R, LIIK = null, kuu = null, KUUD, L; const nait = {}, KOHTI = 101, KUUNIMI = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
// Istungite tavalised ajad: nädalapäev (0 on pühapäev), kell ja liik
const AJAD = { e: { p: 1, k: 15, l: 0, nimi: 'Monday, 15:00', millal: 'on Mondays at 15:00' }, t: { p: 2, k: 10, l: 0, nimi: 'Tuesday, 10:00', millal: 'on Tuesdays at 10:00' }, i: { p: 3, k: 12, l: 1, nimi: 'Question time, Wednesday 12:00', millal: 'at Wednesday question time' }, k: { p: 3, k: 14, l: 0, nimi: 'Wednesday, 14:00', millal: 'on Wednesdays at 14:00' }, n: { p: 4, k: 10, l: 0, nimi: 'Thursday, 10:00', millal: 'on Thursdays at 10:00' } };
const kesk = Q => Q.reduce((s, q) => s + q[2], 0) / Q.length, sobib = (q, l) => { if (q[2] === null) return false; if (!l) return q[1] === 0; const a = AJAD[l], d = new Date(q[0] + ':00Z'); return q[1] === a.l && d.getUTCDay() === a.p && d.getUTCHours() === a.k; }, valitud = (l = LIIK, k = kuu) => R.filter(q => sobib(q, l) && (!k || q[0].slice(0, 7) === k));
const paev = d => `${+d.slice(8, 10)}\u00a0${KUUNIMI[+d.slice(5, 7) - 1]} ${d.slice(0, 4)}`, kuunimi = k => `${KUUNIMI[+k.slice(5) - 1]} ${k.slice(0, 4)}`, suur = (l, k, n) => { const millal = l ? AJAD[l].millal : 'when a sitting starts'; return `On average, ${n} of 101 MPs ${k ? 'were' : 'are'} present ${l || !k ? millal : 'when a sitting started'}`; };
function naita() {
  const Q = valitud(), n = Math.round(kesk(Q)), T = valitud(LIIK, null), S = [...T].sort((a, b) => a[2] - b[2] || (a[0] < b[0] ? 1 : -1)), V = KUUD.map(k => { const q = valitud(LIIK, k); return q.length ? Math.round(kesk(q)) : null; });
  $('pealkiri').textContent = suur(LIIK, kuu, n); $('alapealkiri').textContent = `${kuu ? `This covers ${kuunimi(kuu)}.` : 'This covers the time since April 2023.'} The data do not say why someone is absent.`;
  sisuks(`<h2>When is the chamber fullest? <small>MPs present when a sitting starts, on average</small></h2>${tulbaread(Object.entries(AJAD).filter(([l]) => valitud(l, kuu).length).map(([l, a]) => { const n = kesk(valitud(l, kuu)); return [n, a.nimi, `${Math.round(n)}`, l]; }), 'l', LIIK)}<h2>Month by month <small>${LIIK ? AJAD[LIIK].nimi : 'All regular sittings'}. Tap a month</small></h2><div id="kuudkaupa"></div>${kuu ? '<div class="kiibid"><button type="button" data-kuu="">All months together</button></div>' : ''}${faktid([[`Most, ${paev(S.at(-1)[0])}`, `${S.at(-1)[2]}`], [`Fewest, ${paev(S[0][0])}`, `${S[0][2]}`], ['Attendance checks', nf(T.length)]])}<p class="mut">At question time MPs put questions to ministers; there are no votes.</p>`);
  aastagraaf($('kuudkaupa'), { V, sildid: KUUD.map(kuunimi), esile: kuu ? KUUD.indexOf(kuu) : V.findLastIndex(v => v !== null), nimi: 'Present when a sitting starts, by month', loe: v => `${v} MPs`, vali: i => { if (V[i] === null) return; kuu = kuu === KUUD[i] ? null : KUUD[i]; naita(); } });
  L?.nimi(`The chamber seen from the speaker’s podium: ${n} of 101 seats are taken. ${$('pealkiri').textContent}.`); L?.uuesti();
}

/* Joonis */
const READ = [18, 17, 16, 15, 13, 12, 10], JARK = segamini(KOHTI), KUUED = ['#3c4a86', '#56618f', '#2f3a6d', '#7a5a86', '#8a4a55', '#4d6f8f', '#6a6f94', '#41526b'], NAHK = ['#f3cfae', '#e8b98f', '#f7dcc2', '#e2ae86'], JUUS = ['#3b2a25', '#8a5a32', '#d9b064', '#2a2433', '#a8a3ad', '#c9c4cf', '#5b3a2a'];
function joonista(t) {
  const m = MOB(), r = vaba(), cx = r.x + r.w / 2, g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#1b2358'); g.addColorStop(.45, '#27306d'); g.addColorStop(1, '#12183f'); c.fillStyle = g; c.fillRect(0, 0, W, H); if (!R) return;
  const pais = m ? 58 : 112, y0 = r.y + pais + (r.h - pais) * .1, y1 = r.y + r.h - (m ? 10 : 34), lai0 = Math.min(r.w, (r.h - pais) * 1.5), n = Math.round(kesk(valitud())), nyyd = lahene(nait, 'n', n, .07); if (Math.abs(nyyd - n) > .02) L.uuesti();
  // Seinal kõrged aknad, laes lambid
  const ay = r.y + pais - (m ? 6 : 14), ah = (y0 - ay) + (m ? 4 : 10); c.fillStyle = '#1a2154'; c.fillRect(0, ay + ah - 2, W, H); for (let k = -4; k <= 4; k++) { const w = lai0 * .07, x = cx + k * lai0 * .118 - w / 2; c.fillStyle = 'rgba(255,214,150,.16)'; c.beginPath(); c.roundRect(x, ay - (m ? 26 : 60), w, ah + (m ? 18 : 46), [w / 2, w / 2, 0, 0]); c.fill(); }
  hele(cx, y0 - 10, lai0 * .62, '#ffcf8c', .2);
  let j = 0; READ.forEach((z, k) => {
    const u = k / (READ.length - 1), y = y0 + (y1 - y0) * (u * .78 + u * u * .22), lai = lai0 * (.86 + .12 * u), samm = lai / z, s = samm * .92, kaar = (m ? 9 : 26) * (.4 + u * .6), Y = x => y + kaar * ((x - cx) / (lai / 2)) ** 2;
    for (let a = 0; a < z; a++, j++) {
      const x = cx + (a - (z - 1) / 2) * samm, yy = Y(x), v = piir(0, 1, nyyd - JARK[j]), h = hashi(j);
      kast(x - s * .36, yy - s * 1.0, s * .72, s * 1.05, s * .2, v > .5 ? '#39458c' : '#2b3577'); c.lineWidth = Math.max(.7, s * .03); c.strokeStyle = 'rgba(150,166,240,.45)'; c.stroke();
      if (v > 0) { const q = sile(v), e = yy - s * .3 + (1 - q) * s * .7 + (t ? Math.sin(t / 900 + j * 2.1) * s * .012 : 0); c.save(); c.beginPath(); c.rect(x - s, yy - s * 2, s * 2, s * 2.05); c.clip(); c.globalAlpha = q; kast(x - s * .33, e - s * .42, s * .66, s * .9, [s * .24, s * .24, 0, 0], KUUED[h % 8]); c.fillStyle = '#f3f6ff'; c.beginPath(); c.moveTo(x - s * .09, e - s * .42); c.lineTo(x + s * .09, e - s * .42); c.lineTo(x, e - s * .14); c.fill(); ketas(x, e - s * .62, s * .215, NAHK[h % 4]); c.fillStyle = JUUS[h % 7]; c.beginPath(); c.arc(x, e - s * .66, s * .225, Math.PI * .97, Math.PI * 2.03); c.fill(); if (h % 5 < 2) { c.beginPath(); c.roundRect(x - s * .235, e - s * .68, s * .1, s * .34, s * .05); c.roundRect(x + s * .135, e - s * .68, s * .1, s * .34, s * .05); c.fill(); } c.restore(); }
    }
    // Laud rea ees; tuluke põleb seal, kus saadik on nuppu vajutanud
    c.lineWidth = s * .42; c.strokeStyle = segu('#6d4326', '#a8683a', u); c.lineCap = 'round'; c.beginPath(); for (let x = -lai / 2; x <= lai / 2 + 1; x += lai / 24) c.lineTo(cx + x, Y(cx + x) + s * .14); c.stroke(); c.lineWidth = s * .07; c.strokeStyle = segu('#a06a3f', '#e0a06a', u); c.beginPath(); for (let x = -lai / 2; x <= lai / 2 + 1; x += lai / 24) c.lineTo(cx + x, Y(cx + x) - s * .05); c.stroke(); c.lineCap = 'butt';
    for (let a = 0; a < z; a++) { const x = cx + (a - (z - 1) / 2) * samm, on = JARK[j - z + a] < nyyd - .5; ketas(x, Y(x) + s * .15, s * .065, on ? '#8dffb0' : 'rgba(10,14,40,.55)'); }
  });
  silt(`${LIIK ? AJAD[LIIK].nimi : 'All regular sittings'}${kuu ? `, ${kuunimi(kuu)}` : ''}`, cx, r.y + (m ? 14 : 24), { k: m ? 13 : 19, p: 650, v: '#d5dcf6', s: '#151b48' }); silt(`${Math.round(nyyd)} of 101 MPs`, cx, r.y + (m ? 41 : 68), { k: m ? 24 : 42, p: 800, s: '#151b48' });
}
const hashi = j => (j * 7919 + 13) % 1009, sile = u => u * u * (3 - 2 * u);
(async () => {
  $('info').innerHTML = '<p class="ootab">Loading …</p>'; let D; try { D = await andmed('kohalolek'); } catch (e) { return viga($('info'), e); }
  R = D.read; KUUD = []; for (let [y, k] = R[0][0].split('-').map(Number); `${y}-${String(k).padStart(2, '0')}` <= D.kuni.slice(0, 7); k === 12 ? (y++, k = 1) : k++) KUUD.push(`${y}-${String(k).padStart(2, '0')}`);
  L = lava(joonista); $('info').onclick = e => { const b = e.target.closest('[data-l], [data-kuu]'); if (!b) return; if (b.dataset.l) LIIK = LIIK === b.dataset.l ? null : b.dataset.l; else kuu = null; if (kuu && !valitud().length) kuu = null; naita(); }; naita();
})();
