/* Tehtud skriptiga rpg/inglise/tolge.js failist demo/rpg/liides-kott.js. Ära muuda käsitsi. */
'use strict';
/* Taevaraud, liides: kott, varustusnukk, aidakast ja lohistamine. Reeglid (mis kuhu mahub, mis kellele sobib) on R.loot'is. */
(function (G) {
const R = G.RPG = G.RPG || {}, U = R.liides = R.liides || {}; U.osad = U.osad || {};
const piira = (v, a, b) => (v < a ? a : v > b ? b : v), H = Math.hypot;
const PESAIK = { pea: 'pea', keha: 'ryy', kasi: 'kindad', jalg: 'saapad', voo: 'voo', solg: 'solg', sorm1: 'sormus', sorm2: 'sormus', relv: 'mook', vasak: 'kilp' };

U.osad.kott = L => {
  const h = U.h, m = L.m, suur = s => (s ? s[0].toUpperCase() + s.slice(1) : s);

  /* ---------- Lohistamine: allikas annab eseme, sihid (nimekiri) võtavad vastu ---------- */
  const LO = L.lohista = { on: null, sihid: [] };
  const lahti = () => { const q = LO.on; if (!q) return; LO.on = null; if (q.el) q.el.remove(); for (const s of LO.sihid) if (s.kustu) s.kustu(); if (q.algEl) q.algEl.style.opacity = ''; };
  L.lohistaKatki = lahti;
  /* e: ese, el: tema pilt kohas, ev: pointer-sündmus, o: { allikas, klops(e, el), parem(e), paigal() }. Väike libisemine on ikka klõps: hiirega kuni 0,4 ruutu; sõrmega siis, kui aken lohistamist ei vaja (paigal), kuni 24 px */
  L.haara = (e, el, ev, o) => {
    if (LO.on) return; ev.preventDefault(); const [x0, y0] = L.px(ev), puude = ev.pointerType !== 'mouse', juur = ev.currentTarget, id = ev.pointerId, q = LO.on = { e, algEl: el, allikas: o.allikas, el: null }; try { juur.setPointerCapture(id); } catch (er) { /* ei sega */ }
    /* pärast puudutust teeb brauser ise veel ühe klõpsu: aeglases telefonis tabaks see äsja avanenud kaardi nuppu ja müüks eseme, enne kui mängija kaarti näeb */
    if (puude) juur.addEventListener('touchend', v => { if (v.cancelable) v.preventDefault(); }, { once: true, passive: false });
    const alga = () => { L.vihikKinni(); const [w, hh] = U.suurus(e), u = o.u || 36; q.u = u; q.w = w; q.h = hh; q.el = h('div.tr-ese.lendab.h' + (e.h || 0), { style: '--c:' + U.varv(e) + ';--u:' + u + 'px;width:' + w * u + 'px;height:' + hh * u + 'px' }, U.eseEl(e)); L.kiht.kaardid.append(q.el); if (el) el.style.opacity = '.25'; L.heli('klops'); };
    const liigu = v => { const [cx, vy] = L.px(v), cy = vy - (puude ? 40 + q.h * q.u * .25 : 0); q.el.style.transform = 'translate(' + (cx - q.w * q.u / 2) + 'px,' + (cy - q.h * q.u / 2) + 'px)'; q.cx = cx; q.cy = cy; let on = null; for (const s of LO.sihid) { const r = s.el.isConnected && L.rk(s.el); const sees = r && r.width && q.cx >= r.left - 6 && q.cx <= r.right + 6 && q.cy >= r.top - 6 && q.cy <= r.bottom + 6; if (sees && !on) { on = s; s.yle(e, q.cx - r.left, q.cy - r.top, q); } else if (s.kustu) s.kustu(); } q.siht = on; };
    const mv = v => { if (v.pointerId !== id || LO.on !== q) return; if (!q.el) { const [vx, vy] = L.px(v); const d = H(vx - x0, vy - y0); if (puude && o.paigal && o.paigal()) { q.kaugel = d > 24; return; } if (d < (puude ? 9 : 5)) return; alga(); } liigu(v); };
    const up = v => { if (v.pointerId !== id) return; for (const [k, f] of [['pointermove', mv], ['pointerup', up], ['pointercancel', up], ['lostpointercapture', kadus]]) juur.removeEventListener(k, f); if (LO.on !== q) return; const katki = v.type === 'pointercancel'; if (!q.el) { LO.on = null; if (!katki && !q.kaugel && o.klops && !L.lukus()) o.klops(e, el); return; } const s = q.siht, r = s && L.rk(s.el), [ux, uy] = L.px(v), libises = !puude && H(ux - x0, uy - y0) < q.u * .4; lahti(); if (katki) return; if (libises) { if (o.klops && !L.lukus()) o.klops(e, el); return; } L.lukusta(120); if (s) s.pane(e, q.cx - r.left, q.cy - r.top, q.allikas, q); else if (o.valja) { const p = L.paneel() && L.paneel().el, b = p && L.rk(p); if (b && (q.cx < b.left - 8 || q.cx > b.right + 8 || q.cy < b.top - 8 || q.cy > b.bottom + 8)) o.valja(e); } };
    const kadus = v => { if (v.pointerId === id && LO.on === q) { v = { pointerId: id, type: 'pointercancel' }; up(v); } };
    juur.addEventListener('pointermove', mv); juur.addEventListener('pointerup', up); juur.addEventListener('pointercancel', up); juur.addEventListener('lostpointercapture', kadus);
  };

  /* kas ese on parem kui seljas olev (sama nool mis poe kaubal). Vastused jäävad meelde, kuni kangelane ja tema varustus on samad */
  let pv = '', pm = new Map(); const paremaks = () => { const K = m.K, v = JSON.stringify([K.id, K.tase, K.om, K.osk, K.nupud, K.parem, K.suur, K.varustus]); if (v !== pv) { pv = v; pm = new Map(); } return e => { if (e.tundmatu || !L.pesad(e).length) return 0; const k = JSON.stringify(e); if (!pm.has(k)) { const q = L.vordlus(e); pm.set(k, q && q.parem ? 1 : 0); } return pm.get(k); }; };
  /* mida võib veel vaja minna: miks sepa kiirvalik seda eset ei võta (R.loot.sepp.hoia; sama mälu mis noolel) */
  L.onParem = e => !!paremaks()(e);
  L.hoia = e => { paremaks(); const k = 'v' + JSON.stringify(e); if (!pm.has(k)) pm.set(k, R.loot.sepp.hoia(m.K, e)); return pm.get(k); };

  /* Üks küsimus terve hulga esemete kohta (sepikojas sulata, poes müü). Mida võib veel vaja minna (L.hoia), on eraldi kastis ja jääb alles, kuni mängija teeb ühe märke; nupp ütleb alati täpselt, mitu eset läheb.
     Kui hulgas ongi ainult sellised, märget ei ole, aga nupp ei ole ka harjumuspärane punane.
     o: { tegu(v): nupu ja pealkirja tekst („Sulata 3 eset"), ka(n): märke tekst, saab(v): elemendid pealkirja kõrval, lause(v), tee(v, n) }; v = esemed, mis nüüd lähevad, n = mitu jäi alles */
  L.kysiHulk = (l, o) => {
    if (!l.length) return; const jarg = (a, b) => b.h - a.h, hoitud = l.filter(e => L.hoia(e)).sort(jarg), muud = l.filter(e => !L.hoia(e)).sort(jarg), segu = hoitud.length > 0 && muud.length > 0, algus = performance.now(); let ka = !segu, kinni = null;
    const h3 = h('h3'), saab = h('div.tr-hinnad'), lause = h('p'), nupud = h('div.tr-nupud'), pilt = e => h('span.pilt', { style: '--c:' + U.varv(e) }, U.eseEl(e));
    const ruut = segu ? h('button.tr-sulaka', { role: 'checkbox', onclick: L.klops(() => { if (L.samas(algus)) return; ka = !ka; L.heli('klops'); varske(); }) }, h('i', { html: U.svg('linnuke') }), h('span', o.ka(hoitud.length))) : null, miks = h('p');
    const varske = () => {
      const v = ka ? hoitud.concat(muud) : muud; h3.textContent = o.tegu(v) + '?'; U.tyhjenda(saab).append(...o.saab(v)); lause.textContent = o.lause(v); miks.textContent = ka ? 'You may still need:' : hoitud.length === 1 ? 'This one stays, you may still need it:' : 'These stay, you may still need them:'; if (ruut) { ruut.setAttribute('aria-checked', String(ka)); ruut.classList.toggle('all', ka); }
      U.tyhjenda(nupud).append(L.nupp('No', () => { if (!L.samas(algus)) kinni(); }, { klass: 'ei' }), L.nupp(o.tegu(v), () => { if (L.samas(algus)) return; kinni(); o.tee(v, l.length - v.length); }, { pea: muud.length ? 1 : 0, oht: muud.length ? 0 : 1, kindel: 1, heli: null }));
    };
    varske(); kinni = L.kysikast(h('div.tr-kysi.tr-sulakysi', { 'aria-label': h3.textContent }, h('div.pais', h3, saab), h('div.sisu.tr-kerib', { klass: segu ? 'kaks' : '' }, hoitud.length ? h('div.tr-sulahoia', miks, ruut, hoitud.map(e => h('div', pilt(e), h('span', h('b', { style: 'color:' + U.varv(e) }, U.esenimi(e)), h('small', suur(L.hoia(e).t)))))) : null, muud.length ? h('div.tr-sulatykid', { 'aria-hidden': 'true' }, muud.map(pilt)) : null, lause), nupud));
  };

  /* ---------- Ruudustik (kott või aidakast). o: { list(), W, H, y0 (nähtava osa algus), tosta(e, x, y), klops(e), parem(e), nimi, valja(e), vastu(e, allikas, x, y), mark(e): akna enda märk esemel ('sulab' | 'sulab hoia' | 'eisula' | ''), serv: 1 = esemekaart tuleb ruudustiku kõrvale, mitte selle peale, paigal(): sõrmega ei lohistata } ---------- */
  L.ruudustik = o => {
    const el = h('div.tr-ruudud', { style: '--cx:' + o.W + ';--cy:' + o.H }), koht = h('div.tr-koht', { hidden: true }); let u = 36, elemendid = new Map(), hovE = null; o.el = el;
    const mote = () => { u = parseFloat(getComputedStyle(el).getPropertyValue('--u')) || el.offsetWidth / o.W || 36; return u; };
    const y0 = () => (o.y0 ? o.y0() : 0);
    const uuenda = () => {
      const list = o.list(), K = m.K, on = new Set(), onParem = paremaks(); mote(); if (!koht.isConnected) el.append(koht); for (const q of list) { if (!q || !q.e || q.y + U.suurus(q.e)[1] <= y0() || q.y >= y0() + o.H) continue; on.add(q.e.id); const [w, hh] = U.suurus(q.e), nool = onParem(q.e), mark = o.mark ? o.mark(q.e) : '', v = mark + '|' + nool + '|' + q.x + '|' + (q.y - y0()) + '|' + (q.e.tundmatu || 0) + '|' + (q.e.lukus || 0) + '|' + (L.onMyyk(q.e) ? 1 : 0) + '|' + (L.uued.has(q.e.id) ? 1 : 0) + '|' + (q.e.h) + '|' + (L.valitud === q.e ? 1 : 0) + '|' + u + '|' + (K ? K.tase : 0); let z = elemendid.get(q.e.id); if (z && z.v === v && z.e === q.e) continue; if (z) z.el.remove();
        const eik = R.loot && R.loot.sobib && L.pesad(q.e).length && K && !R.loot.sobib(K, q.e, L.pesad(q.e)[0]).ok, E = h('div.tr-ese.h' + (q.e.h || 0), { klass: (q.e.tundmatu ? 'tundmatu ' : '') + (eik ? 'eikolba ' : '') + mark + (L.valitud === q.e ? ' valitud' : ''), 'data-id': q.e.id, style: '--c:' + U.varv(q.e) + ';--u:' + u + 'px;width:' + w * u + 'px;height:' + hh * u + 'px;transform:translate(' + q.x * u + 'px,' + (q.y - y0()) * u + 'px)' }, U.eseEl(q.e), L.onMyyk(q.e) ? U.ik('taaler', 'tr-myyk') : q.e.lukus ? U.ik('lukk', 'tr-myyk') : null, nool ? U.ik('kolm_yles', 'tr-parem') : null, mark === 'sulab' ? U.ik('leek', 'tr-sulaleek') : mark === 'sulab hoia' ? h('i.tr-sulaleek', { 'aria-hidden': 'true' }, '!') : null, L.uued.has(q.e.id) ? h('i.tr-uus') : null); el.append(E); elemendid.set(q.e.id, { el: E, v, e: q.e, x: q.x, y: q.y - y0(), w, h: hh }); }
      for (const [id, z] of elemendid) if (!on.has(id)) { z.el.remove(); elemendid.delete(id); }
    };
    /* ese punkti all; kui otse all ei ole, siis lähim kuni 22 px kaugusel (väike ese on nii ikka 44 px lai) */
    const leia = ev => { const r = L.rk(el), [px, py] = L.px(ev), x = px - r.left, y = py - r.top, varu = Math.max(0, 22 - u / 2); let b = null, bd = 1e9; for (const z of elemendid.values()) { const dx = Math.max(0, z.x * u - x, x - (z.x + z.w) * u), dy = Math.max(0, z.y * u - y, y - (z.y + z.h) * u), d = H(dx, dy); if (d <= varu && d < bd) { bd = d; b = z; } } return b; };
    el.addEventListener('pointerdown', ev => { if (ev.pointerType !== 'mouse') L.tyyp(true); const z = leia(ev); if (!z) return; if (L.uued.delete(z.e.id)) { const t = z.el.querySelector('.tr-uus'); if (t) t.remove(); } if (ev.button === 2) { ev.preventDefault(); if (o.parem && !L.lukus()) { L.vihikKinni(); L.lukusta(220); o.parem(z.e); } return; } if (ev.button) return; L.haara(z.e, z.el, ev, { allikas: o, u, klops: o.klops, valja: o.valja, paigal: o.paigal }); });
    el.addEventListener('pointermove', ev => { if (ev.pointerType !== 'mouse' || LO.on || L.kaardid.length) return; const z = leia(ev); if (z !== hovE) { hovE = z; if (o.hover) o.hover(z ? z.e : null); if (z) { if (L.uued.delete(z.e.id)) { const t = z.el.querySelector('.tr-uus'); if (t) t.remove(); } L.vihik(z.e, z.el, { vordlus: o.vordlus, serv: o.serv ? el : null }); } else L.vihikKinni(); } });
    el.addEventListener('pointerleave', () => { hovE = null; if (o.hover) o.hover(null); L.vihikKinni(); });
    const ruut = (x, y, w, hh) => [Math.round(x / u - w / 2), Math.round(y / u - hh / 2)];
    const siht = { el, yle(e, x, y) { const [w, hh] = U.suurus(e), [a, b] = ruut(x, y, w, hh), ax = piira(a, 0, o.W - w), ay = piira(b, 0, o.H - hh); let kinni = 0; for (const z of elemendid.values()) if (z.e !== e && ax < z.x + z.w && z.x < ax + w && ay < z.y + z.h && z.y < ay + hh) kinni++; koht.hidden = false; koht.className = 'tr-koht' + (kinni > 1 ? ' ei' : ''); koht.style.cssText = 'left:' + ax * u + 'px;top:' + ay * u + 'px;width:' + w * u + 'px;height:' + hh * u + 'px'; siht.x = ax; siht.y = ay; }, kustu() { koht.hidden = true; }, pane(e, x, y, allikas) { const [w, hh] = U.suurus(e), [a, b] = ruut(x, y, w, hh), ax = piira(a, 0, o.W - w), ay = piira(b, 0, o.H - hh) + y0(); if (allikas === o) { const r = o.tosta(e, ax, ay); if (r && r.ok) L.eseheli(e); else { L.heli('ei'); if (r && r.miks) L.teade(r.miks, { liik: 'ei' }); } L.salvesta(); L.uuendaKott(); } else if (o.vastu) o.vastu(e, allikas, ax, ay); } };
    return { el, uuenda, siht, mote, leiaEl: e => { const z = elemendid.get(e.id); return z && z.el; } };
  };
  /* müügiks märgitud asjad jäävad kangelase juurde kirja */
  const myyk = () => { const E = m.K && m.K.edu; if (!E) return []; if (!Array.isArray(E.myyk)) E.myyk = []; return E.myyk; };
  L.onMyyk = e => !!(m.K && m.K.edu && Array.isArray(m.K.edu.myyk) && m.K.edu.myyk.includes(e.id));
  L.myygiks = (e, on) => { const l = myyk(), i = l.indexOf(e.id); if (on === false || (on === undefined && i >= 0)) { if (i >= 0) l.splice(i, 1); } else if (i < 0) l.push(e.id); L.heli('klops'); L.salvesta(); L.uuendaKott(); };
  L.myygis = () => (m.K ? m.K.kott.map(q => q.e).filter(e => L.onMyyk(e) && !e.lukus) : []);

  /* ---------- Kott paneelis ---------- */
  L.kotiruudud = (o) => {
    o = o || {}; const g = L.ruudustik({ list: () => m.K.kott, W: 10, H: 6, nimi: 'kott', tosta: (e, x, y) => R.loot.tosta(m.K, e, x, y), klops: o.klops || (e => L.eseTeod(e)), parem: o.parem || (e => { if (L.pesad(e).length) L.selga(e); }), valja: o.valja === undefined ? (e => L.viska(e)) : o.valja, get vordlus() { return o.vordlus; }, get serv() { return o.serv; }, hover: o.hover, mark: o.mark, paigal: o.paigal,
      vastu(e, allikas, x, y) { if (allikas.nimi === 'aidakast') { const r = R.loot.aidast(m.profiil, m.K, e, x, y); const q = r && r.ok ? r : R.loot.aidast(m.profiil, m.K, e); if (!q.ok) { L.heli('ei'); L.teade(q.miks, { liik: 'ei' }); } else L.eseheli(e); L.salvesta(); L.uuendaKott(); } else if (allikas.pesa) { const r = R.loot.votaMaha(m.K, allikas.pesa); if (!r.ok) { L.heli('ei'); L.teade(r.miks, { liik: 'ei' }); } else { const t = R.loot.tosta(m.K, e, x, y); if (!t.ok) { /* jääb sinna, kuhu mahtus */ } L.eseheli(e); L.muutus(); } L.uuendaKott(); } else if (allikas.alasi) { allikas.alasi(null); } } });
    LO.sihid.push(g.siht); return g;
  };

  /* ---------- Varustusnukk ---------- */
  L.nukk = o => {
    o = o || {}; const el = h('div.tr-nukk', { klass: o.riba ? 'riba' : '' }), pesad = {}; const TEE = p => { const e0 = h('div.tr-pesa', { 'data-p': p, role: o.riba ? 'gridcell' : 'button', tabindex: '0', 'aria-label': R.PESAD[p] }); el.append(e0); pesad[p] = { el: e0, v: null }; const a = { pesa: p };
      e0.addEventListener('pointerdown', ev => { if (ev.pointerType !== 'mouse') L.tyyp(true); const e = m.K.varustus[p]; if (ev.button === 2) { ev.preventDefault(); if (e && !L.lukus()) { L.vihikKinni(); L.lukusta(220); if (!(o.parem && o.parem(e))) L.maha(p); } return; } if (ev.button) return; if (!e) { if (o.tyhi) L.klops(() => o.tyhi(p))(); return; } L.haara(e, e0.querySelector('canvas'), ev, { allikas: a, u: L.kottU || 36, klops: () => (o.klops || L.eseTeod)(e, p) }); });
      e0.addEventListener('keydown', ev => { if ((ev.key !== 'Enter' && ev.key !== ' ') || !m.K.varustus[p]) return; ev.preventDefault(); ev.stopPropagation(); (o.klops || L.eseTeod)(m.K.varustus[p], p); });
      e0.addEventListener('pointerenter', ev => { if (ev.pointerType === 'mouse' && m.K.varustus[p] && !LO.on && !L.kaardid.length) L.vihik(m.K.varustus[p], e0); }); e0.addEventListener('pointerleave', () => L.vihikKinni());
      LO.sihid.push({ el: e0, yle(e) { const ok = L.pesad(e).includes(p) && R.loot.sobib(m.K, e, p).ok; e0.classList.toggle('sobib', ok); e0.classList.toggle('eisobi', !ok); }, kustu() { e0.classList.remove('sobib', 'eisobi'); }, pane(e, x, y, allikas) { if (allikas.pesa === p) return; if (allikas.nimi === 'aidakast') { const r = R.loot.aidast(m.profiil, m.K, e); if (!r.ok) { L.heli('ei'); L.teade(r.miks, { liik: 'ei' }); return; } } L.selga(e, p); } }); };
    for (const p of ['relv', 'pea', 'solg', 'vasak', 'keha', 'kasi', 'jalg', 'voo', 'sorm1', 'sorm2']) TEE(p);
    /* mõõdud: laius ja kõrgus; väikesel ekraanil 5 × 2 ühesugust ruutu; o.riba: kõik kümme pesa ühes reas koti kohal (pood, sepikoda, aidakast) */
    const mote = (W, Hh) => {
      const S = (p, x, y, w, hh) => { const s = pesad[p].el.style; s.left = Math.round(x) + 'px'; s.top = Math.round(y) + 'px'; s.width = Math.round(w) + 'px'; s.height = Math.round(hh) + 'px'; }; const g = 4;
      if (o.riba && Hh >= 124) { const a = (W - 4 * g) / 5, k = (Hh - g) / 2; ['relv', 'vasak', 'pea', 'keha', 'kasi', 'jalg', 'voo', 'solg', 'sorm1', 'sorm2'].forEach((p, i) => S(p, (i % 5) * (a + g), Math.floor(i / 5) * (k + g), a, k)); el.style.width = W + 'px'; el.style.height = 2 * k + g + 'px'; return 2 * k + g; }
      if (o.riba) { const a = W / 10, k = Math.max(a, L.puude ? 44 : 40); ['relv', 'vasak', 'pea', 'keha', 'kasi', 'jalg', 'voo', 'solg', 'sorm1', 'sorm2'].forEach((p, i) => S(p, i * a + 1, 0, a - 2, k)); el.style.width = W + 'px'; el.style.height = k + 'px'; return k; }
      /* o.lava: kaks veergu servades, keskel seisab kangelane (liides-lava.js). Vasakul pea, rüü, kindad ja relv; paremal sõlg, sõrmused, vöö, saapad ja vasak käsi */
      if (o.lava && Hh >= 280 && W >= 290) {
        const u = (Hh - 3 * 6) / 11, a = Math.min(Math.max(2 * u, 80), 92, (W - 146) / 2), p = W - a, r = (Hh - 4 * u - 4 * 6) / 6.3; let y = 0; for (const [q, k] of [['pea', 2], ['keha', 3], ['kasi', 2], ['relv', 4]]) { S(q, 0, y, a, k * u); y += k * u + 6; }
        S('solg', p, 0, a, 1.7 * r); S('sorm1', p, 1.7 * r + 6, (a - 6) / 2, 1.1 * r); S('sorm2', p + (a + 6) / 2, 1.7 * r + 6, (a - 6) / 2, 1.1 * r); S('voo', p, 2.8 * r + 12, a, 1.2 * r); S('jalg', p, 4 * r + 18, a, 2.3 * r); S('vasak', p, Hh - 4 * u, a, 4 * u); el.style.width = W + 'px'; el.style.height = Hh + 'px'; return Hh;
      }
      if (Hh < 176 || W < 260) { const a = Math.min(72, (W - 4 * g) / 5, (Hh - g) / 2), x0 = (W - 5 * a - 4 * g) / 2; ['relv', 'vasak', 'pea', 'keha', 'kasi', 'jalg', 'voo', 'solg', 'sorm1', 'sorm2'].forEach((p, i) => S(p, x0 + (i % 5) * (a + g), Math.floor(i / 5) * (a + g), a, a)); el.style.width = W + 'px'; el.style.height = 2 * a + g + 'px'; return 2 * a + g; }
      const n = Math.min(56, (Hh - 2 * g) / 6, (W - 2 * 44 - 4 * g) / 6), a = 2 * n, b = Math.max(44, n), X = [0, a + g, a + b + 2 * g, 2 * a + b + 3 * g, 2 * a + 2 * b + 4 * g], w = X[4] + a, ho = 6 * n + 2 * g, x0 = (W - w) / 2;
      S('relv', x0 + X[0], 0, a, 3.9 * n); S('kasi', x0 + X[0], 3.9 * n + g, a, ho - 3.9 * n - g); S('pea', x0 + X[2], 0, a, 1.9 * n); S('keha', x0 + X[2], 1.9 * n + g, a, 3 * n); S('voo', x0 + X[2], 4.9 * n + 2 * g, a, ho - 4.9 * n - 2 * g); S('vasak', x0 + X[4], 0, a, 3.9 * n); S('jalg', x0 + X[4], 3.9 * n + g, a, ho - 3.9 * n - g); S('solg', x0 + X[3], 1.9 * n + g, b, b); S('sorm1', x0 + X[1], ho - b, b, b); S('sorm2', x0 + X[3], ho - b, b, b); el.style.width = W + 'px'; el.style.height = ho + 'px'; return ho;
    };
    const uuenda = () => { const V = m.K.varustus, kaks = V.relv && R.loot && R.loot.kaheKae && R.loot.kaheKae(V.relv); for (const p in pesad) { const q = pesad[p], e = V[p], v = e ? e.id + '|' + (e.tundmatu || 0) + '|' + e.h + '|' + (L.uued.has(e.id) ? 1 : 0) : p === 'vasak' && kaks ? 'kaks' : ''; if (q.v === v) continue; q.v = v; U.tyhjenda(q.el); q.el.classList.toggle('taidetud', !!e); q.el.setAttribute('aria-label', R.PESAD[p] + (e ? ': ' + U.esenimi(e) : ': empty')); if (e) q.el.append(h('div.tr-ese.h' + (e.h || 0), { klass: e.tundmatu ? 'tundmatu' : '', style: '--c:' + U.varv(e) + ';position:absolute;inset:0;width:auto;height:auto' }, U.eseEl(e), L.uued.has(e.id) ? h('i.tr-uus') : null)); else if (v === 'kaks') q.el.append(h('div.tr-ese.h0', { style: 'position:absolute;inset:0;opacity:.3' }, U.eseEl(V.relv))); else { const c = U.koopia(U.esePilt(PESAIK[p], '#000000')); c.style.cssText = 'width:62%;height:62%;object-fit:contain;filter:grayscale(1) brightness(.34) contrast(1.1);opacity:.75'; q.el.append(c); } } };
    /* esile: pesad, millega kaupa või valitud eset võrrelda */
    const margi = l => { for (const p in pesad) pesad[p].el.classList.toggle('esile', !!(l && l.includes(p))); };
    return { el, uuenda, mote, margi, pesad };
  };

  /* mida selle esemega teha saab */
  const PANE = { relv: 'Wield', vasak: 'Wield', pea: 'Put on', keha: 'Put on', kasi: 'Put on', jalg: 'Put on', voo: 'Put on', solg: 'Pin on', sorm: 'Put on' }, VOTA = { relv: 'Put down', vasak: 'Put down', pea: 'Take off', keha: 'Take off', kasi: 'Take off', jalg: 'Take off', voo: 'Take off', solg: 'Take off', sorm: 'Take off' }; L.paneSona = e => PANE[String(L.parimPesa(e)).replace(/\d$/, '')] || 'Put on';
  L.eseTeod = (e, pesa) => {
    L.vihikKinni(); const K = m.K, kotis = L.kotis(e), nupud = []; let kaart = null; const kinni = () => kaart && kaart.kinni(); L.uued.delete(e.id);
    if (kotis) {
      const pes = L.pesad(e), s = pes.length ? R.loot.sobib(K, e, L.parimPesa(e)) : null; if (s) { const v = L.vordlus(e); if (pes.length > 1 && s.ok && K.varustus[pes[0]] && K.varustus[pes[1]] && pes[0].slice(0, 4) === 'sorm') { const hin = pes.map(p => { const q = L.vordlus(e, p); return q && q.parem ? q.hin : 0; }), i = hin[0] >= hin[1] ? 0 : 1; ['Left finger', 'Right finger'].forEach((t, k) => nupud.push(L.nupp(t, () => { kinni(); L.selga(e, pes[k]); }, { pea: k === i && hin[k] > 0 ? 1 : 0, kindel: 1, heli: null }))); } else nupud.push(L.nupp(L.paneSona(e), () => { kinni(); L.selga(e); }, { pea: v && v.parem ? 1 : 0, keelatud: s.ok ? null : s.miks, kindel: 1, heli: null })); }
      if (R.loot.lukk) nupud.push(L.nupp(e.lukus ? 'Unlock' : 'Lock', () => { R.loot.lukk(e); if (e.lukus) L.myygiks(e, false); kinni(); L.salvesta(); L.uuendaKott(); }, { ikoon: 'lukk', klass: 'vaikne' })); if (L.jupp()) nupud.push(L.nupp(L.onMyyk(e) ? 'Don’t sell' : 'Jupp sells it', () => { kinni(); L.myygiks(e); }, { ikoon: 'taaler', klass: 'vaikne', keelatud: e.lukus ? 'A locked item is not sold.' : null })); if (m.S && m.S.koos && m.S.teised.length) nupud.push(L.nupp('Drop for a friend', () => { kinni(); L.viska(e); }, { ikoon: 'kott', klass: 'vaikne', keelatud: e.lukus ? 'This item is locked.' : null, kindel: 1, heli: null })); else nupud.push(L.nupp('Drop', () => { kinni(); L.kysi('Drop it?', U.esenimi(e) + ' stays here on the ground. If you leave this place, it is gone.', 'Drop', () => L.viska(e), { oht: 1 }); }, { ikoon: 'prygi', oht: 1, klass: 'vaikne', kindel: 1, heli: null }));
    } else if (pesa) nupud.push(L.nupp(VOTA[String(pesa).replace(/\d$/, '')] || 'Take off', () => { kinni(); L.maha(pesa); }, { kindel: 1, heli: null }));
    L.valitud = e; L.uuendaKott(); kaart = L.naitaEset(e, nupud, { sulgus: () => { L.valitud = null; L.uuendaKott(); } });
  };
  L.jupp = () => { const K = m.K, l = K && K.edu && K.edu.lipud; return !!(l && (l.jupp || l.jupp_kaasas || l.kratt)) || !!(m.S && m.S.olendid && m.S.olendid.some(o => o.t === 'jupp')); };

  /* ---------- Paneel „Kott" ---------- */
  const raha = L.rahaEl = () => { const e = h('span.tr-raha', U.ik('taaler'), h('span.tr-num')); e.uuenda = () => { e.lastChild.textContent = U.arv(m.K.taaler); }; e.uuenda(); return e; };
  /* Koha aken (pood, sepikoda, aidakast): vasakul (telefonis ülal) koha enda asi, paremal alati sinu pool: mis on seljas ja kott.
     o: { nimi, jalus, kott: L.kotiruudud'e valikud, seljas: 0 (kantavate rida ei ole) | { klops(e, pesa) }, yla(el, laius, kõrgus, kahes): koha osa, uuenda(), riba(): väikesed nupud pealkirja „Kotis“ kõrval,
         vahim: koha osa vähim laius, uMax: ruudu suurim mõõt (arv või funktsioon kõrgusest), tahab: koha osa vähim kõrgus püstises telefonis (vaikimisi 176), varu: 1 = tooraine koti all, kui mahub, paar: 1 = mõlemad pooled ühelaiused ja keskel } */
  L.kottvaade = (O, o) => {
    if (!o.kott.hover) o.kott.hover = e => { if (N) N.margi(e ? L.pesad(e) : null); };      // hiir esemel: pesa, kuhu see läheks
    LO.sihid.length = 0; const r = L.rahaEl(), F = L.raam(O, { nimi: o.nimi, pais: r, kinni: 1, klass: 'kohavaade', jalus: o.jalus }), keha = h('div.tr-koht2'), yla = h('div.tr-kohaosa'), g = L.kotiruudud(o.kott), riba = h('div.tr-kottriba'), N = o.seljas === 0 ? null : L.nukk({ riba: 1, klops: o.seljas && o.seljas.klops, parem: o.seljas && o.seljas.parem }), pais1 = N ? h('h4.tr-pealk', 'Worn') : null, pais2 = h('h4.tr-pealk.nuppudega', h('span', 'In the bag'), riba), varu = o.varu && L.toorained ? h('div.tr-minaall') : null, all = h('div.tr-minuosa', pais1, N ? N.el : null, pais2, g.el, varu); keha.append(yla, all); F.sisu.append(keha);
    const mote = () => {
      const s = getComputedStyle(F.sisu), W = F.sisu.offsetWidth - parseFloat(s.paddingLeft) - parseFloat(s.paddingRight), Hh = F.sisu.clientHeight - parseFloat(s.paddingTop) - parseFloat(s.paddingBottom), kahes = L.lai ? W >= 660 : L.madal || (W >= 560 && W > Hh * 1.1), vahe = L.lai ? 32 : 16, pr = L.puude ? 44 : 34, rida = L.puude ? 44 : 40, um = typeof o.uMax === 'function' ? o.uMax(Hh, W) : o.uMax || 56, ridu = N ? 7 : 6;
      const arvuta = (silt, v) => { const muu = (N ? (silt ? (o.paar && kahes ? pr + 6 : 26) : 0) + 10 : 0) + pr + 6 + v; let u = kahes ? Math.min(L.lai ? um : 46, Math.floor(o.paar ? (W - vahe) / 20 : (W - Math.min(o.vahim || 330, L.lai ? W : W / 2) - vahe) / 10), Math.floor((Hh - muu) / ridu)) : Math.min(L.lai ? um : 46, Math.floor(W / 10)); if (N && (Hh - muu - 6 * u < rida)) u = Math.floor((Hh - muu - rida) / 6); if (!kahes) { const tahab = L.lai ? 290 : o.tahab || 176; if (Hh - muu - (N ? Math.max(rida, u) : 0) - 6 * u - 10 < tahab) u = Math.max(27, Math.floor((Hh - muu - (N ? rida : 0) - 10 - tahab) / 6)); } return [u, muu]; };
      const silt = N && (kahes ? Hh > 380 : Hh > 520); let [u, muu] = arvuta(silt, 0), v = 0; if (varu && kahes && Hh - muu - (N ? Math.max(rida, u) : 0) - 6 * u >= 68) { v = 68; muu += v; } const w1 = !kahes ? W : o.paar ? 10 * u : W - 10 * u - vahe; let nh = N ? Math.max(rida, u) : 0; if (N) { const vaba = Hh - muu - 6 * u - 4, kaks = 2 * Math.min(84, (10 * u - 16) / 5) + 4; if (kahes && L.lai && vaba >= kaks) nh = o.paar && !v ? Math.min(vaba, 240) : kaks; }
      L.kottU = u; keha.className = 'tr-koht2 ' + (kahes ? 'kahes' : 'pysti') + (o.paar ? ' paar' : ''); if (pais1) pais1.hidden = !silt; if (varu) varu.hidden = !v; for (const z of [keha, L.juur]) z.style.setProperty('--u', u + 'px'); keha.style.setProperty('--w1', w1 + 'px'); keha.style.setProperty('--pr', pr + 'px'); const nk = N ? N.mote(10 * u, nh) : 0, h1 = kahes ? Hh : Math.max(0, Hh - muu - nk - 6 * u - 10); keha.style.setProperty('--h1', h1 + 'px'); if (o.yla) o.yla(yla, w1, h1, kahes); g.uuenda();
    };
    const uuenda = () => { r.uuenda(); if (o.uuenda) o.uuenda(); if (N) N.uuenda(); g.uuenda(); if (varu) U.tyhjenda(varu).append(L.toorained(null, 1)); U.tyhjenda(riba); const q = o.riba ? o.riba() : null; riba.append(...[].concat(q || []).filter(Boolean)); pais2.classList.toggle('kahega', riba.querySelectorAll('.tr-nupp:not(.tr-ruut)').length > 1); if (selEl && !selEl.isConnected) L.seletusKinni(); };
    O.uuenda = O.valmis = () => { mote(); uuenda(); }; L.uuendaKott = () => { if (L.paneel() === O) uuenda(); }; const mj = () => { if (L.paneel() === O) O.uuenda(); }; L.mootjad.push(mj); O.tyhista.push(() => { L.mootjad.splice(L.mootjad.indexOf(mj), 1); LO.sihid.length = 0; lahti(); L.vihikKinni(); L.seletusKinni(); L.uuendaKott = () => {}; L.valitud = null; }); return { F, g, N, riba, mote, uuenda };
  };
  L.uuendaKott = () => {};
  const korrasta = kirjaga => L.nupp(kirjaga === 0 || kirjaga === false ? '' : 'Sort', () => { if (R.loot.korrasta(m.K) === false) L.teade('The bag is too full to sort.', { liik: 'ei' }); L.heli('riie'); L.salvesta(); L.uuendaKott(); }, { ikoon: 'korrasta', ruut: kirjaga === 0 || kirjaga === false ? 1 : 0, silt: 'Sort', klass: 'vaikne pisike', heli: null }); L.korrastaNupp = korrasta;
  /* Jupp viib märgitud asjad külla müüa */
  L.saadaJupp = () => { const l = L.myygis(); if (!l.length) return; const f = R.loot.kratt || R.loot.jupp || null; let s = 0, n = 0; for (const e of l) { if (!L.kotis(e) || e.lukus) continue; let r = null; if (R.loot.myy) try { r = R.loot.myy(m.K, e, m.profiil); } catch (er) { U.viga(er); } if (r && r.ok !== false) { s += r.hind || 0; n++; } } m.K.edu.myyk = m.K.edu.myyk.filter(id => m.K.kott.some(q => q.e.id === id)); if (n) { L.heli('taaler'); L.teade('Jupp sold ' + U.mitu(n, 'item', 'items') + ': +' + U.taalrit(s), { ikoon: 'taaler', varv: '#e2b44c' }); L.on_kulu && L.on_kulu(); } L.salvesta(); L.uuendaKott(); };
  L.muugihind = e => { if (R.loot.muugihind) return R.loot.muugihind(e, m.K); return R.loot.vaartus ? R.loot.vaartus(e) : e.hind || 0; };

  /* ---------- Seletus: väike kaart arvu juures. Hiirega tuleb peale minnes, sõrmega puudutades; ükski rida selle pärast ei nihku. Telefonis esimene koputus ainult sulgeb ta: tema all võib olla nupp, mis maksab ----------
     L.seletus(element, () => [pealkiri, tekst]) */
  let sel = null, selEl = null; L.seletusKinni = () => { if (sel) sel.remove(); sel = selEl = null; };
  const naitaSeletust = (el, f) => {
    L.seletusKinni(); const [n, t] = f() || []; if (!t || !el.isConnected) return; selEl = el; L.juur.addEventListener('pointerdown', e => { if (!selEl || selEl.contains(e.target)) return; L.seletusKinni(); if (L.puude) L.lukusta(400); }, { capture: true, once: true }); sel = h('div.tr-seletus', { role: 'tooltip' }, n ? h('b', n) : null, h('span', t)); L.kiht.kaardid.append(sel);
    const r = L.rk(el), w = sel.offsetWidth, hh = sel.offsetHeight, yla = r.top - hh - 6; sel.style.left = Math.round(piira(r.width < w ? r.left + r.width / 2 - w / 2 : r.left, 8, Math.max(8, L.W - w - 8))) + 'px'; sel.style.top = Math.round(yla >= 6 ? yla : Math.min(L.H - hh - 6, r.bottom + 6)) + 'px';
  };
  L.seletus = (el, f) => {
    el.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse' && !L.kaardid.length && !LO.on) naitaSeletust(el, f); }); el.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse' && selEl === el) L.seletusKinni(); });
    el.addEventListener('click', L.klops(() => { if (!L.puude) return; if (selEl === el) { L.seletusKinni(); return; } L.heli('klops'); naitaSeletust(el, f); })); el.addEventListener('focus', () => { if (!L.puude && el.matches(':focus-visible')) naitaSeletust(el, f); }); el.addEventListener('blur', () => { if (selEl === el) L.seletusKinni(); }); return el;
  };

  /* loendi alumine serv hajub, kuni allpool on veel midagi */
  L.hajuta = el => { const f = () => el.classList.toggle('hajub', el.scrollHeight - el.scrollTop - el.clientHeight > 8 && /auto|scroll/.test(getComputedStyle(el).overflowY)); el.addEventListener('scroll', f, { passive: true }); return f; };

  /* ---------- Kott ja kangelase leht on üks vaade ----------
     Vasak pool (püstises telefonis ülemine) on mõlemas aknas täpselt sama: nimi, kangelane oma varustusega ja neli peamist arvu. Paremal (all) vahetub ruudustik või arvud.
     Kuju: 'lai' = arvuti, tahvel rõhtsalt ja väiksem aken, 'kylg' = telefon külili, 'pysti' = telefon ja tahvel püsti.
     o: { parem: elemendid, keri: 1 = püsti keritakse terve leht, jalus, mote(mõõdud), uuenda(A, mõõdud) }. Tagastab { F, N, keha, uuenda, m } */
  const NELI = [['dps', 'Damage/s'], ['elu', 'Life'], ['kaitse', 'Armour'], ['vagi', 'Power']];
  L.minavaade = (O, o) => {
    LO.sihid.length = 0; const r = L.rahaEl(), F = L.raam(O, { pais: r, kinni: 1, klass: 'minavaade', jalus: o.jalus }), no = {}, N = L.nukk(no), nimi = h('div.tr-minanimi'), neli = h('div.tr-neli'), kuju0 = h('div.tr-minakuju', N.el), keha = h('div.tr-mina', h('div.tr-minavasak', nimi, kuju0, neli), h('div.tr-minaparem', o.parem)), enne = {}, muut = {}, M = {}; let lava = null; F.sisu.append(keha);
    /* varustust vahetades vilgub muutunud arv roheliselt või punaselt */
    const arv = (A, k) => { const v = A[k], t = performance.now(); if (enne[k] !== undefined && Math.abs(v - enne[k]) > .05) muut[k] = { yles: v > enne[k], t }; enne[k] = v; const q = muut[k] && t - muut[k].t < 1500 ? muut[k] : null; return h('b.tr-num', { klass: q ? (q.yles ? 'tr-tous' : 'tr-langus') : '' }, U.arv(v, k === 'dps' && v < 100 ? 1 : 0)); };
    const lahtrid = NELI.map(([k, n]) => { const el = h('button', { 'data-arv': k }, h('b'), h('span', n)); L.seletus(el, () => { const A = L.A(), l = R.reeglid && R.reeglid.leht && A ? R.reeglid.leht(m.K, A).flatMap(g => g.read) : [], q = l.find(z => z.voti === k); return q ? [q.n, q.selgitus] : null; }); neli.append(el); return [k, el]; });
    const mote = () => {
      const s = getComputedStyle(F.sisu), W = F.sisu.offsetWidth - parseFloat(s.paddingLeft) - parseFloat(s.paddingRight), H = F.sisu.clientHeight - parseFloat(s.paddingTop) - parseFloat(s.paddingBottom), pr = L.puude ? 44 : 34; let u, w1, h1; const kuju = W > H * 1.2 && (L.lai || (W >= 600 && H >= 380)) ? 'lai' : !L.lai && (W >= 560 || L.madal) && W > H ? 'kylg' : 'pysti', vahe = kuju !== 'lai' ? 16 : W < 900 ? 24 : 32;
      if (kuju === 'lai') { h1 = H - pr - 10 - 70; u = Math.floor(Math.min(76, h1 / 6, (W - vahe - Math.max(300, Math.min(394, W * .34))) / 10)); w1 = W - vahe - 10 * u; } else if (kuju === 'kylg') { u = Math.floor(Math.min(46, (H - pr - 8) / 6, (W - 16 - Math.min(250, W * .46)) / 10)); w1 = Math.min(400, W - 16 - 10 * u); h1 = H - 58; } else { const tahab = L.lai ? 308 : 128, muu = 58 + 8 + pr + 6; u = Math.min(L.lai ? 60 : 46, Math.floor(W / 10)); if (H - 6 * u - muu < tahab) u = Math.max(27, Math.floor((H - muu - tahab) / 6)); w1 = L.lai ? Math.min(W, 480) : W; h1 = Math.min(L.lai ? 480 : 340, H - 6 * u - muu); }
      if ((L.lai || kuju === 'lai') && !lava) { lava = L.kujulava(O); N.el.prepend(lava.el); } no.lava = (L.lai || kuju === 'lai') && !!lava; Object.assign(M, { kuju, u, w1, h1, W, H, w2: kuju === 'pysti' ? W : W - w1 - vahe }); L.kottU = u; keha.className = 'tr-mina ' + kuju + (o.keri ? ' keri' : ''); F.sisu.classList.toggle('kinni', !(o.keri && kuju === 'pysti')); for (const z of [keha, L.juur]) z.style.setProperty('--u', u + 'px'); for (const [k, v] of [['w1', w1], ['h1', h1], ['pr', pr], ['vahe', vahe]]) keha.style.setProperty('--' + k, v + 'px'); const ho = N.mote(w1, h1); if (lava) lava.mote(no.lava && ho >= 280 ? w1 : 0, no.lava && ho >= 280 ? ho : 0); if (o.mote) o.mote(M);
    };
    const uuenda = () => {
      const K = m.K, A = L.A(), C = R.reeglid && R.reeglid.KLASS && R.reeglid.KLASS[K.klass]; r.uuenda(); N.uuenda(); if (lava) lava.pane(); if (!A) return;
      U.tyhjenda(nimi).append(h('h3', K.nimi || '———'), h('span', '' + (C ? C.n : R.KLASSID[K.klass]) + ', level ' + K.tase + (K.karm ? ', one life' : ''))); for (const [k, el] of lahtrid) el.firstChild.replaceWith(arv(A, k)); if (o.uuenda) o.uuenda(A, M); if (selEl && !selEl.isConnected) L.seletusKinni();
    };
    F.sisu.addEventListener('scroll', L.seletusKinni, { passive: true });
    O.uuenda = O.valmis = () => { mote(); uuenda(); }; L.uuendaKott = () => { if (L.paneel() === O) uuenda(); }; const mj = () => { if (L.paneel() === O) O.uuenda(); }; L.mootjad.push(mj); O.tyhista.push(() => { L.mootjad.splice(L.mootjad.indexOf(mj), 1); LO.sihid.length = 0; lahti(); L.vihikKinni(); L.seletusKinni(); L.uuendaKott = () => {}; L.valitud = null; }); return { F, N, keha, uuenda, m: M };
  };

  L.paneelid.kott = { nimi: 'Bag', ikoon: 'kott', klahv: 'I', vaht: 1, tee(O) {
    const ylal = h('div.tr-minapais'), all = h('div.tr-minaall'); let g = null; const V = L.minavaade(O, { parem: [ylal, h('div.tr-minaruudud'), all], jalus: [['Click', 'look at an item'], ['Right-click', 'wear it'], ['Drag', 'move it or drop it']], mote() { if (g) g.uuenda(); },
      uuenda(A, M) {
        g.uuenda(); const K = m.K, l = L.myygis(), s = l.reduce((a, e) => a + L.muugihind(e), 0), lai = M.kuju === 'lai', vaba = 60 - K.kott.reduce((a, q) => { const [w, hh] = U.suurus(q.e); return a + w * hh; }, 0);
        const jupp = L.jupp() ? L.nupp(l.length ? 'Send Jupp' : lai ? 'Jupp' : '', () => { if (!l.length) { L.teade('First mark in the bag what Jupp should sell: tap an item.', { kestus: 3600 }); return; } L.saadaJupp(); }, { ikoon: 'taaler', ruut: l.length || lai ? 0 : 1, silt: 'Jupp', klass: 'pisike' + (l.length ? '' : ' vaikne'), pea: l.length ? 1 : 0, lisa: l.length ? U.mitu(l.length, 'item', 'items') + ', ' + U.arv(s) : '', kindel: 1, heli: null }) : null;
        U.tyhjenda(ylal).append(...[lai ? h('span.tr-vabaruum', { klass: vaba < 7 ? 'napib' : '' }, 'Free: ', h('b.tr-num', vaba), vaba === 1 ? ' cell' : ' cells') : l.length && jupp ? null : L.toorained(), h('i.tr-venib'), jupp, korrasta(lai)].filter(Boolean)); U.tyhjenda(all); if (lai) all.append(L.toorained(null, 1));
      } });
    g = L.kotiruudud({ hover: e => V.N.margi(e ? L.pesad(e) : null) }); V.keha.querySelector('.tr-minaruudud').append(g.el); if (O.andmed.ese) { const f = O.valmis; O.valmis = () => { f(); setTimeout(() => { if (L.paneel() === O && L.kotis(O.andmed.ese)) L.eseTeod(O.andmed.ese); }, 60); }; } return V.F.el; } };

  /* ---------- Aidakast: kõigi kangelaste ühine ---------- */
  L.paneelid.aidakast = { nimi: 'Stash', ikoon: 'kirst', tee(O) {
    const P = m.profiil; if (!Array.isArray(P.aidakast)) P.aidakast = []; if (P.ootel && P.ootel.length) { if (R.loot.ootelt(P)) L.salvesta(); const n = P.ootel.length; if (n) L.teade('The stash is full: ' + (n === 1 ? 'one item is waiting' : n + ' items are waiting') + ' until you make room.', { kestus: 5000 }); } let leht = 0; const o = { list: () => P.aidakast, W: 10, H: 6, nimi: 'aidakast', y0: () => (g.koik ? 0 : leht * 6), tosta: (e, x, y) => R.loot.tostaAidas(P, e, x, y), klops: e => teod(e), parem: e => valja(e), vastu(e, allikas, x, y) { if (allikas.pesa) { const r = R.loot.votaMaha(m.K, allikas.pesa); if (!r.ok) { L.heli('ei'); L.teade(r.miks, { liik: 'ei' }); return; } L.muutus(); } sisse(e, x, y); } }, g = L.ruudustik(o), tyhi = h('p.tr-tyhi.tr-kasttyhi', 'All your heroes share this stash. Put in what waits for the right hand.'), lehed = h('h4.tr-kastipais');
    const sisse = (e, x, y) => { let r = R.loot.aita(P, m.K, e, x, y, leht); if (!r.ok && x !== undefined) r = R.loot.aita(P, m.K, e, undefined, undefined, leht); if (!r.ok) { L.heli('ei'); L.teade(r.miks, { liik: 'ei' }); } else { L.eseheli(e); if (!g.koik) leht = P.aidakast.find(q => q.e === e).y < 6 ? 0 : 1; } L.salvesta(); L.uuendaKott(); }, valja = e => { const r = R.loot.aidast(P, m.K, e); if (!r.ok) { L.heli('ei'); L.teade(r.miks, { liik: 'ei' }); } else L.eseheli(e); L.salvesta(); L.uuendaKott(); };
    const teod = e => { let k = null; k = L.naitaEset(e, [L.nupp('Take to bag', () => { k.kinni(); valja(e); }, { pea: 1, kindel: 1, heli: null })]); };
    /* arvutis on kogu kast korraga näha (10 × 12), telefonis kaks riiulit sakkidega; ruut on mõlemal pool ühesuurune, et lohistada oleks kindel */
    const V = L.kottvaade(O, { paar: 1, uMax: Hh => Math.min(56, Math.floor((Hh - (L.puude ? 50 : 40)) / 12)), jalus: [['Click', 'look at an item'], ['Right-click', 'send to the other side'], ['Drag', 'put it exactly where you want']], kott: { klops: e => { let k = null; k = L.naitaEset(e, [L.nupp('Put in stash', () => { k.kinni(); sisse(e); }, { pea: 1, kindel: 1, heli: null })]); }, parem: e => sisse(e), valja: null },
      yla(el, w, hh, kahes) { if (!g.el.isConnected) { el.append(lehed, g.el); L.lohista.sihid.push(g.siht); } g.koik = L.lai && kahes; const pr = L.puude ? 50 : 40, u = Math.min(L.kottU, Math.floor(w / 10), Math.floor((hh - pr) / (g.koik ? 12 : 6))); o.H = g.koik ? 12 : 6; g.el.style.setProperty('--u', u + 'px'); g.el.style.setProperty('--cy', o.H); lehed.style.width = 10 * u + 'px'; },
      uuenda() { g.uuenda(); if (P.aidakast.length) tyhi.remove(); else g.el.append(tyhi); const nupp = L.nupp('', () => { R.loot.korrastaAit(P); if (!P.aidakast.some(q => q.y + U.suurus(q.e)[1] > leht * 6)) leht = 0; L.heli('riie'); L.salvesta(); L.uuendaKott(); }, { ikoon: 'korrasta', ruut: 1, silt: 'Sort stash', klass: 'vaikne pisike', heli: null }); U.tyhjenda(lehed); lehed.className = g.koik ? 'tr-kastipais tr-pealk nuppudega' : 'tr-kastipais tr-harud'; if (g.koik) lehed.append('In the stash', h('div.tr-kottriba', nupp)); else lehed.append(...[0, 1].map(i => h('button', { role: 'tab', 'aria-selected': String(leht === i), onclick: L.klops(() => { leht = i; L.heli('klops'); L.uuendaKott(); }) }, ['Upper shelf', 'Lower shelf'][i])), nupp); }, riba: () => [korrasta(false)] });
    return V.F.el; } };
};
if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(typeof window !== 'undefined' ? window : globalThis);
