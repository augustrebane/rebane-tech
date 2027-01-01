// Teatrid: Eesti kaart on lava, igas linnas on väike näitelava. Eesriie on lahti, kui valitud päeval on seal vabu kohti. Fail teater.json tuleb iga tund (tooriistad/avaandmed/teater.py): kohad [maja, linn, x, y, aadress], read [algus, lavastus, ingliskeelne nimi, teater, maja number, saal, vabu kohti, märkus]
let AEG, KOIK, E, LINNAD, paev = null, linn = null, lavastus = null, siin = null, L, kirjuta, KOHAD = [], LAHIM = null, avatud = 0;
$('kaarditeade') || $('kaart').insertAdjacentHTML('afterend', '<p id="kaarditeade" class="kaarditeade" role="status" hidden></p>');
const KUUL = ['jaanuaril', 'veebruaril', 'märtsil', 'aprillil', 'mail', 'juunil', 'juulil', 'augustil', 'septembril', 'oktoobril', 'novembril', 'detsembril'], KUU = ['jaan', 'veebr', 'märts', 'apr', 'mai', 'juuni', 'juuli', 'aug', 'sept', 'okt', 'nov', 'dets'], KUUD = ['jaanuar', 'veebruar', 'märts', 'aprill', 'mai', 'juuni', 'juuli', 'august', 'september', 'oktoober', 'november', 'detsember'];
const NADALAL = ['pühapäeval', 'esmaspäeval', 'teisipäeval', 'kolmapäeval', 'neljapäeval', 'reedel', 'laupäeval'], TAHT = ['P', 'E', 'T', 'K', 'N', 'R', 'L'];
const nr = d => `${+d.slice(8)}.`, paeval = d => `${nr(d)}\u00a0${KUUL[+d.slice(5, 7) - 1]}`, nadalapaev = d => new Date(d + 'T12:00Z').getUTCDay(), suurelt = s => s[0].toUpperCase() + s.slice(1);
/** Kuupäev ja kell Eesti aja järgi: 2027-01-09T19:00. */
const eestis = ms => new Date(ms).toLocaleString('sv-SE', { timeZone: 'Europe/Tallinn' }).slice(0, 16).replace(' ', 'T'), kell = t => t.slice(11).replace(/^0/, '').replace(':', '.');
const tana = () => eestis(Date.now()).slice(0, 10), homme = () => eestis(Date.now() + 864e5).slice(0, 10), millal = d => d === tana() ? 'täna' : d === homme() ? 'homme' : paeval(d);
const etendust = n => `${n} ${n === 1 ? 'etendus' : 'etendust'}`, kohta = n => `${nf(n)} ${n === 1 ? 'vaba koht' : 'vaba kohta'}`, summa = A => A.reduce((s, e) => s + e.v, 0);
/** Värske seisu kellaaeg on juba lehe päises; siin ütleme ainult siis, kui andmed on vanad. */
const seis = () => { const t = eestis(AEG * 1000); return Date.now() / 1000 - AEG > 6 * 3600 ? `\nSeis ${millal(t.slice(0, 10))} kell ${kell(t.slice(0, 16))}. Uuemat seisu me ei ole saanud.` : ''; };
/** Koht nii, et sama sõna ei korduks: „Rakvere Teater“, „Ugala Teater, Viljandi“, „VAT Teater, Sakala 3 Teatrimaja, Tallinn“. */
const kus = (e, linnata) => { const a = lame(e.teater), b = lame(e.maja), s = b.includes(a) ? e.maja : a.includes(b) ? e.teater : `${e.teater}, ${e.maja}`; return linnata || lame(s).includes(lame(e.linn).slice(0, 5)) ? s : `${s}, ${e.linn}`; };
const MARKUS = { Esietendus: 'Esietendus', Lisaetendus: 'Lisaetendus', Kontrolletendus: 'Kontrolletendus', 'Viimased etendused': 'Viimased etendused', Uuslavastus: 'Uuslavastus' };
const kaugus = e => vm(Math.hypot(e.x - siin.x, e.y - siin.y)), paevad = () => [...new Set(E.map(e => e.d))];
/** Teatrid, kes müüvad pileteid mujal. Kui mõni neist ilmub andmetesse, kaob ta siit ise. */
const PUUDU = [['Vanemuise', /vanemuine/i], ['Tallinna Linnateatri', /linnateater/i], ['Eesti Noorsooteatri', /noorsooteater/i], ['Estonia', /estonia/i], ['Vene Teatri', /vene teater/i], ['Kellerteatri', /kellerteater/i], ['Südalinna Teatri', /südalinna/i]];

