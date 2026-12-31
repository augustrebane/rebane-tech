/* Tehtud skriptiga rpg/inglise/tolge.js failist demo/rpg/liides.js. Ära muuda käsitsi. */
'use strict';
/* Taevaraud: liidese tuum. L = R.liides.loo(konteiner, mang). Leping: rpg/LEPING.md, jaotis 12.
   Failid (järjekord ei loe, aga kõik peavad olema laaditud enne loo()): liides.css.js, liides-pildid.js, liides-ikoonid.js, liides.js,
   liides-hud.js, liides-sildid.js, liides-sisend.js, liides-ese.js, liides-kott.js, liides-kangelane.js, liides-saar.js, liides-kaart.js, liides-raamat.js, liides-kyla.js, liides-sepp.js, liides-konto.js, liides-koos.js, liides-ekraanid.js.

   L.samm(dt)         iga kaader, ka siis, kui mäng on pausil (dt sekundites)
   L.syndmus(e)       iga simulatsiooni sündmus (LEPING, jaotis 7)
   L.avatud           avatud paneeli või ekraani nimi, muidu null. Kui on avatud, seisab mäng.
   L.ava(nimi, andmed), L.sulge()
   L.ekraan(nimi, andmed)   'avaleht' | 'laeb' | 'surm' | 'lopp' | 'tanu' | null (mäng). Kui mang.olek muutub, vahetab liides ekraani ise.
   L.laeb(k, tekst)   laadimise edenemine 0–1
   L.uuenda()         avatud paneel ja mänguvaade joonistatakse uuesti (pärast muutust väljastpoolt)
   L.havita()

   Mida mang peab pakkuma: profiil, K, S, ala, M, H, olek, uus(o), vali(i), kustuta(i), mine(alaId, koht), raagi(npcId), muutus(), salvesta().
   Mida liides kasutab, kui see on olemas (muidu on mõistlik asendus): elusta() pärast surma, avalehele(), lahku() (mängust välja),
   seade(voti, v) seade muutus, lopp(valik, nimi) lõpu valik 'sulge' | 'anna' | 'ytle' → { ok }, parastLoppu(), hyya(nimi) → { ok, miks }, suum (hiireratas muudab).
   Lisaks simulatsiooni sündmustele kuulab liides: saabus, teekivi, malestus { ese, osa }, yl { liik, … }, utlus { oid, nimi, tekst, laad } (boss räägib), korjas { mark | tooraine | ese | taaler }. */
