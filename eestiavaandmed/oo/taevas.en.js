// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Lehtede „Öötaeva pimedus" ja „Virmalised" ühine osa: kuu, pime aeg ja pilved (Open-Meteo)
const TUND = 36e5, AJAVOOND = 'Europe/Tallinn';
Object.assign(IKOON, {
  taht: '<path d="M12 2l2.800 6.600 7.200.600-5.500 4.700 1.700 7L12 17.200 5.800 20.900l1.700-7L2 9.200l7.200-.600z"/>', kuu: '<path d="M14.500 2.500A9.500 9.500 0 1 0 21.500 15 8 8 0 0 1 14.500 2.500z"/>',
  pilv: '<path d="M7 19a5 5 0 0 1-.500-9.970A6 6 0 0 1 18 10.500 4.300 4.300 0 0 1 18 19z"/>', virmaline: '<path d="M3 4c2 0 2 2 4 2s2-3 4.500-3S14 6 16.500 6 19 4 21 4v9c-1.500 0-1.500 3-3 3s-1.500-2-3-2-1.500 4-3 4-1.500-3-3-3-1.500 2-3 2-1.500-3-3-3zM3 20h18v2H3z"/>',
});
const kellVorm = new Intl.DateTimeFormat('en-GB', { timeZone: AJAVOOND, hour: 'numeric', minute: '2-digit', hourCycle: 'h23' }), paevVorm = new Intl.DateTimeFormat('en-GB', { timeZone: AJAVOOND, day: 'numeric', month: 'long' }), nadalVorm = new Intl.DateTimeFormat('en-GB', { timeZone: AJAVOOND, weekday: 'long' });
const osad = t => { const o = Object.fromEntries(kellVorm.formatToParts(t).map(p => [p.type, p.value])); return [+o.hour, +o.minute]; };
/** Kellaaeg Eesti järgi: „23" või „23.05". */
const kell = t => { const [h, m] = osad(Math.round(t / 6e4) * 6e4); return `${h}:${String(m).padStart(2, '0')}`; }, taistund = t => osad(Math.round(t / TUND) * TUND)[0] + ':00';
const paev = t => paevVorm.format(t), nadalapaev = t => nadalVorm.format(t);

/** Kuu kõrgus ja suund kraadides, valgustatud osa 0–1 ja kas kuu kasvab. Astronomical Almanaci lühivalem, viga alla poole kraadi. */
function kuu(aeg, la, lo) {
  const R = Math.PI / 180, T = (aeg - Date.UTC(2000, 0, 1, 12)) / 864e5 / 36525, s = (a, b) => Math.sin((a + b * T) * R), c = (a, b) => Math.cos((a + b * T) * R);
  const L = (218.32 + 481267.881 * T + 6.29 * s(135, 477198.87) - 1.27 * s(259.3, -413335.36) + .66 * s(235.7, 890534.22) + .21 * s(269.9, 954397.74) - .19 * s(357.5, 35999.05) - .11 * s(186.5, 966404.03)) * R, B = (5.13 * s(93.3, 483202.02) + .28 * s(228.2, 960400.89) - .28 * s(318.3, 6003.15) - .17 * s(217.6, -407332.21)) * R, par = .9508 + .0518 * c(135, 477198.87);
  const e = 23.439 * R, d = Math.asin(Math.sin(B) * Math.cos(e) + Math.cos(B) * Math.sin(e) * Math.sin(L)), ra = Math.atan2(Math.sin(L) * Math.cos(e) - Math.tan(B) * Math.sin(e), Math.cos(L)), H = tahetund(aeg, lo) * R - ra; la *= R;
  const h = Math.asin(Math.sin(la) * Math.sin(d) + Math.cos(la) * Math.cos(d) * Math.cos(H)), n = T * 36525, g = (357.528 + .9856003 * n) * R, S = (280.46 + .9856474 * n + 1.915 * Math.sin(g) + .02 * Math.sin(2 * g)) * R;
  return { korgus: h / R - par * Math.cos(h), suund: (Math.atan2(-Math.sin(H), Math.tan(d) * Math.cos(la) - Math.sin(la) * Math.cos(H)) / R + 360) % 360, osa: (1 - Math.cos(B) * Math.cos(L - S)) / 2, kasvab: Math.sin(L - S) > 0 };
}
/** Kohalik täheaeg kraadides. */
const tahetund = (aeg, lo) => (((18.697374558 + 24.06570982441908 * (aeg - Date.UTC(2000, 0, 1, 12)) / 864e5) * 15 + lo) % 360 + 360) % 360;
const kuuNimi = k => k.osa > .97 ? 'full moon' : k.osa < .03 ? 'new moon' : k.osa > .56 ? (k.kasvab ? 'almost full, waxing moon' : 'waning moon, still large') : k.osa > .44 ? 'poolkuu' : k.kasvab ? 'thin waxing crescent' : 'thin waning crescent';

