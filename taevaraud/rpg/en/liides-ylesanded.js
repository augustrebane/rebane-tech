/* Tehtud skriptiga rpg/inglise/tolge.js failist demo/rpg/liides-ylesanded.js. Ära muuda käsitsi. */
'use strict';
/* Taevaraud, liides: ülesannete jälgimine. Üks ülesanne on jälgitav (mängija valitud või põhilugu) ja juhib teed:
   jälgija ekraanil, nool ja tulukesed kangelase ees maas, leek sihi kohal, tee mõlemal paiga kaardil.
   Jälgijas on iga ülesanne tahvel nagu teeviit: raudsihik (nool; kohal leek; tehtud sammu järel linnuke), nimi, kaugus, lühike lause, loenduri täpid ja paigad teel.
   Arvutis on ees jälgitav ülesanne ja all kitsaste ridadena need, mille siht on siinsamas, igaüks oma noole ja kaugusega; lause avaneb, kui kangelane on lähedal või hiir rea peal. Telefonis on üks tahvel ja täpirida: täpp iga ülesande kohta,
   täis täpp on siinsamas; täppe puudutades või tahvlit libistades tuleb järgmine. Sihikut vajutades jääb alles ainult nool ja kaugus (seade jalgijaTekst).
   Tee otsib simulatsiooni enda teeotsing (S.ruum.tee), seega läheb nool ümber seinte; kui teed ei ole (kinnine uks), näitab ta otse. Sihi leiab R.yl.sihikoht.

   L.ylesanded()            käsil ülesanded: [{ id, nimi, pea, tekst, lyhi, n, vaja, siht }]; lyhi on lühem lause jälgijale ('' = sama mis tekst)
   L.juht                   { q, koht, tee: [{ x, y }], kaugus (m), nurk (ekraanil) | null }: jälgitav ülesanne ja tee selleni
   L.jalgi(id) · L.jalgiJargmist(samm)   vali jälgitav; klahv N võtab järgmise, samm −1 eelmise
   L.ylKoht(q)              { a, nimi, teada, kaugus (paikades), lahim, lahimNimi }: millises paigas siht on ja kas see on juba kaardil
   L.jalgija                { el, uuenda(peidus), naitab(id) }: hud paigutab ja uuendab; naitab ütleb, kas ülesanne on praegu jälgijas näha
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

/* ---------- Tahvli raam ja sihiku rõngas: joonistatakse üks kord ja antakse stiilile pildina (neljakordne tihedus) ---------- */
const PILT = (s, f) => { const q = document.createElement('canvas'), c = q.getContext('2d'); q.width = q.height = s * 4; c.scale(4, 4); f(c); return 'url("' + q.toDataURL() + '")'; };
const yle = (c, a, b, v) => { const g = c.createLinearGradient(0, a, 0, b); v.forEach((q, i) => g.addColorStop(i / (v.length - 1), q)); return g; };
/* üheksaks jagatav raam lõigatud nurkadega: v = serva ülemine ja alumine värv, t = tausta omad */
const RAAM = (v, t) => PILT(48, c => {
  const kast = (a, n) => { const b = 48 - a; c.beginPath(); for (const [x, y] of [[a + n, a], [b - n, a], [b, a + n], [b, b - n], [b - n, b], [a + n, b], [a, b - n], [a, a + n]]) c.lineTo(x, y); c.closePath(); };
  c.lineJoin = 'round'; kast(1.5, 5.5); c.fillStyle = yle(c, 0, 48, t); c.fill(); c.strokeStyle = '#080504'; c.lineWidth = 3; c.stroke(); kast(3, 4.6); c.strokeStyle = yle(c, 0, 48, v); c.lineWidth = 1.2; c.stroke();
});
/* raudrõngas neetide ja jaotustega, sama mis minikaardil ja keradel */
const RONGAS = () => PILT(48, c => {
  const ring = (r, v, w) => { c.beginPath(); c.arc(0, 0, r, 0, TAU); if (w) { c.strokeStyle = v; c.lineWidth = w; c.stroke(); } else { c.fillStyle = v; c.fill(); } }, kuma = (x, y, r, v) => { const g = c.createRadialGradient(x, y, 0, x, y, r); v.forEach((q, i) => g.addColorStop(i / (v.length - 1), q)); return g; };
  c.translate(24, 24); ring(23.2, '#070504'); ring(19, kuma(0, -5, 27, ['#33261b', '#150f0a', '#050403'])); ring(20.6, yle(c, -22, 22, ['#9aa0a9', '#565a62', '#26282d', '#5d616a']), 3.6); ring(18.7, '#060404', .8); c.lineCap = 'round'; c.strokeStyle = 'rgba(205,178,122,.55)'; c.lineWidth = .9;
  for (let k = 0; k < 16; k++) { const a = k * TAU / 16, r = k % 4 ? (k % 2 ? 15.9 : 15) : 13.6; c.beginPath(); c.moveTo(Math.cos(a) * r, Math.sin(a) * r); c.lineTo(Math.cos(a) * 17, Math.sin(a) * 17); c.stroke(); }
  for (let k = 0; k < 4; k++) { const a = (k + .5) * TAU / 4, x = Math.cos(a) * 20.6, y = Math.sin(a) * 20.6; c.beginPath(); c.arc(x, y, 1.75, 0, TAU); c.fillStyle = kuma(x - .5, y - .7, 2.8, ['#e4e7ec', '#858a93', '#34373d']); c.fill(); c.strokeStyle = '#0b0908'; c.lineWidth = .7; c.stroke(); }
});
const NOEL = '<svg viewBox="-24 -24 48 48" aria-hidden="true"><path class="h" d="M14 0L-9-8.600-4.600 0z"/><path class="v" d="M14 0L-9 8.600-4.600 0z"/><path class="j" d="M14 0L-9-8.600-4.600 0-9 8.600z"/></svg>', LINNUKE = '<svg viewBox="-24 -24 48 48" aria-hidden="true"><path class="t" d="M-9 .5L-3 7 9.500-7"/><path d="M-9 .5L-3 7 9.500-7"/></svg>';

