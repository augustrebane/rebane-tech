// Virmaliste andmed ja öö vastus. Kasutavad virmaliste leht ja avaandmete avaleht. Enne seda peavad olema oo/taevas.js, yhis/maastik.js ja mudel.js
let OVAAL, KP;
/* Andmed. Iga allikas võib eraldi puududa, vastus tehakse sellest, mis on */
const NOAA = 'https://services.swpc.noaa.gov/';
async function laeRiba(ovaaliga = true) {
  const [o, k] = await Promise.allSettled([ovaaliga ? hangi(NOAA + 'json/ovation_aurora_latest.json', 20000) : null, hangi(NOAA + 'products/noaa-planetary-k-index-forecast.json', 15000)]);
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
function ooded(lo, la, W0, mitu = 3) {
  const K = vaateKaal(lo, la), OOD = []; let t = Date.now(); ribad.clear();
  for (let i = 0; i < mitu; i++) {
    let D = pimeAeg(t, la, lo, -9); if (D && i === 0 && D.lopp - t < 27e5) D = pimeAeg(D.lopp + TUND, la, lo, -9);
    if (!D) { let k = Math.floor(t / TUND) * TUND, p = k; for (let x = k; x < k + 24 * TUND; x += TUND) if (paike(x, la, lo).korgus < paike(p, la, lo).korgus) p = x; D = { algus: p - 2 * TUND, lopp: p + 2 * TUND, valge: true }; }
    const a = Math.max(Math.floor(D.algus / TUND), i ? 0 : Math.floor(Date.now() / TUND)) * TUND, b = Math.ceil(D.lopp / TUND) * TUND, H = []; for (let x = a; x <= b; x += TUND) { const V = ribaAjal(x); H.push({ t: x, n: V ? nahtavus(V, K) : null, c: pilvAjal(W0, 0, x), p: paike(x, la, lo).korgus }); }
    const T = H.filter(h => h.n !== null); OOD.push({ D, a, b, H, pooleli: !i && D.algus < Date.now() && !D.valge, teada: T.length >= Math.min(H.length, 3), ...(T.length ? ooVastus(T) : { v: 0, n: 0 }) }); t = D.lopp + 2 * TUND;
  }
  return OOD;
}
