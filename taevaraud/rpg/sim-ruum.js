'use strict';
/* Taevaraud: ruum simulatsiooni jaoks. Põrked ruudustiku järgi, libisemine mööda seina, vaatejoon, teeotsing (A*) ja vooväli
   (kõigi koletiste tee kangelase juurde ühe arvutusega). Ruudu väärtused: 0 vaba, 1 sein, 2 madal takistus, 3 vesi, 4 tühjus. */
(function (G) {
const R = G.RPG = G.RPG || {};
const KAIB = 30, LENDAB = 2, VEEL = 22, LASK = 2;                      // bitimask: millised ruudu väärtused takistavad (1 << väärtus)
const F = Math.floor, NX = [1, 0, -1, 0, 1, -1, -1, 1], NY = [0, 1, 0, -1, 1, 1, -1, -1];

class Ruum {
  constructor(ala) {
    this.w = Math.max(1, F(ala.w) || 1); this.h = Math.max(1, F(ala.h) || 1); const n = this.w * this.h;
    this.t = new Uint8Array(n); if (ala.tokk) for (let i = 0; i < n; i++) this.t[i] = ala.tokk[i] || 0;
    this.d = new Uint16Array(n); this.g = new Uint32Array(n); this.gen = 0;                                   // vooväli
    this.ag = new Uint32Array(n); this.ad = new Float32Array(n); this.at = new Int32Array(n); this.ac = new Uint32Array(n); this.agen = 0; // A*
    this.kast = Array.from({ length: 32 }, () => []); this.vx = -1; this.vy = -1; this.px = 0; this.py = 0; this.prad = 30; this.ootel = 0;
  }
  /* Ruudu väärtus; väljaspool ala on sein */
  v(x, y) { const ix = F(x), iy = F(y); return ix < 0 || iy < 0 || ix >= this.w || iy >= this.h ? 1 : this.t[iy * this.w + ix]; }
  kinni(ix, iy, mask) { return ix < 0 || iy < 0 || ix >= this.w || iy >= this.h ? true : ((mask >> this.t[iy * this.w + ix]) & 1) === 1; }
  vaba(x, y, mask) { return !this.kinni(F(x), F(y), mask || KAIB); }
  /* Kas ringi jagu ruumi on vaba */
  mahub(x, y, r, mask) {
    mask = mask || KAIB; const x0 = F(x - r), x1 = F(x + r), y0 = F(y - r), y1 = F(y + r);
    for (let iy = y0; iy <= y1; iy++) for (let ix = x0; ix <= x1; ix++) { if (!this.kinni(ix, iy, mask)) continue; const ex = x - R.piira(x, ix, ix + 1), ey = y - R.piira(y, iy, iy + 1); if (ex * ex + ey * ey < r * r - 1e-9) return false; }
    return true;
  }
  /* Lükkab olendi (väljad x, y, rk, mask) seintest välja. Tagastab, kas puudutas. */
  vabasta(o) {
    const r = o.rk, m = o.mask; let puudutas = false;
    for (let k = 0; k < 4; k++) {
      const x0 = F(o.x - r), x1 = F(o.x + r), y0 = F(o.y - r), y1 = F(o.y + r); let best = 1e-7, bx = 0, by = 0;
      for (let iy = y0; iy <= y1; iy++) for (let ix = x0; ix <= x1; ix++) {
        if (!this.kinni(ix, iy, m)) continue;
        const cx = o.x < ix ? ix : o.x > ix + 1 ? ix + 1 : o.x, cy = o.y < iy ? iy : o.y > iy + 1 ? iy + 1 : o.y, ex = o.x - cx, ey = o.y - cy, q = ex * ex + ey * ey;
        if (q >= r * r) continue;
        if (q > 1e-12) { const l = Math.sqrt(q), p = r - l; if (p > best) { best = p; bx = ex / l; by = ey / l; } }
        else {                                                         // keskpunkt on ruudu sees: lähim vaba külg
          const s = [[o.x - ix, -1, 0], [ix + 1 - o.x, 1, 0], [o.y - iy, 0, -1], [iy + 1 - o.y, 0, 1]]; let bs = null;
          for (const c of s) if (!this.kinni(ix + c[1], iy + c[2], m) && (!bs || c[0] < bs[0])) bs = c;
          if (!bs) for (const c of s) if (!bs || c[0] < bs[0]) bs = c;
          const p = bs[0] + r; if (p > best) { best = p; bx = bs[1]; by = bs[2]; }
        }
      }
      if (!bx && !by) break; o.x += bx * (best + 1e-6); o.y += by * (best + 1e-6); puudutas = true;
    }
    return puudutas;
  }
  /* Liigutab olendit; libiseb mööda seina. Tagastab, kas puudutas seina. */
  liiguta(o, dx, dy) {
    const d = Math.sqrt(dx * dx + dy * dy); if (!(d > 1e-9) || d > 1e6) return false; const n = d > .3 ? Math.ceil(d / .3) : 1; let p = false; dx /= n; dy /= n;
    for (let i = 0; i < n; i++) { o.x += dx; o.y += dy; if (this.vabasta(o)) p = true; }
    return p;
  }
  /* Kas lõik on vaba nendest väärtustest, mida mask keelab */
  kiir(x1, y1, x2, y2, mask) {
    let ix = F(x1), iy = F(y1); const jx = F(x2), jy = F(y2), dx = x2 - x1, dy = y2 - y1, sx = dx > 0 ? 1 : -1, sy = dy > 0 ? 1 : -1, tx = dx ? Math.abs(1 / dx) : Infinity, ty = dy ? Math.abs(1 / dy) : Infinity;
    let ax = dx ? (dx > 0 ? ix + 1 - x1 : x1 - ix) * tx : Infinity, ay = dy ? (dy > 0 ? iy + 1 - y1 : y1 - iy) * ty : Infinity;
    for (let n = Math.abs(jx - ix) + Math.abs(jy - iy); n >= 0; n--) { if (this.kinni(ix, iy, mask)) return false; if (ax < ay) { ix += sx; ax += tx; } else { iy += sy; ay += ty; } }
    return true;
  }
  naeb(x1, y1, x2, y2) { return this.kiir(x1, y1, x2, y2, LASK); }
  /* Kui kaugele saab suunas minna (kuni max) */
  pikkus(x, y, suund, max, mask) {
    const c = Math.cos(suund), s = Math.sin(suund); let l = 0; while (l < max) { l += .2; if (this.kinni(F(x + c * l), F(y + s * l), mask || LASK)) return Math.max(0, l - .2); } return max;
  }
  /* Kas ringi raadiusega r saab otse kõndida */
  otse(x1, y1, x2, y2, r, mask) {
    const dx = x2 - x1, dy = y2 - y1, d = Math.sqrt(dx * dx + dy * dy); if (d < 1e-6) return true; const ox = -dy / d * r, oy = dx / d * r;
    return this.kiir(x1 + ox, y1 + oy, x2 + ox, y2 + oy, mask) && this.kiir(x1 - ox, y1 - oy, x2 - ox, y2 - oy, mask) && this.kiir(x1, y1, x2, y2, mask);
  }
  /* Lähim vaba ruudu keskpunkt */
  lahivaba(x, y, mask, max) {
    mask = mask || KAIB; const ix = F(x), iy = F(y); if (!this.kinni(ix, iy, mask)) return { x, y }; max = max || 12;
    for (let r = 1; r <= max; r++) { let b = null, bd = 1e9; for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { if (Math.max(Math.abs(i), Math.abs(j)) !== r || this.kinni(ix + i, iy + j, mask)) continue; const d = Math.hypot(ix + i + .5 - x, iy + j + .5 - y); if (d < bd) { bd = d; b = { x: ix + i + .5, y: iy + j + .5 }; } } if (b) return b; }
    return null;
  }
  /* Voo uus siht: väli ise arvutatakse alles siis, kui keegi seda vajab (lagedal lähevad kõik otse) */
  vooKoht(x, y, rad) { this.vx = F(x); this.vy = F(y); this.px = x; this.py = y; this.prad = rad || 30; this.ootel = 1; }
  /* Vooväli: kaugus kangelasest kuni 30 ruutu (rad). Seina kõrval on kallim, nii hoiavad koletised koridori keskele. */
  voog(x, y, rad) {
    const cx = F(x), cy = F(y), w = this.w, h = this.h, t = this.t, d = this.d, g = this.g, gen = ++this.gen, K = this.kast, RAD = rad || 30; this.vx = cx; this.vy = cy; this.ootel = 0;
    for (const k of K) k.length = 0; if (cx < 0 || cy < 0 || cx >= w || cy >= h) return; const s = cy * w + cx; d[s] = 0; g[s] = gen; K[0].push(s); let jaab = 1, c = 0;
    const x0 = Math.max(0, cx - RAD), x1 = Math.min(w - 1, cx + RAD), y0 = Math.max(0, cy - RAD), y1 = Math.min(h - 1, cy + RAD);
    while (jaab > 0) {
      const b = K[c & 31];
      while (b.length) {
        const i = b.pop(); jaab--; if (d[i] !== c) continue; const ix = i % w, iy = (i - ix) / w;
        const l = ix > x0 && ((KAIB >> t[i - 1]) & 1) === 0, r = ix < x1 && ((KAIB >> t[i + 1]) & 1) === 0, u = iy > y0 && ((KAIB >> t[i - w]) & 1) === 0, a = iy < y1 && ((KAIB >> t[i + w]) & 1) === 0, lisa = l && r && u && a ? 0 : 5;
        for (let k = 0; k < 8; k++) {
          let j, v;
          if (k === 0) { if (!r) continue; j = i + 1; v = 10; } else if (k === 1) { if (!a) continue; j = i + w; v = 10; } else if (k === 2) { if (!l) continue; j = i - 1; v = 10; } else if (k === 3) { if (!u) continue; j = i - w; v = 10; }
          else { if (k === 4) { if (!r || !a) continue; j = i + w + 1; } else if (k === 5) { if (!l || !a) continue; j = i + w - 1; } else if (k === 6) { if (!l || !u) continue; j = i - w - 1; } else { if (!r || !u) continue; j = i - w + 1; } if ((KAIB >> t[j]) & 1) continue; v = 14; }
          const q = c + v + lisa; if (g[j] === gen && d[j] <= q) continue; d[j] = q; g[j] = gen; K[q & 31].push(j); jaab++;
        }
      }
      c++; if (c > 60000) break;
    }
  }
  /* Järgmine punkt voo järgi (kuni 9 sammu ette, kui sinna saab otse: nii lõikab nurga sujuvalt, mitte ruut ruudu haaval); null, kui teed ei ole */
  vooSamm(o) {
    if (this.ootel) this.voog(this.px, this.py, this.prad); const w = this.w, g = this.g, d = this.d, gen = this.gen; let ix = F(o.x), iy = F(o.y), i = iy * w + ix; if (ix < 0 || iy < 0 || ix >= w || iy >= this.h) return null;
    let c = g[i] === gen ? d[i] : 65535, bx = -1, by = -1;
    for (let s = 0; s < 10; s++) {
      let nx = -1, ny = -1;
      for (let k = 0; k < 8; k++) { const jx = ix + NX[k], jy = iy + NY[k]; if (jx < 0 || jy < 0 || jx >= w || jy >= this.h) continue; const j = jy * w + jx; if (g[j] !== gen || d[j] >= c) continue; if (k > 3 && (this.kinni(ix + NX[k], iy, KAIB) || this.kinni(ix, iy + NY[k], KAIB))) continue; c = d[j]; nx = jx; ny = jy; }
      if (nx < 0) break; if (s > 0 && !this.otse(o.x, o.y, nx + .5, ny + .5, o.rk * .9, KAIB)) break; bx = nx; by = ny; ix = nx; iy = ny;
    }
    return bx < 0 ? null : { x: bx + .5, y: by + .5 };
  }
  /* A*: punktide loend sihtkohani (viimane on siht ise) või null. Kui siht on kinni, minnakse lähimasse vabasse ruutu. */
  tee(x1, y1, x2, y2, mask, r, piir) {
    mask = mask || KAIB; r = r || .3; piir = piir || 30000; const w = this.w, h = this.h, siht = this.lahivaba(x2, y2, mask); if (!siht) return null; const so = { x: siht.x, y: siht.y, rk: r + .02, mask }; this.vabasta(so); if (this.vaba(so.x, so.y, mask)) { siht.x = so.x; siht.y = so.y; } if (this.vaba(x1, y1, mask) && this.otse(x1, y1, siht.x, siht.y, r, mask)) return [siht];
    const a0 = this.lahivaba(x1, y1, mask); if (!a0) return null; const s = F(a0.y) * w + F(a0.x), gx = F(siht.x), gy = F(siht.y), e = gy * w + gx, gen = ++this.agen, ac = this.ac, ag = this.ag, ad = this.ad, at = this.at, H = [], HK = [];
    const hh = (ix, iy) => { const dx = Math.abs(ix - gx), dy = Math.abs(iy - gy); return dx > dy ? dx + .414 * dy : dy + .414 * dx; };
    const pane = (i, k) => { let n = H.length; H.push(i); HK.push(k); while (n > 0) { const p = (n - 1) >> 1; if (HK[p] <= k) break; H[n] = H[p]; HK[n] = HK[p]; n = p; } H[n] = i; HK[n] = k; };
    const vota = () => { const v = H[0], i = H.pop(), k = HK.pop(), n = H.length; if (n) { let p = 0; for (;;) { let c = 2 * p + 1; if (c >= n) break; if (c + 1 < n && HK[c + 1] < HK[c]) c++; if (HK[c] >= k) break; H[p] = H[c]; HK[p] = HK[c]; p = c; } H[p] = i; HK[p] = k; } return v; };
    ag[s] = gen; ad[s] = 0; at[s] = -1; pane(s, hh(s % w, F(s / w))); let leitud = false, n = 0, lahim = s, ld = 1e9;
    while (H.length && n < piir) {
      const i = vota(); if (ac[i] === gen) continue; ac[i] = gen; n++;      // iga ruut ainult korra: muidu sai piir pikal ringil enne otsa
      const ix = i % w, iy = (i - ix) / w; if (i === e) { leitud = true; break; } const c0 = ad[i], hd = hh(ix, iy); if (hd < ld) { ld = hd; lahim = i; }
      for (let k = 0; k < 8; k++) {
        const jx = ix + NX[k], jy = iy + NY[k]; if (this.kinni(jx, jy, mask) || (k > 3 && (this.kinni(jx, iy, mask) || this.kinni(ix, jy, mask)))) continue;
        const j = jy * w + jx, serv = this.kinni(jx + 1, jy, mask) || this.kinni(jx - 1, jy, mask) || this.kinni(jx, jy + 1, mask) || this.kinni(jx, jy - 1, mask), c = c0 + (k > 3 ? 1.414 : 1) + (serv ? .4 : 0);
        if (ag[j] === gen && ad[j] <= c) continue; ag[j] = gen; ad[j] = c; at[j] = i; pane(j, c + hh(jx, jy));
      }
    }
    let i = leitud ? e : lahim; if (i === s) return leitud ? [siht] : null; const p = []; while (i >= 0 && i !== s) { p.push({ x: (i % w) + .5, y: F(i / w) + .5 }); i = at[i]; } p.reverse(); if (leitud) p[p.length - 1] = siht;
    // sirgeks: jäta vahele punktid, kuhu saab otse
    const v = []; let cx = x1, cy = y1, k = 0; while (k < p.length) { let j = Math.min(p.length - 1, k + 24); while (j > k && !this.otse(cx, cy, p[j].x, p[j].y, r, mask)) j--; v.push(p[j]); cx = p[j].x; cy = p[j].y; k = j + 1; }
    return v;
  }
}
R.ruum = { Ruum, KAIB, LENDAB, VEEL, LASK, loo: ala => new Ruum(ala) };
if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(typeof window !== 'undefined' ? window : globalThis);