U.osad.ylesanded = L => {
  /* Juht viib ühe ülesande sihini. L.juht on jälgitava ülesande oma; jälgija teistel ridadel on igaühel oma, mille teed otsitakse harvemini. */
  const uusJuht = harv => ({ q: null, koht: null, tee: [], kaugus: 0, nurk: null, voti: '', harv, arvT: 0, ax: 0, ay: 0, kx: 0, ky: 0, teeta: false });
  const h = U.h, m = L.m, J = L.juht = uusJuht(1.2), alad = () => (R.maailm && R.maailm.alad) || {};
  L.ylesanded = () => { const K = m.K; if (!K || !R.yl || !R.yl.aktiivsed) return []; try { return (R.yl.aktiivsed(K) || []).filter(Boolean).map(q => { const y = (R.lugu && R.lugu.ylesanded && R.lugu.ylesanded[q.id]) || q, e = q.etapp && typeof q.etapp === 'object' ? q.etapp : (y.etapid || []).find(z => z.id === (q.etapp || (K.edu.yl[q.id] || {}).etapp)) || {}, s = q.siht || e.siht || {}; return { id: q.id, nimi: q.nimi || y.nimi, pea: q.pea != null ? q.pea : y.pea, peatykk: y.peatykk, tekst: q.tekst || e.tekst || '', lyhi: q.lyhi || e.lyhi || '', n: q.n != null ? q.n : (K.edu.yl[q.id] || {}).n || 0, vaja: q.vaja || s.n || 0, siht: s }; }); } catch (e) { U.viga(e); return []; } };
  const koht = q => { try { return R.yl && R.yl.sihikoht && m.S && m.ala ? R.yl.sihikoht(m.K, m.S, m.ala, q) : null; } catch (e) { U.viga(e); return null; } };
  /* kas ülesande siht on siinsamas */
  L.ylSiin = q => { const s = q.siht || {}; if (!m.ala) return false; if (s.k === 'joua') return s.ala === m.ala.id; const k = koht(q); return !!k && k.valju == null; };
  /* kus ülesanne on: { a: sihtala, nimi, teada: 1, kui paik on kaardil, kaugus: mitu paika eemal (99 = ei tea), lahim: viimane teada paik sinna viival teel, lahimNimi } */
  L.ylKoht = q => { const s = q.siht || {}, A = alad(), a = s.ala || (L.leiaAla && L.leiaAla(s)) || null; if (!a || !A[a]) return { a: null, nimi: '', teada: 0, kaugus: 99, lahim: null, lahimNimi: '' }; const siin = m.ala && A[m.ala.id] ? m.ala.id : m.K.edu.ala, T = R.yl.teekond(siin, a), S = id => id === siin || !L.alaSeis || L.alaSeis(id) > 0, l = T.filter(S).pop() || null; return { a, nimi: A[a].nimi, teada: S(a) ? 1 : 0, kaugus: T.length ? T.length - 1 : 99, lahim: l, lahimNimi: l ? A[l].nimi : '' }; };
  L.jalgitav = V => (m.K && R.yl && R.yl.jalgitav ? R.yl.jalgitav(m.K, V || L.ylesanded()) : null);

  /* ---------- Leek HTML-ina ---------- */
  if (U.kohamargid && L.juur) L.juur.insertAdjacentHTML('beforeend', U.kohamargid.YHIS);      // leegi ja medaljonide värvid peavad olemas olema ka siis, kui kaart on kinni
  const leegiEl = pea => { const e = document.createElement('span'); e.className = 'leek'; e.innerHTML = U.kohamargid ? U.kohamargid.leek(pea ? 'pea' : 'korval') : ''; return e; }; L.leegiEl = leegiEl;

  /* ---------- Tee sihini ---------- */
  const arvuta = (J, S, me, k) => {
    J.ax = me.x; J.ay = me.y; J.kx = k.x; J.ky = k.y; J.arvT = J.harv; let t = null; try { t = S.ruum.tee(me.x, me.y, k.x, k.y, me.mask, me.rk); } catch (e) { U.viga(e); } const p = (t || []).map(q => ({ x: q.x, y: q.y })); J.teeta = !p.length; J.tee = [{ x: me.x, y: me.y }, ...(p.length ? p : [{ x: k.x, y: k.y }])];
  };
  /* kangelane liigub mööda teed edasi: lähim lõik jääb alguseks. Kui sein jääb kangelase ja tee järgmise punkti vahele, arvutatakse uuesti. */
  const lyhenda = (J, me) => {
    const T = J.tee; let b = 0, bd = 1e9, bx = me.x, by = me.y; for (let i = 0; i + 1 < T.length; i++) { const a = T[i], c = T[i + 1], dx = c.x - a.x, dy = c.y - a.y, l = dx * dx + dy * dy || 1e-6, u = piira(((me.x - a.x) * dx + (me.y - a.y) * dy) / l, 0, 1), x = a.x + dx * u, y = a.y + dy * u, d = H(x - me.x, y - me.y); if (d < bd - .05) { bd = d; b = i; bx = x; by = y; } }
    J.tee = [{ x: me.x, y: me.y }, ...T.slice(b + 1)]; return H(bx - me.x, by - me.y);
  };
  const pikkus = T => { let s = 0; for (let i = 0; i + 1 < T.length; i++) s += H(T[i + 1].x - T[i].x, T[i + 1].y - T[i].y); return s; };
  /* punkt teel, d meetrit kangelasest edasi */
  const teel = (J, d) => { const T = J.tee; for (let i = 0; i + 1 < T.length; i++) { const l = H(T[i + 1].x - T[i].x, T[i + 1].y - T[i].y); if (d <= l && l > 0) { const u = d / l; return [T[i].x + (T[i + 1].x - T[i].x) * u, T[i].y + (T[i + 1].y - T[i].y) * u]; } d -= l; } const e = T[T.length - 1]; return e ? [e.x, e.y] : null; };
  const juhata = (J, q, dt) => {
    const S = m.S, me = S.me, k = q && !me.surnud ? koht(q) : null; J.q = q; J.koht = k; if (!k) { J.tee = []; J.kaugus = 0; J.nurk = null; J.voti = ''; return; }
    const v = q.id + '|' + m.ala.id + '|' + (k.valju || (k.o && k.o.id) || ''); J.arvT -= dt; const eemal = v === J.voti && J.tee.length ? lyhenda(J, me) : 99, sein = !J.teeta && J.arvT < J.harv - .35 && J.tee.length > 1 && !S.ruum.kiir(me.x, me.y, J.tee[1].x, J.tee[1].y, me.mask); if (v !== J.voti || eemal > 2.2 || sein || H(k.x - J.kx, k.y - J.ky) > 1.2 || (J.arvT <= 0 && H(me.x - J.ax, me.y - J.ay) > 4)) { J.voti = v; arvuta(J, S, me, k); }
    J.kaugus = pikkus(J.tee); const p = teel(J, Math.min(5, J.kaugus)), s = p && J.kaugus > .5 ? R.geo.ekraanil(p[0] - me.x, p[1] - me.y, 0) : null; J.nurk = s ? Math.atan2(s[1], s[0]) : null;
  };
  const juhi = dt => {
    if (!m.K || !m.S || !m.S.me || !m.ala || L.ekraaniNimi) { for (const j of [J, ...read.filter(r => !r.pea).map(r => r.J)]) { j.q = j.koht = null; j.tee = []; j.nurk = null; j.voti = ''; } return; }
    juhata(J, L.jalgitav(L.ylesanded()), dt); for (const r of read) if (!r.pea) juhata(r.J, r.valmis ? null : r.q, dt);
  };

  /* ---------- Valik ---------- */
  L.jalgi = id => { const K = m.K; if (!K || !R.yl || !R.yl.jalgi) return; R.yl.jalgi(K, id); L.salvesta(); juhi(0); jalgija.uuenda(peidus0); };
  L.jalgiJargmist = samm => { const V = L.ylesanded(), q = L.jalgitav(V); if (V.length < 2) { L.heli('ei'); return; } L.heli('klops'); L.markeeri('jalgija', 1); tulek = samm < 0 ? -22 : 22; L.jalgi(V[(V.findIndex(z => z.id === (q && q.id)) + (samm || 1) + V.length) % V.length].id); tulek = 0; };

  /* ---------- Jälgija ekraanil ----------
     Read jäävad alles ja muutuvad kohapeal. Kui samm saab tehtud, tõmmatakse lausele joon peale ja sihikusse tuleb linnuke; hetke pärast on asemel uus samm.
     Jutu, paneeli ja (telefonis) sihtmärgi riba ajal jääb kõik ootele, et mängija muutust ka näeks. */
  for (const [k, v] of [['pea', RAAM(['#c39d5e', '#5d4726'], ['rgba(38,27,18,.92)', 'rgba(13,9,7,.9)'])], ['sini', RAAM(['#7f9fc6', '#374c66'], ['rgba(24,27,34,.92)', 'rgba(9,10,14,.9)'])], ['muu', RAAM(['#5d7590', '#2c3a4b'], ['rgba(25,24,26,.86)', 'rgba(11,10,11,.84)'])], ['muukuld', RAAM(['#94784a', '#483820'], ['rgba(31,24,17,.86)', 'rgba(12,9,7,.84)'])], ['puna', RAAM(['#c0573f', '#5a2318'], ['rgba(43,17,12,.9)', 'rgba(17,8,6,.88)'])], ['rong', RONGAS()]]) L.juur.style.setProperty('--jr-' + k, v);
  const el = h('div.tr-jalgija', { role: 'group', 'aria-label': 'Quests' }), jalus = h('div.tr-yljalus'), tapirida = h('button.tr-yltapid', { 'aria-label': 'Next quest', onclick: L.klops(() => L.jalgiJargmist()) }), koikN = h('span');
  jalus.append(h('button', { 'aria-label': 'Next quest', onclick: L.klops(() => L.jalgiJargmist()) }, h('span.tr-klahv', 'N'), h('span', 'Next')), h('button', { 'aria-label': 'All quests', onclick: L.klops(() => L.ava('raamat', { ptk: 'yl' })) }, h('span.tr-klahv', 'J'), koikN));
  let read = [], tuntud = new Set(), jal = '', kelle = null, peidus0 = false, lahtiKuni = 0, pyhe = 0, tulek = 0;
  const vaikne = !!(G.matchMedia && G.matchMedia('(prefers-reduced-motion:reduce)').matches), kirjuta = (e, t) => { t = U.jutumargid(t); if (e.textContent !== t) { e.textContent = t; return true; } return false; }, lause = q => q.lyhi || q.tekst, tehtud = id => { const y = m.K && m.K.edu.yl[id]; return !!(y && y.valmis); };
  const uuesti = (e, k) => { e.classList.remove(k); void e.offsetWidth; e.classList.add(k); };
  /* f muudab ridu; need, mis seetõttu nihkuvad, libisevad uude kohta */
  const sujuvalt = f => { const enne = vaikne || el.hidden ? null : read.map(r => [r, r.el.offsetTop]); f(); if (enne) for (const [r, y] of enne) { const d = r.el.isConnected ? y - r.el.offsetTop : 0; if (Math.abs(d) > 1 && r.el.animate) r.el.animate([{ transform: 'translateY(' + d + 'px)' }, { transform: 'none' }], { duration: 260, easing: 'cubic-bezier(.2,.7,.3,1)' }); } moot(); };
  const moot = () => { L.jalgKast = el.hidden ? null : { x: el.offsetLeft, y: el.offsetTop, w: el.offsetWidth, h: el.offsetHeight }; };

  /* loendur: täpp iga asja kohta, üle kahekümne on riba */
  const loendur = (r, q) => {
    const v = q.vaja > 1 ? q.vaja : 0, n = piira(q.n, 0, v); if (r.v !== v) { r.v = v; r.n = -1; U.tyhjenda(r.tapid); r.tapid.hidden = r.loe.hidden = !v; r.tapid.classList.toggle('tihe', v > 10); if (v) { r.arv = h('b.tr-num'); for (const e of v > 20 ? [h('span.riba', h('i'))] : Array.from({ length: v }, () => h('i'))) r.tapid.append(e); r.tapid.append(r.arv); } }
    if (!v || r.n === n) return; const enne = r.n; r.n = n; kirjuta(r.arv, n + '/' + v); kirjuta(r.loe, n + '/' + v); if (v > 20) r.tapid.querySelector('.riba i').style.width = n / v * 100 + '%'; else r.tapid.querySelectorAll('i').forEach((e, i) => { e.classList.toggle('on', i < n); if (enne >= 0 && i >= enne && i < n) uuesti(e, 'uus'); }); if (enne >= 0) { uuesti(r.arv, 'uus'); uuesti(r.loe, 'uus'); }
  };
  const taida = (r, q) => { r.q = q; kirjuta(r.nimi, q.nimi); kirjuta(r.tekst, lause(q)); loendur(r, q); r.nupp.setAttribute('aria-label', (r.pea ? 'Quest you follow: ' : 'Follow the quest: ') + q.nimi + '. ' + lause(q)); };
  const voldi = () => { L.heli('klops'); lahtiKuni = 0; L.pane('jalgijaTekst', el.classList.contains('kokku')); jalgija.uuenda(peidus0); };
  const uusRida = (q, pea) => {
    const r = { id: q.id, pea, q, J: pea ? J : uusJuht(2), kuni: 0, jargmine: null, valmis: 0, lahti: 0, ava: false, a: null, m: 0, v: -1, n: -1, nimi: h('h4'), loe: h('b.loe.tr-num', { hidden: true }), kaug: h('b.kaugus.tr-num'), tekst: h('p'), tapid: h('span.tapid', { hidden: true }), teel: h('small.teel', { hidden: true }), sihik: h('span.tr-sihik', { 'aria-hidden': 'true' }, h('i.noel', { html: NOEL }), leegiEl(q.pea), h('i.linnuke', { html: LINNUKE })) }, sisu = [r.nimi, r.loe, r.kaug, r.tekst, r.tapid, r.teel], klass = q.pea ? 'pea' : 'korval';
    if (pea) { r.nupp = h('button.tr-ylsisu', { title: L.puude ? null : 'Open in the book', onclick: L.klops(() => { if (performance.now() - pyhe < 400) return; if (el.classList.contains('kokku')) voldi(); else L.ava('raamat', { ptk: 'yl', id: r.id }); }) }, sisu); r.el = h('div.tr-yl.jalgitav', { klass, 'data-id': q.id }, h('button.tr-sihikunupp', { 'aria-label': 'Show or hide the quest text', title: L.puude ? null : 'Show or hide the text', onclick: L.klops(voldi) }, r.sihik), r.nupp); r.tekst.setAttribute('aria-live', 'polite'); libista(r.nupp); }
    else r.el = r.nupp = h('button.tr-yl.muu', { klass, 'data-id': q.id, title: L.puude ? null : 'Follow this', onclick: L.klops(() => { L.heli('klops'); L.jalgi(r.id); }) }, r.sihik, h('span.tr-ylsisu', sisu));
    r.el.style.setProperty('--tx', (tulek || (L.puude ? -14 : 16)) + 'px'); r.el.addEventListener('animationend', e => { const n = e.animationName; if (n === 'tr-ylvalgus') r.el.classList.remove('uus'); else if (/uus$/.test(n)) e.target.classList.remove('uus'); else if (e.target === r.el) r.el.classList.remove('tuleb'); }); taida(r, q); return r;      // muidu käiks valgus uuesti, kui rida korraks peidus oli
  };
  /* sõrmega tahvlit külili libistades tuleb järgmine või eelmine ülesanne */
  const libista = e => { let a = null; e.addEventListener('pointerdown', q => { a = q.pointerType === 'mouse' ? null : [q.clientX, q.clientY]; }); e.addEventListener('pointerup', q => { if (!a) return; const dx = q.clientX - a[0], dy = q.clientY - a[1]; a = null; if (Math.abs(dx) > 26 && Math.abs(dx) > Math.abs(dy) * 1.4) { pyhe = performance.now(); L.jalgiJargmist(dx < 0 ? 1 : -1); } }); };

  /* sama ülesande uus samm: enne linnuke, siis uus lause */
  const muuda = (r, q) => {
    if (r.kuni) { r.jargmine = q; return; }
    if (lause(r.q) === lause(q)) { taida(r, q); return; }
    r.jargmine = q; r.kuni = L.t + 1.3; r.el.classList.add('tehtud'); lahtiKuni = Math.max(lahtiKuni, r.kuni + 6);
  };
  const lopeta = r => { r.valmis = 1; r.jargmine = null; r.kuni = L.t + 2.4; r.el.classList.add('tehtud', 'valmis'); kirjuta(r.kaug, 'Done'); if (r.v > 0) loendur(r, { n: r.v, vaja: r.v }); lahtiKuni = Math.max(lahtiKuni, r.kuni + 6); };
  /* paigad teel; mida kangelane veel ei tea, selle asemel on …, ja pikal teel jäävad alles algus ja lõpp */
  const teeNimed = T => { const A = alad(), v = []; for (const a of T) { const n = !L.alaSeis || L.alaSeis(a) ? (A[a] || {}).nimi || a : '…'; if (n !== '…' || v[v.length - 1] !== '…') v.push(n); } return v.length > 3 ? [v[0], '…', v[v.length - 1]].filter((q, i, w) => q !== w[i - 1]) : v; };
  const teekiri = q => { const k = J.q && J.q.id === q.id ? J.koht : null; if (k) return k.teel ? teeNimed(k.teel).join(' › ') : ''; const s = L.ylKoht(q); return !s.a ? 'No one knows where' : m.ala && s.a === m.ala.id ? '' : s.nimi; };

  const jalgija = L.jalgija = { el, naitab: id => !el.hidden && read.some(r => r.id === id && !r.valmis), uuenda(peidus) {
    peidus0 = peidus; if (m.K !== kelle) { kelle = m.K; jal = ''; for (const r of read) r.el.remove(); read = []; }
    if (peidus || !m.K) { if (!el.hidden) { el.hidden = true; moot(); } return; } if (L.avatud && read.length) return;
    const V = L.ylesanded(), q = L.jalgitav(V), vaba = L.puude || !L.seade('jalgijaTekst') ? 0 : piira(Math.floor((L.H - el.offsetTop - 330) / 62), 0, 3), kinni = () => !L.seade('jalgijaTekst') && L.t > lahtiKuni; for (const r of read) if (!r.valmis && !V.some(z => z.id === r.id) && tehtud(r.id)) lopeta(r);
    const pea = read.find(r => r.pea), ootab = !!pea && pea.valmis && L.t < pea.kuni, siin = V.filter(z => !(q && z.id === q.id) && L.ylSiin(z)), s = [V.map(z => z.id + z.n + lause(z) + (siin.includes(z) ? 1 : 0)), q && q.id, vaba, kinni(), L.puude, ootab, read.filter(r => r.valmis).map(r => r.id + (L.t < r.kuni ? 1 : 0))].join('|');
    if (s !== jal) { const algus = !jal; jal = s; sujuvalt(() => {
      const uued = [], leia = (z, p) => { let r = read.find(x => x.id === z.id && x.pea === p && !x.valmis); if (r) muuda(r, z); else { r = uusRida(z, p); if (!p && m.S && m.S.me && m.ala && !L.ekraaniNimi) juhata(r.J, z, 0); if (!algus) { r.el.classList.add(pea && pea.valmis && p ? 'uus' : 'tuleb'); if (p) lahtiKuni = Math.max(lahtiKuni, L.t + 5); else if (!tuntud.has(z.id)) { r.lahti = L.t + 8; r.el.classList.add('uus'); } } } uued.push(r); };
      if (ootab) uued.push(pea); else if (q) leia(q, 1); for (const z of siin.slice(0, vaba)) leia(z, 0); read.forEach((r, i) => { if (!r.pea && r.valmis && L.t < r.kuni) uued.splice(Math.min(i, uued.length), 0, r); });
      for (const r of read) if (!uued.includes(r)) r.el.remove(); read = uued; read.forEach((r, i) => { if (el.children[i] !== r.el) el.insertBefore(r.el, el.children[i] || null); });
      const kokku = kinni(); el.classList.toggle('kokku', kokku); jalus.remove(); tapirida.remove(); if (V.length > 1 && !kokku) { if (L.puude) { U.tyhjenda(tapirida); for (const z of V) tapirida.append(h('i', { klass: (z.pea ? 'pea' : 'korval') + (q && z.id === q.id ? ' on' : siin.includes(z) ? ' siin' : '') })); el.append(tapirida); } else { kirjuta(koikN, 'All ' + V.length); el.append(jalus); } }
      tuntud = new Set(V.map(z => z.id)); el.hidden = !read.length; naita(); }); } else { for (const r of read) if (!r.kuni) r.q = V.find(z => z.id === r.id) || r.q; if (el.hidden && read.length) { el.hidden = false; naita(); moot(); } }
  } };
  /* kõrvalrea lause on lahti, kui samm just muutus, ülesanne on uus või kangelane on sihi lähedal (korraga üks, vahetub alles siis, kui teine on selgelt lähemal) */
  const avad = () => {
    let l = null, b = 21; for (const r of read) if (!r.pea && !r.kuni && r.J.koht && r.J.q.id === r.id) { const d = r.J.kaugus - (r.ava ? 6 : 0); if (d < b) { b = d; l = r; } }
    const V = read.filter(r => !r.pea && (r.kuni > 0 || L.t < r.lahti || r === l) !== r.ava); if (V.length) sujuvalt(() => { for (const r of V) { r.ava = !r.ava; r.el.classList.toggle('lahti', r.ava); } });
  };
  /* arvud, nooled ja paigad teel: need muutuvad kõndides */
  const naita = () => {
    if (el.hidden || !m.K) return; let kast = false; for (const r of read) {
      if (r.kuni || (r.pea && J.q && J.q.id === r.id && lause(J.q) !== lause(r.q))) continue; const Q = r.J, k = Q.q && Q.q.id === r.id ? Q.koht : null, d = Q.kaugus, kohal = !!k && k.valju == null && d < 2.5, samm = d < 20 ? 1 : 5; if (k && !kohal && !(r.m && Math.abs(d - r.m) < samm * .7)) r.m = Math.max(1, Math.round(d / samm) * samm); kirjuta(r.kaug, !k ? '' : kohal ? 'here' : r.m + ' m');
      const nool = !!k && !kohal && Q.nurk !== null, s = nool ? 'nool' : kohal ? 'here' : k ? 'nool ei' : 'ei'; if (r.s !== s) { r.s = s; r.sihik.className = 'tr-sihik ' + s; } if (nool) { const g = Q.nurk / TAU * 360; r.a = r.a === null ? g : r.a + ((g - r.a) % 360 + 540) % 360 - 180; r.sihik.firstChild.style.transform = 'rotate(' + r.a.toFixed(0) + 'deg)'; }
      if (r.pea) { const t = teekiri(r.q); if (kirjuta(r.teel, t)) { r.teel.hidden = !t; kast = true; } } } if (kast) moot();
  };
  L.jalgijaUus = () => { jal = ''; for (const r of read) r.el.remove(); read = []; };
  let jt = 0; L.igal(dt => {
    jt -= dt; if (jt > 0) return; jt = .12; const enne = J.voti; juhi(.12); if (!m.K) return; if (m.K !== kelle) { jalgija.uuenda(peidus0); return; } if (L.avatud || el.hidden) { for (const r of read) if (r.kuni && !r.valmis) r.kuni = Math.max(r.kuni, L.t + .8); } else { const kasil = read.filter(r => r.kuni && !r.valmis && L.t >= r.kuni); if (kasil.length) sujuvalt(() => { for (const r of kasil) { const q = r.jargmine; r.kuni = 0; r.jargmine = null; r.m = 0; r.lahti = L.t + 7; r.el.classList.remove('tehtud', 'tuleb'); taida(r, q); uuesti(r.el, 'uus'); } naita(); }); if (read.some(r => r.valmis && L.t >= r.kuni)) jalgija.uuenda(peidus0); }
    if (J.voti !== enne) jalgija.uuenda(peidus0); naita(); if (!el.hidden && !L.avatud) avad();
  });

  /* ---------- Maailmas: nool ja tulukesed jalge ees, leek sihi kohal ---------- */
  let na = 0; const kumad = {}, kuma = pea => { const i = pea ? 1 : 0; if (kumad[i]) return kumad[i]; const q = document.createElement('canvas'), x = q.getContext('2d'), v = VARV[i], g = x.createRadialGradient(24, 24, 0, 24, 24, 24); q.width = q.height = 48; g.addColorStop(0, v[2]); g.addColorStop(.14, v[1]); g.addColorStop(.4, v[0] + '70'); g.addColorStop(1, v[0] + '00'); x.fillStyle = g; x.fillRect(0, 0, 48, 48); return (kumad[i] = q); };
  L.juhtOlend = () => (J.koht && J.koht.o && L.seade('teejuht') ? J.koht.o : null);
  L.juhtValju = () => (J.koht && J.koht.valju != null && L.seade('teejuht') ? { id: J.koht.valju, pea: J.q.pea } : null);
  L.teejuht = (c, E, su, dt) => {
    const me = m.S && m.S.me, on = !!me && !me.surnud && !L.avatud && !!J.koht && J.tee.length > 1 && L.seade('teejuht'), soov = !on ? 0 : L.ohtLahedal || (m.S.boss && !m.S.boss.surnud) ? 0 : J.kaugus < 4 ? 0 : 1; na += piira(soov - na, -dt * 4, dt * 2.5); if (!on) { if (na < .02) return; }
    const v = VARV[J.q && J.q.pea ? 1 : 0], o = E(0, 0, 0), u = E(1, 0, 0), m1 = H(u[0] - o[0], u[1] - o[1]) || 40;
    if (na > .02 && J.tee.length > 1) {
      const p = teel(J, 1.9); if (p) {                                                  // nool: hele ots, sabast sulab maasse
        const a = Math.atan2(p[1] - me.y, p[0] - me.x), r = 1.55 + .1 * Math.sin(L.t * 3.2), X = (f, s) => E(me.x + Math.cos(a) * (r + f) - Math.sin(a) * s, me.y + Math.sin(a) * (r + f) + Math.cos(a) * s, .03), K4 = [X(.5, 0), X(-.34, -.33), X(-.1, 0), X(-.34, .33)], ots = K4[0], saba = X(-.4, 0), g = c.createLinearGradient(saba[0], saba[1], ots[0], ots[1]), w = m1 * .95, kk = X(.05, 0); g.addColorStop(0, v[0] + '30'); g.addColorStop(.55, v[1] + 'e6'); g.addColorStop(1, v[2]);
        c.save(); c.globalAlpha = na * .34; c.globalCompositeOperation = 'lighter'; c.drawImage(kuma(J.q && J.q.pea), kk[0] - w, kk[1] - w / 2, w * 2, w); c.globalCompositeOperation = 'source-over'; c.globalAlpha = na * .95; const joon = () => { c.beginPath(); K4.forEach((q, i) => (i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]))); c.closePath(); }; c.lineJoin = 'round'; c.translate(0, 1.6); joon(); c.fillStyle = 'rgba(12,6,2,.55)'; c.strokeStyle = 'rgba(12,6,2,.35)'; c.lineWidth = 2.4; c.fill(); c.stroke(); c.translate(0, -1.6); joon(); c.fillStyle = g; c.fill(); c.lineWidth = 1; c.strokeStyle = v[2] + '99'; c.stroke(); c.restore(); }
      const samm = 1.3, nihe = (L.t * .85) % samm, lopp = Math.min(J.kaugus - .6, 10.5), pilt = kuma(J.q && J.q.pea); c.save(); c.globalCompositeOperation = 'lighter';
      for (let d = 2.8 + nihe; d < lopp; d += samm) { const q = teel(J, d); if (!q) break; const k = piira((d - 2.7) / .9, 0, 1) * piira((10.5 - d) / 4.5, 0, 1), i = Math.round(d / samm), z = .16 + .07 * Math.sin(L.t * 2.3 + i * 1.9), s = E(q[0], q[1], .02), t = E(q[0], q[1], z), w = m1 * .5, r = m1 * .19; c.globalAlpha = na * k * .62; c.drawImage(pilt, s[0] - w, s[1] - w / 2, w * 2, w); c.globalAlpha = na * k; c.drawImage(pilt, t[0] - r, t[1] - r, r * 2, r * 2); } c.restore();
    }
    const q = J.koht && J.koht.o; if (!on || !q || q.surnud) return; const kuri = q.kes === 'kuri', elus = !!q.kes, B = R.ASJAD && R.ASJAD[String(q.p || '').replace(/\d+$/, '')], z = elus ? (q.korgus || 1.75) * (q.m || 1) + .18 + (q.z || 0) : Math.min(2.6, (B && B.h) || 1) + .3, s = E(q.x, q.y, z), d = H(q.x - me.x, q.y - me.y), hy = Math.sin(L.t * 2.6) * 2.5; if (s[0] < -20 || s[0] > L.W + 20 || s[1] < -10 || s[1] > L.H + 30) return;
    U.leek(c, s[0], s[1] - (elus && !kuri ? (d < 11 ? 40 : 21) : kuri ? 26 : 33) + hy, 1.15, J.q.pea, 1);
  };
};
if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(typeof window !== 'undefined' ? window : globalThis);
