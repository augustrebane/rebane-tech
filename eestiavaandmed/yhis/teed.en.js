// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Teekond autoga mööda päris teid. Kogu Eesti teedevõrk on failis teed.bin (OpenStreetMap, tooriistad/avaandmed/autoteed.py).
// Arvutab külastaja enda seade: aadressi ei saadeta kuhugi.
//   await Teed.lae();  const s = Teed.siit({x, y});  s.kuhu({x, y}) -> { m, min, praam, otse } või null, kui autoga sinna ei saa;  s.joon({x, y}) -> [[x, y], …]
var Teed = (() => {
  let V = null, laadimas = null; const RUUT = 2000, OTSE = 1.3, AEGLANE = 25 / 3.6;      // viimane lõik lähima suurema teeni: natuke pikem kui otse, 25 km/h
  function ava(b) {
    const B = new Uint8Array(b); let i = 0; const arv = () => { let n = 0, k = 1, c; do { c = B[i++]; n += (c & 127) * k; k *= 128; } while (c > 127); return n; }, sik = () => { const n = arv(); return n % 2 ? -(n + 1) / 2 : n / 2; };
    const S = arv(), E = arv(), X = new Float32Array(S), Y = new Float32Array(S), a = new Int32Array(E), z = new Int32Array(E), M = new Float32Array(E), T = new Float32Array(E);
    for (let k = 0, q = 0; k < S; k++) X[k] = (q += sik()); for (let k = 0, q = 0; k < S; k++) Y[k] = (q += sik());
    for (let k = 0, q = 0; k < E; k++) a[k] = (q += arv()); for (let k = 0; k < E; k++) z[k] = a[k] + sik();
    const liik = B.slice(i, i += E), v = B.slice(i, i += E), vahe = new Int32Array(E); for (let k = 0; k < E; k++) vahe[k] = sik();
    const algus = new Int32Array(E + 1); for (let k = 0; k < E; k++) algus[k + 1] = algus[k] + arv(); const P = algus[E], PX = new Float32Array(P), PY = new Float32Array(P);
    for (const [K, N] of [[PX, X], [PY, Y]]) for (let k = 0; k < E; k++) for (let j = algus[k], q = N[a[k]]; j < algus[k + 1]; j++) K[j] = (q += sik());
    for (const [K, d] of [[X, 36000], [Y, 637000], [PX, 36000], [PY, 637000]]) for (let k = 0; k < K.length; k++) K[k] = (K[k] + d) * 10;
    V = { S, E, X, Y, a, z, M, T, liik, algus, PX, PY, R: new Map() };
    for (let k = 0; k < E; k++) {
      let l = 0; loiguti(k, (x1, y1, x2, y2) => { l += Math.hypot(x2 - x1, y2 - y1); const w = Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1)), n = Math.ceil(w / RUUT) || 1; let eel; if (liik[k] !== 2) for (let s = 0; s <= n; s++) { const r = voti(x1 + (x2 - x1) * s / n, y1 + (y2 - y1) * s / n); if (r !== eel) { const o = V.R.get(r); if (!o) V.R.set(r, [k]); else if (o[o.length - 1] !== k) o.push(k); eel = r; } } });
      M[k] = Math.max(1, (Math.round(l / 10) + vahe[k]) * 10); T[k] = liik[k] === 2 ? v[k] * 60 : M[k] / v[k] * 3.6;
    }
    // Iga sõlme servad järjest: edasi +(k+1), tagasi -(k+1)
    const n = new Int32Array(S + 1); for (let k = 0; k < E; k++) { n[a[k] + 1]++; if (liik[k] !== 1) n[z[k] + 1]++; } for (let k = 0; k < S; k++) n[k + 1] += n[k];
    const j = n.slice(), K = new Int32Array(n[S]); for (let k = 0; k < E; k++) { K[j[a[k]]++] = k + 1; if (liik[k] !== 1) K[j[z[k]]++] = -k - 1; } V.n = n; V.K = K;
  }
  const voti = (x, y) => Math.floor(x / RUUT) * 10000 + Math.floor(y / RUUT);
  function loiguti(k, f) { let x = V.X[V.a[k]], y = V.Y[V.a[k]], i = 0; for (let j = V.algus[k]; j < V.algus[k + 1]; j++) { f(x, y, V.PX[j], V.PY[j], i++); x = V.PX[j]; y = V.PY[j]; } f(x, y, V.X[V.z[k]], V.Y[V.z[k]], i); }
  /** Lähim koht teel: serv, kui suur osa servast on läbitud ja kaugus teest. */
  function haara(p) {
    let b = null; const X = Math.floor(p.x / RUUT), Y = Math.floor(p.y / RUUT);
    for (let r = 0; r < 6 && !(b && b.d < (r - 1) * RUUT); r++) for (let i = -r; i <= r; i++) for (let j = -r; j <= r; j++) if (Math.max(Math.abs(i), Math.abs(j)) === r) for (const k of V.R.get((X + i) * 10000 + Y + j) || []) {
      let l = 0; loiguti(k, (x1, y1, x2, y2, nr) => { const dx = x2 - x1, dy = y2 - y1, q = Math.hypot(dx, dy), t = q ? Math.max(0, Math.min(1, ((p.x - x1) * dx + (p.y - y1) * dy) / q / q)) : 0, x = x1 + dx * t, y = y1 + dy * t, d = Math.hypot(p.x - x, p.y - y); if (!b || d < b.d) b = { k, d, x, y, nr, l: l + q * t }; l += q; });
      if (b.k === k) b.s = l ? b.l / l : 0;
    }
    return b;
  }
  const lae = () => V ? Promise.resolve() : laadimas ||= fetch(new URL('teed.bin', SIIN), { signal: AbortSignal.timeout(40000) }).then(r => { if (!r.ok) throw Error('teed.bin'); return r.arrayBuffer(); }).then(ava).catch(e => { laadimas = null; throw e; });
  /** Leht ei oota teedevõrku ära: kui külastaja valib koha enne, kui teed on käes, ütleb leht, et otsib, ja teeb siis `edasi()`. Viimane valik loeb, `null` tühistab. */
  let ootel = null; const oota = edasi => { ootel = edasi; if (!edasi) return; $('info').innerHTML = '<p class="ootab">Finding routes …</p>'; lae().then(() => { if (ootel === edasi) { ootel = null; edasi(); } }, e => { if (ootel === edasi) viga($('info'), e); }); };
  /** Kiireim tee ühest kohast kõikjale (Dijkstra). Mitme koha loendi puhul kaugus neist lähimast; joont siis ei saa. */
  function siit(p) {
    const HL = [p].flat().map(haara).filter(Boolean), h = HL[0]; if (!h) return { kuhu: () => null, joon: () => null }; const omad = new Map(); for (const g of HL) omad.set(g.k, [...omad.get(g.k) || [], g]);
    const { S, X, Y, a, z, M, T, liik, n, K } = V, D = new Float64Array(S).fill(Infinity), L = new Float32Array(S), eel = new Int32Array(S), H = [], HT = [];
    const lisa = (u, t) => { let i = H.length; H.push(u); HT.push(t); while (i) { const o = i - 1 >> 1; if (HT[o] <= t) break; H[i] = H[o]; HT[i] = HT[o]; i = o; } H[i] = u; HT[i] = t; };
    const vota = () => { const u = H[0], t = HT[0], v = H.pop(), w = HT.pop(), N = H.length; if (N) { let i = 0; for (;;) { let c = 2 * i + 1; if (c >= N) break; if (c + 1 < N && HT[c + 1] < HT[c]) c++; if (HT[c] >= w) break; H[i] = H[c]; HT[i] = HT[c]; i = c; } H[i] = v; HT[i] = w; } return [u, t]; };
    const pane = (u, t, m, e) => { if (t < D[u]) { D[u] = t; L[u] = m; eel[u] = e; lisa(u, t); } }, k0 = h.k;
    for (const { k, d, s } of HL) { const m = d * OTSE, t = m / AEGLANE; pane(z[k], t + T[k] * (1 - s), m + M[k] * (1 - s), 0); if (liik[k] !== 1) pane(a[k], t + T[k] * s, m + M[k] * s, 0); }
    while (H.length) { const [u, t] = vota(); if (t > D[u]) continue; for (let j = n[u]; j < n[u + 1]; j++) { const e = K[j], k = Math.abs(e) - 1, w = e > 0 ? z[k] : a[k]; if (t + T[k] < D[w]) pane(w, t + T[k], L[u] + M[k], e); } }
    const sihid = new Map();
    function siht(q) {
      const vm = q.x + ' ' + q.y; if (sihid.has(vm)) return sihid.get(vm); const g = haara(q); let r = null;
      if (g) {
        const k = g.k, lt = g.d * OTSE / AEGLANE, lm = g.d * OTSE; const pakk = (t, m, u) => { if (t < (r ? r.t : Infinity)) r = { t, m, u, g }; };
        pakk(D[a[k]] + T[k] * g.s + lt, L[a[k]] + M[k] * g.s + lm, a[k]); if (liik[k] !== 1) pakk(D[z[k]] + T[k] * (1 - g.s) + lt, L[z[k]] + M[k] * (1 - g.s) + lm, z[k]);
        for (const o of omad.get(k) || []) if (g.s >= o.s || liik[k] !== 1) pakk(o.d * OTSE / AEGLANE + lt + T[k] * Math.abs(g.s - o.s), o.d * OTSE + lm + M[k] * Math.abs(g.s - o.s), -1);
        if (r) { r.praam = 0; for (let u = r.u; u >= 0 && eel[u];) { const e = eel[u], j = Math.abs(e) - 1; if (liik[j] === 2) r.praam++; u = e > 0 ? a[j] : z[j]; } }
      }
      sihid.set(vm, r); return r;
    }
    const osa = (k, tagasi) => { const P = [[X[a[k]], Y[a[k]]]]; for (let j = V.algus[k]; j < V.algus[k + 1]; j++) P.push([V.PX[j], V.PY[j]]); P.push([X[z[k]], Y[z[k]]]); return tagasi ? P.reverse() : P; };
    /** Osa servast: haaratud kohast (x, y, lõigu nr) serva lõppu (edasi) või algusesse. */
    const jupp = (g, edasi) => { const P = osa(g.k); return edasi ? [[g.x, g.y], ...P.slice(g.nr + 1)] : [[g.x, g.y], ...P.slice(0, g.nr + 1).reverse()]; };
    return {
      kuhu: q => { const r = siht(q); return r && { m: r.m, min: r.t / 60, praam: r.praam }; },
      joon(q) {
        const r = siht(q); if (!r) return null; const J = []; let u = r.u;
        if (u < 0) { const A = osa(r.g.k), i = h.nr, j = r.g.nr; return [[p.x, p.y], [h.x, h.y], ...(j > i ? A.slice(i + 1, j + 1) : A.slice(j + 1, i + 1).reverse()), [r.g.x, r.g.y], [q.x, q.y]]; }
        const lopp = u; while (eel[u]) { const e = eel[u], k = Math.abs(e) - 1; J.push(osa(k, e < 0)); u = e > 0 ? a[k] : z[k]; }
        const viimane = jupp(r.g, lopp === z[r.g.k] && !(lopp === a[r.g.k] && r.g.s < .5)).reverse(); return [[p.x, p.y], ...jupp(h, u === z[k0] && !(u === a[k0] && h.s < .5)), ...J.reverse().flat(), ...viimane, [q.x, q.y]].filter((c, i, A) => !i || c[0] !== A[i - 1][0] || c[1] !== A[i - 1][1]);
      },
    };
  }
  /** Sõidu aeg. Üle 20 minuti viie minuti kaupa, sest täpsemalt ei saa seda ette teada. */
  const aeg = min => { const t = min < 20 ? Math.max(1, Math.round(min)) : Math.round(min / 5) * 5, h = Math.floor(t / 60); return h ? `${h}\u00a0h${t % 60 ? ` ${t % 60}\u00a0min` : ''}` : `${t}\u00a0min`; };
  const km = m => m < 975 ? `${Math.max(50, Math.round(m / 50) * 50)}\u00a0m` : `${nf(m / 1000, m < 9950 ? 1 : 0)}\u00a0km`;
  /** Kohad sõidu aja järgi või, kui `mille` on 'm', teepikkuse järgi: [{ o, m, min, praam, d }]. Kuhu autoga ei saa, on lõpus linnulennu (d) järgi ja ilma ajata. */
  const jarjest = (k, L, mille = 'min') => { const s = siit(k), v = r => r.min === null ? 1e9 + r.d : r[mille]; return L.map(o => ({ o, d: Math.hypot(o.x - k.x, o.y - k.y), ...(s.kuhu(o) || { min: null }) })).sort((a, b) => v(a) - v(b)); };
  /** Kuni 1,5 km kõnnitakse (80 m minutis), kaugemale sõidetakse. */
  const kuidas = r => r.m < 1500 ? `${Math.max(1, Math.round(r.m / 80))}\u00a0min on foot` : `${aeg(r.min)} by car`;
  /** Aeg ja teepikkus loendi reale, suurelt see, mille järgi on loend reas. */
  const rida = (r, mille) => r.min === null ? `<u>${vm(r.d)}<br>straight line</u>` : mille === 'm' ? `<u><strong>${km(r.m)}</strong>${kuidas(r)}</u>` : `<u><strong>${aeg(r.min)}</strong>${km(r.m)}</u>`;
  /** Tee kaardile: [[x, y], …]. Kui autoteed ei ole, siis sirge joon. */
  let viimane = {}; const rada = (k, o) => { if (viimane.k !== k) viimane = { k, s: siit(k), J: new Map() }; if (!viimane.J.has(o)) viimane.J.set(o, viimane.s.joon(o) || [[k.x, k.y], [o.x, o.y]]); return viimane.J.get(o); };
  const SIIN = document.currentScript ? document.currentScript.src : location.href;
  return { get valmis() { return !!V; }, lae, oota, siit, jarjest, aeg, km, kuidas, rida, rada };
})();
