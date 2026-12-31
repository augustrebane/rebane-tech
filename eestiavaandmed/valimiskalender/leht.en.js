// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Riigikogu valimiste kalender: kolm küngast on 2027. aasta jaanuar, veebruar ja märts, iga päev on kivi rajal ja tähtsad päevad on laternad. Tähtajad: Riigi valimisteenistus, valimistoimingud ja tähtajad
const PAEV = 864e5, P0 = Date.UTC(2027, 0, 1), VIIMANE = 89, VALIMISPAEV = 65, ESIMENE = [0, 31, 59], PIKKUS = [31, 28, 31];
const KUUD = ['January', 'February', 'March'], KUUL = ['January', 'February', 'March'], NADALAPAEV = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
/** Päeva number algab nullist: 0 on 1. jaanuar. */
const jaga = d => { const q = new Date(P0 + d * PAEV); return [q.getUTCDate(), q.getUTCMonth()]; }, nr = p => INGLISE ? p : `${p}.`, kuup = (d, K = KUUD) => `${nr(jaga(d)[0])}\u00a0${K[jaga(d)[1]]}`, nadalapaev = d => NADALAPAEV[new Date(P0 + d * PAEV).getUTCDay()];
/** Tähtsad päevad: algus, lõpp, nimi, selgitus, kas siis saab hääletada. */
const SUNDMUS = [
  [5, 5, 'Polling stations are set', 'By this day, municipalities decide where people can vote.', 0],
  [20, 20, 'Deadline for submitting candidates', 'Candidates can be submitted until 18:00.', 0],
  [25, 25, 'Candidates are known', 'The National Electoral Committee registers the candidates by this day.', 0],
  [35, 35, 'List of voters', 'Your district depends on your address in the population register on this day. Later moves are not taken into account.', 0],
  [50, 55, 'Voting abroad', 'You can vote at Estonian embassies and consulates on at least two days.', 1],
  [59, 64, 'Online voting', 'You can vote online from 9:00 on 1 March until 20:00 on 6 March, at night too.', 1],
  [59, 62, 'Advance voting', 'At least one polling station is open in every municipality. People who live elsewhere in Estonia can vote there too.', 1],
  [63, 64, 'All polling stations are open', 'Advance voting now takes place at all polling stations. You can also vote at home.', 1],
  [65, 65, 'Election day', 'Polling stations are open 9:00–20:00. You can vote on paper only in your own district. Counting starts at 20:00.', 1],
  [66, 66, 'Votes are recounted', 'Municipalities and the State Electoral Office count the votes a second time.', 0]];
const vahemik = ([a, b]) => a === b ? kuup(a) : jaga(a)[1] === jaga(b)[1] ? `${nr(jaga(a)[0])}–${kuup(b)}` : `${kuup(a)} – ${kuup(b)}`, vaike = t => t[0].toLowerCase() + t.slice(1), kaib = d => SUNDMUS.filter(q => d >= q[0] && d <= q[1]);
let d, L, riba; const REBANE = new Image; REBANE.src = '/favicon.svg';
/** Pealkiri ja alapealkiri päeva `x` kohta. */
function tekstid(x) {
  const n = Math.abs(VALIMISPAEV - x), paevi = `${n} ${n === 1 ? 'day' : 'days'}`; return [x < VALIMISPAEV ? `${paevi} until election day` : x > VALIMISPAEV ? `${paevi} since election day` : 'This is election day', `You are looking at ${nadalapaev(x)}, ${kuup(x)} 2027.`];
}
function naita() {
  const on = kaib(d), jargmine = SUNDMUS.find(q => q[0] > d), ei = 'not possible'; [$('pealkiri').textContent, $('alapealkiri').textContent] = tekstid(d);
  const internetis = d === 59 ? 'from 9:00' : d === 64 ? 'until 20:00' : d > 59 && d < 64 ? 'all day and night' : ei, jaoskonnas = d === 65 ? '9:00–20:00' : d > 62 && d < 65 ? '12:00–20:00' : d > 58 && d < 63 ? 'some, 12:00–20:00' : ei;
  sisuks(`<h2>${on.map((q, i) => i ? vaike(q[2]) : q[2]).join(' and ') || 'There is no deadline on this day'}</h2><p>${on.length ? on.map(q => q[3]).join(' ') : jargmine ? `The next key date is ${kuup(jargmine[0])}: ${vaike(jargmine[2])}.` : 'The election is over.'}</p>
    ${on.some(q => q[4]) ? `<h2>How can you vote on ${kuup(d)}?</h2>${faktid([['Online', internetis], ['At a polling station', jaoskonnas], ['At home, if you have asked your municipality for this', d > 62 ? '9:00–20:00' : ei], ['Abroad, at an embassy', d < 56 ? 'on embassy voting days' : ei]])}` : d < VALIMISPAEV ? `<h2>When can you vote?</h2>${faktid([['Abroad, at an embassy', vahemik([50, 55])], ['Online', vahemik([59, 64])], ['At a polling station', vahemik([59, 65])], ['At home, if you have asked for this', vahemik([63, 65])]])}` : ''}
    <h2>All key dates</h2>${nupuread(SUNDMUS.map((q, i) => [i, q[2], vahemik(q), q[4] ? '#ff9a5c' : '#b9c8f5']), 'i', i => on.includes(SUNDMUS[i]))}<p class="mut varvid"><span><em style="--c:#ff9a5c"></em>voting possible</span><span><em style="--c:#b9c8f5"></em>other deadline</span></p>`);
  L?.nimi(`Three hills: January, February and March 2027. The fox stands on the path at ${kuup(d)}. ${$('pealkiri').textContent}.`); L?.uuesti();
}

