// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Vanad fotod Wikimedia Commonsist: ainult vabad litsentsid, koht failist või Wikidatast (yhis/kohad.js teeb kaardi ja otsingu)
let naidatud = 0;
const vanad = (r, d, pane, i) => { naidatud = i; pane('vana', pilt(d.f[i][0], r[NIMI], String(d.f[i][1])), '<p class="mut">The photo could not be loaded right now. Please try again soon.</p>'); document.querySelectorAll('#aastad button').forEach((b, j) => b.setAttribute('aria-pressed', j === i)); };
const LEHT = {
  ikoon: 'pilt', varv: '#7a5238', nimetus: ['place with an old photo', 'places with old photos'], raadius: 5, siia: ['vanad:1935', 'fotod', 'moisad', 'raudteed'], lood: true, juhu: 'Random photo', yhes: true,
  ryhmad: [['Oldest photo before 1918', 'Old photo', '#7a3b12'], ['Oldest photo 1918–1940', 'Old photo', '#c26a12'], ['Oldest photo 1941–1991', 'Old photo', '#14708f']],
  algus: K => { const n = K.reduce((s, r) => s + r[5].f.length, 0), a = Math.min(...K.map(r => r[5].f[0][1])); return `${nf(n)} old photos from ${nf(K.length)} places. The oldest is from ${a}. Type your address and see what was photographed near you.`; },
  koht: (r, d) => `<div id="vana"><p class="mut">Loading the picture …</p></div>${d.f.length > 1 ? `<div class="kiibid" id="aastad" role="group" aria-label="Year of photo">${d.f.map(([, a], i) => `<button type="button" aria-pressed="${!i}">${a}</button>`).join('')}</div>` : ''}<div id="uus"></div>`,
  avatud: (r, d, pane) => { vanad(r, d, pane, 0); if (d.n) pane('uus', pilt(d.n, r[NIMI], 'Later'), ''); const G = $('aastad'); if (G) G.onclick = e => { const b = e.target.closest('button'); if (b) vanad(r, d, pane, [...G.children].indexOf(b)); }; },
};
