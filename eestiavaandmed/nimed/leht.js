// Nimede statistika: Statistikaameti rahvastikuregistri andmed 1. jaanuari 2026 seisuga, failid nime esitähe järgi (tooriistad/avaandmed/ajalugu.py)
const MK = ['Harju', 'Hiiu', 'Ida-Viru', 'Jõgeva', 'Järva', 'Lääne', 'Lääne-Viru', 'Põlva', 'Pärnu', 'Rapla', 'Saare', 'Tartu', 'Valga', 'Viljandi', 'Võru'], VAN = ['0–4', '5–9', '10–14', '15–19', '20–24', '25–29', '30–34', '35–39', '40–44', '45–49', '50–54', '55–59', '60–64', '65–69', '70–74', '75–79', '80–84', '85+'], KUUL = ['jaanuaris', 'veebruaris', 'märtsis', 'aprillis', 'mais', 'juunis', 'juulis', 'augustis', 'septembris', 'oktoobris', 'novembris', 'detsembris'];
const lahti = {}, voti = s => s.toLocaleUpperCase('et').normalize('NFC'), kirje = (n, L) => { const v = voti(n); for (const k in L) if (voti(k) === v) return [k, L[k]]; };
/** Nimede fail tuleb esitähe järgi, seega ei lähe kirjutatud nimi kuhugi. */
const taht = n => { const k = voti(n).codePointAt(0).toString(16); return lahti[k] ??= hangi(`andmed/${k}.json`).catch(e => { delete lahti[k]; if (/andmed/.test(e.message)) return { e: {}, p: {} }; throw e; }); };
const inimest = (m, n) => [m > 0 && `${nf(m)} ${m === 1 ? 'mees' : 'meest'}`, n > 0 && `${nf(n)} ${n === 1 ? 'naine' : 'naist'}`].filter(Boolean).join(' ja '), kohal = (m, n, a, b, e) => [m > 0 && a && `${nf(a)}. ${e ? 'mehenimi' : 'kohal meeste seas'}`, n > 0 && b && `${nf(b)}. ${e ? 'naisenimi' : 'kohal naiste seas'}`].filter(Boolean).join(' ja ');
const tulbad = (L, silt) => { const max = Math.max(...L.map(l => l[1])); return `<ul class="nimeread" aria-label="${silt}">${L.map(([n, v]) => `<li><span>${n}</span><i style="--p:${(v / max * 100).toFixed(1)}%"></i><b>${nf(v, 1)}</b></li>`).join('')}</ul>`; };
function kaart(n, r, e) {
  const [m, w, km, kw, kesk, med, van, mk, kuud, pv] = r, K = MK.map((k, i) => [k + 'maa', mk[i] || 0]).filter(k => k[1]).sort((a, b) => b[1] - a[1]), V = VAN.map((k, i) => [k, van[i] || 0]), kuu = kuud.length ? kuud.indexOf(Math.max(...kuud)) : -1, sum = Math.max(m, 0) + Math.max(w, 0);
  const F = [kesk && ['Keskmine vanus', `${kesk} aastat`], kuu >= 0 && ['Sündinud enim', KUUL[kuu]], pv && ['Nimepäev', pv]].filter(Boolean);
  return `<section class="kast nimi"><p class="mut">${e ? 'Eesnimi' : 'Perekonnanimi'}</p><h2>${esc(n)}</h2><p class="suur"><b>${nf(sum)}</b> ${m > 0 && w > 0 ? 'inimest' : m > 0 ? 'meest' : 'naist'}</p><p>${m > 0 && w > 0 ? inimest(m, w) + '. ' : ''}${kohal(m, w, km, kw, e) ? `Levinumate seas ${kohal(m, w, km, kw, e)}.` : ''}</p>${F.length ? `<dl class="naitajad">${F.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>` : ''}
${K.length ? `<h3>Kus nad elavad</h3><p class="mut">Mitu ${esc(n)} nimega inimest on iga 10 000 elaniku kohta</p>${tulbad(K, 'Maakonnad')}` : ''}${V.some(v => v[1]) ? `<h3>Kui vanad nad on</h3><p class="mut">Mitu iga 10 000 samas vanuses inimese kohta</p>${tulbad(V, 'Vanused')}` : ''}</section>`;
}
let jrk = 0;
async function naita(t) {
  const S = t.trim().replace(/\s+/g, ' ').split(' ').filter(Boolean).slice(0, 4), nr = ++jrk, V = $('vastus'), T = $('tulemus'); if (!S.length) { V.innerHTML = '<p>Kirjuta kõigepealt nimi.</p>'; T.innerHTML = ''; $('nimi').focus(); return; }
  V.innerHTML = '<p>Otsin …</p>'; let O; try { O = await Promise.all(S.map(taht)); } catch { if (nr === jrk) V.innerHTML = '<p>Nimesid ei saanud praegu laadida. Proovi varsti uuesti.</p>'; return; } if (nr !== jrk) return;
  // Mitme sõna puhul on viimane perekonnanimi ja ülejäänud eesnimed; ühe sõna puhul näitame mõlemat
  const L = [], puudu = []; S.forEach((s, i) => { const e = kirje(s, O[i].e), p = kirje(s, O[i].p), viimane = S.length > 1 && i === S.length - 1, R = S.length === 1 ? [e && [...e, 1], p && [...p, 0]] : viimane ? [p ? [...p, 0] : e && [...e, 1]] : [e ? [...e, 1] : p && [...p, 0]]; const H = R.filter(Boolean); if (H.length) L.push(...H); else puudu.push([s, viimane]); });
  if (S.length === 1) L.sort((a, b) => Math.max(b[1][0], 0) + Math.max(b[1][1], 0) - Math.max(a[1][0], 0) - Math.max(a[1][1], 0));
  V.innerHTML = (L.length ? `<p>${L.map(([n, r, e]) => `<b>${esc(n)}</b> on ${e ? 'eesnimi' : 'perekonnanimi'} ${nf(Math.max(r[0], 0) + Math.max(r[1], 0))} inimesel.`).join(' ')}</p>` : '') + puudu.map(([s, p]) => `<p>Nime „${esc(s)}“ meie loendis ei ole. See võib olla haruldane. <a href="https://www.stat.ee/nimed/${p ? 'pere/' : ''}${encodeURIComponent(voti(s))}" target="_blank" rel="noopener">Vaata Statistikaameti lehelt</a></p>`).join('');
  T.innerHTML = L.map(l => kaart(...l)).join(''); T.classList.toggle('kaks', L.length > 1); history.replaceState(null, '', '#' + encodeURIComponent(S.join(' ')));
}
$('vorm').addEventListener('submit', e => { e.preventDefault(); naita($('nimi').value); if (matchMedia('(pointer: coarse)').matches) $('nimi').blur(); });
document.querySelector('.kiibid').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { $('nimi').value = b.textContent; naita(b.textContent); } });
const algus = () => { let h = ''; try { h = decodeURIComponent(location.hash.slice(1)); } catch {} if (h && h.length < 60) { $('nimi').value = h; naita(h); } }; algus(); addEventListener('hashchange', algus);
