// Foto ja maapind ilma metsata kõrvuti. Maapinna kaart on eesti ristkoordinaatides, brauser pöörab selle ise õigesse kohta.
const KOHAD = [
  ['Ilumetsa kraater', 27.4030, 57.9600, 16.2, 'Põrguhaud. Meteoriidi löödud auk, umbes 80 meetrit lai. Fotol on näha ainult mets.'],
  ['Kaali kraater', 22.6694, 58.3728, 16, 'Eesti kuulsaim meteoriidikraater, umbes 110 meetrit lai. Valli on maapinnal näha palju paremini kui fotol.'],
  ['Varbola linnus', 24.5089, 59.0394, 15.6, 'Üks Eesti suurimaid muinaslinnuseid. Ringvall on puude vahelt selgelt näha.'],
  ['Vastseliina linnus', 27.3608, 57.7304, 16, 'Keskaegse piiskopilinnuse varemed jõeoru kohal.'],
  ['Kütiorg', 27.1550, 57.7830, 14, 'Järskude nõlvadega ürgorg Haanja kõrgustiku serval.'],
  ['Voorepalu künkad', 26.8700, 58.1450, 14.2, 'Künkad ja vallid, mis jäid maha, kui mandrijää sulas.'],
  ['Peipsi liivavallid', 27.1560, 58.9775, 15, 'Järve põhjakaldal on metsa all pikad liivavallid, üksteise järel nagu lained.'],
  ['Suur Munamägi', 27.0593, 57.7143, 14.6, 'Eesti kõrgeim mägi ja tema naabrid.'],
  ['Aidu karjäär', 27.1000, 59.3300, 13.6, 'Põlevkivi kaevandamisest jäänud vallid ja kanalid.'],
];
let m, r, siin, nool, oma = false, osa = .5, kirjuta = () => {};
const hash = () => { if (oma) ajalukku('#' + encodeURIComponent([siin.t, Math.round(siin.x), Math.round(siin.y)].join('|'))); };

/* Maapinna paanid: ameti 256 px paanidest joonistatakse kaardi jaoks pööratud 512 px paan */
const X0 = 40500, Y0 = 5993000, KULG = devicePixelRatio > 1.2 ? 768 : 512, varamu = new Map();
const ametiPaan = (z, i, j) => {
  const k = `${z}/${i}/${j}`; let p = varamu.get(k); if (p) return p;
  p = fetch(`https://tiles.maaamet.ee/tm/tms/1.0.0/vreljeef@LEST/${k}.jpg`, { signal: AbortSignal.timeout(20000) }).then(v => { if (!v.ok) throw Error(v.status); return v.blob(); }).then(createImageBitmap);
  varamu.set(k, p); p.catch(() => varamu.delete(k)); if (varamu.size > 240) varamu.delete(varamu.keys().next().value); return p;
};
const laius = (y, z) => Math.atan(Math.sinh(Math.PI * (1 - 2 * y / 2 ** z))) * 180 / Math.PI, pikkus = (x, z) => x / 2 ** z * 360 - 180;
async function maaPaan({ url }, { signal }) {
  const [z, x, y] = url.split('://')[1].split('/').map(Number), [nw, ne, sw, se] = [[0, 0], [1, 0], [0, 1], [1, 1]].map(([a, b]) => LEST.xy(pikkus(x + a, z), laius(y + b, z)));
  // Paani külje suund ja pikkus ristkoordinaatides, ühe piksli kohta
  const ex = [0, 1].map(i => (ne[i] - nw[i] + se[i] - sw[i]) / 2 / KULG), ey = [0, 1].map(i => (sw[i] - nw[i] + se[i] - ne[i]) / 2 / KULG), o = [0, 1].map(i => (nw[i] + ne[i] + sw[i] + se[i]) / 4 - (ex[i] + ey[i]) * KULG / 2);
  const D = ex[0] * ey[1] - ey[0] * ex[1], A = ey[1] / D, B = -ey[0] / D, C = -ex[1] / D, E = ex[0] / D; // pöördteisendus: koordinaat → piksel
  const tase = Math.max(0, Math.min(13, Math.ceil(Math.log2(4000 / Math.hypot(...ex)) - .35))), s = 4000 / 2 ** tase, L = s * 256, xs = [nw, ne, sw, se].map(p => p[0]), ys = [nw, ne, sw, se].map(p => p[1]);
  const T = []; for (let i = Math.floor((Math.min(...xs) - X0) / L); i <= (Math.max(...xs) - X0) / L; i++) for (let j = Math.floor((Math.min(...ys) - Y0) / L); j <= (Math.max(...ys) - Y0) / L; j++) if (i >= 0 && j >= 0) T.push([i, j]);
  const P = await Promise.all(T.map(([i, j]) => ametiPaan(tase, i, j).catch(() => null))); signal?.throwIfAborted(); if (T.length && P.every(p => !p)) throw Error('maapind');
  const c = document.createElement('canvas'); c.width = c.height = KULG; const g = c.getContext('2d'); g.imageSmoothingQuality = 'high';
  T.forEach(([i, j], n) => { if (!P[n]) return; const u = X0 + i * L - o[0], v = Y0 + (j + 1) * L - o[1]; g.setTransform(A * s, C * s, -B * s, -E * s, A * u + B * v, C * u + E * v); g.drawImage(P[n], 0, 0, 256.7, 256.7); }); // natuke üle serva, et vahele joont ei jääks
  return { data: await createImageBitmap(c) };
}

