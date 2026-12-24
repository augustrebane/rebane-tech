/* Tehtud skriptiga rpg/inglise/tolge.js failist demo/rpg/liides-ylesanded.js. Ära muuda käsitsi. */
'use strict';
/* Taevaraud, liides: ülesannete jälgimine. Üks ülesanne on jälgitav (mängija valitud või põhilugu) ja juhib teed:
   jälgija ekraanil (leek, tekst, nool, kaugus, paigad teel), nool ja tulukesed kangelase ees maas, leek sihi kohal, tee mõlemal paiga kaardil.
   Tee otsib simulatsiooni enda teeotsing (S.ruum.tee), seega läheb nool ümber seinte; kui teed ei ole (kinnine uks), näitab ta otse. Sihi leiab R.yl.sihikoht.

   L.ylesanded()            käsil ülesanded: [{ id, nimi, pea, tekst, n, vaja, siht }]
   L.juht                   { q, koht, tee: [{ x, y }], kaugus (m), nurk (ekraanil) | null }: jälgitav ülesanne ja tee selleni
   L.jalgi(id) · L.jalgiJargmist()   vali jälgitav; klahv N võtab järgmise
   L.ylKoht(q)              { a, nimi, teada, kaugus (paikades), lahim, lahimNimi }: millises paigas siht on ja kas see on juba kaardil
   L.jalgija                { el, uuenda(peidus) }: hud paigutab ja uuendab
   L.teejuht(c, E, su, dt)  joonistab maailma peale (kutsub liides-sildid iga kaader)
   U.leek(c, x, y, k, pea, a) leek lõuendile · U.teeKaardile(c, L.juht, X, k) tee punktiirina kaardile */
