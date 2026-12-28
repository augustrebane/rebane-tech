// Tuletornid: Wikidata ja Vikipeedia andmed (yhis/kohad.js teeb kaardi ja otsingu)
const LEHT = {
  ikoon: 'torn', varv: '#b3261e', nimetus: ['tuletorn', 'tuletorni'], raadius: 30, siia: ['vrakid', 'meri', 'saared', 'vaade'], juhu: 'Juhuslik tuletorn', yhes: true,
  ryhmad: [['Valmis enne 1800. aastat', 'Tuletorn', '#7b1e3a'], ['Valmis 1800–1899', 'Tuletorn', '#b3261e'], ['Valmis 1900–1939', 'Tuletorn', '#d9740b'], ['Valmis alates 1940', 'Tuletorn', '#14708f'], ['Aastat ei tea', 'Tuletorn', '#6c7a89']],
  algus: K => { const v = K.reduce((a, b) => (b[5].a || 9999) < (a[5].a || 9999) ? b : a), h = K.reduce((a, b) => (b[5].h || 0) > (a[5].h || 0) ? b : a); return `${K.length} tuletorni ja meremärki. Vanim on ${esc(v[3])} (${v[5].a}), kõrgemad on Pakri ja Sõrve (${nf(h[5].h)} m).`; },
  juures: (k, L) => { const [i, d] = L[0], a = K[i][5]; return fakt('torn', varv(K[i][2]), vm(d), `Lähim on ${esc(K[i][3])}${a.a ? `, valmis ${a.a}` : ''}.`); },
  koht: (r, d) => `<dl class="naitajad">${d.a ? `<div><dt>Praegune torn</dt><dd>${d.q ? 'umbes ' : ''}${d.a}</dd></div>` : ''}${d.e ? `<div><dt>Esimene tuletorn siin</dt><dd>${d.e}</dd></div>` : ''}${d.h ? `<div><dt>Torni kõrgus</dt><dd>${nf(d.h, 1)} m</dd></div>` : ''}${d.v ? `<div><dt>Tuli merepinnast</dt><dd>${nf(d.v, 1)} m</dd></div>` : ''}</dl>`,
};
