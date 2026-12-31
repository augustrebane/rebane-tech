// Eesti kosmosest: NASA GIBS-i päevased satelliidipildid (250 m piksel). Pilvisus on ette arvutatud (paevad.json) valevärvides paanilt, kus pilv ja lumi on eri värvi.
const KUUD = ['jaanuar', 'veebruar', 'märts', 'aprill', 'mai', 'juuni', 'juuli', 'august', 'september', 'oktoober', 'november', 'detsember'];
const SATID = { t: ['MODIS_Terra', 'Bands721', 'Terra'], a: ['MODIS_Aqua', 'Bands721', 'Aqua'], n: ['VIIRS_NOAA20', 'BandsM11-I2-I1', 'NOAA-20'] };
/* Käsitsi üle vaadatud päevad: kuupäev, satelliit, pealkiri, mis pildil näha on, soovi korral vaade */
const VALIK = [
  ['2026-02-25', 't', 'Jääväli Liivi lahel', 'Liivi lahel ujub suur jääväli, selle ümber on vaba vesi. Kogu Eesti on lumine.'],
  ['2011-02-24', 't', 'Jäätunud meri', 'Jää katab Liivi lahe ja Soome lahe. Saaremaa lääneranniku ääres on kitsas riba vaba vett.'],
  ['2014-07-25', 'a', 'Sinivetikad', 'Hiiumaast ja Saaremaast läänes keerlevad meres sinivetikad.', 21.9, 58.95, 6.7],
  ['2025-01-18', 'a', 'Pooleldi valge', 'Põhja-Eestis on lumi maas, Lõuna-Eestis mitte. Peipsi lääneservas on jää kõrval vaba vesi.'],
  ['2022-03-20', 'n', 'Saartel kevad, mandril talv', 'Saaremaa ja Hiiumaa on lumest vabad, mandril on lumi veel maas.'],
  ['2002-05-30', 't', 'Kevadroheline', 'Mai lõpuks on maa läinud roheliseks. Punakad laigud Pärnu ümber on rabad.'],
  ['2026-07-29', 't', 'Meri nagu peegel', 'Päike peegeldub vastu Liivi lahelt, Soome lahelt ja Peipsilt.'],
  ['2002-08-19', 'a', 'Küps vili', 'Kollased laigud on põllud. Pihkva järv on erkroheline.'],
  ['2005-11-02', 't', 'Lumi ainult kirdes', 'Kirde-Eesti on valge, mujal on maa veel paljas.'],
  ['2008-04-23', 'a', 'Pruun kevad', 'Lumi on läinud, aga põllud ja metsad pole veel roheliseks läinud.'],
  ['2015-10-28', 'a', 'Sügisvärvid', 'Oktoobri lõpus on maa pruunikaskollane. Rannikumeres on vesi heledam ja sogasem.'],
  ['2003-01-10', 'a', 'Jää juba jaanuaris', 'Liivi laht on jääs juba jaanuari alguses. Ranniku lähedal on jää sees pikk lõhe.'],
];
const PAEV = 864e5, ALGUS = Date.UTC(2000, 1, 24), SELGE = .1, nool = d => `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d < 0 ? 'M15 5l-7 7 7 7' : 'M9 5l7 7-7 7'}"/></svg>`;
const kuup = i => new Date(ALGUS + i * PAEV), iso = i => kuup(i).toISOString().slice(0, 10), nr = s => Math.round((Date.parse(s + 'T00:00Z') - ALGUS) / PAEV), sona = (i, aastaga = true) => { const d = kuup(i); return `${d.getUTCDate()}. ${KUUD[d.getUTCMonth()]}${aastaga ? ' ' + d.getUTCFullYear() : ''}`; };
const TANA = (() => { const d = new Date(); return Math.round((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - ALGUS) / PAEV); })();
let m, A = null, M = null, praegu = -1, sat = '', siin, nool1, riba, kirjuta = () => {}, puudutud = false, nimed = true, mangib = 0, pildiViga = false;

