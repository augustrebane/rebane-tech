// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Erakondade tulud ja kulud mündivirnadena. Fail erakonnaraha.json (tooriistad/avaandmed/valimine.py): erakonnad tähestiku järjekorras; rida on [aasta, { erakonna number: [[riigitoetus, rahalised annetused, liikmemaksud, tulu varalt, laenud, mitterahalised annetused], [tööjõud, majandamine, reklaam, üritused, muu]] }]
let D, R, i, vaade = 't', kes = '', L, riba, MX, moodu; const nait = {};
/** Rühmad: [nimi, milliste veergude summa, lühike nimi pildil]. */
const RYHM = { t: [['State funding', [0], 'state'], ['Donations', [1, 5], 'donations'], ['Loans', [4], 'loans'], ['Membership fees', [2], 'members'], ['Income from own assets', [3], 'own assets']], k: [['Advertising', [2], 'adverts'], ['Wages and payroll taxes', [0], 'wages'], ['Office and running costs', [1], 'office'], ['Events', [3], 'events'], ['Other political activity', [4], 'other']] };
const summa = V => V.reduce((a, b) => a + b, 0), raha = v => v >= 1e6 ? `€${k1(v / 1e6)} million` : `€${nf(v >= 1e4 ? Math.round(v / 1e3) * 1e3 : v)}`, lyhike = v => v >= 1e6 ? `€${k1(v / 1e6)}m` : v >= 1e4 ? `€${nf(v / 1e3)}k` : `€${nf(v)}`;
/** Viie rühma summad aastal `j`: ühe erakonna või kõigi kohta kokku. */
const arvud = (j = i, o = vaade, e = kes) => { const Z = R[j][1], Q = e === '' ? Object.values(Z) : Z[e] ? [Z[e]] : []; return RYHM[o].map(([, V]) => summa(Q.map(q => summa(V.map(k => q[o === 't' ? 0 : 1][k]))))); };
const nimi = () => kes === '' ? 'All parties together' : D.erakonnad[kes];
function tekstid(j) {
  const y = R[j][0], s = summa(arvud(j)), T = vaade === 't'; return [s ? `${kes === '' ? T ? 'Party income' : 'Party spending' : T ? 'Income' : 'Spending'} was ${raha(s)} in ${y}` : 'No data', `${nimi()}. ${!s ? `The ${y} reports show no ${T ? 'income' : 'spending'} for a party of this name.` : y % 4 === 3 ? `${y} was a parliamentary election year.` : `Reports for ${y}.`}`];
}
function naita() {
  const T = vaade === 't', V = arvud(), s = summa(V), y = R[i][0], A = R.map((_, j) => summa(arvud(j))); [$('pealkiri').textContent, $('alapealkiri').textContent] = tekstid(i);
  sisuks(`${valik('v', [['t', 'Income'], ['k', 'Spending']], vaade, 'Income or spending')}<div class="tahereas"><label class="ametivalik">Party<select id="erakond"><option value="">All parties together</option>${Lemmikud.ette(D.erakonnad.map((n, j) => [n, j]), q => q[0]).map(([n, j]) => `<option value="${j}"${String(j) === kes ? ' selected' : ''}>${Lemmikud.on(n) ? '★ ' : ''}${esc(n)}</option>`).join('')}</select></label>${kes === '' ? '' : Lemmikud.nupp(D.erakonnad[kes])}</div>
    <h2>${T ? 'Where did the money come from?' : 'What was the money spent on?'} <small>In ${y}</small></h2>${faktid(RYHM[vaade].map(([n], j) => [n, s ? lyhike(V[j]) : '–']))}<h2>${T ? 'Income' : 'Spending'} by year <small>${esc(nimi())}, € million</small></h2>${tulbaread(R.map(([y], j) => [A[j], String(y), A[j] ? A[j] < 5e4 ? '< 0.1' : kymnendik(A[j] / 1e6) : '–', j]), 'i', i, Math.max(...A) || 1)}${T ? '<p class="mut">The official reports also count loans as income, although they must be repaid. Donations include goods and services.</p>' : ''}`);
  L?.nimi(`Five stacks of coins: ${RYHM[vaade].map(([n], j) => `${n} ${s ? lyhike(V[j]) : '–'}`).join(', ')}. ${nimi()}, ${y}.`); L?.uuesti();
}

