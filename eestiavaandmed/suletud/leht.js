// RMK teated: mis rajad ja kohad on praegu suletud (andmed/metsateated.json, iga päev). Kaardi ja otsingu teeb yhis/kohad.js, kohad ja kirjeldused yhis/rmk.js
const RYHMAD = [['Suletud', 'Suletud', '#c0262d'], ['Osaliselt suletud', 'Osaliselt suletud', '#d9730d'], ['Hoiatused', 'Hoiatus', '#8a6d00'], ['Külastuskeskuste teated', 'Külastuskeskuse teade', '#3b628f']];
const mitu = (n, a, b) => n === 1 ? `1 ${a}` : `${nf(n)} ${b}`, kuni = r => r[5].T.map(t => t[4]).sort()[0];
let ILMA = [];   // teated, millele RMK ei ole kohta juurde pannud
const LEHT = {
  oma: true, avanes: rmkLisad, lahkus: radaLahti,
  ikoon: 'keeld', varv: '#c0262d', nimetus: ['teatega koht', 'teatega kohta'], raadius: 50, siia: ['matk', 'loomad', 'bussiga'], lood: true, juhu: 'Juhuslik teade', nimedAlates: 7.5, yhes: true, ryhmad: RYHMAD, kaardile: rmkKaart, valitud: rmkJoon,
  andmed: async () => {
    const [T, M] = await Promise.all([andmed('metsateated'), rmkTeated()]), d = await rmkKohad((l, o, nr) => M.has(nr) ? M.get(nr)[0][1] : -1); ILMA = T.read.filter(t => t[4] >= RMK_TANA && !t[5].length); return { ...d, seis: T.seis };
  },
  pea: K => { const n = i => K.filter(r => r[2] === i).length + ILMA.filter(t => t[1] === i).length; return ['Mis on metsas praegu suletud?', n(0) + n(1) ? `Suletud on ${mitu(n(0), 'koht', 'kohta')}${n(1) ? `, osaliselt suletud ${mitu(n(1), 'koht', 'kohta')}` : ''}.` : 'Praegu ei ole ükski rada suletud.']; },
  algus: () => 'Siin on RMK teated matkaradade, lõkkekohtade, tornide ja külastuskeskuste kohta. Vaata enne teele minekut, kas sinu koht on avatud.',
  algusLisa: K => RYHMAD.map(([h], g) => { const L = K.map((r, i) => [i, r]).filter(([, r]) => r[2] === g && sobib(r)).sort((a, b) => a[1][3].localeCompare(b[1][3], 'et')); return L.length ? `<h2>${h}</h2><ul class="kohad">${L.map(([i, r]) => rida(i, nimi(r), asukoht(r[4]), `kuni ${kp(kuni(r))}`)).join('')}</ul>` : ''; }).join('') + (ILMA.length && ryhm === '' ? `<h2>Teated, mida kaardil ei ole <small>RMK ei ole neile täpset kohta juurde märkinud</small></h2>${ILMA.map(rmkTeateKast).join('')}` : ''),
  koht: (r, d) => d.T.map(rmkTeateKast).join('') + rmkInfo(d.o),
};
