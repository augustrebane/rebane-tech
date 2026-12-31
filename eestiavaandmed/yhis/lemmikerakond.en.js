// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Lemmikerakonnad: täht erakonna nime juures. Tähega erakonnad on igas loendis ees, teised jäävad tähestiku järjekorda.
// Valik on ainult selles seadmes: localStorage „lemmikerakonnad“ on nimede massiiv. Statistikasse, aadressi ega mujale see ei lähe.
const Lemmikud = (() => {
  const VOTI = 'lemmikerakonnad', TAHT = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-2.9-5.6 2.9 1.1-6.2L3 9.6l6.2-.9z"/></svg>', kuulajad = [];
  /** Sama erakond on failides kord lühikese, kord täisnimega („EKRE“ ja „Eesti Konservatiivne Rahvaerakond“). */
  const lyhi = n => { const t = n.toLowerCase(); return /konservatiivne rahvaerakond|^ekre/.test(t) ? 'ekre' : t.includes('sotsiaaldemokraa') ? 'sotsiaaldemokraadid' : t.replace(/ – vabaerakond$/, '').replace(/^erakond |^eesti(?! 200)|eestimaa | erakond$/g, '').replace(/tsuse$/, 'tsus').trim(); };
  const loe = () => { try { const l = JSON.parse(localStorage.getItem(VOTI)); return Array.isArray(l) ? l.filter(n => typeof n === 'string' && n.length < 60).slice(0, 40) : []; } catch { return []; } };
  let L = loe(); const on = n => L.includes(lyhi(n));
  const ette = (V, nimi = q => q) => [...V.filter(q => on(nimi(q))), ...V.filter(q => !on(nimi(q)))];
  const silt = n => `Favourite: ${n}`;
  const sea = b => { const o = on(b.dataset.erakond), t = o ? 'Remove from favourites' : 'Make a favourite'; b.setAttribute('aria-pressed', o); b.title = t; b.setAttribute('aria-label', silt(b.dataset.erakond)); };
  const nupp = n => `<button type="button" class="erakonnataht" data-erakond="${esc(n)}" aria-label="${esc(silt(n))}" title="${on(n) ? 'Remove from favourites' : 'Make a favourite'}" aria-pressed="${on(n)}">${TAHT}</button>`;
  /** Lisab tähe iga rea nupu järele; nimeta rida jääb täheta, aga sama laiusega. */
  const tahed = (B, nimi) => { for (const b of B) { const n = nimi(b); if (n) b.insertAdjacentHTML('afterend', nupp(n)); b.parentNode.classList.add('tahega'); } };
  const kohad = () => new Map([...document.querySelectorAll('li > .erakonnataht')].map(b => [b.dataset.erakond, b.parentNode.getBoundingClientRect().top]));
  function uuenda(muutus) {
    const enne = kohad(), vaikselt = matchMedia('(prefers-reduced-motion: reduce)').matches; L = loe(); document.querySelectorAll('.erakonnataht').forEach(sea); for (const f of kuulajad) f(muutus);
    if (!vaikselt) for (const [n, y] of kohad()) { const d = enne.get(n) - y; if (d) document.querySelector(`li > .erakonnataht[data-erakond="${CSS.escape(n)}"]`).parentNode.animate([{ transform: `translateY(${d}px)` }, { transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.3,.8,.3,1)' }); }
  }
  /** Paneb erakonna lemmikuks või võtab ära; annab uue seisu. */
  function vaheta(n) { const k = lyhi(n), enne = loe(), oli = enne.includes(k); try { localStorage.setItem(VOTI, JSON.stringify(oli ? enne.filter(q => q !== k) : [...enne, k])); } catch { /* brauser ei luba meelde jätta */ } uuenda({ nimi: n, on: !oli }); return !oli; }
  document.addEventListener('click', e => {
    const b = e.target.closest?.('.erakonnataht'); if (!b) return; const n = b.dataset.erakond, oli = !vaheta(n); const u = document.querySelector(`.erakonnataht[data-erakond="${CSS.escape(n)}"]`); u?.focus({ preventScroll: true }); if (!oli) u?.classList.add('uus');
  });
  addEventListener('storage', e => { if (e.key === VOTI) uuenda(); }); addEventListener('pageshow', e => { if (e.persisted) uuenda(); });
  return { on, vaheta, ette, nupp, tahed, kuula: f => kuulajad.push(f), olemas: () => L.length > 0 };
})();
