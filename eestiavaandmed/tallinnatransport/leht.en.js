// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Tallinna ühistransport läbi aegade: trammi-, trolli- ja bussiliinid kaardil aastast 1888. Andmed: vork.json (tooriistad/avaandmed/tallinnatransport.py), lugu.json (aastate jutud), majad lehelt ../linnakasv/
(async () => {
  const info = $('info'), EN = document.documentElement.lang === 'en'; info.innerHTML = '<p class="ootab">Loading lines …</p>'; let D, LUGU; try { [D, LUGU] = await Promise.all([hangi('vork.json'), hangi('lugu.json')]); } catch (e) { return viga(info, e); }
  const ALG = 1888, LOPP = 2026, LIIK = [['Horse tram', '#f2cf8d'], ['Steam tram', '#b9c4e2'], ['Petrol tram', '#ff9d33'], ['Electric tram', '#ff5470'], ['Trolleybus', '#58b8ff'], ['Bus', '#7be08c']], TRAMM = [0, 1, 2, 3], HOBU = 0, TROLL = 4, BUSS = 5;
  const lugu = new Map(LUGU.map(([y, , et, en]) => [y, EN ? en : et])), PEATUSED = [1888, 1901, 1915, 1919, 1921, 1922, 1925, 1931, 1936, 1951, 1953, 1955, 1965, 1967, 1980, 1987, 2000, 2016, 2017, 2024, 2025, 2026];
  let aasta = ALG, siin = null, A0, ootel = null;

  /* ---- kujundid: punktid kaardi ühikutes ja kaugus algusest meetrites */
  const jooneks = (q, k = 0) => { let x = D.x, y = D.y, m = 0; const P = [], M = [], R = []; for (let i = k; i < q.length; i += 2) { const a = x, b = y; x += q[i]; y += q[i + 1]; if (P.length) m += Math.hypot(x - a, y - b); P.push(yhikuks(x, y)); R.push([x, y]); M.push(m); } return { P, M, R, pikk: m }; };
  const pinnaks = L => { const t = new Path2D(); for (const q of L) { jooneks(q).P.forEach((p, i) => i ? t.lineTo(...p) : t.moveTo(...p)); t.closePath(); } return t; }, MAA = pinnaks(D.maa), JARV = pinnaks(D.jarv), VIRU = [542764, 6589018];
  const LOIK = D.l.map(([n, umbes, A, , q]) => { const J = jooneks(q); return { ...J, n, umbes, A, kaug: Math.hypot(J.R[0][0] - VIRU[0], J.R[0][1] - VIRU[1]), liik: -1, oli: 0, segu: 1, g: 0, a: 0, oota: 0 }; });
  const TEE = D.t.map(q => jooneks(q)), LIIN = D.v.map(([liik, nr, a, b, y0, y1, t], i) => ({ liik, nr, a, b, y0, y1: y1 || 9999, tee: TEE[t], i, on: 0 })), VORK = D.b.map(q => jooneks(q, 1)), VORGUTEE = new Path2D(); for (const v of VORK) v.P.forEach((p, i) => i ? VORGUTEE.lineTo(...p) : VORGUTEE.moveTo(...p));
  const kestab = (y0, y1, y) => y0 <= y + .99 && y + .99 < (y1 || 9999), liigiks = (q, y) => q.A.find(a => kestab(a[1], a[2], y))?.[0] ?? -1, liinid = y => LIIN.filter(l => kestab(l.y0, l.y1, y)), km = (y, L) => L.reduce((s, i) => s + (D.km[y - ALG][i] || 0), 0);

  /* ---- kaardi vaade liigub koos võrguga: kesklinn, Kopli, Nõmme, Mustamäe ja lõpuks terve linn */
  const VAADE = [[1888, 541600, 6587900, 545300, 6590300], [1899, 541500, 6586900, 546000, 6590400], [1915, 537000, 6585900, 546000, 6593100], [1922, 536700, 6582900, 549000, 6593600], [1941, 536800, 6585400, 546900, 6593100], [1965, 535600, 6583900, 546900, 6593100], [2026, 532500, 6579300, 553000, 6597300]];
  const vaateks = y => { const v = VAADE.filter(q => q[0] <= y).at(-1).slice(1), r = siin ? [Math.min(v[0], siin.x - 900), Math.min(v[1], siin.y - 900), Math.max(v[2], siin.x + 900), Math.max(v[3], siin.y + 900)] : v, a = yhikuks(r[0], r[1]), b = yhikuks(r[2], r[3]); return [a[0], a[1], b[0], b[1]]; };
  PIND.tervik = 'Whole map'; PIND.raam = vaateks(aasta); let SIHT = PIND.raam, LAHTE = PIND.raam, alates = -1e9; const sihiks = () => { const v = vaateks(aasta); if (v.every((q, i) => Math.abs(q - SIHT[i]) < 1e-9) || SUUM.nihkes()) return; LAHTE = [...PIND.raam]; SIHT = v; alates = performance.now(); };
  const RIBA = () => MOB() ? 66 : 98;
  function paiguta() {
    const r = vaba(), m = MOB(), R = PIND.raam, h = r.h - RIBA() - 10, s0 = Math.min((r.w - 12) / (R[2] - R[0]), (h - 12) / Math.abs(R[3] - R[1])), vaba2 = r.w - 12 - (R[2] - R[0]) * s0, x0 = r.x + r.w / 2 + vaba2 * (m ? .4 : 0) - (R[0] + R[2]) / 2 * s0, y0 = r.y + h / 2 - (R[1] + R[3]) / 2 * s0; PIND.s = s0 * SUUM.z; PIND.x = x0 * SUUM.z + SUUM.x; PIND.y = y0 * SUUM.z + SUUM.y; return { r, m, h };
  }

  /* ---- sõidukid külje pealt: kõrgus 1, ninaga paremale */
  const PIKK = [3.1, 2.3, 1.75, 2.9, 2.35, 2.25], hoia2 = new Map();
  function soiduk(g, i, v) {
    const r = (x, y, w, h, q, z) => { g.fillStyle = z; g.beginPath(); g.roundRect(x, y, w, h, q); g.fill(); }, ring = (x, y, q, z = '#151a3f') => { g.fillStyle = z; g.beginPath(); g.arc(x, y, q, 0, 7); g.fill(); g.fillStyle = '#8f9ac4'; g.beginPath(); g.arc(x, y, q * .42, 0, 7); g.fill(); }, joon = (w, z, ...P) => { g.strokeStyle = z; g.lineWidth = w; g.beginPath(); P.forEach((p, j) => j ? g.lineTo(...p) : g.moveTo(...p)); g.stroke(); }, AKEN = '#fff6d8', VALGE = '#f4f0e6'; g.lineCap = g.lineJoin = 'round';
    if (i === 0) { // hobune ja vagun
      const P = '#a9744a'; joon(.05, '#6d4a30', [1.5, .62], [2.2, .55]); r(2.06, .4, .62, .24, .11, P); joon(.15, P, [2.6, .48], [2.8, .2]); r(2.74, .1, .26, .13, .05, P); joon(.05, P, [2.78, .13], [2.77, .03]); joon(.065, P, [2.13, .58], [2.05, .78], [2.1, .97]); joon(.065, P, [2.26, .6], [2.3, .97]); joon(.065, P, [2.56, .6], [2.5, .8], [2.56, .97]); joon(.065, P, [2.64, .58], [2.8, .74], [2.74, .9]); joon(.06, '#5a3b26', [2.07, .46], [1.98, .7]); joon(.06, '#5a3b26', [2.56, .4], [2.72, .16]);
      r(.02, .08, 1.52, .1, .05, VALGE); r(.14, .16, 1.28, .32, .02, v); for (let j = 0; j < 4; j++) r(.22 + j * .29, .2, .22, .24, .03, AKEN); r(.02, .46, 1.52, .32, .05, v); r(.14, .56, 1.28, .05, .02, VALGE); ring(.42, .87, .13); ring(1.14, .87, .13);
    } else if (i === 1) { // vedur ja vagun
      r(1.36, .34, .82, .36, .1, v); r(1.22, .1, .36, .6, .04, v); r(1.28, .18, .22, .2, .03, AKEN); r(1.98, .06, .13, .3, .03, '#8b97bd'); r(1.72, .26, .16, .1, .04, '#8b97bd'); r(1.2, .68, 1.06, .1, .03, '#5f6b94'); ring(1.42, .86, .13); ring(1.72, .86, .13); ring(2.02, .86, .13); g.globalAlpha = .55; g.fillStyle = '#fff'; for (const [x, y, q] of [[1.96, -.06, .09], [1.8, -.17, .12], [1.58, -.25, .1]]) { g.beginPath(); g.arc(x, y, q, 0, 7); g.fill(); } g.globalAlpha = 1;
      r(.04, .16, 1.06, .56, .05, v); r(0, .1, 1.14, .1, .04, '#8b97bd'); for (let j = 0; j < 3; j++) r(.12 + j * .32, .26, .25, .22, .03, AKEN); ring(.3, .86, .12); ring(.84, .86, .12); joon(.05, '#5f6b94', [1.08, .74], [1.24, .74]);
    } else if (i === 2) { // vana hobutrammi vagun mootoriga
      r(.08, .06, 1.6, .1, .05, VALGE); r(.14, .14, 1.48, .62, .06, v); for (let j = 0; j < 4; j++) r(.25 + j * .33, .22, .26, .24, .03, AKEN); r(.14, .54, 1.48, .06, .02, VALGE); ring(.45, .87, .13); ring(1.3, .87, .13); g.fillStyle = '#fff3b0'; g.beginPath(); g.arc(1.62, .64, .055, 0, 7); g.fill();
    } else if (i === 3) { // elektritramm: kaks osa ja vooluvõttur
      joon(.045, '#c9d2f2', [.95, .14], [1.2, -.06], [.98, -.24], [1.26, -.24]); r(.04, .12, 2.82, .68, .12, v); r(.04, .54, 2.82, .13, .03, VALGE); for (let j = 0; j < 7; j++) if (j !== 3) r(.18 + j * .385, .22, .29, .24, .04, AKEN); r(1.37, .12, .12, .66, .02, '#a52a44'); ring(.42, .87, .12); ring(.95, .87, .12); ring(1.9, .87, .12); ring(2.45, .87, .12);
    } else { // troll ja buss
      if (i === 4) { joon(.045, '#c9d2f2', [.95, .12], [.06, -.24]); joon(.045, '#c9d2f2', [1.08, .12], [.2, -.24]); r(.85, .05, .4, .1, .04, '#c9d2f2'); } r(.04, .12, 2.14, .7, .12, v); r(.04, .58, 2.14, .1, .02, VALGE); for (let j = 0; j < 5; j++) r(.14 + j * .37, .22, .3, .26, .04, AKEN); r(1.99, .2, .17, .32, .04, AKEN); ring(.5, .85, .15); ring(1.68, .85, .15);
    }
  }
  /** Valmis joonistatud sõiduk kõrgusega `k`; `vasak`: ninaga vasakule. */
  const pilt = (i, k, vasak) => { const d = Math.min(3, (devicePixelRatio || 1) * 1.5), t = [i, k.toFixed(1), +!!vasak, d].join(); if (!hoia2.has(t)) { const K = document.createElement('canvas'), w = PIKK[i] * k; K.width = Math.ceil(w * d) + 4; K.height = Math.ceil(k * 1.45 * d) + 2; const g = K.getContext('2d'); if (vasak) { g.translate(K.width, 0); g.scale(-1, 1); } g.scale(d * k, d * k); g.translate(1 / (d * k), .38); soiduk(g, i, LIIK[i][1]); hoia2.set(t, { K, w: K.width / d, h: K.height / d }); } return hoia2.get(t); };
  /** x on keskkoht, y rataste alumine serv. */
  const soidukSiia = (i, x, y, k, vasak, a = 1) => { const q = pilt(i, k, vasak); c.globalAlpha = a; c.drawImage(q.K, x - q.w / 2, y - k * 1.38, q.w, q.h); c.globalAlpha = 1; };

  /* ---- liinid kasvavad keskuse poolt ja kaovad pehmelt */
  function uusAasta(kohe) {
    const t = performance.now(); for (const q of LOIK) { const l = liigiks(q, aasta); if (l < 0) q.liik = -1; else { if (q.liik < 0 && q.a < .05) { q.g = 0; q.oli = l; q.segu = 1; q.oota = t + Math.min(900, q.kaug * .12); } else if (q.viimane !== l) { q.oli = q.viimane ?? l; q.segu = 0; } q.liik = q.viimane = l; } if (kohe) { q.a = l < 0 ? 0 : 1; q.g = q.a; q.segu = 1; } }
  }
  const punkt2 = (J, m) => { const M = J.M; let a = 0, b = M.length - 1; while (b - a > 1) { const k = a + b >> 1; if (M[k] <= m) a = k; else b = k; } const u = piir(0, 1, (m - M[a]) / (M[b] - M[a] || 1)), p = J.P[a], q = J.P[b]; return [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u, q[0] - p[0]]; };
  function rada(J, g) { const L = J.pikk * g; c.beginPath(); J.P.some((p, i) => { if (i && J.M[i] > L) { const q = punkt2(J, L); c.lineTo(q[0], q[1]); return true; } i ? c.lineTo(...p) : c.moveTo(...p); return false; }); }
  /* ---- sõidukid kaardil: igal liinil mõni, edasi-tagasi */
  const KIIRUS = [13, 17, 19, 25, 27, 26]; for (const l of LIIN) { const n = piir(1, 4, Math.round(l.tee.pikk / 2900)); l.S = Array.from({ length: n }, (_, j) => ((j + .5) / n * 2 + l.i * .37) % 2 * l.tee.pikk); }
  const OTSAD = new Map(), otsaks = ([x, y]) => `${Math.round(x / 40)},${Math.round(y / 40)}`; VORK.forEach((v, i) => { for (const e of [0, 1]) { const k = otsaks(e ? v.R.at(-1) : v.R[0]); OTSAD.has(k) ? OTSAD.get(k).push([i, e]) : OTSAD.set(k, [[i, e]]); } });
  const PIKAD = VORK.map((v, i) => i).filter(i => VORK[i].pikk > 500), BUSSID = Array.from({ length: 24 }, (_, j) => ({ i: PIKAD[(j * 37 + 5) % PIKAD.length], m: 100 + j * 31 % 300, s: j % 2 ? 1 : -1 })); let vorguA = 0;
  function bussSamm(b, d) { b.m += d * b.s; const v = VORK[b.i]; if (b.m >= 0 && b.m <= v.pikk) return; const L = (OTSAD.get(otsaks(b.s > 0 ? v.R.at(-1) : v.R[0])) || []).filter(q => q[0] !== b.i); if (!L.length) { b.s = -b.s; b.m = piir(0, v.pikk, b.m); return; } const [i, e] = L[Math.floor(Math.abs(Math.sin(b.m + b.i) * 997)) % L.length]; b.i = i; b.s = e ? -1 : 1; b.m = e ? VORK[i].pikk : 0; }

  /* ---- kohanimed: [nimi, x, y, alates, kuni] */
  const NIMED = [['Viru Square', 542764, 6589018, 1888, 2025, -1], ['Kadriorg', 544400, 6589250, 1888, 1898, -1], ['Kadriorg', 544560, 6589445, 1899, 2026, -1], ['Kopli', 537900, 6591700, 1915, 2026, -1], ['Tondi', 541690, 6586160, 1927, 2025, 1], ['Nõmme', 538900, 6583380, 1923, 1940, -1], ['Pirita', 547210, 6592406, 1922, 1940, -1], ['Lasnamäe', 546350, 6587950, 1955, 2025, -1], ['Mustamäe', 538000, 6584620, 1965, 2026, 1], ['Väike-Õismäe', 536700, 6586550, 1980, 2015, 1], ['Airport', 545423, 6586975, 2017, 2026, 1], ['Nõmme', 538400, 6582000, 2026, 2026, 0], ['Pirita', 547600, 6592600, 2026, 2026, -1], ['Lasnamäe', 548300, 6589200, 2026, 2026, 0], ['Väike-Õismäe', 537000, 6586600, 2026, 2026, 0], ['Centre', 542764, 6588900, 2026, 2026, 0]];
  const VESI = [['Tallinn Bay', 543200, 6592300], ['Lake Ülemiste', 543350, 6584900]];

  /* ---- majad lehelt „Kuidas su linn kasvas“: tuhmid täpid, et oleks näha, kuhu linn kasvas */
  let MAJAD = null; const laeMajad = async () => { try { const L = await hangi('../linnakasv/linnad.json'), l = L.find(q => q.id === 'tallinn'), B = new Uint8Array(await (await fetch('../linnakasv/tallinn.bin')).arrayBuffer()), M = []; for (let i = 0; i < B.length; i += 6) { const a = B[i + 4]; if (a === 255) continue; const u = yhikuks(l.x + B[i] * 256 + B[i + 1], l.y + B[i + 2] * 256 + B[i + 3]); M.push([a + 1800, u[0], u[1], B[i + 5]]); } M.sort((a, b) => a[0] - b[0]); MAJAD = M; A0?.L.uuesti(); } catch { /* ilma majadeta on kaart ka loetav */ } };

  let eelmine = 0, ARVUD = LIIK.map(() => 0);
  function joonista() {
    const nyyd = performance.now(), dt = Math.min(60, nyyd - eelmine || 16), kohe = rahulik.matches; eelmine = nyyd; let liigub = false;
    if (SUUM.nihkes()) alates = Math.min(alates, -1e8); else { sihiks(); const f = kohe ? 1 : piir(0, 1, (nyyd - alates) / 1300), e = f * f * (3 - 2 * f); PIND.raam = f === 1 ? [...SIHT] : LAHTE.map((v, i) => v + (SIHT[i] - v) * e); if (f < 1) liigub = true; }
    const { r, m, h } = paiguta(), suur = m ? 1 : piir(1, 1.5, r.h / 780), meeter = kilomeeter() / 1000; KATE = [];
    c.fillStyle = '#0a1233'; c.fillRect(0, 0, W, H); kaardil(() => { c.lineJoin = 'round'; c.fillStyle = '#1b2154'; c.fill(MAA); c.strokeStyle = 'rgba(150,170,235,.4)'; c.lineWidth = px(1); c.stroke(MAA); c.fillStyle = '#0a1233'; c.fill(JARV); c.stroke(JARV); });
    if (MAJAD) { c.fillStyle = 'rgba(158,168,226,.3)'; c.beginPath(); for (const q of MAJAD) { if (q[0] > aasta) break; const x = q[1] * PIND.s + PIND.x, y = q[2] * PIND.s + PIND.y; if (x < 0 || y < 0 || x > W || y > H) continue; const k = Math.max(1, q[3] * meeter); c.rect(x - k / 2, y - k / 2, k, k); } c.fill(); }
    // praegune bussivõrk
    vorguA = kohe ? +(aasta === LOPP) : piir(0, 1, vorguA + (aasta === LOPP ? dt / 1100 : -dt / 500)); if (vorguA > 0) { if (vorguA < 1) liigub = true; c.globalAlpha = vorguA * .6; kaardil(() => { c.lineCap = c.lineJoin = 'round'; c.strokeStyle = LIIK[BUSS][1]; c.lineWidth = px(m ? 1 : 1.5); c.stroke(VORGUTEE); }); c.globalAlpha = 1; }
    // lõigud
    const lai2 = m ? 2.8 : 4.2 * suur; for (const q of LOIK) { if (kohe) { q.a = +(q.liik >= 0); q.g = q.a; q.segu = 1; } else if (q.liik >= 0) { if (nyyd > q.oota) { q.a = Math.min(1, q.a + dt / 260); q.g = Math.min(1, q.g + dt / Math.max(420, q.pikk * .24)); } q.segu = Math.min(1, q.segu + dt / 800); if (q.g < 1 || q.segu < 1 || q.a < 1) liigub = true; } else if (q.a > 0) { q.a = Math.max(0, q.a - dt / 700); liigub = true; } }
    for (const kiht of [0, 1]) for (const jark of [BUSS, TROLL, 3, 2, 1, 0]) for (const q of LOIK) { if (q.a <= 0 || (q.viimane ?? q.oli) !== jark) continue; const v = q.segu < 1 ? segu(LIIK[q.oli][1], LIIK[q.viimane][1], q.segu) : LIIK[q.viimane][1], w = jark === BUSS ? lai2 * .62 : lai2; c.globalAlpha = q.a * (kiht ? 1 : .2); kaardil(() => { c.lineJoin = 'round'; c.lineCap = q.umbes && kiht ? 'butt' : 'round'; c.setLineDash(q.umbes && kiht ? [px(w * 2.2), px(w * 1.1)] : []); c.strokeStyle = v; c.lineWidth = px(kiht ? w : w * 2.9); rada(q, 1 - (1 - q.g) ** 2); c.stroke(); c.setLineDash([]); }); }
    c.globalAlpha = 1;
    // sõidukid
    const K = liinid(aasta), palju = K.reduce((s, l) => s + l.S.length, 0), k = (m ? 9.5 : 14 * suur) * (palju < 9 ? 1.5 : palju < 18 ? 1.2 : 1); for (const l of LIIN) { const on = kestab(l.y0, l.y1, aasta); l.on = kohe ? +on : piir(0, 1, l.on + (on ? dt / 900 : -dt / 350)); if (l.on <= 0 || on && l.on < .5) continue; l.S.forEach((s, j) => { if (m && palju > 14 && j % 2) return; const L = l.tee.pikk; if (!kohe) l.S[j] = s = (s + KIIRUS[l.liik] * (m ? .7 : 1) / meeter * dt / 1000) % (2 * L); const q = punkt2(l.tee, s < L ? s : 2 * L - s), vasak = s < L ? q[2] < 0 : q[2] > 0; soidukSiia(l.liik, q[0] * PIND.s + PIND.x, q[1] * PIND.s + PIND.y + k * .34, k, vasak, on ? l.on * 2 - 1 : l.on); }); }
    if (vorguA > .5) for (const b of m ? BUSSID.slice(0, 11) : BUSSID) { if (!kohe) bussSamm(b, KIIRUS[BUSS] * (m ? .6 : .9) / meeter * dt / 1000); const q = punkt2(VORK[b.i], b.m); soidukSiia(BUSS, q[0] * PIND.s + PIND.x, q[1] * PIND.s + PIND.y + k * .3, k * .85, q[2] * b.s < 0, vorguA * 2 - 1); }
    // riba ja aasta võtavad oma koha enne nimesid
    const ry = r.y + r.h - RIBA() + (m ? 2 : 4); KATE.push([r.x - 20, ry - 4, r.x + r.w + 20, H]); const ak = m ? 38 : piir(60, 150, r.w * .08), aw = laius(String(aasta), ak, 800); KATE.push([r.x, r.y, r.x + aw + 2, r.y + ak * .84]);
    if (siin) { const [x, y] = lestis(siin.x, siin.y); c.strokeStyle = '#fff'; c.lineWidth = 3; c.beginPath(); c.arc(x, y, m ? 9 : 12, 0, 7); c.stroke(); c.fillStyle = '#ff7f2f'; c.beginPath(); c.arc(x, y, m ? 5 : 7, 0, 7); c.fill(); KATE.push([x - 12, y - 12, x + 12, y + 12]); }
    if (SUUM.nupp) KATE.push([W - 170, r.y - 4, W, r.y + 50]);
    for (const [n, x, y, a, b, kuhu] of NIMED) { if (aasta < a || aasta > b) continue; const [u, w] = lestis(x, y), q = m ? 13 : 18 * suur; if (u < r.x - 8 || u > r.x + r.w + 8) continue; if (!n.startsWith('Viru') || aasta < 1965 || !m) pisisilt(n, piir(r.x + laius(n, q) / 2, r.x + r.w - laius(n, q) / 2, u), w + (kuhu < 0 ? -(m ? 11 : 18 * suur) : kuhu ? (m ? 21 : 32 * suur) : 5), { k: q, v: '#fff', s: '#10153d', l: m ? 3.5 : 5 }); }
    for (const [n, x, y] of VESI) { const [a, b] = lestis(x, y), k = m ? 12 : 16 * suur; if (a > r.x + 50 && a < r.x + r.w - 50 && b > r.y + 20 && b < r.y + h - 10) pisisilt(n, a, b, { k, p: 500, v: '#8fa3dd', s: '#0a1233', l: 3 }); }
    silt(String(aasta), r.x, r.y + ak * .78, { k: ak, p: 800, j: 'left', v: '#fff', s: '#0a1233', l: m ? 5 : 8 });
    ribaks(r, ry, m, dt, kohe) && (liigub = true); if (liigub) A0?.L.uuesti();
  }
  /** Alumine riba: mis sõidukid sel aastal sõitsid ja kui pikk oli nende võrk. */
  const ONRIBAL = LIIK.map(() => 0); function ribaks(r, y, m, dt, kohe) {
    const AKT = LIIK.map((_, i) => i === BUSS ? aasta >= 1922 : km(aasta, [i]) > 0); let liigub = false; AKT.forEach((on, i) => { const v = ONRIBAL[i]; ONRIBAL[i] = kohe ? +on : piir(0, 1, v + (on ? dt : -dt) / 500); if (ONRIBAL[i] !== v) liigub = true; lahene(ARVUD, i, D.km[aasta - ALG][i] || 0, .2); });
    const S = ONRIBAL.reduce((a, b) => a + b, 0) || 1, lai3 = Math.min(r.w, S * (m ? 104 : 190)), h = RIBA() - (m ? 2 : 4), x0 = r.x + r.w / 2 - lai3 / 2; c.globalAlpha = .86; kast(x0 - (m ? 4 : 12), y, lai3 + (m ? 8 : 24), h, m ? 14 : 20, '#10163a'); c.globalAlpha = 1; let x = x0;
    ONRIBAL.forEach((a, i) => { if (a <= 0) return; const w = lai3 * a / S, kesk = x + w / 2, k = Math.min(m ? 20 : 32, w / PIKK[i] * .82), nk = Math.min(m ? 12.5 : 16, 12.5 * (w - 4) / laius(LIIK[i][0], 12.5) * 1), kinni = i === BUSS && aasta > 1940 && aasta < LOPP, t = i === BUSS ? kinni ? 'not on the map' : aasta === LOPP ? '69 lines' : 'first lines' : `${nf(D.km[aasta - ALG][i] || ARVUD[i], 1)} km`; x += w; if (a < .55) return; c.save(); const al = (a - .55) / .45; soidukSiia(i, kesk, y + (m ? 26 : 42), k, false, al * (kinni ? .4 : 1)); c.globalAlpha = al; silt(LIIK[i][0], kesk, y + (m ? 39 : 60), { k: nk, p: 700, v: kinni ? '#c3cdea' : LIIK[i][1], l: 0 }); silt(t, kesk, y + (m ? 53 : 77), { k: m ? Math.min(12, 12 * (w - 2) / laius(t, 12, 500)) : 14, p: 500, v: '#dfe6fb', l: 0 }); c.restore(); });
    return liigub;
  }

  /* ---- jutt */
  const mitu2 = (n, a, b) => `${n} ${n === 1 ? a : b}`, liineks = y => { const K = liinid(y), n = L => K.filter(l => L.includes(l.liik)).length; return [n(TRAMM), n([TROLL])]; };
  const tekst = y => { const q = lugu.get(y); if (q) return [`${y}: ${q[0]}`, q[1]]; const [a, b] = liineks(y), t = `${mitu2(a, 'tram line', 'tram lines')} (${k1(km(y, TRAMM))} km of route)`, u = `${mitu2(b, 'trolleybus line', 'trolleybus lines')} (${k1(km(y, [TROLL]))} km of route)`; return [`${y}`, y < 1915 ? `Tallinn had ${t}. Horses pulled the trams.` : y < 1919 ? `Tallinn had ${t}. Horses pulled the trams in the centre, a steam engine in Kopli.` : b ? `Tallinn had ${t} and ${u}.` : `Tallinn had ${t}. There were no trolleybuses yet.`]; };
  const lahimLoik = (k, f) => { let b = null, d = 1e9; for (const q of LOIK) { if (!f(q)) continue; for (let i = 1; i < q.R.length; i++) { const [x1, y1] = q.R[i - 1], [x2, y2] = q.R[i], w = (x2 - x1) ** 2 + (y2 - y1) ** 2, u = w ? piir(0, 1, ((k.x - x1) * (x2 - x1) + (k.y - y1) * (y2 - y1)) / w) : 0, e = Math.hypot(k.x - x1 - u * (x2 - x1), k.y - y1 - u * (y2 - y1)); if (e < d) { d = e; b = q; } } } return [b, d]; };
  const kaugele = d => d < 950 ? `${nf(Math.round(d / 50) * 50)} m` : `${k1(d / 1000)} km`, LAHEDAL = 500;
  /** Valitud koha juures läheb aasta ise õigeks: siis, kui esimene liin siia jõudis, või tänasesse. */
  function koht(k) {
    const sea = (q, y) => { ootel = q; setTimeout(() => A0.riba.sea(y)); return q; }; ootel = null;
    siin = null; if (!k) return null; if (k.x < 531000 || k.x > 555500 || k.y < 6577000 || k.y > 6598000) return ['This place is not in Tallinn', 'The map shows only Tallinn. Type an address in Tallinn.'];
    siin = k; const esimene = L => { let y = 9999, l = 0; for (const q of LOIK) { const A = q.A.filter(a => L.includes(a[0])); if (!A.length) continue; const a = Math.min(...A.map(v => v[1])); if (a < y && lahimLoik(k, p => p === q)[1] <= LAHEDAL) { y = a; l = A.find(v => v[1] === a)[0]; } } return [Math.floor(y), l]; }, [t] = esimene(TRAMM), [u] = esimene([TROLL]), jupid = []; if (t < 9999) jupid.push([t, 'tram']); if (u < 9999) jupid.push([u, 'trolleybus']); jupid.sort((a, b) => a[0] - b[0]);
    if (jupid.length) return sea([jupid.length > 1 ? `The ${jupid[0][1]} came near here in ${jupid[0][0]}, the ${jupid[1][1]} in ${jupid[1][0]}` : `The ${jupid[0][1]} came near here in ${jupid[0][0]}`, 'Nearby means up to 500 metres in a straight line. Move the year and see what happened next.'], jupid[0][0]);
    const [, d] = lahimLoik(k, q => q.A.some(a => a[0] !== BUSS && !a[2])); return sea(['No tram or trolleybus has run near here', `The nearest tram or trolleybus line is now about ${kaugele(d)} away.`], LOPP);
  }

  A0 = ajalava({ min: ALG, max: LOPP, v: aasta, puhkab: ALG, nimi: 'Year', nupp: 'Watch the lines grow', mangi: .36, peatused: PEATUSED, tekst, silt: y => y === LOPP ? 'today' : String(y), margid: [[1888, '1888'], [1925, '1925'], [1950, '1950'], [1975, '1975'], [2000, '2000'], [LOPP, 'today']], joonista, suum: true, muutus: y => { if (ootel) { const q = ootel; ootel = null; setTimeout(() => A0.ytle(q)); } if (y === aasta) return; aasta = y; uusAasta(rahulik.matches); sihiks(); aastaks(); }, koht: k => { const q = koht(k); sihiks(); return q; } });

  /* ---- paneel */
  const KOKKU = D.km.map(L => L.reduce((a, b) => a + b, 0)), SUURIM = Math.max(...KOKKU), suurimAasta = ALG + KOKKU.indexOf(SUURIM), SL = 320 / D.km.length, KK = 92;
  const ALAD = TRAMM.concat(TROLL).map(j => { const Y = D.km.map(L => { const alla = L.slice(0, j).reduce((a, b) => a + b, 0), k = (KK - 4) / SUURIM; return [KK - alla * k, KK - (alla + L[j]) * k]; }), n = Y.length, A = []; for (let i = 0; i < n; i++) { if (!D.km[i][j]) continue; let l = i; while (l + 1 < n && D.km[l + 1][j]) l++; let t = `M${(i * SL).toFixed(1)} ${Y[i][0].toFixed(1)}`; for (let q = i; q <= l; q++) t += `V${Y[q][1].toFixed(1)}H${((q + 1) * SL).toFixed(1)}`; for (let q = l; q >= i; q--) t += `V${Y[q][0].toFixed(1)}H${(q * SL).toFixed(1)}`; A.push(`${t}Z`); i = l; } return `<path class="l${j}" d="${A.join('')}"/>`; }).join('');
  const graafik = () => `<div class="vorgukaik"><p class="loeb" id="vorguloe"></p><svg viewBox="0 0 320 ${KK + 20}" role="img" aria-label="Length of tram and trolleybus routes by year: ${k1(KOKKU[0])} km in ${ALG}, the most in ${suurimAasta} with ${k1(SUURIM)} km, now ${k1(KOKKU.at(-1))} km">${ALAD}<line id="vorgujoon" y1="0" y2="${KK}"/>${[1888, 1925, 1950, 1975, 2000].map(y => `<text x="${(y - ALG) * SL}" y="${KK + 15}"${y > ALG ? ' text-anchor="middle"' : ''}>${y}</text>`).join('')}<text x="320" y="${KK + 15}" text-anchor="end">today</text></svg></div>`;
  let veok = 'tramm'; const VEOKID = [['tramm', 'Trams'], ['troll', 'Trolleybuses'], ['buss', 'Buses']], VALIK = { troll: [2006, 2010, 2015, 2020, 2024, 2025, 2026] }, VEOJUTT = { tramm: 'There were most trams in 1975: 162 cars.', troll: 'Most trolleybuses ran at once in 1988: 160. This shows all of the city’s trolleybuses. The 2026 figure includes museum vehicles.', buss: 'The 1924 and 1937 figures include only buses on city lines.' };
  const veokiteks = () => { const V = D.s[veok].filter(q => !VALIK[veok] || VALIK[veok].includes(q[0])), mx = Math.max(...V.map(q => q[1])); return `${valik('veok', VEOKID, veok, 'Pick a vehicle')}<p class="selgus">${VEOJUTT[veok]}</p>${seisuread([...V].reverse().map(([y, n]) => [n, String(y), nf(n), n === mx]))}`; };
  function aastaks() {
    const e = $('vorguloe'); if (!e) return; const T = km(aasta, TRAMM), R = km(aasta, [TROLL]); e.innerHTML = `<b>${aasta === LOPP ? 'Today' : aasta}</b> tram ${k1(T)} km${aasta >= 1965 ? `, trolleybus ${k1(R)} km` : ''}`; const j = $('vorgujoon'), x = (aasta - ALG + .5) * SL; j.setAttribute('x1', x); j.setAttribute('x2', x);
    const K = liinid(aasta), L = [...K].sort((a, b) => a.liik - b.liik || (+a.nr || 99) - (+b.nr || 99)), h = L.map(l => `<li><i style="background:${LIIK[l.liik][1]}">${l.nr}</i><span>${l.a} – ${l.b}</span><small>${LIIK[l.liik][0].toLowerCase()}</small></li>`).join(''); $('liininimi').textContent = aasta === LOPP ? 'Trams and trolleybuses today' : `Lines in ${aasta}`; $('liiniloend').innerHTML = h;
  }
  info.innerHTML = `<h2>How many kilometres of lines were there?</h2>${graafik()}<ul class="varvivoti">${LIIK.slice(0, 5).map(l => `<li><i style="background:${l[1]}"></i>${l[0]}</li>`).join('')}</ul><p class="mut">The network was longest in ${suurimAasta}–${ALG + KOKKU.lastIndexOf(SUURIM)}: ${k1(SUURIM)} km. Bus lines are not included.</p>
<h2>How many vehicles did the city have?</h2><div id="veokid">${veokiteks()}</div><h2 id="liininimi"></h2><ul id="liiniloend" class="liiniloend"></ul>`;
  info.addEventListener('click', e => { const b = e.target.closest('[data-veok]'); if (b) { veok = b.dataset.veok; $('veokid').innerHTML = veokiteks(); $('veokid').querySelector(`[data-veok="${veok}"]`).focus({ preventScroll: true }); return; } const s = e.target.closest('.vorgukaik svg'); if (s) { const r = s.getBoundingClientRect(); A0.riba.sea(piir(ALG, LOPP, ALG + Math.floor((e.clientX - r.left) / r.width * D.km.length))); } });
  aastaks(); uusAasta(rahulik.matches); laeMajad();
})();
