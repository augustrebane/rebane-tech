// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Kaks teemat omavalitsuste kaupa kaardil ja joonisel. Arvud ja piirid teeb tooriistad/avaandmed/rahvastik.py
/** n: nimi, y: ühik, s: mida arv näitab, k: komakohti, log: astmeline telg, mark: pluss või miinus ette; ules ja alla on lause „Mida …, seda …" osad. */
const TEEMA = {
  tihedus: { n: 'Density', y: 'per km²', s: 'People per square kilometre', k: 0, log: 1, ules: 'more densely people live', alla: 'more sparsely people live' },
  tulu: { n: 'Pay', y: '€', s: 'Monthly income from work per earner', k: 0, ules: 'higher the pay', alla: 'lower the pay' },
  tootus: { n: 'Joblessness', y: '%', s: 'Share of 15 to 64-year-olds registered as unemployed', k: 1, ules: 'higher the unemployment', alla: 'lower the unemployment' },
  haridus: { n: 'Graduates', y: '%', s: 'Share of 25 to 64-year-olds with higher education', k: 0, ules: 'more graduates there are', alla: 'fewer graduates there are' },
  hind: { n: 'Flat price', y: '€/m²', s: 'Price per square metre of flats sold: half cost more, half less', k: 0, ules: 'more expensive the flats', alla: 'cheaper the flats' },
  lapsed: { n: 'Children', y: '%', s: 'Share of residents under 15', k: 0, ules: 'more children there are', alla: 'fewer children there are' },
  eakad: { n: 'Older people', y: '%', s: 'Share of residents aged 65 and over', k: 0, ules: 'more older people there are', alla: 'fewer older people there are' },
  muutus: { n: 'Pop. growth', y: '%', s: 'Change in population since 2022', k: 1, mark: 1, ules: 'faster the population grows', alla: 'faster the population shrinks' },
  eramu: { n: 'Houses', y: '%', s: 'Share of residents living in a detached house', k: 0, ules: 'more people live in houses', alla: 'fewer people live in houses' },
  yksi: { n: 'Living alone', y: '%', s: 'Share of adults living alone', k: 0, ules: 'more people live alone', alla: 'fewer people live alone' },
}, TEEMAD = Object.keys(TEEMA), PAARID = [['haridus', 'tihedus'], ['tulu', 'lapsed'], ['hind', 'haridus'], ['tootus', 'tihedus'], ['yksi', 'eakad'], ['muutus', 'eakad']];
const MAAK = ['Harju', 'Hiiu', 'Ida-Viru', 'Jõgeva', 'Järva', 'Lääne', 'Lääne-Viru', 'Põlva', 'Pärnu', 'Rapla', 'Saare', 'Tartu', 'Valga', 'Viljandi', 'Võru'];
const HARJU = '#ff9a5c', MUJAL = '#7cc4ff', VARVID = [[36, 48, 108], [56, 82, 156], [88, 124, 200], [136, 170, 228], [190, 212, 244], [240, 246, 255]]; // kaardi värv: väike arv on tume, suur hele
const piir = (a, b, x) => Math.min(b, Math.max(a, x)), vahel = (a, b, t) => a + (b - a) * t, vaikne = matchMedia('(prefers-reduced-motion: reduce)');
const varv = u => { u = piir(0, .9999, u) * (VARVID.length - 1); const i = Math.floor(u); return `rgb(${VARVID[i].map((a, k) => Math.round(vahel(a, VARVID[i + 1][k], u - i)))})`; };
const arv = (q, v) => v == null ? 'no figure' : (TEEMA[q].mark && v > 0 ? '+' : v < 0 ? '−' : '') + nf(Math.abs(v), q === 'tihedus' && v < 10 ? 1 : TEEMA[q].k) + (TEEMA[q].y === '%' ? '%' : '\u00a0' + TEEMA[q].y);
let D, P, N, Y = 'haridus', X = 'tihedus', joonis = 0, minu = -1, osutab = -1, S, paar = 0;
const K = [], V = q => D.t[q].v;

