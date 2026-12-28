// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Kas täna näeb virmalisi: NOAA virmaliste ovaal ja Kp prognoos, pilved Open-Meteost, päike ja kuu arvutatakse siin
const KOHAD = [['Tallinn', 24.75, 59.43], ['Paldiski', 24.05, 59.35], ['Käsmu', 25.92, 59.6], ['Rakvere', 26.36, 59.35], ['Kunda', 26.54, 59.5], ['Jõhvi', 27.42, 59.36], ['Narva', 28.19, 59.38], ['Iisaku', 27.31, 59.1], ['Mustvee', 26.94, 58.85], ['Haapsalu', 23.54, 58.94], ['Nõva', 23.68, 59.22], ['Rapla', 24.79, 59.01], ['Märjamaa', 24.43, 58.9], ['Paide', 25.56, 58.89], ['Aegviidu', 25.61, 59.28], ['Väike-Maarja', 26.25, 59.13], ['Jõgeva', 26.39, 58.75], ['Põltsamaa', 25.97, 58.65], ['Vändra', 25.04, 58.65], ['Virtsu', 23.51, 58.57], ['Pärnu', 24.5, 58.39], ['Häädemeeste', 24.5, 58.09], ['Viljandi', 25.6, 58.36], ['Kilingi-Nõmme', 24.96, 58.15], ['Tõrva', 25.93, 58], ['Tartu', 26.72, 58.38], ['Kallaste', 27.16, 58.66], ['Räpina', 27.46, 58.1], ['Otepää', 26.5, 58.06], ['Valga', 26.05, 57.78], ['Võru', 27, 57.84], ['Värska', 27.64, 57.96], ['Kärdla', 22.75, 59], ['Ristna', 22.06, 58.94], ['Orissaare', 23.08, 58.56], ['Kihelkonna', 22.03, 58.36], ['Kuressaare', 22.49, 58.25], ['Sõrve', 22.06, 57.91], ['Ruhnu', 23.25, 57.8]];
const NAIDE = { t: 'Käsmu', x: 609000, y: 6608800, naide: true }, VASTUS = [['ei', 'No'], ['voib', 'Maybe'], ['jah', 'Yes']], TUGEVUS = ['The aurora stays far in the north', 'The aurora is weak', 'The aurora is visible to the eye', 'The aurora is strong'], VASTU = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
let m, siin, nool, selgeM, oma = false, kirjuta = () => {}, riba, OVAAL, KP, W, W0, OOD = [], valitud = 0, tund = 0, laeb = true, nr = 0;
const hash = () => { if (oma) history.replaceState(null, '', '#' + encodeURIComponent([siin.t, Math.round(siin.x), Math.round(siin.y)].join('|'))); };
const pikk = k => k.lon ? [k.lon, k.lat] : LEST.ll(k.x, k.y);

/* Andmed. Iga allikas võib eraldi puududa, vastus tehakse sellest, mis on */
const NOAA = 'https://services.swpc.noaa.gov/';
async function laeRiba() {
  const [o, k] = await Promise.allSettled([hangi(NOAA + 'json/ovation_aurora_latest.json', 20000), hangi(NOAA + 'products/noaa-planetary-k-index-forecast.json', 15000)]);
  OVAAL = o.value?.coordinates ? { t: Date.parse(o.value['Forecast Time']), V: ribaNoaa(o.value) } : null; KP = k.value?.length ? k.value.map(r => ({ t: Date.parse((r.time_tag ?? r[0]).replace(' ', 'T') + 'Z'), kp: +(r.kp ?? r[1]) })).filter(r => r.t && isFinite(r.kp)) : null; if (!KP?.length) KP = null;
  if (KP && [0, 6, 12, 18].some(h => kpAjal(Date.now() + h * TUND) === null)) await tekstist();
}
/** Pärast südaööd (UTC) jääb NOAA tabelisse kuni ööpäevane auk, siis täidame selle NOAA tekstilise kolme päeva prognoosiga. */
async function tekstist() {
  try {
    const r = await fetch(NOAA + 'text/3-day-forecast.txt', { signal: AbortSignal.timeout(12000) }); if (!r.ok) return; const s = await r.text(), v = s.match(/:Issued: (\d{4}) (\w{3})/), p = s.match(/\n\s+(\w{3}) +(\d\d?) +\w{3} +\d\d? +\w{3} +\d\d?\s*\n(?=00-03UT)/); if (!v || !p) return;
    const t0 = Date.parse(`${p[1]} ${p[2]} ${+v[1] + (v[2] === 'Dec' && p[1] === 'Jan')} 00:00 UTC`), uued = []; for (const [, h, rida] of s.matchAll(/\n(\d\d)-\d\dUT(.*)/g)) (rida.match(/\d\.\d\d/g) || []).slice(0, 3).forEach((kp, i) => uued.push({ t: t0 + (i * 24 + +h) * TUND, kp: +kp }));
    KP = [...KP, ...uued.filter(u => u.t && !KP.some(k => k.t === u.t))].sort((a, b) => a.t - b.t);
  } catch (e) { console.warn(e.message); }
}
const kpAjal = t => { const r = KP?.findLast(k => k.t <= t); return r && t - r.t < 3 * TUND ? r.kp : null; };
const ribad = new Map(), ribaAjal = t => { const k = Math.round(t / TUND); if (!ribad.has(k)) { const kp = kpAjal(t); ribad.set(k, OVAAL && Math.abs(t - OVAAL.t) <= TUND ? OVAAL.V : kp === null ? null : ribaKp(kp, t)); } return ribad.get(k); };

