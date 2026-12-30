// Riigi lehtede ühised võtted: silt kastis, kogu Eesti vaade koos ruumiga seletuse jaoks ja linna või valla valimine. Vajab alus.js, lava.js ja tervis.js; kaardiga lehel ka pind.js ja vallakaart.js
/** Tume kast kahe reaga, `b` on suuremalt; (x, y) on kasti ülemise serva keskkoht. Kast jääb joonise nähtavasse ossa. Annab [x, y, laius, kõrgus]. */
function margis(x, y, a, b, { k = MOB() ? 13 : 16, k2 = MOB() ? 17 : 24, v = '#ff9a5c', lai: lubatud } = {}) {
  const m = MOB(), r = vaba(); if (lubatud && laius(a, k, 600) > lubatud) { while (laius(a + '…', k, 600) > lubatud) a = a.slice(0, -1).trimEnd(); a += '…'; }
  const w = Math.max(laius(a, k, 600), laius(b, k2, 800)) + (m ? 20 : 28), h = k + k2 + (m ? 16 : 22), X = piir(m ? 6 : r.x - 14, W - 6 - w, x - w / 2), Y = piir(r.y, Math.max(r.y, r.y + r.h - h), y);
  kast(X, Y, w, h, m ? 11 : 14, 'rgba(16,22,58,.92)'); c.strokeStyle = 'rgba(223,230,245,.22)'; c.lineWidth = 1; c.stroke(); c.textAlign = 'center'; c.font = `600 ${k}px Bricolage, system-ui, sans-serif`; c.fillStyle = '#c3cdea'; c.fillText(a, X + w / 2, Y + k + (m ? 5 : 8));
  c.font = `800 ${k2}px Bricolage, system-ui, sans-serif`; c.fillStyle = v; c.fillText(b, X + w / 2, Y + k + k2 + (m ? 6 : 10)); c.textAlign = 'left'; return [X, Y, w, h];
}
/** Kogu Eesti vaade, mille all jääb `alt` punkti vabaks. */
const eestiRaam = alt => { const la = y => (Math.atan(Math.exp(y * Math.PI / 180)) * 2 - Math.PI / 2) * 180 / Math.PI, r = vaba(), [x0, a, x1, b] = KOGU_EESTI, y0 = laiuseks(a), y1 = laiuseks(b), s = Math.min(r.w / (x1 - x0), (r.h - alt) / (y1 - y0)), u = y1 + ((r.h - alt) / s - y1 + y0) / 2; return [x0, la(u - r.h / s), x1, la(u)]; };
/** Mis vallas või linnas koht on: aadressi enda andmed, muidu valla piirid; mere kohal lähim. */
function vallaks(k) {
  const n = k.kov === 'Toila vald' ? 'Jõhvi vald' : k.kov, a = n ? VALD.findIndex(v => v.n === n) : -1; if (a >= 0) return a; const [x, y] = yhikuks(k.x, k.y), b = VALD.findIndex(v => ringeSees(v.K, x, y)); if (b >= 0) return b;
  const kaugus = v => Math.min(...v.K.flatMap(P => P.map(p => (p[0] - x) ** 2 + (p[1] - y) ** 2))); let j = 0, d = 1e9; VALD.forEach((v, i) => { const u = kaugus(v); if (u < d) { d = u; j = i; } }); return j;
}
/** Ülariba otsing, asukohanupp, brauseri tagasinupp ja link lehel, kus valitakse linn või vald. `sea(i, k)`: valla number (-1: kogu Eesti) ja koht, kui inimene andis aadressi. Annab funktsiooni, millega valida valda kaardilt või loendist. */
function vallavalik(sea) {
  $('kaarditeade') || $('kaart').insertAdjacentHTML('afterend', '<p id="kaarditeade" class="kaarditeade" role="status" hidden></p>');
  let kirjuta; const algusesse = () => sea(-1), oma = k => VALD.some(v => v.n === k.t) ? undefined : k, naita = k => { sea(vallaks(k), oma(k)); document.querySelector('.sisu').scrollTop = 0; }, vali = k => { ajalukku(kohaAadress(k)); leheKoht(1); naita(k); }, tyhjaks = () => { kirjuta(''); ajalukku(location.pathname); algusesse(); };
  kirjuta = otsing($('otsi'), $('vasted'), aadressid, vali, algusesse); ajalugu.taasta = h => { const k = h && (ajalugu.kohad.get(h) || lingiKoht()); if (h && !k) return false; kirjuta(k ? k.t : ''); if (k) naita(k); else algusesse(); return true; };
  $('info').addEventListener('click', e => { if (e.target.closest('.tagasi')) tyhjaks(); }); const link = lingiKoht(); if (link) { kirjuta(link.t); onKoht(link); naita(link); } else { algusesse(); meenuta(k => { kirjuta(k.t); vali(k); }); }
  alusta((lon, lat) => kaardilt(lon, lat, k => { kirjuta(k.t); vali(k); }), Promise.resolve());
  return i => { if (i < 0) return tyhjaks(); const v = VALD[i], [x, y] = LEST.xy(v.x, (Math.atan(Math.exp(-v.y * Math.PI / 180)) * 2 - Math.PI / 2) * 180 / Math.PI); kirjuta(v.n); ajalukku(kohaAadress({ t: v.n, x, y })); sea(i); };
}
/** Otsing lehe enda loendist paneeli ülaosas (seadus, riik). `leia(sõnad)`: vasted [{ t, pikk, … }]. Annab funktsiooni, mis kirjutab nime väljale. */
function loendiotsing(id, kiri, nimi, leia, vali, tyhi) {
  $('info').insertAdjacentHTML('beforebegin', `<div class="otsi kohaotsi" role="search"><input id="${id}" type="text" data-koht="ei" placeholder="${kiri}" aria-label="${nimi}" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="search" role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="${id}-vasted"><ul id="${id}-vasted" class="vasted" role="listbox" aria-label="${nimi}" hidden></ul></div>`);
  return otsing($(id), $(`${id}-vasted`), async s => leia(s), vali, tyhi);
}
/** Üks koht pärast koma, ka siis, kui see on null: 48,0. */
const kymnendik = v => Number(v).toLocaleString(document.documentElement.lang === 'en' ? 'en-GB' : 'et-EE', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
/** Telefonis on värvide seletus kohe paneeli kohal; kui paneel on üles tõmmatud, seda ei ole näha. */
const paneelist = n => { const y = leht.getBoundingClientRect().top; return y < 180 ? -99 : y - n; };
