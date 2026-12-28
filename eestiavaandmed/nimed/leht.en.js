// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Nimede statistika: Statistikaameti rahvastikuregistri andmed 1. jaanuari 2026 seisuga, failid nime esitähe järgi (tooriistad/avaandmed/ajalugu.py)
const MK = ['Harju', 'Hiiu', 'Ida-Viru', 'Jõgeva', 'Järva', 'Lääne', 'Lääne-Viru', 'Põlva', 'Pärnu', 'Rapla', 'Saare', 'Tartu', 'Valga', 'Viljandi', 'Võru'], VAN = ['0–4', '5–9', '10–14', '15–19', '20–24', '25–29', '30–34', '35–39', '40–44', '45–49', '50–54', '55–59', '60–64', '65–69', '70–74', '75–79', '80–84', '85+'], KUUL = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const lahti = {}, voti = s => s.toLocaleUpperCase('et').normalize('NFC'), kirje = (n, L) => { const v = voti(n); for (const k in L) if (voti(k) === v) return [k, L[k]]; };
/** Nimede fail tuleb esitähe järgi, seega ei lähe kirjutatud nimi kuhugi. */
const taht = n => { const k = voti(n).codePointAt(0).toString(16); return lahti[k] ??= hangi(`andmed/${k}.json`).catch(e => { delete lahti[k]; if (/andmed/.test(e.message)) return { e: {}, p: {} }; throw e; }); };
const inimest = (m, n) => [m > 0 && `${nf(m)} ${m === 1 ? 'man' : 'men'}`, n > 0 && `${nf(n)} ${n === 1 ? 'woman' : 'women'}`].filter(Boolean).join(' and '), kohal = (m, n, a, b, e) => [m > 0 && a && `no. ${nf(a)} ${e ? 'for men' : 'among men'}`, n > 0 && b && `no. ${nf(b)} ${e ? 'for women' : 'among women'}`].filter(Boolean).join(' and ');
const tulbad = (L, silt) => { const max = Math.max(...L.map(l => l[1])); return `<ul class="nimeread" aria-label="${silt}">${L.map(([n, v]) => `<li><span>${n}</span><i style="--p:${(v / max * 100).toFixed(1)}%"></i><b>${nf(v, 1)}</b></li>`).join('')}</ul>`; };
function kaart(n, r, e) {
  const [m, w, km, kw, kesk, med, van, mk, kuud, pv] = r, K = MK.map((k, i) => [k + ' County', mk[i] || 0]).filter(k => k[1]).sort((a, b) => b[1] - a[1]), V = VAN.map((k, i) => [k, van[i] || 0]), kuu = kuud.length ? kuud.indexOf(Math.max(...kuud)) : -1, sum = Math.max(m, 0) + Math.max(w, 0);
  const F = [kesk && ['Average age', `${kesk}`], kuu >= 0 && ['Most born in', KUUL[kuu]], pv && ['Name day', pv.replace(/^(\d+)\. (\S+)/, (x, a, b) => a + ' ' + ({ jaanuar: 'January', veebruar: 'February', märts: 'March', aprill: 'April', mai: 'May', juuni: 'June', juuli: 'July', oktoober: 'October', november: 'November', detsember: 'December', august: 'August', september: 'September' }[b] || b))]].filter(Boolean);
  return `<section class="kast nimi"><p class="mut">${e ? 'First name' : 'Surname'}</p><h2>${esc(n)}</h2><p class="suur"><b>${nf(sum)}</b> ${m > 0 && w > 0 ? 'people' : m > 0 ? 'men' : 'women'}</p><p>${m > 0 && w > 0 ? inimest(m, w) + '. ' : ''}${kohal(m, w, km, kw, e) ? `By popularity: ${kohal(m, w, km, kw, e)}.` : ''}</p>${F.length ? `<dl class="naitajad">${F.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>` : ''}
${K.length ? `<h3>Where they live</h3><p class="mut">People named ${esc(n)} per 10,000 residents</p>${tulbad(K, 'Counties')}` : ''}${V.some(v => v[1]) ? `<h3>How old they are</h3><p class="mut">How many per 10,000 people of the same age</p>${tulbad(V, 'Ages')}` : ''}</section>`;
}
let jrk = 0;
async function naita(t) {
  const S = t.trim().replace(/\s+/g, ' ').split(' ').filter(Boolean).slice(0, 4), nr = ++jrk, V = $('vastus'), T = $('tulemus'); if (!S.length) { V.innerHTML = '<p>Type a name first.</p>'; T.innerHTML = ''; return; }
  V.innerHTML = '<p>Searching …</p>'; let O; try { O = await Promise.all(S.map(taht)); } catch { if (nr === jrk) V.innerHTML = '<p>The names could not be loaded right now. Please try again soon.</p>'; return; } if (nr !== jrk) return;
  // Mitme sõna puhul on viimane perekonnanimi ja ülejäänud eesnimed; ühe sõna puhul näitame mõlemat
  const L = [], puudu = []; S.forEach((s, i) => { const e = kirje(s, O[i].e), p = kirje(s, O[i].p), viimane = S.length > 1 && i === S.length - 1, R = S.length === 1 ? [e && [...e, 1], p && [...p, 0]] : viimane ? [p ? [...p, 0] : e && [...e, 1]] : [e ? [...e, 1] : p && [...p, 0]]; const H = R.filter(Boolean); if (H.length) L.push(...H); else puudu.push([s, viimane]); });
  if (S.length === 1) L.sort((a, b) => Math.max(b[1][0], 0) + Math.max(b[1][1], 0) - Math.max(a[1][0], 0) - Math.max(a[1][1], 0));
  V.innerHTML = (L.length ? `<p>${L.map(([n, r, e]) => `<b>${esc(n)}</b> is the ${e ? 'first name' : 'surname'} of ${nf(Math.max(r[0], 0) + Math.max(r[1], 0))} people.`).join(' ')}</p>` : '') + puudu.map(([s, p]) => `<p>“${esc(s)}” is not on our list. It may be rare. <a href="https://www.stat.ee/nimed/${p ? 'pere/' : ''}${encodeURIComponent(voti(s))}" target="_blank" rel="noopener">Look it up at Statistics Estonia</a></p>`).join('');
  T.innerHTML = L.map(l => kaart(...l)).join(''); T.classList.toggle('kaks', L.length > 1); history.replaceState(null, '', '#' + encodeURIComponent(S.join(' ')));
}
/** Otsing pakub nimesid esitähe järgi, levinumad ees; kirjutatud nimi läheb ka siis läbi, kui seda loendis ei ole. */
async function otsi(q) {
  const S = q.trim().replace(/\s+/g, ' ').split(' ').slice(0, 4), viim = S.at(-1), ees = S.slice(0, -1).join(' '), n = voti(viim), O = await taht(viim), M = new Map();
  for (const [o, e] of [['e', 1], ['p', 0]]) for (const [k, r] of Object.entries(O[o] || {})) if (voti(k).startsWith(n)) { const v = M.get(k) || [0, 0, 0]; v[e ? 0 : 1] = v[2] = Math.max(r[0], 0) + Math.max(r[1], 0); v[2] = v[0] + v[1]; M.set(k, v); }
  const R = [...M].sort((a, b) => (voti(b[0]) === n) - (voti(a[0]) === n) || (ees ? (b[1][1] - a[1][1]) : 0) || b[1][2] - a[1][2]).slice(0, 7).map(([k, [e, p]]) => ({ t: (ees ? ees + ' ' : '') + k, pikk: [e && `first name ${nf(e)}`, p && `surname ${nf(p)}`].filter(Boolean).join(', ') }));
  return R.length ? R : [{ t: S.join(' '), pikk: 'Look up this name' }];
}
const kirjuta = otsing($('otsi'), $('vasted'), otsi, x => naita(x.t));
document.querySelector('.kiibid').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { kirjuta(b.textContent); naita(b.textContent); } });
const algus = () => { let h = ''; try { h = decodeURIComponent(location.hash.slice(1)); } catch {} if (h && h.length < 60) { kirjuta(h); naita(h); } }; algus(); addEventListener('hashchange', algus);
