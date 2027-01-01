// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Rahvaalgatused laternatena öötaevas: mida rohkem allkirju, seda kõrgemal. Fail rahvaalgatus.json (tooriistad/avaandmed/riik.py): [allkirju, teema, tähtaeg, seis, põhjus, miks pealkirja ei näita, pealkiri, meie sõnastus, sõnastus inglise keeles, pealkirja tõlge]
let A, MUU, KOKKU, teema = '', on, L, A0 = 2016, A1;      // A: algatused vähemalt 1000 allkirjaga; MUU: [allkirju, tähtaeg] ülejäänute kohta
const en = document.documentElement.lang === 'en', PIIR = 1000, KUUNI = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const TEEMA = ['Animals', 'Nature', 'Children and family', 'School', 'Health', 'Money and work', 'State and elections', 'Other'];
/** Miks algataja pealkirja ei näita: [lühidalt nimekirjas, lause]. */
const PEIDUS = { nimi: ['Initiative about a person or a party', 'The initiative is about a person or a party. We do not show names.'], sobimatu: ['Title not shown', 'We do not show the title.'], vene: ['Title in Russian', 'The initiator’s title is in Russian.'], inglise: ['Title in English', 'The initiator’s title is in English.'], vaatamata: ['Title not reviewed yet', 'We have not reviewed the title yet.'] };
const kuuNr = a => piir(0, 11, Math.round((a - Math.floor(a)) * 12 - .5)), nimi = q => q.oma || q.t || `${PEIDUS[q.kood][0]}, ${'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ')[kuuNr(q.a)]} ${Math.floor(q.a)}`, valitud = () => teema === '' ? A : A.filter(q => q.k === +teema);
function seis(q) {
  if (q.f === 0) return 'Signatures are still being collected.'; const y = Math.floor(q.a), kuu = KUUNI[kuuNr(q.a)];
  return `Signatures were collected until ${kuu} ${y}. ${q.f === 1 ? 'The Riigikogu is discussing it.' : q.f === 2 ? 'The Riigikogu has finished discussing it.' : 'It has not been sent on to the Riigikogu.'}`;
}
function naita() {
  const J = valitud(), q = on; $('pealkiri').textContent = q.oma ? `${q.oma}: ${nf(q.s)} signatures` : `This initiative got ${nf(q.s)} signatures`;
  $('alapealkiri').textContent = [q.oma ? '' : q.t ? `The initiator’s title, our translation: “${q.t}”.` : PEIDUS[q.kood][1], !q.oma && !q.t ? '' : q === A[0] && teema === '' ? 'No other initiative has more signatures.' : q === J[0] && teema !== '' ? `No other initiative on the topic “${TEEMA[teema]}” has more signatures.` : '', seis(q)].filter(Boolean).join(' ');
  sisuks(`${valik('v', [['', 'All topics'], ...TEEMA.map((t, i) => [i, t])], teema, 'Topic')}<h2>Initiatives with the most signatures <small>${teema === '' ? 'Number of signatures' : `Topic “${TEEMA[teema]}”, number of signatures`}</small></h2>${tulbaread(J.slice(0, 5).map(q => [q.s, q.oma || (q.t ? `“${esc(q.t)}”` : nimi(q)), nf(q.s), q.i]), 'k', on.i)}
    <p class="mut">A title in quotation marks is the initiator’s wording in our translation, not our claim.</p><p class="mut">If an initiative has at least ${nf(PIIR)} signatures, a committee of the Riigikogu, the parliament of Estonia, must discuss it. Of ${nf(KOKKU)} initiatives, ${A.length} have gathered ${nf(PIIR)} signatures.</p>${q.oma && q.t ? `<p class="mut">The initiator’s title, our translation: “${esc(q.t)}”.</p>` : ''}`);
  L?.nimi(`Lanterns in the night sky; each lantern is one initiative: the higher, the more signatures. ${$('pealkiri').textContent}.`); L?.uuesti();
}
/* Joonis */
/** Algatuse koht: aeg vasakult paremale, allkirjad alt üles; kuni 1000 allkirja on taevaserva lähedal koos. */
function paik(s, a, m = MOB()) { const r = vaba(), y0 = r.y + r.h - (m ? 34 : 58), y1 = r.y + (m ? 26 : 44), l = Math.log10(s), u = l < 3 ? l / 3 * .27 : .27 + (l - 3) / 2 * .73; return [r.x + (m ? 14 : 36) + (a - A0) / (A1 - A0) * (r.w - (m ? 40 : 84)), y0 - u * (y0 - y1)]; }
function latern(x, y, s, v, a, suur) {
  hele(x, y, s * (suur ? 4.4 : 2.6), v, a * (suur ? .6 : .3)); c.globalAlpha = a; taida(v, () => { c.moveTo(x - s * .55, y - s * .75); c.quadraticCurveTo(x, y - s * 1.15, x + s * .55, y - s * .75); c.lineTo(x + s * .72, y + s * .45); c.lineTo(x + s * .45, y + s * .8); c.lineTo(x - s * .45, y + s * .8); c.lineTo(x - s * .72, y + s * .45); }); c.fillStyle = 'rgba(255,246,214,.85)'; c.beginPath(); c.ellipse(x, y + s * .35, s * .28, s * .38, 0, 0, 7); c.fill(); c.globalAlpha = 1;
}
/** Tekst ridadeks, mis on kuni `w` laiad; üle kolme rea lõpeb kolme punktiga. */
const ridadeks = (t, k, w) => { const R = []; let s = ''; for (const a of t.split(' ')) if (s && laius(`${s} ${a}`, k, 600) > w) { R.push(s); s = a; } else s = s ? `${s} ${a}` : a; R.push(s); return R.length > 3 ? [...R.slice(0, 2), `${R[2]}…`] : R; };
function joonista(t) {
  const m = MOB(), r = vaba(), e = t / 1000; taevas(t, ['#080b26', '#171a48', '#4a3a74']); if (!A) return; const kor = s => paik(s, A0, m)[1], y0 = kor(1), k = m ? 11 : 14, h = m ? 7 : 12;
  // Metsa piir ja kõrguse jooned
  taida('#0c1030', () => { c.moveTo(0, H); c.lineTo(0, y0); for (let x = 0; x <= W; x += h) { c.lineTo(x + 3, y0 - (m ? 7 : 13) * (1 + .6 * Math.sin(x * .7) + .5 * Math.sin(x * .023 + 1))); c.lineTo(x + h, y0 + 2); } c.lineTo(W, H); });
  for (const s of [1e3, 1e4, 1e5]) { const y = kor(s); c.strokeStyle = s === PIIR ? 'rgba(255,154,92,.8)' : 'rgba(223,230,245,.16)'; c.lineWidth = s === PIIR ? 1.6 : 1; c.setLineDash(s === PIIR ? [7, 6] : [3, 7]); c.beginPath(); c.moveTo(r.x, y); c.lineTo(r.x + r.w, y); c.stroke(); c.setLineDash([]); }
  for (let a = A0; a <= A1; a += m ? 4 : 2) kiri(String(a), piir(r.x + 14, r.x + r.w - 14, paik(1, a, m)[0]), y0 + (m ? 17 : 26), m ? 11 : 14, '#c3cdea', 600); kiri('end of signature collection', r.x + r.w / 2, y0 + (m ? 32 : 48), m ? 11 : 14, '#c3cdea', 600);
  for (const [s, a] of MUU) { if (!a) continue; const [x, y] = paik(s, a, m); ketas(x, y, m ? 1.1 : 1.7, teema === '' ? 'rgba(255,205,150,.5)' : 'rgba(195,205,234,.22)'); }
  for (let i = A.length - 1; i >= 0; i--) { const q = A[i]; if (q === on) continue; const sees = teema === '' || q.k === +teema, [x, y] = paik(q.s, q.a, m); latern(x + Math.sin(e * .5 + i) * 2, y + Math.sin(e * .7 + i * 2) * 2.4, (m ? 3.6 : 6.5) * (1 + .6 * Math.log10(q.s / 1000)), sees ? '#f79a52' : '#4b548f', sees ? .82 : .45); }
  const [x, y] = paik(on.s, on.a, m), y1 = kor(PIIR), o = { k, p: 600, j: 'left', s: '#0b0f2d' }; latern(x, y, m ? 10 : 18, '#ffc27a', 1, true); silt(m ? '1,000 signatures: must be discussed' : '1,000 signatures: a Riigikogu committee must discuss it', r.x + (m ? 4 : 8), y1 + k + 5, { ...o, v: '#ffb27c' }); silt(nf(1e4), r.x + (m ? 4 : 8), kor(1e4) - 5, { ...o, v: '#c3cdea' }); silt(m ? nf(1e5) : '100,000 signatures', r.x + (m ? 4 : 8), kor(1e5) - (m ? 4 : 6), { ...o, v: '#c3cdea' });
  // Valitud algatuse kast laterna kõrval seal, kus see katab kõige vähem laternaid
  const f = m ? 12 : 15, R = ridadeks(nimi(on), f, m ? Math.min(170, r.w * .46) : 290), k2 = m ? 17 : 24, bw = Math.max(...R.map(s => laius(s, f, 600)), laius(nf(on.s), k2, 800)) + (m ? 20 : 28), bh = R.length * (f + 4) + (m ? 32 : 44), eemal = m ? 18 : 30, x0 = r.x + (m ? 60 : 120), ylal = m ? r.y + 2 : 14, P = A.map(q => paik(q.s, q.a, m)), katab = (a, b) => P.filter(([u, v]) => u > a - 6 && u < a + bw + 6 && v > b - 8 && v < b + bh + 8).length;
  const [[bx, by]] = [[eemal, -bh / 2], [-bw - eemal, -bh / 2], [eemal, 12 - bh], [-bw - eemal, 12 - bh], [eemal, -12], [-bw - eemal, -12], [-bw / 2, -bh - eemal], [-bw / 2, eemal]].map(([a, b]) => [piir(x0, Math.max(x0, r.x + r.w - bw), x + a), piir(ylal, Math.max(ylal, y1 - bh - 6), y + b)]).map(([a, b]) => [a, b, katab(a, b) + (x > a - 8 && x < a + bw + 8 && y > b - 8 && y < b + bh + 8 ? 99 : 0)]).sort((a, b) => a[2] - b[2]), tx = bx + (m ? 10 : 14);
  kast(bx, by, bw, bh, 12, 'rgba(16,22,58,.92)'); c.strokeStyle = 'rgba(223,230,245,.22)'; c.lineWidth = 1; c.stroke(); R.forEach((s, i) => silt(s, tx, by + (m ? 18 : 23) + i * (f + 4), { k: f, p: 600, j: 'left', v: '#dfe6f5', l: 0 })); silt(nf(on.s), tx, by + bh - (m ? 9 : 13), { k: k2, p: 800, j: 'left', v: '#ff9a5c', l: 0 });
}
(async () => {
  $('info').innerHTML = '<p class="ootab">Loading initiatives …</p>'; let a; try { a = await andmed('rahvaalgatus'); } catch (e) { return viga($('info'), e); }
  A = a.read.map(([s, k, a, f, kood, t, oma, omaEn, tEn], i) => ({ i, s, k, a, f, kood, t: en && tEn || t, oma: en ? omaEn : oma })); MUU = a.vahem; KOKKU = A.length + MUU.length; A1 = Math.ceil(Math.max(...A.map(q => q.a), ...MUU.map(q => q[1]))); on = A[0];
  const vali = q => { if (q) { on = q; naita(); } }; L = lava(joonista, { klops: (x, y) => { let see, d = MOB() ? 22 : 30; for (const q of valitud()) { const [a, b] = paik(q.s, q.a), z = Math.hypot(a - x, b - y); if (z < d) { d = z; see = q; } } vali(see); } }); L.osutab(true);
  ajalugu.lisa.k = [() => on && `${on.a}-${on.s}`, v => vali(A.find(q => `${q.a}-${q.s}` === v))]; $('info').onclick = e => { const b = e.target.closest('[data-v], [data-k]'); if (!b) return; if (b.dataset.k) return vali(A[b.dataset.k]); teema = b.dataset.v; vali(valitud()[0]); }; naita();
})();
