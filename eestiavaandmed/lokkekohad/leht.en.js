// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Kus saab lõket teha: RMK ettevalmistatud lõkkekohad. Kaardi ja otsingu teeb yhis/kohad.js, andmed ja kirjeldused yhis/rmk.js
const RYHMAD = [['Campfire sites', 'Campfire site', '#c0392b'], ['Campsites', 'Campsite', '#7a4fb0'], ['By a trail, cabin or tower', 'Campfire site by a trail', '#8a5a1f']], on = c => r => r[5].o.f.includes(c);
const LEHT = {
  markus: rmkMarkus, avanes: rmkLisad, lahkus: radaLahti,
  ikoon: 'tuli', varv: '#c0392b', nimetus: ['campfire site', 'campfire sites'], raadius: 15, siia: ['matk', 'suplus', 'loomad', 'bussiga'], lood: true, juhu: 'Random campfire site', yhes: true, ryhmad: RYHMAD, margid: ['tuli', 'telk', 'tuli'], kaardile: rmkKaart,
  andmed: () => rmkKohad((l, o) => l === 4 ? 0 : l === 5 ? 1 : /[kl]/.test(o.f) && l !== 7 ? 2 : -1), filtrid: [['kat', 'Shelter', on('a')], ['grill', 'Grill', on('g')], ['puu', 'Woodshed', on('u')], ['vesi', 'Water nearby', on('W')], ['wc', 'Toilet', on('q')], ['telk', 'Tent space', r => r[5].o.t > 0]],
  pea: K => ['Where can you light a campfire?', `The map of RMK, the State Forest Management Centre, has ${nf(K.length)} places with a ready-made fire pit.`],
  algus: () => 'You may light a fire only in a place made for it. When the fire risk is high, not even there: check the Environment Agency’s fire risk map before you go.',
  algusLisa: K => { const L = [['Shelter', 'a'], ['Grill', 'g'], ['Woodshed', 'u'], ['Toilet', 'q'], ['Water nearby', 'W']].map(([n, c]) => [K.filter(r => sobib(r) && on(c)(r)).length, n]), kokku = K.filter(sobib).length; return kokku ? `<h2>What do the sites have? <small>Number of places, ${nf(kokku)} in all</small></h2><ul class="faktid">${L.map(([n, t]) => `<li><span>${t}</span><b>${nf(n)}</b></li>`).join('')}</ul>` : '<p class="suur">There is no such place.<small>Remove some of the filters.</small></p>'; },
  koht: (r, { o }) => rmkArvud([['Fire pit', on('k')(r) ? 'covered' : on('l')(r) ? 'open' : ''], ['Tents', o.t && `up to ${o.t}`]]) + rmkInfo(o) + '<p class="mut">If you come by car, RMK asks you to bring your own firewood or charcoal. There may not always be wood at the site.</p>',
};
