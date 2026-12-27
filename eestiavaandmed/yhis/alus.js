// Ühised abid kõigile avaandmete lehtedele
const $ = i => document.getElementById(i);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const nf = (n, d = 0) => Number(n).toLocaleString('et-EE', { maximumFractionDigits: d });
const pct = x => Math.round(x * 100) + '%';
const kp = d => { const [y, m, k] = d.split('-'); return k ? `${+k}.${+m}.${y}` : `${+m}.${y}`; };
const vm = d => d < 1000 ? Math.round(d / 10) * 10 + ' m' : nf(d / 1000, 1) + ' km';
const norm = s => s.toLocaleLowerCase('et').replace(/[.,]/g, ' ').replace(/\s+/g, ' ').trim();

// Andmed uuenevad harul „avaandmed"; kui sealt ei saa, siis lehe enda koopia
const VARSKE = 'https://raw.githubusercontent.com/augustrebane/rebane-tech/avaandmed/', malu = {};
const hangi = async (url, ms) => { const r = await fetch(url, ms ? { signal: AbortSignal.timeout(ms) } : {}); if (!r.ok) throw Error(url); return r.json(); };
const andmed = n => malu[n] ??= (location.hostname === 'rebane.tech' ? hangi(`${VARSKE}${n}.json`, 5000) : Promise.reject()).catch(() => hangi(`../andmed/${n}.json`)).catch(e => { delete malu[n]; throw e; });

// Aadressid: Maa- ja Ruumiameti In-ADS
const IN = 'https://inaadress.maaamet.ee/inaadress/gazetteer?';
const inads = async q => (await hangi(IN + new URLSearchParams({ results: 8, ...q }), 8000)).addresses || [];
const koht = a => ({ t: (a.aadresstekst || a.ipikkaadress.split(', ')[0]) + (a.aadresstekst ? ', ' + (a.omavalitsus === 'Tallinn' || a.omavalitsus === a.asustusyksus ? a.omavalitsus : a.asustusyksus) : ''), pikk: a.ipikkaadress, x: +a.viitepunkt_x, y: +a.viitepunkt_y, lon: +a.viitepunkt_l, lat: +a.viitepunkt_b, asula: a.asustusyksus, kov: a.omavalitsus, mk: a.maakond });

/** Otsinguväli: `otsi(q)` annab loendi [{t, pikk}], valik läheb funktsiooni `vali`. */
function otsing(inp, ul, otsi, vali) {
  // Tühja otsingu lõpus on rebane (avalehele), täidetud otsingu lõpus tühjendamise nupp
  inp.insertAdjacentHTML('afterend', '<a class="reb" href="/" aria-label="rebane.tech" title="rebane.tech"><img src="/favicon.svg" alt="" width="30" height="30"></a><button type="button" class="tyhjaks" aria-label="Tühjenda otsing" title="Tühjenda otsing"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button>');
  inp.parentNode.querySelector('.tyhjaks').addEventListener('click', () => { inp.value = ''; inp.focus(); });
  let L = [], k = 0, viimane = inp.value, jrk = 0, aeg;
  const kinni = () => { ul.hidden = true; inp.setAttribute('aria-expanded', 'false'); inp.removeAttribute('aria-activedescendant'); };
  const joonista = teade => {
    ul.innerHTML = L.map((x, i) => `<li role="option" id="${ul.id}-${i}" aria-selected="${i === k}" data-i="${i}">${esc(x.t)}<small>${esc(x.pikk && x.pikk !== x.t ? x.pikk : '')}</small></li>`).join('') || `<li class="tyhi">${teade || 'Ei leidnud. Kontrolli kirjapilti.'}</li>`;
    ul.hidden = false; inp.setAttribute('aria-expanded', 'true'); if (L.length) inp.setAttribute('aria-activedescendant', `${ul.id}-${k}`);
  };
  const vota = i => { if (!L[i]) return; viimane = inp.value = L[i].t; kinni(); inp.blur(); vali(L[i]); };
  inp.addEventListener('input', () => {
    clearTimeout(aeg); const q = inp.value.trim(), nr = ++jrk; if (q.length < 2) return kinni();
    aeg = setTimeout(async () => { let R, viga; try { R = await otsi(q); } catch { R = []; viga = 'Otsing praegu ei vasta. Proovi varsti uuesti.'; } if (nr === jrk && document.activeElement === inp) { L = R; k = 0; joonista(viga); } }, 220);
  });
  inp.addEventListener('focus', () => { viimane = inp.value; inp.select(); });
  inp.addEventListener('keydown', e => {
    if (ul.hidden) return;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); k = (k + (e.key === 'ArrowDown' ? 1 : -1) + L.length) % (L.length || 1); joonista(); }
    else if (e.key === 'Enter') { e.preventDefault(); vota(k); } else if (e.key === 'Escape') { kinni(); }
  });
  ul.addEventListener('pointerdown', e => e.preventDefault());
  ul.addEventListener('click', e => { const l = e.target.closest('[data-i]'); if (l) vota(+l.dataset.i); });
  inp.addEventListener('blur', () => { ++jrk; kinni(); inp.value = viimane; });
  return t => { viimane = inp.value = t; };
}
const viga = (el, e) => { console.error(e); el.innerHTML = '<p>Andmete laadimine ei õnnestunud. Kontrolli ühendust ja laadi leht uuesti.</p>'; };
// Telefonis kerib ülariba ise avatud leheni, muidu jääks see serva taha
{ const riba = document.querySelector('.tee'), praegu = riba?.querySelector('[aria-current]'); if (praegu) riba.scrollLeft = praegu.offsetLeft + praegu.offsetWidth / 2 - riba.clientWidth / 2; }