/* Joonis */
function joonista(t) {
  const m = MOB(), r = vaba(), V = arvud(), yks = kes === '' ? 1e5 : 25e3, w = r.w / 5, S = Math.min(w * .36, m ? 30 : 74), e = S * .3, b = r.y + r.h - (m ? 34 : 64), h = b - r.y - (m ? 66 : 104) - e, th = h / ((kes === '' ? MX[0] : MX[1]) / yks + .5); taevas(t, ['#0a0e2b', '#1a1f52', '#4a3463']);
  const g = c.createLinearGradient(0, b - 20, 0, H); g.addColorStop(0, '#6b4436'); g.addColorStop(1, '#2c1d33'); c.fillStyle = g; c.fillRect(0, b - e * 1.4, W, H); c.fillStyle = 'rgba(255,220,180,.18)'; c.fillRect(0, b - e * 1.4, W, m ? 2 : 3); hele(r.x + r.w / 2, b - h * .4, r.w * .6, '#ffc27a', .13);
  V.forEach((v, k) => {
    const siht = v / yks, n = lahene(nait, 'v' + k, siht, .14), x = r.x + w * (k + .5), N = Math.ceil(n - .001); if (Math.abs(n - siht) > .01) L.uuesti(); c.fillStyle = 'rgba(10,8,30,.35)'; c.beginPath(); c.ellipse(x + S * .12, b + e * .2, S * 1.1, e * 1.15, 0, 0, 7); c.fill();
    for (let j = 0; j < N; j++) {
      const q = Math.min(1, n - j) * th, y = b - j * th, X = x + ((k * 5 + j * 11) % 7 - 3) * (m ? .25 : .6); c.fillStyle = '#b9762a'; c.beginPath(); c.ellipse(X, y, S, e, 0, 0, Math.PI); c.lineTo(X - S, y - q); c.ellipse(X, y - q, S, e, 0, Math.PI, 0, true); c.fill(); c.fillStyle = j === N - 1 ? '#ffd57f' : j % 2 ? '#f0b650' : '#e6a840'; c.beginPath(); c.ellipse(X, y - q, S, e, 0, 0, 7); c.fill();
      if (th > 4.5) { c.strokeStyle = 'rgba(120,70,20,.45)'; c.lineWidth = .7; c.beginPath(); c.ellipse(X, y, S, e, 0, 0, Math.PI); c.stroke(); } if (j < N - 1) continue;
      c.strokeStyle = '#c98d33'; c.lineWidth = m ? 1 : 2; c.beginPath(); c.ellipse(X, y - q, S * .78, e * .76, 0, 0, 7); c.stroke(); c.save(); c.translate(X, y - q); c.scale(1, .42); kiri('€', 0, S * .34, S * .98, '#a8691c', 800); c.restore();
    }
    const Y = b - n * th - e - (m ? 6 : 12), miljon = v >= 1e6; silt(!v ? '0' : m && miljon ? k1(v / 1e6) : lyhike(v), x, Y, { k: m ? 14 : 24, p: 800 }); if (m && miljon) silt('€ million', x, Y - 15, { k: 11.5, p: 600, v: '#d5def8' }); kiri(RYHM[vaade][k][2], x, b + e + (m ? 17 : 32), m ? 12.5 : 19, '#fff', 700);
  });
  silt(`One coin is €${nf(yks)}`, r.x + r.w / 2, r.y + (m ? 12 : 20), { k: m ? 12.5 : 17, p: 600, v: '#dfe6f5' });
}
(async () => {
  $('info').innerHTML = '<p class="ootab">Loading …</p>'; try { D = await andmed('erakonnaraha'); } catch (e) { return viga($('info'), e); }
  R = D.read; i = R.length - 1; const J = R.map((_, j) => j), E = D.erakonnad.map((_, j) => String(j)); MX = [Math.max(...J.flatMap(j => ['t', 'k'].flatMap(o => arvud(j, o, '')))), Math.max(...J.flatMap(j => ['t', 'k'].flatMap(o => E.flatMap(e => arvud(j, o, e)))))];
  L = lava(joonista); riba = ajariba({ min: 0, max: i, v: i, nimi: 'Year', tekst: v => String(R[v][0]), margid: J.filter(j => !j || j === i || R[j][0] % 4 === 3).map(j => [j, String(R[j][0])]), mangi: 1.1, muutus: v => { i = v; naita(); } });
  $('info').onclick = e => { const b = e.target.closest('[data-v], [data-i]'); if (!b) return; if (b.dataset.i) return riba.sea(+b.dataset.i); vaade = b.dataset.v; moodu(); naita(); }; $('info').addEventListener('change', e => { if (e.target.id === 'erakond') { kes = e.target.value; moodu(); naita(); } }); Lemmikud.kuula(naita); naita(); moodu = pysikorgus(() => J.map(tekstid));
})();
