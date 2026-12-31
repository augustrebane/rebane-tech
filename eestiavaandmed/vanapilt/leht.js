// Vanad fotod Wikimedia Commonsist: ainult vabad litsentsid, koht failist või Wikidatast (yhis/kohad.js teeb kaardi, otsingu ja pildirea)
const LEHT = {
  ikoon: 'pilt', varv: '#7a5238', nimetus: ['vana pildiga koht', 'vanade piltidega kohta'], raadius: 5, siia: ['vanad:1935', 'fotod', 'moisad', 'raudteed'], lood: true, juhu: 'Juhuslik pilt', yhes: true,
  ryhmad: [['Vanim pilt enne 1918. aastat', 'Vana pilt', '#7a3b12'], ['Vanim pilt 1918–1940', 'Vana pilt', '#c26a12'], ['Vanim pilt 1941–1991', 'Vana pilt', '#14708f']],
  algus: K => { const n = K.reduce((s, r) => s + r[5].f.length, 0), a = Math.min(...K.map(r => r[5].f[0][1])); return `${nf(n)} vana fotot ${nf(K.length)} kohast. Vanim on umbes aastast ${a}. Kirjuta oma aadress ja vaata, millistest kohtadest sinu lähedal on vanu pilte.`; },
  foto: r => [r[5].f[0][0], String(r[5].f[0][1])],
  pildid: d => [...d.f.map(([f, a]) => [f, String(a)]), ...(d.n ? [[d.n, 'Hiljem']] : [])],
  // Aastad pildirea all: vajutus libistab õige pildini ja libistamine märgib õige aasta
  avatud: () => {
    const s = document.querySelector('.fotod-rida .rada-sisu'); if (!s || lahtised.length < 2) return; s.parentNode.insertAdjacentHTML('afterend', `<div class="kiibid" id="aastad" role="group" aria-label="Pildi aasta">${lahtised.map((x, i) => `<button type="button" data-a="${i}" aria-pressed="${!i}">${esc(x.silt)}</button>`).join('')}</div>`);
    const A = [...$('aastad').children], koht = i => s.children[i].offsetLeft - s.children[0].offsetLeft; $('aastad').onclick = e => { const b = e.target.closest('button'); if (b) s.scrollTo({ left: koht(A.indexOf(b)), behavior: sujuv() }); };
    s.addEventListener('scroll', () => { const lopus = s.scrollLeft > s.scrollWidth - s.clientWidth - 8, j = lopus ? s.children.length - 1 : [...s.children].reduce((p, _, i) => Math.abs(koht(i) - s.scrollLeft) < Math.abs(koht(p) - s.scrollLeft) ? i : p, 0); A.forEach((b, i) => b.setAttribute('aria-pressed', i === j)); }, { passive: true });
  },
};