/* Kolm ööd: iga tunni kohta virmaliste tugevus, pilved ja päikese kõrgus selles kohas */
function arvuta() {
  const [lo, la] = pikk(siin), K = vaateKaal(lo, la); OOD = []; let t = Date.now(); ribad.clear();
  for (let i = 0; i < 3; i++) {
    let D = pimeAeg(t, la, lo, -9); if (D && i === 0 && D.lopp - t < 27e5) D = pimeAeg(D.lopp + TUND, la, lo, -9);
    if (!D) { let k = Math.floor(t / TUND) * TUND, p = k; for (let x = k; x < k + 24 * TUND; x += TUND) if (paike(x, la, lo).korgus < paike(p, la, lo).korgus) p = x; D = { algus: p - 2 * TUND, lopp: p + 2 * TUND, valge: true }; }
    const a = Math.max(Math.floor(D.algus / TUND), i ? 0 : Math.floor(Date.now() / TUND)) * TUND, b = Math.ceil(D.lopp / TUND) * TUND, H = []; for (let x = a; x <= b; x += TUND) { const V = ribaAjal(x); H.push({ t: x, n: V ? nahtavus(V, K) : null, c: pilvAjal(W0, 0, x), p: paike(x, la, lo).korgus }); }
    const T = H.filter(h => h.n !== null); OOD.push({ D, a, b, H, pooleli: !i && D.algus < Date.now() && !D.valge, teada: T.length >= Math.min(H.length, 3), ...(T.length ? ooVastus(T) : { v: 0, n: 0 }) }); t = D.lopp + 2 * TUND;
  }
}
const ooNimi = (o, i) => i === 0 ? 'tonight' : 'in the night before ' + VASTU[nadalapaevNr(o.b)], nadalapaevNr = t => new Date(new Date(t).toLocaleString('en-US', { timeZone: AJAVOOND })).getDay();
const vahemik = o => o.lpp > o.alg ? `${taistund(o.alg)}–${taistund(o.lpp)}` : `around\u00a0${taistund(o.alg)}`;
const kuhu = la => la === null ? 'the Arctic Ocean, far to the north' : la >= 70 ? 'northern Norway' : la >= 66 ? 'Lapland' : la >= 64 ? 'Oulu' : la >= 62 ? 'central Finland' : la >= 60 ? 'southern Finland' : 'Estonia';

