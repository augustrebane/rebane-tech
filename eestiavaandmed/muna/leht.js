// Muna: suur muna koodiga ja sada kanakohta. Taust ja heledad kanad näitavad, kuidas elab kana, kelle munal on see number
/** Esimene number munal: nimi nupul, mida see tähendab, kuidas kana elab, nimi reas. */
const LIIK = [['Mahemuna', 'mahekana', 'Kana elab mahetalus, saab õue ja sööb mahesööta.'], ['Vabapidamine', 'vabalt peetav kana', 'Kana pääseb õue.'], ['Õrrekana', 'õrrekana', 'Kana elab laudas lahtiselt, aga õue ei saa.'], ['Puurikana', 'puurikana', 'Kana elab laudas, täiustatud puuris.']];
const RIIK = { EE: 'Eestist', LV: 'Lätist', LT: 'Leedust', FI: 'Soomest', SE: 'Rootsist', PL: 'Poolast', DE: 'Saksamaalt', NL: 'Hollandist', DK: 'Taanist', AT: 'Austriast', BE: 'Belgiast', BG: 'Bulgaariast', HR: 'Horvaatiast', CY: 'Küproselt', CZ: 'Tšehhist', FR: 'Prantsusmaalt', EL: 'Kreekast', GR: 'Kreekast', HU: 'Ungarist', IE: 'Iirimaalt', IT: 'Itaaliast', LU: 'Luksemburgist', MT: 'Maltalt', PT: 'Portugalist', RO: 'Rumeeniast', SK: 'Slovakkiast', SI: 'Sloveeniast', ES: 'Hispaaniast', UA: 'Ukrainast', NO: 'Norrast', UK: 'Ühendkuningriigist', GB: 'Ühendkuningriigist' };
let D, L, KOHTI, liik = 3, kood = '', vale = false;      // KOHTI[number]: mitu kanakohta sajast on sellised
/** Kood ilma tühikute ja kriipsudeta: number, kaks riigi tähte, tootja number. */
const osad = () => kood.match(/^([0-3])(?:([A-Z])|([A-Z]{2})([0-9A-Z]*))?$/), riik = () => osad()?.[3];
function naita() {
  const [, kes, kuidas] = LIIK[liik], r = riik(), teada = !vale && RIIK[r]; $('pealkiri').textContent = vale ? 'Sellist koodi ei ole' : `Number ${liik}: selle muna munes ${kes}`;
  $('alapealkiri').textContent = vale ? 'Munakood algab numbriga 0, 1, 2 või 3. Edasi tulevad riigi kaks tähte ja tootja number. Vaata muna pealt uuesti.' : `${kuidas}${teada ? ` Muna on ${RIIK[r]}.` : ''} Eesti farmides oli selliseid kanakohti ${D.kuni}. aastal ${KOHTI[liik]} sajast.`;
  for (const b of document.querySelectorAll('[data-l]')) b.setAttribute('aria-pressed', !vale && +b.dataset.l === liik);
  const teade = r && !vale && !teada ? 'Selle riigi tähti meie loendis ei ole.' : vale ? 'Sellist koodi ei ole.' : 'Esimene number näitab, kuidas kana elab, tähed riiki ja viis numbrit tootjat.'; if ($('koodist').textContent !== teade) $('koodist').textContent = teade;
  $('jaotus').innerHTML = seisuread([3, 2, 1, 0].map(i => [KOHTI[i], `${i} ${LIIK[i][0]}`, KOHTI[i], !vale && i === liik]));
  L?.nimi(`Muna, millel on kood ${vale ? kood : `${liik}${r || 'EE'}`}, ja sada kana. ${$('pealkiri').textContent}.`); L?.uuesti();
}
const vota = v => { kood = v.toUpperCase().replace(/[^0-9A-ZÕÄÖÜ]/g, '').slice(0, 12); const q = osad(); vale = !!kood && !q; if (q) liik = +q[1]; naita(); }, vali = i => { liik = i; kood = ''; vale = false; $('kood').value = ''; naita(); };
/* ---- Joonis ---- */
const ketas = (x, y, r, v) => { c.fillStyle = v; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }, tee = (d, v, l) => { const p = TEED[d] ??= new Path2D(d); if (l) { c.strokeStyle = v; c.lineWidth = l; c.lineCap = c.lineJoin = 'round'; c.stroke(p); } else { c.fillStyle = v; c.fill(p); } }, TEED = {};
/** Kana joonistame korra igas suuruses eraldi lõuendile: neid on pildil sada. */
const KANAD = {}; function kana(x, y, s, v, o) {
  const D2 = c.canvas.width / W, voti = `${v}${s.toFixed(1)}|${D2}`; let q = KANAD[v]; if (q?.voti !== voti) {
    q = KANAD[v] = document.createElement('canvas'); q.voti = voti; q.width = Math.ceil(s * 1.5 * D2); q.height = Math.ceil(s * 1.4 * D2); const vana = c, t = segu(v, '#1a1535', .3); c = q.getContext('2d'); c.scale(D2 * s / 50, D2 * s / 50); c.translate(37.5, 61);
    for (const a of [-4, 5]) tee(`M${a}-9V0M${a - 3.5} 0H${a + 4.5}`, '#f0a53c', 2.6); tee('M-14-22Q-30-46-22-50-14-46-6-30z', t); tee('M-22-26C-22-4 16-2 19-24 21-34 20-40 19-46 17-54 7-54 5-46 3-34-14-34-22-26z', v); c.fillStyle = t; c.beginPath(); c.ellipse(-5, -20, 10, 6.5, .2, 0, 7); c.fill();
    ketas(9, -53, 3, '#e5483f'); ketas(13.5, -54, 3.2, '#e5483f'); tee('M18.500-47L27-43.500 19-41z', '#f0a53c'); c.fillStyle = '#e5483f'; c.beginPath(); c.ellipse(18.6, -38.5, 2, 3.4, 0, 0, 7); c.fill(); ketas(13.6, -46, 1.5, '#1a1535'); c = vana;
  } c.globalAlpha = o; c.drawImage(q, x - s * .75, y - s * 1.22, s * 1.5, s * 1.4); c.globalAlpha = 1;
}
const OUES = [['#22306a', '#6d6aa8', '#f0b27a'], ['#22306a', '#5a68a8', '#e9b88a'], ['#2a1f38', '#4a3344', '#6b4636'], ['#1b1c30', '#2a2c46', '#3b3c58']];
function joonista(t) {
  const m = MOB(), r = vaba(), T = t / 1000, x0 = m ? 0 : leht.getBoundingClientRect().right, mw = W - x0, hy = r.y + r.h * (m ? .6 : .62), u = m ? 1 : piir(1, 1.7, r.h / 730), h = Math.min(r.h * .5, mw * .95), ex = x0 + mw / 2, ey = r.y + r.h * (m ? .29 : .31), w = h * .39;
  const G = c.createLinearGradient(0, 0, 0, hy); OUES[liik].forEach((v, i) => G.addColorStop(i / 2, v)); c.fillStyle = G; c.fillRect(0, 0, W, H);
  if (liik < 2) {      // õu: päike, mägi ja aed; mahetalus on muru sees lilled
    hele(x0 + mw * .82, hy - r.h * .3, m ? 70 : 170 * u, '#ffe3a0', .7); ketas(x0 + mw * .82, hy - r.h * .3, m ? 15 : 36 * u, '#fff0c4'); c.fillStyle = '#2f6b58'; c.beginPath(); c.moveTo(0, H); c.lineTo(0, hy - r.h * .05); c.quadraticCurveTo(x0 + mw * .4, hy - r.h * .15, W, hy - r.h * .03); c.lineTo(W, H); c.fill();
    const lipp = m ? mw / 8 : 62 * u; for (let x = m ? 0 : x0 - 40; x < W + 20; x += lipp) kast(x - (m ? 1.5 : 3), hy - r.h * .07 - (m ? 16 : 34 * u), m ? 3 : 6, m ? 22 : 46 * u, 2, '#c9a37a'); for (const a of [.35, .75]) kast(0, hy - r.h * .07 - (m ? 16 : 34 * u) * a, W, m ? 2.4 : 5, 1, '#c9a37a');
    if (!liik) for (let i = 0; i < 44; i++) { const x = x0 + mw * (i * .618 % 1), y = hy - r.h * .03 + i * 17 % 10 / 10 * r.h * .042, z = m ? 1.5 : 3; for (let a = 0; a < 5; a++) ketas(x + Math.cos(a * 1.257) * z * 1.3, y + Math.sin(a * 1.257) * z * 1.3, z, ['#fff', '#ffd0e0', '#ffe08a'][i % 3]); ketas(x, y, z * .8, '#ffb52e'); }
  } else if (liik === 2) {      // laut: talad ja õrred
    for (let i = 0; i < 9; i++) kast(x0 + mw * i / 8 - (m ? 3 : 7), 0, m ? 6 : 14, hy, 0, 'rgba(20,10,20,.35)'); for (const a of [.3, .52]) kast(0, r.y + r.h * a, W, m ? 4 : 9, 3, '#8a5c3c'); hele(ex, r.y, m ? 160 : 360 * u, '#ffcf87', .4); kast(0, hy - r.h * .02, W, H, 0, '#5a3f33');
  } else { hele(ex, r.y, m ? 160 : 340 * u, '#dfe6ff', .2); kast(0, hy - r.h * .02, W, H, 0, '#24253c'); }
  // Muna koodiga
  c.save(); c.translate(ex, ey + h * .5); c.rotate(Math.sin(T * .9) * .045); c.translate(0, -h * .5); c.fillStyle = 'rgba(5,5,20,.4)'; c.beginPath(); c.ellipse(0, h * .5, w * .8, h * .05, 0, 0, 7); c.fill();
  const g = c.createRadialGradient(-w * .35, -h * .16, h * .04, 0, 0, h * .66); g.addColorStop(0, '#ffeed8'); g.addColorStop(.45, '#efc9a0'); g.addColorStop(1, '#b97f5a'); c.fillStyle = g; c.beginPath(); c.moveTo(0, -h * .5); c.bezierCurveTo(w * .72, -h * .5, w * 1.02, h * .02, w * .98, h * .16); c.bezierCurveTo(w * .92, h * .62, -w * .92, h * .62, -w * .98, h * .16); c.bezierCurveTo(-w * 1.02, h * .02, -w * .72, -h * .5, 0, -h * .5); c.fill();
  c.fillStyle = 'rgba(255,255,255,.4)'; c.beginPath(); c.ellipse(-w * .42, -h * .24, w * .13, h * .08, .5, 0, 7); c.fill(); const q = osad(), all = vale ? kood.slice(0, 7) : (q?.[3] || (q?.[2] ? q[2] + '·' : 'EE')) + (q?.[4]?.slice(0, 5) || '·····'), kiri = { p: 800, v: '#c4352c', l: 0 };
  silt(vale ? '?' : liik, 0, h * .12, { k: h * .3, ...kiri }); silt(all, 0, h * .255, { k: h * .105, ...kiri }); c.restore();
  if (liik === 3) {      // puuri varvad jätavad muna ümbruse vabaks
    const vahe = m ? mw / 13 : 44 * u; for (let x = ex % vahe - vahe; x < W + 9; x += vahe) if (x > x0 - vahe * 2 && Math.abs(x - ex) > w * 1.12) kast(x - (m ? 1 : 1.6), 0, m ? 2 : 3.2, hy - r.h * .02, 1, 'rgba(190,200,230,.42)'); for (const a of [.06, .3, .54]) for (const [p, s] of [[0, ex - w * 1.1], [ex + w * 1.1, W]]) kast(p, r.y + r.h * a, s - p, m ? 2 : 3.2, 1, 'rgba(190,200,230,.42)');
  }
  // Sada kana: heledad on valitud numbriga
  const rw = m ? W - 10 : r.w, rh = r.y + r.h - hy, reas = rw < rh * 1.6 ? 10 : rw > rh * 6 ? 25 : 20, cw = rw / reas, ch = (rh + (m ? 8 : 14)) / (100 / reas), s = Math.min(cw * 1.02, ch); let i = 0;
  for (const k of [3, 2, 1, 0]) for (let j = 0; j < KOHTI[k]; j++, i++) { const on = !vale && k === liik; kana((m ? 5 : r.x) + cw * (i % reas + .5), hy + ch * ((i / reas | 0) + .95) - (on && t ? Math.abs(Math.sin(T * 2.4 + i * 1.3)) * s * .06 : 0), s, on ? '#fff3e0' : '#b9b6d2', on ? 1 : .3); }
}
(async () => {
  $('info').innerHTML = '<p class="ootab">Laen andmeid …</p>'; try { D = await andmed('muna'); } catch (e) { return viga($('info'), e); } const P = sajaks(D.read.map(r => r[1])), [y0, m0] = D.munes[0], [y1, m1] = D.munes.at(-1); KOHTI = []; D.read.forEach(([k], i) => { KOHTI[k] = P[i]; });
  $('info').innerHTML = `${valik('l', LIIK.map((q, i) => [i, `${i} ${q[0]}`]), liik, 'Esimene number munal')}<h2><label for="kood">Kirjuta siia kood oma munalt</label></h2><input id="kood" class="munakood" type="text" maxlength="20" autocomplete="off" autocapitalize="characters" autocorrect="off" spellcheck="false" enterkeyhint="done" placeholder="näiteks 2EE" aria-describedby="koodist"><p id="koodist" class="tahendus" role="status"></p><h2>Kuidas Eesti kanu peetakse? <small>Kohti sajast kanakohast ${D.kuni}. aastal</small></h2><div id="jaotus"></div><h2>Eesti kanad ja munad</h2>${faktid([[`Kanakohti kokku ${D.kuni}. aastal`, nf(D.kohti)], [`Üks kana munes ${y1}. aastal`, `${nf(m1)} muna`], [`Üks kana munes ${y0}. aastal`, `${nf(m0)} muna`], [`Üks inimene sõi ${D.soob[0]}. aastal`, `${nf(D.soob[1])} muna`]])}`;
  L = lava(joonista, { klops: (x, y) => { if (y < vaba().y + vaba().h * .6) vali((liik + 3) % 4); } }); naita(); const inp = $('kood');
  inp.addEventListener('input', () => vota(inp.value)); inp.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); inp.blur(); } }); $('info').onclick = e => { const b = e.target.closest('[data-l]'); if (b) vali(+b.dataset.l); };
})();
