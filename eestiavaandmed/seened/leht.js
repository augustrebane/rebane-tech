// Mis kuul on Eestis seeni leitud: eri leiupäevade arv kuude kaupa. Fail seened.json (tooriistad/avaandmed/pold.py)
let L, riba, SEENED = [], valitud = 'kukeseen', kuu = 8; const NAHTAV = {}, KOHAD = [];
const KUU = ['jaanuar', 'veebruar', 'märts', 'aprill', 'mai', 'juuni', 'juuli', 'august', 'september', 'oktoober', 'november', 'detsember'], KUU_G = ['jaanuari', 'veebruari', 'märtsi', 'aprilli', 'mai', 'juuni', 'juuli', 'augusti', 'septembri', 'oktoobri', 'novembri', 'detsembri'], kuus = i => KUU_G[i] + 's', suurt = t => t[0].toUpperCase() + t.slice(1);
// [tunnus, nimi, omastav, osastav, kuju, kübara värv]; mürgistel on omastava asemel hoiatus ja silt pildil
const SOOGI = [['kukeseen', 'Kukeseen', 'Kukeseene', 'Kukeseent', 'lehter', '#ffb52e'], ['lehter', 'Lehter-kukeseen', 'Lehter-kukeseene', 'Lehter-kukeseent', 'lehter', '#a8783f'], ['voitatik', 'Võitatik', 'Võitatiku', 'Võitatikku', 'puravik', '#7a4427'], ['kitsemampel', 'Kitsemampel', 'Kitsemampli', 'Kitsemamplit', 'kubar', '#dcb27c'],
  ['kivipuravik', 'Kivipuravik', 'Kivipuraviku', 'Kivipuravikku', 'puravik', '#8f5a33'], ['kasepuravik', 'Kasepuravik', 'Kasepuraviku', 'Kasepuravikku', 'puravik', '#a58a72'], ['haavapuravik', 'Haavapuravik', 'Haavapuraviku', 'Haavapuravikku', 'puravik', '#e0672d'], ['kuuseriisikas', 'Kuuseriisikas', 'Kuuseriisika', 'Kuuseriisikat', 'riisikas', '#e98f45']];
