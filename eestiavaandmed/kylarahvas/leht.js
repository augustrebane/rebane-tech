// Kui palju rahvast igas külas, alevikus, alevis ja linnas elab. Failid kylarahvas.json (tooriistad/avaandmed/rahvas.py) ja kula/kylad.json. Arv -1 on 1–4 inimest, -2 on avaldamata arv
let D, JARJEST, KYLAD, valitud, aadress = null, naide = true, vaade = 'rahvas', lahedal = false, L, kirjuta;      // aadress: koht, mille inimene ise valis
const LINNAD = [['Tallinn', 542200, 6589800], ['Tartu', 659800, 6474100], ['Pärnu', 529500, 6471800], ['Narva', 736200, 6587600], ['Kuressaare', 411200, 6457900], ['Viljandi', 593600, 6471000], ['Rakvere', 634500, 6581100], ['Võru', 678300, 6416100]];
/** Kaks linna, mida külade nimekirjas ei ole: [omavalitsus, x, y]. */
const SUURED = { Tallinn: ['Tallinn', 542200, 6589800], 'Kohtla-Järve': ['Kohtla-Järve linn', 682500, 6589500] };
$('kaarditeade') || $('kaart').insertAdjacentHTML('afterend', '<p id="kaarditeade" class="kaarditeade" role="status" hidden></p>');
/** Väikese arvu asemel arvutame kahega. */
const arvuks = v => v < 0 ? 2 : v, naidatav = v => v === -2 ? 'ei avaldata' : v === -1 ? 'alla 5' : nf(v), inimesi = v => v === -1 ? 'alla 5 inimese' : `${nf(v)} inimest`;
/** Kus ja mille kohta: küla nimi on eesti keeles omastavas („Nüpli külas“). */
const LIIGIS = { küla: 'külas', alevik: 'alevikus', alev: 'alevis', linn: 'linnas' }, LIIGI = { küla: 'küla', alevik: 'aleviku', alev: 'alevi', linn: 'linna' };
function naita() {
  const k = valitud, nimi = k.n === 'Tallinn' ? 'Tallinna' : k.n, kula = k.liik === 'küla' && nimi.endsWith('küla'), kohas = kula ? `${nimi}s` : `${nimi} ${LIIGIS[k.liik]}`, koha = kula ? nimi : `${nimi} ${LIIGI[k.liik]}`, oma = k.vald.endsWith('vald'), nupud = `${aadress ? tagasiNool('Algusesse') : ''}${valik('p', [['', 'Terve Eesti'], ['1', 'Lähemalt']], lahedal ? '1' : '', 'Kaardi vaade')}${valik('v', [['rahvas', 'Elanikud'], ['muutus', 'Kasv või langus']], vaade, 'Mida tuled näitavad')}`;
  const kutse = naide ? `${k.n} on näide: kirjuta oma aadress või vajuta kaardile.` : 'Vajuta kaardile ja vali mõni teine koht.', edasi = aadress ? `<h2 class="veel">Veel selle koha kohta</h2><div class="lingid">${siia(aadress, ['kodu', 'koolitee', 'parand'])}</div>` : '', suurimad = on => `<h2>Eesti suurimad külad <small>Elanike arv 2021. aastal</small></h2>${tulbaread(KYLAD.slice(0, 5).map(q => [q.R[2], q.n, nf(q.R[2]), q.i]), 'k', on)}`;
  if (!k.R) { $('pealkiri').textContent = `${koha} kohta 2021. aasta arvu ei ole`; $('alapealkiri').textContent = `${k.vald}. Seda kohta loenduse tabelis ei ole, sest tabelis on külad 2017. aasta jaotuse järgi. ${kutse}`; sisuks(nupud + suurimad() + edasi); } else {
    const [a, b, d] = k.R, v = arvuks(d), vahe = !a || !d ? null : Math.round((v - arvuks(a)) / arvuks(a) * 100), Q = JARJEST.filter(q => q.vald === k.vald), ees = Q.filter(q => arvuks(q.R[2]) > v).length + 1, samu = Q.filter(q => arvuks(q.R[2]) === v).length;
    $('pealkiri').textContent = d === 0 ? `2021. aastal ei elanud ${kohas} püsivalt kedagi` : d === -2 ? `${koha} rahvaarvu ei avaldata` : `2021. aastal elas ${kohas} ${inimesi(d)}`;
    const enne = `2000. aastal elas siin ${inimesi(a)}`, lugu = d === -2 ? `Elanikke on väga vähe ja Statistikaamet nende arvu ei avalda.${a ? ` ${enne}.` : ''}` : d === 0 ? a ? `${enne}.` : '' : vahe === null ? '' : a < 50 || d < 0 ? `${enne}.` : Math.abs(vahe) < 1 ? '2000. aastal elas siin sama palju rahvast.' : `2000. aastal elas siin ${nf(a)} inimest, 2021. aastaks oli neid ${Math.abs(vahe)}% ${vahe < 0 ? 'vähem' : 'rohkem'}.`;
    $('alapealkiri').textContent = [`${k.vald}, 2021. aasta rahvaloendus.`, lugu, vaade === 'muutus' ? 'Oranž tuli: rahvast on rohkem kui 2000. aastal. Sinine: vähem. Valge: umbes sama palju.' : 'Mida eredam tuli, seda rohkem rahvast.', kutse].filter(Boolean).join(' ');
    sisuks(`${nupud}<h2>${koha} elanike arv</h2>${faktid([['2000', naidatav(a)], ['2011', naidatav(b)], ['2021', naidatav(d)], ...(d >= 5 && Q.length > 1 ? [[oma ? 'Suuruselt oma vallas' : 'Suuruselt oma linnas', `${samu > 1 ? `${ees}.–${ees + samu - 1}.` : `${ees}.`} koht ${Q.length} seas`]] : [])])}${aadress?.umbes ? `<p class="mut umbkaudne">Sinu asukoht on umbkaudne, eksimus kuni ${vm(aadress.umbes)}.</p>` : ''}${k.liik === 'küla' ? suurimad(k.i) : ''}${edasi}`);
  }
  L?.nimi(`Öine Eesti kaart, iga küla ja linn on tuluke. ${$('pealkiri').textContent}.`); L?.uuesti();
}
/** Aadressi küla: nimi on kaasas; kui sama nimega kohti on mitu, siis lähim. */
function kylaks(a) {
  const kaugus = k => Math.hypot(k.x - a.x, k.y - a.y), lahim = Q => Q.length ? Q.reduce((p, q) => kaugus(q) < kaugus(p) ? q : p) : null, s = a.asula || a.t.split(', ').at(-1), n = norm(s).replace(/ (küla|alevik|alev|linn)$/, '');
  const linn = D.filter(k => SUURED[k.n] && (k.vald === a.kov || /linnaosa$/.test(s))); return lahim(linn) || lahim(D.filter(k => k.q === n && (!a.kov || k.vald === a.kov))) || lahim(D);
}
function naitaKohta(a) { aadress = a; naide = false; valitud = kylaks(a); lahedal = true; naita(); document.querySelector('.sisu').scrollTop = 0; }
function algusesse() { aadress = null; naide = true; lahedal = false; valitud = D.find(k => k.n === 'Alatskivi'); naita(); }