/* Seos: Spearmani järjekorrakordaja, sest mõni arv (tihedus) on Tallinnas teistest sadu kordi suurem */
const jarjed = a => { const s = a.map((v, i) => [v, i]).sort((p, q) => p[0] - q[0]), r = []; for (let i = 0; i < s.length;) { let j = i; while (j + 1 < s.length && s[j + 1][0] === s[i][0]) j++; for (let k = i; k <= j; k++) r[s[k][1]] = (i + j) / 2; i = j + 1; } return r; };
/** r: seose tugevus −1 … 1, e: omavalitsus, mis erineb üldisest suunast kõige rohkem, n: mitu omavalitsust võrreldi. */
function seos(p, q) {
  const I = [...Array(N).keys()].filter(i => V(p)[i] != null && V(q)[i] != null), a = jarjed(I.map(i => V(p)[i])), b = jarjed(I.map(i => V(q)[i])), m = (I.length - 1) / 2; let x = 0, y = 0, z = 0, e = 0, suurim = -1;
  a.forEach((v, k) => { x += (v - m) * (b[k] - m); y += (v - m) ** 2; z += (b[k] - m) ** 2; }); const r = x / Math.sqrt(y * z); a.forEach((v, k) => { const d = Math.abs(b[k] - m - r * (v - m)); if (d > suurim) { suurim = d; e = I[k]; } }); return { r, e, n: I.length };
}
/** Teema arvud järjekorras suuremast väiksemani: [omavalitsus, …]. */
const rivi = q => [...Array(N).keys()].filter(i => V(q)[i] != null).sort((a, b) => V(q)[b] - V(q)[a] || D.ov[a].localeCompare(D.ov[b], 'et'));
/** Kui kaugel on arv teema väikseima ja suurima vahel, 0 … 1; `varu` jätab joonise servadesse ruumi. */
const OTSAD = {}, otsad = q => OTSAD[q] ??= (L => [Math.min(...L), Math.max(...L)])(V(q).filter(v => v != null)), osa = (q, v, varu = 0) => { const g = TEEMA[q].log ? Math.log : x => x, [a, b] = otsad(q).map(g), m = (b - a) * varu; return (g(v) - a + m) / (b - a + 2 * m); };

