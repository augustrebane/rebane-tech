// Mis sõnu Riigikogus öeldakse: kahe sõna sagedus kuude kaupa nagu helilaine, esimene üles, teine alla. Fail koned.json (tooriistad/avaandmed/saal.py): kuud, sonu (sõnu selles kuus), read [algvorm, sõnaliik (S nimisõna, A omadussõna, V tegusõna, H nimi, M muu), kordi igas kuus (vt `lahti`)]; teksti ega kõnelejaid failis ei ole
let D, S, M, X = [], K, N, L, riba, kirjuta = [], viimased, enne; const nait = {}, KUU = ['jaanuar', 'veebruar', 'märts', 'aprill', 'mai', 'juuni', 'juuli', 'august', 'september', 'oktoober', 'november', 'detsember'], VAHE = 3e4, VARV = ['#ff9a5c', '#7fc4ff'], kuu = i => `${KUU[+D.kuud[i].slice(5) - 1]} ${D.kuud[i].slice(0, 4)}`, jut = s => `„${s}“`;
/** Kuude arvud failis: alla 36 üks märk, alla 972 suur täht ja märk, üle selle „~“ ja kolm märki. */
const lahti = t => [...t.matchAll(/~(...)|([A-Z]?)([0-9a-z])/g)].map(([, a, b, c]) => a ? parseInt(a, 36) : (b ? b.charCodeAt() - 64 : 0) * 36 + parseInt(c, 36));
const PAARID = 'maks toetus|julgeolek haridus|elekter mets|laps pension|Ukraina Venemaa|kool haigla|aitäh vabandust'.split('|').map(p => p.split(' '));
/** Kordi 10 000 sõna kohta kuudes `V`; ilma: kõik kuud kokku. */
const osa = (q, V = N) => { let a = 0, b = 0; for (const i of V) { a += q.v[i]; b += D.sonu[i]; } return a / b * 1e4; }, kord = v => v >= 9.95 ? nf(Math.round(v)) : komaga(v), kuus = (q, i) => D.sonu[i] < VAHE ? null : q.v[i] / D.sonu[i] * 1e4;
function pea() {
  const [a, b] = X, x = osa(a), y = b && osa(b); if (!b) return `${jut(a.s)} öeldakse Riigikogus ${kord(x)} korda 10\u00a0000 sõna kohta`;
  const [p, q, k] = x >= y ? [a, b, x / y] : [b, a, y / x]; return k < 1.1 ? `${jut(a.s)} ja ${jut(b.s)} öeldakse Riigikogus peaaegu sama sageli` : `${jut(p.s)} öeldakse Riigikogus ${k < 1.95 ? `${Math.round(k * 100 - 100)}% sagedamini kui ${jut(q.s)}` : `${k < 9.95 ? komaga(k) : nf(Math.round(k))} korda sagedamini kui ${jut(q.s)}`}`;
}
const kuuosa = () => { const V = X.map(q => kuus(q, K)); return `<h2 class="kuukoht">${kuu(K)[0].toUpperCase() + kuu(K).slice(1)} <small>${V[0] === null ? 'Sel kuul oli istungeid vähe või ei olnud üldse' : 'Mitu korda 10 000 sõna kohta'}</small></h2>${faktid(X.map((q, j) => [`<em style="--c:${VARV[j]}"></em>${esc(q.s)}`, V[j] === null ? '–' : kord(V[j])]))}`; };
function naita() {
  const nimi = S.filter(q => q.l === 'S').slice(0, 10), muutus = (a, b) => S.filter(q => 'SAH'.includes(q.l)).map(q => [q, osa(q, a), osa(q, b)]).filter(q => q[1] > 1.2).sort((a, b) => b[1] / Math.max(b[2], .1) - a[1] / Math.max(a[2], .1)).slice(0, 7), muutusread = L => tulbaread(L.map(([q, a, b]) => rida(q, a / Math.max(b, .1), `${komaga(a / Math.max(b, .1))}×`)), 's', on), rida = (q, v, t) => [v, esc(q.s), t, q.i], on = X[0].i;
  $('pealkiri').textContent = pea(); $('alapealkiri').textContent = X[1] ? `Iga 10\u00a0000 sõna kohta öeldi ${X.map(q => `${jut(q.s)} ${kord(osa(q))}`).join(' ja ')} korda. Arvestatud on kõned alates 2023. aasta aprillist.` : 'Arvestatud on kõned alates 2023. aasta aprillist. Sõna kõik käänded ja pöörded on koos.';
  sisuks(`<div id="kuuosa">${kuuosa()}</div><h2>Võrdle kaht sõna</h2><div class="kiibid">${PAARID.map((p, i) => p.every(s => M.has(s)) ? `<button type="button" data-paar="${i}" aria-pressed="${X[0].s === p[0] && X[1]?.s === p[1]}">${p.join(' ja ')}</button>` : '').join('')}</div>
    <h2>Kõige sagedasemad nimisõnad <small>Mitu korda 10 000 sõna kohta</small></h2>${tulbaread(nimi.map(q => rida(q, osa(q), kord(osa(q)))), 's', on)}<h2>Nüüd sagedamini <small>Mitu korda sagedamini kui varem, viimased 12 kuud</small></h2>${muutusread(muutus(viimased, enne))}<h2>Nüüd harvemini <small>Mitu korda harvemini kui varem, viimased 12 kuud</small></h2>${muutusread(muutus(enne, viimased))}<p class="mut">Siin on ${nf(S.length)} sõna, mida on öeldud vähemalt ${D.vahemalt} korda. Kokku loeti ${nf(Math.round(D.sonu.reduce((a, b) => a + b, 0) / 1e5) / 10, 1)} miljonit sõna.</p>`);
  history.replaceState(null, '', '#' + encodeURIComponent(X.map(q => q.s).join('|'))); L?.nimi(`Helilaine kuude kaupa: ${X.map(q => q.s).join(' üleval, ')}${X[1] ? ' all' : ''}. ${pea()}.`); L?.uuesti();
}

