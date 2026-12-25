'use strict';
/* Taevaraud, liides: koos mängimine, kuni neli mängijat. Aken „Mängi koos“ (kutse, mängijate loend, liitumine, lõpetamine), sõprade märgid mänguvaates, teated ja nupp surmaekraanil.
   Ühendust ja otsuseid hoiab juhtkood (koos-mang.js); siin on ainult see, mida mängija näeb. Sõprade nimed tulevad teistest seadmetest: ainult tekstina.

   L.sobrad()         mida sõpradest praegu näidata: [{ id (täht), nimi, klass, tase, valimus, varv, elu (0–1), seis, o (kangelane maailmas või null) }]
                      seis: '' | 'laeb' | 'eemal' (tal on mäng peidus) | 'katkes' (ühendust ei ole) | 'langes'
   L.sobraVarv(täht)  sõbra värv: sama märgil, nime juures maailmas, kaardil ja aknas; püsib, kuni ta on koos
   L.sobraRiba        märgid mänguvaates: nägu tema enda riietega, elurõngas tema värvi, nool ja kaugus, kui teda ekraanil näha ei ole
   L.sobraKoht(q)     märkide koht (kutsub liides-hud.js, kui ekraani mõõt muutub). Märgid ei nihuta midagi muud: jälgijal, staatustel ja vastase ribal on alati sama koht.
                      Arvutis loend vasakul ülal staatuste all; püstises telefonis tulp kangi poolel servas (paremakäelisel jälgija all, vasakukäelisel nuppude all); rõhtsas telefonis rida nuppude all. */
