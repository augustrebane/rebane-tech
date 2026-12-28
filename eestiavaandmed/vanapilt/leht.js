// Vanad fotod Wikimedia Commonsist: ainult vabad litsentsid, koht failist või Wikidatast (yhis/kohad.js teeb kaardi ja otsingu)
let naidatud = 0;
const vanad = (r, d, pane, i) => { naidatud = i; pane('vana', pilt(d.f[i][0], r[NIMI], String(d.f[i][1])), '<p class="mut">Pilti ei saanud praegu laadida. Proovi varsti uuesti.</p>'); document.querySelectorAll('#aastad button').forEach((b, j) => b.setAttribute('aria-pressed', j === i)); };
const LEHT = {
  ikoon: 'pilt', varv: '#7a5238', nimetus: ['vana pildiga koht', 'vanade piltidega kohta'], raadius: 5, siia: ['vanad:1935', 'fotod', 'moisad', 'raudteed'], lood: true, juhu: 'Juhuslik pilt', yhes: true,
  ryhmad: [['Vanim pilt enne 1918', 'Vana pilt', '#7a3b12'], ['Vanim pilt 1918–1940', 'Vana pilt', '#c26a12'], ['Vanim pilt 1941–1991', 'Vana pilt', '#14708f']],
  algus: K => { const n = K.reduce((s, r) => s + r[5].f.length, 0), a = Math.min(...K.map(r => r[5].f[0][1])); return `${nf(n)} vana fotot ${nf(K.length)} kohast. Vanim on aastast ${a}. Kirjuta oma aadress ja vaata, millest sinu lähedal pilt on.`; },
  koht: (r, d) => `<div id="vana"><p class="mut">Laen pilti …</p></div>${d.f.length > 1 ? `<div class="kiibid" id="aastad" role="group" aria-label="Pildi aasta">${d.f.map(([, a], i) => `<button type="button" aria-pressed="${!i}">${a}</button>`).join('')}</div>` : ''}<div id="uus"></div>`,
  avatud: (r, d, pane) => { vanad(r, d, pane, 0); if (d.n) pane('uus', pilt(d.n, r[NIMI], 'Hiljem'), ''); const G = $('aastad'); if (G) G.onclick = e => { const b = e.target.closest('button'); if (b) vanad(r, d, pane, [...G.children].indexOf(b)); }; },
};