/* Pilvisus: 0…1, null = pilti ei ole, undefined = pole veel teada (päev on uuem kui andmefail) */
const uued = new Map(), tabel = (i, s) => { if (!A || i < 0) return undefined; if (i >= A.t.length) return uued.get(i + s); const c = A[s][i]; return c === '-' ? null : parseInt(c, 36) / 35; };
const auk = (i, s) => !!A?.auk[s].includes(i);
/** Selle päeva pildid: varasem (Terra) ja hilisem (NOAA-20 või selle puudumisel Aqua). */
const pildid = i => { const h = typeof tabel(i, 'n') === 'number' ? 'n' : 'a'; return ['t', h].filter(s => typeof tabel(i, s) === 'number'); };
const parim = i => pildid(i).sort((p, q) => tabel(i, p) + auk(i, p) - tabel(i, q) - auk(i, q))[0];
const pilves = i => { const s = parim(i); return s && tabel(i, s); };
const selge = i => { const s = parim(i); return !!s && tabel(i, s) < SELGE && !auk(i, s); };
const otsiSelge = (i, d) => { for (let k = i + d; k >= 0 && k <= TANA; k += d) if (selge(k)) return k; return -1; };
const lahim = i => { const a = otsiSelge(i, -1), b = otsiSelge(i, 1); return a < 0 ? b : b < 0 || i - a <= b - i ? a : b; };

/* Pildipaanid: tumedamaid toone on heledamaks tõstetud, muidu jääks suvine maa ja meri peaaegu mustaks. Heledad toonid (lumi, jää, pilv) jäävad samaks. */
const TOSTE = Uint8Array.from({ length: 256 }, (_, v) => { const x = v / 255; return Math.round(255 * Math.min(1, x + x * (1 - x) ** 2)); }), paanid = new Map(); let onnestus = 0, luhtus = 0, louend, loeb;
const lehekylg = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c.getContext('2d', { willReadFrequently: true }); };
/** Mõni brauser ei lase pildi piksleid lugeda ja annab vastu müra: siis jääb pilt heledamaks tegemata ja uuemate päevade pilvisus teadmata. */
const saabLugeda = () => { if (loeb === undefined) { const g = lehekylg(4, 4); g.fillStyle = '#123456'; g.fillRect(0, 0, 4, 4); const d = g.getImageData(0, 0, 4, 4).data; loeb = d.every((v, i) => Math.abs(v - [18, 52, 86, 255][i % 4]) < 3); } return loeb; };
const aadress = (s, mis, i, z, y, x) => `https://gibs-${'abc'[(x + y) % 3]}.earthdata.nasa.gov/wmts/epsg3857/best/${SATID[s][0]}_CorrectedReflectance_${mis}/default/${iso(i)}/GoogleMapsCompatible_Level9/${z}/${y}/${x}.jpg`;
maplibregl.addProtocol('gibs', async (q, katki) => {
  const [s, i, z, y, x] = q.url.slice(7).split('/'), k = q.url; let b = paanid.get(k);
  if (!b) { try { const r = await fetch(aadress(s, 'TrueColor', +i, z, +y, +x), { signal: katki.signal }); if (!r.ok) throw Error(r.status); b = await r.blob(); onnestus++; } catch (e) { if (e.name !== 'AbortError') luhtus++; throw e; } paanid.set(k, b); if (paanid.size > 500) paanid.delete(paanid.keys().next().value); }
  const pilt = await createImageBitmap(b); if (!saabLugeda()) return { data: pilt };
  louend ||= lehekylg(256, 256); louend.drawImage(pilt, 0, 0); pilt.close(); const d = louend.getImageData(0, 0, 256, 256), v = d.data; for (let n = 0; n < v.length; n += 4) { v[n] = TOSTE[v[n]]; v[n + 1] = TOSTE[v[n + 1]]; v[n + 2] = TOSTE[v[n + 2]]; } return { data: await createImageBitmap(d) };
});
let hoiab, peal, tulekul, laadimised = 0;
/** Uus pilt laeb nähtamatult vana kohale ja sulab siis peale. */
function kihiks(i, s) {
  const id = `p-${i}-${s}`; if (!m || peal === id && !tulekul || tulekul === id) return; if (tulekul) { eemalda(tulekul); tulekul = null; } if (peal === id) return;
  const oma = ++laadimised, t0 = performance.now(), saak = onnestus, viga0 = luhtus; tulekul = id; pildiViga = false; $('ajad').classList.add('laeb'); const ootab = setTimeout(() => { if (oma === laadimised) teade('Laen pilti …', 20000); }, 1500);
  eemalda(id); m.addSource(id, { type: 'raster', tiles: [`gibs://${s}/${i}/{z}/{y}/{x}`], tileSize: devicePixelRatio > 1.3 && !navigator.connection?.saveData ? 128 : 256, minzoom: 3, maxzoom: 9, bounds: [12, 54, 37, 63.5] });
  m.addLayer({ id, type: 'raster', source: id, paint: { 'raster-opacity': peal ? .002 : 0, 'raster-opacity-transition': { duration: rahulik.matches ? 0 : 750 }, 'raster-fade-duration': 0 } }, 'piir-vari');
  const vaata = () => {
    if (oma !== laadimised) { clearTimeout(ootab); return; } const aeg = performance.now() - t0; if (!(m.isSourceLoaded(id) && aeg > 120) && aeg < 15000) return void setTimeout(vaata, 60);
    clearTimeout(ootab); $('ajad').classList.remove('laeb'); if (/^Laen/.test($('kaarditeade').textContent)) vaikus(); tulekul = null;
    if (onnestus === saak && luhtus > viga0) { eemalda(id); pildiViga = true; return naita(); }
    const vana = peal; peal = id; m.setPaintProperty(id, 'raster-opacity', 1); clearTimeout(hoiab); hoiab = setTimeout(() => { for (const l of m.getStyle().layers) if (/^p-/.test(l.id) && l.id !== peal && l.id !== tulekul) eemalda(l.id); }, rahulik.matches ? 60 : 900); if (vana) mangiEdasi?.();
  }; vaata();
}
const eemalda = id => { if (m.getLayer(id)) m.removeLayer(id); if (m.getSource(id)) m.removeSource(id); };

