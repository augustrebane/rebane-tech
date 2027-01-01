// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Teatrid: Eesti kaart on lava, igas linnas on väike näitelava. Eesriie on lahti, kui valitud päeval on seal vabu kohti. Fail teater.json tuleb iga tund (tooriistad/avaandmed/teater.py): kohad [maja, linn, x, y, aadress], read [algus, lavastus, ingliskeelne nimi, teater, maja number, saal, vabu kohti, märkus]
let AEG, KOIK, E, LINNAD, paev = null, linn = null, lavastus = null, siin = null, L, kirjuta, KOHAD = [], LAHIM = null, avatud = 0;
$('kaarditeade') || $('kaart').insertAdjacentHTML('afterend', '<p id="kaarditeade" class="kaarditeade" role="status" hidden></p>');
const KUUL = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'], KUU = ['Jan', 'Feb', 'March', 'Apr', 'May', 'June', 'July', 'Aug', 'Sept', 'Oct', 'Nov', 'Dec'];
const NADALAL = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], TAHT = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
const nr = d => `${+d.slice(8)}`, paeval = d => `${nr(d)}\u00a0${KUUL[+d.slice(5, 7) - 1]}`, nadalapaev = d => new Date(d + 'T12:00Z').getUTCDay(), suurelt = s => s[0].toUpperCase() + s.slice(1);
/** Kuupäev ja kell Eesti aja järgi: 2027-01-09T19:00. */
const eestis = ms => new Date(ms).toLocaleString('sv-SE', { timeZone: 'Europe/Tallinn' }).slice(0, 16).replace(' ', 'T'), kell = t => t.slice(11).replace(/^0/, '');
const tana = () => eestis(Date.now()).slice(0, 10), homme = () => eestis(Date.now() + 864e5).slice(0, 10), millal = d => d === tana() ? 'today' : d === homme() ? 'tomorrow' : `on ${paeval(d)}`;
const etendust = n => `${n} ${n === 1 ? 'performance' : 'performances'}`, kohta = n => `${nf(n)} free ${n === 1 ? 'seat' : 'seats'}`, summa = A => A.reduce((s, e) => s + e.v, 0);
const seis = () => { const t = eestis(AEG * 1000), vana = Date.now() / 1000 - AEG > 6 * 3600; return `Checked ${millal(t.slice(0, 10))} at ${kell(t.slice(0, 16))}.${vana ? ' We have not received anything newer.' : ''}`; };
/** Koht nii, et sama sõna ei korduks: „Rakvere Teater“, „Ugala Teater, Viljandi“, „VAT Teater, Sakala 3 Teatrimaja, Tallinn“. */
const kus = e => { const a = lame(e.teater), b = lame(e.maja), s = b.includes(a) ? e.maja : a.includes(b) ? e.teater : `${e.teater}, ${e.maja}`; return lame(s).includes(lame(e.linn).slice(0, 5)) ? s : `${s}, ${e.linn}`; };
const MARKUS = { Esietendus: 'Premiere', Lisaetendus: 'Extra performance', Kontrolletendus: 'Preview', 'Viimased etendused': 'Last performances', Uuslavastus: 'New production' };
const kaugus = e => vm(Math.hypot(e.x - siin.x, e.y - siin.y)), paevad = () => [...new Set(E.map(e => e.d))];
/** Teatrid, kes müüvad pileteid mujal. Kui mõni neist ilmub andmetesse, kaob ta siit ise. */
const PUUDU = [['Vanemuine', /vanemuine/i], ['Tallinn City Theatre', /linnateater/i], ['the Estonian Theatre for Young Audiences', /noorsooteater/i], ['Estonia', /estonia/i], ['the Russian Theatre', /vene teater/i], ['Kellerteater', /kellerteater/i], ['Südalinna Teater', /südalinna/i]];

