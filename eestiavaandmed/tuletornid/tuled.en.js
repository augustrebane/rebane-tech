// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Tuletornid öösel: iga tule päris rütm, värvid ja see, kui kaugele ta paistab (tuled.json, tooriistad/avaandmed/taiendused.py)
const TULI = ['#fff0c2', '#ff5346', '#3fe38f', '#ffc53a', '#5aa9ff'], TULENIMI = ['white', 'red', 'green', 'yellow', 'blue'], MIIL = 1852;
let TULED = { k: {}, muu: [] }, oine = false;
const tuleAndmed = r => TULED.k[`${r[X]}.${r[Y]}`], periood = p => p.reduce((a, b) => a + b, 0);
/** Heledus 0…1 hetkel `t` (sekundites); tuli süttib kiiresti ja kustub natuke aeglasemalt. */
function heledus(p, t) { if (!p.length) return 1; const T = periood(p); let s = ((t % T) + T) % T; for (let i = 0; i < p.length; i += 2) { if (s < p[i]) return Math.min(1, s / .07 + .15); s -= p[i]; if (s < (p[i + 1] || 0)) return Math.max(0, 1 - s / .28); s -= p[i + 1] || 0; } return 0; }
const sek = n => `${nf(n, Number.isInteger(n) ? 0 : 1)} ${n === 1 ? 'second' : 'seconds'}`;
/** Rütm tavalises keeles. */
function rytmTekst(p) { if (!p.length) return 'it shines all the time'; const T = periood(p), n = p.length / 2, on = p.filter((_, i) => i % 2 === 0).reduce((a, b) => a + b, 0); return T === 1 ? 'it flashes once a second' : n === 1 && on === T / 2 ? `it lights up every ${sek(T)} and is dark half the time` : on > T / 2 ? `${n === 1 ? 'it goes dark briefly' : `it goes dark ${n} times`} every ${sek(T)}` : `${n} ${n === 1 ? 'flash' : 'flashes'} every ${sek(T)}`; }
Object.assign(LEHT, {
  enne: async () => { try { TULED = await hangi('tuled.json'); } catch (e) { console.warn(e.message); } },
  koht: (vana => (r, d) => {
    const a = tuleAndmed(r), h = vana(r, d); if (!a) return h; const [p, S] = a, M = Math.max(...S.map(s => s[3])), V = [...new Set(S.map(s => s[0]))].sort();
    return `<div class="tuleriba"><canvas class="tuleke" width="88" height="88" data-r="${r[X]}.${r[Y]}" aria-hidden="true"></canvas><p><b>At night: ${rytmTekst(p)}</b><small>The light is ${V.map(v => TULENIMI[v]).join(', ').replace(/, ([^,]*)$/, ' and $1')} and can be seen from ${nf(M * MIIL / 1000, 0)} km away.${V.length > 1 ? ' The colour tells a ship which side of the safe route it is on.' : ''}</small></p></div>` + h;
  })(LEHT.koht),
});
(() => {
  const nupp = $('oonupp'), jutt = $('oojutt'); let C, c, kaader = 0, legendVana = ''; const vanad = new Map(); const AEG = new Map(), faas = v => { if (!AEG.has(v)) AEG.set(v, (Math.sin(v * 12.9898) * 43758.5453 % 1 + 1) % 1 * 20); return AEG.get(v); };
  const pilt = TULI.map(v => { const q = document.createElement('canvas'); q.width = q.height = 256; const g = q.getContext('2d'), r = g.createRadialGradient(128, 128, 0, 128, 128, 128), [a, b, d] = [1, 3, 5].map(i => parseInt(v.slice(i, i + 2), 16)); for (const [k, h] of [[0, 1], [.03, .9], [.1, .6], [.4, .34], [.88, .2], [.97, .14], [1, 0]]) r.addColorStop(k, `rgba(${a},${b},${d},${h})`); g.fillStyle = r; g.fillRect(0, 0, 256, 256); return q; });
  /** Üks tuli: värvilised sektorid õiges suunas ja hele täpp keskel. Suunad on andmetes mere poolt vaadates. */
  function tuli(g, x, y, [p, S], t, R, tapp) {
    const h = rahulik.matches ? .8 : heledus(p, t); if (h < .02) return; g.globalCompositeOperation = 'lighter';
    for (const [v, a, b, M] of S) { const r = R(M); if (r < 2) continue; g.globalAlpha = h * .9; if (Math.abs(b - a) >= 359.5) g.drawImage(pilt[v], x - r, y - r, r * 2, r * 2); else { const k = Math.PI / 180; g.save(); g.beginPath(); g.moveTo(x, y); g.arc(x, y, r, (a + 90) * k, ((b < a ? b + 360 : b) + 90) * k); g.clip(); g.drawImage(pilt[v], x - r, y - r, r * 2, r * 2); g.restore(); } }
    g.globalAlpha = h; g.drawImage(pilt[S[0][0]], x - tapp * 3, y - tapp * 3, tapp * 6, tapp * 6); g.globalCompositeOperation = 'source-over'; g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y, tapp * .55, 0, 7); g.fill(); g.globalAlpha = 1;
  }
  function samm(nyyd) {
    kaader = 0; const t = nyyd / 1000, W = C.clientWidth, H = C.clientHeight, D = Math.min(2, devicePixelRatio || 1), z = m.getZoom(); if (C.width !== Math.round(W * D)) { C.width = Math.round(W * D); C.height = Math.round(H * D); } c.setTransform(D, 0, 0, D, 0, 0); c.clearRect(0, 0, W, H); c.globalAlpha = 1; c.fillStyle = 'rgba(255,255,255,.3)';
    const meeter = 512 * 2 ** z / (40075016.7 * Math.cos(58.8 * Math.PI / 180)), paik = (x, y) => m.project(LEST.ll(x, y)), sees = (q, r) => q.x > -r && q.y > -r && q.x < W + r && q.y < H + r, R = M => M * MIIL * meeter;
    TULED.muu.forEach(([x, y, p, S], i) => { const q = paik(x, y); if (sees(q, R(6))) tuli(c, q.x, q.y, [p, S], t + faas(i + 1), R, Math.max(1.3, Math.min(3.4, z * .2))); });
    K.forEach((r, i) => { const a = tuleAndmed(r); if (!a) return; const q = paik(r[X], r[Y]); if (sees(q, R(26))) tuli(c, q.x, q.y, a, t + faas(i + 500), R, Math.max(2.4, Math.min(6, z * .42))); });
    if (oine && !rahulik.matches) kaader = requestAnimationFrame(samm);
  }
  /** Kaardi nimed on öösel heledad ja päeval tumedad. */
  function nimed(on) { if (on) { for (const l of m.getStyle().layers) if (l.type === 'symbol' && l.layout?.['text-field'] && !vanad.has(l.id)) { vanad.set(l.id, [m.getPaintProperty(l.id, 'text-color'), m.getPaintProperty(l.id, 'text-halo-color')]); m.setPaintProperty(l.id, 'text-color', '#dfe6fb'); m.setPaintProperty(l.id, 'text-halo-color', '#070b22'); } } else { for (const [i, [a, b]] of vanad) { m.setPaintProperty(i, 'text-color', a); m.setPaintProperty(i, 'text-halo-color', b); } vanad.clear(); } }
  function lyliti(on) {
    oine = on; nupp.setAttribute('aria-pressed', on); nupp.lastChild.textContent = on ? 'Back to daytime' : 'Show the lights at night'; jutt.hidden = !on; document.body.classList.toggle('oine', on); ajalugu.varsti(); if (!m?.getLayer('kohad')) return;
    if (!m.getLayer('oo-kate')) { m.addLayer({ id: 'oo-kate', type: 'background', paint: { 'background-color': '#060a20', 'background-opacity': 0, 'background-opacity-transition': { duration: rahulik.matches ? 0 : 900 } } }, nimedeAlla(m)); for (const k of ['water_name_point_label', 'water_name_line_label']) if (m.getLayer(k)) m.moveLayer(k, nimedeAlla(m)); C = document.createElement('canvas'); C.className = 'tuled'; c = C.getContext('2d'); m.getCanvas().after(C); m.on('move', () => { if (oine && !kaader) kaader = requestAnimationFrame(samm); }); }
    requestAnimationFrame(() => m.setPaintProperty('oo-kate', 'background-opacity', on ? .86 : 0)); for (const [k, O] of [['kohad', ['circle-opacity', 'circle-stroke-opacity']], ['kohad-pilt', ['icon-opacity']]]) if (m.getLayer(k)) for (const o of O) m.setPaintProperty(k, o, on ? .12 : 1); nimed(on); if (legendike) { if (on) { legendVana ||= legendike.lastChild.innerHTML; legend(m, [['punkt', TULI[0], 'White light'], ['punkt', TULI[1], 'Red light'], ['punkt', TULI[2], 'Green light'], ['punkt', TULI[3], 'Yellow light']]); } else if (legendVana) { legendike.lastChild.innerHTML = legendVana; legendVana = ''; } } C.classList.toggle('sees', on); cancelAnimationFrame(kaader); kaader = 0; if (on) kaader = requestAnimationFrame(samm); else c.clearRect(0, 0, C.width, C.height);
  }
  nupp.onclick = () => { lyliti(!oine); if (oine && !lai.matches) leheKoht(0); if (oine && valitud === null && m) m.fitBounds([[20.9, 57.6], [28, 60]], { padding: varu(0), duration: rahulik.matches ? 0 : 1200 }); };
  ajalugu.lisa.oo = [() => oine ? 1 : '', v => lyliti(!!v)];
  const oota = setInterval(() => { if (!m?.getLayer('kohad') || !K.length) return; clearInterval(oota); if (oine) lyliti(true); m.on('idle', () => { if (oine) nimed(true); }); }, 200);
  // väike lamp koha lehel vilgub samas rütmis
  (function lamp(nyyd) { const L = document.querySelector('.tuleke'); if (L) { const a = TULED.k[L.dataset.r], g = L.getContext('2d'); g.clearRect(0, 0, 88, 88); g.fillStyle = '#0a1030'; g.beginPath(); g.arc(44, 44, 43, 0, 7); g.fill(); if (a) { const n = a[1].length, v = [...new Set(a[1].map(s => s[0]))], T = Math.max(3, periood(a[0])), s = v[Math.floor((nyyd || 0) / 1000 / T) % v.length]; g.save(); g.beginPath(); g.arc(44, 44, 43, 0, 7); g.clip(); if (n) tuli(g, 44, 44, [a[0], [[s, 0, 360, 1]]], (nyyd || 0) / 1000, () => 62, 8); g.restore(); } } requestAnimationFrame(lamp); })(0);
})();
