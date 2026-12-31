// Vähi sõeluuringud: kelle kord oli ja kui paljud käisid. Fail soeluuring.json (terviseportaal ja Tervise Arengu Instituut; tooriistad/avaandmed/tervishoid.py)
let U, AASTA, MIN, MAX, synd = 1966, sugu = 'n', uuring = 'rind', L;
const NIMI = { rind: ['Rinnavähk', 'Rinnavähi uuringul', '#ff8fb8'], kael: ['Emakakaelavähk', 'Emakakaelavähi uuringul', '#c9a4ff'], sool: ['Soolevähk', 'Soolevähi uuringul', '#ffcf6b'] }, NR = Object.keys(NIMI), pr = v => `${komaga(v)}%`;
const sobib = k => sugu === 'n' || k === 'sool', kord = k => sobib(k) && U[k].S.includes(synd), voti = k => k === 'sool' ? sugu : 'k', riik = k => U[k].O[voti(k)].find(r => r[0] === 'Eesti')[1];
function naita() {
  const nyyd = new Date().getFullYear() === AASTA, A = NR.filter(kord), n = A.length, kes = sugu === 'n' ? 'naised' : 'mehed'; if (!sobib(uuring)) uuring = 'sool'; const q = U[uuring];
  $('pealkiri').textContent = `${synd}. aastal sündinud ${kes} ${n ? `${nyyd ? 'kutsutakse' : 'kutsuti'} ${['', 'ühele uuringule', 'kahele uuringule', 'kolmele uuringule'][n]}` : nyyd ? 'ei ole tänavu nimekirjas' : 'ei olnud nimekirjas'}`;
  $('alapealkiri').textContent = `Nii ${nyyd ? 'on' : 'oli'} see ${AASTA}. aastal.${n ? '' : ' Kord võib tulla mõnel teisel aastal.'}${nyyd ? '' : ` ${AASTA + 1}. aasta nimekirja meil veel ei ole.`}`;
  $('info').innerHTML = `<div class="kiibid" role="group" aria-label="Sugu">${[['n', 'Naine'], ['m', 'Mees']].map(([k, t]) => `<button type="button" data-s="${k}" aria-pressed="${k === sugu}">${t}</button>`).join('')}</div>${n ? faktid(A.map(k => [NIMI[k][0], nyyd ? 'on sinu kord' : 'oli sinu kord'])) : ''}<h2>Kui paljud käisid uuringul ${q.H}. aastal?</h2>${sugu === 'n' ? `<div class="kiibid" role="group" aria-label="Uuring">${NR.map(k => `<button type="button" data-u="${k}" aria-pressed="${k === uuring}">${NIMI[k][0]}</button>`).join('')}</div>` : ''}<p>${NIMI[uuring][1]} käis ${pr(riik(uuring))} nendest ${sugu === 'n' ? 'naistest' : 'meestest'}, kelle kord oli.</p><div id="graafik"></div><h2>Uuringul käinute osa maakondades</h2><ul class="maakonnad jaamad tervisread seisab">${q.O[voti(uuring)].filter(r => / maakond$/.test(r[0])).sort((a, b) => b[1] - a[1]).map(([m, v]) => `<li><span>${MAAKOND[m.replace(' maakond', '')]}</span><i style="--p:${v}%"></i><b>${pr(v)}</b></li>`).join('')}</ul>`;
  aastagraaf($('graafik'), { algus: q.R[0], V: q.R[1], nimi: `${NIMI[uuring][1]} käinute osa aastate kaupa`, loe: v => uuring === 'sool' ? `${pr(v)} naistest ja meestest kokku` : pr(v) });
  L?.nimi(`Sünniaastad, mis olid ${AASTA}. aastal nimekirjas. ${NR.map(k => `${NIMI[k][0]}: ${U[k].S.join(', ')}`).join('. ')}`); L?.uuesti();
}
const jaotus = () => { const r = vaba(), va = MOB() ? 14 : 40; return { r, x0: r.x + va, w: r.w - va * 2 }; };
function joonista(t) {
  const G = c.createLinearGradient(0, 0, W, H); G.addColorStop(0, '#0f1238'); G.addColorStop(.6, '#3a2358'); G.addColorStop(1, '#7a3560'); c.fillStyle = G; c.fillRect(0, 0, W, H); if (!U) return;
  const { r, x0, w } = jaotus(), mob = MOB(), xx = a => x0 + w * (a - MIN) / (MAX - MIN), rh = (r.h - (mob ? 46 : 110)) / 3, y0 = r.y + (mob ? 34 : 60), X0 = xx(synd), V = c.createLinearGradient(0, r.y, 0, r.y + r.h); V.addColorStop(0, 'rgba(255,255,255,0)'); V.addColorStop(.3, 'rgba(255,255,255,.6)'); V.addColorStop(1, 'rgba(255,255,255,.1)'); c.fillStyle = V; c.fillRect(X0 - 1.5, r.y + (mob ? 20 : 34), 3, r.h - (mob ? 36 : 70));
  NR.forEach((k, i) => {
    const y = y0 + rh * (i + .56), S = U[k].S, ei = !sobib(k), v = NIMI[k][2]; c.globalAlpha = ei ? .35 : 1; kast(x0 - 6, y - 2, w + 12, 4, 2, 'rgba(255,255,255,.13)'); silt(NIMI[k][0] + (ei ? ' (ainult naised)' : ''), x0 - 4, y - (mob ? 18 : 38), { k: mob ? 14 : 22, p: 800, j: 'left', s: 'rgba(20,14,50,.5)' });
    for (const a of S) { const x = xx(a), on = a === synd && !ei, q = on ? mob ? 10 : 19 : mob ? 4.6 : 9; if (on) hele(x, y, q * 3 + Math.sin(t / 500) * 3, v, .8); c.fillStyle = on ? '#fff' : v; c.beginPath(); c.arc(x, y, q, 0, 7); c.fill(); if (on) { c.strokeStyle = '#5a2050'; c.lineWidth = q * .24; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(x - q * .42, y + q * .02); c.lineTo(x - q * .1, y + q * .34); c.lineTo(x + q * .44, y - q * .32); c.stroke(); } c.globalAlpha = ei ? .35 : 1; }
    if (!mob) for (const a of [S[0], S.at(-1)]) if (Math.abs(a - synd) > 2) silt(a, xx(a), y + 34, { k: 14, p: 600, v: '#e8d8f4', s: 'rgba(20,14,50,.4)', l: 3 }); c.globalAlpha = 1;
  }); silt(synd, piir(r.x + 34, r.x + r.w - 34, X0), r.y + (mob ? 16 : 28), { k: mob ? 22 : 38, p: 800, s: 'rgba(20,14,50,.6)' });
}
(async () => {
  $('info').innerHTML = '<p class="ootab">Laen andmeid …</p>'; let a; try { a = await andmed('soeluuring'); } catch (e) { return viga($('info'), e); }
  U = Object.fromEntries(a.read.map(([k, aasta, S, O, h, R]) => [k, { aasta, S, O, H: h, R }])); AASTA = a.read[0][1]; const K = a.read.flatMap(r => r[2]); MIN = Math.min(...K) - 2; MAX = Math.max(...K) + 2;
  const riba = ajariba({ min: MIN, max: MAX, v: synd, nimi: 'Sünniaasta', tekst: v => `${v}`, margid: [1950, 1960, 1970, 1980, 1990].filter(v => v >= MIN && v <= MAX).map(v => [v, `${v}`]), muutus: v => { synd = v; naita(); } });
  L = lava(joonista, { klops: x => { const { x0, w } = jaotus(); riba.sea(piir(MIN, MAX, Math.round(MIN + (x - x0) / w * (MAX - MIN)))); } }); L.osutab(true); naita();
  $('info').onclick = e => { const b = e.target.closest('button'); if (!b) return; const { s, u } = b.dataset; if (s) sugu = s; else uuring = u; naita(); $('info').querySelector(s ? `[data-s="${s}"]` : `[data-u="${u}"]`).focus({ preventScroll: true }); };
})();
