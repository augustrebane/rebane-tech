// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Tuletornid: Wikidata ja Vikipeedia andmed (yhis/kohad.js teeb kaardi ja otsingu)
const LEHT = {
  ikoon: 'torn', varv: '#b3261e', nimetus: ['lighthouse', 'lighthouses'], raadius: 30, siia: ['vrakid', 'meri', 'saared', 'vaade'], juhu: 'Random lighthouse', yhes: true,
  ryhmad: [['Built before 1800', 'Lighthouse', '#7b1e3a'], ['Built 1800–1899', 'Lighthouse', '#b3261e'], ['Built 1900–1939', 'Lighthouse', '#d9740b'], ['Built since 1940', 'Lighthouse', '#14708f'], ['Year unknown', 'Lighthouse', '#6c7a89']],
  algus: K => { const v = K.reduce((a, b) => (b[5].a || 9999) < (a[5].a || 9999) ? b : a), h = K.reduce((a, b) => (b[5].h || 0) > (a[5].h || 0) ? b : a); return `${K.length} lighthouses and sea marks. The oldest is ${esc(v[3])} (${v[5].a}), and the tallest are Pakri and Sõrve (${nf(h[5].h)} m).`; },
  juures: (k, L) => { const [i, d] = L[0], a = K[i][5]; return fakt('torn', varv(K[i][2]), vm(d), `The nearest is ${esc(K[i][3])}${a.a ? `, built in ${a.a}` : ''}.`); },
  koht: (r, d) => `<dl class="naitajad">${d.a ? `<div><dt>Present tower</dt><dd>${d.q ? 'around ' : ''}${d.a}</dd></div>` : ''}${d.e ? `<div><dt>First lighthouse here</dt><dd>${d.e}</dd></div>` : ''}${d.h ? `<div><dt>Tower height</dt><dd>${nf(d.h, 1)} m</dd></div>` : ''}${d.v ? `<div><dt>Light above sea level</dt><dd>${nf(d.v, 1)} m</dd></div>` : ''}</dl>`,
};