/** Üks etendus loendis; `paevaga`: rea ees on kuupäev, muidu kellaaeg; `veel`: mitu korda sama lavastust hiljem mängitakse; `linnata`: linn on juba pealkirjas. */
function rida(e, paevaga, veel = 0, linnata = linn && !siin) {
  const m = MARKUS[e.m], kinni = e.m === 'Reserveeritud', vabad = e.v ? `<em>${nf(e.v)}<small>${e.v === 1 ? 'koht' : 'kohta'}</small></em>` : `<em class="otsas">${kinni ? 'Kinni pandud' : paevaga ? 'Kohti ei ole' : ''}</em>`;
  const aeg = paevaga ? `<b class="aeg">${nr(e.d)} ${KUU[+e.d.slice(5, 7) - 1]}${lavastus ? '' : `<small>${TAHT[nadalapaev(e.d)]} ${kell(e.t)}</small>`}</b>` : `<b class="aeg">${kell(e.t)}</b>`;
  const sisu = lavastus ? `<strong>${suurelt(NADALAL[nadalapaev(e.d)])} kell ${kell(e.t)}</strong><small>${m ? `<i>${m}.</i> ` : ''}${esc(kus(e))}</small>` : `<strong>${esc(e.n)}</strong><small>${m ? `<i>${m}.</i> ` : ''}${esc(kus(e, linnata))}${siin ? `, ${kaugus(e)}` : ''}${veel ? `. Veel\u00a0${veel}\u00a0${veel === 1 ? 'kord' : 'korda'}` : ''}</small>`;
  return `<li${e.v ? '' : ' class="tais"'}>${lavastus ? `<div>${aeg}<span>${sisu}</span>${vabad}</div>` : `<button type="button" data-l="${esc(e.n)}">${aeg}<span>${sisu}</span>${vabad}</button>`}</li>`;
}
const loend = (A, paevaga, linnata) => `<ul class="etendused">${A.map(e => rida(e, paevaga, 0, linnata)).join('')}</ul>`;
/** Päeva etendused linnade kaupa: enne linn, kus mängitakse rohkem. */
const linniti = A => { const G = new Map(); for (const e of A) G.set(e.linn, [...(G.get(e.linn) || []), e]); return [...G].sort((a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0], 'et')).map(([n, Q]) => `<h3>${esc(n)}</h3>${loend(Q, false, true)}`).join(''); };
/** Iga lavastus üks kord: esimene päev, kui on vabu kohti, ja mitu korda veel. Ees on need, kuhu pileteid saab. */
const lavastused = (A, mitu = 8) => { const G = new Map(); for (const e of A) G.set(e.n, [...(G.get(e.n) || []), e]); return `<ul class="etendused">${[...G.values()].map(Q => [Q.find(e => e.v) || Q[0], Q.length - 1]).sort((a, b) => !a[0].v - !b[0].v || a[0].t.localeCompare(b[0].t)).slice(0, mitu).map(([e, n]) => rida(e, true, n)).join('')}</ul>`; };
/** Lähedal loeb täpne kaugus, kaugemal linn: sama linna etendused on siis kellaaja järgi. */
const kaugel = e => { const d = Math.hypot(e.x - siin.x, e.y - siin.y), [x, y] = LINNAD[e.linn]; return d < 3e4 ? d : Math.max(3e4, Math.hypot(x - siin.x, y - siin.y)); };
/** Nädalad esmaspäevast pühapäevani, esimesest päevast, mil mängitakse, viimaseni. */
const nadalad = () => { const P = paevad(), N = [], ms = d => Date.parse(d + 'T12:00Z'); for (let t = ms(P[0]) - (nadalapaev(P[0]) + 6) % 7 * 864e5; t <= ms(P.at(-1)); t += 7 * 864e5) N.push([0, 1, 2, 3, 4, 5, 6].map(i => new Date(t + i * 864e5).toISOString().slice(0, 10))); return N; };
const nadalanimi = ([a, , , , , , b]) => a.slice(0, 7) === b.slice(0, 7) ? `${nr(a)}–${nr(b)}\u00a0${KUUD[+a.slice(5, 7) - 1]}` : `${nr(a)}\u00a0${KUU[+a.slice(5, 7) - 1]} – ${nr(b)}\u00a0${KUU[+b.slice(5, 7) - 1]}`;
const nool = (samm, t, d) => `<button type="button" data-samm="${samm}" aria-label="${t}"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg></button>`;
let nadalavoti = '', NAD = [];
const rada = () => $('paevad').querySelector('.teatripaevad'), kerida = (i, kohe) => { const r = rada(); r.scrollTo({ left: piir(0, NAD.length - 1, i) * r.clientWidth, behavior: kohe || rahulik.matches ? 'instant' : 'smooth' }); };
/** Mitmes nädal on ees: selle nimi on rea kohal ja nool on lõpus tuhm. */
function nadalaks() { const r = rada(), i = Math.round(r.scrollLeft / r.clientWidth); if (!NAD[i]) return; $('nadal').textContent = nadalanimi(NAD[i]); for (const b of $('paevad').querySelectorAll('[data-samm]')) b.disabled = !NAD[i + +b.dataset.samm]; }
/** Üks nädal korraga, näpuga libistades või noolega. Päev, mil valitud linnas vabu kohti ei ole, on tuhm. Rida ehitatakse uuesti ainult siis, kui päevad muutuvad. */
function naitaPaevi() {
  const K = $('paevad'), v = paevad().join(), uus = v !== nadalavoti; if (uus) {
    nadalavoti = v; NAD = nadalad(); const on = new Set(paevad()); K.innerHTML = `<div class="nadalapea"><b id="nadal"></b>${nool(-1, 'Eelmine nädal', 'M15 5l-7 7 7 7')}${nool(1, 'Järgmine nädal', 'M9 5l7 7-7 7')}</div><div class="teatripaevad" role="group" aria-label="Vali päev">${NAD.map(N => `<div>${N.map(d => on.has(d) ? `<button type="button" data-p="${d}"><small>${TAHT[nadalapaev(d)]}</small><b>${+d.slice(8)}</b></button>` : `<span aria-hidden="true"><small>${TAHT[nadalapaev(d)]}</small><b>${+d.slice(8)}</b></span>`).join('')}</div>`).join('')}</div>`; rada().addEventListener('scroll', nadalaks, { passive: true });
  }
  for (const b of K.querySelectorAll('[data-p]')) { const d = b.dataset.p, on = E.some(e => e.d === d && e.v && (!linn || e.linn === linn)); b.setAttribute('aria-pressed', d === paev); b.classList.toggle('tuhm', !on); b.setAttribute('aria-label', `${suurelt(NADALAL[nadalapaev(d)])}, ${paeval(d)}${on ? '' : ', vabu kohti ei ole'}`); }
  const peidus = K.hidden; K.hidden = !!lavastus; if (!lavastus) { kerida(NAD.findIndex(N => N.includes(paev)), uus || peidus); nadalaks(); }
  const T = $('tegevused'), tagasi = linn || siin || lavastus, t = T.querySelector('.tagasi'); T.hidden = false; t.hidden = !tagasi; t.lastChild.textContent = lavastus ? 'Tagasi' : 'Kogu Eesti'; T.classList.toggle('alguses', !tagasi);
}
/** Mida kaart praegu näitab: linn → [vabu kohti, etendusi]. */
const nahtaval = () => { const N = {}; for (const e of E) if (lavastus ? e.n === lavastus : e.d === paev) { const q = N[e.linn] ||= [0, 0]; q[0] += e.v; q[1]++; } return N; };
/** Teatrid, kelle andmeid failis ei ole, ühe loeteluna. */
const puuduvad = () => { const P = PUUDU.filter(q => !E.some(e => q[1].test(e.teater))).map(q => q[0]); return P.length > 1 ? `${P.slice(0, -1).join(', ')} ja ${P.at(-1)}` : P[0] || ''; };
function naita() {
  const nyyd = eestis(Date.now()); E = KOIK.filter(e => e.t > nyyd); if (!E.length) { $('pealkiri').textContent = 'Praegu ei ole ühtegi etendust müügis'; $('alapealkiri').textContent = seis().trim(); $('paevad').innerHTML = nadalavoti = ''; $('tegevused').hidden = true; sisuks('<p>Uued etendused ilmuvad siia siis, kui teatrid on need müüki pannud.</p>'); return L?.uuesti(); }
  if (lavastus && !E.some(e => e.n === lavastus)) lavastus = null; if (!paev || !E.some(e => e.d === paev)) paev = (E.find(e => e.v) || E[0]).d;
  const P = E.filter(e => e.d === paev && (!linn || e.linn === linn)).sort((a, b) => (siin ? kaugel(a) - kaugel(b) : 0) || a.t.localeCompare(b.t)), V = P.filter(e => e.v), T = P.filter(e => !e.v), kokku = summa(V), D = millal(paev), paika = new Set(P.map(e => e.linn)).size;
  const puudu = puuduvad(); let h, a, s;
  const lopp = `<p class="mut">Vabade kohtade arvu küsime Piletimaailmast kord tunnis. Kohad võivad vahepeal otsa saada.</p>${puudu ? `<h2>Kõiki teatreid siin ei ole</h2><p>Näitame teatreid, kes müüvad pileteid Piletimaailmas. ${puudu} etenduste kohta meil andmeid ei ole.</p>` : ''}`;
  if (lavastus) {
    const A = E.filter(e => e.n === lavastus), B = A.filter(e => e.v), tr = [...new Set(A.map(e => e.teater))].join(', ');
    const n = A.length, k = B.length; h = `„${lavastus}“`; a = `${tr}. ${n === 1 ? k ? 'Mängitakse 1 kord ja vabu kohti on.' : 'Mängitakse 1 kord, aga vabu kohti ei ole.' : `Mängitakse ${n} korda, vabu kohti ${k === n ? 'on iga kord' : k ? `on ${k} korral` : 'ei ole'}.`}${seis()}`; s = `<h2>Millal mängitakse?</h2>${loend(A, true)}${lopp}`;
  } else {
    const jargmised = linn ? E.filter(e => e.linn === linn && e.d > paev) : siin ? E.filter(e => e.d > paev && e.v && Math.hypot(e.x - siin.x, e.y - siin.y) < 5e4) : [], lahim = LAHIM = siin && !lavastus ? V[0] : null;
    h = linn ? P.length ? V.length ? `${linn}: ${D} on teatris ${kohta(kokku)}` : `${linn}: ${D} teatris vabu kohti ei ole` : `${linn}: ${D} etendusi ei ole` : lahim ? `Lähim vaba koht teatris: ${lahim.linn}, ${kaugus(lahim)}` : V.length ? `${suurelt(D)} on teatris ${kohta(kokku)}` : `${suurelt(D)} teatris vabu kohti ei ole`;
    a = lahim ? `${lahim.n.length > 27 ? lahim.n.slice(0, 25).trim() + ' …' : lahim.n}, ${D} kell ${kell(lahim.t)}.${seis()}` : `${P.length ? `Kokku ${etendust(P.length)}${paika > 1 ? ` ${paika} kohas` : ''}.` : 'Vali teine päev või linn.'}${seis()}`;
    const paevakiri = `${suurelt(NADALAL[nadalapaev(paev)])}, ${paeval(paev)}`; s = `${siin?.umbes ? `<p class="mut umbkaudne">Sinu asukoht on umbkaudne, eksimus kuni ${vm(siin.umbes)}.</p>` : ''}${V.length ? `<h2>${paevakiri}${siin ? ' <small>Lähemad ees</small>' : ''}</h2>${linn || siin ? loend(V) : linniti(V)}` : ''}${T.length ? `<h2>Vabu kohti ei ole${V.length ? '' : ` <small>${paevakiri}</small>`}</h2>${loend(T)}` : ''}${jargmised.length ? `<h2>Järgmised etendused <small>${linn || 'Kuni 50 km sinust, vabu kohti on'}</small></h2>${lavastused(jargmised)}` : ''}${lopp}`;
  }
  $('pealkiri').textContent = h; $('alapealkiri').textContent = a; $('alapealkiri').classList.toggle('kaks', !!siin && !lavastus); naitaPaevi(); sisuks(s);
  L?.nimi(`Eesti kaart nagu teatrilava: igas linnas, kus mängitakse, on väike näitelava. ${h}. ${a.replace(/\n/g, ' ')}`); L?.uuesti();
}

