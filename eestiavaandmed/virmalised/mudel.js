/* Kust virmalisi näeb ja millal. Leht ja testid kasutavad sama faili.
 * Virmaliste riba lõunaserv on geomagnetilisel laiusel umbes 66° − 2° · Kp (NOAA, „Tips on Viewing the Aurora"). See kehtib magnetilise kesköö paiku (Eestis umbes kell 23–24);
 * muul ajal on riba põhja pool, sest ovaal on öise poole suunas nihkes. Eesti magnetiline laius on 54–56° (Soome Ilmateenistuse IMAGE jaamad: Tartu 54,5°, Nurmijärvi 56,9°).
 * Virmalised on 100–250 km kõrgusel, seega paistavad nad ka siis, kui nad on siit kaugel põhjas: 300 km kauguselt umbes 25° kõrgusel, 600 km kauguselt 11° kõrgusel. NOAA järgi on piir umbes 1000 km.
 * Kaaluga ruudustik annab Tallinnas: Kp 2 ei näe, Kp 3 madalal põhjas (pigem kaameraga), Kp 4 silmaga; Lõuna-Eestis on silmaga nägemiseks vaja umbes Kp 4,5. */
const V0 = { lo: -30, la: 48, w: 97, h: 37 }, KRAAD = Math.PI / 180;
/** Geomagnetiline laius ja pikkus: tasandatud 59 IMAGE jaama järgi, viga enamasti alla poole kraadi. */
const magLaius = (lo, la) => { const L = Math.min(3.3, lo / 10), D = (la - 65) / 10; return la - (2.056 + .961 * L - .145 * L * L - .493 * D + .063 * D * L); };
const magPikkus = (lo, la) => { const L = lo / 10, D = (la - 65) / 10; return 86.25 + 8.03 * L - .15 * L * L + 8.25 * D - .8 * D * L; };
/** Virmaliste riba Kp järgi samal kujul nagu NOAA ovaal (0–100). */
function ribaKp(kp, t) {
  const V = new Float32Array(V0.w * V0.h), ut = t / 36e5 % 24, tipp = kp < 3 ? 9 + 7 * kp : Math.min(96, 30 + 17 * (kp - 3)), lai = 5 + .7 * kp;
  for (let j = 0; j < V0.h; j++) for (let i = 0; i < V0.w; i++) { const lo = V0.lo + i, la = V0.la + j, f = (ut + 2.6 + (magPikkus(lo, la) - 102) / 15) * 15 * KRAAD, d = magLaius(lo, la) - (66 - 2 * kp + 4.5 * (1 - Math.cos(f))); V[j * V0.w + i] = tipp / (1 + Math.exp(-d / .9)) / (1 + Math.exp((d - lai) / 1.5)); }
  return V;
}
/** NOAA ovaal (kogu maakera täiskraadid) → meie ruudustik. */
function ribaNoaa(d) { const V = new Float32Array(V0.w * V0.h); for (const [lo, la, v] of d.coordinates) { const i = ((lo + 180) % 360) - 180 - V0.lo, j = la - V0.la; if (i >= 0 && i < V0.w && j >= 0 && j < V0.h) V[j * V0.w + i] = v; } return V; }
/** Kui kõrgel paistab virmaline (150 km kõrgusel) d km kaugusel, kraadides; kaal: alla 4° ei näe midagi, alates 20° ei sega silmapiir enam. */
const paistab = d => d < 1 ? 90 : Math.atan2(150 - d * d / 12742, d) / KRAAD, kaal = d => Math.max(0, Math.min(1, (paistab(d) - 4) / 16));
/** Iga ruudustiku punkti kaal sellest kohast vaadates. */
function vaateKaal(lo, la) { const K = []; for (let j = 0; j < V0.h; j++) for (let i = 0; i < V0.w; i++) { const a = V0.la + j, o = V0.lo + i, x = Math.sin((a - la) * KRAAD / 2) ** 2 + Math.cos(la * KRAAD) * Math.cos(a * KRAAD) * Math.sin((o - lo) * KRAAD / 2) ** 2, w = kaal(12742 * Math.asin(Math.sqrt(x))); if (w > 0) K.push([j * V0.w + i, w]); } return K; }
const nahtavus = (V, K) => { let n = 0; for (const [i, w] of K) n = Math.max(n, V[i] * w); return n; };
/** 0 ei ulatu siia, 1 madalal ja nõrk, 2 silmaga nähtav, 3 tugev, ka pea kohal. */
const tugevus = n => n < 6 ? 0 : n < 28 ? 1 : n < 60 ? 2 : 3;
/** Ühe tunni vastus: 2 jah, 1 võib-olla, 0 ei. `c` pilvede protsent (null, kui ei tea), `p` päikese kõrgus kraadides. */
function tunniVastus(n, c, p) { const t = p > -9 ? 0 : tugevus(n) - (p > -12 ? 1 : 0); if (t < 1) return 0; if (c === null) return 1; return t >= 2 ? (c <= 40 ? 2 : c <= 80 ? 1 : 0) : c <= 50 ? 1 : 0; }
/** Öö vastus tundide järgi [{ t, n, c, p }]: parim vastus, parim tund, sobiv ajavahemik ja põhjus, kui ei näe. */
function ooVastus(H) {
  for (const h of H) { h.v = tunniVastus(h.n, h.c, h.p); h.q = h.v * 1000 + h.n * (1 - (h.c ?? 50) / 110) * (h.p < -9 ? 1 : .01); }
  const parim = H.reduce((a, b) => b.q > a.q ? b : a), k = H.indexOf(parim), sobib = h => h.v === parim.v && h.n >= parim.n * .65; let a = k, b = k; while (a > 0 && sobib(H[a - 1])) a--; while (b < H.length - 1 && sobib(H[b + 1])) b++;
  const pime = H.filter(h => h.p <= -9), n = Math.max(0, ...pime.map(h => h.n));
  return { v: parim.v, parim, alg: H[a].t, lpp: H[b].t, n, miks: parim.v ? '' : !pime.length ? 'valge' : tugevus(n) < 1 ? 'nork' : 'pilves' };
}
/** Kui kaugele lõunasse riba ulatub sellel pikkuskraadil: laius, kus tugevus jõuab pooleni tipust. */
const lounaserv = (V, lo) => { const i = Math.round(lo) - V0.lo, r = Array.from({ length: V0.h }, (_, j) => V[j * V0.w + i]), m = Math.max(...r); if (m < 3) return null; const j = r.findIndex(v => v >= m / 2); return V0.la + j; };
