// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Liigi kood (CPV) aitab leida hankeid, mille pealkirjas otsisõna ei ole
const TEEMA=[[/korist|puhast|aknapes/,['909']],[/ehitus|ehita/,['45']],[/remon|renoveer|siseviim|viimistl|maalri|maalim|plaati/,['454','45453','4521']],[/katus/,['4526']],[/elekt/,['4531','5071']],[/torut|santeh|küt|ventil/,['4533','4233','5072']],[/halj|muru|aed|aia|niida/,['773','77211']],[/it$|tarkvar|programm|veebi/,['72','48']],[/leib|leiva|küpset|pagar/,['158']],[/toit|toidu|catering|köök|toitlust/,['55','15']],[/projekteer|arhitekt|insener/,['712','713','710']],[/koolit|kursus/,['80']],[/transp|vedu|veo|buss/,['60']],[/trük|kujund|reklaam/,['79']],[/turva|valve/,['797','351']],[/lume|libed|teehool|teede/,['9062','452331','5023']],[/mööb/,['391']],[/tõlk/,['7953']],[/auto|sõiduk/,['341','501']]];
const NAITED=['Koristame kontoreid ja koole','Teeme siseviimistlust ja väiksemaid remonditöid','Arendame veebilehti ja tarkvara','Hooldame haljasalasid ja niidame muru','Projekteerime hooneid','Pakume toitlustust'];
const STOP=new Set('meie teeme tee oleme pakume ettevõte firma ning või väiksemaid väikesed tööd töid tööde teenus teenused teenust teenuseid ja hooldame hoiame kool koole koolid kontor kontoreid hooneid maju'.split(' '));
const tyvi=q=>norm(q).replace(/[^\p{L}\s-]/gu,' ').split(/\s+/).filter(w=>w.length>1&&!STOP.has(w)).map(w=>w.length>6?w.slice(0,Math.max(5,w.length-4)):w.slice(0,Math.max(4,w.length-1)));
let D, n = 8;
try { $('too').value = localStorage.getItem('hankeradar') || NAITED[1]; } catch { $('too').value = NAITED[1]; }
function otsi() {
  const q = $('too').value, W = tyvi(q), cp = TEEMA.filter(([r]) => norm(q).split(' ').some(w => w.search(r) === 0)).flatMap(t => t[1]), nyyd = new Date(), raha = +$('raha').value, liik = $('liik').value;
  return D.map(h => {
    const a = ' ' + norm(h.n), b = ' ' + norm(h.d); let s = 0;
    for (const w of W) { if (w.length < 3 ? a.includes(` ${w} `) : a.includes(w)) s += 4; if (w.length >= 4 && b.includes(w)) s += 1; }
    const c = h.c.findIndex(k => cp.some(p => k.startsWith(p))); s += c === 0 ? 5 : c > 0 ? 2 : 0;
    return { ...h, s, dl: new Date(h.t.replace(' ', 'T')) };
  }).filter(h => (!W.length || h.s >= 3) && h.dl > nyyd && (!liik || h.y === liik) && (!raha || h.e && h.e <= raha)).sort((a, b) => b.s - a.s || a.dl - b.dl);
}
const LIIK = { services: 'Service', works: 'Works', supplies: 'Supplies' };
function joonista() {
  const R = otsi(); for (const b of $('naited').children) b.setAttribute('aria-pressed', b.textContent === $('too').value);
  $('mitu').textContent = R.length ? `${nf(R.length)} ${R.length === 1 ? 'tender' : 'tenders'}, best matches first` : 'No suitable open tenders right now';
  $('loend').innerHTML = R.slice(0, n).map(h => { const d = Math.round((Date.parse(h.t.slice(0, 10)) - Date.parse(TANA_EE())) / 864e5), t = h.d && norm(h.d) !== norm(h.n) ? h.d.length > 230 ? h.d.slice(0, 230).replace(/\s\S*$/, '') + ' …' : h.d : ''; return `<article class="hange kast"><p class="ylal"><b class="tase ${d <= 7 ? 'kiire' : ''}">${d < 1 ? 'Deadline today' : d === 1 ? 'Deadline tomorrow' : `${d} days left`}</b><span>deadline ${kp(h.t.slice(0, 10))} at ${esc(h.t.slice(11))}</span></p><h3><a href="https://riigihanked.riik.ee/rhr-web/#/procurement/${encodeURIComponent(h.id)}/general-info">${esc(h.n)}</a></h3><p class="mut">${esc(h.o)}${h.g ? ', ' + esc(h.g) : ''}. ${LIIK[h.y] || ''}</p>${t && `<p class="kirjeldus">${esc(t)}</p>`}${h.e ? `<p class="hind">€${nf(h.e)}</p>` : '<p class="hind puudub">Value not published</p>'}</article>`; }).join('') || '<p>Describe the work in other words or remove the value limit.</p>';
  $('veel').hidden = R.length <= n;
}
/** Tänane päev Eestis, ka siis, kui vaataja on mujal. */
const TANA_EE = () => new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Tallinn' });
andmed('hanked').then(a => {
  D = a.read; $('seis').textContent = `Data as of ${kp(a.kuni || a.seis)}.`; $('naited').innerHTML = NAITED.map(t => `<button type="button">${t}</button>`).join('');
  const uus = () => { n = 8; try { localStorage.setItem('hankeradar', $('too').value); } catch { /* salvestus keelatud */ } joonista(); };
  $('naited').onclick = e => { if (e.target.matches('button')) { $('too').value = e.target.textContent; uus(); } };
  $('too').oninput = uus; $('raha').onchange = uus; $('liik').onchange = uus; $('veel').onclick = () => { n += 8; joonista(); }; joonista();
}).catch(e => viga($('loend'), e));
