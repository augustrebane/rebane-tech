// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Ringivaade lehel „Kui kaugele näeb": silmapiir maapinna kõrguste järgi, nähtavad kohad oma suunas, päike ja taevas praeguse kella järgi. Pööramine on failis yhis/ringi.js
/* global Ringi, KIHTE, KIHIKAUGUS, SUUNDI, paike */
const ringipilt = (() => {
  const RA = Math.PI / 180, piir = (a, b, x) => Math.min(b, Math.max(a, x)), arv = v => [1, 3, 5].map(i => parseInt(v.slice(i, i + 2), 16)), segu = (a, b, t) => { const [p, q] = [arv(a), arv(b)]; return '#' + p.map((x, i) => Math.round(x + (q[i] - x) * piir(0, 1, t)).toString(16).padStart(2, '0')).join(''); };
  const MAA = ['#33552f', '#41683a', '#527a48', '#64875a', '#7a977a', '#90a99a'], MERI = ['#2f6a93', '#3b78a1', '#4a86ae', '#5d95ba', '#76a7c6', '#93bad2'];
  const toon = (L, b) => { const x = b / (KIHTE - 1) * (L.length - 1), i = Math.min(L.length - 2, Math.floor(x)); return segu(L[i], L[i + 1], x - i); };
  /** Künkad on Eestis alla kahe kraadi kõrged, seepärast venitame silmapiiri lähedast osa püsti kuni neli korda kõrgemaks. */
  const pusti = a => a + Math.sign(a) * 6 * (1 - Math.exp(-Math.abs(a) / 2));
  let C, c, W, H, s, o, kohad = [], kaader = 0, tipud, maa;   // tipud: iga kihi silmapiiri kõrgus pildil, maa: kui suur osa kihist on selles suunas maa (0–1, servades sujuv)
  const tipp = a => tipud[(KIHTE - 1) * SUUNDI + Math.round(a / 360 * SUUNDI) % SUUNDI];
  function kihtideks() {
    tipud = new Float32Array(SUUNDI * KIHTE); maa = new Float32Array(SUUNDI * KIHTE); const R = 7;
    for (let k = 0; k < SUUNDI; k++) for (let b = 0; b < KIHTE; b++) { const i = b * SUUNDI + k; tipud[i] = Math.max(b ? tipud[i - SUUNDI] : -90, pusti(Math.atan(o.kihid[i]) / RA)); let n = 0; for (let j = -R; j <= R; j++) n += 1 - o.meri[b * SUUNDI + (k + j + SUUNDI) % SUUNDI]; const x = n / (2 * R + 1); maa[i] = x * x * (3 - 2 * x); }
  }
  function suurus() { kihtideks(); const D = Math.min(2, devicePixelRatio || 1); W = C.clientWidth; H = C.clientHeight; C.width = Math.round(W * D); C.height = Math.round(H * D); c.setTransform(D, 0, 0, D, 0, 0); s = Ringi.moot = Math.max(W, H) / (W < 900 ? 1.2 : 1.5); read(); uuesti(); }
  /** Nimed eri kõrgusele, et need ei kataks üksteist: lähemad saavad koha enne. */
  function read() {
    const deg = 1 / s / RA, V = []; c.font = '800 15px Bricolage, system-ui, sans-serif'; kohad = o.naha.map(k => ({ ...k, w: (Math.max(c.measureText(k.t).width, 48) / 2 + 8) * deg, h0: tipp(k.a) }));
    for (const k of kohad) { let r = 0; while (V.some(v => v.r === r && Math.abs(((v.a - k.a + 540) % 360) - 180) < v.w + k.w)) r++; k.r = r; V.push(k); k.h = Math.max(4, k.h0) + 4.5 + r * 42 * deg; }
  }
  const uuesti = () => { kaader ||= requestAnimationFrame(joonista); };
  function joonista() {
    kaader = 0; if (!Ringi.lahti) return; const B = Ringi.kaamera(), cx = W / 2, cy = H / 2, P = (a, k) => Ringi.pildile(B, a, k, cx, cy, s), pikk = Math.hypot(B.R[2], B.U[2]) || 1, alla = [-B.R[2] / pikk, B.U[2] / pikk], F = Math.asin(piir(-1, 1, B.F[2])) / RA, hk = piir(-3, 3, 2 * Math.tan(F * RA / 2)) * s, hx = cx + alla[0] * hk, hy = cy + alla[1] * hk;
    const S = paike(Date.now(), o.lat, o.lon), oo = piir(0, 1, (2 - S.korgus) / 10), eha = piir(0, 1, 1 - Math.abs(S.korgus) / 7), G = c.createLinearGradient(hx - alla[0] * H * .9, hy - alla[1] * H * .9, hx, hy), udu = 1 - Math.min(o.nahtavus, 2e4) / 2e4, alus = segu(segu(segu('#d5e6f3', '#c3cbd2', udu), '#f0b48c', eha * .8 * (1 - udu)), '#39406e', oo * .95);
    G.addColorStop(0, segu(segu('#4f8fcb', '#a9b6c2', udu), '#0a0f2c', oo)); G.addColorStop(1, alus); c.fillStyle = G; c.fillRect(0, 0, W, H);
    { const q = S.korgus > -1 && P(S.suund, S.korgus); if (q) { const g = c.createRadialGradient(q[0], q[1], 0, q[0], q[1], 90); g.addColorStop(0, 'rgba(255,240,200,.9)'); g.addColorStop(.18, 'rgba(255,226,160,.5)'); g.addColorStop(1, 'rgba(255,226,160,0)'); c.fillStyle = g; c.fillRect(q[0] - 90, q[1] - 90, 180, 180); c.fillStyle = '#fff6dc'; c.beginPath(); c.arc(q[0], q[1], 14, 0, 7); c.fill(); } }
    const vari = v => segu(v, '#070b20', oo * .8), nahtav = o.nahtavus >= 2e4 ? 7e4 : o.nahtavus;
    if (F < -45) { c.fillStyle = vari(MAA[0]); c.fillRect(0, 0, W, H); } else for (let b = KIHTE - 1; b >= 0; b--) { // kaugemast lähemani, iga järgmine katab eelmise
      const hagu = 1 - Math.exp(-1.5 * KIHIKAUGUS[b] / nahtav), k0 = Math.round((Ringi.az - 80) / 360 * SUUNDI), n = Math.round(160 / 360 * SUUNDI);
      const vala = (T, L) => { if (T.length < 2) return; const A = T[0], Z = T.at(-1); c.fillStyle = segu(vari(toon(L, b)), alus, hagu); c.beginPath(); T.forEach((q, i) => i ? c.lineTo(...q) : c.moveTo(...q)); c.lineTo(Z[0] + alla[0] * 6000, Z[1] + alla[1] * 6000); c.lineTo(A[0] + alla[0] * 6000, A[1] + alla[1] * 6000); c.fill(); };
      const vesi = [], osad = [[]]; for (let i = 0; i <= n; i += 2) { const k = ((k0 + i) % SUUNDI + SUUNDI) % SUUNDI, j = b * SUUNDI + k, ees = b ? tipud[j - SUUNDI] : -60, w = maa[j], a = k * 360 / SUUNDI; if (w < 1) { const q = P(a, tipud[j]); if (q) vesi.push(q); } else if (vesi.length && i < n) { const q = P(a, tipud[j]); if (q) vesi.push(q); } if (w > 0) { const q = P(a, ees + (tipud[j] - ees) * w); if (q) osad.at(-1).push(q); } else if (osad.at(-1).length) osad.push([]); }
      vala(vesi, MERI); for (const T of osad) vala(T, MAA); // meri enne, maa selle peale
    }
    c.textAlign = 'center'; c.lineJoin = 'round'; const hele = oo < .5, tint = hele ? '#13203f' : '#f3f6ff', serv = hele ? 'rgba(255,255,255,.85)' : 'rgba(9,13,38,.85)', kiri = (t, x, y, f, v = tint, e = serv) => { c.font = f; c.strokeStyle = e; c.lineWidth = 4; c.strokeText(t, x, y); c.fillStyle = v; c.fillText(t, x, y); };
    for (let i = 0; i < 8; i++) { const q = P(i * 45, -9); if (q) kiri(Ringi.ilm(i * 45), q[0], q[1], `${i % 2 ? 600 : 800} 15px Bricolage, system-ui, sans-serif`, i % 2 ? '#dbe4f7' : '#ffcfae', 'rgba(9,13,38,.7)'); }
    for (const k of [...kohad].reverse()) { const p = P(k.a, k.h0), q = P(k.a, k.h); if (!p || !q || q[0] < -90 || q[0] > W + 90) continue; c.globalAlpha = o.nahtavus < 2e4 && k.d > o.nahtavus ? .38 : 1; const v = hele ? k.varv : segu(k.varv, '#ffffff', .55); c.strokeStyle = v; c.lineWidth = 1.5; c.beginPath(); c.moveTo(...p); c.lineTo(q[0], q[1] + 4); c.stroke(); c.fillStyle = v; c.beginPath(); c.arc(p[0], p[1], 4, 0, 7); c.fill(); kiri(k.t, q[0], q[1] - 16, '800 15px Bricolage, system-ui, sans-serif'); kiri(k.kaugel, q[0], q[1], '600 13px Bricolage, system-ui, sans-serif'); }
    c.globalAlpha = 1;
  }
  return { ava(v) {
    o = v; if (!C) { C = document.createElement('canvas'); C.id = 'ringipilt'; C.setAttribute('role', 'img'); document.body.append(C); c = C.getContext('2d'); new ResizeObserver(() => { if (Ringi.lahti) suurus(); }).observe(C); } C.hidden = false; C.setAttribute('aria-label', o.nimi);
    Ringi.ava({ az: o.az, tous: 6, koht: [o.lon, o.lat], C, mark: 'M46 66l9-15 6 8 4-6 9 13z', uuesti, silt: () => Ringi.ilm(Ringi.az) + (o.nahtavus < 2e4 ? `, visibility ${o.nahtavus < 1000 ? 'under 1' : Math.round(o.nahtavus / 1000)} km` : ''), algus: () => suurus(), sulgus: () => { C.hidden = true; o.sulgus(); } });
  } };
})();
