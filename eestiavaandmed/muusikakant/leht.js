// Kus muusikud on sündinud (kohad.json teeb tooriistad/avaandmed/muusika.py; kaart ja otsing yhis/kohad.js)
// kohad.json: a [ametid]; k [[koht, x, y, [[nimi, [ametite numbrid], siht]]]]; siht: 1 on bändides, 2 on laulude autor
let AMET = []; const SUUR = s => s.replace(/^./, t => t.toUpperCase()), muusikuid = n => `${nf(n)} ${n === 1 ? 'muusik' : 'muusikut'}`;
const LEHT = {
  ikoon: 'muusik', varv: '#74366f', nimetus: ['koht', 'kohta'], raadius: 20, siia: ['parand', 'murded', 'nimed'], ryhmad: [['Sünnikohad', 'Sünnikoht', '#74366f']], nimedAlates: 5, lood: true, juhu: 'Juhuslik koht',
  andmed: async () => { const d = await hangi('kohad.json'); AMET = d.a; return { k: d.k.map(([n, x, y, L]) => [x, y, 0, n, '', { l: muusikuid(L.length), s: L.map(m => m[0]).join(' '), L }]) }; },
  // Ringi sees on muusikute arv: mida rohkem, seda suurem ja tumedam
  suurus: r => r[5].L.length < 3 ? 5 : 8 + Math.sqrt(r[5].L.length) * 1.25, arv: r => r[5].L.length, toonid: [[1, '#c98fc0'], [6, '#a8609f'], [30, '#85417e'], [140, '#6a2c65'], [340, '#4f1c4b']], siht: () => false,
  leid: (r, q) => { const L = r[5].L.filter(m => lame(m[0]).includes(q)); return L.length ? `Siin on sündinud ${L.slice(0, 3).map(m => m[0]).join(', ')}${L.length > 3 ? ' ja teised' : ''}` : `Sünnikoht, ${r[5].l}`; },
  koht: (r, d) => `<h2>Kes on siin sündinud?</h2>${muusikuread(d.L)}`,
  juures: (k, L) => { const lahi = L.filter(l => l[1] < 20000), N = lahi.reduce((a, [i]) => a + K[i][5].L.length, 0), M = L.slice(0, 12).flatMap(([i]) => K[i][5].L.slice(0, 4).map(m => [...m, K[i][3]])).slice(0, 8); return `<h2>Muusikud sinu kandist</h2><p>${N ? `Kuni 20 km kaugusel on sündinud ${muusikuid(N)}.` : 'Andmete järgi ei ole kuni 20 km kaugusel ükski muusik sündinud.'} Lähimad on need:</p>${muusikuread(M)}`; },
  algus: K => `Kaardil on ${nf(K.length)} kohta, kus on sündinud ${nf(K.reduce((a, r) => a + r[5].L.length, 0))} muusikut, lauljat ja heliloojat. Arv ringis näitab, mitu neist on sealt pärit.`,
  algusLisa: K => `<h2>Kus on sündinud kõige rohkem muusikuid?</h2>${tulbaread(K.map((r, i) => [r[5].L.length, r[3], nf(r[5].L.length), i]).slice(0, 10), 'i')}`,
};
/** Nimede loend. Kui muusik on bändides või laulude autor, viib nimi sellele lehele. */
function muusikuread(L) {
  const rida = ([n, A, siht, koht]) => { const t = `<b>${esc(n)}</b><small>${SUUR([...A.map(i => AMET[i]), koht].filter(Boolean).join(', '))}</small>`; return `<li>${siht ? `<a href="../${siht === 1 ? 'muusikud' : 'laulukirjutajad'}/#${encodeURIComponent(n)}">${t}</a>` : `<span>${t}</span>`}</li>`; };
  return `<ul class="loorida">${L.slice(0, 40).map(rida).join('')}</ul>${L.length > 40 ? `<details class="veel"><summary>Näita kõiki (${L.length})</summary><ul class="loorida">${L.slice(40).map(rida).join('')}</ul></details>` : ''}`;
}
