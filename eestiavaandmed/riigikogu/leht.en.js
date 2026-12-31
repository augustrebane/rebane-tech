// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Riigikogu lõpphääletused: aasta keskmine ja üks hääletus koos kõigi 101 saadiku häälega. Andmed ja istekohad on failis yhis/saadikud.js; nimi viib lehele „Saadik“
let D, R, S, F, vaade = 'k', h, avatud = -1, kes = null, L, riba, KESK, TAPNE, nupud, ajastus, SILT;      // TAPNE: aasta keskmine; KESK: sama täisarvudes ringide jaoks, kokku 101; kes: ring, mida vajutati; SILT: selle sildi kast
const VALIK = ['for', 'against', 'abstained', 'present but did not vote', 'absent'], MARK = z => `<em class="haalemark" style="--c:${HAALEVARV[z]}"></em>`, voeti = q => q[4] < 3;
const POHJUS = ['', 'Passed: more members were for than against.', 'Passed: more than half of all 101 members were for.', 'Not passed: at least 51 votes for were needed.', 'Not passed: the votes for did not outnumber the votes against.'];
/** Osad täisarvudeks nii, et summa on täpselt `n`. */
const jaota = (V, n) => { const f = V.map(Math.floor); let j = n - f.reduce((a, b) => a + b, 0); V.map((v, i) => [v - f[i], i]).sort((a, b) => b[0] - a[0]).forEach(([, i]) => { if (j-- > 0) f[i]++; }); return f; };
/** Fraktsiooni liikmed hääletuse ajal: hääle järgi reas, sama hääl tähestiku järjekorras. */
const LIIKMED = {}, liikmed = f => LIIKMED[`${h} ${f.i}`] ??= S.filter(s => haal(s, h) >= 0 && fraktsioonis(s, h) === f.i).sort((a, b) => haal(a, h) - haal(b, h));
const ryhmad = () => F.filter(f => liikmed(f).length);

function naita() {
  const kesk = vaade === 'k', s = kesk ? KESK : R[h][3], aasta = D.kuni.slice(0, 4), J = R.map(q => haali(q[3])), mx = Math.max(...J), mn = Math.min(...J), paevad = v => [...new Set(R.filter((_, i) => J[i] === v).map(q => paev(q[0])))].join(' and '), q = R[h]; document.body.classList.toggle('haaletusega', !kesk); $('ajad').hidden = $('eelnou').hidden = kesk;
  $('pealkiri').textContent = kesk ? `On average, ${haali(KESK)} of 101 MPs cast a vote in a final vote` : `On ${paev(q[0], 'l')}, ${haali(s)} of 101 MPs cast a vote`;
  $('alapealkiri').textContent = kesk ? `This covers ${R.length} public final votes from ${paev(D.algus)} to ${paev(D.kuni)} ${aasta}.` : `${voeti(q) ? 'Passed' : 'Not passed'}, ${s[0]} for`; if (!kesk) $('eelnou').textContent = eelnou(q);
  const pikk = !kesk && $('eelnou').scrollHeight > $('eelnou').clientHeight + 3;
  sisuks(`${valik('v', [['k', 'Yearly average'], ['h', 'Single vote']], vaade, 'What the picture shows')}<h2>${kesk ? 'Votes on average' : 'Votes in total'} <small>MPs, out of 101</small></h2>${faktid(VALIK.map((n, i) => [MARK(i) + n, kesk ? kymnendik(TAPNE[i]) : `${s[i]}`]))}${kesk ? `<h2>Over the year</h2>${faktid([[`Most votes cast, ${paevad(mx)}`, `${mx}`], [`Fewest votes cast, ${paevad(mn)}`, `${mn}`], ['Bills and drafts passed', `${R.filter(voeti).length} of ${R.length}`]])}<p class="mut">Votes of no confidence (${D.umbusaldusi})${D.salajasi ? ` and secret votes (${D.salajasi})` : ''} are left out.</p>`
    : `<h2>Who voted which way? <small>Tap a group to see the names</small></h2>${fraktsioonid()}<h2>Result</h2><p>${POHJUS[q[4]]}</p>${pikk ? `<p class="mut">${esc(eelnou(q))}</p>` : ''}<h2>Other votes <small>How many MPs cast a vote</small></h2><ul class="haaletused">${[0, 1, 2, 3, 4].map(k => piir(0, R.length - 5, h - 2) + 4 - k).map(i => `<li><button type="button" data-k="${i}" aria-pressed="${i === h}"><span>${esc(lyhem(eelnou(R[i]), 62))}<small>${paev(R[i][0])}, ${voeti(R[i]) ? 'passed' : 'not passed'}</small></span><b>${J[i]}</b></button></li>`).join('')}</ul>`}`);
  L?.nimi(`101 circles in a semicircle; the colour shows the vote. ${$('pealkiri').textContent}.`); L?.uuesti();
}
/** Fraktsioonid ridadena; avatud real on nimed hääle kaupa tähestiku järjekorras. */
const fraktsioonid = () => `<ul class="voldik">${ryhmad().map(f => { const A = fraktsiooniArv(h, f.i), on = avatud === f.i, K = [0, 1, 2, 3, 4].filter(k => A[k]); return `<li><button type="button" data-f="${f.i}" aria-expanded="${on}" aria-label="${f.n}: ${K.map(k => `${A[k]} ${VALIK[k]}`).join('; ')}"><span>${f.n}</span><i class="haalearvud">${K.map(k => `<span>${MARK(k)}${A[k]}</span>`).join('')}</i></button>${on ? K.map(k => `<h3>${MARK(k)}${VALIK[k]}</h3><ul class="nimeruudud">${liikmed(f).filter(s => haal(s, h) === k).map(s => `<li><a href="${saadikuLink(s)}">${esc(s.n)}</a></li>`).join('')}</ul>`).join('') : ''}</li>`; }).join('')}</ul>`;
/** Uus vaade. Aadress läheb brauseri ajalukku, liuguriga liikudes ainult asendub. */
function mine(uus, kirja = true) {
  clearTimeout(ajastus); kes = null; if (uus.h !== undefined) h = uus.h; vaade = uus.vaade; if (kirja) ajalukku(vaade === 'k' ? location.pathname : '#' + encodeURIComponent(haaletuseTunnus(h))); if (riba.v() !== h) riba.sea(h); nupud(h); naita(); document.querySelector('.sisu').scrollTop = 0; if (document.activeElement === document.body) fookusesse();
}
const seisust = t => { const i = haaletusTunnusest(t); return i < 0 ? { vaade: 'k' } : { vaade: 'h', h: i }; };

