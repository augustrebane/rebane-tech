// Pettustega välja petetud raha: iga purk on üks pettuse liik. Fail pettus.json (tooriistad/avaandmed/turva.py): read [aasta, päevi, viis juhtumite arvu, viis kahjusummat eurodes]
let D, aasta, on = 0, L, RAAM; const nait = {}, ALGUS = performance.now();
/** Liik: [lühike nimi, uuringu nimi, selgitus]. */
const LIIK = [['Kõne', 'kõnekelmus', 'Kelm helistab riigiasutuse, panga või ettevõtte nimel.'], ['Investeering', 'investeerimiskelmus', 'Raha küsitakse võltsitud investeerimislehele või vale maakleri kätte.'], ['Andmed', 'andmete väljapetmine', 'Võltsitud lingid, pakiteated ja loosid, millega saadakse kätte panga- või isikuandmed.'], ['Võltsarve', 'ärikirjakelmus', 'Firmale saadetakse võltsarve või võltskiri juhi nimel.'], ['Armastus', 'armukelmus', 'Kelm tutvub tutvumislehel või sotsiaalmeedias ja hakkab raha küsima.']];
const nyyd = () => { const r = D.read.find(q => q[0] === aasta); return { p: r[1], n: r.slice(2, 7), e: r.slice(7, 12) }; }, mln = v => v < 1e6 ? `${nf(v / 1e3)} tuhat €` : `${k1(v / 1e6)} mln €`;
function naita() {
  const P = nyyd(), E = summa(P.e), q = LIIK[on], pool = aasta === 2026;
  $('pealkiri').textContent = `${pool ? '2026. aasta kümne kuuga' : `${aasta}. aastal`} petsid kelmid välja ${k1(E / 1e6)} miljonit eurot`;
  $('alapealkiri').textContent = `Nii suureks hinnati ${nf(summa(P.n))} pettuse kahju. Arvus on viis liiki pettusi, millest politsei teada sai. Tegelik kahju on suurem.`;
  sisuks(`${valik('a', D.read.map(r => [r[0], r[0] === 2026 ? '2026 oktoobrini' : `${r[0]}`]), aasta, 'Aasta')}<h2>Kahju pettuse liigi järgi</h2>${tulbaread(LIIK.map((t, i) => [P.e[i], t[0], mln(P.e[i]), i]), 'g', on)}<h2>${suurt(q[1])}</h2><p>${q[2]}</p>${faktid([['Juhtumeid', nf(P.n[on])], ['Keskmine kahju juhtumi kohta', `${nf(Math.round(P.e[on] / P.n[on] / 100) * 100)} €`], ['Osa kogu kahjust', P.e[on] / E < .01 ? 'alla 1%' : `${Math.round(P.e[on] / E * 100)}%`]])}
    <h2>Kui oled raha juba saatnud</h2><p>„Kui tegid kelmidele pangamakse, siis võta kohe ühendust pangaga. Teavita politseid küberkuritegudest teavitamise keskkonnas C3EE või numbril 112.“</p><p class="mut">Loendur pildil näitab ${pool ? '2026. aasta kümne kuu' : `${aasta}. aasta`} keskmist kiirust: ${nf(Math.round(E / P.p / 864) / 100, 2)} eurot sekundis.${pool ? ' Kümme kuud on jaanuarist oktoobrini.' : ''}</p><p class="mut">Kahju oli umbes ${nf(Math.round(E / P.p / 1e3) * 1e3)} eurot päevas. Arvus on kõne-, investeerimis-, andme-, ärikirja- ja armukelmused. Paljudest pettustest politseile ei teatata, seepärast on tegelik kahju suurem.</p>`);
  L?.nimi(`Raha lendab telefonist viide purki. ${$('pealkiri').textContent}.`); L?.uuesti();
}
/** Purgi keskkoht; telefonis on purgid laiemad ja kõrgemad. */
const jx = i => MOB() ? 84 + 64 * i + 30 : 92 + 61 * i + 30.5;
function telefon(T) {
  const varin = T ? Math.sin(T * 38) * (Math.sin(T * 2) > .2 ? 1.4 : 0) : 0, z = MOB() ? .76 : .86; c.save(); c.translate(...(MOB() ? [38, 176] : [46, 150])); c.scale(z, z); c.save(); c.translate(varin, 0); c.rotate(-.07); kast(-41, -92, 82, 184, 13, '#0a0d24'); c.lineWidth = 2.4; c.strokeStyle = '#6d7bb8'; c.stroke(); kast(-35, -84, 70, 168, 8, '#232a66'); ketas(0, -46, 17, '#4a548f'); ketas(0, -51, 6, '#c3cdea'); kuju('#c3cdea', () => { c.arc(0, -34, 10.5, Math.PI, 0); c.closePath(); });
  let k = 12.5; const nimi = 'Tundmatu', all = 'helistab …'; while (laius(nimi, k, 800) > 64) k -= .25; silt(nimi, 0, -9, { k, p: 800, l: 0 }); silt(all, 0, 6, { k: k * .85, l: 0, v: '#c3cdea' });
  for (const x of [-17, 17]) { ketas(x, 55, 12.5, x < 0 ? '#e2392d' : '#2e9b6a'); c.save(); c.translate(x, 55); c.rotate(x < 0 ? 2.35 : 0); triip('#fff', 3.4, () => c.arc(0, -4, 6.5, .5, 2.64)); c.restore(); } c.restore();
  for (let i = 1; i < 4; i++) { const v = `rgba(255,154,92,${.55 - .13 * i})`; triip(v, 2.2, () => c.arc(0, 0, 96 + i * 8, -1.98, -1.5)); triip(v, 2.2, () => c.arc(0, 0, 43 + i * 4.2, -.34, .14)); } c.restore();
}
function joonista(t) {
  const m = MOB(), T = t / 1000; taevas(t, ['#0b0f2d', '#1b1f52', '#2f2a5e']); if (!D) return; const P = nyyd(), E = summa(P.e), mx = Math.max(...D.read.flatMap(r => r.slice(7, 12))), h = m ? 148 : 104, y0 = m ? 290 : 246, y1 = y0 - h - 20;
  RAAM = stseen(400, m ? 324 : 268, () => {
    ovaal(205, y0 + 10, 205, 9, 0, 'rgba(11,15,45,.45)'); telefon(T);
    LIIK.forEach((q, i) => {
      const w = m ? 50 : 46, x = jx(i), u = lahene(nait, i, P.e[i] / mx * .99, .1), hh = Math.max(2.5, (h - 8) * u); kast(x - w / 2, y0 - h, w, h, 8, 'rgba(200,215,255,.13)'); c.save(); c.beginPath(); c.roundRect(x - w / 2 + 2, y0 - h + 2, w - 4, h - 4, 6); c.clip(); nelik(x - w / 2, y0 - 2 - hh, w, hh + 4, i === on ? '#ff9a5c' : '#e0b14c');
      for (let k = 0; k * 6 < hh; k++) for (let a = 0; a < 5; a++) triip('rgba(60,30,0,.25)', .8, () => c.ellipse(x - w / 2 + 7 + a * 10 + (k % 2) * 4, y0 - 4 - k * 6, 5, 2.2, 0, 0, 7)); c.restore(); c.lineWidth = i === on ? 2.4 : 1.3; c.strokeStyle = i === on ? '#fff' : 'rgba(223,230,245,.5)'; c.beginPath(); c.roundRect(x - w / 2, y0 - h, w, h, 8); c.stroke(); kast(x - w / 2 + 3, y0 - h - 5, w - 6, 6, 2, i === on ? '#fff' : '#8b95c4');
    });
    // Rahatähed lendavad purkidesse oma osa järgi
    const x0 = m ? 56 : 66; for (let k = 0; k < 34; k++) { let a = (k * .61803) % 1, i = 0; while (i < 4 && a > P.e[i] / E) a -= P.e[i++] / E; const u = (T * .16 + k / 34) % 1, x2 = jx(i), b = 1 - u, my = 18 + (k * 37) % 26; c.save(); c.globalAlpha = Math.min(1, u * 8, (1 - u) * 9); c.translate(b * b * x0 + u * b * (x0 + x2) + u * u * x2, b * b * (y1 - 18) + 2 * b * u * my + u * u * y1); c.rotate(Math.sin(k * 3 + u * 9) * .6); kast(-7.5, -3.8, 15, 7.6, 1.4, ['#8fd0a4', '#e9b577', '#9db4e8'][k % 3]); ketas(0, 0, 2.2, 'rgba(255,255,255,.75)'); c.restore(); } c.globalAlpha = 1;
  });
  const [a, b, s] = RAAM; LIIK.forEach((q, i) => { const e = i === on, x = a + jx(i) * s, p = e ? 800 : 700; let k = Math.max(12, 11.6 * s); while (!m && laius(q[0], k, p) > 59 * s && k > 8) k -= .25; silt(q[0], x, b + y0 * s + k * (m && i % 2 ? 2.45 : 1.25), { k, p, l: 0, v: e ? '#ffc79c' : '#dfe5f5' }); const z = Math.max(12, (e ? 13 : 11.8) * s); silt(`${k1(P.e[i] / 1e6)}` + ' mln', x, b + (y0 - h - 10) * s, { k: z, p: 800, v: e ? '#fff' : '#dfe5f5', s: '#11152f' }); });
  const X = a + 398 * s, k = Math.max(12, 9 * s); silt('Lehe avamisest saadik', X, b + k * 1.2, { k, p: 650, j: 'right', v: '#c3cdea', s: '#11152f' }); silt(`${nf(Math.floor((performance.now() - ALGUS) / 1000 * E / P.p / 86400))} €`, X, b + k * 1.2 + k * 1.95, { k: k * 1.9, p: 800, j: 'right', s: '#11152f' });
}
(async () => {
  $('info').innerHTML = '<p class="ootab">Laen andmeid …</p>'; let a; try { a = await andmed('pettus'); } catch (e) { return viga($('info'), e); }
  D = a; aasta = 2025; const kes = (x, y) => { if (!RAAM) return -1; const X = (x - RAAM[0]) / RAAM[2], Y = (y - RAAM[1]) / RAAM[2], i = LIIK.findIndex((_, i) => Math.abs(X - jx(i)) < 32); return Y > 105 && Y < (MOB() ? 326 : 275) ? i : -1; };
  L = lava(joonista, { klops: (x, y) => { const i = kes(x, y); if (i >= 0) { on = i; naita(); } } }); L.C.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') L.osutab(kes(e.clientX, e.clientY) >= 0); });
  $('info').onclick = e => { const b = e.target.closest('[data-a], [data-g]'); if (!b) return; if (b.dataset.g) on = +b.dataset.g; else aasta = +b.dataset.a; naita(); }; setInterval(() => rahulik.matches && L.uuesti(), 1000); naita();
})();
