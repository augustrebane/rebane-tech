// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Valla või linna valimine lehtedel, mis võrdlevad omavalitsusi (rahvastik, palgakodu): loend maakondade kaupa, „Minu asukoht" ja otsing
const MAAK = ['Harju', 'Hiiu', 'Ida-Viru', 'Jõgeva', 'Järva', 'Lääne', 'Lääne-Viru', 'Põlva', 'Pärnu', 'Rapla', 'Saare', 'Tartu', 'Valga', 'Viljandi', 'Võru'];
/** Failis piirid.json on kujundi esimene punkt ja edasi vahed; siin saavad neist sajameetrised koordinaadid. */
const lahti = q => { let x = 0, y = 0; return q.map((v, i) => i % 2 ? y += v : x += v); };
/** Teeb valiku akna. D: andmed/rahvastik.json, kujud(): kõigi omavalitsuste kujundid, valitud(): praegune koht, vota(i): mida valikuga teha. Tagastab akna avaja. */
function vallavalik({ D, kujud, valitud, vota }) {
  document.querySelector('main').insertAdjacentHTML('beforeend', `<dialog id="vallad" class="vallad" aria-labelledby="vallad-p"><div class="vallad-pea"><h2 id="vallad-p" tabindex="-1">Pick a town (linn) or municipality (vald)</h2><button type="button" class="sulge" aria-label="Close" title="Close"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button><input id="vallaotsi" type="text" placeholder="Start typing a name" aria-label="Type the start of a municipality name" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="done" maxlength="40"><button type="button" class="nupp" id="asukoht"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5a7 7 0 0 1 7 7c0 5-7 12-7 12s-7-7-7-12a7 7 0 0 1 7-7zm0 4.5a2.6 2.6 0 1 0 0 5.2 2.6 2.6 0 0 0 0-5.2z"/></svg>My location</button><p id="kohateade" role="status"></p></div><div class="vallad-keri"><div class="vallad-loend" id="kohaloend"></div></div></dialog>`);
  const vallad = $('vallad'), teata = t => { $('kohateade').textContent = t; }, votaKoht = i => { vallad.close(); vota(i); };
  function loend() {
    const s = lame($('vallaotsi').value.trim()), sobib = n => { const L = lame(n).split(/[ -]/); return L.some((_, i) => L.slice(i).join(' ').startsWith(s.replace(/-/g, ' '))); }, R = MAAK.map((m, k) => [m, D.ov.map((_, i) => i).filter(i => D.mk[i] === k && (!s || sobib(D.ov[i])))]).filter(r => r[1].length);
    $('kohaloend').innerHTML = R.map(([m, L]) => `<section><h3>${m} County</h3><div>${L.map(i => `<button type="button" data-k="${i}"${i === valitud() ? ' aria-current="true"' : ''}>${esc(D.ov[i])}</button>`).join('')}</div></section>`).join(''); teata(R.length ? '' : 'No municipality has that name.');
  }
  /** Vald, kus seade praegu on. Selle leiab leht ise piiride järgi: asukohta kuhugi ei saadeta. */
  function siin() {
    if (!navigator.geolocation) return teata('This device does not share its location.'); teata('Finding your location …');
    navigator.geolocation.getCurrentPosition(async p => {
      let K; try { K = await kujud(); } catch { return teata('We could not find your location. Pick a place from the list.'); }
      const [x, y] = LEST.xy(p.coords.longitude, p.coords.latitude).map((v, i) => (v - [36e4, 637e4][i]) / 100), sees = k => k.reduce((s, q) => { for (let i = 0, j = q.length - 2; i < q.length; j = i, i += 2) if (q[i + 1] > y !== q[j + 1] > y && x < (q[j] - q[i]) * (y - q[i + 1]) / (q[j + 1] - q[i + 1]) + q[i]) s = !s; return s; }, false);
      let i = K.findIndex(sees); if (i < 0) { let m = 60; K.forEach((k, n) => k.forEach(q => { for (let j = 0; j < q.length; j += 2) { const d = Math.hypot(q[j] - x, q[j + 1] - y); if (d < m) { m = d; i = n; } } })); } // rannal või sillal: lähim vald kuni 6 km kaugusel
      if (i < 0) teata('You are not in Estonia right now. Pick a place from the list.'); else if (vallad.open) votaKoht(i);
    }, e => teata(e.code === 1 ? 'Location is blocked in your browser. Pick a place from the list.' : 'We could not find your location. Pick a place from the list.'), { timeout: 12000, maximumAge: 60000 });
  }
  $('vallaotsi').addEventListener('input', loend); $('asukoht').addEventListener('click', siin);
  $('vallaotsi').addEventListener('keydown', e => { if (e.key !== 'Enter' || e.isComposing) return; e.preventDefault(); const L = $('kohaloend').querySelectorAll('[data-k]'); if ($('vallaotsi').value.trim() && L.length) votaKoht(+L[0].dataset.k); else $('vallaotsi').blur(); });
  vallad.addEventListener('click', e => { const k = e.target.closest('[data-k]'); if (k) votaKoht(+k.dataset.k); else if (e.target === vallad || e.target.closest('.sulge')) vallad.close(); });
  return () => { $('vallaotsi').value = ''; loend(); vallad.showModal(); if (matchMedia('(pointer: fine)').matches) $('vallaotsi').focus(); else vallad.querySelector('h2').focus(); $('kohaloend').parentNode.scrollTop = 0; $('kohaloend').querySelector('[aria-current]')?.scrollIntoView({ block: 'center' }); };
}
/** Otsinguriba: vallad ja linnad on lehel olemas, aadressi leiab Maa- ja Ruumiamet. Tagastab funktsiooni, mis kirjutab nime ribale. */
function vallaotsing(D, vali) {
  ajalugu.taasta = () => true;
  return otsing($('otsi'), $('vasted'), async q => { const A = aadressid(q), s = lame(q), L = D.ov.map((t, i) => ({ t, i, pikk: MAAK[D.mk[i]] + ' County' })).filter(k => lame(k.t).startsWith(s)).slice(0, 4); try { return [...L, ...(await A).filter(k => D.ov.includes(k.kov))].slice(0, 8); } catch (e) { if (L.length) return L; throw e; } }, k => vali(k.i ?? D.ov.indexOf(k.kov)), () => vali(-1));
}
/** Valitud vald jääb selle külastuse ajaks meelde ja kehtib mõlemal lehel; muidu kodu järgi, mille inimene on ise valinud. */
const meelesVald = D => { let v; try { v = sessionStorage.getItem('vald'); } catch { /* salvestus keelatud */ } return D.ov.indexOf(v ?? valitudKoht()?.kov); }, jataVald = n => { try { sessionStorage.setItem('vald', n || ''); } catch { /* salvestus keelatud */ } };
