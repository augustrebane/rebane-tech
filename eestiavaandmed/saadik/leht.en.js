// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Ühe Riigikogu liikme hääled lõpphääletustel: otsing, nimekiri fraktsioonide kaupa ja saadiku aasta. Kõrval on Riigikogu keskmine samadel hääletustel; saadikuid omavahel ritta ei sea. Andmed ja istekohad on failis yhis/saadikud.js
let D, R, S, F, kes = null, avatud = -1, koik = false, esile = -1, L, kirjuta, AASTA, SILT, RUUDUD;      // esile: ruut (hääletus), mida vajutati; SILT: selle sildi kast
const VALIK = ['for', 'against', 'abstained', 'present but did not vote', 'absent'], LYHI = ['for', 'against', 'abstained', 'did not vote', 'absent'], KUULYHI = 'jaan veebr märts apr mai juuni juuli aug sept okt nov dets'.split(' '), MARK = z => `<em class="haalemark" style="--c:${HAALEVARV[z]}"></em>`;
const jaota = (V, n) => { const f = V.map(Math.floor); let j = n - f.reduce((a, b) => a + b, 0); V.map((v, i) => [v - f[i], i]).sort((a, b) => b[0] - a[0]).forEach(([, i]) => { if (j-- > 0) f[i]++; }); return f; };
/** Hääletused, mille ajal ta oli Riigikogu liige. */
const omad = s => R.map((_, i) => i).filter(i => haal(s, i) >= 0), viimati = s => fraktsioonis(s, s.v.trimEnd().length - 1), fraktsioon = i => F.find(f => f.i === i);
/** Mitu korda andis ta sama hääle mis fraktsiooni enamus: [sama, võrreldud]. */
const suur = t => t[0].toUpperCase() + t.slice(1);
const sama = s => omad(s).reduce((q, i) => { const z = haal(s, i), f = fraktsioonis(s, i), e = z > 2 || fraktsioon(f).muud ? -1 : enamus(i, f); return e < 0 ? q : [q[0] + (e === z), q[1] + 1]; }, [0, 0]);
const osa = ([a, b]) => `${a === b ? 100 : Math.min(99, Math.round(a / b * 100))}%`;

