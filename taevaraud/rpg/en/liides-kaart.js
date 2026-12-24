/* Tehtud skriptiga rpg/inglise/tolge.js failist demo/rpg/liides-kaart.js. Ära muuda käsitsi. */
'use strict';
/* Taevaraud, liides: minikaart, selle paiga kaart (avastatud osa M.nahtud järgi) ja kaardipaneel. Saare kaart on failis liides-saar.js. Alade nimed ja kohad: R.maailm.alad. */
(function (G) {
const R = G.RPG = G.RPG || {}, U = R.liides = R.liides || {}; U.osad = U.osad || {};
const TAU = Math.PI * 2, piira = (v, a, b) => (v < a ? a : v > b ? b : v), H = Math.hypot, num = v => (typeof v === 'number' && isFinite(v) ? v : 0);

/* ---------- Ruudustiku pilt: iga avastatud ruut värvitakse üks kord ---------- */
const PV = { meri: [38, 58, 74], rabavesi: [46, 52, 50], tee: [150, 124, 88], munakivi: [140, 130, 112], laudtee: [158, 124, 78], liiv: [150, 134, 98], muru: [84, 90, 58], kulu: [122, 112, 70], mets: [66, 72, 46], sammal: [72, 86, 52], turvas: [66, 56, 44], muda: [92, 76, 56], pold: [112, 90, 60], lehed: [128, 100, 52], muld: [98, 76, 56], vaip: [120, 46, 40], taevapind: [90, 44, 36], klaas: [92, 98, 104], hall: [120, 128, 124] };
/* Pehme värvitempel: naaberruutude värvid sulavad kokku ja kandilisi ruute ei paista */
const SS = 8, templid = new Map(), tempel = (r, g, b) => { const k = (r >> 2) + ',' + (g >> 2) + ',' + (b >> 2); let t = templid.get(k); if (!t) { t = U.pildid.louend(24, 24); const c = t.getContext('2d'), q = c.createRadialGradient(12, 12, 3, 12, 12, 12), v = r + ',' + g + ',' + b; q.addColorStop(0, 'rgba(' + v + ',1)'); q.addColorStop(.5, 'rgba(' + v + ',.92)'); q.addColorStop(1, 'rgba(' + v + ',0)'); c.fillStyle = q; c.fillRect(0, 0, 24, 24); templid.set(k, t); } return t; };
U.Ruudukaart = function () {
  let ala = null, nah = null, cv = null, c = null, suur = null, pc = null, n = 0, teada = null; const S = 3;
  const t = {
    get pilt() { return cv; }, get suur() { return suur; }, S, SS,
    uuenda(a, nahtud) {
      if (!a || !a.w) return false; if (a !== ala || nahtud !== nah) { ala = a; nah = nahtud; cv = U.pildid.louend(a.w * S, a.h * S); c = cv.getContext('2d'); suur = U.pildid.louend(a.w * SS, a.h * SS); pc = suur.getContext('2d'); teada = new Uint8Array(a.w * a.h); n = 0; }
      if (!nah) return false; const w = ala.w, N = w * ala.h; let uusi = 0; for (let i = 0; i < N; i++) if (nah[i] && !teada[i]) { teada[i] = 1; uusi++; ruut(i % w, Math.floor(i / w), i); } n += uusi; return uusi > 0;
    }
  };
  const sein = (x, y) => x >= 0 && y >= 0 && x < ala.w && y < ala.h && (ala.tokk[y * ala.w + x] === 1);
  function ruut(x, y, i) {
    const k = ala.tokk ? ala.tokk[i] : 0, p = ala.pinnad ? ala.pinnad[ala.pind[i]] : null, v = PV[p] || (ala.sees ? [104, 96, 86] : [92, 92, 70]), se = ala.sein && ala.sein[i], hj = ((Math.imul(x * 374761 + y * 668265, 1274126177) >>> 8) & 255) / 255; let f = null; if (k === 4) return; const pane = (a, m) => { const q = m * (1.10 + hj * .14), t = tempel(Math.min(255, a[0] * q) | 0, Math.min(255, a[1] * q) | 0, Math.min(255, a[2] * q) | 0), z = SS * 2.3; pc.drawImage(t, (x + .5) * SS - z / 2, (y + .5) * SS - z / 2, z, z); }, ring = (a, b, r, varv) => { pc.fillStyle = varv; pc.beginPath(); pc.arc((x + a) * SS, (y + b) * SS, r * SS, 0, TAU); pc.fill(); };
    if (k === 3) { f = [34, 56, 72]; pane([34, 62, 80], 1); } else if (k === 1) { if (se || ala.sees) { let serv = false; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!sein(x + a, y + b)) serv = true; if (!serv) return; f = [206, 186, 148]; pc.fillStyle = '#17110c'; pc.fillRect(x * SS - .5, y * SS - .5, SS + 1, SS + 1); pc.fillStyle = '#cdb98f'; if (!sein(x + 1, y)) pc.fillRect((x + 1) * SS - 1.6, y * SS - .5, 1.6, SS + 1); if (!sein(x - 1, y)) pc.fillRect(x * SS, y * SS - .5, 1.6, SS + 1); if (!sein(x, y + 1)) pc.fillRect(x * SS - .5, (y + 1) * SS - 1.6, SS + 1, 1.6); if (!sein(x, y - 1)) pc.fillRect(x * SS - .5, y * SS, SS + 1, 1.6); } else { f = [44, 50, 34]; pane(v, .62); ring(.5 + (hj - .5) * .3, .5 + ((hj * 7) % 1 - .5) * .3, .62, 'rgba(12,16,10,.55)'); ring(.42 + (hj - .5) * .3, .58 + ((hj * 7) % 1 - .5) * .3, .50, hj > .7 ? '#6b5a26' : hj > .35 ? '#3c4a26' : '#2f3f27'); ring(.32 + (hj - .5) * .3, .68 + ((hj * 7) % 1 - .5) * .3, .22, hj > .7 ? '#8d7634' : '#566636'); } } else if (k === 2) { f = v.map(q => q * .72); pane(v, .9); ring(.5, .5, .26, 'rgba(20,16,12,.42)'); } else { f = v; pane(v, 1); }
    c.fillStyle = 'rgb(' + f.map(q => Math.round(q * (se && k === 1 ? 1 : .86))).join() + ')'; c.fillRect(x * S, y * S, S, S);
  }
  return t;
};

/* mis selles paigas kaardil näha on: [{ x, y, t, silt }] */
const margid = (L, mini) => {
  const m = L.m, S = m.S, v = [], nah = m.M && m.M.nahtud, a = m.ala; if (!S || !a) return v; const on = (x, y) => { if (!nah) return true; const i = Math.floor(y) * a.w + Math.floor(x); return !!nah[i]; };
  for (const q of S.valjad || a.valjad || []) if (on(q.x, q.y)) v.push({ x: q.x, y: q.y, t: 'uks', silt: q.silt || (R.maailm && R.maailm.alad && R.maailm.alad[q.ala] || {}).nimi });
  for (const q of S.obj || []) { if (q.peidus || !on(q.x, q.y)) continue; const p = String(q.p || ''); if (p === 'teekivi') v.push({ x: q.x, y: q.y, t: 'teekivi', on: q.olek === 'sees', silt: 'Waystone' }); else if (/^kirst/.test(p) && q.olek === 'kinni') v.push({ x: q.x, y: q.y, t: 'kirst' }); else if (/^trepp|^luugike/.test(p) && q.tegu) v.push({ x: q.x, y: q.y, t: 'uks', silt: q.silt }); }
  for (const o of S.olendid) { if (o === S.me || o.surnud || o.peidus) continue; if (o.kes === 'npc') v.push({ x: o.x, y: o.y, t: 'npc', silt: o.nimi, hv: L.huvi ? L.huvi(o) : 0 }); else if (o.kes === 'kaaslane') v.push({ x: o.x, y: o.y, t: 'kaaslane' }); else if (o.kes === 'kuri' && (o.arkvel || (S.P && S.P.jaljekytt && (o.eliit || o.boss))) && (mini || on(o.x, o.y))) v.push({ x: o.x, y: o.y, t: o.boss ? 'boss' : o.eliit ? 'eliit' : 'kuri' }); }
  for (const q of S.maas) if (q.h >= 3) v.push({ x: q.x, y: q.y, t: 'leid', c: U.varv(q.ese || q) });
  for (const y of L.ylesanded()) { const s = y.siht || {}; let p = null; if (s.k === 'raagi') { const o = S.olendid.find(z => z.kes === 'npc' && !z.peidus && (z.npc || z.t) === s.npc); if (o) p = o; } else if (s.k === 'joua') { if (s.ala === a.id && s.koht && a.kohad && a.kohad[s.koht]) p = a.kohad[s.koht]; else if (s.ala !== a.id) { const tee = L.teele(a.id, s.ala), q = (S.valjad || a.valjad || []).find(z => z.ala === tee); if (q) p = q; } } else if (s.k === 'loe' || s.k === 'kasuta') p = (S.obj || []).find(z => !z.peidus && ((s.kiri && z.kiri === s.kiri) || (s.obj && (z.id === s.obj || (z.andmed && z.andmed.obj === s.obj))))); else if (s.k === 'tapa') p = S.olendid.find(o => o.t === s.t && o.boss && !o.surnud); if (p && isFinite(p.x)) v.push({ x: p.x, y: p.y, t: 'siht', pea: y.pea }); }
  return v;
};
const joonistaMark = (c, q, x, y, k, t) => {
  const romb = (r, f, s) => { c.beginPath(); c.moveTo(x, y - r); c.lineTo(x + r, y); c.lineTo(x, y + r); c.lineTo(x - r, y); c.closePath(); if (f) { c.fillStyle = f; c.fill(); } if (s) { c.strokeStyle = s; c.lineWidth = 1.3 * k; c.stroke(); } }, ring = (r, f, s) => { c.beginPath(); c.arc(x, y, r, 0, TAU); if (f) { c.fillStyle = f; c.fill(); } if (s) { c.strokeStyle = s; c.lineWidth = 1.3 * k; c.stroke(); } };
  switch (q.t) {
    case 'uks': c.fillStyle = '#f4ead2'; c.strokeStyle = '#1c120a'; c.lineWidth = 1.4 * k; c.beginPath(); c.moveTo(x - 4 * k, y + 5 * k); c.lineTo(x - 4 * k, y - 2 * k); c.arc(x, y - 2 * k, 4 * k, Math.PI, 0); c.lineTo(x + 4 * k, y + 5 * k); c.closePath(); c.fill(); c.stroke(); break;
    case 'teekivi': romb(5.5 * k, q.on ? '#ffc56b' : '#8c8a86', '#1c120a'); break; case 'kirst': c.fillStyle = '#e2b44c'; c.strokeStyle = '#1c120a'; c.lineWidth = 1.2 * k; c.fillRect(x - 4 * k, y - 3 * k, 8 * k, 6 * k); c.strokeRect(x - 4 * k, y - 3 * k, 8 * k, 6 * k); break;
    case 'npc': ring((q.hv ? 4.4 : 3.6) * k, q.hv > 1 ? '#ffc63d' : q.hv ? '#f4ead2' : '#9fd58a', '#16240f'); break; case 'kaaslane': ring(2.6 * k, '#7fb8d8', '#0f1c24'); break; case 'kuri': ring(2.4 * k, '#e04a34', null); break; case 'eliit': ring(3.4 * k, '#ff7a4a', '#2a0a04'); break; case 'boss': romb(6.5 * k, '#ff3d22', '#2a0a04'); break; case 'leid': romb((3.4 + Math.sin(t * 5)) * k, q.c, '#1c120a'); break;
    case 'siht': { const r = (6 + 1.4 * Math.sin(t * 4)) * k; c.save(); c.translate(x, y); c.fillStyle = q.pea ? '#ffcf5a' : '#bcd6ff'; c.strokeStyle = '#1c120a'; c.lineWidth = 1.4 * k; c.beginPath(); for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, d = i % 2 ? r * .5 : r; c.lineTo(Math.cos(a) * d, Math.sin(a) * d); } c.closePath(); c.fill(); c.stroke(); c.restore(); break; }
  }
};
const joonistaMina = (c, S, x, y, k) => { const a = S.me.suund || 0, d = R.geo.ekraanil(Math.cos(a), Math.sin(a), 0), n = Math.atan2(d[1], d[0]); c.save(); c.translate(x, y); c.rotate(n); c.fillStyle = '#fff'; c.strokeStyle = '#1c0d06'; c.lineWidth = 1.6 * k; c.beginPath(); c.moveTo(7 * k, 0); c.lineTo(-5 * k, -4.8 * k); c.lineTo(-2.5 * k, 0); c.lineTo(-5 * k, 4.8 * k); c.closePath(); c.fill(); c.stroke(); c.restore(); };