/* Vastus ja selgitused */
function kirjelda() {
  const o = OOD[valitud], koht = (siin.naide ? 'Example: ' : '') + siin.t, i = valitud, T = $('pealkiri');
  if (laeb || !o) return;
  if (!OVAAL && !KP) { T.textContent = 'No data on the northern lights'; $('alapealkiri').textContent = 'NOAA is not responding.'; $('ajad').hidden = true; $('info').innerHTML = '<p>Without this data we cannot tell whether the aurora reaches here.</p><button type="button" class="nupp" data-uuesti>Try again</button>'; return; }
  $('ajad').hidden = false; const [kl, sona] = VASTUS[o.v], ilma = !W0, millal = i ? ooNimi(o, i) : '';
  T.innerHTML = `<em class="${kl}">${sona}</em> <span>${i ? (o.v ? 'they can be seen' : 'northern lights') : ['northern lights tonight', 'northern lights tonight', 'they can be seen tonight'][o.v]}</span>`;
  const nyyd = o.pooleli && o.v && o.alg === o.H[0].t, aeg = o.v && ilma ? (nyyd ? 'If the sky is clear, look now.' : `If the sky is clear, the best time is ${vahemik(o)}.`) : o.v ? (nyyd ? (o.v === 2 ? 'Now is a good time to look.' : 'Look now, this is the best time.') : `The best time is ${vahemik(o)}.`) : { valge: 'The night is too light.', nork: 'The aurora stays too far north.', pilves: 'The sky is cloudy.' }[o.miks];
  $('alapealkiri').textContent = `${millal ? millal[0].toUpperCase() + millal.slice(1) + '. ' : ''}${koht}. ${aeg}`;
  const h = o.parim, [lo, la] = pikk(siin), serv = h && lounaserv(ribaAjal(h.t), Math.max(-20, Math.min(40, lo))), L = tugevus(o.D.valge && h ? h.n : o.n), F = [], kohe = o.pooleli && h === o.H[0];
  F.push(fakt('virmaline', '#15795a', TUGEVUS[L], h ? `${kohe ? 'Now' : 'At ' + taistund(h.t)} the aurora band reaches as far as ${kuhu(serv)}. ${o.D.valge ? '' : ['That is too far from here.', 'From here it barely rises above the horizon. A phone camera sees more than the eye.', 'Look north, it will be low in the sky.', 'Look north and also overhead.'][L]}` : ''));
  const C = o.H.filter(x => x.c !== null && x.p <= -9), S = C.filter(x => x.c <= 40), kc = C.reduce((a, x) => a + x.c, 0) / C.length;
  F.push(!W0 ? fakt('pilv', '#4a5f8c', 'Clouds not known', 'The weather forecast is not responding. <button type="button" class="nupp vaikne vaike" data-uuesti>Try again</button>') : !C.length ? '' : fakt('pilv', '#4a5f8c', S.length === C.length ? 'Clear sky' : !S.length ? (kc > 80 ? 'Cloudy all night' : 'Mostly cloudy') : 'Clear for part of the night', S.length && S.length < C.length ? `There is least cloud ${selgeAeg(S)}.` : `Average cloud cover at night is ${nf(kc)}%.`));
  F.push(o.D.valge ? fakt('kuu', '#2f3a80', 'White night', valgeJutt(la, lo)) : fakt('kuu', '#2f3a80', `Dark ${kell(o.D.algus)}–${kell(o.D.lopp)}`, kuuJutt(o, la, lo)));
  const s = selgem(o); if (s) F.push(fakt('taht', '#a86412', `Clearer sky: ${s.nimi}`, `${s.km < 15 ? 'Right near here' : nf(s.km) + ' km away'}. At ${taistund(s.t)} cloud cover there is about ${nf(s.c)}%.${L < 1 ? ' It will not bring the aurora, but you will see stars.' : ''} <button type="button" class="nupp vaikne vaike" data-selge>Show on map</button>`));
  $('info').innerHTML = F.join('') + (o.v ? '<p class="mut">On the time bar, green means you can see it and yellow means you may.</p>' : '') + '<h2>Three nights</h2><div class="ood">' + OOD.map((q, j) => `<button type="button" data-oo="${j}" aria-pressed="${j === i}"><em class="${q.teada ? VASTUS[q.v][0] : ''}">${q.teada ? VASTUS[q.v][1] : 'Not known'}</em><span><b>${j ? 'Night before ' + VASTU[nadalapaevNr(q.b)] : 'Tonight'}</b>${luhidalt(q)}</span></button>`).join('') + '</div>';
  $('info').insertAdjacentHTML('beforeend', `<h2>How to see them</h2><p>Go away from city lights to a place with a view of the northern sky: the edge of a field or the north coast. Let your eyes get used to the dark for 15 minutes. To the eye, weak aurora looks grey like thin cloud; in a phone’s night photo it is green.</p>`);
  selgeMark(s);
}
const selgeAeg = S => { const a = S.reduce((p, q) => q.c < p.c ? q : p), i = S.indexOf(a); let x = i, y = i; while (x > 0 && S[x].t - S[x - 1].t <= TUND) x--; while (y < S.length - 1 && S[y + 1].t - S[y].t <= TUND) y++; return x === y ? `around ${taistund(a.t)}` : `at ${taistund(S[x].t)}–${taistund(S[y].t)}`; };
const luhidalt = q => !q.teada ? 'There is no aurora forecast for this night yet.' : q.miks === 'valge' ? 'The night is too light.' : [TUGEVUS[tugevus(q.n)], pilveLause(q)].filter(Boolean).join(', ') + '.';
const pilveLause = q => { const C = q.H.filter(x => x.c !== null && x.p <= -9); if (!C.length) return ''; const s = C.filter(x => x.c <= 40).length / C.length; return s > .8 ? 'the sky is clear' : s > .25 ? 'the sky is clear for part of the night' : 'the sky is cloudy'; };
const valgeJutt = (la, lo) => { const p = pimedusTuleb(Date.now(), la, lo, -9); return `The sun does not go far enough below the horizon.${p ? ` Nights dark enough begin here around ${paev(p.algus)}.` : ''}`; };
function kuuJutt(o, la, lo) {
  const a = Math.max(o.D.algus, o.pooleli ? Date.now() : 0), b = o.D.lopp, k = kuu((a + b) / 2, la, lo), M = kuuMuutus(a, b, la, lo), yleval = kuu(a, la, lo).korgus > -.6; if (!yleval && !M.length) return 'There is no moon in the sky, which is good.';
  const millal = M.length ? M.map(x => `${x.touseb ? 'rises' : 'sets'} at ${kell(x.t)}`).join(' and ') : 'is up all night'; return `The moon is ${nf(k.osa * 100)}% lit and ${millal}.${k.osa > .5 ? ' A bright moon hides weak aurora.' : ''}`;
}
/** Lähim koht, kus taevas on virmaliste parimal ajal selge. Ainult siis, kui kodu kohal on pilvi rohkem. */
function selgem(o) {
  if (!W || !W0 || o.D.valge || !o.parim) return null; const pime = o.H.filter(h => h.p <= -9 && h.n !== null); if (!pime.length) return null;
  const t = pime.reduce((a, h) => h.n > a.n ? h : a).t, c0 = pilvAjal(W0, 0, t), p = pikk(siin); if (c0 === null || c0 <= 40) return null;
  const R = KOHAD.map(([nimi, lo, la], i) => ({ nimi, lo, la, t, c: pilvAjal(W, i, t), km: kmVahe(p, [lo, la]) })).filter(r => r.c !== null && r.c <= 30 && r.c < c0 - 25).sort((a, b) => a.km - b.km); return R[0] || null;
}
function selgeMark(s) { selgeM?.remove(); selgeM = null; if (!m || !s) return; const [x, y] = LEST.xy(s.lo, s.la); selgeM = mark(m, x, y, { ikoon: 'taht', varv: '#a86412', nimi: `Clearer sky: ${s.nimi}` }); selgeM.koht = s; }

