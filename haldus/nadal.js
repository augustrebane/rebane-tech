'use strict';
/* Nädala kokkuvõte: seitse viimast päeva võrreldes eelmise seitsmega ja Facebooki tekst, mille omanik saab enne kopeerimist ära muuta.
   Tekst tuleb ridadest „Viimati parandatud“, sest need on külastajale kirjutatud ja omaniku kinnitatud. */
let failiread = null, postitus = null;
const loeRead = () => { failiread = []; json('/eestiavaandmed/andmed/uudised.json').then(d => { failiread = d.read; if (vaade === 'nadal') naita(); }, console.warn); };
const nadalaRead = () => { const a = Date.now() - 7 * PAEV; return [...new Set([...uudised.filter(u => u.aeg >= a).map(u => u.et), ...(failiread || []).filter(r => Date.parse(r.p + 'T12:00') >= a).map(r => r.et)])].filter(Boolean); };
function pakuTekst() {
  const R = nadalaRead().slice(0, 7), n = teated.filter(t => t.seis === 'tehtud' && t.o > Date.now() - 7 * PAEV).length;
  return `Mis on rebane.tech lehel uut 🦊\n\n${R.map(r => '✅ ' + r).join('\n')}\n${n ? `\nTänan kõiki, kes kirjutasid! Sinu ja teiste teadete järgi sai sel nädalal korda ${mitu(n, 'asi', 'asja')}.\n` : ''}\nMida peaks veel parandama? Kirjuta kommentaaridesse!\n\n👉 https://rebane.tech/eestiavaandmed/`;
}
VAATED.nadal = () => {
  if (!failiread) loeRead(); const p = Date.now(), kahe = (L, t) => [L.filter(x => x[t] > p - 7 * PAEV).length, L.filter(x => x[t] > p - 14 * PAEV && x[t] <= p - 7 * PAEV).length], M = avalik.muudatused || [], [nt, vt] = kahe(teated, 't'), nm = M.filter(m => m.t > p - 7 * PAEV).length, taisM = M.length > 90 && nm === M.length, V = vearead(), R = nadalaRead();
  const korda = teated.filter(t => t.seis === 'tehtud' && t.o > p - 7 * PAEV).length, rida = (n, j, a) => `<a class="r" href="#${a}"><div><b>${n}</b><small>${j}</small></div>${ik('nool', 18)}</a>`;
  return { pealkiri: 'Nädala kokkuvõte', jutt: `${paevake(p - 6 * PAEV)} kuni ${paevake(p)}`, arvud: [[kyla ? kyla.inimesi : '–', 'külastajat'], [nt, 'teadet'], [avalik.muudatused ? nm + (taisM ? '+' : '') : '–', 'muudatust']], html: `<div class="veerud"><div><section class="kaart"><h2>Nädal lühidalt</h2>
    ${kyla ? rida(`${kyla.inimesi} külastajat, ${kyla.vaatamisi} vaatamist`, kyla.lehed.length ? 'Enim vaadati: ' + esc(kyla.lehed.slice(0, 3).map(l => l[0]).join(', ')) : 'Vaatamisi ei olnud', 'seo') : rida('Külastused', 'Arvud tulevad, kui SEO töölaud on käima pandud', 'seo')}
    ${stat?.otsing ? rida(`Google’i otsingust ${mitu(stat.otsing.nyyd[0], 'klikk', 'klikki')} 28 päevaga`, muutus(stat.otsing.nyyd[0], stat.otsing.enne?.[0]) || 'esimesed arvud', 'seo') : ''}
    ${rida(`${mitu(nt, 'teade', 'teadet')}, korda sai ${korda}`, `eelmisel nädalal ${mitu(vt, 'teade', 'teadet')}`, 'teated')}
    ${rida(V.length ? mitu(V.length, 'viga külastajatel', 'viga külastajatel') : 'Külastajatel vigu ei olnud', V.length ? `kokku ${mitu(V.reduce((s, v) => s + (v.n || v.teateid), 0), 'kord', 'korda')}` : 'Lehed saadavad vea ise, kui see tekib', 'tervis')}</section></div>
    <div><section class="kaart"><h2>Tekst Facebooki</h2>${R.length || postitus !== null ? `<label for="postitus" class="mut">Muuda enne kopeerimist, kui soovid. Haldus ise midagi ei postita.</label><textarea id="postitus" rows="14">${esc(postitus ?? pakuTekst())}</textarea><div class="teod"><button type="button" class="nupp pea-nupp" data-n="kopeeri">Kopeeri tekst</button><button type="button" class="nupp" data-n="uus">Koosta uuesti</button></div>` : `<p class="jutt">Tekst tuleb ridadest „Viimati parandatud“, aga sel nädalal neid ei ole.</p><div class="teod"><a class="nupp" href="#juhtimine">Lisa rida</a></div>`}</section></div></div><div class="teod keskel"><a class="nupp" href="#tana">Tagasi</a></div>` };
};
TEOD.nadal = b => { if (b.dataset.n === 'uus') { postitus = null; return naita(); } if (b.dataset.n === 'kopeeri') kopeeri($('postitus').value); };
$('sisu').addEventListener('input', e => { if (e.target.id === 'postitus') postitus = e.target.value; });