/* Joonis */
const VAADE = (() => { let s; return () => { const r = vaba(), [x0, a, x1, b] = KOGU_EESTI; s = Math.min(r.w / (x1 - x0), r.h / (laiuseks(b) - laiuseks(a))); return PIND.s / s; }; })();
/** Tule värv: elanike arvu või muutuse järgi. */
const varv = ([a, , d]) => { const v = arvuks(d), e = (v - arvuks(a)) / Math.max(5, arvuks(a)); return vaade === 'muutus' ? a === -1 && d < 0 ? '#6670a8' : e > .1 ? '#ffb066' : e < -.1 ? '#7f9bff' : '#d9defa' : v >= 5000 ? '#fff6dc' : v >= 500 ? '#ffe0a0' : '#ffc46e'; };
function tuled(m, z) {
  c.fillStyle = 'rgba(11,15,45,.4)'; c.fillRect(0, 0, W, H); if (VALD.length) kaardil(() => { c.lineWidth = px(.8); c.strokeStyle = `rgba(223,230,245,${z > 2 ? .24 : .16})`; for (const v of VALD) c.stroke(v.tee); }); const f = piir(1, 3, z ** .55);
  for (let i = JARJEST.length - 1; i >= 0; i--) {
    const k = JARJEST[i], [x, y] = punktis(k); if (x < -20 || y < -20 || x > W + 20 || y > H + 20) continue; const v = arvuks(k.R[2]), r = Math.max(m ? .55 : .8, Math.sqrt(v) / (m ? 30 : 18)) * f, R = Math.min(r, m ? 9 : 20), s = varv(k.R);
    if (v > 400) hele(x, y, R * 3.4 + 2, s, .6); c.globalAlpha = k.R[2] === 0 ? .25 : v < 15 ? .5 : v < 60 ? .7 : v < 200 ? .88 : 1; ketas(x, y, Math.min(R, m ? 6 : 12), s); c.globalAlpha = 1;
  }
}
const punktis = k => [PIND.x + k.lo * PIND.s, PIND.y + k.la * PIND.s];
function joonista() {
  const m = MOB(), k = valitud; if (k) sihi(lahedal ? ymbrus(k.x, k.y, m ? 24e3 : 28e3) : KOGU_EESTI); if (liigub()) L.uuesti(); joonistaPind(); if (!D) return; const z = VAADE(); vahele('tuled', vaade + VALD.length, () => tuled(m, z));
  KATE = []; const [x, y] = punktis(k); hoia(k.i, x, y); c.lineWidth = 5; c.strokeStyle = 'rgba(11,15,45,.6)'; c.beginPath(); c.arc(x, y, m ? 9 : 13, 0, 7); c.stroke(); c.lineWidth = 2.4; c.strokeStyle = '#fff'; c.stroke();
  const s = m ? 16 : 24, w = laius(k.n, s, 800) / 2 + 6, sx = servas(x, w), sy = laes(y, y - (m ? 14 : 20), vaba().y + s * 2), arv = k.R ? naidatav(k.R[2]) : 'arvu ei ole'; silt(k.n, sx, sy - (m ? 16 : 24), { k: s, p: 800, s: '#0b0f2d', l: 5 }); silt(arv, sx, sy, { k: m ? 14 : 20, p: 800, v: '#ffd08a', s: '#0b0f2d', l: 5 }); KATE.push([sx - w, sy - (m ? 32 : 48), sx + w, y + 14]);
  if (z < 2.6) for (const [n, a, b] of m ? LINNAD.slice(0, 5) : LINNAD) { const [u, v] = lestis(a, b), q = m ? 12 : 14; if (n !== k.n) pisisilt(n, servas(u, laius(n, q) / 2 + 5), v - 6, { k: q, s: '#0b0f2d' }); }
  else { let n = 0; for (const q of JARJEST) { if (n >= (m ? 16 : 34)) break; if (q === k) continue; const [u, v] = punktis(q); if (u > vasakult() && u < W && v > 0 && v < H && pisisilt(q.n, u, v - (m ? 6 : 9), { k: m ? 11.5 : 14, p: 600, v: '#d9defa', s: '#0b0f2d' })) n++; } }
}
(async () => {
  $('info').innerHTML = '<p class="ootab">Laen andmeid …</p>'; let a, b; try { [a, b] = await Promise.all([andmed('kylarahvas'), hangi('../kula/kylad.json')]); } catch (e) { return viga($('info'), e); }
  const R = new Map(a.read.map(([k, ...r]) => [k, r])); D = [...b.read.map(([kood, n, liik, ov, x, y]) => ({ n, liik, vald: b.ov[ov][0], x, y, R: R.get(kood) })), ...a.linnad.map(([n, ...r]) => ({ n, liik: 'linn', vald: SUURED[n][0], x: SUURED[n][1], y: SUURED[n][2], R: r }))].map((k, i) => { const [lo, la] = yhikuks(k.x, k.y); return { ...k, i, lo, la, q: norm(k.n) }; });
  JARJEST = D.filter(k => k.R).sort((p, q) => arvuks(q.R[2]) - arvuks(p.R[2])); KYLAD = JARJEST.filter(k => k.liik === 'küla'); const vali = k => { ajalukku(kohaAadress(k)); leheKoht(1); naitaKohta(k); }, siit = (lon, lat) => kaardilt(lon, lat, k => { kirjuta(k.t); vali(k); });
  /** Küla kaardilt või loendist: vaade jääb samaks. */
  const kyla = k => { const s = lahedal; kirjuta(k.n); ajalukku(kohaAadress({ t: k.n, x: k.x, y: k.y })); naitaKohta({ t: k.n, x: k.x, y: k.y }); valitud = k; lahedal = s; naita(); };
  L = lava(joonista, { elav: false, klops: (x, y) => { const M = D.map(k => { const [u, v] = punktis(k); return [Math.hypot(u - x, v - y) / (1 + Math.min(1.2, k.R ? arvuks(k.R[2]) / 3000 : 0)), k]; }).reduce((p, q) => q[0] < p[0] ? q : p); if (M[0] < 60) kyla(M[1]); } }); L.osutab(true);
  kirjuta = otsing($('otsi'), $('vasted'), aadressid, k => { SUUM.mine(1); vali(k); }, algusesse); ajalugu.taasta = h => { const k = h && (ajalugu.kohad.get(h) || lingiKoht()); if (h && !k) return false; kirjuta(k ? k.t : ''); if (k) naitaKohta(k); else algusesse(); return true; };
  $('info').onclick = e => { if (e.target.closest('.tagasi')) { kirjuta(''); ajalukku(location.pathname); return algusesse(); } const b = e.target.closest('[data-p], [data-v], [data-k]'); if (!b) return; if (b.dataset.k) return kyla(D[b.dataset.k]); if (b.dataset.v) vaade = b.dataset.v; else { lahedal = !!b.dataset.p; SUUM.mine(1); } naita(); };
  algusesse(); const link = lingiKoht(); if (link) { kirjuta(link.t); onKoht(link); naitaKohta(link); } else meenuta(k => { kirjuta(k.t); vali(k); });
  alusta(siit, Promise.resolve()); laePind(() => L.uuesti()); laeVallad().then(() => L.uuesti(), () => {});
})();
