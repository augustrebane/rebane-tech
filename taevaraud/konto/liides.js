'use strict';
/* Taevaraua kontod mängu sees: nupp avalehel ja seadetes, sisselogimise kaart ja konto kaart. Kasutab mängu liidese nuppe ja kaarte (rpg/liides.js).
   Kest laeb selle faili kohe pärast rpg/liides-konto.js. */
(() => {
const K = window.Konto, U = RPG.liides, h = U.h; if (!K || !K.sees) return;
const en = RPG.keel === 'en', T = (et, ing) => (en ? ing : et), TEADE = en ? 'privaatsus/en/' : 'privaatsus/';      // keelt vahetades laetakse see fail uuesti
const G = '<svg viewBox="0 0 48 48" width="20" height="20" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>';
const INIMENE = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="currentColor"><circle cx="12" cy="7.5" r="4.5"/><path d="M3 21c0-4.6 4-7.5 9-7.5s9 2.9 9 7.5z"/></svg>';
const CSS = `
.tr .tr-nupp.tr-kontonupp{width:100%;min-height:52px;font-size:18px}
.tr .tr-nupp.tr-kontonupp.sisse{--nt:#7a4f12;color:#fff3d6;filter:drop-shadow(0 0 9px rgba(255,190,80,.5))}.tr .tr-nupp.tr-kontonupp.sisse svg{color:#ffd487}
.tr.kunst .tr-nupp.tr-kontonupp.sisse::before{background:linear-gradient(rgba(214,146,38,.62),rgba(120,70,10,.62))}
.tr .tr-nupp.tr-kontonupp.oota{visibility:hidden}
.tr-kontokoht{display:flex;flex-direction:column;align-items:stretch;gap:9px}.tr-kontokoht.pikk{margin-bottom:12px}.tr-kontokoht.pikk .tr-konto{margin-bottom:0}
.tr-kaardikiht:has(.tr-kontovorm){align-items:center!important}
.tr .tr-kontovorm form,.tr .tr-kontovorm .osa{display:flex;flex-direction:column;gap:10px;margin:0}
.tr-kontovorm .tr-tekst{font-size:17px}
.tr .tr-kontovorm label{display:flex;flex-direction:column;gap:4px;font:600 15px/1.2 var(--f-sans);color:var(--linane2)}
.tr .tr-kontovorm input{min-height:46px;padding:8px 12px;font:500 18px/1.2 var(--f-sans);color:#fff6e4;background:rgba(0,0,0,.5);border:1px solid #6b5b44;-webkit-user-select:text;user-select:text;touch-action:auto;caret-color:var(--huum)}
.tr .tr-kontovorm input:focus{outline:2px solid var(--kask);outline-offset:0}
.tr .tr-kontovorm .google{display:flex;align-items:center;justify-content:center;gap:10px;min-height:46px;background:#fff;color:#1f1f1f;font:600 17px/1 var(--f-sans);border-radius:4px}
.tr .tr-kontovorm .voi{display:flex;align-items:center;gap:10px;font:500 15px/1 var(--f-sans);color:var(--linane3)}.tr-kontovorm .voi::before,.tr-kontovorm .voi::after{content:'';flex:1;height:1px;background:#4d4030}
.tr .tr-kontovorm .lingid{display:flex;flex-wrap:wrap;justify-content:space-between;gap:0 14px}
.tr .tr-kontovorm .link,.tr .tr-kontovorm a{min-height:40px;display:inline-flex;align-items:center;font:600 16px/1.2 var(--f-sans);color:#ffd487;text-decoration:underline;text-underline-offset:3px}
.tr .tr-kontovorm .vaike{font:500 15px/1.35 var(--f-sans);color:var(--linane2)}.tr .tr-kontovorm .vaike a{display:inline;min-height:0;font-size:15px}
.tr .tr-kontovorm .teade{font:600 16px/1.3 var(--f-sans);color:#ffb09c}.tr .tr-kontovorm .teade.hea{color:var(--roh)}.tr .tr-kontovorm .teade:empty{display:none}
.tr .tr-kontovorm .epost{overflow-wrap:anywhere;color:#fff}
.tr .tr-kontovorm [aria-busy=true]{opacity:.55;pointer-events:none}
`;
if (!document.getElementById('konto-css')) { const s = document.createElement('style'); s.id = 'konto-css'; s.textContent = CSS; document.head.appendChild(s); }

const vana = U.osad.konto;
U.osad.konto = L => {
  vana(L); const m = L.m, rida = L.kontorida; let kinni = null, nupud = [];
  /* Kuni konto alles laeb, on nupu koht selline nagu eelmisel korral: nii avaleht ei hüppa */
  const oliSees = () => { try { return localStorage.getItem('taevaraud-sees') === '1'; } catch (e) { return false; } }, jata = () => { try { localStorage.setItem('taevaraud-sees', K.kasutaja ? '1' : '0'); } catch (e) { /* salvestus võib olla keelatud */ } };
  const silt = b => { if (K.valmis) jata(); const sees = K.valmis || K.viga ? !!K.kasutaja : oliSees(); b.lastChild.textContent = sees ? T('Minu konto', 'My account') : T('Logi sisse või tee konto', 'Sign in or create an account'); b.classList.toggle('sisse', !sees); b.classList.toggle('oota', !K.valmis && !K.viga); };      // koht on kohe olemas, et avaleht laadimise ajal ei hüppaks
  L.kontorida = pikk => {
    const r = rida(pikk); if (m.K) return r; K.varskenda && K.varskenda();                       // mängu ajal ei logita sisse ega välja
    const b = h('button.tr-nupp.tr-kontonupp', { onclick: L.klops(() => { L.heli('klops'); K.kasutaja ? konto() : sisse('sisse'); }, { kindel: 1 }) }, h('span', { html: INIMENE, style: 'display:flex' }), h('span')); silt(b); nupud = nupud.filter(q => q.isConnected).concat(b); return h('div.tr-kontokoht', { klass: pikk ? 'pikk' : '' }, b, r);
  };
  L.kontoSisse = () => sisse('sisse');      // hoiatuse kaart „Mängid ilma kontota“ avab sellega sisselogimise
  const lahti = K.kuula(() => { nupud.forEach(silt); if (K.muutus && !m.K && m.olek === 'avaleht') K.varskenda(); }); L.lahti.push(() => { lahti(); nupud = []; });

  const kaart = (pealk, ...sisu) => { if (kinni) kinni(); const el = h('div.tr-leht2.tr-kontovorm', { role: 'dialog', 'aria-label': pealk }, h('div.tr-kaart', { style: '--c:#e2b44c' }, h('div.tr-kaardisisu', h('h3.tr-pealk', pealk), sisu))), k = L.kaardile(el, { kindel: 1, sulgus: () => { if (kinni === kk) kinni = null; } }), kk = () => k(); kinni = kk; return el; };
  const teade = () => h('p.teade', { role: 'status' }), utle = (t, s, hea) => { t.textContent = s; t.classList.toggle('hea', !!hea); };
  /* Toimingu ajal on kaart lukus; õnnestumise järel hävib vana liides koos kaardiga, sest mäng algab avalehelt uuesti */
  const tee = async (el, t, f, hea) => { utle(t, ''); el.setAttribute('aria-busy', 'true'); try { const r = await f(); if (hea) utle(t, typeof hea === 'function' ? hea(r) : hea, 1); } catch (e) { utle(t, K.lause(e)); } finally { el.removeAttribute('aria-busy'); } };
  const link = (t, f) => h('button.link', { onclick: L.klops(() => { L.heli('klops'); f(); }) }, t), sulge = () => L.nupp(T('Sulge', 'Close'), () => kinni && kinni(), {});

  function sisse(viis, meil) {
    const t = teade(), sis = (silt, o) => { const i = h('input', o); return [h('label', silt, i), i]; }, uus = viis === 'uus', [le, ie] = sis(T('E-post', 'Email'), { type: 'email', name: 'email', autocomplete: 'email', autocapitalize: 'none', spellcheck: 'false', inputmode: 'email', required: true, value: meil || null });
    if (viis === 'parool') {
      const osa = h('form', { novalidate: true, onsubmit: e => { e.preventDefault(); tee(osa, t, () => K.unustas(ie.value.trim()), T('Kui selle e-postiga konto on olemas, saatsime sinna kirja. Vaata ka rämpsposti.', 'If there is an account with this email, we have sent it a message. Check your spam folder too.')); } }, h('p.tr-tekst', T('Saadame sulle lingi, millega saad uue parooli panna.', 'We will send you a link for setting a new password.')), le, t, L.nupp(T('Saada link', 'Send the link'), () => osa.requestSubmit(), { pea: 1 }), h('div.lingid', link(T('Tagasi', 'Back'), () => sisse('sisse', ie.value.trim())))); kaart(T('Uus parool', 'New password'), osa); return;
    }
    const [lp, ip] = sis(T('Parool', 'Password') + (uus ? T(' (vähemalt 8 tähemärki)', ' (at least 8 characters)') : ''), { type: 'password', name: 'password', autocomplete: uus ? 'new-password' : 'current-password', required: true });
    const saada = e => { e.preventDefault(); const a = ie.value.trim(), p = ip.value; if (!a) return utle(t, T('Kirjuta oma e-post.', 'Enter your email.')); if (!p) return utle(t, T('Kirjuta parool.', 'Enter your password.')); if (uus && p.length < 8) return utle(t, T('Parool peab olema vähemalt 8 tähemärki pikk.', 'The password must be at least 8 characters long.')); tee(osa, t, () => (uus ? K.uus(a, p) : K.sisse(a, p))); };
    const vorm = h('form', { novalidate: true, onsubmit: saada }, le, lp, t, L.nupp(uus ? T('Tee konto', 'Create account') : T('Logi sisse', 'Sign in'), () => vorm.requestSubmit(), { pea: 1 }), h('button', { type: 'submit', hidden: true, tabindex: '-1' }));      // peidetud nupp: Enter saadab vormi
    const osa = h('div.osa', h('p.tr-tekst', T('Kontoga leiad sama kangelase nii telefonist kui ka arvutist.', 'With an account you will find the same hero on your phone and your computer.')), h('button.google', { onclick: () => tee(osa, t, () => K.google()) }, h('span', { html: G, style: 'display:flex' }), T('Jätka Google’iga', 'Continue with Google')), h('div.voi', T('või', 'or')), vorm,
      h('div.lingid', uus ? link(T('Mul on konto olemas', 'I already have an account'), () => sisse('sisse', ie.value.trim())) : link(T('Tee uus konto', 'Create a new account'), () => sisse('uus', ie.value.trim())), uus ? null : link(T('Unustasin parooli', 'I forgot my password'), () => sisse('parool', ie.value.trim()))),
      h('p.vaike', uus ? T('Konto võid teha, kui oled vähemalt 13-aastane; noorema eest teeb selle lapsevanem. ', 'You can create an account if you are at least 13; for a younger player, a parent does it. ') : '', T('Mida me salvestame: ', 'What we store: '), h('a', { href: TEADE, target: '_blank', rel: 'noopener' }, T('privaatsusteade', 'privacy notice')), '.'), sulge());
    kaart(uus ? T('Uus konto', 'New account') : T('Logi sisse', 'Sign in'), osa);
  }

  function konto() {
    const u = K.kasutaja, t = teade(); if (!u) return; const osa = h('div.osa', h('p.tr-tekst', T('Oled sisse logitud: ', 'You are signed in: '), h('b.epost', u.epost || T('Google’i konto', 'Google account'))),
      u.kinnitatud ? null : h('p.vaike', T('E-post on kinnitamata. Mängida saad ka nii, aga unustatud parooli saad taastada ainult õige aadressiga. ', 'Your email is not confirmed. You can still play, but a forgotten password can only be reset with the right address. '), link(T('Saada kinnituskiri uuesti', 'Send the confirmation email again'), () => tee(osa, t, () => K.kinnita(), on => (on ? T('E-post on kinnitatud.', 'Your email is confirmed.') : T('Kiri on saadetud. Vaata ka rämpsposti.', 'The email has been sent. Check your spam folder too.'))))), t,
      L.nupp(T('Logi välja', 'Sign out'), () => tee(osa, t, () => K.valja()), {}), h('p.vaike', T('Pärast väljalogimist jäävad kangelased selles seadmes ikka alles.', 'After you sign out, your heroes also stay on this device.')), h('div.lingid', link(T('Kustuta konto', 'Delete account'), kustuta), h('a', { href: TEADE, target: '_blank', rel: 'noopener' }, T('Privaatsusteade', 'Privacy notice'))), sulge()); kaart(T('Minu konto', 'My account'), osa);
  }
  function kustuta() {
    const u = K.kasutaja, t = teade(); if (!u) return; const ip = u.parooliga ? h('input', { type: 'password', autocomplete: 'current-password', name: 'password' }) : null, teeb = () => { if (ip && !ip.value) return utle(t, T('Kirjuta parool.', 'Enter your password.')); tee(osa, t, () => K.kustuta(ip ? ip.value : '')); };
    const osa = h('form', { novalidate: true, onsubmit: e => { e.preventDefault(); teeb(); } }, h('p.tr-tekst', T('Konto ja sellel olevad kangelased kustutatakse jäädavalt. Selles seadmes jäävad kangelased alles.', 'The account and the heroes on it will be deleted for good. The heroes on this device will stay.')), ip ? h('label', T('Kinnita oma parooliga', 'Confirm with your password'), ip) : h('p.vaike', T('Kinnitamiseks logi Google’iga uuesti sisse.', 'To confirm, we will ask you to sign in with Google again.')), t, h('div.tr-nupud', L.nupp(T('Tagasi', 'Back'), konto, {}), L.nupp(T('Kustuta jäädavalt', 'Delete for good'), teeb, { oht: 1, kindel: 1 }))); kaart(T('Kustuta konto?', 'Delete account?'), osa);
  }
};
})();
