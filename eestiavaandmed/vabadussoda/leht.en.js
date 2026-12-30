// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Vabadussõja mälestised kultuurimälestiste registrist (yhis/kohad.js teeb kaardi ja otsingu)
const LEHT = {
  ikoon: 'rist', varv: '#1f4e8c', nimetus: ['memorial site', 'memorial sites'], raadius: 15, siia: ['vanad:1935', 'parand', 'moisad', 'vanapilt'], juhu: 'Random story',
  ryhmad: [['Battle sites', 'Battle site', '#b3261e'], ['Memorials', 'Memorial', '#1f4e8c'], ['Graves and cemeteries', 'Grave or cemetery', '#17181a']],
  algus: K => `The War of Independence began on 28 November 1918. Fighting ended with the ceasefire of 3 January 1920 and the war with the Tartu Peace Treaty of 2 February 1920. The map shows ${nf(K.length)} protected memorials, battle sites and graves.`,
};
