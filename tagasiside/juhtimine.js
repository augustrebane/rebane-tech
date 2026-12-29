/* Omaniku teade külastajatele ja ajutiselt suletud lehed. Neid muudab omanik halduses (haldus/juhtimine.js), andmebaasis avalik haru „juhtimine“.
   Iga leht küsib seisu kord kahe minuti jooksul. Kui andmebaas ei vasta, töötab leht tavaliselt edasi. */
(() => {
  const S = window.TAGASISIDE_SEADED; if (!S || location.hostname !== 'rebane.tech' && !S.ns) return;
  const en = document.documentElement.lang === 'en', T = (e, i) => en ? i : e, VOTI = 'juhtimine', tee = location.pathname.replace(/(index|en)\.html$/, '');
  const leht = tee === '/' ? 'avaleht' : tee === '/eestiavaandmed/' ? 'avaandmed' : (tee.match(/^\/eestiavaandmed\/([a-z]+)\/$/) || [])[1] || '';
  const malu = (k, v) => { try { if (v === undefined) return JSON.parse(sessionStorage.getItem(k) || 'null'); sessionStorage.setItem(k, JSON.stringify(v)); } catch { return null; } };
  const keeles = o => String((en && o.en) || o.et || '');
  const stiil = s => document.head.append(Object.assign(document.createElement('style'), { textContent: s }));

  /** Leht on kinni: täisekraani aken, mille alt lehte kasutada ei saa. Omanik saab lehte vaadata aadressiga ?vaata. */
  function kinni(k) {
    stiil(`.jkinni { box-sizing:border-box; width:100vw; height:100dvh; max-width:none; max-height:none; margin:0; padding:24px; border:0; overflow:auto; text-align:center; color:#f3f6ff; background:linear-gradient(#0b0f2d,#232356 62%,#51407a); font:450 1.125rem/1.45 Bricolage, system-ui, sans-serif; } .jkinni[open] { display:grid; place-content:center; justify-items:center; gap:14px; } .jkinni:focus { outline:none; } .jkinni::backdrop { background:#0b0f2d; }
.jkinni img { width:min(220px,46vw); height:auto; } .jkinni h1 { margin:0; max-width:14em; font-size:clamp(1.875rem,7vw,2.75rem); line-height:1.08; font-weight:800; letter-spacing:-.04em; color:inherit; } .jkinni p { margin:0; max-width:30em; color:#cdd5ee; overflow-wrap:anywhere; } .jkinni a { display:inline-flex; align-items:center; min-height:48px; margin-top:6px; padding:0 24px; border-radius:99px; font-weight:700; color:#fff; background:#b8480f; text-decoration:none; } .jkinni a:focus-visible { outline:3px solid #8ec5ff; outline-offset:3px; }`);
    const d = document.createElement('dialog'); d.className = 'jkinni'; d.tabIndex = -1; d.innerHTML = '<img src="/eestiavaandmed/yhis/rebane.webp" width="660" height="655" alt=""><h1></h1><p></p><a></a>';
    const [, h, p, a] = d.children; h.textContent = T('See leht on ajutiselt kinni', 'This page is closed for now'); p.textContent = keeles(k) || T('Parandame seda. Vaata varsti uuesti.', 'We are fixing it. Please check back soon.');
    const koju = leht === 'avaandmed'; a.href = koju ? T('/', '/en.html') : T('/eestiavaandmed/', '/eestiavaandmed/en.html'); a.textContent = koju ? T('Avalehele', 'Front page') : T('Vaata teisi lehti', 'See other pages');
    d.addEventListener('cancel', e => e.preventDefault()); d.addEventListener('close', () => d.showModal()); document.body.append(d); d.showModal(); d.focus();
  }

  /** Kaardil on teade otsinguriba all, mujal lehe sisu alguses. Suletud teade tuleb tagasi alles siis, kui selle tekst muutub. */
  function teade(t) {
    const tekst = keeles(t); if (!tekst || malu('juht-suletud') === tekst) return; const kaart = document.body.classList.contains('kaardil'), paan = document.querySelector('.avataevas .uuendused, #uuendused'), sisu = document.querySelector('nav.tee + main');
    stiil(`.jteade { box-sizing:border-box; display:flex; align-items:center; gap:10px; min-height:52px; margin:0 0 16px; padding:6px 6px 6px 16px; border-radius:22px; text-align:left; font:600 1rem/1.35 Bricolage, system-ui, sans-serif; letter-spacing:0; color:#f3f6ff; background:#10163a; box-shadow:inset 0 0 0 1px rgba(255,154,92,.6),0 8px 24px rgba(3,6,22,.3); } .jteade span { flex:1; min-width:0; padding:6px 0; overflow-wrap:anywhere; } .jteade svg { display:block; flex:none; } .jteade > svg { color:#ff9a5c; }
.jteade button { flex:none; display:grid; place-items:center; width:44px; height:44px; padding:0; border:0; border-radius:50%; color:inherit; background:none; cursor:pointer; } .jteade button:focus-visible { outline:3px solid #8ec5ff; } .jteade.ujub { position:fixed; z-index:5; left:12px; right:72px; top:calc(env(safe-area-inset-top,0px) + 72px); margin:0; animation:jteade .4s cubic-bezier(.2,.8,.2,1); } .jteade.esi { right:12px; } @keyframes jteade { from { opacity:0; translate:0 -14px; } }
@media (min-width:900px) { .jteade { width:fit-content; max-width:560px; } .jteade.ujub { top:20px; left:calc(50vw + 200px); right:auto; translate:-50% 0; width:max-content; max-width:min(460px,calc(100vw - 560px)); animation:none; } .jteade.esi { left:50vw; } } @media (prefers-reduced-motion:reduce) { .jteade.ujub { animation:none; } }`);
    const d = document.createElement('div'), ik = p => `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${p}"/></svg>`; d.className = 'jteade'; d.setAttribute('role', 'status');
    d.innerHTML = `${ik('M4 10v4h3l6 4V6l-6 4zM17 9a4 4 0 0 1 0 6')}<span></span><button type="button" aria-label="${T('Sulge teade', 'Close the notice')}">${ik('M6 6l12 12M18 6 6 18')}</button>`; d.children[1].textContent = tekst; d.lastChild.onclick = e => { e.stopPropagation(); malu('juht-suletud', tekst); d.remove(); };
    for (const e of ['pointerdown', 'mousedown', 'touchstart', 'wheel']) d.addEventListener(e, x => x.stopPropagation(), { passive: true }); // avalehe rebane ja kaart teate all ei reageeri
    if (!kaart && paan) paan.before(d); else if (!kaart && sisu) (sisu.querySelector('h1') || sisu.firstElementChild).before(d); else { d.classList.add('ujub'); if (!kaart) d.classList.add('esi'); document.body.append(d); }
  }

  function rakenda(j) {
    if (j.tagasiside === false) stiil('[data-tagasiside], .minust p:has(> [data-tagasiside]) { display:none !important; }');
    const k = leht && j.kinni && j.kinni[leht]; if (k && location.search !== '?vaata') return kinni(k);
    const t = j.teade; if (t && t.sees && !(t.kuni && t.kuni < Date.now()) && (!t.lehed || t.lehed[leht])) teade(t);
  }
  const vana = malu(VOTI); if (vana && Date.now() - vana.t < 12e4) return rakenda(vana.j);
  fetch(S.databaseURL + '/juhtimine.json' + (S.ns ? '?ns=' + S.ns : ''), { referrerPolicy: 'no-referrer', credentials: 'omit', cache: 'no-store', signal: AbortSignal.timeout?.(6000) }).then(r => r.ok ? r.json() : Promise.reject(r.status)).then(j => { malu(VOTI, { t: Date.now(), j: j || {} }); rakenda(j || {}); }).catch(() => { /* leht töötab ilma selleta */ });
})();
