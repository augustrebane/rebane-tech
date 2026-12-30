// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Ametite keskmine brutotunnitasu, joonisel on tuntud ametid müntides. Fail ametid.json (tooriistad/avaandmed/raha.py)
let T, KUNI, i = 0, riba, L; const TUNDE = 168;
const lyhike = n => n.replace('Cleaners and helpers in offices, hotels and other establishments', 'Cleaners').replace(/ not elsewhere classified$/, ' (other)').replace(/^Nursing professionals$/, 'Nurses').replace('Information and communications technology', 'IT'), nimi = q => lyhike(q[5]);
const TUNTUD = { 'Gümnaasiumiõpetajad': 'Teacher', 'Õenduse tippspetsialistid': 'Nurse', Veoautojuhid: 'Lorry driver', 'Poemüüjad': 'Shop assistant', Kokad: 'Cook', Politseinikud: 'Police officer' }, euro = v => Number(v).toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
function naita() {
  const q = T[i], n = T.length, a = piir(0, n - 5, i - 2); $('pealkiri').textContent = `${nimi(q)}: ${euro(q[1])} euros an hour`; $('alapealkiri').textContent = `Average hourly pay before taxes in October ${KUNI}. ${T.filter(r => r[1] < q[1]).length} occupations earned less and ${T.filter(r => r[1] > q[1]).length} earned more.`;
  sisuks(`<label class="ametivalik">Find an occupation<select id="amet">${VALIK}</select></label>${valik('a', Object.keys(TUNTUD).map(k => [T.findIndex(q => q[0] === k), TUNTUD[k]]).filter(q => q[0] >= 0), i, 'Well-known occupations')}<h2>${nimi(q)}</h2>${faktid([...(q[2] ? [['Men', `${euro(q[2])} € an hour`]] : []), ...(q[3] ? [['Women', `${euro(q[3])} € an hour`]] : []), ...(q[4] ? [['People on a payroll in Estonia', nf(q[4])]] : []), [`For ${TUNDE} hours of work (our calculation)`, `${nf(Math.round(q[1] * TUNDE))} €`]])}<h2>Almost the same hourly pay</h2>${tulbaread(T.slice(a, a + 5).map((q, j) => [q[1], nimi(q), `${euro(q[1])} €`, a + j]).reverse(), 'a', i)}`);
  $('amet').value = i; L?.nimi(`Occupations in rows, one coin is one euro an hour. ${nimi(q)}: ${euro(q[1])} euros an hour.`); L?.uuesti();
}
/** Ametid, mis on joonisel alati, kõige tuntumad ees: väiksemale ekraanile mahub neist vähem. */
const JOONISEL = ['Tarkvaraarendajad', 'Õenduse tippspetsialistid', 'Gümnaasiumiõpetajad', 'Poemüüjad', 'Veoautojuhid', 'Hambaarstid', 'Koristajad ja abilised kontoris, hotellis jms asutustes', 'Politseinikud', 'Ehitusinsenerid', 'Kokad', 'Koolieelse lasteasutuse õpetajad', 'Eriarstid', 'Päästjad ja tuletõrjujad', 'Kohtunikud', 'Bussi- ja trammijuhid', 'Ajakirjanikud', 'Juuksurid'];
let VALIK, READ = [], jrk; const M = {}, S = {}, MYNT = {};
/** Üks münt valmis pildina: heledam valitud ametile, tuhmim teistele. */
function mynt(R, on) {
  const k = `${R.toFixed(1)}${on}`; if (MYNT[k]) return MYNT[k]; const D = Math.min(3, (devicePixelRatio || 1) + 1), p = document.createElement('canvas'), g = (p.width = p.height = Math.ceil((R * 2 + 2) * D), p.getContext('2d')), V = on ? ['#fff3c4', '#ffc65a', '#e8902c', '#a85a12'] : ['#e9cf96', '#c9a058', '#a5793a', '#6b4a24'];
  g.scale(D, D); g.translate(R + 1, R + 1); const G = g.createLinearGradient(-R * .5, -R, R * .5, R); G.addColorStop(0, V[0]); G.addColorStop(.45, V[1]); G.addColorStop(1, V[2]); g.fillStyle = G; g.beginPath(); g.arc(0, 0, R, 0, 7); g.fill(); g.strokeStyle = V[3]; g.lineWidth = Math.max(.7, R * .1); g.beginPath(); g.arc(0, 0, R * .76, 0, 7); g.stroke();
  if (R > 7) { g.fillStyle = V[3]; g.font = `800 ${R * 1.15}px Bricolage, system-ui, sans-serif`; g.textAlign = 'center'; g.fillText('€', 0, R * .4); } return MYNT[k] = p;
}
/** Kuni kaks rida, mis mahuvad laiusesse w. */
function murra(n, k, w, ridu) { const L = ['']; for (const s of n.split(' ')) { const u = (L.at(-1) + ' ' + s).trim(); if (!L.at(-1) || laius(u, k) <= w) L[L.length - 1] = u; else if (L.length < ridu) L.push(s); else { L[L.length - 1] += ' …'; break; } } return L.map(q => { while (laius(q, k) > w && q.length > 4) q = q.replace(/ ?…$/, '').slice(0, -1) + '…'; return q; }); }
/** Rida iga ameti kohta, kõrgem palk üleval; üks münt on üks euro. Iga kümne mündi järel on vahe, et neid oleks lihtne lugeda. */
function joonista(t) {
  const m = MOB(), r = vaba(); taevas(t, ['#070b26', '#1a1d4d', '#4a3a72'], false); if (!T) return; if (m) r.h = Math.max(70, Math.min(r.h, leht.getBoundingClientRect().top - r.y - 8));
  const pea = m ? 24 : 44, n = piir(1, JOONISEL.length, Math.floor((r.h - pea) / (m ? 37 : 46))), rk = Math.min((r.h - pea) / n, m ? 52 : 66), y0 = r.y + pea + (m ? 0 : Math.max(0, (r.h - pea - rk * n) / 3)), nk = m ? 14 : piir(16, 20, rk * .36), veerg = m ? 0 : piir(190, 290, r.w * .28), mx = Math.ceil(T.at(-1)[1]), vahe = m ? .5 : .7, x0 = r.x + veerg + (m ? 8 : 24), samm = Math.min((r.w - veerg - (m ? 16 : 118)) / (mx + vahe * 3), rk * .62), R = m ? Math.min(samm * .56, (rk - 24) / 2) : Math.min(samm * .5, rk * .3), X = v => x0 + (v + Math.floor(v / 10 + 1e-6) * vahe) * samm;
  const RD = JOONISEL.map(k => T.findIndex(q => q[0] === k)).filter(j => j >= 0 && j !== i).slice(0, n - 1).concat(i).sort((a, b) => T[b][1] - T[a][1]); READ = RD.map((j, k) => [j, y0 + k * rk, rk]);
  // seletus ja kümnete jooned
  const M1 = mynt(R, true), sy = r.y + (m ? 10 : 20); c.drawImage(M1, m ? r.x + 7 : x0 - 24 - veerg, sy - R - 1, R * 2 + 2, R * 2 + 2); silt('1 coin = 1 euro an hour', (m ? r.x + 7 : x0 - 24 - veerg) + R * 2 + 9, sy + 5, { k: m ? 14 : 16, p: 600, j: 'left', v: '#cdd6f5', l: 0 });
  if (!m) for (const v of [10, 20, 30]) { const x = X(v) - vahe * samm / 2; c.strokeStyle = 'rgba(223,230,245,.16)'; c.lineWidth = 1; c.beginPath(); c.moveTo(x, y0 - 6); c.lineTo(x, y0 + rk * n); c.stroke(); silt(`${v} €`, x, sy + 5, { k: 16, p: 600, v: '#cdd6f5', l: 0 }); }
  // valitud rea taust liigub uuele kohale, read vahetavad koha pehmelt
  const on = RD.indexOf(i), by = lahene(S, 'y', y0 + on * rk, .2); kast(r.x - (m ? 4 : 14), by + 1, r.w + (m ? 8 : 28), rk - 2, m ? 12 : 16, 'rgba(255,176,106,.16)'); c.strokeStyle = 'rgba(255,190,130,.55)'; c.lineWidth = 1.5; c.stroke();
  for (const j of Object.keys(M)) if (!RD.includes(+j)) delete M[j];
  RD.forEach((j, k) => {
    const o = M[j] ||= { y: y0 + k * rk, a: jrk === undefined ? 1 : 0 }, y = lahene(o, 'y', y0 + k * rk, .2), a = lahene(o, 'a', 1, .16), sees = j === i, q = T[j], P = mynt(R, sees), cy = m ? y + rk - R - Math.max(3, rk * .1) : y + rk / 2; c.globalAlpha = a;
    for (let e = 0; e < Math.ceil(q[1] - .005); e++) { const osa = Math.min(1, q[1] - e), d = R * 2 + 2, x = X(e) + samm / 2 - R - 1; if (osa < 1) { c.save(); c.beginPath(); c.rect(x, cy - R - 1, d * osa, d); c.clip(); } c.drawImage(P, x, cy - R - 1, d, d); if (osa < 1) c.restore(); }
    const v = sees ? '#fff' : '#dbe2fa', summa = `${euro(q[1])} €`; c.globalAlpha = a;
    if (m) { const w = laius(summa, nk, 800), [nm] = murra(nimi(q), nk, r.w - w - 30, 1); silt(nm, r.x + 8, cy - R - 5, { k: nk, p: sees ? 800 : 600, j: 'left', v, l: 0 }); silt(summa, r.x + r.w - 8, cy - R - 5, { k: nk, p: 800, j: 'right', v: sees ? '#ffc98f' : '#dbe2fa', l: 0 }); }
    else { let N, kk; for (const [ridu, osa] of [[1, 1], [2, .86], [3, .74]]) { kk = nk * osa; N = murra(nimi(q), kk, veerg, ridu); if (!N.at(-1).endsWith('…')) break; } N.forEach((s, e) => silt(s, x0 - 24, cy + kk * .35 + (e - (N.length - 1) / 2) * kk * 1.1, { k: kk, p: sees ? 800 : 600, j: 'right', v, l: 0 })); silt(summa, X(q[1]) + samm * .5 + 8, cy + nk * .36, { k: nk + (sees ? 3 : 0), p: 800, j: 'left', v: sees ? '#ffc98f' : '#dbe2fa', l: 0 }); }
    c.globalAlpha = 1;
  });
  jrk = i; if (Math.abs(by - (y0 + on * rk)) > .4 || RD.some((j, k) => M[j].a < .98 || Math.abs(M[j].y - y0 - k * rk) > .4)) L.uuesti();
}
(async () => {
  $('info').innerHTML = '<p class="ootab">Loading …</p>'; let a; try { a = await andmed('ametid'); } catch (e) { return viga($('info'), e); }
  T = a.read; KUNI = a.kuni; i = Math.max(0, T.findIndex(q => q[0] === Object.keys(TUNTUD)[0])); VALIK = T.map((q, j) => [nimi(q), j]).sort((a, b) => a[0].localeCompare(b[0], 'en')).map(([n, j]) => `<option value="${j}">${n}</option>`).join('');
  $('seis').textContent = `The latest survey is from ${KUNI}, so pay is different now.`;
  const mis = (x, y) => READ.find(([, a, h]) => y >= a && y < a + h && x > vaba().x - 14)?.[0] ?? -1;
  L = lava(joonista, { elav: false, klops: (x, y) => { const k = mis(x, y); if (k >= 0) riba.sea(k); } }); L.C.addEventListener('pointermove', e => L.osutab(mis(e.clientX, e.clientY) >= 0));
  riba = ajariba({ min: 0, max: T.length - 1, v: i, nimi: 'Occupation by hourly pay', silt: v => `${nf(T[v][1], 2)} €`, tekst: v => nimi(T[v]), margid: [[0, Math.round(T[0][1])], ...[8, 10, 15].map(v => [T.findIndex(q => q[1] >= v), v])].map(([j, v]) => [j, `${v} €`]), mangi: 22, muutus: v => { i = v; naita(); } }); naita();
  $('info').onclick = e => { const b = e.target.closest('[data-a]'); if (b) riba.sea(+b.dataset.a); }; $('info').onchange = e => { if (e.target.id === 'amet') riba.sea(+e.target.value); };
})();