const MURGISED = [['valge', 'Valge kärbseseen', 'Surmavalt mürgine.', 'surmav', 'kubar', '#f4f1e8'], ['roheline', 'Roheline kärbseseen', 'Surmavalt mürgine.', 'surmav', 'kubar', '#aab86c'], ['karbseseen', 'Punane kärbseseen', 'Mürgine.', 'mürgine', 'tapiline', '#e23b2e'], ['kogrits', 'Kevadkogrits', 'Mürgine, võib tappa.', 'mürgine', 'aju', '#8a4b32']];
const summa = V => V.reduce((a, b) => a + b, 0);
/** Söögiseene aeg on lühim järjestikuste kuude rida, kuhu jääb vähemalt 70 leiupäeva sajast; mürgisel esimene ja viimane kuu, mil teda on leitud. */
function aeg(K, murk) {
  const N = summa(K); if (murk) return [K.findIndex(v => v), 11 - [...K].reverse().findIndex(v => v)];
  for (let n = 1; n < 12; n++) { let parim = 0, a = 0; for (let i = 0; i + n <= 12; i++) { const s = summa(K.slice(i, i + n)); if (s >= N * .7 && s > parim) { parim = s; a = i; } } if (parim) return [a, a + n - 1]; } return [0, 11];
}
const kuud = s => s.a === s.b ? kuus(s.a) : s.b === s.a + 1 ? `${kuus(s.a)} ja ${kuus(s.b)}` : `${KUU_G[s.a]}st ${KUU_G[s.b]}ni`;
function naita() {
  const s = SEENED.find(q => q.k === valitud), v = s.K[kuu], ruudud = q => `<svg viewBox="0 0 132 14" aria-hidden="true">${q.K.map((n, i) => `<rect x="${i * 11 + .6}" y="${i === kuu ? .5 : 2}" width="9.6" height="${i === kuu ? 13 : 10}" rx="2" fill="${n ? aste(['#4a5590', '#c98a4a', '#ffb35c'], n / q.m) : 'var(--tyhi)'}"${i === kuu ? ' stroke="currentColor"' : ''}/>`).join('')}</svg>`;
  const rida = (q, lopp) => `<li><button type="button" data-s="${q.k}" aria-pressed="${q.k === valitud}"><span><em style="--c:${q.v}"></em>${q.n}</span>${lopp}</button></li>`;
  $('pealkiri').textContent = s.murk ? `Ära korja: ${s.n.toLowerCase()}` : `${s.o} on leitud kõige sagedamini ${kuud(s)}`;
  $('alapealkiri').innerHTML = s.murk ? `<b class="murk">${s.murk}</b> Teda on Eestis leitud ${KUU_G[s.a]}st ${KUU_G[s.b]}ni, aga mürgine on ta alati.` : `${s.o} on Eestis kirja pandud ${s.N} eri päeval, neist ${s.S} ${kuud(s)}.`;
  sisuks(`${s.murk ? '' : `<p>${suurt(kuus(kuu))} ${v ? `on ${s.o.toLowerCase()} leitud ${v} ${v === 1 ? 'päeval' : 'eri päeval'}` : `ei ole ${s.o.toLowerCase()} leitud`}.</p>`}<h2>Vali seen</h2><p class="kuutahed" aria-hidden="true">${[...'JVMAMJJASOND'].map((t, i) => `<i${i === kuu ? ' class="on"' : ''}>${t}</i>`).join('')}</p><ul class="maakonnad jaamad tervisread">${SEENED.filter(q => !q.murk).map(q => rida(q, ruudud(q))).join('')}</ul><h2 class="murk">Ära korja: mürgised seened</h2><ul class="maakonnad jaamad tervisread murgised">${SEENED.filter(q => q.murk).map(q => rida(q, `<b>${q.silt === 'surmav' ? 'surmavalt mürgine' : 'mürgine'}</b>`)).join('')}</ul><p class="mut">Mida heledam ruut, seda rohkematel päevadel on seent sel kuul leitud. Kõik aastad on koos, päevad lugesime kokku ise. Andmed on seisuga ${kp(seis)}.</p>`);
  L?.nimi(`Kaksteist seent metsas, ${KUU[kuu]}. Neli alumist on mürgised. ${$('pealkiri').textContent}.`); L?.uuesti(); riba?.tulbad();
}
let seis; function vali(k) { valitud = k; const s = SEENED.find(q => q.k === k); if (!s.murk && kuu !== s.K.indexOf(s.m)) riba.sea(s.K.indexOf(s.m)); naita(); }
/* ---- Pilt ---- */
/** Hoiatus seene jala peal: kolmnurk ja sõna. */
function hoiatus(x, y, t, k) {
  const w = laius(t, k, 800), h = k * 1.55, z = k * 1.05, l = w + z + k * 1.25, a = x - l / 2 + k * .5, b = y + k * .4; kast(x - l / 2, y - h / 2, l, h, h / 2, '#b3211b'); c.lineWidth = 1.2; c.strokeStyle = '#ffd9d2'; c.stroke();
  kuju('#fff', () => { c.moveTo(a + z / 2, b - z * .92); c.lineTo(a + z, b); c.lineTo(a, b); c.closePath(); }); c.fillStyle = '#b3211b'; c.fillRect(a + z / 2 - k * .07, b - z * .62, k * .14, z * .34); c.fillRect(a + z / 2 - k * .07, b - z * .18, k * .14, z * .12); silt(t, a + z + k * .28, y + k * .35, { k, p: 800, j: 'left', l: 0 });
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
  $('info').innerHTML = '<p class="ootab">Laen andmeid …</p>'; let a; try { a = await andmed('seened'); } catch (e) { return viga($('info'), e); }
  const D = Object.fromEntries(a.read), tee = (k, K, muu) => { const [p, q] = aeg(K, muu.murk); return { k, K, a: p, b: q, N: summa(K), S: summa(K.slice(p, q + 1)), m: Math.max(...K), ...muu }; }; seis = a.kuni;
  SEENED = [...SOOGI.map(([k, n, g, o, l, v]) => tee(k, D[k], { n, g, o, l, v })), ...MURGISED.map(([k, n, murk, silt, l, v]) => tee(k, D[k], { n, murk, silt, l, v }))];
  $('info').insertAdjacentHTML('beforebegin', '<p class="hoiatus">Korja ainult seeni, mida kindlalt tunned. See leht ei aita seent ära tunda.</p>');
  const lahim = (x, y) => KOHAD.map(q => [Math.hypot(q[0] - x, q[1] - y), q[2]]).sort((p, q) => p[0] - q[0])[0]; L = lava(joonista, { klops: (x, y) => { const q = lahim(x, y); if (q) vali(q[1]); } }); L.C.addEventListener('pointermove', e => L.osutab(lahim(e.clientX, e.clientY)?.[0] < 90));
  riba = ajariba({ min: 0, max: 11, v: kuu, nimi: 'Kuu', tekst: v => KUU[v], margid: [...'JVMAMJJASOND'].map((t, i) => [i, t]), tulbad: () => { const s = SEENED.find(q => q.k === valitud); return s.K.map(n => s.murk ? 0 : n / s.m); }, mangi: 1.1, muutus: v => { kuu = v; naita(); } }); naita();
  $('info').onclick = e => { const b = e.target.closest('[data-s]'); if (b) vali(b.dataset.s); };
})();