/* Vahejoon: vasakul foto, paremal maapind */
const vaba = () => lai.matches ? [leht.getBoundingClientRect().right + 12, innerWidth] : [0, innerWidth];
function vahe(uus = osa) {
  const [a, b] = vaba(), v = 34 / (b - a); osa = Math.max(v, Math.min(1 - v, uus)); const x = a + (b - a) * osa; document.documentElement.style.setProperty('--x', x.toFixed(1) + 'px');
  $('kardin').setAttribute('aria-valuenow', Math.round(osa * 100));
}
function lohista() {
  const k = $('kardin'); let nihe = null, kaib;
  k.addEventListener('pointerdown', e => { if (e.button) return; cancelAnimationFrame(kaib); nihe = e.clientX - k.getBoundingClientRect().left - k.offsetWidth / 2; k.setPointerCapture(e.pointerId); k.classList.add('lohistab'); });
  k.addEventListener('pointermove', e => { if (nihe === null) return; const [a, b] = vaba(); vahe((e.clientX - nihe - a) / (b - a)); });
  const lahti = () => { nihe = null; k.classList.remove('lohistab'); }; k.addEventListener('pointerup', lahti); k.addEventListener('pointercancel', lahti);
  k.addEventListener('keydown', e => { const s = { ArrowRight: .05, ArrowUp: .05, ArrowLeft: -.05, ArrowDown: -.05, Home: -1, End: 1 }[e.key]; if (s) { e.preventDefault(); cancelAnimationFrame(kaib); vahe(osa + s); } });
  addEventListener('resize', () => vahe()); new ResizeObserver(() => vahe()).observe(leht);
  // Avamisel tõmbub mets eest ära, et oleks kohe aru saada, mida joon teeb
  return () => { if (rahulik.matches || nihe !== null) return vahe(.37); const t0 = performance.now(), samm = t => { const f = Math.min(1, (t - t0) / 1300), e = 1 - (1 - f) ** 3; vahe(.97 - .6 * e); if (f < 1) kaib = requestAnimationFrame(samm); }; samm(t0); };
}

