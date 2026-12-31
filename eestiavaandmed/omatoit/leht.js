// Oma toit: kaksteist taldrikut puidust laual. Igal taldrikul on kümme tükki, värvilised näitavad, kui suure osa vajadusest Eesti ise toodab
/** Toidu tunnus: nimi, mida toodetakse, joonis, lühike nimi telefonis, kas toode tuleb loomalt või põllult. */
const TOIT = { vili: ['Nisu', 'Nisu', 'leib'], kartul: ['Kartul', 'Kartulit', 'kartul'], koogivili: ['Köögivili', 'Köögivilja', 'porgand'], puuvili: ['Puuvili, marjad', 'Puuvilja ja marju', 'oun', 'Puuvili'], siga: ['Sealiha', 'Sealiha', 'sink', '', 1], lind: ['Linnuliha', 'Linnuliha', 'koib', '', 1], veis: ['Veiseliha', 'Veiseliha', 'praad', '', 1], muna: ['Munad', 'Mune', 'muna', '', 1], piim: ['Piim, keefir, jogurt', 'Piima ja värskeid piimatooteid', 'klaas', 'Piim', 1], juust: ['Juust, kohupiim', 'Juustu ja kohupiima', 'juust', 'Juust', 1], voi: ['Või', 'Võid', 'voi', '', 1], mesi: ['Mesi', 'Mett', 'mesi', '', 1] };
const V = Object.keys(TOIT), TAIS = {}, KOHT = {}; let D, L, riba, toit = 'kartul', aasta, A0 = 2005, A1;
/** Toidu arvud valitud aastal: [aasta või saagiaasta, toodang, tarbimine, inimese kohta]. Kui seda aastat veel ei ole, siis viimane varasem. */
const rida = (k, y = aasta) => { for (let a = y; a >= 2004; a--) if (D[k][a]) return D[k][a]; return Object.values(D[k])[0]; }, osa = (k, y = aasta) => { const r = rida(k, y); return r[1] / r[2] * 100; }, pros = v => Math.round(v) + '%';
function naita() {
  const [nimi, mida, , , loomne] = TOIT[toit], [l, p, t, i] = rida(toit), s = osa(toit), saak = String(l).includes('/'), oli = aasta < A1, tonni = Math.max(p, t) < 1e4 ? v => `${nf(v)} tonni` : v => `${k1(v / 1000)} tuhat tonni`, R = V.map(k => [osa(k), k]).sort((a, b) => b[0] - a[0]), yle = R.filter(r => r[0] >= 99.5).length;
  $('pealkiri').textContent = `${mida} ${oli ? 'toodeti' : 'toodetakse'} Eestis ${s >= 150 ? `${k1(s / 100)} korda rohkem, kui vaja ${oli ? 'läks' : 'läheb'}` : s >= 99.5 ? `nii palju, kui vaja ${oli ? 'läks' : 'läheb'}` : `${pros(s)} sellest, mida vaja ${oli ? 'läks' : 'läheb'}`}`;
  $('alapealkiri').textContent = `Siinsest 12 toidust ${oli ? 'toodeti' : 'toodetakse'} Eestis piisavalt ${yle}. Arvud on ${l}.\u00a0${saak ? 'aasta saagi' : 'aasta'} kohta.`;
  const soob = i != null ? [l, i] : [1, 2].map(n => rida(toit, aasta - n)).filter(r => r[3] != null).map(r => [r[0], r[3]])[0];
  sisuks(`<h2>${nimi} <small>Toodang ja tarbimine ${l}. aastal</small></h2>${faktid([[loomne ? 'Eestis toodetud' : 'Eestis kasvanud', tonni(p)], ['Eestis tarbitud', tonni(t)], ...(soob ? [[`Inimese kohta ${soob[0]}. aastal`, toit === 'muna' ? `${nf(soob[1])} muna` : `${k1(soob[1])} kg`]] : [])])}<h2>${nimi} läbi aastate <small>Kui suure osa vajadusest Eesti ise toodab</small></h2><div id="graafik"></div><h2>Mida toodab Eesti piisavalt ja mida mitte? <small>Osa vajadusest, meie arvutus</small></h2>${tulbaread(R.map(([v, k]) => [v, TOIT[k][0] + (D[k][aasta] ? '' : ` (${rida(k)[0]})`), pros(v), k]), 't', toit)}<p class="mut">Osa toidust viiakse välja, osa tuuakse sisse.${toit === 'vili' ? ' Vaja läheb nisu ka loomasöödaks ja seemneks.' : ''}</p>`);
  aastagraaf($('graafik'), { algus: A0, V: Array.from({ length: A1 - A0 + 1 }, (_, j) => D[toit][A0 + j] ? osa(toit, A0 + j) : null), nimi: 'Kui suure osa vajadusest Eesti toodab, aastate kaupa', loe: pros, esile: +Object.keys(D[toit]).findLast(a => a <= aasta), vali: y => riba.sea(y) });
  L?.nimi(`Kaksteist taldrikut puidust laual. ${$('pealkiri').textContent}.`); L?.uuesti();
}
/* ---- Joonis ---- */
const ketas = (x, y, r, v) => { c.fillStyle = v; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }, ell = (x, y, a, b, n, v) => { c.fillStyle = v; c.beginPath(); c.ellipse(x, y, a, b, n, 0, 7); c.fill(); };
/** Kuju SVG tee järgi; joone laiusega ainult joon. */
const TEED = {}, tee = (d, v, l) => { const p = TEED[d] ??= new Path2D(d); if (l) { c.strokeStyle = v; c.lineWidth = l; c.lineCap = c.lineJoin = 'round'; c.stroke(p); } else { c.fillStyle = v; c.fill(p); } };
const TYKK = {
  leib() { tee('M-9 6C-13-2-8-8 0-8 8-8 13-2 9 6z', '#c98642'); for (const a of [-4, 0, 4]) tee(`M${a - 1.5}-4L${a + 1.5} 0`, '#f1cf95', 1.4); },
  kartul() { ell(0, 0, 9.4, 7, -.35, '#c89a5b'); for (const [x, y] of [[-3, -1], [3, 2], [2, -3]]) ketas(x, y, .9, '#8a6234'); },
  porgand() { tee('M-7-3Q-3-8 1-5 5 1 9 9-3 6-7-3z', '#ff8a3c'); for (const a of [-1, 0, 1]) tee(`M-5-5L${-8 + a * 2.6} ${-10 - a}`, '#58b368', 1.8); },
  oun() { ketas(-2.6, 1, 6.4, '#e5483f'); ketas(2.6, 1, 6.4, '#e5483f'); tee('M0-4L1-9', '#6b4a2c', 1.4); ell(4, -7.6, 3.2, 1.6, -.5, '#6fbf6a'); ell(-4, -1, 1.4, 2.2, .4, 'rgba(255,255,255,.5)'); },
  sink() { ell(0, 0, 9.6, 7.4, .2, '#f7d3cd'); ell(0, 0, 8, 6, .2, '#ec7f86'); ketas(3.6, -1.2, 2, '#fbeee4'); ketas(3.6, -1.2, .9, '#d8b9a5'); },
  koib() { tee('M1 2L7.6 7.6', '#f6ecda', 2.8); ketas(8.4, 6.8, 1.7, '#f6ecda'); ketas(6.9, 8.6, 1.7, '#f6ecda'); ell(-2.4, -2, 7.4, 6, .75, '#cf7f3a'); ell(-4.4, -4, 2.4, 1.4, .75, 'rgba(255,240,210,.45)'); },
  praad() { ell(0, 0, 9.6, 7, -.3, '#f2ddd0'); ell(.5, .5, 7.8, 5.3, -.3, '#a83a3a'); tee('M-4 3Q0-1 5-2', '#e7b3a6', 1.3); },
  muna() { tee('M0-8.6C5.600-8.600 7.400 1 6.400 4 5 9.400-5 9.400-6.400 4-7.400 1-5.600-8.600 0-8.600z', '#f0d2ae'); ell(-2.2, -3, 1.5, 2.6, .3, 'rgba(255,255,255,.6)'); },
  klaas() { tee('M-6-8.600H6L4.800 8.600H-4.800z', '#cfe0fb'); tee('M-5.200-4.800H5.200L4.200 7.800H-4.200z', '#fff'); tee('M-6-8.600H6L4.800 8.600H-4.800z', '#8fa6d8', 1); },
  juust() { tee('M-9 5V0L8-7Q10-1 9 5z', '#ffcf4a'); for (const [x, y, r] of [[-3.4, 2, 1.6], [3.6, -.6, 2], [5.6, 3.4, 1.1]]) ketas(x, y, r, '#e0a92c'); },
  voi() { tee('M-9-1L-4-6H9L5-1z', '#ffe58a'); kast(-9, -1, 14, 7, 1, '#ffd75c'); tee('M5-1L9-6V1L5 6z', '#e9bb3f'); },
  mesi() { kast(-6.4, -4, 12.8, 12.4, 3, '#f3a11f'); kast(-6.8, -8.6, 13.6, 4.4, 1.6, '#e0621c'); kast(-4.6, -1, 9.2, 5, 1, '#fff1d0'); },
};
const TALDRIKUL = [[-.52, -1.18], [.52, -1.18], [-1.22, -.4], [-.4, -.4], [.4, -.4], [1.22, -.4], [-.82, .42], [0, .42], [.82, .42], [0, 1.24]];
function joonista() {
  const m = MOB(), r = vaba(), x0 = m ? 0 : leht.getBoundingClientRect().right, laud = m ? 46 : 92; let liigub = false;
  for (let i = 0, y = 0; y < H; i++, y += laud) { c.fillStyle = '#1c1738'; c.fillRect(0, y, W, laud); c.fillStyle = i % 2 ? '#3d2a45' : '#442f4b'; c.fillRect(0, y, W, laud - 2); for (let j = 0; j < 5; j++) { const a = y + laud * (.15 + j * .18); c.beginPath(); c.moveTo(0, a); c.bezierCurveTo(W * .3, a + Math.sin(i * 3 + j) * 7, W * .6, a - Math.sin(i + j * 2) * 7, W, a + 3); c.strokeStyle = 'rgba(20,10,35,.18)'; c.lineWidth = 1.4; c.stroke(); } }
  hele((x0 + W) / 2, r.y + r.h * .45, Math.max(W - x0, r.h) * .62, '#ffb765', .2);
  const reas = r.w < r.h * .72 ? 3 : r.w > r.h * 2.6 ? 6 : 4, ridu = 12 / reas, xs = m ? 3 : r.x - 6, cw = (m ? W - 6 : r.w + 12) / reas, ch = (r.h + (m ? 10 : 18)) / ridu, R = Math.min(cw * .46, (ch - (m ? 17 : 30)) * .5);
  V.forEach((k, i) => {
    const x = xs + cw * (i % reas + .5), y = r.y - (m ? 0 : 8) + ch * (i / reas | 0) + R + (m ? 1 : 4), s = osa(k), siht = Math.min(s, 100), u = lahene(TAIS, k, siht, .14), on = k === toit, q = TOIT[k]; if (Math.abs(u - siht) > .5) liigub = true; else TAIS[k] = siht; KOHT[k] = [x, y, R * 1.15];
    ell(x + R * .05, y + R * .1, R * 1.02, R * 1.02, 0, 'rgba(8,5,22,.4)'); if (on) hele(x, y, R * 1.45, '#ff9a5c', .75);
    ketas(x, y, R, on ? '#ffb27a' : s >= 99.5 ? '#ffdf9c' : '#e9e1f2'); ketas(x, y, R * .94, '#f7f2e8'); ketas(x, y, R * .76, '#e4dccd'); ketas(x, y, R * .735, '#fffaf0');
    TALDRIKUL.forEach(([a, b], j) => { c.save(); c.translate(x + a * R * .44, y + b * R * .42); c.scale(R * .02, R * .02); if (j < Math.round(u / 10)) TYKK[q[2]](); else { c.setLineDash([3, 3]); c.strokeStyle = 'rgba(90,80,120,.42)'; c.lineWidth = 1.3; c.beginPath(); c.arc(0, 0, 7.4, 0, 7); c.stroke(); } c.restore(); });
    const nimi = m || cw < 190 || q[0].length > 16 ? q[3] || q[0] : q[0], t = m ? `${nimi} ${pros(s)}` : `${nimi}: ${pros(s)}`, suur = m ? 12 : piir(16, 22, R * .17); silt(t, x, y + R + (m ? 12.5 : 8 + suur * .8), { k: Math.max(10.5, Math.min(suur, suur * (cw - 3) / laius(t, suur, 800))), p: on ? 800 : 700, v: on ? '#ffc79c' : '#fff', s: '#2a1d38', l: 3 });
  });
  if (liigub) L.uuesti();
}
(async () => {
  $('info').innerHTML = '<p class="ootab">Laen andmeid …</p>'; let a; try { a = await andmed('omatoit'); } catch (e) { return viga($('info'), e); }
  // Saagiaasta 2015/16 loeme aasta 2016 alla; kui samast aastast on ka kalendriaasta arv, siis kehtib see
  D = Object.fromEntries(a.read.map(([k, R]) => [k, Object.fromEntries(R.map(r => [String(r[0]).includes('/') ? +String(r[0]).slice(0, 4) + 1 : r[0], r]).sort((p, q) => String(q[1][0]).includes('/') - String(p[1][0]).includes('/')))])); aasta = A1 = +a.kuni;
  $('nisuseis').textContent = V.filter(k => rida(k)[0] < A1).map(k => `${TOIT[k][0]}: viimane aasta on ${rida(k)[0]}, sest hilisemat veel ei ole.`).join(' ');
  const mis = (x, y) => V.find(k => KOHT[k] && Math.hypot(KOHT[k][0] - x, KOHT[k][1] - y) < KOHT[k][2]), sea = k => { toit = k; naita(); }; L = lava(joonista, { elav: false, klops: (x, y) => { const k = mis(x, y); if (k) sea(k); } }); L.C.addEventListener('pointermove', e => L.osutab(!!mis(e.clientX, e.clientY)));
  riba = ajariba({ min: A0, max: A1, v: aasta, nimi: 'Aasta', tekst: v => `${v}`, margid: [A0, 2010, 2015, 2020, A1].map(v => [v, `${v}`]), mangi: 2, muutus: v => { aasta = v; naita(); } }); naita();
  $('info').onclick = e => { const b = e.target.closest('[data-t]'); if (b) sea(b.dataset.t); };
})();
