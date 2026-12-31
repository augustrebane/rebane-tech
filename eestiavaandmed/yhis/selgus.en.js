// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Kui hästi on taevast näha: linnade valgus (NASA satelliit) ja pilved (Open-Meteo). Kasutavad „Öötaeva pimedus“ (oo), „Virmalised“ ja „Tähistaevas“ (tahed)
/* Kuidas pimedus arvutatakse: 58 lumeta öö mediaan tulede kiirgusest (NASA Black Marble, 300–600 m ruut) → iga tule kuma levib kaugusega kahanedes kuni 300 km kaugusele (Duriscoe jt 2018, kaugussõltuvus tabelist 2)
 * → kui mitu korda on taevas seniidis loomulikust heledam. heledus.bin on 1 km ruudustik: bait = (log10(kordi) + 2,5) · 50. Linna keskel on viga suurim, sest satelliit ei näe tänavavalgusti all seisja pimestust. */
const HV = { x: 365500, y: 6370500, w: 380, h: 275 }, PIIRID = [10, 4, 1, .3, .1];
const KLASS = [['very bright', 'No Milky Way', 'Only the brighter stars are visible.', '#ffe2ae', '#241600'], ['bright', 'No Milky Way', 'The big constellations are visible.', '#f0a35c', '#241600'], ['dim', 'The Milky Way is barely there', 'You see it best in autumn, overhead.', '#a64f70', '#fff'], ['quite dark', 'The Milky Way is visible', 'The glow of towns shows above the horizon.', '#6a57b4', '#fff'], ['dark', 'The Milky Way is clearly visible', 'The glow of towns stays near the horizon.', '#3d3f9c', '#fff'], ['truly dark', 'The Milky Way is bright', 'The sky is full of stars.', '#1a2263', '#fff']];
let HEL; // heledus.bin, laeb leht
/** Mitu korda on taevas pea kohal loomulikust heledam (tehisvalgus jagatud loodusliku taustaga), ruutude vahel sujuvalt. */
function heledus(x, y) {
  const fx = Math.max(0, Math.min(HV.w - 1.001, (x - HV.x) / 1000)), fy = Math.max(0, Math.min(HV.h - 1.001, (y - HV.y) / 1000)), i = Math.floor(fx), j = Math.floor(fy), a = fx - i, b = fy - j, q = (p, r) => HEL[(j + r) * HV.w + i + p];
  return 10 ** (((q(0, 0) * (1 - a) + q(1, 0) * a) * (1 - b) + (q(0, 1) * (1 - a) + q(1, 1) * a) * b) / 50 - 2.5);
}
const klass = z => { const i = PIIRID.findIndex(p => z >= p); return i < 0 ? 5 : i; };
/** Nõrgim silmaga nähtav täht: taeva heledus tähesuurustes ruutsekundi kohta (loomulik 22,0) → piir Schaeferi valemiga. */
const piirsuurus = z => 7.93 - 5 * Math.log10(10 ** (4.316 - (22 - 2.5 * Math.log10(1 + z)) / 5) + 1);

/** Pilvisus ja nähtavus tundide kaupa kõigis punktides [[laius, pikkus]]: { t0, C: [[%…]…], N: [[meetrit…]…] }. Jääb vahekaardi mällu 45 minutiks. */
async function pilved(P) {
  const v = 'pilved2|' + P.map(p => p.map(x => x.toFixed(2))).join(';'); try { const m = JSON.parse(sessionStorage.getItem(v)); if (m && Date.now() - m.aeg < 27e5) return m; } catch { /* salvestus keelatud */ }
  const r = await fetch('https://api.open-meteo.com/v1/forecast?' + new URLSearchParams({ latitude: P.map(p => p[0].toFixed(2)).join(), longitude: P.map(p => p[1].toFixed(2)).join(), hourly: 'cloud_cover,visibility', past_days: 1, forecast_days: 5, timeformat: 'unixtime', timezone: 'GMT' }), { signal: AbortSignal.timeout(15000) }); if (!r.ok) throw Error('pilved ' + r.status);
  const D = [].concat(await r.json()), m = { aeg: Date.now(), t0: D[0].hourly.time[0] * 1000, C: D.map(d => d.hourly.cloud_cover), N: D.map(d => d.hourly.visibility ?? []) }; if (!m.t0 || m.C.length !== P.length) throw Error('pilved'); try { sessionStorage.setItem(v, JSON.stringify(m)); } catch { /* salvestus keelatud */ } return m;
}
/** Pilvisus punktis `i` ajal `t`, tundide vahel sujuvalt; väljaspool ennustust null. */
const pilvAjal = (W, i, t, M = W?.C) => { if (!W) return null; const x = (t - W.t0) / 36e5, a = Math.floor(x), C = M[i], p = C[a], q = C[a + 1] ?? p; return p == null || x < 0 ? null : p + (q - p) * (x - a); };
const pilvSona = c => c < 20 ? 'clear' : c < 45 ? 'almost clear' : c < 75 ? 'partly cloudy' : 'overcast';
