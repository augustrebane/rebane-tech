// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Lemmikud: täht iga lehe päises (EN nupu all) ja iga plaadi pildil, esilehel teema „Lemmikud“ (#lemmikud).
// Nimekiri on ainult selles brauseris: localStorage „lemmikud“ on lehtede nimede massiiv, uued lõpus. Eesti ja inglise lehtedel on see ühine. Statistikasse ega mujale see ei lähe.
// Lehtedel laeb selle alus.js, esilehel on see eraldi skript lehe enda koodi järel.
(() => { // oma ruum, et nimed ei satuks lehe enda funktsioonidega kokku
  const KOHT = /\/eestiavaandmed\/(?:([a-z0-9]+)\/)?(?:en\.html|index\.html)?$/, siin = location.pathname.match(KOHT); if (!siin) return;
  const VOTI = 'lemmikud', LEHT = siin[1], ESILEHT = document.documentElement.lang === 'en' ? 'en.html' : '', K = id => document.getElementById(id);
  const TAHT = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-2.9-5.6 2.9 1.1-6.2L3 9.6l6.2-.9z"/></svg>';
  const loe = () => { try { const l = JSON.parse(localStorage.getItem(VOTI)); return Array.isArray(l) ? [...new Set(l.filter(k => /^[a-z0-9]{2,24}$/.test(k)))].slice(0, 300) : []; } catch { return []; } };
  const jata = l => { try { localStorage.setItem(VOTI, JSON.stringify(l)); return true; } catch { teata('Your browser does not allow favourites to be saved'); return false; } };
  const tuli = v => { try { if (v === undefined) return sessionStorage.getItem('lemmikust'); v ? sessionStorage.setItem('lemmikust', v) : sessionStorage.removeItem('lemmikust'); } catch { /* tagasi viib siis teema juurde */ } };
  let L = loe(), kuva = () => {}, avati = false;

  /* Teade ekraani all: lisatud või eemaldatud, kõrval üks nupp */
  let teade, kell; const kaob = () => teade?.classList.remove('on');
  const loo = () => { teade = document.createElement('div'); teade.className = 'lemmikteade'; teade.innerHTML = '<span role="status"></span><button type="button"></button>'; document.body.append(teade); };      // valmis kohe, et ekraanilugeja kuuleks ka esimest teadet
  function teata(tekst, silt, tee) {
    const [s, b] = teade.children; s.textContent = tekst; b.hidden = !silt; b.textContent = silt || ''; b.onclick = () => { kaob(); tee(); }; teade.classList.add('on'); clearTimeout(kell); kell = setTimeout(kaob, silt ? 5000 : 3000);
  }

  const sea = b => { const on = L.includes(b.dataset.taht); b.setAttribute('aria-pressed', on); b.title = on ? 'Remove from favourites' : 'Add to favourites'; };
  const nupp = (k, klass) => { const b = document.createElement('button'); b.type = 'button'; b.className = klass; b.dataset.taht = k; b.innerHTML = TAHT; b.setAttribute('aria-label', 'Favourite'); sea(b); return b; };
  const uuenda = () => { L = loe(); for (const b of document.querySelectorAll('[data-taht]')) sea(b); kuva(); };
  const vaata = () => { if (LEHT) location.href = `../${ESILEHT}#lemmikud`; else K('lemmikviit').click(); };
  document.addEventListener('click', e => {
    const b = e.target.closest?.('[data-taht]'); if (!b) { const a = e.target.closest?.('.plaadid > a'); if (a && !LEHT) { avati = !!a.closest('#lemmikud'); tuli(avati ? nimi(a) : ''); } return; }
    e.preventDefault(); const k = b.dataset.taht, enne = loe(), on = enne.includes(k); if (!jata(on ? enne.filter(q => q !== k) : [...enne, k])) return;
    b.classList.toggle('uus', !on); uuenda(); if (on) teata('Removed from favourites', 'Undo', () => { const n = loe(); if (!n.includes(k)) n.splice(enne.indexOf(k), 0, k); jata(n); uuenda(); }); else teata('Added to favourites', 'View', vaata);
  });
  addEventListener('storage', e => { if (e.key === VOTI) uuenda(); }); addEventListener('pageshow', e => { if (e.persisted) uuenda(); });
  const nimi = a => a.getAttribute('href').split('/')[0]; loo();
  if (!LEHT) { addEventListener('pagehide', () => { if (!avati) tuli(''); avati = false; }); }      // esilehe otsingust või menüüst avatud leht ei tulnud lemmikute alt

  if (LEHT) {
    document.querySelector(':is(.lehepea, .peakiri) > .keel')?.after(nupp(LEHT, 'keel taht'));
    // Kui leht avati lemmikute alt, viib tagasinupp sinna tagasi, mitte teema juurde
    const n = document.querySelector('.otsi > .teemale'), o = document.referrer && new URL(document.referrer), r = o && o.origin === location.origin && o.pathname.match(KOHT);
    if (n && tuli() === LEHT && (performance.getEntriesByType('navigation')[0]?.type !== 'navigate' || r && (!r[1] || r[1] === LEHT))) { n.href = `../${ESILEHT}#lemmikud`; n.classList.add('lemmikuisse'); n.title = 'Back to your favourites'; n.setAttribute('aria-label', n.title); n.querySelector('i').innerHTML = TAHT; }
    return;
  }

  /* Avaandmete esileht */
  const LEHED = new Map(), plaat = document.querySelector('.lemmikplaat'), teemad = plaat.parentNode, kast = K('lemmikplaadid'); let naidatud = null, saadetud = [];
  for (const a of document.querySelectorAll('.plaadid > a')) { if (!LEHED.has(nimi(a))) LEHED.set(nimi(a), a); a.append(nupp(nimi(a), 'plaaditaht')); }
  const mitu = n => n === 1 ? '1 page' : `${n} pages`;
  /** Sama plaat, mis teema all, ilma suure kasti ja selle arvuta. */
  const koopia = k => { const a = LEHED.get(k).cloneNode(true); a.classList.remove('otsekast'); for (const e of a.querySelectorAll('[id]')) e.remove(); return a; };
  kuva = () => {
    const O = L.filter(k => LEHED.has(k)), n = O.length; if (naidatud !== O.join()) { naidatud = O.join(); kast.replaceChildren(...O.map(koopia)); plaat.firstChild.innerHTML = O.slice(0, 6).map(k => `<img src="${LEHED.get(k).querySelector('img').getAttribute('src')}" alt="">`).join(''); }
    plaat.querySelector('small').textContent = n ? mitu(n) : 'Tap the star on a page'; teemad.classList.toggle('lemmikutega', n > 0); if (n ? teemad.firstChild !== plaat : teemad.lastChild !== plaat) teemad[n ? 'prepend' : 'append'](plaat);
    K('lemmikviit').hidden = !n; K('lemmikviit').lastChild.textContent = n; K('lemmikjutt').hidden = K('lemmikalus').hidden = !n; K('lemmiktyhi').hidden = n > 0 || saadetud.length > 0; K('lemmikpakkumine').hidden = !saadetud.length;
  };
  K('lemmiksaada').onclick = async () => {
    const url = `${location.origin}${location.pathname}#lemmikud=${L.filter(k => LEHED.has(k)).join('.')}`;
    if (navigator.share && matchMedia('(pointer: coarse)').matches) try { return await navigator.share({ title: 'My favourites: Estonian open data', url }); } catch (e) { if (e.name === 'AbortError') return; }
    try { await navigator.clipboard.writeText(url); teata('Link copied'); } catch { teata('The link could not be copied'); }
  };
  // Saadetud link: #lemmikud=kodu.ilm. Lehed lisame alles siis, kui inimene seda soovib
  const saabus = () => {
    const m = location.hash.match(/^#lemmikud=([a-z0-9.]+)/); if (!m) return; const S = [...new Set(m[1].split('.'))].filter(k => LEHED.has(k)); saadetud = S.filter(k => !L.includes(k)); history.replaceState(history.state, '', '#lemmikud'); teema(); keri(K('lemmikud'), 'instant');
    if (saadetud.length) { K('lemmikpakkumine').firstChild.textContent = `You were sent ${mitu(saadetud.length)}: ${saadetud.map(k => LEHED.get(k).querySelector('small').textContent).join(', ')}.`; kuva(); } else if (S.length) teata(S.length === 1 ? 'This page is already in your favourites' : 'These pages are already in your favourites');
  };
  K('lemmikpakkumine').onclick = e => { const b = e.target.closest('button'); if (!b) return; const lisa = b.value === '1', uued = saadetud; saadetud = []; if (lisa && jata([...loe(), ...uued])) teata('Added to favourites'); uuenda(); };
  kuva(); saabus(); addEventListener('hashchange', saabus);
})();
