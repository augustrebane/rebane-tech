// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Ringivaade lehel „Kui kaugele näeb": silmapiir maapinna kõrguste järgi, nähtavad kohad oma suunas ja oma kujuga (kujud.js), päike, tähed ja taevas praeguse kella järgi. Pööramine on failis yhis/ringi.js
/* global Ringi, Kujud, KIHTE, KIHIKAUGUS, KIHIPIIR, SUUNDI, paike, andmed, rahulik */
const ringipilt = (() => {
  const RA = Math.PI / 180, piir = (a, b, x) => Math.min(b, Math.max(a, x)), arv = v => [1, 3, 5].map(i => parseInt(v.slice(i, i + 2), 16)), segu = (a, b, t) => { const [p, q] = [arv(a), arv(b)]; return '#' + p.map((x, i) => Math.round(x + (q[i] - x) * piir(0, 1, t)).toString(16).padStart(2, '0')).join(''); };
  const MAA = ['#33552f', '#41683a', '#527a48', '#64875a', '#7a977a', '#90a99a'], MERI = ['#2f6a93', '#3b78a1', '#4a86ae', '#5d95ba', '#76a7c6', '#93bad2'];
  const toon = (L, b) => { const x = b / (KIHTE - 1) * (L.length - 1), i = Math.min(L.length - 2, Math.floor(x)); return segu(L[i], L[i + 1], x - i); };
  /** Künkad on Eestis alla kahe kraadi kõrged, seepärast venitame silmapiiri lähedast osa püsti kuni neli korda kõrgemaks. */
  const pusti = a => a + Math.sign(a) * 6 * (1 - Math.exp(-Math.abs(a) / 2)), korgele = a => a < 0 ? pusti(a) : a + 6 * (1 - Math.exp(-a / 2)) * (1 - a / 90);   // taevas venib silmapiiri juures samamoodi, seniidiks jääb 90 kraadi
  let C, c, W, H, D, s, o, kohad = [], kaader = 0, ootan = 0, tipud, maa, mets, samm = 2, tahed = [];   // tipud: iga kihi silmapiiri kõrgus pildil, maa: kui suur osa kihist on selles suunas maa (0–1, servades sujuv)
  const tipp = (a, b) => tipud[b * SUUNDI + Math.round(a / 360 * SUUNDI) % SUUNDI], kihis = d => Math.max(0, KIHIPIIR.findIndex(p => p >= d));
  /** Ühtlaselt muutuv juhuslik joon ümber ringi: metsatukad ja lagedad vahelduvad. */
  const laine = (a, n, x) => { const v = i => { const q = Math.sin((i % n) * 127.1 + x * 311.7) * 43758.5453; return q - Math.floor(q); }, p = a / 360 * n, i = Math.floor(p), f = p - i, u = f * f * (3 - 2 * f); return v(i) * (1 - u) + v(i + 1) * u; };
  function kihtideks() {
    tipud = new Float32Array(SUUNDI * KIHTE); maa = new Float32Array(SUUNDI * KIHTE); const R = 7;
    for (let k = 0; k < SUUNDI; k++) for (let b = 0; b < KIHTE; b++) { const i = b * SUUNDI + k; tipud[i] = Math.max(b ? tipud[i - SUUNDI] : -90, pusti(Math.atan(o.kihid[i]) / RA)); let n = 0; for (let j = -R; j <= R; j++) n += 1 - o.meri[b * SUUNDI + (k + j + SUUNDI) % SUUNDI]; const x = n / (2 * R + 1); maa[i] = x * x * (3 - 2 * x); }
    mets = new Float32Array(SUUNDI * KIHTE); for (let b = 1; b < KIHTE; b++) for (let k = 0; k < SUUNDI; k++) { const a = k * 360 / SUUNDI, tihe = piir(0, 1, (laine(a, 48, b) * .65 + laine(a, 190, b + 40) * .35 - .3) * 2.6); mets[b * SUUNDI + k] = tihe * piir(.2, 1.3, 4.2 / (b + 2)) * ((k / samm | 0) % 2 ? .1 + .25 * laine(a, 900, b) : .7 + .6 * laine(a, 700, b + 9)); }
  }
  function suurus() { D = Math.min(2, devicePixelRatio || 1); W = C.clientWidth; H = C.clientHeight; C.width = Math.round(W * D); C.height = Math.round(H * D); c.setTransform(D, 0, 0, D, 0, 0); s = Ringi.moot = Math.max(W, H) / (W < 900 ? 1.2 : 1.5); samm = s * RA > 13 ? 1 : 2; kihtideks(); read(); uuesti(); }
  /** Joonise kõrgus: mida kõrgem on torn kaugusega võrreldes, seda suurem. Päris suuruses oleks siin ainult täpp. */
  const suur = k => { const t = k.kuju.startsWith('linn') ? [0, 33, 40, 50, 60][+k.kuju[4]] * (1 + .45 * Math.exp(-k.d / 12000)) : { magi: 34, saar: 21, rannik: 21, jarv: 18, korged: 54 }[k.kuju] || piir(56, 170, (/^(vant|vore|teletorn|iru|eesti|balti)$/.test(k.kuju) ? 66 : 54) + 5200 * k.k / k.d); return Math.round(t * (W < 900 ? 1 : 1.3)); };
  /** Nimi läheb joonise kohale. Kui seal on juba teine nimi või joonis, siis kõrgemale; lähemad saavad koha enne. */
  function read() {
    const px = s * RA, V = []; c.font = '800 15px Bricolage, system-ui, sans-serif'; kohad = o.naha.map(k => { const b = kihis(k.d), H2 = suur(k); return { ...k, b, H: H2, h0: tipp(k.a, b), w: Math.max(c.measureText(k.t).width, 48) / 2 + 8, l: Kujud.laius(k.kuju, H2) / 2, seeme: Math.round(k.x * 1000) }; });
    const vahe = (p, q) => Math.abs((p.a - q.a + 540) % 360 - 180) * px, alus = k => k.h0 * px, madal = k => /^(magi|saar|rannik|jarv)$/.test(k.kuju);
    for (const k of kohad) { let y = alus(k) + k.H + 9; for (let i = 0; i < 60; i++) { const x = V.find(v => vahe(v, k) < v.w + k.w && y < v.y + 40 && v.y < y + 40) || kohad.find(v => v !== k && vahe(v, k) < v.l * (madal(v) ? .8 : .62) + k.w - 8 && y < alus(v) + v.H + 3 && y + 36 > alus(v)); if (!x) break; y += 7; } k.y = y; k.h = y / px; k.joon = y - alus(k) - k.H > 16; V.push(k); }
  }
  const uuesti = () => { kaader ||= requestAnimationFrame(joonista); };
  /** Tähed praeguse kella järgi: kataloog on lehelt „Tähistaevas“, siin on ainult heledamad. Tahavaade, seega ilma pretsessioonita. */
  async function taevas() { try { const D2 = (await andmed('tahed')).read.filter(q => q[2] < 44), t0 = (Date.now() / 864e5 + 2440587.5 - 2451545) * 360.98564736629 + 280.46061837 + o.lon, sf = Math.sin(o.lat * RA), cf = Math.cos(o.lat * RA); tahed = D2.map(([a, d, m]) => { const h = (t0 - a) % 360 * RA, sd = Math.sin(d * RA), cd = Math.cos(d * RA); return [(Math.atan2(-cd * Math.sin(h), sd * cf - cd * Math.cos(h) * sf) / RA + 360) % 360, Math.asin(sf * sd + cf * cd * Math.cos(h)) / RA, piir(.5, 2, 1.95 - m * .034), piir(.35, 1, 1.05 - m * .016)]; }).filter(q => q[1] > .5); uuesti(); } catch (e) { console.warn(e.message); } }
  function joonista() {
    kaader = 0; if (!Ringi.lahti) return; const B = Ringi.kaamera(), cx = W / 2, cy = H / 2, P = (a, k) => Ringi.pildile(B, a, k, cx, cy, s), pikk = Math.hypot(B.R[2], B.U[2]) || 1, alla = [-B.R[2] / pikk, B.U[2] / pikk], F = Math.asin(piir(-1, 1, B.F[2])) / RA, hk = piir(-3, 3, 2 * Math.tan(F * RA / 2)) * s, hx = cx + alla[0] * hk, hy = cy + alla[1] * hk;
    const S = paike(Date.now(), o.lat, o.lon), oo = piir(0, 1, (2 - S.korgus) / 10), eha = piir(0, 1, 1 - Math.abs(S.korgus) / 7), G = c.createLinearGradient(hx - alla[0] * H * .9, hy - alla[1] * H * .9, hx, hy), udu = 1 - Math.min(o.nahtavus, 2e4) / 2e4, alus = segu(segu(segu('#d5e6f3', '#c3cbd2', udu), '#f0b48c', eha * .8 * (1 - udu)), '#39406e', oo * .95);
    G.addColorStop(0, segu(segu('#4f8fcb', '#a9b6c2', udu), '#0a0f2c', oo)); G.addColorStop(1, alus); c.fillStyle = G; c.fillRect(0, 0, W, H);
    { const q = S.korgus > -1 && P(S.suund, korgele(S.korgus)); if (q) { const g = c.createRadialGradient(q[0], q[1], 0, q[0], q[1], 90); g.addColorStop(0, 'rgba(255,240,200,.9)'); g.addColorStop(.18, 'rgba(255,226,160,.5)'); g.addColorStop(1, 'rgba(255,226,160,0)'); c.fillStyle = g; c.fillRect(q[0] - 90, q[1] - 90, 180, 180); c.fillStyle = '#fff6dc'; c.beginPath(); c.arc(q[0], q[1], 14, 0, 7); c.fill(); } }
    if (oo > .3) for (const [a, k, r, v] of tahed) { const q = P(a, korgele(k)); if (!q || q[0] < 0 || q[0] > W || q[1] < 0 || q[1] > H) continue; c.globalAlpha = v * (oo - .3) / .7 * (1 - udu * .9) * piir(.15, 1, k / 14); c.fillStyle = '#fff'; c.beginPath(); c.arc(q[0], q[1], r, 0, 7); c.fill(); } c.globalAlpha = 1;
    const nurk = Math.atan2(-alla[0], alla[1]), hetk = performance.now() / 1000, elab = [];
    const vari = v => segu(v, '#0a1030', oo * .68), nahtav = o.nahtavus >= 2e4 ? 7e4 : o.nahtavus;
    const kohale = (k, hagu) => {
      const p = P(k.a, k.h0); if (!p || p[0] < -k.l - 40 || p[0] > W + k.l + 40) return; const J = Kujud.joonis(k.kuju, k.H, oo, [alus, Math.min(.5, hagu * .55)], k.seeme, D), varjus = o.nahtavus < 2e4 && k.d > o.nahtavus;
      c.save(); c.globalAlpha = varjus ? .3 : 1; c.translate(p[0], p[1]); c.rotate(nurk); c.drawImage(J.C, -J.w / 2, J.alla - J.h + 2, J.w, J.h);
      if (oo > .3) J.tuled.forEach(([x, y, majakas], i) => { if (!majakas) { const v = (rahulik.matches ? .8 : .25 + .75 * Math.max(0, Math.sin(hetk * 2.1 + k.seeme)) ** .6) * oo * (varjus ? .3 : 1), q = [p[0] + x * Math.cos(nurk) - (y + 2) * Math.sin(nurk), p[1] + x * Math.sin(nurk) + (y + 2) * Math.cos(nurk)]; elab.push([...q, i ? v * .75 : v]); return; }
        const n = rahulik.matches ? .8 : Math.cos(hetk * .9 + k.seeme), L = 92 * Math.abs(n); for (const m of [-1, 1]) { const g = c.createLinearGradient(x, y + 2, x + m * L, y + 2); g.addColorStop(0, `rgba(255,240,190,${.6 * oo})`); g.addColorStop(1, 'rgba(255,240,190,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(x, y + 1); c.lineTo(x + m * L, y + 2 - 9 * Math.abs(n)); c.lineTo(x + m * L, y + 2 + 9 * Math.abs(n)); c.fill(); } elab.push([-99, -99, 0]); });
      c.restore();
    };
    if (F < -45) { c.fillStyle = vari(MAA[0]); c.fillRect(0, 0, W, H); } else for (let b = KIHTE - 1; b >= 0; b--) { // kaugemast lähemani, iga järgmine katab eelmise
      const hagu = 1 - Math.exp(-1.5 * KIHIKAUGUS[b] / nahtav), k0 = Math.round((Ringi.az - 80) / 360 * SUUNDI), n = Math.round(160 / 360 * SUUNDI);
      const vala = (T, L) => { if (T.length < 2) return; const A = T[0], Z = T.at(-1); c.fillStyle = segu(vari(toon(L, b)), alus, hagu * (1 - oo * .35)); c.beginPath(); T.forEach((q, i) => i ? c.lineTo(...q) : c.moveTo(...q)); c.lineTo(Z[0] + alla[0] * 6000, Z[1] + alla[1] * 6000); c.lineTo(A[0] + alla[0] * 6000, A[1] + alla[1] * 6000); c.fill(); };
      const vesi = [], osad = [[]]; for (let i = 0; i <= n; i += samm) { const k = ((k0 + i) % SUUNDI + SUUNDI) % SUUNDI, j = b * SUUNDI + k, ees = b ? tipud[j - SUUNDI] : -60, w = maa[j], a = k * 360 / SUUNDI, m2 = mets[j] * w ** 5; if (w < 1) { const q = P(a, tipud[j]); if (q) vesi.push(q); } else if (vesi.length && i < n) { const q = P(a, tipud[j]); if (q) vesi.push(q); } if (w > 0) { const q = P(a, ees + (tipud[j] + m2 - ees) * w); if (q) osad.at(-1).push(q); } else if (osad.at(-1).length) osad.push([]); }
      vala(vesi, MERI); for (const T of osad) vala(T, MAA); // meri enne, maa selle peale
      for (const k of [...kohad].reverse()) if (k.b === b) kohale(k, hagu);   // oma kauguse kihi peale, lähem maa katab aluse
    }
    c.textAlign = 'center'; c.lineJoin = 'round'; const hele = oo < .5, tint = hele ? '#13203f' : '#f3f6ff', serv = hele ? 'rgba(255,255,255,.85)' : 'rgba(9,13,38,.85)', kiri = (t, x, y, f, v = tint, e = serv) => { c.font = f; c.strokeStyle = e; c.lineWidth = 4; c.strokeText(t, x, y); c.fillStyle = v; c.fillText(t, x, y); };
    for (const [x, y, v] of elab) { const g = c.createRadialGradient(x, y, 0, x, y, 9); g.addColorStop(0, `rgba(255,70,60,${v})`); g.addColorStop(.25, `rgba(255,60,50,${v * .55})`); g.addColorStop(1, 'rgba(255,60,50,0)'); c.fillStyle = g; c.fillRect(x - 9, y - 9, 18, 18); }
    if (F > -60) o.piire ? piire(P, vari, oo) : rohi(P, vari);
    if (!o.piire) for (let i = 0; i < 8; i++) { const q = P(i * 45, -9); if (q) kiri(Ringi.ilm(i * 45), q[0], q[1], `${i % 2 ? 600 : 800} 15px Bricolage, system-ui, sans-serif`, i % 2 ? '#dbe4f7' : '#ffcfae', 'rgba(9,13,38,.7)'); }
    for (const k of [...kohad].reverse()) { const p = P(k.a, k.h0 + (k.H + 3) / s / RA), q = P(k.a, k.h); if (!p || !q || q[0] < -90 || q[0] > W + 90) continue; c.globalAlpha = o.nahtavus < 2e4 && k.d > o.nahtavus ? .5 : 1; if (k.joon) { c.strokeStyle = hele ? 'rgba(19,32,63,.6)' : 'rgba(243,246,255,.55)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(...p); c.lineTo(q[0], q[1] + 5); c.stroke(); } kiri(k.t, q[0], q[1] - 16, '800 15px Bricolage, system-ui, sans-serif'); kiri(k.kaugel, q[0], q[1], '600 13px Bricolage, system-ui, sans-serif'); }
    clearTimeout(ootan); if (oo > .3 && elab.length && !rahulik.matches) ootan = setTimeout(uuesti, 70);   // tuled vilguvad
    c.globalAlpha = 1;
  }
  /** Vaatetorni või katuse piire vaataja ees, käsipuul on ilmakaared. */
  function piire(P, vari, oo) {
    const a0 = Ringi.az, N = W < 900 ? 0 : 4.6 /* arvutis kõrgemal, et nupp ilmakaart ei kataks */, riba = (k1, k2, v) => { const T = [], A = []; for (let i = -75; i <= 75; i += 3) { const p = P(a0 + i, k1 + N), q = P(a0 + i, k2 + N); if (p && q) { T.push(p); A.unshift(q); } } if (T.length < 2) return; c.fillStyle = v; c.beginPath(); [...T, ...A].forEach((q, i) => i ? c.lineTo(...q) : c.moveTo(...q)); c.fill(); };
    const puu = vari('#8a6243'), hele = segu(vari('#c79a70'), '#c9d4ff', oo * .12), tume = vari('#4f3728'), i0 = Math.ceil((a0 - 75) / 9) * 9;
    riba(-38, -39.3, puu); riba(-37.6, -38, hele);
    for (let i = i0; i < a0 + 75; i += 9) { const w = i % 45 ? .34 : .95, K = [[i - w, -19 + N], [i + w, -19 + N], [i + w * 1.2, -72], [i - w * 1.2, -72]].map(q => P(...q)); if (K.some(q => !q)) continue; c.fillStyle = i % 45 ? tume : puu; c.beginPath(); K.forEach((q, j) => j ? c.lineTo(...q) : c.moveTo(...q)); c.fill(); }
    riba(-20.4, -21.6, tume); riba(-15.4, -20.6, puu); riba(-15, -15.7, hele);
    c.save(); c.textAlign = 'center'; c.textBaseline = 'middle'; for (let i = Math.ceil((a0 - 70) / 15) * 15; i < a0 + 70; i += 15) { const q = P(i, -18.1 + N), p = P(i - 1, -18.1 + N), r = P(i + 1, -18.1 + N); if (!q || !p || !r || q[0] < -60 || q[0] > W + 60) continue; c.save(); c.translate(...q); c.rotate(Math.atan2(r[1] - p[1], r[0] - p[0])); if (i % 45) { c.fillStyle = hele; c.beginPath(); c.arc(0, 0, 1.8, 0, 7); c.fill(); } else { c.font = `800 ${i % 90 ? 15 : 17}px Bricolage, system-ui, sans-serif`; c.fillStyle = i % 90 ? '#f1dfcc' : '#ffd9b8'; c.fillText(Ringi.ilm(i), 0, 1); } c.restore(); } c.restore();
  }
  /** Maapinnalt vaadates on ees rohi. */
  function rohi(P, vari) { const a0 = Math.floor(Ringi.az / .8) * .8; for (const [v, k, h] of [['#6d9459', -19, 6], ['#4d7746', -25, 9]]) { c.strokeStyle = vari(v); c.lineWidth = 2.2; c.beginPath(); for (let a = a0 - 60; a < a0 + 60; a += .8) { const f = laine(((a % 360) + 360) % 360, 450, h), p = P(a, k - 16), q = P(a + (f - .5) * 3, k + h * f), m = P(a, k); if (p && q && m) { c.moveTo(...p); c.quadraticCurveTo(...m, ...q); } } c.stroke(); } }
  return { ava(v) {
    o = v; if (!C) { C = document.createElement('canvas'); C.id = 'ringipilt'; C.setAttribute('role', 'img'); document.body.append(C); c = C.getContext('2d'); new ResizeObserver(() => { if (Ringi.lahti) suurus(); }).observe(C); } C.hidden = false; C.setAttribute('aria-label', o.nimi);
    Ringi.ava({ az: o.az, tous: 6, koht: [o.lon, o.lat], C, mark: 'M46 66l9-15 6 8 4-6 9 13z', uuesti, silt: () => Ringi.ilm(Ringi.az) + (o.nahtavus < 2e4 ? `, visibility ${o.nahtavus < 1000 ? 'under 1' : Math.round(o.nahtavus / 1000)} km` : ''), algus: () => { suurus(); taevas(); }, sulgus: () => { clearTimeout(ootan); C.hidden = true; o.sulgus(); } });
  } };
})();
