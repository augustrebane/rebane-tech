// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Eesti elanike emakeeled: jutumull ütleb „tere" selles keeles ja on seda suurem, mida rohkem on rääkijaid. Fail emakeel.json (tooriistad/avaandmed/rahvas.py), rida on [vald, 14 keele rääkijaid, elanikke kokku]; -1 on 1–4 inimest
let E, TEADMATA, keel = 0, vald = null, L;
const KEELED = ['Estonian', 'Russian', 'Ukrainian', 'Finnish', 'English', 'Latvian', 'German', 'Belarusian', 'French', 'Spanish', 'Azerbaijani', 'Lithuanian', 'Armenian', 'Tatar'];
const TERE = ['Tere!', 'Привет!', 'Привіт!', 'Moi!', 'Hello!', 'Sveiki!', 'Hallo!', 'Прывітанне!', 'Salut!', '¡Hola!', 'Salam!', 'Labas!', 'Բարև!', 'Сәлам!'];
/** Väikese arvu asemel arvutame kahega. */
const arvuks = v => v < 0 ? 2 : v, sadast = (a, b) => a / b < .01 ? 'under 1%' : `${Math.round(a / b * 100)}%`, keelena = i => KEELED[i];
const suurimad = () => VALD.filter(v => arvuks(v.R[keel]) > 0).sort((a, b) => arvuks(b.R[keel]) - arvuks(a.R[keel]));
function naita() {
  const kokku = E[14], S = suurimad()[0], kus = `in ${S.n}`, osa = i => Math.round(E[i] / kokku * 100);
  $('pealkiri').textContent = keel ? `${KEELED[keel]} is the mother tongue of ${nf(E[keel])} people` : `Estonian is the mother tongue of ${osa(0)} people in a hundred`;
  $('alapealkiri').textContent = keel ? `More of them live ${kus} than anywhere else: ${nf(S.R[keel])}. The bigger the bubble, the more speakers.` : `The second most common is Russian, with ${osa(1)} people in a hundred. Tap your municipality on the map.`;
  const oma = vald && KEELED.map((_, i) => [vald.R[i], i]).filter(q => q[0]).sort((a, b) => arvuks(b[0]) - arvuks(a[0])).slice(0, 4);
  sisuks(`${vald ? `<h2>Mother tongues in ${vald.n}</h2>${faktid(oma.map(([v, i]) => [keelena(i), v < 0 ? 'under 5' : `${nf(v)} (${sadast(v, vald.R[14])})`]))}` : ''}<h2>Choose a language <small>Native speakers in Estonia</small></h2>${tulbaread(KEELED.map((n, i) => [E[i], n, nf(E[i]), i]), 'g', keel)}<p class="mut">The 2021 census recorded over 200 different mother tongues.</p>`);
  L?.nimi(`Map of Estonia by municipality, with greetings in bubbles. ${$('pealkiri').textContent}.`); L?.uuesti();
}
/** Jutumull: laius `w`, kõrgus `h`, keskkoht (x, y), nina otsaga punktis (nx, ny). */
function mull(x, y, w, h, nx, ny, tervitus, arv, varv, m) {
  taida(varv, () => { c.roundRect(x - w / 2, y - h / 2, w, h, h * .34); c.moveTo(x - w * .12, y + h / 2 - 1); c.lineTo(nx, Math.max(ny, y + h * .6)); c.lineTo(x + w * .1, y + h / 2 - 1); });
  let k = h * .44; while (laius(tervitus, k, 800) > w * .84) k -= .5; const k2 = Math.max(m ? 10.5 : 13, Math.min(h * .24, m ? 16 : 24)), mahub2 = k2 < h * .34; kiri(tervitus, x, y + h * (mahub2 ? -.02 : .14), k, '#1b2150', 800); if (mahub2) kiri(arv, x, y + h * .3, k2, '#7a3410');
}
function joonista(t) {
  joonistaPind(); if (!E) return; const m = MOB(), g = keel, z = SUUM.z, r = vaba(), koht = v => [PIND.x + v.x * PIND.s, PIND.y + v.y * PIND.s];
  vahele('keeled', [g, vald?.n].join(), () => {
    c.fillStyle = 'rgba(11,15,45,.25)'; c.fillRect(0, 0, W, H); const osa = v => arvuks(v.R[g]) / v.R[14], mx = Math.max(...VALD.map(osa));
    kaardil(() => { for (const v of VALD) { c.fillStyle = segu('#29306c', '#8a68c8', (osa(v) / mx) ** (g ? .6 : 1.3)); c.fill(v.tee); c.lineWidth = px(.8); c.strokeStyle = 'rgba(223,230,245,.25)'; c.stroke(v.tee); } if (vald) { c.lineWidth = px(3); c.strokeStyle = '#fff'; c.lineJoin = 'round'; c.stroke(vald.tee); } });
  });
  const S = suurimad(), mx = arvuks(S[0].R[g]), suur = Math.min(r.w, r.h * 1.5) * (m ? .31 : .24), k = m ? 13 : 18, vabaks = b => !KATE.some(q => b[0] < q[2] + 2 && b[2] > q[0] - 2 && b[1] < q[3] + 2 && b[3] > q[1] - 2); let nimi, n = 0; KATE = []; if (z > 1) KATE.push([W - 185, r.y - 4, W, r.y + 50]);
  if (vald) { const [x, y] = koht(vald), w = laius(vald.n, k, 800) / 2 + 4; hoia(vald.n, x, y); nimi = [servas(x, w), y + (m ? 20 : 30)]; KATE.push([nimi[0] - w, nimi[1] - k, nimi[0] + w, nimi[1] + 4]); }
  for (const v of S) {
    if (n >= (m ? 7 : 11) * z) break; const [x, y] = koht(v); if (x < vasakult() + 4 || x > W - 4 || y < r.y || y > r.y + r.h + 30) continue;
    const w = Math.max(m ? 46 : 64, suur * Math.sqrt(arvuks(v.R[g]) / mx)), h = w * .62, bx = piir(r.x + w / 2, r.x + r.w - w / 2, x), by = Math.max(r.y + h / 2, y - h * .5 - (m ? 12 : 22)), b = [bx - w / 2, by - h / 2, bx + w / 2, by + h / 2 + 4], nina = [x - 5, by, x + 5, y + 2]; if (Math.abs(bx - x) > w * .6 || !vabaks(b) || !vabaks(nina)) continue;
    KATE.push(b, nina); mull(bx, by + (t ? Math.sin(t / 900 + n * 2) * 1.5 : 0), w, h, x, y, TERE[g], v.R[g] < 0 ? '1–4' : nf(v.R[g]), v === vald ? '#ff9a5c' : v === S[0] ? '#ffd9a8' : '#fff2dc', m); n++;
  }
  if (vald) silt(vald.n, ...nimi, { k, p: 800, v: '#ffd0a6', s: '#0b0f2d' }); vallanimed(vald?.n);
}
(async () => {
  $('info').innerHTML = '<p class="ootab">Loading …</p>'; let d; try { [d] = await Promise.all([andmed('emakeel'), laeVallad()]); } catch (e) { return viga($('info'), e); }
  const R = new Map(d.read.map(([n, ...r]) => [n, r])); for (const v of VALD) v.R = R.get(v.n); if (VALD.some(v => !v.R)) return viga($('info'), new Error('a municipality is missing')); E = d.eesti; PIND.eesti[3] += .42;      // ülal on ruumi Tallinna jutumullile
  L = lava(joonista, { klops: (x, y) => { const v = valdSiin(x, y); if (v) { vald = v === vald ? null : v; naita(); } } }); L.C.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') L.osutab(!!valdSiin(e.clientX, e.clientY)); }); laePind(L.uuesti);
  ajalugu.lisa.vald = [() => vald?.n, n => { vald = VALD.find(v => v.n === n) || null; naita(); }]; $('info').onclick = e => { const b = e.target.closest('[data-g]'); if (b) { keel = +b.dataset.g; naita(); } }; naita();
})();
