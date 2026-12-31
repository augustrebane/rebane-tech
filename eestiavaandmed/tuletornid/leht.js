// Tuletornid: Wikidata ja Vikipeedia andmed (yhis/kohad.js teeb kaardi ja otsingu)
const LEHT = {
  ikoon: 'torn', varv: '#b3261e', nimetus: ['tuletorn', 'tuletorni'], raadius: 30, siia: ['vrakid', 'meri', 'saared', 'vaade'], juhu: 'Juhuslik tuletorn', yhes: true,
  ryhmad: [['Valmis enne 1800. aastat', 'Tuletorn', '#7b1e3a'], ['Valmis 1800–1899', 'Tuletorn', '#b3261e'], ['Valmis 1900–1939', 'Tuletorn', '#d9740b'], ['Valmis 1940 või hiljem', 'Tuletorn', '#14708f'], ['Aasta teadmata', 'Tuletorn', '#6c7a89']],
  algus: K => { const v = K.reduce((a, b) => (b[5].a || 9999) < (a[5].a || 9999) ? b : a), h = K.reduce((a, b) => (b[5].h || 0) > (a[5].h || 0) ? b : a); return `${K.length} tuletorni ja meremärki. Vanim on ${esc(nimi(v))} (${v[5].a}), kõrgeim on ${esc(nimi(h))} (${nf(h[5].h)} m).`; },
  /** Alguses: kõrgemad tornid õiges mõõdus kõrvuti ja vanimad. */
  algusLisa: K => {
    const H = K.map((r, i) => [i, r[5].h || 0]).filter(h => h[1]).sort((a, b) => b[1] - a[1]).slice(0, 10), V = K.map((r, i) => [i, r[5].a]).filter(v => v[1]).sort((a, b) => a[1] - b[1]).slice(0, 5);
    return `<section class="tornid"><h2>Kõrgeimad tornid kõrvuti</h2>${rada(H.map(([i, h]) => { const y = 150 - h * 2.4; return `<button type="button" data-i="${i}"><svg viewBox="0 0 70 154" aria-hidden="true"><path class="valgus" d="M35 ${y + 7} 0 ${y - 3}v20zM35 ${y + 7}l35-10v20z"/><path d="M29 ${y + 14}h12l5 ${136 - y}H24z"/><path class="tuli" d="M30 ${y + 3}h10v9H30z"/><path d="M28 ${y + 3}l7-7 7 7zM27 ${y + 12}h16v3H27z"/></svg><b>${nf(h)} m</b><small>${esc(nimi(K[i]).replace(/ tuletorn$/, ''))}</small></button>`; }), 'Kõrgeimad tornid', 'tornirida')}</section>
<h2>Vanimad tuletornid <small>Valmimise aasta</small></h2><ul class="kohad">${V.map(([i, a]) => rida(i, nimi(K[i]), asukoht(K[i][4]), a)).join('')}</ul>`;
  },
  juures: (k, L) => { const [i, d] = L[0], a = K[i][5]; return fakt('torn', varv(K[i][2]), vm(d), `Lähim on ${esc(nimi(K[i]))}${a.a ? `, valmis ${a.q ? 'umbes ' : ''}${a.a}` : ''}.`); },
  koht: (r, d) => `<dl class="naitajad">${d.a ? `<div><dt>Praegune torn valmis</dt><dd>${d.q ? 'umbes ' : ''}${d.a}</dd></div>` : ''}${d.e ? `<div><dt>Esimene tuletorn siin</dt><dd>${d.e}</dd></div>` : ''}${d.h ? `<div><dt>Torni kõrgus</dt><dd>${nf(d.h, 1)} m</dd></div>` : ''}${d.v ? `<div><dt>Tule kõrgus merepinnast</dt><dd>${nf(d.v, 1)} m</dd></div>` : ''}</dl>`,
};