/* Öö tunnid liuguril: rada näitab, millal näeb */
function teeRiba() {
  const o = OOD[valitud]; if (!o) return; const n = (o.b - o.a) / TUND, M = [], algus = o.a, samm = n > 11 ? 3 : n > 6 ? 2 : 1;
  for (let k = 0; k <= n; k++) { const h = +taistund(algus + k * TUND); if (k === 0 && o.pooleli) M.push([0, 'now']); else if (h % samm === 0 && !(o.pooleli && k < n * .17)) M.push([k, String(h)]); }
  riba?.peata(); riba = ajariba({ min: 0, max: n, samm: .25, v: tund, nimi: 'Time at night', tekst: v => 'kell ' + kell(algus + v * TUND), margid: M, mangi: 2.2, muutus: v => { const muutus = v !== tund; tund = v; joonistaTund(); if (muutus) tunniJutt(); } });
  const V = { 0: 'rgba(160,172,208,.45)', 1: '#f0b64a', 2: '#2fd394' }, inp = $('ajad').querySelector('input'); inp.style.setProperty('--rada', `linear-gradient(90deg, ${o.H.map((h, k) => `${V[h.v ?? 0]} ${(k / n * 100).toFixed(1)}%`).join(', ')})`); joonistaTund();
}
function tunniJutt() {
  const o = OOD[valitud], t = o.a + tund * TUND, V = ribaAjal(Math.round(t / TUND) * TUND), [lo, la] = pikk(siin), c = pilvAjal(W0, 0, t), p = paike(t, la, lo).korgus, L = V && tugevus(nahtavus(V, vaateKaal(lo, la)));
  $('alapealkiri').textContent = `${kell(t)}: ` + [p > -9 ? 'too light' : '', c === null ? '' : `clouds ${nf(c)}%`, L === null ? '' : ['the aurora is far in the north', 'the aurora is weak', 'the aurora is visible to the eye', 'the aurora is strong'][L]].filter(Boolean).join(', ') + '.';
}
const joonistaTund = () => { const o = OOD[valitud]; if (o) { kuma.sea(o.a + tund * TUND); m?.triggerRepaint(); } };

