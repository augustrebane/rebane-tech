let V, O, H, K, W, T, m, siin, margid = [], jrk = 0;
let vordlus = []; try { vordlus = JSON.parse(sessionStorage.getItem('vordlus')) || []; } catch { /* salvestus keelatud */ }
const sama = a => z => z.t === a.t && (z.x === undefined || z.x === a.x);
const jata = () => { try { sessionStorage.setItem('vordlus', JSON.stringify(vordlus)); } catch { /* salvestus keelatud */ } };
/** Politsei ruut, kuhu koht jääb: 500 m, hõredamas kohas 1 km. */
function vargused(x, y) {
  const km = V.k.get(`1000,${Math.floor(x / 1000)},${Math.floor(y / 1000)}`), k = km ? 1000 : 500, r = km || V.k.get(`500,${Math.floor(x / 500)},${Math.floor(y / 500)}`) || [0, 0, 0];
  return { k, x: Math.floor(x / k) * k, y: Math.floor(y / k) * k, ratas: r[0], kodu: r[1], muu: r[2], kokku: r[0] + r[1] + r[2] };
}
/** „Tartu maakond, Tartu linn, Tartu linn, Vanemuise tn 35" -> „Vanemuise tn 35, Tartu linn". */
const aadress = s => [...new Set(s.split(', '))].filter(o => !o.endsWith(' maakond')).reverse().join(', ');
const lahimad = (L, a, xi) => L.map(z => ({ n: z[0], a: z[1], x: z[xi], y: z[xi + 1], d: Math.hypot(z[xi] - a.x, z[xi + 1] - a.y) })).sort((p, q) => p.d - q.d);
function veed(a) { const n = [norm(a.asula || ''), norm(a.kov || '')]; return W.filter(x => x.p.some(p => { const q = p.split(',').map(norm); return q[0] === n[0] && (!q[1] || q[1] === n[1]) || q[0] === n[1] || !n[0] && q[1] === n[1]; })).sort((x, y) => y.t - x.t); }
function kokku(a) {
  const o = O.read.filter(p => p[2] > O.aasta - 5 && Math.hypot(p[0] - a.x, p[1] - a.y) <= 500);
  return { v: vargused(a.x, a.y), o, oj: o.filter(p => p[4] & 3).length, h: lahimad(H, a, 2)[0], k: lahimad(K, a, 3).slice(0, 3), w: veed(a) };
}
function naita(a, lend = true) {
  siin = a; const r = kokku(a), v = r.v, tav = V.tavaline[a.kov]?.[v.k === 500 ? 0 : 2], nr = ++jrk;
  $('pealkiri').textContent = a.t; $('alapealkiri').textContent = [a.kov !== a.asula && a.t.includes(a.asula) ? a.kov : '', a.mk].filter(Boolean).join(', ');
  const paha = r.w.filter(x => Object.values(x.a).some(q => !q[3])), arvud = `Kodust, keldrist või trepikojast ${nf(v.kodu)}, jalgrattaid ja mopeede ${nf(v.ratas)}, mujalt ${nf(v.muu)}.`;
  $('info').innerHTML = `<button type="button" id="lisa" class="nupp vaikne vordle">${vordlus.some(sama(a)) ? 'Võrdluses' : 'Lisa võrdlusse'}</button><div id="vordlus"></div><div id="maja"></div>
  ${fakt('lukk', '#a63a2b', nf(v.kokku), `${v.kokku === 1 ? 'vargus' : 'vargust'} selles ${v.k === 500 ? '500 × 500 m' : '1 × 1 km'} ruudus kahe aastaga.${tav != null ? ` ${esc(a.kov)}: elamutega ruudus on neid tavaliselt ${nf(tav)}.` : ''}${v.kokku ? ' ' + arvud : ''}`, tav != null && v.kokku > Math.max(3, tav * 1.5) ? 'palju' : '')}
  ${fakt('auto', '#c8102e', nf(r.o.length), `${r.o.length === 1 ? 'inimkannatanuga liiklusõnnetus' : 'inimkannatanuga liiklusõnnetust'} 500 m raadiuses viie aastaga${r.o.length ? `. Neist ${nf(r.oj)} jalakäija või ratturiga (punased punktid), ülejäänud on hallid` : ''}.`)}
  ${fakt('kool', '#0a4fa8', vm(r.k[0].d), `lähima koolini. ${r.k.map(k => `${esc(k.n)} ${vm(k.d)}`).join(', ')}. <a href="../koolitee/#${encodeURIComponent([a.t, a.x, a.y].join('|'))}">Vaata kooliteed</a>`)}
  ${fakt('vari', '#3c5c46', vm(r.h.d), `lähima avaliku varjumiskohani: ${esc(r.h.n)}, ${esc(aadress(r.h.a))}.`)}
  ${fakt('tilk', '#0b6e84', !r.w.length ? 'Oma kaev?' : paha.length ? 'Vees oli viga' : 'Vesi korras', r.w.length ? `${esc((paha[0] || r.w[0]).n)}: ${paha.length ? 'mõne näitaja viimane proov ei vastanud nõuetele' : 'viimased proovid vastasid nõuetele'}. <a href="../vesi/#${encodeURIComponent([a.asula, a.kov, a.mk].join('|'))}">Vaata proove</a>` : 'Selle asula ühisveevärgi proove andmetes ei ole.')}`;
  if (a.asula && !a.asula.endsWith('linnaosa')) $('info').insertAdjacentHTML('beforeend', fakt('kula', '#2c5a3f', esc(a.asula), `<a href="../kula/#${encodeURIComponent(a.asula + '|' + a.kov)}">Kust see nimi tuli?</a>`));
  const siia = encodeURIComponent([a.t, Math.round(a.x), Math.round(a.y)].join('|')); $('info').insertAdjacentHTML('beforeend', `<h2 class="veel">Veel selle koha kohta</h2><div class="lingid"><a href="../vanad/#${siia}">Vanad kaardid</a><a href="../parand/#${encodeURIComponent(['', Math.round(a.x), Math.round(a.y), a.t].join('|'))}">Pärand lähedal</a><a href="../suplus/#${siia}">Supluskohad</a></div>`); maja(a, nr);
  $('lisa').onclick = () => { if (!vordlus.some(sama(a))) vordlus = [...vordlus, { t: a.t, x: a.x, v: v.kokku, k: v.k, o: r.o.length, kool: r.k[0].d, h: r.h.d }].slice(-4); jata(); $('lisa').textContent = 'Võrdluses'; tabel(); leheKoht(2); };
  tabel(); if (!m || nr !== jrk) return;
  allikas(m, 'ruut', ruut(v.x, v.y, v.k)); allikas(m, 'ring', ring(a.x, a.y, 500)); allikas(m, 'valjas', valjas(a.x, a.y, 500));
  const ylal = a.y - v.y < v.k / 2; // silt ruudu sellel serval, kust kodu on kaugemal; ringi silt vastasküljel
  allikas(m, 'sildid', FC([punkt(v.x + v.k / 2, v.y + (ylal ? v.k : 0), { t: `${nf(v.kokku)} ${v.kokku === 1 ? 'vargus' : 'vargust'}`, v: '#8f2f22' }), punkt(a.x, a.y + (ylal ? -500 : 500), { t: '500 m', v: '#2b3566' })]));
  legend(m, [['kodu', '#f2701c', 'Valitud koht'], ['ruut', '#a63a2b', `Varguste ruut, ${v.k === 500 ? '500 × 500 m' : '1 × 1 km'}`], ['ring', '#2b3566', '500 m ring, siit loeme õnnetused'], r.oj && ['punkt', '#c8102e', 'Õnnetus jalakäija või ratturiga'], r.o.length > r.oj && ['punkt', '#5f676d', 'Muu liiklusõnnetus'], ['kool', '#0a4fa8', 'Lähimad koolid'], ['vari', '#3c5c46', 'Varjumiskoht']]); allikas(m, 'onn', FC([...r.o].sort((p, q) => (p[4] & 3 ? 1 : 0) - (q[4] & 3 ? 1 : 0)).map(p => punkt(p[0], p[1], { j: p[4] & 3 ? 1 : 0, t: `${p[4] & 3 ? 'Jalakäija või ratturiga õnnetus' : 'Liiklusõnnetus'}, ${p[2]}${p[5] ? ', hukkunuga' : ''}` }))));
  margid.forEach(z => z.remove()); margid = [...r.k.slice(0, 2).map(k => mark(m, k.x, k.y, { ikoon: 'kool', varv: '#0a4fa8', nimi: k.n, vajuta: () => hypikaken(m, LEST.ll(k.x, k.y), k.n) })), mark(m, r.h.x, r.h.y, { ikoon: 'vari', varv: '#3c5c46', nimi: 'Varjumiskoht: ' + r.h.n, vajuta: () => hypikaken(m, LEST.ll(r.h.x, r.h.y), 'Varjumiskoht: ' + r.h.n) }), mark(m, a.x, a.y, { ikoon: 'kodu', varv: '#f2701c', nimi: a.t, valitud: true })];
  if (lend) { const R = 520; m.fitBounds([LEST.ll(a.x - R, a.y - R), LEST.ll(a.x + R, a.y + R)], { padding: varu(lai.matches ? 20 : 6, true), maxZoom: v.k === 500 ? 14.2 : 13.4, duration: rahulik.matches ? 0 : 700 }); }
}
/** Maja andmed ehitisregistrist. Kui register ei vasta või maja seal ei ole, jääb rida lihtsalt ära. */
async function maja(a, nr) {
  if (!a.maja) return;
  try {
    const kood = a.ehr || (await inads({ x: Math.round(a.x), y: Math.round(a.y), results: 1, nearest: 1, features: 'EHITISHOONE' })).filter(h => +h.kaugus <= 15)[0]?.tunnus; if (!kood || nr !== jrk) return;
    const e = (await hangi('https://livekluster.ehr.ee/api/building/v3/buildingData?ehr_code=' + encodeURIComponent(kood), 12000)).ehitis, A = e.ehitiseAndmed, P = e.ehitisePohiandmed; if (nr !== jrk || !$('maja')) return;
    const L = k => [...new Set((e.ehitiseTehnilisedNaitajad?.tehnilineNaitaja || []).filter(t => t.klKood === k).map(t => t.nimetus.split(' (')[0]).filter(t => t !== 'muu' && t !== 'puudub'))].slice(0, 3).join(', ');
    const m2 = +P.suletud_netopind, k = +P.maxKorrusteArv, aasta = /^\d{4}$/.test(A.esmaneKasutus) && +A.esmaneKasutus, mark = (e.ehitiseEnergiamargised?.energiamargis || []).filter(q => q.energiaKlass).sort((p, q) => q.energiaValjastKp.localeCompare(p.energiaValjastKp))[0], liik = (A.kaosIdTxt || A.nimetus || '').replace(/^Muu kolme või enama korteriga elamu$/, 'Kortermaja');
    const read = [L('KONS_KKONSTR') && `Kandev osa: ${L('KONS_KKONSTR')}.`, L('KONS_KATUS') && `Katus: ${L('KONS_KATUS')}.`, L('TEHNO_SOOJUSA') && `Küte: ${L('TEHNO_SOOJUSA')}.`, mark && `Energiamärgis ${mark.energiaKlass.replace('ENERGIAKL_', '')} (${mark.energiaValjastKp.slice(0, 4)}).`, /mälestis/.test(L('EHITIS_MALESTIS')) && 'Maja on kultuurimälestis.'].filter(Boolean);
    const algus = [liik && esc(liik), k > 0 && `${k} ${k === 1 ? 'korrus' : 'korrust'}`, m2 > 0 && `${nf(m2)} m²`].filter(Boolean).join(', '); if (!algus && !aasta) return;
    $('maja').innerHTML = fakt('kodu', '#51407a', aasta || 'See maja', `${aasta ? 'on aasta, mil maja esimest korda kasutusele võeti. ' : ''}${algus}.${read.length ? ' ' + esc(read.join(' ')) : ''}`);
  } catch { /* lisainfo, leht töötab ka ilma */ }
}
function tabel() {
  if (!vordlus.length) { $('vordlus').innerHTML = ''; return; }
  const rida = (n, f) => `<tr><th scope="row">${n}</th>${vordlus.map(z => `<td>${f(z)}</td>`).join('')}</tr>`;
  $('vordlus').innerHTML = `<div class="rohk keri"><table><tr><td></td>${vordlus.map((z, i) => `<th scope="col">${esc(z.t)}<br><button type="button" class="eemalda" data-e="${i}">Eemalda</button></th>`).join('')}</tr>${rida('Vargusi', z => `${nf(z.v)}<small>${z.k === 500 ? '500 m' : '1 km'} ruut</small>`)}${rida('Õnnetusi', z => nf(z.o))}${rida('Koolini', z => vm(z.kool))}${rida('Varjumis&shy;kohani', z => vm(z.h))}</table></div>`;
  $('vordlus').onclick = e => { const i = e.target.dataset.e; if (i !== undefined) { vordlus.splice(i, 1); jata(); $('lisa').textContent = vordlus.some(sama(siin)) ? 'Võrdluses' : 'Lisa võrdlusse'; tabel(); } };
}
(async () => {
  $('info').innerHTML = '<p>Laen andmeid …</p>'; let vesi, varju, kool;
  try { [V, O, varju, kool, vesi] = await Promise.all(['vargus', 'onnetus', 'varju', 'kool', 'vesi'].map(andmed)); } catch (e) { return viga($('info'), e); }
  H = varju.read; K = kool.read; W = vesi.read; V.k = new Map(V.read.map(r => [r.slice(0, 3).join(), r.slice(3)])); O.aasta = +O.kuni.slice(0, 4);
  $('seis').textContent = `Vargused ${kp(V.alates)}–${kp(V.kuni)}, õnnetused kuni ${kp(O.kuni)}, vesi kuni ${kp(vesi.kuni)}. ${nf(V.ruuduta, 1)}% vargustest on andmetes ilma kohata ja neid siin ei ole.`;
  const kirjuta = otsing($('otsi'), $('vasted'), aadressid, k => { leheKoht(1); naita(k); });
  const siit = (lon, lat) => kaardilt(lon, lat, k => { kirjuta(k.t); naita(k); });
  $('info').innerHTML = `<div class="rohk"><p>Näitame vargusi, liiklusõnnetusi, lähimaid koole, varjumiskohta ja kraanivee proove kõikjal Eestis. Kaht kuni nelja aadressi saad omavahel võrrelda.</p><p style="margin-bottom:6px">Proovi näiteks:</p><div class="kiibid" style="margin:0"><button type="button">Telliskivi tn 35, Tallinn</button><button type="button">Riia 24, Tartu</button><button type="button">Käsmu küla</button></div></div>`;
  meenuta(k => { kirjuta(k.t); naita(k); });
  if (!siin) $('info').querySelector('.kiibid').onclick = async e => { if (!e.target.matches('button')) return; try { const k = (await aadressid(e.target.textContent))[0]; kirjuta(k.t); jataKoht(k); naita(k); } catch { teade('Aadressiotsing praegu ei vasta.'); } };
  m = await avaKaart({ asukoht: siit });
  for (const i of ['ruut', 'ring', 'valjas', 'sildid', 'onn']) allikas(m, i, FC([]));
  m.addLayer({ id: 'valjas', type: 'fill', source: 'valjas', paint: { 'fill-color': '#1b2454', 'fill-antialias': false, 'fill-opacity': ['interpolate', ['linear'], ['zoom'], 11, 0, 13, .13] } });
  m.addLayer({ id: 'ruut', type: 'fill', source: 'ruut', paint: { 'fill-color': '#c2452f', 'fill-antialias': false, 'fill-opacity': .13 } }); m.addLayer({ id: 'ruut-serv', type: 'line', source: 'ruut', paint: { 'line-color': '#a63a2b', 'line-width': 1.5, 'line-opacity': .5 } });
  m.addLayer({ id: 'ring', type: 'line', source: 'ring', paint: { 'line-color': '#fff', 'line-width': 3, 'line-opacity': .95 } });
  m.addLayer({ id: 'onn', type: 'circle', source: 'onn', paint: { 'circle-radius': ['case', ['==', ['get', 'j'], 1], 7, 5.5], 'circle-color': ['case', ['==', ['get', 'j'], 1], '#c8102e', '#5f676d'], 'circle-stroke-color': '#fff', 'circle-stroke-width': 2 } });
  m.addLayer({ id: 'sildid', type: 'symbol', source: 'sildid', minzoom: 12.5, layout: { 'text-field': ['get', 't'], 'text-font': ['Noto Sans Bold'], 'text-size': 13, 'text-allow-overlap': true, 'text-ignore-placement': true }, paint: { 'text-color': ['get', 'v'], 'text-halo-color': '#fff', 'text-halo-width': 3 } });
  osutab(m, 'onn'); m.on('click', e => { const f = vajutatud(m, e.point, ['onn']); if (f) hypikaken(m, f.geometry.coordinates, f.properties.t); else siit(e.lngLat.lng, e.lngLat.lat); });
  if (siin) naita(siin); else m.fitBounds([[21.8, 57.5], [28.2, 59.7]], { padding: varu(10), duration: 0 });
})();
