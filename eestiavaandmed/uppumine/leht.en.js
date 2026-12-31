// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Uppunud kuude kaupa: öine järv, iga latern on üks inimene. Fail uppumine.json (tooriistad/avaandmed/turva.py): read on kolm veekogu liiki × 12 kuud, aastad hukkunuid igal aastal
let D, A1, kuu = 6, liik = 0, KUUS, L, riba;
const KUU = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'], KUU_S = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'], KUU_L = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
/** Valik: [nupu tekst, kus uppus, veekogu liigid failis]. */
const LIIK = [['All', '', [0, 1, 2]], ['Lake, river, pond', ' in lakes, rivers and ponds', [0]], ['Sea and border waters', ' in the sea and border waters', [1]]], VARV = ['#ffd76a', '#5cb0ff', '#b9c0da'];
const mitu = (n, a, b) => `${nf(n)} ${n === 1 ? a : b}`, arv = k => summa(LIIK[liik][2].map(g => D.read[g][k]));
/** Mitmel aastal on see kuu andmetes olemas: pooleli aasta tulevasi kuid ei loe. */
const aastaid = k => D.aastad.length - (A1 === +D.kuni.slice(0, 4) && k > +D.kuni.slice(5, 7) - 1 ? 1 : 0);
function naita() {
  KUUS = KUU.map((_, k) => arv(k)); const tipp = KUUS.indexOf(Math.max(...KUUS)), U = D.aastad, V = (D.kuni.slice(5, 7) === '12' ? U : U.slice(0, +D.kuni.slice(0, 4) - D.algus)).slice(-5), em = (i, t) => `<span><em style="--c:${VARV[i]}"></em>${t}</span>`;
  $('pealkiri').textContent = `In ${aastaid(kuu)} years, ${mitu(KUUS[kuu], 'person has', 'people have')} drowned${LIIK[liik][1]} in ${KUU_S[kuu]}`;
  $('alapealkiri').textContent = `${kuu === tipp ? 'This is the worst month.' : `The worst month is ${KUU_S[tipp]}: ${mitu(KUUS[tipp], 'person', 'people')}.`} The three summer months account for ${Math.round((KUUS[5] + KUUS[6] + KUUS[7]) / summa(KUUS) * 100)}% of drownings, but people drown in every month of the year.`;
  sisuks(`${valik('l', LIIK.map((q, i) => [i, q[0]]), liik, 'Body of water', true)}<p class="mut varvid">${liik ? em(LIIK[liik][2][0], 'one person') : em(0, 'lake, river, pond') + em(1, 'sea and border waters') + em(2, 'other waters')}</p><h2>Drownings by year <small>All waters</small></h2><div id="aastad"></div><p>There are fewer drownings now: ${Math.min(...V)}–${Math.max(...V)} a year in the last five years, compared with ${U[0]} in ${D.algus}.</p>
    <h2>The Rescue Board says</h2><p>“Do not jump into the water in an unfamiliar place!” “Do not let a drunk friend go into the water!”</p><p>If someone is in trouble, call 112. From the shore, reach out with a strong branch or an oar; if the person is further away, throw a lifebuoy or “any floating object”. “Your own safety comes first.”</p><p class="mut">Each lantern on the lake is one person who drowned, and the lanterns are lined up by month. In ${D.algus}–${A1}, ${nf(summa(U))} people drowned. The figures for ${A1} are as of ${kp(D.kuni)}.</p>`);
  aastagraaf($('aastad'), { algus: D.algus, V: U, nimi: 'Drownings by year', loe: v => mitu(v, 'person', 'people') });
  L?.nimi(`A lake at night where each lantern is one person who drowned. ${$('pealkiri').textContent}.`); L?.uuesti();
}
/** Laterna pilt varvi numbri järgi; q on laterna suurus. Joonistame korra ja jätame meelde. */
const PILDID = {}; function latern(i, q) {
  const D2 = Math.ceil(c.getTransform().a), k = [i, q.toFixed(2), D2].join(); if (PILDID[k]) return PILDID[k]; const C = PILDID[k] = document.createElement('canvas'), vana = c; C.width = C.height = Math.ceil(q * 8 * D2); c = C.getContext('2d'); c.scale(D2, D2);
  hele(q * 4, q * 4, q * 2.5, VARV[i], .3); ovaal(q * 4, q * 5.25, q * .75, q * .22, 0, VARV[i] + '66'); ovaal(q * 4, q * 4, q * .62, q * .82, 0, VARV[i]); ovaal(q * 4, q * 4.15, q * .3, q * .45, 0, '#fffbe8'); c = vana; return C;
}
function joonista(t) {
  const T = t / 1000, m = MOB(), r = vaba(), hy = r.y + r.h * .13, by = r.y + r.h - (m ? 17 : 30); taevas(t, ['#070a22', '#1d2360', '#2a2f6b', '#2a2f6b']);
  const g = c.createLinearGradient(0, hy, 0, H); g.addColorStop(0, '#141b4a'); g.addColorStop(1, '#080c28'); c.fillStyle = g; c.fillRect(-W, hy, W * 3, H * 2);
  kuju('#0b1033', () => { c.moveTo(0, hy + 1); for (let x = 0; x <= W + 20; x += m ? 7 : 11) { const k = Math.abs(Math.sin(x * .043) + Math.sin(x * .11 + 2)) * (m ? 6 : 13) + (m ? 3 : 6); c.lineTo(x, hy - k * (x / 9 % 2 > 1 ? 1 : .55)); } c.lineTo(W + 20, hy + 1); c.closePath(); });
  // Kuu ja selle peegeldus
  const kx = r.x + r.w * .16, ky = r.y + r.h * .045, kr = m ? 7 : 15; hele(kx, ky, kr * 4, '#fff3cf', .35); ketas(kx, ky, kr, '#fff3cf');
  for (let i = 0; i < 12; i++) { c.globalAlpha = .16 - .011 * i; ovaal(kx + Math.sin(T * .7 + i) * kr * .3, hy + (m ? 3 : 6) + i * i * (m ? .75 : 1.7) + i * (m ? 2 : 4), kr * (1.1 + i * .22 + Math.sin(T * 1.1 + i * 2) * .25) * 1.6, m ? 1 : 1.9, 0, '#fff3cf'); } c.globalAlpha = 1;
  for (let i = 0; i < 9; i++) nelik(0, hy + (by - hy) * (i / 9) ** 1.6 + Math.sin(T * .8 + i) * 1.5, W, 1, 'rgba(160,180,255,.05)'); if (!D) return;
  // Laternad: kõigil kuudel ühesugune samm, et kõrgeim kuu täpselt ära mahuks
  const cw = r.w / 12, h = by - hy - (m ? 8 : 16), mx = Math.max(...KUU.map((_, k) => summa(D.read.map(q => q[k])))); let sp = Math.sqrt(cw * h / mx) * 1.05; while (Math.ceil(mx / Math.max(1, Math.floor(cw * .97 / sp))) * sp > h) sp -= .05;
  const n = Math.floor(cw * .97 / sp), q = sp * .46, y0 = by - (m ? 5 : 10);
  for (let k = 0; k < 12; k++) {
    const on = k === kuu, x = r.x + cw * (k + .5); if (on) { const g = c.createLinearGradient(0, hy, 0, by); g.addColorStop(0, 'rgba(255,154,92,0)'); g.addColorStop(1, 'rgba(255,154,92,.2)'); c.fillStyle = g; c.fillRect(x - cw / 2, hy, cw, by - hy); }
    let j = 0; c.globalAlpha = on ? 1 : .62; for (const u of LIIK[liik][2]) for (let e = 0; e < D.read[u][k]; e++, j++) { const a = j % n, b = j / n | 0, z = Math.sin(j * 12.9 + k * 7); c.drawImage(latern(u, q), x + (a - (n - 1) / 2 + (b % 2 ? .22 : -.22)) * sp + z * sp * .24 - q * 4, y0 - (b + .35) * sp + Math.cos(j * 7.7 + k) * sp * .24 + Math.sin(T * 1.3 + j * .9 + k) * sp * .09 - q * 4, q * 8, q * 8); }
    c.globalAlpha = 1; let nimi = m ? KUU_L[k] : KUU[k], kk = m ? 10 : 15; while (laius(nimi, kk, on ? 800 : 600) > cw * .96 && kk > 8) kk -= .25; silt(nimi, x, by + (m ? 12 : 19), { k: kk, p: on ? 800 : 600, l: 0, v: on ? '#ffc79c' : '#c3cdea' });
  }
  arvusilt(KUU[kuu], nf(KUUS[kuu]), r.x + cw * (kuu + .5), y0 - (Math.ceil(KUUS[kuu] / n) + .3) * sp);
}
(async () => {
  $('info').innerHTML = '<p class="ootab">Loading …</p>'; let a; try { a = await andmed('uppumine'); } catch (e) { return viga($('info'), e); }
  D = a; A1 = a.algus + a.aastad.length - 1; const K = KUU.map((_, k) => arv(k)); kuu = K.indexOf(Math.max(...K));
  const kes = x => { const r = vaba(), k = Math.floor((x - r.x) / r.w * 12); return k >= 0 && k < 12 ? k : -1; }; L = lava(joonista, { klops: x => { const k = kes(x); if (k >= 0) riba.sea(k); } }); L.C.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') L.osutab(kes(e.clientX) >= 0); });
  riba = ajariba({ min: 0, max: 11, v: kuu, nimi: 'Month', tekst: v => KUU[v], margid: [0, 3, 6, 11].map(i => [i, KUU[i].slice(0, 3)]), mangi: 1.2, puhkab: kuu, muutus: v => { kuu = v; naita(); } });
  $('info').onclick = e => { const b = e.target.closest('[data-l]'); if (b) { liik = +b.dataset.l; naita(); } }; naita();
})();
