// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Ajas liikuv lugu lõuendil (martsirongid, baltikett, laulevrevolutsioon): suur nupp „Vaata algusest lõpuni“, liugur, tekst paneeli alguses, aadressiotsing ja tagasinupp. Vajab pind, alus, kaart, lava ja vallakaart
/** `tekst(v)` annab [pealkiri, lause] liuguri väärtuse kohta; `koht(k)` saab valitud aadressi või nulli ja võib anda [pealkiri, lause], mis seisab paneeli alguses, kuni liugurit liigutatakse; `klops(x, y)` lõuendi vajutus. Annab { L, riba, v(), vali(k), ytle([pealkiri, lause]) }. `aadress`: false, kui lehel aadressi ei otsita; `nupp`: tekst suurel nupul. */
function ajalava({ min = 0, max, samm = 1, v = min, nimi, tekst, silt, margid, mangi, peatused, muutus, joonista, klops, koht, aadress = true, suum, tulbad, nupp: nimetus = 'Watch from start to end', puhkab = v === max ? max : min }) {
  const PILT = [`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>${nimetus}`, '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zm6 0h4v14h-4z"/></svg>Pause']; let nyyd = v, vastus = null, kirjuta = () => {}, L;
  $('alapealkiri').insertAdjacentHTML('afterend', `<div id="soidunupud" class="soidunupud"><button type="button" class="nupp" id="sodakaima">${PILT[0]}</button></div><div id="ajad" class="ajad vaba soiduriba"></div>`);
  document.querySelector('.sisu').insertAdjacentHTML('afterbegin', '<div id="sammud" class="jutt"></div>'); const nupp = $('sodakaima'), jutt = $('sammud');
  // Teksti kast on kohe nii kõrge kui pikim tekst: liugurit vedades ei hüppa miski üles ega alla
  const mahuta = () => {
    const w = jutt.clientWidth; if (!w) return; const T = new Set(); for (let x = min; x <= max; x += samm) { const [a, b] = tekst(x); T.add(`<b>${a}</b><p>${b}</p>`); } if (T.size > 900) return;
    const e = document.createElement('div'); e.className = 'jutt'; e.style.cssText = `position:absolute;visibility:hidden;min-height:0;width:${w}px`; e.innerHTML = [...T].map(h => `<div style="display:flow-root">${h}</div>`).join(''); jutt.parentNode.append(e); const k = Math.max(...[...e.children].map(d => d.offsetHeight)); e.remove(); jutt.style.minHeight = `${Math.ceil(k)}px`; mahuta.w = w;
  };
  const kirja = () => { const [a, b] = vastus || tekst(nyyd), h = `<b>${a}</b><p>${b}</p>`; if (jutt._h === h) return; jutt._h = h; jutt.innerHTML = h; L?.nimi(`${$('pealkiri').textContent} ${a}`); };
  const riba = ajariba({ min, max, samm, v, nimi, tekst: x => tekst(x)[0], silt, margid, mangi, peatused, puhkab, tulbad, muutus: x => { nyyd = x; vastus = null; kirja(); muutus?.(x); L?.uuesti(); } });
  new MutationObserver(() => { nupp.innerHTML = PILT[+riba.kaib()]; }).observe($('ajad').querySelector('.mangi'), { childList: true }); nupp.addEventListener('click', e => { e.stopPropagation(); if (riba.kaib()) riba.peata(); else riba.mangi(); });
  $('kaarditeade') || $('kaart').insertAdjacentHTML('afterend', '<p id="kaarditeade" class="kaarditeade" role="status" hidden></p>');
  const sea = k => { vastus = koht?.(k) || null; kirja(); mahuta(); L?.uuesti(); }, vali = k => { ajalukku(kohaAadress(k)); sea(k); }, tyhjaks = () => { kirjuta(''); ajalukku(location.pathname); sea(null); };
  L = lava(joonista, { klops: klops && ((x, y) => klops(x, y)), ...(suum === undefined ? {} : { suum, kaart: suum }) }); kirja(); mahuta(); document.fonts?.ready.then(mahuta); new ResizeObserver(() => { if (jutt.clientWidth !== mahuta.w) mahuta(); }).observe(jutt);
  if (aadress) {
    $('info').addEventListener('click', e => { if (e.target.closest('.tagasi')) tyhjaks(); });
    kirjuta = otsing($('otsi'), $('vasted'), aadressid, k => { leheKoht(1); vali(k); }, () => sea(null)); ajalugu.taasta = h => { const k = h && (ajalugu.kohad.get(h) || lingiKoht()); if (h && !k) return false; kirjuta(k ? k.t : ''); sea(k || null); return true; };
    const link = lingiKoht(); if (link) { kirjuta(link.t); onKoht(link); sea(link); } else { sea(null); meenuta(k => { kirjuta(k.t); vali(k); }); }
    alusta((lon, lat) => kaardilt(lon, lat, k => { kirjuta(k.t); vali(k); }), Promise.resolve());
  }
  return { L, riba, v: () => nyyd, tyhjaks, vali: k => { kirjuta(k.t); onKoht(k); vali(k); }, ytle: q => { vastus = q; kirja(); } };
}
/** Käest kinni hoidvate inimeste rida, mis liigub `nihe` võrra vasakule. `k`: inimese kõrgus, `varv(i)`: riiete värv, `lipp(i)`: lipu kolm värvi või tühi. */
function inimrida(x0, x1, y, k, nihe, varv, lipp, t = 0) {
  const samm = k * .62, a = Math.floor(nihe / samm) - 1, n = Math.ceil((x1 - x0) / samm) + 3; c.lineCap = c.lineJoin = 'round'; c.save(); c.beginPath(); c.rect(x0, y - k * 2.2, x1 - x0, k * 2.4); c.clip();
  const koht = i => x0 + i * samm - nihe, suur = i => k * (.86 + ((i * 37 % 11 + 11) % 11) / 11 * .2), kiik = i => Math.sin(t / 900 + i * .55) * k * .018;
  for (let i = a; i < a + n; i++) { const x = koht(i), h = suur(i), z = koht(i + 1), g = suur(i + 1); c.strokeStyle = varv(i); c.lineWidth = k * .085; c.beginPath(); c.moveTo(x + h * .12, y - h * .68 + kiik(i)); c.quadraticCurveTo((x + z) / 2, y - Math.min(h, g) * .34 + kiik(i), z - g * .12, y - g * .68 + kiik(i + 1)); c.stroke(); }
  for (let i = a; i < a + n; i++) {
    const x = koht(i), h = suur(i), q = kiik(i), F = lipp?.(i); if (F) { c.strokeStyle = '#d8c9ae'; c.lineWidth = Math.max(1, k * .035); c.beginPath(); c.moveTo(x + h * .16, y - h * .5 + q); c.lineTo(x + h * .2, y - h * 1.95 + q); c.stroke(); F.forEach((v, j) => { c.fillStyle = v; c.beginPath(); for (let u = 0; u <= 8; u++) c.lineTo(x + h * .2 + u / 8 * k * .78, y - h * 1.95 + q + j * k * .165 + Math.sin(t / 420 + i + u * .7) * k * .022 * u / 4); for (let u = 8; u >= 0; u--) c.lineTo(x + h * .2 + u / 8 * k * .78, y - h * 1.95 + q + (j + 1) * k * .165 + Math.sin(t / 420 + i + u * .7) * k * .022 * u / 4); c.fill(); }); }
    c.fillStyle = '#1b2148'; c.fillRect(x - h * .085, y - h * .36, h * .07, h * .36); c.fillRect(x + h * .015, y - h * .36, h * .07, h * .36); c.fillStyle = varv(i); c.beginPath(); c.roundRect(x - h * .13, y - h * .76 + q, h * .26, h * .44, h * .09); c.fill(); c.fillStyle = ['#f0cdb0', '#e8bd9c', '#f5d8bf'][(i % 3 + 3) % 3]; c.beginPath(); c.arc(x, y - h * .88 + q, h * .1, 0, 7); c.fill(); c.fillStyle = ['#4a3524', '#c9a25a', '#2b2320', '#8a5a34', '#d9c08a'][(i % 5 + 5) % 5]; c.beginPath(); c.arc(x, y - h * .9 + q, h * .1, Math.PI * .95, Math.PI * 2.05); c.fill();
  }
  c.restore();
}