(function (G) {
const R = G.RPG = G.RPG || {}, U = R.liides = R.liides || {}; U.osad = U.osad || {};
U.JRK = ['sildid', 'ylesanded', 'hud', 'sisend', 'nupud', 'ese', 'lava', 'kott', 'kangelane', 'saar', 'avakaart', 'kaart', 'paik', 'raamat', 'kyla', 'sepp', 'konto', 'koos', 'ekraanid'];
U.viga = e => { U.viimaneViga = e; if (typeof console !== 'undefined') console.error('liides:', e && e.stack || e); };

/* ---------- DOM ---------- */
/* h('button.tr-nupp.pea', { onclick, title }, 'tekst', [lapsed]) */
const h = U.h = (s, a, ...l) => {
  const m = s.split(/(?=[.#])/), e = document.createElement(m[0] && !/^[.#]/.test(m[0]) ? m.shift() : 'div'); for (const q of m) if (q[0] === '.') e.classList.add(q.slice(1)); else e.id = q.slice(1);
  if (a != null && (typeof a !== 'object' || a.nodeType || Array.isArray(a))) { l.unshift(a); a = null; }
  if (a) for (const k in a) { const v = a[k]; if (v == null || v === false) continue; if (k.slice(0, 2) === 'on') e.addEventListener(k.slice(2), v); else if (k === 'style') { if (typeof v === 'string') e.style.cssText = v; else for (const p in v) if (p[0] === '-') e.style.setProperty(p, v[p]); else e.style[p] = v[p]; } else if (k === 'html') e.innerHTML = v; else if (k === 'klass') v.split(' ').forEach(c => c && e.classList.add(c)); else if (v === true) e.setAttribute(k, ''); else e.setAttribute(k, v); }
  if (e.tagName === 'BUTTON' && !e.hasAttribute('type')) e.type = 'button';
  const pane = c => { if (c == null || c === false) return; if (Array.isArray(c)) c.forEach(pane); else e.appendChild(c.nodeType ? c : document.createTextNode(U.jutumargid(c))); }; l.forEach(pane); return e;
};
/* lõpujutumärk õigeks: „nii” (andmetes on lihtne püstkriips) */
U.jutumargid = s => String(s).replace(/„([^„"”]*)"/g, '„$1”');
U.esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
U.tyhjenda = e => { while (e.firstChild) e.removeChild(e.firstChild); return e; };
/* arv eesti kombel: 12 480; 3,5; −4 */
U.arv = (v, k) => { if (v == null || !isFinite(v)) return '0'; const p = Math.pow(10, k || 0), s = String(Math.abs(Math.round(v * p) / p)).split('.'); s[0] = s[0].replace(/\B(?=(\d{3})+(?!\d))/g, ','); return (Math.round(v * p) < 0 ? '−' : '') + s.join('.'); };
U.mitu = (n, yks, palju) => U.arv(n) + ' ' + (Math.abs(n) === 1 ? yks : palju);
/* lõuendi tihedus: ekraani tihedus korda liidese suurendus */
U.z = 1; U.dpr = kuni => Math.min(kuni || 2, (window.devicePixelRatio || 1) * U.z);
U.taalrit = n => U.mitu(n, 'thaler', 'thalers');
U.aeg = s => { s = Math.floor(s || 0); const t = Math.floor(s / 3600), m = Math.floor(s / 60) % 60; return t ? t + ' h ' + m + ' min' : m + ' min'; };
U.varv = e => (R.loot && R.loot.varv ? R.loot.varv(e) : (R.HARULDUS[e.h] || R.HARULDUS[0]).varv);

/* ---------- Liides ---------- */
U.loo = (konteiner, mang) => {
  U.stiil(); const P = U.pildid, L = { m: mang, konteiner, U, W: 0, H: 0, puude: false, sammud: [], kuulajad: {}, paneelid: {}, kaardid: [], t: 0, elus: true };
  if (getComputedStyle(konteiner).position === 'static') konteiner.style.position = 'relative';
  const j = L.juur = h('div.tr', { tabindex: '-1', role: 'application', 'aria-label': 'Taevaraud', lang: R.keel || 'et', style: 'visibility:hidden' }); konteiner.appendChild(j);
  L.heli = n => { try { if (mang.H && mang.H.ui && L.seade('heli') !== false) mang.H.ui(n); } catch (e) { U.viga(e); } };
  L.on = (k, f) => { (L.kuulajad[k] || (L.kuulajad[k] = [])).push(f); };
  L.igal = f => { L.sammud.push(f); };

  /* seaded: profiil.seaded, vaikeväärtused siin */
  const VAIKE = L.VAIKE = { heli: true, muusika: true, kvaliteet: 'auto', veri: true, varin: true, suurTekst: false, vasakukaeline: false, voitlus: 'tava', arvud: true, harilikud: true, kahjuarvud: true, teejuht: true, otseteed: true, jalgijaTekst: true, vihjed: true };
  const s0 = () => { const p = mang.profiil || (L._p || (L._p = {})); if (!p.seaded || typeof p.seaded !== 'object') p.seaded = {}; return p.seaded; };
  L.seade = n => { const v = s0()[n]; return v === undefined || v === null || (typeof v !== typeof VAIKE[n] && VAIKE[n] !== undefined) ? VAIKE[n] : v; };
  L.pane = (n, v) => { s0()[n] = v; L.rakenda(); try { if (mang.seade) mang.seade(n, v); if ((n === 'heli' || n === 'muusika') && mang.H && mang.H.sees && !mang.seade) mang.H.sees(L.seade('heli')); } catch (e) { U.viga(e); } L.salvesta(); };
  L.markeeri = (n, v) => { const s = s0(); if (!s.op || typeof s.op !== 'object') s.op = {}; if (v !== undefined) { s.op[n] = v; } return s.op[n]; };   // õpetuse märkmed
  L.rakenda = () => { j.classList.toggle('suur', !!L.seade('suurTekst')); j.classList.toggle('vasak', !!L.seade('vasakukaeline')); L.mootmed(); };
  let salv = 0; L.salvesta = () => { if (salv) return; salv = setTimeout(() => { salv = 0; try { if (mang.salvesta) mang.salvesta(); } catch (e) { U.viga(e); } }, 60); };
  L.muutus = () => { try { if (mang.muutus) mang.muutus(); else if (mang.S && mang.S.uuenda) mang.S.uuenda(); } catch (e) { U.viga(e); } L._A = null; L.salvesta(); };
  L.A = () => (mang.S && mang.S.A) || L._A || (L._A = mang.K && R.reeglid && R.reeglid.arvuta ? R.reeglid.arvuta(mang.K) : null);

  /* pildid stiili muutujateks */
  const PV = { nupp: 'nupp', 'nupp-all': 'nupp_all', 'nupp-pea': 'nupp_pea', 'nupp-pea-all': 'nupp_pea_all', vaht: 'vaht', 'vaht-sees': 'vaht_sees', puit: 'puit', nahk: 'nahk', parg: 'parg', riie: 'riie', raam: 'raam', 'raam-taevas': 'raam_taevas', aaris: 'aaris', pesa: 'pesa', oskusrong: 'oskusrong', ryndrong: 'ryndrong', kaardirong: 'kaardirong', margipesa: 'margipesa', pargament: 'pargament' };                      // kaks viimast on ainult kunstniku pakis
  L.pildid = () => { j.classList.toggle('kunst', !!P.pakist('liidesepildid', 'nupp')); j.classList.toggle('rebitud', !!P.pakist('liidesepildid', 'pargament')); for (const k in PV) { const u = P.url(PV[k]); if (u) j.style.setProperty('--p-' + k, 'url("' + u + '")'); }
    for (const [k, n, s, v] of [['voo-tume', 'taht', 3, 'tume'], ['voo-must', 'hammas', 3, 'must'], ['voo-kuld', 'hammas', 3, 'kuld'], ['voo-huum', 'hammas', 3, 'huum'], ['voo-madar', 'romb', 3, 'madar'], ['voo-kitsas', 'kitsas', 3, 'tume']]) j.style.setProperty('--p-' + k, 'url("' + P.vooUrl(n, s, v) + '")'); };
  L.pildid();
  /* kunstniku pakid laeb liides ise, kui neid veel ei ole; puuduv fail ei ole viga */
  /* Kummal saarel kangelane on (1 | 2) ja kes seal seda tööd teeb: { id, n, o, os, le, tais, taiso }, nimed käänetes failis lugu.js. Laasi või Oti sepikoda, Elli või Kreeda laud */
  L.saareNr = () => (R.maailm && R.maailm.saar && mang.K && mang.K.edu ? R.maailm.saar(mang.ala ? mang.ala.id : mang.K.edu.ala) : 1);
  L.kes = roll => (R.lugu && R.lugu.kes ? R.lugu.kes(mang.K, roll, L.saareNr()) : { id: '', n: '', o: '', os: '', le: '', tais: '', taiso: '' });
  /* Selle saare kodu: { id, kohas: 'Koidu külas', kohta: 'Koidu külla' } */
  L.kodu = () => R.maailm.kodu(mang.ala ? mang.ala.id : mang.K && mang.K.edu ? mang.K.edu.ala : '');
  const pakkiEiOle = {}; L.pakk = id => { if (R.pakid && R.pakid[id]) return Promise.resolve(true); if (!R.lae || pakkiEiOle[id]) return Promise.resolve(false); return R.lae(['rpg/kunst/' + id + '.js']).then(() => !!(R.pakid && R.pakid[id]), () => { pakkiEiOle[id] = 1; return false; }); };
  const pakkKohale = id => L.pakk(id).then(on => { if (!on || !L.elus) return; P.lehed(id, () => { if (!L.elus) return; if (id === 'liidesepildid') L.pildid(); if (U.uuedPildid) U.uuedPildid(id); L.uuenda(); }); });
  L.pakid = () => { for (const id of ['liidesepildid', 'oskusikoonid', 'ikoonid', 'ikoonid6']) pakkKohale(id); L.pakid2(); };
  /* Teise saare esemete pildid laetakse alles siis, kui mõni kangelane on sinna jõudmas (tase 36); teised neid ei vaja */
  let teised = 0; L.pakid2 = () => { if (teised || !R.maailm || !R.maailm.alad || !R.maailm.alad[R.maailm.SAARED[2].kodu] || !((mang.profiil && mang.profiil.kangelased) || []).some(K => K && K.tase >= 36)) return; teised = 1; pakkKohale('ikoonid2'); pakkKohale('ikoonid3'); pakkKohale('ikoonid4'); pakkKohale('ikoonid5'); if (R.loot && R.loot.nimega && R.loot.nimega.piirikivi) pakkKohale('ikoonid7'); if (R.loot && R.loot.nimega && R.loot.nimega.vanaematila) pakkKohale('ikoonid8'); if (R.loot && R.loot.nimega && R.loot.nimega.kubjakepp) pakkKohale('ikoonid9'); if (R.loot && R.loot.nimega && R.loot.nimega.koodivars) pakkKohale('ikoonid10'); };

  /* Suurel ekraanil (alates 1560 px laiusest) suureneb kogu liides tervikuna: L.z on kordaja, L.W ja L.H on liidese enda pikslid.
     Juurele langevad sündmused ja mootori ekraanipunktid on päris pikslites; L.px, L.rk ja L.ekr teisendavad need liidese piksliteks. */
  L.z = U.z = 1; const kordaja = (w, hh) => (w < 1560 || hh < 780 ? 1 : Math.min(1.7, Math.max(1, Math.round(Math.min(1.2 + (w - 1600) * .00047, hh / 750) * 20) / 20)));      // 1600 × 900: 1,2; 1920 × 1080: 1,35; 2560 × 1440: 1,65
  L.px = e => { const b = j.getBoundingClientRect(); return [(e.clientX - b.left) / L.z, (e.clientY - b.top) / L.z]; };
  L.rk = el => { const a = j.getBoundingClientRect(), b = el.getBoundingClientRect(), z = L.z; return { left: (b.left - a.left) / z, top: (b.top - a.top) / z, right: (b.right - a.left) / z, bottom: (b.bottom - a.top) / z, width: b.width / z, height: b.height / z }; };
  L.ekr = (x, y, z) => { const p = mang.M.ekraanil(x, y, z); return L.z === 1 ? p : [p[0] / L.z, p[1] / L.z]; };

  /* mõõdud: lai = arvuti ja tahvel, madal = telefon rõhtsalt, muidu telefon püsti */
  L.mootmed = () => {
    const z = kordaja(konteiner.clientWidth, konteiner.clientHeight); if (z !== L.z) { L.z = U.z = z; const s = j.style; if (z === 1) s.width = s.height = s.right = s.bottom = s.transform = s.transformOrigin = ''; else { s.right = s.bottom = 'auto'; s.width = s.height = 100 / z + '%'; s.transformOrigin = '0 0'; s.transform = 'scale(' + z + ')'; } }
    const w = j.clientWidth || konteiner.clientWidth, hh = j.clientHeight || konteiner.clientHeight; if (!w || !hh) return; L.W = w; L.H = hh;
    L.lai = w >= 760 && hh >= 540; L.madal = !L.lai && hh < 500 && w > hh; L.pysti = !L.lai && !L.madal;
    j.classList.toggle('lai', L.lai); j.classList.toggle('madal', L.madal); j.classList.toggle('pysti', L.pysti); j.classList.toggle('kitsas', w < 360); j.classList.toggle('kitsaslai', L.lai && w < 1060);
    for (const f of L.mootjad) try { f(); } catch (e) { U.viga(e); }
  };
  L.mootjad = [];
  L.tyyp = p => { if (p === L.puude) return; L.puude = p; j.classList.toggle('puude', p); j.classList.toggle('hiir', !p); L.mootmed(); };

  /* ---------- Nupp. Üks vajutus korraga: pärast tegu on nupud hetkeks lukus, et topeltkoputus ei tabaks järgmist asja samas kohas. ---------- */
  let lukus = 0; const nyyd = () => performance.now();
  L.lukusta = ms => { lukus = Math.max(lukus, nyyd() + (ms == null ? 160 : ms)); }; L.lukus = () => nyyd() < lukus;
  /* Teine koputus samas kohas: eelmine oli alla 1,5 s tagasi ja alla 30 px eemal ning asi sõrme all vahetus pärast t0, mis on samuti alla 1,5 s vana.
     Kannatamatu topeltkoputus ei tohi vastata küsimusele, mis alles ilmus, ega maksta tööd, mis tuli äsja sõrme alla. Kes puudutab vahepeal midagi muud, ei oota midagi. */
  let eel = null, praegu = null; j.addEventListener('pointerdown', e => { eel = praegu; praegu = [e.clientX, e.clientY, nyyd()]; }, true);
  L.samas = t0 => !!eel && nyyd() - t0 < 1500 && nyyd() - praegu[2] < 1000 && praegu[2] - eel[2] < 1500 && Math.hypot(praegu[0] - eel[0], praegu[1] - eel[1]) < 30;
  L.klops = (f, o) => e => { if (e) { e.stopPropagation(); if (e.detail > 1 && o && o.kindel) return; } if (L.lukus()) return; L.lukusta(o && o.kindel ? 420 : 130);
    /* klaviatuuriga vajutatud nupp (detail 0): kui akna sisu ehitati uuesti, läheb fookus sama koha nupule, kui tegu ise seda mujale ei pannud */
    const P = ava && ava.el, a = document.activeElement, i = e && !e.detail && P && a !== P && P.contains(a) ? [...P.querySelectorAll('button')].indexOf(a) : -1; try { f(e); } catch (er) { U.viga(er); }
    if (i >= 0 && !a.isConnected && document.activeElement === document.body && ava && ava.el === P && !L.kaardid.length) { const b = P.querySelectorAll('button')[i]; if (b) b.focus({ preventScroll: true }); } };
  L.nupp = (tekst, fn, o) => {
    o = o || {}; const b = h('button.tr-nupp', { klass: (o.pea ? 'pea ' : '') + (o.oht ? 'oht ' : '') + (o.ruut ? 'tr-ruut ' : '') + (o.klass || ''), title: o.silt, 'aria-label': o.silt, 'aria-disabled': o.keelatud ? 'true' : null }, o.ikoon ? U.ik(o.ikoon) : null, tekst ? h('span', tekst, o.lisa ? [' ', h('small', o.lisa)] : null) : null, o.tapp ? h('i.tr-tapp') : null);
    b.addEventListener('click', L.klops(e => { if (o.keelatud) { L.heli('ei'); if (typeof o.keelatud === 'string') L.teade(o.keelatud, { liik: 'ei' }); return; } if (o.heli !== null) L.heli(o.heli || 'klops'); fn(e); }, o)); return b;
  };

  /* ---------- Paneelid ---------- */
  L.VAHED = ['kott', 'leht', 'oskused', 'kaart', 'raamat', 'menyy'];
  const kiht = L.kiht = {}; for (const n of ['paneelid', 'kaardid']) kiht[n] = h('div.tr-kiht', { style: 'z-index:' + (n === 'paneelid' ? 20 : 40) + ';pointer-events:none' });
  let ava = null;                                                        // { nimi, p, el, andmed, sulge }
  Object.defineProperty(L, 'avatud', { get: () => (ava ? ava.nimi : L.ekraaniNimi || L.hetk || (L.kaardid.length ? 'ese' : null)) });
  L.paneel = () => ava;
  L.ava = (nimi, andmed) => {
    const p = L.paneelid[nimi]; if (!p) return false; if (L.ekraaniNimi && !p.ekraanil) return false; if (!p.ekraanil && !mang.K) return false;
    const vana = ava; if (vana && vana.nimi === nimi && !andmed) return true; const vaikselt = !!vana; if (vana) sulge(true); else if (L.kaardid.some(q => q.kerge)) L.kaardidKinni(true);
    if (L.vabasta) L.vabasta(); L.heli(vaikselt ? 'klops' : 'ava'); L.lukusta(vaikselt ? 90 : 200);
    const taust = h('div.tr-kiht.tr-varjuta', { style: 'pointer-events:auto' + (vaikselt ? ';animation:none' : '') }), O = ava = { nimi, p, andmed: andmed || {}, taust, tyhista: [], el: null };
    taust.addEventListener('click', e => { if (e.target === taust && !p.kindel) L.klops(() => L.sulge())(e); });
    kiht.paneelid.appendChild(taust); if (p.taustata) taust.style.background = 'none'; try { O.el = p.tee(O); } catch (e) { U.viga(e); sulge(true); return false; } if (O.el) { O.el.style.pointerEvents = 'auto'; if (vaikselt) O.el.style.animation = 'none'; O.el.setAttribute('role', 'dialog'); O.el.setAttribute('aria-label', p.nimi || nimi); O.el.tabIndex = -1; kiht.paneelid.appendChild(O.el); try { O.el.focus({ preventScroll: true }); } catch (e) { /* ei sega */ } }
    if (O.valmis) try { O.valmis(); } catch (e) { U.viga(e); sulge(true); return false; } j.classList.add('avatud'); L.viimane = nimi; return true;
  };
  const sulge = vaikselt => { const O = ava; if (!O) return; ava = null; L.kaardidKinni(true); for (const f of O.tyhista) try { f(); } catch (e) { U.viga(e); } U.tyhjenda(kiht.paneelid); j.classList.remove('avatud'); if (!vaikselt) { L.heli('sulge'); L.lukusta(160); try { j.focus({ preventScroll: true }); } catch (e) { /* ei sega */ } } };
  L.sulge = () => { if (L.kaardidKinni()) return; if (!ava) return; const O = ava; sulge(); if (O.p.sulgus) O.p.sulgus(O); if (L.pime) L.pime(); };
  L.uuenda = () => { if (ava && ava.uuenda) try { ava.uuenda(); } catch (e) { U.viga(e); } if (L.hudUuenda) L.hudUuenda(); };
  /* Akna kest: üks päiserida (arvutis sakid, muidu akna nimi), nurgas rist, kirivöö, sisu ja jalus. Suurus ja koht on kõigil samad (.tr-paneel), aken ise neid ei määra.
     o: { nimi, pais (element või loend päisesse), klass, kinni (sisu ei keri), veerg (sisu ühes kuni 680 px veerus keskel), jalus: [['klahv', 'tegu'], …] (arvutis kuni neli vihjet) }. Tagastab { el, sisu, pais, h2, jalus(uus loend) } */
  /* Pealkiri, mis kitsal ekraanil ära ei mahu (inglise keeles on mõni pikem), läheb väiksemaks, kõige rohkem kolmandiku võrra */
  L.mahuta = (...E) => requestAnimationFrame(() => { for (const e of E) { if (!e || !e.isConnected) continue; e.style.fontSize = ''; const s = getComputedStyle(e), w = e.clientWidth, r = document.createRange(); r.selectNodeContents(e); const v = r.getBoundingClientRect().width / (L.z || 1); if (w && v > w) e.style.fontSize = Math.floor(parseFloat(s.fontSize) * Math.max(.67, w / v) * 2) / 2 + 'px'; } });
  L.raam = (O, o) => {
    o = o || {}; const p = O.p, pais = h('div.tr-pais', h('h2', o.nimi || p.nimi)), sisu = h('div.tr-sisu', { klass: (o.kinni ? 'kinni ' : '') + (o.veerg ? 'veerg' : '') }), el = h('div.tr-paneel', { klass: (p.vaht ? 'vahtidega ' : '') + (o.klass || ''), style: o.style || null });
    if (o.pais) pais.append(...[].concat(o.pais)); pais.append(L.nupp('', () => { if (!L.samas(L.kaartKinni)) L.sulge(); }, { ikoon: 'rist', ruut: 1, silt: 'Close', heli: null, klass: 'tr-sulge' })); el.append(pais, sisu); if (p.vaht) el.append(L.vahed(O.nimi)); L.mahuta(pais.firstChild);
    let riba = null; const jalus = V => { if (riba) riba.remove(); riba = null; if (V && V.length) el.append(riba = h('div.tr-vihjeriba', V.slice(0, 4).map(([k, t]) => h('span', k ? h('kbd', k) : null, t)))); }; jalus(o.jalus); return { el, sisu, pais, h2: pais.firstChild, jalus };
  };
  L.vahed = nimi => { const T = L.tapid ? L.tapid() : {}; return h('div.tr-vahed', { role: 'tablist' }, L.VAHED.filter(n => L.paneelid[n]).map(n => { const p = L.paneelid[n]; return h('button', { role: 'tab', 'aria-selected': String(n === nimi), title: p.nimi, onclick: L.klops(() => { if (n !== nimi) L.ava(n); else if (ava && ava.algus) ava.algus(); }) }, U.ik(p.ikoon), L.W >= 350 || L.lai ? h('span', p.lyhi || p.nimi) : null, L.lai && !L.puude ? h('kbd', p.klahv) : null, T[n] && n !== nimi ? h('i.tr-tapp') : null); })); };

  /* ---------- Kaardikiht paneelide kohal (esemekaart, küsimus) ---------- */
  /* kui kaart kaob, on sõrme all kohe see, mis oli tema taga (akna rist, koti ese): telefonis on siis hetk vaikust ja L.samas(L.kaartKinni) tunneb teise koputuse ära */
  L.kaartKinni = -1e9; const kadus = () => { L.kaartKinni = nyyd(); L.lukusta(L.puude ? 450 : 140); };
  /* Kirjutamise ajal seisab kaart telefonis üleval. Kui nupu vajutus võtaks väljalt fookuse, vajuks kaart enne klõpsu tagasi alla ja klõps läheks nupust mööda (nii jäi sõbra kood ja bossi nimi saatmata) */
  L.juur.addEventListener('mousedown', e => { const a = document.activeElement; if (a && a.tagName === 'INPUT' && L.juur.contains(a) && e.target.closest && e.target.closest('button')) e.preventDefault(); }, true);
  L.kaardile = (el, o) => { o = o || {}; const algus = nyyd(), k = h('div.tr-kiht.tr-kaardikiht', { style: 'pointer-events:auto', onclick: e => { if (e.target === k && !o.kindel && !L.samas(algus)) L.klops(() => L.kaardidKinni())(e); } }, el), z = { k, sulgus: o.sulgus, kerge: o.kerge }; L.kaardid.push(z); kiht.kaardid.appendChild(k); L.lukusta(140); return () => { const i = L.kaardid.indexOf(z); if (i >= 0) { L.kaardid.splice(i, 1); k.remove(); kadus(); if (z.sulgus) z.sulgus(); } }; };
  L.kaardidKinni = koik => { let oli = false; while (L.kaardid.length) { const z = L.kaardid.pop(); z.k.remove(); oli = true; if (z.sulgus) z.sulgus(); if (!koik) break; } if (oli) kadus(); return oli; };
  /* küsimus kahe nupuga */
  L.kysi = (pealkiri, tekst, jah, fn, o) => { o = o || {}; const algus = nyyd(), kinni = L.kysikast(h('div.tr-kysi', { 'aria-label': pealkiri }, h('h3', pealkiri), h('p', tekst), h('div.tr-nupud', L.nupp(o.ei || 'No', () => { if (!L.samas(algus)) kinni(); }, { klass: o.ei ? '' : 'ei' }), L.nupp(jah, () => { if (L.samas(algus)) return; kinni(); fn(); }, Object.assign({ pea: 1, kindel: 1 }, o.nupp))))); return kinni; };
  /* klaviatuuriga kinnitatud töö ehitab nupu, kust küsimus algas, uuesti: fookus läheb akna samale nupule, mitte lehele */
  L.fookusele = sel => { if (document.activeElement !== document.body || !ava || !ava.el || L.kaardid.length) return; const b = [...ava.el.querySelectorAll(sel)].find(b => b.getClientRects().length); if (b) b.focus({ preventScroll: true }); };
  /* küsimuse kast läheb kaardikihti ja saab fookuse: muidu avaks teine Enter küsimuse all oleva nupuga sama küsimuse veel kord. Pärast läheb fookus tagasi */
  L.kysikast = (kast, o) => { const enne = document.activeElement, fookus = e => { try { e.focus({ preventScroll: true }); } catch (er) { /* ei sega */ } }; kast.setAttribute('role', 'alertdialog'); kast.tabIndex = -1;
    /* Tab käib ainult küsimuse nuppudel, mitte selle taga oleval aknal */
    kast.addEventListener('keydown', e => { if (e.key !== 'Tab') return; e.preventDefault(); e.stopPropagation(); const l = [...kast.querySelectorAll('button')].filter(b => b.getClientRects().length), i = l.indexOf(document.activeElement); if (l.length) l[e.shiftKey ? (i > 0 ? i : l.length) - 1 : (i + 1) % l.length].focus(); });
    const kinni = L.kaardile(kast, Object.assign({}, o, { sulgus: () => { if (enne && enne.isConnected && enne !== document.body) fookus(enne); } })); fookus(kast); return kinni; };

  /* puuteekraanil kerimisriba ei paista: alumine serv hajub ja nool keskel ütleb, et allpool on veel */
  const vihjed = []; let vt = 0; L.igal(dt => {
    vt += dt; if (vt < .2) return; vt = 0; let n = 0; const juur = !L.puude ? (['avaleht', 'uus'].includes(L.ekraaniNimi) && !ava && !L.kaardid.length ? j.querySelector('.tr-ekraan') : null) : L.kaardid.length ? L.kaardid[L.kaardid.length - 1].k : ava ? ava.el : L.ekraaniNimi ? j.querySelector('.tr-ekraan') : null;
    if (juur) { for (const q of juur.querySelectorAll('.tr-kerib,.tr-sisu,.tr-kaardisisu,.tr-valikud')) { if (n > 2 || q.clientHeight < 56 || q.scrollHeight - q.clientHeight - q.scrollTop < 14 || !/auto|scroll/.test(getComputedStyle(q).overflowY)) continue; const b = L.rk(q); let v = vihjed[n]; if (!v) { v = vihjed[n] = h('i.tr-kerivihje', { 'aria-hidden': 'true' }, U.ik('parem')); j.append(v); } const all = q.dataset.vihje === 'all'; v.hidden = false; v.classList.toggle('all', all); v.style.width = Math.round(all ? 28 : b.width) + 'px'; v.style.transform = 'translate(' + Math.round(all ? b.left + b.width / 2 - 14 : b.left) + 'px,' + Math.round(b.bottom + (all ? -8 : -44)) + 'px)'; n++; } }
    for (; n < vihjed.length; n++) vihjed[n].hidden = true;
  });

  /* ---------- Juhtkoodi pool ---------- */
  L.samm = dt => { if (!L.elus) return; dt = Math.min(.1, Math.max(0, +dt || 0)); L.t += dt; if (L.olekuKontroll) try { L.olekuKontroll(); } catch (e) { U.viga(e); } for (const f of L.sammud) try { f(dt); } catch (e) { U.viga(e); } };
  L.syndmus = e => { if (!L.elus || !e) return; const f = L.kuulajad[e.k]; if (f) for (const q of f) try { q(e); } catch (er) { U.viga(er); } };
  const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => L.mootmed()) : null;
  L.havita = () => { L.elus = false; if (ro) ro.disconnect(); for (const f of L.lahti) try { f(); } catch (e) { U.viga(e); } if (salv) { clearTimeout(salv); try { mang.salvesta && mang.salvesta(); } catch (e) { U.viga(e); } } j.remove(); };
  L.lahti = []; L.kuula = (q, k, f, o) => { q.addEventListener(k, f, o); L.lahti.push(() => q.removeEventListener(k, f, o)); };

  for (const n of U.JRK) if (U.osad[n]) try { U.osad[n](L); } catch (e) { U.viga(e); }
  j.append(kiht.paneelid, kiht.kaardid);
  let mm = null; try { mm = matchMedia('(pointer: coarse)'); } catch (e) { /* vana brauser */ }
  L.puude = !(mm && mm.matches); L.tyyp(!!(mm && mm.matches)); L.rakenda(); if (ro) ro.observe(j); j.style.visibility = ''; L.pakid(); return L;
};
if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(typeof window !== 'undefined' ? window : globalThis);
