// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Päeva vald: peidus on üks vald või linn, iga pakkumine ütleb kauguse ja suuna. Iga päev on uus vald ja see on kõigile sama. Kujundid on failist rahvastik/piirid.json, rahvaarvud failist mangud.json
let D, L, peidus, pakutud = [], valitud = -1, paevane = true, muutus9 = -1e5, arvud = null; const KUNI = 6, TANA = new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Tallinn' }), SUUNAS = ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west'], SKAALA = ['#ff8a47', '#f2b27c', '#9aa4d8', '#6573b4'];
/** Valla keskkoht meetrites ning kaugus ja suund ühest vallast peidetud vallani. */
const meetrites = v => LEST.xy(v.x, (Math.atan(Math.exp(-v.y * Math.PI / 180)) * 2 - Math.PI / 2) * 180 / Math.PI), kaugus = i => { const a = meetrites(VALD[i]), b = meetrites(VALD[peidus]), x = b[0] - a[0], y = b[1] - a[1]; return { km: Math.max(1, Math.round(Math.hypot(x, y) / 1000)), nurk: (Math.atan2(x, y) * 180 / Math.PI + 360) % 360 }; };
/** Nool on kaheksas suunas, nagu sõnadki. */
const suund8 = d => Math.round(d / 45) % 8, nool = d => `<svg viewBox="0 0 24 24" style="transform:rotate(${suund8(d) * 45}deg)" aria-hidden="true"><path d="M12 20V4M5.500 10.500 12 4l6.500 6.500"/></svg>`, leitud = () => pakutud.includes(peidus), labi = () => leitud() || pakutud.length >= KUNI, rahvas = i => D.rahvas[VALD[i].n];
/** Mis vald on täna peidus: kõik vallad käivad läbi, enne kui mõni kordub. */
const tanane = () => { const N = VALD.map((v, i) => [v.n, i]).sort((a, b) => a[0] < b[0] ? -1 : 1), j = segamini(N.length); return N[j[Math.round(Date.parse(TANA) / 864e5) % N.length]][1]; };
const kujund = i => { const v = VALD[i], X = v.K.flat().map(p => p[0]), Y = v.K.flat().map(p => p[1]), a = Math.min(...X), b = Math.min(...Y), w = Math.max(...X) - a, h = Math.max(...Y) - b, s = 92 / Math.max(w, h); return `<svg class="vallakuju" viewBox="0 0 100 100" role="img" aria-label="Shape of the hidden municipality"><path d="${v.K.map(P => 'M' + P.map(p => `${(4 + (p[0] - a) * s + (92 - w * s) / 2).toFixed(1)} ${(4 + (p[1] - b) * s + (92 - h * s) / 2).toFixed(1)}`).join('L') + 'Z').join('')}"/></svg>`; };
function naita() {
  const l = labi(), n = pakutud.length, viim = pakutud.at(-1), nimi = VALD[peidus].n, jaanud = KUNI - n; window.mangutulemus = l && leitud() && paevane ? `I found today’s hidden Estonian municipality in ${n} ${n === 1 ? 'guess' : 'guesses'}.` : '';
  const jarjest = mangumalu('paevavaldJ'), T9 = TANA.replace(/-/g, ''); if (l && paevane) setTimeout(() => katseteks(T9));
  $('pealkiri').textContent = l ? leitud() ? `Right, it is ${nimi}!` : `It was ${nimi}` : paevane ? 'Which municipality is hidden today?' : 'Which municipality is hidden?';
  $('alapealkiri').textContent = l ? `${nf(rahvas(peidus))} people live there.${leitud() ? ` You got it in ${n} ${n === 1 ? 'guess' : 'guesses'}.` : ''}${paevane ? `${leitud() && jarjest?.n > 1 ? ` That makes ${jarjest.n} days in a row.` : ''} A new one is hidden tomorrow.` : ''}` : n ? `It is not ${VALD[viim].n}. The hidden one is ${kaugus(viim).km} km ${SUUNAS[suund8(kaugus(viim).nurk)]} and has ${rahvas(peidus) > rahvas(viim) ? 'more' : 'fewer'} people.` : 'This is its shape. Guess a municipality and we tell you how far the hidden one is.';
  taplirida(pakutud.map(i => i === peidus), l ? -1 : n, KUNI, l ? 'Game over' : `Guess ${n + 1}/${KUNI}`);
  const read = [...pakutud].reverse().map(i => { const k = kaugus(i); return `<li><b>${VALD[i].n}</b>${i === peidus ? '<span class="oige">right!</span>' : `<span>${k.km} km ${SUUNAS[suund8(k.nurk)]} ${nool(k.nurk)}</span>`}</li>`; }).join('');
  sisuks(`<div class="vallarida">${kujund(peidus)}${l ? `<div class="mangnupud"><button type="button" class="nupp" data-uus>Guess another one</button>${paevane ? '<button type="button" class="nupp vaikne" data-jaga>Share the result</button>' : ''}</div>` : `<div><label class="ametivalik">Choose here or on the map<select id="vald"><option value="-1">Municipality</option>${VALD.map((v, i) => pakutud.includes(i) ? '' : `<option value="${i}"${i === valitud ? ' selected' : ''}>${v.n}</option>`).join('')}</select></label><button type="button" class="nupp" data-paku${valitud < 0 ? ' disabled' : ''}>${valitud < 0 ? 'Guess' : `Guess: ${VALD[valitud].n}`}</button></div>`}</div>${l && paevane ? '<div id="katsed"></div>' : ''}${read ? `<h2>How far is the hidden one?</h2><ul class="pakutud">${read}</ul>` : ''}${l ? lisaks(['rahvastik', 'Estonia in numbers']) : ''}`);
  L?.nimi(`Map of Estonia with municipalities. ${$('pealkiri').textContent} ${pakutud.map(i => VALD[i].n).join(', ')}`); L?.uuesti();
}
const jata = () => { if (paevane) mangumalu('paevavald', { p: TANA, L: pakutud.map(i => VALD[i].n) }); };
/** Eelmise päeva kuupäev samal kujul kui TANA. */
const eile = p => new Date(Date.parse(p) - 864e5).toISOString().slice(0, 10);
/** Tänane mäng sai läbi: saadame ainult selle, mitmenda pakkumisega see õnnestus (0: ei õnnestunud), ja loeme järjest lahendatud päevi. */
function loppes() {
  const n = leitud() ? pakutud.length : 0, J = mangumalu('paevavaldJ'); if (J?.p === TANA) return; mangumalu('paevavaldJ', { p: TANA, n: n ? (J?.p === eile(TANA) ? J.n : 0) + 1 : 0 });
  const k = `${TANA.replace(/-/g, '')}k${n}`; if (arvud) { const A = arvud[k] ??= { k: 0, o: 0 }; A.k++; } TABEL.vastus('paevavald', k, n > 0);
}
/** Mitmenda pakkumisega on teised tänase valla ära arvanud. */
function katseteks(T) {
  const e = $('katsed'); if (!e || !arvud) return; const V = [1, 2, 3, 4, 5, 6, 0].map(n => [n, arvud[`${T}k${n}`]?.k || 0]), kokku = V.reduce((a, q) => a + q[1], 0), oma = leitud() ? pakutud.length : 0, mx = Math.max(1, ...V.map(q => q[1])), oigeid = kokku - V[6][1]; if (!kokku) return;
  e.innerHTML = `<h2>How did others do?</h2>${kokku === 1 ? '<p class="mut">You are the first to finish this game today.</p>' : `<p class="mut">${nf(oigeid)} of ${nf(kokku)} players have found today’s municipality.</p><ul class="katsed">${V.map(([n, v]) => `<li${n === oma ? ' class="omarida"' : ''}><span>${n ? `${n} ${n === 1 ? 'guess' : 'guesses'}` : 'not found'}</span><i style="--o:${Math.round(v / mx * 100)}%"></i><b>${nf(v)}</b></li>`).join('')}</ul>`}`;
}
function paku() {
  if (valitud < 0 || labi()) return; pakutud = [...pakutud, valitud]; valitud = -1; muutus9 = performance.now(); if (leitud()) PIDU.oige('', 60); else PIDU.vale(); if (labi() && paevane) loppes(); jata(); document.querySelector('.sisu').scrollTop = 0; naita(); fookusesse(); }
