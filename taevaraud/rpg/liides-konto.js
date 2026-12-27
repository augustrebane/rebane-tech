'use strict';
/* Taevaraud, liides: kontole salvestamise olekurida (avaleht ja menüü), valik kahe seisu vahel, ooteteade ja teade uuemast seisust.
   Otsused teeb konto.js; siin on ainult see, mida mängija näeb. */
(function (G) {
const R = G.RPG = G.RPG || {}, U = R.liides = R.liides || {}; U.osad = U.osad || {};
const num = v => (typeof v === 'number' && isFinite(v) ? v : 0), kaks = n => String(n).padStart(2, '0');
/* aeg eesti kombel: „täna kell 14.20", „eile kell 9.05", „21.12 kell 9.05" */
U.kunas = t => { if (!(t > 0)) return ''; const d = new Date(t), n = new Date(), p = x => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime(), v = Math.round((p(n) - p(d)) / 864e5); return (v === 0 ? 'täna' : v === 1 ? 'eile' : d.getDate() + '.' + (d.getMonth() + 1) + (d.getFullYear() !== n.getFullYear() ? '.' + d.getFullYear() : '')) + ' kell ' + d.getHours() + '.' + kaks(d.getMinutes()); };
const LAUSE = {
  otsin: 'Vaatan, kas sinu kontol on kangelasi …', tyhi: 'Sinu kontol kangelasi veel ei ole.', korras: 'Salvestub sinu kontole.', seade: 'Mängid ilma kontota: seis on ainult selles brauseris, ei tule teise seadmesse kaasa ja võib kustuda.',
  katkes: 'Kontole praegu ei salvestu, ainult sellesse seadmesse.',
  viga: 'Kontoga ei saa ühendust. Seis on selles seadmes alles.', tais: 'Kontole enam ei mahu. Seis on selles seadmes alles.', uuem: 'Kontol on uuema versiooni seis. Laadi leht uuesti.', lahku: 'Kontol on teine seis. Vali, kumba jätkad.'
};
const SELGITUS = {
  korras: 'Sama kangelase leiad igast seadmest, kus oled sisse logitud. Seda näed ainult sina.', tyhi: 'Kui teed kangelase, salvestub ta sellesse seadmesse ja sinu kontole.',
  katkes: 'Varem salvestus siit ka sinu kontole. Logi sisse ja mängi edasi samas brauseris, siis jõuab seis jälle kontole.',
  seade: 'Kui logid sisse, leiad sama kangelase igast seadmest.'
};
U.osad.konto = L => {
  const h = U.h, m = L.m, olek = () => (m.konto ? m.konto.olek : 'seade'), kuhu = K => (((R.maailm || {}).alad || {})[(K.edu || {}).ala] || {}).nimi || '';
  /* katkes: selle seadme seis on varem kontole jõudnud (kinnitatud alus, s = 0), aga praegu ühendust ei ole: mängija on välja logitud või on lahti vana leht */
  const nait = () => { const o = olek(), P = m.profiil; return o === 'seade' && P && P.kangelased.length && P.konto && (P.konto.alus || []).some(q => !q.s) ? 'katkes' : o; };
  /* read, mis on praegu ekraanil: uuendame kohapeal, et leht ei vilguks */
  let read = [], uudis = 0; const taida = q => { const o = nait(), t = m.konto && m.konto.viimati; q.el.dataset.olek = o; q.el.dataset.luhi = 'Kontota: seis võib kustuda.'; q.t.textContent = !q.s && !m.K && performance.now() < uudis ? 'Uuem seis tuli sinu kontolt.' : LAUSE[o] || LAUSE.seade; if (q.s) q.s.textContent = (SELGITUS[o] || '') + (o === 'korras' && t ? ' Viimati saadetud ' + U.kunas(t) + '.' : ''); };
  L.kontol = () => ['korras', 'lahku', 'viga', 'tais'].includes(olek());
  /* data-varu: kõige pikem lause hoiab nähtamatult ruumi, et nupud ei hüppaks, kui konto olek muutub */
  L.kontorida = pikk => { const t = h('span'), s = pikk ? h('small') : null, q = { el: h('p.tr-konto', { role: 'status', klass: pikk ? 'pikk' : '', 'data-varu': pikk ? null : LAUSE.seade }, h('i', { 'aria-hidden': 'true' }), h('span', t, s)), t, s }; read = read.filter(z => z.el.isConnected).concat(q); taida(q); return q.el; };
  L.kontoUudis = () => { uudis = performance.now() + 5000; L.kontoMuutus(false); setTimeout(() => { if (L.elus) L.kontoMuutus(false); }, 5100); };
  L.kontoMuutus = uued => { if (uued && L.avalehtUuesti) L.avalehtUuesti(); if (uued && L.koosUuesti) L.koosUuesti(); read = read.filter(q => q.el.isConnected); read.forEach(taida); };

  const kaart = (pealk, tekst, nupud, o) => L.kaardile(h('div.tr-leht2.tr-kontokaart', h('div.tr-kaart', { style: '--c:#e2b44c' }, h('div.tr-kaardisisu', h('h3.tr-pealk', pealk), h('p.tr-tekst', tekst))), nupud), o);
  /* Kaks seisu samast kangelasest: mängija valib ja kinnitab. Mängu ajal ei sulgu see kõrvale koputades. */
  let kysimus = null;
  L.kontoKysib = (q, fn) => {
    if (kysimus) kysimus(); const nimi = q.siin.nimi || q.seal.nimi || 'See kangelane', kus = { arvuti: 'Teises seadmes (arvuti)', telefon: 'Teises seadmes (telefon)', tahvel: 'Teises seadmes (tahvel)' }[q.seade] || 'Teises seadmes', luhi = K => 'tase ' + K.tase + ', mängitud ' + U.aeg(K.aeg), kelle = z => (z === 'siin' ? 'selle seadme' : 'teise seadme');
    const pool = (kumb, K, teine, silt, t) => h('button.tr-kangelane.tr-seis', { 'data-kumb': kumb, onclick: L.klops(() => { L.heli('klops'); L.kysi('Jätkad seda seisu?', 'Jätkad ' + kelle(kumb) + ' seisu: ' + luhi(K) + '. ' + kelle(kumb === 'siin' ? 'seal' : 'siin').replace(/^./, q => q.toUpperCase()) + ' seis (' + luhi(teine) + ') kaob.', 'Jätka seda', () => { if (kysimus) kysimus(); fn(kumb); }, { ei: 'Tagasi' }); }, { kindel: 1 }) }, h('div', h('h3', silt), h('p', 'Tase ' + K.tase + (kuhu(K) ? ', ' + kuhu(K) : '')), h('p', 'Mängitud ' + U.aeg(K.aeg) + (t ? ', viimati ' + U.kunas(t) : ''))));
    const kinni = kaart('Kumba jätkad?', nimi + ' on kahes seadmes eraldi edasi läinud. Alles jääb see seis, mille valid.', h('div.tr-seisud', pool('siin', q.siin, q.seal, 'Selles seadmes', q.siin.viimati), pool('seal', q.seal, q.siin, kus, q.seal.viimati || q.aeg), q.mangus ? null : L.nupp('Tagasi', () => kinni(), { klass: 'vaikne' })), { kindel: q.mangus, sulgus: () => { kysimus = null; } }); kysimus = () => { kysimus = null; kinni(); };
  };
  /* Ilma kontota mängija saab enne esimese kangelase loomist teada, mis tema seisuga juhtuda võib. Selles seadmes üks kord; edaspidi ütleb sama rida avalehel ja seadetes.
     L.kontoSisse (valikuline) avab sisselogimise: annab leht, kus on oma kontod */
  L.kontotaKysib = fn => {
    const S = m.profiil.seaded; if (olek() !== 'seade' || S.kontota) { fn(); return; } let kinni = null; const edasi = () => { S.kontota = 1; if (m.salvesta) m.salvesta(true); kinni(); fn(); };
    kinni = L.kaardile(h('div.tr-leht2.tr-kontokaart.tr-kontotakaart', { role: 'dialog', 'aria-label': 'Mängid ilma kontota' }, h('div.tr-kaart', { style: '--c:#e2b44c' }, h('div.tr-kaardisisu', h('h3.tr-pealk', 'Mängid ilma kontota'), h('p.tr-tekst', 'Sinu kangelased jäävad ainult sellesse brauserisse.'), h('ul', h('li', 'Teise seadmesse või teise brauserisse need kaasa ei tule.'), h('li', 'Kui kustutad brauseri andmed, kaovad kangelased jäädavalt.'), h('li', 'Privaatses aknas kaovad nad kohe, kui akna sulged. Mõni brauser kustutab vana seisu ka ise.')), SELGITUS.seade ? h('p.tr-tekst.vaike', SELGITUS.seade) : null)),
      h('div.tr-nupud', L.nupp('Mängi ilma kontota', edasi, { pea: !L.kontoSisse, kindel: 1 }), L.kontoSisse ? L.nupp('Logi sisse', () => { kinni(); L.kontoSisse(); }, { pea: 1, kindel: 1 }) : null)));
  };
  /* Enne mängima asumist ootame korraks konto vastust, et mitte jätkata vana seisu */
  L.kontoOotab = (fn, katki) => { let ise = 0; const kinni = kaart('Üks hetk', 'Vaatan, kas sinu kontol on uuem seis.', h('div.tr-nupud', L.nupp('Jätka kohe', () => fn(), {})), { kindel: 1, sulgus: () => { if (!ise && katki) katki(); } }); return () => { ise = 1; kinni(); }; };
  /* Kangelane, kellega praegu mängiti, on teises seadmes edasi läinud: oleme avalehel ja uuem seis on siin */
  L.kontoUuem = q => {
    const nimi = q.nimi || 'See kangelane'; let kinni = null; const i = () => m.profiil.kangelased.findIndex(K => K.id === q.id);
    kinni = q.kadunud ? kaart('Kangelast enam ei ole', nimi + ' kustutati või langes teises seadmes.', h('div.tr-nupud', L.nupp('Selge', () => kinni(), { pea: 1 }))) : kaart('Uuem seis on siin', nimi + ' läks vahepeal teises seadmes edasi. Võtsin uuema seisu sinu kontolt.', h('div.tr-nupud', L.nupp('Avalehele', () => kinni(), {}), L.nupp('Jätka', () => { kinni(); if (i() >= 0) m.vali(i()); }, { pea: 1, kindel: 1, heli: 'ava' })));
  };
  L.lahti.push(() => { read = []; });
};
if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(typeof window !== 'undefined' ? window : globalThis);
