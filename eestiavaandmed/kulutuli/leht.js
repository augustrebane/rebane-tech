// Metsa- ja maastikutulekahjud kuude kaupa: iga leek on 20 × 20 km ruut. Fail kulutuli.json (tooriistad/avaandmed/turva.py): read [vald, pindala, 12 kuud], ruudud [x, y, 12 kuud], aastad 12 kuud
let D, A1, R, KUUS, KOKKU, TIPP, SUURIM, kuu = 3, on, naide = true, L, riba, varv; const nait = {};
const KUU = ['jaanuar', 'veebruar', 'märts', 'aprill', 'mai', 'juuni', 'juuli', 'august', 'september', 'oktoober', 'november', 'detsember'], KUU_S = ['jaanuaris', 'veebruaris', 'märtsis', 'aprillis', 'mais', 'juunis', 'juulis', 'augustis', 'septembris', 'oktoobris', 'novembris', 'detsembris'];
const MAAVARV = ['#c9d6ea', '#c9d6ea', '#c9ab66', '#dcb552', '#8fb757', '#5d9f51', '#5a9a4b', '#7d9d4a', '#a8994a', '#b67f43', '#80706a', '#b7c4dc'], vallas = n => n === 'Tallinn' ? 'Tallinnas' : n.replace(/ vald$/, ' vallas').replace(/ linn$/, ' linnas');
/** Mitmel aastal on see kuu andmetes olemas: pooleli aasta tulevasi kuid ei loe. */
const aastaid = k => D.aastad.length - (k > +D.kuni.slice(5, 7) - 1 ? 1 : 0);
function naita() {
  const [n, pind, ...V] = R[on], S = summa(V), o = V.indexOf(Math.max(...V)), osa = KUUS[kuu] / KOKKU * 100, [p, pn] = D.tipp;
  $('pealkiri').textContent = `${suurt(KUU_S[kuu])} on ${aastaid(kuu)} aastaga olnud ${nf(KUUS[kuu])} metsa- ja maastikutulekahju`;
  $('alapealkiri').textContent = `${kuu === TIPP ? `${suurt(KUU[TIPP])} on kõige ohtlikum kuu: siis algab ${Math.round(osa)}% aasta metsa- ja maastikutulekahjudest.` : `See on ${osa < 1 ? 'alla 1%' : `${Math.round(osa)}%`} aasta tulekahjudest. Kõige rohkem on neid ${KUU_S[TIPP]}: ${nf(KUUS[TIPP])}.`} ${naide ? 'Näiteks ' : ''}${vallas(n)} oli ${KUU_S[kuu]} ${V[kuu] ? `kokku ${nf(V[kuu])}` : 'null'}.${naide ? ' Oma linna või valla saad valida kaardilt.' : ''}`;
  sisuks(`<label class="ametivalik">Vali linn või vald, siit või kaardilt<select id="vald">${R.map((q, i) => `<option value="${i}"${i === on ? ' selected' : ''}>${q[0]}</option>`).join('')}</select></label><h2>${n}, ${D.algus}–${A1}</h2>${faktid([['Tulekahjusid kokku', nf(S)], ['Kõige rohkem', S ? KUU_S[o] : '–'], ['Tulekahjusid 100 ruutkilomeetri kohta', k1(S / pind * 100)]])}<h2>Tulekahjusid aastas, kogu Eesti</h2><div id="aastad"></div><p>Kõige hullem päev oli ${kp(p)}: ${pn} tulekahju.</p><h2>Päästeamet tuletab meelde</h2><p>Kulu põletamine on Eestis aastaringselt keelatud. Tulekahju nähes helista 112.</p><p class="mut">Mida suurem leek, seda rohkem on selles 20 × 20 km ruudus sel kuul olnud tulekahjusid, ${D.algus}–${A1} kokku. ${A1}. aasta on ${kp(D.kuni)} seisuga.</p>`);
  aastagraaf($('aastad'), { algus: D.algus, V: D.aastad.map(summa), nimi: 'Metsa- ja maastikutulekahjud aastate kaupa', loe: v => `${nf(v)} tulekahju` });
  L?.nimi(`Eesti kaart, leegid näitavad tulekahjude kohti. ${$('pealkiri').textContent}.`); L?.uuesti();
}
function joonista(t) {
  joonistaPind(); if (!D || !VALD.length) return; const m = MOB(), v = VALD[on], r = vaba(), a = kilomeeter() * 20; varv = !varv || rahulik.matches ? MAAVARV[kuu] : segu(varv, MAAVARV[kuu], .12); const maa = segu(varv, '#151a3f', .42);
  vahele('maa', maa + on, () => { c.fillStyle = 'rgba(11,15,45,.35)'; c.fillRect(0, 0, W, H); kaardil(() => { c.fillStyle = c.strokeStyle = maa; c.lineWidth = px(1.2); for (const g of MKUJU) { c.fill(g.tee); c.stroke(g.tee); } c.strokeStyle = 'rgba(11,15,45,.3)'; c.lineWidth = px(m ? .5 : .8); for (const q of VALD) c.stroke(q.tee); c.fillStyle = 'rgba(255,255,255,.16)'; c.fill(v.tee); c.strokeStyle = '#fff'; c.lineJoin = 'round'; c.lineWidth = px(2); c.stroke(v.tee); }); });
  for (const q of D.ruudud) { const k = q[0] + '|' + q[1], n = lahene(nait, k, q[2 + kuu]); if (n < .6) continue; const [x, y0] = punktiks(...q.koht), y = y0 + a * .42, h = a * (.3 + 1.45 * Math.sqrt(n / SUURIM)); if (x < -a || x > W + a || y < 0 || y - h > H) continue; hele(x, y - h * .35, h * .8, '#ff8f32', .32); leek(x, y, h, t / 1000, .95); }
  const x = PIND.x + v.x * PIND.s, y = PIND.y + v.y * PIND.s; KATE = []; hoia(on, x, y); arvusilt(v.n, nf(R[on][2 + kuu]), x, y - a * .5);
  const k = m ? 20 : 44, X = r.x + (m ? 4 : 10), Y = r.y + k * (m ? 1 : 1.1), t2 = `${nf(KUUS[kuu])} tulekahju`; if (SUUM.z === 1) { silt(suurt(KUU[kuu]), X, Y, { k, p: 800, j: 'left', s: '#0b0f2d' }); silt(t2, X, Y + k * .85, { k: k * .62, j: 'left', s: '#0b0f2d', v: '#ffc79c' }); KATE.push([X, Y - k, X + laius(suurt(KUU[kuu]), k, 800), Y + k]); } linnad(v.n); vallanimed(v.n);
}
(async () => {
  $('info').innerHTML = '<p class="ootab">Laen andmeid …</p>'; let a; try { [a] = await Promise.all([andmed('kulutuli'), laeVallad()]); } catch (e) { return viga($('info'), e); }
  const N = new Map(a.read.map(q => [q[0], q])); R = VALD.map(v => N.get(v.n)); if (R.some(q => !q)) return viga($('info'), Error('vallad')); D = a; A1 = a.algus + a.aastad.length - 1; KUUS = KUU.map((_, k) => summa(a.aastad.map(q => q[k]))); KOKKU = summa(KUUS); kuu = TIPP = KUUS.indexOf(Math.max(...KUUS));
  SUURIM = Math.max(...a.ruudud.map(q => Math.max(...q.slice(2)))); for (const q of a.ruudud) q.koht = LEST.ll((q[0] + .5) * 2e4, (q[1] + .5) * 2e4); on = VALD.findIndex(v => v.n === 'Viljandi vald');
  const sea = i => { on = i; naide = false; naita(); }; L = lava(joonista, { klops: (x, y) => { const v = valdSiin(x, y); if (v) sea(VALD.indexOf(v)); } }); L.C.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') L.osutab(!!valdSiin(e.clientX, e.clientY)); });
  riba = ajariba({ min: 0, max: 11, v: kuu, nimi: 'Kuu', tekst: v => KUU[v], margid: [0, 3, 6, 11].map(i => [i, KUU[i]]), mangi: 1.2, puhkab: kuu, tulbad: () => KUUS.map(n => n / KUUS[TIPP]), muutus: v => { kuu = v; naita(); } });
  $('info').addEventListener('change', e => { if (e.target.id === 'vald') sea(+e.target.value); }); naita(); laePind(() => L.uuesti());
})();
