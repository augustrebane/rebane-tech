// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Kuidas hääletas iga linn ja vald: üks täpp on kindel arv hääli, ühe koha täpid on ringis koos. Fail valimised.json (tooriistad/avaandmed/riik.py): [linn või vald, ringi x, ringi y, hääled Riigikogu valimistel, hääled Euroopa Parlamendi valimistel]
let D, R, mis = 'rk', on = -1, esile = -1, siin, L, vali;      // on: valitud linn või vald, esile: erakond, mille hääled on ainsana värvilised
/** Erakonnad andmefaili järjekorras; lühike nimi on joonise sildi jaoks. */
const NIMI = ['Reformierakond', 'EKRE', 'Keskerakond', 'Eesti 200', 'Sotsiaaldemokraadid', 'Isamaa', 'Vasakliit', 'Parempoolsed', 'Rohelised', 'KOOS', 'Independent candidates'], LYHI = i => i === 4 ? 'SDE' : NIMI[i], sai = i => [4, 7, 8, 10].includes(i) ? 'said' : 'sai';
const VARV = ['#ffd83d', '#3f78e6', '#22a35c', '#2cbcbc', '#f0505c', '#7fd0ff', '#b5487c', '#ff9a3c', '#9fdc58', '#b49af0', '#a3abcd'], UKSIK = 10;
const VALIMINE = { rk: { nupp: 'Riigikogu 2023', y: 2023, millal: 'Election to the Riigikogu, the parliament of Estonia, in 2023' }, ep: { nupp: 'European Parliament 2024', y: 2024, millal: 'European Parliament election in 2024' } };
const kus = n => n, suurelt = s => s[0].toUpperCase() + s.slice(1);
const summa = V => V.reduce((a, b) => a + b, 0), osa = (V, i) => `${kymnendik(V[i] / summa(V) * 100)}%`, haaled = i => i < 0 ? D[mis][1] : R[i][mis === 'rk' ? 3 : 4];
/** Külastaja lemmikud ees, teised erakonnad tähestiku järgi, üksikkandidaadid lõpus. */
const jarjest = V => Lemmikud.ette(V.map((_, i) => i).filter(i => V[i]).sort((a, b) => (a === UKSIK) - (b === UKSIK) || NIMI[a].localeCompare(NIMI[b], 'et')), i => NIMI[i]);
function naita() {
  const V = haaled(on), J = jarjest(V), koht = on < 0 ? 'Estonia' : suurelt(kus(R[on][0])), { millal, y } = VALIMINE[mis], ilma = summa(D[mis][1]) - R.reduce((s, q) => s + summa(q[mis === 'rk' ? 3 : 4]), 0); if (!V[esile]) esile = -1;
  $('pealkiri').textContent = esile < 0 ? `How ${koht} voted in ${y}` : `${NIMI[esile]} won ${osa(V, esile)} of the votes in ${koht} in ${y}`; $('alapealkiri').textContent = `${millal}. ${nf(summa(V))} valid votes in total.`;
  sisuks(`${on < 0 ? '' : `${tagasiNool('All of Estonia')}${Minu.nupp('k', R[on][0])}`}${valik('v', Object.entries(VALIMINE).map(([k, q]) => [k, q.nupp]), mis, 'Which election', true)}<h2>How ${on < 0 ? 'Estonia' : R[on][0]} voted <small>Share of valid votes</small></h2>${tulbaread(J.map(i => [V[i], `<em style="--c:${VARV[i]}"></em>${NIMI[i].replace(/(\S)(erakond|demokraadid|kandidaadid)/, '$1&shy;$2')}`, osa(V, i), i]), 'p', esile)}
    <p class="mut">Tap a party and the map shows only its votes. Starred parties come first, the others are in alphabetical order.</p>${on < 0 ? `<p class="mut">The figures for Estonia also include ${nf(ilma)} votes that are not recorded under any municipality, for example votes cast abroad.</p>` : R[on][0] === 'Jõhvi vald' ? '<p class="mut">The votes of Jõhvi vald and Toila vald are combined here.</p>' : ''}${siin ? `<h2 class="veel">More about this place</h2><div class="lingid">${siia(siin, ['kodu', 'bussiga', 'koolitee'])}</div>` : ''}`); Lemmikud.tahed($('info').querySelectorAll('[data-p]'), b => +b.dataset.p === UKSIK ? '' : NIMI[+b.dataset.p]);
  L?.nimi(`Map of Estonia; each dot is a set number of votes and its colour is a party. ${$('pealkiri').textContent}.`); L?.uuesti();
}
/* Joonis */
const LINNAD = ['Tallinn', 'Tartu linn', 'Pärnu linn', 'Narva linn', 'Saaremaa vald', 'Viljandi linn', 'Võru linn', 'Rakvere linn'], KULD = 2.399963;
/** Ringi raadius lõuendil: 100 häält on kaardil 1,21 ruutkilomeetrit. */
const raadius = i => 1.1 * kilomeeter() * Math.sqrt(summa(haaled(i)) / 100 / Math.PI);
/** Mitusada häält on üks täpp: kui kaarti suurendada, siis vähem. */
const tapis = () => [1, 2, 3, 5].find(q => 1.1 * kilomeeter() * Math.sqrt(q) >= (MOB() ? 2.1 : 2.5)) || 5;
function tapid() {
  const m = MOB(), q = tapis(), d = 1.1 * kilomeeter() * Math.sqrt(q / Math.PI);
  R.forEach((r, i) => {
    const V = haaled(i), s = summa(V), [x, y] = lestis(r[1], r[2]), a = raadius(i); if (x < -a || y < -a || x > W + a || y > H + a) return; const n = Math.max(1, Math.round(s / 100 / q)), J = V.map((_, j) => j).sort((a, b) => V[b] - V[a]); let k = 0, z = 0;
    const kuni = J.map(p => (z += V[p], Math.round(z / s * n))), P = Array.from({ length: n }, (_, u) => [u * KULD % (2 * Math.PI), d * Math.sqrt(u + .5)]).sort((a, b) => a[0] - b[0]); c.globalAlpha = on < 0 || on === i ? 1 : esile < 0 ? .62 : .85;
    P.forEach(([nurk, h], u) => { while (u >= kuni[k] && k < UKSIK) k++; const p = J[k]; c.fillStyle = esile < 0 || esile === p ? VARV[p] : '#5a66ab'; c.beginPath(); c.arc(x + Math.sin(nurk) * h, y - Math.cos(nurk) * h, d * (m ? .92 : .84), 0, 7); c.fill(); }); c.globalAlpha = 1;
  });
}
function joonista() {
  const m = MOB(); sihi(eestiRaam(m ? 24 : 30)); PIND.eesti = [...SIHT]; joonistaPind(); if (!R) return;
  vahele('haaled', [mis, on, esile].join(), () => { kaardil(() => { c.globalAlpha = .86; for (const [i, v] of VALD.entries()) { c.fillStyle = i === on ? '#36428a' : '#171d49'; c.fill(v.tee); } c.globalAlpha = 1; c.strokeStyle = '#313a78'; c.lineWidth = px(.8); for (const v of VALD) c.stroke(v.tee); }); tapid(); });
  KATE = []; if (on >= 0) {
    const V = haaled(on), [x, y] = lestis(R[on][1], R[on][2]), a = raadius(on), h = m ? 46 : 57, yla = y - a - h - 10; hoia(on, x, y); c.strokeStyle = '#fff'; c.lineWidth = 2; c.beginPath(); c.arc(x, y, a + 4, 0, 7); c.stroke();     if (x > vasakult() - 30 && x < W + 30 && y > 0 && y < H) { const [X, Y, w, k] = margis(x, yla < vaba().y ? y + a + 12 : yla, R[on][0], esile < 0 ? `${nf(summa(V))} votes` : `${LYHI(esile)} ${osa(V, esile)}`, { k2: m ? 14 : 19, v: '#fff' }); KATE.push([X, Y, X + w, Y + k], [x - a, y - a, x + a, y + a]); }
  } else { hoia(-1, 0, 0); for (const n of m ? LINNAD.slice(0, 4) : LINNAD) { const i = R.findIndex(q => q[0] === n), [x, y] = lestis(R[i][1], R[i][2]), a = raadius(i), k = m ? 12 : 15, t = n.replace(/ (linn|vald)$/, ''); pisisilt(t, n === 'Tartu linn' ? x - a - laius(t, k) / 2 - 7 : servas(x, laius(t, k) / 2 + 6), n === 'Tartu linn' ? y + k / 3 : n === 'Tallinn' || n === 'Narva linn' ? y - a - 7 : y + a + k + 3, { k, v: '#dfe6f5', s: '#0b0f2d' }); } }
  if (SUUM.z >= 2) vallanimed(on < 0 ? '' : R[on][0], 1.2); const t = `1 dot = ${tapis() * 100} votes`, k = m ? 13 : 15, x = m ? 14 : vasakult() + 14, y = m ? paneelist(12) : H - 26; c.fillStyle = '#fff'; c.beginPath(); c.arc(x + 5, y - k * .33, 4, 0, 7); c.fill(); silt(t, x + 16, y, { k, p: 600, j: 'left', v: '#dfe6f5', s: '#0b0f2d' });
}
/** Mis koht on punkti all: kõigepealt ring, siis vald. */
const kohtAll = (x, y) => { let j = -1, d = MOB() ? 14 : 8; R.forEach((q, i) => { const [a, b] = lestis(q[1], q[2]), k = Math.hypot(a - x, b - y) - raadius(i); if (k < d) { d = k; j = i; } }); if (j >= 0) return j; const v = valdSiin(x, y); return v ? VALD.indexOf(v) : -1; };
(async () => {
  $('info').innerHTML = '<p class="ootab">Loading election results …</p>'; let a; try { [a] = await Promise.all([andmed('valimised'), laeVallad()]); } catch (e) { return viga($('info'), e); }
  const N = new Map(a.read.map(q => [q[0], q])); D = a; R = VALD.map(v => N.get(v.n)); if (R.some(q => !q)) return viga($('info'), Error('vallad'));
  L = lava(joonista, { elav: false, klops: (x, y) => { const i = kohtAll(x, y); if (i >= 0) vali(i === on ? -1 : i); } }); L.C.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') L.osutab(kohtAll(e.clientX, e.clientY) >= 0); });
  $('info').addEventListener('click', e => { const b = e.target.closest('[data-v], [data-p]'); if (!b) return; if (b.dataset.v) { mis = b.dataset.v; esile = -1; } else esile = esile === +b.dataset.p ? -1 : +b.dataset.p; naita(); });
  Lemmikud.kuula(naita); vali = vallavalik((i, k) => { on = i; siin = k; naita(); }); laePind(() => L.uuesti());
})();
