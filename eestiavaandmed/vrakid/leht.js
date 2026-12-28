// Laevavrakid: riigi kaitse all olevad vrakid kultuurimälestiste registrist (yhis/kohad.js teeb kaardi ja otsingu)
const LEHT = {
  ikoon: 'vrakk', varv: '#14506e', nimetus: ['vrakk', 'vrakki'], raadius: 30, merel: true, siia: ['tuletornid', 'laevad', 'meri', 'saared'], juhu: 'Juhuslik laev',
  ryhmad: [['Allveelaevad', 'Allveelaev', '#17181a'], ['Sõjalaevad', 'Sõjalaev', '#b3261e'], ['Kauba- ja muud laevad', 'Kaubalaev', '#b0760f'], ['Purjelaevad', 'Purjelaev', '#14708f'], ['Nimeta vrakid', 'Nimeta vrakk', '#6c7a89']],
  algus: K => `${nf(K.length)} riigi kaitse all olevat laevavrakki: purjelaevad, allveelaevad, sõjalaevad ja aurikud. Vajuta märgile ja vaata, mis laev seal on.`,
  koht: (r, d) => d.w ? '' : `<p>${r[2] === 4 ? 'Selle laeva nime ei ole registris kirjas.' : 'Selle laeva pikemat lugu meil ei ole.'}</p>`,
};
