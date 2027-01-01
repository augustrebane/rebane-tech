// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Vabad päevad: riigipühad, lipupäevad ja see, millal annab puhkus kõige rohkem vabu päevi järjest. Pühad on seadustest, arvutab leht ise
const en = document.documentElement.lang === 'en', PAEV = 864e5, nr = (y, k, p) => Math.round(Date.UTC(y, k, p) / PAEV), osad = d => { const q = new Date(d * PAEV); return [q.getUTCFullYear(), q.getUTCMonth(), q.getUTCDate(), (q.getUTCDay() + 6) % 7]; };
const KUU = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'], NADAL = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'], SUUR = s => s[0].toUpperCase() + s.slice(1);
const TANA = (() => { const [y, k, p] = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Tallinn' }).format(new Date()).split('-').map(Number); return nr(y, k - 1, p); })(), AASTA0 = osad(TANA)[0], PIKIM = 14;
const kuup = d => { const [, k, p] = osad(d); return en ? `${p} ${KUU[k]}` : `${p}. ${KUU[k]}`; }, vahemik = (a, b) => { const [y0, k0, p0] = osad(a), [y1, k1, p1] = osad(b), P = en ? '' : '.'; return a === b ? kuup(a) : k0 === k1 && y0 === y1 ? `${p0}${P}–${p1}${P} ${KUU[k0]}` : `${kuup(a)} – ${kuup(b)}`; };
let y, n = 3, vaade = 'puhk', valik1 = 0, oma = null, naeb = null, L, riba, LAHTRID = [];
/** Ülestõusmispühade 1. püha (Gaussi reegel, gregooriuse kalender). */
const YLE = y => { const a = y % 19, b = y / 100 | 0, c = y % 100, h = (19 * a + b - (b >> 2) - ((b - ((b + 8) / 25 | 0) + 1) / 3 | 0) + 15) % 30, l = (32 + 2 * (b % 4) + 2 * (c >> 2) - h - c % 4) % 7, s = (a + 11 * h + 22 * l) / 451 | 0, k = h + l - 7 * s + 114; return nr(y, (k / 31 | 0) - 1, k % 31 + 1); };
const mitmes = (y, k, wd, i) => { const d = nr(y, k, 1); return d + (wd - osad(d)[3] + 7) % 7 + 7 * (i - 1); };      // kuu i-s nädalapäev
/** Rahvuspüha ja riigipühad: pühade ja tähtpäevade seadus, paragrahvid 1 ja 2. */
const PYHAD = y => [[nr(y, 0, 1), 'New Year’s Day'], [nr(y, 1, 24), 'Independence Day'], [YLE(y) - 2, 'Good Friday'], [YLE(y), 'Easter Sunday'], [nr(y, 4, 1), 'Spring Day'], [YLE(y) + 49, 'Whit Sunday'], [nr(y, 5, 23), 'Victory Day'], [nr(y, 5, 24), 'Midsummer Day'], [nr(y, 7, 20), 'Restoration of Independence Day'], [nr(y, 11, 24), 'Christmas Eve'], [nr(y, 11, 25), 'Christmas Day'], [nr(y, 11, 26), 'Boxing Day']];
/** Lipupäevad: Eesti lipu seadus, paragrahv 6. Kolmas väärtus 1: lipp heisatakse ka kodumajal (paragrahv 4). */
const LIPUD = y => [[nr(y, 0, 3), 'Commemoration Day for the fighters of the War of Independence'], [nr(y, 0, 30), 'Estonian Literature Day'], [nr(y, 1, 2), 'anniversary of the Tartu Peace Treaty'], [nr(y, 1, 24), 'Independence Day', 1], ...(y === 2027 ? [[nr(y, 2, 7), 'Riigikogu election day']] : []), [nr(y, 2, 14), 'Mother Tongue Day'], [nr(y, 3, 23), 'Veterans Day'], [mitmes(y, 4, 6, 2), 'Mother’s Day'], [nr(y, 4, 9), 'Europe Day'], [nr(y, 5, 1), 'Children’s Day'], [nr(y, 5, 4), 'Estonian Flag Day'], [nr(y, 5, 14), 'Day of Mourning, the flag is flown as a mourning flag'], [nr(y, 5, 23), 'Victory Day', 1], [nr(y, 5, 24), 'Midsummer Day'], [nr(y, 7, 20), 'Restoration of Independence Day', 1], [nr(y, 8, 1), 'Day of Knowledge'], [mitmes(y, 8, 6, 2), 'Grandparents’ Day'], [mitmes(y, 9, 5, 3), 'Finno-Ugric Day'], [mitmes(y, 10, 6, 2), 'Father’s Day']].sort((a, b) => a[0] - b[0]);
const PYHA = new Map(); for (let q = AASTA0 - 1; q < AASTA0 + 16; q++) for (const [d, t] of PYHAD(q)) PYHA.set(d, t);
const onVaba = d => osad(d)[3] > 4 || PYHA.has(d), kulub = (a, b) => { let k = 0; for (let d = a; d <= b; d++) k += !PYHA.has(d); return k; };
/** Puhkus algab tööpäeval `a` ja võtab kuni `n` puhkusepäeva. Riigipüha puhkusest maha ei lähe, nädalavahetus puhkuse sees läheb. Annab { a, b, p (puhkusepäevi), A, B (vaba aeg), kokku }. */
function puhkus(a, n) { let b = a, d = a; while (kulub(a, d) <= n) { if (!onVaba(d)) b = d; d++; } let A = a, B = b; while (onVaba(A - 1)) A--; while (onVaba(B + 1)) B++; return { a, b, p: kulub(a, b), A, B, kokku: B - A + 1 }; }
/** Parimad ajad aastas: kõige pikem vaba aeg ees, kattuvatest jääb üks. */
const parimad = (y, n) => { const R = [], K = []; for (let d = Math.max(TANA + 1, nr(y, 0, 1)); d <= nr(y, 11, 31); d++) if (!onVaba(d)) K.push(puhkus(d, n)); K.sort((p, q) => q.kokku - p.kokku || p.p - q.p || p.a - q.a); for (const q of K) if (!R.some(r => r.A <= q.B && q.A <= r.B)) { R.push(q); if (R.length === 4) break; } return R; };
/** Kui selle aasta tööpäevad on otsas, algab valik järgmisest aastast. */
const AASTA1 = AASTA0 + (parimad(AASTA0, 1).length ? 0 : 1), AASTAD = [0, 1, 2, 3].map(j => AASTA1 + j); y = AASTA1;
const paevi = n => n === 1 ? '1 day' : `${n} days`, tapselt = d => { const k = d - TANA; return k === 0 ? 'today' : k === 1 ? 'tomorrow' : `in ${k} days`; }, PUHK = {}, best = (y, n) => PUHK[`${y}|${n}`] ??= parimad(y, n);
const nyyd = () => oma ? puhkus(oma, n) : best(y, n)[valik1] || best(y, n)[0], sees1 = q => PYHA.size && [...PYHA].filter(([d]) => d >= q.A && d <= q.B).sort((a, b) => a[0] - b[0]).map(r => r[1]).join(', ');
const pea = (n, q) => [n === 1 ? `1 day of leave gives you ${q.kokku} days off in a row` : `${n} days of leave give you ${q.kokku} days off in a row`, `${oma ? 'Your break' : 'Best time'}: ${vahemik(q.A, q.B)}.`];
const jargmine = K => [...K(AASTA0), ...K(AASTA0 + 1)].find(q => q[0] >= TANA), aastad = () => valik('y', AASTAD.map(q => [q, q]), y, 'Year');
const TUND3 = y => [nr(y, 1, 24), nr(y, 5, 23), nr(y, 11, 24), nr(y + 1, 0, 1)].map(d => d - 1).filter(d => !onVaba(d));      // tööpäev, mida lühendatakse kolme tunni võrra
function naita() {
  const V = valik('v', [['puhk', 'Leave'], ['pyhad', 'Holidays'], ['lipp', 'Flag days']], vaade, 'What to show'); $('ajad').hidden = vaade !== 'puhk';
  if (vaade === 'puhk') {
    const q = nyyd(), B = best(y, n); [$('pealkiri').textContent, $('alapealkiri').textContent] = pea(n, q); const S = sees1(q);
    sisuks(`${V}${aastad()}<h2>${oma ? 'The leave you chose' : 'When to take leave?'}</h2>${faktid([['Leave', vahemik(q.a, q.b)], ['Days of leave used', q.p], ['Whole break', vahemik(q.A, q.B)], ...(S ? [['Holidays included', S]] : [])])}<h2>Best times in ${y} <small>Days off in a row</small></h2>${tulbaread(B.map((r, i) => [r.kokku, vahemik(r.A, r.B), paevi(r.kokku), i]), 'i', oma ? -1 : valik1)}<p class="mut">Tap a day in the calendar to see what happens if your leave starts then.</p><h2>What should you know about leave?</h2><p>In Estonia, leave is counted in calendar days. A weekend inside your leave uses up leave days, a public holiday does not.</p><p>At least 14 days a year must be taken in one go. An employer may refuse a part shorter than 7 days.</p>`);
  } else if (vaade === 'pyhad') {
    const P = PYHAD(y), T = P.filter(q => osad(q[0])[3] < 5), j = jargmine(PYHAD); $('pealkiri').textContent = `In ${y}, ${T.length} holidays fall on a weekday`; $('alapealkiri').textContent = j[0] === TANA ? `Today is ${j[1]}.` : `Next is ${j[1]}, ${tapselt(j[0])}.`;
    sisuks(`${V}${aastad()}<h2>Holidays in ${y} <small>These days are off</small></h2>${faktid(P.map(([d, t]) => [`${SUUR(t)}<small>${NADAL[osad(d)[3]]}</small>`, kuup(d)]))}<h2>Shorter working day <small>Three hours less work</small></h2>${faktid(TUND3(y).map(d => [SUUR(NADAL[osad(d)[3]]), kuup(d)]))}<h2>How many holidays fall on a weekday? <small>Years ${AASTA0}–${AASTA0 + 9}</small></h2><div id="graaf"></div>`);
    aastagraaf($('graaf'), { algus: AASTA0, V: Array.from({ length: 10 }, (_, i) => PYHAD(AASTA0 + i).filter(q => osad(q[0])[3] < 5).length), nimi: 'Holidays on weekdays', loe: v => `${v} holidays`, esile: y });
  } else {
    const P = LIPUD(y), j = jargmine(LIPUD); $('pealkiri').textContent = j[0] === TANA ? 'Today is a flag day' : `The next flag day is ${kuup(j[0])}`; $('alapealkiri').textContent = `${SUUR(j[1])}.`;
    sisuks(`${V}${aastad()}<h2>When do homes fly the flag?</h2><p>Homes fly the flag on three days: Independence Day, Victory Day and the Day of Restoration of Independence. On other flag days you may, but do not have to.</p><p>The flag goes up at sunrise, by 8:00 at the latest, and comes down at sunset, by 22:00 at the latest. On Midsummer night it stays up.</p><h2>Flag days in ${y}</h2>${faktid(P.map(([d, t]) => [`${SUUR(t)}<small>${NADAL[osad(d)[3]]}</small>`, kuup(d)]))}<p class="mut">Song and dance celebration days and election days are flag days too.</p>`);
  }
  L?.nimi(`Calendar for ${y}. ${$('pealkiri').textContent}. ${$('alapealkiri').textContent}`); L?.uuesti();
}

const LYHI = ['Jan', 'Feb', 'March', 'Apr', 'May', 'June', 'July', 'Aug', 'Sept', 'Oct', 'Nov', 'Dec'];
/* Joonis: terve aasta kalender. Telefonis on suurelt kaks kuud, mida praegu vaja on, ja nende all kogu aasta väikeselt. */
function joonista() {
  const m = MOB(), r = vaba0(); taevas(0, ['#0b0f2d', '#1a1c4c', '#3a2f63'], false); const q = vaade === 'puhk' ? nyyd() : null, F = vaade === 'lipp' ? new Map(LIPUD(y).map(p => [p[0], p])) : null; LAHTRID = [];
  const yksKuu = (u, X, Y, s, k, nimi, nv = '#c3cdea') => {
    const n0 = nr(y, u, 1), pikk = nr(y, u + 1, 1) - n0, wd = osad(n0)[3], nr1 = s > 11.5; silt(nimi, X + 1, Y + k * .95, { k, p: 700, j: 'left', v: nv, l: 0 });
    for (let p = 0; p < pikk; p++) {
      const d = n0 + p, a = (wd + p) % 7, b = (wd + p) / 7 | 0, x = X + a * s, z = Y + k * 1.35 + b * s, v = s * (m ? .86 : .88), pyha = PYHA.has(d), lipp = F?.get(d), puhk = q && d >= q.a && d <= q.b && !pyha, aja = q && d >= q.A && d <= q.B, moodas = d < TANA; LAHTRID.push([x, z, s, d]);
      c.globalAlpha = moodas ? .38 : 1; const varv = puhk ? '#3fbf83' : pyha && !F ? '#ff9a5c' : aja ? '#a9c4ff' : a > 4 ? 'rgba(141,160,232,.42)' : 'rgba(141,160,232,.16)'; if (aja) { c.save(); c.shadowColor = 'rgba(255,255,255,.55)'; c.shadowBlur = m ? 4 : 9; kast(x, z, v, v, v * .24, varv); c.restore(); } else kast(x, z, v, v, v * .24, varv);
      if (lipp) { c.save(); c.beginPath(); c.roundRect(x, z, v, v, v * .18); c.clip(); ['#2f7fe0', '#0b0d1c', '#fff'].forEach((t, i) => { c.fillStyle = t; c.fillRect(x, z + v * i / 3, v, v / 3 + .5); }); c.restore(); if (lipp[2]) { c.strokeStyle = '#ff9a5c'; c.lineWidth = m ? 1.5 : 2.5; c.beginPath(); c.roundRect(x - 1, z - 1, v + 2, v + 2, v * .24); c.stroke(); } }
      else if (nr1) kiri(`${p + 1}`, x + v / 2, z + v * (m ? .72 : .69), v * (m ? .64 : .56), puhk || pyha && !F || aja ? '#10163a' : a > 4 ? '#dfe6ff' : '#aab4dc', puhk || pyha || aja ? 800 : 600);
      if (d === TANA) { c.strokeStyle = '#fff'; c.lineWidth = nr1 ? m ? 1.4 : 2 : 1; c.beginPath(); c.roundRect(x - .5, z - .5, v + 1, v + 1, v * .26); c.stroke(); } c.globalAlpha = 1;
    }
  };
  if (m) {
    const kuu = d => osad(d)[0] < y ? 0 : osad(d)[0] > y ? 11 : osad(d)[1], jarg = (vaade === 'lipp' ? LIPUD : PYHAD)(y).find(p => p[0] >= TANA), esi = Math.min(10, kuu(naeb || (q ? q.A : jarg ? jarg[0] : nr(y, 0, 1)))), k = 14, kv = 10.5, hv = r.h < 220 ? 0 : Math.min(r.h * .47, 132), sv = !hv ? 0 : Math.min((r.w - 5 * 9) / 42, (hv / 2 - kv * 1.35 - 4) / 6), s = Math.min((r.w - 26) / 14, (r.h - (hv && 2 * (sv * 6 + kv * 1.35 + 4) + 12) - k * 1.35) / 6), X = r.x + (r.w - s * 14 - 26) / 2, Y = r.y + r.h - 2 * (sv * 6 + kv * 1.35 + 4) + 4, samm = (r.w - sv * 7) / 5;
    for (const j of [0, 1]) yksKuu(esi + j, X + j * (s * 7 + 26), r.y, s, k, SUUR(KUU[esi + j]), '#fff');
    if (hv) for (let u = 0; u < 12; u++) yksKuu(u, r.x + (u % 6) * samm, Y + (u / 6 | 0) * (sv * 6 + kv * 1.35 + 4), sv, kv, SUUR(LYHI[u]), u === esi || u === esi + 1 ? '#fff' : '#9fb0ea');
  } else {
    const veerge = r.w / r.h > .95 ? 4 : 3, ridu = 12 / veerge, vx = 30, vy = 18, w = (r.w - vx * (veerge - 1)) / veerge, h = (r.h - vy * (ridu - 1)) / ridu, k = piir(13, 20, h * .1), s = Math.min(w / 7, (h - k * 1.35) / 6), x1 = r.x + (r.w - (s * 7 * veerge + (w - s * 7 + vx) * (veerge - 1))) / 2;
    for (let u = 0; u < 12; u++) yksKuu(u, x1 + (u % veerge) * (w + vx), r.y + (u / veerge | 0) * (h + vy), s, k, SUUR(KUU[u]));
  }
  const V = vaade === 'puhk' ? [['#3fbf83', 'leave'], ['#ff9a5c', 'public holiday'], ['#a9c4ff', 'weekend']] : vaade === 'pyhad' ? [['#ff9a5c', 'public holiday'], ['rgba(141,160,232,.42)', 'weekend']] : [['#ff9a5c', 'homes fly the flag too']], kt = m ? 12 : 16; let xx = 0; const lai1 = V.map(([, t]) => laius(t, kt, 600) + kt * 2), kokku = lai1.reduce((a, b) => a + b, 0) + (V.length - 1) * kt; xx = r.x + (r.w - kokku) / 2; V.forEach(([v, t], i) => { const Y = r.y + r.h + (m ? 14 : 30); if (F) { c.strokeStyle = v; c.lineWidth = 2; c.beginPath(); c.roundRect(xx, Y - kt * .85, kt, kt, 3); c.stroke(); } else kast(xx, Y - kt * .85, kt, kt, 3, v); silt(t, xx + kt * 1.5, Y, { k: kt, p: 600, j: 'left', v: '#dfe6ff', l: 0 }); xx += lai1[i] + kt; });
  if (naeb) { const e = LAHTRID.find(l => l[3] === naeb); if (e) { const t = PYHA.get(naeb) && !F ? PYHA.get(naeb) : F?.get(naeb)?.[1].split(',')[0] || NADAL[osad(naeb)[3]], yles = e[1] - r.y > (m ? 62 : 90); margis(e[0] + e[2] / 2, yles ? e[1] - (m ? 56 : 80) : e[1] + e[2] + 6, SUUR(t), kuup(naeb), { lai: m ? 260 : 460 }); } }
}
/** Kalendri ala: all on ruum värvide seletuse jaoks. */
const vaba0 = () => { const r = vaba(), m = MOB(); return { ...r, y: r.y + (m ? 0 : 6), h: r.h - (m ? 18 : 48) }; };
function klops(x, z) { const e = LAHTRID.find(l => x >= l[0] && x < l[0] + l[2] && z >= l[1] && z < l[1] + l[2]); if (!e) { naeb = null; return L.uuesti(); } naeb = e[3]; if (vaade === 'puhk' && e[3] >= TANA) { let d = e[3]; while (onVaba(d)) d++; if (osad(d)[0] === y) { oma = d; } } naita(); }
(() => {
  L = lava(joonista, { elav: false, klops }); L.osutab(true);
  riba = ajariba({ min: 1, max: PIKIM, v: n, nimi: 'Days of leave', tekst: v => paevi(v), margid: [[1, '1'], [5, '5'], [10, '10'], [PIKIM, `${PIKIM} days`]], muutus: v => { n = v; valik1 = 0; naita(); } });
  $('info').onclick = e => { const b = e.target.closest('button'); if (!b) return; const { v, y: aasta, i } = b.dataset; if (v) { vaade = v; naeb = null; } else if (aasta) { y = +aasta; valik1 = 0; oma = naeb = null; } else if (i !== undefined) { valik1 = +i; oma = naeb = null; } else return; naita(); };
  naita(); pysikorgus(() => Array.from({ length: PIKIM }, (_, i) => pea(i + 1, best(y, i + 1)[0])));
})();
