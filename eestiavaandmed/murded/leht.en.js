// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Murdesõnad kihelkondade kaupa öisel kaardil. Fail murded.json (Eesti Keele Instituudi sõnastikud, vt tooriistad/avaandmed/kool.py algust)
let KI, G, asi = 'sipelgas', sona = null, kihel = null, L;
// [nimi, omastav, pealkiri, lisaks]
const ASJAD = {
  sipelgas: ['Ant', 'ant', 'An ant was kusikuklane in southern Estonia and siplane on Saaremaa', 'Narblane, raudlane and rusklane meant only certain ants, such as small red ones.'],
  kartul: ['Potato', 'potato', 'A potato was tuhlis on the islands and kartohk in the south-east', 'In southern Estonia ubin meant both an apple and a potato. The dictionary does not show which one was meant where, so the word is not on the map.'],
  lepatriinu: ['Ladybird', 'ladybird', 'A ladybird was käokirjas in southern Estonia and lambrine on Hiiumaa', 'Some words had several meanings: lepalind was mostly a bird and lambrine a shepherd. We show such words only where they certainly meant a ladybird.'],
  vikerkaar: ['Rainbow', 'rainbow', 'A rainbow was vikakaar in Võrumaa and vesikaar on Hiiumaa'],
  nahkhiir: ['Bat', 'bat', 'A bat was nahklapp on Saaremaa and nahknäär on Hiiumaa']
}, VARV = ['#5a68b4', '#e8895a', '#e9c46a', '#63b7a4', '#b58be0', '#e07a94', '#7fb2ec', '#a7c66b', '#d9a5c8', '#c9b38c', '#6fd0cf', '#f0b48a', '#8b93bd', '#d8d06a', '#c97f5a', '#7f9bd9'];
const MUU = 'muu', nimeks = g => g[0] === MUU ? 'other words' : g[0];
/** Mis sõna värvi kihelkond saab: kui sõnu on mitu, siis kõige haruldasema oma. */
const haruldasem = i => { let b = -1; G[asi].forEach((g, j) => { if (g[1].includes(i) && (b < 0 || j > 0 && (b === 0 || g[1].length < G[asi][b][1].length))) b = j; }); return b; };
function naita() {
  const A = G[asi], [, om, lause, lisa] = ASJAD[asi], n = A.filter(g => g[0] !== MUU).length, muud = A.at(-1)[2];
  $('pealkiri').textContent = sona === null ? lause : A[sona][0] === MUU ? `Other words are recorded in ${A[sona][1].length} ${A[sona][1].length === 1 ? 'parish' : 'parishes'}` : `“${A[sona][0]}” is recorded in ${A[sona][1].length} ${A[sona][1].length === 1 ? 'parish' : 'parishes'}`;
  $('alapealkiri').textContent = sona === null ? `Estonian dialect dictionaries have at least ${n} words for “${om}”. The standard Estonian word is ${asi}. The colours show which word was used in which parish.` : `This is what people called ${/^a/.test(om) ? 'an' : 'a'} ${om}. Press the same row again to see the other words.`;
  const siin = kihel === null ? '' : `<h2>${KI[kihel].n} parish</h2>${faktid(Object.keys(ASJAD).map(k => [ASJAD[k][0], G[k].filter(g => g[1].includes(kihel)).map(g => g[0] === MUU ? 'another word' : g[0]).join(', ') || 'no data']))}`;
  sisuks(`${valik('a', Object.keys(ASJAD).map(k => [k, ASJAD[k][0]]), asi, 'Word')}${siin || '<p class="mut">Press the map to see what people said in that parish.</p>'}<h2>How many parishes used it?</h2>${tulbaread(A.map((g, j) => [g[1].length, `<em style="--c:${VARV[j]}"></em>${nimeks(g)}`, g[1].length, j]), 's', sona)}${lisa || muud ? `<p class="mut">${[lisa, muud && `Other words: ${muud.join(', ')}.`].filter(Boolean).join(' ')}</p>` : ''}`);
  L?.nimi(`Map of Estonia by parish. ${$('pealkiri').textContent}.`); L?.uuesti();
}
const punktis = k => [PIND.x + k.x * PIND.s, PIND.y + k.y * PIND.s];
function joonista() {
  joonistaPind(); if (!KI) return; const m = MOB(), A = G[asi], Y = KI.map((_, i) => sona === null ? haruldasem(i) : A[sona][1].includes(i) ? sona : -1); KATE = [];
  kaardil(() => {
    KI.forEach((k, i) => { const j = Y[i]; c.globalAlpha = j < 0 ? .45 : .86; c.fillStyle = j < 0 ? '#20285c' : VARV[j]; c.fill(k.tee); c.globalAlpha = 1; c.lineWidth = px(j < 0 ? .6 : 1); c.strokeStyle = '#141a45'; c.stroke(k.tee); });
    if (kihel !== null) { c.lineWidth = px(m ? 2 : 3); c.strokeStyle = '#fff'; c.stroke(KI[kihel].tee); }
  });
  // Sõnad kirjutame sinna, kus neid öeldi: suurem ala ees, sõna ala keskkoha juurde
  A.map((g, j) => [j, KI.filter((_, i) => Y[i] === j)]).filter(([j, K]) => K.length && A[j][0] !== MUU).sort((a, b) => b[1].length - a[1].length).forEach(([j, K]) => {
    const k = piir(m ? 12 : 15, m ? 19 : 32, (m ? 9 : 12) + Math.sqrt(K.length) * (m ? 2 : 4)), n = A[j][0], w = laius(n, k, 800) / 2 + 3, x0 = K.reduce((s, q) => s + q.x, 0) / K.length, y0 = K.reduce((s, q) => s + q.y, 0) / K.length;
    for (const q of (SUUM.z > 1 ? K.filter(q => { const [a, b] = punktis(q); return a > vasakult() && a < W && b > vaba().y && b < vaba().y + vaba().h; }) : [...K]).sort((a, b) => Math.hypot(a.x - x0, a.y - y0) - Math.hypot(b.x - x0, b.y - y0)).slice(0, 14)) { const [a, b] = punktis(q), x = servas(a, w + 4), y = b + k * .35; if (mahub(x, y, w * 2 - 6, k)) { silt(n, x, y, { k, p: 800, s: '#10163f', l: m ? 3.5 : 5 }); return; } }
  });
  if (kihel !== null) { const [x, y] = punktis(KI[kihel]); c.fillStyle = '#fff'; c.beginPath(); c.arc(x, y, m ? 3.5 : 5, 0, 7); c.fill(); }
}
(async () => {
  $('info').innerHTML = '<p class="ootab">Loading …</p>'; let a; try { a = await andmed('murded'); } catch (e) { return viga($('info'), e); }
  G = Object.fromEntries(a.read); KI = a.kihelkonnad.map(([n, x, y, K]) => { const R = K.map(lahtikujund), [u, v] = yhikuks(36e4 + x * 100, 637e4 + y * 100); return { n, x: u, y: v, K: R, tee: kujundiks(R) } });
  const mis = (x, y) => KI.findIndex(k => ringeSees(k.K, (x - PIND.x) / PIND.s, (y - PIND.y) / PIND.s));
  L = lava(joonista, { elav: false, klops: (x, y) => { const i = mis(x, y); kihel = i < 0 || i === kihel ? null : i; naita(); } }); L.C.addEventListener('pointermove', e => L.osutab(mis(e.clientX, e.clientY) >= 0)); laePind(L.uuesti); naita();
  $('info').onclick = e => { const b = e.target.closest('[data-a], [data-s]'); if (!b) return; if (b.dataset.a) { asi = b.dataset.a; sona = null; } else sona = sona === +b.dataset.s ? null : +b.dataset.s; naita(); };
})();
