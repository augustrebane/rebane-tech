// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Mõõdetud meretase rannajaamades tund tunni haaval, cm Eesti kõrguste nullist (EH2000). Fail meretase.json (tooriistad/avaandmed/loodusandmed.py)
// Lehe teine pool on kaart (leht.js): sinna läheb valitud jaama vee kõrgus kaasa, sest kaardi maapind on mõõdetud samast nullist
const LATID = (() => {
let D, J, N0, on, lugu = 'nyyd', h = 0, riba, L, V = []; const NUPUD = ['Pärnu', 'Haapsalu', 'Pirita', 'Narva-Jõesuu', 'Ristna'], KOHT = {};
const LOOD = { nyyd: ['Recent days', 'in the last few days', ''], korge: ['2015 storm', 'in December 2015', 'The water rose high'], veebr22: ['2022 storm', 'in February 2022', 'A storm drove the water ashore'], madal: ['Low water 2026', 'in February 2026', 'The water drew back from the shore'] };
const KUUD = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'], KUUL = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
/** Eesti kell, olenemata sellest, kus külastaja on; `t` on tunde aastast 1970. */
const eesti = t => { const ms = t * 36e5, y = new Date(ms).getUTCFullYear(), puhap = m => { const d = new Date(Date.UTC(y, m + 1, 0, 1)); d.setUTCDate(d.getUTCDate() - d.getUTCDay()); return +d; }; return new Date(ms + (ms >= puhap(2) && ms < puhap(9) ? 3 : 2) * 36e5); };
const aeg = i => { const e = eesti(D.lood[lugu][0] + i); return { p: e.getUTCDate(), k: e.getUTCMonth(), a: e.getUTCFullYear(), t: e.getUTCHours() }; }, millal = i => { const e = aeg(i); return `${e.p} ${KUUD[e.k]} at ${e.t}:00`; }, cm = v => v ? `${Math.abs(v)}\u00a0cm ${v < 0 ? 'below zero' : 'above zero'}` : 'exactly zero', rida = () => D.lood[lugu][2][on], tunde = () => D.lood[lugu][1];
function naita() {
  if (!D || !kaasas()) return;
  const S = rida(), v = S[h], e = aeg(h), nimi = J[on][0], kesk = J[on][3], vahe = v === null ? 0 : v - kesk, A = S.filter(x => x !== null), hi = Math.max(...A), lo = Math.min(...A), olid = J.map((q, i) => [q[0], i]).filter(([n, i]) => D.lood[lugu][2][i] && (NUPUD.includes(n) || i === on)), valjas = D.lood[lugu][3];
  $('pealkiri').textContent = v === null ? `${nimi} has no reading for this hour` : v ? `The sea at ${nimi} was ${cm(v)}` : `The sea at ${nimi} was exactly at zero`; $('alapealkiri').textContent = `${e.p} ${KUUL[e.k]} ${e.a} at ${e.t}:00. ${v === null ? 'Choose another hour or place.' : Math.abs(vahe) < 3 ? 'The water was at its usual level.' : `The water was ${Math.abs(vahe)}\u00a0cm ${vahe > 0 ? 'above' : 'below'} the ${N0} average.`}`;
  sisuks(`${valik('t', Object.entries(LOOD).map(([k, q]) => [k, q[0]]), lugu, 'Time')}${valik('j', olid.sort((a, b) => (NUPUD.indexOf(a[0]) + 1 || 9) - (NUPUD.indexOf(b[0]) + 1 || 9)).map(([n, i]) => [i, n]), on, 'Place')}<button type="button" class="nupp" id="kaardile"${v === null ? ' disabled' : ''}>Show this water on the map</button><h2>The sea at ${nimi} ${LOOD[lugu][1]}${LOOD[lugu][2] ? ` <small>${LOOD[lugu][2]}</small>` : ''}</h2>${faktid([['Highest', cm(hi)], ['When', millal(S.indexOf(hi))], ['Lowest', cm(lo)], ['When', millal(S.indexOf(lo))], [`${N0} average`, cm(kesk)]])}<p class="mut">${lugu === 'nyyd' ? `Latest reading: ${millal(tunde() - 1)}. ` : ''}${valjas ? `Faulty readings left out of this period: ${valjas}.` : 'There were no faulty readings in this period.'}</p>`);
  L?.nimi(`Water gauges along the Estonian coast from Narva-Jõesuu to Häädemeeste. ${$('pealkiri').textContent}.`); L?.uuesti();
}
/** Teine ajavahemik vajab uut liugurit; vana koos kuulajatega läheb ära. */
function uusRiba() {
  riba?.peata(); const e = $('ajad'); e.replaceWith(e.cloneNode(false)); const n = tunde(), M = []; for (let i = 0; i < n; i++) if (!i || aeg(i).t === 0) M.push([i, `${aeg(i).p} ${KUUD[aeg(i).k].slice(0, 3)}`]); const s = Math.ceil(M.length / 4);
  riba = ajariba({ min: 0, max: n - 1, v: h, nimi: 'Time', tekst: millal, margid: M.filter(([v], i) => i % s === 0 && v < n * .95), mangi: n / 11, muutus: v => { h = v; naita(); } });
}
function valiLugu(k) { lugu = k; const S = D.lood[k][2], parnu = J.findIndex(q => q[0] === 'Pärnu'); if (!S[on]) on = parnu; const A = S[on].map((v, i) => [v, i]).filter(q => q[0] !== null); h = k === 'nyyd' ? A.at(-1)[1] : A.reduce((a, b) => (k === 'madal' ? b[0] < a[0] : b[0] > a[0]) ? b : a)[1]; V = []; uusRiba(); naita(); }
const NAD = -90, KOR = 210;      // joonise alumine ja ülemine kõrgus cm
function joonista(t) {
  const m = MOB(), r = vaba(); if (!kaasas()) return; taevas(t, ['#0b0f2d', '#232356', '#51407a']); hele(r.x + r.w * .32, r.y + r.h * .2, m ? 50 : 110, '#dfe6ff', .3); c.fillStyle = '#f4efdf'; c.beginPath(); c.arc(r.x + r.w * .32, r.y + r.h * .2, m ? 13 : 26, 0, 7); c.fill(); if (!D) return;
  const S = D.lood[lugu][2], n = J.length, madal = m && r.h < 240, x0 = m ? r.x + 8 : r.x + 64, x1 = r.x + r.w - (m ? 32 : 40), dx = (x1 - x0) / (n - 1), yA = r.y + (m ? 26 : 74), yB = r.y + r.h - (madal ? 24 : m ? 84 : 112), yy = v => yB - (v - NAD) / (KOR - NAD) * (yB - yA), nait = i => S[i]?.[Math.min(h, S[i].length - 1)] ?? null; Object.assign(KOHT, { x0, dx });
  // Jaam, kus näitu ei ole, saab joonisel naabrite vahelise kõrguse
  const N = J.map((_, i) => nait(i)); for (let i = 0; i < n; i++) if (nait(i) === null) { let a = i, b = i; while (a >= 0 && nait(a) === null) a--; while (b < n && nait(b) === null) b++; N[i] = a < 0 ? nait(b) ?? 0 : b >= n ? nait(a) : nait(a) + (nait(b) - nait(a)) * (i - a) / (b - a); } N.forEach((v, i) => { N[i] = lahene(V, i, v, .25); });
  const joon = x => { const u = piir(0, n - 1, (x - x0) / dx), i = Math.min(n - 2, u | 0), q = u - i, p = N[Math.max(0, i - 1)], a = N[i], b = N[i + 1], d = N[Math.min(n - 1, i + 2)]; return .5 * (2 * a + (b - p) * q + (2 * p - 5 * a + 4 * b - d) * q * q + (3 * a - p - 3 * b + d) * q ** 3); }, laine = (x, k) => Math.sin(x / (m ? 17 : 34) + t / 900 * k) * (m ? 1.6 : 3) + Math.sin(x / (m ? 9 : 15) - t / 700) * (m ? .7 : 1.3);
  const vesi = (dy, a, b, k) => { c.beginPath(); c.moveTo(0, H); for (let x = 0; x <= W + 6; x += 5) c.lineTo(x, yy(joon(x)) + laine(x, k) + dy); c.lineTo(W + 6, H); c.closePath(); const G = c.createLinearGradient(0, yy(120), 0, yB + 80); G.addColorStop(0, a); G.addColorStop(1, b); c.fillStyle = G; c.fill(); }, null_ = v => { c.strokeStyle = v; c.setLineDash([6, 6]); c.beginPath(); c.moveTo(0, yy(0)); c.lineTo(W, yy(0)); c.stroke(); c.setLineDash([]); };
  c.lineWidth = 1; c.strokeStyle = 'rgba(223,230,245,.16)'; for (const v of [-50, 50, 100, 150]) { c.beginPath(); c.moveTo(0, yy(v)); c.lineTo(W, yy(v)); c.stroke(); } null_('rgba(255,207,174,.75)'); vesi(m ? -3 : -6, '#2f6aa8', '#123a6b', -1);
  for (let i = 0; i < n; i++) { if (nait(i) === null) continue; const x = x0 + i * dx, w = m ? 5 : 12, see = i === on; c.globalAlpha = see ? 1 : .5; for (let v = NAD; v < KOR; v += 30) { c.fillStyle = v / 30 & 1 ? '#f4f1ea' : see ? '#ff7a3c' : '#7d88bb'; c.fillRect(x - w / 2, yy(v + 30), w, yy(v) - yy(v + 30) + .5); } c.fillStyle = see ? '#ffcfae' : '#c3cdea'; c.fillRect(x - w / 2 - 1, yy(KOR) - 3, w + 2, 4); c.globalAlpha = 1; }
  vesi(0, 'rgba(58,132,196,.86)', 'rgba(10,34,84,.97)', 1); c.strokeStyle = 'rgba(214,238,255,.9)'; c.lineWidth = m ? 1.6 : 2.6; c.beginPath(); for (let x = 0; x <= W + 6; x += 5) { const y = yy(joon(x)) + laine(x, 1); if (x) c.lineTo(x, y); else c.moveTo(x, y); } c.stroke(); c.lineWidth = 1.2; null_('rgba(255,207,174,.6)');
  for (const v of madal ? [0, 100] : [-50, 0, 50, 100, 150]) silt(v ? `${v < 0 ? '\u2212' : ''}${Math.abs(v)}${m ? '' : ' cm'}` : 'zero', W - 5, yy(v) - 4, { k: m ? 12 : 14, p: v ? 600 : 800, j: 'right', v: v ? '#c3cdea' : '#ffcfae', l: 3, s: '#1a1f55' });
  // Paat valitud jaama kõrval
  const x = x0 + on * dx, S0 = m ? 9 : 17, px = x + (on > 12 ? -1 : 1) * (m ? 13 : 30); c.save(); c.translate(px, yy(joon(px)) + laine(px, 1)); c.rotate(Math.sin(t / 900) * .06); const kuju = (v, P) => { c.fillStyle = v; c.beginPath(); P.forEach(([a, b], i) => i ? c.lineTo(a * S0, b * S0) : c.moveTo(a * S0, b * S0)); c.fill(); }; kuju('#fff', [[-.1, -.35], [-.1, -2], [.95, -.35]]); kuju('#ffd9b8', [[-.25, -.35], [-.25, -1.6], [-.85, -.35]]); kuju('#e0621c', [[-1.1, -.2], [1.2, -.2], [.75, .35], [-.7, .35]]); c.restore();
  const v = nait(on); if (v !== null) silt(`${v < 0 ? '\u2212' : ''}${Math.abs(v)} cm`, piir(vasakult() + 50, W - (m ? 34 : 60), x), Math.min(yy(joon(x)), yy(KOR)) - (m ? 10 : 18), { k: m ? 20 : 34, p: 800, v: '#ffd0ae', l: 6 });
  if (madal) { const w = laius(J[on][0], 14, 800) / 2 + 4; silt(J[on][0], piir(w, W - w, x), yB + 14, { p: 800, v: '#ffd0ae', l: 3, s: '#0b1a48' }); } else J.forEach(([nimi], i) => { const see = i === on; c.save(); c.translate(x0 + i * dx + (m ? 4 : 6), yB + (m ? 12 : 20)); c.rotate(m ? Math.PI / 2 : -Math.PI / 5); silt(nimi, 0, m ? 0 : 8, { k: m ? 12 : see ? 17 : 15, p: see ? 800 : 600, j: m ? 'left' : 'right', v: nait(i) === null ? '#6f7bb0' : see ? '#ffd0ae' : '#d5def8', l: 3, s: '#0b1a48' }); c.restore(); });
  if (!m) silt(millal(h), W - 34, r.y + 22, { k: 24, p: 800, j: 'right', l: 6 });
}
/** Lähim jaam kohale (L-EST meetrites): [nimi, kaugus m, kõige kõrgem näit 2015. aasta tormis cm]. */
const lahim = k => { if (!D) return null; const Q = J.map((q, i) => { const [x, y] = LEST.xy(q[1], q[2]); return [Math.hypot(x - k.x, y - k.y), i]; }).sort((a, b) => a[0] - b[0]), torm = i => D.lood.korge?.[2][i]?.filter(v => v !== null) || [], [d, i] = Q.find(([, i]) => torm(i).length) || []; return i === undefined ? null : [J[i][0], d, Math.max(...torm(i)), i]; };
const kaasas = () => document.body.classList.contains('moot');
let laetud;
/** Andmed laeme korra; `koht` on meelde jäetud kodu, siis alustame selle lähimast jaamast. */
const lae = () => laetud ||= andmed('meretase').then(a => { D = a; J = D.read; N0 = D.keskaasta; on = J.findIndex(q => q[0] === 'Pärnu'); });
async function ava(koht) {
  L ||= lava(joonista, { kaart: false, klops: (x, y) => { const i = mis(x, y); if (i >= 0) { on = i; naita(); } } }); const esimene = !D;
  if (esimene) $('info').innerHTML = '<p class="ootab">Loading …</p>'; try { await lae(); } catch (e) { laetud = null; if (kaasas()) viga($('info'), e); return; }
  const q = koht && lahim(koht); if (q && q[1] < 60000) on = q[3]; if (riba) naita(); else valiLugu('nyyd');
}
const mis = (x, y) => { if (!D || !KOHT.dx) return -1; const i = Math.round((x - KOHT.x0) / KOHT.dx), r = vaba(); return y > r.y && Math.abs(x - KOHT.x0 - i * KOHT.dx) < KOHT.dx / 2 && D.lood[lugu][2][i] ? i : -1; };
$('lava').addEventListener('pointermove', e => L?.osutab(mis(e.clientX, e.clientY) >= 0));
ajalugu.lisa.j = [() => J?.[on]?.[0], n => { const i = J.findIndex(q => q[0] === n); if (i >= 0) { on = i; naita(); } }]; $('info').onclick = e => { const b = e.target.closest('[data-j], [data-t]'); if (!b) return; if (b.dataset.t) valiLugu(b.dataset.t); else { on = +b.dataset.j; naita(); } };
/** Valitud jaam ja selle tunni vesi kaardi jaoks. */
const vesi = () => { const v = rida()?.[h], e = aeg(h); return v === null || v === undefined ? null : { nimi: J[on][0], lon: J[on][1], lat: J[on][2], cm: v, jutt: `The water at ${J[on][0]} was this high on ${e.p} ${KUUL[e.k]} ${e.a} at ${e.t}:00.` }; };
/** Kõik jaamad kaardile: viimane näit või (`see`) valitud tunni näit. */
const jaamad = see => J.map((q, i) => { const A = (D.lood.nyyd[2][i] || []).filter(v => v !== null); return [q[0], q[1], q[2], see ? D.lood[lugu][2][i]?.[h] ?? null : A.length ? A.at(-1) : null, i]; });
return { ava, lae, lahim, vesi, jaamad, kohas, peata: () => riba?.peata(), vali: i => { on = i; valiLugu('nyyd'); } };
})();
