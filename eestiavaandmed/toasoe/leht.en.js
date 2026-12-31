// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Maja lõige, kus toa suurus on tema osa kodude energiast ja põrandariba näitab, millest see energia tuli. Fail toasoe.json (tooriistad/avaandmed/energia.py), rida on [milleks, kokku, puit, kaugküte, soojuspump, elekter, gaas, muu], teradžaulides
let R, D, L, valitud = 'toasoe', TOAD = [];
const MILLEKS = [['toasoe', 'Heating rooms', 'Heating', '#ff9a5c', 'heating rooms'], ['seadmed', 'Light and appliances', 'Light and appliances', '#ffd95a', 'light and appliances'], ['vesi', 'Hot water', 'Hot water', '#7cc8ff', 'hot water'], ['sook', 'Cooking', 'Cooking', '#a5dc8c', 'cooking']];
const MILLEST = [['Wood', '#a5713f', 'wood'], ['District heating', '#ff7f5c', 'district heating'], ['Heat pump (heat from the air and ground)', '#7fd6b8', 'heat pumps'], ['Electricity', '#ffd95a', 'electricity'], ['Gas', '#7cb4ff', 'gas'], ['Other', '#8b93b8', 'other sources']];
const LUMI = Array.from({ length: 70 }, (_, k) => [k * .61803 % 1, k * .754877 % 1, .6 + k * 7 % 10 / 7]), rida = k => R.find(q => q[0] === k), osa = k => rida(k)[1] / D.kokku;
function naita() {
  const o = MILLEKS.find(q => q[0] === valitud), [, kokku, ...M] = rida(valitud), P = M.map(v => v / kokku * 100), J = P.map((v, k) => [v, k]).sort((a, b) => b[0] - a[0]), z = v => v < .5 ? 'under 1%' : `${Math.round(v)}%`;
  $('pealkiri').textContent = `${Math.round(osa(valitud) * 100)}% of the energy used in Estonian homes in ${D.kuni} went on ${o[4]}`;
  $('alapealkiri').textContent = J[0][0] > 99.5 ? `All of it came from ${MILLEST[J[0][1]][2]}.` : `Of that, ${Math.round(J[0][0])}% came from ${MILLEST[J[0][1]][2]} and ${Math.round(J[1][0])}% from ${MILLEST[J[1][1]][2]}.`;
  sisuks(`<h2>What did homes use energy for? <small>Share of all home energy in ${D.kuni}</small></h2>${tulbaread(MILLEKS.map(q => [osa(q[0]), tapiga(q[3], q[1]), z(osa(q[0]) * 100), q[0]]), 'toaks', valitud)}<h2>Where did the energy for ${o[4]} come from? <small>In ${D.kuni}</small></h2>${seisuread(MILLEST.map((q, k) => [P[k], tapiga(q[1], q[0]), z(P[k])]).filter(q => q[0] > 0))}`);
  L?.nimi(`A cutaway house where the size of each room is its share of home energy. ${$('pealkiri').textContent}. ${$('alapealkiri').textContent}`); L?.uuesti();
}
/** Toa sisu: elutuba ahjuga, lamp ja teler, vann, pliit. */
function tuba(k, x, y, w, h, T, m) {
  const b = y + h;
  if (k === 0) {
    const z = Math.min(h * .6, w * .4); c.fillStyle = 'rgba(120,70,40,.22)'; c.fillRect(x, b - h * .09, w, h * .09);
    const ax = x + w * .09, aw = z * .52, ah = z * 1.02, fy = b - ah * .215; kast(ax, b - ah - h * .03, aw, ah, 4, '#c96a4c'); c.fillStyle = 'rgba(90,35,25,.28)'; for (let i = 1; i < 6; i++) c.fillRect(ax, b - ah - h * .03 + ah * i / 6, aw, 1.4); kast(ax - aw * .06, b - ah - h * .045, aw * 1.12, h * .03, 3, '#a94f38'); kast(ax + aw * .2, b - ah * .52, aw * .6, ah * .32, 6, '#32171c');
    for (let i = 0; i < 3; i++) { const u = Math.sin(T * 7 + i * 2) * .12; kuj(['#ff7a2a', '#ffb23f', '#ffe28a'][i], () => { const q = aw * (.24 - i * .065); c.moveTo(ax + aw * .5 - q, fy); c.quadraticCurveTo(ax + aw * .5 - q * .9, fy - ah * (.13 - i * .02), ax + aw * (.5 + u * .3), fy - ah * (.27 - i * .06 + u * .15)); c.quadraticCurveTo(ax + aw * .5 + q, fy - ah * .12, ax + aw * .5 + q, fy); }); } hele(ax + aw * .5, fy - ah * .08, aw * .9, '#ffb23f', .35);
    for (let i = 0; i < 5; i++) ketas(ax + aw * 1.25 + i % 3 * z * .1 + (i > 2 ? z * .05 : 0), b - h * .03 - z * .05 - (i > 2 ? z * .09 : 0), z * .052, '#8a5a34');
    // Diivan ja radiaator akna all
    const dx = x + w * .5, dw = w * .24, dh = z * .26, rx = x + w * .83, ry = b - h * .05 - z * .36; kast(dx, b - h * .03 - dh * 1.7, dw, dh * 1.2, 8, '#5876c4'); for (const u of [-.08, .88]) kast(dx + dw * u, b - h * .03 - dh * 1.05, dw * .2, dh * 1.05, 6, '#4a66b2'); kast(dx + dw * .08, b - h * .03 - dh * .85, dw * .84, dh * .7, 4, '#6d8ad6');
    kast(rx - 2, ry - z * .62, w * .13, z * .46, 3, '#fff'); kast(rx + 1, ry - z * .62 + 3, w * .13 - 6, z * .46 - 6, 2, '#22306a'); c.fillStyle = '#fff'; c.fillRect(rx + w * .065 - 2.4, ry - z * .62, 2, z * .46); for (let i = 0; i < 6; i++) kast(rx + i * w * .021, ry, w * .016, z * .3, 3, '#f7f9ff');
    for (let i = 0; i < 3; i++) jooneks('rgba(230,90,40,.5)', m ? 1.2 : 2, () => { const a = rx + w * (.025 + i * .035); for (let q = 0; q <= 8; q++) { const yy = ry - 4 - q * z * .014; q ? c.lineTo(a + Math.sin(q * .9 + T * 3) * w * .004, yy) : c.moveTo(a, yy); } });
  } else if (k === 1) {
    const z = Math.min(w, h); jooneks('#5a4a3a', 1.6, () => { c.moveTo(x + w * .2, y); c.lineTo(x + w * .2, y + h * .16); }); hele(x + w * .2, y + h * .24, z * .42, '#fff0b0', .8); kuj('#ffb93f', () => { c.moveTo(x + w * .2 - z * .1, y + h * .26); c.lineTo(x + w * .2 - z * .05, y + h * .15); c.lineTo(x + w * .2 + z * .05, y + h * .15); c.lineTo(x + w * .2 + z * .1, y + h * .26); });
    kast(x + w * .56, b - h * .34, z * .42, z * .26, 3, '#2a2f55'); kast(x + w * .56 + 3, b - h * .34 + 3, z * .42 - 6, z * .26 - 6, 2, '#6fb0ff'); c.fillStyle = '#2a2f55'; c.fillRect(x + w * .56 + z * .19, b - h * .34 + z * .26, z * .04, z * .05); kast(x + w * .52, b - h * .34 + z * .31, z * .5, z * .05, 2, '#a5713f');
  } else if (k === 2) {
    const z = Math.min(w * .62, h), a = x + w * .1, y1 = b - h * .05; kast(a, y1 - z * .24, z * .8, z * .22, z * .08, '#fff'); c.fillStyle = 'rgba(80,120,170,.25)'; c.fillRect(a, y1 - z * .09, z * .8, 2); jooneks('#8fa2bd', 2, () => { c.moveTo(a + z * .7, y1 - z * .22); c.lineTo(a + z * .7, y1 - z * .62); c.lineTo(a + z * .52, y1 - z * .62); }); for (let i = 0; i < 4; i++) { const u = (T * .9 + i * .25) % 1; ketas(a + z * (.46 + i * .035), y1 - z * (.58 - u * .32), 1.3, '#3f9be8'); }
  } else {
    const z = Math.min(w * .4, h * .95), a = x + w * .16; kast(a - z * .1, b - z * .24, z * .95, z * .24, 2, '#eef1f8'); kast(a + z * .1, b - z * .56, z * .5, z * .3, [2, 2, 6, 6], '#c94f4f'); c.fillStyle = '#7d2f35'; c.fillRect(a + z * .05, b - z * .6, z * .6, z * .06); for (let i = 0; i < 3; i++) { const u = (T * .5 + i * .33) % 1; c.globalAlpha = .5 * (1 - u); ketas(a + z * (.25 + i * .1), b - z * (.65 + u * .3), z * (.04 + u * .05), '#fff'); } c.globalAlpha = 1;
  }
}
function joonista(t) {
  const r = ala(), T = sekund(t), m = r.m, y0 = r.b - (m ? 18 : 46); taevas(t, ['#0a1233', '#22306a', '#5a6596']); kunkad(y0 - r.h * .12, r.h * .03, 170, 1, '#2a3870'); kuused(0, W, y0 - r.h * .04, r.h * (m ? .2 : .17), 7, '#16204c'); kunkad(y0 - 2, 3, 90, 0, '#dfe8fa'); if (!R) return;
  const w = Math.min(r.w * (m ? .9 : .86), r.h * 1.35), kr = w * (m ? .15 : .17), h = Math.min(y0 - r.y - kr - (m ? 16 : 30), w * .62), x = r.cx - w / 2, y = y0 - h, d = m ? 4 : 7;
  // Korsten, katus lumega, seinad
  const kx = x + w * .24, ky = y - kr * 1.02; c.fillStyle = '#a9563f'; c.fillRect(kx, ky, w * .055, kr * .8); kast(kx - 3, ky - 5, w * .055 + 6, 8, 3, '#eef3ff'); for (let i = 0; i < 9; i++) { const u = (i / 9 + T * .07) % 1; c.globalAlpha = .42 * (1 - u); ketas(kx + w * .027 + Math.sin(T * .6 + i * 2) * w * .036 * u + u * w * .09, ky - 8 - u * kr * 1.1, w * (.012 + u * .03), '#dfe5f7'); } c.globalAlpha = 1;
  kuj('#6d3a34', () => { c.moveTo(x - w * .045, y + 2); c.lineTo(x + w * .5, y - kr); c.lineTo(x + w * 1.045, y + 2); }); kuj('#f1f5ff', () => { c.moveTo(x - w * .05, y); c.lineTo(x + w * .5, y - kr - (m ? 5 : 9)); c.lineTo(x + w * 1.05, y); c.lineTo(x + w * .965, y - (m ? 2 : 4)); c.quadraticCurveTo(x + w * .8, y - kr * .28, x + w * .5, y - kr + (m ? 4 : 8)); c.quadraticCurveTo(x + w * .2, y - kr * .28, x + w * .035, y - (m ? 2 : 4)); }); kast(x - d, y - 1, w + 2 * d, h + d * .6, 4, '#e9d8bd');
  // Toad: vasakul tubade soojus, paremal teised üksteise peal
  const p = MILLEKS.map(q => osa(q[0])), S = p[0] + p[1] + p[2] + p[3], x1 = w * p[0] / S, rw = w - x1 - d, hh = h - d * 3; let yy = y + d * .5; TOAD = [['toasoe', x, yy, x1, h - d]]; for (let i = 1; i < 4; i++) { const z = hh * p[i] / (S - p[0]); TOAD.push([MILLEKS[i][0], x + x1 + d, yy, rw, z]); yy += z + d; }
  TOAD.forEach(([k, a, b, e, f], i) => {
    const on = k === valitud, V = MILLEKS[i][3]; c.save(); c.beginPath(); c.roundRect(a, b, e, f, 3); c.clip(); c.fillStyle = yleminek(a, b, a, b + f, segu(V, '#fff4e0', .72), segu(V, '#ffe9cc', .45)); c.fillRect(a, b, e, f); if (i < 3 || f > 50) tuba(i, a, b, e, f, T, m);
    if (!on) { c.fillStyle = 'rgba(18,22,62,.42)'; c.fillRect(a, b, e, f); } else { const [, kokku, ...M] = rida(k), z = m ? 8 : 16; let q = a; M.forEach((v, j) => { const l = v / kokku * e; c.fillStyle = MILLEST[j][1]; c.fillRect(q, b + f - z, l + .6, z); q += l; }); } c.restore(); if (on) jooneks('#fff', m ? 2.4 : 3.4, () => c.roundRect(a, b, e, f, 3));
    const n = m && i === 1 ? 'Appliances' : MILLEKS[i][2], kitsas = f <= 50, pliit = i === 3 && !kitsas, ax = a + e * (pliit ? .74 : .5), al = e * (pliit ? .46 : .92), s = `${kitsas ? `${n} ` : ''}${Math.round(p[i] * 100)}%`, ks = i ? Math.min(m ? 19 : 32, kitsas ? mahuks(s, al, m ? 16 : 26, 800) : Math.min(f * .5, mahuks(s, al, 32, 800))) : m ? 34 : 66, yt = i ? b + f * .5 + ks * .33 - (kitsas ? 0 : ks * .24) : b + h * (m ? .2 : .17) + ks * .3; silt(s, ax, yt, { k: ks, p: 800, v: on || !i ? '#fff' : '#e6eafb', s: '#4a2c2a', l: m ? 4 : 6 });
    if (!kitsas) { const kn = mahuks(n, al, m ? 12 : 19); silt(n, ax, i ? b + f * .5 + ks * .33 + kn * (m ? .72 : .9) : yt + kn * 1.25, { k: kn, s: '#4a2c2a' }); }
  });
  c.globalAlpha = .8; for (const [a, b, z] of LUMI) { const u = (b + T * .035 * z) % 1, xx = (a + Math.sin(T * .5 + b * 9) * .008) * W, yy = u * (y0 + 4); if (yy > y - kr && xx > x - w * .05 && xx < x + w * 1.05 && yy > y - kr * (1 - Math.abs(xx - r.cx) / (w * .55)) - 6) continue; ketas(xx, yy, z * (m ? .9 : 1.4), '#fff'); } c.globalAlpha = 1;
}
(async () => {
  $('info').innerHTML = '<p class="ootab">Loading …</p>'; try { D = await andmed('toasoe'); } catch (e) { return viga($('info'), e); }
  R = D.read; L = lava(joonista, { klops: (x, y) => { const q = TOAD.find(q => x > q[1] && x < q[1] + q[3] && y > q[2] && y < q[2] + q[4]); if (q) { valitud = q[0]; naita(); } } }); L.osutab(true);
  $('info').onclick = e => { const b = e.target.closest('[data-toaks]'); if (b) { valitud = b.dataset.toaks; naita(); } }; naita();
})();