/* Pilt: kaardi kujundid muutuvad joonise ringideks */
const pilt = $('pilt'), c = pilt.getContext('2d'); let W = 0, H = 0, U = 0, ootel = 0, kaart;
/** Sihid, kuhu värvid ja ringid liiguvad. */
function sihid(kohe) {
  const J = jarjed(V(Y).map(v => v ?? -1e9)), puudu = V(Y).filter(v => v == null).length;
  K.forEach((k, i) => { const x = V(X)[i], y = V(Y)[i]; k.sv = y == null ? null : (J[i] - puudu) / (N - 1 - puudu); k.on = x != null && y != null; if (k.on) { k.sx = osa(X, x, .06); k.sy = osa(Y, y, .06); } if (kohe || k.x == null) { k.x = k.sx ?? .5; k.y = k.sy ?? .5; } if (kohe || k.v == null) k.v = k.sv; });
  joonista();
}
const joonista = () => { ootel ||= requestAnimationFrame(kaader); };
function kaader() {
  ootel = 0; if (!D || !W) return; let edasi = false;
  const liigu = (a, b, s = .14) => { if (vaikne.matches || Math.abs(b - a) < .002) return b; edasi = true; return a + (b - a) * s; };
  U = liigu(U, joonis, .1); for (const k of K) { if (k.sv == null) k.v = null; else k.v = liigu(k.v ?? k.sv, k.sv); if (k.on) { k.x = liigu(k.x, k.sx); k.y = liigu(k.y, k.sy); } }
  maali(U * U * (3 - 2 * U)); if (edasi) joonista();
}
const rada = i => { c.beginPath(); for (const p of i < 0 ? P.harju : K[i].kuju) { for (let j = 0; j < p.length; j += 2) { const q = kaart(p[j], p[j + 1]); j ? c.lineTo(...q) : c.moveTo(...q); } c.closePath(); } };
const kiri = (t, x, y, joondus, paks, suur, v) => { c.font = `${paks} ${suur}px Bricolage, sans-serif`; c.textAlign = joondus; c.textBaseline = 'middle'; c.fillStyle = v; c.fillText(t, x, y); return c.measureText(t).width; };
function maali(u) {
  const tel = W < 600, a = tel ? 4 : 14, D2 = pilt.width / W, s = Math.min((W - 2 * a) / P.w, (H - 2 * a - 6) / P.h); kaart = (x, y) => [W / 2 + (x - P.x) * s, H / 2 - (y - P.y) * s]; c.setTransform(D2, 0, 0, D2, 0, 0); c.clearRect(0, 0, W, H);
  const tahtis = osutab >= 0 ? osutab : minu;
  if (u < 1) {
    c.globalAlpha = 1 - u; c.save(); c.translate(0, tel ? 4 : 7); c.fillStyle = 'rgba(5,7,26,.6)'; for (let i = 0; i < N; i++) { rada(i); c.fill(); } c.restore(); c.lineJoin = 'round';
    for (let i = 0; i < N; i++) { rada(i); c.fillStyle = K[i].v == null ? '#4b4f6e' : varv(K[i].v); c.fill(); c.strokeStyle = 'rgba(12,14,46,.65)'; c.lineWidth = .8; c.stroke(); }
    rada(-1); c.strokeStyle = HARJU; c.lineWidth = tel ? 2 : 2.8; c.stroke();
    for (const i of new Set([minu, tahtis])) if (i >= 0) { rada(i); c.strokeStyle = '#17181a'; c.lineWidth = 5.5; c.stroke(); c.strokeStyle = '#fff'; c.lineWidth = 3; c.stroke(); }
    c.globalAlpha = 1;
  }
  const l = tel ? 4 : 10, r = W - (tel ? 6 : 14), y0 = 26, y1 = H - 26;
  K.forEach(k => { const [mx, my] = kaart(...k.kesk); k.px = vahel(mx, vahel(l, r, k.x), u); k.py = vahel(my, vahel(y1, y0, k.y), u); k.r = Math.max(tel ? 3.4 : 5, Math.sqrt(k.in) * (tel ? .036 : .058)); });
  if (u > 0) {
    c.globalAlpha = u; c.strokeStyle = 'rgba(223,230,245,.16)'; c.lineWidth = 1; for (let i = 0; i < 5; i++) { const y = vahel(y1, y0, i / 4); c.beginPath(); c.moveTo(l, y); c.lineTo(r, y); c.stroke(); }
    // Sirge, mis läheb ringide vahelt läbi
    let n = 0, sx = 0, sy = 0, xy = 0, xx = 0; for (const k of K) if (k.on) { n++; sx += k.x; sy += k.y; xy += k.x * k.y; xx += k.x * k.x; } const t = (n * xy - sx * sy) / (n * xx - sx * sx), b = (sy - t * sx) / n;
    if (Math.abs(S.r) >= .2) { c.save(); c.beginPath(); c.rect(l, y0, r - l, y1 - y0); c.clip(); c.strokeStyle = 'rgba(255,255,255,.5)'; c.setLineDash([7, 7]); c.lineWidth = 2; c.beginPath(); c.moveTo(l, vahel(y1, y0, b)); c.lineTo(r, vahel(y1, y0, b + t)); c.stroke(); c.restore(); }
    const f = tel ? 13 : 14, [xa, xb] = otsad(X); kiri('↑ ' + TEEMA[Y].n, l, 10, 'left', 700, f, '#fff'); const v = kiri(arv(X, xa), l, H - 10, 'left', 600, f, '#c3cdea'), p = kiri(arv(X, xb), r, H - 10, 'right', 600, f, '#c3cdea'); kiri(TEEMA[X].n + ' →', (l + v + r - p) / 2, H - 10, 'center', 700, f, '#fff');
    for (const k of [...K].sort((p, q) => q.r - p.r)) { if (!k.on) continue; c.globalAlpha = Math.min(1, u * 2) * .88; c.fillStyle = k.mk ? MUJAL : HARJU; c.beginPath(); c.arc(k.px, k.py, k.r, 0, 7); c.fill(); c.strokeStyle = '#10163a'; c.lineWidth = 1; c.stroke(); }
    if (u > .85) {
      c.globalAlpha = (u - .85) / .15; const pandud = [], suur = tel ? 12.5 : 14;
      for (const nimi of new Set([D.ov[minu], 'Tallinn', 'Tartu linn', 'Narva linn', 'Pärnu linn', D.ov[S.e], ...tel ? [] : ['Rae vald', 'Viimsi vald', 'Loksa linn']])) {
        const i = D.ov.indexOf(nimi), k = K[i]; if (!k?.on || i === osutab) continue; c.font = `700 ${suur}px Bricolage, sans-serif`; const t = nimi.replace(' linn', ''), w = c.measureText(t).width; if (w + 4 < 2 * k.r) { kiri(t, k.px, k.py, 'center', 800, suur, '#10163a'); continue; }
        const vasakul = k.px + k.r + w + 8 > W || K.some(q => q !== k && q.on && q.r > 12 && q.px > k.px && q.px - q.r < k.px + k.r + w + 8 && Math.abs(q.py - k.py) < q.r + 8), x = vasakul ? k.px - k.r - w - 5 : k.px + k.r + 5, R = [x, k.py - 8, x + w, k.py + 8];
        if (pandud.some(q => q[0] < R[2] && q[2] > R[0] && q[1] < R[3] && q[3] > R[1])) continue; pandud.push(R); c.lineJoin = 'round'; c.strokeStyle = 'rgba(16,22,58,.92)'; c.lineWidth = 4; c.textAlign = 'left'; c.textBaseline = 'middle'; c.strokeText(t, x, k.py); kiri(t, x, k.py, 'left', 700, suur, '#fff');
      }
    }
    c.globalAlpha = 1;
  }
  if (u < .5) { if (osutab >= 0 && !tel) nurk(osutab, 1 - u * 2); } else { if (minu >= 0 && K[minu].on) ring(K[minu]); if (osutab >= 0 && K[osutab].on) silt(osutab); }
}
const ring = k => { c.strokeStyle = '#fff'; c.lineWidth = 3; c.beginPath(); c.arc(k.px, k.py, k.r + 3, 0, 7); c.stroke(); };
/** Hiire all oleva koha nimi ja mõlema teema arv kaardi vabas nurgas, kus need ei kata ühtegi valda. */
function nurk(i, tugevus) { c.globalAlpha = tugevus; kiri(D.ov[i], 6, 14, 'left', 800, 21, '#fff'); [Y, X].forEach((q, n) => { const w = kiri(TEEMA[q].n + ' ', 6, 42 + n * 24, 'left', 600, 16, '#c3cdea'); kiri(arv(q, V(q)[i]), 6 + w, 42 + n * 24, 'left', 800, 16, '#fff'); }); c.globalAlpha = 1; }
/** Hiire all oleva koha nimi ja mõlema teema arv joonisel ringi kohal või all: seal, kus silt katab vähem teisi ringe. */
function silt(i) {
  const k = K[i], a = D.ov[i], b = arv(Y, V(Y)[i]), d = TEEMA[X].n + ': ' + arv(X, V(X)[i]); ring(k);
  c.font = '800 16px Bricolage, sans-serif'; const wa = c.measureText(a).width + 8, w1 = wa + c.measureText(b).width; c.font = '600 14px Bricolage, sans-serif'; const w = Math.min(W - 8, Math.max(w1, c.measureText(d).width) + 30), x = piir(4, W - w - 4, k.px - w / 2),
    peal = k.py - k.r - 66, all = Math.min(H - 58, k.py + k.r + 12), katab = y => K.reduce((s, q) => s + (q !== k && q.on && q.px + q.r > x && q.px - q.r < x + w && q.py + q.r > y && q.py - q.r < y + 54 ? q.r : 0), 0), y = peal < 4 || katab(all) < katab(peal) ? all : peal;
  c.fillStyle = 'rgba(10,14,44,.95)'; c.beginPath(); c.roundRect(x, y, w, 54, 16); c.fill(); c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 1; c.stroke();
  kiri(a, x + 15, y + 18, 'left', 800, 16, '#fff'); kiri(b, x + 15 + wa, y + 18, 'left', 800, 16, '#ffb37f'); kiri(d, x + 15, y + 38, 'left', 600, 14, '#c3cdea');
}
/** Omavalitsus sõrme või hiire all. Tallinn ja teised väikesed kohad loevad ka siis, kui vajutus läheb natuke mööda. */
function all(e) {
  const o = pilt.getBoundingClientRect(), x = e.clientX - o.left, y = e.clientY - o.top; let b = -1, m = joonis ? 26 : 20; if (!D || !kaart) return b;
  if (joonis) K.forEach((k, i) => { if (!k.on) return; const d = Math.max(0, Math.hypot(k.px - x, k.py - y) - k.r) + k.r * .02; if (d < m) { m = d; b = i; } });
  else { c.setTransform(1, 0, 0, 1, 0, 0); for (let i = 0; i < N; i++) { rada(i); if (c.isPointInPath(x, y)) b = i; } if (b < 0) K.forEach((k, i) => { const d = Math.hypot(k.px - x, k.py - y); if (d < m) { m = d; b = i; } }); }
  return b;
}