/* Joonis */
const KYNGAS = [['#93a8dc', '#5a6cb0'], ['#7f94cf', '#4a5a9e'], ['#6f9a86', '#3b5c63']], nait = {};
/** Künka `k` pinna kõrgus kohal `x`. */
const pind = (k, x) => { const m = MOB(), r = vaba(), u = (x - r.x) / r.w, b = r.y + r.h * (m ? [.38, .63, .875] : [.36, .62, .86])[k], a = r.h * (m ? .035 : .045); return b - Math.sin(u * 3.1 + k * 1.3 + .3) * a * 1.6 - Math.sin(u * 7.3 + k * 2.1) * a * .45; };
/** Päeva koht rajal. */
const rajal = q => { const m = MOB(), r = vaba(), [p, k] = jaga(q), x = r.x + (m ? 16 : 40) + (r.w - (m ? 32 : 80)) * (p - 1) / 30; return [x, pind(k, x)]; };
function maja(x, y, s) {      // valimisjaoskond lipuga
  const w = 34 * s, h = 26 * s; hele(x, y - h * .7, w * 1.7, '#ffc27a', .55); kast(x - w / 2, y - h, w, h + 3, 2, '#f3e6cf'); taida('#b9480f', () => { c.moveTo(x - w * .62, y - h); c.lineTo(x, y - h - 17 * s); c.lineTo(x + w * .62, y - h); }); kast(x - 5 * s, y - 15 * s, 10 * s, 18 * s, 2, '#6b4a34'); for (const a of [-1, 1]) kast(x + a * 11 * s - 3.5 * s, y - 17 * s, 7 * s, 7 * s, 1, '#ffd98a');
  kriips('#dfe9ff', 1.5, () => { c.moveTo(x, y - h - 17 * s); c.lineTo(x, y - h - 38 * s); }); ['#3f7fe0', '#111527', '#f3f6ff'].forEach((v, i) => { c.fillStyle = v; c.fillRect(x, y - h - 38 * s + i * 4.4 * s, 18 * s, 4.4 * s); });
}
function joonista(t) {
  const m = MOB(), r = vaba(), nihe = m ? 9 : 15; taevas(t, ['#0a0e2b', '#1d2356', '#463c78']); const kx = W - (m ? 52 : 150), ky = r.y + (m ? 26 : 70); hele(kx, ky, m ? 60 : 120, '#cfe0ff', .22); ketas(kx, ky, m ? 14 : 30, '#eef3ff'); ketas(kx - (m ? 5 : 11), ky - (m ? 3 : 7), m ? 12.5 : 27, '#1b2052');
  for (let k = 0; k < 3; k++) {
    const y = x => pind(k, x), b = Math.max(...[0, .25, .5, .75, 1].map(u => y(W * u))), g = c.createLinearGradient(0, b - r.h * .12, 0, b + r.h * .26), A = ESIMENE[k], B = A + PIKKUS[k] - 1; g.addColorStop(0, KYNGAS[k][0]); g.addColorStop(1, KYNGAS[k][1]); taida(g, () => { c.moveTo(-4, H + 4); for (let x = -4; x <= W + 12; x += 8) c.lineTo(x, y(x)); c.lineTo(W + 12, H + 4); });
    kriips(k < 2 ? 'rgba(240,246,255,.75)' : 'rgba(200,236,206,.5)', m ? 2 : 3, () => { for (let x = -4; x <= W + 12; x += 8) c.lineTo(x, y(x)); });
    // Päevad, mil saab hääletada, on oranž lint
    for (const [a, b, , , haal] of SUNDMUS) if (haal && jaga(a)[1] === k && b > a && !(a === 59 && b === 62) && a !== 63) kriips('#ff9a5c', m ? 7 : 11, () => { for (let q = a; q <= b; q++) { const [x, h] = rajal(q); c.lineTo(x, h + nihe); } });
    for (let q = A; q <= B; q++) { const [x, h] = rajal(q); ketas(x, h + nihe, m ? 1.9 : 3.2, q <= d ? '#fff' : 'rgba(16,22,58,.42)'); }
    const [x, h] = rajal(B); silt(KUUD[k], x + (m ? 2 : 6), h + nihe + (m ? [26, 24, 21] : [44, 44, 38])[k], { k: m ? 15 : 24, p: 800, v: '#12163f', j: 'right', l: 0 });
  }
  for (const [a, b, , , haal] of SUNDMUS) {
    if (a === 59 && b === 62 || a === 63 || a === 66) continue; const x = (rajal(Math.floor((a + b) / 2))[0] + rajal(Math.ceil((a + b) / 2))[0]) / 2, y = pind(jaga(a)[1], x), on = d >= a && d <= b, h = m ? 22 : 40, v = haal ? '#ff9a5c' : '#dfe9ff', n = a === b ? nr(jaga(a)[0]) : `${nr(jaga(a)[0])}–${nr(jaga(b)[0])}`;
    if (a === VALIMISPAEV) { const s = m ? .62 : 1.1; maja(x, y, s); if (!on) silt(n, x - 21 * s - (m ? 4 : 8), y - 26 * s - (m ? 9 : 14), { k: m ? 13 : 20, p: 800, j: 'right', s: '#1a1f52' }); continue; }
    kriips('#2a2f5e', m ? 2 : 3.4, () => { c.moveTo(x, y + 2); c.lineTo(x, y - h); }); hele(x, y - h - 3, on ? (m ? 24 : 44) : (m ? 13 : 24), v, on ? .75 : .45); ketas(x, y - h - 3, m ? 4.2 : 7, v); if (!on) silt(n, x, y - h - (m ? 12 : 20), { k: m ? 12 : 18, p: 800, v: haal ? '#ffd0a6' : '#fff', s: '#1a1f52' });
  }
  // Rebane kõnnib rajal valitud päeva juurde; ühelt künkalt teisele hüppab
  const z = lahene(nait, 'd', d, .2); if (Math.abs(z - d) > .01) L.uuesti(); const a = Math.floor(z), b = Math.min(VIIMANE, a + 1), f = z - a, [x0, y0] = rajal(a), [x1, y1] = rajal(b), samas = jaga(a)[1] === jaga(b)[1], x = samas ? x0 + (x1 - x0) * f : x0, y = samas ? y0 + (y1 - y0) * f : y0, s = m ? 26 : 46, hype = Math.abs(Math.sin(t / 260)) * (m ? 1.6 : 3);
  if (REBANE.complete && REBANE.naturalWidth) c.drawImage(REBANE, x - s / 2, y - s - hype + (m ? 6 : 10), s, s);
  const on = kaib(d); margis(x, y - s - (m ? 50 : 78), kuup(d), on.length > 1 ? 'Voting open' : on.length ? on[0][2] : nadalapaev(d), { k: m ? 12 : 16, k2: m ? 14 : 20, v: '#fff' });
}
/** Lähim päev lõuendi punktile. */
const lahim = (x, y) => { let b = 90, j = -1; for (let q = 0; q <= VIIMANE; q++) { const [a, h] = rajal(q), u = Math.abs(a - x) + Math.abs(h - y - 8) * 1.6; if (u < b) { b = u; j = q; } } return j; };
{
  d = Math.round(piir(0, VIIMANE, (Date.now() + 72e5 - P0) / PAEV - .5)); L = lava(joonista, { klops: (x, y) => { const j = lahim(x, y); if (j >= 0) riba.sea(j); } }); REBANE.onload = () => L.uuesti();
  riba = ajariba({ min: 0, max: VIIMANE, v: d, nimi: 'Day', tekst: v => kuup(v), margid: [...ESIMENE, VIIMANE].map(q => [q, kuup(q)]), mangi: 7, muutus: v => { d = v; naita(); } });
  $('info').onclick = e => { const b = e.target.closest('[data-i]'); if (b) riba.sea(SUNDMUS[+b.dataset.i][0]); }; naita(); pysikorgus(() => Array.from({ length: VIIMANE + 1 }, (_, q) => tekstid(q)));
}