/* Joonis */
const TAUST = {};
/** Liikumatu taust eraldi lõuendil: uue joonistame siis, kui lõuend või vaba ruum on muutunud. Kuni paneeli lohistatakse, venitame vana pilti. */
function taustaks(f) {
  const s = c.canvas.width / W, r = vaba(), v = [c.canvas.width, c.canvas.height, r.x, r.y, r.w, r.h].map(Math.round).join(), t = performance.now(); if (TAUST.v !== v) {
    if (TAUST.siht !== v) { TAUST.siht = v; TAUST.t = t; clearTimeout(TAUST.aeg); TAUST.aeg = setTimeout(() => L?.uuesti(), 150); } if (MOB() && TAUST.C?.width === c.canvas.width && TAUST.C.height === c.canvas.height && t - TAUST.t < 140) { const k = r.h / TAUST.h; c.drawImage(TAUST.C, 0, r.y * (1 - k), W, H * k); return; }
    const C = TAUST.C ||= document.createElement('canvas'), lava0 = c; C.width = c.canvas.width; C.height = c.canvas.height; c = C.getContext('2d'); c.setTransform(s, 0, 0, s, 0, 0); f(r); c = lava0; TAUST.v = v; TAUST.h = r.h;
  }
  c.drawImage(TAUST.C, 0, 0, W, H);
}
const yleminek = (x0, y0, x1, y1, ...V) => { const G = c.createLinearGradient(x0, y0, x1, y1); V.forEach((v, i) => G.addColorStop(i / (V.length - 1), v)); return G; };
/** Istungisaal õhtul: sein kõrgete akendega, laevalgus, põrand ja kuulajad seljaga. Kõik on ühes toonis, et sõnade värvid jääksid esile. */
function istungisaal(r) {
  const m = MOB(), all = m ? r.y + r.h + 16 : H, h = all - (m ? r.y - 20 : 0), y0 = all - h, j = juhus(7), R = (x, y, w, k, v) => { c.fillStyle = v; c.fillRect(x, y, w, k); }, lagi = m ? r.y - 7 : h * .048, paneel = y0 + h * .74, porand = y0 + h * .86;
  R(0, 0, W, H, yleminek(0, 0, 0, all, '#1a1d52', '#2b2c6c', '#35306c')); hele(r.x + r.w / 2, y0 + h * .4, r.w * .6, '#7f7cd0', .26);
  // aknad: väljas on sinine õhtu
  const n = Math.max(3, Math.round(r.w / (m ? 84 : 205))), s = r.w / n, w = s * .46, ya = y0 + h * .17, yb = paneel - h * .035; for (let i = -Math.ceil(r.x / s); i < n + 1; i++) {
    const x = r.x + s * (i + .5), kaar = k => { c.moveTo(x - w / 2 - k, yb + k); c.lineTo(x - w / 2 - k, ya + w / 2); c.arc(x, ya + w / 2, w / 2 + k, Math.PI, 0); c.lineTo(x + w / 2 + k, yb + k); c.closePath(); };
    R(x - s / 2 - s * .055, lagi, s * .11, paneel - lagi, yleminek(x - s * .555, 0, x - s * .445, 0, 'rgba(255,255,255,.02)', 'rgba(220,215,255,.1)', 'rgba(10,10,40,.22)'));
    taida('rgba(226,222,255,.12)', () => kaar(m ? 2.5 : 7)); taida(yleminek(0, ya, 0, yb, '#1b2a6a', '#2e4590', '#4860a6'), () => kaar(0)); c.save(); c.beginPath(); kaar(0); c.clip(); for (let q = 0; q < 7; q++) { c.globalAlpha = .5; ketas(x + (j() - .5) * w, ya + j() * (yb - ya) * .5, m ? .6 : 1.2, '#dfe7ff'); } c.globalAlpha = 1;
    R(x - (m ? .6 : 1.5), ya, m ? 1.2 : 3, yb - ya, 'rgba(24,26,78,.75)'); for (const q of [.3, .53, .76]) R(x - w / 2, ya + (yb - ya) * q, w, m ? 1 : 2.5, 'rgba(24,26,78,.75)');
    for (const e of [-1, 1]) taida(yleminek(x + e * w * .5, 0, x + e * w * .16, 0, '#3b2f74', 'rgba(74,58,134,.55)'), () => { c.moveTo(x + e * w * .52, ya - w); c.lineTo(x + e * w * .2, ya - w); c.quadraticCurveTo(x + e * w * .22, (ya + yb) / 2, x + e * w * .4, ya + (yb - ya) * .68); c.lineTo(x + e * w * .34, yb); c.lineTo(x + e * w * .52, yb); }); c.restore();
  }
  // laevalgus
  R(0, 0, W, lagi, yleminek(0, 0, 0, lagi, '#0f1138', '#1b1d54')); R(0, lagi, W, m ? 1.5 : 4, 'rgba(226,222,255,.16)'); for (let i = -Math.ceil(r.x / s); i < n + 1; i++) { const x = r.x + s * (i + .5); c.save(); c.translate(x, lagi); c.scale(1, .5); hele(0, 0, s * .6, '#e8e2ff', .3); c.restore(); R(x - s * .16, lagi - (m ? 1.5 : 3), s * .32, m ? 1.5 : 3, 'rgba(245,240,255,.8)'); }
  // puitpaneel, põrand ja kuulajad
  R(0, paneel, W, porand - paneel, yleminek(0, paneel, 0, porand, '#2f2a62', '#231f50')); R(0, paneel, W, m ? 1 : 3, 'rgba(226,222,255,.2)'); for (let x = r.x % (s / 3) - s / 3; x < W; x += s / 3) { c.strokeStyle = 'rgba(226,222,255,.07)'; c.lineWidth = 1; c.strokeRect(x + s * .03, paneel + h * .02, s * .27, (porand - paneel) * .62); }
  R(0, porand, W, H - porand, yleminek(0, porand, 0, all, '#2a2759', '#15163f')); for (let i = -2; i < n + 1; i++) taida('rgba(150,170,235,.05)', () => { const x = r.x + s * (i + .5), q = r.x + r.w / 2; c.moveTo(x - w * .4, porand); c.lineTo(x + w * .4, porand); c.lineTo(q + (x + w * .4 - q) * 1.2, all); c.lineTo(q + (x - w * .4 - q) * 1.2, all); });
  for (const [dy, k, v, serv] of [[m ? 5 : 20, m ? .8 : .84, '#232459', 'rgba(190,190,255,.3)'], [m ? 11 : 52, 1, '#12143c', 'rgba(190,190,255,.34)']]) for (let x = -20 + (k < 1 ? 20 : 0); x < W + 40; x += (m ? 27 : 70) * k * (.94 + j() * .14)) {
    const q = (m ? 6 : 16) * k * (.94 + j() * .12), y = all - (m ? 12 : 52) * k + dy - j() * q * .3, juus = j(), kuju = () => { c.roundRect(x - q * 1.75, y + q * 1.12, q * 3.5, q * 6, q * 1.15); c.moveTo(x + q, y); c.ellipse(x, y, q * .92, q * 1.06, 0, 0, 7); if (juus > .66) { c.moveTo(x + q * .46, y - q * 1.05); c.arc(x, y - q * 1.05, q * .46, 0, 7); } else if (juus > .33) c.roundRect(x - q * 1.02, y - q * .3, q * 2.04, q * 1.7, q * .5); };
    c.save(); c.translate(0, m ? -.8 : -1.6); taida(serv, kuju); c.restore(); taida(v, kuju);
  }
}
function joonista(t) {
  const m = MOB(), r = vaba(); taustaks(istungisaal); if (!X.length) return;
  const [a, b] = X, n = D.kuud.length, sk = m ? 25 : piir(54, 80, r.h * .066), pais = m ? 40 : sk + 58, all = m ? 40 : sk + 78, x0 = r.x + (m ? 6 : 30), lai = r.w - (m ? 12 : 60), bw = lai / n, cy = r.y + pais + (r.h - pais - all) / 2, pool = (r.h - pais - all) / 2 - (m ? 22 : 30), mx = Math.max(...X.flatMap(q => N.map(i => kuus(q, i)))) || 1, e = t / 1000, px = x0 + (K + .5) * bw;
  // valgusvihk laest valitud kuule
  const vx = lahene(nait, 'vihk', px, .18), vy = m ? r.y - 6 : 0; let liigub = Math.abs(vx - px) > .3; const vihk = (k, v) => taida(v, () => { c.moveTo(vx - bw * .5 * k, vy); c.lineTo(vx + bw * .5 * k, vy); c.lineTo(vx + bw * 2.2 * k, cy + pool + 20); c.lineTo(vx - bw * 2.2 * k, cy + pool + 20); }), G0 = yleminek(0, vy, 0, cy + pool + 20, 'rgba(240,238,255,.2)', 'rgba(240,238,255,.13)', 'rgba(240,238,255,0)'); vihk(1, G0); vihk(.55, G0);
  [a, b || a].forEach((q, j) => { const s = j ? 1 : -1; for (let i = 0; i < n; i++) {
    const v = kuus(q, i), siht = (v ?? 0) / mx, k = lahene(nait, `${j}|${i}`, siht, .14), x = x0 + (i + .5) * bw, on = i === K; if (Math.abs(k - siht) > .003) liigub = true; if (v === null) { ketas(x, cy + s * (m ? 3 : 5), m ? 1 : 1.8, 'rgba(210,220,255,.5)'); continue; }
    const h = Math.max(m ? 2 : 3, k * pool * (1 + (t ? .035 * Math.sin(e * 3 + i * .9 + j) : 0))), w = bw * .72, V = b || !j ? VARV[j] : VARV[0], y = s < 0 ? cy - h - (m ? 1 : 2) : cy + (m ? 1 : 2), tuhm = b || !j ? 1 : .5; c.globalAlpha = .16 * tuhm; kast(x - bw * .62, y - bw * .26, bw * 1.24, h + bw * .52, bw * .6, V);
    c.globalAlpha = tuhm; c.fillStyle = on ? yleminek(0, cy, 0, cy + s * h, V, '#ffffff') : yleminek(0, cy, 0, cy + s * h, segu(V, '#2a2b68', .5), V, segu(V, '#ffffff', .22)); c.beginPath(); c.roundRect(x - w / 2, y, w, h, w / 2); c.fill(); c.globalAlpha = 1;
  } }); if (liigub) L.uuesti();
  c.fillStyle = 'rgba(232,236,250,.6)'; c.fillRect(x0, cy - .5, lai, 1); D.kuud.forEach((k, i) => { if (i && !k.endsWith('-01')) return; const x = x0 + i * bw; if (i) { c.fillStyle = 'rgba(232,236,250,.34)'; c.fillRect(x, cy - pool, 1, pool * 2); } const y = +k.slice(0, 4); if (i || !m) silt(y, i ? x + (m ? 18 : 30) : x + 24, r.y + r.h - all + (m ? 2 : 4), { k: m ? 12 : sk * .32, p: 600, v: '#d3dcf8', s: '#1d1f55', l: 3 }); });
  const nimed = (q, y, v) => { let k = sk; while (k > 14 && laius(q.s, k, 800) > r.w - (m ? 20 : 60)) k -= 2; silt(q.s, r.x + r.w / 2, y, { k, p: 800, v, s: '#14174a', l: m ? 6 : 9 }); }; nimed(a, r.y + (m ? 22 : sk + 16), VARV[0]); if (b) nimed(b, r.y + r.h - (m ? 6 : 62), VARV[1]);
  // Valitud kuu arvud laine otsas
  X.forEach((q, j) => { const v = kuus(q, K); if (v === null) return; const s = j ? 1 : -1, h = nait[`${j}|${K}`] * pool, w = laius(kord(v), m ? 15 : 24, 800) / 2; silt(kord(v), piir(r.x + w, r.x + r.w - w, px), cy + s * (h + (m ? 8 : 14)) + (j ? (m ? 11 : 18) : 0), { k: m ? 15 : 24, p: 800, s: '#0f1440' }); });
}
/** Otsing: kõigepealt sama sõna, siis sõna, mille vorm see võib olla („maksudest“ on „maks“ ja lõpp), siis sõnad, mis nii algavad; viimaks sarnane algus. */
function leia(s) {
  const k = lame(s), sama = q => { let i = 0; while (i < q.k.length && q.k[i] === k[i]) i++; return i; }, aste = q => q.k === k ? 0 : q.k.length > 2 && k.startsWith(q.k) && k.length - q.k.length < 6 ? 1 : q.k.startsWith(k) ? 2 : k.length > 3 && sama(q) > 3 && sama(q) >= q.k.length - (q.l === 'V' ? 2 : 1) && sama(q) >= k.length * .5 ? 3 : 9;
  const R = S.map(q => [aste(q), q]).filter(q => q[0] < 9).sort((a, b) => a[0] - b[0] || (a[0] % 2 ? b[1].k.length - a[1].k.length : 0) || b[1].n - a[1].n).slice(0, 7).map(([, q]) => ({ t: q.s, pikk: `${kord(osa(q))} korda 10 000 sõna kohta`, q })); if (!R.length) R.teade = 'Seda sõna öeldi harva või on see nimi. Proovi teist sõna.'; return R;
}
(async () => {
  $('info').innerHTML = '<p class="ootab">Laen sõnu …</p>'; try { D = await andmed('koned'); } catch (e) { return viga($('info'), e); }
  N = D.kuud.map((_, i) => i).filter(i => D.sonu[i] >= VAHE); K = N.at(-1); const piirkuu = D.kuud.length - 12; viimased = N.filter(i => i >= piirkuu); enne = N.filter(i => i < piirkuu);
  S = D.read.map(([a, l, t]) => { const s = a.replace('_', ' '), v = lahti(t); return { s, l, v, k: lame(s), n: v.reduce((a, b) => a + b, 0) }; }).sort((a, b) => b.n - a.n); S.forEach((q, i) => { q.i = i; }); M = new Map(S.map(q => [q.s, q])); let h = []; try { h = decodeURIComponent(location.hash.slice(1)).split('|').map(s => M.get(s)).filter(Boolean); } catch { /* vigane link */ }
  X = h.length ? h.slice(0, 2) : PAARID[0].map(s => M.get(s)).filter(Boolean); L = lava(joonista, { klops: x => { const m = MOB(), r = vaba(), i = Math.floor((x - r.x - (m ? 6 : 30)) / ((r.w - (m ? 12 : 60)) / D.kuud.length)); if (i >= 0 && i < D.kuud.length) riba.sea(i); } }); L.osutab(true);
  const sea = Q => { X = Q.filter(Boolean); if (!X.length) X = [S.find(q => q.l === 'S')]; if (X[1] === X[0]) X.length = 1; kirjuta.forEach((f, j) => f(X[j]?.s || '')); naita(); };
  kirjuta = [loendiotsing('sona1', 'Otsi sõna', 'Esimene sõna', leia, ({ q }) => sea([q, X[1]]), () => { $('sona1').focus(); }), loendiotsing('sona2', 'Võrdle sõnaga', 'Teine sõna', leia, ({ q }) => sea([X[0], q]), () => sea([X[0]]))];
  const paar = document.createElement('div'); paar.className = 'sonapaar'; $('info').before(paar); paar.append(...['sona1', 'sona2'].map(k => $(k).parentNode)); paar.after($('ajad'));
  riba = ajariba({ min: 0, max: D.kuud.length - 1, v: K, nimi: 'Kuu', tekst: kuu, silt: kuu, margid: D.kuud.map((k, i) => [i, k.slice(0, 4)]).filter(([i, y]) => D.kuud[i].endsWith('-01')), mangi: 6, muutus: v => { K = v; if ($('kuuosa')) $('kuuosa').innerHTML = kuuosa(); L.uuesti(); } });
  $('info').onclick = e => { const b = e.target.closest('[data-paar], [data-s]'); if (!b) return; if (b.dataset.paar) sea(PAARID[b.dataset.paar].map(s => M.get(s))); else sea([S[b.dataset.s], X[1]]); }; sea(X);
})();
