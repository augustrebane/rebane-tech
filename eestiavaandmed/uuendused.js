/* „Viimati parandatud“: üks rida esilehe ülaosas, avades viis viimast. Suletud rida tuleb ise tagasi uue muudatusega, jaluse nupust saab selle alati avada; vanemat kui 45 päeva ei näita. */
(async () => {
  const k = document.getElementById('uuendused'), en = document.documentElement.lang === 'en', T = (e, i) => en ? i : e, VOTI = 'uuendused'; let read;
  /* Read on failis andmed/uudised.json ja omaniku lisatud read andmebaasis. Kui andmebaas ei vasta, näitab ainult faili omi. */
  const seaded = () => new Promise(ok => { let n = 0; const k = () => window.TAGASISIDE_SEADED || n++ > 30 ? ok(window.TAGASISIDE_SEADED) : setTimeout(k, 100); k(); });
  const lisatud = async () => { const S = await seaded(); if (!S || location.hostname !== 'rebane.tech' && !S.ns) return []; const r = await fetch(S.databaseURL + '/uudised.json' + (S.ns ? '?ns=' + S.ns : ''), { referrerPolicy: 'no-referrer', credentials: 'omit', signal: AbortSignal.timeout?.(4000) }); return Object.values(await r.json() || {}).map(u => ({ aeg: +u.aeg, p: new Date(+u.aeg).toLocaleDateString('sv-SE', { timeZone: 'Europe/Tallinn' }), et: String(u.et || ''), en: u.en })); };
  try { const [a, b] = await Promise.all([hangi('andmed/uudised.json').then(d => d.read), lisatud().catch(() => [])]); read = [...b.sort((x, y) => y.aeg - x.aeg), ...a].sort((x, y) => x.p < y.p ? 1 : x.p > y.p ? -1 : 0); } catch { return; }
  read = read.filter(r => en ? r.en : r.et).map(r => ({ p: r.p, t: en ? r.en : r.et })).filter(r => Date.now() - Date.parse(r.p) < 45 * 864e5).slice(0, 5); if (!read.length) return;
  const tunnus = read[0].p + read[0].t, paev = p => new Date(p + 'T12:00').toLocaleDateString(en ? 'en-GB' : 'et-EE', { day: 'numeric', month: 'long' }); let suletud = false; try { suletud = localStorage.getItem(VOTI) === tunnus; } catch { /* salvestus keelatud */ }
  k.innerHTML = `<details><summary><i aria-hidden="true"></i><span><b>${T('Viimati parandatud', 'Latest changes')}<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></b><small>${esc(read[0].t)}</small></span></summary><ul>${read.map((r, i) => `<li>${r.p === read[i - 1]?.p ? '' : `<time datetime="${esc(r.p)}">${paev(r.p)}</time>`}${esc(r.t)}</li>`).join('')}</ul></details><button type="button" aria-label="${T('Peida viimati parandatud', 'Hide latest changes')}"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button>`;
  const nupp = Object.assign(document.createElement('button'), { type: 'button', className: 'uuendnupp', textContent: T('Viimati parandatud', 'Latest changes') }); document.querySelector('.jalus .maa nav')?.append(nupp);
  nupp.onclick = () => { k.inert = false; k.hidden = false; k.firstChild.open = true; k.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); k.querySelector('summary').focus({ preventScroll: true }); };
  k.hidden = suletud; k.lastChild.onclick = async () => {
    try { localStorage.setItem(VOTI, tunnus); } catch { /* salvestus keelatud */ }
    /* kast hajub ja ülejäänud leht liigub sujuvalt üles täpselt nii palju, kui kasti kadumine seda nihutab */
    const y = () => k.nextElementSibling.getBoundingClientRect().top, enne = y(); k.hidden = true; const nihe = enne - y();
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || !k.animate) return;
    k.hidden = false; k.inert = true; await k.animate([{ opacity: 1, marginBottom: '0px' }, { opacity: 0, offset: .45 }, { opacity: 0, marginBottom: -nihe + 'px' }], { duration: 340, easing: 'cubic-bezier(.3,.7,.3,1)' }).finished.catch(() => 0); k.hidden = true;
  };
})();
