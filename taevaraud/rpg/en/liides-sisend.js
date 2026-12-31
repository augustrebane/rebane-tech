/* Tehtud skriptiga rpg/inglise/tolge.js failist demo/rpg/liides-sisend.js. Ära muuda käsitsi. */
'use strict';
/* Taevaraud, liides: juhtimine. Telefon: ujuv juhtkang, ründenupp, oskused, põige, joogid ja koputus maailmas, mitu sõrme korraga.
   Arvuti: hiir (vasak kõnni/löö/korja/mine viidale, hoidmine, parem = 1. oskus, Shift paigal), WASD, 1–6, tühik, Q, E, F, I C K M J Esc, Alt.
   Kõik läheb S.sisend välja ja S.mine / S.kasuta / S.korja kaudu. L.vabasta() laseb kõik nupud lahti. */
(function (G) {
const R = G.RPG = G.RPG || {}, U = R.liides = R.liides || {}; U.osad = U.osad || {};
const H = Math.hypot;

U.osad.sisend = L => {
  const h = U.h, m = L.m, kiht = L.maailm = h('div.tr-kiht.tr-maailm'), kang = h('div.tr-kang', h('i')), nupp = kang.firstChild, N = L.nupud; kiht.append(kang); L.juur.append(kiht);
  const s = L.sis = { kang: null, vx: 0, vy: 0, lyo: 0, osk: [], hiir: { x: 0, y: 0, on: false }, vasak: null, parem: false, sihtV: null, klahv: {}, minO: 0, minL: 0, oskV: -1, lukk: null };
  const suund = (dx, dy) => { const w = R.geo.maailma(dx, dy), l = H(w[0], w[1]) || 1; return [w[0] / l, w[1] / l]; };      // ekraani suund → maailma ühikvektor
  const xy = L.px;
  const mangib = () => !!(m.S && m.S.me && m.K && !L.avatud && !m.S.me.surnud);
  L.vabasta = () => { s.kang = null; s.vx = s.vy = 0; s.lyo = 0; s.osk.length = 0; s.vasak = null; s.parem = false; s.sihtV = null; s.klahv = {}; s.minO = s.minL = 0; s.lukk = null; L.koikSildid = false; kangKoju(); for (const n of [N.rynne, N.poige, N.elu, N.vagi, N.parem, ...N.osk]) n.el.classList.remove('all'); const S = m.S; if (S && S.sisend) { S.sisend.vx = S.sisend.vy = 0; S.sisend.lyo = false; S.sisend.osk = -1; S.sisend.siht = null; } };
  const vaib = v => { if (L.seade('varin') && L.puude) try { navigator.vibrate && navigator.vibrate(v); } catch (e) { /* ei sega */ } };

  /* ---------- Juhtkang ---------- */
  const RA = 50; const kangKoju = () => { kang.classList.remove('on'); const k = L.kangiKoht; if (k) { kang.style.transform = 'translate(' + k.x + 'px,' + k.y + 'px)'; } nupp.style.transform = ''; };
  L.mootjad.push(() => { kang.hidden = !L.puude; if (!s.kang) kangKoju(); });
  const kangil = (x, y) => { const vas = L.seade('vasakukaeline'), u = vas ? L.W - x : x; return u < L.W * (L.madal ? .5 : .58) && y > L.H * .24; };
  const liiguta = (x, y) => {
    const k = s.kang; let dx = x - k.ox, dy = y - k.oy, d = H(dx, dy); if (d > 4) k.liikus = Math.max(k.liikus, d); if (d > RA + 8) { const q = (d - RA - 8) / d; k.ox += dx * q; k.oy += dy * q; dx = x - k.ox; dy = y - k.oy; d = H(dx, dy); }
    if (d < 9) { s.vx = s.vy = 0; } else { const [a, b] = suund(dx, dy), v = Math.min(1, .25 + (d - 9) / (RA - 14) * .75); s.vx = a * v; s.vy = b * v; }
    if (k.liikus > 9) { kang.classList.add('on'); kang.style.transform = 'translate(' + k.ox + 'px,' + k.oy + 'px)'; const q = Math.min(1, RA / (d || 1)); nupp.style.transform = 'translate(' + dx * q + 'px,' + dy * q + 'px)'; }
  };
  const koputused = new Map(), aeg = e => (e.timeStamp > 0 ? e.timeStamp : performance.now());      // sündmuse enda aeg: hakkivas telefonis jõuab töötlus hiljem kohale
  kiht.addEventListener('pointerdown', e => {
    e.preventDefault(); if (e.pointerType !== 'mouse') L.tyyp(true); else if (L.puude) L.tyyp(false); const [x, y] = xy(e); s.hiir.x = x; s.hiir.y = y; try { L.juur.focus({ preventScroll: true }); } catch (er) { /* ei sega */ } if (!mangib()) return; try { kiht.setPointerCapture(e.pointerId); } catch (er) { /* ei sega */ }
    if (e.pointerType === 'mouse') { hiirAlla(e, x, y); return; }
    koputused.set(e.pointerId, { x, y, t: aeg(e), d: 0 }); if (!s.kang && kangil(x, y)) { s.kang = { id: e.pointerId, ox: x, oy: y, liikus: 0 }; }
  });
  kiht.addEventListener('pointermove', e => { const [x, y] = xy(e); if (e.pointerType === 'mouse') { s.hiir.x = x; s.hiir.y = y; s.hiir.on = true; if (L.puude && (Math.abs(e.movementX) + Math.abs(e.movementY)) > 1) L.tyyp(false); return; } const k = koputused.get(e.pointerId); if (k) k.d = Math.max(k.d, H(x - k.x, y - k.y)); if (s.kang && s.kang.id === e.pointerId) liiguta(x, y); });
  const yles = (e, katki) => {
    if (e.pointerType === 'mouse') { hiirYles(e, katki); return; } const k = koputused.get(e.pointerId); koputused.delete(e.pointerId); if (s.kang && s.kang.id === e.pointerId) { s.kang = null; s.vx = s.vy = 0; kangKoju(); }
    if (k && !katki && k.d < 11 && aeg(e) - k.t < 330 && mangib()) koputus(k.x, k.y);
  };
  kiht.addEventListener('pointerup', e => yles(e, false)); kiht.addEventListener('pointercancel', e => yles(e, true)); kiht.addEventListener('lostpointercapture', e => { if (koputused.has(e.pointerId) || (s.kang && s.kang.id === e.pointerId)) yles(e, true); });
  kiht.addEventListener('contextmenu', e => e.preventDefault()); L.juur.addEventListener('contextmenu', e => { if (!/INPUT/.test(e.target.tagName)) e.preventDefault(); }); kiht.addEventListener('pointerleave', () => { s.hiir.on = false; });
  kiht.addEventListener('wheel', e => { e.preventDefault(); if (!mangib()) return; m.suum = Math.min(1.3, Math.max(.8, (m.suum || 1) * (e.deltaY > 0 ? .94 : 1.064))); }, { passive: false });
  // iOS: topeltkoputuse suum ja lehe kerimine
  for (const k of ['touchstart', 'touchmove']) L.kuula(kiht, k, e => { if (e.cancelable) e.preventDefault(); }, { passive: false });
  L.kuula(L.juur, 'gesturestart', e => e.preventDefault()); L.kuula(L.juur, 'dblclick', e => e.preventDefault());

  const maailma = (x, y) => { const M = m.M; if (!M || !M.maailma) return null; const w = M.maailma(x * L.z, y * L.z); return { x: w[0], y: w[1] }; };
  /* inimene seisab käsil oleva ülesande asja ees: puudutus läheb asjale, kui see ei tabanud inimese nime ennast. Maas oleva eseme nimesilt võib samuti asja katta: puudutus asja kehal läheb asjale, sest eseme saab võtta ka sildi muust osast ja suurest nupust */
  const eest = (v, x, y) => { const S = m.S, V = L.kasilAsjad ? L.kasilAsjad() : null, maas = v && v.t === 'maas', o = V && V.size && v && v.t === 'olend' ? S.olendid.find(q => q.id === v.id) : null; if (!V || !V.size || !(maas || (o && o.kes === 'npc')) || !m.M || !m.M.vali) return v; const n = maas ? null : L.silt(x, y, 0); if (n && n.id === v.id && y <= n.y + (n.nh || n.h)) return v; let b = null; try { b = m.M.vali(x * L.z, y * L.z, { me: S.me, obj: S.obj.filter(q => V.has(q.id)) }); } catch (e) { U.viga(e); } return b || v; };
  /* mis on selle punkti all */
  L.vali = (x, y, varu) => vali(x, y, varu);      // testile
  const vali = (x, y, varu) => eest(vali0(x, y, varu), x, y);
  const vali0 = (x, y, varu) => { const a = L.silt(x, y, varu); if (a && a.t !== 'valja') return a; const M = m.M, S = m.S; let b = null; if (M && M.vali) try { b = M.vali(x * L.z, y * L.z, S) || null; } catch (e) { U.viga(e); } if (b && b.t === 'olend') return b; if (a || b) return a || b; const w = S && S.lavi && maailma(x, y), v = w && S.lavi(w.x, w.y); return v && v.silt ? { t: 'valja', id: v.id } : null; };      // viida või läve ees seisev vastane, inimene ja asi on tähtsam
  const olend = id => { const S = m.S; return S && S.olendid.find(o => o.id === id); };
  L.tegu = v => { const S = m.S; if (!v || !S) return false; L.heli('klops'); if (v.t === 'maas') return S.korja(v.id); if (v.t === 'valja') return S.valju ? S.valju(v.id) : false; return S.kasuta(v.id); };
  const koputus = (x, y) => { const v = vali(x, y, 18); if (!v) return; if (v.t === 'olend') { const o = olend(v.id); if (!o) return; if (o.kes === 'npc') L.tegu(v); else if (o.kes === 'kuri') { s.lukk = { id: o.id, t: .9 }; L.vaata(o); } return; } L.tegu(v); };

  /* ---------- Nupud: igal nupul oma sõrm ---------- */
  const hoia = (n, alla, yle, o) => {
    const el = n.el; let id = null, x0 = 0, y0 = 0; const lahti = katki => { if (id === null) return; id = null; el.classList.remove('all'); s.sihtV = s.sihtV && s.sihtV.n === n ? null : s.sihtV; yle(katki); };
    el.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); if (e.pointerType !== 'mouse') L.tyyp(true); if (e.button > 0 || id !== null || !mangib()) return; id = e.pointerId; try { el.setPointerCapture(id); } catch (er) { /* ei sega */ } [x0, y0] = xy(e); el.classList.add('all'); alla(); });
    if (o && o.sihi) el.addEventListener('pointermove', e => { if (e.pointerId !== id || e.pointerType === 'mouse') return; const [x, y] = xy(e), d = H(x - x0, y - y0); if (d > 24) { const [a, b] = suund(x - x0, y - y0); s.sihtV = { n, a, b, l: Math.min(10, 3 + (d - 24) / 9) }; } else if (s.sihtV && s.sihtV.n === n) s.sihtV = null; });
    el.addEventListener('pointerup', e => { if (e.pointerId === id) lahti(false); }); el.addEventListener('pointercancel', e => { if (e.pointerId === id) lahti(true); }); el.addEventListener('lostpointercapture', e => { if (e.pointerId === id) lahti(true); });
    for (const k of ['touchstart', 'touchmove']) el.addEventListener(k, e => { if (e.cancelable) e.preventDefault(); }, { passive: false }); L.lahti.push(() => { id = null; }); el._lahti = lahti;
  };
  hoia(N.rynne, () => { if (L.lahedal) { L.tegu(L.lahedal); s.lyo = 0; } else { s.lyo = s.suur = 1; s.minL = 2; } }, () => { s.lyo = 0; }, { sihi: 1 });      // suur nupp: kui sinna on pandud oskus, kasutab ta seda, ja tuum lööb tavalise löögi, kui vägi on otsas või oskus taastub
  N.osk.forEach((n, i) => hoia(n, () => { if (!m.K.nupud[i]) return; if (!s.osk.includes(i)) s.osk.push(i); s.oskV = i; s.minO = 2; }, () => { const k = s.osk.indexOf(i); if (k >= 0) s.osk.splice(k, 1); }, { sihi: 1 }));
  hoia(N.poige, () => { m.S.sisend.poige = true; }, () => {}); hoia(N.elu, () => joo('elu'), () => {}); hoia(N.vagi, () => joo('vagi'), () => {});
  const joo = l => { const K = m.K; if (!(K.joogid && K.joogid[l] > 0)) { L.heli('ei'); L.teade(l === 'elu' ? 'No life draughts left.' : 'No power draughts left.', { liik: 'ei', kestus: 1300 }); return; } m.S.sisend.jook = l; };

  /* ---------- Hiir ---------- */
  const hiirAlla = (e, x, y) => {
    const S = m.S; if (e.button === 2) { s.parem = true; s.oskV = 6; s.minO = 2; N.parem.el.classList.add('all'); return; } if (e.button !== 0) return; if (e.shiftKey || s.klahv.shift) { s.vasak = { t: 0, laad: 'lyo' }; s.minL = 2; return; }
    const v = vali(x, y, 5); if (v && v.t === 'olend') { const o = olend(v.id); if (o && o.kes === 'kuri') { s.vasak = { t: 0, laad: 'siht', id: o.id }; s.lukk = { id: o.id, t: 4 }; L.vaata(o, 4); return; } if (o && o.kes === 'npc') { L.tegu(v); s.vasak = { t: 0, laad: 'tehtud' }; return; } }
    if (v && v.t !== 'olend') { s.lukk = null; L.tegu(v); s.vasak = { t: 0, laad: 'tehtud' }; return; } s.lukk = null; const w = maailma(x, y); if (w) S.mine(w.x, w.y); s.vasak = { t: 0, laad: 'mine' };
  };
  const hiirYles = e => { if (e.button === 2 || e.type === 'pointercancel') { s.parem = false; N.parem.el.classList.remove('all'); } if (e.button === 0 || e.type === 'pointercancel') { const v = s.vasak; s.vasak = null; if (v && v.laad === 'mine' && v.juhib && m.S) { m.S.peatu(); } } };
  L.on('lyok', () => { if (s.lukk && !s.vasak) s.lukk = null; });

  /* ---------- Klaviatuur (enne lehe enda klahve: Esc ei tohi mängust välja viia) ---------- */
  const PANEEL = { KeyI: 'kott', KeyC: 'leht', KeyK: 'oskused', KeyM: 'kaart', Tab: 'kaart', KeyJ: 'raamat' }, SUUND = { KeyW: [0, -1], ArrowUp: [0, -1], KeyS: [0, 1], ArrowDown: [0, 1], KeyA: [-1, 0], ArrowLeft: [-1, 0], KeyD: [1, 0], ArrowRight: [1, 0] };
  const kirjutab = e => e.target && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName);
  L.kuula(window, 'keydown', e => {
    if (!L.elus || !L.juur.isConnected || !L.juur.offsetWidth || e.ctrlKey || e.metaKey) return; const c = e.code || '', O = L.paneel && L.paneel();
    if (e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); if (e.repeat) return; if (L.hetkeKlahv) { L.hetkeKlahv(); return; } if (L.kaardidKinni()) return; if (L.hetk) return; if (O) { if (O.klahv && O.klahv(e) === true) return; if (!O.p.kindel) L.sulge(); return; } if (L.ekraaniNimi) { if (L.ekraaniKlahv) L.ekraaniKlahv(e); return; } if (m.K) L.ava('menyy'); return; }
    if (kirjutab(e)) return;
    /* all hoitud Enter ei vajuta nuppu uuesti: fookus jääb nupule ja ühe vajutusega läheksid kõik punktid või raha */
    if (e.repeat && (c === 'Enter' || c === 'NumpadEnter')) { e.preventDefault(); e.stopImmediatePropagation(); return; }
    /* kaart üle ekraani (peatükk, äratundmine, mälestus, side, põrsas kotis): tühik ja Enter viivad edasi, teised klahvid selle taga midagi ei ava. Iga selline kaart paneb L.hetkeKlahv'i */
    if (L.hetk) { if ((c === 'Space' || c === 'Enter' || c === 'NumpadEnter') && !(e.target.closest && e.target.closest('.tr-aratund'))) { e.preventDefault(); e.stopImmediatePropagation(); if (!e.repeat && L.hetkeKlahv) L.hetkeKlahv(); } return; }
    if (L.ekraaniNimi || O) { if (L.puude && !e.isTrusted) return; if (O && O.klahv && O.klahv(e) === true) { e.preventDefault(); e.stopImmediatePropagation(); return; } if (L.ekraaniNimi && L.ekraaniKlahv && L.ekraaniKlahv(e) === true) { e.preventDefault(); e.stopImmediatePropagation(); return; } if (O && PANEEL[c] && (c !== 'Tab' || O.nimi === 'kaart') && !e.repeat) {      // teistes akendes käib Tab nupult nupule
      e.preventDefault(); e.stopImmediatePropagation(); if (L.VAHED.includes(O.nimi) || ['kott'].includes(PANEEL[c])) { if (O.nimi === PANEEL[c]) L.sulge(); else if (L.VAHED.includes(O.nimi)) L.ava(PANEEL[c]); } return; } if (/^(Space|Arrow)/.test(c) && !/^(BUTTON|INPUT)$/.test(e.target.tagName)) e.preventDefault(); return; }
    if (!m.K) return; let oma = true; if (PANEEL[c] && !(c === 'Tab' && e.altKey)) { if (!e.repeat) L.ava(PANEEL[c]); } else if (c === 'KeyN') { if (!e.repeat) L.jalgiJargmist(); } else if (SUUND[c]) { s.klahv[c] = 1; if (L.puude && e.isTrusted) L.tyyp(false); } else if (/^Digit[1-6]$/.test(c)) { const i = +c[5] - 1; if (!e.repeat && m.K.nupud[i]) { if (!s.osk.includes(i)) s.osk.push(i); s.oskV = i; s.minO = 2; N.osk[i].el.classList.add('all'); } } else if (c === 'Space') { if (!e.repeat && mangib()) m.S.sisend.poige = true; } else if (c === 'KeyQ' || c === 'KeyE') { if (!e.repeat && mangib()) joo(c === 'KeyQ' ? 'elu' : 'vagi'); } else if (c === 'KeyT') { if (!e.repeat && mangib() && m.koju) m.koju(); } else if (c === 'KeyF' || c === 'Enter') { if (!e.repeat && mangib() && L.lahedal) L.tegu(L.lahedal); } else if (e.key === 'Shift') s.klahv.shift = 1; else if (e.key === 'Alt') L.koikSildid = true; else oma = false;
    if (oma) { e.preventDefault(); e.stopImmediatePropagation(); }
  }, true);
  L.kuula(window, 'keyup', e => { const c = e.code || ''; if (SUUND[c]) delete s.klahv[c]; else if (/^Digit[1-6]$/.test(c)) { const i = +c[5] - 1, k = s.osk.indexOf(i); if (k >= 0) s.osk.splice(k, 1); N.osk[i].el.classList.remove('all'); } else if (e.key === 'Shift') delete s.klahv.shift; else if (e.key === 'Alt') L.koikSildid = false; }, true);
  L.kuula(window, 'blur', () => L.vabasta()); L.kuula(document, 'visibilitychange', () => { if (document.hidden) L.vabasta(); });
  /* sõrm või hiir tõusis väljaspool: kindluse mõttes */
  L.kuula(window, 'pointerup', e => { if (e.pointerType !== 'mouse' && e.isPrimary && s.kang && s.kang.id === e.pointerId) yles(e, true); });

  /* ---------- Igal kaadril S.sisend ---------- */
  let hovT = 0;
  L.igal(dt => {
    const S = m.S; if (!S || !S.sisend) return; const q = S.sisend; if (L.avatud || !m.K || !S.me || S.me.surnud) { q.vx = q.vy = 0; q.lyo = false; q.osk = -1; q.siht = null; s.minO = s.minL = 0; if (s.kang || s.osk.length || s.lyo || s.vasak) L.vabasta(); return; }
    const me = S.me; let vx = 0, vy = 0, lyo = false, siht = null, osk = -1; if (s.kang) { vx = s.vx; vy = s.vy; }
    let kx = 0, ky = 0; for (const k in s.klahv) if (SUUND[k]) { kx += SUUND[k][0]; ky += SUUND[k][1]; } if (kx || ky) { [vx, vy] = suund(kx, ky); }
    const on = s.osk.length ? s.osk[s.osk.length - 1] : s.parem && R.reeglid.nupul(m.K, 6) ? 6 : s.minO > 0 ? s.oskV : -1; if (on >= 0) osk = on; lyo = !!s.lyo || s.minL > 0; if (!lyo) s.suur = 0; else if (osk < 0 && s.suur && R.reeglid.nupul(m.K, 7)) osk = 7; if (me.syst && (s.minO > 0 || s.minL > 0) && (s.ootab = (s.ootab || 0) + dt) < .6) { /* põike ajal vajutatud nupp jääb ootama, kuni põige lõpeb */ } else { s.ootab = 0; if (s.minO > 0) s.minO--; if (s.minL > 0) s.minL--; }
    if (s.sihtV) siht = { x: me.x + s.sihtV.a * s.sihtV.l, y: me.y + s.sihtV.b * s.sihtV.l };
    if (!L.puude) {
      const w = s.hiir.on || s.vasak || s.parem ? maailma(s.hiir.x, s.hiir.y) : null; const v = s.vasak;
      if (v) { v.t += dt; if (v.laad === 'lyo') lyo = true; else if (v.laad === 'mine' && w && !(kx || ky)) { if (v.t > .2) { v.juhib = 1; const dx = w.x - me.x, dy = w.y - me.y, d = H(dx, dy); if (d > .35) { vx = dx / d; vy = dy / d; } } } else if (v.laad === 'siht' && !s.lukk) { const o = L.hover && L.hover.t === 'olend' ? olend(L.hover.id) : null; if (o && o.kes === 'kuri' && !o.surnud) { v.id = o.id; s.lukk = { id: o.id, t: 4 }; } else if (v.t > .3) v.laad = 'mine'; } }
      if (w && (osk >= 0 || lyo)) siht = w;
    }
    if (s.lukk) { const o = olend(s.lukk.id); s.lukk.t -= dt; if (!o || o.surnud || o.peidus || (s.lukk.t <= 0 && !(s.vasak && s.vasak.laad === 'siht')) || kx || ky || (s.kang && (s.vx || s.vy))) s.lukk = null; else { lyo = true; siht = { x: o.x, y: o.y }; } }
    q.vx = vx; q.vy = vy; q.lyo = lyo; q.osk = osk; q.siht = siht; if ((vx || vy) && me.tee && S.peatu) S.peatu();
    // hiire all olev asi
    hovT -= dt; if (hovT <= 0) { hovT = .07; const v = !L.puude && s.hiir.on ? vali(s.hiir.x, s.hiir.y, 4) : null; L.hover = v; let k = ''; if (v) { const o = v.t === 'olend' ? olend(v.id) : null; if (o && o.kes === 'kuri' && !o.surnud) { L.vaata(o, .5); k = 'crosshair'; } else if (!o || o.kes === 'npc') k = 'pointer'; } if (kiht.style.cursor !== k) kiht.style.cursor = k; }
  });
  L.on('tabas', e => { if (e.minule && m.S && m.S.me && e.n > m.S.me.eluMax * .12) vaib(22); }); L.on('kukkus', e => { if (e.h >= 4) vaib([14, 40, 30]); }); L.on('minusurm', () => { L.vabasta(); vaib([40, 60, 90]); });
};
if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(typeof window !== 'undefined' ? window : globalThis);
