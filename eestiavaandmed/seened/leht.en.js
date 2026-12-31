// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Mis kuul on Eestis seeni leitud: eri leiupäevade arv kuude kaupa. Fail seened.json (tooriistad/avaandmed/pold.py)
let L, riba, SEENED = [], valitud = 'kukeseen', kuu = 8; const NAHTAV = {}, KOHAD = [];
const KUU = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'], KUU_G = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'], kuus = i => KUU_G[i], suurt = t => t[0].toUpperCase() + t.slice(1);
// [tunnus, nimi, omastav, osastav, kuju, kübara värv]; mürgistel on omastava asemel hoiatus ja silt pildil
const SOOGI = [['kukeseen', 'Chanterelle', 'chanterelle', 'Chanterelles', 'lehter', '#ffb52e'], ['lehter', 'Funnel chanterelle', 'funnel chanterelle', 'Funnel chanterelles', 'lehter', '#a8783f'], ['voitatik', 'Slippery jack', 'slippery jack', 'Slippery jacks', 'puravik', '#7a4427'], ['kitsemampel', 'Gypsy mushroom', 'gypsy mushroom', 'Gypsy mushrooms', 'kubar', '#dcb27c'],
  ['kivipuravik', 'Penny bun', 'penny bun', 'Penny buns', 'puravik', '#8f5a33'], ['kasepuravik', 'Birch bolete', 'birch bolete', 'Birch boletes', 'puravik', '#a58a72'], ['haavapuravik', 'Orange bolete', 'orange bolete', 'Orange boletes', 'puravik', '#e0672d'], ['kuuseriisikas', 'False\u00a0saffron milkcap', 'false saffron milkcap', 'False saffron milkcaps', 'riisikas', '#e98f45']];
