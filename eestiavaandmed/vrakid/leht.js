// Laevavrakid: riigi kaitse all olevad vrakid kultuurimälestiste registrist (yhis/kohad.js teeb kaardi ja otsingu)
const LEHT = {
  ikoon: 'vrakk', varv: '#14506e', nimetus: ['vrakk', 'vrakki'], raadius: 30, merel: true, siia: ['tuletornid', 'laevad', 'meri', 'saared'], juhu: 'Juhuslik laev',
  ryhmad: [['Allveelaevad', 'Allveelaev', '#17181a'], ['Sõjalaevad', 'Sõjalaev', '#b3261e'], ['Kauba- ja muud laevad', 'Kaubalaev', '#b0760f'], ['Purjelaevad', 'Purjelaev', '#14708f'], ['Nimeta vrakid', 'Nimeta vrakk', '#6c7a89']],
  algus: K => `${nf(K.length)} riigi kaitse all olevat laevavrakki: purjelaevad, allveelaevad, sõjalaevad ja aurikud. Vajuta märgile ja vaata, mis laev seal on.`,
  /** Alguses: mitu mida on (vajutus näitab kaardil ainult neid) ja laevad, millel on pikem lugu. */
  algusLisa: K => {
    const R = LEHT.ryhmad.map(([n, , v], i) => [n, v, K.filter(r => r[2] === i).length, i]), max = Math.max(...R.map(x => x[2])), L = K.map((r, i) => i).filter(i => K[i][5].w && K[i][2] < 4 && sobib(K[i])), V = [2, 1, 3].flatMap(g => L.filter(i => K[i][2] === g)).sort((a, b) => !!K[b][5].p - !!K[a][5].p);
    return `<h2>Mis laevad need on?</h2><ul class="liigid">${R.map(([n, v, a, i]) => `<li><button type="button" data-l="${i}" aria-pressed="${ryhm === String(i)}"><span>${n}</span><i style="--p:${(a / max * 100).toFixed(0)}%;--c:${v}"></i><b>${a}</b></button></li>`).join('')}</ul>${V.length ? `<h2>Laevad, millel on lugu</h2><ul class="kohad">${V.slice(0, 8).map(i => rida(i, nimi(K[i]), `${liik(K[i])}, ${asukoht(K[i][4]).replace(/^L/, 'l')}`, '')).join('')}</ul>` : ''}`;
  },
  klikk: l => { $('ryhm').value = ryhm === l ? '' : l; $('ryhm').dispatchEvent(new Event('change')); $('info').querySelector(`[data-l="${l}"]`)?.focus({ preventScroll: true }); },
  koht: (r, d) => d.w ? '' : `<p>${r[2] === 4 ? 'Selle laeva nime ei ole registris kirjas.' : 'Selle laeva pikemat lugu meil ei ole.'}</p>`,
};
