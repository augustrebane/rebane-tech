// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Kuhu läheb valla raha: tänav, kus iga maja on üks kululiik ja iga aken kindel arv eurosid elaniku kohta. Fail vallaraha.json (tooriistad/avaandmed/riik.py): [linn või vald, kulud elaniku kohta, [kulud liikide kaupa], elanikke]; esimene rida on kogu Eesti
let D, R, on = 0, liik = 0, siin, L, MAJAD = [], S = [];      // on: rida andmefailis, 0 on kogu Eesti; MAJAD: majade servad vajutamiseks; S: iga maja praegune kõrgus eurodes
/** Tänava järjekord: [tunnus, nimi, millele raha läheb, värv, koht andmefaili reas (-1: kõik ülejäänud), nimi telefonis, nimi arvutis maja all] */
const LIIGID = [['kool', 'School', 'schools', '#ff9a5c', 1, 'School', 'School'], ['lasteaed', 'Nursery school', 'nursery schools', '#ffc46b', 0, 'Nursery', 'Kindergarten'], ['huvi', 'Hobbies and sport', 'hobby groups, young people and sport', '#7fd0c0', 2, 'Hobbies', 'Hobbies'], ['kultuur', 'Culture', 'culture', '#c79bf0', 3, 'Culture', 'Culture'], ['tee', 'Roads and lighting', 'roads, streets and street lighting', '#8ea3e6', 4, 'Roads', 'Roads, lights'], ['buss', 'Buses', 'public transport', '#6fc3f5', 5, 'Buses', 'Buses'], ['eakad', 'Older people', 'care for older people', '#f28fa6', 6, 'Older', 'Older people'], ['abi', 'Benefits and welfare', 'benefits and welfare', '#e6b8c9', 7, 'Welfare', 'Welfare'], ['amet', 'Local government', 'running the local government', '#c9d2f0', 8, 'Office', 'Town hall'], ['muu', 'Everything else', 'everything else', '#7a86bd', -1, 'Other', 'Other']], MUU = 9;
const kus = n => n, suurelt = s => s[0].toUpperCase() + s.slice(1), linn = () => on > 0 && /(^Tallinn| linn)$/.test(R[on][0]);
/** Eurod elaniku kohta tänava järjekorras. */
const eurod = r => LIIGID.map(q => q[4] < 0 ? R[r][1] - R[r][2].reduce((a, b) => a + b, 0) : R[r][2][q[4]]), nimeks = i => LIIGID[i][0] === 'amet' && linn() ? 'City government' : LIIGID[i][1];
function naita() {
  const V = eurod(on), e = eurod(0), J = V.map((_, i) => i).sort((a, b) => (a === MUU) - (b === MUU) || V[b] - V[a]);
  $('pealkiri').textContent = `${on ? `${R[on][0]} spends` : 'Estonia’s municipalities spend'} ${nf(V[liik])} euros per resident a year on ${LIIGID[liik][2]}`; $('alapealkiri').textContent = `That is ${Math.round(V[liik] / R[on][1] * 100)} euros out of every hundred. ${on ? `The Estonian average is ${nf(e[liik])} euros. ` : ''}Total spending in ${D.kuni} was ${nf(R[on][1])} euros per resident.`;
  sisuks(`${on ? tagasiNool('All of Estonia') : ''}<h2>Where does the money go? <small>${on ? R[on][0] : 'All of Estonia'}, euros per resident in ${D.kuni}</small></h2>${tulbaread(J.map(i => [V[i], nimeks(i), nf(V[i]), i]), 'k', liik)}${on && R[on][0] === 'Jõhvi vald' ? '<p class="mut">The figures for Jõhvi and Toila are combined here.</p>' : ''}${siin ? `<h2 class="veel">More about this place</h2><div class="lingid">${siia(siin, ['kodu', 'bussiga', 'koolitee'])}</div>` : ''}`);
  L?.nimi(`A street at night; each house is one kind of spending and each lit window a set number of euros. ${$('pealkiri').textContent}.`); L?.uuesti();
}
/* Joonis */
/** Kui palju maja katus seinast kõrgemale ulatub, laiuse osana. */
const KATUS = { kool: .3, lasteaed: .3, eakad: .3, abi: .3, amet: .78, kultuur: .26 };
function maja(tunnus, x, y, w, h, esil) {
  const g = c.createLinearGradient(x, 0, x + w, 0), y0 = y - h; g.addColorStop(0, esil ? '#39437f' : '#262e61'); g.addColorStop(1, esil ? '#2b3468' : '#1c2350'); c.fillStyle = esil ? '#5a4a86' : '#3a3468';
  if (KATUS[tunnus] === .3) taida(c.fillStyle, () => { c.moveTo(x - w * .05, y0); c.lineTo(x + w / 2, y0 - w * .3); c.lineTo(x + w * 1.05, y0); }); else if (tunnus === 'kultuur') { c.beginPath(); c.ellipse(x + w / 2, y0, w * .42, w * .26, 0, Math.PI, 0); c.fill(); }
  else if (tunnus === 'amet') { c.fillRect(x + w * .32, y0 - w * .3, w * .36, w * .3); c.strokeStyle = '#c3cdea'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(x + w / 2, y0 - w * .3); c.lineTo(x + w / 2, y0 - w * .75); c.stroke(); ['#4a90e2', '#10131f', '#fff'].forEach((v, k) => { c.fillStyle = v; c.fillRect(x + w / 2, y0 - w * (.75 - k * .07), w * .3, w * .07); }); } else c.fillRect(x - w * .04, y0 - w * .07, w * 1.08, w * .08);
  c.fillStyle = g; c.fillRect(x, y0, w, h);
}
function joonista(t) {
  const m = MOB(), r = vaba(); taevas(t, ['#0b0f2d', '#232356', '#5d4a86']); const kx = r.x + r.w * (m ? .7 : .6), ky = r.y + (m ? Math.max(46, r.h * .2) : r.h * .16); hele(kx, ky, m ? 46 : 90, '#f7ecc8', .28); ketas(kx, ky, m ? 11 : 22, '#f7ecc8'); if (!R) return;
  const V = eurod(on), E = eurod(0), N = V.length, vahe = m ? 5 : Math.max(10, r.w * .014), x0 = r.x + (m ? 0 : 14), w = (r.w - (m ? 0 : 28) - vahe * (N - 1)) / N, yp = r.y + r.h - (m ? 40 : 70), TULP = 3, suurim = Math.max(...V), aw = w / (TULP + 1.2), ruum = yp - r.y - (m ? 72 : 110), U = [10, 20, 50, 100].find(u => Math.ceil(suurim / u / TULP) <= (m ? 34 : 46)) || 200, ah = Math.min(aw * 1.15, ruum / (Math.ceil(suurim / U / TULP) + .8));
  taida('#1a1c48', () => { c.moveTo(0, yp); for (let x = 0; x <= W + 20; x += 20) c.lineTo(x, yp - (m ? 16 : 34) - Math.sin(x * .006 + 1) * (m ? 9 : 22) - Math.sin(x * .017) * (m ? 4 : 9)); c.lineTo(W, yp); }); c.fillStyle = '#0f1337'; c.fillRect(0, yp, W, H); c.fillStyle = '#2b3164'; c.fillRect(0, yp, W, m ? 3 : 5); MAJAD = []; let sildiks;
  V.forEach((v, i) => {
    const n = Math.round(lahene(S, i, v, .12) / U), ridu = Math.max(1, Math.ceil(n / TULP)), h = (ridu + .55) * ah + (m ? 2 : 4), x = x0 + i * (w + vahe), esil = i === liik, [tunnus, , , varv, , lyhi, pikk] = LIIGID[i]; MAJAD.push([x, x + w]); maja(tunnus, x, yp, w, h, esil); if (Math.abs(S[i] - v) > .5) L.uuesti();
    for (let k = 0; k < ridu * TULP; k++) { c.fillStyle = k < n ? esil ? varv : segu(varv, '#232a5c', .45) : 'rgba(10,14,40,.5)'; c.fillRect(x + aw * (.72 + k % TULP), yp - ah * (1.25 + (k / TULP | 0)), aw * .74, ah * .68); }
    if (on) { const y = yp - (E[i] / U / TULP + .35) * ah; c.strokeStyle = '#fff'; c.lineWidth = m ? 1.2 : 1.8; c.setLineDash([m ? 3 : 5, m ? 2 : 4]); c.beginPath(); c.moveTo(x - (m ? 1 : 4), y); c.lineTo(x + w + (m ? 1 : 4), y); c.stroke(); c.setLineDash([]); }
    const tipp = yp - h - w * (KATUS[tunnus] || .07) - (m ? 5 : 8); if (esil) sildiks = [x + w / 2, tipp, v]; else silt(nf(v), x + w / 2, tipp, { k: m ? 10.5 : Math.min(17, w * .24), p: 700, v: '#dfe6f5', s: '#1b1d4a', l: 5 });
    const nimi = tunnus === 'amet' && linn() ? m ? 'Office' : 'City hall' : m ? lyhi : pikk, k = m ? 11 : Math.min(15, w * .2), l = laius(nimi, k, 700) / 2; kiri(nimi, m ? piir(x0 + l, x0 + r.w - l, x + w / 2) : x + w / 2, yp + (m ? i % 2 ? 31 : 17 : 24), k, esil ? '#fff' : '#c3cdea', esil ? 800 : 600);
  });
  const [x, y, v] = sildiks; silt(`${nf(v)} €`, piir(x0 + 20, x0 + r.w - 24, x), y - 2, { k: m ? 16 : 26, p: 800, v: '#fff', s: '#0d1132' }); const lx = r.x + (m ? 6 : 16); silt(`1 window = ${U} euros per resident a year`, lx, r.y + (m ? 14 : 20), { k: m ? 12 : 15, p: 600, v: '#dfe6f5', j: 'left', s: '#0d1132' });
  if (on) { const y = r.y + (m ? 31 : 46); c.strokeStyle = '#fff'; c.lineWidth = 1.8; c.setLineDash([5, 4]); c.beginPath(); c.moveTo(lx, y - 4); c.lineTo(lx + 22, y - 4); c.stroke(); c.setLineDash([]); silt('Estonian average', lx + 28, y, { k: m ? 12 : 15, p: 600, v: '#dfe6f5', j: 'left', s: '#0d1132' }); }
}
(async () => {
  $('info').innerHTML = '<p class="ootab">Loading …</p>'; try { [D] = await Promise.all([andmed('vallaraha'), laeVallad()]); } catch (e) { return viga($('info'), e); }
  R = D.read; const N = new Map(R.map((q, i) => [q[0], i])); if (VALD.some(v => !N.has(v.n))) return viga($('info'), Error('vallad')); $('otsi').placeholder = 'Municipality or address';
  L = lava(joonista, { kaart: false, klops: x => { const i = MAJAD.findIndex(([a, b]) => x >= a - 3 && x <= b + 3); if (i >= 0) { liik = i; naita(); } } }); L.osutab(true); $('info').addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (b) { liik = +b.dataset.k; naita(); } });
  vallavalik((i, k) => { on = i < 0 ? 0 : N.get(VALD[i].n); siin = k; naita(); });
})();