/* Pilvisuse hindamine otse pildilt: uuemad päevad ja valitud koht. Sama reegel, millega on tehtud paevad.json */
const valed = new Map(), PX = (lo, la) => [((lo + 180) / 360 * 32) * 256, (1 - Math.asinh(Math.tan(la * Math.PI / 180)) / Math.PI) / 2 * 32 * 256];
const vale = (i, s, x) => { const k = [i, s, x].join(); if (!valed.has(k)) { valed.set(k, (async () => { if (!saabLugeda()) throw Error('loe'); const r = await fetch(aadress(s, SATID[s][1], i, 5, 9, x), { signal: AbortSignal.timeout(15000) }); if (r.status === 404) return null; if (!r.ok) throw Error(r.status); const g = lehekylg(256, 256); g.drawImage(await createImageBitmap(await r.blob()), 0, 0); return g.getImageData(0, 0, 256, 256).data; })()); valed.get(k).catch(() => valed.delete(k)); } return valed.get(k); };
const piksel = (d, n, soe) => { const [r, g, b] = [d[n], d[n + 1], d[n + 2]]; return r + g + b < 40 ? 0 : r > 95 && b > 100 || soe && b > 110 ? 2 : 1; }, soeAeg = i => { const t = iso(i).slice(5); return t >= '04-15' && t <= '11-01'; };
let mask; const maaMask = () => { if (!mask) { const g = lehekylg(256, 256); g.beginPath(); for (const R of M.geometry.coordinates) { R.forEach((q, n) => { const [x, y] = PX(...q); g[n ? 'lineTo' : 'moveTo'](x - 18 * 256, y - 9 * 256); }); g.closePath(); } g.fill(); const d = g.getImageData(0, 0, 256, 256).data; mask = []; for (let n = 0; n < 65536; n++) if (d[n * 4 + 3] > 200) mask.push(n * 4); } return mask; };
async function uuri(i) {
  await Promise.all(['t', 'n', 'a'].map(async s => { if (uued.has(i + s) || s === 't' && iso(i) > '2026-12-02') return; try { const d = await vale(i, s, 18); if (!d) return uued.set(i + s, null); const H = [0, 0, 0], soe = soeAeg(i); for (const n of maaMask()) H[piksel(d, n, soe)]++; uued.set(i + s, H[0] > .35 * mask.length ? null : H[2] / (H[1] + H[2])); } catch { /* jääb teadmata */ } }));
}
/** Kas valitud koha kohal oli pilv: umbes 7 km laiune ruut. */
async function kohaTaevas(i, s) { const [x, y] = PX(siin.lon, siin.lat), p = Math.floor(x / 256), d = await vale(i, s, p); if (!d) return null; const H = [0, 0, 0]; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) H[piksel(d, 4 * (Math.max(0, Math.min(255, Math.floor(y) - 9 * 256 + a)) * 256 + Math.max(0, Math.min(255, Math.floor(x) - p * 256 + b))), soeAeg(i))]++; return H[0] > 4 ? null : H[2] / (H[1] + H[2]); }

