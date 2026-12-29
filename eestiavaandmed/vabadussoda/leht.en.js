// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Vabadussõja mälestised kultuurimälestiste registrist (yhis/kohad.js teeb kaardi ja otsingu)
const LEHT = {
  ikoon: 'rist', varv: '#1f4e8c', nimetus: ['memorial site', 'memorial sites'], raadius: 15, siia: ['vanad:1935', 'parand', 'moisad', 'vanapilt'], juhu: 'Random story',
  ryhmad: [['Battle sites', 'Battle site', '#b3261e'], ['Memorials', 'Memorial', '#1f4e8c'], ['Graves and cemeteries', 'Graves and cemetery', '#17181a']],
  algus: K => `The War of Independence lasted from 28 November 1918 to 3 January 1920. The map shows ${nf(K.length)} protected memorials, battle sites and graves.`,
};