const vali = i => { if (labi() || i < 0 || pakutud.includes(i)) return; valitud = i; naita(); };
const TAUST = ['#0d1238', '#27306b', '#8fa5ff'];
function joonista() {
  const m = MOB(), l = labi(), pidu = PIDU.kaib(), e9 = rahulik.matches ? 1 : piir(0, 1, (performance.now() - muutus9) / 700), e = 1 - (1 - e9) ** 3; if (pidu || e9 < 1) L?.uuesti(); c.save(); c.translate(pidu ? PIDU.nihe() : 0, 0); sihi(eestiRaam(m ? 30 : 46)); if (liigub()) L?.uuesti(); mangumaa(TAUST, '#1b2052'); if (!VALD.length || !D) return c.restore();
  vahele('paevavald', [pakutud.join(), valitud, peidus, l].join('|'), () => kaardil(() => { VALD.forEach((v, i) => { const on = pakutud.includes(i); c.fillStyle = l && i === peidus ? OIGE : on ? aste(SKAALA, kaugus(i).km / 220) : i === valitud ? '#ffe3cc' : '#3f4c98'; c.globalAlpha = on || i === valitud || l && i === peidus ? .9 : .72; c.fill(v.tee); c.globalAlpha = 1; c.lineWidth = px(m ? .7 : 1); c.strokeStyle = '#121846'; c.stroke(v.tee); }); const i = l ? peidus : valitud; if (i >= 0) { c.lineWidth = px(2.2); c.strokeStyle = '#fff'; c.stroke(VALD[i].tee); } }));
  if (pakutud.length && e < 1) { const v = VALD[pakutud.at(-1)], x = PIND.x + v.x * PIND.s, y = PIND.y + v.y * PIND.s; c.strokeStyle = l ? OIGE : PAKUTUD; c.globalAlpha = 1 - e; c.lineWidth = 3; for (const q of [1, .6]) { c.beginPath(); c.arc(x, y, e * q * (m ? 90 : 150), 0, 7); c.stroke(); } c.globalAlpha = 1; }
  if (pakutud.length && !l) { const i = pakutud.at(-1), v = VALD[i], a = suund8(kaugus(i).nurk) * Math.PI / 4, x = PIND.x + v.x * PIND.s, y = PIND.y + v.y * PIND.s, R = (m ? 44 : 78) * Math.max(.45, e), r0 = m ? 14 : 22, sx = Math.sin(a), sy = -Math.cos(a), X = x + sx * R, Y = y + sy * R, o = m ? 8 : 13; c.lineCap = c.lineJoin = 'round'; for (const [v, w] of [['#0f1440', m ? 8 : 12], [PAKUTUD, m ? 4 : 6]]) { c.strokeStyle = v; c.lineWidth = w; c.beginPath(); c.moveTo(x + sx * r0, y + sy * r0); c.lineTo(X, Y); c.moveTo(X - sx * o - sy * o, Y - sy * o + sx * o); c.lineTo(X, Y); c.lineTo(X - sx * o + sy * o, Y - sy * o - sx * o); c.stroke(); } }
  KATE = []; const k = m ? 13 : W > 1500 ? 20 : 17, S = [...new Set([...(l ? [peidus] : []), ...(valitud >= 0 ? [valitud] : []), ...[...pakutud].reverse()])]; for (const i of S) { const v = VALD[i], w = laius(v.n, k) / 2 + 5; pisisilt(v.n, servas(PIND.x + v.x * PIND.s, w), PIND.y + v.y * PIND.s + k * .35, { k, s: '#0f1440' }); }
  c.restore(); if (pidu) PIDU.joonista();
}
manglaadija(async () => {
  [D] = await Promise.all([andmed('mangud'), laeVallad()]); if (VALD.some(v => !D.rahvas[v.n])) throw Error('vallad');
  peidus = tanane(); const M = mangumalu('paevavald'); if (M?.p === TANA && Array.isArray(M.L)) pakutud = M.L.map(n => VALD.findIndex(v => v.n === n)).filter(i => i >= 0).slice(0, KUNI);
  L = lava(joonista, { elav: false, klops: (x, y) => { const v = valdSiin(x, y); if (v) vali(VALD.indexOf(v)); } }); L.C.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') L.osutab(!labi() && !!valdSiin(e.clientX, e.clientY)); });
  $('info').addEventListener('change', e => { if (e.target.id === 'vald') { valitud = +e.target.value; naita(); } });
  $('info').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if ('paku' in b.dataset) paku(); if ('uus' in b.dataset) { paevane = false; pakutud = []; valitud = -1; let i; do i = juhuslik(VALD.length); while (i === peidus); peidus = i; document.querySelector('.sisu').scrollTop = 0; naita(); fookusesse(); } });
  naita(); TABEL.arvud('paevavald', TANA.replace(/-/g, '')).then(A => { arvud = A; katseteks(TANA.replace(/-/g, '')); }); laePind(() => L.uuesti());
});
