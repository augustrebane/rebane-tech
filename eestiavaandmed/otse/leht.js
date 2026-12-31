// Otse ümber maakera: mis riigid jäävad teele. Lõigud failist otse.json (tooriistad/avaandmed/maailm.py), maakera kujud failist maailm.json
let O, POOL, G = {}, v = 'I', k = 'Tallinn', s = 0, L, riba;      // O: algkoht → {x, y, r: ringi pikkus laiuskraadil, I, L, P, S: [riik, algus, lõpp] kilomeetrites}; s: läbitud kilomeetreid
const RAD = Math.PI / 180, SUUND = { I: ['Itta', 'itta', 'idas'], L: ['Läände', 'läände', 'läänes'], S: ['Lõunasse', 'lõunasse', 'lõunas'], P: ['Põhja', 'põhja', 'põhjas'] }, KUST = { Tallinn: 'Tallinnast', Tartu: 'Tartust', Narva: 'Narvast', 'Pärnu': 'Pärnust', Kuressaare: 'Kuressaarest', 'Võru': 'Võrust' };
const km = v => `${v < 1 ? 'alla 1' : nf(v)}\u00a0km`, ringi = () => 'IL'.includes(v), pikkus = () => ringi() ? O[k].r : POOL, kelleMaal = s => O[k][v].find(q => s >= q[1] && s <= q[2])?.[0];
/** Kogu ringi pikkus täissadades: kera on lihtsustus, täpsemat arvu see ei anna. */
const kogu = () => Math.round(pikkus() / 100) * 100, labitud = () => s && s === pikkus() ? `umbes ${km(kogu())}` : km(s);
/** Mis on selle koha peal: alguses ja ringi lõpus on kodukoht. */
const mis = s => s > 0 && s < pikkus() ? RIIGID[kelleMaal(s)] || 'meri' : k;

function naita() {
  const T = O[k][v], N = [...new Set(T.map(q => q[0]))].filter(q => q !== 'EE'), [, kuhu, kus] = SUUND[v], [a, b, d] = N.map(q => RIIGID[q]);
  $('pealkiri').textContent = `${KUST[k]} otse ${kus} on ${a}, siis ${b} ja ${d}`;
  $('alapealkiri').textContent = ringi() ? `Kui lähed kompassi järgi kogu aeg ${kuhu}, jõuad umbes ${km(kogu())} pärast tagasi koju.` : `Kui lähed ${kuhu} ja siis kogu aeg otse edasi, lähed üle mõlema pooluse ja jõuad umbes ${km(kogu())} pärast tagasi koju.`;
  sisuks(`${valik('v', Object.keys(SUUND).map(q => [q, SUUND[q][0]]), v, 'Suund')}${valik('k', Object.keys(O).map(q => [q, q]), k, 'Kust lähed')}<h2>Kui kaugel on iga riik?</h2>${faktid(N.map(q => [RIIGID[q], km(T.find(a => a[0] === q)[1])]))}${ringi() ? `<p class="mut">Kompassi järgi minnes on suund kogu aeg sama. Kõige lühem tee see ei ole.</p>` : ''}`); kirjelda(); L.uuesti();
}
const kirjelda = () => L.nimi(`Maakera ja teekond ${SUUND[v][1]}. ${$('pealkiri').textContent}. Läbitud ${labitud()}: ${mis(s)}.`);
function liugur() {
  const e = $('ajad'), max = kogu(), tapne = q => q === max ? pikkus() : q; riba?.peata(); e.replaceWith(e.cloneNode(false)); s = 0;
  riba = ajariba({ min: 0, max, samm: 100, v: 0, nimi: 'Kui kaugele oled läinud', tekst: q => `${q === max ? 'umbes ' : ''}${q ? km(q) : '0\u00a0km'}, ${mis(tapne(q))}`, margid: [[0, '0 km'], [max, `umbes ${km(max)}`]], mangi: 1700, muutus: q => { s = tapne(q); kirjelda(); L.uuesti(); } });
}