/** Üks etendus loendis; `paevaga`: rea ees on kuupäev, muidu kellaaeg; `veel`: mitu korda sama lavastust hiljem mängitakse. */
function rida(e, paevaga, veel = 0) {
  const m = MARKUS[e.m], kinni = e.m === 'Reserveeritud', vabad = e.v ? `<em>${nf(e.v)}<small>${e.v === 1 ? 'seat' : 'seats'}</small></em>` : `<em class="otsas">${kinni ? 'Reserved' : paevaga ? 'No seats' : ''}</em>`;
  const aeg = paevaga ? `<b class="aeg">${nr(e.d)} ${KUU[+e.d.slice(5, 7) - 1]}${lavastus ? '' : `<small>${TAHT[nadalapaev(e.d)]} ${kell(e.t)}</small>`}</b>` : `<b class="aeg">${kell(e.t)}</b>`;
  const sisu = lavastus ? `<strong>${suurelt(NADALAL[nadalapaev(e.d)])} at ${kell(e.t)}</strong><small>${m ? `<i>${m}.</i> ` : ''}${esc(kus(e))}</small>` : `<strong>${esc(e.n)}</strong><small>${m ? `<i>${m}.</i> ` : ''}${esc(linn && !siin ? kus(e).replace(`, ${linn}`, '') : kus(e))}${siin ? `, ${kaugus(e)}` : ''}${veel ? `. ${veel} more ${veel === 1 ? 'time' : 'times'}` : ''}</small>`;
  return `<li${e.v ? '' : ' class="tais"'}>${lavastus ? `<div>${aeg}<span>${sisu}</span>${vabad}</div>` : `<button type="button" data-l="${esc(e.n)}">${aeg}<span>${sisu}</span>${vabad}</button>`}</li>`;
}
const loend = (A, paevaga) => `<ul class="etendused">${A.map(e => rida(e, paevaga)).join('')}</ul>`;
/** Iga lavastus üks kord: esimene päev, kui on vabu kohti, ja mitu korda veel. */
const lavastused = A => { const G = new Map(); for (const e of A) G.set(e.n, [...(G.get(e.n) || []), e]); return `<ul class="etendused">${[...G.values()].map(Q => [Q.find(e => e.v) || Q[0], Q.length - 1]).sort((a, b) => a[0].t.localeCompare(b[0].t)).slice(0, 8).map(([e, n]) => rida(e, true, n)).join('')}</ul>`; };
/** Lähedal loeb täpne kaugus, kaugemal linn: sama linna etendused on siis kellaaja järgi. */
const kaugel = e => { const d = Math.hypot(e.x - siin.x, e.y - siin.y), [x, y] = LINNAD[e.linn]; return d < 3e4 ? d : Math.max(3e4, Math.hypot(x - siin.x, y - siin.y)); };
/** Päevad: telefonis libisev rida, arvutis kalender. Päev, mil valitud linnas etendusi või vabu kohti ei ole, on tuhm. */
const kalender = () => `<div class="teatripaevad" role="group" aria-label="Choose a day">${[1, 2, 3, 4, 5, 6, 0].map(i => `<i aria-hidden="true">${TAHT[i]}</i>`).join('')}${paevad().map((d, i) => { const on = E.some(e => e.d === d && e.v && (!linn || e.linn === linn)); return `<button type="button" data-p="${d}" aria-pressed="${d === paev}" aria-label="${suurelt(NADALAL[nadalapaev(d)])}, ${paeval(d)}${on ? '' : ', no free seats'}" class="${on ? '' : 'tuhm'}${i && d.slice(8) !== '01' ? '' : ' algab'}" style="--p:${nadalapaev(d) || 7}"><small>${TAHT[nadalapaev(d)]}</small><b>${+d.slice(8)}</b><small>${KUU[+d.slice(5, 7) - 1]}</small></button>`; }).join('')}</div>`;

