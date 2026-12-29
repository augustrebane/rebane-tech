// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Mõisad: põhikaardi kultuuriloo kiht (yhis/kohad.js teeb kaardi ja otsingu)
const SEISUND = ['Main house still stands', 'Main house in ruins', 'No building visible, or not known'], MIS = [[/karjamõis$/, 'A cattle manor belonged to a larger manor. It kept livestock and farmed the land.'], [/kõrvalmõis$/, 'A side manor had the same owner but was run separately.'], [/kirikumõis$/, 'The parish pastor lived in the parsonage.'], [/riigimõis$/, 'A crown manor belonged to the state and was leased out.'], [/poolmõis$/, 'A half-manor was a small manor without all the rights of a full one.'], [/linnamõis$/, 'A town manor belonged to a town.']];
const LEHT = {
  ikoon: 'mois', varv: '#6d3f8f', nimetus: ['manor', 'manors'], raadius: 10, siia: ['vanad:1900', 'parand', 'muistne', 'fotod'], juhu: 'Random manor',
  ryhmad: [['Main house still stands', 'Manor with its main house', '#6d3f8f'], ['Main house in ruins', 'Manor in ruins', '#b0760f'], ['Manor site only', 'Manor site', '#7b8794']], yhes: true,
  algus: K => `${nf(K.length)} manors with their old German names. ${nf(K.filter(r => !r[2]).length)} still have their main house. You can also search by an old name.`,
  juures: (k, L) => { const p = L.find(([i]) => !/(karja|kõrval)mõis$/.test(K[i][3])), a = L.find(([i]) => K[i][2] === 0), s = ([i, d], t) => fakt('mois', varv(K[i][2]), esc(K[i][3]), `${t} ${vm(d)}${K[i][5]?.s ? `, old name ${esc(K[i][5].s.split(', ').pop())}` : ''}.`); return (p ? s(p, 'Nearest larger manor:') : '') + (a && a[0] !== p?.[0] ? s(a, 'Nearest surviving main house:') : ''); },
  koht: (r, d) => `<dl class="naitajad"><div><dt>Condition</dt><dd>${SEISUND[r[2]]}</dd></div>${d.k ? `<div><dt>Parish</dt><dd>${esc(d.k)}</dd></div>` : ''}${d.s ? `<div><dt>Old names</dt><dd>${esc(d.s)}</dd></div>` : ''}</dl>${(t => t ? `<p>${t}</p>` : '')(MIS.find(([m]) => m.test(r[3]))?.[1])}`,
};
