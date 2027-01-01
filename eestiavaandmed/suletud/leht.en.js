// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// RMK teated: mis rajad ja kohad on praegu suletud (andmed/metsateated.json, iga päev). Kaardi ja otsingu teeb yhis/kohad.js, kohad ja kirjeldused yhis/rmk.js
const RYHMAD = [['Closed', 'Closed', '#c0262d'], ['Partly closed', 'Partly closed', '#d9730d'], ['Warnings', 'Warning', '#8a6d00'], ['Visitor centre notices', 'Visitor centre notice', '#3b628f']];
const mitu = (n, a, b) => n === 1 ? `1 ${a}` : `${nf(n)} ${b}`, kuni = r => r[5].T.map(t => t[4]).sort()[0];
let ILMA = [];   // teated, millele RMK ei ole kohta juurde pannud
const LEHT = {
  oma: true, avanes: rmkLisad, lahkus: radaLahti,
  ikoon: 'keeld', varv: '#c0262d', nimetus: ['place with a notice', 'places with a notice'], raadius: 50, siia: ['matk', 'loomad', 'bussiga'], lood: true, juhu: 'Random notice', nimedAlates: 7.5, yhes: true, ryhmad: RYHMAD, kaardile: rmkKaart, valitud: rmkJoon,
  andmed: async () => {
    const [T, M] = await Promise.all([andmed('metsateated'), rmkTeated()]), d = await rmkKohad((l, o, nr) => M.has(nr) ? M.get(nr)[0][1] : -1); ILMA = T.read.filter(t => t[4] >= RMK_TANA && !t[5].length); return { ...d, seis: T.seis };
  },
  pea: K => { const n = i => K.filter(r => r[2] === i).length + ILMA.filter(t => t[1] === i).length; return ['What is closed in the forest now?', n(0) + n(1) ? `${mitu(n(0), 'place is', 'places are')} closed${n(1) ? `, ${mitu(n(1), 'is', 'are')} partly closed` : ''}.` : 'No trail is closed right now.']; },
  algus: () => 'These are notices from RMK, the State Forest Management Centre, on hiking trails, campfire sites, towers and visitor centres. Check that your place is open before you set out.',
  algusLisa: K => RYHMAD.map(([h], g) => { const L = K.map((r, i) => [i, r]).filter(([, r]) => r[2] === g && sobib(r)).sort((a, b) => a[1][3].localeCompare(b[1][3], 'et')); return L.length ? `<h2>${h}</h2><ul class="kohad">${L.map(([i, r]) => rida(i, nimi(r), asukoht(r[4]), `until ${kp(kuni(r))}`)).join('')}</ul>` : ''; }).join('') + (ILMA.length && ryhm === '' ? `<h2>Notices not on the map <small>RMK gives no exact place for these</small></h2>${ILMA.map(rmkTeateKast).join('')}` : ''),
  koht: (r, d) => d.T.map(rmkTeateKast).join('') + rmkInfo(d.o),
};
