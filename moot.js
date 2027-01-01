/* Külastuste lugemine (Google Analytics). Google'i kood laaditakse alles siis, kui külastaja vajutab „Luban“.
   ID on Analyticsi mõõtmistunnus (G-…); see ei ole saladus. Tühi ID = midagi ei küsita ega loeta.
   Lehe aadressist saadame ainult tee: aadressi lõpus (#…) võib olla inimese kodu. Mängus ja Pootsmani lehel seda faili ei ole. */
document.head.append(Object.assign(document.createElement('script'), { src: '/tagasiside/seaded.js' + (document.currentScript?.src.match(/\?v=\w+$/)?.[0] || '') })); // tagasiside nupp; vormi kood laaditakse ainult siis, kui andmebaas on ühendatud
/* iOS enne versiooni 17.5 ei tunne värvipaari light-dark(hele, tume): kirjutame stiili kõrvale sama stiili, kus on ainult praegune värv. */
(() => {
  const P = 'light-' + 'dark(', mq = matchMedia('(prefers-color-scheme: dark)'), omad = new Map(); if (window.CSS && CSS.supports && CSS.supports('color', P + '#000,#fff)')) return;
  const vali = css => {
    const s = getComputedStyle(document.body).colorScheme || '', tume = /dark/.test(s) && (!/light/.test(s) || mq.matches); let o = '', i = 0;
    for (let a; (a = css.indexOf(P, i)) >= 0;) { let j = a + P.length, d = 0, koma = 0; for (; j < css.length && (d || css[j] !== ')'); j++) { if (css[j] === '(') d++; else if (css[j] === ')') d--; else if (css[j] === ',' && !d) koma = j; } o += css.slice(i, a) + (tume ? css.slice(koma + 1, j) : css.slice(a + P.length, koma)); i = j + 1; }
    return o + css.slice(i);
  };
  const lisa = async e => { if (omad.has(e) || e.dataset.vana) return; omad.set(e, null); let css = e.tagName === 'STYLE' ? e.textContent : await fetch(e.href).then(r => r.text()).catch(() => ''); if (!css.includes(P)) return; if (e.href) css = css.replace(/url\(\s*(["']?)(?!data:|https?:|\/|#)([^"')]+)\1\s*\)/gi, (m, q, u) => `url("${new URL(u, e.href).href}")`); /* pildid on stiilifaili, mitte lehe kõrval */ const st = document.createElement('style'); st.dataset.vana = '1'; st.textContent = vali(css); omad.set(e, [css, st]); e.after(st); };
  const koik = () => document.querySelectorAll('style, link[rel=stylesheet]').forEach(lisa); koik(); new MutationObserver(koik).observe(document.documentElement, { childList: true, subtree: true });
  mq.addEventListener?.('change', () => { for (const x of omad.values()) if (x) x[1].textContent = vali(x[0]); });
})();
(() => {
  const ID = 'G-NJND8958W7', VOTI = 'moot';
  const id = location.hostname === 'rebane.tech' ? ID : window.MOOT_ID || ''; if (!id) return;
  const en = document.documentElement.lang === 'en', T = (e, i) => en ? i : e, PRIV = '/privaatsus/' + T('', 'en.html'), PEALKIRI = document.title;
  const loe = () => { try { return localStorage.getItem(VOTI); } catch (e) { return null; } }, sea = v => { try { localStorage.setItem(VOTI, v); } catch (e) { /* salvestus on keelatud: küsime järgmisel korral uuesti */ } };
  /** Aadress ilma #-osa ja päringuta; alles jääb ainult kampaania märgis (utm_…). */
  const puhas = a => { try { const u = new URL(a), q = [...u.searchParams].filter(([k]) => /^utm_/.test(k)); return u.origin + u.pathname + (q.length ? '?' + new URLSearchParams(q) : ''); } catch (e) { return ''; } };
  let kaib = false;
  const alusta = () => {
    window['ga-disable-' + id] = false; if (kaib) return; kaib = true;
    window.dataLayer = window.dataLayer || []; const gtag = window.gtag = function () { dataLayer.push(arguments); };
    gtag('consent', 'default', { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'granted' });
    /* seaded enne käsku 'js': konto seade „ignoreeri lehe seadistust“ saadab esimese lugemise kohe selle järel */
    const S = { page_location: puhas(location.href), page_referrer: puhas(document.referrer), page_title: PEALKIRI, allow_google_signals: false, allow_ad_personalization_signals: false, cookie_expires: 31536000, cookie_flags: 'SameSite=Lax;Secure' };
    gtag('set', S); gtag('js', new Date()); gtag('config', id, S);
    /* Analyticsi laiendatud mõõtmine saadaks välislingi aadressi. Tavalise lingi vajutus loetakse, aga kui lingis on päring või koordinaadid (kaardi juhatus), paneme lugemise selleks ajaks kinni */
    for (const e of ['click', 'auxclick']) window.addEventListener(e, x => { const a = x.target.closest && x.target.closest('a[href]'); if (!a || a.host === location.host || !(a.search || a.hash || /\d\.\d{3}/.test(a.pathname)) || loe() !== '1') return; window['ga-disable-' + id] = true; setTimeout(() => { if (loe() === '1') window['ga-disable-' + id] = false; }, 700); }, true);
    const s = document.createElement('script'); s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=' + id; document.head.append(s);
  };
  const lopeta = () => {
    window['ga-disable-' + id] = true;
    for (const k of document.cookie.split('; ').map(c => c.split('=')[0]).filter(k => /^_ga/.test(k))) for (const d of ['', '; domain=' + location.hostname, '; domain=.' + location.hostname]) document.cookie = k + '=; max-age=0; path=/' + d;
  };
  const vali = v => { sea(v); v === '1' ? alusta() : lopeta(); naitaValikut(); };
  /* privaatsuse leht: nupud, millega saab meelt muuta */
  const naitaValikut = () => { const k = document.getElementById('moot-valik'); if (!k) return; const v = loe(); k.hidden = false; for (const b of k.querySelectorAll('button')) { b.setAttribute('aria-pressed', String(b.dataset.moot === v)); b.onclick = () => vali(b.dataset.moot); }
    k.querySelector('[role=status]').textContent = v === '1' ? T('Praegu loeme sinu külastusi.', 'Your visits are being counted.') : T('Praegu me sinu külastusi ei loe.', 'Your visits are not being counted.'); };
  const lingid = () => { for (const k of document.querySelectorAll('details.allikad, .jalus, .minust')) { const p = document.createElement('p'), a = document.createElement('a'); a.href = PRIV; a.textContent = T('Privaatsus ja küpsised', 'Privacy and cookies'); if (k.matches('.minust')) a.style.cssText = 'display:inline;padding:0;border:0;background:none;box-shadow:none;text-decoration:underline;text-underline-offset:3px'; const n = k.matches('.jalus') && k.querySelector('nav'); if (n) { n.append(a); continue; } p.append(a); k.append(p); } };
  const kysi = () => {
    const st = document.createElement('style'); st.textContent = `
.moot { position:fixed; z-index:60; left:12px; right:12px; bottom:calc(env(safe-area-inset-bottom, 0px) + 12px); max-width:400px; margin-inline:auto; box-sizing:border-box; padding:18px 20px 20px; border-radius:22px; font:450 1rem/1.45 Bricolage, system-ui, sans-serif; text-align:left; letter-spacing:0;
  color:light-dark(#12181b,#f3f6ff); background:light-dark(rgba(249,251,252,.94),rgba(16,22,58,.95)); border:1px solid light-dark(rgba(20,35,45,.1),rgba(223,230,245,.16)); box-shadow:0 10px 34px rgba(3,6,22,.4); -webkit-backdrop-filter:blur(20px); backdrop-filter:blur(20px); animation:moot-tule .45s cubic-bezier(.2,.8,.2,1) both; }
.moot h2 { margin:0 0 6px; font-size:1.1875rem; font-weight:800; letter-spacing:-.02em; line-height:1.2; color:inherit; } .moot p { margin:0; color:light-dark(#525f67,#c3cdea); font-size:.9375rem; } .moot p a { color:inherit; text-underline-offset:3px; white-space:nowrap; }
.moot div { display:grid; grid-template-columns:1fr 1fr; gap:10px; margin-top:14px; } .moot button { min-height:48px; padding:0 14px; border:0; border-radius:14px; font:700 1rem Bricolage, system-ui, sans-serif; color:inherit; background:light-dark(#e3e9eb,rgba(223,230,245,.16)); cursor:pointer; -webkit-tap-highlight-color:transparent; }
.moot :focus-visible { outline:3px solid light-dark(#0068bd,#5aa9f2); outline-offset:2px; } @media (hover:hover) { .moot button:hover { background:light-dark(#d5dee1,rgba(223,230,245,.26)); } }
@media (min-width:700px) { .moot { left:auto; right:20px; bottom:44px; margin:0; } }
@media (max-width:699px) and (max-height:700px) { .moot { left:8px; right:8px; bottom:calc(env(safe-area-inset-bottom, 0px) + 8px); padding:12px 14px; } .moot h2 { margin-bottom:2px; font-size:1.0625rem; } .moot p { font-size:.875rem; line-height:1.35; } .moot div { margin-top:10px; } .moot button { min-height:44px; } } /* madal ekraan: otsing jääb teate kohale näha */
@media (max-width:899px) { .moot.kaardil { z-index:5; top:calc(env(safe-area-inset-top, 0px) + 72px); bottom:auto; } } /* kaardil jääb vastus all lehel näha */
@keyframes moot-tule { from { opacity:0; transform:translateY(24px); } } @media (prefers-reduced-motion:reduce) { .moot { animation:none; } }`;
    const k = document.createElement('section'); k.className = document.getElementById('kaart') ? 'moot kaardil' : 'moot'; k.setAttribute('aria-label', T('Külastuste lugemine', 'Visit statistics'));
    k.innerHTML = `<h2>${T('Kas tohin külastusi lugeda?', 'May I count visits?')}</h2><p>${T('Siis näen, millised lehed on kasulikud. Loeb Google Analytics. Sinu otsitud aadressi sinna ei saada.', 'It shows me which pages are useful. Google Analytics does the counting. The address you search for is not sent.')} <a href="${PRIV}">${T('Loe lähemalt', 'Read more')}</a></p><div><button type="button" data-v="0">${T('Ei luba', 'No')}</button><button type="button" data-v="1">${T('Luban', 'Yes')}</button></div>`;
    for (const e of ['pointerdown', 'mousedown', 'touchstart', 'touchmove', 'wheel', 'click']) k.addEventListener(e, x => x.stopPropagation(), { passive: true });      // avalehe rebane ja kaart selle all ei reageeri
    for (const b of k.querySelectorAll('button')) b.addEventListener('click', () => { k.remove(); st.remove(); vali(b.dataset.v); });
    document.head.append(st); document.body.append(k);
  };
  const algus = () => {
    lingid(); naitaValikut(); const v = loe(); if (v === '1') return alusta(); if (v === '0' || navigator.globalPrivacyControl || document.getElementById('moot-valik')) return;
    const proovi = () => { if (loe() !== null) return; document.querySelector('dialog[open]') || document.hidden ? setTimeout(proovi, 900) : kysi(); }; setTimeout(proovi, 2500);      // kaardi tutvustus enne, küsimus pärast
  };
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', algus) : algus();
})();
