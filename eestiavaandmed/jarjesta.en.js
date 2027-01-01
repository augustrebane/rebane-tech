// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Teemade järjekord avaandmete esilehel: külastaja tõstab tulpi ja teemasid ise ümber ja salvestab. Salvestatud järjekorra paneb paika väike skript (Teemad) index.html-is enne esimest pilti, siin on muutmine.
// Järjekord on ainult selles brauseris: localStorage „teemajark“ = [["sina", ["kodu", …]], …]. Statistikasse ega mujale see ei lähe.
(() => {
  const { N: nav, VOTI, ALGNE, K, T, nuud, pane, loe, oma, kastid } = Teemad, nupp = $('alusta'), jutt = $('seadejutt'), sile = () => !matchMedia('(prefers-reduced-motion: reduce)').matches;
  const VIHJE = 'Drag themes and columns to where you want them.', plaadid = s => [...s.querySelectorAll('a')], nimi = e => e.querySelector(e.matches('a') ? 'span' : 'h2').textContent, sama = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  let muudab = false, enne, valitud = null, D = null, kell = 0, lohistas = false;
  const riba = document.createElement('div'); riba.className = 'seadenupud'; riba.hidden = true; riba.innerHTML = '<button type="button" data-k="salvesta">Save</button><button type="button" data-k="algne">Original order</button><button type="button" data-k="loobu">Cancel</button>'; nav.append(riba);
  for (const s of kastid()) s.dataset.tyhi = 'Too siia mõni teema';
  const ytle = t => { clearTimeout(kell); jutt.textContent = t; jutt.hidden = !t; nupp.hidden = !!t; };
  /** Muudab järjekorda `f` ja laseb teistel kastidel pehmelt uude kohta libiseda; `jata` on lohistatav ise. Teema nihkest lahutame tulba enda nihke. */
  const liigu = (f, jata) => {
    const L = [...kastid(), ...nav.querySelectorAll('.teemakast > a')].filter(e => e !== jata && !jata?.contains(e)), R = new Map(L.map(e => [e, e.getBoundingClientRect()])), nihe = new Map(); for (const e of L) for (const a of e.getAnimations()) if (a.id === 'nihe') a.cancel();
    f(); if (!sile()) return;
    const Q = new Map(L.map(e => [e, e.getBoundingClientRect()])); for (const [e, r] of R) { const q = Q.get(e), t = nihe.get(e.parentNode) || [0, 0], x = r.x - q.x - t[0], y = r.y - q.y - t[1]; nihe.set(e, [x, y]); if (Math.abs(x) > .5 || Math.abs(y) > .5) e.animate([{ translate: `${x}px ${y}px` }, { translate: '0 0' }], { duration: 220, easing: 'cubic-bezier(.2, .7, .2, 1)', id: 'nihe' }); }
  };
  /** Paneb teema või tulba kohale `i`; `s` on tulp, kuhu teema läheb. Annab teada, kas midagi muutus. */
  const tosta = (e, i, s, jata) => {
    const teised = (e.matches('a') ? plaadid(s) : kastid()).filter(q => q !== e), P = e.parentNode, j = (e.matches('a') ? plaadid(P) : kastid()).indexOf(e); i = Math.max(0, Math.min(teised.length, i)); if (i === j && (s || P) === P) return false;
    liigu(() => { if (teised[i]) teised[i].before(e); else if (e.matches('a')) s.append(e); else nav.querySelector('.abid').before(e); loe(); }, jata); return true;
  };
  const kohast = e => { const L = e.matches('a') ? plaadid(e.parentNode) : kastid(); return e.matches('a') ? `${nimi(e)}: column ${nimi(e.parentNode)}, ${L.indexOf(e) + 1}/${L.length}` : `Column ${nimi(e)}: ${L.indexOf(e) + 1}/${L.length}`; };
  const vali = e => { valitud?.classList.remove('valitud'); valitud = e; e?.classList.add('valitud'); ytle(e ? `Now tap where “${nimi(e)}” should go.` : VIHJE); };

  const ava = () => {
    muudab = true; enne = nuud(); riba.style.minHeight = `${nav.querySelector('.abid').offsetHeight}px`; nav.classList.add('muudan'); riba.hidden = false; for (const s of kastid()) { const h = s.querySelector('h2'); h.tabIndex = 0; h.setAttribute('role', 'button'); h.setAttribute('aria-describedby', 'seadejutt'); } ytle(VIHJE);
    if (nav.getBoundingClientRect().bottom > innerHeight) $('alustus').scrollIntoView({ behavior: sile() ? 'smooth' : 'auto', block: 'start' }); kastid()[0].querySelector('h2').focus({ preventScroll: true });
  };
  const sulge = teade => {
    vali(null); muudab = false; nav.classList.remove('muudan'); riba.hidden = true; for (const h of nav.querySelectorAll('h2')) for (const k of ['tabindex', 'role', 'aria-describedby']) h.removeAttribute(k); ytle(teade || ''); if (teade) kell = setTimeout(ytle, 4500, ''); (teade ? nav.querySelector('a') : nupp).focus({ preventScroll: true });
    const S = document.querySelector('.sakid'), viimane = S?.querySelector('[href="#arvaara"]'); if (S) for (const a of nav.querySelectorAll('.teemakast > a')) { const e = S.querySelector(`[href="${a.hash}"]`); if (e) viimane ? viimane.before(e) : S.append(e); } // sama järjekord teema märkide reas
  };
  const salvesta = () => { const J = nuud(); let ok = true; try { if (sama(J, ALGNE)) localStorage.removeItem(VOTI); else localStorage.setItem(VOTI, JSON.stringify(J)); } catch { ok = false; } sulge(ok ? 'Saved. This device will remember the order.' : 'Your browser does not allow saving. The order lasts while the page is open.'); };
  const loobu = () => { liigu(() => pane(enne)); sulge(); };
  nupp.onclick = ava; riba.onclick = e => { const k = e.target.closest('button')?.dataset.k; if (k === 'salvesta') salvesta(); else if (k === 'loobu') loobu(); else if (k === 'algne') { vali(null); liigu(() => pane(ALGNE)); } };

  /** Kuhu lohistatav praegu kuulub: arvutame paigutusest (offset), mitte liikuvatest kastidest, et vaade ei hakkaks edasi-tagasi hüppama. `x`, `y` on lohistatava keskkoht. */
  const sihi = (x, y) => {
    const e = D.e, n = nav.getBoundingClientRect(), V = kastid(); x -= n.x; y -= n.y;
    if (e.matches('a')) {
      const kaugus = s => Math.hypot(Math.max(s.offsetLeft - x, 0, x - s.offsetLeft - s.offsetWidth), Math.max(s.offsetTop - y, 0, y - s.offsetTop - s.offsetHeight)), s = V.reduce((a, b) => kaugus(b) < kaugus(a) ? b : a), P = plaadid(s), m = P.length + (e.parentNode === s ? 0 : 1);
      const yla = s.querySelector('h2').offsetTop + s.querySelector('h2').offsetHeight + 6, samm = e.parentNode === s ? e.offsetHeight + 6 : Math.min(62, (s.offsetHeight - yla - 9 + 6) / m) + 0; return tosta(e, Math.min(m - 1, Math.floor((y - s.offsetTop - yla) / samm)), s, e);
    }
    const veerge = V[1].offsetTop === V[0].offsetTop && V[2].offsetTop === V[0].offsetTop ? 4 : 2, v = Math.max(0, Math.min(veerge - 1, Math.floor(x / (nav.offsetWidth / veerge)))), i = v + (veerge === 2 && y > V[2].offsetTop ? 2 : 0);
    if (i === V.indexOf(e) || D.koht && Math.hypot(x - D.koht[0], y - D.koht[1]) < 24) return false; D.koht = [x, y]; return tosta(e, i, null, e);
  };
  /** Lohistamise ajal jääb tulpade kõrgus samaks (teemad lähevad vajadusel madalamaks), muidu hüppaks kogu leht iga kord, kui teema üle täis tulba liigub. Lahti lastes läheb leht pehmelt uude kõrgusse. */
  const lukusta = on => { const V = kastid(); nav.style.gridTemplateRows = on ? [V[0], V[2]].filter((s, i) => !i || s.offsetTop > V[0].offsetTop).map(s => `${s.getBoundingClientRect().height}px`).join(' ') : ''; nav.classList.toggle('lukus', on); };
  const kaader = () => {
    if (!D?.kaib) return; const { e } = D, n = nav.getBoundingClientRect(); if (D.y < 76 && n.top < 60) scrollBy(0, -9); else if (D.y > innerHeight - 96 && n.bottom > innerHeight - 20) scrollBy(0, 9);
    sihi(D.x - D.dx, D.y - D.dy); e.style.translate = ''; const r = e.getBoundingClientRect(); e.style.translate = `${D.x - D.dx - r.x - r.width / 2}px ${D.y - D.dy - r.y - r.height / 2}px`; requestAnimationFrame(kaader);
  };
  const lase = () => {
    if (!D) return; const { e, kaib } = D; D = null; if (!kaib) return; document.documentElement.classList.remove('lohistab'); const r = e.getBoundingClientRect(), h = nav.offsetHeight; liigu(() => { e.style.translate = ''; lukusta(false); }, e); const q = e.getBoundingClientRect(), t = `${r.x - q.x}px ${r.y - q.y}px`, maha = () => e.classList.remove('votud'); if (sile() && nav.offsetHeight !== h) nav.animate([{ height: `${h}px` }, { height: `${nav.offsetHeight}px` }], { duration: 220, easing: 'cubic-bezier(.2, .7, .2, 1)' }); ytle(VIHJE); loeEtte(kohast(e));
    if (sile()) e.animate([{ translate: t }, { translate: '0 0' }], { duration: 200, easing: 'cubic-bezier(.2, .7, .2, 1)', id: 'maha' }).finished.then(maha, maha); else maha();
  };
  nav.addEventListener('pointerdown', e => { lohistas = false; if (!muudab || D || e.button || !e.isPrimary) return; const a = e.target.closest('.teemakast > a'), q = a || e.target.closest('.teemakast > h2')?.parentNode; if (!q) return; const r = q.getBoundingClientRect(); D = { e: q, id: e.pointerId, x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, dx: e.clientX - r.x - r.width / 2, dy: e.clientY - r.y - r.height / 2 }; });
  nav.addEventListener('pointermove', e => {
    if (!D || e.pointerId !== D.id) return; D.x = e.clientX; D.y = e.clientY; if (D.kaib || Math.hypot(D.x - D.x0, D.y - D.y0) < 6) return;
    D.kaib = lohistas = true; vali(null); nav.setPointerCapture(D.id); lukusta(true); D.e.classList.add('votud'); document.documentElement.classList.add('lohistab'); requestAnimationFrame(kaader);
  });
  for (const k of ['pointerup', 'pointercancel']) nav.addEventListener(k, e => { if (D && e.pointerId === D.id) lase(); });
  nav.addEventListener('dragstart', e => { if (muudab) e.preventDefault(); });
  // Ilma lohistamata: vajuta teemat (või tulba nime) ja siis kohta, kuhu see läheb
  nav.addEventListener('click', e => {
    const s = muudab && e.target.closest('.teemakast'); if (!s) return; e.preventDefault(); e.stopPropagation(); if (lohistas) { lohistas = false; return; } const a = e.target.closest('a'), h = e.target.closest('h2'), v = valitud;
    if (!v) { if (a || h) vali(a || s); return; } if (v !== a && v !== s) { if (v.matches('a')) tosta(v, a ? plaadid(s).indexOf(a) : 99, s); else tosta(v, kastid().indexOf(s)); loeEtte(kohast(v)); } vali(null);
  }, true);
  addEventListener('keydown', e => {
    if (!muudab) return; if (e.key === 'Escape') { if (D) return lase(); return valitud ? vali(null) : loobu(); } const q = document.activeElement, a = q?.closest?.('.teemakast > a'), s = q?.closest?.('.teemakast'); if (!s) return; const n = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[e.key];
    if (!n) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); q.click(); } return; } e.preventDefault(); const V = kastid(), i = V.indexOf(s);
    const ok = a ? n[1] ? tosta(a, plaadid(s).indexOf(a) + n[1], s) : V[i + n[0]] && tosta(a, plaadid(s).indexOf(a), V[i + n[0]]) : tosta(s, i + n[0] + n[1]); if (ok) { q.focus(); loeEtte(kohast(a || s)); }
  });
  const uuesti = () => { if (!muudab) pane(oma() || ALGNE); }; addEventListener('storage', e => { if (e.key === VOTI) uuesti(); }); addEventListener('pageshow', e => { if (e.persisted) uuesti(); });
  try { localStorage.removeItem('huvid'); } catch { /* salvestus keelatud */ } // kuni 1. jaanuarini 2027 olnud teemade valik
})();
