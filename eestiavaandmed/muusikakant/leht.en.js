// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Kus muusikud on sündinud (kohad.json teeb tooriistad/avaandmed/muusika.py; kaart ja otsing yhis/kohad.js)
// kohad.json: a [ametid]; k [[koht, x, y, [[nimi, [ametite numbrid], siht]]]]; siht: 1 on bändides, 2 on laulude autor
let AMET = []; const SUUR = s => s.replace(/^./, t => t.toUpperCase()), muusikuid = n => `${nf(n)} ${n === 1 ? 'musician' : 'musicians'}`;
const LEHT = {
  ikoon: 'muusik', varv: '#74366f', nimetus: ['place', 'places'], raadius: 20, siia: ['parand', 'murded', 'nimed'], ryhmad: [['Birthplaces', 'Birthplace', '#74366f']], nimedAlates: 5, lood: true, juhu: 'Random place',
  andmed: async () => { const d = await hangi('kohad.json'); { const EN = { laulja: 'singer', helilooja: 'composer', laulukirjutaja: 'songwriter', dirigent: 'conductor', kitarrist: 'guitarist', pianist: 'pianist', trummar: 'drummer', bassist: 'bassist', viiuldaja: 'violinist', organist: 'organist', räppar: 'rapper', pillimees: 'folk musician', produtsent: 'producer', DJ: 'DJ', luuletaja: 'poet', kirjanik: 'writer', tõlkija: 'translator', näitleja: 'actor', muusikapedagoog: 'music teacher', muusik: 'musician' }; AMET = d.a.map(a => EN[a] || a); } return { k: d.k.map(([n, x, y, L]) => [x, y, 0, n, '', { l: muusikuid(L.length), s: L.map(m => m[0]).join(' '), L }]) }; },
  // Ringi sees on muusikute arv: mida rohkem, seda suurem ja tumedam
  suurus: r => r[5].L.length < 3 ? 5 : 8 + Math.sqrt(r[5].L.length) * 1.25, arv: r => r[5].L.length, toonid: [[1, '#c98fc0'], [6, '#a8609f'], [30, '#85417e'], [140, '#6a2c65'], [340, '#4f1c4b']], siht: () => false,
  leid: (r, q) => { const L = r[5].L.filter(m => lame(m[0]).includes(q)); return L.length ? `Born here: ${L.slice(0, 3).map(m => m[0]).join(', ')}${L.length > 3 ? ' and others' : ''}` : `Birthplace, ${r[5].l}`; },
  koht: (r, d) => `<h2>Who was born here?</h2>${muusikuread(d.L)}`,
  juures: (k, L) => { const lahi = L.filter(l => l[1] < 20000), N = lahi.reduce((a, [i]) => a + K[i][5].L.length, 0), M = L.slice(0, 12).flatMap(([i]) => K[i][5].L.slice(0, 4).map(m => [...m, K[i][3]])).slice(0, 8); return `<h2>Musicians from your area</h2><p>${N ? `${muusikuid(N)} ${N === 1 ? 'was' : 'were'} born within 20 km.` : 'The data has no musicians born within 20 km.'} These are the nearest:</p>${muusikuread(M)}`; },
  algus: K => `The map shows ${nf(K.reduce((a, r) => a + r[5].L.length, 0))} musicians, singers and composers in ${nf(K.length)} birthplaces. The number in the circle shows how many of them were born there.`,
  algusLisa: K => `<h2>Where were the most musicians born?</h2>${tulbaread(K.map((r, i) => [r[5].L.length, r[3], nf(r[5].L.length), i]).slice(0, 10), 'i')}`,
};
/** Nimede loend. Kui muusik on bändides või laulude autor, viib nimi sellele lehele. */
function muusikuread(L) {
  const rida = ([n, A, siht, koht]) => { const t = `<b>${esc(n)}</b><small>${SUUR([...A.map(i => AMET[i]), koht].filter(Boolean).join(', '))}</small>`; return `<li>${siht ? `<a href="../${siht === 1 ? 'muusikud' : 'laulukirjutajad'}/en.html#${encodeURIComponent(n)}">${t}</a>` : `<span>${t}</span>`}</li>`; };
  return `<ul class="loorida">${L.slice(0, 40).map(rida).join('')}</ul>${L.length > 40 ? `<details class="veel"><summary>Show all (${L.length})</summary><ul class="loorida">${L.slice(40).map(rida).join('')}</ul></details>` : ''}`;
}
