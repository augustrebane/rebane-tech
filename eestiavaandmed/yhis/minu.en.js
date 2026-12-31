// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// „Minu valimised“: külastaja valitud poliitikud ja piirkonnad (erakonnad on failis lemmikerakond.js). Vajab alus.js.
// Valik on ainult selles seadmes: localStorage „minuvalimised“ = { p: ['s:Nimi' (saadik) või 'k:123' (kandidaadi number)], k: ['Rae vald' või 'r4' (ringkond)], x: [peidetud tulemuste osad] }. Statistikasse, aadressi ega mujale see ei lähe.
const Minu = (() => {
  const VOTI = 'minuvalimised', kuulajad = [], TAHT = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-2.9-5.6 2.9 1.1-6.2L3 9.6l6.2-.9z"/></svg>';
  const korras = (L, m) => Array.isArray(L) ? [...new Set(L.filter(q => typeof q === 'string' && q.length < 80 && m.test(q)))].slice(0, 60) : [];
  const loe = () => { let d = {}; try { d = JSON.parse(localStorage.getItem(VOTI)) || {}; } catch { /* tühi või rikutud valik */ } return { p: korras(d.p, /^(s:.|k:\d+$)/), k: korras(d.k, /^(r\d+$|.+ (vald|linn)$|Tallinn$)/), x: korras(d.x, /^[a-z]+$/) }; };
  const on = (liik, id) => loe()[liik].includes(id), uuenda = () => { document.querySelectorAll('.minunupp').forEach(sea); for (const f of kuulajad) f(); };
  /** Paneb valikusse või võtab ära; `koht`: mitmendale kohale tagasi. Annab true, kui jäi meelde. */
  function vaheta(liik, id, koht) { const d = loe(), i = d[liik].indexOf(id); if (i >= 0) d[liik].splice(i, 1); else d[liik].splice(koht ?? 99, 0, id); let ok = true; try { localStorage.setItem(VOTI, JSON.stringify(d)); } catch { ok = false; } uuenda(); return ok; }
  const tekst = v => v ? 'In your choices' : 'Add to My election';
  function sea(b) { const v = on(b.dataset.liik, b.dataset.id); b.setAttribute('aria-pressed', v); b.lastElementChild.textContent = tekst(v); const a = b.nextElementSibling; if (a?.matches('.minulink')) a.hidden = !v; }
  /** Nupp ja link teistel lehtedel, kus on üks poliitik või üks koht. */
  const nupp = (liik, id) => { const v = on(liik, id), en = document.documentElement.lang === 'en'; return `<div class="minurida"><button type="button" class="nupp vaikne minunupp" data-liik="${liik}" data-id="${esc(id)}" aria-pressed="${v}">${TAHT}<span>${tekst(v)}</span></button><a class="minulink" href="../minuvalimised/${en ? 'en.html' : ''}"${v ? '' : ' hidden'}>Open My election</a></div>`; };
  document.addEventListener('click', e => { const b = e.target.closest?.('.minunupp'); if (b) vaheta(b.dataset.liik, b.dataset.id); });
  addEventListener('storage', e => { if (e.key === VOTI) uuenda(); }); addEventListener('pageshow', e => { if (e.persisted) uuenda(); });
  /** Kas esimene seadistamine on juba olnud? Märgib selle kohe olnuks. */
  const tuttav = () => { try { const v = localStorage.getItem(`${VOTI}-tuttav`); localStorage.setItem(`${VOTI}-tuttav`, '1'); return !!v; } catch { return true; } };
  return { loe, on, vaheta, nupp, tuttav, TAHT, kuula: f => kuulajad.push(f) };
})();
