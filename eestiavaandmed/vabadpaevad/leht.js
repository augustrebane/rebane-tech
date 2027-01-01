// Vabad päevad: riigipühad, lipupäevad ja see, millal annab puhkus kõige rohkem vabu päevi järjest. Pühad on seadustest, arvutab leht ise
const en = document.documentElement.lang === 'en', PAEV = 864e5, nr = (y, k, p) => Math.round(Date.UTC(y, k, p) / PAEV), osad = d => { const q = new Date(d * PAEV); return [q.getUTCFullYear(), q.getUTCMonth(), q.getUTCDate(), (q.getUTCDay() + 6) % 7]; };
const KUU = ['jaanuar', 'veebruar', 'märts', 'aprill', 'mai', 'juuni', 'juuli', 'august', 'september', 'oktoober', 'november', 'detsember'], NADAL = ['esmaspäev', 'teisipäev', 'kolmapäev', 'neljapäev', 'reede', 'laupäev', 'pühapäev'], SUUR = s => s[0].toUpperCase() + s.slice(1);
const TANA = (() => { const [y, k, p] = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Tallinn' }).format(new Date()).split('-').map(Number); return nr(y, k - 1, p); })(), AASTA0 = osad(TANA)[0], PIKIM = 14;
const kuup = d => { const [, k, p] = osad(d); return en ? `${p} ${KUU[k]}` : `${p}. ${KUU[k]}`; }, vahemik = (a, b) => { const [y0, k0, p0] = osad(a), [y1, k1, p1] = osad(b), P = en ? '' : '.'; return a === b ? kuup(a) : k0 === k1 && y0 === y1 ? `${p0}${P}–${p1}${P} ${KUU[k0]}` : `${kuup(a)} – ${kuup(b)}`; };
let y, n = 3, vaade = 'puhk', valik1 = 0, oma = null, naeb = null, L, riba, LAHTRID = [];
/** Ülestõusmispühade 1. püha (Gaussi reegel, gregooriuse kalender). */
const YLE = y => { const a = y % 19, b = y / 100 | 0, c = y % 100, h = (19 * a + b - (b >> 2) - ((b - ((b + 8) / 25 | 0) + 1) / 3 | 0) + 15) % 30, l = (32 + 2 * (b % 4) + 2 * (c >> 2) - h - c % 4) % 7, s = (a + 11 * h + 22 * l) / 451 | 0, k = h + l - 7 * s + 114; return nr(y, (k / 31 | 0) - 1, k % 31 + 1); };
const mitmes = (y, k, wd, i) => { const d = nr(y, k, 1); return d + (wd - osad(d)[3] + 7) % 7 + 7 * (i - 1); };      // kuu i-s nädalapäev
/** Rahvuspüha ja riigipühad: pühade ja tähtpäevade seadus, paragrahvid 1 ja 2. */
const PYHAD = y => [[nr(y, 0, 1), 'uusaasta'], [nr(y, 1, 24), 'iseseisvuspäev'], [YLE(y) - 2, 'suur reede'], [YLE(y), 'ülestõusmispühade 1. püha'], [nr(y, 4, 1), 'kevadpüha'], [YLE(y) + 49, 'nelipühade 1. püha'], [nr(y, 5, 23), 'võidupüha'], [nr(y, 5, 24), 'jaanipäev'], [nr(y, 7, 20), 'taasiseseisvumispäev'], [nr(y, 11, 24), 'jõululaupäev'], [nr(y, 11, 25), 'esimene jõulupüha'], [nr(y, 11, 26), 'teine jõulupüha']];
/** Lipupäevad: Eesti lipu seadus, paragrahv 6. Kolmas väärtus 1: lipp heisatakse ka kodumajal (paragrahv 4). */
const LIPUD = y => [[nr(y, 0, 3), 'Vabadussõjas võidelnute mälestuspäev'], [nr(y, 0, 30), 'eesti kirjanduse päev'], [nr(y, 1, 2), 'Tartu rahulepingu aastapäev'], [nr(y, 1, 24), 'iseseisvuspäev', 1], ...(y === 2027 ? [[nr(y, 2, 7), 'Riigikogu valimiste päev']] : []), [nr(y, 2, 14), 'emakeelepäev'], [nr(y, 3, 23), 'veteranipäev'], [mitmes(y, 4, 6, 2), 'emadepäev'], [nr(y, 4, 9), 'Euroopa päev'], [nr(y, 5, 1), 'lastekaitsepäev'], [nr(y, 5, 4), 'Eesti lipu päev'], [nr(y, 5, 14), 'leinapäev, lipp heisatakse leinalipuna'], [nr(y, 5, 23), 'võidupüha', 1], [nr(y, 5, 24), 'jaanipäev'], [nr(y, 7, 20), 'taasiseseisvumispäev', 1], [nr(y, 8, 1), 'teadmistepäev'], [mitmes(y, 8, 6, 2), 'vanavanemate päev'], [mitmes(y, 9, 5, 3), 'hõimupäev'], [mitmes(y, 10, 6, 2), 'isadepäev']].sort((a, b) => a[0] - b[0]);
const PYHA = new Map(); for (let q = AASTA0 - 1; q < AASTA0 + 16; q++) for (const [d, t] of PYHAD(q)) PYHA.set(d, t);
const onVaba = d => osad(d)[3] > 4 || PYHA.has(d), kulub = (a, b) => { let k = 0; for (let d = a; d <= b; d++) k += !PYHA.has(d); return k; };
/** Puhkus algab tööpäeval `a` ja võtab kuni `n` puhkusepäeva. Riigipüha puhkusest maha ei lähe, nädalavahetus puhkuse sees läheb. Annab { a, b, p (puhkusepäevi), A, B (vaba aeg), kokku }. */
function puhkus(a, n) { let b = a, d = a; while (kulub(a, d) <= n) { if (!onVaba(d)) b = d; d++; } let A = a, B = b; while (onVaba(A - 1)) A--; while (onVaba(B + 1)) B++; return { a, b, p: kulub(a, b), A, B, kokku: B - A + 1 }; }
/** Parimad ajad aastas: kõige pikem vaba aeg ees, kattuvatest jääb üks. */
const parimad = (y, n) => { const R = [], K = []; for (let d = Math.max(TANA + 1, nr(y, 0, 1)); d <= nr(y, 11, 31); d++) if (!onVaba(d)) K.push(puhkus(d, n)); K.sort((p, q) => q.kokku - p.kokku || p.p - q.p || p.a - q.a); for (const q of K) if (!R.some(r => r.A <= q.B && q.A <= r.B)) { R.push(q); if (R.length === 4) break; } return R; };
/** Kui selle aasta tööpäevad on otsas, algab valik järgmisest aastast. */
const AASTA1 = AASTA0 + (parimad(AASTA0, 1).length ? 0 : 1), AASTAD = [0, 1, 2, 3].map(j => AASTA1 + j); y = AASTA1;
const paevi = n => n === 1 ? '1 päev' : `${n} päeva`, tapselt = d => { const k = d - TANA; return k === 0 ? 'täna' : k === 1 ? 'homme' : `${k} päeva pärast`; }, PUHK = {}, best = (y, n) => PUHK[`${y}|${n}`] ??= parimad(y, n);
const nyyd = () => oma ? puhkus(oma, n) : best(y, n)[valik1] || best(y, n)[0], sees1 = q => PYHA.size && [...PYHA].filter(([d]) => d >= q.A && d <= q.B).sort((a, b) => a[0] - b[0]).map(r => r[1]).join(', ');
const pea = (n, q) => [n === 1 ? `Ühe puhkusepäevaga saad ${q.kokku} vaba päeva järjest` : `${n} puhkusepäevaga saad ${q.kokku} vaba päeva järjest`, `${oma ? 'Vaba aeg' : 'Parim aeg'}: ${vahemik(q.A, q.B)}.`];
const jargmine = K => [...K(AASTA0), ...K(AASTA0 + 1)].find(q => q[0] >= TANA), aastad = () => valik('y', AASTAD.map(q => [q, q]), y, 'Aasta');
const TUND3 = y => [nr(y, 1, 24), nr(y, 5, 23), nr(y, 11, 24), nr(y + 1, 0, 1)].map(d => d - 1).filter(d => !onVaba(d));      // tööpäev, mida lühendatakse kolme tunni võrra
function naita() {
  const V = valik('v', [['puhk', 'Puhkus'], ['pyhad', 'Pühad'], ['lipp', 'Lipupäevad']], vaade, 'Mida näidata'); $('ajad').hidden = vaade !== 'puhk';
  if (vaade === 'puhk') {
    const q = nyyd(), B = best(y, n); [$('pealkiri').textContent, $('alapealkiri').textContent] = pea(n, q); const S = sees1(q);
    sisuks(`${V}${aastad()}<h2>${oma ? 'Sinu valitud puhkus' : 'Millal puhkust võtta?'}</h2>${faktid([['Puhkus', vahemik(q.a, q.b)], ['Puhkusepäevi kulub', q.p], ['Vaba aeg kokku', vahemik(q.A, q.B)], ...(S ? [['Pühad selle sees', S]] : [])])}<h2>Parimad ajad ${y}. aastal <small>Mitu vaba päeva tuleb järjest</small></h2>${tulbaread(B.map((r, i) => [r.kokku, vahemik(r.A, r.B), paevi(r.kokku), i]), 'i', oma ? -1 : valik1)}<p class="mut">Vajuta kalendris päevale ja näed, mis juhtub, kui puhkus algab just siis.</p><h2>Mida puhkust võttes teada?</h2><p>Puhkust loetakse kalendripäevades. Nädalavahetus puhkuse sees kulutab puhkusepäevi, riigipüha ei kuluta.</p><p>Vähemalt 14 päeva aastas tuleb puhata järjest. Lühema kui 7-päevase osa võib tööandja keelata.</p>`);
  } else if (vaade === 'pyhad') {
    const P = PYHAD(y), T = P.filter(q => osad(q[0])[3] < 5), j = jargmine(PYHAD); $('pealkiri').textContent = `${y}. aastal on ${T.length} püha tööpäeval`; $('alapealkiri').textContent = j[0] === TANA ? `Täna on ${j[1]}.` : `Järgmine on ${j[1]}, ${tapselt(j[0])}.`;
    sisuks(`${V}${aastad()}<h2>Pühad ${y}. aastal <small>Need päevad on vabad</small></h2>${faktid(P.map(([d, t]) => [`${SUUR(t)}<small>${NADAL[osad(d)[3]]}</small>`, kuup(d)]))}<h2>Lühem tööpäev <small>Kolm tundi vähem tööd</small></h2>${faktid(TUND3(y).map(d => [SUUR(NADAL[osad(d)[3]]), kuup(d)]))}<h2>Mitu püha on tööpäeval? <small>Aastad ${AASTA0}–${AASTA0 + 9}</small></h2><div id="graaf"></div>`);
    aastagraaf($('graaf'), { algus: AASTA0, V: Array.from({ length: 10 }, (_, i) => PYHAD(AASTA0 + i).filter(q => osad(q[0])[3] < 5).length), nimi: 'Pühi tööpäeval', loe: v => `${v} püha`, esile: y });
  } else {
    const P = LIPUD(y), j = jargmine(LIPUD); $('pealkiri').textContent = j[0] === TANA ? 'Täna on lipupäev' : `Järgmine lipupäev on ${kuup(j[0])}`; $('alapealkiri').textContent = `${SUUR(j[1])}.`;
    sisuks(`${V}${aastad()}<h2>Millal lipp kodumajale panna?</h2><p>Lipp heisatakse elumajal kolmel päeval: iseseisvuspäeval, võidupühal ja taasiseseisvumispäeval. Muul lipupäeval võid lipu heisata, aga ei pea.</p><p>Lipp pannakse üles päikesetõusul, hiljemalt kell 8, ja võetakse alla loojangul, hiljemalt kell 22. Jaaniööl jääb lipp üles.</p><h2>Lipupäevad ${y}. aastal</h2>${faktid(P.map(([d, t]) => [`${SUUR(t)}<small>${NADAL[osad(d)[3]]}</small>`, kuup(d)]))}<p class="mut">Lipupäevad on ka laulu- ja tantsupeo päevad ning valimiste päevad.</p>`);
  }
  L?.nimi(`${y}. aasta kalender. ${$('pealkiri').textContent}. ${$('alapealkiri').textContent}`); L?.uuesti();
}

const LYHI = ['jaan', 'veebr', 'märts', 'apr', 'mai', 'juuni', 'juuli', 'aug', 'sept', 'okt', 'nov', 'dets'];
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
  const V = vaade === 'puhk' ? [['#3fbf83', 'puhkus'], ['#ff9a5c', 'püha'], ['#a9c4ff', 'nädalavahetus']] : vaade === 'pyhad' ? [['#ff9a5c', 'püha'], ['rgba(141,160,232,.42)', 'nädalavahetus']] : [['#ff9a5c', 'lipp ka kodumajale']], kt = m ? 12 : 16; let xx = 0; const lai1 = V.map(([, t]) => laius(t, kt, 600) + kt * 2), kokku = lai1.reduce((a, b) => a + b, 0) + (V.length - 1) * kt; xx = r.x + (r.w - kokku) / 2; V.forEach(([v, t], i) => { const Y = r.y + r.h + (m ? 14 : 30); if (F) { c.strokeStyle = v; c.lineWidth = 2; c.beginPath(); c.roundRect(xx, Y - kt * .85, kt, kt, 3); c.stroke(); } else kast(xx, Y - kt * .85, kt, kt, 3, v); silt(t, xx + kt * 1.5, Y, { k: kt, p: 600, j: 'left', v: '#dfe6ff', l: 0 }); xx += lai1[i] + kt; });
  if (naeb) { const e = LAHTRID.find(l => l[3] === naeb); if (e) { const t = PYHA.get(naeb) && !F ? PYHA.get(naeb) : F?.get(naeb)?.[1].split(',')[0] || NADAL[osad(naeb)[3]], yles = e[1] - r.y > (m ? 62 : 90); margis(e[0] + e[2] / 2, yles ? e[1] - (m ? 56 : 80) : e[1] + e[2] + 6, SUUR(t), kuup(naeb), { lai: m ? 260 : 460 }); } }
}
/** Kalendri ala: all on ruum värvide seletuse jaoks. */
const vaba0 = () => { const r = vaba(), m = MOB(); return { ...r, y: r.y + (m ? 0 : 6), h: r.h - (m ? 18 : 48) }; };
function klops(x, z) { const e = LAHTRID.find(l => x >= l[0] && x < l[0] + l[2] && z >= l[1] && z < l[1] + l[2]); if (!e) { naeb = null; return L.uuesti(); } naeb = e[3]; if (vaade === 'puhk' && e[3] >= TANA) { let d = e[3]; while (onVaba(d)) d++; if (osad(d)[0] === y) { oma = d; } } naita(); }
(() => {
  L = lava(joonista, { elav: false, klops }); L.osutab(true);
  riba = ajariba({ min: 1, max: PIKIM, v: n, nimi: 'Puhkusepäevi', tekst: v => paevi(v), margid: [[1, '1'], [5, '5'], [10, '10'], [PIKIM, `${PIKIM} päeva`]], muutus: v => { n = v; valik1 = 0; naita(); } });
  $('info').onclick = e => { const b = e.target.closest('button'); if (!b) return; const { v, y: aasta, i } = b.dataset; if (v) { vaade = v; naeb = null; } else if (aasta) { y = +aasta; valik1 = 0; oma = naeb = null; } else if (i !== undefined) { valik1 = +i; oma = naeb = null; } else return; naita(); };
  naita(); pysikorgus(() => Array.from({ length: PIKIM }, (_, i) => pea(i + 1, best(y, i + 1)[0])));
})();