/** Päevad on paneeli alguses oma kastis: rida ei keri vajutades tagasi ja nupp jääb klaviatuuri jaoks valituks. */
function naitaPaevi() {
  const K = $('paevad'), rada = K.querySelector('.teatripaevad')?.scrollLeft, f = K.contains(document.activeElement) && document.activeElement.dataset.p; K.innerHTML = `${linn || siin || lavastus ? tagasiNool(lavastus ? 'All productions' : 'All of Estonia') : ''}${lavastus ? '' : kalender()}`;
  const r = K.querySelector('.teatripaevad'), b = r?.querySelector('[aria-pressed=true]'); if (!b) return; r.scrollLeft = rada ?? 0; if (b.offsetLeft < r.scrollLeft + 20 || b.offsetLeft + b.offsetWidth > r.scrollLeft + r.clientWidth - 20) r.scrollTo({ left: b.offsetLeft - r.clientWidth / 2 + b.offsetWidth / 2, behavior: rada == null || rahulik.matches ? 'instant' : 'smooth' }); if (f) b.focus({ preventScroll: true });
}
/** Mida kaart praegu näitab: linn → [vabu kohti, etendusi]. */
const nahtaval = () => { const N = {}; for (const e of E) if (lavastus ? e.n === lavastus : e.d === paev) { const q = N[e.linn] ||= [0, 0]; q[0] += e.v; q[1]++; } return N; };
function naita() {
  const nyyd = eestis(Date.now()); E = KOIK.filter(e => e.t > nyyd); if (!E.length) { $('pealkiri').textContent = 'No performances are on sale right now'; $('alapealkiri').textContent = seis(); $('paevad').innerHTML = ''; sisuks('<p>New performances appear here once theatres put them on sale.</p>'); return L?.uuesti(); }
  if (lavastus && !E.some(e => e.n === lavastus)) lavastus = null; if (!paev || !E.some(e => e.d === paev)) paev = (E.find(e => e.v) || E[0]).d;
  const P = E.filter(e => e.d === paev && (!linn || e.linn === linn)).sort((a, b) => (siin ? kaugel(a) - kaugel(b) : 0) || a.t.localeCompare(b.t)), V = P.filter(e => e.v), T = P.filter(e => !e.v), kokku = summa(V), D = millal(paev), paika = new Set(P.map(e => e.linn)).size;
  const puudu = PUUDU.filter(q => !E.some(e => q[1].test(e.teater))).map(q => q[0]); let h, a, s;
  const valikud = `<label class="ametivalik">Looking for a particular play?<select class="lavastus"><option value="">All productions</option>${[...new Set(E.map(e => e.n))].sort((a, b) => a.localeCompare(b, 'et')).map(n => `<option${n === lavastus ? ' selected' : ''}>${esc(n)}</option>`).join('')}</select></label>`;
  const lopp = `<p class="mut">We ask Piletimaailm for the number of free seats once an hour. Seats may sell out in between.</p>${puudu.length ? `<h2>Not every theatre is here</h2><p>We show theatres that sell tickets through Piletimaailm. We have no data for ${puudu.length > 1 ? `${puudu.slice(0, -1).join(', ')} and ${puudu.at(-1)}` : puudu[0]}.</p>` : ''}`;
  if (lavastus) {
    const A = E.filter(e => e.n === lavastus), B = A.filter(e => e.v), tr = [...new Set(A.map(e => e.teater))].join(', ');
    const n = A.length, k = B.length; h = `„${lavastus}“`; a = `${tr}. ${n === 1 ? k ? 'One performance, with free seats.' : 'One performance, no free seats.' : `${n} performances, ${k === n ? 'all with free seats' : k ? `${k} with free seats` : 'no free seats'}.`}\n${seis()}`; s = `<h2>When is it on?</h2>${loend(A, true)}${valikud}${lopp}`;
  } else {
    const jargmised = linn ? E.filter(e => e.linn === linn && e.d > paev) : siin ? E.filter(e => e.d > paev && e.v && Math.hypot(e.x - siin.x, e.y - siin.y) < 5e4) : [], lahim = LAHIM = siin && !lavastus ? V[0] : null;
    h = linn ? P.length ? V.length ? `${linn}: ${kohta(kokku)} in theatres ${D}` : `${linn}: no free seats in theatres ${D}` : `${linn}: no performances ${D}` : lahim ? `Nearest free seat in a theatre: ${lahim.linn}, ${kaugus(lahim)}` : V.length ? `${kohta(kokku)} in theatres ${D}` : `No free seats in theatres ${D}`;
    a = lahim ? `${lahim.n.length > 30 ? lahim.n.slice(0, 28).trim() + ' …' : lahim.n}, ${D} at ${kell(lahim.t)}.\n${seis()}` : `${P.length ? `${etendust(P.length)}${paika > 1 ? ` in ${paika} places` : ''}.` : 'Choose another day or town.'}\n${seis()}`;
    const paevakiri = `${suurelt(NADALAL[nadalapaev(paev)])}, ${paeval(paev)}`; s = `${siin?.umbes ? `<p class="mut umbkaudne">Your location is approximate, within ${vm(siin.umbes)}.</p>` : ''}${V.length ? `<h2>${paevakiri}${siin ? ' <small>Nearest first</small>' : ''}</h2>${loend(V)}` : ''}${T.length ? `<h2>No free seats${V.length ? '' : ` <small>${paevakiri}</small>`}</h2>${loend(T)}` : ''}${jargmised.length ? `<h2>Next performances <small>${linn || 'Within 50 km of you, with free seats'}</small></h2>${lavastused(jargmised)}` : ''}${valikud}${lopp}`;
  }
  $('pealkiri').textContent = h; $('alapealkiri').textContent = a; naitaPaevi(); sisuks(s);
  L?.nimi(`A map of Estonia like a theatre stage: every town with a performance has a small stage. ${h}. ${a.replace('\n', ' ')}`); L?.uuesti();
}

