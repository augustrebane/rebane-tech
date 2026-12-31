// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Suurimad maksumaksjad, iga planeet on üks äriühing. Fail maksud.json (tooriistad/avaandmed/raha.py)
let T, AASTA, KV, mis = 1, on, L, N = [];
// Tegevusala algus: [nimi, värv]
const ALA = { Hulgi: ['Trade', '#ff9a5c'], Veondus: ['Transport and storage', '#f2c96b'], Finants: ['Banks and finance', '#8fb2ff'], Info: ['Telecoms and software', '#7fd6c8'], 'Töötlev': ['Industry and energy', '#c79bf0'], Elektri: ['Industry and energy', '#c79bf0'] }, MUU = ['Other sectors', '#aab4d8'], ala = q => ALA[Object.keys(ALA).find(k => q[4].startsWith(k))] || MUU;
const KUUD = ['', 'March', 'June', 'September', 'December'], KVARTAL = ['', 'January–March', 'April–June', 'July–September', 'October–December'], mln = v => nf(v, v < 10 ? 1 : 0), summa = v => `€${mln(v)}m`;
// Pikad nimed murrame planeedi sees siit
const MURRA = { Pensionikeskus: 'Pensioni- keskus', 'Tallinna Linnatransport': 'Tallinna Linna- transport', Hoolekandeteenused: 'Hoolekande- teenused', 'Ida-Tallinna Keskhaigla': 'Ida- Tallinna Kesk- haigla', 'Lääne-Tallinna Keskhaigla': 'Lääne- Tallinna Kesk- haigla', Elektrilevi: 'Elektri- levi', 'Saku Õlletehas': 'Saku Õlle- tehas' };
function naita() {
  const J = T.slice().sort((a, b) => b[mis] - a[mis]); N = J.slice(0, MOB() ? (H < 700 || W < 360 ? 14 : 20) : 40); const q = N.find(q => q[0] === on) || N[0], koht = N.indexOf(q) + 1; on = q[0];
  $('pealkiri').textContent = koht === 1 ? `${on} paid the most tax: ${mln(q[mis])} million euros` : `${on} paid ${mln(q[mis])} million euros`; $('alapealkiri').textContent = `${mis === 1 ? 'All state taxes' : 'Labour taxes only'}, January to ${KUUD[KV]} ${AASTA}.`;
  sisuks(`${valik('m', [[1, 'All taxes'], [2, 'Labour taxes']], mis, 'Which taxes', true)}<h2>${on}</h2>${faktid([['Rank among companies', koht], ['All taxes', summa(q[1])], ['Labour taxes', summa(q[2])], ...(q[3] >= 1 ? [['Turnover', summa(q[3])]] : []), [`Employees, ${KVARTAL[KV]}`, nf(q[5])], ['Sector', ala(q)[0]]])}<h2>Ten biggest taxpayers <small>${mis === 1 ? 'All taxes' : 'Labour taxes'}, million euros</small></h2>${tulbaread(N.slice(0, 10).map(q => [q[mis], q[0], mln(q[mis]), q[0]]), 'n', on)}<h2>What does the colour show?</h2><ul class="alad">${[...new Set([...Object.values(ALA).map(a => a.join()), MUU.join()])].map(a => a.split(',')).map(([n, v]) => `<li><i style="background:${v}"></i>${n}</li>`).join('')}</ul>`);
  L?.nimi(`${N.length} planets, each planet is one company. ${on}: ${mln(q[mis])} million euros.`); L?.uuesti();
}
let P, votme, eelmine;
/** Planeetide kohad: suurim keskel, teised selle ümber nii, et need ei kattu ja mahuvad ära. */
function paki(r) {
  const su = N.reduce((a, q) => a + q[mis], 0), asp = r.w / r.h, vahe = MOB() ? 1.5 : 4; let f = .72;
  for (let kat = 0; kat < 16; kat++, f *= .93) {
    const s = Math.sqrt(r.w * r.h * f / Math.PI / su), O = []; for (const q of N) {
      const R = Math.sqrt(q[mis]) * s; let p; for (let a = 0; a < 2600 && !p; a++) { const d = Math.sqrt(a) * Math.min(r.w, r.h) * .0125, u = a * 2.39996, x = r.x + r.w / 2 + Math.cos(u) * d * Math.max(1, asp), y = r.y + r.h / 2 + Math.sin(u) * d * Math.max(1, 1 / asp); if (x - R >= r.x && x + R <= r.x + r.w && y - R >= r.y && y + R <= r.y + r.h && !O.some(o => (o.x - x) ** 2 + (o.y - y) ** 2 < (o.R + R + vahe) ** 2)) p = { x, y, R, q }; }
      if (!p) break; O.push(p);
    }
    if (O.length === N.length || kat === 15) return O;
  }
}
/** Nimi (ja summa, kui mahub) nii suurelt, kui planeedi sisse läheb: { L: read, k: kirja suurus, arv }. */
function kiri(R, q) {
  const m = MOB(), S = (MURRA[q[0]] || q[0]).split(' '), mk = m ? 9.5 : 11, KM = Math.min(R * .5, m ? 17 : 30), am = summa(q[mis]); let L_ = [], k = 0, arv = 0;
  const mahub = (T_, a) => { const lw = T_.map(s => laius(s, 20, 800) / 20), aw = laius(am, 20, 600) / 20; for (let z = KM; z >= mk; z -= .5) { const az = Math.max(mk, z * .7), kor = T_.length * z * 1.02 + (a ? az * 1.1 : 0), sees = (w, y) => y < R * .94 && w <= 1.88 * Math.sqrt(R * R - y * y); if (T_.every((_, j) => { const y = -kor / 2 + j * z * 1.02; return sees(lw[j] * z, Math.max(Math.abs(y + z * .12), Math.abs(y + z * .95))); }) && (!a || sees(aw * az, kor / 2))) return z; } return 0; };
  for (const a of R > (m ? 26 : 46) ? [1, 0] : [0]) { for (let mp = Math.max(...S.map(s => s.length)); mp <= 20; mp++) { const T_ = [S[0]]; for (const s of S.slice(1)) if ((T_.at(-1) + ' ' + s).length <= mp && !T_.at(-1).endsWith('-')) T_[T_.length - 1] += ' ' + s; else T_.push(s); const z = mahub(T_, a); if (z && z >= k * (T_.length < L_.length ? .8 : 1.02)) { k = z; L_ = T_; } } if (k) { arv = a; break; } }
  return { L: L_, k, am: arv && am, ak: Math.max(mk, k * .7) };
}
function joonista(t) {
  const m = MOB(), r = vaba(); taevas(t, ['#070a24', '#171a4a', '#3b2f6b']); if (!N.length) return;
  // paneeli lohistamise ajal nihutame ja venitame vana paigutust, uue arvutame siis, kui suurus enam ei muutu
  const v = [mis, N.length, W, H, r.x, r.y, r.w, r.h].map(Math.round).join(); if (!P || votme !== v && (v === eelmine || P.mis !== mis)) { P = { O: paki(r), r, mis }; votme = v; for (const p of P.O) p.kiri = kiri(p.R, p.q); } else if (votme !== v) L.uuesti(); eelmine = v;
  const z = Math.min(r.w / P.r.w, r.h / P.r.h); c.save(); c.translate(r.x + r.w / 2, r.y + r.h / 2); c.scale(z, z); c.translate(-P.r.x - P.r.w / 2, -P.r.y - P.r.h / 2); P.koht = (x, y) => [(x - r.x - r.w / 2) / z + P.r.x + P.r.w / 2, (y - r.y - r.h / 2) / z + P.r.y + P.r.h / 2];
  P.O.forEach(({ x, y, R, q, kiri: K }, j) => {
    if (t) { x += Math.sin(t / 2900 + j) * (m ? .4 : 1.2); y += Math.cos(t / 2500 + j * 1.3) * (m ? .4 : 1.2); } const V = ala(q)[1], valitud = q[0] === on; if (valitud) hele(x, y, R * 1.55, '#ffffff', .5);
    const G = c.createRadialGradient(x - R * .35, y - R * .4, R * .1, x, y, R * 1.05); G.addColorStop(0, segu(V, '#ffffff', .35)); G.addColorStop(.55, V); G.addColorStop(1, segu(V, '#1a1748', .62)); c.fillStyle = G; c.beginPath(); c.arc(x, y, R, 0, 7); c.fill(); if (valitud) { c.strokeStyle = '#fff'; c.lineWidth = m ? 2 : 3.5; c.beginPath(); c.arc(x, y, R + (m ? 1 : 2), 0, 7); c.stroke(); }
    if (!K.k) return; const kor = K.L.length * K.k * 1.02 + (K.am ? K.ak * 1.1 : 0); K.L.forEach((s, j) => silt(s, x, y - kor / 2 + j * K.k * 1.02 + K.k * .82, { k: K.k, p: 800, v: '#14143a', l: 0 })); if (K.am) silt(K.am, x, y + kor / 2 - K.ak * .18, { k: K.ak, p: 600, v: '#14143a', l: 0 });
  }); c.restore();
}
(async () => {
  $('info').innerHTML = '<p class="ootab">Loading …</p>'; let a; try { a = await andmed('maksud'); } catch (e) { return viga($('info'), e); }
  T = a.read; AASTA = a.kuni.slice(0, 4); KV = a.kvartaleid; $('seis').textContent = `The Tax and Customs Board data are as of ${kp(a.kuupaev)}.`; const kes = (x, y) => { if (!P?.koht) return; const [X, Y] = P.koht(x, y); return P.O.find(p => Math.hypot(p.x - X, p.y - Y) < p.R)?.q[0]; }, sea = k => { on = k; naita(); };
  L = lava(joonista, { klops: (x, y) => { const k = kes(x, y); if (k) sea(k); } }); L.C.addEventListener('pointermove', e => L.osutab(!!kes(e.clientX, e.clientY))); naita(); lai.addEventListener('change', naita);
  $('info').onclick = e => { const b = e.target.closest('[data-m], [data-n]'); if (!b) return; if (b.dataset.n) return sea(b.dataset.n); mis = +b.dataset.m; on = null; naita(); };
})();
