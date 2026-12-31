/* Tehtud skriptiga rpg/inglise/tolge.js failist demo/rpg/liides-sildid.js. Ära muuda käsitsi. */
'use strict';
/* Taevaraud, liides: kõik, mis ripub maailma küljes ühel lõuendil – leidude nimesildid, eluribad, nimed, kahjuarvud, servanooled.
   L.silt(px, py, varu) → { t: 'maas'|'olend'|'obj'|'valja', id } või null (mille silti puudutati). L.lahedal = lähim asi, mida saab kasutada. */
(function (G) {
const R = G.RPG = G.RPG || {}, U = R.liides = R.liides || {}; U.osad = U.osad || {};
const TAU = Math.PI * 2, piira = (v, a, b) => (v < a ? a : v > b ? b : v), PEALK = "'Grenze Gotisch','Palatino Linotype',Palatino,Georgia,serif", SANS = "'Alegreya Sans','Candara','Noto Sans','Segoe UI',system-ui,sans-serif";

U.osad.sildid = L => {
  const m = L.m, cv = L.sildiCv = U.h('canvas.tr-kiht.tr-sildid'), c = cv.getContext('2d'); L.juur.append(cv); let dpr = 1, W = 0, H = 0;
  L.mootjad.push(() => { dpr = U.dpr(); W = L.W; H = L.H; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); for (const k in puhver) delete puhver[k]; maas.clear(); vana = ''; });
  /* fondid lõuendile: ootame, kuni need on olemas, siis tehakse sildid uuesti */
  if (U.fondid) U.fondid.then(on => { if (on && L.elus) { for (const k in puhver) delete puhver[k]; maas.clear(); vana = ''; } });

  /* ---------- Sildi pilt (puhverdatud) ---------- */
  const puhver = {}; let puhvreid = 0;
  const silt = (tekst, varv, h, o) => {
    const k = tekst + '|' + varv + '|' + h + '|' + (o || ''); if (puhver[k]) return puhver[k]; if (++puhvreid > 400) { for (const q in puhver) delete puhver[q]; puhvreid = 0; }
    const ts = L.seade('suurTekst') ? 1.14 : 1, nim = h >= 4, f = nim ? '600 ' + 19 * ts + 'px ' + PEALK : (h > 0 ? '700 ' : '500 ') + 15 * ts + 'px ' + SANS; c.font = f; const tw = Math.ceil(c.measureText(tekst).width), taht = h > 0 ? h * 7 + 4 : 0, w = tw + 16 + taht, hh = Math.round((nim ? 25 : 22) * ts), q = document.createElement('canvas'), pad = 8; q.width = Math.ceil((w + pad * 2) * dpr); q.height = Math.ceil((hh + pad * 2) * dpr);
    const x = q.getContext('2d'); x.scale(dpr, dpr); x.translate(pad, pad); if (h >= 3) { x.shadowColor = varv; x.shadowBlur = 9 * dpr; } x.fillStyle = 'rgba(15,10,8,.86)'; x.fillRect(0, 0, w, hh); x.shadowBlur = 0; x.strokeStyle = h > 0 ? varv : 'rgba(170,160,140,.4)'; x.globalAlpha = h > 0 ? .85 : 1; x.lineWidth = 1; x.strokeRect(.5, .5, w - 1, hh - 1); x.globalAlpha = 1;
    if (taht) { x.fillStyle = varv; x.beginPath(); for (let i = 0; i < h; i++) { const cx = 10.5 + i * 7, cy = hh / 2; x.moveTo(cx, cy - 4); x.lineTo(cx + 2.8, cy); x.lineTo(cx, cy + 4); x.lineTo(cx - 2.8, cy); x.closePath(); } x.fill(); }      // astmemärgid: mida rohkem rombe, seda parem ese
    x.font = f; x.textBaseline = 'middle'; x.fillStyle = 'rgba(0,0,0,.8)'; x.fillText(tekst, 8 + taht, hh / 2 + 2); x.fillStyle = varv; x.fillText(tekst, 8 + taht, hh / 2 + 1); return (puhver[k] = { q, w, h: hh, pad });
  };
  /* nimi, mis jääks ajutise kirja (teade, pealkiri, bossi sõnad) alla, on seni peaaegu nähtamatu */
  let kirjad = []; const pane = (s, x, y, a, k) => { if (kirjad.length && kirjad.some(q => x - s.w / 2 < q.right && x + s.w / 2 > q.left && y - s.h / 2 < q.bottom && y + s.h / 2 > q.top)) a = (a == null ? 1 : a) * .08; if (a != null && a < 1) c.globalAlpha = a; const w = s.q.width / dpr * (k || 1), h = s.q.height / dpr * (k || 1); c.drawImage(s.q, Math.round((x - w / 2) * dpr) / dpr, Math.round((y - h / 2) * dpr) / dpr, w, h); if (a != null && a < 1) c.globalAlpha = 1; };

  /* ---------- Koha nimi väljapääsu kohal: kastita pealkirjakiri pehme varjuga ja all peenike joon, mille keskel olev nooleots näitab, kuhu tee läheb. Nimele saab vajutada (S.valju) ---------- */
  const viit = (tekst, nurk, on, leek, serval) => {      // leek: 1 põhilugu, 0 kõrvallugu, kui jälgitava ülesande tee läheb siit; muidu null. serval: väljapääs on ekraanist väljas, nimi ootab väiksemana serval
    const n = ((Math.round(nurk / TAU * 16) % 16) + 16) % 16, k = 'viit|' + tekst + '|' + n + (on ? '|on' : '') + (serval ? '|s' : '') + (leek == null ? '' : '|l' + leek); if (puhver[k]) return puhver[k]; if (++puhvreid > 400) { for (const q in puhver) delete puhver[q]; puhvreid = 0; }
    const fs = Math.round((L.puude ? 25 : 27) * (L.seade('suurTekst') ? 1.14 : 1) * (serval ? .80 : 1)), f = '600 ' + fs + 'px ' + PEALK; c.font = f; const tw = Math.ceil(c.measureText(tekst).width), lw = leek == null ? 0 : 19, w = Math.max(76, tw + lw) + 18, hh = Math.round(fs * 1.06) + 13, pad = 26, q = document.createElement('canvas'); q.width = Math.ceil((w + pad * 2) * dpr); q.height = Math.ceil((hh + pad * 2) * dpr);
    const x = q.getContext('2d'), tx = (w - tw + lw) / 2, ty = fs * .84, ly = fs * 1.06 + 5, m = w / 2, kuld = on ? '#fff0c4' : '#e6bf74'; x.scale(dpr, dpr); x.translate(pad, pad); { x.save(); x.translate(m, hh * .46); x.scale(w * .5 + pad, hh * .5 + pad); const g = x.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, 'rgba(14,8,4,.60)'); g.addColorStop(.45, 'rgba(14,8,4,.36)'); g.addColorStop(1, 'rgba(14,8,4,0)'); x.fillStyle = g; x.fillRect(-1, -1, 2, 2); x.restore(); }      // vari hajub äärteni: loetav ka heledal paekivil, aga kasti ei ole
    x.font = f; x.textBaseline = 'alphabetic'; x.shadowColor = 'rgba(10,5,2,.95)'; x.shadowBlur = 6 * dpr; x.fillStyle = '#1a0f07'; x.fillText(tekst, tx, ty + 1); x.fillText(tekst, tx, ty + 1); x.shadowColor = on ? 'rgba(255,204,112,.9)' : 'rgba(255,190,96,.28)'; x.shadowBlur = (on ? 13 : 7) * dpr; const g = x.createLinearGradient(0, ty - fs * .72, 0, ty + fs * .14); g.addColorStop(0, on ? '#fffef6' : '#fff3d2'); g.addColorStop(1, on ? '#ffe09a' : '#deb062'); x.fillStyle = g; x.fillText(tekst, tx, ty); if (lw) { x.shadowColor = 'transparent'; U.leek(x, tx - 12, ty - fs * .30, .84, leek, 1); }
    x.shadowColor = 'rgba(10,5,2,.9)'; x.shadowBlur = 4 * dpr; const pikk = (on ? .50 : .44) * w; for (const e of [-1, 1]) { const j = x.createLinearGradient(m + e * 11, 0, m + e * pikk, 0); j.addColorStop(0, kuld); j.addColorStop(1, 'rgba(230,191,116,0)'); x.fillStyle = j; x.fillRect(Math.min(m + e * 11, m + e * pikk), ly - .65, pikk - 11, 1.3); }
    x.translate(m, ly); x.rotate(n / 16 * TAU); x.strokeStyle = kuld; x.lineWidth = 1.9; x.lineJoin = 'miter'; x.lineCap = 'round'; x.beginPath(); x.moveTo(-3, -5.2); x.lineTo(3.4, 0); x.lineTo(-3, 5.2); x.stroke(); return (puhver[k] = { q, w, h: hh, pad });
  };
  /* Klahv F koha nime all, kui kangelane on kohal */
  const klahvF = () => { const k = 'klahvF'; if (puhver[k]) return puhver[k]; const q = document.createElement('canvas'), x = q.getContext('2d'); q.width = q.height = Math.ceil(26 * dpr); x.scale(dpr, dpr); x.shadowColor = 'rgba(10,5,2,.9)'; x.shadowBlur = 4 * dpr; x.beginPath(); x.roundRect ? x.roundRect(4, 4, 18, 18, 4) : x.rect(4, 4, 18, 18); x.fillStyle = 'rgba(20,12,7,.72)'; x.fill(); x.shadowBlur = 0; x.strokeStyle = 'rgba(230,191,116,.85)'; x.lineWidth = 1.1; x.stroke(); x.font = '700 ' + 12 + 'px ' + SANS; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#f8e8c2'; x.fillText('F', 13, 13.5); return (puhver[k] = { q, w: 26, h: 26 }); };
  /* Väljapääsu viida koht: väljapääsu kohal või ekraani serval selle suunas, aga mitte kaardi, ülesande ega nuppude peal */
  const viidad = new Map(); let kastid = [], kastT = 0;
  const viidaKoht = (x, y, s) => {      // lähim vaba koht: ring ringi järel väljapoole
    const a = s.w / 2 + 6, b = s.h / 2 + 6, vaba = (x, y) => x >= a && x <= W - a && y >= b && y <= H - b && !kastid.some(k => x + a > k.x && x - a < k.x + k.w && y + b > k.y && y - b < k.y + k.h); if (vaba(x, y)) return [x, y];
    if (x < a || x > W - a || y < b || y > H - b) { const dx = x - W / 2, dy = y - H / 2, k = Math.min(1, (W / 2 - a) / (Math.abs(dx) || 1e-3), (H / 2 - b) / (Math.abs(dy) || 1e-3)); x = W / 2 + dx * k; y = H / 2 + dy * k; if (vaba(x, y)) return [x, y]; }
    for (let r = 12; r < 460; r += 12) for (let i = 0; i < 16; i++) { const u = x + Math.cos(i / 16 * TAU) * r, v = y + Math.sin(i / 16 * TAU) * r; if (vaba(u, v)) return [u, v]; } return [x, y];
  };

  /* silt jääks ülesande teksti peale: siis seda ei joonistata (puudutada saab ikka) */
  const teksti = (s, x, y) => { const r = L.jalgKast; return !!r && x + s.w / 2 > r.x && x - s.w / 2 < r.x + r.w && y + s.h / 2 > r.y && y - s.h / 2 < r.y + r.h; };

  /* ---------- Leidude sildid: koht leitakse üks kord, kui maas olevate asjade hulk muutub; vanad sildid jäävad paigale ---------- */
  const maas = new Map(); let vana = '', peidus = 0, suum = 1, nx = 0, ny = 0; L.koikSildid = false;
  const katab = (a, b) => a.x < b.x + b.w + 3 && b.x < a.x + a.w + 3 && a.y < b.y + b.h + 2 && b.y < a.y + a.h + 2;
  /* Kõik muu, mis maas on, saab nime ainult siis, kui Alt on all: taalrid, joogid, tooraine, peremärgid. [nimi, värv] */
  const pisi = q => (q.taaler ? [U.mitu(Math.max(1, Math.round(q.taaler * (1 + Math.max(-90, (m.S.A && m.S.A.raha) || 0) / 100))), 'taaler', 'taalrit'), '#f0cf6a'] : q.jook ? [q.jook === 'elu' ? 'Life draught' : 'Power draught', q.jook === 'elu' ? '#ff9f8a' : '#9cc6ff'] : q.tooraine ? [(U.TOORAINE[q.tooraine] || q.tooraine) + (q.n > 1 ? ' × ' + q.n : ''), '#cfc4ae'] : q.mark ? ['House mark', '#d9b27c'] : null);
  const paiguta = (S, su) => {
    const naita = S.maas.filter(q => !q.ese ? L.koikSildid && pisi(q) : (q.h > 0 || q.ese.u || q.vork || q.jagan || L.koikSildid || L.seade('harilikud'))), voti = naita.map(q => q.id).join() + '|' + su.toFixed(3) + dpr; if (voti === vana) return; if (Math.abs(su - suum) > .001) maas.clear(); suum = su; vana = voti;
    const on = new Set(naita.map(q => q.id)); for (const id of [...maas.keys()]) if (!on.has(id) || maas.get(id).peidus) maas.delete(id); const kastid = [...maas.values()]; peidus = 0;
    for (const q of naita.filter(z => !maas.has(z.id)).sort((a, b) => b.h - a.h || a.id - b.id)) {
      const [n, v] = q.ese ? [U.esenimi ? U.esenimi(q.ese) : q.ese.nimi || '?', U.varv(q.ese)] : pisi(q), s = silt(n, v, q.h), p = R.geo.ekraanil(q.x, q.y, 0), bx = p[0] * su - s.w / 2, by = p[1] * su - s.h / 2 + 15; let koht = null;
      for (let i = 0; i < 27 && !koht; i++) for (const dx of i ? [0, -.55, .55] : [0]) { const r = { x: bx + dx * s.w, y: by + (i % 2 ? -1 : 1) * Math.ceil(i / 2) * 26, w: s.w, h: s.h }; if (!kastid.some(k => katab(r, k))) { koht = r; break; } }
      const z = Object.assign(koht || { x: bx, y: by, w: s.w, h: s.h, peidus: 1 }, { id: q.id, n, v, hr: q.h, px: p[0] * su, py: p[1] * su, t0: L.t }); if (z.peidus) peidus++; else kastid.push(z); maas.set(q.id, z);
    }
  };

  /* ---------- Kahjuarvud ---------- */
  const arvud = [], varu = []; const VARV = { raud: '#f4efe4', tuli: '#ffb070', kylm: '#a9ddff', pikne: '#fff0a0', myrk: '#c4ec7c', hing: '#dcc2ff' };
  const arv = (x, y, z, tekst, varv, sz, o) => {
    o = o || {}; if (arvud.length > 70) { const q = arvud.shift(); varu.push(q.q); } const q = varu.pop() || document.createElement('canvas'), f = (o.sans ? '800 ' + sz + 'px ' + SANS : '700 ' + sz + 'px ' + PEALK); c.font = f; const mk = o.moju ? sz * .62 : 0, tw = c.measureText(tekst).width, w = Math.ceil(tw + mk) + 10, h = Math.ceil(sz * 1.35); q.width = Math.ceil(w * dpr); q.height = Math.ceil(h * dpr);
    const g = q.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, w, h); g.font = f; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.strokeStyle = 'rgba(18,8,4,.92)'; g.lineWidth = Math.max(3, sz * .17); const tx = 5 + tw / 2; g.strokeText(tekst, tx, h / 2 + 1); g.fillStyle = varv; g.fillText(tekst, tx, h / 2 + 1); if (mk) mark(g, 5 + tw + mk * .58, h / 2, mk * .4, o.moju, varv);
    let k = 0; for (const a of arvud) if (a.t < .32 && Math.abs(a.x - x) + Math.abs(a.y - y) < .8) k++; const a = { q, w, h, x, y, z, t: 0, T: o.T || .85, moju: o.moju || 0, dx: (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 31 + (Math.random() * 8 - 4), dy: -(k % 4) * 17, krit: o.krit, alla: o.alla }; arvud.push(a); return a;
  };
  /* Löögi mõju arvu kõrval: hästi mõjuval kaks noolt üles, halvasti mõjuval kilp */
  const mark = (g, x, y, r, moju, v) => { g.save(); g.translate(x, y); g.lineCap = g.lineJoin = 'round'; const tee = () => { g.beginPath(); if (moju > 0) for (const d of [-r * .55, r * .5]) { g.moveTo(-r, d + r * .45); g.lineTo(0, d - r * .55); g.lineTo(r, d + r * .45); } else { g.moveTo(-r * .85, -r); g.lineTo(r * .85, -r); g.lineTo(r * .85, r * .1); g.quadraticCurveTo(r * .7, r * .8, 0, r * 1.2); g.quadraticCurveTo(-r * .7, r * .8, -r * .85, r * .1); g.closePath(); } }; tee(); g.strokeStyle = 'rgba(18,8,4,.92)'; g.lineWidth = Math.max(4, r * .95); g.stroke(); tee(); g.strokeStyle = v; g.lineWidth = Math.max(1.6, r * .38); g.stroke(); g.restore(); };
  const TUHM = { raud: '#b9b2a6', tuli: '#b98f74', kylm: '#8ea3b2', pikne: '#b5ab84', myrk: '#99a880', hing: '#a498b4' };
  L.moju = e => { const o = m.S && m.S.olendid.find(q => q.id === e.siht); return o && o.kes === 'kuri' && R.reeglid.moju ? R.reeglid.moju(o, e.toor || e.liik) : 0; };
  const dot = new Map();
  L.on('tabas', e => {
    if (e.siht != null && !e.minule && e.kes && m.S && m.S.me && e.kes === m.S.me.id && !e.dot && L.vaata) { const o = m.S.olendid.find(q => q.id === e.siht); if (o) L.vaata(o); }
    if (L.seade('kahjuarvud') === false) return; const n = Math.round(e.n); if (e.dot || n < 1) { const k = e.siht + e.liik, d = dot.get(k) || { n: 0, t: .55, e }; d.n += e.n; d.e = e; dot.set(k, d); return; }
    if (e.minule) arv(e.x, e.y, (e.z || 1.5) + .3, U.arv(n), e.torje ? '#d8d2c4' : '#ff6a50', L.puude ? 21 : 23, { alla: 1 }); else { const j = L.moju(e), l = e.toor || e.liik, sz = (e.krit ? 32 : 22) * (j > 0 ? 1.28 : j < 0 ? .8 : 1) * (L.puude ? .92 : 1); arv(e.x, e.y, e.z || 1.3, U.arv(n) + (e.krit ? '!' : ''), j < 0 ? TUHM[l] || TUHM.raud : e.krit ? '#ffdf6b' : VARV[l] || VARV.raud, Math.round(sz), { krit: e.krit, moju: j, T: (e.krit ? 1.1 : .85) + (j > 0 ? .2 : 0) }); if (j > 0 && pingid.length < 10) pingid.push({ x: e.x, y: e.y, v: VARV[l] || '#fff', t: .35 }); }
  });
  const sona = (e, t, v) => { if (L.seade('kahjuarvud') !== false) arv(e.x, e.y, (e.z || 1.4) + .2, t, v, 17, { sans: 1, T: .9 }); };
  L.on('mooda', e => { if (e.minule && e.tapne) sona(e, 'perfect dodge!', '#ffe9a8'); else sona(e, 'miss', '#c9c1b0'); }); L.on('torje', e => sona(e, 'block', '#d9dde6')); L.on('murdus', e => { const o = m.S && m.S.olendid.find(q => q.id === e.id); if (o) sona({ x: o.x, y: o.y, z: 2 }, 'off balance!', '#ffd27a'); });
  L.on('ravi', e => { const me = m.S && m.S.me; if (me && e.n >= 1 && L.seade('kahjuarvud') !== false) arv(me.x, me.y, 1.9, '+' + U.arv(e.n), '#9be07a', 18, {}); });
  L.on('kukkus', e => { if (e.h >= 3) pingid.push({ x: e.x, y: e.y, v: e.ese ? U.varv(e.ese) : '#fff', t: 0 }); }); const pingid = [];

  /* ---------- Mis on kangelase kõrval ---------- */
  let lt = 0, ohtT = -9; L.lahedal = null;
  const otsi = S => {
    const me = S.me; let b = null, bd = 1e9; L.ohtLahedal = false; for (const o of S.olendid) if (o.kes === 'kuri' && !o.surnud && !o.peidus && Math.abs(o.x - me.x) + Math.abs(o.y - me.y) < 9 && (o.arkvel || R.kaugus(o.x, o.y, me.x, me.y) < 4)) { L.ohtLahedal = true; break; }
    if (me.kannab) { const q = me.kannab; L.lahedal = { t: 'obj', id: q.id, tegu: 'maha', silt: '', x: me.x, y: me.y }; return; }      // süles õlgkuju: lüüa ei saa, seega on suur nupp ka võitluses „Maha“
    const KA = L.kasilAsjad ? L.kasilAsjad() : new Set(); for (const q of S.obj || []) { const ka = KA.has(q.id); if (!q.tegu || q.peidus || (!ka && (q.olek === 'lahti' || q.olek === 'katki' || q.tyhi)) || (q.elu > 0 && !q.oluline && q.tegu !== 'ava')) continue; const d0 = S._kaugus ? S._kaugus(q) : Math.max(0, R.kaugus(q.x, q.y, me.x, me.y) - .5), d = d0 - (ka ? 3 : 0); if (d0 < 1.7 && d < bd && (!q.toas || !S.naeb || S.naeb(me, q))) { bd = d; b = { t: 'obj', id: q.id, tegu: q.tegu, silt: q.silt, x: q.x, y: q.y }; } }
    for (const o of S.olendid) if (o.kes === 'npc' && !o.peidus && !o.vait) { const d = R.kaugus(o.x, o.y, me.x, me.y) - .4; if (d < 2 && d - .3 < bd && (!S.naeb || S.naeb(me, o))) { bd = d - .3; b = { t: 'olend', id: o.id, npc: o.npc || o.t, tegu: 'raagi', silt: o.nimi, x: o.x, y: o.y }; } }
    if (!b) for (const q of S.maas) if (q.ese && maas.has(q.id) && q.t > .35) { const d = R.kaugus(q.x, q.y, me.x, me.y); if (d < 1.9 && d < bd) { bd = d; b = { t: 'maas', id: q.id, tegu: 'korja', x: q.x, y: q.y }; } }
    // edasi viib ainult vajutus: läve juures on telefoni suur nupp „mine“, aga mitte kohe pärast kaklust, sest siis vajutab mängija veel löögiks
    if (L.ohtLahedal) ohtT = L.t; if (!b && (!L.puude || L.t - ohtT > 1.6)) for (const v of S.valjad || []) if (v.silt) { const d = Math.max(0, R.kaugus(v.x, v.y, me.x, me.y) - (v.r || 1)); if (d < (L.puude ? 1.2 : 3.5) && d < bd) { bd = d; b = { t: 'valja', id: v.id, tegu: 'mine', silt: v.silt, x: v.x, y: v.y }; } }
    L.lahedal = L.puude && L.ohtLahedal ? null : b;                          // võitluse ajal jääb ründenupp alati ründenupuks; leiu saab koputada nimest
  };

  L.sildikohad = () => [...maas.values()].filter(z => !z.peidus);         // testile: { x, y, w, h, n }
  /* mille silti (või asja) puudutati */
  const alad = []; L.sildiAlad = () => alad; L.viidad = () => alad.filter(a => a.t === 'valja');        // testile: { id, x, y, w, h, nh = nähtav kõrgus }
  L.silt = (px, py, varu_) => { let b = null, bd = varu_ == null ? 12 : varu_; for (const a of alad) { const dx = Math.max(0, a.x - px, px - a.x - a.w), dy = Math.max(0, a.y - py, py - a.y - a.h), d = Math.hypot(dx, dy) - (d0(a, px, py) ? .5 : 0) + (a.t === 'valja' ? 3 : 0);      // leid ja inimene on viidast ees
    if (d < bd) { bd = d; b = a; } } return b; };
  const d0 = (a, px, py) => px >= a.x && px <= a.x + a.w && py >= a.y && py <= a.y + a.h;

  /* boss või nimega koletis räägib: sõnad on all nagu subtiitrid (telefonis kirjade kohas, vt L.kirjakast), seal ei kata need bossi ega kangelast. L.ytlusKast() → kus need praegu on */
  const ytl = []; L.ytlusOota = () => { for (const q of ytl) q.paus = 1; }; L.ytlusUuesti = () => { for (const q of ytl) q.y = null; }; L.ytlusKast = () => { const q = ytl.find(z => z.y != null && !z.paus && z.el.style.visibility !== 'hidden'); if (!q) return null; const w = q.el.offsetWidth, h = q.el.offsetHeight; return { left: q.x - w / 2, right: q.x + w / 2, top: q.y, bottom: q.y + h }; }; L.on('utlus', e => { if (!e.tekst || !L.kihtTeated) return; for (const q of ytl.splice(0)) q.el.remove(); const el = U.h('div.tr-utlus', { klass: 'l-' + (e.laad || ''), role: 'status' }, e.laad === 'nimega' || !(m.S && m.S.boss) ? U.h('b', e.nimi || '') : null, U.h('span', e.tekst)); L.kihtTeated.append(el); ytl.push({ el, oid: e.oid, jutt: e.laad === 'jutt', t: 0, T: piira(2.4 + String(e.tekst).length * .052, 3.4, 7.5), x: null }); });
  L.igal(dt => {
    let tuhm = false; for (let i = ytl.length - 1; i >= 0; i--) {
      const q = ytl[i], S = m.S, su = L.avatud || !S; q.el.style.visibility = su ? 'hidden' : ''; if (!S || L.ekraaniNimi) { q.el.remove(); ytl.splice(i, 1); continue; } if (su) continue; q.t += dt; if (q.t > q.T) { q.el.remove(); ytl.splice(i, 1); continue; }
      if (q.paus) { q.el.style.opacity = 0; if (L.pealkiriEes && L.pealkiriEes()) continue; q.paus = 0; q.T += .4; q.t = 0; } if (q.y == null && L.puude && L.pealkiriEes && L.pealkiriEes()) { q.t = 0; continue; }      // telefonis on suur pealkiri samas kohas: sõnad tulevad kohe pärast seda
      if (!q.all) { q.all = 1; q.el.classList.add('all'); continue; } if (q.y == null) { const K = L.puude && L.kirjakast ? L.kirjakast() : null; q.k = K; q.el.style.maxWidth = K ? Math.round(K.p - K.v) + 'px' : ''; }
      const w = q.el.offsetWidth, h = q.el.offsetHeight; if (q.y == null) { const y = !q.k ? H - h - 92 : L.kirjakoht(h, q.el); q.tuhm = y == null; q.y = y == null ? q.k.b - h : y; } tuhm = tuhm || q.tuhm; q.x = q.k ? (q.k.v + q.k.p) / 2 : W / 2;
      q.el.style.transform = 'translate(' + (q.x - w / 2).toFixed(1) + 'px,' + q.y.toFixed(1) + 'px)'; q.el.style.opacity = Math.min(1, q.t * 4, (q.T - q.t) * 2.2).toFixed(2);
    } if (L.teatedTuhmiks) L.teatedTuhmiks(tuhm);
  });
  /* kellel on midagi öelda: kootud täht pea kohal (kuldne põhiloo, hele muu jutu jaoks) */
  const HV = new Map(); let hvAeg = -9; const huvi = o => { if (L.t - hvAeg > 1.2) { hvAeg = L.t; HV.clear(); } const n = o.npc || o.t; if (!HV.has(n)) { let v = 0; if (R.yl && R.yl.huvi) try { v = R.yl.huvi(m.K, n) || 0; } catch (e) { U.viga(e); } HV.set(n, v); } return HV.get(n); }; L.huvi = huvi; L.on('yl', () => { hvAeg = -9; });
  const TP = {}, TAHT7 = ['...#...', '.#.#.#.', '..###..', '###.###', '..###..', '.#.#.#.', '...#...']; const tahtP = v => { if (TP[v]) return TP[v]; const q = U.pildid.louend(66, 66), y = q.getContext('2d'); for (const [k, vv] of [[4, '#120a06'], [0, v > 1 ? '#ffc63d' : '#f4ead2']]) { y.fillStyle = vv; TAHT7.forEach((r, b) => { for (let a = 0; a < 7; a++) if (r[a] === '#') y.fillRect(5 + a * 8 - k, 5 + b * 8 - k, 8 + k * 2, 8 + k * 2); }); } return (TP[v] = q); };
  const riba = (x, y, w, h, k, v, jarel) => { x = Math.round(x); y = Math.round(y); c.fillStyle = 'rgba(8,4,3,.85)'; c.fillRect(x - 1, y - 1, w + 2, h + 2); if (jarel > k) { c.fillStyle = '#e9b06a'; c.fillRect(x + w * k, y, w * (jarel - k), h); } c.fillStyle = v; c.fillRect(x, y, w * k, h); c.fillStyle = 'rgba(255,255,255,.22)'; c.fillRect(x, y, w * k, 1); };
  const jarelk = new Map(), nimeL = [];
  let puhas = true;
  L.igal(dt => {
    const S = m.S, M = m.M; if (!S || !S.me || !M || !M.ekraanil || !m.K || L.ekraaniNimi || !W) { if (!puhas) { c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height); puhas = true; } alad.length = 0; return; }
    if (L.avatud && L.t % .25 > dt && !puhas) return;                        // paneeli all ei ole vaja iga kaadrit
    puhas = false; const me = S.me, su = ((M.kaamera && M.kaamera.suum) || 1) / L.z, o0 = L.ekr(me.x, me.y, 0), g0 = R.geo.ekraanil(me.x, me.y, 0); nx = o0[0] - g0[0] * su; ny = o0[1] - g0[1] * su; c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, H); alad.length = 0;
    const E = (x, y, z) => { const p = R.geo.ekraanil(x, y, z || 0); return [p[0] * su + nx, p[1] * su + ny]; };
    lt -= dt; if (lt <= 0) { lt = .12; otsi(S); } kirjad = L.kirjakastid ? L.kirjakastid() : [];
    if (L.teejuht) L.teejuht(c, E, su, dt);
    const juhtO = L.juhtOlend ? L.juhtOlend() : null, juhtV = L.juhtValju ? L.juhtValju() : null;
    // eluribad ja nimed. Kes on kinnises majas (katus peal), selle nimi ootab ukse kohal: sinna vajutades läheb kangelane sisse
    const uksel = {};
    for (const o of S.olendid) {
      if (o === me || o.surnud || o.peidus || o.vait) continue; const p = E(o.x, o.y, (o.korgus || 1.75) * (o.m || 1) + .18 + (o.z || 0)); if (p[0] < -60 || p[0] > W + 60 || p[1] < -30 || p[1] > H + 40) continue;
      const mj = o.kes === 'npc' && M.maja ? M.maja(o.x, o.y) : null; if (mj && mj.k < .5) { const du = R.kaugus(mj.uks.x, mj.uks.y, me.x, me.y); if (du > 11) continue; const n = uksel[mj.id] = (uksel[mj.id] || 0) + 1, s = silt(o.nimi || o.t, '#ffe2a8', 0, 'npc'), q = E(mj.uks.x, mj.uks.y - .5, 2.35), hv = huvi(o), x = piira(q[0], s.w / 2 + 4, W - s.w / 2 - 4), y = q[1] - (n - 1) * (s.h + 5), al = piira((11 - du) / 2, 0, 1) * (1 - mj.k * 2); if (!teksti(s, x, y)) pane(s, x, y, al); if (hv && o !== juhtO) { c.globalAlpha = al; c.drawImage(tahtP(hv), Math.round(x - s.w / 2 - 25), Math.round(y - 11), 22, 22); c.globalAlpha = 1; } alad.push({ x: x - s.w / 2, y: y - s.h / 2, w: s.w, h: s.h + (n === 1 ? 10 : 0), t: 'olend', id: o.id, npc: o.npc || o.t }); continue; }
      if (o.kes === 'npc') { const s = silt(o.nimi || o.t, '#ffe2a8', 0, 'npc'), d = R.kaugus(o.x, o.y, me.x, me.y), x = p[0] > -14 && p[0] < W + 14 ? piira(p[0], s.w / 2 + 4, W - s.w / 2 - 4) : p[0], hv = huvi(o); if (d < 11) { if (!teksti(s, x, p[1] - 12)) pane(s, x, p[1] - 12, piira((11 - d) / 2, 0, 1)); alad.push({ x: x - s.w / 2, y: p[1] - 12 - s.h / 2, w: s.w, h: s.h + 70 * su, nh: s.h, t: 'olend', id: o.id, npc: o.npc || o.t }); } if (hv && o !== juhtO) c.drawImage(tahtP(hv), Math.round(x - 12), Math.round(p[1] - (d < 11 ? 51 : 32) + Math.sin(L.t * 2.6 + o.x) * 2.5), 24, 24); continue; }
      if (o.kes === 'sober') { const v = L.sobraVarv ? L.sobraVarv(o.pid) : '#8fdcff', s = silt(o.nimi || 'Friend', v, 0, 'sober'); pane(s, p[0], p[1] - 10, o.eemal ? .5 : 1); riba(p[0] - 21, p[1], 42, 4, piira(o.elu / o.eluMax, 0, 1), v, 0); continue; }
      if (o.kes === 'sobrake') continue;
      const na = M.naha ? M.naha(o.id) : 1;                                  // riba ja nimi ilmuvad ja kaovad koos olendiga: läbi seina ega pimedusest nad ei paista
      if (o.kes === 'kaaslane') { if (o.elu < o.eluMax && na > .03) { c.globalAlpha = na; riba(p[0] - 15, p[1], 30, 3, piira(o.elu / o.eluMax, 0, 1), '#7fbf5a', 0); c.globalAlpha = 1; } continue; }
      if (o.boss || (!o.eliit && o.elu >= o.eluMax)) continue; const k = piira(o.elu / (o.eluMax || 1), 0, 1), w = o.eliit ? 54 : 34; let j = jarelk.get(o.id); j = j == null || j < k ? k : Math.max(k, j - dt * .8); jarelk.set(o.id, j); if (na < .03) continue; c.globalAlpha = na; riba(p[0] - w / 2, p[1], w, o.eliit ? 5 : 4, k, '#c8382a', j); if (U.votmega(o)) U.votike(c, p[0] - w / 2 - 13, p[1] + 2.5, 1); c.globalAlpha = 1;
      if (o.eliit && o.arkvel && o.nimi) nimeL.push(silt(o.nimi, o.eliit > 1 ? '#ffdc6b' : '#9cc6ff', 0, 'e'), p[0], p[1] - 15, na);
    }
    for (let i = 0; i < nimeL.length; i += 4) pane(nimeL[i], nimeL[i + 1], nimeL[i + 2], nimeL[i + 3]); nimeL.length = 0;      // nimed pärast ribasid: kõrval seisja riba ei tohi nime läbi kriipsutada
    if (jarelk.size > 300) jarelk.clear();
    // asjade sildid: lähim ja hiire all olev. Süles kujul on silt ainult arvutis ja ainult siis, kui ta on oma maal: telefonis ütleb sama suur nupp
    const nai = (q, sees) => { const A = R.ASJAD && R.ASJAD[String(q.p || '').replace(/\d+$/, '')], p = E(q.x, q.y, Math.min(2.6, (A && A.h) || 1) + .3), s = silt(q.kandja ? 'Set down' : q.silt || { ava: 'Open', loe: 'Read', kasuta: 'Use', mine: 'Go', raagi: 'Talk' }[q.tegu] || '', '#ffe2a8', 0, 'obj'); if (q.silt || sees) { if (!teksti(s, p[0], p[1] - 10)) pane(s, p[0], p[1] - 10); alad.push({ x: p[0] - s.w / 2, y: p[1] - 10 - s.h / 2, w: s.w, h: s.h, t: 'obj', id: q.id }); } };
    const lah = L.lahedal, hov = L.hover; for (const q of S.obj || []) { if (!q.tegu || q.peidus || (q.kandja && !(q.kandja === me && !L.puude && q.kodu && R.piir.lapp(S, me.x, me.y) === q.kodu)) || q.olek === 'lahti' || q.olek === 'katki') continue; const on = (lah && lah.t === 'obj' && lah.id === q.id) || (hov && hov.t === 'obj' && hov.id === q.id); if (on || (q.tegu === 'mine' && q.silt && R.kaugus(q.x, q.y, me.x, me.y) < 9)) nai(q, on); }
    // väljapääsud: viit on näha juba kaugelt; kui väljapääs ise ekraanile ei mahu, ootab viit serval
    if (L.t > kastT) { kastT = L.t + .5; kastid = L.hudKastid ? L.hudKastid() : []; }
    for (const v of S.valjad || []) {
      if (!v.silt) continue; const d = R.kaugus(v.x, v.y, me.x, me.y), le = v.lai ? 1.7 : 0, p = E(v.x + v.a * le, v.y + v.b * le, v.lai ? 2.0 : 1.5), vaja = p[0] > 0 && p[0] < W && p[1] > 0 && p[1] < H ? 24 : L.ohtLahedal ? 0 : 17; let z = viidad.get(v.id); if (d > vaja) { if (z) viidad.delete(v.id); continue; }
      const laheb = me.teeSiht && me.teeSiht.k === 'valju' && me.teeSiht.q === v, siin = !!lah && lah.t === 'valja' && lah.id === v.id, on = laheb || (hov && hov.t === 'valja' && hov.id === v.id), uks = !v.teel, leek = juhtV && juhtV.id === v.id ? (juhtV.pea ? 1 : 0) : null, s0 = viit(v.silt, uks ? TAU / 4 : Math.atan2((v.a - v.b) * 16, (v.a + v.b) * 32), on, leek), [x, y] = viidaKoht(p[0], p[1], s0), eemal = p[0] < 4 || p[0] > W - 4 || p[1] < 4 || p[1] > H - 4, nihkes = eemal || Math.abs(x - p[0]) + Math.abs(y - p[1]) > 130, s = nihkes ? viit(v.silt, Math.atan2(p[1] - y, p[0] - x), on, leek, 1) : s0; v.hele = on ? 1 : siin ? .6 : 0;
      if (!z) viidad.set(v.id, (z = { dx: x - p[0], dy: y - p[1], a: 0 })); const kk = Math.min(1, dt * 10); z.dx += (x - p[0] - z.dx) * kk; z.dy += (y - p[1] - z.dy) * kk; z.a = Math.min(1, z.a + dt * 4, (vaja - d) / 2 + .15); const u = nihkes ? piira(p[0] + z.dx, s.w / 2 + 4, W - s.w / 2 - 4) : p[0] + z.dx, w = nihkes ? piira(p[1] + z.dy, s.h / 2 + 4, H - s.h / 2 - 4) : p[1] + z.dy; pane(s, u, w, z.a); if (siin && !L.puude) pane(klahvF(), u, w + s.h / 2 + 12, z.a);
      alad.push({ x: u - s.w / 2, y: w - s.h / 2, w: s.w, h: nihkes ? s.h : s.h + 44 * su, nh: s.h, t: 'valja', id: v.id });
    }
    // leiud
    paiguta(S, su); const servad = [];
    for (const q of S.maas) { const z = maas.get(q.id); if (!z) continue; const x = z.x + nx + z.w / 2, y = z.y + ny + z.h / 2, ax = z.px + nx, ay = z.py + ny, sees = x > -20 && x < W + 20 && y > -10 && y < H + 10; if (z.hr >= 3 && !(ax > 0 && ax < W && ay > 0 && ay < H)) servad.push([ax, ay, z.v]); if (!sees || z.peidus) continue; const t = L.t - z.t0, s = silt(z.n, z.v, z.hr), hh = hov && hov.t === 'maas' && hov.id === q.id;
      if (z.hr >= 3) { const g = c.createLinearGradient(0, ay - 170, 0, ay); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, z.v); c.globalCompositeOperation = 'lighter'; c.globalAlpha = (.26 + .1 * Math.sin(L.t * 3 + q.id)) * piira(t * 3, 0, 1); c.fillStyle = g; c.beginPath(); c.moveTo(ax - 2, ay - 170); c.lineTo(ax + 2, ay - 170); c.lineTo(ax + 13, ay); c.lineTo(ax - 13, ay); c.closePath(); c.fill(); c.globalAlpha *= .8; c.fillRect(ax - 1.5, ay - 170, 3, 170); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; }
      const k = t < .28 ? 1 + .35 * Math.sin(t / .28 * Math.PI) : hh ? 1.06 : 1; pane(s, x, y, piira(t * 6, 0, 1), k); if (hh) { c.strokeStyle = '#fff1d0'; c.lineWidth = 1.5; c.strokeRect(x - z.w / 2 - 1.5, y - z.h / 2 - 1.5, z.w + 3, z.h + 3); } alad.push({ x: x - z.w / 2, y: y - z.h / 2, w: z.w, h: z.h, t: 'maas', id: q.id }); }
    for (const [ax, ay, v] of servad.slice(0, 6)) { const a = Math.atan2(ay - H / 2, ax - W / 2), k = Math.min((W / 2 - 26) / Math.abs(Math.cos(a) || 1e-3), (H / 2 - 30) / Math.abs(Math.sin(a) || 1e-3)), x = W / 2 + Math.cos(a) * k, y = H / 2 + Math.sin(a) * k; c.save(); c.translate(x, y); c.rotate(a); c.globalAlpha = .7 + .3 * Math.sin(L.t * 5); c.shadowColor = v; c.shadowBlur = 12; c.fillStyle = v; c.beginPath(); c.moveTo(13, 0); c.lineTo(-6, -9); c.lineTo(-1, 0); c.lineTo(-6, 9); c.closePath(); c.fill(); c.restore(); }
    for (let i = pingid.length - 1; i >= 0; i--) { const q = pingid[i]; q.t += dt; if (q.t > .9) { pingid.splice(i, 1); continue; } const p = E(q.x, q.y, 0), k = q.t / .9; c.strokeStyle = q.v; c.globalAlpha = 1 - k; c.lineWidth = 3 * (1 - k) + .5; c.beginPath(); c.ellipse(p[0], p[1], 12 + 70 * k, 6 + 35 * k, 0, 0, TAU); c.stroke(); c.globalAlpha = 1; }
    // kahjuarvud
    for (const [k, d] of dot) { d.t -= dt; if (d.t <= 0) { dot.delete(k); const n = Math.round(d.n); if (n >= 1) arv(d.e.x, d.e.y, (d.e.z || 1.3) - .1, U.arv(n), d.e.minule ? '#ff8a70' : VARV[d.e.liik] || '#fff', 16, { T: .7, alla: d.e.minule }); } }
    for (let i = arvud.length - 1; i >= 0; i--) { const a = arvud[i]; a.t += dt; if (a.t >= a.T) { arvud.splice(i, 1); if (varu.length < 40) varu.push(a.q); continue; } const k = a.t / a.T, p = E(a.x, a.y, a.z), y = p[1] + a.dy + (a.alla ? 26 * k * k + 8 * k - 14 : -46 * (1 - Math.pow(1 - k, 2.2))), s = a.krit ? (a.t < .12 ? 2 - a.t / .12 : 1) : a.t < .08 ? .6 + a.t / .08 * .4 : 1; c.globalAlpha = k > .65 ? (1 - k) / .35 : 1; const w = a.w * s, h = a.h * s; c.drawImage(a.q, p[0] + a.dx - w / 2, y - h / 2, w, h); } c.globalAlpha = 1;
  });
};
if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(typeof window !== 'undefined' ? window : globalThis);
