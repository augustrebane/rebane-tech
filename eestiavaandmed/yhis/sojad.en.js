// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Sõja lugu öisel kaardil: liugur viib sündmusest sündmusesse, kihelkonnad vahetavad omanikku, nooled näitavad vägede teed ja märgid sündmuse kohta. Andmed: soda_*.json (tooriistad/avaandmed/sojad.py). Vajab pind, alus, kaart, lava, tervis, vallakaart ja riik
/** `ajad`: kuidas näidata, mis ajast kant kellegi käes oli. 'samm': sündmuse aeg, 'paev': arvutatud kuupäev, 'aasta': aasta. Kaart sõidab kaugemale, kui sündmus on väljaspool Eestit. `kokku`: kui kaua iga valitseja siin oli. */
const sojalugu = (nimi, { ajad = 'samm', kokku = false } = {}) => (async () => {
  const KEEL = document.documentElement.lang === 'en' ? 1 : 0, LOK = KEEL ? 'en-GB' : 'en-GB', kk = a => a[KEEL], kuupaev = t => new Date((t - 719163) * 864e5), aasta = t => kuupaev(t).getUTCFullYear();
  const pikalt = t => kuupaev(t).toLocaleDateString(LOK, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }), info = $('info');
  info.innerHTML = '<p class="ootab">Loading …</p>'; const POHI = [...PIND.eesti]; POHI[2] += MOB() ? .34 : .16; PIND.eesti = [...POHI]; PIND.kogu = [...POHI]; // paremal on ruumi Narva märgile
  let A, M, PI; try { [A, M, PI] = await Promise.all([andmed(`soda_${nimi}`), andmed('murded'), andmed('sojapiirid')]); } catch (e) { return viga(info, e); }
  const rgb = v => [1, 3, 5].map(i => parseInt(v.slice(i, i + 2), 16)), P = A.pooled, RGB = Object.fromEntries(Object.entries(P).map(([k, q]) => [k, rgb(q[2])])), S = A.s, YHED = M.kihelkonnad.map(([n, x, y, K], i) => { const R = K.map(lahtikujund), [u, v] = yhikuks(36e4 + x * 100, 637e4 + y * 100); return { n, i, x: u, y: v, K: R, E: 36e4 + x * 100, N: 637e4 + y * 100, tee: kujundiks(R), pind: R.reduce((s, q) => s + ringiPind(q), 0), aeg: A.k[i], v: null }; });
  const PIIR = PI.map(([i, j, q]) => { const t = new Path2D(), L = lahtikujund(q); L.forEach((p, n) => n ? t.lineTo(...p) : t.moveTo(...p)); return { i, j, t }; }), NAABER = YHED.map(() => []); for (const { i, j } of PIIR) { NAABER[i].push(j); NAABER[j].push(i); }
  const kelle = (k, t) => { let o = k.aeg[0][1]; for (const [a, p] of k.aeg) if (a <= t) o = p; return o; }, MARKE = { lahing: 'M5 4l11.500 11.500M19 4 7.500 15.500M14 17.500l4-4M10 17.500l-4-4M17 16.500l3 3M7 16.500l-3 3', piiramine: 'M6 20V4.500h2.500v2h2v-2h3v2h2v-2H18V20zM10.300 20v-4.500a1.700 1.700 0 0 1 3.400 0V20', tuli: 'M12.300 3c.8 3.600 5.200 5.300 5.200 10.700a5.500 5.500 0 0 1-11 0c0-2.200 1-3.900 2.200-5 .3 1.500.9 2.200 1.600 2.300C11.200 9 10.700 6 12.300 3z', 'märk': 'M7 21V4M7 4.800h10.500l-2.800 3.700 2.800 3.700H7' };
  for (const k in P) P[k][4] = '#' + RGB[k].map(v => Math.round(v + (255 - v) * .62).toString(16).padStart(2, '0')).join('');
  for (const n in MARKE) MARKE[n] = new Path2D(MARKE[n]);
  const LINN = [['Tallinn', 542400, 6588900], ['Tartu', 659300, 6474000], ['Narva', 738716, 6589425], ['Pärnu', 530760, 6471617], ['Viljandi', 593137, 6469928], ['Kuressaare', 411353, 6457437], ['Võru', 678415, 6414737], ['Haapsalu', 473492, 6532848], ['Rakvere', 634419, 6580948], ['Paide', 589243, 6528025], ['Valga', 623194, 6405963], ['Kärdla', 427820, 6540367], ['Riia/Riga', 506696, 6311785], ['Pihkva/Pskov', 757161, 6416990]];
  const pehme = f => f < .5 ? 4 * f ** 3 : 1 - (2 - 2 * f) ** 3 / 2; /** Sündmus, mis kaob pildilt pehmelt, ja kas sama koha märk oli juba näha. */ let vana = null, olnudMargid = []; const oli = q => olnudMargid.some(z => z[0] === q[0] && z[1] === q[1]);
  let samm = 0, kell = S[0].t, tee = null, algus = performance.now(), eelmine = 0, kord = 0, valitud = -1, koht = null, L, kirjuta = () => {}, riba;
  const nimeks = n => n.includes('/') ? n.split('/')[KEEL] : n, kohaks = k => k.n === 'Setumaa' ? k.n : `${k.n} parish`;

  /* ---------- Kaamera ---------- */
  /** Mis peab igal sammul näha olema: Eesti, sündmuste märgid ja noolte otsad. Kaugelt tulev nool (Novgorod, Taani) algab pildi servast. */
  const RAAMID = (() => {
    const R = S.map(s => { const r = [...POHI], lisa = ([x, y], dx, dy) => { r[0] = Math.min(r[0], x - dx); r[1] = Math.min(r[1], y - dy); r[2] = Math.max(r[2], x + dx); r[3] = Math.max(r[3], y + dy); }; for (const q of s.n || []) lisa(LEST.ll(q[0], q[1]), .3, .2); for (const q of s.a || []) { const [x, y] = LEST.ll(q[1], q[2]); lisa(LEST.ll(q[3], q[4]), .12, .08); lisa([piir(21.6, 28.66, x), piir(56.86, 59.98, y)], .06, .1); } return r; });
    // Kaart ei sõida ühe sammu pärast edasi-tagasi; kui väljas on palju sündmusi, on vaade kogu aeg sama
    for (const [i, f] of [[0, Math.min], [1, Math.min], [2, Math.max], [3, Math.max]]) { const v = R.map(r => r[i]), g = f === Math.min ? Math.max : Math.min, lai = v.map((_, j) => f(...v.slice(Math.max(0, j - 1), j + 2))), K = f(...v), palju = v.filter(x => Math.abs(x - POHI[i]) > .1).length > S.length * .4; R.forEach((r, j) => { r[i] = palju ? K : g(...lai.slice(Math.max(0, j - 1), j + 2)); }); } return R;
  })();
  let K0 = RAAMID[0], K1 = RAAMID[0], kalgus = -1e5; PIND.eesti = [...K1];
  function kaamera(nyyd) { const r = RAAMID[samm]; if (!SUUM.nihkes() && r.some((v, i) => v !== K1[i])) { K0 = [...PIND.eesti]; K1 = r; kalgus = nyyd; } const f = rahulik.matches ? 1 : piir(0, 1, (nyyd - kalgus) / 1500), e = pehme(f); PIND.eesti = K0.map((v, i) => v + (K1[i] - v) * e); }

  /* ---------- Kaart ---------- */
  function nool([pool, x1, y1, x2, y2], f, m, paistab = 1) {
    const a = lestis(x1, y1), b = lestis(x2, y2), d = Math.hypot(b[0] - a[0], b[1] - a[1]); if (d < 24) return; if (f <= 0 || paistab <= 0) return; const e = pehme(f);
    const tagasi = Math.min(d * .3, m ? 15 : 20), ux = (b[0] - a[0]) / d, uy = (b[1] - a[1]) / d, L2 = [b[0] - ux * tagasi, b[1] - uy * tagasi], K = [(a[0] + L2[0]) / 2 + uy * d * .15, (a[1] + L2[1]) / 2 - ux * d * .15], p = u => [(1 - u) ** 2 * a[0] + 2 * u * (1 - u) * K[0] + u * u * L2[0], (1 - u) ** 2 * a[1] + 2 * u * (1 - u) * K[1] + u * u * L2[1]];
    const pea = m ? 11 : 16, V = [], T = [], lopp = Math.max(.02, e - pea * .8 / d); let tipp, siht; for (let i = 0; i <= 26; i++) { const u = lopp * i / 26, [x, y] = p(u), [x3, y3] = p(Math.min(1, u + .01)), q = Math.hypot(x3 - x, y3 - y) || 1, w = (m ? 1 : 1.5) + (m ? 2.6 : 4) * i / 26; siht = [(x3 - x) / q, (y3 - y) / q]; V.push([x - siht[1] * w, y + siht[0] * w]); T.unshift([x + siht[1] * w, y - siht[0] * w]); tipp = [x, y]; }
    c.globalAlpha = paistab * piir(0, 1, f * 4); const [sx, sy] = siht, [tx, ty] = tipp, w = pea * .72, g = c.createLinearGradient(...a, ...L2), v = P[pool][2]; g.addColorStop(0, v + '00'); g.addColorStop(.35, v + 'cc'); g.addColorStop(1, v);
    c.beginPath(); [...V, [tx - sy * w, ty + sx * w], [tx + sx * pea, ty + sy * pea], [tx + sy * w, ty - sx * w], ...T].forEach((q, i) => i ? c.lineTo(...q) : c.moveTo(...q)); c.closePath(); c.lineJoin = 'round'; c.strokeStyle = 'rgba(11,15,45,.85)'; c.lineWidth = m ? 3.5 : 5; c.stroke(); c.fillStyle = g; c.fill(); c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = m ? .9 : 1.2; c.stroke(); c.globalAlpha = 1;
  }
  function marker([x, y, liik, n], m, nyyd, paistab = 1, kasv = 1) {
    const [a, b] = lestis(x, y), r = (m ? 12 : 16) * (.55 + .45 * kasv); c.globalAlpha = paistab; n = nimeks(n); if (liik === 'arv') { silt(n, a, b + 8, { k: m ? 21 : 34, p: 800, v: '#ffd9a8', s: '#0b0f2d', l: m ? 4 : 6 }); KATE.push([a - 24, b - 20, a + 24, b + 12]); c.globalAlpha = 1; return; }
    if (!rahulik.matches && liik !== 'märk') { const f = (nyyd - algus) % 2800 / 2800; c.globalAlpha = (1 - f) * .7 * paistab; c.strokeStyle = '#ff9a5c'; c.lineWidth = 2.5; c.beginPath(); c.arc(a, b, r + (1 - (1 - f) ** 2) * (m ? 16 : 24), 0, 7); c.stroke(); c.globalAlpha = paistab; }
    c.fillStyle = '#10163f'; c.beginPath(); c.arc(a, b, r, 0, 7); c.fill(); c.lineWidth = m ? 1.8 : 2.2; c.strokeStyle = liik === 'märk' ? '#f3f6ff' : '#ff9a5c'; c.stroke();
    c.save(); c.translate(a - r * .74, b - r * .74); c.scale(r * 1.48 / 24, r * 1.48 / 24); c.lineWidth = 2.3; c.lineCap = c.lineJoin = 'round'; if (liik === 'tuli') { c.fillStyle = '#ffb27a'; c.fill(MARKE.tuli); } else { c.strokeStyle = '#fff'; c.stroke(MARKE[liik]); } c.restore(); c.globalAlpha = 1;
  }
  /** Sündmuse koha nimi: ringi alla, peale või kõrvale, kuhu mahub. */
  function kohanimi([x, y, liik, n], m, paistab = 1) {
    if (liik === 'arv') return; c.globalAlpha = paistab; const [a, b] = lestis(x, y), r = m ? 12 : 16, k = m ? 14 : 19, o = { k, p: 800, s: '#0b0f2d', l: m ? 4 : 5 }, t = nimeks(n), w = laius(t, k, 800) / 2;
    for (const [q, z] of [[a, b + r + k], [a, b - r - 6], [a + r + w + 7, b + k * .35], [a - r - w - 7, b + k * .35]]) if (pisisilt(t, q, z, o)) break; c.globalAlpha = 1;
  }
  /** Iga valitseja nimi tema suurima ühtse ala keskele. Nimi liugub uude kohta ja ilmub või kaob pehmelt. */
  const NIMED = new Map(), liugu = (a, b, dt, ms) => rahulik.matches ? b : a + (b - a) * (1 - Math.exp(-dt / ms));
  function poolteNimed(m, dt) {
    const paigas = new Set(), O = YHED.map(k => kelle(k, tee ? tee.b : kell)), nahtud = new Set(), T = []; for (const k of YHED) { if (nahtud.has(k.i)) continue; const J = [k.i]; nahtud.add(k.i); for (const i of J) for (const j of NAABER[i]) if (!nahtud.has(j) && O[j] === O[i]) { nahtud.add(j); J.push(j); } T.push([J.reduce((s, i) => s + YHED[i].pind, 0), J]); }
    const koik = YHED.reduce((s, k) => s + k.pind, 0), olnud = {}; for (const [pind, J] of T.sort((a, b) => b[0] - a[0])) {
      const o = O[J[0]], osa = pind / koik; if (osa < .035 || olnud[o] && osa < .07) continue; const t = kk(P[o][3]), k = piir(m ? 12 : 16, m ? 19 : 34, (m ? 9 : 13) + Math.sqrt(osa) * (m ? 13 : 26)), s = J.reduce((q, i) => q + YHED[i].pind, 0), x0 = J.reduce((q, i) => q + YHED[i].x * YHED[i].pind, 0) / s, y0 = J.reduce((q, i) => q + YHED[i].y * YHED[i].pind, 0) / s;
      const v = o + (olnud[o] ? 2 : ''), vana = NIMED.get(v), L = [...J].sort((a, b) => Math.hypot(YHED[a].x - x0, YHED[a].y - y0) - Math.hypot(YHED[b].x - x0, YHED[b].y - y0)).slice(0, 16); if (vana && L.slice(0, 6).includes(vana.i)) L.unshift(vana.i);
      for (const i of L) if (mahub(PIND.x + YHED[i].x * PIND.s, PIND.y + YHED[i].y * PIND.s + k * .35, laius(t, k, 800), k)) { olnud[o] = 1; paigas.add(v); NIMED.set(v, { o, t, a: 0, x: YHED[i].x, y: YHED[i].y, k, ...vana, i, sk: k }); break; }
    }
    for (const [v, n] of NIMED) { const on = paigas.has(v); n.a = liugu(n.a, +on, dt, on ? 260 : 140); if (!on && n.a < .03) { NIMED.delete(v); continue; } n.x = liugu(n.x, YHED[n.i].x, dt, 320); n.y = liugu(n.y, YHED[n.i].y, dt, 320); n.k = liugu(n.k, n.sk, dt, 320); c.globalAlpha = n.a; silt(n.t, PIND.x + n.x * PIND.s, PIND.y + n.y * PIND.s + n.k * .35, { k: n.k, p: 800, v: P[n.o][4], s: '#0b0f2d', l: m ? 4 : 6 }); c.globalAlpha = 1; }
  }
  function joonista() {
    const nyyd = performance.now(), m = MOB(), dt = Math.min(200, nyyd - eelmine); eelmine = nyyd; if (tee) { const f = rahulik.matches ? 1 : piir(0, 1, (nyyd - algus) / tee.ms); kell = tee.a + (tee.b - tee.a) * (f < .5 ? 2 * f * f : 1 - 2 * (1 - f) ** 2); if (f === 1) tee = null; }
    let muutub = false; for (const k of YHED) { const o = kelle(k, kell), s = RGB[o]; if (o !== k.o) { k.o = o; muutub = true; } if (!k.v) { k.v = [...s]; muutub = true; continue; } const e = rahulik.matches ? 1 : 1 - Math.exp(-dt / 330); if (s.some((q, n) => Math.abs(q - k.v[n]) > .6)) { muutub = true; k.v = k.v.map((q, n) => q + (s[n] - q) * e); } } for (const q of PIIR) { const on = +(YHED[q.i].o !== YHED[q.j].o); if (q.a === undefined) q.a = on; if (q.a !== on) { q.a = Math.abs(q.a - on) < .02 ? on : liugu(q.a, on, dt, 240); muutub = true; } } if (muutub) kord++;
    kaamera(nyyd); joonistaPind(); joonistaNaabrid(); KATE = []; c.globalAlpha = .78;
    vahele('alad', kord, () => kaardil(() => {
      c.lineJoin = 'round'; c.strokeStyle = '#0b0f2d'; c.lineWidth = px(m ? 3 : 4.5); for (const k of YHED) c.stroke(k.tee); for (const k of YHED) { c.fillStyle = c.strokeStyle = `rgb(${k.v.map(Math.round)})`; c.lineWidth = px(.9); c.fill(k.tee); c.stroke(k.tee); }
      c.globalAlpha = .22; c.strokeStyle = '#0b0f2d'; c.lineWidth = px(m ? .7 : 1); for (const q of PIIR) c.stroke(q.t); c.globalAlpha = 1;
    })); c.globalAlpha = 1;
    vahele('rinne', kord, () => kaardil(() => { c.lineJoin = c.lineCap = 'round'; for (const [v, w] of [['#0b0f2d', m ? 5 : 7.5], ['#fff', m ? 1.9 : 2.8]]) { c.strokeStyle = v; c.lineWidth = px(w); for (const q of PIIR) if (q.a > .02) { c.globalAlpha = q.a; c.stroke(q.t); } } c.globalAlpha = 1; }));
    if (valitud >= 0) kaardil(() => { const t = YHED[valitud].tee; c.lineJoin = 'round'; c.lineWidth = px(m ? 5.5 : 8); c.strokeStyle = '#0b0f2d'; c.stroke(t); c.lineWidth = px(m ? 2.6 : 3.6); c.strokeStyle = '#ffd9a8'; c.stroke(t); });
    const s = S[samm], N = s.n || []; const aega = nyyd - algus, kaob = vana && !rahulik.matches ? 1 - aega / 420 : 0; if (kaob > 0) { const N0 = (vana.n || []).filter(q => !N.some(z => z[0] === q[0] && z[1] === q[1])); for (const q of vana.a || []) nool(q, 1, m, kaob); for (const q of N0) marker(q, m, nyyd, kaob); } else vana = null;
    (s.a || []).forEach((q, i) => nool(q, rahulik.matches ? 1 : piir(0, 1, (aega - 300 - i * 320) / 1400), m)); const ilmub = q => rahulik.matches || oli(q) ? 1 : pehme(piir(0, 1, (aega - 220) / 620)); for (const q of N) { const [x, y] = lestis(q[0], q[1]), r = m ? 13 : 18; if (q[2] !== 'arv') KATE.push([x - r, y - r, x + r, y + r]); marker(q, m, nyyd, ilmub(q), ilmub(q)); } for (const q of N) kohanimi(q, m, ilmub(q));
    if (valitud >= 0) { const k = YHED[valitud], Y = k.K.flat().map(p => PIND.y + p[1] * PIND.s), x = PIND.x + k.x * PIND.s, a = Math.min(...Y), b = Math.max(...Y), h = m ? 46 : 62; if (x > vasakult() - 60 && x < W + 60 && b > 0 && a < H) { const w0 = laius(kohaks(k), m ? 13 : 16, 700) / 2 + 12, vabu = (x0, y0) => !KATE.some(q => q[2] > x0 - w0 && q[0] < x0 + w0 && q[3] > y0 - 4 && q[1] < y0 + h + 10), yles = a - h - 9, K = [[x, yles], [x, b + 9], [x + w0, yles], [x - w0, yles], [x + w0, b + 9], [x - w0, b + 9]].filter(q => q[1] >= vaba().y && q[0] - w0 > vasakult() && q[0] + w0 < W), [x1, y1] = K.find(q => vabu(...q)) || [x, b + 2], [X, y, w, l] = margis(x1, y1, kohaks(k), kk(P[k.o][3]), { v: P[k.o][4] }); KATE.push([X, y, X + w, y + l]); } }
    poolteNimed(m, dt); for (const l of LINN) { const [nn, x, y] = l, n = nimeks(nn), [a, b] = lestis(x, y), k = m ? 11 : 14; l.a = liugu(l.a ?? 1, +!(N.some(q => Math.hypot(q[0] - x, q[1] - y) < 9e3) || !mahub(a, b + k + 5, laius(n, k, 600), k + 8)), dt, 130); if (l.a < .03) continue; c.globalAlpha = l.a; c.fillStyle = '#fff'; c.beginPath(); c.arc(a, b, m ? 2 : 2.8, 0, 7); c.fill(); silt(n, a, b + k + 4, { k, p: 600, v: '#f3f6ff', s: '#0b0f2dcc', l: 3 }); } c.globalAlpha = 1;
  }

  /* ---------- Paneel ---------- */
  const MANGI = ['<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>Watch from start to end', '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zm6 0h4v14h-4z"/></svg>Pause'], varvike = v => `<em style="--c:${v}"></em>`;
  $('alapealkiri').insertAdjacentHTML('afterend', `<div id="soidunupud" class="soidunupud"><button type="button" class="nupp" id="sodakaima">${MANGI[0]}</button></div><div id="ajad" class="ajad vaba soiduriba"></div>`);
  document.querySelector('.sisu').insertAdjacentHTML('afterbegin', `<div id="sammud" class="sammud" aria-live="polite">${S.map((s, i) => `<div data-nr="${i}"><b>${kk(s.p)}</b><p>${kk(s.x)}</p></div>`).join('')}</div>`);
  const TEKST = [...$('sammud').children], nupp = $('sodakaima');
  function naitaSammu() { TEKST.forEach((e, i) => { e.classList.toggle('on', i === samm); e.setAttribute('aria-hidden', i !== samm); }); info.querySelectorAll('[data-s]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.s === samm)); L?.nimi(`${$('pealkiri').textContent} ${kk(S[samm].k)}: ${kk(S[samm].p)}.`); }
  function sammule(i) { if (i === samm) return; const ms = Math.abs(i - samm) > 1 ? 1200 : 2200; vana = S[samm]; olnudMargid = vana.n || []; samm = i; tee = { a: kell, b: S[i].t, ms }; algus = performance.now(); naitaSammu(); L?.uuesti(); }
  /** Lähimad sündmused valitud kohale: [samm, märk, km], iga koht üks kord. */
  const lahedal = (x, y) => S.flatMap((s, i) => (s.n || []).filter(n => n[2] !== 'arv').map(n => [i, n, Math.hypot(n[0] - x, n[1] - y) / 1000])).sort((a, b) => a[2] - b[2]).filter((q, i, T) => T.findIndex(z => z[1][0] === q[1][0] && z[1][1] === q[1][1] && z[0] === q[0]) === i).slice(0, 3);
  const mis = (k, j) => { const [t, o] = k.aeg[j]; if (!j) return 'at first'; if (ajad === 'paev') return `around ${pikalt(t)}`; if (ajad === 'aasta') return `${aasta(t)}`; return kk((S.find(s => s.t >= t) || S.at(-1)).k); };
  /** Muistse aja pikkust me ei tea, seepärast algab arvestus 1208. aastast. */
  const ALGAB = Date.UTC(1208, 0, 1) / 864e5 + 719163;
  function kestus(k) { const T = {}, nyyd = Date.now() / 864e5 + 719163, a = ALGAB; k.aeg.forEach(([t, o], j) => { const alg = Math.max(a, t), l = k.aeg[j + 1]?.[0] ?? nyyd; if (l > alg) T[o] = (T[o] || 0) + (l - alg) / 365.2425; }); return Object.entries(T).sort((x, y) => y[1] - x[1]); }
  const aastaid = v => v < 1 ? 'less than a year' : Math.round(v) === 1 ? '1 year' : `${Math.round(v)} years`;
  function naita() {
    const k = YHED[valitud], x = koht?.x ?? k?.E, y = koht?.y ?? k?.N;
    const kast = k ? `<section class="sinukant"><h2>${koht ? 'Your area' : kohaks(k)}</h2>${koht ? `<p>${esc(kohaks(k))}</p>` : ''}${kokku ? `<h3>Who has ruled the longest?</h3><p>Counted from the year 1208.</p><ul class="faktid pooled">${kestus(k).map(([o, v]) => `<li><span>${varvike(P[o][2])}${kk(P[o])}</span><b>${aastaid(v)}</b></li>`).join('')}</ul>` : ''}
      <h3>Who held it, and since when?</h3>${k.aeg.length > 1 ? `<ul class="faktid pooled">${k.aeg.map(([, o], j) => `<li><span>${varvike(P[o][2])}${kk(P[o])}</span><b>${mis(k, j)}</b></li>`).join('')}</ul>` : `<p>${varvike(P[k.aeg[0][1]][2])}${kk(P[k.aeg[0][1]])}, all the time.</p>`}
      ${kokku ? '' : `<h3>Nearest events</h3><ul class="sodaread">${lahedal(x, y).map(([i, n, d]) => `<li><button type="button" data-s="${i}"><i>${nimeks(n[3])}, ${Math.max(1, Math.round(d))} km</i><span>${kk(S[i].k)}${kk(S[i].p).includes(nimeks(n[3]).slice(0, 4)) ? `: ${kk(S[i].p)}` : ''}</span></button></li>`).join('')}</ul>`}${tagasiNool('All of Estonia')}</section>` : '';
    sisuks(`${kast}<h2>All events</h2><ul class="sodaread">${S.map((s, i) => `<li><button type="button" data-s="${i}"><i>${kk(s.k)}</i><span>${kk(s.p)}</span></button></li>`).join('')}</ul><h2>Colours on the map</h2><ul class="pooled varvid">${Object.values(P).map(q => `<li>${varvike(q[2])}${kk(q)}</li>`).join('')}</ul>`); naitaSammu();
  }
  const kihelkond = (x, y, kuni = Infinity) => { const i = YHED.findIndex(k => ringeSees(k.K, x, y)); if (i >= 0) return i; let j = -1, d = kuni ** 2; YHED.forEach((k, n) => k.K.forEach(q => q.forEach(p => { const u = (p[0] - x) ** 2 + (p[1] - y) ** 2; if (u < d) { d = u; j = n; } }))); return j; };
  const lyhi = s => { const t = s === S[0] && ajad === 'aasta' ? ALGAB : s.t; return S.at(-1).t - S[0].t > 1100 ? `${aasta(t)}` : kuupaev(t).toLocaleDateString(LOK, { month: 'short', timeZone: 'UTC' }).replace('.', ''); }, MARGID = []; S.forEach((s, i) => { let t = lyhi(s); if (MARGID.some(q => q[1] === t)) t = `${aasta(s.t)}`; /* sama kuu teisel aastal: kirjas on aasta */ if (MARGID.at(-1)?.[1] !== t) MARGID.push([i, t]); });
  riba = ajariba({ min: 0, max: S.length - 1, v: 0, nimi: 'Event', tekst: i => `${kk(S[i].k)}: ${kk(S[i].p)}`, silt: i => kk(S[Math.round(i)].k), margid: MARGID, mangi: .14, puhkab: 0, muutus: i => sammule(Math.round(i)) });
  new MutationObserver(() => { nupp.innerHTML = MANGI[+riba.kaib()]; }).observe($('ajad').querySelector('.mangi'), { childList: true }); nupp.addEventListener('click', e => { e.stopPropagation(); if (riba.kaib()) riba.peata(); else riba.mangi(); });

  /* ---------- Koht ja sündmused ---------- */
  $('kaarditeade') || $('kaart').insertAdjacentHTML('afterend', '<p id="kaarditeade" class="kaarditeade" role="status" hidden></p>');
  const siia = k => { const i = YHED.findIndex(q => Math.hypot(k.x - q.E, k.y - q.N) < 1); koht = i < 0 ? k : null; valitud = i < 0 ? kihelkond(...yhikuks(k.x, k.y)) : i; naita(); document.querySelector('.sisu').scrollTop = 0; L?.uuesti(); }, vali = k => { ajalukku(kohaAadress(k)); siia(k); };
  const algusesse = () => { valitud = -1; koht = null; naita(); L?.uuesti(); }, tyhjaks = () => { kirjuta(''); ajalukku(location.pathname); algusesse(); }, punktis = (x, y, r = 0) => kihelkond((x - PIND.x) / PIND.s, (y - PIND.y) / PIND.s, px(r));
  L = lava(joonista, { klops: (x, y) => { const i = punktis(x, y, 18); if (i < 0 || i === valitud) { if (valitud >= 0) tyhjaks(); return; } const q = YHED[i], k = { t: kohaks(q), x: q.E, y: q.N }; kirjuta(k.t); vali(k); } });
  L.C.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') L.osutab(punktis(e.clientX, e.clientY) >= 0); });
  info.addEventListener('click', e => { const b = e.target.closest('[data-s], .tagasi'); if (!b) return; if (b.matches('.tagasi')) return tyhjaks(); riba.sea(+b.dataset.s); if (!lai.matches) document.querySelector('.sisu').scrollTop = 0; });
  kirjuta = otsing($('otsi'), $('vasted'), aadressid, k => { leheKoht(1); vali(k); }, algusesse); ajalugu.taasta = h => { const k = h && (ajalugu.kohad.get(h) || lingiKoht()); if (h && !k) return false; kirjuta(k ? k.t : ''); if (k) siia(k); else algusesse(); return true; };
  const link = lingiKoht(); if (link) { kirjuta(link.t); onKoht(link); siia(link); } else { naita(); meenuta(k => { kirjuta(k.t); vali(k); }); }
  alusta((lon, lat) => kaardilt(lon, lat, k => { kirjuta(k.t); vali(k); }), Promise.resolve()); laePind(L.uuesti); laeNaabrid(L.uuesti);
})();