/* Tekstid */
const T = i => TEEMA[i], aeg = q => ({ tulu: D.aeg.tulu, tootus: 'last 12 months', hind: 'last 12 months', haridus: 2021, eramu: 2021, yksi: 2021 })[q] || D.aeg.rahvas; // haridus, eramud ja üksi elajad on rahvaloendusest
function naita(kohe) {
  S = seos(X, Y); const r = S.r, a = Math.abs(r), x = T(X), y = T(Y), ruum = V(Y).some(v => v == null);
  $('lause').innerHTML = a < .2 ? `${x.n} and ${y.n.toLowerCase()} <i>do not go hand in hand</i>` : `The ${x.ules}, the <i>${r > 0 ? y.ules : y.alla}</i>`;
  $('tugevus').textContent = a < .2 ? 'Almost no link' : a < .4 ? 'Weak link' : a < .6 ? 'Moderate link' : a < .8 ? 'Strong link' : 'Very strong link'; $('mootur').style.width = Math.max(3, a * 100) + '%';
  $('y').value = Y; $('x').value = X; for (const [id, v] of [['harju', 'h'], ['mujal', 'm']]) { const [a, b] = arv(Y, D.t[Y][v]).split('\u00a0'); $(id).innerHTML = a + (b ? ` <small>${b}</small>` : ''); } $('seletus').textContent = `${y.s} (${aeg(Y)}, ${S.n} municipalities). A link does not mean that one causes the other.${joonis ? ' Bigger circle: more residents.' : ruum ? ' Grey: too few sales.' : ''}`;
  const [v1, v2] = otsad(Y); $('skaala').innerHTML = joonis ? `<span><i class="tapp" style="--t:${HARJU}"></i>Harju County</span><span><i class="tapp" style="--t:${MUJAL}"></i>rest of Estonia</span>` : `<span>${arv(Y, v1)}</span><i></i><span>${arv(Y, v2)}</span><span><i class="tapp joon" style="--t:${HARJU}"></i>Harju County</span>`;
  pilt.setAttribute('aria-label', joonis ? `Chart by municipality: ${y.n} and ${x.n}. ${$('lause').textContent}.` : `Map of Estonia by municipality: ${y.n}. The figures are in the ranking below.`);
  koharida(); tabel(); sihid(kohe);
}
function vali(y, x) { if (y === Y && x === X) return; Y = y; X = x; naita(); history.replaceState(null, '', `#${Y}-${X}`); }
const rida = (i, max) => `<li><button type="button" data-k="${i}"${i === minu ? ' class="see"' : ''}><span>${esc(D.ov[i])}</span><i style="--p:${(max * 100).toFixed(1)}%"></i><b>${arv(Y, V(Y)[i])}</b></button></li>`;
/** Valitud teema edetabel: esimesed, viimased ja kõik. */
function tabel() {
  const R = rivi(Y), tulp = i => T(Y).mark ? osa(Y, V(Y)[i], .03) : T(Y).log ? osa(Y, V(Y)[i], .03) : V(Y)[i] / otsad(Y)[1], L = A => `<ul class="nimeread">${A.map(i => rida(i, tulp(i))).join('')}</ul>`, lahti = $('edetabel').querySelector('details')?.open;
  $('edetabel').innerHTML = `<h2>Ranking: ${T(Y).n.toLowerCase()}</h2><p class="mut">${T(Y).s} (${aeg(Y)}).</p><div class="kahel"><div><h3>Top</h3>${L(R.slice(0, 5))}</div><div><h3>Bottom</h3>${L(R.slice(-5).reverse())}</div></div><details${lahti ? ' open' : ''}><summary>All municipalities</summary>${L(R)}</details>`;
}
/** Valitud koha kõik arvud: kus on see koht väikseima ja suurima vahel ja mitmes ta reas on. */
function kohakast() {
  const i = minu; $('kohanimi').textContent = i < 0 ? 'Your municipality' : D.ov[i]; $('kohalugu').textContent = i < 0 ? 'Pick a place from the list or the map. Until then you see the average for Estonia and the lowest and highest figures.' : `${MAAK[D.mk[i]]} County, ${nf(D.in[i])} residents. The dot is this place, the line is the average for Estonia.`;
  $('kohaarvud').innerHTML = TEEMAD.map(q => { const v = V(q)[i], R = rivi(q), e = D.t[q].e, a = R.at(-1), b = R[0]; return i < 0 ? `<li><button type="button" data-q="${q}"><span>${T(q).n}</span><b>${arv(q, e)}</b><i style="--k:${(osa(q, e) * 100).toFixed(1)}%"></i><small>${esc(D.ov[a])} ${arv(q, V(q)[a])}</small><small>${esc(D.ov[b])} ${arv(q, V(q)[b])}</small></button></li>` : `<li><button type="button" data-q="${q}"><span>${T(q).n}</span><b>${arv(q, v)}</b><i style="--e:${(osa(q, e) * 100).toFixed(1)}%${v == null ? '' : `;--k:${(osa(q, v) * 100).toFixed(1)}%`}"></i><small>Estonia: ${arv(q, e)}</small><small>${v == null ? '' : `${R.indexOf(i) + 1} of ${R.length}`}</small></button></li>`; }).join('');
}
/** Koha rida kaardi juures: nimi ja selle teema arv. */
function koharida() { $('kohanupp').textContent = minu < 0 ? 'Pick your municipality' : D.ov[minu]; $('kohaarv').textContent = minu < 0 ? '' : arv(Y, V(Y)[minu]); $('valik').textContent = minu < 0 ? 'Pick a place' : 'Change place'; }
/** `otsingust`: nimi või aadress on otsinguväljal juba kirjas. */
function valiKoht(i, otsingust) { minu = i ?? -1; koharida(); kohakast(); tabel(); joonista(); if (!otsingust) kirjuta(D.ov[minu] || ''); try { sessionStorage.setItem('vald', D.ov[minu] || ''); } catch { /* salvestus keelatud */ } }

