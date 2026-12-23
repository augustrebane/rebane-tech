'use strict';
/* Taevaraud, liides: kott, varustusnukk, aidakast ja lohistamine. Reeglid (mis kuhu mahub, mis kellele sobib) on R.loot'is. */
(function (G) {
const R = G.RPG = G.RPG || {}, U = R.liides = R.liides || {}; U.osad = U.osad || {};
const piira = (v, a, b) => (v < a ? a : v > b ? b : v), H = Math.hypot;
const PESAIK = { pea: 'pea', keha: 'ryy', kasi: 'kindad', jalg: 'saapad', voo: 'voo', solg: 'solg', sorm1: 'sormus', sorm2: 'sormus', relv: 'mook', vasak: 'kilp' };

U.osad.kott = L => {
  const h = U.h, m = L.m;

  /* ---------- Lohistamine: allikas annab eseme, sihid (nimekiri) võtavad vastu ---------- */
  const LO = L.lohista = { on: null, sihid: [] };
  const lahti = () => { const q = LO.on; if (!q) return; LO.on = null; if (q.el) q.el.remove(); for (const s of LO.sihid) if (s.kustu) s.kustu(); if (q.algEl) q.algEl.style.opacity = ''; };
  L.lohistaKatki = lahti;
  /* e: ese, el: tema pilt kohas, ev: pointer-sündmus, o: { allikas, klops(e, el), parem(e) } */
  L.haara = (e, el, ev, o) => {
    if (LO.on) return; ev.preventDefault(); const [x0, y0] = L.px(ev), puude = ev.pointerType !== 'mouse', juur = ev.currentTarget, id = ev.pointerId, q = LO.on = { e, algEl: el, allikas: o.allikas, el: null }; try { juur.setPointerCapture(id); } catch (er) { /* ei sega */ }
    const alga = () => { L.vihikKinni(); const [w, hh] = U.suurus(e), u = o.u || 36; q.u = u; q.w = w; q.h = hh; q.el = h('div.tr-ese.lendab.h' + (e.h || 0), { style: '--c:' + U.varv(e) + ';--u:' + u + 'px;width:' + w * u + 'px;height:' + hh * u + 'px' }, U.eseEl(e)); L.kiht.kaardid.append(q.el); if (el) el.style.opacity = '.25'; L.heli('klops'); };
    const liigu = v => { const [cx, vy] = L.px(v), cy = vy - (puude ? 40 + q.h * q.u * .25 : 0); q.el.style.transform = 'translate(' + (cx - q.w * q.u / 2) + 'px,' + (cy - q.h * q.u / 2) + 'px)'; q.cx = cx; q.cy = cy; let on = null; for (const s of LO.sihid) { const r = s.el.isConnected && L.rk(s.el); const sees = r && r.width && q.cx >= r.left - 6 && q.cx <= r.right + 6 && q.cy >= r.top - 6 && q.cy <= r.bottom + 6; if (sees && !on) { on = s; s.yle(e, q.cx - r.left, q.cy - r.top, q); } else if (s.kustu) s.kustu(); } q.siht = on; };
    const mv = v => { if (v.pointerId !== id || LO.on !== q) return; if (!q.el) { const [vx, vy] = L.px(v); if (H(vx - x0, vy - y0) < (puude ? 9 : 5)) return; alga(); } liigu(v); };
    const up = v => { if (v.pointerId !== id) return; for (const [k, f] of [['pointermove', mv], ['pointerup', up], ['pointercancel', up], ['lostpointercapture', kadus]]) juur.removeEventListener(k, f); if (LO.on !== q) return; const katki = v.type === 'pointercancel'; if (!q.el) { LO.on = null; if (!katki && o.klops && !L.lukus()) o.klops(e, el); return; } const s = q.siht, r = s && L.rk(s.el); lahti(); if (katki) return; L.lukusta(120); if (s) s.pane(e, q.cx - r.left, q.cy - r.top, q.allikas, q); else if (o.valja) { const p = L.paneel() && L.paneel().el, b = p && L.rk(p); if (b && (q.cx < b.left - 8 || q.cx > b.right + 8 || q.cy < b.top - 8 || q.cy > b.bottom + 8)) o.valja(e); } };
    const kadus = v => { if (v.pointerId === id && LO.on === q) { v = { pointerId: id, type: 'pointercancel' }; up(v); } };
    juur.addEventListener('pointermove', mv); juur.addEventListener('pointerup', up); juur.addEventListener('pointercancel', up); juur.addEventListener('lostpointercapture', kadus);
  };

  /* ---------- Ruudustik (kott või aidakast). o: { list(), W, H, y0 (nähtava osa algus), tosta(e, x, y), klops(e), parem(e), nimi, valja(e), vastu(e, allikas, x, y) } ---------- */
  L.ruudustik = o => {
    const el = h('div.tr-ruudud', { style: '--cx:' + o.W + ';--cy:' + o.H }), koht = h('div.tr-koht', { hidden: true }); let u = 36, elemendid = new Map(), hovE = null; o.el = el;
    const mote = () => { u = parseFloat(getComputedStyle(el).getPropertyValue('--u')) || el.offsetWidth / o.W || 36; return u; };
    const y0 = () => (o.y0 ? o.y0() : 0);
    const uuenda = () => {
      const list = o.list(), K = m.K, on = new Set(); mote(); if (!koht.isConnected) el.append(koht); for (const q of list) { if (!q || !q.e || q.y < y0() || q.y >= y0() + o.H) continue; on.add(q.e.id); const [w, hh] = U.suurus(q.e), v = q.x + '|' + (q.y - y0()) + '|' + (q.e.tundmatu || 0) + '|' + (q.e.lukus || 0) + '|' + (L.onMyyk(q.e) ? 1 : 0) + '|' + (L.uued.has(q.e.id) ? 1 : 0) + '|' + (q.e.h) + '|' + (L.valitud === q.e ? 1 : 0) + '|' + u + '|' + (K ? K.tase : 0); let z = elemendid.get(q.e.id); if (z && z.v === v && z.e === q.e) continue; if (z) z.el.remove();
        const eik = R.loot && R.loot.sobib && L.pesad(q.e).length && K && !R.loot.sobib(K, q.e, L.pesad(q.e)[0]).ok, E = h('div.tr-ese.h' + (q.e.h || 0), { klass: (q.e.tundmatu ? 'tundmatu ' : '') + (eik ? 'eikolba ' : '') + (L.valitud === q.e ? 'valitud' : ''), 'data-id': q.e.id, style: '--c:' + U.varv(q.e) + ';--u:' + u + 'px;width:' + w * u + 'px;height:' + hh * u + 'px;transform:translate(' + q.x * u + 'px,' + (q.y - y0()) * u + 'px)' }, U.eseEl(q.e), L.onMyyk(q.e) ? U.ik('taaler', 'tr-myyk') : q.e.lukus ? U.ik('lukk', 'tr-myyk') : null, L.uued.has(q.e.id) ? h('i.tr-uus') : null); el.append(E); elemendid.set(q.e.id, { el: E, v, e: q.e, x: q.x, y: q.y - y0(), w, h: hh }); }
      for (const [id, z] of elemendid) if (!on.has(id)) { z.el.remove(); elemendid.delete(id); }
    };
    /* ese punkti all; kui otse all ei ole, siis lähim kuni 22 px kaugusel (väike ese on nii ikka 44 px lai) */
    const leia = ev => { const r = L.rk(el), [px, py] = L.px(ev), x = px - r.left, y = py - r.top, varu = Math.max(0, 22 - u / 2); let b = null, bd = 1e9; for (const z of elemendid.values()) { const dx = Math.max(0, z.x * u - x, x - (z.x + z.w) * u), dy = Math.max(0, z.y * u - y, y - (z.y + z.h) * u), d = H(dx, dy); if (d <= varu && d < bd) { bd = d; b = z; } } return b; };
    el.addEventListener('pointerdown', ev => { if (ev.pointerType !== 'mouse') L.tyyp(true); const z = leia(ev); if (!z) return; if (L.uued.delete(z.e.id)) { const t = z.el.querySelector('.tr-uus'); if (t) t.remove(); } if (ev.button === 2) { ev.preventDefault(); if (o.parem && !L.lukus()) { L.vihikKinni(); L.lukusta(220); o.parem(z.e); } return; } if (ev.button) return; L.haara(z.e, z.el, ev, { allikas: o, u, klops: o.klops, valja: o.valja }); });
    el.addEventListener('pointermove', ev => { if (ev.pointerType !== 'mouse' || LO.on || L.kaardid.length) return; const z = leia(ev); if (z !== hovE) { hovE = z; if (o.hover) o.hover(z ? z.e : null); if (z) { if (L.uued.delete(z.e.id)) { const t = z.el.querySelector('.tr-uus'); if (t) t.remove(); } L.vihik(z.e, z.el, { vordlus: o.vordlus }); } else L.vihikKinni(); } });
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
    o = o || {}; const g = L.ruudustik({ list: () => m.K.kott, W: 10, H: 6, nimi: 'kott', tosta: (e, x, y) => R.loot.tosta(m.K, e, x, y), klops: o.klops || (e => L.eseTeod(e)), parem: o.parem || (e => { if (L.pesad(e).length) L.selga(e); }), valja: o.valja === undefined ? (e => L.viska(e)) : o.valja, vordlus: o.vordlus, hover: o.hover,
      vastu(e, allikas, x, y) { if (allikas.nimi === 'aidakast') { const r = R.loot.aidast(m.profiil, m.K, e, x, y); const q = r && r.ok ? r : R.loot.aidast(m.profiil, m.K, e); if (!q.ok) { L.heli('ei'); L.teade(q.miks, { liik: 'ei' }); } else L.eseheli(e); L.salvesta(); L.uuendaKott(); } else if (allikas.pesa) { const r = R.loot.votaMaha(m.K, allikas.pesa); if (!r.ok) { L.heli('ei'); L.teade(r.miks, { liik: 'ei' }); } else { const t = R.loot.tosta(m.K, e, x, y); if (!t.ok) { /* jääb sinna, kuhu mahtus */ } L.eseheli(e); L.muutus(); } L.uuendaKott(); } else if (allikas.alasi) { allikas.alasi(null); } } });
    LO.sihid.push(g.siht); return g;
  };

  /* ---------- Varustusnukk ---------- */
  L.nukk = o => {
    o = o || {}; const el = h('div.tr-nukk', { klass: o.riba ? 'riba' : '' }), pesad = {}; const TEE = p => { const e0 = h('div.tr-pesa', { 'data-p': p, role: o.riba ? 'gridcell' : 'button', tabindex: '0', 'aria-label': R.PESAD[p] }); el.append(e0); pesad[p] = { el: e0, v: null }; const a = { pesa: p };
      e0.addEventListener('pointerdown', ev => { if (ev.pointerType !== 'mouse') L.tyyp(true); const e = m.K.varustus[p]; if (ev.button === 2) { ev.preventDefault(); if (e && !L.lukus()) { L.vihikKinni(); L.lukusta(220); L.maha(p); } return; } if (ev.button) return; if (!e) { if (o.tyhi) L.klops(() => o.tyhi(p))(); return; } L.haara(e, e0.querySelector('canvas'), ev, { allikas: a, u: L.kottU || 36, klops: () => (o.klops || L.eseTeod)(e, p) }); });
      e0.addEventListener('keydown', ev => { if (ev.key === 'Enter' && m.K.varustus[p]) (o.klops || L.eseTeod)(m.K.varustus[p], p); });
      e0.addEventListener('pointerenter', ev => { if (ev.pointerType === 'mouse' && m.K.varustus[p] && !LO.on && !L.kaardid.length) L.vihik(m.K.varustus[p], e0); }); e0.addEventListener('pointerleave', () => L.vihikKinni());
      LO.sihid.push({ el: e0, yle(e) { const ok = L.pesad(e).includes(p) && R.loot.sobib(m.K, e, p).ok; e0.classList.toggle('sobib', ok); e0.classList.toggle('eisobi', !ok); }, kustu() { e0.classList.remove('sobib', 'eisobi'); }, pane(e, x, y, allikas) { if (allikas.pesa === p) return; if (allikas.nimi === 'aidakast') { const r = R.loot.aidast(m.profiil, m.K, e); if (!r.ok) { L.heli('ei'); L.teade(r.miks, { liik: 'ei' }); return; } } L.selga(e, p); } }); };
    for (const p of ['relv', 'pea', 'solg', 'vasak', 'keha', 'kasi', 'jalg', 'voo', 'sorm1', 'sorm2']) TEE(p);
    /* mõõdud: laius ja kõrgus; väikesel ekraanil 5 × 2 ühesugust ruutu; o.riba: kõik kümme pesa ühes reas koti kohal (pood, sepikoda, aidakast) */
    const mote = (W, Hh) => {
      const S = (p, x, y, w, hh) => { const s = pesad[p].el.style; s.left = Math.round(x) + 'px'; s.top = Math.round(y) + 'px'; s.width = Math.round(w) + 'px'; s.height = Math.round(hh) + 'px'; }; const g = 4;
      if (o.riba) { const a = W / 10; ['relv', 'vasak', 'pea', 'keha', 'kasi', 'jalg', 'voo', 'solg', 'sorm1', 'sorm2'].forEach((p, i) => S(p, i * a + 1, 0, a - 2, a)); el.style.width = W + 'px'; el.style.height = a + 'px'; return a; }
      if (Hh < 206 || W < 260) { const a = Math.min(64, (W - 4 * g) / 5, (Hh - g) / 2), x0 = (W - 5 * a - 4 * g) / 2; ['relv', 'vasak', 'pea', 'keha', 'kasi', 'jalg', 'voo', 'solg', 'sorm1', 'sorm2'].forEach((p, i) => S(p, x0 + (i % 5) * (a + g), Math.floor(i / 5) * (a + g), a, a)); el.style.width = W + 'px'; el.style.height = 2 * a + g + 'px'; return 2 * a + g; }
      const n = Math.min(56, (Hh - 2 * g) / 6, (W - 2 * 44 - 4 * g) / 6), a = 2 * n, b = Math.max(44, n), X = [0, a + g, a + b + 2 * g, 2 * a + b + 3 * g, 2 * a + 2 * b + 4 * g], w = X[4] + a, ho = 6 * n + 2 * g, x0 = (W - w) / 2;
      S('relv', x0 + X[0], 0, a, 3.9 * n); S('kasi', x0 + X[0], 3.9 * n + g, a, ho - 3.9 * n - g); S('pea', x0 + X[2], 0, a, 1.9 * n); S('keha', x0 + X[2], 1.9 * n + g, a, 3 * n); S('voo', x0 + X[2], 4.9 * n + 2 * g, a, ho - 4.9 * n - 2 * g); S('vasak', x0 + X[4], 0, a, 3.9 * n); S('jalg', x0 + X[4], 3.9 * n + g, a, ho - 3.9 * n - g); S('solg', x0 + X[3], 1.9 * n + g, b, b); S('sorm1', x0 + X[1], ho - b, b, b); S('sorm2', x0 + X[3], ho - b, b, b); el.style.width = W + 'px'; el.style.height = ho + 'px'; return ho;
    };
    const uuenda = () => { const V = m.K.varustus, kaks = V.relv && R.loot && R.loot.kaheKae && R.loot.kaheKae(V.relv); for (const p in pesad) { const q = pesad[p], e = V[p], v = e ? e.id + '|' + (e.tundmatu || 0) + '|' + e.h + '|' + (L.uued.has(e.id) ? 1 : 0) : p === 'vasak' && kaks ? 'kaks' : ''; if (q.v === v) continue; q.v = v; U.tyhjenda(q.el); q.el.classList.toggle('taidetud', !!e); q.el.setAttribute('aria-label', R.PESAD[p] + (e ? ': ' + U.esenimi(e) : ': tühi')); if (e) q.el.append(h('div.tr-ese.h' + (e.h || 0), { klass: e.tundmatu ? 'tundmatu' : '', style: '--c:' + U.varv(e) + ';position:absolute;inset:0;width:auto;height:auto' }, U.eseEl(e), L.uued.has(e.id) ? h('i.tr-uus') : null)); else if (v === 'kaks') q.el.append(h('div.tr-ese.h0', { style: 'position:absolute;inset:0;opacity:.3' }, U.eseEl(V.relv))); else { const c = U.koopia(U.esePilt(PESAIK[p], '#000000')); c.style.cssText = 'width:62%;height:62%;object-fit:contain;filter:grayscale(1) brightness(.34) contrast(1.1);opacity:.75'; q.el.append(c); } } };
    /* esile: pesad, millega kaupa või valitud eset võrrelda */
    const margi = l => { for (const p in pesad) pesad[p].el.classList.toggle('esile', !!(l && l.includes(p))); };
    return { el, uuenda, mote, margi, pesad };
  };

  /* mida selle esemega teha saab */
  const PANE = { relv: 'Võta kätte', vasak: 'Võta kätte', pea: 'Pane pähe', keha: 'Pane selga', kasi: 'Pane kätte', jalg: 'Pane jalga', voo: 'Pane vööle', solg: 'Pane rinda', sorm: 'Pane sõrme' }, VOTA = { relv: 'Pane käest', vasak: 'Pane käest', pea: 'Võta peast', keha: 'Võta seljast', kasi: 'Võta käest', jalg: 'Võta jalast', voo: 'Võta vöölt', solg: 'Võta rinnast', sorm: 'Võta sõrmest' }; L.paneSona = e => PANE[String(L.parimPesa(e)).replace(/\d$/, '')] || 'Pane selga';
  L.eseTeod = (e, pesa) => {
    L.vihikKinni(); const K = m.K, kotis = L.kotis(e), nupud = []; let kaart = null; const kinni = () => kaart && kaart.kinni(); L.uued.delete(e.id);
    if (kotis) {
      const pes = L.pesad(e), s = pes.length ? R.loot.sobib(K, e, L.parimPesa(e)) : null; if (s) { const v = L.vordlus(e); if (pes.length > 1 && s.ok && K.varustus[pes[0]] && K.varustus[pes[1]] && pes[0].slice(0, 4) === 'sorm') { nupud.push(L.nupp('Vasak sõrm', () => { kinni(); L.selga(e, pes[0]); }, { pea: 1, kindel: 1, heli: null }), L.nupp('Parem sõrm', () => { kinni(); L.selga(e, pes[1]); }, { pea: 1, kindel: 1, heli: null })); } else nupud.push(L.nupp(L.paneSona(e), () => { kinni(); L.selga(e); }, { pea: v && v.parem ? 1 : 0, keelatud: s.ok ? null : s.miks, kindel: 1, heli: null })); }
      if (R.loot.lukk) nupud.push(L.nupp(e.lukus ? 'Luku alt välja' : 'Lukusta', () => { R.loot.lukk(e); if (e.lukus) L.myygiks(e, false); kinni(); L.salvesta(); L.uuendaKott(); }, { ikoon: 'lukk' })); if (L.jupp()) nupud.push(L.nupp(L.onMyyk(e) ? 'Ära müü' : 'Jupile müüa', () => { kinni(); L.myygiks(e); }, { ikoon: 'taaler', keelatud: e.lukus ? 'Lukus eset ei müüda.' : null })); nupud.push(L.nupp('Viska maha', () => { if (e.h >= 3) { kinni(); L.kysi('Viska maha?', U.esenimi(e) + ' jääb siia maha. Kui lahkud paigast, on see kadunud.', 'Viska', () => L.viska(e), { oht: 1 }); } else { kinni(); L.viska(e); } }, { ikoon: 'prygi', oht: 1, kindel: 1, heli: null }));
    } else if (pesa) nupud.push(L.nupp(VOTA[String(pesa).replace(/\d$/, '')] || 'Võta seljast', () => { kinni(); L.maha(pesa); }, { kindel: 1, heli: null }));
    L.valitud = e; L.uuendaKott(); kaart = L.naitaEset(e, nupud, { sulgus: () => { L.valitud = null; L.uuendaKott(); } });
  };
  L.jupp = () => { const K = m.K, l = K && K.edu && K.edu.lipud; return !!(l && (l.jupp || l.jupp_kaasas || l.kratt)) || !!(m.S && m.S.olendid && m.S.olendid.some(o => o.t === 'jupp')); };

  /* Lava: kangelane praeguses varustuses (hingab, klõps pöörab). mote(laius, kõrgus); joonistab ise, kuni paneel on lahti */
  L.kujulava = O => {
    const c = document.createElement('canvas'), el = h('button.tr-lava', { title: 'Klõpsa, et pöörata', 'aria-label': 'Sinu kangelane selles varustuses. Klõpsa, et pöörata', onclick: L.klops(() => { suund = (suund + 45) % 360; L.heli('klops'); pane(); }) }, c); let suund = -45, w = 0, hh = 0, t = 0, viga = 0;
    const pane = () => { const M = m.M; if (!w || !M || !M.kuju || !el.isConnected || viga) return; const d = U.dpr(1.5), W = Math.round(w * d), H = Math.round(hh * d); if (c.width !== W || c.height !== H) { c.width = W; c.height = H; } try { el.classList.toggle('tyhi', !M.kuju(R.reeglid.kunst(m.K), c, hh / 92 * d, suund, t)); } catch (e) { viga = 1; U.viga(e); } };
    const kell = setInterval(() => { t += .16; if (!document.hidden) pane(); }, 160); O.tyhista.push(() => clearInterval(kell));
    return { el, pane, mote(a, b) { w = Math.round(a); hh = Math.round(b); el.hidden = hh < 110; if (el.hidden) w = 0; el.style.height = hh + 'px'; pane(); } };
  };

  /* ---------- Paneel „Kott" ---------- */
  const raha = L.rahaEl = () => { const e = h('span.tr-raha', U.ik('taaler'), h('span.tr-num')); e.uuenda = () => { e.lastChild.textContent = U.arv(m.K.taaler); }; e.uuenda(); return e; };
  /* ühine paigutus: üleval (või vasakul) nukk, aidakast või töölaud, all (või paremal) kantavad esemed ja kott. o.seljas: 0 = kantavate rida ei ole (kotis on nukk), { klops(e, pesa) } = oma tegu */
  L.kottvaade = (O, o) => {
    if (!o.kott.hover) o.kott.hover = e => { if (N) N.margi(e ? L.pesad(e) : null); };      // hiir esemel: pesa, kuhu see läheks
    LO.sihid.length = 0; const r = L.rahaEl(), F = L.raam(O, { nimi: o.nimi, pais: r, kinni: 1, style: o.style }), keha = h('div'), yla = h('div'), all = h('div'), g = L.kotiruudud(o.kott), riba = h('div.tr-kottriba'), N = o.seljas === 0 ? null : L.nukk({ riba: 1, klops: o.seljas && o.seljas.klops }), pais1 = N ? h('div.tr-ribapais', 'Seljas') : null, pais2 = N ? h('div.tr-ribapais', 'Kotis') : null; F.sisu.style.padding = L.lai ? '12px 14px' : L.madal ? '6px 8px' : '7px 0'; if (N) all.append(pais1, N.el, pais2); all.append(g.el); if (o.riba) all.append(riba); keha.append(yla, all); F.sisu.append(keha);
    const mote = () => {
      const W = F.sisu.clientWidth - (L.lai ? 28 : L.madal ? 16 : 8), Hh = F.sisu.clientHeight - (L.lai ? 24 : L.madal ? 12 : 14), kahes = L.lai && W >= 760 || L.madal, rh = o.riba ? 48 : 0, ridu = N ? 7 : 6, paiseid = N && (kahes ? Hh > 380 : Hh > 560), lisa = N ? (paiseid ? 2 * 24 : 0) + 8 : 0; let u, w1, h1; if (N) pais1.hidden = pais2.hidden = !paiseid; if (kahes) { u = Math.min(L.lai ? 46 : 38, Math.floor((Hh - rh - 8 - lisa) / ridu), Math.floor((W - (o.vahim || 330) - 20) / 10)); w1 = W - 10 * u - (L.lai ? 24 : 16); h1 = Hh; } else { u = Math.min(46, Math.floor(W / 10)); w1 = W; if (N && Hh - 7 * u - rh - 16 - lisa < 190) u = Math.max(27, Math.floor((Hh - rh - 16 - lisa - 190) / 7)); h1 = Hh - ridu * u - rh - 16 - lisa; }
      L.kottU = u; keha.style.cssText = kahes ? 'display:grid;grid-template-columns:' + w1 + 'px ' + 10 * u + 'px;gap:' + (L.lai ? 24 : 16) + 'px;height:' + Hh + 'px;justify-content:center;align-content:' + (L.lai ? 'start' : 'center') : 'display:flex;flex-direction:column;align-items:center;gap:8px;height:' + Hh + 'px;margin:0 auto;width:' + W + 'px'; for (const z of [keha, L.juur]) z.style.setProperty('--u', u + 'px'); all.style.cssText = 'width:' + 10 * u + 'px;display:flex;flex-direction:column;gap:8px;flex:none' + (kahes ? '' : ';margin-top:auto'); yla.style.cssText = 'width:' + w1 + 'px;height:' + Math.max(0, h1) + 'px;min-height:0;position:relative' + (kahes ? '' : ';flex:0 1 auto'); if (N) N.mote(10 * u, u); if (o.yla) o.yla(yla, w1, h1, kahes); g.uuenda();
    };
    const uuenda = () => { r.uuenda(); if (o.uuenda) o.uuenda(); if (N) N.uuenda(); g.uuenda(); U.tyhjenda(riba); const q = o.riba ? o.riba() : null; riba.append(...[].concat(q || []).filter(Boolean)); };
    O.uuenda = () => { mote(); uuenda(); }; O.valmis = () => { mote(); uuenda(); }; L.uuendaKott = () => { if (L.paneel() === O) uuenda(); }; const mj = () => { if (L.paneel() === O) O.uuenda(); }; L.mootjad.push(mj); O.tyhista.push(() => { L.mootjad.splice(L.mootjad.indexOf(mj), 1); LO.sihid.length = 0; lahti(); L.vihikKinni(); L.uuendaKott = () => {}; L.valitud = null; }); return { F, g, N, riba, mote, uuenda };
  };
  L.uuendaKott = () => {};
  const korrasta = () => L.nupp('Korrasta', () => { if (R.loot.korrasta(m.K) === false) L.teade('Kott on liiga täis, et seda korrastada.', { liik: 'ei' }); L.heli('riie'); L.salvesta(); L.uuendaKott(); }, { ikoon: 'korrasta', heli: null }); L.korrastaNupp = korrasta;
  /* Jupp viib märgitud asjad külla müüa */
  L.saadaJupp = () => { const l = L.myygis(); if (!l.length) return; const f = R.loot.kratt || R.loot.jupp || null; let s = 0, n = 0; for (const e of l) { if (!L.kotis(e) || e.lukus) continue; let r = null; if (R.loot.myy) try { r = R.loot.myy(m.K, e, m.profiil); } catch (er) { U.viga(er); } if (r && r.ok !== false) { s += r.hind || 0; n++; } } m.K.edu.myyk = m.K.edu.myyk.filter(id => m.K.kott.some(q => q.e.id === id)); if (n) { L.heli('taaler'); L.teade('Jupp müüs ' + U.mitu(n, 'eseme', 'eset') + ': +' + U.taalrit(s), { ikoon: 'taaler', varv: '#e2b44c' }); L.on_kulu && L.on_kulu(); } L.salvesta(); L.uuendaKott(); };
  L.muugihind = e => { if (R.loot.muugihind) return R.loot.muugihind(e, m.K); return R.loot.vaartus ? R.loot.vaartus(e) : e.hind || 0; };

  L.paneelid.kott = { nimi: 'Kott', ikoon: 'kott', klahv: 'I', vaht: 1, tee(O) {
    const N = L.nukk(), lava = L.lai ? L.kujulava(O) : null, lisa = h('div'), ARVUD = [['dps', 'Kahju sekundis', 'Kahju/s'], ['elu', 'Elu'], ['kaitse', 'Kaitse'], ['vagi', 'Vägi']], enne = {}, muut = {}; let kuju = '', vaba = 0;
    /* põhinäitajad nuku all: varustust vahetades vilgub muutunud arv roheliselt või punaselt */
    const arv = (A, k) => { const v = A[k], t = performance.now(); if (enne[k] !== undefined && Math.abs(v - enne[k]) > .05) muut[k] = { yles: v > enne[k], t }; enne[k] = v; const q = muut[k] && t - muut[k].t < 1500 ? muut[k] : null; return h('b.tr-num', { klass: q ? (q.yles ? 'tr-tous' : 'tr-langus') : '' }, U.arv(v, k === 'dps' && v < 100 ? 1 : 0)); };
    const V = L.kottvaade(O, { vahim: 372, seljas: 0, kott: { hover: e => N.margi(e ? L.pesad(e) : null) }, style: '--pw:960px;--ph:700px', yla(el, w, hh, kahes) { if (!N.el.isConnected) el.append(N.el, lisa); if (lava) { if (!lava.el.isConnected) V.riba.after(lava.el); lava.mote(10 * L.kottU, Math.min(250, hh - 6 * L.kottU - 48 - 26)); } vaba = hh - N.mote(w, L.lai ? Math.min(330, hh) : hh); kuju = L.lai ? (vaba > 90 ? 'lai' : '') : kahes ? '' : vaba >= 56 ? 'kaks' : vaba >= 30 ? 'yks' : ''; lisa.hidden = !kuju; },
      uuenda() {
        N.uuenda(); if (lava) lava.pane(); const A = L.A(); if (!A || !kuju) return; U.tyhjenda(lisa);
        if (kuju === 'lai') { lisa.className = 'tr-lohk'; lisa.style.cssText = 'margin-top:14px'; lisa.append(h('div', { style: 'display:grid;grid-template-columns:repeat(2,1fr);gap:2px 22px;padding:10px 14px' }, ARVUD.map(z => h('div', { style: 'display:flex;justify-content:space-between;font-size:17px;line-height:1.5' }, h('span', { style: 'color:var(--linane2)' }, z[1]), arv(A, z[0])))), L.toorained ? h('div', { style: 'padding:0 14px 11px' }, L.toorained()) : ''); return; }
        lisa.className = 'tr-nukuarvud ' + kuju; lisa.style.cssText = 'margin-top:' + Math.max(0, Math.floor((vaba - (kuju === 'kaks' ? 46 : 26)) / 2)) + 'px'; lisa.append(...ARVUD.map(z => h('span', h('i', z[2] || z[1]), ' ', arv(A, z[0]))));
      },
      riba() { const l = L.myygis(), s = l.reduce((a, e) => a + L.muugihind(e), 0); return [korrasta(), L.jupp() ? L.nupp(l.length ? 'Saada Jupp' : 'Jupp', () => { if (!l.length) { L.teade('Märgi enne kotis, mida Jupp müüma viib: koputa esemele.', { kestus: 3600 }); return; } L.saadaJupp(); }, { ikoon: 'taaler', pea: l.length ? 1 : 0, lisa: l.length ? U.mitu(l.length, 'ese', 'eset') + ', ' + U.arv(s) : '', kindel: 1, heli: null }) : null]; } });
    if (O.andmed.ese) { const f = O.valmis; O.valmis = () => { f(); setTimeout(() => { if (L.paneel() === O && L.kotis(O.andmed.ese)) L.eseTeod(O.andmed.ese); }, 60); }; } return V.F.el; } };

  /* ---------- Aidakast: kõigi kangelaste ühine ---------- */
  L.paneelid.aidakast = { nimi: 'Aidakast', ikoon: 'kirst', tee(O) {
    const P = m.profiil; if (!Array.isArray(P.aidakast)) P.aidakast = []; if (P.ootel && P.ootel.length) { if (R.loot.ootelt(P)) L.salvesta(); const n = P.ootel.length; if (n) L.teade('Aidakast on täis: ' + (n === 1 ? 'üks ese ootab' : n + ' eset ootab') + ', kuni ruumi teed.', { kestus: 5000 }); } let leht = 0; const o = { list: () => P.aidakast, W: 10, H: 6, nimi: 'aidakast', y0: () => (g.koik ? 0 : leht * 6), tosta: (e, x, y) => R.loot.tostaAidas(P, e, x, y), klops: e => teod(e), parem: e => valja(e), vastu(e, allikas, x, y) { if (allikas.pesa) { const r = R.loot.votaMaha(m.K, allikas.pesa); if (!r.ok) { L.heli('ei'); L.teade(r.miks, { liik: 'ei' }); return; } L.muutus(); } sisse(e, x, y); } }, g = L.ruudustik(o), lehed = h('div', { style: 'display:flex;gap:6px;flex:none' });
    const sisse = (e, x, y) => { let r = R.loot.aita(P, m.K, e, x, y); if (!r.ok && x !== undefined) r = R.loot.aita(P, m.K, e); if (!r.ok) { L.heli('ei'); L.teade(r.miks, { liik: 'ei' }); } else L.eseheli(e); L.salvesta(); L.uuendaKott(); }, valja = e => { const r = R.loot.aidast(P, m.K, e); if (!r.ok) { L.heli('ei'); L.teade(r.miks, { liik: 'ei' }); } else L.eseheli(e); L.salvesta(); L.uuendaKott(); };
    const teod = e => { let k = null; k = L.naitaEset(e, [L.nupp('Võta kotti', () => { k.kinni(); valja(e); }, { pea: 1, kindel: 1, heli: null })]); };
    const V = L.kottvaade(O, { vahim: 330, style: '--pw:980px;--ph:660px', kott: { klops: e => { let k = null; k = L.naitaEset(e, [L.nupp('Pane aidakasti', () => { k.kinni(); sisse(e); }, { pea: 1, kindel: 1, heli: null })]); }, parem: e => sisse(e), valja: null },
      yla(el, w, hh, kahes) { if (!g.el.isConnected) { el.append(g.el, lehed); L.lohista.sihid.push(g.siht); } g.koik = L.lai; const u = Math.min(L.kottU, Math.floor(w / 10), Math.floor((hh - (g.koik ? 0 : 52)) / (g.koik ? 12 : 6))); o.H = g.koik ? 12 : 6; g.el.style.setProperty('--u', u + 'px'); g.el.style.setProperty('--cy', o.H); el.style.display = 'flex'; el.style.flexDirection = 'column'; el.style.alignItems = 'center'; el.style.gap = '8px'; lehed.hidden = g.koik; lehed.style.width = 10 * u + 'px'; },
      uuenda() { g.uuenda(); U.tyhjenda(lehed); if (!g.koik) for (const i of [0, 1]) lehed.append(L.nupp(['Ülemine riiul', 'Alumine riiul'][i], () => { leht = i; L.uuendaKott(); }, { klass: leht === i ? 'all' : '' })); for (const b of lehed.children) b.style.flex = '1'; }, riba: () => [korrasta(), L.nupp('Korrasta kast', () => { R.loot.korrastaAit(P); L.heli('riie'); L.salvesta(); L.uuendaKott(); }, { heli: null })] });
    return V.F.el; } };
};
if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(typeof window !== 'undefined' ? window : globalThis);
