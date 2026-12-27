/* Tehtud skriptiga rpg/inglise/tolge.js failist demo/rpg/liides-konto.js. Ära muuda käsitsi. */
'use strict';
/* Taevaraud, liides: kontole salvestamise olekurida (avaleht ja menüü), valik kahe seisu vahel, ooteteade ja teade uuemast seisust.
   Otsused teeb konto.js; siin on ainult see, mida mängija näeb. */
(function (G) {
const R = G.RPG = G.RPG || {}, U = R.liides = R.liides || {}; U.osad = U.osad || {};
const num = v => (typeof v === 'number' && isFinite(v) ? v : 0), kaks = n => String(n).padStart(2, '0');
/* aeg eesti kombel: „täna kell 14.20", „eile kell 9.05", „21.12 kell 9.05" */
U.kunas = t => { if (!(t > 0)) return ''; const d = new Date(t), n = new Date(), p = x => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime(), v = Math.round((p(n) - p(d)) / 864e5); return (v === 0 ? 'today' : v === 1 ? 'yesterday' : d.getDate() + '/' + (d.getMonth() + 1) + (d.getFullYear() !== n.getFullYear() ? '/' + d.getFullYear() : '')) + ' at ' + d.getHours() + ':' + kaks(d.getMinutes()); };
const LAUSE = {
  otsin: 'Checking whether your account has a save…', tyhi: 'There are no heroes on your account yet.', korras: 'Saving to your account.', seade: 'Playing without an account: your progress is only in this browser. It will not follow you to another device and may be deleted.',
  katkes: 'Not saving to your account right now, only to this device.',
  viga: 'Cannot reach the account. Your progress is safe on this device.', tais: 'The account is full. Your progress is safe on this device.', uuem: 'The account holds a save from a newer version. Reload the page.', lahku: 'The account has another save. Choose which to continue.'
};
const SELGITUS = {
  korras: 'You will find the same hero on every device where you are signed in. Only you can see it.', tyhi: 'When you create a hero, it is saved to this device and to your account.',
  katkes: 'This device used to save to your account too. Sign in and keep playing in the same browser, and your progress will reach your account again.',
  seade: 'Sign in to find the same hero on every device.'
};
U.osad.konto = L => {
  const h = U.h, m = L.m, olek = () => (m.konto ? m.konto.olek : 'seade'), kuhu = K => (((R.maailm || {}).alad || {})[(K.edu || {}).ala] || {}).nimi || '';
  /* katkes: selle seadme seis on varem kontole jõudnud (kinnitatud alus, s = 0), aga praegu ühendust ei ole: mängija on välja logitud või on lahti vana leht */
  const nait = () => { const o = olek(), P = m.profiil; return o === 'seade' && P && P.kangelased.length && P.konto && (P.konto.alus || []).some(q => !q.s) ? 'katkes' : o; };
  /* read, mis on praegu ekraanil: uuendame kohapeal, et leht ei vilguks */
  let read = [], uudis = 0; const taida = q => { const o = nait(), t = m.konto && m.konto.viimati; q.el.dataset.olek = o; q.el.dataset.luhi = 'No account: progress may be lost.'; q.t.textContent = !q.s && !m.K && performance.now() < uudis ? 'A newer save came from your account.' : LAUSE[o] || LAUSE.seade; if (q.s) q.s.textContent = (SELGITUS[o] || '') + (o === 'korras' && t ? ' Last sent ' + U.kunas(t) + '.' : ''); };
  L.kontol = () => ['korras', 'lahku', 'viga', 'tais'].includes(olek());
  /* data-varu: kõige pikem lause hoiab nähtamatult ruumi, et nupud ei hüppaks, kui konto olek muutub */
  L.kontorida = pikk => { const t = h('span'), s = pikk ? h('small') : null, q = { el: h('p.tr-konto', { role: 'status', klass: pikk ? 'pikk' : '', 'data-varu': pikk ? null : LAUSE.seade }, h('i', { 'aria-hidden': 'true' }), h('span', t, s)), t, s }; read = read.filter(z => z.el.isConnected).concat(q); taida(q); return q.el; };
  L.kontoUudis = () => { uudis = performance.now() + 5000; L.kontoMuutus(false); setTimeout(() => { if (L.elus) L.kontoMuutus(false); }, 5100); };
  L.kontoMuutus = uued => { if (uued && L.avalehtUuesti) L.avalehtUuesti(); if (uued && L.koosUuesti) L.koosUuesti(); read = read.filter(q => q.el.isConnected); read.forEach(taida); };

  const kaart = (pealk, tekst, nupud, o) => L.kaardile(h('div.tr-leht2.tr-kontokaart', h('div.tr-kaart', { style: '--c:#e2b44c' }, h('div.tr-kaardisisu', h('h3.tr-pealk', pealk), h('p.tr-tekst', tekst))), nupud), o);
  /* Kaks seisu samast kangelasest: mängija valib ja kinnitab. Mängu ajal ei sulgu see kõrvale koputades. */
  let kysimus = null;
  L.kontoKysib = (q, fn) => {
    if (kysimus) kysimus(); const nimi = q.siin.nimi || q.seal.nimi || 'This hero', kus = { arvuti: 'On another device (computer)', telefon: 'On another device (phone)', tahvel: 'On another device (tablet)' }[q.seade] || 'On another device', luhi = K => 'level ' + K.tase + ', played ' + U.aeg(K.aeg), kelle = z => (z === 'siin' ? 'this device’s' : 'the other device’s');
    const pool = (kumb, K, teine, silt, t) => h('button.tr-kangelane.tr-seis', { 'data-kumb': kumb, onclick: L.klops(() => { L.heli('klops'); L.kysi('Continue this save?', 'You will continue ' + kelle(kumb) + ' save: ' + luhi(K) + '. ' + kelle(kumb === 'siin' ? 'seal' : 'siin').replace(/^./, q => q.toUpperCase()) + ' save (' + luhi(teine) + ') will be lost.', 'Continue this one', () => { if (kysimus) kysimus(); fn(kumb); }, { ei: 'Back' }); }, { kindel: 1 }) }, h('div', h('h3', silt), h('p', 'Level ' + K.tase + (kuhu(K) ? ', ' + kuhu(K) : '')), h('p', 'Played ' + U.aeg(K.aeg) + (t ? ', last ' + U.kunas(t) : ''))));
    const kinni = kaart('Which save do you want to continue?', nimi + ' has been played separately on two devices. The save you choose is kept.', h('div.tr-seisud', pool('siin', q.siin, q.seal, 'On this device', q.siin.viimati), pool('seal', q.seal, q.siin, kus, q.seal.viimati || q.aeg), q.mangus ? null : L.nupp('Back', () => kinni(), { klass: 'vaikne' })), { kindel: q.mangus, sulgus: () => { kysimus = null; } }); kysimus = () => { kysimus = null; kinni(); };
  };
  /* Ilma kontota mängija saab enne esimese kangelase loomist teada, mis tema seisuga juhtuda võib. Selles seadmes üks kord; edaspidi ütleb sama rida avalehel ja seadetes.
     L.kontoSisse (valikuline) avab sisselogimise: annab leht, kus on oma kontod */
  L.kontotaKysib = fn => {
    const S = m.profiil.seaded; if (olek() !== 'seade' || S.kontota) { fn(); return; } let kinni = null; const edasi = () => { S.kontota = 1; if (m.salvesta) m.salvesta(true); kinni(); fn(); };
    kinni = L.kaardile(h('div.tr-leht2.tr-kontokaart.tr-kontotakaart', { role: 'dialog', 'aria-label': 'You are playing without an account' }, h('div.tr-kaart', { style: '--c:#e2b44c' }, h('div.tr-kaardisisu', h('h3.tr-pealk', 'You are playing without an account'), h('p.tr-tekst', 'Your heroes stay only in this browser.'), h('ul', h('li', 'They will not follow you to another device or another browser.'), h('li', 'If you clear your browser data, your heroes are gone for good.'), h('li', 'In a private window they are gone as soon as you close it. Some browsers also delete old data on their own.')), SELGITUS.seade ? h('p.tr-tekst.vaike', SELGITUS.seade) : null)),
      h('div.tr-nupud', L.nupp('Play without an account', edasi, { pea: !L.kontoSisse, kindel: 1 }), L.kontoSisse ? L.nupp('Sign in', () => { kinni(); L.kontoSisse(); }, { pea: 1, kindel: 1 }) : null)));
  };
  /* Enne mängima asumist ootame korraks konto vastust, et mitte jätkata vana seisu */
  L.kontoOotab = (fn, katki) => { let ise = 0; const kinni = kaart('One moment', 'Checking whether your account has a newer save.', h('div.tr-nupud', L.nupp('Continue now', () => fn(), {})), { kindel: 1, sulgus: () => { if (!ise && katki) katki(); } }); return () => { ise = 1; kinni(); }; };
  /* Kangelane, kellega praegu mängiti, on teises seadmes edasi läinud: oleme avalehel ja uuem seis on siin */
  L.kontoUuem = q => {
    const nimi = q.nimi || 'This hero'; let kinni = null; const i = () => m.profiil.kangelased.findIndex(K => K.id === q.id);
    kinni = q.kadunud ? kaart('The hero is gone', nimi + ' was deleted or fell on another device.', h('div.tr-nupud', L.nupp('All right', () => kinni(), { pea: 1 }))) : kaart('The newer save is here', nimi + ' was played on another device in the meantime. The newer save was taken from your account.', h('div.tr-nupud', L.nupp('To the title screen', () => kinni(), {}), L.nupp('Continue', () => { kinni(); if (i() >= 0) m.vali(i()); }, { pea: 1, kindel: 1, heli: 'ava' })));
  };
  L.lahti.push(() => { read = []; });
};
if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(typeof window !== 'undefined' ? window : globalThis);