/* Kaardikiht: virmaliste kuma ja Eesti pilved ühe pildina. Arvud on väikeses tekstuuris, pehme üleminek ja kihisemine tehakse videokaardil */
const PV = { lo: 20.6, la: 57.1, dlo: 8.6, dla: 3, w: 44, h: 36 };
const kuma = (() => {
  const PIKSEL = `#version 300 es
precision highp float; in vec2 q; uniform sampler2D A, P; uniform float f, aeg, suum, on; out vec4 o;
float h(vec2 p) { p = fract(p * vec2(.1031, .1130)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x * 43.17); }
float n(vec2 p) { vec2 i = floor(p), g = fract(p); g = g * g * (3. - 2. * g); return mix(mix(h(i), h(i + vec2(1, 0)), g.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), g.x), g.y); }
vec2 h2(vec2 p) { vec3 a = fract(p.xyx * vec3(.1031, .1030, .0973)); a += dot(a, a.yzx + 33.33); return fract((a.xx + a.yz) * a.zy) * 2. - 1.; }
float gn(vec2 p) { vec2 i = floor(p), g = fract(p), u = g * g * g * (g * (g * 6. - 15.) + 10.); return mix(mix(dot(h2(i), g), dot(h2(i + vec2(1, 0)), g - vec2(1, 0)), u.x), mix(dot(h2(i + vec2(0, 1)), g - vec2(0, 1)), dot(h2(i + vec2(1, 1)), g - vec2(1, 1)), u.x), u.y); }
float pilv(vec2 p) { float s = 0., a = .62; vec2 e = fwidth(p); float w = max(e.x, e.y); for (int i = 0; i < 6; i++) { s += a * gn(p) * (1. - smoothstep(.12, .4, w)); w *= 2.; p = mat2(1.62, 1.18, -1.18, 1.62) * p + 7.3; a *= .52; } return s; }
vec4 sile(sampler2D t, vec2 u, vec2 s) { vec2 p = u * s - .5, g = fract(p); p -= g; vec2 g2 = g * g, g3 = g2 * g, a = (1. - g) * (1. - g) * (1. - g) / 6., b = (4. - 6. * g2 + 3. * g3) / 6., d = g3 / 6., c = 1. - a - b - d, k = a + b, l = c + d, x = p - .5 + b / k, y = p + 1.5 + d / l; x /= s; y /= s; return (texture(t, vec2(x.x, x.y)) * k.x + texture(t, vec2(y.x, x.y)) * l.x) * k.y + (texture(t, vec2(x.x, y.y)) * k.x + texture(t, vec2(y.x, y.y)) * l.x) * l.y; }
void main() {
  float lo = q.x * 360. - 180., la = degrees(atan(sinh(3.14159265 * (1. - 2. * q.y)))); vec2 u = (vec2(lo - ${V0.lo}., la - ${V0.la}.) + .5) / vec2(${V0.w}., ${V0.h}.);
  vec2 s = sile(A, clamp(u, 0., 1.), vec2(${V0.w}., ${V0.h}.)).rg; float v = mix(s.r * s.r, s.g * s.g, f); vec2 e = smoothstep(vec2(0.), vec2(.1), min(u, 1. - u)); v *= e.x * e.y;
  float w = n(vec2(lo * .16 + aeg * .035, la * .5 - aeg * .02)) - .5, r = n(vec2(lo * .55 + w * 5. - aeg * .05, la * .22 + aeg * .015)) * .65 + n(vec2(lo * 1.7 + w * 9. + aeg * .07, la * .3)) * .35;
  v *= .62 + .76 * r; float a = (1. - exp(-v * (2.1 + v * 1.9))) * (.93 - .1 * smoothstep(.5, 1.1, v)); a *= smoothstep(.006, .05, v) * (.95 + .05 * sin(aeg * .4));
  vec3 c = mix(vec3(.42, .29, .86), vec3(.13, .74, .56), smoothstep(.03, .2, v)); c = mix(c, vec3(.45, 1., .70), smoothstep(.2, .6, v)); c = mix(c, vec3(.74, 1., .84), smoothstep(.7, 1.25, v) * .5) * (.74 + .42 * r); a *= mix(1., .5, smoothstep(6., 10., suum));
  vec4 k = vec4(c * a, a * .92);
  if (on > 0.) { vec2 b = vec2(lo - ${PV.lo.toFixed(2)}, la - ${PV.la.toFixed(2)}) / vec2(${PV.dlo.toFixed(2)}, ${PV.dla.toFixed(2)}); if (b.x > 0. && b.y > 0. && b.x < 1. && b.y < 1.) { vec2 t = sile(P, b, vec2(${PV.w}., ${PV.h}.)).rg; vec2 z = vec2(lo, la * 1.9); float y = clamp(.5 + pilv(z * 1.5 + aeg * .012 + .5 * gn(z * .9)) * 1.05, 0., 1.); vec2 sv = smoothstep(vec2(0.), vec2(.09), min(b, 1. - b)); float d = smoothstep(1. - t.r - .3, 1. - t.r + .3, y) * smoothstep(.03, .2, t.r) * smoothstep(.12, .8, t.g + (y - .5) * .9 * (1. - t.g)) * sv.x * sv.y * .80 * on; vec3 g = mix(vec3(.52, .58, .74), vec3(.80, .84, .93), y); k = vec4(g * d, d) + k * (1. - d); } }
  float mm = (h(gl_FragCoord.xy) - .5) / 255.; o = max(k + vec4(mm, mm, mm, 0.) * k.a, 0.); }`;
  const TIPP = `#version 300 es
in vec2 a; uniform mat4 M; uniform vec4 R; out vec2 q; void main() { q = R.xy + a * R.zw; gl_Position = M * vec4(q, 0., 1.); }`;
  let gl, pr, U = {}, vao, tA, tP, aeg = 0, soovA, soovP, kaal2, elus = 0, viimane = 0, ajasti = 0;
  const R = [mercX(V0.lo), mercY(V0.la + V0.h - 1), mercX(V0.lo + V0.w - 1) - mercX(V0.lo), mercY(V0.la) - mercY(V0.la + V0.h - 1)];
  const tekst = () => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); return t; };
  const lae = (t, w, h, d) => { gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, d); };
  /** Pilvepildi iga punkti kaalud lähimate ennustuskohtade järgi; Eestist eemal pilved hajuvad. */
  const kaalud = () => kaal2 ||= Array.from({ length: PV.w * PV.h }, (_, q) => { const p = [PV.lo + (q % PV.w + .5) / PV.w * PV.dlo, PV.la + (Math.floor(q / PV.w) + .5) / PV.h * PV.dla], D = KOHAD.map((k, i) => [i, kmVahe(p, [k[1], k[2]])]).sort((a, b) => a[1] - b[1]).slice(0, 7), s = D.map(([i, d]) => [i, 1 / (d * d + 60)]), S = s.reduce((a, b) => a + b[1], 0); return { s: s.map(([i, w]) => [i, w / S]), m: Math.max(0, Math.min(1, (62 - D[0][1]) / 34)) }; });
  let kA = '', f = 0, onPilv = 0;
  return {
    sea(t) {
      const a = Math.floor(t / TUND) * TUND, A = ribaAjal(a), B = ribaAjal(a + TUND) || A; f = B === A ? 0 : (t - a) / TUND; f = f * f * (3 - 2 * f); const k = a + '|' + ribad.size + '|' + !!A;
      if (k !== kA) { kA = k; const d = new Uint8Array(V0.w * V0.h * 4); for (let i = 0; i < V0.w * V0.h; i++) { d[4 * i] = Math.sqrt((A?.[i] ?? 0) / 100) * 255; d[4 * i + 1] = Math.sqrt((B?.[i] ?? 0) / 100) * 255; d[4 * i + 3] = 255; } soovA = d; }
      onPilv = W && pilvAjal(W, 0, t) !== null ? 1 : 0; if (onPilv) { const c = KOHAD.map((_, i) => pilvAjal(W, i, t) / 100), K = kaalud(), d = new Uint8Array(PV.w * PV.h * 4); for (let i = 0; i < K.length; i++) { let v = 0; for (const [j, w] of K[i].s) v += c[j] * w; d[4 * i] = v * 255; d[4 * i + 1] = K[i].m * 255; d[4 * i + 3] = 255; } soovP = d; }
      this.elusta();
    },
    uuenda() { kA = ''; },
    /** Kihiseb kuni 40 sekundit pärast viimast puudutust, et telefoni akut mitte kulutada. */
    elusta() { elus = performance.now() + 40000; m?.triggerRepaint(); },
    kiht: { id: 'kuma', type: 'custom', renderingMode: '2d',
      onAdd(_, g) {
        gl = g; pr = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, TIPP], [gl.FRAGMENT_SHADER, PIKSEL]]) { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(x)); gl.attachShader(pr, x); } gl.bindAttribLocation(pr, 0, 'a'); gl.linkProgram(pr);
        for (const u of ['M', 'R', 'A', 'P', 'f', 'aeg', 'suum', 'on']) U[u] = gl.getUniformLocation(pr, u); vao = gl.createVertexArray(); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.bindVertexArray(null); tA = tekst(); tP = tekst(); lae(tA, 1, 1, new Uint8Array(4)); lae(tP, 1, 1, new Uint8Array(4));
      },
      render(_, a) {
        gl.activeTexture(gl.TEXTURE0); if (soovA) { lae(tA, V0.w, V0.h, soovA); soovA = null; } if (soovP) { lae(tP, PV.w, PV.h, soovP); soovP = null; } const nyyd = performance.now(), liigub = !rahulik.matches && !document.hidden && nyyd < elus; if (viimane && liigub) aeg += Math.min(.1, (nyyd - viimane) / 1000) * Math.min(1, (elus - nyyd) / 6000); viimane = nyyd;
        gl.useProgram(pr); gl.bindVertexArray(vao); gl.disable(gl.DEPTH_TEST); gl.disable(gl.STENCIL_TEST); gl.disable(gl.CULL_FACE); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.uniformMatrix4fv(U.M, false, new Float32Array(a.defaultProjectionData?.mainMatrix || a)); gl.uniform4f(U.R, ...R); gl.uniform1i(U.A, 0); gl.uniform1i(U.P, 1); gl.uniform1f(U.f, f); gl.uniform1f(U.aeg, aeg); gl.uniform1f(U.suum, m.getZoom()); gl.uniform1f(U.on, onPilv);
        gl.bindTexture(gl.TEXTURE_2D, tA); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, tP); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.bindVertexArray(null); gl.activeTexture(gl.TEXTURE0);
        clearTimeout(ajasti); if (liigub) ajasti = setTimeout(() => m.triggerRepaint(), 30);
      } },
  };
})();

