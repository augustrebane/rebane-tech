// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Maavärinad (Helsingi Ülikooli kataloogid) ja meteoriidikraatrid (yhis/kohad.js teeb kaardi ja otsingu)
const TUGEVUS = { II: 'A few people felt a faint tremor.', III: 'Some people indoors felt it.', IV: 'Dishes and windows rattled.', V: 'Buildings shook and sleepers woke up.', VI: 'Objects fell and walls cracked.', VII: 'Buildings were damaged.' };
const joonista = r => { if (!m?.getSource('ring')) return; const s = r?.[5].r * 1000 || r?.[5].d / 2 || 0; allikas(m, 'ring', FC(s ? [ring(r[0], r[1], s)] : [])); };
const LEHT = {
  ikoon: 'varin', varv: '#a4480c', nimetus: ['earthquake or crater', 'earthquakes and craters'], raadius: 50, siia: ['maasees', 'maapind', 'meri', 'muistne'], lood: true, juhu: 'Random quake', yhes: true, nimedAlates: 7.5,
  ryhmad: [['Felt by people', 'Earthquake', '#a4480c'], ['Recorded by instruments only', 'Weak earthquake', '#7b8794'], ['Meteorite craters', 'Meteorite crater', '#5a3fb5']],
  ulatus: r => r[5].r * 1000 || r[5].d || 0, siht: r => !!r[5].d,
  suurus: r => r[5].M ? 3 + r[5].M * 2.6 : 9, legend: [['ring', '#a4480c', 'How far the quake was felt']],
  algus: K => `The ground rarely shakes in Estonia, but it does. The strongest quake was near Osmussaar on 25 October 1976. The map shows ${K.filter(r => r[5].M).length} earthquakes since 1670 and ${K.filter(r => r[5].d).length} meteorite craters.`,
  /** Alguses: värinad ajajoonel (kõrgus on tugevus), tugevamad ja kraatrite suurused. */
  algusLisa: K => {
    const V = K.map((r, i) => [i, r[5]]).filter(([, d]) => d.M), a0 = 1660, a1 = 2030, x = a => (a - a0) / (a1 - a0) * 340 + 10, y = M => 104 - M * 18, T = [...V].sort((a, b) => b[1].M - a[1].M || a[1].a - b[1].a).slice(0, 5), D = K.map((r, i) => [i, r[5].d]).filter(([, d]) => d).sort((a, b) => b[1] - a[1]);
    return `<h2>Earthquakes through the ages</h2><svg class="ajajoon" viewBox="0 0 360 128" role="img" aria-label="Earthquakes since 1670, a taller line is a stronger quake"><path d="M10 104H350"/>${[1700, 1800, 1900, 2000].map(a => `<text x="${x(a)}" y="123">${a}</text>`).join('')}${V.map(([i, d]) => `<g data-i="${i}"><line x1="${x(d.a)}" x2="${x(d.a)}" y1="104" y2="${y(d.M)}"/><circle cx="${x(d.a)}" cy="${y(d.M)}" r="${2 + d.M}"${K[i][2] ? ' class="nork"' : ''}/></g>`).join('')}</svg>
<h2>The strongest</h2><ul class="kohad">${T.map(([i, d]) => rida(i, K[i][3], asukoht(K[i][4]), d.M.toFixed(1))).join('')}</ul><h2>Craters by size</h2><ul class="kohad">${D.map(([i, d]) => rida(i, nimi(K[i]), asukoht(K[i][4]), d < 1000 ? `${d} m` : `${nf(d / 1000)} km`)).join('')}</ul>`;
  },
  juures: k => { const T = K.map((r, i) => [i, kaugus(r, k)]).filter(([i, d]) => K[i][5].r && d < K[i][5].r * 1000).sort((a, b) => K[b[0]][5].M - K[a[0]][5].M), o = K.findIndex(r => r[5].r === 225), d = kaugus(K[o], k); return (T.length ? fakt('varin', '#a4480c', T.length === 1 ? 'Once' : `${T.length} times`, `Stronger quakes that may have been felt here: ${T.map(([i]) => K[i][3].split(' ').pop()).sort().join(', ')}.`) : fakt('varin', '#7b8794', 'None', 'No known earthquake was probably felt here.')) + `<p>The 1976 Osmussaar earthquake was ${vm(d)} from here.</p>`; },
  koht: (r, d) => d.d ? `<dl class="naitajad"><div><dt>Diameter</dt><dd>${d.d < 1000 ? d.d + ' m' : nf(d.d / 1000) + ' km'}</dd></div></dl>`
    : `<dl class="naitajad"><div><dt>Strength</dt><dd>magnitude ${nf(d.M, 1)}</dd></div>${d.t ? `<div><dt>Time (UTC)</dt><dd>${d.t}</dd></div>` : ''}${d.r ? `<div><dt>Felt</dt><dd>up to ${d.r} km away</dd></div>` : ''}</dl>${TUGEVUS[d.i] ? `<p>${TUGEVUS[d.i]}</p>` : r[2] ? '<p>People usually do not feel a tremor this weak.</p>' : ''}${d.a < 1900 ? '<p class="mut">There were no instruments then. The place and strength are estimated from old descriptions.</p>' : ''}${d.u ? '<p class="mut">This quake appears only in an older list, so it is not certain.</p>' : ''}`,
  kaardile: m => { allikas(m, 'ring', FC([])); m.addLayer({ id: 'ring', type: 'line', source: 'ring', paint: { 'line-color': '#a4480c', 'line-width': 3, 'line-dasharray': [2, 1.6] } }); }, valitud: r => joonista(r),
};
