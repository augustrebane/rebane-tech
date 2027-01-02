// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Pane bänd kokku: laval on kolm vaba kohta pilliga, kuue nime seast tuleb leida need, kes bändis mängisid. Bändid ja liikmed on failis bandid.json (tooriistad/avaandmed/ajaloomangud.py)
{
let D, pakk, VALIK = [], NIMED = [], KOHAD = [], lohis = null, liikus = false, ALAD = [], JALAD = []; const TAUST = ['#120a2b', '#46204f', '#ff9a8a'], KUUED = ['#2f7f8f', '#b0475f', '#5a55b8', '#c2762f', '#3f8a5c', '#8a4a9c', '#3d6db5'], KUS = 3, pilliNimi = p => ({ kitarr: 'guitar', basskitarr: 'bass guitar', laul: 'vocals', trummid: 'drums', klahvpillid: 'keyboards', klaver: 'piano', saksofon: 'saxophone', löökpillid: 'percussion', akordion: 'accordion', viiul: 'violin', kontrabass: 'double bass', kannel: 'kannel', elektroonika: 'electronics', flööt: 'flute', fagott: 'bassoon', harf: 'harp', 'hiiu kannel': 'bowed harp', klarnet: 'clarinet', klavessiin: 'harpsichord', lõõtspill: 'button accordion', 'metsasarv ja tuuba': 'horn and tuba', mandoliin: 'mandolin', 'muud näppepillid': 'other plucked strings', oboe: 'oboe', orel: 'organ', parmupill: 'jaw harp', plokkflööt: 'recorder', suupill: 'harmonica', taustalaul: 'backing vocals', torupill: 'bagpipe', trompet: 'trumpet', tromboon: 'trombone', tšello: 'cello', vilepillid: 'whistles', 'viola da gamba': 'viola da gamba', vioola: 'viola' })[p] || p;
const b9 = i => D.b[i], nimi = i => D.m[i][0], pill = i => b9(KUS9)[3].find(x => x[0] === i)?.[1]; let KUS9 = 0;
/** Kuus nime: kolm õiget ja kolm muusikut samast ajast, kes selles bändis mänginud ei ole. */
function uus(M) {
  KUS9 = M.q; const [, algus, , L] = b9(M.q), oiged = sega(L).slice(0, KUS), teised = D.m.map((m, i) => [i, m[1]]).filter(([, B]) => !B.includes(M.q)).map(([i, B]) => [i, Math.min(...B.map(j => Math.abs(b9(j)[1] - algus))) + Math.random() * 6]).sort((a, b) => a[1] - b[1]).slice(0, KUS).map(([i]) => i);
  KOHAD = oiged.map(([i, p]) => [i, p]); NIMED = sega([...oiged.map(x => x[0]), ...teised]); VALIK = []; lohis = null; JALAD = [];
}
const oige = i => KOHAD.some(k => k[0] === i);
/** Lava ja nimede asukohad vabas ruumis. */
function paigad(r, M) {
  const m = MOB(), vastas = M.olek !== 'k', rh = m ? r.h < 190 ? 44 : 50 : 62, v = m ? 7 : 14, veerge = 3, ridu = Math.ceil(NIMED.length / veerge), nh = vastas ? 0 : ridu * rh + (ridu - 1) * v, lh = r.h - nh - (vastas ? 0 : m ? 12 : 34), lw = Math.min(r.w, 1060), x0 = r.x + (r.w - lw) / 2, pea = m ? 26 : Math.min(64, lh * .15), R = Math.min(lw / 3 * .37, (lh - pea) * .27, 140), py = r.y + pea + (lh - pea) * (vastas ? .44 : .43);
  return { m, pea, R, py, lh, x0, lw, koht: i => ({ x: x0 + lw * (i + .5) / 3, y: py }), nimi: i => { const w = (lw - (veerge - 1) * v) / veerge; return { x: x0 + (i % veerge) * (w + v), y: r.y + r.h - nh + Math.floor(i / veerge) * (rh + v), w, h: rh }; } };
}
function joonista(t, r, M) {
  const vastas = M.olek === 'v', q = paigad(r, M), { m, R, pea } = q, rahvas = m ? 16 : 34, oigeid = vastas && VALIK.filter(oige).length === KUS; saal(t, ['#120a2b', '#341a4e', '#7a3560'], false); ALAD = [];
  const B = b9(M.q); lavanimi(B[0], r, pea);
  // valgusvihud ja lavapõrand
  const pw = q.lw, py = q.py + R * 1.5; c.fillStyle = 'rgba(20,8,34,.55)'; ovaal(r.x + r.w / 2, py, pw * .5, R * .36, 'rgba(20,8,34,.6)');
  for (let i = 0; i < KUS; i++) { const o = q.koht(i), on = VALIK[i] !== undefined || vastas, v = vastas ? VALIK.includes(KOHAD[i][0]) ? '#7fd8a4' : '#ff9a5c' : '#ffd9a0', vx = rahulik.matches ? 0 : Math.sin(t / 1500 + i * 2) * R * .12, g = c.createLinearGradient(0, r.y, 0, py); g.addColorStop(0, `${v}${on ? '66' : '38'}`); g.addColorStop(1, `${v}00`); c.fillStyle = g; c.beginPath(); c.moveTo(o.x - R * .16 + vx, r.y + pea); c.lineTo(o.x + R * .16 + vx, r.y + pea); c.lineTo(o.x + R * 1.25, py + R * .2); c.lineTo(o.x - R * 1.25, py + R * .2); c.fill(); ovaal(o.x, py, R * 1.05, R * .24, `${v}${on ? '55' : '2b'}`); }
  for (let i = 0; i < KUS; i++) {
    const o = q.koht(i), id = vastas ? KOHAD[i][0] : VALIK[i], p = vastas ? KOHAD[i][1] : id !== undefined ? '' : KOHAD[i][1], f = vastas ? M.hoog(420, 150 + i * 260) : 1, tabas = vastas && VALIK.includes(id); ALAD.push({ liik: 'place', i, x: o.x - R * 1.1, y: o.y - R * 1.2, w: R * 2.2, h: R * 3.2 });
    if (id === undefined) { muusik(o.x, o.y, R, KOHAD[i][1], t, { tume: true }); silt(m ? pilliNimi(KOHAD[i][1]) : KOHAD[i][1] === 'laul' ? 'Who sings?' : `Who plays? ${suureks(pilliNimi(KOHAD[i][1]))}`, o.x, o.y + R * 1.5 + (m ? 15 : 30), { k: m ? 13 : 19, p: 700, l: 0, v: '#eadfff' }); continue; }
    c.globalAlpha = vastas ? f : 1; muusik(o.x, o.y + (1 - f) * R * .4, R, vastas ? p : KOHAD[i][1], t, { v: KUUED[id % KUUED.length], rong: vastas ? tabas ? OIGE : PAKUTUD : null }); const w = q.lw / 3 - 8, nk = m ? 13.5 : 20, L = mahutaRead(nimi(id), w, nk, 800, R < 30 ? 1 : 2); L.forEach((s, j) => silt(s, o.x, o.y + R * 1.5 + nk * (1.15 + j * 1.15), { k: nk, p: 800, l: 0, v: vastas && !tabas ? '#ffc39a' : '#fff' })); if (vastas) silt(mahutaRead(p, w, nk * .85, 600, 1)[0], o.x, o.y + R * 1.5 + nk * (1.2 + L.length * 1.15), { k: nk * .85, p: 600, l: 0, v: '#d9c9f2' }); c.globalAlpha = 1;
  }
  if (vastas || M.olek === 'a') { if (!m || r.h > 240) publik(t, m ? r.y + r.h + 20 : H, m ? 20 : 54); if (oigeid && !rahulik.matches) M.uuesti(); return; }
  // nimekaardid
  NIMED.forEach((id, i) => { const n = q.nimi(i), sees = VALIK.indexOf(id), vilgub = lohis === id && liikus; const a = M.hoog(300, i * 60); c.globalAlpha = a * (vilgub ? .35 : 1); const kv = vastusekaart(n.x, n.y + (1 - a) * 20, n.w, n.h, sees >= 0 ? 'kaes' : ''); const [k2, L] = mahutatud(nimi(id), n.w - 12, n.h - 4, m ? 15 : 21, 11); L.forEach((s, j) => silt(s, n.x + n.w / 2, n.y + n.h / 2 + k2 * (.35 + (j - (L.length - 1) / 2) * 1.12) + (1 - a) * 20, { k: k2, p: 800, l: 0, v: kv })); c.globalAlpha = 1; ALAD.push({ liik: 'nimi', id, ...n }); if (a < 1) M.uuesti(); });
  if (lohis !== null && liikus) { const k2 = m ? 15 : 20, w = laius(nimi(lohis), k2, 800) + 34; vastusekaart(SORM.x - w / 2, SORM.y - 52, w, 42, 'kaes'); silt(nimi(lohis), SORM.x, SORM.y - 31 + k2 * .35, { k: k2, p: 800, l: 0, v: KAESKIRI }); }
}
let SORM = { x: 0, y: 0, x0: 0, y0: 0 };
const naita = M => { const B = $('info').querySelectorAll('[data-nimi]'); for (const b of B) { const on = VALIK.includes(+b.dataset.nimi); b.setAttribute('aria-pressed', on); b.disabled = !on && arv() >= KUS; } const v = $('info').querySelector('[data-vasta]'); if (v) { v.disabled = arv() < KUS; v.textContent = arv() < KUS ? `Choose ${KUS - arv()} more` : 'Answer'; } M.uuesti(); }, arv = () => VALIK.filter(x => x !== undefined).length;
/** Nimi lavale või lavalt maha. */
function pane(id, M, koht) { const k = VALIK.indexOf(id); if (k >= 0) { delete VALIK[k]; if (koht === undefined || koht === k) return naita(M); } if (koht === undefined) koht = [0, 1, 2].find(i => VALIK[i] === undefined); if (koht === undefined) return; VALIK[koht] = id; loeEtte(`${nimi(id)} is on stage`); naita(M); }
const leia = (x, y) => ALAD.find(a => x >= a.x && x <= a.x + a.w && y >= a.y && y <= a.y + a.h);
function haara(x, y, f, M) {
  if (f === 0) { const a = leia(x, y); lohis = a?.liik === 'nimi' ? a.id : a?.liik === 'koht' && VALIK[a.i] !== undefined ? VALIK[a.i] : null; liikus = false; SORM = { x, y, x0: x, y0: y }; return; } if (f === 1) { SORM.x = x; SORM.y = y; if (Math.hypot(x - SORM.x0, y - SORM.y0) > 8) liikus = true; M.uuesti(); return; }
  if (lohis !== null) { const a = leia(SORM.x, SORM.y); if (!liikus) pane(lohis, M); else if (a?.liik === 'koht') { if (VALIK[a.i] !== lohis) { delete VALIK[a.i]; const k = VALIK.indexOf(lohis); if (k >= 0) delete VALIK[k]; pane(lohis, M, a.i); } } else if (VALIK.includes(lohis)) pane(lohis, M); } lohis = null; liikus = false; M.uuesti();
}
const otsusta = M => { const n = VALIK.filter(x => x !== undefined && oige(x)).length; M.vasta(n === KUS, n, n === KUS ? 1 : n / KUS * .6); };
const nimekiri = () => KOHAD.map(([i, p]) => `${nimi(i)} (${pilliNimi(p)})`).join(', ');
manglaadija(async () => {
  D = await hangi('bandid.json'); pakk = pakist(D.b.map((_, i) => i));
  mang({ taust: TAUST, elav: true, suum: false, aeg: 40, uued: () => pakk(6), uus, joonista, haara, osutab: (x, y, M) => M.olek === 'k' && !!leia(x, y) && (leia(x, y).liik === 'nimi' || VALIK[leia(x, y).i] !== undefined), demo: () => {}, tunnus: q => `b${D.b[q][0].toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 18)}${D.b[q][1]}`, ajaots: M => arv() ? otsusta(M) : M.vasta(false, 0, 0),
    vota(d, M) { if (d.nimi !== undefined) pane(+d.nimi, M); if (d.vasta !== undefined && arv() === KUS) otsusta(M); }, klahv(e, M) { if (e.key === 'Enter' && arv() === KUS && !e.target.closest('button')) { otsusta(M); return true; } const n = +e.key; if (n >= 1 && n <= NIMED.length) { pane(NIMED[n - 1], M); return true; } return false; },
    kysi: M => ({ juhis: true, p: `Who played in ${D.b[M.q][0]}?`, a: `${D.b[M.q][1] ? `The band started in ${D.b[M.q][1]}. ` : ''}Choose three names on stage.`, html: `<div class="mangnupud"><button type="button" class="nupp" data-vasta disabled>Choose 3 more</button></div><div class="vastused klahvivalik">${NIMED.map(i => `<button type="button" data-nimi="${i}" aria-pressed="false">${esc(nimi(i))}</button>`).join('')}</div><p class="mut">The stage shows who plays which instrument.</p>` }),
    vastus: M => { const n = M.P[M.nr]; return { p: n === KUS ? 'The band is complete!' : n ? `${n === 1 ? 'One' : 'Two'} of three right` : 'Not this time', a: `${D.b[M.q][0]}: ${nimekiri()}.`, leht: ['muusikud', 'Bands and musicians'] }; },
    rida: (q, i, M) => [D.b[q][0], `Right names: ${M.P[i]} of 3.`, null] });
});
}