/* Koha valik: kõik vallad ja linnad maakondade kaupa */
let kirjuta = () => {}; const vallad = $('vallad'), teata = t => { $('kohateade').textContent = t; };
function loend() {
  const s = lame($('vallaotsi').value.trim()), sobib = n => { const L = lame(n).split(/[ -]/); return L.some((_, i) => L.slice(i).join(' ').startsWith(s.replace(/-/g, ' '))); }, R = MAAK.map((m, k) => [m, D.ov.map((_, i) => i).filter(i => D.mk[i] === k && (!s || sobib(D.ov[i])))]).filter(r => r[1].length);
  $('kohaloend').innerHTML = R.map(([m, L]) => `<section><h3>${m} County</h3><div>${L.map(i => `<button type="button" data-k="${i}"${i === minu ? ' aria-current="true"' : ''}>${esc(D.ov[i])}</button>`).join('')}</div></section>`).join(''); teata(R.length ? '' : 'No municipality has that name.');
}
function avaKohad() { $('vallaotsi').value = ''; loend(); vallad.showModal(); if (matchMedia('(pointer: fine)').matches) $('vallaotsi').focus(); else vallad.querySelector('h2').focus(); $('kohaloend').parentNode.scrollTop = 0; $('kohaloend').querySelector('[aria-current]')?.scrollIntoView({ block: 'center' }); }
const votaKoht = i => { vallad.close(); valiKoht(i); };
/** Vald, kus seade praegu on. Selle leiab leht ise piiride järgi: asukohta kuhugi ei saadeta. */
function siin() {
  if (!navigator.geolocation) return teata('This device does not share its location.'); teata('Finding your location …');
  navigator.geolocation.getCurrentPosition(p => {
    const [x, y] = LEST.xy(p.coords.longitude, p.coords.latitude).map((v, i) => (v - [36e4, 637e4][i]) / 100), sees = k => k.kuju.reduce((s, q) => { for (let i = 0, j = q.length - 2; i < q.length; j = i, i += 2) if (q[i + 1] > y !== q[j + 1] > y && x < (q[j] - q[i]) * (y - q[i + 1]) / (q[j + 1] - q[i + 1]) + q[i]) s = !s; return s; }, false);
    let i = K.findIndex(sees); if (i < 0) { let m = 60; K.forEach((k, n) => k.kuju.forEach(q => { for (let j = 0; j < q.length; j += 2) { const d = Math.hypot(q[j] - x, q[j + 1] - y); if (d < m) { m = d; i = n; } } })); } // rannal või sillal: lähim vald kuni 6 km kaugusel
    if (i < 0) teata('You are not in Estonia right now. Pick a place from the list.'); else if (vallad.open) votaKoht(i);
  }, e => teata(e.code === 1 ? 'Location is blocked in your browser. Pick a place from the list.' : 'We could not find your location. Pick a place from the list.'), { timeout: 12000, maximumAge: 60000 });
}