/** Lõige läänest itta: kui kõrge on maapind selles kohas ja selle ümber. Väikese kraatri juures on lõige lühem, muidu jääks auk nägemata. */
let loigeNr = 0, loigeKoht, ootaja; function loige(k) {
  const v = Math.round(k.x) + ',' + Math.round(k.y); if (v === loigeKoht) return; loigeKoht = v; const nr = ++loigeNr, e = $('loige'), n = 200, kylg = k.suum ? Math.round(Math.max(400, Math.min(2400, 400 * 2 ** (16.2 - k.suum))) / 200) * 200 : 1000; ootaja?.disconnect();
  const kast = p => `<h2>Lõige läbi selle koha</h2><div class="rohk">${p}</div>`; e.innerHTML = kast('<p>Laen kõrgusi …</p>');
  ootaja = kuiPaistab(e, async () => {
    let V; try { V = await korgusvork(...LEST.ll(k.x, k.y), kylg, n); } catch { if (nr === loigeNr) { e.innerHTML = ''; loigeKoht = null; } return; } if (nr !== loigeNr) return;
    const H = Array.from({ length: n }, (_, i) => (V.H[(n / 2 - 1) * n + i] + V.H[n / 2 * n + i]) / 2), siin = (H[n / 2 - 1] + H[n / 2]) / 2, a = Math.min(...H), b = Math.max(...H), vahe = Math.max(b - a, 6), alus = (a + b - vahe) / 2 - vahe * .14, W = 380, K = 104, Y = h => K - (h - alus) / (vahe * 1.34) * K, tee = H.map((h, i) => (i / (n - 1) * W).toFixed(1) + ' ' + Y(h).toFixed(1)).join('L');
    e.innerHTML = kast(`<p>${siin < .3 ? 'Siin on vesi või merega ühel kõrgusel maa.' : `Maapind on siin umbes <b>${nf(siin)} m</b> merepinnast kõrgemal.`} ${b - a < 2 ? 'Ümbrus on peaaegu tasane.' : `Lõike kõrgeim koht on ${nf(Math.max(0, b))} m ja madalaim ${nf(Math.max(0, a))} m merepinnast.`}</p><div class="joonis" role="img" aria-label="Maapinna kõrguste joon läänest itta"><svg viewBox="0 0 ${W} ${K}" preserveAspectRatio="none" aria-hidden="true"><path class="maa" d="M0 ${K}L${tee}L${W} ${K}Z"/><path class="serv" d="M${tee}"/></svg><s class="kodu" style="top:${(Y(siin) / K * 100).toFixed(1)}%"></s><u hidden></u><output hidden></output></div><p class="teljed"><span>${kylg / 2} m läänes</span><span>${kylg / 2} m idas</span></p><p class="mut">Kõrgusvahed on joonisel suuremaks venitatud.</p>`);
    joonisel(e.querySelector('.joonis'), n, i => `${nf(Math.max(0, H[i]), b - a < 12 ? 1 : 0)} m`);
  });
}
function koht2(k, { suum = 15.6, lend = true } = {}) {
  siin = k; if (oma) $('info').innerHTML = ''; $('pealkiri').textContent = oma ? k.t : 'Mis on puude all peidus?'; $('alapealkiri').textContent = oma ? k.lugu || 'Vasakul foto, paremal maapind ilma metsata.' : 'Lohista joont: ühel pool on foto, teisel maapind ilma metsata.';
  $('lugu').hidden = !k.lugu || oma; $('lugu').innerHTML = k.lugu ? `<b>${esc(k.t)}</b> ${esc(k.lugu)}` : ''; hash(); loige(k); $('lingid').innerHTML = siia(k, ['vanad', 'fotod', 'parand', 'loomad']);
  if (!m) return; nool?.remove(); nool = k.lugu ? null : mark(m, k.x, k.y, { ikoon: 'kodu', varv: '#f2701c', nimi: k.t, valitud: true }); // näidiskohas jääks märk just selle ette, mida vaadata
  if (lend) lenda(m, k.x, k.y, k.suum || Math.max(suum, Math.min(17, m.getZoom())));
}
const naide = ([t, lon, lat, suum, lugu]) => { const [x, y] = LEST.xy(lon, lat); return { t, x, y, suum, lugu }; };

