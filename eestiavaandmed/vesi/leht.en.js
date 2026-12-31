// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Piirnorm ja selgitus; 0 tähendab, et ainet ei tohi vees olla
const NORM = {'Escherichia coli':[0,'Shows that faecal pollution may have got into the water. Must be 0.'],'Soole enterokokid':[0,'Also a sign of faecal pollution. Must be 0.'],'Coli-laadsed bakterid':[0,'A warning sign: used to check whether something has got into the pipes. Must be 0.'],Raud:[200,'Gives water a rusty colour and taste and leaves stains.'],Mangaan:[50,'Can leave black sediment and stains.'],Nitraat:[50,'Comes mostly from fertilisers. Especially important for babies.'],Nitrit:[.5,'Especially important for babies.'],Ammoonium:[.5,'Shows whether the water needs extra treatment.'],Fluoriid:[1.5,'Good for teeth in small amounts; too much can damage them.'],Kloriid:[250,'A large amount tastes salty.'],Sulfaat:[250,'A large amount tastes bitter.'],Naatrium:[200,'A large amount tastes salty.'],Plii:[10,'Comes mostly from old pipes.']};
const VEEV = n => n.trim().replace(/( küla)?( aleviku| alevi| linna)? (ühis)?veev[äõ]rk/i, (x, k) => (k ? ' village' : '') + ' water supply'), NIMI = { 'Soole enterokokid': 'Enterococci', 'Coli-laadsed bakterid': 'Coliform bacteria', Raud: 'Iron', Mangaan: 'Manganese', Nitraat: 'Nitrate', Nitrit: 'Nitrite', Ammoonium: 'Ammonium', Fluoriid: 'Fluoride', Kloriid: 'Chloride', Sulfaat: 'Sulphate', Naatrium: 'Sodium', Plii: 'Lead', 'Oksüdeeritavus': 'Oxidisability', 'Kolooniate arv 22 °C': 'Colony count at 22 °C', Efektiivdoos: 'Effective dose', Indikatiivdoos: 'Indicative dose', Nikkel: 'Nickel', 'Hägusus (NTU)': 'Turbidity (NTU)', 'Kloridasoon-desfenüül': 'Chloridazon-desphenyl', Alumiinium: 'Aluminium' }, nimi = k => NIMI[k] || k;
const arv = s => parseFloat(String(s).replace(/[<>≤ ]/g, '').replace(',', '.')), halb = x => Object.values(x.a).some(a => !a[3]), koma = s => esc(String(s).replace(',', '.')), yhik = (u, v) => esc(u.replace(/^(?:PMÜ|MPN)\/(\d+) ?ml$/, String(v) === '1' ? 'bacterium per $1 ml' : 'bacteria per $1 ml'));
let D, m, valitud, valik = [], kodu, koduMark, vanad = '';
/** Otsitud või kaardilt valitud maja, et oleks näha, kus see veevärgi suhtes on. */
const majaMark = k => { kodu = k?.maja && k.x ? k : null; koduMark?.remove(); koduMark = kodu && m ? mark(m, kodu.x, kodu.y, { ikoon: 'kodu', varv: '#f2701c', nimi: kodu.t, valitud: true }) : null; };
const punktid = () => FC(D.filter(x => x.xy).map(x => punkt(...x.xy, { i: x.i, t: x.t, halb: +halb(x) })));
function naita(x, lend = true) {
  valitud = x; const pahad = Object.entries(x.a).filter(([, a]) => !a[3]), asula = x.p[0].split(',')[0];
  $('pealkiri').textContent = pahad.length ? 'A sample did not meet the requirements' : 'The latest tests met the limits'; $('alapealkiri').textContent = VEEV(x.n) + (x.p.length === 1 && !x.n.includes(asula.split(' ')[0]) ? ', ' + asula : '');
  $('leht').dataset.olek = pahad.length ? 'failed' : 'korras';
  $('info').innerHTML = vanad + (valik.length > 1 ? `<p class="mut">There are several water supplies here. Pick yours:</p><div class="kiibid">${valik.map(y => `<button type="button" data-i="${y.i}" aria-pressed="${y === x}">${esc(VEEV(y.n))}</button>`).join('')}</div>` : '')
    + `<div class="rohk">${pahad.length ? `<p><strong>Did not meet the limits: ${esc(pahad.map(b => nimi(b[0]).replace(/^[A-Z](?![. ])/, c => c.toLowerCase())).join(', '))}.</strong></p>` : ''}<p style="margin:0">Water is supplied by ${esc(x.k)}. Users: about ${nf(x.t)}. Tests in the last two years: ${nf(x.c)}, the latest on ${kp(x.l)}. If an indicator has a date, its latest test is older.</p></div>`
    + Object.keys(NORM).filter(k => x.a[k]).map(k => { const [d, v, u, ok] = x.a[k], [piir, t] = NORM[k], q = arv(v), w = piir ? Math.min(100, q / piir * 100) : q > 0 ? 100 : 0; return `<div class="lahter ${ok ? 'korras' : 'halb'}"><p class="pea"><b>${esc(nimi(k))}</b><span>${koma(v)} ${piir ? yhik(u, v) : ''}</span></p>${piir ? `<div class="riba"><s style="width:${w}%"></s></div>` : ''}<p class="mut">${piir ? `Limit ${nf(piir, 1)} ${yhik(u)}. ` : ''}${t}${ok && piir && q > piir ? ' The result is slightly above the limit, but the Health Board judged the sample compliant.' : ''}${d === x.l ? '' : ` Tested ${kp(d)}.`}</p></div>`; }).join('')
    + (x.b.length ? `<h2>Tests that did not meet the limits <small>In the last two years</small></h2><ul>${x.b.map(b => `<li>${kp(b[0])}: ${esc(nimi(b[1]))}, ${koma(b[2])} ${yhik(b[3], b[2])}${b[4] > 1 ? `, ${b[4]} tests in total` : ''}</li>`).join('')}</ul><p class="mut">If several tests failed on the same day, the worst result is shown. If the same indicator has a tick above, a later test already met the limit.</p>` : '<p>All tests from the last two years met the limits.</p>');
  if (m) { m.setFilter('valitud', ['==', ['get', 'i'], x.i]); if (x.xy && lend) kodu ? m.fitBounds([[Math.min(kodu.x, x.xy[0]), Math.min(kodu.y, x.xy[1])], [Math.max(kodu.x, x.xy[0]), Math.max(kodu.y, x.xy[1])]].map(p => LEST.ll(...p)), { padding: varu(80), maxZoom: 13.5, duration: rahulik.matches ? 0 : 700 }) : lenda(m, ...x.xy, Math.max(10.5, m.getZoom())); }
}
/** Veevärgid, mis annavad vett selles asulas; kui otsiti tervet linna või valda, siis kõik sealsed. */
function asulas(k) {
  const a = norm(k.asula || ''), o = norm(k.kov || ''), osad = D.map(x => [x, x.p.map(p => p.split(',').map(norm))]);
  const taps = osad.filter(([, P]) => P.some(p => p[0] === a && (!p[1] || p[1] === o || p[1] === norm(k.mk || '')))).map(q => q[0]), terve = osad.filter(([, P]) => P.some(p => p[0] === o || !a && p[1] === o)).map(q => q[0]);
  return [...new Set([...taps, ...terve])].sort((x, y) => y.t - x.t).slice(0, 8);
}
function otsitud(k, kirjuta) {
  if (!k.v && !k.asula && !k.kov && k.x) return void kohal(...LEST.ll(k.x, k.y)).then(z => otsitud({ ...k, asula: z?.asula, kov: z?.kov || '?', mk: z?.mk }, kirjuta), e => viga($('info'), e)); // teiselt lehelt tulnud kohal ei ole asula nime kaasas
  onKoht(k); ajalukku('#' + encodeURIComponent(k.v ? k.v.n : [k.asula || k.t, k.kov || '', k.mk || ''].join('|'))); ajalugu.kohad.set(ajalugu.koht, k); majaMark(k.v ? null : k); if (k.v) { valik = [k.v]; return naita(k.v); }
  valik = asulas(k); if (kirjuta) kirjuta(k.t);
  if (valik.length) return naita(valik[0]);
  delete $('leht').dataset.olek; $('pealkiri').textContent = 'No tests for this place'; $('alapealkiri').textContent = k.t;
  const L = D.filter(x => x.xy).map(x => [Math.hypot(x.xy[0] - k.x, x.xy[1] - k.y), x]).sort((a, b) => a[0] - b[0]).slice(0, 3);
  $('info').innerHTML = `<div class="rohk"><p style="margin:0">The data has no public water supply serving this place. The water probably comes from a private well. The owner has to have well water tested in a laboratory.</p></div><p>Nearest public water supplies:</p><div class="kiibid">${L.map(([d, x]) => `<button type="button" data-i="${x.i}">${esc(VEEV(x.n))}, ${vm(d)}</button>`).join('')}</div>`; if (m) lenda(m, k.x, k.y, 10);
}
(async () => {
  let a; try { a = await andmed('vesi'); } catch (e) { return viga($('info'), e); }
  D = a.read; const v = D.filter(halb).length; if (Date.now() - new Date(a.kuni) > 60 * 864e5) vanad = `<div class="rohk"><p style="margin:0"><strong>There are no newer tests.</strong> The latest test in the Health Board’s open data is from ${kp(a.kuni)}. We show the latest published tests.</p></div>`;
  $('seis').textContent = `${vanad ? '' : `The latest test was taken on ${kp(a.kuni)}. `}Data as of ${kp(a.seis)}.`;
  $('info').innerHTML = `${vanad}<div class="rohk"><p style="margin:0">The map shows ${nf(D.length)} water supplies. At least one indicator did not meet the limits in its latest test in ${nf(v)} of them.</p></div>`;
  const algusse = algvaade(), kirjuta = otsing($('otsi'), $('vasted'), async q => { const n = norm(q), O = D.filter(x => norm(x.n).includes(n)).slice(0, 2).map(x => ({ t: x.n, pikk: 'Water supply', v: x })); return [...await aadressid(q).catch(e => { if (!O.length) throw e; return []; }), ...O].slice(0, 9); }, k => { leheKoht(1); otsitud(k); }, () => { valik = []; valitud = null; majaMark(); if (m) m.setFilter('valitud', ['==', ['get', 'i'], -1]); algusse(m); });
  $('info').onclick = e => { const b = e.target.closest('[data-i]'); if (b) naita(D.find(x => x.i == b.dataset.i)); };
  const algus = decodeURIComponent(location.hash.slice(1)).split('|'), L0 = lingiKoht();
  if (L0) { kirjuta(L0.t); otsitud(L0); } else if (algus[1]) { const k = { t: algus[0], asula: algus[0], kov: algus[1], mk: algus[2] }; valik = asulas(k); if (valik.length) { kirjuta(k.t); naita(valik[0]); } } else if (algus[0]) { const x = D.find(x => x.n === algus[0]); if (x) { kirjuta(x.n); otsitud({ t: x.n, v: x }); } }
  ajalugu.taasta = h => { const k = ajalugu.kohad.get(h); if (k) { kirjuta(k.t); otsitud(k); } return k; };
  meenuta(k => otsitud(k, kirjuta));
  const siit = (lon, lat) => kaardilt(lon, lat, k => otsitud(k, kirjuta));
  m = await avaKaart({ asukoht: siit });
  allikas(m, 'vesi', punktid());
  // Kaugelt on linnanimed punktide peal, lähemal on punktid nimede peal
  for (const [id, muu, all] of [['vesi', { maxzoom: 8.5 }, nimedeAlla(m)], ['vesi-lahi', { minzoom: 8.5 }]]) m.addLayer({ id, ...muu, type: 'circle', source: 'vesi', layout: { 'circle-sort-key': ['get', 'halb'] }, paint: { 'circle-color': ['case', ['==', ['get', 'halb'], 1], '#d9481f', '#0b6e84'], 'circle-radius': ['interpolate', ['linear'], ['zoom'], 6, ['max', 3, ['min', 16, ['/', ['sqrt', ['get', 't']], 26]]], 11, ['max', 9, ['min', 26, ['/', ['sqrt', ['get', 't']], 14]]]], 'circle-stroke-color': '#fff', 'circle-stroke-width': ['interpolate', ['linear'], ['zoom'], 6, .8, 10, 2.5] } }, all);
  m.addLayer({ id: 'valitud', type: 'circle', source: 'vesi', filter: ['==', ['get', 'i'], -1], paint: { 'circle-color': 'rgba(0,0,0,0)', 'circle-radius': ['interpolate', ['linear'], ['zoom'], 6, 20, 11, 32], 'circle-stroke-color': '#f2701c', 'circle-stroke-width': 4 } });
  legend(m, [['punkt', '#0b6e84', 'The latest tests met the limits'], ['punkt', '#d9481f', 'Some indicator did not meet the limits'], ['punkt suurus', '#0b6e84', 'Bigger dot: more users'], ['voru', '#f2701c', 'Chosen water supply'], ['kodu', '#f2701c', 'Chosen place']]);
  osutab(m, 'vesi'); osutab(m, 'vesi-lahi'); m.on('click', e => { const f = vajutatud(m, e.point, ['vesi', 'vesi-lahi']); if (!f) return siit(e.lngLat.lng, e.lngLat.lat); { majaMark(); const x = D.find(x => x.i === f.properties.i); kirjuta(x.p[0].split(',')[0]); leheKoht(1); otsitud({ t: x.p[0].split(',')[0], v: x }); } });
  if (kodu) majaMark(kodu); if (valitud) naita(valitud); else m.fitBounds([[21.8, 57.5], [28.2, 59.7]], { padding: varu(10), duration: 0 });
})();