function naita() {
  RUUDUD = null; if (kes) saadikust(); else nimekiri(); $('miks').hidden = !!kes; L?.nimi(kes ? `${KUUS()} ${$('pealkiri').textContent}.` : '101 circles in a half ring, grouped by parliamentary group. Tap a circle to choose an MP.'); L?.uuesti();
}
const KUUS = () => 'Each square is one vote, grouped by month; the colour shows how the MP voted.';
function nimekiri() {
  const n = R.length - 1, praegu = S.filter(s => haal(s, n) >= 0), endised = S.filter(s => haal(s, n) < 0), nimed = L => `<ul class="nimeruudud">${L.map(s => `<li><a href="#${encodeURIComponent(s.n)}">${esc(s.n)}${haal(s, n) < 0 ? `<small>${suur(liikmeKohta(fraktsioon(viimati(s))))}</small>` : ''}</a></li>`).join('')}</ul>`, rida = (i, t, L) => L.length ? `<li><button type="button" data-f="${i}" aria-expanded="${avatud === i}"><span>${t}</span><b>${L.length}</b></button>${avatud === i ? nimed(L) : ''}</li>` : '';
  $('pealkiri').textContent = 'How did your MP vote?'; $('alapealkiri').textContent = 'Search by name or choose an MP from the list.';
  sisuks(`<h2>MPs by parliamentary group <small>Tap a group to see the names</small></h2><ul class="voldik">${F.map(f => rida(f.i, f.n, praegu.filter(s => fraktsioonis(s, n) === f.i))).join('')}${rida(99, `MPs for part of ${AASTA}`, endised)}</ul>`);
}
function saadikust() {
  const I = omad(kes), N = I.length, A = [0, 0, 0, 0, 0]; I.forEach(i => A[haal(kes, i)]++); const K = jaota(A.map((_, k) => I.reduce((q, i) => q + R[i][3][k], 0) / KOHTI), N), q = sama(kes), F2 = S.map(sama).reduce((a, b) => [a[0] + b[0], a[1] + b[1]], [0, 0]), fr = kes.fr.filter(([a], i) => I.some(j => j >= a && (i === kes.fr.length - 1 || j < kes.fr[i + 1][0])));
  $('pealkiri').textContent = `${kes.n} cast a vote in ${haali(A)} of ${N} final votes`; $('alapealkiri').textContent = `${fr.map(([a, f], i) => i ? `from ${paev(R[a][0])} ${liikmeKohta(fraktsioon(f))}` : suur(liikmeKohta(fraktsioon(f)))).join(', ')}. ${N === R.length ? `This covers all final votes in ${AASTA}.` : `There were ${R.length} final votes in ${AASTA}; the others took place when this person was not an MP.`}`;
  const read = [...I].reverse().slice(0, koik ? N : 10);
  sisuks(`${tagasiNool('All MPs')}<h2>Votes <small>Number of times in ${AASTA}. The upright line is the average for all MPs.</small></h2><ul class="haalribad">${VALIK.map((n, k) => `<li><span>${MARK(k)}${n}</span><b>${A[k]}</b><small>average ${K[k]}</small><i${k === 4 ? ' class="puudu"' : ''} style="--c:${HAALEVARV[k]};--p:${A[k] / N * 100}%;--k:${K[k] / N * 100}%"></i></li>`).join('')}</ul><p class="mut">A full bar is ${N} votes. The average is for all members of the Riigikogu in the same votes. Not voting can be a deliberate choice. The data do not say why someone was absent: it may be illness, an official trip or work elsewhere. Only public final votes are counted, not all of an MP’s work.</p>
    <h2>How often was the vote the same as the group majority’s? <small>Our calculation</small></h2>${q[1] ? `${faktid([[esc(kes.n), osa(q)], ['Average for group members', osa(F2)]])}<p class="mut">The vote was the same ${q[0]} times out of ${q[1]}. We compared only votes in which this MP cast a vote and the group had a majority: at least three members voted and more than half of them voted the same way.</p>` : `<p class="mut">${fr.every(([, f]) => fraktsioon(f).muud) ? 'A non-affiliated MP has no group to be compared with.' : 'There were no votes to compare.'}</p>`}
    <h2>Votes <small>Newest first</small></h2><ul class="haaletused">${read.map(i => `<li><a href="${haaletuseLink(i)}">${MARK(haal(kes, i))}<span>${esc(lyhem(eelnou(R[i]), 90))}<small>${paev(R[i][0])}</small></span><b>${LYHI[haal(kes, i)]}</b></a></li>`).join('')}</ul>${read.length < N ? `<button type="button" class="nupp vaikne" data-koik="1">Show all ${N} votes</button>` : ''}`);
}
/** Uus saadik või nimekiri; `kirja`: aadress läheb brauseri ajalukku. */
function vali(s, kirja = true) { kes = s; koik = false; esile = -1; kirjuta(s ? s.n : ''); if (kirja) ajalukku(s ? '#' + encodeURIComponent(s.n) : location.pathname); naita(); document.querySelector('.sisu').scrollTop = 0; if (document.activeElement === document.body) fookusesse(); }
/** Otsing: iga kirjutatud sõna peab algama nagu mõni nime osa. */
function leia(t) {
  const Q = lame(t).split(' ').filter(Boolean), A = S.filter(s => { const N = lame(s.n).split(/[ -]/); return Q.every(q => lame(s.n).startsWith(q) || N.some(n => n.startsWith(q))); }).slice(0, 8).map(s => ({ t: s.n, pikk: suur(liikmeKohta(fraktsioon(viimati(s)))), s })); if (!A.length) A.teade = `No MP in ${AASTA} has this name. Check the spelling.`; return A;
}