(function (G) {
const R = G.RPG = G.RPG || {}, U = R.liides = R.liides || {}; U.osad = U.osad || {};
const TAU = Math.PI * 2, H = Math.hypot, piira = (v, a, b) => (v < a ? a : v > b ? b : v);

/* ---------- Leek lõuendile: sama märk mis Loojasaare kaardil (kuldne põhilugu, sinine kõrvallugu) ---------- */
const VARV = { 1: ['#ff8a24', '#ffd261', '#fff6cf'], 0: ['#3f7fd6', '#9cc8ff', '#ecf6ff'] }; let P2 = null;
U.leek = (c, x, y, k, pea, a) => {
  if (!P2) { const q = U.kohamargid && U.kohamargid.leegiKuju; if (!q || typeof Path2D === 'undefined') return; P2 = q.map(d => new Path2D(d)); }
  const v = VARV[pea ? 1 : 0], g = c.createLinearGradient(0, 11, 0, -11); g.addColorStop(0, v[0]); g.addColorStop(.55, v[1]); g.addColorStop(1, v[2]); c.save(); c.translate(x, y); c.scale(k, k); c.globalAlpha *= a == null ? 1 : a; c.lineJoin = 'round'; c.strokeStyle = 'rgba(16,8,4,.85)'; c.lineWidth = 3; c.stroke(P2[0]); c.fillStyle = g; c.fill(P2[0]); c.globalAlpha *= .9; c.fillStyle = v[2]; c.fill(P2[1]); c.restore();
};
/* jälgitava ülesande tee punktiirina kaardile: X(x, y) → punkt lõuendil */
U.teeKaardile = (c, J, X, k) => {
  if (!J || !J.koht || !J.q || J.tee.length < 2) return; c.save(); c.lineCap = 'round'; c.lineJoin = 'round'; for (const [v, w] of [['rgba(14,8,4,.75)', 4.2], [VARV[J.q.pea ? 1 : 0][1], 2.1]]) { c.beginPath(); J.tee.forEach((q, i) => { const p = X(q.x, q.y); if (i) c.lineTo(p[0], p[1]); else c.moveTo(p[0], p[1]); }); c.setLineDash([.1, 5.2 * k]); c.strokeStyle = v; c.lineWidth = w * k; c.stroke(); } c.restore();
};

U.osad.ylesanded = L => {
  const h = U.h, m = L.m, J = L.juht = { q: null, koht: null, tee: [], kaugus: 0, nurk: null }, alad = () => (R.maailm && R.maailm.alad) || {};
  L.ylesanded = () => { const K = m.K; if (!K || !R.yl || !R.yl.aktiivsed) return []; try { return (R.yl.aktiivsed(K) || []).filter(Boolean).map(q => { const y = (R.lugu && R.lugu.ylesanded && R.lugu.ylesanded[q.id]) || q, e = q.etapp && typeof q.etapp === 'object' ? q.etapp : (y.etapid || []).find(z => z.id === (q.etapp || (K.edu.yl[q.id] || {}).etapp)) || {}, s = q.siht || e.siht || {}; return { id: q.id, nimi: q.nimi || y.nimi, pea: q.pea != null ? q.pea : y.pea, peatykk: y.peatykk, tekst: q.tekst || e.tekst || '', n: q.n != null ? q.n : (K.edu.yl[q.id] || {}).n || 0, vaja: q.vaja || s.n || 0, siht: s }; }); } catch (e) { U.viga(e); return []; } };
  const koht = q => { try { return R.yl && R.yl.sihikoht && m.S && m.ala ? R.yl.sihikoht(m.K, m.S, m.ala, q) : null; } catch (e) { U.viga(e); return null; } };
  /* kas ülesande siht on siinsamas */
  L.ylSiin = q => { const s = q.siht || {}; return !!m.ala && (s.k === 'joua' ? s.ala === m.ala.id : !!koht(q)); };
  /* kus ülesanne on: { a: sihtala, nimi, teada: 1, kui paik on kaardil, kaugus: mitu paika eemal (99 = ei tea), lahim: viimane teada paik sinna viival teel, lahimNimi } */
  L.ylKoht = q => { const s = q.siht || {}, A = alad(), a = s.ala || (L.leiaAla && L.leiaAla(s)) || null; if (!a || !A[a]) return { a: null, nimi: '', teada: 0, kaugus: 99, lahim: null, lahimNimi: '' }; const siin = m.ala && A[m.ala.id] ? m.ala.id : m.K.edu.ala, T = R.yl.teekond(siin, a), S = id => id === siin || !L.alaSeis || L.alaSeis(id) > 0, l = T.filter(S).pop() || null; return { a, nimi: A[a].nimi, teada: S(a) ? 1 : 0, kaugus: T.length ? T.length - 1 : 99, lahim: l, lahimNimi: l ? A[l].nimi : '' }; };
  L.jalgitav = V => (m.K && R.yl && R.yl.jalgitav ? R.yl.jalgitav(m.K, V || L.ylesanded()) : null);

  /* ---------- Leek HTML-ina ---------- */
  if (U.kohamargid && L.juur) L.juur.insertAdjacentHTML('beforeend', U.kohamargid.YHIS);      // leegi ja medaljonide värvid peavad olemas olema ka siis, kui kaart on kinni
  const leegiEl = pea => { const e = document.createElement('span'); e.className = 'leek'; e.innerHTML = U.kohamargid ? U.kohamargid.leek(pea ? 'pea' : 'korval') : ''; return e; }; L.leegiEl = leegiEl;

  /* ---------- Tee sihini ---------- */
  let voti = '', arvT = 0, ax = 0, ay = 0, kx = 0, ky = 0, teeta = false;
  const arvuta = (S, me, k) => {
    ax = me.x; ay = me.y; kx = k.x; ky = k.y; arvT = 1.2; let t = null; try { t = S.ruum.tee(me.x, me.y, k.x, k.y, me.mask, me.rk); } catch (e) { U.viga(e); } const p = (t || []).map(q => ({ x: q.x, y: q.y })); teeta = !p.length; J.tee = [{ x: me.x, y: me.y }, ...(p.length ? p : [{ x: k.x, y: k.y }])];
  };
  /* kangelane liigub mööda teed edasi: lähim lõik jääb alguseks. Kui sein jääb kangelase ja tee järgmise punkti vahele, arvutatakse uuesti. */
  const lyhenda = me => {
    const T = J.tee; let b = 0, bd = 1e9, bx = me.x, by = me.y; for (let i = 0; i + 1 < T.length; i++) { const a = T[i], c = T[i + 1], dx = c.x - a.x, dy = c.y - a.y, l = dx * dx + dy * dy || 1e-6, u = piira(((me.x - a.x) * dx + (me.y - a.y) * dy) / l, 0, 1), x = a.x + dx * u, y = a.y + dy * u, d = H(x - me.x, y - me.y); if (d < bd - .05) { bd = d; b = i; bx = x; by = y; } }
    J.tee = [{ x: me.x, y: me.y }, ...T.slice(b + 1)]; return H(bx - me.x, by - me.y);
  };
  const pikkus = T => { let s = 0; for (let i = 0; i + 1 < T.length; i++) s += H(T[i + 1].x - T[i].x, T[i + 1].y - T[i].y); return s; };
  /* punkt teel, d meetrit kangelasest edasi */
  const teel = d => { const T = J.tee; for (let i = 0; i + 1 < T.length; i++) { const l = H(T[i + 1].x - T[i].x, T[i + 1].y - T[i].y); if (d <= l && l > 0) { const u = d / l; return [T[i].x + (T[i + 1].x - T[i].x) * u, T[i].y + (T[i + 1].y - T[i].y) * u]; } d -= l; } const e = T[T.length - 1]; return e ? [e.x, e.y] : null; };
  const juhi = dt => {
    const K = m.K, S = m.S, me = S && S.me; if (!K || !me || !m.ala || L.ekraaniNimi) { J.q = J.koht = null; J.tee = []; J.nurk = null; voti = ''; return; }
    const V = L.ylesanded(), q = L.jalgitav(V), k = q && !me.surnud ? koht(q) : null; J.q = q; J.koht = k; if (!k) { J.tee = []; J.kaugus = 0; J.nurk = null; voti = ''; return; }
    const v = q.id + '|' + m.ala.id + '|' + (k.valju || (k.o && k.o.id) || ''); arvT -= dt; const eemal = v === voti && J.tee.length ? lyhenda(me) : 99, sein = !teeta && arvT < .85 && J.tee.length > 1 && !S.ruum.kiir(me.x, me.y, J.tee[1].x, J.tee[1].y, me.mask); if (v !== voti || eemal > 2.2 || sein || H(k.x - kx, k.y - ky) > 1.2 || (arvT <= 0 && H(me.x - ax, me.y - ay) > 4)) { voti = v; arvuta(S, me, k); }
    J.kaugus = pikkus(J.tee); const p = teel(Math.min(5, J.kaugus)), s = p && J.kaugus > .5 ? R.geo.ekraanil(p[0] - me.x, p[1] - me.y, 0) : null; J.nurk = s ? Math.atan2(s[1], s[0]) : null;
  };

  /* ---------- Valik ---------- */
  L.jalgi = id => { const K = m.K; if (!K || !R.yl || !R.yl.jalgi) return; R.yl.jalgi(K, id); L.salvesta(); juhi(0); jalgija.uuenda(peidus0); };
  L.jalgiJargmist = () => { const V = L.ylesanded(), q = L.jalgitav(V); if (V.length < 2) { L.heli('ei'); return; } L.heli('klops'); L.jalgi(V[(V.findIndex(z => z.id === (q && q.id)) + 1) % V.length].id); };

  /* ---------- Jälgija ekraanil ---------- */
  const el = h('div.tr-jalgija'); let jal = '', nool = null, kaug = null, peidus0 = false;
  const riba = q => (q.vaja > 1 ? h('span.tr-ylriba', h('i', { style: 'width:' + Math.round(piira(q.n / q.vaja, 0, 1) * 100) + '%' }), h('b.tr-num', Math.min(q.n, q.vaja) + '/' + q.vaja)) : null);
  /* paigad teel; mida kangelane veel ei tea, selle asemel on …, ja pikal teel jäävad alles algus ja lõpp */
  const teeNimed = T => { const A = alad(), v = []; for (const a of T) { const n = !L.alaSeis || L.alaSeis(a) ? (A[a] || {}).nimi || a : '…'; if (n !== '…' || v[v.length - 1] !== '…') v.push(n); } return v.length > 3 ? [v[0], '…', v[v.length - 1]].filter((q, i, w) => q !== w[i - 1]) : v; };
  const jalgija = L.jalgija = { el, uuenda(peidus) {
    peidus0 = peidus; const V = L.ylesanded(), q = L.jalgitav(V), siin = V.filter(z => z !== q && !(q && z.id === q.id) && L.ylSiin(z)), mitu = L.puude ? 0 : 3; el.hidden = peidus || !q; L.jalgKast = el.hidden ? null : { x: el.offsetLeft, y: el.offsetTop, w: el.offsetWidth, h: el.offsetHeight }; if (!q) { jal = ''; U.tyhjenda(el); return; }
    const k = J.koht && J.q && J.q.id === q.id ? J.koht : null, teel = k && k.teel ? teeNimed(k.teel) : null, muud = V.length - 1 - Math.min(siin.length, mitu), s = [q.id, q.tekst, q.n, k ? 1 : 0, teel, siin.slice(0, mitu).map(z => z.id + z.tekst + z.n), muud, L.puude, siin.length].join('|');
    if (s !== jal) {
      const uus = jal && jal.split('|')[0] === q.id && jal.split('|').slice(0, 3).join() !== s.split('|').slice(0, 3).join(); jal = s; U.tyhjenda(el); nool = h('i.nool', { html: '<svg viewBox="-8 -8 16 16" aria-hidden="true"><path d="M7 0-5-5.500-2.200 0-5 5.500z"/></svg>' }); kaug = h('b.tr-num');
      el.append(h('button.tr-yl.jalgitav', { klass: (q.pea ? 'pea' : 'korval') + (uus ? ' uus' : ''), 'data-id': q.id, 'aria-label': 'Quest you follow: ' + q.nimi + '. ' + q.tekst, onclick: L.klops(() => L.ava('raamat', { ptk: 'yl', id: q.id })) }, leegiEl(q.pea), h('span', h('h4', q.nimi), h('p', q.tekst), riba(q), k ? h('span.suund', nool, h('span', kaug, teel ? h('span.teel', ' → ' + teel.join(' → ')) : null)) : null)));
      for (const z of siin.slice(0, mitu)) el.append(h('button.tr-yl.muu', { klass: z.pea ? 'pea' : 'korval', 'data-id': z.id, title: '' + z.tekst + ' (click to follow)', 'aria-label': 'Follow the quest: ' + z.nimi, onclick: L.klops(() => { L.heli('klops'); L.jalgi(z.id); }) }, leegiEl(z.pea), h('span', h('h4', z.nimi), riba(z))));
      if (muud > 0) el.append(h('button.tr-ylveel', { onclick: L.klops(() => L.ava('raamat', { ptk: 'yl' })) }, L.puude && siin.length ? '' + siin.length + ' more here' : '' + U.mitu(muud, 'more quest', 'more quests'), L.puude ? ' ›' : h('span.tr-klahv', 'J')));
      L.jalgKast = el.hidden ? null : { x: el.offsetLeft, y: el.offsetTop, w: el.offsetWidth, h: el.offsetHeight };
    }
    naita();
  } };
  const naita = () => { if (!nool || el.hidden || !J.koht) return; const d = J.kaugus, kohal = J.koht.valju == null && d < 2.5, t = kohal ? 'here' : Math.max(1, Math.round(d < 20 ? d : Math.round(d / 5) * 5)) + ' m'; if (kaug.textContent !== t) kaug.textContent = t; nool.style.visibility = J.nurk === null || kohal || d < 1.2 ? 'hidden' : ''; if (J.nurk !== null) nool.style.transform = 'rotate(' + (J.nurk / TAU * 360).toFixed(0) + 'deg)'; };
  L.jalgijaUus = () => { jal = '-'; };
  let jt = 0; L.igal(dt => { jt -= dt; if (jt > 0) return; jt = .12; const enne = voti; juhi(.12); if (voti !== enne) jalgija.uuenda(peidus0); naita(); });      // uus siht või uus ala: tekst vahetub koos noolega

  /* ---------- Maailmas: nool ja tulukesed jalge ees, leek sihi kohal ---------- */
  let na = 0; const kumad = {}, kuma = pea => { const i = pea ? 1 : 0; if (kumad[i]) return kumad[i]; const q = document.createElement('canvas'), x = q.getContext('2d'), v = VARV[i], g = x.createRadialGradient(24, 24, 0, 24, 24, 24); q.width = q.height = 48; g.addColorStop(0, v[2]); g.addColorStop(.14, v[1]); g.addColorStop(.4, v[0] + '70'); g.addColorStop(1, v[0] + '00'); x.fillStyle = g; x.fillRect(0, 0, 48, 48); return (kumad[i] = q); };
  L.juhtOlend = () => (J.koht && J.koht.o && L.seade('teejuht') ? J.koht.o : null);
  L.juhtValju = () => (J.koht && J.koht.valju != null && L.seade('teejuht') ? { id: J.koht.valju, pea: J.q.pea } : null);
  L.teejuht = (c, E, su, dt) => {
    const me = m.S && m.S.me, on = !!me && !me.surnud && !L.avatud && !!J.koht && J.tee.length > 1 && L.seade('teejuht'), soov = !on ? 0 : L.ohtLahedal || (m.S.boss && !m.S.boss.surnud) ? 0 : J.kaugus < 4 ? 0 : 1; na += piira(soov - na, -dt * 4, dt * 2.5); if (!on) { if (na < .02) return; }
    const v = VARV[J.q && J.q.pea ? 1 : 0], o = E(0, 0, 0), u = E(1, 0, 0), m1 = H(u[0] - o[0], u[1] - o[1]) || 40;
    if (na > .02 && J.tee.length > 1) {
      const p = teel(1.9); if (p) {                                                  // nool: hele ots, sabast sulab maasse
        const a = Math.atan2(p[1] - me.y, p[0] - me.x), r = 1.55 + .1 * Math.sin(L.t * 3.2), X = (f, s) => E(me.x + Math.cos(a) * (r + f) - Math.sin(a) * s, me.y + Math.sin(a) * (r + f) + Math.cos(a) * s, .03), K4 = [X(.5, 0), X(-.34, -.33), X(-.1, 0), X(-.34, .33)], ots = K4[0], saba = X(-.4, 0), g = c.createLinearGradient(saba[0], saba[1], ots[0], ots[1]), w = m1 * .95, kk = X(.05, 0); g.addColorStop(0, v[0] + '30'); g.addColorStop(.55, v[1] + 'e6'); g.addColorStop(1, v[2]);
        c.save(); c.globalAlpha = na * .34; c.globalCompositeOperation = 'lighter'; c.drawImage(kuma(J.q && J.q.pea), kk[0] - w, kk[1] - w / 2, w * 2, w); c.globalCompositeOperation = 'source-over'; c.globalAlpha = na * .95; const joon = () => { c.beginPath(); K4.forEach((q, i) => (i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]))); c.closePath(); }; c.lineJoin = 'round'; c.translate(0, 1.6); joon(); c.fillStyle = 'rgba(12,6,2,.55)'; c.strokeStyle = 'rgba(12,6,2,.35)'; c.lineWidth = 2.4; c.fill(); c.stroke(); c.translate(0, -1.6); joon(); c.fillStyle = g; c.fill(); c.lineWidth = 1; c.strokeStyle = v[2] + '99'; c.stroke(); c.restore(); }
      const samm = 1.3, nihe = (L.t * .85) % samm, lopp = Math.min(J.kaugus - .6, 10.5), pilt = kuma(J.q && J.q.pea); c.save(); c.globalCompositeOperation = 'lighter';
      for (let d = 2.8 + nihe; d < lopp; d += samm) { const q = teel(d); if (!q) break; const k = piira((d - 2.7) / .9, 0, 1) * piira((10.5 - d) / 4.5, 0, 1), i = Math.round(d / samm), z = .16 + .07 * Math.sin(L.t * 2.3 + i * 1.9), s = E(q[0], q[1], .02), t = E(q[0], q[1], z), w = m1 * .5, r = m1 * .19; c.globalAlpha = na * k * .62; c.drawImage(pilt, s[0] - w, s[1] - w / 2, w * 2, w); c.globalAlpha = na * k; c.drawImage(pilt, t[0] - r, t[1] - r, r * 2, r * 2); } c.restore();
    }
    const q = J.koht && J.koht.o; if (!on || !q || q.surnud) return; const kuri = q.kes === 'kuri', elus = !!q.kes, B = R.ASJAD && R.ASJAD[String(q.p || '').replace(/\d+$/, '')], z = elus ? (q.korgus || 1.75) * (q.m || 1) + .18 + (q.z || 0) : Math.min(2.6, (B && B.h) || 1) + .3, s = E(q.x, q.y, z), d = H(q.x - me.x, q.y - me.y), hy = Math.sin(L.t * 2.6) * 2.5; if (s[0] < -20 || s[0] > L.W + 20 || s[1] < -10 || s[1] > L.H + 30) return;
    U.leek(c, s[0], s[1] - (elus && !kuri ? (d < 11 ? 40 : 21) : kuri ? 26 : 33) + hy, 1.15, J.q.pea, 1);
  };
};
if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(typeof window !== 'undefined' ? window : globalThis);
