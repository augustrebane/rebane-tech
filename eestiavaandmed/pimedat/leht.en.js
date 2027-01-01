// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Kui pika raja jõuab enne loojangut läbi: päikese kõrguse arvutame ise (ligikaudne valem, täpsus umbes minut), rajad ja pikkused on RMK-lt (andmed/rmk.json)
const RD = Math.PI / 180, TEMPO = [[2.5, 'With children', '2.5 km/h'], [3.5, 'At ease', '3.5 km/h'], [5, 'Fast', '5 km/h']], TARTU = { t: 'Tartu', x: 659300, y: 6474000 }, MIN = 6e4, VEERAND = 15;
let R = [], L, siin = TARTU, oma = false, homme = 0, tempo = 3.5, algus = 0, rada = null, riba, mitu = 6, PS, X = {}, kirjuta = () => {};
/** Päikese kõrgus kraadides hetkel `t` (ms). */
function korgus(t, la, lo) { const d = t / 864e5 - 10957.5, g = (357.529 + .98560028 * d) * RD, l = (280.459 + .98564736 * d + 1.915 * Math.sin(g) + .02 * Math.sin(2 * g)) * RD, e = 23.439 * RD, ra = Math.atan2(Math.cos(e) * Math.sin(l), Math.cos(l)), de = Math.asin(Math.sin(e) * Math.sin(l)), h = (280.46061837 + 360.98564736629 * d + lo) * RD - ra; return Math.asin(Math.sin(la * RD) * Math.sin(de) + Math.cos(la * RD) * Math.cos(de) * Math.cos(h)) / RD; }
const KELL = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Tallinn', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }), kell = t => KELL.format(t).replace(/^0/, ''), minutid = t => { const [a, b] = KELL.format(t).split(':'); return a * 60 + +b; };
/** Päeva algus Eesti aja järgi ning tõus, loojang ja hämaruse lõpp (päike 6 kraadi allpool silmapiiri). Kesksuvel hämarus põhjas ei lõpegi. */
function paevaAjad() {
  const nyyd = Date.now(), p = nyyd - minutid(nyyd) * MIN - nyyd % MIN + homme * 864e5, [lo, la] = LEST.ll(siin.x, siin.y), h = t => korgus(t, la, lo); let kesk = p; for (let t = p + 10 * 36e5; t < p + 16 * 36e5; t += 5 * MIN) if (h(t) > h(kesk)) kesk = t;
  const otsi = (a, b, k) => { if ((h(a) > k) === (h(b) > k)) return null; for (let i = 0; i < 24; i++) { const c = (a + b) / 2; (h(c) > k) === (h(a) > k) ? a = c : b = c; } return Math.round(b / MIN) * MIN; }; return { p, h, touseb: otsi(p, kesk, -.833), loojub: otsi(kesk, kesk + 432e5, -.833), pime: otsi(kesk, kesk + 432e5, -6), korgeim: h(kesk) };
}
const kestab = m => { m = Math.round(m); const t = Math.floor(m / 60), q = m % 60; return [t && `${t} h`, (q || !t) && `${q} min`].filter(Boolean).join(' '); }, aega = () => (PS.loojub - algus) / 36e5, jouab = () => Math.max(0, aega() * tempo), lopp = r => algus + r.k / tempo * 36e5, tagasiKell = r => algus + 2 * r.k / tempo * 36e5;
const valmis = r => Math.ceil(lopp(r) / MIN) * MIN, rida = r => `<li><button type="button" data-r="${r.nr}" aria-pressed="${rada === r}"><b>${esc(r.n)}</b><small>${[rmkKm(r.k), kestab(r.k / tempo * 60), r.ring ? `back at ${kell(valmis(r))}` : `at the far end at ${kell(valmis(r))}`].join(', ')}</small><u>${vm(r.d)}</u></button></li>`;
/** Valitud raja kaart: millal valmis, kas rada on avatud ja kust peatusest saab. */
const kaardike = () => { if (!rada) return ''; const v = Math.round((PS.loojub - valmis(rada)) / MIN); return `<div class="fakt paevakast"><b>${esc(rada.n)}</b><p>${rmkKm(rada.k)}, ${kestab(rada.k / tempo * 60)}. ${rada.ring ? 'You are back' : 'You reach the far end'} at ${kell(valmis(rada))}, ${v >= 0 ? `${kestab(v)} before sunset` : `${kestab(-v)} after sunset`}.</p>${rada.ring ? '' : `<p>The trail is not a loop. Walking back the same way, you return at ${kell(Math.ceil(tagasiKell(rada) / MIN) * MIN)}${tagasiKell(rada) > PS.loojub ? ', when it is already dark or dusky' : ''}.</p>`}</div>${(rada.T || []).map(rmkTeateKast).join('')}<dl class="selgitus rmk"><div>${rmkBuss(rada.o)}</div></dl><div class="kiibid"><button type="button" data-g="1">Save the trail to your phone</button></div>`; };
function naita() {
  const km = jouab(), S = R.filter(r => lopp(r) <= PS.loojub), E = R.filter(r => lopp(r) > PS.loojub).slice(0, 3), tana = homme ? 'tomorrow' : 'today'; $('pealkiri').textContent = 'How long a trail can you finish before dark?'; $('alapealkiri').textContent = `The sun sets at ${kell(PS.loojub)} ${tana}.`;
  sisuks(`<p class="suur">Up to ${rmkKm(Math.floor(km * 10) / 10)}.<small>${homme ? 'Tomorrow' : 'Today'}, starting at ${kell(algus)}, ${TEMPO.find(q => q[0] === tempo)[2]}. ${kestab(aega() * 60)} until sunset. Drag the hiker to see where you will be at any time.</small></p>${kaardike()}${X.tana ? valik('h', [[0, 'Today'], [1, 'Tomorrow']], homme, 'Day') : ''}${valik('v', TEMPO, tempo, 'How fast do you walk?')}
<h2>${S.length ? `You can finish before sunset <small>Distance from ${esc(siin.t)}</small>` : 'No nearby trail can be finished'}</h2>${S.length ? `<ul class="kohad">${S.slice(0, mitu).map(rida).join('')}</ul>${S.length > mitu ? '<button type="button" class="nupp vaikne veelnupp" data-m="1">Show more</button>' : ''}` : '<p>Start earlier or choose tomorrow.</p>'}${E.length ? `<h2>Nearby, but too long to finish by then</h2><ul class="kohad">${E.map(rida).join('')}</ul>` : ''}
<h2>Sun</h2>${faktid([['Rises', kell(PS.touseb)], ['Sets', kell(PS.loojub)], ['Fully dark', PS.pime ? kell(PS.pime) : 'stays dusky']])}${oma ? `<h2 class="veel">More about this place</h2><div class="lingid">${siia(siin, ['matk', 'paike', 'oo', 'loomad'])}</div>` : ''}`);
  L?.nimi(`The hike starts at ${kell(algus)}, the sun sets at ${kell(PS.loojub)}, and by then you can walk ${k1(km)} km`); L?.uuesti();
}
/** Uus päev või koht: liugur käib päikesetõusust kuni pool tundi enne loojangut. */
function sea(hoia) {
  PS = paevaAjad(); const nyyd = Date.now(), a = Math.ceil(minutid(PS.touseb) / VEERAND) * VEERAND, b = Math.floor((minutid(PS.loojub) || 1440) / VEERAND) * VEERAND - 30; X.tana = homme ? X.tana : true; const soov = hoia ? minutid(algus) : homme ? 600 : Math.ceil(minutid(nyyd) / VEERAND) * VEERAND, v = Math.min(b, Math.max(a, soov)); algus = PS.p + v * MIN; X.a = a; X.b = b;
  const samm = b - a > 720 ? 240 : 120, H_ = []; for (let q = Math.ceil(a / samm) * samm; q <= b; q += samm) if (q - a > 40 && b - q > 40) H_.push(q); riba?.peata();
  riba = ajariba({ min: 0, max: (b - a) / VEERAND, v: (v - a) / VEERAND, nimi: 'Start of the hike', tekst: q => kell(PS.p + (a + q * VEERAND) * MIN), margid: [a, ...H_, b].map(q => [(q - a) / VEERAND, kell(PS.p + q * MIN)]), mangi: 3, muutus: q => { algus = PS.p + (a + q * VEERAND) * MIN; naita(); } }); naita();
}
function lahemal() { for (const r of R) r.d = Math.hypot(r.x - siin.x, r.y - siin.y); R.sort((a, b) => a.d - b.d); mitu = 6; }
/* ---- Joonis: vasakult paremale käib aeg, taevas ja mets on iga hetke valguses ---- */
const TAEVAD = [[-14, '#060922', '#131a45'], [-7, '#0f1540', '#3a3d78'], [-3, '#232b66', '#b0627f'], [0, '#3b4a8e', '#ff9a58'], [5, '#4b7cc4', '#ffdca6'], [14, '#3f86d6', '#bfe2fa']];
const taevaVarv = (h, i) => { if (h <= TAEVAD[0][0]) return TAEVAD[0][i]; for (let k = 1; k < TAEVAD.length; k++) if (h < TAEVAD[k][0]) { const [a, , ] = TAEVAD[k - 1], u = (h - a) / (TAEVAD[k][0] - a); return segu(TAEVAD[k - 1][i], TAEVAD[k][i], u); } return TAEVAD.at(-1)[i]; }, valge = h => piir(0, 1, (h + 7) / 12);
const PUUD = Array.from({ length: 90 }, (_, i) => [(i * .61803 + .13) % 1, .55 + ((i * 37) % 23) / 34, i % 3]);
function kuusk(x, y, s, v) { c.fillStyle = v; c.beginPath(); for (let i = 0; i < 3; i++) { const w = s * (.2 + i * .1), t = y - s + i * s * .27; c.moveTo(x, t); c.lineTo(x + w, t + s * .4); c.lineTo(x - w, t + s * .4); } c.rect(x - s * .035, y - s * .12, s * .07, s * .14); c.fill(); }
/** Matkaja: seljakott, kepp ja sammud. Pimedas põleb pealamp. */
function matkaja(x, y, s, t, pime) {
  const a = Math.sin(t / 170) * .5, must = '#1a1430'; if (pime > .05) { c.save(); c.globalAlpha = pime; const g = c.createLinearGradient(x + s * .1, 0, x + s * 2.6, 0); g.addColorStop(0, 'rgba(255,240,180,.75)'); g.addColorStop(1, 'rgba(255,240,180,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(x + s * .12, y - s * .9); c.lineTo(x + s * 2.6, y - s * 1.1); c.lineTo(x + s * 2.6, y + s * .1); c.closePath(); c.fill(); c.restore(); }
  c.lineCap = 'round'; c.strokeStyle = must; c.lineWidth = s * .13; for (const q of [a, -a]) { c.beginPath(); c.moveTo(x, y - s * .42); c.lineTo(x + Math.sin(q) * s * .3, y); c.stroke(); } c.lineWidth = s * .05; c.beginPath(); c.moveTo(x + s * .26, y - s * .56); c.lineTo(x + s * .36 - a * s * .2, y); c.stroke();
  kast(x - s * .3, y - s * .84, s * .2, s * .36, s * .07, '#2f6b43'); kast(x - s * .12, y - s * .84, s * .25, s * .46, s * .1, '#ff6a2c'); c.strokeStyle = '#ff6a2c'; c.lineWidth = s * .09; c.beginPath(); c.moveTo(x + s * .02, y - s * .72); c.lineTo(x + s * .26, y - s * .56); c.stroke(); c.fillStyle = '#ffd9b8'; c.beginPath(); c.arc(x + s * .02, y - s * .97, s * .13, 0, 7); c.fill(); c.fillStyle = '#c0262d'; c.beginPath(); c.arc(x + s * .02, y - s * 1.0, s * .135, Math.PI, 0); c.fill();
}
function joonista(t) {
  const r = vaba(), m = MOB(), x0 = m ? 0 : r.x - 34, aken = Math.max(PS.loojub + 100 * MIN - algus, 150 * MIN), s0 = r.x + (m ? 26 : 40), lai = r.x + r.w - s0 - (m ? 6 : 20), ajast = q => s0 + (q - algus) / aken * lai, ajaks = x => algus + (x - s0) / lai * aken, hor = r.y + r.h * .6, maa = x => hor + r.h * (.2 + .035 * Math.sin(x / (m ? 58 : 110) + 1) + .02 * Math.sin(x / (m ? 23 : 47)));
  const riie = m ? 5 : 8; for (let x = 0; x < W; x += riie) { const h = PS.h(ajaks(x)), g = c.createLinearGradient(0, r.y - 40, 0, hor + 10); g.addColorStop(0, taevaVarv(h, 1)); g.addColorStop(1, taevaVarv(h, 2)); c.fillStyle = g; c.fillRect(x, 0, riie + 1, H); }
  for (const [a, b, q] of TAHED) { const x = a * W, h = PS.h(ajaks(x)); if (h > -4) continue; c.globalAlpha = piir(0, 1, (-h - 4) / 8) * (.35 + .4 * Math.abs(Math.sin(t / 1700 + a * 40))); c.fillStyle = '#fff'; c.beginPath(); c.arc(x, b * (hor - 30), q, 0, 7); c.fill(); } c.globalAlpha = 1;
  // Päikese tee: kõrgus on sama päeva kõrgeima seisu suhtes
  const kohal = h => hor - 8 - Math.max(-6, h) / Math.max(12, PS.korgeim) * (hor - r.y - (m ? 44 : 90)), kand = X.kasi !== undefined ? piir(0, 1, (X.kasi - s0) / lai) : rahulik.matches ? X.paik ?? .3 : (t / 26000 + (X.nihe || 0)) % 1, tk = algus + kand * aken, xk = ajast(tk), hk = PS.h(tk); X.kand = kand; X.t = t;
  c.setLineDash([2, 7]); c.lineCap = 'round'; c.lineWidth = 2.4; c.strokeStyle = 'rgba(255,255,255,.65)'; c.beginPath(); for (let q = algus; q <= PS.loojub; q += 5 * MIN) c.lineTo(ajast(q), kohal(PS.h(q))); c.stroke(); c.setLineDash([]);
  if (hk > -2) { const y = kohal(hk); hele(xk, y, m ? 54 : 90, '#ffe08a', .8); c.fillStyle = hk > 6 ? '#fff3c4' : '#ffb25e'; c.beginPath(); c.arc(xk, y, m ? 11 : 17, 0, 7); c.fill(); }
  // Tagumine mets, maapind ja rada; värv sõltub valgusest samas kohas
  /** Maapind: sujuv serv, värv veeru kaupa valguse järgi. */
  const pind = (kus, pime, helge) => { c.save(); c.beginPath(); c.moveTo(0, H); for (let x = 0; x <= W + 6; x += 6) c.lineTo(x, kus(x)); c.lineTo(W + 6, H); c.closePath(); c.clip(); for (let x = 0; x < W; x += riie) { c.fillStyle = segu(pime, helge, valge(PS.h(ajaks(x))) * .9); c.fillRect(x, hor - 20, riie + 1, H); } c.restore(); };
  pind(x => hor + r.h * (.035 + .012 * Math.sin(x / (m ? 70 : 140))), '#0a0f2c', '#336e50');
  for (const [a, k, l] of PUUD) { const x = a * (W + 60) - 30, v = valge(PS.h(ajaks(x))); if (l) kuusk(x, hor + r.h * .13, r.h * .22 * k * (m ? 1 : .9), segu('#0c1233', l === 1 ? '#4d8a63' : '#3d7a58', v * .9)); }
  pind(x => maa(x) - r.h * .07, '#090d28', '#2c6644');
  c.lineCap = 'round'; const joonRada = (w, f) => { for (let x = s0; x < ajast(algus + aken); x += riie) { c.strokeStyle = f(valge(PS.h(ajaks(x)))); c.lineWidth = w; c.beginPath(); c.moveTo(x, maa(x)); c.lineTo(x + riie, maa(x + riie)); c.stroke(); } }; joonRada(m ? 9 : 14, v => segu('#2a2747', '#e9cf9a', v));
  // Kilomeetrid raja all
  const kmLai = lai / (aken / 36e5 * tempo), S_ = [1, 2, 5, 10].find(q => q * kmLai > (m ? 46 : 64)) || 20, kk = m ? 12 : 14; for (let k = 0; k * kmLai <= lai - 12; k += S_) { const x = s0 + k * kmLai, y = maa(x); c.fillStyle = '#fff'; c.beginPath(); c.arc(x, y, m ? 3 : 4, 0, 7); c.fill(); silt(k ? `${k} km` : kell(algus), Math.max(x, k ? 0 : r.x + (m ? 26 : 36)), y + (m ? 20 : 27), { k: kk, p: 700, s: '#0b1030' }); }
  // Loojangu joon
  const xl = ajast(PS.loojub), yl = maa(xl); c.setLineDash([5, 5]); c.lineWidth = 2; c.strokeStyle = 'rgba(255,255,255,.85)'; c.beginPath(); c.moveTo(xl, r.y + (m ? 34 : 62)); c.lineTo(xl, yl - 6); c.stroke(); c.setLineDash([]);
  const lt = `Sunset ${kell(PS.loojub)}`, lk = m ? 14 : 19, lw = laius(lt, lk, 800) / 2; silt(lt, piir(r.x + lw, r.x + r.w - lw, xl), r.y + (m ? 26 : 50), { k: lk, p: 800 }); if (PS.pime && PS.pime < algus + aken - 12 * MIN && !m) silt(`Dark ${kell(PS.pime)}`, Math.min(ajast(PS.pime), r.x + r.w - 40), hor - r.h * .3, { k: 15, v: '#cdd6ff' });
  // Rajad lippudena: lähimad, mille lõpp mahub pildile
  const F = []; for (const q of rada ? [rada, ...R] : R) { const x = ajast(lopp(q)); if (F.length >= (m ? 3 : 5) || x > r.x + r.w - 6 || F.some(f => Math.abs(f[0] - x) < (m ? 30 : 60) || f[1] === q)) continue; F.push([x, q]); } F.sort((a, b) => a[0] - b[0]);
  X.lipud = []; const k = m ? 12.5 : 15, alus_ = Math.min(...F.map(f => maa(f[0]))) - (m ? 38 : 58), READ = []; const L_ = F.map(([x, q]) => {
    const on = q === rada, jm = lopp(q) <= PS.loojub, nimi = q.n.length > (m ? 28 : 40) ? q.n.slice(0, m ? 27 : 39) + '…' : q.n, w = laius(nimi, k, 700) + 16, bx = piir(r.x, r.x + r.w - w, x - 10); let i = READ.findIndex(e => e < bx - 8); if (i < 0) i = READ.length; READ[i] = bx + w;
    return { x, q, nimi, w, bx, y: alus_ - i * k * 2.05, v: on ? '#ff6a2c' : jm ? '#fff' : '#48507e', s: on || !jm ? '#fff' : '#1a2050' };
  });
  for (const f of L_) { c.lineWidth = 2.6; c.strokeStyle = f.v; c.beginPath(); c.moveTo(f.x, maa(f.x) - 2); c.lineTo(f.x, f.y); c.stroke(); } for (const f of L_) { kast(f.bx, f.y - k * 1.6, f.w, k * 1.7, 7, f.v); silt(f.nimi, f.bx + f.w / 2, f.y - k * .42, { k, p: 700, v: f.s, l: 0 }); X.lipud.push([f.bx, f.y - k * 1.8, f.w, maa(f.x) - f.y + k * 1.8, f.q]); }
  matkaja(xk, maa(xk) + 2, m ? 25 : 38, rahulik.matches ? 0 : X.kasi !== undefined ? xk * 26 : t, 1 - valge(hk));
  if (X.kasi !== undefined) { const s = `${kell(tk)}, ${k1((tk - algus) / 36e5 * tempo)} km, ${tk < PS.loojub ? 'daylight' : PS.pime && tk > PS.pime ? 'dark' : 'dusk'}`, k = m ? 14 : 17, w = laius(s, k, 700) + 22, y = maa(xk) - (m ? 38 : 56), x = piir(r.x, r.x + r.w - w, xk - w / 2); kast(x, y - k * 1.9, w, k * 1.9, 9, '#fff'); silt(s, x + w / 2, y - k * .6, { k, p: 700, v: '#1a2050', l: 0 }); }
}
/** Matkajat saab sõrme või hiirega lohistada; lahti lastes läheb ta samast kohast edasi. */
function lohista() {
  const C = L.C, kus = e => { X.kasi = e.clientX - C.getBoundingClientRect().left; L.uuesti(); }, lahti = () => { if (X.kasi === undefined) return; X.paik = X.kand; X.nihe = X.kand - (X.t / 26000) % 1 + 1; X.kasi = undefined; L.uuesti(); }; let all = 0;
  C.addEventListener('pointerdown', e => { all++; if (all > 1 || SUUM.z > 1) lahti(); }); C.addEventListener('pointermove', e => { if (SUUM.z > 1 || SUUM.kaib || e.pointerType !== 'mouse' && all !== 1 || e.pointerType === 'mouse' && !e.buttons) return; kus(e); });
  for (const n of ['pointerup', 'pointercancel']) addEventListener(n, () => { all = 0; lahti(); });
}
const valiRada = r => { rada = rada === r ? null : r; naita(); }; ajalugu.lisa.r = [() => rada?.nr, v => { if (!R.length) return false; rada = R.find(r => String(r.nr) === v) || null; naita(); }];
(async () => {
  $('info').innerHTML = '<p class="ootab">Loading trails …</p>'; let d; try { d = await rmkKohad((l, o) => l < 2 && o.k ? 0 : -1); } catch (e) { return viga($('info'), e); } $('seis').textContent = kp(d.seis);
  R = d.k.map(r => ({ x: r[0], y: r[1], n: r[3], k: r[5].o.k, ring: r[5].o.f.includes('r'), nr: r[5].nr, T: r[5].T, o: r[5].o })); const vali = k => { siin = k; oma = true; rada = null; ajalukku(kohaAadress(k)); lahemal(); sea(true); }, siit = (lon, lat) => kaardilt(lon, lat, k => { kirjuta(k.t); vali(k); });
  const link = lingiKoht(); if (link) { siin = link; oma = true; onKoht(link); } PS = paevaAjad(); if (Date.now() > PS.loojub - 45 * MIN) homme = 1; else X.tana = true; const oli = X.tana; lahemal(); sea(false); X.tana = oli;
  L = lava(joonista, { klops: (x, y) => { const f = X.lipud?.find(q => x > q[0] - 4 && x < q[0] + q[2] + 4 && y > q[1] - 6 && y < q[1] + q[3]); if (f) valiRada(f[4]); } }); lohista(); naita();
  $('info').onclick = e => { const q = e.target.closest('button')?.dataset; if (!q) return; if (q.h) { homme = +q.h; sea(!!homme); } else if (q.v) { tempo = +q.v; naita(); } else if (q.r) { valiRada(R.find(r => r.nr === +q.r)); if (rada) document.querySelector('.sisu').scrollTop = 0; } else if (q.g) rmkLoigud(rada.nr).then(V => V.length ? radaFail(rada.n, V) : teade('RMK’s data has no line for this trail.')); else if (q.m) { mitu += 8; naita(); } };
  kirjuta = otsing($('otsi'), $('vasted'), aadressid, vali, () => { siin = TARTU; oma = false; rada = null; ajalukku(location.pathname); lahemal(); sea(true); }); if (link) kirjuta(link.t); else meenuta(k => { kirjuta(k.t); vali(k); }); alusta(siit, Promise.resolve());
})();
