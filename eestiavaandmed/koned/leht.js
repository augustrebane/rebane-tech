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
function joonista(t) {
  const m = MOB(), r = vaba(); taevas(t, ['#0a0e2b', '#1a1c50', '#2f2a66']); if (!X.length) return;
  const [a, b] = X, n = D.kuud.length, sk = m ? 25 : 54, pais = m ? 40 : 92, all = m ? 40 : 88, x0 = r.x + (m ? 6 : 30), lai = r.w - (m ? 12 : 60), bw = lai / n, cy = r.y + pais + (r.h - pais - all) / 2, pool = (r.h - pais - all) / 2 - (m ? 24 : 40), mx = Math.max(...X.flatMap(q => N.map(i => kuus(q, i)))) || 1, e = t / 1000, px = x0 + (K + .5) * bw;
  const g = c.createLinearGradient(px - bw * 4, 0, px + bw * 4, 0); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(.5, 'rgba(255,255,255,.1)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(px - bw * 4, cy - pool - 14, bw * 8, pool * 2 + 28);
  let liigub = false; [a, b || a].forEach((q, j) => { const s = j ? 1 : -1; for (let i = 0; i < n; i++) {
    const v = kuus(q, i), siht = (v ?? 0) / mx, k = lahene(nait, `${j}|${i}`, siht, .14), x = x0 + (i + .5) * bw, on = i === K; if (Math.abs(k - siht) > .003) liigub = true; if (v === null) { ketas(x, cy + s * (m ? 3 : 5), m ? 1 : 1.6, 'rgba(200,212,255,.3)'); continue; }
    const h = Math.max(m ? 2 : 3, k * pool * (1 + (t ? .035 * Math.sin(e * 3 + i * .9 + j) : 0))), w = bw * .62, V = b || !j ? VARV[j] : VARV[0]; c.globalAlpha = on ? 1 : b || !j ? .78 : .4; const G = c.createLinearGradient(0, cy, 0, cy + s * h); G.addColorStop(0, segu(V, '#1a1c50', .55)); G.addColorStop(1, on ? '#ffffff' : V); c.fillStyle = G; c.beginPath(); c.roundRect(x - w / 2, s < 0 ? cy - h - (m ? 1 : 2) : cy + (m ? 1 : 2), w, h, w / 2); c.fill(); c.globalAlpha = 1;
  } }); if (liigub) L.uuesti();
  c.fillStyle = 'rgba(223,230,245,.5)'; c.fillRect(x0, cy - .5, lai, 1); D.kuud.forEach((k, i) => { if (i && !k.endsWith('-01')) return; const x = x0 + i * bw; if (i) { c.fillStyle = 'rgba(223,230,245,.28)'; c.fillRect(x, cy - pool, 1, pool * 2); } const y = +k.slice(0, 4); if (i || !m) kiri(y, i ? x + (m ? 18 : 30) : x + 24, r.y + r.h - all + (m ? 2 : 6), m ? 12 : 16, '#aebbe8', 600); });
  const nimed = (q, y, v) => { let k = sk; while (k > 14 && laius(q.s, k, 800) > r.w - (m ? 20 : 60)) k -= 2; silt(q.s, r.x + r.w / 2, y, { k, p: 800, v, s: '#0f1440', l: 6 }); }; nimed(a, r.y + (m ? 22 : 56), VARV[0]); if (b) nimed(b, r.y + r.h - (m ? 6 : 18), VARV[1]);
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
