// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Elektri börsihinna arvutused. Kasutavad elektri leht ja avaandmete avaleht. Hinnad on 15 minuti kaupa, €/MWh
const Hind = (() => {
  const KM = 1.24, VEERAND = 900, vorm = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Tallinn', hour: 'numeric', minute: '2-digit' }), kellaaeg = t => vorm.format(t * 1000), kuup = t => new Date(t * 1000).toLocaleDateString('sv-SE', { timeZone: 'Europe/Tallinn' });
  const nyyd = () => Math.floor(Date.now() / 1000), kesk = L => L.reduce((a, b) => a + b, 0) / L.length;
  const vahe = (d, n) => { const x = new Date(d + 'T12:00Z'); x.setUTCDate(x.getUTCDate() + n); return x.toISOString().slice(0, 10); }, tana = () => kuup(nyyd());
  const paevaNimi = d => ({ [vahe(tana(), -1)]: 'Yesterday', [tana()]: 'Today', [vahe(tana(), 1)]: 'Tomorrow' })[d] || kp(d);
  /** Arv sentides: alla kümne sendi kaks kohta, muidu üks. */
  const arv = x => { const n = Math.abs(x) < 10 ? 2 : 1; return x.toLocaleString('en-GB', { minimumFractionDigits: n, maximumFractionDigits: n }).replace(/^[-−](0\.0+)$/, '$1'); };
  /** Kõik teadaolevad veerandtunnid reas: [algus, hind]. */
  const read = D => D.flatMap(([, t0, v]) => v.map((h, i) => [t0 + i * VEERAND, h])), praegune = P => { const t = nyyd(); return P.find(([a]) => a <= t && t < a + VEERAND); };
  const tavaline = D => kesk(D.filter(r => r[0] < tana()).slice(-30).flatMap(r => r[2]));
  /** Kas hind on viimase 30 päeva keskmisest odavam või kallim: [sõnad, noole joon]. */
  const tase = (h, k) => h / k < .7 ? ['Below the 30-day average', 'M8 3v10M3.5 8.5 8 13l4.5-4.5'] : h / k > 1.3 ? ['Above the 30-day average', 'M8 13V3M3.5 7.5 8 3l4.5 4.5'] : ['Close to the 30-day average', 'M3 6h10M3 10h10'];
  /** Odavaim ja kalleim järjestikune aeg alates praegusest veerandtunnist: { hea, halb }, kummaski { a, l, h }. Kui hindu nii pikalt ei ole, siis null. */
  function ajad(P, tunde) {
    const t = nyyd(), L = P.filter(([a]) => a + VEERAND > t), n = tunde * 4; if (L.length < n) return null;
    let s = L.slice(0, n).reduce((a, r) => a + r[1], 0), hea = [s, 0], halb = [s, 0]; for (let i = n; i < L.length; i++) { s += L[i][1] - L[i - n][1]; if (s < hea[0] - 1e-6) hea = [s, i - n + 1]; if (s > halb[0] + 1e-6) halb = [s, i - n + 1]; }
    const o = ([s, i]) => ({ a: L[i][0], l: L[i][0] + tunde * 3600, h: s / n, s }); return { hea: o(hea), halb: o(halb) };
  }
  const aeg = o => `${paevaNimi(kuup(o.a))} ${kellaaeg(o.a)}–${kellaaeg(o.l)}`;
  return { KM, VEERAND, kellaaeg, kuup, nyyd, kesk, vahe, tana, paevaNimi, arv, read, praegune, tavaline, tase, ajad, aeg };
})();