const ilmaks = c => c < SELGE ? 'Selge päev' : c < .25 ? 'Peaaegu selge' : c < .7 ? 'Vahelduva pilvisusega päev' : c < .95 ? 'Suurem osa Eestist on pilve all' : 'Kogu Eesti on pilve all';
const luhike = c => c < SELGE ? 'selge' : c < .35 ? 'veidi pilvi' : c < .7 ? 'poolpilves' : 'pilves';
const protsent = c => c < .01 ? 'Pilvi ei ole.' : `Pilved katavad umbes ${Math.max(1, Math.round(c * 100))}% Eestist.`;
const LOETAV = '<svg viewBox="0 0 24 24" aria-hidden="true">', ILM = [`${LOETAV}<circle cx="12" cy="12" r="5"/><path d="M11 1.500h2V5h-2zm0 17.500h2v3.500h-2zM1.500 11H5v2H1.500zM19 11h3.500v2H19zM4 5.400 5.400 4l2.500 2.500-1.400 1.400zm12.100 12.100 1.400-1.400L20 18.600 18.600 20zM4 18.600l2.500-2.500 1.400 1.400L5.400 20zM16.100 6.500 18.600 4 20 5.400l-2.500 2.500z"/></svg>`, `${LOETAV}<path d="M9 3.500a5 5 0 0 1 4.600 3A6 6 0 0 0 8 11.200 5 5 0 0 0 6.300 13 5 5 0 0 1 9 3.500z"/><path d="M8.500 21a4.200 4.200 0 0 1-.300-8.400 5.500 5.500 0 0 1 10.500 1A3.700 3.700 0 0 1 18.500 21z"/></svg>`, `${LOETAV}<path d="M7 19a5 5 0 0 1-.500-10A6 6 0 0 1 18 10.500 4.300 4.300 0 0 1 18 19z"/></svg>`], ilm = c => ILM[c < SELGE ? 0 : c < .7 ? 1 : 2];
const vaade = () => VALIK.find(v => v[0] === iso(praegu) && (!sat || v[1] === sat));
function naita() {
  const i = praegu, L = pildid(i), c = sat ? tabel(i, sat) : undefined, V = vaade(), teada = i < (A?.t.length ?? 0) || ['t', 'n', 'a'].some(s => uued.has(i + s)), tuleb = i >= (A?.t.length ?? 0) - 1; let pea, lause, k = -1;
  const pime = /-1[12]-|-01-/.test(iso(i)) && iso(i) > '2026-11-15';
  if (V) { pea = V[2]; lause = V[3]; } else if (sat) { pea = ilmaks(c); lause = protsent(c) + (auk(i, sat) ? ' Osa pildist on puudu.' : ''); if (c >= .25) k = lahim(i); }
  else if (!teada) { pea = 'Vaatan pilti'; lause = 'Hindan, kui pilves see päev on.'; } else { pea = 'Selle päeva pilti ei ole'; lause = pime ? 'Südatalvel on päike nii madalal, et satelliidid Eestit praegu ei pildista.' : tuleb ? 'Pilt jõuab siia tavaliselt sama päeva õhtuks.' : 'Satelliidilt sel päeval pilti ei tulnud.'; k = lahim(i); }
  if (pildiViga) { pea = 'Pilti ei saanud laadida'; lause = 'NASA pilte ei saa praegu kätte. Kontrolli ühendust ja proovi uuesti.'; k = -1; }
  $('pealkiri').textContent = sona(i); $('alapealkiri').textContent = puudutud || siin ? (V ? V[2] : pea) : 'Milline oli Eesti sel päeval?';
  $('seis').innerHTML = `<p class="suur">${pea}<small>${lause}</small></p>${pildiViga ? '<p><button type="button" class="nupp" data-t="uuesti">Proovi uuesti</button></p>' : k >= 0 ? `<p><button type="button" class="nupp" data-p="${k}">Lähim selge päev: ${sona(k, kuup(k).getUTCFullYear() !== kuup(i).getUTCFullYear())}</button></p>` : ''}
    ${L.length > 1 ? `<div class="kiibid read kaks" role="group" aria-label="Kaks pilti samast päevast">${L.map((s, n) => `<button type="button" data-s="${s}" aria-pressed="${s === sat}">${n ? 'Hilisem pilt' : 'Varasem pilt'}<small>${luhike(tabel(i, s))}</small></button>`).join('')}</div>` : ''}
    <div class="kiibid read kaks"><button type="button" data-o="-1">${nool(-1)}Eelmine selge päev</button><button type="button" data-o="1">Järgmine selge päev${nool(1)}</button></div>`;
  for (const [d, e] of [[-1, 0], [1, 1]]) $('seis').querySelector(`[data-o="${d}"]`).disabled = !A || otsiSelge(i, d) < 0;
  for (const b of $('ilusad').children) b.setAttribute('aria-pressed', V && VALIK[b.dataset.v] === V ? 'true' : 'false'); kohaRida();
}
function kohaRida() {
  const e = $('koht'); e.hidden = !siin; if (!siin) return; const i = praegu, s = sat, k = siin; e.innerHTML = `<b>${esc(k.t)}</b><p>${s ? 'Vaatan taevast …' : 'Sel päeval pilti ei ole.'}</p>`; if (!s) return;
  const kirja = t => { if (i === praegu && s === sat && k === siin) e.lastChild.textContent = t; };
  kohaTaevas(i, s).then(c => kirja(c === null ? 'Selle koha kohta pilt ei ütle midagi.' : c < .25 ? 'Taevas oli siin pildi tegemise ajal selge.' : c < .75 ? 'Siin oli pildi tegemise ajal pilvi ja selget taevast.' : 'See koht oli pildi tegemise ajal pilve all.'), () => kirja('Pilvi selle koha kohal ei õnnestunud vaadata.'));
}
let aastad0 = '', ribaA = 0, paus, uurib = 0;
function aastaRiba() {
  const a = kuup(praegu).getUTCFullYear(); if (a === ribaA) return; ribaA = a; const n = a % 4 ? 365 : 366, e0 = nr(a + '-01-01'), c = $('triip'), g = c.getContext('2d'), tume = matchMedia('(prefers-color-scheme: dark)').matches; c.width = n; c.height = 1; let k = 0;
  for (let d = 0; d < n; d++) { const p = pilves(e0 + d), x = typeof p === 'number' ? Math.max(0, 1 - p / .45) : 0; if (selge(e0 + d)) k++; g.fillStyle = tume ? `rgba(${Math.round(150 - 40 * x)},${Math.round(165 + 40 * x)},255,${.2 + .8 * x})` : `rgba(${Math.round(110 - 90 * x)},${Math.round(130 - 15 * x)},${Math.round(155 + 70 * x)},${.26 + .74 * x})`; g.fillRect(d, 0, 1, 1); }
  const r = $('ajad').querySelector('input'); r.max = n - 1; $('aastalugu').innerHTML = k && nr(a + '-12-20') < (A?.t.length ?? 0) ? `<p>${a}. aastal oli <b>${k}</b> ${k === 1 ? 'päev' : 'päeva'}, kui peaaegu kogu Eesti oli pildil selge. Ajaribal on need sinised.</p>` : '';
}
function teisedAastad() {
  const d = iso(praegu).slice(5), y0 = kuup(praegu).getUTCFullYear(); $('samaPaev').textContent = `${sona(praegu, false)} teistel aastatel`;
  if (aastad0 !== d) { aastad0 = d; $('aastad').innerHTML = Array.from({ length: kuup(TANA).getUTCFullYear() - 1999 }, (_, n) => { const y = 2000 + n, k = nr(`${y}-${d}`); if (!(k >= 0 && k <= TANA) || iso(k).slice(5) !== d) return ''; const c = pilves(k); return `<button type="button" data-p="${k}" aria-label="${y}: ${typeof c === 'number' ? ilmaks(c) : 'pilti ei ole'}">${typeof c === 'number' ? ilm(c) : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 11h12v2H6z"/></svg>'}${y}</button>`; }).join(''); }
  for (const b of $('aastad').children) b.setAttribute('aria-pressed', +b.dataset.p === praegu);
}
const rasi = () => { if (puudutud || siin) ajalukku('#' + encodeURIComponent([siin?.t || '', siin ? Math.round(siin.x) : '', siin ? Math.round(siin.y) : '', iso(praegu)].join('|'))); };
/** Näitab päeva. `s`: kindel satelliit; `rahu`: pilt laetakse alles siis, kui lohistamine peatub. */
function paev(i, { s, rahu } = {}) {
  i = Math.max(0, Math.min(TANA, i)); if (i !== praegu || s) sat = s || parim(i) || ''; praegu = i; aastaRiba(); const a = i - nr(kuup(i).getUTCFullYear() + '-01-01'); if (riba && riba.v() !== a) { const r = $('ajad').querySelector('input'); r.value = a; } if (document.activeElement !== $('kuupaev') || !rahu) $('kuupaev').value = iso(i); $('ette').disabled = i >= TANA; $('taha').disabled = i <= 0;
  naita(); clearTimeout(paus); paus = setTimeout(async () => {
    teisedAastad(); rasi(); if (sat) kihiks(i, sat);
    if (A && i >= A.t.length && !pildid(i).length) { const n = ++uurib; await uuri(i); if (n !== uurib || i !== praegu) return; sat = parim(i) || ''; naita(); if (sat) kihiks(i, sat); }
  }, rahu ? 220 : 0);
}
const kasutas = () => { puudutud = true; peata(); }, yles = () => { document.querySelector('.sisu').scrollTop = 0; };
function valiPaev(n, liigu = true) { const [d, s, , , x, y, z] = VALIK[n]; paev(nr(d), { s }); if (m && liigu) x ? m.easeTo({ center: [x, y], zoom: z - (lai.matches ? 0 : .5), padding: varu(10), duration: rahulik.matches ? 0 : 900 }) : tervik(900); }
const EESTI = [[21.6, 57.45], [28.3, 59.8]], tervik = (ms = 0) => m.fitBounds(EESTI, { padding: varu(8), duration: rahulik.matches ? 0 : ms });
/* Ilusamad päevad üksteise järel: järgmine tuleb siis, kui eelmine on kohal ja vaadatud */
let mangiEdasi, mangiAeg; function peata() { clearTimeout(mangiAeg); mangib = 0; mangiEdasi = null; $('mangi').textContent = 'Mängi järjest'; }
function mangi() { if (mangib) return peata(); let n = VALIK.findIndex(v => v === vaade()); mangib = 1; $('mangi').textContent = 'Peata'; const samm = () => { n = (n + 1) % VALIK.length; valiPaev(n); }; mangiEdasi = () => { clearTimeout(mangiAeg); mangiAeg = setTimeout(samm, 4200); }; samm(); }

