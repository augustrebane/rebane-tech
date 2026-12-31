// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Tuntud inimesed Vikipeediast: pildikaart ja lugu samal lehel. Kasutavad nimede ja sünnipäeva leht. Inimene on [artikkel, aasta(d), kes ta on, sama inglise keeles, pilt, pildi räsi]; enne peavad olema vaataja.js ja viki.js
/** Inimesed, kellest on artikkel eestikeelses Vikipeedias. */
const nimeosa = ([w]) => w.replace(/\s*\(.*?\)/, ''), jutuke = x => x[3];
const inimesekaart = x => `<button type="button" class="pildikaart inimene" data-w="${esc(x[0])}"><span>${x[4] ? `<img src="${pisipilt(x[4], x[5])}" alt="" loading="lazy" width="330" height="440">` : ''}<em aria-hidden="true">${esc(nimeosa(x).split(' ').map(s => s[0]).slice(0, 2).join(''))}</em></span><b>${esc(nimeosa(x))}</b><small>${esc([jutuke(x), x[1]].filter(Boolean).join(', '))}</small></button>`;
const INIMESED = new Map();
/** Inimese lugu samal lehel: pilt autoriga ja Vikipeedia algus. */
async function inimeseLugu(w) {
  const x = INIMESED.get(w) || [w, '', ''], d = document.createElement('dialog'); d.className = 'tutvustus klaas inimeselugu'; d.setAttribute('aria-labelledby', 'inimese-nimi'); d.tabIndex = -1;
  d.innerHTML = `<button type="button" class="sulge" aria-label="Close">${vnool('kinni')}</button><h2 id="inimese-nimi">${esc(nimeosa(x))}</h2>${x[1] || jutuke(x) ? `<p class="mut amet">${esc([jutuke(x), x[1]].filter(Boolean).join(', '))}</p>` : ''}${x[4] ? `<figure class="suur"><img src="${pisipilt(x[4], x[5])}" alt=""><figcaption></figcaption></figure>` : ''}<div id="viki"><p>Loading …</p></div>`;
  document.body.append(d); d.addEventListener('close', () => d.remove()); d.showModal(); d.focus();
  d.addEventListener('click', e => { if (e.target === d || e.target.closest('.sulge')) d.close(); const b = e.target.closest('[data-k=lugu]'); if (b) koguLugu(b, w, () => d.open); });
  if (x[4]) fotod([x[4]]).then(([f]) => { const g = d.querySelector('figure'); if (!f) return g.remove(); g.querySelector('img').src = f.url; g.querySelector('figcaption').innerHTML = f.all; }).catch(() => { d.querySelector('figcaption').innerHTML = `Photo: <a href="https://commons.wikimedia.org/wiki/File:${encodeURIComponent(x[4].replace(/ /g, '_'))}" target="_blank" rel="noopener">Wikimedia Commons</a>`; });
  const lugu = await viki(w).catch(() => ''); if (d.open) d.querySelector('#viki').innerHTML = lugu || `<p>The story could not be loaded right now. <a href="${vikiLink(w)}" target="_blank" rel="noopener" lang="en">Read on Wikipedia (in Estonian)</a></p>`;
}