/* Vaated: kaugelt on näha virmaliste riba, lähedalt pilved */
const VAADE = { riba: lai.matches ? [[11, 57.2], [37, 69.6]] : [[13, 57.6], [36, 69.6]], pilved: [[21.7, 57.5], [28.3, 59.75]] };
const naitaVaadet = (v, kohe) => { m?.fitBounds(VAADE[v], { padding: { ...varu(lai.matches ? 24 : 6), ...(lai.matches ? {} : { bottom: varu(6).bottom + 18 }) }, duration: kohe || rahulik.matches ? 0 : 1400 }); for (const b of document.querySelectorAll('[data-vaade]')) b.setAttribute('aria-pressed', b.dataset.vaade === v); };
/** Kaar, kust kaugemal virmalisi enam ei näe (umbes 800 km põhja poole). */
function pilguKaar([lo, la]) { const P = []; for (let a = -64; a <= 64; a += 2) { const d = 800 / 6371, r = a * KRAAD, f = la * KRAAD, y = Math.asin(Math.sin(f) * Math.cos(d) + Math.cos(f) * Math.sin(d) * Math.cos(r)); P.push([lo + Math.atan2(Math.sin(r) * Math.sin(d) * Math.cos(f), Math.cos(d) - Math.sin(f) * Math.sin(y)) / KRAAD, y / KRAAD]); } return FC([{ type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: P } }]); }