/* ---- Joonis ---- */
const PUNA = ['#d23b52', '#a92440', '#7d1530'], KULD = '#f3c27d', nait = {};
/** Väike näitelava, mille põranda keskkoht on (x, y): `s` on laius ja `o` see, kui lahti on eesriie. */
function naitelava(x, y, s, o, esile) {
  const h = s * .8, a = x - s / 2, b = y - h, r = s * .1; if (o > .02) hele(x, y - h * .45, s * (esile ? 1.5 : 1.15), '#ffb765', (esile ? .6 : .36) * o);
  c.save(); c.beginPath(); c.roundRect(a, b, s, h, [r, r, 0, 0]); c.fillStyle = '#1b0a1d'; c.fill(); c.clip(); if (o > .02) { const g = c.createRadialGradient(x, y, 0, x, y - h * .2, s * .62); g.addColorStop(0, '#fff0c9'); g.addColorStop(.45, '#ffc470'); g.addColorStop(1, '#8a3a2c'); c.globalAlpha = o; c.fillStyle = g; c.fillRect(a, b, s, h); c.globalAlpha = 1; }
  for (const k of [-1, 1]) { const X = x + k * s / 2, u = s / 2 * (1 - .3 * o), v = s / 2 * (1 - .74 * o); for (const [q, w] of [[1, 0], [.68, 1], [.34, 2]]) { c.fillStyle = PUNA[w]; c.beginPath(); c.moveTo(X, b); c.lineTo(X - k * u * q, b); c.quadraticCurveTo(X - k * u * q * .95, y - h * .34, X - k * v * q, y); c.lineTo(X, y); c.closePath(); c.fill(); } }
  c.fillStyle = '#e2566a'; c.beginPath(); c.moveTo(a, b); for (let i = 0; i < 4; i++) c.arc(a + s * (i + .5) / 4, b + h * .1, s / 8, Math.PI, 0, true); c.lineTo(a + s, b); c.closePath(); c.fill(); c.restore();
  kast(a - s * .06, y - 1, s * 1.12, Math.max(2.5, s * .075), 2, KULD); if (esile) { c.strokeStyle = '#fff'; c.lineWidth = MOB() ? 1.6 : 2.2; c.beginPath(); c.roundRect(a - 2, b - 2, s + 4, h + 3, [r + 2, r + 2, 2, 2]); c.stroke(); }
}
/** Suur eesriie kaardi ees: avaneb lehe alguses, arvutis jääb lava äär paremale ja üles näha. */
function eesriie(p) {
  const x0 = vasakult(), lai = W - x0, aar = MOB() ? 0 : 36, w = lai / 2 * (1 - p); for (const k of [0, 1]) {
    const q = Math.max(w, k ? aar : 0); if (q < 1) continue; const n = Math.max(3, Math.round(q / 40)), f = q / n; for (let i = 0; i < n; i++) { const X = k ? W - q + i * f : x0 - 8 + i * f, g = c.createLinearGradient(X, 0, X + f, 0); g.addColorStop(0, '#4d0a20'); g.addColorStop(.42, '#b02a43'); g.addColorStop(1, '#5d0f26'); c.fillStyle = g; c.fillRect(X, 0, f + 1, H); }
  }
  if (!aar) return; const n = Math.max(4, Math.round(lai / 120)), f = lai / n; for (let i = 0; i < n; i++) { const X = x0 + i * f, g = c.createLinearGradient(0, 0, 0, 34); g.addColorStop(0, '#5d0f26'); g.addColorStop(1, '#bd3049'); c.fillStyle = g; c.beginPath(); c.moveTo(X, 0); c.bezierCurveTo(X + f * .12, 40, X + f * .88, 40, X + f, 0); c.closePath(); c.fill(); c.strokeStyle = KULD; c.lineWidth = 2; c.beginPath(); c.moveTo(X, 0); c.bezierCurveTo(X + f * .12, 40, X + f * .88, 40, X + f, 0); c.stroke(); }
}
function joonista() {
  const m = MOB(), ruum = m ? 0 : 6.53 * 46 / Math.max(200, vaba().w - 46); PIND.eesti[2] = KOGU_EESTI[2] + ruum; joonistaPind(); c.fillStyle = 'rgba(38,8,34,.34)'; c.fillRect(0, 0, W, H); if (!E) return eesriie(0);
  const N = nahtaval(), lahim = LAHIM; let liigub = false; KOHAD = []; KATE = [];
  const A = Object.entries(LINNAD).map(([n, [X, Y]]) => { const q = N[n], siht = q ? (m ? 20 : 32) + Math.sqrt(q[0]) * (m ? .95 : 1.5) : 0, s = lahene(nait, 's' + n, siht, .2), o = lahene(nait, 'o' + n, q?.[0] ? 1 : 0, .16), [x, y] = lestis(X, Y); if (Math.abs(s - siht) > .3 || Math.abs(o - (q?.[0] ? 1 : 0)) > .01) liigub = true; return { n, q, s, o, x, y, esile: n === linn || n === lahim?.linn }; });
  const ees = A.filter(a => a.s > 4).sort((a, b) => a.esile - b.esile || a.y - b.y); for (const a of A) if (a.s <= 4) { c.fillStyle = 'rgba(255,214,170,.55)'; c.beginPath(); c.arc(a.x, a.y, m ? 2 : 3, 0, 7); c.fill(); KOHAD.push([a.n, a.x, a.y, 22]); }
  if (siin) { const [x, y] = lestis(siin.x, siin.y); if (lahim) { c.strokeStyle = '#fff'; c.lineWidth = m ? 2 : 2.6; c.setLineDash([2, 7]); c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y); c.lineTo(...lestis(...LINNAD[lahim.linn])); c.stroke(); c.setLineDash([]); } KATE.push([x - 10, y - 10, x + 10, y + 10]); }
  for (const a of ees) { naitelava(a.x, a.y, a.s, a.o, a.esile); KOHAD.push([a.n, a.x, a.y - a.s * .4, Math.max(22, a.s * .62)]); KATE.push([a.x - a.s * .5, a.y - a.s * .8, a.x + a.s * .5, a.y + 3]); }
  if (siin) { const [x, y] = lestis(siin.x, siin.y); for (const [r, v] of [[m ? 8 : 10, '#fff'], [m ? 5 : 6.5, '#3f78e6']]) { c.fillStyle = v; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); } }
  // Nimi ja vabade kohtade arv käivad koos: kõigepealt lava alla, siis peale, siis kõrvale. Suuremad enne
  const k = m ? 12 : W > 1500 ? 18 : 15; for (const a of [...ees].filter(a => a.q).sort((a, b) => b.esile - a.esile || b.q[0] - a.q[0])) {
    const t = a.q[0] ? kohta(a.q[0]).replace(' free', '') : 'no seats', w = Math.max(laius(a.n, k, 800), laius(t, k - 1, 600)) / 2 + 3, h = k * 2 + 4, kohad = [[a.x, a.y + h + 5], [a.x, a.y - a.s * .8 - 5], [a.x + a.s / 2 + w + 5, a.y], [a.x - a.s / 2 - w - 5, a.y]];
    for (const [X, Y] of kohad) { const x = servas(X, w); if (!mahub(x, Y, w * 2, h)) continue; silt(a.n, x, Y - k - 2, { k, p: 800, v: a.esile ? '#ffd0a6' : '#fff', s: '#1a0a26' }); silt(t, x, Y - 1, { k: k - 1, p: 600, v: a.q[0] ? KULD : '#c3b4cc', s: '#1a0a26' }); break; }
  }
  for (const a of A) if (!a.q && (SUUM.z >= 2 || a.n === linn || /^(Tallinn|Tartu|Pärnu|Narva|Viljandi|Rakvere|Kuressaare|Võru|Haapsalu|Paide)$/.test(a.n))) pisisilt(a.n, servas(a.x, laius(a.n, k - 1, 600) / 2 + 4), a.y + k + 4, { k: k - 1, p: 600, v: '#b9b4d6', s: '#1a0a26', l: 3 });
  if (rahulik.matches) avatud = 1; if (avatud < 1) { avatud = Math.min(1, avatud + .022); liigub = true; } eesriie(1 - (1 - avatud) ** 3); if (liigub) L.uuesti();
}
const linnAll = (x, y) => KOHAD.map(([n, a, b, r]) => [Math.hypot(a - x, b - y) / r, n]).filter(q => q[0] < 1).sort((a, b) => a[0] - b[0])[0]?.[1];