const MURGISED = [['valge', 'Destroying angel', 'Deadly poisonous.', 'deadly', 'kubar', '#f4f1e8'], ['roheline', 'Death cap', 'Deadly poisonous.', 'deadly', 'kubar', '#aab86c'], ['karbseseen', 'Fly agaric', 'Poisonous.', 'poisonous', 'tapiline', '#e23b2e'], ['kogrits', 'False morel', 'Poisonous, can kill.', 'poisonous', 'aju', '#8a4b32']];
const summa = V => V.reduce((a, b) => a + b, 0);
/** Söögiseene aeg on lühim järjestikuste kuude rida, kuhu jääb vähemalt 70 leiupäeva sajast; mürgisel esimene ja viimane kuu, mil teda on leitud. */
function aeg(K, murk) {
  const N = summa(K); if (murk) return [K.findIndex(v => v), 11 - [...K].reverse().findIndex(v => v)];
  for (let n = 1; n < 12; n++) { let parim = 0, a = 0; for (let i = 0; i + n <= 12; i++) { const s = summa(K.slice(i, i + n)); if (s >= N * .7 && s > parim) { parim = s; a = i; } } if (parim) return [a, a + n - 1]; } return [0, 11];
}
const kuud = s => s.a === s.b ? kuus(s.a) : s.b === s.a + 1 ? `${kuus(s.a)} and ${kuus(s.b)}` : `${KUU_G[s.a]} to ${KUU_G[s.b]}`;
function naita() {
  const s = SEENED.find(q => q.k === valitud), v = s.K[kuu], ruudud = q => `<svg viewBox="0 0 132 14" aria-hidden="true">${q.K.map((n, i) => `<rect x="${i * 11 + .6}" y="${i === kuu ? .5 : 2}" width="9.6" height="${i === kuu ? 13 : 10}" rx="2" fill="${n ? aste(['#4a5590', '#c98a4a', '#ffb35c'], n / q.m) : 'var(--tyhi)'}"${i === kuu ? ' stroke="currentColor"' : ''}/>`).join('')}</svg>`;
  const rida = (q, lopp) => `<li><button type="button" data-s="${q.k}" aria-pressed="${q.k === valitud}"><span><em style="--c:${q.v}"></em>${q.n}</span>${lopp}</button></li>`;
  $('pealkiri').textContent = s.murk ? `Do not pick: ${s.n.toLowerCase()}` : `Most ${s.g} finds are from ${kuud(s)}`;
  $('alapealkiri').innerHTML = s.murk ? `<b class="murk">${s.murk}</b> It has been found in Estonia from ${KUU_G[s.a]} to ${KUU_G[s.b]}, but it is poisonous all year round.` : `${s.o} have been recorded in Estonia on ${s.N} different days, ${s.S} of them in ${kuud(s)}.`;
  sisuks(`${s.murk ? '' : `<p>${v ? `${s.o} have been found in ${kuus(kuu)} on ${v} ${v === 1 ? 'day' : 'different days'}` : `No ${s.o.toLowerCase()} have been recorded in ${kuus(kuu)}`}.</p>`}<h2>Pick a mushroom</h2><p class="kuutahed" aria-hidden="true">${[...'JFMAMJJASOND'].map((t, i) => `<i${i === kuu ? ' class="on"' : ''}>${t}</i>`).join('')}</p><ul class="maakonnad jaamad tervisread">${SEENED.filter(q => !q.murk).map(q => rida(q, ruudud(q))).join('')}</ul><h2 class="murk">Do not pick: poisonous mushrooms</h2><ul class="maakonnad jaamad tervisread murgised">${SEENED.filter(q => q.murk).map(q => rida(q, `<b>${q.silt === 'deadly' ? 'deadly poisonous' : 'poisonous'}</b>`)).join('')}</ul><p class="mut">The brighter the square, the more days the mushroom was found in that month. All years together; we counted the days ourselves. Data as of ${kp(seis)}.</p>`);
  L?.nimi(`Twelve mushrooms in a forest, ${KUU[kuu]}. The bottom four are poisonous. ${$('pealkiri').textContent}.`); L?.uuesti(); riba?.tulbad();
}
let seis; function vali(k) { valitud = k; const s = SEENED.find(q => q.k === k); if (!s.murk && kuu !== s.K.indexOf(s.m)) riba.sea(s.K.indexOf(s.m)); naita(); }
/* ---- Pilt ---- */
const ketas = (x, y, r, v) => { c.fillStyle = v; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }, ovaal = (x, y, a, b, n, v) => { c.fillStyle = v; c.beginPath(); c.ellipse(x, y, a, b, n, 0, 7); c.fill(); }, kuju = (v, f) => { c.fillStyle = v; c.beginPath(); f(); c.fill(); }, triip = (v, l, f) => { c.strokeStyle = v; c.lineWidth = l; c.lineCap = c.lineJoin = 'round'; c.beginPath(); f(); c.stroke(); };
/** Hoiatus seene jala peal: kolmnurk ja sõna. */
function hoiatus(x, y, t, k) {
  const w = laius(t, k, 800), h = k * 1.55, z = k * 1.05, l = w + z + k * 1.25, a = x - l / 2 + k * .5, b = y + k * .4; kast(x - l / 2, y - h / 2, l, h, h / 2, '#b3211b'); c.lineWidth = 1.2; c.strokeStyle = '#ffd9d2'; c.stroke();
  kuju('#fff', () => { c.moveTo(a + z / 2, b - z * .92); c.lineTo(a + z, b); c.lineTo(a, b); c.closePath(); }); c.fillStyle = '#b3211b'; c.fillRect(a + z / 2 - k * .07, b - z * .62, k * .14, z * .34); c.fillRect(a + z / 2 - k * .07, b - z * .18, k * .14, z * .12); silt(t, a + z + k * .28, y + k * .35, { k, p: 800, j: 'left', l: 0 });
}
/** Üks seen, jalg punktis (x, y), kõrgus h. */
function seen(l, v, x, y, h) {
  c.save(); c.translate(x, y); c.scale(h / 100, h / 100); ovaal(0, 3, 34, 7, 0, 'rgba(5,12,20,.35)');
  const jalg = (a, b, k, w = '#f3ead8') => kuju(w, () => { c.moveTo(-a, -k); c.quadraticCurveTo(-a * .8, -k * .5, -b, 0); c.quadraticCurveTo(0, 7, b, 0); c.quadraticCurveTo(a * .8, -k * .5, a, -k); c.closePath(); }), vari = f => { c.save(); c.beginPath(); f(); c.clip(); ovaal(26, -52, 42, 60, 0, 'rgba(30,15,40,.2)'); c.restore(); };
  if (l === 'lehter') {
    const f = () => { c.moveTo(-42, -78); c.bezierCurveTo(-30, -48, -13, -40, -10, 0); c.quadraticCurveTo(0, 6, 10, 0); c.bezierCurveTo(13, -40, 32, -46, 44, -80); c.bezierCurveTo(36, -90, 24, -76, 14, -84); c.bezierCurveTo(2, -92, -12, -76, -22, -84); c.bezierCurveTo(-32, -88, -38, -84, -42, -78); c.closePath(); };
    kuju(v, f); vari(f); for (let i = -3; i < 4; i++) triip('rgba(80,40,0,.28)', 2.4, () => { c.moveTo(i * 3, -22); c.quadraticCurveTo(i * 5, -48, i * 11, -70); });
  } else if (l === 'aju') {
    jalg(14, 18, 34); for (const [a, b, r] of [[-22, -48, 21], [20, -50, 22], [-2, -66, 25], [-14, -40, 16], [14, -38, 16]]) ketas(a, b, r, v); for (const [a, b, r] of [[-22, -50, 11], [18, -54, 12], [-2, -70, 13], [4, -46, 10]]) triip('rgba(45,15,10,.55)', 4, () => c.arc(a, b, r, .4, 4.4));
  } else if (l === 'puravik') {
    jalg(15, 25, 56, '#efe2c8'); for (let i = 0; i < 9; i++) ovaal(-10 + (i * 7) % 21, -8 - (i * 11) % 42, 1.6, 4, 0, 'rgba(90,70,50,.4)');
    const f = () => { c.moveTo(-46, -54); c.bezierCurveTo(-46, -104, 46, -104, 46, -54); c.quadraticCurveTo(0, -42, -46, -54); c.closePath(); }; ovaal(0, -53, 42, 8, 0, '#e9d9a4'); kuju(v, f); vari(f); ovaal(-15, -80, 13, 6, -.4, 'rgba(255,255,255,.28)');
  } else if (l === 'riisikas') {
    jalg(10, 12, 62, '#e6a066'); kuju('#d57f3b', () => { c.moveTo(-40, -76); c.quadraticCurveTo(-14, -50, 0, -50); c.quadraticCurveTo(14, -50, 40, -76); c.closePath(); }); ovaal(0, -77, 44, 12, 0, v);
    triip('rgba(130,60,20,.4)', 2.4, () => c.ellipse(0, -76, 32, 8, 0, 0, 7)); triip('rgba(130,60,20,.4)', 2.4, () => c.ellipse(0, -75, 18, 4.6, 0, 0, 7)); ovaal(0, -75, 9, 2.6, 0, 'rgba(90,110,60,.5)');
  } else {
    jalg(8, 13, 70, '#f6f1e6'); kuju('#fffaf0', () => { c.moveTo(-13, -50); c.quadraticCurveTo(0, -40, 13, -50); c.lineTo(9, -56); c.lineTo(-9, -56); c.closePath(); });
    const f = () => { c.moveTo(-46, -64); c.bezierCurveTo(-40, -108, 40, -108, 46, -64); c.quadraticCurveTo(0, -54, -46, -64); c.closePath(); }; ovaal(0, -63, 43, 7, 0, '#efe6d2'); kuju(v, f); vari(f);
    if (l === 'tapiline') for (const [a, b, r] of [[-26, -74, 5.5], [-8, -88, 5], [12, -78, 6.5], [29, -72, 4.5], [-12, -70, 4], [24, -87, 3.6]]) ovaal(a, b, r, r * .72, 0, '#fff6e8'); else ovaal(-14, -84, 12, 5, -.4, 'rgba(255,255,255,.35)');
  }
  c.restore();
}
const kuusk = (x, y, h, v) => kuju(v, () => { for (let i = 0; i < 4; i++) { const a = h * (.13 + .055 * i), b = y - h + h * .23 * i; c.moveTo(x, b); c.lineTo(x + a, b + h * .33); c.lineTo(x - a, b + h * .33); c.closePath(); } c.rect(x - h * .02, y - h * .1, h * .04, h * .1); });
/** Kaheksa söögiseent kahes reas ja neli mürgist omaette punakal maapinnal. Seene suurus on leiupäevade arv sel kuul. */
function joonista(t) {
  const m = MOB(), r = vaba(), REAS = 4, w = (m ? W : r.w + 20) / REAS, x0 = m ? 0 : r.x - 10; taevas(t, ['#0a1030', '#1b2a55', '#2c4a5c']); const kx = r.x + r.w * (m ? .8 : .55), ky = r.y + r.h * .1; hele(kx, ky, m ? 60 : 120, '#ffe9b8', .5); ketas(kx, ky, m ? 13 : 26, '#fff3d2'); let liigub = false;
  for (const [k, h, v, n] of [[0, .19, '#1a2b50', m ? 19 : 34], [1, .25, '#14233f', m ? 13 : 23]]) for (let i = 0; i < n; i++) { const x = W * ((i + .5 + ((i * 37) % 10 - 5) / 14) / n); if (Math.abs(x - kx) > (m ? 26 : 62)) kuusk(x, r.y + r.h * ((m ? .2 : .26) + k * .05), r.h * h * (.7 + ((i * 53) % 10) / 22), v); }
  for (let j = 0; j < 3; j++) {
    const y = r.y + r.h * [.46, .71, .965][j] - (m ? 12 : 18), maa = ['#1f4a46', '#1b423c', '#33203a'][j]; kuju(maa, () => { const a = y - r.h * (m ? .13 : .12); for (let i = 0; i <= 24; i++) c.lineTo(W * i / 24, a + Math.sin(i * .9 + j * 2) * r.h * .012 + Math.sin(i * .37 + j) * r.h * .014); c.lineTo(W, H); c.lineTo(0, H); c.closePath(); });
    for (let i = 0; i < (m ? 40 : 70); i++) { const x = W * ((i * .618 + j * .21) % 1), b = y - r.h * .09 + ((i * 29) % 50) / 50 * r.h * .2; triip('rgba(150,205,150,.16)', 1.2, () => { c.moveTo(x - 3, b - 6); c.lineTo(x, b); c.lineTo(x + 4, b - 7); }); }
    for (let i = 0; i < REAS && SEENED.length; i++) {
      const s = SEENED[j * REAS + i], x = x0 + w * (i + .5), siht = s.murk ? 1 : s.K[kuu] / s.m, u = lahene(NAHTAV, s.k, siht, .14), on = s.k === valitud, h = (m ? r.h * .185 : Math.min(w * .55, r.h * .17)) * [.92, 1, 1.06, 1.1][j] * (s.murk ? .94 : 1); if (Math.abs(u - siht) > .004) liigub = true; KOHAD[j * REAS + i] = [x, y - h * .4, s.k];
      if (on) hele(x, y - h * .45, h * 1.05, s.murk ? '#ff6a55' : '#ffd98a', .34);
      if (u > .03) { const z = Math.sqrt(u); if (u > .55 && !s.murk) seen(s.l, s.v, x + h * .62, y - 2, h * .55 * z); if (u > .28 && !s.murk) seen(s.l, s.v, x - h * .6, y - 1, h * .66 * z); seen(s.l, s.v, x, y, h * z); } else ovaal(x, y - 2, h * .08, h * .035, 0, 'rgba(210,230,200,.35)');
      const S = s.n.split(' '), k0 = m ? 11.5 : W > 1500 ? 18 : 15, k = Math.max(11, Math.min(k0, ...S.map(q => k0 * (w - 6) / laius(q, k0, 800)))); c.globalAlpha = on || u > .03 ? 1 : .6; S.forEach((q, a) => silt(q, x, y + (m ? 12 : 19) + a * (k + 1), { k, p: on ? 800 : 600, v: on ? s.murk ? '#ffb3a6' : '#ffc27a' : '#fff', s: maa, l: 3 })); c.globalAlpha = 1;
      if (s.murk) hoiatus(x, y - h * .17, s.silt, m ? 11 : Math.min(W > 1500 ? 17 : 14, w * .1));
    }
  }
  silt(suurt(KUU[kuu]), m ? 20 : W - 34, r.y + (m ? 22 : 34), { k: m ? 19 : 34, p: 800, j: m ? 'left' : 'right', l: m ? 5 : 7 }); if (liigub) L.uuesti();
}
(async () => {
  $('info').innerHTML = '<p class="ootab">Loading …</p>'; let a; try { a = await andmed('seened'); } catch (e) { return viga($('info'), e); }
  const D = Object.fromEntries(a.read), tee = (k, K, muu) => { const [p, q] = aeg(K, muu.murk); return { k, K, a: p, b: q, N: summa(K), S: summa(K.slice(p, q + 1)), m: Math.max(...K), ...muu }; }; seis = a.kuni;
  SEENED = [...SOOGI.map(([k, n, g, o, l, v]) => tee(k, D[k], { n, g, o, l, v })), ...MURGISED.map(([k, n, murk, silt, l, v]) => tee(k, D[k], { n, murk, silt, l, v }))];
  $('info').insertAdjacentHTML('beforebegin', '<p class="hoiatus">Pick only mushrooms you know for certain. This page cannot help you identify a mushroom.</p>');
  const lahim = (x, y) => KOHAD.map(q => [Math.hypot(q[0] - x, q[1] - y), q[2]]).sort((p, q) => p[0] - q[0])[0]; L = lava(joonista, { klops: (x, y) => { const q = lahim(x, y); if (q) vali(q[1]); } }); L.C.addEventListener('pointermove', e => L.osutab(lahim(e.clientX, e.clientY)?.[0] < 90));
  riba = ajariba({ min: 0, max: 11, v: kuu, nimi: 'Month', tekst: v => KUU[v], margid: [...'JFMAMJJASOND'].map((t, i) => [i, t]), tulbad: () => { const s = SEENED.find(q => q.k === valitud); return s.K.map(n => s.murk ? 0 : n / s.m); }, mangi: 1.1, muutus: v => { kuu = v; naita(); } }); naita();
  $('info').onclick = e => { const b = e.target.closest('[data-s]'); if (b) vali(b.dataset.s); };
})();