/** Seab valitud öö: liugur läheb praegusele tunnile või selle öö parimale tunnile. */
function valiOo(i) { valitud = i; const o = OOD[i]; if (!o) return; tund = o.pooleli ? 0 : Math.max(0, Math.min((o.b - o.a) / TUND, ((o.parim?.t ?? o.a) - o.a) / TUND)); kirjelda(); if ($('ajad').hidden) return; teeRiba(); madal(); }
const madal = () => { const a = $('ajad'), e = a.hidden ? $('alapealkiri') : a, h = Math.ceil(e.getBoundingClientRect().bottom - leht.getBoundingClientRect().top + 8); if (h > 60) leht.dataset.madal = h; };
function koikValmis() { arvuta(); kuma.uuenda(); valiOo(0); }
async function vali(k, { lend = true } = {}) {
  siin = k; const nr2 = ++nr, [lo, la] = pikk(k); hash(); $('lingid').innerHTML = siia(k, ['oo', 'paike', 'vaade', 'loomad']);
  if (m) { nool?.remove(); nool = mark(m, k.x, k.y, { ikoon: 'kodu', varv: '#f2701c', nimi: k.t, valitud: true }); allikas(m, 'kaar', pilguKaar([lo, la])); if (lend) naitaVaadet('riba'); }
  W0 = null; try { W0 = await pilved([[la, lo]]); } catch (e) { console.warn(e.message); } if (nr2 !== nr) return; if (!laeb) koikValmis();
}
/** Laeb kõik andmed uuesti. */
async function laeKoik() {
  laeb = true; $('info').innerHTML = '<p class="mut">Loading aurora and cloud data …</p>'; const k = siin;
  await Promise.all([laeRiba(), pilved(KOHAD.map(q => [q[2], q[1]])).then(w => { W = w; }, e => { W = null; console.warn(e.message); }), W0 ? 0 : pilved([pikk(k).slice().reverse()]).then(w => { if (siin === k) W0 = w; }, () => {})]); laeb = false; laetud = Date.now(); koikValmis();
}
let laetud = 0;