(function (G) {
const R = G.RPG = G.RPG || {}, U = R.liides = R.liides || {}; U.osad = U.osad || {};
const num = v => (typeof v === 'number' && isFinite(v) ? v : 0), piira = (v, a, b) => (v < a ? a : v > b ? b : v);
/* Sõprade värvid: ükski ei ole kaardi teiste märkide värv (kuldne ja sinine ülesanne, roheline küla rahvas, punane vastane) ja need erinevad ka siis, kui punast ja rohelist ei erista */
const VARVID = U.SOBRAVARVID = ['#8fdcff', '#ff9ec4', '#d3f07a'], KLASSIK = { sulane: 'koot', kytt: 'amb', noid: 'sau' };
/* Miks koos mängimine ei alanud või lõppes */
const MIKS = {
  pole: ['Koos mängimiseks ei saanud ühendust.', 'Logi sisse. Kui oled juba sees, küsi lehe omanikult õigust kaasa teha.'],
  karm: ['Ühe eluga kangelane koos mängida ei saa.', 'Võrk võib hetkeks hakkida ja see ei tohi talle elu maksta. Vali teine kangelane.'],
  eiLeia: ['Selle koodiga mängu ei leidnud.', 'Kontrolli koodi ja vaata, et mäng oleks sõbral ekraanil lahti.'],
  tais: ['Selles mängus on juba neli mängijat.', 'Rohkem ühte mängu ei mahu.'],
  sama: ['See kangelane on juba teises seadmes mängus.', 'Vali teine kangelane, muidu läheks tema seis kaheks.'],
  aken: ['Mõlemad aknad on samas brauseris.', 'Need kirjutaksid teineteise salvestuse üle. Ava teine aken teises seadmes või teises brauseris.'],
  versioon: ['Teil on mängust eri versioonid.', 'Laadige leht kõigis seadmetes uuesti ja proovige siis.'],
  luba: ['Sa näed seda lehte, aga kaasa mängida ei saa.', 'Lehe omanik peab andma sulle õiguse kaasa teha.'],
  viga: ['Ühendus katkes.', 'Proovi uuesti.'], kadus: ['Ühendus sõbraga katkes.', 'Kõik, mis kangelane leidis, on alles.'], lahkus: ['Koos mängimine lõppes.', 'Kõik, mis kangelane leidis, on alles.']
};
/* Leht, millel on oma kontod (window.Konto): seal ei ole Claude'i jagamisõigusi ja koos mängida saab igaüks, kes on sisse logitud */
const MIKS_OMA = { pole: ['Koos mängimiseks ei saanud ühendust.', 'Kontrolli internetiühendust ja proovi uuesti.'], luba: ['Koos mängimise ühendus suleti.', 'Logi uuesti sisse ja proovi siis.'] };
const kontota = () => { const q = G.Konto; return !!(q && q.sees && q.valmis && !q.kasutaja); }, miksi = m => (G.Konto && MIKS_OMA[m]) || MIKS[m];
/* seisu sõna märgil ja pikemalt aknas */
const SEISUD = { laeb: ['tuleb', 'tuleb kohe'], eemal: ['eemal', 'mäng on peidus'], katkes: ['ühenduseta', 'ühendust ei ole'], langes: ['langenud', 'on langenud'] };
/* Märgi raudrõngas: serv, raud, tume soon elurõnga jaoks. Joonistatakse üks kord ja antakse stiilile pildina (neljakordne tihedus). */
const RONGAS = () => { const q = document.createElement('canvas'), c = q.getContext('2d'); q.width = q.height = 192; c.scale(4, 4); c.translate(24, 24); const ring = (r, v, w) => { c.beginPath(); c.arc(0, 0, r, 0, Math.PI * 2); c.strokeStyle = v; c.lineWidth = w; c.stroke(); }, g = c.createLinearGradient(0, -22, 0, 22); ['#a4aab3', '#5b5f67', '#2a2c31', '#646871'].forEach((v, i) => g.addColorStop(i / 3, v)); ring(19.4, '#0a0706', 5.6); ring(22.6, '#070504', 2.4); ring(22.3, g, 1.9); ring(16.7, 'rgba(0,0,0,.75)', 1); return 'url("' + q.toDataURL() + '")'; };
const ELU = '<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="19.4" pathLength="100"/></svg>', NOOL = '<svg viewBox="-32 -32 64 64" aria-hidden="true"><path d="M31.500 0L22.500-7.200V7.200z"/></svg>';

U.osad.koos = L => {
  const h = U.h, m = L.m, K0 = () => m.koos || null, nimi = s => (s && s.nimi) || 'Sõber', klass = s => (s ? (R.KLASSID[s.klass] || '') + ', tase ' + s.tase : ''); L.juur.style.setProperty('--jr-sobrarong', RONGAS());
  const klassid = (...v) => v.filter(Boolean).join(' ');
  /* 'Berta', 'Berta ja Cille', 'Berta, Cille ja Dora' */
  const loetle = v => (v.length < 2 ? v.join('') : v.slice(0, -1).join(', ') + ' ja ' + v[v.length - 1]);

  /* ---------- Sõbrad: värv, seis ja nägu ---------- */
  const kohad = new Map(); L.sobraVarv = id => VARVID[kohad.get(id) || 0];
  L.sobrad = () => {
    const k = K0(), T = (m.S && m.S.teised) || [], V = (k && k.sobrad) || []; for (const id of [...kohad.keys()]) if (!V.some(z => z.id === id)) kohad.delete(id); for (const z of V) if (!kohad.has(z.id)) { const on = [...kohad.values()]; let i = 0; while (on.includes(i) && i < VARVID.length - 1) i++; kohad.set(z.id, i); }
    return V.map(z => { const o = T.find(q => q.pid === z.id) || null; return { id: z.id, s: z.s, nimi: nimi(z), klass: z.klass, tase: num(z.tase), valimus: o || z.valimus || null, varv: L.sobraVarv(z.id), o, elu: o ? piira(o.elu / (o.eluMax || 1), 0, 1) : 1, seis: !o || z.olek === 'laeb' ? 'laeb' : z.vait ? 'katkes' : o.eemal ? 'eemal' : o.surnud ? 'langes' : '' }; });
  };
  /* Nägu on mängukuju pea ja õlad. Pildid laeb mäng siis, kui sõber on maailmas; kuni neid ei ole, näitab märk klassi relva. */
  const naod = new Map(), koopia = c => { const q = U.pildid.louend(c.width, c.height); q.getContext('2d').drawImage(c, 0, 0); q.style.width = q.style.height = '100%'; return q; };      // valmis näod: sama sõber on nii märgil kui ka aknas
  const naguks = (el, q, px, ise) => {
    const v = q.valimus, id = v && v.kunst, kh = (v && v.kihid) || [], ryy = (v && v.ryy) || null, s = id ? id + '|' + kh.join() + '|' + (ryy ? ryy.v : '') + '|' + px : ''; if (el._s === s && (el._on || !(q.o || ise))) return; if (naod.has(s)) { el._s = s; el._on = 1; el.replaceChildren(koopia(naod.get(s))); return; } if (el._s !== s || !el.firstChild) { el._s = s; el._on = 0; el._ootab = 0; if (!el.querySelector('canvas')) el.replaceChildren(U.ik(KLASSIK[q.klass] || 'koos')); }
    if (!id || !(q.o || ise) || el._ootab || !m.M || !m.M.portree) return; el._ootab = 1; Promise.resolve(m.M.lae ? m.M.lae([id].concat(kh)) : 0).then(() => { el._ootab = 0; if (el._s !== s || !L.elus) return; const c = pea(id, kh, ryy, px); el._on = 1; if (!c) return; if (naod.size > 11) naod.delete(naod.keys().next().value); naod.set(s, c); el.replaceChildren(koopia(c)); }, () => { el._ootab = 0; });
  };
  const pea = (id, kh, ryy, px) => { try { const n = Math.round(px * U.dpr()), c = U.pildid.louend(n, n), s = Math.round(n * 3), p = m.M.portree(id, s, kh, ryy); c.getContext('2d').drawImage(p, p.width / 2 - n * .5, p.height * .03, n, n, 0, 0, n, n); return c; } catch (e) { U.viga(e); return null; } };

  /* ---------- Aken ---------- */
  let valitud = '', sisestus = ''; const mitmes = () => m.profiil.kangelased.findIndex(q => q.id === valitud);      // kangelase id: konto võib loendi järjekorda avatud akna ajal muuta
  const kopeeri = (tekst, nupp) => { const ok = t => { nupp.querySelector('span').textContent = t; L.heli('klops'); }; try { navigator.clipboard.writeText(tekst).then(() => ok('Kopeeritud'), () => ok('Kopeeri käsitsi')); } catch (e) { ok('Kopeeri käsitsi'); } };
  const jagab = () => { try { return !!navigator.share && G.matchMedia('(pointer: coarse)').matches; } catch (e) { return false; } };      // telefonis avaneb telefoni enda jagamise aken
  const koodirida = kood => h('p.tr-kood', { 'aria-label': 'Kutse kood' }, [...R.koos.koodina(kood)].map(c => (c === '-' ? h('i', '·') : h('b', c))));
  const koodinupud = (kood, link) => h('div.tr-nupud', L.nupp('Kopeeri kood', e => kopeeri(R.koos.koodina(kood), e.currentTarget), { pea: !link }), !link ? null : jagab() ? L.nupp('Jaga linki', () => { navigator.share({ title: 'Taevaraud', url: link }).catch(() => {}); }, { pea: 1 }) : L.nupp('Kopeeri link', e => kopeeri(link, e.currentTarget), { pea: 1 }));
  const teatekast = k => { const q = miksi(k.miks); return q ? h('div.tr-koosteade', { role: 'status' }, h('b', q[0]), q[1] ? h('span', q[1]) : null) : null; };
  const oota = (tekst, all) => h('div.tr-koosootab', h('i', { 'aria-hidden': 'true' }), h('div', h('b', tekst), all ? h('span', all) : null));
  const marguke = q => h('span.tr-sobramark', { klass: q.seis || '' }, q.nagu, h('span.elu', { html: ELU }));
  /* Mängijate loend: võõrustaja ees, siis teised tuleku järjekorras; mina omal kohal */
  const mangijad = k => {
    const K = m.K || (k.roll === 'k' && m.profiil.kangelased[mitmes()]) || null, kunst = R.reeglid && R.reeglid.kunst && K ? R.reeglid.kunst(K) : null, V = L.sobrad().map(q => Object.assign(q, { voor: k.roll === 'k' && q.id === 'v' })), mina = { mina: 1, voor: k.roll === 'v', nimi: K ? K.nimi || '———' : '', klass: K && K.klass, tase: K ? K.tase : 0, valimus: kunst, varv: '#f3dfb4', elu: 1, seis: '' }; V.splice(k.roll === 'v' ? 0 : 1, 0, mina);
    return h('ul.tr-koosloend', V.map(q => { q.nagu = h('span.nagu'); naguks(q.nagu, q, 34, q.mina); const silt = q.seis ? SEISUD[q.seis][1] : q.voor ? 'võõrustaja' : q.mina ? 'sina' : ''; return h('li', { klass: klassid(q.seis, q.mina && 'mina'), style: { '--c': q.varv } }, marguke(q), h('div', h('b', q.nimi), h('span', klass(q))), silt ? h('small', q.mina && q.voor ? 'sina, võõrustaja' : silt) : null); }));
  };
  const joon = k => k.olek + '|' + k.roll + '|' + L.sobrad().map(q => q.id + q.seis + q.tase + q.nimi).join();
  L.paneelid.koos = { nimi: 'Mängi koos', ikoon: 'koos', ekraanil: 1, tee(O) {
    const F = L.raam(O, { style: '--pw:620px;--ph:600px' }), k = K0(); F.sisu.classList.add('tr-koossisu'); let vana = '';
    const liituma = sis => { const kood = R.koos.koodiks(sis.value); if (!kood) { L.heli('ei'); L.teade('Koodis on 8 tähte ja numbrit.', { liik: 'ei' }); sis.focus(); return; } if (!m.K && mitmes() < 0) { uuenda(); return; } sisestus = ''; k.liitu(kood, Math.max(0, mitmes())); };
    const uuenda = () => {
      const kerib = F.sisu.scrollTop, s = U.tyhjenda(F.sisu), o = k ? k.olek : 'ei', mangus = !!m.K && !L.ekraaniNimi, lopeta = t => h('div.tr-nupud', L.nupp(t, () => k.lopeta(), { kindel: 1 }));
      if (!k) { s.append(h('p.tr-tekst', miksi('pole')[0])); return; } vana = joon(k); const link = k.kood ? R.koos.link(k.kood) : '';
      if (o === 'avab') s.append(oota('Loon ühendust', 'Selleks võib kuluda mõni sekund.'), lopeta('Katkesta'));
      else if (o === 'ootab') {
        if (k.miks === 'kadus') s.append(h('div.tr-koosteade', { role: 'status' }, h('b', MIKS.kadus[0]), h('span', 'Kutse on lahti ja sama koodiga saab ta tagasi tulla.')));
        s.append(h('p.tr-tekst', link ? 'Saada link sõpradele, kohti on kolmele. Nad logivad sisse, valivad kangelase ja vajutavad „Liitu“. Koodi saab ka käsitsi sisestada.' : 'Saada see kood sõpradele, kohti on kolmele. Nad avavad Taevaraua, valivad „Mängi koos“ ja sisestavad koodi.'), koodirida(k.kood), koodinupud(k.kood, link), oota('Ootan sõpru', 'Võid seni edasi mängida, aga hoia mäng ekraanil lahti. Nad ilmuvad sinu kõrvale.'), lopeta('Tühista kutse'));
      } else if (o === 'otsib') s.append(oota('Otsin mängu ' + R.koos.koodina(k.kood), 'Sõbral peab kutse lahti olema.'), lopeta('Katkesta'));
      else if (o !== 'ei') {
        const vabu = R.koos.MAX - 1 - k.sobrad.length; s.append(mangijad(k)); if (vabu > 0) s.append(h('div.tr-kooskutse', h('p', h('b', 'Vabu kohti: ' + vabu), h('span', link ? 'Sama lingi või koodiga saab veel tulla.' : 'Sama koodiga saab veel tulla.')), koodirida(k.kood), koodinupud(k.kood, link)));
        /* ühine lugu: samm läheb edasi ka selle külalise enda loos, kellel on sama samm pooleli (koos-lugu.js) */
        s.append(h('p.tr-tekst', k.roll === 'v' ? 'Teed juhatad sina: kui lähed teise paika, tulevad sõbrad kaasa. Ülesanded lähevad edasi sinu loos ja ka sõbra loos, kui tal on sama samm pooleli.' : 'Teed juhatab võõrustaja. Kogemus, esemed ja raha jäävad sulle. Sinu enda lugu ootab kodus ja läheb edasi siis, kui teete koos sammu, mis on ka sinul pooleli.'), h('p.tr-tekst', 'Igaüks saab oma saagi. Kes langeb, tõuseb sõbra kõrval. Mida rohkem teid on, seda tugevamad on vastased.'), lopeta('Lõpeta koos mängimine'));
      } else {
        const t = teatekast(k); if (t) s.append(t); s.append(h('p.tr-tekst', 'Kuni neli mängijat, üks maailm. Igaüks mängib oma seadmes ja oma kangelasega. Vastased on ühised, saak on igaühel oma. Mida rohkem on mängijaid, seda tugevamad on vastased.'));
        if (kontota()) { s.append(h('div.tr-koosteade.palve', { role: 'status' }, h('b', 'Koos mängimiseks logi enne sisse.'), h('span', mangus ? 'Seda saab teha avalehel. Kangelased lähevad kontole kaasa.' : sisestus ? 'Kangelased lähevad kontole kaasa ja sõbra kood jääb meelde.' : 'Kangelased lähevad kontole kaasa.')), mangus || !L.kontorida ? '' : L.kontorida()); return; }
        if (mangus) s.append(h('div.tr-nupud', L.nupp('Kutsu sõbrad', () => k.kutsu(), { pea: 1, kindel: 1, ikoon: 'koos' })), h('div.tr-koosvoi', h('span', 'või')));
        const P = m.profiil, list = P.kangelased.filter(q => !q.karm); if (!mangus) { if (!list.length) { s.append(h('p.tr-tekst', 'Tee enne kangelane, siis saad koos mängida.')); return; } if (!list.some(q => q.id === valitud)) valitud = list[0].id; s.append(h('h4.tr-pealk', 'Vali kangelane'), h('div.tr-koosvalik', { role: 'radiogroup' }, list.map(q => h('button', { role: 'radio', 'aria-checked': String(q.id === valitud), onclick: L.klops(() => { valitud = q.id; L.heli('klops'); uuenda(); }) }, h('b', q.nimi || '———'), h('span', (R.KLASSID[q.klass] || '') + ', tase ' + q.tase))))); }
        const sis = h('input.tr-sisend', { id: 'tr-kood', maxlength: 12, autocomplete: 'off', autocapitalize: 'characters', spellcheck: 'false', 'aria-label': 'Sõbra kood', placeholder: 'Sõbra kood' }); sis.value = sisestus; sis.addEventListener('input', () => { sisestus = sis.value; }); sis.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') { e.preventDefault(); liituma(sis); } if (e.key === 'Escape') L.sulge(); });
        s.append(h('div.tr-kooskood', sis, L.nupp('Liitu', () => liituma(sis), { pea: !mangus, kindel: 1 })), h('p.tr-vaike', mangus ? 'Liitudes lähed sõbra maailma. Sinu enda maailm jääb ootama.' : 'Sõprade kutsumiseks ava enne oma kangelane, siis vali menüüst „Mängi koos“.'), h('p.tr-vaike', 'See on alles proov. Sõbrad näevad sinu kangelase nime, taset ja varustust.'));
      } F.sisu.scrollTop = kerib;
    };
    /* loend käib avatud aknas kaasa: tase, lahkumine, ühendus */
    const kell = setInterval(() => { if (L.elus && k && ['laeb', 'koos', 'katkes'].includes(k.olek) && joon(k) !== vana) uuenda(); }, 500); O.tyhista.push(() => clearInterval(kell));
    /* konto tõi uue seisu (liides-konto.js): kangelaste loend võis muutuda; pooleli kood ja fookus jäävad alles */
    L.koosUuesti = () => { if (!F.el.isConnected || (k && k.olek !== 'ei')) return; const a = document.activeElement, on = !!a && a.id === 'tr-kood', q = on ? [a.selectionStart, a.selectionEnd] : null; uuenda(); const e = on && F.sisu.querySelector('#tr-kood'); if (e) { e.focus({ preventScroll: true }); try { e.setSelectionRange(q[0], q[1]); } catch (z) { /* ei sega */ } } }; O.tyhista.push(() => { L.koosUuesti = null; });
    O.uuenda = uuenda; uuenda(); return F.el; } };

  /* ---------- Sõprade märgid mänguvaates ----------
     Märk liigub ainult siis, kui keegi enne teda lahkus, ja siis sujuvalt. Tekst ja nool muutuvad kohapeal. */
  const riba = L.sobraRiba = h('div.tr-sobrad', { hidden: true, role: 'group', 'aria-label': 'Koos mängimine' }), read = new Map(); let t0 = 0, laad = '', samm = 50, laiusN = 60;
  /* kedagi veel ei ole: üks märk ütleb, mida oodatakse (telefonis lühidalt) */
  const OOTAN = { ootab: ['ootan', 'Ootan sõpru'], otsib: ['otsin', 'Otsin mängu'], avab: ['avan', 'Loon ühendust'], laeb: ['tuleb', 'Tuleb kohe'] };
  const uusRida = q => { const r = { nagu: h('span.nagu'), elu: h('span.elu', { html: ELU }), nool: h('i.nool', { html: NOOL }), mis: h('span.mis'), nimi: h('b'), seis: h('small.tr-num'), a: null, valjas: false, kaug: 0 }; r.mark = h('span.tr-sobramark', { 'aria-hidden': 'true' }, r.nagu, r.elu, r.nool, r.mis); r.el = h('button.tr-sober', { onclick: L.klops(() => L.ava('koos')) }, r.mark, r.nimi, r.seis); r.ring = r.elu.querySelector('circle'); r.uus = 1; read.set(q.id, r); riba.append(r.el); return r; };
  const tekstiks = (e, t, s) => { if (e._t === t && e._s === s) return; e._t = t; e._s = s; e.textContent = t; if (e.clientWidth) for (let n = t.length - 1; n > 2 && e.scrollWidth > e.clientWidth + 1; n--) e.textContent = t.slice(0, n).trim() + '…'; };      // pikk nimi lüheneb nii palju, et mahub
  const paika = (r, i) => { const x = laad === 'rida' ? -i * samm : 0, y = laad === 'rida' ? 0 : i * samm, t = 'translate(' + x + 'px,' + y + 'px)'; if (r.koht === t) return; r.koht = t; if (r.uus) { r.el.style.transition = 'none'; r.el.style.transform = t; void r.el.offsetWidth; r.el.style.transition = ''; r.uus = 0; } else r.el.style.transform = t; };
  /* sõber on väljas, kui teda ekraanil näha ei ole; varu hoiab märki servas vilkumast */
  const eemalOn = (r, o) => { const p = L.ekr(o.x, o.y, .9), v = r.valjas ? 26 : -8, all = L.puude ? 0 : 96; return p[0] < v || p[0] > L.W - v || p[1] < v || p[1] > L.H - v - all; };
  const uuendaRida = (r, q, i) => {
    const S = m.S, o = q.o, elus = !!o && !q.seis; r.el.style.setProperty('--c', q.varv); r.valjas = elus ? eemalOn(r, o) : false; const d = o ? R.kaugus(o.x, o.y, S.me.x, S.me.y) : 0; if (r.valjas && Math.abs(d - r.kaug) > 3.4) r.kaug = Math.max(5, Math.round(d / 5) * 5);
    const seis = q.ootab ? '' : q.seis ? SEISUD[q.seis][0] : r.valjas ? r.kaug + '\u00a0m' : 'tase ' + q.tase, k = klassid('tr-sober', q.seis, r.valjas && 'kaugel', elus && q.elu < .3 && 'hada', q.ootab && 'ootab'); if (r.k !== k) { r.k = k; r.el.className = k; const ik = { langes: 'kolju', eemal: 'eemal', katkes: 'katkes' }[q.seis]; r.mis.replaceChildren(ik ? U.ik(ik) : ''); }
    naguks(r.nagu, q, 34); if (r.s !== seis) { r.s = seis; r.seis.textContent = seis; } tekstiks(r.nimi, q.nimi, laad === 'loend' ? q.seis + laad : laad); const silt = q.pikk || q.nimi + ', ' + (q.seis ? SEISUD[q.seis][1] : seis); if (r.silt !== silt) { r.silt = silt; r.el.setAttribute('aria-label', silt); }
    const e = q.seis === 'langes' || q.ootab ? 0 : Math.round(q.elu * 100); if (r.e !== e) { r.e = e; r.ring.style.strokeDashoffset = 100 - e; }
    if (r.valjas) { const p = R.geo.ekraanil(o.x - S.me.x, o.y - S.me.y, 0), n = Math.atan2(p[1], p[0]) * 180 / Math.PI; r.a = r.a === null ? n : r.a + ((n - r.a) % 360 + 540) % 360 - 180; r.nool.style.transform = 'rotate(' + r.a.toFixed(0) + 'deg)'; } else r.a = null; paika(r, i);
  };
  L.igal(dt => {
    t0 -= dt; if (t0 > 0) return; t0 = .1; const k = K0(), naita = !!k && !!m.K && !!m.S && !L.ekraaniNimi && k.olek !== 'ei'; if (riba.hidden === naita) { riba.hidden = !naita; L.juur.classList.toggle('koosriba', naita); } if (!naita) { if (read.size) { for (const r of read.values()) r.el.remove(); read.clear(); } if (k && k.olek === 'ei') kohad.clear(); return; }
    const V = L.sobrad(); if (!V.length) { const t = OOTAN[k.olek] || OOTAN.laeb; V.push({ id: '?', nimi: t[laad === 'loend' ? 1 : 0], pikk: t[1], klass: '', varv: '#a9d3e6', ootab: 1, elu: 0, seis: '', o: null }); }
    for (const [id, r] of read) if (!V.some(q => q.id === id)) { read.delete(id); r.el.classList.add('laheb'); r.el.tabIndex = -1; setTimeout(() => r.el.remove(), 320); } V.forEach((q, i) => uuendaRida(read.get(q.id) || uusRida(q), q, i));
    const n = V.length * samm; if (laiusN !== n) { laiusN = n; if (laad === 'rida') { riba.style.width = n + 'px'; } else riba.style.height = n + 'px'; }
  });
  L.sobraKoht = q => {
    const vas = !!L.seade('vasakukaeline'), vana = laad, st = { left: '', right: '', top: '', width: '', height: '' }; let ms = 44, nimed = true; laad = !L.puude ? 'loend' : L.madal ? 'rida' : 'tulp';
    if (laad === 'loend') { ms = 48; samm = 54; Object.assign(st, { left: '12px', top: '84px', width: '222px' }); }
    else if (laad === 'rida') { samm = 54; Object.assign(st, { right: q.md + 14 + 'px', top: '78px', height: ms + 16 + 'px' }); }
    else { const yla = vas ? q.md + 12 + q.nuppe * 54 : q.yla + Math.round((L.W < 350 ? 160 : 142) * (L.juur.classList.contains('suur') ? 1.12 : 1)), ruumi = L.H - 168 - yla; nimed = ruumi >= 184; samm = nimed ? Math.min(ms + 22, Math.floor(ruumi / 3)) : piira(Math.floor((ruumi + 4) / 3), 40, 50); if (!nimed) ms = samm - 4; Object.assign(st, { top: yla + 'px', width: '52px' }); if (vas) st.right = '4px'; else st.left = '4px'; }
    Object.assign(riba.style, st); laiusN = 0; riba.style.setProperty('--ms', ms + 'px'); riba.className = klassid('tr-sobrad', laad, !nimed && 'nimeta'); L.juur.classList.toggle('koosvasak', laad === 'tulp' && !vas); L.juur.classList.toggle('koosparem', laad === 'tulp' && vas); if (vana !== laad) for (const r of read.values()) { r.koht = null; r.uus = 1; r.nimi._t = null; } t0 = 0;
  };

  /* ---------- Teated ---------- */
  const olnud = new Set(), HELE = '#8fdcff'; let omad = [], tiitel = 0;
  /* sõpradest kuni kaks teadet korraga: uuem lükkab vanema ära */
  const teata = (tekst, o) => { omad = omad.filter(e => e.isConnected && !e.classList.contains('lahkub')); while (omad.length > 1) omad.shift().remove(); const e = L.teade(tekst, Object.assign({ ikoon: 'koos', varv: HELE, kestus: 3000 }, o)); omad.push(e); return e; };
  const naeb = () => L.elus && m.K && !L.ekraaniNimi, aknas = () => !!(L.paneel() && L.paneel().nimi === 'koos');
  L.koosMuutus = (olek, vana) => { if (olek === 'ei') olnud.clear(); if (aknas()) L.uuenda(); t0 = 0; if (olek !== 'koos' || vana === 'koos' || vana === 'katkes') return; if (!olnud.size && K0().roll === 'k') L.heli('leid2'); if (aknas() && !olnud.size) L.sulge(); };
  /* Esimest korda kohal: tiitel üle ekraani. Kui mitu sõpra tuleb korraga või on võitlus, piisab teatest. Paika vahetades tulevad nad vaikselt järele. */
  const kohale = z => { const v = z.id + '|' + z.s; if (olnud.has(v)) return; olnud.add(v); setTimeout(() => { if (!naeb()) return; const k = K0(), n = nimi(z), t = performance.now(); L.heli('leid2'); if (k && k.roll === 'v' && t - tiitel > 4000 && !L.ohtLahedal) { tiitel = t; L.loosung(n, 'Tuli sinu maailma. ' + klass(z) + '.', { lyhike: 1 }); } else teata(n + ' on kohal.', { varv: L.sobraVarv(z.id) }); }, 200); };
  L.koosTeade = (mis, q) => {
    /* külalise enda lugu läks kaasa (koos-lugu.js): ülesande, mitte sõbra uudis */
    if (mis === 'omalugu') { if (q && q.tekst) { L.heli(q.liik === 'valmis' ? 'leid3' : q.liik === 'uus' ? 'leid2' : 'leid1'); L.teade(q.tekst, { pilt: L.leegiEl ? L.leegiEl(q.pea) : null, varv: q.pea ? '#ffd98c' : '#a9cdf8', kestus: 6200 }); } return; }
    if (mis === 'versioon') { teata('Keegi tahtis tulla, aga tal on mängust teine versioon. Laadige leht mõlemad uuesti.', { liik: 'ei', kestus: 5200 }); return; }
    const k = K0(), voor = (k && k.voorustaja) || (k && k.sober), s = q && q.nimi !== undefined ? q : (q && q.sober) || voor, n = nimi(s), varv = s && s.id ? L.sobraVarv(s.id) : HELE;
    if (mis === 'lopp') {
      const t = miksi(q.miks); if (q.kood && ['eiLeia', 'kadus', 'viga', 'tais'].includes(q.miks)) { sisestus = R.koos.koodina(q.kood); if (aknas()) L.uuenda(); }      // sama kood on tagasi tulles juba ees
      if (q.ootab) { if (!aknas()) teata('Ühendus sõbraga katkes. Sama koodiga saab ta tagasi tulla.', { liik: 'ei', kestus: 5000 }); return; }
      if (q.miks === 'ise') { if (q.kylas) teata('Oled tagasi oma maailmas.', { kestus: 3200 }); } else if (t && m.K && !aknas()) teata(q.miks === 'lahkus' ? n + ' lõpetas koos mängimise.' : t[0], { liik: q.miks === 'lahkus' ? '' : 'ei', kestus: 4200 }); return; }
    if (mis === 'lahkus1') teata(q.miks === 'lahkus' ? n + ' lõpetas koos mängimise.' : 'Ühendus katkes: ' + n + '. Sama koodiga saab ta tagasi tulla.', { liik: q.miks === 'lahkus' ? '' : 'ei', kestus: 4200 });
    else if (mis === 'saabus') kohale(q); else if (mis === 'leitud') { if (k && k.roll === 'v') teata(n + ' on teel sinu maailma.', { kestus: 3600 }); else if (q && q.id !== 'v') teata(n + ' on teel siia.', { kestus: 3600 }); }
    else if (mis === 'vahetub') teata(nimi(voor) + ' läheb edasi. Lähed kaasa.', { kestus: 2600 }); else if (mis === 'teed') teata('Teed juhatab ' + nimi(voor) + '. Lähed temaga kaasa.', { kestus: 2800 }); else if (mis === 'lugu') teata('See on osa võõrustaja loost. Selle teeb ' + nimi(voor) + ' ise.', { kestus: 3200 });
    else if (mis === 'langes') { teata(n + ' langes.', { liik: 'ei' }); L.heli('ei'); } else if (mis === 'tousis') teata(n + ' tõusis.', { varv, kestus: 2200 }); else if (mis === 'tase') teata(n + ' jõudis tasemele ' + num(s && s.tase) + '.', { varv: '#e2b44c', kestus: 3200 });
  };
  /* Külalisele ei ütle juhtkood eraldi, et ka teine külaline jõudis kohale: vaatame loendist. Need, kes olid enne mind, uudist ei tee. */
  let vt = 0, tuttavad = false; L.igal(dt => { vt -= dt; if (vt > 0) return; vt = .5; const k = K0(); if (!k || k.roll !== 'k' || k.olek !== 'koos') { if (!k || k.olek === 'ei') tuttavad = false; return; } for (const z of k.sobrad) { if (z.olek !== 'koos') continue; if (!tuttavad) olnud.add(z.id + '|' + z.s); else kohale(z); } tuttavad = true; });

  /* ---------- Surmaekraani nupp ----------
     Koos mängides tõuseb langenu lähima sõbra kõrval. Kui kõik langesid, viib võõrustaja kõik külla. Nupp ei tohi kunagi lukku jääda: kui koos mängimine lõpeb, ärkab võõrustaja külas nagu ikka,
     ja külaline, keda teised aidata ei saa (side on maas või kõik langesid), saab mõne sekundi pärast minna tagasi oma maailma. */
  L.koosSurm = () => {
    const k = K0(), seob = () => !!k && (k.kaib || (k.kylas && k.olek !== 'ei')); if (!seob()) return null;
    const t = h('p.tr-surmkoos'), nupp = L.nupp('Tõuse sõbra kõrval', () => { const q = k.saabTousta(); if (!seob() || (q.molemad && k.roll === 'v')) { if (m.elusta) m.elusta(); } else if (q.saab) k.touse(); }, { pea: 1, kindel: 1 }), silt = nupp.querySelector('span'), koju = L.nupp('Tagasi oma maailma', () => k.lopeta(), { kindel: 1 }), el = h('div', { style: 'display:flex;flex-direction:column;align-items:center;gap:10px' }, nupp, t, koju); koju.style.visibility = 'hidden'; let vana = '', oli = 0, ootab = 0, kordi = 0;
    const samm1 = () => {
      if (el.isConnected) oli = 1; else if (oli || kordi++ > 4) return; setTimeout(samm1, 200); const q = k.saabTousta(), kaib = seob(), o = Math.ceil(q.oota), juht = !kaib || k.roll === 'v', V = L.sobrad(), elus = V.filter(z => z.o && !z.seis).map(z => z.nimi), kinni = kaib && !juht && q.molemad; ootab = kinni ? ootab + 1 : 0; koju.style.visibility = ootab > (k.olek === 'laeb' && koju.style.visibility ? 50 : 25) ? '' : 'hidden'; koju.style.display = juht ? 'none' : '';      // võõrustaja laeb uut paika: ootame kauem, aga välja pääseb ka siis
      const v = [kaib, q.saab, o, q.molemad, q.eemal, k.olek, elus.join(), q.kelle && q.kelle.id].join('|'); if (v === vana) return; vana = v; const lukus = kaib && (q.molemad ? !juht : !q.saab);
      silt.textContent = !kaib || (q.molemad && juht) ? 'Ärka Koidu külas' : o > 0 && !q.molemad ? 'Tõuse sõbra kõrval (' + o + ')' : 'Tõuse sõbra kõrval'; nupp.classList.toggle('lukus', lukus); nupp.setAttribute('aria-disabled', String(lukus));
      t.textContent = !kaib ? '' : q.eemal || (!q.molemad && !elus.length) ? nimi(q.kelle) + ' on praegu eemal. Tõused seal, kus ta viimati oli.' : k.olek === 'katkes' ? 'Ühendust ei ole.' + (juht ? '' : ' Ootan, kuni see taastub.') : k.olek === 'laeb' ? (juht ? (V.length > 1 ? 'Sõbrad tulevad sinuga kaasa.' : 'Sõber tuleb sinuga kaasa.') : nimi(k.voorustaja || k.sober) + ' läheb edasi. Tõused temaga koos uues paigas.') : q.molemad ? 'Kõik langesid. ' + (juht ? V.length > 1 ? 'Sõbrad tulevad sinuga kaasa.' : 'Sõber tuleb sinuga kaasa.' : 'Ootan, kuni ' + nimi(k.voorustaja || k.sober) + ' ärkab.') : loetle(elus) + (elus.length > 1 ? ' võitlevad edasi. Lähim on ' + nimi(q.kelle) + '.' : ' võitleb edasi.');
    }; samm1(); return { el, nupp, klahv: () => (koju.style.visibility ? nupp : koju).click() };
  };

  /* Üksi mängides peatab iga aken aja. Koos mängides ei saa seda teha: ütleme selle esimese akna juures ära. */
  let oeldud = 0; L.igal(() => { const k = K0(); if (!k || !k.kaib) { if (k && k.olek === 'ei') oeldud = 0; return; } if (!oeldud && L.paneel() && L.paneel().nimi !== 'koos' && m.olek === 'mang') { oeldud = 1; teata('Koos mängimise ajal ei peatu aeg ka siis, kui aken on lahti.', { kestus: 4200 }); } });

  /* ---------- Link sõbralt: avalehel läheb aken ise lahti ja kood on ees ---------- */
  let link = R.koos && R.koos.lingist ? R.koos.lingist() : null; L.igal(() => { if (link && L.ekraaniNimi === 'avaleht' && !L.paneel() && !L.lukus() && K0()) { sisestus = R.koos.koodina(link.kood); link = null; L.ava('koos'); } });
};
if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(typeof window !== 'undefined' ? window : globalThis);
