// Vald või linn tükina Eesti kaardist: päris reljeef peal, paks serv all ja hele joon ümber. Kasutavad avaandmete esilehe „Kiire mäng“ (kumb.js) ja mäng „Kaks kohta“.
// Reljeefi pilt ja koordinaatide arvutus (LEST) on samad, mis mujal; kujud on failist rahvastik/piirid.json.
const TYKK = (() => {
  const kujud = {}; let pind;
  /** Kuju SVG teena. Failis on esimene punkt ja edasi vahed 100 m ühikutes, y kasvab põhja poole. */
  function kuju(n, K) {
    if (kujud[n]) return kujud[n]; let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, d = '';
    for (const q of K[n]) { let x = 0, y = 0; for (let i = 0; i < q.length; i += 2) { x += q[i]; y -= q[i + 1]; d += `${i ? 'L' : 'M'}${x} ${y}`; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } d += 'Z'; }
    return kujud[n] = { d, w: x1 - x0, h: y1 - y0, x: (x0 + x1) / 2, y: (y0 + y1) / 2, s: Math.max((x1 - x0) / 1.25, y1 - y0) * 1.06 };
  }
  /** Pilt reljeef-oo.webp (nurgad nagu failis pind.js) tüki ühikutes: mitu pildipunkti on üks ühik tüki keskel. */
  const pildil = (x, y) => { const [lo, la] = LEST.ll(36e4 + x * 100, 637e4 - y * 100), m = a => Math.log(Math.tan(Math.PI / 4 + a * Math.PI / 360)), t = m(59.93); return [(lo - 21.3) / 7.32 * pind.width, (t - m(la)) / (t - m(57.32)) * pind.height]; };
  /** Joonistab tüki lõuendile C, mille suurus on W × H. */
  function joonista(C, q, W, H, [hele, keskmine, tume]) {
    const E = Math.min(2, devicePixelRatio || 1); if (!W || !H) return; const paks = H * .075, s = Math.min((W - (W < 200 ? 30 : 20)) / q.w, (H - paks - 14) / q.h), c = C.getContext('2d'), P = new Path2D(q.d); C.width = W * E; C.height = H * E;
    const sea = y => c.setTransform(E * s, 0, 0, E * s, E * (W / 2 - q.x * s), E * ((H - paks) / 2 - q.y * s + y)); c.lineJoin = 'round';
    for (let y = paks; y > 0; y -= .75) { sea(y); c.fillStyle = tume; c.fill(P); } sea(0); c.save(); c.clip(P); const g = c.createLinearGradient(q.x - q.w / 2, q.y - q.h / 2, q.x + q.w / 3, q.y + q.h / 2); g.addColorStop(0, hele); g.addColorStop(1, keskmine);
    if (pind) { const o = pildil(q.x, q.y), a = pildil(q.x + 1, q.y), b = pildil(q.x, q.y + 1), M = [a[0] - o[0], a[1] - o[1], b[0] - o[0], b[1] - o[1]], j = M[0] * M[3] - M[1] * M[2]; c.save(); c.translate(q.x, q.y); c.transform(M[3] / j, -M[1] / j, -M[2] / j, M[0] / j, 0, 0); c.translate(-o[0], -o[1]); c.drawImage(pind, 0, 0); c.globalCompositeOperation = 'lighter'; c.drawImage(pind, 0, 0); c.drawImage(pind, 0, 0); c.restore(); c.globalCompositeOperation = 'color'; c.fillStyle = g; c.fillRect(q.x - q.w, q.y - q.h, q.w * 2, q.h * 2); c.globalCompositeOperation = 'soft-light'; c.fillRect(q.x - q.w, q.y - q.h, q.w * 2, q.h * 2); c.globalCompositeOperation = 'source-over'; c.globalAlpha = .38; }
    c.fillStyle = g; c.fillRect(q.x - q.w, q.y - q.h, q.w * 2, q.h * 2); c.restore(); c.strokeStyle = hele; c.lineWidth = 1.4 / s; c.stroke(P); return { all: (H - paks) / 2 + q.h * s / 2 + paks, lai: q.w * s };
  }
  return { kuju, joonista, get pind() { return pind; }, VARV: [['#ffc08a', '#d9622b', '#5e2417'], ['#b4ccff', '#4a72dc', '#1b2c6e']],
    /** Reljeefi pilt; `valmis` kutsume, kui see on käes. */
    lae(tee, valmis) { const r = new Image(); r.onload = () => { pind = r; valmis(); }; r.src = tee; } };
})();
