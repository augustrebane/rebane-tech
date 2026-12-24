/* Tehtud skriptiga rpg/inglise/tolge.js failist demo/rpg/liides-koos.js. Ära muuda käsitsi. */
'use strict';
/* Taevaraud, liides: kahekesi koos mängimine. Aken „Mängi koos" (kutse, liitumine, lõpetamine), sõbra riba mänguvaates, teated ja nupp surmaekraanil.
   Ühendust ja otsuseid hoiab juhtkood (koos-mang.js); siin on ainult see, mida mängija näeb. Sõbra nimi tuleb teisest seadmest: ainult tekstina. */
(function (G) {
const R = G.RPG = G.RPG || {}, U = R.liides = R.liides || {}; U.osad = U.osad || {};
const num = v => (typeof v === 'number' && isFinite(v) ? v : 0), piira = (v, a, b) => (v < a ? a : v > b ? b : v);
/* Miks koos mängimine ei alanud või lõppes */
const MIKS = {
  pole: ['Could not connect to play together.', 'Sign in. If you already are, ask the page owner for permission to take part.'],
  karm: ['A one-life hero cannot play together.', 'The connection can stutter, and that must not cost them their life. Choose another hero.'],
  eiLeia: ['No game was found with this code.', 'Check the code and make sure your friend has the game open on screen.'],
  tais: ['This game already has two players.', ''],
  sama: ['This hero is already playing on another device.', 'Choose another hero, or their progress would split in two.'],
  aken: ['Both windows are in the same browser.', 'They would overwrite each other\'s saves. Open the second player on another device or in another browser.'],
  versioon: ['You have different versions of the game.', 'Both of you should reload the page and try again.'],
  luba: ['You can see this page, but you cannot join in.', 'The owner of the page has to give you permission to take part.'],
  viga: ['The connection was lost.', 'Try again.'], kadus: ['The connection to your friend was lost.', 'Everything your hero found is still there.'], lahkus: ['Playing together has ended.', 'Everything your hero found is still there.']
};
/* Leht, millel on oma kontod (window.Konto): seal ei ole Claude'i jagamisõigusi ja koos mängida saab igaüks, kes on sisse logitud */
const MIKS_OMA = { pole: ['Could not connect to play together.', 'Check your internet connection and try again.'], luba: ['The connection for playing together was closed.', 'Sign in again and then retry.'] };
const kontota = () => { const q = G.Konto; return !!(q && q.sees && q.valmis && !q.kasutaja); }, miksi = m => (G.Konto && MIKS_OMA[m]) || MIKS[m];
U.osad.koos = L => {
  const h = U.h, m = L.m, K0 = () => m.koos || null, nimi = s => (s && s.nimi) || 'Friend', klass = s => (s ? '' + (R.KLASSID[s.klass] || '') + ', level ' + s.tase : '');

  /* ---------- Aken ---------- */
  let valitud = 0, sisestus = '';
  const kopeeri = (tekst, nupp) => { const ok = t => { nupp.querySelector('span').textContent = t; L.heli('klops'); }; try { navigator.clipboard.writeText(tekst).then(() => ok('Copied'), () => ok('Copy it by hand')); } catch (e) { ok('Copy it by hand'); } };
  const jagab = () => { try { return !!navigator.share && G.matchMedia('(pointer: coarse)').matches; } catch (e) { return false; } };      // telefonis avaneb telefoni enda jagamise aken
  const koodirida = kood => h('p.tr-kood', { 'aria-label': 'Invite code' }, [...R.koos.koodina(kood)].map(c => (c === '-' ? h('i', '·') : h('b', c))));
  const teatekast = k => { const q = miksi(k.miks); return q ? h('div.tr-koosteade', { role: 'status' }, h('b', q[0]), q[1] ? h('span', q[1]) : null) : null; };
  const oota = (tekst, all) => h('div.tr-koosootab', h('i', { 'aria-hidden': 'true' }), h('div', h('b', tekst), all ? h('span', all) : null));
  L.paneelid.koos = { nimi: 'Play together', ikoon: 'koos', ekraanil: 1, tee(O) {
    const F = L.raam(O, { style: '--pw:620px;--ph:540px' }), k = K0(); F.sisu.classList.add('tr-koossisu');
    const liituma = sis => { const kood = R.koos.koodiks(sis.value); if (!kood) { L.heli('ei'); L.teade('The code has 8 letters and digits.', { liik: 'ei' }); sis.focus(); return; } sisestus = ''; k.liitu(kood, valitud); };
    const uuenda = () => {
      const s = U.tyhjenda(F.sisu), o = k ? k.olek : 'ei', mangus = !!m.K && !L.ekraaniNimi, lopeta = t => h('div.tr-nupud', L.nupp(t, () => k.lopeta(), { kindel: 1 }));
      if (!k) { s.append(h('p.tr-tekst', miksi('pole')[0])); return; }
      if (o === 'avab') s.append(oota('Connecting', 'This can take a few seconds.'), lopeta('Cancel'));
      else if (o === 'ootab') {
        const link = R.koos.link(k.kood); if (k.miks === 'kadus') s.append(h('div.tr-koosteade', { role: 'status' }, h('b', MIKS.kadus[0]), h('span', 'The invite is still open, and the same code brings them back.'))); s.append(h('p.tr-tekst', link ? 'Send the link to your friend. They sign in, choose a hero and press “Join”. The code can also be typed in.' : 'Send this code to your friend. They open Taevaraud, choose “Play together” and enter the code.'), koodirida(k.kood), h('div.tr-nupud', L.nupp('Copy code', e => kopeeri(R.koos.koodina(k.kood), e.currentTarget), { pea: !link }), !link ? null : jagab() ? L.nupp('Share link', () => { navigator.share({ title: 'Taevaraud', url: link }).catch(() => {}); }, { pea: 1 }) : L.nupp('Copy link', e => kopeeri(link, e.currentTarget), { pea: 1 })), oota('Waiting for your friend', 'You can keep playing meanwhile, but keep the game open on screen. They will appear beside you.'), lopeta('Cancel invite'));
      } else if (o === 'otsib') s.append(oota('Looking for game ' + R.koos.koodina(k.kood), 'Your friend\'s invite has to be open.'), lopeta('Cancel'));
      else if (o !== 'ei') {
        const q = k.sober; s.append(h('div.tr-koossober', h('div.tr-kirik', U.pildid.nimePilt(q ? q.nimi : '', 4)), h('div', h('h3', nimi(q)), h('p', klass(q)), h('p', o === 'katkes' ? 'No connection. Waiting for them to come back.' : k.roll === 'v' ? 'Visiting your world.' : 'You are visiting their world.'))));
        s.append(h('p.tr-tekst', k.roll === 'v' ? 'You lead the way: when you go to another place, your friend comes along. Quests move forward in your story.' : 'The host leads the way. Experience, items and money are yours to keep. Your own story waits at home exactly where you left it.'), h('p.tr-tekst', 'Each of you gets your own loot. If one falls, they rise again beside the other.'), lopeta('Stop playing together'));
      } else {
        const t = teatekast(k); if (t) s.append(t); s.append(h('p.tr-tekst', 'Two players, one world. Each plays on their own device with their own hero. You share the enemies, and each gets their own loot.'));
        if (kontota()) { s.append(h('div.tr-koosteade.palve', { role: 'status' }, h('b', 'Sign in first to play together.'), h('span', mangus ? 'You can do that on the title screen. Your heroes come along to the account.' : sisestus ? 'Your heroes come along to the account, and your friend\'s code is remembered.' : 'Your heroes come along to the account.')), mangus || !L.kontorida ? '' : L.kontorida()); return; }
        if (mangus) s.append(h('div.tr-nupud', L.nupp('Invite a friend', () => k.kutsu(), { pea: 1, kindel: 1, ikoon: 'koos' })), h('div.tr-koosvoi', h('span', 'or')));
        const P = m.profiil, list = P.kangelased.filter(q => !q.karm); if (!mangus) { if (!list.length) { s.append(h('p.tr-tekst', 'Create a hero first, then you can play together.')); return; } if (!P.kangelased[valitud] || P.kangelased[valitud].karm) valitud = P.kangelased.indexOf(list[0]); s.append(h('h4.tr-pealk', 'Choose a hero'), h('div.tr-koosvalik', { role: 'radiogroup' }, list.map(q => { const i = P.kangelased.indexOf(q); return h('button', { role: 'radio', 'aria-checked': String(i === valitud), onclick: L.klops(() => { valitud = i; L.heli('klops'); uuenda(); }) }, h('b', q.nimi || '———'), h('span', '' + (R.KLASSID[q.klass] || '') + ', level ' + q.tase)); }))); }
        const sis = h('input.tr-sisend', { id: 'tr-kood', maxlength: 12, autocomplete: 'off', autocapitalize: 'characters', spellcheck: 'false', 'aria-label': 'Friend\'s code', placeholder: 'Friend\'s code' }); sis.value = sisestus; sis.addEventListener('input', () => { sisestus = sis.value; }); sis.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') { e.preventDefault(); liituma(sis); } if (e.key === 'Escape') L.sulge(); });
        s.append(h('div.tr-kooskood', sis, L.nupp('Join', () => liituma(sis), { pea: !mangus, kindel: 1 })), h('p.tr-vaike', mangus ? 'When you join, you go to your friend\'s world. Your own world will wait.' : 'To invite a friend, open your hero first, then choose “Play together” from the menu.'), h('p.tr-vaike', 'This is still a trial. Your friend sees your hero\'s name, level and gear.'));
      }
    };
    O.uuenda = uuenda; uuenda(); return F.el; } };

  /* ---------- Sõbra riba mänguvaates ---------- */
  const nimeEl = h('b'), tasand = h('small'), eluEl = h('i'), nool = h('em', { 'aria-hidden': 'true' }), riba = L.sobraRiba = h('button.tr-sober', { hidden: true, 'aria-label': 'Playing together' }, h('div', nimeEl, tasand, nool), h('div.tr-soberelu', eluEl)); riba.addEventListener('click', L.klops(() => L.ava('koos'))); let ribaS = '', t0 = 0;
  L.igal(dt => {
    t0 -= dt; if (t0 > 0) return; t0 = .1; const k = K0(), S = m.S, q = S && S.sober, naita = !!k && !!m.K && !L.ekraaniNimi && k.olek !== 'ei'; if (riba.hidden === naita) { riba.hidden = !naita; if (L.korralda) L.korralda(); } if (!naita) { ribaS = ''; return; }
    const o = k.olek, s = k.sober, d = q ? R.kaugus(q.x, q.y, S.me.x, S.me.y) : 0, seis = o === 'ootab' ? 'waiting' : o === 'avab' ? 'connecting' : o === 'otsib' ? 'searching' : o === 'laeb' && !q ? 'arriving' : o === 'katkes' ? 'no connection' : q && q.surnud ? 'has fallen' : q && q.eemal ? 'is away' : d > 14 ? '' + Math.round(d) + ' m' : 'level ' + (s ? s.tase : ''), n = s ? nimi(s) : 'Together';
    let nurk = ''; if (q && !q.surnud && d > 11) { const p = R.geo.ekraanil(q.x - S.me.x, q.y - S.me.y, 0); nurk = Math.round(Math.atan2(p[1], p[0]) * 180 / Math.PI / 6) * 6; } const elu = q ? Math.round(piira(q.elu / q.eluMax, 0, 1) * 100) : 0, v = n + '|' + seis + '|' + elu + '|' + nurk + '|' + o; if (v === ribaS) return; ribaS = v;
    nimeEl.textContent = n; tasand.textContent = seis; eluEl.style.transform = 'scaleX(' + elu / 100 + ')'; nool.style.display = nurk === '' ? 'none' : ''; nool.style.transform = 'rotate(' + (nurk || 0) + 'deg)'; riba.classList.toggle('vait', !q || o === 'katkes' || !!q.eemal); riba.classList.toggle('langes', !!(q && q.surnud));
  });

  /* ---------- Teated ---------- */
  L.koosMuutus = (olek, vana) => { const P = L.paneel(); if (P && P.nimi === 'koos') L.uuenda(); ribaS = ''; if (olek === 'koos' && vana !== 'koos') { L.heli('leid2'); if (P && P.nimi === 'koos') L.sulge(); } };
  L.koosTeade = (mis, q) => {
    const k = K0(), s = (q && (q.nimi !== undefined ? q : q.sober)) || (k && k.sober), n = nimi(s), hele = '#8fdcff'; if (mis === 'lopp') { const t = miksi(q.miks); if (q.kood && ['eiLeia', 'kadus', 'viga', 'tais'].includes(q.miks)) { sisestus = R.koos.koodina(q.kood); if (L.paneel() && L.paneel().nimi === 'koos') L.uuenda(); }      // sama kood on tagasi tulles juba ees
      if (q.ootab) { if (!(L.paneel() && L.paneel().nimi === 'koos')) L.teade('The connection to your friend was lost. The same code brings them back.', { liik: 'ei', kestus: 5000 }); return; }
      if (q.miks === 'ise') { if (q.kylas) L.teade('You are back in your own world.', { ikoon: 'koos', varv: hele, kestus: 3200 }); } else if (t && m.K && !(L.paneel() && L.paneel().nimi === 'koos')) L.teade((q.miks === 'lahkus' ? '' + n + ' stopped playing together.' : t[0]), { liik: q.miks === 'lahkus' ? '' : 'ei', kestus: 4200 }); return; }
    if (mis === 'saabus') setTimeout(() => { if (L.elus && m.K && !L.ekraaniNimi) L.loosung(n, 'Came to your world. ' + klass(s) + '.', { lyhike: 1 }); }, 200);
    else if (mis === 'leitud') { if (k && k.roll === 'v') L.teade('' + n + ' is on the way to your world.', { ikoon: 'koos', varv: hele, kestus: 3600 }); } else if (mis === 'vahetub') L.teade('' + n + ' is moving on. You go along.', { ikoon: 'koos', varv: hele, kestus: 2600 });
    else if (mis === 'teed') L.teade('' + n + ' leads the way. You go along.', { ikoon: 'koos', varv: hele, kestus: 2800 }); else if (mis === 'lugu') L.teade('This is part of the host\'s story. ' + n + ' has to do it.', { ikoon: 'koos', varv: hele, kestus: 3200 });
    else if (mis === 'langes') { L.teade('' + n + ' has fallen.', { liik: 'ei', kestus: 3000 }); L.heli('ei'); } else if (mis === 'tousis') L.teade('' + n + ' has risen.', { ikoon: 'koos', varv: hele, kestus: 2200 }); else if (mis === 'tase') L.teade('' + n + ' reached level ' + num(s && s.tase) + '.', { ikoon: 'koos', varv: '#e2b44c', kestus: 3200 });
  };

  /* ---------- Surmaekraani nupp ----------
     Koos mängides tõuseb langenu sõbra kõrval. Kui mõlemad langesid, viib võõrustaja mõlemad külla. */
  L.koosSurm = () => {
    const k = K0(); if (!k || !k.kaib) return null; const s = k.sober, n = nimi(s), t = h('p.tr-surmkoos'), nupp = L.nupp('Rise beside your friend', () => { const q = k.saabTousta(); if (q.saab) k.touse(); else if (q.molemad && k.roll === 'v' && m.elusta) m.elusta(); }, { pea: 1, kindel: 1 }), silt = nupp.querySelector('span');
    const el = h('div', { style: 'display:flex;flex-direction:column;align-items:center;gap:10px' }, nupp, t); let vana = ''; const samm = () => { if (!el.isConnected && vana) return; const q = k.saabTousta(), o = Math.ceil(q.oota), v = (k.kaib ? 1 : 0) + '|' + q.saab + '|' + o + '|' + q.molemad; if (v !== vana) { vana = v; const oota = q.molemad ? k.roll !== 'v' : !q.saab; silt.textContent = q.molemad && k.roll === 'v' ? 'Wake in Koidu village' : o > 0 ? 'Rise beside your friend (' + o + ')' : 'Rise beside your friend'; nupp.classList.toggle('lukus', oota); nupp.setAttribute('aria-disabled', String(oota)); t.textContent = q.molemad ? (k.roll === 'v' ? 'You both fell. Your friend will come with you.' : 'You both fell. Waiting for ' + n + ' to wake.') : '' + n + ' fights on.'; } setTimeout(samm, 200); }; samm();
    return { el, nupp };
  };

  /* Üksi mängides peatab iga aken aja. Koos mängides ei saa seda teha: ütleme selle esimese akna juures ära. */
  let oeldud = 0; L.igal(() => { const k = K0(); if (!k || !k.kaib) { if (k && k.olek === 'ei') oeldud = 0; return; } if (!oeldud && L.paneel() && L.paneel().nimi !== 'koos' && m.olek === 'mang') { oeldud = 1; L.teade('When you play together, time does not stop even while a window is open.', { ikoon: 'koos', varv: '#8fdcff', kestus: 4200 }); } });

  /* ---------- Link sõbralt: avalehel läheb aken ise lahti ja kood on ees ---------- */
  let link = R.koos && R.koos.lingist ? R.koos.lingist() : null; L.igal(() => { if (link && L.ekraaniNimi === 'avaleht' && !L.paneel() && !L.lukus() && K0()) { sisestus = R.koos.koodina(link.kood); link = null; L.ava('koos'); } });
};
if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(typeof window !== 'undefined' ? window : globalThis);
