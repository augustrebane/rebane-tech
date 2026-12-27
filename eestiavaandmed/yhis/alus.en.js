// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Ühised abid kõigile avaandmete lehtedele
const $ = i => document.getElementById(i);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const nf = (n, d = 0) => Number(n).toLocaleString('en-GB', { maximumFractionDigits: d });
const pct = x => Math.round(x * 100) + '%';
const kp = d => { const [y, m, k] = d.split('-'); const M = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ')[m - 1]; return k ? `${+k} ${M} ${y}` : `${M} ${y}`; };
const vm = d => d < 1000 ? Math.round(d / 10) * 10 + ' m' : nf(d / 1000, 1) + ' km';
/** Täpitähtedeta kuju: „Kasmu" leiab ka Käsmu. */
const lame = s => norm(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const norm = s => s.toLocaleLowerCase('et').replace(/[.,]/g, ' ').replace(/\s+/g, ' ').trim();

// Andmed uuenevad harul „avaandmed"; kui sealt ei saa, siis lehe enda koopia
const VARSKE = 'https://raw.githubusercontent.com/augustrebane/rebane-tech/avaandmed/', malu = {};
const hangi = async (url, ms) => { const r = await fetch(url, ms ? { signal: AbortSignal.timeout(ms) } : {}); if (!r.ok) throw Error(url); return r.json(); };
const andmed = n => malu[n] ??= (location.hostname === 'rebane.tech' ? hangi(`${VARSKE}${n}.json`, 5000) : Promise.reject()).catch(() => hangi(`../andmed/${n}.json`)).catch(e => { delete malu[n]; throw e; });

// Aadressid: Maa- ja Ruumiameti In-ADS
const IN = 'https://inaadress.maaamet.ee/inaadress/gazetteer?';
const inads = async q => { const r = await fetch(IN + new URLSearchParams({ results: 8, ...q }), { signal: AbortSignal.timeout(8000) }), d = await r.json(); if (!r.ok && d.error !== 'EIEESTI') throw Error(d.error); return d.addresses || []; }; // EIEESTI: koht on väljaspool Eestit
const koht = a => ({ t: (a.aadresstekst || a.ipikkaadress.split(', ')[0]) + (a.aadresstekst ? ', ' + (a.omavalitsus === 'Tallinn' ? a.omavalitsus : a.asustusyksus || a.omavalitsus) : ''), pikk: a.ipikkaadress, x: +a.viitepunkt_x, y: +a.viitepunkt_y, lon: +a.viitepunkt_l, lat: +a.viitepunkt_b, asula: a.asustusyksus, kov: a.omavalitsus, mk: a.maakond, maja: !!a.aadresstekst, ehr: a.liikVal === 'EHITISHOONE' ? a.tunnus : '' });
const aadressid = async q => (await inads({ address: q })).map(koht).filter(k => k.x);

/** Valitud koht käib sama vahekaardi piires ühelt kaardilt teisele kaasa, et aadressi ei peaks uuesti kirjutama. */
const valitudKoht = () => { try { const k = JSON.parse(sessionStorage.getItem('koht')); return k && k.t && +k.x && +k.y ? k : null; } catch { return null; } };
const jataKoht = k => { try { k ? sessionStorage.setItem('koht', JSON.stringify(k)) : sessionStorage.removeItem('koht'); } catch { /* salvestus keelatud */ } };

/** Otsinguväli: `otsi(q)` annab loendi [{t, pikk}], valik läheb funktsiooni `vali`. */
function otsing(inp, ul, otsi, vali) {
  // Otsingu lõpus on alati rebane (avalehele); täidetud otsingus on selle ees tühjendamise nupp
  inp.insertAdjacentHTML('afterend', '<a class="reb" href="/en.html" aria-label="rebane.tech" title="rebane.tech"><img src="/favicon.svg" alt="" width="30" height="30"></a><button type="button" class="tyhjaks" aria-label="Clear search" title="Clear search"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button>');
  let L = [], k = 0, viimane = inp.value, jrk = 0, aeg, leitud = '', kohe = false;
  const kast = inp.parentNode, lahti = () => !ul.hidden, kinni = () => { ul.hidden = true; inp.setAttribute('aria-expanded', 'false'); inp.removeAttribute('aria-activedescendant'); };
  const joonista = teade => {
    ul.innerHTML = L.map((x, i) => `<li role="option" id="${ul.id}-${i}" aria-selected="${i === k}" data-i="${i}">${esc(x.t)}<small>${esc(x.pikk && x.pikk !== x.t ? x.pikk : '')}</small></li>`).join('') || `<li class="tyhi">${teade || 'Nothing found. Check the spelling.'}</li>`;
    ul.hidden = false; inp.setAttribute('aria-expanded', 'true'); if (L.length) inp.setAttribute('aria-activedescendant', `${ul.id}-${k}`);
  };
  const katki = () => { clearTimeout(aeg); ++jrk; kohe = false; };
  const vota = i => { if (!L[i]) return; katki(); viimane = inp.value = L[i].t; kinni(); inp.blur(); if (L[i].kov && L[i].x) jataKoht(L[i]); vali(L[i]); };
  /** Otsib väljal oleva teksti järgi. Vasted jäävad lahti ka siis, kui telefon klaviatuuri sulgeb ja väli fookuse kaotab. */
  const kysi = async () => {
    clearTimeout(aeg); const q = inp.value.trim(), nr = ++jrk; if (q.length < 2) return kinni();
    const ootab = setTimeout(() => { if (nr === jrk) { L = []; joonista('Searching …'); } }, kohe ? 0 : 500);
    let R = [], teade; try { R = await otsi(q); teade = R.teade; } catch { teade = 'Search is not responding. Please try again soon.'; } clearTimeout(ootab);
    if (nr !== jrk) return; L = R; k = 0; leitud = q; if (kohe && L.length) return vota(0); kohe = false; joonista(teade);
  };
  inp.addEventListener('input', () => { katki(); if (inp.value.trim().length < 2) return kinni(); aeg = setTimeout(kysi, 220); });
  inp.addEventListener('focus', () => { inp.select(); if (inp.value !== viimane && !lahti()) kysi(); });
  inp.addEventListener('keydown', e => {
    if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && lahti() && L.length) { e.preventDefault(); k = (k + (e.key === 'ArrowDown' ? 1 : -1) + L.length) % L.length; joonista(); }
    else if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); if (inp.value === viimane && !lahti()) return inp.blur(); if (lahti() && L.length && leitud === inp.value.trim()) vota(k); else { kohe = true; kysi(); } }
    else if (e.key === 'Escape') { katki(); kinni(); }
  });
  ul.addEventListener('mousedown', e => e.preventDefault());
  ul.addEventListener('click', e => { const l = e.target.closest('[data-i]'); if (l) vota(+l.dataset.i); });
  kast.querySelector('.tyhjaks').addEventListener('click', () => { katki(); viimane = inp.value = ''; kinni(); jataKoht(); if (location.hash) history.replaceState(null, '', location.pathname); inp.focus(); });
  // Loend läheb kinni, kui vajutatakse mujale või liigutakse klaviatuuriga edasi
  document.addEventListener('pointerdown', e => { if (!kast.contains(e.target)) { katki(); kinni(); } });
  kast.addEventListener('focusout', e => { if (e.relatedTarget && !kast.contains(e.relatedTarget)) { katki(); kinni(); } });
  return t => { katki(); viimane = inp.value = t; kinni(); };
}
const viga = (el, e) => { console.error(e); el.innerHTML = '<p>Could not load the data. Check your connection and reload the page.</p>'; };
// Telefonis kerib ülariba ise avatud leheni, muidu jääks see serva taha
{ const riba = document.querySelector('.tee'), praegu = riba?.querySelector('[aria-current]'); if (praegu) riba.scrollLeft = praegu.offsetLeft + praegu.offsetWidth / 2 - riba.clientWidth / 2; }
// Teine keel avaneb sama koha juures
document.addEventListener('click', e => { const a = e.target.closest?.('[data-keel]'); if (a) a.hash = location.hash; });