/* Joonis */
/** Aasta ruudustik: kuud plokkidena kõrvuti, igas nii palju veerge, et ruudud tuleksid võimalikult suured. */
function ruudustik() {
  const r = vaba(), m = MOB(), voti = [r.x, r.y, r.w, r.h].map(Math.round).join(); if (RUUDUD?.voti === voti) return RUUDUD; const KU = []; R.forEach((q, i) => { const k = +q[0].slice(5, 7) - 1; if (KU.at(-1)?.k !== k) KU.push({ k, I: [] }); KU.at(-1).I.push(i); });
  const vx = m ? 12 : 26, vy = m ? 6 : 20, sk = m ? 18 : 28, all = m ? 22 : 50; let P; for (let G = 2; G <= KU.length; G++) for (let B = 3; B <= 12; B++) { const ridu = []; for (let i = 0; i < KU.length; i += G) ridu.push(Math.max(...KU.slice(i, i + G).map(q => Math.ceil(q.I.length / B)))); const s = Math.min(m ? 22 : 36, (r.w - vx * (G - 1)) / (G * B), (r.h - all - ridu.length * sk - vy * (ridu.length - 1)) / ridu.reduce((a, b) => a + b, 0)); if (!P || s > P.s + .2) P = { s, G, B, ridu }; }
  const { s, G, B, ridu } = P, lai = G * B * s + vx * (G - 1), korge = ridu.reduce((a, b) => a + b, 0) * s + ridu.length * sk + vy * (ridu.length - 1), x0 = r.x + (r.w - lai) / 2; let y = r.y + (r.h - all - korge) / 2; const O = [], T = [];
  ridu.forEach((n, j) => { KU.slice(j * G, j * G + G).forEach((q, g) => { const x = x0 + g * (B * s + vx); T.push([kuunimi(q.k), x, y + sk * .62, q.k]); q.I.forEach((i, k) => O.push([i, x + k % B * s, y + sk + Math.floor(k / B) * s])); }); y += sk + n * s + vy; }); return RUUDUD = { voti, s, O, T, all: y - vy + (m ? 17 : 34), kesk: r.x + r.w / 2, lai: B * s + vx };
}
function joonista(t) {
  const m = MOB(); taevas(t, ['#0b0f2d', '#241d55', '#4a3370']); if (!R) return; SILT = null; if (!kes) return kohtadel();
  const { s, O, T, all, kesk, lai } = ruudustik(), k = m ? 12 : 16; hele(kesk, (O[0][2] + all) / 2, Math.min(W, H) * .5, '#a98fe0', .12); c.font = `650 ${k}px Bricolage, system-ui, sans-serif`; const lyhi = T.some(([n]) => c.measureText(n).width > lai - 5); for (const [n, x, y, u] of T) { c.fillStyle = '#c3cdea'; c.textAlign = 'left'; c.fillText(lyhi ? INGLISE ? n.slice(0, 3) : KUULYHI[u] : n, x + s * .08, y); }      /* kui kasvõi üks kuunimi ei mahu, on kõik lühendatud */
  for (const [i, x, y] of O) { const z = haal(kes, i), b = s * .84, o = s * .08; if (z < 0) { ketas(x + s / 2, y + s / 2, Math.max(1, s * .1), 'rgba(195,205,234,.45)'); continue; } kast(x + o, y + o, b, b, s * .24, z === 4 ? '#262d62' : HAALEVARV[z]); if (z === 4) { c.strokeStyle = '#6470b4'; c.lineWidth = m ? 1 : 1.6; c.stroke(); } }
  kiri(omad(kes).length < R.length ? '1 square = 1 vote, dot = not an MP then' : '1 square = 1 vote', kesk, all, m ? 12 : 16, '#dfe6f5', 600);
  const q = O.find(o => o[0] === esile); if (!q) return; const z = haal(kes, esile); c.strokeStyle = '#fff'; c.lineWidth = m ? 2 : 3; c.beginPath(); c.roundRect(q[1], q[2], s, s, s * .28); c.stroke(); SILT = margis(q[1] + s / 2, q[2] - (m ? 52 : 74), `${paev(R[esile][0])}: ${eelnou(R[esile])}`, z < 0 ? 'not an MP then ›' : `${VALIK[z]} ›`, { v: HAALEKIRI[z] || '#c3cdea', k2: m ? 16 : 22, lai: m ? 280 : 420 });
}
/** Valimata saadikuga näitab kõiki praegusi kohti ühte värvi. */
const kohalOlijad = () => F.map(f => [f, S.filter(s => haal(s, R.length - 1) >= 0 && fraktsioonis(s, R.length - 1) === f.i)]).filter(q => q[1].length);
function kohtadel() { const m = MOB(), G = kohalOlijad(), K = kohad(G.map(q => q[1].length), m ? 14 : 22), { cx, cy, S: s, P, d } = K; hele(cx, cy, s * 1.05, '#a98fe0', .16); for (const [x, y] of P) iste(x, y, d); kaarenimed(G.map(([f]) => [f.n, f.tahis]), K); const k = s * .13; kiri('Choose an MP', cx, cy - s * .04, Math.max(m ? 15 : 18, Math.min(k, k * s * .62 / laius('Choose an MP', k, 800))), '#fff', 800); kiri('1 circle = 1 MP', cx, cy + s * .055 + (m ? 6 : 14), m ? 12 : 16, '#dfe6f5', 600); }
function vajuta(x, y) {
  if (!kes) { const G = kohalOlijad(), i = lahimKoht(kohad(G.map(q => q[1].length), MOB() ? 14 : 22), x, y); if (i >= 0) vali(G.flatMap(q => q[1])[i]); return; }
  if (SILT && x >= SILT[0] && x <= SILT[0] + SILT[2] && y >= SILT[1] && y <= SILT[1] + SILT[3]) { location.href = haaletuseLink(esile); return; } const { s, O } = ruudustik(), q = O.map(([i, a, b]) => [Math.hypot(a + s / 2 - x, b + s / 2 - y), i]).sort((a, b) => a[0] - b[0])[0]; esile = q[0] < Math.max(16, s) ? q[1] : -1; L.uuesti();
}
(async () => {
  $('info').innerHTML = '<p class="ootab">Loading …</p>'; try { ({ D, R, S, F } = await laeHaaled()); } catch (e) { return viga($('info'), e); }
  AASTA = D.kuni.slice(0, 4); L = lava(joonista, { klops: vajuta }); L.osutab(true); $('otsi').addEventListener('keydown', e => { if (e.key !== 'Enter' || !$('vasted').hidden || leia(e.target.value).length < 2) return; e.preventDefault(); e.stopImmediatePropagation(); e.target.dispatchEvent(new Event('input')); }, true); /* „Otsi“ mitme sarnase nime korral ei vali ise, vaid näitab nimekirja */ kirjuta = otsing($('otsi'), $('vasted'), async t => leia(t), ({ s }) => vali(s)); document.querySelector('.otsi .tyhjaks').addEventListener('click', () => { if (kes) { vali(null); $('otsi').focus(); } });
  $('info').onclick = e => { const a = e.target.closest('a[href^="#"]'), b = e.target.closest('[data-f], [data-koik], .tagasi'); if (a) { e.preventDefault(); return vali(S.find(s => s.n === decodeURIComponent(a.hash.slice(1)))); } if (!b) return; if (b.dataset.f) { avatud = avatud === +b.dataset.f ? -1 : +b.dataset.f; return naita(); } if (b.dataset.koik) { koik = true; return naita(); } vali(null); };
  const kellest = t => S.find(s => s.n === t) || null; ajalugu.on = true; ajalugu.taasta = t => { vali(kellest(t), false); return true; }; vali(kellest(kohaTunnus(location.hash)), false);
})();
