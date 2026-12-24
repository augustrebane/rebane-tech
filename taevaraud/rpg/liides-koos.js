'use strict';
/* Taevaraud, liides: kahekesi koos mängimine. Aken „Mängi koos" (kutse, liitumine, lõpetamine), sõbra riba mänguvaates, teated ja nupp surmaekraanil.
   Ühendust ja otsuseid hoiab juhtkood (koos-mang.js); siin on ainult see, mida mängija näeb. Sõbra nimi tuleb teisest seadmest: ainult tekstina. */
(function (G) {
const R = G.RPG = G.RPG || {}, U = R.liides = R.liides || {}; U.osad = U.osad || {};
const num = v => (typeof v === 'number' && isFinite(v) ? v : 0), piira = (v, a, b) => (v < a ? a : v > b ? b : v);
/* Miks koos mängimine ei alanud või lõppes */
const MIKS = {
  pole: ['Koos mängimiseks ei saanud ühendust.', 'Logi sisse. Kui oled juba sees, küsi lehe omanikult õigust kaasa teha.'],
  karm: ['Ühe eluga kangelane koos mängida ei saa.', 'Võrk võib hetkeks hakkida ja see ei tohi talle elu maksta. Vali teine kangelane.'],
  eiLeia: ['Selle koodiga mängu ei leidnud.', 'Kontrolli koodi ja vaata, et mäng oleks sõbral ekraanil lahti.'],
  tais: ['Selles mängus on juba kaks mängijat.', ''],
  sama: ['See kangelane on juba teises seadmes mängus.', 'Vali teine kangelane, muidu läheks tema seis kaheks.'],
  aken: ['Mõlemad aknad on samas brauseris.', 'Need kirjutaksid teineteise salvestuse üle. Ava teine aken teises seadmes või teises brauseris.'],
  versioon: ['Teil on mängust eri versioonid.', 'Laadige leht mõlemas seadmes uuesti ja proovige siis.'],
  luba: ['Sa näed seda lehte, aga kaasa mängida ei saa.', 'Lehe omanik peab andma sulle õiguse kaasa teha.'],
  viga: ['Ühendus katkes.', 'Proovi uuesti.'], kadus: ['Ühendus sõbraga katkes.', 'Kõik, mis kangelane leidis, on alles.'], lahkus: ['Koos mängimine lõppes.', 'Kõik, mis kangelane leidis, on alles.']
};
/* Leht, millel on oma kontod (window.Konto): seal ei ole Claude'i jagamisõigusi ja koos mängida saab igaüks, kes on sisse logitud */
const MIKS_OMA = { pole: ['Koos mängimiseks ei saanud ühendust.', 'Kontrolli internetiühendust ja proovi uuesti.'], luba: ['Koos mängimise ühendus suleti.', 'Logi uuesti sisse ja proovi siis.'] };
const kontota = () => { const q = G.Konto; return !!(q && q.sees && q.valmis && !q.kasutaja); }, miksi = m => (G.Konto && MIKS_OMA[m]) || MIKS[m];
U.osad.koos = L => {
  const h = U.h, m = L.m, K0 = () => m.koos || null, nimi = s => (s && s.nimi) || 'Sõber', klass = s => (s ? (R.KLASSID[s.klass] || '') + ', tase ' + s.tase : '');

  /* ---------- Aken ---------- */
  let valitud = 0, sisestus = '';
  const kopeeri = (tekst, nupp) => { const ok = t => { nupp.querySelector('span').textContent = t; L.heli('klops'); }; try { navigator.clipboard.writeText(tekst).then(() => ok('Kopeeritud'), () => ok('Kopeeri käsitsi')); } catch (e) { ok('Kopeeri käsitsi'); } };
  const jagab = () => { try { return !!navigator.share && G.matchMedia('(pointer: coarse)').matches; } catch (e) { return false; } };      // telefonis avaneb telefoni enda jagamise aken
  const koodirida = kood => h('p.tr-kood', { 'aria-label': 'Kutse kood' }, [...R.koos.koodina(kood)].map(c => (c === '-' ? h('i', '·') : h('b', c))));
  const teatekast = k => { const q = miksi(k.miks); return q ? h('div.tr-koosteade', { role: 'status' }, h('b', q[0]), q[1] ? h('span', q[1]) : null) : null; };
  const oota = (tekst, all) => h('div.tr-koosootab', h('i', { 'aria-hidden': 'true' }), h('div', h('b', tekst), all ? h('span', all) : null));
  L.paneelid.koos = { nimi: 'Mängi koos', ikoon: 'koos', ekraanil: 1, tee(O) {
    const F = L.raam(O, { style: '--pw:620px;--ph:540px' }), k = K0(); F.sisu.classList.add('tr-koossisu');
    const liituma = sis => { const kood = R.koos.koodiks(sis.value); if (!kood) { L.heli('ei'); L.teade('Koodis on 8 tähte ja numbrit.', { liik: 'ei' }); sis.focus(); return; } sisestus = ''; k.liitu(kood, valitud); };
    const uuenda = () => {
      const s = U.tyhjenda(F.sisu), o = k ? k.olek : 'ei', mangus = !!m.K && !L.ekraaniNimi, lopeta = t => h('div.tr-nupud', L.nupp(t, () => k.lopeta(), { kindel: 1 }));
      if (!k) { s.append(h('p.tr-tekst', miksi('pole')[0])); return; }
      if (o === 'avab') s.append(oota('Loon ühendust', 'Selleks võib kuluda mõni sekund.'), lopeta('Katkesta'));
      else if (o === 'ootab') {
        const link = R.koos.link(k.kood); if (k.miks === 'kadus') s.append(h('div.tr-koosteade', { role: 'status' }, h('b', MIKS.kadus[0]), h('span', 'Kutse on lahti ja sama koodiga saab ta tagasi tulla.'))); s.append(h('p.tr-tekst', link ? 'Saada link sõbrale. Ta logib sisse, valib kangelase ja vajutab „Liitu“. Koodi saab ka käsitsi sisestada.' : 'Saada see kood sõbrale. Tema avab Taevaraua, valib „Mängi koos“ ja sisestab koodi.'), koodirida(k.kood), h('div.tr-nupud', L.nupp('Kopeeri kood', e => kopeeri(R.koos.koodina(k.kood), e.currentTarget), { pea: !link }), !link ? null : jagab() ? L.nupp('Jaga linki', () => { navigator.share({ title: 'Taevaraud', url: link }).catch(() => {}); }, { pea: 1 }) : L.nupp('Kopeeri link', e => kopeeri(link, e.currentTarget), { pea: 1 })), oota('Ootan sõpra', 'Võid seni edasi mängida, aga hoia mäng ekraanil lahti. Ta ilmub sinu kõrvale.'), lopeta('Tühista kutse'));
      } else if (o === 'otsib') s.append(oota('Otsin mängu ' + R.koos.koodina(k.kood), 'Sõbral peab kutse lahti olema.'), lopeta('Katkesta'));
      else if (o !== 'ei') {
        const q = k.sober; s.append(h('div.tr-koossober', h('div.tr-kirik', U.pildid.nimePilt(q ? q.nimi : '', 4)), h('div', h('h3', nimi(q)), h('p', klass(q)), h('p', o === 'katkes' ? 'Ühendust ei ole. Ootan teda tagasi.' : k.roll === 'v' ? 'On külas sinu maailmas.' : 'Oled külas tema maailmas.'))));
        s.append(h('p.tr-tekst', k.roll === 'v' ? 'Teed juhatad sina: kui lähed teise paika, tuleb sõber kaasa. Ülesanded lähevad edasi sinu loos.' : 'Teed juhatab võõrustaja. Kogemus, esemed ja raha jäävad sulle. Sinu enda lugu ootab kodus täpselt seal, kus see pooleli jäi.'), h('p.tr-tekst', 'Kumbki saab oma saagi. Kui üks langeb, tõuseb ta teise kõrval.'), lopeta('Lõpeta koos mängimine'));
      } else {
        const t = teatekast(k); if (t) s.append(t); s.append(h('p.tr-tekst', 'Kaks mängijat, üks maailm. Kumbki mängib oma seadmes ja oma kangelasega, vastased on ühised ja saak on kummalgi oma.'));
        if (kontota()) { s.append(h('div.tr-koosteade.palve', { role: 'status' }, h('b', 'Koos mängimiseks logi enne sisse.'), h('span', mangus ? 'Seda saab teha avalehel. Kangelased lähevad kontole kaasa.' : sisestus ? 'Kangelased lähevad kontole kaasa ja sõbra kood jääb meelde.' : 'Kangelased lähevad kontole kaasa.')), mangus || !L.kontorida ? '' : L.kontorida()); return; }
        if (mangus) s.append(h('div.tr-nupud', L.nupp('Kutsu sõber', () => k.kutsu(), { pea: 1, kindel: 1, ikoon: 'koos' })), h('div.tr-koosvoi', h('span', 'või')));
        const P = m.profiil, list = P.kangelased.filter(q => !q.karm); if (!mangus) { if (!list.length) { s.append(h('p.tr-tekst', 'Tee enne kangelane, siis saad koos mängida.')); return; } if (!P.kangelased[valitud] || P.kangelased[valitud].karm) valitud = P.kangelased.indexOf(list[0]); s.append(h('h4.tr-pealk', 'Vali kangelane'), h('div.tr-koosvalik', { role: 'radiogroup' }, list.map(q => { const i = P.kangelased.indexOf(q); return h('button', { role: 'radio', 'aria-checked': String(i === valitud), onclick: L.klops(() => { valitud = i; L.heli('klops'); uuenda(); }) }, h('b', q.nimi || '———'), h('span', (R.KLASSID[q.klass] || '') + ', tase ' + q.tase)); }))); }
        const sis = h('input.tr-sisend', { id: 'tr-kood', maxlength: 12, autocomplete: 'off', autocapitalize: 'characters', spellcheck: 'false', 'aria-label': 'Sõbra kood', placeholder: 'Sõbra kood' }); sis.value = sisestus; sis.addEventListener('input', () => { sisestus = sis.value; }); sis.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') { e.preventDefault(); liituma(sis); } if (e.key === 'Escape') L.sulge(); });
        s.append(h('div.tr-kooskood', sis, L.nupp('Liitu', () => liituma(sis), { pea: !mangus, kindel: 1 })), h('p.tr-vaike', mangus ? 'Liitudes lähed sõbra maailma. Sinu enda maailm jääb ootama.' : 'Sõbra kutsumiseks ava enne oma kangelane, siis vali menüüst „Mängi koos“.'), h('p.tr-vaike', 'See on alles proov. Sõber näeb sinu kangelase nime, taset ja varustust.'));
      }
    };
    O.uuenda = uuenda; uuenda(); return F.el; } };

  /* ---------- Sõbra riba mänguvaates ---------- */
  const nimeEl = h('b'), tasand = h('small'), eluEl = h('i'), nool = h('em', { 'aria-hidden': 'true' }), riba = L.sobraRiba = h('button.tr-sober', { hidden: true, 'aria-label': 'Koos mängimine' }, h('div', nimeEl, tasand, nool), h('div.tr-soberelu', eluEl)); riba.addEventListener('click', L.klops(() => L.ava('koos'))); let ribaS = '', t0 = 0;
  L.igal(dt => {
    t0 -= dt; if (t0 > 0) return; t0 = .1; const k = K0(), S = m.S, q = S && S.sober, naita = !!k && !!m.K && !L.ekraaniNimi && k.olek !== 'ei'; if (riba.hidden === naita) { riba.hidden = !naita; if (L.korralda) L.korralda(); } if (!naita) { ribaS = ''; return; }
    const o = k.olek, s = k.sober, d = q ? R.kaugus(q.x, q.y, S.me.x, S.me.y) : 0, seis = o === 'ootab' ? 'ootan sõpra' : o === 'avab' ? 'loon ühendust' : o === 'otsib' ? 'otsin mängu' : o === 'laeb' && !q ? 'tuleb kohe' : o === 'katkes' ? 'ühendust ei ole' : q && q.surnud ? 'on langenud' : q && q.eemal ? 'on eemal' : d > 14 ? Math.round(d) + ' m' : 'tase ' + (s ? s.tase : ''), n = s ? nimi(s) : 'Koos';
    let nurk = ''; if (q && !q.surnud && d > 11) { const p = R.geo.ekraanil(q.x - S.me.x, q.y - S.me.y, 0); nurk = Math.round(Math.atan2(p[1], p[0]) * 180 / Math.PI / 6) * 6; } const elu = q ? Math.round(piira(q.elu / q.eluMax, 0, 1) * 100) : 0, v = n + '|' + seis + '|' + elu + '|' + nurk + '|' + o; if (v === ribaS) return; ribaS = v;
    nimeEl.textContent = n; tasand.textContent = seis; eluEl.style.transform = 'scaleX(' + elu / 100 + ')'; nool.style.display = nurk === '' ? 'none' : ''; nool.style.transform = 'rotate(' + (nurk || 0) + 'deg)'; riba.classList.toggle('vait', !q || o === 'katkes' || !!q.eemal); riba.classList.toggle('langes', !!(q && q.surnud));
  });

  /* ---------- Teated ---------- */
  L.koosMuutus = (olek, vana) => { const P = L.paneel(); if (P && P.nimi === 'koos') L.uuenda(); ribaS = ''; if (olek === 'koos' && vana !== 'koos') { L.heli('leid2'); if (P && P.nimi === 'koos') L.sulge(); } };
  L.koosTeade = (mis, q) => {
    const k = K0(), s = (q && (q.nimi !== undefined ? q : q.sober)) || (k && k.sober), n = nimi(s), hele = '#8fdcff'; if (mis === 'lopp') { const t = miksi(q.miks); if (q.kood && ['eiLeia', 'kadus', 'viga', 'tais'].includes(q.miks)) { sisestus = R.koos.koodina(q.kood); if (L.paneel() && L.paneel().nimi === 'koos') L.uuenda(); }      // sama kood on tagasi tulles juba ees
      if (q.ootab) { if (!(L.paneel() && L.paneel().nimi === 'koos')) L.teade('Ühendus sõbraga katkes. Sama koodiga saab ta tagasi tulla.', { liik: 'ei', kestus: 5000 }); return; }
      if (q.miks === 'ise') { if (q.kylas) L.teade('Oled tagasi oma maailmas.', { ikoon: 'koos', varv: hele, kestus: 3200 }); } else if (t && m.K && !(L.paneel() && L.paneel().nimi === 'koos')) L.teade((q.miks === 'lahkus' ? n + ' lõpetas koos mängimise.' : t[0]), { liik: q.miks === 'lahkus' ? '' : 'ei', kestus: 4200 }); return; }
    if (mis === 'saabus') setTimeout(() => { if (L.elus && m.K && !L.ekraaniNimi) L.loosung(n, 'Tuli sinu maailma. ' + klass(s) + '.', { lyhike: 1 }); }, 200);
    else if (mis === 'leitud') { if (k && k.roll === 'v') L.teade(n + ' on teel sinu maailma.', { ikoon: 'koos', varv: hele, kestus: 3600 }); } else if (mis === 'vahetub') L.teade(n + ' läheb edasi. Lähed kaasa.', { ikoon: 'koos', varv: hele, kestus: 2600 });
    else if (mis === 'teed') L.teade('Teed juhatab ' + n + '. Lähed temaga kaasa.', { ikoon: 'koos', varv: hele, kestus: 2800 }); else if (mis === 'lugu') L.teade('See on osa võõrustaja loost. Selle teeb ' + n + ' ise.', { ikoon: 'koos', varv: hele, kestus: 3200 });
    else if (mis === 'langes') { L.teade(n + ' langes.', { liik: 'ei', kestus: 3000 }); L.heli('ei'); } else if (mis === 'tousis') L.teade(n + ' tõusis.', { ikoon: 'koos', varv: hele, kestus: 2200 }); else if (mis === 'tase') L.teade(n + ' jõudis tasemele ' + num(s && s.tase) + '.', { ikoon: 'koos', varv: '#e2b44c', kestus: 3200 });
  };

  /* ---------- Surmaekraani nupp ----------
     Koos mängides tõuseb langenu sõbra kõrval. Kui mõlemad langesid, viib võõrustaja mõlemad külla. */
  L.koosSurm = () => {
    const k = K0(); if (!k || !k.kaib) return null; const s = k.sober, n = nimi(s), t = h('p.tr-surmkoos'), nupp = L.nupp('Tõuse sõbra kõrval', () => { const q = k.saabTousta(); if (q.saab) k.touse(); else if (q.molemad && k.roll === 'v' && m.elusta) m.elusta(); }, { pea: 1, kindel: 1 }), silt = nupp.querySelector('span');
    const el = h('div', { style: 'display:flex;flex-direction:column;align-items:center;gap:10px' }, nupp, t); let vana = ''; const samm = () => { if (!el.isConnected && vana) return; const q = k.saabTousta(), o = Math.ceil(q.oota), v = (k.kaib ? 1 : 0) + '|' + q.saab + '|' + o + '|' + q.molemad; if (v !== vana) { vana = v; const oota = q.molemad ? k.roll !== 'v' : !q.saab; silt.textContent = q.molemad && k.roll === 'v' ? 'Ärka Koidu külas' : o > 0 ? 'Tõuse sõbra kõrval (' + o + ')' : 'Tõuse sõbra kõrval'; nupp.classList.toggle('lukus', oota); nupp.setAttribute('aria-disabled', String(oota)); t.textContent = q.molemad ? (k.roll === 'v' ? 'Mõlemad langesid. Sõber tuleb sinuga kaasa.' : 'Mõlemad langesid. Ootan, kuni ' + n + ' ärkab.') : n + ' võitleb edasi.'; } setTimeout(samm, 200); }; samm();
    return { el, nupp };
  };

  /* Üksi mängides peatab iga aken aja. Koos mängides ei saa seda teha: ütleme selle esimese akna juures ära. */
  let oeldud = 0; L.igal(() => { const k = K0(); if (!k || !k.kaib) { if (k && k.olek === 'ei') oeldud = 0; return; } if (!oeldud && L.paneel() && L.paneel().nimi !== 'koos' && m.olek === 'mang') { oeldud = 1; L.teade('Koos mängimise ajal ei peatu aeg ka siis, kui aken on lahti.', { ikoon: 'koos', varv: '#8fdcff', kestus: 4200 }); } });

  /* ---------- Link sõbralt: avalehel läheb aken ise lahti ja kood on ees ---------- */
  let link = R.koos && R.koos.lingist ? R.koos.lingist() : null; L.igal(() => { if (link && L.ekraaniNimi === 'avaleht' && !L.paneel() && !L.lukus() && K0()) { sisestus = R.koos.koodina(link.kood); link = null; L.ava('koos'); } });
};
if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(typeof window !== 'undefined' ? window : globalThis);
