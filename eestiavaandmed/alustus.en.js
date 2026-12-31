// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Avaandmete esilehe alustus: kaks küsimust (kodukoht ja huvid). Valitud teemad tulevad märkide hulgas ette ning „Avasta“ ja rebase küsimused on nende lehtedest.
// Valik on ainult selles brauseris: localStorage „huvid“ on teemade tunnuste massiiv. Tühi massiiv tähendab, et inimene jättis valimata või pani kasti kinni. Statistikasse ega mujale see ei lähe.
const Alustus = (() => {
  const VOTI = 'huvid', nav = $('teemad'), MARGID = [...nav.children].filter(a => a.hash && a.hash !== '#lemmikud' && a.hash !== '#koik' && document.querySelector(`.teema${a.hash}`)), LOPP = [...nav.children].filter(a => !MARGID.includes(a)), tunnus = a => a.hash.slice(1);
  const sile = () => !matchMedia('(prefers-reduced-motion: reduce)').matches;
  let H = null, dialoog = null;
  const loe = () => { try { const h = JSON.parse(localStorage.getItem(VOTI)); H = Array.isArray(h) ? MARGID.map(tunnus).filter(k => h.includes(k)) : null; } catch { /* salvestus keelatud: valik kehtib, kuni leht on lahti */ } return H || []; };
  const jata = h => { H = h; try { localStorage.setItem(VOTI, JSON.stringify(h)); } catch { /* salvestus keelatud */ } };
  /** Valitud teemad ette, muidu jääb järjekord samaks. Märgid libisevad uude kohta. */
  const jarjesta = (liigub) => {
    const oma = a => !(H || []).includes(tunnus(a)), uus = [...MARGID].sort((a, b) => oma(a) - oma(b)), enne = new Map(liigub && sile() ? uus.map(a => [a, a.getBoundingClientRect()]) : []); nav.append(...uus, ...LOPP);
    const s = document.querySelector('.sakid'); if (s) for (const a of [...uus].reverse()) { const e = s.querySelector(`[href="${a.hash}"]`); if (e) s.prepend(e); }
    for (const [a, r] of enne) { const q = a.getBoundingClientRect(); if (q.x !== r.x || q.y !== r.y) a.animate([{ translate: `${r.x - q.x}px ${r.y - q.y}px` }, { translate: '0 0' }], { duration: 650, easing: 'cubic-bezier(.3, .8, .3, 1)' }); }
  };
  const naita = () => { $('alustus').hidden = !!H; const n = (H || []).length; $('avastajutt').firstChild.textContent = n ? 'Pages from the topics you chose.' : 'Pages from different topics every day.'; $('huvinupp').textContent = n ? 'Change' : 'Choose your topics'; };
  const uuenda = liigub => { jarjesta(liigub); naita(); avastused(true); vahetaKysimused(); };

  const RIST = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>';
  function ava(nr = 0) {
    if (dialoog) return; const d = dialoog = document.createElement('dialog'), V = new Set(loe()); d.className = 'tutvustus klaas sammuaken'; d.setAttribute('aria-labelledby', 'alustus-nimi'); document.body.append(d);
    const talleta = () => jata(MARGID.map(tunnus).filter(k => V.has(k)));   // iga vajutus jääb kohe meelde, akna võib igal hetkel sulgeda
    const samm = () => {
      d.innerHTML = `<button type="button" class="sulge" aria-label="Close">${RIST}</button><p class="samm"><span>${nr + 1}/2</span><i class="on"></i><i${nr ? ' class="on"' : ''}></i></p><h2 id="alustus-nimi" tabindex="-1">${nr ? 'What interests you?' : 'Where is your home?'}</h2><p class="sammujutt">${nr ? 'The topics you choose come first on the front page. You can choose several.' : 'Maps will then open right there. The address stays on your device only.'}</p>${nr ? `<div class="huvid otsetee">${MARGID.map(a => `<button type="button" data-id="${tunnus(a)}" aria-pressed="${V.has(tunnus(a))}" style="${a.getAttribute('style')}">${a.querySelector('i').outerHTML}<span>${a.querySelector('span').innerHTML}</span></button>`).join('')}</div>` : `<button type="button" class="nupp koduasukoht" id="kodusiit">${$('siit').innerHTML}<span>Use my location</span></button><p class="siit-teade" id="koduteade" role="status" hidden></p><div class="otsi" role="search"><input id="koduotsi" type="text" placeholder="Or type an address" aria-label="Type an address" role="combobox" aria-expanded="false" aria-controls="koduvasted" aria-autocomplete="list" autocomplete="off" spellcheck="false" enterkeyhint="search" data-koht="ei"><ul id="koduvasted" class="vasted" role="listbox" aria-label="Results" hidden></ul></div><img class="kodurebane" src="${document.querySelector('.avataevas > .reb').getAttribute('src')}" alt="">`}<div class="sammunupud">${nr ? '<button type="button" class="nupp vaikne" data-tagasi>Back</button>' : ''}<button type="button" class="nupp" data-edasi></button></div>`;
      const nupp = () => { d.querySelector('[data-edasi]').textContent = nr ? V.size ? 'Done' : 'Skip' : omaKoht() ? 'Next' : 'Skip'; };
      if (nr) d.querySelector('.huvid').onclick = e => { const b = e.target.closest('[data-id]'); if (!b) return; const k = b.dataset.id; V.has(k) ? V.delete(k) : V.add(k); b.setAttribute('aria-pressed', V.has(k)); talleta(); nupp(); };
      else {
        const inp = $('koduotsi'), kirjutaKoht = otsing(inp, $('koduvasted'), async q => (await aadressid(q)).slice(0, 5), k => { jataKoht(k, true); $('koduteade').hidden = true; nupp(); d.querySelector('[data-edasi]').focus(); }, () => { jataKoht(null, true); nupp(); });
        kirjutaKoht(omaKoht()?.t || ''); const siit = $('kodusiit'); siit.hidden = !navigator.geolocation; siit.onclick = () => minuAsukoht(siit, $('koduteade'), k => { if (dialoog !== d || nr) return; jataKoht(k, true); kirjutaKoht(k.t); nupp(); if (k.umbes) { $('koduteade').textContent = 'The location is approximate. If the address is wrong, type it yourself.'; $('koduteade').hidden = false; } });
      }
      nupp(); if (d.open) d.querySelector('h2').focus();
    };
    d.addEventListener('click', e => { if (aknaTaga(d, e) || e.target.closest('.sulge')) d.close(); else if (e.target.closest('[data-tagasi]')) { nr = 0; samm(); } else if (e.target.closest('[data-edasi]')) { if (nr) { talleta(); d.close(); } else { nr = 1; samm(); } } });
    d.addEventListener('close', () => { d.remove(); dialoog = null; nk(); uuenda(true); scrollTo({ top: 0, behavior: sile() ? 'smooth' : 'auto' }); (H ? nav.firstChild : $('alusta')).focus({ preventScroll: true }); });
    samm(); d.showModal(); d.querySelector('h2').focus();
  }
  loe(); jarjesta(); naita(); $('alusta').onclick = () => ava(); $('alustus').querySelector('.sulge').onclick = () => { jata([]); naita(); $('otsi').focus({ preventScroll: true }); }; $('huvinupp').onclick = () => ava(1);
  addEventListener('storage', e => { if (e.key === VOTI && !dialoog) { loe(); uuenda(); } }); addEventListener('pageshow', e => { if (e.persisted) { loe(); uuenda(); } });
  return { teemad: () => H || [] };
})();