/* Joonis */
function joonista(t) {
  const m = MOB(); taevas(t, ['#0b0f2d', '#1d1f52', '#3b3270']); if (!R) return; const kesk = vaade === 'k', G = kesk ? null : ryhmad(), K = kohad(kesk ? undefined : G.map(f => liikmed(f).length), kesk ? 0 : m ? 14 : 22), { cx, cy, S: s, P, d } = K, haaled = kesk ? KESK : R[h][3], Z = kesk ? KESK.flatMap((n, k) => Array(n).fill(k)) : G.flatMap(f => liikmed(f).map(q => haal(q, h))), y = cy + s * .055; hele(cx, cy, s * 1.05, '#8ea3e6', .16);
  P.forEach(([x, y], i) => iste(x, y, d, Z[i])); if (!kesk) kaarenimed(G.map(f => [f.n, f.tahis]), K);
  kiri(`${haali(haaled)}`, cx, cy - s * .06, s * .27, '#fff', 800); kiri('cast a vote', cx, y, Math.max(m ? 12 : 16, s * .062), '#c3cdea', 600); kiri(`1 circle = 1 MP, ${kesk ? `${D.kuni.slice(0, 4)} average` : `${paev(R[h][0])} ${R[h][0].slice(0, 4)}`}`, cx, y + (m ? 24 : 40), m ? 12 : 16, '#dfe6f5', 600);
  SILT = null; const i = kes ? G?.flatMap(liikmed).indexOf(kes) ?? -1 : -1; if (i < 0) return; const [a, b] = P[i], z = haal(kes, h); c.strokeStyle = '#fff'; c.lineWidth = m ? 2.5 : 3.5; c.beginPath(); c.arc(a, b, d + (m ? 2.5 : 4), 0, 7); c.stroke();
  SILT = margis(a, b - d - (m ? 58 : 80), `${kes.n}, ${liikmeKohta(F.find(f => f.i === fraktsioonis(kes, h)))}`, `${VALIK[z]} ›`, { v: HAALEKIRI[z], k2: m ? 16 : 22 });
}
/** Vajutus ringile näitab nime ja häält, vajutus sildile viib saadiku lehele. */
function vajuta(x, y) {
  if (vaade === 'k') return; if (SILT && x >= SILT[0] && x <= SILT[0] + SILT[2] && y >= SILT[1] && y <= SILT[1] + SILT[3]) { location.href = saadikuLink(kes); return; }
  const i = lahimKoht(kohad(ryhmad().map(f => liikmed(f).length), MOB() ? 14 : 22), x, y); kes = i < 0 ? null : ryhmad().flatMap(liikmed)[i]; L.uuesti();
}
(async () => {
  $('info').innerHTML = '<p class="ootab">Loading …</p>'; try { ({ D, R, S, F } = await laeHaaled()); } catch (e) { return viga($('info'), e); }
  h = R.length - 1; const k = [0, 1, 2, 3, 4].map(i => R.reduce((s, q) => s + q[3][i], 0) / R.length), n = Math.round(haali(k)); TAPNE = k; KESK = [...jaota(k.slice(0, 3), n), ...jaota(k.slice(3), KOHTI - n)]; $('ajad').insertAdjacentHTML('afterend', '<p id="eelnou" hidden></p>'); L = lava(joonista, { klops: vajuta }); const kuus = q => q[0].slice(5, 7), margid = ['01', '06', '10'].map(k => R.findIndex(q => kuus(q) === k)).filter(i => i >= 0);
  riba = ajariba({ min: 0, max: h, v: h, nimi: 'Final vote', tekst: v => `${paev(R[v][0])}, vote ${v + 1}`, silt: v => paev(R[v][0]), margid: margid.map(i => [i, kuunimi(+kuus(R[i]) - 1)]), muutus: v => { if (v === h || vaade !== 'h') return; h = v; nupud(v); naita(); clearTimeout(ajastus); ajastus = setTimeout(() => { const a = '#' + encodeURIComponent(haaletuseTunnus(h)); ajalugu.koht = kohaTunnus(a); ajalukku(a); }, 350); } }); nupud = sammunupud(riba, h, 'Previous vote', 'Next vote');
  $('info').onclick = e => { const b = e.target.closest('[data-v], [data-k], [data-f]'); if (!b) return; if (b.dataset.k) return riba.sea(+b.dataset.k); if (b.dataset.f) { avatud = avatud === +b.dataset.f ? -1 : +b.dataset.f; return naita(); } if (b.dataset.v !== vaade) mine({ vaade: b.dataset.v }); };
  ajalugu.on = true; ajalugu.taasta = t => { mine(seisust(t), false); return true; }; mine(seisust(kohaTunnus(location.hash)), false);
})();