/* ---- Lavastuse otsing ---- */
const LUUP = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.500 15.500 5 5"/></svg>';
/** Etendused, mille lavastuse, teatri, maja või linna nimes on kõik otsitud sõnad (sõna algusest); järjekord: nimi algab nii, sõna on nimes, sõna on teatri või koha nimes. */
function leiaEtendused(q) { const S = lame(q).split(/[^\p{L}\d]+/u).filter(Boolean), sees = s => { const L = lame(s).split(/[^\p{L}\d]+/u); return S.every(w => L.some(l => l.startsWith(w))); }, N = E.filter(e => sees(`${e.n} ${e.oma}`)), algab = e => lame(e.n).startsWith(lame(q)) || lame(e.oma).startsWith(lame(q)), nimed = new Set(N.map(e => e.n)); return [N.filter(algab), N.filter(e => !algab(e)), E.filter(e => !nimed.has(e.n) && sees(`${e.n} ${e.oma} ${e.teater} ${e.maja} ${e.linn}`))]; }
/** Aken, kus on otsing ja kõik müügil olevad lavastused. */
function lavastuseAken(vali) {
  document.body.insertAdjacentHTML('beforeend', `<dialog class="vallad lavastusevalik" id="lavastuseaken" aria-labelledby="lv-pealkiri"><div class="vallad-pea"><h2 id="lv-pealkiri" tabindex="-1">Otsi lavastust</h2><button type="button" class="sulge" aria-label="Sulge"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button><div class="lv-vali">${LUUP}<input id="lavastuseotsi" type="text" placeholder="Lavastus, teater või linn" aria-label="Lavastus, teater või linn" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="search"></div><p id="lv-teade" class="peidus" role="status"></p></div><div class="vallad-keri"></div></dialog>`);
  const aken = $('lavastuseaken'), kirjas = $('lavastuseotsi'), keri = aken.querySelector('.vallad-keri'), loe = A => new Set(A.map(e => e.n)).size;
  const loend = () => { const q = kirjas.value.trim(), R = leiaEtendused(q), n = loe(R.flat()); keri.innerHTML = n ? R.map(A => A.length ? lavastused(A, 999) : '').join('') : `<p>Sellist lavastust ei leidnud.${puuduvad() ? ` ${puuduvad()} etenduste kohta meil andmeid ei ole.` : ''}</p>`; keri.scrollTop = 0; $('lv-teade').textContent = q ? `${n} ${n === 1 ? 'vaste' : 'vastet'}` : ''; };
  kirjas.addEventListener('input', loend); kirjas.addEventListener('keydown', e => { if (e.key !== 'Enter' || e.isComposing) return; e.preventDefault(); const b = kirjas.value.trim() && keri.querySelector('[data-l]'); if (b) b.click(); else kirjas.blur(); });
  aken.addEventListener('click', e => { const b = e.target.closest('[data-l]'); if (b) { aken.close(); vali(b.dataset.l); } else if (e.target === aken || e.target.closest('.sulge')) aken.close(); });
  return () => { kirjas.value = ''; loend(); aken.showModal(); if (matchMedia('(pointer: fine)').matches) kirjas.focus(); else $('lv-pealkiri').focus(); };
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
/** Suur eesriie kaardi ees: avaneb lehe alguses, arvutis jäävad lava servad kahele poole ja üles näha. */
function eesriie(p) {
  const x0 = vasakult(), lai = W - x0, aar = MOB() ? 0 : 42, w = lai / 2 * (1 - p); for (const k of [0, 1]) {
    const q = Math.max(w, aar); if (q < 1) continue; const n = Math.max(3, Math.round(q / 40)), f = q / n; for (let i = 0; i < n; i++) { const X = k ? W - q + i * f : x0 - 8 + i * f, g = c.createLinearGradient(X, 0, X + f, 0); g.addColorStop(0, '#4d0a20'); g.addColorStop(.42, '#b02a43'); g.addColorStop(1, '#5d0f26'); c.fillStyle = g; c.fillRect(X, 0, f + 1, H); }
  }
  if (!aar) return; const n = Math.max(4, Math.round(lai / 120)), f = lai / n; for (let i = 0; i < n; i++) { const X = x0 + i * f, g = c.createLinearGradient(0, 0, 0, 34); g.addColorStop(0, '#5d0f26'); g.addColorStop(1, '#bd3049'); c.fillStyle = g; c.beginPath(); c.moveTo(X, 0); c.bezierCurveTo(X + f * .12, 40, X + f * .88, 40, X + f, 0); c.closePath(); c.fill(); c.strokeStyle = KULD; c.lineWidth = 2; c.beginPath(); c.moveTo(X, 0); c.bezierCurveTo(X + f * .12, 40, X + f * .88, 40, X + f, 0); c.stroke(); }
}
function joonista() {
  const m = MOB(), ruum = m ? 0 : 6.53 * 50 / Math.max(200, vaba().w - 100); PIND.eesti[0] = KOGU_EESTI[0] - ruum; PIND.eesti[2] = KOGU_EESTI[2] + ruum; joonistaPind(); c.fillStyle = 'rgba(38,8,34,.34)'; c.fillRect(0, 0, W, H); if (!E) return eesriie(0);
  const N = nahtaval(), lahim = LAHIM; let liigub = false; KOHAD = []; KATE = [];
  const A = Object.entries(LINNAD).map(([n, [X, Y]]) => { const q = N[n], siht = q ? (m ? 20 : 32) + Math.sqrt(q[0]) * (m ? .95 : 1.5) : 0, s = lahene(nait, 's' + n, siht, .2), o = lahene(nait, 'o' + n, q?.[0] ? 1 : 0, .16), [x, y] = lestis(X, Y); if (Math.abs(s - siht) > .3 || Math.abs(o - (q?.[0] ? 1 : 0)) > .01) liigub = true; return { n, q, s, o, x, y, esile: n === linn || n === lahim?.linn }; });
  const ees = A.filter(a => a.s > 4).sort((a, b) => a.esile - b.esile || a.y - b.y); for (const a of A) if (a.s <= 4) { c.fillStyle = 'rgba(255,214,170,.55)'; c.beginPath(); c.arc(a.x, a.y, m ? 2 : 3, 0, 7); c.fill(); KOHAD.push([a.n, a.x, a.y, 22]); }
  if (siin) { const [x, y] = lestis(siin.x, siin.y); if (lahim) { c.strokeStyle = '#fff'; c.lineWidth = m ? 2 : 2.6; c.setLineDash([2, 7]); c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y); c.lineTo(...lestis(...LINNAD[lahim.linn])); c.stroke(); c.setLineDash([]); } KATE.push([x - 10, y - 10, x + 10, y + 10]); }
  for (const a of ees) { naitelava(a.x, a.y, a.s, a.o, a.esile); KOHAD.push([a.n, a.x, a.y - a.s * .4, Math.max(22, a.s * .62)]); KATE.push([a.x - a.s * .5, a.y - a.s * .8, a.x + a.s * .5, a.y + 3]); }
  if (siin) { const [x, y] = lestis(siin.x, siin.y); for (const [r, v] of [[m ? 8 : 10, '#fff'], [m ? 5 : 6.5, '#3f78e6']]) { c.fillStyle = v; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); } }
  // Nimi ja vabade kohtade arv käivad koos: kõigepealt lava alla, siis peale, siis kõrvale. Suuremad enne
  const k = m ? 12 : W > 1500 ? 18 : 15; for (const a of [...ees].filter(a => a.q).sort((a, b) => b.esile - a.esile || b.q[0] - a.q[0])) {
    const t = a.q[0] ? kohta(a.q[0]).replace(/ vaba/, '') : 'kohti ei ole', w = Math.max(laius(a.n, k, 800), laius(t, k - 1, 600)) / 2 + 3, h = k * 2 + 4, kohad = [[a.x, a.y + h + 5], [a.x, a.y - a.s * .8 - 5], [a.x + a.s / 2 + w + 5, a.y], [a.x - a.s / 2 - w - 5, a.y]];
    for (const [X, Y] of kohad) { const x = servas(X, w); if (!mahub(x, Y, w * 2, h)) continue; silt(a.n, x, Y - k - 2, { k, p: 800, v: a.esile ? '#ffd0a6' : '#fff', s: '#1a0a26' }); silt(t, x, Y - 1, { k: k - 1, p: 600, v: a.q[0] ? KULD : '#c3b4cc', s: '#1a0a26' }); break; }
  }
  for (const a of A) if (!a.q && (SUUM.z >= 2 || a.n === linn || /^(Tallinn|Tartu|Pärnu|Narva|Viljandi|Rakvere|Kuressaare|Võru|Haapsalu|Paide)$/.test(a.n))) pisisilt(a.n, servas(a.x, laius(a.n, k - 1, 600) / 2 + 4), a.y + k + 4, { k: k - 1, p: 600, v: '#b9b4d6', s: '#1a0a26', l: 3 });
  if (rahulik.matches) avatud = 1; if (avatud < 1) { avatud = Math.min(1, avatud + .022); liigub = true; } eesriie(1 - (1 - avatud) ** 3); if (liigub) L.uuesti();
}
const linnAll = (x, y) => KOHAD.map(([n, a, b, r]) => [Math.hypot(a - x, b - y) / r, n]).filter(q => q[0] < 1).sort((a, b) => a[0] - b[0])[0]?.[1];

