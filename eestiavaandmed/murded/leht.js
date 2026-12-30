// Murdesõnad kihelkondade kaupa öisel kaardil. Fail murded.json (Eesti Keele Instituudi sõnastikud, vt tooriistad/avaandmed/kool.py algust)
let KI, G, asi = 'sipelgas', sona = null, kihel = null, L;
// [nimi, omastav, pealkiri, lisaks]
const ASJAD = {
  sipelgas: ['Sipelgas', 'sipelga', 'Sipelgas oli Lõuna\u2011Eestis kusikuklane, Saaremaal siplane', 'Narblane, raudlane ja rusklane olid ainult teatud sipelgad, näiteks väikesed punased.'],
  kartul: ['Kartul', 'kartuli', 'Kartul oli saartel tuhlis, Kagu\u2011Eestis kartohk', 'Lõuna-Eestis öeldi ubin nii õuna kui ka kartuli kohta. Sõnastik ei näita, kus kumba, seepärast seda sõna kaardil ei ole.'],
  lepatriinu: ['Lepatriinu', 'lepatriinu', 'Lepatriinu oli Lõuna\u2011Eestis käokirjas, Hiiumaal lambrine', 'Osa sõnu tähendas mitut asja: lepalind oli enamasti lind ja lambrine lambakarjane. Selliseid sõnu näitame ainult seal, kus need olid kindlalt lepatriinu.'],
  vikerkaar: ['Vikerkaar', 'vikerkaare', 'Vikerkaar oli Võrumaal vikakaar, Hiiumaal vesikaar'],
  nahkhiir: ['Nahkhiir', 'nahkhiire', 'Nahkhiir oli Saaremaal nahklapp, Hiiumaal nahknäär']
}, VARV = ['#5a68b4', '#e8895a', '#e9c46a', '#63b7a4', '#b58be0', '#e07a94', '#7fb2ec', '#a7c66b', '#d9a5c8', '#c9b38c', '#6fd0cf', '#f0b48a', '#8b93bd', '#d8d06a', '#c97f5a', '#7f9bd9'];
const MUU = 'muu', nimeks = g => g[0] === MUU ? 'muud sõnad' : g[0];
/** Mis sõna värvi kihelkond saab: kui sõnu on mitu, siis kõige haruldasema oma. */
const haruldasem = i => { let b = -1; G[asi].forEach((g, j) => { if (g[1].includes(i) && (b < 0 || j > 0 && (b === 0 || g[1].length < G[asi][b][1].length))) b = j; }); return b; };
function naita() {
  const A = G[asi], [, om, lause, lisa] = ASJAD[asi], n = A.filter(g => g[0] !== MUU).length, muud = A.at(-1)[2];
  $('pealkiri').textContent = sona === null ? lause : A[sona][0] === MUU ? `Muud sõnad on kirjas ${A[sona][1].length} kihelkonnast` : `„${A[sona][0]}“ on kirjas ${A[sona][1].length} kihelkonnast`;
  $('alapealkiri').textContent = sona === null ? `Murdesõnastikes on ${om} jaoks vähemalt ${n} sõna. Värv näitab, millises kihelkonnas mida öeldi.` : `Nii öeldi ${om} kohta. Teisi sõnu näed, kui vajutad sama rida uuesti.`;
  const siin = kihel === null ? '' : `<h2>${KI[kihel].n} kihelkond</h2>${faktid(Object.keys(ASJAD).map(k => [ASJAD[k][0], G[k].filter(g => g[1].includes(kihel)).map(g => g[0] === MUU ? 'muu sõna' : g[0]).join(', ') || 'andmeid ei ole']))}`;
  sisuks(`${valik('a', Object.keys(ASJAD).map(k => [k, ASJAD[k][0]]), asi, 'Sõna')}${siin || '<p class="mut">Vajuta kaardile ja näed, mida selles kihelkonnas öeldi.</p>'}<h2>Mitmes kihelkonnas seda öeldi?</h2>${tulbaread(A.map((g, j) => [g[1].length, `<em style="--c:${VARV[j]}"></em>${nimeks(g)}`, g[1].length, j]), 's', sona)}${lisa || muud ? `<p class="mut">${[lisa, muud && `Muud sõnad: ${muud.join(', ')}.`].filter(Boolean).join(' ')}</p>` : ''}`);
  L?.nimi(`Eesti kaart kihelkondade kaupa. ${$('pealkiri').textContent}.`); L?.uuesti();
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
  $('info').innerHTML = '<p class="ootab">Laen andmeid …</p>'; let a; try { a = await andmed('murded'); } catch (e) { return viga($('info'), e); }
  G = Object.fromEntries(a.read); KI = a.kihelkonnad.map(([n, x, y, K]) => { const R = K.map(lahtikujund), [u, v] = yhikuks(36e4 + x * 100, 637e4 + y * 100); return { n, x: u, y: v, K: R, tee: kujundiks(R) } });
  const mis = (x, y) => KI.findIndex(k => ringeSees(k.K, (x - PIND.x) / PIND.s, (y - PIND.y) / PIND.s));
  L = lava(joonista, { elav: false, klops: (x, y) => { const i = mis(x, y); kihel = i < 0 || i === kihel ? null : i; naita(); } }); L.C.addEventListener('pointermove', e => L.osutab(mis(e.clientX, e.clientY) >= 0)); laePind(L.uuesti); naita();
  $('info').onclick = e => { const b = e.target.closest('[data-a], [data-s]'); if (!b) return; if (b.dataset.a) { asi = b.dataset.a; sona = null; } else sona = sona === +b.dataset.s ? null : +b.dataset.s; naita(); };
})();
