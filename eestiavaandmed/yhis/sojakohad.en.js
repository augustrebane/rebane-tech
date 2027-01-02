// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Lehtede „Lahingud“, „Metsavennad“ ja „Sõja jäljed“ ühine osa: kakskeelsed tekstid andmefailis, faktiread ja pärandkoha lugu lehe parand/ failidest
const KEELES = +(document.documentElement.lang === 'en'), meie = v => Array.isArray(v) ? v[KEELES] : v;
const kakskeelsed = async () => { const d = await hangi('kohad.json'); d.k.forEach(r => { r[3] = (KEELES && r[5].e) || meie(r[3]); r[4] = meie(r[4]); }); return d; };
const faktiread = (L, klass = '') => `<dl class="sojafakt ${klass}">${L.filter(([, v]) => v).map(([a, b]) => `<div><dt>${a}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl>`;
/** Lahing: lühike lugu ja kolm fakti. */
const lahinguLugu = d => d.s ? `<p class="lugu">${esc(meie(d.s))}</p>${faktiread([['When', meie(d.a)], ['Who fought', meie(d.p)], ['Result', meie(d.t)]], 'lood')}${d.u ? '<p class="mut">The exact place is not known. The mark on the map is approximate.</p>' : ''}` : '';
const OLEK = ['', 'Well preserved', 'Mostly preserved', 'Partly preserved', 'Little is left', 'Only traces can be seen', 'Destroyed, no traces left'];
const parandiKoht = d => d.q ? '<div id="parandilugu"><p class="mut">Loading the story …</p></div>' : '';
/** Loeb pärandkoha loo siis, kui koht avatakse. kehtib() ütleb, kas sama koht on veel lahti. */
const parandiLugu = async (d, kehtib) => {
  if (!d.q) return; const i = d.q.indexOf('.'); let L; try { L = await hangi(`../parand/lood/${d.q.slice(0, i)}.json`); } catch (e) { console.warn(e); if (kehtib()) $('parandilugu').innerHTML = '<p class="mut">The story could not be loaded right now.</p>'; return; } if (!kehtib()) return;
  const r = L.find(x => x[0] === +d.q.slice(i + 1)) || []; $('parandilugu').innerHTML = (r[4] ? `<p class="lugu" lang="et">${esc(r[4])}</p>` : '') + (r[5] ? `<div class="rohk"><p style="margin:0">${r[4] ? '<strong>On site:</strong> ' : ''}<span lang="et">${esc(r[5])}</span></p></div>` : '') + (r[3] ? `<p>${OLEK[r[3]]}.</p>` : '') + (!r[4] && !r[5] ? '<p class="mut">No story has been written down about this place.</p>' : '');
};
