// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Laevavrakid: riigi kaitse all olevad vrakid kultuurimälestiste registrist (yhis/kohad.js teeb kaardi ja otsingu)
const LEHT = {
  ikoon: 'vrakk', varv: '#14506e', nimetus: ['wreck', 'wrecks'], raadius: 30, merel: true, siia: ['tuletornid', 'laevad', 'meri', 'saared'], juhu: 'Random ship',
  ryhmad: [['Submarines', 'Submarine', '#17181a'], ['Warships', 'Naval ship', '#b3261e'], ['Cargo and other ships', 'Cargo ship', '#b0760f'], ['Sailing ships', 'Sailing ship', '#14708f'], ['Unnamed wrecks', 'Unnamed wreck', '#6c7a89']],
  algus: K => `${nf(K.length)} protected shipwrecks: sailing ships, submarines, warships and steamers. Tap a marker to see which ship is there.`,
  koht: (r, d) => d.w ? '' : `<p>${r[2] === 4 ? 'The registry does not give this ship\'s name.' : 'We do not have a longer story for this ship.'}</p>`,
};