function vali(k, { lend = true } = {}) {
  siin = k; if (!k.lon) [k.lon, k.lat] = LEST.ll(k.x, k.y); naita(); rasi(); if (!m) return; nool1?.remove(); nool1 = mark(m, k.x, k.y, { ikoon: 'kodu', varv: '#f2701c', nimi: k.t, valitud: true }); if (lend) lenda(m, k.x, k.y, 7.4);
}
function synna(v) {
  const e = $('synnivastus'); if (!/^\d{4}-\d\d-\d\d$/.test(v)) { e.innerHTML = v ? '<p>Seda kuupäeva ei ole. Kontrolli üle.</p>' : ''; return; } const [y, k, p] = v.split('-').map(Number), i = nr(v); if (y < 1900) return; if (i > TANA) { e.innerHTML = '<p>See päev on alles ees.</p>'; return; }
  const link = `<p><a href="../synnipaev/#${y}-${k}-${p}-0">Milline ilm on su sünnipäeval olnud?</a></p>`; let j = i, t;
  if (i < 0) { const R = []; for (let a = 2000; a <= kuup(TANA).getUTCFullYear(); a++) { const q = nr(`${a}-${v.slice(5)}`), c = q >= 0 && q <= TANA && iso(q).slice(5) === v.slice(5) ? pilves(q) : null; if (typeof c === 'number') R.push([c, q]); } R.sort((a, b) => a[0] - b[0]); if (!R.length) { e.innerHTML = `<p>Selle päeva kohta pilti ei ole.</p>${link}`; return; } j = R[0][1]; const n = R.filter(r => r[0] < SELGE).length; t = `Satelliidipildid algavad 2000. aastast. Su sünnipäeval on Eesti olnud kõige selgem <b>${kuup(j).getUTCFullYear()}. aastal</b>${n ? `, selgeid sünnipäevi on olnud ${n}` : ', päris selget sünnipäeva pole olnud'}.`; }
  else { const c = pilves(i); t = typeof c === 'number' ? `Sel päeval, kui sa sündisid: ${ilmaks(c).replace(/^./, x => x.toLowerCase())}.` : 'Su sünnipäevast pilti ei ole.'; }
  e.innerHTML = `<p>${t}</p>${link}`; kasutas(); paev(j); document.querySelector('.sisu').scrollTo({ top: 0, behavior: rahulik.matches ? 'auto' : 'smooth' });
}