(async () => {
  kirjuta = otsing($('otsi'), $('vasted'), aadressid, k => { oma = true; leheKoht(1); vali(k); });
  const siit = (lon, lat) => kaardilt(lon, lat, k => { kirjuta(k.t); oma = true; leheKoht(1); vali(k); });
  const [t, x, y] = decodeURIComponent(location.hash.slice(1)).split('|'); siin = NAIDE; if (+x && +y) { oma = true; siin = { t: t || 'Place on the map', x: +x, y: +y }; kirjuta(siin.t); } else meenuta(k => { oma = true; siin = k; kirjuta(k.t); });
  $('info').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.oo) { valiOo(+b.dataset.oo); document.querySelector('.sisu').scrollTop = 0; $('info').querySelector(`[data-oo="${valitud}"]`)?.focus({ preventScroll: true }); } else if ('uuesti' in b.dataset) { W0 = null; laeKoik(); } else if ('clear' in b.dataset && selgeM) { leheKoht(0); const s = selgeM.koht, [x2, y2] = LEST.xy(s.lo, s.la); lenda(m, x2, y2, 8.4); } });
  $('vaated').addEventListener('click', e => { const v = e.target.dataset.vaade; if (v) { leheKoht(0); naitaVaadet(v); } });
  leheKoht(1); $('lingid').innerHTML = siia(siin, ['oo', 'paike', 'vaade', 'loomad']); const andmedKohal = laeKoik();
  const kaart = await avaKaart({ asukoht: siit, keskel: [24, 64], suum: 3.4, oo: true }); kaart.setMinZoom(2.4); kaart.setMaxBounds([[-32, 25], [68, 80]]); m = kaart;
  const S = m.getStyle().layers.find(l => l.type === 'symbol').id; naitaVaadet('riba', true);
  for (const l of m.getStyle().layers) if (/ice|glacier/.test(l.id)) m.setLayoutProperty(l.id, 'visibility', 'none'); // hele liustikulaik paistaks virmaliste sees plekina
  try { m.addLayer(kuma.kiht, S); } catch (e) { console.error(e); teade('This device cannot show the aurora layer. The answer is still on the page.', 9000); }
  allikas(m, 'kaar', FC([])); m.addLayer({ id: 'kaar', type: 'line', source: 'kaar', layout: { 'line-cap': 'round' }, paint: { 'line-color': '#fff', 'line-width': 2, 'line-opacity': ['interpolate', ['linear'], ['zoom'], 5, .7, 7, 0], 'line-dasharray': [.1, 2.4] } }, S);
  legend(m, [['punkt', '#6bffb0', 'Strong aurora'], ['punkt', '#2a9c80', 'Weak aurora'], ['punkt', '#aab4d0', 'Clouds over Estonia'], ['tapid', '#7f8bb8', 'How far north you can see'], ['kodu', '#f2701c', 'Your place'], ['taht', '#a86412', 'Nearest clearer sky']]);
  m.on('click', e => siit(e.lngLat.lng, e.lngLat.lat)); for (const n of ['pointerdown', 'wheel']) addEventListener(n, () => kuma.elusta(), { passive: true }); m.on('dragstart', () => document.querySelectorAll('[data-vaade]').forEach(b => b.setAttribute('aria-pressed', false)));
  nool = mark(m, siin.x, siin.y, { ikoon: 'kodu', varv: '#f2701c', nimi: siin.t, valitud: true }); m.getSource('kaar').setData(pilguKaar(pikk(siin))); await andmedKohal; if (OOD.length) { kuma.uuenda(); joonistaTund(); selgeMark(selgem(OOD[valitud])); } document.body.classList.add('valmis');
  // Kui leht on kaua lahti olnud, küsitakse tagasi tulles värsked andmed
  document.addEventListener('visibilitychange', () => { if (!document.hidden && Date.now() - laetud > 20 * 6e4) laeKoik(); else if (!document.hidden) kuma.elusta(); });
})();
