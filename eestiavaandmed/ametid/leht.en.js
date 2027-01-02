// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Ametite keskmine brutotunnitasu, joonisel on tuntud ametid müntides. Fail ametid.json (tooriistad/avaandmed/raha.py)
let T, KUNI, i = 0, riba, L; const TUNDE = 168;
const lyhike = n => n.replace('Cleaners and helpers in offices, hotels and other establishments', 'Cleaners').replace(/ not elsewhere classified$/, ' (other)').replace(/^Nursing professionals$/, 'Nurses').replace('Information and communications technology', 'IT'), nimi = q => lyhike(q[5]);
const TUNTUD = { 'Gümnaasiumiõpetajad': 'Teacher', 'Õenduse tippspetsialistid': 'Nurse', Veoautojuhid: 'Lorry driver', 'Poemüüjad': 'Shop assistant', Kokad: 'Cook', Politseinikud: 'Police officer' }, euro = v => Number(v).toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
function naita() {
  const q = T[i], n = T.length, a = piir(0, n - 5, i - 2); $('pealkiri').textContent = `${nimi(q)}: ${euro(q[1])} euros an hour`; $('alapealkiri').textContent = `Average hourly pay before taxes in October ${KUNI}. ${T.filter(r => r[1] < q[1]).length} occupations paid less and ${T.filter(r => r[1] > q[1]).length} paid more.`;
  sisuks(`<label class="ametivalik">Find an occupation<select id="amet">${VALIK}</select></label>${valik('a', Object.keys(TUNTUD).map(k => [T.findIndex(q => q[0] === k), TUNTUD[k]]).filter(q => q[0] >= 0), i, 'Well-known occupations')}<h2>${nimi(q)}</h2>${faktid([...(q[2] ? [['Men', `€${euro(q[2])} an hour`]] : []), ...(q[3] ? [['Women', `€${euro(q[3])} an hour`]] : []), ...(q[4] ? [['Employees in Estonia', nf(q[4])]] : []), [`Pay for ${TUNDE} hours of work (our calculation)`, `€${nf(Math.round(q[1] * TUNDE))}`]])}<h2>Occupations with almost the same hourly pay</h2>${tulbaread(T.slice(a, a + 5).map((q, j) => [q[1], nimi(q), `€${euro(q[1])}`, a + j]).reverse(), 'a', i)}`);
  $('amet').value = i; L?.nimi(`Occupations in rows, one coin is one euro an hour. ${nimi(q)}: ${euro(q[1])} euros an hour.`); L?.uuesti();
}
/** Ametid, mis on joonisel alati, kõige tuntumad ees: väiksemale ekraanile mahub neist vähem. */
const JOONISEL = ['Tarkvaraarendajad', 'Õenduse tippspetsialistid', 'Gümnaasiumiõpetajad', 'Poemüüjad', 'Veoautojuhid', 'Hambaarstid', 'Koristajad ja abilised kontoris, hotellis jms asutustes', 'Politseinikud', 'Ehitusinsenerid', 'Kokad', 'Koolieelse lasteasutuse õpetajad', 'Eriarstid', 'Päästjad ja tuletõrjujad', 'Kohtunikud', 'Bussi- ja trammijuhid', 'Ajakirjanikud', 'Juuksurid'];
let VALIK, READ = [], jrk; const M = {}, S = {}, MYNT = {}, ALUS = {};
const yleminek = (x0, y0, x1, y1, ...V) => { const G = c.createLinearGradient(x0, y0, x1, y1); V.forEach((v, i) => G.addColorStop(i / (V.length - 1), v)); return G; };
/** Üks münt valmis pildina koos varjuga: heledam valitud ametile, tuhmim teistele. Pildi külg on 2,8 raadiust. */
function mynt(R, on) {
  const k = `${R.toFixed(1)}${on}`; if (MYNT[k]) return MYNT[k]; const D = Math.min(3, (devicePixelRatio || 1) + 1), p = document.createElement('canvas'), g = (p.width = p.height = Math.ceil(R * 2.8 * D), p.getContext('2d')), V = on ? ['#fff6cf', '#ffcb5e', '#ee9a2e', '#a4560f'] : ['#f0dcae', '#cfa964', '#a87f42', '#664722'], ring = (r, v, y = 0) => { g.fillStyle = v; g.beginPath(); g.arc(0, y, r, 0, 7); g.fill(); }, G = (a, b, ...Q) => { const q = g.createLinearGradient(-R * .6, a * R, R * .6, b * R); Q.forEach((v, i) => q.addColorStop(i / (Q.length - 1), v)); return q; };
  g.scale(D, D); g.translate(R * 1.4, R * 1.4); g.shadowColor = 'rgba(6,5,26,.7)'; g.shadowBlur = R * .32 * D; g.shadowOffsetX = R * .05 * D; g.shadowOffsetY = R * .12 * D; ring(R, V[3]); g.shadowColor = 'transparent'; ring(R * .96, G(-1, 1, V[0], V[1], V[2]), -R * .04); ring(R * .78, V[3], -R * .03); ring(R * .74, G(1, -1, V[0], V[1], V[2]));
  if (R > 7) { g.font = `800 ${R * 1.12}px Bricolage, system-ui, sans-serif`; g.textAlign = 'center'; g.fillStyle = 'rgba(255,250,225,.7)'; g.fillText('€', R * .03, R * .43); g.fillStyle = V[3]; g.fillText('€', 0, R * .39); } return MYNT[k] = p;
}
/** Kuni kaks rida, mis mahuvad laiusesse w. */
function murra(n, k, w, ridu) { const L = ['']; for (const s of n.split(' ')) { const u = (L.at(-1) + ' ' + s).trim(); if (!L.at(-1) || laius(u, k) <= w) L[L.length - 1] = u; else if (L.length < ridu) L.push(s); else { L[L.length - 1] += ' …'; break; } } return L.map(q => { while (laius(q, k) > w && q.length > 4) q = q.replace(/ ?…$/, '').slice(0, -1) + '…'; return q; }); }
/** Puidust laud lambivalguses. Joonistame eraldi lõuendil ja uuesti ainult siis, kui lõuendi suurus muutub. */
function puitlaud(m) {
  const D = c.canvas.width / W, v = [c.canvas.width, c.canvas.height].join(); if (ALUS.v !== v) {
    ALUS.v = v; const C = ALUS.C ||= document.createElement('canvas'), lava0 = c; C.width = c.canvas.width; C.height = c.canvas.height; c = C.getContext('2d'); c.setTransform(D, 0, 0, D, 0, 0); let s = 17; const j = () => (s = s * 16807 % 2147483647) / 2147483647;
    c.fillStyle = yleminek(W, 0, W * .35, H, '#8a5845', '#64403f', '#432c41', '#2f2140'); c.fillRect(0, 0, W, H); for (let i = 0; i < H / (m ? 5 : 7); i++) { const y = j() * H, a = 2 + j() * (m ? 3 : 7), q = j() * 6, f = .6 + j(); c.strokeStyle = i % 3 ? 'rgba(28,12,30,.3)' : 'rgba(255,205,165,.09)'; c.lineWidth = .6 + j() * 1.6; c.beginPath(); for (let x = -10; x <= W + 30; x += 30) c.lineTo(x, y + a * Math.sin(x / 260 * f + q) + a * .4 * Math.sin(x / 90 + q * 2)); c.stroke(); }
    hele(W * .93, -H * .06, Math.max(W * .7, H * .5), '#ffc383', .34); c = lava0;
  }
  c.drawImage(ALUS.C, 0, 0, W, H);
}
/** Vagu puidus ühe ameti müntide jaoks. */
function vagu(x, y, w, h, q) { kast(x, y + 1.5, w, h, q, 'rgba(255,214,176,.3)'); kast(x, y - .5, w, h, q, '#120c2a'); kast(x + 1, y + 1.5, w - 2, h - 2.5, q - 1, yleminek(x, 0, x + w, 0, '#211f45', '#27244f', '#383060')); kast(x + 1, y + 1.5, w - 2, h * .4, q - 1, yleminek(0, y, 0, y + h * .4, 'rgba(12,9,34,.55)', 'rgba(12,9,34,0)')); }
/** Rida iga ameti kohta, kõrgem palk üleval; üks münt on üks euro. Iga kümne mündi järel on vahe, et neid oleks lihtne lugeda. */
function joonista(t) {
  const m = MOB(), r = vaba(); if (!T) return; if (m) r.h = Math.max(70, Math.min(r.h, leht.getBoundingClientRect().top - r.y - 8));
  const pea = m ? 24 : 40, n = piir(1, JOONISEL.length, Math.floor((r.h - pea) / (m ? 37 : 46))), rk = Math.min((r.h - pea) / n, m ? 52 : 96), y0 = r.y + pea, serv = m ? 5 : 14, nk = m ? 14 : piir(16, 24, rk * .36), veerg = m ? 0 : piir(190, 380, r.w * .24), mx = Math.ceil(T.at(-1)[1]), vahe = m ? .5 : .7, x0 = r.x + veerg + (m ? 10 : 30), lisa = m ? 20 : 36 + nk * 5, samm = Math.min((r.w - veerg - lisa) / (mx + vahe * 3), rk * .8), R = m ? Math.min(samm * .68, (rk - 26.4) / 2) : Math.min(samm * .68, rk * .35), X = v => x0 + (v + Math.floor(v / 10 + 1e-6) * vahe) * samm, kylg = R * 1.4;
  const RD = JOONISEL.map(k => T.findIndex(q => q[0] === k)).filter(j => j >= 0 && j !== i).slice(0, n - 1).concat(i).sort((a, b) => T[b][1] - T[a][1]); READ = RD.map((j, k) => [j, y0 + k * rk, rk]); puitlaud(m); for (let k = 0; k < n; k++) { const y = y0 + k * rk + 2, h = rk - (m ? 4 : 6); vagu(r.x - serv, y, r.w + serv * 2, h, m ? 9 : 14); if (!m) for (const v of [10, 20, 30]) { c.fillStyle = 'rgba(223,230,245,.17)'; c.fillRect(X(v) - vahe * samm / 2 - .5, y + 5, 1, h - 10); } }
  // seletus ja kümnete arvud
  const M1 = mynt(Math.max(R, m ? 7 : 10), true), R1 = Math.max(R, m ? 7 : 10), sy = r.y + (m ? 10 : 17), sx = m ? r.x + 4 : r.x; c.drawImage(M1, sx + R1 - R1 * 1.4, sy - R1 * 1.4, R1 * 2.8, R1 * 2.8); silt('1 coin = 1 euro an hour', sx + R1 * 2 + 9, sy + 5, { k: m ? 14 : 16, p: 600, j: 'left', v: '#fbe6d2', s: '#40263a', l: 3.5 });
  if (!m) for (const v of [10, 20, 30]) silt(`€${v}`, X(v) - vahe * samm / 2, sy + 5, { k: 16, p: 600, v: '#fbe6d2', s: '#40263a', l: 3.5 });
  // valitud rea valgus liigub uuele kohale, read vahetavad koha pehmelt
  const on = RD.indexOf(i), by = lahene(S, 'y', y0 + on * rk, .2); kast(r.x - serv, by + 1.5, r.w + serv * 2, rk - (m ? 3 : 5), m ? 9 : 14, yleminek(r.x, 0, r.x + r.w, 0, 'rgba(255,160,92,.34)', 'rgba(255,186,120,.2)')); c.strokeStyle = 'rgba(255,196,138,.8)'; c.lineWidth = m ? 1.5 : 2; c.stroke();
  for (const j of Object.keys(M)) if (!RD.includes(+j)) delete M[j];
  RD.forEach((j, k) => {
    const o = M[j] ||= { y: y0 + k * rk, a: jrk === undefined ? 1 : 0 }, y = lahene(o, 'y', y0 + k * rk, .2), a = lahene(o, 'a', 1, .16), sees = j === i, q = T[j], P = mynt(R, sees), cy = m ? y + rk - R - 4.5 - Math.max(0, rk - 26.4 - R * 2) * .4 : y + rk / 2 - 1, arv = Math.ceil(q[1] - .005); let ots = 0; c.globalAlpha = a;
    for (let e = 0; e < arv; e++) { const osa = Math.min(1, q[1] - e), x = X(e) + samm / 2; if (osa < 1) { c.save(); c.beginPath(); c.rect(x - kylg, cy - kylg, kylg - R + R * 2 * osa, kylg * 2); c.clip(); } c.drawImage(P, x - kylg, cy - kylg, kylg * 2, kylg * 2); if (osa < 1) c.restore(); ots = Math.max(ots, x - R + R * 2 * osa); }
    const v = sees ? '#fff' : '#e4e9fb', summa = `€${euro(q[1])}`; c.globalAlpha = a;
    if (m) { const w = laius(summa, nk, 800), [nm] = murra(nimi(q), nk, r.w - w - 30, 1); silt(nm, r.x + 8, cy - R - 4.5, { k: nk, p: sees ? 800 : 600, j: 'left', v, l: 0 }); silt(summa, r.x + r.w - 8, cy - R - 4.5, { k: nk, p: 800, j: 'right', v: sees ? '#ffc98f' : '#e4e9fb', l: 0 }); }
    else { let N, kk; for (const [ridu, osa] of [[1, 1], [2, .86], [3, .74]]) { kk = nk * osa; N = murra(nimi(q), kk, veerg, ridu); if (!N.at(-1).endsWith('…')) break; } N.forEach((s, e) => silt(s, x0 - 22, cy + kk * .35 + (e - (N.length - 1) / 2) * kk * 1.1, { k: kk, p: sees ? 800 : 600, j: 'right', v, l: 0 })); silt(summa, ots + 12, cy + nk * .36, { k: nk + (sees ? 3 : 0), p: 800, j: 'left', v: sees ? '#ffc98f' : '#e4e9fb', l: 0 }); }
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
  riba = ajariba({ min: 0, max: T.length - 1, v: i, nimi: 'Occupation by hourly pay', silt: v => `€${nf(T[v][1], 2)}`, tekst: v => nimi(T[v]), margid: [[0, Math.round(T[0][1])], ...[8, 10, 15].map(v => [T.findIndex(q => q[1] >= v), v])].map(([j, v]) => [j, `€${v}`]), mangi: 22, muutus: v => { i = v; naita(); } }); naita();
  $('info').onclick = e => { const b = e.target.closest('[data-a]'); if (b) riba.sea(+b.dataset.a); }; $('info').onchange = e => { if (e.target.id === 'amet') riba.sea(+e.target.value); };
})();