(async () => {
  $('paevarida').innerHTML = `<button type="button" id="taha" aria-label="Eelmine päev" title="Eelmine päev">${nool(-1)}</button><input id="kuupaev" type="date" min="2000-02-24" max="${iso(TANA)}" aria-label="Kuupäev"><button type="button" id="ette" aria-label="Järgmine päev" title="Järgmine päev">${nool(1)}</button>`; $('paevarida').addEventListener('click', e => e.stopPropagation());
  $('info').innerHTML = `<div id="seis"></div><div id="valik"></div><div id="koht" class="rohk" hidden></div><div class="rida"><h2>Ilusamad päevad</h2><button type="button" id="mangi" class="nupp vaikne">Mängi järjest</button></div><div id="ilusad">${VALIK.map(([d, , t], n) => `<button type="button" data-v="${n}" aria-pressed="false"><i style="background-position:${n % 4 / 3 * 100}% ${Math.floor(n / 4) / 2 * 100}%"></i><b>${t}</b><span>${sona(nr(d))}</span></button>`).join('')}</div>
    <h2>Sinu sünnipäev</h2><label class="synna">Millal sa sündisid?<input id="synna" type="date" min="1900-01-01" max="${iso(TANA)}"></label><div id="synnivastus" aria-live="polite"></div><h2 id="samaPaev"></h2><div id="aastad"></div><div id="aastalugu" class="fakt"></div>`;
  kirjuta = otsing($('otsi'), $('vasted'), aadressid, k => { leheKoht(1); vali(k); }, () => { siin = null; nool1?.remove(); naita(); if (m) tervik(700); }); const siit = (lon, lat) => kaardilt(lon, lat, k => { kirjuta(k.t); vali(k); });
  const [t, x, y, d] = decodeURIComponent(location.hash.slice(1)).split('|'); let koht0; if (+x && +y) { koht0 = { t: t || 'Koht kaardil', x: +x, y: +y }; kirjuta(koht0.t); } else meenuta(k => { koht0 = k; kirjuta(k.t); });
  const dn = /^\d{4}-\d\d-\d\d$/.test(d || '') ? nr(d) : NaN, algus = dn >= 0 && dn <= TANA; if (algus) puudutud = true;
  const [K, P] = await Promise.allSettled([hangi('paevad.json', 15000), hangi('piir.json', 15000)]); A = K.value || null; M = P.value || null; if (!A) A = { t: '', a: '', n: '', auk: { t: [], a: [], n: [] } };
  riba = ajariba({ min: 0, max: 365, v: 0, nimi: 'Päev aastas', tekst: v => sona(nr(kuup(praegu).getUTCFullYear() + '-01-01') + v), margid: [[0, 'jaan'], [90, 'apr'], [181, 'juuli'], [273, 'okt'], [364, 'dets']], muutus: v => { if (praegu < 0) return; const i = nr(kuup(praegu).getUTCFullYear() + '-01-01') + v; if (i === praegu) return; if (i > TANA) return paev(TANA); kasutas(); yles(); paev(i, { rahu: true }); } });
  $('ajad').querySelector('.rada').insertAdjacentHTML('afterbegin', '<canvas id="triip" aria-hidden="true"></canvas>');
  if (algus) paev(dn); else valiPaev(0); if (koht0) { siin = koht0; [siin.lon, siin.lat] = LEST.ll(siin.x, siin.y); naita(); }
  leheKoht(1);
  const samm = q => { kasutas(); yles(); paev(praegu + q); }; $('taha').onclick = () => samm(-1); $('ette').onclick = () => samm(1);
  $('kuupaev').addEventListener('change', e => { const v = e.target.value, i = v ? nr(v) : NaN; if (!(i >= 0 && i <= TANA)) { teade(i < 0 ? 'Pildid algavad 24. veebruarist 2000.' : i > TANA ? 'See päev on alles ees.' : 'Vali kuupäev.'); e.target.value = iso(praegu); return; } kasutas(); yles(); paev(i); });
  $('info').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const { v, p, s, o } = b.dataset; if (b.id === 'mangi') { puudutud = true; if (!lai.matches && !mangib) leheKoht(0); return mangi(); } if (b.dataset.t === 'uuesti') { pildiViga = false; naita(); return kihiks(praegu, sat); }
    kasutas(); if (v) { valiPaev(+v); if (!lai.matches) leheKoht(1); document.querySelector('.sisu').scrollTo({ top: 0, behavior: rahulik.matches ? 'auto' : 'smooth' }); } else if (p) paev(+p); else if (s) paev(praegu, { s }); else if (o) { const k = otsiSelge(praegu, +o); if (k >= 0) paev(k); } });
  $('synna').addEventListener('change', e => synna(e.target.value)); matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { ribaA = 0; aastaRiba(); });

  const kaart = await avaKaart({ asukoht: siit, oo: true, keskel: [24.9, 58.65], suum: 6 }); kaart.setMinZoom(5); kaart.setMaxZoom(10); kaart.setMaxBounds([[11, 53], [38, 64]]);
  // Aluskaardist jäävad ainult nimed ja riigipiirid, pildi peal valgena ja tumeda servaga
  for (const l of kaart.getStyle().layers) if (l.type === 'symbol') { if (/^(highway|waterway|road)|_other$|label_state/.test(l.id)) kaart.setLayoutProperty(l.id, 'visibility', 'none'); else { kaart.setPaintProperty(l.id, 'text-color', /water/.test(l.id) ? '#d6ecff' : '#fff'); kaart.setPaintProperty(l.id, 'text-halo-color', 'rgba(6,12,34,.82)'); kaart.setPaintProperty(l.id, 'text-halo-width', 1.7); } } else if (l.type !== 'background' && !/^boundary_2/.test(l.id)) kaart.setLayoutProperty(l.id, 'visibility', 'none');
  const ees = kaart.getStyle().layers.find(l => l.type === 'symbol').id; allikas(kaart, 'piir', M || FC([]));
  kaart.addLayer({ id: 'piir-vari', type: 'line', source: 'piir', paint: { 'line-color': 'rgba(6,12,34,.55)', 'line-width': 3, 'line-blur': 2 } }, ees); kaart.addLayer({ id: 'piir', type: 'line', source: 'piir', layout: { 'line-join': 'round' }, paint: { 'line-color': '#fff', 'line-opacity': .85, 'line-width': ['interpolate', ['linear'], ['zoom'], 5, .8, 9, 1.8] } }, ees);
  kaart.on('error', e => { if (!/^p-/.test(e.sourceId || '')) console.warn(e.error?.message); });
  m = kaart; if (koht0) { kaart.jumpTo({ center: LEST.ll(koht0.x, koht0.y), zoom: 7.4, padding: varu(20) }); vali(koht0, { lend: false }); } else tervik();
  { const e = document.createElement('div'); e.className = 'maplibregl-ctrl maplibregl-ctrl-group nimed0'; e.innerHTML = '<button type="button" aria-pressed="true" aria-label="Kohanimed ja piirid" title="Kohanimed ja piirid">Aa</button>'; const N = kaart.getStyle().layers.filter(l => (l.type === 'symbol' || /^(piir|boundary_2)/.test(l.id)) && l.layout?.visibility !== 'none').map(l => l.id);
    e.firstChild.onclick = () => { nimed = !nimed; e.firstChild.setAttribute('aria-pressed', nimed); for (const id of N) kaart.setLayoutProperty(id, 'visibility', nimed ? 'visible' : 'none'); }; kaart.addControl({ onAdd: () => e, onRemove: () => e.remove() }, 'top-right'); }
  if (sat) kihiks(praegu, sat); kaart.on('click', e => siit(e.lngLat.lng, e.lngLat.lat)); document.body.classList.add('valmis');
})();
