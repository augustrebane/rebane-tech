// Kus saab lõket teha: RMK ettevalmistatud lõkkekohad. Kaardi ja otsingu teeb yhis/kohad.js, andmed ja kirjeldused yhis/rmk.js
const RYHMAD = [['Lõkkekohad', 'Lõkkekoht', '#c0392b'], ['Telkimisalad', 'Telkimisala', '#7a4fb0'], ['Raja, onni või torni juures', 'Lõkkekoht raja juures', '#8a5a1f']], on = c => r => r[5].o.f.includes(c);
const LEHT = {
  markus: rmkMarkus, avanes: rmkLisad, lahkus: radaLahti,
  ikoon: 'tuli', varv: '#c0392b', nimetus: ['lõkkekoht', 'lõkkekohta'], raadius: 15, siia: ['matk', 'suplus', 'loomad', 'bussiga'], lood: true, juhu: 'Juhuslik lõkkekoht', yhes: true, ryhmad: RYHMAD, margid: ['tuli', 'telk', 'tuli'], kaardile: rmkKaart,
  andmed: () => rmkKohad((l, o) => l === 4 ? 0 : l === 5 ? 1 : /[kl]/.test(o.f) && l !== 7 ? 2 : -1), filtrid: [['kat', 'Varjualune', on('a')], ['grill', 'Grillrest', on('g')], ['puu', 'Puukuur', on('u')], ['vesi', 'Vesi lähedal', on('W')], ['wc', 'Käimla', on('q')], ['telk', 'Telgi koht', r => r[5].o.t > 0]],
  pea: K => ['Kus saab metsas lõket teha?', `RMK kaardil on ${nf(K.length)} kohta, kuhu on lõkkease valmis tehtud.`],
  algus: () => 'Lõket tohib teha ainult selleks valmis tehtud kohas. Suure tuleohu ajal ei tohi seda teha ka seal: vaata enne minekut Keskkonnaagentuuri tuleohukaarti.',
  algusLisa: K => { const L = [['Varjualune', 'a'], ['Grillrest', 'g'], ['Puukuur', 'u'], ['Käimla', 'q'], ['Vesi lähedal', 'W']].map(([n, c]) => [K.filter(r => sobib(r) && on(c)(r)).length, n]), kokku = K.filter(sobib).length; return kokku ? `<h2>Mis lõkkekohas on? <small>Kohtade arv, kokku ${nf(kokku)}</small></h2><ul class="faktid">${L.map(([n, t]) => `<li><span>${t}</span><b>${nf(n)}</b></li>`).join('')}</ul>` : '<p class="suur">Sellist kohta ei ole.<small>Võta mõni valik maha.</small></p>'; },
  koht: (r, { o }) => rmkArvud([['Lõkkease', on('k')(r) ? 'katusega' : on('l')(r) ? 'lahtine' : ''], ['Telke', o.t && `kuni ${o.t}`]]) + rmkInfo(o) + '<p class="mut">RMK palub autoga tulijal oma puud või grillsöe kaasa võtta. Puud ei pruugi kohapeal alati olla.</p>',
};