/** Teemad lingist `#haridus-tihedus`. */
const lingist = () => { const [y, x] = location.hash.slice(1).split('-'); return TEEMA[y] && TEEMA[x] && x !== y ? [y, x] : null; };
const kerima = id => $(id).scrollIntoView({ block: 'start', behavior: vaikne.matches ? 'auto' : 'smooth' });
Promise.all([andmed('rahvastik'), hangi('piirid.json')]).then(([d, p]) => {
  D = d; N = D.ov.length; TEEMA.muutus.s = TEEMA.muutus.s.replace('2022', D.aeg.algus); const lahti = q => { let x = 0, y = 0; return q.map((v, i) => i % 2 ? y += v : x += v); }; // kujundis on esimene punkt ja edasi vahed
  D.ov.forEach((n, i) => { const kuju = (p.k[n] || []).map(lahti), B = kuju[0] || [0, 0]; let A = 0, x = 0, y = 0; for (let j = 0; j < B.length; j += 2) { const k = (j + 2) % B.length, q = B[j] * B[k + 1] - B[k] * B[j + 1]; A += q; x += (B[j] + B[k]) * q; y += (B[j + 1] + B[k + 1]) * q; } K.push({ kuju, kesk: A ? [x / 3 / A, y / 3 / A] : [B[0], B[1]], in: D.in[i], mk: D.mk[i] }); });
  const xs = K.flatMap(k => k.kuju.flatMap(q => q.filter((_, i) => !(i % 2)))), ys = K.flatMap(k => k.kuju.flatMap(q => q.filter((_, i) => i % 2))), o = L => L.reduce((m, v) => [Math.min(m[0], v), Math.max(m[1], v)], [1e9, -1e9]), [xa, xb] = o(xs), [ya, yb] = o(ys); P = { harju: p.harju.map(lahti), w: xb - xa, h: yb - ya, x: (xa + xb) / 2, y: (ya + yb) / 2 };
  $('y').innerHTML = $('x').innerHTML = TEEMAD.map(q => `<option value="${q}">${T(q).n}</option>`).join('');
  const h = lingist(), oma = valitudKoht(); let vald; try { vald = sessionStorage.getItem('vald'); } catch { /* salvestus keelatud */ } if (h) [Y, X] = h; minu = D.ov.indexOf(vald ?? oma?.kov); naita(true); kohakast(); document.body.classList.add('valmis');
  $('y').addEventListener('change', e => { const v = e.target.value; vali(v, v === X ? Y : X); }); $('x').addEventListener('change', e => { const v = e.target.value; vali(v === Y ? X : Y, v); });
  $('paar').addEventListener('click', () => { do paar = (paar + 1) % PAARID.length; while (PAARID[paar][0] === Y && PAARID[paar][1] === X); vali(...PAARID[paar]); });
  const B = [...$('vaade').children]; B.forEach((b, i) => b.addEventListener('click', () => { joonis = i; osutab = -1; B.forEach(q => q.setAttribute('aria-pressed', q === b)); naita(); }));
  document.querySelectorAll('[data-vali]').forEach(b => b.addEventListener('click', avaKohad)); $('vallaotsi').addEventListener('input', loend); $('asukoht').addEventListener('click', siin);
  $('vallaotsi').addEventListener('keydown', e => { if (e.key !== 'Enter' || e.isComposing) return; e.preventDefault(); const L = $('kohaloend').querySelectorAll('[data-k]'); if ($('vallaotsi').value.trim() && L.length) votaKoht(+L[0].dataset.k); else $('vallaotsi').blur(); });
  vallad.addEventListener('click', e => { const k = e.target.closest('[data-k]'); if (k) votaKoht(+k.dataset.k); else if (e.target === vallad || e.target.closest('.sulge')) vallad.close(); });
  $('kohaarvud').addEventListener('click', e => { const q = e.target.closest('[data-q]')?.dataset.q; if (q) { vali(q, q === X ? Y : X); kerima('seosed'); } });
  $('edetabel').addEventListener('click', e => { const k = e.target.closest('[data-k]'); if (k) { valiKoht(+k.dataset.k); kerima('place'); } });
  pilt.addEventListener('click', e => { const i = all(e); osutab = -1; valiKoht(i === minu ? -1 : i); }); pilt.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; const i = all(e); pilt.style.cursor = i < 0 ? '' : 'pointer'; if (i !== osutab) { osutab = i; joonista(); } }); pilt.addEventListener('pointerleave', () => { osutab = -1; joonista(); });
  addEventListener('hashchange', () => { const h = lingist(); if (h && (h[0] !== Y || h[1] !== X)) { [Y, X] = h; naita(); } });
  new ResizeObserver(() => { const w = pilt.clientWidth, h = pilt.clientHeight, d = Math.min(2, devicePixelRatio || 1); if (!w || w === W && h === H) return; W = w; H = h; pilt.width = w * d; pilt.height = h * d; if (ootel) cancelAnimationFrame(ootel); kaader(); }).observe(pilt);
  document.fonts?.ready.then(joonista); vaikne.addEventListener?.('change', joonista);
  // Otsing: vallad ja linnad on lehel olemas, aadressi leiab Maa- ja Ruumiamet
  ajalugu.taasta = () => true; kirjuta = otsing($('otsi'), $('vasted'), async q => { const A = aadressid(q), s = lame(q), L = D.ov.map((t, i) => ({ t, i, pikk: MAAK[D.mk[i]] + ' County' })).filter(k => lame(k.t).startsWith(s)).slice(0, 4); try { return [...L, ...(await A).filter(k => D.ov.includes(k.kov))].slice(0, 8); } catch (e) { if (L.length) return L; throw e; } }, k => { valiKoht(k.i ?? D.ov.indexOf(k.kov), 1); kerima('seosed'); }, () => valiKoht(-1, 1)); if (minu >= 0 && !$('otsi').kiire) kirjuta(D.ov[minu]);
}).catch(e => viga($('seosed'), e));