U.osad.kaart = L => {
  const h = U.h, m = L.m, RK = L.ruudukaart = new U.Ruudukaart();
  /* esimene samm teel alast a alasse b (laiuti otsing naabrite kaudu) */
  L.teele = (a, b) => { const A = R.maailm && R.maailm.alad; if (!A || !A[a] || a === b) return null; const eel = { [a]: null }, jrk = [a]; while (jrk.length) { const x = jrk.shift(); if (x === b) { let y = b; while (eel[y] !== a && eel[y] != null) y = eel[y]; return y; } for (const n of (A[x] && A[x].naabrid) || []) if (!(n in eel)) { eel[n] = x; jrk.push(n); } } return null; };

  /* ---------- Minikaart ---------- */
  const cv = L.miniCv, c = cv.getContext('2d'); let kt = 0, ut = 0; L.igal(dt => {
    const S = m.S, M = m.M; if (!S || !m.K || L.ekraaniNimi || !m.ala || L.avatud) return; ut -= dt; if (ut <= 0) { ut = .35; RK.uuenda(m.ala, (M && M.nahtud) || null); } kt -= dt; if (kt > 0) return; kt = .085;
    const px = parseFloat(getComputedStyle(L.miniEl).width) * .9 || 80, d = U.dpr(), n = Math.round(px * d); if (cv.width !== n) cv.width = cv.height = n; const k = d * (px > 110 ? 2.5 : 1.95), me = S.me, C = n / 2, s = RK.S; c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#0c0a08'; c.fillRect(0, 0, n, n); if (!RK.pilt) return; const X = (x, y) => [C + ((x - me.x) + (y - me.y)) * k, C + ((x - me.x) - (y - me.y)) * k / 2];
    const o = X(0, 0); c.setTransform(k / s, k / 2 / s, k / s, -k / 2 / s, o[0], o[1]); c.imageSmoothingEnabled = true; c.drawImage(RK.pilt, 0, 0); c.setTransform(1, 0, 0, 1, 0, 0);
    for (const q of margid(L, true)) { let [x, y] = X(q.x, q.y); const dd = H(x - C, y - C), r = C - 7 * d; if (dd > r) { if (q.t !== 'siht' && q.t !== 'boss') continue; x = C + (x - C) / dd * r; y = C + (y - C) / dd * r; } joonistaMark(c, q, x, y, d * .95, L.t); } joonistaMina(c, S, C, C, d);
    const g = c.createRadialGradient(C, C, C * .72, C, C, C); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.7)'); c.fillStyle = g; c.fillRect(0, 0, n, n);
  });

  const leiaAla = s => { if (!s) return null; if (s.k === 'raagi') { const t = R.lugu && R.lugu.tegelased && R.lugu.tegelased[s.npc]; return t && t.ala; } if (s.k === 'loe' || s.k === 'kasuta' || s.k === 'leia') { const p = R.lugu && R.lugu.paigutus && R.lugu.paigutus.find(q => (s.kiri && q.kiri === s.kiri) || (s.obj && (q.id === s.obj)) || (s.asi && q.asi === s.asi)); return p && p.ala; } if (s.k === 'tapa') { const A = (R.maailm && R.maailm.alad) || {}; return Object.keys(A).find(i => A[i].boss === s.t) || ((R.lugu && R.lugu.nimegaKoletised && R.lugu.nimegaKoletised[s.t]) || {}).ala; } return null; }; L.leiaAla = leiaAla;

  /* ---------- Selle paiga kaart ---------- */
  const paik = (O, kast) => {
    const el = h('div.tr-saar', { klass: 'tr-ilmakaart' }), cv2 = h('canvas', { style: 'position:absolute;inset:0;width:100%;height:100%' }), c2 = cv2.getContext('2d'); el.append(cv2, h('div.tr-kaardiaar')); kast.append(el); const S = m.S, a = m.ala; let k = 6.5, ox = 0, oy = 0, elus = true; RK.uuenda(a, m.M && m.M.nahtud);
    const rida = O.rida, A = R.maailm && R.maailm.alad && a && R.maailm.alad[a.id], M = U.kohamargid, yl = a ? L.ylesanded().filter(q => { const s = q.siht || {}; return (s.ala || leiaAla(s)) === a.id; }).slice(0, 2) : [], leek = q => { const e = document.createElement('span'); e.className = 'leek'; e.innerHTML = M.leek(q.pea ? 'pea' : 'korval'); return e; }; let ees = null;
    U.tyhjenda(rida); rida.className = 'tr-koharida siin'; if (a) rida.append(h('div.tr-kohaylal', h('div.tr-kohakirjeldus', h('h3', a.nimi || (A && A.nimi)), h('p', (A && A.lyhi) || ''))), ...yl.map(q => h('p.tr-kohasiht', leek(q), h('span', h('b', q.nimi), q.tekst ? ': ' + q.tekst : '')))); el.insertAdjacentHTML('beforeend', M.YHIS);
    const nupp = (silt, d, fn) => { const b = h('button', { 'aria-label': silt, title: silt, onclick: L.klops(() => { L.heli('klops'); fn(); }) }); b.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.400" stroke-linecap="round"><path d="' + d + '"/></svg>'; return b; }, suum = z => { const kk = piira(k * z, 2.5, 12); ox *= kk / k; oy *= kk / k; k = kk; joonista(); }, nupud = h('div.tr-kaardinupud', L.lai || L.madal ? nupp('Zoom in', 'M12 5v14M5 12h14', () => suum(1.3)) : null, L.lai || L.madal ? nupp('Zoom out', 'M5 12h14', () => suum(1 / 1.3)) : null, nupp('Centre', 'M12 3v4M12 17v4M3 12h4M17 12h4M12 9a3 3 0 1 0 .01 0', () => { ox = oy = 0; joonista(); })); el.append(nupud, rida);
    /* mis kaardi peal ees on: nimed sinna alla ei lähe */
    const katab = () => { if (ees) return ees; const er = el.getBoundingClientRect(), z = er.width / el.clientWidth || 1; return (ees = [O.pais, rida, nupud].filter(e => e && e.offsetWidth).map(e => { const r = e.getBoundingClientRect(); return [(r.left - er.left) / z - 4, (r.top - er.top) / z - 4, (r.right - er.left) / z + 4, (r.bottom - er.top) / z + 4]; })); };
    const joonista = () => {
      if (!elus || !S) return; const d = U.dpr(), W = el.clientWidth, HH = el.clientHeight; if (!W) return; if (cv2.width !== Math.round(W * d) || cv2.height !== Math.round(HH * d)) { cv2.width = Math.round(W * d); cv2.height = Math.round(HH * d); } c2.setTransform(d, 0, 0, d, 0, 0); c2.clearRect(0, 0, W, HH); const me = S.me, X = (x, y) => [W / 2 + ox + ((x - me.x) + (y - me.y)) * k, HH / 2 + oy + ((x - me.x) - (y - me.y)) * k / 2], o = X(0, 0), s = RK.S;
      const t = performance.now() / 1000, z = RK.SS; void s; if (RK.suur) { c2.save(); c2.transform(k / z, k / 2 / z, k / z, -k / 2 / z, o[0], o[1]); c2.imageSmoothingQuality = 'high'; c2.drawImage(RK.suur, 0, 0); c2.restore(); }
      const V = margid(L, false), mp = X(me.x, me.y), kst = katab().concat([[mp[0] - 14, mp[1] - 14, mp[0] + 14, mp[1] + 14]]), P2 = V.map(q => X(q.x, q.y)); V.forEach((q, i) => { const [x, y] = P2[i]; kst.push([x - 9, y - 9, x + 9, y + 9]); joonistaMark(c2, q, x, y, 1.5, t); }); c2.textBaseline = 'middle'; c2.textAlign = 'left';
      const TAHTIS = { siht: 5, uks: 4, teekivi: 3, npc: 2 }; V.map((q, i) => [q, P2[i]]).filter(q => q[0].silt && TAHTIS[q[0].t]).sort((a, b) => TAHTIS[b[0].t] - TAHTIS[a[0].t] || num(b[0].hv) - num(a[0].hv)).forEach(([q, [x, y]]) => {
        if (x < -40 || y < -40 || x > W + 40 || y > HH + 40) return; const uks = q.t === 'uks', f = uks ? 17 : 15.5; c2.font = '600 ' + f + "px 'Grenze Gotisch',serif"; const w = c2.measureText(q.silt).width + 15, hh = uks ? 25 : 22; let on = null; for (const [a, b] of [[-w / 2, 12], [13, -hh / 2], [-w - 13, -hh / 2], [-w / 2, -hh - 12], [9, 9], [-w - 9, 9], [9, -hh - 9], [-w - 9, -hh - 9]]) { const v = [x + a, y + b, x + a + w, y + b + hh]; if (v[0] > 4 && v[2] < W - 4 && v[1] > 4 && v[3] < HH - 4 && !kst.some(z2 => v[0] < z2[2] && z2[0] < v[2] && v[1] < z2[3] && z2[1] < v[3])) { on = v; break; } } if (!on) return;
        kst.push([on[0] - 2, on[1] - 2, on[2] + 2, on[3] + 2]); const tx = on[0] + 7.5, ty = on[1] + hh / 2 + 1; c2.lineJoin = 'round'; c2.strokeStyle = 'rgba(4,4,4,.42)'; c2.lineWidth = 8; c2.strokeText(q.silt, tx, ty); c2.strokeStyle = 'rgba(4,4,4,.92)'; c2.lineWidth = 3.2; c2.strokeText(q.silt, tx, ty); c2.fillStyle = uks ? '#d3dbe1' : q.hv > 1 ? '#ffd873' : '#f3e4bf'; c2.fillText(q.silt, tx, ty); });
      const p = X(me.x, me.y); joonistaMina(c2, S, p[0], p[1], 1.7);
    };
    let g = null; const P = new Map(); el.addEventListener('pointerdown', e => { if (e.target.closest('button,.tr-koharida')) return; e.preventDefault(); try { el.setPointerCapture(e.pointerId); } catch (er) { /* ei sega */ } const p = L.px(e); P.set(e.pointerId, p); g = { x: p[0], y: p[1], ox, oy, k, d: P.size > 1 ? kaug() : 0 }; }); const kaug = () => { const v = [...P.values()]; return H(v[0][0] - v[1][0], v[0][1] - v[1][1]); }; el.addEventListener('pointermove', e => { if (!P.has(e.pointerId) || !g) return; const p = L.px(e); P.set(e.pointerId, p); if (P.size > 1) { if (g.d) { const kk = piira(g.k * kaug() / g.d, 2.5, 12); ox *= kk / k; oy *= kk / k; k = kk; } } else { ox = g.ox + p[0] - g.x; oy = g.oy + p[1] - g.y; } joonista(); }); const maha = e => { P.delete(e.pointerId); g = null; }; el.addEventListener('pointerup', maha); el.addEventListener('pointercancel', maha);
    el.addEventListener('wheel', e => { if (e.target.closest('.tr-koharida')) return; e.preventDefault(); suum(e.deltaY > 0 ? .86 : 1.16); }, { passive: false }); const tm = setInterval(joonista, 110); O.tyhista.push(() => { elus = false; clearInterval(tm); }); joonista(); return { mote: () => { ees = null; joonista(); }, lopp() { elus = false; clearInterval(tm); } };
  };

  L.paneelid.kaart = { nimi: 'Map', ikoon: 'kaart', klahv: 'M', vaht: 1, tee(O) {
    /* kaart täidab kogu paneeli; päis, arvud ja koha kaart (O.rida) hõljuvad selle peal */
    const F = L.raam(O, { kinni: 1, klass: 'kaardipaneel', style: '--pw:1760px;--ph:1080px' }), kast = h('div.tr-kaardid'), vahed = h('div.tr-harud.paises', { style: 'margin:0' }), pysti = !L.lai && !L.madal; O.pais = F.pais; O.arvud = h('div.tr-kaardiarvud'); O.rida = h('div.tr-koharida'); let osa = O.andmed.teekivi || O.andmed.saar || !m.ala || !(m.M && m.M.nahtud) ? 'saar' : 'siin', nyyd = null;
    F.sisu.append(kast); F.pais.insertBefore(O.arvud, F.pais.lastChild); F.pais.insertBefore(vahed, F.pais.lastChild); if (pysti && L.W < 360) { F.pais.classList.add('kitsas'); vahed.style.marginRight = 'auto'; }
    for (const [v, t] of [['siin', 'Here'], ['saar', 'Loojasaar']]) vahed.append(h('button', { 'data-v': v, role: 'tab', onclick: L.klops(() => { if (osa !== v) { osa = v; L.heli('klops'); ava(); } }) }, t));
    const ava = () => { if (nyyd && nyyd.lopp) nyyd.lopp(); U.tyhjenda(kast); U.tyhjenda(O.arvud); for (const b of vahed.children) b.setAttribute('aria-selected', String(b.dataset.v === osa)); if (!pysti) { F.h2.textContent = osa === 'saar' ? 'Loojasaar' : (m.ala && m.ala.nimi) || 'Map'; L.mahuta(F.h2); } nyyd = O.kaart = osa === 'saar' ? L.saar(O, kast) : paik(O, kast); };
    O.valmis = ava; const mj = () => { if (L.paneel() === O && nyyd) nyyd.mote(); }; L.mootjad.push(mj); O.tyhista.push(() => L.mootjad.splice(L.mootjad.indexOf(mj), 1)); return F.el; } };
};
if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(typeof window !== 'undefined' ? window : globalThis);