/* Joonis */
/** Koht kraadides, kui oled läinud q kilomeetrit. */
function teel(q) {
  const { x, y } = O[k], P = pikkus(); q = (q % P + P) % P; const d = q / P * 360; if (ringi()) return [x + (v === 'I' ? d : -d), y];
  let b = ((y + (v === 'P' ? d : -d) + 180) % 360 + 360) % 360 - 180, a = x; if (b > 90) { b = 180 - b; a += 180; } else if (b < -90) { b = -180 - b; a += 180; } return [a, b];
}
function joonista(t) {
  const m = MOB(), r = vaba(); taevas(t, ['#070a20', '#10153f', '#1c2358']); if (!O) return; const R = Math.min(r.w, r.h) / 2 - (m ? 10 : 26), x = r.x + r.w / 2, y = r.y + r.h / 2 + (m ? 2 : 0), P = pikkus();
  const q = lahene(naita, 's', s, .2); if (Math.abs(q - s) > 2) L.uuesti(); else naita.s = s; const [lo, la] = teel(q);
  // Praegune koht on keskel, natuke altpoolt vaadatuna; üle pooluse minnes ei keera pilt ennast ringi
  const a = lo * RAD, b = piir(-80, 80, la * (ringi() ? .72 : 1)) * RAD, ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b);
  const kera = (X, Y, Z) => { const u = ca * X + sa * Y; return [ca * Y - sa * X, cb * Z - sb * u, cb * u + sb * Z]; }, punktis = ([lo, la]) => { const p = la * RAD, l = lo * RAD; return kera(Math.cos(p) * Math.cos(l), Math.cos(p) * Math.sin(l), Math.sin(p)); };
  hele(x, y, R * 1.35, '#7fa0ff', .35); const g = c.createRadialGradient(x - R * .35, y - R * .4, R * .1, x, y, R); g.addColorStop(0, '#2f5fae'); g.addColorStop(.7, '#1b3a80'); g.addColorStop(1, '#122458'); ketas(x, y, R, g); c.save(); c.beginPath(); c.arc(x, y, R, 0, 7); c.clip();
  const on = s > 0 && s < P ? kelleMaal(s) : null, kodus = !s || s === P, T = new Set(O[k][v].map(q => q[0]));
  for (const n in G) {
    c.beginPath(); let on2 = false;
    for (const f of G[n]) { const N = f.length; let ees = false; for (let i = 2; i < N && !ees; i += 3) ees = cb * (ca * f[i - 2] + sa * f[i - 1]) + sb * f[i] > 0; if (!ees) continue; on2 = true; for (let i = 0; i < N; i += 3) { let [X, Y, Z] = kera(f[i], f[i + 1], f[i + 2]); if (Z < 0) { const h = Math.hypot(X, Y) || 1; X /= h; Y /= h; } X = x + X * R; Y = y - Y * R; if (i) c.lineTo(X, Y); else c.moveTo(X, Y); } c.closePath(); }
    if (!on2) continue; c.fillStyle = n === 'EE' ? '#ff8a47' : n === on ? '#ffd08a' : n === 'AQ' || n === 'GL' ? '#aebfe6' : T.has(n) ? '#8b9be0' : '#5b6cb8'; c.fill(); c.lineWidth = .6; c.strokeStyle = 'rgba(18,28,80,.75)'; c.stroke();
  }
  const joon = (a, b, v, l, d) => { c.strokeStyle = v; c.lineWidth = l; c.lineCap = 'round'; c.setLineDash(d); c.beginPath(); let on = false; const n = Math.max(2, Math.ceil((b - a) / 120)); for (let i = 0; i <= n; i++) { const [X, Y, Z] = punktis(teel(Math.min(P - .01, a + (b - a) * i / n))); if (Z > 0) { if (on) c.lineTo(x + X * R, y - Y * R); else c.moveTo(x + X * R, y - Y * R); on = true; } else on = false; } c.stroke(); c.setLineDash([]); };
  joon(q, P, 'rgba(255,255,255,.75)', m ? 1.6 : 2.4, [m ? 1 : 2, m ? 5 : 8]); if (q > 5) joon(0, q, '#ff9a5c', m ? 3.2 : 5, []); c.restore();
  const h = c.createRadialGradient(x - R * .3, y - R * .35, R * .5, x, y, R); h.addColorStop(0, 'rgba(8,12,40,0)'); h.addColorStop(1, 'rgba(8,12,40,.5)'); ketas(x, y, R, h);
  const [X, Y] = punktis([lo, la]), [X2, Y2] = punktis(teel(q + 60)), px = x + X * R, py = y - Y * R, kk = m ? 14 : 20, [hx, hy, hz] = punktis([O[k].x, O[k].y]);
  if (hz > 0 && s > 1200 && P - s > 1200 && Math.hypot(hx - X, hy - Y) * R > (m ? 58 : 96)) { const X = x + hx * R, Y = y - hy * R, k2 = m ? 13 : 16, yla = Y - (m ? 10 : 14) > r.y + k2 + 2; ketas(X, Y, m ? 5 : 7, '#fff'); ketas(X, Y, m ? 3.4 : 5, '#ff7a30'); silt(k, yla ? X : X + (m ? 12 : 16), yla ? Y - (m ? 10 : 14) : Y + k2 * .2, { k: k2, s: '#0b1240', j: yla ? 'center' : 'left' }); }
  c.save(); c.translate(px, py); c.rotate(Math.atan2(Y - Y2, X2 - X)); c.shadowColor = 'rgba(0,0,0,.5)'; c.shadowBlur = 12; c.fillStyle = '#fff'; const n = m ? 9 : 14; c.beginPath(); c.moveTo(n * 1.25, 0); c.lineTo(-n * .8, -n * .8); c.lineTo(-n * .35, 0); c.lineTo(-n * .8, n * .8); c.closePath(); c.fill(); c.restore();
  silt(mis(s), px, py - (m ? 18 : 28), { k: m ? 18 : 28, p: 800, s: '#0b1240', l: m ? 5 : 7, v: !kodus && !on ? '#bcd6ff' : '#fff' }); silt(s ? labitud() : '0\u00a0km', px, py + (m ? 30 : 44), { k: kk, s: '#0b1240', v: '#ffd0a6' });
}
(async () => {
  $('info').innerHTML = '<p class="ootab">Laen andmeid …</p>'; let a, W; try { [a, W] = await Promise.all([andmed('otse'), hangi('maailm.json')]); } catch (e) { return viga($('info'), e); }
  O = Object.fromEntries(a.read); POOL = a.poolustega; for (const n in W) G[n] = lahti(W[n]).map(r => { const f = new Float32Array(r.length * 3); r.forEach(([a, b], i) => { const l = a / 10 * RAD, p = b / 10 * RAD; f.set([Math.cos(p) * Math.cos(l), Math.cos(p) * Math.sin(l), Math.sin(p)], i * 3); }); return f; });
  L = lava(joonista, { elav: false }); liugur(); naita();
  $('info').onclick = e => { const b = e.target.closest('[data-v], [data-k]'); if (!b) return; if (b.dataset.v) v = b.dataset.v; else k = b.dataset.k; naita.s = 0; liugur(); naita(); };
})();
