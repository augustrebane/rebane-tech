// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Laevavrakid: riigi kaitse all olevad vrakid kultuurimälestiste registrist (yhis/kohad.js teeb kaardi ja otsingu)
const LEHT = {
  ikoon: 'vrakk', varv: '#14506e', nimetus: ['wreck', 'wrecks'], raadius: 30, merel: true, siia: ['tuletornid', 'laevad', 'meri', 'saared'], juhu: 'Random ship',
  ryhmad: [['Submarines', 'Submarine', '#17181a'], ['Warships', 'Naval ship', '#b3261e'], ['Cargo and other ships', 'Cargo ship', '#b0760f'], ['Sailing ships', 'Sailing ship', '#14708f'], ['Unnamed wrecks', 'Unnamed wreck', '#6c7a89']],
  algus: K => `${nf(K.length)} protected shipwrecks: sailing ships, submarines, warships and steamers. Tap a marker to see which ship is there.`,
  /** Alguses: mitu mida on (vajutus näitab kaardil ainult neid) ja laevad, millel on pikem lugu. */
  algusLisa: K => {
    const R = LEHT.ryhmad.map(([n, , v], i) => [n, v, K.filter(r => r[2] === i).length, i]), max = Math.max(...R.map(x => x[2])), L = K.map((r, i) => i).filter(i => K[i][5].w && K[i][2] < 4 && sobib(K[i])), V = [2, 1, 3].flatMap(g => L.filter(i => K[i][2] === g)).sort((a, b) => !!K[b][5].p - !!K[a][5].p);
    return `<h2>What kinds of ships are they?</h2><ul class="liigid">${R.map(([n, v, a, i]) => `<li><button type="button" data-l="${i}" aria-pressed="${ryhm === String(i)}"><span>${n}</span><i style="--p:${(a / max * 100).toFixed(0)}%;--c:${v}"></i><b>${a}</b></button></li>`).join('')}</ul>${V.length ? `<h2>Ships with a story</h2><ul class="kohad">${V.slice(0, 8).map(i => rida(i, nimi(K[i]), `${liik(K[i])}, ${asukoht(K[i][4]).replace(/^N/, 'n')}`, '')).join('')}</ul>` : ''}`;
  },
  klikk: l => { $('ryhm').value = ryhm === l ? '' : l; $('ryhm').dispatchEvent(new Event('change')); $('info').querySelector(`[data-l="${l}"]`)?.focus({ preventScroll: true }); },
  koht: (r, d) => d.w ? '' : `<p>${r[2] === 4 ? 'The registry does not give this ship’s name.' : 'We do not have a longer story for this ship.'}</p>`,
};