(async () => {
  $('info').innerHTML = '<p class="ootab">Laen etendusi …</p>'; let d; try { d = await andmed('teater'); } catch (e) { return viga($('info'), e); }
  AEG = d.aeg; KOIK = d.read.map(([t, n, en, teater, i, saal, v, m]) => ({ t, d: t.slice(0, 10), n: document.documentElement.lang === 'en' && en || n, oma: n, teater, maja: d.kohad[i][0], linn: d.kohad[i][1], x: d.kohad[i][2], y: d.kohad[i][3], saal, v, m }));
  E = KOIK.filter(e => e.t > eestis(Date.now())); LINNAD = {}; for (const [, n, x, y] of d.kohad) (LINNAD[n] ||= []).push([x, y]); for (const n in LINNAD) { const Q = LINNAD[n]; LINNAD[n] = [0, 1].map(i => Q.reduce((s, q) => s + q[i], 0) / Q.length); }
  $('tegevused').innerHTML = `${tagasiNool('Tagasi')}<button type="button" class="lavastusenupp" aria-haspopup="dialog">${LUUP}<span>Otsi lavastust</span></button>`;
  const ules = () => { document.querySelector('.sisu').scrollTop = 0; }, pane = (k, l, v) => { siin = k; linn = l; lavastus = v; naita(); ules(); }, algusesse = () => pane(null, null, null), tyhjaks = () => { kirjuta(''); ajalukku(location.pathname); algusesse(); };
  /** Linn ja lavastus on ka aadressiribal: telefoni tagasinupp viib eelmise vaate juurde ja linki saab jagada. */
  const ava = h => { const q = h.match(/^(linn|lavastus)=(.+)$/); if (!q || !(q[1] === 'linn' ? LINNAD[q[2]] : KOIK.some(e => e.n === q[2]))) return false; if (q[1] === 'linn') { const A = E?.length ? E.filter(e => e.linn === q[2]) : []; if (A.length && !A.some(e => e.d === paev)) paev = (A.find(e => e.v) || A[0]).d; pane(null, q[2], null); } else pane(siin, linn, q[2]); return true; };
  const mine = (voti, v) => { kirjuta(''); ajalukku(`#${encodeURIComponent(`${voti}=${v}`)}`); ava(`${voti}=${v}`); fookusesse(); }, vali = k => { ajalukku(kohaAadress(k)); leheKoht(1); pane(k, null, null); }, siit = (lon, lat) => kaardilt(lon, lat, k => { kirjuta(k.t); vali(k); });
  L = lava(joonista, { elav: false, klops: (x, y) => { const n = linnAll(x, y); if (n) mine('linn', n); } }); L.C.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') L.osutab(!!linnAll(e.clientX, e.clientY)); });
  /* Otsinguriba leiab nii lavastuse kui ka aadressi */
  kirjuta = otsing($('otsi'), $('vasted'), async q => { const A = aadressid(q), V = [...new Map((E.length ? leiaEtendused(q).flat() : []).map(e => [e.n, e])).values()].map(e => ({ t: e.n, pikk: `${e.teater}, ${e.linn}`, l: e.n })); try { return [...V.slice(0, /\d/.test(q) ? 2 : 5), ...(await A).slice(0, 5)]; } catch (e) { if (V.length) return V.slice(0, 8); throw e; } }, k => { if (k.l) return mine('lavastus', k.l); SUUM.mine(1); vali(k); }, algusesse); ajalugu.taasta = h => { if (ava(h)) { kirjuta(''); return true; } const k = h && (ajalugu.kohad.get(h) || lingiKoht()); if (h && !k) return false; kirjuta(k ? k.t : ''); pane(k || null, null, null); return true; };
  const otsiLavastust = lavastuseAken(n => mine('lavastus', n));
  document.querySelector('.sisu').addEventListener('click', e => { if (e.target.closest('.lavastusenupp')) return otsiLavastust(); const n = e.target.closest('[data-samm]'); if (n) { const r = rada(); return kerida(Math.round(r.scrollLeft / r.clientWidth) + +n.dataset.samm); } const b = e.target.closest('[data-p], [data-l], .tagasi'); if (!b) return; if (b.dataset.p) { paev = b.dataset.p; return naita(); } if (b.dataset.l) return mine('lavastus', b.dataset.l); if (!lavastus) return tyhjaks(); lavastus = null; if (siin) { kirjuta(siin.t); ajalukku(kohaAadress(siin)); } else ajalukku(linn ? `#${encodeURIComponent(`linn=${linn}`)}` : location.pathname); naita(); ules(); fookusesse(); });
  const link = lingiKoht(); if (link) { kirjuta(link.t); onKoht(link); pane(link, null, null); } else if (!ava(kohaTunnus(location.hash))) { naita(); meenuta(k => { kirjuta(k.t); vali(k); }); } alusta(siit, Promise.resolve()); const minu = document.querySelector('.umbrus:not(.tutvustus *)'); if (minu) { minu.lastChild.textContent = 'Minu ümbrus'; $('tegevused').append(minu); } laePind(() => L.uuesti());
})();