/** Lähim öö alates ajast `t`, kui päike on allpool kõrgust `piir`: { algus, lopp }. Kui 24 tunni jooksul nii pimedaks ei lähe, siis null. */
function pimeAeg(t, la, lo, piir) {
  const f = x => paike(x, la, lo).korgus - piir, S = 6e5, ots = (a, b) => { const m = f(a) < 0; for (let i = 0; i < 12; i++) { const c = (a + b) / 2; if (f(c) < 0 === m) a = c; else b = c; } return b; }; let algus = null;
  if (f(t) < 0) { algus = t; while (f(algus - S) < 0) algus -= S; algus = ots(algus, algus - S); } else for (let x = t; x < t + 24 * TUND; x += S) if (f(x + S) < 0) { algus = ots(x, x + S); break; }
  if (algus === null) return null; let l = Math.max(algus, t); while (f(l + S) < 0) l += S; return { algus, lopp: ots(l, l + S) };
}
/** Järgmine kuupäev, mil läheb jälle pimedaks (suvel). */
const pimedusTuleb = (t, la, lo, piir) => { for (let i = 0; i < 200; i++) { const p = pimeAeg(t + i * 864e5, la, lo, piir); if (p && p.lopp - p.algus > TUND) return p; } return null; };
/** Päikese tõus ja loojang ümber keskpäeva `t`: serv on silmapiiril (−0,833°). */
const paevOn = (t, la, lo) => { const a = pimeAeg(t - 864e5, la, lo, -.833), b = pimeAeg(t, la, lo, -.833); return a && b ? { tous: a.lopp, loojang: b.algus, pikkus: b.algus - a.lopp } : null; };
/** Kuu ülemine serv on silmapiiril, kui keskpunkt on selle kõrgusel (õhu murdumine .567 ja kuu raadius .266 kraadi). */
const KUUSERV = -.833;
/** Millal kuu ajavahemikus tõuseb ja loojub, mõne sekundi täpsusega: [{ t, touseb }]. */
const kuuMuutus = (a, b, la, lo) => { const M = [], f = t => kuu(t, la, lo).korgus > KUUSERV; for (let t = a; t < b; t += 6e5) { const touseb = f(t + 6e5); if (f(t) === touseb) continue; let x = t, y = t + 6e5; for (let i = 0; i < 7; i++) { const z = (x + y) / 2; if (f(z) === touseb) y = z; else x = z; } M.push({ t: y, touseb }); } return M; };

/** Pilvisus tundide kaupa kõigis punktides [[laius, pikkus]]: { t0, C: [[%…]…] }. Jääb vahekaardi mällu 45 minutiks. */
async function pilved(P) {
  const v = 'pilved|' + P.map(p => p.map(x => x.toFixed(2))).join(';'); try { const m = JSON.parse(sessionStorage.getItem(v)); if (m && Date.now() - m.aeg < 27e5) return m; } catch { /* salvestus keelatud */ }
  const r = await fetch('https://api.open-meteo.com/v1/forecast?' + new URLSearchParams({ latitude: P.map(p => p[0].toFixed(2)).join(), longitude: P.map(p => p[1].toFixed(2)).join(), hourly: 'cloud_cover', forecast_days: 5, timeformat: 'unixtime', timezone: 'GMT' }), { signal: AbortSignal.timeout(15000) }); if (!r.ok) throw Error('pilved ' + r.status);
  const D = [].concat(await r.json()), m = { aeg: Date.now(), t0: D[0].hourly.time[0] * 1000, C: D.map(d => d.hourly.cloud_cover) }; if (!m.t0 || m.C.length !== P.length) throw Error('pilved'); try { sessionStorage.setItem(v, JSON.stringify(m)); } catch { /* salvestus keelatud */ } return m;
}
/** Pilvisus punktis `i` ajal `t`, tundide vahel sujuvalt; väljaspool ennustust null. */
const pilvAjal = (W, i, t) => { if (!W) return null; const x = (t - W.t0) / TUND, a = Math.floor(x), C = W.C[i], p = C[a], q = C[a + 1] ?? p; return p == null || x < 0 ? null : p + (q - p) * (x - a); };
const pilvSona = c => c < 20 ? 'clear' : c < 45 ? 'almost clear' : c < 75 ? 'partly cloudy' : 'overcast';
/** Kaugus kilomeetrites kahe koha [pikkus, laius] vahel. */
const kmVahe = (a, b) => { const R = Math.PI / 180, x = Math.sin((b[1] - a[1]) * R / 2) ** 2 + Math.cos(a[1] * R) * Math.cos(b[1] * R) * Math.sin((b[0] - a[0]) * R / 2) ** 2; return 12742 * Math.asin(Math.sqrt(x)); };
