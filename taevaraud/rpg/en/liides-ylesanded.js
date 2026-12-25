/* Tehtud skriptiga rpg/inglise/tolge.js failist demo/rpg/liides-ylesanded.js. Ära muuda käsitsi. */
'use strict';
/* Taevaraud, liides: ülesannete jälgimine. Üks ülesanne on jälgitav (mängija valitud või põhilugu) ja juhib teed:
   jälgija ekraanil, helendav joon maas, leek sihi kohal, tee mõlemal paiga kaardil.
   Jälgijas on iga ülesanne tahvel nagu teeviit: raudsihik (nool; kohal leek; tehtud sammu järel linnuke), nimi, kaugus, lühike lause, loenduri täpid ja paigad teel.
   Arvutis on ees jälgitav ülesanne ja all ühekõrguste ridadena need, mille siht on siinsamas, igaüks oma noole ja kaugusega. Telefonis on üks tahvel ja täpirida: täpp iga ülesande kohta, täis täpp on siinsamas;
   täppe puudutades või tahvlit libistades tuleb järgmine. Sihikut vajutades jääb alles ainult nool ja kaugus (seade jalgijaTekst). Kõndides ja võideldes seisab jälgija paigal: vt jaotist „Jälgija ekraanil".
   Tee otsib simulatsiooni enda teeotsing (S.ruum.tee), seega läheb nool ümber seinte; kui teed ei ole (kinnine uks), näitab ta otse. Sihi leiab R.yl.sihikoht.

   L.ylesanded()            käsil ülesanded: [{ id, nimi, pea, tekst, lyhi, n, vaja, siht }]; lyhi on lühem lause jälgijale ('' = sama mis tekst)
   L.juht                   { q, koht, tee: [{ x, y }], kaugus (m), nurk (ekraanil) | null }: jälgitav ülesanne ja tee selleni
   L.jalgi(id) · L.jalgiJargmist(samm)   vali jälgitav; klahv N võtab järgmise, samm −1 eelmise
   L.ylKoht(q)              { a, nimi, teada, kaugus (paikades), lahim, lahimNimi }: millises paigas siht on ja kas see on juba kaardil
   L.jalgija                { el, uuenda(peidus), naitab(id) }: hud paigutab ja uuendab; naitab ütleb, kas ülesanne on praegu jälgijas näha
   L.teejuht(c, E, su, dt)  annab mootorile maas helendava joone (M.rada) ja joonistab leegi sihi kohale (kutsub liides-sildid iga kaader)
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
/* jälgitava ülesande tee punktiirina kaardile: X(x, y) → punkt lõuendil. Joon algab sihist, et punktid seisaksid paigal ega liiguks koos kangelasega. */
U.teeKaardile = (c, J, X, k) => {
  if (!J || !J.koht || !J.q || J.tee.length < 2) return; c.save(); c.lineCap = 'round'; c.lineJoin = 'round'; for (const [v, w] of [['rgba(14,8,4,.75)', 4.2], [VARV[J.q.pea ? 1 : 0][1], 2.1]]) { c.beginPath(); for (let i = J.tee.length - 1; i >= 0; i--) { const p = X(J.tee[i].x, J.tee[i].y); if (i < J.tee.length - 1) c.lineTo(p[0], p[1]); else c.moveTo(p[0], p[1]); } c.setLineDash([.1, 5.2 * k]); c.strokeStyle = v; c.lineWidth = w * k; c.stroke(); } c.restore();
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
    if (!m.K || !m.S || !m.S.me || !m.ala || L.ekraaniNimi) { for (const j of [J, ...read.map(r => r.J)]) { j.q = j.koht = null; j.tee = []; j.nurk = null; j.voti = ''; } return; }
    juhata(J, L.jalgitav(L.ylesanded()), dt); for (const r of read) juhata(r.J, r.valmis ? null : r.q, dt);
  };

  /* ---------- Valik ---------- */
  L.jalgi = id => { const K = m.K; if (!K || !R.yl || !R.yl.jalgi) return; R.yl.jalgi(K, id); L.salvesta(); juhi(0); jalgija.uuenda(peidus0); };
  L.jalgiJargmist = samm => { const V = L.ylesanded(), q = L.jalgitav(V); if (V.length < 2) { L.heli('ei'); return; } L.heli('klops'); L.markeeri('jalgija', 1); L.jalgi(V[(V.findIndex(z => z.id === (q && q.id)) + (samm || 1) + V.length) % V.length].id); };

  /* ---------- Jälgija ekraanil ----------
     Reegel: jälgija seisab paigal. Kõndimine, võitlus ja hiir ei muuda ühegi tahvli kohta ega kõrgust; seda teevad ainult ülesanded ise (uus samm, tehtud, uus või teine valitud ülesanne, teine paik).
     Ka siis ei hüppa midagi: tekst hajub üle, tahvli kõrgus ja ridade kohad libisevad (kohad arvutab sea(), üleminekud teeb stiil).
     Peatahvel P on kogu aeg sama element, milles ülesanne vahetub. Kõrvalread on ühekõrgused; igaüks tunneb end ülesande järgi ära.
     Nool pöörleb vedruga iga kaader, kaugus muutub harva ja kindlas veerus, „kohal" tuleb ja läheb eri kaugusel. Jutu, paneeli ja (püstises telefonis) bossi riba ajal jääb kõik ootele, et mängija muutust ka näeks. */
  const HAJUB = .14, LINNUKE_S = 1.1, VALMIS_S = 2.2, LAHEB = .3, RIDA = 40, KOKKU = 50;      // sekundites: tekst hajub ära, linnuke enne uut sammu, tehtud ülesanne, lahkuv rida; pikslites: kõrvalrea ja kokku volditud tahvli kõrgus
  for (const [k, v] of [['pea', RAAM(['#c39d5e', '#5d4726'], ['rgba(38,27,18,.92)', 'rgba(13,9,7,.9)'])], ['sini', RAAM(['#7f9fc6', '#374c66'], ['rgba(24,27,34,.92)', 'rgba(9,10,14,.9)'])], ['muu', RAAM(['#5d7590', '#2c3a4b'], ['rgba(25,24,26,.86)', 'rgba(11,10,11,.84)'])], ['muukuld', RAAM(['#94784a', '#483820'], ['rgba(31,24,17,.86)', 'rgba(12,9,7,.84)'])], ['puna', RAAM(['#c0573f', '#5a2318'], ['rgba(43,17,12,.9)', 'rgba(17,8,6,.88)'])], ['rong', RONGAS()]]) L.juur.style.setProperty('--jr-' + k, v);
  const el = h('div.tr-jalgija', { role: 'group', 'aria-label': 'Quests', hidden: true }), koikN = h('span'), tapirida = h('button.tr-yltapid', { 'aria-label': 'Next quest', onclick: L.klops(() => L.jalgiJargmist()) });
  const jalus = h('div.tr-yljalus', h('button', { 'aria-label': 'Next quest', onclick: L.klops(() => L.jalgiJargmist()) }, h('span.tr-klahv', 'N'), h('span', 'Next')), h('button', { 'aria-label': 'All quests', onclick: L.klops(() => L.ava('raamat', { ptk: 'yl' })) }, h('span.tr-klahv', 'J'), koikN));
  let P = null, read = [], lahkujad = [], jal = '', moodud = '', kelle = null, peidus0 = false, varjus = 0, lahtiKuni = 0, uusKuni = 0, pyhe = 0;
  const koik = () => (P ? [P, ...read] : read), kirjuta = (e, t) => { t = U.jutumargid(t); if (e.textContent !== t) { e.textContent = t; return true; } return false; }, lause = q => q.lyhi || q.tekst, tehtud = id => { const y = m.K && m.K.edu.yl[id]; return !!(y && y.valmis); };
  const uuesti = (e, k) => { e.classList.remove(k); void e.offsetWidth; e.classList.add(k); };

  /* Kõrgused ja kohad. Tahvli loomulik kõrgus tuleb tekstist, mille laius on kindel (--jl) ka siis, kui tahvel parajasti kitseneb. kohe = ilma üleminekuta (algus, ekraani pööramine). */
  const nimeks = () => { const e = P.nimi, s = P.nimi.textContent + el.clientWidth + L.seade('suurTekst'); if (P.nimeS === s) return; P.nimeS = s; e.style.fontSize = ''; const g = document.createRange(), c = getComputedStyle(e); e.style.whiteSpace = 'nowrap'; g.selectNodeContents(e); const w = g.getBoundingClientRect().width / (L.z || 1), k = (e.clientWidth - parseFloat(c.paddingRight)) / w; e.style.whiteSpace = ''; if (w && k < 1 && k > .83) e.style.fontSize = Math.floor(parseFloat(c.fontSize) * k * 4 - .5) / 4 + 'px'; };      // nimi mahub ühele reale: vajadusel läheb kiri kuni kuuendiku võrra väiksemaks
  const sea = kohe => {
    if (!P || !el.clientWidth) return; if (kohe) el.classList.add('kohe'); const kokku = el.classList.contains('kokku'); el.style.setProperty('--jl', Math.max(120, el.clientWidth - (L.puude ? 23 : 25)) + 'px'); nimeks();
    const kp = kokku ? KOKKU : Math.max(KOKKU, P.sisu.offsetHeight); let y = kp; P.el.style.height = kp + 'px'; for (const r of read) { r.el.style.transform = 'translateY(' + (y + 5) + 'px)'; if (!kokku) y += 5 + RIDA; }
    const alla = L.puude ? tapirida : jalus; alla.style.transform = 'translateY(' + (L.puude ? y - 4 : y + 4) + 'px)'; if (!kokku && !alla.classList.contains('varjus')) y += L.puude ? 22 : 32; el.style.height = y + 'px'; if (kohe) { void el.offsetWidth; el.classList.remove('kohe'); } moot(y);
  };
  const moot = y => { L.jalgKast = !y || el.hidden || varjus ? null : { x: el.offsetLeft, y: el.offsetTop, w: el.offsetWidth, h: y }; };
  const peida = kohe => { if (el.hidden) return; if (kohe) { varjus = 0; el.hidden = true; el.classList.remove('varjus'); } else if (!varjus) { varjus = L.t + .26; el.classList.add('varjus'); } moot(0); };
  const ilmu = () => { if (!el.hidden && !varjus) return; const oli = el.hidden; varjus = 0; el.hidden = false; if (oli) { el.classList.add('varjus'); sea(true); void el.offsetWidth; } el.classList.remove('varjus'); sea(); };

  /* loendur: täpp iga asja kohta, üle kahekümne on riba */
  const loendur = (r, q) => {
    const v = q.vaja > 1 ? q.vaja : 0, n = piira(q.n, 0, v); if (!r.tapid) { r.loe.hidden = !v; if (v && r.n !== n) { const oli = r.n >= 0; r.n = n; kirjuta(r.loe, n + '/' + v); if (oli) uuesti(r.loe, 'uus'); } return; }
    if (r.v !== v) { r.v = v; r.n = -1; U.tyhjenda(r.tapid); r.tapid.classList.toggle('tihe', v > 10); if (v) { r.arv = h('b.tr-num'); for (const e of v > 20 ? [h('span.riba', h('i'))] : Array.from({ length: v }, () => h('i'))) r.tapid.append(e); r.tapid.append(r.arv); } }
    if (!v || r.n === n) return; const enne = r.n; r.n = n; kirjuta(r.arv, n + '/' + v); if (v > 20) r.tapid.querySelector('.riba i').style.width = n / v * 100 + '%'; else r.tapid.querySelectorAll('i').forEach((e, i) => { e.classList.toggle('on', i < n); if (enne >= 0 && i >= enne && i < n) uuesti(e, 'uus'); }); if (enne >= 0) uuesti(r.arv, 'uus');
  };
  /* paigad teel; mida kangelane veel ei tea, selle asemel on …, ja pikal teel jäävad alles algus ja lõpp */
  const teeNimed = T => { const A = alad(), v = []; for (const a of T) { const n = !L.alaSeis || L.alaSeis(a) ? (A[a] || {}).nimi || a : '…'; if (n !== '…' || v[v.length - 1] !== '…') v.push(n); } return v.length > 3 ? [v[0], '…', v[v.length - 1]].filter((q, i, w) => q !== w[i - 1]) : v; };
  /* Peatahvli alumine rida on alati olemas, et kõrgus ei muutuks: siinsamas loenduri täpid (või „Siinsamas"), mujal paigad teel */
  const jalg = r => {
    const q = r.q, k = J.q && J.q.id === q.id ? J.koht : null, s = k ? null : L.ylKoht(q), siin = k ? !k.teel : !!s.a && !!m.ala && s.a === m.ala.id, loeb = q.vaja > 1, t = k && k.teel ? teeNimed(k.teel).join(' › ') : siin ? 'Right here' : s && s.a ? s.nimi : 'No one knows where';
    r.tapid.hidden = !(loeb && siin); r.teel.hidden = loeb && siin; kirjuta(r.teel, (loeb ? piira(q.n, 0, q.vaja) + '/' + q.vaja + ' · ' : '') + t);
  };
  const taida = (r, q) => {
    if (r.id !== q.id) { r.id = q.id; r.v = r.n = -1; r.m = r.mT = 0; r.kohal = false; } r.q = q; r.el.dataset.id = q.id; r.el.classList.toggle('pea', !!q.pea); r.el.classList.toggle('korval', !q.pea); kirjuta(r.nimi, q.nimi); loendur(r, q); if (r.tekst) { kirjuta(r.tekst, lause(q)); jalg(r); }
    r.nupp.setAttribute('aria-label', (r.pea ? 'Quest you follow: ' : 'Follow the quest: ') + q.nimi + '. ' + lause(q)); if (!r.pea) r.nupp.title = L.puude ? '' : lause(q);
  };
  const voldi = () => { L.heli('klops'); lahtiKuni = 0; L.pane('jalgijaTekst', el.classList.contains('kokku')); jalgija.uuenda(peidus0); };
  const tahvel = pea => {
    const r = { id: '', pea, q: null, J: pea ? J : uusJuht(2), kuni: 0, valmis: 0, jargmine: null, vahe: 0, a: null, av: 0, at: 0, m: 0, mT: 0, kohal: false, s: '', v: -1, n: -1, nimi: h('h4'), kaug: h('b.kaugus.tr-num'), sihik: h('span.tr-sihik', { 'aria-hidden': 'true' }, h('i.noel', { html: NOEL }), leegiEl(1), leegiEl(0), h('i.linnuke', { html: LINNUKE })) }; r.sihik.children[1].classList.add('kuld'); r.sihik.children[2].classList.add('sini');
    if (pea) {
      Object.assign(r, { tekst: h('p', { 'aria-live': 'polite' }), tapid: h('span.tapid', { hidden: true }), teel: h('small.teel') }); r.sisu = h('span.tr-ylsisu', r.nimi, r.tekst, r.tapid, r.teel); r.nupp = h('button.tr-ylaken', { title: L.puude ? null : 'Open in the book', onclick: L.klops(() => { if (performance.now() - pyhe < 400) return; if (el.classList.contains('kokku')) voldi(); else L.ava('raamat', { ptk: 'yl', id: r.id }); }) }, r.sisu); libista(r.nupp);
      r.el = h('div.tr-yl.jalgitav', r.nupp, r.kaug, h('button.tr-sihikunupp', { 'aria-label': 'Show or hide the quest text', title: L.puude ? null : 'Show or hide the text', onclick: L.klops(voldi) }, r.sihik));
    } else { r.loe = h('b.loe.tr-num', { hidden: true }); r.el = r.nupp = h('button.tr-yl.muu', { onclick: L.klops(() => { L.heli('klops'); L.jalgi(r.id); }) }, h('span.tr-ylrida1', r.nimi, r.loe), r.kaug, r.sihik); } return r;
  };
  /* sõrmega tahvlit külili libistades tuleb järgmine või eelmine ülesanne */
  const libista = e => { let a = null; e.addEventListener('pointerdown', q => { a = q.pointerType === 'mouse' ? null : [q.clientX, q.clientY]; }); e.addEventListener('pointerup', q => { if (!a) return; const dx = q.clientX - a[0], dy = q.clientY - a[1]; a = null; if (Math.abs(dx) > 26 && Math.abs(dx) > Math.abs(dy) * 1.4) { pyhe = performance.now(); L.jalgiJargmist(dx < 0 ? 1 : -1); } }); };

  /* Peatahvli muutused: vaheta = tekst hajub ära ja asemele tuleb teine; samm = enne linnuke, siis uus lause; valmis = linnuke ja „Tehtud" */
  const vaheta = (q, uus) => { P.jargmine = q; P.uus = !!uus; if (P.vahe) return; P.vahe = L.t + HAJUB; P.el.classList.add('vahetub'); };
  const samm = q => { P.jargmine = q; P.kuni = L.t + LINNUKE_S; P.el.classList.add('tehtud'); lahtiKuni = Math.max(lahtiKuni, P.kuni + 6); };
  const valmis = r => { r.valmis = 1; r.jargmine = null; r.kuni = L.t + VALMIS_S; r.el.classList.add('tehtud', 'valmis'); kirjuta(r.kaug, 'Done'); if (r.q.vaja > 1) loendur(r, Object.assign({}, r.q, { n: r.q.vaja })); lahtiKuni = Math.max(lahtiKuni, r.kuni + 6); };
  const lahku = r => { r.kuni = L.t + LAHEB; r.el.classList.add('laheb'); r.el.tabIndex = -1; lahkujad.push(r); };

  const jalgija = L.jalgija = { el, naitab: id => !el.hidden && !varjus && koik().some(r => r.id === id && !r.valmis), uuenda(peidus) {
    peidus0 = peidus; if (m.K !== kelle) { kelle = m.K; tyhjaks(); } if (!m.K) { peida(true); return; } if (L.ekraaniNimi || (el.parentNode && el.parentNode.style.display === 'none')) return; if (peidus) { peida(); return; } if (L.avatud && P) { if (el.hidden && P.q) ilmu(); return; }
    const V = L.ylesanded(), q = L.jalgitav(V); if (!q && !(P && P.valmis)) { if (P && P.q && tehtud(P.id)) valmis(P); else { peida(); return; } }
    const algus = !P; if (algus) { P = tahvel(1); el.append(P.el, jalus, tapirida); } const kinni = () => !L.seade('jalgijaTekst') && L.t > lahtiKuni, vaba = L.puude ? 0 : piira(Math.floor((L.H - el.offsetTop - 330) / (RIDA + 5)), 0, 3), siin = V.filter(z => !(q && z.id === q.id) && L.ylSiin(z));
    const s = [V.map(z => z.id + z.n + lause(z) + (siin.includes(z) ? 1 : 0)), q && q.id, vaba, kinni(), L.puude, P.valmis, read.filter(r => r.valmis).map(r => r.id + (L.t < r.kuni ? 1 : 0))].join('|'); if (s === jal) { ilmu(); return; } jal = s;
    if (!P.q) { taida(P, q); juhi(0); } else if (P.valmis || !q) { /* linnuke on ees, järgmine tuleb ajad() kaudu */ } else if (P.vahe) P.jargmine = q; else if (P.id !== q.id) { if (tehtud(P.id)) valmis(P); else vaheta(q); if (P.kuni && !P.valmis) { P.kuni = 0; P.el.classList.remove('tehtud'); } }
    else if (P.kuni) P.jargmine = q; else if (lause(P.q) !== lause(q)) samm(q); else taida(P, q);
    const uued = []; for (const r of read) if (!r.valmis && !V.some(z => z.id === r.id) && tehtud(r.id)) valmis(r);
    for (const z of siin.slice(0, vaba)) { let r = read.find(x => x.id === z.id && !x.valmis); if (r) taida(r, z); else { r = tahvel(0); taida(r, z); if (m.S && m.S.me && m.ala && !L.ekraaniNimi) juhata(r.J, z, 0); r.el.classList.add('tuleb'); el.insertBefore(r.el, jalus); } uued.push(r); }
    read.forEach((r, i) => { if (r.valmis && L.t < r.kuni) uued.splice(Math.min(i, uued.length), 0, r); else if (!uued.includes(r)) lahku(r); }); read = uued;
    const kokku = kinni(), mitu = V.length > 1 && !kokku; el.classList.toggle('kokku', kokku); jalus.classList.toggle('varjus', L.puude || !mitu); tapirida.classList.toggle('varjus', !L.puude || !mitu); kirjuta(koikN, 'All ' + V.length);
    if (L.puude) { while (tapirida.childElementCount > V.length) tapirida.lastChild.remove(); while (tapirida.childElementCount < V.length) tapirida.append(h('i')); V.forEach((z, i) => { tapirida.children[i].className = (z.pea ? 'pea' : 'korval') + (q && z.id === q.id ? ' on' : siin.includes(z) ? ' siin' : ''); }); }
    naita(); if (algus || el.hidden) { ilmu(); sea(true); } else sea(); for (const r of read) if (r.el.classList.contains('tuleb')) { void r.el.offsetWidth; r.el.classList.remove('tuleb'); }
  } };
  const tyhjaks = () => { for (const r of [...koik(), ...lahkujad]) r.el.remove(); P = null; read = []; lahkujad = []; jal = ''; uusKuni = 0; peida(true); };

  /* Arvud ja nooled. Kaugus ümardatakse seda jämedamalt, mida kaugemal siht on, ja vahetub kõige rohkem kolm korda sekundis. */
  const naita = () => {
    if (!m.K) return; for (const r of koik()) {
      if (r.kuni || r.vahe || !r.q) continue; const Q = r.J, k = Q.q && Q.q.id === r.id ? Q.koht : null; if (r.pea && J.q && (J.q.id !== r.id || lause(J.q) !== lause(r.q))) continue; const d = Q.kaugus, tapa = (r.q.siht || {}).k === 'tapa';
      r.kohal = !!k && k.valju == null && (Q.nurk === null || d < (r.kohal ? (tapa ? 10 : 4.5) : tapa ? 6 : 2.5)); const s = !k ? 'ei' : r.kohal ? 'here' : 'nool'; if (r.s !== s) { if (s === 'nool' && r.s !== 'nool') r.a = null; r.s = s; r.sihik.className = 'tr-sihik ' + s; r.mT = 0; } if (s === 'nool' && Q.nurk !== null) r.at = Q.nurk / TAU * 360;
      if (s === 'nool') { const samm = d >= 100 ? 10 : d >= 10 ? 5 : 2; if (!(r.m && Math.abs(d - r.m) < samm * .7) && L.t >= r.mT) { r.m = Math.max(2, Math.round(d / samm) * samm); r.mT = L.t + .33; } } kirjuta(r.kaug, s === 'ei' ? '' : s === 'here' ? 'here' : r.m + ' m'); if (r.pea) jalg(r);
    }
  };
  /* kriitilise summutusega vedru: jõuab kohale umbes kolmandiku sekundiga, ei võngu ega hüppa ka siis, kui suund äkki muutub */
  const poora = (r, dt) => { if (r.s !== 'nool') return; const w = 11; if (r.a === null) { r.a = r.at; r.av = 0; } else { const d = ((r.a - r.at) % 360 + 540) % 360 - 180, j = (r.av + w * d) * dt, e = Math.exp(-w * dt); r.a += (d + j) * e - d; r.av = (r.av - w * j) * e; } const t = 'rotate(' + r.a.toFixed(1) + 'deg)'; if (r.tr !== t) { r.tr = t; r.sihik.firstChild.style.transform = t; } };
  /* mille aeg on käes: hajunud tekst, linnukese järel uus samm, tehtud ülesanne, lahkunud rida */
  const ajad = () => {
    if (varjus && L.t >= varjus) { varjus = 0; el.hidden = true; el.classList.remove('varjus'); } if (!P) return; if (L.avatud || el.hidden) { for (const r of koik()) if (r.kuni && !r.valmis) r.kuni = Math.max(r.kuni, L.t + .8); return; }
    if (P.vahe && L.t >= P.vahe) { const q = P.jargmine; P.vahe = 0; P.jargmine = null; if (q) { taida(P, q); P.el.classList.remove('tehtud', 'valmis', 'vahetub'); if (P.uus) { P.el.classList.add('uus'); uusKuni = L.t + .2; } naita(); sea(); } } else if (P.kuni && !P.vahe && L.t >= P.kuni) { const oli = P.valmis, q = oli ? L.jalgitav() : P.jargmine; P.kuni = P.valmis = 0; if (q) vaheta(q, !oli); else { jal = ''; peida(); } }
    if (uusKuni && L.t >= uusKuni) { uusKuni = 0; P.el.classList.remove('uus'); } if (read.some(r => r.valmis && L.t >= r.kuni)) jalgija.uuenda(peidus0); if (lahkujad.length) lahkujad = lahkujad.filter(r => (L.t < r.kuni ? true : (r.el.remove(), false)));
  };
  L.jalgijaUus = () => { jal = ''; moodud = ''; for (const r of koik()) if (r.q && !r.kuni && !r.vahe) taida(r, r.q); };
  let jt = 0; L.igal(dt => {
    ajad(); if (!el.hidden && !L.avatud) for (const r of koik()) if (!r.kuni) poora(r, dt); jt -= dt; if (jt > 0) return; jt = .12; const enne = J.voti; juhi(.12); if (!m.K) return; if (m.K !== kelle || J.voti !== enne) jalgija.uuenda(peidus0); if (el.hidden || !P) return;
    naita(); const s = [L.W, L.H, el.clientWidth, L.puude, L.seade('suurTekst')].join(); if (el.clientWidth && s !== moodud) { moodud = s; sea(true); }
  });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { moodud = ''; });

  /* ---------- Maailmas: õrnalt helendav joon mööda teed ja leek sihi kohal ----------
     Joone joonistab mootor maapinnale (M.rada): olendid, asjad ja seinad jäävad selle peale. Siin on ainult joone kuju.
     Tee esimesed 12,5 m on punktidena iga poole meetri tagant, kangelase suhtes. Iga punkt libiseb oma uude kohta, seega ei hüppa joon ka siis, kui tee ümber arvutatakse; nurgad on silutud. */
  const PT = 26, SP = Array.from({ length: PT }, () => [0, 0]), QP = Array.from({ length: PT }, () => [0, 0]), JP = new Float32Array(72 * 4), RADA = { 1: [1, .60, .20], 0: [.30, .62, 1] }, sujuv = (a, b, v) => { const u = piira((v - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
  let na = 0, teeId = '', rahuT = 9, joonis = 0, lO = null, lA = 0;
  const silu = (me, u) => { for (let i = 0; i < PT; i++) { const q = teel(J, i * .5), p = SP[i], x = q ? q[0] - me.x : 0, y = q ? q[1] - me.y : 0; p[0] += (x - p[0]) * u; p[1] += (y - p[1]) * u; } };
  const rada = (me, tug) => {
    const M = m.M; if (!M || !M.rada) return; const lopp = Math.min(J.kaugus - .5, 11.8), algus = .8; if (tug < .01 || lopp - algus < .6) { if (joonis) { joonis = 0; M.rada(JP, 0); } return; }
    const viim = Math.min(PT - 1, Math.ceil(J.kaugus * 2)); for (let i = 0; i < PT; i++) { QP[i][0] = SP[i][0]; QP[i][1] = SP[i][1]; } for (let k = 0; k < 3; k++) { let ex = QP[0][0], ey = QP[0][1]; for (let i = 1; i < viim; i++) { const q = QP[i], x = q[0], y = q[1]; q[0] = (ex + 2 * x + QP[i + 1][0]) / 4; q[1] = (ey + 2 * y + QP[i + 1][1]) / 4; ex = x; ey = y; } }
    const n = Math.min(72, Math.ceil((lopp - algus) / .17) + 1), hajub = Math.min(5.5, (lopp - algus) * .6); for (let k = 0; k < n; k++) {
      const d = algus + (lopp - algus) * k / (n - 1), i = Math.min(PT - 2, Math.floor(d * 2)), u = d * 2 - i, a = QP[Math.max(0, i - 1)], b = QP[i], c = QP[i + 1], e = QP[Math.min(PT - 1, i + 2)], kr = z => .5 * (2 * b[z] + (c[z] - a[z]) * u + (2 * a[z] - 5 * b[z] + 4 * c[z] - e[z]) * u * u + (3 * b[z] - a[z] - 3 * c[z] + e[z]) * u * u * u), j = k * 4, w = J.kaugus - d, tx = c[0] - b[0], ty = c[1] - b[1], tl = H(tx, ty) || 1, lai = (.075 * Math.sin(w * .83) + .045 * Math.sin(w * 1.9 + 1.3)) * sujuv(algus, 3.5, d);      // õige õrn looklemine, et joon ei oleks nagu nööriga tõmmatud; laine on maa küljes, mitte kangelase
      JP[j] = me.x + kr(0) - ty / tl * lai; JP[j + 1] = me.y + kr(1) + tx / tl * lai; JP[j + 2] = w; JP[j + 3] = tug * sujuv(algus, 2.8, d) * (1 - sujuv(lopp - hajub, lopp, d));
    } joonis = 1; M.rada(JP, n, RADA[J.q.pea ? 1 : 0]);
  };
  L.juhtOlend = () => (J.koht && J.koht.o && L.seade('teejuht') ? J.koht.o : null);
  L.juhtValju = () => (J.koht && J.koht.valju != null && L.seade('teejuht') ? { id: J.koht.valju, pea: J.q.pea } : null);
  L.teejuht = (c, E, su, dt) => {
    const me = m.S && m.S.me, on = !!me && !me.surnud && !L.avatud && !!J.koht && J.tee.length > 1 && L.seade('teejuht'), id = on ? J.q.id + '|' + m.ala.id : ''; rahuT = L.ohtLahedal || (m.S && m.S.boss && !m.S.boss.surnud) ? 0 : rahuT + dt;
    if (on) lyhenda(J, me); if (id !== teeId) { teeId = id; na = 0; if (on) silu(me, 1); } na += piira((on && rahuT > .9 && J.kaugus > (na > .5 ? 3 : 4.5) ? 1 : 0) - na, -dt * 2.5, dt * 1.6); if (on) silu(me, 1 - Math.exp(-dt * 8)); rada(me, on ? na * na * (3 - 2 * na) : 0);      // võitluse ajal hajub joon ära ja tuleb rahus tagasi
    const siht = on && J.koht.o && !J.koht.o.surnud ? J.koht.o : null; if (siht !== lO) { lA -= dt * 5; if (lA <= 0 || !lO) { lO = siht; lA = 0; } } else lA = Math.min(1, lA + dt * 4); const q = lO; if (!q || !me || lA <= .01) return;
    const kuri = q.kes === 'kuri', elus = !!q.kes, B = R.ASJAD && R.ASJAD[String(q.p || '').replace(/\d+$/, '')], z = elus ? (q.korgus || 1.75) * (q.m || 1) + .18 + (q.z || 0) : Math.min(2.6, (B && B.h) || 1) + .3, s = E(q.x, q.y, z), d = H(q.x - me.x, q.y - me.y), hy = Math.sin(L.t * 2) * 1.2; if (s[0] < -20 || s[0] > L.W + 20 || s[1] < -10 || s[1] > L.H + 30) return;
    U.leek(c, s[0], s[1] - (elus && !kuri ? 21 + 19 * piira((13 - d) / 3, 0, 1) : kuri ? 26 : 33) + hy, 1.15, J.q ? J.q.pea : 1, lA);
  };
};
if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(typeof window !== 'undefined' ? window : globalThis);