(async () => {
  const intro = lohista(); vahe(.5);
  $('naited').innerHTML = KOHAD.map((k, i) => `<button type="button" data-i="${i}">${k[0]}</button>`).join('');
  $('naited').onclick = e => { const k = KOHAD[e.target.dataset.i]; if (k) { kirjuta(k[0]); leheKoht(0); oma = true; koht2(naide(k)); document.querySelector('.sisu').scrollTop = 0; } };
  kirjuta = otsing($('otsi'), $('vasted'), aadressid, k => { oma = true; leheKoht(0); koht2(k); }, () => { oma = false; koht2(naide(KOHAD[0])); });
  const siit = (lon, lat) => kaardilt(lon, lat, k => { kirjuta(k.t); oma = true; leheKoht(0); koht2(k); });
  const algus = decodeURIComponent(location.hash.slice(1)).split('|');
  if (+algus[1] && +algus[2]) { oma = true; siin = KOHAD.map(naide).find(k => k.t === algus[0]) || { t: algus[0] || 'Koht kaardil', x: +algus[1], y: +algus[2] }; kirjuta(siin.t); } else { siin = naide(KOHAD[0]); meenuta(k => { oma = true; siin = k; kirjuta(k.t); }); }
  koht2(siin); leheKoht(oma ? 0 : 1);
  m = await avaKaart({ asukoht: siit, keskel: LEST.ll(siin.x, siin.y), suum: siin.suum || 15.6 }); m.setMinZoom(8);
  const nimed = m.getStyle().layers.filter(l => l.type === 'symbol');
  m.addSource('foto', { type: 'raster', scheme: 'tms', tileSize: 256, maxzoom: 18, bounds: [21, 57.4, 28.4, 59.9], tiles: ['https://tiles.maaamet.ee/tm/tms/1.0.0/foto@GMC/{z}/{x}/{y}.jpg'] });
  m.addLayer({ id: 'foto', type: 'raster', source: 'foto' }, nimed[0].id);
  legend(m, [['punkt', '#7fae5c', 'Madalam maa'], ['punkt', '#ece88a', 'Kõrgem maa'], ['punkt', '#c98a52', 'Kõige kõrgem maa'], ['punkt', '#a9d6f5', 'Vesi']]);
  m.jumpTo({ center: LEST.ll(siin.x, siin.y), zoom: siin.suum || 15.6, padding: varu(20) }); koht2(siin, { lend: false });
  m.on('click', e => siit(e.lngLat.lng, e.lngLat.lat));
  // Teine kaart on esimese peal ja käib temaga kaasas; näha on ainult joonest paremale jääv osa
  maplibregl.addProtocol('maapind', maaPaan); const st = m.getStyle(), d = document.createElement('div'); d.className = 'maa'; m.getCanvas().after(d); let katki = false;
  delete st.sources.foto; const allikas2 = maxzoom => ({ type: 'raster', tileSize: 512, minzoom: 7, maxzoom, bounds: [21, 57.4, 28.4, 59.9], tiles: ['maapind://{z}/{x}/{y}'] });
  Object.assign(st.sources, { jame: allikas2(12), maa: allikas2(16) }); // jäme pilt tuleb kohe, täpne selle peale
  st.layers = [{ id: 'taust', type: 'background', paint: { 'background-color': '#d8e0cf' } }, ...['jame', 'maa'].map(id => ({ id, type: 'raster', source: id, paint: { 'raster-contrast': .12, 'raster-fade-duration': 150 } })), ...nimed];
  const seis = () => ({ center: m.getCenter(), zoom: m.getZoom(), padding: m.getPadding() });
  r = new maplibregl.Map({ container: d, style: st, interactive: false, attributionControl: false, maxBounds: null, minZoom: 5, maxZoom: 18, pixelRatio: Math.min(devicePixelRatio, 2), ...seis() }); r.jumpTo(seis());
  m.on('move', () => r.jumpTo(seis())); m.on('resize', () => { r.resize(); r.jumpTo(seis()); });
  r.on('dataloading', () => $('kardin').classList.add('laeb')); r.on('idle', () => $('kardin').classList.remove('laeb'));
  r.on('error', e => { if (e.error?.message === 'maapind' && !katki) { katki = true; teade('Maa- ja Ruumiameti kaart praegu ei vasta. Proovi varsti uuesti.'); } });
  r.once('idle', () => { document.body.classList.add('valmis'); intro(); });
})();