(async () => {
  $('info').innerHTML = '<p class="ootab">Loading performances …</p>'; let d; try { d = await andmed('teater'); } catch (e) { return viga($('info'), e); }
  AEG = d.aeg; KOIK = d.read.map(([t, n, en, teater, i, saal, v, m]) => ({ t, d: t.slice(0, 10), n: document.documentElement.lang === 'en' && en || n, teater, maja: d.kohad[i][0], linn: d.kohad[i][1], x: d.kohad[i][2], y: d.kohad[i][3], saal, v, m }));
  E = KOIK.filter(e => e.t > eestis(Date.now())); LINNAD = {}; for (const [, n, x, y] of d.kohad) (LINNAD[n] ||= []).push([x, y]); for (const n in LINNAD) { const Q = LINNAD[n]; LINNAD[n] = [0, 1].map(i => Q.reduce((s, q) => s + q[i], 0) / Q.length); }
  const ules = () => { document.querySelector('.sisu').scrollTop = 0; }, pane = (k, l, v) => { siin = k; linn = l; lavastus = v; naita(); ules(); }, algusesse = () => pane(null, null, null), tyhjaks = () => { kirjuta(''); ajalukku(location.pathname); algusesse(); };
  /** Linn ja lavastus on ka aadressiribal: telefoni tagasinupp viib eelmise vaate juurde ja linki saab jagada. */
  const ava = h => { const q = h.match(/^(linn|lavastus)=(.+)$/); if (!q || !(q[1] === 'linn' ? LINNAD[q[2]] : KOIK.some(e => e.n === q[2]))) return false; if (q[1] === 'linn') { const A = E?.length ? E.filter(e => e.linn === q[2]) : []; if (A.length && !A.some(e => e.d === paev)) paev = (A.find(e => e.v) || A[0]).d; pane(null, q[2], null); } else pane(siin, linn, q[2]); return true; };
  const mine = (voti, v) => { kirjuta(''); ajalukku(`#${encodeURIComponent(`${voti}=${v}`)}`); ava(`${voti}=${v}`); fookusesse(); }, vali = k => { ajalukku(kohaAadress(k)); leheKoht(1); pane(k, null, null); }, siit = (lon, lat) => kaardilt(lon, lat, k => { kirjuta(k.t); vali(k); });
  L = lava(joonista, { elav: false, klops: (x, y) => { const n = linnAll(x, y); if (n) mine('linn', n); } }); L.C.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') L.osutab(!!linnAll(e.clientX, e.clientY)); });
  kirjuta = otsing($('otsi'), $('vasted'), aadressid, k => { SUUM.mine(1); vali(k); }, algusesse); ajalugu.taasta = h => { if (ava(h)) { kirjuta(''); return true; } const k = h && (ajalugu.kohad.get(h) || lingiKoht()); if (h && !k) return false; kirjuta(k ? k.t : ''); pane(k || null, null, null); return true; };
  document.querySelector('.sisu').addEventListener('click', e => { const b = e.target.closest('[data-p], [data-l], .tagasi'); if (!b) return; if (b.dataset.p) { paev = b.dataset.p; return naita(); } if (b.dataset.l) return mine('lavastus', b.dataset.l); if (!lavastus) return tyhjaks(); lavastus = null; if (siin) { kirjuta(siin.t); ajalukku(kohaAadress(siin)); } else ajalukku(linn ? `#${encodeURIComponent(`linn=${linn}`)}` : location.pathname); naita(); ules(); fookusesse(); });
  $('info').addEventListener('change', e => { if (!e.target.matches('.lavastus')) return; if (e.target.value) mine('lavastus', e.target.value); else { lavastus = null; ajalukku(location.pathname); algusesse(); } });
  const link = lingiKoht(); if (link) { kirjuta(link.t); onKoht(link); pane(link, null, null); } else if (!ava(kohaTunnus(location.hash))) { naita(); meenuta(k => { kirjuta(k.t); vali(k); }); } alusta(siit, Promise.resolve()); laePind(() => L.uuesti());
})();
