// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Kust kuhu Eestis kolitakse: kaubikud sõidavad maakonnast maakonda. Fail kolimine.json (tooriistad/avaandmed/rahvas.py), rida on ühest maakonnast teistesse kolimised yhis/maakonnad.json järjekorras
let M, Y, MK, valitud = 0, siia_ = true, L;      // siia_: kust valitud maakonda tuldi, muidu kuhu sealt mindi
const summa = Q => Q.reduce((a, b) => a + b, 0), nimeta = i => MAAKOND[MKD.mk[i]], kust = nimeta, kuhu = nimeta;
/** Teised maakonnad, suurim kolimiste arv ees: [arv, maakonna number]. */
const teised = () => M.map((r, i) => [siia_ ? r[valitud] : M[valitud][i], i]).filter(q => q[1] !== valitud).sort((a, b) => b[0] - a[0]);
function naita() {
  const g = valitud, T = teised(), [v, j] = T[0], n = summa(T.map(q => q[0])), tuli = summa(M.map(r => r[g])), laks = summa(M[g]), vahe = tuli - laks;
  $('pealkiri').textContent = siia_ ? `The most moves to ${kuhu(g)} came from ${kust(j)}` : `The most moves from ${kust(g)} were to ${kuhu(j)}`;
  $('alapealkiri').textContent = `In ${Y} there were ${nf(n)} moves ${siia_ ? `from elsewhere in Estonia to ${kuhu(g)}, ${nf(v)} of them from ${kust(j)}` : `from ${kust(g)} to elsewhere in Estonia, ${nf(v)} of them to ${kuhu(j)}`}. Tap your county.`;
  sisuks(`${valik('s', [['siia', 'Moved here'], ['ara', 'Moved away']], siia_ ? 'siia' : 'ara', 'Direction of moves')}<h2>${nimeta(g)} <small>Moves in ${Y}</small></h2>${faktid([['Moved in', nf(tuli)], ['Moved out', nf(laks)], [vahe < 0 ? 'More moved out than in' : 'More moved in than out', nf(Math.abs(vahe))]])}<h2>${siia_ ? `Where did people moving to ${kuhu(g)} come from? <small>Number of moves</small>` : `Where did people leaving ${kust(g)} go? <small>Number of moves</small>`}</h2>${tulbaread(T.map(([v, i]) => [v, nimeta(i), nf(v), i]), 'g')}`);
  L?.nimi(`Map of Estonia by county, the lines show moves. ${$('pealkiri').textContent}.`); L?.uuesti();
}
/** Kaubik: `h` on kõrgus, (x, y) rataste all, `suund` alla nulli sõidab vasakule. */
function kaubik(x, y, h, suund) {
  c.save(); c.translate(x, y); if (suund < 0) c.scale(-1, 1); const v = '#fff2dc'; kast(-h * .85, -h * .95, h * 1.05, h * .78, h * .1, v); taida(v, () => { c.moveTo(h * .24, -h * .72); c.lineTo(h * .55, -h * .72); c.quadraticCurveTo(h * .8, -h * .68, h * .86, -h * .38); c.lineTo(h * .86, -h * .17); c.lineTo(h * .24, -h * .17); });
  taida('#26305e', () => { c.moveTo(h * .34, -h * .62); c.lineTo(h * .52, -h * .62); c.quadraticCurveTo(h * .68, -h * .58, h * .73, -h * .4); c.lineTo(h * .34, -h * .4); }); for (const a of [-.5, .5]) { ketas(a * h, -h * .15, h * .17, '#141a45'); ketas(a * h, -h * .15, h * .07, '#c3cdea'); } c.restore();
}
function joonista(t) {
  joonistaPind(); if (!M) return; const m = MOB(), g = valitud, suum = Math.min(1.7, Math.sqrt(SUUM.z)), T = teised(), [gx, gy] = lestis(...mkKoht(g)); KATE = [];
  vahele('maakonnad', g, () => { c.fillStyle = 'rgba(11,15,45,.25)'; c.fillRect(0, 0, W, H); kaardil(() => { MK.forEach((k, i) => { c.fillStyle = i === g ? '#6a4a9a' : '#2e3778'; c.fill(k.tee); c.lineWidth = px(1.4); c.strokeStyle = 'rgba(223,230,245,.32)'; c.stroke(k.tee); }); c.lineWidth = px(2.6); c.strokeStyle = '#ffd0a6'; c.lineJoin = 'round'; c.stroke(MK[g].tee); }); });
  hoia(g, gx, gy); const K = T.map(([v, i]) => { const [x, y] = lestis(...mkKoht(i)); return { v, i, x, y, d: Math.hypot(x - gx, y - gy), cx: (x + gx) / 2 + (gy - y) * .16, cy: (y + gy) / 2 + (x - gx) * .16 }; });
  K.forEach((q, j) => { if (q.v >= 3) kriips(j < 5 ? 'rgba(255,154,92,.6)' : 'rgba(255,190,150,.28)', Math.max(1, Math.sqrt(q.v / T[0][0]) * (m ? 5 : 10) * suum), () => { c.moveTo(q.x, q.y); c.quadraticCurveTo(q.cx, q.cy, gx, gy); }); });
  // Siltide koht enne, siis autod: silt on alati auto peal ja auto hajub, kui ta sildi juurde jõuab
  const SILDID = [], silti = (s, x, y, o) => { const X = servas(x, laius(s, o.k, o.p) / 2 + 5); if (!mahub(X, y, laius(s, o.k, o.p), o.k)) return false; SILDID.push([s, X, y, { s: '#0b0f2d', ...o }]); return true; }; silti(nimeta(g), gx, gy - (m ? 10 : 16), { k: m ? 15 : 24, p: 800, v: '#ffd0a6' });
  K.forEach((q, j) => { if (m && j > 5 && SUUM.z < 1.6) return; const y = q.y + (q.y < gy ? m ? -5 : -8 : m ? 12 : 18), d = m ? 12 : 18; for (const e of [0, d, -d]) if (silti(`${nimeta(q.i)} ${nf(q.v)}`, q.x, y + e, { k: m ? 12.5 : 16, p: 700 })) break; });
  KATE.push([gx - 9, gy - 9, gx + 9, gy + 9]); const h = (m ? 12 : 20) * suum, SOIDAB = []; for (const q of K.slice(0, 5)) {
    const koht = u => { const v = .08 + (siia_ ? u : 1 - u) * .8, a = (1 - v) ** 2, b = 2 * v * (1 - v), e = v * v, x = a * q.x + b * q.cx + e * gx, y = a * q.y + b * q.cy + e * gy, dx = 2 * (1 - v) * (q.cx - q.x) + 2 * v * (gx - q.cx), vahe = Math.min(...KATE.map(k => Math.max(k[0] - x - h * .9, x - h * .9 - k[2], k[1] - y - h * .5, y - h * .6 - k[3]))); return { x, y, suund: siia_ ? dx : -dx, a: piir(0, 1, vahe / (h * .35)) * piir(0, 1, Math.min(u, 1 - u) * 8) }; };
    const auto = t ? koht((t / 5200 * Math.min(1.4, 260 / q.d + .5) + q.i * .37) % 1) : [.5, .4, .6, .3, .7, .2].map(koht).find(k => k.a === 1); if (!auto?.a) continue; for (const k of SOIDAB) auto.a *= piir(0, 1, Math.max(Math.abs(k.x - auto.x) / h / 1.9, Math.abs(k.y - auto.y) / h / 1.1) * 2 - 2); SOIDAB.push(auto); c.globalAlpha = auto.a; kaubik(auto.x, auto.y + h * .4, h, auto.suund); c.globalAlpha = 1;
  }
  ketas(gx, gy, m ? 7 : 10, '#0b0f2d'); ketas(gx, gy, m ? 5 : 8, '#fff'); for (const q of SILDID) silt(...q);
}
(async () => {
  $('info').innerHTML = '<p class="ootab">Loading …</p>'; let d; try { [d] = await Promise.all([andmed('kolimine'), laeMaakonnad()]); } catch (e) { return viga($('info'), e); }
  M = d.read; Y = d.kuni; MK = MKD.k.map(R => { const K = R.map(lahtikujund); return { K, tee: kujundiks(K) }; }); const mis = (x, y) => MK.findIndex(k => ringeSees(k.K, (x - PIND.x) / PIND.s, (y - PIND.y) / PIND.s)), vali = i => { valitud = i; naita(); };
  L = lava(joonista, { klops: (x, y) => { const i = mis(x, y); if (i >= 0) vali(i); } }); L.C.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') L.osutab(mis(e.clientX, e.clientY) >= 0); }); laePind(L.uuesti);
  ajalugu.lisa.g = [() => valitud, v => { if (MK[v]) vali(+v); }]; $('info').onclick = e => { const b = e.target.closest('[data-s], [data-g]'); if (!b) return; if (b.dataset.g) return vali(+b.dataset.g); siia_ = b.dataset.s === 'siia'; naita(); }; naita();
})();
